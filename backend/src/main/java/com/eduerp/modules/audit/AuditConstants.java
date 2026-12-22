package com.eduerp.modules.audit;

/** Từ vựng của riêng bảng audit_logs. Module publish sự kiện không cần biết các tên này — chỉ audit
 * (nơi map sự kiện sang một dòng log) và dashboard (nơi lọc lại "N lượt đăng nhập gần nhất") cần. */
public final class AuditConstants {

    private AuditConstants() {
    }

    public static final class Actions {
        private Actions() {
        }

        public static final String LOGIN = "LOGIN";
        public static final String ROLE_CREATE = "ROLE_CREATE";
        public static final String PERMISSION_GROUP_CREATE = "PERMISSION_GROUP_CREATE";
        public static final String ACCOUNT_TRANSFER_BRANCH = "ACCOUNT_TRANSFER_BRANCH";
        public static final String BRANCH_CREATE = "BRANCH_CREATE";
        public static final String BRANCH_UPDATE = "BRANCH_UPDATE";
        public static final String COURSE_CREATE = "COURSE_CREATE";
        public static final String COURSE_UPDATE = "COURSE_UPDATE";
        public static final String CLASS_CREATE = "CLASS_CREATE";
        public static final String CLASS_UPDATE = "CLASS_UPDATE";
        public static final String ACCOUNT_CREATE = "ACCOUNT_CREATE";
        public static final String ACCOUNT_INVITE_RESEND = "ACCOUNT_INVITE_RESEND";
        public static final String ACCOUNT_INVITE_REVOKE = "ACCOUNT_INVITE_REVOKE";
        public static final String TEACHER_PAY_UPDATE = "TEACHER_PAY_UPDATE";
        public static final String TEACHER_LEAVE = "TEACHER_LEAVE";
        public static final String TEACHER_LAST_WORK_DATE_CORRECT = "TEACHER_LAST_WORK_DATE_CORRECT";
        public static final String PAYROLL_RUN_APPROVE = "PAYROLL_RUN_APPROVE";
        public static final String PAYSLIP_PAY = "PAYSLIP_PAY";
        public static final String PAYSLIP_PAYMENT_UNDO = "PAYSLIP_PAYMENT_UNDO";
        public static final String ENROLLMENT_CREATE = "ENROLLMENT_CREATE";
        public static final String ENROLLMENT_ACCEPT_SCHEDULE_CONFLICT = "ENROLLMENT_ACCEPT_SCHEDULE_CONFLICT";
        public static final String ENROLLMENT_WITHDRAW = "ENROLLMENT_WITHDRAW";
        public static final String ENROLLMENT_COMPLETE = "ENROLLMENT_COMPLETE";
        public static final String INVOICE_CREATE = "INVOICE_CREATE";
        public static final String PAYMENT_RECEIVED = "PAYMENT_RECEIVED";
        public static final String INVOICE_OVERDUE = "INVOICE_OVERDUE";
        public static final String INVOICE_CANCEL = "INVOICE_CANCEL";
        public static final String INVOICE_DUE_EXTEND = "INVOICE_DUE_EXTEND";
        public static final String COMBO_CREATE = "COMBO_CREATE";
        public static final String COMBO_CANCEL = "COMBO_CANCEL";
        public static final String GROUP_REGISTRATION_CREATE = "GROUP_REGISTRATION_CREATE";
        public static final String GROUP_REGISTRATION_CANCEL = "GROUP_REGISTRATION_CANCEL";
        public static final String GRADE_RECORD = "GRADE_RECORD";
        public static final String ATTENDANCE_RECORD = "ATTENDANCE_RECORD";
        public static final String ASSIGNMENT_CREATE = "ASSIGNMENT_CREATE";
        public static final String ASSIGNMENT_RESULTS_RECORD = "ASSIGNMENT_RESULTS_RECORD";
        public static final String MINI_TASK_CREATE = "MINI_TASK_CREATE";
        public static final String ROLE_UPDATE = "ROLE_UPDATE";
        public static final String PERMISSION_GROUP_UPDATE = "PERMISSION_GROUP_UPDATE";
        public static final String ACCOUNT_ROLE_CHANGE = "ACCOUNT_ROLE_CHANGE";
        public static final String ACCOUNT_DISABLE = "ACCOUNT_DISABLE";
        public static final String ACCOUNT_ENABLE = "ACCOUNT_ENABLE";
        public static final String ACCOUNT_CLOSE = "ACCOUNT_CLOSE";
        public static final String ACCOUNT_SIGN_OUT_EVERYWHERE = "ACCOUNT_SIGN_OUT_EVERYWHERE";
        public static final String CLASS_START = "CLASS_START";
        public static final String CLASS_COMPLETE = "CLASS_COMPLETE";
        public static final String CLASS_CANCEL = "CLASS_CANCEL";
    }

    public static final class EntityTypes {
        private EntityTypes() {
        }

        public static final String ACCOUNT = "ACCOUNT";
        public static final String ROLE = "ROLE";
        public static final String PERMISSION_GROUP = "PERMISSION_GROUP";
        public static final String BRANCH = "BRANCH";
        public static final String COURSE = "COURSE";
        public static final String CLASS = "CLASS";
        public static final String TEACHER_PROFILE = "TEACHER_PROFILE";
        public static final String PAYROLL_RUN = "PAYROLL_RUN";
        public static final String PAYSLIP = "PAYSLIP";
        public static final String ENROLLMENT = "ENROLLMENT";
        public static final String INVOICE = "INVOICE";
        public static final String COMBO = "COMBO";
        public static final String GROUP_REGISTRATION = "GROUP_REGISTRATION";
        public static final String GRADE_ENTRY = "GRADE_ENTRY";
        public static final String ATTENDANCE_SESSION = "ATTENDANCE_SESSION";
        public static final String ASSIGNMENT = "ASSIGNMENT";
        public static final String MINI_TASK = "MINI_TASK";
    }
}
