-- =============================================================================
-- V41: Đơn giản hoá kỳ lương (Tạo -> Chốt -> Trả) và bỏ phụ cấp cố định
--
-- 1. Bỏ bước Gửi duyệt / Từ chối: kỳ đang chờ duyệt quay về Nháp, cột lý do từ chối không còn dùng.
--    "Chốt kỳ" vẫn lưu trạng thái APPROVED (chốt chính là phê duyệt bảng lương).
-- 2. Bỏ phụ cấp cố định trên hồ sơ giáo viên; khoản thêm nào thì kế toán nhập vào Thưởng/điều chỉnh mỗi kỳ.
--    Phiếu của kỳ ĐÃ CHỐT là ảnh chụp: chuyển phụ cấp cũ vào Thưởng/điều chỉnh để thu nhập, thuế và thực nhận
--    không đổi một đồng. Phiếu của kỳ nháp sẽ được tính lại, nên chỉ cần bỏ cột.
-- =============================================================================

UPDATE payroll_runs
SET status = 'DRAFT'
WHERE status = 'PENDING_APPROVAL';

ALTER TABLE payroll_runs DROP COLUMN rejection_reason;

UPDATE payslips p
SET adjustment = p.adjustment + p.allowances_total,
    note = LEFT(CONCAT_WS(' | ', NULLIF(p.note, ''),
                'Gồm phụ cấp cố định ' || TO_CHAR(p.allowances_total, 'FM999G999G999G990') || ' đ'), 1000)
FROM payroll_runs r
WHERE r.id = p.payroll_run_id
  AND r.status = 'APPROVED'
  AND p.allowances_total <> 0;

ALTER TABLE payslips DROP COLUMN allowances_total;

DROP TABLE teacher_allowances;
