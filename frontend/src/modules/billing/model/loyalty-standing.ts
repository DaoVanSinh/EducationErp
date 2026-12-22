import type { StudentLoyaltySpending } from "@/entities/billing";
import { formatter } from "@/shared/lib/format";

/** Học viên không tra được tên (hồ sơ đã xoá...) vẫn phải có một dòng để admin thấy tiền. */
export const UNKNOWN_STUDENT_NAME = "Học viên không rõ tên";

/** Nhãn của cột "đang được giảm": nếu lập hoá đơn ghi danh mới ngay bây giờ thì giảm bao nhiêu. */
export function currentDiscountLabel(row: StudentLoyaltySpending): string {
  if (row.currentDiscountPercent === null) {
    return "Chưa được giảm";
  }
  return `Đang giảm ${row.currentDiscountPercent}%`;
}

/** Dòng gợi ý dưới tên: còn thiếu bao nhiêu để lên bậc kế tiếp, hoặc vì sao không còn bậc nào. */
export function nextTierHint(row: StudentLoyaltySpending): string {
  if (row.amountToNextTier !== null && row.nextTierDiscountPercent !== null) {
    return `Còn thiếu ${formatter.money(row.amountToNextTier)} để được giảm ${row.nextTierDiscountPercent}%`;
  }
  if (row.currentDiscountPercent !== null) {
    return "Đã ở bậc cao nhất";
  }
  return "Chưa có bậc ưu đãi nào đang bật";
}
