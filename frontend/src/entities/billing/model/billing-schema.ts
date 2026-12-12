import { z } from "zod";

/** Khớp BillingConstants.InvoiceStatus ở backend. */
export const INVOICE_STATUS = {
  unpaid: "UNPAID",
  partiallyPaid: "PARTIALLY_PAID",
  paid: "PAID",
  overdue: "OVERDUE",
  cancelled: "CANCELLED",
} as const;

export type InvoiceStatus = (typeof INVOICE_STATUS)[keyof typeof INVOICE_STATUS];

export const INVOICE_STATUS_LABEL: Record<InvoiceStatus, string> = {
  [INVOICE_STATUS.unpaid]: "Chưa thu",
  [INVOICE_STATUS.partiallyPaid]: "Thu một phần",
  [INVOICE_STATUS.paid]: "Đã thu đủ",
  [INVOICE_STATUS.overdue]: "Quá hạn",
  [INVOICE_STATUS.cancelled]: "Đã huỷ",
};

/** Khớp BillingConstants.PaymentMethod ở backend. */
export const PAYMENT_METHOD = {
  /** Ví MoMo - đã gỡ cổng (ngoài đề cương); chỉ còn ở lịch sử thanh toán cũ. */
  momo: "MOMO",
  vnpay: "VNPAY",
  /** Thu tay gộp chung của dữ liệu cũ - không ghi mới nữa. */
  manual: "MANUAL",
  cash: "CASH",
  bankTransfer: "BANK_TRANSFER",
} as const;

export type PaymentMethod = (typeof PAYMENT_METHOD)[keyof typeof PAYMENT_METHOD];

/** Cổng online duy nhất là VNPay - MoMo/thu tay gửi sang endpoint online-payment sẽ bị backend từ
 * chối (BILLING_UNKNOWN_PAYMENT_GATEWAY), nên kiểu này chặn luôn ở client. */
export type OnlineGateway = typeof PAYMENT_METHOD.vnpay;

export const ONLINE_GATEWAYS: readonly OnlineGateway[] = [PAYMENT_METHOD.vnpay];

/** Khớp BillingConstants.OfflinePaymentMethod - kênh kế toán chọn khi ghi nhận thu tay. */
export type OfflinePaymentMethod = typeof PAYMENT_METHOD.cash | typeof PAYMENT_METHOD.bankTransfer;

export const OFFLINE_PAYMENT_METHODS: readonly OfflinePaymentMethod[] = [
  PAYMENT_METHOD.cash,
  PAYMENT_METHOD.bankTransfer,
];

export const PAYMENT_METHOD_LABEL: Record<PaymentMethod, string> = {
  [PAYMENT_METHOD.momo]: "MoMo",
  [PAYMENT_METHOD.vnpay]: "VNPay",
  [PAYMENT_METHOD.manual]: "Thu tay",
  [PAYMENT_METHOD.cash]: "Tiền mặt",
  [PAYMENT_METHOD.bankTransfer]: "Chuyển khoản",
};

/** Khớp Limits.MAX_PAYMENT_NOTE_LENGTH ở backend (cột payments.note VARCHAR(255)). */
export const MAX_PAYMENT_NOTE_LENGTH = 255;

/** Khớp BillingConstants.PaymentStatus ở backend. */
export const PAYMENT_STATUS = {
  pending: "PENDING",
  success: "SUCCESS",
  failed: "FAILED",
  /** Cổng báo thành công nhưng hoá đơn đã chốt - chờ kế toán đối soát thủ công. */
  rejected: "REJECTED",
} as const;

export type PaymentStatus = (typeof PAYMENT_STATUS)[keyof typeof PAYMENT_STATUS];

export const PAYMENT_STATUS_LABEL: Record<PaymentStatus, string> = {
  [PAYMENT_STATUS.pending]: "Đang xử lý",
  [PAYMENT_STATUS.success]: "Thành công",
  [PAYMENT_STATUS.failed]: "Thất bại",
  [PAYMENT_STATUS.rejected]: "Chờ đối soát",
};

/** Khớp BillingConstants.Limits.MIN_ENROLLMENTS_PER_COMBO - dưới mốc này backend trả
 * BILLING_COMBO_MINIMUM_SIZE, nên form phải chặn trước để người dùng không bấm rồi mới biết. */
export const MIN_COMBO_ENROLLMENTS = 2;

/**
 * Khớp từng field với InvoiceResponse ở backend.
 *
 * Một hoá đơn thuộc về ĐÚNG MỘT trong hai: một ghi danh (enrollmentId + courseId) hoặc một combo
 * (comboId) - backend có CHECK constraint chk_invoices_enrollment_xor_combo bảo đảm điều đó. Ba field
 * này nullable nên mọi nơi hiển thị phải xử lý null, không được .slice() thẳng.
 */
/** Mỗi ghi danh một hoá đơn thu đủ một lần; số đợt lớn hơn 1 chỉ còn ở dữ liệu chia đợt cũ. */
export function invoiceTitle(invoice: { readonly installmentNumber: number }): string {
  return invoice.installmentNumber > 1 ? `Học phí đợt ${invoice.installmentNumber}` : "Học phí";
}

export const invoiceSummarySchema = z.object({
  id: z.string().uuid(),
  enrollmentId: z.string().uuid().nullable(),
  comboId: z.string().uuid().nullable(),
  studentProfileId: z.string().uuid(),
  /** Null khi backend không tra được họ tên. */
  studentName: z.string().nullable(),
  courseId: z.string().uuid().nullable(),
  /** Một tên với hoá đơn ghi danh, nhiều tên với hoá đơn combo, rỗng khi không tra được. */
  courseNames: z.array(z.string()),
  branchId: z.string().uuid(),
  installmentNumber: z.number().int(),
  amount: z.number(),
  amountPaid: z.number(),
  status: z.enum([
    INVOICE_STATUS.unpaid,
    INVOICE_STATUS.partiallyPaid,
    INVOICE_STATUS.paid,
    INVOICE_STATUS.overdue,
    INVOICE_STATUS.cancelled,
  ]),
  dueDate: z.string(),
  issuedAt: z.string(),
  /** Đã được admin gốc gia hạn: đổi ngày khai giảng về sau không kéo hạn này theo. */
  dueExtended: z.boolean(),
  extensionReason: z.string().nullable(),
  /** Tài khoản học viên, để danh sách quá hạn tạm đóng được. */
  studentAccountId: z.string().uuid().nullable(),
  /** Giá trước ưu đãi chi tiêu lớn; null khi hoá đơn không có ưu đãi này. */
  originalAmount: z.number().nullable(),
  /** Cùng null hoặc cùng có với originalAmount. */
  loyaltyDiscountPercent: z.number().nullable(),
});

export type InvoiceSummary = z.infer<typeof invoiceSummarySchema>;

/** Khớp BillingConstants.Limits.MAX_EXTENSION_REASON_LENGTH. */
export const MAX_EXTENSION_REASON_LENGTH = 500;

/** Khớp từng field với PaymentResponse ở backend - KHÔNG có gatewayTransactionId (payload này đi ra
 * một endpoint public, backend cố ý không trả mã giao dịch). */
export const paymentSchema = z.object({
  id: z.string().uuid(),
  amount: z.number(),
  method: z.enum([
    PAYMENT_METHOD.momo,
    PAYMENT_METHOD.vnpay,
    PAYMENT_METHOD.manual,
    PAYMENT_METHOD.cash,
    PAYMENT_METHOD.bankTransfer,
  ]),
  status: z.enum([
    PAYMENT_STATUS.pending,
    PAYMENT_STATUS.success,
    PAYMENT_STATUS.failed,
    PAYMENT_STATUS.rejected,
  ]),
  paidAt: z.string().nullable(),
  createdAt: z.string(),
  /** Số phiếu thu / nội dung chuyển khoản - chỉ có ở lần thu tay. */
  note: z.string().nullable().optional(),
});

export type Payment = z.infer<typeof paymentSchema>;

/** Quá mốc này mà cổng chưa báo kết quả thì giao dịch chờ được hiển thị là hết hạn. */
const PENDING_PAYMENT_EXPIRY_MS = 30 * 60 * 1000;

const EXPIRED_PAYMENT_LABEL = "Hết hạn";

/** Chỉ là nhãn: trạng thái lưu vẫn là PENDING, nên cổng báo kết quả muộn vẫn được ghi nhận. */
export function paymentStatusLabel(payment: Payment): string {
  const isExpired =
    payment.status === PAYMENT_STATUS.pending &&
    Date.now() - new Date(payment.createdAt).getTime() > PENDING_PAYMENT_EXPIRY_MS;
  return isExpired ? EXPIRED_PAYMENT_LABEL : PAYMENT_STATUS_LABEL[payment.status];
}

/** Khớp InvoiceDetailResponse(invoice, payments) ở backend. */
export const invoiceDetailSchema = z.object({
  invoice: invoiceSummarySchema,
  payments: z.array(paymentSchema),
});

export type InvoiceDetail = z.infer<typeof invoiceDetailSchema>;

/** Khớp InitiateOnlinePaymentResponse(payUrl) ở backend. */
export const payUrlSchema = z.object({
  payUrl: z.string(),
});

/** Khớp từng field với ComboResponse ở backend - đổi tên là breaking. */
export const comboSchema = z.object({
  id: z.string().uuid(),
  studentProfileId: z.string().uuid(),
  /** Null khi backend không tra được họ tên của hồ sơ này. */
  studentName: z.string().nullable(),
  branchId: z.string().uuid(),
  totalOriginalAmount: z.number(),
  /** % giảm, scale 2 ở backend (NUMERIC(5,2)) - snapshot lúc tạo, không đổi khi bậc giảm giá đổi. */
  discountPercent: z.number(),
  totalDiscountedAmount: z.number(),
  dueDate: z.string(),
  createdAt: z.string(),
  courseCount: z.number().int(),
});

export type Combo = z.infer<typeof comboSchema>;

/** Khớp ComboEnrollmentResponse ở backend. */
export const comboEnrollmentSchema = z.object({
  id: z.string().uuid(),
  enrollmentId: z.string().uuid(),
  courseId: z.string().uuid(),
  /** Null khi backend không tra được lớp của ghi danh này. */
  courseName: z.string().nullable(),
  classCode: z.string().nullable(),
  originalTuitionFee: z.number(),
});

export type ComboEnrollment = z.infer<typeof comboEnrollmentSchema>;

/** Khớp ComboDetailResponse(combo, enrollments, invoices) ở backend. Mảng invoices gồm CẢ hoá đơn đã
 * huỷ - kế toán cần thấy để hiểu vì sao số đợt nhảy số. */
export const comboDetailSchema = z.object({
  combo: comboSchema,
  enrollments: z.array(comboEnrollmentSchema),
  invoices: z.array(invoiceSummarySchema),
});

export type ComboDetail = z.infer<typeof comboDetailSchema>;

/** Khớp ComboDiscountTierResponse ở backend. */
export const comboDiscountTierSchema = z.object({
  id: z.string().uuid(),
  minCourseCount: z.number().int(),
  discountPercent: z.number(),
  active: z.boolean(),
});

export type ComboDiscountTier = z.infer<typeof comboDiscountTierSchema>;

/** Khớp BillingConstants.Limits.LOYALTY_WINDOW_MONTHS: chỉ tính tiền đã đóng trong chừng này tháng gần nhất. */
export const LOYALTY_WINDOW_MONTHS = 12;

/** Khớp LoyaltyDiscountTierResponse ở backend. */
export const loyaltyDiscountTierSchema = z.object({
  id: z.string().uuid(),
  minSpentAmount: z.number(),
  discountPercent: z.number(),
  active: z.boolean(),
});

export type LoyaltyDiscountTier = z.infer<typeof loyaltyDiscountTierSchema>;

/**
 * Khớp StudentLoyaltySpendingResponse ở backend: một học viên đã chi bao nhiêu trong 12 tháng. null nghĩa là "không có":
 * chưa được giảm, hoặc đã ở bậc cao nhất nên không còn bậc kế tiếp.
 */
export const studentLoyaltySpendingSchema = z.object({
  studentProfileId: z.string().uuid(),
  studentName: z.string().nullable(),
  spentAmount: z.number(),
  currentDiscountPercent: z.number().nullable(),
  nextTierMinSpentAmount: z.number().nullable(),
  nextTierDiscountPercent: z.number().nullable(),
  amountToNextTier: z.number().nullable(),
});

export type StudentLoyaltySpending = z.infer<typeof studentLoyaltySpendingSchema>;

/** Khớp BillingConstants.Limits.MIN_MEMBERS_PER_GROUP - dưới mốc này backend trả BILLING_GROUP_MINIMUM_SIZE. */
export const MIN_GROUP_MEMBERS = 2;

/** Khớp GroupRegistrationMemberResponse ở backend. */
export const groupRegistrationMemberSchema = z.object({
  enrollmentId: z.string().uuid(),
  studentProfileId: z.string().uuid(),
  studentName: z.string().nullable(),
  originalTuitionFee: z.number(),
  /** Trần tổng hoá đơn của ghi danh này sau giảm nhóm. */
  discountedTuitionFee: z.number(),
});

export type GroupRegistrationMember = z.infer<typeof groupRegistrationMemberSchema>;

/** Khớp GroupRegistrationResponse ở backend - đổi tên field là breaking. */
export const groupRegistrationSchema = z.object({
  id: z.string().uuid(),
  courseId: z.string().uuid(),
  courseName: z.string().nullable(),
  branchId: z.string().uuid(),
  discountPercent: z.number(),
  createdAt: z.string(),
  members: z.array(groupRegistrationMemberSchema),
});

export type GroupRegistration = z.infer<typeof groupRegistrationSchema>;

export interface CreateGroupRegistrationPayload {
  readonly enrollmentIds: readonly string[];
}

/** Hoá đơn của combo tự lập, hạn là ngày thứ 7 từ lớp khai giảng sớm nhất. */
export interface CreateComboPayload {
  readonly studentProfileId: string;
  readonly enrollmentIds: readonly string[];
}

export interface CreateComboInvoicePayload {
  readonly comboId: string;
}

export interface CreateComboDiscountTierPayload {
  readonly minCourseCount: number;
  readonly discountPercent: number;
}

export interface UpdateComboDiscountTierPayload {
  readonly discountPercent: number;
  readonly active: boolean;
}

export interface CreateLoyaltyDiscountTierPayload {
  readonly minSpentAmount: number;
  readonly discountPercent: number;
}

export interface UpdateLoyaltyDiscountTierPayload {
  readonly discountPercent: number;
  readonly active: boolean;
}

/** Số tiền và hạn do hệ thống tính. */
export interface CreateInvoicePayload {
  readonly enrollmentId: string;
}

export interface ExtendInvoiceDuePayload {
  /** ISO date (yyyy-MM-dd) - backend nhận LocalDate. */
  readonly dueDate: string;
  readonly reason: string;
}

export interface InitiateOnlinePaymentPayload {
  readonly gateway: OnlineGateway;
}

export interface RecordManualPaymentPayload {
  readonly amount: number;
  readonly method: OfflinePaymentMethod;
  readonly note?: string;
}
