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

## 2. Sheet «Tài liệu phiên - Chủ đề, duyệt» — prefix `HKG_TLC_` — **102 TC**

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
| R1 | Bật | không | (vô hiệu) | Đã duyệt | TLC_78 |
| R2 | Bật | có | (vô hiệu) | Đã duyệt (Note 02/08) — **mâu thuẫn TLPH_13** | TLC_79 · Q-HKG-136 |
| R3 | Tắt | có | không | Chờ duyệt → chung duyệt → Đã duyệt | TLC_80 |
| R4 | Tắt | không | có | Chờ duyệt → chủ đề duyệt → Đã duyệt | TLC_81 |
| R5 | Tắt | có | có | chủ đề → chung → Đã duyệt | TLC_82 |
| R6 | Tắt | không | không | **⚠ chưa định nghĩa** | TLC_83 · Q-HKG-136 |
| R7 | bất kỳ | bất kỳ | bất kỳ, người tải = chu_tri | Đã duyệt | TLC_84 |

**Spec mismatch / rủi ro:** cấu trúc Chủ đề chưa thấy trên iMeeting (Q-HKG-148 — nếu không có thì UC-02…05 BLOCKED gần hết) · nhãn tab lệch giữa thêm mới và chỉnh sửa (Q-HKG-139) · HTML trong tên: spec «báo lỗi» ↔ checklist «hiện dạng text» (Q-HKG-135).

### 2.2 Cây

```
SHEET: Tài liệu phiên - Chủ đề, duyệt          prefix HKG_TLC          102 TC + 1 charter
│
├─ UC-01  Giao diện tab Tài liệu ......................................... 7
│  └─ [CL]  Mặc định & bố cục (mục 1, 8.1, 13.1) .......................... 7
│      ├─ admin_A mở «Tạo mới phiên họp» → tab Tài liệu → Thêm chủ đề: «Người duyệt tài liệu chung», khối «Danh sách chủ đề» (ô «Từ khóa» placeholder «Tìm kiếm theo tên chủ đề», Thêm chủ đề, Sắp xếp chủ đề), chủ đề mới tên «Chủ đề chưa đặt tên» + nút xóa, công tắc «Đồng bộ từ phiên họp» Bật · «Cho phép đồng bộ» Tắt · «Tự động duyệt» Bật, «Tên chủ đề *», «Người duyệt tài liệu của chủ đề» (khóa), «Cá nhân/ Đơn vị chuẩn bị», «Cá nhân/ Đơn vị/ Nhóm truy cập tài liệu», «Danh sách tài liệu» (Thêm tài liệu · Thêm nhóm tài liệu), lưới Tiêu đề · Thành phần chuẩn bị · Hạn truy cập · Hành động ... TLC_01 P1  ★happy · TLPH_8 · TLPH_9 · TLPH_47 · [Observed KS 2026-10-08]
│      ├─ Form «Cập nhật phiên họp» → tab «Tài liệu»: cùng khối như Tạo mới; spec UI cũ có thêm Xóa nhóm, Thay đổi thứ tự nhóm, Đồng bộ chủ đề — ghi nhận có / không ... TLC_02 P2  TLPH_171–172 · [PENDING Q-HKG-139] · [Observed KS 2026-10-08]: tab «Tài liệu», chưa thấy Xóa nhóm / Đồng bộ chủ đề
│      ├─ Nhãn theo biên bản («Tự động duyệt tài liệu», «Người duyệt tài liệu của chủ đề này», «tìm kiếm theo tên chủ đề», dấu * ở Tên tài liệu / Tên nhóm) so với UI thật («Tự động duyệt», «Người duyệt tài liệu của chủ đề», «Tìm kiếm theo tên chủ đề», «Tên nhóm tài liệu *») — ghi nhận ... TLC_03 P3  Note TL 09-08-2024 · Note meeting 02/08/2024 · [PENDING Q-HKG-139] · [Observed KS 2026-10-08]
│      ├─ Tab / Shift+Tab qua các control theo thứ tự hợp lý; Zoom 80% / 200% không vỡ khung chủ đề và lưới tài liệu ... TLC_04 P3  mục 1 · [PENDING Q-HKG-70]
│      ├─ Bấm Xóa / Tải xuống / Xem chi tiết ở lưới tài liệu → trang không tự nhảy xuống tab «Sơ đồ chỗ ngồi» ... TLC_05 P2  [EG]  Note demo QTTL 11.10.2024 (lỗi cũ)
│      ├─ Thêm chủ đề + 1 tài liệu → chuyển sang tab Thông tin rồi quay lại → chủ đề và tài liệu vẫn còn ... TLC_06 P2  [EG]  mục 16
│      └─ Chủ đề có 25 tài liệu → lưới cuộn, không phân trang, không vỡ khung ... TLC_07 P3  Note TL 09-08-2024 «scroll thay phân trang»
│
├─ UC-02  Chủ đề tài liệu ................................................ 36
│  ├─ [CL]  Thêm / xóa chủ đề (13.1, 14) .................................. 12
│  │   ├─ admin_A tạo phiên, tab Tài liệu → Thêm chủ đề → Tên `QA-AUTOTEST <MÃ> <RUN_ID> CĐ1` → Lưu phiên → mở lại tab Tài liệu thấy CĐ1 ... TLC_08 P0  ★happy · TLPH_10 · R-38
│  │   ├─ Thêm 3 chủ đề CĐ1, CĐ2, CĐ3 → Lưu → mở lại đủ 3, đúng thứ tự thêm ... TLC_09 P1  TLPH_10
│  │   ├─ Thêm 30 chủ đề (spec «không giới hạn») → lưu được, giao diện không vỡ — ghi nhận số đã thử, 30 không phải ngưỡng ... TLC_10 P3  TLPH_10 · K-01
│  │   ├─ Phiên có 1 chủ đề → Xóa chủ đề → popup «Xác nhận xóa thông tin!» → Đồng ý → chủ đề mất → Lưu → mở lại không còn ... TLC_11 P1  TLPH_271 · TLPH_275
│  │   ├─ 3 chủ đề → xóa chủ đề đầu → còn CĐ2, CĐ3 đúng thứ tự sau Lưu .... TLC_12 P2  TLPH_272
│  │   ├─ 3 chủ đề → xóa chủ đề giữa → còn CĐ1, CĐ3 ....................... TLC_13 P2  TLPH_274
│  │   ├─ 3 chủ đề → xóa chủ đề cuối → còn CĐ1, CĐ2 ....................... TLC_14 P2  TLPH_273
│  │   ├─ Xóa chủ đề → popup xác nhận → Hủy → chủ đề còn nguyên ........... TLC_15 P2  TLPH_276
│  │   ├─ Xóa chủ đề đang có 2 tài liệu → Lưu → mở lại: tài liệu đi theo chủ đề — ghi nhận xóa hẳn hay xóa mềm ... TLC_16 P1  [PENDING Q-HKG-138] · [PENDING Q-HKG-73]
│  │   ├─ Phiên đã Công bố, chủ đề có tài liệu Đã duyệt → Xóa chủ đề — ghi nhận được hay bị chặn ... TLC_17 P2  [PENDING Q-HKG-138]
│  │   ├─ Thêm chủ đề → Đóng form → hộp hỏi hủy thay đổi → Xác nhận → mở lại phiên không có chủ đề; F5 không lưu → không có chủ đề ... TLC_18 P2  TLPH_16–18 · [PENDING Q-HKG-92] · [Observed KS 2026-10-08]: Đóng khi có thay đổi hiện hộp hỏi hủy thay đổi
│  │   └─ Phiên đã lưu: thêm chủ đề rồi Đóng → có cảnh báo «Bạn đã có thay đổi» / tự lưu nháp không — ghi nhận ... TLC_19 P3  Note meeting 02/08/2024 · TLPH_178–180 · [PENDING Q-HKG-92]
│  ├─ [CL]  Tên chủ đề (2.1) .............................................. 13
│  │   ├─ Xóa hết tên mặc định «Chủ đề chưa đặt tên» để trống Tên chủ đề → Lưu phiên → báo «Tên chủ đề tài liệu là bắt buộc!», phiên không lưu ... TLC_20 P1  TLPH_11 · TLPH_49 · [Observed KS 2026-10-08]: chủ đề mới có tên mặc định
│  │   ├─ Tên toàn khoảng trắng → như để trống ............................ TLC_21 P2  mục 2.1
│  │   ├─ Tên «  CĐ trim  » → lưu đã cắt khoảng trắng đầu/cuối ............ TLC_22 P3  mục 2.1
│  │   ├─ Tên đúng 256 ký tự → lưu đủ 256 ................................. TLC_23 P1  [BVA]  TLPH_54 «Không được dài quá 256 ký tự!»
│  │   ├─ Tên 257 ký tự → báo «Không được dài quá 256 ký tự!», không lưu ... TLC_24 P1  [BVA]  TLPH_54
│  │   ├─ Hai chủ đề cùng tên `QA-AUTOTEST <MÃ> <RUN_ID> CĐ1` trong một phiên → báo «Tên chủ đề đã tồn tại!» ... TLC_25 P1  TLPH_50
│  │   ├─ Trùng khác HOA/thường «cđ1» với «CĐ1» trong một phiên — ghi nhận ... TLC_26 P3  [PENDING Q-HKG-76]
│  │   ├─ Tên chủ đề trùng với chủ đề của phiên khác → cho phép ........... TLC_27 P2  TLPH_50 (chỉ chặn trong phiên)
│  │   ├─ Tên có số và ký tự đặc biệt `CĐ 1 !@#$%^&*()` → lưu, hiển thị đúng ... TLC_28 P3  TLPH_52–53
│  │   ├─ Tên `<b>CĐ</b><img src=x onerror="document.title='XSS'">` → không thực thi (title không đổi); spec «báo lỗi» — ghi nhận báo lỗi hay lưu dạng text ... TLC_29 P1  TLPH_51 · R-19 · [PENDING Q-HKG-135] · [security]
│  │   ├─ Tên có emoji «CĐ 📁» — ghi nhận .................................. TLC_30 P3  [PENDING Q-HKG-85]
│  │   ├─ Dán (Ctrl+V) chuỗi 300 ký tự → xử lý như gõ tay 257 (báo lỗi / chặn) ... TLC_31 P3  TLPH_55
│  │   └─ Gõ Telex «Chủ đề ngân sách» → không mất dấu, không nhảy con trỏ ... TLC_32 P3  R-47
│  ├─ [CL]  Tìm chủ đề (2.6) .............................................. 8
│  │   ├─ 3 chủ đề «… Alpha», «… Beta», «… Gamma» → gõ «Beta» → chỉ còn Beta ... TLC_33 P1  ★happy · TLPH_37
│  │   ├─ Gõ chuỗi con «eta» → ra Beta .................................... TLC_34 P2  TLPH_40
│  │   ├─ Gõ «khongco» hoặc email «a@b.vn» → danh sách trống, không lỗi — ghi nhận chữ ... TLC_35 P2  TLPH_38–39
│  │   ├─ Gõ `<b>Beta</b>` → không thực thi, không vỡ giao diện ........... TLC_36 P2  TLPH_36 · [security]
│  │   ├─ Xóa từ khóa → hiện lại đủ 3 chủ đề .............................. TLC_37 P2  mục 2.6
│  │   ├─ Gõ «beta» / «chu de» (khác HOA, không dấu) — ghi nhận ........... TLC_38 P3  [PENDING Q-HKG-76]
│  │   ├─ Gõ `%` hoặc `_` → không ra toàn bộ chủ đề ....................... TLC_39 P3  [EG]  mục 2.6
│  │   └─ Tìm theo tên tài liệu / tên nhóm tài liệu (biên bản bổ sung) — ghi nhận có hay không ... TLC_40 P2  Note TL 09-08-2024 · [PENDING Q-HKG-142]
│  └─ [CL]  Sắp xếp chủ đề & nhóm (form Chỉnh sửa) ........................ 3
│      ├─ Sắp xếp chủ đề → popup kéo thả CĐ3 lên đầu → Áp dụng → thứ tự mới; Lưu → mở lại giữ ... TLC_41 P1  TLPH_188–189
│      ├─ Kéo thả → Đóng popup → thứ tự cũ ................................ TLC_42 P2  TLPH_189
│      └─ Thay đổi thứ tự 2 nhóm tài liệu → Lưu → mở lại giữ thứ tự mới ... TLC_43 P2  TLPH_172
│
├─ UC-03  Người duyệt tài liệu ........................................... 16
│  ├─ [CL]  Người duyệt tài liệu chung (4.2) .............................. 8
│  │   ├─ Chọn nguoi_duyet_tl ở «Người duyệt tài liệu chung» → hiện thẻ → Lưu phiên → mở lại còn thẻ ... TLC_44 P0  ★happy · TLPH_19–20 · TLPH_13
│  │   ├─ Gõ một phần tên → danh sách lọc đúng ............................ TLC_45 P2  TLPH_19
│  │   ├─ Chọn 2 người (nguoi_duyet_tl, thu_ky) → người đã chọn ẩn khỏi danh sách ... TLC_46 P2  TLPH_22
│  │   ├─ Không chọn được cùng một người hai lần .......................... TLC_47 P2  TLPH_21
│  │   ├─ Gõ tên không tồn tại → «Không tìm thấy kết quả» ................. TLC_48 P3  TLPH_23 · [Spec UI cũ]
│  │   ├─ Bỏ thẻ (x) → Lưu → mở lại không còn ............................. TLC_49 P2  mục 4.2
│  │   ├─ Gõ `<b>x</b>` vào ô tìm → không thực thi; spec «báo lỗi» — ghi nhận ... TLC_50 P2  TLPH_23 · [PENDING Q-HKG-135] · [security]
│  │   └─ Thẻ người đã chọn hiện trạng thái «chưa tham gia» — ghi nhận nhãn và nghĩa ... TLC_51 P3  TLPH_20 · [PENDING Q-HKG-49]
│  ├─ [CL]  Tìm kiếm nâng cao «Thêm thành phần tham dự» (14) .............. 4
│  │   ├─ Mở popup → chế độ Tất cả / Đơn vị / Nhóm → chọn đơn vị «Phòng Công nghệ thông tin» → về thành thẻ ... TLC_52 P1  ★happy · TLPH_24–27 · D-22
│  │   ├─ Tìm theo tên cá nhân (gõ rồi Enter) → hiện kèm đơn vị cha ....... TLC_53 P2  TLPH_28–30 · TLPH_32
│  │   ├─ Tìm bằng chữ thứ hai trở đi của tên → vẫn ra .................... TLC_54 P3  TLPH_33
│  │   └─ Từ khóa không có hoặc là email → «Không có kết quả phù hợp» ..... TLC_55 P3  TLPH_31 · TLPH_34
│  └─ [CL]  Người duyệt chủ đề (4.2) ...................................... 4
│      ├─ Tắt Tự động duyệt → chọn nguoi_duyet_tl làm người duyệt CĐ1 → Lưu → mở lại còn ... TLC_56 P1  ★happy · TLPH_56 · TLPH_48
│      ├─ Chọn 2 người duyệt chủ đề ....................................... TLC_57 P2  TLPH_57
│      ├─ Không chọn trùng; gõ tên không có → «Không tìm thấy kết quả» .... TLC_58 P3  TLPH_58–59
│      └─ CĐ1 người duyệt nguoi_duyet_tl, CĐ2 người duyệt thu_ky → lưu đúng từng chủ đề ... TLC_59 P2  TLPH_14
│
├─ UC-04  Người chuẩn bị & người truy cập ................................ 13
│  ├─ [CL]  Cá nhân/đơn vị chuẩn bị (4.2) ................................. 6
│  │   ├─ Chọn thanh_vien làm người chuẩn bị CĐ1 → Lưu → mở lại còn ....... TLC_60 P1  ★happy · TLPH_60
│  │   ├─ Để trống người chuẩn bị → người tạo phiên là người chuẩn bị (xem cột «Thành phần chuẩn bị» ở Quản trị phiên) ... TLC_61 P1  TLPH_7 · TLPH_12 · [Observed cột Thành phần chuẩn bị]
│  │   ├─ Chọn đơn vị «Phòng Công nghệ thông tin» → thẻ đơn vị ............ TLC_62 P2  TLPH_62–63
│  │   ├─ Chọn nhiều (thanh_vien, ho_tro) ................................. TLC_63 P2  TLPH_64
│  │   ├─ Không chọn trùng; gõ tên không có → «Không tìm thấy kết quả» .... TLC_64 P3  TLPH_61 · TLPH_65
│  │   └─ Người chuẩn bị (cá nhân / người chuẩn bị của đơn vị) nhận thông báo khi được gán — ghi nhận kênh và chữ ... TLC_65 P2  TLPH_15 · TLPH_63 · [PENDING Q-HKG-134]
│  └─ [CL]  Cá nhân/đơn vị/nhóm truy cập chủ đề (4.2) ..................... 7
│      ├─ Truy cập CĐ1 = thanh_vien → thanh_vien thấy tài liệu Đã duyệt của CĐ1, ho_tro (thành phần phiên) không thấy ... TLC_66 P1  ★happy · TLPH_67–68
│      ├─ Để trống truy cập → mọi thành phần phiên thấy tài liệu Đã duyệt ... TLC_67 P1  TLPH_12 · TLPH_67
│      ├─ Chọn nhiều, không chọn trùng .................................... TLC_68 P3  TLPH_70–73
│      ├─ Bật «Đồng bộ từ phiên họp» (mặc định Bật) → chủ trì, thư ký, người tham gia, khách mời, hỗ trợ tự vào ô truy cập, không xóa được ... TLC_69 P1  TLPH_44
│      ├─ Thêm tay nguoi_uy_quyen (ngoài thành phần) vào truy cập → Tắt «Đồng bộ từ phiên họp» → thành phần bị gỡ, nguoi_uy_quyen còn ... TLC_70 P1  TLPH_45–46
│      ├─ Đồng bộ đang Bật, thêm ho_tro ở tab Thông tin → ô truy cập tự có ho_tro ... TLC_71 P2  TLPH_44 · Note TL 09-08-2024 · [PENDING Q-HKG-102]
│      └─ Truy cập chủ đề đồng bộ xuống truy cập của tài liệu / nhóm thêm sau ... TLC_72 P2  TLPH_87 · Note meeting 02/08/2024
│
├─ UC-05  Công tắc chủ đề & luồng duyệt .................................. 30
│  ├─ [CL]  Toggle «Tự động duyệt» điều khiển Người duyệt chủ đề (8.3) .... 5
│  │   ├─ Mặc định Bật → ô «Người duyệt tài liệu của chủ đề» bị vô hiệu ... TLC_73 P1  ★happy · TLPH_47 · Note TL 09-08-2024 · [Observed KS 2026-10-08]
│  │   ├─ Tắt → ô Người duyệt chủ đề mở ................................... TLC_74 P1  TLPH_48
│  │   ├─ Đã chọn người duyệt chủ đề → Bật lại → ghi nhận người đã chọn bị xóa hay giữ (mờ), lưu ra sao ... TLC_75 P2  [EG]  [PENDING Q-HKG-136]
│  │   ├─ Tắt → Lưu → mở lại vẫn Tắt ...................................... TLC_76 P2  mục 8.1
│  │   └─ Bấm nhanh 2 lần → về trạng thái ban đầu; Focus + Space đổi trạng thái ... TLC_77 P3  mục 8.1
│  ├─ [DT]  Tự động duyệt × người duyệt chung × người duyệt chủ đề → trạng thái tài liệu ... 7
│  │   ├─ Tự động Bật, không người duyệt chung → tài liệu thanh_vien (người chuẩn bị) tải lên ở «Đã duyệt» ... TLC_78 P0  TLPH_12 · TLPH_47
│  │   ├─ Tự động Bật, có người duyệt chung → tài liệu không qua người duyệt chung (Đã duyệt) ... TLC_79 P1  TLPH_47 · Note meeting 02/08/2024 · mâu thuẫn TLPH_13 · [PENDING Q-HKG-136]
│  │   ├─ Tự động Tắt, chỉ có người duyệt chung → «Chờ duyệt»; người duyệt chung duyệt → «Đã duyệt» ... TLC_80 P0  TLPH_13 · thao tác duyệt ở sheet 12 · L-01
│  │   ├─ Tự động Tắt, chỉ có người duyệt chủ đề → người duyệt chủ đề duyệt → «Đã duyệt» ... TLC_81 P1  TLPH_14
│  │   ├─ Tự động Tắt, có cả hai → người duyệt chủ đề duyệt trước, người duyệt chung duyệt sau mới «Đã duyệt» ... TLC_82 P0  TLPH_15 · TLPH_48
│  │   ├─ Tự động Tắt, không người duyệt nào → ghi nhận trạng thái tài liệu ... TLC_83 P1  [PENDING Q-HKG-136]
│  │   └─ chu_tri tải tài liệu lên khi có người duyệt → mặc định «Đã duyệt» ... TLC_84 P1  Note demo QTTL 04.10.2024 · README §4.2
│  ├─ [ST]  Vòng đời tài liệu (README §4.2) ............................... 4
│  │   ├─ Chờ duyệt → người duyệt chủ đề Từ chối kèm lý do → «Từ chối», người chuẩn bị thấy lý do ... TLC_85 P1  README §4.2 · TLPH_2 · L-01
│  │   ├─ Từ chối → người chuẩn bị sửa / tải lại → về «Chờ duyệt» — ghi nhận ... TLC_86 P2  README §4.2 · [PENDING Q-HKG-143]
│  │   ├─ Đã duyệt → người chuẩn bị không sửa / xóa được tài liệu đó ...... TLC_87 P1  TLPH_4 «chỉ TL chưa duyệt»
│  │   └─ Tài liệu gửi lên → người duyệt nhận «Bạn có tài liệu mới cần duyệt!» ... TLC_88 P2  Note demo QTTL 04.10.2024 · [PENDING Q-HKG-134]
│  ├─ [CL]  Toggle «Cho phép đồng bộ» chủ đề vào nội dung (8.3) ........... 5
│  │   ├─ Bật cho CĐ1 có 1 tài liệu → tài liệu hiện ở «Tài liệu thuộc nội dung» của `ND1 QA`, người truy cập đồng bộ theo ... TLC_89 P1  ★happy · TLPH_41 · Note TL 09-08-2024 · [PENDING Q-HKG-102]
│  │   ├─ Tắt → tài liệu gỡ khỏi nội dung ................................. TLC_90 P2  TLPH_42
│  │   ├─ Đang Bật, thêm tài liệu mới vào chủ đề → nội dung tự cập nhật ... TLC_91 P2  TLPH_43
│  │   ├─ Form Chỉnh sửa: nút «Đồng bộ chủ đề» → «Đồng bộ chủ đề thành công» ... TLC_92 P2  TLPH_190 · [Spec UI cũ]
│  │   └─ Hai hàng không mã, kỳ vọng trống trong report — ghi nhận hành vi ... TLC_93 P3  TLPH R65 · TLPH R66 · [PENDING Q-HKG-140]
│  ├─ [DT]  Công tắc «Chuẩn bị tài liệu sau khi công bố» — hiệu lực lên người chuẩn bị ... 4
│  │   ├─ Tắt → thanh_vien (người chuẩn bị) tải tài liệu khi phiên Chờ duyệt (chưa công bố) → được ... TLC_94 P1  TSP-BR11 · README §4.1 · HKG_REG_015 · công tắc kiểm ở HKG_TSP_105–109
│  │   ├─ Tắt → sau Công bố vẫn tải được .................................. TLC_95 P1  TSP-BR11
│  │   ├─ Bật → trước Công bố bị chặn — ghi nhận cách chặn (ẩn nút / báo lỗi / API 4xx) ... TLC_96 P1  TSP-BR11 · HKG_REG_016 · [PENDING Q-HKG-141]
│  │   └─ Bật → sau Công bố tải được ...................................... TLC_97 P1  TSP-BR11
│  └─ [EG]  Bổ sung sau Jordan review 2026-10-08 .......................... 5
│      ├─ «Đồng bộ từ phiên họp» Tắt → gỡ thẻ «Hỗ trợ» → Lưu → Bật lại → ô truy cập đủ 4 thành phần → Lưu → mở lại ... TLC_98 P2  [CL]  TLPH_44–46 · R-46 · [Jordan W4 #7]
│      ├─ Form «Tạo mới phiên họp»: thêm chủ đề (tên, Tự động duyệt Tắt, người chuẩn bị) rồi Lưu một lần → mở lại đủ ... TLC_99 P1  [CL]  TLPH_8 · TLPH_10 · [PENDING Q-HKG-148] · [Jordan W4 #8]
│      ├─ Hai chủ đề cùng tên mặc định «Chủ đề chưa đặt tên» → Lưu → báo trùng tên ... TLC_100 P2  TLPH_50 (BR01 trùng tên) · [Observed KS 2026-10-08]: chủ đề mới có tên mặc định · [Jordan W4 TC phát sinh]
│      ├─ Giữ tên mặc định «Chủ đề chưa đặt tên» → Lưu → mở lại — ghi nhận ... TLC_101 P3  TLPH_11 · TLPH_49 · [Observed KS 2026-10-08] · [Jordan W4 TC phát sinh]
│      └─ Tự động duyệt Tắt, có cả hai người duyệt → người duyệt chung duyệt trước tầng chủ đề → chưa «Đã duyệt» ... TLC_102 P1  [DT]  TLPH_15 · L-01 · [Jordan W4 #2]
│
└─ [ET]  Charter ET-W4-TLC · bật / tắt Tự động duyệt, Đồng bộ theo nhiều thứ tự, đổi người duyệt khi đã có tài liệu Chờ duyệt · 30 phút
```

### 2.3 Ma trận phủ theo kỹ thuật

<!-- TECH_TLC -->
| UC | EP | BVA | DT | ST | EG | CL | AUTHZ | ET |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| UC-01 Giao diện tab Tài liệu | – | – | – | – | 2 | 5 | – | 1 (cả sheet) |
| UC-02 Chủ đề tài liệu | – | 2 | – | – | 1 | 33 | – | – |
| UC-03 Người duyệt tài liệu | – | – | – | – | – | 16 | – | – |
| UC-04 Người chuẩn bị & người truy cập | – | – | – | – | – | 13 | – | – |
| UC-05 Công tắc chủ đề & luồng duyệt | – | – | 12 | 4 | 3 | 11 | – | – |
<!-- /TECH -->

### 2.4 Bảng happy path

| UC | Đầu vào hợp lệ điển hình | Biến thể hợp lệ | Vai trò | Vòng đời phiên |
|---|---|---|---|---|
| UC-01 Giao diện | form Tạo mới, đủ nhãn TLC_01 | form Chỉnh sửa TLC_02 | admin_A TLC_01 | Bản nháp TLC_01 · đã lưu TLC_02 |
| UC-02 Chủ đề | 1 chủ đề `… CĐ1` TLC_08 | 3 chủ đề TLC_09 · 256 ký tự TLC_23 · ký tự đặc biệt TLC_28 · Telex TLC_32 · sắp xếp TLC_41 | admin_A TLC_08 | Bản nháp TLC_08 · Chỉnh sửa TLC_41 · Công bố TLC_17 (xóa) |
| UC-02 Tìm chủ đề | từ khóa đầy đủ TLC_33 | chuỗi con TLC_34 | admin_A | Bản nháp |
| UC-03 Người duyệt | 1 người duyệt chung TLC_44 | 2 người TLC_46 · đơn vị qua tìm nâng cao TLC_52 · người duyệt chủ đề TLC_56 · mỗi chủ đề khác người TLC_59 | admin_A cấu hình | Bản nháp TLC_44 |
| UC-04 Chuẩn bị & truy cập | thanh_vien chuẩn bị TLC_60 · thanh_vien truy cập TLC_66 | đơn vị TLC_62 · nhiều TLC_63 · để trống (mặc định) TLC_61, TLC_67 · đồng bộ thành phần TLC_69 | admin_A cấu hình; thanh_vien kiểm hiệu lực | Bản nháp · Công bố |
| UC-05 Luồng duyệt | Tự động Bật → Đã duyệt TLC_78 | 1 tầng TLC_80, TLC_81 · 2 tầng TLC_82 · chu_tri tải TLC_84 · đồng bộ nội dung TLC_89 | thanh_vien tải · nguoi_duyet_tl duyệt | Công bố · công tắc chuẩn bị sau công bố TLC_94–TLC_97 |

### 2.5 Ma trận control

| Control | Mặc định | Hợp lệ điển hình | Biến thể hợp lệ | Không hợp lệ | Biên |
|---|---|---|---|---|---|
| Tên chủ đề (textbox) | trống TLC_01 | `… CĐ1` TLC_08 | ký tự đặc biệt TLC_28 · trim TLC_22 · Telex TLC_32 · trùng phiên khác TLC_27 | trống TLC_20 · khoảng trắng TLC_21 · trùng trong phiên TLC_25 · HTML TLC_29 · emoji TLC_30 · HOA-thường TLC_26 | 256 TLC_23 · 257 TLC_24 · dán 300 TLC_31 |
| Ô tìm chủ đề | trống | «Beta» TLC_33 | chuỗi con TLC_34 · xóa từ khóa TLC_37 · HOA / không dấu TLC_38 | không có / email TLC_35 · HTML TLC_36 · `%` `_` TLC_39 | độ dài từ khóa — không sinh lá (Q-HKG-77, §10 mục TLC-3) |
| Nút Thêm / Xóa / Sắp xếp chủ đề | Sắp xếp chỉ ở Chỉnh sửa TLC_02 | thêm TLC_08 · xóa TLC_11 · kéo thả TLC_41 | xóa đầu / giữa / cuối TLC_12–TLC_14 · thứ tự nhóm TLC_43 | Hủy xóa TLC_15 · Đóng popup sắp xếp TLC_42 | 30 chủ đề TLC_10 |
| Người duyệt tài liệu chung (combobox nhiều) | trống TLC_01 | nguoi_duyet_tl TLC_44 | lọc TLC_45 · 2 người TLC_46 · đơn vị TLC_52 · bỏ thẻ TLC_49 | trùng TLC_47 · không có TLC_48 · HTML TLC_50 | không giới hạn — 2 người đủ |
| Tìm nâng cao (popup) | chế độ Tất cả TLC_52 | đơn vị TLC_52 | cá nhân + Enter TLC_53 · chữ thứ hai TLC_54 | không có / email TLC_55 | – |
| Người duyệt chủ đề | vô hiệu (Tự động Bật) TLC_73 | 1 người TLC_56 | 2 người TLC_57 · khác nhau theo chủ đề TLC_59 | trùng / không có TLC_58 | – |
| Cá nhân/đơn vị chuẩn bị | trống = người tạo TLC_61 | thanh_vien TLC_60 | đơn vị TLC_62 · nhiều TLC_63 | trùng / không có TLC_64 | – |
| Cá nhân/đơn vị/nhóm truy cập | trống = mọi thành phần TLC_67 | thanh_vien TLC_66 | nhiều TLC_68 · đồng bộ TLC_69 · thêm tay TLC_70 · kế thừa xuống tài liệu TLC_72 | trùng TLC_68 | – |
| Toggle Tự động duyệt | Bật TLC_73 | Tắt TLC_74 | Lưu giữ TLC_76 | Bật lại khi đã chọn người TLC_75 | bấm nhanh / Space TLC_77 |
| Toggle Đồng bộ từ cuộc họp | ghi nhận TLC_01 | Bật TLC_69 | thành phần đổi TLC_71 | – | Tắt giữ người thêm tay TLC_70 |
| Toggle Cho phép đồng bộ | ghi nhận TLC_01 | Bật TLC_89 | thêm tài liệu sau TLC_91 · nút Đồng bộ chủ đề TLC_92 | – | Tắt gỡ TLC_90 |

---

## 3. Sheet «Tài liệu phiên - Tệp, nhóm» — prefix `HKG_TLT_` — **107 TC**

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

**Ngưỡng:** spec sheet 10 **không ghi** dung lượng tối đa, số file, tổng dung lượng, độ dài tên tài liệu → TLT_12–TLT_14 [MAX_SIZE], TLT_16–TLT_18 [MAX_FILES] / [MAX_TOTAL_SIZE], TLT_36 [MAX_LEN] đang `⚠0`. **Mâu thuẫn chéo sheet:** report Quản trị (QTPH R142–144) và Tài liệu cá nhân (TLCN_58) ghi **50MB** — sheet «Trong phiên - Tài liệu» đang dùng 50MB (TLP_81–TLP_84). Xem §13 câu 3.

### 3.2 Cây

```
SHEET: Tài liệu phiên - Tệp, nhóm          prefix HKG_TLT          107 TC + 1 charter
│
├─ UC-01  Thêm tài liệu (upload) ......................................... 35
│  ├─ [CL]  Popup Thêm tài liệu (14) ...................................... 3
│  │   ├─ Thêm tài liệu → chọn `valid/` PDF 1MB (shared/upload-fixtures) → «File chờ xác nhận (1)» → Xác nhận → hiện ở lưới → Lưu phiên → mở lại còn, tải về đúng nội dung (so hash) ... TLT_01 P0  ★happy · TLPH_75–76 · D-03 · [Observed KS 2026-10-08]: 3/3 lượt file mất sau Lưu (files = []) — FAIL tiềm năng, chưa log bug
│  │   ├─ Popup «Thêm tài liệu»: chữ «Kéo file từ máy vào để xem trước. Bấm Xác nhận mới gắn tài liệu vào phiên họp.», vùng kéo thả / bấm chọn, danh sách đuôi, «Tối đa 50MB», nút «Chọn từ thư viện tài liệu», khối «File chờ xác nhận (n)» mỗi file có Xem · Tải xuống, Hủy · Xác nhận — chép nguyên văn; Hủy → không gắn file nào ... TLT_02 P2  TLPH_75 · [Observed KS 2026-10-08] · [Spec UI cũ: 2 lựa chọn Tải lên từ thiết bị / Chọn từ thư viện]
│  │   └─ Hộp chọn file lọc theo định dạng — ghi nhận `accept` thật và so với danh sách popup hiện «txt, doc, docx, xls, xlsx, pdf, jpg, jpeg, png, webp, svg, mov, mp3, mp4, pptx, ppt» ... TLT_03 P1  TLPH_77 · [PENDING Q-HKG-129] · [Observed KS 2026-10-08]
│  ├─ [EP]  Định dạng file (10.1) — mỗi đuôi một case ..................... 12
│  │   ├─ Tải `.docx` → nhận .............................................. TLT_04 P1  TLPH_77 · TLPH_139
│  │   ├─ Tải `.xlsx` và `.xls`, `.doc` → nhận ............................ TLT_05 P2  TLPH_77
│  │   ├─ Tải ảnh `.jpg` / `.png` → nhận .................................. TLT_06 P2  TLPH_77 «img» · TLPH_139
│  │   ├─ Tải video `.mp4` → nhận ......................................... TLT_07 P2  TLPH_77 «video» · TLPH_139
│  │   ├─ Tải `.pptx` / `.ppt` — TLPH_77 không có, TLPH_139 có — ghi nhận ... TLT_08 P1  [PENDING Q-HKG-129]
│  │   ├─ Tải `.txt`, `.mp3`, `.mov`, `.webp`, `.svg` (chỉ TLPH_139 có) — ghi nhận từng đuôi ... TLT_09 P2  [PENDING Q-HKG-129]
│  │   ├─ Tải `.html` → bị chặn ........................................... TLT_10 P1  Note demo QTTL 04.10.2024 «không dùng file html» · [security]
│  │   ├─ Tải `.exe` → bị chặn, báo lỗi rõ ................................ TLT_11 P0  mục 10.1 · [Jordan W4 #33] QA bỏ lane security — kiểm chức năng, chạy lượt thường
│  │   ├─ File `.exe` đổi đuôi thành `.pdf` (mime-mismatch/) → bị chặn .... TLT_12 P0  mục 10.1 · [PENDING Q-HKG-132] · [security]
│  │   ├─ File không có đuôi → bị chặn hoặc báo lỗi ....................... TLT_13 P2  mục 10.1
│  │   ├─ File hai đuôi `bao-cao.pdf.exe` → bị chặn ....................... TLT_14 P1  mục 10.1 · [security]
│  │   └─ Đuôi viết HOA `.PDF` → xử lý như `.pdf` ......................... TLT_15 P3  mục 10.1
│  ├─ [BVA]  Dung lượng (10.1) ............................................ 4
│  │   ├─ File 0 byte (empty/) → bị chặn, toast «File rỗng, không thể tải lên», không thêm vào «File chờ xác nhận» ... TLT_16 P1  mục 10.1 · K-02 · [Observed KS 2026-10-08]
│  │   ├─ File đúng [MAX_SIZE] → nhận ..................................... TLT_17 P1  ⚠0 · [PENDING Q-HKG-26] · [Observed KS 2026-10-08]: popup ghi «Tối đa 50MB» — chưa dùng làm ngưỡng (§13 câu 3)
│  │   ├─ File [MAX_SIZE]+1 byte → chặn, báo lỗi rõ, không 5xx / 413 trang trắng ... TLT_18 P1  ⚠0 · [PENDING Q-HKG-26] · R-28
│  │   └─ File [MAX_SIZE]−1 byte → nhận ................................... TLT_19 P2  ⚠0 · [PENDING Q-HKG-26]
│  ├─ [EP]  Nhiều file (10.2) ............................................. 8
│  │   ├─ Chọn 3 file (pdf, docx, xlsx) một lần → đủ 3 dòng ở lưới ........ TLT_20 P1  ★happy · TLPH_76 · mục 10.2
│  │   ├─ Chọn đúng [MAX_FILES] file một lần → nhận đủ .................... TLT_21 P2  [BVA]  ⚠0 · [PENDING Q-HKG-130]
│  │   ├─ Chọn [MAX_FILES]+1 file → chặn, báo lỗi ......................... TLT_22 P2  [BVA]  ⚠0 · [PENDING Q-HKG-130]
│  │   ├─ Tổng dung lượng lô vượt [MAX_TOTAL_SIZE] → chặn, báo lỗi ........ TLT_23 P2  [BVA]  ⚠0 · [PENDING Q-HKG-130]
│  │   ├─ Lô lẫn hợp lệ + không hợp lệ (pdf + exe) → `.exe` không lọt; ghi nhận nhận phần hợp lệ hay chặn cả lô ... TLT_24 P1  mục 10.2 · [security]
│  │   ├─ Tải file trùng tên với file đã có trong chủ đề — ghi nhận ghi đè / thêm (1) / báo lỗi ... TLT_25 P2  [PENDING Q-HKG-137]
│  │   ├─ Cùng một file tải vào 2 chủ đề khác nhau → cho phép ............. TLT_26 P3  mục 10.2
│  │   └─ Lưới 3 file trước khi Lưu → xóa file đầu / giữa / cuối → đúng file mất ... TLT_27 P2  mục 10.2 · TLPH_82
│  ├─ [EG]  Dữ liệu thăm dò (K-02) ........................................ 4
│  │   ├─ PDF hỏng cắt 50% (corrupted/) → nhận hay chặn; mở xem không treo, không 5xx ... TLT_28 P2  K-02 · R-28
│  │   ├─ Tên file 255 ký tự (filename-edge/) → lưới hiển thị cắt «…» có tooltip, tải về đủ tên ... TLT_29 P2  K-02 · [PENDING Q-HKG-131]
│  │   ├─ Tên file «Báo cáo quý 3 #&%;.pdf» → giữ nguyên tên có dấu và ký tự đặc biệt khi hiển thị và tải về ... TLT_30 P2  TLPH_155 · filename-edge/
│  │   └─ Tên file có emoji «📄 tai-lieu.pdf» — ghi nhận ................... TLT_31 P3  R-36 · [PENDING Q-HKG-85]
│  └─ [CL]  Chọn từ thư viện tài liệu cá nhân ............................. 4
│      ├─ Tải trước `QA-AUTOTEST <MÃ> <RUN_ID> TV.pdf` vào Thư viện tài liệu → popup Thêm tài liệu → «Chọn từ thư viện tài liệu» → chọn → hiện ở lưới ... TLT_32 P1  ★happy · TLPH_78 · D-15 · R-38 · [Observed KS 2026-10-08]
│      ├─ Chọn nhiều file từ thư viện ..................................... TLT_33 P2  TLPH_79
│      ├─ Tìm theo tên file trong popup thư viện; không có → «Không tìm thấy kết quả» ... TLT_34 P2  TLPH_80
│      └─ Xóa file gốc trong thư viện sau khi đã gắn vào phiên → tài liệu phiên còn hay mất — ghi nhận ... TLT_35 P2  [PENDING Q-HKG-145]
│
├─ UC-02  Sửa tài liệu (popup «Sửa tài liệu») ............................ 17
│  ├─ [CL]  Popup Sửa tài liệu (14) ....................................... 6
│  │   ├─ Nút hàng tài liệu (Observed: Đổi tên · Xem file · Thêm hành động) → mở popup «Sửa tài liệu» (ghi đường mở thật): Tên, xóa / tải / sửa file, toggle «Tài liệu không công khai», Hạn truy cập dd/mm/yyyy, Truy cập, Lưu, Hủy → thêm thanh_vien vào Truy cập → Lưu → «Lưu tài liệu thành công» ... TLT_36 P1  ★happy · TLPH_85–87
│  │   ├─ Truy cập mặc định kế thừa từ chủ đề ............................. TLT_37 P2  TLPH_87
│  │   ├─ Sửa rồi Hủy → không đổi gì ...................................... TLT_38 P2  TLPH_89
│  │   ├─ Bấm ra ngoài popup / Esc — ghi nhận ............................. TLT_39 P3  TLPH_90 · [PENDING Q-HKG-68]
│  │   ├─ Tên tài liệu để trống → không lưu được (dấu *) .................. TLT_40 P2  Note TL 09-08-2024 · mục 2.1
│  │   └─ Tên tài liệu dài [MAX_LEN] / [MAX_LEN]+1 ........................ TLT_41 P2  [BVA]  ⚠0 · [PENDING Q-HKG-131]
│  ├─ [DT]  Không công khai × truy cập .................................... 4
│  │   ├─ Bật «Tài liệu không công khai», truy cập = thanh_vien → chỉ thanh_vien thấy; ho_tro (thành phần phiên) không thấy ... TLT_42 P1  TLPH_91
│  │   ├─ Tắt → mọi thành phần phiên thấy ................................. TLT_43 P1  TLPH_92
│  │   ├─ Thêm nguoi_uy_quyen (không có quyền chủ đề) vào truy cập tài liệu → người đó thấy tài liệu ... TLT_44 P2  Note meeting 02/08/2024
│  │   └─ Người duyệt chung với tài liệu không công khai: chỉ xem trước khi duyệt, không tải — ghi nhận sau khi duyệt ... TLT_45 P2  TLPH_2 · [PENDING Q-HKG-143]
│  └─ [BVA]  Hạn truy cập (5) ............................................. 7
│      ├─ Không chọn hạn → tài liệu xem được không giới hạn ............... TLT_46 P1  ★happy · TLPH_96 · Note meeting 02/08/2024
│      ├─ Chọn hạn = ngày mai (tính lúc chạy) → lưu, hiển thị dd/mm/yyyy ... TLT_47 P1  TLPH_93–94 · R-61
│      ├─ Ngày hôm qua bị vô hiệu trên lịch ............................... TLT_48 P1  TLPH_93
│      ├─ Chọn hạn = hôm nay — ghi nhận chọn được không ................... TLT_49 P1  TLPH_93 «từ ngày hiện tại» · [PENDING Q-HKG-133]
│      ├─ Phiên họp sau 7 ngày, chọn hạn = ngày mai (trước ngày họp) → TLPH_95 «chỉ > ngày phiên» chặn — ghi nhận ... TLT_50 P1  TLPH_95 · mâu thuẫn TLPH_93 · [PENDING Q-HKG-133]
│      ├─ Gõ tay «31/02/2027», «abc» → không nhận / báo lỗi ............... TLT_51 P2  [EP]  mục 5
│      └─ Tài liệu đã hết hạn → thanh_vien không xem được; người có quyền sửa hạn vẫn thấy ở màn Quản trị ... TLT_52 P2  TLPH_95 · Note demo QTTL 11.10.2024 · [PENDING Q-HKG-133]
│
├─ UC-03  Nhóm tài liệu .................................................. 14
│  ├─ [CL]  Popup «Nhóm tài liệu» (14) .................................... 5
│  │   ├─ Thêm nhóm tài liệu → popup «Nhóm tài liệu» (Tên nhóm tài liệu *, Danh sách tài liệu + Thêm tài liệu, Hạn truy cập, công tắc «Nhóm tài liệu không công khai», Cá nhân/ Đơn vị/ Nhóm truy cập, «Đồng bộ từ chủ đề», Lưu · Hủy) → tên `QA-AUTOTEST <MÃ> <RUN_ID> Nhóm1` + 2 file (pdf, docx) → Lưu → «Lưu nhóm tài liệu thành công», nhóm hiện trong chủ đề ... TLT_53 P1  ★happy · TLPH_103–107 · [Observed KS 2026-10-08]
│  │   ├─ Hủy → không tạo nhóm; spec toast «Lưu nhóm tài liệu không thành công» — ghi nhận chữ ... TLT_54 P3  TLPH_108 · [PENDING Q-HKG-144]
│  │   ├─ Hộp chọn file của nhóm chỉ hiện doc, docx, xls, xlsx, pdf (ảnh bị ẩn) — khác tài liệu đơn — ghi nhận ... TLT_55 P1  TLPH_105 · [PENDING Q-HKG-129]
│  │   ├─ Nhóm không có file nào → Lưu — ghi nhận ......................... TLT_56 P2  [PENDING Q-HKG-144]
│  │   └─ Xóa 1 trong 2 file của nhóm → còn file kia sau Lưu .............. TLT_57 P2  TLPH_104
│  ├─ [BVA]  Tên nhóm (2.1) ............................................... 7
│  │   ├─ Tên nhóm trống → «Không thể để trống!» .......................... TLT_58 P1  [CL]  TLPH_113
│  │   ├─ Tên nhóm toàn khoảng trắng → «Không thể để trống!» .............. TLT_59 P2  [CL]  TLPH_115
│  │   ├─ Tên «  Nhóm trim  » → lưu đã cắt ................................ TLT_60 P3  [CL]  TLPH_114
│  │   ├─ Tên nhóm 256 ký tự → lưu được ................................... TLT_61 P1  TLPH_116 «không vượt quá 256 ký tự» (bước test ghi 265)
│  │   ├─ Tên nhóm 257 ký tự → «Tên nhóm tài liệu không vượt quá 256 ký tự!» ... TLT_62 P1  TLPH_116
│  │   ├─ Tên `<img src=x onerror="document.title='XSS'">` → không thực thi ... TLT_63 P2  [EG]  R-19 · [PENDING Q-HKG-135] · [security]
│  │   └─ Hai nhóm trùng tên trong một chủ đề — ghi nhận .................. TLT_64 P3  [EG]  [PENDING Q-HKG-144]
│  └─ [DT]  Nhóm: không công khai × hạn × truy cập ........................ 2
│      ├─ Bật không công khai, truy cập = thanh_vien → chỉ thanh_vien thấy nhóm; truy cập kế thừa chủ đề, thêm được người ... TLT_65 P2  TLPH_117–120 · TLPH_125–128
│      └─ Hạn = ngày mai → lưu; không hạn → không giới hạn ................ TLT_66 P2  TLPH_121–124 · R-61
│
├─ UC-04  Xem · tải · đổi tên · xóa tài liệu ............................. 18
│  ├─ [CL]  Xem tài liệu (dialog) ......................................... 7
│  │   ├─ Xem chi tiết PDF → dialog toàn màn, có < >, Tải về, Toàn màn hình ... TLT_67 P1  ★happy · TLPH_129–133
│  │   ├─ Xem `.docx`, `.xlsx` → hiển thị đúng ............................ TLT_68 P2  TLPH_133
│  │   ├─ Xem ảnh `.jpg`: xoay 90°, phóng to / thu nhỏ, đặt lại; xem `.mp4` / `.mp3`: tua được ... TLT_69 P3  TLPH_148–153
│  │   ├─ Xem `.pptx` / `.ppt` — ghi nhận ................................. TLT_70 P2  TLPH_134 · [lỗi khách #4256]
│  │   ├─ < > đi vòng đầu ↔ cuối; chủ đề có 1 tài liệu thì không có < > ... TLT_71 P3  TLPH_141–143
│  │   ├─ Tải lên và xem file Word 45–50MB — ghi nhận thời gian mở, không chấm ngưỡng ... TLT_72 P3  TLPH_154 · [lỗi khách #4310] · K-01
│  │   └─ Xem SVG có `<script>` (security/) → script không chạy (title không đổi) ... TLT_73 P1  mục 10 bảo mật upload · R-19 · [security]
│  ├─ [CL]  Tải xuống ..................................................... 3
│  │   ├─ Tải tài liệu → tên + đuôi đúng, nội dung khớp (so hash) ......... TLT_74 P1  ★happy · TLPH_155
│  │   ├─ Tên file `<script>alert(1)</script>.pdf` → tải về giữ tên + đuôi gốc, không thực thi ... TLT_75 P2  TLPH_156 · [security]
│  │   └─ Tải nhóm → file `.zip` mang tên nhóm, đủ file, tên file bên trong đúng ... TLT_76 P1  TLPH_157 · Note TL 09-08-2024 (lỗi sai tên trong zip)
│  ├─ [CL]  Đổi tên tài liệu (2.1) ........................................ 7
│  │   ├─ Sửa tên → tích V → tên mới, giữ đuôi ............................ TLT_77 P1  ★happy · TLPH_158
│  │   ├─ Sửa tên → X → về tên cũ ......................................... TLT_78 P2  TLPH_159
│  │   ├─ Tên trống hoặc toàn khoảng trắng → không cho lưu ................ TLT_79 P2  TLPH_160–161
│  │   ├─ Trùng tên cùng đuôi → popup «Cập nhật tên tệp» đề xuất `…_(1)` → Xác nhận → tên thêm (1) ... TLT_80 P1  TLPH_164
│  │   ├─ Popup trùng tên → Hủy / X → về tên cũ ........................... TLT_81 P2  TLPH_165
│  │   ├─ Trùng tên khác đuôi → cho phép .................................. TLT_82 P3  TLPH_163
│  │   └─ Tên chứa `<script>` → lưu và hiển thị dạng text ................. TLT_83 P2  TLPH_170 · [security]
│  └─ [CL]  Xóa tài liệu .................................................. 1
│      └─ Xóa tài liệu → xác nhận → mất khỏi lưới; Lưu → mở lại không còn ... TLT_84 P1  TLPH_82 · README §4.2
│
├─ UC-05  Quyền theo vai trò & an toàn thông tin ......................... 18
│  ├─ [AUTHZ]  Vai trò × tài liệu (TLPH_1–7) .............................. 9
│  │   ├─ chu_tri xem / tải tài liệu Đã duyệt ............................. TLT_85 P1  TLPH_1
│  │   ├─ thu_ky xem / tải tài liệu Đã duyệt .............................. TLT_86 P1  TLPH_1
│  │   ├─ nguoi_duyet_tl (duyệt chung) xem, duyệt / từ chối tài liệu Chờ duyệt, không có nút tải ... TLT_87 P1  TLPH_2 · [PENDING Q-HKG-49]
│  │   ├─ nguoi_duyet_tl là người duyệt CĐ1 → không duyệt được tài liệu CĐ2 ... TLT_88 P1  TLPH_3
│  │   ├─ thanh_vien (người chuẩn bị) thêm / sửa / xóa tài liệu chưa duyệt của mình; tài liệu của người khác không có nút sửa / xóa ... TLT_89 P1  TLPH_4 · Note demo QTTL 04.10.2024
│  │   ├─ Người chuẩn bị cho đơn vị (thành viên Phòng Công nghệ thông tin) thấy tài liệu chưa duyệt của đơn vị — ghi nhận ... TLT_90 P2  TLPH_5 · [PENDING Q-HKG-01]
│  │   ├─ thanh_vien (không chuẩn bị) chỉ xem / tải tài liệu Đã duyệt được gán, không thấy Chờ duyệt ... TLT_91 P1  TLPH_6
│  │   ├─ ho_tro và khách mời — ghi nhận quyền thật (khách mời chưa có tài khoản) ... TLT_92 P2  HKG_SM_64 · [PENDING Q-HKG-01]
│  │   └─ nguoi_uy_quyen (không thuộc phiên) → không thấy tài liệu phiên ... TLT_93 P0  mục 19 · R-59
│  ├─ [EG]  ATTT (19) — chỉ chạy khi gọi tên lane security ................ 6
│  │   ├─ IDOR: thanh_vien gọi API tải tài liệu của phiên khác (id lấy bằng admin_A) → 4xx, kỳ vọng 403, KHÔNG 2xx ... TLT_94 P0  R-60 · [security]
│  │   ├─ Chưa đăng nhập mở URL file trực tiếp → không tải được ........... TLT_95 P0  mục 10 · [security]
│  │   ├─ thanh_vien gọi API (cURL) thêm / xóa tài liệu ở chủ đề không được giao → 4xx, kỳ vọng 403, KHÔNG 2xx; lỡ 2xx thì dọn bản ghi ... TLT_96 P0  R-60 · [security]
│  │   ├─ thanh_vien gọi API tải tài liệu «không công khai» không được gán → 4xx, KHÔNG 2xx ... TLT_97 P1  R-60 · [security]
│  │   ├─ Tên file `../../etc/passwd.pdf` → server làm sạch tên, không thoát thư mục ... TLT_98 P1  security/ · [security]
│  │   └─ File thử EICAR đổi đuôi `.pdf` → bị chặn — ghi nhận nếu không quét ... TLT_99 P2  [PENDING Q-HKG-132] · [security]
│  └─ [EG]  Lưu phiên & đồng thời ......................................... 3
│      ├─ Gửi Duyệt phiên có 2 chủ đề, 3 tài liệu → mở lại đủ ............. TLT_100 P2  TLPH_271–275 (Lưu nháp / Gửi duyệt)
│      ├─ Bấm Lưu 2 lần nhanh → không nhân đôi chủ đề / tài liệu .......... TLT_101 P2  mục 13.1
│      └─ Hai admin cùng sửa tab Tài liệu của một phiên — ghi nhận ghi đè ... TLT_102 P3  [PENDING Q-HKG-81]
│
├─ UC-06  Bổ sung sau review Jordan W4 ................................... 5
│  └─ [CL]  TC phát sinh sau review (R-64 — nối cuối) ..................... 5
│      ├─ Tải PDF vào phiên Công bố → Lưu → mở lại còn file, GET cấu hình có file, SHA-256 khớp (case gốc «file mất sau Lưu» ở phiên Công bố) ... TLT_103 P0  TLPH_75–76 · R-55 · [Observed KS 2026-10-08]: file mất sau Lưu ở phiên Công bố · [Jordan W4 #20]
│      ├─ Hạn truy cập gõ tay «abc» → không nhận .......................... TLT_104 P2  [EP]  mục 5 · R-51 · tách từ HKG_TLT_51 · [Jordan W4 #22]
│      ├─ Đổi tên tại lưới thành 3 dấu cách → không cho lưu ............... TLT_105 P2  TLPH_161 · tách từ HKG_TLT_79 · [Jordan W4 #23]
│      ├─ Đổi tên tại lưới → Lưu phiên → mở lại vẫn tên mới ............... TLT_106 P1  TLPH_158 · [Jordan W4 #37]
│      └─ Popup «Sửa tài liệu»: tên toàn khoảng trắng → không lưu được (như để trống) ... TLT_107 P2  mục 2.1 · Note TL 09-08-2024 · [Jordan W4 TC phát sinh]
│
└─ [ET]  Charter ET-W4-TLT · kéo thả file từ hệ điều hành, upload khi đang đổi chủ đề, đổi Hạn truy cập sau Công bố, DevTools Network xem request upload · 30 phút
```

### 3.3 Ma trận phủ theo kỹ thuật

<!-- TECH_TLT -->
| UC | EP | BVA | DT | ST | EG | CL | AUTHZ | ET |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| UC-01 Thêm tài liệu (upload) | 17 | 7 | – | – | 4 | 7 | – | 1 (cả sheet) |
| UC-02 Sửa tài liệu (popup «Sửa tài liệu») | 1 | 7 | 4 | – | – | 5 | – | – |
| UC-03 Nhóm tài liệu | – | 2 | 2 | – | 2 | 8 | – | – |
| UC-04 Xem · tải · đổi tên · xóa tài liệu | – | – | – | – | – | 18 | – | – |
| UC-05 Quyền theo vai trò & an toàn thông tin | – | – | – | – | 9 | – | 9 | – |
| UC-06 Bổ sung sau review Jordan W4 | 1 | – | – | – | – | 4 | – | – |
<!-- /TECH -->

### 3.4 Bảng happy path

| UC | Đầu vào hợp lệ điển hình | Biến thể hợp lệ | Vai trò | Vòng đời phiên |
|---|---|---|---|---|
| UC-01 Upload | 1 PDF 1MB từ thiết bị TLC_98 | docx TLC_101 · xlsx / xls / doc TLC_102 · ảnh TLT_01 · mp4 TLT_02 · 3 file một lần TLT_15 · từ thư viện TLT_27 · tên có dấu TLT_25 | admin_A TLC_98 | Bản nháp TLC_98 |
| UC-02 Sửa tài liệu | thêm truy cập → Lưu TLT_31 | kế thừa TLT_32 · không công khai TLT_37 · hạn ngày mai TLT_42 · không hạn TLT_41 | admin_A | Bản nháp |
| UC-03 Nhóm | Nhóm1 + 2 file TLT_48 | 256 ký tự TLT_56 · không công khai / hạn TLT_60–TLT_61 | admin_A | Bản nháp |
| UC-04 Xem / tải / đổi tên / xóa | xem PDF TLT_62 · tải TLT_69 · đổi tên TLT_72 · xóa TLT_79 | docx / xlsx TLT_63 · ảnh / video TLT_64 · zip nhóm TLT_71 · trùng tên → `(1)` TLT_75 | admin_A · chu_tri TLT_80 · thanh_vien TLT_86 | Bản nháp · Công bố |
| UC-05 Quyền | chu_tri xem / tải TLT_80 | thu_ky TLT_81 · người duyệt TLT_82–TLT_83 · người chuẩn bị TLT_84 · thành viên TLT_86 | 7 alias (khách mời — chưa có tài khoản, Q-HKG-01) | Công bố |

### 3.5 Ma trận control

| Control | Mặc định | Hợp lệ điển hình | Biến thể hợp lệ | Không hợp lệ | Biên |
|---|---|---|---|---|---|
| Upload từ thiết bị (nhiều file) | lọc `accept` TLC_100 | 1 PDF TLC_98 | docx TLC_101 · xlsx / xls / doc TLC_102 · ảnh TLT_01 · mp4 TLT_02 · `.PDF` TLT_10 · 3 file TLT_15 · tên có dấu TLT_25 | html TLT_05 · exe TLT_06 · đổi đuôi TLT_07 · không đuôi TLT_08 · 2 đuôi TLT_09 · lô lẫn TLT_19 · 0 byte TLT_11 · PDF hỏng TLT_23 | ⚠0 [MAX_SIZE] ±1 TLT_12–TLT_14 · ⚠0 [MAX_FILES] ±1 TLT_16–TLT_17 · ⚠0 [MAX_TOTAL_SIZE] TLT_18 · tên 255 ký tự TLT_24 |
| Chọn từ thư viện cá nhân | – | 1 file TLT_27 | nhiều TLT_28 · tìm TLT_29 | không có TLT_29 | – |
| Tên tài liệu (popup Sửa / đổi tên) | tên file gốc | đổi tên TLT_72 | trùng khác đuôi TLT_77 · trùng cùng đuôi → `(1)` TLT_75 | trống TLT_35, TLT_74 · `<script>` TLT_78 | ⚠0 [MAX_LEN] TLT_36 |
| Toggle Tài liệu không công khai | ghi nhận TLT_31 | Bật + truy cập TLT_37 | Tắt TLT_38 · người ngoài quyền chủ đề TLT_39 | – | – |
| Hạn truy cập (date picker) | trống = vĩnh viễn TLT_41 | ngày mai TLT_42 | – | hôm qua TLT_43 · gõ sai TLT_46 · trước ngày họp TLT_45 | hôm nay TLT_44 · hết hạn TLT_47 |
| Tên nhóm | trống | `… Nhóm1` TLT_48 | trim TLT_55 | trống TLT_53 · khoảng trắng TLT_54 · HTML TLT_58 · trùng TLT_59 | 256 TLT_56 · 257 TLT_57 |
| Dialog xem tài liệu | – | PDF TLT_62 | docx / xlsx TLT_63 · ảnh / video TLT_64 | ppt TLT_65 · SVG có script TLT_68 | 1 tài liệu không có < > TLT_66 · 45–50MB TLT_67 |
| Nút Tải xuống | – | 1 tài liệu TLT_69 | zip nhóm TLT_71 | tên dạng JS TLT_70 | – |
| Nút Lưu (phiên) | – | Gửi Duyệt TLT_95 | – | bấm 2 lần TLT_96 | đồng thời TLT_97 |

---

## 4. Sheet «Quản trị phiên» — prefix `HKG_QTP_` — **106 TC**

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
SHEET: Quản trị phiên          prefix HKG_QTP          106 TC + 1 charter
│
├─ UC-01  Mở panel Quản trị & quyền truy cập ............................. 10
│  ├─ [AUTHZ]  Vai trò mở được panel (MHQT_1–3, QTTL_1–7) ................. 8
│  │   ├─ chu_tri mở panel Quản trị của phiên Công bố mình chủ trì → đủ 3 tab Tài liệu · Phiếu biểu quyết · Thành phần tham dự, header tiêu đề · ngày-giờ · trạng thái phiên ... QTP_01 P1  ★happy · MHQT_1 · MHQT_5 · case gốc HKG_DSP_74 (admin mở panel) — lá này chỉ kiểm vai trò chu_tri
│  │   ├─ thu_ky mở panel Quản trị của phiên mình làm thư ký → đủ 3 tab ... QTP_02 P1  MHQT_1
│  │   ├─ thanh_vien (Người tham gia) không có nút Quản trị; mở thẳng URL ?administrationMeetingId=<phiên mình được mời> → bị chặn, không thấy danh sách tài liệu / thành phần ... QTP_03 P0  MHQT_2 · khác HKG_VDP_40 (chỉ kiểm nút Bắt đầu)
│  │   ├─ ho_tro (Người hỗ trợ) không mở được panel Quản trị (nút và URL) ... QTP_04 P1  MHQT_2
│  │   ├─ Khách mời không mở được panel Quản trị .......................... QTP_05 P2  MHQT_2 · [PENDING Q-HKG-01] chưa có tài khoản khách mời
│  │   ├─ nguoi_duyet_tl được gán duyệt tài liệu của phiên: vào tab Tài liệu bằng đường nào (thông báo / danh sách phiên) và thấy những gì — ghi nhận ... QTP_06 P1  QTTL_2 · Note demo 04.10.2024 · [PENDING Q-HKG-146] · [PENDING Q-HKG-49] · [Observed IMPACT 2026-10-06: không thấy phiên]
│  │   ├─ thanh_vien được gán Người chuẩn bị tài liệu: vào tab Tài liệu, thấy tất cả tài liệu của phiên — ghi nhận đường vào ... QTP_07 P1  QTTL_1 · Note demo 04.10.2024 · [PENDING Q-HKG-146]
│  │   └─ quan_ly (QL lịch «Phòng Công nghệ thông tin») khi đơn vị được gán chuẩn bị tài liệu → có quyền như người chuẩn bị tài liệu ... QTP_08 P2  QTTL_1 · D-26 · [PENDING Q-HKG-146]
│  └─ [DT]  Trạng thái phiên × panel ...................................... 2
│      ├─ Phiên Bản nháp / Chờ duyệt: panel Quản trị mở được không, tab Tài liệu và Thành phần thao tác được không — ghi nhận ... QTP_09 P2  MHQT_1 tiền điều kiện «phiên đã công bố» · [PENDING Q-HKG-147] · khác HKG_VDP_42 (chỉ kiểm nút Bắt đầu)
│      └─ Phiên Đã hủy / Hoàn thành: còn Duyệt / Từ chối tài liệu và đổi trạng thái thành phần không — ghi nhận ... QTP_10 P2  [PENDING Q-HKG-147] · [PENDING Q-HKG-115]
│
├─ UC-02  Tab Tài liệu — giao diện & lưới ................................ 7
│  └─ [CL]  Giao diện chung, bộ đếm, lưới (mục 1, 15) ..................... 7
│      ├─ Phiên có 3 tài liệu (TL1 Đã duyệt · TL2 Bị từ chối · TL3 Chờ duyệt): bộ đếm «Tổng 3 | Đã duyệt 1 | Từ chối 1 | Chờ duyệt 1», số dòng khớp, nhãn trạng thái đúng từng dòng ... QTP_11 P1  ★happy · QTPH R28 · R126–129
│      ├─ Mặc định tab Tài liệu: header tên phiên + «dd/mm/yyyy hh:mm - hh:mm» + badge trạng thái + nút Bắt đầu phiên họp, «Lọc theo thành phần chuẩn bị», bộ đếm Tổng · Đã duyệt · Từ chối · Chờ duyệt, nút Duyệt · Từ chối, cột Tiêu đề · Thành phần chuẩn bị · Hạn truy cập · Trạng thái · Hành động, cây Phiên › Chủ đề / Nội dung ... QTP_12 P2  QTPH R28 · [Observed KS 2026-10-08] · [Spec UI cũ]
│      ├─ Phiên chưa có tài liệu nào → Tổng 0, không có dòng ma, không lỗi ... QTP_13 P1  QTPH R131 (Fail ở report) · L-01 ADO #7981 «Tổng 0 dòng ma»
│      ├─ Tài liệu nằm đúng nhánh Nội dung › Chủ đề › Nhóm tài liệu (phiên 2 nội dung ND1 QA · ND2 QA) ... QTP_14 P2  QTPH R115 · R131 · [Spec UI cũ] · [PENDING Q-HKG-148 — phần Nhóm] · [Observed KS 2026-10-08]: cây có cấp Chủ đề
│      ├─ Hover dòng đổi màu nền; tooltip đúng tên cho từng icon Duyệt · Từ chối · Xem · Xem lý do từ chối · Tải xuống · Xóa · Chỉnh sửa ... QTP_15 P3  QTPH R29 · checklist 15.1
│      ├─ Tổng thể giao diện tab Tài liệu (bố cục, font, chính tả); zoom 80% / 200% không vỡ ... QTP_16 P3  QTPH R27 · mục 1
│      └─ Phiên 30 tài liệu → cuộn trong lưới, không phân trang, thao tác Duyệt vẫn được — ghi nhận thời gian tải (30 là mẫu, không phải ngưỡng) ... QTP_17 P3  [EG]  QTPH R257 (Fail, lỗi khách #4679) · Note Tài liệu 09-08-2024 «bỏ phân trang»
│
├─ UC-03  Tab Tài liệu — tìm kiếm & lọc .................................. 14
│  ├─ [CL]  Ô tìm theo tiêu đề (mục 2.6) .................................. 7
│  │   ├─ Tìm «TL1 QA» + Enter → chỉ dòng TL1 QA .......................... QTP_18 P1  ★happy · QTPH R111
│  │   ├─ Tìm tên nội dung «ND1 QA» → hiện nội dung kèm toàn bộ tài liệu của nội dung (có nhóm tài liệu thì kèm tài liệu trong nhóm) ... QTP_19 P2  QTPH R113 · R115 · [Spec UI cũ] · [PENDING Q-HKG-148]
│  │   ├─ Tìm «không-tồn-tại-QA» → «Không có giá trị hợp lệ», không lỗi ... QTP_20 P2  QTPH R112 · [chữ: PENDING Q-HKG-107]
│  │   ├─ Tìm «tl1 qa» (chữ thường) → ra TL1 QA; «TL1 QA» không dấu với tên có dấu — ghi nhận ... QTP_21 P3  [EP]  QTPH R34 · [PENDING Q-HKG-76]
│  │   ├─ Từ khóa «%», «T_1» («_» không thành ký tự đại diện), «</table>» → không lỗi, không trả về toàn bộ danh sách, chữ hiện dạng text (emoji → QTP_101) ... QTP_22 P2  [EG]  QTPH R33 · R35 · [PENDING Q-HKG-85] · [Jordan W4 #51, #118]
│  │   ├─ Từ khóa 500 ký tự → không lỗi — ghi nhận cắt / báo lỗi (⚠0, 500 không phải ngưỡng) ... QTP_23 P3  [BVA]  [PENDING Q-HKG-77]
│  │   └─ F5 sau khi tìm → giữ từ khóa và kết quả ......................... QTP_24 P3  QTPH R116 · [PENDING Q-HKG-55]
│  ├─ [CL]  Ô lọc Thành phần chuẩn bị (mục 4.2 chọn nhiều) ................ 3
│  │   ├─ Mặc định «Chọn tất cả»; danh sách = người chuẩn bị tài liệu + người đã thêm tài liệu (chủ trì, thư ký, người quản trị, người tạo) ... QTP_25 P2  QTPH R39–40 · [PENDING Q-HKG-166]
│  │   ├─ Chọn thanh_vien → chỉ tài liệu thanh_vien tải; chọn thêm chu_tri → hợp tài liệu của hai người ... QTP_26 P1  QTPH R120–121
│  │   └─ Danh sách > 10 người → hiện tối đa 10, cuộn trong danh sách (cần ≥ 11 người chuẩn bị — chỉ có 8 alias → BLOCKED nếu thiếu, không bịa) ... QTP_27 P3  [BVA]  QTPH R40 · K-02 · [PENDING Q-HKG-01]
│  └─ [DT]  Bộ đếm làm bộ lọc trạng thái × tìm × người chuẩn bị ........... 4
│      ├─ Bấm «Chờ duyệt» → chỉ tài liệu Chờ duyệt, số dòng = số đếm, nút được tô nền; bấm «Tổng» → về đủ ... QTP_28 P1  QTPH R126 · R129 · Note demo 04.10.2024 «click bộ đếm để lọc»
│      ├─ Bấm lần lượt «Đã duyệt» rồi «Từ chối» → mỗi lần đúng tập tài liệu và đúng số đếm ... QTP_29 P2  QTPH R127–128
│      ├─ Bấm bộ đếm đang là 0 (vd Từ chối 0) → «Không có tài liệu» ....... QTP_30 P3  QTPH R130
│      └─ «Chờ duyệt» + từ khóa «TL» + người chuẩn bị thanh_vien → giao cả 3 điều kiện; F5 → giữ nguyên lọc ... QTP_31 P2  QTPH R132–133 · [PENDING Q-HKG-55]
│
├─ UC-04  Duyệt tài liệu đơn lẻ .......................................... 12
│  ├─ [ST]  Chờ duyệt ──Duyệt──► Đã duyệt ................................. 8
│  │   ├─ End-to-end: thanh_vien (Người chuẩn bị tài liệu) tải «TL1 QA.pdf» → Chờ duyệt, Chờ duyệt +1; chu_tri mở panel → Duyệt (tích xanh) → «Đã duyệt», Đã duyệt +1, Chờ duyệt −1 ... QTP_32 P0  ★happy · QTPH R210 · README §4.2 · L-01 ADO #7981 (Duyệt không có tác dụng — Failed thì gắn L-01, không log mới)
│  │   ├─ Trước khi duyệt ho_tro không thấy TL1 QA ở màn chờ «Tài liệu phiên họp»; sau khi chu_tri Duyệt thì thấy ... QTP_33 P1  README §4.2 · ranh giới sheet 16 (chỉ kiểm có/không thấy)
│  │   ├─ admin_A (người quản trị phiên) Duyệt tài liệu Chờ duyệt → Đã duyệt ... QTP_34 P1  QTTL_5
│  │   ├─ thu_ky Duyệt tài liệu Chờ duyệt → Đã duyệt ...................... QTP_35 P2  QTTL_6 (hàng Thư kí)
│  │   ├─ nguoi_duyet_tl được gán duyệt Chủ đề / Nội dung ND1 Duyệt tài liệu thuộc ND1 → Đã duyệt ... QTP_36 P1  QTTL_2 · QTTL_4 · [PENDING Q-HKG-49] · [PENDING Q-HKG-146]
│  │   ├─ chu_tri tự tải «TL2 QA.docx» ở panel → vào thẳng «Đã duyệt», không qua Chờ duyệt ... QTP_37 P1  QTTL_5–6 · README §4.2 · Phân tích nghiệp vụ «chủ trì/thư ký thêm mặc định duyệt»
│  │   ├─ Duyệt rồi đóng panel mở lại / F5 → vẫn «Đã duyệt», bộ đếm không đổi ... QTP_38 P2  QTPH R222–223 (tương tự)
│  │   └─ Bấm Duyệt 2 lần thật nhanh → duyệt 1 lần, Đã duyệt chỉ +1, không lỗi ... QTP_39 P2  [EG]  mục 13.1
│  ├─ [ST]  Chuyển trạng thái chưa rõ ..................................... 3
│  │   ├─ Tài liệu «Bị từ chối» → có nút Duyệt không, Duyệt được thì thành «Đã duyệt» và lý do cũ còn không — ghi nhận ... QTP_40 P1  [PENDING Q-HKG-143]
│  │   ├─ Tài liệu «Đã duyệt» → còn Từ chối / Hủy duyệt không — ghi nhận ... QTP_41 P1  Phân tích nghiệp vụ «Duyệt/Hủy duyệt» · [PENDING Q-HKG-143]
│  │   └─ Có tài liệu Chờ duyệt mới → người duyệt nhận thông báo «Bạn có tài liệu mới cần duyệt!»; người chuẩn bị nhận kết quả duyệt — ghi nhận kênh ... QTP_42 P2  Note demo 04.10.2024 · [PENDING Q-HKG-134]
│  └─ [AUTHZ]  Người không có quyền duyệt ................................. 1
│      └─ thanh_vien (Người chuẩn bị tài liệu) không có nút Duyệt / Từ chối trên tài liệu, kể cả tài liệu mình tải ... QTP_43 P1  QTTL_1
│
├─ UC-05  Từ chối tài liệu & popup lý do ................................. 11
│  ├─ [ST]  Chờ duyệt ──Từ chối + lý do──► Bị từ chối ..................... 3
│  │   ├─ chu_tri Từ chối (tích đỏ) TL1 QA, lý do «QA-AUTOTEST <MÃ> <RUN_ID> thiếu chữ ký» → «Bị từ chối», Từ chối +1, Chờ duyệt −1; bấm «?» xem đúng lý do ... QTP_44 P0  ★happy · QTPH R216 · R98
│  │   ├─ thanh_vien (người tải) thấy TL1 QA «Bị từ chối» và xem được lý do ... QTP_45 P1  Note demo 11.10.2024 (callout Xem lý do từ chối) · README §4.2
│  │   └─ Nhập lý do rồi bấm Đóng → tài liệu giữ «Chờ duyệt» .............. QTP_46 P2  QTPH R222
│  └─ [CL]  Ô lý do từ chối (mục 2.10, 14) ................................ 8
│      ├─ Mặc định popup: ô lý do trống, có dấu *, nút Từ chối · Đóng · X ... QTP_47 P2  QTPH R97 · R99
│      ├─ Lý do để trống → «Lý do từ chối không được để trống», không đổi trạng thái ... QTP_48 P1  [EP]  QTPH R99–100 · [chữ: PENDING Q-HKG-107]
│      ├─ Lý do toàn khoảng trắng → cùng lỗi, không đổi trạng thái ........ QTP_49 P2  [EP]  QTPH R100
│      ├─ Lý do «Khánh QC 1234323232 $%$#^&$%» → lưu và hiện đúng ......... QTP_50 P3  QTPH R101–103
│      ├─ Lý do «  thiếu chữ ký  » → lưu đã cắt khoảng trắng đầu/cuối ..... QTP_51 P3  QTPH R106
│      ├─ Lý do 5.000 ký tự → ghi nhận lưu đủ / cắt / báo lỗi (⚠0, spec «không giới hạn», 5.000 không phải ngưỡng) ... QTP_52 P2  [BVA]  QTPH R104 · [PENDING Q-HKG-117]
│      ├─ Gõ Telex «Thieeus chuwx kys» → «Thiếu chữ ký», không mất/nhân đôi ký tự ... QTP_53 P3  R-47 · mục 2.10
│      └─ Nhập dở rồi Esc / bấm ngoài popup → ghi nhận đóng hay giữ, trạng thái không đổi ... QTP_54 P3  [PENDING Q-HKG-68]
│
├─ UC-06  Duyệt / Từ chối hàng loạt ...................................... 9
│  ├─ [CL]  Checkbox lưới + nút trên thanh công cụ (mục 6.3, 13) .......... 6
│  │   ├─ Tick TL1 QA, TL2 QA (Chờ duyệt) → Duyệt trên thanh công cụ → cả hai «Đã duyệt», Đã duyệt +2, Chờ duyệt −2 ... QTP_55 P1  ★happy · [Observed IMPACT 2026-10-06: nút Duyệt · Từ chối] · L-01 ADO #7981 · [Spec UI cũ: spec duyệt theo nhóm/chủ đề/nội dung/phiên R211–214]
│  │   ├─ Tick 2 tài liệu → Từ chối, nhập 1 lý do → cả hai «Bị từ chối», cùng lý do ... QTP_56 P1  QTPH R218–221
│  │   ├─ Không tick dòng nào → nút Duyệt / Từ chối khóa hoặc báo chọn tài liệu — ghi nhận ... QTP_57 P2  mục 13 · [PENDING Q-HKG-149]
│  │   ├─ Lọc «Chờ duyệt» rồi tick ô chọn tất cả ở header → chỉ chọn các dòng đang hiển thị ... QTP_58 P2  mục 6.3
│  │   ├─ Tick lẫn 1 Đã duyệt + 1 Chờ duyệt → Duyệt: Đã duyệt giữ nguyên, Chờ duyệt → Đã duyệt; hoặc bị chặn — ghi nhận ... QTP_59 P2  [PENDING Q-HKG-143]
│  │   └─ Tick 2 tài liệu → Từ chối → Đóng popup lý do → không tài liệu nào đổi ... QTP_60 P2  QTPH R222
│  └─ [ST]  Duyệt theo phạm vi (spec UI cũ) ............................... 3
│      ├─ Duyệt cả nội dung ND1 QA (2 tài liệu) → chỉ tài liệu ND1 «Đã duyệt», tài liệu ND2 QA giữ Chờ duyệt ... QTP_61 P2  QTPH R213 · QTTL_4 · [Spec UI cũ]
│      ├─ Duyệt / Từ chối tất cả tài liệu của phiên — có nút không, có thì mọi tài liệu đổi trạng thái — ghi nhận ... QTP_62 P2  QTPH R214 · R221 · QTTL_3 · Note demo 04.10.2024 «thêm» ↔ Note demo 11.10.2024 «chưa có» · [PENDING Q-HKG-149]
│      └─ nguoi_duyet_tl chỉ được gán ND1 tick tài liệu cả ND1 và ND2 → Duyệt: chỉ ND1 đổi, ND2 bị chặn ... QTP_63 P2  [AUTHZ]  QTTL_4 · [PENDING Q-HKG-49] · [PENDING Q-HKG-146]
│
├─ UC-07  Hiển thị tài liệu theo vai trò × trạng thái .................... 8
│  ├─ [DT]  Vai trò × trạng thái tài liệu (README §4.2) ................... 6
│  │   ├─ Tài liệu Chờ duyệt: người tải và chu_tri thấy; ho_tro (không phải người chuẩn bị) không thấy ở màn chờ ... QTP_64 P1  README §4.2
│  │   ├─ Tài liệu Bị từ chối: thành phần khác (ho_tro) có thấy không — ghi nhận ... QTP_65 P1  README §4.2 · [PENDING Q-HKG-150]
│  │   ├─ Tài liệu Đã duyệt với «Cá nhân/Đơn vị truy cập» chỉ chọn thanh_vien → thanh_vien thấy, ho_tro không thấy ... QTP_66 P1  QTPH R68–71 · Note Tài liệu 09-08-2024 · ranh giới sheet 10 (cấu hình truy cập chỉ dùng làm tiền đề)
│  │   ├─ Tài liệu có Hạn truy cập đã qua: người có quyền sửa vẫn thấy ở panel, thành phần khác không thấy — ghi nhận (đặt được ngày quá khứ không cũng ghi) ... QTP_67 P2  Note demo 11.10.2024 · [PENDING Q-HKG-133]
│  │   ├─ Trạng thái «Bản nháp» / «Thu hồi» (README §4.2) có xuất hiện ở panel không — bộ đếm chỉ có 3 trạng thái — ghi nhận ... QTP_68 P2  README §4.2 ↔ QTPH R28 · [PENDING Q-HKG-151]
│  │   └─ Toggle «Chuẩn bị tài liệu sau khi công bố» Tắt → sau Công bố người chuẩn bị không thêm được tài liệu ở panel; Bật → thêm được ... QTP_69 P2  README §4.1 · [PENDING Q-HKG-90] · case gốc lưu toggle ở wave 2 (Toggle 8.1)
│  └─ [AUTHZ]  Sửa / xóa theo chủ sở hữu .................................. 2
│      ├─ thanh_vien (người chuẩn bị) không có icon Sửa / Xóa trên tài liệu do chu_tri tải ... QTP_70 P1  QTTL_1
│      └─ thanh_vien xóa được tài liệu mình tải khi Chờ duyệt và khi Bị từ chối; khi Đã duyệt — ghi nhận ... QTP_71 P1  QTTL_1 · README §4.2 «xóa được khi chưa gửi / thu hồi / bị từ chối» · [PENDING Q-HKG-143]
│
├─ UC-08  Thao tác khác trên tài liệu ở panel (smoke — kiểm trường ở sheet 10, xem chi tiết ở sheet 16) ... 4
│  └─ [CL]  Thêm · sửa · xóa · xem · tải .................................. 4
│      ├─ Thêm tài liệu từ panel (Tải lên từ thiết bị «TL3 QA.pdf») → có dòng mới, trạng thái theo vai trò người tải ... QTP_72 P1  QTPH R135 · validate tải lên: sheet 10 · [PENDING Q-HKG-155]
│      ├─ Sửa tên tài liệu ở panel thành «TL1 QA sửa» → Lưu → tên mới ở lưới, trạng thái duyệt — ghi nhận giữ hay về Chờ duyệt ... QTP_73 P2  QTPH R170 · [PENDING Q-HKG-143] · validate trường Tên: sheet 10
│      ├─ Xóa tài liệu → popup «Bạn có chắc chắc muốn xóa: TL1 QA.pdf» → Xóa → mất dòng, Tổng −1 ... QTP_74 P1  QTPH R203
│      └─ Xem (preview) và Tải xuống TL1 QA từ panel → đúng file, đúng tên ... QTP_75 P2  QTPH R225 · R254 · chi tiết trình xem: sheet 16
│
├─ UC-09  Tab Thành phần tham dự ......................................... 16
│  ├─ [CL]  Giao diện, bộ đếm, tìm, lọc vai trò ........................... 7
│  │   ├─ Phiên chuẩn (chu_tri, thu_ky, thanh_vien, ho_tro) vừa Công bố → «Tổng 4 · Tham gia 0 · Vắng mặt 0 · Chưa phản hồi 4», đủ 4 dòng ... QTP_76 P1  ★happy · MHQT_37 · [Observed IMPACT 2026-10-06: Tổng không tính nguoi_duyet_tl] · [PENDING Q-HKG-118 khi mời đơn vị]
│  │   ├─ Mặc định tab: ô Tìm theo tên, lọc vai trò, bộ đếm Tổng / Tham gia / Vắng mặt / Chưa phản hồi, bảng thành phần; màu Tổng xanh dương · Tham gia xanh lá · Vắng đỏ · Chưa phản hồi đen ... QTP_77 P3  MHQT_5 · MHQT_36 · [Spec UI cũ]
│  │   ├─ Bấm «Chưa phản hồi» → chỉ dòng Chưa phản hồi; bấm lại → bỏ lọc ... QTP_78 P2  MHQT_40 · MHQT_42
│  │   ├─ Tìm «thanh» → chỉ dòng thanh_vien; tìm tên đơn vị «Phòng Công nghệ» → dòng đơn vị ... QTP_79 P2  MHQT_15 · MHQT_18
│  │   ├─ Lọc vai trò chọn Thư ký + Người hỗ trợ → thu_ky và ho_tro; bấm X → về đủ ... QTP_80 P2  MHQT_33–35 (MHQT_24–32 chép từ textbox, bỏ)
│  │   ├─ Phiên có ND1 không bật đồng bộ thành phần → thành phần riêng ND1 không hiện ở danh sách phiên; ND2 bật đồng bộ → hiện thêm — ghi nhận ... QTP_81 P2  MHQT_65–66 · [PENDING Q-HKG-154]
│  │   └─ Panel có nút Thêm / Xóa thành phần không — ghi nhận; luồng thêm / xóa thành phần đã có ở case gốc HKG_DHP_79, HKG_DHP_89 ... QTP_82 P3  Module Họp Không Giấy (Quản trị phiên: thêm/xóa thành phần «Chờ duyệt»)
│  ├─ [ST]  Đổi trạng thái tham dự hộ (Chưa phản hồi · Tham gia · Vắng mặt) ... 5
│  │   ├─ admin_A đổi thanh_vien Chưa phản hồi → Tham gia → «Xác nhận tham gia thành công phiên họp», Tham gia +1, Chưa phản hồi −1; thanh_vien thấy «Tham gia» ở màn chờ ... QTP_83 P0  ★happy · MHQT_56 · [chữ: PENDING Q-HKG-107]
│  │   ├─ Tham gia → Vắng mặt: popup lý do, nhập «QA-AUTOTEST <MÃ> <RUN_ID> đi công tác» → Lưu → «Vắng mặt», Tham gia −1, Vắng mặt +1 ... QTP_84 P0  MHQT_60 · MHQT_41 ghi ngược dấu → [PENDING Q-HKG-152]
│  │   ├─ Vắng mặt → Tham gia, Vắng mặt → Chưa phản hồi, Tham gia → Chưa phản hồi → mỗi lần đổi đúng, bộ đếm đúng ... QTP_85 P2  MHQT_59 · MHQT_63–64 · [chữ: PENDING Q-HKG-107]
│  │   ├─ Dropdown trạng thái có đúng 3 giá trị Tham gia · Vắng mặt · Chưa phản hồi, mặc định Chưa phản hồi, chỉ chọn 1 ... QTP_86 P3  MHQT_43–46
│  │   └─ Phiên Đang diễn ra → dropdown trạng thái bị khóa (chỉ đổi được khi Công bố) ... QTP_87 P1  MHQT_45
│  └─ [CL]  Popup lý do vắng (mục 2.10, 14) ............................... 4
│      ├─ Lý do để trống → không lưu, trạng thái giữ nguyên ............... QTP_88 P1  [EP]  MHQT_48
│      ├─ Lý do toàn khoảng trắng → không lưu — ghi nhận .................. QTP_89 P2  [EP]  MHQT_48 · MHQT_49 · [PENDING Q-HKG-153]
│      ├─ Lý do 5.000 ký tự → ghi nhận lưu đủ / cắt / báo lỗi (⚠0, 5.000 không phải ngưỡng) ... QTP_90 P3  [BVA]  MHQT_53 «không giới hạn» · [PENDING Q-HKG-117]
│      └─ Nhập lý do rồi Hủy → giữ trạng thái cũ .......................... QTP_91 P2  MHQT_61
│
├─ UC-10  Tab Phiếu biểu quyết (giữ chỗ — nghiệp vụ phiếu ở wave 5) ...... 1
│  └─ [CL]  Chỉ kiểm có mặt ............................................... 1
│      └─ Chuyển tab Tài liệu ↔ Phiếu biểu quyết ↔ Thành phần tham dự → tab đang chọn được tô màu, nội dung đổi đúng; tab Phiếu có nút Công bố · Xem kết quả · Chạy phiếu — chỉ ghi nhận, không thao tác ... QTP_92 P3  MHQT_6–14 (MHQT_9–11 Untest ở report) · [Observed IMPACT 2026-10-06] · [Spec UI cũ: màu #0D6EFD]
│
├─ UC-11  An toàn thông tin .............................................. 8
│  └─ [EG]  Gọi API trái quyền, IDOR, XSS (mục 19) ........................ 8
│      ├─ thanh_vien gọi API Duyệt tài liệu (cURL, phiên đăng nhập thanh_vien) → 401/403, tài liệu vẫn Chờ duyệt ... QTP_93 P0  [security] · R-33 · R-60
│      ├─ Người chuẩn bị tài liệu gọi API Duyệt chính tài liệu mình tải → 4xx, vẫn Chờ duyệt ... QTP_94 P0  [security] · QTTL_1
│      ├─ thanh_vien tải tài liệu (theo id) của phiên mình không được mời → 403/404, không trả nội dung file ... QTP_95 P0  [security] · IDOR
│      ├─ chu_tri phiên A gọi API Duyệt tài liệu của phiên B (không là thành phần) → 4xx ... QTP_96 P1  [security] · IDOR
│      ├─ Lý do từ chối `<img src=x onerror=alert(1)>` → không thực thi ở popup «?», ở màn của người tải ... QTP_97 P0  [security] · QTPH R105
│      ├─ Lý do vắng `<script>alert(1)</script>` ở tab Thành phần → không thực thi, hiện dạng text ... QTP_98 P1  [security] · MHQT_54
│      ├─ ho_tro gọi API danh sách tài liệu của panel → không nhận tài liệu Chờ duyệt / Bị từ chối ... QTP_99 P1  [security] · README §4.2
│      └─ Chưa đăng nhập mở URL ?administrationMeetingId=<phiên thật> → về đăng nhập, không lộ dữ liệu ... QTP_100 P0  khác HKG_DSP_76 (id ngẫu nhiên, đã đăng nhập) · QA bỏ lane security [Jordan W4 #53]
│
├─ UC-12  Bổ sung sau review Jordan W4 ................................... 6
│  ├─ [EG]  Tìm kiếm tài liệu — dữ liệu thăm dò tách riêng (R-51) ......... 1
│  │   └─ Từ khóa emoji «📁» ở ô tìm theo tiêu đề → không lỗi, không trả toàn bộ danh sách, emoji hiện nguyên ... QTP_101 P3  QTPH R33 · R35 · [PENDING Q-HKG-85] · [Jordan W4 #51]
│  ├─ [CL]  Tab Thành phần tham dự — dialog chi tiết, tìm / lọc kết hợp, lý do vắng ... 2
│  │   ├─ Bấm dòng thành phần → dialog chi tiết đúng người, vai trò, trạng thái, lý do vắng ... QTP_102 P2  QTP-BR18 · Note demo quản trị thành phần 10-09-2024 · [Jordan W4 — TC phát sinh]
│  │   └─ Tìm tên không tồn tại → 0 dòng; tìm + lọc vai trò + bộ đếm «Chưa phản hồi» → giao các điều kiện ... QTP_103 P2  MHQT_15–42 · QTP-BR15 · [Jordan W4 #43]
│  ├─ [ST]  Duyệt / từ chối theo nội dung và người duyệt chung ............ 2
│  │   ├─ [Spec UI cũ] Từ chối cả nội dung ND1 QA có lý do → chỉ tài liệu ND1 Bị từ chối, ND2 giữ Chờ duyệt ... QTP_104 P2  QTPH R216–223 · QTTL_4 · [Spec UI cũ] · [PENDING Q-HKG-149] · [Jordan W4 — TC phát sinh]
│  │   └─ Người duyệt tài liệu chung bấm Duyệt tài liệu của chủ đề không có người duyệt riêng → Đã duyệt ... QTP_105 P1  QTTL_2 · QTP-BR03 · case gốc HKG_TLC_80 · [PENDING Q-HKG-146] · [PENDING Q-HKG-49] · [Jordan W4 #5]
│  └─ [EG]  Lý do vắng — ký tự đặc biệt, khoảng trắng ..................... 1
│      └─ Lý do vắng có khoảng trắng đầu / cuối và «$%#^&*()» → lưu đã cắt khoảng trắng, ký tự đặc biệt giữ nguyên ... QTP_106 P2  MHQT_49 · mục 2.10 · [Jordan W4 — TC phát sinh]
│
└─ [ET]  Charter ET-W4-QTP · đổi vai trò liên tục khi tài liệu đi qua Chờ duyệt → Đã duyệt / Bị từ chối, soi panel song song màn chờ / phòng họp · 60 phút
```

### 4.3 Ma trận phủ theo kỹ thuật

<!-- TECH_QTP -->
| UC | EP | BVA | DT | ST | EG | CL | AUTHZ | ET |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| UC-01 Mở panel Quản trị & quyền truy cập | – | – | 2 | – | – | – | 8 | 1 (cả sheet) |
| UC-02 Tab Tài liệu — giao diện & lưới | – | – | – | – | 1 | 6 | – | – |
| UC-03 Tab Tài liệu — tìm kiếm & lọc | 1 | 2 | 4 | – | 1 | 6 | – | – |
| UC-04 Duyệt tài liệu đơn lẻ | – | – | – | 10 | 1 | – | 1 | – |
| UC-05 Từ chối tài liệu & popup lý do | 2 | 1 | – | 3 | – | 5 | – | – |
| UC-06 Duyệt / Từ chối hàng loạt | – | – | – | 2 | – | 6 | 1 | – |
| UC-07 Hiển thị tài liệu theo vai trò × trạng thái | – | – | 6 | – | – | – | 2 | – |
| UC-08 Thao tác khác trên tài liệu ở panel (smoke — kiểm trường ở sheet 10, xem chi tiết ở sheet 16) | – | – | – | – | – | 4 | – | – |
| UC-09 Tab Thành phần tham dự | 2 | 1 | – | 5 | – | 8 | – | – |
| UC-10 Tab Phiếu biểu quyết (giữ chỗ — nghiệp vụ phiếu ở wave 5) | – | – | – | – | – | 1 | – | – |
| UC-11 An toàn thông tin | – | – | – | – | 8 | – | – | – |
| UC-12 Bổ sung sau review Jordan W4 | – | – | – | 2 | 2 | 2 | – | – |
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

## 5. Sheet «Trong phiên - Tài liệu» — prefix `HKG_TLP_` — **144 TC**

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
SHEET: Trong phiên - Tài liệu          prefix HKG_TLP          144 TC + 1 charter
│
├─ UC-01  Màn chờ — Tài liệu phiên họp (chỉ xem) ......................... 15
│  ├─ [CL]  Happy path & giao diện (mục 1, 15) ............................ 4
│  │   ├─ thanh_vien mở màn chờ phiên Công bố có CĐ1 chứa `QA-AUTOTEST <MÃ> <RUN_ID> TL1.pdf` (chu_tri thêm, Đã duyệt) → mục «Tài liệu phiên họp»: tiêu đề «Tài liệu phiên họp», cột Tiêu đề · Hành động, cây Phiên họp › Nội dung › Chủ đề › TL1.pdf, ô Tìm kiếm, nút Xem · Thêm vào thư viện cá nhân · Tải xuống; KHÔNG có Thêm tài liệu ... TLP_01 P0  ★happy · TLPHc_2 · MC_90 (wave 3 chỉ kiểm khối có hiển thị) · [Spec UI cũ]
│  │   ├─ Bố cục, font, chính tả mục Tài liệu phiên họp — ghi nhận lỗi UI cũ #4782 còn hay hết ... TLP_02 P3  TLPHc_1 · [lỗi khách #4782]
│  │   ├─ Phiên Công bố chưa có tài liệu nào → mục hiện trạng thái rỗng, không lỗi — chép nguyên văn chữ ... TLP_03 P2  mục 15.4 · [PENDING Q-HKG-107]
│  │   └─ CĐ1 có 30 tài liệu (PDF 1KB) → cây cuộn, không phân trang, không vỡ khung ... TLP_04 P3  Note TL 09-08-2024 «scroll thay phân trang»
│  ├─ [AUTHZ]  Ai thấy tài liệu ở màn chờ ................................. 3
│  │   ├─ Tài liệu TL1 có Cá nhân truy cập = thanh_vien → thanh_vien thấy; ho_tro (thành phần phiên, không trong truy cập) không thấy ... TLP_05 P1  Màn tài liệu phiên họp R41 (tiền đề «chỉ cá nhân/đơn vị trong Cá nhân/Đơn vị truy cập») · R-38
│  │   ├─ thanh_vien gửi duyệt `… CN1.pdf` từ Tài liệu cá nhân (Chờ duyệt) → ho_tro không thấy CN1 ở mục Tài liệu phiên họp của màn chờ ... TLP_06 P1  TPTDt_1 · README §4.2
│  │   └─ Tài khoản không có quyền Thư viện tài liệu → không có nút «Thêm vào thư viện cá nhân»; tài khoản có quyền → có ... TLP_07 P2  Màn tài liệu phiên họp R19–R20 · [PENDING Q-HKG-01] (cần tài khoản bị tắt quyền Thư viện)
│  ├─ [CL]  Ô tìm kiếm (2.6) .............................................. 5
│  │   ├─ Gõ «TL1» → chỉ còn TL1 kèm nhánh cha ............................ TLP_08 P1  ★happy · TLPHc_14
│  │   ├─ Gõ tên nhóm `… NhomA` → hiện nhóm và các file trong nhóm ........ TLP_09 P2  TLPHc_15
│  │   ├─ Gõ tên chủ đề CĐ1 → hiện chủ đề và mọi tài liệu của nó .......... TLP_10 P2  TLPHc_16
│  │   ├─ Gõ tên nội dung `ND1 QA` → hiện nội dung và mọi chủ đề con ...... TLP_11 P2  TLPHc_17
│  │   └─ Gõ «  TL1  » (khoảng trắng đầu/cuối) → kết quả như «TL1» — ghi nhận lỗi #4787 còn hay hết ... TLP_12 P2  TLPHc_11 · [lỗi khách #4787]
│  └─ [CL]  Xem · thư viện · tải xuống ở màn chờ (chi tiết ở UC «Xem tài liệu», «Thư viện cá nhân & tải xuống») ... 3
│      ├─ Ở màn chờ: Xem TL1.pdf mở đúng file; Tải xuống TL1.pdf đúng tên + đuôi, hash khớp file gốc ... TLP_13 P1  TLPHc_19–38 · TLPHc_44
│      ├─ Ở màn chờ: Thêm vào thư viện cá nhân → «Thêm vào thư mục cá nhân thành công»; Thư viện tài liệu › Thư viện cá nhân › Thư mục gốc có TL1.pdf ... TLP_14 P2  TLPHc_40–43 · D-15
│      └─ Tải xuống nhóm `… NhomA` có 1 file → .zip đúng nội dung — ghi nhận lỗi #4835 còn hay hết ... TLP_15 P2  TLPHc_45 · [lỗi khách #4835]
│
├─ UC-02  Phòng họp — icon Tài liệu: mở, giao diện, ai thấy gì ........... 22
│  ├─ [CL]  Happy path & giao diện (mục 1) ................................ 5
│  │   ├─ thanh_vien trong phòng (phiên Đang diễn ra, dựng bằng CHAY_XN) bấm icon Tài liệu (icon thư mục, thứ 2 từ trái) ở thanh công cụ đáy → panel «Tài liệu»: tab Phiên họp / Cá nhân, bộ đếm Tổng · Đã duyệt · Từ chối · Chờ duyệt, cây Phiên › Nội dung / Chủ đề, nút Thêm tài liệu · Thêm nhóm tài liệu · Xem · Thêm vào thư viện · Chỉnh sửa · Tải xuống — chép nguyên văn nhãn; ghi có tooltip ở icon không ... TLP_16 P0  ★happy · TPTDt_1 · TPTDt_8–10 · R-66 · [Observed KS 2026-10-08 (chu_tri, phiên Công bố): tab Phiên họp / Cá nhân, bộ đếm, Thêm chủ đề, Thêm hành động; icon không tooltip] · [Spec UI cũ]
│  │   ├─ Tiêu đề panel: spec TPTDt_9 ghi «Tài liệu cá nhân» (chép nhầm từ sheet cá nhân) — chấm theo «Tài liệu phiên họp», lệch ghi Spec mismatch ... TLP_17 P3  TPTDt_9 · [Spec UI cũ]
│  │   ├─ Tab / Shift+Tab trong panel; Zoom 80% / 200% không vỡ cây ....... TLP_18 P3  mục 1 · [PENDING Q-HKG-70]
│  │   ├─ Phiên Công bố chưa Bắt đầu, thanh_vien đã Xác nhận → «Tham gia phiên họp» có bấm được không; vào được thì icon Tài liệu mở được, thấy TL1 Đã duyệt ... TLP_19 P1  TPTDt_1 · tiền đề sheet Ghi chú «phiên Công bố» · [Observed KS 2026-10-08]: nút «Tham gia phiên họp» của thanh_vien bị mờ, URL &join=1 quay về màn chờ; chu_tri vào được
│  │   └─ Phiên Đã kết thúc → mở lại màn chờ / phòng: tài liệu còn xem / tải được không, nút Thêm còn không — ghi nhận ... TLP_20 P1  D-09 · [PENDING Q-HKG-163]
│  ├─ [DT]  Vai trò × trạng thái tài liệu → thấy gì (README §4.2) ......... 12
│  │   ├─ Dựng CĐ1: TL-DD (chu_tri thêm, Đã duyệt), TL-CD (thanh_vien thêm, Chờ duyệt), TL-CD2 (nguoi_duyet_tl mời làm Người tham gia thứ hai, thêm, Chờ duyệt) → thanh_vien thấy TL-DD + TL-CD (nhãn «Chờ duyệt»), KHÔNG thấy TL-CD2 ... TLP_21 P0  TPTDt_1 · README §4.2 · R-38
│  │   ├─ TL-TC của thanh_vien bị chu_tri từ chối → thanh_vien thấy TL-TC ở panel phiên hay chỉ ở Tài liệu cá nhân — ghi nhận ... TLP_22 P2  TPTDt_1 · TLCN_140
│  │   ├─ chu_tri thấy cả TL-DD, TL-CD, TL-CD2, TL-TC kèm nhãn trạng thái ... TLP_23 P1  TPTDt_6
│  │   ├─ thu_ky thấy như chu_tri ......................................... TLP_24 P1  TPTDt_7
│  │   ├─ nguoi_duyet_tl là người duyệt CĐ1 (không mời làm người tham gia): thấy TL-DD + mọi Chờ duyệt của CĐ1, không thấy Chờ duyệt của CĐ2; có nút Duyệt / Từ chối (hành vi duyệt chấm ở sheet 12) ... TLP_25 P1  TPTDt_3 · [PENDING Q-HKG-49]
│  │   ├─ nguoi_duyet_tl là Người duyệt tài liệu chung của phiên → thấy Chờ duyệt của cả CĐ1 và CĐ2 ... TLP_26 P2  TPTDt_4 · [PENDING Q-HKG-49]
│  │   ├─ Người duyệt theo nội dung ND1 → thấy Chờ duyệt của chủ đề thuộc ND1, không thấy của ND2 — ghi nhận cách gán ... TLP_27 P2  TPTDt_5 · [PENDING Q-HKG-49]
│  │   ├─ ho_tro chỉ thấy TL-DD; không thấy TL-CD, TL-CD2, TL-TC .......... TLP_28 P1  Phân tích nghiệp vụ (Hỗ trợ: xem tài liệu cuộc họp) · README §2
│  │   ├─ Đại diện đơn vị (đơn vị «Phòng Công nghệ thông tin» ủy quyền cho cá nhân) thấy TL-DD + tài liệu mọi thành viên đơn vị gửi lên ... TLP_29 P2  TPTDt_2 · [PENDING Q-HKG-01] · [PENDING Q-HKG-110]
│  │   ├─ Khách mời: xem tài liệu cuộc họp — chưa có tài khoản ............ TLP_30 P2  Phân tích nghiệp vụ · [PENDING Q-HKG-01]
│  │   ├─ TL-DD có Cá nhân truy cập = thanh_vien → ho_tro không thấy TL-DD trong phòng ... TLP_31 P1  Màn tài liệu phiên họp R41 · Note meeting 02/08/2024
│  │   └─ TL-DD Hạn truy cập = hôm nay; chạy lại sau 00:00 ngày mai → thanh_vien còn thấy / mở được không — ghi nhận ... TLP_32 P1  Note demo QTTL 11.10.2024 · R-61 · [PENDING Q-HKG-133]
│  ├─ [ST]  Panel cập nhật khi trạng thái tài liệu đổi .................... 3
│  │   ├─ thanh_vien đang mở panel; chu_tri duyệt TL-CD (đường duyệt sheet 12) → thanh_vien thấy «Đã duyệt» sau Làm mới / F5; ho_tro bắt đầu thấy TL-CD ... TLP_33 P1  TPTDt_138 · sheet 12 · L-01
│  │   ├─ chu_tri từ chối TL-CD lý do `QA-AUTOTEST <MÃ> <RUN_ID> lý do` → thanh_vien thấy «Bị từ chối», bấm «?» thấy đúng lý do ... TLP_34 P1  TPTDt_139 · TLCN_123
│  │   └─ chu_tri xóa TL-CD (của thanh_vien) khỏi phiên → Tài liệu cá nhân của thanh_vien còn file, trạng thái «(Không có)» — ghi nhận nghĩa ... TLP_35 P2  TPTDt_136 · [PENDING Q-HKG-162]
│  └─ [CL]  Tài liệu theo nội dung ........................................ 2
│      ├─ CĐ1 bật «Cho phép đồng bộ» vào ND1 → mở ND1 (màn chờ mục Nội dung / trong phòng) thấy khối «Tài liệu thuộc nội dung» có TL-DD, bấm Xem mở đúng file ... TLP_36 P1  NDPH_4 · TLPH_41 (sheet 10) · MC_90
│      └─ ND2 không có tài liệu → khối hiện trạng thái rỗng, không lỗi .... TLP_37 P3  NDPH_4
│
├─ UC-03  Phòng họp — tìm kiếm & lọc tài liệu phiên ...................... 13
│  ├─ [CL]  Ô tìm trên cây (2.6) .......................................... 9
│  │   ├─ Gõ «TL1» → kết quả kèm đường dẫn «/ND1 QA/CĐ1/TL1.pdf» .......... TLP_38 P1  ★happy · TPTDt_63–70 · TLCN_36–43
│  │   ├─ Gõ tên chủ đề → «/chủ đề/nhóm/tài liệu» ......................... TLP_39 P2  TLCN_37
│  │   ├─ Gõ tên nội dung → «/nội dung/chủ đề/…» .......................... TLP_40 P2  TLCN_38
│  │   ├─ Gõ «khongco123» ở panel phòng → «Không có giá trị hợp lệ» (chép nguyên văn) ... TLP_41 P2  TLCN_41 · TLPHc_18 · [PENDING Q-HKG-107]
│  │   ├─ chu_tri gõ «TL1» + lọc «Đã duyệt» rồi F5 → giữ từ khóa và lọc (spec) — ghi nhận ... TLP_42 P3  TLCN_43 · TLCN_50 · [PENDING Q-HKG-55] · [Spec UI cũ]
│  │   ├─ Gõ `%^&*()` rồi `</table>` → không lỗi, không thực thi, từ khóa hiện dạng text ... TLP_43 P2  TPTDt_13–20 · TLPHc_6–13 · mục 20 #3
│  │   ├─ Gõ `%` rồi `_` → không trả toàn bộ cây .......................... TLP_44 P3  [EG]  mục 2.6
│  │   ├─ Gõ «tl1» / «Bao cao» (khác HOA, không dấu) — ghi nhận ........... TLP_45 P3  TPTDt_13–20 · [PENDING Q-HKG-76]
│  │   └─ Dán chuỗi 300 ký tự → không lỗi — ghi nhận giới hạn ............. TLP_46 P3  [BVA]  ⚠0 · [PENDING Q-HKG-77]
│  └─ [DT]  Lọc trạng thái × từ khóa (chủ trì, thư ký, người duyệt) ....... 4
│      ├─ chu_tri: CĐ1 có đúng 1 tài liệu mỗi trạng thái Đã duyệt / Bị từ chối / Chờ duyệt → Tổng 3, mỗi lọc đúng 1 dòng, số đếm khớp ... TLP_47 P1  TPTDt_82–88 · R-59
│      ├─ Lọc trạng thái đang 0 tài liệu → «Không có tài liệu» ............ TLP_48 P2  TLCN_47 · [PENDING Q-HKG-107]
│      ├─ Lọc «Chờ duyệt» + từ khóa «TL» → giao hai điều kiện ............. TLP_49 P2  TLCN_48
│      └─ thanh_vien: không có bộ lọc trạng thái — ghi nhận ............... TLP_50 P2  [AUTHZ]  TPTDt_82 (chỉ chủ trì, thư ký, người duyệt)
│
├─ UC-04  Phòng họp — thêm tài liệu phiên (thiết bị / thư viện) .......... 43
│  ├─ [DT]  Ai thêm × trạng thái ban đầu .................................. 8
│  │   ├─ thanh_vien chọn CĐ1 → Thêm tài liệu → Tải lên từ thiết bị → `valid/` PDF 1MB đổi tên `QA-AUTOTEST <MÃ> <RUN_ID> TL1.pdf` → hiện ở CĐ1 nhãn «Chờ duyệt», đồng thời có trong Tài liệu cá nhân của thanh_vien ... TLP_51 P0  ★happy · TPTDt_89 · R-38 · D-03
│  │   ├─ chu_tri thêm `… TL2.pdf` → «Đã duyệt» ngay; thanh_vien, ho_tro thấy ... TLP_52 P0  ★happy · TPTDt_6 · UC Quản lý tài liệu «chủ trì, thư ký thêm mặc định đã duyệt»
│  │   ├─ thu_ky thêm → «Đã duyệt» ngay ................................... TLP_53 P1  TPTDt_7
│  │   ├─ nguoi_duyet_tl (người duyệt CĐ1) thêm tài liệu → ghi nhận trạng thái ban đầu ... TLP_54 P2  TPTDt_116 · [PENDING Q-HKG-136]
│  │   ├─ ho_tro thêm tài liệu phiên → ghi nhận có nút / được lưu / bị chặn ... TLP_55 P1  Phân tích nghiệp vụ, README §2 (không thêm) ↔ TPTDt_117 (thêm được) · [PENDING Q-HKG-158]
│  │   ├─ thanh_vien không thuộc «Cá nhân/đơn vị chuẩn bị» của CĐ1 thêm vào CĐ1 → ghi nhận được hay bị chặn ... TLP_56 P1  TPTDt_1 ↔ TLPH_4 (sheet 10) · [PENDING Q-HKG-164]
│  │   ├─ CĐ1 bật «Tự động duyệt», thanh_vien thêm → ghi nhận «Đã duyệt» hay «Chờ duyệt» ... TLP_57 P1  TLPH_47 (sheet 10) ↔ TPTDt_89 · [PENDING Q-HKG-136]
│  │   └─ Công tắc «Chuẩn bị tài liệu sau khi công bố» Bật, phiên đã Công bố → thanh_vien thêm được (vế «trước công bố» kiểm ở sheet 10) ... TLP_58 P2  TSP-BR11 · HKG_TSP_105–109
│  ├─ [CL]  Popup Thêm tài liệu (10.1, 10.2, 14) .......................... 9
│  │   ├─ Thêm tài liệu → «Chọn tài liệu từ thư viện» → chọn `QA-AUTOTEST <MÃ> <RUN_ID> TV.pdf` (đã tải trước vào Thư viện cá nhân) → hiện ở CĐ1 «Chờ duyệt» ... TLP_59 P1  ★happy · TPTDt_103–114 · D-15
│  │   ├─ Tài khoản không có quyền Thư viện tài liệu → không có lựa chọn «Chọn tài liệu từ thư viện» ... TLP_60 P2  [AUTHZ]  TPTDt_11–12 · TLCN_4–5 · [PENDING Q-HKG-01]
│  │   ├─ Kéo-thả `valid/` DOCX vào vùng tải lên → nhận như chọn file ..... TLP_61 P2  TLCN_52
│  │   ├─ Mở cửa sổ chọn file → Cancel → không thêm gì; popup X → đóng, không thêm ... TLP_62 P2  TLCN_56 · mục 10.1
│  │   ├─ F5 khi đang tải file 40MB → file không được thêm ................ TLP_63 P2  TLCN_55
│  │   ├─ Chọn 3 file (pdf, docx, xlsx) một lần → đủ 3 dòng, hiện lần lượt ... TLP_64 P1  TLCN_53 · mục 10.2
│  │   ├─ Chọn 50 file một lần → lên đủ 50, không treo (50 là số spec đã thử, spec ghi «không giới hạn», không phải ngưỡng) ... TLP_65 P2  TLCN_53 · ⚠0 · [PENDING Q-HKG-130]
│  │   ├─ Chọn 3 file + 1 thư mục (kéo-thả) → thư mục bị loại, 3 file lên ... TLP_66 P3  TLCN_63
│  │   └─ Chọn file trùng tên với tài liệu đã có trong CĐ1 → tự đổi «<tên>_(1)» ... TLP_67 P2  TLCN_61
│  ├─ [EP]  Định dạng (TLCN_57: txt, doc, docx, xls, xlsx, pdf, jpg, jpeg, png, img, webp, svg, mov, mp3, mp4, pptx, ppt) ... 13
│  │   ├─ Văn phòng: `.doc` `.docx` `.xls` `.xlsx` `.ppt` `.pptx` (valid/) → nhận cả 6, mở / tải lại được ... TLP_68 P1  TLCN_57 · TPTDt_89–102
│  │   ├─ `.txt` và ảnh `.jpg` `.jpeg` `.png` `.webp` → nhận .............. TLP_69 P2  TLCN_57
│  │   ├─ Media `.mp3` `.mp4` `.mov` → nhận ............................... TLP_70 P2  TLCN_57
│  │   ├─ `.svg` sạch (không script) → nhận ............................... TLP_71 P2  TLCN_57
│  │   ├─ Đuôi «img» trong danh sách spec không phải định dạng thật — ghi nhận hộp chọn file lọc gì (`accept`) ... TLP_72 P2  TLCN_57 · [PENDING Q-HKG-129]
│  │   ├─ Đuôi viết HOA `.PDF` → nhận như `.pdf` .......................... TLP_73 P3  mục 10.1
│  │   ├─ `.exe` (invalid/) → bị chặn, báo lỗi rõ ......................... TLP_74 P0  TLCN_57 · mục 10.1
│  │   ├─ `.html` (invalid/) → bị chặn .................................... TLP_75 P1  TLCN_57 · Note demo QTTL 04.10.2024 «không dùng file html»
│  │   ├─ `.csv` (không có trong danh sách) → ghi nhận chặn hay nhận ...... TLP_76 P2  TLCN_57 · [PENDING Q-HKG-129]
│  │   ├─ `.zip` (archive/ zip sạch) → ghi nhận chặn hay nhận ............. TLP_77 P2  TLCN_57 · [PENDING Q-HKG-129]
│  │   ├─ File không có đuôi → bị chặn / báo lỗi .......................... TLP_78 P2  mục 10.1
│  │   ├─ File hai đuôi `bao-cao.pdf.exe` (security/) → bị chặn ........... TLP_79 P1  mục 10.1 · [security]
│  │   └─ File `.exe` đổi đuôi thành `.pdf` (mime-mismatch/) → bị chặn — ghi nhận nếu chỉ kiểm đuôi ... TLP_80 P1  mục 10.1 · [PENDING Q-HKG-132] · [security]
│  ├─ [BVA]  Dung lượng (spec 50MB: TLCN_58–60) ........................... 7
│  │   ├─ File đúng 50MB → tải lên được ................................... TLP_81 P1  TLCN_59 · [PENDING Q-HKG-26] (50MB = 50×1024² hay 50×10⁶ byte)
│  │   ├─ File 50MB + 1 byte → không tải lên, báo «Chỉ cho phép upload file từ 50MB trở xuống» (chép nguyên văn chữ thật) ... TLP_82 P1  TLCN_58 · [PENDING Q-HKG-26]
│  │   ├─ File 50MB − 1 byte → tải lên được ............................... TLP_83 P2  TLCN_60 · [PENDING Q-HKG-26]
│  │   ├─ File 100MB (boundary/) → chặn, không treo, không trang lỗi 413 ... TLP_84 P2  TLCN_58 · mục 10.1
│  │   ├─ File 0 byte (empty/) → «<tên file> không hợp lệ! Không thể tải lên» ... TLP_85 P1  TLCN_64
│  │   ├─ Lô 3 file có 1 file 0 byte → 2 file kia vẫn lên, chỉ file 0 byte bị loại ... TLP_86 P1  TLCN_64
│  │   └─ Từ thư viện: chọn file 0 byte → hệ chặn ......................... TLP_87 P2  TLCN_76
│  └─ [EG]  Dữ liệu thăm dò (K-02) ........................................ 6
│      ├─ PDF hỏng cắt 50% (corrupted/) → ghi nhận nhận hay chặn; mở xem không treo, không 5xx ... TLP_88 P2  K-02 · R-28 · [PENDING Q-HKG-132]
│      ├─ Tên file 200 ký tự → nhận ....................................... TLP_89 P2  TLCN_62
│      ├─ Tên file 255 ký tự (filename-edge/) → cây hiển thị cắt «…» có tooltip, tải về đủ tên ... TLP_90 P2  TLCN_62 «theo cấu hình thiết bị» · ⚠0 · [PENDING Q-HKG-130]
│      ├─ Tên file «Báo cáo quý 3 #&%;.pdf» → giữ đúng tên có dấu và ký tự đặc biệt ở cây và khi tải về ... TLP_91 P2  filename-edge/ · mục 10.1
│      ├─ Tên file có emoji «📄 tai-lieu.pdf» — ghi nhận ................... TLP_92 P3  R-36 · [PENDING Q-HKG-85]
│      └─ Lô lẫn `valid/` PDF + `invalid/` EXE → EXE không lọt; ghi nhận PDF lên hay cả lô bị chặn ... TLP_93 P1  mục 10.2 · [security]
│
├─ UC-05  Phòng họp — nhóm tài liệu, sửa, xóa tài liệu phiên ............. 10
│  ├─ [DT]  Ai thêm nhóm × ai thấy nhóm ................................... 3
│  │   ├─ chu_tri Thêm nhóm tài liệu → nhóm «Nhóm tài liệu mới» Đã duyệt; mọi thành phần thấy ở panel phiên; ở Tài liệu cá nhân chỉ chu_tri thấy ... TLP_94 P1  ★happy · TPTDt_115
│  │   ├─ nguoi_duyet_tl thêm nhóm (chưa duyệt) → chu_tri, thu_ky, người duyệt thấy; thanh_vien, ho_tro không thấy ... TLP_95 P2  TPTDt_116
│  │   └─ thanh_vien thêm nhóm (chưa duyệt) → chu_tri, thu_ky, người duyệt, chính thanh_vien thấy; ho_tro không thấy ... TLP_96 P1  TPTDt_117
│  ├─ [CL]  Sửa tài liệu / nhóm trong panel phiên (MORE → Chỉnh sửa) ...... 4
│  │   ├─ thanh_vien MORE → Chỉnh sửa TL1 (Chờ duyệt, của mình) → tên `QA-AUTOTEST <MÃ> <RUN_ID> TL1 sửa` → Lưu → tên mới ở panel phiên và Tài liệu cá nhân ... TLP_97 P1  ★happy · TPTDt_118–135
│  │   ├─ thanh_vien không có Chỉnh sửa / Xóa trên TL2 của chu_tri ........ TLP_98 P1  [AUTHZ]  TPTDt_1 · TLPH_4 (sheet 10)
│  │   ├─ Tên tài liệu 257 ký tự → ghi nhận tự cắt còn 256 hay báo lỗi .... TLP_99 P2  [BVA]  TPTDt_44–62 · [PENDING Q-HKG-131]
│  │   └─ Hạn truy cập: ngày hôm qua bị vô hiệu trên lịch; chọn ngày mai → lưu, hiển thị đúng ngày ... TLP_100 P2  [BVA]  TPTDt_58 · R-61
│  └─ [CL]  chu_tri / thu_ky xóa tài liệu khỏi phiên (14) ................. 3
│      ├─ chu_tri xóa TL2 → popup «Bạn có chắc chắc muốn xóa: <tên>» → Xóa → mất khỏi panel của chu_tri, thanh_vien, ho_tro ... TLP_101 P1  TPTDt_136
│      ├─ chu_tri xóa nhóm → nhóm và file mất khỏi phiên .................. TLP_102 P2  Tài liệu phiên họp R183
│      └─ Popup xóa → Hủy → tài liệu còn .................................. TLP_103 P2  mục 14
│
├─ UC-06  Phòng họp — chủ đề (chủ trì / thư ký, smoke) ................... 5
│  └─ [CL]  Thêm / sửa / xóa chủ đề trong phòng — quy tắc trường kiểm ở sheet 10 ... 5
│      ├─ chu_tri Thêm chủ đề → «Chủ đề mới»; thu_ky thấy, thanh_vien chưa thấy khi chủ đề chưa có tài liệu Đã duyệt — ghi nhận ... TLP_104 P2  TPTDt_71–80
│      ├─ chu_tri sửa tên chủ đề thành `QA-AUTOTEST <MÃ> <RUN_ID> CĐ2` → lưu, mọi người thấy tên mới ... TLP_105 P2  TPTDt_21–43 · HKG_TLC_ (sheet 10)
│      ├─ Sửa chủ đề: bật «Tự động duyệt» → ô Người duyệt chủ đề bị vô hiệu ... TLP_106 P2  TPTDt_21–43
│      ├─ Xóa chủ đề có 1 tài liệu của thanh_vien → tài liệu mất khỏi phiên và khỏi Tài liệu cá nhân của thanh_vien ... TLP_107 P1  TPTDt_71–80 · [PENDING Q-HKG-73]
│      └─ thanh_vien, ho_tro không có Thêm / Sửa / Xóa chủ đề ............. TLP_108 P1  [AUTHZ]  TPTDt_71–80
│
├─ UC-07  Xem tài liệu (trình xem — dùng chung mọi lối vào) .............. 11
│  ├─ [CL]  Dialog xem trước & toàn màn hình (17) ......................... 7
│  │   ├─ Nhấp đúp TL1.pdf ở panel phiên → dialog xem trước có < >, Tải về, Toàn màn hình ... TLP_109 P0  ★happy · TPTDt_140–160 · TLCN_91–111
│  │   ├─ Toàn màn hình `.docx` / `.xlsx` / `.pdf` → có thanh công cụ sửa, chú thích ... TLP_110 P2  TLCN_94
│  │   ├─ Xem `.txt` `.jpg` `.png` `.webp` `.svg` `.mp3` `.mp4` `.mov` → hiện đúng nội dung ... TLP_111 P2  TLCN_95 · TLCN_99
│  │   ├─ Xem `.pptx` / `.ppt` — ghi nhận (UI cũ không preview được ppt) ... TLP_112 P2  TLCN_95 · TPTDt_140–160 · [lỗi khách: ppt không preview]
│  │   ├─ Ảnh: xoay 90°, phóng to, thu nhỏ, đặt lại ....................... TLP_113 P3  TLCN_91–111
│  │   ├─ mp3 / mp4: tua tới / lui được ................................... TLP_114 P3  TLCN_91–111
│  │   └─ Tải về trong dialog và trong chế độ toàn màn hình → đúng tên + đuôi ... TLP_115 P2  TLCN_93 · TLCN_96
│  └─ [EG]  Điều hướng & tình huống lỗi ................................... 4
│      ├─ < ở file đầu → sang file cuối; > ở file cuối → về file đầu; chủ đề chỉ 1 file → không có < > ... TLP_116 P3  TLCN_104 · TLCN_91–111
│      ├─ Phím mũi tên trái / phải chuyển file khi xem `.doc` — ghi nhận lỗi #5395 ... TLP_117 P3  [lỗi khách #5395]
│      ├─ Mở file Word 45–50MB → ghi thời gian mở, không chấm ngưỡng — lỗi #4310 ... TLP_118 P3  TLCN_111 · [lỗi khách #4310] · K-01
│      └─ Mở PDF hỏng (corrupted/ cắt 50%) đã lọt lên → báo lỗi thân thiện, không treo, không 5xx ... TLP_119 P2  K-02 · R-28
│
├─ UC-08  Thư viện cá nhân & tải xuống ................................... 8
│  ├─ [CL]  Thêm vào thư viện cá nhân ..................................... 4
│  │   ├─ MORE → Thêm vào thư viện cá nhân → Thư mục gốc → Lưu → «Thêm vào thư mục cá nhân thành công»; Thư viện tài liệu có TL1.pdf ... TLP_120 P1  ★happy · TLCN_134 · TPTDt_163–166 · D-15
│  │   ├─ Popup thư viện → X → không thêm ................................. TLP_121 P3  TLCN_135
│  │   ├─ Thêm nhóm 2 file vào thư viện → chỉ 2 file vào Thư mục gốc, không tạo thư mục nhóm ... TLP_122 P2  TLCN_136
│  │   └─ Thêm TL1.pdf vào thư viện lần 2 → ghi nhận ghi đè / thêm «_(1)» / báo trùng ... TLP_123 P3  [EG]  TLCN_61 · mục 10.2
│  └─ [CL]  Tải xuống ..................................................... 4
│      ├─ Trong phòng: Tải xuống TL1.pdf → đúng tên + đuôi, hash khớp file gốc ... TLP_124 P1  ★happy · TLCN_138 · TPTDt_167
│      ├─ Tải nhóm 2 file → .zip mang tên nhóm, đủ 2 file, tên file bên trong đúng ... TLP_125 P1  TLCN_139 · Note TL 09-08-2024 (lỗi sai tên trong zip)
│      ├─ Tải nhóm 1 file → .zip đúng nội dung — ghi nhận lỗi #5486 ....... TLP_126 P2  TPTDt_168 · [lỗi khách #5486]
│      └─ ho_tro tải được TL-DD (Đã duyệt) ................................ TLP_127 P1  [AUTHZ]  Phân tích nghiệp vụ (Hỗ trợ: tải tài liệu) · HKG_SM_64
│
├─ UC-09  An toàn thông tin — tài liệu phiên ............................. 17
│  ├─ [EG]  Truy cập trái quyền, XSS, injection (19) — chỉ chạy khi gọi tên lane security ... 10
│  │   ├─ nguoi_uy_quyen (không thuộc phiên) mở URL màn chờ và gọi API danh sách tài liệu phiên (cURL lấy từ thanh_vien) → 4xx (kỳ vọng 403), KHÔNG 2xx, không lộ tên tài liệu ... TLP_128 P0  mục 19 · MC-BR01 · R-60 · [security]
│  │   ├─ ho_tro gọi API tải TL-DD có truy cập = thanh_vien (id lấy bằng chu_tri) → 4xx, KHÔNG 2xx ... TLP_129 P0  R-60 · Màn tài liệu phiên họp R41 · [security]
│  │   ├─ Chưa đăng nhập mở URL file TL1 trực tiếp (chép từ Network) → không tải được ... TLP_130 P0  mục 10.1 · [security]
│  │   ├─ thanh_vien gọi API thêm tài liệu vào phiên khác (không là thành phần) → 4xx; lỡ 2xx thì lấy id, xóa bằng API, ghi Failed ... TLP_131 P1  R-60 · R-33 · [security]
│  │   ├─ ho_tro gọi API thêm tài liệu khi UI không có nút (áp khi Q-HKG-158 chốt «không được thêm») → 4xx ... TLP_132 P1  R-60 · [PENDING Q-HKG-158] · [security]
│  │   ├─ Tên file `<img src=x onerror="document.title='XSS'">.pdf` → cây hiện dạng text, title không đổi ... TLP_133 P1  mục 19 · R-19 · [security]
│  │   ├─ SVG có `<script>` (security/) → xem trong trình xem không chạy script (title không đổi) ... TLP_134 P1  mục 10.1 · R-19 · [security]
│  │   ├─ PDF có OpenAction JS (security/) → mở trong trình xem không chạy JS ... TLP_135 P2  mục 10.1 · [security]
│  │   ├─ Tên file `../../a.pdf` (filename-edge/TEN-PATH-TRAVERSAL.json, đặt tên lúc dựng multipart) → tên được làm sạch, không thoát thư mục ... TLP_136 P2  mục 10.1 · [security]
│  │   └─ Ô tìm cây gõ `' OR '1'='1` → không lỗi SQL, không lộ tài liệu Chờ duyệt của người khác ... TLP_137 P1  mục 19 · [security]
│  └─ [CL]  Bổ sung sau review Jordan W4 — TC phát sinh A1…A7 (nối cuối, R-64) ... 7
│      ├─ thanh_vien ở màn chờ phiên Đang diễn ra xem tài liệu phiên — thấy TL1 Đã duyệt, mở xem được ... TLP_138 P1  bảng happy path «Màn chờ × Đang diễn ra» · [Jordan W4 #70]
│      ├─ chu_tri trong phòng phiên Công bố chọn tài liệu từ thư viện → tài liệu vào CĐ1 nhãn «Đã duyệt» ... TLP_139 P2  TPTDt_8–10 · [Jordan W4 TC phát sinh A2]
│      ├─ thanh_vien thấy tài liệu Chờ duyệt của chính mình ở màn chờ — ghi nhận ... TLP_140 P2  [DT]  README §4.2 · [Jordan W4 TC phát sinh A3]
│      ├─ thanh_vien trong phòng gõ «TL1» ở ô tìm cây → ra TL1, không ra tài liệu khác ... TLP_141 P1  bảng happy path TLP_38–46 · [Jordan W4 #90]
│      ├─ Tài liệu không công khai, Đơn vị truy cập = Phòng Công nghệ thông tin → người thuộc đơn vị thấy, người ngoài đơn vị không thấy ... TLP_142 P2  [AUTHZ]  TPTDt_1 · [PENDING Q-HKG-01] · [Jordan W4 TC phát sinh A5]
│      ├─ thu_ky trong phòng dùng bộ lọc trạng thái Tổng · Đã duyệt · Từ chối · Chờ duyệt → số đếm và danh sách khớp ... TLP_143 P2  [DT]  TPTDt_82 · [Jordan W4 TC phát sinh A6]
│      └─ Sửa tên tài liệu thành chuỗi đúng 256 ký tự → ghi nhận (chấm khi Q-HKG-131 chốt) ... TLP_144 P2  [BVA]  spec 256 · [PENDING Q-HKG-131] · [Jordan W4 TC phát sinh A7]
│
└─ [ET]  Charter ET-W4-TLP · thanh_vien + chu_tri song song 2 trình duyệt, đổi trạng thái tài liệu khi bên kia đang mở panel, trình xem X / Esc / < > · 45 phút
```

### 5.3 Ma trận phủ theo kỹ thuật

<!-- TECH_TLP -->
| UC | EP | BVA | DT | ST | EG | CL | AUTHZ | ET |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| UC-01 Màn chờ — Tài liệu phiên họp (chỉ xem) | – | – | – | – | – | 12 | 3 | 1 (cả sheet) |
| UC-02 Phòng họp — icon Tài liệu: mở, giao diện, ai thấy gì | – | – | 12 | 3 | – | 7 | – | – |
| UC-03 Phòng họp — tìm kiếm & lọc tài liệu phiên | – | 1 | 3 | – | 1 | 7 | 1 | – |
| UC-04 Phòng họp — thêm tài liệu phiên (thiết bị / thư viện) | 13 | 7 | 8 | – | 6 | 8 | 1 | – |
| UC-05 Phòng họp — nhóm tài liệu, sửa, xóa tài liệu phiên | – | 2 | 3 | – | – | 4 | 1 | – |
| UC-06 Phòng họp — chủ đề (chủ trì / thư ký, smoke) | – | – | – | – | – | 4 | 1 | – |
| UC-07 Xem tài liệu (trình xem — dùng chung mọi lối vào) | – | – | – | – | 4 | 7 | – | – |
| UC-08 Thư viện cá nhân & tải xuống | – | – | – | – | 1 | 6 | 1 | – |
| UC-09 An toàn thông tin — tài liệu phiên | – | 1 | 2 | – | 10 | 3 | 1 | – |
<!-- /TECH -->

### 5.4 Bảng happy path

Vòng đời: **CB** = Công bố chưa bắt đầu · **ĐD** = Đang diễn ra (`CHAY_XN`) · **HT** = Hoàn thành.

| UC | Hình thức nhập | Vai trò | CB | ĐD | HT | Lá ★ |
|---|---|---|---|---|---|---|
| Màn chờ — xem tài liệu phiên | mở mục, gõ tìm | thanh_vien | ✓ | ✓ | ⚠ Q-HKG-163 | TLP_01, TLP_08, TLP_13 |
| Phòng — mở icon Tài liệu | bấm icon | thanh_vien | ✓ (TLP_19) | ✓ | ⚠ (TLP_20) | TLP_16 |
| Phòng — tìm | gõ từ khóa | thanh_vien / chu_tri | — | ✓ | — | TLP_38 |
| Thêm tài liệu phiên | chọn file thiết bị | thanh_vien (Chờ duyệt) / chu_tri (Đã duyệt) | ✓ (TLP_58) | ✓ | ⚠ | TLP_51, TLP_52 |
| Thêm tài liệu phiên | chọn từ thư viện | thanh_vien | — | ✓ | — | TLP_59 |
| Nhóm / sửa tài liệu phiên | Thêm nhóm, MORE → Chỉnh sửa | chu_tri / thanh_vien | — | ✓ | — | TLP_94, TLP_97 |
| Xem tài liệu | nhấp đúp | thanh_vien | ✓ | ✓ | ⚠ | TLP_109 |
| Thư viện / tải xuống | MORE → Thêm vào thư viện; Tải xuống | thanh_vien | ✓ (TLP_14) | ✓ | ⚠ | TLP_120, TLP_124 |

### 5.5 Ma trận control

| Control | Mặc định | Hợp lệ điển hình | Biến thể hợp lệ | Không hợp lệ | Biên |
|---|---|---|---|---|---|
| Ô tìm cây tài liệu (màn chờ + phòng) | rỗng, hiện cả cây | «TL1» TLP_08, TLP_38 | tên nhóm / chủ đề / nội dung TLP_09–TLP_11, TLP_39–TLP_40 · khoảng trắng đầu / cuối TLP_12 | `%^&*()`, `</table>` TLP_43 · `%` / `_` TLP_44 · SQLi TLP_137 | 300 ký tự TLP_46 ⚠0 Q-HKG-77 |
| Lọc trạng thái (chu_tri / thu_ky / người duyệt) | Tổng | mỗi trạng thái 1 dòng TLP_47 | lọc + từ khóa TLP_49 | thanh_vien không có lọc TLP_50 | lọc 0 kết quả TLP_48 |
| Hộp chọn file (thiết bị) | chưa chọn | PDF 1MB TLP_51 | kéo-thả TLP_61 · 3 file TLP_64 · thư viện TLP_59 | `.exe` TLP_74 · `.html` TLP_75 · không đuôi TLP_78 · hai đuôi TLP_79 · đổi đuôi TLP_80 · lô lẫn exe TLP_93 | 50MB / ±1 byte TLP_81–TLP_83 · 100MB TLP_84 · 0 byte TLP_85–TLP_87 · 50 file TLP_65 ⚠0 · tên 255 TLP_90 ⚠0 |
| Định dạng (EP) | — | pdf | 6 văn phòng TLP_68 · txt + ảnh TLP_69 · media TLP_70 · svg TLP_71 · `.PDF` TLP_73 | exe, html, không đuôi | img / csv / zip chưa rõ TLP_72, TLP_76, TLP_77 — Q-HKG-129 |
| Tên tài liệu / tên nhóm (popup sửa, tài liệu phiên) | tên cũ | `QA-AUTOTEST …` TLP_97 | — | — | 256 TLP_99 |
| Hạn truy cập (popup sửa tài liệu phiên) | trống | ngày mai TLP_100 | — | hôm qua bị vô hiệu TLP_100 | hết hạn TLP_32 — Q-HKG-133 |
| Popup xác nhận xóa (tài liệu phiên) | đóng | Xóa TLP_101 | — | Hủy TLP_103 | – |

---

## 6. Sheet «Ghi chú & Tài liệu cá nhân» — prefix `HKG_GCN_` — **118 TC**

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
SHEET: Ghi chú & Tài liệu cá nhân          prefix HKG_GCN          118 TC + 1 charter
│
├─ UC-01  Tài liệu cá nhân — danh sách, tìm, lọc (màn chờ + phòng) ....... 10
│  ├─ [CL]  Happy path & giao diện (mục 1, 15) ............................ 5
│  │   ├─ thanh_vien mở màn chờ → mục «Tài liệu cá nhân»: ô tìm, lọc Tổng | Đã duyệt | Từ chối | Chờ duyệt, Thêm tài liệu, Thêm nhóm tài liệu, icon Xem · Sửa · Xóa · Gửi Duyệt · Hủy Duyệt · Xem chú thích · Xem lý do từ chối · Thêm vào thư viện · Tải xuống — chép nguyên văn ... GCN_01 P0  ★happy · TLCNc_2 · [Spec UI cũ]
│  │   ├─ Trong phòng: icon Tài liệu → tab «Cá nhân» (lối vào Tài liệu cá nhân thấy ở chu_tri) → với thanh_vien có đủ control như TLCN_2; không có tab Cá nhân thì ghi đường mở thật ... GCN_02 P0  ★happy · TLCN_2 · [Observed KS 2026-10-08]: panel Tài liệu có tab Phiên họp / Cá nhân · [PENDING Q-HKG-165]
│  │   ├─ Danh sách gồm tài liệu đã đưa lên phiên (kèm trạng thái) + tài liệu chưa gửi của chính thanh_vien ... GCN_03 P1  TLCN_140
│  │   ├─ Tài liệu thêm ở màn chờ hiện trong phòng và ngược lại (cùng một kho) ... GCN_04 P1  [DT]  TLCN_140 · TLCNc_2
│  │   └─ Bố cục lưới / cây — ghi nhận lỗi UI #5209 còn hay hết ........... GCN_05 P3  TLCN_3 · [lỗi khách #5209]
│  ├─ [CL]  Ô tìm (2.6) ................................................... 2
│  │   ├─ Gõ «CN1» → ra CN1 kèm đường dẫn ................................. GCN_06 P1  ★happy · TLCN_6–13 · TLCN_36–43
│  │   └─ Gõ `</table>` → spec «không bị mã hóa khi view» — chấm theo mục 20 #3: hiển thị dạng text, không thực thi ... GCN_07 P2  TLCN_10 · mục 20 #3
│  └─ [DT]  Lọc trạng thái × từ khóa ...................................... 3
│      ├─ 4 tài liệu: chưa gửi, Chờ duyệt, Đã duyệt, Bị từ chối → mỗi lọc đúng 1 dòng, bộ lọc đang chọn nổi bật, Tổng hiện số 4 ... GCN_08 P1  TLCN_44–50 · TLCNc_42–49 · R-59
│      ├─ Lọc đang 0 kết quả → «Không có tài liệu»; màn chờ lọc Tổng = 0 vẫn hiện tên phiên / nội dung / chủ đề ... GCN_09 P2  TLCN_47 · TLCNc_47
│      └─ Lọc «Chờ duyệt» + từ khóa «CN» → giao hai điều kiện ............. GCN_10 P2  TLCN_48
│
├─ UC-02  Tài liệu cá nhân — thêm tài liệu, nhóm tài liệu ................ 11
│  ├─ [CL]  Thêm tài liệu (đủ biến thể upload ở UC «Phòng họp — thêm tài liệu phiên», ở đây chỉ chạy đại diện) ... 6
│  │   ├─ Màn chờ: thanh_vien chọn CĐ1 → Thêm tài liệu → thiết bị → `QA-AUTOTEST <MÃ> <RUN_ID> CN1.pdf` (1MB) → có trong Tài liệu cá nhân, chưa gửi; chu_tri KHÔNG thấy CN1 ở panel phiên ... GCN_11 P0  ★happy · TLCNc_50–63 · R-38
│  │   ├─ Trong phòng: thêm `… CN2.docx` → có trong Tài liệu cá nhân, chưa gửi ... GCN_12 P1  ★happy · TLCN_51–64
│  │   ├─ Từ thư viện (có quyền): chọn `… TV.pdf` → có trong Tài liệu cá nhân ... GCN_13 P1  TLCN_65–76 · D-15
│  │   ├─ Màn chờ: `.exe` bị chặn ......................................... GCN_14 P1  [EP]  TLCNc_56 · mục 10.1
│  │   ├─ Màn chờ: file 0 byte → «<tên file> không hợp lệ! Không thể tải lên», file khác cùng lô vẫn lên ... GCN_15 P1  [EG]  TLCNc_63
│  │   └─ Màn chờ: file 50MB + 1 byte bị chặn ............................. GCN_16 P1  [BVA]  TLCNc_57 · [PENDING Q-HKG-26]
│  └─ [CL]  Nhóm tài liệu (14) ............................................ 5
│      ├─ Màn chờ: Thêm nhóm tài liệu → popup nhập tên `QA-AUTOTEST <MÃ> <RUN_ID> NhomCN` → Lưu → nhóm hiện ... GCN_17 P1  ★happy · TLCNc_76–82
│      ├─ Màn chờ: tên nhóm trống → «Tên của nhóm tài liệu không được để trống» ... GCN_18 P2  TLCNc_76–82
│      ├─ Màn chờ: popup nhóm → Hủy / X → không tạo nhóm .................. GCN_19 P3  TLCNc_76–82
│      ├─ Trong phòng: Thêm nhóm → tự tạo «Nhóm tài liệu mới», lần 2 «Nhóm tài liệu mới (1)» (không popup) — ghi nhận khác màn chờ ... GCN_20 P2  TLCN_77–78 ↔ TLCNc_76 · [PENDING Q-HKG-159]
│      └─ Thêm 2 file vào nhóm → nhóm có đủ 2 file ........................ GCN_21 P2  TLCN_51–64
│
├─ UC-03  Tài liệu cá nhân — sửa, đổi tên ................................ 19
│  ├─ [BVA]  Độ dài tên tài liệu / tên nhóm (spec 256) .................... 4
│  │   ├─ Tên tài liệu 255 ký tự → lưu đủ 255 ............................. GCN_22 P1  TLCN_20 «giới hạn dưới 256» · [PENDING Q-HKG-131]
│  │   ├─ Tên tài liệu 256 ký tự → ghi nhận lưu đủ hay bị cắt ............. GCN_23 P1  TLCN_20 · [PENDING Q-HKG-131]
│  │   ├─ Tên tài liệu 257 ký tự → tự xóa ký tự sau 256, không báo lỗi .... GCN_24 P1  TLCN_20 · TLCNc_20
│  │   └─ Tên nhóm 257 ký tự (gõ) và dán chuỗi 300 ký tự → đều tự cắt còn 256 ... GCN_25 P2  TLCN_31 · TLCNc_31 · mục 2.1
│  ├─ [CL]  Tên tài liệu / tên nhóm (2.1) ................................. 8
│  │   ├─ Sửa tên CN1 thành `QA-AUTOTEST <MÃ> <RUN_ID> Báo cáo đã sửa` → Lưu → F5 vẫn tên mới ... GCN_26 P1  ★happy · TLCN_79–90
│  │   ├─ Tên trống → «Tên của tài liệu không được để trống» .............. GCN_27 P1  TLCN_14–24
│  │   ├─ Tên toàn khoảng trắng → «Tên của tài liệu không được để trống» ... GCN_28 P2  TLCN_14–24
│  │   ├─ Tên nhóm toàn khoảng trắng → «Tên của nhóm tài liệu không được để trống» ... GCN_29 P2  TLCN_25–35
│  │   ├─ Tên «  CN trim  » → lưu đã cắt khoảng trắng đầu/cuối ............ GCN_30 P3  TLCN_14–24
│  │   ├─ Tên `</table><b>x</b>` → hiển thị dạng text, không vỡ cây ....... GCN_31 P2  TLCN_21 · mục 20 #1
│  │   ├─ Đổi tên nhóm trùng nhóm khác → «Không thể cập nhật trùng tên nhóm tài liệu» ... GCN_32 P2  TLCN_86
│  │   └─ Sửa → Đóng / X / F5 → tên không đổi ............................. GCN_33 P3  TLCN_79–90
│  ├─ [CL]  Đổi tên inline (màn chờ) ...................................... 6
│  │   ├─ Đổi tên inline CN1 → tích V → tên mới, giữ đuôi .pdf ............ GCN_34 P1  TLCNc_95–113
│  │   ├─ Đổi tên inline → X → về tên cũ .................................. GCN_35 P2  TLCNc_95–113
│  │   ├─ Trùng tên khác đuôi (CN1.pdf ↔ CN1.docx) → cho phép ............. GCN_36 P3  TLCNc_100
│  │   ├─ Trùng tên cùng đuôi → popup «Cập nhật tên tệp: Tên tệp này đã tồn tại, bạn có muốn đổi tên thành <tên>_(1) không?» → Xác nhận → tên thêm «_(1)» ... GCN_37 P1  TLCNc_101
│  │   ├─ Popup trùng tên → X rồi Hủy → giữ tên cũ ........................ GCN_38 P2  TLCNc_103–104
│  │   └─ Xóa đuôi khi đổi tên («ảnh.png» → «ảnh») → ghi nhận hệ giữ đuôi hay không ... GCN_39 P2  TLCNc_102
│  └─ [CL]  Hạn truy cập khi sửa .......................................... 1
│      └─ Sửa CN1: Hạn truy cập = ngày mai → lưu; ngày hôm qua bị vô hiệu ... GCN_40 P2  [BVA]  TLCN_79–90 · TPTDt_58 · R-61
│
├─ UC-04  Tài liệu cá nhân — gửi duyệt, thu hồi .......................... 17
│  ├─ [ST]  Chưa gửi ──Gửi duyệt──► Chờ duyệt ............................. 7
│  │   ├─ Màn chờ: chọn CN1 (chưa gửi) → Gửi Duyệt → «Chờ duyệt», nút đổi thành «Hủy Duyệt»; chu_tri thấy CN1 «Chờ duyệt» ở panel phiên ... GCN_41 P0  ★happy · TLCNc_135–138 · R-38
│  │   ├─ Trong phòng: chưa chọn tài liệu thì không có nút Gửi duyệt; chọn CN2 → Gửi duyệt → «Chờ duyệt» ... GCN_42 P0  ★happy · TLCN_112 «nút hiện khi bấm vào tài liệu»
│  │   ├─ Gửi duyệt 1 file trong nhóm 2 file → chỉ file đó «Chờ duyệt» .... GCN_43 P2  TLCN_113
│  │   ├─ Gửi duyệt cả nhóm → mọi file «Chờ duyệt» ........................ GCN_44 P1  TLCN_114
│  │   ├─ Thêm file thứ 3 vào nhóm đã gửi → file mới cũng «Chờ duyệt» ..... GCN_45 P2  TLCN_115
│  │   ├─ Bấm Gửi duyệt 2 lần nhanh → chu_tri chỉ thấy 1 bản CN1 «Chờ duyệt» ... GCN_46 P2  [EG]  mục 13.1
│  │   └─ Người duyệt nhận «Bạn có tài liệu mới cần duyệt!» — ghi nhận kênh và chữ ... GCN_47 P2  Note demo QTTL 04.10.2024 · [PENDING Q-HKG-134]
│  ├─ [ST]  Thu hồi (Hủy Duyệt) ........................................... 6
│  │   ├─ Chờ duyệt → Thu hồi → về chưa gửi; chu_tri không còn thấy CN1 ở panel phiên ... GCN_48 P1  TLCN_116 · TLCNc_139–142
│  │   ├─ Bị từ chối → Thu hồi → về chưa gửi; ghi nhận nút Gửi duyệt sau thu hồi ... GCN_49 P2  TLCN_116–122
│  │   ├─ Đã duyệt → Thu hồi → chờ chu_tri / thu_ky đồng ý; chu_tri đồng ý → CN1 rời phiên ... GCN_50 P1  TLCN_117 · Tài liệu cá nhân R154 · [PENDING Q-HKG-160]
│  │   ├─ Đã duyệt → Thu hồi → chu_tri từ chối → CN1 giữ «Đã duyệt» trong phiên ... GCN_51 P1  TLCN_118 · Tài liệu cá nhân R155 · [PENDING Q-HKG-160]
│  │   ├─ Màn chờ: Đã duyệt → Hủy Duyệt — ghi nhận có bước chờ đồng ý không ... GCN_52 P2  TLCNc_139–142 (không nhắc) · [PENDING Q-HKG-160]
│  │   └─ Bị từ chối kèm lý do `QA-AUTOTEST <MÃ> <RUN_ID> lý do` → bấm «?» → đúng lý do ... GCN_53 P1  TLCN_123 · TLCNc_143
│  └─ [ST]  Chuyển trạng thái không hợp lệ / chưa rõ ...................... 4
│      ├─ CN1 Đã duyệt → không có nút Gửi duyệt ........................... GCN_54 P2  mục 16
│      ├─ CN1 Chờ duyệt → Sửa / Đổi tên → ghi nhận được hay bị khóa ....... GCN_55 P2  [EG]  README §4.2 «thu hồi để sửa»
│      ├─ CN1 Bị từ chối → Gửi duyệt lại không qua thu hồi → ghi nhận ..... GCN_56 P2  README §4.2 · [PENDING Q-HKG-160]
│      └─ Phiên Đã kết thúc → Gửi duyệt tài liệu cá nhân → ghi nhận ....... GCN_57 P2  D-09 · [PENDING Q-HKG-163]
│
├─ UC-05  Tài liệu cá nhân — xóa ......................................... 9
│  ├─ [DT]  Trạng thái × xóa .............................................. 5
│  │   ├─ CN1 chưa gửi → Xóa → popup «Bạn có chắc chắc muốn xóa: <tên>» → Xóa → mất khỏi Tài liệu cá nhân ... GCN_58 P1  ★happy · TLCN_124 · TLCNc_144–151
│  │   ├─ CN1 Chờ duyệt → Xóa → spec: mất khỏi Tài liệu cá nhân, CÒN ở panel phiên — đối chiếu README «phải thu hồi trước» ... GCN_59 P1  TLCN_125 ↔ README §4.2 · [PENDING Q-HKG-161]
│  │   ├─ CN1 Đã duyệt → Xóa → spec: mất khỏi Tài liệu cá nhân, còn ở phiên ... GCN_60 P1  TLCN_126 · [PENDING Q-HKG-161]
│  │   ├─ CN1 Bị từ chối → Xóa → mất ...................................... GCN_61 P2  TLCN_127 · README §4.2
│  │   └─ Xóa nhóm 2 file (chưa gửi) → nhóm và file mất ................... GCN_62 P2  TLCN_124–131
│  └─ [CL]  Popup xác nhận xóa (14) ....................................... 4
│      ├─ Popup xóa → Hủy → còn nguyên .................................... GCN_63 P2  TLCN_130
│      ├─ Popup xóa → X → còn nguyên ...................................... GCN_64 P3  TLCN_131
│      ├─ Popup xóa → Esc / bấm ra ngoài — ghi nhận ....................... GCN_65 P3  [PENDING Q-HKG-68]
│      └─ Nội dung popup nêu đúng tên tài liệu đang xóa; ghi nhận chính tả «chắc chắc» ... GCN_66 P3  TLCN_124 · mục 20 #11
│
├─ UC-06  Ghi chú cá nhân — thêm, sửa, xóa ............................... 22
│  ├─ [CL]  Happy path & giao diện (mục 1) ................................ 6
│  │   ├─ thanh_vien trong phòng bấm icon Ghi chú → panel «Ghi chú»: ô «Tìm kiếm ghi chú», Tiêu đề ghi chú, Nội dung ghi chú, nút Gửi, danh sách có Xem · Chỉnh sửa · Xóa — chép nguyên văn ... GCN_67 P0  ★happy · GC_3 · GC_5 · [Spec UI cũ]
│  │   ├─ Nội dung `QA-AUTOTEST <MÃ> <RUN_ID> ghi chú 1` → Gửi → ghi chú hiện ở danh sách; F5 vẫn còn ... GCN_68 P0  ★happy · GC_25
│  │   ├─ Nội dung → nhấn Enter → thêm như bấm Gửi ........................ GCN_69 P2  GC_25
│  │   ├─ chu_tri, thu_ky, ho_tro mỗi người thêm 1 ghi chú → mỗi người chỉ thấy ghi chú của mình ... GCN_70 P1  [AUTHZ]  GC_1 · README thuật ngữ «chỉ mình thấy»
│  │   ├─ Ghi chú 1.000 ký tự → danh sách rút gọn kèm «Xem thêm», bấm hiện đủ ... GCN_71 P3  GC_45
│  │   └─ Rời phòng rồi vào lại → ghi chú còn; mở phòng phiên khác → không thấy ghi chú phiên này — ghi nhận phạm vi ... GCN_72 P2  GC_1 · [PENDING Q-HKG-157]
│  ├─ [CL]  Ô Nội dung ghi chú (2.10) ..................................... 9
│  │   ├─ Để trống → GC_14 «không bắt buộc» ↔ GC_26 «Gửi mờ + Nội dung ghi chú không được để trống» — ghi nhận ... GCN_73 P1  GC_14 ↔ GC_26 · [PENDING Q-HKG-156]
│  │   ├─ Toàn khoảng trắng → như để trống ................................ GCN_74 P2  GC_20 · [PENDING Q-HKG-156]
│  │   ├─ «  ghi chú trim  » → lưu đã cắt khoảng trắng đầu/cuối ........... GCN_75 P3  GC_20
│  │   ├─ Có dấu, số, `!@#$%^&*()` → lưu và hiển thị đúng ................. GCN_76 P2  GC_13–22
│  │   ├─ `</table><b>x</b>` → hiện dạng text ............................. GCN_77 P2  GC_19 · mục 20 #1
│  │   ├─ Shift+Enter xuống dòng (Enter = Gửi) → ghi nhận nhập nhiều dòng được không ... GCN_78 P3  [EG]  GC_25 · mục 2.10
│  │   ├─ 5.000 ký tự → ghi nhận lưu đủ / cắt / báo lỗi (5.000 là mẫu thăm dò, không phải ngưỡng) ... GCN_79 P2  [BVA]  GC_18 «không giới hạn» · ⚠0 · [PENDING Q-HKG-117]
│  │   ├─ Hai ghi chú trùng nội dung → cho phép ........................... GCN_80 P3  GC_22
│  │   └─ Emoji «Ghi chú 📝» — ghi nhận .................................... GCN_81 P3  R-36 · [PENDING Q-HKG-85]
│  ├─ [CL]  Ô Tiêu đề ghi chú ............................................. 2
│  │   ├─ Ô Tiêu đề ghi chú có trên UI không; nhập `QA-AUTOTEST <MÃ> <RUN_ID> TĐ` → hiện ở danh sách — ghi nhận ... GCN_82 P2  GC_3 · [PENDING Q-HKG-157]
│  │   └─ Tiêu đề trống, tiêu đề 300 ký tự — ghi nhận ..................... GCN_83 P3  ⚠0 · [PENDING Q-HKG-157]
│  ├─ [CL]  Sửa ghi chú ................................................... 3
│  │   ├─ Chỉnh sửa → nội dung mới → V (lần 2: Enter) → hiện nội dung mới, F5 còn ... GCN_84 P1  ★happy · GC_30
│  │   ├─ Chỉnh sửa → X → giữ nội dung cũ ................................. GCN_85 P2  GC_31 · GC_34
│  │   └─ Xóa hết nội dung khi sửa → không lưu rỗng — ghi nhận chữ ........ GCN_86 P2  GC_33 · [PENDING Q-HKG-156]
│  └─ [CL]  Xóa ghi chú (14) .............................................. 2
│      ├─ Xóa → popup «Bạn có chắc chắn muốn xóa <tên ghi chú>?» → Xóa → mất, F5 không còn ... GCN_87 P1  ★happy · GC_37–38
│      └─ Popup → Hủy → còn (kỳ vọng GC_41 viết ngược — ghi nhận) ......... GCN_88 P2  GC_41 · [Spec UI cũ]
│
├─ UC-07  Ghi chú cá nhân — tìm kiếm ..................................... 7
│  └─ [CL]  Ô «Tìm kiếm ghi chú» (2.6) .................................... 7
│      ├─ 3 ghi chú «… Alpha», «… Beta», «… Gamma» → gõ «Beta» → chỉ Beta ... GCN_89 P1  ★happy · GC_23
│      ├─ Ghi chú: gõ «khongco123» → «Không có giá trị hợp lệ» ............ GCN_90 P2  GC_24 · [PENDING Q-HKG-107]
│      ├─ Gõ «beta» → ra Beta (không phân biệt HOA/thường) ................ GCN_91 P2  GC_6–12
│      ├─ Gõ «Kết luận» (có dấu) → ra đúng ghi chú ........................ GCN_92 P3  GC_6–12
│      ├─ Gõ `%^&*()` rồi `</table>` → không lỗi, không thực thi .......... GCN_93 P2  GC_6–12 · mục 20 #3
│      ├─ Gõ «  Beta  » → như «Beta» ...................................... GCN_94 P3  GC_6–12
│      └─ Tìm theo tiêu đề ghi chú ........................................ GCN_95 P3  GC_1 · [PENDING Q-HKG-157]
│
├─ UC-08  Ghi chú cá nhân — đồng bộ chú thích PDF ........................ 11
│  ├─ [ST]  Chú thích PDF → ghi chú ....................................... 6
│  │   ├─ Mở TL1.pdf (Đã duyệt) → thêm chú thích trang 2 `QA-AUTOTEST <MÃ> <RUN_ID> CT` → «Lưu và Đồng bộ» → panel Ghi chú có mục: tên file, trang 2, nội dung, Xem · Sửa · Xóa ... GCN_96 P0  ★happy · GC_29 · Note TL 09-08-2024 (biên bản: comment PDF chưa chạy)
│  │   ├─ Chú thích → chỉ «Lưu» → không có trong Ghi chú .................. GCN_97 P1  GC_36 · TLCN_132
│  │   ├─ Sửa chú thích trong PDF + «Lưu và đồng bộ» → ghi chú cập nhật ... GCN_98 P1  GC_35
│  │   ├─ Xóa chú thích trong PDF + «Lưu và đồng bộ» → ghi chú mất ........ GCN_99 P1  GC_42
│  │   ├─ Xóa chú thích trong PDF + chỉ «Lưu» → ghi chú còn ............... GCN_100 P2  GC_43
│  │   └─ Chú thích trên PDF của Tài liệu cá nhân: «Lưu» / «Lưu và đồng bộ» ... GCN_101 P2  TLCN_132–133 · TLCNc_152–153
│  └─ [ST]  Ghi chú → chú thích PDF ....................................... 5
│      ├─ Sửa ghi chú gốc PDF trong panel → mở PDF thấy chú thích đã đổi ... GCN_102 P1  GC_32
│      ├─ Xóa ghi chú gốc PDF → chú thích trong PDF mất ................... GCN_103 P1  GC_39
│      ├─ Xem ghi chú gốc PDF → mở TL1.pdf đúng trang 2 ................... GCN_104 P1  GC_44
│      ├─ chu_tri xóa TL1 khỏi phiên → ghi chú còn, hiện «<tên> (Đã bị xóa)», chỉ còn Sửa · Xóa ... GCN_105 P1  GC_40 (Ghi chú R61)
│      └─ ho_tro mở cùng TL1.pdf → không thấy chú thích của thanh_vien .... GCN_106 P0  [AUTHZ]  README thuật ngữ «Ghi chú cá nhân — chỉ mình thấy»
│
├─ UC-09  An toàn thông tin — tài liệu cá nhân, ghi chú .................. 7
│  └─ [EG]  IDOR, XSS, phiên đăng nhập (19) — chỉ chạy khi gọi tên lane security ... 7
│      ├─ thanh_vien gọi API đọc / sửa / xóa ghi chú của ho_tro (id lấy từ phiên đăng nhập ho_tro) → 4xx (kỳ vọng 403), KHÔNG 2xx; lỡ 2xx thì hoàn nguyên, ghi Failed ... GCN_107 P0  mục 19 · R-60 · R-33 · [security]
│      ├─ thanh_vien gọi API tải tài liệu cá nhân chưa gửi của ho_tro → 4xx, KHÔNG 2xx ... GCN_108 P0  mục 19 · R-60 · [security]
│      ├─ thanh_vien gọi API Thu hồi / Xóa tài liệu cá nhân của ho_tro → 4xx; lỡ 2xx thì ghi Failed ... GCN_109 P0  R-60 · [security]
│      ├─ thanh_vien gọi API Gửi duyệt vào phiên mình không là thành phần → 4xx ... GCN_110 P1  R-60 · [security]
│      ├─ Nội dung ghi chú `<img src=x onerror="document.title='XSS'">` → title không đổi khi hiện ở danh sách và khi «Xem thêm» ... GCN_111 P1  mục 19 · R-19 · [security]
│      ├─ Tên tài liệu cá nhân chứa payload XSS → không thực thi ở cây màn chờ, phòng và panel phiên của chu_tri sau khi gửi duyệt ... GCN_112 P1  mục 19 · R-19 · [security]
│      └─ Chưa đăng nhập gọi API danh sách ghi chú → 401 / chuyển đăng nhập, không lộ dữ liệu ... GCN_113 P1  mục 19 · [security]
│
├─ UC-10  Bổ sung sau review Jordan W4 (R-64 — nối cuối, không đánh lại ID) ... 5
│  └─ [CL]  TC phát sinh do QA chọn 2026-10-08 ............................ 5
│      ├─ chu_tri trong phòng phiên Công bố: thêm, sửa, xóa ghi chú cá nhân — happy path không vướng L-02 ... GCN_114 P0  ★happy · GC_25 · [Jordan W4 #92]
│      ├─ chu_tri trong phòng phiên Công bố: tab «Cá nhân» thêm tài liệu → chưa gửi; lọc «Đã duyệt» → «Không có tài liệu»; tab «Phiên họp» không có ... GCN_115 P1  TLCN_47 · TLCN_51–64 · [Jordan W4 #92] · [Jordan W4 #111]
│      ├─ Màn chờ: tài liệu cá nhân đúng 52.428.800 B — chỉ ghi nhận nhận / chặn, chữ thông báo, mã HTTP ... GCN_116 P2  [BVA]  TLCNc_57 · [PENDING Q-HKG-26] · [Jordan W4 #99]
│      ├─ thanh_vien gọi API đổi tên tài liệu cá nhân của ho_tro → 4xx (kỳ vọng 403), KHÔNG 2xx; tên của ho_tro giữ nguyên ... GCN_117 P0  [EG]  mục 19 · R-60 · R-33 · [security] · [Jordan W4 TC phát sinh]
│      └─ Hai tab cùng phòng cùng sửa một ghi chú → còn đúng 1 ghi chú, không ghép, không nhân bản — ghi nhận bản nào thắng ... GCN_118 P2  [EG]  [Jordan W4 TC phát sinh]
│
└─ [ET]  Charter ET-W4-GCN · tìm lối vào Tài liệu cá nhân thật trong phòng, sửa ghi chú ở 2 tab cùng phòng, chú thích PDF rồi xóa tài liệu gốc · 45 phút
```

### 6.3 Ma trận phủ theo kỹ thuật

<!-- TECH_GCN -->
| UC | EP | BVA | DT | ST | EG | CL | AUTHZ | ET |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| UC-01 Tài liệu cá nhân — danh sách, tìm, lọc (màn chờ + phòng) | – | – | 4 | – | – | 6 | – | 1 (cả sheet) |
| UC-02 Tài liệu cá nhân — thêm tài liệu, nhóm tài liệu | 1 | 1 | – | – | 1 | 8 | – | – |
| UC-03 Tài liệu cá nhân — sửa, đổi tên | – | 5 | – | – | – | 14 | – | – |
| UC-04 Tài liệu cá nhân — gửi duyệt, thu hồi | – | – | – | 15 | 2 | – | – | – |
| UC-05 Tài liệu cá nhân — xóa | – | – | 5 | – | – | 4 | – | – |
| UC-06 Ghi chú cá nhân — thêm, sửa, xóa | – | 1 | – | – | 1 | 19 | 1 | – |
| UC-07 Ghi chú cá nhân — tìm kiếm | – | – | – | – | – | 7 | – | – |
| UC-08 Ghi chú cá nhân — đồng bộ chú thích PDF | – | – | – | 10 | – | – | 1 | – |
| UC-09 An toàn thông tin — tài liệu cá nhân, ghi chú | – | – | – | – | 7 | – | – | – |
| UC-10 Bổ sung sau review Jordan W4 (R-64 — nối cuối, không đánh lại ID) | – | 1 | – | – | 2 | 2 | – | – |
<!-- /TECH -->

### 6.4 Bảng happy path

| UC | Hình thức nhập | Vai trò | CB | ĐD | HT | Lá ★ |
|---|---|---|---|---|---|---|
| Tài liệu cá nhân — danh sách | mở mục | thanh_vien | ✓ (TLP_138) | ✓ (TLP_139) | — | TLP_138, TLP_139 |
| Tài liệu cá nhân — thêm | chọn file; popup tên nhóm | thanh_vien | ✓ (GCN_04, GCN_10) | ✓ (GCN_05) | — | GCN_04, GCN_05, GCN_10 |
| Tài liệu cá nhân — sửa | popup sửa; đổi tên inline | thanh_vien | ✓ (GCN_27) | ✓ (GCN_19) | — | GCN_19 |
| Tài liệu cá nhân — gửi duyệt | nút Gửi Duyệt | thanh_vien | ✓ (GCN_34) | ✓ (GCN_35) | ⚠ (GCN_50) | GCN_34, GCN_35 |
| Tài liệu cá nhân — xóa | nút Xóa + popup | thanh_vien | ✓ | ✓ | — | GCN_51 |
| Ghi chú — thêm / sửa / xóa | gõ + Gửi / Enter; V; popup | thanh_vien | ✓ | ✓ | ⚠ | GCN_60, GCN_61, GCN_77, GCN_80 |
| Ghi chú — tìm | gõ từ khóa | thanh_vien | — | ✓ | — | GCN_82 |
| Ghi chú — đồng bộ PDF | chú thích + «Lưu và Đồng bộ» | thanh_vien | — | ✓ | — | GCN_89 |

### 6.5 Ma trận control

| Control | Mặc định | Hợp lệ điển hình | Biến thể hợp lệ | Không hợp lệ | Biên |
|---|---|---|---|---|---|
| Tên tài liệu / tên nhóm (popup sửa) | tên cũ | `QA-AUTOTEST …` GCN_19 | khoảng trắng đầu / cuối GCN_23 · `</table>` GCN_24 | trống GCN_20 · toàn khoảng trắng GCN_21, GCN_22 · trùng nhóm GCN_25 | 255 / 256 / 257 GCN_15–GCN_17 · dán 300 GCN_18 — Q-HKG-131 |
| Đổi tên inline (màn chờ) | tên cũ | tên mới + V GCN_27 | trùng khác đuôi GCN_29 | trùng cùng đuôi → popup GCN_30 | xóa đuôi GCN_32 |
| Hạn truy cập (tài liệu cá nhân) | trống | ngày mai GCN_33 | — | hôm qua bị vô hiệu GCN_33 | – |
| Nút Gửi duyệt / Hủy Duyệt | ẩn khi chưa chọn GCN_35 | gửi 1 file GCN_34, GCN_35 | gửi nhóm GCN_37 · file trong nhóm GCN_36 | Đã duyệt không có Gửi GCN_47 | bấm 2 lần nhanh GCN_39 |
| Popup xác nhận xóa | đóng | Xóa GCN_51, GCN_80 | — | Hủy GCN_56, GCN_81 · X GCN_57 | Esc / ngoài GCN_58 (Q-HKG-68) |
| Ô Nội dung ghi chú | rỗng | `QA-AUTOTEST … ghi chú 1` + Gửi GCN_61 | Enter GCN_62 · ký tự đặc biệt GCN_69 · trùng GCN_73 · khoảng trắng đầu / cuối GCN_68 | trống GCN_66 · toàn khoảng trắng GCN_67 · `</table>` GCN_70 · XSS GCN_104 | 1.000 ký tự «Xem thêm» GCN_64 · 5.000 GCN_72 ⚠0 Q-HKG-117 · Shift+Enter GCN_71 · emoji GCN_74 |
| Ô Tiêu đề ghi chú | có hay không — Q-HKG-157 | GCN_75 | — | trống GCN_76 | 300 ký tự GCN_76 ⚠0 |
| Ô «Tìm kiếm ghi chú» | rỗng | «Beta» GCN_82 | HOA GCN_84 · có dấu GCN_85 · khoảng trắng GCN_87 | `%^&*()` + `</table>` GCN_86 | không kết quả GCN_83 |
| Chú thích PDF (Lưu / Lưu và Đồng bộ) | — | Lưu và Đồng bộ GCN_89 | sửa GCN_91 · xóa GCN_92 | chỉ Lưu GCN_90, GCN_93 | tài liệu gốc bị xóa GCN_98 |

---

## 7. Ranh giới giữa 5 sheet & ngoài phạm vi

| Luồng / control | Tài liệu phiên - Chủ đề, duyệt | Tài liệu phiên - Tệp, nhóm | Quản trị phiên | Trong phiên - Tài liệu | Ghi chú & Tài liệu cá nhân |
|---|---|---|---|---|---|
| Chủ đề, người chuẩn bị, người duyệt, Tự động duyệt, đồng bộ | **chủ** | — | tiền đề; kiểm **hiệu lực** (QTP_06–08, 69) | smoke chủ đề trong phòng (UC-06); đọc hiệu ứng TLP_54, TLP_56, TLP_57 | — |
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
| TLC-1 | Gộp TLPH_171–270 (phần Chỉnh sửa) vào lá Thêm mới; form Chỉnh sửa chỉ giữ phần khác (TLC_02, TLC_19, TLC_41–TLC_43, TLC_92) | 100 hàng lặp nguyên văn phần Thêm mới |
| TLC-2 | Không sinh lá 255 ký tự cho Tên chủ đề / Tên nhóm (chỉ 256 / 257) | 256 là mốc spec |
| TLC-3 | Không sinh lá độ dài từ khóa ở ô tìm chủ đề / tìm người duyệt | Q-HKG-77 đã hỏi chung |
| TLC-4 | Gộp «Không trùng» + «Không tìm thấy» ở Người duyệt chủ đề TLC_58 / Người chuẩn bị TLC_64; gộp bấm nhanh + Space ở toggle TLC_77 | cùng kiểu control đã kiểm đủ ở người duyệt chung / TSP_108–109 |
| TLC-5 | Gộp Esc / bấm ra ngoài của mọi popup trong tab vào TLT_34 | Q-HKG-68 chung |
| TLC-6 | Bỏ mất mạng giữa lúc upload, hủy hộp chọn file của hệ điều hành, Hủy popup xóa tài liệu | khó tái lập trên UI; popup xác nhận đã kiểm ở TLC_15 |
| TLC-7 | **Giữ riêng** từng đuôi file sai (TLT_05–TLT_09) | R-51 — mỗi giá trị sai một case |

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
| TLP-2 | Gộp Xem + Tải xuống màn chờ vào TLP_13; tải xuống trùng giữa màn chờ và phòng giữ bản phòng TLP_124 | cùng màn, cùng tiền đề |
| TLP-3 | Gộp icon không tooltip vào TLP_16; F5 giữ lọc vào TLP_42; «bộ lọc nổi bật» vào GCN_01; «chưa chọn → nút mờ» vào GCN_35 | quan sát / cùng thao tác |
| TLP-4 | Bỏ «Tài liệu không công khai» ở phòng | không có nguồn spec cho UI mới; truy cập phủ ở TLP_05, TLP_31 |
| TLP-5 | Bỏ khoảng trắng đầu / cuối ở tìm (UC-03), Telex (đưa vào tiền đề GO — R-68) | phủ ở TLP_12 |
| TLP-6 | Bỏ `.gif` | cùng Q-HKG-129 với csv; khôi phục khi có trả lời |
| TLP-7 | Bỏ đổi tên trùng → popup, Sửa → Đóng / X ở UC-05 | phủ ở GCN_30, GCN_26 (cùng trình sửa) |
| TLP-8 | Kéo thả sắp xếp chủ đề (R117), đóng X / Esc trình xem, «1 file không có < >» → chuyển vào charter | report không có kỳ vọng / P3 |
| TLP-9 | Bỏ trùng tên `_(1)` và 50 file ở màn chờ | phủ ở TLP_67, TLP_65 (cùng thành phần upload) |
| TLP-10 | Gộp dán 300 ký tự vào GCN_18; bỏ emoji, `javascript:` ở tên tài liệu cá nhân | cùng quy tắc cắt 256; emoji phủ TLP_92, GCN_74; XSS phủ GCN_105 |
| TLP-11 | Bỏ «truy cập thêm ho_tro» khi sửa; bỏ toggle «chuẩn bị sau công bố» ở UC-13 | cấu hình truy cập thuộc sheet 10; toggle phủ ở TLP_58 |
| TLP-12 | Ghi chú: bỏ 6 ghi chú cuộn, dán 300, Telex, «Chỉnh sửa → Enter», Esc popup (giữ 1 chỗ GCN_58); bỏ dán, `%` / `_` ở tìm ghi chú (phủ TLP_44) | P3 trùng lặp |
| TLP-13 | Bỏ đăng xuất ở tab khác; bỏ GC_28 lỗi hệ thống khi thêm ghi chú | phiên đăng nhập kiểm ở wave 1; không kích hoạt được từ UI (R-03) |

---

## 9. Tổng

Tài liệu phiên - Chủ đề, duyệt 102 · Tài liệu phiên - Tệp, nhóm 107 · Quản trị phiên 106 · Trong phiên - Tài liệu 144 · Ghi chú & Tài liệu cá nhân 118 · **tổng 577 TC + 5 charter**. Priority: P0 47 · P1 201 · P2 240 · P3 89. Ghi nhận/PENDING 190 · ⚠0 15 · lane security 47 · có Observed 26.

## 10. ⚠ CHỖ HỞ — câu hỏi mới (nối tiếp Q-HKG-128)

Ba bản phân tích sinh 47 câu tạm; gộp các câu trùng giữa sheet còn **37 câu Q-HKG-129…165**. Gộp: định dạng (TLC-1 ≡ TLP-14) · số file / tổng dung lượng / tên file (TLC-2 ≡ TLP-8) · độ dài tên tài liệu (TLC-5 ≡ TLP-7) · kiểm nội dung / 0 byte (TLC-3 ≡ TLP-9) · hạn truy cập (TLC-4 ≡ QTP-8 ≡ TLP-13) · thông báo (TLC-14 ≡ QTP-5 ≡ TLP-15) · luồng duyệt chồng (TLC-7 ≡ TLP-4) · chuyển trạng thái ngoài luồng chính (TLC-15 ≡ QTP-4). **Đã ghi vào `pending/README.md` 2026-10-08** (sau khi QA chốt Jordan W4), kèm **Q-HKG-166** mở mới từ Jordan W4 #55 (HKG_QTP_25).

| Q | Câu hỏi | Ảnh hưởng | Hỏi ai |
|---|---|---|---|
| Q-HKG-129 | Danh sách định dạng tải lên chính thức cho tài liệu phiên (form phiên, màn chờ, trong phòng), tài liệu cá nhân và nhóm tài liệu? Spec mâu thuẫn: TLPH_77 «doc, docx, xls, xlsx, pdf, img, video» ≠ TLPH_105 (nhóm) «doc, docx, xls, xlsx, pdf» ≠ TLPH_139 / TLCN_57 17 đuôi (có txt, ppt, pptx, svg, webp, mov, mp3). «img» không phải đuôi thật — gồm những đuôi nào? csv, gif, zip có được không? | TLT_03, TLT_08, TLT_09, TLT_55, TLP_72, TLP_76, TLP_77 · 7 TC | BA |
| Q-HKG-130 | Số file tối đa mỗi lần chọn / mỗi chủ đề, tổng dung lượng một lô và độ dài tối đa tên file khi tải lên? TLCN_53 ghi «không giới hạn» (spec thử 50 file), TLCN_62 «theo cấu hình thiết bị» — không nguồn nào ra số. | TLT_21, TLT_22, TLT_23, TLP_65, TLP_90 · 5 TC | PO / Dev |
| Q-HKG-131 | Độ dài tối đa tên tài liệu (popup Sửa, đổi tên inline) và tên nhóm tài liệu cá nhân: «giới hạn dưới 256 kí tự» (TLCN_14–35) là tối đa 255 hay 256? Vượt thì tự cắt (TLCN_20) hay báo «Không được dài quá 256 ký tự!» như tên chủ đề / tên nhóm ở form phiên (TLPH_54)? Tên tài liệu ở form phiên có giới hạn không? | TLT_29, TLT_41, TLP_99, TLP_144, GCN_22, GCN_23 · 6 TC | BA / Dev |
| Q-HKG-132 | Server kiểm định dạng theo nội dung (magic bytes) hay chỉ theo đuôi (exe đổi thành .pdf)? Có quét virus không? File 0 byte ở form phiên có bị chặn như trong phòng (TLCN_64 «Ten_file không hợp lệ! Không thể tải lên») không? PDF hỏng xử lý thế nào? | TLT_12, TLT_99, TLP_80, TLP_88 · 4 TC | Dev |
| Q-HKG-133 | Hạn truy cập tài liệu: (a) ngày sớm nhất chọn được là hôm nay (TLPH_93 «từ ngày hiện tại») hay sau ngày phiên họp (TLPH_95)? (b) hết hạn tính từ đầu hay cuối ngày? (c) hết hạn thì người dự còn thấy / mở / tải không; ai còn thấy và ở màn nào (Note demo 11.10.2024 chỉ nói người sửa hạn thấy ở màn quản trị)? | TLT_49, TLT_50, TLT_52, QTP_67, TLP_32 · 5 TC | BA |
| Q-HKG-134 | Thông báo về tài liệu: khi gán người chuẩn bị, khi có tài liệu mới cần duyệt («Bạn có tài liệu mới cần duyệt!» — Note demo 04.10.2024), khi gửi duyệt / duyệt / từ chối / thu hồi — kênh nào (chuông, email, app), chữ chính xác, gửi lúc Lưu hay lúc Công bố? Người chuẩn bị có nhận kết quả duyệt không? | TLC_65, TLC_88, QTP_42, GCN_47 · 4 TC | BA |
| Q-HKG-135 | Nhập thẻ HTML ở Tên chủ đề / Tên nhóm / ô tìm người duyệt: spec TLPH_23, TLPH_51 ghi «báo lỗi»; checklist mục 20 #1 (đã dùng ở wave 3) là lưu và hiển thị dạng text. Chấm theo bên nào? | TLC_29, TLC_50, TLT_63 · 3 TC | BA |
| Q-HKG-136 | Luồng duyệt khi cấu hình chồng nhau: (a) «Tự động duyệt» Bật mà vẫn có người duyệt chung — tài liệu có qua người duyệt chung không (TLPH_47, Note 02/08 nói không; TLPH_13 nói phải qua)? (b) Tắt mà không chọn người duyệt nào — tài liệu ở trạng thái gì? (c) Bật lại thì người duyệt chủ đề đã chọn bị xóa không? (d) Thành viên thêm tài liệu trong phòng vào chủ đề bật Tự động duyệt, hoặc chính người duyệt thêm tài liệu — trạng thái ban đầu là gì (TPTDt_89, TPTDt_116)? | TLC_75, TLC_79, TLC_83, TLP_54, TLP_57 · 5 TC | BA |
| Q-HKG-137 | Tải lên file trùng tên với file đã có trong cùng chủ đề ở form phiên: ghi đè, tự thêm «_(1)» như trong phòng (TLCN_61), hay báo lỗi? | TLT_25 · 1 TC | BA |
| Q-HKG-138 | Xóa chủ đề đang có tài liệu: tài liệu xóa hẳn hay xóa mềm? Chủ đề có tài liệu Đã duyệt trên phiên đã Công bố có được xóa không? (TLPH_271–276 chỉ thử chủ đề không nói có tài liệu.) | TLC_16, TLC_17 · 2 TC | BA |
| Q-HKG-139 | Chữ đúng trên UI: «Tài liệu phiên họp» (thêm mới, TLPH_9) hay «Tài liệu họp» (chỉnh sửa, TLPH_172); «Tự động duyệt» hay «Tự động duyệt tài liệu»; «Người duyệt chủ đề» hay «Người duyệt tài liệu của chủ đề này» (Note TL 09-08-2024)? | TLC_02, TLC_03 · 2 TC | BA |
| Q-HKG-140 | Hai hàng không mã TLPH R65, R66 (report «Tài liệu phiên họp») bỏ trống kỳ vọng — kiểm điều gì? | TLC_93 · 1 TC | QA khách |
| Q-HKG-141 | Công tắc «Chuẩn bị tài liệu sau khi công bố» Bật: trước Công bố người chuẩn bị bị chặn bằng cách nào (ẩn nút, báo lỗi, API từ chối)? Có áp cho chu_tri, admin không? (README §4.1 chỉ nêu kết quả.) | TLC_96 · 1 TC | BA / Dev |
| Q-HKG-142 | Tìm theo tên tài liệu / tên nhóm ở tab Tài liệu form phiên (biên bản 09-08-2024 bổ sung) có trong bản build không? Report chỉ có tìm theo tên chủ đề. | TLC_40 · 1 TC | BA |
| Q-HKG-143 | Chuyển trạng thái tài liệu ngoài luồng Chờ duyệt → Đã duyệt / Bị từ chối: (a) Bị từ chối → Đã duyệt; (b) Đã duyệt → Từ chối / Hủy duyệt («Phân tích nghiệp vụ» có «Hủy duyệt»); (c) duyệt hàng loạt khi lẫn trạng thái; (d) người chuẩn bị xóa tài liệu Đã duyệt (README §4.2: chỉ xóa khi chưa gửi / thu hồi / bị từ chối); (e) sửa tên / tải lại tài liệu Đã duyệt hoặc Bị từ chối có về Chờ duyệt không; (f) người duyệt còn xem tài liệu không công khai sau khi đã duyệt không? | TLC_86, TLT_45, QTP_40, QTP_41, QTP_59, QTP_71, QTP_73 · 7 TC | BA |
| Q-HKG-144 | Nhóm tài liệu ở form phiên: Hủy popup có hiện toast «Lưu nhóm tài liệu không thành công» (TLPH_108 — bất thường cho thao tác Hủy)? Nhóm rỗng lưu được không? Trùng tên nhóm trong cùng chủ đề có bị chặn không? | TLT_54, TLT_56, TLT_64 · 3 TC | BA |
| Q-HKG-145 | Chọn tài liệu từ thư viện cá nhân là sao chép hay liên kết? Xóa file gốc trong thư viện thì tài liệu phiên còn không? | TLT_35 · 1 TC | Dev |
| Q-HKG-146 | Người duyệt tài liệu, người chuẩn bị tài liệu, QL lịch của đơn vị được gán chuẩn bị / duyệt vào tab Tài liệu của panel Quản trị bằng đường nào (nút Quản trị, thông báo, danh sách phiên)? Có thấy tab Thành phần / Phiếu không? «Người quản trị», «Cấu hình phiên họp» ở MHQT_1 ứng với vai trò / quyền nào trên iMeeting? (MHQT_1 không liệt kê họ; QTTL_1–4 «vào màn hình quản trị > Tài liệu»; Note demo 04.10.2024 «vào từ thông báo / danh sách phiên»; Observed 2026-10-06 nguoi_duyet_tl không thấy phiên.) | QTP_06, QTP_07, QTP_08, QTP_36, QTP_63, QTP_105 · 6 TC | BA |
| Q-HKG-147 | Panel Quản trị theo trạng thái phiên: phiên Bản nháp / Chờ duyệt có mở được không (MHQT_1 tiền điều kiện «đã công bố»)? Phiên Đã hủy / Hoàn thành còn Duyệt / Từ chối tài liệu và đổi trạng thái thành phần không? | QTP_09, QTP_10 · 2 TC | BA |
| Q-HKG-148 | iMeeting có cấp Chủ đề và Nhóm tài liệu không? Spec UI cũ có (TLPH, QTPH R73–96, R113, R161–208); Observed panel Quản trị 2026-10-06 chưa thấy. Nếu không có thì UC Chủ đề, Nhóm tài liệu và các lá tìm / duyệt theo chủ đề, nhóm đều BLOCKED. | TLC_99, QTP_14, QTP_19 · 3 TC | BA |
| Q-HKG-149 | Duyệt / Từ chối hàng loạt: tick dòng + nút thanh công cụ (Observed)? Có «Duyệt / Từ chối tất cả» không (Note 04.10.2024 «thêm» ↔ Note 11.10.2024 «chưa có»)? Duyệt theo nhóm / chủ đề / nội dung / cả phiên (QTPH R211–214) còn không? Không tick dòng nào thì nút khóa hay báo? | QTP_57, QTP_62, QTP_104 · 3 TC | BA / Dev |
| Q-HKG-150 | Tài liệu Bị từ chối: ngoài người tải, người duyệt, chủ trì còn ai thấy (màn chờ, trong phòng)? README §4.2 chỉ nói «Đã duyệt mới hiện với thành viên». | QTP_65 · 1 TC | BA |
| Q-HKG-151 | README §4.2 có trạng thái «Bản nháp», «Thu hồi»; panel Quản trị chỉ có bộ đếm Đã duyệt · Từ chối · Chờ duyệt. Hai trạng thái đó còn trên iMeeting không, hiện ở đâu, đếm vào đâu? | QTP_68 · 1 TC | BA |
| Q-HKG-152 | MHQT_41 ghi chuyển Tham gia → Vắng mặt thì «Tham gia +1, Vắng −1» — ngược logic, mâu thuẫn MHQT_60. Xác nhận đúng là Tham gia −1, Vắng mặt +1? | QTP_84 · 1 TC | BA |
| Q-HKG-153 | Lý do vắng toàn khoảng trắng khi người quản trị đổi trạng thái hộ ở tab Thành phần: chặn như để trống (MHQT_48) hay lưu rỗng (MHQT_49 chỉ nói «tự xóa khoảng trắng»)? | QTP_89 · 1 TC | BA |
| Q-HKG-154 | «Đồng bộ thành phần» của nội dung bật ở đâu trên form phiên iMeeting (wave 2 chưa thấy công tắc)? Tổng «không tính đồng bộ» (MHQT_37) nghĩa là người đồng bộ không được đếm, hay không bị đếm lặp? | QTP_81 · 1 TC | BA / QA |
| Q-HKG-155 | Popup Thêm / Sửa tài liệu ở panel Quản trị và ở tab Tài liệu form phiên có dùng chung một thành phần không? Nếu chung: kiểm trường (tên, dung lượng, định dạng, 0 byte, trùng) một lần ở sheet «Tài liệu phiên - Tệp, nhóm», panel chỉ smoke. | QTP_72 · 1 TC | Dev / QA |
| Q-HKG-156 | Nội dung ghi chú có bắt buộc không? GC_14 «không bắt buộc» ↔ GC_26 / GC_33 có thông báo «Nội dung ghi chú không được để trống». Nếu bắt buộc: nút Gửi mờ hay báo lỗi? Sửa xóa hết nội dung thì sao? | GCN_73, GCN_74, GCN_86 · 3 TC | BA |
| Q-HKG-157 | UI mới có ô «Tiêu đề ghi chú» không (GC_3 nhắc, không có case)? Nếu có: bắt buộc không, độ dài tối đa, có tìm theo tiêu đề không? Ghi chú gắn theo phiên hay theo người dùng toàn hệ? | GCN_72, GCN_82, GCN_83, GCN_95 · 4 TC | BA |
| Q-HKG-158 | Người hỗ trợ có được thêm tài liệu phiên không? «Phân tích nghiệp vụ», README §2 (chỉ xem / tải) ↔ TPTDt_117 (thêm được). | TLP_55, TLP_132 · 2 TC | BA |
| Q-HKG-159 | Thêm nhóm tài liệu cá nhân: trong phòng tự đặt tên «Nhóm tài liệu mới», không popup (TLCN_77–78); ở màn chờ hiện popup nhập tên (TLCNc_76) — chủ ý hay lệch? | GCN_20 · 1 TC | BA |
| Q-HKG-160 | Thu hồi tài liệu cá nhân Đã duyệt: ai đồng ý thu hồi (chủ trì hay thư ký), ở màn nào (TLCN_117–118, Tài liệu cá nhân R154–R155)? Màn chờ có bước này không (TLCNc_139–142 không nhắc)? Tài liệu Bị từ chối gửi lại thẳng được không? | GCN_50, GCN_51, GCN_52, GCN_56 · 4 TC | BA |
| Q-HKG-161 | Xóa tài liệu cá nhân đang Chờ duyệt / Đã duyệt: spec cho xóa và tài liệu vẫn còn ở phiên (TLCN_125–126); README §4.2 nói phải thu hồi trước. Bên nào đúng? | GCN_59, GCN_60 · 2 TC | BA |
| Q-HKG-162 | Chủ trì xóa tài liệu của thành viên khỏi phiên: Tài liệu cá nhân của thành viên hiển thị trạng thái gì («(Không có)» — TPTDt_136)? Thành viên có gửi lại được không? | TLP_35 · 1 TC | BA |
| Q-HKG-163 | Phiên Đã kết thúc: tài liệu phiên còn xem / tải được không, còn thêm / gửi duyệt được không, ghi chú còn sửa được không? | TLP_20, GCN_57 · 2 TC | BA |
| Q-HKG-164 | Thành viên không thuộc «Cá nhân/đơn vị chuẩn bị» của chủ đề có được thêm tài liệu vào chủ đề đó trong phòng không? TPTDt_1 ↔ TLPH_4. | TLP_56 · 1 TC | BA |
| Q-HKG-165 | Trong phòng họp iMeeting, Tài liệu cá nhân mở từ đâu? Observed 2026-10-06: thanh công cụ đáy không có icon Tài liệu cá nhân riêng (TLCN_2 có). | GCN_02 · 1 TC | BA / PO |

**Dùng lại câu đã mở** (thêm ID wave 4 vào «Điền vào» của câu đó, không tạo mã mới — R-29):

| Q | Case wave 4 |
|---|---|
| Q-HKG-01 | TLT_90, TLT_92, QTP_05, QTP_27, TLP_07, TLP_29, TLP_30, TLP_60, TLP_142 · 9 TC |
| Q-HKG-26 | TLT_17, TLT_18, TLT_19, TLP_81, TLP_82, TLP_83, GCN_16, GCN_116 · 8 TC |
| Q-HKG-42 | — · điều kiện chạy: build đã gồm fix L-01 chưa — ghi vào dấu vân tay trước QTP_32, QTP_55 |
| Q-HKG-49 | TLC_51, TLT_87, QTP_06, QTP_36, QTP_63, QTP_105, TLP_25, TLP_26, TLP_27 · 9 TC |
| Q-HKG-55 | QTP_24, QTP_31, TLP_42 · 3 TC |
| Q-HKG-68 | TLT_39, QTP_54, GCN_65 · 3 TC |
| Q-HKG-70 | TLC_04, TLP_18 · 2 TC |
| Q-HKG-73 | TLC_16, TLP_107 · 2 TC |
| Q-HKG-76 | TLC_26, TLC_38, QTP_21, TLP_45 · 4 TC |
| Q-HKG-77 | QTP_23, TLP_46 · 2 TC |
| Q-HKG-81 | TLT_102 · 1 TC |
| Q-HKG-85 | TLC_30, TLT_31, QTP_22, QTP_101, TLP_92, GCN_81 · 6 TC |
| Q-HKG-90 | QTP_69 · 1 TC |
| Q-HKG-92 | TLC_18, TLC_19 · 2 TC |
| Q-HKG-102 | TLC_71, TLC_89 · 2 TC |
| Q-HKG-107 | QTP_20, QTP_48, QTP_83, QTP_85, TLP_03, TLP_41, TLP_48, GCN_90 · 8 TC |
| Q-HKG-110 | TLP_29 · 1 TC |
| Q-HKG-115 | QTP_10 · 1 TC |
| Q-HKG-117 | QTP_52, QTP_90, GCN_79 · 3 TC |
| Q-HKG-118 | QTP_76 · 1 TC |

**Chặn diện rộng cần biết trước khi chạy:**
- **Q-HKG-148** (Chủ đề / Nhóm có trên iMeeting không) — nếu không có: gần hết UC-02…05 sheet «Tài liệu phiên - Chủ đề, duyệt», UC-03 sheet «Tài liệu phiên - Tệp, nhóm», UC-06 sheet «Trong phiên - Tài liệu» và các lá tìm / duyệt theo chủ đề, nhóm → `BLOCKED`.
- **L-01 (#7981)** — Duyệt / Từ chối không có tác dụng: QTP UC-04…06 sẽ Failed gắn L-01; cần Q-HKG-42 (build đã gồm fix chưa) trước khi chạy.
- **Q-HKG-49 / Q-HKG-146** — `nguoi_duyet_tl` không thấy phiên: mọi lá người duyệt thao tác (QTP_06, 36, 63; TLT_82–TLT_83) có thể `BLOCKED`.
- **Q-HKG-165** — lối vào Tài liệu cá nhân trong phòng: các lá «trong phòng» của UC-01…05 sheet «Ghi chú & Tài liệu cá nhân» `BLOCKED` nếu không tìm được lối vào.

## 11. Thứ tự sinh & dữ liệu

- Sinh **TLC → TLT → QTP → TLP → GCN** (QTP dùng cấu hình người duyệt / chuẩn bị của TLC; TLP / GCN cần tài liệu Đã duyệt và vòng duyệt của QTP).
- Hằng số và hàm dựng chung tách `tc-data/_w4.js` (theo khuôn `_w3.js`: `k(id…)` lấy nhóm / priority / kỹ thuật / ref từ `w4-plan.js`), dữ liệu case `tlc.js` · `tlt.js` · `qtp.js` · `tlp.js` · `gcn.js`; thêm 5 sheet vào `xuat-testcase-excel.js`.
- Case cần 2 người (người tải ↔ người duyệt ↔ người xem) dùng 2–3 phiên trình duyệt riêng, mỗi bước ghi rõ đang ở tài khoản nào.
- Case cần tài liệu Đã duyệt làm tiền đề: `chu_tri` tải lên (xem §1) — không phụ thuộc L-01.
- Phiên Đang diễn ra dựng bằng `CHAY_XN` (wave 3).
- Dọn file ở Thư viện / Thư mục gốc **ngay trong case** đã thêm (TLP_120–TLP_126, GCN UC-02).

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
3. **Ngưỡng upload ở form phiên:** dùng **50MB** (QTPH R142–144, TLCN_58 — cùng hệ, màn khác) cho TLT_12–TLT_14 như sheet trong phòng, hay giữ `⚠0` chờ Q-HKG-26 / Q-HKG-155?
4. **Tài liệu Đã duyệt làm tiền đề** dựng bằng `chu_tri` tải lên (né L-01) — đồng ý?
5. Các đề xuất bỏ / gộp ở §8 — đồng ý hết, hay khôi phục mục nào?
6. Có nhánh nào **thừa** / **thiếu**? Priority đã hợp lý chưa?

Gõ `ok` nếu duyệt nguyên trạng (= tách 5 sheet · sinh luôn theo spec · giữ `⚠0` · `chu_tri` dựng tài liệu Đã duyệt · đồng ý §8).
