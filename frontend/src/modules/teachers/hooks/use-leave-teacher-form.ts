import { usePayrollRuns } from "@/entities/payroll";
import { usePermissions } from "@/entities/permission";
import type { TeacherProfileSummary } from "@/entities/teacher";
import { useLeaveTeacher } from "@/modules/teachers/api/use-teachers-mutations";
import { approvedPayrollWarning, RECENT_PAYROLL_RUN_COUNT } from "@/modules/teachers/model/leave-teacher-rules";
import { leaveTeacherFormSchema } from "@/modules/teachers/model/teachers-forms";
import { ACCESS_RULE } from "@/shared/constants/permissions";
import { todayLocalIsoDate } from "@/shared/lib/local-date";
import { useZodForm } from "@/shared/lib/use-zod-form";

/**
 * Cho nghỉ, hoặc sửa ngày làm việc cuối của người đã nghỉ (cùng một API). Backend chặn khi còn lớp mở, lỗi đó hiện
 * nguyên văn để người dùng biết cần bàn giao lớp nào trước. Người có quyền đọc lương thấy thêm cảnh báo khi ngày nghỉ
 * rơi vào kỳ lương đã chốt.
 */
export function useLeaveTeacherForm(teacher: TeacherProfileSummary, onClose: () => void) {
  const leaveTeacher = useLeaveTeacher(teacher.id);
  const permissions = usePermissions();
  const isCorrection = !teacher.active;
  const payrollRuns = usePayrollRuns(0, RECENT_PAYROLL_RUN_COUNT, {
    enabled: permissions.allows(ACCESS_RULE.readPayroll),
  });

  const form = useZodForm({
    schema: leaveTeacherFormSchema,
    initialValues: { lastWorkDate: teacher.lastWorkDate ?? todayLocalIsoDate() },
    onSubmit: async (values) => {
      await leaveTeacher.mutateAsync(values);
      onClose();
    },
  });

  const payrollWarning = approvedPayrollWarning(
    [form.values.lastWorkDate, isCorrection ? teacher.lastWorkDate : null],
    payrollRuns.data?.items ?? [],
  );

  return { ...form, isCorrection, payrollWarning };
}
