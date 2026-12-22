package com.eduerp.modules.payroll.internal.model;

import com.eduerp.modules.payroll.PayrollConstants;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import java.time.YearMonth;
import java.util.UUID;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.UuidGenerator;

/** Một kỳ lương là trọn một tháng dương lịch, mỗi tháng đúng một kỳ. Hai trạng thái: Nháp → Đã chốt. */
@Entity
@Table(name = "payroll_runs", uniqueConstraints = @UniqueConstraint(columnNames = {"year", "month"}))
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class PayrollRun {

    @Id
    @GeneratedValue
    @UuidGenerator
    private UUID id;

    @Column(nullable = false, updatable = false)
    private int year;

    @Column(nullable = false, updatable = false)
    private int month;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private PayrollConstants.PayrollRunStatus status;

    public PayrollRun(int year, int month) {
        this.year = year;
        this.month = month;
        this.status = PayrollConstants.PayrollRunStatus.DRAFT;
    }

    public YearMonth getPeriod() {
        return YearMonth.of(year, month);
    }

    /** Chốt kỳ: khoá số liệu, giáo viên thấy phiếu, chi nhánh bắt đầu chi trả. */
    public void approve() {
        this.status = PayrollConstants.PayrollRunStatus.APPROVED;
    }

}
