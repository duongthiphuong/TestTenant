# Blueprint wave 4 — Tài liệu: cấu hình trong form phiên · panel Quản trị phiên · tài liệu & ghi chú trong phiên (hệ iMeeting)

> `gen-testcase` mode manual · Morgan · 2026-10-07 · ✅ **CỔNG 2 đã qua** — khảo sát UI 2026-10-08, lá đã chỉnh theo UI thật; QA (Trang) duyệt sinh test case 2026-10-08.
> Kế hoạch: `KE-HOACH-PHAM-VI_20261006.md` §4 wave 4 = sheet 10 Tài liệu phiên - Cấu hình · 12 Quản trị phiên · 16 Trong phiên - Tài liệu, ghi chú.
> Sheet 10 (199 lá) và sheet 16 (250 lá) vượt khung 180 → **đề xuất tách mỗi sheet làm đôi** theo ranh giới UC (QA quyết ở §13). Blueprint đang render theo phương án tách: **5 sheet**.
> Cây sinh từ `tc-data/w4-plan.js` (cắt sheet) + `w4-plan-tlc.js` · `w4-plan-qtp.js` · `w4-plan-tlp.js` (nội dung lá) — ID và số đếm lấy từ đó (R-53). Render lại: `node tc-data/w4-render-blueprint.js`.

## 0. Nguồn & dấu vân tay

| Nguồn | Nội dung | Source Type |
|---|---|---|
| `Test report - Meeting Cấu hình phiên họp` — sheet «Tài liệu phiên họp» (TLPH_1…276; hàng không mã TLPH R65, R66) | tab Tài liệu trong form Tạo mới / Chỉnh sửa phiên: chủ đề, người duyệt, chuẩn bị, truy cập, upload, nhóm, hạn truy cập | FSD (report khách — UI cũ) |
| `Test report - Meeting Quản trị phiên họp` — sheet Thành phần tham dự (MHQT_1…66) · Tài liệu (QTTL_1…7, hàng không mã «QTPH R<hàng>» R15–R257) | panel Quản trị: duyệt / từ chối, bộ đếm, lọc, đổi trạng thái tham dự hộ | FSD (report khách — UI cũ) |
| `Test Report - Meeting Màn hình tham dự phiên họp` — sheet Tài liệu phiên họp (`TPTDt_x`, đổi tên vì trùng TPTD_ wave 3) · Tài liệu cá nhân (TLCN_x) · Ghi chú (GC_x) | tài liệu, tài liệu cá nhân, ghi chú trong phòng | FSD (report khách — UI cũ) |
| `Test report - Meeting Màn hình chờ` — sheet Màn tài liệu phiên họp (`TLPHc_x`) · Màn tài liệu cá nhân (`TLCNc_x`) | tài liệu ở màn chờ | FSD (report khách — UI cũ) |
| `UC Cấu hình phiên họp` · `UC Màn quản trị phiên họp` · `Module Họp Không Giấy` · `Phân tích nghiệp vụ tham gia cuộc họp` · `Update cuộc họp nhiều nội dung` | phạm vi UC, vai trò | UC / BR |
| Note meeting 02/08/2024 · Note Tài liệu cuộc họp 09-08-2024 · Note demo Quản trị tài liệu 04.10.2024, 11.10.2024 · Note demo quản trị thành phần 10-09-2024 · Note Họp không giấy | tự động duyệt, đồng bộ, thông báo duyệt, hạn truy cập, bỏ phân trang | Biên bản demo |
| `README.md` §2, §4.1, §4.2 · `decisions.md` D-01…D-26 · `pending/README.md` · `defects/BUG-LIST.md` (L-01 ADO #7981) | vòng đời tài liệu, vai trò, tài khoản, lỗi đang mở | BR đã chốt |
| `IMPACT-iMeeting-20261006.md` §1, §5 · blueprint wave 2, wave 3 · `MAP-cu-moi.md` | panel Quản trị Observed (3 tab, bộ đếm, nút Duyệt / Từ chối), thanh công cụ phòng họp, case đã có | **Observed** — không tự dùng để chấm Fail |
| `checklist_case_theo_loai_control.md` · `learnings.md` (R-01…R-69) | case bắt buộc theo control (giữ nguyên toàn bộ) | Checklist |
| `shared/upload-fixtures/` | file mẫu valid / invalid / empty / corrupted / mime-mismatch / filename-edge / security | Dữ liệu thăm dò dùng chung (D-03) |

**Dấu vân tay quan sát (E-02):** `IMPACT-iMeeting-20261006.md` (`https://hopkhonggiay.ddns.net` · 2026-10-06 · alias) và **khảo sát UI wave 4** `results/survey-wave4-2026-10-08T04-29-23/BAO-CAO-KHAO-SAT.md` (`https://hopkhonggiay.ddns.net` · bundle `app-ByPqDl1K.js` · 2026-10-08 04:09–04:38 UTC · `admin_A`, `chu_tri`, `thanh_vien`). Lá chỉnh theo khảo sát gắn `[Observed KS 2026-10-08]`.

⚠ **Khảo sát 2026-10-08 — FAIL tiềm năng (chưa log bug, QA hoãn log):** tài liệu tải lên ở form «Cập nhật phiên họp» (phiên Công bố) **mất sau khi Lưu**, 3/3 lượt (`uploadAttachmentBlob` 200, `PUT meeting-config` 200, đọc lại `files = []`). Case gốc: lá happy path upload ở sheet «Tài liệu phiên - Tệp, nhóm». Mọi case cần «phiên có tài liệu» dựng qua form sẽ ghi Blocked theo case gốc khi file mất, không Failed lặp.

⚠ **Chưa quan sát được:** phiên Đang diễn ra (bấm «Bắt đầu phiên họp» không sinh request — L-02 / ADO #7982), `thanh_vien` trong phòng (nút «Tham gia phiên họp» mờ khi phiên Công bố).

**Observed đã có** (IMPACT 2026-10-06 + khảo sát 2026-10-08):

| Màn | Quan sát (IMPACT 2026-10-06) |
|---|---|
| Panel Quản trị phiên | 3 tab Tài liệu · Phiếu biểu quyết · Thành phần tham dự · bộ đếm tài liệu · cột Thành phần chuẩn bị, Hạn truy cập · nút **Duyệt · Từ chối trên thanh công cụ** · Duyệt / Từ chối **không có tác dụng**, «Tổng 0» có dòng ma (**L-01, ADO #7981**) · chưa thấy cấp Chủ đề / Nhóm |
| `nguoi_duyet_tl` | **không thấy phiên** ở Trang chủ / Lịch; Tổng thành phần 5 không tính người duyệt tài liệu (Q-HKG-49) |
| Phòng họp | thanh công cụ đáy: Điều hành · Tài liệu · Ghi chú · Biểu quyết · Thành phần · Nhắn tin · Hỗ trợ · Rời phòng; icon không tooltip; **không có icon Tài liệu cá nhân riêng** (Q-HKG-165) · KS 08/10: panel Tài liệu có **tab Phiên họp / Cá nhân**, bộ đếm, Thêm chủ đề, Thêm hành động · panel Ghi chú có «Gửi ghi chú» · panel Thành phần có «Thêm thành phần tham dự», «Kết thúc điểm danh» · `chu_tri` vào phòng được khi phiên Công bố, `thanh_vien` thì không |
| Form phiên — tab Tài liệu (KS 08/10) | có **cấp Chủ đề** (Q-HKG-148): Người duyệt tài liệu chung · Danh sách chủ đề (Từ khóa, Thêm chủ đề, Sắp xếp chủ đề) · chủ đề mới «Chủ đề chưa đặt tên» · công tắc Đồng bộ từ phiên họp (Bật) · Cho phép đồng bộ (Tắt) · Tự động duyệt (Bật) · Người duyệt tài liệu của chủ đề (khóa khi Tự động duyệt Bật) · lưới Tiêu đề · Thành phần chuẩn bị · Hạn truy cập · Hành động · nút hàng Đổi tên · Xem file · Thêm hành động · Đóng khi có thay đổi → hộp hỏi hủy thay đổi |
| Popup Thêm tài liệu / Nhóm tài liệu (KS 08/10) | kéo thả, 16 đuôi «txt, doc, docx, xls, xlsx, pdf, jpg, jpeg, png, webp, svg, mov, mp3, mp4, pptx, ppt», «Tối đa 50MB», «Chọn từ thư viện tài liệu», «File chờ xác nhận (n)» + Xem · Tải xuống, Hủy · Xác nhận · 0 byte → toast «File rỗng, không thể tải lên» · popup «Nhóm tài liệu»: Tên nhóm tài liệu *, Danh sách tài liệu, Hạn truy cập, «Nhóm tài liệu không công khai», Cá nhân/ Đơn vị/ Nhóm truy cập, «Đồng bộ từ chủ đề» |
| Màn chờ (KS 08/10) | menu Thông tin · Nội dung · Tài liệu phiên họp · Phiếu lấy ý kiến · Thành phần tham dự · Tài liệu cá nhân · «Tài liệu cá nhân» có bộ đếm Tổng · Đã duyệt · Từ chối · Chờ duyệt, nút «…» ở hàng chủ đề · «Xác nhận tham gia» nằm ở mục Thông tin |

## 1. Quy ước chung cho cả wave

- **Dữ liệu (R-38, R-54):** mỗi case luồng / logic tạo **phiên mới** trong case, tiêu đề `QA-AUTOTEST <MÃ> <RUN_ID>`; chủ đề, nhóm, tên file, ghi chú mang hậu tố sau `<RUN_ID>` (`… CĐ1`, `… Nhóm1`, `TL1 QA.pdf`). Không dùng `QA-AUTOTEST-FIX-QC*` (D-21) cho case đổi trạng thái tài liệu.
- **File mẫu (D-03):** lấy từ `shared/upload-fixtures/`, không copy vào dự án. File biên dung lượng sinh lúc chạy theo `limits.json` — **chưa sửa file đó**, chờ Q-HKG-26 chốt ngưỡng và đơn vị (1024² hay 10⁶).
- **Dựng phiên:** Công bố như wave 2 (`_w2.js` `DUNG_CB`, tiên quyết «Đã chạy HKG_VDP_08 và PASS»); Đang diễn ra bằng `CHAY_XN` của wave 3 (thành phần Xác nhận khi phiên còn Công bố rồi chủ trì mới Bắt đầu).
- **Thành phần chuẩn (D-22):** Chủ trì `chu_tri` · Thư ký `thu_ky` · Người tham gia `thanh_vien` (+ đơn vị «Phòng Công nghệ thông tin» khi case cần) · Người hỗ trợ `ho_tro`. Wave này **`nguoi_duyet_tl` là vai trò chính** — gán ở «Người duyệt tài liệu chung» hoặc «Người duyệt chủ đề» theo từng case. `thanh_vien` được gán «Cá nhân/đơn vị chuẩn bị» khi case cần người chuẩn bị. `quan_ly` đã gán QL lịch Phòng CNTT (D-26).
- **Tài liệu Đã duyệt làm tiền đề (đề xuất, QA quyết §13 câu 4):** vì **L-01 (#7981)** Duyệt không có tác dụng, case cần sẵn một tài liệu Đã duyệt sẽ dựng bằng **`chu_tri` tải lên** (mặc định Đã duyệt — TLC-BR04) thay vì đi qua người duyệt. Chỉ các case **kiểm chính thao tác duyệt** (QTP_32, QTP_44, QTP_55 …) mới đi đường duyệt và được gắn L-01 khi Failed — không log bug mới.
- **Sau case (D-01, D-02):** phiên → Hủy → Xóa (Đang diễn ra / Hoàn thành: `SC_CHAY`, Q-HKG-106). **Không mất theo phiên, phải dọn riêng:** file đã «Thêm vào thư viện cá nhân» / Thư mục gốc, tài liệu cá nhân, file đã chọn từ thư viện (Q-HKG-145). Ghi chú cá nhân — đọc lại sau khi xóa phiên; còn thì xóa tay. Tìm lại `QA-AUTOTEST <MÃ> <RUN_ID>` ở danh sách phiên + Thư viện → 0 dòng; còn → `CLEANUP_FAILED`.
- **Bảo mật (R-43):** lá `[security]` (IDOR, XSS file SVG / tên file, API trái quyền) chỉ chạy khi gọi tên lane security trong lượt chạy.
- **Hiệu năng:** file 45–50MB, 30 tài liệu chỉ **ghi nhận thời gian**, không chấm ngưỡng (K-01); đo tải thật thuộc lane perf, cần đồng ý riêng.
- **Spec UI cũ / chữ thông báo:** lá `[Spec UI cũ]` chấm theo spec, lệch UI thì ghi «Spec mismatch», không tự kết luận bug. Chữ thông báo chưa đối chiếu được → `[PENDING Q-HKG-107]` (wave 3), các lá khác chấm hành vi.
- **Dữ liệu thăm dò (K-02):** chuỗi 256 / 257 / 300 / 1.000 / 5.000 ký tự, HTML `</table><b>x</b>`, `<img onerror>`, emoji, `%` `_`, file 0 byte / đổi đuôi / PDF hỏng / SVG có script — bắt buộc sinh. Mẫu 30 chủ đề, 25 tài liệu, 50 file, 45–50MB **không phải ngưỡng**.
- **⚠0:** lá ghi `⚠0` là ngưỡng spec không ghi số → case **ghi nhận số đo**, không chấm đạt / không đạt tới khi câu hỏi được trả lời.
- **Priority:** P0 luồng chính (tạo chủ đề + tải lên, duyệt / từ chối end-to-end, tài liệu Đã duyệt hiện với người dự, thêm / gửi duyệt tài liệu cá nhân, thêm ghi chú, chặn người không có quyền / API trái quyền) · P1 BR chính, quyền theo vai trò, biên có số trong spec · P2 hành vi thường · P3 giao diện / bàn phím / ghi nhận.

---

## 2. Sheet «Tài liệu phiên - Chủ đề, duyệt» — prefix `HKG_TLC_` — **{{N_TLC}} TC**

Tab Tài liệu trong form Tạo mới / Chỉnh sửa phiên — phần **cấu hình**: giao diện tab, chủ đề, người duyệt, người chuẩn bị / truy cập, công tắc và luồng duyệt (UC-01…05 của plan sheet 10).

### 2.1 Business rule

| BR | Nội dung | Nguồn |
|---|---|---|
| TLC-BR01 | Một phiên nhiều chủ đề, không giới hạn số lượng; tên chủ đề bắt buộc, duy nhất trong phiên, tối đa **256** ký tự | TLPH_10, 11, 49, 50, 54 |
| TLC-BR02 | «Tự động duyệt» mặc định Bật; Bật → vô hiệu Người duyệt chủ đề, tài liệu không qua người duyệt chủ đề lẫn chung; Tắt → mở chọn người duyệt chủ đề | TLPH_47–48 · Note meeting 02/08 · Note TL 09-08 |
| TLC-BR03 | Duyệt hai tầng: có người duyệt chủ đề → duyệt trước; có người duyệt chung → duyệt sau; đủ các tầng mới «Đã duyệt» | TLPH_13–15 |
| TLC-BR04 | Không chọn người duyệt → tài liệu mặc định Đã duyệt; chu_tri tải lên → Đã duyệt | TLPH_12 · Note demo QTTL 04.10 · README §4.2 |
| TLC-BR05 | Không gán người chuẩn bị → người tạo phiên là người chuẩn bị; người chuẩn bị chỉ thêm / sửa / xóa tài liệu **chưa duyệt** của mình (đơn vị: của đơn vị) | TLPH_4, 5, 7, 60 |
| TLC-BR06 | Truy cập chủ đề trống → mọi thành phần phiên; có chọn → chỉ người được chọn; kế thừa xuống tài liệu / nhóm; tài liệu được thêm người ngoài quyền chủ đề | TLPH_67–68, 87 · Note meeting 02/08 |
| TLC-BR07 | «Đồng bộ từ cuộc họp» Bật → thành phần phiên vào ô truy cập, không xóa được; Tắt → gỡ, giữ người thêm tay; thành phần đổi → tự cập nhật | TLPH_44–46 · Note TL 09-08 |
| TLC-BR08 | «Cho phép đồng bộ» → tài liệu chủ đề hiện ở tài liệu của nội dung, tự cập nhật, người truy cập đồng bộ theo; Tắt → gỡ | TLPH_41–43 · Note TL 09-08 |
| TLC-BR16 | Công tắc «Chuẩn bị tài liệu sau khi công bố»: Tắt → chuẩn bị trước và sau công bố; Bật → chỉ sau | TSP-BR11 · README §4.1 |
| TLC-BR17 | Vòng đời: Bản nháp → Chờ duyệt → Đã duyệt; Từ chối kèm lý do; thu hồi | README §4.2 |

**Bảng quyết định** (Tự động duyệt × người duyệt chung × người duyệt chủ đề):

| # | Tự động duyệt | Người duyệt chung | Người duyệt chủ đề | Kết quả tài liệu người chuẩn bị tải | Lá |
|---|---|---|---|---|---|
| R1 | Bật | không | (vô hiệu) | Đã duyệt | @c78 |
| R2 | Bật | có | (vô hiệu) | Đã duyệt (Note 02/08) — **mâu thuẫn TLPH_13** | @c79 · Q-HKG-136 |
| R3 | Tắt | có | không | Chờ duyệt → chung duyệt → Đã duyệt | @c80 |
| R4 | Tắt | không | có | Chờ duyệt → chủ đề duyệt → Đã duyệt | @c81 |
| R5 | Tắt | có | có | chủ đề → chung → Đã duyệt | @c82 |
| R6 | Tắt | không | không | **⚠ chưa định nghĩa** | @c83 · Q-HKG-136 |
| R7 | bất kỳ | bất kỳ | bất kỳ, người tải = chu_tri | Đã duyệt | @c84 |

**Spec mismatch / rủi ro:** cấu trúc Chủ đề chưa thấy trên iMeeting (Q-HKG-148 — nếu không có thì UC-02…05 BLOCKED gần hết) · nhãn tab lệch giữa thêm mới và chỉnh sửa (Q-HKG-139) · HTML trong tên: spec «báo lỗi» ↔ checklist «hiện dạng text» (Q-HKG-135).

### 2.2 Cây

```
{{TREE_TLC}}
└─ [ET]  Charter ET-W4-TLC · bật / tắt Tự động duyệt, Đồng bộ theo nhiều thứ tự, đổi người duyệt khi đã có tài liệu Chờ duyệt · 30 phút
```

### 2.3 Ma trận phủ theo kỹ thuật

<!-- TECH_TLC -->
{{TECH_TLC}}
<!-- /TECH -->

### 2.4 Bảng happy path

| UC | Đầu vào hợp lệ điển hình | Biến thể hợp lệ | Vai trò | Vòng đời phiên |
|---|---|---|---|---|
| UC-01 Giao diện | form Tạo mới, đủ nhãn @c1 | form Chỉnh sửa @c2 | admin_A @c1 | Bản nháp @c1 · đã lưu @c2 |
| UC-02 Chủ đề | 1 chủ đề `… CĐ1` @c8 | 3 chủ đề @c9 · 256 ký tự @c23 · ký tự đặc biệt @c28 · Telex @c32 · sắp xếp @c41 | admin_A @c8 | Bản nháp @c8 · Chỉnh sửa @c41 · Công bố @c17 (xóa) |
| UC-02 Tìm chủ đề | từ khóa đầy đủ @c33 | chuỗi con @c34 | admin_A | Bản nháp |
| UC-03 Người duyệt | 1 người duyệt chung @c44 | 2 người @c46 · đơn vị qua tìm nâng cao @c52 · người duyệt chủ đề @c56 · mỗi chủ đề khác người @c59 | admin_A cấu hình | Bản nháp @c44 |
| UC-04 Chuẩn bị & truy cập | thanh_vien chuẩn bị @c60 · thanh_vien truy cập @c66 | đơn vị @c62 · nhiều @c63 · để trống (mặc định) @c61, @c67 · đồng bộ thành phần @c69 | admin_A cấu hình; thanh_vien kiểm hiệu lực | Bản nháp · Công bố |
| UC-05 Luồng duyệt | Tự động Bật → Đã duyệt @c78 | 1 tầng @c80, @c81 · 2 tầng @c82 · chu_tri tải @c84 · đồng bộ nội dung @c89 | thanh_vien tải · nguoi_duyet_tl duyệt | Công bố · công tắc chuẩn bị sau công bố @c94–@c97 |

### 2.5 Ma trận control

| Control | Mặc định | Hợp lệ điển hình | Biến thể hợp lệ | Không hợp lệ | Biên |
|---|---|---|---|---|---|
| Tên chủ đề (textbox) | trống @c1 | `… CĐ1` @c8 | ký tự đặc biệt @c28 · trim @c22 · Telex @c32 · trùng phiên khác @c27 | trống @c20 · khoảng trắng @c21 · trùng trong phiên @c25 · HTML @c29 · emoji @c30 · HOA-thường @c26 | 256 @c23 · 257 @c24 · dán 300 @c31 |
| Ô tìm chủ đề | trống | «Beta» @c33 | chuỗi con @c34 · xóa từ khóa @c37 · HOA / không dấu @c38 | không có / email @c35 · HTML @c36 · `%` `_` @c39 | độ dài từ khóa — không sinh lá (Q-HKG-77, §10 mục TLC-3) |
| Nút Thêm / Xóa / Sắp xếp chủ đề | Sắp xếp chỉ ở Chỉnh sửa @c2 | thêm @c8 · xóa @c11 · kéo thả @c41 | xóa đầu / giữa / cuối @c12–@c14 · thứ tự nhóm @c43 | Hủy xóa @c15 · Đóng popup sắp xếp @c42 | 30 chủ đề @c10 |
| Người duyệt tài liệu chung (combobox nhiều) | trống @c1 | nguoi_duyet_tl @c44 | lọc @c45 · 2 người @c46 · đơn vị @c52 · bỏ thẻ @c49 | trùng @c47 · không có @c48 · HTML @c50 | không giới hạn — 2 người đủ |
| Tìm nâng cao (popup) | chế độ Tất cả @c52 | đơn vị @c52 | cá nhân + Enter @c53 · chữ thứ hai @c54 | không có / email @c55 | – |
| Người duyệt chủ đề | vô hiệu (Tự động Bật) @c73 | 1 người @c56 | 2 người @c57 · khác nhau theo chủ đề @c59 | trùng / không có @c58 | – |
| Cá nhân/đơn vị chuẩn bị | trống = người tạo @c61 | thanh_vien @c60 | đơn vị @c62 · nhiều @c63 | trùng / không có @c64 | – |
| Cá nhân/đơn vị/nhóm truy cập | trống = mọi thành phần @c67 | thanh_vien @c66 | nhiều @c68 · đồng bộ @c69 · thêm tay @c70 · kế thừa xuống tài liệu @c72 | trùng @c68 | – |
| Toggle Tự động duyệt | Bật @c73 | Tắt @c74 | Lưu giữ @c76 | Bật lại khi đã chọn người @c75 | bấm nhanh / Space @c77 |
| Toggle Đồng bộ từ cuộc họp | ghi nhận @c1 | Bật @c69 | thành phần đổi @c71 | – | Tắt giữ người thêm tay @c70 |
| Toggle Cho phép đồng bộ | ghi nhận @c1 | Bật @c89 | thêm tài liệu sau @c91 · nút Đồng bộ chủ đề @c92 | – | Tắt gỡ @c90 |

---

## 3. Sheet «Tài liệu phiên - Tệp, nhóm» — prefix `HKG_TLT_` — **{{N_TLT}} TC**

Tab Tài liệu trong form phiên — phần **tệp**: tải lên, popup Sửa tài liệu, nhóm tài liệu, xem / tải / đổi tên / xóa, quyền & ATTT (UC-06…10 của plan sheet 10). Nếu Q-HKG-155 trả lời «popup dùng chung» thì đây là nơi **duy nhất** kiểm trường upload; panel Quản trị chỉ smoke.

### 3.1 Business rule

| BR | Nội dung | Nguồn |
|---|---|---|
| TLC-BR09 | Upload từ thiết bị hoặc thư viện cá nhân; định dạng ngoài danh sách bị ẩn (danh sách **mâu thuẫn** — Q-HKG-129); không dùng html | TLPH_75–80, 105, 139 · Note demo QTTL 04.10 |
| TLC-BR10 | Tài liệu «không công khai» Bật → chỉ người truy cập của tài liệu; Tắt → mọi người trong phiên | TLPH_91–92 |
| TLC-BR11 | Hạn truy cập tùy chọn, dd/mm/yyyy, không chọn = vĩnh viễn; ngày quá khứ vô hiệu; hết hạn → không xem (người sửa hạn vẫn thấy ở màn quản trị) | TLPH_93–96 · Note meeting 02/08 · Note demo QTTL 11.10 |
| TLC-BR12 | Nhóm tài liệu: tên bắt buộc, trim, tối đa **256**; chỉ doc / docx / xls / xlsx / pdf; tải nhóm ra .zip tên nhóm | TLPH_103–116, 157 |
| TLC-BR13 | Đổi tên: trống không cho; trùng tên cùng đuôi → popup đề xuất `_(1)`; khác đuôi cho phép; giữ đuôi | TLPH_158–170 |
| TLC-BR14 | Xóa chủ đề / tài liệu có xác nhận «Xác nhận xóa thông tin!»; Hủy giữ nguyên | TLPH_271–276 |
| TLC-BR15 | Vai trò: chủ trì / thư ký xem-tải tài liệu Đã duyệt; người duyệt xem + duyệt / từ chối, không tải; thành viên xem-tải tài liệu Đã duyệt được gán | TLPH_1–6 |

**Quyền theo vai trò:**

| Vai trò | Cấu hình tab | Xem Đã duyệt | Tải | Duyệt / Từ chối | Thêm / sửa / xóa | Nguồn |
|---|---|---|---|---|---|---|
| admin_A (người tạo phiên) | ✓ | ✓ | ✓ | – | ✓ | TLPH_7 |
| chu_tri | (nếu được sửa phiên) | ✓ | ✓ | – | ✓ (tải = Đã duyệt) | TLPH_1 · Note 04.10 |
| thu_ky | như chu_tri | ✓ | ✓ | – | – | TLPH_1 |
| nguoi_duyet_tl (chung) | ✗ | ✓ + Chờ duyệt | ✗ | ✓ toàn phiên | ✗ | TLPH_2 |
| nguoi_duyet_tl (chủ đề) | ✗ | ✓ | ✗ | chỉ chủ đề được gán | ✗ | TLPH_3 |
| thanh_vien được gán chuẩn bị | ✗ | ✓ | ✓ | ✗ | chỉ tài liệu chưa duyệt của mình | TLPH_4 |
| thanh_vien | ✗ | ✓ nếu được gán truy cập | ✓ | ✗ | ✗ | TLPH_6 |
| ho_tro / khách mời | ✗ | ○ chưa nêu | ○ | ✗ | ✗ | Q-HKG-01, Q-HKG-158 |
| nguoi_uy_quyen (ngoài phiên) | ✗ | ✗ | ✗ | ✗ | ✗ | mục 19 |

**Ngưỡng:** spec sheet 10 **không ghi** dung lượng tối đa, số file, tổng dung lượng, độ dài tên tài liệu → @c114–@c116 [MAX_SIZE], @c118–@c120 [MAX_FILES] / [MAX_TOTAL_SIZE], @c138 [MAX_LEN] đang `⚠0`. **Mâu thuẫn chéo sheet:** report Quản trị (QTPH R142–144) và Tài liệu cá nhân (TLCN_58) ghi **50MB** — sheet «Trong phiên - Tài liệu» đang dùng 50MB (@p81–@p84). Xem §13 câu 3.

### 3.2 Cây

```
{{TREE_TLT}}
└─ [ET]  Charter ET-W4-TLT · kéo thả file từ hệ điều hành, upload khi đang đổi chủ đề, đổi Hạn truy cập sau Công bố, DevTools Network xem request upload · 30 phút
```

### 3.3 Ma trận phủ theo kỹ thuật

<!-- TECH_TLT -->
{{TECH_TLT}}
<!-- /TECH -->

### 3.4 Bảng happy path

| UC | Đầu vào hợp lệ điển hình | Biến thể hợp lệ | Vai trò | Vòng đời phiên |
|---|---|---|---|---|
| UC-01 Upload | 1 PDF 1MB từ thiết bị @c98 | docx @c101 · xlsx / xls / doc @c102 · ảnh @c103 · mp4 @c104 · 3 file một lần @c117 · từ thư viện @c129 · tên có dấu @c127 | admin_A @c98 | Bản nháp @c98 |
| UC-02 Sửa tài liệu | thêm truy cập → Lưu @c133 | kế thừa @c134 · không công khai @c139 · hạn ngày mai @c144 · không hạn @c143 | admin_A | Bản nháp |
| UC-03 Nhóm | Nhóm1 + 2 file @c150 | 256 ký tự @c158 · không công khai / hạn @c162–@c163 | admin_A | Bản nháp |
| UC-04 Xem / tải / đổi tên / xóa | xem PDF @c164 · tải @c171 · đổi tên @c174 · xóa @c181 | docx / xlsx @c165 · ảnh / video @c166 · zip nhóm @c173 · trùng tên → `(1)` @c177 | admin_A · chu_tri @c182 · thanh_vien @c188 | Bản nháp · Công bố |
| UC-05 Quyền | chu_tri xem / tải @c182 | thu_ky @c183 · người duyệt @c184–@c185 · người chuẩn bị @c186 · thành viên @c188 | 7 alias (khách mời — chưa có tài khoản, Q-HKG-01) | Công bố |

### 3.5 Ma trận control

| Control | Mặc định | Hợp lệ điển hình | Biến thể hợp lệ | Không hợp lệ | Biên |
|---|---|---|---|---|---|
| Upload từ thiết bị (nhiều file) | lọc `accept` @c100 | 1 PDF @c98 | docx @c101 · xlsx / xls / doc @c102 · ảnh @c103 · mp4 @c104 · `.PDF` @c112 · 3 file @c117 · tên có dấu @c127 | html @c107 · exe @c108 · đổi đuôi @c109 · không đuôi @c110 · 2 đuôi @c111 · lô lẫn @c121 · 0 byte @c113 · PDF hỏng @c125 | ⚠0 [MAX_SIZE] ±1 @c114–@c116 · ⚠0 [MAX_FILES] ±1 @c118–@c119 · ⚠0 [MAX_TOTAL_SIZE] @c120 · tên 255 ký tự @c126 |
| Chọn từ thư viện cá nhân | – | 1 file @c129 | nhiều @c130 · tìm @c131 | không có @c131 | – |
| Tên tài liệu (popup Sửa / đổi tên) | tên file gốc | đổi tên @c174 | trùng khác đuôi @c179 · trùng cùng đuôi → `(1)` @c177 | trống @c137, @c176 · `<script>` @c180 | ⚠0 [MAX_LEN] @c138 |
| Toggle Tài liệu không công khai | ghi nhận @c133 | Bật + truy cập @c139 | Tắt @c140 · người ngoài quyền chủ đề @c141 | – | – |
| Hạn truy cập (date picker) | trống = vĩnh viễn @c143 | ngày mai @c144 | – | hôm qua @c145 · gõ sai @c148 · trước ngày họp @c147 | hôm nay @c146 · hết hạn @c149 |
| Tên nhóm | trống | `… Nhóm1` @c150 | trim @c157 | trống @c155 · khoảng trắng @c156 · HTML @c160 · trùng @c161 | 256 @c158 · 257 @c159 |
| Dialog xem tài liệu | – | PDF @c164 | docx / xlsx @c165 · ảnh / video @c166 | ppt @c167 · SVG có script @c170 | 1 tài liệu không có < > @c168 · 45–50MB @c169 |
| Nút Tải xuống | – | 1 tài liệu @c171 | zip nhóm @c173 | tên dạng JS @c172 | – |
| Nút Lưu (phiên) | – | Gửi Duyệt @c197 | – | bấm 2 lần @c198 | đồng thời @c199 |

---

## 4. Sheet «Quản trị phiên» — prefix `HKG_QTP_` — **{{N_QTP}} TC**

Panel Quản trị phiên (3 tab). **Chủ của vòng đời duyệt end-to-end** (Chờ duyệt → Duyệt / Từ chối + lý do → hiển thị theo vai trò): sheet tài liệu khác trỏ về HKG_QTP_32, 44, 55, không sinh lại.

### 4.1 Business rule

| BR | Nội dung | Nguồn |
|---|---|---|
| QTP-BR01 | Mở được panel: chủ trì, thư ký, người quản trị, người có quyền cấu hình phiên. Không mở được: hỗ trợ, người tham gia, khách mời | MHQT_1–2 |
| QTP-BR02 | 3 tab Tài liệu · Phiếu biểu quyết · Thành phần tham dự; header tên phiên, ngày-giờ, trạng thái | MHQT_5–14 · QTPH R28 |
| QTP-BR03 | Quyền tab Tài liệu: người chuẩn bị — thêm, sửa / xóa tài liệu mình tải, xem; người duyệt chủ đề — thêm, sửa / xóa của mình, xem, duyệt / từ chối; người duyệt chung phiên — mọi tài liệu của phiên; người duyệt chung nội dung — tài liệu của nội dung được gán; người quản trị / chủ trì / thư ký — thêm (mặc định duyệt), sửa, xóa, xem, duyệt / từ chối. Đơn vị được gán → QL lịch đơn vị nhận quyền | QTTL_1–7 |
| QTP-BR04 | Người chuẩn bị thấy toàn bộ tài liệu của phiên | Note demo 04.10.2024 |
| QTP-BR05 | Bộ đếm «Tổng / Đã duyệt / Từ chối / Chờ duyệt», bấm để lọc, nút đang chọn tô nền; số dòng = số đếm; đếm 0 → «Không có tài liệu» | QTPH R28, R126–130 · Note demo 04.10.2024 |
| QTP-BR06 | Tìm theo tiêu đề tài liệu / nhóm / chủ đề / nội dung, không phân biệt hoa-thường, trim; không thấy → «Không có giá trị hợp lệ»; F5 giữ từ khóa + kết quả | QTPH R28, R31–38, R111–116 |
| QTP-BR07 | Lọc thành phần chuẩn bị: mặc định «Chọn tất cả», chọn nhiều, danh sách = người chuẩn bị + người đã thêm tài liệu, hiện tối đa **10** rồi cuộn; kết hợp tìm và trạng thái; F5 giữ | QTPH R39–48, R118–124, R132–133 |
| QTP-BR08 | Duyệt (tích xanh) → «Đã duyệt»; áp cho tài liệu, nhóm, chủ đề, nội dung, cả phiên | QTPH R210–214 |
| QTP-BR09 | Từ chối (tích đỏ) bắt buộc lý do, lý do không giới hạn, trim, cho trùng; → «Bị từ chối», xem lý do bằng «?»; từ chối nhóm / chủ đề / nội dung / phiên → mọi tài liệu cùng lý do | QTPH R97–108, R216–223 |
| QTP-BR10 | Chủ trì / thư ký / người quản trị thêm tài liệu → mặc định đã duyệt | QTTL_5–6 · README §4.2 |
| QTP-BR11 | Chỉ tài liệu Đã duyệt tới thành phần có quyền truy cập; người truy cập mặc định = toàn bộ thành phần phiên | README §4.2 · QTPH R68 · Note TL 09-08-2024 |
| QTP-BR12 | Người có quyền sửa hạn truy cập vẫn thấy tài liệu hết hạn (chỉ ở màn quản trị) | Note demo 11.10.2024 |
| QTP-BR13 | Xóa tài liệu: popup «Bạn có chắc chắc muốn xóa: <tên>»; Hủy / X giữ nguyên | QTPH R203–208 |
| QTP-BR14 | Thông báo «Bạn có tài liệu mới cần duyệt!» tới người duyệt | Note demo 04.10.2024 |
| QTP-BR15 | Tab Thành phần: tìm theo tên, lọc vai trò (chọn nhiều), bộ đếm Tổng · Tham gia · Vắng · Chưa phản hồi, bấm để lọc; Tổng = thành phần phiên + nội dung (không tính đồng bộ) | MHQT_15–42 |
| QTP-BR16 | Người quản trị đổi trạng thái tham dự hộ (3 giá trị) **chỉ khi phiên Công bố**; sang Vắng mặt bắt buộc lý do | MHQT_43–64 |
| QTP-BR17 | Thành phần nội dung không hiện ở danh sách phiên; nội dung bật đồng bộ → hiện thêm người tham dự, khách mời, hỗ trợ của phiên | MHQT_65–66 |
| QTP-BR18 | Bấm một dòng thành phần → dialog chi tiết; lọc theo mọi trạng thái | Note demo quản trị thành phần 10-09-2024 |

**Spec mismatch (UI cũ ↔ Observed):** duyệt hàng loạt theo nhóm / chủ đề / nội dung / phiên (spec) ↔ nút trên thanh công cụ (Observed) — Q-HKG-149 · cấp Chủ đề / Nhóm chưa thấy — Q-HKG-148 · **L-01 (#7981)**: QTP_13, QTP_32, QTP_55 Failed thì gắn L-01, không log bug mới · `nguoi_duyet_tl` không thấy phiên (Q-HKG-49, Q-HKG-146) · MHQT_41 ngược logic (Q-HKG-152) · MHQT_24–32 («Select box vai trò» có maxlength, HTML) chép nhầm từ textbox — không dùng.

### 4.2 Cây

```
{{TREE_QTP}}
└─ [ET]  Charter ET-W4-QTP · đổi vai trò liên tục khi tài liệu đi qua Chờ duyệt → Đã duyệt / Bị từ chối, soi panel song song màn chờ / phòng họp · 60 phút
```

### 4.3 Ma trận phủ theo kỹ thuật

<!-- TECH_QTP -->
{{TECH_QTP}}
<!-- /TECH -->

### 4.4 Bảng happy path

| UC | Dạng đầu vào hợp lệ | Vai trò | Lớp dữ liệu | Vòng đời |
|---|---|---|---|---|
| Mở panel | nút Quản trị QTP_01 · URL `?administrationMeetingId=` (case gốc HKG_DSP_74) | chu_tri QTP_01 · thu_ky QTP_02 · nguoi_duyet_tl QTP_06 · người chuẩn bị QTP_07 · quan_ly QTP_08 | phiên Công bố mới tạo | mở → F5 (HKG_DSP_75) |
| Lưới tài liệu | — | chu_tri | 3 tài liệu 3 trạng thái QTP_11 · 0 tài liệu QTP_13 · 2 nội dung QTP_14 · 30 tài liệu QTP_17 | — |
| Tìm & lọc | tên tài liệu QTP_18 · tên nội dung QTP_19 · 1 / 2 người chuẩn bị QTP_26 · bộ đếm QTP_28–29 | chu_tri | 3 tài liệu của 2 người | tìm → F5 QTP_24 · kết hợp → F5 QTP_31 |
| Duyệt đơn lẻ | tích xanh QTP_32 | chu_tri QTP_32 · admin_A QTP_34 · thu_ky QTP_35 · nguoi_duyet_tl QTP_36 · chủ trì tự tải QTP_37 | tài liệu do thanh_vien tải | Chờ duyệt → Đã duyệt QTP_32 → hiện với ho_tro QTP_33 → F5 QTP_38 · Bị từ chối → Đã duyệt QTP_40 |
| Từ chối | lý do có dấu QTP_44 · ký tự đặc biệt QTP_50 · trim QTP_51 · Telex QTP_53 | chu_tri QTP_44 · người tải thấy QTP_45 | tài liệu Chờ duyệt | Chờ duyệt → Bị từ chối QTP_44 · Đã duyệt → Từ chối QTP_41 |
| Hàng loạt | tick 2 dòng QTP_55–56 · chọn tất cả sau lọc QTP_58 · theo nội dung QTP_61 · cả phiên QTP_62 | chu_tri · nguoi_duyet_tl ND1 QTP_63 | 2 tài liệu Chờ duyệt / lẫn trạng thái QTP_59 | — |
| Hiển thị vai trò × trạng thái | truy cập chỉ thanh_vien QTP_66 · hạn quá khứ QTP_67 | người tải, chu_tri, ho_tro | Chờ duyệt QTP_64 · Bị từ chối QTP_65 · Đã duyệt QTP_66 | công tắc Tắt / Bật QTP_69 |
| Thao tác tài liệu ở panel | tải từ thiết bị QTP_72 · sửa tên QTP_73 | chu_tri / thanh_vien | — | thêm → sửa → xóa QTP_74 · xem / tải QTP_75 |
| Thành phần | tìm tên / đơn vị QTP_79 · lọc 2 vai trò QTP_80 · bộ đếm QTP_78 | admin_A | phiên 4 thành phần QTP_76 · nội dung đồng bộ / không QTP_81 | Chưa phản hồi → Tham gia QTP_83 → Vắng mặt QTP_84 → Tham gia / Chưa phản hồi QTP_85 · Đang diễn ra khóa QTP_87 |
| Phiếu (giữ chỗ) | — | chu_tri | — | chuyển tab QTP_92 |

### 4.5 Ma trận control

| Control | Mặc định | Hợp lệ điển hình | Biến thể hợp lệ | Không hợp lệ / bị chặn | Biên / hủy |
|---|---|---|---|---|---|
| Nút Quản trị / URL panel | QTP_01 | QTP_01–02 | QTP_06–08 | QTP_03–05, 100 | QTP_09–10 |
| Bộ đếm tài liệu (kiêm lọc) | QTP_11–12 | QTP_28 | QTP_29, 31 | — | QTP_13, 30 |
| Lưới tài liệu | QTP_12 | QTP_11 | QTP_14 | — | QTP_15, 16, 17 |
| Ô tìm tiêu đề | QTP_12 | QTP_18 | QTP_19, 21, 24 | QTP_20, 22 | QTP_23 ⚠0 Q-77 |
| Ô lọc người chuẩn bị (chọn nhiều) | QTP_25 | QTP_26 | QTP_31 | — | QTP_27 |
| Nút Duyệt (dòng) | QTP_11 | QTP_32 | QTP_34–37 | QTP_43, 93–94, 96 | QTP_38, 39, 40–41 |
| Nút Từ chối (dòng) + popup lý do | QTP_47 | QTP_44 | QTP_45, 50, 51, 53 | QTP_48, 49, 97 | QTP_46, 52 ⚠0 Q-117, 54 (Q-68) |
| Checkbox lưới + Duyệt / Từ chối thanh công cụ | QTP_57 | QTP_55–56 | QTP_58, 61, 62 | QTP_63 | QTP_59, 60 |
| Icon Sửa / Xóa / Xem / Tải xuống | QTP_15 | QTP_72–75 | — | QTP_70, 95 | QTP_71 |
| Bộ đếm thành phần (kiêm lọc) | QTP_76–77 | QTP_78 | — | — | QTP_76 (Q-118) |
| Ô tìm theo tên (thành phần) | QTP_77 | QTP_79 | — | — | — |
| Ô lọc vai trò (chọn nhiều) | QTP_77 | QTP_80 | — | — | — |
| Dropdown trạng thái tham dự | QTP_86 | QTP_83 | QTP_84–85 | QTP_87, 98 | QTP_10 |
| Popup lý do vắng (textarea) | QTP_84 | QTP_84 | — | QTP_88, 89, 98 | QTP_90 ⚠0 Q-117, 91 |
| Tab Tài liệu / Phiếu / Thành phần | QTP_01 | QTP_92 | — | — | — |

---

## 5. Sheet «Trong phiên - Tài liệu» — prefix `HKG_TLP_` — **{{N_TLP}} TC**

Tài liệu phiên phía **người dự**: mục Tài liệu ở màn chờ (chỉ xem), icon Tài liệu trong phòng, tìm / lọc, thêm tài liệu phiên trong phòng, nhóm / sửa / xóa, chủ đề (smoke), trình xem dùng chung, thư viện cá nhân & tải xuống, ATTT (UC-01…09 của plan sheet 16).

### 5.1 Business rule

| Mã | Quy tắc | Nguồn |
|---|---|---|
| TLP-BR01 | Mọi lối vào tài liệu / ghi chú đòi phiên đã **Công bố** và người dùng là thành phần phiên | tiền đề GC / TLCN · MC-BR01 |
| TLP-BR02 | Thành viên thấy tài liệu Đã duyệt + của chính mình (mọi trạng thái); chủ trì, thư ký thấy mọi trạng thái; người duyệt thấy Đã duyệt + Chờ duyệt trong phạm vi duyệt; đại diện đơn vị thấy thêm tài liệu thành viên đơn vị | TPTDt_1–7 · README §4.2 |
| TLP-BR03 | Tài liệu có «Cá nhân/Đơn vị truy cập» chỉ hiện với người trong danh sách | TLPHc R41 · Note meeting |
| TLP-BR04 | Chủ trì, thư ký thêm tài liệu / nhóm → Đã duyệt ngay; người khác thêm → Chờ duyệt | UC Quản lý tài liệu · TPTDt_89, 115–117 |
| TLP-BR05 | Định dạng: `txt, doc, docx, xls, xlsx, pdf, jpg, jpeg, png, img, webp, svg, mov, mp3, mp4, pptx, ppt` (mâu thuẫn sheet 10 — Q-HKG-129) | TLCN_57 |
| TLP-BR06 | File > **50MB** bị chặn «Chỉ cho phép upload file từ 50MB trở xuống»; = 50MB và < 50MB được | TLCN_58–60 · TLCNc_57–59 |
| TLP-BR07 | File 0 byte → «Ten_file không hợp lệ! Không thể tải lên», file khác cùng lô vẫn lên | TLCN_64 · TLCNc_63 |
| TLP-BR08 | Trùng tên khi tải lên → tự thêm «_(1)»; thư mục kéo vào bị loại; số file mỗi lần «không giới hạn» | TLCN_53, 61, 63 |
| TLP-BR13 | Chủ trì xóa tài liệu của thành viên khỏi phiên → file còn trong Tài liệu cá nhân, trạng thái «(Không có)» | TPTDt_136 |
| TLP-BR17 | Thêm vào thư viện cá nhân: «Thêm vào thư mục cá nhân thành công»; nhóm → chỉ file vào Thư mục gốc; tải nhóm → .zip tên nhóm | TLCN_134–139 · TLPHc_40–45 |
| TLP-BR18 | Tìm trong cây trả kết quả kèm đường dẫn nội dung / chủ đề / nhóm; không có → «Không có giá trị hợp lệ»; lọc trạng thái chỉ chủ trì / thư ký / người duyệt | TPTDt_13–20, 63–88 · TLPHc_14–18 |
| TLP-BR19 | Công tắc «Chuẩn bị tài liệu sau khi công bố»: lối vào sheet này đã đòi Công bố → không có hiệu ứng riêng; vế trước công bố kiểm ở sheet «Tài liệu phiên - Chủ đề, duyệt» | TSP-BR11 · HKG_TSP_105–109 |

### 5.2 Cây

```
{{TREE_TLP}}
└─ [ET]  Charter ET-W4-TLP · thanh_vien + chu_tri song song 2 trình duyệt, đổi trạng thái tài liệu khi bên kia đang mở panel, trình xem X / Esc / < > · 45 phút
```

### 5.3 Ma trận phủ theo kỹ thuật

<!-- TECH_TLP -->
{{TECH_TLP}}
<!-- /TECH -->

### 5.4 Bảng happy path

Vòng đời: **CB** = Công bố chưa bắt đầu · **ĐD** = Đang diễn ra (`CHAY_XN`) · **HT** = Hoàn thành.

| UC | Hình thức nhập | Vai trò | CB | ĐD | HT | Lá ★ |
|---|---|---|---|---|---|---|
| Màn chờ — xem tài liệu phiên | mở mục, gõ tìm | thanh_vien | ✓ | ✓ | ⚠ Q-HKG-163 | @p1, @p8, @p13 |
| Phòng — mở icon Tài liệu | bấm icon | thanh_vien | ✓ (@p19) | ✓ | ⚠ (@p20) | @p16 |
| Phòng — tìm | gõ từ khóa | thanh_vien / chu_tri | — | ✓ | — | @p38 |
| Thêm tài liệu phiên | chọn file thiết bị | thanh_vien (Chờ duyệt) / chu_tri (Đã duyệt) | ✓ (@p58) | ✓ | ⚠ | @p51, @p52 |
| Thêm tài liệu phiên | chọn từ thư viện | thanh_vien | — | ✓ | — | @p59 |
| Nhóm / sửa tài liệu phiên | Thêm nhóm, MORE → Chỉnh sửa | chu_tri / thanh_vien | — | ✓ | — | @p94, @p97 |
| Xem tài liệu | nhấp đúp | thanh_vien | ✓ | ✓ | ⚠ | @p109 |
| Thư viện / tải xuống | MORE → Thêm vào thư viện; Tải xuống | thanh_vien | ✓ (@p14) | ✓ | ⚠ | @p120, @p124 |

### 5.5 Ma trận control

| Control | Mặc định | Hợp lệ điển hình | Biến thể hợp lệ | Không hợp lệ | Biên |
|---|---|---|---|---|---|
| Ô tìm cây tài liệu (màn chờ + phòng) | rỗng, hiện cả cây | «TL1» @p8, @p38 | tên nhóm / chủ đề / nội dung @p9–@p11, @p39–@p40 · khoảng trắng đầu / cuối @p12 | `%^&*()`, `</table>` @p43 · `%` / `_` @p44 · SQLi @p137 | 300 ký tự @p46 ⚠0 Q-HKG-77 |
| Lọc trạng thái (chu_tri / thu_ky / người duyệt) | Tổng | mỗi trạng thái 1 dòng @p47 | lọc + từ khóa @p49 | thanh_vien không có lọc @p50 | lọc 0 kết quả @p48 |
| Hộp chọn file (thiết bị) | chưa chọn | PDF 1MB @p51 | kéo-thả @p61 · 3 file @p64 · thư viện @p59 | `.exe` @p74 · `.html` @p75 · không đuôi @p78 · hai đuôi @p79 · đổi đuôi @p80 · lô lẫn exe @p93 | 50MB / ±1 byte @p81–@p83 · 100MB @p84 · 0 byte @p85–@p87 · 50 file @p65 ⚠0 · tên 255 @p90 ⚠0 |
| Định dạng (EP) | — | pdf | 6 văn phòng @p68 · txt + ảnh @p69 · media @p70 · svg @p71 · `.PDF` @p73 | exe, html, không đuôi | img / csv / zip chưa rõ @p72, @p76, @p77 — Q-HKG-129 |
| Tên tài liệu / tên nhóm (popup sửa, tài liệu phiên) | tên cũ | `QA-AUTOTEST …` @p97 | — | — | 256 @p99 |
| Hạn truy cập (popup sửa tài liệu phiên) | trống | ngày mai @p100 | — | hôm qua bị vô hiệu @p100 | hết hạn @p32 — Q-HKG-133 |
| Popup xác nhận xóa (tài liệu phiên) | đóng | Xóa @p101 | — | Hủy @p103 | – |

---

## 6. Sheet «Ghi chú & Tài liệu cá nhân» — prefix `HKG_GCN_` — **{{N_GCN}} TC**

Tài liệu cá nhân (màn chờ + phòng: danh sách, thêm, sửa / đổi tên, gửi duyệt / thu hồi, xóa) và ghi chú cá nhân (thêm / sửa / xóa, tìm, đồng bộ chú thích PDF), ATTT (UC-10…18 của plan sheet 16).

### 6.1 Business rule

| Mã | Quy tắc | Nguồn |
|---|---|---|
| TLP-BR09 | Tên tài liệu / tên nhóm «giới hạn dưới 256 kí tự, tự động xóa ký tự sau 256»; trống / toàn khoảng trắng → «… không được để trống» | TLCN_14–35 · TLCNc_20, 31 |
| TLP-BR10 | Đổi tên inline ở màn chờ: trùng tên cùng đuôi → popup «Cập nhật tên tệp» đề xuất `_(1)`; khác đuôi được phép | TLCNc_95–113 |
| TLP-BR11 | Tài liệu cá nhân: chưa gửi → Gửi duyệt → Chờ duyệt; thu hồi Chờ duyệt / Bị từ chối về chưa gửi; thu hồi Đã duyệt cần chủ trì / thư ký đồng ý | TLCN_112–123 · TLCNc_135–143 · R154–R155 |
| TLP-BR12 | Xóa tài liệu cá nhân: chưa gửi / Bị từ chối → mất hẳn; Chờ duyệt / Đã duyệt → mất khỏi Tài liệu cá nhân nhưng còn ở phiên (spec — mâu thuẫn README, Q-HKG-161) | TLCN_124–131 |
| TLP-BR14 | Ghi chú cá nhân chỉ người tạo thấy; thêm bằng Gửi / Enter; sửa V / X; xóa có popup | GC_1, 23–41 · README thuật ngữ |
| TLP-BR15 | Chú thích PDF «Lưu và đồng bộ» → sinh / cập nhật / xóa ghi chú; chỉ «Lưu» → không đụng ghi chú; sửa / xóa ghi chú gốc PDF → đổi chú thích; Xem → mở đúng trang | GC_29–44 · TLCN_132–133 |
| TLP-BR16 | Tài liệu gốc bị xóa → ghi chú còn, hiện «<tên> (Đã bị xóa)», chỉ còn Sửa · Xóa | GC_40 (Ghi chú R61) |

### 6.2 Cây

```
{{TREE_GCN}}
└─ [ET]  Charter ET-W4-GCN · tìm lối vào Tài liệu cá nhân thật trong phòng, sửa ghi chú ở 2 tab cùng phòng, chú thích PDF rồi xóa tài liệu gốc · 45 phút
```

### 6.3 Ma trận phủ theo kỹ thuật

<!-- TECH_GCN -->
{{TECH_GCN}}
<!-- /TECH -->

### 6.4 Bảng happy path

| UC | Hình thức nhập | Vai trò | CB | ĐD | HT | Lá ★ |
|---|---|---|---|---|---|---|
| Tài liệu cá nhân — danh sách | mở mục | thanh_vien | ✓ (@p138) | ✓ (@p139) | — | @p138, @p139 |
| Tài liệu cá nhân — thêm | chọn file; popup tên nhóm | thanh_vien | ✓ (@p148, @p154) | ✓ (@p149) | — | @p148, @p149, @p154 |
| Tài liệu cá nhân — sửa | popup sửa; đổi tên inline | thanh_vien | ✓ (@p171) | ✓ (@p163) | — | @p163 |
| Tài liệu cá nhân — gửi duyệt | nút Gửi Duyệt | thanh_vien | ✓ (@p178) | ✓ (@p179) | ⚠ (@p194) | @p178, @p179 |
| Tài liệu cá nhân — xóa | nút Xóa + popup | thanh_vien | ✓ | ✓ | — | @p195 |
| Ghi chú — thêm / sửa / xóa | gõ + Gửi / Enter; V; popup | thanh_vien | ✓ | ✓ | ⚠ | @p204, @p205, @p221, @p224 |
| Ghi chú — tìm | gõ từ khóa | thanh_vien | — | ✓ | — | @p226 |
| Ghi chú — đồng bộ PDF | chú thích + «Lưu và Đồng bộ» | thanh_vien | — | ✓ | — | @p233 |

### 6.5 Ma trận control

| Control | Mặc định | Hợp lệ điển hình | Biến thể hợp lệ | Không hợp lệ | Biên |
|---|---|---|---|---|---|
| Tên tài liệu / tên nhóm (popup sửa) | tên cũ | `QA-AUTOTEST …` @p163 | khoảng trắng đầu / cuối @p167 · `</table>` @p168 | trống @p164 · toàn khoảng trắng @p165, @p166 · trùng nhóm @p169 | 255 / 256 / 257 @p159–@p161 · dán 300 @p162 — Q-HKG-131 |
| Đổi tên inline (màn chờ) | tên cũ | tên mới + V @p171 | trùng khác đuôi @p173 | trùng cùng đuôi → popup @p174 | xóa đuôi @p176 |
| Hạn truy cập (tài liệu cá nhân) | trống | ngày mai @p177 | — | hôm qua bị vô hiệu @p177 | – |
| Nút Gửi duyệt / Hủy Duyệt | ẩn khi chưa chọn @p179 | gửi 1 file @p178, @p179 | gửi nhóm @p181 · file trong nhóm @p180 | Đã duyệt không có Gửi @p191 | bấm 2 lần nhanh @p183 |
| Popup xác nhận xóa | đóng | Xóa @p195, @p224 | — | Hủy @p200, @p225 · X @p201 | Esc / ngoài @p202 (Q-HKG-68) |
| Ô Nội dung ghi chú | rỗng | `QA-AUTOTEST … ghi chú 1` + Gửi @p205 | Enter @p206 · ký tự đặc biệt @p213 · trùng @p217 · khoảng trắng đầu / cuối @p212 | trống @p210 · toàn khoảng trắng @p211 · `</table>` @p214 · XSS @p248 | 1.000 ký tự «Xem thêm» @p208 · 5.000 @p216 ⚠0 Q-HKG-117 · Shift+Enter @p215 · emoji @p218 |
| Ô Tiêu đề ghi chú | có hay không — Q-HKG-157 | @p219 | — | trống @p220 | 300 ký tự @p220 ⚠0 |
| Ô «Tìm kiếm ghi chú» | rỗng | «Beta» @p226 | HOA @p228 · có dấu @p229 · khoảng trắng @p231 | `%^&*()` + `</table>` @p230 | không kết quả @p227 |
| Chú thích PDF (Lưu / Lưu và Đồng bộ) | — | Lưu và Đồng bộ @p233 | sửa @p235 · xóa @p236 | chỉ Lưu @p234, @p237 | tài liệu gốc bị xóa @p242 |

---

## 7. Ranh giới giữa 5 sheet & ngoài phạm vi

| Luồng / control | Tài liệu phiên - Chủ đề, duyệt | Tài liệu phiên - Tệp, nhóm | Quản trị phiên | Trong phiên - Tài liệu | Ghi chú & Tài liệu cá nhân |
|---|---|---|---|---|---|
| Chủ đề, người chuẩn bị, người duyệt, Tự động duyệt, đồng bộ | **chủ** | — | tiền đề; kiểm **hiệu lực** (QTP_06–08, 69) | smoke chủ đề trong phòng (UC-06); đọc hiệu ứng @p54, @p56, @p57 | — |
| Kiểm trường upload (định dạng, dung lượng, 0 byte, trùng, tên) | — | **chủ** ở form phiên | smoke QTP_72 (chờ Q-HKG-155) | **chủ** ở màn chờ / phòng (cùng quy tắc, câu hỏi chung Q-HKG-129…132) | thêm tài liệu cá nhân (UC-02) |
| Vòng đời duyệt end-to-end, duyệt hàng loạt, bộ đếm | trỏ QTP | — | **chủ** (QTP_11–71) | chỉ «tài liệu Đã duyệt hiện trong phòng» | gửi duyệt / thu hồi phía người gửi |
| Hiển thị tài liệu theo vai trò × trạng thái | — | quyền ở form (UC-05) | **chủ** (QTP_33, 64–68) | phía người xem trong phòng | — |
| Xem, tải, tải nhóm .zip, thêm vào thư viện cá nhân | — | xem / tải ở form (UC-04) | smoke QTP_75 | **chủ** (trình xem dùng chung) | — |
| Ghi chú, chú thích PDF | — | — | — | — | **chủ** |

**Ngoài phạm vi / đã có ở wave khác:**

| Mục | Ở đâu |
|---|---|
| Công tắc «Chuẩn bị tài liệu sau khi công bố» — chính công tắc (mặc định, lưu, bàn phím) | HKG_TSP_105–109 (wave 2); wave 4 chỉ kiểm hiệu lực |
| Mở panel Quản trị từ danh sách, URL `administrationMeetingId`, F5, id lạ | HKG_DSP_72–80 (wave 2) |
| Bắt đầu / Kết thúc phiên từ panel | HKG_VDP_37–46 (wave 2) |
| Thêm / xóa thành phần trong phòng | HKG_DHP_79–94, 112 (wave 3) |
| Thành phần tự xác nhận / báo vắng ở màn chờ; khối «Tài liệu thuộc nội dung» ở màn chờ | HKG_MC_26–57, HKG_MC_90 (wave 3) |
| Nghiệp vụ phiếu biểu quyết (tab Phiếu chỉ giữ chỗ QTP_92) | wave 5 |
| Thư viện tài liệu (CRUD, Đưa vào thư viện chung, Chia sẻ) | sheet 20 — wave 6 |
| Comment / chỉnh sửa PDF (TLPH_145–147 Pending «module comment PDF») | ngoài phạm vi |
| Tải nặng, nhiều người mở 1 file cùng lúc | lane perf — cần đồng ý riêng |

---

## 8. Đề xuất BỎ / GỘP — QA quyết (đã áp sẵn vào cây; QA không đồng ý mục nào thì báo để thêm lại lá)

**Sheet 10 (TLC + TLT):**

| # | Đề xuất | Lý do |
|---|---|---|
| TLC-1 | Gộp TLPH_171–270 (phần Chỉnh sửa) vào lá Thêm mới; form Chỉnh sửa chỉ giữ phần khác (@c2, @c19, @c41–@c43, @c92) | 100 hàng lặp nguyên văn phần Thêm mới |
| TLC-2 | Không sinh lá 255 ký tự cho Tên chủ đề / Tên nhóm (chỉ 256 / 257) | 256 là mốc spec |
| TLC-3 | Không sinh lá độ dài từ khóa ở ô tìm chủ đề / tìm người duyệt | Q-HKG-77 đã hỏi chung |
| TLC-4 | Gộp «Không trùng» + «Không tìm thấy» ở Người duyệt chủ đề @c58 / Người chuẩn bị @c64; gộp bấm nhanh + Space ở toggle @c77 | cùng kiểu control đã kiểm đủ ở người duyệt chung / TSP_108–109 |
| TLC-5 | Gộp Esc / bấm ra ngoài của mọi popup trong tab vào @c136 | Q-HKG-68 chung |
| TLC-6 | Bỏ mất mạng giữa lúc upload, hủy hộp chọn file của hệ điều hành, Hủy popup xóa tài liệu | khó tái lập trên UI; popup xác nhận đã kiểm ở @c15 |
| TLC-7 | **Giữ riêng** từng đuôi file sai (@c107–@c111) | R-51 — mỗi giá trị sai một case |

**Sheet 12 (QTP):**

| # | Đề xuất | Lý do |
|---|---|---|
| QTP-1 | Gộp tìm theo tên nhóm tài liệu (R113) vào QTP_19 | nhóm chưa chắc có (Q-HKG-148) |
| QTP-2 | Bỏ tìm có khoảng trắng đầu / cuối (R36) và tìm thành phần trim / ký tự đặc biệt (MHQT_17, 20) | hành vi chung đã phủ ở ô tìm wave 2 / 3 |
| QTP-3 | Bỏ gõ tên không có trong ô lọc người chuẩn bị (R119) | P3, chữ đang chờ Q-HKG-107 |
| QTP-4 | Bỏ nút «…» khi ≥ 4 hành động (Note 11.10.2024) | chi tiết UI cũ, chưa thấy trên iMeeting |
| QTP-5 | Bỏ hai người cùng duyệt / từ chối một tài liệu (Q-HKG-81) | P3, mẫu tương tự đã có ở MC_31 |
| QTP-6 | Bỏ lý do từ chối nhiều dòng; Xóa tài liệu → Hủy (R204) | P3; popup xóa dùng chung đã phủ |
| QTP-7 | Gộp Tham gia → Chưa phản hồi (MHQT_59) vào QTP_85; gộp nút Công bố · Xem kết quả · Chạy phiếu vào QTP_92 | cùng dropdown; tab Phiếu giữ chỗ wave 5 |
| QTP-8 | Không sinh lá: combobox chọn 1 cho lọc vai trò (MHQT_24–32 chép nhầm), date picker / upload trong popup (→ sheet 10), phân trang (đã bỏ), **sắp xếp cột** (spec không nêu), đa ngôn ngữ / trình duyệt / a11y | áp không hợp hoặc phủ ở nơi khác |

**Sheet 16 (TLP + GCN)** — 285 → 250 lá:

| # | Đề xuất | Lý do |
|---|---|---|
| TLP-1 | Bỏ tìm ở màn chờ: không kết quả, ký tự đặc biệt, HOA / thường; bỏ không kết quả / khoảng trắng / HOA ở tìm Tài liệu cá nhân | đã phủ ở ô tìm trong phòng (cùng thành phần cây — R-13) |
| TLP-2 | Gộp Xem + Tải xuống màn chờ vào @p13; tải xuống trùng giữa màn chờ và phòng giữ bản phòng @p124 | cùng màn, cùng tiền đề |
| TLP-3 | Gộp icon không tooltip vào @p16; F5 giữ lọc vào @p42; «bộ lọc nổi bật» vào @p145; «chưa chọn → nút mờ» vào @p179 | quan sát / cùng thao tác |
| TLP-4 | Bỏ «Tài liệu không công khai» ở phòng | không có nguồn spec cho UI mới; truy cập phủ ở @p5, @p31 |
| TLP-5 | Bỏ khoảng trắng đầu / cuối ở tìm (UC-03), Telex (đưa vào tiền đề GO — R-68) | phủ ở @p12 |
| TLP-6 | Bỏ `.gif` | cùng Q-HKG-129 với csv; khôi phục khi có trả lời |
| TLP-7 | Bỏ đổi tên trùng → popup, Sửa → Đóng / X ở UC-05 | phủ ở @p174, @p170 (cùng trình sửa) |
| TLP-8 | Kéo thả sắp xếp chủ đề (R117), đóng X / Esc trình xem, «1 file không có < >» → chuyển vào charter | report không có kỳ vọng / P3 |
| TLP-9 | Bỏ trùng tên `_(1)` và 50 file ở màn chờ | phủ ở @p67, @p65 (cùng thành phần upload) |
| TLP-10 | Gộp dán 300 ký tự vào @p162; bỏ emoji, `javascript:` ở tên tài liệu cá nhân | cùng quy tắc cắt 256; emoji phủ @p92, @p218; XSS phủ @p249 |
| TLP-11 | Bỏ «truy cập thêm ho_tro» khi sửa; bỏ toggle «chuẩn bị sau công bố» ở UC-13 | cấu hình truy cập thuộc sheet 10; toggle phủ ở @p58 |
| TLP-12 | Ghi chú: bỏ 6 ghi chú cuộn, dán 300, Telex, «Chỉnh sửa → Enter», Esc popup (giữ 1 chỗ @p202); bỏ dán, `%` / `_` ở tìm ghi chú (phủ @p44) | P3 trùng lặp |
| TLP-13 | Bỏ đăng xuất ở tab khác; bỏ GC_28 lỗi hệ thống khi thêm ghi chú | phiên đăng nhập kiểm ở wave 1; không kích hoạt được từ UI (R-03) |

---

## 9. Tổng

{{TONG}}

## 10. ⚠ CHỖ HỞ — câu hỏi mới (nối tiếp Q-HKG-128)

Ba bản phân tích sinh 47 câu tạm; gộp các câu trùng giữa sheet còn **37 câu Q-HKG-129…165**. Gộp: định dạng (TLC-1 ≡ TLP-14) · số file / tổng dung lượng / tên file (TLC-2 ≡ TLP-8) · độ dài tên tài liệu (TLC-5 ≡ TLP-7) · kiểm nội dung / 0 byte (TLC-3 ≡ TLP-9) · hạn truy cập (TLC-4 ≡ QTP-8 ≡ TLP-13) · thông báo (TLC-14 ≡ QTP-5 ≡ TLP-15) · luồng duyệt chồng (TLC-7 ≡ TLP-4) · chuyển trạng thái ngoài luồng chính (TLC-15 ≡ QTP-4). **Đã ghi vào `pending/README.md` 2026-10-08** (sau khi QA chốt Jordan W4), kèm **Q-HKG-166** mở mới từ Jordan W4 #55 (HKG_QTP_25).

| Q | Câu hỏi | Ảnh hưởng | Hỏi ai |
|---|---|---|---|
{{QUESTIONS}}

**Dùng lại câu đã mở** (thêm ID wave 4 vào «Điền vào» của câu đó, không tạo mã mới — R-29):

| Q | Case wave 4 |
|---|---|
{{REUSED}}

**Chặn diện rộng cần biết trước khi chạy:**
- **Q-HKG-148** (Chủ đề / Nhóm có trên iMeeting không) — nếu không có: gần hết UC-02…05 sheet «Tài liệu phiên - Chủ đề, duyệt», UC-03 sheet «Tài liệu phiên - Tệp, nhóm», UC-06 sheet «Trong phiên - Tài liệu» và các lá tìm / duyệt theo chủ đề, nhóm → `BLOCKED`.
- **L-01 (#7981)** — Duyệt / Từ chối không có tác dụng: QTP UC-04…06 sẽ Failed gắn L-01; cần Q-HKG-42 (build đã gồm fix chưa) trước khi chạy.
- **Q-HKG-49 / Q-HKG-146** — `nguoi_duyet_tl` không thấy phiên: mọi lá người duyệt thao tác (QTP_06, 36, 63; @c184–@c185) có thể `BLOCKED`.
- **Q-HKG-165** — lối vào Tài liệu cá nhân trong phòng: các lá «trong phòng» của UC-01…05 sheet «Ghi chú & Tài liệu cá nhân» `BLOCKED` nếu không tìm được lối vào.

## 11. Thứ tự sinh & dữ liệu

- Sinh **TLC → TLT → QTP → TLP → GCN** (QTP dùng cấu hình người duyệt / chuẩn bị của TLC; TLP / GCN cần tài liệu Đã duyệt và vòng duyệt của QTP).
- Hằng số và hàm dựng chung tách `tc-data/_w4.js` (theo khuôn `_w3.js`: `k(id…)` lấy nhóm / priority / kỹ thuật / ref từ `w4-plan.js`), dữ liệu case `tlc.js` · `tlt.js` · `qtp.js` · `tlp.js` · `gcn.js`; thêm 5 sheet vào `xuat-testcase-excel.js`.
- Case cần 2 người (người tải ↔ người duyệt ↔ người xem) dùng 2–3 phiên trình duyệt riêng, mỗi bước ghi rõ đang ở tài khoản nào.
- Case cần tài liệu Đã duyệt làm tiền đề: `chu_tri` tải lên (xem §1) — không phụ thuộc L-01.
- Phiên Đang diễn ra dựng bằng `CHAY_XN` (wave 3).
- Dọn file ở Thư viện / Thư mục gốc **ngay trong case** đã thêm (@p120–@p126, GCN UC-02).

## 12. Charter

| Charter | Sheet | Khám phá | Bằng cách | Để phát hiện | Không đụng | Timebox |
|---|---|---|---|---|---|---|
| ET-W4-TLC | Tài liệu phiên - Chủ đề, duyệt | tab Tài liệu form phiên — chủ đề, người duyệt, chuẩn bị, truy cập, công tắc | admin_A dựng phiên `QA-AUTOTEST ET-TLC <RUN_ID>`; bật / tắt Tự động duyệt, Đồng bộ theo nhiều thứ tự; đổi người duyệt sau khi đã có tài liệu Chờ duyệt | tài liệu «lọt» trạng thái, người truy cập không đồng bộ, dữ liệu mất khi chuyển tab, nhãn lệch spec | duyệt thật ở panel (QTP), lane security | 30 phút |
| ET-W4-TLT | Tài liệu phiên - Tệp, nhóm | upload, nhóm, hạn truy cập trong form phiên | kéo thả file từ hệ điều hành, upload khi đang đổi chủ đề, đổi Hạn truy cập sau Công bố, DevTools Network (R-17) xem request upload / lưu | 5xx / stack trace khi file bị chặn, nút bị overlay che, file mồ côi sau khi xóa | file > 100MB lên server dùng chung, comment PDF | 30 phút |
| ET-W4-QTP | Quản trị phiên | panel Quản trị (3 tab) trên `QA-AUTOTEST ETQTP <RUN_ID>` | đổi vai trò liên tục khi tài liệu đi qua Chờ duyệt → Đã duyệt / Bị từ chối → duyệt lại / xóa; mở song song panel và màn chờ / phòng họp người khác; lọc + tìm rồi duyệt hàng loạt trên tập đang lọc | bộ đếm lệch số dòng, dòng ma (L-01), duyệt hàng loạt ăn dòng bị lọc ẩn, tài liệu Chờ duyệt / Bị từ chối lộ ra người dự | tab Phiếu, Bắt đầu / Kết thúc phiên, fixture `QA-AUTOTEST-FIX-QC*` | 60 phút |
| ET-W4-TLP | Trong phiên - Tài liệu | panel Tài liệu trong phòng + mục tài liệu ở màn chờ | thanh_vien + chu_tri song song; đổi trạng thái tài liệu khi bên kia đang mở panel; trình xem X / Esc / bấm ngoài / < >; đổi kích thước cửa sổ khi panel mở | panel không làm mới, trình xem treo, control bị overlay che, chữ khác report | lane security, tải nặng | 45 phút |
| ET-W4-GCN | Ghi chú & Tài liệu cá nhân | Tài liệu cá nhân, Ghi chú trong phòng và màn chờ | tìm lối vào Tài liệu cá nhân thật (Q-HKG-165); mở 2 tab cùng phòng rồi sửa ghi chú ở một tab; chú thích PDF rồi xóa tài liệu gốc | ghi chú lệch giữa hai tab, ghi chú mồ côi, tài liệu cá nhân lệch trạng thái với phiên | lane security, dữ liệu không có tiền tố `QA-AUTOTEST` | 45 phút |

Mỗi charter: dọn phiên và file thư viện ngay sau session (D-01, D-02); phát hiện mới ghi thành TC đề xuất vào CASE-LIST + LESSONS.

## 13. Cần bạn trả lời trước khi sinh — **QA (Trang) đã trả lời 2026-10-07 · duyệt sinh 2026-10-08**

> **Quyết định:** (1) tách **5 sheet** như đề xuất · (2) **khảo sát UI trước**, chỉnh lá theo UI thật rồi mới sinh — **đã khảo sát 2026-10-08, lá chỉnh theo UI (giữ nguyên 549 lá), Trang duyệt sinh test case 2026-10-08 («hoàn thiện test case wave 4», log bug để sau)** · **Jordan W4 (2026-10-08): QA chọn sửa tất cả #1–#117 + 28 case phát sinh (nối cuối, R-64) → 577 TC; bỏ `LANE_SEC` ở TLT_11, QTP_100, TLP_74, TLP_75, GCN_14; GCN_16 giữ Blocked** · (3) giữ `⚠0` cho TLT_17–19, chờ Q-HKG-26 / Q-HKG-155 · (4) đồng ý `chu_tri` dựng tài liệu Đã duyệt làm tiền đề + đồng ý toàn bộ §8.

1. **Tách sheet và tên:** 5 sheet — `HKG_TLC_` «Tài liệu phiên - Chủ đề, duyệt» · `HKG_TLT_` «Tài liệu phiên - Tệp, nhóm» · `HKG_QTP_` «Quản trị phiên» · `HKG_TLP_` «Trong phiên - Tài liệu» · `HKG_GCN_` «Ghi chú & Tài liệu cá nhân» — được không? Không tách thì giữ 3 sheet (TLC 199 · QTP 100 · TLP 250).
2. **Khảo sát UI trước khi sinh?** Tab Tài liệu form phiên và panel Tài liệu / Ghi chú trong phòng chưa có Observed nào — toàn bộ lá dựa spec UI cũ. Đề xuất chạy một lượt khảo sát (tạo phiên `QA-AUTOTEST W4KS <RUN_ID>`, chụp control / nhãn, dọn ngay) rồi chỉnh lá theo UI thật trước khi sinh — hay sinh luôn theo spec?
3. **Ngưỡng upload ở form phiên:** dùng **50MB** (QTPH R142–144, TLCN_58 — cùng hệ, màn khác) cho @c114–@c116 như sheet trong phòng, hay giữ `⚠0` chờ Q-HKG-26 / Q-HKG-155?
4. **Tài liệu Đã duyệt làm tiền đề** dựng bằng `chu_tri` tải lên (né L-01) — đồng ý?
5. Các đề xuất bỏ / gộp ở §8 — đồng ý hết, hay khôi phục mục nào?
6. Có nhánh nào **thừa** / **thiếu**? Priority đã hợp lý chưa?

Gõ `ok` nếu duyệt nguyên trạng (= tách 5 sheet · sinh luôn theo spec · giữ `⚠0` · `chu_tri` dựng tài liệu Đã duyệt · đồng ý §8).
