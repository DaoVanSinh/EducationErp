import { PAYROLL_RUN_STATUS, type BranchPayrollSummary, type PayrollRunStatus } from "@/entities/payroll";

/** Ba bước của một kỳ lương: Tạo và kiểm tra → Chốt kỳ → Chi trả. */
export const PAYROLL_STEP = {
  review: 1,
  finalize: 2,
  pay: 3,
} as const;

export type PayrollStep = (typeof PAYROLL_STEP)[keyof typeof PAYROLL_STEP];

export interface PayrollStepInfo {
  readonly step: PayrollStep;
  readonly title: string;
  readonly hint: string;
}

export const PAYROLL_STEPS: readonly PayrollStepInfo[] = [
  {
    step: PAYROLL_STEP.review,
    title: "Tạo và kiểm tra",
    hint: "Xem từng phiếu, nhập Thưởng/điều chỉnh nếu cần, bấm Tính lại khi điểm danh hoặc mức lương vừa đổi.",
  },
  {
    step: PAYROLL_STEP.finalize,
    title: "Chốt kỳ",
    hint: "Sau ngày cuối tháng, người có quyền duyệt lương bấm Chốt kỳ. Đã chốt thì không sửa được nữa, giáo viên thấy phiếu.",
  },
  {
    step: PAYROLL_STEP.pay,
    title: "Chi trả",
    hint: "Mỗi chi nhánh vào Chi trả lương, đánh dấu đã trả từng phiếu của giáo viên thuộc chi nhánh mình.",
  },
];

/** Bước đang làm. `null` khi kỳ đã chốt và mọi phiếu đã trả - kỳ lương xong hẳn. */
export function currentPayrollStep(
  status: PayrollRunStatus,
  branchSummaries: readonly BranchPayrollSummary[],
): PayrollStep | null {
  if (status === PAYROLL_RUN_STATUS.draft) {
    return PAYROLL_STEP.review;
  }
  const allPaid = branchSummaries.every((summary) => summary.paidCount === summary.payslipCount);
  return allPaid ? null : PAYROLL_STEP.pay;
}
