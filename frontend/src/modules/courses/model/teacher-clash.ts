import { formatScheduleSlot, type ClassSummary, type WeeklyScheduleSlot } from "@/entities/class";
import { toMinutes } from "@/modules/courses/model/session-time";

/** Lịch của lớp đang tạo/sửa - đủ để so với các lớp khác của cùng giáo viên. */
export interface ClassTimePlan {
  readonly startDate: string;
  /** Rỗng/null = chưa chốt ngày kết thúc, coi như còn kéo dài. */
  readonly endDate: string | null;
  readonly schedule: readonly WeeklyScheduleSlot[];
}

/** Một chỗ trùng: buổi của lớp đang nhập chồng lên buổi của lớp khác. */
export interface TeacherClash {
  readonly classCode: string;
  readonly wanted: string;
  readonly existing: string;
}

/**
 * Hai khoảng ngày giao nhau. Ngày ISO "YYYY-MM-DD" so sánh chuỗi được đúng thứ tự thời gian. Bản sao của
 * `TeacherAssignmentGuard.datesOverlap` ở backend - backend vẫn là chốt chặn cuối.
 */
function datesOverlap(startA: string, endA: string | null, startB: string, endB: string | null): boolean {
  const aStartsBeforeBEnds = !endB || startA <= endB;
  const bStartsBeforeAEnds = !endA || startB <= endA;
  return aStartsBeforeBEnds && bStartsBeforeAEnds;
}

/** Cùng thứ và giờ chồng nhau: bắt đầu A < kết thúc B và bắt đầu B < kết thúc A. Học nối tiếp (19:30 / 19:30) không tính. */
function slotsOverlap(a: WeeklyScheduleSlot, b: WeeklyScheduleSlot): boolean {
  const [aStart, aEnd, bStart, bEnd] = [a.startTime, a.endTime, b.startTime, b.endTime].map(toMinutes);
  if (aStart == null || aEnd == null || bStart == null || bEnd == null) {
    return false;
  }
  return a.dayOfWeek === b.dayOfWeek && aStart < bEnd && bStart < aEnd;
}

/**
 * Các buổi của lớp đang nhập trùng giờ với lớp còn mở khác của cùng giáo viên. Bỏ qua chính lớp đang sửa.
 * Chạy lại mỗi lần đổi giáo viên, ngày hoặc giờ - admin thấy trùng ngay khi chọn, không đợi bấm lưu.
 */
export function findTeacherClashes(
  plan: ClassTimePlan,
  teacherClasses: readonly ClassSummary[],
  excludedClassId: string | null,
): TeacherClash[] {
  return teacherClasses
    .filter((other) => other.id !== excludedClassId)
    .filter((other) => datesOverlap(other.startDate, other.endDate, plan.startDate, plan.endDate || null))
    .flatMap((other) =>
      plan.schedule.flatMap((wanted) =>
        other.schedule
          .filter((existing) => slotsOverlap(wanted, existing))
          .map((existing) => ({
            classCode: other.code,
            wanted: formatScheduleSlot(wanted),
            existing: formatScheduleSlot(existing),
          })),
      ),
    );
}
