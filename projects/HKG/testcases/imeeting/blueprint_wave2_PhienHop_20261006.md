# Blueprint wave 2 — Phiên họp: danh sách · tạo/sửa · vòng đời (hệ iMeeting)

> `gen-testcase` mode manual · Morgan · Phase 3 · 2026-10-06 · **🚪 CỔNG CỨNG — chưa sinh case nào**
> Kế hoạch: `KE-HOACH-PHAM-VI_20261006.md` §4 wave 2 = sheet 06 · 07 · 09. Cây sinh từ `tc-data/w2-plan.js` (ID và số đếm lấy từ file đó — R-53).
> **Cập nhật 2026-10-07:** QA duyệt «ok» 2026-10-06 → sinh 328 TC → Jordan review 6/10 (`JORDAN-REVIEW_wave2_20261006.md`) → QA chọn «tất cả» #1–#30 và thêm case phát sinh #31–#39, nối cuối: TSP_161–163 (UC-15), VDP_79–84 (UC-11) → **337 TC**. UC-07 Tạo sửa đổi nhãn nhóm `[BVA]` → `[BVA/CL]` (#24). Đã xuất `../testcase_HKG.xlsx`.

## 0. Nguồn & dấu vân tay

| Nguồn | Nội dung | Source Type |
|---|---|---|
| `[Test report - Meeting] Cấu hình phiên họp.xlsx` sheet «Cấu hình cuộc họp» (CHNND_1…217) | quyền theo vai trò, quy tắc trường, thêm/sửa/xóa/sao chép, duyệt/từ chối, sửa theo trạng thái | FSD (report khách — UI cũ) |
| `README.md` §2, §4.1 · `decisions.md` D-08, D-09, D-20, D-22 | vòng đời, badge, điểm không quay lui, sao chép, tài khoản | BR đã chốt |
| Khảo sát UI iMeeting 2026-10-06 — `results/survey-wave2-meetings-…T10-46-18`, `survey-wave2-probe-…T10-52-25`, `survey-wave2-roles-…T10-59-00` | control, mặc định, 6 câu validation, nút theo trạng thái, phạm vi theo 8 tài khoản | **Observed** — không tự dùng để chấm Fail |
| `IMPACT-iMeeting-20261006.md` §5 | panel Quản trị, lối vào phòng, lệch múi giờ P1 | Observed |
| `checklist_case_theo_loai_control.md` | case bắt buộc theo control (giữ nguyên toàn bộ) | Checklist |

**Dấu vân tay khảo sát (E-02):** `https://hopkhonggiay.ddns.net` · bundle `/assets/app-DwoJ0KKB.js` · 2026-10-06 10:46–11:00 UTC · `admin_A` (+ 7 alias đọc quyền). Probe validation: 9 lần bấm Lưu thiếu trường, **0 phiên bị tạo** (tra API theo tiêu đề `QA-AUTOTEST W2PROBE …`, đọc lại sau dọn = 0).

**Quan sát UI (Observed):**

| Màn | Quan sát |
|---|---|
| Danh sách `/admin/meetings` | cột chọn · Tiêu đề · Loại phiên họp · Thời gian bắt đầu · Thời gian kết thúc · Địa điểm · Trạng thái · Hành động (Quản trị · Sao chép · Sửa · Xóa — **mọi trạng thái**) · ô tìm «Tìm kiếm theo tiêu đề phiên họp» · Làm mới · Thêm mới · Xóa (**luôn enable**) · Tìm kiếm nâng cao (Loại phiên họp · Địa điểm · Trạng thái 7 giá trị «Bản nháp, Chờ duyệt, Đang diễn ra, Hoàn thành, Công bố, Từ chối, Đã hủy» · Thời gian bắt đầu · Thời gian kết thúc · Xóa bộ lọc) · 10/trang + đổi cỡ + «Đến trang» · không cột nào sắp xếp được · API sắp `creationTime desc` |
| Form Thêm mới (modal «Tạo mới phiên họp») | 5 tab: Thông tin phiên họp · Nội dung phiên họp · Tài liệu · Phiếu lấy ý kiến · Sơ đồ chỗ ngồi. Tab Thông tin: công tắc «Chuẩn bị tài liệu sau khi công bố» (Tắt) · Loại phiên họp* (trống) · Người tạo (mờ, = tên đăng nhập) · Trạng thái «Bản nháp» · Tiêu đề* (không maxlength) · Địa điểm* (trống, chỉ phòng Hoạt động) · Ngày/Giờ bắt đầu*, Ngày/Giờ kết thúc* (mặc định **bây giờ → +4 giờ**, `DD-MM-YYYY` / `HH:mm`, lịch **không chặn ngày quá khứ**, giờ 24×60, «Bây giờ») · Giấy mời (wave 6) · Thành phần: Chủ trì* · Thư ký · Người tham gia (32 mục, có đơn vị) · Khách mời (5 khách Hoạt động) · Người hỗ trợ · «Chi tiết thành phần tham dự» · Cấu hình gửi Email: **Gửi Email mặc định Bật**, Tiêu đề email* · footer **Lưu · Gửi Duyệt · Công bố · Đóng** |
| Validation (toast + chữ đỏ dưới ô) | «Loại phiên họp không được để trống» · «Địa điểm không được để trống» · «Tiêu đề không được để trống» · «Tiêu đề không được chứa toàn bộ là ký tự khoảng trắng» · «Thời gian kết thúc không được nhỏ hơn hoặc bằng thời gian bắt đầu» · «Tiêu đề email không được để trống». Thứ tự kiểm: Loại → Địa điểm → Tiêu đề email (Chủ trì chưa quan sát được do bị chặn trước) |
| Đóng khi đang nhập | không hỏi xác nhận, **không** tạo bản nháp |
| Form Sửa theo trạng thái (admin) | Bản nháp: Lưu · Gửi Duyệt · Đóng · Chờ duyệt: Lưu · **Công bố · Từ chối** · Đóng · Công bố: Lưu · **Hủy phiên họp** · Đóng · Đang diễn ra: Lưu · Đóng · Hoàn thành: **Lưu** · Đóng (D-09 cấm sửa) |
| Panel Quản trị | Công bố: «Bắt đầu phiên họp» · Đang diễn ra: «Kết thúc phiên họp» · Bản nháp/Chờ duyệt: không có nút bắt đầu |
| Phạm vi theo tài khoản | admin_A: 12 phiên, có Thêm mới · quan_ly: 12, không Thêm mới, dòng Quản trị · Sửa, form Chờ duyệt = Công bố · Từ chối · Đóng · chu_tri: 12, form Sửa chỉ Đóng · thu_ky, nguoi_duyet_tl: 3 · thanh_vien, ho_tro, nguoi_uy_quyen: **0** (thanh_vien, ho_tro là thành phần fixture Công bố) · nút **Xóa** trên thanh công cụ hiện với **mọi** vai trò |

**Ngoài phạm vi wave 2 (đã có sheet riêng ở wave sau):** tab Tài liệu (wave 4) · Phiếu lấy ý kiến (wave 5) · Sơ đồ chỗ ngồi, Giấy mời, Cấu hình gửi Email (wave 6) · màn chờ, xác nhận tham gia, ủy quyền, điều hành trong phòng (wave 3). Wave 2 chỉ giữ chỗ giao với các phần đó: Gửi Email chặn Lưu (TSP_110–111), Bắt đầu/Kết thúc đổi trạng thái (VDP_37–46).

## 1. Quy ước chung cho cả wave

- **Dữ liệu (R-38, R-26, R-49):** mọi case luồng/logic tạo phiên mới trong case, tiêu đề `QA-AUTOTEST <MÃ> <RUN_ID>` (<MÃ> = TC-ID bỏ `HKG_`, RUN_ID = yyyyMMddHHmm). Loại phiên/phòng/khách dùng danh mục đang Hoạt động (chỉ đọc); case cần loại/phòng riêng thì tạo `QA-AUTOTEST` rồi dọn.
- **Thành phần chuẩn:** Chủ trì `chu_tri` · Thư ký `thu_ky` · Người tham gia `thanh_vien` · Người hỗ trợ `ho_tro` (D-22). Khách mời: tạo khách `QA-AUTOTEST` trong case khi cần.
- **Gửi Email:** case không kiểm email thì **tắt «Gửi Email»** trước khi Lưu (TSP_110 là case gốc của việc chặn).
- **Sau case (D-01, D-02, R-41):** phiên Bản nháp/Chờ duyệt/Từ chối/Đã hủy → Xóa; phiên Công bố/Đang diễn ra → Hủy phiên họp rồi Xóa (spec CHNND_208); không xóa được qua UI → dọn bằng API `meeting-config/deletes` (sau `cancel-request-publish`) như `seed-fixtures-imeeting.js`, rồi tìm lại «QA-AUTOTEST <MÃ> <RUN_ID>» → 0 dòng. Còn → `CLEANUP_FAILED`.
- **Bảo mật (R-43):** case `[security]` chỉ chạy khi gọi tên lane security trong lượt chạy.
- **Chữ thông báo (R-20, R-32):** spec (UI cũ) lệch UI → một **case gốc chữ** gắn `[PENDING Q-HKG-87]`, case khác trỏ về.
- **Priority:** P0 tạo/duyệt/công bố/hủy/xóa thành công, bắt đầu-kết thúc, chặn xóa phiên Công bố, chưa đăng nhập, API trái quyền · P1 BR chính, bắt buộc, quyền theo vai trò, sửa phải duyệt lại · P2 hành vi thường · P3 giao diện/bàn phím.
- **Fixture (README §7):** không dùng `QA-AUTOTEST-FIX-QC`, `FIX-QC2`, `SEED-KEEP-SOURCE` cho case có bước sửa/xóa/chuyển trạng thái.

---

## 2. Sheet «Phiên họp - Danh sách» — prefix `HKG_DSP_` — **90 TC**

### 2.1 Business rule

| BR | Nội dung | Nguồn |
|---|---|---|
| DSP-BR01 | Người tạo xem phiên mình tạo; quyền «xem tất cả» xem mọi phiên; QL lịch đơn vị xem mọi phiên đơn vị | CHNND_1, 4 |
| DSP-BR02 | Chủ trì, thư ký xem phiên **đã công bố** ở danh sách và lịch cá nhân; người tham dự, khách, hỗ trợ xem ở lịch cá nhân | CHNND_2–7 |
| DSP-BR03 | Tìm theo tiêu đề; lọc Loại, Địa điểm, Trạng thái, Thời gian | Observed |
| DSP-BR04 | Xóa: Bản nháp, Từ chối, Đã hủy, Chờ duyệt được; Công bố, Đang diễn ra, Đã diễn ra không | CHNND_204–211 |

### 2.2 Cây

```
SHEET: Phiên họp - Danh sách          prefix HKG_DSP          90 TC + 1 charter
│
├─ UC-01  Mở màn & giao diện ............................................. 7
│  └─ [CL]  Happy path & giao diện chung (mục 1) .......................... 7
│      ├─ Mở màn: URL /admin/meetings, tiêu đề «Danh sách phiên họp», 8 cột, Làm mới · Thêm mới · Xóa · Tìm kiếm nâng cao, ô tìm, phân trang ... DSP_01 P1  ★happy
│      ├─ Tổng thể giao diện danh sách (bố cục, font, chính tả, màu) ...... DSP_02 P3  CHNND_8
│      ├─ Menu «Quản lý phiên họp › Phiên họp» nổi bật + tiêu đề tab trình duyệt ... DSP_03 P3
│      ├─ Tab đi qua ô tìm, nút, lưới theo thứ tự trái→phải, trên→dưới .... DSP_04 P3
│      ├─ Shift+Tab đi ngược thứ tự ....................................... DSP_05 P3
│      ├─ Zoom 80% / 120% / 200% không vỡ lưới, không mất nút ............. DSP_06 P3
│      └─ Chưa đăng nhập mở thẳng /admin/meetings → chuyển về đăng nhập, không lộ dữ liệu ... DSP_07 P0
│
├─ UC-02  Cột & hiển thị ................................................. 7
│  └─ [GRID]  Cột lưới (15.2–15.3) ........................................ 7
│      ├─ Phiên vừa tạo hiện đúng Tiêu đề, Loại, Thời gian bắt đầu/kết thúc, Địa điểm, nhãn «Bản nháp» ... DSP_08 P1
│      ├─ Định dạng cột thời gian «HH:mm DD/MM/YYYY» khớp đúng ngày giờ đã nhập ở form ... DSP_09 P1  [Observed lệch múi giờ — case gốc TSP «Múi giờ»]
│      ├─ Tiêu đề 500 ký tự → cắt «…»/tooltip, lưới không vỡ .............. DSP_10 P2
│      ├─ Nhãn trạng thái đúng chữ cho từng trạng thái đang có trên lưới ... DSP_11 P2  [PENDING Q-HKG-98 «Từ chối»/«Bị từ chối», «Hoàn thành»/«Đã diễn ra» — D-08]
│      ├─ Màu nhãn trạng thái — ghi nhận .................................. DSP_12 P3  [PENDING Q-HKG-103]
│      ├─ Thứ tự mặc định: phiên vừa tạo đứng đầu trang 1 ................. DSP_13 P2  [PENDING Q-HKG-103 · Observed creationTime desc]
│      └─ Tiêu đề cột không bấm sắp xếp được — ghi nhận ................... DSP_14 P3  [PENDING Q-HKG-103]
│
├─ UC-03  Phân trang ..................................................... 8
│  └─ [GRID]  Phân trang (15.1) — dữ liệu tự tạo, lọc tiền tố (R-50) ...... 8
│      ├─ Mặc định 10 bản ghi/trang, nhãn «1-10 / N» khớp tổng ............ DSP_15 P2  [PENDING Q-HKG-103]
│      ├─ Lọc tiền tố có đúng 10 phiên → không có trang 2 (biên N) ........ DSP_16 P2
│      ├─ Lọc tiền tố có 11 phiên → trang 1: 10, trang 2: 1 (biên N+1) .... DSP_17 P2
│      ├─ [‹] disable ở trang đầu, [›] disable ở trang cuối ............... DSP_18 P3
│      ├─ Đổi cỡ trang từng mức → số dòng đúng ............................ DSP_19 P3
│      ├─ Ô «Đến trang» nhập 0 / −1 / 999 / chữ → không lỗi, không trang rỗng ... DSP_20 P3  [PENDING Q-HKG-103 kỳ vọng]
│      ├─ Chuyển trang giữ từ khóa và bộ lọc nâng cao ..................... DSP_21 P2
│      └─ Xóa phiên duy nhất ở trang cuối → lưới lùi về trang trước ....... DSP_22 P3
│
├─ UC-04  Checkbox lưới & Xóa hàng loạt .................................. 11
│  └─ [CL]  Checkbox lưới (6.3) và nút Xóa (13.4) ......................... 11
│      ├─ Check «Tất cả» → mọi dòng của trang được chọn ................... DSP_23 P2
│      ├─ Bỏ «Tất cả» → bỏ chọn hết ....................................... DSP_24 P2
│      ├─ Check 1 dòng → «Tất cả» ở trạng thái một phần ................... DSP_25 P2
│      ├─ Check đủ từng dòng → «Tất cả» chọn hết .......................... DSP_26 P3
│      ├─ Bỏ 1 dòng khi đang chọn hết → «Tất cả» một phần ................. DSP_27 P3
│      ├─ Chưa check dòng nào → nút Xóa ẩn hoặc disable ................... DSP_28 P2  [Observed: luôn enable]
│      ├─ «Tất cả» áp trang hiện tại hay mọi trang — ghi nhận ............. DSP_29 P3  [PENDING Q-HKG-75]
│      ├─ Check → chuyển trang → quay lại — ghi nhận giữ check ............ DSP_30 P3  [PENDING Q-HKG-75]
│      ├─ Xóa hàng loạt 2 phiên Bản nháp → popup nêu số lượng → xóa cả hai ... DSP_31 P1
│      ├─ Xóa hàng loạt → Hủy ở popup → cả hai còn nguyên ................. DSP_32 P2
│      └─ Xóa hàng loạt lẫn phiên Bản nháp và phiên Công bố — ghi nhận .... DSP_33 P1  [PENDING Q-HKG-56 · CHNND_209]
│
├─ UC-05  Làm mới ........................................................ 4
│  └─ [CL]  Nút Làm mới (13.3) ............................................ 4
│      ├─ Có từ khóa + bộ lọc nâng cao → Làm mới giữ nguyên bộ lọc (✅ #10) ... DSP_34 P2
│      ├─ Phiên đổi trạng thái ở tab khác → Làm mới hiện trạng thái mới ... DSP_35 P2
│      ├─ Đang check dòng → Làm mới — ghi nhận giữ/bỏ check ............... DSP_36 P3  [PENDING Q-HKG-74]
│      └─ Bấm Làm mới liên tục → không lỗi, không gửi lặp ................. DSP_37 P3
│
├─ UC-06  Ô tìm kiếm ..................................................... 17
│  └─ [EP]  Ô tìm «Tìm kiếm theo tiêu đề phiên họp» (2.6 · 13.2) .......... 17
│      ├─ Tiêu đề đầy đủ «QA-AUTOTEST <MÃ> <RUN_ID>» → đúng 1 dòng ........ DSP_38 P1  ★happy
│      ├─ Một phần / từ cuối của tiêu đề → ra phiên chứa chuỗi ............ DSP_39 P2
│      ├─ Không dấu ra tiêu đề có dấu — ghi nhận .......................... DSP_40 P2  [PENDING Q-HKG-76]
│      ├─ Chữ HOA so với thường — ghi nhận ................................ DSP_41 P3  [PENDING Q-HKG-76]
│      ├─ Khoảng trắng đầu/cuối → trim, vẫn ra phiên ...................... DSP_42 P2  [PENDING Q-HKG-103]
│      ├─ Toàn khoảng trắng → như không nhập .............................. DSP_43 P3
│      ├─ «xyz123khongtontai» → lưới rỗng kèm thông báo ................... DSP_44 P2  [chữ: PENDING Q-HKG-87]
│      ├─ Enter kích hoạt tìm ............................................. DSP_45 P3
│      ├─ Bấm biểu tượng tìm (không Enter) → ra đúng ...................... DSP_46 P3
│      ├─ Ký tự đặc biệt `"!#$^*[]\'{}"?` → không lỗi ..................... DSP_47 P3
│      ├─ `%` và `_` không thành ký tự đại diện ........................... DSP_48 P3
│      ├─ Dán (Ctrl+V) từ khóa hợp lệ → giống gõ tay ...................... DSP_49 P3
│      ├─ Từ khóa 500 ký tự → không lỗi ................................... DSP_50 P3  [⚠0 MAX — Q-HKG-77]
│      ├─ Thẻ HTML `</table><b>QA</b>` → gửi được, không thực thi (✅ #3) ... DSP_51 P2
│      ├─ F5 sau khi tìm — ghi nhận giữ hay về mặc định ................... DSP_52 P3  [PENDING Q-HKG-55]
│      ├─ Xóa hết từ khóa → lưới hiện lại đủ .............................. DSP_53 P3
│      └─ Gõ tên Loại / tên phòng (ngoài phạm vi «tiêu đề») → không ra phiên khác tiêu đề ... DSP_54 P3
│
├─ UC-07  Tìm kiếm nâng cao .............................................. 17
│  └─ [EP]  Panel Loại phiên họp · Địa điểm · Trạng thái · Thời gian bắt đầu · Thời gian kết thúc ... 17
│      ├─ Mở panel → 5 ô trống, có «Xóa bộ lọc» ........................... DSP_55 P2
│      ├─ Lọc Loại phiên họp → chỉ phiên thuộc loại đó .................... DSP_56 P1
│      ├─ Lọc Địa điểm → chỉ phiên ở phòng đó ............................. DSP_57 P1
│      ├─ Lọc Trạng thái «Bản nháp» → chỉ phiên Bản nháp .................. DSP_58 P1
│      ├─ Droplist Trạng thái đúng 7 giá trị, không trùng ................. DSP_59 P2  [chữ: PENDING Q-HKG-98]
│      ├─ Lọc lần lượt Chờ duyệt · Công bố · Đang diễn ra · Hoàn thành · Từ chối · Đã hủy → mỗi lần chỉ trạng thái đó ... DSP_60 P2
│      ├─ Ô Loại phiên họp của bộ lọc có loại «Không hoạt động» không — ghi nhận ... DSP_61 P3  [PENDING Q-HKG-103]
│      ├─ Ô Địa điểm của bộ lọc chỉ có phòng Hoạt động → phiên ở phòng đã vô hiệu lọc được không — ghi nhận ... DSP_62 P3  [PENDING Q-HKG-103 · Observed active eq 1]
│      ├─ Gõ một phần trong ô Loại / Địa điểm → lọc đúng mục .............. DSP_63 P3
│      ├─ Thời gian bắt đầu chọn một ngày → chỉ phiên thỏa điều kiện ...... DSP_64 P2  [PENDING Q-HKG-103 nghĩa lọc]
│      ├─ Thời gian kết thúc chọn một ngày → chỉ phiên thỏa điều kiện ..... DSP_65 P2  [PENDING Q-HKG-103]
│      ├─ Thời gian bắt đầu sau Thời gian kết thúc → báo lỗi hoặc rỗng — ghi nhận ... DSP_66 P2  [PENDING Q-HKG-103]
│      ├─ Thời gian bắt đầu = kết thúc cùng một ngày → ra phiên trong ngày ... DSP_67 P3
│      ├─ Gõ tay ngày không tồn tại `32-04-2026` vào ô lọc → báo lỗi, không xóa im lặng (✅ #6) ... DSP_68 P2
│      ├─ Từ khóa + Loại + Trạng thái → thỏa tất cả ....................... DSP_69 P1
│      ├─ «Xóa bộ lọc» xóa từ khóa và 5 ô → về đủ danh sách ............... DSP_70 P2
│      └─ Đóng rồi mở lại panel — ghi nhận giữ giá trị .................... DSP_71 P3
│
├─ UC-08  Hành động trên dòng ............................................ 5
│  └─ [CL]  Nút trên dòng và panel Quản trị ............................... 5
│      ├─ admin: mỗi dòng có Quản trị · Sao chép · Sửa · Xóa .............. DSP_72 P2  [Observed]
│      ├─ Bấm Sửa → modal «Cập nhật phiên họp» đúng phiên ................. DSP_73 P1
│      ├─ Bấm Quản trị → panel đúng phiên, URL có administrationMeetingId ... DSP_74 P2
│      ├─ F5 khi đang mở panel Quản trị → vẫn đúng panel .................. DSP_75 P3
│      └─ administrationMeetingId ngẫu nhiên / không tồn tại → không lỗi, không lộ dữ liệu ... DSP_76 P2
│
├─ UC-09  Phân quyền danh sách ........................................... 9
│  └─ [DT]  Vai trò × phạm vi thấy (CHNND_1–7, Observed) .................. 9
│      ├─ quan_ly: thấy phiên của đơn vị, không có Thêm mới, dòng có Quản trị · Sửa ... DSP_77 P1  [PENDING Q-HKG-94 phạm vi]
│      ├─ chu_tri: thấy phiên mình chủ trì đã công bố (CHNND_2) ........... DSP_78 P1  [PENDING Q-HKG-94 · Observed thấy cả 12 phiên]
│      ├─ thu_ky: thấy phiên mình là thư ký đã công bố (CHNND_3) .......... DSP_79 P1  [PENDING Q-HKG-94]
│      ├─ thanh_vien là thành phần phiên Công bố → thấy phiên ở danh sách — ghi nhận ... DSP_80 P1  [PENDING Q-HKG-94 · Observed 0 dòng]
│      ├─ ho_tro là thành phần phiên Công bố → thấy phiên ở danh sách — ghi nhận ... DSP_81 P2  [PENDING Q-HKG-94 · Observed 0 dòng]
│      ├─ Vai trò không phải admin không thấy nút Thêm mới ................ DSP_82 P1  [PENDING Q-HKG-93]
│      ├─ Vai trò không có quyền xóa không thấy nút Xóa trên thanh công cụ ... DSP_83 P1  [Observed: hiện với mọi vai trò]
│      ├─ Phiên Bản nháp có chu_tri làm chủ trì không hiện với chu_tri và thanh_vien ... DSP_84 P1  CHNND_2
│      └─ thanh_vien gọi API danh sách phiên bằng phiên của mình → chỉ nhận phiên được phép ... DSP_85 P1  [security]
│
├─ UC-10  An toàn thông tin & giao diện khác ............................. 5
│  └─ [EG]  ATTT và mục 1 còn lại ......................................... 5
│      ├─ SQL injection `' OR '1'='1` ở ô tìm → không ra toàn bộ, không lỗi SQL ... DSP_86 P1  [security]
│      ├─ Đăng xuất ở tab khác rồi bấm Làm mới → về đăng nhập, không lộ dữ liệu ... DSP_87 P2
│      ├─ Responsive — ghi nhận ........................................... DSP_88 P3  [PENDING Q-HKG-70]
│      ├─ Trình duyệt hỗ trợ — ghi nhận ................................... DSP_89 P3  [PENDING Q-HKG-70]
│      └─ Accessibility (nhãn, focus, tương phản) — ghi nhận .............. DSP_90 P3  [PENDING Q-HKG-70]
│
└─ [ET]  Charter ET-W2-DSP · lọc + phân trang + xóa hàng loạt trên 15 phiên đủ trạng thái · 30 phút
```

### 2.3 Bảng happy path

| UC | Dạng đầu vào hợp lệ | Vai trò | Lớp dữ liệu | Vòng đời |
|---|---|---|---|---|
| Mở màn | — | admin DSP_01 · quan_ly DSP_77 · chu_tri DSP_78 · thu_ky DSP_79 · thanh_vien DSP_80 | có dữ liệu DSP_08 · rỗng sau tìm DSP_44 | mở → F5 DSP_52 |
| Tìm | đủ tiêu đề DSP_38 · một phần DSP_39 · không dấu DSP_40 | admin | Bản nháp DSP_38 | tìm → xóa từ khóa DSP_53 |
| Lọc nâng cao | Loại DSP_56 · Địa điểm DSP_57 · Trạng thái DSP_58, 60 · thời gian DSP_64–65 · kết hợp DSP_69 | admin | 7 trạng thái DSP_60 | lọc → Xóa bộ lọc DSP_70 |
| Phân trang | 11 phiên DSP_17 · đổi cỡ DSP_19 | admin | 10 / 11 phiên DSP_16–17 | chuyển trang giữ lọc DSP_21 |
| Xóa hàng loạt | 2 phiên DSP_31 | admin | Bản nháp DSP_31 · lẫn Công bố DSP_33 | xóa → Làm mới DSP_35 |

### 2.4 Ma trận control

| Control | Mặc định | Hợp lệ điển hình | Biến thể hợp lệ | Không hợp lệ | Biên |
|---|---|---|---|---|---|
| Ô tìm kiếm | DSP_01 | DSP_38 | DSP_39–42, 45–46, 49 | DSP_43–44, 47–48, 51, 54 | DSP_50 ⚠0 Q-77 |
| Loại / Địa điểm (bộ lọc) | DSP_55 | DSP_56–57 | DSP_61–63 | – | – |
| Trạng thái (bộ lọc) | DSP_55 | DSP_58 | DSP_59–60 | – (chỉ chọn) | – |
| Thời gian bắt đầu / kết thúc (bộ lọc) | DSP_55 | DSP_64–65 | DSP_67 | DSP_66, 68 | DSP_67 (cùng ngày) |
| Xóa bộ lọc / Làm mới | DSP_01 | DSP_70 · DSP_34 | DSP_35 | DSP_37 | – |
| Checkbox lưới | DSP_01 | DSP_25 | DSP_23, 26 | DSP_28 | DSP_29–30 |
| Phân trang | DSP_15 | DSP_17 | DSP_19, 21 | DSP_18, 20 | DSP_16–17 |
| Nút Xóa (hàng loạt) | DSP_28 | DSP_31 | – | DSP_32–33 | – |
| Nút trên dòng | DSP_72 | DSP_73–74 | DSP_75 | DSP_76 | – |

---

## 3. Sheet «Phiên họp - Tạo sửa» — prefix `HKG_TSP_` — **163 TC**

### 3.1 Business rule

| BR | Nội dung | Nguồn |
|---|---|---|
| TSP-BR01 | Loại phiên họp bắt buộc, chọn 1, có tìm, xếp chữ cái; spec mặc định = giá trị đầu, UI để trống | CHNND_10–16, 155 |
| TSP-BR02 | Người tạo tự điền, không sửa; Trạng thái «Bản nháp», tự đổi theo hành động | CHNND_17–20 |
| TSP-BR03 | Tiêu đề bắt buộc, toàn khoảng trắng = lỗi, trim, nhận chữ/số/ký tự đặc biệt, không giới hạn, được trùng, HTML hiện dạng text | CHNND_25–35, 156 · D-20 |
| TSP-BR04 | Địa điểm bắt buộc, chọn 1, có tìm, xếp chữ cái | CHNND_36–42, 157 |
| TSP-BR05 | Ngày/giờ bắt đầu và kết thúc bắt buộc; không chọn quá khứ; kết thúc > bắt đầu | CHNND_98–113, 160 · Observed |
| TSP-BR06 | Chủ trì bắt buộc, 1 người, chỉ cá nhân; Thư ký (spec bắt buộc, 1 người, trừ chủ trì); Người tham gia nhiều (cá nhân, nhóm, đơn vị); Khách mời, Hỗ trợ nhiều, không bắt buộc | CHNND_51–91, 159 |
| TSP-BR07 | Nội dung phiên: tiêu đề + 4 ô thời gian bắt buộc; sao chép, sửa, xóa có xác nhận; không đè giờ | CHNND_98–131, 153 |
| TSP-BR08 | Lưu → Bản nháp, thành phần không nhận thông báo; Lưu nhiều lần chỉ 1 bản ghi | CHNND_136–137, 153 |
| TSP-BR09 | Sửa Bản nháp → «Cập nhật phiên họp thành công»; đổi giờ bắt đầu kéo theo kết thúc và nội dung; giảm kết thúc làm nội dung vượt → lỗi | CHNND_181–194 |
| TSP-BR10 | Sao chép: chép tất cả trừ Tiêu đề và phiếu; thiếu tiêu đề không lưu; trùng tiêu đề được phép | D-20 · CHNND_213–217 |
| TSP-BR11 | Công tắc «Chuẩn bị tài liệu sau khi công bố»: Tắt → chuẩn bị trước và sau công bố; Bật → chỉ sau (hiệu lực kiểm ở wave 4) | README §4.1 · CHNND_24 |

**Spec mismatch (UI cũ ↔ iMeeting):** chữ thông báo (Q-HKG-87) · Loại/Địa điểm mặc định trống (Q-HKG-90) · Thư ký không còn dấu * (Q-HKG-88) · Giấy mời không bắt buộc (Q-HKG-89) · lịch không chặn quá khứ (Q-HKG-90) · Gửi Email chặn Lưu (Q-HKG-91) · Đóng không lưu nháp (Q-HKG-92) · có thêm nút «Công bố» ở form (đã chốt D-25: người có quyền Duyệt công bố thẳng) · không thấy timeline phòng (Q-HKG-101).

### 3.2 Cây

```
SHEET: Phiên họp - Tạo sửa          prefix HKG_TSP          163 TC + 1 charter
│
├─ UC-01  Mặc định & giao diện form ...................................... 7
│  └─ [CL]  Mặc định form Thêm mới (mục 1) ................................ 7
│      ├─ Mở Thêm mới: modal «Tạo mới phiên họp», 5 tab, giá trị mặc định từng ô, footer Lưu · Gửi Duyệt · Công bố · Đóng ... TSP_01 P1  ★happy · [mặc định: PENDING Q-HKG-90]
│      ├─ Focus vào ô nhập đầu tiên khi mở form ........................... TSP_02 P3
│      ├─ Tổng thể giao diện + dấu * đúng 8 ô (Loại, Tiêu đề, Địa điểm, 4 ô ngày giờ, Chủ trì) ... TSP_03 P3  CHNND_8
│      ├─ Tab / Shift+Tab trong form theo thứ tự .......................... TSP_04 P3
│      ├─ Gập / mở các vùng Thông tin · Thành phần tham dự · Cấu hình gửi Email ... TSP_05 P3
│      ├─ Chuyển qua lại 5 tab không mất dữ liệu đã nhập ở tab Thông tin ... TSP_06 P2
│      └─ Zoom 200% modal không vỡ, cuộn được tới footer .................. TSP_07 P3
│
├─ UC-02  Happy path tạo ................................................. 10
│  └─ [EP]  Lưu (Bản nháp) ................................................ 10
│      ├─ Lưu với đủ trường bắt buộc (tắt Gửi Email) → phiên Bản nháp trên lưới, thông báo thành công ... TSP_08 P0  ★happy · CHNND_154 · [chữ: PENDING Q-HKG-87]
│      ├─ Lưu đủ mọi trường + 5 vai thành phần + 2 nội dung → mở Sửa thấy đủ ... TSP_09 P0  CHNND_153
│      ├─ Lưu khi Gửi Email bật và đã nhập Tiêu đề email → tạo thành công ... TSP_10 P1  [Q-HKG-91]
│      ├─ Lưu xong bấm Thêm mới lần nữa → form trống ...................... TSP_11 P2  CHNND_162
│      ├─ Bấm Lưu liên tiếp / double-click → chỉ 1 phiên .................. TSP_12 P1  CHNND_137
│      ├─ Bấm Back trình duyệt sau khi Lưu → không tạo phiên trùng ........ TSP_13 P2
│      ├─ F5 khi đang ở form Thêm mới — ghi nhận .......................... TSP_14 P3  [PENDING Q-HKG-92 · CHNND_163]
│      ├─ Đóng khi chưa nhập gì → đóng, không tạo phiên ................... TSP_15 P2  CHNND_138
│      ├─ Đóng khi đã nhập dở → không tạo phiên, không hỏi — ghi nhận ..... TSP_16 P2  [PENDING Q-HKG-92 · CHNND_133 vs 139]
│      └─ Esc / bấm ra ngoài / X khi đang nhập dở — ghi nhận .............. TSP_17 P3  [PENDING Q-HKG-92]
│
├─ UC-03  Loại phiên họp ................................................. 8
│  └─ [CL]  Combobox chọn 1 có tìm (4.1) .................................. 8
│      ├─ Danh sách đủ loại Hoạt động, xếp theo bảng chữ cái .............. TSP_18 P2  CHNND_15–16
│      ├─ Chọn 1 giá trị → hiển thị; chọn giá trị khác thay thế (chỉ 1) ... TSP_19 P2  CHNND_14
│      ├─ Gõ một phần «Thường kỳ» → lọc đúng .............................. TSP_20 P2  CHNND_12
│      ├─ Gõ chuỗi không tồn tại → danh sách rỗng, không lỗi .............. TSP_21 P3
│      ├─ Gõ không dấu / chữ HOA — ghi nhận ............................... TSP_22 P3  [PENDING Q-HKG-76]
│      ├─ Không chọn → «Loại phiên họp không được để trống» (case gốc chữ) ... TSP_23 P1  CHNND_155 · [PENDING Q-HKG-87]
│      ├─ Chọn rồi xóa (X) → ô trống, Lưu báo bắt buộc .................... TSP_24 P3
│      └─ Gõ dở không chọn rồi Lưu → không nhận chuỗi đang gõ ............. TSP_25 P3
│
├─ UC-04  Người tạo & Trạng thái ......................................... 2
│  └─ [CL]  Ô chỉ đọc (2.8) ............................................... 2
│      ├─ Người tạo = tên tài khoản đăng nhập, mờ, gõ không đổi ........... TSP_26 P2  CHNND_17–18
│      └─ Trạng thái hiển thị «Bản nháp», không sửa được .................. TSP_27 P2  CHNND_19–20
│
├─ UC-05  Tiêu đề ........................................................ 16
│  └─ [EP]  Textbox thường (2.1) .......................................... 16
│      ├─ Để trống → «Tiêu đề không được để trống» (case gốc chữ) ......... TSP_28 P1  CHNND_156 · [PENDING Q-HKG-87]
│      ├─ Toàn khoảng trắng → «Tiêu đề không được chứa toàn bộ là ký tự khoảng trắng» ... TSP_29 P1  CHNND_27 · [PENDING Q-HKG-87]
│      ├─ Chữ có dấu «Khánh QC» → lưu đúng ................................ TSP_30 P2  CHNND_28
│      ├─ Chỉ số «1234323232» → lưu đúng .................................. TSP_31 P3  CHNND_29
│      ├─ Ký tự đặc biệt `$%$#^&$%` → lưu, hiển thị đúng .................. TSP_32 P3  CHNND_30
│      ├─ Khoảng trắng đầu/cuối → tự cắt khi lưu .......................... TSP_33 P2  CHNND_33
│      ├─ 1.000 ký tự → lưu đủ ............................................ TSP_34 P2  CHNND_31 · [Q-HKG-104]
│      ├─ 5.000 ký tự — ghi nhận .......................................... TSP_35 P3  [PENDING Q-HKG-104]
│      ├─ Trùng tiêu đề phiên khác → cho phép ............................. TSP_36 P1  CHNND_35 · D-20
│      ├─ Thẻ HTML `<b>Test tiêu đề</b>` → lưu, hiển thị dạng text ........ TSP_37 P2  CHNND_32 · ✅ #1
│      ├─ Emoji 4 byte `📢` (case riêng, R-36) — ghi nhận .................. TSP_38 P3  [PENDING Q-HKG-85]
│      ├─ Dán chuỗi có xuống dòng / tab vào ô một dòng — ghi nhận ......... TSP_39 P3  [PENDING Q-HKG-85]
│      ├─ Copy / paste tiêu đề → nhận như gõ tay .......................... TSP_40 P3  CHNND_34
│      ├─ Toàn khoảng trắng đặc biệt (NBSP / zero-width) — ghi nhận ....... TSP_41 P3  [PENDING Q-HKG-78]
│      ├─ Chuỗi `null` và `O'Brien Anh-Tuấn` → lưu đúng như nhập .......... TSP_42 P3
│      └─ Gõ Telex dở chữ rồi Lưu → không sai ký tự ....................... TSP_43 P3
│
├─ UC-06  Địa điểm ....................................................... 9
│  └─ [CL]  Combobox chọn 1 có tìm (4.1) .................................. 9
│      ├─ Danh sách = phòng Hoạt động, xếp theo bảng chữ cái .............. TSP_44 P2  CHNND_41–42
│      ├─ Phòng «Không hoạt động» không có trong danh sách ................ TSP_45 P2  [PENDING Q-HKG-79 · Observed active eq 1]
│      ├─ Chọn 1 giá trị → hiển thị; chọn phòng khác thay thế ............. TSP_46 P2  CHNND_40
│      ├─ Gõ một phần «Hội đồng» → lọc đúng ............................... TSP_47 P2  CHNND_38
│      ├─ Gõ chuỗi không tồn tại → rỗng, không lỗi ........................ TSP_48 P3
│      ├─ Không chọn → «Địa điểm không được để trống» (case gốc chữ) ...... TSP_49 P1  CHNND_157 · [PENDING Q-HKG-87]
│      ├─ Chọn rồi xóa → Lưu báo bắt buộc ................................. TSP_50 P3
│      ├─ Phòng đã có phiên khác trùng giờ → ghi nhận cảnh báo / chặn ..... TSP_51 P1  [PENDING Q-HKG-101]
│      └─ Timeline phòng họp (CHNND_21–23) — ghi nhận có hay không ........ TSP_52 P3  [PENDING Q-HKG-101]
│
├─ UC-07  Ngày & giờ ..................................................... 25
│  └─ [BVA/CL]  Date / time picker (mục 5) — 4 ô bắt buộc ................. 25
│      ├─ Mặc định = hiện tại → +4 giờ, định dạng DD-MM-YYYY / HH:mm — ghi nhận ... TSP_53 P2  [PENDING Q-HKG-90]
│      ├─ Xóa trống → placeholder «Chọn một ngày» / «Giờ bắt đầu» ......... TSP_54 P3
│      ├─ Chọn ngày trên lịch → lịch đóng, hiển thị đúng định dạng ........ TSP_55 P2
│      ├─ Mở lịch khi ô có giá trị → focus đúng ngày đó ................... TSP_56 P3
│      ├─ Chuyển tháng / năm trên lịch .................................... TSP_57 P3
│      ├─ Gõ tay ngày hợp lệ (ngày mai, DD-MM-YYYY) → nhận ................ TSP_58 P2
│      ├─ Gõ tay sai định dạng `2026/10/15` → báo lỗi, không xóa im lặng (✅ #6) ... TSP_59 P2
│      ├─ Gõ tay ngày không tồn tại `31-04-2027` → báo lỗi (✅ #6) ......... TSP_60 P2
│      ├─ `29-02-2028` (năm nhuận) → nhận ................................. TSP_61 P3
│      ├─ `29-02-2027` (không nhuận) → báo lỗi ............................ TSP_62 P3
│      ├─ Để trống Ngày bắt đầu → báo bắt buộc ............................ TSP_63 P1  CHNND_160 · [chữ: PENDING Q-HKG-87]
│      ├─ Để trống Giờ bắt đầu → báo bắt buộc ............................. TSP_64 P2  CHNND_160
│      ├─ Để trống Ngày kết thúc → báo bắt buộc ........................... TSP_65 P2  CHNND_160
│      ├─ Để trống Giờ kết thúc → báo bắt buộc ............................ TSP_66 P2  CHNND_160
│      ├─ Panel giờ 24 × 60 và nút «Bây giờ» .............................. TSP_67 P3
│      ├─ Gõ giờ không hợp lệ `24:60` → không nhận ........................ TSP_68 P3
│      ├─ Ngày bắt đầu là hôm qua → spec không cho chọn quá khứ ........... TSP_69 P1  CHNND_101 · [PENDING Q-HKG-90 · Observed lịch không chặn]
│      ├─ Giờ bắt đầu đã qua trong hôm nay → spec không cho ............... TSP_70 P2  CHNND_101 · [PENDING Q-HKG-90]
│      ├─ Kết thúc = bắt đầu (cùng phút) → «Thời gian kết thúc không được nhỏ hơn hoặc bằng thời gian bắt đầu» (biên) ... TSP_71 P1  CHNND_102
│      ├─ Kết thúc trước bắt đầu 1 phút → báo lỗi (ngay sau biên) ......... TSP_72 P1  CHNND_102
│      ├─ Kết thúc sau bắt đầu 1 phút → lưu được (biên hợp lệ) ............ TSP_73 P2  CHNND_102
│      ├─ Ngày kết thúc trước ngày bắt đầu (khác ngày) → báo lỗi .......... TSP_74 P2  CHNND_106
│      ├─ Phiên kéo dài nhiều ngày (+60 ngày) → lưu, lưới hiện đúng ....... TSP_75 P2
│      ├─ Đổi Ngày bắt đầu → Ngày kết thúc tự đổi theo không — ghi nhận ... TSP_76 P3  [PENDING Q-HKG-90]
│      └─ Múi giờ: giờ đã nhập = giờ trên lưới = form Sửa = màn chờ người dự (case gốc) ... TSP_77 P1  [Observed lệch 7 giờ — P1 IMPACT §5.3]
│
├─ UC-08  Thành phần tham dự ............................................. 27
│  ├─ [CL]  Chủ trì (bắt buộc) ............................................ 7
│  │   ├─ Mặc định trống, placeholder «Chọn Chủ trì» ...................... TSP_78 P2  CHNND_51
│  │   ├─ Danh sách chỉ có cá nhân (không nhóm, đơn vị, khách mời) ........ TSP_79 P2  CHNND_52
│  │   ├─ Danh sách đủ cá nhân trong đơn vị, xếp theo bảng chữ cái ........ TSP_80 P3  CHNND_56–57
│  │   ├─ Gõ tìm theo tên «QA-AUTOTEST Chủ trì» → lọc đúng ................ TSP_81 P2  CHNND_53
│  │   ├─ Chọn người thứ hai → chỉ giữ 1 chủ trì .......................... TSP_82 P1  CHNND_55 · [PENDING Q-HKG-88]
│  │   ├─ Avatar: có ảnh → ảnh; không ảnh → 2 chữ viết tắt ................ TSP_83 P3  CHNND_58
│  │   └─ Để trống Chủ trì → báo bắt buộc ................................. TSP_84 P1  CHNND_159 · [chữ: PENDING Q-HKG-87]
│  ├─ [CL]  Thư ký ........................................................ 4
│  │   ├─ Mặc định trống .................................................. TSP_85 P3  CHNND_59
│  │   ├─ Danh sách không có người đã chọn làm Chủ trì .................... TSP_86 P2  CHNND_60 · [PENDING Q-HKG-88]
│  │   ├─ Để trống Thư ký rồi Lưu — spec bắt buộc, UI không có dấu * ...... TSP_87 P1  CHNND_62 · [PENDING Q-HKG-88]
│  │   └─ Chọn người thứ hai — spec chỉ 1 ................................. TSP_88 P2  CHNND_63 · [PENDING Q-HKG-88]
│  └─ [CL]  Người tham gia · Khách mời · Người hỗ trợ (chọn nhiều, 4.2) ... 16
│      ├─ Người tham gia: danh sách gồm cá nhân, nhóm, đơn vị, trừ chủ trì và thư ký đã chọn ... TSP_89 P2  CHNND_68 · [PENDING Q-HKG-53]
│      ├─ Người tham gia: chọn 3 người → 3 thẻ; Lưu, mở lại đúng 3 ........ TSP_90 P2  CHNND_71
│      ├─ Người tham gia: để trống vẫn lưu ................................ TSP_91 P2  CHNND_70
│      ├─ Người tham gia: gõ tìm cá nhân / đơn vị ......................... TSP_92 P3  CHNND_69
│      ├─ Người tham gia: chọn một đơn vị → thành phần đơn vị — ghi nhận ... TSP_93 P2  [PENDING Q-HKG-53 · CHNND_149]
│      ├─ Bỏ 1 thẻ → các thẻ khác giữ nguyên .............................. TSP_94 P3
│      ├─ Chọn lại cùng người → không tạo thẻ trùng ....................... TSP_95 P3
│      ├─ Khách mời: danh sách = khách Hoạt động .......................... TSP_96 P2  CHNND_76, 80 · [PENDING Q-HKG-64]
│      ├─ Khách mời: chọn 2 khách, không bắt buộc ......................... TSP_97 P2  CHNND_78–79
│      ├─ Khách mời: gõ tìm theo tên ...................................... TSP_98 P3  CHNND_83
│      ├─ Người hỗ trợ: chọn 2 người, không bắt buộc ...................... TSP_99 P2  CHNND_87–88
│      ├─ Người hỗ trợ: danh sách đúng cá nhân ............................ TSP_100 P3  CHNND_85, 89
│      ├─ Một người ở hai vai (Thư ký và Người hỗ trợ) — ghi nhận ......... TSP_101 P2  [PENDING Q-HKG-80]
│      ├─ «Chi tiết thành phần tham dự» khi chưa chọn ai → không có danh sách ... TSP_102 P3  CHNND_92
│      ├─ «Chi tiết thành phần tham dự» sau khi chọn → đủ người, không sửa được trong đó ... TSP_103 P2  CHNND_93–94
│      └─ 15 người tham gia → thẻ xuống dòng, không vỡ giao diện .......... TSP_104 P3
│
├─ UC-09  Công tắc & Cấu hình gửi Email .................................. 7
│  ├─ [CL]  Toggle «Chuẩn bị tài liệu sau khi công bố» (8.1) .............. 5
│  │   ├─ Mặc định Tắt — ghi nhận ......................................... TSP_105 P2  [PENDING Q-HKG-90]
│  │   ├─ Tắt → Bật → Lưu → mở lại vẫn Bật ................................ TSP_106 P2  README §4.1
│  │   ├─ Bật → Tắt → Lưu → mở lại Tắt .................................... TSP_107 P3
│  │   ├─ Bấm nhanh 2 lần → về trạng thái ban đầu ......................... TSP_108 P3
│  │   └─ Focus + Space → đổi trạng thái .................................. TSP_109 P3
│  └─ [DT]  Gửi Email × Tiêu đề email (chỉ phần chặn Lưu; phần còn lại wave 6) ... 2
│      ├─ Gửi Email để mặc định Bật, Tiêu đề email trống → Lưu báo «Tiêu đề email không được để trống» ... TSP_110 P1  [PENDING Q-HKG-91]
│      └─ Tắt Gửi Email → Lưu không đòi Tiêu đề email ..................... TSP_111 P1  [PENDING Q-HKG-91]
│
├─ UC-10  Nội dung phiên họp ............................................. 22
│  └─ [CL]  Tab Nội dung (13.6 danh sách động) ............................ 22
│      ├─ Tab trống, có nút «Thêm nội dung» ............................... TSP_112 P2
│      ├─ Thêm nội dung → khối 1 có 4 ô ngày giờ*, nhãn thời lượng, Tiêu đề* ... TSP_113 P2  [giờ mặc định: PENDING Q-HKG-102]
│      ├─ Thêm 1 nội dung hợp lệ → Lưu phiên → mở lại thấy nội dung ....... TSP_114 P1  CHNND_130
│      ├─ Thêm 3 nội dung nối tiếp → giữ đúng thứ tự khi mở lại ........... TSP_115 P1  CHNND_153
│      ├─ Lưu phiên không có nội dung → thành công ........................ TSP_116 P1  CHNND_154
│      ├─ Tiêu đề nội dung trống → báo lỗi, không lưu ..................... TSP_117 P1  CHNND_114–115 · [chữ: PENDING Q-HKG-87]
│      ├─ Ngày/giờ nội dung trống → báo lỗi ............................... TSP_118 P2  CHNND_160
│      ├─ Kết thúc nội dung ≤ bắt đầu → báo lỗi ........................... TSP_119 P2  [PENDING Q-HKG-102]
│      ├─ Nội dung nằm ngoài khoảng thời gian phiên — ghi nhận ............ TSP_120 P1  [PENDING Q-HKG-102]
│      ├─ Hai nội dung chồng giờ — ghi nhận ............................... TSP_121 P2  CHNND_153 · [PENDING Q-HKG-102]
│      ├─ Đổi giờ nội dung → nhãn thời lượng tính lại đúng ................ TSP_122 P3
│      ├─ Sao chép nội dung → bản giống hệt ngay dưới ..................... TSP_123 P2  CHNND_117
│      ├─ Sửa nội dung → mở chi tiết nội dung ............................. TSP_124 P2  CHNND_118
│      ├─ Xóa nội dung → popup xác nhận → Xóa / Hủy ....................... TSP_125 P2  CHNND_119 · [chữ: PENDING Q-HKG-87]
│      ├─ Xóa nội dung duy nhất ........................................... TSP_126 P2  CHNND_190
│      ├─ Xóa nội dung đầu tiên → các nội dung khác giữ thời gian ......... TSP_127 P2  CHNND_192
│      ├─ Xóa nội dung ở giữa → các nội dung khác giữ thời gian ........... TSP_128 P2  CHNND_193
│      ├─ Xóa nội dung cuối → các nội dung khác giữ thời gian ............. TSP_129 P2  CHNND_191
│      ├─ Menu «…» của nội dung — ghi nhận các mục ........................ TSP_130 P3  CHNND_120–122
│      ├─ Đồng bộ thành phần tham gia vào nội dung — ghi nhận có hay không ... TSP_131 P2  CHNND_124–125 · [PENDING Q-HKG-102]
│      ├─ Lưu phiên nhiều lần → nội dung không bị nhân đôi ................ TSP_132 P2  CHNND_131
│      └─ 20 nội dung → không chậm, cuộn được ............................. TSP_133 P3
│
├─ UC-11  Sửa phiên Bản nháp ............................................. 10
│  └─ [EP]  Cập nhật (18) ................................................. 10
│      ├─ Mở Sửa phiên Bản nháp → «Cập nhật phiên họp» đúng dữ liệu, footer Lưu · Gửi Duyệt · Đóng ... TSP_134 P1  [Observed]
│      ├─ Sửa tiêu đề + địa điểm + thời gian → Lưu → thông báo thành công, vẫn Bản nháp ... TSP_135 P0  ★happy · CHNND_181 · [chữ: PENDING Q-HKG-87]
│      ├─ Sửa xóa trống Tiêu đề → báo bắt buộc, dữ liệu cũ giữ nguyên ..... TSP_136 P2
│      ├─ Đổi thời gian bắt đầu → kết thúc và nội dung dời theo — ghi nhận ... TSP_137 P2  CHNND_183 · [PENDING Q-HKG-102]
│      ├─ Tăng thời gian kết thúc → nội dung không đổi .................... TSP_138 P2  CHNND_184
│      ├─ Giảm thời gian kết thúc làm nội dung vượt → báo lỗi, không lưu ... TSP_139 P2  CHNND_187 · [PENDING Q-HKG-102]
│      ├─ Thêm / bỏ thành phần → Lưu, mở lại đúng ......................... TSP_140 P2
│      ├─ Sửa rồi Đóng không lưu → dữ liệu cũ ............................. TSP_141 P2
│      ├─ Hai tab cùng sửa một phiên — ghi nhận ........................... TSP_142 P3  [PENDING Q-HKG-81]
│      └─ Người tạo không đổi sau khi sửa ................................. TSP_143 P3
│
├─ UC-12  Sao chép ....................................................... 6
│  └─ [EP]  Sao chép phiên (D-20) ......................................... 6
│      ├─ Sao chép phiên Bản nháp → form Tạo mới: Tiêu đề trống, trường khác giống nguồn ... TSP_144 P1  CHNND_213 · D-20
│      ├─ Lưu bản sao với tiêu đề trùng nguồn → Bản nháp mới, nguồn giữ nguyên ... TSP_145 P1  CHNND_214 · D-20
│      ├─ Lưu bản sao để trống Tiêu đề → không lưu ........................ TSP_146 P2  D-20
│      ├─ Đóng bản sao → không tạo phiên .................................. TSP_147 P2  CHNND_216
│      ├─ Gửi Duyệt bản sao → bản sao Chờ duyệt ........................... TSP_148 P2  CHNND_215
│      └─ Sao chép phiên Công bố → bản sao Bản nháp, chép đủ thành phần và nội dung, không chép phiếu ... TSP_149 P1  D-20
│
├─ UC-13  An toàn thông tin .............................................. 10
│  ├─ [EG]  ATTT (mục 19, lane security) .................................. 6
│  │   ├─ Stored XSS ở Tiêu đề → không thực thi ở lưới, form Sửa, panel Quản trị, trang chủ người dự ... TSP_150 P0  [security]
│  │   ├─ Stored XSS ở Tiêu đề nội dung → không thực thi .................. TSP_151 P1  [security]
│  │   ├─ Gửi API tạo phiên thiếu Tiêu đề (bỏ kiểm tra giao diện) → server từ chối ... TSP_152 P1  [security]
│  │   ├─ API tạo phiên bằng phiên của thanh_vien → bị từ chối ............ TSP_153 P0  [security]
│  │   ├─ API sửa phiên bằng phiên của chu_tri (không có quyền sửa) → bị từ chối ... TSP_154 P1  [security]
│  │   └─ Dấu `'` và `"` trong Tiêu đề → không lộ lỗi SQL ................. TSP_155 P2
│  └─ [CL]  Giao diện chung còn lại ....................................... 4
│      ├─ Modal chặn thao tác phía sau, cuộn nền bị khóa .................. TSP_156 P3
│      ├─ Responsive form — ghi nhận ...................................... TSP_157 P3  [PENDING Q-HKG-70]
│      ├─ Trình duyệt hỗ trợ — ghi nhận ................................... TSP_158 P3  [PENDING Q-HKG-70]
│      └─ Accessibility form — ghi nhận ................................... TSP_159 P3  [PENDING Q-HKG-70]
│
├─ UC-14  Giao với Giấy mời (chi tiết ở wave 6) .......................... 1
│  └─ [DT]  Giấy mời × Lưu / Gửi Duyệt .................................... 1
│      └─ Gửi Duyệt phiên chưa có giấy mời — spec bắt buộc, UI không có dấu * — ghi nhận ... TSP_160 P1  CHNND_158 · [PENDING Q-HKG-89]
│
├─ UC-15  Bổ sung sau review ............................................. 3
│  └─ [EP]  Case phát sinh Jordan W2 ...................................... 3
│      ├─ Sửa Bản nháp: giảm giờ kết thúc khi không có nội dung / nội dung không bị vượt → lưu được ... TSP_161 P3  CHNND_185, 186 · Jordan W2 #34
│      ├─ Người tham gia chọn nhóm người dùng → Lưu → mở lại đúng ......... TSP_162 P3  CHNND_150 · [PENDING Q-HKG-53] · Jordan W2 #36
│      └─ Sửa nội dung (tiêu đề, giờ ND1) trên phiên Bản nháp → Lưu → mở lại đúng ... TSP_163 P3  CHNND_189 · Jordan W2 #37
│
└─ [ET]  Charter ET-W2-TSP · phiên 3 nội dung + đủ 5 vai → sửa giờ, đổi phòng, sao chép · 40 phút
```

### 3.3 Bảng happy path

| UC | Dạng đầu vào hợp lệ | Vai trò | Lớp dữ liệu | Vòng đời |
|---|---|---|---|---|
| Thêm | chỉ bắt buộc TSP_08 · đủ trường TSP_09 · có Gửi Email TSP_10 · nhiều ngày TSP_75 | admin (`quan_ly`, `chu_tri` không có nút Thêm — DSP_82) | không nội dung TSP_116 · 1 nội dung TSP_114 · 3 nội dung TSP_115 | thêm → thêm tiếp TSP_11 |
| Tiêu đề | có dấu TSP_30 · số TSP_31 · ký tự đặc biệt TSP_32 · 1.000 ký tự TSP_34 · trùng TSP_36 | admin | — | lưu → mở lại TSP_09 |
| Ngày giờ | gõ tay TSP_58 · chọn lịch TSP_55 · biên +1 phút TSP_73 | admin | — | — |
| Thành phần | chủ trì TSP_08 · 5 vai TSP_09 · 3 người tham gia TSP_90 · 2 khách TSP_97 · 2 hỗ trợ TSP_99 | admin | khách mới tạo TSP_97 | lưu → mở lại TSP_90 |
| Nội dung | 1 / 3 nội dung TSP_114–115 · sao chép TSP_123 | admin | — | thêm → xóa TSP_126–129 |
| Sửa | tiêu đề + địa điểm + giờ TSP_135 · thành phần TSP_140 | admin | Bản nháp TSP_134 | sửa → mở lại TSP_135 |
| Sao chép | nguồn Bản nháp TSP_144–145 · nguồn Công bố TSP_149 | admin | — | sao chép → gửi duyệt TSP_148 |

### 3.4 Ma trận control

| Control | Mặc định | Hợp lệ điển hình | Biến thể hợp lệ | Không hợp lệ | Biên |
|---|---|---|---|---|---|
| Loại phiên họp | TSP_01 | TSP_08 | TSP_18–20 | TSP_21, 23–25 | – |
| Người tạo · Trạng thái | TSP_01 | TSP_26–27 | – | – (chỉ đọc) | – |
| Tiêu đề | TSP_01 | TSP_08 | TSP_30–33, 36–37, 40, 42 | TSP_28–29, 41 | TSP_34–35 ⚠ Q-104 · TSP_38–39 |
| Địa điểm | TSP_01 | TSP_08 | TSP_44, 46–47 | TSP_45, 48–50 | TSP_51 ⚠ Q-101 |
| Ngày / giờ (4 ô) | TSP_53 | TSP_08 | TSP_55–58, 61, 67, 75 | TSP_59–60, 62–66, 68–70, 72, 74 | TSP_71–73 |
| Chủ trì | TSP_78 | TSP_08 | TSP_79–81, 83 | TSP_84 | TSP_82 ⚠ Q-88 |
| Thư ký | TSP_85 | TSP_09 | TSP_86 | TSP_87 ⚠ Q-88 | TSP_88 |
| Người tham gia · Khách · Hỗ trợ | TSP_01 | TSP_90 | TSP_89, 92–100 | TSP_101 | TSP_104 |
| Chi tiết thành phần | TSP_102 | TSP_103 | – | – | – |
| Công tắc chuẩn bị tài liệu | TSP_105 | TSP_106 | TSP_107, 109 | TSP_108 | – |
| Gửi Email × Tiêu đề email | TSP_110 | TSP_10 | TSP_111 | TSP_110 | – |
| Nội dung (danh sách động) | TSP_112 | TSP_114 | TSP_115–116, 122–124 | TSP_117–121 | TSP_126–129, 133 |
| Lưu · Đóng · Esc | TSP_01 | TSP_08 | TSP_11, 15 | TSP_12–14, 16–17 | – |

---

## 4. Sheet «Phiên họp - Vòng đời» — prefix `HKG_VDP_` — **84 TC**

### 4.1 Business rule & bảng chuyển trạng thái

| BR | Nội dung | Nguồn |
|---|---|---|
| VDP-BR01 | Bản nháp ──Gửi Duyệt (người tạo)──► Chờ duyệt; người duyệt nhận thông báo, thành phần chưa | CHNND_134, 153 |
| VDP-BR02 | Chờ duyệt ──Công bố (QL lịch đơn vị)──► Công bố; gửi thông báo tới mọi thành phần | CHNND_140, 148–152 · README §4.1 |
| VDP-BR03 | Chờ duyệt ──Từ chối + lý do bắt buộc──► Từ chối; người tạo nhận lý do | CHNND_141–142 |
| VDP-BR04 | Sửa phiên Công bố: đổi thời gian/địa điểm → duyệt lại; đổi khác → không | CHNND_164–176 |
| VDP-BR05 | Công bố ──Hủy + lý do──► Đã hủy; thông báo lý do tới thành phần; sau đó xóa được | CHNND_208 |
| VDP-BR06 | Công bố ──Bắt đầu (chủ trì/thư ký)──► Đang diễn ra ──Kết thúc──► Hoàn thành | README §4.1 · D-08 |
| VDP-BR07 | Hoàn thành, Đã hủy: không sửa, không khôi phục | D-09 |
| VDP-BR08 | Xóa theo trạng thái (như DSP-BR04) | CHNND_204–211 |

```
  [Bản nháp] ──Gửi Duyệt──► [Chờ duyệt] ──Công bố──► [Công bố] ──Bắt đầu──► [Đang diễn ra] ──Kết thúc──► [Hoàn thành]
       ▲   VDP_01–06            │  VDP_07–13            │  VDP_37–42                │  VDP_43–46            ✗ sửa VDP_47–48
       │                        └──Từ chối──► [Từ chối] │
       └────── sửa + Gửi Duyệt lại VDP_18 ◄─────────────┤
                                                        ├──Sửa giờ/địa điểm──► [Chờ duyệt]  VDP_22–23
                                                        └──Hủy──► [Đã hủy]  VDP_29–36   ✗ sửa / khôi phục VDP_33–34
  ✗ Xóa khi Công bố / Đang diễn ra / Hoàn thành  VDP_58–60
```

### 4.2 Cây

```
SHEET: Phiên họp - Vòng đời          prefix HKG_VDP          84 TC + 1 charter
│
├─ UC-01  Gửi duyệt ...................................................... 6
│  └─ [ST]  Bản nháp ──Gửi Duyệt──► Chờ duyệt ............................. 6
│      ├─ Phiên Bản nháp → Sửa → Gửi Duyệt → Chờ duyệt, nhãn lưới đổi, lọc Chờ duyệt thấy ... VDP_01 P0  ★happy · CHNND_134
│      ├─ Gửi Duyệt ngay từ form Thêm mới → Chờ duyệt ..................... VDP_02 P0  CHNND_153
│      ├─ Bấm Gửi Duyệt liên tiếp → 1 phiên, Chờ duyệt .................... VDP_03 P2  CHNND_135
│      ├─ Gửi Duyệt khi thiếu trường bắt buộc → báo lỗi, không đổi trạng thái ... VDP_04 P1
│      ├─ Gửi Duyệt → quan_ly nhận thông báo (chuông) ..................... VDP_05 P1  CHNND_153
│      └─ Gửi Duyệt → thành phần chưa nhận thông báo, chưa thấy phiên ..... VDP_06 P1  CHNND_153
│
├─ UC-02  Duyệt (Công bố) ................................................ 7
│  └─ [ST]  Chờ duyệt ──Công bố (QL lịch đơn vị)──► Công bố ............... 7
│      ├─ quan_ly mở phiên Chờ duyệt → footer Công bố · Từ chối · Đóng .... VDP_07 P1  [Observed]
│      ├─ quan_ly Công bố → trạng thái Công bố, thông báo thành công ...... VDP_08 P0  ★happy · CHNND_140 · [chữ: PENDING Q-HKG-87]
│      ├─ Sau Công bố: chu_tri, thu_ky, thanh_vien, ho_tro nhận thông báo và thấy phiên ở Trang chủ / Lịch họp cá nhân đúng giờ ... VDP_09 P0  CHNND_148, 152
│      ├─ admin (có quyền Duyệt) Công bố phiên Chờ duyệt → Công bố ........ VDP_10 P1  D-24 · D-25
│      ├─ admin bấm «Công bố» ngay ở form Thêm mới → phiên Công bố thẳng, không qua Chờ duyệt ... VDP_11 P1  D-25
│      ├─ chu_tri mở phiên Chờ duyệt → không có Công bố / Từ chối ......... VDP_12 P1  [Observed chỉ Đóng]
│      └─ thu_ky, thanh_vien không thấy phiên Chờ duyệt ................... VDP_13 P1  CHNND_2–5
│
├─ UC-03  Từ chối ........................................................ 7
│  └─ [ST]  Chờ duyệt ──Từ chối + lý do──► Từ chối ........................ 7
│      ├─ quan_ly Từ chối + lý do → trạng thái Từ chối, người tạo nhận lý do ... VDP_14 P0  CHNND_141 · [chữ: PENDING Q-HKG-98]
│      ├─ Từ chối không nhập lý do → «Vui lòng nhập lý do từ chối», vẫn Chờ duyệt ... VDP_15 P1  CHNND_142 · [chữ: PENDING Q-HKG-87]
│      ├─ Lý do toàn khoảng trắng → như để trống .......................... VDP_16 P2
│      ├─ Hủy ở popup Từ chối → vẫn Chờ duyệt ............................. VDP_17 P2
│      ├─ Phiên bị từ chối: người tạo sửa → Gửi Duyệt lại → Chờ duyệt ..... VDP_18 P1  [PENDING Q-HKG-98]
│      ├─ Phiên bị từ chối không hiện với thành phần ...................... VDP_19 P2
│      └─ Lý do 1.000 ký tự, có `<b>` → lưu, hiển thị dạng text ........... VDP_20 P3  [PENDING Q-HKG-98 độ dài]
│
├─ UC-04  Sửa phiên Công bố .............................................. 8
│  └─ [DT]  Thay đổi × duyệt lại (CHNND_164–176) .......................... 8
│      ├─ Sửa tiêu đề (giữ thời gian, địa điểm) → vẫn Công bố, không duyệt lại ... VDP_21 P1  CHNND_164
│      ├─ Sửa thời gian → chuyển Chờ duyệt (phải duyệt lại) ............... VDP_22 P1  CHNND_165
│      ├─ Sửa địa điểm → chuyển Chờ duyệt ................................. VDP_23 P1  CHNND_166
│      ├─ Thêm khách mời / thành phần → duyệt lại không — ghi nhận ........ VDP_24 P1  CHNND_145 · [PENDING Q-HKG-97]
│      ├─ Thêm nội dung → duyệt lại ....................................... VDP_25 P2  CHNND_174
│      ├─ Xóa nội dung → duyệt lại ........................................ VDP_26 P2  CHNND_176
│      ├─ Sửa phiên Công bố → thành phần nhận thông báo cập nhật — ghi nhận ... VDP_27 P2  [PENDING Q-HKG-97]
│      └─ Footer phiên Công bố (admin): Lưu · Hủy phiên họp · Đóng ........ VDP_28 P2  [Observed]
│
├─ UC-05  Hủy phiên ...................................................... 8
│  └─ [ST]  Công bố ──Hủy + lý do──► Đã hủy (D-09) ........................ 8
│      ├─ Hủy phiên Công bố + lý do → Đã hủy, thành phần nhận thông báo lý do ... VDP_29 P0  CHNND_208 · [PENDING Q-HKG-99]
│      ├─ Hủy không nhập lý do — ghi nhận ................................. VDP_30 P1  [PENDING Q-HKG-99]
│      ├─ Bỏ qua ở popup Hủy → vẫn Công bố ................................ VDP_31 P2
│      ├─ quan_ly hủy phiên Công bố — ghi nhận quyền ...................... VDP_32 P1  README §4.1 · [PENDING Q-HKG-99]
│      ├─ Phiên Đã hủy: mở Sửa → không lưu được thay đổi .................. VDP_33 P1  D-09
│      ├─ Phiên Đã hủy: không có nút chuyển trạng thái nào ................ VDP_34 P1  D-09
│      ├─ Hủy được phiên Bản nháp / Chờ duyệt không — ghi nhận ............ VDP_35 P2  [PENDING Q-HKG-99]
│      └─ Hủy phiên Đang diễn ra — ghi nhận ............................... VDP_36 P2  [PENDING Q-HKG-48]
│
├─ UC-06  Bắt đầu & kết thúc ............................................. 10
│  └─ [ST]  Công bố ──Bắt đầu──► Đang diễn ra ──Kết thúc──► Hoàn thành .... 10
│      ├─ admin: panel Quản trị phiên Công bố → «Bắt đầu phiên họp» → Đang diễn ra ... VDP_37 P0  [Observed]
│      ├─ chu_tri: Xác nhận tham gia → Tham gia phiên họp → Bắt đầu phiên họp → Đang diễn ra ... VDP_38 P0  README §4.1 · L-02 #7982
│      ├─ thu_ky bắt đầu phiên — ghi nhận quyền ........................... VDP_39 P1  README §4.1
│      ├─ thanh_vien không có nút Bắt đầu ................................. VDP_40 P1
│      ├─ Bắt đầu trước giờ bắt đầu dự kiến — ghi nhận .................... VDP_41 P2  [PENDING Q-HKG-95]
│      ├─ Phiên Bản nháp / Chờ duyệt: panel Quản trị không có «Bắt đầu phiên họp» ... VDP_42 P1  [Observed]
│      ├─ admin: panel phiên Đang diễn ra → «Kết thúc phiên họp» → Hoàn thành ... VDP_43 P0  [chữ: PENDING Q-HKG-98]
│      ├─ chu_tri: Kết thúc phiên họp trong phòng → Hoàn thành ............ VDP_44 P1
│      ├─ Diễn biến ghi «Bắt đầu phiên họp» kèm giờ đúng .................. VDP_45 P1  [Observed lệch múi giờ]
│      └─ Quá giờ kết thúc mà chưa Kết thúc → tự chuyển trạng thái không — ghi nhận ... VDP_46 P2  [PENDING Q-HKG-95]
│
├─ UC-07  Trạng thái cuối & Đang diễn ra ................................. 7
│  ├─ [ST]  Hoàn thành (D-09) ............................................. 2
│  │   ├─ Phiên Hoàn thành: mở Sửa → không lưu được thay đổi .............. VDP_47 P1  D-09 · [Observed còn nút Lưu]
│  │   └─ Phiên Hoàn thành: không có nút chuyển trạng thái (Bắt đầu, Hủy, Gửi Duyệt) ... VDP_48 P1  D-09
│  └─ [ST]  Sửa phiên Đang diễn ra (CHNND_195–203) ........................ 5
│      ├─ Ô Địa điểm bị khóa .............................................. VDP_49 P2  CHNND_195, 203 · [PENDING Q-HKG-96]
│      ├─ Tăng thời gian kết thúc (không đụng phiên khác) → không duyệt lại ... VDP_50 P2  CHNND_196 · [PENDING Q-HKG-96]
│      ├─ Thêm nội dung vào khoảng đã qua → không cho ..................... VDP_51 P2  CHNND_198 · [PENDING Q-HKG-96]
│      ├─ Xóa nội dung đã / đang diễn ra → chặn kèm thông báo ............. VDP_52 P2  CHNND_201–202 · [PENDING Q-HKG-96]
│      └─ Xóa nội dung chưa diễn ra → cho xóa ............................. VDP_53 P3  CHNND_200 · [PENDING Q-HKG-96]
│
├─ UC-08  Xóa phiên theo trạng thái ...................................... 13
│  └─ [DT]  Trạng thái × được xóa (CHNND_204–211) ......................... 13
│      ├─ Xóa phiên Bản nháp → popup → thông báo thành công, mất khỏi lưới ... VDP_54 P0  ★happy · CHNND_204 · [chữ: PENDING Q-HKG-87]
│      ├─ Xóa phiên Chờ duyệt → thành công ................................ VDP_55 P1  CHNND_207
│      ├─ Xóa phiên Từ chối → thành công .................................. VDP_56 P1  CHNND_205
│      ├─ Xóa phiên Đã hủy → thành công ................................... VDP_57 P1  CHNND_206
│      ├─ Xóa phiên Công bố → «Phiên họp đã được công bố, không thể xóa!» ... VDP_58 P0  CHNND_209
│      ├─ Xóa phiên Đang diễn ra → chặn ................................... VDP_59 P1  CHNND_210
│      ├─ Xóa phiên Hoàn thành → chặn ..................................... VDP_60 P1  CHNND_211
│      ├─ Popup xóa nêu đúng tên phiên; Hủy → phiên còn ................... VDP_61 P2  mục 14
│      ├─ Đóng popup xóa bằng X / Esc / bấm ra ngoài — ghi nhận ........... VDP_62 P3  [PENDING Q-HKG-68]
│      ├─ Xóa thật hay xóa mềm — đọc lại qua API sau khi xóa .............. VDP_63 P3  [PENDING Q-HKG-73]
│      ├─ Hai tab cùng xóa một phiên → tab thứ hai báo không còn tồn tại, không lỗi 500 ... VDP_64 P3
│      ├─ Hủy rồi xóa phiên → phiên biến mất khỏi Lịch họp cá nhân của thành phần ... VDP_65 P2  CHNND_208
│      └─ quan_ly bấm Xóa trên thanh công cụ với phiên đã chọn — ghi nhận quyền ... VDP_66 P2  [PENDING Q-HKG-94]
│
├─ UC-09  Ma trận nút trạng thái × vai trò ............................... 8
│  └─ [DT]  Mục 16 — mỗi ô một case (dữ liệu tạo mới) ..................... 8
│      ├─ admin × Bản nháp: Lưu · Gửi Duyệt · Đóng; không có Công bố / Từ chối / Hủy ... VDP_67 P2  [Observed]
│      ├─ admin × Chờ duyệt: Lưu · Công bố · Từ chối · Đóng ............... VDP_68 P2  [Observed]
│      ├─ admin × Công bố: form Lưu · Hủy phiên họp · Đóng; panel có Bắt đầu ... VDP_69 P2  [Observed]
│      ├─ admin × Đang diễn ra: form Lưu · Đóng; panel có Kết thúc ........ VDP_70 P2  [Observed]
│      ├─ quan_ly × Chờ duyệt: Công bố · Từ chối · Đóng, không có Lưu ..... VDP_71 P1  [Observed]
│      ├─ quan_ly × Bản nháp: thấy và làm được gì — ghi nhận .............. VDP_72 P2  [PENDING Q-HKG-94]
│      ├─ chu_tri × mọi trạng thái: form Sửa chỉ có Đóng .................. VDP_73 P2  [Observed]
│      └─ Nhãn nút đúng chính tả (ví dụ «Gửi Duyệt» viết hoa chữ D) — ghi nhận ... VDP_74 P3
│
├─ UC-10  Đồng thời & an toàn ............................................ 4
│  └─ [EG]  Xung đột và gọi API trái quyền (lane security) ................ 4
│      ├─ quan_ly Công bố ở tab 1 trong khi admin Từ chối ở tab 2 → người sau nhận thông báo đã đổi ... VDP_75 P2  [PENDING Q-HKG-81]
│      ├─ thanh_vien gọi API duyệt / hủy phiên QA-AUTOTEST → bị từ chối ... VDP_76 P0  [security]
│      ├─ chu_tri gọi API duyệt phiên mình chủ trì → bị từ chối ........... VDP_77 P1  [security]
│      └─ Gọi API bắt đầu phiên đang Bản nháp → server không cho nhảy trạng thái ... VDP_78 P1  [security]
│
├─ UC-11  Bổ sung sau review ............................................. 6
│  └─ [ST]  Case phát sinh Jordan W2 ...................................... 6
│      ├─ Đang diễn ra: thêm khách mời → Lưu → không chuyển Chờ duyệt ..... VDP_79 P1  CHNND_146 · [PENDING Q-HKG-96] · Jordan W2 #31
│      ├─ Đang diễn ra: kéo dài giờ kết thúc trùng phiên khác cùng phòng → gửi duyệt lại ... VDP_80 P1  CHNND_147, 197 · [PENDING Q-HKG-96 · Q-HKG-101] · Jordan W2 #32
│      ├─ Đang diễn ra: thêm nội dung vào khoảng chưa diễn ra → cho thêm, duyệt lại ... VDP_81 P1  CHNND_199 · [PENDING Q-HKG-96] · Jordan W2 #33
│      ├─ Vòng Công bố → sửa giờ → Chờ duyệt → Công bố lại; thành phần thấy giờ mới ... VDP_82 P1  CHNND_165 · Jordan W2 #35
│      ├─ chu_tri, thu_ky thấy phiên đã công bố ở danh sách Phiên họp và Lịch họp cá nhân ... VDP_83 P2  CHNND_2, 3 · [PENDING Q-HKG-94] · Jordan W2 #38
│      └─ Xóa phiên Chờ duyệt ở cửa sổ 1, quan_ly Công bố ở cửa sổ 2 → báo không còn tồn tại ... VDP_84 P2  [PENDING Q-HKG-81] · Jordan W2 #39
│
└─ [ET]  Charter ET-W2-VDP · đi hết vòng đời với 2 phiên song song cùng phòng, 3 vai trò · 45 phút
```

### 4.3 Bảng happy path

| Chuyển trạng thái | Vai trò thực hiện | Dữ liệu | Case |
|---|---|---|---|
| Bản nháp → Chờ duyệt | admin | phiên mới tạo | VDP_01–02 |
| Chờ duyệt → Công bố | quan_ly | phiên mới gửi duyệt | VDP_08–09 |
| Chờ duyệt → Từ chối → Chờ duyệt | quan_ly · admin | phiên mới | VDP_14, 18 |
| Công bố → Chờ duyệt (sửa) | admin | phiên mới công bố | VDP_22–23 |
| Công bố → Đã hủy → xóa | admin | phiên mới công bố | VDP_29, 57, 65 |
| Công bố → Đang diễn ra → Hoàn thành | admin (panel) · chu_tri (phòng) | phiên mới công bố, giờ bắt đầu = hiện tại | VDP_37–38, 43–44 |

### 4.4 Ma trận control (nút theo trạng thái)

| Nút / hành động | Hiện đúng | Thực hiện thành công | Không hiện / bị chặn |
|---|---|---|---|
| Gửi Duyệt | VDP_67 | VDP_01–03 | VDP_04 |
| Công bố (duyệt) | VDP_07, 68, 71 | VDP_08, 10 | VDP_12, 77 |
| Từ chối | VDP_07, 68 | VDP_14 | VDP_15–17 |
| Hủy phiên họp | VDP_69 | VDP_29 | VDP_30–31, 34, 48 |
| Bắt đầu / Kết thúc | VDP_69–70 | VDP_37–38, 43–44 | VDP_40, 42, 78 |
| Xóa | VDP_61 | VDP_54–57 | VDP_58–60 |

---

## 4b. Tổng

Phiên họp - Danh sách 90 · Phiên họp - Tạo sửa 163 · Phiên họp - Vòng đời 84 · **tổng 337 TC + 3 charter**. Priority: P0 18 · P1 89 · P2 131 · P3 99. Ghi nhận/PENDING 112 · lane security 10.

## 5. Đề xuất gộp

Không đề xuất gộp. Wave 1 QA không duyệt G1/G2 (R-52) nên wave 2 sinh đủ từng nhánh theo checklist, kể cả cơ chế lưới đã có ở wave 1.

## 6. ⚠ CHỖ HỞ — câu hỏi mới (nối tiếp Q-HKG-86) và câu dùng lại

| Q | Câu hỏi | Ảnh hưởng | Hỏi ai |
|---|---|---|---|
| Q-HKG-87 | Chữ thông báo phiên họp: spec (UI cũ) «Vui lòng điền tiêu đề cho phiên họp!», «Vui lòng không bỏ trống loại phiên họp!», «Vui lòng chọn địa điểm phòng họp…», «Vui lòng chọn người chủ trì…», «Thêm phiên họp thành công», «Cập nhật phiên họp thành công», «Xóa thành công phiên họp!», «Phê duyệt phiên họp thành công», «Vui lòng nhập lý do từ chối» — UI iMeeting đã đổi chữ validation (6 câu Observed). Theo bên nào? Chữ toast thành công và popup xóa chưa quan sát. | DSP_44, TSP_08, TSP_23, TSP_28, TSP_29, TSP_49, TSP_63, TSP_84, TSP_117, TSP_125, TSP_135, VDP_08, VDP_15, VDP_54 · 14 TC | BA |
| Q-HKG-88 | Chủ trì chọn 1 hay nhiều? Thư ký: spec bắt buộc + chỉ 1 + loại trừ chủ trì (CHNND_60–63), UI không có dấu * — còn bắt buộc không? | TSP_82, TSP_86, TSP_87, TSP_88 · 4 TC | BA |
| Q-HKG-89 | Giấy mời có bắt buộc khi lưu/gửi duyệt phiên không? Spec CHNND_158 bắt buộc, UI không có dấu *. | TSP_160 · 1 TC | BA |
| Q-HKG-90 | Mặc định form: spec Loại/Địa điểm = giá trị đầu danh sách (CHNND_10, 36), UI để trống · ngày giờ mặc định «bây giờ → +4 giờ» · định dạng DD-MM-YYYY (spec dd/mm/yyyy) · spec cấm chọn quá khứ (CHNND_101), lịch không chặn · đổi ngày bắt đầu có kéo ngày kết thúc · công tắc «Chuẩn bị tài liệu sau khi công bố» mặc định Tắt — đúng thiết kế? | TSP_01, TSP_53, TSP_69, TSP_70, TSP_76, TSP_105 · 6 TC | BA |
| Q-HKG-91 | «Gửi Email» mặc định Bật và «Tiêu đề email» bắt buộc khi bật → không nhập thì không Lưu được phiên. Đúng thiết kế? Mặc định nên Bật hay Tắt? | TSP_10, TSP_110, TSP_111 · 3 TC | BA |
| Q-HKG-92 | Đóng / F5 / Esc khi đang nhập dở form phiên: spec mâu thuẫn — CHNND_133 «lưu vào bản nháp», CHNND_139 «không tạo bản nháp», CHNND_163 «F5 vẫn ở màn thêm mới». UI: không hỏi, không lưu. Theo bên nào? | TSP_14, TSP_16, TSP_17 · 3 TC | BA |
| Q-HKG-93 | Ai được tạo phiên họp? Trên hệ chỉ admin có nút Thêm mới; «người có vai trò tạo phiên họp» (CHNND_1) là tài khoản nào — `quan_ly` có quyền tạo không? | DSP_82 · 1 TC | BA |
| Q-HKG-94 | Phạm vi danh sách /admin/meetings theo vai trò: Observed chu_tri và quan_ly thấy cả 12 phiên (kể cả không liên quan), thu_ky 3, thanh_vien/ho_tro 0 dù là thành phần phiên Công bố. Spec CHNND_2–7: chủ trì/thư ký xem phiên đã công bố tại danh sách; người tham dự xem ở lịch cá nhân. Đúng? quan_ly xóa / làm gì với phiên Bản nháp? | DSP_77, DSP_78, DSP_79, DSP_80, DSP_81, VDP_66, VDP_72, VDP_83 · 8 TC | BA |
| Q-HKG-95 | Bắt đầu phiên trước giờ dự kiến có được không? Quá giờ kết thúc mà chưa Kết thúc thì trạng thái tự đổi không? | VDP_41, VDP_46 · 2 TC | BA |
| Q-HKG-96 | Sửa phiên Đang diễn ra: trường nào sửa được (spec CHNND_195–203 chưa test: khóa Địa điểm, thêm/xóa nội dung theo thời điểm, gia hạn không duyệt lại). D-09 «chưa nêu». | VDP_49, VDP_50, VDP_51, VDP_52, VDP_53, VDP_79, VDP_80, VDP_81 · 8 TC | BA |
| Q-HKG-97 | Sửa phiên Công bố: đổi khách mời / thành phần / nội dung có phải duyệt lại không (CHNND_145 có khách mời, CHNND_164 chỉ thời gian–địa điểm)? Thành phần có nhận thông báo cập nhật không? | VDP_24, VDP_27 · 2 TC | BA |
| Q-HKG-98 | Nhãn trạng thái: D-08 «Bị từ chối», «Đã diễn ra» — bộ lọc UI «Từ chối», «Hoàn thành». Chấm theo chữ nào? Sau Từ chối người tạo sửa và Gửi Duyệt lại được không? Lý do từ chối tối đa bao nhiêu ký tự? | DSP_11, DSP_59, VDP_14, VDP_18, VDP_20, VDP_43 · 6 TC | BA |
| Q-HKG-99 | Hủy phiên: lý do có bắt buộc không? Ai được hủy (người tạo, QL lịch đơn vị — form của quan_ly không có nút Hủy)? Hủy được ở Bản nháp / Chờ duyệt không? | VDP_29, VDP_30, VDP_32, VDP_35 · 4 TC | BA |
| Q-HKG-101 | Đặt trùng phòng cùng giờ với phiên khác: chặn, cảnh báo hay cho phép? Timeline phòng họp (CHNND_21–23) còn trong phạm vi không — UI không thấy. | TSP_51, TSP_52, VDP_80 · 3 TC | BA |
| Q-HKG-102 | Nội dung phiên: giờ mặc định khi Thêm nội dung · phải nằm trong thời gian phiên? được chồng giờ? kết thúc ≤ bắt đầu báo gì · đổi giờ bắt đầu phiên có dời nội dung (CHNND_169, 183) · «Đồng bộ thành phần / tài liệu» (CHNND_124–127) còn không. | TSP_113, TSP_119, TSP_120, TSP_121, TSP_131, TSP_137, TSP_139 · 7 TC | BA |
| Q-HKG-103 | Danh sách phiên: sắp xếp mặc định (API creationTime desc), cỡ trang và các mức, «Đến trang» nhập sai, trim từ khóa, màu nhãn trạng thái, nghĩa lọc Thời gian bắt đầu/kết thúc (theo ngày bắt đầu? giao khoảng?), bộ lọc Loại/Địa điểm có mục Không hoạt động không. | DSP_12, DSP_13, DSP_14, DSP_15, DSP_20, DSP_42, DSP_61, DSP_62, DSP_64, DSP_65, DSP_66 · 11 TC | BA |
| Q-HKG-104 | Tiêu đề phiên «không giới hạn» (CHNND_31) — giới hạn thật của DB/API là bao nhiêu? | TSP_34, TSP_35 · 2 TC | Dev |

**Dùng lại câu đã mở** (thêm ID wave 2 vào dòng «Điền vào» của câu đó, không tạo mã mới — R-29): Q-HKG-48 · 53 · 55 · 56 · 64 · 68 · 70 · 73 · 74 · 75 · 76 · 77 · 78 · 79 · 80 · 81 · 85.

## 7. Thứ tự sinh & dữ liệu

- Sinh TSP → VDP → DSP (DSP cần phiên đủ trạng thái do VDP mô tả cách dựng).
- Case cần phiên **Công bố** dựng bằng: tạo (admin) → Gửi Duyệt → `quan_ly` Công bố. admin Công bố thẳng được (D-25) nhưng tiên quyết giữ đường `quan_ly` để bám luồng duyệt thật.
- Case cần **Đang diễn ra / Hoàn thành**: phiên mới công bố với giờ bắt đầu = hiện tại → Bắt đầu (panel Quản trị) → (Kết thúc).
- Phân trang (DSP_16–17, 22) tạo 10/11 phiên bằng Sao chép từ một phiên `QA-AUTOTEST` của case (R-50), dọn bằng Xóa hàng loạt rồi kiểm 0 dòng.

## 8. Cần bạn trả lời trước khi sinh

1. **Prefix và tên sheet:** `HKG_DSP_` «Phiên họp - Danh sách» · `HKG_TSP_` «Phiên họp - Tạo sửa» · `HKG_VDP_` «Phiên họp - Vòng đời» — được không?
2. Có nhánh nào **thừa** / **thiếu**? (gợi ý xem: phạm vi tab Tài liệu/Phiếu/Sơ đồ đã đẩy sang wave sau)
3. Các `⚠0` (độ dài ô tìm — Q-77; giới hạn tiêu đề — Q-104): cho số luôn hay để case `BLOCKED`?
4. Priority đã hợp lý chưa?

Gõ `ok` nếu duyệt nguyên trạng.
