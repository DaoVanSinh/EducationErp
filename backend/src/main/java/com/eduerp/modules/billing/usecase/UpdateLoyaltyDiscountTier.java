package com.eduerp.modules.billing.usecase;

import com.eduerp.modules.billing.LoyaltyDiscountTierNotFoundException;
import com.eduerp.modules.billing.dto.LoyaltyDiscountTierResponse;
import com.eduerp.modules.billing.dto.UpdateLoyaltyDiscountTierRequest;
import com.eduerp.modules.billing.internal.repository.LoyaltyDiscountTierRepository;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Sửa % và bật/tắt. Hoá đơn đã lập không đổi: % ưu đãi được chép vào hoá đơn lúc lập. */
@Service
public class UpdateLoyaltyDiscountTier {

    private final LoyaltyDiscountTierRepository tiers;

    UpdateLoyaltyDiscountTier(LoyaltyDiscountTierRepository tiers) {
        this.tiers = tiers;
    }

    @Transactional
    public LoyaltyDiscountTierResponse execute(UUID tierId, UpdateLoyaltyDiscountTierRequest request) {
        var tier = tiers.findById(tierId).orElseThrow(() -> new LoyaltyDiscountTierNotFoundException(tierId));
        tier.update(request.discountPercent(), request.active());
        return ListLoyaltyDiscountTiers.toResponse(tier);
    }
}
