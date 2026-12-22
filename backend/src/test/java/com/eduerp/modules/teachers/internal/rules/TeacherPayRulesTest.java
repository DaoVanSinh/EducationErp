package com.eduerp.modules.teachers.internal.rules;

import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.eduerp.core.exception.AppValidationException;
import com.eduerp.modules.teachers.dto.TeacherPayTermsRequest;
import java.math.BigDecimal;
import java.time.LocalDate;
import org.junit.jupiter.api.Test;

class TeacherPayRulesTest {

    private static final LocalDate START = LocalDate.of(2026, 1, 1);
    private static final BigDecimal SALARY = new BigDecimal("12000000");

    private static TeacherPayTermsRequest terms(BigDecimal salary, LocalDate probationEnd) {
        return new TeacherPayTermsRequest(salary, START, probationEnd, 1);
    }

    private static void assertRefused(TeacherPayTermsRequest terms) {
        assertThatThrownBy(() -> TeacherPayRules.requireValid(terms)).isInstanceOf(AppValidationException.class);
    }

    @Test
    void acceptsAMonthlySalaryWithOrWithoutProbation() {
        assertThatCode(() -> TeacherPayRules.requireValid(terms(SALARY, null))).doesNotThrowAnyException();
        assertThatCode(() -> TeacherPayRules.requireValid(terms(SALARY, START.plusMonths(2))))
                .doesNotThrowAnyException();
    }

    @Test
    void needsAPositiveMonthlySalary() {
        assertRefused(terms(null, null));
        assertRefused(terms(BigDecimal.ZERO, null));
        assertRefused(terms(new BigDecimal("-1"), null));
    }

    @Test
    void probationCannotEndBeforeWorkStarts() {
        assertRefused(terms(SALARY, START.minusDays(1)));
    }
}
