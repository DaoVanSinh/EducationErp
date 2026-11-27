import { usePermissions } from "@/entities/permission";
import { useTeacher } from "@/entities/teacher";
import { TEACHER_DETAIL_PAY_TAB, TEACHER_DETAIL_TAB_PARAM } from "@/shared/constants/app-routes";
import { ACCESS_RULE } from "@/shared/constants/permissions";
import { useCallback, useState } from "react";
import { useSearchParams } from "react-router-dom";

export type TeacherDetailTab = "profile" | "classes" | typeof TEACHER_DETAIL_PAY_TAB;

const DEFAULT_TAB: TeacherDetailTab = "profile";
const KNOWN_TABS: readonly TeacherDetailTab[] = [DEFAULT_TAB, "classes", TEACHER_DETAIL_PAY_TAB];

/** Tab mở sẵn từ `?tab=` trên URL; giá trị lạ thì về tab Hồ sơ. */
function tabFromUrl(raw: string | null): TeacherDetailTab {
  return KNOWN_TABS.find((tab) => tab === raw) ?? DEFAULT_TAB;
}

/** Toàn bộ state của trang chi tiết giáo viên - ui/* chỉ render (Mandate #2). Lớp đang dạy và lương fetch ngay
 * trong component tab của chúng (chỉ mount sau khi `teacher.data` đã có). Tab Lương chỉ hiện với người có quyền
 * xem lương: quyền đọc giáo viên không kéo theo quyền xem mức lương. */
export function useTeacherDetailController(profileId: string) {
  const permissions = usePermissions();
  const [searchParams] = useSearchParams();
  const [requestedTab, setActiveTab] = useState<TeacherDetailTab>(() =>
    tabFromUrl(searchParams.get(TEACHER_DETAIL_TAB_PARAM)),
  );
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [leaveDialogOpen, setLeaveDialogOpen] = useState(false);
  const teacher = useTeacher(profileId);
  const canReadPay = permissions.allows(ACCESS_RULE.readPayroll);

  const openEdit = useCallback(() => setEditDialogOpen(true), []);
  const closeEdit = useCallback(() => setEditDialogOpen(false), []);
  const openLeave = useCallback(() => setLeaveDialogOpen(true), []);
  const closeLeave = useCallback(() => setLeaveDialogOpen(false), []);
  const isTabVisible = useCallback(
    (tab: TeacherDetailTab) => tab !== TEACHER_DETAIL_PAY_TAB || canReadPay,
    [canReadPay],
  );
  // Không có quyền xem lương mà URL đòi tab Lương thì hiện tab Hồ sơ, không lộ khung lương.
  const activeTab = isTabVisible(requestedTab) ? requestedTab : DEFAULT_TAB;

  return {
    teacher,
    activeTab,
    setActiveTab,
    editDialogOpen,
    openEdit,
    closeEdit,
    leaveDialogOpen,
    openLeave,
    closeLeave,
    isTabVisible,
  };
}
