# Báo cáo kiểm thử — HKG Phiên họp Tạo/Sửa còn thiếu

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net/admin/meetings
- Commit / phiên bản: 2382e76 | Tài khoản: admin_A
- Thời điểm: 2026-10-21T03:31:51.884Z → 2026-10-21T03:33:16.247Z
- Run ID: 202610211031 | Môi trường: stag
- Tiến độ: 5/99 · PASS 3 · FAIL 0 · BLOCKED 0 · RECORDED 2 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: 2/2 · lọc mẫu 4/4 · Vệ sinh dữ liệu: SẠCH
- Phân tầng: T2 5 · Lane: ui

## Giới hạn của phép đo này
Không chạy HKG_TSP_150, TSP_151, TSP_152, TSP_153, TSP_154 (security / XSS / phát lại API). Không bấm «Bắt đầu phiên». Không đổi vai trò. Không sửa phiên không chứa RUN_ID 202610211031. Tab Giấy mời / Email chỉ đụng khi case bắt buộc hoặc khi Lưu cần giấy mời (quan sát 2026-10-12).

## FAIL
—

## BLOCKED
—

## RECORDED
### HKG_TSP_22
- [HKG_TSP_22] Q-HKG-76: gõ «thuong ky» → ["Thường kỳ"] · gõ «THƯỜNG KỲ» → ["Thường kỳ"]
- Bằng chứng: evidence\HKG_TSP_22\HKG_TSP_22__ket-qua.png

### HKG_TSP_14
- [HKG_TSP_14] Q-HKG-92: sau F5 còn form=true · phiên tạo=0
- Bằng chứng: evidence\HKG_TSP_14\HKG_TSP_14__ket-qua.png

## INVALIDATED
—

## NOT-RUN
—

HKG_TSP_150, HKG_TSP_151, HKG_TSP_152, HKG_TSP_153, HKG_TSP_154: NOT-RUN — lane security / XSS / phát lại API, lượt này không gọi tên.

## PASS
HKG_TSP_07, HKG_TSP_21, HKG_TSP_24

## Dọn dẹp
- HKG_TSP_07: còn 0 · []
- HKG_TSP_21: còn 0 · []
- HKG_TSP_22: còn 0 · []
- HKG_TSP_14: còn 0 · []
- HKG_TSP_24: còn 0 · []
- Còn sót RUN_ID này: 0

## Bài học UI / TC đề xuất
| — | — | — |

## Câu hỏi
### Q1 — Q-HKG-76 lọc Loại không dấu / HOA
### Q2 — Q-HKG-92 F5 trên form Thêm mới
