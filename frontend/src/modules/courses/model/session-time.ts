import { DAY_OF_WEEK, type WeeklyScheduleSlot } from "@/entities/class";

/** Một buổi học chuẩn của trung tâm: 1 giờ 30 phút. */
export const SESSION_DURATION_MINUTES = 90;

const MINUTES_PER_HOUR = 60;
/** 23:59 - buổi học không kéo sang ngày hôm sau. */
const LAST_MINUTE_OF_DAY = 24 * MINUTES_PER_HOUR - 1;
/** "18:30" do ô nhập trả về, hoặc "18:30:00" do backend trả về (LocalTime có giây). */
const TIME_PATTERN = /^(\d{2}):(\d{2})(?::\d{2})?$/;

/** "18:30" -> 1110 (số phút tính từ 00:00). Chuỗi rỗng/sai dạng (đang gõ dở) -> null. */
export function toMinutes(time: string): number | null {
  const match = TIME_PATTERN.exec(time);
  if (match === null) {
    return null;
  }
  return Number(match[1]) * MINUTES_PER_HOUR + Number(match[2]);
}

/** 1110 -> "18:30". */
export function fromMinutes(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / MINUTES_PER_HOUR);
  const minutes = totalMinutes % MINUTES_PER_HOUR;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

/**
 * Đổi giờ bắt đầu: giờ kết thúc tự lùi/tiến theo, luôn = bắt đầu + 1h30. Giờ bắt đầu quá muộn (sau 22:29) thì
 * giờ kết thúc dừng ở 23:59 để buổi học không sang ngày hôm sau. Đang gõ dở (giờ chưa hợp lệ) thì chỉ giữ chữ đã gõ.
 */
export function withStartTime(slot: WeeklyScheduleSlot, startTime: string): WeeklyScheduleSlot {
  const start = toMinutes(startTime);
  if (start === null) {
    return { ...slot, startTime };
  }
  const end = Math.min(start + SESSION_DURATION_MINUTES, LAST_MINUTE_OF_DAY);
  return { ...slot, startTime, endTime: fromMinutes(end) };
}

/** Đổi giờ kết thúc: giờ bắt đầu tự tính = kết thúc - 1h30 (sớm nhất là 00:00). */
export function withEndTime(slot: WeeklyScheduleSlot, endTime: string): WeeklyScheduleSlot {
  const end = toMinutes(endTime);
  if (end === null) {
    return { ...slot, endTime };
  }
  const start = Math.max(end - SESSION_DURATION_MINUTES, 0);
  return { ...slot, startTime: fromMinutes(start), endTime };
}

/** Hai buổi cùng thứ chồng giờ nhau (kể cả trùng y hệt). Buổi nối tiếp 18:00-19:30 và 19:30-21:00 không tính là trùng. */
function slotsOverlap(a: WeeklyScheduleSlot, b: WeeklyScheduleSlot): boolean {
  const aStart = toMinutes(a.startTime);
  const aEnd = toMinutes(a.endTime);
  const bStart = toMinutes(b.startTime);
  const bEnd = toMinutes(b.endTime);
  if (a.dayOfWeek !== b.dayOfWeek || aStart === null || aEnd === null || bStart === null || bEnd === null) {
    return false;
  }
  return aStart < bEnd && bStart < aEnd;
}

/** Lịch của một lớp có hai buổi chồng giờ nhau không - khớp ClassLifecycleRules.requireValidSchedule ở backend. */
export function hasOverlappingSlots(slots: readonly WeeklyScheduleSlot[]): boolean {
  return slots.some((slot, index) => slots.slice(index + 1).some((other) => slotsOverlap(slot, other)));
}

/** Buổi mới thêm rơi vào thứ đầu tiên chưa có trong lịch, để không tạo sẵn một buổi trùng. Đủ 7 thứ thì về Thứ 2. */
export function firstFreeDay(slots: readonly WeeklyScheduleSlot[]): WeeklyScheduleSlot["dayOfWeek"] {
  const usedDays = new Set(slots.map((slot) => slot.dayOfWeek));
  return Object.values(DAY_OF_WEEK).find((day) => !usedDays.has(day)) ?? DAY_OF_WEEK.mon;
}

/** Giờ kết thúc phải sau giờ bắt đầu (so theo số phút, không so chuỗi). */
export function isEndAfterStart(startTime: string, endTime: string): boolean {
  const start = toMinutes(startTime);
  const end = toMinutes(endTime);
  return start !== null && end !== null && end > start;
}
