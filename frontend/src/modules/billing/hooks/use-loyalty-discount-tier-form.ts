import { useCreateLoyaltyDiscountTier } from "@/modules/billing/api/use-loyalty-discount-tier-mutations";
import { loyaltyDiscountTierFormSchema } from "@/modules/billing/model/billing-forms";
import { useZodForm } from "@/shared/lib/use-zod-form";

/** State và submit của form thêm bậc - dialog chỉ render (Mandate #2). */
export function useLoyaltyDiscountTierForm(onDone: () => void) {
  const createTier = useCreateLoyaltyDiscountTier();

  const form = useZodForm({
    schema: loyaltyDiscountTierFormSchema,
    initialValues: { minSpentAmount: "", discountPercent: "" },
    onSubmit: async (values) => {
      await createTier.mutateAsync(values);
      form.reset();
      onDone();
    },
  });

  /** Xem trước số tiền đã nhập theo dạng "15.000.000 đ" để admin không gõ thiếu/thừa số 0. */
  const amountPreview = Number(form.values.minSpentAmount);

  return { form, amountPreview: Number.isFinite(amountPreview) && amountPreview > 0 ? amountPreview : null };
}
