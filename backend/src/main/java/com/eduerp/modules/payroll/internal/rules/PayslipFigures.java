package com.eduerp.modules.payroll.internal.rules;

import java.math.BigDecimal;

/** Kết quả công thức lương - mọi con số ghi xuống phiếu. {@code payRate}: lương tháng lúc tính. */
public record PayslipFigures(BigDecimal payRate, int sessionCount,
        BigDecimal hoursWorked, int paidDays, int probationDays, int dependentCount, BigDecimal grossPay,
        BigDecimal socialInsuranceEmployee, BigDecimal socialInsuranceEmployer,
        BigDecimal incomeTaxWithheld) {
}
