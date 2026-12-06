import {
  MAX_EXTENSION_REASON_LENGTH,
  MAX_PAYMENT_NOTE_LENGTH,
  MIN_COMBO_ENROLLMENTS,
  MIN_GROUP_MEMBERS,
  PAYMENT_METHOD,
} from "@/entities/billing";
import { z } from "zod";

export const createInvoiceFormSchema = z.object({
  enrollmentId: z.string().uuid("Chọn ghi danh"),
});

/** Thu đủ một lần: số tiền là phần còn lại của hoá đơn, không nhập tay. */
export const manualPaymentFormSchema = z.object({
  method: z.enum([PAYMENT_METHOD.cash, PAYMENT_METHOD.bankTransfer]),
  note: z
    .string()
    .trim()
    .max(MAX_PAYMENT_NOTE_LENGTH, `Ghi chú tối đa ${MAX_PAYMENT_NOTE_LENGTH} ký tự`),
});

export const createComboFormSchema = z.object({
  studentProfileId: z.string().uuid("Chọn học viên"),
  enrollmentIds: z
    .array(z.string().uuid())
    .min(MIN_COMBO_ENROLLMENTS, `Chọn ít nhất ${MIN_COMBO_ENROLLMENTS} khoá đang học`),
});

/** Nhóm học chung: chọn một lớp, rồi tick ít nhất 2 học viên đang học lớp đó. */
export const createGroupRegistrationFormSchema = z.object({
  classId: z.string().uuid("Chọn lớp học chung"),
  enrollmentIds: z
    .array(z.string().uuid())
    .min(MIN_GROUP_MEMBERS, `Chọn ít nhất ${MIN_GROUP_MEMBERS} học viên học chung`),
});

export const extendInvoiceFormSchema = z.object({
  dueDate: z.string().min(1, "Chọn hạn mới"),
  reason: z
    .string()
    .trim()
    .min(1, "Nhập lý do gia hạn")
    .max(MAX_EXTENSION_REASON_LENGTH, `Lý do tối đa ${MAX_EXTENSION_REASON_LENGTH} ký tự`),
});

/** Mốc là số đồng nguyên, khớp CreateLoyaltyDiscountTierRequest (@DecimalMin("1"), NUMERIC(14,0)). */
export const loyaltyDiscountTierFormSchema = z.object({
  minSpentAmount: z
    .string()
    .min(1, "Nhập số tiền đã chi tối thiểu")
    .transform((value) => Number(value))
    .refine((value) => Number.isInteger(value) && value >= 1, "Số tiền phải là số đồng nguyên lớn hơn 0"),
  discountPercent: z
    .string()
    .min(1, "Nhập % giảm")
    .transform((value) => Number(value))
    .refine((value) => Number.isFinite(value) && value >= 0 && value <= 100, "% giảm phải trong 0-100"),
});

export const comboDiscountTierFormSchema = z.object({
  minCourseCount: z
    .string()
    .min(1, "Nhập số khoá tối thiểu")
    .transform((value) => Number(value))
    .refine(
      (value) => Number.isInteger(value) && value >= MIN_COMBO_ENROLLMENTS,
      `Số khoá tối thiểu phải từ ${MIN_COMBO_ENROLLMENTS}`,
    ),
  discountPercent: z
    .string()
    .min(1, "Nhập % giảm")
    .transform((value) => Number(value))
    .refine((value) => Number.isFinite(value) && value >= 0 && value <= 100, "% giảm phải trong 0-100"),
});
