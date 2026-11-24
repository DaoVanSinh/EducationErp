/**
 * Thông tin đã gõ ở hộp "Tạo tài khoản" trước khi chọn vai trò có hồ sơ riêng (giáo viên, học viên). Hộp tạo
 * giáo viên / học viên nhận lại để người dùng không phải gõ lại email, họ tên, chi nhánh.
 */
export interface AccountDraft {
  readonly email: string;
  readonly fullName: string;
  readonly homeBranchId: string;
}

/** Props chung của hộp tạo giáo viên / học viên, để màn Tài khoản mở được cả hai mà không phụ thuộc module đó. */
export interface ProfileAccountDialogProps {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly initial?: AccountDraft;
}
