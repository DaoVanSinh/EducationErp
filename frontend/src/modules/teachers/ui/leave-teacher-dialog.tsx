import type { TeacherProfileSummary } from "@/entities/teacher";
import { useLeaveTeacherForm } from "@/modules/teachers/hooks/use-leave-teacher-form";
import { ErrorNotice } from "@/shared/ui/error-notice";
import { FormField } from "@/shared/ui/form-field";
import { GlassButton } from "@/shared/ui/glass-button";
import { GlassInput } from "@/shared/ui/glass-input";
import { GlassModal } from "@/shared/ui/glass-modal";
import { TriangleAlert } from "lucide-react";

export interface LeaveTeacherDialogProps {
  readonly teacher: TeacherProfileSummary;
  readonly open: boolean;
  readonly onClose: () => void;
}

const LEAVE_COPY = {
  title: "Cho nghỉ",
  description:
    "Lương tháng dừng từ sau ngày này. Tài khoản vẫn đăng nhập để xem lớp đã dạy và phiếu lương cũ cho tới khi admin đóng. Phải bàn giao hết lớp mở trước.",
  submit: "Cho nghỉ",
} as const;

const CORRECTION_COPY = {
  title: "Sửa ngày nghỉ của",
  description:
    "Dùng khi nhập nhầm ngày làm việc cuối. Kỳ lương còn nháp sẽ lấy ngày mới khi tính lại. Lần sửa được ghi vào nhật ký thao tác.",
  submit: "Lưu ngày nghỉ",
} as const;

export function LeaveTeacherDialog({ teacher, open, onClose }: LeaveTeacherDialogProps) {
  const form = useLeaveTeacherForm(teacher, onClose);
  const copy = form.isCorrection ? CORRECTION_COPY : LEAVE_COPY;

  return (
    <GlassModal
      open={open}
      onClose={onClose}
      title={`${copy.title} ${teacher.fullName ?? "giáo viên"}`}
      description={copy.description}
    >
      <form id="leave-teacher-form" onSubmit={form.handleSubmit} className="flex flex-col gap-4" noValidate>
        {form.submitError ? <ErrorNotice error={form.submitError} /> : null}
        <FormField label="Ngày làm việc cuối" htmlFor="leave-teacher-date" error={form.fieldErrors.lastWorkDate}>
          <GlassInput
            id="leave-teacher-date"
            type="date"
            value={form.values.lastWorkDate}
            invalid={form.fieldErrors.lastWorkDate !== undefined}
            onChange={(event) => form.setValue("lastWorkDate", event.target.value)}
          />
        </FormField>
        {form.payrollWarning ? <PayrollWarning message={form.payrollWarning} /> : null}
      </form>

      <footer className="flex justify-end gap-2">
        <GlassButton variant="ghost" onClick={onClose}>
          Huỷ
        </GlassButton>
        <GlassButton type="submit" form="leave-teacher-form" loading={form.isSubmitting}>
          {copy.submit}
        </GlassButton>
      </footer>
    </GlassModal>
  );
}

function PayrollWarning({ message }: { readonly message: string }) {
  return (
    <div role="status" className="flex items-start gap-3 rounded-2xl border border-amber-200/90 bg-amber-50/90 px-4 py-3">
      <TriangleAlert size={18} className="mt-0.5 shrink-0 text-amber-600" aria-hidden />
      <p className="flex-1 text-sm text-amber-900">{message}</p>
    </div>
  );
}
