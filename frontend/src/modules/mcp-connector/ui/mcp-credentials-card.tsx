import type { McpConnector } from "@/entities/mcp-connector";
import {
  MCP_COPY_FIELD,
  type McpCopyField,
} from "@/modules/mcp-connector/constants/mcp-connector-constants";
import { formatter } from "@/shared/lib/format";
import { Badge } from "@/shared/ui/badge";
import { GlassButton } from "@/shared/ui/glass-button";
import { GlassPanel } from "@/shared/ui/glass-panel";
import { AlertTriangle, Check, Copy, KeyRound, RefreshCw } from "lucide-react";

export interface McpCredentialsCardProps {
  readonly connector: McpConnector;
  readonly revealedBearerToken: string | null;
  readonly bearerTokenPreview: string;
  readonly copiedField: McpCopyField | null;
  readonly isRotatingSecret: boolean;
  readonly onCopyText: (field: McpCopyField, value: string) => void;
  readonly onRotateSecret: () => void;
  readonly onClearRevealedSecret: () => void;
}

function BearerTokenRevealedNotice({
  revealedBearerToken,
  copiedField,
  onCopyText,
  onClearRevealedSecret,
}: {
  readonly revealedBearerToken: string;
  readonly copiedField: McpCopyField | null;
  readonly onCopyText: (field: McpCopyField, value: string) => void;
  readonly onClearRevealedSecret: () => void;
}) {
  const isBearerCopied = copiedField === MCP_COPY_FIELD.BEARER_TOKEN;

  return (
    <div
      role="status"
      className="flex flex-col gap-3 rounded-2xl border border-amber-300/90 bg-amber-50/90 p-4"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2 text-amber-800">
          <AlertTriangle size={18} aria-hidden />
          <span className="text-sm font-semibold">
            Hãy sao chép Bearer Token ngay — khóa này chỉ hiển thị một lần duy nhất!
          </span>
        </div>
        <GlassButton variant="ghost" size="sm" onClick={onClearRevealedSecret}>
          Ẩn khóa
        </GlassButton>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 bg-white px-3 py-2">
        <code className="font-mono text-xs break-all text-slate-900">{revealedBearerToken}</code>
        <GlassButton
          variant="secondary"
          size="sm"
          icon={isBearerCopied ? <Check size={14} aria-hidden /> : <Copy size={14} aria-hidden />}
          onClick={() => onCopyText(MCP_COPY_FIELD.BEARER_TOKEN, revealedBearerToken)}
        >
          {isBearerCopied ? "Đã chép Bearer Token" : "Chép Bearer Token"}
        </GlassButton>
      </div>
    </div>
  );
}

/**
 * Khóa riêng cho AI IDE / CLI. Claude.ai và ChatGPT không cần khóa này:
 * chúng tự xưng danh bằng Client ID Metadata Document (CIMD) khi kết nối qua MCP URL.
 */
export function McpCredentialsCard({
  connector,
  revealedBearerToken,
  bearerTokenPreview,
  copiedField,
  isRotatingSecret,
  onCopyText,
  onRotateSecret,
  onClearRevealedSecret,
}: McpCredentialsCardProps) {
  const secretTone = connector.hasSecret ? "positive" : "warning";
  const secretStatusLabel = connector.hasSecret ? "Đã có khóa IDE" : "Chưa có khóa IDE";
  const rotateButtonLabel = connector.hasSecret ? "Đổi khóa IDE mới" : "Tạo khóa cho IDE";

  return (
    <GlassPanel className="flex flex-col gap-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-orange-50 text-orange-600">
            <KeyRound size={20} aria-hidden />
          </span>
          <div>
            <h2 className="text-base font-bold text-slate-900">Khóa truy cập cho AI IDE &amp; CLI</h2>
            <p className="text-sm text-slate-500">
              Chỉ cần cho Antigravity, Cursor, Claude Code, VS Code. Claude.ai và ChatGPT chỉ cần
              MCP Server URL ở trên.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Badge tone={secretTone}>{secretStatusLabel}</Badge>
          <GlassButton
            variant="primary"
            size="sm"
            loading={isRotatingSecret}
            icon={<RefreshCw size={15} aria-hidden />}
            onClick={onRotateSecret}
          >
            {rotateButtonLabel}
          </GlassButton>
        </div>
      </div>

      {revealedBearerToken ? (
        <BearerTokenRevealedNotice
          revealedBearerToken={revealedBearerToken}
          copiedField={copiedField}
          onCopyText={onCopyText}
          onClearRevealedSecret={onClearRevealedSecret}
        />
      ) : null}

      <div className="flex flex-col gap-2 rounded-2xl border border-slate-200/80 bg-white/60 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold tracking-wide text-slate-600 uppercase">
            Bearer Token
          </span>
          {connector.secretRotatedAt ? (
            <span className="text-xs text-slate-500">
              Đổi lần cuối: {formatter.dateTime(connector.secretRotatedAt)}
            </span>
          ) : null}
        </div>
        <code className="font-mono text-sm break-all text-slate-800">{bearerTokenPreview}</code>
        <span className="text-xs text-slate-500">
          Đổi khóa mới thì khóa cũ ngừng hoạt động ngay trên mọi IDE đang dùng.
        </span>
      </div>
    </GlassPanel>
  );
}
