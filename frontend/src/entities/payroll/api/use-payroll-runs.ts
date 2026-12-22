import { payrollRunApi } from "@/entities/payroll/api/payroll-api";
import { payrollKeys } from "@/entities/payroll/api/payroll-keys";
import { QUERY_RETRY_COUNT, QUERY_STALE_TIME_MS } from "@/shared/constants/query-config";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

/** `enabled: false` khi người xem không có quyền đọc lương - khỏi gọi một API chắc chắn trả 403. */
export function usePayrollRuns(page: number, size: number, options: { readonly enabled?: boolean } = {}) {
  return useQuery({
    queryKey: payrollKeys.runs.list(page, size),
    staleTime: QUERY_STALE_TIME_MS.list,
    retry: QUERY_RETRY_COUNT,
    placeholderData: keepPreviousData,
    queryFn: () => payrollRunApi.listPayrollRuns(page, size),
    enabled: options.enabled ?? true,
  });
}
