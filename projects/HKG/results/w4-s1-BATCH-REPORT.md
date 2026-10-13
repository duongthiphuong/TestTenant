# Báo cáo kiểm thử — HKG wave 4 · sheet «Tài liệu phiên - Chủ đề, duyệt» · P1–P3 (phần đã chạy)

## Dấu vân tay môi trường
- URL: https://hopkhonggiay.ddns.net · bundle `app-DGInWKRp.js` · alias admin_A (id các alias khác tra qua API)
- Ngày chạy: 12/10/2026 (các lượt `w4-s1-2026-10-12T11-35-10` … `w4-s1-2026-10-12T14-15-52`), script `projects/HKG/run-wave4-s1.js` + `w4-s1-more.js` + `w4-form.js`
- Cổng dụng cụ đo: selftest 29/29 trước mỗi lượt · Cổng môi trường: đạt (site 200)
- Cách lấy số: kết quả MỚI NHẤT của từng case; các lượt đầu bị lỗi dụng cụ (đã sửa) bị ghi đè — không trích số từ đó.

## Tổng quan (57 case đã chạy ở sheet này, trên 97 case P1–P3 không-Security)
- PASS: 47
- FAIL: 5
- CHƯA KẾT LUẬN: 4
- OBSERVED: 1

## Giới hạn của phép đo này
- Mới chạy các case chạy được trên **form «Cập nhật phiên họp»**. Chưa chạy: các case «trong phòng» (TLC_17, 66, 67, 84, 89–91), case dựa vào thanh_vien thêm tài liệu ở màn chờ (TLC_61, 65, 79, 81, 83, 85–88, 94–97, 102 — bị chặn bởi mâu thuẫn TLC_78/GCN_11, cần câu hỏi BA), popup «Tìm kiếm nâng cao» (TLC_52–55), TLC_01/99 (form Tạo mới, Q-HKG-148), TLC_04/05/07/72/92/93/100/101.
- **Security (TLC_29, 36, 50 + toàn bộ case Security của 4 sheet còn lại): chưa chạy** vì lane security chưa được gọi tên.
- **4 sheet còn lại chưa chạy:** Tệp/nhóm · Quản trị phiên · Trong phiên - Tài liệu · Ghi chú & TL cá nhân (khoảng 430 case P1–P3).
- Telex (TLC_32): headless không có IME → vế bỏ dấu không chấm được.

## FAIL tiềm năng (Potential Failure — chưa phải bug, QA xác nhận trước khi log, H-02)
- **TLC_18** (P2): ✗ Đóng khi có thay đổi → hộp hỏi hủy thay đổi (Observed) · ✓ Mở lại không có chủ đề · ✓ Thêm chủ đề rồi F5 → không có chủ đề
- **TLC_19** (P3): ✗ Đóng khi thêm CĐ2 chưa lưu → hỏi xác nhận
- **TLC_21** (P2): ✗ Không có toast thành công (Cập nhật phiên họp thành công) · ✗ Không lưu chủ đề tên khoảng trắng (API 1)
- **TLC_22** (P3): ✗ Toast thành công · ✗ Đã cắt khoảng trắng đầu/cuối (API: « QA-AUTOTEST TLC_22 202610121911 CĐ1 »)
- **TLC_23** (P1): ✓ Ô nhận đủ 256 (độ dài 256) · ✗ Toast thành công (Cập nhật phiên họp thất bại: Có một lỗi nội bộ xảy ra trong quá trình thực hiện yêu cầu của bạn!) · ✗ Lưu đủ 256, khớp từng ký tự (không có)

## Phát hiện ngoài danh sách case
1. **Tên chủ đề lưu trễ (race):** gõ tên rồi bấm Lưu trong khoảng 1 s → toast «Tên chủ đề không được để trống», chủ đề mất; chờ ≥3 s thì lưu bình thường. Nhịp thao tác của người thật thường đủ; nhưng người gõ nhanh rồi Lưu ngay sẽ gặp. Chưa phân loại (Unknown).
2. **TLC_18/19:** nhấn «Đóng» khi có chủ đề chưa lưu → form đóng thẳng, không hộp hỏi hủy thay đổi (khảo sát 08/10 từng thấy hộp). Cần QA kiểm tay.
3. **TLC_21:** tên chủ đề toàn khoảng trắng vẫn lưu được (API 1 chủ đề), lặp lại 2/2 lượt.
4. **TLC_22:** tên có khoảng trắng đầu/cuối được lưu nguyên, không cắt. **TLC_23:** tên đúng 256 ký tự → server trả «Có một lỗi nội bộ».

## BLOCKED
- (không có)

## OBSERVED (spec chưa chốt — chỉ ghi nhận hành vi, không chấm)
- **TLC_51** (P3): không có vế nào chấm được

## CHƯA KẾT LUẬN (lỗi dụng cụ đã xác định)
- **TLC_41** (P1): Kéo thả CĐ3 lên đầu THÀNH CÔNG và thứ tự CĐ3, CĐ1, CĐ2 được lưu + giữ sau mở lại (đã chấm ✓); riêng việc đọc danh sách trong popup của dụng cụ lỗi → chưa kết luận vế «popup liệt kê».
- **TLC_42** (P2): Dụng cụ chưa đọc được thứ tự trong popup nên vế «kéo được» chưa kết luận; vế «Đóng popup → thứ tự cũ» ✓.
- **TLC_46** (P2): Lỗi dụng cụ (không bắt được toast / thao tác chọn lần hai); vế chọn 2 người duyệt chung ✓ nhưng chưa chạy trọn.
- **TLC_68** (P3): Lỗi dụng cụ: sau khi tắt «Đồng bộ từ phiên họp» thao tác chọn người vào ô truy cập không để lại thẻ (ảnh sau-chon) — chưa biết do ứng dụng hay do cách chọn. Chưa kết luận.

## PASS
02 · 03 · 06 · 09 · 10 · 11 · 12 · 13 · 14 · 15 · 16 · 20 · 24 · 25 · 26 · 27 · 28 · 30 · 31 · 32 · 33 · 34 · 35 · 37 · 38 · 39 · 40 · 45 · 47 · 48 · 49 · 56 · 57 · 58 · 59 · 60 · 62 · 63 · 64 · 69 · 70 · 73 · 74 · 75 · 76 · 77 · 98

## Dọn dẹp
Mỗi case dựng và xóa phiên theo id, đọc lại 0 (D-01/D-02); quét tiền tố `QA-AUTOTEST TLC_` sau lượt đầu: 0 dòng. Phiên thăm dò (PROBE/EXP/DOM) đều đã xóa. Chưa quét tiền tố toàn cục sau lượt cuối.
