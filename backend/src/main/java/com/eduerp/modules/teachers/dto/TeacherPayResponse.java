package com.eduerp.modules.teachers.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

/**
 * Điều khoản lương của một giáo viên, tách khỏi {@link TeacherProfileResponse}: quyền đọc giáo viên rộng hơn
 * quyền xem lương. {@code monthlySalary} null = chưa thiết lập.
 */
public record TeacherPayResponse(UUID profileId, BigDecimal monthlySalary, LocalDate workStartDate,
        LocalDate probationEndDate, int dependentCount) {
}
