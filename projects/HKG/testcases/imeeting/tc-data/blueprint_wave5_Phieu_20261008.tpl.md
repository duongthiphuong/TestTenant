# Blueprint wave 5 — Phiếu: mẫu phiếu · phiếu biểu quyết độc lập · phiếu trong phiên (hệ iMeeting)

> `gen-testcase` mode manual · Morgan · 2026-10-08 · ✅ **CỔNG 2 đã qua** — QA (Trang) duyệt 2026-10-08 (xem §13); đã ghi D-27, D-28, D-29 vào `decisions.md`. Câu hỏi mới ghi `pending/` sau khi QA chốt Jordan W5 (như wave 4).
> Kế hoạch: `KE-HOACH-PHAM-VI_20261006.md` §4 wave 5 = sheet 18 Mẫu phiếu · sheet 19 Phiếu lấy ý kiến (gồm «Phiếu của tôi», phiếu trong phiên).
> Sheet 19 (257 lá) vượt khung 180 → **đề xuất tách làm ba** theo ranh giới UC (QA quyết ở §13). Blueprint đang render theo phương án tách: **4 sheet**.
> Cây sinh từ `tc-data/w5-plan.js` + `w5-plan-mp.js` · `w5-plan-plq.js` · `w5-plan-plb.js` · `w5-plan-plp.js` — ID và số đếm lấy từ đó (R-53). Render lại: `node tc-data/w5-render-blueprint.js`.
> Tên gọi: dùng **«Phiếu biểu quyết»** khi viết case (D-14); «Phiếu lấy ý kiến» chỉ dùng khi trích đúng chữ trên UI (menu, tab).

## 0. Nguồn & dấu vân tay

| Nguồn | Nội dung | Source Type |
|---|---|---|
| `Module Phiếu biểu quyết/Test Report Quản ly mẫu phiếu biểu quyết.xlsx` — sheet «Case thực hiện test» (MPLYK_1…) | màn `/admin/votings`: danh sách, form mẫu, loại biểu quyết, vấn đề / phương án, sửa, sao chép, xóa | FSD (report khách — UI cũ) |
| `Module Phiếu biểu quyết/Test report Quản ly phiếu biểu quyết.xlsx` — sheet «Quản lý Phiếu biểu quyết» (QLPLYK_1…256) · «Phiếu biểu quyết của tôi» (PLYKCT_1…78) · «(Cấu hình phiên họp) PBQ» (PBQCHPH_1…215) · «(Tham dự họp) PBQ» (TDHPBQ_1…24) | `/admin/surveys`, «Phiếu của tôi», tab Phiếu trong form phiên, panel Quản trị / màn chờ | FSD (report khách — UI cũ) |
| `decisions.md` D-04 (luật xác nhận tham gia, nguồn «Thao tác cho từng thành phần tham gia.xlsx») · D-10 · D-12 · D-14 · D-20 · D-22 | trạng thái phiếu, tên gọi, luật chặn, tài khoản | BR đã chốt |
| `README.md` · `pending/README.md` · `defects/BUG-LIST.md` (L-02 ADO #7982) · blueprint wave 2–4 · `MAP-cu-moi.md` | vai trò, câu hỏi đang mở, lỗi đang mở, case đã có | BR / tham chiếu |
| **Khảo sát UI wave 5** `results/survey-wave5-2026-10-08T08-13-49/` (`RESULT.json`, 66 ảnh, `BAO-CAO-KHAO-SAT.md`) | nhãn, nút, toast, request thật trên iMeeting | **Observed** — không tự dùng để chấm Fail |
| `checklist_case_theo_loai_control.md` · `learnings.md` (R-01…R-69) | case bắt buộc theo control | Checklist |
| `shared/upload-fixtures/` | file mẫu đúng / sai / rỗng / đổi đuôi cho Tệp đính kèm phiếu | Dữ liệu thăm dò dùng chung (D-03) |

**Dấu vân tay quan sát (E-02):** `https://hopkhonggiay.ddns.net` · bundle `assets/app-ByPqDl1K.js` · 2026-10-08 08:13 UTC · `admin_A`, `chu_tri`, `thanh_vien` · tag `QA-AUTOTEST W5KS 202610081513` · dọn xong, đọc lại 0 phiên / 0 phiếu / 0 mẫu. Lá chỉnh theo khảo sát gắn `[Observed KS 2026-10-08]`.

**Observed (KS 2026-10-08):**

| Màn | Quan sát |
|---|---|
| Menu «Quản lý phiếu» | admin_A: Mẫu phiếu · Phiếu lấy ý kiến · Phiếu của tôi · chu_tri: Phiếu lấy ý kiến · Phiếu của tôi (vào `/admin/votings` → «Không đủ quyền truy cập») · thanh_vien: chỉ Phiếu của tôi (cả hai trang quản lý → `/auth/unauthorized`) |
| `/admin/votings` | «Danh sách mẫu phiếu» · Làm mới · Thêm mới · Xóa mẫu phiếu đã chọn · Xóa bộ lọc · lọc Tìm theo tiêu đề / Người tạo / Thời gian sửa Từ–Đến · cột Tiêu đề · Người tạo · Thời gian tạo · Thời gian sửa · Hành động (Sao chép · Sửa · Xóa) · xóa dùng popconfirm · toast «Xóa thành công», trống → «Trống» |
| Form mẫu | «Tạo mới mẫu phiếu biểu quyết» / «Cập nhật mẫu phiếu biểu quyết» (`?votingId=`) · Lưu trống → «Vui lòng nhập đầy đủ thông tin» · Lưu → «Tạo mới mẫu phiếu biểu quyết thành công.» · trùng → `POST /api/voting` 403 «Tạo mới mẫu phiếu biểu quyết thất bại. Tiêu đề đã tồn tại. Vui lòng kiểm tra lại!» |
| `/admin/surveys` | «Danh sách phiếu lấy ý kiến» · cột thêm **Nơi sử dụng** («Độc lập» / «Phiên họp: …») · nút dòng: Hoạt động → Chạy phiếu · Sao chép · Sửa · Xóa; Đang biểu quyết → Xem kết quả · Sao chép · Sửa · Xóa; Kết thúc / Đã công bố → Xem kết quả · Xem · Sao chép · Xóa |
| Form phiếu | «Tạo mới phiếu biểu quyết» + nhãn **Bản nháp** · công tắc «Cho phép xem thông tin biểu quyết» · Mẫu phiếu · Tiêu đề * · radio «Chọn thời gian biểu quyết» (giờ, phút) / «Chọn thời điểm kết thúc biểu quyết» (`DD/MM/YYYY HH:mm`) · Thành phần tham gia: «Tự động đồng bộ từ nơi sử dụng», Người điều hành *, Cá nhân/Đơn vị/Nhóm biểu quyết * · Tệp đính kèm · Nội dung phiếu · Lưu nháp · Hoàn thành · Hủy · trống → **«Vui điền đầy đủ và chính xác thông tin phiếu biểu quyết trước khi lưu»** (thiếu «lòng») · Hoàn thành → «Tạo phiếu biểu quyết thành công», form ở lại `?surveyId=…&command=Edit`, nhãn **Hoạt động** |
| Vòng đời phiếu độc lập | Chạy phiếu **không hộp xác nhận** → «Chạy phiếu thành công» · Xóa khi Đang biểu quyết → «Phiếu đang biểu quyết. Vui lòng thử lại khi phiếu đã kết thúc» · Kết thúc **không hộp xác nhận** → «Đóng phiếu biểu quyết thành công» · Công bố **không hộp xác nhận** → **«Công bố kết của của phiếu biểu quyết thành công»** · nhãn **Đã công bố** |
| «Phiếu của tôi» `/admin/my-surveys` | thanh_vien: «Tham gia biểu quyết» (`?command=Take`) → «Gửi phiếu» → «Xem / sửa phiếu đã gửi» · sau Công bố: «Xem kết quả» · «Xem phiếu đã gửi» |
| Modal kết quả | «Kết quả phiếu biểu quyết» + trạng thái · Tổng thành phần · Đã biểu quyết n/… % · Chưa biểu quyết · biểu đồ Cột / Tròn · «1/1 — 100.0%» · Xem chi tiết → «Xem chi tiết cá nhân/đơn vị/nhóm biểu quyết» |
| Form phiên — tab Phiếu lấy ý kiến | Tìm kiếm · Tạo phiếu mới · Chọn từ danh sách phiếu (ngăn kéo có Xác nhận · Hủy) · Thêm phiếu lấy ý kiến · công tắc đổi tên **«Tự động đồng bộ từ Phiên họp»**: Người điều hành = Chủ trì + Thư ký · biểu quyết = Thành viên + **Hỗ trợ** · Lưu phiên → «Cập nhật phiên họp thành công» |
| Panel Quản trị — tab Phiếu biểu quyết | bảng theo phiên + theo nội dung · chu_tri **chưa xác nhận tham gia: dòng phiếu không có nút** · sau `attend-meeting`: Chạy phiếu được khi phiên **còn Công bố** · đang biểu quyết hiện cùng lúc **Đóng phiếu · Công bố · Xem kết quả** |
| Màn chờ thanh_vien (chưa xác nhận) | mục «Phiếu lấy ý kiến» có phiếu Đang biểu quyết nhưng **không có nút** |
| Lượt dọn | xóa phiên (deletes 403 → cancel-request-publish → deletes 204) xong, dòng phiếu ở `/admin/surveys` vẫn bắt đầu «Ph…» ở cột Nơi sử dụng — **chưa xác nhận** đã về «Độc lập» chưa |

⚠ **FAIL tiềm năng (chưa log bug — H-02, QA quyết):** toast sai chính tả «Vui điền…» và «Công bố kết của của…» · chữ báo khi xóa phiếu đang biểu quyết lệch QLPLYK_228 · «Công bố» hiện ngay khi phiếu Đang biểu quyết ở panel (TDHPBQ_19 / QLPLYK_250: chỉ sau Kết thúc) · nút ẩn thay vì cảnh báo khi chưa xác nhận tham gia (Q-HKG-184).

⚠ **Chưa quan sát được:** phòng họp Đang diễn ra (L-02 — bấm «Bắt đầu phiên họp» không sinh request), tài khoản chia quyền lẻ (Q-HKG-167), đơn vị / nhóm biểu quyết (Q-HKG-181), ủy quyền × phiếu, tệp đính kèm thật.

## 1. Quy ước chung cho cả wave

- **Dữ liệu (R-38):** mẫu / phiếu / phiên mang tiền tố `QA-AUTOTEST <MÃ> <RUN_ID>` (mẫu `… MAU`, phiếu `… P1`, `… P2`); vấn đề, phương án mang hậu tố sau `<RUN_ID>`. Mỗi case tạo dữ liệu riêng, không dùng chung phiếu giữa các case thay đổi trạng thái.
- **Dựng phiên:** Công bố theo wave 2 (`DUNG_CB`) hoặc `POST /api/meeting-config/create-and-approve-publish` (đã dùng ở khảo sát). Thành phần chuẩn D-22: Chủ trì `chu_tri` · Thư ký `thu_ky` · Thành viên `thanh_vien` · Hỗ trợ `ho_tro`; ủy quyền dùng `nguoi_uy_quyen`.
- **Luật xác nhận tham gia (D-04 mục 3):** khởi chạy / biểu quyết / Xem kết quả phiếu gắn phiên phải xác nhận tham gia hoặc đồng ý ủy quyền. **D-27:** build đã tích hợp → case chạy phiếu trong phiên chấm Pass/Fail, không `BLOCKED` mặc định. Cách chặn (ẩn nút hay cảnh báo) ghi nhận, chờ Q-HKG-184.
- **Trạng thái (D-10, D-12, D-28):** chấm theo bộ Bản nháp · Hoạt động · Đang biểu quyết · Kết thúc · Công bố; «Hoạt động» = «Hoàn thành» của spec, «Đã công bố» = «Công bố». Evidence ghi đúng chữ thật.
- **Sau case (D-01, D-02):** phiếu Đang biểu quyết → Kết thúc rồi mới Xóa (build chặn xóa khi đang chạy); phiên → `deletes` (403 khi Công bố) → `cancel-request-publish` → `deletes`; xóa phiếu / mẫu còn lại; tìm lại `QA-AUTOTEST <MÃ> <RUN_ID>` ở `/admin/meetings`, `/admin/surveys`, `/admin/votings` → 0 dòng; còn → `CLEANUP_FAILED`.
- **Bảo mật (R-43):** lá `[security]` (API trái quyền, XSS) chỉ chạy khi gọi tên lane security trong lượt chạy.
- **Spec UI cũ:** lệch UI ghi «Spec mismatch», không tự kết luận bug. Chữ thông báo chưa chốt → `[PENDING Q-HKG-173]`, lá chấm hành vi. Riêng **chính tả** chấm FAIL theo QLPLYK_4 / MPLYK_3 (**D-29**).
- **Dữ liệu thăm dò (K-02):** chuỗi 256 / 257 / 300 / 5.000 ký tự, `<img onerror>`, `<script>`, emoji, `%` `_`, file 0 byte / đổi đuôi / vượt 50MB sinh lúc chạy. **20 phương án, 30 vấn đề là mẫu, không phải ngưỡng.**
- **⚠0:** lá ghi `⚠0` là ngưỡng spec không ghi số → **ghi nhận số đo**, không chấm tới khi câu hỏi được trả lời (giờ / phút: Q-HKG-175).
- **Priority:** P0 luồng chính (tạo mẫu, tạo → chạy → biểu quyết → kết thúc → công bố, phiếu trong phiên, chặn khi chưa xác nhận tham gia, chặn người không có quyền / API trái quyền) · P1 BR chính, quyền theo vai trò, biên có số trong spec · P2 hành vi thường · P3 giao diện / ghi nhận.

---

## 2. Sheet «Mẫu phiếu» — prefix `HKG_MP_` — **{{N_MP}} TC**

Màn `/admin/votings`: quyền, danh sách, form mẫu, nội dung phiếu (loại biểu quyết, vấn đề, phương án), sửa, sao chép, xóa. **Sheet này là chủ phần Nội dung phiếu** — form phiếu ở sheet khác chỉ smoke (R-13).

### 2.1 Business rule

| BR | Nội dung | Nguồn |
|---|---|---|
| MP-BR01 | Chỉ người có quyền Quản lý mẫu phiếu vào được màn; Tạo / Sửa / Xóa là quyền riêng | MPLYK_1–2 · #4048 · Q-HKG-167 |
| MP-BR02 | Tiêu đề bắt buộc, tối đa **256** ký tự, không trùng mẫu khác | MPLYK_12–16 · #3168 |
| MP-BR03 | Ba loại: Biểu quyết (Đồng ý / Không đồng ý cố định) · Chọn 1 phương án · Chọn nhiều phương án | MPLYK_19–21 |
| MP-BR04 | Mẫu có nhiều vấn đề; thêm / nhân bản / xóa vấn đề; mỗi vấn đề bắt buộc Nội dung biểu quyết | MPLYK_18, 22–25 |
| MP-BR05 | Sao chép: tiêu đề trống, giữ nội dung; bản gốc không đổi | MPLYK_31–49 |
| MP-BR06 | Mẫu là nguồn chọn ở dropdown «Mẫu phiếu» của form phiếu | QLPLYK_51–52 |

**Bảng quyết định — loại biểu quyết:**

| Loại | Phương án | Sửa / xóa phương án | Lá |
|---|---|---|---|
| Biểu quyết | Đồng ý · Không đồng ý, khóa | không | @m31 |
| Chọn 1 | 2 ô trống, thêm được | có | @m32 · trống @m34 · về 0 @m39 |
| Chọn nhiều | 2 ô trống, thêm được | có | @m33 · 20 phương án @m40 |
| Đổi loại sau khi đã nhập | phương án thay theo loại mới | — | @m35 |

**Spec mismatch / rủi ro:** quy tắc cắt tiêu đề > 256 mâu thuẫn trong spec (Q-HKG-168) · spec không có giới hạn số vấn đề / phương án (Q-HKG-170) · chữ «Xóa thành công» ≠ «Đã xóa thành công» (Q-HKG-173).

### 2.2 Cây

```
{{TREE_MP}}
└─ [ET]  Charter ET-W5-MP · đổi loại vấn đề nhiều lần, nhân bản rồi sửa bản gốc / bản sao, sửa mẫu khi đang mở form phiếu dùng mẫu đó · 30 phút
```

### 2.3 Ma trận phủ theo kỹ thuật

<!-- TECH_MP -->
{{TECH_MP}}
<!-- /TECH -->

### 2.4 Bảng happy path

| UC | Đầu vào hợp lệ điển hình | Biến thể hợp lệ | Vai trò |
|---|---|---|---|
| Quyền | admin_A vào màn @m1 | — | admin_A @m1 · chặn thanh_vien @m2, chu_tri @m3 |
| Danh sách | tìm tiêu đề đầy đủ @m10 | chuỗi con @m11 · lọc Người tạo @m15 · Thời gian sửa @m16 | admin_A |
| Tạo mẫu | Tiêu đề + 2 vấn đề @m47 | đủ 3 loại + Mô tả @m48 · 3 mẫu liên tiếp @m49 · 256 ký tự @m26 · ký tự đặc biệt @m25 | admin_A |
| Sửa | sửa tiêu đề + thêm vấn đề @m55 | giữ tiêu đề chính nó @m59 · đổi loại @m60 | admin_A |
| Sao chép | tiêu đề mới @m64 | thêm vấn đề @m65 | admin_A |
| Xóa | xóa 1 dòng @m70 | xóa nhiều @m72 · tick 1 @m73 | admin_A |
| Dùng ở form phiếu | chọn mẫu @m78 | — | admin_A |

### 2.5 Ma trận control

| Control | Mặc định | Hợp lệ điển hình | Biến thể hợp lệ | Không hợp lệ | Biên |
|---|---|---|---|---|---|
| Tiêu đề (textbox) | trống @m18 | `QA-AUTOTEST MP_xx <RUN_ID>` @m47 | ký tự đặc biệt @m25 · trim @m22 | trống @m20 · khoảng trắng @m21 · trùng @m23 · HOA-thường @m24 · HTML @m81 · emoji @m85 | 256 @m26 · 257 @m27 · dán 300 @m28 |
| Mô tả (textarea) | trống | trống @m29 | — | — | 5.000 ký tự @m30 (⚠ ghi nhận) |
| Loại biểu quyết (dropdown) | Biểu quyết @m31 | Chọn 1 @m32 · Chọn nhiều @m33 | đổi loại @m35 | — | — |
| Phương án (textbox lặp) | 2 ô @m32 | điền 2–3 @m33 | thêm / xóa @m38 | trống @m34 · khoảng trắng @m36 · trùng @m37 · `<script>` @m82 | về 0 @m39 · 20 @m40 |
| Vấn đề (khối lặp) | Vấn đề 1 | 2 vấn đề @m47 | thêm @m41 · nhân bản @m42 · xóa giữa @m43 | trống nội dung @m45 | xóa vấn đề cuối @m44 · 30 @m46 |
| Ô tìm / bộ lọc | trống | tiêu đề @m10 | chuỗi con @m11 · không dấu @m13 | không có @m12 · `%` `_` HTML @m14 · Từ > Đến @m16 | — |
| Nút Lưu / Hủy / X | — | Lưu @m47 | — | Lưu 2 lần @m50 | Hủy @m51 · X @m52 · Esc @m53 |
| Xóa (popconfirm, hàng loạt) | — | @m70 | @m72, @m73 | Hủy @m71, @m74 · không tick @m75 | mẫu đang dùng @m76 · 2 tab @m77 |

---

## 3. Sheet «Phiếu - Danh sách & form» — prefix `HKG_PLQ_` — **{{N_PLQ}} TC**

Màn `/admin/surveys`: quyền, lưới và nút theo trạng thái, tìm / lọc, form tạo / sửa / sao chép, xóa. **Sheet này là chủ các trường của form phiếu** — tab Phiếu trong form phiên chỉ smoke.

### 3.1 Business rule

| BR | Nội dung | Nguồn |
|---|---|---|
| PLQ-BR01 | Người có quyền Quản lý phiếu vào màn; Xem tất cả / Tạo / Sửa / Xóa / Sao chép là quyền riêng; không có Xem tất cả → chỉ thấy phiếu mình tạo / điều hành | QLPLYK_1–9, 45–46 · #4048 · Q-HKG-167 |
| PLQ-BR02 | Tiêu đề bắt buộc ≤ 256; Người điều hành và người biểu quyết bắt buộc khi Hoàn thành | QLPLYK_53–56, 64–75 |
| PLQ-BR03 | Chọn **một** trong Thời gian biểu quyết (giờ, phút) hoặc Thời điểm kết thúc; thời điểm không ở quá khứ | QLPLYK_57–63 · Q-HKG-175, 176 |
| PLQ-BR04 | Lưu nháp → Bản nháp (không chạy được); Hoàn thành → Hoạt động (spec gọi «Hoàn thành») | QLPLYK_98–100 · D-10 · D-28 |
| PLQ-BR05 | Sửa được ở Bản nháp / Hoạt động / Đang biểu quyết (giới hạn); không sửa ở Kết thúc / Công bố | QLPLYK_211–216 · Q-HKG-179 |
| PLQ-BR06 | Không xóa được phiếu Đang biểu quyết | QLPLYK_228 |
| PLQ-BR07 | Tệp đính kèm: định dạng và dung lượng 50MB theo popup tài liệu | QLPLYK_76–88 · Q-HKG-26, 177 |

**Bảng nút theo trạng thái (người tạo, admin_A):**

| Trạng thái | Nút trên dòng (Observed) | Lá |
|---|---|---|
| Bản nháp | ghi nhận (spec: Sửa · Sao chép · Xóa) | @q11 |
| Hoạt động · độc lập | Chạy phiếu · Sao chép · Sửa · Xóa | @q12 |
| Hoạt động · gắn phiên | không có Chạy phiếu | @q13 |
| Đang biểu quyết | Xem kết quả · Sao chép · Sửa · Xóa (Xóa bị chặn) | @q14 · @q111 |
| Kết thúc / Đã công bố | Xem kết quả · Xem · Sao chép · Xóa | @q15 · @q16 |

**Spec mismatch / rủi ro:** người điều hành chỉ thấy Xem (Q-HKG-180) · định dạng tệp spec ≠ popup thật (Q-HKG-177) · toast «Vui điền…» sai chính tả · thời gian 1–99999 chưa rõ đơn vị (Q-HKG-175).

### 3.2 Cây

```
{{TREE_PLQ}}
└─ [ET]  Charter ET-W5-PLQ · đổi radio thời gian qua lại, chọn mẫu sau khi đã nhập tay, Lưu nháp ↔ Hoàn thành nhiều vòng, F5 ở `command=Edit` · 30 phút
```

### 3.3 Ma trận phủ theo kỹ thuật

<!-- TECH_PLQ -->
{{TECH_PLQ}}
<!-- /TECH -->

### 3.4 Bảng happy path

| UC | Đầu vào hợp lệ điển hình | Biến thể hợp lệ | Vai trò |
|---|---|---|---|
| Quyền | admin_A vào màn @q1 | chu_tri chỉ đọc @q2 | chặn thanh_vien @q3 |
| Tìm & lọc | tiêu đề @q19 | trạng thái @q24 · Người tạo @q26 · Nơi sử dụng @q28 · Ngày tạo @q29 · kết hợp @q31 | admin_A |
| Tạo phiếu | đủ thông tin → Hoàn thành @q88 | chọn mẫu @q37 · Lưu nháp @q89 · thời điểm kết thúc @q56 · 3 vấn đề 3 loại @q86 · tệp PDF @q73 | admin_A tạo · chu_tri điều hành · thanh_vien biểu quyết |
| Sửa | Hoạt động @q98 | Đang biểu quyết @q99 · thêm người @q100 | admin_A |
| Sao chép | phiếu Đã công bố @q106 | Lưu nháp @q107 · Hoàn thành @q108 | admin_A |
| Xóa | Hoạt động @q110 | Kết thúc @q112 · Bản nháp @q113 · nhiều @q114 | admin_A |

### 3.5 Ma trận control

| Control | Mặc định | Hợp lệ điển hình | Biến thể hợp lệ | Không hợp lệ | Biên |
|---|---|---|---|---|---|
| Mẫu phiếu (dropdown) | trống @q35 | chọn mẫu @q37 | ghi đè nội dung @q40 | không có @q39 | — |
| Tiêu đề | trống | @q88 | trim @q43 | trống / khoảng trắng @q42 · trùng @q45 · HTML @q120 | 256 / 257 @q44 |
| Thời gian biểu quyết (giờ, phút) | khóa đến khi chọn radio | 1 giờ 0 phút @q47 | đổi radio @q49 | chữ / dấu @q48 · không chọn radio @q50 | 0/0 @q51 · 0/1 @q52 · 99999 / 100000 @q53 · phút 60 / 75 @q54 (⚠0) |
| Thời điểm kết thúc (date time) | trống | hôm nay +1 giờ @q56 | — | trống @q55 · quá khứ @q57 · giờ đã qua @q58 · sai định dạng @q59 · ngày không có @q60 | sát hiện tại @q61 |
| Người điều hành (chọn nhiều) | trống | chu_tri @q63 | bỏ 1 @q65 | trống @q62 · không có @q64 | — |
| Cá nhân/Đơn vị/Nhóm biểu quyết (cây) | trống | thanh_vien @q67 | đơn vị @q68 · nhóm @q69 · hai vai @q71 · đồng bộ @q72 | trống @q66 | — |
| Tệp đính kèm | «Chưa có tệp nào.» | PDF 1MB @q73 | thư viện @q74 · kéo thả @q75 | `.exe` @q76 · `.mp4` @q77 · 0 byte / đổi đuôi @q80 | > 50MB @q78 · = 50MB @q79 |
| Công tắc Cho phép xem | Tắt @q35 | Bật @q46 | — | — | — |
| Lưu nháp / Hoàn thành / Hủy | — | @q88, @q89 | Bản nháp → Hoàn thành @q91 | thiếu thành phần @q90 · bấm 2 lần @q94 | Hủy @q95 · X / Esc @q96 · F5 @q97 |

---

## 4. Sheet «Phiếu - Biểu quyết & kết quả» — prefix `HKG_PLB_` — **{{N_PLB}} TC**

Vòng đời phiếu **độc lập**: Chạy → «Phiếu của tôi» → biểu quyết → kết quả → Kết thúc → Công bố; hiệu lực «Cho phép xem»; đơn vị / nhóm. **Sheet này là chủ màn kết quả** — sheet PLP chỉ kiểm phần khác do phiên.

### 4.1 Business rule

| BR | Nội dung | Nguồn |
|---|---|---|
| PLB-BR01 | Người điều hành (hoặc quyền Điều hành tất cả) chạy phiếu Hoạt động → Đang biểu quyết | QLPLYK_229–237 · TDHPBQ_4 |
| PLB-BR02 | Người biểu quyết thấy phiếu ở «Phiếu của tôi», gửi được khi Đang biểu quyết, sửa được trước khi Kết thúc | PLYKCT_1–60 |
| PLB-BR03 | Kết thúc thủ công hoặc tự động khi hết thời gian / tới thời điểm | QLPLYK_241–248 |
| PLB-BR04 | Chỉ Công bố sau Kết thúc; sau Công bố người biểu quyết xem được kết quả | QLPLYK_249–256 · D-12 |
| PLB-BR05 | «Cho phép xem thông tin biểu quyết» quyết định ai xem được lựa chọn từng người | QLPLYK_49–50, 108 · PBQCHPH_16 · Q-HKG-186 |

**Máy trạng thái phiếu** (độc lập):

```
Bản nháp ──Hoàn thành──► Hoạt động ──Chạy phiếu──► Đang biểu quyết ──Kết thúc / hết giờ──► Kết thúc ──Công bố──► Đã công bố
   │ @q89                   │ @b1                      │ @b50 · @b53 · @b54                 │ @b58
   └─ không chạy @b5        └─ Lưu nháp lại? @q92      ├─ Xóa bị chặn @q111               └─ không chạy lại @b56
                                                       └─ Công bố khi đang chạy: @b61 (độc lập) · @p42 (panel)
```

### 4.2 Cây

```
{{TREE_PLB}}
└─ [ET]  Charter ET-W5-PLB · 2–3 người biểu quyết song song, kết thúc / hết giờ đúng lúc đang gửi, đổi công tắc Cho phép xem khi đã có phiếu gửi · 45 phút
```

### 4.3 Ma trận phủ theo kỹ thuật

<!-- TECH_PLB -->
{{TECH_PLB}}
<!-- /TECH -->

### 4.4 Bảng happy path

| UC | Đầu vào hợp lệ điển hình | Biến thể hợp lệ | Vai trò |
|---|---|---|---|
| Chạy phiếu | admin_A chạy @b1 | chu_tri chạy ở «Phiếu của tôi» @b3 | admin_A · chu_tri |
| Phiếu của tôi | thanh_vien thấy phiếu @b10 | vai trò @b11 · lọc @b14 | thanh_vien · chu_tri |
| Biểu quyết | Đồng ý → Gửi @b24 | Chọn 1 @b26 · Chọn nhiều @b27 | thanh_vien |
| Sửa phiếu đã gửi | đổi lựa chọn @b35 | — | thanh_vien |
| Kết quả | 1/1 — 100% @b40 | 3 thành phần @b41 · biểu đồ @b44 · chi tiết @b46 | admin_A |
| Kết thúc | thủ công @b50 | chu_tri @b51 · hết giờ @b53 · tới thời điểm @b54 | admin_A · chu_tri |
| Công bố | @b58 | thanh_vien xem kết quả @b59 · chu_tri công bố @b60 | admin_A · chu_tri |

### 4.5 Ma trận control

| Control | Mặc định | Hợp lệ | Không hợp lệ / chặn | Biên |
|---|---|---|---|---|
| Nút Chạy phiếu | Hoạt động @b1 | @b1, @b3 | Bản nháp @b5 · không điều hành @b4 | bấm 2 lần @b9 · hết thời điểm trước khi chạy @b6 |
| Radio / checkbox phương án | chưa chọn @b22 | @b24–@b27 | Chọn nhiều không chọn @b28 · bỏ trống vấn đề @b29 | — |
| Gửi phiếu | — | @b24 | Hoạt động @b31 · hết giờ @b32 · vừa Kết thúc @b33 · ngoài danh sách @b34 | gửi song song @b75 |
| Kết thúc / Công bố | — | @b50 · @b58 | người biểu quyết @b52, @b62 · Công bố khi đang chạy @b61 | 0 người gửi @b57 · 2 tab @b76 |

---

## 5. Sheet «Phiếu trong phiên» — prefix `HKG_PLP_` — **{{N_PLP}} TC**

Tab «Phiếu lấy ý kiến» trong form phiên, ngăn kéo «Chọn từ danh sách phiếu», tạo phiếu với «Tự động đồng bộ từ Phiên họp», panel Quản trị tab Phiếu biểu quyết, màn chờ / phòng họp, vòng đời phiên × phiếu. **Sheet này là chủ luật xác nhận tham gia (D-04).**

### 5.1 Business rule

| BR | Nội dung | Nguồn |
|---|---|---|
| PLP-BR01 | Gán phiếu có sẵn hoặc tạo phiếu mới cho phiên / từng nội dung; Lưu phiên mới ghi | PBQCHPH_2, 11, 54, 118 |
| PLP-BR02 | Đồng bộ từ phiên: thành phần phiên vào phiếu, không xóa được, tự cập nhật | PBQCHPH_39 · QLPLYK_74 · Q-HKG-178 |
| PLP-BR03 | Phiếu gắn phiên chỉ chạy từ phiên (panel Quản trị), không chạy ở `/admin/surveys` | QLPLYK_230 |
| PLP-BR04 | Khởi chạy / biểu quyết / Xem kết quả phải xác nhận tham gia hoặc đồng ý ủy quyền | **D-04 mục 3** · QLPLYK_240 · PLYKCT_57 · TDHPBQ_7, 10 |
| PLP-BR05 | Xóa phiếu khỏi phiên / xóa phiên → phiếu thành «Độc lập» | PBQCHPH_107, 214, 215 |
| PLP-BR06 | Sao chép phiên không chép phiếu | D-20 (case gốc HKG_TSP_149) |

**Bảng quyết định — xác nhận tham gia × thao tác (D-04):**

| Vai trò | Xác nhận tham gia | Thao tác | Kỳ vọng | Lá |
|---|---|---|---|---|
| chu_tri | chưa | Chạy phiếu | bị chặn (Observed: không có nút; spec báo cảnh báo — Q-HKG-184) | @p35 |
| chu_tri | rồi | Chạy phiếu | Đang biểu quyết | @p36 |
| thu_ky | rồi | Chạy phiếu | được | @p38 |
| người nhận ủy quyền | đã đồng ý | Chạy / biểu quyết | được — ghi cho ai? | @p39 · @p50 |
| thanh_vien | chưa | Biểu quyết (màn chờ) | bị chặn | @p46 |
| thanh_vien | chưa | Biểu quyết qua «Phiếu của tôi» | bị chặn như màn chờ | @p48 |
| thanh_vien | rồi | Biểu quyết | gửi được | @p47 |
| thanh_vien | báo vắng | Biểu quyết | bị chặn | @p49 |
| thanh_vien | chưa | Xem kết quả | bị chặn | @p53 |
| thanh_vien | chưa | gọi API run | 4xx | @p59 |

**Spec mismatch / rủi ro:** ẩn nút ≠ cảnh báo (Q-HKG-184) · Người điều hành ≠ Người theo dõi (Q-HKG-178) · Hỗ trợ vào danh sách biểu quyết · Công bố hiện khi đang chạy · phiếu chưa về «Độc lập» sau khi xóa phiên (chưa xác nhận).

### 5.2 Cây

```
{{TREE_PLP}}
└─ [ET]  Charter ET-W5-PLP · đổi thành phần phiên khi phiếu đang chạy, xác nhận / hủy xác nhận tham gia giữa chừng, mở song song panel chu_tri và màn chờ thanh_vien · 45 phút
```

### 5.3 Ma trận phủ theo kỹ thuật

<!-- TECH_PLP -->
{{TECH_PLP}}
<!-- /TECH -->

### 5.4 Bảng happy path

| UC | Đầu vào hợp lệ điển hình | Biến thể hợp lệ | Vai trò | Trạng thái phiên |
|---|---|---|---|---|
| Chọn từ danh sách | 1 phiếu độc lập @p8 | 2 phiếu @p10 · cho ND1 @p14 | admin_A | Công bố |
| Tạo phiếu trong phiên | đồng bộ Bật @p16 | Lưu nháp @p22 · ND1 @p23 | admin_A | Công bố |
| Sửa / xóa khỏi phiên | sửa Hoạt động @p26 · xóa khỏi phiên @p30 | ND1 @p32 | admin_A | Công bố |
| Panel Quản trị | xác nhận → Chạy phiếu @p36 | thu_ky @p38 · Đóng / Công bố / Xem kết quả @p41 | chu_tri · thu_ky | Công bố |
| Màn chờ | xác nhận → biểu quyết @p47 | phòng họp @p51 · sửa phiếu đã gửi @p52 · xem kết quả @p54 | thanh_vien | Công bố · Đang diễn ra (L-02) |
| Vòng đời phiên | xóa phiên → «Độc lập» @p55 | — | admin_A | Công bố |

### 5.5 Thứ tự chạy nhóm PLP_UI (Jordan W5 #82 · R-69 · QA chọn 2026-10-08)

Case chỉ đọc UI dùng chung một phiên Công bố, không mỗi case tự dựng: **HKG_PLP_34** dựng phiên chung `QA-AUTOTEST PLP_34 <RUN_ID> Phiên` (ND1, phiếu P1 của phiên, phiếu ND1) → **HKG_PLP_01, 02, 15, 17, 18, 25, 44** dùng lại, không Lưu thay đổi vào phiên → **HKG_PLP_45** chạy cuối và dọn. Nhóm bị bỏ dở → chạy câu dọn của HKG_PLP_45 ngay. HKG_PLP_34 chưa chạy / dựng hỏng → các case còn lại Blocked.

---

## 6. Ranh giới giữa các sheet

| Nội dung | Kiểm ở | Sheet khác |
|---|---|---|
| Loại biểu quyết, vấn đề, phương án | MP UC-04 | PLQ chỉ @q85–@q87 · PLP không kiểm |
| Trường form phiếu (tiêu đề, thời gian, thành phần, tệp) | PLQ UC-04…08 | PLP chỉ smoke @p25 |
| Màn kết quả, Xem chi tiết | PLB UC-05 | PLP chỉ @p41, @p54 |
| Chạy / Kết thúc / Công bố phiếu độc lập | PLB | phiếu gắn phiên: PLP UC-05 |
| Luật xác nhận tham gia (D-04) | PLP UC-05, 06 | — |
| Popup tệp đính kèm (trình xem, tải) | PLQ @q81–@q83 | đã phủ ở TLT / TLP wave 4 |

## 7. Ngoài phạm vi / đã có

| Nội dung | Ở đâu |
|---|---|
| Tab Phiếu ở panel Quản trị (giữ chỗ) | HKG_QTP_92 (wave 4) — wave 5 thay bằng PLP UC-05 |
| Sao chép phiên không chép phiếu | HKG_TSP_149 · D-20 |
| Ủy quyền kèm phiếu | HKG_UQ_75 (wave 3) — PLP @p50 dùng làm case gốc |
| Phiếu trên mobile | D-07 — đợt APK riêng |
| Comment / chỉnh sửa PDF trong tệp đính kèm (QLPLYK_88, 146, #4350) | ngoài phạm vi |
| Thông báo (chuông / email) khi chạy / công bố phiếu | spec không nêu — đưa vào charter ET-W5-PLB |
| Nhiều người biểu quyết cùng lúc ở quy mô lớn | lane perf — cần đồng ý riêng |

---

## 8. Đề xuất BỎ / GỘP — QA quyết (đã áp sẵn vào cây; QA không đồng ý mục nào thì báo để thêm lại lá)

| # | Đề xuất | Lý do |
|---|---|---|
| MP-1 | Gộp form Sao chép / Sửa lặp nguyên văn phần Thêm mới (MPLYK_31–49, 52–66) — Sửa giữ @m54–@m62, Sao chép giữ @m63–@m68 | cùng một form, chỉ khác giá trị điền sẵn |
| MP-2 | Quyền Sao chép mẫu (#4048) gộp vào lá quyền @m4 | spec không tách quyền Sao chép riêng cho mẫu |
| MP-3 | Phân trang mẫu phiếu chuyển vào charter | đã kiểm phân trang chung ở wave 2 |
| PL-1 | Gộp form Sao chép / Sửa / form trong phiên lặp lại (QLPLYK_103–210, PBQCHPH_14–106, 121–213) | ~280 hàng lặp; giữ phần khác nhau |
| PL-2 | Nội dung phiếu (vấn đề, phương án) chỉ kiểm ở MP | cùng thành phần (R-13) |
| PL-3 | Tìm kiếm nâng cao gom còn 1–2 lá mỗi trường; bỏ «nhãn dán» bộ lọc | UI cũ; iMeeting chưa thấy nhãn |
| PL-4 | PLYKCT_7–45 (tìm / lọc ở «Phiếu của tôi») gom còn 4 lá @b13–@b16 | lặp tìm / lọc ở `/admin/surveys` |
| PL-5 | Màn kết quả / chi tiết lặp ở 3 sheet spec → chỉ kiểm ở PLB | cùng modal |
| PL-6 | Trình xem tệp còn 3 lá @q81–@q83 | đã phủ ở TLP wave 4 |
| PL-7 | Bỏ comment PDF (QLPLYK_88, 146, #4350) | ngoài phạm vi |
| PL-8 | Không sinh lá 255 ký tự và lá độ dài từ khóa | 256 là mốc spec; Q-HKG-77 đã hỏi chung |

---

## 9. Tổng

{{TONG}}

## 10. ⚠ CHỖ HỞ — câu hỏi mới (nối tiếp Q-HKG-166)

**Q-HKG-167…186** — Q-HKG-174 (nhãn trạng thái) **đóng ngay khi duyệt → D-28**, không vào `pending/`; còn **19 câu** dưới đây, cộng **Q-HKG-187** mở từ Jordan W5 #96 = 20 câu. Đã ghi vào `pending/README.md` 2026-10-08 sau khi QA chốt Jordan W5.

| Q | Câu hỏi | Ảnh hưởng | Hỏi ai |
|---|---|---|---|
{{QUESTIONS}}

**Dùng lại câu đã mở** (thêm ID wave 5 vào «Điền vào» của câu đó, không tạo mã mới — R-29):

| Q | Case wave 5 |
|---|---|
{{REUSED}}

**Chặn diện rộng cần biết trước khi chạy:**
- **§13 câu 2 (D-04 mục 1)** — nếu giữ `BLOCKED` mặc định cho chạy phiếu trong phiên thì gần hết PLP UC-05, UC-06 không chạy.
- **L-02 (#7982)** — phòng họp Đang diễn ra không dựng được: @p51, @p58 `BLOCKED`.
- **Q-HKG-167** — không có tài khoản chia quyền lẻ: @m4–@m6, @q4–@q7, @p33 `BLOCKED`.
- **Q-HKG-181** — không có trưởng đơn vị / nhóm: PLB UC-09 `BLOCKED`.

## 11. Thứ tự sinh & dữ liệu

- Sinh **MP → PLQ → PLB → PLP** (PLQ dùng mẫu của MP; PLB dùng phiếu Hoạt động của PLQ; PLP dùng vòng đời của PLB).
- Hằng số và hàm dựng chung tách `tc-data/_w5.js` (theo khuôn `_w4.js`), dữ liệu case `mp.js` · `plq.js` · `plb.js` · `plp.js`; thêm 4 sheet vào `xuat-testcase-excel.js`.
- Case nhiều người (người tạo ↔ người điều hành ↔ người biểu quyết) dùng phiên trình duyệt riêng, mỗi bước ghi rõ đang ở tài khoản nào.
- Case hết giờ / tới thời điểm (@b6, @b53, @b54) đặt mốc ngắn nhất được phép rồi chờ; ghi thời gian chờ vào evidence.

## 12. Charter

| Charter | Sheet | Khám phá | Bằng cách | Để phát hiện | Không đụng | Timebox |
|---|---|---|---|---|---|---|
| ET-W5-MP | Mẫu phiếu | form mẫu, loại biểu quyết, vấn đề / phương án | đổi loại nhiều lần, nhân bản rồi sửa bản gốc / bản sao, sửa mẫu khi form phiếu đang mở mẫu đó, phân trang | phương án mất / lặp khi đổi loại, bản sao dính bản gốc, form phiếu giữ nội dung cũ | lane security | 30 phút |
| ET-W5-PLQ | Phiếu - Danh sách & form | form phiếu, lưới theo trạng thái | đổi radio thời gian qua lại, chọn mẫu sau khi nhập tay, Lưu nháp ↔ Hoàn thành nhiều vòng, F5 ở `command=Edit`, DevTools Network | dữ liệu mất khi đổi radio, nút sai trạng thái, request lỗi không báo | tệp > 100MB lên server dùng chung | 30 phút |
| ET-W5-PLB | Phiếu - Biểu quyết & kết quả | vòng đời phiếu độc lập | 2–3 người biểu quyết song song, kết thúc / hết giờ đúng lúc đang gửi, đổi công tắc Cho phép xem khi đã có phiếu gửi, theo dõi thông báo chuông | kết quả lệch, phiếu gửi sau Kết thúc vẫn tính, % sai, thiếu thông báo | lane perf | 45 phút |
| ET-W5-PLP | Phiếu trong phiên | tab Phiếu, panel Quản trị, màn chờ | đổi thành phần phiên khi phiếu đang chạy, xác nhận / hủy xác nhận giữa chừng, mở song song panel chu_tri và màn chờ thanh_vien | người ngoài phiên biểu quyết được, phiếu không cập nhật thành phần, panel không làm mới | lane security, fixture `QA-AUTOTEST-FIX-QC*` | 45 phút |

Mỗi charter: dọn phiếu / mẫu / phiên ngay sau session (D-01, D-02); phát hiện mới ghi thành TC đề xuất vào CASE-LIST + LESSONS.

## 13. Cần bạn trả lời trước khi sinh — **QA (Trang) đã trả lời và duyệt sinh 2026-10-08**

> **Quyết định:** (1) tách **4 sheet** · (2) bỏ `BLOCKED` mặc định, chấm theo D-04 mục 3 → **D-27** · (3) nhận nhãn của build → **D-28** (đóng Q-HKG-174) · (4) ẩn nút khi chưa xác nhận tham gia: **ghi nhận, chờ Q-HKG-184** · (5) **giữ `⚠0`** cho @q51–@q54, chờ Q-HKG-175 · (6) toast sai chính tả **chấm FAIL** → **D-29** · (7) **đồng ý toàn bộ §8**.

1. **Tách sheet:** 4 sheet — `HKG_MP_` «Mẫu phiếu» · `HKG_PLQ_` «Phiếu - Danh sách & form» · `HKG_PLB_` «Phiếu - Biểu quyết & kết quả» · `HKG_PLP_` «Phiếu trong phiên» — được không? Không tách thì sheet 19 giữ 257 lá trong một sheet.
2. **D-04 mục 1:** khảo sát thấy build đã chạy được phiếu trong phiên. Bỏ `BLOCKED` mặc định, chấm theo luật chặn D-04 mục 3 (sau khi duyệt mình cập nhật `decisions.md`)?
3. **Nhãn trạng thái:** nhận «Hoạt động» thay «Hoàn thành» của spec và «Đã công bố» là biến thể của «Công bố» (D-10 / D-12) — hay chờ Q-HKG-174?
4. **Ẩn nút khi chưa xác nhận tham gia:** chấm là đạt (đã chặn được), hay ghi nhận và chờ Q-HKG-184 (spec muốn có cảnh báo)?
5. **Giờ / phút biểu quyết:** giữ `⚠0` cho @q51–@q54, hay lấy thông báo UI «1–99999» làm biên?
6. **Toast sai chính tả** («Vui điền…», «Công bố kết của của…»): lá @q42, @b58 chấm FAIL theo QLPLYK_4 / MPLYK_3 (spec yêu cầu đúng chính tả)?
7. Các đề xuất bỏ / gộp ở §8 — đồng ý hết, hay khôi phục mục nào?
8. Có nhánh nào **thừa** / **thiếu**? Priority đã hợp lý chưa?

Gõ `ok` nếu duyệt nguyên trạng (= tách 4 sheet · bỏ BLOCKED mặc định theo D-04 · nhận nhãn của build · ẩn nút ghi nhận chờ Q-HKG-184 · giữ `⚠0` · toast sai chính tả chấm FAIL · đồng ý §8).
