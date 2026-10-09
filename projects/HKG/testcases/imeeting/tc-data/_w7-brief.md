# Giao việc wave 7 — sinh plan + test case cho MỘT sheet (agent con)

Kho kiểm thử HKG (hệ iMeeting `https://hopkhonggiay.ddns.net`). Bạn sinh **cây blueprint (plan)** và **test case manual** cho đúng
một sheet được giao, theo y hệt khuôn của wave 5 / wave 6. Không chạy test trên hệ thật, không gọi API, không đăng nhập.

QA (Trang) đã **ủy quyền bỏ cổng 2** cho wave 6 và 7 (D-30 trong `projects/HKG/decisions.md` — đọc mục đó). Cổng nghiệp vụ vẫn
còn: chỗ spec mơ hồ / thiếu số → `[PENDING …]`, case `Blocked`, **không tự chọn ngưỡng**, không bịa dữ liệu nghiệp vụ (K-01).

## Đọc trước (bắt buộc, đọc thật — không làm theo trí nhớ)

1. `AGENTS.md` (luật K/E/D/H) · `projects/HKG/decisions.md` (D-01…D-30) · `projects/HKG/README.md` (vai trò, alias, menu) ·
   `projects/HKG/pending/README.md` (câu hỏi đang mở — **tái dùng** mã cũ nếu đúng ý, R-29).
2. `.claude/skills/gen-testcase/references/tc-format.md` · `techniques.md` · `learnings.md` (luật R-01…R-75 — đặc biệt R-08
   priority, R-13, R-17, R-29, R-38, R-43, R-45, R-49, R-53, R-54, R-55, R-59, R-60, R-69, R-71, R-72, R-74, R-75) ·
   `checklist_case_theo_loai_control.md` (mỗi control đã chọn phải phủ **trọn mục checklist** của loại control đó).
3. Khuôn mẫu — đọc để bắt chước cấu trúc và giọng văn: `tc-data/w6-plan-kl.js` (plan) · `kl-chung.js`, `kl-a.js`, `kl.js` (TC) ·
   `_w6.js`, `_w5.js`, `_w3.js`, `_chung.js` (helper) · đoạn blueprint mẫu `tc-data/w6-bp-kl.md`.
4. Khung wave 7 đã dựng sẵn: `tc-data/_w7.js` (MAP từ plan, `k`, `t`, mọi helper của `_w6`/`_w5`) · `tc-data/w7-plan.js` ·
   `tc-data/w7-check.js`.
5. Khảo sát UI — **chỉ** nhãn có trong các báo cáo dưới đây mới được gắn `[Observed KS <ngày>]` (R-75). Nhãn spec nói mà khảo sát
   chưa thấy → viết theo spec, ghi «chưa quan sát», nối `NHAN_KHAC`.
   - Wave 7: **chưa có** — server `hopkhonggiay.ddns.net` timeout từ 19:20 đến lúc giao việc (2026-10-08). Script khảo sát
     `projects/HKG/survey-wave7.js` sẽ chạy khi server lên; Morgan cập nhật gia tăng sau (K-06). Vì vậy: nhãn chỉ có trong spec /
     Figma / IMPACT → ghi «chưa quan sát» + `NHAN_KHAC`; **không** gắn Observed.
   - Báo cáo khảo sát UI mới đã có (2026-10-08): `projects/HKG/results/survey-wave4-*/`, `survey-wave5-*/`, `survey-wave6-*/BAO-CAO-KHAO-SAT.md`.
     Kết quả trong `projects/HKG/results/` trước 2026-10 là **UI cũ** (thư mục `testcases/_luu-tru-UI-cu/`) — không dùng làm Observed.
   - Tác động UI mới: `projects/HKG/testcases/IMPACT-iMeeting-20261006.md` (menu theo vai trò, màn quản trị của người không có quyền
     hiện trang trắng, nhãn lịch tiếng Anh…) — đây là ghi chép của QA, dùng làm căn cứ «đã biết», trích rõ nguồn.
   - Figma: `projects/HKG/docs/figma/hop-khong-giay-mobile.md`, `REVIEW-mobile-vs-desktop.md` — thiết kế **mobile**; phạm vi đợt này là
     web, chỉ dùng tham khảo nhãn, lệch thì không chấm.
   - Đã có từ trước (dùng khi wave 7 chưa thấy): `projects/HKG/results/survey-wave6-2026-10-08T11-42-46/BAO-CAO-KHAO-SAT.md` §6
     (thanh công cụ phòng, popup «Rời phiên họp», nhãn Lịch cá nhân, menu) và các báo cáo khảo sát wave 4, 5 trong `projects/HKG/results/survey-wave*/`.
6. Spec: `%TEMP%\w7-spec.md` (trích từ `projects/HKG/docs/`: UC lịch họp, sheet «Quản lý lịch cá nhân», «Quản lý lịch đơn vị»,
   «Tham gia phiên họp» dòng Nhắn tin / Hỗ trợ, «Thao tác cho từng thành phần tham gia» — ma trận quyền). Report khách viết cho
   **UI cũ** → lệch UI mới thì «Spec mismatch», không tự chấm Fail. Phần riêng của sheet ghi ở «Sheet của bạn».

## Sản phẩm

| File (trong `projects/HKG/testcases/imeeting/tc-data/`) | Nội dung |
|---|---|
| `w7-plan-<mã>.js` | `module.exports = S('<PREFIX>', '<Tên sheet>', [U(…, [B(tag, tên nhánh, [[mô tả lá, 'P0..P3', 'ghi chú: ref spec · ★happy · [Observed KS …] · [PENDING Q-HKG-n] · [security] · Spec mismatch', kỹ thuật riêng?], …])])])` — y khuôn `w6-plan-kl.js`. Tag nhánh ∈ EP · BVA · DT · ST · EG · CL · AUTHZ (có thể `CL/EG`). |
| `<mã>.js` (+ `<mã>-a.js`, `<mã>-b.js` nếu > ~60 case; helper riêng của sheet để ở `<mã>-chung.js`) | mảng TC dựng bằng `t(id, tên, tiền quyết[], test data, items[], coverage)` từ `_w7`; **thứ tự và ID khớp plan**. `<mã>.js` chỉ gom, **không** biến đổi chữ. |
| `w7-q-<mã>.json` | câu hỏi MỚI: `[{"code":"Q-NEW-<MÃ>-1","q":"câu hỏi đầy đủ, tiếng Việt có dấu, nêu 2 phương án nếu có","owner":"BA / Dev / PO","dien":"chỗ cần điền"}]`. Trong plan và TC dùng đúng chuỗi `Q-NEW-<MÃ>-n` (Morgan đổi sang `Q-HKG-…` sau). **Câu cũ đúng ý → dùng mã cũ, không tạo mới.** |
| `w7-bp-<mã>.md` | đoạn blueprint của sheet: dòng đầu `## Sheet <số> · <tên> (\`<PREFIX>\`)`, rồi `### Business rule` (BR-xx · nội dung · nguồn) · bảng quyết định nếu có · `### Cây` chỉ ghi `{{TREE}}` · `### Ma trận kỹ thuật` chỉ ghi `{{TECH}}` · `### Bảng happy path` · `### Ma trận control` · `### Ranh giới với sheet khác` · `### Đề xuất GỘP / BỎ` (đã áp theo D-30) · `### Ngoài phạm vi`. Tham chiếu lá bằng ID thật. |

## Luật viết (tóm tắt — chi tiết ở learnings.md)

- **Tiếng Việt UTF-8 có dấu** ở mọi chữ (trừ tên kỹ thuật). Không email thật, không mật khẩu, chỉ alias (`admin_A`, `chu_tri`,
  `thu_ky`, `thanh_vien`, `ho_tro`, `quan_ly`, `nguoi_duyet_tl`, `nguoi_uy_quyen`).
- Mỗi case tự tạo dữ liệu `QA-AUTOTEST <MA> <RUN_ID> …` (R-38, R-54: hậu tố SAU `<RUN_ID>`), **bước cuối là dọn** + đọc lại
  (D-01, D-02); case chỉ mở màn thì testData ghi «Không tạo dữ liệu…».
- Mỗi bước một hành động; kỳ vọng cụ thể, có chữ thật / mã HTTP / DOM / URL; không «hiển thị đúng», «hoạt động bình thường».
- Ngưỡng spec không ghi → «ghi nhận số đo», `⊘0`, gắn câu hỏi; **không** tự đặt số (số lần sai mật khẩu trước khi khóa, thời gian
  hết phiên đăng nhập, độ dài tin nhắn… đều là ngưỡng). Chuỗi dài, emoji, `<script>` là dữ liệu thăm dò — bắt buộc sinh (K-02).
- Lỗi chính tả trên UI → Failed (D-29). Nhãn spec ≠ nhãn UI → «Spec mismatch», ghi nhận.
- XSS / gọi API trái quyền → `[security]` ở ghi chú lá, tiền quyết `LANE_SEC`.
- Phòng họp cần «Đang diễn ra» / người dự vào phòng mà không đạt do L-02 → tiền quyết `L02`, Blocked (E-05).
- **Cấm trong bước:** nhập sai mật khẩu trên tài khoản thật (nguy cơ khóa — chỉ dùng tên đăng nhập không tồn tại dạng
  `qa_autotest_khong_ton_tai_<RUN_ID>`); gửi tin nhắn / yêu cầu hỗ trợ không mang tiền tố `QA-AUTOTEST`; Lưu phiên khi «Gửi Email» Bật;
  thêm / sửa / xóa lịch đơn vị không mang tiền tố.
- Priority (R-08): P0 luồng chính + chặn trái quyền · P1 BR chính / biên có số trong spec · P2 hành vi thường · P3 giao diện / ghi nhận.
- Coverage (cột cuối của `t`) ∈ Happy path · Positive · Negative · Boundary · UI · Security · Exploratory.
- Không sửa file nào ngoài các file của sheet bạn (không sửa `_w7.js`, `w7-plan.js`, file sheet khác, `pending/`, `decisions.md`).
- Không lặp case đã có ở sheet cũ — trỏ tới ID cũ (vd quyền vào form phiên đã phủ ở `HKG_TSP_`, vào phòng ở `HKG_MC_` / `HKG_DHP_`,
  Rời phòng ở `HKG_DHP_`). Grep `tc-data/*.js` trước khi viết lá trùng chủ đề.

## Kiểm trước khi trả

```
node projects/HKG/testcases/imeeting/tc-data/w7-check.js --cho-tam <mã>
```
phải ra `✓ <mã> N/N` và exit 0 (cảnh báo «w7-plan bỏ qua» của sheet khác thì kệ). Lỗi → sửa đến khi sạch.

## Trả về (tin nhắn cuối, ngắn)

Số lá theo P0/P1/P2/P3 · số lá PENDING · danh sách câu hỏi mới (mã tạm + một dòng) · mã câu hỏi cũ đã tái dùng · các
FAIL tiềm năng phát hiện từ khảo sát · những gì không phủ được và vì sao. Không dán lại nội dung file.
