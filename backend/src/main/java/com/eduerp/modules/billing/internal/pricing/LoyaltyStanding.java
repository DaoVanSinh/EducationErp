package com.eduerp.modules.billing.internal.pricing;

import com.eduerp.modules.billing.internal.model.LoyaltyDiscountTier;
import com.eduerp.modules.billing.internal.rules.BillingRules;
import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

/**
 * Học viên đang đứng ở đâu so với các bậc ưu đãi: được giảm bao nhiêu %, và còn thiếu bao nhiêu để tới bậc kế tiếp.
 * Chọn bậc giống hệt {@link LoyaltyDiscounts#percentFor}: bậc cao nhất đã chạm tới, bậc 0% coi như không giảm.
 * Các trường {@code null} nghĩa là "không có": chưa được giảm, hoặc đã ở bậc cao nhất.
 */
public record LoyaltyStanding(BigDecimal currentDiscountPercent, BigDecimal nextTierMinSpentAmount,
        BigDecimal nextTierDiscountPercent, BigDecimal amountToNextTier) {

    /** {@code activeTiersAscending}: chỉ bậc đang bật, mốc tăng dần. */
    public static LoyaltyStanding of(BigDecimal spentAmount, List<LoyaltyDiscountTier> activeTiersAscending) {
        var current = activeTiersAscending.stream()
                .filter(tier -> tier.getMinSpentAmount().compareTo(spentAmount) <= 0)
                .reduce((lower, higher) -> higher)
                .map(LoyaltyDiscountTier::getDiscountPercent)
                .filter(percent -> percent.signum() > 0)
                .orElse(null);
        return nextTier(spentAmount, activeTiersAscending)
                .map(next -> new LoyaltyStanding(current, next.getMinSpentAmount(), next.getDiscountPercent(),
                        BillingRules.money(next.getMinSpentAmount().subtract(spentAmount))))
                .orElseGet(() -> new LoyaltyStanding(current, null, null, null));
    }

    private static Optional<LoyaltyDiscountTier> nextTier(BigDecimal spentAmount,
            List<LoyaltyDiscountTier> activeTiersAscending) {
        return activeTiersAscending.stream()
                .filter(tier -> tier.getMinSpentAmount().compareTo(spentAmount) > 0)
                .findFirst();
    }
}
