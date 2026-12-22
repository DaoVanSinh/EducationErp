import { GlassPanel } from "@/shared/ui/glass-panel";

/** Bốn bước tính một phiếu lương tháng, theo đúng thứ tự backend tính (PayrollRules). */
const STEPS: readonly { readonly title: string; readonly text: string }[] = [
  {
    title: "1. Lương chính",
    text: "Lương tháng ÷ số ngày của tháng × (ngày chính thức + 85% × ngày thử việc). Làm đủ tháng thì bằng đúng lương tháng.",
  },
  {
    title: "2. Thu nhập",
    text: "Lương chính + Thưởng/điều chỉnh. Phụ cấp bằng 0; khoản thêm (ăn trưa, đi lại...) nhập vào Thưởng/điều chỉnh kèm lý do.",
  },
  {
    title: "3. Trừ BHXH và thuế",
    text: "BHXH = 10,5% × Lương chính, tối đa tính trên 50.600.000 đ. Thuế = biểu lũy tiến 5 bậc trên (Thu nhập − BHXH − 15.500.000 đ − 6.200.000 đ × người phụ thuộc).",
  },
  {
    title: "4. Thực nhận",
    text: "Thu nhập − BHXH − Thuế. Số buổi dạy trên phiếu lấy từ điểm danh, chỉ để đối chiếu, không làm đổi lương.",
  },
];

/** Công thức hiện ngay cạnh số liệu, để kế toán và người chốt kỳ tự đối chiếu được từng phiếu. */
export function PayrollFormulaGuide() {
  return (
    <GlassPanel className="flex flex-col gap-3">
      <h2 className="text-sm font-semibold text-mist-100">Cách tính lương tháng</h2>
      <ol className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {STEPS.map((step) => (
          <li key={step.title} className="glass rounded-2xl p-3">
            <p className="text-sm font-medium text-mist-100">{step.title}</p>
            <p className="mt-1 text-xs text-mist-400">{step.text}</p>
          </li>
        ))}
      </ol>
    </GlassPanel>
  );
}
