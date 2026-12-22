"""OAuth Client ID Metadata Document (CIMD) support for the authorization server.

The client_id is an HTTPS URL that serves the client's metadata as JSON.

* Fetching goes through fastmcp's ``ssrf_safe_fetch_response``: HTTPS only,
  private/loopback IPs blocked, DNS pinned, no redirects, 5 KB limit.
* ``CimdMetadata`` keeps ``token_endpoint_auth_methods_supported``, the plural
  list that fastmcp's own ``CIMDDocument`` drops. ChatGPT publishes the
  singular ``private_key_jwt`` as a preference and the plural ``["none",
  "private_key_jwt"]`` as what it can do; it then picks a method from the
  intersection with this server's methods. This server supports only ``none``,
  so a client is accepted only if ``none`` is in that intersection.
* The checks are stricter than fastmcp's: draft-ietf-oauth-client-id-metadata-document
  requires an exact client_id match and an exact redirect_uri match (port
  ignored only for loopback redirects, RFC 8252 §7.3).
"""

from __future__ import annotations

import json
import time
from collections.abc import Mapping
from dataclasses import dataclass
from typing import Protocol
from urllib.parse import urlsplit

from fastmcp.server.auth.cimd import CIMDDocument, CIMDFetchError, CIMDValidationError
from fastmcp.server.auth.ssrf import SSRFError, SSRFFetchError, ssrf_safe_fetch_response

from app.platform.oauth.constants import OAuthConstants
from app.shared.base.markers import helper, integration, rule


class CimdMetadata(CIMDDocument):
    """fastmcp's CIMDDocument plus the plural token endpoint auth method list."""

    token_endpoint_auth_methods_supported: list[str] | None = None


@dataclass(frozen=True)
class CimdClient:
    client_id: str
    client_name: str
    host: str

    @property
    def display_name(self) -> str:
        return f"{self.client_name} ({self.host})"


@dataclass(frozen=True)
class _CachedMetadata:
    doc: CimdMetadata
    expires_at: float


class CimdDocumentFetcher(Protocol):
    async def fetch(self, client_id_url: str) -> CimdMetadata: ...


class CimdRules:
    """Pure decisions about URL-shaped client ids and their metadata documents."""

    @staticmethod
    @rule
    def is_cimd_client_id(client_id: str) -> bool:
        return client_id.startswith(f"{OAuthConstants.Cimd.SCHEME}://")

    @staticmethod
    @rule
    def client_id_url_error(client_id: str, trusted_hosts: tuple[str, ...]) -> str | None:
        errors = OAuthConstants.Cimd.Errors
        if len(client_id) > OAuthConstants.Cimd.MAX_CLIENT_ID_LENGTH:
            return errors.BAD_URL
        parts = urlsplit(client_id)
        path_segments = parts.path.split("/")
        if (
            parts.scheme != OAuthConstants.Cimd.SCHEME
            or parts.username is not None
            or parts.fragment
            or parts.path in ("", "/")
            or "." in path_segments
            or ".." in path_segments
        ):
            return errors.BAD_URL
        if (parts.hostname or "").lower() not in trusted_hosts:
            return errors.NOT_TRUSTED
        return None

    @staticmethod
    @rule
    def redirect_uri_matches(redirect_uri: str, registered: list[str]) -> bool:
        if redirect_uri in registered:
            return True
        asked = urlsplit(redirect_uri)
        if asked.hostname not in OAuthConstants.Cimd.LOOPBACK_HOSTS:
            return False
        for candidate in registered:
            known = urlsplit(candidate)
            if (
                known.scheme == asked.scheme
                and known.hostname == asked.hostname
                and known.path == asked.path
                and known.query == asked.query
            ):
                return True
        return False

    @staticmethod
    @rule
    def client_auth_methods(doc: CimdMetadata) -> tuple[str, ...]:
        """The plural list when published, otherwise the singular method (draft default: none)."""
        if doc.token_endpoint_auth_methods_supported:
            return tuple(doc.token_endpoint_auth_methods_supported)
        return (doc.token_endpoint_auth_method,)

    @staticmethod
    @rule
    def accepts_public_client(doc: CimdMetadata) -> bool:
        supported = OAuthConstants.Cimd.TOKEN_AUTH_METHODS
        return any(method in supported for method in CimdRules.client_auth_methods(doc))

    @staticmethod
    @rule
    def document_error(doc: CimdMetadata, client_id: str, redirect_uri: str) -> str | None:
        errors = OAuthConstants.Cimd.Errors
        if str(doc.client_id) != client_id:
            return errors.CLIENT_ID_MISMATCH
        if not CimdRules.redirect_uri_matches(redirect_uri, doc.redirect_uris):
            return errors.REDIRECT_MISMATCH
        if (
            OAuthConstants.GRANT_AUTHORIZATION_CODE not in doc.grant_types
            or OAuthConstants.RESPONSE_TYPE_CODE not in doc.response_types
        ):
            return errors.GRANT_NOT_ALLOWED
        if not CimdRules.accepts_public_client(doc):
            return errors.AUTH_METHOD_NOT_SUPPORTED
        return None

    @staticmethod
    @rule
    def cache_seconds(headers: Mapping[str, str]) -> int:
        """Freshness from Cache-Control; errors are never cached (callers only cache successes)."""
        cimd = OAuthConstants.Cimd
        lowered = {key.lower(): value for key, value in headers.items()}
        directives = [
            part.strip().lower()
            for part in lowered.get(cimd.CACHE_CONTROL_HEADER, "").split(",")
        ]
        if any(d in cimd.NO_CACHE_DIRECTIVES for d in directives):
            return 0
        for directive in directives:
            if directive.startswith(cimd.MAX_AGE_DIRECTIVE):
                value = directive.removeprefix(cimd.MAX_AGE_DIRECTIVE)
                return min(int(value), cimd.MAX_CACHE_SECONDS) if value.isdigit() else 0
        return cimd.DEFAULT_CACHE_SECONDS

    @staticmethod
    @helper
    def to_client(doc: CimdMetadata, client_id: str) -> CimdClient:
        host = (urlsplit(client_id).hostname or "").lower()
        return CimdClient(
            client_id=client_id,
            client_name=(doc.client_name or host).strip() or host,
            host=host,
        )


class CimdHttpFetcher:
    """Fetch metadata documents with SSRF protection and a small in-memory cache.

    Only hosts on the trusted list ever reach this fetcher, so the cache stays small.
    """

    def __init__(self, timeout: float = OAuthConstants.Cimd.FETCH_TIMEOUT_SECONDS) -> None:
        self._timeout = timeout
        self._cache: dict[str, _CachedMetadata] = {}

    @integration
    async def fetch(self, client_id_url: str) -> CimdMetadata:
        cached = self._cache.get(client_id_url)
        if cached is not None and time.monotonic() < cached.expires_at:
            return cached.doc
        cimd = OAuthConstants.Cimd
        try:
            response = await ssrf_safe_fetch_response(
                client_id_url,
                require_path=True,
                max_size=cimd.MAX_DOCUMENT_BYTES,
                timeout=self._timeout,
                overall_timeout=cimd.FETCH_OVERALL_TIMEOUT_SECONDS,
                allowed_status_codes={cimd.HTTP_OK},
            )
        except SSRFError as exc:
            raise CIMDValidationError(str(exc)) from exc
        except SSRFFetchError as exc:
            raise CIMDFetchError(str(exc)) from exc
        try:
            doc = CimdMetadata.model_validate(json.loads(response.content))
        except ValueError as exc:  # JSONDecodeError and pydantic ValidationError
            self._cache.pop(client_id_url, None)
            raise CIMDValidationError(str(exc)) from exc
        ttl = CimdRules.cache_seconds(response.headers)
        if ttl > 0:
            self._cache[client_id_url] = _CachedMetadata(doc, time.monotonic() + ttl)
        else:
            self._cache.pop(client_id_url, None)
        return doc


class CimdClientResolver:
    """Fetch a client's metadata document and decide whether the request may proceed."""

    def __init__(
        self,
        *,
        trusted_hosts: tuple[str, ...],
        fetcher: CimdDocumentFetcher | None = None,
    ) -> None:
        self._trusted_hosts = tuple(h.lower() for h in trusted_hosts)
        self._fetcher: CimdDocumentFetcher = fetcher or CimdHttpFetcher()

    @integration
    async def _fetch(self, client_id: str) -> CimdMetadata | str:
        try:
            return await self._fetcher.fetch(client_id)
        except CIMDValidationError:
            return OAuthConstants.Cimd.Errors.INVALID_DOCUMENT
        except CIMDFetchError:
            return OAuthConstants.Cimd.Errors.FETCH_FAILED

    @helper
    async def resolve(self, client_id: str, redirect_uri: str) -> CimdClient | str:
        """Return the verified client, or a Vietnamese error message to show the user."""
        url_error = CimdRules.client_id_url_error(client_id, self._trusted_hosts)
        if url_error is not None:
            return url_error
        doc = await self._fetch(client_id)
        if isinstance(doc, str):
            return doc
        doc_error = CimdRules.document_error(doc, client_id, redirect_uri)
        if doc_error is not None:
            return doc_error
        return CimdRules.to_client(doc, client_id)
