import { useSubmitConsultation } from "@/modules/landing/api/use-landing-overview";
import type { ConsultSummary } from "@/modules/landing/model/consult-summary";
import { contactErrors, hasContactErrors } from "@/modules/landing/model/consultation-rules";
import type { ConsultationFormData } from "@/modules/landing/model/landing-schema";
import { useState, type ChangeEvent, type FormEvent } from "react";

/**
 * Điền sẵn form tư vấn từ nơi khách bấm: một lớp, một chi nhánh, hoặc gói đang xem ở công cụ dự toán. Có `summary` thì
 * mở popup đăng ký nhanh tại chỗ; không có thì cuộn xuống phiếu tư vấn đầy đủ.
 */
export interface ConsultPrefill {
  readonly courseId?: string;
  readonly branchId?: string;
  readonly notes?: string;
  readonly summary?: ConsultSummary;
}

export interface ConsultationFormErrors {
  readonly fullName?: string;
  readonly phone?: string;
  readonly submit?: string;
}

const INITIAL_FORM: ConsultationFormData = {
  fullName: "",
  phone: "",
  email: "",
  targetCourseId: "",
  targetBranchId: "",
  notes: "",
};

function toNullableTrimmed(value: string): string | null {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export function useConsultationForm() {
  const submitMutation = useSubmitConsultation();
  const [formData, setFormData] = useState<ConsultationFormData>(INITIAL_FORM);
  const [errors, setErrors] = useState<ConsultationFormErrors>({});
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);

  const handleFieldChange = (
    event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (name === "fullName" || name === "phone") {
      setErrors((prev) => ({ ...prev, [name]: undefined, submit: undefined }));
    }
  };

  const prefillCourseOrBranch = (options: ConsultPrefill) => {
    setFormData((prev) => ({
      ...prev,
      targetCourseId: options.courseId ?? prev.targetCourseId,
      targetBranchId: options.branchId ?? prev.targetBranchId,
      notes: options.notes ?? prev.notes,
    }));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validation = contactErrors(formData.fullName, formData.phone);
    if (hasContactErrors(validation)) {
      setErrors(validation);
      return;
    }

    submitMutation.mutate(
      {
        fullName: formData.fullName.trim(),
        phone: formData.phone.trim(),
        email: toNullableTrimmed(formData.email),
        targetCourseId: toNullableTrimmed(formData.targetCourseId),
        targetBranchId: toNullableTrimmed(formData.targetBranchId),
        notes: toNullableTrimmed(formData.notes),
      },
      {
        onSuccess: () => {
          setIsSuccessModalOpen(true);
        },
        onError: () => {
          setErrors({
            submit: "Không thể gửi đăng ký tư vấn lúc này. Vui lòng thử lại sau.",
          });
        },
      },
    );
  };

  const handleCloseModal = () => {
    setIsSuccessModalOpen(false);
    setFormData(INITIAL_FORM);
  };

  return {
    formData,
    errors,
    isSubmitting: submitMutation.isPending,
    isSuccessModalOpen,
    onChange: handleFieldChange,
    onPrefill: prefillCourseOrBranch,
    onSubmit: handleSubmit,
    onCloseSuccessModal: handleCloseModal,
  };
}
