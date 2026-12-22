-- Ưu đãi chi tiêu lớn: "đã đóng từ X đồng trong 12 tháng gần nhất thì hoá đơn mới giảm Y%".
-- Admin gốc cấu hình cho toàn hệ thống, không có bậc mặc định: chưa cấu hình thì không ai được giảm.
CREATE TABLE loyalty_discount_tiers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    -- UNIQUE vì hai bậc cùng mốc thì việc chọn bậc phụ thuộc thứ tự dòng, mirror combo_discount_tiers.
    min_spent_amount NUMERIC(14,0) NOT NULL UNIQUE CHECK (min_spent_amount > 0),
    discount_percent NUMERIC(5,2) NOT NULL CHECK (discount_percent >= 0 AND discount_percent <= 100),
    -- "Xoá" một bậc là tắt active, như combo_discount_tiers.
    active BOOLEAN NOT NULL DEFAULT TRUE
);

-- Snapshot lúc lập hoá đơn: amount vẫn là số phải thu, original_amount là giá trước ưu đãi.
-- Đổi bậc về sau không làm đổi hoá đơn đã lập.
ALTER TABLE invoices
    ADD COLUMN original_amount NUMERIC(14,0),
    ADD COLUMN loyalty_discount_percent NUMERIC(5,2),
    ADD CONSTRAINT chk_invoices_loyalty_pair
        CHECK ((original_amount IS NULL) = (loyalty_discount_percent IS NULL));

-- Tổng tiền đã đóng của một học viên trong một khoảng thời gian, tính mỗi lần lập hoá đơn.
CREATE INDEX idx_payments_status_paid_at ON payments (status, paid_at);
