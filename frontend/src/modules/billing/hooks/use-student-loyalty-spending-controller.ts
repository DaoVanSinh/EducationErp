import { useStudentLoyaltySpending } from "@/entities/billing";
import { useBranchPaging } from "@/entities/branch";
import { DEFAULT_PAGE_SIZE } from "@/shared/constants/query-config";

/**
 * State/query của bảng "học viên đã chi bao nhiêu" - ui/* chỉ render (Mandate #2). Lọc theo chi nhánh đang chọn ở
 * thanh trên: chỉ đổi học viên nào hiện ra, tổng tiền vẫn cộng mọi chi nhánh.
 */
export function useStudentLoyaltySpendingController() {
  const { branchId, page, setPage } = useBranchPaging();
  const spending = useStudentLoyaltySpending(page, DEFAULT_PAGE_SIZE, branchId);
  return { spending, setPage };
}
