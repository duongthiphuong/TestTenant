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

## 2. Sheet «Giấy mời & Email» — prefix `HKG_GME_` — **155 TC**

Nguồn: spec `CHGES_1–150` (Cấu hình gửi Email) · `BMTPH_1–111` (Giấy mời) · khảo sát `results/survey-wave6-2026-10-08T11-42-46/BAO-CAO-KHAO-SAT.md` §1–2.
Cổng 2 — QA ủy quyền theo D-30 (gộp rich text email theo nhóm công cụ; dòng Fail / Untest của spec vẫn thành lá).

### Business rule

| Mã | Nội dung | Nguồn |
|---|---|---|
| BR-01 | Khối «Giấy mời» nằm ở form phiên (tab «Thông tin phiên họp»): Tạo mới giấy mời · Tải lên giấy mời · tìm theo tên · bảng Tiêu đề · Hành động | BMTPH_1–7 · Observed KS §1 |
| BR-02 | Thêm / xóa giấy mời chỉ có hiệu lực khi Lưu phiên; «Đóng» hoặc tải lại trang không Lưu thì bỏ | BMTPH_34–37, BMTPH_55–56 |
| BR-03 | Tạo mới bằng trình soạn: «Lưu» → popup «Thông tin giấy mời», «Tên giấy mời *» bắt buộc | BMTPH_44–54 · Observed |
| BR-04 | «Cập nhật thông tin» cần đã chọn biểu mẫu; chưa chọn → «Vui lòng chọn biểu mẫu giấy mời!»; đã chọn → popup «Xác nhận cập nhật biểu mẫu» | BMTPH_50–53 |
| BR-05 | Chỉ giấy mời Word mới sửa nội dung được | BMTPH_57 |
| BR-06 | Tải lên: đuôi doc, docx, xlsx, pdf, pptx, txt, png, jpg, jpeg (UI thêm ppt), tối đa 50MB; ngoài danh sách → «Không đúng định dạng cho phép: …» | BMTPH_78–80, 110 · Observed |
| BR-07 | Tệp chọn vào «File chờ xác nhận (n)» (Xem · Tải xuống · Xóa), chỉ lên máy chủ khi «Xác nhận» | BMTPH_65–68 · Observed |
| BR-08 | Có thể chọn giấy mời từ thư viện tài liệu; đuôi không cho → chặn | BMTPH_69–71, 78, 111 |
| BR-09 | Xem trước toàn màn: tải về, toàn màn hình, < > khi nhiều giấy mời, công cụ ảnh | BMTPH_82–99 |
| BR-10 | Xóa giấy mời có popup xác nhận; Hủy giữ nguyên | BMTPH_101–103 |
| BR-11 | Thành phần phiên xem / tải giấy mời ở màn chờ | Observed KS §1 |
| BR-12 | Công tắc «Gửi Email»: Tắt ẩn trường email; Bật hiện Tiêu đề email (bắt buộc — trống / khoảng trắng → «Vui lòng không bỏ trống trường tiêu đề!»), Chọn mẫu email, trình soạn nội dung | CHGES_2, 15–16 |
| BR-13 | Chọn mẫu: thay tiêu đề + nội dung; chọn lại thì bỏ chọn; tìm không phân biệt HOA-thường; rỗng → «Không tìm thấy mẫu email» | CHGES_23–43 |
| BR-14 | Trình soạn nội dung email: mặc định Times New Roman, cỡ 13, căn trái; bộ công cụ định dạng | CHGES_44–148 |
| BR-15 | Không Lưu phiên khi «Gửi Email» Bật trừ case cố ý kiểm gửi mail có hộp thư test | Brief w6 · Q-HKG-25 |
| BR-17 | «Cập nhật thông tin» với biểu mẫu có trường tự động điền Thời gian bắt đầu, Thời gian kết thúc, Chủ trì, Thư ký, Tất cả nội dung họp của phiên; đổi thông tin phiên rồi cập nhật lại thì giấy mời theo giá trị mới | BMTPH_53–54, 72–73 |
| BR-16 | Sao chép phiên chép tất cả trừ Tiêu đề và phiếu | D-20 |

**Bảng quyết định — công tắc «Gửi Email» × hành động (BR-12, BR-15)**

| Công tắc | Tiêu đề email | Hành động | Kết quả | Lá |
|---|---|---|---|---|
| Tắt | — | Lưu | Lưu, không trường email | HKG_GME_97, HKG_GME_98 |
| Bật | trống / khoảng trắng | Lưu | chặn, «Vui lòng không bỏ trống trường tiêu đề!» (CHGES_16) | HKG_GME_102 |
| Bật | hợp lệ | Lưu | lưu + (có thể) gửi mail — cần hộp thư test, thiếu → Blocked | HKG_GME_103–105, HKG_GME_108, HKG_GME_109, HKG_GME_111 |
| Bật | hợp lệ | Đóng không Lưu | không lưu ngầm | HKG_GME_110 |

**Bảng quyết định — trình soạn × biểu mẫu (BR-04)**

| Đã chọn biểu mẫu | Bấm «Cập nhật thông tin» | Popup | Kết quả | Lá |
|---|---|---|---|---|
| Không | có | — | «Vui lòng chọn biểu mẫu giấy mời!» | HKG_GME_23 |
| Có | có | Xác nhận | điền 5 trường tự động của phiên (BMTPH_53) | HKG_GME_25, HKG_GME_27, HKG_GME_43, HKG_GME_155 |
| Có | có | Hủy | giữ nguyên | HKG_GME_26 |

### Cây

```
SHEET: Giấy mời & Email          prefix HKG_GME          155 TC + 1 charter
│
├─ UC-01  Lối vào & quyền ................................................ 6
│  └─ [AUTHZ]  Vai trò × khối Giấy mời / Email (BMTPH_2, CHGES_2) ......... 6
│      ├─ admin_A: form «Cập nhật phiên họp» › tab «Thông tin phiên họp» có khối «Giấy mời» (Tạo mới giấy mời · Tải lên giấy mời · ô «Tìm kiếm theo tên giấy mời» · bảng Tiêu đề · Hành động · rỗng «Không có hồ sơ để hiển thị») và khối «Cấu hình gửi Email» (công tắc «Gửi Email») ... GME_01 P1  ★happy · BMTPH_2 · CHGES_2 · [Observed KS 2026-10-08]
│      ├─ Form Thêm mới phiên và form Sửa phiên Bản nháp: ghi nhận có khối «Giấy mời» / «Cấu hình gửi Email» không (khảo sát chỉ thấy ở form Sửa phiên Công bố) ... GME_02 P2  [EG]  BMTPH_2 · CHNND_158 · [Observed KS 2026-10-08]
│      ├─ thanh_vien (thành phần phiên Công bố): màn chờ chỉ có «Xem giấy mời · Tải giấy mời», không có Sửa / Xóa / Tải lên; danh sách phiên không cho mở form Sửa phiên ... GME_03 P0  [Observed KS 2026-10-08] · Q-HKG-94
│      ├─ chu_tri (thấy danh sách phiên): ghi nhận có mở được form Sửa phiên và thao tác giấy mời của phiên mình chủ trì không ... GME_04 P2  [PENDING Q-HKG-94]
│      ├─ Tài khoản không có quyền Sửa phiên họp → không thêm / xóa được giấy mời ... GME_05 P2  [PENDING Q-HKG-01] · [PENDING Q-HKG-167] chưa có tài khoản chia quyền
│      └─ Chưa đăng nhập mở thẳng URL tải giấy mời đã chép → không nhận được nội dung tệp, về `/auth/login` ... GME_06 P1  R-14 · mục 19 checklist
│
├─ UC-02  Danh sách & tìm giấy mời ....................................... 7
│  └─ [CL]  Bảng giấy mời, ô tìm (BMTPH_1–5) .............................. 7
│      ├─ Tổng thể khối Giấy mời: font, chính tả, căn lề; zoom 80% / 200% không vỡ ... GME_07 P3  BMTPH_1
│      ├─ Phiên có 2 giấy mời (1 tải lên, 1 tạo mới): bảng 2 dòng, cột Tiêu đề đúng tên, cột Hành động đủ 6 nút; ghi nhận thứ tự dòng ... GME_08 P2  BMTPH_2 #3960 · [Observed KS 2026-10-08] · [PENDING Q-HKG-72] thứ tự
│      ├─ Tìm tên giấy mời đầy đủ → chỉ dòng đó ........................... GME_09 P1  ★happy · BMTPH_3
│      ├─ Tìm chuỗi con `<RUN_ID>` → mọi giấy mời chứa chuỗi; xóa từ khóa → bảng về đủ ... GME_10 P2  BMTPH_4
│      ├─ Tìm tên không tồn tại → bảng rỗng; UI «Không có hồ sơ để hiển thị» ≠ spec «Không có dữ liệu nào để hiển thị» ... GME_11 P2  BMTPH_5 · [Observed KS 2026-10-08] · Spec mismatch
│      ├─ Tìm chữ thường / không dấu với tên có dấu — ghi nhận ............ GME_12 P3  [EP]  [PENDING Q-HKG-76]
│      └─ Từ khóa `%`, `_`, `</td>` → không lỗi, ô tìm hiện nguyên văn .... GME_13 P3  [EG]  [PENDING Q-HKG-135]
│
├─ UC-03  Tạo mới giấy mời bằng trình soạn ............................... 26
│  ├─ [CL]  Giao diện trình soạn (BMTPH_38–39) ............................ 2
│  │   ├─ Bấm «Tạo mới giấy mời» → trình soạn «Tạo mới giấy mời họp»: thanh công cụ Open · Mở biểu mẫu · Cập nhật thông tin · Undo · Redo · Image · Table · Link · Bookmark · Table of Contents · Find · Xuất · Xuất PDF; chân Lưu · Hủy; font mặc định Calibri 11; chính tả, zoom ... GME_14 P2  BMTPH_38 · BMTPH_39 #3964 · [Observed KS 2026-10-08]
│  │   └─ Nhãn công cụ tiếng Anh (Open, Undo, Redo, Image, Table, Link, Bookmark, Table of Contents, Find) và «Xuất / Xuất PDF» ≠ spec «Mở · Hoàn tác · Làm lại · Hình ảnh · Bảng · Liên kết · Tải xuống · Tải xuống PDF» — ghi nhận ... GME_15 P3  BMTPH_39–48 · [Observed KS 2026-10-08] · Spec mismatch · [PENDING Q-HKG-188]
│  ├─ [CL]  Thanh công cụ (BMTPH_40–48) ................................... 7
│  │   ├─ Open: chọn tệp Word .docx (và .doc) → nội dung tệp hiện ở vùng soạn ... GME_16 P1  BMTPH_40 · BMTPH_52 · [Observed KS 2026-10-08: nút Open]
│  │   ├─ Open: chọn tệp .pdf → không nạp vào vùng soạn (spec chỉ Doc, Docx); chép chữ báo nếu có ... GME_17 P2  [EP]  BMTPH_52
│  │   ├─ Undo / Redo (và Ctrl+Z / Ctrl+Y): gõ chữ → Undo mất → Redo hiện lại ... GME_18 P2  BMTPH_41–42 · Spec mismatch nhãn
│  │   ├─ Image + Table: chèn ảnh PNG và bảng 3 cột × 4 hàng → hiện đúng ở vùng soạn, gõ được vào ô bảng ... GME_19 P2  BMTPH_43–44
│  │   ├─ Link: bôi đen chữ → chèn liên kết → chữ thành liên kết, Ctrl+click mở đúng địa chỉ ... GME_20 P2  BMTPH_45–46
│  │   ├─ Xuất → tải tệp Word; Xuất PDF → tải tệp PDF; cả hai mở được, nội dung khớp vùng soạn ... GME_21 P2  BMTPH_47–48 · Spec mismatch nhãn «Tải xuống» → «Xuất»
│  │   └─ Bookmark · Table of Contents · Find (spec BMTPH_39: Đánh dấu trang · Mục lục · Tìm kiếm) → mở được, không lỗi; nhãn tiếng Anh — ghi nhận ... GME_22 P3  BMTPH_39 · [Observed KS 2026-10-08] · Spec mismatch nhãn · [PENDING Q-HKG-188]
│  ├─ [DT]  Mở biểu mẫu × Cập nhật thông tin (BMTPH_49–51) ................ 5
│  │   ├─ Chưa chọn biểu mẫu → «Cập nhật thông tin» → «Vui lòng chọn biểu mẫu giấy mời!», nội dung vùng soạn giữ nguyên ... GME_23 P1  BMTPH_49
│  │   ├─ «Mở biểu mẫu» → chọn một biểu mẫu → nội dung biểu mẫu hiện ở vùng soạn ... GME_24 P1  BMTPH_39 · [Observed KS 2026-10-08: nút Mở biểu mẫu] · [PENDING Q-HKG-45] nguồn biểu mẫu
│  │   ├─ Đã chọn biểu mẫu → «Cập nhật thông tin» → popup «Xác nhận cập nhật biểu mẫu» «Thao tác này sẽ thay đổi thông tin trước đó. Bạn có chắc chắn không?» → xác nhận → chữ gõ tay trước đó mất, 5 trường tự động của phiên được điền ... GME_25 P1  BMTPH_50–51 · BMTPH_53 · [PENDING Q-HKG-220] trường ngoài danh sách
│  │   ├─ Popup «Xác nhận cập nhật biểu mẫu» → Hủy → nội dung vùng soạn giữ nguyên ... GME_26 P2  BMTPH_50
│  │   └─ Trường tự điền khớp thông tin phiên (Thời gian bắt đầu, Thời gian kết thúc, Chủ trì, Thư ký, nội dung họp); trường khác ghi nhận ... GME_27 P1  [EG]  BMTPH_53 · BMTPH_54 · BMTPH_72 · [PENDING Q-HKG-220] trường ngoài danh sách
│  ├─ [ST]  Lưu giấy mời — tạm thời tới khi Lưu phiên (BMTPH_52–56) ....... 6
│  │   ├─ Soạn → «Lưu» → popup «Thông tin giấy mời», «Tên giấy mời *» = tên → xác nhận → dòng mới ở bảng → Lưu phiên → mở lại còn, Xem đúng nội dung ... GME_28 P0  ★happy · BMTPH_52–53 #3026 · [Observed KS 2026-10-08]
│  │   ├─ Tạo giấy mời tạm rồi «Đóng» form phiên không Lưu → mở lại không có giấy mời ... GME_29 P1  BMTPH_55–56
│  │   ├─ Trình soạn đã gõ nội dung → «Hủy» → không thêm dòng ............. GME_30 P2  BMTPH_54
│  │   ├─ Popup «Thông tin giấy mời» → đóng (Hủy / X) → ghi nhận quay về trình soạn còn nội dung không ... GME_31 P3  [PENDING Q-HKG-68]
│  │   ├─ Tạo 2 giấy mời liên tiếp → 2 dòng; trình soạn lần 2 không giữ nội dung lần 1 ... GME_32 P2  [EG]  BMTPH_53
│  │   └─ Bấm nút xác nhận của popup «Thông tin giấy mời» 2 lần thật nhanh → chỉ 1 dòng ... GME_33 P2  [EG]  mục 13.1 checklist
│  └─ [EP]  Tên giấy mời (popup «Thông tin giấy mời») ..................... 6
│      ├─ Tên trống → không lưu, báo lỗi ở ô «Tên giấy mời» (chép chữ) .... GME_34 P1  [Observed KS 2026-10-08: dấu *] · mục 2.1 checklist
│      ├─ Tên toàn khoảng trắng → chặn như trống .......................... GME_35 P2  mục 2.1 checklist
│      ├─ Tên có dấu, số, ký tự đặc biệt «Giấy mời số 01/2026 — (Đợt 2) & ‘họp’» → bảng hiện nguyên văn ... GME_36 P2  mục 2.1 checklist
│      ├─ Tên có khoảng trắng đầu / cuối → ghi nhận cắt hay giữ ........... GME_37 P3  [PENDING Q-HKG-191]
│      ├─ Tên trùng giấy mời đã có trong phiên → ghi nhận chặn / cho / tự đổi tên ... GME_38 P2  [EG]  [PENDING Q-HKG-191]
│      └─ Tên 256 ký tự và dán 1.000 ký tự → ghi nhận lưu đủ / cắt / chặn, không 5xx (⊘0) ... GME_39 P3  [BVA]  [PENDING Q-HKG-191] · ⊘0
│
├─ UC-04  Sửa giấy mời & sửa tên ......................................... 10
│  ├─ [CL]  Trình soạn Cập nhật (BMTPH_57–70) ............................. 2
│  │   ├─ Icon «Sửa» trên dòng giấy mời .docx → trình soạn tiêu đề «Cập nhật giấy mời họp», nội dung tệp hiện sẵn, đủ nút như trình soạn tạo ... GME_40 P1  BMTPH_58 #3964 · BMTPH_74 · chưa quan sát tiêu đề trình soạn sửa
│  │   └─ Ở trình soạn sửa: Open, Undo / Redo, Image, Table, Link, Xuất, Xuất PDF hoạt động như trình soạn tạo; «Cập nhật thông tin» khi chưa chọn biểu mẫu → «Vui lòng chọn biểu mẫu giấy mời!» ... GME_41 P3  BMTPH_57 · BMTPH_59–68
│  ├─ [ST]  Lưu sửa (BMTPH_69–74) ......................................... 4
│  │   ├─ Thêm dòng chữ → «Lưu» → Lưu phiên → Xem thấy chữ mới ............ GME_42 P1  ★happy · BMTPH_71
│  │   ├─ «Mở biểu mẫu» khác → «Cập nhật thông tin» → xác nhận → nội dung theo biểu mẫu mới, trường phiên tự điền ... GME_43 P2  BMTPH_69 · BMTPH_72–73 · [PENDING Q-HKG-220] trường ngoài danh sách
│  │   ├─ Sửa rồi «Hủy» → nội dung giấy mời như cũ ........................ GME_44 P2  BMTPH_74
│  │   └─ Sửa, «Lưu» ở trình soạn, rồi «Đóng» form phiên không Lưu → mở lại: ghi nhận nội dung cũ hay mới ... GME_45 P2  [EG]  BMTPH_55 · [PENDING Q-HKG-192]
│  ├─ [DT]  Loại tệp × Sửa (BMTPH_75) ..................................... 1
│  │   └─ Giấy mời không phải Word (.pdf, .png, .xlsx) → không có «Sửa» hoặc chỉ xem được, không sửa ... GME_46 P1  BMTPH_75
│  └─ [CL]  Sửa tên giấy mời (spec mục «sửa tên tài liệu» trống — nút Observed) ... 3
│      ├─ «Sửa tên giấy mời» → đổi tên → bảng hiện tên mới; Hủy giữ tên cũ; Lưu phiên → mở lại vẫn tên mới ... GME_47 P2  [Observed KS 2026-10-08: nút Sửa tên giấy mời] · spec mục trống
│      ├─ Sửa tên để trống / toàn khoảng trắng → chặn ..................... GME_48 P2  [EP]  mục 2.1 checklist
│      └─ Sửa tên rồi «Đóng» form phiên không Lưu → mở lại: ghi nhận tên cũ hay mới ... GME_49 P3  [EG]  [PENDING Q-HKG-192]
│
├─ UC-05  Tải lên giấy mời ............................................... 26
│  ├─ [CL]  Modal «Thêm giấy mời» (BMTPH_76–77) ........................... 1
│  │   └─ «Tải lên giấy mời» → modal «Thêm giấy mời»: chữ hướng dẫn, danh sách đuôi, «Tối đa 50MB», «Chọn từ thư viện tài liệu», Hủy · Xác nhận; chính tả, zoom ... GME_50 P2  BMTPH_76–77 · [Observed KS 2026-10-08]
│  ├─ [EP]  Định dạng (BMTPH_78–79, 110) .................................. 11
│  │   ├─ Tải lên .docx → «File chờ xác nhận (1)» Xem · Tải xuống · Xóa → Xác nhận → dòng ở bảng; Lưu phiên → mở lại còn ... GME_51 P0  ★happy · BMTPH_110 #3027 · [Observed KS 2026-10-08]
│  │   ├─ Tài liệu .doc, .xlsx, .pdf (10MB), .pptx, .txt → mỗi đuôi tải lên được ... GME_52 P1  BMTPH_110
│  │   ├─ Ảnh .png, .jpg, .jpeg → tải lên được ............................ GME_53 P1  BMTPH_110
│  │   ├─ .ppt: UI cho, spec không có → ghi nhận .......................... GME_54 P2  BMTPH_79 · [Observed KS 2026-10-08] · Spec mismatch · [PENDING Q-HKG-189]
│  │   ├─ .exe → toast «Không đúng định dạng cho phép: doc, docx, xlsx, pdf, pptx, ppt, txt, png, jpg, jpeg», không có dòng chờ ... GME_55 P1  BMTPH_79 #3027 · [Observed KS 2026-10-08]
│  │   ├─ .html → chặn như .exe ........................................... GME_56 P2  BMTPH_79
│  │   ├─ .xls (không có trong danh sách) → chặn; nhận thì ghi nhận ....... GME_57 P2  BMTPH_78–79 · [PENDING Q-HKG-189]
│  │   ├─ Đuôi viết hoa .PDF → nhận như .pdf .............................. GME_58 P3  mục 10.1 checklist
│  │   ├─ Đuôi kép `….pdf.exe` → chặn ..................................... GME_59 P2  mục 10.1 checklist
│  │   ├─ Nội dung .exe đổi đuôi .pdf → ghi nhận chặn hay nhận ............ GME_60 P2  [EG]  [PENDING Q-HKG-132]
│  │   └─ Tệp .docx 0 byte → ghi nhận ..................................... GME_61 P3  [EG]  [PENDING Q-HKG-132]
│  ├─ [BVA]  Dung lượng (BMTPH_80 · popup «Tối đa 50MB») .................. 2
│  │   ├─ Tệp đúng 52.428.800 B (50 × 1024²) và 50.000.000 B → ghi nhận nhận / chặn (⊘0) ... GME_62 P1  BMTPH_80 · [PENDING Q-HKG-26] · ⊘0
│  │   └─ Tệp 52.428.801 B → ghi nhận chặn và chữ (spec «Không được quá 50MB») (⊘0) ... GME_63 P1  BMTPH_80 #3965 · [PENDING Q-HKG-26] · ⊘0
│  ├─ [CL]  File chờ xác nhận (BMTPH_81, 106–109) ......................... 9
│  │   ├─ File chờ: «Xem» mở đúng tệp; «Tải xuống» tải đúng tên, mở được ... GME_64 P2  BMTPH_81 · BMTPH_108 · [Observed KS 2026-10-08: Xem · Tải xuống]
│  │   ├─ File chờ: «Xóa» → mất khỏi «File chờ xác nhận»; Xác nhận không thêm dòng ... GME_65 P2  BMTPH_109
│  │   ├─ Sửa tên tài liệu chờ (spec BMTPH_106–107) — UI chỉ có Xem · Tải xuống · Xóa → ghi nhận ... GME_66 P3  BMTPH_106–107 #3963 · [Observed KS 2026-10-08] · Spec mismatch
│  │   ├─ Chọn 3 tệp một lần → «File chờ xác nhận (3)» → Xác nhận → 3 dòng ... GME_67 P2  BMTPH_110 · [PENDING Q-HKG-130] số tệp tối đa
│  │   ├─ Có file chờ → Hủy → không thêm dòng ............................. GME_68 P2  mục 10.2 checklist
│  │   ├─ Xác nhận khi chưa chọn tệp → ghi nhận (nút mờ / báo / không làm gì) ... GME_69 P3  [EG]  mục 13.1 checklist
│  │   ├─ Tệp trùng tên giấy mời đã có → ghi nhận ......................... GME_70 P3  [EG]  [PENDING Q-HKG-137]
│  │   ├─ Tên tệp tiếng Việt có dấu, khoảng trắng, ngoặc, # → bảng hiện đúng tên ... GME_71 P3  mục 10.1 checklist
│  │   └─ Kéo-thả tệp vào modal → nhận như chọn ........................... GME_72 P3  [Observed KS 2026-10-08: «Kéo file từ máy vào»]
│  └─ [CL]  Chọn từ thư viện tài liệu (BMTPH_78, 111) ..................... 3
│      ├─ «Chọn từ thư viện tài liệu» → chọn .docx ở Thư viện cá nhân → dòng ở bảng; Lưu phiên → mở lại còn ... GME_73 P1  BMTPH_111 #3029 · [Observed KS 2026-10-08: nút] · [PENDING Q-HKG-145]
│      ├─ Chọn từ thư viện tệp đuôi thư viện nhận nhưng giấy mời không cho (.zip) → «Không đúng định dạng cho phép…» ... GME_74 P2  [EP]  BMTPH_78 #3027
│      └─ Xóa tệp gốc trong thư viện sau khi đã chọn → giấy mời của phiên còn xem / tải được không — ghi nhận ... GME_75 P2  [EG]  [PENDING Q-HKG-145]
│
├─ UC-06  Xem, tải xuống, xóa giấy mời ................................... 14
│  ├─ [CL]  Xem trước (BMTPH_6–7, 81–105) ................................. 8
│  │   ├─ Icon «Xem» → dialog xem trước toàn màn: nội dung đúng, icon tải, toàn màn hình, X; X / bấm ra ngoài → về form phiên ... GME_76 P1  ★happy · BMTPH_6–7 #3961 · BMTPH_82–83 · BMTPH_90 · [Observed KS 2026-10-08: nút Xem]
│  │   ├─ Tải về từ xem trước → đúng tên và đuôi .......................... GME_77 P2  BMTPH_84
│  │   ├─ Toàn màn hình với .docx: có thanh công cụ; tải về; thu nhỏ → về xem trước; X → về form ... GME_78 P2  BMTPH_85–89
│  │   ├─ Mỗi định dạng .docx, .pdf, .xlsx, .pptx, .txt, .png xem được .... GME_79 P2  BMTPH_91
│  │   ├─ 1 giấy mời: không có < >; 3 giấy mời: < > chuyển trái / phải, đầu bấm < → cuối, cuối bấm > → đầu ... GME_80 P2  BMTPH_92–96
│  │   ├─ Ảnh: xoay trái / phải 90°, phóng to / thu nhỏ, kéo, về ban đầu không méo ... GME_81 P3  BMTPH_100–104
│  │   ├─ Lưu comment / chỉnh sửa ở chế độ toàn màn hình (spec ghi Pending) — ghi nhận ... GME_82 P3  BMTPH_97–99 · [PENDING Q-HKG-193]
│  │   └─ Xem trước giấy mời 45–50MB → ghi thời gian hiện nội dung (⊘0) ... GME_83 P3  BMTPH_105 #4310 · [PENDING Q-HKG-194] · ⊘0
│  ├─ [CL]  Tải xuống (BMTPH_33) .......................................... 1
│  │   └─ Icon «Tải xuống» → tên tệp = tiêu đề giấy mời, mở được; sau khi đổi tên → ghi nhận tên tệp tải về ... GME_84 P2  BMTPH_33
│  ├─ [ST]  Xóa giấy mời — có hiệu lực sau Lưu phiên (BMTPH_34–37) ........ 3
│  │   ├─ Phiên 2 giấy mời: «Xóa» dòng A → popup «Bạn có chắc chắn muốn xóa giấy mời <Tiêu đề> không?» Hủy · Xóa → Xóa → chỉ A mất; Lưu phiên → mở lại chỉ còn B ... GME_85 P1  ★happy · BMTPH_34
│  │   ├─ Xóa → «Đóng» form không Lưu → mở lại giấy mời còn ............... GME_86 P1  BMTPH_36–37
│  │   └─ Popup xóa → Hủy → còn; X / Esc / bấm ra ngoài → ghi nhận ........ GME_87 P2  BMTPH_37 · [PENDING Q-HKG-68]
│  └─ [CL]  Thêm vào thư viện cá nhân ..................................... 2
│      ├─ «Thêm vào thư viện cá nhân» → toast (chép); «Thư viện tài liệu» › «Thư viện cá nhân» có tệp; bấm lần 2 → ghi nhận trùng ... GME_88 P2  [Observed KS 2026-10-08: nút] · [PENDING Q-HKG-213] lần 2
│      └─ Xóa giấy mời khỏi phiên (Lưu) sau khi đã thêm vào thư viện → tệp trong thư viện còn ... GME_89 P3  [EG]  [PENDING Q-HKG-145]
│
├─ UC-07  Giấy mời ở màn chờ người dự .................................... 7
│  └─ [CL]  Màn chờ thành phần phiên Công bố .............................. 7
│      ├─ thanh_vien: mục «Giấy mời <tên>» cho từng giấy mời (2 giấy mời → 2 mục) với «Xem giấy mời · Tải giấy mời» ... GME_90 P1  ★happy · MTT_8 · [Observed KS 2026-10-08]
│      ├─ «Xem giấy mời» → xem đúng tệp ................................... GME_91 P1  [Observed KS 2026-10-08]
│      ├─ «Tải giấy mời» → tải đúng tệp, mở được .......................... GME_92 P2  [Observed KS 2026-10-08]
│      ├─ Mở màn chờ lần 2 (về Trang chủ rồi mở lại; F5) → vẫn có giấy mời ... GME_93 P1  [EG]  [Observed KS 2026-10-08: lần mở thứ hai rỗng — FAIL tiềm năng §7 #5]
│      ├─ chu_tri, thu_ky, ho_tro cũng thấy giấy mời ở màn chờ ............ GME_94 P2  MTT_8
│      ├─ Xóa giấy mời + Lưu phiên → màn chờ không còn; thêm giấy mời mới + Lưu → hiện ... GME_95 P2  [EG]  BMTPH_34 · BMTPH_53
│      └─ nguoi_duyet_tl (không thuộc phiên) mở URL màn chờ của phiên → không thấy giấy mời ... GME_96 P1  [AUTHZ]  mục 19 checklist
│
├─ UC-08  Cấu hình gửi Email — công tắc & Tiêu đề email .................. 15
│  ├─ [DT]  Công tắc «Gửi Email» × khối email (CHGES_2) ................... 2
│  │   ├─ Tắt → không có «Chọn mẫu email», «Tiêu đề email»; Bật → hiện «Tiêu đề email *», «Chọn mẫu email», trình soạn nội dung ... GME_97 P1  CHGES_2 · [Observed KS 2026-10-08: Tắt ẩn «Chọn mẫu email»; Bật chưa quan sát]
│  │   └─ Bật → nhập tiêu đề → Tắt → Bật lại: ghi nhận giữ hay mất; Tắt rồi Lưu → không đòi tiêu đề (trỏ HKG_TSP_111) ... GME_98 P3  mục 8.3 checklist
│  ├─ [CL]  Giao diện khối email (CHGES_1–5) .............................. 2
│  │   ├─ Tổng thể khi Bật: font, chính tả, căn lề; zoom 80% / 200% không vỡ ... GME_99 P3  CHGES_1 #4731 · CHGES_5
│  │   └─ Tab / Shift+Tab qua Tiêu đề email → Chọn mẫu email → trình soạn — ghi nhận thứ tự (spec «phải qua trái, dưới lên trên») ... GME_100 P3  CHGES_3–4 · [PENDING Q-HKG-195]
│  ├─ [EP]  Tiêu đề email (CHGES_14–24) ................................... 6
│  │   ├─ Nhập chữ có dấu, không dấu, số, ký tự đặc biệt; copy / paste → ô nhận nguyên văn (không Lưu) ... GME_101 P2  CHGES_14 · CHGES_17–19 · CHGES_23
│  │   ├─ Toàn khoảng trắng → Lưu bị chặn như trống, chép chữ (spec «Vui lòng không bỏ trống trường tiêu đề!») ... GME_102 P1  CHGES_15–16 · [PENDING Q-HKG-25]
│  │   ├─ Khoảng trắng đầu / cuối → Lưu → ghi nhận cắt hay giữ ............ GME_103 P2  CHGES_22 · [PENDING Q-HKG-196]
│  │   ├─ Thẻ `<b>…</b>` trong tiêu đề → Lưu → ghi nhận theo phương án nào (spec CHGES_21 ba phương án) ... GME_104 P2  CHGES_21 · [PENDING Q-HKG-196]
│  │   ├─ Tiêu đề email trùng tiêu đề phiên → Lưu được .................... GME_105 P2  CHGES_24
│  │   └─ Emoji ở Tiêu đề email và nội dung email — ghi nhận .............. GME_106 P3  [PENDING Q-HKG-85]
│  ├─ [BVA]  Độ dài Tiêu đề email (spec «không giới hạn») ................. 2
│  │   ├─ 1.000 ký tự → ô nhận đủ (không maxlength), không Lưu ............ GME_107 P2  CHGES_20
│  │   └─ Dán 5.000 ký tự → Lưu → ghi nhận giới hạn thật (⊘0) ............. GME_108 P3  CHGES_20 · [PENDING Q-HKG-196] · ⊘0
│  └─ [ST]  Lưu / Đóng khi «Gửi Email» Bật (CHGES_25–28) .................. 3
│      ├─ Bật, chọn mẫu, sửa tiêu đề + nội dung → Lưu → mở lại giữ đúng; hộp thư test nhận mail đúng tiêu đề, nội dung ... GME_109 P1  ★happy · CHGES_25 · [PENDING Q-HKG-25]
│      ├─ Bật, nhập tiêu đề + nội dung → «Đóng» form không Lưu → mở lại: công tắc Tắt, tiêu đề / nội dung không lưu ... GME_110 P2  CHGES_28
│      └─ Tiêu đề có, nội dung email trống → Lưu → ghi nhận bắt buộc hay không ... GME_111 P3  [EG]  [PENDING Q-HKG-196]
│
├─ UC-09  Mẫu email — chọn, tìm, xem trước ............................... 12
│  ├─ [CL]  Sidebar «Chọn mẫu email» (CHGES_2, 6–7, 29–36) ................ 5
│  │   ├─ «Chọn mẫu email» → sidebar: ô Tìm kiếm trống, danh sách mẫu kèm Thời gian chỉnh sửa dd/MM/yyyy, người tạo ... GME_112 P2  CHGES_2 · CHGES_6–7 · chưa quan sát
│  │   ├─ Chọn 1 mẫu → sidebar đóng, Tiêu đề email + nội dung = mẫu ....... GME_113 P1  ★happy · CHGES_29 #4724
│  │   ├─ Chọn mẫu rồi bấm «Đóng» sidebar → mẫu bỏ chọn, nội dung mẫu không hiện ra ngoài ... GME_114 P2  CHGES_31
│  │   ├─ Đã chọn mẫu A, sửa nội dung, chọn mẫu B → tiêu đề, nội dung thay bằng B ... GME_115 P2  CHGES_32 #4754 · CHGES_34 #4726 · CHGES_36
│  │   └─ Chọn mẫu rồi xóa trống Tiêu đề email → ghi nhận lỗi «Vui lòng không bỏ trống trường tiêu đề» hiện lúc nào (không Lưu) ... GME_116 P2  CHGES_33 · CHGES_35
│  ├─ [EP]  Tìm mẫu email (CHGES_6–13, 37–39) ............................. 5
│  │   ├─ Tìm tiêu đề mẫu đầy đủ → đúng mẫu đó ............................ GME_117 P2  CHGES_37 #4700
│  │   ├─ Tìm chuỗi con, đổi HOA ↔ thường → không phân biệt HOA-thường .... GME_118 P2  CHGES_9 · CHGES_38
│  │   ├─ Tìm chuỗi không có → «Không tìm thấy mẫu email» ................. GME_119 P2  CHGES_39 #4701
│  │   ├─ Từ khóa có khoảng trắng đầu / cuối, có dấu tiếng Việt, dán bằng Ctrl+V → cắt khoảng trắng, tìm được ... GME_120 P3  CHGES_8 · CHGES_11 #4698 · CHGES_12–13
│  │   └─ Từ khóa ký tự đặc biệt, thẻ `</table>` → không lỗi, hiện dạng text ... GME_121 P3  CHGES_10
│  └─ [CL]  Xem trước mẫu email (CHGES_40–43) ............................. 2
│      ├─ Icon xem trước → popup: Tiêu đề email in đậm + nội dung ......... GME_122 P2  CHGES_40 #4705
│      └─ Đóng popup xem trước bằng nút đóng, X, Esc, bấm ra ngoài → về danh sách mẫu (CHGES_43 từng Fail) ... GME_123 P2  CHGES_41 #4756 · CHGES_42 · CHGES_43 #4757
│
├─ UC-10  Trình soạn nội dung email (gộp nhóm công cụ — D-30) ............ 18
│  └─ [CL]  Nhóm công cụ (CHGES_44–148) ................................... 18
│      ├─ Mặc định & nhập: gõ / sửa chữ; mặc định Times New Roman, cỡ 13, căn trái, chữ đen, màu đánh dấu Không ... GME_124 P1  CHGES_44 · CHGES_47 · CHGES_50 · CHGES_71 · CHGES_76 · CHGES_122 · CHGES_125
│      ├─ Kiểu văn bản (Văn bản thường, Tiêu đề, Phụ đề, Tiêu đề 1–4): gõ mới và đoạn bôi đen ... GME_125 P2  CHGES_45–46
│      ├─ Phông chữ, cỡ chữ: chỉ chọn 1; gõ mới và đoạn bôi đen theo lựa chọn ... GME_126 P2  CHGES_47–52
│      ├─ In đậm / nghiêng / gạch chân (nút và Ctrl+B / I / U): gõ mới, bôi đen, bỏ định dạng ... GME_127 P2  CHGES_53–70
│      ├─ Màu chữ, màu đánh dấu: bảng màu, gõ mới, đoạn bôi đen; đoạn không bôi đen giữ nguyên ... GME_128 P3  CHGES_122–127
│      ├─ Căn trái / phải / giữa / hai bên và tăng / giảm thụt lề: áp và bỏ ... GME_129 P2  CHGES_71–95
│      ├─ Đánh dấu đầu dòng: bảng kiểu, gõ mới, bôi đen nhiều đoạn, bỏ (CHGES_102 từng Fail, 103–105 chưa test) ... GME_130 P2  CHGES_100–105 · #4727
│      ├─ Đánh số: theo số / theo chữ, gõ mới, bôi đen nhiều đoạn, bỏ (CHGES_108 từng Fail, 109–111 chưa test) ... GME_131 P2  CHGES_106–111 · #4728
│      ├─ Hoàn tác / Làm lại (nút và Ctrl+Z / Ctrl+Y) ..................... GME_132 P2  CHGES_96–99
│      ├─ Chèn ảnh (hộp chọn chỉ ảnh, ảnh không che chữ, tối đa 2 ảnh trên một dòng) và chèn icon ... GME_133 P2  [BVA]  CHGES_112–113 · CHGES_117–118
│      ├─ Chèn bảng: lưới tối đa 10 cột × 10 dòng (CHGES_114 từng Fail), nhập chữ vào ô, kéo độ rộng cột ... GME_134 P2  [BVA]  CHGES_114–116 · #4729
│      ├─ Gắn liên kết: popup, chữ xanh gạch chân, bấm mở tab mới đúng địa chỉ (CHGES_119 từng Fail) ... GME_135 P2  CHGES_119–121 · #4730 · #4755
│      ├─ Cắt / sao chép / dán / di chuyển đoạn văn và ảnh; dán không định dạng → về mặc định ... GME_136 P2  CHGES_128–130 · CHGES_133–138
│      ├─ Dán từ Word (chữ đậm, bảng, ảnh) → ghi nhận giữ định dạng gì .... GME_137 P3  mục 11 checklist · [PENDING Q-HKG-197]
│      ├─ Xóa tất cả định dạng → về mặc định; spec ghi cỡ 12 ≠ mặc định 13 — ghi nhận phần cỡ ... GME_138 P2  CHGES_131–132 · [PENDING Q-HKG-197]
│      ├─ Tìm và thay thế, Tìm kiếm (spec chưa test), In → hộp thoại, đếm số kết quả, thay thế đúng; In có xem trước ... GME_139 P3  CHGES_139–146 · #4729
│      ├─ Mã HTML: chuyển chế độ HTML, nhập thẻ → định dạng tương ứng; chữ `<b>` gõ ở chế độ soạn hiện dạng text ở chế độ HTML ... GME_140 P2  CHGES_147–148
│      └─ Nội dung 5.000 ký tự tiếng Việt có xuống dòng → ghi nhận nhận đủ / cắt, có thanh cuộn (⊘0) ... GME_141 P3  [BVA]  mục 11 checklist · [PENDING Q-HKG-197] · ⊘0
│
├─ UC-11  An toàn thông tin .............................................. 5
│  └─ [EG]  Nội dung độc hại, API trái quyền .............................. 5
│      ├─ Nội dung email qua chế độ Mã HTML `<img src=x onerror=…>` → không thực thi ở vùng soạn và popup xem trước ... GME_142 P1  CHGES_149–150 · [security]
│      ├─ Tiêu đề email `<script>…</script>` → không thực thi; báo lỗi từ chối hay hiện dạng text — ghi nhận ... GME_143 P1  CHGES_21 · CHGES_149 · [security] · [PENDING Q-HKG-196]
│      ├─ Tên giấy mời `<img src=x onerror=…>` → bảng, popup xóa, màn chờ thanh_vien hiện dạng text, không thực thi ... GME_144 P1  mục 19 checklist · [security]
│      ├─ thanh_vien phát lại request Lưu phiên (thêm / xóa giấy mời) trên phiên của admin_A → 4xx, giấy mời không đổi ... GME_145 P0  [security]
│      └─ nguoi_duyet_tl (không thuộc phiên) mở URL tải giấy mời đã chép → 4xx, không nhận nội dung ... GME_146 P1  [security] · IDOR
│
├─ UC-12  Khác & liên sheet .............................................. 5
│  └─ [EG]  Sao chép phiên, đồng thời, đóng trình soạn, SMS ............... 5
│      ├─ Sao chép phiên có giấy mời → bản sao có giấy mời (D-20: chép tất cả trừ Tiêu đề và phiếu) ... GME_147 P2  D-20
│      ├─ Hai tab cùng mở form phiên, tab A xóa giấy mời + Lưu, tab B thêm giấy mời + Lưu → ghi nhận kết quả cuối ... GME_148 P3  [PENDING Q-HKG-81]
│      ├─ F5 khi đang ở trình soạn giấy mời → ghi nhận .................... GME_149 P3  [PENDING Q-HKG-55]
│      ├─ Esc / bấm ra ngoài trình soạn khi đang soạn dở → ghi nhận ....... GME_150 P3  [PENDING Q-HKG-68]
│      └─ Cấu hình gửi SMS (report «Cấu hình gửi Email/SMS») không có trên UI → ghi nhận ... GME_151 P3  Spec mismatch · [PENDING Q-HKG-198]
│
├─ UC-13  Bổ sung sau review Jordan W6 ................................... 4
│  ├─ [CL]  Trình soạn email — chèn icon, mở lại sidebar mẫu (CHGES_34, 117–118) ... 2
│  │   ├─ Chèn icon trong nội dung email: icon hiện tại vị trí con trỏ; bôi đen đoạn rồi chèn → đoạn được thay bằng icon; xem trước email thấy icon ... GME_152 P3  CHGES_117–118 #4729 · CHGES_40
│  │   └─ Chọn mẫu → Xác nhận → sửa nội dung email → mở lại sidebar mẫu: mẫu đã bị bỏ chọn, nội dung đã sửa giữ nguyên ... GME_153 P3  CHGES_34 #4726
│  └─ [ST]  Giấy mời — F5 trước Lưu phiên, cập nhật thông tin sau khi đổi phiên (BMTPH_35, 56, 73) ... 2
│      ├─ Xóa giấy mời rồi F5 trước khi Lưu phiên → giấy mời vẫn còn; tạo giấy mời mới rồi F5 → giấy mời không có ... GME_154 P2  BMTPH_35 · BMTPH_56 · [PENDING Q-HKG-55] hành vi F5 của form
│      └─ Đổi Thời gian bắt đầu và Chủ trì của phiên → Lưu → sửa giấy mời tạo từ biểu mẫu → «Cập nhật thông tin» → giá trị mới thay giá trị cũ ... GME_155 P2  BMTPH_73
│
```

### Ma trận kỹ thuật

| UC | EP | BVA | DT | ST | EG | CL | AUTHZ | Tổng |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| UC-01 Lối vào & quyền | – | – | – | – | 1 | – | 5 | 6 |
| UC-02 Danh sách & tìm giấy mời | 1 | – | – | – | 1 | 5 | – | 7 |
| UC-03 Tạo mới giấy mời bằng trình soạn | 5 | 1 | 4 | 4 | 4 | 8 | – | 26 |
| UC-04 Sửa giấy mời & sửa tên | 1 | – | 1 | 3 | 2 | 3 | – | 10 |
| UC-05 Tải lên giấy mời | 10 | 2 | – | – | 5 | 9 | – | 26 |
| UC-06 Xem, tải xuống, xóa giấy mời | – | – | – | 3 | 1 | 10 | – | 14 |
| UC-07 Giấy mời ở màn chờ người dự | – | – | – | – | 2 | 4 | 1 | 7 |
| UC-08 Cấu hình gửi Email — công tắc & Tiêu đề email | 6 | 2 | 2 | 2 | 1 | 2 | – | 15 |
| UC-09 Mẫu email — chọn, tìm, xem trước | 5 | – | – | – | – | 7 | – | 12 |
| UC-10 Trình soạn nội dung email (gộp nhóm công cụ — D-30) | – | 3 | – | – | – | 15 | – | 18 |
| UC-11 An toàn thông tin | – | – | – | – | 5 | – | – | 5 |
| UC-12 Khác & liên sheet | – | – | – | – | 5 | – | – | 5 |
| UC-13 Bổ sung sau review Jordan W6 | – | – | – | 2 | – | 2 | – | 4 |
Priority: P0 4 · P1 35 · P2 77 · P3 39.

### Bảng happy path

| Bước | Lá |
|---|---|
| admin_A mở form phiên, thấy khối Giấy mời + Email | HKG_GME_01 |
| Tạo giấy mời bằng trình soạn → Lưu phiên | HKG_GME_28 |
| Tải lên .docx → Xác nhận → Lưu phiên | HKG_GME_51 |
| Tìm giấy mời theo tên | HKG_GME_09 |
| Sửa nội dung giấy mời → Lưu | HKG_GME_42 |
| Xem trước giấy mời | HKG_GME_76 |
| Xóa 1 trong 2 giấy mời → Lưu | HKG_GME_85 |
| thanh_vien thấy giấy mời ở màn chờ | HKG_GME_90 |
| Bật Gửi Email → chọn mẫu | HKG_GME_113 |
| Bật Gửi Email, chọn mẫu, sửa → Lưu, hộp thư test nhận mail (Blocked nếu thiếu hộp thư) | HKG_GME_109 |

### Ma trận control

| Control | Loại | Mục checklist đã phủ | Lá |
|---|---|---|---|
| Nút «Tạo mới giấy mời» | button | 10 (bấm, mở đúng màn) | HKG_GME_14 |
| Trình soạn giấy mời (DocumentEditor) | rich text / editor | 15 (nhãn, công cụ, Undo/Redo, chèn, xuất) | HKG_GME_14–22, HKG_GME_40–41 |
| «Mở biểu mẫu» / «Cập nhật thông tin» | button + popup | 10, 18 (popup xác nhận, Hủy) | HKG_GME_23–27, HKG_GME_43 |
| Ô «Tên giấy mời *» | text input | 1 (trống, khoảng trắng, đặc biệt, trim, trùng, độ dài) | HKG_GME_34–39, HKG_GME_47–48 |
| Nút «Tải lên giấy mời» / modal | upload | 12 (đuôi hợp lệ / không, hoa, kép, đổi đuôi, 0 byte, biên 50MB, nhiều tệp, kéo-thả, tên đặc biệt) | HKG_GME_50–72 |
| «Chọn từ thư viện tài liệu» | picker | 12, 14 | HKG_GME_73–75 |
| Ô «Tìm kiếm theo tên giấy mời» | search | 2.6 (đầy đủ, chuỗi con, không có, HOA-thường, ký tự đặc biệt) | HKG_GME_09–13 |
| Bảng giấy mời | grid | 8 (dòng, rỗng, nhiều dòng) | HKG_GME_07–08, HKG_GME_11 |
| Icon «Xem» / dialog xem trước | viewer | 13.1 | HKG_GME_76–83 |
| Icon «Tải xuống» | button | 10 | HKG_GME_84 |
| Icon «Xóa» + popup | button + popup | 18 (xác nhận, Hủy, X, Esc) | HKG_GME_85–87 |
| «Sửa tên giấy mời» | inline edit | 1 | HKG_GME_47–49 |
| «Thêm vào thư viện cá nhân» | button | 10 | HKG_GME_88–89 |
| Công tắc «Gửi Email» | toggle | 11 (Tắt / Bật, đổi qua lại, Lưu) | HKG_GME_97–98 |
| Ô «Tiêu đề email» | text input | 1 (ký tự, trống, trim, HTML, trùng, emoji, độ dài) | HKG_GME_101–108, HKG_GME_116 |
| «Chọn mẫu email» / sidebar | picker + search | 2.6, 14 | HKG_GME_112–123 |
| Trình soạn nội dung email | rich text | 15 (gộp theo nhóm công cụ — D-30) | HKG_GME_124–141 |
| Màn chờ: «Xem giấy mời» · «Tải giấy mời» | button | 10, 19 (quyền) | HKG_GME_90–96 |

### Ranh giới với sheet khác

- **TSP_08** (wave 2 — Lưu phiên happy) và **TSP_10** (Lưu khi Gửi Email bật + tiêu đề): không lặp; HKG_GME_102, HKG_GME_109 chỉ kiểm phần của khối Email.
- **TSP_110–111** (Gửi Email × Tiêu đề email ở form Thêm mới): không lặp; sheet này kiểm ở form Sửa phiên.
- **TSP_160** (giấy mời trong luồng gửi duyệt): không lặp — chỉ trỏ ID.
- **MC_19** (wave 3 — màn chờ tổng): không lặp; màn chờ xem / tải giấy mời của thanh_vien thuộc sheet này (HKG_GME_90–96).
- Thư viện tài liệu (sheet TVT): sheet này chỉ dùng thư viện làm nguồn chọn giấy mời và đích «Thêm vào thư viện cá nhân»; CRUD thư viện thuộc TVT.
- Sao chép phiên (D-20): chỉ kiểm phần giấy mời được chép (HKG_GME_147).

### Đề xuất GỘP / BỎ

- **Đã gộp (D-30):** CHGES_44–148 (trình soạn nội dung email, ~105 dòng) → 18 lá HKG_GME_124–141 theo nhóm công cụ: mặc định (CHGES_44–50) · kiểu văn bản (51–58) · phông / cỡ (59–66) · đậm / nghiêng / gạch (67–78) · màu (79–86) · căn lề / thụt (87–96) · đầu dòng (97–104) · đánh số (105–110) · hoàn tác (111–112) · ảnh (113–118) · bảng (114) · liên kết (119–124) · cắt / dán (125–130) · xóa định dạng (131–132) · tìm / thay / In (133–140) · Mã HTML (141–146) · độ dài (147–148). CHGES_114 (từng Fail) giữ lá riêng HKG_GME_134.
- **Đã gộp:** BMTPH_78–79 (6 đuôi tài liệu) → HKG_GME_52; 3 đuôi ảnh → HKG_GME_53; BMTPH_87–92 (xem từng định dạng) → HKG_GME_79; Bookmark / TOC / Find → HKG_GME_22.
- **Đã gộp:** tìm mẫu email trim / có dấu / Ctrl+V (CHGES_36–38) → HKG_GME_120.
- **Bổ sung sau review Jordan W6 (UC-13):** chèn icon email CHGES_117–118 → HKG_GME_152 · mở lại sidebar mẫu CHGES_34 → HKG_GME_153 · F5 trước Lưu phiên BMTPH_35, 56 → HKG_GME_154 · cập nhật thông tin sau khi đổi phiên BMTPH_73 → HKG_GME_155. Chọn mẫu → «Đóng» (CHGES_31) phủ bằng HKG_GME_114; thanh_vien mở thẳng URL form Sửa phủ bằng HKG_GME_03.
- **Bỏ:** BMTPH_8–32 (mục sửa tên trong spec để trống) — không có nội dung để thiết kế; sửa tên phủ bằng HKG_GME_47–49 theo UI.

### Ngoài phạm vi

- Gửi mail thật khi Lưu với «Gửi Email» Bật: cần hộp thư test và QA đồng ý (Q-HKG-25) — các lá Lưu khi Bật (HKG_GME_103–105, HKG_GME_108, HKG_GME_109, HKG_GME_111) Blocked nếu thiếu.
- Quản lý biểu mẫu giấy mời và mẫu email (tạo / sửa / xóa): màn không có trên menu iMeeting (Q-HKG-45, Q-HKG-38) — sheet này chỉ dùng dữ liệu có sẵn.
- Comment / chỉnh sửa ở chế độ toàn màn hình (BMTPH_97–99 [Pending]) — chỉ ghi nhận ở HKG_GME_82.
- Cấu hình gửi SMS — không có trên UI (HKG_GME_151, Q-HKG-198).
- Lane `security` (HKG_GME_142–146) chỉ chạy khi người dùng gọi tên lane trong lượt chạy.


---

## 3. Sheet «Sơ đồ chỗ ngồi» — prefix `HKG_SDC_` — **125 TC**

Nguồn: spec `C:\Users\PCTEST\AppData\Local\Temp\w6-spec-sdc.md` gồm hai report của khách (UI cũ) · khảo sát `results/survey-wave6-2026-10-08T11-42-46/BAO-CAO-KHAO-SAT.md` §3.
Quy ước ref trong ghi chú lá: `SĐCN-CH_n` = «(Cấu hình phiên họp) Sơ đồ chỗ ngồi» (SĐCN_1–122) · `SĐCN-TD_n` = «(Tham dự) Sơ đồ chỗ ngồi» (SĐCN_1–127). Hai report cùng đánh số `SĐCN_n` nên phải thêm tiền tố để không nhầm.
Cổng 2 — QA ủy quyền theo D-30. Dữ liệu theo D-30 mục 6: mỗi case tự tạo phòng `QA-AUTOTEST <MÃ> <RUN_ID> Phòng` (có / không ảnh, ảnh lấy từ `shared/upload-fixtures/data/`) + phiên `QA-AUTOTEST <MÃ> <RUN_ID> Phiên` dùng phòng đó; sau case xóa phiên rồi xóa phòng, đọc lại. Không sửa phòng dùng chung.
Helper riêng của sheet: `tc-data/sdc-chung.js` (tạo / dọn phòng, mở popup, vào phòng).

### Business rule

| Mã | Nội dung | Nguồn |
|---|---|---|
| BR-01 | Người tạo phiên (admin_A), Chủ trì, Thư ký được sắp xếp chỗ ngồi; người tham dự, Hỗ trợ, Khách mời chỉ xem | SĐCN-CH_1–6 · SĐCN-TD_1–2 |
| BR-02 | Lối vào ở form phiên: tab «Sơ đồ chỗ ngồi» → «Chọn sơ đồ phòng họp» → popup «Sắp xếp chỗ ngồi» | SĐCN-CH_7, 11 · Observed KS §3 |
| BR-03 | Lối vào trong phòng: panel Thành phần tham dự → nút «Sơ đồ chỗ ngồi» (chu_tri vào được khi phiên Công bố) | SĐCN-TD_1 · Observed KS §3 |
| BR-04 | Popup có thống kê «Tổng | Đã xếp chỗ | Chưa xếp chỗ», hai danh sách (chưa xếp / đã xếp), ô tìm, lọc vai trò, Lưu · Hủy | SĐCN-CH_11 · SĐCN-TD_4–6 · Observed |
| BR-05 | Ảnh sơ đồ lấy từ ảnh của phòng gán cho phiên; chọn đúng 1 ảnh rồi «Xác nhận»; phòng chưa có ảnh → «Phòng họp chưa được cấu hình sơ đồ» | SĐCN-CH_17–22, 107 · SĐCN-TD_13–16 · Observed |
| BR-06 | Người có quyền quản lý phòng họp thấy «Quản lý phòng họp» trong popup chọn sơ đồ; người không có quyền thì không thấy | SĐCN-CH_5, 23 · SĐCN-TD_17–19 |
| BR-07 | Xếp chỗ: tick một / nhiều / «Chọn tất cả» → «Thêm vào sơ đồ phòng họp»; nút chỉ hiện khi đã tick | SĐCN-CH_73–77 · SĐCN-TD_117–118 |
| BR-08 | Bỏ chỗ: tick ở danh sách đã xếp → «Bỏ chọn khỏi sơ đồ phòng họp», «Bỏ chọn tất cả», hoặc icon X trên avatar | SĐCN-CH_90–93, 116 · SĐCN-TD_119–121 |
| BR-09 | Tìm theo tên (icon hoặc Enter, tìm từ cuối, cắt khoảng trắng, không phân biệt HOA-thường); không có → «Không có dữ liệu phù hợp» | SĐCN-CH_78–84, 94–100 · SĐCN-TD_82–103 |
| BR-10 | Lọc vai trò mặc định «Lọc tất cả»; chọn được nhiều vai trò (Chủ trì, Thư ký, Người tham gia, Khách mời, Hỗ trợ) | SĐCN-CH_85–86, 101–102 · SĐCN-TD_91–94, 105–108 |
| BR-11 | «Lưu» popup chỉ lưu tạm — phải Lưu phiên mới ghi; Hủy / X / F5 / Đóng form không Lưu thì bỏ | SĐCN-CH_104–113, 118–122 |
| BR-12 | Sửa sơ đồ đã lưu: đổi chỗ, thêm người mới vào phiên rồi xếp, bỏ người | SĐCN-CH_114–117 · SĐCN-TD_104 |
| BR-13 | Đổi ảnh sơ đồ khi đã xếp: người đã gán giữ chỗ (khách ghi Fail ở UI cũ) | SĐCN-TD_109 |
| BR-14 | Sơ đồ theo nội dung: mặc định hiện sơ đồ phiên; ô chọn phiên / nội dung chọn 1; nội dung có «Đồng bộ từ phiên họp» | SĐCN-CH_9 · SĐCN-TD_7–12 |
| BR-15 | Sao chép phiên chép tất cả trừ Tiêu đề và phiếu → sơ đồ được chép | SĐCN-CH_103 · D-20 |
| BR-16 | Trong phòng: thay đổi kích thước (vừa màn hình / full màn hình) và xoay 180° không làm lệch avatar | SĐCN-TD_77–81 |
| BR-17 | Chỉ định phát biểu từ sơ đồ (phase 2): chỉ người đã điểm danh; Nội dung bắt buộc | SĐCN-TD_63–76, 122–127 · Q-HKG-16 |
| BR-18 | Chữ trên giao diện phải đúng chính tả — «Thư kí» là sai | D-29 · Observed KS §3 |

**Bảng quyết định — vai trò × lối vào × quyền sắp xếp (BR-01, BR-03, BR-06)**

| Vai trò | Lối vào | Sắp xếp được | «Quản lý phòng họp» | Lá |
|---|---|---|---|---|
| admin_A (người tạo phiên) | form phiên | có | có | HKG_SDC_01, HKG_SDC_08 |
| chu_tri | trong phòng | có | không | HKG_SDC_02, HKG_SDC_09 |
| thu_ky | trong phòng (L-02) | có | — | HKG_SDC_03 |
| thanh_vien | trong phòng (L-02); không vào form phiên | không | — | HKG_SDC_04, HKG_SDC_07, HKG_SDC_11 |
| ho_tro | trong phòng (L-02) | không | — | HKG_SDC_05 |
| Khách mời | trong phòng | không | — | HKG_SDC_06 (Blocked Q-HKG-01) |
| Chỉ quyền Quản lý phòng họp | Phòng họp | không có lối vào sơ đồ phiên | — | HKG_SDC_10 (Blocked Q-HKG-167) |
| Người ngoài phiên (API) | — | không đọc được | — | HKG_SDC_12 |

**Bảng quyết định — Lưu popup × Lưu phiên (BR-11)**

| Popup | Form phiên | Kết quả khi mở lại | Lá |
|---|---|---|---|
| Lưu | Lưu | giữ sơ đồ | HKG_SDC_80, HKG_SDC_81, HKG_SDC_82 |
| Hủy / X / F5 | Lưu | không có sơ đồ | HKG_SDC_85, HKG_SDC_86, HKG_SDC_87 |
| Lưu | Đóng / X (không Lưu) | không có sơ đồ | HKG_SDC_88, HKG_SDC_89 |
| Sửa → Hủy / X | — | giữ bản cũ | HKG_SDC_94 |
| Sửa → Lưu | Đóng (không Lưu) | giữ bản cũ | HKG_SDC_95 |

### Cây

```
SHEET: Sơ đồ chỗ ngồi          prefix HKG_SDC          125 TC + 1 charter
│
├─ UC-01  Quyền truy cập & lối vào sơ đồ ................................. 12
│  └─ [AUTHZ]  Vai trò × sơ đồ (SĐCN-CH_1–6 · SĐCN-TD_1–2, 17–18) ......... 12
│      ├─ admin_A (người tạo phiên): form «Cập nhật phiên họp» → tab «Sơ đồ chỗ ngồi» → «Chọn sơ đồ phòng họp» → popup «Sắp xếp chỗ ngồi» có Lưu · Hủy, thao tác được ... SDC_01 P1  ★happy · SĐCN-CH_1 · SĐCN-CH_5 · [Observed KS 2026-10-08]
│      ├─ chu_tri vào phòng (phiên Công bố) → panel Thành phần tham dự → «Sơ đồ chỗ ngồi» → popup sơ đồ có chọn sơ đồ, thêm vào sơ đồ, Lưu (được sắp xếp) ... SDC_02 P1  SĐCN-CH_2 · SĐCN-TD_1 · [Observed KS 2026-10-08: nút «Sơ đồ chỗ ngồi»] · popup trong phòng chưa quan sát
│      ├─ thu_ky vào phòng → «Sơ đồ chỗ ngồi» → được sắp xếp như chu_tri; không vào được phòng khi phiên Công bố → Blocked theo L-02 ... SDC_03 P1  SĐCN-CH_3 · SĐCN-TD_1 · L-02 · chưa quan sát với thu_ky
│      ├─ thanh_vien (người tham dự) xem sơ đồ trong phòng chỉ đọc: không có chọn sơ đồ / thêm vào sơ đồ / Lưu; cần vào phòng → L-02 ... SDC_04 P1  SĐCN-CH_6 · SĐCN-TD_2 · L-02
│      ├─ ho_tro (Hỗ trợ) chỉ xem sơ đồ, không có nút sắp xếp; cần vào phòng → L-02 ... SDC_05 P2  SĐCN-TD_2 · L-02
│      ├─ Khách mời chỉ xem sơ đồ — chưa có tài khoản khách mời đăng nhập được ... SDC_06 P2  SĐCN-TD_2 · [PENDING Q-HKG-01]
│      ├─ thanh_vien không có lối vào popup «Sắp xếp chỗ ngồi» của form phiên: «Phiên họp» không có icon Sửa với phiên được mời, hoặc «Không đủ quyền truy cập» ... SDC_07 P1  SĐCN-CH_1 · SĐCN-CH_6
│      ├─ admin_A (có quyền quản lý phòng họp): popup «Chọn sơ đồ phòng họp» có nút «Quản lý phòng họp» ... SDC_08 P1  SĐCN-CH_5 · SĐCN-TD_17 · [Observed KS 2026-10-08]
│      ├─ chu_tri (không quản lý phòng họp) trong phòng: popup chọn sơ đồ không có «Quản lý phòng họp» ... SDC_09 P1  SĐCN-TD_18 · SĐCN-TD_13 · [PENDING Q-HKG-167] quyền Phòng họp của Lãnh đạo chưa rõ · [PENDING Q-HKG-222]
│      ├─ Tài khoản chỉ có quyền Quản lý phòng họp (không tạo phiên): vào `/admin/meeting-rooms` được, không có lối vào sơ đồ của phiên ... SDC_10 P2  SĐCN-CH_4 · [PENDING Q-HKG-167] chưa có tài khoản chia quyền lẻ · [PENDING Q-HKG-222]
│      ├─ thanh_vien phát lại request lưu sơ đồ của phiên (mẫu lấy từ admin_A) bằng token của mình → 4xx, sơ đồ không đổi ... SDC_11 P0  [security] · SĐCN-CH_6 · R-60 · R-72
│      └─ nguoi_duyet_tl (không được mời) phát lại request đọc phiên kèm sơ đồ → 4xx, không trả danh sách thành phần / vị trí ... SDC_12 P1  [security] · SĐCN-TD_2 · R-81
│
├─ UC-02  Popup «Sắp xếp chỗ ngồi» — giao diện ........................... 6
│  └─ [CL]  Tab Sơ đồ & popup (SĐCN-CH_7, 10–11 · SĐCN-TD_3–6) ............ 6
│      ├─ Tab «Sơ đồ chỗ ngồi» của phiên chưa chọn sơ đồ: chỉ có nút «Chọn sơ đồ phòng họp» ... SDC_13 P2  SĐCN-CH_7 · SĐCN-TD_13 · [Observed KS 2026-10-08]
│      ├─ Mặc định popup: «Tổng: 4 | Đã xếp chỗ: 0/4 | Chưa xếp chỗ: 4/4» · «Chưa có sơ đồ nào được chọn» · «Chọn sơ đồ phòng họp» · hai danh sách (Chọn tất cả / Bỏ chọn tất cả) · «Tìm kiếm theo tên» · «Lọc theo vai trò» · Lưu · Hủy ... SDC_14 P1  SĐCN-CH_11 · SĐCN-TD_4 · SĐCN-TD_5 · SĐCN-TD_6 · [Observed KS 2026-10-08]
│      ├─ Chính tả popup: nhãn vai trò «Thư kí» (nơi khác «Thư ký») → Failed theo D-29; đọc hết chữ trong popup ... SDC_15 P2  SĐCN-CH_10 · SĐCN-TD_3 · [Observed KS 2026-10-08: «Thư kí»] · FAIL tiềm năng (KS §7.2) · [PENDING Q-HKG-223] ma trận quyền của khách cũng viết «Thư kí»
│      ├─ Tiêu đề popup («Sắp xếp chỗ ngồi» ở SĐCN-CH_11, «Sơ đồ chỗ ngồi» + tên phiên ở SĐCN-TD_4) và «2 chế độ thay đổi bố cục» (SĐCN-CH_11 mục 3) — ghi nhận ... SDC_16 P3  SĐCN-CH_11 · SĐCN-TD_4 · Spec mismatch · [PENDING Q-HKG-205]
│      ├─ Zoom 80% và 200%: popup không vỡ, Lưu / Hủy vẫn bấm được ........ SDC_17 P3  checklist 1 · [PENDING Q-HKG-70]
│      └─ Tab / Shift+Tab đi trong popup không lọt ra form phía sau; Esc / bấm ngoài popup khi đã xếp dở → ghi nhận đóng hay giữ ... SDC_18 P3  checklist 14 · [PENDING Q-HKG-68]
│
├─ UC-03  Chọn sơ đồ phòng họp ........................................... 7
│  ├─ [CL]  Popup «Chọn sơ đồ phòng họp» (SĐCN-CH_17–22, 107 · SĐCN-TD_13–16) ... 5
│  │   ├─ Phòng của phiên chưa có ảnh sơ đồ → popup hiện «Phòng họp chưa được cấu hình sơ đồ» + «Quản lý phòng họp» + «Xác nhận» ... SDC_19 P1  SĐCN-CH_21 · SĐCN-CH_22 · SĐCN-CH_107 · [Observed KS 2026-10-08]
│  │   ├─ Phòng có 1 ảnh sơ đồ → popup hiện ảnh; chọn ảnh → «Xác nhận» → popup Sắp xếp hiện ảnh, hết «Chưa có sơ đồ nào được chọn» ... SDC_20 P0  ★happy · SĐCN-CH_17 · SĐCN-CH_19 · SĐCN-TD_13 · lưới ảnh chưa quan sát
│  │   ├─ Mặc định popup chọn sơ đồ khi phòng có ảnh: tiêu đề «Chọn sơ đồ phòng họp», danh sách ảnh, «Quản lý phòng họp», «Xác nhận», nút đóng ... SDC_21 P2  SĐCN-CH_18 · [Observed KS 2026-10-08: tiêu đề, Quản lý phòng họp, Xác nhận]
│  │   ├─ Chọn ảnh rồi bấm đóng (X) → không áp sơ đồ, vẫn «Chưa có sơ đồ nào được chọn» ... SDC_22 P2  SĐCN-CH_20 · SĐCN-TD_16
│  │   └─ Chỉ chọn được 1 ảnh: phòng có 2 ảnh → bấm ảnh 1 rồi ảnh 2 → chỉ ảnh 2 được chọn, Xác nhận hiện ảnh 2 ... SDC_23 P2  SĐCN-TD_15 · [PENDING Q-HKG-221] phòng nhận một hay nhiều ảnh
│  └─ [EG]  Xác nhận khi chưa có / chưa chọn ảnh .......................... 2
│      ├─ Phòng chưa có sơ đồ → bấm «Xác nhận» → ghi nhận đóng popup / báo lỗi ... SDC_24 P3  SĐCN-CH_107 · [PENDING Q-HKG-201]
│      └─ Phòng có ảnh → «Xác nhận» khi chưa bấm ảnh nào → ghi nhận chặn / báo / giữ trống ... SDC_25 P3  [PENDING Q-HKG-201]
│
├─ UC-04  Quản lý phòng họp từ popup (D-30 mục 5 — chi tiết trường ở HKG_PH_) ... 15
│  ├─ [CL]  Lối vào và một lượt Lưu (SĐCN-CH_23, 106, 117 · SĐCN-TD_17, 19, 113–116) ... 4
│  │   ├─ «Quản lý phòng họp» mở form «Thêm mới phòng họp» (Mã PH… tự sinh, Tên phòng *, Trạng thái «Hoạt động» mờ, Kinh độ / Vĩ độ ±, Sơ đồ) — spec: popup chỉnh sửa phòng của phiên ... SDC_26 P1  SĐCN-CH_23 · SĐCN-TD_19 · [Observed KS 2026-10-08] · Spec mismatch · [PENDING Q-HKG-199] · FAIL tiềm năng (KS §7.3)
│  │   ├─ Lưu một phòng mới đủ trường từ popup → toast thêm mới, quay về popup chọn sơ đồ; ghi nhận ảnh phòng mới có hiện trong danh sách không ... SDC_27 P1  SĐCN-CH_106 · SĐCN-TD_113 · [PENDING Q-HKG-199] · chi tiết trường HKG_PH_42–HKG_PH_102
│  │   ├─ Hủy / X ở form phòng mở từ popup → không tạo phòng, quay lại popup chọn sơ đồ ... SDC_28 P2  SĐCN-TD_114 · SĐCN-TD_115 · SĐCN-TD_116 · SĐCN-CH_118 · HKG_PH_103 · HKG_PH_104
│  │   └─ Thêm ảnh JPG cho phòng của phiên ở `/admin/meeting-rooms` → mở lại popup chọn sơ đồ thấy ảnh mới ... SDC_29 P1  SĐCN-CH_117 · SĐCN-TD_113 (khách: «Không hiện ảnh có dung lượng lớn khi xem lại») · HKG_PH_109
│  └─ [EP]  Thông báo riêng của form phòng (SĐCN-TD_20–62 · SĐCN-CH_24–55) ... 11
│      ├─ Tên phòng để trống → «Tên phòng họp không được để trống» báo ngay, không lưu ... SDC_30 P2  SĐCN-CH_25 · SĐCN-TD_20 · [Observed KS 2026-10-08] · HKG_PH_52
│      ├─ Tên phòng trùng phòng khác → «Tên phòng họp đã tồn tại!», không lưu ... SDC_31 P2  SĐCN-CH_30 · SĐCN-TD_29 · HKG_PH_64
│      ├─ Kinh độ gõ `abc` → spec «Vui lòng chỉ nhập số!»; UI ô số có nút ± — ghi ... SDC_32 P2  SĐCN-TD_30 · SĐCN-TD_33 · SĐCN-CH_39 · Spec mismatch · HKG_PH_76
│      ├─ Kinh độ `200` → «Vui lòng nhập kinh độ từ -180 đến 180 độ!» hoặc UI kẹp về biên ... SDC_33 P2  [BVA]  SĐCN-TD_34 · SĐCN-CH_43 · [PENDING Q-HKG-58] · HKG_PH_75
│      ├─ Vĩ độ `-91` → «Vui lòng nhập vĩ độ từ -90 đến 90 độ!» hoặc UI kẹp về biên ... SDC_34 P2  [BVA]  SĐCN-TD_43 · SĐCN-CH_52 · [PENDING Q-HKG-58] · HKG_PH_83
│      ├─ Vĩ độ gõ `abc` → spec «Vui lòng chỉ nhập số!» — ghi ............. SDC_35 P3  SĐCN-TD_39 · SĐCN-CH_48 · Spec mismatch · HKG_PH_84
│      ├─ Sơ đồ từ thiết bị là `.pdf` → «Không đúng định dạng cho phép: JPG, JPEG, WEBP, SVG!», không nhận; UI `accept` có `.png` (spec không có) ... SDC_36 P2  SĐCN-TD_48 · SĐCN-CH_55 · [Observed KS 2026-10-08: accept] · Spec mismatch · HKG_PH_92
│      ├─ Hộp chọn tệp của «Kéo ảnh vào đây hoặc bấm để chọn» chỉ lọc ảnh jpg / jpeg / png / webp / svg ... SDC_37 P3  SĐCN-CH_54 · SĐCN-CH_55 · SĐCN-TD_50 · [Observed KS 2026-10-08: accept]
│      ├─ Ảnh sơ đồ > 50MB (ảnh thăm dò 51MB sinh lúc chạy) → «Vượt quá dung lượng cho phép: 50MB!» — ⊘0, chỉ ghi số đo ... SDC_38 P2  [BVA]  SĐCN-TD_49 · SĐCN-TD_62 · [PENDING Q-HKG-26] · [PENDING Q-HKG-59] · HKG_PH_97
│      ├─ «Chọn từ thư viện tài liệu»: PDF trong Thư viện cá nhân không hiện, hoặc chọn → «Không đúng định dạng…» ... SDC_39 P2  SĐCN-TD_56 · SĐCN-TD_61 · [Observed KS 2026-10-08: «Chọn từ thư viện tài liệu»] · HKG_PH_101
│      └─ Chọn 2 ảnh một lần vào vùng sơ đồ → ghi nhận nhận 1 hay nhiều (spec «không giới hạn số lượng») ... SDC_40 P3  SĐCN-TD_52 · SĐCN-TD_57 · [PENDING Q-HKG-221]
│
├─ UC-05  Danh sách chưa xếp chỗ — xếp chỗ ............................... 8
│  └─ [CL]  Hiển thị & thêm vào sơ đồ (SĐCN-CH_70–77 · SĐCN-TD_5, 117–118) ... 8
│      ├─ Mặc định «Danh sách chưa xếp chỗ»: 4 thành phần kèm vai trò (Chủ trì · Thư kí · Cá nhân tham gia · Người hỗ trợ), nút «Chọn tất cả» ... SDC_41 P1  SĐCN-CH_70 · SĐCN-TD_5 · [Observed KS 2026-10-08]
│      ├─ Phiên mời thêm đơn vị «Phòng Công nghệ thông tin» → danh sách hiện đơn vị hay từng cá nhân; nhiều dòng → hai danh sách có thanh cuộn ... SDC_42 P3  SĐCN-CH_71 · SĐCN-CH_89 · [PENDING Q-HKG-200]
│      ├─ Tick «QA-AUTOTEST Thư ký» → «Thêm vào sơ đồ phòng họp» → avatar + tên trên ảnh, chuyển sang danh sách đã xếp, thống kê «Đã xếp chỗ: 1/4 | Chưa xếp chỗ: 3/4» ... SDC_43 P0  ★happy · SĐCN-CH_74 · SĐCN-TD_117
│      ├─ «Thêm vào sơ đồ phòng họp» chỉ hiện khi đã tick ≥ 1 cá nhân; bỏ tick → ẩn ... SDC_44 P2  SĐCN-CH_73
│      ├─ Tick 2 cá nhân → Thêm → 2 avatar, thống kê 2/4 · 2/4 ............ SDC_45 P1  SĐCN-CH_75
│      ├─ «Chọn tất cả» → tick hết → Thêm → 4 lên sơ đồ, danh sách chưa xếp trống, «Chọn tất cả» ẩn ... SDC_46 P1  SĐCN-CH_76 · SĐCN-CH_77 · SĐCN-TD_118 · SĐCN-TD_5
│      ├─ Kéo một cá nhân từ danh sách chưa xếp thả lên ảnh sơ đồ → avatar tại điểm thả (nếu UI hỗ trợ kéo-thả) ... SDC_47 P2  KẾ-HOẠCH sheet 11 «kéo-thả gán ghế» · [PENDING Q-HKG-205]
│      └─ Phòng chưa cấu hình sơ đồ → tick cá nhân → «Thêm vào sơ đồ phòng họp» → ghi nhận nút bị khóa / báo ... SDC_48 P2  [EG]  SĐCN-CH_107 · [PENDING Q-HKG-201]
│
├─ UC-06  Tìm kiếm & lọc — danh sách chưa xếp chỗ ........................ 14
│  ├─ [EP]  Ô «Tìm kiếm theo tên» (SĐCN-CH_78–84 · SĐCN-TD_95–103) ........ 8
│  │   ├─ Gõ tên đầy đủ «QA-AUTOTEST Thư ký» → bấm icon tìm → chỉ thu_ky ... SDC_49 P1  SĐCN-CH_78 · SĐCN-TD_95 · [Observed KS 2026-10-08: ô «Tìm kiếm theo tên»]
│  │   ├─ Nhấn Enter thay cho icon tìm → cùng kết quả ..................... SDC_50 P2  SĐCN-CH_80
│  │   ├─ Gõ từ cuối «Hỗ trợ» → ra «QA-AUTOTEST Hỗ trợ» ................... SDC_51 P2  SĐCN-CH_81
│  │   ├─ Tên không có trong danh sách → «Không có dữ liệu phù hợp» (khách ghi: không hiện ghi chú) ... SDC_52 P1  SĐCN-TD_96 · SĐCN-TD_99 · SĐCN-CH_79 · FAIL tiềm năng (khách)
│  │   ├─ Tìm theo tên đơn vị «Phòng Công nghệ thông tin» → SĐCN-CH_82/98 không tìm theo đơn vị, SĐCN-TD_97/98 tìm theo đơn vị — ghi nhận ... SDC_53 P2  SĐCN-TD_97 · SĐCN-TD_98 · SĐCN-CH_82 · [PENDING Q-HKG-200]
│  │   ├─ Khoảng trắng đầu / cuối «  QA-AUTOTEST Thư ký  » → cắt khoảng trắng, ra thu_ky ... SDC_54 P2  SĐCN-CH_83 · SĐCN-TD_95
│  │   ├─ Chữ thường «qa-autotest thư ký» → cùng kết quả; không dấu «QA-AUTOTEST Thu ky» → ghi nhận ... SDC_55 P2  SĐCN-TD_95 · [PENDING Q-HKG-76]
│  │   └─ Từ khóa `</td>` → không lỗi, «Không có dữ liệu phù hợp», ô tìm hiện nguyên văn ... SDC_56 P2  SĐCN-CH_84 · checklist 2.6
│  └─ [CL]  Lọc theo vai trò (SĐCN-CH_85–86 · SĐCN-TD_105–108) ............ 6
│      ├─ Mặc định «Lọc tất cả»; mở ra có Chủ trì, Thư ký, Người tham gia, Khách mời, Hỗ trợ (khách: thiếu Thư ký) ... SDC_57 P1  SĐCN-CH_85 · SĐCN-TD_105 · SĐCN-TD_106 · FAIL tiềm năng (khách)
│      ├─ Lọc «Chủ trì» → chỉ chu_tri (khách: không lọc được) ............. SDC_58 P1  SĐCN-CH_86 · SĐCN-TD_107 · FAIL tiềm năng (khách)
│      ├─ Chọn nhiều vai trò Chủ trì + Hỗ trợ → hiện đúng 2 người ......... SDC_59 P2  SĐCN-TD_108
│      ├─ Phiên có khách mời → lọc «Khách mời» → chỉ khách ................ SDC_60 P2  SĐCN-TD_105 · SĐCN-TD_106
│      ├─ Tìm «QA-AUTOTEST» + lọc Thư ký → chỉ thu_ky; bỏ lọc → về đủ 4 ... SDC_61 P2  [EG]  checklist 3
│      └─ Phiên có ủy quyền → danh sách hiện người ủy quyền hay người nhận (spec cắt «Nếu ủy quyền thì sẽ hiện…») ... SDC_62 P3  [EG]  SĐCN-TD_97 · SĐCN-TD_100 · [PENDING Q-HKG-203]
│
├─ UC-07  Danh sách đã xếp chỗ ........................................... 12
│  ├─ [CL]  Hiển thị & bỏ khỏi sơ đồ (SĐCN-CH_87–93, 116 · SĐCN-TD_6, 119–121) ... 5
│  │   ├─ Chưa xếp ai: danh sách đã xếp trống, chữ «Tất cả các thành phần tham gia chưa được xếp chỗ» (spec «Chưa có vị…») ... SDC_63 P2  SĐCN-CH_87 · SĐCN-TD_6 · [Observed KS 2026-10-08] · Spec mismatch
│  │   ├─ Xếp 2 người → danh sách đã xếp đúng 2 người, có «Bỏ chọn tất cả» ... SDC_64 P2  SĐCN-CH_88 · SĐCN-CH_92
│  │   ├─ Tick 1 người đã xếp → «Bỏ chọn khỏi sơ đồ phòng họp» → avatar mất khỏi ảnh, về chưa xếp, thống kê giảm ... SDC_65 P1  SĐCN-CH_90 · SĐCN-TD_120
│  │   ├─ «Bỏ chọn tất cả» → mọi người về chưa xếp, ảnh không còn avatar, «Đã xếp chỗ: 0/4» ... SDC_66 P1  SĐCN-CH_93 · SĐCN-TD_121
│  │   └─ Icon X trên avatar ở ảnh sơ đồ → người đó về danh sách chưa xếp ... SDC_67 P1  SĐCN-CH_116 · SĐCN-TD_119
│  └─ [EP]  Tìm & lọc (SĐCN-CH_94–102 · SĐCN-TD_82–94) .................... 7
│      ├─ Tìm tên có trong danh sách đã xếp → chỉ người đó ................ SDC_68 P2  SĐCN-CH_94 · SĐCN-TD_82
│      ├─ Tìm tên không có → «Không có dữ liệu phù hợp» (khách: không hiện ghi chú) ... SDC_69 P1  SĐCN-TD_83 · SĐCN-TD_86 · SĐCN-CH_95 · FAIL tiềm năng (khách)
│      ├─ Tìm theo đơn vị / SĐT / email / vai trò → SĐCN-CH_98 «không tìm» vs SĐCN-TD_85 «tìm theo đơn vị» — ghi nhận ... SDC_70 P2  SĐCN-CH_98 · SĐCN-TD_85 · [PENDING Q-HKG-200]
│      ├─ Vệ sinh ô tìm (parity với danh sách chưa xếp): khoảng trắng đầu / cuối, chữ thường, `</td>` ... SDC_71 P3  SĐCN-CH_99 · SĐCN-CH_100 · SĐCN-TD_88
│      ├─ Lọc vai trò mặc định «Lọc tất cả», danh sách có Thư ký (khách: thiếu Thư ký) ... SDC_72 P1  [CL]  SĐCN-CH_101 · SĐCN-TD_91 · SĐCN-TD_92 · FAIL tiềm năng (khách)
│      ├─ Lọc «Thư ký» → chỉ thu_ky (khách: không lọc được) ............... SDC_73 P1  [CL]  SĐCN-CH_102 · SĐCN-TD_93 · FAIL tiềm năng (khách)
│      └─ Chọn nhiều vai trò ở danh sách đã xếp → hiện đủ người của các vai trò đã chọn ... SDC_74 P2  [CL]  SĐCN-TD_94
│
├─ UC-08  Kích thước & xoay sơ đồ (trong phòng) .......................... 5
│  └─ [CL]  Thay đổi kích thước, xoay (SĐCN-TD_77–81) ..................... 5
│      ├─ Mặc định ảnh sơ đồ vừa màn hình, có icon «Hiển thị kích thước vừa màn hình» ... SDC_75 P2  SĐCN-TD_77 · chưa quan sát
│      ├─ Phóng to / full màn hình → avatar giữ đúng vị trí tương đối trên ảnh ... SDC_76 P2  SĐCN-TD_78
│      ├─ Từ full màn hình về kích thước mặc định → avatar không lệch ..... SDC_77 P3  SĐCN-TD_79
│      ├─ Xoay 180° theo chiều kim đồng hồ → avatar không lệch khỏi ảnh ... SDC_78 P2  SĐCN-TD_80
│      └─ Phóng to kết hợp xoay 180° → avatar không lệch .................. SDC_79 P3  SĐCN-TD_81
│
├─ UC-09  Lưu / Hủy / đóng — thêm mới sơ đồ .............................. 10
│  ├─ [ST]  Lưu (SĐCN-CH_8, 104–105, 107) ................................. 5
│  │   ├─ Chọn sơ đồ → xếp 4 người → Lưu popup «Lưu sơ đồ phòng họp thành công!» → Lưu phiên → mở lại thấy sơ đồ + 4 vị trí ... SDC_80 P0  ★happy · SĐCN-CH_104 · SĐCN-CH_8
│  │   ├─ Chọn sơ đồ, không xếp ai → Lưu → Lưu phiên → mở lại có sơ đồ, «Đã xếp chỗ: 0/4» ... SDC_81 P1  SĐCN-CH_105
│  │   ├─ Phiên Bản nháp: xếp 2 người ở tab Sơ đồ → Lưu popup → Lưu phiên → «Gửi Duyệt» → mở lại giữ sơ đồ ... SDC_82 P2  SĐCN-CH_104 bước 5 (Gửi duyệt)
│  │   ├─ Phòng chưa cấu hình sơ đồ → Lưu popup → ghi nhận lưu được / báo lỗi ... SDC_83 P2  SĐCN-CH_107 · [PENDING Q-HKG-201]
│  │   └─ Bấm Lưu popup 2 lần thật nhanh → không lỗi, mở lại đúng một bộ vị trí ... SDC_84 P3  [EG]  checklist 13.1
│  └─ [ST]  Hủy / F5 / X / Đóng (SĐCN-CH_108–113) ......................... 5
│      ├─ Xếp chỗ → Hủy popup → Lưu phiên → mở lại không có sơ đồ ......... SDC_85 P1  SĐCN-CH_108
│      ├─ Xếp chỗ → X popup → Lưu phiên → mở lại không có sơ đồ ........... SDC_86 P2  SĐCN-CH_110
│      ├─ Xếp chỗ → F5 → mở lại không có sơ đồ ............................ SDC_87 P2  SĐCN-CH_109
│      ├─ Xếp chỗ → Lưu popup → «Đóng» form phiên (không Lưu phiên) → mở lại không có sơ đồ ... SDC_88 P1  SĐCN-CH_112
│      └─ Xếp chỗ → Lưu popup → X form phiên → mở lại không có sơ đồ ...... SDC_89 P2  SĐCN-CH_113
│
├─ UC-10  Chỉnh sửa sơ đồ đã lưu ......................................... 8
│  └─ [ST]  Sửa & hủy sửa (SĐCN-CH_114–122 · SĐCN-TD_109–112) ............. 8
│      ├─ Kéo avatar đã lưu sang vị trí khác → Lưu → Lưu phiên → mở lại ở vị trí mới ... SDC_90 P1  SĐCN-CH_114 · [PENDING Q-HKG-205]
│      ├─ Thêm «QA-AUTOTEST Người duyệt TL» vào phiên → hiện ở chưa xếp → xếp → Lưu → mở lại có 5 người trên ảnh ... SDC_91 P1  SĐCN-CH_115 · SĐCN-TD_104
│      ├─ Bỏ 1 người bằng icon X trên avatar → Lưu → Lưu phiên → mở lại người đó ở chưa xếp ... SDC_92 P1  SĐCN-CH_116
│      ├─ Đổi sang ảnh sơ đồ khác khi đã xếp (form phiên) → người đã xếp còn chỗ (khách: mất chỗ) ... SDC_93 P1  SĐCN-TD_109 · SĐCN-CH_117 · FAIL tiềm năng (khách)
│      ├─ Sửa (bỏ 1 người) → Hủy / X popup → mở lại giữ bản cũ ............ SDC_94 P2  SĐCN-CH_118 · SĐCN-CH_120 · SĐCN-TD_110
│      ├─ Sửa → Lưu popup → «Đóng» form phiên không Lưu → mở lại giữ bản cũ ... SDC_95 P2  SĐCN-CH_121 · SĐCN-CH_122
│      ├─ Sửa sơ đồ khi phiên Đang diễn ra — ghi nhận (L-02) .............. SDC_96 P3  [EG]  [PENDING Q-HKG-37] · L-02
│      └─ Gỡ thành phần đã xếp khỏi phiên → ghi nhận avatar còn trên sơ đồ hay mất ... SDC_97 P2  [EG]  [PENDING Q-HKG-202]
│
├─ UC-11  Sơ đồ theo nội dung & đồng bộ .................................. 6
│  └─ [CL]  Nội dung phiên (SĐCN-CH_9 · SĐCN-TD_7–12) ..................... 6
│      ├─ Phiên có ND1, ND2 và sơ đồ đã lưu → ND1 «Đồng bộ từ phiên họp» → sơ đồ ND1 giống sơ đồ phiên ... SDC_98 P1  SĐCN-CH_9 · chưa quan sát
│      ├─ Sau đồng bộ, sửa sơ đồ phiên → ND1 đổi theo hay không — ghi nhận ... SDC_99 P3  [EG]  SĐCN-CH_9 · [PENDING Q-HKG-204]
│      ├─ Trong phòng: mặc định hiện sơ đồ của phiên ...................... SDC_100 P2  SĐCN-TD_7
│      ├─ Ô chọn phiên / nội dung liệt kê tên phiên + ND1, ND2; chỉ chọn được 1 ... SDC_101 P2  SĐCN-TD_8 · SĐCN-TD_9 · SĐCN-TD_10
│      ├─ Chọn ND1 → hiện sơ đồ và thành phần của ND1 (khách: hiện sai thành phần) ... SDC_102 P1  SĐCN-TD_11 · FAIL tiềm năng (khách)
│      └─ Thống kê Tổng / Đã xếp chỗ / Chưa xếp chỗ trong phòng đúng số đã xếp ... SDC_103 P2  SĐCN-TD_4 · SĐCN-TD_12
│
├─ UC-12  Sao chép phiên ................................................. 2
│  └─ [CL]  Bản sao mang sơ đồ (SĐCN-CH_103 · D-20) ....................... 2
│      ├─ Sao chép phiên đã lưu sơ đồ → bản sao có cùng ảnh và vị trí ..... SDC_104 P1  SĐCN-CH_103 · D-20
│      └─ Sửa sơ đồ của bản sao → sơ đồ phiên nguồn không đổi ............. SDC_105 P2  [EG]  SĐCN-CH_103
│
├─ UC-13  Sơ đồ trong phòng họp (chu_tri, thu_ky) ........................ 5
│  └─ [CL]  Popup trong phòng (SĐCN-TD_1, 4–6, 82–112, 117–121) ........... 5
│      ├─ chu_tri: popup sơ đồ trong phòng có tiêu đề «Sơ đồ chỗ ngồi» + tên phiên, thống kê, hai danh sách, chọn sơ đồ ... SDC_106 P1  SĐCN-TD_4 · SĐCN-TD_5 · SĐCN-TD_6 · [Observed KS 2026-10-08: nút «Sơ đồ chỗ ngồi»]
│      ├─ Đồng bộ hai chiều: admin_A lưu ở form phiên → chu_tri thấy trong phòng; chu_tri bỏ 1 người → Lưu → admin_A mở form thấy ... SDC_107 P1  SĐCN-TD_117 · SĐCN-TD_120 · SĐCN-CH_104
│      ├─ Trong phòng đổi sang ảnh sơ đồ khác khi đã xếp → người đã gán giữ chỗ (khách: mất chỗ) ... SDC_108 P1  SĐCN-TD_109 · FAIL tiềm năng (khách)
│      ├─ Trong phòng sửa rồi Hủy / X → sơ đồ không đổi ................... SDC_109 P2  SĐCN-TD_110 · SĐCN-TD_111 · SĐCN-TD_112
│      └─ Tìm & lọc trong phòng (parity đại diện): tên đầy đủ, tên không có, lọc Chủ trì ... SDC_110 P2  SĐCN-TD_82 · SĐCN-TD_83 · SĐCN-TD_93 · parity UC-06/UC-07
│
├─ UC-14  Chỉ định phát biểu từ sơ đồ — phase 2 (D-19) ................... 6
│  └─ [CL]  Untest ở report (SĐCN-TD_63–76, 122–127) ...................... 6
│      ├─ Nút «Chỉ định phát biểu» hiện với chu_tri cho người đã điểm danh; không hiện với thanh_vien; không chỉ định được người Chưa điểm danh / Vắng mặt ... SDC_111 P3  SĐCN-TD_63 · SĐCN-TD_64 · SĐCN-TD_65 · [PENDING Q-HKG-16] · L-02
│      ├─ Popup nhập nội dung: Nội dung trống → «Nội dung chỉ định phát biểu không được để trống» ... SDC_112 P3  SĐCN-TD_66 · SĐCN-TD_67 · SĐCN-TD_68 · [PENDING Q-HKG-16]
│      ├─ Nội dung hợp lệ: có dấu, số, ký tự đặc biệt, thẻ HTML hiện dạng text, cắt khoảng trắng, dán, trùng nội dung trước ... SDC_113 P3  SĐCN-TD_69–76 · [PENDING Q-HKG-16]
│      ├─ Chỉ định thành công → người đó «Đang trong phát biểu», người đang phát biểu trước dừng ... SDC_114 P3  SĐCN-TD_122 · SĐCN-TD_123 · [PENDING Q-HKG-16]
│      ├─ Duyệt / Từ chối đăng ký phát biểu từ sơ đồ (lý do từ chối bắt buộc) — chi tiết ở HKG_DBP_ ... SDC_115 P3  SĐCN-TD_124 · SĐCN-TD_125 · SĐCN-TD_126 · [PENDING Q-HKG-16]
│      └─ Kết thúc phát biểu từ sơ đồ → «Đã phát biểu» — chi tiết ở HKG_DHP_ / HKG_DBP_ ... SDC_116 P3  SĐCN-TD_127 · [PENDING Q-HKG-16]
│
├─ UC-15  An toàn thông tin .............................................. 3
│  └─ [EG]  Nội dung độc hại .............................................. 3
│      ├─ Ảnh sơ đồ SVG có script (phòng QA) → hiển thị ở popup chọn sơ đồ và popup Sắp xếp không chạy script ... SDC_117 P1  [security] · HKG_PH_119 · checklist 19
│      ├─ Khách mời tên có `<img onerror>` mời vào phiên → hiện dạng text ở hai danh sách và nhãn avatar ... SDC_118 P2  [security] · checklist 19
│      └─ Ô «Tìm kiếm theo tên» gõ `<img src=x onerror>` → không chạy, hiện dạng text ... SDC_119 P2  [security] · checklist 19 · checklist 2.6
│
├─ UC-16  Vòng đời phòng × phiên ......................................... 2
│  └─ [EG]  Đổi phòng / ảnh sau khi đã lưu sơ đồ .......................... 2
│      ├─ Đổi Địa điểm phiên sang phòng khác sau khi đã lưu sơ đồ → ghi nhận sơ đồ cũ giữ / xóa ... SDC_120 P2  [PENDING Q-HKG-202]
│      └─ Xóa ảnh khỏi phòng (sửa phòng) khi phiên đang dùng ảnh đó → ghi nhận sơ đồ của phiên ... SDC_121 P2  [PENDING Q-HKG-202] · [PENDING Q-HKG-59]
│
├─ UC-17  Bổ sung sau review Jordan W6 ................................... 4
│  └─ [EG]  TC phát sinh sau review ....................................... 4
│      ├─ Hai phiên dùng chung một phòng: sơ đồ của phiên A không bị ghi sang phiên B (sơ đồ lưu theo phiên, không theo phòng) ... SDC_122 P1  Jordan W6 #26 · SĐCN-CH_104
│      ├─ thu_ky bỏ 1 người khỏi sơ đồ trong phòng → Lưu → admin_A thấy ở form phiên; không vào được phòng → Blocked theo L-02 ... SDC_123 P2  [AUTHZ]  Jordan W6 #27 · SĐCN-CH_3 · SĐCN-TD_120 · L-02
│      ├─ Double-click «Thêm vào sơ đồ phòng họp» → không nhân đôi avatar ... SDC_124 P3  Jordan W6 #28 · checklist 13.1
│      └─ F5 trong phòng khi đang sửa sơ đồ chưa Lưu → giữ bản đã lưu ..... SDC_125 P3  [ST]  Jordan W6 #29 · SĐCN-TD_110 · [PENDING Q-HKG-55]
│
```

### Ma trận kỹ thuật

| UC | EP | BVA | DT | ST | EG | CL | AUTHZ | Tổng |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| UC-01 Quyền truy cập & lối vào sơ đồ | – | – | – | – | – | – | 12 | 12 |
| UC-02 Popup «Sắp xếp chỗ ngồi» — giao diện | – | – | – | – | – | 6 | – | 6 |
| UC-03 Chọn sơ đồ phòng họp | – | – | – | – | 2 | 5 | – | 7 |
| UC-04 Quản lý phòng họp từ popup (D-30 mục 5 — chi tiết trường ở HKG_PH_) | 8 | 3 | – | – | – | 4 | – | 15 |
| UC-05 Danh sách chưa xếp chỗ — xếp chỗ | – | – | – | – | 1 | 7 | – | 8 |
| UC-06 Tìm kiếm & lọc — danh sách chưa xếp chỗ | 8 | – | – | – | 2 | 4 | – | 14 |
| UC-07 Danh sách đã xếp chỗ | 4 | – | – | – | – | 8 | – | 12 |
| UC-08 Kích thước & xoay sơ đồ (trong phòng) | – | – | – | – | – | 5 | – | 5 |
| UC-09 Lưu / Hủy / đóng — thêm mới sơ đồ | – | – | – | 9 | 1 | – | – | 10 |
| UC-10 Chỉnh sửa sơ đồ đã lưu | – | – | – | 6 | 2 | – | – | 8 |
| UC-11 Sơ đồ theo nội dung & đồng bộ | – | – | – | – | 1 | 5 | – | 6 |
| UC-12 Sao chép phiên | – | – | – | – | 1 | 1 | – | 2 |
| UC-13 Sơ đồ trong phòng họp (chu_tri, thu_ky) | – | – | – | – | – | 5 | – | 5 |
| UC-14 Chỉ định phát biểu từ sơ đồ — phase 2 (D-19) | – | – | – | – | – | 6 | – | 6 |
| UC-15 An toàn thông tin | – | – | – | – | 3 | – | – | 3 |
| UC-16 Vòng đời phòng × phiên | – | – | – | – | 2 | – | – | 2 |
| UC-17 Bổ sung sau review Jordan W6 | – | – | – | 1 | 2 | – | 1 | 4 |
Priority: P0 4 · P1 41 · P2 56 · P3 24.

### Bảng happy path

| Bước | Lá |
|---|---|
| admin_A mở tab «Sơ đồ chỗ ngồi» → popup «Sắp xếp chỗ ngồi» | HKG_SDC_01 |
| Chọn ảnh sơ đồ của phòng → «Xác nhận» | HKG_SDC_20 |
| Tick một người → «Thêm vào sơ đồ phòng họp» | HKG_SDC_43 |
| «Chọn tất cả» → Thêm | HKG_SDC_46 |
| Lưu popup → Lưu phiên → mở lại giữ sơ đồ | HKG_SDC_80 |
| Đổi chỗ / thêm người / bỏ người → Lưu | HKG_SDC_90, HKG_SDC_91, HKG_SDC_92 |
| chu_tri mở sơ đồ trong phòng, thấy đồng bộ với form phiên | HKG_SDC_106, HKG_SDC_107 |

### Ma trận control

| Control | Loại | Mục checklist đã phủ | Lá |
|---|---|---|---|
| Tab «Sơ đồ chỗ ngồi» · nút «Chọn sơ đồ phòng họp» | tab + button | 10 (bấm, mở đúng màn) | HKG_SDC_01, HKG_SDC_13 |
| Popup «Sắp xếp chỗ ngồi» | modal | 1, 14, 18 (giao diện, zoom, Tab / Esc / bấm ngoài, chính tả) | HKG_SDC_14–18 |
| Popup «Chọn sơ đồ phòng họp» | picker ảnh | 10, 14 (rỗng, 1 ảnh, 2 ảnh, đóng, Xác nhận khi chưa chọn) | HKG_SDC_19–25 |
| Nút «Quản lý phòng họp» + form phòng | button + form | 1, 12 (thông báo riêng; chi tiết trường trỏ HKG_PH_) | HKG_SDC_26–40 |
| «Danh sách chưa xếp chỗ» + «Chọn tất cả» + ô chọn | list + checkbox | 8, 9 (mặc định, cuộn, chọn 1 / nhiều / tất cả) | HKG_SDC_41–46 |
| Nút «Thêm vào sơ đồ phòng họp» | button | 10 (hiện / ẩn theo tick) | HKG_SDC_43–44, HKG_SDC_48 |
| Kéo-thả người / avatar | drag & drop | 16 (thả lên ảnh, đổi chỗ) | HKG_SDC_47, HKG_SDC_90 |
| «Danh sách đã xếp chỗ» + «Bỏ chọn tất cả» + «Bỏ chọn khỏi sơ đồ phòng họp» | list + button | 8, 9, 10 | HKG_SDC_63–66 |
| Icon X trên avatar | button | 10 | HKG_SDC_67, HKG_SDC_92 |
| Ô «Tìm kiếm theo tên» (hai danh sách) | search | 2.6 (đầy đủ, Enter, từ cuối, không có, trim, HOA-thường, không dấu, ký tự đặc biệt, XSS) | HKG_SDC_49–56, HKG_SDC_68–71, HKG_SDC_119 |
| Ô «Lọc theo vai trò» (hai danh sách) | multi-select | 3 (mặc định, 1 / nhiều giá trị, kết hợp tìm) | HKG_SDC_57–61, HKG_SDC_72–74 |
| Ảnh sơ đồ: vừa màn hình / full / xoay | viewer | 13.1 | HKG_SDC_75–79 |
| Nút «Lưu» / «Hủy» / X popup | button | 10, 13.1 (double-click), 18 | HKG_SDC_80–89, HKG_SDC_94–95 |
| Ô chọn phiên / nội dung (trong phòng) | dropdown | 3 (mặc định, liệt kê, chọn 1) | HKG_SDC_100–102 |
| «Đồng bộ từ phiên họp» (nội dung) | button | 10 | HKG_SDC_98–99 |
| «Chỉ định phát biểu» + popup Nội dung | button + text input | 1, 10, 19 (phase 2) | HKG_SDC_111–116 |

### Ranh giới với sheet khác

- **Phòng họp `HKG_PH_` (wave 1)**: trường phòng (Tên, Kinh độ, Vĩ độ, upload sơ đồ, thư viện) kiểm đầy đủ ở HKG_PH_42–HKG_PH_126. Sheet này chỉ kiểm lối vào từ popup + một lượt Lưu (HKG_SDC_26–29) + thông báo riêng khi mở form từ popup (HKG_SDC_30–40), mỗi lá trỏ ID gốc (D-30 mục 5).
- **Form phiên `HKG_TSP_` (wave 2)**: tab Sơ đồ ở wave 2 chỉ giữ chỗ; Lưu phiên happy là TSP. Sheet này dùng `LUU_PHIEN` làm bước, không kiểm lại form phiên.
- **Ủy quyền (wave 3)**: HKG_SDC_62 chỉ dùng helper `UQ` để dựng dữ liệu, kiểm cách sơ đồ hiển thị người ủy quyền.
- **Điều hành phát biểu `HKG_DHP_` / đăng ký phát biểu `HKG_DBP_` (wave 3)**: duyệt / từ chối / kết thúc phát biểu kiểm ở đó; HKG_SDC_115, HKG_SDC_116 chỉ kiểm lối vào từ sơ đồ.
- **Khách mời `HKG_KM_`**: HKG_SDC_60, HKG_SDC_118 chỉ tạo khách tối thiểu (như HKG_KM_46) để có thành phần Khách mời.
- **Thư viện tài liệu (sheet TVT)**: HKG_SDC_39 chỉ dùng thư viện làm nguồn chọn ảnh; CRUD thư viện thuộc TVT.
- Sao chép phiên (D-20): chỉ kiểm phần sơ đồ được chép (HKG_SDC_104, HKG_SDC_105).

### Đề xuất GỘP / BỎ

- **Đã gộp:** SĐCN-TD_20–62 (form phòng mở từ sơ đồ, ~43 dòng) → 11 lá HKG_SDC_30–40, mỗi lá một thông báo riêng, trỏ HKG_PH_ (D-30 mục 5). SĐCN-CH_24–55 (cùng nội dung ở report cấu hình) gộp vào cùng các lá.
- **Đã gộp:** SĐCN-TD_69–76 (nội dung chỉ định phát biểu hợp lệ: dấu, số, ký tự đặc biệt, HTML, trim, dán, trùng) → HKG_SDC_113 — phase 2, chưa có UI.
- **Đã gộp:** vệ sinh ô tìm danh sách đã xếp (SĐCN-CH_99–100, SĐCN-TD_87–90) → HKG_SDC_71 vì logic dùng chung với danh sách chưa xếp (HKG_SDC_54–56).
- **Đã gộp:** tìm / lọc trong phòng (SĐCN-TD_82–108 phía Tham dự) → một lá parity HKG_SDC_110; chi tiết phủ ở form phiên (HKG_SDC_49–61, HKG_SDC_68–74).
- **Bỏ:** xóa phòng đang được phiên dùng — trùng HKG_PH_118, không tạo lá mới.

### Ngoài phạm vi

- Sơ đồ trong phòng khi phiên «Đang diễn ra», và thu_ky / thanh_vien / ho_tro vào phòng: phụ thuộc L-02 (ADO #7982) — các lá HKG_SDC_03–05, HKG_SDC_96, HKG_SDC_111–116 Blocked tới khi sửa.
- Chỉ định phát biểu (phase 2, Q-HKG-16): giữ lá P3 HKG_SDC_111–116; UI chưa có thì ghi nhận, Not test (D-19).
- Ảnh sơ đồ > 50MB: chưa có file ảnh > 50MB trong `shared/upload-fixtures/` (chỉ có PDF 50MB) — HKG_SDC_38 Blocked tới khi bổ sung fixture.
- Tài khoản khách mời đăng nhập (Q-HKG-01) và tài khoản chia quyền lẻ (Q-HKG-167): HKG_SDC_06, HKG_SDC_10 Blocked.
- Hai người cùng sửa sơ đồ một phiên (Q-HKG-81) và responsive / a11y sâu (Q-HKG-70): chỉ phủ zoom ở HKG_SDC_17.
- Lane `security` (HKG_SDC_11, HKG_SDC_12, HKG_SDC_117–119) chỉ chạy khi người dùng gọi tên lane trong lượt chạy.


---

## 4. Sheet «Kết luận» — prefix `HKG_KL_` — **103 TC**

Nguồn: report khách «(Tham dự) Kết luận» KL_1–154 (viết cho UI cũ — lệch UI iMeeting ghi «Spec mismatch») · ma trận quyền «Thao tác cho màn hình tham gia» dòng 75–79 (Xem = Chủ trì, Thư kí, Cá nhân / Đơn vị / Nhóm tham gia, Khách mời; Thêm / Sửa / Xóa = Chủ trì, Thư kí) · khảo sát `results/survey-wave6-2026-10-08T11-42-46/BAO-CAO-KHAO-SAT.md` §4, §6, §7.1 (nhãn ghi `[Observed KS 2026-10-08]`) · D-17, D-19, D-29, D-30.
Màn: phòng họp › thanh công cụ đáy icon Điều hành (aria-label «solution») › panel Điều hành › tab «Kết luận». Khảo sát chỉ thấy bằng `chu_tri` khi phiên còn «Công bố»; **chưa quan sát** nút lưu / sửa / xóa kết luận, popup «Tạo văn bản kết luận», nơi người dự xem kết luận → mọi nhãn đó kèm câu dự phòng (R-75) và case gốc (HKG_KL_11 tạo · HKG_KL_28 sửa · HKG_KL_33 xóa · HKG_KL_56 popup · HKG_KL_57 lưu văn bản).
Cổng 2 — QA ủy quyền theo D-30; cổng nghiệp vụ vẫn giữ (PENDING / Blocked), không log bug (H-02).
Dữ liệu: mỗi case dựng phiên `QA-AUTOTEST <MÃ> <RUN_ID> Phiên` Công bố hôm nay (giờ bắt đầu = hiện tại + 10 phút, có `ND1 QA`, `ND2 QA`), kết luận / văn bản `QA-AUTOTEST <MÃ> <RUN_ID> <hậu tố>`; sau case: xóa kết luận và văn bản → thư viện (nếu văn bản có thể vào thư viện, R-74) → phiếu (HKG_KL_59) → `DON_PHIEN`, đọc lại 0 dòng (D-01, D-02). Case cần «Đang diễn ra» hoặc người dự vào phòng gắn `L02` (L-02, ADO #7982) và kết thúc phiên trước khi xóa (`SC3_CHAY`). Nhóm trình soạn KL_RT (HKG_KL_71…87) dùng chung một phiên: HKG_KL_71 dựng, HKG_KL_87 dọn, các case giữa chỉ soạn thử rồi Hủy (R-69).
Helper riêng: `tc-data/kl-chung.js`. Nguồn TC: `kl-a.js` (01–48) · `kl-b.js` (49–96) · `kl.js` gộp.

### Business rule

| Mã | Nội dung | Nguồn |
|---|---|---|
| BR-01 | Tab «Kết luận» nằm trong panel Điều hành của phòng họp, cạnh tab «Diễn biến» | Observed KS §4 · §6 |
| BR-02 | Thanh tab có «Lọc kết luận», «Tạo văn bản kết luận», «Tạo kết luận»; select «Chọn biểu mẫu văn bản kết luận», «Nội dung: <tiêu đề phiên>»; ô «Tìm kiếm kết luận»; ô nhập placeholder «Nhập kết luận...» | Observed KS §4 · KL_1, KL_4 |
| BR-03 | Xem kết luận: Chủ trì, Thư kí, Cá nhân / Đơn vị / Nhóm tham gia, Khách mời. Thêm / Sửa / Xóa: Chủ trì, Thư kí. Người hỗ trợ: KL_2 cho xem, ma trận không liệt kê | Ma trận dòng 75–79 · KL_1–2 · Q-HKG-208 |
| BR-04 | Nội dung kết luận bắt buộc; chỉ khoảng trắng coi như trống; cắt khoảng trắng đầu / cuối | KL_19, KL_25 |
| BR-05 | Nội dung nhận chữ có dấu, số, ký tự đặc biệt, thẻ HTML hiện dạng chữ; cho phép trùng; «không giới hạn» độ dài (không có ngưỡng — ⊘0) | KL_20–27 · Q-HKG-117 |
| BR-06 | Kết luận gắn theo phiên hoặc nội dung đang chọn ở select «Nội dung»; lưu xong hiện ở danh sách | KL_16, KL_37 |
| BR-07 | Sửa / xóa kết luận; xóa xong người tham gia không còn thấy | KL_38–39 |
| BR-08 | Tìm theo nội dung: không phân biệt HOA / thường, cắt khoảng trắng, ký tự đặc biệt không lỗi; không có kết quả → «Không có giá trị hợp lệ» | KL_6–13, KL_28–31 · Q-HKG-107 |
| BR-09 | Lọc theo nội dung, spec cho chọn nhiều; spec mặc định «Không có» nhưng UI mặc định là phiên | KL_14–17, KL_32–34 · Observed KS §4 |
| BR-10 | «Tạo văn bản kết luận» mở mẫu có Tiêu đề, Thành phần tham dự, Nội dung, Biểu quyết (nếu có); lưu, sửa, xóa (popup «Xác nhận xóa <tên>?»), tải xuống, xuất PDF | KL_40–47 · Q-HKG-50 |
| BR-11 | Mở tab hiện toast «Không thể tải danh sách biểu mẫu»; nguồn biểu mẫu chưa rõ | Observed KS §4, §7.1 · Q-HKG-207 |
| BR-12 | Trình soạn văn bản: kiểu văn bản, phông (Times New Roman), cỡ 13, B/I/U, căn lề, thụt lề, danh sách, ảnh, bảng 10 × 10, liên kết, màu, cắt / dán, xóa định dạng (cỡ 12), tìm / thay, in, Mã HTML; nhiều dòng «Thư viện ko hỗ trợ» | KL_48–152 · Q-HKG-209 |
| BR-13 | Kết luận / văn bản không được chạy script | KL_153–154 |
| BR-14 | Tạo / sửa / xóa kết luận khi phiên còn Công bố và sau khi kết thúc — chưa ai chốt | Q-HKG-206 |

Bảng quyết định — vai trò × thao tác (ma trận dòng 75–79; ô «?» = PENDING):

| Vai trò | Xem | Tạo kết luận / văn bản | Sửa | Xóa | Lá UI | Lá API |
|---|---|---|---|---|---|---|
| chu_tri | có | có | có | có | HKG_KL_01, 11, 28, 33 | — |
| thu_ky | có | có | ? với kết luận của chu_tri | ? với kết luận của chu_tri | HKG_KL_02, 31, 36 | — |
| thanh_vien | có | không | không | không | HKG_KL_03, 35, 70 | HKG_KL_93, 94, 95 |
| ho_tro | ? | không | không | không | HKG_KL_04 | HKG_KL_96 |
| Khách mời | có | không | không | không | HKG_KL_05 | — |

### Cây

```
SHEET: Kết luận          prefix HKG_KL          103 TC + 1 charter
│
├─ UC-01  Quyền & lối vào tab Kết luận ................................... 5
│  └─ [AUTHZ]  Vai trò × Kết luận (KL_1–2 · ma trận «Thao tác cho màn hình tham gia» dòng 75–79) ... 5
│      ├─ chu_tri vào phòng phiên Công bố → panel Điều hành → tab «Kết luận» có Lọc kết luận · Tạo văn bản kết luận · Tạo kết luận, select «Chọn biểu mẫu văn bản kết luận», «Nội dung: <phiên>», ô «Tìm kiếm kết luận», ô «Nhập kết luận...» ... KL_01 P1  ★happy · KL_1 · KL_4 · ma trận dòng 76–79 · [Observed KS 2026-10-08]
│      ├─ thu_ky vào phòng phiên Công bố → tab «Kết luận» có Tạo kết luận · Tạo văn bản kết luận; tạo được 1 kết luận ... KL_02 P1  KL_1 · ma trận dòng 77 · không vào được phòng → L-02
│      ├─ thanh_vien (Cá nhân tham gia) trong phòng Đang diễn ra: thấy kết luận chu_tri vừa tạo, có ô tìm; không có Tạo kết luận · Tạo văn bản kết luận · nút sửa / xóa ... KL_03 P0  KL_2 · ma trận dòng 75, 77–79 · L-02
│      ├─ ho_tro trong phòng Đang diễn ra: ghi nhận có xem được kết luận không; không có nút Tạo / sửa / xóa ... KL_04 P1  KL_2 ≠ ma trận dòng 75 · [PENDING Q-HKG-208] · L-02
│      └─ Khách mời trong phòng: xem được kết luận, không có nút Tạo / sửa / xóa ... KL_05 P2  KL_2 · ma trận dòng 75 · [PENDING Q-HKG-01] chưa có tài khoản khách mời · L-02
│
├─ UC-02  Giao diện tab Kết luận ......................................... 5
│  └─ [CL]  Giao diện, mặc định (KL_3–5) .................................. 5
│      ├─ Tổng thể tab «Kết luận»: căn lề, font, chính tả mọi nhãn / placeholder; zoom 80% / 200% không vỡ ... KL_06 P3  KL_3 · D-29
│      ├─ Mặc định: ô «Tìm kiếm kết luận» trống, select «Nội dung: <phiên>», ô «Nhập kết luận...» trống; spec «Lọc theo: Không có» → ghi lệch ... KL_07 P2  KL_4 · KL_6 · KL_14 · [Observed KS 2026-10-08] · Spec mismatch
│      ├─ Danh sách kết luận: chữ căn trái, rê chuột đổi màu nền dòng; ghi nhận thứ tự (cũ trước / mới trước) ... KL_08 P3  KL_5 · [PENDING Q-HKG-72]
│      ├─ Mở tab «Kết luận»: có / không toast «Không thể tải danh sách biểu mẫu»; select «Chọn biểu mẫu văn bản kết luận» liệt kê gì ... KL_09 P1  [Observed KS 2026-10-08] · FAIL tiềm năng khảo sát §7.1 · [PENDING Q-HKG-207]
│      └─ Phiên chưa có kết luận: trạng thái rỗng của danh sách — chép chữ ... KL_10 P3  [EG]  [PENDING Q-HKG-107]
│
├─ UC-03  Thêm kết luận .................................................. 17
│  ├─ [CL]  Thêm kết luận — happy path (KL_18, KL_37) ..................... 2
│  │   ├─ chu_tri nhập nội dung → lưu → kết luận hiện ở danh sách; F5 vẫn còn (phiên còn Công bố) ... KL_11 P0  ★happy · KL_37 · KL_18 · [PENDING Q-HKG-206] tạo khi phiên còn Công bố
│  │   └─ Chọn «Nội dung» = ND1 rồi tạo kết luận → kết luận thuộc ND1; chọn lại phiên → ghi nhận kết luận ND1 còn hiện không ... KL_12 P1  KL_37 «phiên họp/nội dung» · KL_16
│  ├─ [EP]  Ô «Nhập kết luận...» (KL_19–27) ............................... 11
│  │   ├─ Để trống → lưu: bị chặn, báo lỗi (spec «nội dung kết luận không được để trống»), không thêm dòng ... KL_13 P1  KL_19 · [PENDING Q-HKG-107] chữ lỗi
│  │   ├─ Chỉ khoảng trắng → bị chặn như để trống ......................... KL_14 P1  KL_19 · KL_25
│  │   ├─ Chữ có dấu và không dấu «Kết luận phiên họp — ket luan» → lưu, hiện đúng nguyên văn ... KL_15 P2  KL_20
│  │   ├─ Chỉ số «1234567890» → lưu, hiện đúng ............................ KL_16 P2  KL_21
│  │   ├─ Ký tự đặc biệt «@ # $ % ^ & * ( ) [ ] { } / \ ; : ? ! _ -» → lưu, hiện đúng ... KL_17 P2  KL_22
│  │   ├─ Thẻ HTML «<b>đậm</b> <i>nghiêng</i>» → hiện nguyên văn dạng chữ (không in đậm), F5 vẫn vậy ... KL_18 P1  KL_24
│  │   ├─ Khoảng trắng đầu / cuối → lưu đã cắt khoảng trắng ............... KL_19 P2  KL_25
│  │   ├─ Dán (Ctrl+V) nội dung từ clipboard → lưu đúng nội dung đã dán ... KL_20 P2  KL_26
│  │   ├─ Nội dung trùng kết luận đã có → vẫn tạo được, danh sách có 2 dòng ... KL_21 P2  KL_27
│  │   ├─ Nhiều dòng: ghi nhận Enter gửi hay xuống dòng; nội dung 3 dòng lưu giữ đúng xuống dòng ... KL_22 P2  [EG]  checklist 2.10
│  │   └─ Emoji «Kết luận 📌» → ghi nhận lưu / hiện ........................ KL_23 P3  [EG]  [PENDING Q-HKG-85]
│  ├─ [EG]  Độ dài thăm dò (KL_23 «không giới hạn», ⊘0) ................... 2
│  │   ├─ 5.000 ký tự → ghi nhận lưu đủ / cắt / báo lỗi, không 5xx (5.000 là mẫu, ⊘0) ... KL_24 P2  KL_23 · [PENDING Q-HKG-117] · [Jordan W6 KL: BVA → EG, không có biên spec]
│  │   └─ Dán 20.000 ký tự → ghi nhận, không treo, không 5xx (⊘0) ......... KL_25 P3  KL_23 · [PENDING Q-HKG-117] · [Jordan W6 KL: BVA → EG, không có biên spec]
│  └─ [EG]  Thao tác lặp .................................................. 2
│      ├─ Bấm lưu 2 lần thật nhanh → chỉ 1 kết luận ....................... KL_26 P2  checklist 13.1
│      └─ Tạo 3 kết luận liên tiếp → đủ 3 dòng, ô nhập trống lại sau mỗi lần ... KL_27 P2  KL_37
│
├─ UC-04  Sửa kết luận ................................................... 5
│  └─ [CL]  Sửa (KL_39) ................................................... 5
│      ├─ chu_tri sửa nội dung kết luận → lưu → hiện nội dung mới; F5 vẫn còn ... KL_28 P1  ★happy · KL_39 · nút sửa chưa quan sát
│      ├─ Sửa xóa trống nội dung → lưu bị chặn, giữ nội dung cũ ........... KL_29 P1  [EP]  KL_19 · KL_39
│      ├─ Sửa rồi Hủy / Esc → giữ nội dung cũ; ghi nhận có hỏi bỏ thay đổi không ... KL_30 P2  [PENDING Q-HKG-68]
│      ├─ thu_ky sửa kết luận do chu_tri tạo → ghi nhận được hay bị chặn ... KL_31 P2  [AUTHZ]  KL_1 · [PENDING Q-HKG-208]
│      └─ chu_tri và thu_ky cùng mở sửa một kết luận, lần lượt lưu → ghi nhận ghi đè hay báo xung đột ... KL_32 P3  [EG]  [PENDING Q-HKG-81]
│
├─ UC-05  Xóa kết luận ................................................... 4
│  └─ [CL]  Xóa (KL_38) ................................................... 4
│      ├─ chu_tri xóa kết luận → dòng mất; F5 không còn ................... KL_33 P1  ★happy · KL_38 · nút xóa chưa quan sát
│      ├─ Xóa → hộp xác nhận (nếu có) → Hủy → kết luận còn; ghi nhận có hộp xác nhận không ... KL_34 P2  checklist 14 · 18
│      ├─ Sau khi chu_tri xóa, thanh_vien trong phòng không còn thấy kết luận đó ... KL_35 P1  KL_38 · L-02
│      └─ thu_ky xóa kết luận do chu_tri tạo → ghi nhận được hay bị chặn ... KL_36 P2  [AUTHZ]  KL_1 · [PENDING Q-HKG-208]
│
├─ UC-06  Tìm kiếm kết luận .............................................. 12
│  └─ [EP]  Ô «Tìm kiếm kết luận» (KL_6–13, KL_28–31) ..................... 12
│      ├─ Ô trống, Enter → hiện đủ kết luận (không bắt buộc nhập) ......... KL_37 P2  KL_6 · KL_7
│      ├─ Từ khóa có trong nội dung → chỉ kết luận chứa từ khóa ........... KL_38 P1  ★happy · KL_28 · KL_8
│      ├─ Từ khóa khác HOA / thường («KẾT LUẬN» ↔ «kết luận») → cùng kết quả ... KL_39 P1  KL_9
│      ├─ Từ khóa không dấu với nội dung có dấu → ghi nhận ................ KL_40 P3  [PENDING Q-HKG-76]
│      ├─ Từ khóa «%», «Alp_a», «</td>», «@#$» → không lỗi, không trả toàn bộ danh sách, chữ hiện dạng text ... KL_41 P2  KL_10
│      ├─ Từ khóa có khoảng trắng đầu / cuối → vẫn ra kết luận (đã cắt khoảng trắng) ... KL_42 P2  KL_11
│      ├─ Từ khóa tiếng Việt có dấu gõ bằng bộ gõ → ra đúng, không lỗi font ... KL_43 P2  KL_12
│      ├─ Dán từ khóa (Ctrl+V) → ra đúng .................................. KL_44 P3  KL_13
│      ├─ Không có kết quả → danh sách trống kèm chữ (spec «Không có giá trị hợp lệ») ... KL_45 P2  KL_29 · [PENDING Q-HKG-107]
│      ├─ Tìm theo tên nội dung «ND1 QA» / tên phiên → ghi nhận có trả kết luận không ... KL_46 P3  [EG]  KL_28 (ghi chú khách «Không tìm được tên nội dung, tên phiên họp»)
│      ├─ Xóa từ khóa → Enter → về danh sách mặc định ..................... KL_47 P2  KL_31
│      └─ F5 sau khi tìm → ghi nhận giữ hay mất từ khóa ................... KL_48 P3  [PENDING Q-HKG-55]
│
├─ UC-07  Lọc theo nội dung .............................................. 7
│  └─ [CL]  Select «Nội dung» / nút «Lọc kết luận» (KL_14–17, KL_32–34) ... 7
│      ├─ Mở select «Nội dung»: liệt kê phiên + ND1, ND2; bấm «Lọc kết luận» → ghi nhận mở gì ... KL_49 P2  KL_15 · [Observed KS 2026-10-08]
│      ├─ Chọn ND1 → chỉ kết luận của ND1 ................................. KL_50 P1  ★happy · KL_32 · KL_16
│      ├─ Chọn cùng lúc ND1 và ND2 → ghi nhận chọn nhiều được không ....... KL_51 P2  KL_17 · Spec mismatch nếu chỉ chọn được một
│      ├─ Chọn ND2 chưa có kết luận → danh sách trống kèm chữ (spec «Không có giá trị hợp lệ») ... KL_52 P2  KL_32 · [PENDING Q-HKG-107]
│      ├─ Chọn ND1 + từ khóa → chỉ kết luận ND1 chứa từ khóa .............. KL_53 P1  [DT]  KL_33 · KL_30
│      ├─ Bỏ lọc (chọn lại phiên) → về danh sách mặc định ................. KL_54 P2  KL_34
│      └─ F5 khi đang lọc → ghi nhận giữ hay mất giá trị lọc .............. KL_55 P3  KL_34 (ghi chú khách «F5 bị mất giá trị lọc») · [PENDING Q-HKG-55]
│
├─ UC-08  Văn bản kết luận ............................................... 15
│  ├─ [CL]  Tạo văn bản kết luận (KL_40–43) ............................... 9
│  │   ├─ Bấm «Tạo văn bản kết luận» → popup mẫu văn bản có Tiêu đề, Thành phần tham dự, Nội dung, Biểu quyết (nếu có) đúng của phiên ... KL_56 P1  ★happy · KL_40 · popup chưa quan sát
│  │   ├─ Lưu văn bản kết luận → hiện ở danh sách văn bản tab «Kết luận» ... KL_57 P1  ★happy · KL_40
│  │   ├─ Chọn biểu mẫu ở «Chọn biểu mẫu văn bản kết luận» rồi tạo văn bản → nội dung theo biểu mẫu ... KL_58 P2  [PENDING Q-HKG-207]
│  │   ├─ Phiên có phiếu biểu quyết gắn phiên → văn bản có mục Biểu quyết ... KL_59 P2  [DT]  KL_40 «Biểu quyết (nếu có)» · [PENDING Q-HKG-224]
│  │   ├─ Phiên không có phiếu → văn bản không có mục Biểu quyết (hoặc mục trống) ... KL_60 P2  [DT]  KL_41–43 · [PENDING Q-HKG-224]
│  │   ├─ Thời gian phiên trên văn bản đầy đủ ngày, giờ bắt đầu và giờ kết thúc ... KL_61 P2  [EG]  KL_40 (ghi chú khách «Thời gian phiên họp kết thúc hiển thị ko đầy đủ»)
│  │   ├─ Mở popup rồi Hủy / X → không thêm văn bản ....................... KL_62 P2  KL_40
│  │   ├─ Lưu văn bản khi tên để trống → ghi nhận chặn / tên mặc định ..... KL_63 P2  [EP]  [PENDING Q-HKG-224]
│  │   └─ Sửa văn bản đã lưu → mở lại, đổi nội dung, lưu → nội dung mới ... KL_64 P2  KL_1 «Thêm/sửa/xóa văn bản kết luận»
│  ├─ [CL]  Xóa văn bản kết luận (KL_44–47) ............................... 3
│  │   ├─ Xóa văn bản → popup «Xác nhận xóa <tên văn bản>?» → xác nhận → văn bản mất ... KL_65 P1  ★happy · KL_44
│  │   ├─ Xóa văn bản → popup → Hủy → văn bản còn ......................... KL_66 P2  KL_45
│  │   └─ Xóa văn bản → popup → X / Esc / bấm ra ngoài → văn bản còn ...... KL_67 P2  KL_46 · KL_47 · [PENDING Q-HKG-68]
│  └─ [CL]  Tải xuống · Xuất PDF · người xem .............................. 3
│      ├─ Tải xuống văn bản → file tải về mở được, nội dung khớp văn bản ... KL_68 P2  mục «Tải xuống văn bản kết luận» (report không có dòng kiểm) · [PENDING Q-HKG-224]
│      ├─ Xuất PDF → file .pdf mở được, nội dung khớp văn bản ............. KL_69 P2  mục «Xuất định dạng PDF» (report không có dòng kiểm)
│      └─ thanh_vien trong phòng xem được văn bản kết luận, không có nút xóa / sửa ... KL_70 P1  [AUTHZ]  KL_2 · L-02
│
├─ UC-09  Trình soạn văn bản kết luận (rich text) ........................ 17
│  └─ [CL]  Công cụ soạn thảo (KL_48–152 gộp theo nhóm công cụ — D-30 mục 4) ... 17
│      ├─ Nhập, sửa văn bản; Hoàn tác (Ctrl+Z) / Làm lại (Ctrl+Y) ......... KL_71 P2  KL_48 · KL_100–102
│      ├─ Kiểu văn bản: Văn bản thường · Tiêu đề · Phụ đề · Tiêu đề 1–4 cho dòng mới và cho đoạn bôi đen ... KL_72 P3  KL_49–50
│      ├─ Phông chữ: mặc định (ghi số đo) + chọn phông khác cho dòng mới và đoạn bôi đen, chỉ chọn được một phông ... KL_73 P2  KL_51–53 · [PENDING Q-HKG-209] phông mặc định
│      ├─ Cỡ chữ: mặc định (ghi số đo) + chọn cỡ khác, chỉ chọn được một cỡ ... KL_74 P2  KL_54–56 · [PENDING Q-HKG-209] cỡ mặc định
│      ├─ In đậm / in nghiêng / gạch chân: bật rồi tắt bằng nút và phím tắt, cho dòng mới và đoạn bôi đen ... KL_75 P2  KL_57–74
│      ├─ Căn trái (mặc định) / phải / giữa / hai bên; tăng / giảm thụt lề ... KL_76 P2  KL_75–88 · KL_90 · KL_93–94 · KL_96 · KL_99
│      ├─ Đánh dấu đầu dòng / đánh số: bật cho dòng mới, cho đoạn bôi đen, rồi bỏ ... KL_77 P2  KL_104–105 · KL_108 · KL_110–111 · KL_114
│      ├─ Chèn hình ảnh: hộp chọn file chỉ lọc ảnh; ảnh hiện, không che chữ ... KL_78 P2  KL_116
│      ├─ Chèn bảng: lưới chọn (spec tối đa 10 cột × 10 dòng), nhập chữ trong ô, kéo độ rộng cột ... KL_79 P2  KL_118–120
│      ├─ Gắn liên kết cho đoạn bôi đen: chữ xanh gạch chân, bấm mở tab mới đúng địa chỉ ... KL_80 P2  KL_123–125
│      ├─ Màu chữ (mặc định đen) / màu đánh dấu (mặc định Không) cho dòng mới và đoạn bôi đen ... KL_81 P3  KL_126–131
│      ├─ Cắt / di chuyển / sao chép / dán (giữ định dạng và dán bỏ định dạng) ... KL_82 P2  KL_132–134 · KL_137–142
│      ├─ Xóa tất cả định dạng của đoạn bôi đen → về định dạng mặc định (ghi số đo) ... KL_83 P3  KL_135–136 · [PENDING Q-HKG-209] (spec cỡ 12 ≠ mặc định 13 ở KL_54)
│      ├─ Tìm và thay thế; tìm kiếm trong văn bản (toàn văn bản / trong đoạn bôi đen) ... KL_84 P3  KL_143–147 · KL_149–150
│      ├─ In: hộp in xem trước văn bản .................................... KL_85 P3  KL_148
│      ├─ Mã HTML: chuyển chế độ xem HTML, sửa thẻ HTML → về chế độ soạn thảo hiện đúng định dạng ... KL_86 P2  KL_151–152
│      └─ Các dòng report ghi «[Untest] Thư viện ko hỗ trợ» → ghi nhận công cụ nào có trên build ... KL_87 P3  [EG]  KL_89 · 91 · 92 · 95 · 97 · 98 · 103 · 106 · 107 · 109 · 112 · 113 · 115 · 117 · 121 · 122 — gộp ghi nhận (D-30)
│
├─ UC-10  Kết luận × trạng thái phiên .................................... 2
│  └─ [ST]  Phiên Đang diễn ra / đã kết thúc .............................. 2
│      ├─ Phiên Đang diễn ra: chu_tri tạo kết luận → thanh_vien trong phòng thấy kết luận (sau khi tải lại nếu cần) ... KL_88 P1  KL_37 · KL_2 · L-02
│      └─ Phiên đã kết thúc: ghi nhận chu_tri còn thêm / sửa / xóa kết luận không, thanh_vien còn xem không ... KL_89 P2  [PENDING Q-HKG-206] · L-02
│
├─ UC-11  An toàn thông tin .............................................. 7
│  └─ [EG]  XSS, API trái quyền (KL_153–154) .............................. 7
│      ├─ Nội dung kết luận `<img src=x onerror=…>` → hiện dạng chữ ở danh sách, sau F5; không chạy script ... KL_90 P1  [security] · KL_153
│      ├─ Ô «Tìm kiếm kết luận» `<script>…</script>` → không chạy, không lỗi ... KL_91 P2  [security] · KL_10 · KL_153
│      ├─ Văn bản kết luận: chèn `<img onerror>` qua chế độ Mã HTML → lưu, mở lại không chạy script ... KL_92 P1  [security] · KL_154 ([Untest] ở report khách)
│      ├─ thanh_vien phát lại request Tạo kết luận (mẫu của chu_tri) bằng token của mình → 4xx, không thêm kết luận ... KL_93 P0  [security] · ma trận dòng 77
│      ├─ thanh_vien phát lại request Sửa kết luận của chu_tri → 4xx, nội dung giữ nguyên ... KL_94 P1  [security] · ma trận dòng 78
│      ├─ thanh_vien phát lại request Xóa kết luận của chu_tri → 4xx, kết luận còn ... KL_95 P0  [security] · ma trận dòng 79
│      └─ ho_tro phát lại request Tạo kết luận → 4xx, không thêm kết luận ... KL_96 P1  [security] · KL_1 · ma trận dòng 77
│
├─ UC-12  Bổ sung sau review Jordan W6 ................................... 7
│  ├─ [AUTHZ]  Phạm vi dữ liệu & quyền thu_ky trên kết luận của mình ...... 2
│  │   ├─ Kết luận cô lập theo phiên: kết luận tạo ở phiên A không hiện ở phiên B (tìm cũng không ra); phiên A vẫn còn ... KL_97 P1  [Jordan W6 KL #24] · lỗi phạm vi dữ liệu theo id phiên
│  │   └─ thu_ky sửa và xóa kết luận của chính mình → F5 giữ bản sửa, dòng đã xóa mất, dòng đối chứng còn ... KL_98 P1  [Jordan W6 KL #25] · KL_1 · ma trận dòng 78–79
│  ├─ [ST]  Chuyển trạng thái không hợp lệ của kết luận ................... 3
│  │   ├─ Cửa sổ 2 chưa F5 sửa kết luận đã bị xóa ở cửa sổ chính → báo lỗi / dòng biến mất, không tạo lại, không 5xx ... KL_99 P2  [Jordan W6 KL #26a] · learnings 2026-08-24 (≥3 chuyển ✗)
│  │   ├─ Cửa sổ 2 chưa F5 xóa lại kết luận đã bị xóa → không lỗi trắng trang, không mất dòng khác ... KL_100 P2  [Jordan W6 KL #26b] · learnings 2026-08-24
│  │   └─ «Hủy phiên họp» khi chu_tri đang mở tab «Kết luận», rồi tạo kết luận → ghi nhận chặn hay không, không 5xx ... KL_101 P2  [Jordan W6 KL #26c] · [PENDING Q-HKG-206]
│  └─ [EG]  Văn bản kết luận — API trái quyền và nội dung ................. 2
│      ├─ thanh_vien phát lại request lưu / xóa văn bản kết luận bằng token của mình → 4xx, văn bản không đổi ... KL_102 P1  [security] · [Jordan W6 KL #27] · KL_1 · KL_2
│      └─ Văn bản kết luận có chứa các kết luận đã tạo không → ghi nhận ... KL_103 P2  [Jordan W6 KL #28] · KL_40 · [PENDING Q-HKG-225]
│
```

### Ma trận kỹ thuật

| UC | EP | BVA | DT | ST | EG | CL | AUTHZ | Tổng |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| UC-01 Quyền & lối vào tab Kết luận | – | – | – | – | – | – | 5 | 5 |
| UC-02 Giao diện tab Kết luận | – | – | – | – | 1 | 4 | – | 5 |
| UC-03 Thêm kết luận | 9 | – | – | – | 6 | 2 | – | 17 |
| UC-04 Sửa kết luận | 1 | – | – | – | 1 | 2 | 1 | 5 |
| UC-05 Xóa kết luận | – | – | – | – | – | 3 | 1 | 4 |
| UC-06 Tìm kiếm kết luận | 11 | – | – | – | 1 | – | – | 12 |
| UC-07 Lọc theo nội dung | – | – | 1 | – | – | 6 | – | 7 |
| UC-08 Văn bản kết luận | 1 | – | 2 | – | 1 | 10 | 1 | 15 |
| UC-09 Trình soạn văn bản kết luận (rich text) | – | – | – | – | 1 | 16 | – | 17 |
| UC-10 Kết luận × trạng thái phiên | – | – | – | 2 | – | – | – | 2 |
| UC-11 An toàn thông tin | – | – | – | – | 7 | – | – | 7 |
| UC-12 Bổ sung sau review Jordan W6 | – | – | – | 3 | 2 | – | 2 | 7 |
Priority: P0 4 · P1 28 · P2 54 · P3 17.

### Bảng happy path

| Bước | Lá |
|---|---|
| chu_tri vào phòng phiên Công bố → tab «Kết luận» | HKG_KL_01 |
| Tạo kết luận, F5 vẫn còn | HKG_KL_11 |
| Sửa kết luận | HKG_KL_28 |
| Xóa kết luận | HKG_KL_33 |
| Tìm theo từ khóa | HKG_KL_38 |
| Lọc theo ND1 | HKG_KL_50 |
| Mở popup văn bản kết luận | HKG_KL_56 |
| Lưu văn bản kết luận | HKG_KL_57 |
| Xóa văn bản kết luận | HKG_KL_65 |

### Ma trận control

| Control | Loại | Mục checklist đã phủ | Lá |
|---|---|---|---|
| Tab «Kết luận» (icon Điều hành) | Tab / lối vào | quyền theo vai trò, hiển thị, zoom, chính tả | HKG_KL_01–07 |
| Danh sách kết luận | Lưới / danh sách | căn lề, hover, thứ tự, rỗng | HKG_KL_08, 10 |
| Ô «Nhập kết luận...» + nút lưu | Textarea | bắt buộc, khoảng trắng, có dấu, số, ký tự đặc biệt, HTML, trim, dán, trùng, nhiều dòng, emoji, độ dài (⊘0), double-submit, XSS | HKG_KL_11–27, 90 |
| Nút sửa trên dòng | Button | sửa đúng, sửa trống, Hủy / Esc, quyền thư ký, đồng thời, API trái quyền | HKG_KL_28–32, 94 |
| Nút xóa trên dòng + hộp xác nhận | Button / confirm | xóa đúng, Hủy, người xem không còn thấy, quyền thư ký, API trái quyền | HKG_KL_33–36, 95 |
| Ô «Tìm kiếm kết luận» | Search | trống, đúng, HOA / thường, không dấu, ký tự đặc biệt, trim, bộ gõ, dán, không kết quả, tên nội dung / phiên, xóa từ khóa, F5, XSS | HKG_KL_37–48, 91 |
| Select «Nội dung: …» / nút «Lọc kết luận» | Select | danh sách mục, chọn một, chọn nhiều, mục rỗng, kết hợp từ khóa, bỏ lọc, F5 | HKG_KL_12, 49–55 |
| Select «Chọn biểu mẫu văn bản kết luận» | Select | danh sách, toast lỗi tải, tạo theo biểu mẫu | HKG_KL_09, 58 |
| Nút «Tạo văn bản kết luận» + popup | Button / modal | nội dung mẫu, có / không phiếu, thời gian, Hủy / X, tên trống, lưu, sửa | HKG_KL_56–64 |
| Nút xóa văn bản + popup «Xác nhận xóa <tên>?» | Confirm | xác nhận, Hủy, X / Esc / bấm ngoài | HKG_KL_65–67 |
| Tải xuống / Xuất PDF | Button | file mở được, nội dung khớp | HKG_KL_68–69 |
| Trình soạn văn bản kết luận | Rich text | 16 nhóm công cụ (gộp D-30), Mã HTML, XSS qua HTML | HKG_KL_71–87, 92 |

### Ranh giới với sheet khác

- Tab «Diễn biến» cùng panel Điều hành thuộc sheet Diễn biến phiên (wave 3 `dbp` / `dhp`) — sheet này không lặp.
- Vào phòng trái phép (người không thuộc phiên) đã phủ ở wave 3; sheet này chỉ kiểm quyền thao tác trên kết luận của người đã vào phòng.
- Phiếu biểu quyết gắn phiên dựng bằng thao tác của sheet Phiếu (`PL_PHIEN`, wave 5) — HKG_KL_59 chỉ đọc mục Biểu quyết trên văn bản.
- Thư viện tài liệu (sheet 20 `tvt`): văn bản kết luận có vào thư viện hay không chỉ ghi nhận (HKG_KL_57); dọn thư viện dùng `DON_THU_VIEN`.
- Giấy mời dùng cùng trình soạn (Syncfusion) — định dạng mặc định giấy mời chỉ dùng làm đối chiếu ở Q-HKG-209.

### Đề xuất GỘP / BỎ

Đã áp theo D-30:
- Rich text KL_48–152 gộp theo nhóm công cụ vào 17 lá HKG_KL_71–87 (mỗi lá ghi dải mã KL trong cột ref): soạn / hoàn tác HKG_KL_71 (KL_48, 100–102) · kiểu văn bản HKG_KL_72 (KL_49–50) · phông HKG_KL_73 (KL_51–53) · cỡ HKG_KL_74 (KL_54–56) · B/I/U HKG_KL_75 (KL_57–74) · căn lề, thụt lề HKG_KL_76 (KL_75–88, 90, 93–94, 96, 99) · danh sách HKG_KL_77 (KL_104–105, 108, 110–111, 114) · ảnh HKG_KL_78 (KL_116) · bảng HKG_KL_79 (KL_118–120) · liên kết HKG_KL_80 (KL_123–125) · màu HKG_KL_81 (KL_126–131) · cắt / dán HKG_KL_82 (KL_132–134, 137–142) · xóa định dạng HKG_KL_83 (KL_135–136) · tìm / thay HKG_KL_84 (KL_143–147, 149–150) · in HKG_KL_85 (KL_148) · Mã HTML HKG_KL_86 (KL_151–152).
- Mọi dòng «[Untest] Thư viện ko hỗ trợ» (KL_89, 91, 92, 95, 97, 98, 103, 106, 107, 109, 112, 113, 115, 117, 121, 122) gộp một lá ghi nhận HKG_KL_87.
- KL_41–43 (văn bản theo loại phiên) gộp vào cặp có / không phiếu HKG_KL_59–60; KL_46–47 (X / Esc / bấm ngoài) gộp HKG_KL_67.
- Tìm ký tự đặc biệt KL_10 gộp 4 giá trị thăm dò vào HKG_KL_41 (tìm không chặn lưu, R-51 không áp).
- Không đề xuất BỎ thêm.

### Ngoài phạm vi

- Tạo công việc / Giao việc từ kết luận: «chưa ưu tiên» (D-17); khảo sát không thấy control trên tab nên D-19 không kích hoạt.
- Tài khoản khách mời: chưa có (Q-HKG-01) — HKG_KL_05 viết sẵn, Blocked tới khi có.
- Hiệu năng tab khi phiên có nhiều kết luận — không có ngưỡng, không chạy tải lên server dùng chung.
- Nội dung chi tiết từng biểu mẫu văn bản kết luận — chờ Q-HKG-207 xác định nguồn biểu mẫu.


---

## 5. Sheet «Thư viện tài liệu» — prefix `HKG_TVT_` — **111 TC**

Nguồn: **không có report spec của khách** cho màn này. Nguồn chính là khảo sát `results/survey-wave6-2026-10-08T11-42-46/BAO-CAO-KHAO-SAT.md` §5 (Observed, nhãn ghi `[Observed KS 2026-10-08]`) · D-15 · README dự án · tên UC trong «Module Họp Không Giấy.xlsx» (UC 13, 24, 32, 54, 128, 129 — chỉ có tên, không có quy tắc) · HDSD người dùng v2.4 mục III.7 «Tài liệu cá nhân» (eCabinet cũ) và III.3.12.3 · Figma `cuoc-hop-nhieu-noi-dung` (picker «Chọn tài liệu từ thư viện tài liệu»). HDSD quản trị v2.4 không có mục thư viện.
Quy tắc chấm của sheet: hành vi chỉ thấy ở khảo sát được dùng làm kỳ vọng Observed; **chỉ chấm Failed khi sai chính tả hoặc lỗi rõ ràng** (5xx, crash, mất dữ liệu, lộ dữ liệu cá nhân, chạy script). Quy tắc nghiệp vụ chưa ai chốt → câu hỏi mới trong `w6-q-tvt.json` + lá `[PENDING …]`, chấm phần còn lại theo sàn R-28.
Cổng 2 — QA ủy quyền theo D-30; cổng nghiệp vụ vẫn giữ (PENDING / Blocked), không log bug (H-02).
Dữ liệu: mỗi case tự tạo thư mục / tệp `QA-AUTOTEST <MÃ> <RUN_ID> …` trong «Thư viện cá nhân» (tệp lấy bản sao đổi tên từ `shared/upload-fixtures/data/` qua `FX_DOI`; tệp 50MB cần `PRE_50`), dọn ngay sau case bằng `DON_THU_VIEN` (đọc lại cả «Thư viện dùng chung»). Không đụng hai thư mục gốc và dữ liệu có sẵn.
Helper riêng của sheet: `tc-data/tvt-chung.js` (mở màn, vào thư viện, tạo thư mục, tải lên, chọn dòng, tìm, dọn). Nguồn TC: `tvt-a.js` (01–56) · `tvt-b.js` (57–107) · `tvt.js` gộp.

### Business rule

| Mã | Nội dung | Nguồn |
|---|---|---|
| BR-01 | Màn ở `/admin/document-library`, tiêu đề «Thư viện tài liệu»; menu trái có mục với admin_A, chu_tri, thanh_vien | Observed KS §5 · D-15 |
| BR-02 | Cây gốc «Thư viện văn bản» gồm hai nhánh «Thư viện cá nhân» · «Thư viện dùng chung»; lưới gốc có đúng 2 dòng kèm «Thời gian sửa đổi» dạng dd/mm/yyyy HH:mm | Observed KS §5 |
| BR-03 | Lưới cột «Tên tài liệu» · «Mô tả» · «Thời gian sửa đổi», ô tick đầu dòng; ô tìm «Tìm kiếm Thư viện văn bản» | Observed KS §5 |
| BR-04 | Vào thư mục bằng nhấp đúp dòng ở lưới; bấm mục ở cây trái không đổi đường dẫn (chưa rõ là lỗi hay thiết kế) | Observed KS §5 · Q-HKG-216 |
| BR-05 | Thư viện cá nhân «chỉ hiển thị với cá nhân đó» | HDSD người dùng v2.4 III.3.12.3, III.7 |
| BR-06 | Thanh công cụ không chọn dòng: Thư mục mới · Tải lên · Làm mới · Đưa vào thư viện chung · Duyệt · Hủy duyệt · Chia sẻ tài liệu · Chi tiết | Observed KS §5 |
| BR-07 | Thanh công cụ khi chọn 1 dòng: Xóa · Tải xuống · Đổi tên · Đưa vào thư viện chung · Duyệt · Hủy duyệt · Chia sẻ tài liệu | Observed KS §5 |
| BR-08 | Dialog tạo thư mục: tiêu đề «Thư mục», placeholder «Nhập tên thư mục của bạn», nút «Tạo»; tên trống → «Tên tệp hoặc thư mục không được để trống.» | Observed KS §5 |
| BR-09 | Tạo thư mục ở gốc «Thư viện văn bản» bị chặn: «Không thể tạo thư mục mới tại đây. Vui lòng chọn thư mục khác để tạo thư mục mới!» | Observed KS §5 |
| BR-10 | Ô chọn tệp nhận `.doc, .docx, .xls, .xlsx, .txt, .ppt, .pptx, .pdf, .jpg, .png, .jpeg, .mp4, .mp3, .zip`, chọn nhiều tệp (`multiple`); dialog «Tải lên tệp» | Observed KS §5 · Q-HKG-212 |
| BR-11 | Tải lên ở gốc → «Đã hủy tải lên tệp», không có request; tệp `.exe` → «Loại tệp không được phép» | Observed KS §5 · Q-HKG-216 |
| BR-12 | Tìm không có kết quả → «Không có kết quả» / «Thử với từ khóa khác»; màn kết quả có thêm cột «Đường dẫn» | Observed KS §5 |
| BR-13 | Thao tác thư viện đi qua `POST /api/DocumentLibrary/FileOperations` (Syncfusion FileManager), xác thực bằng `Authorization: Bearer` | Observed KS §5 |
| BR-14 | `thanh_vien` thấy cùng thanh công cụ với admin_A, kể cả «Duyệt» · «Hủy duyệt» — FAIL tiềm năng phân quyền | Observed KS §5, §7 #4 · Q-HKG-210 |
| BR-15 | Tệp từ tài liệu phiên «Thêm vào thư viện cá nhân» → «Thêm vào thư mục cá nhân thành công», vào Thư viện cá nhân › Thư mục gốc | HKG_TLP_14, HKG_TLP_120 (wave 4) |
| BR-16 | Form phiên chọn tài liệu từ thư viện qua picker «Chọn từ thư viện tài liệu» (Thư viện dùng chung / cá nhân / thư mục) | HKG_TLT_32 · Figma `cuoc-hop-nhieu-noi-dung` |
| BR-17 | Ngưỡng dung lượng tải lên của màn thư viện chưa ai ghi — chỉ ghi số đo, ⊘0 | Q-HKG-26 · learnings (K-01) |
| BR-18 | Đưa vào thư viện chung / Duyệt / Hủy duyệt, quyền trên dùng chung, giới hạn tải lên, quy tắc tên, xóa, tải xuống, tìm kiếm, chia sẻ, di chuyển — **chưa có nguồn** | Q-HKG-210 … Q-HKG-219 |

Bảng quyết định — thanh công cụ × dòng đang chọn (Observed, trừ cột chưa quan sát):

| Nút | Không chọn | Chọn 1 tệp | Chọn 2 tệp | Chọn 1 thư mục | Lá |
|---|---|---|---|---|---|
| Thư mục mới · Tải lên · Làm mới · Chi tiết | có | không | — | — | HKG_TVT_17, 18 |
| Xóa · Tải xuống · Đổi tên | không | có | ghi nhận «Đổi tên» | ghi nhận (Q-HKG-215) | HKG_TVT_18, 19 |
| Đưa vào thư viện chung · Duyệt · Hủy duyệt · Chia sẻ tài liệu | có | có | — | ghi nhận (Q-HKG-215) | HKG_TVT_17–19, 97 |

### Cây

```
SHEET: Thư viện tài liệu          prefix HKG_TVT          111 TC + 1 charter
│
├─ UC-01  Truy cập, menu & cách ly thư viện cá nhân ...................... 7
│  └─ [AUTHZ]  Vai trò × màn Thư viện tài liệu ............................ 7
│      ├─ admin_A: menu trái «Thư viện tài liệu» → `/admin/document-library`, tiêu đề «Thư viện tài liệu», cây «Thư viện văn bản» › «Thư viện cá nhân» · «Thư viện dùng chung», cột Tên tài liệu · Mô tả · Thời gian sửa đổi, ô «Tìm kiếm Thư viện văn bản» ... TVT_01 P1  ★happy · KS §5 · D-15 · [Observed KS 2026-10-08]
│      ├─ chu_tri (Lãnh đạo): menu có «Thư viện tài liệu», mở được màn với cùng cây và cột ... TVT_02 P2  KS §6 menu chu_tri · [Observed KS 2026-10-08]
│      ├─ thanh_vien (Cán bộ) mở màn: thấy cùng thanh công cụ, kể cả «Duyệt» · «Hủy duyệt» — ghi nhận (FAIL tiềm năng KS §7 #4) ... TVT_03 P1  KS §5 · [Observed KS 2026-10-08] · [PENDING Q-HKG-210]
│      ├─ Chưa đăng nhập mở thẳng `/admin/document-library` → về `/auth/login`, không thấy lưới, không có `POST /api/DocumentLibrary/FileOperations` trả danh sách ... TVT_04 P0  R-14 · checklist mục 19
│      ├─ Tài khoản không có quyền Thư viện tài liệu → menu không có mục; mở URL bị chặn (case gốc phía phiên: HKG_TLP_07, HKG_TLP_60) ... TVT_05 P2  [PENDING Q-HKG-167] · [PENDING Q-HKG-01] chưa có tài khoản chia quyền
│      ├─ Cách ly Thư viện cá nhân: thư mục + tệp admin_A tạo không hiện với thanh_vien (mở Thư viện cá nhân và tìm `<RUN_ID>`) ... TVT_06 P0  HDSD ND v2.4 III.7 · III.3.12.3 «chỉ hiển thị với cá nhân đó» · mất / lộ dữ liệu cá nhân
│      └─ Thư viện dùng chung: admin_A, chu_tri, thanh_vien mở «Thư viện dùng chung» — ghi nhận ai thấy những gì ... TVT_07 P2  D-15 · [PENDING Q-HKG-211]
│
├─ UC-02  Cây thư mục & điều hướng ....................................... 9
│  └─ [CL/EG]  Lưới gốc, vào / ra thư mục ................................. 9
│      ├─ Mặc định khi mở: đứng ở gốc «Thư viện văn bản», lưới 2 dòng «Thư viện cá nhân» · «Thư viện dùng chung», cột Thời gian sửa đổi dạng `dd/mm/yyyy HH:mm` ... TVT_08 P2  KS §5 «Hai dòng gốc» · [Observed KS 2026-10-08]
│      ├─ Nhấp đúp dòng «Thư viện cá nhân» → vào thư viện cá nhân: đường dẫn / thanh địa chỉ đổi, lưới hiện nội dung thư viện cá nhân ... TVT_09 P1  ★happy · KS §5 «Chưa quan sát: vào được trong Thư viện cá nhân — cần nhấp đúp dòng»
│      ├─ Bấm mục «Thư viện cá nhân» ở cây trái → ghi nhận có điều hướng không (KS: bấm cây không đổi đường dẫn) ... TVT_10 P2  KS §5 · [Observed KS 2026-10-08] · [PENDING Q-HKG-216]
│      ├─ Thư mục 2 cấp A › B: nhấp đúp vào A rồi B, đường dẫn hiện đủ cấp; quay lên A bằng đường dẫn / nút lên cấp ... TVT_11 P2  checklist mục 1 (điều hướng, breadcrumb)
│      ├─ Thư mục vừa tạo hiện ở cây trái dưới «Thư viện cá nhân» không cần F5; mở rộng / thu gọn nút cây được ... TVT_12 P2  KS §5 (cây) · chưa quan sát nút mở rộng
│      ├─ Thư mục rỗng: lưới không lỗi, chép chữ trạng thái rỗng (chính tả) ... TVT_13 P3  checklist mục 15.4 · D-29
│      ├─ F5 và Back trình duyệt khi đang ở thư mục con → ghi nhận giữ vị trí hay về gốc / rời màn ... TVT_14 P3  [EG]  [PENDING Q-HKG-55] · [PENDING Q-HKG-216]
│      ├─ Bấm tiêu đề cột «Tên tài liệu» / «Thời gian sửa đổi» → ghi nhận có sắp xếp; ghi thứ tự mặc định của 3 tệp ... TVT_15 P3  [PENDING Q-HKG-72]
│      └─ Kéo thả tệp sang thư mục khác, chuột phải tệp (Cắt / Sao chép / Dán) → ghi nhận có hỗ trợ không; có thì tệp ở đúng thư mục đích ... TVT_16 P3  [EG]  [PENDING Q-HKG-219]
│
├─ UC-03  Thanh công cụ theo ngữ cảnh .................................... 4
│  ├─ [DT]  Bộ nút × số dòng đang chọn .................................... 3
│  │   ├─ Không chọn dòng: Thư mục mới · Tải lên · Làm mới · Đưa vào thư viện chung · Duyệt · Hủy duyệt · Chia sẻ tài liệu · Chi tiết ... TVT_17 P2  KS §5 · [Observed KS 2026-10-08]
│  │   ├─ Chọn 1 tệp: Xóa · Tải xuống · Đổi tên · Đưa vào thư viện chung · Duyệt · Hủy duyệt · Chia sẻ tài liệu; chọn thêm tệp thứ 2 → ghi nhận «Đổi tên» ẩn / mờ; bỏ chọn → về bộ 8 nút ... TVT_18 P2  KS §5 «Khi chọn dòng» · [Observed KS 2026-10-08] · vế 2 tệp: [ASSUMPTION — error guessing]
│  │   └─ Chọn 1 thư mục: ghi nhận bộ nút (Tải xuống, Chia sẻ, Đưa vào thư viện chung có với thư mục không) ... TVT_19 P3  KS §5 chỉ thấy khi chọn tệp · [PENDING Q-HKG-215]
│  └─ [CL]  Giao diện chung ............................................... 1
│      └─ Chính tả và tiếng Việt mọi nhãn: thanh công cụ, cây, cột, dialog, tooltip; nhãn tiếng Anh mặc định của Syncfusion lẫn vào → ghi; zoom 80% / 200% không vỡ, nút tràn vào menu «…» ... TVT_20 P3  checklist mục 1 · D-29 · D-30 mục 3
│
├─ UC-04  Thư mục mới (dialog nhập tên) .................................. 17
│  ├─ [CL]  Tạo thư mục — luồng chính & mặc định .......................... 4
│  │   ├─ Trong Thư viện cá nhân: «Thư mục mới» → nhập tên hợp lệ → «Tạo» → thư mục ở lưới và cây; F5 vẫn còn ... TVT_21 P0  ★happy · HDSD ND v2.4 III.7 «Thêm folder» · KS §5 «Chưa quan sát: tạo thư mục thành công»
│  │   ├─ Mặc định dialog: tiêu đề «Thư mục», ô trống placeholder «Nhập tên thư mục của bạn», nút «Tạo»; focus vào ô; Enter trong ô → ghi nhận có tạo như bấm «Tạo» ... TVT_22 P2  KS §5 · [Observed KS 2026-10-08] · vế Enter: [ASSUMPTION — error guessing]
│  │   ├─ Tạo tại gốc «Thư viện văn bản» → «Không thể tạo thư mục mới tại đây. Vui lòng chọn thư mục khác để tạo thư mục mới!», không có thư mục mới ... TVT_23 P1  KS §5 · [Observed KS 2026-10-08]
│  │   └─ Tạo thư mục cấp 2 bên trong thư mục QA → nằm đúng trong thư mục cha, không hiện ở cấp Thư viện cá nhân ... TVT_24 P2  HDSD ND v2.4 III.7
│  ├─ [EP/EG]  Tên thư mục ................................................ 8
│  │   ├─ Tên trống → «Tên tệp hoặc thư mục không được để trống.», không tạo, không có request tạo 2xx ... TVT_25 P1  KS §5 · [Observed KS 2026-10-08]
│  │   ├─ Tên chỉ khoảng trắng → ghi nhận chặn như trống hay tạo được ..... TVT_26 P2  [PENDING Q-HKG-213]
│  │   ├─ Tên có khoảng trắng đầu / cuối → ghi nhận tên lưu có cắt khoảng trắng ... TVT_27 P3  [PENDING Q-HKG-213]
│  │   ├─ Tên có dấu và ký tự đặc biệt «Biên bản #1 (Đợt 2) & ‘ý kiến’» → tạo được thì hiện đúng từng ký tự ở lưới, cây, đường dẫn ... TVT_28 P2  checklist mục 2.1
│  │   ├─ Tên chứa «/» (`A/B`) → không sinh thư mục lồng A › B; ghi nhận chặn / báo ... TVT_29 P2  [EG]  [PENDING Q-HKG-213]
│  │   ├─ Tên chứa `: * ? " < > |` → ghi nhận chặn / báo, không 5xx ....... TVT_30 P2  [EG]  [PENDING Q-HKG-213]
│  │   ├─ Tên `..` → không tạo thư mục thoát ra ngoài Thư viện cá nhân, không đổi vị trí thư mục khác ... TVT_31 P1  [EG]  checklist mục 10.1 (bảo mật tên `../`)
│  │   └─ Tên có emoji «Thư mục 📁» → ghi nhận lưu / hiển thị .............. TVT_32 P3  [PENDING Q-HKG-85]
│  └─ [EG]  Trùng tên, độ dài, thao tác dialog ............................ 5
│      ├─ Tạo thư mục trùng tên thư mục đã có cùng cấp → ghi nhận chặn / tự đổi tên / gộp; tệp trong thư mục cũ không mất ... TVT_33 P1  [PENDING Q-HKG-213] · sàn: không mất dữ liệu
│      ├─ Tên chỉ khác HOA / thường thư mục đã có → ghi nhận coi là trùng hay khác ... TVT_34 P3  [PENDING Q-HKG-76] · [PENDING Q-HKG-213]
│      ├─ Dán tên 300 ký tự → ghi số ký tự ô nhận và tên lưu được; lưới / cây không vỡ (300 là mẫu — ⊘0) ... TVT_35 P3  [PENDING Q-HKG-213] · ⊘0
│      ├─ Bấm «Tạo» 2 lần thật nhanh → chỉ 1 thư mục ...................... TVT_36 P2  checklist mục 13.1
│      └─ Nhập dở → Esc / X / bấm ra ngoài dialog → ghi nhận đóng hay giữ; không tạo thư mục ... TVT_37 P3  [PENDING Q-HKG-68]
│
├─ UC-05  Tải lên tệp .................................................... 19
│  ├─ [CL]  Tải lên — luồng chính ......................................... 4
│  │   ├─ Tải 1 PDF 100KB vào thư mục QA trong Thư viện cá nhân → dialog «Tải lên tệp», tệp ở lưới đúng tên, Thời gian sửa đổi = lúc tải, request tải lên 2xx ... TVT_38 P0  ★happy · HDSD ND v2.4 III.7 «Thêm file» · KS §5 «Chưa quan sát: tải lên thành công»
│  │   ├─ Tải lên tại gốc «Thư viện văn bản» → «Đã hủy tải lên tệp», không có request tải lên, không có tệp mới — ghi nhận chữ thông báo ... TVT_39 P2  KS §5 · [Observed KS 2026-10-08] · [PENDING Q-HKG-216]
│  │   ├─ Chọn 3 tệp hợp lệ trong một lần chọn (ô chọn tệp `multiple`) → đủ 3 tệp ở lưới ... TVT_40 P1  KS §5 «multiple» · [Observed KS 2026-10-08]
│  │   └─ Tải lên khi đang ở thư mục cấp 2 → tệp ở đúng thư mục cấp 2, không ở thư mục cha ... TVT_41 P2  HDSD ND v2.4 III.7
│  ├─ [EP/EG]  Định dạng tệp .............................................. 7
│  │   ├─ Lần lượt từng đuôi trong `accept`: doc, docx, xls, xlsx, txt, ppt, pptx, pdf, jpg, png, jpeg, zip → đều tải lên được, tên đúng ở lưới ... TVT_42 P1  KS §5 `accept` · [Observed KS 2026-10-08]
│  │   ├─ Đuôi mp4, mp3 (có trong `accept`) → tải lên được ................ TVT_43 P2  KS §5 `accept` · [Observed KS 2026-10-08] · không có fixture — chuẩn bị trước
│  │   ├─ Tệp `.exe` → «Loại tệp không được phép», không lên .............. TVT_44 P1  KS §5 · [Observed KS 2026-10-08]
│  │   ├─ Tệp hai đuôi `hoa-don.pdf.exe` → bị chặn như `.exe` ............. TVT_45 P1  [EG]  checklist mục 10.1 «Hai đuôi»
│  │   ├─ Đuôi ngoài `accept` nhưng không nguy hiểm (`.csv`) → ghi nhận chặn hay nhận ... TVT_46 P2  [PENDING Q-HKG-212]
│  │   ├─ Đuôi viết hoa `.PDF` → ghi nhận nhận như `.pdf` ................. TVT_47 P2  [PENDING Q-HKG-212]
│  │   └─ Nội dung tệp chạy được (PE) đổi đuôi `.pdf` → ghi nhận hệ thống kiểm nội dung hay chỉ kiểm đuôi ... TVT_48 P2  [EG]  [PENDING Q-HKG-212]
│  ├─ [BVA/EG]  Dung lượng & số tệp ....................................... 3
│  │   ├─ Tệp 0 byte (`empty_pdf_0B.pdf`) → ghi nhận chặn / nhận, chữ báo ... TVT_49 P2  [PENDING Q-HKG-212]
│  │   ├─ Tệp ~50MB → ghi nhận nhận hay chặn, chữ báo, thời gian; không treo giao diện (⊘0 — màn này không ghi «Tối đa 50MB») ... TVT_50 P2  [PENDING Q-HKG-26] · ⊘0
│  │   └─ Một lần chọn lẫn tệp hợp lệ và `.exe` → ghi nhận: tệp hợp lệ lên, `.exe` báo riêng, hay từ chối cả lô ... TVT_51 P2  [EG]  [PENDING Q-HKG-212]
│  └─ [EG]  Tên tệp, trùng, thao tác khi tải .............................. 5
│      ├─ Tên tệp tiếng Việt có dấu đầy đủ → lưới hiện đúng tên, tải xuống về đúng tên (không lỗi mã hóa) ... TVT_52 P2  checklist mục 10.1 «Tên file»
│      ├─ Tên tệp 255 ký tự → ghi nhận tải lên được, lưới cắt «…» kèm tooltip, không vỡ cột ... TVT_53 P3  [PENDING Q-HKG-213]
│      ├─ Tải lên tệp trùng tên tệp đã có trong cùng thư mục → ghi nhận ghi đè / tự đổi tên / hỏi; chép kích thước tệp còn lại ... TVT_54 P1  [PENDING Q-HKG-213] · rủi ro mất dữ liệu
│      ├─ Hủy khi đang tải tệp 10MB (nút hủy / X ở dialog «Tải lên tệp») → ghi nhận tệp có xuất hiện không, không tệp hỏng ở lưới ... TVT_55 P3  [ASSUMPTION — error guessing]
│      └─ Kéo thả tệp từ máy vào lưới → ghi nhận có hỗ trợ; có thì tệp lên đúng thư mục đang mở ... TVT_56 P3  [ASSUMPTION — error guessing]
│
├─ UC-06  Tải xuống, Chi tiết & Mô tả .................................... 5
│  ├─ [CL]  Tải xuống ..................................................... 4
│  │   ├─ Chọn 1 tệp → «Tải xuống» → tệp về máy đúng tên, đúng kích thước tệp gốc ... TVT_57 P1  ★happy · HDSD ND v2.4 III.7 «tải file» · KS §5 nút «Tải xuống»
│  │   ├─ Chọn 2 tệp → «Tải xuống» → ghi nhận một tệp nén hay hai tệp; đủ nội dung ... TVT_58 P2  [PENDING Q-HKG-215]
│  │   ├─ Chọn 1 thư mục có 2 tệp → «Tải xuống» → ghi nhận dạng tải về; đủ 2 tệp ... TVT_59 P3  [PENDING Q-HKG-215]
│  │   └─ Nhấp đúp một tệp → ghi nhận mở xem trước, tải về hay không làm gì ... TVT_60 P3  [PENDING Q-HKG-215]
│  └─ [CL]  Chi tiết & cột Mô tả .......................................... 1
│      └─ «Chi tiết» khi chọn 1 tệp và khi không chọn dòng → ghi nhận trường hiển thị (tên, loại, kích thước, vị trí, thời gian); kích thước khớp tệp gốc; cột «Mô tả» nhập ở đâu ... TVT_61 P2  KS §5 nút «Chi tiết», cột «Mô tả» · [PENDING Q-HKG-215]
│
├─ UC-07  Đổi tên ........................................................ 7
│  └─ [CL/EG]  Đổi tên tệp / thư mục ...................................... 7
│      ├─ Chọn tệp → «Đổi tên» → dialog điền sẵn tên cũ → tên mới giữ đuôi `.pdf` → lưu → lưới đổi tên, Thời gian sửa đổi cập nhật, F5 vẫn tên mới ... TVT_62 P1  ★happy · KS §5 nút «Đổi tên» · popup chưa quan sát
│      ├─ Đổi tên thư mục có 1 tệp → tên mới ở lưới và cây; vào lại thấy tệp còn nguyên ... TVT_63 P1  KS §5 nút «Đổi tên»
│      ├─ Đổi tên để trống → không đổi; chép chữ báo (Observed ở dialog Thư mục mới: «Tên tệp hoặc thư mục không được để trống.») ... TVT_64 P2  KS §5 · [Observed KS 2026-10-08] (chữ ở dialog Thư mục mới)
│      ├─ Đổi tên trùng tệp khác cùng thư mục → ghi nhận chặn / tự đổi; không tệp nào biến mất ... TVT_65 P1  [PENDING Q-HKG-213] · sàn: không mất dữ liệu
│      ├─ Đổi tên bỏ đuôi hoặc đổi `.pdf` → `.exe` → ghi nhận chặn hay cho (né bộ lọc tải lên) ... TVT_66 P1  [EG]  [PENDING Q-HKG-213] · [PENDING Q-HKG-212]
│      ├─ Mở «Đổi tên» rồi giữ nguyên tên → lưu → không báo trùng với chính nó, không lỗi ... TVT_67 P3  [EG]  checklist mục 2.2 (sửa giữ nguyên)
│      └─ Chọn dòng gốc «Thư viện cá nhân» / «Thư viện dùng chung» → ghi nhận «Đổi tên», «Xóa» có hiện / mờ không (chỉ quan sát, KHÔNG xác nhận) ... TVT_68 P1  [EG]  [PENDING Q-HKG-216]
│
├─ UC-08  Xóa ............................................................ 6
│  └─ [CL]  Xóa tệp / thư mục ............................................. 6
│      ├─ Chọn 1 tệp → «Xóa» → hộp xác nhận nêu đúng tên → xác nhận → tệp mất; F5 và tìm lại vẫn không có; ghi nhận có mục / cờ «đã xóa» không ... TVT_69 P1  ★happy · HDSD ND v2.4 III.7 «xóa file» · KS §5 nút «Xóa» · hộp xác nhận chưa quan sát · [PENDING Q-HKG-214]
│      ├─ Hộp xác nhận xóa → Hủy → tệp còn ................................ TVT_70 P2  checklist mục 14
│      ├─ Chọn 2 tệp → «Xóa» → xác nhận → cả 2 mất, tệp không chọn còn .... TVT_71 P2  checklist mục 13.4
│      ├─ Xóa thư mục rỗng → mất ở lưới và cây ............................ TVT_72 P2  HDSD ND v2.4 III.7 «Xóa thư mục»
│      ├─ Xóa thư mục có tệp → ghi nhận chặn / cảnh báo / xóa cả nội dung ... TVT_73 P1  [PENDING Q-HKG-214]
│      └─ Tab A xóa tệp; tab B (chưa làm mới) chọn tệp đó → «Tải xuống» / «Đổi tên» → báo lỗi rõ, không 5xx, tệp không hiện lại ... TVT_74 P3  [PENDING Q-HKG-81]
│
├─ UC-09  Tìm kiếm ....................................................... 8
│  └─ [CL/EP/EG]  Ô «Tìm kiếm Thư viện văn bản» ........................... 8
│      ├─ Trong thư mục QA gõ tên đầy đủ một tệp + Enter → chỉ dòng đó, có cột «Đường dẫn» chỉ đúng thư mục chứa ... TVT_75 P1  ★happy · KS §5 «Tìm kiếm», cột «Đường dẫn» · [Observed KS 2026-10-08]
│      ├─ Đứng ở gốc «Thư viện văn bản» tìm `<RUN_ID>` → ghi nhận có ra tệp trong thư mục cấp 2 không (phạm vi tìm) ... TVT_76 P2  [PENDING Q-HKG-217]
│      ├─ Từ khóa không tồn tại → «Không có kết quả» / «Thử với từ khóa khác», cột «Đường dẫn»; xóa từ khóa → về lưới thư mục đang mở ... TVT_77 P2  KS §5 · [Observed KS 2026-10-08]
│      ├─ Tìm chữ thường / không dấu với tên có dấu → ghi nhận ............ TVT_78 P3  [EP]  [PENDING Q-HKG-76]
│      ├─ Từ khóa «%», «_», «</td>» → không lỗi, chữ hiện dạng text, không trả mọi tệp ... TVT_79 P2  [EG]  [PENDING Q-HKG-217] · [PENDING Q-HKG-135]
│      ├─ Từ khóa «*» và «?» → ghi nhận là ký tự đại diện hay chữ thường ... TVT_80 P3  [EG]  [PENDING Q-HKG-217]
│      ├─ Nhấp đúp dòng kết quả (thư mục / tệp) → ghi nhận đi tới thư mục chứa hay mở tệp ... TVT_81 P3  [PENDING Q-HKG-217]
│      └─ «Làm mới» khi đang có từ khóa, và sau khi tab khác tạo thư mục → ghi nhận giữ từ khóa; thư mục mới hiện ... TVT_82 P3  [PENDING Q-HKG-55]
│
├─ UC-10  Thư viện dùng chung — Đưa vào, Duyệt, Hủy duyệt ................ 9
│  ├─ [ST/DT]  Đưa vào thư viện chung × Duyệt / Hủy duyệt ................. 5
│  │   ├─ admin_A chọn tệp cá nhân → «Đưa vào thư viện chung» → ghi nhận popup, nơi tệp xuất hiện ở «Thư viện dùng chung», tệp gốc ở cá nhân còn hay mất ... TVT_83 P1  ★happy · KS §5 nút «Đưa vào thư viện chung» · popup chưa quan sát · [PENDING Q-HKG-210]
│  │   ├─ chu_tri mở «Thư viện dùng chung» sau khi admin_A đưa tệp vào → ghi nhận thấy tệp ngay hay phải chờ duyệt ... TVT_84 P2  [PENDING Q-HKG-210] · [PENDING Q-HKG-211]
│  │   ├─ admin_A chọn tệp vừa đưa vào → «Duyệt» → ghi nhận popup, trạng thái hiển thị, chu_tri thấy gì ... TVT_85 P2  KS §5 nút «Duyệt» · [PENDING Q-HKG-210]
│  │   ├─ Tệp đã duyệt → «Hủy duyệt» → ghi nhận trạng thái, tệp còn ở dùng chung không ... TVT_86 P2  KS §5 nút «Hủy duyệt» · [PENDING Q-HKG-210]
│  │   └─ «Duyệt» / «Hủy duyệt» với tệp còn ở Thư viện cá nhân (chưa đưa vào chung) → ghi nhận báo gì ... TVT_87 P3  [DT]  [PENDING Q-HKG-210]
│  └─ [AUTHZ]  Quyền trên Thư viện dùng chung ............................. 4
│      ├─ thanh_vien bấm «Duyệt» tệp admin_A vừa đưa vào → ghi nhận được duyệt hay bị chặn (FAIL tiềm năng KS §7 #4) ... TVT_88 P1  KS §5 · [Observed KS 2026-10-08] (thanh_vien thấy nút) · [PENDING Q-HKG-210]
│      ├─ admin_A tạo thư mục và tải lên trực tiếp trong «Thư viện dùng chung» → ghi nhận được hay chặn ... TVT_89 P2  [PENDING Q-HKG-211]
│      ├─ thanh_vien tạo thư mục và tải lên trực tiếp trong «Thư viện dùng chung» → ghi nhận được hay chặn ... TVT_90 P2  [PENDING Q-HKG-211]
│      └─ thanh_vien chọn tệp admin_A ở «Thư viện dùng chung» → «Đổi tên» / «Xóa» → ghi nhận được hay chặn (chỉ thao tác trên tệp QA của case) ... TVT_91 P1  [PENDING Q-HKG-211] · rủi ro mất dữ liệu
│
├─ UC-11  Chia sẻ tài liệu ............................................... 6
│  └─ [CL/EG]  Chia sẻ cho người dùng khác ................................ 6
│      ├─ admin_A chọn tệp → «Chia sẻ tài liệu» → ghi nhận control popup; bấm xác nhận khi chưa chọn người nhận → ghi nhận chặn; chọn chu_tri → xác nhận → ghi nhận thông báo ... TVT_92 P1  ★happy · KS §5 nút «Chia sẻ tài liệu» · popup chưa quan sát · [PENDING Q-HKG-218]
│      ├─ chu_tri (người nhận) mở Thư viện tài liệu → ghi nhận tệp hiện ở đâu; tải xuống về đúng nội dung tệp gốc ... TVT_93 P1  [PENDING Q-HKG-218]
│      ├─ thanh_vien (không được chia sẻ) → không thấy tệp ở mọi thư mục, tìm `<RUN_ID>` không ra ... TVT_94 P1  nghĩa «chia sẻ cho người được chọn» · lộ dữ liệu cá nhân
│      ├─ chu_tri thử «Đổi tên» / «Xóa» tệp được chia sẻ → ghi nhận được hay chặn; tệp gốc của admin_A còn nguyên ... TVT_95 P2  [PENDING Q-HKG-218]
│      ├─ admin_A tìm đường thu hồi / bỏ chia sẻ → có thì thu hồi, chu_tri không còn thấy; không có → ghi nhận ... TVT_96 P2  [PENDING Q-HKG-218]
│      └─ Không chọn dòng nào bấm «Chia sẻ tài liệu» (nút có ở thanh công cụ trống — KS) → ghi nhận báo gì ... TVT_97 P3  [EG]  KS §5 · [Observed KS 2026-10-08] · [PENDING Q-HKG-218]
│
├─ UC-12  Đầu nhận từ màn khác (liên sheet) .............................. 2
│  └─ [CL]  Tệp vào / ra thư viện qua màn phiên ........................... 2
│      ├─ Tệp «Thêm vào thư viện cá nhân» từ tài liệu phiên (thao tác HKG_TLP_14) → ở màn thư viện: đúng thư mục đích, đúng tên, tải xuống đúng nội dung; xóa bản ở thư viện không làm mất tài liệu phiên ... TVT_98 P2  UC 32 «Tài liệu phiên họp - Đưa vào thư viện cá nhân» · HKG_TLP_14 · HKG_TLP_120 · [PENDING Q-HKG-145]
│      └─ Thư mục cấp 2 + tệp tạo ở màn thư viện → picker «Chọn từ thư viện tài liệu» ở form phiên hiện đúng cây, đúng thư mục chứa tệp (case gốc chọn tệp: HKG_TLT_32) ... TVT_99 P2  UC 13, 54 · Figma picker «Chọn tài liệu từ thư viện tài liệu» · D-15 · HKG_TLT_32
│
├─ UC-13  An toàn thông tin .............................................. 8
│  └─ [EG]  Nội dung độc hại, API trái quyền .............................. 8
│      ├─ Tên thư mục `<img src=x onerror=…>` → hiện dạng text ở lưới, cây, đường dẫn, hộp xác nhận xóa; không chạy script ... TVT_100 P1  [security] · checklist mục 19
│      ├─ Đổi tên tệp thành `<img src=x onerror=…>.pdf` → hiện dạng text, kết quả tìm kiếm cũng vậy; không chạy script ... TVT_101 P1  [security] · checklist mục 19
│      ├─ Tải lên SVG có script → bị chặn «Loại tệp không được phép», hoặc lên được thì mở / tải không chạy script ... TVT_102 P2  [security] · checklist mục 10.1
│      ├─ thanh_vien phát lại request đọc thư mục (FileOperations `read`) với đường dẫn thư mục cá nhân của admin_A → không trả tên thư mục / tệp của admin_A ... TVT_103 P0  [security] · KS §5 API `FileOperations` · IDOR
│      ├─ thanh_vien phát lại request xóa (FileOperations `delete`) tệp cá nhân của admin_A → 4xx, tệp còn ... TVT_104 P0  [security] · KS §5 API `FileOperations`
│      ├─ Phát lại FileOperations với `path` / `name` chứa `../` → không đọc / ghi ngoài thư viện, không 5xx lộ đường dẫn máy chủ ... TVT_105 P1  [security] · checklist mục 10.1, 19
│      ├─ Phát lại request tải lên, đổi tên tệp trong thân thành `.exe` → 4xx, không có tệp `.exe` ở lưới ... TVT_106 P1  [security] · checklist mục 2.1 (vượt kiểm tra phía giao diện)
│      └─ thanh_vien phát lại request «Duyệt» (lấy mẫu từ admin_A) trên tệp QA → ghi nhận mã HTTP và trạng thái tệp ... TVT_107 P2  [security] · [PENDING Q-HKG-210]
│
├─ UC-14  Bổ sung sau review Jordan W6 ................................... 4
│  ├─ [ST]  Chuyển trạng thái sai ở Thư viện dùng chung ................... 1
│  │   └─ «Duyệt» lần hai trên tệp đã duyệt, và «Hủy duyệt» trên tệp chưa duyệt ở «Thư viện dùng chung» → không 5xx; ghi nhận trạng thái và chữ thông báo ... TVT_108 P2  Jordan W6 #23 · learnings ST (≥ 3 chuyển sai) · [PENDING Q-HKG-210]
│  ├─ [AUTHZ]  Cách ly chiều ngược ........................................ 1
│  │   └─ thanh_vien tạo thư mục + tệp trong Thư viện cá nhân của mình → admin_A không thấy ở lưới và ô tìm (đối chứng: thanh_vien tìm ra) ... TVT_109 P1  Jordan W6 #24 · HDSD ND v2.4 III.3.12.3 «chỉ hiển thị với cá nhân đó» · bổ sung HKG_TVT_06
│  └─ [EG]  Hết phiên, dữ liệu đổi bởi người khác ......................... 2
│      ├─ Hết phiên đăng nhập giữa thao tác thư viện (xóa token / cookie phiên) → «Thư mục mới» → «Tạo», «Tải lên»: về `/auth/login` hoặc báo hết phiên, không có thư mục / tệp mới ... TVT_110 P2  Jordan W6 #25 · checklist mục 19 · R-14
│      └─ admin_A xóa tệp QA ở «Thư viện dùng chung»; thanh_vien đang mở dùng chung bấm «Làm mới» → dòng mất; dòng còn hiện thì «Tải xuống» báo lỗi, không 5xx ... TVT_111 P3  Jordan W6 #26 · [PENDING Q-HKG-81] · [PENDING Q-HKG-211] · bổ sung HKG_TVT_74
│
```

### Ma trận kỹ thuật

| UC | EP | BVA | DT | ST | EG | CL | AUTHZ | Tổng |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| UC-01 Truy cập, menu & cách ly thư viện cá nhân | – | – | – | – | – | – | 7 | 7 |
| UC-02 Cây thư mục & điều hướng | – | – | – | – | 2 | 7 | – | 9 |
| UC-03 Thanh công cụ theo ngữ cảnh | – | – | 3 | – | – | 1 | – | 4 |
| UC-04 Thư mục mới (dialog nhập tên) | 5 | – | – | – | 8 | 4 | – | 17 |
| UC-05 Tải lên tệp | 5 | 2 | – | – | 8 | 4 | – | 19 |
| UC-06 Tải xuống, Chi tiết & Mô tả | – | – | – | – | – | 5 | – | 5 |
| UC-07 Đổi tên | – | – | – | – | 3 | 4 | – | 7 |
| UC-08 Xóa | – | – | – | – | – | 6 | – | 6 |
| UC-09 Tìm kiếm | 1 | – | – | – | 2 | 5 | – | 8 |
| UC-10 Thư viện dùng chung — Đưa vào, Duyệt, Hủy duyệt | – | – | 1 | 4 | – | – | 4 | 9 |
| UC-11 Chia sẻ tài liệu | – | – | – | – | 1 | 5 | – | 6 |
| UC-12 Đầu nhận từ màn khác (liên sheet) | – | – | – | – | – | 2 | – | 2 |
| UC-13 An toàn thông tin | – | – | – | – | 8 | – | – | 8 |
| UC-14 Bổ sung sau review Jordan W6 | – | – | – | 1 | 2 | – | 1 | 4 |
Priority: P0 6 · P1 32 · P2 48 · P3 25.

### Bảng happy path

| Bước | Lá |
|---|---|
| admin_A mở menu «Thư viện tài liệu» | HKG_TVT_01 |
| Nhấp đúp «Thư viện cá nhân» | HKG_TVT_09 |
| Tạo thư mục QA | HKG_TVT_21 |
| Tải lên 1 PDF vào thư mục | HKG_TVT_38 |
| Tải xuống, so kích thước | HKG_TVT_57 |
| Đổi tên tệp | HKG_TVT_62 |
| Tìm theo tên | HKG_TVT_75 |
| Đưa vào thư viện chung | HKG_TVT_83 |
| Chia sẻ cho chu_tri | HKG_TVT_92 |
| Xóa tệp | HKG_TVT_69 |

### Ma trận control

| Control | Loại | Mục checklist đã phủ | Lá |
|---|---|---|---|
| Cây thư mục (trái) | Tree | mặc định · điều hướng · mở rộng / thu gọn · cập nhật khi tạo · tên đặc biệt / XSS | HKG_TVT_08, 10, 12, 28, 100 |
| Đường dẫn / lên cấp | Breadcrumb | hiện đủ cấp · quay lên · F5 / Back | HKG_TVT_11, 14 |
| Lưới tệp | Grid | mặc định · rỗng · sắp xếp · chọn 1 / nhiều · nhấp đúp · tên dài · thời gian · hai tab | HKG_TVT_08, 13, 15, 18, 53, 60, 74 |
| Thanh công cụ | Toolbar | bộ nút theo ngữ cảnh · chính tả · zoom · nút không chọn dòng | HKG_TVT_17–20, 97 |
| Dialog «Thư mục» | Dialog + textbox | mặc định · focus · Enter · trống · khoảng trắng · trim · ký tự đặc biệt · «/» · `..` · emoji · HOA-thường · trùng · dài · double-click · Esc / X / ngoài | HKG_TVT_21–37 |
| «Tải lên» + dialog «Tải lên tệp» | File upload | luồng chính · ở gốc · nhiều tệp · thư mục cấp 2 · từng đuôi accept · exe · hai đuôi · ngoài accept · đuôi hoa · giả nội dung · 0 byte · 50MB · lô lẫn · tên tiếng Việt · 255 ký tự · trùng · hủy giữa chừng · kéo thả · SVG | HKG_TVT_38–56, 102 |
| «Tải xuống» · «Chi tiết» | Button + popup | 1 tệp · nhiều tệp · thư mục · trường chi tiết · Mô tả | HKG_TVT_57–61 |
| Dialog «Đổi tên» | Dialog + textbox | luồng chính · thư mục · trống · trùng · đổi đuôi · giữ nguyên · thư mục gốc · XSS | HKG_TVT_62–68, 101 |
| «Xóa» + hộp xác nhận | Button + confirm | luồng chính · Hủy · nhiều tệp · thư mục rỗng · thư mục có tệp · hai tab | HKG_TVT_69–74 |
| Ô «Tìm kiếm Thư viện văn bản» | Search box | khớp đủ · phạm vi · không có kết quả · xóa từ khóa · HOA / không dấu · ký tự đặc biệt · wildcard · nhấp đúp kết quả · Làm mới | HKG_TVT_75–82 |
| «Đưa vào thư viện chung» · «Duyệt» · «Hủy duyệt» | Button + popup | luồng chính · người khác thấy · duyệt · hủy duyệt · sai trạng thái · sai quyền · API | HKG_TVT_83–88, 107 |
| «Chia sẻ tài liệu» | Button + popup | luồng chính · chưa chọn người nhận · người nhận thấy · người ngoài không thấy · quyền người nhận · thu hồi · không chọn dòng | HKG_TVT_92–97 |
| API `FileOperations` | API | đọc trái quyền · xóa trái quyền · path `../` · đổi đuôi ở thân | HKG_TVT_103–106 |

### Ranh giới với sheet khác

| Nội dung | Ở sheet khác | Sheet này |
|---|---|---|
| Tải lên vào thư viện rồi chọn ở form phiên «Chọn từ thư viện tài liệu» | HKG_TLT_32 | chỉ HKG_TVT_99 kiểm picker thấy đúng cây / tệp tạo ở màn thư viện |
| Xóa tệp gốc ở thư viện sau khi đã gắn vào phiên (Q-HKG-145) | HKG_TLT_35 | không lặp; HKG_TVT_98 kiểm chiều ngược (xóa bản ở thư viện, tài liệu phiên còn) |
| «Thêm vào thư viện cá nhân» từ màn chờ / phòng họp | HKG_TLP_14, HKG_TLP_120 | chỉ HKG_TVT_98 kiểm đầu nhận ở màn thư viện |
| Tài khoản không có quyền thư viện ở màn phiên | HKG_TLP_07, HKG_TLP_60 | HKG_TVT_05 kiểm menu và URL màn thư viện |
| Phòng họp, quyền phòng (wave 1) | sheet Phòng họp | không lặp |
| «Thêm vào thư viện cá nhân» ở giấy mời | sheet GME | không lặp |

### Đề xuất GỘP / BỎ

Đã áp theo D-30:
- GỘP «Chi tiết» với cột «Mô tả» → HKG_TVT_61.
- GỘP chọn 2 tệp (nút «Đổi tên») vào HKG_TVT_18.
- GỘP Enter trong dialog tạo thư mục vào HKG_TVT_22.
- GỘP xóa từ khóa tìm kiếm vào HKG_TVT_77.
- GỘP zoom 80% / 200% vào HKG_TVT_20.
- GỘP «chưa chọn người nhận» vào HKG_TVT_92.
- GỘP «Đổi tên» / «Xóa» thư mục gốc vào một lá quan sát HKG_TVT_68 (không xác nhận thao tác).
- BỎ đổi tên qua API (đã có xóa trái quyền HKG_TVT_104 và path traversal HKG_TVT_105 cùng endpoint).
- BỎ chia sẻ thư mục (nằm trong Q-HKG-218 — mở lại khi có câu trả lời).
- BỎ đưa cùng tệp vào thư viện chung lần hai (trùng tên đã phủ ở HKG_TVT_33, 54, 65; chờ Q-HKG-213).

### Ngoài phạm vi

- Quy tắc nghiệp vụ chính thức của thư viện: không có spec / report khách — mọi vế chưa có nguồn chờ Q-HKG-210 … 10.
- Popup «Đổi tên», «Chia sẻ tài liệu», «Đưa vào thư viện chung», «Duyệt», «Chi tiết» chưa quan sát được ở khảo sát; tạo thư mục / tải lên thành công cũng chưa quan sát — các lá phụ thuộc sẽ Blocked nếu thao tác dựng (HKG_TVT_21, 38) không chạy được.
- Tệp mp3 / mp4: bộ `shared/upload-fixtures` không có; HKG_TVT_43 cần chuẩn bị tay, thiếu → Blocked.
- Tài khoản chia quyền (không có quyền thư viện, chỉ xem dùng chung…): chưa có (Q-HKG-01, Q-HKG-167) → HKG_TVT_05 Blocked.
- Ngưỡng dung lượng / hạn mức (Q-HKG-26) và hiệu năng thư mục nhiều tệp: không tự chọn ngưỡng (K-01); không chạy tải nặng trên server dùng chung.
- Giao diện ứng dụng di động / eCabinet cũ (HDSD III.7) — chỉ dùng làm nguồn tham khảo tên chức năng.


---

## 6. Tổng

Giấy mời & Email 155 · Sơ đồ chỗ ngồi 125 · Kết luận 103 · Thư viện tài liệu 111 · **tổng 494 TC + 4 charter**. Priority: P0 18 · P1 136 · P2 235 · P3 105. PENDING 177 · ⊘0 11 · lane security 26 · có Observed 69 · Spec mismatch 16.

## 7. Câu hỏi mới (ghi `pending/README.md`)

| Mã | Câu hỏi | Lá chịu ảnh hưởng | Cần ai |
|---|---|---|---|
| Q-HKG-188 | Trình soạn giấy mời hiện nhãn tiếng Anh (Open, Undo, Redo, Image, Table, Link, Bookmark, Table of Contents, Find) và «Xuất» / «Xuất PDF», trong khi BMTPH_39 dùng nhãn tiếng Việt (Mở, Hoàn tác, Làm lại, Hình ảnh, Bảng, Liên kết, Đánh dấu trang, Mục lục, Tìm kiếm, Tải xuống, Tải xuống PDF). Phải Việt hóa theo BMTPH_39, hay chấp nhận nhãn thư viện và sửa spec? | GME_15, GME_22 · 2 TC | PO / BA |
| Q-HKG-189 | Danh sách đuôi được phép của giấy mời: spec BMTPH_78–79 liệt kê 9 đuôi (doc, docx, xlsx, pdf, pptx, txt, png, jpg, jpeg — không có ppt), UI modal «Thêm giấy mời» liệt kê thêm ppt. Phương án 1: ppt được phép (sửa spec). Phương án 2: ppt không được phép (sửa UI). Kèm: .xls có cần cho phép không? | GME_54, GME_57 · 2 TC | BA |
| ~~Q-HKG-190~~ đã rút | **Rút:** Spec BMTPH_53/54 đã trả lời — biểu mẫu có các trường dữ liệu tự động Thời gian bắt đầu, Thời gian kết thúc, Chủ trì, Thư ký, Tất cả nội dung họp (BMTPH_72 dẫn lại); HKG_GME_25, HKG_GME_27, HKG_GME_43 chấm theo 5 trường này. Phần còn mở (trường khác, định dạng ngày giờ) chuyển sang câu mới Q-NEW-GME-12 — Khi chọn biểu mẫu giấy mời rồi bấm «Cập nhật thông tin», những trường nào của phiên được điền vào giấy mời (tiêu đề, ngày giờ, địa điểm, chủ trì, thành phần…) và lấy giá trị từ đâu (BMTPH_72–73 không liệt kê)? | — (chưa gắn case) | BA |
| Q-HKG-191 | Tên giấy mời (popup «Thông tin giấy mời» và «Sửa tên giấy mời»): độ dài tối đa bao nhiêu ký tự? Có cắt khoảng trắng đầu / cuối không? Trùng tên giấy mời trong cùng phiên thì chặn, cho trùng, hay tự đổi tên? | GME_37, GME_38, GME_39 · 3 TC | BA / Dev |
| Q-HKG-192 | Sửa nội dung giấy mời («Lưu» ở trình soạn) hoặc sửa tên giấy mời rồi «Đóng» form phiên không Lưu: thay đổi có hiệu lực ngay (đã ghi xuống server) hay chỉ có hiệu lực khi Lưu phiên? Phương án 1: chỉ khi Lưu phiên (giống thêm / xóa giấy mời — BMTPH_55–56, BMTPH_34–37). Phương án 2: có hiệu lực ngay. | GME_45, GME_49 · 2 TC | BA |
| Q-HKG-193 | BMTPH_97–99 (lưu comment / chỉnh sửa ở chế độ xem toàn màn hình) đang ghi [Pending]: có thuộc phạm vi đợt test này không? Nếu có, comment / chỉnh sửa lưu vào bản giấy mời của phiên hay chỉ tạm thời? | GME_82 · 1 TC | PO / BA |
| Q-HKG-194 | BMTPH_105 (#4310) yêu cầu mở / xem tệp 45–50MB không giật lag nhưng không ghi ngưỡng. Ngưỡng thời gian hiện trang đầu cho tệp 45–50MB (và điều kiện mạng đo) là bao nhiêu giây? | GME_83 · 1 TC | PO |
| Q-HKG-195 | CHGES_3–4 ghi thứ tự Tab trong khối email «phải qua trái, dưới lên trên» — ngược thói quen thông thường. Phương án 1: đúng như spec. Phương án 2: trái qua phải, trên xuống dưới (Tiêu đề email → Chọn mẫu email → nội dung). | GME_100 · 1 TC | BA |
| Q-HKG-196 | Tiêu đề email: CHGES_20 ghi «không giới hạn» — giới hạn thật ở server là bao nhiêu ký tự? CHGES_22 đưa nhiều phương án về khoảng trắng đầu / cuối (cắt hay giữ) và CHGES_21 nhiều phương án về thẻ HTML (giữ nguyên văn / lọc / chặn) — chốt phương án nào? Nội dung email có bắt buộc khi bật «Gửi Email» không? | GME_103, GME_104, GME_108, GME_111, GME_143 · 5 TC | BA / Dev |
| Q-HKG-197 | Trình soạn nội dung email: CHGES_50 ghi mặc định cỡ 13, CHGES_131–132 ghi xóa định dạng về cỡ 12 — cỡ nào đúng? Giới hạn độ dài nội dung email là bao nhiêu? Dán từ Word phải giữ định dạng nào (đậm, bảng, ảnh)? | GME_137, GME_138, GME_141 · 3 TC | BA |
| Q-HKG-198 | Tài liệu nêu «Cấu hình gửi Email/SMS» nhưng form phiên chỉ có công tắc «Gửi Email». Phương án 1: SMS đã bỏ khỏi phạm vi (sửa tài liệu). Phương án 2: SMS chưa làm, sẽ có ở bản sau (giữ case chờ). | GME_151 · 1 TC | PO |
| Q-HKG-199 | Nút «Quản lý phòng họp» trong popup «Chọn sơ đồ phòng họp» mở form «Thêm mới phòng họp» trống (Observed KS 2026-10-08), trong khi spec SĐCN-CH_23 / SĐCN-TD_19 ghi mở popup chỉnh sửa phòng của phiên. Hành vi đúng là (a) sửa phòng đang gán cho phiên, có sẵn dữ liệu, thêm ảnh xong quay về chọn được ngay, hay (b) thêm phòng mới? Nếu là (b): phòng mới có tự gán cho phiên không, và ảnh của nó có hiện trong popup chọn sơ đồ của phiên không? | SDC_26, SDC_27 · 2 TC | BA / Dev |
| Q-HKG-200 | Phạm vi ô «Tìm kiếm theo tên» của hai danh sách trong popup sơ đồ: SĐCN-CH_82 / SĐCN-CH_98 ghi không tìm theo đơn vị, SĐT, email, vai trò; SĐCN-TD_85 / SĐCN-TD_98 ghi có tìm theo đơn vị. Bên nào đúng? Đơn vị tham gia hiện trong sơ đồ là (a) một dòng / một avatar đơn vị hay (b) từng cá nhân của đơn vị? | SDC_42, SDC_53, SDC_70 · 3 TC | BA |
| Q-HKG-201 | Khi phòng chưa có ảnh sơ đồ, hoặc có ảnh nhưng chưa bấm chọn: bấm «Xác nhận» ở popup «Chọn sơ đồ phòng họp», bấm «Thêm vào sơ đồ phòng họp», và bấm «Lưu» popup «Sắp xếp chỗ ngồi» thì hệ thống (a) chặn và báo (thông báo gì) hay (b) cho qua và lưu danh sách không có ảnh? SĐCN-CH_105 (Lưu khi chưa xếp ai) và SĐCN-CH_107 (phòng chưa có sơ đồ) chưa nói rõ. | SDC_24, SDC_25, SDC_48, SDC_83 · 4 TC | BA / Dev |
| Q-HKG-202 | Sau khi đã lưu sơ đồ: (1) gỡ một thành phần đã xếp khỏi phiên, (2) đổi Địa điểm phiên sang phòng khác, (3) xóa ảnh sơ đồ khỏi phòng đang được phiên dùng — sơ đồ của phiên (a) tự bỏ người / ảnh tương ứng, (b) giữ nguyên dữ liệu cũ, hay (c) chặn thao tác hoặc cảnh báo? Spec không ghi. | SDC_97, SDC_120, SDC_121 · 3 TC | BA / Dev |
| Q-HKG-203 | Thành phần đã ủy quyền hiển thị thế nào trong sơ đồ? Spec SĐCN-TD_97 / SĐCN-TD_100 bị cắt ở «Nếu ủy quyền thì sẽ hiện…». Hiện (a) người ủy quyền, (b) người được ủy quyền, hay (c) cả hai kèm nhãn ủy quyền? | SDC_62 · 1 TC | BA |
| Q-HKG-204 | «Đồng bộ từ phiên họp» ở sơ đồ của nội dung (SĐCN-CH_9) là (a) chép một lần tại thời điểm bấm, hay (b) liên kết — sửa sơ đồ phiên thì sơ đồ nội dung đổi theo? | SDC_99 · 1 TC | BA / Dev |
| Q-HKG-205 | Sơ đồ có hỗ trợ kéo-thả không (kéo người từ danh sách lên ảnh, kéo avatar đổi vị trí — KẾ-HOẠCH sheet 11 ghi «kéo-thả gán ghế»)? Khi «Thêm vào sơ đồ phòng họp» bằng nút thì avatar đặt ở đâu? «2 chế độ thay đổi bố cục» ở SĐCN-CH_11 mục 3 là gì, nhãn trên UI là gì? | SDC_16, SDC_47, SDC_90 · 3 TC | BA / Dev |
| Q-HKG-206 | Kết luận theo trạng thái phiên: (a) Chủ trì / Thư ký có được tạo, sửa, xóa kết luận và văn bản kết luận khi phiên còn «Công bố» (chưa bắt đầu) không? Khảo sát 2026-10-08 vào được tab «Kết luận» khi phiên còn Công bố, có ô «Nhập kết luận...» nhưng chưa thử lưu. (b) Sau khi phiên kết thúc: còn thêm / sửa / xóa kết luận không; người tham gia còn xem kết luận ở đâu? (c) Phiên bị «Hủy phiên họp» khi Chủ trì đang mở tab «Kết luận»: còn tạo / sửa kết luận được không, hay phải chặn và báo phiên đã hủy? Phương án 1: chỉ thao tác khi phiên «Đang diễn ra», kết thúc thì khóa (chỉ xem). Phương án 2: thao tác từ lúc Công bố đến khi kết thúc, sau kết thúc vẫn cho Chủ trì / Thư ký sửa. | KL_11, KL_89, KL_101 · 3 TC | BA / PO |
| Q-HKG-207 | Biểu mẫu văn bản kết luận: mở tab «Kết luận» hiện toast «Không thể tải danh sách biểu mẫu» (khảo sát 2026-10-08). (a) Biểu mẫu văn bản kết luận lấy từ đâu — màn cấu hình biểu mẫu đã không còn trên menu (liên quan Q-HKG-45)? (b) Toast này là lỗi hệ thống hay do chưa có biểu mẫu nào — nếu chưa có thì nên hiện gì thay toast lỗi? (c) Không chọn biểu mẫu thì «Tạo văn bản kết luận» dùng mẫu nào? Phương án 1: có mẫu mặc định hệ thống, select chỉ là tùy chọn. Phương án 2: bắt buộc chọn biểu mẫu trước khi tạo văn bản. | KL_09, KL_58 · 2 TC | BA / Dev |
| Q-HKG-208 | Quyền trên kết luận: (a) Người hỗ trợ có xem được kết luận không? Report KL_2 nói «Người tham dự (chủ trì, thư ký, người tham gia, người hỗ trợ)» xem được, nhưng ma trận «Thao tác cho màn hình tham gia» dòng 75 chỉ liệt kê Chủ trì, Thư kí, Cá nhân / Đơn vị / Nhóm tham gia, Khách mời. (b) Thư ký có được sửa / xóa kết luận do Chủ trì tạo không? Phương án 1: Chủ trì và Thư ký sửa / xóa mọi kết luận của phiên. Phương án 2: mỗi người chỉ sửa / xóa kết luận của chính mình. | KL_04, KL_31, KL_36 · 3 TC | BA |
| Q-HKG-209 | Định dạng mặc định của trình soạn văn bản kết luận: report ghi phông mặc định Times New Roman (KL_51), cỡ 13 (KL_54), nhưng «Xóa tất cả định dạng» lại đưa về cỡ 12 (KL_136); trình soạn giấy mời trên iMeeting quan sát được Calibri 11. Định dạng mặc định đúng của văn bản kết luận là gì, và «Xóa định dạng» đưa về đúng định dạng đó hay cỡ 12? Phương án 1: Times New Roman 13 cho cả hai (KL_136 là lỗi viết spec). Phương án 2: theo mặc định của thư viện soạn thảo (Calibri 11). | KL_73, KL_74, KL_83 · 3 TC | BA |
| Q-HKG-210 | Màn Thư viện tài liệu — «Đưa vào thư viện chung», «Duyệt», «Hủy duyệt»: (a) Đưa vào thư viện chung là sao chép (tệp gốc còn ở Thư viện cá nhân) hay di chuyển? (b) Có cần duyệt không; nếu có, ai được duyệt (vai trò / quyền nào)? Khảo sát thấy `thanh_vien` (Cán bộ) cũng có nút «Duyệt» · «Hủy duyệt» — phương án 1: đúng thiết kế (ai cũng duyệt được); phương án 2: lỗi phân quyền, chỉ vai trò quản lý thư viện mới thấy nút. (c) Tệp chờ duyệt ai thấy, hiển thị trạng thái thế nào? (d) «Duyệt» / «Hủy duyệt» áp dụng cho tệp ở đâu (chỉ ở Thư viện dùng chung?) và sau «Hủy duyệt» tệp về đâu (về cá nhân / ẩn khỏi dùng chung / xóa)? | TVT_03, TVT_83, TVT_84, TVT_85, TVT_86, TVT_87, TVT_88, TVT_107, TVT_108 · 9 TC | BA / PO |
| Q-HKG-211 | Quyền trên «Thư viện dùng chung»: ai xem được (mọi tài khoản / cùng đơn vị / theo quyền)? Ai được tạo thư mục, tải lên trực tiếp, đổi tên, xóa ở dùng chung? Một người có được đổi tên / xóa tệp người khác đưa vào không? Phương án 1: chỉ người đưa vào và quản trị. Phương án 2: mọi người có quyền Thư viện tài liệu. | TVT_07, TVT_84, TVT_89, TVT_90, TVT_91, TVT_111 · 6 TC | BA / PO |
| Q-HKG-212 | Giới hạn tải lên ở màn Thư viện tài liệu (ngưỡng dung lượng một tệp đã hỏi ở Q-HKG-26): (a) danh sách đuôi chính thức — ô chọn tệp nhận doc, docx, xls, xlsx, txt, ppt, pptx, pdf, jpg, png, jpeg, mp4, mp3, zip (rộng hơn tài liệu phiên / giấy mời); có đúng không? (b) Hệ thống kiểm theo nội dung tệp hay chỉ theo đuôi? Đuôi viết hoa (.PDF) có được nhận? (c) Tệp 0 byte chặn hay nhận? (d) Số tệp tối đa một lần chọn, tổng dung lượng / hạn mức mỗi người? (e) Một lần chọn lẫn tệp hợp lệ và không hợp lệ: nhận tệp hợp lệ và báo riêng tệp lỗi, hay từ chối cả lô? | TVT_46, TVT_47, TVT_48, TVT_49, TVT_51, TVT_66 · 6 TC | BA / Dev |
| Q-HKG-213 | Tên thư mục / tệp trong thư viện: (a) độ dài tối đa bao nhiêu ký tự; (b) ký tự bị cấm (/ \ : * ? " < > / và tên «..»); (c) có cắt khoảng trắng đầu / cuối không, tên chỉ gồm khoảng trắng có chặn như tên trống không; (d) trùng tên cùng cấp khi tạo thư mục, tải lên, đổi tên — phương án: chặn / tự đổi tên thêm «(1)» / ghi đè / hỏi người dùng; trùng có phân biệt HOA-thường không; (e) đổi tên có được đổi hoặc bỏ đuôi tệp (vd .pdf → .exe) không? | GME_88, TVT_26, TVT_27, TVT_29, TVT_30, TVT_33, TVT_34, TVT_35, TVT_53, TVT_54, TVT_65, TVT_66 · 12 TC | BA / Dev |
| Q-HKG-214 | Xóa trong thư viện: (a) xóa thư mục còn tệp — chặn, cảnh báo rồi xóa cả nội dung, hay xóa luôn không hỏi? (b) Có thùng rác / khôi phục không, hay xóa vĩnh viễn? (c) Xóa tệp gốc đã chia sẻ hoặc đã đưa vào thư viện chung thì bản người nhận / bản ở dùng chung mất theo hay còn? (Tệp đã gắn vào phiên họp đã hỏi ở Q-HKG-145.) | TVT_69, TVT_73 · 2 TC | BA |
| Q-HKG-215 | Tải xuống, xem và «Chi tiết»: (a) chọn nhiều tệp hoặc một thư mục rồi «Tải xuống» — tải một tệp nén (tên gì) hay từng tệp? (b) Nhấp đúp một tệp — xem trước, tải về hay không làm gì? (c) Popup «Chi tiết» hiển thị những trường nào; bấm «Chi tiết» khi không chọn dòng thì hiện gì? (d) Cột «Mô tả» được nhập ở đâu? (e) Khi chọn một thư mục, thanh công cụ có những nút nào? | TVT_19, TVT_58, TVT_59, TVT_60, TVT_61 · 5 TC | BA / Dev |
| Q-HKG-216 | Thư mục gốc và điều hướng: (a) tải lên tại gốc «Thư viện văn bản» báo «Đã hủy tải lên tệp» — có phải chữ đúng không, hay nên báo như tạo thư mục («Không thể tạo thư mục mới tại đây…»)? (b) Hai thư mục «Thư viện cá nhân», «Thư viện dùng chung» có bị chặn đổi tên / xóa không? (c) Bấm mục ở cây trái có phải điều hướng vào thư mục không (khảo sát: không đổi đường dẫn, phải nhấp đúp ở lưới)? (d) F5 / Back trình duyệt có giữ thư mục đang đứng không? | TVT_10, TVT_14, TVT_39, TVT_68 · 4 TC | BA / Dev |
| Q-HKG-217 | Ô «Tìm kiếm Thư viện văn bản»: (a) phạm vi — chỉ thư mục đang đứng, cả thư mục con, hay cả hai thư viện? (b) Tìm theo tên hay cả mô tả? (c) «*» và «?» là ký tự đại diện hay chữ thường? (d) Có cắt khoảng trắng từ khóa không? (e) Nhấp đúp dòng kết quả thì đi tới thư mục chứa hay mở tệp? | TVT_76, TVT_79, TVT_80, TVT_81 · 4 TC | BA / Dev |
| Q-HKG-218 | «Chia sẻ tài liệu»: (a) chia sẻ được cho ai (người dùng / đơn vị / nhóm)? (b) Người nhận thấy tệp ở đâu (Thư viện cá nhân, mục riêng «Được chia sẻ»…)? (c) Người nhận có quyền gì (chỉ xem / tải; đổi tên; xóa)? (d) Có thu hồi chia sẻ không, ở đâu? (e) Có chia sẻ được thư mục không? (f) Bấm «Chia sẻ tài liệu» khi chưa chọn tệp hoặc chưa chọn người nhận thì báo gì? | TVT_92, TVT_93, TVT_95, TVT_96, TVT_97 · 5 TC | BA / PO |
| Q-HKG-219 | Thư viện có hỗ trợ di chuyển / sao chép tệp giữa các thư mục (kéo thả, Cắt / Sao chép / Dán ở menu chuột phải) không? Phương án 1: có — cần quy tắc trùng tên ở thư mục đích. Phương án 2: không — ẩn mọi thao tác liên quan. | TVT_16 · 1 TC | PO / Dev |
| Q-HKG-220 | Ngoài 5 trường BMTPH_53 liệt kê (Thời gian bắt đầu, Thời gian kết thúc, Chủ trì, Thư ký, Tất cả nội dung họp), tiêu đề / địa điểm / thành phần có được điền vào giấy mời khi «Cập nhật thông tin» không? Định dạng ngày giờ khi điền là gì? | GME_25, GME_27, GME_43 · 3 TC | BA |
| Q-HKG-221 | Một phòng họp được cấu hình bao nhiêu ảnh sơ đồ? Report SĐCN mô tả popup «Chọn sơ đồ phòng họp» có nhiều ảnh để chọn một (SĐCN-TD_15) và vùng sơ đồ «không giới hạn số lượng» (SĐCN-TD_52), nhưng form phòng khảo sát 2026-10-08 chỉ thấy một vùng «Kéo ảnh vào đây hoặc bấm để chọn». (a) Nhiều ảnh: thêm ảnh thứ hai bằng cách nào, có giới hạn số ảnh không? (b) Một ảnh: chọn ảnh mới thì thay ảnh cũ hay báo lỗi? | SDC_23, SDC_40 · 2 TC | BA / Dev |
| Q-HKG-222 | Nút «Quản lý phòng họp» trong popup «Chọn sơ đồ phòng họp» hiện theo quyền nào: (a) quyền Phòng họp, (b) quản trị, hay (c) mọi người sắp xếp được sơ đồ? Chủ trì trong phòng có thấy nút này không (SĐCN-TD_17 / SĐCN-TD_18)? Đề nghị cấp một tài khoản chỉ có quyền Phòng họp để test lối vào sơ đồ của phiên (SĐCN-CH_4). | SDC_09, SDC_10 · 2 TC | BA (quy tắc) + quản trị tenant (cấp tài khoản) |
| Q-HKG-223 | Bộ nhãn vai trò chuẩn cho toàn hệ là gì? Popup sơ đồ hiện «Thư kí» (khảo sát 2026-10-08) và ma trận quyền của khách cũng viết «Thư kí», trong khi report SĐCN, form phiên và tên tài khoản dùng «Thư ký». (a) «Thư kí» ở ma trận quyền là chủ ý — nhãn chuẩn là «Thư kí», hay (b) lỗi gõ — nhãn chuẩn là «Thư ký»? Theo D-29 HKG_SDC_15 hiện chấm Failed với «Thư kí». Ngoài ra «Cá nhân tham gia» / «Người hỗ trợ» trên UI có phải tên chính thức thay «Người tham gia» / «Hỗ trợ» trong report không? | SDC_15 · 1 TC | BA phía khách |
| Q-HKG-224 | Văn bản kết luận sau khi Lưu: (a) hiện ở đâu (tab «Kết luận», «Thư viện tài liệu», cả hai)? (b) Có bắt buộc đặt tên không; để trống thì chặn hay dùng tên mặc định? (c) «Tải xuống» ra định dạng gì (.docx / .sfdt / .pdf)? (d) Mục Biểu quyết hiển thị tên phiếu hay cả kết quả; khi nào lấy kết quả (phiếu chưa chạy / đã công bố)? | KL_59, KL_60, KL_63, KL_68 · 4 TC | BA / Dev |
| Q-HKG-225 | Mẫu văn bản kết luận lấy những gì từ phiên: nội dung phiên (ND1, ND2), danh sách kết luận đã tạo ở tab «Kết luận», hay cả hai? Kết luận tạo / sửa sau khi đã lưu văn bản có cập nhật vào văn bản không? (Report KL_40 chỉ liệt kê Tiêu đề, Thành phần tham dự, Nội dung, Biểu quyết.) | KL_103 · 1 TC | BA |
| Q-HKG-226 | Trong phiên Đang diễn ra, Cá nhân tham gia / Khách mời xem kết luận ở đâu: panel Điều hành › tab «Kết luận» (giống Chủ trì, ẩn nút), hay màn khác? Có thấy kết luận theo thời gian thực không? (Ma trận «Thao tác cho màn hình tham gia» dòng 75 cho quyền «Xem» nhưng chưa chỉ màn; Q-HKG-206 (b) chỉ hỏi phần sau khi phiên kết thúc.) | — (chưa gắn case) | BA |
| Q-HKG-227 | Được phép dùng Thư viện cá nhân của 3 tài khoản test (`admin_A`, `chu_tri`, `thanh_vien`) để tạo / xóa thư mục và tệp QA không, hay cần tài khoản riêng chỉ dùng cho thư viện? Thư viện cá nhân của 3 tài khoản này trên hệ test hiện có dữ liệu thật (không phải `QA-AUTOTEST`) không? Các case xóa nhiều dòng (HKG_TVT_71–74) và bước «Sau case» xóa theo kết quả tìm kiếm — nếu tìm kiếm khớp lỏng (Q-HKG-217) thì có rủi ro xóa nhầm. Tạm thời: chỉ xóa dòng có đúng tiền tố `QA-AUTOTEST <MÃ> <RUN_ID>`, chụp lưới Thư viện cá nhân trước lô làm mốc. | — (chưa gắn case) | QA lead / chủ môi trường |
| Q-HKG-228 | Hai case dò đường dẫn tương đối ở tên thư mục (`..` — HKG_TVT_31, `A/B` — HKG_TVT_29) có được chạy trên môi trường test dùng chung không, kể cả khi đặt trong thư mục QA lồng hai cấp? Nếu server không chuẩn hoá tên, lỗi có thể chạm tới dữ liệu ngoài phạm vi QA. Phương án 1: chạy ở môi trường test chung sau khi Dev xác nhận server chuẩn hoá tên. Phương án 2: chỉ chạy khi có môi trường riêng. Chưa có câu trả lời → hai case Blocked. | — (chưa gắn case) | QA lead / Dev |
| Q-HKG-229 | `admin_A` (quản trị) có được xem Thư viện cá nhân của người dùng khác (lưới hoặc ô tìm kiếm) không? HDSD người dùng v2.4 III.3.12.3 ghi tài liệu cá nhân «chỉ hiển thị với cá nhân đó», nhưng quyền quản trị rộng hơn chưa ai chốt. Phương án 1: không — admin thấy là lộ dữ liệu cá nhân (Failed). Phương án 2: có — quản trị được xem để hỗ trợ / kiểm soát. | — (chưa gắn case) | BA / PO |

## 8. Câu hỏi cũ tái dùng (R-29 — đã nối ID wave 6 vào «Điền vào»)

| Mã | Chủ đề | Lá wave 6 |
|---|---|---|
| Q-HKG-01 | Tài khoản test cho 10 vai trò | GME_05, SDC_06, KL_05, TVT_05 · 4 TC |
| Q-HKG-16 | UI «Chỉ định phát biểu» trên build web | SDC_111, SDC_112, SDC_113, SDC_114, SDC_115, SDC_116 · 6 TC |
| Q-HKG-25 | nhóm Q-HKG-22 … Q-HKG-40 · Blueprint Full (`HKG_REG`) — 2026-08-28 | GME_102, GME_109 · 2 TC |
| Q-HKG-26 | nhóm Q-HKG-22 … Q-HKG-40 · Blueprint Full (`HKG_REG`) — 2026-08-28 | GME_62, GME_63, SDC_38, TVT_50 · 4 TC |
| Q-HKG-37 | nhóm Q-HKG-22 … Q-HKG-40 · Blueprint Full (`HKG_REG`) — 2026-08-28 | SDC_96 · 1 TC |
| Q-HKG-45 | Màn quản trị không còn trên menu iMeeting | GME_24 · 1 TC |
| Q-HKG-55 | F5 sau khi tìm / khi đang mở form | GME_149, GME_154, SDC_125, KL_48, KL_55, TVT_14, TVT_82 · 7 TC |
| Q-HKG-58 | Kinh/vĩ độ ngoài khoảng | SDC_33, SDC_34 · 2 TC |
| Q-HKG-59 | Sơ đồ phòng họp | SDC_38, SDC_121 · 2 TC |
| Q-HKG-68 | Esc / click ngoài modal / X khi nhập dở | GME_31, GME_87, GME_150, SDC_18, KL_30, KL_67, TVT_37 · 7 TC |
| Q-HKG-70 | Responsive, trình duyệt, accessibility | SDC_17 · 1 TC |
| Q-HKG-72 | Phân trang và sắp xếp mặc định | GME_08, KL_08, TVT_15 · 3 TC |
| Q-HKG-76 | Tìm / so trùng HOA-thường và dấu | GME_12, SDC_55, KL_40, TVT_34, TVT_78 · 5 TC |
| Q-HKG-81 | Hai người cùng sửa một bản ghi | GME_148, KL_32, TVT_74, TVT_111 · 4 TC |
| Q-HKG-85 | Tên có emoji (4 byte) hoặc xuống dòng/tab | GME_106, KL_23, TVT_32 · 3 TC |
| Q-HKG-94 | Phạm vi danh sách phiên theo vai trò | GME_03, GME_04 · 2 TC |
| Q-HKG-107 | Chữ thông báo màn chờ và phòng họp | KL_10, KL_13, KL_45, KL_52 · 4 TC |
| Q-HKG-117 | Giới hạn độ dài lý do / diễn biến / nội dung phát biểu | KL_24, KL_25 · 2 TC |
| Q-HKG-130 | Số file, tổng dung lượng, độ dài tên file khi tải lên | GME_67 · 1 TC |
| Q-HKG-132 | Kiểm định dạng theo nội dung, quét virus, file 0 byte ở form phiên | GME_60, GME_61 · 2 TC |
| Q-HKG-135 | Nhập thẻ HTML ở tên chủ đề / tên nhóm / ô tìm | GME_13, TVT_79 · 2 TC |
| Q-HKG-137 | Tải file trùng tên ở form phiên | GME_70 · 1 TC |
| Q-HKG-145 | Chọn từ thư viện cá nhân: sao chép hay liên kết | GME_73, GME_75, GME_89, TVT_98 · 4 TC |
| Q-HKG-167 | Bộ quyền phiếu và tài khoản chia quyền lẻ | GME_05, SDC_09, SDC_10, TVT_05 · 4 TC |

## 9. Thứ tự sinh & charter

Sinh theo thứ tự sheet 2 → 5; mỗi sheet một charter ET (`charters_wave6_20261008.md`). Jordan review chạy sau khi đủ 4 sheet
(`JORDAN-REVIEW_wave6_20261008.md`); theo D-30 mục 8, phát hiện có nội dung thay thế cụ thể được áp ngay, phát hiện đòi nghiệp vụ → `pending/`.
