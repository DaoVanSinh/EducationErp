import { classApi, type ClassListFilter } from "@/entities/class/api/class-api";
import { classKeys } from "@/entities/class/api/class-keys";
import { QUERY_RETRY_COUNT, QUERY_STALE_TIME_MS } from "@/shared/constants/query-config";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

export interface UseClassesOptions {
  /** false = chưa gọi API (vd chưa chọn giáo viên, gọi lúc này sẽ ra danh sách mọi lớp). */
  readonly enabled?: boolean;
}

export function useClasses(page: number, size: number, filter: ClassListFilter = {}, options: UseClassesOptions = {}) {
  return useQuery({
    queryKey: classKeys.list(page, size, filter),
    staleTime: QUERY_STALE_TIME_MS.list,
    retry: QUERY_RETRY_COUNT,
    placeholderData: keepPreviousData,
    enabled: options.enabled ?? true,
    queryFn: () => classApi.listClasses(page, size, filter),
  });
}
