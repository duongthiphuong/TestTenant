# Giao việc sửa sau Jordan W7 — một sheet / lượt

QA (Trang) ủy quyền cho wave 7: **áp mọi phát hiện Jordan có nội dung thay thế cụ thể**, không chờ chọn (D-30 mục 8 trong
`projects/HKG/decisions.md`). Phát hiện cần nghiệp vụ quyết **không** tự quyết — Morgan chuyển vào `pending/`.

## Đọc
1. `tc-data/w7-jordan-<mã>.md` — danh sách phát hiện của sheet bạn.
2. `tc-data/_w7-brief.md` (luật viết của wave 7) · `.claude/skills/gen-testcase/references/learnings.md` (R-xx) · `tc-format.md`.
3. Nguồn sheet: `w7-plan-<mã>.js`, `<mã>-chung.js`, `<mã>-a.js`, `<mã>-b.js`; helper chung `_w7.js` / `_w5.js` (chỉ đọc).

## Làm
- Mục «Phát hiện» (#1..): sửa đúng nội dung thay thế Jordan ghi, ở đúng ID đó. Sửa helper trong `<mã>-chung.js` nếu Jordan chỉ ra
  helper (một lần sửa phủ nhiều case). Thấy nội dung thay thế sai sự thật (mâu thuẫn báo cáo khảo sát / spec / decisions) → **không áp**,
  ghi lý do trong tin nhắn trả về.
- **Không sửa `_w7.js`, `_w5.js`, `pending/`, `decisions.md`, sheet khác.** Phát hiện cần sửa helper chung → chép helper thành bản cục bộ
  trong `<mã>-chung.js` rồi sửa ở đó, ghi lại trong tin nhắn trả về.
- Mục «Cần nghiệp vụ quyết»: không sửa TC trừ khi phát hiện có vế an toàn dữ liệu làm được ngay (vd giới hạn dọn chỉ trong tiền tố
  `QA-AUTOTEST`) — làm vế đó. Phần còn lại để Morgan đưa vào `pending/`. Câu hỏi mới cần mã → dùng `Q-NEW-<MÃ>-<n>` nối tiếp số lớn nhất
  ở `w7-q-<mã>.json` (vd đã có 10 câu thì bắt đầu 11) và **thêm** vào `w7-q-<mã>.json` với trường `"code","q","owner","dien"`.
- Mục «TC phát sinh»: **thêm cuối plan** (R-64: không đánh số lại lá cũ) — thêm một UC mới cuối `w7-plan-<mã>.js`, ví dụ
  `U('UC-xx Bổ sung sau review Jordan W7', [B(...)])`, rồi viết TC tương ứng ở **cuối** `<mã>-b.js` (ID nối tiếp).
- Phát hiện về `pending/README.md` thiếu câu Q-HKG-230…257: bỏ qua — Morgan chạy `finalize-questions.js pending` sau.
- Giữ tiếng Việt có dấu, alias, không email / mật khẩu, không tự đặt ngưỡng (K-01).

## Kiểm
```
node projects/HKG/testcases/imeeting/tc-data/w7-check.js <mã>
```
phải `✓ <mã> N/N`, exit 0. Câu hỏi mới vừa thêm làm check báo «mã câu hỏi tạm» thì chấp nhận — chỉ được còn đúng lỗi đó, ghi rõ số case.

## Trả về (ngắn)
Bảng: số phát hiện đã áp / không áp (kèm lý do từng cái không áp) · số TC mới (ID) · câu hỏi mới (mã tạm + một dòng) · các mục
«Cần nghiệp vụ quyết» còn lại (số # + câu hỏi đề xuất một dòng) để Morgan đưa vào pending.

## Ghi chú riêng wave 7
- **Lượt trước bị dừng giữa chừng:** file của sheet có thể đã sửa dở một phần (vd plan thêm lá mới nhưng TC chưa viết; helper đổi chữ ký nhưng lời gọi chưa cập nhật). Đọc trạng thái hiện tại, với từng phát hiện kiểm xem đã áp chưa rồi mới áp phần còn thiếu; đừng áp hai lần. Đầu tiên chạy lệnh kiểm để thấy hiện trạng.
- Mã câu hỏi trong TC/plan/`w7-q-<mã>.json` hiện có hai loại: `Q-HKG-n` (đã đánh mã chính thức — wave 7 dùng Q-HKG-230…257; giữ nguyên) và `Q-NEW-<MÃ>-n` còn sót trong `w7-q-<mã>.json` (bản gốc, đừng đổi). Câu mới sau review dùng `Q-NEW-<MÃ>-<n>` với n lớn hơn mọi n đã có trong `w7-q-<mã>.json`.
- Lệnh kiểm: `node projects/HKG/testcases/imeeting/tc-data/w7-check.js --cho-tam <mã>`.
- Không đọc cả file lớn (spec 71KB, learnings): Grep + Read theo offset. Ghi file ngay khi sửa xong từng phần.
- Không sửa `w7-plan.js`, `w7-check.js`, `_w7.js`, `w7-jordan-*.md`, `w7-questions.json`.
