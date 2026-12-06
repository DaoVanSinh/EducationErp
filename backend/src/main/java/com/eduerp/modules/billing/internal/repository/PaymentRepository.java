package com.eduerp.modules.billing.internal.repository;

import com.eduerp.modules.billing.BillingConstants;
import com.eduerp.modules.billing.internal.model.Payment;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface PaymentRepository extends JpaRepository<Payment, UUID> {

    /** Giao dịch nào, kể cả thất bại, cũng là dấu vết tài chính: hoá đơn có nó thì không xoá cứng được. */
    boolean existsByInvoice_Id(UUID invoiceId);

    Optional<Payment> findByGatewayTransactionId(String gatewayTransactionId);

    /** Lịch sử thanh toán trong chi tiết hoá đơn, mới nhất trước (spec mục 5). */
    List<Payment> findAllByInvoice_IdOrderByCreatedAtDesc(UUID invoiceId);

    /** Lịch sử thanh toán của nhiều hoá đơn trong MỘT câu - cổng học phí của học viên (tránh N+1). */
    List<Payment> findAllByInvoice_IdInOrderByCreatedAtDesc(Collection<UUID> invoiceIds);

    /** Final review Critical #2: huỷ một hoá đơn còn một giao dịch online PENDING là mở cửa cho
     * callback đến sau hồi sinh hoá đơn đã huỷ - {@code CancelInvoice} dùng method này để chặn trước. */
    boolean existsByInvoice_IdAndStatus(UUID invoiceId, BillingConstants.PaymentStatus status);

    /**
     * Tiền một học viên đã thực đóng từ {@code since} tới nay, mọi chi nhánh. Chỉ giao dịch {@code status} (SUCCESS):
     * PENDING chưa có tiền, FAILED/REJECTED không được tính. Không có giao dịch nào thì trả 0, không phải null.
     */
    @Query("""
            SELECT COALESCE(SUM(p.amount), 0) FROM Payment p
            WHERE p.invoice.studentProfileId = :studentProfileId
              AND p.status = :status
              AND p.paidAt >= :since
            """)
    BigDecimal sumPaidByStudentSince(@Param("studentProfileId") UUID studentProfileId,
            @Param("status") BillingConstants.PaymentStatus status, @Param("since") Instant since);
}
