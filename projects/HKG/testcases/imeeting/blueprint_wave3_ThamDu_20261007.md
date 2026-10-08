# Blueprint wave 3 — Người tham dự: màn chờ · ủy quyền · trong phiên (điều hành, diễn biến) (hệ iMeeting)

> `gen-testcase` mode manual · Morgan · 2026-10-07 · **QA (Trang) duyệt «ok» → sinh 356 TC → Jordan review 127 phát hiện → QA chọn «tất cả» → 402 TC** (MC 104 · UQ 86 · DHP 112 · DBP 100).
> Review: `JORDAN-REVIEW_wave3_20261007.md`. Case thêm sau review nằm ở UC cuối mỗi sheet «Bổ sung sau review Jordan W3» (ID nối cuối để ID cũ và tiên quyết trỏ chéo không xê dịch).
> Kế hoạch: `KE-HOACH-PHAM-VI_20261006.md` §4 wave 3 = sheet 13 Màn chờ · 14 Ủy quyền · 15 Phòng họp — điều hành (tách 2 sheet: Điều hành · Diễn biến).
> Cây sinh từ `tc-data/w3-plan.js` (ID và số đếm lấy từ file đó — R-53). Render lại: `node tc-data/w3-render-blueprint.js`.

## 0. Nguồn & dấu vân tay

| Nguồn | Nội dung | Source Type |
|---|---|---|
| `[Test report - Meeting] Màn hình chờ.xlsx` — sheet Màn thông tin (MTT_x) · Màn nội dung (NDPH_x) · Màn thành phần tham dự (TPTDc_x) | màn chờ, xác nhận, báo vắng, ủy quyền, thành phần, nội dung | FSD (report khách — UI cũ) |
| `[Test Report - Meeting] Màn hình tham dự phiên họp.xlsx` — sheet Điều hành phiên họp (DHPH_x) · Diễn biến phiên họp (DBPH_x) · Thành phần tham dự (TPTD_x) | vào phòng, bắt đầu/kết thúc, gia hạn, điểm danh, thêm/xóa thành phần, diễn biến, phát biểu | FSD (report khách — UI cũ) |
| `Thao tác cho từng thành phần tham gia.xlsx` («Thao tác màn hình chờ» R3–R9) · `Phân tích nghiệp vụ tham gia cuộc họp.docx` («Phân tích ủy quyền» R4–R15) · `Module Họp Không Giấy.xlsx` (UseCase Màn hình chờ) · Note demo 20.11.2024, Note Ủy quyền 18.09.2024, Note Họp không giấy | quyền theo vai trò, 2 kiểu ủy quyền, đại diện đơn vị | BR / biên bản demo |
| `README.md` §4.3 · `decisions.md` D-04, D-22, D-24, D-25 | ủy quyền mới được biểu quyết, tài khoản, quyền duyệt/công bố | BR đã chốt |
| Khảo sát UI iMeeting 2026-10-06/07 — `survey-wave3.js`, `probe-w3-attendee-types.js`, `survey-participant-imeeting.js`, `survey-room-toolbar.js` | control, nhãn, nút theo vai trò | **Observed** — không tự dùng để chấm Fail |
| `checklist_case_theo_loai_control.md` | case bắt buộc theo control (giữ nguyên toàn bộ) | Checklist |

**Dấu vân tay khảo sát (E-02):** `https://hopkhonggiay.ddns.net` · 2026-10-06/07 · 8 alias (`admin_A`, `chu_tri`, `thu_ky`, `thanh_vien`, `ho_tro`, `quan_ly`, `nguoi_duyet_tl`, `nguoi_uy_quyen`) · phiên `QA-AUTOTEST W3KS <RUN_ID>` tạo và dọn trong script (D-01/D-02).
⚠ **Thư mục `results/survey-wave3-*` không có trên máy render blueprint này** (gitignore, chạy ở máy khác). Mọi dòng `[Observed …]` dưới đây lấy từ ghi chú trong `w3-plan.js`; muốn trích ảnh làm bằng chứng thì lấy từ máy đã chạy khảo sát hoặc chạy lại `survey-wave3.js`.

**Quan sát UI (Observed, theo ghi chú plan):**

| Màn | Quan sát |
|---|---|
| Màn chờ | mở từ thẻ phiên ở Trang chủ, URL `/admin/scheduler?meetingId=…` · tiêu đề, ngày-giờ, badge «Công bố» · menu trái 6 mục · nút **Xác nhận tham gia · Ủy quyền thay mặt · Báo vắng** · người không được mời mở URL → `/auth/unauthorized` · Trạng thái «Chưa phản hồi» ngay sau công bố · giờ lệch 7 tiếng (xem HKG_TSP_77) |
| Báo vắng | popup «Lý do vắng mặt», nhãn «Lý do vắng mặt *», ô «Nhập lý do», nút Gửi · Hủy · X |
| Thành phần tham dự (màn chờ) | ô «Tìm kiếm theo tên» · bộ đếm «Tổng · Tham gia x/N · Vắng mặt y/N · Chưa phản hồi z/N» · **chưa thấy ô lọc vai trò** |
| Lịch họp cá nhân | chú thích Tham gia · Chưa phản hồi · Vắng mặt · Được ủy quyền |
| Ủy quyền thay mặt | ngăn kéo «Ủy quyền thay mặt cá nhân»: X, Lưu, ô tìm + nút tìm, 2 mục gập «Đã ủy quyền (n)» · «Danh sách cá nhân/đơn vị có thể ủy quyền (n)» — **danh sách «Không có dữ liệu»** (Q-HKG-108) |
| Lịch họp đơn vị | `quan_ly` **không thấy** phiên đơn vị được mời (Q-HKG-110) |
| Phòng họp | «Tham gia phiên họp» → URL `&join=1` · header tiêu đề, ngày, giờ, đồng hồ, badge · panel Diễn biến, Điểm danh · thanh công cụ đáy, icon **không tooltip** · chưa Xác nhận thì không có nút vào phòng · chu_tri có panel Điều hành + «Bắt đầu phiên họp» · nội dung «Chưa diễn ra» khi phiên chưa bắt đầu · «Chỉnh sửa thời gian» chỉ thấy **biểu tượng bánh răng** · panel Thành phần có 2 nút bàn tay chưa rõ nghĩa · chưa thấy nút Thêm thành phần (Q-HKG-113) |
| Diễn biến | tiêu đề + ngày · Tìm · Trình chiếu · Mở rộng · X · «Hiện tại chưa có diễn biến nào để hiển thị.» · nút Làm mới diễn biến · thanh_vien/ho_tro có ô «Nhập nội dung phát biểu…» |

**Ngoài phạm vi wave 3:** tài liệu phiên, tài liệu cá nhân, ghi chú (wave 4) · phiếu biểu quyết trong phiên (wave 5 — UQ chỉ giữ chỗ D-04) · sơ đồ chỗ ngồi, giấy mời, kết luận (wave 6) · nhắn tin, hỗ trợ, lịch họp đầy đủ (wave 7). Màn chờ chỉ kiểm khối «Tài liệu / Phiếu thuộc nội dung» có hiển thị (MC_90).

## 1. Quy ước chung cho cả wave

- **Dữ liệu (R-38):** mỗi case luồng/logic tạo **phiên mới** trong case, tiêu đề `QA-AUTOTEST <MÃ> <RUN_ID>` (hậu tố đứng sau `<RUN_ID>` — R-54), thành phần chuẩn bên dưới, 2 nội dung `ND1 QA` · `ND2 QA` khi case cần nội dung. Không dùng `QA-AUTOTEST-FIX-QC`, `FIX-QC2`, `SEED-KEEP-SOURCE` cho case có bước đổi trạng thái tham dự.
- **Dựng phiên Công bố:** như wave 2 (`_w2.js` `DUNG_CB`: admin tạo → Gửi Duyệt → `quan_ly` Công bố), tiên quyết `PRE_CB` «Đã chạy HKG_VDP_08 và PASS» (Jordan W2 #3). Phiên **Đang diễn ra**: giờ bắt đầu = hiện tại, `chu_tri` vào phòng → «Bắt đầu phiên họp».
- **Thành phần chuẩn (D-22):** Chủ trì `chu_tri` · Thư ký `thu_ky` · Người tham gia `thanh_vien` + đơn vị «Phòng Công nghệ thông tin» (khi case cần đơn vị) · Người hỗ trợ `ho_tro`. Không mời: `nguoi_uy_quyen` (người nhận ủy quyền), `nguoi_duyet_tl` (thêm trong phòng / người thứ 3 — trừ case cần người tham gia thứ hai làm đối chứng: UQ_04, UQ_26, UQ_55, DBP_42, DBP_56). `quan_ly` có role «Quản lý lịch của đơn vị» (D-22) và được gán QL lịch Phòng Công nghệ thông tin ở `/admin/organization-unit-calendar-managers` (D-26 — bước dựng môi trường một lần; quyền Công bố là chuyện khác, D-24).
- **Diễn biến, đăng ký phát biểu, lý do:** nội dung tự sinh mang `QA-AUTOTEST … <RUN_ID>`, nằm trong phiên của case → dọn cùng phiên.
- **Sau case (D-01, D-02):** phiên Công bố → Hủy phiên họp → Xóa; phiên Đang diễn ra / Hoàn thành → `SC_CHAY` của wave 2 — **chưa được chứng minh, Q-HKG-106**; ủy quyền tạo trong case mất theo phiên. Tìm lại `QA-AUTOTEST <MÃ> <RUN_ID>` → 0 dòng, còn → `CLEANUP_FAILED`.
- **Bảo mật (R-43):** case `[security]` chỉ chạy khi gọi tên lane security trong lượt chạy.
- **Chữ thông báo (R-20, R-32):** spec (UI cũ) chưa đối chiếu được với UI → case gốc chữ gắn `[PENDING Q-HKG-107]`, các case khác chấm hành vi (không đổi trạng thái / nút khóa), không chấm chữ.
- **Spec UI cũ:** case ghi `[Spec UI cũ]` (F5 về mục Thông tin, vào phòng chỉ sau khi bắt đầu) chấm theo spec nhưng lệch UI thì ghi «Spec mismatch», không tự kết luận bug.
- **Dữ liệu thăm dò (K-02):** chuỗi 5.000 ký tự, HTML `</table><b>…</b>`, emoji, `%` `_` là dữ liệu sinh, bắt buộc có. 5.000 **không phải ngưỡng** — chỉ là mẫu dài để ghi nhận hệ lưu đủ/cắt/báo lỗi; chấm Pass/Fail chờ Q-HKG-117.
- **Priority:** P0 xác nhận / báo vắng / ủy quyền / đồng ý thành công, vào phòng, thêm diễn biến, đăng ký – duyệt phát biểu, chặn người không được mời và chưa đăng nhập, API trái quyền · P1 BR chính, quyền theo vai trò, chuyển trạng thái phụ · P2 hành vi thường · P3 giao diện / bàn phím / ghi nhận.

---

## 2. Sheet «Màn chờ» — prefix `HKG_MC_` — **104 TC**

### 2.1 Business rule

| BR | Nội dung | Nguồn |
|---|---|---|
| MC-BR01 | Thành phần được mời mở màn chờ từ Trang chủ / Lịch cá nhân / URL; người không được mời và chưa đăng nhập không xem được | MTT_3 · mục 17, 19 |
| MC-BR02 | Chủ trì, thư ký, người tham dự, hỗ trợ có Xác nhận tham gia · Ủy quyền thay mặt · Báo vắng; người duyệt tài liệu chỉ xem; khách mời xem + xác nhận / báo vắng | Thao tác màn hình chờ R3–R9 · MTT_1–5 |
| MC-BR03 | Xác nhận tham gia → «Tham gia», từ Vắng mặt hoặc Đã ủy quyền đều chuyển được (ủy quyền bị hủy) | MTT_31–33 |
| MC-BR04 | Báo vắng bắt buộc lý do (trống / toàn khoảng trắng = lỗi), lý do không giới hạn, HTML hiện dạng text, trim; từ Tham gia / Đã ủy quyền đều chuyển được | MTT_20–39 |
| MC-BR05 | Người tạo phiên và QLLDV nhận thông báo kèm lý do vắng | Note Họp không giấy |
| MC-BR06 | Thành phần tham dự: bộ đếm theo trạng thái, đơn vị tính 1; lọc trạng thái, lọc vai trò (chọn 1), tìm theo tên (cả tên đơn vị), F5 về mục Thông tin | TPTDc_1–32 |
| MC-BR07 | Mục Nội dung: tiêu đề, thời gian, chương trình; thành phần của nội dung | NDPH_1–37 |

**Spec mismatch (UI cũ ↔ iMeeting):** chưa thấy ô lọc vai trò (MC_67) · F5 về mục Thông tin chưa đối chiếu (MC_07, 73) · chữ thông báo (Q-HKG-107) · nhãn trạng thái sau báo vắng (Q-HKG-111).

### 2.2 Cây

```
SHEET: Màn chờ          prefix HKG_MC          104 TC + 1 charter
│
├─ UC-01  Mở màn chờ & quyền xem ......................................... 17
│  ├─ [CL]  Happy path & giao diện chung (mục 1, 17) ...................... 8
│  │   ├─ thanh_vien mở màn chờ từ thẻ phiên ở Trang chủ: URL /admin/scheduler?meetingId=…, tiêu đề, ngày-giờ, badge «Công bố», menu trái 6 mục, nút Xác nhận tham gia · Ủy quyền thay mặt · Báo vắng ... MC_01 P0  ★happy · MTT_3 · [Observed 2026-10-07]
│  │   ├─ Mở màn chờ từ Lịch họp cá nhân (bấm sự kiện) → đúng phiên ....... MC_02 P1  ★happy · Note demo 20.11.2024
│  │   ├─ Mở màn chờ bằng URL trực tiếp ?meetingId= → đúng phiên .......... MC_03 P2  mục 17
│  │   ├─ Tổng thể giao diện màn chờ (bố cục, font, chính tả) ............. MC_04 P3  MTT_7
│  │   ├─ Tab / Shift+Tab qua menu trái và 3 nút theo thứ tự .............. MC_05 P3  mục 1
│  │   ├─ Zoom 80% / 200% không vỡ màn chờ ................................ MC_06 P3  mục 1
│  │   ├─ F5 khi đang ở một mục → quay về mục Thông tin (theo spec) ....... MC_07 P3  NDPH_28 · NDPH_35 · [Spec UI cũ]
│  │   └─ Nút Đóng (X) màn chờ → đóng panel, về màn trước ................. MC_08 P3  [Observed]
│  └─ [AUTHZ]  Vai trò × màn chờ (Thao tác màn hình chờ R3–R9) ............ 9
│      ├─ chu_tri: xem đủ + Xác nhận tham gia · Ủy quyền thay mặt · Báo vắng ... MC_09 P1  MTT_1
│      ├─ thu_ky: như chu_tri ............................................. MC_10 P1  MTT_2
│      ├─ ho_tro: xem + Xác nhận · Ủy quyền · Báo vắng .................... MC_11 P1  MTT_4
│      ├─ nguoi_duyet_tl (gán duyệt tài liệu): chỉ xem, không có Xác nhận / Báo vắng — ghi nhận ... MC_12 P2  Thao tác màn hình chờ R3 · [PENDING Q-HKG-49]
│      ├─ Khách mời xem + Xác nhận / Báo vắng — chưa có tài khoản ......... MC_13 P2  MTT_5 · [PENDING Q-HKG-01]
│      ├─ Người không được mời mở URL màn chờ → không xem được thông tin phiên ... MC_14 P0  mục 19 IDOR · [Observed nguoi_uy_quyen → /auth/unauthorized]
│      ├─ Chưa đăng nhập mở URL màn chờ → về đăng nhập, không lộ dữ liệu ... MC_15 P0  R-14
│      ├─ Màn chờ của phiên Đã hủy — còn nút thao tác không — ghi nhận .... MC_16 P2  [PENDING Q-HKG-115]
│      └─ Màn chờ của phiên Hoàn thành — chỉ xem — ghi nhận ............... MC_17 P2  [PENDING Q-HKG-115]
│
├─ UC-02  Mục Thông tin .................................................. 8
│  └─ [CL]  Thông tin phiên họp · người tham dự · nội dung (mục 17) ....... 8
│      ├─ Thông tin phiên họp: Chủ trì, Thư ký, Địa điểm, Thời gian bắt đầu/kết thúc «HH:mm ngày DD/MM/YYYY», Người tạo khớp dữ liệu đã tạo ... MC_18 P1  MTT_8 · [Observed lệch 7 giờ — xem HKG_TSP_77]
│      ├─ Giấy mời: phiên không có giấy mời → ô trống, không lỗi (có giấy mời: wave 6) ... MC_19 P3  MTT_8
│      ├─ Tiêu đề phiên 500 ký tự → không vỡ header màn chờ ............... MC_20 P3  mục 17
│      ├─ Gập / mở từng khối (mũi tên) → nội dung khác giữ nguyên ......... MC_21 P3  [Observed]
│      ├─ Thông tin người tham dự: Người tham dự = tên mình, Trạng thái «Chưa phản hồi» ngay sau công bố ... MC_22 P1  MTT_9 · [Observed]
│      ├─ Thông tin người tham dự: chưa ủy quyền / chưa báo vắng → không hiện Người được ủy quyền, Lý do vắng mặt ... MC_23 P3  MTT_9
│      ├─ Nội dung phiên họp: liệt kê đủ 2 nội dung «Tên — giờ bắt đầu – giờ kết thúc ngày …» đúng thứ tự ... MC_24 P2  MTT_10
│      └─ Phiên không có nội dung → khối Nội dung trống, không lỗi ........ MC_25 P3  MTT_10
│
├─ UC-03  Xác nhận tham gia .............................................. 10
│  └─ [ST]  Chưa phản hồi / Vắng mặt / Đã ủy quyền → Tham gia ............. 10
│      ├─ thanh_vien Xác nhận tham gia → trạng thái «Tham gia», nút Xác nhận ẩn, hiện «Tham gia phiên họp» ... MC_26 P0  ★happy · MTT_31 · [Observed thu_ky 2026-10-07]
│      ├─ chu_tri thấy thanh_vien «Tham gia» ở mục Thành phần tham dự, bộ đếm Tham gia tăng 1 ... MC_27 P1  MTT_31 · TPTDc_25
│      ├─ Đã Báo vắng → Xác nhận tham gia → «Tham gia», lý do vắng không còn ... MC_28 P1  MTT_32
│      ├─ Đã ủy quyền (người nhận chưa phản hồi) → Xác nhận tham gia → ủy quyền bị hủy, người nhận mất phiên trên lịch ... MC_29 P1  MTT_33 · [PENDING Q-HKG-112]
│      ├─ Bấm Xác nhận tham gia 2 lần thật nhanh → 1 lần, không lỗi ....... MC_30 P2  [EG]  mục 13.1
│      ├─ Xác nhận ở 2 tab cùng lúc → trạng thái nhất quán, không 5xx ..... MC_31 P3  [EG]  mục 18
│      ├─ Xác nhận rồi F5 → vẫn «Tham gia» ................................ MC_32 P2  mục 2.1
│      ├─ Xác nhận có hộp thoại xác nhận / toast hay không — ghi nhận ..... MC_33 P3  Note demo 20.11.2024 «bỏ thông báo xác nhận»
│      ├─ Lịch họp cá nhân: sự kiện đổi theo chú thích «Tham gia» sau khi xác nhận ... MC_34 P2  [Observed chú thích Tham gia · Chưa phản hồi · Vắng mặt · Được ủy quyền]
│      └─ Xác nhận khi phiên đã Đang diễn ra → được, vào phòng được — ghi nhận ... MC_35 P2  [PENDING Q-HKG-115]
│
├─ UC-04  Báo vắng ....................................................... 22
│  ├─ [CL]  Popup «Lý do vắng mặt» (mục 2.10, 14) ......................... 15
│  │   ├─ Mặc định popup: tiêu đề «Lý do vắng mặt», nhãn «Lý do vắng mặt *», ô trống «Nhập lý do», nút Gửi · Hủy · X ... MC_36 P2  MTT_20 · [Observed 2026-10-07]
│  │   ├─ Để trống → Gửi → báo «Lý do vắng mặt không được để trống», không đổi trạng thái ... MC_37 P1  MTT_21 · MTT_37 · [chữ: PENDING Q-HKG-107]
│  │   ├─ Toàn khoảng trắng → như để trống ................................ MC_38 P2  MTT_22
│  │   ├─ Chữ có dấu, số, ký tự đặc biệt `Ốm 1234 !@#$%^&*()` → nhận, hiển thị đúng ... MC_39 P3  MTT_23–25
│  │   ├─ Thẻ HTML `</table><b>vắng</b>` → hiển thị dạng text ............. MC_40 P2  MTT_27 · mục 20 #1
│  │   ├─ Khoảng trắng đầu/cuối → tự cắt .................................. MC_41 P3  MTT_28
│  │   ├─ Lý do 5.000 ký tự (spec «không giới hạn») — ghi nhận lưu đủ, không cắt im lặng ... MC_42 P3  MTT_26 · [PENDING Q-HKG-117]
│  │   ├─ Lý do nhiều dòng → giữ xuống dòng khi hiển thị .................. MC_43 P3  mục 2.10
│  │   ├─ Lý do có emoji 📢 — ghi nhận ..................................... MC_44 P3  [PENDING Q-HKG-85]
│  │   ├─ Dán (Ctrl+V) lý do → như gõ tay ................................. MC_45 P3  MTT_29
│  │   ├─ Lý do trùng lần trước → cho phép ................................ MC_46 P3  MTT_30
│  │   ├─ Nhập lý do → Hủy → giữ trạng thái cũ ............................ MC_47 P2  MTT_38
│  │   ├─ Nhập lý do → X → giữ trạng thái cũ .............................. MC_48 P2  MTT_39
│  │   ├─ Esc / bấm ra ngoài popup — ghi nhận ............................. MC_49 P3  [PENDING Q-HKG-68]
│  │   └─ Bấm Gửi 2 lần nhanh → 1 lần ..................................... MC_50 P3  [EG]  mục 13.1
│  └─ [ST]  Chưa phản hồi / Tham gia / Đã ủy quyền → Vắng mặt ............. 7
│      ├─ thanh_vien Báo vắng với lý do → trạng thái vắng, hiện lý do vắng mặt ... MC_51 P0  ★happy · MTT_34 · [nhãn: PENDING Q-HKG-111]
│      ├─ Đã Tham gia → Báo vắng → vắng mặt, nút Tham gia phiên họp ẩn .... MC_52 P1  MTT_35
│      ├─ Đã ủy quyền → Báo vắng → ủy quyền bị hủy (spec MTT) hay bị chặn (UseCase) — ghi nhận ... MC_53 P1  MTT_36 · UseCase Màn hình chờ · [PENDING Q-HKG-112]
│      ├─ chu_tri thấy thanh_vien Vắng mặt + lý do khi mở chi tiết ở Thành phần tham dự ... MC_54 P1  TPTDc_31
│      ├─ Báo vắng rồi F5 → giữ trạng thái và lý do ....................... MC_55 P2  mục 2.1
│      ├─ Người tạo phiên (admin) nhận thông báo kèm lý do vắng ........... MC_56 P1  Note Họp không giấy «thông báo và lý do vắng tới người tạo cuộc họp và QLLDV»
│      └─ Lịch họp cá nhân: sự kiện đổi theo chú thích «Vắng mặt» ......... MC_57 P2  [Observed chú thích]
│
├─ UC-05  Mục Thành phần tham dự ......................................... 28
│  ├─ [CL]  Bộ đếm, lọc trạng thái, lọc vai trò, chi tiết (mục 15, 17) .... 16
│  │   ├─ Mặc định: ô «Tìm kiếm theo tên», bộ đếm «Tổng: N · Tham gia: x/N · Vắng mặt: y/N · Chưa phản hồi: z/N», danh sách người · vai trò · trạng thái ... MC_58 P1  ★happy · TPTDc_2 · [Observed 2026-10-07]
│  │   ├─ Bộ đếm sau 1 Tham gia + 1 Vắng mặt: Tham gia 1/N, Vắng mặt 1/N, Chưa phản hồi N−2/N; đơn vị tính 1, không đếm người trong đơn vị ... MC_59 P1  [EP]  TPTDc_24–27
│  │   ├─ Bấm «Tham gia» → chỉ người Tham gia, nút đang chọn có nền nhạt ... MC_60 P2  TPTDc_25
│  │   ├─ Bấm «Vắng mặt» → chỉ người Vắng mặt ............................. MC_61 P2  TPTDc_26
│  │   ├─ Bấm «Chưa phản hồi» → chỉ người chưa phản hồi ................... MC_62 P2  TPTDc_27
│  │   ├─ Bấm «Tham gia» khi 0 người → «Không có giá trị hợp lệ» .......... MC_63 P3  TPTDc_28 · [chữ: PENDING Q-HKG-107]
│  │   ├─ Bấm «Tổng» → đủ lại danh sách ................................... MC_64 P3  TPTDc_24
│  │   ├─ Bấm tên thành phần → popup chi tiết: trạng thái, lý do vắng (nếu có) ... MC_65 P2  TPTDc_31
│  │   ├─ Đóng popup chi tiết bằng Đóng / X ............................... MC_66 P3  TPTDc_32
│  │   ├─ Ô lọc vai trò: mặc định «Chọn tất cả», danh sách Chủ trì · Thư ký · Người tham dự · Đơn vị tham dự · Khách mời · Hỗ trợ — ghi nhận có hay không ... MC_67 P2  TPTDc_12–13 · [Observed chưa thấy ô lọc vai trò]
│  │   ├─ Lọc vai trò «Thư ký» → chỉ thu_ky ............................... MC_68 P2  TPTDc_20
│  │   ├─ Chọn nhiều vai trò → chỉ giữ 1 .................................. MC_69 P3  TPTDc_15
│  │   ├─ Lọc vai trò không có ai (Khách mời) → «Không có giá trị hợp lệ» ... MC_70 P3  TPTDc_20
│  │   ├─ Kết hợp vai trò + trạng thái .................................... MC_71 P3  [DT]  TPTDc_21
│  │   ├─ Kết hợp vai trò + từ khóa ....................................... MC_72 P3  [DT]  TPTDc_22
│  │   └─ F5 khi đang lọc → quay về mục Thông tin (theo spec) ............. MC_73 P3  TPTDc_23 · [Spec UI cũ]
│  └─ [CL]  Ô tìm kiếm theo tên (mục 2.6) ................................. 12
│      ├─ Mặc định trống, placeholder «Tìm kiếm theo tên» ................. MC_74 P3  TPTDc_3 · [Observed]
│      ├─ Tìm `QA-AUTOTEST Thư ký` → đúng 1 dòng .......................... MC_75 P2  ★happy · TPTDc_16
│      ├─ Tìm một phần `Thư` → ra người chứa chuỗi ........................ MC_76 P3  mục 2.6
│      ├─ Tìm `xyz123` → «Không có giá trị hợp lệ» ........................ MC_77 P3  TPTDc_17
│      ├─ Tìm tên đơn vị «Phòng Công nghệ thông tin» → ra đơn vị và thành viên đơn vị ... MC_78 P2  TPTDc_18
│      ├─ Chữ HOA → không phân biệt hoa thường ............................ MC_79 P3  TPTDc_7
│      ├─ Không dấu `thu ky` — ghi nhận ................................... MC_80 P3  [PENDING Q-HKG-76]
│      ├─ Khoảng trắng đầu/cuối → trim .................................... MC_81 P3  TPTDc_8
│      ├─ Ký tự đặc biệt `!@#$` → không lỗi, hiện dạng text ............... MC_82 P3  TPTDc_5 · mục 20 #3
│      ├─ `%` không thành ký tự đại diện .................................. MC_83 P3  [EG]  mục 4.1
│      ├─ Dán từ khóa → như gõ tay ........................................ MC_84 P3  TPTDc_11
│      └─ Xóa từ khóa → danh sách đủ lại .................................. MC_85 P3  mục 4.1
│
├─ UC-06  Mục Nội dung ................................................... 5
│  └─ [CL]  Chi tiết nội dung (NDPH_1–37, trừ tài liệu/phiếu) ............. 5
│      ├─ Chọn ND1 ở menu trái → Tiêu đề, Thời gian bắt đầu/kết thúc «hh:mm ngày dd/mm/yyyy», Chương trình ... MC_86 P1  ★happy · NDPH_2
│      ├─ Phiên 2 nội dung → menu trái liệt kê đủ 2, đúng thứ tự .......... MC_87 P2  NDPH_2
│      ├─ Thành phần tham dự của nội dung: chỉ người gán vào nội dung — ghi nhận ... MC_88 P2  NDPH_3 · [PENDING Q-HKG-102]
│      ├─ Bộ đếm / lọc / tìm của thành phần nội dung hành xử như mục Thành phần tham dự (case gốc HKG_MC_58, 60, 75) ... MC_89 P3  NDPH_9–37
│      └─ Khối «Tài liệu thuộc nội dung», «Phiếu biểu quyết thuộc nội dung» có hiển thị (chi tiết ở wave 4 / 5) ... MC_90 P3  NDPH_4–5
│
├─ UC-07  An toàn thông tin & khác ....................................... 7
│  ├─ [EG]  ATTT (mục 19, lane security) và đồng thời ..................... 4
│  │   ├─ Stored XSS ở lý do vắng → không thực thi khi chu_tri mở chi tiết thành phần ... MC_91 P1  [security]
│  │   ├─ Gọi API báo vắng / xác nhận thay người khác (đổi participant) → bị từ chối ... MC_92 P0  [security]
│  │   ├─ Báo vắng ở tab 1, Xác nhận ở tab 2 → trạng thái cuối nhất quán ... MC_93 P3  mục 18
│  │   └─ Đăng xuất ở tab khác rồi Xác nhận → về đăng nhập, không lộ dữ liệu ... MC_94 P3  mục 19
│  └─ [CL]  Giao diện chung còn lại ....................................... 3
│      ├─ Responsive màn chờ — ghi nhận ................................... MC_95 P3  [PENDING Q-HKG-70]
│      ├─ Trình duyệt hỗ trợ — ghi nhận ................................... MC_96 P3  [PENDING Q-HKG-70]
│      └─ Accessibility màn chờ — ghi nhận ................................ MC_97 P3  [PENDING Q-HKG-70]
│
├─ UC-08  Bổ sung sau review Jordan W3 ................................... 7
│  ├─ [CL]  Thuộc UC-05 Thành phần tham dự — ô tìm (tách MC_82/83, R-51) ... 2
│  │   ├─ Tìm thẻ HTML `<b>Thư</b>` → không lỗi, hiện dạng text ........... MC_98 P3  TPTDc_6 · mục 20 #3
│  │   └─ `_` không thành ký tự đại diện .................................. MC_99 P3  [EG]  mục 4.1
│  ├─ [ST]  Thuộc UC-04 Báo vắng .......................................... 2
│  │   ├─ QL lịch đơn vị nhận thông báo kèm lý do khi thành viên báo vắng ... MC_100 P1  MC-BR05 · D-26
│  │   └─ Đã «Vắng mặt» → Báo vắng lại lý do mới — ghi nhận ............... MC_101 P2  mục 16 ✗ · [PENDING Q-HKG-119]
│  └─ [EG]  Thuộc UC-01 / UC-08 — quyền & ATTT ............................ 3
│      ├─ Người không được mời gửi API Xác nhận tham gia (cURL của thanh_vien, cookie nguoi_uy_quyen) → 4xx ... MC_102 P0  [security]
│      ├─ Thành phần mở URL màn chờ của phiên Chờ duyệt — ghi nhận ........ MC_103 P1  [AUTHZ]  [PENDING Q-HKG-120]
│      └─ Xác nhận → Back → Forward của trình duyệt → vẫn «Tham gia», 1 request ... MC_104 P3  mục 2.1
│
└─ [ET]  Charter ET-W3-MC · 3 vai trò đổi qua lại Xác nhận ↔ Báo vắng ↔ Ủy quyền, đối chiếu bộ đếm ở chủ trì · 30 phút
```

### 2.3 Ma trận phủ theo kỹ thuật

<!-- TECH_MC -->
| UC | EP | BVA | DT | ST | EG | CL | AUTHZ | ET |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| UC-01 Mở màn chờ & quyền xem | – | – | – | – | – | 8 | 9 | 1 (cả sheet) |
| UC-02 Mục Thông tin | – | – | – | – | – | 8 | – | – |
| UC-03 Xác nhận tham gia | – | – | – | 8 | 2 | – | – | – |
| UC-04 Báo vắng | – | – | – | 7 | 1 | 14 | – | – |
| UC-05 Mục Thành phần tham dự | 1 | – | 2 | – | 1 | 24 | – | – |
| UC-06 Mục Nội dung | – | – | – | – | – | 5 | – | – |
| UC-07 An toàn thông tin & khác | – | – | – | – | 4 | 3 | – | – |
| UC-08 Bổ sung sau review Jordan W3 | – | – | – | 2 | 3 | 1 | 1 | – |
<!-- /TECH -->

### 2.4 Bảng happy path

| UC | Dạng đầu vào hợp lệ | Vai trò | Lớp dữ liệu | Vòng đời |
|---|---|---|---|---|
| Mở màn chờ | Trang chủ MC_01 · Lịch cá nhân MC_02 · URL MC_03 | thanh_vien MC_01 · chu_tri MC_09 · thu_ky MC_10 · ho_tro MC_11 · nguoi_duyet_tl MC_12 · khách mời MC_13 (Q-HKG-01) | phiên Công bố mới tạo | mở → F5 MC_07 · đóng MC_08 |
| Thông tin | — | thanh_vien MC_18, 22 | 2 nội dung MC_24 · không nội dung MC_25 · tiêu đề dài MC_20 | Chưa phản hồi MC_22 |
| Xác nhận tham gia | — | thanh_vien MC_26 · chu_tri thấy MC_27 | từ Chưa phản hồi MC_26 · từ Vắng mặt MC_28 · từ Đã ủy quyền MC_29 · phiên Đang diễn ra MC_35 | xác nhận → F5 MC_32 → lịch MC_34 |
| Báo vắng | lý do có dấu/số/ký tự MC_39 · nhiều dòng MC_43 · dán MC_45 · trùng MC_46 | thanh_vien MC_51 · chu_tri thấy MC_54 · admin nhận thông báo MC_56 | từ Chưa phản hồi MC_51 · từ Tham gia MC_52 · từ Đã ủy quyền MC_53 | báo vắng → F5 MC_55 → lịch MC_57 |
| Thành phần tham dự | tìm tên MC_75 · tìm đơn vị MC_78 · lọc trạng thái MC_60–62 · lọc vai trò MC_68 | thanh_vien | 1 Tham gia + 1 Vắng mặt MC_59 | lọc → Tổng MC_64 · tìm → xóa từ khóa MC_85 |
| Nội dung | — | thanh_vien MC_86 | 2 nội dung MC_87 | – |

### 2.5 Ma trận control

| Control | Mặc định | Hợp lệ điển hình | Biến thể hợp lệ | Không hợp lệ / bị chặn | Biên / hủy |
|---|---|---|---|---|---|
| Khối thông tin (màn xem) | MC_01 · MC_18 | MC_22 | MC_23–24 | MC_19, 25 (trống) | MC_20 |
| Nút Xác nhận tham gia | MC_01 | MC_26 | MC_28–29, 35 | MC_12, 16–17 | MC_30–31 |
| Popup «Lý do vắng mặt» (textarea) | MC_36 | MC_51 | MC_39, 41, 43, 45–46 | MC_37–38, 40 | MC_42 ⚠0 Q-117 · MC_44 (Q-85) |
| Nút Hủy · X · Esc của popup | MC_36 | MC_47 | MC_48 | – | MC_49 (Q-68) · MC_50 |
| Bộ đếm / lọc trạng thái | MC_58 | MC_60 | MC_59, 61–62, 64 | MC_63 | – |
| Ô lọc vai trò | MC_67 | MC_68 | MC_71–72 | MC_70 | MC_69 |
| Ô tìm theo tên | MC_74 | MC_75 | MC_76, 78–81, 84–85 | MC_77, 82–83 | – |
| Popup chi tiết thành phần | MC_65 | MC_54 | – | – | MC_66 |
| Menu trái / mục Nội dung | MC_01 | MC_86 | MC_87–89 | MC_25 | MC_90 |

---

## 3. Sheet «Ủy quyền» — prefix `HKG_UQ_` — **86 TC**

### 3.1 Business rule

| BR | Nội dung | Nguồn |
|---|---|---|
| UQ-BR01 | Kiểu 1 — cá nhân được mời ủy quyền cho cá nhân (chưa được mời, hoặc cũng được mời nhưng chưa xác nhận) hoặc cho đơn vị; người đã Xác nhận tham gia không nhận ủy quyền | MTT_59–66 · Phân tích ủy quyền R4–R7 · Note Ủy quyền |
| UQ-BR02 | Người nhận Đồng ý → «Tham gia», vào phòng; Từ chối bắt buộc lý do → vắng, mất phiên trên lịch | MTT_46–53 |
| UQ-BR03 | Nhận nhiều ủy quyền, Đồng ý 1 → các ủy quyền còn lại tự hủy | MTT_47 · Phân tích ủy quyền R15 |
| UQ-BR04 | Đổi người nhận / xóa ủy quyền trước phản hồi → người cũ nhận thông báo hủy, mất lịch | MTT_68–69 |
| UQ-BR05 | Kiểu 2 — đơn vị được mời: đại diện đơn vị ủy quyền thành viên đơn vị cha + con, Đồng ý tham gia bắt buộc chọn người; Báo vắng đơn vị hủy mọi ủy quyền | MTT_40–45, 48–49, 54–58, 67 · Note demo 20.11.2024 |
| UQ-BR06 | Người nhận ủy quyền có thể ủy quyền tiếp cho người thứ 3; một thành phần chỉ nhận một vai trò; khác đơn vị vẫn ủy quyền được | Note Ủy quyền |
| UQ-BR07 | Chỉ người được ủy quyền mới biểu quyết / khởi chạy phiếu | D-04 · README §4.3 |
| UQ-BR08 | Xóa thành phần đã ủy quyền ở phòng họp → ủy quyền cũng bị xóa | TPTD_105 · lỗi khách #5494 |

**Spec mismatch / chặn:** danh sách có thể ủy quyền rỗng (Q-HKG-108 — chặn mọi case ủy quyền cá nhân) · lịch đơn vị không có phiên (Q-HKG-110 — chặn UC-06) · MTT_33/36 mâu thuẫn UseCase (Q-HKG-112).

### 3.2 Cây

```
SHEET: Ủy quyền          prefix HKG_UQ          86 TC + 1 charter
│
├─ UC-01  Panel Ủy quyền thay mặt ........................................ 23
│  └─ [CL]  Ngăn kéo «Ủy quyền thay mặt cá nhân» (mục 4.2, 14) ............ 23
│      ├─ Mở panel: tiêu đề, X, Lưu, ô «Tìm kiếm theo tên» + nút tìm, 2 mục gập «Đã ủy quyền (n)» · «Danh sách cá nhân/đơn vị có thể ủy quyền (n)» ... UQ_01 P1  MTT_59 · [Observed 2026-10-07]
│      ├─ Mở mục «Danh sách … có thể ủy quyền» → liệt kê cá nhân và đơn vị chọn được ... UQ_02 P1  MTT_59 · MTT_63 · [Observed «Không có dữ liệu» — PENDING Q-HKG-108]
│      ├─ Danh sách có người CHƯA được mời (nguoi_uy_quyen) ............... UQ_03 P1  Phân tích ủy quyền R4 · [PENDING Q-HKG-108]
│      ├─ Danh sách có người CŨNG được mời (nguoi_duyet_tl — Người tham gia thứ hai) ... UQ_04 P2  Phân tích ủy quyền R5 · [PENDING Q-HKG-108]
│      ├─ Danh sách có đơn vị (Phòng Công nghệ thông tin) ................. UQ_05 P2  Phân tích ủy quyền R6–R7 · [PENDING Q-HKG-108]
│      ├─ Danh sách không có chính mình ................................... UQ_06 P2  [EG]  mục 4.2
│      ├─ Ô tìm: mặc định trống ........................................... UQ_07 P3  MTT_12
│      ├─ Tìm `QA-AUTOTEST Người được` → lọc đúng ......................... UQ_08 P2  MTT_12–19
│      ├─ Tìm `xyz123` → rỗng, không lỗi .................................. UQ_09 P3  mục 4.1
│      ├─ Tìm chữ HOA → không phân biệt ................................... UQ_10 P3  MTT_15
│      ├─ Tìm ký tự đặc biệt `!@#$%^&*()` → không lỗi ..................... UQ_11 P3  MTT_14
│      ├─ Tìm thẻ HTML `</table>` → không lỗi, dạng text .................. UQ_12 P3  MTT_16
│      ├─ Tìm có khoảng trắng đầu/cuối → trim ............................. UQ_13 P3  MTT_17
│      ├─ Tìm tiếng Việt có dấu ........................................... UQ_14 P3  MTT_18
│      ├─ Dán từ khóa ..................................................... UQ_15 P3  MTT_19
│      ├─ Tìm theo tên phòng ban — ghi nhận ............................... UQ_16 P3  Note demo «chưa cho tìm kiếm theo tên phòng ban»
│      ├─ Chọn 1 người → sang «Đã ủy quyền (1)» ........................... UQ_17 P2  MTT_59
│      ├─ Chọn rồi bỏ (X đỏ) → Lưu → không ủy quyền ....................... UQ_18 P2  MTT_60
│      ├─ Chọn rồi đóng panel (X) → không ủy quyền ........................ UQ_19 P2  MTT_61–62
│      ├─ Esc / bấm ngoài panel — ghi nhận ................................ UQ_20 P3  [PENDING Q-HKG-68]
│      ├─ Lưu khi chưa chọn ai — ghi nhận ................................. UQ_21 P3  [PENDING Q-HKG-112]
│      ├─ Chọn 2 người nhận cùng lúc — ghi nhận ........................... UQ_22 P2  Note Ủy quyền 18.09.2024 · [PENDING Q-HKG-112]
│      └─ Bấm Lưu 2 lần → 1 ủy quyền ...................................... UQ_23 P3  [EG]  mục 13.1
│
├─ UC-02  Cá nhân ủy quyền cho cá nhân ................................... 6
│  └─ [ST]  Được mời → chờ người nhận phản hồi (kiểu 1) ................... 6
│      ├─ thanh_vien ủy quyền nguoi_uy_quyen (chưa được mời) → Lưu → tên ở «Đã ủy quyền», màn chờ hiện người được ủy quyền; người nhận có thông báo và phiên trên lịch ... UQ_24 P0  ★happy · MTT_59 · [PENDING Q-HKG-108 · Q-HKG-109]
│      ├─ Trạng thái người ủy quyền sau Lưu (chờ người nhận) — ghi nhận nhãn ... UQ_25 P2  [PENDING Q-HKG-111]
│      ├─ Ủy quyền cho người cũng được mời, chưa xác nhận (nguoi_duyet_tl) → được; biến thể ho_tro (đang giữ vai Hỗ trợ) ghi nhận ... UQ_26 P1  Phân tích ủy quyền R5 · Note Ủy quyền «một vai trò»
│      ├─ Ủy quyền cho người đã Xác nhận tham gia (thu_ky) → bị chặn ...... UQ_27 P1  Note Ủy quyền «đã xác nhận tham gia thì không thể nhận ủy quyền»
│      ├─ Người nhận mở màn chờ: có Đồng ý ủy quyền / Từ chối ủy quyền .... UQ_28 P1  MTT_6
│      └─ Ủy quyền cho chu_tri (đang là Chủ trì phiên) — ghi nhận ......... UQ_29 P2  Note Ủy quyền «một thành phần chỉ nhận một vai trò»
│
├─ UC-03  Người nhận Đồng ý / Từ chối .................................... 16
│  └─ [ST]  Chờ phản hồi → Tham gia / Vắng mặt ............................ 16
│      ├─ nguoi_uy_quyen Đồng ý ủy quyền → «Tham gia», tích xanh; tên người nhận và người ủy quyền cùng ở Thành phần tham dự ... UQ_30 P0  ★happy · MTT_46 · README §4.3
│      ├─ Đồng ý → có «Tham gia phiên họp», vào phòng được ................ UQ_31 P1  MTT_6
│      ├─ Từ chối + lý do → «Vắng mặt», phiên không còn trên lịch người nhận ... UQ_32 P1  MTT_50
│      ├─ Từ chối để trống lý do → «Lý do vắng mặt không được để trống», vẫn Chưa phản hồi ... UQ_33 P1  MTT_51 · [chữ: PENDING Q-HKG-107]
│      ├─ Từ chối: nhập lý do → Hủy → vẫn Chưa phản hồi ................... UQ_34 P2  MTT_52
│      ├─ Từ chối: nhập lý do → X → vẫn Chưa phản hồi ..................... UQ_35 P2  MTT_53
│      ├─ Lý do từ chối toàn khoảng trắng → như để trống .................. UQ_36 P2  mục 2.10
│      ├─ Lý do từ chối có thẻ HTML → dạng text ........................... UQ_37 P3  mục 20 #1
│      ├─ Lý do từ chối 5.000 ký tự — ghi nhận ............................ UQ_38 P3  [PENDING Q-HKG-117]
│      ├─ Người ủy quyền thấy kết quả phản hồi ở màn chờ của mình — ghi nhận ... UQ_39 P2  [PENDING Q-HKG-111]
│      ├─ chu_tri tìm tên người được ủy quyền ở Thành phần tham dự → hiện cả người đã ủy quyền ... UQ_40 P1  TPTD_70 · [lỗi khách #5513]
│      ├─ Nhận 2 ủy quyền (thanh_vien, ho_tro) → Đồng ý 1 → ủy quyền còn lại tự hủy, mất khỏi lịch ... UQ_41 P1  MTT_47 · Phân tích ủy quyền R15
│      ├─ Đồng ý sau khi đã Từ chối — ghi nhận ............................ UQ_42 P2  mục 16 ✗
│      ├─ Từ chối sau khi đã Đồng ý — ghi nhận ............................ UQ_43 P2  mục 16 ✗
│      ├─ Đồng ý khi phiên Đang diễn ra — ghi nhận ........................ UQ_44 P2  [PENDING Q-HKG-115]
│      └─ Người nhận ủy quyền tiếp cho người thứ 3 (nguoi_duyet_tl) ....... UQ_45 P2  Note Ủy quyền «người nhận có thể ủy quyền cho người thứ 3» · [PENDING Q-HKG-121]
│
├─ UC-04  Sửa / hủy ủy quyền ............................................. 3
│  └─ [ST]  Đổi người nhận, xóa ủy quyền (MTT_68–69) ...................... 3
│      ├─ Đổi người nhận A → B: A nhận thông báo hủy, mất lịch; B nhận thông báo, có lịch ... UQ_46 P1  ★happy · MTT_68
│      ├─ Xóa ủy quyền trước khi người nhận phản hồi → người nhận mất phiên trên lịch ... UQ_47 P1  MTT_69
│      └─ Đổi / xóa ủy quyền sau khi người nhận đã Đồng ý — ghi nhận ...... UQ_48 P2  [PENDING Q-HKG-112]
│
├─ UC-05  Cá nhân ủy quyền cho đơn vị .................................... 3
│  └─ [ST]  Kiểu 1 — người nhận là đơn vị (MTT_63–66) ..................... 3
│      ├─ thanh_vien ủy quyền cho đơn vị «Phòng Công nghệ thông tin» → đơn vị ở «Đã ủy quyền», phiên hiện ở lịch đơn vị, đại diện đơn vị có Ủy quyền thay mặt đơn vị / Báo vắng ... UQ_49 P1  ★happy · MTT_63 · [PENDING Q-HKG-110]
│      ├─ Chọn đơn vị rồi bỏ (X đỏ) → Lưu → không ủy quyền ................ UQ_50 P3  MTT_64
│      └─ Chọn đơn vị rồi Đóng / X → không ủy quyền ....................... UQ_51 P3  MTT_65–66
│
├─ UC-06  Đơn vị được mời — đại diện đơn vị .............................. 20
│  └─ [ST]  Kiểu 2 — QL lịch đơn vị ủy quyền thành viên (MTT_40–45, 48–49, 54–58, 67) ... 20
│      ├─ quan_ly (đại diện Phòng Công nghệ thông tin) thấy phiên ở Lịch họp đơn vị ... UQ_52 P0  ★happy · MTT_63 · [Observed 2026-10-07 khi quan_ly chưa được gán QL lịch (D-26) — khảo sát lại]
│      ├─ Màn chờ của đại diện đơn vị: nút «Ủy quyền đại diện đơn vị» · Báo vắng ... UQ_53 P1  MTT_9 #8 · [PENDING Q-HKG-110]
│      ├─ Danh sách ủy quyền của đơn vị gồm thành viên đơn vị cha + đơn vị con ... UQ_54 P1  MTT_67 · Note demo 20.11.2024
│      ├─ Đơn vị ủy quyền cho nguoi_duyet_tl (chọn người tham dự + người đại diện) → Lưu → nguoi_duyet_tl nhận thông báo, có phiên trên lịch ... UQ_55 P1  MTT_67
│      ├─ Đơn vị Đồng ý tham gia → bật popup ủy quyền, phải chọn người mới hoàn tất ... UQ_56 P1  Note demo 20.11.2024 · UseCase Màn hình chờ
│      ├─ Người đại diện đơn vị Đồng ý ủy quyền → «Tham gia»; đơn vị chuyển «Tham gia» ... UQ_57 P1  MTT_49 · MTT_67 · [PENDING Q-HKG-122]
│      ├─ Đại diện đơn vị Từ chối ủy quyền → vắng; đơn vị «Chưa phản hồi» ... UQ_58 P2  MTT_54 · Note demo 20.11.2024 · [PENDING Q-HKG-122]
│      ├─ Thành viên đơn vị Từ chối ủy quyền → vắng; đơn vị «Chưa phản hồi» ... UQ_59 P2  MTT_55
│      ├─ Từ chối ủy quyền đơn vị để trống lý do → báo bắt buộc ........... UQ_60 P3  MTT_56
│      ├─ Từ chối ủy quyền đơn vị: Hủy → vẫn Chưa phản hồi ................ UQ_61 P3  MTT_57
│      ├─ Từ chối ủy quyền đơn vị: X → vẫn Chưa phản hồi .................. UQ_62 P3  MTT_58
│      ├─ Đơn vị (chưa ủy quyền) Báo vắng + lý do → đơn vị vắng, hiện lý do ... UQ_63 P1  MTT_40
│      ├─ Đơn vị đã ủy quyền, người nhận chưa xác nhận → Báo vắng → hủy mọi ủy quyền ... UQ_64 P1  MTT_41
│      ├─ Đơn vị đã ủy quyền, người nhận đã xác nhận → Báo vắng → hủy mọi ủy quyền ... UQ_65 P2  MTT_42
│      ├─ Đơn vị Báo vắng để trống lý do → báo bắt buộc ................... UQ_66 P3  MTT_43
│      ├─ Đơn vị Báo vắng: Hủy → giữ trạng thái ........................... UQ_67 P3  MTT_44
│      ├─ Đơn vị Báo vắng: X → giữ trạng thái ............................. UQ_68 P3  MTT_45
│      ├─ QL lịch của 2 đơn vị cùng được mời — cần đơn vị thứ hai ......... UQ_69 P2  Phân tích ủy quyền R10 · [PENDING Q-HKG-01]
│      ├─ QL lịch vừa là người tham dự, đơn vị cũng được mời .............. UQ_70 P2  Phân tích ủy quyền R11
│      └─ Đơn vị ủy quyền đã sang Chưa phản hồi → không xóa được ủy quyền — ghi nhận ... UQ_71 P3  Note demo 20.11.2024 (màn quản trị)
│
├─ UC-07  Ràng buộc & an toàn thông tin .................................. 7
│  └─ [EG]  ATTT (lane security) và ràng buộc chéo ........................ 7
│      ├─ Người không được mời gọi API ủy quyền phiên người khác → bị từ chối ... UQ_72 P0  [security]
│      ├─ Người nhận gọi API đồng ý ủy quyền của người khác → bị từ chối ... UQ_73 P1  [security]
│      ├─ Stored XSS ở lý do từ chối ủy quyền → không thực thi ............ UQ_74 P2  [security]
│      ├─ Người được ủy quyền mới được biểu quyết / khởi chạy phiếu (D-04 — tích hợp phiếu chưa xong) ... UQ_75 P2  D-04 · README §4.3
│      ├─ Người nhận ủy quyền của đơn vị ủy quyền tiếp cho người khác đơn vị — cần tài khoản đơn vị khác ... UQ_76 P3  Note Ủy quyền 18.09.2024 (người nhận từ đơn vị, khác đơn vị đều được) · [PENDING Q-HKG-01] · [PENDING Q-HKG-121]
│      ├─ Ủy quyền ở tab 1, Xác nhận tham gia ở tab 2 → trạng thái cuối nhất quán ... UQ_77 P3  mục 18
│      └─ Xóa thành phần đã ủy quyền (ở phòng họp) → ủy quyền cũng bị xóa, người nhận mất lịch ... UQ_78 P1  TPTD_105 · [lỗi khách #5494]
│
├─ UC-08  Bổ sung sau review Jordan W3 ................................... 8
│  ├─ [ST]  Thuộc UC-05 Cá nhân ủy quyền cho đơn vị ....................... 2
│  │   ├─ thanh_vien ủy quyền cho đơn vị «Phòng Công nghệ thông tin» cũng được mời — ghi nhận ... UQ_79 P1  Phân tích ủy quyền R7 · Note Ủy quyền «một vai trò» · [PENDING Q-HKG-123]
│  │   └─ Đơn vị nhận ủy quyền từ cá nhân → đại diện ủy quyền cho thành viên → thành viên Đồng ý ... UQ_80 P1  Activity Diagram «Màn hình chờ - Ủy quyền» · MTT_63 · MTT_67 · MTT_48
│  ├─ [ST]  Thuộc UC-03 Người nhận Đồng ý / Từ chối ....................... 4
│  │   ├─ Nhận ủy quyền từ cá nhân và từ đơn vị trong cùng phiên → Đồng ý 1 → ủy quyền còn lại tự hủy ... UQ_81 P1  Phân tích ủy quyền R17 · MTT_47 · [PENDING Q-HKG-122]
│  │   ├─ Nhận ủy quyền từ 2 đơn vị trong cùng phiên — cần đơn vị thứ hai ... UQ_82 P2  Phân tích ủy quyền R16 · [PENDING Q-HKG-01]
│  │   ├─ Cá nhân được mời nhận thêm ủy quyền của đơn vị — ghi nhận ....... UQ_83 P2  Phân tích ủy quyền R14 · Note Ủy quyền «một vai trò»
│  │   └─ thanh_vien đã Xác nhận tham gia → bấm «Ủy quyền thay mặt» — ghi nhận ... UQ_84 P2  Note demo Màn hình chờ 20.11.2024 · [PENDING Q-HKG-112]
│  └─ [AUTHZ]  Thuộc UC-06 Đơn vị được mời — đại diện đơn vị .............. 2
│      ├─ QL lịch đơn vị cha không thấy lịch của đơn vị con ............... UQ_85 P2  Note demo Màn hình chờ 20.11.2024
│      └─ Chỉ đại diện đơn vị có «Ủy quyền đại diện đơn vị»; thanh_vien không có ... UQ_86 P2  Thao tác cho màn hình chờ dòng 6, 9
│
└─ [ET]  Charter ET-W3-UQ · chuỗi ủy quyền A → B → C, đổi / hủy giữa chừng, phiên chuyển Đang diễn ra · 40 phút
```

### 3.3 Ma trận phủ theo kỹ thuật

<!-- TECH_UQ -->
| UC | EP | BVA | DT | ST | EG | CL | AUTHZ | ET |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| UC-01 Panel Ủy quyền thay mặt | – | – | – | – | 2 | 21 | – | 1 (cả sheet) |
| UC-02 Cá nhân ủy quyền cho cá nhân | – | – | – | 6 | – | – | – | – |
| UC-03 Người nhận Đồng ý / Từ chối | – | – | – | 16 | – | – | – | – |
| UC-04 Sửa / hủy ủy quyền | – | – | – | 3 | – | – | – | – |
| UC-05 Cá nhân ủy quyền cho đơn vị | – | – | – | 3 | – | – | – | – |
| UC-06 Đơn vị được mời — đại diện đơn vị | – | – | – | 20 | – | – | – | – |
| UC-07 Ràng buộc & an toàn thông tin | – | – | – | – | 7 | – | – | – |
| UC-08 Bổ sung sau review Jordan W3 | – | – | – | 6 | – | – | 2 | – |
<!-- /TECH -->

### 3.4 Bảng happy path

| UC | Dạng đầu vào hợp lệ | Vai trò | Lớp dữ liệu | Vòng đời |
|---|---|---|---|---|
| Panel ủy quyền | chọn 1 người UQ_17 · tìm theo tên UQ_08 | thanh_vien | người chưa mời UQ_03 · cũng được mời UQ_04 · đơn vị UQ_05 | mở → chọn → Lưu UQ_24 |
| Cá nhân → cá nhân | — | thanh_vien → nguoi_uy_quyen UQ_24 · → ho_tro UQ_26 | chưa được mời UQ_24 · được mời chưa xác nhận UQ_26 | Lưu → chờ phản hồi UQ_25, 28 |
| Người nhận phản hồi | lý do từ chối UQ_32 | nguoi_uy_quyen UQ_30, 32 · chu_tri thấy UQ_40 | 2 ủy quyền tới 1 người UQ_41 | Đồng ý → vào phòng UQ_31 · ủy quyền tiếp UQ_45 |
| Sửa / hủy | — | thanh_vien | người nhận chưa phản hồi | đổi A → B UQ_46 · xóa UQ_47 |
| Cá nhân → đơn vị | — | thanh_vien UQ_49 | Phòng Công nghệ thông tin | Lưu → đơn vị thấy UQ_49 |
| Đơn vị được mời | — | quan_ly UQ_52, 55–56 · thanh_vien UQ_57 | đơn vị cha + con UQ_54 | ủy quyền → Đồng ý UQ_57 · Báo vắng UQ_63 |

### 3.5 Ma trận control

| Control | Mặc định | Hợp lệ điển hình | Biến thể hợp lệ | Không hợp lệ / bị chặn | Biên / hủy |
|---|---|---|---|---|---|
| Ngăn kéo Ủy quyền thay mặt | UQ_01 | UQ_24 | UQ_26, 49 | UQ_21 (Q-112), 27 | UQ_22–23 |
| Danh sách có thể ủy quyền | UQ_02 | UQ_03 | UQ_04–05 | UQ_06 | – |
| Ô tìm theo tên | UQ_07 | UQ_08 | UQ_10, 13–16 | UQ_09, 11–12 | – |
| Chọn / bỏ người nhận | UQ_01 | UQ_17 | UQ_50–51 | – | UQ_18–20 |
| Nút Đồng ý / Từ chối ủy quyền | UQ_28 | UQ_30, 32 | UQ_41, 45 | UQ_42–43 | UQ_44 (Q-115) |
| Popup lý do từ chối ủy quyền | UQ_32 | UQ_32 | UQ_37 | UQ_33, 36 | UQ_38 ⚠0 Q-117 · UQ_34–35 |
| Nút «Ủy quyền đại diện đơn vị» | UQ_53 | UQ_55 | UQ_54, 56–57 | UQ_58–60 | UQ_61–62 |
| Báo vắng của đơn vị | UQ_53 | UQ_63 | UQ_64–65 | UQ_66 | UQ_67–68 |

---

## 4. Sheet «Trong phiên - Điều hành» — prefix `HKG_DHP_` — **112 TC**

### 4.1 Business rule & chuyển trạng thái

| BR | Nội dung | Nguồn |
|---|---|---|
| DHP-BR01 | Người đã Xác nhận tham gia vào phòng sau khi chủ trì Bắt đầu; người không được mời bị chặn | DHPH_22 · mục 19 |
| DHP-BR02 | Chủ trì, thư ký có panel Điều hành; người tham dự, hỗ trợ không có | DHPH_1–3 |
| DHP-BR03 | Bắt đầu phiên → nội dung có nút Bắt đầu, đồng hồ chạy, diễn biến «Bắt đầu phiên họp»; Kết thúc có hộp xác nhận, giờ kết thúc = lúc bấm, người dự không bị đẩy ra | DHPH_22–28 · DBPH_72–73 |
| DHP-BR04 | Kết thúc nội dung cuối không tự kết thúc phiên; không bấm thì nội dung tự kết thúc theo giờ | DHPH_35–38 |
| DHP-BR05 | Gia hạn không trùng → lưu ngay; trùng phiên cùng phòng → chờ duyệt; kết thúc > bắt đầu; giờ HH:MM, ngày dd/mm/yyyy | DHPH_5–21, 29–34 |
| DHP-BR06 | Điểm danh: tự điểm danh, chủ trì điểm danh / báo vắng hộ, lý do vắng bắt buộc; Kết thúc điểm danh ẩn nút ở người dự | TPTD_32–41, 62, 102–104 |
| DHP-BR07 | Thêm thành phần trong phòng (phiên / nội dung, ô Thư ký khóa khi chọn nội dung); xóa có xác nhận, chủ trì / thư ký không tự xóa mình, người bị xóa ra khỏi phòng | TPTD_42–61, 91–100, 105–106 |

```
Công bố ──► Đang diễn ra      (chu_tri «Bắt đầu phiên họp»)           DHP_15
Đang diễn ra ──► Hoàn thành   (chu_tri «Kết thúc phiên họp» + xác nhận) DHP_16–18
Đang diễn ra ──► ✗ (Hủy ở hộp xác nhận)                                DHP_19
ND: Chưa diễn ra ──► Đang diễn ra ──► Đã kết thúc                      DHP_23, 25
ND: Chưa diễn ra ──► ✗ Bắt đầu khi phiên chưa bắt đầu                  DHP_24
```

### 4.2 Cây

```
SHEET: Trong phiên - Điều hành          prefix HKG_DHP          112 TC + 1 charter
│
├─ UC-01  Vào phòng họp .................................................. 14
│  └─ [CL]  Lối vào, quyền theo vai trò, giao diện phòng (mục 1, 16) ...... 14
│      ├─ thanh_vien đã Xác nhận, phiên đã Bắt đầu → «Tham gia phiên họp» → URL có &join=1; header tiêu đề · ngày · giờ · đồng hồ · badge; panel Diễn biến, Điểm danh; thanh công cụ đáy ... DHP_01 P0  ★happy · DHPH_22 · [Observed 2026-10-06/07]
│      ├─ Chưa Xác nhận tham gia → không có nút «Tham gia phiên họp» ...... DHP_02 P1  [Observed 2026-10-06]
│      ├─ Đã Báo vắng → vào phòng được không — ghi nhận ................... DHP_03 P2  [PENDING Q-HKG-111]
│      ├─ Phiên Công bố chưa Bắt đầu: thành viên vào phòng được không (spec: chỉ sau khi chủ trì bắt đầu) ... DHP_04 P1  DHPH_22 «bắt đầu phiên họp khi đó người tham gia… mới có thể truy cập» · [Spec UI cũ]
│      ├─ chu_tri vào phòng: có panel Điều hành + nút «Bắt đầu phiên họp» ... DHP_05 P1  DHPH_1 · [Observed]
│      ├─ thu_ky vào phòng: có panel Điều hành ............................ DHP_06 P1  DHPH_2
│      ├─ thanh_vien, ho_tro: không có Điều hành .......................... DHP_07 P1  DHPH_3
│      ├─ Người không được mời mở URL &join=1 → bị chặn, không lộ dữ liệu ... DHP_08 P0  mục 19
│      ├─ Thanh công cụ đáy: mỗi icon mở đúng mục; ghi nhận icon không có tooltip ... DHP_09 P3  [Observed P3 2026-10-06]
│      ├─ Rời phòng (icon đỏ) → ra màn chờ; vào lại được .................. DHP_10 P2  [Observed]
│      ├─ F5 trong phòng → vẫn ở phòng, đúng trạng thái ................... DHP_11 P2  REG_137 cũ
│      ├─ Tổng thể giao diện phòng họp .................................... DHP_12 P3  DHPH_4 · DBPH_4
│      ├─ Zoom 200% không vỡ phòng họp .................................... DHP_13 P3  mục 1
│      └─ Panel: Trình chiếu · Mở rộng · Đóng (X) ......................... DHP_14 P3  [Observed]
│
├─ UC-02  Bắt đầu & kết thúc phiên ....................................... 8
│  └─ [ST]  Công bố → Đang diễn ra → Đã diễn ra (trong phòng) ............. 8
│      ├─ Sau khi chu_tri Bắt đầu: nút đổi thành «Kết thúc phiên họp», nội dung có nút Bắt đầu thay «Chưa diễn ra», đồng hồ chạy, diễn biến «Bắt đầu phiên họp» ... DHP_15 P1  ★happy · DHPH_22 · DBPH_72 · tiền đề HKG_VDP_38
│      ├─ Kết thúc phiên không có nội dung → hộp xác nhận → Kết thúc → «Đã diễn ra/Hoàn thành» ở các màn; giờ kết thúc = lúc bấm; người dự không bị đẩy ra ... DHP_16 P1  DHPH_24 · [nhãn: Q-HKG-98]
│      ├─ Kết thúc phiên khi chưa nội dung nào bắt đầu .................... DHP_17 P2  DHPH_25
│      ├─ Kết thúc phiên khi có nội dung đang diễn ra ..................... DHP_18 P1  DHPH_26
│      ├─ Hộp xác nhận kết thúc: Hủy → vẫn Đang diễn ra ................... DHP_19 P2  DHPH_28
│      ├─ Phiên sắp hết giờ: cảnh báo «Phiên họp sẽ kết thúc sau … phút» và thời gian còn lại cạnh trạng thái ... DHP_20 P2  DHPH_27
│      ├─ Diễn biến «Kết thúc phiên họp» hiện ngay sau khi kết thúc ....... DHP_21 P2  DHPH_27 · DBPH_73 · [lỗi khách #5515]
│      └─ Sau kết thúc: không còn «Chỉnh sửa thời gian», không còn nút Kết thúc ... DHP_22 P2  DHPH_24
│
├─ UC-03  Bắt đầu & kết thúc nội dung .................................... 6
│  └─ [ST]  Chưa diễn ra → Đang diễn ra → Đã kết thúc (DHPH_35–38) ........ 6
│      ├─ Bắt đầu ND1 → ND1 đang diễn ra, diễn biến «Bắt đầu nội dung ND1» ... DHP_23 P1  ★happy · DHPH_35 · DBPH_72
│      ├─ Phiên chưa bắt đầu → nội dung không có nút Bắt đầu .............. DHP_24 P1  DHPH_22 · [Observed «Chưa diễn ra»]
│      ├─ Kết thúc ND1 → «Đã kết thúc», giờ kết thúc = lúc bấm, người dự không bị đẩy ra ... DHP_25 P1  DHPH_37
│      ├─ Kết thúc nội dung cuối → phiên KHÔNG tự kết thúc ................ DHP_26 P1  DHPH_37
│      ├─ Bắt đầu ND2 khi ND1 đang diễn ra — ghi nhận ..................... DHP_27 P2  [PENDING Q-HKG-102]
│      └─ Không bấm Kết thúc ND → tự kết thúc theo giờ cấu hình ........... DHP_28 P3  DHPH_38 · DHPH_27 · DHPH_26 · [Spec UI cũ] · lệch → Spec mismatch Q-HKG-95
│
├─ UC-04  Chỉnh sửa thời gian phiên ...................................... 20
│  └─ [CL]  Popup chỉnh sửa thời gian (DHPH_6–21, 29–34) .................. 20
│      ├─ Mở chỉnh sửa thời gian (phiên Đang diễn ra) → ô Ngày/Giờ kết thúc hiện giá trị hiện tại ... DHP_29 P2  DHPH_5 · [PENDING Q-HKG-113 — Observed biểu tượng bánh răng]
│      ├─ Gia hạn +30 phút không trùng phiên khác → lưu ngay, không cần duyệt; giờ mới ở mọi màn; thông báo «Thời gian kết thúc mới là …» ... DHP_30 P1  ★happy · DHPH_29
│      ├─ Sửa giờ → X → giữ giờ cũ ........................................ DHP_31 P2  DHPH_34
│      ├─ Gia hạn trùng phiên khác cùng phòng → cảnh báo trùng, «(Đang chờ duyệt)», QLLDV nhận yêu cầu duyệt ... DHP_32 P1  DHPH_30 · [PENDING Q-HKG-116 · Q-HKG-101]
│      ├─ Người có quyền Duyệt Đồng ý thêm giờ → giờ kết thúc mới ......... DHP_33 P2  DHPH_32 · D-24 · [PENDING Q-HKG-116]
│      ├─ Người có quyền Duyệt Từ chối thêm giờ → giữ giờ cũ .............. DHP_34 P2  DHPH_33 · [PENDING Q-HKG-116]
│      ├─ Chưa duyệt mà tới giờ kết thúc cũ — ghi nhận .................... DHP_35 P3  DHPH_31 · [PENDING Q-HKG-116]
│      ├─ Giờ kết thúc để trống → báo lỗi ................................. DHP_36 P2  DHPH_13 · [chữ: PENDING Q-HKG-107]
│      ├─ Giờ `25:00` → báo giờ không hợp lệ .............................. DHP_37 P3  DHPH_14
│      ├─ Phút `10:60` → báo phút không hợp lệ ............................ DHP_38 P3  DHPH_14
│      ├─ Định dạng `11:0` → báo sai định dạng HH:MM ...................... DHP_39 P3  DHPH_15
│      ├─ Giờ kết thúc = giờ bắt đầu → báo «Giờ kết thúc phải lớn hơn giờ bắt đầu» (biên) ... DHP_40 P2  [BVA]  DHPH_16 · [PENDING Q-HKG-124]
│      ├─ Giờ kết thúc = giờ bắt đầu − 1 phút → báo lỗi ................... DHP_41 P2  [BVA]  DHPH_16 · [PENDING Q-HKG-124]
│      ├─ Giờ kết thúc = giờ bắt đầu + 1 phút → nhận (biên hợp lệ) ........ DHP_42 P2  [BVA]  DHPH_16 · DHPH_17 · [PENDING Q-HKG-124]
│      ├─ Chữ `abcd` vào ô giờ → báo lỗi .................................. DHP_43 P3  DHPH_19
│      ├─ Giờ kết thúc 00:00 hôm nay / ngày mai — qua ngày ghi nhận ....... DHP_44 P3  DHPH_20–21 · [PENDING Q-HKG-125]
│      ├─ Ngày kết thúc: chọn trên lịch → định dạng dd/mm/yyyy ............ DHP_45 P3  DHPH_6–8
│      ├─ Ngày kết thúc gõ sai định dạng `2026/10/15` → báo lỗi, không xóa im lặng ... DHP_46 P3  DHPH_10 · mục 20 #6
│      ├─ Ngày kết thúc không tồn tại `31/04/2027` → báo lỗi .............. DHP_47 P3  DHPH_11
│      └─ Giảm giờ kết thúc nhỏ hơn thời điểm hiện tại — ghi nhận ......... DHP_48 P2  [EG]  mục 7
│
├─ UC-05  Thành phần tham dự — điểm danh ................................. 30
│  └─ [CL]  Panel Thành phần trong phòng (TPTD_1–41, 62, 70–86, 102–104) ... 30
│      ├─ Mặc định panel: tiêu đề, bộ đếm «Tổng · Đã điểm danh · Vắng mặt · Chưa điểm danh», «Trong thời gian điểm danh», ô tìm, Chọn theo nội dung, Danh sách đăng ký phát biểu, danh sách thành phần ... DHP_49 P1  ★happy · TPTD_4 · [Observed 2026-10-06]
│      ├─ thanh_vien tự điểm danh → «Đã điểm danh», bộ đếm tăng, icon điểm danh mờ ... DHP_50 P0  ★happy · TPTD_102 · [PENDING Q-HKG-113 — nghĩa 2 nút bàn tay]
│      ├─ chu_tri điểm danh hộ thanh_vien ................................. DHP_51 P1  TPTD_102
│      ├─ thanh_vien báo vắng trong phòng + lý do → «Vắng mặt» ............ DHP_52 P1  TPTD_103
│      ├─ Báo vắng trong phòng: Hủy (X đỏ) → trạng thái không đổi ......... DHP_53 P2  TPTD_104
│      ├─ Lý do vắng trong phòng để trống → báo bắt buộc .................. DHP_54 P2  TPTD_32–33 · [chữ: PENDING Q-HKG-107]
│      ├─ Lý do vắng trong phòng toàn khoảng trắng → như để trống ......... DHP_55 P3  TPTD_33
│      ├─ Lý do vắng trong phòng có thẻ HTML → dạng text .................. DHP_56 P3  TPTD_38
│      ├─ Lý do vắng trong phòng khoảng trắng đầu/cuối → trim ............. DHP_57 P3  TPTD_39
│      ├─ Lý do vắng trong phòng 5.000 ký tự — ghi nhận ................... DHP_58 P3  TPTD_37 · [PENDING Q-HKG-117]
│      ├─ chu_tri báo vắng hộ thành viên .................................. DHP_59 P2  TPTD_103
│      ├─ Kết thúc điểm danh → «Kết thúc thời gian điểm danh», ẩn nút điểm danh / báo vắng ở người dự ... DHP_60 P1  TPTD_62 · [PENDING Q-HKG-113]
│      ├─ Sau kết thúc điểm danh: chủ trì còn điểm danh hộ được không — ghi nhận ... DHP_61 P3  [PENDING Q-HKG-113]
│      ├─ Lọc «Tổng» → đủ danh sách, số = Tổng ............................ DHP_62 P2  TPTD_75
│      ├─ Lọc «Đã điểm danh» → chỉ người đã điểm danh ..................... DHP_63 P2  TPTD_76
│      ├─ Lọc «Vắng mặt» → chỉ người vắng ................................. DHP_64 P2  TPTD_77
│      ├─ Lọc «Chưa điểm danh» → chỉ người chưa điểm danh ................. DHP_65 P2  TPTD_78
│      ├─ Lọc trạng thái không có ai → «Không có giá trị hợp lệ» .......... DHP_66 P3  TPTD_79
│      ├─ Tìm thành phần có trong danh sách → đúng ........................ DHP_67 P2  TPTD_68
│      ├─ Tìm thành phần không có → «Không có giá trị hợp lệ» ............. DHP_68 P3  TPTD_69
│      ├─ Tìm chữ HOA → không phân biệt ................................... DHP_69 P3  TPTD_22
│      ├─ Tìm khoảng trắng đầu/cuối → trim ................................ DHP_70 P3  TPTD_24
│      ├─ Tìm ký tự đặc biệt → không lỗi .................................. DHP_71 P3  TPTD_21
│      ├─ Tìm thẻ HTML → không lỗi, dạng text ............................. DHP_72 P3  TPTD_23
│      ├─ Dán từ khóa tìm ................................................. DHP_73 P3  TPTD_26
│      ├─ Chọn theo nội dung: mặc định «Chọn tất cả», danh sách tên nội dung ... DHP_74 P3  TPTD_27–28
│      ├─ Chọn 1 nội dung → chỉ thành phần của nội dung đó ................ DHP_75 P3  TPTD_82
│      ├─ Chọn nhiều nội dung → thành phần các nội dung đã chọn ........... DHP_76 P3  TPTD_30 · TPTD_83
│      ├─ Kết hợp nội dung + trạng thái + từ khóa ......................... DHP_77 P3  [DT]  TPTD_80–81 · TPTD_84–85
│      └─ F5 khi đang lọc → về mặc định ................................... DHP_78 P3  TPTD_86
│
├─ UC-06  Thêm / xóa thành phần trong phòng .............................. 16
│  └─ [CL]  Popup thêm thành phần, xóa thành phần (TPTD_42–61, 91–100, 105–106) ... 16
│      ├─ Thêm thành phần (phiên): chọn Người tham dự nguoi_duyet_tl → Lưu → «Thêm thành phần tham dự thành công», người mới «Chưa điểm danh», nhận thông báo, có lịch ... DHP_79 P1  ★happy · TPTD_91 · [PENDING Q-HKG-113 — Observed chưa thấy nút]
│      ├─ Thêm thành phần vào nội dung: chọn ND → ô Thư ký bị khóa ........ DHP_80 P2  TPTD_96
│      ├─ Popup thêm: Hủy → không thêm .................................... DHP_81 P3  TPTD_93
│      ├─ Popup thêm: X → không thêm ...................................... DHP_82 P3  TPTD_94
│      ├─ Popup thêm: F5 → không thêm ..................................... DHP_83 P3  TPTD_95
│      ├─ Ô Chọn nội dung: mặc định trống, danh sách tên nội dung ......... DHP_84 P3  TPTD_42–43
│      ├─ Ô Chọn nội dung: chọn nhiều → chỉ giữ 1 ......................... DHP_85 P3  TPTD_45
│      ├─ Ô chọn người: chỉ liệt kê người chưa có trong phiên ............. DHP_86 P2  TPTD_47 · TPTD_51
│      ├─ Ô chọn người: chọn nhiều người .................................. DHP_87 P3  TPTD_49 · TPTD_53
│      ├─ Phiên đã kết thúc vẫn thêm được thành phần — ghi nhận ........... DHP_88 P3  TPTD_92 · D-09 · [PENDING Q-HKG-126]
│      ├─ Xóa thành phần → hộp xác nhận → Đồng ý → người đó bị đẩy khỏi phòng, mất phiên trên lịch; người khác không bị ảnh hưởng ... DHP_89 P1  ★happy · TPTD_105
│      ├─ Chủ trì / thư ký không tự xóa chính mình ........................ DHP_90 P1  TPTD_105
│      ├─ Xóa đơn vị → hộp «Bạn có chắc chắn muốn xóa: <tên đơn vị>» ...... DHP_91 P2  TPTD_106
│      ├─ Xóa: Hủy ở hộp xác nhận → còn nguyên ............................ DHP_92 P3  mục 14
│      ├─ Thêm lại thành phần vừa xóa → thành công ........................ DHP_93 P1  TPTD_91 · [lỗi khách #5504]
│      └─ thanh_vien không có nút Thêm / Xóa thành phần ................... DHP_94 P1  TPTD_2
│
├─ UC-07  An toàn thông tin & khác ....................................... 6
│  ├─ [EG]  ATTT (lane security) .......................................... 3
│  │   ├─ thanh_vien gọi API bắt đầu / kết thúc phiên → bị từ chối ........ DHP_95 P0  [security]
│  │   ├─ thanh_vien gọi API điểm danh hộ người khác → bị từ chối ......... DHP_96 P1  [security]
│  │   └─ Stored XSS ở lý do vắng trong phòng → không thực thi ở màn chủ trì ... DHP_97 P2  [security]
│  └─ [CL]  Giao diện chung còn lại ....................................... 3
│      ├─ Responsive phòng họp — ghi nhận ................................. DHP_98 P3  [PENDING Q-HKG-70]
│      ├─ Trình duyệt hỗ trợ — ghi nhận ................................... DHP_99 P3  [PENDING Q-HKG-70]
│      └─ Accessibility phòng họp — ghi nhận .............................. DHP_100 P3  [PENDING Q-HKG-70]
│
├─ UC-08  Bổ sung sau review Jordan W3 ................................... 12
│  ├─ [ST]  Thuộc UC-01 Vào phòng / UC-02 Bắt đầu & kết thúc phiên ........ 4
│  │   ├─ Chưa đăng nhập mở URL phòng &join=1 → về đăng nhập, API 4xx, không lộ dữ liệu ... DHP_101 P0  [EG]  mục 19 · R-14
│  │   ├─ chu_tri bấm Bắt đầu trong phòng trước giờ cấu hình .............. DHP_102 P2  DHPH_23 · [Spec UI cũ] · lệch → Spec mismatch Q-HKG-95
│  │   ├─ Bấm đúp «Bắt đầu phiên họp» → đúng 1 diễn biến «Bắt đầu phiên họp» ... DHP_103 P2  [EG]  R-14
│  │   └─ Nút Back của trình duyệt khi đang trong phòng → không kết thúc phiên, vào lại được ... DHP_104 P3  [EG]  mục 2.1
│  ├─ [CL]  Thuộc UC-04 Chỉnh sửa thời gian phiên ......................... 4
│  │   ├─ Ô Giờ kết thúc: chọn trên bảng chọn giờ → ô tự điền HH:MM; X → header không đổi ... DHP_105 P3  DHPH_18
│  │   ├─ Giờ `11-00` → báo sai định dạng HH:MM ........................... DHP_106 P3  DHPH_15
│  │   ├─ Giờ `11:xx` → báo lỗi ........................................... DHP_107 P3  DHPH_19
│  │   └─ Ngày kết thúc gõ MM/DD/YYYY `12/31/2026` → báo lỗi, không đổi im lặng ... DHP_108 P3  DHPH_10
│  └─ [ST]  Thuộc UC-05 Điểm danh / UC-06 Xóa thành phần .................. 4
│      ├─ Vắng mặt → chu_tri điểm danh hộ → «Đã điểm danh», bộ đếm Vắng −1, Đã điểm danh +1 ... DHP_109 P2  TPTD_102
│      ├─ Đã điểm danh → chu_tri báo vắng hộ → «Vắng mặt», bộ đếm Đã điểm danh −1, Vắng +1 ... DHP_110 P2  TPTD_103
│      ├─ thu_ky điểm danh hộ thanh_vien .................................. DHP_111 P1  TPTD_102 «Chủ trì/thư kí»
│      └─ thu_ky xóa thành phần nguoi_duyet_tl ............................ DHP_112 P1  TPTD_105 «Chủ trì/thư kí»
│
└─ [ET]  Charter ET-W3-DHP · phiên 2 nội dung, 4 vai trò đồng thời: bắt đầu/kết thúc, gia hạn, điểm danh, thêm/xóa thành phần · 45 phút
```

### 4.3 Ma trận phủ theo kỹ thuật

<!-- TECH_DHP -->
| UC | EP | BVA | DT | ST | EG | CL | AUTHZ | ET |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| UC-01 Vào phòng họp | – | – | – | – | – | 14 | – | 1 (cả sheet) |
| UC-02 Bắt đầu & kết thúc phiên | – | – | – | 8 | – | – | – | – |
| UC-03 Bắt đầu & kết thúc nội dung | – | – | – | 6 | – | – | – | – |
| UC-04 Chỉnh sửa thời gian phiên | – | 3 | – | – | 1 | 16 | – | – |
| UC-05 Thành phần tham dự — điểm danh | – | – | 1 | – | – | 29 | – | – |
| UC-06 Thêm / xóa thành phần trong phòng | – | – | – | – | – | 16 | – | – |
| UC-07 An toàn thông tin & khác | – | – | – | – | 3 | 3 | – | – |
| UC-08 Bổ sung sau review Jordan W3 | – | – | – | 5 | 3 | 4 | – | – |
<!-- /TECH -->

### 4.4 Bảng happy path

| UC | Dạng đầu vào hợp lệ | Vai trò | Lớp dữ liệu | Vòng đời |
|---|---|---|---|---|
| Vào phòng | — | thanh_vien DHP_01 · chu_tri DHP_05 · thu_ky DHP_06 | phiên Đang diễn ra | rời → vào lại DHP_10 · F5 DHP_11 |
| Bắt đầu / kết thúc phiên | — | chu_tri DHP_15–16 | không nội dung DHP_16 · có nội dung đang chạy DHP_18 | Công bố → Đang diễn ra → Hoàn thành DHP_15–16 |
| Bắt đầu / kết thúc nội dung | — | chu_tri DHP_23, 25 | 2 nội dung | Chưa diễn ra → Đang diễn ra → Đã kết thúc DHP_23, 25–26 |
| Chỉnh sửa thời gian | +30 phút DHP_30 · +1 phút DHP_42 · chọn ngày trên lịch DHP_45 | chu_tri | không trùng DHP_30 · trùng phòng DHP_32 | gửi → duyệt DHP_33 |
| Điểm danh | lý do vắng DHP_52 | thanh_vien DHP_50 · chu_tri hộ DHP_51, 59 | – | điểm danh → Kết thúc điểm danh DHP_60 |
| Thêm / xóa thành phần | nguoi_duyet_tl DHP_79 · nhiều người DHP_87 | chu_tri | phiên DHP_79 · nội dung DHP_80 | xóa → thêm lại DHP_89, 93 |

### 4.5 Ma trận control

| Control | Mặc định | Hợp lệ điển hình | Biến thể hợp lệ | Không hợp lệ / bị chặn | Biên / hủy |
|---|---|---|---|---|---|
| Nút «Tham gia phiên họp» | DHP_01 | DHP_01 | DHP_05–06, 10–11 | DHP_02, 04, 08 | DHP_03 (Q-111) |
| Bắt đầu / Kết thúc phiên | DHP_05 | DHP_15–16 | DHP_17–18, 20–22 | DHP_95 | DHP_19 |
| Bắt đầu / Kết thúc nội dung | DHP_24 | DHP_23, 25 | DHP_26 | DHP_24 | DHP_27–28 |
| Ô Giờ kết thúc (HH:MM) | DHP_29 | DHP_30 | DHP_32 | DHP_36–39, 41, 43 | DHP_40–42 [BVA] · DHP_44 |
| Ô Ngày kết thúc (date picker) | DHP_29 | DHP_45 | – | DHP_46–47 | DHP_48 |
| Duyệt gia hạn | – | DHP_33 | – | DHP_34 | DHP_35 (Q-116) · DHP_31 |
| Panel Thành phần — điểm danh | DHP_49 | DHP_50 | DHP_51, 59–60 | DHP_61 (Q-113) | – |
| Popup lý do vắng trong phòng | DHP_52 | DHP_52 | DHP_57 | DHP_54–56 | DHP_58 ⚠0 Q-117 · DHP_53 |
| Lọc trạng thái điểm danh | DHP_49 | DHP_63 | DHP_62, 64–65 | DHP_66 | – |
| Ô tìm thành phần | DHP_49 | DHP_67 | DHP_69–70, 73 | DHP_68, 71–72 | – |
| Chọn theo nội dung (nhiều) | DHP_74 | DHP_75 | DHP_76–77 | – | DHP_78 |
| Popup Thêm thành phần | DHP_84 | DHP_79 | DHP_80, 87–88 | DHP_85–86 | DHP_81–83 |
| Xóa thành phần | DHP_89 | DHP_89 | DHP_91, 93 | DHP_90, 94 | DHP_92 |

---

## 5. Sheet «Trong phiên - Diễn biến» — prefix `HKG_DBP_` — **100 TC**

### 5.1 Business rule & chuyển trạng thái

| BR | Nội dung | Nguồn |
|---|---|---|
| DBP-BR01 | Chủ trì, thư ký thêm diễn biến chung; người tham dự, hỗ trợ chỉ nhập nội dung phát biểu | DBPH_1–3 |
| DBP-BR02 | Diễn biến: không rỗng / toàn khoảng trắng, không giới hạn, HTML hiện dạng text, trim, được trùng, gắn thẻ @người, chèn sau diễn biến khác; xếp cũ trước mới sau; hiển thị đồng nhất mọi người | DBPH_13–23, 67–71, 90 |
| DBP-BR03 | Sửa / xóa diễn biến của mình (xóa có xác nhận); không sửa / xóa diễn biến hệ thống và của người khác | DBPH_76–85 |
| DBP-BR04 | Tìm diễn biến: không phân biệt hoa thường, trim, giữ kết quả sau F5 | DBPH_5–12, 64–66 |
| DBP-BR05 | Đăng ký phát biểu → danh sách đăng ký ở chủ trì (Tên, Chức vụ, Đơn vị, Nội dung phiên, Nội dung phát biểu, Duyệt / Từ chối); hủy trước khi duyệt | DBPH_56–63, 88–89, 97–98 · TPTD_5 |
| DBP-BR06 | Duyệt → Đang phát biểu; Từ chối + lý do → chỉ chủ trì/thư ký và người bị từ chối thấy diễn biến; Kết thúc phát biểu → ra khỏi danh sách | DBPH_90–96 · TPTD_87–90 |
| DBP-BR07 | Chỉ định phát biểu từ diễn biến (@người / @đơn vị) hoặc từ danh sách (chỉ người Đã điểm danh), nội dung được bỏ trống | DBPH_24–34, 86–87 · TPTD_8–18, 63–68 |

```
Chưa đăng ký ──► Đã đăng ký       (gửi nội dung phát biểu)     DBP_42
Đã đăng ký ──► Chưa đăng ký       (Hủy đăng ký)                DBP_50
Đã đăng ký ──► Đang phát biểu     (chu_tri Duyệt)              DBP_53
Đã đăng ký ──► Bị từ chối         (chu_tri Từ chối + lý do)    DBP_56
Đang phát biểu ──► Kết thúc       (Kết thúc phát biểu)         DBP_62
Đã điểm danh ──► Đang phát biểu   (Chỉ định)                   DBP_67
Chưa điểm danh / Vắng mặt ──► ✗ Chỉ định                       DBP_72
```

### 5.2 Cây

```
SHEET: Trong phiên - Diễn biến          prefix HKG_DBP          100 TC + 1 charter
│
├─ UC-01  Panel Diễn biến ................................................ 6
│  └─ [CL]  Giao diện & quyền (DBPH_1–4) .................................. 6
│      ├─ Mặc định panel Diễn biến (phiên Công bố, chu_tri trong phòng chưa Bắt đầu): tiêu đề + ngày, Tìm · Trình chiếu · Mở rộng · X, «Hiện tại chưa có diễn biến nào để hiển thị.», nút làm mới ... DBP_01 P1  ★happy · [Observed 2026-10-07]
│      ├─ chu_tri / thu_ky có ô thêm diễn biến ............................ DBP_02 P1  DBPH_1–2
│      ├─ thanh_vien / ho_tro: ô «Nhập nội dung phát biểu…», không có ô thêm diễn biến chung ... DBP_03 P1  DBPH_3 · [Observed 2026-10-06]
│      ├─ Tổng thể giao diện panel Diễn biến .............................. DBP_04 P3  DBPH_4
│      ├─ Bấm làm mới → thấy diễn biến người khác vừa thêm ................ DBP_05 P2  [Observed nút Làm mới diễn biến]
│      └─ Trình chiếu / Mở rộng panel Diễn biến ........................... DBP_06 P3  [Observed]
│
├─ UC-02  Thêm diễn biến ................................................. 15
│  └─ [CL]  Ô nhập diễn biến (DBPH_13–23, 67–71) .......................... 15
│      ├─ chu_tri thêm `QA-AUTOTEST diễn biến <RUN_ID>` → Gửi → hiện tên người thêm, nội dung, giờ; xếp cũ trước mới sau ... DBP_07 P0  ★happy · DBPH_67
│      ├─ Gắn thẻ `@QA-AUTOTEST Thành viên` → diễn biến có người được gắn ... DBP_08 P1  DBPH_68
│      ├─ Gắn 2 người trong một diễn biến ................................. DBP_09 P2  DBPH_69
│      ├─ Chèn diễn biến sau diễn biến khác (More → Thêm diễn biến → V) ... DBP_10 P2  DBPH_70
│      ├─ Chèn diễn biến: X → không thêm .................................. DBP_11 P3  DBPH_71
│      ├─ Toàn khoảng trắng → nút Gửi bị khóa ............................. DBP_12 P2  DBPH_15
│      ├─ Chữ có dấu `Khánh QC` → nhận .................................... DBP_13 P3  DBPH_16
│      ├─ Số và ký tự đặc biệt `1234323232 $%$#^&$%` → nhận ............... DBP_14 P3  DBPH_17–18
│      ├─ Diễn biến 5.000 ký tự (spec «không giới hạn») — ghi nhận ........ DBP_15 P3  DBPH_19 · [PENDING Q-HKG-117]
│      ├─ Thẻ HTML `<b>Test</b>` → hiển thị dạng text ..................... DBP_16 P2  DBPH_20
│      ├─ Khoảng trắng đầu/cuối → trim .................................... DBP_17 P3  DBPH_21
│      ├─ Dán nội dung → như gõ tay ....................................... DBP_18 P3  DBPH_22
│      ├─ Trùng diễn biến trước → cho phép ................................ DBP_19 P3  DBPH_23
│      ├─ Shift+Enter xuống dòng, Enter gửi — ghi nhận .................... DBP_20 P3  Note demo 20.11.2024
│      └─ thanh_vien thấy diễn biến chủ trì vừa thêm ...................... DBP_21 P1  DBPH_3 · DBPH_67
│
├─ UC-03  Sửa / xóa diễn biến ............................................ 10
│  └─ [CL]  More → Chỉnh sửa / Xóa (DBPH_76–85) ........................... 10
│      ├─ chu_tri sửa diễn biến của mình → Gửi → nội dung mới ............. DBP_22 P1  ★happy · DBPH_76
│      ├─ Sửa: xóa hết nội dung → Gửi bị khóa, báo «Nội dung không được để trống» ... DBP_23 P2  DBPH_77 · [chữ: PENDING Q-HKG-107]
│      ├─ Sửa: X → giữ nội dung cũ ........................................ DBP_24 P3  DBPH_78
│      ├─ Không sửa được diễn biến hệ thống tự tạo ........................ DBP_25 P1  DBPH_79
│      ├─ chu_tri xóa diễn biến → hộp xác nhận → Xóa → mất khỏi danh sách ... DBP_26 P1  ★happy · DBPH_83
│      ├─ Xóa: Hủy → còn nguyên ........................................... DBP_27 P3  DBPH_84
│      ├─ Không xóa được diễn biến hệ thống tự tạo ........................ DBP_28 P1  DBPH_85
│      ├─ thanh_vien sửa nội dung phát biểu của mình → V → nội dung mới ... DBP_29 P2  DBPH_80
│      ├─ thanh_vien sửa nội dung phát biểu: X → giữ ...................... DBP_30 P3  DBPH_81
│      └─ thanh_vien không sửa được diễn biến của người khác .............. DBP_31 P1  DBPH_82
│
├─ UC-04  Tìm kiếm diễn biến ............................................. 10
│  └─ [CL]  Ô tìm diễn biến (DBPH_5–12, 64–66) ............................ 10
│      ├─ Mặc định trống, placeholder «Tìm kiếm diễn biến» ................ DBP_32 P3  DBPH_5
│      ├─ Tìm từ khóa có trong diễn biến → chỉ diễn biến chứa từ khóa ..... DBP_33 P2  ★happy · DBPH_64
│      ├─ Tìm từ khóa không có → «Không có giá trị hợp lệ» ................ DBP_34 P3  DBPH_65
│      ├─ F5 sau khi tìm → từ khóa và kết quả vẫn giữ ..................... DBP_35 P3  DBPH_66
│      ├─ Tìm chữ HOA → không phân biệt ................................... DBP_36 P3  DBPH_8
│      ├─ Tìm ký tự đặc biệt `%^&*()` → không lỗi ......................... DBP_37 P3  DBPH_7
│      ├─ Tìm thẻ HTML → không lỗi ........................................ DBP_38 P3  DBPH_9
│      ├─ Tìm có khoảng trắng đầu/cuối → trim ............................. DBP_39 P3  DBPH_10
│      ├─ Tìm tiếng Việt có dấu ........................................... DBP_40 P3  DBPH_11
│      └─ Dán từ khóa ..................................................... DBP_41 P3  DBPH_12
│
├─ UC-05  Đăng ký & hủy phát biểu ........................................ 11
│  └─ [ST]  Chưa đăng ký → Đã đăng ký → Hủy (DBPH_56–63, 88–89, 97–98) .... 11
│      ├─ thanh_vien nhập `QA-AUTOTEST đăng ký phát biểu <RUN_ID>` → gửi → diễn biến ở chủ trì, thư ký, người đăng ký; có trong «Danh sách đăng ký phát biểu» ... DBP_42 P0  ★happy · DBPH_88 · [Observed 2026-10-06]
│      ├─ Gửi để trống nội dung đăng ký — ghi nhận ........................ DBP_43 P2  DBPH_57
│      ├─ Nội dung đăng ký có ký tự đặc biệt → không lỗi .................. DBP_44 P3  [CL]  DBPH_58
│      ├─ Nội dung đăng ký có thẻ HTML → dạng text ........................ DBP_45 P3  [CL]  DBPH_60
│      ├─ Nội dung đăng ký khoảng trắng đầu/cuối → trim ................... DBP_46 P3  [CL]  DBPH_61
│      ├─ Nội dung đăng ký tiếng Việt có dấu .............................. DBP_47 P3  [CL]  DBPH_62
│      ├─ Dán nội dung đăng ký ............................................ DBP_48 P3  [CL]  DBPH_63
│      ├─ Danh sách đăng ký (chủ trì): Tên, Chức vụ, Đơn vị, Nội dung phiên, Nội dung phát biểu, nút Duyệt / Từ chối ... DBP_49 P1  TPTD_5
│      ├─ Hủy đăng ký trước khi duyệt → mất khỏi danh sách của chủ trì .... DBP_50 P1  DBPH_97
│      ├─ Thành viên đại diện đơn vị đăng ký thay đơn vị .................. DBP_51 P2  DBPH_89 · DBPH_98 · [PENDING Q-HKG-110]
│      └─ Đăng ký 2 lần liên tiếp — ghi nhận .............................. DBP_52 P3  mục 16 ✗
│
├─ UC-06  Duyệt · từ chối · kết thúc phát biểu ........................... 12
│  └─ [ST]  Đã đăng ký → Đang phát biểu → Kết thúc / Bị từ chối (DBPH_90–96, TPTD_87–90) ... 12
│      ├─ chu_tri Duyệt → người đó «Đang phát biểu», diễn biến [Đang phát biểu], nút đổi thành «Kết thúc phát biểu» ... DBP_53 P0  ★happy · TPTD_87 · DBPH_90
│      ├─ Duyệt khi đang có người phát biểu → người mới cũng vào Đang phát biểu — ghi nhận ... DBP_54 P2  TPTD_88
│      ├─ Duyệt 1 trong 2 đăng ký → người còn lại vẫn trong danh sách ..... DBP_55 P2  DBPH_91
│      ├─ chu_tri Từ chối + lý do → không phát biểu được, mất khỏi danh sách; diễn biến chỉ hiện với chủ trì/thư ký và người bị từ chối ... DBP_56 P1  TPTD_89 · DBPH_93
│      ├─ Từ chối: X → vẫn có Duyệt / Từ chối ............................. DBP_57 P3  DBPH_95
│      ├─ Từ chối để trống lý do — bắt buộc (DBPH_96) hay không (DBPH_47) — ghi nhận ... DBP_58 P2  [PENDING Q-HKG-114]
│      ├─ Lý do từ chối phát biểu có thẻ HTML → dạng text ................. DBP_59 P3  [CL]  DBPH_52
│      ├─ Lý do từ chối phát biểu khoảng trắng đầu/cuối → trim ............ DBP_60 P3  [CL]  DBPH_53
│      ├─ Lý do từ chối phát biểu 5.000 ký tự — ghi nhận .................. DBP_61 P3  [CL]  DBPH_51 · [PENDING Q-HKG-117]
│      ├─ Kết thúc phát biểu → không phát biểu tiếp, diễn biến chuyển kết thúc, mất khỏi danh sách đăng ký ... DBP_62 P1  ★happy · TPTD_90
│      ├─ Người đã kết thúc phát biểu đăng ký lại được .................... DBP_63 P3  TPTD_90
│      └─ Đơn vị đăng ký được duyệt → người đại diện / được ủy quyền phát biểu ... DBP_64 P2  DBPH_92 · [PENDING Q-HKG-110]
│
├─ UC-07  Chỉ định phát biểu ............................................. 11
│  └─ [CL]  Từ diễn biến và từ danh sách thành phần (DBPH_24–34, 86–87, TPTD_8–18, 63–68) ... 11
│      ├─ Chỉ định từ diễn biến: (+) → Chỉ định phát biểu → `@QA-AUTOTEST Thành viên` → Gửi → diễn biến chỉ định, người đó được sửa nội dung ... DBP_65 P1  ★happy · DBPH_86 · [tiền đề Q-HKG-16: không thấy control → Blocked]
│      ├─ Chỉ định đơn vị `@Phòng Công nghệ thông tin phát biểu` .......... DBP_66 P2  DBPH_87 · [tiền đề Q-HKG-16: không thấy control → Blocked]
│      ├─ Chỉ định từ danh sách: người Đã điểm danh + nội dung → tích xanh → lên đầu danh sách đăng ký, diễn biến [Chỉ định phát biểu], hiện Kết thúc phát biểu ... DBP_67 P1  ★happy · TPTD_63 · [tiền đề Q-HKG-16: không thấy control → Blocked]
│      ├─ Chỉ định khi đang có người phát biểu ............................ DBP_68 P2  TPTD_64
│      ├─ Chỉ định bỏ trống nội dung → vẫn thành công ..................... DBP_69 P2  TPTD_65
│      ├─ Chỉ định: X → không chỉ định .................................... DBP_70 P3  TPTD_66
│      ├─ Chỉ định: F5 giữa chừng → không chỉ định ........................ DBP_71 P3  TPTD_67
│      ├─ Không chỉ định được người Chưa điểm danh / Vắng mặt ............. DBP_72 P1  TPTD_68
│      ├─ Nội dung chỉ định toàn khoảng trắng → trim, vẫn chỉ định không nội dung ... DBP_73 P3  TPTD_10
│      ├─ Nội dung chỉ định có thẻ HTML → dạng text ....................... DBP_74 P3  TPTD_15
│      └─ Nội dung chỉ định 5.000 ký tự — ghi nhận ........................ DBP_75 P3  TPTD_14 · [PENDING Q-HKG-117]
│
├─ UC-08  An toàn thông tin & đồng thời .................................. 6
│  └─ [EG]  ATTT (lane security) và xung đột .............................. 6
│      ├─ Stored XSS ở diễn biến → không thực thi ở màn thành viên ........ DBP_76 P0  [security]
│      ├─ Stored XSS ở nội dung phát biểu → không thực thi ở màn chủ trì ... DBP_77 P1  [security]
│      ├─ thanh_vien gọi API duyệt phát biểu → bị từ chối ................. DBP_78 P1  [security]
│      ├─ thanh_vien gọi API xóa diễn biến của chủ trì → bị từ chối ....... DBP_79 P1  [security]
│      ├─ chu_tri và thu_ky cùng duyệt một đăng ký → kết quả nhất quán, không 5xx ... DBP_80 P3  mục 16
│      └─ chu_tri xóa diễn biến trong khi thu_ky đang sửa diễn biến đó .... DBP_81 P3  mục 18
│
├─ UC-09  Bổ sung sau review Jordan W3 ................................... 19
│  ├─ [ST]  Thuộc UC-01 / UC-02 — diễn biến hệ thống ...................... 4
│  │   ├─ Diễn biến hệ thống khi Bắt đầu / Kết thúc phiên ................. DBP_82 P1  DBPH_72 · DBPH_73 · lệch → Spec mismatch
│  │   ├─ Diễn biến hệ thống khi Bắt đầu / Kết thúc nội dung ND1 .......... DBP_83 P1  DBPH_72 · DBPH_73 · lệch → Spec mismatch
│  │   ├─ Diễn biến còn đủ sau F5 và sau khi rời phòng vào lại ............ DBP_84 P2  DBPH_67
│  │   └─ Diễn biến của phiên Hoàn thành — xem / thêm được không — ghi nhận ... DBP_85 P3  [PENDING Q-HKG-128]
│  ├─ [CL]  Thuộc UC-02/03/04 — vai thư ký và tìm kiếm .................... 7
│  │   ├─ thu_ky thêm diễn biến → hiện tên thư ký, nội dung, giờ .......... DBP_86 P1  DBPH_2 · DBPH_67
│  │   ├─ thu_ky sửa diễn biến của chính mình ............................. DBP_87 P2  DBPH_2 · DBPH_76
│  │   ├─ thu_ky xóa diễn biến của chính mình ............................. DBP_88 P2  DBPH_2 · DBPH_83
│  │   ├─ thu_ky sửa / xóa diễn biến của chu_tri — ghi nhận ............... DBP_89 P2  DBPH_2 · [PENDING Q-HKG-127]
│  │   ├─ Tìm diễn biến theo tên người tham dự `Thành viên` ............... DBP_90 P3  DBPH_64
│  │   ├─ Nội dung chỉ định phát biểu từ diễn biến toàn khoảng trắng → nút Gửi khóa ... DBP_91 P3  DBPH_26 · [tiền đề Q-HKG-16: không thấy control → Blocked]
│  │   └─ Chỉ định trùng người đang được chỉ định ......................... DBP_92 P3  DBPH_34 · [tiền đề Q-HKG-16: không thấy control → Blocked]
│  └─ [ST]  Thuộc UC-05/06 — đăng ký, duyệt, từ chối (chuyển ✗) ........... 8
│      ├─ thu_ky Duyệt / Từ chối đăng ký phát biểu ........................ DBP_93 P1  DBPH_2 · DBPH_88 · TPTD_87
│      ├─ Người bị từ chối đăng ký lại — ghi nhận ......................... DBP_94 P3  TPTD_90
│      ├─ Duyệt dòng đăng ký đã bị hủy (tab cũ) → không vào Đang phát biểu ... DBP_95 P2  mục 16 ✗
│      ├─ Hủy đăng ký khi đang phát biểu — ghi nhận ....................... DBP_96 P2  mục 16 ✗
│      ├─ Từ chối dòng đã được duyệt — ghi nhận ........................... DBP_97 P2  mục 16 ✗
│      ├─ Từ chối 1 trong 2 đăng ký → người còn lại vẫn có Duyệt / Từ chối ... DBP_98 P3  DBPH_94 · DBPH_91
│      ├─ chu_tri sửa nội dung đăng ký của thanh_vien ..................... DBP_99 P3  DBPH_88 mục 3
│      └─ Khách mời đăng ký phát biểu — chưa có tài khoản ................. DBP_100 P2  DBPH_3 · DBPH_88 · [PENDING Q-HKG-01]
│
└─ [ET]  Charter ET-W3-DBP · diễn biến & phát biểu realtime giữa chu_tri, thu_ky và 2 thành viên (thêm/sửa/xóa/duyệt chéo) · 40 phút
```

### 5.3 Ma trận phủ theo kỹ thuật

<!-- TECH_DBP -->
| UC | EP | BVA | DT | ST | EG | CL | AUTHZ | ET |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| UC-01 Panel Diễn biến | – | – | – | – | – | 6 | – | 1 (cả sheet) |
| UC-02 Thêm diễn biến | – | – | – | – | – | 15 | – | – |
| UC-03 Sửa / xóa diễn biến | – | – | – | – | – | 10 | – | – |
| UC-04 Tìm kiếm diễn biến | – | – | – | – | – | 10 | – | – |
| UC-05 Đăng ký & hủy phát biểu | – | – | – | 6 | – | 5 | – | – |
| UC-06 Duyệt · từ chối · kết thúc phát biểu | – | – | – | 9 | – | 3 | – | – |
| UC-07 Chỉ định phát biểu | – | – | – | – | – | 11 | – | – |
| UC-08 An toàn thông tin & đồng thời | – | – | – | – | 6 | – | – | – |
| UC-09 Bổ sung sau review Jordan W3 | – | – | – | 12 | – | 7 | – | – |
<!-- /TECH -->

### 5.4 Bảng happy path

| UC | Dạng đầu vào hợp lệ | Vai trò | Lớp dữ liệu | Vòng đời |
|---|---|---|---|---|
| Panel Diễn biến | — | chu_tri DBP_02 · thanh_vien DBP_03 | chưa có diễn biến DBP_01 | làm mới DBP_05 |
| Thêm diễn biến | văn bản DBP_07 · gắn thẻ DBP_08–09 · chèn DBP_10 · có dấu DBP_13 · số + ký tự DBP_14 | chu_tri DBP_07 · thanh_vien thấy DBP_21 | – | thêm → sửa DBP_22 → xóa DBP_26 |
| Sửa / xóa | — | chu_tri DBP_22, 26 · thanh_vien DBP_29 | diễn biến của mình | – |
| Tìm diễn biến | từ khóa có DBP_33 · có dấu DBP_40 | chu_tri | – | tìm → F5 DBP_35 |
| Đăng ký phát biểu | nội dung DBP_42 · có dấu DBP_47 | thanh_vien DBP_42 · đại diện đơn vị DBP_51 (Q-110) | – | đăng ký → hủy DBP_50 |
| Duyệt / từ chối / kết thúc | — | chu_tri DBP_53, 56, 62 | 2 đăng ký DBP_55 · đơn vị DBP_64 | Đã đăng ký → Đang phát biểu → Kết thúc DBP_53, 62 |
| Chỉ định phát biểu | @người DBP_65 · @đơn vị DBP_66 · từ danh sách DBP_67 | chu_tri | người Đã điểm danh | chỉ định → Kết thúc phát biểu DBP_67 |

### 5.5 Ma trận control

| Control | Mặc định | Hợp lệ điển hình | Biến thể hợp lệ | Không hợp lệ / bị chặn | Biên / hủy |
|---|---|---|---|---|---|
| Ô nhập diễn biến (textarea) | DBP_01 | DBP_07 | DBP_08–10, 13–14, 17–20 | DBP_12, 16 | DBP_15 ⚠0 Q-117 · DBP_11 |
| Menu More: Chỉnh sửa / Xóa | DBP_22 | DBP_22, 26 | DBP_29 | DBP_23, 25, 28, 31 | DBP_24, 27, 30 |
| Ô tìm diễn biến | DBP_32 | DBP_33 | DBP_35–36, 39–41 | DBP_34, 37–38 | – |
| Ô nội dung phát biểu (đăng ký) | DBP_03 | DBP_42 | DBP_44, 46–48, 51 | DBP_43, 45 | DBP_52 |
| Danh sách đăng ký: Duyệt / Từ chối / Kết thúc | DBP_49 | DBP_53, 62 | DBP_54–55, 64 | DBP_56, 78 | DBP_80 |
| Popup lý do từ chối phát biểu | DBP_56 | DBP_56 | DBP_60 | DBP_58 (Q-114), 59 | DBP_61 ⚠0 Q-117 · DBP_57 |
| Chỉ định phát biểu | DBP_65 | DBP_65, 67 | DBP_66, 68–69, 73 | DBP_72, 74 | DBP_75 ⚠0 Q-117 · DBP_70–71 |

---

## 6. Tổng

Màn chờ 104 · Ủy quyền 86 · Trong phiên - Điều hành 112 · Trong phiên - Diễn biến 100 · **tổng 402 TC + 4 charter**. Priority: P0 20 · P1 96 · P2 118 · P3 168. Ghi nhận/PENDING 95 · lane security 13.

## 7. Đề xuất gộp

Không đề xuất gộp (R-52). Các ô tìm kiếm ở 4 sheet (màn chờ, panel ủy quyền, thành phần trong phòng, diễn biến) là 4 control khác nhau nên sinh đủ checklist cho từng ô. MC_89 là case trỏ về MC_58–85 (thành phần của nội dung dùng chung cơ chế) — giữ 1 case, không nhân bản bộ lọc.

## 8. ⚠ CHỖ HỞ — câu hỏi mới (nối tiếp Q-HKG-106)

| Q | Câu hỏi | Ảnh hưởng | Hỏi ai |
|---|---|---|---|
| Q-HKG-107 | Chữ thông báo màn chờ và phòng họp: spec (UI cũ) «Lý do vắng mặt không được để trống» (MTT_21, 37, 51), «Không có giá trị hợp lệ» (TPTDc_28), «Nội dung không được để trống» (DBPH_77), lỗi giờ kết thúc để trống (DHPH_13), lý do vắng trong phòng để trống (TPTD_32–33). UI iMeeting chưa quan sát được chữ nào trong số này. Chấm theo chữ spec hay chữ UI mới? | MC_37, MC_63, UQ_33, DHP_36, DHP_54, DBP_23 · 6 TC | BA |
| Q-HKG-108 | Danh sách «Danh sách cá nhân/đơn vị có thể ủy quyền» ở panel Ủy quyền thay mặt: Observed 2026-10-07 hiện «Không có dữ liệu». Theo «Phân tích ủy quyền» R4–R7 danh sách phải có người chưa được mời, người cũng được mời và đơn vị. Danh sách lấy từ nguồn nào (cả hệ thống, cùng đơn vị, danh bạ)? Rỗng là do cấu hình/dữ liệu hay lỗi? | UQ_02, UQ_03, UQ_04, UQ_05, UQ_24 · 5 TC | BA / Dev |
| Q-HKG-109 | Người nhận ủy quyền chưa được mời (`nguoi_uy_quyen`) sau khi người ủy quyền Lưu: nhận thông báo qua kênh nào (chuông, email) và phiên có hiện ở Trang chủ không? (Thu hẹp — Jordan W3 #28: vế Lịch họp cá nhân đã có ở MTT_59.) | UQ_24 · 1 TC | BA |
| Q-HKG-110 | Màn chờ của đại diện đơn vị có những nút nào (MTT_9 #8 «Ủy quyền đại diện đơn vị» vs MTT_63 «Ủy quyền thay mặt đơn vị», Báo vắng)? Đăng ký phát biểu thay đơn vị do ai thực hiện? (Thu hẹp — D-26: Observed «không thấy phiên ở Lịch họp đơn vị» là lúc `quan_ly` chưa được gán QL lịch; «đại diện đơn vị là ai» đã có ở MTT_63, README §2.) | UQ_49, UQ_53, DBP_51, DBP_64 · 4 TC | BA |
| Q-HKG-111 | Nhãn trạng thái người tham dự ở màn chờ: chú thích lịch Observed «Tham gia · Chưa phản hồi · Vắng mặt · Được ủy quyền». Sau Báo vắng hiện chữ gì? Người ủy quyền khi đang chờ người nhận hiện gì, và sau khi người nhận Đồng ý / Từ chối hiện gì? Người đã Báo vắng có vào phòng họp được không? | MC_51, UQ_25, UQ_39, DHP_03 · 4 TC | BA |
| Q-HKG-112 | Quy tắc ủy quyền: (a) đã ủy quyền mà Xác nhận tham gia / Báo vắng → spec MTT_33, MTT_36 «hủy ủy quyền», UseCase Màn hình chờ «chặn» — theo bên nào? (b) Lưu khi chưa chọn ai báo gì? (c) Được chọn nhiều người nhận cùng lúc không (Note Ủy quyền 18.09.2024)? (d) Đổi / xóa ủy quyền sau khi người nhận đã Đồng ý có được không? (e) Đã «Tham gia» còn ủy quyền được không; nếu được thì Tham gia bị hủy hay giữ? | MC_29, MC_53, UQ_21, UQ_22, UQ_48, UQ_84 · 6 TC | BA |
| Q-HKG-113 | UI điều hành trong phòng iMeeting: (a) «Chỉnh sửa thời gian» nằm ở đâu — Observed chỉ thấy biểu tượng bánh răng; (b) nghĩa 2 nút bàn tay ở panel Thành phần (điểm danh / báo vắng?); (c) nút Kết thúc điểm danh ở đâu, sau khi kết thúc chủ trì còn điểm danh hộ được không; (d) nút Thêm thành phần trong phòng — Observed chưa thấy. | DHP_29, DHP_50, DHP_60, DHP_61, DHP_79 · 5 TC | BA / Dev |
| Q-HKG-114 | Lý do từ chối đăng ký phát biểu có bắt buộc không? Spec mâu thuẫn: DBPH_96 bắt buộc, DBPH_47 không bắt buộc. | DBP_58 · 1 TC | BA |
| Q-HKG-115 | Thao tác ở màn chờ theo trạng thái phiên: phiên Đã hủy / Hoàn thành còn nút Xác nhận tham gia · Ủy quyền thay mặt · Báo vắng không? Phiên Đang diễn ra có cho Xác nhận tham gia, Đồng ý ủy quyền không? | MC_16, MC_17, MC_35, UQ_44 · 4 TC | BA |
| Q-HKG-116 | Gia hạn phiên trùng phòng phải duyệt (DHPH_30–33): ai duyệt (QL lịch đơn vị, người có quyền «Duyệt phiên họp» — D-24), duyệt ở màn nào trên iMeeting? Tới giờ kết thúc cũ mà yêu cầu chưa được duyệt thì phiên kết thúc hay chạy tiếp (DHPH_31)? | DHP_32, DHP_33, DHP_34, DHP_35 · 4 TC | BA |
| Q-HKG-117 | Giới hạn độ dài thật của: lý do vắng (màn chờ, trong phòng), lý do từ chối ủy quyền, nội dung diễn biến, lý do từ chối phát biểu, nội dung chỉ định phát biểu. Spec ghi «không giới hạn» (MTT_26, DBPH_19, DBPH_51, TPTD_14, TPTD_37) — DB/API giới hạn bao nhiêu? | MC_42, UQ_38, DHP_58, DBP_15, DBP_61, DBP_75 · 6 TC | Dev |
| Q-HKG-118 | Mời cả đơn vị lẫn cá nhân thuộc đơn vị đó: bộ đếm thành phần đếm đơn vị là 1 dòng hay từng thành viên? Cá nhân có bị gộp vào dòng đơn vị không? Trạng thái dòng đơn vị đổi theo thành viên không? | — (chưa gắn case) | BA |
| Q-HKG-119 | Người đã «Vắng mặt» còn Báo vắng lại được không? Lý do mới thay, ghép, hay bị chặn? Có thông báo lần hai không? | MC_101 · 1 TC | BA |
| Q-HKG-120 | Thành phần mở URL màn chờ của phiên Chờ duyệt (chưa Công bố) thì bị chặn, xem được, hay thao tác được? | MC_103 · 1 TC | BA |
| Q-HKG-121 | Người được ủy quyền có ủy quyền tiếp cho người thứ 3 được không? CONFLICT: «Thao tác cho màn hình chờ» dòng 6 không cho; MTT_6, Note Ủy quyền 18.09.2024 cho. Trước hay sau Đồng ý; người trung gian còn trạng thái gì; người thứ 3 đại diện cho ai? | UQ_45, UQ_76 · 2 TC | BA |
| Q-HKG-122 | Trạng thái đơn vị đi theo người đại diện (Note demo 20.11.2024) hay giữ «Chưa phản hồi» khi người đại diện từ chối (MTT_54)? Thành viên thường Đồng ý thì đơn vị có chuyển «Tham gia» không (MTT_48 không nói)? | UQ_57, UQ_58, UQ_81 · 3 TC | BA |
| Q-HKG-123 | Cá nhân ủy quyền cho đơn vị đang được mời trong cùng phiên (Phân tích ủy quyền R7) có được không, khi Note Ủy quyền nói «một thành phần chỉ nhận một vai trò»? Lịch / màn chờ đơn vị hiển thị thế nào? | UQ_79 · 1 TC | BA |
| Q-HKG-124 | Chỉnh thời gian phiên Đang diễn ra: cận dưới của giờ kết thúc là giờ bắt đầu (DHPH_16) hay thời điểm hiện tại? Thông báo lỗi từng trường hợp? | DHP_40, DHP_41, DHP_42 · 3 TC | BA |
| Q-HKG-125 | Giờ kết thúc 00:00 hôm nay (trước giờ bắt đầu) bị chặn hay hiểu là 00:00 ngày mai? Có cờ «cho phép qua ngày» không (DHPH_20–21)? | DHP_44 · 1 TC | BA |
| Q-HKG-126 | Phiên Đã kết thúc còn thêm thành phần trong phòng được không? TPTD_92 ghi được, D-09 nói phiên Đã kết thúc không sửa. | DHP_88 · 1 TC | BA |
| Q-HKG-127 | Thư ký sửa / xóa chỉ diễn biến của mình hay cả diễn biến của chủ trì và người khác (DBPH_2 không nói phạm vi)? | DBP_89 · 1 TC | BA |
| Q-HKG-128 | Phiên đã kết thúc: panel Diễn biến còn xem được không, còn thêm / sửa / xóa / đăng ký phát biểu được không? | DBP_85 · 1 TC | BA |

**Dùng lại câu đã mở** (thêm ID wave 3 vào «Điền vào» của câu đó, không tạo mã mới — R-29):

| Q | Case wave 3 |
|---|---|
| Q-HKG-01 | MC_13, UQ_69, UQ_76, UQ_82, DBP_100 · 5 TC |
| Q-HKG-16 | DBP_65, DBP_66, DBP_67, DBP_91, DBP_92 · 5 TC |
| Q-HKG-49 | MC_12 · 1 TC |
| Q-HKG-68 | MC_49, UQ_20 · 2 TC |
| Q-HKG-70 | MC_95, MC_96, MC_97, DHP_98, DHP_99, DHP_100 · 6 TC |
| Q-HKG-76 | MC_80 · 1 TC |
| Q-HKG-85 | MC_44 · 1 TC |
| Q-HKG-95 | DHP_28, DHP_102 · 2 TC |
| Q-HKG-98 | DHP_16 · 1 TC |
| Q-HKG-101 | DHP_32 · 1 TC |
| Q-HKG-102 | MC_88, DHP_27 · 2 TC |
| Q-HKG-104 | — (dọn dữ liệu, không gắn lá) |
| Q-HKG-106 | — (dọn dữ liệu, không gắn lá) |

**Chặn diện rộng cần biết trước khi chạy:** Q-HKG-108 chặn bước chọn người nhận → toàn bộ UC-02…UC-04 của sheet Ủy quyền (UQ_24–48) sẽ `BLOCKED` nếu danh sách vẫn rỗng · Q-HKG-110 chặn UC-06 Ủy quyền (UQ_52–71) · Q-HKG-106 (dọn phiên đã chạy) áp cho mọi case sheet Điều hành / Diễn biến.

## 9. Thứ tự sinh & dữ liệu

- Sinh MC → UQ → DHP → DBP (UQ dùng trạng thái màn chờ; DBP cần phiên Đang diễn ra và điểm danh của DHP).
- Hằng số và hàm dựng chung tách `tc-data/_w3.js` (theo khuôn `_w2.js`: `k(id…)` lấy nhóm / priority / kỹ thuật / ref từ `w3-plan.js`), dữ liệu case `mc.js` · `uq.js` · `dhp.js` · `dbp.js`.
- Case cần 2 người cùng thao tác (chủ trì thấy kết quả của thành viên) dùng 2 phiên trình duyệt riêng, mỗi bước ghi rõ đang ở tài khoản nào.
- Case cần phiên **sắp hết giờ** (DHP_20) tạo phiên kéo dài ngắn (giờ kết thúc = hiện tại + vài phút), không chờ phiên dài.
- **Thứ tự chạy bắt buộc (sau Jordan W3):** DHP_48 trước DHP_40–42 · DHP_32 trước DHP_30 · DBP_82 trước DBP_25, 28 · DBP_87, 89 trước DBP_81 · MC_58 trước MC_59 · MC_88 trước MC_89.
- **Nhóm dùng chung phiên (R-34, Jordan #85, #127):** `QA-AUTOTEST DHP_UI <RUN_ID>` — DHP_09 dựng, DHP_12–14, 67–74, 78, 98, 99 dùng, DHP_100 dọn; `QA-AUTOTEST DBP_UI <RUN_ID>` — DBP_04, 06 dùng, DBP_32 dọn. Chạy liền nhau trong khung 2 giờ của phiên; chạy lẻ thì case tự dựng theo bước của case đầu nhóm.
- **Phiên Đang diễn ra ở sheet Diễn biến** dựng bằng `CHAY_XN`: thành phần Xác nhận khi phiên còn Công bố rồi chủ trì mới Bắt đầu — tránh vùng Q-HKG-115.

## 10. Cần bạn trả lời trước khi sinh — **đã trả lời «ok» 2026-10-07**

1. **Prefix và tên sheet:** `HKG_MC_` «Màn chờ» · `HKG_UQ_` «Ủy quyền» · `HKG_DHP_` «Trong phiên - Điều hành» · `HKG_DBP_` «Trong phiên - Diễn biến» — được không? (kế hoạch gốc gộp Điều hành + Diễn biến vào sheet 15; blueprint tách 2 sheet vì > 180 TC)
2. Có nhánh nào **thừa** / **thiếu**? (gợi ý xem: UC-06 Ủy quyền đơn vị đang phụ thuộc Q-HKG-110; khách mời MC_13 chờ Q-HKG-01)
3. Các `⚠0` (độ dài lý do / diễn biến — Q-HKG-117): cho số luôn hay để case ghi nhận `BLOCKED`?
4. Priority đã hợp lý chưa?

Gõ `ok` nếu duyệt nguyên trạng.
