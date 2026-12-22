package com.eduerp.modules.billing;

import java.math.BigDecimal;
import org.springframework.http.HttpStatus;

/** {@code loyalty_discount_tiers.min_spent_amount} UNIQUE (V43). Sửa bậc đã có thì dùng UpdateLoyaltyDiscountTier. */
public final class LoyaltyDiscountTierAlreadyExistsException extends BillingException {
    public LoyaltyDiscountTierAlreadyExistsException(BigDecimal minSpentAmount) {
        super("BILLING_LOYALTY_DISCOUNT_TIER_ALREADY_EXISTS", HttpStatus.CONFLICT,
                "Đã có bậc ưu đãi cho mốc " + minSpentAmount.toPlainString() + " đồng");
    }
}
