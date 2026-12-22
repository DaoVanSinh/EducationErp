import { LOYALTY_WINDOW_MONTHS } from "@/entities/billing";
import { useLoyaltyDiscountTierForm } from "@/modules/billing/hooks/use-loyalty-discount-tier-form";
import { formatter } from "@/shared/lib/format";
import { ErrorNotice } from "@/shared/ui/error-notice";
import { FormField } from "@/shared/ui/form-field";
import { GlassButton } from "@/shared/ui/glass-button";
import { GlassInput } from "@/shared/ui/glass-input";
import { GlassModal } from "@/shared/ui/glass-modal";

export interface LoyaltyDiscountTierDialogProps {
  readonly open: boolean;
  readonly onClose: () => void;
}

export function LoyaltyDiscountTierDialog({ open, onClose }: LoyaltyDiscountTierDialogProps) {
  const { form, amountPreview } = useLoyaltyDiscountTierForm(onClose);
  const amountHint = amountPreview === null ? "Ví dụ 15000000 là 15 triệu đồng." : `= ${formatter.money(amountPreview)}`;

  return (
    <GlassModal
      open={open}
      onClose={onClose}
      title="Thêm bậc ưu đãi chi tiêu lớn"
      description={`Học viên đã đóng đủ mốc này trong ${LOYALTY_WINDOW_MONTHS} tháng gần nhất (mọi chi nhánh) thì hoá đơn ghi danh mới được giảm. Mỗi mốc chỉ có một bậc.`}
    >
      <form id="loyalty-tier-form" onSubmit={form.handleSubmit} className="flex flex-col gap-4" noValidate>
        {form.submitError ? <ErrorNotice error={form.submitError} /> : null}

        <FormField
          label="Đã chi từ (đồng)"
          htmlFor="loyalty-min-spent"
          hint={amountHint}
          error={form.fieldErrors.minSpentAmount}
        >
          <GlassInput
            id="loyalty-min-spent"
            type="number"
            min={1}
            step={1000000}
            autoFocus
            value={form.values.minSpentAmount}
            invalid={form.fieldErrors.minSpentAmount !== undefined}
            onChange={(event) => form.setValue("minSpentAmount", event.target.value)}
          />
        </FormField>

        <FormField label="% giảm" htmlFor="loyalty-discount-percent" error={form.fieldErrors.discountPercent}>
          <GlassInput
            id="loyalty-discount-percent"
            type="number"
            min={0}
            max={100}
            step={0.5}
            value={form.values.discountPercent}
            invalid={form.fieldErrors.discountPercent !== undefined}
            onChange={(event) => form.setValue("discountPercent", event.target.value)}
          />
        </FormField>
      </form>

      <footer className="flex justify-end gap-2">
        <GlassButton variant="ghost" onClick={onClose}>
          Huỷ
        </GlassButton>
        <GlassButton type="submit" form="loyalty-tier-form" loading={form.isSubmitting}>
          Thêm bậc
        </GlassButton>
      </footer>
    </GlassModal>
  );
}
