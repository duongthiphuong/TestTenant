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

## 2. Sheet «Mẫu phiếu» — prefix `HKG_MP_` — **89 TC**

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
| Biểu quyết | Đồng ý · Không đồng ý, khóa | không | MP_31 |
| Chọn 1 | 2 ô trống, thêm được | có | MP_32 · trống MP_34 · về 0 MP_39 |
| Chọn nhiều | 2 ô trống, thêm được | có | MP_33 · 20 phương án MP_40 |
| Đổi loại sau khi đã nhập | phương án thay theo loại mới | — | MP_35 |

**Spec mismatch / rủi ro:** quy tắc cắt tiêu đề > 256 mâu thuẫn trong spec (Q-HKG-168) · spec không có giới hạn số vấn đề / phương án (Q-HKG-170) · chữ «Xóa thành công» ≠ «Đã xóa thành công» (Q-HKG-173).

### 2.2 Cây

```
SHEET: Mẫu phiếu          prefix HKG_MP          89 TC + 1 charter
│
├─ UC-01  Quyền truy cập & menu .......................................... 6
│  └─ [AUTHZ]  Vai trò × màn Mẫu phiếu (MPLYK_1–2, 8–9, 29–30, 50–51, 71–72) ... 6
│      ├─ admin_A: menu Quản lý phiếu → «Mẫu phiếu» → `/admin/votings`, tiêu đề «Danh sách mẫu phiếu», có nút Thêm mới · Xóa mẫu phiếu đã chọn và icon Sao chép · Sửa · Xóa trên dòng ... MP_01 P1  ★happy · MPLYK_1 · MPLYK_8 · MPLYK_29 · MPLYK_50 · MPLYK_71 · [Observed KS 2026-10-08]
│      ├─ thanh_vien (Cán bộ): menu Quản lý phiếu không có «Mẫu phiếu»; mở thẳng `/admin/votings` → chuyển `/auth/unauthorized` «Không đủ quyền truy cập», không thấy dòng mẫu nào ... MP_02 P0  MPLYK_2 · [Observed KS 2026-10-08]
│      ├─ chu_tri (Lãnh đạo): menu không có «Mẫu phiếu»; mở `/admin/votings` → «Không đủ quyền truy cập» ... MP_03 P1  MPLYK_2 · [Observed KS 2026-10-08]
│      ├─ Tài khoản có quyền Quản lý mẫu phiếu nhưng không có quyền Tạo → thấy lưới, không có Thêm mới; ghi nhận icon Sao chép (report: Sao chép và Thêm mới đang là 2 quyền riêng) ... MP_04 P2  MPLYK_9 · MPLYK_30 (#4048) · [PENDING Q-HKG-167] chưa có tài khoản chia quyền chi tiết
│      ├─ Tài khoản không có quyền Sửa mẫu phiếu → không có icon Sửa trên dòng ... MP_05 P2  MPLYK_51 · [PENDING Q-HKG-167]
│      └─ Tài khoản không có quyền Xóa mẫu phiếu → không có icon Xóa và nút «Xóa mẫu phiếu đã chọn» ... MP_06 P2  MPLYK_72 · [PENDING Q-HKG-167]
│
├─ UC-02  Danh sách & tìm kiếm ........................................... 11
│  └─ [CL]  Lưới, bộ lọc (MPLYK_3–7) ...................................... 11
│      ├─ Mặc định lưới: cột Tiêu đề · Người tạo · Thời gian tạo · Thời gian sửa · Hành động; bộ lọc «Tìm theo tiêu đề», Người tạo, Thời gian sửa Từ / Đến; nút Làm mới · Thêm mới · Xóa mẫu phiếu đã chọn · Xóa bộ lọc ... MP_07 P2  MPLYK_4 · [Observed KS 2026-10-08] · Spec mismatch: spec ghi «Thời gian chỉnh sửa», không có lọc Người tạo / Thời gian sửa
│      ├─ Tổng thể giao diện màn danh sách: bố cục, font, chính tả; zoom 80% / 200% không vỡ ... MP_08 P3  MPLYK_3
│      ├─ Mẫu vừa tạo: Người tạo = admin_A, Thời gian tạo = lúc Lưu (dd/mm/yyyy hh:mm) — ghi nhận vị trí dòng (thứ tự sắp xếp mặc định) ... MP_09 P2  MPLYK_25 · [PENDING Q-HKG-72]
│      ├─ Tìm tiêu đề đầy đủ `QA-AUTOTEST MP_xx <RUN_ID>` + Enter → chỉ dòng đó ... MP_10 P1  ★happy · MPLYK_5 (#3164)
│      ├─ Tìm chuỗi con «<RUN_ID>» → mọi mẫu có chuỗi này, không có mẫu khác ... MP_11 P2  MPLYK_6 (#3164)
│      ├─ Tìm «không-tồn-tại-QA» → trạng thái trống, không lỗi; ghi chữ thật (spec «Không có dữ liệu nào để hiển thị») ... MP_12 P2  MPLYK_7 · [PENDING Q-HKG-173]
│      ├─ Tìm chữ thường / không dấu với tiêu đề có dấu («mau phieu» ↔ «Mẫu phiếu») — ghi nhận ... MP_13 P3  [EP]  [PENDING Q-HKG-76]
│      ├─ Từ khóa «%», «_», «</td>» → không lỗi, không trả toàn bộ danh sách, chữ hiện dạng text ... MP_14 P2  [EG]  [PENDING Q-HKG-85]
│      ├─ Lọc Người tạo = admin_A → chỉ mẫu admin_A tạo; Xóa bộ lọc → về đủ danh sách ... MP_15 P2  [Observed KS 2026-10-08] (spec không có lọc này)
│      ├─ Lọc Thời gian sửa Từ = Đến = hôm nay → có mẫu vừa sửa; Từ > Đến → ghi nhận chặn hay báo ... MP_16 P2  [BVA]  [Observed KS 2026-10-08]
│      └─ Làm mới khi đang có từ khóa → ghi nhận giữ hay xóa từ khóa; F5 → ghi nhận giữ từ khóa ... MP_17 P3  [PENDING Q-HKG-55]
│
├─ UC-03  Form Thêm mới — giao diện & Tiêu đề, Mô tả ..................... 13
│  ├─ [CL]  Giao diện form (MPLYK_10–11) .................................. 2
│  │   ├─ Bấm Thêm mới → modal «Tạo mới mẫu phiếu biểu quyết»: Tiêu đề * trống, Mô tả trống, «Vấn đề 1» loại «Biểu quyết» với 2 phương án khóa Đồng ý / Không đồng ý; vấn đề có Nhân bản · Xóa; nút Thêm vấn đề · Lưu · Hủy ... MP_18 P2  MPLYK_11 · [Observed KS 2026-10-08]
│  │   └─ Tổng thể form: dấu * ở Tiêu đề, Loại biểu quyết, Nội dung biểu quyết; chính tả; Tab đi lần lượt qua các ô ... MP_19 P3  MPLYK_10
│  ├─ [EP]  Tiêu đề (MPLYK_12–15) ......................................... 6
│  │   ├─ Để trống cả form → Lưu: toast «Vui lòng nhập đầy đủ thông tin», lỗi dưới ô «Tiêu đề của mẫu không được để trống» và «Nội dung biểu quyết không được để trống», không có `POST /api/voting` ... MP_20 P1  MPLYK_12 · MPLYK_18 · [Observed KS 2026-10-08]
│  │   ├─ Tiêu đề chỉ khoảng trắng → Lưu bị chặn như để trống, không tạo mẫu ... MP_21 P1  MPLYK_13 (#3167)
│  │   ├─ Tiêu đề có khoảng trắng đầu / cuối → Lưu → lưới và form Sửa hiện tiêu đề đã cắt khoảng trắng ... MP_22 P2  MPLYK_15 (#3167) · [Observed KS 2026-10-08: lưu được, chưa đọc lại giá trị]
│  │   ├─ Tiêu đề trùng mẫu đã có → toast «Tạo mới mẫu phiếu biểu quyết thất bại. Tiêu đề đã tồn tại. Vui lòng kiểm tra lại!», 403, lưới không thêm dòng ... MP_23 P1  MPLYK_14 (#3168) · [Observed KS 2026-10-08: POST /api/voting 403]
│  │   ├─ Tiêu đề chỉ khác HOA / thường, hoặc trùng sau khi cắt khoảng trắng → ghi nhận chặn hay cho lưu ... MP_24 P2  [PENDING Q-HKG-169]
│  │   └─ Tiêu đề có dấu và ký tự đặc biệt «Mẫu #1 — (Đợt 2) & ‘ý kiến’» → lưu, hiện đúng nguyên văn ... MP_25 P2  mục 2 checklist
│  ├─ [BVA]  Độ dài Tiêu đề (maxlength 256) ............................... 3
│  │   ├─ Tiêu đề đúng 256 ký tự → lưu, lưới và form Sửa hiện đủ 256 ...... MP_26 P1  MPLYK_16 · [Observed KS 2026-10-08: maxlength=256]
│  │   ├─ Gõ ký tự thứ 257 → ô không nhận thêm, giữ 256 ................... MP_27 P2  MPLYK_37 · [PENDING Q-HKG-168]
│  │   └─ Dán 300 ký tự (có khoảng trắng giữa từ) → ghi nhận cắt đúng 256 hay lùi về «từ gần ký tự 256 nhất» (MPLYK_16 ≠ MPLYK_37) ... MP_28 P2  MPLYK_16 (#3318) · [PENDING Q-HKG-168]
│  └─ [EG]  Mô tả ......................................................... 2
│      ├─ Mô tả để trống → Lưu được (không bắt buộc) ...................... MP_29 P2  MPLYK_25
│      └─ Mô tả 5.000 ký tự có xuống dòng → ghi nhận giới hạn / cắt, không lỗi 5xx (5.000 là mẫu — ⚠0) ... MP_30 P3  [PENDING Q-HKG-170]
│
├─ UC-04  Nội dung phiếu — vấn đề, loại biểu quyết, phương án ............ 16
│  ├─ [DT]  Loại biểu quyết × phương án (MPLYK_19–21) ..................... 7
│  │   ├─ Loại «Biểu quyết» (mặc định): 2 phương án Đồng ý / Không đồng ý bị khóa, không sửa / xóa / thêm phương án ... MP_31 P1  MPLYK_19 · [Observed KS 2026-10-08]
│  │   ├─ Đổi sang «Chọn 1 phương án» → 2 ô phương án trống + nút Thêm phương án; điền 2 phương án → Lưu được ... MP_32 P1  MPLYK_20 · [Observed KS 2026-10-08]
│  │   ├─ Đổi sang «Chọn nhiều phương án» → 2 ô trống + Thêm phương án; điền 3 phương án → Lưu được ... MP_33 P1  MPLYK_21 · [Observed KS 2026-10-08]
│  │   ├─ Chọn 1 / Chọn nhiều để trống ô phương án → Lưu: lỗi «Nội dung phương án không được bỏ trống» ở đúng ô ... MP_34 P1  MPLYK_20 · MPLYK_21 · [Observed KS 2026-10-08]
│  │   ├─ Chọn 1 đã điền 2 phương án → đổi về «Biểu quyết» → phương án thay bằng Đồng ý / Không đồng ý; đổi lại Chọn 1 → ghi nhận phương án cũ còn không ... MP_35 P2  [EG]  [Observed KS 2026-10-08: đổi Chọn 1 → Chọn nhiều]
│  │   ├─ Phương án chỉ khoảng trắng → chặn như ô trống ................... MP_36 P2  [EP]  MPLYK_20
│  │   └─ Hai phương án trùng chữ trong cùng vấn đề → ghi nhận chặn hay cho lưu ... MP_37 P3  [EG]  [PENDING Q-HKG-170]
│  ├─ [CL]  Phương án — thêm / xóa (MPLYK_41–42) .......................... 3
│  │   ├─ Thêm phương án → ô mới ở cuối; xóa phương án giữa (3 phương án) → còn 2, giữ thứ tự ... MP_38 P2  MPLYK_41 · MPLYK_42
│  │   ├─ Chọn 1: xóa dần đến 1 rồi 0 phương án → ghi nhận icon xóa còn không và Lưu báo gì ... MP_39 P2  [BVA]  [PENDING Q-HKG-170]
│  │   └─ 20 phương án trong một vấn đề → không vỡ bố cục, Lưu rồi mở Sửa hiện đủ (20 là mẫu, không phải ngưỡng) ... MP_40 P3  [BVA]  [PENDING Q-HKG-170]
│  └─ [CL]  Vấn đề — thêm / nhân bản / xóa (MPLYK_17, 22–24) .............. 6
│      ├─ Thêm vấn đề → «Vấn đề 2» loại mặc định Biểu quyết ............... MP_41 P2  MPLYK_22 · [Observed KS 2026-10-08]
│      ├─ Nhân bản vấn đề Chọn nhiều có 3 phương án → vấn đề mới cùng nội dung, loại, phương án, đánh số kế tiếp ... MP_42 P2  MPLYK_24 · [Observed KS 2026-10-08]
│      ├─ Xóa vấn đề giữa (3 vấn đề) → còn 2, đánh số lại Vấn đề 1, 2 ..... MP_43 P2  MPLYK_23
│      ├─ Xóa đến vấn đề cuối cùng → ghi nhận còn nút xóa không; nếu xóa được thì Lưu phải báo «Nội dung mẫu không được bỏ trống» ... MP_44 P2  MPLYK_17 · [PENDING Q-HKG-171]
│      ├─ Vấn đề 2 để trống Nội dung biểu quyết → Lưu: lỗi ở đúng vấn đề 2, vấn đề 1 không báo ... MP_45 P2  MPLYK_18 · [Observed KS 2026-10-08: Lưu bị chặn vì vấn đề 2 trống]
│      └─ 30 vấn đề → không vỡ, Lưu rồi mở Sửa hiện đủ 30 (30 là mẫu) ..... MP_46 P3  [BVA]  [PENDING Q-HKG-170]
│
├─ UC-05  Lưu / Hủy thêm mới ............................................. 7
│  └─ [ST]  Lưu (MPLYK_25–28) ............................................. 7
│      ├─ Tiêu đề + 2 vấn đề (Biểu quyết; Chọn 1 có 2 phương án), Mô tả trống → Lưu: toast «Tạo mới mẫu phiếu biểu quyết thành công.», modal đóng, dòng mới ở lưới; mở Sửa thấy đúng nội dung ... MP_47 P0  ★happy · MPLYK_25 · [Observed KS 2026-10-08]
│      ├─ Đủ Tiêu đề + Mô tả + 3 vấn đề 3 loại → Lưu thành công, mở Sửa thấy Mô tả và đủ 3 vấn đề ... MP_48 P1  MPLYK_26
│      ├─ Tạo 3 mẫu liên tiếp (mở Thêm mới ngay sau khi lưu) → cả 3 lưu được, form mới không giữ dữ liệu cũ ... MP_49 P1  [EG]  MPLYK_25 (#3322 «thêm liên tục bị báo lỗi»)
│      ├─ Bấm Lưu 2 lần thật nhanh → chỉ 1 mẫu được tạo ................... MP_50 P2  [EG]  mục 7 checklist
│      ├─ Nhập dở → Hủy → modal đóng, không thêm mẫu ...................... MP_51 P2  MPLYK_27
│      ├─ Nhập dở → X → không thêm mẫu; ghi nhận có hỏi xác nhận bỏ thay đổi không ... MP_52 P2  MPLYK_28 · [PENDING Q-HKG-68]
│      └─ Nhập dở → Esc / bấm ra ngoài modal → ghi nhận đóng hay giữ, có mất dữ liệu không ... MP_53 P3  [PENDING Q-HKG-68]
│
├─ UC-06  Sửa mẫu phiếu .................................................. 9
│  └─ [CL]  Form Cập nhật (MPLYK_50–70) ................................... 9
│      ├─ Bấm Sửa → modal «Cập nhật mẫu phiếu biểu quyết» điền sẵn Tiêu đề, Mô tả, đủ vấn đề / loại / phương án như lúc lưu ... MP_54 P1  MPLYK_53
│      ├─ Sửa tiêu đề + thêm vấn đề Chọn nhiều → Lưu: toast thành công (ghi chữ thật; spec «Cập nhật mẫu phiếu thành công»), lưới đổi tiêu đề, Thời gian sửa cập nhật ... MP_55 P1  ★happy · MPLYK_68 · [PENDING Q-HKG-173]
│      ├─ Không đổi gì → Lưu → thành công, dữ liệu giữ nguyên; ghi nhận Thời gian sửa có đổi ... MP_56 P2  MPLYK_67
│      ├─ Xóa trống Tiêu đề (hoặc chỉ khoảng trắng) → Lưu bị chặn với lỗi bắt buộc ... MP_57 P2  MPLYK_54 · MPLYK_55
│      ├─ Đổi tiêu đề trùng mẫu khác → báo tiêu đề đã tồn tại, không lưu ... MP_58 P1  MPLYK_56 (#3168)
│      ├─ Giữ nguyên tiêu đề của chính nó, chỉ sửa Mô tả → Lưu được, không bị báo trùng với chính nó ... MP_59 P1  [EG]  [PENDING Q-HKG-169]
│      ├─ Đổi vấn đề Chọn nhiều → Biểu quyết và xóa 1 vấn đề → Lưu, mở lại đúng ... MP_60 P2  MPLYK_61–66
│      ├─ Sửa rồi Hủy / X → lưới và nội dung mẫu như cũ ................... MP_61 P2  MPLYK_69 · MPLYK_70
│      └─ Sửa mẫu đã dùng để tạo phiếu → phiếu tạo trước đó không đổi nội dung ... MP_62 P2  [EG]  [PENDING Q-HKG-172]
│
├─ UC-07  Sao chép mẫu phiếu ............................................. 6
│  └─ [CL]  Sao chép (MPLYK_31–49) ........................................ 6
│      ├─ Bấm Sao chép → form tạo mới: Tiêu đề trống, Mô tả và nội dung giữ như bản gốc ... MP_63 P1  MPLYK_46 · [Observed KS 2026-10-08]
│      ├─ Nhập tiêu đề mới, giữ nội dung → Lưu → mẫu mới ở lưới, bản gốc không đổi ... MP_64 P1  ★happy · MPLYK_46
│      ├─ Sao chép, thêm vấn đề → Lưu → bản mới có thay đổi, bản gốc giữ nguyên ... MP_65 P2  MPLYK_47
│      ├─ Sao chép rồi nhập lại đúng tiêu đề bản gốc → báo tiêu đề đã tồn tại ... MP_66 P2  MPLYK_35 (#3168)
│      ├─ Sao chép → Lưu ngay khi Tiêu đề trống → báo bắt buộc ............ MP_67 P2  MPLYK_33
│      └─ Sao chép → Hủy / X → không thêm mẫu ............................. MP_68 P2  MPLYK_48 · MPLYK_49
│
├─ UC-08  Xóa mẫu phiếu .................................................. 9
│  ├─ [CL]  Xóa một mẫu (MPLYK_73–80) ..................................... 3
│  │   ├─ Icon Xóa trên dòng → popconfirm «Xóa mẫu phiếu — Bạn có chắc chắn muốn xóa <tên>?» (Hủy / Xóa), tên đúng dòng đã bấm ... MP_69 P2  MPLYK_74 · [Observed KS 2026-10-08]
│  │   ├─ Popconfirm → Xóa → toast, dòng biến mất; tìm lại tiêu đề → 0 dòng; F5 vẫn không có ... MP_70 P1  ★happy · MPLYK_77 · toast UI «Xóa thành công» ≠ spec «Đã xóa thành công» (#3975 từng hiện tiếng Anh) · [PENDING Q-HKG-173]
│  │   └─ Popconfirm → Hủy → không xóa, dòng còn .......................... MP_71 P2  MPLYK_80
│  ├─ [CL]  Xóa nhiều (MPLYK_75–76, 78–79) ................................ 4
│  │   ├─ Tick 2 mẫu → «Xóa mẫu phiếu đã chọn» → xác nhận → cả 2 mất, mẫu không tick còn ... MP_72 P1  MPLYK_76
│  │   ├─ Tick 1 mẫu → «Xóa mẫu phiếu đã chọn» → xóa đúng mẫu đó .......... MP_73 P2  MPLYK_75
│  │   ├─ Tick 2 mẫu → «Xóa mẫu phiếu đã chọn» → Hủy → còn đủ ............. MP_74 P2  MPLYK_78 · MPLYK_79
│  │   └─ Không tick dòng nào → «Xóa mẫu phiếu đã chọn» mờ hoặc báo — ghi nhận ... MP_75 P3  [EG]  mục 15 checklist
│  └─ [EG]  Xóa khi mẫu đang được dùng / đồng thời ........................ 2
│      ├─ Xóa mẫu đã dùng để tạo phiếu → ghi nhận chặn hay xóa được; phiếu đã tạo còn nguyên nội dung ... MP_76 P2  [PENDING Q-HKG-172]
│      └─ Tab A xóa mẫu; tab B đang mở Sửa mẫu đó → Lưu → báo lỗi rõ ràng, không tạo lại mẫu ... MP_77 P3  [PENDING Q-HKG-81]
│
├─ UC-09  Mẫu phiếu ở form Phiếu (liên sheet) ............................ 3
│  └─ [CL]  Dropdown «Mẫu phiếu» của form phiếu ........................... 3
│      ├─ Mẫu vừa tạo có trong dropdown «Mẫu phiếu» ở form Tạo mới phiếu; chọn → nội dung phiếu = nội dung mẫu (kiểm chi tiết ở sheet «Phiếu - Danh sách & form») ... MP_78 P1  QLPLYK_51 · [Observed KS 2026-10-08: dropdown có mẫu]
│      ├─ Mẫu đã xóa không còn trong dropdown «Mẫu phiếu» ................. MP_79 P2  QLPLYK_52
│      └─ Đổi tiêu đề mẫu → dropdown hiện tiêu đề mới ..................... MP_80 P3  QLPLYK_51
│
├─ UC-10  An toàn thông tin .............................................. 5
│  └─ [EG]  Nội dung độc hại, API trái quyền .............................. 5
│      ├─ Tiêu đề `<img src=x onerror=alert(1)>` → lưu, hiện dạng text ở lưới, popconfirm xóa và dropdown Mẫu phiếu; không chạy script ... MP_81 P1  mục 19 checklist
│      ├─ Nội dung biểu quyết / phương án `<script>alert(1)</script>` → hiện dạng text khi mở Sửa và khi phiếu tạo từ mẫu được biểu quyết ... MP_82 P1  mục 19 checklist
│      ├─ thanh_vien gọi `POST /api/voting` bằng phiên đăng nhập của mình → 401/403, không tạo mẫu ... MP_83 P0  [security]
│      ├─ thanh_vien gọi `DELETE /api/voting/<id mẫu của admin_A>` → 401/403, mẫu còn ... MP_84 P0  [security]
│      └─ Tiêu đề có emoji «Mẫu 📊» → ghi nhận lưu / hiện .................. MP_85 P3  [PENDING Q-HKG-85]
│
├─ UC-11  Bổ sung sau review Jordan W5 (R-64 — nối cuối, không đánh lại ID) ... 4
│  └─ [EG]  TC phát sinh do QA chọn 2026-10-08 ............................ 4
│      ├─ Chưa đăng nhập mở thẳng `/admin/votings` → về `/auth/login`, không thấy lưới, không có response 200 chứa danh sách mẫu ... MP_86 P0  R-14 · [Jordan W5 #17]
│      ├─ thanh_vien phát lại request Sửa mẫu (ID mẫu A) bằng phiên của mình → 4xx (kỳ vọng 403), mẫu A giữ tiêu đề ... MP_87 P1  [security] · [Jordan W5 #18]
│      ├─ thanh_vien phát lại request đọc danh sách / chi tiết mẫu → 4xx, không trả dữ liệu mẫu ... MP_88 P2  [security] · [Jordan W5 #19]
│      └─ Nhân bản vấn đề loại «Biểu quyết» → vấn đề mới vẫn khóa Đồng ý / Không đồng ý, không có «Thêm phương án» ... MP_89 P2  [DT]  MPLYK_24 · MPLYK_19 · [Jordan W5 #20]
│
└─ [ET]  Charter ET-W5-MP · đổi loại vấn đề nhiều lần, nhân bản rồi sửa bản gốc / bản sao, sửa mẫu khi đang mở form phiếu dùng mẫu đó · 30 phút
```

### 2.3 Ma trận phủ theo kỹ thuật

<!-- TECH_MP -->
| UC | EP | BVA | DT | ST | EG | CL | AUTHZ | ET |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| UC-01 Quyền truy cập & menu | – | – | – | – | – | – | 6 | 1 (cả sheet) |
| UC-02 Danh sách & tìm kiếm | 1 | 1 | – | – | 1 | 8 | – | – |
| UC-03 Form Thêm mới — giao diện & Tiêu đề, Mô tả | 6 | 3 | – | – | 2 | 2 | – | – |
| UC-04 Nội dung phiếu — vấn đề, loại biểu quyết, phương án | 1 | 3 | 4 | – | 2 | 6 | – | – |
| UC-05 Lưu / Hủy thêm mới | – | – | – | 5 | 2 | – | – | – |
| UC-06 Sửa mẫu phiếu | – | – | – | – | 2 | 7 | – | – |
| UC-07 Sao chép mẫu phiếu | – | – | – | – | – | 6 | – | – |
| UC-08 Xóa mẫu phiếu | – | – | – | – | 3 | 6 | – | – |
| UC-09 Mẫu phiếu ở form Phiếu (liên sheet) | – | – | – | – | – | 3 | – | – |
| UC-10 An toàn thông tin | – | – | – | – | 5 | – | – | – |
| UC-11 Bổ sung sau review Jordan W5 (R-64 — nối cuối, không đánh lại ID) | – | – | 1 | – | 3 | – | – | – |
<!-- /TECH -->

### 2.4 Bảng happy path

| UC | Đầu vào hợp lệ điển hình | Biến thể hợp lệ | Vai trò |
|---|---|---|---|
| Quyền | admin_A vào màn MP_01 | — | admin_A MP_01 · chặn thanh_vien MP_02, chu_tri MP_03 |
| Danh sách | tìm tiêu đề đầy đủ MP_10 | chuỗi con MP_11 · lọc Người tạo MP_15 · Thời gian sửa MP_16 | admin_A |
| Tạo mẫu | Tiêu đề + 2 vấn đề MP_47 | đủ 3 loại + Mô tả MP_48 · 3 mẫu liên tiếp MP_49 · 256 ký tự MP_26 · ký tự đặc biệt MP_25 | admin_A |
| Sửa | sửa tiêu đề + thêm vấn đề MP_55 | giữ tiêu đề chính nó MP_59 · đổi loại MP_60 | admin_A |
| Sao chép | tiêu đề mới MP_64 | thêm vấn đề MP_65 | admin_A |
| Xóa | xóa 1 dòng MP_70 | xóa nhiều MP_72 · tick 1 MP_73 | admin_A |
| Dùng ở form phiếu | chọn mẫu MP_78 | — | admin_A |

### 2.5 Ma trận control

| Control | Mặc định | Hợp lệ điển hình | Biến thể hợp lệ | Không hợp lệ | Biên |
|---|---|---|---|---|---|
| Tiêu đề (textbox) | trống MP_18 | `QA-AUTOTEST MP_xx <RUN_ID>` MP_47 | ký tự đặc biệt MP_25 · trim MP_22 | trống MP_20 · khoảng trắng MP_21 · trùng MP_23 · HOA-thường MP_24 · HTML MP_81 · emoji MP_85 | 256 MP_26 · 257 MP_27 · dán 300 MP_28 |
| Mô tả (textarea) | trống | trống MP_29 | — | — | 5.000 ký tự MP_30 (⚠ ghi nhận) |
| Loại biểu quyết (dropdown) | Biểu quyết MP_31 | Chọn 1 MP_32 · Chọn nhiều MP_33 | đổi loại MP_35 | — | — |
| Phương án (textbox lặp) | 2 ô MP_32 | điền 2–3 MP_33 | thêm / xóa MP_38 | trống MP_34 · khoảng trắng MP_36 · trùng MP_37 · `<script>` MP_82 | về 0 MP_39 · 20 MP_40 |
| Vấn đề (khối lặp) | Vấn đề 1 | 2 vấn đề MP_47 | thêm MP_41 · nhân bản MP_42 · xóa giữa MP_43 | trống nội dung MP_45 | xóa vấn đề cuối MP_44 · 30 MP_46 |
| Ô tìm / bộ lọc | trống | tiêu đề MP_10 | chuỗi con MP_11 · không dấu MP_13 | không có MP_12 · `%` `_` HTML MP_14 · Từ > Đến MP_16 | — |
| Nút Lưu / Hủy / X | — | Lưu MP_47 | — | Lưu 2 lần MP_50 | Hủy MP_51 · X MP_52 · Esc MP_53 |
| Xóa (popconfirm, hàng loạt) | — | MP_70 | MP_72, MP_73 | Hủy MP_71, MP_74 · không tick MP_75 | mẫu đang dùng MP_76 · 2 tab MP_77 |

---

## 3. Sheet «Phiếu - Danh sách & form» — prefix `HKG_PLQ_` — **123 TC**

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
| Bản nháp | ghi nhận (spec: Sửa · Sao chép · Xóa) | PLQ_11 |
| Hoạt động · độc lập | Chạy phiếu · Sao chép · Sửa · Xóa | PLQ_12 |
| Hoạt động · gắn phiên | không có Chạy phiếu | PLQ_13 |
| Đang biểu quyết | Xem kết quả · Sao chép · Sửa · Xóa (Xóa bị chặn) | PLQ_14 · PLQ_111 |
| Kết thúc / Đã công bố | Xem kết quả · Xem · Sao chép · Xóa | PLQ_15 · PLQ_16 |

**Spec mismatch / rủi ro:** người điều hành chỉ thấy Xem (Q-HKG-180) · định dạng tệp spec ≠ popup thật (Q-HKG-177) · toast «Vui điền…» sai chính tả · thời gian 1–99999 chưa rõ đơn vị (Q-HKG-175).

### 3.2 Cây

```
SHEET: Phiếu - Danh sách & form          prefix HKG_PLQ          123 TC + 1 charter
│
├─ UC-01  Quyền truy cập & menu .......................................... 7
│  └─ [AUTHZ]  Vai trò × màn Phiếu lấy ý kiến (QLPLYK_1–3, 45–46, 103–104, 158–159, 220–221) ... 7
│      ├─ admin_A: menu Quản lý phiếu → «Phiếu lấy ý kiến» → `/admin/surveys` «Danh sách phiếu lấy ý kiến», có Thêm mới · Xóa; thấy phiếu do người khác tạo ... PLQ_01 P1  ★happy · QLPLYK_1 · QLPLYK_2 · [Observed KS 2026-10-08]
│      ├─ chu_tri (Lãnh đạo): thấy «Phiếu lấy ý kiến» dạng chỉ đọc — không Thêm mới / Xóa, nút dòng chỉ «Xem»; ghi nhận phạm vi phiếu hiện (của mình điều hành hay tất cả) ... PLQ_02 P1  QLPLYK_1 · QLPLYK_9 · QLPLYK_46 · [Observed KS 2026-10-08] · [PENDING Q-HKG-167]
│      ├─ thanh_vien (Cán bộ): menu Quản lý phiếu chỉ có «Phiếu của tôi»; mở thẳng `/admin/surveys` → bị chặn, không thấy dòng phiếu ... PLQ_03 P0  QLPLYK_3 · [Observed KS 2026-10-08: menu]
│      ├─ Người tạo phiếu không có quyền Xem tất cả → chỉ thấy phiếu mình tạo hoặc được gán điều hành ... PLQ_04 P1  QLPLYK_1 (#5283, #3325) · [PENDING Q-HKG-167]
│      ├─ Không có quyền Tạo phiếu → không có Thêm mới / Sao chép ......... PLQ_05 P2  QLPLYK_46 · QLPLYK_104 · [PENDING Q-HKG-167]
│      ├─ Không có quyền Sửa và không phải người tạo → không có icon Sửa ở mọi trạng thái ... PLQ_06 P1  QLPLYK_159 · PBQCHPH_106 (#5347) · [PENDING Q-HKG-167]
│      └─ Không có quyền Xóa phiếu → không có icon Xóa và nút Xóa ......... PLQ_07 P2  QLPLYK_221 · [PENDING Q-HKG-167]
│
├─ UC-02  Lưới & nút theo trạng thái × vai trò ........................... 11
│  ├─ [CL]  Lưới (QLPLYK_4–5) ............................................. 3
│  │   ├─ Mặc định: cột Tiêu đề · Người tạo · Thời gian tạo · Nơi sử dụng · Trạng thái · Hành động; nút Làm mới · Thêm mới · Xóa; ô «Tìm theo tiêu đề phiếu», bộ lọc Trạng thái, «Tìm kiếm nâng cao» ... PLQ_08 P2  QLPLYK_5 · [Observed KS 2026-10-08] · Spec mismatch: tiêu đề spec «Danh sách phiếu biểu quyết»
│  │   ├─ Cột Nơi sử dụng: phiếu độc lập «Độc lập»; gắn phiên «Phiên họp: <tên>»; gắn nội dung «Phiên họp / Nội dung: …» ... PLQ_09 P1  [Observed KS 2026-10-08]
│  │   └─ Tổng thể giao diện màn danh sách, chính tả ...................... PLQ_10 P3  QLPLYK_4
│  ├─ [DT]  Nút dòng theo trạng thái — admin_A (QLPLYK_7–8) ............... 6
│  │   ├─ Bản nháp: ghi nhận nút (spec người tạo: Sửa · Sao chép · Xóa); không có Chạy phiếu ... PLQ_11 P1  QLPLYK_8 · QLPLYK_232 · [PENDING Q-HKG-180]
│  │   ├─ Hoạt động, độc lập: Chạy phiếu · Sao chép · Sửa · Xóa ........... PLQ_12 P1  QLPLYK_8 · [Observed KS 2026-10-08]
│  │   ├─ Hoạt động, gắn phiên: không có Chạy phiếu ở lưới này ............ PLQ_13 P1  QLPLYK_230
│  │   ├─ Đang biểu quyết: Xem kết quả · Sao chép · Sửa · Xóa; không có Chạy phiếu ... PLQ_14 P1  QLPLYK_8 · QLPLYK_231 · [Observed KS 2026-10-08]
│  │   ├─ Kết thúc: Xem kết quả · Xem · Sao chép · Xóa; không có Sửa ...... PLQ_15 P1  QLPLYK_8 · QLPLYK_216 · [Observed KS 2026-10-08]
│  │   └─ Đã công bố: Xem kết quả · Xem · Sao chép · Xóa; không có Sửa .... PLQ_16 P1  QLPLYK_217 · [Observed KS 2026-10-08] · D-10 · D-28
│  └─ [AUTHZ]  Người điều hành không phải người tạo (QLPLYK_6, 44) ........ 2
│      ├─ chu_tri là người điều hành phiếu Hoạt động độc lập do admin_A tạo → ở lưới `/admin/surveys` của chu_tri: ghi nhận nút (spec: Xem chi tiết · Chạy · Sao chép; Observed: chỉ «Xem») ... PLQ_17 P1  QLPLYK_6 · [Observed KS 2026-10-08] · Spec mismatch · [PENDING Q-HKG-180]
│      └─ Icon Xem → màn chi tiết chỉ đọc, đủ thông tin, không ô nào sửa được; mở được ngay không cần tải lại trang ... PLQ_18 P1  QLPLYK_44 (#5485, #4550)
│
├─ UC-03  Tìm kiếm & lọc ................................................. 16
│  └─ [CL]  Ô tìm, bộ lọc Trạng thái, Tìm kiếm nâng cao (QLPLYK_10–43) .... 16
│      ├─ Tìm tiêu đề đầy đủ + Enter → đúng phiếu; ghi nhận có nhãn «Tiêu đề: …» / «Bỏ chọn tất cả» như spec không ... PLQ_19 P1  ★happy · QLPLYK_10 · Spec UI cũ (nhãn dán)
│      ├─ Tìm chuỗi con «<RUN_ID>» → mọi phiếu chứa chuỗi ................. PLQ_20 P2  QLPLYK_11
│      ├─ Tìm tiêu đề không tồn tại → trạng thái trống, không lỗi; ghi chữ thật (spec «Không có dữ liệu nào để hiển thị») ... PLQ_21 P2  QLPLYK_12 · [PENDING Q-HKG-173]
│      ├─ Xóa từ khóa (X ở ô hoặc ở nhãn) → về danh sách theo các điều kiện còn lại ... PLQ_22 P2  QLPLYK_13 · QLPLYK_14
│      ├─ Từ khóa «%», «_», «</td>» → không lỗi, không trả toàn bộ, hiện dạng text ... PLQ_23 P2  [EG]  [PENDING Q-HKG-85]
│      ├─ Lọc Trạng thái «Đang biểu quyết» → chỉ phiếu đang biểu quyết; chọn thêm «Hoạt động» → hợp hai trạng thái ... PLQ_24 P1  QLPLYK_25 · [Observed KS 2026-10-08: lọc nhiều lựa chọn]
│      ├─ Danh sách lọc Trạng thái có đủ trạng thái phiếu — ghi chữ thật (D-10: Bản nháp · Hoạt động · Đang biểu quyết · Kết thúc · Công bố) ... PLQ_25 P2  D-10 · [Observed KS 2026-10-08: «Đã công bố»] · D-28
│      ├─ Tìm kiếm nâng cao: Người tạo = admin_A → chỉ phiếu admin_A tạo ... PLQ_26 P2  QLPLYK_20
│      ├─ Người tạo gõ tên không có → danh sách báo không có dữ liệu ...... PLQ_27 P3  QLPLYK_21
│      ├─ Nơi sử dụng «Độc lập» / theo tên phiên → đúng phiếu; ghi nhận kiểu control (ô chọn hay ô gõ) ... PLQ_28 P2  QLPLYK_29 · QLPLYK_30
│      ├─ Ngày tạo Từ = Đến = hôm nay → có phiếu vừa tạo; khoảng không có phiếu → trống ... PLQ_29 P2  [BVA]  QLPLYK_34 · QLPLYK_35
│      ├─ Ngày tạo Từ > Đến → ghi nhận chặn hay báo ....................... PLQ_30 P3  [BVA]  mục 6 checklist
│      ├─ Kết hợp Tiêu đề + Trạng thái + Nơi sử dụng + Ngày tạo → giao các điều kiện ... PLQ_31 P2  QLPLYK_39
│      ├─ Xóa bộ lọc → về toàn bộ danh sách được xem ...................... PLQ_32 P2  QLPLYK_17 · QLPLYK_40
│      ├─ F5 / đăng xuất rồi vào lại → giữ bộ lọc và từ khóa .............. PLQ_33 P3  QLPLYK_42 · QLPLYK_43 · [PENDING Q-HKG-55]
│      └─ Đổi số dòng mỗi trang → đúng số dòng, số trang; chuyển trang đúng dữ liệu ... PLQ_34 P3  QLPLYK_41 · [PENDING Q-HKG-72]
│
├─ UC-04  Form tạo phiếu — giao diện, Mẫu phiếu, Tiêu đề ................. 12
│  ├─ [CL]  Giao diện (QLPLYK_47–48) ...................................... 2
│  │   ├─ Thêm mới → form «Tạo mới phiếu biểu quyết»: nhãn «Bản nháp», công tắc «Cho phép xem thông tin biểu quyết» (ghi mặc định), Mẫu phiếu, Tiêu đề *, 2 radio thời gian, khối Thành phần tham gia (công tắc «Tự động đồng bộ từ nơi sử dụng», Người điều hành *, Cá nhân/Đơn vị/Nhóm biểu quyết *), Tệp đính kèm «Chưa có tệp nào.», Nội dung phiếu + «Xóa nội dung phiếu», nút Lưu nháp · Hoàn thành · Hủy ... PLQ_35 P2  QLPLYK_48 · [Observed KS 2026-10-08]
│  │   └─ Tổng thể form: dấu * đúng trường bắt buộc, chính tả ............. PLQ_36 P3  QLPLYK_47
│  ├─ [EP]  Mẫu phiếu (QLPLYK_51–52) ...................................... 5
│  │   ├─ Chọn mẫu `QA-AUTOTEST PLQ_xx <RUN_ID> MAU` → Nội dung phiếu = nội dung mẫu (đủ vấn đề, loại, phương án); sửa được sau khi chọn ... PLQ_37 P1  ★happy · QLPLYK_51
│  │   ├─ Dropdown «Mẫu phiếu» liệt kê cả mẫu và phiếu đã có → ghi nhận cách phân biệt hai loại ... PLQ_38 P2  [Observed KS 2026-10-08: dropdown có cả mẫu và phiếu]
│  │   ├─ Gõ tên mẫu không có → báo không có dữ liệu ...................... PLQ_39 P3  QLPLYK_52
│  │   ├─ Đã nhập nội dung tay rồi chọn mẫu → ghi nhận có hỏi ghi đè không, nội dung tay mất hay giữ ... PLQ_40 P2  [EG]  QLPLYK_51
│  │   └─ «Xóa nội dung phiếu» → nội dung về trạng thái trống — ghi nhận có hộp xác nhận không ... PLQ_41 P3  [Observed KS 2026-10-08]
│  ├─ [EP]  Tiêu đề (QLPLYK_53–56) ........................................ 4
│  │   ├─ Tiêu đề trống / chỉ khoảng trắng → Hoàn thành: lỗi «Tiêu đề không được bỏ trống», toast đúng chính tả (UI đang hiện «Vui điền đầy đủ và chính xác thông tin…», thiếu «lòng») ... PLQ_42 P1  QLPLYK_53 · QLPLYK_54 · QLPLYK_4 (chính tả, D-29) · [Observed KS 2026-10-08]
│  │   ├─ Khoảng trắng đầu / cuối → lưu đã cắt ............................ PLQ_43 P2  QLPLYK_55
│  │   ├─ 256 ký tự → lưu đủ; gõ ký tự 257 → ô giữ 256 .................... PLQ_44 P2  [BVA]  QLPLYK_56 · [Observed KS 2026-10-08: maxlength=256] · [PENDING Q-HKG-168]
│  │   └─ Tiêu đề trùng phiếu khác → ghi nhận chặn hay cho lưu (spec không nêu) ... PLQ_45 P3  [EG]  [PENDING Q-HKG-169]
│  └─ [CL]  Công tắc «Cho phép xem thông tin biểu quyết» (QLPLYK_49–50) ... 1
│      └─ Bật → Hoàn thành → mở Sửa vẫn Bật; Tắt → lưu Tắt (hiệu lực kiểm ở sheet «Phiếu - Biểu quyết & kết quả») ... PLQ_46 P2  QLPLYK_49 · QLPLYK_50
│
├─ UC-05  Thời gian biểu quyết ........................................... 15
│  ├─ [EP]  Hai radio thời gian (QLPLYK_57–59) ............................ 4
│  │   ├─ Chọn «Chọn thời gian biểu quyết», nhập 1 giờ 0 phút → Hoàn thành → mở lại thấy 1 giờ 0 phút ... PLQ_47 P1  ★happy · [Observed KS 2026-10-08]
│  │   ├─ Gõ «a», «-», «1.5» vào ô giờ, phút → ô không nhận ký tự khác số ... PLQ_48 P2  QLPLYK_57
│  │   ├─ Chuyển sang radio «Chọn thời điểm kết thúc» → ô giờ / phút bị khóa; chuyển lại → ô thời điểm bị khóa; chỉ 1 radio được chọn ... PLQ_49 P2  QLPLYK_58 · QLPLYK_59
│  │   └─ Không chọn radio nào → Hoàn thành → ghi nhận chặn hay phiếu không giới hạn thời gian ... PLQ_50 P1  QLPLYK_59 «hoặc để trống» · [PENDING Q-HKG-175]
│  ├─ [BVA]  Giờ / phút (UI báo «nhập số từ 1 đến 99999») — ⚠0 ............ 4
│  │   ├─ 0 giờ 0 phút → Hoàn thành → báo «Thời gian biểu quyết không hợp lệ, vui lòng nhập số từ 1 đến 99999» — ghi nhận, chấm khi Q-HKG-175 chốt ... PLQ_51 P1  [Observed KS 2026-10-08] · [PENDING Q-HKG-175] · ⚠0
│  │   ├─ 0 giờ 1 phút → ghi nhận lưu được không .......................... PLQ_52 P2  [PENDING Q-HKG-175] · ⚠0
│  │   ├─ 99999 giờ → ghi nhận lưu được; 100000 → ghi nhận báo lỗi ........ PLQ_53 P2  [Observed KS 2026-10-08: thông báo 1–99999] · [PENDING Q-HKG-175] · ⚠0
│  │   └─ 0 giờ 60 phút, 0 giờ 75 phút → ghi nhận chặn hay quy đổi ra giờ ... PLQ_54 P2  [PENDING Q-HKG-175] · ⚠0
│  └─ [BVA]  Thời điểm kết thúc (QLPLYK_60–63) ............................ 7
│      ├─ Chọn radio thời điểm mà để trống → lỗi «Thời điểm kết thúc biểu quyết không được để trống» ... PLQ_55 P1  [Observed KS 2026-10-08]
│      ├─ Chọn hôm nay +1 giờ từ lịch → lưu, mở lại đúng «DD/MM/YYYY HH:mm» ... PLQ_56 P1  QLPLYK_62
│      ├─ Lịch không cho chọn ngày quá khứ ................................ PLQ_57 P2  QLPLYK_62
│      ├─ Hôm nay, giờ nhỏ hơn hiện tại → báo «Thời điểm kết thúc không được nhỏ hơn thời điểm hiện tại. Vui lòng kiểm tra lại!» ... PLQ_58 P1  QLPLYK_63
│      ├─ Gõ tay sai định dạng «2026-10-08 10:00» → ô đỏ hoặc bị xóa, không lưu ... PLQ_59 P2  [EP]  QLPLYK_60 (#3333) · [PENDING Q-HKG-176]
│      ├─ Gõ ngày không tồn tại «32/12/2026 10:00», «29/02/2027 10:00» → ô về trống, báo lỗi khi lưu ... PLQ_60 P2  [EP]  QLPLYK_61
│      └─ Hôm nay, giờ = phút hiện tại +1 → ghi nhận lưu được (biên sát hiện tại) ... PLQ_61 P3  [PENDING Q-HKG-176]
│
├─ UC-06  Thành phần tham gia ............................................ 11
│  ├─ [EP]  Người điều hành (QLPLYK_64–67) ................................ 4
│  │   ├─ Để trống → lỗi «Người điều hành không được bỏ trống» ............ PLQ_62 P1  QLPLYK_64 · [Observed KS 2026-10-08]
│  │   ├─ Gõ họ tên chu_tri → danh sách lọc, chọn → hiện thẻ chu_tri ...... PLQ_63 P1  QLPLYK_65 · [Observed KS 2026-10-08]
│  │   ├─ Gõ tên không có → báo không có dữ liệu .......................... PLQ_64 P3  QLPLYK_66
│  │   └─ Chọn 2 người, bỏ 1 bằng X → còn 1, Lưu đúng 1 ................... PLQ_65 P2  QLPLYK_67
│  ├─ [EP]  Cá nhân / Đơn vị / Nhóm biểu quyết (QLPLYK_68–73) ............. 6
│  │   ├─ Để trống → lỗi «Người lấy biểu quyết không được bỏ trống» ....... PLQ_66 P1  QLPLYK_68 · [Observed KS 2026-10-08] · Spec mismatch: nhãn lỗi khác nhãn trường
│  │   ├─ Mở cây đơn vị, chọn cá nhân thanh_vien → hiện thẻ thanh_vien .... PLQ_67 P1  ★happy · QLPLYK_69 · [Observed KS 2026-10-08]
│  │   ├─ Chọn cả đơn vị «Phòng Công nghệ thông tin» → ghi nhận thẻ đơn vị hay bung thành từng người ... PLQ_68 P2  QLPLYK_70 · [PENDING Q-HKG-181]
│  │   ├─ Chọn Nhóm → ghi nhận cây có Nhóm không; nếu có, thành viên nhóm vào danh sách biểu quyết ... PLQ_69 P2  QLPLYK_71 · QLPLYK_156 (#4553) · [PENDING Q-HKG-181]
│  │   ├─ Bỏ thẻ bằng X → mất khỏi danh sách .............................. PLQ_70 P3  QLPLYK_73
│  │   └─ Một người vừa là Người điều hành vừa là người biểu quyết → ghi nhận cho phép không, kết quả đếm thế nào ... PLQ_71 P2  [EG]  [PENDING Q-HKG-178]
│  └─ [CL]  Tự động đồng bộ ở phiếu độc lập ............................... 1
│      └─ Phiếu độc lập bật «Tự động đồng bộ từ nơi sử dụng» → ghi nhận công tắc làm gì khi chưa có nơi sử dụng (nghiệp vụ chính ở sheet «Phiếu trong phiên») ... PLQ_72 P3  QLPLYK_74 · [PENDING Q-HKG-178]
│
├─ UC-07  Tệp đính kèm ................................................... 12
│  ├─ [EP]  Tải lên (QLPLYK_75–78) — ngưỡng và định dạng chờ chốt ......... 8
│  │   ├─ Thêm tài liệu PDF 1MB từ máy → hiện trong danh sách; Hoàn thành → mở lại còn file (khảo sát wave 4 thấy file mất sau Lưu ở form phiên — đọc lại sau lưu) ... PLQ_73 P1  ★happy · QLPLYK_78 · [Observed KS 2026-10-08: «Chưa có tệp nào.»]
│  │   ├─ Chọn từ Thư viện cá nhân → thêm vào danh sách ................... PLQ_74 P2  QLPLYK_75 · [PENDING Q-HKG-145]
│  │   ├─ Kéo thả file vào vùng tải → thêm vào danh sách .................. PLQ_75 P2  QLPLYK_78
│  │   ├─ File .exe → báo không đúng định dạng, không thêm ................ PLQ_76 P1  QLPLYK_77 · [PENDING Q-HKG-177]
│  │   ├─ File .mp4 (spec phiếu không cho, popup tài liệu phiên cho) → ghi nhận nhận hay chặn ... PLQ_77 P2  QLPLYK_77 ≠ PBQCHPH_42 · [PENDING Q-HKG-177]
│  │   ├─ File vượt 50MB (sinh lúc chạy) → báo vượt dung lượng — ghi chữ thật («Tài liệu không được quá 50MB» ≠ «Tài liệu vượt quá 50MB. Vui lòng kiểm tra lại!») ... PLQ_78 P1  QLPLYK_76 · PBQCHPH_41 · [PENDING Q-HKG-177] · [PENDING Q-HKG-26] · ⚠0
│  │   ├─ File đúng 50MB → ghi nhận nhận hay chặn ......................... PLQ_79 P2  [BVA]  [PENDING Q-HKG-26] · ⚠0
│  │   └─ File 0 byte; file .exe đổi đuôi .pdf → ghi nhận chặn hay nhận ... PLQ_80 P2  [EG]  [PENDING Q-HKG-132]
│  └─ [CL]  Xem, tải, xóa (QLPLYK_79–90) .................................. 4
│      ├─ Xem file gốc → trình xem; 2 file có nút < >, 1 file không có < > ... PLQ_81 P2  QLPLYK_81–84
│      ├─ Tải file ở danh sách và trong trình xem → đúng tên, mở được ..... PLQ_82 P2  QLPLYK_79 · QLPLYK_85 · QLPLYK_87 (#4573)
│      ├─ Toàn màn hình → Thu nhỏ → X ..................................... PLQ_83 P3  QLPLYK_86 · QLPLYK_89 · QLPLYK_90
│      └─ Xóa file khỏi danh sách → Hoàn thành → mở lại không còn file .... PLQ_84 P2  QLPLYK_80
│
├─ UC-08  Nội dung phiếu (dùng chung với Mẫu phiếu) ...................... 3
│  └─ [CL]  Chỉ kiểm phần khác — loại / phương án / vấn đề phủ ở sheet «Mẫu phiếu» (R-13) ... 3
│      ├─ Nội dung biểu quyết trống → Hoàn thành: lỗi «Nội dung biểu quyết không được để trống», không tạo phiếu ... PLQ_85 P1  QLPLYK_91 · [Observed KS 2026-10-08]
│      ├─ Phiếu 3 vấn đề 3 loại (Biểu quyết, Chọn 1, Chọn nhiều) → Hoàn thành → mở Sửa hiện đúng ... PLQ_86 P1  QLPLYK_92–97
│      └─ Thêm / nhân bản / xóa vấn đề trong form phiếu hoạt động như form mẫu (smoke) ... PLQ_87 P3  QLPLYK_95–97
│
├─ UC-09  Lưu nháp / Hoàn thành / Hủy .................................... 10
│  └─ [ST]  Vòng đời khi tạo (QLPLYK_98–102, 156–157, 211–212) ............ 10
│      ├─ Đủ thông tin → Hoàn thành: toast «Tạo phiếu biểu quyết thành công», form ở lại URL `?surveyId=…&command=Edit` với nhãn «Hoạt động»; lưới có dòng mới «Độc lập» · Hoạt động ... PLQ_88 P0  ★happy · QLPLYK_98 · [Observed KS 2026-10-08] · Spec mismatch: spec gọi trạng thái «Hoàn thành» · D-28
│      ├─ Đủ thông tin → Lưu nháp → trạng thái «Bản nháp», không có Chạy phiếu ... PLQ_89 P1  QLPLYK_156 · QLPLYK_232
│      ├─ Lưu nháp khi thiếu Người điều hành / người biểu quyết → ghi nhận chặn hay cho lưu nháp (QLPLYK_64 chặn cả Lưu nháp ≠ PBQCHPH_55 cho Lưu nháp trống thành phần) ... PLQ_90 P1  QLPLYK_64 · PBQCHPH_55 · [PENDING Q-HKG-178]
│      ├─ Bản nháp → Sửa → Hoàn thành → «Hoạt động», có Chạy phiếu ........ PLQ_91 P1  QLPLYK_212
│      ├─ Hoạt động → Sửa → Lưu nháp → ghi nhận quay về Bản nháp được không ... PLQ_92 P2  QLPLYK_211
│      ├─ Sau Hoàn thành (form còn mở ở command=Edit) sửa tiếp → Hoàn thành lần 2 → không sinh phiếu thứ hai ... PLQ_93 P1  [EG]  [Observed KS 2026-10-08: form ở lại sau Hoàn thành]
│      ├─ Bấm Hoàn thành 2 lần thật nhanh → chỉ 1 phiếu ................... PLQ_94 P2  [EG]  mục 7 checklist
│      ├─ Nhập dở → Hủy → không có phiếu mới .............................. PLQ_95 P2  QLPLYK_101
│      ├─ Nhập dở → X / Esc → không có phiếu mới; ghi nhận có hỏi xác nhận không ... PLQ_96 P3  QLPLYK_102 · [PENDING Q-HKG-68]
│      └─ F5 khi đang ở `?surveyId=…&command=Edit` → mở lại đúng phiếu, không mất dữ liệu đã lưu ... PLQ_97 P3  [PENDING Q-HKG-55]
│
├─ UC-10  Sửa phiếu theo trạng thái ...................................... 8
│  └─ [ST]  Sửa (QLPLYK_211–219) .......................................... 8
│      ├─ Sửa phiếu Hoạt động: đổi tiêu đề, thời gian, người biểu quyết, thêm vấn đề → Hoàn thành → lưới và chi tiết đổi đúng ... PLQ_98 P1  QLPLYK_212
│      ├─ Sửa phiếu Đang biểu quyết → modal «Cập nhật phiếu biểu quyết — Đang biểu quyết» chỉ còn Lưu / Hủy, không có Thêm vấn đề / Nhân bản; đổi Tiêu đề → Lưu → lưới đổi, vẫn Đang biểu quyết ... PLQ_99 P1  QLPLYK_214 · [Observed KS 2026-10-08]
│      ├─ Đang biểu quyết: thêm người biểu quyết mới → người đó thấy phiếu ở «Phiếu của tôi» với «Tham gia biểu quyết» ... PLQ_100 P1  QLPLYK_214
│      ├─ Đang biểu quyết: bỏ người đã gửi phiếu khỏi danh sách → ghi nhận kết quả còn tính phiếu của họ không ... PLQ_101 P2  [EG]  [PENDING Q-HKG-179]
│      ├─ Đang biểu quyết: rút ngắn thời gian xuống dưới thời gian đã trôi → ghi nhận chặn hay tự Kết thúc ... PLQ_102 P2  [EG]  [PENDING Q-HKG-179]
│      ├─ Đang biểu quyết: ghi nhận nội dung vấn đề / phương án còn sửa được không (spec chỉ liệt kê Tiêu đề, thời gian, người, tệp) ... PLQ_103 P2  QLPLYK_214 · [PENDING Q-HKG-179]
│      ├─ Kết thúc / Đã công bố: không có icon Sửa; mở thẳng URL `?surveyId=…&command=Edit` → chỉ đọc hoặc bị chặn ... PLQ_104 P1  [EG]  QLPLYK_216 · QLPLYK_217
│      └─ Sửa rồi Hủy / X → dữ liệu như cũ ................................ PLQ_105 P2  QLPLYK_218 · QLPLYK_219
│
├─ UC-11  Sao chép phiếu ................................................. 4
│  └─ [CL]  Sao chép (QLPLYK_156–157) ..................................... 4
│      ├─ Sao chép phiếu Đã công bố → form tạo mới điền sẵn nội dung; ghi nhận Tiêu đề (trống hay giữ), thành phần, tệp có được chép ... PLQ_106 P1  QLPLYK_156 · QLPLYK_157
│      ├─ Sao chép giữ nguyên → Lưu nháp → phiếu mới «Bản nháp», phiếu gốc không đổi ... PLQ_107 P2  QLPLYK_156 (#4553)
│      ├─ Sao chép, đổi nội dung → Hoàn thành → «Hoạt động», chạy được .... PLQ_108 P2  QLPLYK_157
│      └─ Sao chép phiếu gắn phiên → ghi nhận Nơi sử dụng của bản sao («Độc lập» hay giữ phiên) ... PLQ_109 P2  [EG]  mục 7 checklist
│
├─ UC-12  Xóa phiếu ...................................................... 7
│  └─ [ST]  Xóa theo trạng thái (QLPLYK_222–228) .......................... 7
│      ├─ Icon Xóa phiếu Hoạt động → popconfirm «Xóa phiếu — Bạn có chắc chắn muốn xóa …?» → Xóa → dòng mất, tìm lại 0 dòng ... PLQ_110 P1  QLPLYK_224 · QLPLYK_223 · [Observed KS 2026-10-08] · Spec mismatch: tiêu đề spec «Xóa phiếu biểu quyết»
│      ├─ Xóa phiếu Đang biểu quyết → không xóa được, phiếu còn; ghi chữ thật (UI «Phiếu đang biểu quyết. Vui lòng thử lại khi phiếu đã kết thúc» ≠ spec «Không thể xóa phiếu đang chạy. Vui lòng thử lại khi phiếu đã được đóng») ... PLQ_111 P0  QLPLYK_228 (#3354) · [Observed KS 2026-10-08] · [PENDING Q-HKG-173]
│      ├─ Xóa phiếu Kết thúc / Đã công bố → xóa được; phiếu cũng mất khỏi «Phiếu của tôi» của thanh_vien ... PLQ_112 P1  QLPLYK_225 · QLPLYK_226
│      ├─ Xóa phiếu Bản nháp → xóa được ................................... PLQ_113 P2  QLPLYK_224
│      ├─ Tick nhiều phiếu (Hoạt động + Kết thúc) → nút Xóa → cả hai mất ... PLQ_114 P2  QLPLYK_225
│      ├─ Tick lẫn phiếu Đang biểu quyết với phiếu Hoạt động → Xóa → ghi nhận: xóa phần được, báo phần không được, hay chặn cả lô ... PLQ_115 P2  [EG]  QLPLYK_228
│      └─ Popconfirm → Hủy → phiếu còn .................................... PLQ_116 P2  QLPLYK_227
│
├─ UC-13  An toàn thông tin .............................................. 4
│  └─ [EG]  API trái quyền, nội dung độc hại .............................. 4
│      ├─ thanh_vien gọi `POST /api/survey` bằng phiên của mình → 401/403, không tạo phiếu ... PLQ_117 P0  [security]
│      ├─ thanh_vien gọi `PUT /api/survey/run/<id>` phiếu mình không điều hành → 4xx, trạng thái không đổi ... PLQ_118 P0  [security]
│      ├─ chu_tri gọi `DELETE /api/survey/<id>` phiếu do admin_A tạo → 4xx, phiếu còn ... PLQ_119 P1  [security]
│      └─ Tiêu đề phiếu `<img src=x onerror=alert(1)>` → hiện dạng text ở lưới, popconfirm, «Phiếu của tôi», modal kết quả ... PLQ_120 P1  mục 19 checklist
│
├─ UC-14  Bổ sung sau review Jordan W5 (R-64 — nối cuối, không đánh lại ID) ... 3
│  └─ [ST]  TC phát sinh do QA chọn 2026-10-08 ............................ 3
│      ├─ Sau Hoàn thành (form ở `command=Edit`) bấm «Hủy» → form đóng, phiếu vẫn «Hoạt động», dữ liệu giữ nguyên (case gốc của bước đóng form trong mọi case dựng phiếu) ... PLQ_121 P1  QLPLYK_98 · R-55 · [Jordan W5 #48]
│      ├─ Phát lại request tạo phiếu với tiêu đề 300 ký tự → 4xx hoặc lưu đã cắt — ghi nhận; KHÔNG được lưu đủ 300 ... PLQ_122 P2  [EG]  [security] · [PENDING Q-HKG-168] · [Jordan W5 #49]
│      └─ Tìm phiếu bằng chữ thường / không dấu với tiêu đề có dấu → ghi nhận ... PLQ_123 P3  [EG]  [PENDING Q-HKG-76] · [Jordan W5 #50]
│
└─ [ET]  Charter ET-W5-PLQ · đổi radio thời gian qua lại, chọn mẫu sau khi đã nhập tay, Lưu nháp ↔ Hoàn thành nhiều vòng, F5 ở `command=Edit` · 30 phút
```

### 3.3 Ma trận phủ theo kỹ thuật

<!-- TECH_PLQ -->
| UC | EP | BVA | DT | ST | EG | CL | AUTHZ | ET |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| UC-01 Quyền truy cập & menu | – | – | – | – | – | – | 7 | 1 (cả sheet) |
| UC-02 Lưới & nút theo trạng thái × vai trò | – | – | 6 | – | – | 3 | 2 | – |
| UC-03 Tìm kiếm & lọc | – | 2 | – | – | 1 | 13 | – | – |
| UC-04 Form tạo phiếu — giao diện, Mẫu phiếu, Tiêu đề | 6 | 1 | – | – | 2 | 3 | – | – |
| UC-05 Thời gian biểu quyết | 6 | 9 | – | – | – | – | – | – |
| UC-06 Thành phần tham gia | 9 | – | – | – | 1 | 1 | – | – |
| UC-07 Tệp đính kèm | 6 | 1 | – | – | 1 | 4 | – | – |
| UC-08 Nội dung phiếu (dùng chung với Mẫu phiếu) | – | – | – | – | – | 3 | – | – |
| UC-09 Lưu nháp / Hoàn thành / Hủy | – | – | – | 8 | 2 | – | – | – |
| UC-10 Sửa phiếu theo trạng thái | – | – | – | 5 | 3 | – | – | – |
| UC-11 Sao chép phiếu | – | – | – | – | 1 | 3 | – | – |
| UC-12 Xóa phiếu | – | – | – | 6 | 1 | – | – | – |
| UC-13 An toàn thông tin | – | – | – | – | 4 | – | – | – |
| UC-14 Bổ sung sau review Jordan W5 (R-64 — nối cuối, không đánh lại ID) | – | – | – | 1 | 2 | – | – | – |
<!-- /TECH -->

### 3.4 Bảng happy path

| UC | Đầu vào hợp lệ điển hình | Biến thể hợp lệ | Vai trò |
|---|---|---|---|
| Quyền | admin_A vào màn PLQ_01 | chu_tri chỉ đọc PLQ_02 | chặn thanh_vien PLQ_03 |
| Tìm & lọc | tiêu đề PLQ_19 | trạng thái PLQ_24 · Người tạo PLQ_26 · Nơi sử dụng PLQ_28 · Ngày tạo PLQ_29 · kết hợp PLQ_31 | admin_A |
| Tạo phiếu | đủ thông tin → Hoàn thành PLQ_88 | chọn mẫu PLQ_37 · Lưu nháp PLQ_89 · thời điểm kết thúc PLQ_56 · 3 vấn đề 3 loại PLQ_86 · tệp PDF PLQ_73 | admin_A tạo · chu_tri điều hành · thanh_vien biểu quyết |
| Sửa | Hoạt động PLQ_98 | Đang biểu quyết PLQ_99 · thêm người PLQ_100 | admin_A |
| Sao chép | phiếu Đã công bố PLQ_106 | Lưu nháp PLQ_107 · Hoàn thành PLQ_108 | admin_A |
| Xóa | Hoạt động PLQ_110 | Kết thúc PLQ_112 · Bản nháp PLQ_113 · nhiều PLQ_114 | admin_A |

### 3.5 Ma trận control

| Control | Mặc định | Hợp lệ điển hình | Biến thể hợp lệ | Không hợp lệ | Biên |
|---|---|---|---|---|---|
| Mẫu phiếu (dropdown) | trống PLQ_35 | chọn mẫu PLQ_37 | ghi đè nội dung PLQ_40 | không có PLQ_39 | — |
| Tiêu đề | trống | PLQ_88 | trim PLQ_43 | trống / khoảng trắng PLQ_42 · trùng PLQ_45 · HTML PLQ_120 | 256 / 257 PLQ_44 |
| Thời gian biểu quyết (giờ, phút) | khóa đến khi chọn radio | 1 giờ 0 phút PLQ_47 | đổi radio PLQ_49 | chữ / dấu PLQ_48 · không chọn radio PLQ_50 | 0/0 PLQ_51 · 0/1 PLQ_52 · 99999 / 100000 PLQ_53 · phút 60 / 75 PLQ_54 (⚠0) |
| Thời điểm kết thúc (date time) | trống | hôm nay +1 giờ PLQ_56 | — | trống PLQ_55 · quá khứ PLQ_57 · giờ đã qua PLQ_58 · sai định dạng PLQ_59 · ngày không có PLQ_60 | sát hiện tại PLQ_61 |
| Người điều hành (chọn nhiều) | trống | chu_tri PLQ_63 | bỏ 1 PLQ_65 | trống PLQ_62 · không có PLQ_64 | — |
| Cá nhân/Đơn vị/Nhóm biểu quyết (cây) | trống | thanh_vien PLQ_67 | đơn vị PLQ_68 · nhóm PLQ_69 · hai vai PLQ_71 · đồng bộ PLQ_72 | trống PLQ_66 | — |
| Tệp đính kèm | «Chưa có tệp nào.» | PDF 1MB PLQ_73 | thư viện PLQ_74 · kéo thả PLQ_75 | `.exe` PLQ_76 · `.mp4` PLQ_77 · 0 byte / đổi đuôi PLQ_80 | > 50MB PLQ_78 · = 50MB PLQ_79 |
| Công tắc Cho phép xem | Tắt PLQ_35 | Bật PLQ_46 | — | — | — |
| Lưu nháp / Hoàn thành / Hủy | — | PLQ_88, PLQ_89 | Bản nháp → Hoàn thành PLQ_91 | thiếu thành phần PLQ_90 · bấm 2 lần PLQ_94 | Hủy PLQ_95 · X / Esc PLQ_96 · F5 PLQ_97 |

---

## 4. Sheet «Phiếu - Biểu quyết & kết quả» — prefix `HKG_PLB_` — **79 TC**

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
   │ PLQ_89                   │ PLB_01                      │ PLB_50 · PLB_53 · PLB_54                 │ PLB_58
   └─ không chạy PLB_05        └─ Lưu nháp lại? PLQ_92      ├─ Xóa bị chặn PLQ_111               └─ không chạy lại PLB_56
                                                       └─ Công bố khi đang chạy: PLB_61 (độc lập) · PLP_42 (panel)
```

### 4.2 Cây

```
SHEET: Phiếu - Biểu quyết & kết quả          prefix HKG_PLB          79 TC + 1 charter
│
├─ UC-01  Chạy phiếu ..................................................... 9
│  └─ [ST]  Khởi chạy (QLPLYK_229–238, PLYKCT_50–51) ...................... 9
│      ├─ admin_A bấm Chạy phiếu trên phiếu Hoạt động độc lập → không có hộp xác nhận, toast «Chạy phiếu thành công», trạng thái «Đang biểu quyết», nút dòng đổi sang Xem kết quả; `PUT /api/survey/run/:id` 200 ... PLB_01 P0  ★happy · QLPLYK_237 · [Observed KS 2026-10-08]
│      ├─ Sau khi chạy: thanh_vien (người biểu quyết) thấy phiếu ở «Phiếu của tôi» với nút «Tham gia biểu quyết» ... PLB_02 P0  QLPLYK_237 · [Observed KS 2026-10-08]
│      ├─ chu_tri (người điều hành) bấm «Chạy phiếu» ở «Phiếu của tôi» → Đang biểu quyết ... PLB_03 P1  PLYKCT_51 · [Observed KS 2026-10-08: có nút Chạy phiếu]
│      ├─ Người không điều hành phiếu không có Chạy phiếu (thanh_vien ở «Phiếu của tôi» chỉ có «Xem phiếu») ... PLB_04 P1  [AUTHZ]  QLPLYK_229 (#3342) · [Observed KS 2026-10-08]
│      ├─ Phiếu Bản nháp không có Chạy phiếu .............................. PLB_05 P2  QLPLYK_232
│      ├─ Phiếu Hoạt động đặt Thời điểm kết thúc = hiện tại +2 phút, chờ quá giờ rồi bấm Chạy → phiếu chuyển thẳng «Kết thúc» ... PLB_06 P2  QLPLYK_233 (#3351)
│      ├─ Tick 2 phiếu Hoạt động → ghi nhận có chạy hàng loạt không ....... PLB_07 P3  QLPLYK_238 · Spec UI cũ
│      ├─ Thời gian bắt đầu ở modal kết quả = lúc bấm Chạy (không phải lúc Hoàn thành) ... PLB_08 P2  [PENDING Q-HKG-176]
│      └─ Bấm Chạy 2 lần thật nhanh → chuyển 1 lần, không lỗi ............. PLB_09 P3  [EG]  mục 7 checklist
│
├─ UC-02  Phiếu của tôi — danh sách ...................................... 12
│  ├─ [CL]  Lưới, tìm, lọc (PLYKCT_1–46) .................................. 8
│  │   ├─ thanh_vien mở «Phiếu của tôi» `/admin/my-surveys` → cột Tiêu đề · Người tạo · Thời gian tạo · Nơi sử dụng · Vai trò · Trạng thái · Hành động; chỉ phiếu mình được gán ... PLB_10 P1  PLYKCT_1 · PLYKCT_4 · [Observed KS 2026-10-08]
│  │   ├─ Cùng một phiếu: Vai trò «Tham dự biểu quyết» ở thanh_vien, «Điều hành» ở chu_tri ... PLB_11 P1  [Observed KS 2026-10-08]
│  │   ├─ Phiếu không gán cho mình không hiện ở «Phiếu của tôi» ........... PLB_12 P0  [AUTHZ]  PLYKCT_1
│  │   ├─ Tìm theo tiêu đề đầy đủ / chuỗi con / không tồn tại → đúng phiếu / trống ... PLB_13 P2  PLYKCT_7–9
│  │   ├─ Lọc Trạng thái «Đang biểu quyết» → đúng phiếu ................... PLB_14 P2  PLYKCT_22
│  │   ├─ Tìm kiếm nâng cao Vai trò = Điều hành → chỉ phiếu mình điều hành; ghi nhận có trường Vai trò không ... PLB_15 P2  PLYKCT_26
│  │   ├─ Tìm kiếm nâng cao Người tạo + Nơi sử dụng + Ngày tạo kết hợp → giao điều kiện; Xóa bộ lọc → về đủ ... PLB_16 P3  PLYKCT_17–42
│  │   └─ F5 → giữ bộ lọc và từ khóa ...................................... PLB_17 P3  PLYKCT_44 · PLYKCT_45 · [PENDING Q-HKG-55]
│  └─ [DT]  Nút theo vai trò × trạng thái (PLYKCT_5–6) .................... 4
│      ├─ Người biểu quyết: Hoạt động → «Xem phiếu»; Đang biểu quyết chưa gửi → «Tham gia biểu quyết»; đã gửi → «Xem / sửa phiếu đã gửi»; Kết thúc → ghi nhận; Đã công bố → «Xem kết quả», «Xem phiếu đã gửi» ... PLB_18 P1  PLYKCT_6 · [Observed KS 2026-10-08]
│      ├─ Người điều hành: Hoạt động → «Chạy phiếu», «Xem phiếu»; Đang biểu quyết → «Xem kết quả», «Xem phiếu»; Kết thúc / Đã công bố → «Xem kết quả» ... PLB_19 P1  PLYKCT_5 · [Observed KS 2026-10-08]
│      ├─ «Xem phiếu» → chỉ đọc, đủ thông tin, không sửa được ............. PLB_20 P2  PLYKCT_46
│      └─ Người biểu quyết ở phiếu Kết thúc chưa công bố không thấy kết quả ... PLB_21 P1  [AUTHZ]  PLYKCT_71
│
├─ UC-03  Tham gia biểu quyết ............................................ 13
│  ├─ [CL]  Modal biểu quyết (PLYKCT_52–53) ............................... 2
│  │   ├─ Mở «Tham gia biểu quyết» → modal có tiêu đề phiếu, trạng thái, Thời gian bắt đầu, Thời gian biểu quyết, «Thời gian còn lại» đếm ngược, gợi ý «Chọn phương án cho từng vấn đề, rồi bấm Gửi phiếu.», nút Gửi phiếu · Hủy ... PLB_22 P2  PLYKCT_53 · [Observed KS 2026-10-08] · Spec mismatch: spec nút «Gửi»
│  │   └─ «Thời gian còn lại» giảm theo thời gian thực, khớp Thời gian bắt đầu + thời lượng ... PLB_23 P2  PLYKCT_53 · [Jordan W5 #56: BVA → CL, không có biên]
│  ├─ [DT]  Chọn phương án theo loại biểu quyết (PLYKCT_54, MPLYK_19–21) ... 7
│  │   ├─ Loại Biểu quyết: chọn «Đồng ý» → Gửi phiếu → `POST /api/survey-response` 200, nút đổi «Xem / sửa phiếu đã gửi»; ghi chữ toast ... PLB_24 P0  ★happy · PLYKCT_54 · [Observed KS 2026-10-08: chưa ghi được toast]
│  │   ├─ Loại Biểu quyết: chỉ chọn được 1 trong Đồng ý / Không đồng ý .... PLB_25 P1  MPLYK_19 · PLYKCT_54
│  │   ├─ Loại Chọn 1 phương án: chỉ chọn được đúng 1 ..................... PLB_26 P1  MPLYK_20
│  │   ├─ Loại Chọn nhiều phương án: chọn 2 trong 3 → Gửi → kết quả ghi đủ 2 lựa chọn ... PLB_27 P1  MPLYK_21
│  │   ├─ Chọn nhiều: không chọn phương án nào ở vấn đề đó → ghi nhận chặn hay cho gửi ... PLB_28 P2  [PENDING Q-HKG-170]
│  │   ├─ Phiếu 3 vấn đề, bỏ trống vấn đề 2 → Gửi → ghi nhận chặn hay cho gửi thiếu ... PLB_29 P1  [EG]  [PENDING Q-HKG-170]
│  │   └─ Đã chọn rồi bấm Hủy → không gửi, kết quả không đổi .............. PLB_30 P2  PLYKCT_53
│  └─ [ST]  Thời điểm gửi ................................................. 4
│      ├─ Phiếu Hoạt động (chưa chạy): thanh_vien mở thẳng URL `command=Take` → không gửi được, Đã biểu quyết 0/1 ... PLB_31 P1  PLYKCT_6 · [Jordan W5 #65: tách khỏi PLB_04]
│      ├─ Phiếu hết giờ khi modal đang mở → bấm Gửi phiếu → báo hết hạn, không ghi nhận ... PLB_32 P1  [EG]  QLPLYK_247
│      ├─ admin_A Kết thúc phiếu khi thanh_vien đang mở modal → thanh_vien bấm Gửi → bị từ chối, kết quả không đổi ... PLB_33 P1  [EG]  QLPLYK_245
│      └─ Người không có trong danh sách biểu quyết gọi `POST /api/survey-response` cho phiếu → 4xx, kết quả không đổi ... PLB_34 P0  [EG]  [security]
│
├─ UC-04  Sửa phiếu đã gửi ............................................... 4
│  └─ [ST]  Gửi lại (PLYKCT_60) ........................................... 4
│      ├─ Đã gửi «Đồng ý» → «Xem / sửa phiếu đã gửi» → đổi «Không đồng ý» → Gửi → kết quả chỉ tính lần cuối (Không đồng ý 1, Đồng ý 0), Đã biểu quyết vẫn 1 ... PLB_35 P1  ★happy · PLYKCT_60
│      ├─ Gửi lại không đổi gì → kết quả không nhân đôi ................... PLB_36 P2  [EG]  PLYKCT_60
│      ├─ Phiếu Kết thúc → «Xem phiếu đã gửi» chỉ đọc, không sửa được ..... PLB_37 P1  PLYKCT_60
│      └─ Phiếu Đã công bố → «Xem phiếu đã gửi» hiện đúng lựa chọn cuối ... PLB_38 P2  [Observed KS 2026-10-08: có nút]
│
├─ UC-05  Xem kết quả & chi tiết ......................................... 11
│  ├─ [CL]  Modal Kết quả (QLPLYK_234, 242, 252) .......................... 7
│  │   ├─ Đang biểu quyết: modal «Kết quả phiếu biểu quyết» có Tổng thành phần, Đã / Chưa biểu quyết kèm %, Tiêu đề, Thời gian bắt đầu, Thời gian biểu quyết, Người tạo, Người điều hành, «Cá nhân / Đơn vị / Nhóm lấy ý kiến», kết quả từng vấn đề (x/y — %), biểu đồ Cột / Tròn, nút Xem chi tiết · Kết thúc · Đóng ... PLB_39 P1  QLPLYK_234 · [Observed KS 2026-10-08]
│  │   ├─ 1 người biểu quyết Đồng ý trên 1 thành phần → «1/1 — 100%», Đã biểu quyết 1 (100%) ... PLB_40 P0  ★happy · QLPLYK_234 · [Observed KS 2026-10-08]
│  │   ├─ 3 thành phần, 2 người gửi (Đồng ý, Không đồng ý) → ghi nhận % tính trên tổng thành phần hay trên số đã gửi, và cách làm tròn (33,33 / 33,3 / 33) ... PLB_41 P1  [BVA]  [PENDING Q-HKG-186]
│  │   ├─ Kết thúc: modal có nút Công bố thay cho Kết thúc ................ PLB_42 P1  QLPLYK_242 · [Observed KS 2026-10-08]
│  │   ├─ Đã công bố: chỉ còn Xem chi tiết · Đóng ......................... PLB_43 P1  QLPLYK_252 · QLPLYK_250
│  │   ├─ Biểu đồ Cột ↔ Tròn → cùng số liệu ............................... PLB_44 P3  [Observed KS 2026-10-08]
│  │   └─ Chọn nhiều: tổng % các phương án có thể vượt 100% — mỗi phương án hiện đúng số người chọn ... PLB_45 P2  [EG]  MPLYK_21
│  └─ [CL]  Xem chi tiết (QLPLYK_235–236) ................................. 4
│      ├─ Xem chi tiết → modal «Xem chi tiết cá nhân/đơn vị/nhóm biểu quyết»: Tổng, Đã / Chưa biểu quyết, «Lọc theo trạng thái», cột STT · Người biểu quyết · Trạng thái · Hành động (Xem) ... PLB_46 P2  QLPLYK_235 · [Observed KS 2026-10-08] · Spec mismatch: spec «Danh sách cá nhân/đơn vị/nhóm biểu quyết», có ô tìm
│      ├─ Lọc «Đã biểu quyết» / «Chưa biểu quyết» → đúng người ............ PLB_47 P2  QLPLYK_235
│      ├─ Xem một người đã gửi → tiêu đề phiếu, người biểu quyết (Tên — Chức vụ — Đơn vị), thời gian gửi, nội dung có đánh dấu phương án đã chọn ... PLB_48 P1  QLPLYK_236
│      └─ Xem người chưa biểu quyết → ghi nhận hiện gì .................... PLB_49 P3  QLPLYK_236
│
├─ UC-06  Kết thúc phiếu ................................................. 8
│  └─ [ST]  Kết thúc thủ công và tự động (QLPLYK_239–248) ................. 8
│      ├─ admin_A mở Xem kết quả → Kết thúc → không có hộp xác nhận, toast «Đóng phiếu biểu quyết thành công», trạng thái «Kết thúc»; thanh_vien không còn «Tham gia biểu quyết» ... PLB_50 P0  ★happy · QLPLYK_245 · [Observed KS 2026-10-08]
│      ├─ chu_tri (người điều hành) Kết thúc từ «Phiếu của tôi» ........... PLB_51 P1  QLPLYK_246 · PLYKCT_68
│      ├─ Người biểu quyết không có Xem kết quả / Kết thúc khi phiếu Đang biểu quyết ... PLB_52 P1  [AUTHZ]  QLPLYK_239 · PLYKCT_61
│      ├─ Tự kết thúc khi hết «Thời gian biểu quyết» (đặt ngắn nhất cho phép, chờ quá giờ) → «Kết thúc» không cần thao tác; F5 vẫn Kết thúc ... PLB_53 P1  QLPLYK_247 (#3351) · [PENDING Q-HKG-175] (thời lượng ngắn nhất)
│      ├─ Tự kết thúc khi tới «Thời điểm kết thúc» (hiện tại +3 phút) ..... PLB_54 P1  QLPLYK_248
│      ├─ «Thời gian còn lại» ở modal biểu quyết về 0 cùng lúc phiếu chuyển Kết thúc ... PLB_55 P2  [EG]  PLYKCT_69
│      ├─ Phiếu Kết thúc không chạy lại được (không có Chạy phiếu) ........ PLB_56 P2  QLPLYK_231 · [PENDING Q-HKG-185]
│      └─ Kết thúc khi chưa ai gửi → kết quả 0/… — 0%, không lỗi chia cho 0 ... PLB_57 P2  [BVA]  QLPLYK_242
│
├─ UC-07  Công bố kết quả ................................................ 6
│  └─ [ST]  Công bố (QLPLYK_249–256) ...................................... 6
│      ├─ Phiếu Kết thúc → Xem kết quả → Công bố → trạng thái «Đã công bố»; toast phải đúng chính tả (UI đang hiện «Công bố kết của của phiếu biểu quyết thành công») ... PLB_58 P0  ★happy · QLPLYK_255 · QLPLYK_4 (chính tả, D-29) · [Observed KS 2026-10-08] · D-12 · D-28
│      ├─ Sau công bố: thanh_vien thấy «Xem kết quả», số liệu khớp với admin_A ... PLB_59 P1  PLYKCT_6 · [Observed KS 2026-10-08]
│      ├─ chu_tri (người điều hành) Công bố từ «Phiếu của tôi» ............ PLB_60 P1  QLPLYK_256 · PLYKCT_78
│      ├─ Phiếu Đang biểu quyết không có nút Công bố trong modal kết quả ... PLB_61 P1  QLPLYK_250
│      ├─ Người biểu quyết không có Công bố ............................... PLB_62 P1  [AUTHZ]  QLPLYK_249 · PLYKCT_71
│      └─ Công bố không có hộp xác nhận và không hoàn tác được — ghi nhận ... PLB_63 P3  [PENDING Q-HKG-185]
│
├─ UC-08  Cho phép xem thông tin biểu quyết — hiệu lực ................... 4
│  └─ [DT]  Công tắc × vai trò (QLPLYK_49–50, 107–108, PBQCHPH_16–17) ..... 4
│      ├─ Bật: chu_tri (người điều hành) mở Xem chi tiết → Xem từng người thấy phương án đã chọn ... PLB_64 P1  QLPLYK_49 · PBQCHPH_16
│      ├─ Tắt: chu_tri Xem chi tiết → chỉ thấy đã / chưa biểu quyết, không thấy ai chọn gì ... PLB_65 P1  QLPLYK_50
│      ├─ Tắt: admin_A (người tạo, quyền điều hành tất cả) → ghi nhận thấy hay không (QLPLYK_108 «không được xem» ≠ PBQCHPH_16 «Người tạo được xem») ... PLB_66 P1  QLPLYK_108 · PBQCHPH_16 · [PENDING Q-HKG-186]
│      └─ Tắt: thanh_vien sau Công bố thấy kết quả tổng, không thấy lựa chọn của người khác ... PLB_67 P1  [AUTHZ]  QLPLYK_50
│
├─ UC-09  Biểu quyết theo đơn vị / nhóm .................................. 4
│  └─ [EP]  Đại diện đơn vị, nhóm (PLYKCT_55–59) .......................... 4
│      ├─ Gán đơn vị «Phòng Công nghệ thông tin»: trưởng / đại diện đơn vị biểu quyết 1 lần cho đơn vị; Tổng thành phần đếm đơn vị là 1 ... PLB_68 P2  PLYKCT_56 · [PENDING Q-HKG-181] · [PENDING Q-HKG-110]
│      ├─ Một người là trưởng của 2 đơn vị được gán → biểu quyết 1 lần, ghi nhận cho cả 2 đơn vị ... PLB_69 P3  PLYKCT_59 · [PENDING Q-HKG-181]
│      ├─ Đổi trưởng đơn vị sau khi đã biểu quyết → người cũ không thấy phiếu, người mới thấy phiếu kèm lựa chọn đã gửi ... PLB_70 P3  PLYKCT_58 · [PENDING Q-HKG-181]
│      └─ Thành viên của Nhóm được gán biểu quyết → biểu quyết được ....... PLB_71 P3  PLYKCT_55 · [PENDING Q-HKG-181]
│
├─ UC-10  An toàn thông tin & đồng thời .................................. 5
│  └─ [EG]  API trái quyền, gửi song song ................................. 5
│      ├─ thanh_vien gọi `PUT /api/survey/close/<id>` → 4xx, phiếu vẫn Đang biểu quyết ... PLB_72 P0  [security]
│      ├─ thanh_vien gọi `PUT /api/survey/publish/<id>` phiếu Kết thúc → 4xx, vẫn Kết thúc ... PLB_73 P0  [security]
│      ├─ thanh_vien gọi API đọc kết quả chi tiết phiếu chưa công bố → 4xx, không lộ lựa chọn của người khác ... PLB_74 P1  [security]
│      ├─ Gửi `POST /api/survey-response` 2 lần song song cùng người → chỉ 1 bản ghi, Đã biểu quyết vẫn 1 ... PLB_75 P2  PLYKCT_60
│      └─ Hai tab admin_A cùng mở kết quả; tab A Kết thúc, tab B bấm Kết thúc → báo hợp lý, không lỗi 5xx ... PLB_76 P3  [PENDING Q-HKG-81]
│
├─ UC-11  Bổ sung sau review Jordan W5 (R-64 — nối cuối, không đánh lại ID) ... 3
│  └─ [EP]  TC phát sinh do QA chọn 2026-10-08 ............................ 3
│      ├─ Xem chi tiết: ô «Tìm theo tên người biểu quyết» — tên đúng → chỉ dòng đó; chuỗi không tồn tại → trống, không lỗi ... PLB_77 P3  QLPLYK_235 · [Observed KS 2026-10-08 §1.6] · [Jordan W5 #70]
│      ├─ Chọn 1 phương án: thanh_vien chọn phương án 2 → Gửi phiếu → kết quả phương án 1 0/1, phương án 2 1/1 ... PLB_78 P2  PLYKCT_54 · MPLYK_20 · QLPLYK_242 · [Jordan W5 #71]
│      └─ Đã gửi «Đồng ý» → «Xem / sửa phiếu đã gửi» → chọn «Không đồng ý» → «Hủy» → kết quả vẫn Đồng ý 1/1 ... PLB_79 P2  [EG]  PLYKCT_60 · [Jordan W5 #72]
│
└─ [ET]  Charter ET-W5-PLB · 2–3 người biểu quyết song song, kết thúc / hết giờ đúng lúc đang gửi, đổi công tắc Cho phép xem khi đã có phiếu gửi · 45 phút
```

### 4.3 Ma trận phủ theo kỹ thuật

<!-- TECH_PLB -->
| UC | EP | BVA | DT | ST | EG | CL | AUTHZ | ET |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| UC-01 Chạy phiếu | – | – | – | 7 | 1 | – | 1 | 1 (cả sheet) |
| UC-02 Phiếu của tôi — danh sách | – | – | 3 | – | – | 7 | 2 | – |
| UC-03 Tham gia biểu quyết | – | – | 6 | 1 | 4 | 2 | – | – |
| UC-04 Sửa phiếu đã gửi | – | – | – | 3 | 1 | – | – | – |
| UC-05 Xem kết quả & chi tiết | – | 1 | – | – | 1 | 9 | – | – |
| UC-06 Kết thúc phiếu | – | 1 | – | 5 | 1 | – | 1 | – |
| UC-07 Công bố kết quả | – | – | – | 5 | – | – | 1 | – |
| UC-08 Cho phép xem thông tin biểu quyết — hiệu lực | – | – | 3 | – | – | – | 1 | – |
| UC-09 Biểu quyết theo đơn vị / nhóm | 4 | – | – | – | – | – | – | – |
| UC-10 An toàn thông tin & đồng thời | – | – | – | – | 5 | – | – | – |
| UC-11 Bổ sung sau review Jordan W5 (R-64 — nối cuối, không đánh lại ID) | 2 | – | – | – | 1 | – | – | – |
<!-- /TECH -->

### 4.4 Bảng happy path

| UC | Đầu vào hợp lệ điển hình | Biến thể hợp lệ | Vai trò |
|---|---|---|---|
| Chạy phiếu | admin_A chạy PLB_01 | chu_tri chạy ở «Phiếu của tôi» PLB_03 | admin_A · chu_tri |
| Phiếu của tôi | thanh_vien thấy phiếu PLB_10 | vai trò PLB_11 · lọc PLB_14 | thanh_vien · chu_tri |
| Biểu quyết | Đồng ý → Gửi PLB_24 | Chọn 1 PLB_26 · Chọn nhiều PLB_27 | thanh_vien |
| Sửa phiếu đã gửi | đổi lựa chọn PLB_35 | — | thanh_vien |
| Kết quả | 1/1 — 100% PLB_40 | 3 thành phần PLB_41 · biểu đồ PLB_44 · chi tiết PLB_46 | admin_A |
| Kết thúc | thủ công PLB_50 | chu_tri PLB_51 · hết giờ PLB_53 · tới thời điểm PLB_54 | admin_A · chu_tri |
| Công bố | PLB_58 | thanh_vien xem kết quả PLB_59 · chu_tri công bố PLB_60 | admin_A · chu_tri |

### 4.5 Ma trận control

| Control | Mặc định | Hợp lệ | Không hợp lệ / chặn | Biên |
|---|---|---|---|---|
| Nút Chạy phiếu | Hoạt động PLB_01 | PLB_01, PLB_03 | Bản nháp PLB_05 · không điều hành PLB_04 | bấm 2 lần PLB_09 · hết thời điểm trước khi chạy PLB_06 |
| Radio / checkbox phương án | chưa chọn PLB_22 | PLB_24–PLB_27 | Chọn nhiều không chọn PLB_28 · bỏ trống vấn đề PLB_29 | — |
| Gửi phiếu | — | PLB_24 | Hoạt động PLB_31 · hết giờ PLB_32 · vừa Kết thúc PLB_33 · ngoài danh sách PLB_34 | gửi song song PLB_75 |
| Kết thúc / Công bố | — | PLB_50 · PLB_58 | người biểu quyết PLB_52, PLB_62 · Công bố khi đang chạy PLB_61 | 0 người gửi PLB_57 · 2 tab PLB_76 |

---

## 5. Sheet «Phiếu trong phiên» — prefix `HKG_PLP_` — **65 TC**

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
| chu_tri | chưa | Chạy phiếu | bị chặn (Observed: không có nút; spec báo cảnh báo — Q-HKG-184) | PLP_35 |
| chu_tri | rồi | Chạy phiếu | Đang biểu quyết | PLP_36 |
| thu_ky | rồi | Chạy phiếu | được | PLP_38 |
| người nhận ủy quyền | đã đồng ý | Chạy / biểu quyết | được — ghi cho ai? | PLP_39 · PLP_50 |
| thanh_vien | chưa | Biểu quyết (màn chờ) | bị chặn | PLP_46 |
| thanh_vien | chưa | Biểu quyết qua «Phiếu của tôi» | bị chặn như màn chờ | PLP_48 |
| thanh_vien | rồi | Biểu quyết | gửi được | PLP_47 |
| thanh_vien | báo vắng | Biểu quyết | bị chặn | PLP_49 |
| thanh_vien | chưa | Xem kết quả | bị chặn | PLP_53 |
| thanh_vien | chưa | gọi API run | 4xx | PLP_59 |

**Spec mismatch / rủi ro:** ẩn nút ≠ cảnh báo (Q-HKG-184) · Người điều hành ≠ Người theo dõi (Q-HKG-178) · Hỗ trợ vào danh sách biểu quyết · Công bố hiện khi đang chạy · phiếu chưa về «Độc lập» sau khi xóa phiên (chưa xác nhận).

### 5.2 Cây

```
SHEET: Phiếu trong phiên          prefix HKG_PLP          65 TC + 1 charter
│
├─ UC-01  Tab Phiếu lấy ý kiến ở form phiên .............................. 5
│  └─ [CL]  Giao diện tab, tìm (PBQCHPH_1–5, 108–112) ..................... 5
│      ├─ Form «Cập nhật phiên họp» (phiên Công bố) → tab «Phiếu lấy ý kiến»: ô Tìm kiếm, «Tạo phiếu mới», «Chọn từ danh sách phiếu», lưới Tiêu đề · Người tạo · Thời gian tạo · Trạng thái · Hành động (Sao chép · Chỉnh sửa · Xóa), nút «Thêm phiếu lấy ý kiến» ... PLP_01 P2  PBQCHPH_2 · [Observed KS 2026-10-08]
│      ├─ Tổng thể tab: bố cục, chính tả .................................. PLP_02 P3  PBQCHPH_1
│      ├─ Tìm tiêu đề đầy đủ / chuỗi con / không tồn tại → đúng phiếu / trống, không lỗi ... PLP_03 P2  PBQCHPH_3–5
│      ├─ Form Tạo mới phiên (chưa lưu lần nào) → ghi nhận có tab Phiếu không, thêm phiếu trước khi lưu phiên được không ... PLP_04 P2  [EG]  PBQCHPH_2
│      └─ Nội dung ND1 có khối phiếu riêng (tạo, chọn, tìm) tách với phiếu của phiên ... PLP_05 P2  PBQCHPH_108–112 · [Observed KS 2026-10-08: lưới /admin/surveys «Phiên họp / Nội dung»]
│
├─ UC-02  Chọn từ danh sách phiếu ........................................ 9
│  └─ [CL]  Ngăn kéo «Chọn từ danh sách phiếu» (PBQCHPH_6–13, 113–120) .... 9
│      ├─ Mở → ngăn kéo «Chọn từ danh sách phiếu»: ô Tìm kiếm, thẻ có ô tick (Tiêu đề, «Thời gian chỉnh sửa – Người tạo»), nút Xác nhận · Hủy ... PLP_06 P2  PBQCHPH_7 · [Observed KS 2026-10-08] · Spec mismatch: spec nút «Đóng»
│      ├─ Danh sách chỉ gồm phiếu Hoạt động / Bản nháp chưa có nơi sử dụng; không có phiếu Đang biểu quyết, Kết thúc, đã gắn phiên khác ... PLP_07 P1  PBQCHPH_11 · [Observed KS 2026-10-08: phiếu độc lập Hoạt động có trong danh sách] · [PENDING Q-HKG-183]
│      ├─ Tick phiếu độc lập → Xác nhận → phiếu hiện ở lưới tab; Lưu phiên → `/admin/surveys` cột Nơi sử dụng «Phiên họp: <tên>» ... PLP_08 P0  ★happy · PBQCHPH_11
│      ├─ Bấm vào tiêu đề thẻ → ô tick được chọn .......................... PLP_09 P3  PBQCHPH_7
│      ├─ Tick 2 phiếu → Xác nhận → cả 2 vào lưới ......................... PLP_10 P2  PBQCHPH_11 · [PENDING Q-HKG-183]
│      ├─ Tìm trong ngăn kéo theo tiêu đề / chuỗi con / không có .......... PLP_11 P2  PBQCHPH_8–10
│      ├─ Tick → Hủy / X → không thêm phiếu nào ........................... PLP_12 P2  PBQCHPH_12 · PBQCHPH_13
│      ├─ Xác nhận phiếu nhưng Đóng form phiên không Lưu → phiếu vẫn «Độc lập» ... PLP_13 P1  [EG]  PBQCHPH_11
│      └─ Chọn phiếu cho nội dung ND1 → Lưu phiên → Nơi sử dụng «Phiên họp / Nội dung: ND1 …» ... PLP_14 P1  PBQCHPH_118
│
├─ UC-03  Tạo phiếu mới trong phiên ...................................... 11
│  └─ [DT]  Form tạo phiếu + «Tự động đồng bộ từ Phiên họp» (PBQCHPH_14–57, 121–164) ... 11
│      ├─ «Tạo phiếu mới» và «Thêm phiếu lấy ý kiến» mở cùng form tạo phiếu; công tắc đổi tên «Tự động đồng bộ từ Phiên họp» ... PLP_15 P2  PBQCHPH_15 · [Observed KS 2026-10-08]
│      ├─ Bật «Tự động đồng bộ từ Phiên họp» → Người điều hành = Chủ trì + Thư ký, người biểu quyết = Thành viên + Hỗ trợ; Hoàn thành → «Tạo phiếu biểu quyết thành công»; Lưu phiên → «Cập nhật phiên họp thành công»; lưới tab có phiếu Hoạt động ... PLP_16 P0  ★happy · PBQCHPH_39 · PBQCHPH_54 · [Observed KS 2026-10-08] · Spec mismatch: QLPLYK_74 ghi Chủ trì, Thư ký vào «Người theo dõi»
│      ├─ Thành phần đồng bộ không xóa được (thẻ không có X) .............. PLP_17 P1  PBQCHPH_39
│      ├─ Người hỗ trợ nằm trong người biểu quyết khi đồng bộ — ghi nhận ... PLP_18 P2  [Observed KS 2026-10-08] · [PENDING Q-HKG-178]
│      ├─ Thêm thành viên vào phiên sau khi tạo phiếu → người đó tự vào danh sách biểu quyết ... PLP_19 P1  QLPLYK_74 «tự động» · [PENDING Q-HKG-178]
│      ├─ Bỏ Người hỗ trợ khỏi phiên → ghi nhận có bị gỡ khỏi danh sách biểu quyết ... PLP_20 P2  QLPLYK_74 · [PENDING Q-HKG-178] · [Jordan W5 #92]
│      ├─ Tắt đồng bộ → thành phần đồng bộ bị gỡ, thêm tay được ........... PLP_21 P2  PBQCHPH_39
│      ├─ Lưu nháp phiếu trong phiên với thành phần trống, Tắt đồng bộ, tệp từ thư viện → «Bản nháp» ... PLP_22 P2  PBQCHPH_55 · [PENDING Q-HKG-178]
│      ├─ Phiếu của ND1 bật đồng bộ → người biểu quyết = thành phần của ND1, không phải cả phiên ... PLP_23 P2  PBQCHPH_146 · [PENDING Q-HKG-154]
│      ├─ Hủy form tạo phiếu → không thêm phiếu ........................... PLP_24 P2  PBQCHPH_56 · PBQCHPH_57
│      └─ Hoàn thành khi trống → báo bắt buộc (trường của form kiểm đủ ở sheet «Phiếu - Danh sách & form», R-13) ... PLP_25 P2  PBQCHPH_20 · PBQCHPH_47
│
├─ UC-04  Sửa / Sao chép / Xóa phiếu khỏi phiên .......................... 8
│  └─ [ST]  Thao tác trên lưới tab (PBQCHPH_98–107, 205–214) .............. 8
│      ├─ Chỉnh sửa phiếu Hoạt động từ tab → đổi tiêu đề → Lưu phiên → lưới đổi ... PLP_26 P1  PBQCHPH_98 · PBQCHPH_99
│      ├─ Phiếu Đang biểu quyết → Chỉnh sửa → modal giới hạn như phiếu độc lập (chỉ Lưu / Hủy) ... PLP_27 P2  PBQCHPH_101 · QLPLYK_215
│      ├─ Phiếu Kết thúc / Đã công bố → không có Chỉnh sửa ................ PLP_28 P2  PBQCHPH_102 · PBQCHPH_103
│      ├─ Sao chép phiếu trong tab → phiếu mới thuộc cùng phiên ........... PLP_29 P2  PBQCHPH_2 · [Observed KS 2026-10-08: có nút Sao chép]
│      ├─ Xóa phiếu khỏi phiên → xác nhận → mất khỏi tab; ở `/admin/surveys` phiếu còn, Nơi sử dụng «Độc lập» ... PLP_30 P1  ★happy · PBQCHPH_107
│      ├─ Xóa phiếu Đang biểu quyết khỏi phiên → ghi nhận chặn hay cho gỡ ... PLP_31 P2  [EG]  QLPLYK_228
│      ├─ Xóa phiếu khỏi ND1 → «Độc lập» .................................. PLP_32 P2  PBQCHPH_214
│      └─ Người không có quyền sửa phiếu và không phải người tạo → không có Chỉnh sửa trong tab ... PLP_33 P2  [AUTHZ]  PBQCHPH_106 · [PENDING Q-HKG-167]
│
├─ UC-05  Panel Quản trị — tab Phiếu biểu quyết .......................... 11
│  ├─ [CL]  Giao diện tab ................................................. 1
│  │   └─ chu_tri mở panel Quản trị → tab «Phiếu biểu quyết»: một bảng cho phiên, một bảng cho từng nội dung (ND1); phiếu ở trạng thái Hoạt động ... PLP_34 P1  [Observed KS 2026-10-08] · thay chỗ giữ HKG_QTP_92
│  ├─ [DT]  Điều kiện xác nhận tham gia (D-04) ............................ 6
│  │   ├─ chu_tri chưa xác nhận tham gia → không chạy được phiếu; ghi nhận cách chặn (Observed: dòng phiếu không có nút nào) ... PLP_35 P0  D-04 mục 3 «khởi chạy phiếu» (report phiếu chỉ ghi luật này cho Biểu quyết / Xem kết quả — QLPLYK_240, TDHPBQ_7, TDHPBQ_10) · [Observed KS 2026-10-08] · [PENDING Q-HKG-184]
│  │   ├─ chu_tri xác nhận tham gia → «Chạy phiếu» → Đang biểu quyết; dòng có «Đóng phiếu» · «Xem kết quả» ... PLP_36 P0  ★happy · D-04 · TDHPBQ_4 · [Observed KS 2026-10-08] · [Jordan W5 #75]
│  │   ├─ Chạy phiếu khi phiên còn Công bố (chưa Bắt đầu) → ghi nhận được phép (Observed chạy được) ... PLP_37 P1  [Observed KS 2026-10-08] · [PENDING Q-HKG-182]
│  │   ├─ thu_ky (người điều hành qua đồng bộ) xác nhận tham gia → Chạy phiếu được ... PLP_38 P1  D-04 · PBQCHPH_39
│  │   ├─ chu_tri ủy quyền cho người khác / người nhận ủy quyền đã đồng ý → ghi nhận ai chạy được phiếu ... PLP_39 P2  D-04 «đồng ý ủy quyền» · [PENDING Q-HKG-112]
│  │   └─ thanh_vien không có Chạy phiếu / Đóng phiếu / Công bố ........... PLP_40 P1  [AUTHZ]  TDHPBQ_9
│  └─ [ST]  Đóng / Công bố trong panel (TDHPBQ_1–24) ...................... 4
│      ├─ «Đóng phiếu» → Kết thúc; «Công bố» → Đã công bố; «Xem kết quả» mở modal kết quả như ở `/admin/surveys` ... PLP_41 P1  TDHPBQ_15 · TDHPBQ_24 · TDHPBQ_1
│      ├─ Nút «Công bố» hiện ngay khi Đang biểu quyết (Observed, cùng «Đóng phiếu») → ghi nhận; spec chỉ cho Công bố sau Kết thúc ... PLP_42 P1  TDHPBQ_19 · QLPLYK_250 · [Observed KS 2026-10-08] · Spec mismatch
│      ├─ Chạy phiếu của ND1 khi ND1 chưa bắt đầu → ghi nhận .............. PLP_43 P2  [PENDING Q-HKG-182]
│      └─ Phiếu gắn phiên không có Chạy phiếu ở `/admin/surveys` (chỉ chạy qua panel) ... PLP_44 P1  QLPLYK_230
│
├─ UC-06  Biểu quyết ở màn chờ & phòng họp ............................... 10
│  └─ [DT]  Xác nhận tham gia × biểu quyết (D-04, TDHPBQ_5–10) ............ 10
│      ├─ Màn chờ thanh_vien: mục «Phiếu lấy ý kiến» có 2 bảng (phiên, nội dung) ... PLP_45 P2  [Observed KS 2026-10-08]
│      ├─ thanh_vien chưa xác nhận tham gia, phiếu Đang biểu quyết → dòng phiếu không có nút (spec: có cảnh báo) ... PLP_46 P0  D-04 · PLYKCT_57 · [Observed KS 2026-10-08] · [PENDING Q-HKG-184]
│      ├─ thanh_vien xác nhận tham gia → mở phiếu → chọn Đồng ý → Gửi phiếu → panel của chu_tri hiện Đã biểu quyết 1 ... PLP_47 P0  ★happy · D-04 · TDHPBQ_7
│      ├─ Phiếu của phiên cũng hiện ở «Phiếu của tôi» của thanh_vien → khi chưa xác nhận tham gia, thử «Tham gia biểu quyết» từ đó → phải bị chặn như ở màn chờ ... PLP_48 P0  [EG]  D-04
│      ├─ thanh_vien báo vắng → không biểu quyết được phiếu của phiên ..... PLP_49 P1  [EG]  D-04
│      ├─ Người nhận ủy quyền (đã đồng ý) biểu quyết thay → ghi nhận kết quả ghi cho ai (người ủy quyền hay người nhận) ... PLP_50 P1  D-04 · case gốc HKG_UQ_75 · [PENDING Q-HKG-184]
│      ├─ Trong phòng họp (phiên Đang diễn ra) icon Biểu quyết → danh sách phiếu → biểu quyết được (BLOCKED nếu L-02 «Bắt đầu phiên không sinh request» còn) ... PLP_51 P1  TDHPBQ_7 · L-02 · [PENDING Q-HKG-42]
│      ├─ Sửa phiếu đã gửi trong phiên → kết quả tính lần cuối ............ PLP_52 P2  TDHPBQ_8
│      ├─ thanh_vien chưa xác nhận tham gia không mở được Xem kết quả phiếu của phiên (kể cả sau Công bố) ... PLP_53 P1  D-04 · TDHPBQ_10
│      └─ Sau Công bố, thanh_vien đã xác nhận xem kết quả ở màn chờ → khớp panel chu_tri ... PLP_54 P2  TDHPBQ_21
│
├─ UC-07  Vòng đời phiên × phiếu ......................................... 4
│  └─ [ST]  Xóa / hủy / kết thúc phiên (PBQCHPH_215) ...................... 4
│      ├─ Xóa phiên có phiếu Hoạt động → phiếu còn ở `/admin/surveys`, Nơi sử dụng «Độc lập» ... PLP_55 P1  PBQCHPH_215 · [Observed KS 2026-10-08, lượt dọn: sau khi xóa phiên, dòng phiếu vẫn bắt đầu «Ph…» ở cột Nơi sử dụng — chưa xác nhận]
│      ├─ Xóa phiên có phiếu Đang biểu quyết → ghi nhận trạng thái và Nơi sử dụng của phiếu ... PLP_56 P2  PBQCHPH_215 · [Đã chốt D-39]
│      ├─ Hủy phiên khi phiếu đang chạy → hiện cảnh báo «Phiếu đang chạy» (hướng 1: bỏ qua chỉ hủy phiên; hướng 2: đi đến màn phiếu để dừng) ... PLP_57 P2  [Đã chốt D-39]
│      └─ Kết thúc phiên khi phiếu Đang biểu quyết → phiên Hoàn thành, phiếu vẫn tiếp tục chạy độc lập ... PLP_58 P2  L-02 · [Đã chốt D-39]
│
├─ UC-08  An toàn thông tin .............................................. 3
│  └─ [EG]  API trái quyền ................................................ 3
│      ├─ thanh_vien gọi `PUT /api/survey/run/<id phiếu của phiên>` → 4xx, phiếu vẫn Hoạt động ... PLP_59 P0  [security] · D-04
│      ├─ Người không thuộc phiên gọi `POST /api/survey-response` cho phiếu của phiên → 4xx ... PLP_60 P0  [security]
│      └─ Người không thuộc phiên mở «Phiếu của tôi» không thấy phiếu của phiên ... PLP_61 P1  [AUTHZ]  PLYKCT_1
│
├─ UC-09  Bổ sung sau review Jordan W5 (R-64 — nối cuối, không đánh lại ID) ... 4
│  └─ [EG]  TC phát sinh do QA chọn 2026-10-08 ............................ 4
│      ├─ chu_tri chưa xác nhận tham gia gọi `PUT /api/survey/run/<id>` bằng Bearer của mình → 4xx; phiếu vẫn Hoạt động (server có chặn theo D-04 không) ... PLP_62 P0  [security] · D-04 mục 3 · [Jordan W5 #93]
│      ├─ thanh_vien chưa xác nhận tham gia phát lại `POST /api/survey-response` → 4xx; Đã biểu quyết không tăng ... PLP_63 P0  [security] · D-04 mục 3 · [Jordan W5 #94]
│      ├─ Luồng chính phiếu của nội dung ND1: chạy ở bảng ND1 → thanh_vien gửi → Đã biểu quyết 1, Đồng ý 1 ... PLP_64 P1  [ST]  PBQCHPH_118 · TDHPBQ_7 · [PENDING Q-HKG-182] · [Jordan W5 #95]
│      └─ thanh_vien đã gửi phiếu rồi Báo vắng → ghi nhận phiếu đã gửi còn được tính không ... PLP_65 P2  [ST]  D-04 · [PENDING Q-HKG-187] · [Jordan W5 #96]
│
└─ [ET]  Charter ET-W5-PLP · đổi thành phần phiên khi phiếu đang chạy, xác nhận / hủy xác nhận tham gia giữa chừng, mở song song panel chu_tri và màn chờ thanh_vien · 45 phút
```

### 5.3 Ma trận phủ theo kỹ thuật

<!-- TECH_PLP -->
| UC | EP | BVA | DT | ST | EG | CL | AUTHZ | ET |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| UC-01 Tab Phiếu lấy ý kiến ở form phiên | – | – | – | – | 1 | 4 | – | 1 (cả sheet) |
| UC-02 Chọn từ danh sách phiếu | – | – | – | – | 1 | 8 | – | – |
| UC-03 Tạo phiếu mới trong phiên | – | – | 11 | – | – | – | – | – |
| UC-04 Sửa / Sao chép / Xóa phiếu khỏi phiên | – | – | – | 6 | 1 | – | 1 | – |
| UC-05 Panel Quản trị — tab Phiếu biểu quyết | – | – | 5 | 4 | – | 1 | 1 | – |
| UC-06 Biểu quyết ở màn chờ & phòng họp | – | – | 8 | – | 2 | – | – | – |
| UC-07 Vòng đời phiên × phiếu | – | – | – | 4 | – | – | – | – |
| UC-08 An toàn thông tin | – | – | – | – | 2 | – | 1 | – |
| UC-09 Bổ sung sau review Jordan W5 (R-64 — nối cuối, không đánh lại ID) | – | – | – | 2 | 2 | – | – | – |
<!-- /TECH -->

### 5.4 Bảng happy path

| UC | Đầu vào hợp lệ điển hình | Biến thể hợp lệ | Vai trò | Trạng thái phiên |
|---|---|---|---|---|
| Chọn từ danh sách | 1 phiếu độc lập PLP_08 | 2 phiếu PLP_10 · cho ND1 PLP_14 | admin_A | Công bố |
| Tạo phiếu trong phiên | đồng bộ Bật PLP_16 | Lưu nháp PLP_22 · ND1 PLP_23 | admin_A | Công bố |
| Sửa / xóa khỏi phiên | sửa Hoạt động PLP_26 · xóa khỏi phiên PLP_30 | ND1 PLP_32 | admin_A | Công bố |
| Panel Quản trị | xác nhận → Chạy phiếu PLP_36 | thu_ky PLP_38 · Đóng / Công bố / Xem kết quả PLP_41 | chu_tri · thu_ky | Công bố |
| Màn chờ | xác nhận → biểu quyết PLP_47 | phòng họp PLP_51 · sửa phiếu đã gửi PLP_52 · xem kết quả PLP_54 | thanh_vien | Công bố · Đang diễn ra (L-02) |
| Vòng đời phiên | xóa phiên → «Độc lập» PLP_55 | — | admin_A | Công bố |

### 5.5 Thứ tự chạy nhóm PLP_UI (Jordan W5 #82 · R-69 · QA chọn 2026-10-08)

Case chỉ đọc UI dùng chung một phiên Công bố, không mỗi case tự dựng: **HKG_PLP_34** dựng phiên chung `QA-AUTOTEST PLP_34 <RUN_ID> Phiên` (ND1, phiếu P1 của phiên, phiếu ND1) → **HKG_PLP_01, 02, 15, 17, 18, 25, 44** dùng lại, không Lưu thay đổi vào phiên → **HKG_PLP_45** chạy cuối và dọn. Nhóm bị bỏ dở → chạy câu dọn của HKG_PLP_45 ngay. HKG_PLP_34 chưa chạy / dựng hỏng → các case còn lại Blocked.

---

## 6. Ranh giới giữa các sheet

| Nội dung | Kiểm ở | Sheet khác |
|---|---|---|
| Loại biểu quyết, vấn đề, phương án | MP UC-04 | PLQ chỉ PLQ_85–PLQ_87 · PLP không kiểm |
| Trường form phiếu (tiêu đề, thời gian, thành phần, tệp) | PLQ UC-04…08 | PLP chỉ smoke PLP_25 |
| Màn kết quả, Xem chi tiết | PLB UC-05 | PLP chỉ PLP_41, PLP_54 |
| Chạy / Kết thúc / Công bố phiếu độc lập | PLB | phiếu gắn phiên: PLP UC-05 |
| Luật xác nhận tham gia (D-04) | PLP UC-05, 06 | — |
| Popup tệp đính kèm (trình xem, tải) | PLQ PLQ_81–PLQ_83 | đã phủ ở TLT / TLP wave 4 |

## 7. Ngoài phạm vi / đã có

| Nội dung | Ở đâu |
|---|---|
| Tab Phiếu ở panel Quản trị (giữ chỗ) | HKG_QTP_92 (wave 4) — wave 5 thay bằng PLP UC-05 |
| Sao chép phiên không chép phiếu | HKG_TSP_149 · D-20 |
| Ủy quyền kèm phiếu | HKG_UQ_75 (wave 3) — PLP PLP_50 dùng làm case gốc |
| Phiếu trên mobile | D-07 — đợt APK riêng |
| Comment / chỉnh sửa PDF trong tệp đính kèm (QLPLYK_88, 146, #4350) | ngoài phạm vi |
| Thông báo (chuông / email) khi chạy / công bố phiếu | spec không nêu — đưa vào charter ET-W5-PLB |
| Nhiều người biểu quyết cùng lúc ở quy mô lớn | lane perf — cần đồng ý riêng |

---

## 8. Đề xuất BỎ / GỘP — QA quyết (đã áp sẵn vào cây; QA không đồng ý mục nào thì báo để thêm lại lá)

| # | Đề xuất | Lý do |
|---|---|---|
| MP-1 | Gộp form Sao chép / Sửa lặp nguyên văn phần Thêm mới (MPLYK_31–49, 52–66) — Sửa giữ MP_54–MP_62, Sao chép giữ MP_63–MP_68 | cùng một form, chỉ khác giá trị điền sẵn |
| MP-2 | Quyền Sao chép mẫu (#4048) gộp vào lá quyền MP_04 | spec không tách quyền Sao chép riêng cho mẫu |
| MP-3 | Phân trang mẫu phiếu chuyển vào charter | đã kiểm phân trang chung ở wave 2 |
| PL-1 | Gộp form Sao chép / Sửa / form trong phiên lặp lại (QLPLYK_103–210, PBQCHPH_14–106, 121–213) | ~280 hàng lặp; giữ phần khác nhau |
| PL-2 | Nội dung phiếu (vấn đề, phương án) chỉ kiểm ở MP | cùng thành phần (R-13) |
| PL-3 | Tìm kiếm nâng cao gom còn 1–2 lá mỗi trường; bỏ «nhãn dán» bộ lọc | UI cũ; iMeeting chưa thấy nhãn |
| PL-4 | PLYKCT_7–45 (tìm / lọc ở «Phiếu của tôi») gom còn 4 lá PLB_13–PLB_16 | lặp tìm / lọc ở `/admin/surveys` |
| PL-5 | Màn kết quả / chi tiết lặp ở 3 sheet spec → chỉ kiểm ở PLB | cùng modal |
| PL-6 | Trình xem tệp còn 3 lá PLQ_81–PLQ_83 | đã phủ ở TLP wave 4 |
| PL-7 | Bỏ comment PDF (QLPLYK_88, 146, #4350) | ngoài phạm vi |
| PL-8 | Không sinh lá 255 ký tự và lá độ dài từ khóa | 256 là mốc spec; Q-HKG-77 đã hỏi chung |

---

## 9. Tổng

Mẫu phiếu 89 · Phiếu - Danh sách & form 123 · Phiếu - Biểu quyết & kết quả 79 · Phiếu trong phiên 65 · **tổng 356 TC + 4 charter**. Priority: P0 31 · P1 126 · P2 154 · P3 45. Ghi nhận/PENDING 121 · ⚠0 7 · lane security 16 · có Observed 91 · Spec mismatch 11.

## 10. ⚠ CHỖ HỞ — câu hỏi mới (nối tiếp Q-HKG-166)

**Q-HKG-167…186** — Q-HKG-174 (nhãn trạng thái) **đóng ngay khi duyệt → D-28**, không vào `pending/`; còn **19 câu** dưới đây, cộng **Q-HKG-187** mở từ Jordan W5 #96 = 20 câu. Đã ghi vào `pending/README.md` 2026-10-08 sau khi QA chốt Jordan W5.

| Q | Câu hỏi | Ảnh hưởng | Hỏi ai |
|---|---|---|---|
| Q-HKG-167 | Bộ quyền phiếu trên iMeeting: spec tách Quản lý mẫu phiếu / Tạo / Sửa / Xóa mẫu, Quản lý phiếu / Xem tất cả / Điều hành tất cả / Tạo / Sửa / Xóa / Sao chép phiếu (#4048). Các quyền này gán cho vai trò nào (Quản trị, Lãnh đạo, Cán bộ)? Lãnh đạo xem `/admin/surveys` chỉ đọc theo quyền gì? Không có màn phân quyền (Q-HKG-45) thì dựng tài khoản chia quyền lẻ thế nào? | MP_04, MP_05, MP_06, PLQ_02, PLQ_04, PLQ_05, PLQ_06, PLQ_07, PLP_33 · 9 TC | BA / Dev |
| Q-HKG-168 | Tiêu đề mẫu phiếu / phiếu vượt 256 ký tự: MPLYK_16 «cắt từ khoảng trắng gần ký tự 256 nhất» ≠ MPLYK_37/58 «bỏ các ký tự sau 256». UI đang chặn gõ ở 256 (maxlength). Dán chuỗi dài thì kỳ vọng là gì? | MP_27, MP_28, PLQ_44, PLQ_122 · 4 TC | BA |
| Q-HKG-169 | Trùng tiêu đề mẫu phiếu: có so không phân biệt HOA/thường, sau khi cắt khoảng trắng, có dấu/không dấu? Phiếu (không phải mẫu) có kiểm trùng tiêu đề không? | MP_24, MP_59, PLQ_45 · 3 TC | BA |
| Q-HKG-170 | Giới hạn nội dung phiếu: số vấn đề tối đa; số phương án tối thiểu / tối đa của Chọn 1 và Chọn nhiều; độ dài Mô tả, Nội dung biểu quyết, phương án; hai phương án trùng chữ; khi biểu quyết — Chọn nhiều không chọn gì, bỏ trống một vấn đề thì có gửi được không? | MP_30, MP_37, MP_39, MP_40, MP_46, PLB_28, PLB_29 · 7 TC | BA |
| Q-HKG-171 | Xóa vấn đề cuối cùng của mẫu / phiếu: nút xóa có bị ẩn không; nếu xóa được thì Lưu báo gì? | MP_44 · 1 TC | BA |
| Q-HKG-172 | Phiếu tạo từ mẫu là bản sao hay liên kết? Sửa / xóa mẫu có ảnh hưởng phiếu đã tạo không? Xóa mẫu đang được dùng có bị chặn không? | MP_62, MP_76 · 2 TC | Dev |
| Q-HKG-173 | Chữ đúng các thông báo: xóa mẫu («Xóa thành công» hay «Đã xóa thành công»), cập nhật mẫu, trạng thái danh sách trống, xóa phiếu đang biểu quyết (UI ≠ QLPLYK_228), tiêu đề popconfirm. Chấm theo chữ nào? | MP_12, MP_55, MP_70, PLQ_21, PLQ_111 · 5 TC | BA |
| Q-HKG-175 | Thời gian biểu quyết (giờ, phút): UI báo «1–99999» — đơn vị là giờ hay phút, có là giới hạn chính thức không? Phút > 59 chặn hay quy đổi? Không chọn radio nào thì phiếu chạy không giới hạn hay bị chặn? | PLQ_50, PLQ_51, PLQ_52, PLQ_53, PLQ_54, PLB_53 · 6 TC | BA / Dev |
| Q-HKG-176 | Thời điểm kết thúc: định dạng chuẩn («DD/MM/YYYY HH:mm» trên UI ≠ «giờ:phút ngày-tháng-năm» trong spec); biên sát giờ hiện tại; Thời gian biểu quyết tính từ lúc Chạy hay lúc Hoàn thành; thời điểm đã qua khi bấm Chạy thì sao? | PLQ_59, PLQ_61, PLB_08 · 3 TC | BA |
| Q-HKG-177 | Tệp đính kèm phiếu: danh sách định dạng (QLPLYK_77 ≠ PBQCHPH_42; popup hiện cho cả video), dung lượng 50MB tính 1024² hay 10⁶ (Q-HKG-26), chữ thông báo; có dùng chung popup với tài liệu phiên không? | PLQ_76, PLQ_77, PLQ_78 · 3 TC | BA / Dev |
| Q-HKG-178 | Thành phần phiếu: build có «Người điều hành», spec QLPLYK_74 có «Người theo dõi» — là một? Đồng bộ từ phiên đưa vai trò nào vào đâu (Hỗ trợ, khách mời, đơn vị)? Tự cập nhật khi thành phần phiên đổi? Một người hai vai? Lưu nháp khi thiếu thành phần? | PLQ_71, PLQ_72, PLQ_90, PLP_18, PLP_19, PLP_20, PLP_22 · 7 TC | BA |
| Q-HKG-179 | Sửa phiếu Đang biểu quyết: những trường nào được sửa (thành phần, thời gian, nội dung)? Bỏ người đã gửi thì phiếu của họ tính sao? Rút thời gian xuống dưới thời gian đã chạy thì sao? | PLQ_101, PLQ_102, PLQ_103 · 3 TC | BA |
| Q-HKG-180 | Nút trên dòng phiếu theo vai trò × trạng thái: người điều hành (không phải người tạo) ở `/admin/surveys` chỉ thấy Xem (Observed) — spec QLPLYK_6 cho Chạy / Sao chép; Bản nháp hiện nút gì; ai được Xóa phiếu Đã công bố? | PLQ_11, PLQ_17 · 2 TC | BA |
| Q-HKG-181 | Biểu quyết theo đơn vị / nhóm: chọn đơn vị thì trưởng hay đại diện đơn vị biểu quyết; trên iMeeting ai là trưởng đơn vị; có Nhóm không; tài khoản test nào dùng được? | PLQ_68, PLQ_69, PLB_68, PLB_69, PLB_70, PLB_71 · 6 TC | BA / Dev |
| Q-HKG-182 | Phiếu trong phiên × trạng thái phiên: chạy phiếu khi phiên mới Công bố / nội dung chưa bắt đầu có được không (Observed: được)? Hủy / xóa / kết thúc phiên khi phiếu đang chạy thì phiếu ra sao? Phiếu còn gắn phiên hay về «Độc lập»? | PLP_37, PLP_43, PLP_56, PLP_57, PLP_58, PLP_64 · 6 TC | BA |
| Q-HKG-183 | Ngăn kéo «Chọn từ danh sách phiếu» liệt kê phiếu nào (Bản nháp, Hoạt động, phiếu của người khác, phiếu đã gắn phiên khác)? Chọn nhiều phiếu một lần được không? | PLP_07, PLP_10 · 2 TC | BA |
| Q-HKG-184 | Chưa xác nhận tham gia (D-04): build ẩn hẳn nút, spec (QLPLYK_240, PLYKCT_57) hiện nút rồi cảnh báo — chấm theo bên nào? Phiếu của phiên ở «Phiếu của tôi» có cùng luật chặn không? Người nhận ủy quyền biểu quyết thì phiếu ghi cho ai? | PLP_35, PLP_46, PLP_50 · 3 TC | BA |
| Q-HKG-185 | Chạy / Kết thúc / Công bố không có hộp xác nhận và không hoàn tác (Observed). Có cần hộp xác nhận không? Phiếu Kết thúc có mở lại được không? | PLB_56, PLB_63 · 2 TC | BA / PO |
| Q-HKG-186 | Kết quả: % tính trên tổng thành phần hay trên số đã biểu quyết, làm tròn mấy chữ số? «Cho phép xem kết quả chi tiết» Tắt thì người tạo / người có quyền điều hành tất cả còn thấy chi tiết không (QLPLYK_108 ≠ PBQCHPH_16)? | PLB_41, PLB_66 · 2 TC | BA |
| Q-HKG-187 | Báo vắng sau khi đã gửi phiếu của phiên: có cho Báo vắng không? Phiếu đã gửi còn được tính vào kết quả không? (Jordan W5 #96) | PLP_65 · 1 TC | BA |

**Dùng lại câu đã mở** (thêm ID wave 5 vào «Điền vào» của câu đó, không tạo mã mới — R-29):

| Q | Case wave 5 |
|---|---|
| Q-HKG-26 | PLQ_78, PLQ_79 · 2 TC |
| Q-HKG-42 | PLP_51 · 1 TC · L-02: Bắt đầu phiên không sinh request — chặn lá trong phòng họp |
| Q-HKG-55 | MP_17, PLQ_33, PLQ_97, PLB_17 · 4 TC |
| Q-HKG-68 | MP_52, MP_53, PLQ_96 · 3 TC |
| Q-HKG-72 | MP_09, PLQ_34 · 2 TC |
| Q-HKG-76 | MP_13, PLQ_123 · 2 TC |
| Q-HKG-81 | MP_77, PLB_76 · 2 TC |
| Q-HKG-85 | MP_14, MP_85, PLQ_23 · 3 TC |
| Q-HKG-110 | PLB_68 · 1 TC |
| Q-HKG-112 | PLP_39 · 1 TC |
| Q-HKG-132 | PLQ_80 · 1 TC |
| Q-HKG-145 | PLQ_74 · 1 TC |
| Q-HKG-154 | PLP_23 · 1 TC |

**Chặn diện rộng cần biết trước khi chạy:**
- **§13 câu 2 (D-04 mục 1)** — nếu giữ `BLOCKED` mặc định cho chạy phiếu trong phiên thì gần hết PLP UC-05, UC-06 không chạy.
- **L-02 (#7982)** — phòng họp Đang diễn ra không dựng được: PLP_51, PLP_58 `BLOCKED`.
- **Q-HKG-167** — không có tài khoản chia quyền lẻ: MP_04–MP_06, PLQ_04–PLQ_07, PLP_33 `BLOCKED`.
- **Q-HKG-181** — không có trưởng đơn vị / nhóm: PLB UC-09 `BLOCKED`.

## 11. Thứ tự sinh & dữ liệu

- Sinh **MP → PLQ → PLB → PLP** (PLQ dùng mẫu của MP; PLB dùng phiếu Hoạt động của PLQ; PLP dùng vòng đời của PLB).
- Hằng số và hàm dựng chung tách `tc-data/_w5.js` (theo khuôn `_w4.js`), dữ liệu case `mp.js` · `plq.js` · `plb.js` · `plp.js`; thêm 4 sheet vào `xuat-testcase-excel.js`.
- Case nhiều người (người tạo ↔ người điều hành ↔ người biểu quyết) dùng phiên trình duyệt riêng, mỗi bước ghi rõ đang ở tài khoản nào.
- Case hết giờ / tới thời điểm (PLB_06, PLB_53, PLB_54) đặt mốc ngắn nhất được phép rồi chờ; ghi thời gian chờ vào evidence.

## 12. Charter

| Charter | Sheet | Khám phá | Bằng cách | Để phát hiện | Không đụng | Timebox |
|---|---|---|---|---|---|---|
| ET-W5-MP | Mẫu phiếu | form mẫu, loại biểu quyết, vấn đề / phương án | đổi loại nhiều lần, nhân bản rồi sửa bản gốc / bản sao, sửa mẫu khi form phiếu đang mở mẫu đó, phân trang | phương án mất / lặp khi đổi loại, bản sao dính bản gốc, form phiếu giữ nội dung cũ | lane security | 30 phút |
| ET-W5-PLQ | Phiếu - Danh sách & form | form phiếu, lưới theo trạng thái | đổi radio thời gian qua lại, chọn mẫu sau khi nhập tay, Lưu nháp ↔ Hoàn thành nhiều vòng, F5 ở `command=Edit`, DevTools Network | dữ liệu mất khi đổi radio, nút sai trạng thái, request lỗi không báo | tệp > 100MB lên server dùng chung | 30 phút |
| ET-W5-PLB | Phiếu - Biểu quyết & kết quả | vòng đời phiếu độc lập | 2–3 người biểu quyết song song, kết thúc / hết giờ đúng lúc đang gửi, đổi công tắc Cho phép xem khi đã có phiếu gửi, theo dõi thông báo chuông | kết quả lệch, phiếu gửi sau Kết thúc vẫn tính, % sai, thiếu thông báo | lane perf | 45 phút |
| ET-W5-PLP | Phiếu trong phiên | tab Phiếu, panel Quản trị, màn chờ | đổi thành phần phiên khi phiếu đang chạy, xác nhận / hủy xác nhận giữa chừng, mở song song panel chu_tri và màn chờ thanh_vien | người ngoài phiên biểu quyết được, phiếu không cập nhật thành phần, panel không làm mới | lane security, fixture `QA-AUTOTEST-FIX-QC*` | 45 phút |

Mỗi charter: dọn phiếu / mẫu / phiên ngay sau session (D-01, D-02); phát hiện mới ghi thành TC đề xuất vào CASE-LIST + LESSONS.

## 13. Cần bạn trả lời trước khi sinh — **QA (Trang) đã trả lời và duyệt sinh 2026-10-08**

> **Quyết định:** (1) tách **4 sheet** · (2) bỏ `BLOCKED` mặc định, chấm theo D-04 mục 3 → **D-27** · (3) nhận nhãn của build → **D-28** (đóng Q-HKG-174) · (4) ẩn nút khi chưa xác nhận tham gia: **ghi nhận, chờ Q-HKG-184** · (5) **giữ `⚠0`** cho PLQ_51–PLQ_54, chờ Q-HKG-175 · (6) toast sai chính tả **chấm FAIL** → **D-29** · (7) **đồng ý toàn bộ §8**.

1. **Tách sheet:** 4 sheet — `HKG_MP_` «Mẫu phiếu» · `HKG_PLQ_` «Phiếu - Danh sách & form» · `HKG_PLB_` «Phiếu - Biểu quyết & kết quả» · `HKG_PLP_` «Phiếu trong phiên» — được không? Không tách thì sheet 19 giữ 257 lá trong một sheet.
2. **D-04 mục 1:** khảo sát thấy build đã chạy được phiếu trong phiên. Bỏ `BLOCKED` mặc định, chấm theo luật chặn D-04 mục 3 (sau khi duyệt mình cập nhật `decisions.md`)?
3. **Nhãn trạng thái:** nhận «Hoạt động» thay «Hoàn thành» của spec và «Đã công bố» là biến thể của «Công bố» (D-10 / D-12) — hay chờ Q-HKG-174?
4. **Ẩn nút khi chưa xác nhận tham gia:** chấm là đạt (đã chặn được), hay ghi nhận và chờ Q-HKG-184 (spec muốn có cảnh báo)?
5. **Giờ / phút biểu quyết:** giữ `⚠0` cho PLQ_51–PLQ_54, hay lấy thông báo UI «1–99999» làm biên?
6. **Toast sai chính tả** («Vui điền…», «Công bố kết của của…»): lá PLQ_42, PLB_58 chấm FAIL theo QLPLYK_4 / MPLYK_3 (spec yêu cầu đúng chính tả)?
7. Các đề xuất bỏ / gộp ở §8 — đồng ý hết, hay khôi phục mục nào?
8. Có nhánh nào **thừa** / **thiếu**? Priority đã hợp lý chưa?

Gõ `ok` nếu duyệt nguyên trạng (= tách 4 sheet · bỏ BLOCKED mặc định theo D-04 · nhận nhãn của build · ẩn nút ghi nhận chờ Q-HKG-184 · giữ `⚠0` · toast sai chính tả chấm FAIL · đồng ý §8).
