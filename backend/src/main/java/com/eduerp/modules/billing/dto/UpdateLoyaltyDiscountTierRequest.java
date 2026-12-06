package com.eduerp.modules.billing.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

/** Không có {@code minSpentAmount}: đổi mốc là tạo bậc khác. Tắt {@code active} là cách "xoá" một bậc. */
public record UpdateLoyaltyDiscountTierRequest(
        @NotNull @DecimalMin("0.00") @DecimalMax("100.00") BigDecimal discountPercent, boolean active) {
}
