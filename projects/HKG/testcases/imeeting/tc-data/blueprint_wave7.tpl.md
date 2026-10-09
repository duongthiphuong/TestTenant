<!-- out: blueprint_wave7_DangNhap-TrangChu-Lich-NhanTin-PhanQuyen_20261008.md -->
# Blueprint wave 7 — Đăng nhập · Trang chủ · Lịch họp · Nhắn tin & Hỗ trợ · Phân quyền tổng (hệ iMeeting)

> `gen-testcase` mode manual · Morgan · 2026-10-08 · 🚪 **Cổng 2 — QA ủy quyền (D-30)**: Trang yêu cầu sinh trọn wave 6 và 7
> không chờ duyệt (2026-10-08 19:10). Lựa chọn mặc định đã áp ghi ở D-30; QA đổi được bất kỳ lúc nào (sửa gia tăng, K-06).
> Cổng nghiệp vụ **không** được ủy quyền: chỗ spec mơ hồ / thiếu số vẫn `PENDING`, case `Blocked`, câu hỏi ở `pending/`.
> Kế hoạch: `KE-HOACH-PHAM-VI_20261006.md` §4 wave 7 = sheet 01 · 02 · 21 · 22 · 23.
> Cây sinh từ `tc-data/w7-plan.js` + `w7-plan-dn.js` · `w7-plan-tch.js` · `w7-plan-lh.js` · `w7-plan-nth.js` · `w7-plan-pq.js` — ID và số đếm lấy từ đó (R-53).
> Render lại: `node tc-data/render-blueprint.js 7`. Kiểm bộ TC: `node tc-data/w7-check.js`.

## 0. Nguồn & dấu vân tay

| Nguồn | Nội dung | Source Type |
|---|---|---|
| `UC lịch họp.docx` · `Module Họp Không Giấy.xlsx` — sheet «Quản lý lịch cá nhân», «Quản lý lịch đơn vị», «Tham gia phiên họp» (Nhắn tin, Hỗ trợ) | Lịch họp, Nhắn tin & Hỗ trợ | FSD (report khách — UI cũ) |
| `Thao tác cho từng thành phần tham gia.xlsx` (màn chờ · màn quản trị · màn tham gia · phân tích ủy quyền) | ma trận quyền theo thành phần phiên | BR |
| `.claude/skills/gen-testcase/references/authz-depth.md` | AUTHZ 3 lớp: UI ẩn · route chặn · API chặn | Checklist |
| `testcases/IMPACT-iMeeting-20261006.md` | menu theo vai trò, màn quản trị trang trắng với người không có quyền, nhãn lịch tiếng Anh | Ghi chép QA |
| Figma mobile `docs/figma/hop-khong-giay-mobile.md` · `REVIEW-mobile-vs-desktop.md` | Đăng nhập, Quên mật khẩu, Trang chủ — **thiết kế mobile**, chỉ tham khảo nhãn | Design (không chấm) |
| `decisions.md` D-01…D-30 · `README.md` · `pending/README.md` · `defects/BUG-LIST.md` (L-02 ADO #7982) · blueprint wave 1–6 | vai trò, câu đang mở, lỗi đang mở, case đã có | BR / tham chiếu |
| Khảo sát UI wave 4–6 `results/survey-wave{4,5,6}-*/BAO-CAO-KHAO-SAT.md` | menu, thanh công cụ phòng, nhãn Lịch cá nhân | **Observed** — không tự dùng để chấm Fail |
| `checklist_case_theo_loai_control.md` · `learnings.md` | case bắt buộc theo control | Checklist |

**Dấu vân tay quan sát (E-02):** ⚠ **chưa có khảo sát UI riêng cho wave 7** — server `https://hopkhonggiay.ddns.net` timeout từ 19:20 đến
lúc sinh (2026-10-08). Script `projects/HKG/survey-wave7.js` sẵn sàng (đăng nhập ẩn danh / tên không tồn tại, trang chủ 8 alias, ma trận
route, lịch, nhắn tin, hỗ trợ); chạy khi server lên rồi cập nhật gia tăng (K-06). Nhãn chỉ gắn Observed khi có trong báo cáo khảo sát wave 4–6.

## 1. Quy ước chung cho cả wave

- **Dữ liệu (R-38, R-54):** phiên / lịch đơn vị / tin nhắn / yêu cầu hỗ trợ mang `QA-AUTOTEST <MÃ> <RUN_ID> …`, hậu tố sau `<RUN_ID>`.
- **Tài khoản thật:** không nhập sai mật khẩu trên tài khoản thật (nguy cơ khóa) — dò lỗi đăng nhập bằng tên không tồn tại; ngưỡng khóa và
  thời gian hết phiên không có trong spec → PENDING, không tự đặt số (K-01).
- **Dựng phiên:** Công bố thẳng (D-25). Thành phần chuẩn D-22: Chủ trì `chu_tri` · Thư ký `thu_ky` · Thành viên `thanh_vien` · Hỗ trợ `ho_tro`.
- **Phòng họp:** chủ trì vào được khi phiên «Công bố»; bước cần «Đang diễn ra» hoặc người khác vào phòng → Blocked theo L-02 (E-05).
- **Sau case (D-01, D-02):** xóa phiên, lịch đơn vị QA; tin nhắn / yêu cầu hỗ trợ không xóa riêng được thì dọn bằng xóa phiên; tìm lại → 0; còn → `CLEANUP_FAILED`.
- **Bảo mật (R-43):** lá `[security]` (XSS, SQLi, token sau đăng xuất, API trái quyền) chỉ chạy khi gọi tên lane security.
- **Phân quyền:** case AUTHZ đã có ở sheet trước được trỏ ID, không lặp; sheet «Phân quyền tổng» là ma trận tổng phần chưa phủ.
- **Spec UI cũ:** lệch UI ghi «Spec mismatch». Chính tả sai chấm FAIL (D-29). Ngưỡng không ghi → ⊘0, ghi số đo.
- **Priority:** P0 luồng chính + chặn trái quyền · P1 BR chính, quyền theo vai trò, biên có số trong spec · P2 hành vi thường · P3 giao diện / ghi nhận.

---

## 2. Sheet «Đăng nhập» — prefix `HKG_DN_` — **{{N_DN}} TC**

{{SHEET_DN}}

---

## 3. Sheet «Trang chủ» — prefix `HKG_TCH_` — **{{N_TCH}} TC**

{{SHEET_TCH}}

---

## 4. Sheet «Lịch họp» — prefix `HKG_LH_` — **{{N_LH}} TC**

{{SHEET_LH}}

---

## 5. Sheet «Nhắn tin & Hỗ trợ» — prefix `HKG_NTH_` — **{{N_NTH}} TC**

{{SHEET_NTH}}

---

## 6. Sheet «Phân quyền tổng» — prefix `HKG_PQ_` — **{{N_PQ}} TC**

{{SHEET_PQ}}

---

## 7. Tổng

{{TONG}}

## 8. Câu hỏi mới (ghi `pending/README.md`)

| Mã | Câu hỏi | Lá chịu ảnh hưởng | Cần ai |
|---|---|---|---|
{{QUESTIONS}}

## 9. Câu hỏi cũ tái dùng (R-29 — đã nối ID wave 7 vào «Điền vào»)

| Mã | Chủ đề | Lá wave 7 |
|---|---|---|
{{REUSED}}

## 10. Thứ tự sinh & charter

Sinh theo thứ tự sheet 2 → 6; mỗi sheet một charter ET (`charters_wave7_20261009.md`). Jordan review chạy sau khi đủ 5 sheet
(`JORDAN-REVIEW_wave7_20261009.md`); theo D-30 mục 8, phát hiện có nội dung thay thế cụ thể được áp ngay, phát hiện đòi nghiệp vụ → `pending/`.
