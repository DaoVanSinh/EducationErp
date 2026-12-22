package com.eduerp.modules.billing.internal.model;

import com.eduerp.modules.billing.BillingConstants;
import com.eduerp.modules.billing.internal.rules.BillingRules;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.UuidGenerator;

/** Một đợt thu học phí. Mọi chuyển trạng thái đi qua method của chính entity - không setter trần cho
 * {@code status}/{@code amountPaid}, để không ai cộng tiền mà quên cập nhật trạng thái. */
@Entity
@Table(name = "invoices")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Invoice {

    @Id
    @GeneratedValue
    @UuidGenerator
    private UUID id;

    /** Nullable từ V22: hoá đơn combo không neo vào một ghi danh nào. CHECK constraint
     * {@code chk_invoices_enrollment_xor_combo} buộc đúng một trong hai nhánh có giá trị. */
    @Column(name = "enrollment_id", updatable = false)
    private UUID enrollmentId;

    @Column(name = "student_profile_id", nullable = false, updatable = false)
    private UUID studentProfileId;

    /** Nullable từ V22: hoá đơn combo gộp nhiều khoá nên không có một courseId duy nhất. */
    @Column(name = "course_id", updatable = false)
    private UUID courseId;

    /** Nullable: hoá đơn đơn-khoá (luồng Phase 3) không thuộc combo nào. */
    @Column(name = "combo_id", updatable = false)
    private UUID comboId;

    @Column(name = "branch_id", nullable = false, updatable = false)
    private UUID branchId;

    @Column(name = "installment_number", nullable = false, updatable = false)
    private int installmentNumber;

    @Column(nullable = false, updatable = false)
    private BigDecimal amount;

    @Column(name = "amount_paid", nullable = false)
    private BigDecimal amountPaid;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private BillingConstants.InvoiceStatus status;

    @Column(name = "due_date", nullable = false)
    private LocalDate dueDate;

    @Column(name = "issued_at", nullable = false, updatable = false)
    private Instant issuedAt;

    @Column(name = "created_by_account_id", nullable = false, updatable = false)
    private UUID createdByAccountId;

    /** Đã được admin gốc gia hạn: đổi ngày khai giảng về sau không được kéo hạn này theo. */
    @Column(name = "due_extended", nullable = false)
    private boolean dueExtended;

    @Column(name = "extension_reason", length = BillingConstants.Limits.MAX_EXTENSION_REASON_LENGTH)
    private String extensionReason;

    /** Giá trước ưu đãi chi tiêu lớn. Null nghĩa là hoá đơn không có ưu đãi này, {@code amount} là giá gốc. */
    @Column(name = "original_amount", updatable = false)
    private BigDecimal originalAmount;

    @Column(name = "loyalty_discount_percent", updatable = false)
    private BigDecimal loyaltyDiscountPercent;

    public Invoice(UUID enrollmentId, UUID studentProfileId, UUID courseId, UUID branchId, int installmentNumber,
            BigDecimal amount, LocalDate dueDate, UUID createdByAccountId) {
        this(studentProfileId, branchId, installmentNumber, amount, dueDate, createdByAccountId);
        this.enrollmentId = enrollmentId;
        this.courseId = courseId;
    }

    /**
     * Hoá đơn của một combo: {@code enrollmentId}/{@code courseId} để null, {@code studentProfileId}
     * và {@code branchId} lấy từ chính {@code Combo} (spec mục 6). Là static factory chứ không phải
     * constructor thứ hai vì cả hai nhánh đều chỉ nhận toàn UUID - một constructor trùng kiểu là
     * cách gọi nhầm nhánh mà trình biên dịch không bắt được.
     */
    public static Invoice forCombo(UUID comboId, UUID studentProfileId, UUID branchId, int installmentNumber,
            BigDecimal amount, LocalDate dueDate, UUID createdByAccountId) {
        var invoice = new Invoice(studentProfileId, branchId, installmentNumber, amount, dueDate,
                createdByAccountId);
        invoice.comboId = comboId;
        return invoice;
    }

    private Invoice(UUID studentProfileId, UUID branchId, int installmentNumber, BigDecimal amount,
            LocalDate dueDate, UUID createdByAccountId) {
        this.studentProfileId = studentProfileId;
        this.branchId = branchId;
        this.installmentNumber = installmentNumber;
        this.amount = BillingRules.money(amount);
        this.dueDate = dueDate;
        this.createdByAccountId = createdByAccountId;
        this.amountPaid = BillingRules.money(BigDecimal.ZERO);
        this.status = BillingConstants.InvoiceStatus.UNPAID;
        this.issuedAt = Instant.now();
    }

    /**
     * Giảm giá chi tiêu lớn cho hoá đơn ghi danh CHƯA lưu: giữ giá gốc rồi hạ {@code amount} xuống số phải thu. Chặn
     * hoá đơn combo và hoá đơn đã có ưu đãi, vì mỗi hoá đơn chỉ được một ưu đãi.
     */
    public void grantLoyaltyDiscount(BigDecimal discountPercent) {
        if (id != null || comboId != null || originalAmount != null) {
            throw new IllegalStateException("Loyalty discount only applies to a new enrollment invoice");
        }
        this.originalAmount = this.amount;
        this.loyaltyDiscountPercent = BillingRules.percent(discountPercent);
        this.amount = BillingRules.discountedTotal(this.originalAmount, this.loyaltyDiscountPercent);
    }

    /** Giá niêm yết mà hoá đơn này đã phủ: đem trừ vào học phí khoá để biết còn phải lập bao nhiêu nữa. */
    public BigDecimal getListAmount() {
        return originalAmount == null ? amount : originalAmount;
    }

    /** Cộng tiền và chuyển trạng thái trong cùng một lệnh - không thể cộng mà quên đổi status. */
    public void applyPayment(BigDecimal paidAmount) {
        this.amountPaid = BillingRules.money(this.amountPaid.add(paidAmount));
        this.status = BillingRules.statusAfterPayment(this.amount, this.amountPaid);
    }

    public void markOverdue() {
        this.status = BillingConstants.InvoiceStatus.OVERDUE;
    }

    /** Gia hạn đưa hoá đơn ra khỏi danh sách quá hạn. Tới hạn mới mà chưa đóng thì tác vụ hằng ngày đánh dấu lại. */
    public void extendDue(LocalDate newDueDate, String reason) {
        rescheduleDue(newDueDate);
        this.dueExtended = true;
        this.extensionReason = reason;
    }

    public void rescheduleDue(LocalDate newDueDate) {
        this.dueDate = newDueDate;
        if (this.status == BillingConstants.InvoiceStatus.OVERDUE) {
            this.status = this.amountPaid.signum() > 0
                    ? BillingConstants.InvoiceStatus.PARTIALLY_PAID : BillingConstants.InvoiceStatus.UNPAID;
        }
    }

    public void cancel() {
        this.status = BillingConstants.InvoiceStatus.CANCELLED;
    }
}
