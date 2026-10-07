# Blueprint wave 1 — Loại phiên họp · Phòng họp · Khách mời (hệ iMeeting)

> `gen-testcase` mode manual · Morgan · Phase 3 · 2026-10-06 · **🚪 CỔNG CỨNG — chưa sinh case nào**
> Kế hoạch đã chốt: `KE-HOACH-PHAM-VI_20261006.md` §7 (wave 1, prefix `HKG_<MÃ>_NN`, chỉ Web, 12 cột).

## 0. Nguồn & dấu vân tay

| Nguồn | Nội dung | Source Type |
|---|---|---|
| `Test Report Loại phiên họp.xlsx` (LPH_1…105) | quy tắc trường, thông báo, xóa, auto-fill sang phiên | FSD (report khách — UI cũ) |
| `Test Report Quản lý phòng họp.xlsx` (CHPH_1…165) | quy tắc trường, tọa độ, sơ đồ 50MB, xóa | FSD (UI cũ) |
| `Note Quản lý khách mời & Cuộc họp nhiều nội dung.docx` | SĐT/email bỏ bắt buộc, validate, lỗi chữ đỏ dưới trường, tìm theo SĐT/email, xóa hàng loạt, chỉ ảnh | BR (note demo) |
| Khảo sát UI iMeeting 2026-10-06 (`results/survey-wave1-controls-…T09-02-47`, `survey-wave1-validation-…`) | control, maxlength, mặc định, thông báo validation | **Observed** — không tự dùng để chấm Fail |
| `checklist_case_theo_loai_control.md` | case bắt buộc theo control (giữ nguyên toàn bộ) | Checklist |

Môi trường `https://hopkhonggiay.ddns.net` · tài khoản `admin_A` (+ `thanh_vien`, `quan_ly` cho phân quyền, `D-22`).

**Quan sát UI (Observed):**

| Màn | Lưới | Form (modal Ant Design v6) |
|---|---|---|
| Loại phiên họp `/admin/meeting-types` | cột chọn · Tên loại phiên họp · Mô tả · Trạng thái · Hành động (Sửa, Xóa) · ô tìm «Tìm theo tên, mô tả» · droplist «Trạng thái» (Hoạt động / Không hoạt động) · Làm mới · Thêm mới · Xóa đã chọn · Xóa bộ lọc · 10/trang + đổi cỡ trang | Tên* (maxlength 256) · Mô tả (textarea, không maxlength) · Địa điểm mặc định (chọn 1, có tìm, nguồn = phòng họp) · Trạng thái* (mặc định Hoạt động, không xóa được) · vùng gập «Thành phần tham gia mặc định»: Chủ trì · Thư ký · Người tham gia (người **và đơn vị**) · Khách mời · Người hỗ trợ — đều **chọn nhiều, có tìm** · Hủy · Lưu · X · bấm Lưu khi Tên trống → «Nhập tên loại phiên họp» |
| Phòng họp `/admin/meeting-rooms` | cột chọn · Mã phòng họp · Tên phòng họp · Kinh độ · Vĩ độ · Trạng thái · Hành động · ô tìm «Tìm theo tên, mã phòng» · droplist Trạng thái · cùng bộ nút | Mã phòng họp* (tự sinh `PH<số>`, disabled) · Tên phòng* (maxlength 256, placeholder «Nhập tên phòng họp») · Trạng thái* (mặc định Hoạt động) · Kinh độ (số, −180…180) · Vĩ độ (số, −90…90) · Sơ đồ phòng họp (kéo-thả / chọn, accept `.jpg,.jpeg,.png,.webp,.svg`) · «Chọn từ thư viện tài liệu» (Thư viện văn bản / cá nhân / dùng chung) · nhập 200 → tự thành 180, −91 → −90, chữ bị bỏ · Tên trống → «Nhập tên phòng họp» |
| Khách mời `/admin/meeting-guests` | cột chọn · Họ và tên · Số điện thoại · Email · Đơn vị · Chức vụ · Trạng thái · Hành động · ô tìm «Tìm theo tên, số điện thoại, email» · Tìm kiếm nâng cao (Đơn vị · Chức vụ · Trạng thái) · Xóa bộ lọc · **không có droplist trạng thái riêng** | Ảnh đại diện (accept `image/png,image/jpeg,image/jpg`, nút Tải lên) · Họ và tên* (128) · Ngày sinh (date picker, placeholder «Chọn thời điểm») · Giới tính (radio Nam/Nữ, mặc định Nam) · Trạng thái hoạt động* (radio, mặc định Hoạt động) · Đơn vị (128) · Chức vụ (128) · Số điện thoại (15) · Email · công tắc «Nhận lịch họp qua Email» (mặc định tắt) · lỗi: «Họ và tên không được để trống», «Chỉ được nhập số», «Email không hợp lệ» · nhập ngày `32/04/2009` → ô bị **xóa im lặng** |

## 1. Quy ước chung cho cả wave

- **Dữ liệu (R-38, R-26):** case luồng/logic tạo bản ghi mới trong case, tên `QA-AUTOTEST <TC_ID> <RUN_ID>` (RUN_ID = yyyyMMddHHmm). Case chỉ soi giao diện/lọc được dùng dữ liệu đang hiển thị.
- **Sau case (D-01, D-02, R-41):** xóa bản ghi `QA-AUTOTEST` vừa tạo, Làm mới, tìm lại → không còn. Bản ghi bị gán vào phiên (case «đang được sử dụng») phải xóa phiên trước rồi mới xóa loại/phòng/khách.
- **Bảo mật (R-43):** case XSS/SQLi/DevTools/cURL trái quyền có tiên quyết «chỉ chạy khi gọi lane security».
- **Chữ thông báo (R-20, R-32):** spec (UI cũ) lệch UI mới → kỳ vọng `[PENDING Q&A]` ở **một case gốc**, case khác trỏ về.
- **Priority:** P0 tạo/sửa/xóa thành công, xóa bản ghi đang dùng, chưa đăng nhập · P1 BR chính, unique, bắt buộc, cross-module · P2 hành vi thường · P3 giao diện/bàn phím.

---

## 2. Sheet «Loại phiên họp» — prefix `HKG_LPH_` — **153 TC**

### 2.1 Business rule

| BR | Nội dung | Nguồn |
|---|---|---|
| LPH-BR01 | Tên bắt buộc; toàn khoảng trắng = trống | LPH_35–36 |
| LPH-BR02 | Tên tự trim đầu/cuối | LPH_37 |
| LPH-BR03 | Tên unique → «Tên loại phiên họp đã tồn tại» | LPH_40 |
| LPH-BR04 | Tên tối đa 256 ký tự, ký tự sau 256 tự loại bỏ | LPH_42 · maxlength 256 |
| LPH-BR05 | Tên/Mô tả nhận ký tự đặc biệt, số, thẻ HTML — lưu được, không thực thi | LPH_38–39, 43, 51, 56 |
| LPH-BR06 | Mô tả không bắt buộc, trim, không giới hạn, được trùng | LPH_48–55 |
| LPH-BR07 | Trạng thái bắt buộc: Hoạt động / Không hoạt động | LPH_45, 18 |
| LPH-BR08 | Loại Không hoạt động không hiện khi chọn loại cho phiên | LPH_46 |
| LPH-BR09 | Loại đã gán phiên: Trạng thái bị vô hiệu; sửa trường khác được, phiên đã gán giữ nguyên | LPH_47, 82 |
| LPH-BR10 | Địa điểm mặc định chọn 1, không bắt buộc | LPH_72–74 |
| LPH-BR11 | Chủ trì chọn 1; Thư ký/Người tham dự/Khách mời/Hỗ trợ chọn nhiều, người đã chọn không còn trong danh sách; đều không bắt buộc | LPH_57–71 |
| LPH-BR12 | Thêm: «Thêm mới loại phiên họp thành công», về danh sách; Sửa: «Chỉnh sửa loại phiên họp thành công» | LPH_75–81 |
| LPH-BR13 | Hủy / X / F5 khi thêm-sửa → không lưu | LPH_77–79, 83–85 |
| LPH-BR14 | Xóa: popup «Bạn có chắc chắn muốn xóa loại phiên họp <Tên>?» → «Xóa loại phiên họp thành công!»; xóa nhiều «… xóa <n> loại phiên họp không?» | LPH_86–90 |
| LPH-BR15 | Xóa loại đang gán phiên → «Loại phiên họp đang được sử dụng. Không thể xóa!» | LPH_88 |
| LPH-BR16 | Tìm: đúng tên, không dấu, một phần, từ cuối, Enter, trim, HTML; không có → «Không có kết quả phù hợp»; F5 → về danh sách mặc định | LPH_8–17 |
| LPH-BR17 | Auto-fill Địa điểm + Thành phần mặc định vào phiên mới / phiên đang sửa; đổi loại → theo loại mới | LPH_102–105 |
| LPH-BR18 | Vai trò chỉ xem: popup xem, mọi trường disable | LPH_91–94 |

**Spec mismatch (UI cũ ↔ iMeeting):** tìm kiếm nâng cao (LPH_18–30, 95–101) → nay là ô tìm + droplist Trạng thái + Xóa bộ lọc · thông báo bắt buộc · Chủ trì chọn nhiều · Người tham gia có đơn vị.

### 2.2 Cây

```
SHEET: Loại phiên họp          prefix HKG_LPH          153 TC + 1 charter
│
├─ UC-01  Danh sách .................................................... 28
│  ├─ [CL]  Happy path & mặc định màn danh sách ......................... 6
│  │   ├─ Mở màn: URL, tiêu đề, 5 cột, 4 nút, ô tìm, droplist, phân trang  LPH_01 P1  ★happy
│  │   ├─ Tổng thể giao diện danh sách (bố cục, font, chính tả) .......... LPH_02 P3
│  │   ├─ Menu «Loại phiên họp» nổi bật + tiêu đề tab trình duyệt ........ LPH_03 P3
│  │   ├─ Tab theo thứ tự trái→phải, trên→dưới ........................... LPH_04 P3
│  │   ├─ Shift+Tab ngược thứ tự ......................................... LPH_05 P3
│  │   └─ Zoom 80% / 120% / 200% không vỡ ................................ LPH_06 P3
│  ├─ [GRID]  Cột & phân trang (15.1–15.4) .............................. 10
│  │   ├─ Bản ghi vừa tạo hiện đủ Tên, Mô tả, nhãn «Hoạt động» ........... LPH_07 P2
│  │   ├─ Tên 256 ký tự + Mô tả 1.000 ký tự → cắt «…»/tooltip, lưới không vỡ LPH_08 P2
│  │   ├─ Thứ tự mặc định (bản ghi mới đứng đâu) — ghi nhận ............. LPH_09 P2  [PENDING Q-HKG-72]
│  │   ├─ Mặc định 10 bản ghi/trang, nhãn «1-N / M» khớp tổng ............ LPH_10 P2  [PENDING Q-HKG-72]
│  │   ├─ Đúng 10 bản ghi → không có trang 2 (biên N) .................... LPH_11 P2
│  │   ├─ 11 bản ghi → trang 1: 10, trang 2: 1 (biên N+1) ................ LPH_12 P2
│  │   ├─ [‹] disable trang đầu, [›] disable trang cuối ................. LPH_13 P3
│  │   ├─ Đổi cỡ trang từng mức → số dòng đúng ........................... LPH_14 P3
│  │   ├─ Chuyển trang giữ từ khóa + lọc ................................. LPH_15 P3
│  │   └─ Xóa bản ghi duy nhất trang cuối → lùi về trang trước .......... LPH_16 P3
│  ├─ [CL]  Checkbox lưới (6.3) ......................................... 8
│  │   ├─ Check «Tất cả» → mọi dòng của trang checked .................... LPH_17 P2
│  │   ├─ Bỏ «Tất cả» → bỏ hết ........................................... LPH_18 P2
│  │   ├─ Check 1 dòng → «Tất cả» một phần, «Xóa đã chọn» enable ......... LPH_19 P2
│  │   ├─ Check đủ từng dòng → «Tất cả» chọn hết ......................... LPH_20 P3
│  │   ├─ Bỏ 1 dòng khi đang chọn hết → một phần ......................... LPH_21 P3
│  │   ├─ Bỏ hết từng dòng → «Tất cả» trống, «Xóa đã chọn» disable ...... LPH_22 P2
│  │   ├─ «Tất cả» áp trang hiện tại hay toàn bộ — ghi nhận .............. LPH_23 P3  [PENDING Q-HKG-75]
│  │   └─ Check → chuyển trang → quay lại — ghi nhận ...................... LPH_24 P3  [PENDING Q-HKG-75]
│  └─ [CL]  Nút Làm mới (13.3) .......................................... 4
│      ├─ Có từ khóa + lọc → Làm mới giữ nguyên bộ lọc (✅ #10) ........... LPH_25 P2
│      ├─ Bản ghi đổi ở tab khác → Làm mới hiện dữ liệu mới .............. LPH_26 P2
│      ├─ Đang check dòng → Làm mới — ghi nhận giữ/bỏ check .............. LPH_27 P3  [PENDING Q-HKG-74]
│      └─ Bấm Làm mới liên tục → không lỗi, không gửi lặp ................ LPH_28 P3
│
├─ UC-02  Tìm kiếm & lọc ............................................... 21
│  ├─ [EP]  Ô tìm kiếm (2.6 · 13.2) ..................................... 15
│  │   ├─ Tên đầy đủ «QA-AUTOTEST LPH_29 <RUN>» → đúng 1 dòng ........... LPH_29 P1  ★happy
│  │   ├─ Một phần / từ cuối của tên .................................... LPH_30 P2
│  │   ├─ Theo Mô tả (phạm vi «tên, mô tả») ............................. LPH_31 P2
│  │   ├─ Không dấu «qa-autotest hop» ra tên có dấu (LPH_9) ............. LPH_32 P2
│  │   ├─ Chữ HOA vs thường — ghi nhận .................................. LPH_33 P3  [PENDING Q-HKG-76]
│  │   ├─ Khoảng trắng đầu/cuối → tự trim (LPH_15) ...................... LPH_34 P2
│  │   ├─ Toàn khoảng trắng → như không nhập ............................ LPH_35 P3
│  │   ├─ «xyz123khongtontai» → «Không có kết quả phù hợp» .............. LPH_36 P2  [chữ: PENDING Q-HKG-51]
│  │   ├─ Enter kích hoạt tìm (LPH_13) .................................. LPH_37 P3
│  │   ├─ Ký tự đặc biệt `"!#$^*[]\'{}"?` → không lỗi ................... LPH_38 P3
│  │   ├─ `%` và `_` không thành ký tự đại diện ......................... LPH_39 P3
│  │   ├─ Dán (Ctrl+V) từ khóa hợp lệ ................................... LPH_40 P3
│  │   ├─ Từ khóa 500 ký tự → không lỗi ................................. LPH_41 P3  [⚠0 MAX — Q-HKG-77]
│  │   ├─ F5 sau khi tìm → về danh sách mặc định (LPH_17) ................ LPH_42 P2  [Q-HKG-55]
│  │   └─ Xóa từ khóa → danh sách đầy đủ ................................ LPH_43 P3
│  └─ [EP]  Droplist lọc Trạng thái (3) ................................. 6
│      ├─ Mặc định «Trạng thái» (không lọc), 2 giá trị, không trùng ...... LPH_44 P2
│      ├─ Lọc «Hoạt động» → chỉ dòng Hoạt động .......................... LPH_45 P1
│      ├─ Lọc «Không hoạt động» → chỉ dòng Không hoạt động .............. LPH_46 P1
│      ├─ Từ khóa + Trạng thái → thỏa cả hai ............................ LPH_47 P2
│      ├─ «Xóa bộ lọc» → xóa từ khóa và trạng thái ...................... LPH_48 P2
│      └─ Mở/đóng (click ngoài, Esc), đổi giá trị khác .................. LPH_49 P3
│
├─ UC-03  Thêm mới ..................................................... 68
│  ├─ [CL]  Mặc định form ............................................... 5
│  │   ├─ Modal «Thêm loại phiên họp»: giá trị/placeholder từng ô, Trạng thái = Hoạt động, 5 ô thành phần, Hủy/Lưu/X  LPH_50 P1  [Trạng thái mặc định: Q-HKG-71]
│  │   ├─ Focus vào ô Tên khi mở form ................................... LPH_51 P3
│  │   ├─ Tổng thể giao diện form + dấu * đúng 2 ô ...................... LPH_52 P3
│  │   ├─ Gập / mở vùng «Thành phần tham gia mặc định» ................... LPH_53 P3
│  │   └─ Enter khi chưa focus nút → thực hiện Lưu ...................... LPH_54 P3
│  ├─ [EP]  Happy path ................................................. 4
│  │   ├─ Chỉ trường bắt buộc → toast «Thêm mới loại phiên họp thành công», dòng mới trên lưới  LPH_55 P0  ★happy
│  │   ├─ Đủ mọi trường (mô tả, địa điểm, 5 nhóm thành phần) → mở Sửa thấy đủ  LPH_56 P0  ★happy
│  │   ├─ Trạng thái «Không hoạt động» ................................... LPH_57 P1
│  │   └─ Lưu xong bấm Thêm mới lần nữa → form trống (LPH_33) ........... LPH_58 P2
│  ├─ [CL]  Tên loại phiên họp (2.1 · 2.2 unique) ...................... 23
│  │   ├─ Để trống → lỗi, không lưu — **case gốc chữ thông báo** ........ LPH_59 P1  [Q-HKG-51]
│  │   ├─ Toàn khoảng trắng → như để trống .............................. LPH_60 P1
│  │   ├─ «  QA-AUTOTEST … » → lưu đã trim (mở Sửa kiểm) ................ LPH_61 P2
│  │   ├─ Ký tự đặc biệt `@#$%^*~/\,|;:(){}[]+=?!_-` → lưu, hiển thị đúng LPH_62 P2
│  │   ├─ Chỉ số `20261006` → lưu ....................................... LPH_63 P3
│  │   ├─ Tiếng Việt có dấu, hoa/thường lẫn → lưu đúng ................. LPH_64 P2
│  │   ├─ Emoji «📢 Họp QA-AUTOTEST …» (riêng, R-36) .................... LPH_65 P3
│  │   ├─ `null` / `undefined` / `O'Brien` / `Anh-Tuấn` → lưu đúng ...... LPH_66 P3
│  │   ├─ Đúng 256 ký tự → lưu, mở lại đủ 256 (BVA max) ................. LPH_67 P1
│  │   ├─ 255 ký tự → lưu (BVA max−1) ................................... LPH_68 P2
│  │   ├─ Gõ 257 ký tự → ô chỉ nhận 256 (BVA max+1, LPH_42) ............. LPH_69 P1
│  │   ├─ Dán chuỗi 500 ký tự → chỉ nhận 256 ............................ LPH_70 P2
│  │   ├─ 256 ký tự tiếng Việt có dấu → nhận đủ (đếm theo ký tự) ........ LPH_71 P2
│  │   ├─ Dán chuỗi có xuống dòng / tab → không hỏng dữ liệu ............ LPH_72 P3
│  │   ├─ Trùng tên loại khác → «Tên loại phiên họp đã tồn tại» ......... LPH_73 P1
│  │   ├─ Trùng khác hoa/thường — ghi nhận .............................. LPH_74 P2  [PENDING Q-HKG-76]
│  │   ├─ Trùng khi thêm khoảng trắng đầu/cuối → coi là trùng ........... LPH_75 P2
│  │   ├─ Trùng tên loại đã xóa — ghi nhận .............................. LPH_76 P2  [PENDING Q-HKG-73]
│  │   ├─ Khác dấu `Hop` / `Họp` — ghi nhận ............................. LPH_77 P3  [PENDING Q-HKG-76]
│  │   ├─ Thẻ HTML `<b>QA</b>` → lưu, hiển thị dạng text (LPH_43) ....... LPH_78 P2
│  │   ├─ Gõ tiếng Việt bằng Telex 256 ký tự → maxlength không sai (R-47) LPH_79 P3
│  │   ├─ Khoảng trắng đặc biệt (NBSP / zero-width) toàn ô — ghi nhận ... LPH_80 P3  [PENDING Q-HKG-78]
│  │   └─ Bỏ maxlength bằng DevTools, gửi 300 ký tự → server từ chối .... LPH_81 P1  [lane security]
│  ├─ [CL]  Mô tả (2.10) ................................................ 8
│  │   ├─ Để trống → lưu (LPH_48) ....................................... LPH_82 P2
│  │   ├─ Toàn khoảng trắng → lưu, mô tả trống (LPH_49) ................. LPH_83 P3
│  │   ├─ Trim đầu/cuối (LPH_50) ........................................ LPH_84 P3
│  │   ├─ 3 dòng + dòng trống liên tiếp → giữ xuống dòng khi mở lại .... LPH_85 P2
│  │   ├─ Ký tự đặc biệt + `<i>x</i>` → lưu, hiển thị text .............. LPH_86 P2
│  │   ├─ Trùng mô tả loại khác → cho phép (LPH_53) ..................... LPH_87 P3
│  │   ├─ 5.000 ký tự → lưu, mở lại đủ (LPH_55 «không giới hạn») ........ LPH_88 P2  [Q-HKG-65 giới hạn DB]
│  │   └─ Nội dung dài → thanh cuộn / kéo giãn ô ........................ LPH_89 P3
│  ├─ [CL]  Trạng thái (3) .............................................. 3
│  │   ├─ Danh sách: Hoạt động, Không hoạt động ......................... LPH_90 P2
│  │   ├─ Đổi Không hoạt động → Hoạt động: hiển thị giá trị cuối ........ LPH_91 P3
│  │   └─ Không bỏ chọn được (không nút xóa) — «để trống» không làm được trên UI LPH_92 P2  [PENDING Q-HKG-51]
│  ├─ [CL]  Địa điểm mặc định (4.1) ..................................... 8
│  │   ├─ Danh sách = phòng họp; phòng «Không hoạt động» có hiện không .. LPH_93 P1  [PENDING Q-HKG-79]
│  │   ├─ Gõ «Phòng 10» → lọc đúng ...................................... LPH_94 P2
│  │   ├─ Gõ «xyz» → danh sách rỗng, không lỗi .......................... LPH_95 P3
│  │   ├─ Không dấu / HOA — ghi nhận .................................... LPH_96 P3  [PENDING Q-HKG-76]
│  │   ├─ `%` `_` không thành ký tự đại diện ............................ LPH_97 P3
│  │   ├─ Chọn phòng A rồi phòng B → chỉ giữ B (LPH_74) ................. LPH_98 P2
│  │   ├─ Xóa giá trị đã chọn → trống, vẫn lưu được ..................... LPH_99 P2
│  │   └─ Gõ dở không chọn rồi Lưu → không lưu chuỗi gõ dở .............. LPH_100 P3
│  ├─ [CL]  Thành phần tham gia mặc định (4.2) ......................... 11
│  │   ├─ Chủ trì: chọn 2 người — spec 1 / UI nhiều ..................... LPH_101 P1  [PENDING Q-HKG-52]
│  │   ├─ Thư ký chọn 2 → 2 thẻ, người đã chọn rời danh sách ............ LPH_102 P2
│  │   ├─ Người tham gia: 1 cá nhân + 1 đơn vị (Sở Tài chính) ........... LPH_103 P2  [PENDING Q-HKG-53]
│  │   ├─ Khách mời: danh sách = khách Hoạt động ........................ LPH_104 P1  [PENDING Q-HKG-64]
│  │   ├─ Người hỗ trợ chọn 2 ........................................... LPH_105 P2
│  │   ├─ Bỏ 1 thẻ (X) → thẻ khác giữ, người đó về danh sách ............ LPH_106 P2
│  │   ├─ Bỏ hết thẻ của một ô ......................................... LPH_107 P3
│  │   ├─ Gõ «QA-AUTOTEST Thư» → lọc đúng ............................... LPH_108 P3
│  │   ├─ Cùng một người ở Chủ trì và Thư ký — ghi nhận ................. LPH_109 P2  [PENDING Q-HKG-80]
│  │   ├─ 10 thẻ tên dài → xuống dòng, không vỡ ......................... LPH_110 P3
│  │   └─ Lưu rồi mở Sửa → đúng tập thẻ theo từng vai ................... LPH_111 P1
│  └─ [CL]  Nút Lưu / Hủy / X (13.1 · 14) ............................... 6
│      ├─ Hủy khi đã nhập → không tạo (LPH_77) ......................... LPH_112 P2
│      ├─ X → không tạo (LPH_78) ........................................ LPH_113 P2
│      ├─ Esc / click ngoài modal khi nhập dở — ghi nhận ................ LPH_114 P3  [PENDING Q-HKG-68]
│      ├─ F5 khi đang nhập → modal đóng, không tạo (LPH_79) ............. LPH_115 P3
│      ├─ Double-click Lưu → chỉ 1 bản ghi .............................. LPH_116 P1
│      └─ Back trình duyệt sau Lưu → không tạo trùng .................... LPH_117 P2
│
├─ UC-04  Sửa .......................................................... 12
│  ├─ [CL]  Mặc định & happy path ....................................... 3
│  │   ├─ Modal «Sửa loại phiên họp» hiện đúng giá trị đã lưu ........... LPH_118 P1
│  │   ├─ Sửa Tên + Mô tả → «Chỉnh sửa loại phiên họp thành công» ........ LPH_119 P0  ★happy
│  │   └─ Sửa đủ trường → mở lại đúng ................................... LPH_120 P1
│  ├─ [EP]  Unique & bắt buộc khi sửa ................................... 3
│  │   ├─ Giữ nguyên tên của chính nó → không báo trùng ................. LPH_121 P1
│  │   ├─ Đổi thành tên loại khác → «đã tồn tại» ........................ LPH_122 P1
│  │   └─ Xóa trống Tên → lỗi bắt buộc .................................. LPH_123 P1
│  ├─ [DT]  Trạng thái × đã gán phiên ................................... 3
│  │   ├─ Chưa gán: Hoạt động → Không hoạt động → lưu .................... LPH_124 P1
│  │   ├─ Đã gán phiên: ô Trạng thái bị vô hiệu (LPH_47) ................ LPH_125 P1
│  │   └─ Đã gán phiên: sửa trường khác → lưu; phiên đã gán giữ nguyên (LPH_82) LPH_126 P1
│  └─ [EG]  Hủy & xung đột .............................................. 3
│      ├─ Hủy / X khi sửa → giá trị cũ (LPH_83–84) ...................... LPH_127 P2
│      ├─ F5 khi sửa → giá trị cũ (LPH_85) .............................. LPH_128 P3
│      └─ Hai tab cùng sửa — ghi nhận ................................... LPH_129 P3  [PENDING Q-HKG-81]
│
├─ UC-05  Xóa .......................................................... 8
│  ├─ [ST]  Xóa 1 / xóa nhiều ........................................... 5
│  │   ├─ Xóa loại chưa dùng: popup đúng tên → «Xóa loại phiên họp thành công!» LPH_130 P0  ★happy
│  │   ├─ Hủy ở popup → còn nguyên ...................................... LPH_131 P1
│  │   ├─ X / Esc / click ngoài popup — ghi nhận ........................ LPH_132 P3  [PENDING Q-HKG-68]
│  │   ├─ «Xóa đã chọn» 2 loại → popup «…2 loại phiên họp…» → xóa cả hai LPH_133 P0
│  │   └─ Xóa thật hay mềm — tạo lại cùng tên sau khi xóa ............... LPH_134 P2  [PENDING Q-HKG-73]
│  └─ [DT]  Xóa bản ghi đang dùng ....................................... 3
│      ├─ Loại đang gán phiên → «Loại phiên họp đang được sử dụng. Không thể xóa!» LPH_135 P0
│      ├─ «Xóa đã chọn» gồm 1 đang dùng + 1 không — ghi nhận ............ LPH_136 P1  [PENDING Q-HKG-56]
│      └─ Hai tab cùng xóa → tab 2 báo không còn tồn tại, không 500 ..... LPH_137 P2
│
├─ UC-06  Áp dụng sang phiên họp (CROSS-B) ............................. 4
│  ├─ Loại «Không hoạt động» không có trong ô Loại phiên họp khi thêm phiên (LPH_46) LPH_138 P1
│  ├─ Thêm phiên chọn loại có mặc định → tự điền Địa điểm + Thành phần (LPH_102) LPH_139 P1
│  ├─ Phiên Bản nháp đổi sang loại khác có mặc định → theo loại mới (LPH_103/105) LPH_140 P1
│  └─ Thêm phiên: chọn loại A rồi đổi B trước khi lưu → theo B (LPH_104) LPH_141 P2
│
├─ UC-07  Phân quyền & an toàn (AUTHZ · mục 19) ........................ 9
│  ├─ Chưa đăng nhập mở `/admin/meeting-types` → về đăng nhập ............. LPH_142 P0
│  ├─ `thanh_vien` mở URL → không xem/thêm được ........................ LPH_143 P1  [Observed trang trắng — Q-HKG-67]
│  ├─ `quan_ly` thấy nút Thêm mới (Observed) — ghi nhận quyền ............ LPH_144 P1  [PENDING Q-HKG-67]
│  ├─ Phát lại API tạo loại bằng phiên `thanh_vien` → 403, không tạo ..... LPH_145 P0  [lane security]
│  ├─ Stored XSS `<img src=x onerror=document.title='XSS'>` ở Tên → lưới, Sửa, ô chọn loại ở phiên không thực thi LPH_146 P0  [lane security]
│  ├─ XSS payload percent-encoding ở Mô tả → không thực thi ............... LPH_147 P1  [lane security]
│  ├─ SQLi ô tìm `' OR '1'='1` → không ra tất cả ......................... LPH_148 P1  [lane security]
│  ├─ Vai trò chỉ xem → popup xem, mọi ô disable (LPH_91) ................ LPH_149 P2  [PENDING Q-HKG-54]
│  └─ Đăng xuất ở tab khác rồi bấm Lưu → về đăng nhập, không lưu ......... LPH_150 P2
│
├─ UC-08  Hỏi QA chung (dùng cho cả wave — đề xuất gộp G1) ............... 3
│  ├─ Responsive / màn nhỏ ............................................ LPH_151 P3  [PENDING Q-HKG-70]
│  ├─ Trình duyệt hỗ trợ ............................................... LPH_152 P3  [PENDING Q-HKG-70]
│  └─ Accessibility (nhãn, focus, tương phản) ........................... LPH_153 P3  [PENDING Q-HKG-70]
│
└─ [ET]  Charter ET-W1-LPH · Loại có đủ mặc định → tạo 3 phiên → đổi loại / vô hiệu loại / xóa · 40 phút
```

### 2.3 Bảng happy path

| UC | Dạng đầu vào hợp lệ | Vai trò | Lớp dữ liệu | Vòng đời |
|---|---|---|---|---|
| Danh sách | — | admin LPH_01 · quan_ly LPH_144 · thanh_vien LPH_143 (phủ định) | có dữ liệu LPH_07 · rỗng sau tìm LPH_36 | mở → F5 LPH_42 |
| Tìm & lọc | tên LPH_29 · một phần LPH_30 · mô tả LPH_31 · không dấu LPH_32 · trạng thái LPH_45/46 | admin | Hoạt động / Không hoạt động LPH_45–46 | tìm → xóa lọc LPH_48 |
| Thêm | chỉ bắt buộc LPH_55 · đủ trường LPH_56 · Không hoạt động LPH_57 | admin | mới · trùng LPH_73 · đã xóa LPH_76 | thêm → thêm tiếp LPH_58 |
| Sửa | tên+mô tả LPH_119 · đủ trường LPH_120 | admin | chưa gán LPH_124 · đã gán LPH_126 | mở → sửa → mở lại LPH_120 |
| Xóa | 1 dòng LPH_130 · nhiều dòng LPH_133 | admin | chưa dùng LPH_130 · đang dùng LPH_135 | xóa → tạo lại LPH_134 |
| Áp dụng phiên | phiên mới LPH_139 · phiên Bản nháp LPH_140 | admin | loại Không hoạt động LPH_138 | chọn → đổi loại LPH_141 |

`happy 9 · mặc định 8 · hợp lệ khác 52 · không hợp lệ / phủ định 51 · ghi nhận PENDING 25 · giao diện/bàn phím 8`

### 2.4 Ma trận control

| Control | Mặc định | Hợp lệ điển hình | Biến thể hợp lệ | Không hợp lệ | Biên |
|---|---|---|---|---|---|
| Ô tìm kiếm | LPH_01 | LPH_29 | LPH_30–32, 34, 37, 40 | LPH_35–36, 38–39 | LPH_41 ⚠0 Q-77 |
| Droplist lọc Trạng thái | LPH_44 | LPH_45 | LPH_46–47 | – (chỉ chọn) | – |
| Xóa bộ lọc / Làm mới | LPH_01 | LPH_48 · LPH_25 | LPH_26 | LPH_28 | – |
| Checkbox lưới | LPH_01 | LPH_19 | LPH_17, 20 | LPH_22 | LPH_23–24 |
| Phân trang | LPH_10 | LPH_12 | LPH_14–15 | LPH_13 | LPH_11–12 |
| Tên loại phiên họp | LPH_50 | LPH_55 | LPH_61–66, 71, 78–79 | LPH_59–60, 73–77, 80–81 | LPH_67–70 |
| Mô tả | LPH_50 | LPH_56 | LPH_84–87 | LPH_83 | LPH_88 (không giới hạn) |
| Trạng thái | LPH_50 | LPH_55 | LPH_57, 91 | LPH_92 | – |
| Địa điểm mặc định | LPH_50 | LPH_56 | LPH_94, 98 | LPH_95, 97, 100 | – |
| Thành phần (5 ô) | LPH_50 | LPH_56 | LPH_102–108 | LPH_101, 109 | LPH_110 (nhiều thẻ) |
| Lưu / Hủy / X | LPH_50 | LPH_55 | LPH_112–113 | LPH_116–117 | – |
| Popup xóa | – | LPH_130 | LPH_133 | LPH_131–132, 135–137 | – |

---

## 3. Sheet «Phòng họp» — prefix `HKG_PH_` — **126 TC theo cây** (121 ID + 5 phân quyền) · sau review **141**

### 3.1 Business rule

| BR | Nội dung | Nguồn |
|---|---|---|
| PH-BR01 | Mã phòng họp hệ thống tự sinh, không cho nhập, không sửa | CHPH_45, 91, 107, 110 |
| PH-BR02 | Tên phòng bắt buộc, toàn khoảng trắng = trống, trim | CHPH_46–48 |
| PH-BR03 | Tên unique → «Tên phòng họp đã tồn tại» | CHPH_51, 116 |
| PH-BR04 | Tên tối đa 256: thêm — tự loại bỏ ký tự thừa; sửa — «Tên phòng họp không thể vượt quá 256 kí tự!» | CHPH_53, 118 (**tự mâu thuẫn**) |
| PH-BR05 | Trạng thái bắt buộc «Trạng thái phòng họp không thể để trống» | CHPH_56 |
| PH-BR06 | Kinh độ −180…180, Vĩ độ −90…90; không bắt buộc; chỉ số và số thập phân; được trùng; ngoài khoảng → «Vui lòng nhập kinh độ từ -180 đến 180 độ!» / «…vĩ độ từ -90 đến 90 độ!» | CHPH_57–74 |
| PH-BR07 | Sơ đồ: jpg, jpeg, png, webp, svg; tối đa 50MB; file 0 byte → «<Tên> không hợp lệ! Không thể tải lên»; bỏ qua thư mục khi chọn nhiều; được trùng sơ đồ đã upload | CHPH_75–90 |
| PH-BR08 | Chọn sơ đồ từ thư viện tài liệu: chỉ hiện định dạng ảnh trên | CHPH_83–90 |
| PH-BR09 | Thêm: «Thêm mới phòng họp thành công»; Sửa: «Cập nhật phòng họp thành công» | CHPH_91–92, 157–158 |
| PH-BR10 | Phòng đã gán phiên: Trạng thái bị vô hiệu; sửa trường khác được | CHPH_122, 159 |
| PH-BR11 | Xóa: «Xác nhận xóa <Tên> khỏi danh sách phòng họp?»; xóa nhiều «Xác nhận xóa <n> khỏi danh sách phòng họp?»; đang gán phiên → «Phòng họp này đang được sử dụng cho, không thể xóa!» | CHPH_163–165 |
| PH-BR12 | Tìm theo tên / mã: đúng, không dấu, một phần, Enter, trim, HTML; F5 **giữ nguyên** kết quả | CHPH_8–40 |

### 3.2 Cây

```
SHEET: Phòng họp          prefix HKG_PH          121 TC + 1 charter
│
├─ UC-01  Danh sách ............................................ 22  (G2: 10)
│  ├─ [CL]  Happy & mặc định: URL, tiêu đề, 7 cột, ô «Tìm theo tên, mã phòng», droplist, nút  PH_01 P1 ★happy
│  ├─ [CL]  Tổng thể giao diện · Tab · Shift+Tab · Zoom ................. PH_02–05 P3
│  ├─ [GRID] Cột: Mã `PH<số>`, Kinh độ/Vĩ độ trống khi không nhập, số căn phải, nhãn trạng thái  PH_06 P2
│  ├─ [GRID] Tên 256 ký tự → cắt «…», lưới không vỡ ..................... PH_07 P2
│  ├─ [GRID] Mặc định 10/trang, hiện có 11 phòng → trang 2 có 1 (biên N+1) PH_08 P2  [Q-HKG-72]
│  ├─ [GRID] Thứ tự mặc định — ghi nhận ................................. PH_09 P3  [PENDING Q-HKG-72]
│  ├─ [GRID] [‹]/[›] disable · đổi cỡ trang · chuyển trang giữ lọc · xóa dòng cuối trang cuối  PH_10–13 P3  ← G2
│  ├─ [CL]  Checkbox lưới (6.3) 8 case .................................. PH_14–21 P2/P3  ← G2
│  └─ [CL]  Làm mới: giữ bộ lọc ✅#10 ........................................ PH_22 P2  (3 case còn lại ← G2)
│
├─ UC-02  Tìm kiếm & lọc ......................................... 19  (G2: 12)
│  ├─ [EP]  Tên đầy đủ → 1 dòng ................................. PH_23 P1 ★happy
│  ├─ [EP]  Mã phòng đầy đủ `PH…` → 1 dòng (CHPH_27) ............ PH_24 P1 ★happy
│  ├─ [EP]  Một phần tên · từ cuối của mã (CHPH_29) · không dấu (CHPH_9)  PH_25–27 P2
│  ├─ [EP]  Trim · toàn khoảng trắng · không tồn tại → «Không có kết quả phù hợp» · Enter  PH_28–31 P2/P3
│  ├─ [EP]  F5 sau khi tìm → **giữ nguyên** kết quả (CHPH_17 — ngược LPH)  PH_32 P2  [Q-HKG-55]
│  ├─ [EP]  Ký tự đặc biệt · `%` `_` · dán · 500 ký tự · xóa từ khóa · HOA/thường  PH_33–38 P3  ← G2 (giữ 1)
│  └─ [EP]  Droplist Trạng thái: mặc định · Hoạt động · Không hoạt động · kết hợp từ khóa · Xóa bộ lọc  PH_39–41 P1/P2 (3 case, phần cơ chế ← G2)
│
├─ UC-03  Thêm mới ............................................... 52
│  ├─ [CL]  Mặc định: modal «Thêm phòng họp», Mã tự sinh disabled, Tên placeholder «Nhập tên phòng họp», Trạng thái = Hoạt động, Kinh/Vĩ độ trống, vùng sơ đồ, «Chọn từ thư viện tài liệu»  PH_42 P1  [Q-HKG-71]
│  ├─ [CL]  Focus ô Tên khi mở · tổng thể form + dấu * ...................... PH_43–44 P3
│  ├─ [EP]  Happy: chỉ Tên + Trạng thái → «Thêm mới phòng họp thành công», dòng mới  PH_45 P0 ★happy
│  ├─ [EP]  Happy: đủ trường (tọa độ 105.8338 / 21.0275 + sơ đồ PNG) → mở Sửa đủ  PH_46 P0 ★happy
│  ├─ [EP]  Thêm Trạng thái «Không hoạt động» ................................ PH_47 P1
│  ├─ [CL]  Mã phòng họp (2.8 chỉ đọc · 2.2) ........................... 4
│  │   ├─ Ô tối màu, gõ/xóa không đổi giá trị ......................... PH_48 P2
│  │   ├─ Mã mới khác mã mọi phòng đang có (unique) ................... PH_49 P1
│  │   ├─ Mở Thêm 2 lần liên tiếp → 2 mã khác nhau, đóng không lưu không tiêu mã — ghi nhận  PH_50 P3  [PENDING Q-HKG-82]
│  │   └─ Gửi `meetingRoomCode` tự đặt qua API → server bỏ qua/từ chối  PH_51 P1  [lane security]
│  ├─ [CL]  Tên phòng (2.1 · 2.2) ...................................... 14
│  │   ├─ Trống → lỗi — case gốc chữ thông báo ....................... PH_52 P1  [Q-HKG-51]
│  │   ├─ Toàn khoảng trắng · trim · ký tự đặc biệt · số · tiếng Việt · emoji (R-36) · HTML  PH_53–59 P2/P3
│  │   ├─ 256 ký tự lưu đủ (BVA max) · 255 (max−1) · gõ 257 chỉ nhận 256 (max+1) · dán 500  PH_60–63 P1/P2  [Q-HKG-57]
│  │   └─ Trùng tên phòng khác → «Tên phòng họp đã tồn tại» · trùng khác hoa/thường · trùng sau trim  PH_64–66 P1/P2  [Q-HKG-76]
│  ├─ [CL]  Trạng thái (3): danh sách 2 giá trị · không bỏ chọn được ..... PH_67–68 P2  [Q-HKG-51]
│  ├─ [CL]  Kinh độ (2.7 số) ............................................. 9
│  │   ├─ Trống → lưu (CHPH_57) ...................................... PH_69 P2
│  │   ├─ `105.8338` lưu, mở lại đúng ................................. PH_70 P1
│  │   ├─ `-180` lưu (BVA min) · `180` lưu (BVA max) .................. PH_71–72 P1
│  │   ├─ `180.0000001` (max+ε) · `-180.0000001` (min−ε) — spec báo lỗi / UI kẹp về biên  PH_73–74 P1  [PENDING Q-HKG-58]
│  │   ├─ `200` → spec «Vui lòng nhập kinh độ từ -180 đến 180 độ!» / UI tự thành 180  PH_75 P1  [PENDING Q-HKG-58]
│  │   ├─ Chữ `abc` / ký tự đặc biệt `@#` → không nhận ................ PH_76 P2
│  │   └─ Số chữ số thập phân (UI hiện 7) — `105.123456789` ghi nhận làm tròn  PH_77 P3  [PENDING Q-HKG-58]
│  ├─ [CL]  Vĩ độ (2.7 số) .............................................. 8
│  │   └─ cùng bộ với Kinh độ: trống · `21.0275` · `-90` · `90` · `90.0000001` · `-91` · chữ · thập phân  PH_78–85 P1/P2  [Q-HKG-58]
│  ├─ [CL]  Sơ đồ phòng họp — upload ảnh (10.3 · 10.1) ................. 14
│  │   ├─ Mặc định: vùng kéo-thả «Kéo ảnh vào đây hoặc bấm để chọn» .... PH_86 P2
│  │   ├─ JPG · PNG · WEBP · SVG hợp lệ → xem trước, lưu, mở lại thấy ảnh  PH_87–90 P1/P2
│  │   ├─ `.PNG` đuôi hoa ............................................. PH_91 P3
│  │   ├─ `.pdf` / `.exe` → từ chối, không đổi ảnh cũ ................. PH_92–93 P2
│  │   ├─ Đổi đuôi giả `.exe` → `.png` — ghi nhận ...................... PH_94 P2  [PENDING Q-HKG-59]
│  │   ├─ File 0 byte → «<Tên> không hợp lệ! Không thể tải lên» (CHPH_82) PH_95 P2
│  │   ├─ 50MB lưu được · 50MB+1 byte từ chối (BVA, CHPH_77–79) ........ PH_96–97 P2  [Q-HKG-59 áp cho iMeeting?]
│  │   ├─ Kéo-thả ảnh vào vùng → nhận ................................. PH_98 P3
│  │   └─ Chọn ảnh khác thay ảnh cũ · xóa ảnh đã chọn trước khi lưu ..... PH_99 P2  (+ SVG có script → không thực thi: PH_119 lane security)
│  ├─ [CL]  Chọn từ thư viện tài liệu .................................. 3
│  │   ├─ Mở popup «Tải file từ thư viện tài liệu»: 3 thư viện, nút «Xác nhận chọn file», Đóng  PH_100 P2
│  │   ├─ Chỉ hiện jpg/jpeg/png/webp/svg (CHPH_84) .................... PH_101 P2
│  │   └─ Chọn 1 ảnh trong Thư viện cá nhân → xác nhận → làm sơ đồ, lưu  PH_102 P1
│  └─ [CL]  Lưu/Hủy/X: Hủy · X · F5 · double-click Lưu ................... PH_103–106 P1/P2
│
├─ UC-04  Sửa .................................................... 10
│  ├─ Mở Sửa: Mã disabled, các ô đúng giá trị (CHPH_107) ............... PH_107 P1
│  ├─ Sửa Tên + tọa độ → «Cập nhật phòng họp thành công» ................ PH_108 P0 ★happy
│  ├─ Thay sơ đồ → mở lại thấy ảnh mới; ảnh cũ — ghi nhận ................ PH_109 P1  [Q-HKG-59]
│  ├─ Giữ tên của chính nó → không báo trùng · đổi sang tên phòng khác → trùng  PH_110–111 P1
│  ├─ Gõ 257 ký tự khi sửa → spec «Tên phòng họp không thể vượt quá 256 kí tự!» / UI maxlength  PH_112 P2  [PENDING Q-HKG-57]
│  ├─ [DT] Phòng đã gán phiên: Trạng thái bị vô hiệu (CHPH_122) ............ PH_113 P1
│  ├─ [DT] Phòng đã gán phiên: sửa tên/sơ đồ/tọa độ → lưu; phiên hiển thị tên mới — ghi nhận  PH_114 P1  [PENDING Q-HKG-83]
│  └─ Hủy / X khi sửa → giá trị cũ ........................................ PH_115 P2  (F5 ← G2)
│
├─ UC-05  Xóa ..................................................... 6
│  ├─ Xóa phòng chưa dùng: popup «Xác nhận xóa <Tên> khỏi danh sách phòng họp?» → mất khỏi lưới  PH_116 P0 ★happy
│  ├─ Hủy popup → còn ......................................................... PH_117 P1
│  ├─ Phòng đang gán phiên → «Phòng họp này đang được sử dụng…, không thể xóa!» PH_118 P0
│  ├─ «Xóa đã chọn» 2 phòng chưa dùng → xóa cả hai ........................... PH_120 P0
│  └─ «Xóa đã chọn» lẫn phòng đang dùng — ghi nhận ............................ PH_121 P1  [PENDING Q-HKG-56]
│     (xóa thật/mềm, hai tab cùng xóa ← dùng LPH_134/137, G2)
│
├─ UC-06  Phân quyền & an toàn ....................................... (PH_119 + 5 trong G2-giữ)
│  ├─ SVG có `<script>` làm sơ đồ → mở/tải không thực thi ............... PH_119 P0  [lane security]
│  ├─ Chưa đăng nhập · `thanh_vien` · `quan_ly` (Observed thấy Thêm mới) · API 403 · stored XSS Tên
│  │   → giữ 5 case riêng của màn (dữ liệu khác LPH) — đánh số sau PH_121 khi chốt G2
│
└─ [ET]  Charter ET-W1-PH · Phòng có sơ đồ → gán 2 phiên → sửa/xóa/vô hiệu · 30 phút
```

> ~~Đếm 121 = 116 case liệt kê + 5~~ — **sửa theo Jordan #42:** cây đánh đủ PH_01…121 + 5 case phân quyền = **126**. G2 không duyệt → các nhánh `← G2` không ID được sinh bổ sung PH_127…138 (Jordan #4), G1 bổ sung PH_139…141 (#6) → **141**.

### 3.3 Happy path · 3.4 Ma trận control

| Control | Mặc định | Hợp lệ điển hình | Biến thể hợp lệ | Không hợp lệ | Biên |
|---|---|---|---|---|---|
| Ô tìm kiếm (tên, mã) | PH_01 | PH_23–24 | PH_25–29, 31 | PH_30, 33–35 | PH_36 ⚠0 Q-77 |
| Droplist lọc | PH_01 | PH_39 | PH_40–41 | – | – |
| Lưới / phân trang | PH_08 | PH_06 | PH_10–13 | – | PH_08 |
| Mã phòng họp | PH_42 | PH_45 | – | PH_48, 51 | – (độ dài do hệ sinh) |
| Tên phòng | PH_42 | PH_45 | PH_53–59 | PH_52, 64–66 | PH_60–63 |
| Trạng thái | PH_42 | PH_45 | PH_47 | PH_68 | – |
| Kinh độ | PH_42 | PH_70 | PH_69 | PH_75–76 | PH_71–74, 77 |
| Vĩ độ | PH_42 | PH_79 | PH_78 | PH_83–84 | PH_80–82, 85 |
| Sơ đồ (upload) | PH_86 | PH_87 | PH_88–91, 98–99 | PH_92–95, 119 | PH_96–97 |
| Chọn từ thư viện | PH_100 | PH_102 | – | PH_101 | – |
| Lưu/Hủy/X · Popup xóa | PH_42 | PH_45 · PH_116 | PH_120 | PH_103–106, 117–118, 121 | – |

Happy path: danh sách PH_01 · tìm tên PH_23 · tìm mã PH_24 · thêm tối thiểu PH_45 · thêm đủ PH_46 · sửa PH_108 · xóa PH_116 · sơ đồ từ thư viện PH_102.

---

## 4. Sheet «Khách mời» — prefix `HKG_KM_` — **130 TC theo cây** (124 ID + 6 ý UC-06) · sau review **149**

### 4.1 Business rule

| BR | Nội dung | Nguồn |
|---|---|---|
| KM-BR01 | Họ và tên bắt buộc → «Họ và tên không được để trống» | Observed (không có spec) |
| KM-BR02 | Số điện thoại và Email **không bắt buộc**, phải validate định dạng | Note demo |
| KM-BR03 | Lỗi định dạng hiện chữ đỏ ngay dưới trường | Note demo |
| KM-BR04 | Tìm theo tên, số điện thoại, email; lọc theo cột | Note demo |
| KM-BR05 | Có xóa hàng loạt khách mời | Note demo |
| KM-BR06 | Ảnh đại diện chỉ cho chọn file ảnh, có giới hạn | Note demo (không ghi số) |
| KM-BR07 | Đổi tên trạng thái cho rõ ràng — nay «Hoạt động / Không hoạt động» | Note demo + Observed |
| — | Độ dài: Họ tên/Đơn vị/Chức vụ 128 · SĐT 15 · Email không giới hạn — **chỉ Observed**, không có spec | ⚠ Q-HKG-60 |

### 4.2 Cây

```
SHEET: Khách mời          prefix HKG_KM          124 TC + 1 charter
│
├─ UC-01  Danh sách ............................................ 18  (G2: 8)
│  ├─ [CL]  Happy & mặc định: URL, tiêu đề, 8 cột, ô «Tìm theo tên, số điện thoại, email», Tìm kiếm nâng cao, nút  KM_01 P1 ★happy
│  ├─ [CL]  Tổng thể · Tab · Shift+Tab · Zoom ............................ KM_02–05 P3
│  ├─ [GRID] Cột hiển thị đúng; SĐT giữ số 0 đầu; ô trống khi không nhập · tên/đơn vị 128 ký tự không vỡ  KM_06–07 P2
│  ├─ [GRID] Phân trang mặc định · thứ tự mặc định ......................... KM_08 P2  [Q-HKG-72]
│  └─ [CL]  Checkbox lưới 6.3 (8) · Làm mới (2) .......................... KM_09–18  ← G2 (giữ KM_09 «Xóa đã chọn» enable, KM_10 Làm mới giữ lọc)
│
├─ UC-02  Tìm kiếm & lọc ......................................... 22  (G2: 15)
│  ├─ [EP]  Họ tên đầy đủ → 1 dòng .................................. KM_19 P1 ★happy
│  ├─ [EP]  Số điện thoại `09…` đầy đủ → đúng khách (Note) ............ KM_20 P1 ★happy
│  ├─ [EP]  Email đầy đủ → đúng khách (Note) .......................... KM_21 P1 ★happy
│  ├─ [EP]  Một phần SĐT (4 số cuối) · một phần email (tên miền) · không dấu  KM_22–24 P2
│  ├─ [EP]  Trim · toàn khoảng trắng · không tồn tại · Enter · F5 — ghi nhận  KM_25–29 P2/P3  [Q-HKG-55]
│  ├─ [EP]  Ký tự đặc biệt · `%` `_` · dán · 500 ký tự · HOA/thường ........ KM_30–34 P3  ← G2
│  ├─ [CL]  Tìm kiếm nâng cao — mặc định: Đơn vị (ô nhập), Chức vụ (ô nhập), Trạng thái (droplist)  KM_35 P2
│  ├─ [EP]  Nâng cao: Đơn vị · Chức vụ · Trạng thái Hoạt động · Không hoạt động  KM_36–39 P1/P2
│  ├─ [DT]  Nâng cao kết hợp Đơn vị + Trạng thái + ô tìm chung → thỏa tất cả  KM_40 P2
│  └─ [CL]  Xóa bộ lọc · đóng/mở lại panel giữ giá trị — ghi nhận .......... KM_41–42 P2/P3
│
├─ UC-03  Thêm mới ............................................... 66
│  ├─ [CL]  Mặc định: modal «Thêm khách mời», ảnh mặc định + «Tải lên», ô trống, Giới tính = Nam, Trạng thái hoạt động = Hoạt động, công tắc tắt  KM_43 P1  [Q-HKG-71]
│  ├─ [CL]  Focus ô đầu khi mở · tổng thể form + dấu * đúng 2 ô ............ KM_44–45 P3
│  ├─ [EP]  Happy: chỉ Họ và tên → lưu, dòng mới (toast — ghi nhận) .......... KM_46 P0 ★happy  [chữ toast: PENDING Q-HKG-69]
│  ├─ [EP]  Happy: đủ trường (ảnh PNG, ngày sinh 15/03/1985, Nữ, đơn vị, chức vụ, `0912345678`, email, bật nhận lịch) → mở Sửa đủ  KM_47 P0 ★happy
│  ├─ [EP]  Trạng thái «Không hoạt động» ....................................... KM_48 P1
│  ├─ [CL]  Họ và tên (2.1) ................................................ 12
│  │   ├─ Trống → «Họ và tên không được để trống» · toàn khoảng trắng ..... KM_49–50 P1
│  │   ├─ Trim · tiếng Việt có dấu · `O'Brien` / `Anh-Tuấn` · ký tự đặc biệt · số · emoji · HTML  KM_51–57 P2/P3
│  │   ├─ 128 ký tự (max, Observed) · 127 · gõ 129 chỉ nhận 128 ......... KM_58–60 P2  [⚠ Q-HKG-60 spec]
│  │   └─ Trùng họ tên khách khác — ghi nhận ............................. KM_61 P2  [PENDING Q-HKG-60]
│  ├─ [CL]  Số điện thoại (2.4) ............................................ 14
│  │   ├─ Trống → lưu (Note: bỏ bắt buộc) ............................... KM_62 P1
│  │   ├─ `0912345678` → lưu, mở lại giữ số 0 đầu ....................... KM_63 P1
│  │   ├─ `+84912345678` — ✅ #2 cho phép `+` đầu / UI «Chỉ được nhập số» KM_64 P1  [PENDING Q-HKG-60]
│  │   ├─ `09+12345678` · `0912345678+` · `++84…` → lỗi (✅ #2) ............ KM_65–67 P2
│  │   ├─ `abc123` → «Chỉ được nhập số» ................................. KM_68 P1
│  │   ├─ `-0912345678` · `2,5` · khoảng trắng giữa → lỗi ................ KM_69–71 P2
│  │   ├─ Trim đầu/cuối → lưu .......................................... KM_72 P3
│  │   ├─ Đúng 15 số (max Observed) · gõ 16 chỉ nhận 15 .................. KM_73–74 P2  [⚠0 MIN — Q-HKG-60]
│  │   └─ Trùng SĐT khách khác — ghi nhận ................................ KM_75 P2  [PENDING Q-HKG-60]
│  ├─ [CL]  Email (2.3) ................................................... 14
│  │   ├─ Trống → lưu (Note) · `QA.Autotest@example.com` → lưu ........... KM_76–77 P1
│  │   ├─ Trim đầu/cuối · email viết hoa — ghi nhận lưu/so trùng ......... KM_78–79 P2  [Q-HKG-60]
│  │   ├─ `trang.gmail.com` → «Email không hợp lệ» (case gốc chữ) ........ KM_80 P1
│  │   ├─ `tr ang@x.com` · `$trang@x.com` · `trang@gmail` · `trang@gmail.` · `a@@b.com` · `@gmail.com` · có dấu `trâng@x.com` · `.a@x.com`/`a..b@x.com`  KM_81–88 P2
│  │   └─ `a+tag@x.com` · phần tên 64/65 ký tự · trùng email khác — ghi nhận  KM_89  P3  [PENDING Q-HKG-60]
│  ├─ [CL]  Ngày sinh (5 date picker) ...................................... 9
│  │   ├─ Mặc định trống, placeholder «Chọn thời điểm» · mở lịch focus hôm nay  KM_90 P2
│  │   ├─ Chọn ngày trên lịch → lịch đóng, hiện đúng định dạng — ghi nhận định dạng  KM_91 P1  [Q-HKG-62]
│  │   ├─ Gõ `29/02/1980` (nhuận) lưu · `29/02/1983` lỗi ................. KM_92–93 P2
│  │   ├─ Gõ `32/04/2009` → phải báo lỗi (✅ #6) — Observed **xóa im lặng** KM_94 P1
│  │   ├─ Gõ `abcdefgh` / `2009/04/12` → báo lỗi (✅ #6) .................. KM_95 P2
│  │   ├─ Ngày tương lai `01/01/2030` — ghi nhận ......................... KM_96 P2  [PENDING Q-HKG-62]
│  │   └─ Xóa ngày đã chọn → trống, lưu được · hiển thị ở Sửa đúng ........ KM_97–98 P2
│  ├─ [CL]  Giới tính (7 radio): mặc định Nam · chọn Nữ · chỉ 1 · click lại giữ · bàn phím  KM_99–101 P2/P3
│  ├─ [CL]  Trạng thái hoạt động (7 radio): mặc định Hoạt động · chọn Không hoạt động · không bỏ chọn được  KM_102–103 P2
│  ├─ [CL]  Đơn vị · Chức vụ (2.1, 128): trống lưu · tiếng Việt · 128 · gõ 129  KM_104–107 P2/P3  [Q-HKG-60]
│  ├─ [CL]  Nhận lịch họp qua Email (8.1): mặc định tắt · bật lưu · tắt lưu · bật khi Email trống — ghi nhận  KM_108–110 P2  [PENDING Q-HKG-84]
│  ├─ [CL]  Ảnh đại diện (10.3) ............................................ 8
│  │   ├─ JPG · PNG hợp lệ → xem trước, lưu, hiện ở lưới/Sửa ............. KM_111–112 P1/P2
│  │   ├─ GIF / WEBP — ghi nhận (accept không có) · `.pdf` → từ chối ...... KM_113–114 P2  [Q-HKG-61]
│  │   ├─ Ảnh lớn / ảnh nhỏ — ⚠0 dung lượng, kích thước .................... KM_115 P2  [⚠0 Q-HKG-61]
│  │   ├─ Đổi ảnh khác · hủy chọn giữ ảnh cũ ............................. KM_116–117 P2/P3
│  │   └─ Ảnh xoay EXIF — ghi nhận ....................................... KM_118 P3  [PENDING Q-HKG-61]
│  └─ [CL]  Lưu/Hủy/X: Hủy · X · Esc/click ngoài · double-click Lưu ......... KM_119–121 P1/P2  [Q-HKG-68]
│
├─ UC-04  Sửa · UC-05 Xóa .................................................. (trong 124)
│  ├─ Mở Sửa đúng giá trị (gồm Giới tính, ngày sinh) · sửa → toast — ghi nhận  KM_122 P0 ★happy  [Q-HKG-69]
│  ├─ Xóa 1 khách chưa dùng → popup đúng tên → mất khỏi lưới ................. KM_123 P0 ★happy
│  └─ Xóa khách đang có trong phiên / loại phiên — ghi nhận ................. KM_124 P1  [PENDING Q-HKG-63]
│     (Xóa đã chọn nhiều, Hủy, hai tab ← G2 dùng LPH)
│
├─ UC-06  Áp dụng & phân quyền (CROSS · AUTHZ) ......... (5 case riêng màn, đánh số khi chốt G2)
│  ├─ Khách «Không hoạt động» không có trong ô Khách mời của Loại phiên / Phiên họp — ghi nhận [Q-HKG-64]
│  ├─ Khách vừa thêm xuất hiện ngay trong ô Khách mời của Loại phiên họp (CROSS-A)
│  └─ Chưa đăng nhập · `thanh_vien` · API 403 · stored XSS Họ tên [lane security]
│
└─ [ET]  Charter ET-W1-KM · Khách đủ thông tin → mời vào 2 phiên → vô hiệu → sửa SĐT/email · 30 phút
```

> **Sửa theo Jordan #42:** UC-02 = 24 ID (KM_19–42), UC-03 = 79 ID (KM_43–121), UC-06 = 6 case (KM_125–130) → **130**. Bổ sung sau review: KM_131–132 xóa hàng loạt (#3), KM_133–144 nhánh `← G2` (#5), KM_145–147 G1 (#6), KM_148 khách trong phiên (#7), KM_149 email `a..b` (#8) → **149**.

### 4.3 Ma trận control

| Control | Mặc định | Hợp lệ điển hình | Biến thể hợp lệ | Không hợp lệ | Biên |
|---|---|---|---|---|---|
| Ô tìm kiếm | KM_01 | KM_19–21 | KM_22–25, 28 | KM_26–27, 30–31 | KM_33 ⚠0 Q-77 |
| Tìm kiếm nâng cao | KM_35 | KM_36 | KM_37–40 | – | – |
| Ảnh đại diện | KM_43 | KM_111 | KM_112, 116–117 | KM_113–114 | KM_115 ⚠0 Q-61 |
| Họ và tên | KM_43 | KM_46 | KM_51–57 | KM_49–50, 61 | KM_58–60 |
| Ngày sinh | KM_90 | KM_91 | KM_92, 97–98 | KM_93–96 | KM_96 ⚠ Q-62 |
| Giới tính | KM_99 | KM_100 | KM_101 | – | – |
| Trạng thái hoạt động | KM_102 | KM_46 | KM_48 | KM_103 | – |
| Đơn vị · Chức vụ | KM_43 | KM_47 | KM_104–105 | – | KM_106–107 |
| Số điện thoại | KM_43 | KM_63 | KM_62, 64, 72 | KM_65–71, 75 | KM_73–74 (MIN ⚠0) |
| Email | KM_43 | KM_77 | KM_76, 78–79 | KM_80–88 | KM_89 |
| Nhận lịch qua Email | KM_108 | KM_109 | KM_110 | – | – |
| Lưu/Hủy/X · Xóa | KM_43 | KM_46 · KM_123 | – | KM_119–121, 124 | – |

---

## 5. Đề xuất gộp — QA quyết (checklist bắt buộc «giữ nguyên», muốn gộp phải qua cổng)

| # | Đề xuất | Tiết kiệm | Lý do |
|---|---|---:|---|
| **G1** | Responsive · trình duyệt · accessibility (mục 1, ⚠ HỎI QA) chỉ viết **một lần** ở LPH_151–153 cho cả wave | 6 | cùng câu hỏi, cùng đáp án cho mọi màn |
| **G2** | Cơ chế lưới giống hệt nhau (checkbox «Tất cả» 6.3, phân trang trang đầu/cuối/đổi cỡ, Làm mới, vệ sinh ô tìm `%` `_`/dán/500 ký tự/HOA, hủy-X-F5 form, xóa thật/mềm, hai tab cùng xóa) chạy đủ ở **LPH**; PH và KM chỉ giữ case **khác dữ liệu** (cột, phạm vi tìm, bộ lọc riêng) | 47 | `techniques.md` «Dedupe — 1 màn đại diện mỗi framework»; 3 màn cùng một khung Ant Design |

Không gộp G1+G2: ~~398~~ → theo cây **409 TC**, sau review **443 TC** (QA không duyệt G1, G2).

## 6. ⚠ CHỖ HỞ — câu hỏi mới (nối tiếp Q-HKG-50)

| Q | Câu hỏi | Ảnh hưởng | Hỏi ai |
|---|---|---|---|
| Q-HKG-51 | Chữ thông báo: spec «Tên loại phiên họp không thể để trống», «Tên phòng họp không thể để trống», «Trạng thái … không thể để trống» — UI iMeeting «Nhập tên loại phiên họp», «Nhập tên phòng họp»; Trạng thái không bỏ chọn được. Theo bên nào? «Không có kết quả phù hợp» còn đúng không? | LPH_36, 59, 92 · PH_52, 68 · ~8 | BA |
| Q-HKG-52 | Chủ trì mặc định của loại phiên: spec chỉ 1 người (LPH_59), UI cho nhiều | LPH_101 | BA |
| Q-HKG-53 | «Người tham gia» mặc định gồm cả đơn vị — đúng thiết kế? Khi tạo phiên, đơn vị điền vào thành phần ra sao? | LPH_103, 139 | BA |
| Q-HKG-54 | Vai trò «chỉ xem» loại phiên/phòng (LPH_91) là vai trò nào trên hệ mới? Có nút Xem không (UI admin chỉ có Sửa/Xóa)? | LPH_149 | BA |
| Q-HKG-55 | F5 sau khi tìm: LPH về mặc định, Phòng họp giữ nguyên — iMeeting theo bên nào cho từng màn? | LPH_42 · PH_32 · KM_29 | BA |
| Q-HKG-56 | «Xóa đã chọn» lẫn bản ghi đang được dùng: xóa phần được phép hay hủy cả lô? | LPH_136 · PH_121 | BA |
| Q-HKG-57 | Tên phòng > 256: thêm «tự cắt» (CHPH_53) vs sửa «báo lỗi» (CHPH_118) — UI có maxlength 256 | PH_60–63, 112 | BA |
| Q-HKG-58 | Kinh/vĩ độ ngoài khoảng: spec báo lỗi, UI tự kẹp về biên. Số chữ số thập phân (UI hiện 7)? | PH_73–77, 82–85 | BA |
| Q-HKG-59 | Sơ đồ phòng: giới hạn 50MB còn áp dụng? kiểm nội dung hay chỉ đuôi? thay ảnh thì ảnh cũ còn truy cập được? | PH_94, 96–97, 109 | BA / Dev |
| Q-HKG-60 | Khách mời: độ dài Họ tên/Đơn vị/Chức vụ/Email chính thức; SĐT min/max, đầu số, có nhận `+84` không (✅ #2 cho phép `+` đầu, UI «Chỉ được nhập số»); SĐT/email/họ tên có unique không; email so trùng hoa-thường | KM_58–61, 64, 73–75, 78–79, 89, 104–107 · ~16 | BA |
| Q-HKG-61 | Ảnh đại diện khách: dung lượng tối đa, kích thước tối thiểu/tối đa, GIF/WEBP, xoay EXIF | KM_113–115, 118 | BA |
| Q-HKG-62 | Ngày sinh: định dạng hiển thị, có chặn ngày tương lai không. Nhập sai ngày đang bị xóa im lặng (✅ #6 yêu cầu báo lỗi) | KM_91, 94–96 | BA |
| Q-HKG-63 | Xóa khách đang có trong phiên / loại phiên: chặn hay cho xóa? thông báo? | KM_124 | BA |
| Q-HKG-64 | Khách «Không hoạt động» có còn được chọn ở Loại phiên / Phiên họp không? | LPH_104 · KM CROSS | BA |
| Q-HKG-65 | Mô tả loại phiên «không giới hạn» — giới hạn thật của DB/API là bao nhiêu? | LPH_88 | Dev |
| Q-HKG-67 | Quyền 3 màn theo vai trò: `quan_ly` thấy Thêm mới loại phiên/phòng (Observed); `thanh_vien` mở URL ra trang trắng — kỳ vọng thông báo từ chối gì? | LPH_143–144 · PH/KM tương ứng | BA |
| Q-HKG-68 | Esc / click ngoài modal / X khi đang nhập dở: hỏi xác nhận hay đóng mất dữ liệu? | LPH_114, 132 · KM_121 | BA |
| Q-HKG-69 | Chữ toast thêm/sửa/xóa khách mời (không có spec) | KM_46, 122–123 | BA |
| Q-HKG-70 | Có yêu cầu responsive, danh sách trình duyệt, accessibility không? | LPH_151–153 | PO |
| Q-HKG-71 | Trạng thái mặc định «Hoạt động» khi thêm (Observed) — đúng spec? | LPH_50 · PH_42 · KM_43 | BA |
| Q-HKG-72 | Số bản ghi mặc định mỗi trang, các mức đổi cỡ trang, thứ tự sắp xếp mặc định | LPH_09–10 · PH_08–09 · KM_08 | BA |
| Q-HKG-73 | Xóa thật hay xóa mềm; tên của bản ghi đã xóa có tính trùng không | LPH_76, 134 | Dev |
| Q-HKG-74 | Đang check dòng rồi Làm mới: giữ hay bỏ check | LPH_27 | BA |
| Q-HKG-75 | «Tất cả» áp trang hiện tại hay mọi trang; chuyển trang có giữ check không | LPH_23–24 | BA |
| Q-HKG-76 | Tìm / so trùng có phân biệt HOA-thường và dấu không (`Hop` vs `Họp`) | LPH_33, 74, 77, 96 · PH_66 | BA |
| Q-HKG-77 | Độ dài tối đa từ khóa ô tìm kiếm | LPH_41 · PH_36 · KM_33 (⚠0) | BA |
| Q-HKG-78 | Khoảng trắng đặc biệt (NBSP, zero-width) có coi là khoảng trắng không | LPH_80 | Dev |
| Q-HKG-79 | Phòng «Không hoạt động» có hiện ở «Địa điểm mặc định» / ô Địa điểm của phiên không | LPH_93 | BA |
| Q-HKG-80 | Một người được ở hai vai mặc định (vd Chủ trì và Thư ký) không | LPH_109 | BA |
| Q-HKG-81 | Hai người cùng sửa một bản ghi: ghi đè hay báo xung đột | LPH_129 | Dev |
| Q-HKG-82 | Mã phòng `PH<số>` sinh khi mở form hay khi lưu; đóng không lưu có «tiêu» mã không | PH_50 | Dev |
| Q-HKG-83 | Sửa tên/sơ đồ phòng đã gán: phiên đã gán hiển thị tên mới hay giữ tên cũ | PH_114 | BA |
| Q-HKG-84 | Bật «Nhận lịch họp qua Email» khi khách không có email: chặn hay cho lưu | KM_110 | BA |

*(Q-HKG-66 bỏ trống có chủ đích: không dùng — mã không tái sử dụng.)*

## 7. Thứ tự sinh & dữ liệu

Sinh theo thứ tự LPH → PH → KM (KM_… CROSS cần loại phiên; LPH_138–141 cần phòng + khách mới tạo trong case).
Case «đang được sử dụng» (LPH_125–126, 135, 138–141 · PH_113–114, 118 · KM_124) tự **tạo phiên họp** `QA-AUTOTEST` trong case, **Sau case** xóa phiên rồi xóa loại/phòng/khách.

## 8. Cần bạn trả lời trước khi sinh

1. Có nhánh nào **thừa** / **thiếu**?
2. Duyệt **G1**, **G2** không?
3. Các `⚠0` (độ dài ô tìm, MIN số điện thoại, dung lượng ảnh khách mời): bạn cho số luôn, hay để câu hỏi và case `BLOCKED`?
4. Priority đã hợp lý chưa?

Gõ `ok` nếu duyệt nguyên trạng.


---

## 9. Sau review Jordan vòng 1 (QA chọn «tất cả» #1–#42 · 2026-10-06)

| Sheet | Theo cây | Bổ sung review | Tổng | Ghi chú |
|---|---:|---:|---:|---|
| Loại phiên họp | 153 | 0 | **153** | sửa nội dung, không thêm ID |
| Phòng họp | 126 | 15 (PH_127–141) | **141** | #4 nhánh ← G2 · #6 G1 |
| Khách mời | 130 | 19 (KM_131–149) | **149** | #3 · #5 · #6 · #7 · #8 |
| **Tổng** | **409** | **34** | **443** | |

Case bổ sung nối cuối, nhóm mang hậu tố «(bổ sung review)» — không đánh số lại (K-06). Sửa theo từng case ở
`tc-data/jordan-r1.js` (mỗi thay đổi ghi số #); câu hỏi Q-HKG-51…85 (trừ 66) đã vào `pending/README.md` (#2).
Mục phát sinh #43–#52 QA chọn «thêm» (2026-10-06) → `tc-data/phat-sinh-r1.js`:

| Sheet | Sau review | Phát sinh | **Tổng đã xuất** |
|---|---:|---:|---:|
| Loại phiên họp | 153 | 4 (LPH_154–157) | **157** |
| Phòng họp | 141 | 11 (PH_142–152) | **152** |
| Khách mời | 149 | 3 (KM_150–152) | **152** |
| **Tổng** | **443** | **18** | **461** |

Đã xuất vào `testcases/testcase_HKG.xlsx` (khớp 461 ID). Câu hỏi thêm: Q-HKG-86.

### Đã cân nhắc và bỏ qua
- G1, G2 (gộp case dùng chung giữa 3 màn) — QA không duyệt.
