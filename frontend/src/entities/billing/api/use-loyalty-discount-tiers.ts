import { billingApi } from "@/entities/billing/api/billing-api";
import { billingKeys } from "@/entities/billing/api/billing-keys";
import { QUERY_RETRY_COUNT, QUERY_STALE_TIME_MS } from "@/shared/constants/query-config";
import { useQuery } from "@tanstack/react-query";

/** Bậc ưu đãi chi tiêu lớn. Chỉ để admin xem và sửa: % thật trên hoá đơn do backend chốt lúc lập hoá đơn. */
export function useLoyaltyDiscountTiers() {
  return useQuery({
    queryKey: billingKeys.loyaltyTiers(),
    staleTime: QUERY_STALE_TIME_MS.list,
    retry: QUERY_RETRY_COUNT,
    queryFn: () => billingApi.listLoyaltyDiscountTiers(),
  });
}
