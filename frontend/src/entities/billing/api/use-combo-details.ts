import { billingApi } from "@/entities/billing/api/billing-api";
import { billingKeys } from "@/entities/billing/api/billing-keys";
import type { ComboDetail } from "@/entities/billing/model/billing-schema";
import { QUERY_RETRY_COUNT } from "@/shared/constants/query-config";
import { useQueries, type UseQueryResult } from "@tanstack/react-query";

function combineDetails(results: UseQueryResult<ComboDetail>[]) {
  return {
    data: results.flatMap((result) => (result.data ? [result.data] : [])),
    isPending: results.some((result) => result.isPending),
  };
}

/** Chi tiết của nhiều combo, dùng chung cache với useComboDetail. */
export function useComboDetails(comboIds: readonly string[]) {
  return useQueries({
    queries: comboIds.map((comboId) => ({
      queryKey: billingKeys.comboDetail(comboId),
      retry: QUERY_RETRY_COUNT,
      queryFn: () => billingApi.getCombo(comboId),
    })),
    combine: combineDetails,
  });
}
