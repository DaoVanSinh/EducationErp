package com.eduerp.modules.payroll.internal;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyCollection;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.eduerp.modules.attendance.AttendanceManagement;
import com.eduerp.modules.attendance.AttendanceManagement.TeachingSummary;
import com.eduerp.modules.payroll.PayslipFixtures;
import com.eduerp.modules.payroll.internal.model.PayrollRun;
import com.eduerp.modules.payroll.internal.repository.PayslipRepository;
import com.eduerp.modules.teachers.TeachersManagement;
import com.eduerp.modules.teachers.TeachersManagement.PayTerms;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class PayslipSynchronizerTest {

    /** Tháng 31 ngày. */
    private static final YearMonth OCTOBER = YearMonth.of(2026, 10);
    private static final LocalDate LONG_AGO = LocalDate.of(2020, 1, 1);

    private final PayslipRepository payslips = mock(PayslipRepository.class);
    private final TeachersManagement teachers = mock(TeachersManagement.class);
    private final AttendanceManagement attendance = mock(AttendanceManagement.class);
    private final com.eduerp.modules.identity.IdentityManagement identity =
            mock(com.eduerp.modules.identity.IdentityManagement.class);
    private final PayslipSynchronizer synchronizer = new PayslipSynchronizer(payslips, teachers, attendance,
            identity);

    private final PayrollRun run = new PayrollRun(2026, 10);
    private final UUID teacher = UUID.randomUUID();
    private final UUID otherTeacher = UUID.randomUUID();

    private static PayTerms monthly(UUID accountId, long salary, LocalDate start, LocalDate lastWorkDate) {
        return new PayTerms(accountId, BigDecimal.valueOf(salary), start, null, lastWorkDate, 0);
    }

    private void givenTaught(TeachingSummary... summaries) {
        var map = new java.util.HashMap<UUID, TeachingSummary>();
        for (var summary : summaries) {
            map.put(summary.teacherAccountId(), summary);
        }
        when(attendance.teachingSummaries(OCTOBER.atDay(1), OCTOBER.atEndOfMonth())).thenReturn(map);
    }

    @BeforeEach
    void saveReturnsItsArgument() {
        when(payslips.saveAll(anyCollection())).thenAnswer(invocation -> List.copyOf(
                invocation.<java.util.Collection<Object>>getArgument(0)));
        when(payslips.findAllByPayrollRun_Id(any())).thenReturn(List.of());
    }

    /** Số buổi và số giờ lấy từ điểm danh để ghi lên phiếu, nhưng tiền lương chỉ theo lương tháng. */
    @Test
    void sessionsComeFromAttendanceButDoNotChangeThePay() {
        when(teachers.listPayTerms()).thenReturn(List.of(monthly(teacher, 10_000_000, LONG_AGO, null)));
        givenTaught(new TeachingSummary(teacher, 12, 18 * 60));

        var created = synchronizer.synchronize(run);

        assertThat(created).hasSize(1);
        assertThat(created.get(0).getSessionCount()).isEqualTo(12);
        assertThat(created.get(0).getHoursWorked()).isEqualByComparingTo("18");
        assertThat(created.get(0).getGrossPay()).isEqualByComparingTo("10000000");
    }

    @Test
    void aTeacherWhoStartsAfterThePeriodGetsNoPayslipEvenWithoutTeaching() {
        when(teachers.listPayTerms()).thenReturn(List.of(monthly(teacher, 10_000_000, LocalDate.of(2026, 11, 1), null),
                monthly(otherTeacher, 10_000_000, LONG_AGO, null)));
        givenTaught();

        var created = synchronizer.synchronize(run);

        assertThat(created).hasSize(1);
        assertThat(created.get(0).getAccountId()).isEqualTo(otherTeacher);
    }

    @Test
    void aTeacherWhoLeftMidMonthIsPaidUpToTheLastWorkDate() {
        when(teachers.listPayTerms())
                .thenReturn(List.of(monthly(teacher, 31_000_000, LONG_AGO, LocalDate.of(2026, 10, 10))));
        givenTaught();

        var created = synchronizer.synchronize(run);

        assertThat(created.get(0).getPaidDays()).isEqualTo(10);
        assertThat(created.get(0).getGrossPay()).isEqualByComparingTo("10000000");
    }

    @Test
    void recalculatingKeepsTheAdjustmentAndNote() {
        var existing = PayslipFixtures.withoutDeductions(run, teacher, 1_000_000);
        existing.changeAdjustment(new BigDecimal("300000"), "Thưởng");
        when(payslips.findAllByPayrollRun_Id(any())).thenReturn(List.of(existing));
        when(teachers.listPayTerms()).thenReturn(List.of(monthly(teacher, 20_000_000, LONG_AGO, null)));
        givenTaught();

        var updated = synchronizer.synchronize(run);

        assertThat(updated).containsExactly(existing);
        assertThat(existing.getGrossPay()).isEqualByComparingTo("20000000");
        assertThat(existing.getAdjustment()).isEqualByComparingTo("300000");
        assertThat(existing.getNote()).isEqualTo("Thưởng");
        assertThat(existing.getIncomeTaxWithheld()).as("5% x (20.300.000 - 2.100.000 - 15.500.000)")
                .isEqualByComparingTo("135000");
    }

    @Test
    void aPayslipOfSomeoneWithNothingLeftToPayIsRemoved() {
        var stale = PayslipFixtures.withoutDeductions(run, teacher, 1_000_000);
        when(payslips.findAllByPayrollRun_Id(any())).thenReturn(List.of(stale));
        when(teachers.listPayTerms()).thenReturn(List.of(monthly(teacher, 10_000_000, LocalDate.of(2026, 11, 1), null)));
        givenTaught();

        assertThat(synchronizer.synchronize(run)).isEmpty();
        verify(payslips).deleteAll(org.mockito.ArgumentMatchers.argThat(deleted -> {
            var items = new java.util.ArrayList<>();
            deleted.forEach(items::add);
            return items.contains(stale);
        }));
    }

    @Test
    void missingPayTermsListsTeachersWithoutTermsWithTheirSessions() {
        var noTermsIdle = UUID.randomUUID();
        var noTermsTaught = UUID.randomUUID();
        when(teachers.listPayTerms()).thenReturn(List.of(monthly(teacher, 10_000_000, LONG_AGO, null)));
        when(teachers.listActiveAccountsWithoutPayTerms()).thenReturn(List.of(noTermsIdle, noTermsTaught));
        givenTaught(new TeachingSummary(noTermsTaught, 4, 360), new TeachingSummary(teacher, 2, 180));

        assertThat(synchronizer.missingPayTerms(OCTOBER)).isEqualTo(Map.of(noTermsIdle, 0, noTermsTaught, 4));
    }
}
