import { PAYROLL_RUN_STATUS, type PayrollRunSummary } from "@/entities/payroll";

/** Số kỳ lương gần nhất cần xem: 2 năm là đủ cho mọi lần sửa ngày nghỉ hợp lý. */
export const RECENT_PAYROLL_RUN_COUNT = 24;

function periodOf(isoDate: string): { readonly year: number; readonly month: number } | null {
  const [year, month] = isoDate.split("-").map(Number);
  if (!year || !month) {
    return null;
  }
  return { year, month };
}

function approvedRunCovering(isoDate: string, runs: readonly PayrollRunSummary[]): PayrollRunSummary | undefined {
  const period = periodOf(isoDate);
  if (period === null) {
    return undefined;
  }
  return runs.find(
    (run) => run.status === PAYROLL_RUN_STATUS.approved && run.year === period.year && run.month === period.month,
  );
}

/**
 * Phiếu lương của kỳ đã chốt là ảnh chụp, không tự đổi theo ngày nghỉ mới. Khi ngày nghỉ (ngày mới, hoặc ngày cũ đang
 * sửa) rơi vào một kỳ như vậy thì báo trước, để kế toán bù chênh lệch bằng Thưởng/điều chỉnh ở kỳ sau.
 */
export function approvedPayrollWarning(
  dates: readonly (string | null)[],
  runs: readonly PayrollRunSummary[],
): string | null {
  const months = new Set<string>();
  for (const date of dates) {
    const run = date === null ? undefined : approvedRunCovering(date, runs);
    if (run !== undefined) {
      months.add(`${String(run.month).padStart(2, "0")}/${run.year}`);
    }
  }
  if (months.size === 0) {
    return null;
  }
  const list = [...months].join(", ");
  return `Kỳ lương tháng ${list} đã được chốt nên phiếu lương không tự đổi theo ngày nghỉ này. Kế toán cần bù phần chênh lệch bằng Thưởng/điều chỉnh ở kỳ lương sau.`;
}
