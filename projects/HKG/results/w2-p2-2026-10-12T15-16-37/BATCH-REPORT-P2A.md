# Báo cáo kiểm thử — HKG · Wave 2 · P2 đợt A (form / trường / ngày giờ / danh sách chọn)

## Dấu vân tay môi trường
- URL: https://hopkhonggiay.ddns.net · commit repo `c933c09` (+ thay đổi chưa commit) · alias `admin_A`
- RUN `202610122216` · 2026-10-12 22:16 → 22:45 (GMT+7) · Loại phiên họp dùng fixture `QA-AUTOTEST-FIX-LOAI-W2`
- Cổng dụng cụ đo: ĐẠT (2/2, lọc mẫu 4/4) · Vệ sinh dữ liệu: SẠCH · Dọn: sót 0 (đọc lại)

## Kết quả: 33 case — PASS 24 · FAIL 5 · BLOCKED 4 (ghi nhận hành vi) · INVALIDATED 0
Đã chạy 33/131 TC P2. Phần còn lại (98 TC) **chưa chạy**: đợt B (lưới/phân trang/chọn dòng/tìm kiếm + footer theo vai trò, 34 case) bị dừng vì hệ ngừng phản hồi — xem `results/ENV-GATE-FAILED-20261013.md`; nhóm tab Nội dung (~25), lọc nâng cao (~12), Đang diễn ra (~8), nhiều cửa sổ (~4), còn lại chưa dò selector.

## Giới hạn
- Quan sát 2026-10-12 khác khảo sát 06/10: Loại/Địa điểm tự điền sẵn; công tắc «Gửi Email» mặc định Tắt; `quan_ly` có «Thêm mới».
- Chữ thông báo chép nguyên văn, chờ Q-HKG-87.

## FAIL (5) — Potential Failure, chưa phải bug đã chốt
| Case | Quan sát | Nhãn đề xuất |
|---|---|---|
| `TSP_59`, `TSP_60` | Gõ ngày sai định dạng `2026/10/15` / không tồn tại `31-04-2027` → ô **tự quay về giá trị cũ, không báo lỗi, không toast** (kỳ vọng báo lỗi, không xóa im lặng) | Application Bug? (hoặc Requirement Unclear) |
| `TSP_70` | Giờ bắt đầu **00:01 hôm nay** (đã qua) vẫn lưu được; cùng nguyên nhân với `TSP_69` (P1) — spec không cho quá khứ | Application Bug? |
| `TSP_86` | Ô Thư ký (16 mục) **vẫn liệt kê** người đã chọn làm Chủ trì (kỳ vọng loại trừ) | **Chưa chắc**: chưa đọc lại để chắc Chủ trì đã được chọn trước khi mở danh sách — Automation Issue? |
| `TSP_99` | Chọn 2 Người hỗ trợ chỉ giữ 1 («QA-AUTOTEST Hỗ trợ») | **Chưa chắc**: người thứ hai là Thư ký đã chọn ở ô khác → có thể bị loại khỏi danh sách; cần kiểm lại với 2 người khác |

## BLOCKED — ghi nhận hành vi (SPEC): `TSP_53` ngày giờ mặc định = bây giờ → +4 giờ, định dạng đúng · `TSP_105` công tắc «Chuẩn bị tài liệu» mặc định **Tắt** · `TSP_16` Đóng khi nhập dở: không hỏi xác nhận, không tạo phiên · `TSP_101` Thư ký + Hỗ trợ cùng một người: **kết luận cũ trong log chạy («hệ cho chọn ở cùng form») KHÔNG đáng tin** — ô Hỗ trợ chỉ còn 1 người, nghĩa là hệ có thể không cho chọn; cần kiểm lại.

## PASS (24)
`TSP_06 15 19 20 26 27 30 33 34 37 46 47 58 73 74 75 78 81 88 90 97 106 112` · `TSP_155`
Lưu ý: `TSP_88` PASS vì chọn lần hai thay thế lần một (chỉ giữ 1). `TSP_97` chỉ kiểm có khách mời được chọn, chưa đếm đúng 2.

## Dọn dẹp
Sót 0. Mọi tiêu đề `QA-AUTOTEST P2_A* 202610122216`; riêng `TSP_33` (tiêu đề có khoảng trắng đầu) dọn bằng `contains` rồi API xóa.

## Bài học
- Cờ trùng chuỗi giữa 2 case liền nhau không áp cho case validation (cùng chữ báo lỗi hợp lệ).
- Sau mỗi `pick` phải đọc lại giá trị ô trước khi kết luận về danh sách/loại trừ (TSP_86, 99, 101).
- Ngăn nhóm quá giờ chạy ngầm: đã sửa runner — quá 40 phút thì dừng tiến trình.
