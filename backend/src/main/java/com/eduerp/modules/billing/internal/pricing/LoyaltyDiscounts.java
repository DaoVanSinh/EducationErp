package com.eduerp.modules.billing.internal.pricing;

import com.eduerp.modules.billing.BillingConstants;
import com.eduerp.modules.billing.internal.model.LoyaltyDiscountTier;
import com.eduerp.modules.billing.internal.repository.LoyaltyDiscountTierRepository;
import com.eduerp.modules.billing.internal.repository.PaymentRepository;
import com.eduerp.modules.billing.internal.rules.BillingRules;
import java.math.BigDecimal;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneId;
import java.util.Optional;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

/**
 * Trả lời "học viên này đang được giảm bao nhiêu % nhờ chi tiêu lớn": cộng tiền đã đóng thành công trong 12 tháng gần
 * nhất ở mọi chi nhánh, rồi lấy bậc cao nhất đạt tới. Không có bậc nào, hoặc bậc 0%, thì rỗng.
 */
@Component
public class LoyaltyDiscounts {

    private final PaymentRepository payments;
    private final LoyaltyDiscountTierRepository tiers;
    private final Clock clock;

    @Autowired
    LoyaltyDiscounts(PaymentRepository payments, LoyaltyDiscountTierRepository tiers) {
        this(payments, tiers, Clock.system(ZoneId.of(BillingConstants.Schedules.CENTER_ZONE_ID)));
    }

    LoyaltyDiscounts(PaymentRepository payments, LoyaltyDiscountTierRepository tiers, Clock clock) {
        this.payments = payments;
        this.tiers = tiers;
        this.clock = clock;
    }

    public BigDecimal spentInWindow(UUID studentProfileId) {
        return payments.sumPaidByStudentSince(studentProfileId, BillingConstants.PaymentStatus.SUCCESS,
                windowStart());
    }

    /** Mốc đầu cửa sổ 12 tháng tính từ bây giờ - bảng chi tiêu của học viên dùng chung mốc với lúc lập hoá đơn. */
    public Instant windowStart() {
        return BillingRules.loyaltyWindowStart(clock.instant());
    }

    public Optional<BigDecimal> percentFor(UUID studentProfileId) {
        return tiers.findFirstByActiveTrueAndMinSpentAmountLessThanEqualOrderByMinSpentAmountDesc(
                        spentInWindow(studentProfileId))
                .map(LoyaltyDiscountTier::getDiscountPercent)
                .filter(percent -> percent.signum() > 0);
    }
}
