package com.eduerp.modules.payroll.usecase;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import com.eduerp.core.exception.AppValidationException;
import com.eduerp.modules.payroll.PayrollRunNotEditableException;
import com.eduerp.modules.payroll.PayslipFixtures;
import com.eduerp.modules.payroll.PayslipNotFoundException;
import com.eduerp.modules.payroll.dto.UpdatePayslipRequest;
import com.eduerp.modules.payroll.internal.model.PayrollRun;
import com.eduerp.modules.payroll.internal.model.Payslip;
import com.eduerp.modules.payroll.internal.repository.PayslipRepository;
import java.math.BigDecimal;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

class UpdatePayslipTest {

    private final PayslipRepository payslips = mock(PayslipRepository.class);
    private final UpdatePayslip useCase = new UpdatePayslip(payslips);

    private final UUID runId = UUID.randomUUID();
    private final UUID payslipId = UUID.randomUUID();
    private PayrollRun run;

    @BeforeEach
    void draftRun() {
        run = new PayrollRun(2026, 10);
        ReflectionTestUtils.setField(run, "id", runId);
    }

    private Payslip givenPayslip(long grossPay) {
        var payslip = PayslipFixtures.withoutDeductions(run, UUID.randomUUID(), grossPay);
        when(payslips.findById(payslipId)).thenReturn(Optional.of(payslip));
        return payslip;
    }

    private void update(UUID inRun, String adjustment, String note) {
        useCase.execute(inRun, payslipId, UUID.randomUUID(), UUID.randomUUID(),
                new UpdatePayslipRequest(new BigDecimal(adjustment), note));
    }

    @Test
    void anAdjustmentChangesIncomeSoTheTaxIsRecalculated() {
        var payslip = givenPayslip(20_000_000);

        update(runId, "200000", " Thưởng lớp đông ");

        assertThat(payslip.getAdjustment()).isEqualByComparingTo("200000");
        assertThat(payslip.getNote()).isEqualTo("Thưởng lớp đông");
        assertThat(payslip.getIncomeTaxWithheld()).as("5% x (20.200.000 - 15.500.000)").isEqualByComparingTo("235000");
        assertThat(payslip.getNetPay()).isEqualByComparingTo("19965000");
    }

    @Test
    void clearingTheAdjustmentDoesNotNeedANote() {
        var payslip = givenPayslip(4_900_000);

        update(runId, "0", null);

        assertThat(payslip.getAdjustment()).isEqualByComparingTo("0");
    }

    @Test
    void anAdjustmentWithoutAReasonIsRefused() {
        givenPayslip(4_900_000);

        assertThatThrownBy(() -> update(runId, "200000", "  ")).isInstanceOf(AppValidationException.class);
    }

    @Test
    void aDeductionMakingNetPayNegativeIsRefused() {
        givenPayslip(1_000_000);

        assertThatThrownBy(() -> update(runId, "-1000001", "Trừ tạm ứng")).isInstanceOf(AppValidationException.class);
    }

    @Test
    void aPayslipOfAnotherRunIsNotFound() {
        givenPayslip(1_000_000);

        assertThatThrownBy(() -> update(UUID.randomUUID(), "0", null)).isInstanceOf(PayslipNotFoundException.class);
    }

    @Test
    void refusesOnceTheRunLeftDraft() {
        givenPayslip(1_000_000);
        run.approve();

        assertThatThrownBy(() -> update(runId, "0", null)).isInstanceOf(PayrollRunNotEditableException.class);
    }
}
