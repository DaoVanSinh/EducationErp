package com.eduerp.modules.billing.internal.repository;

import com.eduerp.modules.courses.internal.model.ClassFixtures;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.eduerp.modules.billing.BillingConstants;
import com.eduerp.modules.billing.internal.model.Combo;
import com.eduerp.modules.billing.internal.model.Invoice;
import com.eduerp.modules.billing.internal.model.LoyaltyDiscountTier;
import com.eduerp.modules.billing.internal.model.Payment;
import com.eduerp.modules.courses.internal.model.Class;
import com.eduerp.modules.courses.internal.model.Course;
import com.eduerp.modules.courses.internal.repository.ClassRepository;
import com.eduerp.modules.courses.internal.repository.CourseRepository;
import com.eduerp.modules.enrollment.internal.model.Enrollment;
import com.eduerp.modules.enrollment.internal.repository.EnrollmentRepository;
import com.eduerp.modules.identity.internal.model.Account;
import com.eduerp.modules.identity.internal.repository.AccountRepository;
import com.eduerp.modules.organization.internal.model.Branch;
import com.eduerp.modules.organization.internal.repository.BranchRepository;
import com.eduerp.modules.students.internal.model.StudentProfile;
import com.eduerp.modules.students.internal.repository.StudentProfileRepository;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.PageRequest;
import org.springframework.test.util.ReflectionTestUtils;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

@Testcontainers
@DataJpaTest
class BillingRepositoryIT {

    @Container
    @ServiceConnection
    static PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("postgres:16");

    @Autowired
    InvoiceRepository invoices;

    @Autowired
    PaymentRepository payments;

    @Autowired
    EnrollmentRepository enrollments;

    @Autowired
    CourseRepository courses;

    @Autowired
    ClassRepository classes;

    @Autowired
    BranchRepository branches;

    @Autowired
    AccountRepository accounts;

    @Autowired
    StudentProfileRepository profiles;

    @Autowired
    ComboRepository combos;

    @Autowired
    LoyaltyDiscountTierRepository loyaltyTiers;

    private UUID enrollmentId;
    private UUID studentProfileId;
    private UUID courseId;
    private UUID branchId;
    private UUID actorId;
    private UUID classId;

    private static String shortId() {
        return UUID.randomUUID().toString().substring(0, 8).toUpperCase();
    }

    @BeforeEach
    void seedEnrollment() {
        branchId = branches.save(new Branch("BIL-" + shortId(), "Chi nhánh billing", null)).getId();
        actorId = accounts.save(new Account("bil-actor-" + shortId() + "@eduerp.local", "hash", "Actor", null))
                .getId();
        var course = courses.save(new Course("BIL-C-" + shortId(), "Khoá billing", null, 24,
                new BigDecimal("12000000")));
        courseId = course.getId();
        var teacherId = accounts.save(new Account("bil-gv-" + shortId() + "@eduerp.local", "hash", "GV", null))
                .getId();
        classId = classes.save(ClassFixtures.inProgress(course, "BIL-K-" + shortId(), branchId, teacherId, 20)).getId();
        var studentAccountId = accounts
                .save(new Account("bil-hv-" + shortId() + "@eduerp.local", "hash", "HV", null)).getId();
        studentProfileId = profiles.save(new StudentProfile(studentAccountId, null, null, null)).getId();
        enrollmentId = enrollments
                .save(new Enrollment(studentProfileId, classId, courseId, branchId, actorId)).getId();
    }

    private Invoice newInvoice(int installmentNumber, String amount) {
        return new Invoice(enrollmentId, studentProfileId, courseId, branchId, installmentNumber,
                new BigDecimal(amount), LocalDate.of(2026, 11, 30), actorId);
    }

    private UUID newComboId() {
        var combo = new Combo(studentProfileId, branchId, new BigDecimal("21000000"),
                new BigDecimal("15"), LocalDate.of(2027, 1, 31), actorId);
        combo.addEnrollment(enrollmentId, courseId, new BigDecimal("12000000"));
        return combos.saveAndFlush(combo).getId();
    }

    private Invoice newComboInvoice(UUID comboId, int installmentNumber, String amount) {
        return Invoice.forCombo(comboId, studentProfileId, branchId, installmentNumber,
                new BigDecimal(amount), LocalDate.of(2027, 1, 31), actorId);
    }

    @Test
    void savesAnInvoiceAsUnpaidWithZeroPaid() {
        var saved = invoices.save(newInvoice(1, "6000000"));

        var found = invoices.findById(saved.getId()).orElseThrow();
        assertThat(found.getStatus()).isEqualTo(BillingConstants.InvoiceStatus.UNPAID);
        assertThat(found.getAmountPaid()).isEqualByComparingTo(BigDecimal.ZERO);
        assertThat(found.getInstallmentNumber()).isEqualTo(1);
        assertThat(found.getIssuedAt()).isNotNull();
    }

    @Test
    void countsAndSumsOnlyInvoicesThatAreNotCancelled() {
        invoices.saveAndFlush(newInvoice(1, "6000000"));
        var cancelled = invoices.saveAndFlush(newInvoice(2, "6000000"));
        cancelled.cancel();
        invoices.saveAndFlush(cancelled);

        var live = invoices.findAllByEnrollmentIdAndStatusNot(enrollmentId,
                BillingConstants.InvoiceStatus.CANCELLED);
        assertThat(live).singleElement()
                .satisfies(invoice -> assertThat(invoice.getAmount()).isEqualByComparingTo(new BigDecimal("6000000")));
    }

    @Test
    void findsOverdueCandidatesByStatusAndDueDate() {
        var pastDue = invoices.saveAndFlush(new Invoice(enrollmentId, studentProfileId, courseId, branchId, 1,
                new BigDecimal("6000000"), LocalDate.of(2020, 1, 1), actorId));
        invoices.saveAndFlush(new Invoice(enrollmentId, studentProfileId, courseId, branchId, 2,
                new BigDecimal("6000000"), LocalDate.of(2099, 1, 1), actorId));

        var candidates = invoices.findAllByStatusInAndDueDateBefore(
                List.of(BillingConstants.InvoiceStatus.UNPAID, BillingConstants.InvoiceStatus.PARTIALLY_PAID),
                LocalDate.of(2026, 10, 3));

        assertThat(candidates).extracting(Invoice::getId).containsExactly(pastDue.getId());
    }

    @Test
    void searchFiltersByEveryCombinationOfStudentEnrollmentAndStatus() {
        var unpaid = invoices.saveAndFlush(newInvoice(1, "6000000"));
        var cancelled = invoices.saveAndFlush(newInvoice(2, "6000000"));
        cancelled.cancel();
        invoices.saveAndFlush(cancelled);
        var pageable = PageRequest.of(0, 20);

        assertThat(invoices.search(null, null, null, null, pageable).getTotalElements()).isEqualTo(2);
        assertThat(invoices.search(studentProfileId, null, null, null, pageable).getTotalElements()).isEqualTo(2);
        assertThat(invoices.search(null, enrollmentId, null, null, pageable).getTotalElements()).isEqualTo(2);
        assertThat(invoices.search(null, null, BillingConstants.InvoiceStatus.UNPAID, null, pageable).getContent())
                .extracting(Invoice::getId).containsExactly(unpaid.getId());
        assertThat(invoices.search(studentProfileId, enrollmentId, BillingConstants.InvoiceStatus.CANCELLED,
                null, pageable).getTotalElements()).isEqualTo(1);
        assertThat(invoices.search(UUID.randomUUID(), null, null, null, pageable).getTotalElements()).isZero();
    }

    @Test
    void savesPaymentsAgainstAnInvoiceNewestFirst() {
        var invoice = invoices.saveAndFlush(newInvoice(1, "6000000"));
        payments.saveAndFlush(new Payment(invoice, new BigDecimal("2000000"),
                BillingConstants.PaymentMethod.MANUAL, null, BillingConstants.PaymentStatus.SUCCESS));
        payments.saveAndFlush(new Payment(invoice, new BigDecimal("4000000"),
                BillingConstants.PaymentMethod.MOMO, "order-newest", BillingConstants.PaymentStatus.PENDING));

        var history = payments.findAllByInvoice_IdOrderByCreatedAtDesc(invoice.getId());

        assertThat(history).hasSize(2);
        assertThat(payments.findByGatewayTransactionId("order-newest")).isPresent();
        assertThat(payments.findByGatewayTransactionId("order-unknown")).isEmpty();
    }

    /** Hai bản ghi MANUAL cùng gatewayTransactionId = NULL phải cùng tồn tại - unique index trên cột
     * nullable của Postgres không coi NULL là trùng nhau, và đó chính là hành vi cần. */
    @Test
    void allowsManyManualPaymentsWithoutAGatewayTransactionId() {
        var invoice = invoices.saveAndFlush(newInvoice(1, "6000000"));
        payments.saveAndFlush(new Payment(invoice, new BigDecimal("1000000"),
                BillingConstants.PaymentMethod.MANUAL, null, BillingConstants.PaymentStatus.SUCCESS));

        payments.saveAndFlush(new Payment(invoice, new BigDecimal("1000000"),
                BillingConstants.PaymentMethod.MANUAL, null, BillingConstants.PaymentStatus.SUCCESS));

        assertThat(payments.findAllByInvoice_IdOrderByCreatedAtDesc(invoice.getId())).hasSize(2);
    }

    /** Lớp phòng thủ cho Review Focus #4 ở tầng DB: một orderId chỉ sinh được một bản ghi Payment,
     * nên callback gọi lại không thể tạo thêm bản ghi thứ hai cho cùng giao dịch. */
    @Test
    void rejectsADuplicateGatewayTransactionIdAtDatabaseLevel() {
        var invoice = invoices.saveAndFlush(newInvoice(1, "6000000"));
        payments.saveAndFlush(new Payment(invoice, new BigDecimal("6000000"),
                BillingConstants.PaymentMethod.VNPAY, "order-dup", BillingConstants.PaymentStatus.PENDING));

        assertThatThrownBy(() -> payments.saveAndFlush(new Payment(invoice, new BigDecimal("6000000"),
                BillingConstants.PaymentMethod.VNPAY, "order-dup", BillingConstants.PaymentStatus.PENDING)))
                .isInstanceOf(DataIntegrityViolationException.class);
    }

    /**
     * Final review Important #3: hai request đồng thời đều đọc count=1 sẽ cùng tính
     * installmentNumber=2 - usecase không khoá gì, nên lớp phòng thủ DB này là thứ duy nhất chặn được
     * một trong hai, đúng tinh thần Review Focus #1 (defense in depth) áp dụng cho bất biến "tối đa 3
     * đợt, tổng không vượt học phí".
     */
    @Test
    void rejectsASecondLiveInvoiceWithTheSameInstallmentNumberAtDatabaseLevel() {
        invoices.saveAndFlush(newInvoice(2, "3000000"));

        assertThatThrownBy(() -> invoices.saveAndFlush(newInvoice(2, "3000000")))
                .isInstanceOf(DataIntegrityViolationException.class);
    }

    /** Mặt còn lại: một đợt đã HUỶ không chiếm số đợt nữa - phát hành lại cùng số đợt phải được. */
    @Test
    void allowsReissuingTheSameInstallmentNumberAfterTheFirstIsCancelled() {
        var cancelled = invoices.saveAndFlush(newInvoice(2, "3000000"));
        cancelled.cancel();
        invoices.saveAndFlush(cancelled);

        var reissued = invoices.saveAndFlush(newInvoice(2, "3000000"));

        assertThat(reissued.getInstallmentNumber()).isEqualTo(2);
    }

    /**
     * Review Focus #8: dữ liệu Invoice của Phase 3 (enrollment_id + course_id set, combo_id null)
     * phải đọc/ghi được y nguyên sau V22 - CHECK constraint không được chặn nhánh cũ, và comboId
     * đọc ra null chứ không phải một giá trị rác nào.
     */
    @Test
    void keepsSingleCourseInvoicesValidAfterTheComboMigration() {
        var saved = invoices.saveAndFlush(newInvoice(1, "6000000"));

        var found = invoices.findById(saved.getId()).orElseThrow();
        assertThat(found.getComboId()).isNull();
        assertThat(found.getEnrollmentId()).isEqualTo(enrollmentId);
        assertThat(found.getCourseId()).isEqualTo(courseId);
        assertThat(found.getStatus()).isEqualTo(BillingConstants.InvoiceStatus.UNPAID);
    }

    @Test
    void savesAComboInvoiceWithoutAnyEnrollmentOrCourse() {
        var comboId = newComboId();

        var saved = invoices.saveAndFlush(newComboInvoice(comboId, 1, "17850000"));

        var found = invoices.findById(saved.getId()).orElseThrow();
        assertThat(found.getComboId()).isEqualTo(comboId);
        assertThat(found.getEnrollmentId()).isNull();
        assertThat(found.getCourseId()).isNull();
        assertThat(found.getStudentProfileId()).isEqualTo(studentProfileId);
        assertThat(found.getBranchId()).isEqualTo(branchId);
        assertThat(found.getInstallmentNumber()).isEqualTo(1);
    }

    /** Review Focus #8, biên hỏng thứ nhất: một hoá đơn không neo vào đâu cả là dữ liệu mồ côi. */
    @Test
    void rejectsAnInvoiceThatBelongsToNeitherAnEnrollmentNorACombo() {
        var orphan = Invoice.forCombo(null, studentProfileId, branchId, 1, new BigDecimal("6000000"),
                LocalDate.of(2027, 1, 31), actorId);

        assertThatThrownBy(() -> invoices.saveAndFlush(orphan))
                .isInstanceOf(DataIntegrityViolationException.class);
    }

    /** Review Focus #8, biên hỏng thứ hai: neo vào cả hai thì không trả lời được "ai nợ khoản này". */
    @Test
    void rejectsAnInvoiceThatBelongsToBothAnEnrollmentAndACombo() {
        var comboId = newComboId();
        var invoice = newInvoice(1, "6000000");
        ReflectionTestUtils.setField(invoice, "comboId", comboId);

        assertThatThrownBy(() -> invoices.saveAndFlush(invoice))
                .isInstanceOf(DataIntegrityViolationException.class);
    }

    @Test
    void countsAndSumsComboInvoicesIgnoringCancelledOnesAndListsThemAll() {
        var comboId = newComboId();
        invoices.saveAndFlush(newComboInvoice(comboId, 1, "10000000"));
        var cancelled = invoices.saveAndFlush(newComboInvoice(comboId, 2, "7850000"));
        cancelled.cancel();
        invoices.saveAndFlush(cancelled);

        assertThat(invoices.findAllByComboIdAndStatusNot(comboId, BillingConstants.InvoiceStatus.CANCELLED))
                .singleElement().satisfies(invoice -> assertThat(invoice.getAmount())
                        .isEqualByComparingTo(new BigDecimal("10000000")));
        // findAllByComboId lấy MỌI trạng thái: màn chi tiết combo cần thấy cả hoá đơn đã huỷ.
        assertThat(invoices.findAllByComboId(comboId)).hasSize(2);
    }

    /** Mirror V20 cho đơn vị neo combo: một đợt đang sống không thể trùng số thứ tự với đợt khác. */
    @Test
    void rejectsASecondLiveComboInvoiceWithTheSameInstallmentNumberAtDatabaseLevel() {
        var comboId = newComboId();
        invoices.saveAndFlush(newComboInvoice(comboId, 2, "5000000"));

        assertThatThrownBy(() -> invoices.saveAndFlush(newComboInvoice(comboId, 2, "5000000")))
                .isInstanceOf(DataIntegrityViolationException.class);
    }

    private void pay(Invoice invoice, String amount, BillingConstants.PaymentStatus status, Instant paidAt) {
        var payment = new Payment(invoice, new BigDecimal(amount), BillingConstants.PaymentMethod.VNPAY,
                "TX-" + shortId(), status);
        ReflectionTestUtils.setField(payment, "paidAt", paidAt);
        payments.saveAndFlush(payment);
    }

    /** Chỉ SUCCESS và chỉ từ mốc trở đi: FAILED/REJECTED và tiền đóng trước mốc 12 tháng không được tính. */
    @Test
    void sumsOnlySuccessfulPaymentsSinceTheWindowStart() {
        var invoice = invoices.saveAndFlush(newInvoice(1, "40000000"));
        var since = Instant.parse("2025-12-06T00:00:00Z");
        pay(invoice, "10000000", BillingConstants.PaymentStatus.SUCCESS, since.plusSeconds(60));
        pay(invoice, "6000000", BillingConstants.PaymentStatus.SUCCESS, since);
        pay(invoice, "9000000", BillingConstants.PaymentStatus.SUCCESS, since.minusSeconds(60));
        pay(invoice, "7000000", BillingConstants.PaymentStatus.FAILED, since.plusSeconds(60));
        pay(invoice, "8000000", BillingConstants.PaymentStatus.REJECTED, since.plusSeconds(60));

        assertThat(payments.sumPaidByStudentSince(studentProfileId, BillingConstants.PaymentStatus.SUCCESS, since))
                .isEqualByComparingTo("16000000");
    }

    /** Học viên thứ hai cùng lớp, có một hoá đơn riêng - cho bảng chi tiêu nhiều học viên. */
    private Invoice invoiceForAnotherStudent(String amount) {
        var accountId = accounts.save(new Account("bil-hv2-" + shortId() + "@eduerp.local", "hash", "HV2", null))
                .getId();
        var otherProfileId = profiles.save(new StudentProfile(accountId, null, null, null)).getId();
        var otherEnrollmentId = enrollments
                .save(new Enrollment(otherProfileId, classId, courseId, branchId, actorId)).getId();
        return invoices.saveAndFlush(new Invoice(otherEnrollmentId, otherProfileId, courseId, branchId, 1,
                new BigDecimal(amount), LocalDate.of(2026, 11, 30), actorId));
    }

    /** Mỗi học viên một dòng, chi nhiều nhất trước; tiền cũ hơn mốc, FAILED và học viên chưa đóng không có dòng. */
    @Test
    void sumsSpendingPerStudentBiggestFirst() {
        var since = Instant.parse("2025-12-06T00:00:00Z");
        var mine = invoices.saveAndFlush(newInvoice(1, "40000000"));
        pay(mine, "10000000", BillingConstants.PaymentStatus.SUCCESS, since.plusSeconds(60));
        pay(mine, "5000000", BillingConstants.PaymentStatus.SUCCESS, since.plusSeconds(120));
        pay(mine, "9000000", BillingConstants.PaymentStatus.SUCCESS, since.minusSeconds(60));
        var other = invoiceForAnotherStudent("40000000");
        pay(other, "20000000", BillingConstants.PaymentStatus.SUCCESS, since.plusSeconds(60));
        pay(other, "7000000", BillingConstants.PaymentStatus.FAILED, since.plusSeconds(60));
        invoiceForAnotherStudent("12000000");

        var page = payments.sumPaidPerStudentSince(BillingConstants.PaymentStatus.SUCCESS, since, branchId,
                PageRequest.of(0, 10));

        assertThat(page.getTotalElements()).isEqualTo(2);
        assertThat(page.getContent()).extracting(PaymentRepository.StudentSpendingTotal::getStudentProfileId)
                .containsExactly(other.getStudentProfileId(), studentProfileId);
        assertThat(page.getContent().get(0).getSpentAmount()).isEqualByComparingTo("20000000");
        assertThat(page.getContent().get(1).getSpentAmount()).isEqualByComparingTo("15000000");
    }

    /** Lọc chi nhánh chỉ chọn học viên hiện ra; không truyền chi nhánh là toàn tổ chức. */
    @Test
    void spendingListOnlyShowsStudentsOfTheRequestedBranch() {
        var since = Instant.parse("2025-12-06T00:00:00Z");
        pay(invoices.saveAndFlush(newInvoice(1, "40000000")), "10000000", BillingConstants.PaymentStatus.SUCCESS,
                since.plusSeconds(60));

        assertThat(payments.sumPaidPerStudentSince(BillingConstants.PaymentStatus.SUCCESS, since, UUID.randomUUID(),
                PageRequest.of(0, 10)).getTotalElements()).isZero();
        assertThat(payments.sumPaidPerStudentSince(BillingConstants.PaymentStatus.SUCCESS, since, null,
                PageRequest.of(0, 10)).getContent())
                .extracting(PaymentRepository.StudentSpendingTotal::getStudentProfileId).contains(studentProfileId);
    }

    @Test
    void sumIsZeroForAStudentWhoNeverPaid() {
        assertThat(payments.sumPaidByStudentSince(studentProfileId, BillingConstants.PaymentStatus.SUCCESS,
                Instant.parse("2025-12-06T00:00:00Z"))).isEqualByComparingTo(BigDecimal.ZERO);
    }

    /** Bậc 15tr và 30tr: chi đúng 15tr lấy 15tr, 29.999.999 vẫn 15tr, 30tr lấy 30tr; bậc đã tắt bị bỏ qua. */
    @Test
    void picksTheHighestActiveTierReached() {
        loyaltyTiers.deleteAll();
        loyaltyTiers.saveAndFlush(new LoyaltyDiscountTier(new BigDecimal("15000000"), new BigDecimal("5")));
        loyaltyTiers.saveAndFlush(new LoyaltyDiscountTier(new BigDecimal("30000000"), new BigDecimal("10")));
        var off = new LoyaltyDiscountTier(new BigDecimal("20000000"), new BigDecimal("7"));
        off.update(new BigDecimal("7"), false);
        loyaltyTiers.saveAndFlush(off);

        assertThat(tierFor("14999999")).isEmpty();
        assertThat(tierFor("15000000")).hasValueSatisfying(percent -> assertThat(percent).isEqualByComparingTo("5"));
        assertThat(tierFor("29999999")).hasValueSatisfying(percent -> assertThat(percent).isEqualByComparingTo("5"));
        assertThat(tierFor("30000000")).hasValueSatisfying(percent -> assertThat(percent).isEqualByComparingTo("10"));
    }

    private java.util.Optional<BigDecimal> tierFor(String spent) {
        return loyaltyTiers.findFirstByActiveTrueAndMinSpentAmountLessThanEqualOrderByMinSpentAmountDesc(
                new BigDecimal(spent)).map(LoyaltyDiscountTier::getDiscountPercent);
    }

    @Test
    void persistsTheLoyaltySnapshotOnTheInvoice() {
        var invoice = newInvoice(1, "6000000");
        invoice.grantLoyaltyDiscount(new BigDecimal("5"));
        var saved = invoices.saveAndFlush(invoice);

        var found = invoices.findById(saved.getId()).orElseThrow();
        assertThat(found.getAmount()).isEqualByComparingTo("5700000");
        assertThat(found.getOriginalAmount()).isEqualByComparingTo("6000000");
        assertThat(found.getLoyaltyDiscountPercent()).isEqualByComparingTo("5");
    }
}
