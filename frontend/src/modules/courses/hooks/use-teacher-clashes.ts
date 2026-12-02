import { useClasses } from "@/entities/class";
import { findTeacherClashes, type ClassTimePlan, type TeacherClash } from "@/modules/courses/model/teacher-clash";

/** Đủ lấy hết lớp còn mở của một giáo viên trong một lần. */
const TEACHER_CLASS_PAGE_SIZE = 200;

/**
 * Lớp còn mở (đang tuyển sinh/đang học) của giáo viên đang chọn, rồi so lịch với lớp đang nhập. Chưa chọn giáo viên
 * thì không gọi API. `excludedClassId` là lớp đang sửa, để lớp không bị báo trùng với chính nó.
 */
export function useTeacherClashes(
  teacherId: string,
  plan: ClassTimePlan,
  excludedClassId: string | null = null,
): readonly TeacherClash[] {
  const enabled = teacherId.length > 0;
  const classes = useClasses(0, TEACHER_CLASS_PAGE_SIZE, { teacherId, openOnly: true }, { enabled });
  const teacherClasses = enabled ? classes.data?.items : undefined;
  return teacherClasses ? findTeacherClashes(plan, teacherClasses, excludedClassId) : [];
}
