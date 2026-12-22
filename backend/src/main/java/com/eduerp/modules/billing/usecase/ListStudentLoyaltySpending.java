package com.eduerp.modules.billing.usecase;

import com.eduerp.modules.billing.BillingConstants;
import com.eduerp.modules.billing.dto.StudentLoyaltySpendingResponse;
import com.eduerp.modules.billing.internal.access.BillingBranchGuard;
import com.eduerp.modules.billing.internal.pricing.LoyaltyDiscounts;
import com.eduerp.modules.billing.internal.pricing.LoyaltyStanding;
import com.eduerp.modules.billing.internal.repository.LoyaltyDiscountTierRepository;
import com.eduerp.modules.billing.internal.repository.PaymentRepository;
import com.eduerp.modules.students.StudentsManagement;
import com.eduerp.shared.PageResponse;
import java.util.UUID;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Bảng "học viên đã chi bao nhiêu" trên trang ưu đãi chi tiêu lớn: tổng tiền đã đóng thành công trong 12 tháng gần
 * nhất (mọi chi nhánh), % đang được giảm nếu lập hoá đơn ngay bây giờ, và còn thiếu bao nhiêu để lên bậc kế tiếp.
 * Chỉ đọc, không đổi hoá đơn nào. Admin chi nhánh chỉ thấy học viên có hoá đơn ở chi nhánh mình.
 */
@Service
public class ListStudentLoyaltySpending {

    private final PaymentRepository payments;
    private final LoyaltyDiscountTierRepository tiers;
    private final LoyaltyDiscounts loyaltyDiscounts;
    private final BillingBranchGuard branchGuard;
    private final StudentsManagement students;

    ListStudentLoyaltySpending(PaymentRepository payments, LoyaltyDiscountTierRepository tiers,
            LoyaltyDiscounts loyaltyDiscounts, BillingBranchGuard branchGuard, StudentsManagement students) {
        this.payments = payments;
        this.tiers = tiers;
        this.loyaltyDiscounts = loyaltyDiscounts;
        this.branchGuard = branchGuard;
        this.students = students;
    }

    @Transactional(readOnly = true)
    public PageResponse<StudentLoyaltySpendingResponse> execute(UUID actorAccountId, Pageable pageable,
            UUID requestedBranchId) {
        // Thứ tự đã chốt trong query (chi nhiều nhất trước): bỏ sort client gửi lên để không chèn cột lạ vào GROUP BY.
        var page = payments.sumPaidPerStudentSince(BillingConstants.PaymentStatus.SUCCESS,
                loyaltyDiscounts.windowStart(), branchGuard.listFilter(actorAccountId, requestedBranchId),
                PageRequest.of(pageable.getPageNumber(), pageable.getPageSize()));
        var activeTiers = tiers.findAllByActiveTrueOrderByMinSpentAmountAsc();
        var names = students.displayNamesOf(
                page.getContent().stream().map(PaymentRepository.StudentSpendingTotal::getStudentProfileId).toList());
        var rows = page.getContent().stream().map(total -> {
            var standing = LoyaltyStanding.of(total.getSpentAmount(), activeTiers);
            return new StudentLoyaltySpendingResponse(total.getStudentProfileId(),
                    names.get(total.getStudentProfileId()), total.getSpentAmount(),
                    standing.currentDiscountPercent(), standing.nextTierMinSpentAmount(),
                    standing.nextTierDiscountPercent(), standing.amountToNextTier());
        }).toList();
        return PageResponse.of(page, rows);
    }
}
