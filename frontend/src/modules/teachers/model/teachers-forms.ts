import { todayLocalIsoDate } from "@/shared/lib/local-date";
import type { TeacherPay, TeacherPayTermsPayload } from "@/entities/teacher";
import { z } from "zod";

const optionalText = z
  .string()
  .trim()
  .transform((value) => (value.length === 0 ? null : value));

const subjectList = z
  .string()
  .trim()
  .transform((value) =>
    value.length === 0
      ? []
      : value
          .split(",")
          .map((subject) => subject.trim())
          .filter((subject) => subject.length > 0),
  );

/** Lương tháng là chuỗi trong form, bắt buộc và lớn hơn 0. */
const salaryText = z
  .string()
  .trim()
  .min(1, "Nhập lương tháng")
  .refine((value) => Number(value) > 0, "Nhập số lớn hơn 0");

const payFields = {
  monthlySalary: salaryText,
  workStartDate: z.string().min(1, "Chọn ngày bắt đầu làm việc"),
  probationEndDate: z.string(),
  dependentCount: z.string().trim().refine((value) => Number.isInteger(Number(value)) && Number(value) >= 0, "Nhập số nguyên từ 0"),
};

/** Giá trị các ô lương trong form, dùng chung cho tạo giáo viên và sửa lương. */
export interface PayFormValues {
  readonly monthlySalary: string;
  readonly workStartDate: string;
  readonly probationEndDate: string;
  readonly dependentCount: string;
}

/** Setter của riêng các ô lương - TeacherPayFields không cần biết form bao ngoài còn những ô nào. */
export type PayFieldSetter = <TField extends keyof PayFormValues>(field: TField, value: PayFormValues[TField]) => void;

/**
 * TypeScript không suy ra được rằng setter của một form chứa đủ các ô lương cũng dùng được cho riêng các ô đó, vì
 * cả hai đều generic theo tên ô. Ép kiểu ở đúng một chỗ này thay vì rải khắp các dialog.
 */
export function toPayFieldSetter(setValue: (field: never, value: never) => void): PayFieldSetter {
  return setValue as unknown as PayFieldSetter;
}

export const EMPTY_PAY_VALUES: PayFormValues = {
  monthlySalary: "",
  workStartDate: todayLocalIsoDate(),
  probationEndDate: "",
  dependentCount: "0",
};

export function toPayFormValues(pay: TeacherPay): PayFormValues {
  return {
    monthlySalary: pay.monthlySalary === null ? "" : String(pay.monthlySalary),
    workStartDate: pay.workStartDate ?? todayLocalIsoDate(),
    probationEndDate: pay.probationEndDate ?? "",
    dependentCount: String(pay.dependentCount),
  };
}

type PayFieldValues = {
  readonly workStartDate: string;
  readonly probationEndDate: string;
};

/** Ngày hết thử việc không trước ngày bắt đầu - backend kiểm tra lại bằng TeacherPayRules. */
function refinePayFields(values: PayFieldValues, context: z.RefinementCtx): void {
  if (values.probationEndDate.length > 0 && values.probationEndDate < values.workStartDate) {
    context.addIssue({
      code: "custom",
      path: ["probationEndDate"],
      message: "Ngày hết thử việc phải sau ngày bắt đầu làm việc",
    });
  }
}

function toPayTerms(values: z.output<z.ZodObject<typeof payFields>>): TeacherPayTermsPayload {
  return {
    monthlySalary: Number(values.monthlySalary),
    workStartDate: values.workStartDate,
    probationEndDate: values.probationEndDate.length === 0 ? null : values.probationEndDate,
    dependentCount: Number(values.dependentCount),
  };
}

/** Tạo giáo viên một bước: tài khoản đăng nhập, hồ sơ và điều khoản lương. */
export const createTeacherFormSchema = z
  .object({
    email: z.string().trim().email("Email không hợp lệ"),
    fullName: z.string().trim().min(1, "Nhập họ tên giáo viên"),
    homeBranchId: z.string().min(1, "Chọn chi nhánh chủ quản"),
    subjects: subjectList.refine((subjects) => subjects.length > 0, "Nhập ít nhất một môn dạy"),
    phone: optionalText,
    bio: optionalText,
    ...payFields,
  })
  .superRefine(refinePayFields)
  .transform((values) => ({
    email: values.email,
    fullName: values.fullName,
    homeBranchId: values.homeBranchId,
    subjects: values.subjects,
    phone: values.phone,
    bio: values.bio,
    payTerms: toPayTerms(values),
  }));

/** Sửa lương của một giáo viên đã có. */
export const teacherPayFormSchema = z.object(payFields).superRefine(refinePayFields).transform(toPayTerms);

export const updateTeacherFormSchema = z.object({
  subjects: subjectList,
  phone: optionalText,
  bio: optionalText,
});

export const leaveTeacherFormSchema = z.object({
  lastWorkDate: z.string().min(1, "Chọn ngày làm việc cuối"),
});
