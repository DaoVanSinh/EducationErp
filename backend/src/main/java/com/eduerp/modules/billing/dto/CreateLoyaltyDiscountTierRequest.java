package com.eduerp.modules.billing.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

/** Mốc là số đồng nguyên, lớn hơn 0 và vừa cột NUMERIC(14,0). */
public record CreateLoyaltyDiscountTierRequest(
        @NotNull @DecimalMin("1") @Digits(integer = 14, fraction = 0) BigDecimal minSpentAmount,
        @NotNull @DecimalMin("0.00") @DecimalMax("100.00") BigDecimal discountPercent) {
}
