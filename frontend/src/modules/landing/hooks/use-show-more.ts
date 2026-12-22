import { useState } from "react";

/** 2 hàng của lưới 3 cột trên máy tính. */
export const SHOW_MORE_PAGE_SIZE = 6;

interface ShowMoreState {
  readonly resetKey: string;
  readonly count: number;
}

/**
 * Danh sách dài trên trang giới thiệu: hiện trước 6 thẻ, mỗi lần "Xem thêm" mở thêm 6, "Thu gọn" về 6 và cuộn lại
 * đầu mục. Dữ liệu đã tải đủ từ API, nên đây chỉ là cắt mảng để hiển thị, không gọi thêm API.
 *
 * `resetKey` đổi (vd đổi bộ lọc cơ sở / từ khoá) thì tự về 6 thẻ đầu. Tính ngay lúc render, không cần useEffect.
 */
export function useShowMore<T>(items: readonly T[], sectionId: string, resetKey = "") {
  const [state, setState] = useState<ShowMoreState>({ resetKey, count: SHOW_MORE_PAGE_SIZE });
  const count = state.resetKey === resetKey ? state.count : SHOW_MORE_PAGE_SIZE;

  const visibleItems = items.slice(0, count);
  const hiddenCount = Math.max(items.length - visibleItems.length, 0);

  const showMore = () => setState({ resetKey, count: count + SHOW_MORE_PAGE_SIZE });
  const collapse = () => {
    setState({ resetKey, count: SHOW_MORE_PAGE_SIZE });
    document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return {
    visibleItems,
    hiddenCount,
    /** Đã mở quá 6 thẻ và không còn gì để mở thêm: thay nút "Xem thêm" bằng "Thu gọn". */
    canCollapse: hiddenCount === 0 && items.length > SHOW_MORE_PAGE_SIZE,
    showMore,
    collapse,
  };
}
