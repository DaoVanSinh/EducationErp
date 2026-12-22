import type { McpConnectionItem, McpConnector } from "@/entities/mcp-connector";
import {
  MCP_CONNECTION_STATUS,
  MCP_IDE_TAB,
  type McpConnectionStatus,
  type McpIdeTab,
} from "@/modules/mcp-connector/constants/mcp-connector-constants";

const MASKED_TOKEN_PLACEHOLDER = "<BEARER_TOKEN_CỦA_BẠN>";

export function resolveBearerTokenDisplay(
  connector: McpConnector,
  revealedBearerToken: string | null,
): string {
  if (revealedBearerToken) {
    return revealedBearerToken;
  }
  if (connector.hasSecret) {
    return `••••••••••••••••••••••••${connector.secretLast4}`;
  }
  return "Chưa có — bấm «Tạo khóa cho IDE» để sinh khóa";
}

export function buildIdeConfigSnippet(
  tab: McpIdeTab,
  mcpUrl: string,
  revealedBearerToken: string | null,
): string {
  const tokenPart = revealedBearerToken ?? MASKED_TOKEN_PLACEHOLDER;

  if (tab === MCP_IDE_TAB.CLAUDE_CODE) {
    return [
      `claude mcp add --transport http eduerp "${mcpUrl}" \\`,
      `  --header "Authorization: Bearer ${tokenPart}"`,
    ].join("\n");
  }

  if (tab === MCP_IDE_TAB.VSCODE) {
    return JSON.stringify(
      {
        servers: {
          eduerp: {
            type: "http",
            url: mcpUrl,
            headers: {
              Authorization: `Bearer ${tokenPart}`,
            },
          },
        },
      },
      null,
      2,
    );
  }

  return JSON.stringify(
    {
      mcpServers: {
        eduerp: {
          serverUrl: mcpUrl,
          headers: {
            Authorization: `Bearer ${tokenPart}`,
          },
        },
      },
    },
    null,
    2,
  );
}

export function resolveConnectionStatus(item: McpConnectionItem): McpConnectionStatus {
  if (item.revokedAt) {
    return MCP_CONNECTION_STATUS.REVOKED;
  }
  return MCP_CONNECTION_STATUS.ACTIVE;
}
