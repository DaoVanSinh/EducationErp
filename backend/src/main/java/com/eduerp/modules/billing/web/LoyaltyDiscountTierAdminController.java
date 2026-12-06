package com.eduerp.modules.billing.web;

import com.eduerp.modules.access.AccessConstants;
import com.eduerp.modules.billing.dto.CreateLoyaltyDiscountTierRequest;
import com.eduerp.modules.billing.dto.LoyaltyDiscountTierResponse;
import com.eduerp.modules.billing.dto.UpdateLoyaltyDiscountTierRequest;
import com.eduerp.modules.billing.usecase.CreateLoyaltyDiscountTier;
import com.eduerp.modules.billing.usecase.ListLoyaltyDiscountTiers;
import com.eduerp.modules.billing.usecase.UpdateLoyaltyDiscountTier;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Cấu hình bậc ưu đãi chi tiêu lớn - mirror {@code ComboDiscountTierAdminController}. Thêm/sửa cần quyền INVOICE ở
 * phạm vi ORGANIZATION, nên chỉ admin gốc làm được; admin chi nhánh chỉ xem.
 */
@RestController
@RequestMapping("/api/billing/loyalty-discount-tiers")
class LoyaltyDiscountTierAdminController {

    private final ListLoyaltyDiscountTiers listLoyaltyDiscountTiers;
    private final CreateLoyaltyDiscountTier createLoyaltyDiscountTier;
    private final UpdateLoyaltyDiscountTier updateLoyaltyDiscountTier;

    LoyaltyDiscountTierAdminController(ListLoyaltyDiscountTiers listLoyaltyDiscountTiers,
            CreateLoyaltyDiscountTier createLoyaltyDiscountTier,
            UpdateLoyaltyDiscountTier updateLoyaltyDiscountTier) {
        this.listLoyaltyDiscountTiers = listLoyaltyDiscountTiers;
        this.createLoyaltyDiscountTier = createLoyaltyDiscountTier;
        this.updateLoyaltyDiscountTier = updateLoyaltyDiscountTier;
    }

    @GetMapping
    @PreAuthorize(AccessConstants.AccessRules.READ_INVOICE)
    List<LoyaltyDiscountTierResponse> list() {
        return listLoyaltyDiscountTiers.execute();
    }

    @PostMapping
    @PreAuthorize(AccessConstants.AccessRules.CREATE_LOYALTY_DISCOUNT_TIER)
    LoyaltyDiscountTierResponse create(@Valid @RequestBody CreateLoyaltyDiscountTierRequest request) {
        return createLoyaltyDiscountTier.execute(request);
    }

    @PatchMapping("/{tierId}")
    @PreAuthorize(AccessConstants.AccessRules.UPDATE_LOYALTY_DISCOUNT_TIER)
    LoyaltyDiscountTierResponse update(@PathVariable UUID tierId,
            @Valid @RequestBody UpdateLoyaltyDiscountTierRequest request) {
        return updateLoyaltyDiscountTier.execute(tierId, request);
    }
}
