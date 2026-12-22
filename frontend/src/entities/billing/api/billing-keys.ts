export const billingKeys = {
  all: ["billing"] as const,
  lists: () => [...billingKeys.all, "invoice", "list"] as const,
  list: (page: number, size: number, enrollmentId?: string, studentProfileId?: string, status?: string, branchId?: string) =>
    [...billingKeys.lists(), { page, size, enrollmentId, studentProfileId, status, branchId }] as const,
  detail: (invoiceId: string) => [...billingKeys.all, "invoice", "detail", invoiceId] as const,
  comboLists: () => [...billingKeys.all, "combo", "list"] as const,
  comboList: (page: number, size: number, studentProfileId?: string, branchId?: string) =>
    [...billingKeys.comboLists(), { page, size, studentProfileId, branchId }] as const,
  comboDetail: (comboId: string) => [...billingKeys.all, "combo", "detail", comboId] as const,
  groupLists: () => [...billingKeys.all, "group", "list"] as const,
  groupList: (page: number, size: number, courseId?: string, branchId?: string) =>
    [...billingKeys.groupLists(), { page, size, courseId, branchId }] as const,
  discountTiers: () => [...billingKeys.all, "combo", "discount-tier", "list"] as const,
  loyaltyTiers: () => [...billingKeys.all, "loyalty", "discount-tier", "list"] as const,
  loyaltySpendingLists: () => [...billingKeys.all, "loyalty", "spending", "list"] as const,
  loyaltySpendingList: (page: number, size: number, branchId?: string) =>
    [...billingKeys.loyaltySpendingLists(), { page, size, branchId }] as const,
  paymentStatus: (gatewayTransactionId: string) =>
    [...billingKeys.all, "payment", "status", gatewayTransactionId] as const,
  vnpayReturn: (signedQuery: string) => [...billingKeys.all, "payment", "vnpay-return", signedQuery] as const,
} as const;
