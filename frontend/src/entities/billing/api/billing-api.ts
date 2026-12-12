import {
  comboDetailSchema,
  comboDiscountTierSchema,
  comboSchema,
  groupRegistrationSchema,
  invoiceDetailSchema,
  invoiceSummarySchema,
  loyaltyDiscountTierSchema,
  paymentSchema,
  payUrlSchema,
  studentLoyaltySpendingSchema,
  type CreateComboDiscountTierPayload,
  type CreateComboInvoicePayload,
  type CreateComboPayload,
  type CreateGroupRegistrationPayload,
  type CreateInvoicePayload,
  type CreateLoyaltyDiscountTierPayload,
  type ExtendInvoiceDuePayload,
  type InitiateOnlinePaymentPayload,
  type RecordManualPaymentPayload,
  type UpdateComboDiscountTierPayload,
  type UpdateLoyaltyDiscountTierPayload,
} from "@/entities/billing/model/billing-schema";
import { apiClient } from "@/shared/api/api-client";
import { pageResponseSchema } from "@/shared/api/schemas";
import { API_ROUTE } from "@/shared/constants/api-routes";
import { z } from "zod";

const invoicePageSchema = pageResponseSchema(invoiceSummarySchema);
const comboPageSchema = pageResponseSchema(comboSchema);
const comboDiscountTierListSchema = z.array(comboDiscountTierSchema);
const loyaltyDiscountTierListSchema = z.array(loyaltyDiscountTierSchema);
const studentLoyaltySpendingPageSchema = pageResponseSchema(studentLoyaltySpendingSchema);
const groupRegistrationPageSchema = pageResponseSchema(groupRegistrationSchema);

export const billingApi = {
  async listGroupRegistrations(page: number, size: number, courseId?: string, branchId?: string) {
    return groupRegistrationPageSchema.parse(
      await apiClient.get<unknown>(API_ROUTE.billing.groupRegistrations, { page, size, courseId, branchId }),
    );
  },

  async createGroupRegistration(payload: CreateGroupRegistrationPayload) {
    return groupRegistrationSchema.parse(
      await apiClient.post<unknown>(API_ROUTE.billing.groupRegistrations, payload),
    );
  },

  async cancelGroupRegistration(groupId: string): Promise<void> {
    await apiClient.post<void>(API_ROUTE.billing.groupRegistrationCancel(groupId));
  },

  async listInvoices(
    page: number,
    size: number,
    enrollmentId?: string,
    studentProfileId?: string,
    status?: string,
    branchId?: string,
  ) {
    return invoicePageSchema.parse(
      await apiClient.get<unknown>(API_ROUTE.billing.invoices, {
        page,
        size,
        enrollmentId,
        studentProfileId,
        status,
        branchId,
      }),
    );
  },

  async getInvoice(invoiceId: string) {
    return invoiceDetailSchema.parse(await apiClient.get<unknown>(API_ROUTE.billing.invoice(invoiceId)));
  },

  async createInvoice(payload: CreateInvoicePayload) {
    return invoiceSummarySchema.parse(await apiClient.post<unknown>(API_ROUTE.billing.invoices, payload));
  },

  async initiateOnlinePayment(invoiceId: string, payload: InitiateOnlinePaymentPayload) {
    return payUrlSchema.parse(
      await apiClient.post<unknown>(API_ROUTE.billing.invoiceOnlinePayment(invoiceId), payload),
    );
  },

  async recordManualPayment(invoiceId: string, payload: RecordManualPaymentPayload) {
    return invoiceSummarySchema.parse(
      await apiClient.post<unknown>(API_ROUTE.billing.invoiceManualPayment(invoiceId), payload),
    );
  },

  /** Chỉ admin gốc: hoá đơn rời danh sách quá hạn. */
  async extendInvoiceDue(invoiceId: string, payload: ExtendInvoiceDuePayload) {
    return invoiceSummarySchema.parse(await apiClient.post<unknown>(API_ROUTE.billing.invoiceExtend(invoiceId), payload));
  },

  async cancelInvoice(invoiceId: string): Promise<void> {
    await apiClient.post<void>(API_ROUTE.billing.invoiceCancel(invoiceId));
  },

  async listCombos(page: number, size: number, studentProfileId?: string, branchId?: string) {
    return comboPageSchema.parse(
      await apiClient.get<unknown>(API_ROUTE.billing.combos, { page, size, studentProfileId, branchId }),
    );
  },

  async getCombo(comboId: string) {
    return comboDetailSchema.parse(await apiClient.get<unknown>(API_ROUTE.billing.combo(comboId)));
  },

  async createCombo(payload: CreateComboPayload) {
    return comboSchema.parse(await apiClient.post<unknown>(API_ROUTE.billing.combos, payload));
  },

  async cancelCombo(comboId: string): Promise<void> {
    await apiClient.post<void>(API_ROUTE.billing.comboCancel(comboId));
  },

  /** Trả về một InvoiceSummary như createInvoice - hoá đơn combo và hoá đơn đơn-khoá cùng một kiểu. */
  async createComboInvoice(payload: CreateComboInvoicePayload) {
    return invoiceSummarySchema.parse(
      await apiClient.post<unknown>(API_ROUTE.billing.comboInvoices, payload),
    );
  },

  /** Không phân trang: backend trả thẳng một mảng (số bậc là con số nhỏ do admin tự nhập). */
  async listComboDiscountTiers() {
    return comboDiscountTierListSchema.parse(
      await apiClient.get<unknown>(API_ROUTE.billing.comboDiscountTiers),
    );
  },

  async createComboDiscountTier(payload: CreateComboDiscountTierPayload) {
    return comboDiscountTierSchema.parse(
      await apiClient.post<unknown>(API_ROUTE.billing.comboDiscountTiers, payload),
    );
  },

  async updateComboDiscountTier(tierId: string, payload: UpdateComboDiscountTierPayload) {
    return comboDiscountTierSchema.parse(
      await apiClient.patch<unknown>(API_ROUTE.billing.comboDiscountTier(tierId), payload),
    );
  },

  async listLoyaltyDiscountTiers() {
    return loyaltyDiscountTierListSchema.parse(
      await apiClient.get<unknown>(API_ROUTE.billing.loyaltyDiscountTiers),
    );
  },

  /** Học viên đã chi bao nhiêu trong 12 tháng, chi nhiều nhất trước - backend tự chốt thứ tự. */
  async listStudentLoyaltySpending(page: number, size: number, branchId?: string) {
    return studentLoyaltySpendingPageSchema.parse(
      await apiClient.get<unknown>(API_ROUTE.billing.loyaltyStudentSpending, { page, size, branchId }),
    );
  },

  async createLoyaltyDiscountTier(payload: CreateLoyaltyDiscountTierPayload) {
    return loyaltyDiscountTierSchema.parse(
      await apiClient.post<unknown>(API_ROUTE.billing.loyaltyDiscountTiers, payload),
    );
  },

  async updateLoyaltyDiscountTier(tierId: string, payload: UpdateLoyaltyDiscountTierPayload) {
    return loyaltyDiscountTierSchema.parse(
      await apiClient.patch<unknown>(API_ROUTE.billing.loyaltyDiscountTier(tierId), payload),
    );
  },

  /** Endpoint public - gọi được khi chưa đăng nhập (trang Return URL). */
  async getPaymentStatus(gatewayTransactionId: string) {
    return paymentSchema.parse(
      await apiClient.get<unknown>(API_ROUTE.billing.paymentStatus(gatewayTransactionId)),
    );
  },

  /**
   * Endpoint public - gửi lại nguyên bộ tham số VNPay đã ký trên Return URL. Backend kiểm chữ ký rồi
   * xử lý như một lần IPN (idempotent), trả trạng thái thật của giao dịch.
   */
  async confirmVnpayReturn(signedParams: Record<string, string>) {
    return paymentSchema.parse(await apiClient.get<unknown>(API_ROUTE.billing.vnpayReturn, signedParams));
  },

  /** Học viên tự tạo link thanh toán cho hoá đơn của chính mình (READ_LEARNING). */
  async initiateMyOnlinePayment(invoiceId: string, payload: InitiateOnlinePaymentPayload) {
    return payUrlSchema.parse(
      await apiClient.post<unknown>(API_ROUTE.billing.myInvoiceOnlinePayment(invoiceId), payload),
    );
  },
} as const;
