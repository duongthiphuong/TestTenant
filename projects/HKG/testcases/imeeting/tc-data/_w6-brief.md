# Giao việc wave 6 — sinh plan + test case cho MỘT sheet (agent con)

Kho kiểm thử HKG (hệ iMeeting `https://hopkhonggiay.ddns.net`). Bạn sinh **cây blueprint (plan)** và **test case manual** cho đúng
một sheet được giao, theo y hệt khuôn của wave 5. Không chạy test trên hệ thật, không gọi API, không đăng nhập.

QA (Trang) đã **ủy quyền bỏ cổng 2** cho wave 6 (D-30 trong `projects/HKG/decisions.md` — đọc mục đó). Cổng nghiệp vụ vẫn
còn: chỗ spec mơ hồ / thiếu số → `[PENDING …]`, case `Blocked`, **không tự chọn ngưỡng**, không bịa dữ liệu nghiệp vụ (K-01).

## Đọc trước (bắt buộc, đọc thật — không làm theo trí nhớ)

1. `AGENTS.md` (luật K/E/D/H) · `projects/HKG/decisions.md` (D-01…D-30) · `projects/HKG/README.md` §2 (vai trò) ·
   `projects/HKG/pending/README.md` (câu hỏi đang mở — **tái dùng** mã cũ nếu đúng ý, R-29).
2. `.claude/skills/gen-testcase/references/tc-format.md` · `techniques.md` · `learnings.md` (luật R-01…R-75 — đặc biệt R-08
   priority, R-13, R-17, R-29, R-38, R-43, R-45, R-49, R-53, R-54, R-55, R-60, R-69, R-71, R-72, R-74, R-75) ·
   `checklist_case_theo_loai_control.md` (mỗi control đã chọn phải phủ **trọn mục checklist** của loại control đó).
3. Khuôn mẫu wave 5 — đọc để bắt chước cấu trúc và giọng văn:
   `projects/HKG/testcases/imeeting/tc-data/w5-plan-mp.js` (plan) · `mp-a.js`, `mp-b.js`, `mp.js` (TC) · `_w5.js`, `_w3.js`,
   `_chung.js` (helper) · blueprint mẫu `projects/HKG/testcases/imeeting/blueprint_wave5_Phieu_20261008.md` (§2 sheet MP).
4. Khung wave 6 đã dựng sẵn: `tc-data/_w6.js` (MAP từ plan, `k`, `t`, mọi helper của `_w5` + `SUA_PHIEN`, `LUU_PHIEN`,
   `DON_PHIEN`, `DON_THU_VIEN`, `L02`) · `tc-data/w6-plan.js` · `tc-data/w6-check.js`.
5. Khảo sát UI wave 6: `projects/HKG/results/survey-wave6-2026-10-08T11-42-46/BAO-CAO-KHAO-SAT.md` — **chỉ** nhãn có trong báo
   cáo này mới được gắn `[Observed KS 2026-10-08]` (R-75). Nhãn spec nói mà khảo sát chưa thấy → viết theo spec, ghi
   «chưa quan sát», nhãn khác thì `NHAN_KHAC`.
6. Spec của sheet (report khách viết cho **UI cũ** → lệch UI mới thì «Spec mismatch», Observed không tự dùng để chấm Fail):
   file ghi trong phần «Sheet của bạn».

## Sản phẩm

| File (trong `projects/HKG/testcases/imeeting/tc-data/`) | Nội dung |
|---|---|
| `w6-plan-<mã>.js` | `module.exports = S('<PREFIX>', '<Tên sheet>', [U(…, [B(tag, tên nhánh, [[mô tả lá, 'P0..P3', 'ghi chú: ref spec · ★happy · [Observed KS 2026-10-08] · [PENDING Q-HKG-n] · [security] · Spec mismatch', kỹ thuật riêng?], …])])])` — y khuôn `w5-plan-mp.js`. Tag nhánh ∈ EP · BVA · DT · ST · EG · CL · AUTHZ (có thể `CL/EG`). |
| `<mã>.js` (+ `<mã>-a.js`, `<mã>-b.js` nếu > ~60 case) | mảng TC dựng bằng `t(id, tên, tiền quyết[], test data, items[], coverage)` từ `_w6`; **thứ tự và ID khớp plan** (ID tự đánh theo thứ tự lá: `<PREFIX>01`, `02`…). |
| `w6-q-<mã>.json` | câu hỏi MỚI: `[{"code":"Q-NEW-<MÃ>-1","q":"câu hỏi đầy đủ, tiếng Việt có dấu, nêu 2 phương án nếu có","owner":"BA / Dev / PO","dien":"chỗ cần điền (vd README §… hoặc cột Kỳ vọng HKG_xxx)"}]`. Trong plan và TC dùng đúng chuỗi `Q-NEW-<MÃ>-n` — Morgan sẽ đổi sang `Q-HKG-188+` sau. **Câu cũ đúng ý → dùng mã cũ `Q-HKG-n`, không tạo mới.** |
| `w6-bp-<mã>.md` | đoạn blueprint của sheet (UTF-8, tiếng Việt có dấu): `### Business rule` (bảng BR-xx · nội dung · nguồn) · bảng quyết định nếu có · `### Cây` chỉ ghi đúng dòng `{{TREE}}` · `### Ma trận kỹ thuật` chỉ ghi `{{TECH}}` · `### Bảng happy path` (bước → lá) · `### Ma trận control` (control · loại · mục checklist đã phủ · lá) · `### Ranh giới với sheet khác` · `### Đề xuất GỘP / BỎ` (đã áp theo D-30 — ghi rõ gộp gì vào lá nào) · `### Ngoài phạm vi`. Tham chiếu lá bằng ID thật. |

## Luật viết (tóm tắt — chi tiết ở learnings.md)

- **Tiếng Việt UTF-8 có dấu** ở mọi chữ (trừ tên kỹ thuật). Không email thật, không mật khẩu, chỉ alias (`admin_A`, `chu_tri`,
  `thu_ky`, `thanh_vien`, `ho_tro`, `quan_ly`, `nguoi_duyet_tl`, `nguoi_uy_quyen`).
- Mỗi case tự tạo dữ liệu `QA-AUTOTEST <MA> <RUN_ID> …` (R-38, R-54: hậu tố SAU `<RUN_ID>`), **bước cuối là dọn** + đọc lại
  (D-01, D-02) — dùng `DON_PHIEN`, `DON_THU_VIEN` hoặc câu dọn riêng; case chỉ mở màn thì testData ghi «Không tạo dữ liệu…».
- Mỗi bước một hành động; kỳ vọng cụ thể, có chữ thật / mã HTTP / DOM; không «hiển thị đúng», «hoạt động bình thường».
- Ngưỡng spec không ghi → «ghi nhận số đo», `⊘0`, gắn câu hỏi; **không** tự đặt số. Chuỗi 256/257/5000 ký tự, file 0 byte /
  đổi đuôi / >50MB là dữ liệu thăm dò — bắt buộc sinh (K-02); file mẫu ở `shared/upload-fixtures/data/` (helper `FX`).
- Lỗi chính tả trên UI → Failed (D-29). Nhãn spec ≠ nhãn UI → «Spec mismatch», ghi nhận, không kết luận bug.
- XSS / gọi API trái quyền → thêm `[security]` vào ghi chú lá, tiền quyết `LANE_SEC` (có sẵn trong `_w3`).
- Phòng họp «Đang diễn ra» không đạt được do L-02 → tiền quyết `L02`, kỳ vọng Blocked nếu bước dựng không đạt (E-05).
- Priority (R-08): P0 luồng chính + chặn trái quyền · P1 BR chính / biên có số trong spec · P2 hành vi thường · P3 giao diện / ghi nhận.
- Coverage (cột cuối của `t`) ∈ Happy path · Positive · Negative · Boundary · UI · Security · Exploratory (theo khuôn wave 5).
- Không sửa file nào ngoài các file của sheet bạn (không sửa `_w6.js`, `w6-plan.js`, file sheet khác, `pending/`, `decisions.md`).
  Thiếu helper → khai báo hằng cục bộ trong file TC của bạn.

## Kiểm trước khi trả

```
node projects/HKG/testcases/imeeting/tc-data/w6-check.js <mã>
```
phải ra `✓ <mã> N/N` và exit 0 (cảnh báo «w6-plan bỏ qua» của sheet khác thì kệ). Lỗi → sửa đến khi sạch.

## Trả về (tin nhắn cuối, ngắn)

Số lá theo P0/P1/P2/P3 · số lá PENDING · danh sách câu hỏi mới (mã tạm + một dòng) · mã câu hỏi cũ đã tái dùng · các
FAIL tiềm năng phát hiện từ khảo sát · những gì không phủ được và vì sao. Không dán lại nội dung file.
