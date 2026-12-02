import {
  useComboDetails,
  useCombos,
  useGroupRegistrations,
  useInvoiceDetails,
  useInvoices,
  type InvoiceSummary,
} from "@/entities/billing";
import { useCourses } from "@/entities/course";
import { enrollmentClassLabel, useEnrollments } from "@/entities/enrollment";
import { blockedEnrollmentIds, isLiveEnrollmentInvoice } from "@/modules/billing/model/combo-eligibility";
import { ENROLLMENT_STATUS } from "@/shared/api/schemas";
import { useMemo } from "react";

/** Đủ cho một trung tâm; dropdown tham chiếu không cần phân trang (mirror các controller khác). */
const REFERENCE_PAGE_SIZE = 200;

/** Một khoá còn gộp được, kèm nhãn và học phí để dialog chỉ việc render (Mandate #2). */
export interface ComboCandidate {
  readonly enrollmentId: string;
  readonly label: string;
  readonly tuitionFee: number | null;
}

const NO_CANDIDATES: readonly ComboCandidate[] = [];

function unpaidInvoiceIds(invoices: readonly InvoiceSummary[]): readonly string[] {
  return invoices
    .filter((invoice) => isLiveEnrollmentInvoice(invoice) && invoice.amountPaid === 0)
    .map((invoice) => invoice.id);
}

/** Danh sách giữ dữ liệu cũ khi đổi học viên, nên placeholder cũng tính là đang nạp. */
function isSettling(query: { readonly isPending: boolean; readonly isPlaceholderData: boolean }): boolean {
  return query.isPending || query.isPlaceholderData;
}

/** Các ghi danh đang học của một học viên còn gộp combo được, suy ra từ những API đã có. */
export function useComboCandidates(studentProfileId: string) {
  const isChosen = studentProfileId.length > 0;
  const studentFilter = isChosen ? studentProfileId : undefined;
  const courses = useCourses(0, REFERENCE_PAGE_SIZE);
  const enrollments = useEnrollments(0, REFERENCE_PAGE_SIZE, studentFilter, undefined, ENROLLMENT_STATUS.active);
  const invoices = useInvoices(0, REFERENCE_PAGE_SIZE, undefined, studentFilter);
  const combos = useCombos(0, REFERENCE_PAGE_SIZE, studentFilter);
  const groups = useGroupRegistrations(0, REFERENCE_PAGE_SIZE);

  const isListReady = isChosen && ![enrollments, invoices, combos, groups, courses].some(isSettling);
  const invoiceDetails = useInvoiceDetails(isListReady ? unpaidInvoiceIds(invoices.data?.items ?? []) : []);
  const comboDetails = useComboDetails(isListReady ? (combos.data?.items ?? []).map((combo) => combo.id) : []);
  const isReady = isListReady && !invoiceDetails.isPending && !comboDetails.isPending;

  const candidates = useMemo(() => {
    if (!isReady) {
      return NO_CANDIDATES;
    }
    const tuitionByCourseId = new Map((courses.data?.items ?? []).map((course) => [course.id, course.tuitionFee]));
    const blocked = blockedEnrollmentIds({
      invoices: invoices.data?.items ?? [],
      invoiceDetails: invoiceDetails.data,
      combos: comboDetails.data,
      groups: groups.data?.items ?? [],
    });
    return (enrollments.data?.items ?? [])
      .map((enrollment) => ({
        enrollmentId: enrollment.id,
        label: enrollmentClassLabel(enrollment),
        tuitionFee: tuitionByCourseId.get(enrollment.courseId) ?? null,
      }))
      .filter((candidate) => candidate.tuitionFee !== null && !blocked.has(candidate.enrollmentId));
  }, [isReady, courses.data, invoices.data, invoiceDetails.data, comboDetails.data, groups.data, enrollments.data]);

  return { candidates, isLoadingCandidates: isChosen && !isReady };
}
