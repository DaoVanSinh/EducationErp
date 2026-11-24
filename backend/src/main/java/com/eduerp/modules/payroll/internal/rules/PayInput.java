package com.eduerp.modules.payroll.internal.rules;

import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * Đầu vào của công thức lương tháng cho một giáo viên trong một kỳ. {@code lastWorkDate} null = còn làm việc.
 * {@code sessionCount}/{@code totalMinutes} chỉ để ghi lên phiếu cho người đọc đối chiếu, không đi vào tiền lương.
 */
public record PayInput(BigDecimal monthlySalary, LocalDate workStartDate, LocalDate probationEndDate, LocalDate lastWorkDate, int dependentCount,
        int sessionCount, int totalMinutes, BigDecimal adjustment) {
}
