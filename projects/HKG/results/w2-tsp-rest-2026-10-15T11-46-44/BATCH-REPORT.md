# Báo cáo kiểm thử — HKG Phiên họp Tạo/Sửa còn thiếu

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net/admin/meetings
- Commit / phiên bản: f3dd38e | Tài khoản: admin_A
- Thời điểm: 2026-10-15T11:46:44.774Z → 2026-10-15T11:48:14.824Z
- Run ID: 202610151846 | Môi trường: stag
- Tiến độ: 1/99 · PASS 0 · FAIL 0 · BLOCKED 0 · RECORDED 1 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: 2/2 · lọc mẫu 4/4 · Vệ sinh dữ liệu: SẠCH
- Phân tầng: T2 1 · Lane: ui

## Giới hạn của phép đo này
Không chạy HKG_TSP_150, TSP_151, TSP_152, TSP_153, TSP_154 (security / XSS / phát lại API). Không bấm «Bắt đầu phiên». Không đổi vai trò. Không sửa phiên không chứa RUN_ID 202610151846. Tab Giấy mời / Email chỉ đụng khi case bắt buộc hoặc khi Lưu cần giấy mời (quan sát 2026-10-12).

## FAIL
—

## BLOCKED
—

## RECORDED
### HKG_TSP_142
- [HKG_TSP_142] Q-HKG-81: tab1 toast=Cập nhật phiên họp thành công · tab2 toast=Cập nhật phiên họp thành công · còn 1 phiên · title=["QA-AUTOTEST TSP_142 202610151846 T2"]
- Bằng chứng: evidence\HKG_TSP_142\HKG_TSP_142__ket-qua.png

## INVALIDATED
—

## NOT-RUN
—

HKG_TSP_150, HKG_TSP_151, HKG_TSP_152, HKG_TSP_153, HKG_TSP_154: NOT-RUN — lane security / XSS / phát lại API, lượt này không gọi tên.

## PASS
—

## Dọn dẹp
- HKG_TSP_142: còn 0 · [{"step":"delete","status":204,"n":1}]
- Còn sót RUN_ID này: 0

## Bài học UI / TC đề xuất
| — | — | — |

## Câu hỏi
### Q1 — Q-HKG-81 hai tab cùng sửa một phiên
