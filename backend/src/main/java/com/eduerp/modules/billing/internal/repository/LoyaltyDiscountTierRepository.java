package com.eduerp.modules.billing.internal.repository;

import com.eduerp.modules.billing.internal.model.LoyaltyDiscountTier;
import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface LoyaltyDiscountTierRepository extends JpaRepository<LoyaltyDiscountTier, UUID> {

    /** Màn hình cấu hình: mốc tăng dần, gồm cả bậc đã tắt để admin bật lại được. */
    List<LoyaltyDiscountTier> findAllByOrderByMinSpentAmountAsc();

    /** Bảng chi tiêu của học viên: chỉ bậc đang bật mới quyết định % giảm, mốc tăng dần. */
    List<LoyaltyDiscountTier> findAllByActiveTrueOrderByMinSpentAmountAsc();

    /**
     * Bậc áp dụng = mốc lớn nhất còn {@code active} mà không vượt số tiền đã chi. Ví dụ bậc 15tr và 30tr, chi 29,9tr
     * thì lấy bậc 15tr. Để DB chọn như {@code ComboDiscountTierRepository}: quy tắc chọn nằm đúng một chỗ.
     */
    Optional<LoyaltyDiscountTier> findFirstByActiveTrueAndMinSpentAmountLessThanEqualOrderByMinSpentAmountDesc(
            BigDecimal spentAmount);
}
