import { useSubmitConsultation } from "@/modules/landing/api/use-landing-overview";
import type { ConsultPrefill } from "@/modules/landing/hooks/use-consultation-form";
import { contactErrors, hasContactErrors, type ContactErrors } from "@/modules/landing/model/consultation-rules";
import { useState, type ChangeEvent, type FormEvent } from "react";

export interface QuickRegisterErrors extends ContactErrors {
  readonly submit?: string;
}

export interface QuickRegisterValues {
  readonly fullName: string;
  readonly phone: string;
  readonly branchId: string;
}

const EMPTY_VALUES: QuickRegisterValues = { fullName: "", phone: "", branchId: "" };

/**
 * Popup đăng ký nhanh ngay tại nơi khách bấm: gói đã chọn hiện sẵn, khách chỉ điền họ tên và số điện thoại (cơ sở tuỳ
 * chọn). Gửi đi như một yêu cầu tư vấn bình thường, ghi chú mang theo gói để tư vấn viên biết khách hỏi gì.
 */
export function useQuickRegister() {
  const submitMutation = useSubmitConsultation();
  const [request, setRequest] = useState<ConsultPrefill | null>(null);
  const [values, setValues] = useState<QuickRegisterValues>(EMPTY_VALUES);
  const [errors, setErrors] = useState<QuickRegisterErrors>({});
  const [isSuccessOpen, setIsSuccessOpen] = useState(false);

  const onOpen = (prefill: ConsultPrefill) => {
    setRequest(prefill);
    setValues((prev) => ({ ...prev, branchId: prefill.branchId ?? prev.branchId }));
    setErrors({});
  };

  const onClose = () => setRequest(null);

  const onChange = (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined, submit: undefined }));
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validation = contactErrors(values.fullName, values.phone);
    if (hasContactErrors(validation) || request === null) {
      setErrors(validation);
      return;
    }
    submitMutation.mutate(
      {
        fullName: values.fullName.trim(),
        phone: values.phone.trim(),
        email: null,
        targetCourseId: request.courseId ?? null,
        targetBranchId: values.branchId.length > 0 ? values.branchId : null,
        notes: request.notes ?? null,
      },
      {
        onSuccess: () => {
          setRequest(null);
          setValues(EMPTY_VALUES);
          setIsSuccessOpen(true);
        },
        onError: () => setErrors({ submit: "Chưa gửi được lúc này. Vui lòng thử lại hoặc gọi hotline." }),
      },
    );
  };

  return {
    isOpen: request !== null,
    summary: request?.summary ?? null,
    values,
    errors,
    isSubmitting: submitMutation.isPending,
    isSuccessOpen,
    onOpen,
    onClose,
    onChange,
    onSubmit,
    onCloseSuccess: () => setIsSuccessOpen(false),
  };
}

export type QuickRegister = ReturnType<typeof useQuickRegister>;
