import { LOYALTY_WINDOW_MONTHS, type InvoiceSummary } from "@/entities/billing/model/billing-schema";
import { formatter } from "@/shared/lib/format";
import { BadgePercent } from "lucide-react";

export interface LoyaltyDiscountNoteProps {
  readonly invoice: Pick<InvoiceSummary, "originalAmount" | "loyaltyDiscountPercent">;
}

/**
 * Dòng "Giá gốc / Ưu đãi chi tiêu lớn X%" trên hoá đơn. Không có ưu đãi thì không render gì, nên trang hoá đơn admin
 * và cổng học viên đặt nó vào mà không cần tự rẽ nhánh.
 */
export function LoyaltyDiscountNote({ invoice }: LoyaltyDiscountNoteProps) {
  if (invoice.originalAmount === null || invoice.loyaltyDiscountPercent === null) {
    return null;
  }
  return (
    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-xl border border-emerald-200 bg-emerald-50/60 px-3 py-2 text-xs text-slate-700">
      <BadgePercent size={14} aria-hidden className="text-emerald-600" />
      <span>
        Giá gốc <span className="line-through">{formatter.money(invoice.originalAmount)}</span>
      </span>
      <span className="font-semibold text-emerald-700">
        Ưu đãi chi tiêu lớn −{invoice.loyaltyDiscountPercent}%
      </span>
      <span className="text-slate-500">(theo chi tiêu {LOYALTY_WINDOW_MONTHS} tháng gần nhất)</span>
    </p>
  );
}
