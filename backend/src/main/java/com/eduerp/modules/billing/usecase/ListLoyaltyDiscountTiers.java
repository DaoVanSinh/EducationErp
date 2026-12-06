package com.eduerp.modules.billing.usecase;

import com.eduerp.modules.billing.dto.LoyaltyDiscountTierResponse;
import com.eduerp.modules.billing.internal.model.LoyaltyDiscountTier;
import com.eduerp.modules.billing.internal.repository.LoyaltyDiscountTierRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Không phân trang: vài bậc do admin tự nhập, màn hình cần thấy hết để so các mốc. Trả cả bậc đã tắt. */
@Service
public class ListLoyaltyDiscountTiers {

    private final LoyaltyDiscountTierRepository tiers;

    ListLoyaltyDiscountTiers(LoyaltyDiscountTierRepository tiers) {
        this.tiers = tiers;
    }

    @Transactional(readOnly = true)
    public List<LoyaltyDiscountTierResponse> execute() {
        return tiers.findAllByOrderByMinSpentAmountAsc().stream().map(ListLoyaltyDiscountTiers::toResponse).toList();
    }

    /** Dùng lại ở Create/Update - một chỗ map duy nhất. */
    static LoyaltyDiscountTierResponse toResponse(LoyaltyDiscountTier tier) {
        return new LoyaltyDiscountTierResponse(tier.getId(), tier.getMinSpentAmount(), tier.getDiscountPercent(),
                tier.isActive());
    }
}
