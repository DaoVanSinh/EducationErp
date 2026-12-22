package com.eduerp.modules.billing.internal.model;

import com.eduerp.modules.billing.internal.rules.BillingRules;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.util.UUID;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.UuidGenerator;

/**
 * Một bậc ưu đãi chi tiêu lớn: "đã đóng từ {@code minSpentAmount} đồng trong 12 tháng gần nhất thì giảm
 * {@code discountPercent}%". Cấu hình toàn hệ thống, mirror {@link ComboDiscountTier}: không xoá, chỉ tắt {@code active}.
 */
@Entity
@Table(name = "loyalty_discount_tiers")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class LoyaltyDiscountTier {

    @Id
    @GeneratedValue
    @UuidGenerator
    private UUID id;

    @Column(name = "min_spent_amount", nullable = false, unique = true, updatable = false)
    private BigDecimal minSpentAmount;

    @Column(name = "discount_percent", nullable = false)
    private BigDecimal discountPercent;

    @Column(nullable = false)
    private boolean active = true;

    public LoyaltyDiscountTier(BigDecimal minSpentAmount, BigDecimal discountPercent) {
        this.minSpentAmount = BillingRules.money(minSpentAmount);
        this.discountPercent = BillingRules.percent(discountPercent);
        this.active = true;
    }

    /** {@code minSpentAmount} không sửa được: đổi mốc là tạo một bậc khác. */
    public void update(BigDecimal discountPercent, boolean active) {
        this.discountPercent = BillingRules.percent(discountPercent);
        this.active = active;
    }
}
