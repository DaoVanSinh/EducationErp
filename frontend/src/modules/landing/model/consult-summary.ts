import type { LandingClass, LandingCourse } from "@/modules/landing/model/landing-schema";
import { CALCULATOR_MODE, type TuitionCalculationResult } from "@/modules/landing/model/tuition-calculator-rules";
import { formatter } from "@/shared/lib/format";

export interface ConsultSummaryLine {
  readonly label: string;
  readonly value: string;
}

/**
 * Tóm tắt thứ khách vừa chọn, hiện trong popup đăng ký nhanh: khách chỉ đọc lại, không phải gõ lại gói học. `nextStep`
 * nói thẳng chuyện gì xảy ra sau khi gửi, để khách không phải đoán.
 */
export interface ConsultSummary {
  readonly title: string;
  readonly lines: readonly ConsultSummaryLine[];
  readonly nextStep: string;
}

function discountText(percent: number): string {
  return percent > 0 ? `Giảm ${percent}%` : "Chưa đủ mốc ưu đãi";
}

export function calculatorSummary(
  calculation: TuitionCalculationResult,
  chosen: readonly LandingCourse[],
): ConsultSummary {
  const names = chosen.map((course) => course.name).join(", ");
  if (calculation.mode === CALCULATOR_MODE.group) {
    return {
      title: `Nhóm ${calculation.unitCount} người học chung`,
      lines: [
        { label: "Khoá học", value: names },
        { label: "Ưu đãi nhóm", value: discountText(calculation.appliedDiscountPercent) },
        { label: "Mỗi người đóng", value: formatter.currency(calculation.perPersonVnd) },
        { label: "Cả nhóm", value: formatter.currency(calculation.netTuitionVnd) },
      ],
      nextStep: `Chỉ cần một người đại diện để lại thông tin. Tư vấn viên sẽ gọi lại để ghi danh đủ ${calculation.unitCount} người và giữ ưu đãi nhóm.`,
    };
  }
  return {
    title: `Học ${calculation.unitCount} khoá`,
    lines: [
      { label: "Khoá học", value: names },
      { label: "Ưu đãi combo", value: discountText(calculation.appliedDiscountPercent) },
      { label: "Tạm tính", value: formatter.currency(calculation.netTuitionVnd) },
    ],
    nextStep: "Tư vấn viên sẽ gọi lại để chọn lớp cho từng khoá và giữ mức ưu đãi này.",
  };
}

function tuitionText(course: LandingCourse): string {
  return course.tuitionFee === null ? "Liên hệ tư vấn" : formatter.currency(course.tuitionFee);
}

export function courseSummary(course: LandingCourse): ConsultSummary {
  return {
    title: `Khoá ${course.name}`,
    lines: [{ label: "Học phí trọn khoá", value: tuitionText(course) }],
    nextStep: "Tư vấn viên sẽ gọi lại để giới thiệu lớp phù hợp và lịch khai giảng gần nhất.",
  };
}

export function classSummary(course: LandingCourse, cls: LandingClass): ConsultSummary {
  return {
    title: `Giữ chỗ lớp ${cls.code}`,
    lines: [
      { label: "Khoá học", value: course.name },
      { label: "Cơ sở", value: cls.branchName ?? "—" },
      { label: "Khai giảng", value: formatter.date(cls.startDate) },
      { label: "Học phí trọn khoá", value: tuitionText(course) },
    ],
    nextStep: "Tư vấn viên sẽ gọi lại để xác nhận chỗ trong lớp này và hướng dẫn đóng học phí.",
  };
}
