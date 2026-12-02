import type { MyAssessmentClass, MyAssignmentItem } from "@/entities/assessment";
import { AssessmentClassCard } from "@/modules/learning/ui/assessment-class-card";
import { ChevronDown, ChevronRight } from "lucide-react";

export interface FinishedClassesSectionProps {
  readonly classes: readonly MyAssessmentClass[];
  readonly open: boolean;
  readonly today: string;
  readonly onToggle: () => void;
  readonly onOpenAssignment: (assignment: MyAssignmentItem) => void;
}

/** Lớp đã kết thúc / đã rút: gập ở cuối trang, bấm mới mở xem lại điểm và nhận xét. Không có lớp nào thì không hiện. */
export function FinishedClassesSection({ classes, open, today, onToggle, onOpenAssignment }: FinishedClassesSectionProps) {
  if (classes.length === 0) {
    return null;
  }
  const Icon = open ? ChevronDown : ChevronRight;
  return (
    <section className="flex flex-col gap-4">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="glass flex cursor-pointer items-center gap-2 rounded-2xl px-4 py-3 text-left text-sm font-semibold text-slate-600 transition-colors hover:text-slate-900"
      >
        <Icon size={16} aria-hidden />
        Lớp đã kết thúc ({classes.length})
        <span className="font-normal text-slate-400">· xem lại điểm và nhận xét</span>
      </button>
      {open
        ? classes.map((item) => (
            <AssessmentClassCard key={item.enrollmentId} item={item} today={today} onOpenAssignment={onOpenAssignment} />
          ))
        : null}
    </section>
  );
}
