import {
  CONSULTATION_STATUS,
  type ConsultationItem,
} from "@/modules/landing/model/landing-schema";

/** Chỉ đăng ký chưa ai xử lý (trạng thái "Mới đăng ký") mới cần báo cho admin. */
export function countNewConsultations(items: readonly ConsultationItem[]): number {
  return items.filter((item) => item.status === CONSULTATION_STATUS.newLead).length;
}

/** Số hiển thị trên badge: quá 99 thì rút gọn để badge không phình ra. */
export function formatBadgeCount(count: number): string {
  return count > 99 ? "99+" : String(count);
}
