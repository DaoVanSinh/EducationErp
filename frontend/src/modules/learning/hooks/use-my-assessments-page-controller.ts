import { useMyAssessments, type MyAssignmentItem } from "@/entities/assessment";
import { ENROLLMENT_STATUS } from "@/shared/api/schemas";
import { todayLocalIsoDate } from "@/shared/lib/local-date";
import { useCallback, useMemo, useState } from "react";

/**
 * Dữ liệu trang "Bài tập & luyện tập" (Mandate #2). Lớp đang học hiện đầy đủ; lớp đã kết thúc/đã rút gập lại ở cuối
 * trang, bấm mới mở, để học viên học nhiều khoá không phải cuộn qua bài tập cũ.
 */
export function useMyAssessmentsPageController() {
  const query = useMyAssessments();
  const [selectedAssignment, setSelectedAssignment] = useState<MyAssignmentItem | null>(null);
  /** null = chưa bấm: mặc định gập, trừ khi không còn lớp đang học (khi đó mở sẵn để trang không trống). */
  const [finishedChoice, setFinishedChoice] = useState<boolean | null>(null);

  const { activeClasses, finishedClasses } = useMemo(() => {
    const items = query.data ?? [];
    return {
      activeClasses: items.filter((item) => item.enrollmentStatus === ENROLLMENT_STATUS.active),
      finishedClasses: items.filter((item) => item.enrollmentStatus !== ENROLLMENT_STATUS.active),
    };
  }, [query.data]);

  /** Mốc để đánh dấu bài quá hạn chưa nộp. */
  const [today] = useState(todayLocalIsoDate);

  const finishedOpen = finishedChoice ?? activeClasses.length === 0;
  const closeAssignment = useCallback(() => setSelectedAssignment(null), []);
  const toggleFinished = () => setFinishedChoice(!finishedOpen);

  return {
    activeClasses,
    finishedClasses,
    finishedOpen,
    toggleFinished,
    today,
    selectedAssignment,
    openAssignment: setSelectedAssignment,
    closeAssignment,
    isPending: query.isPending,
    error: query.isError ? query.error : null,
    isEmpty: query.isSuccess && activeClasses.length + finishedClasses.length === 0,
  };
}
