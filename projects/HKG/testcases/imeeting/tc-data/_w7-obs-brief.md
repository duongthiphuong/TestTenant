# Giao việc: cập nhật gia tăng wave 7 sau khảo sát UI (K-06) — một sheet / lượt

QA (Trang) đã duyệt: «ok làm đi» (2026-10-09) — áp mục §7 của báo cáo khảo sát vào sheet của bạn.
**Nguồn sự thật duy nhất:** `projects/HKG/results/survey-wave7-2026-10-09T08-33-21/BAO-CAO-KHAO-SAT.md` (đọc nguyên, ~10KB) + dữ liệu thô `results/survey-wave7-2026-10-09T08-33-21/RESULT.json` (lượt 1) và `results/survey-wave7-2026-10-09T09-32-44/RESULT.json` (lượt 2; hai thư mục `T09-14-29` và `T09-19-53` là INVALIDATED — không dùng). Ảnh trong `shots/`. Nhãn Observed dùng dạng `[Observed KS 2026-10-09]`.

## Luật
- Chỉ nhãn / hành vi có trong báo cáo hoặc RESULT.json mới được gắn Observed (R-75); chỗ báo cáo ghi «chưa kết luận» thì giữ «chưa quan sát».
- Giữ ID và thứ tự lá (R-53/R-64); không đổi số lá trừ khi báo cáo buộc (ghi rõ trong tin nhắn trả về). Không xóa PENDING mà câu hỏi chưa được trả lời đủ; chỉ **thu hẹp** khi báo cáo đã trả lời một phần.
- Không tự log bug (H-02): chỗ lệch spec / chữ tiếng Anh → giữ cách chấm hiện có (Spec mismatch / D-29), ghi «xem khảo sát 2026-10-09».
- Không sửa `_w7.js`, `w7-plan.js`, `w7-check.js`, `pending/`, `decisions.md`, sheet khác. Câu hỏi mới: `Q-NEW-<MÃ>-<n>` nối số lớn nhất trong `w7-q-<mã>.json`, thêm vào file đó. Câu cũ đã bị trả lời một phần: liệt kê trong tin nhắn trả về để Morgan ghi `pending/`.
- Tiếng Việt có dấu, alias, không mật khẩu / email thật. Ghi file ngay từng phần. Đừng đọc cả file lớn (spec 71KB, learnings) — Grep + Read theo offset.
- Kiểm: `node projects/HKG/testcases/imeeting/tc-data/w7-check.js --cho-tam <mã>` phải `✓`.

## Trả về (ngắn)
Bảng: lá đã đổi (ID + đổi gì) · lá đổi trạng thái (Blocked / Observed) · câu hỏi mới (mã tạm) · câu cũ cần Morgan thu hẹp · điều không áp được và vì sao.
