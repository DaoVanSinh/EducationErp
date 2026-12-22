package com.eduerp.modules.teachers.dto;

import com.eduerp.modules.teachers.TeachersConstants;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * Điều khoản lương: mọi giáo viên hưởng lương tháng cố định. {@code probationEndDate} null = không thử việc. Kiểm tra
 * giá trị (lương lớn hơn 0, hết thử việc sau ngày bắt đầu) nằm ở {@code TeacherPayRules} để báo lỗi đúng ô.
 */
public record TeacherPayTermsRequest(BigDecimal monthlySalary, @NotNull LocalDate workStartDate,
        LocalDate probationEndDate, @Min(0) @Max(TeachersConstants.Limits.MAX_DEPENDENTS) int dependentCount) {
}
