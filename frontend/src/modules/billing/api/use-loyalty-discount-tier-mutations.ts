import {
  billingApi,
  billingKeys,
  type CreateLoyaltyDiscountTierPayload,
  type UpdateLoyaltyDiscountTierPayload,
} from "@/entities/billing";
import { useMutation, useQueryClient } from "@tanstack/react-query";

/**
 * Đổi bậc không làm đổi hoá đơn đã lập (% được chép vào hoá đơn), nên chỉ dọn cache danh sách bậc và bảng chi tiêu của
 * học viên (cột "đang được giảm" và "còn thiếu" tính theo bậc).
 */
function useLoyaltyTiersInvalidation(): () => Promise<void> {
  const queryClient = useQueryClient();
  return async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: billingKeys.loyaltyTiers() }),
      queryClient.invalidateQueries({ queryKey: billingKeys.loyaltySpendingLists() }),
    ]);
  };
}

export function useCreateLoyaltyDiscountTier() {
  const invalidate = useLoyaltyTiersInvalidation();
  return useMutation({
    mutationFn: (payload: CreateLoyaltyDiscountTierPayload) => billingApi.createLoyaltyDiscountTier(payload),
    onSuccess: invalidate,
  });
}

export function useUpdateLoyaltyDiscountTier() {
  const invalidate = useLoyaltyTiersInvalidation();
  return useMutation({
    mutationFn: ({ tierId, payload }: { tierId: string; payload: UpdateLoyaltyDiscountTierPayload }) =>
      billingApi.updateLoyaltyDiscountTier(tierId, payload),
    onSuccess: invalidate,
  });
}
