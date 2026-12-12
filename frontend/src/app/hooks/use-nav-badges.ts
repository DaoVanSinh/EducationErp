import { useSelectedBranch } from "@/entities/branch";
import { usePermissions } from "@/entities/permission";
import { useNewConsultationCount } from "@/modules/landing/api/use-landing-overview";
import { CENTER_CONFIG_CONSULTATIONS_PATH } from "@/modules/landing/hooks/use-center-config-controller";
import { APP_ROUTE } from "@/shared/constants/app-routes";
import { ACCESS_RULE } from "@/shared/constants/permissions";

export interface NavBadge {
  readonly count: number;
  /** Bấm vào mục có badge thì đi thẳng tới chỗ cần xử lý thay vì trang mặc định. */
  readonly to: string;
  readonly label: string;
}

/** Badge đỏ trên sidebar, theo đường dẫn của mục nav. Mục không có việc mới thì không có badge. */
export function useNavBadges(): Partial<Record<string, NavBadge>> {
  const canReadConsultations = usePermissions().allows(ACCESS_RULE.readBranch);
  const { selectedBranchId } = useSelectedBranch();
  const { data: newConsultations = 0 } = useNewConsultationCount(
    selectedBranchId ?? undefined,
    canReadConsultations,
  );

  if (newConsultations === 0) return {};
  return {
    [APP_ROUTE.centerConfig]: {
      count: newConsultations,
      to: CENTER_CONFIG_CONSULTATIONS_PATH,
      label: `${newConsultations} đăng ký tư vấn mới`,
    },
  };
}
