import { billingApi } from "@/entities/billing/api/billing-api";
import { billingKeys } from "@/entities/billing/api/billing-keys";
import type { InvoiceDetail } from "@/entities/billing/model/billing-schema";
import { QUERY_RETRY_COUNT } from "@/shared/constants/query-config";
import { useQueries, type UseQueryResult } from "@tanstack/react-query";

function combineDetails(results: UseQueryResult<InvoiceDetail>[]) {
  return {
    data: results.flatMap((result) => (result.data ? [result.data] : [])),
    isPending: results.some((result) => result.isPending),
  };
}

/** Chi tiết của nhiều hoá đơn, dùng chung cache với useInvoiceDetail. */
export function useInvoiceDetails(invoiceIds: readonly string[]) {
  return useQueries({
    queries: invoiceIds.map((invoiceId) => ({
      queryKey: billingKeys.detail(invoiceId),
      retry: QUERY_RETRY_COUNT,
      queryFn: () => billingApi.getInvoice(invoiceId),
    })),
    combine: combineDetails,
  });
}
