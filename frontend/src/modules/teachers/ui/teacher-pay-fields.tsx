import type { PayFieldSetter, PayFormValues } from "@/modules/teachers/model/teachers-forms";
import { FormField } from "@/shared/ui/form-field";
import { GlassInput } from "@/shared/ui/glass-input";

export interface TeacherPayFieldsProps {
  readonly values: PayFormValues;
  readonly fieldErrors: Readonly<Record<string, string>>;
  readonly setValue: PayFieldSetter;
}

/**
 * Các ô lương dùng chung cho tạo giáo viên và sửa lương. Mọi giáo viên hưởng lương tháng cố định: chia theo ngày làm,
 * thử việc 85%, trừ BHXH và thuế lũy tiến. Khoản thêm nhập vào Thưởng/điều chỉnh trên phiếu lương.
 */
export function TeacherPayFields({ values, fieldErrors, setValue }: TeacherPayFieldsProps) {
  return (
    <fieldset className="flex flex-col gap-4 rounded-2xl border border-slate-200/90 p-4">
      <legend className="px-1 text-xs font-semibold tracking-wide text-slate-600 uppercase">Lương tháng</legend>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField
          label="Lương tháng (đồng)"
          htmlFor="pay-monthly"
          hint="Chia theo số ngày làm trong tháng, trừ BHXH 10,5% và thuế TNCN."
          error={fieldErrors.monthlySalary}
        >
          <GlassInput
            id="pay-monthly"
            type="number"
            min={0}
            step={100000}
            value={values.monthlySalary}
            invalid={fieldErrors.monthlySalary !== undefined}
            onChange={(event) => setValue("monthlySalary", event.target.value)}
          />
        </FormField>
        <FormField label="Ngày bắt đầu làm việc" htmlFor="pay-start" error={fieldErrors.workStartDate}>
          <GlassInput
            id="pay-start"
            type="date"
            value={values.workStartDate}
            invalid={fieldErrors.workStartDate !== undefined}
            onChange={(event) => setValue("workStartDate", event.target.value)}
          />
        </FormField>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField
          label="Hết thử việc"
          htmlFor="pay-probation"
          hint="Để trống nếu không thử việc. Ngày thử việc hưởng 85%."
          error={fieldErrors.probationEndDate}
        >
          <GlassInput
            id="pay-probation"
            type="date"
            value={values.probationEndDate}
            invalid={fieldErrors.probationEndDate !== undefined}
            onChange={(event) => setValue("probationEndDate", event.target.value)}
          />
        </FormField>
        <FormField
          label="Số người phụ thuộc"
          htmlFor="pay-dependents"
          hint="Mỗi người giảm trừ 6,2 triệu đồng khi tính thuế."
          error={fieldErrors.dependentCount}
        >
          <GlassInput
            id="pay-dependents"
            type="number"
            min={0}
            value={values.dependentCount}
            invalid={fieldErrors.dependentCount !== undefined}
            onChange={(event) => setValue("dependentCount", event.target.value)}
          />
        </FormField>
      </div>
    </fieldset>
  );
}
