# Câu hỏi chưa ai chốt — HKG (Họp không giấy)

Chốt được rồi thì lấp `⚠` trong file đích ghi ở `Điền vào:`, chuyển sang `../decisions.md`, và
**xoá khỏi đây** — không để một vấn đề nằm ở cả hai chỗ (`K-03`).

Mã đánh số liên tục, **không dùng lại** kể cả khi câu cũ đã đóng.

**Đã đóng 2026-10-07:** Q-HKG-105→D-24 · 100→D-25.

**Đã đóng 2026-10-06:** Q-HKG-41→D-22 · 43→D-21 (mã đặt trong `testcases/IMPACT-iMeeting-20261006.md`, QA trả lời ngay cùng lượt).

**Đã đóng 2026-08-21:** Q-HKG-02→D-17 · 03→D-08 · 04→D-09 · 05→D-10 · 06→D-11 · 07→`ado-sprints.yml` eCabinet ·
08→D-15 · 11→D-12 · 12→D-13 · 14→D-14 · 15→D-16 (Q-HKG-09→D-05 · 13→D-07 trước đó).

---

### Q-HKG-01 · Tài khoản test cho 10 vai trò
- **Điền vào:** `README.md` §2 bảng vai trò, cột "Tài khoản test"; và §6 dòng "Tài khoản" · wave 3: HKG_MC_13, HKG_UQ_54, HKG_UQ_69, HKG_UQ_76, HKG_UQ_82, HKG_DBP_100
- **Phát sinh:** `Thao tác cho từng thành phần tham gia.xlsx` liệt kê 10 vai trò, chưa có tài khoản nào
- **Vấn đề:** cần tối thiểu 10 tài khoản, mỗi vai trò một cái. Riêng case ủy quyền và case xem
  tài liệu chéo cần **ít nhất 2 tài khoản khác chủ sở hữu trong cùng một đơn vị**, và **2 đơn vị
  khác nhau** để kiểm ủy quyền cấp đơn vị.
- **Ảnh hưởng:** **chặn toàn bộ** — không có tài khoản thì không case nào chạy được
- **Cập nhật 2026-08-20:** bộ smoke đã gen + sửa Jordan (45 TC, sau gộp vào
  `testcases/_luu-tru-UI-cu/testcase_HKG_shared_20260828.xlsx`); **chưa chạy** — xem `testcases/_luu-tru-UI-cu/RUN-STATUS_20260820.md`.
  Thiếu account → không có Passed hợp lệ (`E-03`).
- **Cập nhật 2026-08-21 · QA (Phuong):** chưa có account. QA sẽ **tự tạo** file `account.md` (gitignore)
  để agent đọc sau — không chờ Dev/PO cấp trong lượt này. Vẫn **treo** đến khi file có thật.
- **Cập nhật 2026-08-26 · QA (Phuong):** đã có `account.md` + alias `admin_A` (admin hệ thống) +
  BASE_URL `https://hopkhonggiay.ddns.net/`. **Vẫn treo** phần còn lại: bộ 10 vai trò phiên họp.
- **Cập nhật 2026-08-27 · QA (Phuong):** đã bổ sung `chu_tri` · `ho_tro` · `thu_ky` · `thanh_vien` ·
  `quan_ly` vào `account.md` và README §2. Fixture phiên `QA_Qc` (Công bố) đã gán thành phần.
  **Chặn quyền `/scheduler` (2026-08-27):** đã **hết AccessDenied** sau khi QA cấp quyền — recheck
  2026-09-03 (`results/recheck-roles-2026-09-03T05-09-56/`). Case trong phiên chuyển sang chặn
  **SM_08 FAIL** (Bắt đầu phiên thất bại — L-02 / ADO #7982), không còn BLOCKED vì permission.
  **Vẫn treo** phần còn lại: quản trị cuộc họp · duyệt/chuẩn bị tài liệu · khách mời · người được ủy quyền.
- **Cập nhật 2026-10-06:** reset DB khi lên FE iMeeting làm mất mọi user test → **tạo lại 7 user** (`D-22`);
  fixture `QA_Qc` → `QA-AUTOTEST-FIX-QC` (`D-21`). Vai trò còn thiếu như cũ.
- **Cập nhật 2026-08-28:** bổ sung **47 TC** (`HKG_SM_59`…`105`) — gap · shell · Missing Jordan · admin smoke. Tổng **105 TC**. Xem `blueprint_HKG_full_20260828.md` Phụ lục B.
- **Cần ai trả lời:** QA (bổ sung phần còn thiếu rồi đóng Q-HKG-01)
- **Gửi kèm khi hỏi:** danh sách 10 vai trò ở `README.md` §2, và ghi rõ cần cả tài khoản có
  **quyền quản lý lịch đơn vị** (người duyệt phiên họp) — quyền này ở cấp hệ thống, không phải vai
  trò trong phiên họp, rất dễ bị bỏ sót khi cấp tài khoản.

---

### Q-HKG-16 · UI «Chỉ định phát biểu» trên build web
- **Điền vào:** `testcases/_luu-tru-UI-cu/tc-data/bo-sung-ui-gap.js` · `HKG_SM_75` · wave 3: HKG_DBP_65…HKG_DBP_75, HKG_DBP_91, HKG_DBP_92 (tiền đề: không thấy control → Blocked; thấy control thì chấm cứng theo TPTD_63–68 — Jordan W3 #100)
- **Phát sinh:** quét UI 2026-08-28 — README mô tả chủ trì chỉ định phát biểu, smoke gốc chỉ có đăng ký/duyệt
- **Ảnh hưởng:** 1 TC (SM_75) — không thấy control → Blocked
- **Cần ai:** BA / Dev

### Q-HKG-17 · `quan_ly` có quyền duyệt phiên đơn vị không
- **Điền vào:** README §2 · `HKG_SM_67` · `HKG_SM_68`
- **Phát sinh:** bổ sung UC-18 vòng đời phiên
- **Ảnh hưởng:** 2 TC duyệt/từ chối
- **Cần ai:** QA / Admin hệ

### Q-HKG-18 · Lối vào phiên khi `/scheduler` AccessDenied
- **Điền vào:** `pending/` (đã ghi 2026-08-27) · mở rộng cho bộ bổ sung
- **Ảnh hưởng:** SM_59…75 + toàn bộ case trong phiên smoke gốc
- **Cập nhật 2026-09-03:** `chu_tri` / `thu_ky` / `ho_tro` / `thanh_vien` vào được `/scheduler` +
  `/meetings` (hết AccessDenied). Có thể **đóng nhánh permission** sau khi ghi `decisions.md`;
  chặn hiện tại là L-02 (Bắt đầu phiên thất bại), không phải Q-HKG-18.
- **Cần ai:** QA chốt đóng (permission) · Dev (L-02)

### Q-HKG-19 · Ủy quyền — menu global vs màn chờ phiên
- **Điền vào:** `HKG_SM_59`…`61` vs `HKG_SM_42`
- **Cần ai:** BA

### Q-HKG-20 · Deep link thông báo [Mời]
- **Điền vào:** `HKG_SM_72`
- **Cần ai:** Dev

### Q-HKG-21 · Phạm vi i18n khi toggle English
- **Điền vào:** `HKG_SM_78` · `decisions.md` nếu chốt
- **Phát sinh:** re-check UI probe 2026-08-28 — toggle EN có trên header; chưa rõ toàn trang hay chỉ nav
- **Ảnh hưởng:** SM_78 — không Fail oan nếu nội dung trang vẫn VI (tham chiếu DiGo W1_59)
- **Cần ai:** BA / PO

---

### Q-HKG-22 … Q-HKG-40 · Blueprint Full (`HKG_REG`) — 2026-08-28
- **Điền vào:** `testcases/_luu-tru-UI-cu/blueprint_HKG_full_20260828.md` · `testcases/_luu-tru-UI-cu/questions_HKG_full_20260828.md`
- **Phát sinh:** QA chọn lập blueprint full (không chỉ smoke)
- **Ảnh hưởng:** ~286 TC mới `HKG_REG_001`…`286` — chi tiết từng mã trong file questions
- **Ưu tiên chặn wave 1:** Q-HKG-26 (ngưỡng upload) · Q-HKG-28 (sơ đồ) · Q-HKG-22–25 (thông báo/mail)
- **Cần ai:** BA / Dev / PO tùy mã — xem bảng trong `testcases/_luu-tru-UI-cu/questions_HKG_full_20260828.md`

---

### Q-HKG-42 · Phiên bản build iMeeting & fix đã gồm chưa
- **Điền vào:** `defects/BUG-LIST.md` (L-01 · L-02 · L-03) · `README.md` §6 dòng phiên bản
- **Phát sinh:** 2026-10-06 — hệ deploy FE mới + reset DB; header không lộ phiên bản (`testcases/IMPACT-iMeeting-20261006.md`)
- **Ảnh hưởng:** recheck ADO #7981 · #7982 · #7985 — không biết build có chứa fix không thì không quy công cho dev được
- **Cần ai:** Dev

### Q-HKG-44 · Phòng họp bỏ trường «Sức chứa»?
- **Điền vào:** `HKG_REG_203` · `HKG_REG_211` · `HKG_REG_211_1`…`_5`
- **Phát sinh:** form Thêm mới phòng họp iMeeting chỉ có Mã · Tên · Trạng thái · Kinh độ · Vĩ độ · Sơ đồ (khảo sát 2026-10-06)
- **Ảnh hưởng:** 7 TC — giữ nguyên, chạy ra BLOCKED tới khi chốt
- **Cần ai:** BA / PO

### Q-HKG-45 · Màn quản trị không còn trên menu iMeeting
- **Điền vào:** `HKG_SM_101`…`105` · `HKG_REG_242`…`245` · `HKG_REG_258`…`267`
- **Phát sinh:** menu mới không có Cấu hình biểu mẫu · Cơ cấu tổ chức · Cập nhật APK · Nhật ký bảo mật · Người dùng
  (Người dùng chỉ còn trang MVC cũ `/Identity/Users`)
- **Vấn đề:** bỏ hẳn · chuyển chỗ · hay chưa làm xong?
- **Cần ai:** PO / Dev

### Q-HKG-46 · Chuyển ngôn ngữ EN/VI và giao diện Sáng/Tối
- **Điền vào:** `HKG_SM_78` · `HKG_SM_79` · `HKG_REG_268`…`271`
- **Phát sinh:** header iMeeting không thấy hai control này (khảo sát 2026-10-06). Liên quan Q-HKG-21.
- **Cần ai:** PO

### Q-HKG-47 · Mẫu phiếu bỏ trạng thái kích hoạt/vô hiệu?
- **Điền vào:** `HKG_REG_166`
- **Phát sinh:** lưới Mẫu phiếu iMeeting không còn cột Trạng thái
- **Cần ai:** BA

### Q-HKG-48 · Phiên «Đang diễn ra» có được Hủy không?
- **Điền vào:** `README.md` §4.1 dòng «Điểm không quay lui» · `decisions.md` (bổ sung `D-09`) · wave 2: HKG_VDP_36
- **Phát sinh:** 2026-10-06 — API `cancel-request-publish` huỷ được phiên Đang diễn ra rồi xoá được (`testcases/IMPACT-iMeeting-20261006.md` §5)
- **Ảnh hưởng:** case vòng đời / hủy phiên — chưa biết hành vi này đúng spec hay là lỗi
- **Cần ai:** BA / PO

### Q-HKG-49 · Người duyệt tài liệu có thấy phiên trên trang chủ/lịch không?
- **Điền vào:** README §2 dòng «Người duyệt tài liệu» · `HKG_REG_051`…`062` (Ai thấy gì) · wave 3: HKG_MC_12
- **Phát sinh:** `nguoi_duyet_tl` gán DOCUMENT_APPROVER trên `QA-AUTOTEST-FIX-QC` — không thấy phiên trên trang chủ/lịch; Thành phần tham dự đếm 5/6
- **Cần ai:** BA

### Q-HKG-50 · «Tạo văn bản kết luận» đã có UI — phạm vi test
- **Điền vào:** `HKG_REG_288` (MOD-F14) · `decisions.md` nếu đổi phạm vi
- **Phát sinh:** phòng họp của chủ trì/thư ký có Kết luận → Tạo văn bản kết luận · Tạo kết luận. Theo `D-19` có UI thì phải test
- **Cần ai:** QA (xác nhận) · BA (luồng nghiệp vụ)

---

## Wave 1 iMeeting (Loại phiên họp · Phòng họp · Khách mời) — 2026-10-06

> Phát sinh từ `testcases/imeeting/blueprint_wave1_LPH-PH-KM_20261006.md` §6 và review Jordan (`JORDAN-REVIEW_wave1_20261006.md` #2, #13, #23, #24, #34). **Q-HKG-66 bỏ trống có chủ đích** (đánh số sót, không dùng lại).

### Q-HKG-51 · Chữ thông báo của 3 màn wave 1 (bắt buộc · toast thêm/sửa/xóa · popup xóa · trùng tên)
- **Điền vào:** HKG_LPH_36, HKG_LPH_55, HKG_LPH_56, HKG_LPH_57, HKG_LPH_59, HKG_LPH_73, HKG_LPH_75, HKG_LPH_92, HKG_LPH_119, HKG_LPH_120, HKG_LPH_122, HKG_LPH_124, HKG_LPH_126, HKG_LPH_130, HKG_LPH_133, HKG_LPH_135, HKG_PH_30, HKG_PH_45, HKG_PH_46, HKG_PH_52, HKG_PH_64, HKG_PH_66, HKG_PH_68, HKG_PH_108, HKG_PH_111, HKG_PH_114
- **Vấn đề:** Spec (UI cũ) «Tên loại phiên họp không thể để trống», «Tên phòng họp không thể để trống», «Trạng thái … không thể để trống», «Thêm mới loại phiên họp thành công», «Tên loại phiên họp đã tồn tại», «Cập nhật phòng họp thành công»… — UI iMeeting đã đổi chữ bắt buộc («Nhập tên loại phiên họp», «Nhập tên phòng họp»), Trạng thái không bỏ chọn được. Theo bên nào? «Không có kết quả phù hợp» còn đúng? (mở rộng theo Jordan #13: case gốc HKG_LPH_55, HKG_PH_45)
- **Ảnh hưởng:** 26 TC — PENDING/Blocked tới khi chốt
- **Cần ai:** BA

### Q-HKG-52 · Chủ trì mặc định của loại phiên: 1 người hay nhiều
- **Điền vào:** HKG_LPH_101
- **Vấn đề:** Spec LPH_59 chỉ 1, UI cho chọn nhiều
- **Ảnh hưởng:** 1 TC — PENDING/Blocked tới khi chốt
- **Cần ai:** BA

### Q-HKG-53 · «Người tham gia» mặc định gồm cả đơn vị
- **Điền vào:** HKG_LPH_103 · wave 2: HKG_TSP_89, HKG_TSP_93
- **Vấn đề:** Đúng thiết kế? Khi tạo phiên, đơn vị điền vào thành phần ra sao?
- **Ảnh hưởng:** 1 TC — PENDING/Blocked tới khi chốt
- **Cần ai:** BA

### Q-HKG-54 · Vai trò «chỉ xem» loại phiên/phòng
- **Điền vào:** HKG_LPH_149
- **Vấn đề:** LPH_91 — vai trò nào trên hệ mới, có nút Xem không (UI admin chỉ Sửa/Xóa)?
- **Ảnh hưởng:** 1 TC — PENDING/Blocked tới khi chốt
- **Cần ai:** BA

### Q-HKG-55 · F5 sau khi tìm / khi đang mở form
- **Điền vào:** HKG_LPH_42, HKG_PH_32, HKG_PH_105, HKG_KM_29 · wave 2: HKG_DSP_52
- **Vấn đề:** LPH (LPH_17) về mặc định, Phòng họp (CHPH_17) giữ nguyên — iMeeting theo bên nào từng màn? Mở rộng (Jordan #23): F5 khi đang mở form Thêm — CHPH_43 giữ màn vs LPH_79 đóng popup
- **Ảnh hưởng:** 4 TC — PENDING/Blocked tới khi chốt
- **Cần ai:** BA

### Q-HKG-56 · «Xóa đã chọn» lẫn bản ghi đang được dùng
- **Điền vào:** HKG_LPH_136, HKG_PH_121 · wave 2: HKG_DSP_33
- **Vấn đề:** Xóa phần được phép hay hủy cả lô?
- **Ảnh hưởng:** 2 TC — PENDING/Blocked tới khi chốt
- **Cần ai:** BA

### Q-HKG-57 · Tên phòng > 256 ký tự
- **Điền vào:** HKG_PH_62, HKG_PH_112
- **Vấn đề:** Thêm «tự cắt» (CHPH_53) vs sửa «báo lỗi» (CHPH_118); UI có maxlength 256
- **Ảnh hưởng:** 2 TC — PENDING/Blocked tới khi chốt
- **Cần ai:** BA

### Q-HKG-58 · Kinh/vĩ độ ngoài khoảng
- **Điền vào:** HKG_PH_73, HKG_PH_74, HKG_PH_75, HKG_PH_77, HKG_PH_82, HKG_PH_83, HKG_PH_85
- **Vấn đề:** Spec báo lỗi «Vui lòng nhập … độ!», UI tự kẹp về biên. Số chữ số thập phân giữ lại (UI hiện 7)?
- **Ảnh hưởng:** 7 TC — PENDING/Blocked tới khi chốt
- **Cần ai:** BA

### Q-HKG-59 · Sơ đồ phòng họp
- **Điền vào:** HKG_PH_94, HKG_PH_96, HKG_PH_97, HKG_PH_109
- **Vấn đề:** Giới hạn 50MB còn áp dụng? Kiểm nội dung hay chỉ đuôi? Thay ảnh thì ảnh cũ còn truy cập được?
- **Ảnh hưởng:** 4 TC — PENDING/Blocked tới khi chốt
- **Cần ai:** BA / Dev

### Q-HKG-60 · Quy tắc trường Khách mời
- **Điền vào:** HKG_KM_54, HKG_KM_55, HKG_KM_58, HKG_KM_59, HKG_KM_60, HKG_KM_61, HKG_KM_64, HKG_KM_73, HKG_KM_75, HKG_KM_78, HKG_KM_79, HKG_KM_89, HKG_KM_106
- **Vấn đề:** Độ dài Họ tên/Đơn vị/Chức vụ/Email; SĐT min/max, đầu số, nhận `+84` (✅ #2 cho `+` đầu, UI «Chỉ được nhập số»); SĐT/email/họ tên có unique; email so trùng hoa-thường. Mở rộng (Jordan #23): họ tên toàn số / có ký tự đặc biệt có hợp lệ
- **Ảnh hưởng:** 13 TC — PENDING/Blocked tới khi chốt
- **Cần ai:** BA

### Q-HKG-61 · Ảnh đại diện khách mời
- **Điền vào:** HKG_KM_113, HKG_KM_115, HKG_KM_118
- **Vấn đề:** Dung lượng tối đa, kích thước tối thiểu/tối đa, GIF/WEBP, xoay EXIF
- **Ảnh hưởng:** 3 TC — PENDING/Blocked tới khi chốt
- **Cần ai:** BA

### Q-HKG-62 · Ngày sinh khách mời
- **Điền vào:** HKG_KM_91, HKG_KM_96
- **Vấn đề:** Định dạng hiển thị; chặn ngày tương lai? Nhập sai ngày đang bị xóa im lặng (✅ #6 yêu cầu báo lỗi)
- **Ảnh hưởng:** 2 TC — PENDING/Blocked tới khi chốt
- **Cần ai:** BA

### Q-HKG-63 · Xóa khách đang có trong phiên / loại phiên
- **Điền vào:** HKG_KM_124, HKG_KM_148
- **Vấn đề:** Chặn hay cho xóa? Thông báo?
- **Ảnh hưởng:** 2 TC — PENDING/Blocked tới khi chốt
- **Cần ai:** BA

### Q-HKG-64 · Khách «Không hoạt động» ở ô chọn khách
- **Điền vào:** HKG_LPH_104, HKG_KM_125 · wave 2: HKG_TSP_96
- **Vấn đề:** Còn được chọn ở Loại phiên / Phiên họp không?
- **Ảnh hưởng:** 2 TC — PENDING/Blocked tới khi chốt
- **Cần ai:** BA

### Q-HKG-65 · Giới hạn thật của Mô tả loại phiên
- **Điền vào:** HKG_LPH_88
- **Vấn đề:** Spec «không giới hạn» — DB/API giới hạn bao nhiêu?
- **Ảnh hưởng:** 1 TC — PENDING/Blocked tới khi chốt
- **Cần ai:** Dev

### Q-HKG-67 · Quyền 3 màn theo vai trò
- **Điền vào:** HKG_LPH_143, HKG_LPH_144, HKG_PH_123, HKG_PH_124, HKG_KM_128
- **Vấn đề:** `quan_ly` thấy Thêm mới loại phiên/phòng (Observed); `thanh_vien` mở URL ra trang trắng — kỳ vọng thông báo từ chối gì?
- **Ảnh hưởng:** 5 TC — PENDING/Blocked tới khi chốt
- **Cần ai:** BA

### Q-HKG-68 · Esc / click ngoài modal / X khi nhập dở
- **Điền vào:** HKG_LPH_114, HKG_LPH_132, HKG_PH_132, HKG_PH_134, HKG_KM_42, HKG_KM_120, HKG_KM_134 · wave 2: HKG_VDP_62 · wave 3: HKG_MC_49, HKG_UQ_20
- **Vấn đề:** Hỏi xác nhận hay đóng mất dữ liệu? Mở rộng (Jordan #23): panel Tìm kiếm nâng cao đóng/mở có giữ giá trị
- **Ảnh hưởng:** 7 TC — PENDING/Blocked tới khi chốt
- **Cần ai:** BA

### Q-HKG-69 · Chữ thông báo Khách mời và xóa Phòng họp
- **Điền vào:** HKG_PH_116, HKG_KM_46, HKG_KM_47, HKG_KM_122, HKG_KM_123, HKG_KM_131
- **Vấn đề:** Toast thêm/sửa/xóa khách mời (không có spec); mở rộng (Jordan #34): chữ thông báo xóa 1 phòng
- **Ảnh hưởng:** 6 TC — PENDING/Blocked tới khi chốt
- **Cần ai:** BA

### Q-HKG-70 · Responsive, trình duyệt, accessibility
- **Điền vào:** HKG_LPH_151, HKG_LPH_152, HKG_LPH_153, HKG_PH_139, HKG_PH_140, HKG_PH_141, HKG_KM_145, HKG_KM_146, HKG_KM_147 · wave 2: HKG_DSP_88, HKG_DSP_89, HKG_DSP_90, HKG_TSP_157, HKG_TSP_158, HKG_TSP_159 · wave 3: HKG_MC_95, HKG_MC_96, HKG_MC_97, HKG_DHP_98, HKG_DHP_99, HKG_DHP_100
- **Vấn đề:** Có yêu cầu không? Danh sách trình duyệt/phiên bản? Chuẩn accessibility nào?
- **Ảnh hưởng:** 9 TC — PENDING/Blocked tới khi chốt
- **Cần ai:** PO

### Q-HKG-71 · Giá trị mặc định khi thêm
- **Điền vào:** HKG_LPH_50, HKG_PH_42, HKG_KM_43, HKG_KM_99
- **Vấn đề:** Trạng thái «Hoạt động» (Observed) đúng spec? Mở rộng (Jordan #23): Giới tính mặc định Nam
- **Ảnh hưởng:** 4 TC — PENDING/Blocked tới khi chốt
- **Cần ai:** BA

### Q-HKG-72 · Phân trang và sắp xếp mặc định
- **Điền vào:** HKG_LPH_09, HKG_LPH_10, HKG_PH_08, HKG_PH_09, HKG_KM_08
- **Vấn đề:** Số bản ghi mặc định mỗi trang, các mức đổi cỡ trang, thứ tự sắp xếp mặc định
- **Ảnh hưởng:** 5 TC — PENDING/Blocked tới khi chốt
- **Cần ai:** BA

### Q-HKG-73 · Xóa thật hay xóa mềm
- **Điền vào:** HKG_LPH_76, HKG_LPH_134, HKG_PH_135, HKG_KM_136 · wave 2: HKG_VDP_63
- **Vấn đề:** Tên của bản ghi đã xóa có tính trùng không
- **Ảnh hưởng:** 4 TC — PENDING/Blocked tới khi chốt
- **Cần ai:** Dev

### Q-HKG-74 · Đang check dòng rồi Làm mới
- **Điền vào:** HKG_LPH_27, HKG_PH_128, HKG_KM_142 · wave 2: HKG_DSP_36
- **Vấn đề:** Giữ hay bỏ check
- **Ảnh hưởng:** 3 TC — PENDING/Blocked tới khi chốt
- **Cần ai:** BA

### Q-HKG-75 · Phạm vi «Tất cả» trên lưới
- **Điền vào:** HKG_LPH_23, HKG_LPH_24, HKG_PH_20, HKG_PH_21, HKG_KM_15, HKG_KM_16 · wave 2: HKG_DSP_29, HKG_DSP_30
- **Vấn đề:** Áp trang hiện tại hay mọi trang; chuyển trang có giữ check
- **Ảnh hưởng:** 6 TC — PENDING/Blocked tới khi chốt
- **Cần ai:** BA

### Q-HKG-76 · Tìm / so trùng HOA-thường và dấu
- **Điền vào:** HKG_LPH_33, HKG_LPH_74, HKG_LPH_77, HKG_LPH_96, HKG_PH_38, HKG_PH_65, HKG_KM_24, HKG_KM_34 · wave 2: HKG_DSP_40, HKG_DSP_41, HKG_TSP_22 · wave 3: HKG_MC_80
- **Vấn đề:** Có phân biệt HOA-thường và dấu (`Hop` vs `Họp`) không
- **Ảnh hưởng:** 8 TC — PENDING/Blocked tới khi chốt
- **Cần ai:** BA

### Q-HKG-77 · Độ dài tối đa từ khóa ô tìm kiếm
- **Điền vào:** HKG_LPH_41, HKG_PH_36, HKG_KM_33 · wave 2: HKG_DSP_50
- **Vấn đề:** ⚠0 — chưa có ngưỡng
- **Ảnh hưởng:** 3 TC — PENDING/Blocked tới khi chốt
- **Cần ai:** BA

### Q-HKG-78 · Khoảng trắng đặc biệt
- **Điền vào:** HKG_LPH_80 · wave 2: HKG_TSP_41
- **Vấn đề:** NBSP, zero-width có coi là khoảng trắng không
- **Ảnh hưởng:** 1 TC — PENDING/Blocked tới khi chốt
- **Cần ai:** Dev

### Q-HKG-79 · Phòng «Không hoạt động» ở ô Địa điểm
- **Điền vào:** HKG_LPH_93 · wave 2: HKG_TSP_45
- **Vấn đề:** Có hiện ở «Địa điểm mặc định» / ô Địa điểm của phiên không
- **Ảnh hưởng:** 1 TC — PENDING/Blocked tới khi chốt
- **Cần ai:** BA

### Q-HKG-80 · Một người ở hai vai mặc định
- **Điền vào:** HKG_LPH_109 · wave 2: HKG_TSP_101
- **Vấn đề:** Vd Chủ trì và Thư ký cùng một người — được không
- **Ảnh hưởng:** 1 TC — PENDING/Blocked tới khi chốt
- **Cần ai:** BA

### Q-HKG-81 · Hai người cùng sửa một bản ghi
- **Điền vào:** HKG_LPH_129, HKG_PH_137 · wave 2: HKG_TSP_142, HKG_VDP_75
- **Vấn đề:** Ghi đè hay báo xung đột
- **Ảnh hưởng:** 2 TC — PENDING/Blocked tới khi chốt
- **Cần ai:** Dev

### Q-HKG-82 · Mã phòng `PH<số>`
- **Điền vào:** HKG_PH_50
- **Vấn đề:** Sinh khi mở form hay khi lưu; đóng không lưu có «tiêu» mã không
- **Ảnh hưởng:** 1 TC — PENDING/Blocked tới khi chốt
- **Cần ai:** Dev

### Q-HKG-83 · Sửa phòng đã gán phiên
- **Điền vào:** HKG_PH_114
- **Vấn đề:** Phiên đã gán hiển thị tên phòng mới hay giữ tên cũ
- **Ảnh hưởng:** 1 TC — PENDING/Blocked tới khi chốt
- **Cần ai:** BA

### Q-HKG-84 · «Nhận lịch họp qua Email» khi không có email
- **Điền vào:** HKG_KM_110
- **Vấn đề:** Chặn hay cho lưu
- **Ảnh hưởng:** 1 TC — PENDING/Blocked tới khi chốt
- **Cần ai:** BA

### Q-HKG-85 · Tên có emoji (4 byte) hoặc xuống dòng/tab
- **Điền vào:** HKG_LPH_65, HKG_LPH_72, HKG_PH_58, HKG_KM_56 · wave 2: HKG_TSP_38, HKG_TSP_39 · wave 3: HKG_MC_44
- **Vấn đề:** Lưu được hay báo lỗi (Jordan #24 — mã mới, không dùng lại 66)
- **Ảnh hưởng:** 4 TC — PENDING/Blocked tới khi chốt
- **Cần ai:** BA / Dev

### Q-HKG-86 · Lọc theo cột trên lưới Khách mời
- **Điền vào:** HKG_KM_152
- **Vấn đề:** Note demo «Thêm tìm kiếm theo filter cột trên danh sách khách mời» — Observed 2026-10-06 không thấy biểu tượng lọc cột (chỉ có Tìm kiếm nâng cao). Bỏ, hay chưa làm?
- **Ảnh hưởng:** 1 TC — Blocked tới khi chốt
- **Cần ai:** BA

### Q-HKG-87 · Chữ thông báo màn Phiên họp (validation · toast · popup)
- **Điền vào:** HKG_DSP_44, HKG_TSP_08, HKG_TSP_23, HKG_TSP_28, HKG_TSP_29, HKG_TSP_49, HKG_TSP_63, HKG_TSP_84, HKG_TSP_117, HKG_TSP_125, HKG_TSP_135, HKG_VDP_08, HKG_VDP_15, HKG_VDP_54
- **Vấn đề:** Chữ thông báo phiên họp: spec (UI cũ) «Vui lòng điền tiêu đề cho phiên họp!», «Vui lòng không bỏ trống loại phiên họp!», «Vui lòng chọn địa điểm phòng họp…», «Vui lòng chọn người chủ trì…», «Thêm phiên họp thành công», «Cập nhật phiên họp thành công», «Xóa thành công phiên họp!», «Phê duyệt phiên họp thành công», «Vui lòng nhập lý do từ chối» — UI iMeeting đã đổi chữ validation (6 câu Observed). Theo bên nào? Chữ toast thành công và popup xóa chưa quan sát.
- **Ảnh hưởng:** 14 TC — PENDING/Blocked tới khi chốt (blueprint wave 2)
- **Cần ai:** BA

### Q-HKG-88 · Chủ trì / Thư ký: số lượng và bắt buộc
- **Điền vào:** HKG_TSP_82, HKG_TSP_86, HKG_TSP_87, HKG_TSP_88
- **Vấn đề:** Chủ trì chọn 1 hay nhiều? Thư ký: spec bắt buộc + chỉ 1 + loại trừ chủ trì (CHNND_60–63), UI không có dấu * — còn bắt buộc không?
- **Ảnh hưởng:** 4 TC — PENDING/Blocked tới khi chốt (blueprint wave 2)
- **Cần ai:** BA

### Q-HKG-89 · Giấy mời có bắt buộc khi lưu / gửi duyệt phiên
- **Điền vào:** HKG_TSP_160
- **Vấn đề:** Giấy mời có bắt buộc khi lưu/gửi duyệt phiên không? Spec CHNND_158 bắt buộc, UI không có dấu *.
- **Ảnh hưởng:** 1 TC — PENDING/Blocked tới khi chốt (blueprint wave 2)
- **Cần ai:** BA

### Q-HKG-90 · Giá trị mặc định form phiên họp và quy tắc ngày giờ
- **Điền vào:** HKG_TSP_01, HKG_TSP_53, HKG_TSP_69, HKG_TSP_70, HKG_TSP_76, HKG_TSP_105
- **Vấn đề:** Mặc định form: spec Loại/Địa điểm = giá trị đầu danh sách (CHNND_10, 36), UI để trống · ngày giờ mặc định «bây giờ → +4 giờ» · định dạng DD-MM-YYYY (spec dd/mm/yyyy) · spec cấm chọn quá khứ (CHNND_101), lịch không chặn · đổi ngày bắt đầu có kéo ngày kết thúc · công tắc «Chuẩn bị tài liệu sau khi công bố» mặc định Tắt — đúng thiết kế?
- **Ảnh hưởng:** 6 TC — PENDING/Blocked tới khi chốt (blueprint wave 2)
- **Cần ai:** BA

### Q-HKG-91 · «Gửi Email» mặc định Bật chặn Lưu phiên
- **Điền vào:** HKG_TSP_10, HKG_TSP_110, HKG_TSP_111
- **Vấn đề:** «Gửi Email» mặc định Bật và «Tiêu đề email» bắt buộc khi bật → không nhập thì không Lưu được phiên. Đúng thiết kế? Mặc định nên Bật hay Tắt?
- **Ảnh hưởng:** 3 TC — PENDING/Blocked tới khi chốt (blueprint wave 2)
- **Cần ai:** BA

### Q-HKG-92 · Đóng / F5 / Esc khi đang nhập dở form phiên
- **Điền vào:** HKG_TSP_14, HKG_TSP_16, HKG_TSP_17
- **Vấn đề:** Đóng / F5 / Esc khi đang nhập dở form phiên: spec mâu thuẫn — CHNND_133 «lưu vào bản nháp», CHNND_139 «không tạo bản nháp», CHNND_163 «F5 vẫn ở màn thêm mới». UI: không hỏi, không lưu. Theo bên nào?
- **Ảnh hưởng:** 3 TC — PENDING/Blocked tới khi chốt (blueprint wave 2)
- **Cần ai:** BA

### Q-HKG-93 · Ai được tạo phiên họp
- **Điền vào:** HKG_DSP_82
- **Vấn đề:** Ai được tạo phiên họp? Trên hệ chỉ admin có nút Thêm mới; «người có vai trò tạo phiên họp» (CHNND_1) là tài khoản nào — `quan_ly` có quyền tạo không?
- **Ảnh hưởng:** 1 TC — PENDING/Blocked tới khi chốt (blueprint wave 2)
- **Cần ai:** BA

### Q-HKG-94 · Phạm vi danh sách phiên theo vai trò
- **Điền vào:** HKG_DSP_77, HKG_DSP_78, HKG_DSP_79, HKG_DSP_80, HKG_DSP_81, HKG_VDP_66, HKG_VDP_72
- **Vấn đề:** Phạm vi danh sách /admin/meetings theo vai trò: Observed chu_tri và quan_ly thấy cả 12 phiên (kể cả không liên quan), thu_ky 3, thanh_vien/ho_tro 0 dù là thành phần phiên Công bố. Spec CHNND_2–7: chủ trì/thư ký xem phiên đã công bố tại danh sách; người tham dự xem ở lịch cá nhân. Đúng? quan_ly xóa / làm gì với phiên Bản nháp?
- **Ảnh hưởng:** 7 TC — PENDING/Blocked tới khi chốt (blueprint wave 2)
- **Cần ai:** BA

### Q-HKG-95 · Bắt đầu sớm / quá giờ kết thúc
- **Điền vào:** HKG_VDP_41, HKG_VDP_46 · wave 3: HKG_DHP_20, HKG_DHP_28, HKG_DHP_102
- **Vấn đề:** Bắt đầu phiên trước giờ dự kiến có được không? Quá giờ kết thúc mà chưa Kết thúc thì trạng thái tự đổi không?
- **Spec (UI cũ) đã nói:** DHPH_23 — chủ trì bắt đầu trước giờ cấu hình thì có thông báo, không bắt đầu; DHPH_27 mục 2 · DHPH_38 · DHPH_26 — tới giờ kết thúc thì phiên / nội dung tự kết thúc. Wave 3 chấm theo spec này, lệch UI iMeeting ghi «Spec mismatch» gắn câu hỏi này (Jordan W3 #59, #60).
- **Ảnh hưởng:** 2 TC — PENDING/Blocked tới khi chốt (blueprint wave 2)
- **Cần ai:** BA

### Q-HKG-96 · Sửa phiên Đang diễn ra
- **Điền vào:** HKG_VDP_49, HKG_VDP_50, HKG_VDP_51, HKG_VDP_52, HKG_VDP_53
- **Vấn đề:** Sửa phiên Đang diễn ra: trường nào sửa được (spec CHNND_195–203 chưa test: khóa Địa điểm, thêm/xóa nội dung theo thời điểm, gia hạn không duyệt lại). D-09 «chưa nêu».
- **Ảnh hưởng:** 5 TC — PENDING/Blocked tới khi chốt (blueprint wave 2)
- **Cần ai:** BA

### Q-HKG-97 · Sửa phiên Công bố: thay đổi nào phải duyệt lại
- **Điền vào:** HKG_VDP_24, HKG_VDP_27
- **Vấn đề:** Sửa phiên Công bố: đổi khách mời / thành phần / nội dung có phải duyệt lại không (CHNND_145 có khách mời, CHNND_164 chỉ thời gian–địa điểm)? Thành phần có nhận thông báo cập nhật không?
- **Ảnh hưởng:** 2 TC — PENDING/Blocked tới khi chốt (blueprint wave 2)
- **Cần ai:** BA

### Q-HKG-98 · Nhãn Từ chối / Hoàn thành và gửi duyệt lại sau từ chối
- **Điền vào:** HKG_DSP_11, HKG_DSP_59, HKG_VDP_14, HKG_VDP_18, HKG_VDP_20, HKG_VDP_43 · wave 3: HKG_DHP_16
- **Vấn đề:** Nhãn trạng thái: D-08 «Bị từ chối», «Đã diễn ra» — bộ lọc UI «Từ chối», «Hoàn thành». Chấm theo chữ nào? Sau Từ chối người tạo sửa và Gửi Duyệt lại được không? Lý do từ chối tối đa bao nhiêu ký tự?
- **Ảnh hưởng:** 6 TC — PENDING/Blocked tới khi chốt (blueprint wave 2)
- **Cần ai:** BA

### Q-HKG-99 · Hủy phiên: lý do, người được hủy, trạng thái được hủy
- **Điền vào:** HKG_VDP_29, HKG_VDP_30, HKG_VDP_32, HKG_VDP_35
- **Vấn đề:** Hủy phiên: lý do có bắt buộc không? Ai được hủy (người tạo, QL lịch đơn vị — form của quan_ly không có nút Hủy)? Hủy được ở Bản nháp / Chờ duyệt không?
- **Ảnh hưởng:** 4 TC — PENDING/Blocked tới khi chốt (blueprint wave 2)
- **Cần ai:** BA

### Q-HKG-101 · Trùng phòng cùng giờ và timeline phòng
- **Điền vào:** HKG_TSP_51, HKG_TSP_52 · wave 3: HKG_DHP_32
- **Vấn đề:** Đặt trùng phòng cùng giờ với phiên khác: chặn, cảnh báo hay cho phép? Timeline phòng họp (CHNND_21–23) còn trong phạm vi không — UI không thấy.
- **Ảnh hưởng:** 2 TC — PENDING/Blocked tới khi chốt (blueprint wave 2)
- **Cần ai:** BA

### Q-HKG-102 · Quy tắc thời gian của Nội dung phiên họp
- **Điền vào:** HKG_TSP_113, HKG_TSP_119, HKG_TSP_120, HKG_TSP_121, HKG_TSP_131, HKG_TSP_137, HKG_TSP_139 · wave 3: HKG_MC_88, HKG_MC_89 (chỉ phần «ND1 gồm ai»), HKG_DHP_26, HKG_DHP_27
- **Vấn đề:** Nội dung phiên: giờ mặc định khi Thêm nội dung · phải nằm trong thời gian phiên? được chồng giờ? kết thúc ≤ bắt đầu báo gì · đổi giờ bắt đầu phiên có dời nội dung (CHNND_169, 183) · «Đồng bộ thành phần / tài liệu» (CHNND_124–127) còn không.
- **Ảnh hưởng:** 7 TC — PENDING/Blocked tới khi chốt (blueprint wave 2)
- **Cần ai:** BA

### Q-HKG-103 · Sắp xếp, phân trang, bộ lọc danh sách phiên
- **Điền vào:** HKG_DSP_12, HKG_DSP_13, HKG_DSP_14, HKG_DSP_15, HKG_DSP_20, HKG_DSP_42, HKG_DSP_61, HKG_DSP_62, HKG_DSP_64, HKG_DSP_65, HKG_DSP_66
- **Vấn đề:** Danh sách phiên: sắp xếp mặc định (API creationTime desc), cỡ trang và các mức, «Đến trang» nhập sai, trim từ khóa, màu nhãn trạng thái, nghĩa lọc Thời gian bắt đầu/kết thúc (theo ngày bắt đầu? giao khoảng?), bộ lọc Loại/Địa điểm có mục Không hoạt động không.
- **Ảnh hưởng:** 11 TC — PENDING/Blocked tới khi chốt (blueprint wave 2)
- **Cần ai:** BA

### Q-HKG-104 · Giới hạn độ dài Tiêu đề phiên
- **Điền vào:** HKG_TSP_34, HKG_TSP_35 · wave 3: HKG_MC_20
- **Vấn đề:** Tiêu đề phiên «không giới hạn» (CHNND_31) — giới hạn thật của DB/API là bao nhiêu?
- **Ảnh hưởng:** 2 TC — PENDING/Blocked tới khi chốt (blueprint wave 2)
- **Cần ai:** Dev

### Q-HKG-106 · Cách dọn phiên Đang diễn ra / Hoàn thành
- **Điền vào:** `SC_CHAY` trong `testcases/imeeting/tc-data/_w2.js` (wave 3: `SC3_CHAY` trong `_w3.js` — chu_tri Kết thúc trong phòng trước, admin dọn API sau) · README dự án §dọn dữ liệu (D-01) · wave 3 màn chờ: HKG_MC_17, HKG_MC_35
- **Vấn đề:** Form phiên Đang diễn ra chỉ có Lưu · Đóng (không có Hủy); phiên Hoàn thành chưa thấy đường xóa trên UI. Đường dọn đang ghi trong case (Kết thúc → POST `/api/meeting-config/deletes`; 4xx → PUT `/api/meeting-config/<id>/cancel-request-publish` → `deletes` lại) **chưa được chứng minh**. API có cho xóa phiên đã chạy không? Nếu không thì dọn bằng cách nào?
- **Ảnh hưởng:** 25 TC cho phiên chạy thật — HKG_DSP_12, HKG_VDP_36–41, 43–53, 59, 60, 70, 78, 79–81. Dọn không được → `CLEANUP_FAILED`, rác tích lũy trên môi trường (Jordan W2 #5). Wave 3: mọi case sheet «Trong phiên - Điều hành» / «Trong phiên - Diễn biến» dọn theo cùng đường này
- **Cần ai:** Dev

### Q-HKG-107 · Chữ thông báo màn chờ và phòng họp
- **Điền vào:** HKG_MC_37, HKG_MC_63, HKG_UQ_33, HKG_DHP_36, HKG_DHP_54, HKG_DBP_23
- **Vấn đề:** Spec (UI cũ) «Lý do vắng mặt không được để trống» (MTT_21, 37, 51), «Không có giá trị hợp lệ» (TPTDc_28), «Nội dung không được để trống» (DBPH_77), lỗi giờ kết thúc để trống (DHPH_13), lý do vắng trong phòng để trống (TPTD_32–33). UI iMeeting chưa quan sát được chữ nào trong số này. Chấm theo chữ spec hay chữ UI mới?
- **Ảnh hưởng:** 6 TC — phần chữ PENDING tới khi chốt (blueprint wave 3)
- **Cần ai:** BA

### Q-HKG-108 · Danh sách «có thể ủy quyền» rỗng
- **Điền vào:** HKG_UQ_02, HKG_UQ_03, HKG_UQ_04, HKG_UQ_05, HKG_UQ_24 · HKG_MC_29, HKG_MC_53
- **Vấn đề:** Panel Ủy quyền thay mặt: mục «Danh sách cá nhân/đơn vị có thể ủy quyền» Observed 2026-10-07 hiện «Không có dữ liệu». Theo «Phân tích ủy quyền» R4–R7 danh sách phải có người chưa được mời, người cũng được mời và đơn vị. Danh sách lấy từ nguồn nào (cả hệ thống, cùng đơn vị, danh bạ)? Rỗng là do cấu hình/dữ liệu hay lỗi?
- **Ảnh hưởng:** 5 TC gắn trực tiếp; chặn dây chuyền UQ_24–48 (không chọn được người nhận) — blueprint wave 3
- **Cần ai:** BA / Dev

### Q-HKG-109 · Người nhận ủy quyền chưa được mời nhận thông báo và lịch ở đâu
- **Điền vào:** HKG_UQ_24, HKG_UQ_46, HKG_UQ_47, HKG_UQ_55 · HKG_MC_29
- **Vấn đề:** Sau khi người ủy quyền Lưu, `nguoi_uy_quyen` (không có trong thành phần phiên) nhận thông báo qua kênh nào (chuông, email) và phiên có hiện ở Trang chủ không? Chưa quan sát được vì Q-HKG-108 chặn bước chọn người nhận. (Thu hẹp — Jordan W3 #28: vế «phiên hiện ở Lịch họp cá nhân» đã có ở MTT_59, case chấm cứng.)
- **Ảnh hưởng:** 5 TC — chỉ phần kênh thông báo / Trang chủ chép nguyên văn; blueprint wave 3
- **Cần ai:** BA

### Q-HKG-110 · Đại diện đơn vị và Lịch họp đơn vị
- **Điền vào:** HKG_UQ_49, HKG_UQ_52, HKG_UQ_53, HKG_DBP_51, HKG_DBP_64 · README §2 (vai trò đại diện đơn vị)
- **Vấn đề:** Màn chờ của đại diện đơn vị có những nút nào (tên nút MTT_9 #8 «Ủy quyền đại diện đơn vị» vs MTT_63 «Ủy quyền thay mặt đơn vị», Báo vắng)? Đăng ký phát biểu thay đơn vị do ai thực hiện?
- **Thu hẹp 2026-10-07 (Jordan W3 #27, D-26):** Observed «`quan_ly` không thấy phiên đơn vị ở Lịch họp đơn vị» là lúc `quan_ly` **chưa được gán** QL lịch đơn vị (D-22 «Chưa làm») — khảo sát lại sau khi gán theo D-26. Vế «đại diện đơn vị là ai» đã có câu trả lời ở MTT_63, README §2 (QL lịch của đơn vị).
- **Ảnh hưởng:** 5 TC gắn trực tiếp; chặn dây chuyền UC-06 Ủy quyền (UQ_52–71) — blueprint wave 3
- **Cần ai:** BA / QA

### Q-HKG-111 · Nhãn trạng thái người tham dự ở màn chờ
- **Điền vào:** HKG_MC_51, HKG_UQ_25, HKG_UQ_39, HKG_DHP_03
- **Vấn đề:** Chú thích lịch Observed «Tham gia · Chưa phản hồi · Vắng mặt · Được ủy quyền». Sau Báo vắng hiện chữ gì? Người ủy quyền khi đang chờ người nhận hiện gì, sau khi người nhận Đồng ý / Từ chối hiện gì? Người đã Báo vắng có vào phòng họp được không?
- **Ảnh hưởng:** 4 TC — blueprint wave 3
- **Cần ai:** BA

### Q-HKG-112 · Quy tắc ủy quyền: hủy, chặn, nhiều người nhận
- **Điền vào:** HKG_MC_29, HKG_MC_53, HKG_UQ_18, HKG_UQ_21, HKG_UQ_22, HKG_UQ_48, HKG_UQ_50, HKG_UQ_84
- **Vấn đề:** (a) Đã ủy quyền mà Xác nhận tham gia / Báo vắng → spec MTT_33, MTT_36 «hủy ủy quyền», UseCase Màn hình chờ «chặn» — theo bên nào? (b) Lưu khi chưa chọn ai báo gì? (c) Được chọn nhiều người nhận cùng lúc không (Note Ủy quyền 18.09.2024)? (d) Đổi / xóa ủy quyền sau khi người nhận đã Đồng ý có được không? (e) Đã «Tham gia» còn ủy quyền được không (Note demo 20.11.2024 «ủy quyền trước khi xác nhận»); nếu được thì Tham gia bị hủy hay giữ?
- **Ảnh hưởng:** 5 TC — blueprint wave 3
- **Cần ai:** BA

### Q-HKG-113 · Control điều hành trong phòng iMeeting
- **Điền vào:** HKG_DHP_29, HKG_DHP_50, HKG_DHP_60, HKG_DHP_61, HKG_DHP_79, HKG_DHP_105
- **Vấn đề:** (a) «Chỉnh sửa thời gian» nằm ở đâu — Observed chỉ thấy biểu tượng bánh răng; (b) nghĩa 2 nút bàn tay ở panel Thành phần (điểm danh / báo vắng?); (c) nút Kết thúc điểm danh ở đâu, sau khi kết thúc chủ trì còn điểm danh hộ được không; (d) nút Thêm thành phần trong phòng — Observed chưa thấy.
- **Ảnh hưởng:** 5 TC — blueprint wave 3
- **Cần ai:** BA / Dev

### Q-HKG-114 · Lý do từ chối phát biểu có bắt buộc
- **Điền vào:** HKG_DBP_58
- **Vấn đề:** Spec mâu thuẫn: DBPH_96 bắt buộc, DBPH_47 không bắt buộc.
- **Ảnh hưởng:** 1 TC — blueprint wave 3
- **Cần ai:** BA

### Q-HKG-115 · Thao tác màn chờ theo trạng thái phiên
- **Điền vào:** HKG_MC_16, HKG_MC_17, HKG_MC_35, HKG_UQ_44
- **Vấn đề:** Phiên Đã hủy / Hoàn thành còn nút Xác nhận tham gia · Ủy quyền thay mặt · Báo vắng không? Phiên Đang diễn ra có cho Xác nhận tham gia, Đồng ý ủy quyền không?
- **Ảnh hưởng:** 4 TC — blueprint wave 3
- **Cần ai:** BA

### Q-HKG-116 · Duyệt gia hạn phiên trùng phòng
- **Điền vào:** HKG_DHP_30, HKG_DHP_32, HKG_DHP_33, HKG_DHP_34, HKG_DHP_35
- **Vấn đề:** Gia hạn trùng phòng phải duyệt (DHPH_30–33): ai duyệt (QL lịch đơn vị, người có quyền «Duyệt phiên họp» — D-24), duyệt ở màn nào trên iMeeting? Tới giờ kết thúc cũ mà yêu cầu chưa được duyệt thì phiên kết thúc hay chạy tiếp (DHPH_31)?
- **Ảnh hưởng:** 4 TC — blueprint wave 3
- **Cần ai:** BA

### Q-HKG-117 · Giới hạn độ dài lý do / diễn biến / nội dung phát biểu
- **Điền vào:** HKG_MC_42, HKG_UQ_38, HKG_DHP_58, HKG_DBP_15, HKG_DBP_61, HKG_DBP_75
- **Vấn đề:** Spec ghi «không giới hạn» (MTT_26, DBPH_19, DBPH_51, TPTD_14, TPTD_37) cho lý do vắng (màn chờ, trong phòng), lý do từ chối ủy quyền, nội dung diễn biến, lý do từ chối phát biểu, nội dung chỉ định. DB/API giới hạn bao nhiêu?
- **Ảnh hưởng:** 6 TC ghi nhận (`⚠0`, không tự chọn ngưỡng) — blueprint wave 3
- **Cần ai:** Dev

### Q-HKG-118 · Bộ đếm thành phần khi đơn vị được mời chứa chính cá nhân được mời
- **Điền vào:** HKG_MC_59, HKG_MC_78
- **Phát sinh:** Jordan W3 #4 — «Phòng Công nghệ thông tin» chứa cả 4 người được mời cá nhân (D-22)
- **Vấn đề:** Khi mời cả đơn vị lẫn cá nhân thuộc đơn vị đó, bộ đếm «Tổng · Tham gia · Vắng mặt · Chưa phản hồi» đếm đơn vị là 1 dòng hay đếm từng thành viên? Cá nhân có bị gộp vào dòng đơn vị không? Trạng thái dòng đơn vị đổi theo thành viên không?
- **Ảnh hưởng:** 2 TC — phần bộ đếm Blocked tới khi chốt
- **Cần ai:** BA

### Q-HKG-119 · Báo vắng lại khi đã Vắng mặt
- **Điền vào:** HKG_MC_101
- **Phát sinh:** Jordan W3 #23
- **Vấn đề:** Người đã «Vắng mặt» còn nút Báo vắng không? Báo vắng lại thì lý do mới thay lý do cũ, ghép, hay bị chặn? Người tạo phiên / QL lịch nhận thông báo lần hai không?
- **Ảnh hưởng:** 1 TC ghi nhận
- **Cần ai:** BA

### Q-HKG-120 · Thành phần mở màn chờ của phiên Chờ duyệt
- **Điền vào:** HKG_MC_103
- **Phát sinh:** Jordan W3 #24
- **Vấn đề:** Phiên chưa Công bố (Chờ duyệt) — thành phần đã được gán mở URL `/admin/scheduler?meetingId=…` thì thấy gì: bị chặn, xem được, hay thao tác được (Xác nhận / Báo vắng)?
- **Ảnh hưởng:** 1 TC ghi nhận (sàn R-28)
- **Cần ai:** BA

### Q-HKG-121 · Người được ủy quyền ủy quyền tiếp cho người thứ 3
- **Điền vào:** HKG_UQ_45, HKG_UQ_76
- **Phát sinh:** Jordan W3 #30 — CONFLICT: «Thao tác cho màn hình chờ» dòng 6 không cho «Người được ủy quyền» nút Ủy quyền cá nhân; MTT_6 và Note Ủy quyền 18.09.2024 cho
- **Vấn đề:** Người được ủy quyền có được ủy quyền tiếp không? Nếu được: trước hay sau khi Đồng ý; người trung gian còn trạng thái gì; người thứ 3 hiển thị là đại diện của ai?
- **Ảnh hưởng:** 2 TC — phần nút / trạng thái chép nguyên văn
- **Cần ai:** BA

### Q-HKG-122 · Trạng thái đơn vị theo người đại diện
- **Điền vào:** HKG_UQ_57, HKG_UQ_58, HKG_UQ_59, HKG_UQ_81
- **Phát sinh:** Jordan W3 #33 — CONFLICT: MTT_54 «đại diện từ chối → đơn vị Chưa phản hồi» vs Note demo Màn hình chờ 20.11.2024 «trạng thái đơn vị giống trạng thái người đại diện»
- **Vấn đề:** Trạng thái đơn vị đi theo người đại diện hay giữ «Chưa phản hồi» khi người đại diện từ chối? Thành viên thường (không phải đại diện) Đồng ý thì đơn vị có chuyển «Tham gia» không (MTT_48 không nói)?
- **Ảnh hưởng:** 4 TC — phần trạng thái đơn vị chép nguyên văn
- **Cần ai:** BA

### Q-HKG-123 · Đơn vị cũng được mời nhận ủy quyền của cá nhân
- **Điền vào:** HKG_UQ_79
- **Phát sinh:** Jordan W3 #50 — Phân tích ủy quyền R7 vs Note Ủy quyền «một thành phần chỉ nhận một vai trò»
- **Vấn đề:** Cá nhân ủy quyền cho đơn vị đang được mời trong cùng phiên — được không? Nếu được, Lịch họp đơn vị và màn chờ đơn vị hiển thị một hay hai sự kiện, phân biệt «được mời» và «nhận ủy quyền» thế nào?
- **Ảnh hưởng:** 1 TC ghi nhận
- **Cần ai:** BA

### Q-HKG-124 · Cận dưới giờ kết thúc khi chỉnh thời gian phiên Đang diễn ra
- **Điền vào:** HKG_DHP_40, HKG_DHP_41, HKG_DHP_42, HKG_DHP_48
- **Phát sinh:** Jordan W3 #57 — phiên Đang diễn ra có giờ bắt đầu ở quá khứ, nên biên «= giờ bắt đầu ± 1 phút» (DHPH_16–17) cũng vi phạm «không nhỏ hơn hiện tại»
- **Vấn đề:** Khi chỉnh thời gian phiên đang chạy, cận dưới của giờ kết thúc là giờ bắt đầu (DHPH_16) hay thời điểm hiện tại? Thông báo lỗi cho từng trường hợp là gì?
- **Ảnh hưởng:** 4 TC — lỗi nói về «hiện tại» thì vế biên Blocked
- **Cần ai:** BA

### Q-HKG-125 · Phiên qua ngày / giờ kết thúc 00:00
- **Điền vào:** HKG_DHP_44
- **Phát sinh:** Jordan W3 #65 — DHPH_20–21
- **Vấn đề:** Giờ kết thúc 00:00 hôm nay (trước giờ bắt đầu) bị chặn hay hệ tự hiểu là 00:00 ngày mai? Có cờ «cho phép qua ngày» không?
- **Ảnh hưởng:** 1 TC — vế qua ngày ghi nhận; lưu im lặng thành 00:00 hôm nay vẫn Failed
- **Cần ai:** BA

### Q-HKG-126 · Thêm thành phần khi phiên Đã kết thúc
- **Điền vào:** HKG_DHP_88
- **Phát sinh:** Jordan W3 #67 — TPTD_92 (report khách ghi thêm được) mâu thuẫn D-09 (phiên Đã kết thúc không quay lui / không sửa)
- **Vấn đề:** Phiên Đã kết thúc còn cho thêm thành phần trong phòng không? Nếu có, người được thêm có nhận thông báo / lịch không?
- **Ảnh hưởng:** 1 TC — vế «thêm được» chép nguyên văn
- **Cần ai:** BA

### Q-HKG-127 · Thư ký sửa / xóa diễn biến của chủ trì
- **Điền vào:** HKG_DBP_81, HKG_DBP_89
- **Phát sinh:** Jordan W3 #104, #105 — DBPH_2 cho thư ký «thêm/sửa/xóa» nhưng không nói phạm vi
- **Vấn đề:** Thư ký chỉ sửa/xóa diễn biến của mình, hay sửa/xóa cả diễn biến của chủ trì và người khác?
- **Ảnh hưởng:** 2 TC — phần diễn biến của người khác chép nguyên văn
- **Cần ai:** BA

### Q-HKG-128 · Diễn biến của phiên Hoàn thành
- **Điền vào:** HKG_DBP_85
- **Phát sinh:** Jordan W3 #125 — spec im lặng
- **Vấn đề:** Phiên đã kết thúc: panel Diễn biến còn xem được không, còn thêm / sửa / xóa / đăng ký phát biểu được không?
- **Ảnh hưởng:** 1 TC ghi nhận
- **Cần ai:** BA

---

### Q-HKG-10 · Link Figma trên xlsx
- **Điền vào:** `README.md` §8 bảng Figma — điền link cho các dòng đang thiếu link trong xlsx
- **Tiến triển:** đã có snapshot B/C + mobile (`D-05` · `D-16`). QA 2026-08-21: **để khi có UI lên sẽ xem** — giữ treo, không chặn chạy smoke/checklist.
- **Ảnh hưởng:** nguồn «đã duyệt» chính thức trên xlsx vẫn thiếu link; assert bám snapshot + `decisions.md`
- **Cần ai:** QA khi UI sẵn · BA/designer nếu cần bổ sung xlsx
