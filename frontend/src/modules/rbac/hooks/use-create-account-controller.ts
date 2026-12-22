import { useRbacCatalog } from "@/entities/rbac-catalog";
import { useCreateAccount } from "@/modules/rbac/api/use-rbac-mutations";
import type { AccountDraft } from "@/entities/account";
import { isCreatableStaffRole, isProfileRole, type ProfileRoleCode } from "@/modules/rbac/model/account-rules";
import { createAccountFormSchema } from "@/modules/rbac/model/rbac-forms";
import { useZodForm } from "@/shared/lib/use-zod-form";

/**
 * Tạo tài khoản ở màn Tài khoản. Nhân viên (quản trị chi nhánh, vai trò tự tạo) tạo ngay tại đây. Có
 * `onPickProfileRole` thì danh sách có thêm Giáo viên, Học viên: chọn vai trò đó là chuyển sang hộp tạo hồ sơ riêng.
 */
export function useCreateAccountController({
  onClose,
  onPickProfileRole,
}: {
  readonly onClose: () => void;
  readonly onPickProfileRole?: (roleCode: ProfileRoleCode, draft: AccountDraft) => void;
}) {
  const catalog = useRbacCatalog();
  const catalogRoles = catalog.data?.roles ?? [];
  const createAccount = useCreateAccount();

  const form = useZodForm({
    schema: createAccountFormSchema,
    initialValues: { email: "", fullName: "", homeBranchId: "", roleId: "" },
    onSubmit: async (values) => {
      await createAccount.mutateAsync({
        email: values.email,
        fullName: values.fullName,
        homeBranchId: values.homeBranchId.length === 0 ? null : values.homeBranchId,
        roleId: values.roleId,
      });
      form.reset();
      onClose();
    },
  });

  return {
    values: form.values,
    fieldErrors: form.fieldErrors,
    submitError: form.submitError,
    isSubmitting: form.isSubmitting,
    branches: catalog.data?.branches ?? [],
    roles: catalogRoles.filter(
      (role) => isCreatableStaffRole(role.code) || (onPickProfileRole !== undefined && isProfileRole(role.code)),
    ),
    handleSubmit: form.handleSubmit,
    setValue: form.setValue,
    onRoleChange: (roleId: string) => {
      const role = catalogRoles.find((item) => item.id === roleId);
      if (role !== undefined && isProfileRole(role.code) && onPickProfileRole !== undefined) {
        const { email, fullName, homeBranchId } = form.values;
        form.reset();
        onPickProfileRole(role.code, { email, fullName, homeBranchId });
        return;
      }
      form.setValue("roleId", roleId);
    },
  };
}
