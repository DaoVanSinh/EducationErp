/** Lỗi của hai ô liên hệ bắt buộc. Dùng chung cho phiếu tư vấn đầy đủ và popup đăng ký nhanh. */
export interface ContactErrors {
  readonly fullName?: string;
  readonly phone?: string;
}

function phoneError(phone: string): string | undefined {
  if (phone.length === 0) {
    return "Vui lòng nhập số điện thoại liên hệ";
  }
  if (!/^[0-9+ ]{9,13}$/.test(phone)) {
    return "Số điện thoại gồm 9–13 chữ số";
  }
  return undefined;
}

export function contactErrors(fullName: string, phone: string): ContactErrors {
  return {
    fullName: fullName.trim().length === 0 ? "Vui lòng nhập họ và tên của bạn" : undefined,
    phone: phoneError(phone.trim()),
  };
}

export function hasContactErrors(errors: ContactErrors): boolean {
  return errors.fullName !== undefined || errors.phone !== undefined;
}
