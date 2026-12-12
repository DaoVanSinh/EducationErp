import { billingApi } from "@/entities/billing/api/billing-api";
import { billingKeys } from "@/entities/billing/api/billing-keys";
import { QUERY_RETRY_COUNT, QUERY_STALE_TIME_MS } from "@/shared/constants/query-config";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

/** Bảng "học viên đã chi bao nhiêu" trên trang ưu đãi chi tiêu lớn. Chỉ để xem: % thật do backend chốt lúc lập hoá đơn. */
export function useStudentLoyaltySpending(page: number, size: number, branchId?: string) {
  return useQuery({
    queryKey: billingKeys.loyaltySpendingList(page, size, branchId),
    staleTime: QUERY_STALE_TIME_MS.list,
    retry: QUERY_RETRY_COUNT,
    placeholderData: keepPreviousData,
    queryFn: () => billingApi.listStudentLoyaltySpending(page, size, branchId),
  });
}
