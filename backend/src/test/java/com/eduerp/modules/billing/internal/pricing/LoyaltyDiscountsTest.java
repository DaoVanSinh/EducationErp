package com.eduerp.modules.billing.internal.pricing;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import com.eduerp.modules.billing.BillingConstants;
import com.eduerp.modules.billing.internal.model.LoyaltyDiscountTier;
import com.eduerp.modules.billing.internal.repository.LoyaltyDiscountTierRepository;
import com.eduerp.modules.billing.internal.repository.PaymentRepository;
import java.math.BigDecimal;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneId;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.Test;

class LoyaltyDiscountsTest {

    private static final Instant NOW = Instant.parse("2026-12-06T03:00:00Z");

    private final PaymentRepository payments = mock(PaymentRepository.class);
    private final LoyaltyDiscountTierRepository tiers = mock(LoyaltyDiscountTierRepository.class);
    private final LoyaltyDiscounts loyalty = new LoyaltyDiscounts(payments, tiers,
            Clock.fixed(NOW, ZoneId.of(BillingConstants.Schedules.CENTER_ZONE_ID)));
    private final UUID studentId = UUID.randomUUID();

    @Test
    void sumsOnlySuccessfulPaymentsOfTheLastTwelveMonths() {
        when(payments.sumPaidByStudentSince(studentId, BillingConstants.PaymentStatus.SUCCESS,
                Instant.parse("2025-12-06T03:00:00Z"))).thenReturn(new BigDecimal("16000000"));

        assertThat(loyalty.spentInWindow(studentId)).isEqualByComparingTo("16000000");
    }

    @Test
    void returnsThePercentOfTheHighestTierReached() {
        when(payments.sumPaidByStudentSince(any(), any(), any())).thenReturn(new BigDecimal("16000000"));
        when(tiers.findFirstByActiveTrueAndMinSpentAmountLessThanEqualOrderByMinSpentAmountDesc(
                new BigDecimal("16000000")))
                .thenReturn(Optional.of(new LoyaltyDiscountTier(new BigDecimal("15000000"), new BigDecimal("5"))));

        assertThat(loyalty.percentFor(studentId)).contains(new BigDecimal("5.00"));
    }

    @Test
    void returnsNothingBelowTheFirstTier() {
        when(payments.sumPaidByStudentSince(any(), any(), any())).thenReturn(new BigDecimal("14999999"));

        assertThat(loyalty.percentFor(studentId)).isEmpty();
    }

    /** Bậc 0% không phải ưu đãi: không được in "Ưu đãi 0%" lên hoá đơn. */
    @Test
    void ignoresAZeroPercentTier() {
        when(payments.sumPaidByStudentSince(any(), any(), any())).thenReturn(new BigDecimal("20000000"));
        when(tiers.findFirstByActiveTrueAndMinSpentAmountLessThanEqualOrderByMinSpentAmountDesc(any()))
                .thenReturn(Optional.of(new LoyaltyDiscountTier(new BigDecimal("15000000"), BigDecimal.ZERO)));

        assertThat(loyalty.percentFor(studentId)).isEmpty();
    }
}
