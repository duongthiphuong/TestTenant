# Câu hỏi chưa ai chốt — HKG (Họp không giấy)

Chốt được rồi thì lấp `⚠` trong file đích ghi ở `Điền vào:`, chuyển sang `../decisions.md`, và
**xoá khỏi đây** — không để một vấn đề nằm ở cả hai chỗ (`K-03`).

Mã đánh số liên tục, **không dùng lại** kể cả khi câu cũ đã đóng.

**Đã đóng 2026-10-08:** Q-HKG-174→D-28 (đóng ngay khi QA duyệt blueprint wave 5, không vào đây).

**Đã đóng 2026-10-07:** Q-HKG-105→D-24 · 100→D-25.

**Đã đóng 2026-10-06:** Q-HKG-41→D-22 · 43→D-21 (mã đặt trong `testcases/IMPACT-iMeeting-20261006.md`, QA trả lời ngay cùng lượt).

**Đã đóng 2026-08-21:** Q-HKG-02→D-17 · 03→D-08 · 04→D-09 · 05→D-10 · 06→D-11 · 07→`ado-sprints.yml` eCabinet ·
08→D-15 · 11→D-12 · 12→D-13 · 14→D-14 · 15→D-16 (Q-HKG-09→D-05 · 13→D-07 trước đó).

---

### Q-HKG-01 · Tài khoản test cho 10 vai trò
- **Điền vào:** `README.md` §2 bảng vai trò, cột "Tài khoản test"; và §6 dòng "Tài khoản" · wave 3: HKG_MC_13, HKG_UQ_54, HKG_UQ_69, HKG_UQ_76, HKG_UQ_82, HKG_DBP_100 · wave 4: HKG_TLT_90, HKG_TLT_92, HKG_QTP_05, HKG_QTP_27, HKG_TLP_07, HKG_TLP_29, HKG_TLP_30, HKG_TLP_60, HKG_TLP_142 · wave 6: HKG_GME_05, HKG_SDC_06, HKG_KL_05, HKG_TVT_05 · wave 7: HKG_DN_51, HKG_DN_53, HKG_DN_54, HKG_PQ_22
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
- **Điền vào:** `testcases/_luu-tru-UI-cu/tc-data/bo-sung-ui-gap.js` · `HKG_SM_75` · wave 3: HKG_DBP_65…HKG_DBP_75, HKG_DBP_91, HKG_DBP_92 (tiền đề: không thấy control → Blocked; thấy control thì chấm cứng theo TPTD_63–68 — Jordan W3 #100) · wave 6: HKG_SDC_111, HKG_SDC_112, HKG_SDC_113, HKG_SDC_114, HKG_SDC_115, HKG_SDC_116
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
- **Điền vào:** `HKG_SM_72` · wave 7: HKG_TCH_19, HKG_TCH_23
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
- **Q-HKG-26 · wave 4:** HKG_TLT_17, HKG_TLT_18, HKG_TLT_19, HKG_TLP_81, HKG_TLP_82, HKG_TLP_83, HKG_GCN_16, HKG_GCN_116 — popup iMeeting ghi «Tối đa 50MB» (khảo sát 2026-10-08) nhưng QA giữ ⚠0 tới khi chốt ngưỡng và đơn vị (1024² hay 10⁶)
- **Q-HKG-26 · wave 5:** HKG_PLQ_78, HKG_PLQ_79 — tệp đính kèm phiếu, popup ghi «Tối đa 50MB»; giữ ⚠0 như wave 4
- **Cần ai:** BA / Dev / PO tùy mã — xem bảng trong `testcases/_luu-tru-UI-cu/questions_HKG_full_20260828.md`
- **Q-HKG-26 · wave 6:** HKG_GME_62, HKG_GME_63, HKG_SDC_38, HKG_TVT_50
- **Q-HKG-25 · wave 6:** HKG_GME_102, HKG_GME_109
- **Q-HKG-37 · wave 6:** HKG_SDC_96
- **Q-HKG-40 · wave 7:** HKG_DN_53
- **Q-HKG-39 · wave 7:** HKG_DN_55
- **Q-HKG-22 · wave 7:** HKG_TCH_23

---

### Q-HKG-42 · Phiên bản build iMeeting & fix đã gồm chưa
- **Điền vào:** `defects/BUG-LIST.md` (L-01 · L-02 · L-03) · `README.md` §6 dòng phiên bản · wave 5: HKG_PLP_51, HKG_PLP_58
- **Phát sinh:** 2026-10-06 — hệ deploy FE mới + reset DB; header không lộ phiên bản (`testcases/IMPACT-iMeeting-20261006.md`)
- **Ảnh hưởng:** recheck ADO #7981 · #7982 · #7985 — không biết build có chứa fix không thì không quy công cho dev được
- **Cần ai:** Dev

### Q-HKG-44 · Phòng họp bỏ trường «Sức chứa»?
- **Điền vào:** `HKG_REG_203` · `HKG_REG_211` · `HKG_REG_211_1`…`_5`
- **Phát sinh:** form Thêm mới phòng họp iMeeting chỉ có Mã · Tên · Trạng thái · Kinh độ · Vĩ độ · Sơ đồ (khảo sát 2026-10-06)
- **Ảnh hưởng:** 7 TC — giữ nguyên, chạy ra BLOCKED tới khi chốt
- **Cần ai:** BA / PO

### Q-HKG-45 · Màn quản trị không còn trên menu iMeeting
- **Điền vào:** `HKG_SM_101`…`105` · `HKG_REG_242`…`245` · `HKG_REG_258`…`267` · wave 5: HKG_MP_04, HKG_MP_05, HKG_MP_06 · wave 6: HKG_GME_24 · wave 7: HKG_PQ_58, HKG_PQ_59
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
- **Điền vào:** README §2 dòng «Người duyệt tài liệu» · `HKG_REG_051`…`062` (Ai thấy gì) · wave 3: HKG_MC_12 · wave 4: HKG_TLC_51, HKG_TLT_87, HKG_QTP_06, HKG_QTP_36, HKG_QTP_63, HKG_QTP_105, HKG_TLP_25, HKG_TLP_26, HKG_TLP_27 · wave 7: HKG_LH_13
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
- **Điền vào:** HKG_LPH_149 · wave 7: HKG_PQ_44
- **Vấn đề:** LPH_91 — vai trò nào trên hệ mới, có nút Xem không (UI admin chỉ Sửa/Xóa)?
- **Ảnh hưởng:** 1 TC — PENDING/Blocked tới khi chốt
- **Cần ai:** BA

### Q-HKG-55 · F5 sau khi tìm / khi đang mở form
- **Điền vào:** HKG_LPH_42, HKG_PH_32, HKG_PH_105, HKG_KM_29 · wave 2: HKG_DSP_52 · wave 4: HKG_QTP_24, HKG_QTP_31, HKG_TLP_42 · wave 5: HKG_MP_17, HKG_PLQ_33, HKG_PLQ_97, HKG_PLB_17 · wave 6: HKG_GME_149, HKG_GME_154, HKG_SDC_125, HKG_KL_48, HKG_KL_55, HKG_TVT_14, HKG_TVT_82 · wave 7: HKG_LH_25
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
- **Điền vào:** HKG_PH_73, HKG_PH_74, HKG_PH_75, HKG_PH_77, HKG_PH_82, HKG_PH_83, HKG_PH_85 · wave 6: HKG_SDC_33, HKG_SDC_34
- **Vấn đề:** Spec báo lỗi «Vui lòng nhập … độ!», UI tự kẹp về biên. Số chữ số thập phân giữ lại (UI hiện 7)?
- **Ảnh hưởng:** 7 TC — PENDING/Blocked tới khi chốt
- **Cần ai:** BA

### Q-HKG-59 · Sơ đồ phòng họp
- **Điền vào:** HKG_PH_94, HKG_PH_96, HKG_PH_97, HKG_PH_109 · wave 6: HKG_SDC_38, HKG_SDC_121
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
- **Điền vào:** HKG_LPH_143, HKG_LPH_144, HKG_PH_123, HKG_PH_124, HKG_KM_128 · wave 7: HKG_PQ_01, HKG_PQ_02, HKG_PQ_03, HKG_PQ_04, HKG_PQ_05, HKG_PQ_06, HKG_PQ_10, HKG_PQ_44
- **Vấn đề:** `quan_ly` thấy Thêm mới loại phiên/phòng (Observed); `thanh_vien` mở URL ra trang trắng — kỳ vọng thông báo từ chối gì?
- **Ảnh hưởng:** 5 TC — PENDING/Blocked tới khi chốt
- **Cần ai:** BA
- **Cập nhật (KS 2026-10-09):** Đã thấy: 6 route quản trị bị chặn đều chuyển `/auth/unauthorized` («Không đủ quyền truy cập») với 7 alias ngoài admin_A — không thấy trang trắng. Còn mở: kiểu chặn mong đợi; Lịch họp đơn vị chưa quét; IMPACT §5.1 («trang trắng») còn đúng không hay khác bundle.

### Q-HKG-68 · Esc / click ngoài modal / X khi nhập dở
- **Điền vào:** HKG_LPH_114, HKG_LPH_132, HKG_PH_132, HKG_PH_134, HKG_KM_42, HKG_KM_120, HKG_KM_134 · wave 2: HKG_VDP_62 · wave 3: HKG_MC_49, HKG_UQ_20 · wave 4: HKG_TLT_39, HKG_QTP_54, HKG_GCN_65 · wave 5: HKG_MP_52, HKG_MP_53, HKG_PLQ_96 · wave 6: HKG_GME_31, HKG_GME_87, HKG_GME_150, HKG_SDC_18, HKG_KL_30, HKG_KL_67, HKG_TVT_37
- **Vấn đề:** Hỏi xác nhận hay đóng mất dữ liệu? Mở rộng (Jordan #23): panel Tìm kiếm nâng cao đóng/mở có giữ giá trị
- **Ảnh hưởng:** 7 TC — PENDING/Blocked tới khi chốt
- **Cần ai:** BA

### Q-HKG-69 · Chữ thông báo Khách mời và xóa Phòng họp
- **Điền vào:** HKG_PH_116, HKG_KM_46, HKG_KM_47, HKG_KM_122, HKG_KM_123, HKG_KM_131
- **Vấn đề:** Toast thêm/sửa/xóa khách mời (không có spec); mở rộng (Jordan #34): chữ thông báo xóa 1 phòng
- **Ảnh hưởng:** 6 TC — PENDING/Blocked tới khi chốt
- **Cần ai:** BA

### Q-HKG-70 · Responsive, trình duyệt, accessibility
- **Điền vào:** HKG_LPH_151, HKG_LPH_152, HKG_LPH_153, HKG_PH_139, HKG_PH_140, HKG_PH_141, HKG_KM_145, HKG_KM_146, HKG_KM_147 · wave 2: HKG_DSP_88, HKG_DSP_89, HKG_DSP_90, HKG_TSP_157, HKG_TSP_158, HKG_TSP_159 · wave 3: HKG_MC_95, HKG_MC_96, HKG_MC_97, HKG_DHP_98, HKG_DHP_99, HKG_DHP_100 · wave 4: HKG_TLC_04, HKG_TLP_18 · wave 5: HKG_MP_19 · wave 6: HKG_SDC_17 · wave 7: HKG_TCH_31, HKG_LH_05
- **Vấn đề:** Có yêu cầu không? Danh sách trình duyệt/phiên bản? Chuẩn accessibility nào?
- **Ảnh hưởng:** 9 TC — PENDING/Blocked tới khi chốt
- **Cần ai:** PO

### Q-HKG-71 · Giá trị mặc định khi thêm
- **Điền vào:** HKG_LPH_50, HKG_PH_42, HKG_KM_43, HKG_KM_99
- **Vấn đề:** Trạng thái «Hoạt động» (Observed) đúng spec? Mở rộng (Jordan #23): Giới tính mặc định Nam
- **Ảnh hưởng:** 4 TC — PENDING/Blocked tới khi chốt
- **Cần ai:** BA

### Q-HKG-72 · Phân trang và sắp xếp mặc định
- **Điền vào:** HKG_LPH_09, HKG_LPH_10, HKG_PH_08, HKG_PH_09, HKG_KM_08 · wave 5: HKG_MP_09, HKG_PLQ_34 · wave 6: HKG_GME_08, HKG_KL_08, HKG_TVT_15 · wave 7: HKG_TCH_07, HKG_NTH_20
- **Vấn đề:** Số bản ghi mặc định mỗi trang, các mức đổi cỡ trang, thứ tự sắp xếp mặc định
- **Ảnh hưởng:** 5 TC — PENDING/Blocked tới khi chốt
- **Cần ai:** BA

### Q-HKG-73 · Xóa thật hay xóa mềm
- **Điền vào:** HKG_LPH_76, HKG_LPH_134, HKG_PH_135, HKG_KM_136 · wave 2: HKG_VDP_63 · wave 4: HKG_TLC_16, HKG_TLP_107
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
- **Điền vào:** HKG_LPH_33, HKG_LPH_74, HKG_LPH_77, HKG_LPH_96, HKG_PH_38, HKG_PH_65, HKG_KM_24, HKG_KM_34 · wave 2: HKG_DSP_40, HKG_DSP_41, HKG_TSP_22 · wave 3: HKG_MC_80 · wave 4: HKG_TLC_26, HKG_TLC_38, HKG_QTP_21, HKG_TLP_45 · wave 5: HKG_MP_13, HKG_PLQ_123 · wave 6: HKG_GME_12, HKG_SDC_55, HKG_KL_40, HKG_TVT_34, HKG_TVT_78 · wave 7: HKG_NTH_22
- **Vấn đề:** Có phân biệt HOA-thường và dấu (`Hop` vs `Họp`) không
- **Ảnh hưởng:** 8 TC — PENDING/Blocked tới khi chốt
- **Cần ai:** BA

### Q-HKG-77 · Độ dài tối đa từ khóa ô tìm kiếm
- **Điền vào:** HKG_LPH_41, HKG_PH_36, HKG_KM_33 · wave 2: HKG_DSP_50 · wave 4: HKG_QTP_23, HKG_TLP_46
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
- **Điền vào:** HKG_LPH_109 · wave 2: HKG_TSP_101 · wave 7: HKG_PQ_60
- **Vấn đề:** Vd Chủ trì và Thư ký cùng một người — được không
- **Ảnh hưởng:** 1 TC — PENDING/Blocked tới khi chốt
- **Cần ai:** BA

### Q-HKG-81 · Hai người cùng sửa một bản ghi
- **Điền vào:** HKG_LPH_129, HKG_PH_137 · wave 2: HKG_TSP_142, HKG_VDP_75 · wave 4: HKG_TLT_102 · wave 5: HKG_MP_77, HKG_PLB_76 · wave 6: HKG_GME_148, HKG_KL_32, HKG_TVT_74, HKG_TVT_111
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
- **Điền vào:** HKG_LPH_65, HKG_LPH_72, HKG_PH_58, HKG_KM_56 · wave 2: HKG_TSP_38, HKG_TSP_39 · wave 3: HKG_MC_44 · wave 4: HKG_TLC_30, HKG_TLT_31, HKG_QTP_22, HKG_QTP_101, HKG_TLP_92, HKG_GCN_81 · wave 5: HKG_MP_14, HKG_MP_85, HKG_PLQ_23 · wave 6: HKG_GME_106, HKG_KL_23, HKG_TVT_32 · wave 7: HKG_DN_21, HKG_NTH_15, HKG_NTH_47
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
- **Điền vào:** HKG_TSP_01, HKG_TSP_53, HKG_TSP_69, HKG_TSP_70, HKG_TSP_76, HKG_TSP_105 · wave 4: HKG_QTP_69
- **Vấn đề:** Mặc định form: spec Loại/Địa điểm = giá trị đầu danh sách (CHNND_10, 36), UI để trống · ngày giờ mặc định «bây giờ → +4 giờ» · định dạng DD-MM-YYYY (spec dd/mm/yyyy) · spec cấm chọn quá khứ (CHNND_101), lịch không chặn · đổi ngày bắt đầu có kéo ngày kết thúc · công tắc «Chuẩn bị tài liệu sau khi công bố» mặc định Tắt — đúng thiết kế?
- **Ảnh hưởng:** 6 TC — PENDING/Blocked tới khi chốt (blueprint wave 2)
- **Cần ai:** BA

### Q-HKG-91 · «Gửi Email» mặc định Bật chặn Lưu phiên
- **Điền vào:** HKG_TSP_10, HKG_TSP_110, HKG_TSP_111
- **Vấn đề:** «Gửi Email» mặc định Bật và «Tiêu đề email» bắt buộc khi bật → không nhập thì không Lưu được phiên. Đúng thiết kế? Mặc định nên Bật hay Tắt?
- **Ảnh hưởng:** 3 TC — PENDING/Blocked tới khi chốt (blueprint wave 2)
- **Cần ai:** BA

### Q-HKG-92 · Đóng / F5 / Esc khi đang nhập dở form phiên
- **Điền vào:** HKG_TSP_14, HKG_TSP_16, HKG_TSP_17 · wave 4: HKG_TLC_18, HKG_TLC_19
- **Vấn đề:** Đóng / F5 / Esc khi đang nhập dở form phiên: spec mâu thuẫn — CHNND_133 «lưu vào bản nháp», CHNND_139 «không tạo bản nháp», CHNND_163 «F5 vẫn ở màn thêm mới». UI: không hỏi, không lưu. Theo bên nào?
- **Ảnh hưởng:** 3 TC — PENDING/Blocked tới khi chốt (blueprint wave 2)
- **Cần ai:** BA

### Q-HKG-93 · Ai được tạo phiên họp
- **Điền vào:** HKG_DSP_82 · wave 7: HKG_PQ_46
- **Vấn đề:** Ai được tạo phiên họp? Trên hệ chỉ admin có nút Thêm mới; «người có vai trò tạo phiên họp» (CHNND_1) là tài khoản nào — `quan_ly` có quyền tạo không?
- **Ảnh hưởng:** 1 TC — PENDING/Blocked tới khi chốt (blueprint wave 2)
- **Cần ai:** BA

### Q-HKG-94 · Phạm vi danh sách phiên theo vai trò
- **Điền vào:** HKG_DSP_77, HKG_DSP_78, HKG_DSP_79, HKG_DSP_80, HKG_DSP_81, HKG_VDP_66, HKG_VDP_72 · wave 6: HKG_GME_03, HKG_GME_04 · wave 7: HKG_TCH_05, HKG_PQ_24, HKG_PQ_46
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
- **Điền vào:** HKG_VDP_24, HKG_VDP_27 · wave 7: HKG_PQ_26, HKG_PQ_29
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
- **Điền vào:** HKG_TSP_51, HKG_TSP_52 · wave 3: HKG_DHP_32 · wave 7: HKG_LH_32
- **Vấn đề:** Đặt trùng phòng cùng giờ với phiên khác: chặn, cảnh báo hay cho phép? Timeline phòng họp (CHNND_21–23) còn trong phạm vi không — UI không thấy.
- **Ảnh hưởng:** 2 TC — PENDING/Blocked tới khi chốt (blueprint wave 2)
- **Cần ai:** BA

### Q-HKG-102 · Quy tắc thời gian của Nội dung phiên họp
- **Điền vào:** HKG_TSP_113, HKG_TSP_119, HKG_TSP_120, HKG_TSP_121, HKG_TSP_131, HKG_TSP_137, HKG_TSP_139 · wave 3: HKG_MC_88, HKG_MC_89 (chỉ phần «ND1 gồm ai»), HKG_DHP_26, HKG_DHP_27 · wave 4: HKG_TLC_71, HKG_TLC_89
- **Vấn đề:** Nội dung phiên: giờ mặc định khi Thêm nội dung · phải nằm trong thời gian phiên? được chồng giờ? kết thúc ≤ bắt đầu báo gì · đổi giờ bắt đầu phiên có dời nội dung (CHNND_169, 183) · «Đồng bộ thành phần / tài liệu» (CHNND_124–127) còn không.
- **Ảnh hưởng:** 7 TC — PENDING/Blocked tới khi chốt (blueprint wave 2)
- **Cần ai:** BA

### Q-HKG-103 · Sắp xếp, phân trang, bộ lọc danh sách phiên
- **Điền vào:** HKG_DSP_12, HKG_DSP_13, HKG_DSP_14, HKG_DSP_15, HKG_DSP_20, HKG_DSP_42, HKG_DSP_61, HKG_DSP_62, HKG_DSP_64, HKG_DSP_65, HKG_DSP_66
- **Vấn đề:** Danh sách phiên: sắp xếp mặc định (API creationTime desc), cỡ trang và các mức, «Đến trang» nhập sai, trim từ khóa, màu nhãn trạng thái, nghĩa lọc Thời gian bắt đầu/kết thúc (theo ngày bắt đầu? giao khoảng?), bộ lọc Loại/Địa điểm có mục Không hoạt động không.
- **Ảnh hưởng:** 11 TC — PENDING/Blocked tới khi chốt (blueprint wave 2)
- **Cần ai:** BA

### Q-HKG-104 · Giới hạn độ dài Tiêu đề phiên
- **Điền vào:** HKG_TSP_34, HKG_TSP_35 · wave 3: HKG_MC_20 · wave 7: HKG_LH_35
- **Vấn đề:** Tiêu đề phiên «không giới hạn» (CHNND_31) — giới hạn thật của DB/API là bao nhiêu?
- **Ảnh hưởng:** 2 TC — PENDING/Blocked tới khi chốt (blueprint wave 2)
- **Cần ai:** Dev

### Q-HKG-106 · Cách dọn phiên Đang diễn ra / Hoàn thành
- **Điền vào:** `SC_CHAY` trong `testcases/imeeting/tc-data/_w2.js` (wave 3: `SC3_CHAY` trong `_w3.js` — chu_tri Kết thúc trong phòng trước, admin dọn API sau) · README dự án §dọn dữ liệu (D-01) · wave 3 màn chờ: HKG_MC_17, HKG_MC_35
- **Vấn đề:** Form phiên Đang diễn ra chỉ có Lưu · Đóng (không có Hủy); phiên Hoàn thành chưa thấy đường xóa trên UI. Đường dọn đang ghi trong case (Kết thúc → POST `/api/meeting-config/deletes`; 4xx → PUT `/api/meeting-config/<id>/cancel-request-publish` → `deletes` lại) **chưa được chứng minh**. API có cho xóa phiên đã chạy không? Nếu không thì dọn bằng cách nào?
- **Ảnh hưởng:** 25 TC cho phiên chạy thật — HKG_DSP_12, HKG_VDP_36–41, 43–53, 59, 60, 70, 78, 79–81. Dọn không được → `CLEANUP_FAILED`, rác tích lũy trên môi trường (Jordan W2 #5). Wave 3: mọi case sheet «Trong phiên - Điều hành» / «Trong phiên - Diễn biến» dọn theo cùng đường này
- **Cần ai:** Dev

### Q-HKG-107 · Chữ thông báo màn chờ và phòng họp
- **Điền vào:** HKG_MC_37, HKG_MC_63, HKG_UQ_33, HKG_DHP_36, HKG_DHP_54, HKG_DBP_23 · wave 4: HKG_QTP_20, HKG_QTP_48, HKG_QTP_83, HKG_QTP_85, HKG_TLP_03, HKG_TLP_41, HKG_TLP_48, HKG_GCN_90 · wave 6: HKG_KL_10, HKG_KL_13, HKG_KL_45, HKG_KL_52 · wave 7: HKG_NTH_09, HKG_NTH_46
- **Vấn đề:** Spec (UI cũ) «Lý do vắng mặt không được để trống» (MTT_21, 37, 51), «Không có giá trị hợp lệ» (TPTDc_28), «Nội dung không được để trống» (DBPH_77), lỗi giờ kết thúc để trống (DHPH_13), lý do vắng trong phòng để trống (TPTD_32–33). UI iMeeting chưa quan sát được chữ nào trong số này. Chấm theo chữ spec hay chữ UI mới?
- **Ảnh hưởng:** 6 TC — phần chữ PENDING tới khi chốt (blueprint wave 3)
- **Cần ai:** BA

### Q-HKG-108 · Danh sách «có thể ủy quyền» rỗng
- **Điền vào:** HKG_UQ_02, HKG_UQ_03, HKG_UQ_04, HKG_UQ_05, HKG_UQ_24 · HKG_MC_29, HKG_MC_53 · wave 5: HKG_PLP_39, HKG_PLP_50
- **Vấn đề:** Panel Ủy quyền thay mặt: mục «Danh sách cá nhân/đơn vị có thể ủy quyền» Observed 2026-10-07 hiện «Không có dữ liệu». Theo «Phân tích ủy quyền» R4–R7 danh sách phải có người chưa được mời, người cũng được mời và đơn vị. Danh sách lấy từ nguồn nào (cả hệ thống, cùng đơn vị, danh bạ)? Rỗng là do cấu hình/dữ liệu hay lỗi?
- **Ảnh hưởng:** 5 TC gắn trực tiếp; chặn dây chuyền UQ_24–48 (không chọn được người nhận) — blueprint wave 3
- **Cần ai:** BA / Dev

### Q-HKG-109 · Người nhận ủy quyền chưa được mời nhận thông báo và lịch ở đâu
- **Điền vào:** HKG_UQ_24, HKG_UQ_46, HKG_UQ_47, HKG_UQ_55 · HKG_MC_29
- **Vấn đề:** Sau khi người ủy quyền Lưu, `nguoi_uy_quyen` (không có trong thành phần phiên) nhận thông báo qua kênh nào (chuông, email) và phiên có hiện ở Trang chủ không? Chưa quan sát được vì Q-HKG-108 chặn bước chọn người nhận. (Thu hẹp — Jordan W3 #28: vế «phiên hiện ở Lịch họp cá nhân» đã có ở MTT_59, case chấm cứng.)
- **Ảnh hưởng:** 5 TC — chỉ phần kênh thông báo / Trang chủ chép nguyên văn; blueprint wave 3
- **Cần ai:** BA

### Q-HKG-110 · Đại diện đơn vị và Lịch họp đơn vị
- **Điền vào:** HKG_UQ_49, HKG_UQ_52, HKG_UQ_53, HKG_DBP_51, HKG_DBP_64 · README §2 (vai trò đại diện đơn vị) · wave 4: HKG_TLP_29 · wave 5: HKG_PLB_68, HKG_PLB_69, HKG_PLB_70, HKG_PLB_71 · wave 7: HKG_LH_57
- **Vấn đề:** Màn chờ của đại diện đơn vị có những nút nào (tên nút MTT_9 #8 «Ủy quyền đại diện đơn vị» vs MTT_63 «Ủy quyền thay mặt đơn vị», Báo vắng)? Đăng ký phát biểu thay đơn vị do ai thực hiện?
- **Thu hẹp 2026-10-07 (Jordan W3 #27, D-26):** Observed «`quan_ly` không thấy phiên đơn vị ở Lịch họp đơn vị» là lúc `quan_ly` **chưa được gán** QL lịch đơn vị (D-22 «Chưa làm») — khảo sát lại sau khi gán theo D-26. Vế «đại diện đơn vị là ai» đã có câu trả lời ở MTT_63, README §2 (QL lịch của đơn vị).
- **Ảnh hưởng:** 5 TC gắn trực tiếp; chặn dây chuyền UC-06 Ủy quyền (UQ_52–71) — blueprint wave 3
- **Cần ai:** BA / QA

### Q-HKG-111 · Nhãn trạng thái người tham dự ở màn chờ
- **Điền vào:** HKG_MC_51, HKG_UQ_25, HKG_UQ_39, HKG_DHP_03 · wave 7: HKG_LH_39, HKG_LH_40, HKG_LH_43
- **Vấn đề:** Chú thích lịch Observed «Tham gia · Chưa phản hồi · Vắng mặt · Được ủy quyền». Sau Báo vắng hiện chữ gì? Người ủy quyền khi đang chờ người nhận hiện gì, sau khi người nhận Đồng ý / Từ chối hiện gì? Người đã Báo vắng có vào phòng họp được không?
- **Ảnh hưởng:** 4 TC — blueprint wave 3
- **Cần ai:** BA

### Q-HKG-112 · Quy tắc ủy quyền: hủy, chặn, nhiều người nhận
- **Điền vào:** HKG_MC_29, HKG_MC_53, HKG_UQ_18, HKG_UQ_21, HKG_UQ_22, HKG_UQ_48, HKG_UQ_50, HKG_UQ_84 · wave 5: HKG_PLP_39 · wave 7: HKG_PQ_63, HKG_PQ_64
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
- **Điền vào:** HKG_MC_16, HKG_MC_17, HKG_MC_35, HKG_UQ_44 · wave 4: HKG_QTP_10 · wave 7: HKG_PQ_30
- **Vấn đề:** Phiên Đã hủy / Hoàn thành còn nút Xác nhận tham gia · Ủy quyền thay mặt · Báo vắng không? Phiên Đang diễn ra có cho Xác nhận tham gia, Đồng ý ủy quyền không?
- **Ảnh hưởng:** 4 TC — blueprint wave 3
- **Cần ai:** BA

### Q-HKG-116 · Duyệt gia hạn phiên trùng phòng
- **Điền vào:** HKG_DHP_30, HKG_DHP_32, HKG_DHP_33, HKG_DHP_34, HKG_DHP_35
- **Vấn đề:** Gia hạn trùng phòng phải duyệt (DHPH_30–33): ai duyệt (QL lịch đơn vị, người có quyền «Duyệt phiên họp» — D-24), duyệt ở màn nào trên iMeeting? Tới giờ kết thúc cũ mà yêu cầu chưa được duyệt thì phiên kết thúc hay chạy tiếp (DHPH_31)?
- **Ảnh hưởng:** 4 TC — blueprint wave 3
- **Cần ai:** BA

### Q-HKG-117 · Giới hạn độ dài lý do / diễn biến / nội dung phát biểu
- **Điền vào:** HKG_MC_42, HKG_UQ_38, HKG_DHP_58, HKG_DBP_15, HKG_DBP_61, HKG_DBP_75 · wave 4: HKG_QTP_52, HKG_QTP_90, HKG_GCN_79 · wave 6: HKG_KL_24, HKG_KL_25
- **Vấn đề:** Spec ghi «không giới hạn» (MTT_26, DBPH_19, DBPH_51, TPTD_14, TPTD_37) cho lý do vắng (màn chờ, trong phòng), lý do từ chối ủy quyền, nội dung diễn biến, lý do từ chối phát biểu, nội dung chỉ định. DB/API giới hạn bao nhiêu?
- **Ảnh hưởng:** 6 TC ghi nhận (`⚠0`, không tự chọn ngưỡng) — blueprint wave 3
- **Cần ai:** Dev

### Q-HKG-118 · Bộ đếm thành phần khi đơn vị được mời chứa chính cá nhân được mời
- **Điền vào:** HKG_MC_59, HKG_MC_78 · wave 4: HKG_QTP_76 · wave 7: HKG_PQ_60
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
- **Điền vào:** HKG_UQ_45, HKG_UQ_76 · wave 7: HKG_PQ_23
- **Phát sinh:** Jordan W3 #30 — CONFLICT: «Thao tác cho màn hình chờ» dòng 6 không cho «Người được ủy quyền» nút Ủy quyền cá nhân; MTT_6 và Note Ủy quyền 18.09.2024 cho
- **Vấn đề:** Người được ủy quyền có được ủy quyền tiếp không? Nếu được: trước hay sau khi Đồng ý; người trung gian còn trạng thái gì; người thứ 3 hiển thị là đại diện của ai?
- **Ảnh hưởng:** 2 TC — phần nút / trạng thái chép nguyên văn
- **Cần ai:** BA

### Q-HKG-122 · Trạng thái đơn vị theo người đại diện
- **Điền vào:** HKG_UQ_57, HKG_UQ_58, HKG_UQ_59, HKG_UQ_81 · wave 7: HKG_LH_56
- **Phát sinh:** Jordan W3 #33 — CONFLICT: MTT_54 «đại diện từ chối → đơn vị Chưa phản hồi» vs Note demo Màn hình chờ 20.11.2024 «trạng thái đơn vị giống trạng thái người đại diện»
- **Vấn đề:** Trạng thái đơn vị đi theo người đại diện hay giữ «Chưa phản hồi» khi người đại diện từ chối? Thành viên thường (không phải đại diện) Đồng ý thì đơn vị có chuyển «Tham gia» không (MTT_48 không nói)?
- **Ảnh hưởng:** 4 TC — phần trạng thái đơn vị chép nguyên văn
- **Cần ai:** BA

### Q-HKG-123 · Đơn vị cũng được mời nhận ủy quyền của cá nhân
- **Điền vào:** HKG_UQ_79 · wave 7: HKG_LH_11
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
- **Điền vào:** HKG_DHP_44 · wave 7: HKG_LH_30, HKG_LH_31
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


### Q-HKG-129 · Danh sách định dạng tải lên chính thức
- **Điền vào:** wave 4: HKG_TLT_03, HKG_TLT_08, HKG_TLT_09, HKG_TLT_55, HKG_TLP_72, HKG_TLP_76, HKG_TLP_77
- **Phát sinh:** blueprint wave 4 §10 (`testcases/imeeting/blueprint_wave4_TaiLieu_20261007.md`) · QA duyệt 2026-10-08
- **Vấn đề:** Danh sách định dạng tải lên chính thức cho tài liệu phiên (form phiên, màn chờ, trong phòng), tài liệu cá nhân và nhóm tài liệu? Spec mâu thuẫn: TLPH_77 «doc, docx, xls, xlsx, pdf, img, video» ≠ TLPH_105 (nhóm) «doc, docx, xls, xlsx, pdf» ≠ TLPH_139 / TLCN_57 17 đuôi (có txt, ppt, pptx, svg, webp, mov, mp3). «img» không phải đuôi thật — gồm những đuôi nào? csv, gif, zip có được không?
- **Ảnh hưởng:** 7 TC wave 4
- **Cần ai:** BA

### Q-HKG-130 · Số file, tổng dung lượng, độ dài tên file khi tải lên
- **Điền vào:** wave 4: HKG_TLT_21, HKG_TLT_22, HKG_TLT_23, HKG_TLP_65, HKG_TLP_90 · wave 6: HKG_GME_67
- **Phát sinh:** blueprint wave 4 §10 (`testcases/imeeting/blueprint_wave4_TaiLieu_20261007.md`) · QA duyệt 2026-10-08
- **Vấn đề:** Số file tối đa mỗi lần chọn / mỗi chủ đề, tổng dung lượng một lô và độ dài tối đa tên file khi tải lên? TLCN_53 ghi «không giới hạn» (spec thử 50 file), TLCN_62 «theo cấu hình thiết bị» — không nguồn nào ra số.
- **Ảnh hưởng:** 5 TC wave 4
- **Cần ai:** PO / Dev

### Q-HKG-131 · Độ dài tối đa tên tài liệu / tên nhóm tài liệu cá nhân
- **Điền vào:** wave 4: HKG_TLT_29, HKG_TLT_41, HKG_TLP_99, HKG_TLP_144, HKG_GCN_22, HKG_GCN_23
- **Phát sinh:** blueprint wave 4 §10 (`testcases/imeeting/blueprint_wave4_TaiLieu_20261007.md`) · QA duyệt 2026-10-08
- **Vấn đề:** Độ dài tối đa tên tài liệu (popup Sửa, đổi tên inline) và tên nhóm tài liệu cá nhân: «giới hạn dưới 256 kí tự» (TLCN_14–35) là tối đa 255 hay 256? Vượt thì tự cắt (TLCN_20) hay báo «Không được dài quá 256 ký tự!» như tên chủ đề / tên nhóm ở form phiên (TLPH_54)? Tên tài liệu ở form phiên có giới hạn không?
- **Ảnh hưởng:** 6 TC wave 4
- **Cần ai:** BA / Dev

### Q-HKG-132 · Kiểm định dạng theo nội dung, quét virus, file 0 byte ở form phiên
- **Điền vào:** wave 4: HKG_TLT_12, HKG_TLT_99, HKG_TLP_80, HKG_TLP_88 · wave 5: HKG_PLQ_80 · wave 6: HKG_GME_60, HKG_GME_61
- **Phát sinh:** blueprint wave 4 §10 (`testcases/imeeting/blueprint_wave4_TaiLieu_20261007.md`) · QA duyệt 2026-10-08
- **Vấn đề:** Server kiểm định dạng theo nội dung (magic bytes) hay chỉ theo đuôi (exe đổi thành .pdf)? Có quét virus không? File 0 byte ở form phiên có bị chặn như trong phòng (TLCN_64 «Ten_file không hợp lệ! Không thể tải lên») không? PDF hỏng xử lý thế nào?
- **Ảnh hưởng:** 4 TC wave 4
- **Cần ai:** Dev

### Q-HKG-133 · Hạn truy cập tài liệu
- **Điền vào:** wave 4: HKG_TLT_49, HKG_TLT_50, HKG_TLT_52, HKG_QTP_67, HKG_TLP_32
- **Phát sinh:** blueprint wave 4 §10 (`testcases/imeeting/blueprint_wave4_TaiLieu_20261007.md`) · QA duyệt 2026-10-08
- **Vấn đề:** Hạn truy cập tài liệu: (a) ngày sớm nhất chọn được là hôm nay (TLPH_93 «từ ngày hiện tại») hay sau ngày phiên họp (TLPH_95)? (b) hết hạn tính từ đầu hay cuối ngày? (c) hết hạn thì người dự còn thấy / mở / tải không; ai còn thấy và ở màn nào (Note demo 11.10.2024 chỉ nói người sửa hạn thấy ở màn quản trị)?
- **Ảnh hưởng:** 5 TC wave 4
- **Cần ai:** BA

### Q-HKG-134 · Thông báo về tài liệu
- **Điền vào:** wave 4: HKG_TLC_65, HKG_TLC_88, HKG_QTP_42, HKG_GCN_47
- **Phát sinh:** blueprint wave 4 §10 (`testcases/imeeting/blueprint_wave4_TaiLieu_20261007.md`) · QA duyệt 2026-10-08
- **Vấn đề:** Thông báo về tài liệu: khi gán người chuẩn bị, khi có tài liệu mới cần duyệt («Bạn có tài liệu mới cần duyệt!» — Note demo 04.10.2024), khi gửi duyệt / duyệt / từ chối / thu hồi — kênh nào (chuông, email, app), chữ chính xác, gửi lúc Lưu hay lúc Công bố? Người chuẩn bị có nhận kết quả duyệt không?
- **Ảnh hưởng:** 4 TC wave 4
- **Cần ai:** BA

### Q-HKG-135 · Nhập thẻ HTML ở tên chủ đề / tên nhóm / ô tìm
- **Điền vào:** wave 4: HKG_TLC_29, HKG_TLC_50, HKG_TLT_63 · wave 6: HKG_GME_13, HKG_TVT_79
- **Phát sinh:** blueprint wave 4 §10 (`testcases/imeeting/blueprint_wave4_TaiLieu_20261007.md`) · QA duyệt 2026-10-08
- **Vấn đề:** Nhập thẻ HTML ở Tên chủ đề / Tên nhóm / ô tìm người duyệt: spec TLPH_23, TLPH_51 ghi «báo lỗi»; checklist mục 20 #1 (đã dùng ở wave 3) là lưu và hiển thị dạng text. Chấm theo bên nào?
- **Ảnh hưởng:** 3 TC wave 4
- **Cần ai:** BA

### Q-HKG-136 · Luồng duyệt khi cấu hình chồng nhau
- **Điền vào:** wave 4: HKG_TLC_75, HKG_TLC_79, HKG_TLC_83, HKG_TLP_54, HKG_TLP_57
- **Phát sinh:** blueprint wave 4 §10 (`testcases/imeeting/blueprint_wave4_TaiLieu_20261007.md`) · QA duyệt 2026-10-08
- **Vấn đề:** Luồng duyệt khi cấu hình chồng nhau: (a) «Tự động duyệt» Bật mà vẫn có người duyệt chung — tài liệu có qua người duyệt chung không (TLPH_47, Note 02/08 nói không; TLPH_13 nói phải qua)? (b) Tắt mà không chọn người duyệt nào — tài liệu ở trạng thái gì? (c) Bật lại thì người duyệt chủ đề đã chọn bị xóa không? (d) Thành viên thêm tài liệu trong phòng vào chủ đề bật Tự động duyệt, hoặc chính người duyệt thêm tài liệu — trạng thái ban đầu là gì (TPTDt_89, TPTDt_116)?
- **Ảnh hưởng:** 5 TC wave 4
- **Cần ai:** BA

### Q-HKG-137 · Tải file trùng tên ở form phiên
- **Điền vào:** wave 4: HKG_TLT_25 · wave 6: HKG_GME_70
- **Phát sinh:** blueprint wave 4 §10 (`testcases/imeeting/blueprint_wave4_TaiLieu_20261007.md`) · QA duyệt 2026-10-08
- **Vấn đề:** Tải lên file trùng tên với file đã có trong cùng chủ đề ở form phiên: ghi đè, tự thêm «_(1)» như trong phòng (TLCN_61), hay báo lỗi?
- **Ảnh hưởng:** 1 TC wave 4
- **Cần ai:** BA

### Q-HKG-138 · Xóa chủ đề đang có tài liệu
- **Điền vào:** wave 4: HKG_TLC_16, HKG_TLC_17
- **Phát sinh:** blueprint wave 4 §10 (`testcases/imeeting/blueprint_wave4_TaiLieu_20261007.md`) · QA duyệt 2026-10-08
- **Vấn đề:** Xóa chủ đề đang có tài liệu: tài liệu xóa hẳn hay xóa mềm? Chủ đề có tài liệu Đã duyệt trên phiên đã Công bố có được xóa không? (TLPH_271–276 chỉ thử chủ đề không nói có tài liệu.)
- **Ảnh hưởng:** 2 TC wave 4
- **Cần ai:** BA

### Q-HKG-139 · Chữ đúng trên UI tab Tài liệu
- **Điền vào:** wave 4: HKG_TLC_02, HKG_TLC_03
- **Phát sinh:** blueprint wave 4 §10 (`testcases/imeeting/blueprint_wave4_TaiLieu_20261007.md`) · QA duyệt 2026-10-08
- **Vấn đề:** Chữ đúng trên UI: «Tài liệu phiên họp» (thêm mới, TLPH_9) hay «Tài liệu họp» (chỉnh sửa, TLPH_172); «Tự động duyệt» hay «Tự động duyệt tài liệu»; «Người duyệt chủ đề» hay «Người duyệt tài liệu của chủ đề này» (Note TL 09-08-2024)?
- **Ảnh hưởng:** 2 TC wave 4
- **Cần ai:** BA

### Q-HKG-140 · Hai hàng TLPH R65, R66 bỏ trống kỳ vọng
- **Điền vào:** wave 4: HKG_TLC_93
- **Phát sinh:** blueprint wave 4 §10 (`testcases/imeeting/blueprint_wave4_TaiLieu_20261007.md`) · QA duyệt 2026-10-08
- **Vấn đề:** Hai hàng không mã TLPH R65, R66 (report «Tài liệu phiên họp») bỏ trống kỳ vọng — kiểm điều gì?
- **Ảnh hưởng:** 1 TC wave 4
- **Cần ai:** QA khách

### Q-HKG-141 · Công tắc «Chuẩn bị tài liệu sau khi công bố» chặn bằng cách nào
- **Điền vào:** wave 4: HKG_TLC_96
- **Phát sinh:** blueprint wave 4 §10 (`testcases/imeeting/blueprint_wave4_TaiLieu_20261007.md`) · QA duyệt 2026-10-08
- **Vấn đề:** Công tắc «Chuẩn bị tài liệu sau khi công bố» Bật: trước Công bố người chuẩn bị bị chặn bằng cách nào (ẩn nút, báo lỗi, API từ chối)? Có áp cho chu_tri, admin không? (README §4.1 chỉ nêu kết quả.)
- **Ảnh hưởng:** 1 TC wave 4
- **Cần ai:** BA / Dev

### Q-HKG-142 · Tìm theo tên tài liệu / tên nhóm ở form phiên
- **Điền vào:** wave 4: HKG_TLC_40
- **Phát sinh:** blueprint wave 4 §10 (`testcases/imeeting/blueprint_wave4_TaiLieu_20261007.md`) · QA duyệt 2026-10-08
- **Vấn đề:** Tìm theo tên tài liệu / tên nhóm ở tab Tài liệu form phiên (biên bản 09-08-2024 bổ sung) có trong bản build không? Report chỉ có tìm theo tên chủ đề.
- **Ảnh hưởng:** 1 TC wave 4
- **Cần ai:** BA

### Q-HKG-143 · Chuyển trạng thái tài liệu ngoài luồng chính
- **Điền vào:** wave 4: HKG_TLC_86, HKG_TLT_45, HKG_QTP_40, HKG_QTP_41, HKG_QTP_59, HKG_QTP_71, HKG_QTP_73
- **Phát sinh:** blueprint wave 4 §10 (`testcases/imeeting/blueprint_wave4_TaiLieu_20261007.md`) · QA duyệt 2026-10-08
- **Vấn đề:** Chuyển trạng thái tài liệu ngoài luồng Chờ duyệt → Đã duyệt / Bị từ chối: (a) Bị từ chối → Đã duyệt; (b) Đã duyệt → Từ chối / Hủy duyệt («Phân tích nghiệp vụ» có «Hủy duyệt»); (c) duyệt hàng loạt khi lẫn trạng thái; (d) người chuẩn bị xóa tài liệu Đã duyệt (README §4.2: chỉ xóa khi chưa gửi / thu hồi / bị từ chối); (e) sửa tên / tải lại tài liệu Đã duyệt hoặc Bị từ chối có về Chờ duyệt không; (f) người duyệt còn xem tài liệu không công khai sau khi đã duyệt không?
- **Ảnh hưởng:** 7 TC wave 4
- **Cần ai:** BA

### Q-HKG-144 · Nhóm tài liệu ở form phiên: Hủy, nhóm rỗng, trùng tên
- **Điền vào:** wave 4: HKG_TLT_54, HKG_TLT_56, HKG_TLT_64
- **Phát sinh:** blueprint wave 4 §10 (`testcases/imeeting/blueprint_wave4_TaiLieu_20261007.md`) · QA duyệt 2026-10-08
- **Vấn đề:** Nhóm tài liệu ở form phiên: Hủy popup có hiện toast «Lưu nhóm tài liệu không thành công» (TLPH_108 — bất thường cho thao tác Hủy)? Nhóm rỗng lưu được không? Trùng tên nhóm trong cùng chủ đề có bị chặn không?
- **Ảnh hưởng:** 3 TC wave 4
- **Cần ai:** BA

### Q-HKG-145 · Chọn từ thư viện cá nhân: sao chép hay liên kết
- **Điền vào:** wave 4: HKG_TLT_35 · wave 5: HKG_PLQ_74 · wave 6: HKG_GME_73, HKG_GME_75, HKG_GME_89, HKG_TVT_98
- **Phát sinh:** blueprint wave 4 §10 (`testcases/imeeting/blueprint_wave4_TaiLieu_20261007.md`) · QA duyệt 2026-10-08
- **Vấn đề:** Chọn tài liệu từ thư viện cá nhân là sao chép hay liên kết? Xóa file gốc trong thư viện thì tài liệu phiên còn không?
- **Ảnh hưởng:** 1 TC wave 4
- **Cần ai:** Dev

### Q-HKG-146 · Đường vào panel Quản trị của người duyệt / chuẩn bị / QL lịch
- **Điền vào:** wave 4: HKG_QTP_06, HKG_QTP_07, HKG_QTP_08, HKG_QTP_36, HKG_QTP_63, HKG_QTP_105 · wave 7: HKG_PQ_24, HKG_PQ_25
- **Phát sinh:** blueprint wave 4 §10 (`testcases/imeeting/blueprint_wave4_TaiLieu_20261007.md`) · QA duyệt 2026-10-08
- **Vấn đề:** Người duyệt tài liệu, người chuẩn bị tài liệu, QL lịch của đơn vị được gán chuẩn bị / duyệt vào tab Tài liệu của panel Quản trị bằng đường nào (nút Quản trị, thông báo, danh sách phiên)? Có thấy tab Thành phần / Phiếu không? «Người quản trị», «Cấu hình phiên họp» ở MHQT_1 ứng với vai trò / quyền nào trên iMeeting? (MHQT_1 không liệt kê họ; QTTL_1–4 «vào màn hình quản trị > Tài liệu»; Note demo 04.10.2024 «vào từ thông báo / danh sách phiên»; Observed 2026-10-06 nguoi_duyet_tl không thấy phiên.)
- **Ảnh hưởng:** 6 TC wave 4
- **Cần ai:** BA

### Q-HKG-147 · Panel Quản trị theo trạng thái phiên
- **Điền vào:** wave 4: HKG_QTP_09, HKG_QTP_10
- **Phát sinh:** blueprint wave 4 §10 (`testcases/imeeting/blueprint_wave4_TaiLieu_20261007.md`) · QA duyệt 2026-10-08
- **Vấn đề:** Panel Quản trị theo trạng thái phiên: phiên Bản nháp / Chờ duyệt có mở được không (MHQT_1 tiền điều kiện «đã công bố»)? Phiên Đã hủy / Hoàn thành còn Duyệt / Từ chối tài liệu và đổi trạng thái thành phần không?
- **Ảnh hưởng:** 2 TC wave 4
- **Cần ai:** BA

### Q-HKG-148 · Cấp Chủ đề và Nhóm tài liệu trên iMeeting
- **Điền vào:** wave 4: HKG_TLC_99, HKG_QTP_14, HKG_QTP_19
- **Phát sinh:** blueprint wave 4 §10 (`testcases/imeeting/blueprint_wave4_TaiLieu_20261007.md`) · QA duyệt 2026-10-08
- **Vấn đề:** iMeeting có cấp Chủ đề và Nhóm tài liệu không? Spec UI cũ có (TLPH, QTPH R73–96, R113, R161–208); Observed panel Quản trị 2026-10-06 chưa thấy. Nếu không có thì UC Chủ đề, Nhóm tài liệu và các lá tìm / duyệt theo chủ đề, nhóm đều BLOCKED.
- **Ảnh hưởng:** 3 TC wave 4
- **Cần ai:** BA
- **Tiến triển:** khảo sát UI 2026-10-08 (`results/survey-wave4-2026-10-08T04-29-23`) — **cấp Chủ đề có** ở tab Tài liệu form phiên và panel Quản trị. Còn treo phần **Nhóm tài liệu** ở panel Quản trị / trong phòng.

### Q-HKG-149 · Duyệt / Từ chối hàng loạt
- **Điền vào:** wave 4: HKG_QTP_57, HKG_QTP_62, HKG_QTP_104
- **Phát sinh:** blueprint wave 4 §10 (`testcases/imeeting/blueprint_wave4_TaiLieu_20261007.md`) · QA duyệt 2026-10-08
- **Vấn đề:** Duyệt / Từ chối hàng loạt: tick dòng + nút thanh công cụ (Observed)? Có «Duyệt / Từ chối tất cả» không (Note 04.10.2024 «thêm» ↔ Note 11.10.2024 «chưa có»)? Duyệt theo nhóm / chủ đề / nội dung / cả phiên (QTPH R211–214) còn không? Không tick dòng nào thì nút khóa hay báo?
- **Ảnh hưởng:** 3 TC wave 4
- **Cần ai:** BA / Dev

### Q-HKG-150 · Ai thấy tài liệu Bị từ chối
- **Điền vào:** wave 4: HKG_QTP_65
- **Phát sinh:** blueprint wave 4 §10 (`testcases/imeeting/blueprint_wave4_TaiLieu_20261007.md`) · QA duyệt 2026-10-08
- **Vấn đề:** Tài liệu Bị từ chối: ngoài người tải, người duyệt, chủ trì còn ai thấy (màn chờ, trong phòng)? README §4.2 chỉ nói «Đã duyệt mới hiện với thành viên».
- **Ảnh hưởng:** 1 TC wave 4
- **Cần ai:** BA

### Q-HKG-151 · Trạng thái «Bản nháp», «Thu hồi» của tài liệu
- **Điền vào:** wave 4: HKG_QTP_68
- **Phát sinh:** blueprint wave 4 §10 (`testcases/imeeting/blueprint_wave4_TaiLieu_20261007.md`) · QA duyệt 2026-10-08
- **Vấn đề:** README §4.2 có trạng thái «Bản nháp», «Thu hồi»; panel Quản trị chỉ có bộ đếm Đã duyệt · Từ chối · Chờ duyệt. Hai trạng thái đó còn trên iMeeting không, hiện ở đâu, đếm vào đâu?
- **Ảnh hưởng:** 1 TC wave 4
- **Cần ai:** BA

### Q-HKG-152 · Bộ đếm khi chuyển Tham gia → Vắng mặt (MHQT_41)
- **Điền vào:** wave 4: HKG_QTP_84
- **Phát sinh:** blueprint wave 4 §10 (`testcases/imeeting/blueprint_wave4_TaiLieu_20261007.md`) · QA duyệt 2026-10-08
- **Vấn đề:** MHQT_41 ghi chuyển Tham gia → Vắng mặt thì «Tham gia +1, Vắng −1» — ngược logic, mâu thuẫn MHQT_60. Xác nhận đúng là Tham gia −1, Vắng mặt +1?
- **Ảnh hưởng:** 1 TC wave 4
- **Cần ai:** BA

### Q-HKG-153 · Lý do vắng toàn khoảng trắng khi đổi trạng thái hộ
- **Điền vào:** wave 4: HKG_QTP_89
- **Phát sinh:** blueprint wave 4 §10 (`testcases/imeeting/blueprint_wave4_TaiLieu_20261007.md`) · QA duyệt 2026-10-08
- **Vấn đề:** Lý do vắng toàn khoảng trắng khi người quản trị đổi trạng thái hộ ở tab Thành phần: chặn như để trống (MHQT_48) hay lưu rỗng (MHQT_49 chỉ nói «tự xóa khoảng trắng»)?
- **Ảnh hưởng:** 1 TC wave 4
- **Cần ai:** BA

### Q-HKG-154 · «Đồng bộ thành phần» của nội dung
- **Điền vào:** wave 4: HKG_QTP_81 · wave 5: HKG_PLP_23
- **Phát sinh:** blueprint wave 4 §10 (`testcases/imeeting/blueprint_wave4_TaiLieu_20261007.md`) · QA duyệt 2026-10-08
- **Vấn đề:** «Đồng bộ thành phần» của nội dung bật ở đâu trên form phiên iMeeting (wave 2 chưa thấy công tắc)? Tổng «không tính đồng bộ» (MHQT_37) nghĩa là người đồng bộ không được đếm, hay không bị đếm lặp?
- **Ảnh hưởng:** 1 TC wave 4
- **Cần ai:** BA / QA

### Q-HKG-155 · Popup Thêm / Sửa tài liệu ở panel và form phiên dùng chung không
- **Điền vào:** wave 4: HKG_QTP_72
- **Phát sinh:** blueprint wave 4 §10 (`testcases/imeeting/blueprint_wave4_TaiLieu_20261007.md`) · QA duyệt 2026-10-08
- **Vấn đề:** Popup Thêm / Sửa tài liệu ở panel Quản trị và ở tab Tài liệu form phiên có dùng chung một thành phần không? Nếu chung: kiểm trường (tên, dung lượng, định dạng, 0 byte, trùng) một lần ở sheet «Tài liệu phiên - Tệp, nhóm», panel chỉ smoke.
- **Ảnh hưởng:** 1 TC wave 4
- **Cần ai:** Dev / QA

### Q-HKG-156 · Nội dung ghi chú có bắt buộc không
- **Điền vào:** wave 4: HKG_GCN_73, HKG_GCN_74, HKG_GCN_86
- **Phát sinh:** blueprint wave 4 §10 (`testcases/imeeting/blueprint_wave4_TaiLieu_20261007.md`) · QA duyệt 2026-10-08
- **Vấn đề:** Nội dung ghi chú có bắt buộc không? GC_14 «không bắt buộc» ↔ GC_26 / GC_33 có thông báo «Nội dung ghi chú không được để trống». Nếu bắt buộc: nút Gửi mờ hay báo lỗi? Sửa xóa hết nội dung thì sao?
- **Ảnh hưởng:** 3 TC wave 4
- **Cần ai:** BA

### Q-HKG-157 · Ô «Tiêu đề ghi chú»
- **Điền vào:** wave 4: HKG_GCN_72, HKG_GCN_82, HKG_GCN_83, HKG_GCN_95
- **Phát sinh:** blueprint wave 4 §10 (`testcases/imeeting/blueprint_wave4_TaiLieu_20261007.md`) · QA duyệt 2026-10-08
- **Vấn đề:** UI mới có ô «Tiêu đề ghi chú» không (GC_3 nhắc, không có case)? Nếu có: bắt buộc không, độ dài tối đa, có tìm theo tiêu đề không? Ghi chú gắn theo phiên hay theo người dùng toàn hệ?
- **Ảnh hưởng:** 4 TC wave 4
- **Cần ai:** BA

### Q-HKG-158 · Người hỗ trợ có được thêm tài liệu phiên không
- **Điền vào:** wave 4: HKG_TLP_55, HKG_TLP_132
- **Phát sinh:** blueprint wave 4 §10 (`testcases/imeeting/blueprint_wave4_TaiLieu_20261007.md`) · QA duyệt 2026-10-08
- **Vấn đề:** Người hỗ trợ có được thêm tài liệu phiên không? «Phân tích nghiệp vụ», README §2 (chỉ xem / tải) ↔ TPTDt_117 (thêm được).
- **Ảnh hưởng:** 2 TC wave 4
- **Cần ai:** BA

### Q-HKG-159 · Thêm nhóm tài liệu cá nhân: popup hay tự đặt tên
- **Điền vào:** wave 4: HKG_GCN_20
- **Phát sinh:** blueprint wave 4 §10 (`testcases/imeeting/blueprint_wave4_TaiLieu_20261007.md`) · QA duyệt 2026-10-08
- **Vấn đề:** Thêm nhóm tài liệu cá nhân: trong phòng tự đặt tên «Nhóm tài liệu mới», không popup (TLCN_77–78); ở màn chờ hiện popup nhập tên (TLCNc_76) — chủ ý hay lệch?
- **Ảnh hưởng:** 1 TC wave 4
- **Cần ai:** BA

### Q-HKG-160 · Thu hồi tài liệu cá nhân Đã duyệt
- **Điền vào:** wave 4: HKG_GCN_50, HKG_GCN_51, HKG_GCN_52, HKG_GCN_56
- **Phát sinh:** blueprint wave 4 §10 (`testcases/imeeting/blueprint_wave4_TaiLieu_20261007.md`) · QA duyệt 2026-10-08
- **Vấn đề:** Thu hồi tài liệu cá nhân Đã duyệt: ai đồng ý thu hồi (chủ trì hay thư ký), ở màn nào (TLCN_117–118, Tài liệu cá nhân R154–R155)? Màn chờ có bước này không (TLCNc_139–142 không nhắc)? Tài liệu Bị từ chối gửi lại thẳng được không?
- **Ảnh hưởng:** 4 TC wave 4
- **Cần ai:** BA

### Q-HKG-161 · Xóa tài liệu cá nhân đang Chờ duyệt / Đã duyệt
- **Điền vào:** wave 4: HKG_GCN_59, HKG_GCN_60
- **Phát sinh:** blueprint wave 4 §10 (`testcases/imeeting/blueprint_wave4_TaiLieu_20261007.md`) · QA duyệt 2026-10-08
- **Vấn đề:** Xóa tài liệu cá nhân đang Chờ duyệt / Đã duyệt: spec cho xóa và tài liệu vẫn còn ở phiên (TLCN_125–126); README §4.2 nói phải thu hồi trước. Bên nào đúng?
- **Ảnh hưởng:** 2 TC wave 4
- **Cần ai:** BA

### Q-HKG-162 · Chủ trì xóa tài liệu của thành viên khỏi phiên
- **Điền vào:** wave 4: HKG_TLP_35
- **Phát sinh:** blueprint wave 4 §10 (`testcases/imeeting/blueprint_wave4_TaiLieu_20261007.md`) · QA duyệt 2026-10-08
- **Vấn đề:** Chủ trì xóa tài liệu của thành viên khỏi phiên: Tài liệu cá nhân của thành viên hiển thị trạng thái gì («(Không có)» — TPTDt_136)? Thành viên có gửi lại được không?
- **Ảnh hưởng:** 1 TC wave 4
- **Cần ai:** BA

### Q-HKG-163 · Tài liệu và ghi chú của phiên Đã kết thúc
- **Điền vào:** wave 4: HKG_TLP_20, HKG_GCN_57
- **Phát sinh:** blueprint wave 4 §10 (`testcases/imeeting/blueprint_wave4_TaiLieu_20261007.md`) · QA duyệt 2026-10-08
- **Vấn đề:** Phiên Đã kết thúc: tài liệu phiên còn xem / tải được không, còn thêm / gửi duyệt được không, ghi chú còn sửa được không?
- **Ảnh hưởng:** 2 TC wave 4
- **Cần ai:** BA

### Q-HKG-164 · Thành viên ngoài danh sách chuẩn bị thêm tài liệu trong phòng
- **Điền vào:** wave 4: HKG_TLP_56
- **Phát sinh:** blueprint wave 4 §10 (`testcases/imeeting/blueprint_wave4_TaiLieu_20261007.md`) · QA duyệt 2026-10-08
- **Vấn đề:** Thành viên không thuộc «Cá nhân/đơn vị chuẩn bị» của chủ đề có được thêm tài liệu vào chủ đề đó trong phòng không? TPTDt_1 ↔ TLPH_4.
- **Ảnh hưởng:** 1 TC wave 4
- **Cần ai:** BA

### Q-HKG-165 · Lối vào Tài liệu cá nhân trong phòng
- **Điền vào:** wave 4: HKG_GCN_02
- **Phát sinh:** blueprint wave 4 §10 (`testcases/imeeting/blueprint_wave4_TaiLieu_20261007.md`) · QA duyệt 2026-10-08
- **Vấn đề:** Trong phòng họp iMeeting, Tài liệu cá nhân mở từ đâu? Observed 2026-10-06: thanh công cụ đáy không có icon Tài liệu cá nhân riêng (TLCN_2 có).
- **Ảnh hưởng:** 1 TC wave 4
- **Cần ai:** BA / PO
- **Tiến triển:** khảo sát UI 2026-10-08 — ở `chu_tri`, panel Tài liệu trong phòng có tab «Phiên họp / Cá nhân». Chưa xác nhận được ở `thanh_vien` (không vào phòng khi phiên Công bố, L-02 chặn Bắt đầu).

### Q-HKG-166 · Người tạo / quản trị / thư ký trong ô «Lọc theo thành phần chuẩn bị»
- **Điền vào:** wave 4: HKG_QTP_25 (kỳ vọng bước «danh sách»)
- **Phát sinh:** Jordan W4 #55 — QTPH R39–40 ghi danh sách gồm «người chuẩn bị + người đã thêm tài liệu (chủ trì, thư ký, người quản trị, người tạo)»
- **Vấn đề:** Danh sách ô «Lọc theo thành phần chuẩn bị» ở panel Quản trị có gồm người tạo phiên / người quản trị (`admin_A`) / thư ký khi họ **chưa thêm tài liệu nào** không?
- **Ảnh hưởng:** 1 TC wave 4 — mục khác chép nguyên văn, chưa chấm
- **Cần ai:** BA

### Q-HKG-167 · Bộ quyền phiếu và tài khoản chia quyền lẻ
- **Điền vào:** wave 5: HKG_MP_04, HKG_MP_05, HKG_MP_06, HKG_PLQ_01, HKG_PLQ_02, HKG_PLQ_04, HKG_PLQ_05, HKG_PLQ_06, HKG_PLQ_07, HKG_PLP_33 · wave 6: HKG_GME_05, HKG_SDC_09, HKG_SDC_10, HKG_TVT_05 · wave 7: HKG_PQ_06, HKG_PQ_07, HKG_PQ_08, HKG_PQ_09
- **Phát sinh:** blueprint wave 5 §10 (`testcases/imeeting/blueprint_wave5_Phieu_20261008.md`) · QA duyệt 2026-10-08
- **Vấn đề:** Spec tách Quản lý mẫu phiếu / Tạo / Sửa / Xóa mẫu, Quản lý phiếu / Xem tất cả / Điều hành tất cả / Tạo / Sửa / Xóa / Sao chép phiếu (#4048). Các quyền này gán cho vai trò nào (Quản trị, Lãnh đạo, Cán bộ)? Lãnh đạo xem `/admin/surveys` chỉ đọc theo quyền gì? Không có màn phân quyền (Q-HKG-45) thì dựng tài khoản chia quyền lẻ thế nào?
- **Ảnh hưởng:** 10 TC wave 5 — thiếu tài khoản chia quyền → Blocked
- **Cần ai:** BA / Dev
- **Cập nhật (KS 2026-10-09):** Quyền vào route đã quan sát: Mẫu phiếu chặn với mọi alias ngoài admin_A; Phiếu lấy ý kiến mở với admin_A, quan_ly, chu_tri, chặn với thu_ky, thanh_vien, ho_tro, nguoi_duyet_tl, nguoi_uy_quyen. Còn mở: nút Thêm / Xóa và phân quyền này có đúng nghiệp vụ không.

### Q-HKG-168 · Tiêu đề mẫu phiếu / phiếu vượt 256 ký tự
- **Điền vào:** wave 5: HKG_MP_27, HKG_MP_28, HKG_PLQ_44, HKG_PLQ_122
- **Phát sinh:** blueprint wave 5 §10 · QA duyệt 2026-10-08
- **Vấn đề:** MPLYK_16 «cắt từ khoảng trắng gần ký tự 256 nhất» ≠ MPLYK_37/58 «bỏ các ký tự sau 256». UI đang chặn gõ ở 256 (maxlength). Dán chuỗi dài thì kỳ vọng là gì?
- **Ảnh hưởng:** 4 TC wave 5 — chép độ dài đo được, chưa chấm cách cắt
- **Cần ai:** BA

### Q-HKG-169 · So trùng tiêu đề mẫu phiếu / phiếu
- **Điền vào:** wave 5: HKG_MP_24, HKG_MP_59, HKG_PLQ_45
- **Phát sinh:** blueprint wave 5 §10 · QA duyệt 2026-10-08
- **Vấn đề:** Trùng tiêu đề mẫu phiếu có so không phân biệt HOA/thường, sau khi cắt khoảng trắng, có dấu/không dấu? Phiếu (không phải mẫu) có kiểm trùng tiêu đề không?
- **Ảnh hưởng:** 3 TC wave 5
- **Cần ai:** BA

### Q-HKG-170 · Giới hạn nội dung phiếu (vấn đề, phương án, độ dài)
- **Điền vào:** wave 5: HKG_MP_30, HKG_MP_37, HKG_MP_39, HKG_MP_40, HKG_MP_46, HKG_PLB_28, HKG_PLB_29
- **Phát sinh:** blueprint wave 5 §10 · QA duyệt 2026-10-08
- **Vấn đề:** Số vấn đề tối đa; số phương án tối thiểu / tối đa của Chọn 1 và Chọn nhiều; độ dài Mô tả, Nội dung biểu quyết, phương án; hai phương án trùng chữ; khi biểu quyết — Chọn nhiều không chọn gì, bỏ trống một vấn đề thì có gửi được không?
- **Ảnh hưởng:** 7 TC wave 5 — ghi số đo được (thêm được / bị chặn ở thứ n), không chấm ngưỡng
- **Cần ai:** BA

### Q-HKG-171 · Xóa vấn đề cuối cùng của mẫu / phiếu
- **Điền vào:** wave 5: HKG_MP_44
- **Phát sinh:** blueprint wave 5 §10 · QA duyệt 2026-10-08
- **Vấn đề:** Nút xóa vấn đề cuối có bị ẩn không; nếu xóa được thì Lưu báo gì?
- **Ảnh hưởng:** 1 TC wave 5
- **Cần ai:** BA

### Q-HKG-172 · Phiếu tạo từ mẫu: bản sao hay liên kết
- **Điền vào:** wave 5: HKG_MP_62, HKG_MP_76
- **Phát sinh:** blueprint wave 5 §10 · QA duyệt 2026-10-08
- **Vấn đề:** Sửa / xóa mẫu có ảnh hưởng phiếu đã tạo không? Xóa mẫu đang được dùng có bị chặn không?
- **Ảnh hưởng:** 2 TC wave 5
- **Cần ai:** Dev

### Q-HKG-173 · Chữ đúng các thông báo phiếu / mẫu phiếu
- **Điền vào:** wave 5: HKG_MP_12, HKG_MP_55, HKG_MP_57, HKG_MP_60, HKG_MP_62, HKG_MP_67, HKG_MP_70, HKG_MP_80, HKG_MP_87, HKG_PLQ_21, HKG_PLQ_111, HKG_PLB_58
- **Phát sinh:** blueprint wave 5 §10 · QA duyệt 2026-10-08 · mở rộng theo Jordan W5 (lỗi bắt buộc, toast Công bố đúng chính tả nhưng khác câu)
- **Vấn đề:** Xóa mẫu («Xóa thành công» hay «Đã xóa thành công»), cập nhật mẫu, trạng thái danh sách trống, xóa phiếu đang biểu quyết (UI ≠ QLPLYK_228), tiêu đề popconfirm, chữ lỗi bắt buộc. Chấm theo chữ nào? Chính tả vẫn chấm theo D-29 ở case gốc.
- **Ảnh hưởng:** 12 TC wave 5 — chép nguyên văn, chưa chấm câu chữ
- **Cần ai:** BA

### Q-HKG-175 · Thời gian biểu quyết (giờ, phút)
- **Điền vào:** wave 5: HKG_PLQ_50, HKG_PLQ_51, HKG_PLQ_52, HKG_PLQ_53, HKG_PLQ_54, HKG_PLB_53
- **Phát sinh:** blueprint wave 5 §10 · QA duyệt 2026-10-08 (giữ ⚠0 cho PLQ_51–54)
- **Vấn đề:** UI báo «1–99999» — đơn vị là giờ hay phút, có là giới hạn chính thức không? Phút > 59 chặn hay quy đổi? Không chọn radio nào thì phiếu chạy không giới hạn hay bị chặn? Thời lượng ngắn nhất cho phép là bao nhiêu (PLB_53 dùng 0 giờ 1 phút, UI chặn → Blocked)?
- **Ảnh hưởng:** 6 TC wave 5
- **Cần ai:** BA / Dev

### Q-HKG-176 · Thời điểm kết thúc biểu quyết
- **Điền vào:** wave 5: HKG_PLQ_59, HKG_PLQ_61, HKG_PLB_08
- **Phát sinh:** blueprint wave 5 §10 · QA duyệt 2026-10-08
- **Vấn đề:** Định dạng chuẩn («DD/MM/YYYY HH:mm» trên UI ≠ «giờ:phút ngày-tháng-năm» trong spec); biên sát giờ hiện tại; Thời gian biểu quyết tính từ lúc Chạy hay lúc Hoàn thành; thời điểm đã qua khi bấm Chạy thì sao?
- **Ảnh hưởng:** 3 TC wave 5
- **Cần ai:** BA

### Q-HKG-177 · Tệp đính kèm phiếu
- **Điền vào:** wave 5: HKG_PLQ_76, HKG_PLQ_77, HKG_PLQ_78
- **Phát sinh:** blueprint wave 5 §10 · QA duyệt 2026-10-08
- **Vấn đề:** Danh sách định dạng (QLPLYK_77 ≠ PBQCHPH_42; popup hiện cho cả video), dung lượng 50MB tính 1024² hay 10⁶ (Q-HKG-26), chữ thông báo; có dùng chung popup với tài liệu phiên không?
- **Ảnh hưởng:** 3 TC wave 5
- **Cần ai:** BA / Dev

### Q-HKG-178 · Thành phần phiếu và đồng bộ từ phiên
- **Điền vào:** wave 5: HKG_PLQ_71, HKG_PLQ_72, HKG_PLQ_90, HKG_PLP_18, HKG_PLP_19, HKG_PLP_20, HKG_PLP_22, HKG_PLP_47
- **Phát sinh:** blueprint wave 5 §10 · QA duyệt 2026-10-08 · PLP_47 thêm theo Jordan W5 #77
- **Vấn đề:** Build có «Người điều hành», spec QLPLYK_74 có «Người theo dõi» — là một? Đồng bộ từ phiên đưa vai trò nào vào đâu (Hỗ trợ, khách mời, đơn vị)? Người hỗ trợ có tính vào mẫu số kết quả không? Tự cập nhật khi thành phần phiên đổi? Một người hai vai? Lưu nháp khi thiếu thành phần?
- **Ảnh hưởng:** 8 TC wave 5
- **Cần ai:** BA

### Q-HKG-179 · Sửa phiếu Đang biểu quyết
- **Điền vào:** wave 5: HKG_PLQ_101, HKG_PLQ_102, HKG_PLQ_103
- **Phát sinh:** blueprint wave 5 §10 · QA duyệt 2026-10-08
- **Vấn đề:** Những trường nào được sửa (thành phần, thời gian, nội dung)? Bỏ người đã gửi thì phiếu của họ tính sao? Rút thời gian xuống dưới thời gian đã chạy thì sao?
- **Ảnh hưởng:** 3 TC wave 5
- **Cần ai:** BA

### Q-HKG-180 · Nút trên dòng phiếu theo vai trò × trạng thái
- **Điền vào:** wave 5: HKG_PLQ_02, HKG_PLQ_11, HKG_PLQ_17
- **Phát sinh:** blueprint wave 5 §10 · QA duyệt 2026-10-08
- **Vấn đề:** Người điều hành (không phải người tạo) ở `/admin/surveys` chỉ thấy Xem (Observed) — spec QLPLYK_6 cho Chạy / Sao chép; Bản nháp hiện nút gì; ai được Xóa phiếu Đã công bố?
- **Ảnh hưởng:** 3 TC wave 5
- **Cần ai:** BA

### Q-HKG-181 · Biểu quyết theo đơn vị / nhóm
- **Điền vào:** wave 5: HKG_PLQ_68, HKG_PLQ_69, HKG_PLB_68, HKG_PLB_69, HKG_PLB_70, HKG_PLB_71
- **Phát sinh:** blueprint wave 5 §10 · QA duyệt 2026-10-08
- **Vấn đề:** Chọn đơn vị thì trưởng hay đại diện đơn vị biểu quyết; trên iMeeting ai là trưởng đơn vị; có Nhóm không; tài khoản test nào dùng được? Cần một đơn vị riêng tên `QA-AUTOTEST …` (Jordan W5 #61) để đổi trưởng mà không đụng đơn vị thật.
- **Ảnh hưởng:** 6 TC wave 5 — chưa có đơn vị / trưởng → Blocked
- **Cần ai:** BA / Dev

### Q-HKG-182 · Phiếu trong phiên × trạng thái phiên
- **Điền vào:** wave 5: HKG_PLP_27, HKG_PLP_28, HKG_PLP_31, HKG_PLP_36, HKG_PLP_37, HKG_PLP_38, HKG_PLP_40, HKG_PLP_41, HKG_PLP_42, HKG_PLP_43, HKG_PLP_46, HKG_PLP_47, HKG_PLP_48, HKG_PLP_49, HKG_PLP_50, HKG_PLP_52, HKG_PLP_53, HKG_PLP_54, HKG_PLP_56, HKG_PLP_57, HKG_PLP_58, HKG_PLP_59, HKG_PLP_60, HKG_PLP_61, HKG_PLP_62, HKG_PLP_63, HKG_PLP_64, HKG_PLP_65
- **Phát sinh:** blueprint wave 5 §10 · QA duyệt 2026-10-08 · mở rộng theo Jordan W5 #76 (mọi case dựng bằng chạy phiếu khi phiên còn Công bố)
- **Vấn đề:** Chạy phiếu khi phiên mới Công bố / nội dung chưa bắt đầu có được không (Observed: được)? Hủy / xóa / kết thúc phiên khi phiếu đang chạy thì phiếu ra sao? Phiếu còn gắn phiên hay về «Độc lập»?
- **Ảnh hưởng:** 28 TC wave 5 — 5 TC ghi nhận (PLP_37, 43, 56, 57, 58); 23 TC còn lại dựng bằng chạy phiếu lúc phiên Công bố, build chặn → Blocked
- **Cần ai:** BA

### Q-HKG-183 · Ngăn kéo «Chọn từ danh sách phiếu»
- **Điền vào:** wave 5: HKG_PLP_07, HKG_PLP_10
- **Phát sinh:** blueprint wave 5 §10 · QA duyệt 2026-10-08
- **Vấn đề:** Ngăn kéo liệt kê phiếu nào (Bản nháp, Hoạt động, phiếu của người khác, phiếu đã gắn phiên khác)? Chọn nhiều phiếu một lần được không?
- **Ảnh hưởng:** 2 TC wave 5
- **Cần ai:** BA

### Q-HKG-184 · Chặn khi chưa xác nhận tham gia (D-04): ẩn nút hay cảnh báo
- **Điền vào:** wave 5: HKG_PLP_35, HKG_PLP_46, HKG_PLP_48, HKG_PLP_50, HKG_PLP_53
- **Phát sinh:** blueprint wave 5 §10 · QA duyệt 2026-10-08 (§13 câu 4: ghi nhận, chờ câu này)
- **Vấn đề:** Build ẩn hẳn nút, spec (QLPLYK_240, PLYKCT_57) hiện nút rồi cảnh báo — chấm theo bên nào? Phiếu của phiên ở «Phiếu của tôi» có cùng luật chặn không? Người nhận ủy quyền biểu quyết thì phiếu ghi cho ai?
- **Ảnh hưởng:** 5 TC wave 5 — vế «không gửi được» vẫn chấm theo D-04 mục 3; chỉ cách chặn là ghi nhận
- **Cần ai:** BA

### Q-HKG-185 · Chạy / Kết thúc / Công bố không hỏi xác nhận, không hoàn tác
- **Điền vào:** wave 5: HKG_PLB_50, HKG_PLB_56, HKG_PLB_63
- **Phát sinh:** blueprint wave 5 §10 · QA duyệt 2026-10-08
- **Vấn đề:** Có cần hộp xác nhận không? Phiếu Kết thúc có mở lại được không?
- **Ảnh hưởng:** 3 TC wave 5
- **Cần ai:** BA / PO

### Q-HKG-186 · Cách tính % kết quả và quyền xem chi tiết khi công tắc Tắt
- **Điền vào:** wave 5: HKG_PLB_41, HKG_PLB_66
- **Phát sinh:** blueprint wave 5 §10 · QA duyệt 2026-10-08
- **Vấn đề:** % tính trên tổng thành phần hay trên số đã biểu quyết, làm tròn mấy chữ số? «Cho phép xem kết quả chi tiết» Tắt thì người tạo / người có quyền điều hành tất cả còn thấy chi tiết không (QLPLYK_108 ≠ PBQCHPH_16)?
- **Ảnh hưởng:** 2 TC wave 5
- **Cần ai:** BA

### Q-HKG-187 · Báo vắng sau khi đã gửi phiếu
- **Điền vào:** wave 5: HKG_PLP_65
- **Phát sinh:** Jordan W5 #96 · QA chọn thêm case 2026-10-08
- **Vấn đề:** Người dự đã xác nhận tham gia và đã gửi phiếu của phiên, sau đó Báo vắng: hệ thống có cho Báo vắng không? Phiếu đã gửi còn được tính vào kết quả không (Đã biểu quyết, số Đồng ý)?
- **Ảnh hưởng:** 1 TC wave 5 — ghi nhận, chưa chấm
- **Cần ai:** BA

### Q-HKG-188 · Trình soạn giấy mời hiện nhãn tiếng Anh (Open, Undo, Redo, Image, Table, Link, Bookmark, T
- **Điền vào:** Cột Kỳ vọng HKG_GME_15, HKG_GME_22; README §giấy mời · wave 6: HKG_GME_15, HKG_GME_22
- **Phát sinh:** blueprint wave 6 (sheet gme) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** Trình soạn giấy mời hiện nhãn tiếng Anh (Open, Undo, Redo, Image, Table, Link, Bookmark, Table of Contents, Find) và «Xuất» / «Xuất PDF», trong khi BMTPH_39 dùng nhãn tiếng Việt (Mở, Hoàn tác, Làm lại, Hình ảnh, Bảng, Liên kết, Đánh dấu trang, Mục lục, Tìm kiếm, Tải xuống, Tải xuống PDF). Phải Việt hóa theo BMTPH_39, hay chấp nhận nhãn thư viện và sửa spec?
- **Ảnh hưởng:** 2 TC wave 6 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** PO / BA

### Q-HKG-189 · Danh sách đuôi được phép của giấy mời
- **Điền vào:** Cột Kỳ vọng HKG_GME_54, HKG_GME_57 · wave 6: HKG_GME_54, HKG_GME_57
- **Phát sinh:** blueprint wave 6 (sheet gme) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** Danh sách đuôi được phép của giấy mời: spec BMTPH_78–79 liệt kê 9 đuôi (doc, docx, xlsx, pdf, pptx, txt, png, jpg, jpeg — không có ppt), UI modal «Thêm giấy mời» liệt kê thêm ppt. Phương án 1: ppt được phép (sửa spec). Phương án 2: ppt không được phép (sửa UI). Kèm: .xls có cần cho phép không?
- **Ảnh hưởng:** 2 TC wave 6 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** BA

### Q-HKG-191 · Tên giấy mời (popup «Thông tin giấy mời» và «Sửa tên giấy mời»)
- **Điền vào:** Cột Kỳ vọng HKG_GME_37, HKG_GME_38, HKG_GME_39 · wave 6: HKG_GME_37, HKG_GME_38, HKG_GME_39
- **Phát sinh:** blueprint wave 6 (sheet gme) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** Tên giấy mời (popup «Thông tin giấy mời» và «Sửa tên giấy mời»): độ dài tối đa bao nhiêu ký tự? Có cắt khoảng trắng đầu / cuối không? Trùng tên giấy mời trong cùng phiên thì chặn, cho trùng, hay tự đổi tên?
- **Ảnh hưởng:** 3 TC wave 6 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** BA / Dev

### Q-HKG-192 · Sửa nội dung giấy mời («Lưu» ở trình soạn) hoặc sửa tên giấy mời rồi «Đóng» form phiên khô
- **Điền vào:** Cột Kỳ vọng HKG_GME_45, HKG_GME_49 · wave 6: HKG_GME_45, HKG_GME_49
- **Phát sinh:** blueprint wave 6 (sheet gme) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** Sửa nội dung giấy mời («Lưu» ở trình soạn) hoặc sửa tên giấy mời rồi «Đóng» form phiên không Lưu: thay đổi có hiệu lực ngay (đã ghi xuống server) hay chỉ có hiệu lực khi Lưu phiên? Phương án 1: chỉ khi Lưu phiên (giống thêm / xóa giấy mời — BMTPH_55–56, BMTPH_34–37). Phương án 2: có hiệu lực ngay.
- **Ảnh hưởng:** 2 TC wave 6 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** BA

### Q-HKG-193 · BMTPH_97–99 (lưu comment / chỉnh sửa ở chế độ xem toàn màn hình) đang ghi [Pending]
- **Điền vào:** Cột Kỳ vọng HKG_GME_82 · wave 6: HKG_GME_82
- **Phát sinh:** blueprint wave 6 (sheet gme) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** BMTPH_97–99 (lưu comment / chỉnh sửa ở chế độ xem toàn màn hình) đang ghi [Pending]: có thuộc phạm vi đợt test này không? Nếu có, comment / chỉnh sửa lưu vào bản giấy mời của phiên hay chỉ tạm thời?
- **Ảnh hưởng:** 1 TC wave 6 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** PO / BA

### Q-HKG-194 · BMTPH_105 (#4310) yêu cầu mở / xem tệp 45–50MB không giật lag nhưng không ghi ngưỡng. Ngưỡ
- **Điền vào:** Cột Kỳ vọng HKG_GME_83 · wave 6: HKG_GME_83
- **Phát sinh:** blueprint wave 6 (sheet gme) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** BMTPH_105 (#4310) yêu cầu mở / xem tệp 45–50MB không giật lag nhưng không ghi ngưỡng. Ngưỡng thời gian hiện trang đầu cho tệp 45–50MB (và điều kiện mạng đo) là bao nhiêu giây?
- **Ảnh hưởng:** 1 TC wave 6 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** PO

### Q-HKG-195 · CHGES_3–4 ghi thứ tự Tab trong khối email «phải qua trái, dưới lên trên» — ngược thói quen
- **Điền vào:** Cột Kỳ vọng HKG_GME_100 · wave 6: HKG_GME_100
- **Phát sinh:** blueprint wave 6 (sheet gme) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** CHGES_3–4 ghi thứ tự Tab trong khối email «phải qua trái, dưới lên trên» — ngược thói quen thông thường. Phương án 1: đúng như spec. Phương án 2: trái qua phải, trên xuống dưới (Tiêu đề email → Chọn mẫu email → nội dung).
- **Ảnh hưởng:** 1 TC wave 6 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** BA

### Q-HKG-196 · Tiêu đề email
- **Điền vào:** Cột Kỳ vọng HKG_GME_103, HKG_GME_104, HKG_GME_108, HKG_GME_111 · wave 6: HKG_GME_103, HKG_GME_104, HKG_GME_108, HKG_GME_111, HKG_GME_143
- **Phát sinh:** blueprint wave 6 (sheet gme) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** Tiêu đề email: CHGES_20 ghi «không giới hạn» — giới hạn thật ở server là bao nhiêu ký tự? CHGES_22 đưa nhiều phương án về khoảng trắng đầu / cuối (cắt hay giữ) và CHGES_21 nhiều phương án về thẻ HTML (giữ nguyên văn / lọc / chặn) — chốt phương án nào? Nội dung email có bắt buộc khi bật «Gửi Email» không?
- **Ảnh hưởng:** 5 TC wave 6 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** BA / Dev

### Q-HKG-197 · Trình soạn nội dung email
- **Điền vào:** Cột Kỳ vọng HKG_GME_137, HKG_GME_138, HKG_GME_141 · wave 6: HKG_GME_137, HKG_GME_138, HKG_GME_141
- **Phát sinh:** blueprint wave 6 (sheet gme) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** Trình soạn nội dung email: CHGES_50 ghi mặc định cỡ 13, CHGES_131–132 ghi xóa định dạng về cỡ 12 — cỡ nào đúng? Giới hạn độ dài nội dung email là bao nhiêu? Dán từ Word phải giữ định dạng nào (đậm, bảng, ảnh)?
- **Ảnh hưởng:** 3 TC wave 6 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** BA

### Q-HKG-198 · Tài liệu nêu «Cấu hình gửi Email/SMS» nhưng form phiên chỉ có công tắc «Gửi Email». Phương
- **Điền vào:** Cột Kỳ vọng HKG_GME_151; README §Ngoài phạm vi · wave 6: HKG_GME_151
- **Phát sinh:** blueprint wave 6 (sheet gme) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** Tài liệu nêu «Cấu hình gửi Email/SMS» nhưng form phiên chỉ có công tắc «Gửi Email». Phương án 1: SMS đã bỏ khỏi phạm vi (sửa tài liệu). Phương án 2: SMS chưa làm, sẽ có ở bản sau (giữ case chờ).
- **Ảnh hưởng:** 1 TC wave 6 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** PO

### Q-HKG-199 · Nút «Quản lý phòng họp» trong popup «Chọn sơ đồ phòng họp» mở form «Thêm mới phòng họp» tr
- **Điền vào:** cột Kỳ vọng HKG_SDC_26, HKG_SDC_27 · wave 6: HKG_SDC_26, HKG_SDC_27
- **Phát sinh:** blueprint wave 6 (sheet sdc) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** Nút «Quản lý phòng họp» trong popup «Chọn sơ đồ phòng họp» mở form «Thêm mới phòng họp» trống (Observed KS 2026-10-08), trong khi spec SĐCN-CH_23 / SĐCN-TD_19 ghi mở popup chỉnh sửa phòng của phiên. Hành vi đúng là (a) sửa phòng đang gán cho phiên, có sẵn dữ liệu, thêm ảnh xong quay về chọn được ngay, hay (b) thêm phòng mới? Nếu là (b): phòng mới có tự gán cho phiên không, và ảnh của nó có hiện trong popup chọn sơ đồ của phiên không?
- **Ảnh hưởng:** 2 TC wave 6 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** BA / Dev

### Q-HKG-200 · Phạm vi ô «Tìm kiếm theo tên» của hai danh sách trong popup sơ đồ
- **Điền vào:** cột Kỳ vọng HKG_SDC_42, HKG_SDC_53, HKG_SDC_70 · wave 6: HKG_SDC_42, HKG_SDC_53, HKG_SDC_70
- **Phát sinh:** blueprint wave 6 (sheet sdc) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** Phạm vi ô «Tìm kiếm theo tên» của hai danh sách trong popup sơ đồ: SĐCN-CH_82 / SĐCN-CH_98 ghi không tìm theo đơn vị, SĐT, email, vai trò; SĐCN-TD_85 / SĐCN-TD_98 ghi có tìm theo đơn vị. Bên nào đúng? Đơn vị tham gia hiện trong sơ đồ là (a) một dòng / một avatar đơn vị hay (b) từng cá nhân của đơn vị?
- **Ảnh hưởng:** 3 TC wave 6 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** BA

### Q-HKG-201 · Khi phòng chưa có ảnh sơ đồ, hoặc có ảnh nhưng chưa bấm chọn
- **Điền vào:** cột Kỳ vọng HKG_SDC_24, HKG_SDC_25, HKG_SDC_48, HKG_SDC_83 · wave 6: HKG_SDC_24, HKG_SDC_25, HKG_SDC_48, HKG_SDC_83
- **Phát sinh:** blueprint wave 6 (sheet sdc) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** Khi phòng chưa có ảnh sơ đồ, hoặc có ảnh nhưng chưa bấm chọn: bấm «Xác nhận» ở popup «Chọn sơ đồ phòng họp», bấm «Thêm vào sơ đồ phòng họp», và bấm «Lưu» popup «Sắp xếp chỗ ngồi» thì hệ thống (a) chặn và báo (thông báo gì) hay (b) cho qua và lưu danh sách không có ảnh? SĐCN-CH_105 (Lưu khi chưa xếp ai) và SĐCN-CH_107 (phòng chưa có sơ đồ) chưa nói rõ.
- **Ảnh hưởng:** 4 TC wave 6 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** BA / Dev

### Q-HKG-202 · Sau khi đã lưu sơ đồ
- **Điền vào:** cột Kỳ vọng HKG_SDC_97, HKG_SDC_120, HKG_SDC_121 · wave 6: HKG_SDC_97, HKG_SDC_120, HKG_SDC_121
- **Phát sinh:** blueprint wave 6 (sheet sdc) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** Sau khi đã lưu sơ đồ: (1) gỡ một thành phần đã xếp khỏi phiên, (2) đổi Địa điểm phiên sang phòng khác, (3) xóa ảnh sơ đồ khỏi phòng đang được phiên dùng — sơ đồ của phiên (a) tự bỏ người / ảnh tương ứng, (b) giữ nguyên dữ liệu cũ, hay (c) chặn thao tác hoặc cảnh báo? Spec không ghi.
- **Ảnh hưởng:** 3 TC wave 6 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** BA / Dev

### Q-HKG-203 · Thành phần đã ủy quyền hiển thị thế nào trong sơ đồ
- **Điền vào:** cột Kỳ vọng HKG_SDC_62 · wave 6: HKG_SDC_62
- **Phát sinh:** blueprint wave 6 (sheet sdc) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** Thành phần đã ủy quyền hiển thị thế nào trong sơ đồ? Spec SĐCN-TD_97 / SĐCN-TD_100 bị cắt ở «Nếu ủy quyền thì sẽ hiện…». Hiện (a) người ủy quyền, (b) người được ủy quyền, hay (c) cả hai kèm nhãn ủy quyền?
- **Ảnh hưởng:** 1 TC wave 6 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** BA

### Q-HKG-204 · «Đồng bộ từ phiên họp» ở sơ đồ của nội dung (SĐCN-CH_9) là (a) chép một lần tại thời điểm 
- **Điền vào:** cột Kỳ vọng HKG_SDC_99 · wave 6: HKG_SDC_99
- **Phát sinh:** blueprint wave 6 (sheet sdc) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** «Đồng bộ từ phiên họp» ở sơ đồ của nội dung (SĐCN-CH_9) là (a) chép một lần tại thời điểm bấm, hay (b) liên kết — sửa sơ đồ phiên thì sơ đồ nội dung đổi theo?
- **Ảnh hưởng:** 1 TC wave 6 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** BA / Dev

### Q-HKG-205 · Sơ đồ có hỗ trợ kéo-thả không (kéo người từ danh sách lên ảnh, kéo avatar đổi vị trí — KẾ-
- **Điền vào:** cột Kỳ vọng HKG_SDC_16, HKG_SDC_47, HKG_SDC_90 · wave 6: HKG_SDC_16, HKG_SDC_47, HKG_SDC_90
- **Phát sinh:** blueprint wave 6 (sheet sdc) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** Sơ đồ có hỗ trợ kéo-thả không (kéo người từ danh sách lên ảnh, kéo avatar đổi vị trí — KẾ-HOẠCH sheet 11 ghi «kéo-thả gán ghế»)? Khi «Thêm vào sơ đồ phòng họp» bằng nút thì avatar đặt ở đâu? «2 chế độ thay đổi bố cục» ở SĐCN-CH_11 mục 3 là gì, nhãn trên UI là gì?
- **Ảnh hưởng:** 3 TC wave 6 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** BA / Dev

### Q-HKG-206 · Kết luận theo trạng thái phiên
- **Điền vào:** Cột Kỳ vọng HKG_KL_11, HKG_KL_89, HKG_KL_101; tiền quyết case gốc (mọi case dùng HKG_KL_11 làm bước tạo); README §3 dòng «Kết luận» · wave 6: HKG_KL_11, HKG_KL_89, HKG_KL_101
- **Phát sinh:** blueprint wave 6 (sheet kl) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** Kết luận theo trạng thái phiên: (a) Chủ trì / Thư ký có được tạo, sửa, xóa kết luận và văn bản kết luận khi phiên còn «Công bố» (chưa bắt đầu) không? Khảo sát 2026-10-08 vào được tab «Kết luận» khi phiên còn Công bố, có ô «Nhập kết luận...» nhưng chưa thử lưu. (b) Sau khi phiên kết thúc: còn thêm / sửa / xóa kết luận không; người tham gia còn xem kết luận ở đâu? (c) Phiên bị «Hủy phiên họp» khi Chủ trì đang mở tab «Kết luận»: còn tạo / sửa kết luận được không, hay phải chặn và báo phiên đã hủy? Phương án 1: chỉ thao tác khi phiên «Đang diễn ra», kết thúc thì khóa (chỉ xem). Phương án 2: thao tác từ lúc Công bố đến khi kết thúc, sau kết thúc vẫn cho Chủ trì / Thư ký sửa.
- **Ảnh hưởng:** 3 TC wave 6 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** BA / PO

### Q-HKG-207 · Biểu mẫu văn bản kết luận
- **Điền vào:** Cột Kỳ vọng HKG_KL_09, HKG_KL_58; README §3 dòng «Kết luận» · wave 6: HKG_KL_09, HKG_KL_58
- **Phát sinh:** blueprint wave 6 (sheet kl) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** Biểu mẫu văn bản kết luận: mở tab «Kết luận» hiện toast «Không thể tải danh sách biểu mẫu» (khảo sát 2026-10-08). (a) Biểu mẫu văn bản kết luận lấy từ đâu — màn cấu hình biểu mẫu đã không còn trên menu (liên quan Q-HKG-45)? (b) Toast này là lỗi hệ thống hay do chưa có biểu mẫu nào — nếu chưa có thì nên hiện gì thay toast lỗi? (c) Không chọn biểu mẫu thì «Tạo văn bản kết luận» dùng mẫu nào? Phương án 1: có mẫu mặc định hệ thống, select chỉ là tùy chọn. Phương án 2: bắt buộc chọn biểu mẫu trước khi tạo văn bản.
- **Ảnh hưởng:** 2 TC wave 6 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** BA / Dev

### Q-HKG-208 · Quyền trên kết luận
- **Điền vào:** Cột Kỳ vọng HKG_KL_04, HKG_KL_31, HKG_KL_36; README §2 bảng vai trò · wave 6: HKG_KL_04, HKG_KL_31, HKG_KL_36
- **Phát sinh:** blueprint wave 6 (sheet kl) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** Quyền trên kết luận: (a) Người hỗ trợ có xem được kết luận không? Report KL_2 nói «Người tham dự (chủ trì, thư ký, người tham gia, người hỗ trợ)» xem được, nhưng ma trận «Thao tác cho màn hình tham gia» dòng 75 chỉ liệt kê Chủ trì, Thư kí, Cá nhân / Đơn vị / Nhóm tham gia, Khách mời. (b) Thư ký có được sửa / xóa kết luận do Chủ trì tạo không? Phương án 1: Chủ trì và Thư ký sửa / xóa mọi kết luận của phiên. Phương án 2: mỗi người chỉ sửa / xóa kết luận của chính mình.
- **Ảnh hưởng:** 3 TC wave 6 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** BA

### Q-HKG-209 · Định dạng mặc định của trình soạn văn bản kết luận
- **Điền vào:** Cột Kỳ vọng HKG_KL_73, HKG_KL_74, HKG_KL_83 · wave 6: HKG_KL_73, HKG_KL_74, HKG_KL_83
- **Phát sinh:** blueprint wave 6 (sheet kl) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** Định dạng mặc định của trình soạn văn bản kết luận: report ghi phông mặc định Times New Roman (KL_51), cỡ 13 (KL_54), nhưng «Xóa tất cả định dạng» lại đưa về cỡ 12 (KL_136); trình soạn giấy mời trên iMeeting quan sát được Calibri 11. Định dạng mặc định đúng của văn bản kết luận là gì, và «Xóa định dạng» đưa về đúng định dạng đó hay cỡ 12? Phương án 1: Times New Roman 13 cho cả hai (KL_136 là lỗi viết spec). Phương án 2: theo mặc định của thư viện soạn thảo (Calibri 11).
- **Ảnh hưởng:** 3 TC wave 6 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** BA

### Q-HKG-210 · Màn Thư viện tài liệu — «Đưa vào thư viện chung», «Duyệt», «Hủy duyệt»
- **Điền vào:** README §3 dòng «Thư viện tài liệu»; cột Kỳ vọng HKG_TVT_03, HKG_TVT_83–88, HKG_TVT_107 · wave 6: HKG_TVT_03, HKG_TVT_83, HKG_TVT_84, HKG_TVT_85, HKG_TVT_86, HKG_TVT_87, HKG_TVT_88, HKG_TVT_107, HKG_TVT_108
- **Phát sinh:** blueprint wave 6 (sheet tvt) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** Màn Thư viện tài liệu — «Đưa vào thư viện chung», «Duyệt», «Hủy duyệt»: (a) Đưa vào thư viện chung là sao chép (tệp gốc còn ở Thư viện cá nhân) hay di chuyển? (b) Có cần duyệt không; nếu có, ai được duyệt (vai trò / quyền nào)? Khảo sát thấy `thanh_vien` (Cán bộ) cũng có nút «Duyệt» · «Hủy duyệt» — phương án 1: đúng thiết kế (ai cũng duyệt được); phương án 2: lỗi phân quyền, chỉ vai trò quản lý thư viện mới thấy nút. (c) Tệp chờ duyệt ai thấy, hiển thị trạng thái thế nào? (d) «Duyệt» / «Hủy duyệt» áp dụng cho tệp ở đâu (chỉ ở Thư viện dùng chung?) và sau «Hủy duyệt» tệp về đâu (về cá nhân / ẩn khỏi dùng chung / xóa)?
- **Ảnh hưởng:** 9 TC wave 6 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** BA / PO

### Q-HKG-211 · Quyền trên «Thư viện dùng chung»
- **Điền vào:** README §3 dòng «Thư viện tài liệu»; cột Kỳ vọng HKG_TVT_07, HKG_TVT_84, HKG_TVT_89–91 · wave 6: HKG_TVT_07, HKG_TVT_84, HKG_TVT_89, HKG_TVT_90, HKG_TVT_91, HKG_TVT_111
- **Phát sinh:** blueprint wave 6 (sheet tvt) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** Quyền trên «Thư viện dùng chung»: ai xem được (mọi tài khoản / cùng đơn vị / theo quyền)? Ai được tạo thư mục, tải lên trực tiếp, đổi tên, xóa ở dùng chung? Một người có được đổi tên / xóa tệp người khác đưa vào không? Phương án 1: chỉ người đưa vào và quản trị. Phương án 2: mọi người có quyền Thư viện tài liệu.
- **Ảnh hưởng:** 6 TC wave 6 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** BA / PO

### Q-HKG-212 · Giới hạn tải lên ở màn Thư viện tài liệu (ngưỡng dung lượng một tệp đã hỏi ở Q-HKG-26)
- **Điền vào:** Cột Kỳ vọng HKG_TVT_42–51 · wave 6: HKG_TVT_46, HKG_TVT_47, HKG_TVT_48, HKG_TVT_49, HKG_TVT_51, HKG_TVT_66
- **Phát sinh:** blueprint wave 6 (sheet tvt) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** Giới hạn tải lên ở màn Thư viện tài liệu (ngưỡng dung lượng một tệp đã hỏi ở Q-HKG-26): (a) danh sách đuôi chính thức — ô chọn tệp nhận doc, docx, xls, xlsx, txt, ppt, pptx, pdf, jpg, png, jpeg, mp4, mp3, zip (rộng hơn tài liệu phiên / giấy mời); có đúng không? (b) Hệ thống kiểm theo nội dung tệp hay chỉ theo đuôi? Đuôi viết hoa (.PDF) có được nhận? (c) Tệp 0 byte chặn hay nhận? (d) Số tệp tối đa một lần chọn, tổng dung lượng / hạn mức mỗi người? (e) Một lần chọn lẫn tệp hợp lệ và không hợp lệ: nhận tệp hợp lệ và báo riêng tệp lỗi, hay từ chối cả lô?
- **Ảnh hưởng:** 6 TC wave 6 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** BA / Dev

### Q-HKG-213 · Tên thư mục / tệp trong thư viện
- **Điền vào:** Cột Kỳ vọng HKG_TVT_26–35, HKG_TVT_53–54, HKG_TVT_65–66 · wave 6: HKG_GME_88, HKG_TVT_26, HKG_TVT_27, HKG_TVT_29, HKG_TVT_30, HKG_TVT_33, HKG_TVT_34, HKG_TVT_35, HKG_TVT_53, HKG_TVT_54, HKG_TVT_65, HKG_TVT_66
- **Phát sinh:** blueprint wave 6 (sheet tvt) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** Tên thư mục / tệp trong thư viện: (a) độ dài tối đa bao nhiêu ký tự; (b) ký tự bị cấm (/ \ : * ? " < > | và tên «..»); (c) có cắt khoảng trắng đầu / cuối không, tên chỉ gồm khoảng trắng có chặn như tên trống không; (d) trùng tên cùng cấp khi tạo thư mục, tải lên, đổi tên — phương án: chặn / tự đổi tên thêm «(1)» / ghi đè / hỏi người dùng; trùng có phân biệt HOA-thường không; (e) đổi tên có được đổi hoặc bỏ đuôi tệp (vd .pdf → .exe) không?
- **Ảnh hưởng:** 12 TC wave 6 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** BA / Dev

### Q-HKG-214 · Xóa trong thư viện
- **Điền vào:** Cột Kỳ vọng HKG_TVT_69, HKG_TVT_73, HKG_TVT_96 · wave 6: HKG_TVT_69, HKG_TVT_73
- **Phát sinh:** blueprint wave 6 (sheet tvt) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** Xóa trong thư viện: (a) xóa thư mục còn tệp — chặn, cảnh báo rồi xóa cả nội dung, hay xóa luôn không hỏi? (b) Có thùng rác / khôi phục không, hay xóa vĩnh viễn? (c) Xóa tệp gốc đã chia sẻ hoặc đã đưa vào thư viện chung thì bản người nhận / bản ở dùng chung mất theo hay còn? (Tệp đã gắn vào phiên họp đã hỏi ở Q-HKG-145.)
- **Ảnh hưởng:** 2 TC wave 6 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** BA

### Q-HKG-215 · Tải xuống, xem và «Chi tiết»
- **Điền vào:** Cột Kỳ vọng HKG_TVT_19, HKG_TVT_58–61 · wave 6: HKG_TVT_19, HKG_TVT_58, HKG_TVT_59, HKG_TVT_60, HKG_TVT_61
- **Phát sinh:** blueprint wave 6 (sheet tvt) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** Tải xuống, xem và «Chi tiết»: (a) chọn nhiều tệp hoặc một thư mục rồi «Tải xuống» — tải một tệp nén (tên gì) hay từng tệp? (b) Nhấp đúp một tệp — xem trước, tải về hay không làm gì? (c) Popup «Chi tiết» hiển thị những trường nào; bấm «Chi tiết» khi không chọn dòng thì hiện gì? (d) Cột «Mô tả» được nhập ở đâu? (e) Khi chọn một thư mục, thanh công cụ có những nút nào?
- **Ảnh hưởng:** 5 TC wave 6 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** BA / Dev

### Q-HKG-216 · Thư mục gốc và điều hướng
- **Điền vào:** Cột Kỳ vọng HKG_TVT_10, HKG_TVT_14, HKG_TVT_39, HKG_TVT_68 · wave 6: HKG_TVT_10, HKG_TVT_14, HKG_TVT_39, HKG_TVT_68
- **Phát sinh:** blueprint wave 6 (sheet tvt) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** Thư mục gốc và điều hướng: (a) tải lên tại gốc «Thư viện văn bản» báo «Đã hủy tải lên tệp» — có phải chữ đúng không, hay nên báo như tạo thư mục («Không thể tạo thư mục mới tại đây…»)? (b) Hai thư mục «Thư viện cá nhân», «Thư viện dùng chung» có bị chặn đổi tên / xóa không? (c) Bấm mục ở cây trái có phải điều hướng vào thư mục không (khảo sát: không đổi đường dẫn, phải nhấp đúp ở lưới)? (d) F5 / Back trình duyệt có giữ thư mục đang đứng không?
- **Ảnh hưởng:** 4 TC wave 6 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** BA / Dev

### Q-HKG-217 · Ô «Tìm kiếm Thư viện văn bản»
- **Điền vào:** Cột Kỳ vọng HKG_TVT_76, HKG_TVT_80–81 · wave 6: HKG_TVT_76, HKG_TVT_79, HKG_TVT_80, HKG_TVT_81
- **Phát sinh:** blueprint wave 6 (sheet tvt) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** Ô «Tìm kiếm Thư viện văn bản»: (a) phạm vi — chỉ thư mục đang đứng, cả thư mục con, hay cả hai thư viện? (b) Tìm theo tên hay cả mô tả? (c) «*» và «?» là ký tự đại diện hay chữ thường? (d) Có cắt khoảng trắng từ khóa không? (e) Nhấp đúp dòng kết quả thì đi tới thư mục chứa hay mở tệp?
- **Ảnh hưởng:** 4 TC wave 6 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** BA / Dev

### Q-HKG-218 · «Chia sẻ tài liệu»
- **Điền vào:** Cột Kỳ vọng HKG_TVT_92–97 · wave 6: HKG_TVT_92, HKG_TVT_93, HKG_TVT_95, HKG_TVT_96, HKG_TVT_97
- **Phát sinh:** blueprint wave 6 (sheet tvt) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** «Chia sẻ tài liệu»: (a) chia sẻ được cho ai (người dùng / đơn vị / nhóm)? (b) Người nhận thấy tệp ở đâu (Thư viện cá nhân, mục riêng «Được chia sẻ»…)? (c) Người nhận có quyền gì (chỉ xem / tải; đổi tên; xóa)? (d) Có thu hồi chia sẻ không, ở đâu? (e) Có chia sẻ được thư mục không? (f) Bấm «Chia sẻ tài liệu» khi chưa chọn tệp hoặc chưa chọn người nhận thì báo gì?
- **Ảnh hưởng:** 5 TC wave 6 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** BA / PO

### Q-HKG-219 · Thư viện có hỗ trợ di chuyển / sao chép tệp giữa các thư mục (kéo thả, Cắt / Sao chép / Dá
- **Điền vào:** Cột Kỳ vọng HKG_TVT_16; README §3 dòng «Thư viện tài liệu» · wave 6: HKG_TVT_16
- **Phát sinh:** blueprint wave 6 (sheet tvt) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** Thư viện có hỗ trợ di chuyển / sao chép tệp giữa các thư mục (kéo thả, Cắt / Sao chép / Dán ở menu chuột phải) không? Phương án 1: có — cần quy tắc trùng tên ở thư mục đích. Phương án 2: không — ẩn mọi thao tác liên quan.
- **Ảnh hưởng:** 1 TC wave 6 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** PO / Dev

### Q-HKG-220 · Ngoài 5 trường BMTPH_53 liệt kê (Thời gian bắt đầu, Thời gian kết thúc, Chủ trì, Thư ký, T
- **Điền vào:** Cột Kỳ vọng HKG_GME_25, HKG_GME_27, HKG_GME_43 · wave 6: HKG_GME_25, HKG_GME_27, HKG_GME_43
- **Phát sinh:** blueprint wave 6 (sheet gme) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** Ngoài 5 trường BMTPH_53 liệt kê (Thời gian bắt đầu, Thời gian kết thúc, Chủ trì, Thư ký, Tất cả nội dung họp), tiêu đề / địa điểm / thành phần có được điền vào giấy mời khi «Cập nhật thông tin» không? Định dạng ngày giờ khi điền là gì?
- **Ảnh hưởng:** 3 TC wave 6 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** BA

### Q-HKG-221 · Một phòng họp được cấu hình bao nhiêu ảnh sơ đồ
- **Điền vào:** cột Kỳ vọng HKG_SDC_23, HKG_SDC_40, HKG_SDC_93, HKG_SDC_108 · wave 6: HKG_SDC_23, HKG_SDC_40
- **Phát sinh:** blueprint wave 6 (sheet sdc) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** Một phòng họp được cấu hình bao nhiêu ảnh sơ đồ? Report SĐCN mô tả popup «Chọn sơ đồ phòng họp» có nhiều ảnh để chọn một (SĐCN-TD_15) và vùng sơ đồ «không giới hạn số lượng» (SĐCN-TD_52), nhưng form phòng khảo sát 2026-10-08 chỉ thấy một vùng «Kéo ảnh vào đây hoặc bấm để chọn». (a) Nhiều ảnh: thêm ảnh thứ hai bằng cách nào, có giới hạn số ảnh không? (b) Một ảnh: chọn ảnh mới thì thay ảnh cũ hay báo lỗi?
- **Ảnh hưởng:** 2 TC wave 6 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** BA / Dev

### Q-HKG-222 · Nút «Quản lý phòng họp» trong popup «Chọn sơ đồ phòng họp» hiện theo quyền nào
- **Điền vào:** cột Kỳ vọng HKG_SDC_08, HKG_SDC_09, HKG_SDC_10 · wave 6: HKG_SDC_09, HKG_SDC_10
- **Phát sinh:** blueprint wave 6 (sheet sdc) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** Nút «Quản lý phòng họp» trong popup «Chọn sơ đồ phòng họp» hiện theo quyền nào: (a) quyền Phòng họp, (b) quản trị, hay (c) mọi người sắp xếp được sơ đồ? Chủ trì trong phòng có thấy nút này không (SĐCN-TD_17 / SĐCN-TD_18)? Đề nghị cấp một tài khoản chỉ có quyền Phòng họp để test lối vào sơ đồ của phiên (SĐCN-CH_4).
- **Ảnh hưởng:** 2 TC wave 6 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** BA (quy tắc) + quản trị tenant (cấp tài khoản)

### Q-HKG-223 · Bộ nhãn vai trò chuẩn cho toàn hệ là gì
- **Điền vào:** cột Kỳ vọng HKG_SDC_15, HKG_SDC_41, HKG_SDC_57, HKG_SDC_72 · wave 6: HKG_SDC_15
- **Phát sinh:** blueprint wave 6 (sheet sdc) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** Bộ nhãn vai trò chuẩn cho toàn hệ là gì? Popup sơ đồ hiện «Thư kí» (khảo sát 2026-10-08) và ma trận quyền của khách cũng viết «Thư kí», trong khi report SĐCN, form phiên và tên tài khoản dùng «Thư ký». (a) «Thư kí» ở ma trận quyền là chủ ý — nhãn chuẩn là «Thư kí», hay (b) lỗi gõ — nhãn chuẩn là «Thư ký»? Theo D-29 HKG_SDC_15 hiện chấm Failed với «Thư kí». Ngoài ra «Cá nhân tham gia» / «Người hỗ trợ» trên UI có phải tên chính thức thay «Người tham gia» / «Hỗ trợ» trong report không?
- **Ảnh hưởng:** 1 TC wave 6 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** BA phía khách

### Q-HKG-224 · Văn bản kết luận sau khi Lưu
- **Điền vào:** Cột Kỳ vọng HKG_KL_57 (nơi hiện văn bản — đang ghi nhận), HKG_KL_59, HKG_KL_60, HKG_KL_63, HKG_KL_68 · wave 6: HKG_KL_59, HKG_KL_60, HKG_KL_63, HKG_KL_68
- **Phát sinh:** blueprint wave 6 (sheet kl) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** Văn bản kết luận sau khi Lưu: (a) hiện ở đâu (tab «Kết luận», «Thư viện tài liệu», cả hai)? (b) Có bắt buộc đặt tên không; để trống thì chặn hay dùng tên mặc định? (c) «Tải xuống» ra định dạng gì (.docx / .sfdt / .pdf)? (d) Mục Biểu quyết hiển thị tên phiếu hay cả kết quả; khi nào lấy kết quả (phiếu chưa chạy / đã công bố)?
- **Ảnh hưởng:** 4 TC wave 6 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** BA / Dev

### Q-HKG-225 · Mẫu văn bản kết luận lấy những gì từ phiên
- **Điền vào:** Cột Kỳ vọng HKG_KL_56 bước 4, HKG_KL_103 · wave 6: HKG_KL_103
- **Phát sinh:** blueprint wave 6 (sheet kl) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** Mẫu văn bản kết luận lấy những gì từ phiên: nội dung phiên (ND1, ND2), danh sách kết luận đã tạo ở tab «Kết luận», hay cả hai? Kết luận tạo / sửa sau khi đã lưu văn bản có cập nhật vào văn bản không? (Report KL_40 chỉ liệt kê Tiêu đề, Thành phần tham dự, Nội dung, Biểu quyết.)
- **Ảnh hưởng:** 1 TC wave 6 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** BA

### Q-HKG-226 · Trong phiên Đang diễn ra, Cá nhân tham gia / Khách mời xem kết luận ở đâu
- **Điền vào:** Cột Kỳ vọng HKG_KL_03, HKG_KL_05, HKG_KL_35, HKG_KL_70, HKG_KL_88 · wave 6: —
- **Phát sinh:** blueprint wave 6 (sheet kl) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** Trong phiên Đang diễn ra, Cá nhân tham gia / Khách mời xem kết luận ở đâu: panel Điều hành › tab «Kết luận» (giống Chủ trì, ẩn nút), hay màn khác? Có thấy kết luận theo thời gian thực không? (Ma trận «Thao tác cho màn hình tham gia» dòng 75 cho quyền «Xem» nhưng chưa chỉ màn; Q-HKG-206 (b) chỉ hỏi phần sau khi phiên kết thúc.)
- **Ảnh hưởng:** 0 TC wave 6 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** BA

### Q-HKG-227 · Được phép dùng Thư viện cá nhân của 3 tài khoản test (`admin_A`, `chu_tri`, `thanh_vien`) 
- **Điền vào:** README dự án mục môi trường / tài khoản test; tiên quyết helper PRE_DUNG và bước DON sheet Thư viện tài liệu · wave 6: —
- **Phát sinh:** blueprint wave 6 (sheet tvt) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** Được phép dùng Thư viện cá nhân của 3 tài khoản test (`admin_A`, `chu_tri`, `thanh_vien`) để tạo / xóa thư mục và tệp QA không, hay cần tài khoản riêng chỉ dùng cho thư viện? Thư viện cá nhân của 3 tài khoản này trên hệ test hiện có dữ liệu thật (không phải `QA-AUTOTEST`) không? Các case xóa nhiều dòng (HKG_TVT_71–74) và bước «Sau case» xóa theo kết quả tìm kiếm — nếu tìm kiếm khớp lỏng (Q-HKG-217) thì có rủi ro xóa nhầm. Tạm thời: chỉ xóa dòng có đúng tiền tố `QA-AUTOTEST <MÃ> <RUN_ID>`, chụp lưới Thư viện cá nhân trước lô làm mốc.
- **Ảnh hưởng:** 0 TC wave 6 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** QA lead / chủ môi trường

### Q-HKG-228 · Hai case dò đường dẫn tương đối ở tên thư mục (`..` — HKG_TVT_31, `A/B` — HKG_TVT_29) có đ
- **Điền vào:** Tiên quyết HKG_TVT_29, HKG_TVT_31 · wave 6: —
- **Phát sinh:** blueprint wave 6 (sheet tvt) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** Hai case dò đường dẫn tương đối ở tên thư mục (`..` — HKG_TVT_31, `A/B` — HKG_TVT_29) có được chạy trên môi trường test dùng chung không, kể cả khi đặt trong thư mục QA lồng hai cấp? Nếu server không chuẩn hoá tên, lỗi có thể chạm tới dữ liệu ngoài phạm vi QA. Phương án 1: chạy ở môi trường test chung sau khi Dev xác nhận server chuẩn hoá tên. Phương án 2: chỉ chạy khi có môi trường riêng. Chưa có câu trả lời → hai case Blocked.
- **Ảnh hưởng:** 0 TC wave 6 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** QA lead / Dev

### Q-HKG-229 · `admin_A` (quản trị) có được xem Thư viện cá nhân của người dùng khác (lưới hoặc ô tìm kiế
- **Điền vào:** Cột Kỳ vọng HKG_TVT_109; README §3 dòng «Thư viện tài liệu» · wave 6: —
- **Phát sinh:** blueprint wave 6 (sheet tvt) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** `admin_A` (quản trị) có được xem Thư viện cá nhân của người dùng khác (lưới hoặc ô tìm kiếm) không? HDSD người dùng v2.4 III.3.12.3 ghi tài liệu cá nhân «chỉ hiển thị với cá nhân đó», nhưng quyền quản trị rộng hơn chưa ai chốt. Phương án 1: không — admin thấy là lộ dữ liệu cá nhân (Failed). Phương án 2: có — quản trị được xem để hỗ trợ / kiểm soát.
- **Ảnh hưởng:** 0 TC wave 6 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** BA / PO

### Q-HKG-230 · Chữ thông báo của trang đăng nhập
- **Điền vào:** Kết quả mong đợi HKG_DN_13, 14, 15, 16, 25, 54 · wave 7: HKG_DN_13, HKG_DN_14, HKG_DN_15, HKG_DN_16, HKG_DN_25, HKG_DN_54
- **Phát sinh:** blueprint wave 7 (sheet dn) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** Chữ thông báo của trang đăng nhập: (a) sai thông tin đăng nhập — IMPACT 2026-10-06 thấy tiếng Anh «Invalid username or password!»; (b) bỏ trống ô bắt buộc; (c) tên không tồn tại và sai mật khẩu có bắt buộc dùng cùng một thông báo (không lộ tài khoản có tồn tại); (d) tên toàn khoảng trắng coi như trống hay như tên sai. PA1: Việt hóa, một thông báo chung «Tên đăng nhập hoặc mật khẩu không đúng». PA2: giữ thông báo mặc định của thư viện (ABP / OpenIddict).
- **Ảnh hưởng:** 6 TC wave 7 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** BA / Dev
- **Bổ sung (wave 7, review Jordan):** (e) Tên đăng nhập có emoji / ký tự đặc biệt: báo «sai thông tin» hay «ký tự không hợp lệ»? Nhãn form, nút, liên kết trang đăng nhập dùng tiếng Việt hay tiếng Anh? PA1: Việt hóa toàn bộ. PA2: giữ mặc định. (Jordan W7 DN #16, #25 · BA / Dev)
- **Cập nhật (KS 2026-10-09):** Đã thấy (a) «Invalid username or password!» (tiếng Anh), (b) bỏ trống hai ô: «Trường User name or email address là bắt buộc.» + «Trường Password là bắt buộc.», (e) nhãn form tiếng Anh lẫn Việt. Còn mở: (c) có bắt buộc dùng cùng một thông báo cho tên không tồn tại và sai mật khẩu, (d) tên toàn khoảng trắng, Việt hóa hay giữ mặc định.

### Q-HKG-231 · Quên mật khẩu trên web
- **Điền vào:** HKG_DN_47–51; tiên quyết HKG_DN_51 · wave 7: HKG_DN_48, HKG_DN_49, HKG_DN_50, HKG_DN_51
- **Phát sinh:** blueprint wave 7 (sheet dn) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** Quên mật khẩu trên web: có chức năng không; ô nhập nhận email hay tên đăng nhập; gửi mã OTP hay liên kết đặt lại; chữ báo bắt buộc / sai định dạng; khi email không tồn tại hệ báo gì (PA1: câu chung «nếu email tồn tại sẽ nhận được thư» — không lộ tài khoản; PA2: báo «email không tồn tại»). Đề nghị cấp một tài khoản test riêng được phép đổi mật khẩu kèm hộp thư test đọc được.
- **Ảnh hưởng:** 4 TC wave 7 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** Dev / QA
- **Cập nhật (KS 2026-10-09):** Đã thấy: có «Forgot password?» (`/Account/ForgotPassword`), ô `Email`, nút «Gửi», gửi **liên kết** đặt lại qua email (không OTP). Bỏ phần «OTP hay liên kết». Còn mở: chữ báo bắt buộc / sai định dạng, thông báo khi email không tồn tại, tài khoản test riêng có hộp thư.

### Q-HKG-232 · Sau khi đăng nhập từ một URL được bảo vệ (vd `/admin/scheduler`), hệ quay về đúng trang đã
- **Điền vào:** Kết quả mong đợi HKG_DN_05, 06, 60 · wave 7: HKG_DN_05, HKG_DN_06
- **Phát sinh:** blueprint wave 7 (sheet dn) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** Sau khi đăng nhập từ một URL được bảo vệ (vd `/admin/scheduler`), hệ quay về đúng trang đã yêu cầu (returnUrl) hay luôn về Trang chủ? Tham số chuyển hướng trỏ miền ngoài hoặc `javascript:` xử lý thế nào (PA1: bỏ qua, về Trang chủ; PA2: báo lỗi tham số)? Mở trang đăng nhập khi đã đăng nhập thì sao?
- **Ảnh hưởng:** 2 TC wave 7 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** BA / Dev

### Q-HKG-233 · Hành vi phiên đăng nhập
- **Điền vào:** Kết quả mong đợi HKG_DN_12, 39, 40, 43 · wave 7: HKG_DN_12, HKG_DN_39, HKG_DN_40, HKG_DN_43
- **Phát sinh:** blueprint wave 7 (sheet dn) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** Hành vi phiên đăng nhập: (a) có ô «Ghi nhớ» không, tick thì phiên giữ bao lâu sau khi đóng trình duyệt; (b) cùng tài khoản đăng nhập ở nơi thứ hai thì phiên cũ còn hay bị đăng xuất (PA1: cho nhiều phiên; PA2: chỉ một phiên); (c) đăng xuất có hộp xác nhận không; (d) đăng xuất ở một tab thì tab khác bị đẩy ra ngay hay chỉ khi gọi API.
- **Ảnh hưởng:** 4 TC wave 7 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** BA / Dev

### Q-HKG-234 · Web có cho tự đăng ký tài khoản không
- **Điền vào:** Kết quả mong đợi HKG_DN_11; phạm vi sheet Đăng nhập · wave 7: HKG_DN_11
- **Phát sinh:** blueprint wave 7 (sheet dn) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** Web có cho tự đăng ký tài khoản không? Figma mobile có «Chưa có tài khoản? Đăng ký ngay» (REVIEW-mobile-vs-desktop §4.1). PA1: web không có, tài khoản do quản trị tạo; PA2: web có đăng ký — cần spec form đăng ký riêng.
- **Ảnh hưởng:** 1 TC wave 7 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** PO
- **Cập nhật (KS 2026-10-09):** Đã thấy: web **có** liên kết «Not a member yet? Đăng ký» (→ `/Account/Register`). Còn mở: có được phép tự đăng ký trên hệ thống nhà nước không; PA1 «web không có» không còn đúng.

### Q-HKG-235 · Quy tắc ô tên đăng nhập và mật khẩu
- **Điền vào:** Kết quả mong đợi HKG_DN_17, 18, 19, 20, 26 · wave 7: HKG_DN_17, HKG_DN_18, HKG_DN_19, HKG_DN_20, HKG_DN_26
- **Phát sinh:** blueprint wave 7 (sheet dn) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** Quy tắc ô tên đăng nhập và mật khẩu: độ dài tối đa của ô tên; có cắt khoảng trắng đầu / cuối không; tên có phân biệt HOA / thường không; có đăng nhập bằng email được không (ô mang tên `UserNameOrEmailAddress`); ô mật khẩu có cho dán không; `autocomplete` có cho trình duyệt gợi ý lưu mật khẩu không.
- **Ảnh hưởng:** 5 TC wave 7 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** Dev / BA

### Q-HKG-236 · Token sau đăng xuất
- **Điền vào:** Kết quả mong đợi HKG_DN_45, 46 · wave 7: HKG_DN_45, HKG_DN_46
- **Phát sinh:** blueprint wave 7 (sheet dn) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** Token sau đăng xuất: bị thu hồi ngay phía server (request cũ trả 401) hay vẫn dùng được tới khi hết hạn; đăng xuất có xóa token khỏi Local / Session Storage không; thời hạn sống của access token (liên quan Q-HKG-39).
- **Ảnh hưởng:** 2 TC wave 7 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** Dev

### Q-HKG-237 · Nội dung trang chủ `/admin` sau đăng nhập
- **Điền vào:** Kết quả mong đợi HKG_TCH_01, 03, 04, 05, 06, 07, 08 · wave 7: HKG_TCH_01, HKG_TCH_03, HKG_TCH_04, HKG_TCH_05, HKG_TCH_06, HKG_TCH_07, HKG_TCH_08
- **Phát sinh:** blueprint wave 7 (sheet tch) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** [Đã thu hẹp theo khảo sát 2026-10-09: (a) đã thấy lời chào, ô thống kê «Lịch cá nhân» (Hôm nay / Tuần này / Đang diễn ra), «Phiên họp hôm nay», «Phiên họp sắp tới», «Lối tắt»; (b) thẻ có giờ bắt đầu, giờ kết thúc, badge, tiêu đề, phòng; (e) chữ rỗng «Không có phiên họp hôm nay» / «Không có phiên họp sắp tới».] Nội dung trang chủ `/admin` còn hỏi: (a') định nghĩa các ô thống kê — ô «Đang diễn ra 2» trong khi hai thẻ phiên hôm nay đều badge «Công bố» (cùng định nghĩa hay khác, tính theo giờ hay theo trạng thái); (c) phạm vi phiên theo vai trò — thanh_vien chỉ thấy phiên mình được mời hay thấy cả phiên không liên quan, admin_A thấy phiên mình chỉ tạo (không là thành phần) không (Observed Q-HKG-94: chu_tri / quan_ly thấy cả 12 phiên ở lưới); (d) phiên đã hủy: thẻ mất hay còn kèm «Đã hủy»; (e) chữ rỗng của ô thống kê / khối khi số khác 0 mà không có thẻ (chưa gặp); (f) link «Xem tất cả» và thẻ «Lối tắt» dẫn đi đâu (nhãn đã thấy, URL đích chưa). PA1: Trang chủ chỉ liệt kê phiên người đó là thành phần, phiên hủy ẩn, có chữ rỗng riêng. PA2: Trang chủ liệt kê theo phạm vi lưới Phiên họp (Q-HKG-94).
- **Ảnh hưởng:** 7 TC wave 7 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** BA / PO
- **Bổ sung (wave 7, review Jordan):** (g) Trang chủ có liệt kê phiên đã kết thúc / quá khứ không; số thẻ tối đa mỗi khối; có «xem thêm» hay phân trang không. (Jordan W7 TCH #k2 · BA / PO)
- **Cập nhật (KS 2026-10-09):** Đã thấy các khối Trang chủ, trường thẻ, chữ rỗng, ô thống kê. Còn mở: định nghĩa ô thống kê («Đang diễn ra 2» trong khi hai thẻ «Công bố»), đích link «Xem tất cả» / «Lối tắt», phạm vi phiên theo vai trò.

### Q-HKG-238 · Chuông thông báo
- **Điền vào:** Kết quả mong đợi HKG_TCH_17, 18, 20, 21, 23, 24, 25, 26 · wave 7: HKG_TCH_17, HKG_TCH_18, HKG_TCH_20, HKG_TCH_21, HKG_TCH_24, HKG_TCH_25, HKG_TCH_26
- **Phát sinh:** blueprint wave 7 (sheet tch) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** Chuông thông báo: (a) [đã trả lời: có chuông «Thông báo» + huy hiệu số nguyên ở header mọi alias, KS 2026-10-09; chu_tri 63, thanh_vien 63, ho_tro 50, admin_A «99+»] huy hiệu đếm chưa đọc hay tổng; (b) mỗi sự kiện nào sinh thông báo (Công bố, sửa phiên, Hủy, nhắc giờ họp) và đếm theo thông báo chưa đọc hay tổng; (c) chữ thông báo mời (mẫu câu); (d) cơ chế đã đọc: bấm vào thông báo hay mở danh sách; có «Đánh dấu tất cả đã đọc» không; (e) thứ tự danh sách (mới nhất ở đầu?); (f) huy hiệu khi không còn chưa đọc: ẩn hay hiện 0, chữ danh sách rỗng; (g) cập nhật tức thời (SignalR) hay phải F5; (h) hủy phiên có gửi thông báo hủy không, thông báo mời cũ còn hay bị gỡ. PA1: có chuông, đếm chưa đọc, bấm là đã đọc, mới nhất ở đầu, cập nhật tức thời. PA2 (chỉ app mobile, web không có chuông) không còn — chuông đã thấy.
- **Ảnh hưởng:** 7 TC wave 7 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** BA / Dev
- **Bổ sung (wave 7, review Jordan):** (i) Huy hiệu chuông hiển thị thế nào khi số chưa đọc lớn: nguyên số, «9+» hay «99+»? HKG_TCH_23 chuyển từ Q-HKG-22 sang câu này. (Jordan W7 TCH #k3, #13 · BA / Dev)
- **Cập nhật (KS 2026-10-09):** Đã thấy: có chuông «Thông báo» với huy hiệu số nguyên (chu_tri 63, thanh_vien 63, thu_ky 53, ho_tro 50, quan_ly 11, nguoi_duyet_tl 6, nguoi_uy_quyen 5; admin_A «99+»). Ý (a) đã trả lời. Còn mở: cách đếm, nội dung danh sách, cơ chế đã đọc, thứ tự.

### Q-HKG-239 · Mục menu «Tải ứng dụng»
- **Điền vào:** Kết quả mong đợi HKG_TCH_28 · wave 7: HKG_TCH_28
- **Phát sinh:** blueprint wave 7 (sheet tch) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** Mục menu «Tải ứng dụng»: bấm vào thì làm gì — tải thẳng tệp cài đặt (APK / IPA), mở trang chọn hệ điều hành, hiện mã QR hay chuyển sang cửa hàng ứng dụng; đường dẫn đích; tên và dung lượng tệp; vai trò nào thấy (khảo sát wave 6: mục có ở menu mọi vai trò).
- **Ảnh hưởng:** 1 TC wave 7 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** BA / Dev
- **Cập nhật (KS 2026-10-09):** Đã thấy thẻ «Lối tắt»: Tải ứng dụng — «Trải nghiệm iMeeting trên thiết bị di động». Hành vi khi bấm vẫn mở.

### Q-HKG-240 · Menu người dùng ở góc phải header (khảo sát chưa thấy)
- **Điền vào:** Kết quả mong đợi HKG_TCH_15, 16 · wave 7: HKG_TCH_15, HKG_TCH_16
- **Phát sinh:** blueprint wave 7 (sheet tch) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** Menu người dùng ở góc phải header (khảo sát chưa thấy): có những mục nào (Thông tin tài khoản, Đổi mật khẩu, Ngôn ngữ, Đăng xuất), màn «Thông tin tài khoản» hiện trường nào và có sửa được không, vì sao `/Account/Manage` trả 500 (IMPACT §3, SM_81) — lỗi hay route bỏ. PA1: có màn thông tin tài khoản nội bộ trong `/admin`, `/Account/Manage` bỏ. PA2: giữ `/Account/Manage` và phải sửa lỗi 500.
- **Ảnh hưởng:** 2 TC wave 7 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** BA / Dev

### Q-HKG-241 · Lịch họp cá nhân (`/admin/scheduler`) hiện những phiên nào cho một người
- **Điền vào:** sheet Lịch họp (HKG_LH_), lá HKG_LH_08–11; bảng quyết định «Phiên nào hiện trên lịch» ở blueprint wave 7 · wave 7: HKG_LH_08, HKG_LH_09, HKG_LH_10, HKG_LH_11
- **Phát sinh:** blueprint wave 7 (sheet lh) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** Lịch họp cá nhân (`/admin/scheduler`) hiện những phiên nào cho một người? (a) Phiên ở trạng thái Bản nháp / Chờ duyệt / Từ chối duyệt có người trong thành phần có hiện trên lịch người đó không (CHNND_148 chỉ nói lời mời gửi khi Công bố)? (b) Phiên Công bố rồi bị «Hủy phiên họp» (chưa xóa): còn trên lịch không; còn thì hiện trạng thái «Đã hủy» hay giữ màu cũ? (c) Người chỉ là người tạo phiên (admin) mà không có trong thành phần: có hiện trên lịch của họ không? (d) Một người được mời vừa cá nhân vừa qua đơn vị (mọi tài khoản đều thuộc Phòng CNTT — D-22): lịch hiện 1 hay 2 sự kiện? Phương án 1: chỉ phiên Công bố / Đang diễn ra / Hoàn thành mà người đó có tên (cá nhân hoặc qua đơn vị), mỗi phiên đúng 1 sự kiện; phiên Đã hủy hiện với nhãn «Đã hủy». Phương án 2: như 1 nhưng phiên Đã hủy ẩn khỏi lịch.
- **Ảnh hưởng:** 4 TC wave 7 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** BA / PO
- **Bổ sung (wave 7, review Jordan):** (e) Phiên «Đang diễn ra» / «Hoàn thành» còn trên lịch người được mời không, màu nào? (Jordan W7 LH #32 · BA / PO)

### Q-HKG-242 · Định dạng hiển thị của lịch (spec UC lịch họp không ghi)
- **Điền vào:** sheet Lịch họp, lá HKG_LH_04, 17, 19, 20, 23, 29; README §Giao diện lịch · wave 7: HKG_LH_04, HKG_LH_17, HKG_LH_19, HKG_LH_20, HKG_LH_23, HKG_LH_29
- **Phát sinh:** blueprint wave 7 (sheet lh) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** Định dạng hiển thị của lịch (spec UC lịch họp không ghi): (a) Nhãn thanh công cụ và tên thứ / tháng phải là tiếng Việt (Hôm nay · Ngày · Tuần · Tháng · Năm · Lịch trình …) hay chấp nhận tiếng Anh như UI mới (Today · Day · Week · Month · Year · Agenda — khảo sát 2026-10-08)? (b) Chế độ mặc định khi mở lịch, ngày đầu tuần (Thứ Hai hay Chủ nhật), định dạng ngày và giờ (24h hay 12h), chữ khi khoảng không có phiên? (c) Chế độ Year đánh dấu ngày có phiên thế nào và bấm ngày thì chuyển chế độ nào? (d) Khi chuyển Month → Day thì mở ngày nào? (e) Múi giờ: lịch hiển thị theo giờ máy chủ cố định (UTC+7) hay theo múi giờ của máy người dùng? Phương án 1: tiếng Việt toàn bộ, tuần bắt đầu Thứ Hai, 24h, múi giờ cố định UTC+7. Phương án 2: giữ nhãn tiếng Anh của thư viện lịch, còn lại như 1.
- **Ảnh hưởng:** 6 TC wave 7 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** BA / Dev
- **Cập nhật (KS 2026-10-09):** Đã thấy: tuần bắt đầu Chủ nhật; tiêu đề khoảng ngày «04 - 10 Tháng 10 2026»; popup «09/10/2026 • 11:38 - 15:38» (dd/MM/yyyy, 24h). Còn mở: chế độ mặc định khi mở, định dạng giờ trên ô sự kiện, chữ tiếng Việt chuẩn cho nhãn thanh công cụ (hiện tiếng Anh).

### Q-HKG-243 · Màu sự kiện trên lịch theo trạng thái tham dự (CHÚ THÍCH có 4 mục
- **Điền vào:** sheet Lịch họp, lá HKG_LH_39–41, 56; README bảng màu lịch · wave 7: HKG_LH_39, HKG_LH_40, HKG_LH_41, HKG_LH_56
- **Phát sinh:** blueprint wave 7 (sheet lh) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** Màu sự kiện trên lịch theo trạng thái tham dự (CHÚ THÍCH có 4 mục: Tham gia · Chưa phản hồi · Vắng mặt · Được ủy quyền): (a) Người nhận ủy quyền (cá nhân) CHƯA bấm «Đồng ý ủy quyền»: phiên có hiện trên lịch của họ không, màu nào? (b) Người ủy quyền sau khi người nhận Đồng ý: phiên còn trên lịch không, màu «Vắng mặt», «Được ủy quyền» hay giữ nguyên? (c) Ủy quyền từ đơn vị cho một cá nhân: lịch cá nhân của người đó dùng màu nào? (d) Lịch đơn vị sau khi đơn vị xác nhận tham gia: có CHÚ THÍCH và màu theo trạng thái của đơn vị không (liên quan Q-HKG-111, Q-HKG-122)? Phương án 1: (a) hiện màu «Được ủy quyền» ngay khi được chọn; (b) phiên còn, màu «Vắng mặt»; (c) «Được ủy quyền». Phương án 2: (a) chỉ hiện sau khi Đồng ý; (b) phiên mất khỏi lịch người ủy quyền.
- **Ảnh hưởng:** 4 TC wave 7 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** BA

### Q-HKG-244 · Phạm vi Lịch họp đơn vị (`/admin/scheduler-organization`)
- **Điền vào:** sheet Lịch họp, lá HKG_LH_54, 55, 58, 71; README §Lịch họp đơn vị · wave 7: HKG_LH_54, HKG_LH_58, HKG_LH_71
- **Phát sinh:** blueprint wave 7 (sheet lh) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** Phạm vi Lịch họp đơn vị (`/admin/scheduler-organization`): (a) Phiên chỉ mời cá nhân (không thêm đơn vị) mà cá nhân đó thuộc đơn vị của người QL lịch có hiện trên lịch đơn vị không (sheet «Quản lý lịch đơn vị» dòng 9 chỉ ghi “Xem danh sách lịch họp của đơn vị”)? (b) admin_A (không là QL lịch của đơn vị nào) có menu «Lịch họp đơn vị» không; mở URL thì thấy gì? (c) Người QL nhiều đơn vị: màn lịch có ô chọn / chuyển đơn vị không, hay gộp mọi đơn vị (UC ghi chú “Chuyển đổi giữa các đơn vị?”)? Phương án 1: lịch đơn vị chỉ gồm phiên có MỜI ĐƠN VỊ đó; admin_A không có menu; người QL nhiều đơn vị có ô chọn đơn vị. Phương án 2: lịch đơn vị gồm cả phiên có cá nhân thuộc đơn vị; admin_A xem được mọi đơn vị.
- **Ảnh hưởng:** 3 TC wave 7 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** BA / PO

### Q-HKG-245 · Màn «QL lịch đơn vị» (`/admin/organization-unit-calendar-managers`, admin_A)
- **Điền vào:** sheet Lịch họp, lá HKG_LH_65, 68–71, 73–75; README §QL lịch đơn vị · wave 7: HKG_LH_65, HKG_LH_68, HKG_LH_69, HKG_LH_70, HKG_LH_71, HKG_LH_73, HKG_LH_74
- **Phát sinh:** blueprint wave 7 (sheet lh) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** Màn «QL lịch đơn vị» (`/admin/organization-unit-calendar-managers`, admin_A): (a) Một đơn vị có được nhiều người QL lịch cùng lúc không; một người QL nhiều đơn vị được không? (b) Thêm cùng một người lần 2: chặn trùng hay nhân đôi dòng; chữ báo lỗi? (c) Bấm Lưu khi chưa chọn người: chặn (chữ lỗi) hay lưu dòng rỗng? (d) Có chức năng sửa dòng (đổi người) hay chỉ thêm / gỡ? (e) Form có ô chữ tự do nào không, giới hạn độ dài? (f) Chữ hộp xác nhận gỡ, toast thêm / gỡ thành công? Phương án 1: nhiều người / nhiều đơn vị đều được; chặn trùng bằng thông báo «đã tồn tại»; bắt buộc chọn người; chỉ thêm / gỡ, không sửa. Phương án 2: mỗi đơn vị đúng 1 người QL (thêm người mới thay người cũ).
- **Ảnh hưởng:** 7 TC wave 7 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** BA / Dev

### Q-HKG-246 · Lịch họp cá nhân chỉ để xem hay có thao tác sửa trực tiếp
- **Điền vào:** sheet Lịch họp, lá HKG_LH_48–51; README §Lịch họp cá nhân · wave 7: HKG_LH_48, HKG_LH_49, HKG_LH_50
- **Phát sinh:** blueprint wave 7 (sheet lh) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** Lịch họp cá nhân chỉ để xem hay có thao tác sửa trực tiếp? UC lịch cá nhân chỉ có «Xem». Thư viện lịch cho phép (a) double-click ô trống để mở hộp tạo sự kiện, (b) kéo thả sự kiện sang giờ khác, (c) kéo giãn mép dưới sự kiện, (d) phím Delete xoá sự kiện. Các thao tác này phải bị tắt hẳn (lịch chỉ đọc) hay được phép nhưng chỉ người có quyền sửa phiên mới lưu được? Phương án 1: lịch chỉ đọc — mọi thao tác trên bị tắt, không gọi API ghi. Phương án 2: cho thao tác với Chủ trì / Thư ký, và sửa giờ phiên Công bố vẫn phải qua duyệt lại (CHNND_165).
- **Ảnh hưởng:** 3 TC wave 7 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** BA / Dev

### Q-HKG-247 · Ma trận quyền «Thao tác cho màn hình tham gia» không có dòng Nhắn tin / Hỗ trợ. Vai trò nà
- **Điền vào:** HKG_NTH_04, HKG_NTH_05, HKG_NTH_06, HKG_NTH_53, HKG_NTH_58 — cột «Vai trò × Nhắn tin / Hỗ trợ» trong blueprint wave 7 §Ma trận control · wave 7: HKG_NTH_04, HKG_NTH_05, HKG_NTH_06, HKG_NTH_53, HKG_NTH_58
- **Phát sinh:** blueprint wave 7 (sheet nth) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** Ma trận quyền «Thao tác cho màn hình tham gia» không có dòng Nhắn tin / Hỗ trợ. Vai trò nào thấy icon và dùng được panel Nhắn tin (thu_ky, thanh_vien, ho_tro, khách mời)? Vai trò nào thấy icon và dùng được panel Hỗ trợ? Riêng Hỗ trợ: thanh_vien có thấy yêu cầu của người khác không, và ai được đổi trạng thái / thêm ghi chú (chỉ ho_tro, hay cả chu_tri, thu_ky)? PA1: mọi người trong phòng dùng Nhắn tin; Hỗ trợ — mọi người gửi và chỉ thấy yêu cầu của mình, chỉ ho_tro xử lý. PA2: chỉ chu_tri, thu_ky, ho_tro dùng Hỗ trợ.
- **Ảnh hưởng:** 5 TC wave 7 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** BA / PO
- **Cập nhật (KS 2026-10-09):** Đã thấy: `chu_tri`, `thu_ky` có icon Nhắn tin (lượt 1) và Hỗ trợ; Hỗ trợ là panel danh sách xử lý; `ho_tro` không vào được phòng «Công bố».

### Q-HKG-248 · Phạm vi hội thoại Nhắn tin
- **Điền vào:** HKG_NTH_20, HKG_NTH_24, HKG_NTH_25, HKG_NTH_30, HKG_NTH_42, HKG_NTH_56 — blueprint wave 7 §Business rule BR-04, BR-05 · wave 7: HKG_NTH_20, HKG_NTH_24, HKG_NTH_25, HKG_NTH_30, HKG_NTH_42, HKG_NTH_56
- **Phát sinh:** blueprint wave 7 (sheet nth) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** Phạm vi hội thoại Nhắn tin: (a) hội thoại chung theo từng phiên, hay một hội thoại cho cả hệ thống; (b) nhắn riêng giữa hai người — ai thấy được ngoài hai người đó (quản trị viên hệ thống?); (c) xóa hội thoại chỉ ẩn ở người xóa hay xóa hẳn với mọi người; (d) khi phiên kết thúc: còn xem và còn gửi tin không; (e) tin nhắn có mất theo phiên khi xóa phiên không (để biết dọn dữ liệu test). PA1: hội thoại gắn với phiên, riêng tư tuyệt đối, xóa là ẩn ở người xóa, phiên kết thúc thì chỉ xem. PA2: hội thoại toàn hệ thống, không gắn phiên.
- **Ảnh hưởng:** 6 TC wave 7 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** BA / Dev
- **Cập nhật (KS 2026-10-09):** Hoãn tới khi Q-HKG-267 chốt (Nhắn tin hiện «Tính năng đang phát triển»).

### Q-HKG-249 · Quy tắc nhập Nhắn tin / Hỗ trợ (spec chỉ có tên UC, không có ngưỡng)
- **Điền vào:** HKG_NTH_08, 09, 10, 13, 14, 16, 17, 19, 36, 46, 47 — blueprint wave 7 §Business rule BR-06 · wave 7: HKG_NTH_08, HKG_NTH_09, HKG_NTH_10, HKG_NTH_13, HKG_NTH_14, HKG_NTH_16, HKG_NTH_17, HKG_NTH_19, HKG_NTH_36, HKG_NTH_46, HKG_NTH_47
- **Phát sinh:** blueprint wave 7 (sheet nth) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** Quy tắc nhập Nhắn tin / Hỗ trợ (spec chỉ có tên UC, không có ngưỡng): (a) tin nhắn / yêu cầu rỗng hoặc chỉ khoảng trắng: chặn hay cho gửi; (b) độ dài tối đa tin nhắn và nội dung yêu cầu (số ký tự); (c) Enter gửi hay xuống dòng, Shift+Enter làm gì; (d) cắt khoảng trắng đầu / cuối không; (e) tệp đính kèm: định dạng và dung lượng cho phép; (f) có giới hạn tần suất gửi (chống spam) không, nếu có là bao nhiêu tin trong bao lâu. PA1: chặn rỗng / trắng, giữ nguyên xuống dòng, cắt khoảng trắng đầu cuối, tối đa 2.000 ký tự, Enter gửi, Shift+Enter xuống dòng. PA2: số khác do BA chốt.
- **Ảnh hưởng:** 11 TC wave 7 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** BA
- **Cập nhật (KS 2026-10-09):** Hoãn tới khi Q-HKG-267 chốt (Nhắn tin hiện «Tính năng đang phát triển»).

### Q-HKG-250 · Vòng đời yêu cầu hỗ trợ
- **Điền vào:** HKG_NTH_44, 49, 50, 51, 52 — blueprint wave 7 §Bảng quyết định trạng thái yêu cầu · wave 7: HKG_NTH_44, HKG_NTH_49, HKG_NTH_50, HKG_NTH_51, HKG_NTH_52
- **Phát sinh:** blueprint wave 7 (sheet nth) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** Vòng đời yêu cầu hỗ trợ: (a) tên và tập trạng thái (vd Mới → Đang xử lý → Đã xử lý) và trạng thái ban đầu; (b) có cho đổi ngược trạng thái, hoặc sửa / thêm ghi chú sau khi đã xử lý xong; (c) ghi chú hỗ trợ — người gửi yêu cầu (chu_tri) có xem được không; (d) ai được xóa yêu cầu và ở trạng thái nào được xóa. PA1: Mới → Đang xử lý → Đã xử lý, không đổi ngược, ghi chú người gửi xem được, người gửi chỉ xóa yêu cầu còn «Mới». PA2: ghi chú nội bộ chỉ ho_tro xem.
- **Ảnh hưởng:** 5 TC wave 7 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** BA / PO
- **Cập nhật (KS 2026-10-09):** 4 tab «Tất cả / Chưa xử lý / Đang xử lý / Đã hoàn thành» chỉ là tab lọc — chưa xác nhận là tập trạng thái (xem Q-HKG-268).

### Q-HKG-251 · Thu hồi / sửa tin và thông báo
- **Điền vào:** HKG_NTH_27, 28, 31, 32, 35 — blueprint wave 7 §Business rule BR-07, BR-08 · wave 7: HKG_NTH_27, HKG_NTH_28, HKG_NTH_31, HKG_NTH_32, HKG_NTH_35
- **Phát sinh:** blueprint wave 7 (sheet nth) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** Thu hồi / sửa tin và thông báo: (a) ai được thu hồi và sửa tin (chỉ người gửi, hay cả chu_tri / quản trị hội thoại), có thời hạn sau khi gửi không; (b) sau thu hồi hiển thị biến mất hay «Tin nhắn đã thu hồi»; (c) sau sửa có nhãn «đã chỉnh sửa» không; (d) khi panel Nhắn tin đóng mà có tin mới: dấu báo nào (badge số, chấm, toast, âm thanh); (e) tắt thông báo hội thoại tắt những dấu báo nào. PA1: chỉ người gửi thu hồi / sửa, không thời hạn, thu hồi hiện «Tin nhắn đã thu hồi», sửa hiện «đã chỉnh sửa», dấu báo là badge số trên icon. PA2: chu_tri thu hồi được tin của người khác.
- **Ảnh hưởng:** 5 TC wave 7 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** BA / PO
- **Cập nhật (KS 2026-10-09):** Hoãn tới khi Q-HKG-267 chốt (Nhắn tin hiện «Tính năng đang phát triển»).

### Q-HKG-252 · Vai trò «Người quản trị cuộc họp» (Quản trị — Thao tác quản trị phiên họp
- **Điền vào:** HKG_PQ_22 · README §2 dòng «Người quản trị cuộc họp» · wave 7: HKG_PQ_22
- **Phát sinh:** blueprint wave 7 (sheet pq) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** Vai trò «Người quản trị cuộc họp» (Quản trị — Thao tác quản trị phiên họp: «Xem tất cả», «Sửa tất cả (UpdateSuper)», «Quản trị tài liệu: Xem / Sửa tất cả tài liệu»): trong file «Thao tác cho từng thành phần tham gia.xlsx», sheet màn quản trị, các dòng 15–28 KHÔNG có dấu x ở cột nào (cột «Người quản trị cuộc họp» rỗng) dù mô tả nói vai trò này làm được tất cả. (a) Cột bị bỏ trống do sót — vai trò có đủ mọi quyền ở các dòng 15–28; (b) vai trò này không có trong hệ iMeeting web (admin_A thay thế). Đề nghị chỉ rõ tài khoản/nhóm quyền nào là «Người quản trị cuộc họp» trên môi trường test để dựng tài khoản (Q-HKG-01).
- **Ảnh hưởng:** 1 TC wave 7 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** BA

### Q-HKG-253 · Quyền thật của vai trò «Hỗ trợ» (ho_tro) trong phòng họp
- **Điền vào:** Kết quả mong đợi HKG_PQ_18, 19, 20, 21, 38 · wave 7: HKG_PQ_18, HKG_PQ_19, HKG_PQ_20, HKG_PQ_21
- **Phát sinh:** blueprint wave 7 (sheet pq) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** Quyền thật của vai trò «Hỗ trợ» (ho_tro) trong phòng họp: các sheet ma trận mâu thuẫn nhau. (1) Sheet màn chờ: Hỗ trợ có Đồng ý, Báo vắng, Ủy quyền cá nhân, Tham gia phiên họp. (2) Sheet màn tham gia: Hỗ trợ chỉ có Xem màn chờ, Xem chi tiết cuộc họp, Điểm danh cá nhân, Ủy quyền cuộc họp; KHÔNG có Xác nhận tham gia, đăng ký phát biểu, biểu quyết, ghi chú cá nhân, xem tài liệu, xem kết luận. (3) README §2 nói «xem mọi thứ + thực hiện hỗ trợ; không thêm/sửa tài liệu». (4) Giao diện hiện tại (IMPACT 2026-10-06 §5.1): ho_tro có ô «Nhập nội dung phát biểu…», panel Thành phần, Ghi chú. Câu hỏi: Hỗ trợ trong phòng được làm gì? PA1: theo sheet màn tham gia (chặt) — giao diện đang hiện thừa nút; PA2: theo README/giao diện (rộng) — sheet màn tham gia thiếu cột. Lưu ý khảo sát UI 2026-10-09: `ho_tro` không vào được phòng khi phiên «Công bố» (chỉ thấy màn chờ, thanh công cụ đáy chỉ có «logout»), nên ý «giao diện đang hiện thừa nút» ở trên chưa kiểm chứng được; xem thêm Q-NEW-PQ-9.
- **Ảnh hưởng:** 4 TC wave 7 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** BA
- **Cập nhật (KS 2026-10-09):** Khảo sát 2026-10-09: `ho_tro` không vào được phòng khi phiên «Công bố» nên «giao diện hiện thừa nút» chưa kiểm chứng; gộp xem Q-HKG-270.

### Q-HKG-254 · Hiệu lực khi đổi quyền giữa chừng
- **Điền vào:** HKG_PQ_26, 27, 28, 29, 58, 59 · wave 7: HKG_PQ_26, HKG_PQ_27, HKG_PQ_28, HKG_PQ_29, HKG_PQ_58, HKG_PQ_59, HKG_PQ_63
- **Phát sinh:** blueprint wave 7 (sheet pq) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** Hiệu lực khi đổi quyền giữa chừng: khi quản trị gỡ một người khỏi thành phần phiên, đổi Chủ trì / Thư ký sang người khác, đổi vai trò hoặc vô hiệu hóa tài khoản trong lúc người đó đang đăng nhập và đang mở màn hình. (a) Hiệu lực ngay ở request kế tiếp (server kiểm quyền mỗi request, không tin token / cache cũ); (b) chỉ có hiệu lực sau khi đăng nhập lại hoặc token hết hạn (cần nêu thời hạn token). Cũng cần: thêm người vào phiên Công bố, người đó đang đăng nhập thì F5 có thấy phiên ngay không. Hiện web không có màn quản lý người dùng / nhóm quyền (Q-HKG-45) — nếu có đường khác để đổi vai trò (API, công cụ quản trị) đề nghị cho biết.
- **Ảnh hưởng:** 7 TC wave 7 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** BA / Dev
- **Bổ sung (wave 7, review Jordan):** Cấp tài khoản QA riêng (alias `tk_qa`) cho HKG_PQ_53, 58, 59 không, và ai khôi phục vai trò khi test thất bại? (Jordan W7 PQ #28 · QA + người quản trị hệ)

### Q-HKG-255 · Một người mang nhiều vai trò trong cùng phiên (ví dụ Người tham gia + Người chuẩn bị tài l
- **Điền vào:** Kết quả mong đợi HKG_PQ_61 · wave 7: HKG_PQ_61
- **Phát sinh:** blueprint wave 7 (sheet pq) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** Một người mang nhiều vai trò trong cùng phiên (ví dụ Người tham gia + Người chuẩn bị tài liệu + Người duyệt tài liệu của một chủ đề; hoặc Chủ trì + Người tham gia): quyền cuối cùng là hợp của các quyền (union), quyền cao nhất, hay có ưu tiên theo thứ tự nào. Đồng thời, khi hai vai trò xung đột (ví dụ vừa tải tài liệu vừa là người duyệt chính tài liệu đó) có được tự duyệt tài liệu của mình không. Chưa có quy tắc gộp thì các case chỉ ghi nhận hành vi thực tế.
- **Ảnh hưởng:** 1 TC wave 7 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** BA

### Q-HKG-256 · Mã HTTP khi truy cập tài nguyên không được phép qua API
- **Điền vào:** Kết quả mong đợi HKG_PQ_31, 47, 48 · wave 7: HKG_PQ_31, HKG_PQ_47, HKG_PQ_48
- **Phát sinh:** blueprint wave 7 (sheet pq) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** Mã HTTP khi truy cập tài nguyên không được phép qua API: (a) 403 cho cả «có tồn tại nhưng không có quyền» và 401 cho chưa đăng nhập; (b) 404 cho tài nguyên người gọi không có quyền thấy (ẩn sự tồn tại, chống dò id); (c) thân phản hồi lỗi không chứa tên bảng / đường dẫn máy chủ / số bản ghi. Hiện chưa có quy ước nên các case chỉ chấm sàn «4xx, không 2xx, không 5xx» và ghi nhận mã thực tế.
- **Ảnh hưởng:** 3 TC wave 7 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** Dev / BA

### Q-HKG-257 · Danh bạ người dùng ở ô chọn thành phần phiên, ô chọn người ủy quyền, ô chọn điều hành phiế
- **Điền vào:** Kết quả mong đợi HKG_PQ_33 · wave 7: HKG_PQ_33
- **Phát sinh:** blueprint wave 7 (sheet pq) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** Danh bạ người dùng ở ô chọn thành phần phiên, ô chọn người ủy quyền, ô chọn điều hành phiếu: vai trò nào được tra cứu toàn bộ người dùng hệ thống; mỗi dòng được trả những trường nào (tên, đơn vị, email, số điện thoại); có giới hạn theo đơn vị của người gọi không. PA1: mọi người dùng đăng nhập đều tra được tên + đơn vị, không trả email; PA2: chỉ người có quyền tạo phiên / điều hành mới tra cứu được.
- **Ảnh hưởng:** 1 TC wave 7 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** BA / PO

### Q-HKG-258 · Tài khoản bị vô hiệu hóa hoặc hết hạn đăng nhập
- **Điền vào:** Bổ sung case đăng nhập tài khoản vô hiệu hóa / hết hạn (Jordan W7 DN #24) — hiện chưa có case vì thiếu dữ liệu nghiệp vụ (K-02) · wave 7: —
- **Phát sinh:** blueprint wave 7 (sheet dn) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** Tài khoản bị vô hiệu hóa hoặc hết hạn đăng nhập: hệ báo thông báo gì, có phân biệt với «sai thông tin đăng nhập» không (PA1: cùng một thông báo chung — không lộ trạng thái tài khoản; PA2: thông báo riêng)? Đề nghị cấp một tài khoản test ở trạng thái vô hiệu hóa kèm thông báo mong đợi.
- **Ảnh hưởng:** 0 TC wave 7 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** BA / Dev

### Q-HKG-259 · Menu trái của `quan_ly` ngoài «Lịch họp đơn vị» có những mục nào (Loại phiên họp, Phòng họ
- **Điền vào:** Kết quả mong đợi HKG_TCH_12 (README §4 menu theo vai trò) · wave 7: HKG_TCH_12
- **Phát sinh:** blueprint wave 7 (sheet tch) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** Menu trái của `quan_ly` đã quan sát (KS 2026-10-09): Phiên họp, Loại phiên họp, Phòng họp, Lịch họp cá nhân, Lịch họp đơn vị, Phiếu lấy ý kiến, Phiếu của tôi, Thư viện tài liệu, Tải ứng dụng; không có Khách mời, Mẫu phiếu, QL lịch đơn vị (route QL lịch đơn vị bị chặn). Còn hỏi: bộ mục này có đúng thiết kế không, riêng việc `quan_ly` có «Lịch họp đơn vị» nhưng không có «QL lịch đơn vị» (D-26 gán quản lý lịch đơn vị cho quan_ly?). PA1: đúng thiết kế như đã thấy. PA2: quan_ly phải có thêm «QL lịch đơn vị» theo D-26.
- **Ảnh hưởng:** 1 TC wave 7 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** BA / PO

### Q-HKG-260 · Một người có hai phiên «Công bố» chồng giờ nhau
- **Điền vào:** Kết quả mong đợi HKG_LH_32, HKG_LH_33 (hiện mặc định coi là cho phép) · wave 7: —
- **Phát sinh:** blueprint wave 7 (sheet lh) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** Một người có hai phiên «Công bố» chồng giờ nhau: hệ thống chặn, cảnh báo hay cho phép? Khi Công bố có cảnh báo trùng lịch cho người dự không? PA1: cho phép, không cảnh báo. PA2: cảnh báo khi Công bố.
- **Ảnh hưởng:** 0 TC wave 7 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** BA

### Q-HKG-261 · Tham số `meetingId` trên URL `/admin/scheduler
- **Điền vào:** Các case mở lịch theo meetingId của sheet Lịch họp · wave 7: —
- **Phát sinh:** blueprint wave 7 (sheet lh) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** Tham số `meetingId` trên URL `/admin/scheduler?meetingId=…` có bằng `id` phiên trong API `meeting-config` không?
- **Ảnh hưởng:** 0 TC wave 7 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** Dev

### Q-HKG-262 · Thời gian thực của Nhắn tin / Hỗ trợ
- **Điền vào:** HKG_NTH_26, 35, 45, 49, 27 — vế «tự hiện không cần F5»; hiện chỉ ghi nhận, chưa chấm Failed · wave 7: —
- **Phát sinh:** blueprint wave 7 (sheet nth) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** Thời gian thực của Nhắn tin / Hỗ trợ: tin nhắn, yêu cầu hỗ trợ và trạng thái mới có bắt buộc tự hiện ở người khác mà không cần F5 không, và trong bao lâu (độ trễ tối đa BA ghi số)? PA1: tự hiện, độ trễ do BA ghi số; PA2: chỉ cần F5 / mở lại panel. Spec TGPH dòng 121 chỉ có tên UC.
- **Ảnh hưởng:** 0 TC wave 7 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** BA / Dev
- **Cập nhật (KS 2026-10-09):** Hoãn tới khi Q-HKG-267 chốt (Nhắn tin hiện «Tính năng đang phát triển»).

### Q-HKG-263 · Nhóm trò chuyện
- **Điền vào:** HKG_NTH_33, 39, 40, 41, 43 — cột «Nhóm trò chuyện» trong blueprint wave 7 · wave 7: —
- **Phát sinh:** blueprint wave 7 (sheet nth) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** Nhóm trò chuyện: (a) người tạo nhóm có tự là thành viên và quản trị viên mặc định không; (b) số thành viên tối thiểu; (c) có cho tên nhóm trùng không; (d) ai ghim / bỏ ghim tin (mọi thành viên hay chỉ quản trị viên); (e) thành viên tự rời nhóm thì quản trị viên cuối cùng xử lý thế nào.
- **Ảnh hưởng:** 0 TC wave 7 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** BA / PO
- **Cập nhật (KS 2026-10-09):** Hoãn tới khi Q-HKG-267 chốt (Nhắn tin hiện «Tính năng đang phát triển»).

### Q-HKG-264 · Người dùng không có quyền quản trị (thanh_vien, chu_tri…) có được đọc danh sách tra cứu Lo
- **Điền vào:** Kết quả mong đợi HKG_PQ_16, 47, 50, 52 · wave 7: —
- **Phát sinh:** blueprint wave 7 (sheet pq) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** Người dùng không có quyền quản trị (thanh_vien, chu_tri…) có được đọc danh sách tra cứu Loại phiên họp và Phòng họp (phục vụ bộ lọc / ô chọn ở các màn mình được phép, ví dụ Tìm kiếm nâng cao ở «Phiên họp») qua API hay không? Riêng danh sách Khách mời (họ tên, số điện thoại, email): vai trò nào được trả, bộ trường nào? Hiện chưa có tài liệu nên các case chỉ ghi nhận mã HTTP và chỉ chấm Failed khi thân chứa dữ liệu nhạy cảm (Khách mời, email, SĐT, CCCD).
- **Ảnh hưởng:** 0 TC wave 7 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** Dev / BA

### Q-HKG-265 · Nhãn «Ủy quyền cá nhân» (ma trận «Thao tác cho từng thành phần tham gia») và nút «Ủy quyền
- **Điền vào:** Ma trận phân quyền — các case Ủy quyền của sheet Phân quyền tổng (Jordan W7 PQ #29) · wave 7: —
- **Phát sinh:** blueprint wave 7 (sheet pq) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** Nhãn «Ủy quyền cá nhân» (ma trận «Thao tác cho từng thành phần tham gia») và nút «Ủy quyền thay mặt» (giao diện) có cùng một chức năng không?
- **Ảnh hưởng:** 0 TC wave 7 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** BA

### Q-HKG-266 · Huy hiệu chuông đang lớn (KS 2026-10-09
- **Điền vào:** Kết quả mong đợi HKG_TCH_17, 20, 21, 22, 24, 25, 26 · wave 7: —
- **Phát sinh:** blueprint wave 7 (sheet tch) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** Huy hiệu chuông đang lớn (KS 2026-10-09: chu_tri 63, thanh_vien 63, ho_tro 50, thu_ky 53; admin_A hiện «99+»). Cho phép dọn thông báo của các tài khoản QA (đánh dấu tất cả đã đọc / xóa) trước mỗi batch để đo «tăng đúng 1 / 2» từ N0 gần 0, hay chấm theo hiệu N1 − N0 trên số hiện có? Tài khoản N0 nhỏ (nguoi_duyet_tl 6, nguoi_uy_quyen 5) có dùng làm người nhận đối chứng được không (cần thêm vào thành phần phiên)? PA1: dọn trước batch. PA2: chỉ đo hiệu N1 − N0, không dọn. Nếu thông báo có trần hiển thị «99+», case đo số chỉ chạy khi N0 ≤ 96.
- **Ảnh hưởng:** 0 TC wave 7 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** QA / Dev

### Q-HKG-267 · Khảo sát UI 2026-10-09
- **Điền vào:** HKG_NTH_01, 03, 04, 05, 06, 07–43, 54, 56, 57, 59, 60, 62, 63 (vế Nhắn tin) — blueprint wave 7 §Business rule BR-01, BR-15 · wave 7: HKG_NTH_63
- **Phát sinh:** blueprint wave 7 (sheet nth) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** Khảo sát UI 2026-10-09: bấm icon «Trò chuyện» (message) trên thanh công cụ phòng họp chỉ hiện toast «Tính năng đang phát triển», không mở panel (lượt 1); lượt 2 thanh công cụ của chu_tri, thu_ky không còn icon này. Nhắn tin (UC Chat, TGPH dòng 116–140) còn nằm trong phạm vi nghiệm thu đợt này không, hay bị ẩn / bật theo cờ tính năng (cờ ở đâu, mặc định bật hay tắt)? Khi nào có bản có panel Nhắn tin để chạy lại các lá Nhắn tin đang Blocked? PA1: ngoài phạm vi đợt này, giữ Blocked tới khi có bản phát triển xong. PA2: trong phạm vi, icon ẩn / hiện theo cờ; BA nêu cờ và điều kiện hiện.
- **Ảnh hưởng:** 1 TC wave 7 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** BA / Dev

### Q-HKG-268 · Khảo sát UI 2026-10-09
- **Điền vào:** HKG_NTH_06, 44–53, 55, 58, 59, 61, 62 — blueprint wave 7 §Bảng quyết định trạng thái yêu cầu, BR-11, BR-12 · wave 7: HKG_NTH_06, HKG_NTH_44, HKG_NTH_45, HKG_NTH_46, HKG_NTH_47, HKG_NTH_48, HKG_NTH_49, HKG_NTH_50, HKG_NTH_51, HKG_NTH_52, HKG_NTH_53, HKG_NTH_55, HKG_NTH_58, HKG_NTH_59, HKG_NTH_62
- **Phát sinh:** blueprint wave 7 (sheet nth) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** Khảo sát UI 2026-10-09: panel Hỗ trợ (tiêu đề «Hỗ trợ», 4 tab «Tất cả / Chưa xử lý / Đang xử lý / Đã hoàn thành», rỗng «Chưa có yêu cầu hỗ trợ») của chu_tri không có nút tạo yêu cầu. Ai tạo yêu cầu hỗ trợ và từ đâu: (a) thanh_vien / khách mời bấm nút ở màn hình khác (vd icon trong phòng, trang chủ, menu)? (b) chỉ tạo qua API / hệ thống khác? (c) chu_tri không được tạo, chỉ xử lý? (d) bốn tab có phải chính là tập trạng thái yêu cầu (Chưa xử lý → Đang xử lý → Đã hoàn thành) không? PA1: mọi người tham gia phiên tạo từ nút trong phòng, chu_tri / ho_tro chỉ xử lý; bốn tab = bốn trạng thái. PA2: yêu cầu do hệ thống khác sinh, không có nút tạo trên web.
- **Ảnh hưởng:** 15 TC wave 7 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** BA / PO

### Q-HKG-269 · Khảo sát UI 2026-10-09
- **Điền vào:** HKG_NTH_06, 45, 49, 50, 51, 58, 59, 61 — blueprint wave 7 §Bảng quyết định vai trò · wave 7: HKG_NTH_06, HKG_NTH_45, HKG_NTH_49, HKG_NTH_50, HKG_NTH_51, HKG_NTH_58, HKG_NTH_59, HKG_NTH_61
- **Phát sinh:** blueprint wave 7 (sheet nth) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** Khảo sát UI 2026-10-09: ho_tro mở phiên «Công bố» chỉ thấy màn chờ (Thông tin, Nội dung, Tài liệu phiên họp, … «Tham gia phiên họp»), vào phòng thì thanh công cụ đáy chỉ có «logout» — không có panel Hỗ trợ; chu_tri, thu_ky vào được. ho_tro vào phòng và dùng panel Hỗ trợ bằng cách nào: (a) chỉ khi phiên «Đang diễn ra» (cần sửa L-02 trước)? (b) vào từ màn / menu khác? (c) có phải ho_tro cần được thêm vào phiên với vai trò «Người hỗ trợ» (đã dùng khi dựng) hay vai trò khác? PA1: ho_tro chỉ thấy panel khi phiên Đang diễn ra. PA2: ho_tro có màn xử lý yêu cầu riêng ngoài phòng họp.
- **Ảnh hưởng:** 8 TC wave 7 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** BA / Dev

### Q-HKG-270 · Vai trò «Hỗ trợ» (ho_tro) có được vào phòng họp khi phiên đang ở trạng thái «Công bố» khôn
- **Điền vào:** HKG_PQ_18, 19, 20, 21 (phần trong phòng đang Blocked) · wave 7: —
- **Phát sinh:** blueprint wave 7 (sheet pq) · QA ủy quyền bỏ cổng 2 (D-30) 2026-10-08
- **Vấn đề:** Vai trò «Hỗ trợ» (ho_tro) có được vào phòng họp khi phiên đang ở trạng thái «Công bố» không? Khảo sát 2026-10-09 (hai lượt): ho_tro chỉ thấy màn chờ (Thông tin, Nội dung, Tài liệu phiên họp, Phiếu lấy ý kiến, Thành phần tham dự, Tài liệu cá nhân, «Ủy quyền thay mặt», «Báo vắng», «Tham gia phiên họp»), thanh công cụ đáy chỉ có «logout»; chu_tri, thu_ky vào được cùng phiên. (a) Đúng thiết kế — Hỗ trợ không dự họp như người tham gia, quyền của Hỗ trợ trong phòng không áp dụng (các case ho_tro trong phòng bỏ khỏi phạm vi); (b) lỗi / chờ phiên chuyển «Đang diễn ra» (L-02: «Bắt đầu» không đổi trạng thái) hoặc cần gán thêm quyền; nếu (b), nêu điều kiện để ho_tro vào được phòng để chạy các case.
- **Ảnh hưởng:** 0 TC wave 7 — ghi nhận, chưa chấm phần phụ thuộc câu này
- **Cần ai:** BA / Dev

---

### Q-HKG-10 · Link Figma trên xlsx
- **Điền vào:** `README.md` §8 bảng Figma — điền link cho các dòng đang thiếu link trong xlsx
- **Tiến triển:** đã có snapshot B/C + mobile (`D-05` · `D-16`). QA 2026-08-21: **để khi có UI lên sẽ xem** — giữ treo, không chặn chạy smoke/checklist.
- **Ảnh hưởng:** nguồn «đã duyệt» chính thức trên xlsx vẫn thiếu link; assert bám snapshot + `decisions.md`
- **Cần ai:** QA khi UI sẵn · BA/designer nếu cần bổ sung xlsx
