-- =============================================================================
-- V42: Chỉ còn lương tháng cố định - bỏ hình thức trả theo giờ
--
-- 1. Giáo viên đang trả theo giờ chuyển về "chưa thiết lập lương" (monthly_salary vẫn NULL): admin nhập lương tháng
--    cho họ. Ngày bắt đầu làm việc được giữ để không phải nhập lại.
-- 2. Phiếu theo giờ của kỳ ĐÃ CHỐT là ảnh chụp: giữ nguyên số tiền, ghi lại đơn giá và số giờ vào ghi chú để còn dấu
--    vết sau khi bỏ cột hình thức. Phiếu theo giờ của kỳ nháp bị xoá; kỳ nháp tính lại theo lương tháng.
-- 3. Bỏ cột pay_type (hồ sơ và phiếu) và hourly_rate (hồ sơ). "Đã thiết lập lương" = có monthly_salary.
-- =============================================================================

UPDATE payslips p
SET note = LEFT(CONCAT_WS(' | ', NULLIF(p.note, ''),
                'Phiếu trả theo giờ: ' || TO_CHAR(p.pay_rate, 'FM999G999G999G990') || ' đ/giờ x '
                    || p.hours_worked || ' giờ'), 1000)
FROM payroll_runs r
WHERE r.id = p.payroll_run_id
  AND r.status = 'APPROVED'
  AND p.pay_type = 'HOURLY';

DELETE FROM payslips p
USING payroll_runs r
WHERE r.id = p.payroll_run_id
  AND r.status = 'DRAFT'
  AND p.pay_type = 'HOURLY';

ALTER TABLE payslips DROP COLUMN pay_type;

UPDATE teacher_profiles
SET monthly_salary = NULL,
    probation_end_date = NULL,
    dependent_count = 0
WHERE pay_type = 'HOURLY';

ALTER TABLE teacher_profiles DROP COLUMN pay_type;
ALTER TABLE teacher_profiles DROP COLUMN hourly_rate;
