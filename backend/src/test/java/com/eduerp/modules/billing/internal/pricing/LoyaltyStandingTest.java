package com.eduerp.modules.billing.internal.pricing;

import static org.assertj.core.api.Assertions.assertThat;

import com.eduerp.modules.billing.internal.model.LoyaltyDiscountTier;
import java.math.BigDecimal;
import java.util.List;
import org.junit.jupiter.api.Test;

/** Bậc 15tr → 5%, 30tr → 10% như ví dụ thầy giao. */
class LoyaltyStandingTest {

    private static final List<LoyaltyDiscountTier> TIERS = List.of(
            new LoyaltyDiscountTier(new BigDecimal("15000000"), new BigDecimal("5")),
            new LoyaltyDiscountTier(new BigDecimal("30000000"), new BigDecimal("10")));

    @Test
    void belowTheFirstTierHasNoDiscountAndShowsWhatIsMissing() {
        var standing = LoyaltyStanding.of(new BigDecimal("12500000"), TIERS);

        assertThat(standing.currentDiscountPercent()).isNull();
        assertThat(standing.nextTierMinSpentAmount()).isEqualByComparingTo("15000000");
        assertThat(standing.nextTierDiscountPercent()).isEqualByComparingTo("5");
        assertThat(standing.amountToNextTier()).isEqualByComparingTo("2500000");
    }

    @Test
    void exactlyOnAThresholdReachesIt() {
        var standing = LoyaltyStanding.of(new BigDecimal("15000000"), TIERS);

        assertThat(standing.currentDiscountPercent()).isEqualByComparingTo("5");
        assertThat(standing.amountToNextTier()).isEqualByComparingTo("15000000");
    }

    @Test
    void theTopTierHasNoNextTier() {
        var standing = LoyaltyStanding.of(new BigDecimal("30550000"), TIERS);

        assertThat(standing.currentDiscountPercent()).isEqualByComparingTo("10");
        assertThat(standing.nextTierMinSpentAmount()).isNull();
        assertThat(standing.nextTierDiscountPercent()).isNull();
        assertThat(standing.amountToNextTier()).isNull();
    }

    @Test
    void aZeroPercentTierCountsAsNoDiscount() {
        var tiers = List.of(new LoyaltyDiscountTier(new BigDecimal("1000000"), BigDecimal.ZERO));

        assertThat(LoyaltyStanding.of(new BigDecimal("2000000"), tiers).currentDiscountPercent()).isNull();
    }

    @Test
    void noTiersMeansNothingToReach() {
        var standing = LoyaltyStanding.of(new BigDecimal("50000000"), List.of());

        assertThat(standing.currentDiscountPercent()).isNull();
        assertThat(standing.amountToNextTier()).isNull();
    }
}
