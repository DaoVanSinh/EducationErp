package com.eduerp.modules.billing;

import java.util.UUID;
import org.springframework.http.HttpStatus;

public final class LoyaltyDiscountTierNotFoundException extends BillingException {
    public LoyaltyDiscountTierNotFoundException(UUID tierId) {
        super("BILLING_LOYALTY_DISCOUNT_TIER_NOT_FOUND", HttpStatus.NOT_FOUND,
                "Không tìm thấy bậc ưu đãi chi tiêu lớn " + tierId);
    }
}
