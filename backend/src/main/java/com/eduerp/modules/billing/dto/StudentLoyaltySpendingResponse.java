package com.eduerp.modules.billing.dto;

import java.math.BigDecimal;
import java.util.UUID;

/**
 * Một dòng của bảng "học viên đã chi bao nhiêu trong 12 tháng". Trường {@code null}: chưa được giảm
 * ({@code currentDiscountPercent}) hoặc đã ở bậc cao nhất (ba trường {@code nextTier...}/{@code amountToNextTier}).
 * Tên field là hợp đồng với Zod schema ở frontend (entities/billing).
 */
public record StudentLoyaltySpendingResponse(UUID studentProfileId, String studentName, BigDecimal spentAmount,
        BigDecimal currentDiscountPercent, BigDecimal nextTierMinSpentAmount, BigDecimal nextTierDiscountPercent,
        BigDecimal amountToNextTier) {
}
