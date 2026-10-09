<!-- out: blueprint_wave6_GiayMoi-SoDo-KetLuan-ThuVien_20261008.md -->
# Blueprint wave 6 — Giấy mời & Email · Sơ đồ chỗ ngồi · Kết luận · Thư viện tài liệu (hệ iMeeting)

> `gen-testcase` mode manual · Morgan · 2026-10-08 · 🚪 **Cổng 2 — QA ủy quyền (D-30)**: Trang yêu cầu sinh trọn wave 6 và 7
> không chờ duyệt (2026-10-08 19:10). Lựa chọn mặc định đã áp ghi ở D-30; QA đổi được bất kỳ lúc nào (sửa gia tăng, K-06).
> Cổng nghiệp vụ **không** được ủy quyền: chỗ spec mơ hồ / thiếu số vẫn `PENDING`, case `Blocked`, câu hỏi ở `pending/`.
> Kế hoạch: `KE-HOACH-PHAM-VI_20261006.md` §4 wave 6 = sheet 08 · 11 · 17 · 20.
> Cây sinh từ `tc-data/w6-plan.js` + `w6-plan-gme.js` · `w6-plan-sdc.js` · `w6-plan-kl.js` · `w6-plan-tvt.js` — ID và số đếm lấy từ đó (R-53).
> Render lại: `node tc-data/render-blueprint.js 6`. Kiểm bộ TC: `node tc-data/w6-check.js`.

## 0. Nguồn & dấu vân tay

| Nguồn | Nội dung | Source Type |
|---|---|---|
| `Module Họp không giấy/[Test report - Meeting] Cấu hình phiên họp.xlsx` — sheet «Cấu hình gửi Email/SMS» (CHGES_1–150) · «Giấy mời trong phiên họp» (BMTPH_1–111) · «Sơ đồ chỗ ngồi» (cấu hình) | sheet Giấy mời & Email, Sơ đồ (cấu hình) | FSD (report khách — UI cũ) |
| `[Test report - Tham du] Sơ đồ chỗ ngồi.xlsx` · `[Test Report - Meeting] Màn hình tham dự phiên họp.xlsx` — «Sơ đồ chỗ ngồi», «Kết luận» (KL_1–154) | sơ đồ trong phòng, kết luận | FSD (report khách — UI cũ) |
| `Thao tác cho từng thành phần tham gia.xlsx` (quyền theo vai trò) · `Module Họp Không Giấy.xlsx` (danh mục UC, ưu tiên) | quyền xem / thêm / sửa / xóa kết luận, sơ đồ | BR |
| `decisions.md` D-01…D-30 · `README.md` · `pending/README.md` · `defects/BUG-LIST.md` (L-02 ADO #7982) · blueprint wave 1–5 | vai trò, câu đang mở, lỗi đang mở, case đã có | BR / tham chiếu |
| **Khảo sát UI wave 6** `results/survey-wave6-2026-10-08T11-42-46/BAO-CAO-KHAO-SAT.md` (2 lượt) | nhãn, nút, toast, `accept`, API ghi trên iMeeting | **Observed** — không tự dùng để chấm Fail |
| `checklist_case_theo_loai_control.md` · `learnings.md` (R-01…R-75) | case bắt buộc theo control | Checklist |
| `shared/upload-fixtures/` | file mẫu đúng / sai / rỗng / đổi đuôi cho giấy mời, sơ đồ, thư viện | Dữ liệu thăm dò dùng chung (D-03) |

**Dấu vân tay quan sát (E-02):** `https://hopkhonggiay.ddns.net` · bundle `assets/app-ByPqDl1K.js` · 2026-10-08 11:42 và 11:58 UTC ·
`admin_A`, `chu_tri`, `thanh_vien` · tag `QA-AUTOTEST W6KS <RUN>` · dọn xong, đọc lại 0 phiên / 0 tệp thư viện. Lá theo khảo sát gắn `[Observed KS 2026-10-08]`.

⚠ **FAIL tiềm năng (chưa log — H-02, QA quyết):** toast «Không thể tải danh sách biểu mẫu» ở tab Kết luận · nhãn «Thư kí» ở popup Sắp
xếp chỗ ngồi · «Quản lý phòng họp» mở form Thêm mới phòng · thanh_vien thấy Duyệt / Hủy duyệt ở Thư viện · danh sách giấy mời ở màn
chờ rỗng ở lần mở thứ hai.

⚠ **Chưa quan sát được:** sidebar mẫu email và trình soạn email (công tắc Gửi Email tắt) · popup sơ đồ trong phòng · tạo / sửa / xóa
kết luận và Tạo văn bản kết luận · thao tác bên trong Thư viện cá nhân (tạo thư mục, tải lên thành công, Đổi tên, Chia sẻ, Duyệt) ·
mọi thứ cần phiên «Đang diễn ra» (L-02).

## 1. Quy ước chung cho cả wave

- **Dữ liệu (R-38, R-54):** phiên / phòng / tệp / thư mục mang `QA-AUTOTEST <MÃ> <RUN_ID> …`, hậu tố sau `<RUN_ID>`. Mỗi case tạo dữ liệu riêng.
- **Dựng phiên:** Công bố thẳng (D-25) — form wave 2 hoặc `POST /api/meeting-config/create-and-approve-publish`. Thành phần chuẩn D-22:
  Chủ trì `chu_tri` · Thư ký `thu_ky` · Thành viên `thanh_vien` · Hỗ trợ `ho_tro`.
- **Phòng có sơ đồ (D-30 mục 6):** case tự tạo phòng `QA-AUTOTEST <MÃ> <RUN_ID> Phòng` kèm ảnh sơ đồ, xóa sau case — không sửa phòng dùng chung.
- **Phòng họp:** chủ trì / thư ký vào được khi phiên «Công bố»; bước cần «Đang diễn ra» hoặc thành viên vào phòng → Blocked theo L-02 (E-05).
- **Sau case (D-01, D-02):** xóa phiên (`deletes` → 403 thì `cancel-request-publish` → `deletes`), phòng, tệp / thư mục thư viện (cả Thư viện
  cá nhân và dùng chung), tìm lại `QA-AUTOTEST <MÃ> <RUN_ID>` → 0; còn → `CLEANUP_FAILED`.
- **Gửi Email thật:** không Lưu phiên khi bật «Gửi Email» trừ case có tiền quyết hộp thư test (thiếu → Blocked).
- **Bảo mật (R-43):** lá `[security]` (XSS, API trái quyền) chỉ chạy khi gọi tên lane security.
- **Spec UI cũ:** lệch UI ghi «Spec mismatch», không tự kết luận bug. Chính tả sai chấm FAIL (D-29). Ngưỡng không ghi → ⊘0, ghi số đo.
- **Rich text (D-30 mục 4):** bảng định dạng của Email và Kết luận gộp theo nhóm công cụ; mỗi lá ghi dải mã spec đã gộp.
- **Priority:** P0 luồng chính + chặn trái quyền · P1 BR chính, quyền theo vai trò, biên có số trong spec · P2 hành vi thường · P3 giao diện / ghi nhận.

---

## 2. Sheet «Giấy mời & Email» — prefix `HKG_GME_` — **{{N_GME}} TC**

{{SHEET_GME}}

---

## 3. Sheet «Sơ đồ chỗ ngồi» — prefix `HKG_SDC_` — **{{N_SDC}} TC**

{{SHEET_SDC}}

---

## 4. Sheet «Kết luận» — prefix `HKG_KL_` — **{{N_KL}} TC**

{{SHEET_KL}}

---

## 5. Sheet «Thư viện tài liệu» — prefix `HKG_TVT_` — **{{N_TVT}} TC**

{{SHEET_TVT}}

---

## 6. Tổng

{{TONG}}

## 7. Câu hỏi mới (ghi `pending/README.md`)

| Mã | Câu hỏi | Lá chịu ảnh hưởng | Cần ai |
|---|---|---|---|
{{QUESTIONS}}

## 8. Câu hỏi cũ tái dùng (R-29 — đã nối ID wave 6 vào «Điền vào»)

| Mã | Chủ đề | Lá wave 6 |
|---|---|---|
{{REUSED}}

## 9. Thứ tự sinh & charter

Sinh theo thứ tự sheet 2 → 5; mỗi sheet một charter ET (`charters_wave6_20261008.md`). Jordan review chạy sau khi đủ 4 sheet
(`JORDAN-REVIEW_wave6_20261008.md`); theo D-30 mục 8, phát hiện có nội dung thay thế cụ thể được áp ngay, phát hiện đòi nghiệp vụ → `pending/`.
