import { SHOW_MORE_PAGE_SIZE } from "@/modules/landing/hooks/use-show-more";
import { ChevronDown, ChevronUp } from "lucide-react";

interface LandingShowMoreButtonProps {
  readonly hiddenCount: number;
  readonly canCollapse: boolean;
  /** Danh từ hiển thị trên nút, vd "giảng viên", "khoá học". */
  readonly noun: string;
  readonly onShowMore: () => void;
  readonly onCollapse: () => void;
}

const BUTTON_CLASS =
  "inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#fed7aa] bg-white px-6 py-3 text-[14px] font-bold text-[#ea580c] shadow-[0_4px_16px_rgba(255,140,66,0.08)] transition-colors hover:bg-[#fff7ed]";

/** Nút dưới lưới thẻ: "Xem thêm" khi còn thẻ ẩn, "Thu gọn" khi đã mở hết. Danh sách ngắn thì không hiện gì. */
export function LandingShowMoreButton({ hiddenCount, canCollapse, noun, onShowMore, onCollapse }: LandingShowMoreButtonProps) {
  if (hiddenCount > 0) {
    return (
      <div className="mt-10 flex justify-center">
        <button type="button" onClick={onShowMore} className={BUTTON_CLASS}>
          Xem thêm {Math.min(hiddenCount, SHOW_MORE_PAGE_SIZE)} {noun} (còn {hiddenCount})
          <ChevronDown className="h-4 w-4" aria-hidden />
        </button>
      </div>
    );
  }
  if (!canCollapse) {
    return null;
  }
  return (
    <div className="mt-10 flex justify-center">
      <button type="button" onClick={onCollapse} className={BUTTON_CLASS}>
        Thu gọn
        <ChevronUp className="h-4 w-4" aria-hidden />
      </button>
    </div>
  );
}
