package com.eduerp.modules.billing.usecase;

import com.eduerp.modules.billing.LoyaltyDiscountTierAlreadyExistsException;
import com.eduerp.modules.billing.dto.CreateLoyaltyDiscountTierRequest;
import com.eduerp.modules.billing.dto.LoyaltyDiscountTierResponse;
import com.eduerp.modules.billing.internal.model.LoyaltyDiscountTier;
import com.eduerp.modules.billing.internal.repository.LoyaltyDiscountTierRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Mốc trùng do UNIQUE {@code min_spent_amount} (V43) chặn, không đọc trước rồi ghi - hai admin cùng bấm vẫn an toàn. */
@Service
public class CreateLoyaltyDiscountTier {

    private final LoyaltyDiscountTierRepository tiers;

    CreateLoyaltyDiscountTier(LoyaltyDiscountTierRepository tiers) {
        this.tiers = tiers;
    }

    @Transactional
    public LoyaltyDiscountTierResponse execute(CreateLoyaltyDiscountTierRequest request) {
        try {
            return ListLoyaltyDiscountTiers.toResponse(tiers.saveAndFlush(
                    new LoyaltyDiscountTier(request.minSpentAmount(), request.discountPercent())));
        } catch (DataIntegrityViolationException duplicateThreshold) {
            throw new LoyaltyDiscountTierAlreadyExistsException(request.minSpentAmount());
        }
    }
}
