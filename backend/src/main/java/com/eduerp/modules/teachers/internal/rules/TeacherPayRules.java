package com.eduerp.modules.teachers.internal.rules;

import com.eduerp.core.exception.AppValidationException;
import com.eduerp.modules.teachers.dto.TeacherPayTermsRequest;

/** Điều khoản lương tháng phải đủ để tính lương: mọi trường được lưu đều đi vào công thức. */
public final class TeacherPayRules {

    private TeacherPayRules() {
    }

    public static void requireValid(TeacherPayTermsRequest terms) {
        if (terms.monthlySalary() == null || terms.monthlySalary().signum() <= 0) {
            throw new AppValidationException("monthlySalary", "Nhập lương tháng lớn hơn 0");
        }
        if (terms.probationEndDate() != null && terms.probationEndDate().isBefore(terms.workStartDate())) {
            throw new AppValidationException("probationEndDate", "Ngày hết thử việc phải sau ngày bắt đầu làm việc");
        }
    }
}
