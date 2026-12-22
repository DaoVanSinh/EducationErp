import { LOYALTY_WINDOW_MONTHS } from "@/entities/billing";
import { useStudentLoyaltySpendingController } from "@/modules/billing/hooks/use-student-loyalty-spending-controller";
import { StudentLoyaltySpendingTable } from "@/modules/billing/ui/student-loyalty-spending-table";
import { EmptyState } from "@/shared/ui/empty-state";
import { ErrorNotice } from "@/shared/ui/error-notice";
import { GlassPanel } from "@/shared/ui/glass-panel";
import { Pagination } from "@/shared/ui/pagination";
import { Skeleton } from "@/shared/ui/skeleton";
import { Wallet } from "lucide-react";

/** Khối "học viên đã chi bao nhiêu" bên dưới bảng bậc ưu đãi - thay cho việc mở DBeaver để tự cộng tiền. */
export function StudentLoyaltySpendingSection() {
  const { spending, setPage } = useStudentLoyaltySpendingController();

  return (
    <GlassPanel className="flex flex-col gap-4">
      <div>
        <h2 className="text-base font-semibold text-mist-100">Học viên đã chi bao nhiêu</h2>
        <p className="text-sm text-slate-500">
          Tiền đóng thành công trong {LOYALTY_WINDOW_MONTHS} tháng gần nhất, cộng mọi chi nhánh, chi nhiều nhất lên
          đầu. "Mức giảm hiện tại" là mức sẽ áp cho hoá đơn ghi danh mới nếu lập ngay bây giờ.
        </p>
      </div>
      {spending.isError ? <ErrorNotice error={spending.error} /> : null}
      {spending.isPending ? <Skeleton className="h-16" /> : null}
      {spending.data ? (
        <SpendingList data={spending.data} onPageChange={setPage} />
      ) : null}
    </GlassPanel>
  );
}

interface SpendingListProps {
  readonly data: NonNullable<ReturnType<typeof useStudentLoyaltySpendingController>["spending"]["data"]>;
  readonly onPageChange: (page: number) => void;
}

/** Tách nhánh rỗng/có dữ liệu - tránh nested ternary trong JSX (Mandate #3). */
function SpendingList({ data, onPageChange }: SpendingListProps) {
  if (data.items.length === 0) {
    return (
      <EmptyState
        icon={<Wallet size={28} aria-hidden />}
        title="Chưa học viên nào đóng tiền"
        description={`Trong ${LOYALTY_WINDOW_MONTHS} tháng gần nhất chưa có khoản đóng học phí thành công nào.`}
      />
    );
  }
  return (
    <>
      <StudentLoyaltySpendingTable rows={data.items} />
      <Pagination
        page={data.page}
        totalPages={data.totalPages}
        totalItems={data.totalItems}
        onPageChange={onPageChange}
        itemLabel="học viên"
      />
    </>
  );
}
