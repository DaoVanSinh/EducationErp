import { LOYALTY_WINDOW_MONTHS } from "@/entities/billing";
import { Can, RequirePermission } from "@/entities/permission";
import { useLoyaltyDiscountTiersPageController } from "@/modules/billing/hooks/use-loyalty-discount-tiers-page-controller";
import { LoyaltyDiscountTierDialog } from "@/modules/billing/ui/loyalty-discount-tier-dialog";
import { LoyaltyDiscountTiersTable } from "@/modules/billing/ui/loyalty-discount-tiers-table";
import { StudentLoyaltySpendingSection } from "@/modules/billing/ui/student-loyalty-spending-section";
import { ACCESS_RULE } from "@/shared/constants/permissions";
import { EmptyState } from "@/shared/ui/empty-state";
import { ErrorNotice } from "@/shared/ui/error-notice";
import { GlassButton } from "@/shared/ui/glass-button";
import { GlassPanel } from "@/shared/ui/glass-panel";
import { PageHeader } from "@/shared/ui/page-header";
import { Skeleton } from "@/shared/ui/skeleton";
import { Gem, Plus } from "lucide-react";

export function LoyaltyDiscountTiersPage() {
  const controller = useLoyaltyDiscountTiersPageController();

  return (
    <RequirePermission {...ACCESS_RULE.readInvoice}>
      <div className="flex flex-col gap-6">
        <PageHeader
          title="Ưu đãi chi tiêu lớn"
          description={`Tổng tiền học viên đã đóng thành công trong ${LOYALTY_WINDOW_MONTHS} tháng gần nhất, cộng mọi chi nhánh → % giảm cho hoá đơn ghi danh mới. Không cộng dồn với combo hay đăng ký nhóm; hoá đơn đã lập không đổi.`}
          actions={
            <Can {...ACCESS_RULE.createLoyaltyDiscountTier}>
              <GlassButton onClick={controller.openCreateDialog} icon={<Plus size={16} aria-hidden />}>
                Thêm bậc
              </GlassButton>
            </Can>
          }
        />

        {controller.tiers.isError ? <ErrorNotice error={controller.tiers.error} /> : null}
        {controller.mutationError ? <ErrorNotice error={controller.mutationError} /> : null}

        <GlassPanel className="flex flex-col gap-4">
          {controller.tiers.isPending ? <Skeleton className="h-16" /> : null}
          {controller.tiers.data ? <TiersListSection controller={controller} /> : null}
        </GlassPanel>

        <StudentLoyaltySpendingSection />

        <LoyaltyDiscountTierDialog open={controller.createDialogOpen} onClose={controller.closeCreateDialog} />
      </div>
    </RequirePermission>
  );
}

/** Tách nhánh rỗng/có dữ liệu - tránh nested ternary trong JSX (Mandate #3). */
function TiersListSection({
  controller,
}: {
  readonly controller: ReturnType<typeof useLoyaltyDiscountTiersPageController>;
}) {
  const tiers = controller.tiers.data ?? [];
  if (tiers.length === 0) {
    return (
      <EmptyState
        icon={<Gem size={28} aria-hidden />}
        title="Chưa có bậc ưu đãi nào"
        description="Chưa có bậc thì không học viên nào được giảm. Ví dụ: đã chi từ 15 triệu giảm 5%, từ 30 triệu giảm 10%."
      />
    );
  }
  return (
    <LoyaltyDiscountTiersTable
      rows={tiers}
      onToggleActive={controller.onToggleActive}
      isMutating={controller.isMutating}
    />
  );
}
