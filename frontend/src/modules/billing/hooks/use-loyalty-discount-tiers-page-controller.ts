import { useLoyaltyDiscountTiers, type LoyaltyDiscountTier } from "@/entities/billing";
import { useUpdateLoyaltyDiscountTier } from "@/modules/billing/api/use-loyalty-discount-tier-mutations";
import { useCallback, useState } from "react";

/** Toàn bộ state/query/mutation của trang ưu đãi chi tiêu lớn - ui/* chỉ render (Mandate #2). */
export function useLoyaltyDiscountTiersPageController() {
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const tiers = useLoyaltyDiscountTiers();
  const updateTier = useUpdateLoyaltyDiscountTier();

  const openCreateDialog = useCallback(() => setCreateDialogOpen(true), []);
  const closeCreateDialog = useCallback(() => setCreateDialogOpen(false), []);

  /** "Xoá" một bậc là tắt active - không có endpoint DELETE. */
  const onToggleActive = useCallback(
    (tier: LoyaltyDiscountTier) => {
      void updateTier.mutateAsync({
        tierId: tier.id,
        payload: { discountPercent: tier.discountPercent, active: !tier.active },
      });
    },
    [updateTier],
  );

  return {
    tiers,
    createDialogOpen,
    openCreateDialog,
    closeCreateDialog,
    onToggleActive,
    isMutating: updateTier.isPending,
    mutationError: updateTier.error,
  };
}
