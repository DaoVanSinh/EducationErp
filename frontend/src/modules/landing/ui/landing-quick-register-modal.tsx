import type { QuickRegister } from "@/modules/landing/hooks/use-quick-register";
import type { ConsultSummary } from "@/modules/landing/model/consult-summary";
import type { LandingBranch } from "@/modules/landing/model/landing-schema";
import { AnimatePresence, m } from "framer-motion";
import { PhoneCall, Send, X } from "lucide-react";

interface LandingQuickRegisterModalProps {
  readonly register: QuickRegister;
  readonly branches: readonly LandingBranch[];
  readonly hotlineDisplay: string;
}

const INPUT_CLASS =
  "w-full rounded-xl border border-[#fed7aa] bg-[#fffaf5] px-4 py-3 text-[14px] font-medium text-[#1e293b] focus:border-[#ff8c42] focus:bg-white focus:outline-none";
const LABEL_CLASS = "mb-1.5 block text-[12.5px] font-bold text-[#475569]";
const ERROR_CLASS = "mt-1 text-[12px] font-semibold text-[#f04452]";

/** Đăng ký nhanh tại chỗ: xem lại gói đã chọn, điền họ tên và số điện thoại là xong. */
export function LandingQuickRegisterModal({ register, branches, hotlineDisplay }: LandingQuickRegisterModalProps) {
  return (
    <AnimatePresence>
      {register.isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#431407]/25 p-4 backdrop-blur-sm"
          onClick={register.onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="quick-register-title"
        >
          <m.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 16 }}
            transition={{ duration: 0.22 }}
            onClick={(event) => event.stopPropagation()}
            className="relative max-h-[92vh] w-full max-w-[480px] overflow-y-auto rounded-[28px] border border-[#fed7aa] bg-white p-6 shadow-[0_24px_64px_rgba(255,140,66,0.22)] sm:p-7"
          >
            <button
              type="button"
              onClick={register.onClose}
              aria-label="Đóng"
              className="absolute top-4 right-4 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[#fff7ed] text-[#475569] hover:bg-[#ffedd5]"
            >
              <X className="h-4 w-4" />
            </button>
            <h3 id="quick-register-title" className="pr-10 text-[20px] font-black text-[#1e293b]">
              Đăng ký giữ chỗ
            </h3>
            {register.summary ? <SummaryCard summary={register.summary} /> : null}
            <QuickRegisterForm register={register} branches={branches} />
            {hotlineDisplay ? (
              <p className="mt-4 flex items-center justify-center gap-1.5 text-[12.5px] text-[#64748b]">
                <PhoneCall className="h-3.5 w-3.5 text-[#ea580c]" aria-hidden />
                Muốn nói chuyện ngay? Gọi <strong className="text-[#ea580c]">{hotlineDisplay}</strong>
              </p>
            ) : null}
          </m.div>
        </div>
      )}
    </AnimatePresence>
  );
}

function SummaryCard({ summary }: { readonly summary: ConsultSummary }) {
  return (
    <div className="mt-4 rounded-2xl border border-[#fed7aa] bg-[#fff7ed] p-4">
      <p className="text-[14px] font-extrabold text-[#9a3412]">{summary.title}</p>
      <dl className="mt-2 space-y-1.5 text-[13px]">
        {summary.lines.map((line) => (
          <div key={line.label} className="flex justify-between gap-3">
            <dt className="shrink-0 text-[#64748b]">{line.label}</dt>
            <dd className="text-right font-semibold text-[#1e293b]">{line.value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 border-t border-[#fed7aa] pt-3 text-[12.5px] leading-relaxed text-[#9a3412]">{summary.nextStep}</p>
    </div>
  );
}

function QuickRegisterForm({
  register,
  branches,
}: {
  readonly register: QuickRegister;
  readonly branches: readonly LandingBranch[];
}) {
  return (
    <form onSubmit={register.onSubmit} className="mt-5 space-y-3.5" noValidate>
      <div>
        <label htmlFor="quick-fullName" className={LABEL_CLASS}>Họ và tên *</label>
        <input id="quick-fullName" name="fullName" type="text" autoComplete="name" value={register.values.fullName} onChange={register.onChange} placeholder="Nguyễn Văn A" className={INPUT_CLASS} />
        {register.errors.fullName ? <p className={ERROR_CLASS}>{register.errors.fullName}</p> : null}
      </div>
      <div>
        <label htmlFor="quick-phone" className={LABEL_CLASS}>Số điện thoại / Zalo *</label>
        <input id="quick-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" value={register.values.phone} onChange={register.onChange} placeholder="0901 234 567" className={INPUT_CLASS} />
        {register.errors.phone ? <p className={ERROR_CLASS}>{register.errors.phone}</p> : null}
      </div>
      <div>
        <label htmlFor="quick-branch" className={LABEL_CLASS}>Cơ sở gần bạn (không bắt buộc)</label>
        <select id="quick-branch" name="branchId" value={register.values.branchId} onChange={register.onChange} className={INPUT_CLASS}>
          <option value="">Để tư vấn viên gợi ý</option>
          {branches.map((branch) => (
            <option key={branch.id} value={branch.id}>{branch.name}</option>
          ))}
        </select>
      </div>
      {register.errors.submit ? (
        <p className="rounded-xl bg-[#fff0f3] px-4 py-2.5 text-[12.5px] font-semibold text-[#f04452]">{register.errors.submit}</p>
      ) : null}
      <button
        type="submit"
        disabled={register.isSubmitting}
        className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#ff8c42] to-[#ff5e62] px-6 py-3.5 text-[14.5px] font-bold text-white shadow-[0_10px_28px_rgba(255,140,66,0.32)] hover:opacity-95 disabled:opacity-60"
      >
        <Send className="h-4 w-4" aria-hidden />
        {register.isSubmitting ? "Đang gửi..." : "Gửi đăng ký"}
      </button>
    </form>
  );
}
