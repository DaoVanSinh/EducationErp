import { formatter } from "@/shared/lib/format";

export interface PayBasis {
  readonly payRate: number;
  readonly sessionCount: number;
  readonly hoursWorked: number | null;
  readonly paidDays: number;
  readonly probationDays: number;
}

/** Số ngày của kỳ, lấy từ ngày cuối kỳ dạng "YYYY-MM-DD". */
export function daysInPeriod(periodEnd: string): number {
  return Number(periodEnd.slice(-2));
}

export function teachingText(basis: PayBasis): string {
  return `${formatter.count(basis.sessionCount)} buổi, ${formatter.count(basis.hoursWorked ?? 0)} giờ dạy`;
}

/** Căn cứ của Lương chính (lương tháng chia theo ngày làm), để người đọc phiếu tự tính lại được. */
export function payBasisText(basis: PayBasis, periodEnd: string): string {
  const days = `${basis.paidDays}/${daysInPeriod(periodEnd)} ngày x ${formatter.money(basis.payRate)}`;
  return basis.probationDays > 0 ? `${days}, ${basis.probationDays} ngày thử việc 85%` : days;
}
