/** Đường dẫn API. Một chỗ duy nhất, để đổi endpoint không phải đi tìm chuỗi trong component. */
export const API_ROUTE = {
  auth: {
    login: "/api/auth/login",
    completeInvite: "/api/auth/complete-invite",
    refresh: "/api/auth/refresh",
    logout: "/api/auth/logout",
  },
  account: {
    me: "/api/account/me",
    profile: "/api/account/profile",
    avatar: "/api/account/avatar",
    changePassword: "/api/account/change-password",
    forgotPassword: "/api/account/forgot-password",
    resetPassword: "/api/account/reset-password",
  },
  rbac: {
    accounts: "/api/rbac/accounts",
    catalog: "/api/rbac/catalog",
    roles: "/api/rbac/roles",
    role: (roleId: string) => `/api/rbac/roles/${roleId}`,
    permissionGroups: "/api/rbac/permission-groups",
    permissionGroup: (permissionGroupId: string) => `/api/rbac/permission-groups/${permissionGroupId}`,
    accountBranch: (accountId: string) => `/api/rbac/accounts/${accountId}/transfer-branch`,
    accountResendInvite: (accountId: string) => `/api/rbac/accounts/${accountId}/resend-invite`,
    accountRevokeInvite: (accountId: string) => `/api/rbac/accounts/${accountId}/revoke-invite`,
    accountRole: (accountId: string) => `/api/rbac/accounts/${accountId}/role`,
    accountDisable: (accountId: string) => `/api/rbac/accounts/${accountId}/disable`,
    accountEnable: (accountId: string) => `/api/rbac/accounts/${accountId}/enable`,
    accountClose: (accountId: string) => `/api/rbac/accounts/${accountId}/close`,
    accountSignOutEverywhere: (accountId: string) => `/api/rbac/accounts/${accountId}/sign-out-everywhere`,
  },
  dashboard: {
    stats: "/api/dashboard/stats",
  },
  organization: {
    branches: "/api/organization/branches",
    branch: (branchId: string) => `/api/organization/branches/${branchId}`,
  },
  courses: {
    courses: "/api/courses/courses",
    course: (courseId: string) => `/api/courses/courses/${courseId}`,
    classes: "/api/courses/classes",
    class: (classId: string) => `/api/courses/classes/${classId}`,
    classStart: (classId: string) => `/api/courses/classes/${classId}/start`,
    classComplete: (classId: string) => `/api/courses/classes/${classId}/complete`,
    classCancel: (classId: string) => `/api/courses/classes/${classId}/cancel`,
    /** Cổng giảng dạy: lớp của CHÍNH giáo viên đang đăng nhập (READ_TEACHING). */
    myClasses: "/api/courses/me/classes",
  },
  teachers: {
    profiles: "/api/teachers/profiles",
    profile: (profileId: string) => `/api/teachers/profiles/${profileId}`,
    /** Điều khoản lương - cần quyền lương, không phải quyền giáo viên. */
    profilePay: (profileId: string) => `/api/teachers/profiles/${profileId}/pay`,
    profileLeave: (profileId: string) => `/api/teachers/profiles/${profileId}/leave`,
    profileBranchHistory: (profileId: string) => `/api/teachers/profiles/${profileId}/branch-history`,
  },
  students: {
    profiles: "/api/students/profiles",
    profile: (profileId: string) => `/api/students/profiles/${profileId}`,
  },
  payroll: {
    /** Phiếu lương CỦA CHÍNH người gọi - không cần quyền READ_PAYROLL, dùng cho tab "Lương" của trang Hồ sơ của tôi. */
    myPayslips: "/api/payroll/me/payslips",
    /** Phiếu của kỳ đã chốt để chi trả: admin chi nhánh luôn bị ép về chi nhánh của mình. */
    branchPayslips: "/api/payroll/branch-payslips",
    branchPayslipPay: (payslipId: string) => `/api/payroll/branch-payslips/${payslipId}/pay`,
    branchPayslipUndo: (payslipId: string) => `/api/payroll/branch-payslips/${payslipId}/undo-payment`,
    runs: "/api/payroll/runs",
    run: (runId: string) => `/api/payroll/runs/${runId}`,
    runRecalculate: (runId: string) => `/api/payroll/runs/${runId}/recalculate`,
    runFinalize: (runId: string) => `/api/payroll/runs/${runId}/finalize`,
    payslip: (runId: string, payslipId: string) => `/api/payroll/runs/${runId}/payslips/${payslipId}`,
  },
  enrollment: {
    enrollments: "/api/enrollment/enrollments",
    enrollment: (enrollmentId: string) => `/api/enrollment/enrollments/${enrollmentId}`,
    enrollmentWithdraw: (enrollmentId: string) => `/api/enrollment/enrollments/${enrollmentId}/withdraw`,
    enrollmentComplete: (enrollmentId: string) => `/api/enrollment/enrollments/${enrollmentId}/complete`,
  },
  billing: {
    invoices: "/api/billing/invoices",
    invoice: (invoiceId: string) => `/api/billing/invoices/${invoiceId}`,
    invoiceOnlinePayment: (invoiceId: string) => `/api/billing/invoices/${invoiceId}/online-payment`,
    invoiceManualPayment: (invoiceId: string) => `/api/billing/invoices/${invoiceId}/manual-payment`,
    invoiceCancel: (invoiceId: string) => `/api/billing/invoices/${invoiceId}/cancel`,
    invoiceExtend: (invoiceId: string) => `/api/billing/invoices/${invoiceId}/extend`,
    combos: "/api/billing/combos",
    combo: (comboId: string) => `/api/billing/combos/${comboId}`,
    comboCancel: (comboId: string) => `/api/billing/combos/${comboId}/cancel`,
    /** comboId nằm trong body, mirror POST /api/billing/invoices vốn nhận enrollmentId trong body. */
    comboInvoices: "/api/billing/combos/invoices",
    groupRegistrations: "/api/billing/group-registrations",
    groupRegistrationCancel: (groupId: string) => `/api/billing/group-registrations/${groupId}/cancel`,
    comboDiscountTiers: "/api/billing/combo-discount-tiers",
    comboDiscountTier: (tierId: string) => `/api/billing/combo-discount-tiers/${tierId}`,
    loyaltyDiscountTiers: "/api/billing/loyalty-discount-tiers",
    loyaltyDiscountTier: (tierId: string) => `/api/billing/loyalty-discount-tiers/${tierId}`,
    loyaltyStudentSpending: "/api/billing/loyalty-discount-tiers/student-spending",
    /** Public ở backend - trang Return URL gọi được khi phụ huynh chưa đăng nhập. */
    paymentStatus: (gatewayTransactionId: string) =>
      `/api/billing/payments/${gatewayTransactionId}/status`,
    /** Public - trang Return URL gửi lại nguyên query string VNPay đã ký để backend xác nhận. */
    vnpayReturn: "/api/billing/payments/return/vnpay",
    /** Cổng học tập: hoá đơn + lịch sử thanh toán của CHÍNH học viên (READ_LEARNING). */
    myInvoices: "/api/billing/me/invoices",
    /** Cổng học tập: học viên tự tạo link thanh toán online cho hoá đơn của chính mình. */
    myInvoiceOnlinePayment: (invoiceId: string) => `/api/billing/me/invoices/${invoiceId}/online-payment`,
  },
  academic: {
    /** POST upsert điểm một cột - classId/enrollmentId/courseGradeColumnId nằm trong body. */
    grades: "/api/academic/grades",
    classGradebook: (classId: string) => `/api/academic/classes/${classId}/gradebook`,
    classGradebookExport: (classId: string) => `/api/academic/classes/${classId}/gradebook/export`,
    classProgress: (classId: string) => `/api/academic/classes/${classId}/progress`,
    classProgressExport: (classId: string) => `/api/academic/classes/${classId}/progress/export`,
    studentSummary: (studentProfileId: string) => `/api/academic/students/${studentProfileId}/summary`,
    /** Cổng học tập: lớp, lịch, điểm, tiến trình của CHÍNH học viên (READ_LEARNING). */
    myClasses: "/api/academic/me/classes",
  },
  attendance: {
    /** POST upsert một buổi theo (classId, sessionDate) - classId nằm trong body. */
    sessions: "/api/attendance/sessions",
    classAttendance: (classId: string) => `/api/attendance/classes/${classId}`,
    /** Cổng học tập: điểm danh của CHÍNH học viên (READ_LEARNING). */
    myClasses: "/api/attendance/me/classes",
    /** Lớp giáo viên từng dạy, kể cả đã bàn giao - tính từ các buổi được ghi giờ cho họ. */
    myTaughtClasses: "/api/attendance/me/taught-classes",
  },
  assessment: {
    assignments: "/api/assessment/assignments",
    assignment: (assignmentId: string) => `/api/assessment/assignments/${assignmentId}`,
    assignmentResults: (assignmentId: string) => `/api/assessment/assignments/${assignmentId}/results`,
    classAssignments: (classId: string) => `/api/assessment/classes/${classId}/assignments`,
    miniTasks: "/api/assessment/mini-tasks",
    miniTask: (miniTaskId: string) => `/api/assessment/mini-tasks/${miniTaskId}`,
    classMiniTasks: (classId: string) => `/api/assessment/classes/${classId}/mini-tasks`,
    /** Cổng học tập: bài tập + mini-task của CHÍNH học viên (READ_LEARNING). */
    myClasses: "/api/assessment/me/classes",
    myMiniTask: (miniTaskId: string) => `/api/assessment/me/mini-tasks/${miniTaskId}`,
    myMiniTaskAttempts: (miniTaskId: string) => `/api/assessment/me/mini-tasks/${miniTaskId}/attempts`,
    myAssignmentSubmission: (assignmentId: string) => `/api/assessment/me/assignments/${assignmentId}/submission`,
  },
  landing: {
    overview: "/api/landing/overview",
    consultations: "/api/landing/consultations",
    adminConfig: "/api/landing/admin/config",
    adminConsultations: "/api/landing/admin/consultations",
    adminConsultationById: (consultationId: string) =>
      `/api/landing/admin/consultations/${consultationId}`,
  },
  mcp: {
    connector: "/api/mcp/my/connector",
    rotateSecret: "/api/mcp/my/connector/secret",
    mcps: "/api/mcp/my/mcps",
    connections: "/api/mcp/my/connections",
    revokeConnection: (connectionId: number) => `/api/mcp/my/connections/${connectionId}/revoke`,
  },
} as const;

/**
 * Hai endpoint không bao giờ được thử refresh khi gặp 401: đăng nhập sai mật khẩu thì 401 là câu trả
 * lời cuối cùng, còn refresh thất bại mà lại gọi refresh nữa thì thành vòng lặp.
 */
export const ENDPOINTS_WITHOUT_SESSION_RETRY: readonly string[] = [
  API_ROUTE.auth.login,
  API_ROUTE.auth.completeInvite,
  API_ROUTE.auth.refresh,
  API_ROUTE.account.forgotPassword,
  API_ROUTE.account.resetPassword,
];

/**
 * Endpoint public có path động nên không so khớp được bằng danh sách chuỗi ở trên -
 * {@code apiClient} tự bỏ qua lượt refresh với mọi path bắt đầu bằng tiền tố này.
 */
export const PUBLIC_PATH_PREFIXES: readonly string[] = [
  "/api/billing/payments/",
  "/api/landing/overview",
  "/api/landing/consultations",
];
