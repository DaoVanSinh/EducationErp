import { AccountsPage, type ProfileAccountDialogs } from "@/modules/rbac";
import { CreateStudentDialog } from "@/modules/students";
import { CreateTeacherDialog } from "@/modules/teachers";
import { ROLE_CODE } from "@/shared/constants/permissions";

/**
 * Màn Tài khoản của admin gốc tạo được mọi loại tài khoản ở một chỗ: chọn Giáo viên / Học viên thì mở đúng hộp tạo
 * hồ sơ của module đó. Ghép ở tầng app vì module rbac không được import thẳng module teachers / students.
 */
const PROFILE_DIALOGS: ProfileAccountDialogs = {
  [ROLE_CODE.teacher]: CreateTeacherDialog,
  [ROLE_CODE.student]: CreateStudentDialog,
};

export function AccountsRoute() {
  return <AccountsPage profileDialogs={PROFILE_DIALOGS} />;
}
