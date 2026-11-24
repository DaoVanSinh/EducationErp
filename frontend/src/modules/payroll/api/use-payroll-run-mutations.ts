import {
  payrollKeys,
  payrollRunApi,
  payslipApi,
  type CreatePayrollRunPayload,
  type MarkPayslipPaidPayload,
  type UndoPayslipPaymentPayload,
  type UpdatePayslipPayload,
} from "@/entities/payroll";
import { useMutation, useQueryClient } from "@tanstack/react-query";

function useRunsInvalidation(): () => Promise<void> {
  const queryClient = useQueryClient();
  return async () => {
    await queryClient.invalidateQueries({ queryKey: payrollKeys.runs.all });
  };
}

export function useCreatePayrollRun() {
  const invalidate = useRunsInvalidation();
  return useMutation({
    mutationFn: (payload: CreatePayrollRunPayload) => payrollRunApi.createPayrollRun(payload),
    onSuccess: invalidate,
  });
}

export function useUpdatePayslip(runId: string) {
  const invalidate = useRunsInvalidation();
  return useMutation({
    mutationFn: ({ payslipId, payload }: { payslipId: string; payload: UpdatePayslipPayload }) =>
      payrollRunApi.updatePayslip(runId, payslipId, payload),
    onSuccess: invalidate,
  });
}

export function useRecalculatePayrollRun(runId: string) {
  const invalidate = useRunsInvalidation();
  return useMutation({
    mutationFn: () => payrollRunApi.recalculate(runId),
    onSuccess: invalidate,
  });
}

/** Chốt kỳ đổi cả phiếu mà giáo viên thấy và danh sách chi trả của chi nhánh, nên dọn luôn cache phiếu. */
export function useFinalizePayrollRun(runId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => payrollRunApi.finalizePayrollRun(runId),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: payrollKeys.runs.all }),
        queryClient.invalidateQueries({ queryKey: payrollKeys.payslips.all }),
      ]);
    },
  });
}

/** Đánh dấu đã trả làm đổi cả tiến độ của kỳ lương, nên dọn luôn cache kỳ. */
function usePaymentInvalidation(): () => Promise<void> {
  const queryClient = useQueryClient();
  return async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: payrollKeys.payslips.all }),
      queryClient.invalidateQueries({ queryKey: payrollKeys.runs.all }),
    ]);
  };
}

export function useMarkPayslipPaid(payslipId: string) {
  const invalidate = usePaymentInvalidation();
  return useMutation({
    mutationFn: (payload: MarkPayslipPaidPayload) => payslipApi.markPaid(payslipId, payload),
    onSuccess: invalidate,
  });
}

export function useUndoPayslipPayment(payslipId: string) {
  const invalidate = usePaymentInvalidation();
  return useMutation({
    mutationFn: (payload: UndoPayslipPaymentPayload) => payslipApi.undoPayment(payslipId, payload),
    onSuccess: invalidate,
  });
}
