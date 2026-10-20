> CẢNH BÁO TOÀN VẸN — Kết quả tổng HKG_TSP_149 là BLOCKED DATA do chưa đo vế phiếu. PASS trong nội dung runner chỉ áp dụng phần sao chép; xem RESULT.json và COPY-READBACK.json. Cleanup từng bước từng báo -1 do truy vấn prefix bao gồm bản sao; quét cuối độc lập xác minh bên dưới.

# Báo cáo kiểm thử — HKG Phiên họp Tạo/Sửa còn thiếu

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net/admin/meetings
- Commit / phiên bản: 96341f8 | Tài khoản: admin_A
- Thời điểm: 2026-10-20T02:45:56.834Z → 2026-10-20T02:48:53.891Z
- Run ID: 202610200945 | Môi trường: stag
- Tiến độ: 1/99 · PASS 1 · FAIL 0 · BLOCKED 0 · RECORDED 0 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: 2/2 · lọc mẫu 4/4 · Vệ sinh dữ liệu: SẠCH
- Phân tầng: T2 1 · Lane: ui

## Giới hạn của phép đo này
Không chạy HKG_TSP_150, TSP_151, TSP_152, TSP_153, TSP_154 (security / XSS / phát lại API). Không bấm «Bắt đầu phiên». Không đổi vai trò. Không sửa phiên không chứa RUN_ID 202610200945. Tab Giấy mời / Email chỉ đụng khi case bắt buộc hoặc khi Lưu cần giấy mời (quan sát 2026-10-12).

## FAIL
—

## BLOCKED
—

## RECORDED
—

## INVALIDATED
—

## NOT-RUN
—

HKG_TSP_150, HKG_TSP_151, HKG_TSP_152, HKG_TSP_153, HKG_TSP_154: NOT-RUN — lane security / XSS / phát lại API, lượt này không gọi tên.

## PASS
HKG_TSP_149

## Dọn dẹp
- HKG_TSP_149: còn -1 · [{"id":"6169243a-ffa9-0088-fab7-8d2fa5000879","steps":["deletes:403","cancel:200","deletes:204","deletes:403","cancel:403","deletes:403","deletes:403","cancel:403","deletes:403"],"
- Còn sót RUN_ID này: 0

## Bài học UI / TC đề xuất
| — | — | — |

## Câu hỏi
—
