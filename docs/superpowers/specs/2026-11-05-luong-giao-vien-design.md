# Lương giáo viên: bỏ hợp đồng lao động, làm rõ kỳ lương và công thức

> **Cập nhật 2026-11-18:** bỏ phụ cấp cố định (khoản thêm nhập vào Thưởng/điều chỉnh), kỳ lương rút còn 3 bước
> Tạo → Chốt → Trả (bỏ Gửi duyệt và Từ chối). Công thức BHXH, thuế, thử việc, người phụ thuộc giữ nguyên.
> Migration `V41__simplify_payroll_finalize_and_drop_allowances.sql`.
>
> **Cập nhật 2026-11-18 (2):** bỏ hẳn trả lương theo giờ. Mọi giáo viên hưởng **lương tháng cố định** theo công thức
> mục 5; phụ cấp bằng 0. Buổi dạy từ điểm danh chỉ ghi lên phiếu để đối chiếu. Giáo viên đang trả theo giờ chuyển về
> "chưa thiết lập lương" để admin nhập lương tháng. Migration `V42__monthly_salary_only.sql`.

Thay thế các mục về hợp đồng, kỳ lương và tính lương của
`2026-10-03-phan-he-2-6-nhan-su-luong-giao-vien-design.md`.

## 1. Vấn đề của thiết kế cũ

| Vấn đề | Hệ quả |
|---|---|
| Tạo giáo viên và tạo hợp đồng là hai việc tách rời | Giáo viên có thể dạy cả tháng mà không có lương, vì không có hợp đồng thì không có phiếu |
| Giờ dạy CTV nhập tay, dù điểm danh đã có | Một sự thật hai nguồn, số giờ lương có thể lệch số buổi đã điểm danh |
| Thuế TNCN nhập tay | Không có công thức thật, mỗi phiếu là một con số tự gõ |
| Thử việc chốt tại ngày đầu tháng | Người vào làm giữa tháng được tính 100% dù đang thử việc, vì ngày 01 trước ngày bắt đầu thử việc |
| Người vào làm hoặc nghỉ giữa tháng vẫn nhận đủ lương tháng | Không có tính theo ngày |
| Kỳ lương chỉ có `year`/`month` | Không rõ khoảng ngày, tạo được kỳ tương lai, gửi duyệt khi tháng chưa hết |
| Giáo viên thấy phiếu lương của kỳ còn nháp | Lộ con số chưa duyệt, có thể còn đổi |
| Trang kỳ lương không hiện lý do từ chối | Kế toán không biết phải sửa gì |
| Hợp đồng chỉ lưu dữ liệu tính lương và một file scan | Màn hình riêng không thêm nghiệp vụ nào ngoài điều khoản lương |

## 2. Quyết định

1. **Bỏ hẳn hợp đồng lao động**: bảng, API, màn hình, tab hồ sơ, công cụ MCP.
2. **Điều khoản lương nằm trên hồ sơ giáo viên**, nhập ngay khi tạo giáo viên. Mọi ô nhập đều đi vào công thức.
3. **Giờ dạy lấy từ điểm danh**, không nhập tay. Sai giờ thì sửa điểm danh rồi tính lại.
4. **Tiền thuế và bảo hiểm do hệ thống tính.** Kế toán chỉ nhập một khoản Thưởng/điều chỉnh kèm lý do.
5. **Kỳ lương chỉ tính cho giáo viên.** Nhân viên văn phòng cần lương sau này thì thêm một loại hồ sơ nhân sự riêng.

Dữ liệu hiện có khi viết spec:

- 11 hợp đồng đang hiệu lực đều của giáo viên, nên không mất điều khoản lương của ai.
- 2 giáo viên có buổi dạy tháng 10/2026 nhưng không có hợp đồng hiệu lực, nên sau migration họ ở trạng thái chưa thiết lập lương. Thiết kế cũ âm thầm bỏ sót lương của họ; thiết kế mới chặn gửi duyệt cho tới khi có mức lương.
- Kỳ 10/2026 đã duyệt với 0 phiếu đang khoá cả tháng đó. Migration gỡ các kỳ rỗng đã gửi duyệt hoặc đã duyệt.

## 3. Dữ liệu cần khi tạo giáo viên

| Trường | Bắt buộc | Dùng để làm gì |
|---|---|---|
| Họ tên, email | Có | Tài khoản đăng nhập, thư mời, tên trên phiếu lương |
| Chi nhánh chủ quản | Có | Lọc danh sách theo chi nhánh, phạm vi quyền |
| Môn dạy | Có, ít nhất 1 | Gợi ý phân công lớp, trang giới thiệu |
| Số điện thoại, giới thiệu | Không | Liên hệ, trang giới thiệu |
| Ngày bắt đầu làm việc | Có | Mốc tính lương theo ngày |
| Lương tháng | Có | Công thức mục 5 |
| Hết thử việc | Không | Ngày thử việc hưởng 85% |
| Số người phụ thuộc | Không | Giảm trừ gia cảnh khi tính thuế |

Điều khoản lương không nằm trong `TeacherProfileResponse`, vì quyền đọc giáo viên rộng hơn quyền xem lương. Chúng đi qua
API riêng `GET`/`PUT /api/teachers/profiles/{id}/pay`, gác bằng `READ_PAYROLL`/`UPDATE_PAYROLL`. Riêng lúc tạo giáo viên,
quyền `CREATE_TEACHER` đủ để nhập mức lương khởi điểm, vì con số vẫn phải qua bước chốt kỳ lương mới có hiệu lực.

Tài khoản được cấp vai trò có quyền giảng dạy mà không đi qua form trên (`TeacherRoleParticipant`) sẽ có hồ sơ chưa thiết
lập lương. Danh sách và trang kỳ lương cảnh báo những người này.

## 4. Kỳ lương

Một kỳ là trọn một tháng dương lịch, từ ngày 1 đến ngày cuối tháng. Mỗi tháng có đúng một kỳ.

Ba bước, hiện thành thanh tiến trình trên trang kỳ lương:

| Bước | Ai làm | Điều kiện | Kết quả |
|---|---|---|---|
| 1. Tạo và kiểm tra (Nháp) | Kế toán, cần `PAYROLL:CREATE`, sửa phiếu cần `PAYROLL:UPDATE` | Tháng không ở tương lai, chưa có kỳ cùng tháng | Sửa Thưởng/điều chỉnh, ghi chú, Tính lại |
| 2. Chốt kỳ (Đã chốt) | Người có `PAYROLL:APPROVE`, có hộp xác nhận | Tháng đã kết thúc, có ít nhất một phiếu, không còn giáo viên có buổi dạy mà chưa thiết lập lương | Tính lại lần cuối rồi khoá; giáo viên thấy phiếu |
| 3. Chi trả | Từng chi nhánh | Kỳ đã chốt | Đánh dấu đã trả từng phiếu |

Trạng thái lưu trong DB là `DRAFT` và `APPROVED` (chốt kỳ chính là phê duyệt bảng lương, nên giữ quyền `PAYROLL:APPROVE`
và nhật ký `PAYROLL_RUN_APPROVE`). Không còn bước Từ chối: còn Nháp thì sửa trực tiếp, đã chốt thì bù ở kỳ sau.

Quy tắc số liệu:

- Phiếu là **ảnh chụp**: lương tháng, số ngày làm, số người phụ thuộc được lưu trên phiếu. Đổi lương giáo viên về sau không làm đổi kỳ đã chốt.
- Khi còn Nháp, **Tính lại** đọc lại điều khoản lương và điểm danh. Chốt kỳ luôn tự tính lại, nên số được chốt không bao giờ là số cũ. Thưởng/điều chỉnh được giữ nguyên.
- Giáo viên chỉ thấy phiếu của kỳ **Đã chốt**.
- Sai sót sau khi chốt được bù bằng Thưởng/điều chỉnh ở kỳ sau.

Ai có phiếu trong kỳ:

- Có lương tháng và có ít nhất một ngày làm việc trong kỳ.
- Khoá tài khoản đăng nhập không ảnh hưởng lương. Hồ sơ ngừng hoạt động thì ngày đó là ngày làm việc cuối.

## 5. Công thức

```text
D  = số ngày của tháng
N  = số ngày làm việc trong kỳ (từ ngày bắt đầu hoặc ngày 1, tới ngày nghỉ hoặc cuối tháng)
Nt = số ngày trong N còn thử việc

Lương chính = Lương tháng / D x ((N - Nt) + 85% x Nt)
Phụ cấp     = 0
Thu nhập    = Lương chính + Thưởng/điều chỉnh
BHXH NLĐ    = 10,5% x min(Lương chính, 50.600.000)
BHXH DN     = 21,5% x min(Lương chính, 50.600.000)  (chi phí trung tâm, không trừ vào lương)
Thuế        = Biểu lũy tiến x (Thu nhập - BHXH NLĐ - 15.500.000 - 6.200.000 x Số người phụ thuộc), phần âm tính 0
Thực nhận   = Thu nhập - BHXH NLĐ - Thuế
```

Biểu lũy tiến theo tháng: đến 10 triệu 5%, trên 10 đến 30 triệu 10%, trên 30 đến 60 triệu 20%, trên 60 đến 100 triệu 30%,
trên 100 triệu 35%. Mọi khoản tiền làm tròn tới đồng.

Số buổi và giờ dạy trên phiếu lấy từ điểm danh, chỉ để đối chiếu, không đi vào tiền lương. Thời lượng một buổi: tổng các ca của lớp trong đúng thứ của ngày đó. Buổi học bù vào ngày không có ca thì lấy ca dài nhất
của lớp. Thời lượng và giáo viên được chụp vào `attendance_sessions` lúc điểm danh, nên đổi lịch hoặc đổi giáo viên về sau
không làm đổi buổi đã dạy. Một buổi được tính khi đã có điểm danh, kể cả khi học viên vắng hết, vì giáo viên vẫn đến lớp.

### Ví dụ

Trả theo tháng, 15.000.000 đ, 1 người phụ thuộc, tháng 30 ngày, làm đủ:

```text
Lương chính 15.000.000 = Thu nhập 15.000.000
BHXH NLĐ    15.000.000 x 10,5% = 1.575.000
Tính thuế   15.000.000 - 1.575.000 - 15.500.000 - 6.200.000 < 0, thuế 0
Thực nhận   13.425.000
```

### Căn cứ và điều chưa mô hình hoá

| Nội dung | Căn cứ |
|---|---|
| Thử việc 85% | Điều 26 Bộ luật Lao động 2019 |
| Tỷ lệ 10,5% và 21,5% | Bảng đóng BHXH, BHYT, BHTN hiện hành |
| Trần 50.600.000 đ | 20 lần mức tham chiếu 2.530.000 đ, từ 01/07/2026 |
| Biểu 5 bậc | Điều 9 Luật Thuế TNCN 109/2025/QH15, từ kỳ tính thuế 2026 |
| Giảm trừ 15,5 và 6,2 triệu | Nghị quyết 110/2025/UBTVQH15 |

Các con số này là hằng số trong `PayrollConstants`, áp dụng cho mọi kỳ, nên kỳ trước 01/07/2026 sẽ dùng mức mới.

Những điểm cố ý đơn giản hoá, kế toán xử lý bằng Thưởng/điều chỉnh khi cần:

- BHTN thực tế có trần riêng theo lương tối thiểu vùng. Ở đây dùng chung một trần, chỉ lệch với lương trên 50,6 triệu.
- Không có phụ cấp cố định; khoản thêm nhập vào Thưởng/điều chỉnh, chịu thuế, không tính vào lương đóng BHXH.
- Chưa xét trường hợp làm dưới 14 ngày không phải đóng BHXH.
- Không trả theo giờ dạy, không có định mức giờ và tiền vượt giờ: dạy nhiều buổi hơn thì kế toán thưởng qua Thưởng/điều chỉnh.
- Không có tạm ứng lương, xuất file ngân hàng, nộp tờ khai thuế.

### Nghỉ việc (bổ sung 2026-11-18)

Không có hợp đồng nên không có "ngày hết hợp đồng". Mọi kiểu nghỉ (hết hạn, nghỉ trước hạn, cho thôi việc) đều là
**Cho nghỉ** kèm **ngày làm việc cuối**:

| Tình huống | Cách nhập | Kết quả trên phiếu |
|---|---|---|
| Hết hạn đúng cuối tháng | Ngày cuối = ngày cuối tháng | Đủ tháng, tháng sau không còn phiếu |
| Nghỉ giữa tháng | Ngày cuối = ngày nghỉ thật | Lương chia theo ngày lịch tới ngày đó |
| Nhập nhầm ngày | Bấm **Sửa ngày nghỉ**, nhập lại | Kỳ còn nháp lấy ngày mới khi tính lại; lần sửa ghi nhật ký `TEACHER_LAST_WORK_DATE_CORRECT` |
| Ngày nghỉ rơi vào tháng đã chốt | Vẫn nhập đúng ngày | Phiếu đã chốt không đổi; hộp thoại cảnh báo để kế toán bù bằng Thưởng/điều chỉnh ở kỳ sau |

Ràng buộc: ngày nghỉ không ở tương lai, không trước ngày bắt đầu làm việc, phải bàn giao hết lớp mở trước khi cho nghỉ.
Người nghỉ được trả **cùng kỳ lương tháng**, không có phiếu quyết toán riêng (xem hướng phát triển).

Cảnh báo kỳ đã chốt nằm ở frontend: `teachers` không được gọi `payroll` vì `payroll → teachers` đã có, gọi ngược sẽ tạo
vòng phụ thuộc.

### Hướng phát triển (bổ sung 2026-11-18)

| Nội dung | Vì sao chưa làm | Căn cứ |
|---|---|---|
| Quyết toán khi nghỉ: phiếu riêng, chốt và trả ngay | Phá quy tắc mỗi tháng đúng một kỳ; người nghỉ đầu tháng có thể nhận tiền sau hạn 14 ngày làm việc | Điều 48 BLLĐ 2019: thanh toán trong 14 ngày làm việc, cá biệt tối đa 30 ngày |
| Quy tắc 14 ngày của BHXH | Cần định nghĩa ngày làm việc của trung tâm (Thứ 2 – Thứ 7 hay Thứ 2 – Thứ 6, ngày lễ) | Khoản 5 Điều 33 Luật BHXH 2024: không làm việc, không hưởng lương từ 14 ngày làm việc trở lên trong tháng thì không đóng tháng đó, trừ khi hai bên thoả thuận đóng |
| Chia lương theo ngày công thay vì ngày lịch | Không bắt buộc; do quy chế lương của đơn vị quy định | Các bài hướng dẫn tính lương theo ngày công chuẩn (thuvienphapluat, MISA AMIS) |
| Hẹn trước ngày nghỉ ở tương lai | Cho nghỉ khoá nhận lớp ngay, hẹn trước cần thêm trạng thái "sắp nghỉ" | - |
| Trợ cấp thôi việc, tiền phép năm chưa nghỉ, quyết toán thuế năm | Mỗi khoản là một nghiệp vụ riêng | Điều 46, khoản 3 Điều 113 BLLĐ 2019 |

Trong lúc chưa có, kế toán nhập các khoản phát sinh vào Thưởng/điều chỉnh kèm lý do.

## 6. Kiến trúc

Phụ thuộc mới: `payroll → teachers` (điều khoản lương) và `payroll → attendance` (giờ dạy), không tạo vòng.

- `teacher_profiles` thêm các cột lương, bảng mới `teacher_allowances`, `TeachersManagement.listPayTerms()`.
- `attendance_sessions` thêm `teacher_account_id`, `duration_minutes`, facade mới `AttendanceManagement.teachingSummaries()`.
- `payslips`: đổi `contract_type` thành `pay_type`, thêm `pay_rate`, `session_count`, `paid_days`, `probation_days`, `dependent_count`, `adjustment`.
- Migration `V39` chuyển hợp đồng đang hiệu lực sang hồ sơ giáo viên rồi xoá `employment_contracts`, `contract_allowances`.
- File scan hợp đồng đã tải lên MinIO **không bị xoá** cùng migration.

## 7. Kiểm thử

- `PayrollRulesTest`: từng nhánh công thức, ví dụ ở mục 5, biên của bậc thuế và ngưỡng 5 triệu.
- Test usecase: chặn kỳ tương lai, chặn chốt kỳ khi chưa hết tháng, giữ điều chỉnh khi tính lại.
- `PayrollRunAdminControllerIT`: toàn luồng với điểm danh thật, giáo viên không thấy phiếu chưa chốt.
- `TeacherAdminControllerIT`: tạo giáo viên kèm lương, người thiếu quyền lương không đọc được mức lương.
- `ModularityTests`: phụ thuộc mới không tạo vòng.
