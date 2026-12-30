# Câu hỏi chưa ai chốt — ELearning

Chốt được rồi thì chuyển sang `../decisions.md` (hoặc lấp `⚠` trong README) và **xoá khỏi đây** (`K-03`).

Mã `Q-EL-<nn>` đánh số liên tục, **không dùng lại**.

---

### Q-EL-01 · Tài khoản test theo từng vai trò (alias + quyền)
- **Phát sinh:** `Tong-quan` §2 liệt kê nhiều nhóm user; 2026-12-21 mới có 2 TK admin cổng nghiệp vụ
- **Đã có:** `admin_so_gddt` (cổng Sở) · `admin_dongkinh` (cổng Trung tâm) trong `account.md`
- **Còn thiếu:** quản trị đơn vị (`/organization`), UBND xã, thôn, GV/CTV tách vai trò, người dân, đoàn thẩm định, vận hành nền tảng
- **Điền vào:** `README.md` §2 — cột «Có tài khoản test chưa»; `account.md` (gitignore)
- **Ảnh hưởng:** case phân quyền / đúng vai trò → BLOCKED đến khi đủ TK
- **Cần ai trả lời:** PO / Dev / QA lead
- **Cập nhật 23/12:** QA 23/12: viết testcase trước, tài khoản tạo khi chạy test hoặc gửi sau.

---

### Q-EL-37 · `admin_dongkinh` không tải được chương trình, lớp, điểm học, hồ sơ tự đăng ký; không xem được lịch — thiếu quyền TK hay lỗi môi trường?
- **Phát sinh:** probe nhãn 21/12 `results/confirm-map-20261221/LABELS.json` — «Không tải được danh mục chương trình / danh sách lớp / hồ sơ» · «Bạn không có quyền xem lịch lớp»
- **Điền vào:** `account.md` · README §2 · §6 · case tổ chức lớp
- **Ảnh hưởng:** nhiều màn MVP BLOCKED với TK Trung tâm hiện có
- **Cần ai trả lời:** Dev / PO
- **Gộp Q-EL-23:** `admin_dongkinh` không xem được lượt người học / chỉ số TT 42; chỉ tiêu thôn báo lỗi tải — đây là phân quyền đúng hay thiếu quyền TK admin? · Ảnh hưởng thêm: case chỉ số 03 / khóa số liệu trên tenant Đông Kinh
- **Gộp Q-EL-31:** UC liên xã của Trung tâm (STT 29) nằm màn nào? Cổng TT menu «Lớp liên xã» báo dành cho cán bộ Sở · Ảnh hưởng thêm: không smoke/test được UC TT liên xã với TK hiện tại

---

### Q-EL-89 · Chỉ số 6: lớp nào vào mẫu số (nháp, hủy, chưa diễn ra) và lớp vắt hai năm thuộc năm nào?
- **Phát sinh:** STT 41; TT 42 «trong 01 năm»
- **Điền vào:** `decisions.md` · `README.md` §4.2
- **Ảnh hưởng:** CSTL_02, CSTL_03, CSTL_04, CSTL_05
- **Cần ai trả lời:** BA
- **Gộp câu trùng:** Chỉ số 6: tử số, mẫu số đếm lớp nào (chưa khai giảng, đã hủy, liên xã, vắt năm)? · Ảnh hưởng thêm: case tỉ lệ chỉ số 6
- **Còn hỏi (23/12):** Lớp liên xã do Sở tổ chức có tính vào chỉ số 6 của xã có học viên tham gia không? TT 42 không nói rõ.

---

### Q-EL-109 · SMS / Zalo OA / Tammi OA trên UAT có cấu hình không, kiểm kết quả gửi ở đâu? Nhắc lịch gửi trước buổi học bao lâu?
- **Phát sinh:** STT 37
- **Điền vào:** `account.md` · `README.md` §6
- **Ảnh hưởng:** HLT_14, HLT_15
- **Cần ai trả lời:** Dev / BA
- **Thu hẹp 23/12:** Đã chốt (D-31): thời điểm nhắc lịch ghi số đo. Còn hỏi Dev: kênh SMS / Zalo OA / Tammi OA trên UAT đã cấu hình chưa, kiểm kết quả ở đâu.

---

### Q-EL-142 · Tài khoản đoàn thẩm định đăng nhập ở domain nào, bằng cách nào; hết hạn lúc mấy giờ?
- **Phát sinh:** STT 59, 67 · D-13 chỉ nói TK Sở, xã, thôn, dân
- **Điền vào:** README §2 · §6
- **Ảnh hưởng:** case tài khoản thẩm định
- **Cần ai trả lời:** BA / Dev
- **Thu hẹp 23/12:** Đã chốt giờ hết hạn (D-34). Còn hỏi Dev: domain và cách đăng nhập.

---

### Q-EL-154 · Chu kỳ sao lưu, ai được khôi phục, có môi trường riêng để thử khôi phục không?
- **Phát sinh:** STT 107 · MVP Q8
- **Điền vào:** README §6
- **Ảnh hưởng:** case sao lưu, khôi phục
- **Cần ai trả lời:** Dev

---

### Q-EL-156 · Có xã / kỳ kiểm thử riêng để lập, gửi, xác nhận, trả lại hồ sơ minh chứng không; hồ sơ đã xác nhận hoàn tác / xóa bằng cách nào?
- **Phát sinh:** STT 56, 57, 107 · D-21 (chỉ người xác nhận được sửa) · review đợt 7
- **Điền vào:** `decisions.md`
- **Ảnh hưởng:** case lập / xác nhận hồ sơ (UB - Chỉ số và hồ sơ), QTDL_02
- **Cần ai trả lời:** Dev / QA lead

---

### Q-EL-157 · Cấu hình kênh gửi tin cấp tỉnh trên UAT: được đổi vào khung giờ nào, có tài khoản gửi thử riêng và cách khôi phục tài khoản đang kết nối không?
- **Phát sinh:** STT 106 · review đợt 7
- **Điền vào:** README §6
- **Ảnh hưởng:** QTCH_07
- **Cần ai trả lời:** Dev

---

### Q-EL-158 · Thông tư 105/2026 (hiệu lực 15/01/2027): Giám đốc Trung tâm là lãnh đạo UBND xã kiêm nhiệm, thêm vị trí Điều phối viên học tập cộng đồng. Hệ thống có thêm vai Điều phối viên không, một người hai vai (khóa số liệu và xác nhận hồ sơ) có được không?
- **Phát sinh:** TT 105/2026/TT-BGDĐT Điều 6, 8
- **Điền vào:** README §2
- **Ảnh hưởng:** phân quyền Trung tâm, khóa và xác nhận
- **Cần ai trả lời:** BA
- **Đề xuất:** thêm vai Điều phối viên; cho kiêm hai vai, lưu rõ vai lúc xác nhận.

---

### Q-EL-159 · CCCD và phiếu đồng ý thu ở bước / màn nào (đăng ký portal, app người dân, app cán bộ)? Vai nào xem được số điện thoại đầy đủ?
- **Phát sinh:** UI theo design 23/12 — blueprint_mbdan Q-NEW-DD-3 · blueprint_web Q-NEW-DW-14 · blueprint_mbtt Q-NEW-DT-18
- **Điền vào:** README §2 · §4; decisions.md
- **Ảnh hưởng:** UIWDN_07, UIDDK_12, UIDDK_13, UITHV_16, UITHV_31
- **Cần ai trả lời:** BA

---

### Q-EL-160 · Đăng ký lớp có phải chờ Trung tâm gọi xác nhận / duyệt (design: 2 ngày làm việc) hay vào lớp ngay? Chỗ có bị giữ trong lúc chờ? (D-22 chỉ nói tài khoản không cần duyệt; D-25 chỉ nói hết chỗ thì vào chờ)
- **Phát sinh:** UI theo design 23/12 — blueprint_web Q-NEW-DW-16 · blueprint_mbtt Q-NEW-DT-17
- **Điền vào:** README §4; decisions.md
- **Ảnh hưởng:** UIWDK_09, UIWDK_10, UIDLP_28, UITDK_01, UITDK_02
- **Cần ai trả lời:** BA

---

### Q-EL-161 · «Hạn đăng ký», «Học phí», «Lưu lớp học», «Thời hạn học» có trong phạm vi không? Hạn do ai đặt, có gồm ngày hạn, quá hạn thì sao; học phí có thu tiền không?
- **Phát sinh:** UI theo design 23/12 — blueprint_mbdan Q-NEW-DD-8 · blueprint_web Q-NEW-DW-15 · blueprint_mbtt Q-NEW-DT-11
- **Điền vào:** README §4; decisions.md
- **Ảnh hưởng:** UIWDK_07, UIWDK_08, UIWKH_18, UIDLP_21, UIDLP_22, UIDHT_21, UITKH_23
- **Cần ai trả lời:** BA

---

### Q-EL-162 · Màn «Đăng ký lớp học» (form) còn dùng không, mở từ đâu (quét QR)?
- **Phát sinh:** UI theo design 23/12 — blueprint_mbdan Q-NEW-DD-6
- **Điền vào:** README §4
- **Ảnh hưởng:** UIDLP_24, UIDLP_25, UIDLP_26, UIDLP_27, UIDLP_28, UIDLP_29, UIDLP_30
- **Cần ai trả lời:** BA

---

### Q-EL-163 · Người dân chỉ thấy lớp của thôn mình hay của cả Trung tâm?
- **Phát sinh:** UI theo design 23/12 — blueprint_mbdan Q-NEW-DD-7
- **Điền vào:** README §2 · §4
- **Ảnh hưởng:** UIDLP_12
- **Cần ai trả lời:** BA

---

### Q-EL-164 · App di động: một app chọn đơn vị cho mọi vai (kể cả Sở, thôn) hay tách theo domain như web (D-13)? Danh sách chọn hiện tỉnh nào là đúng?
- **Phát sinh:** UI theo design 23/12 — blueprint_mbdan Q-NEW-DD-9
- **Điền vào:** README §6; decisions.md
- **Ảnh hưởng:** UIDVA_07, UIDVA_10, UIDVA_13
- **Cần ai trả lời:** BA / Dev

---

### Q-EL-165 · Nhiều tài khoản trên một máy: ghi nhớ bao lâu, «Tùy chọn» gồm gì, đăng xuất áp cho tài khoản nào; có thay STT 155 «nhiều hồ sơ» không?
- **Phát sinh:** UI theo design 23/12 — blueprint_mbdan Q-NEW-DD-10
- **Điền vào:** README §4
- **Ảnh hưởng:** UIDVA_02, UIDCN_29, UIDCN_30, UIDCN_31, UIDCN_32
- **Cần ai trả lời:** BA

---

### Q-EL-166 · Cảnh báo tài khoản chưa có số điện thoại đang bị ẩn: lối vào xác thực SĐT ở đâu, xác thực / nhập OTP xong quay về màn nào?
- **Phát sinh:** UI theo design 23/12 — blueprint_mbdan Q-NEW-DD-11, Q-NEW-DD-1 (đích của luồng)
- **Điền vào:** README §4
- **Ảnh hưởng:** UIDDN_34, UIDDN_35, UIDDN_36, UIDCN_01, UIDCN_04, UIDCN_21
- **Cần ai trả lời:** BA

---

### Q-EL-167 · «Mỗi hộ trả lời 1 lần» có phải luật không, hộ xác định bằng gì; tỉ lệ khảo sát tính theo hộ hay người, mẫu số lấy từ đâu? (D-31 Q-EL-72 mới chốt cách chấm sàn khi trả lời nhiều lần)
- **Phát sinh:** UI theo design 23/12 — blueprint_mbdan Q-NEW-DD-12 · blueprint_mbtt Q-NEW-DT-20
- **Điền vào:** README §4; decisions.md
- **Ảnh hưởng:** UIDKS_19, UITKS_05, UITKS_29
- **Cần ai trả lời:** BA

---

### Q-EL-168 · Ô «Buổi đã học» có cộng bài video không?
- **Phát sinh:** UI theo design 23/12 — blueprint_mbdan Q-NEW-DD-14
- **Điền vào:** README §4
- **Ảnh hưởng:** UIDKQ_19
- **Cần ai trả lời:** BA

---

### Q-EL-169 · Design còn thiếu màn: thông báo, quét QR, làm bài kiểm tra, thông tin cá nhân, cỡ chữ, trợ giúp, chi tiết tin, yêu cầu dữ liệu, chứng nhận đã đạt, đề xuất chủ đề, tài liệu / địa điểm (web), gộp hồ sơ, tạo lớp, sửa hồ sơ, thêm học viên vào lớp, chọn / tải mẫu Excel, gia hạn / đóng khảo sát, khóa số liệu, chọn chương trình / khóa khi Sở tạo lớp. Bổ sung khi nào, hay chỉ làm trên web?
- **Phát sinh:** UI theo design 23/12 — blueprint_mbdan Q-NEW-DD-15 · blueprint_mbtt Q-NEW-DT-7 · blueprint_web Q-NEW-DW-17 · blueprint_mbsoxa Q-NEW-DS-6
- **Điền vào:** README §4 · §6
- **Ảnh hưởng:** UIWTC_07, UIDDK_21, UIDTC_24, UIDTC_27, UIDTC_29, UIDCN_09, UIDCN_10, UIDCN_11, UIDHT_19, UITLH_32
- **Cần ai trả lời:** BA / Design

---

### Q-EL-170 · Nút loa và «Nói thay vì gõ» đọc / nhận nội dung gì, bằng tiếng nào?
- **Phát sinh:** UI theo design 23/12 — blueprint_mbdan Q-NEW-DD-16
- **Điền vào:** README §4
- **Ảnh hưởng:** UIDKS_14
- **Cần ai trả lời:** BA

---

### Q-EL-171 · Học viên có được xem ảnh minh chứng buổi học không?
- **Phát sinh:** UI theo design 23/12 — blueprint_mbdan Q-NEW-DD-17
- **Điền vào:** README §2; decisions.md
- **Ảnh hưởng:** UIDHT_51
- **Cần ai trả lời:** BA

---

### Q-EL-172 · «Video bài giảng» có là hình thức thứ 4 không (STT 12 có 3 hình thức)? Tính vào chỉ số 6 thế nào?
- **Phát sinh:** UI theo design 23/12 — blueprint_mbtt Q-NEW-DT-1
- **Điền vào:** README §4; decisions.md
- **Ảnh hưởng:** UITQL_08, UITKH_12
- **Cần ai trả lời:** BA

---

### Q-EL-173 · Bài kiểm tra soạn ở khóa hay ở lớp; lớp có được đổi điều kiện hoàn thành của khóa không?
- **Phát sinh:** UI theo design 23/12 — blueprint_mbtt Q-NEW-DT-3
- **Điền vào:** README §4
- **Ảnh hưởng:** UITKH_40, UITKQ_22, UITKQ_23
- **Cần ai trả lời:** BA

---

### Q-EL-174 · «Nội dung buổi học» sửa ở một buổi có hiệu lực cho riêng lớp đó hay cả khóa?
- **Phát sinh:** UI theo design 23/12 — blueprint_mbtt Q-NEW-DT-4
- **Điền vào:** README §4
- **Ảnh hưởng:** UITBH_10
- **Cần ai trả lời:** BA

---

### Q-EL-175 · Công bố khóa / lớp làm ở đâu trên app cán bộ; «Lưu nháp» bắt buộc những trường nào?
- **Phát sinh:** UI theo design 23/12 — blueprint_mbtt Q-NEW-DT-5
- **Điền vào:** README §4
- **Ảnh hưởng:** UITKH_07, UITKH_31
- **Cần ai trả lời:** BA

---

### Q-EL-176 · Câu hỏi kiểm tra nhanh trong bài đánh dấu đáp án đúng ở đâu?
- **Phát sinh:** UI theo design 23/12 — blueprint_mbtt Q-NEW-DT-6
- **Điền vào:** README §4
- **Ảnh hưởng:** UITKH_55
- **Cần ai trả lời:** BA

---

### Q-EL-177 · Số buổi lệch số khóa quy định, hoặc kết thúc lớp khi chưa đủ buổi: chặn hay chỉ cảnh báo?
- **Phát sinh:** UI theo design 23/12 — blueprint_mbtt Q-NEW-DT-8
- **Điền vào:** README §4; decisions.md
- **Ảnh hưởng:** UITLH_09, UITLH_14
- **Cần ai trả lời:** BA

---

### Q-EL-178 · Liên kết phòng học trực tuyến bắt buộc nhập hay hệ thống tự tạo?
- **Phát sinh:** UI theo design 23/12 — blueprint_mbtt Q-NEW-DT-9
- **Điền vào:** README §4
- **Ảnh hưởng:** UITLH_29
- **Cần ai trả lời:** BA / Dev

---

### Q-EL-179 · «Mục tiêu 80%» chuyên cần lấy từ đâu, có cấu hình không?
- **Phát sinh:** UI theo design 23/12 — blueprint_mbtt Q-NEW-DT-10 · blueprint_mbsoxa Q-NEW-DS-13
- **Điền vào:** README §4; decisions.md
- **Ảnh hưởng:** UITQL_11, UISDQL_20
- **Cần ai trả lời:** BA

---

### Q-EL-180 · Mất mạng thì học viên tự quét QR điểm danh được không (lưu lượt rồi tự gửi)?
- **Phát sinh:** UI theo design 23/12 — blueprint_mbtt Q-NEW-DT-15
- **Điền vào:** README §4
- **Ảnh hưởng:** UITDD_18
- **Cần ai trả lời:** BA / Dev

---

### Q-EL-181 · «Hoàn tất điểm danh»: người chưa đánh dấu có ghi Vắng không? Đi muộn / Về sớm nhập ở đâu?
- **Phát sinh:** UI theo design 23/12 — blueprint_mbtt Q-NEW-DT-16
- **Điền vào:** README §4; decisions.md
- **Ảnh hưởng:** UITDD_19
- **Cần ai trả lời:** BA

---

### Q-EL-182 · Màn Tổng quan / danh sách xã (Sở), Tổng quan / Chỉ số (xã) trên mobile có chọn được năm học hay chỉ hiển thị?
- **Phát sinh:** UI theo design 23/12 — blueprint_mbsoxa Q-NEW-DS-1
- **Điền vào:** README §4
- **Ảnh hưởng:** UISC_06
- **Cần ai trả lời:** BA / Design

---

### Q-EL-183 · Chỉ số 3 hiển thị «%» (TT 42) hay «lượt/100 người» (design)?
- **Phát sinh:** UI theo design 23/12 — blueprint_mbsoxa Q-NEW-DS-3
- **Điền vào:** decisions.md
- **Ảnh hưởng:** UISXA_22, UISXCS_10, UISXCS_14
- **Cần ai trả lời:** BA

---

### Q-EL-184 · Sở vào phòng lớp liên xã trên mobile từ đâu (design không có nút)?
- **Phát sinh:** UI theo design 23/12 — blueprint_mbsoxa Q-NEW-DS-4
- **Điền vào:** README §4
- **Ảnh hưởng:** UISLL_26
- **Cần ai trả lời:** BA / Design

---

### Q-EL-185 · Phát một chiều khi nhiều điểm là «tự áp dụng» (khóa lựa chọn) hay chỉ «đề xuất»?
- **Phát sinh:** UI theo design 23/12 — blueprint_mbsoxa Q-NEW-DS-7
- **Điền vào:** decisions.md
- **Ảnh hưởng:** UISTAO_12
- **Cần ai trả lời:** BA

---

### Q-EL-186 · Chọn điểm cho lớp liên xã có mặc định chọn hết không; điểm chưa khai báo thiết bị có được mời không?
- **Phát sinh:** UI theo design 23/12 — blueprint_mbsoxa Q-NEW-DS-8
- **Điền vào:** README §4
- **Ảnh hưởng:** UISCD_03, UISCD_15
- **Cần ai trả lời:** BA

---

### Q-EL-187 · «Lượt tăng so với năm trước» của xã có bằng tổng chênh lệch các thôn (cùng kỳ) không?
- **Phát sinh:** UI theo design 23/12 — blueprint_mbsoxa Q-NEW-DS-9
- **Điền vào:** README §4.2; decisions.md
- **Ảnh hưởng:** UISXTQ_10, UISXCS_13
- **Cần ai trả lời:** BA

---

### Q-EL-188 · «Gửi đề nghị mở lớp cho Trung tâm» có thuộc phạm vi không, ai nhận, xem ở đâu, có API chưa?
- **Phát sinh:** UI theo design 23/12 — blueprint_mbsoxa Q-NEW-DS-10
- **Điền vào:** README §4; decisions.md
- **Ảnh hưởng:** UISXCS_16, UISXCS_17, UISXCS_18, UISAU_06
- **Cần ai trả lời:** BA / Dev

---

### Q-EL-189 · Cán bộ thôn vào màn Quản lý điểm học tập từ đâu; lớp sắp mở và danh sách học viên (STT 137) nằm ở màn nào?
- **Phát sinh:** UI theo design 23/12 — blueprint_mbsoxa Q-NEW-DS-12
- **Điền vào:** README §4
- **Ảnh hưởng:** UISDQL_01, UISDQL_02
- **Cần ai trả lời:** Design / BA

---

### Q-EL-190 · «Bộ lọc khác» ở 3 lưới quản trị gồm những ô nào (design không vẽ)?
- **Phát sinh:** UI theo design 23/12 — blueprint_web Q-NEW-DW-3
- **Điền vào:** README §4
- **Ảnh hưởng:** UIWL_13
- **Cần ai trả lời:** BA / Design

---

### Q-EL-191 · Có khóa số liệu hàng loạt không; lớp «Cần kiểm tra» trong lô ghi lý do chung hay từng lớp?
- **Phát sinh:** UI theo design 23/12 — blueprint_web Q-NEW-DW-4
- **Điền vào:** README §4; decisions.md
- **Ảnh hưởng:** UIWL_15, UIWL_17
- **Cần ai trả lời:** BA

---

### Q-EL-192 · Mời tài khoản: «Chờ kích hoạt», gửi lại lời mời, «Xem lý do» tạm khóa có trong phạm vi không?
- **Phát sinh:** UI theo design 23/12 — blueprint_web Q-NEW-DW-6
- **Điền vào:** README §2
- **Ảnh hưởng:** UIWA_04, UIWA_05, UIWA_06
- **Cần ai trả lời:** BA

---

### Q-EL-193 · Đổi quyền có hiệu lực ở lần đăng nhập kế tiếp (design). Thu hồi quyền / khóa tài khoản có cắt ngay phiên đang mở không?
- **Phát sinh:** UI theo design 23/12 — blueprint_web Q-NEW-DW-7
- **Điền vào:** README §2; decisions.md
- **Ảnh hưởng:** UIWA_07
- **Cần ai trả lời:** BA / Dev

---

### Q-EL-194 · AdminCenter (nhánh tỉnh, tenant) có trong phạm vi đợt này không? Domain, tài khoản? «Chờ giao quyền» đếm gì?
- **Phát sinh:** UI theo design 23/12 — blueprint_web Q-NEW-DW-8
- **Điền vào:** README §2 · §6; account.md (gitignore)
- **Ảnh hưởng:** UIWK_24, UIWK_25, UIWAC_01, UIWAC_02, UIWAC_03, UIWAC_04, UIWAC_05, UIWAC_06, UIWAC_07, UIWAC_08, UIWAC_09
- **Cần ai trả lời:** PO / Dev

---

### Q-EL-195 · «Tìm kiếm trên trang» / «Tìm kiếm» ở cổng công khai mở gì, tìm trong phạm vi nào?
- **Phát sinh:** UI theo design 23/12 — blueprint_web Q-NEW-DW-11
- **Điền vào:** README §4
- **Ảnh hưởng:** UIWPK_07, UIWSO_13
- **Cần ai trả lời:** BA / Design

---

### Q-EL-196 · Nhãn «Đạt Trung tâm học tập số» trên cổng Sở lấy từ đâu (kỳ nào, đã xác nhận hay tạm tính)?
- **Phát sinh:** UI theo design 23/12 — blueprint_web Q-NEW-DW-21
- **Điền vào:** README §4.2
- **Ảnh hưởng:** UIWSO_09
- **Cần ai trả lời:** BA

---

### Q-EL-197 · Câu thông báo lỗi chính xác khi bỏ trống từng trường bắt buộc là gì?
- **Phát sinh:** R-99 28/12 — blueprint_r97_r99_20261228
- **Điền vào:** decisions.md
- **Ảnh hưởng:** chỉ phần câu chữ; việc có lỗi và không lưu vẫn chấm. Case ELR99 bỏ trống và các case cũ đã sửa R-99
- **Cần ai trả lời:** BA / Dev

---

### Q-EL-198 · Cổng công khai và cổng Sở đổi bố cục ở những độ rộng nào?
- **Phát sinh:** R-98 28/12 — blueprint_r97_r99_20261228
- **Điền vào:** decisions.md · README §4
- **Ảnh hưởng:** BVA breakpoint cổng công khai ⚠0; dùng ET-R98-01
- **Cần ai trả lời:** BA / Design

---

### Q-EL-199 · Thiết bị mục tiêu, trình duyệt hỗ trợ, app có khóa hướng dọc không, có PWA không?
- **Phát sinh:** R-98 28/12 — blueprint_r97_r99_20261228
- **Điền vào:** README §6; decisions.md
- **Ảnh hưởng:** oracle responsive đo theo D-31
- **Cần ai trả lời:** BA / Dev

---

### Q-EL-200 · Tổng hợp «Cộng đồng học tập» cấp xã gồm những chỉ tiêu nào và có theo kỳ đang lọc không?
- **Phát sinh:** Xuất tệp 28/12 — blueprint_xuat_tep_20261228
- **Điền vào:** decisions.md
- **Ảnh hưởng:** ELX_23, ELX_24, ELX_25, ELX_41, ELX_42
- **Cần ai trả lời:** BA
