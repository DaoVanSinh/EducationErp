import type { TeacherClash } from "@/modules/courses/model/teacher-clash";

export interface TeacherClashNoticeProps {
  readonly clashes: readonly TeacherClash[];
}

/** Báo trùng giờ ngay dưới lịch học. Không có chỗ trùng thì không hiện gì. */
export function TeacherClashNotice({ clashes }: TeacherClashNoticeProps) {
  if (clashes.length === 0) {
    return null;
  }
  return (
    <div role="alert" className="rounded-2xl border border-rose-200/90 bg-rose-50 p-3 text-xs text-rose-600">
      <p className="font-semibold">Giáo viên đã có lớp khác trùng giờ:</p>
      <ul className="mt-1 list-disc pl-4">
        {clashes.map((clash) => (
          <li key={`${clash.classCode}-${clash.wanted}-${clash.existing}`}>
            {clash.wanted} trùng lớp {clash.classCode} ({clash.existing})
          </li>
        ))}
      </ul>
    </div>
  );
}
