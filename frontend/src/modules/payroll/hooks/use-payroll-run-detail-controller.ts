import { usePermissions } from "@/entities/permission";
import { PAYROLL_RUN_STATUS, usePayrollRunDetail, type Payslip } from "@/entities/payroll";
import { useFinalizePayrollRun, useRecalculatePayrollRun } from "@/modules/payroll/api/use-payroll-run-mutations";
import { currentPayrollStep } from "@/modules/payroll/model/payroll-run-steps";
import { ACCESS_RULE } from "@/shared/constants/permissions";
import { todayLocalIsoDate } from "@/shared/lib/local-date";
import { useCallback, useState } from "react";

/** Lý do chưa chốt được, để nút tắt kèm giải thích thay vì bấm rồi mới báo lỗi. Hết lý do thì trả null. */
function finalizeBlockReason(periodEnd: string, unpaidTeacherCount: number): string | null {
  if (todayLocalIsoDate() <= periodEnd) {
    return "Tháng chưa kết thúc nên giờ dạy chưa đủ. Kỳ lương chốt được sau ngày cuối tháng.";
  }
  if (unpaidTeacherCount > 0) {
    return "Còn giáo viên đã có buổi dạy nhưng chưa thiết lập lương.";
  }
  return null;
}

/** Toàn bộ state/mutation của trang chi tiết kỳ lương - ui/payroll-run-detail-page.tsx chỉ render. */
export function usePayrollRunDetailController(runId: string) {
  const permissions = usePermissions();
  const [confirmFinalizeOpen, setConfirmFinalizeOpen] = useState(false);
  const [adjusting, setAdjusting] = useState<Payslip | null>(null);
  const detail = usePayrollRunDetail(runId);
  const recalculate = useRecalculatePayrollRun(runId);
  const finalize = useFinalizePayrollRun(runId);

  const run = detail.data?.run;
  const isDraft = run?.status === PAYROLL_RUN_STATUS.draft;
  const canEdit = isDraft && permissions.allows(ACCESS_RULE.updatePayroll);
  const canFinalize = isDraft && permissions.allows(ACCESS_RULE.approvePayroll);
  const unpaidTeacherCount = detail.data?.missingPayTerms.filter((item) => item.sessionCount > 0).length ?? 0;
  const blockReason = run === undefined ? null : finalizeBlockReason(run.periodEnd, unpaidTeacherCount);
  const currentStep = run === undefined ? null : currentPayrollStep(run.status, detail.data?.branchSummaries ?? []);

  const onRecalculate = useCallback(() => {
    recalculate.mutate();
  }, [recalculate]);
  const openConfirmFinalize = useCallback(() => setConfirmFinalizeOpen(true), []);
  const closeConfirmFinalize = useCallback(() => setConfirmFinalizeOpen(false), []);
  const onFinalize = useCallback(() => {
    finalize.mutate(undefined, { onSuccess: () => setConfirmFinalizeOpen(false) });
  }, [finalize]);
  const closeAdjustDialog = useCallback(() => setAdjusting(null), []);

  return {
    detail,
    currentStep,
    canEdit,
    canFinalize,
    blockReason,
    actionError: recalculate.error,
    onRecalculate,
    isRecalculating: recalculate.isPending,
    confirmFinalizeOpen,
    openConfirmFinalize,
    closeConfirmFinalize,
    onFinalize,
    isFinalizing: finalize.isPending,
    finalizeError: finalize.error,
    adjusting,
    openAdjustDialog: setAdjusting,
    closeAdjustDialog,
  };
}
