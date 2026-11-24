import { PAYROLL_STEPS, type PayrollStep } from "@/modules/payroll/model/payroll-run-steps";
import { GlassPanel } from "@/shared/ui/glass-panel";
import { Check } from "lucide-react";

export interface PayrollRunStepsProps {
  /** `null` khi kỳ lương đã xong hẳn: đã chốt và mọi phiếu đã trả. */
  readonly current: PayrollStep | null;
}

/** Thanh tiến trình Tạo → Chốt → Trả, kèm hướng dẫn của bước đang làm để người dùng biết cần làm gì tiếp. */
export function PayrollRunSteps({ current }: PayrollRunStepsProps) {
  const active = PAYROLL_STEPS.find((item) => item.step === current);
  return (
    <GlassPanel className="flex flex-col gap-3">
      <ol className="grid grid-cols-1 gap-2 sm:grid-cols-3" aria-label="Các bước của kỳ lương">
        {PAYROLL_STEPS.map((item) => (
          <StepItem key={item.step} step={item.step} title={item.title} current={current} />
        ))}
      </ol>
      <p className="text-sm text-mist-400">
        {active ? `Bước ${active.step}: ${active.hint}` : "Kỳ lương đã chốt và đã trả đủ cho mọi giáo viên."}
      </p>
    </GlassPanel>
  );
}

function StepItem({
  step,
  title,
  current,
}: {
  readonly step: PayrollStep;
  readonly title: string;
  readonly current: PayrollStep | null;
}) {
  const done = current === null || step < current;
  const isCurrent = step === current;
  return (
    <li
      aria-current={isCurrent ? "step" : undefined}
      className={`flex items-center gap-3 rounded-2xl border px-3 py-2 ${stepTone(done, isCurrent)}`}
    >
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-current text-sm font-semibold">
        {done ? <Check size={14} aria-hidden /> : step}
      </span>
      <span className="text-sm font-medium">{title}</span>
    </li>
  );
}

function stepTone(done: boolean, isCurrent: boolean): string {
  if (isCurrent) {
    return "border-sky-300 bg-sky-50 text-sky-800";
  }
  if (done) {
    return "border-emerald-200 bg-emerald-50/70 text-emerald-700";
  }
  return "border-slate-200 text-slate-500";
}
