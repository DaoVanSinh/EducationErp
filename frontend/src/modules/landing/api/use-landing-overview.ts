import { landingApi } from "@/modules/landing/api/landing-api";
import { landingKeys } from "@/modules/landing/api/landing-keys";
import type {
  ConsultationStatus,
  LandingContentConfig,
  SubmitConsultationPayload,
} from "@/modules/landing/model/landing-schema";
import { countNewConsultations } from "@/modules/landing/model/consultation-badge";
import { QUERY_POLL_INTERVAL_MS, QUERY_STALE_TIME_MS } from "@/shared/constants/query-config";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function useLandingOverview() {
  return useQuery({
    queryKey: landingKeys.overview(),
    queryFn: () => landingApi.getOverview(),
    staleTime: QUERY_STALE_TIME_MS.catalog,
  });
}

export function useSubmitConsultation() {
  return useMutation({
    mutationFn: (payload: SubmitConsultationPayload) => landingApi.submitConsultation(payload),
  });
}

export function useLandingAdminConfig() {
  return useQuery({
    queryKey: landingKeys.adminConfig(),
    queryFn: () => landingApi.getAdminConfig(),
    staleTime: QUERY_STALE_TIME_MS.catalog,
  });
}

export function useUpdateLandingConfig() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: LandingContentConfig) => landingApi.updateAdminConfig(payload),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: landingKeys.adminConfig() }),
        queryClient.invalidateQueries({ queryKey: landingKeys.overview() }),
      ]);
    },
  });
}

export function useLandingConsultations(branchId?: string) {
  return useQuery({
    queryKey: landingKeys.consultationList(branchId),
    queryFn: () => landingApi.listConsultations(branchId),
  });
}

/**
 * Số đăng ký tư vấn mới cho badge trên sidebar. Dùng chung query key với trang danh sách nên hai nơi
 * chung một bản dữ liệu; tự tải lại theo nhịp và khi người dùng quay lại tab trình duyệt.
 */
export function useNewConsultationCount(branchId: string | undefined, enabled: boolean) {
  return useQuery({
    queryKey: landingKeys.consultationList(branchId),
    queryFn: () => landingApi.listConsultations(branchId),
    enabled,
    refetchInterval: QUERY_POLL_INTERVAL_MS.newConsultations,
    refetchOnWindowFocus: true,
    select: countNewConsultations,
  });
}

export function useUpdateConsultationStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (args: { id: string; status: ConsultationStatus }) =>
      landingApi.updateConsultationStatus(args.id, args.status),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: landingKeys.consultations() });
    },
  });
}
