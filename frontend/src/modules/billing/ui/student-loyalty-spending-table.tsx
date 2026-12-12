import type { StudentLoyaltySpending } from "@/entities/billing";
import { currentDiscountLabel, nextTierHint, UNKNOWN_STUDENT_NAME } from "@/modules/billing/model/loyalty-standing";
import { formatter } from "@/shared/lib/format";
import { Badge } from "@/shared/ui/badge";

export interface StudentLoyaltySpendingTableProps {
  readonly rows: readonly StudentLoyaltySpending[];
}

const ROW_GRID = "grid grid-cols-1 items-center gap-2 lg:grid-cols-[minmax(0,1fr)_10rem_9rem] lg:gap-4";

/** Mỗi học viên một dòng: tên + gợi ý bậc kế tiếp, số tiền đã chi, mức giảm hiện tại. Chỉ để xem. */
export function StudentLoyaltySpendingTable({ rows }: StudentLoyaltySpendingTableProps) {
  return (
    <div className="flex flex-col gap-2">
      <div className={`${ROW_GRID} hidden px-3 text-xs font-medium text-slate-500 lg:grid`} aria-hidden>
        <span>Học viên</span>
        <span className="text-right">Đã chi 12 tháng</span>
        <span>Mức giảm hiện tại</span>
      </div>
      <ul className="flex flex-col gap-2">
        {rows.map((row) => (
          <li key={row.studentProfileId} className={`glass ${ROW_GRID} rounded-2xl p-3`}>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-mist-100">{row.studentName ?? UNKNOWN_STUDENT_NAME}</p>
              <p className="text-xs text-slate-500">{nextTierHint(row)}</p>
            </div>
            <p className="text-sm font-semibold tabular-nums text-mist-100 lg:text-right">
              <span className="font-normal text-slate-500 lg:hidden">Đã chi: </span>
              {formatter.money(row.spentAmount)}
            </p>
            <div>
              <Badge tone={row.currentDiscountPercent === null ? "neutral" : "positive"}>
                {currentDiscountLabel(row)}
              </Badge>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
