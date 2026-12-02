import {
  INVOICE_STATUS,
  PAYMENT_STATUS,
  type ComboDetail,
  type GroupRegistration,
  type InvoiceDetail,
  type InvoiceSummary,
} from "@/entities/billing";

export interface ComboBlockers {
  readonly invoices: readonly InvoiceSummary[];
  readonly invoiceDetails: readonly InvoiceDetail[];
  readonly combos: readonly ComboDetail[];
  readonly groups: readonly GroupRegistration[];
}

/** Hoá đơn của riêng một ghi danh, còn hiệu lực. */
export function isLiveEnrollmentInvoice(invoice: InvoiceSummary): boolean {
  return invoice.enrollmentId !== null && invoice.status !== INVOICE_STATUS.cancelled;
}

function hasPendingPayment(detail: InvoiceDetail): boolean {
  return (
    isLiveEnrollmentInvoice(detail.invoice) &&
    detail.payments.some((payment) => payment.status === PAYMENT_STATUS.pending)
  );
}

/**
 * Ghi danh không gộp combo được nữa: đã đóng tiền, đang có giao dịch chờ, đã trong combo hoặc nhóm.
 * Chỉ để ẩn bớt lựa chọn; CreateCombo ở backend vẫn là nơi quyết định.
 */
export function blockedEnrollmentIds(blockers: ComboBlockers): ReadonlySet<string> {
  const paid = blockers.invoices.filter((invoice) => isLiveEnrollmentInvoice(invoice) && invoice.amountPaid > 0);
  const pending = blockers.invoiceDetails.filter(hasPendingPayment).map((detail) => detail.invoice);
  return new Set([
    ...[...paid, ...pending].flatMap((invoice) => invoice.enrollmentId ?? []),
    ...blockers.combos.flatMap((combo) => combo.enrollments.map((item) => item.enrollmentId)),
    ...blockers.groups.flatMap((group) => group.members.map((member) => member.enrollmentId)),
  ]);
}
