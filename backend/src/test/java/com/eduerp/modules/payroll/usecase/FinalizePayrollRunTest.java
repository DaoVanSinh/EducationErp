package com.eduerp.modules.payroll.usecase;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.eduerp.modules.payroll.PayrollConstants;
import com.eduerp.modules.payroll.PayrollEvents;
import com.eduerp.modules.payroll.PayrollPeriodNotEndedException;
import com.eduerp.modules.payroll.PayrollRunEmptyException;
import com.eduerp.modules.payroll.PayrollRunMissingPayTermsException;
import com.eduerp.modules.payroll.PayrollRunNotEditableException;
import com.eduerp.modules.payroll.PayslipFixtures;
import com.eduerp.modules.payroll.internal.PayrollClock;
import com.eduerp.modules.payroll.internal.PayslipSynchronizer;
import com.eduerp.modules.payroll.internal.model.PayrollRun;
import com.eduerp.modules.payroll.internal.repository.PayrollRunRepository;
import java.time.Clock;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.context.ApplicationEventPublisher;

/** Bước 2 của Tạo → Chốt → Trả: tính lại rồi khoá, với các điều kiện trước đây nằm ở bước gửi duyệt. */
class FinalizePayrollRunTest {

    private static final LocalDate TODAY = LocalDate.of(2026, 11, 5);
    private static final YearMonth OCTOBER = YearMonth.of(2026, 10);

    private final PayrollRunRepository runs = mock(PayrollRunRepository.class);
    private final PayslipSynchronizer synchronizer = mock(PayslipSynchronizer.class);
    private final ApplicationEventPublisher events = mock(ApplicationEventPublisher.class);
    private final PayrollClock clock = new PayrollClock(
            Clock.fixed(TODAY.atStartOfDay().toInstant(ZoneOffset.UTC), ZoneOffset.UTC));
    private final FinalizePayrollRun useCase = new FinalizePayrollRun(runs, synchronizer, clock, events);

    private final UUID runId = UUID.randomUUID();
    private final UUID actorId = UUID.randomUUID();
    private final UUID branchId = UUID.randomUUID();

    private PayrollRun givenRun(int year, int month) {
        var run = new PayrollRun(year, month);
        when(runs.findById(runId)).thenReturn(Optional.of(run));
        return run;
    }

    private void finalizeRun() {
        useCase.execute(runId, actorId, branchId);
    }

    @Test
    void recalculatesThenLocksTheRunAndPublishesTheEvent() {
        var run = givenRun(2026, 10);
        when(synchronizer.missingPayTerms(OCTOBER)).thenReturn(Map.of());
        when(synchronizer.synchronize(run)).thenReturn(List.of(PayslipFixtures.monthly(run, UUID.randomUUID(), 10_000_000)));

        finalizeRun();

        verify(synchronizer).synchronize(run);
        assertThat(run.getStatus()).isEqualTo(PayrollConstants.PayrollRunStatus.APPROVED);
        verify(events).publishEvent(new PayrollEvents.PayrollRunApproved(runId, actorId, branchId));
    }

    @Test
    void refusesWhileThePeriodIsStillRunning() {
        givenRun(2026, 11);

        assertThatThrownBy(this::finalizeRun).isInstanceOf(PayrollPeriodNotEndedException.class);
        verify(events, never()).publishEvent(any());
    }

    @Test
    void refusesWhenATeacherTaughtButHasNoPayTerms() {
        var run = givenRun(2026, 10);
        when(synchronizer.missingPayTerms(OCTOBER)).thenReturn(Map.of(UUID.randomUUID(), 8));

        assertThatThrownBy(this::finalizeRun).isInstanceOf(PayrollRunMissingPayTermsException.class);
        assertThat(run.getStatus()).isEqualTo(PayrollConstants.PayrollRunStatus.DRAFT);
    }

    @Test
    void aTeacherWithoutPayTermsWhoDidNotTeachDoesNotBlock() {
        var run = givenRun(2026, 10);
        when(synchronizer.missingPayTerms(OCTOBER)).thenReturn(Map.of(UUID.randomUUID(), 0));
        when(synchronizer.synchronize(run)).thenReturn(List.of(PayslipFixtures.monthly(run, UUID.randomUUID(), 10_000_000)));

        finalizeRun();

        assertThat(run.getStatus()).isEqualTo(PayrollConstants.PayrollRunStatus.APPROVED);
    }

    @Test
    void refusesAnEmptyRun() {
        var run = givenRun(2026, 10);
        when(synchronizer.missingPayTerms(OCTOBER)).thenReturn(Map.of());
        when(synchronizer.synchronize(run)).thenReturn(List.of());

        assertThatThrownBy(this::finalizeRun).isInstanceOf(PayrollRunEmptyException.class);
        assertThat(run.getStatus()).isEqualTo(PayrollConstants.PayrollRunStatus.DRAFT);
    }

    @Test
    void refusesARunThatIsAlreadyFinalized() {
        givenRun(2026, 10).approve();

        assertThatThrownBy(this::finalizeRun).isInstanceOf(PayrollRunNotEditableException.class);
    }
}
