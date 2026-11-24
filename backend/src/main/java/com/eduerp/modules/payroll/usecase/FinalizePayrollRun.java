package com.eduerp.modules.payroll.usecase;

import com.eduerp.modules.payroll.PayrollConstants;
import com.eduerp.modules.payroll.PayrollEvents;
import com.eduerp.modules.payroll.PayrollPeriodNotEndedException;
import com.eduerp.modules.payroll.PayrollRunEmptyException;
import com.eduerp.modules.payroll.PayrollRunMissingPayTermsException;
import com.eduerp.modules.payroll.PayrollRunNotEditableException;
import com.eduerp.modules.payroll.PayrollRunNotFoundException;
import com.eduerp.modules.payroll.internal.PayrollClock;
import com.eduerp.modules.payroll.internal.PayslipSynchronizer;
import com.eduerp.modules.payroll.internal.repository.PayrollRunRepository;
import java.util.UUID;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Bước 2 của kỳ lương (Tạo → <b>Chốt</b> → Trả): khoá số liệu, giáo viên thấy phiếu, chi nhánh bắt đầu chi trả.
 *
 * <p>Luôn tính lại ngay trước khi khoá, để số được chốt là số mới nhất kể cả khi điểm danh vừa được sửa. Chặn khi tháng
 * chưa hết (giờ dạy còn thiếu), khi còn người đã dạy mà chưa có mức lương (họ sẽ bị bỏ sót), và khi kỳ không có phiếu
 * nào. Trạng thái lưu là {@code APPROVED}: chốt kỳ chính là phê duyệt bảng lương, cần quyền {@code PAYROLL:APPROVE}.
 */
@Service
public class FinalizePayrollRun {

    private final PayrollRunRepository runs;
    private final PayslipSynchronizer synchronizer;
    private final PayrollClock clock;
    private final ApplicationEventPublisher events;

    FinalizePayrollRun(PayrollRunRepository runs, PayslipSynchronizer synchronizer, PayrollClock clock,
            ApplicationEventPublisher events) {
        this.runs = runs;
        this.synchronizer = synchronizer;
        this.clock = clock;
        this.events = events;
    }

    @Transactional
    public void execute(UUID payrollRunId, UUID actorAccountId, UUID actorBranchId) {
        var run = runs.findById(payrollRunId).orElseThrow(() -> new PayrollRunNotFoundException(payrollRunId));
        if (run.getStatus() != PayrollConstants.PayrollRunStatus.DRAFT) {
            throw new PayrollRunNotEditableException(payrollRunId);
        }
        var periodEnd = run.getPeriod().atEndOfMonth();
        if (!clock.today().isAfter(periodEnd)) {
            throw new PayrollPeriodNotEndedException(periodEnd);
        }
        var unpaidTeachers = synchronizer.missingPayTerms(run.getPeriod()).values().stream()
                .filter(sessionCount -> sessionCount > 0)
                .count();
        if (unpaidTeachers > 0) {
            throw new PayrollRunMissingPayTermsException(unpaidTeachers);
        }
        if (synchronizer.synchronize(run).isEmpty()) {
            throw new PayrollRunEmptyException(payrollRunId);
        }
        run.approve();
        events.publishEvent(new PayrollEvents.PayrollRunApproved(payrollRunId, actorAccountId, actorBranchId));
    }
}
