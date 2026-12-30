# Quyết định đã chốt — ELearning

Agent bắt buộc đọc trước khi làm (`K-04`). Chưa ai chốt thì thuộc `pending/`.

---

### D-01 · Tên thư mục repo là ELearning
- **Chốt:** 2026-12-15 · QA (Trang) — init dự án
- **Kết luận:** folder = `projects/ELearning/`. Tên sản phẩm: «Trung tâm học tập số» / e-learning.
- **Ảnh hưởng:** `bug-routing.yml`, mã câu hỏi `Q-EL-*`, đường dẫn báo cáo.

### D-05 · Giai đoạn hiện tại = tìm hiểu tài liệu, chưa có hệ để xem
- **Chốt:** 2026-12-15 · QA (Trang)
- **Kết luận:** Dev mới bắt đầu; **chưa có bản dựng / URL**. QA làm task tìm hiểu dự án (đọc doc,
  nắm luồng, gom `pending/`). **Không** gen TC hàng loạt, **không** chạy test, **không** ép cung cấp
  account/BASE_URL cho đến khi có môi trường.
- **Ảnh hưởng:** README §0 · §6 · §10–11; Q-EL-01…03, 07–08 giữ treo nhưng không chặn việc đọc doc.
- **Hết hiệu lực phần «chưa có URL»:** 2026-12-21 · xem D-07. Phần «chưa gen TC / chưa batch ghi» vẫn giữ đến khi chốt mutate + phạm vi.

### D-07 · Môi trường thử 2 tenant + 2 TK admin cổng nghiệp vụ
- **Chốt:** 2026-12-21 · QA (Phuong) cung cấp URL/TK · smoke chỉ đọc
- **Kết luận:** Sở `elearning-so-gddt` + portal Sở; Đông Kinh `elearning-dongkinh` + portal Đông Kinh.
  SSO `authserver-qctech.ddns.net`. `admin_so_gddt` → cổng Sở; `admin_dongkinh` → cổng Trung tâm.
  Hai TK này không vào `/organization`. Cấp môi trường / mutate / dữ liệu thật chưa chốt.
- **Nguồn:** `results/env-probe-20261221/ENV-SMOKE.md`
- **Ảnh hưởng:** README §2 · §6 · §10; Q-EL-01/02/03/17 còn phần chưa trả lời đủ.

### D-06 · ADO project / team log bug
- **Chốt:** 2026-12-15 · QA (Trang) — đóng Q-EL-09
- **Kết luận:** `adoProject: E-Learning` · `adoTeam: E-Learning Team` · Iteration path
  `E-Learning\Sprint 1` (từ URL taskboard). Area path: chưa khai (dùng mặc định ADO).
- **Nguồn:** https://dev.azure.com/bpn25106/E-Learning/_sprints/taskboard/E-Learning%20Team/E-Learning/Sprint%201
- **Ảnh hưởng:** `cau-hinh-ado/bug-routing.yml` · `ado-sprints.yml` · README §9
- **Bổ sung:** 2026-12-28 · Area path và query log bug theo D-36.

### D-02 · Một học viên có mặt ≥1 buổi trong lớp đủ điều kiện = 1 lượt
- **Chốt:** 2026-12-07 · BA (Ngô Thị Hoài) — MVP Q2 «Điều chỉnh» → rà soát Đồng ý
- **Kết luận:** «Chỉ cần đi học 1 buổi là tính 1 lượt.» Không cần «khóa lớp cho học viên» theo nghĩa cũ của câu hỏi.
- **Nguồn:** `docs/MVP-Phan-tich-nghiep-vu.xlsx` sheet «Câu hỏi về nghiệp vụ» Q2
- **Ảnh hưởng:** expected case điểm danh / sinh lượt; vẫn còn mở: chặn khóa khi còn buổi chưa điểm danh (đề xuất PRD).

### D-03 · Mốc nguồn lượt: ngày kết thúc lớp vs ngày bắt đầu dùng phần mềm
- **Chốt:** 2026-12-07 · BA — MVP Q3 «Xác nhận»
- **Kết luận:** Lấy ngày kết thúc lớp. Kết thúc **trước** ngày bắt đầu dùng hệ thống → nguồn nhập tay. Kết thúc **đúng hoặc sau** ngày bắt đầu dùng hệ thống → nguồn hệ thống (kể cả đã khai giảng sổ giấy). Chặn khoảng nhập tay chồng nguồn.
- **Nguồn:** MVP Q3
- **Ảnh hưởng:** case nhập lượt lịch sử / lớp biên giao.

### D-04 · Stack & tổ chức dữ liệu PA3 (theo tài liệu tổng quan — chưa verify trên hệ)
- **Chốt:** theo tài liệu init 2026-12-15 — chưa phải xác nhận chạy thật
- **Kết luận tài liệu:** AdminCenter React · web Orchard Core · API ABP · PostgreSQL · SSO cán bộ · Flutter sau. PA3: mỗi tỉnh nhiều tenant/vùng theo nhóm nghiệp vụ.
- **Nguồn:** `docs/Tong-quan-ve-he-thong.docx` §4
- **Ảnh hưởng:** giả định kỹ thuật khi viết case; lệch hệ thật → ghi pending, không sửa silent.

### D-08 · Confirm nhóm phát triển 2026-12-21 — ghi nhận, chưa thành expected khi còn lệch
- **Chốt ghi nhận:** 2026-12-21 · QA (Phuong) tổng hợp nhóm chat team
- **Nguồn:** `docs/NGHIEP-VU-CONFIRM-20261221.md`
- **Đã ghi nhận từ nhóm (chưa đóng nếu còn lệch tài liệu/hệ):**
  1. Học trực tuyến dùng LiveKit; TT tạo lịch + phòng; HV vào bằng nút trên lịch hoặc link; ABP kiểm quyền/ghi danh/giờ buổi rồi cấp token; HV xem video, nghe giảng, hỏi bằng văn bản.
  2. UC Trung tâm lớp liên xã = nội dung danh mục STT 29.
  3. UC thôn liên xã = kết nối điểm + điểm danh tại chỗ; lượt về xã/thôn HV.
  4. UC Sở liên xã = GV cấp tỉnh, nhiều xã, phát một chiều khi nhiều điểm; lượt về xã/thôn HV.
  5. Điểm «UC thôn = chức năng 146» — QA (Phuong) 21/12 chiều: **nhầm số, bỏ qua**. Đóng Q-EL-24. UC thôn liên xã lấy nội dung điểm 3.
  6. TT con Sở; 1 xã 1 TT; thôn con TT — lệch MVP Q10 liên tỉnh → Q-EL-38; UBND xã chưa nói lại → Q-EL-36.
  7. Dân đăng ký TK ở TT hoặc thôn.
  8. 1 thôn = 1 điểm học — QA (Phuong) chốt 21/12 chiều; ảnh cây trên đĩa **sai**, cần gửi lại. Đóng Q-EL-25. Còn hỏi điểm của Trung tâm / STT 5 → Q-EL-32.
  9. Đăng ký TK dân cần cán bộ xác nhận; bypass OTP **chỉ trên môi trường test** — chốt 21/12 chiều. Còn hỏi expected khi OTP đã bật trên bản giao → Q-EL-30.
  10. Từ vựng Chương trình / chương trình học / khóa học / lớp — **chưa đủ rõ**, hệ vẫn menu «Chương trình, chủ đề» → Q-EL-26.
- **Ảnh hưởng:** README §3–5; **không gen TC** đến khi BA/Dev điền Excel confirm (file duy nhất trong `pending/`).
- **Không sửa** danh mục/tổng quan/ảnh gốc theo chat.

### D-09 · Một thôn = một điểm học
- **Chốt:** 2026-12-21 · QA (Phuong) sau trao đổi team — «cây đang sai, đúng là 1 thôn = 1 điểm học»
- **Kết luận:** Thôn/bản/tổ dân phố và điểm học của thôn **là một**. Không còn cấp Điểm học tập A1/A2 dưới thôn. Ảnh `docs/Mô hình cây tổ chức.jpg` trên đĩa **sai** so với chốt này; chờ team gửi ảnh đã sửa. **Không** tự vẽ lại / sửa file ảnh gốc.
- **Nguồn:** confirm nhóm điểm 8 · chat QA 21/12 18:07 · hệ Đông Kinh 21/12 «Mỗi thôn là một điểm học»
- **Ảnh hưởng:** README §4.4 · §5; đóng Q-EL-25. Còn mở: «Điểm học tập trung tâm» và STT 5 — Q-EL-32.

### D-10 · Số 146 trong confirm nhóm là nhầm — bỏ qua
- **Chốt:** 2026-12-21 · QA (Phuong) — «cái 146 thì chắc nhầm, bỏ qua cái đó»
- **Kết luận:** Không dùng «UC thôn = chức năng 146» làm expected. UC thôn liên xã lấy **nội dung điểm 3** (kết nối điểm thôn vào lớp liên xã; điểm danh tại chỗ; lượt về xã/thôn HV). Map STT khi viết TC: bám danh mục 83 web / 148 mobile cho liên xã thôn; 82 / 146 là lớp **kết hợp**, không phải UC đang hỏi.
- **Nguồn:** chat QA 21/12 18:07 · `docs/_extract/danh-muc-chuc-nang.md` STT 82/83/146/148
- **Ảnh hưởng:** README §4.6; đóng Q-EL-24.

### D-11 · Bypass OTP chỉ trên môi trường test
- **Chốt:** 2026-12-21 · QA (Phuong) — «30. chỉ môi trường test»
- **Kết luận:** Khi chưa có OTP/SMS, **chỉ môi trường test** được bypass. Bản giao / production **không** bypass. Expected khi OTP đã bật (mã sai, hết hạn, gửi lại) vẫn hỏi — Q-EL-30 thu hẹp.
- **Nguồn:** confirm nhóm điểm 9 · chat QA 21/12 18:07
- **Ảnh hưởng:** README §4.7; case auth dân trên môi trường hiện tại được phép đi tiếp khi OTP chưa có.

### D-12 · Phạm vi đợt test
- **Chốt:** 2026-12-23 · đóng Q-EL-28, Q-EL-14
- **Kết luận:** Test hết chức năng trong `docs/Danh-muc-chuc-nang.xlsx` (bản này là căn cứ phạm vi), gồm LiveKit, liên xã, tài khoản dân.
- **Nguồn:** docs/_archive/cau-hoi-20261223/Cau-hoi-BA-Dev-confirm_ghep-lai.xlsx

### D-13 · Môi trường
- **Chốt:** 2026-12-23 · đóng Q-EL-02, Q-EL-03, Q-EL-07, Q-EL-08, Q-EL-17, Q-EL-34
- **Kết luận:** UAT, chỉ có dữ liệu mẫu, được tạo dữ liệu kiểm thử (prefix `QA-AUTOTEST`, dọn sau case). Hiện chỉ 4 domain (admin Sở, portal Sở, admin Trung tâm, portal Trung tâm); bàn giao sẽ trỏ domain khác. UBND xã, thôn, người dân đăng nhập qua domain Trung tâm; domain Sở chỉ TK Sở.
- **Nguồn:** docs/_archive/cau-hoi-20261223/Cau-hoi-BA-Dev-confirm_ghep-lai.xlsx

### D-14 · Portal
- **Chốt:** 2026-12-23 · đóng Q-EL-21, Q-EL-22
- **Kết luận:** Đơn vị đúng là Phường Đông Kinh (header «Xã Tân Lập» là bug). Số liệu portal là dữ liệu mẫu, không assert.
- **Nguồn:** docs/_archive/cau-hoi-20261223/Cau-hoi-BA-Dev-confirm_ghep-lai.xlsx

### D-15 · Cây tổ chức và điểm học
- **Chốt:** 2026-12-23 · đóng Q-EL-36, Q-EL-32
- **Kết luận:** Sở → Trung tâm (UBND tương ứng) → Thôn → Dân. Một Trung tâm dạy được cho nhiều xã. «Điểm học tập trung tâm» là điểm riêng, cho điền địa điểm.
- **Nguồn:** docs/_archive/cau-hoi-20261223/Cau-hoi-BA-Dev-confirm_ghep-lai.xlsx

### D-16 · Chương trình / khóa học / lớp
- **Chốt:** 2026-12-23 · đóng Q-EL-26
- **Kết luận:** Ba tầng: Chương trình (vd xóa mù chữ 2026) → Khóa học (vd đánh vần) → Lớp (vd buổi tối). Giữ cả ba.
- **Nguồn:** docs/_archive/cau-hoi-20261223/Cau-hoi-BA-Dev-confirm_ghep-lai.xlsx

### D-17 · Sinh lượt
- **Chốt:** 2026-12-23 · đóng Q-EL-56, Q-EL-33, Q-EL-10
- **Kết luận:** Có mặt ≥1 buổi là tính lượt ngay khi lớp mới mở, KHÔNG cần khóa lớp. Không phân loại / cờ chương trình để tính lượt (hệ đang chỉ sinh lượt cho chương trình «Tính vào chỉ số» là lệch).
- **Nguồn:** docs/_archive/cau-hoi-20261223/Cau-hoi-BA-Dev-confirm_ghep-lai.xlsx; QA Phuong phản hồi chat 23/12

### D-18 · Đơn vị lượt
- **Chốt:** 2026-12-23 · đóng Q-EL-43
- **Kết luận:** Học 2 lớp = 2 lượt. Ngoài độ tuổi không vào chỉ số. Lượt tính về xã của học viên. Lớp liên xã: ba khái niệm (điểm danh thôn, LiveKit, lượt) giữ cả, không cộng trùng.
- **Nguồn:** docs/_archive/cau-hoi-20261223/Cau-hoi-BA-Dev-confirm_ghep-lai.xlsx

### D-19 · Điểm danh
- **Chốt:** 2026-12-23 · đóng Q-EL-39, Q-EL-53
- **Kết luận:** Trạng thái: Có mặt / Vắng / Đi muộn / Về sớm; muộn và sớm vẫn tính lượt. Mỗi buổi một phiếu: học viên tự tick, giáo viên thấy, được bỏ tick hoặc tick hộ.
- **Nguồn:** docs/_archive/cau-hoi-20261223/Cau-hoi-BA-Dev-confirm_ghep-lai.xlsx

### D-20 · Kết thúc và khóa lớp
- **Chốt:** 2026-12-23 · đóng Q-EL-40, Q-EL-05, Q-EL-52, Q-EL-42
- **Kết luận:** Giáo viên Trung tâm kết thúc lớp. Ban giám đốc (gồm Phó GĐ) khóa. Còn buổi chưa điểm danh vẫn khóa được. Dấu «Cần kiểm tra» chỉ cảnh báo, khóa được, ghi lý do. Cán bộ Trung tâm khóa lớp liên xã. Sau khóa sửa được, bắt buộc ghi lý do.
- **Nguồn:** docs/_archive/cau-hoi-20261223/Cau-hoi-BA-Dev-confirm_ghep-lai.xlsx

### D-21 · Số liệu gốc và chỉ số
- **Chốt:** 2026-12-23 · đóng Q-EL-41, Q-EL-59, Q-EL-54, Q-EL-58, Q-EL-50, Q-EL-13, Q-EL-20
- **Kết luận:** Ban giám đốc Trung tâm nhập được cả dân số và lượt lịch sử. Không bắt buộc minh chứng. Chỉ lãnh đạo xã xác nhận; chỉ người xác nhận được sửa số đã xác nhận. Thiếu số liệu hiện «-». Ngưỡng nhóm xã cấu hình bằng danh mục. KPI 25% trên list lớp là chỉ số 6.
- **Nguồn:** docs/_archive/cau-hoi-20261223/Cau-hoi-BA-Dev-confirm_ghep-lai.xlsx; QA Phuong phản hồi chat 23/12

### D-22 · Tài khoản người dân
- **Chốt:** 2026-12-23 · đóng Q-EL-29, Q-EL-19, Q-EL-16
- **Kết luận:** Dân tự tạo tài khoản, xác minh OTP, dùng được ngay, KHÔNG cần Trung tâm phê duyệt. Dân tự đăng ký khóa / lớp; cán bộ xã, thôn đăng ký hộ được. Chỉ OTP, chưa VNeID. Thay confirm nhóm 21/12 điểm 9 (phần cán bộ xác nhận).
- **Nguồn:** docs/_archive/cau-hoi-20261223/Cau-hoi-BA-Dev-confirm_ghep-lai.xlsx; QA Phuong phản hồi chat 23/12

### D-23 · Cán bộ thôn
- **Chốt:** 2026-12-23 · đóng Q-EL-46
- **Kết luận:** Không tạo lớp; sửa được lịch học và phải gửi Trung tâm duyệt; thấy được tất cả học viên.
- **Nguồn:** docs/_archive/cau-hoi-20261223/Cau-hoi-BA-Dev-confirm_ghep-lai.xlsx

### D-24 · Vai trò Trung tâm
- **Chốt:** 2026-12-23 · đóng Q-EL-57, Q-EL-47
- **Kết luận:** Cán bộ Trung tâm cũng được tạo/sửa hồ sơ học viên. Trung tâm công bố lớp; lớp kết thúc / đã khóa không hiện trên portal.
- **Nguồn:** docs/_archive/cau-hoi-20261223/Cau-hoi-BA-Dev-confirm_ghep-lai.xlsx

### D-25 · Ghi danh
- **Chốt:** 2026-12-23 · đóng Q-EL-48
- **Kết luận:** Hết chỗ thì tự đưa người đăng ký thừa vào danh sách chờ. Đã đăng ký lớp đó thì chặn đăng ký lại (kể cả cán bộ thêm hộ).
- **Nguồn:** docs/_archive/cau-hoi-20261223/Cau-hoi-BA-Dev-confirm_ghep-lai.xlsx

### D-26 · Trùng lịch
- **Chốt:** 2026-12-23 · đóng Q-EL-49
- **Kết luận:** Chặn trùng hết (cùng lớp, cùng điểm, cùng giáo viên, cùng học viên).
- **Nguồn:** QA Phuong phản hồi chat 23/12 (QA ghi «4», agent hiểu là Q-EL-49; QA đã xác nhận đúng ngày 23/12)

### D-27 · Hồ sơ trùng và tài khoản xã
- **Chốt:** 2026-12-23 · đóng Q-EL-51, Q-EL-55
- **Kết luận:** Hồ sơ trùng = trùng CCCD. Tài khoản xã tạo không cần tỉnh duyệt.
- **Nguồn:** docs/_archive/cau-hoi-20261223/Cau-hoi-BA-Dev-confirm_ghep-lai.xlsx

### D-28 · LiveKit
- **Chốt:** 2026-12-23 · đóng Q-EL-27
- **Kết luận:** Video tương tác trực tuyến, khung chat, chia sẻ màn hình, ghi hình, giơ tay phát biểu, bật/tắt camera và mic.
- **Nguồn:** docs/_archive/cau-hoi-20261223/Cau-hoi-BA-Dev-confirm_ghep-lai.xlsx

### D-29 · Chốt theo chuẩn kỹ thuật công khai
- **Chốt:** 2026-12-23 · đóng Q-EL-30, Q-EL-64, Q-EL-70, Q-EL-104, Q-EL-106, Q-EL-148
- **Người chốt:** QA Phuong ủy quyền 23/12 («ok làm đi», lọc theo R-86). Agent tự chốt, BA/Dev có quyền lật.
- **Nguồn:** NIST SP 800-63B https://pages.nist.gov/800-63-3/sp800-63b.html · OWASP File Upload và Authorization Cheat Sheet https://cheatsheetseries.owasp.org · RFC 5545 §3.6.1 · RFC 9110 §15.5
- **Kết luận:**
  - Q-EL-30: OTP: mã sai, mã để trống bị từ chối; mã đã dùng không dùng lại được; mã quá 10 phút bị từ chối; thử sai liên tục phải bị giới hạn. Số giây gửi lại và số lần thử: ghi số đo, không chấm. Môi trường test đang bypass (D-11) thì Not test.
  - Q-EL-64: Hai buổi liền kề (kết thúc = bắt đầu) KHÔNG tính là trùng (giờ kết thúc không bao gồm, RFC 5545).
  - Q-EL-70: Cấp lại thẻ thì mã QR cũ phải hết hiệu lực (thu hồi authenticator, NIST 800-63B). Chức năng khóa thẻ riêng không có trong danh mục: không test.
  - Q-EL-104: Tải tệp: chỉ nhận loại tệp trong danh sách cho phép, từ chối tệp thực thi, có giới hạn dung lượng (OWASP File Upload). Định dạng, dung lượng, trường bắt buộc lấy theo UI; con số không có trong spec thì ghi số đo, không chấm.
  - Q-EL-106: Tài liệu đã xóa: đường dẫn cố định trả trang không tìm thấy / đã gỡ (404 hoặc 410), không trả nội dung tệp. Thay tệp: cùng đường dẫn trả tệp mới.
  - Q-EL-148: Tệp âm thanh cho loa: chỉ nhận tệp âm thanh, từ chối tệp khác (OWASP File Upload); định dạng và dung lượng cụ thể ghi theo UI, không chấm.

### D-30 · Suy ra từ quyết định và danh mục đã có
- **Chốt:** 2026-12-23 · đóng Q-EL-15, Q-EL-60, Q-EL-80, Q-EL-90, Q-EL-102, Q-EL-116, Q-EL-132, Q-EL-149
- **Người chốt:** QA Phuong ủy quyền 23/12 («ok làm đi», lọc theo R-86). Agent tự chốt, BA/Dev có quyền lật.
- **Nguồn:** decisions D-02, D-12, D-14, D-17, D-18, D-23, D-26 · docs/Danh-muc-chuc-nang.xlsx
- **Kết luận:**
  - Q-EL-15: Mobile thuộc phạm vi (D-12: toàn bộ danh mục). Sinh case khi có bản dựng.
  - Q-EL-60: Lượt = có mặt ≥1 buổi (D-02, D-17): bỏ tick buổi có mặt duy nhất thì lượt bị trừ.
  - Q-EL-80: Thôn chỉ cập nhật dữ liệu thôn mình (STT 103): dòng nhập thuộc thôn khác không được ghi vào thôn khác; hệ từ chối dòng hay xử lý cách khác thì ghi nhận.
  - Q-EL-90: Số lớp chỉ số 6 cần tổ chức thêm là k nhỏ nhất sao cho (M+k)/(N+k) ≥ ngưỡng p, vì lớp tổ chức thêm cũng vào mẫu số.
  - Q-EL-102: Bảng trắng và chế độ đường truyền yếu thuộc phạm vi (STT 26, D-12); không có trên bản giao thì ghi Spec mismatch.
  - Q-EL-116: Số liệu portal trên UAT là dữ liệu mẫu, không chấm giá trị (D-14).
  - Q-EL-132: Báo cáo hoạt động tính cả người ngoài độ tuổi 15–60 (D-18 chỉ loại khỏi chỉ số; STT 44 lọc theo độ tuổi).
  - Q-EL-149: Cán bộ thôn xem được học viên thôn khác (D-23) nhưng không sửa được (STT 103).

### D-31 · Chi tiết UI và con số spec không nêu: đo, không chấm, không hỏi
- **Chốt:** 2026-12-23 · đóng Q-EL-35, Q-EL-62, Q-EL-63, Q-EL-66, Q-EL-69, Q-EL-72, Q-EL-75, Q-EL-76, Q-EL-78, Q-EL-79, Q-EL-83, Q-EL-86, Q-EL-91, Q-EL-92, Q-EL-95, Q-EL-97, Q-EL-98, Q-EL-111, Q-EL-112, Q-EL-115, Q-EL-118, Q-EL-124, Q-EL-128, Q-EL-134, Q-EL-137, Q-EL-139, Q-EL-140, Q-EL-144, Q-EL-145, Q-EL-150, Q-EL-152
- **Người chốt:** QA Phuong ủy quyền 23/12 («ok làm đi», lọc theo R-86). Agent tự chốt, BA/Dev có quyền lật.
- **Nguồn:** R-86 (learnings.md)
- **Kết luận:**
  - Q-EL-35: Ngưỡng số điểm để phát một chiều: ghi nhận số điểm lúc thử, không chấm ngưỡng.
  - Q-EL-62: Lớp đã khóa, tài khoản dân không xóa được: giữ lại với tiền tố QA-AUTOTEST, ghi CLEANUP_FAILED (UAT dữ liệu mẫu, D-13).
  - Q-EL-63: Trường bắt buộc khi tạo lớp: theo dấu bắt buộc trên form; Hình thức bắt buộc (STT 12) vẫn chấm.
  - Q-EL-66: Trường bắt buộc của hồ sơ học viên: theo dấu bắt buộc trên form; CCCD từ 14 tuổi (Q-EL-11) vẫn chấm.
  - Q-EL-69: Nhập Excel dùng mẫu tải từ hệ thống; lưu dòng đúng hay hủy cả tệp đều chấp nhận, nhưng phải báo dòng lỗi và không bỏ dòng im lặng.
  - Q-EL-72: Trả lời khảo sát nhiều lần: ghi nhận hành vi; chấm sàn là không lỗi máy chủ, số liệu tổng hợp khớp số phiếu hệ thống đang lưu.
  - Q-EL-75: Thời điểm nhắc lịch: ghi nhận giờ nhận, không chấm; danh sách chờ có nhận hay không thì ghi nhận.
  - Q-EL-76: Mã QR đăng ký: test theo đúng màn mà mã mở ra; cách tạo, in ghi nhận.
  - Q-EL-78: Hiệu lực mã QR buổi: chỉ chấm điểm danh trong giờ học và dấu «Cần kiểm tra» khi ngoài giờ (STT 23); thời hạn cụ thể ghi nhận; chống chụp gửi mã không có trong spec.
  - Q-EL-79: CCCD theo năm sinh: không chấm đúng năm biên 14 tuổi; chấm rõ dưới 14 và trên 14.
  - Q-EL-83: Số liệu gốc không xóa được: giữ lại với tiền tố, ghi CLEANUP_FAILED.
  - Q-EL-86: Làm tròn tỉ lệ: ghi số hiển thị; chỉ chấm đạt / chưa đạt khi cách ngưỡng rõ ràng.
  - Q-EL-91: Thôn «kết quả thấp»: ghi danh sách hệ thống đưa ra, không chấm tiêu chí.
  - Q-EL-92: Dự báo cuối kỳ: ghi giá trị, không chấm công thức.
  - Q-EL-95: Vào phòng sớm / quá giờ: ghi nhận mốc, không chấm.
  - Q-EL-97: Chế độ đường truyền yếu: bật theo nút trên UI, ghi phạm vi áp dụng.
  - Q-EL-98: Chat, giơ tay khi phát một chiều: ghi nhận.
  - Q-EL-111: Danh mục ngôn ngữ: không để hai mục trùng tên; xóa mục đang dùng không được làm hỏng học liệu (chặn hoặc ẩn đều được); phạm vi thống kê ghi nhận.
  - Q-EL-112: Thu hồi mẫu: kế hoạch, lớp đã lập từ mẫu vẫn mở được, không mất dữ liệu; hành vi khác ghi nhận.
  - Q-EL-115: Đánh giá khóa học: thang điểm, bắt buộc, sửa lại theo UI; chấm lưu được và vào tổng hợp STT 24.
  - Q-EL-118: «Số buổi đã giảng dạy»: ghi nhận thời điểm số tăng.
  - Q-EL-124: Không lấy được vị trí khi lưu ảnh: không lỗi trắng trang; chặn hay cho lưu thì ghi nhận.
  - Q-EL-128: Sổ, biên bản: chấm dữ liệu khớp hệ thống; bố cục cột ghi nhận theo mẫu hệ thống.
  - Q-EL-134: Video hướng dẫn: mỗi vai thấy video của vai mình; việc thấy thêm video vai khác ghi nhận.
  - Q-EL-137: Báo cáo định kỳ: chấm số liệu khớp và xuất được; mẫu, kỳ ghi nhận theo hệ thống.
  - Q-EL-139: Ý kiến khi trả lại: ghi nhận có bắt buộc hay không.
  - Q-EL-140: Chỉ tiêu bằng 0 hoặc vượt dân số: ghi nhận; số âm bị chặn (quy tắc chung).
  - Q-EL-144: Sắp xếp theo mức độ hoàn thành: chấm thứ tự đơn điệu theo giá trị đang hiển thị; công thức ghi nhận.
  - Q-EL-145: «Lâu không cập nhật» và chỉ số 3 «thấp»: ghi giá trị hệ thống đang dùng, không chấm ngưỡng.
  - Q-EL-150: Đơn vị kiểm thử không xóa được: khóa nếu có chức năng khóa, ghi CLEANUP_FAILED.
  - Q-EL-152: Xóa mục danh mục đang dùng: bản ghi đang tham chiếu không được hỏng; chặn hoặc ẩn đều được.

### D-32 · Chốt có căn cứ văn bản hoặc BA đã trả lời (tin cậy cao)
- **Chốt:** 2026-12-23 · đóng Q-EL-04, Q-EL-38, Q-EL-61, Q-EL-84, Q-EL-87, Q-EL-93, Q-EL-119, Q-EL-122, Q-EL-126, Q-EL-130, Q-EL-131, Q-EL-146, Q-EL-147
- **Người chốt:** Agent (vai BA) theo ủy quyền của QA Phuong 23/12. BA/Dev có quyền lật.
- **Kết luận:**
  - Q-EL-04: Vòng đời lớp: Nháp → Đã công bố → Đang học → Đã kết thúc → Đã khóa. Trạng thái công khai và dấu «Cần kiểm tra» là thông tin riêng. «Chờ khóa số liệu» = đã kết thúc, chưa khóa. «Số lớp đang mở» = Đã công bố + Đang học. _(Căn cứ: MVP 07/12 dòng 10 (BA); D-20)_
  - Q-EL-38: Mỗi xã một Trung tâm công lập; Trung tâm vẫn dạy được cho nhiều xã (D-15). Trung tâm tư thục không nằm trong cây tổ chức này. _(Căn cứ: TT 105/2026/TT-BGDĐT Điều 4 (tên = TT + tên xã, không trùng; hiệu lực 15/01/2027); MVP dòng 1)_
  - Q-EL-61: «Số lượng học viên dự kiến» là sĩ số tối đa. Vượt số này thì người đăng ký vào danh sách chờ ngay lúc đăng ký. _(Căn cứ: Danh mục STT 12, 16; D-25)_
  - Q-EL-84: Dân số phải lớn hơn 0. Mỗi xã mỗi năm một giá trị dân số; mỗi năm học + chương trình một dòng lượt lịch sử. Nhập lần nữa thì báo trùng và sửa dòng cũ, không cộng dồn. _(Căn cứ: TT 42 Điều 5.8 (dân số là mẫu số); D-03)_
  - Q-EL-87: CS1 đạt khi có đủ quyết định thành lập, danh sách Ban giám đốc/cán bộ/giáo viên, tên phần mềm + đường dẫn. CS2: tên phần mềm, chức năng chính, họ tên – chức vụ – SĐT người quản trị. CS4: tên trang/phần mềm, người quản trị, danh sách khóa học trên nền tảng số đã triển khai trong năm (≥1). _(Căn cứ: TT 42 Điều 5.8 phần minh chứng)_
  - Q-EL-93: Đổi nhóm xã / ngưỡng áp dụng từ kỳ được chọn trở đi; kỳ đã chốt giữ cấu hình cũ. _(Căn cứ: MVP 07/12 dòng 4)_
  - Q-EL-119: Đơn vị phối hợp không có tài khoản: Ban giám đốc nhập hộ đề xuất. Trạng thái: Mới → Tiếp nhận / Từ chối → Đã mở lớp. _(Căn cứ: Danh mục STT 4 và sheet Nhóm người dùng)_
  - Q-EL-122: Chỉ tiêu thôn do UBND xã giao là bản hiệu lực; Trung tâm xem và theo dõi, không ghi đè. _(Căn cứ: TT 105 Điều 23.2.đ (UBND xã trực tiếp quản lý Trung tâm))_
  - Q-EL-126: «Đi muộn», «Về sớm» tính là buổi tham dự khi xét hoàn thành. _(Căn cứ: D-19)_
  - Q-EL-130: Hồ sơ đã gửi / xác nhận giữ nguyên số liệu tại thời điểm gửi; nguồn đổi thì cảnh báo, muốn cập nhật phải lập bản mới và xác nhận lại. _(Căn cứ: MVP 07/12 Q4)_
  - Q-EL-131: Hồ sơ chỉ số 2, 3: Giám đốc Trung tâm xác nhận. Hồ sơ 4–6: lãnh đạo xã. D-21 áp cho số liệu gốc. Phó GĐ chỉ xác nhận khi được ủy quyền; hệ chưa có ủy quyền thì không. _(Căn cứ: TT 42 Điều 5.8; danh mục STT 43, 57; TT 105 Điều 7)_
  - Q-EL-146: Trung tâm (Ban giám đốc) phản hồi giải trình hậu kiểm; UBND xã xem. _(Căn cứ: MVP 07/12 Q18 (BA trả lời); danh mục STT 45)_
  - Q-EL-147: Buổi học thôn lập mới cũng phải gửi Trung tâm duyệt, như sửa lịch. _(Căn cứ: D-23)_

### D-33 · Chốt theo khuyến nghị BA (tin cậy trung bình, nên để BA xem lại)
- **Chốt:** 2026-12-23 · đóng Q-EL-06, Q-EL-11, Q-EL-12, Q-EL-44, Q-EL-45, Q-EL-67, Q-EL-68, Q-EL-73, Q-EL-74, Q-EL-77, Q-EL-82, Q-EL-85, Q-EL-88, Q-EL-94, Q-EL-96, Q-EL-99, Q-EL-100, Q-EL-101, Q-EL-103, Q-EL-105, Q-EL-107, Q-EL-110, Q-EL-113, Q-EL-114, Q-EL-120, Q-EL-121, Q-EL-123, Q-EL-125, Q-EL-127, Q-EL-129, Q-EL-133, Q-EL-136, Q-EL-141, Q-EL-143, Q-EL-151, Q-EL-153
- **Người chốt:** Agent (vai BA) theo ủy quyền của QA Phuong 23/12. BA/Dev có quyền lật.
- **Kết luận:**
  - Q-EL-06: Người soạn gửi duyệt; Ban giám đốc công bố hoặc từ chối kèm lý do; đủ quyền thì được tự duyệt. Gỡ bài → «Đã gỡ», không còn trên trang công khai, sửa rồi gửi duyệt lại được. _(Căn cứ: MVP 07/12 Q14)_
  - Q-EL-11: CCCD đầy đủ chỉ Ban giám đốc và cán bộ được giao quản lý hồ sơ xem, người khác thấy dạng che. Từ 14 tuổi thiếu CCCD thì không lưu hồ sơ mới; hồ sơ cũ thiếu CCCD chỉ cảnh báo bổ sung. Dưới 14 không bắt buộc. _(Căn cứ: Luật 91/2025/QH15 (giới hạn theo mục đích); quyết định CCCD từ 14 tuổi)_
  - Q-EL-12: Ban giám đốc Trung tâm tổ chức lớp cấp và thu hồi phân công. Quyền chỉ trong lớp được giao, hết khi lớp khóa hoặc bị thu hồi. _(Căn cứ: MVP 07/12 Q1)_
  - Q-EL-44: Năm học 01/09–31/08. Lớp vắt hai năm học ghi lượt vào năm học chứa ngày kết thúc lớp. _(Căn cứ: MVP 07/12 dòng 4; D-03)_
  - Q-EL-45: Ban giám đốc và cán bộ được giao tạo, sửa, kết thúc lớp. Ban giám đốc công bố. Cán bộ, giáo viên được phân công điểm danh. Giám đốc và Phó GĐ khóa. Chức năng danh mục chỉ ghi «Ban giám đốc» (kể cả cấp thẻ) thì cán bộ không thao tác, trừ hồ sơ học viên (D-24). Giáo viên Trung tâm vẫn kết thúc lớp và cán bộ Trung tâm khóa lớp liên xã như D-20. _(Căn cứ: Danh mục STT 12, 15, 19; D-20, D-24)_
  - Q-EL-67: Nối theo CCCD: trùng CCCD và trùng SĐT đã xác thực OTP thì tự nối; trùng CCCD nhưng khác SĐT thì chờ cán bộ Trung tâm xác nhận. Không tạo hai hồ sơ. _(Căn cứ: D-22, D-27; NIST SP 800-63A (chống chiếm hồ sơ))_
  - Q-EL-68: Ban giám đốc gộp (thôn chuyển Trung tâm). Ghi danh, điểm danh, lượt, chứng nhận chuyển về hồ sơ giữ lại; cùng một lớp chỉ còn 1 lượt; thẻ của hồ sơ bỏ hết hiệu lực; ghi nhật ký. _(Căn cứ: Danh mục STT 14, 76; D-02, D-29)_
  - Q-EL-73: Đăng ký online phải tự tick đồng ý (không tick sẵn), không đồng ý thì không tạo được tài khoản. Hồ sơ cán bộ tạo hộ: ghi nhận phiếu giấy đồng ý; thiếu phiếu thì cảnh báo, không chặn. Người dân gửi yêu cầu xem/sửa/xóa qua cổng; Ban giám đốc hoặc quản trị hệ thống xử lý. _(Căn cứ: Luật 91/2025 Điều 9, 19.1.c; NĐ 356/2025 Điều 6; danh mục STT 18, 89, 108)_
  - Q-EL-74: Ban giám đốc duyệt; phản hồi trong 02 ngày làm việc, thực hiện trong 20 ngày. Xóa = khóa tài khoản + khử nhận dạng; điểm danh và lượt giữ dạng ẩn danh, số lượt không đổi. Dữ liệu trong hồ sơ minh chứng đã xác nhận được giữ, phải báo lý do cho người yêu cầu. _(Căn cứ: Luật 91/2025 Điều 14, 19; NĐ 356/2025 Điều 5)_
  - Q-EL-77: Người dân hủy đăng ký được đến trước giờ bắt đầu buổi đầu tiên. _(Căn cứ: Danh mục STT 93 (thông lệ))_
  - Q-EL-82: Sửa số đã xác nhận → về «Tạm tính» đến khi xác nhận lại, giữ bản cũ trong lịch sử. Số chưa xác nhận hiện «Tạm tính», thiếu số hiện «-». _(Căn cứ: MVP 07/12 Q4; D-21)_
  - Q-EL-85: Mốc bắt đầu dùng hệ thống cấu hình theo đơn vị, do quản trị đặt (vị trí màn: ghi nhận). Năm giao thời: nhập tay chỉ lượt của lớp kết thúc trước mốc. _(Căn cứ: D-03)_
  - Q-EL-88: CS5 kết luận theo số tài liệu đã số hóa / tổng tài liệu trong danh mục; tỉ lệ theo lớp chỉ hiển thị thêm. «Đã số hóa» phải có tệp và đường dẫn. _(Căn cứ: TT 42 Điều 5.8 (minh chứng là bảng tên, số lượng, đường dẫn từng tài liệu))_
  - Q-EL-94: Vào phòng trực tuyến ghi thời gian tham dự (cộng dồn các lần) nhưng không tự tick «Có mặt»; điểm danh theo D-19. _(Căn cứ: Danh mục STT 26; D-19)_
  - Q-EL-96: Giáo viên/cán bộ được phân công mở phòng, chia sẻ màn hình, ghi hình, cho phát biểu. Học viên vào với mic/camera tắt, bật khi được cho phép, không được ghi hình. _(Căn cứ: Danh mục STT 26, 28; D-28)_
  - Q-EL-99: Sở tạo lớp và phòng; Trung tâm, điểm thôn kết nối bằng mã lớp; đơn vị ghi danh học viên địa bàn mình, người dân tự đăng ký được. _(Căn cứ: Danh mục STT 73, 82, 83; D-22)_
  - Q-EL-100: Cán bộ thôn điểm danh được học viên đang học tại điểm mình dù thuộc thôn khác (không sửa hồ sơ); lượt về thôn của học viên. _(Căn cứ: Danh mục STT 82, 83; D-18, D-23)_
  - Q-EL-101: Xem bản ghi: học viên đã ghi danh, giáo viên/cán bộ được phân công, Ban giám đốc; Sở xem khi hậu kiểm. _(Căn cứ: Danh mục STT 28; D-29)_
  - Q-EL-103: Lớp Trực tiếp không có mã kết nối; muốn kết nối điểm thôn thì đổi hình thức thành Kết hợp. _(Căn cứ: Danh mục STT 27, 82 (ảnh hưởng CS6))_
  - Q-EL-105: «Nội bộ» = Ban giám đốc, cán bộ, giáo viên Trung tâm và học viên của lớp gắn tài liệu; không hiện trên portal. _(Căn cứ: Danh mục STT 31)_
  - Q-EL-107: Gỡ liên kết hoặc Sở thu hồi: lớp không mở được nội dung nữa, hiện «Đã gỡ / đã thu hồi»; lịch sử học và lượt giữ nguyên. _(Căn cứ: Danh mục STT 34, 35)_
  - Q-EL-110: Người có quyền kiểm duyệt của Sở duyệt, đủ quyền thì tự duyệt được. Từ chối → Nháp kèm lý do; thu hồi → «Đã thu hồi», Trung tâm không chọn mới được. _(Căn cứ: Danh mục STT 69; nhất quán luồng tin)_
  - Q-EL-113: Người dân đăng nhập và đăng ký là học được, không duyệt, không giới hạn sĩ số. Bài tính đã học khi xem hết hoặc làm xong câu hỏi. _(Căn cứ: Danh mục STT 30, 97; D-22)_
  - Q-EL-114: Bài cuối khóa mở từ buổi cuối; được làm lại, giữ kết quả cao nhất; kết quả Đạt / Chưa đạt. _(Căn cứ: TT 18/2024/TT-BGDĐT (Đạt/Chưa đạt); danh mục STT 21, 99)_
  - Q-EL-120: Điểm học đủ điều kiện kết hợp khi có tivi (màn hình), loa và đường truyền. _(Căn cứ: Danh mục STT 5, 82)_
  - Q-EL-121: Lãnh đạo UBND xã duyệt kế hoạch; kế hoạch đã duyệt mà sửa thì về «Chờ duyệt» và trình lại. _(Căn cứ: Danh mục STT 9, 49; tổng quan; TT 105 Điều 6)_
  - Q-EL-123: Sở chấp nhận hoặc từ chối kèm lý do. Giảng viên trùng lịch: cảnh báo lúc gửi, chặn lúc chấp nhận. Trung tâm hủy được khi chưa được chấp nhận. _(Căn cứ: Danh mục STT 11, 72; D-26)_
  - Q-EL-125: Không còn đủ điều kiện thì thu hồi giấy chứng nhận (không xóa); tra QR hiện «Đã thu hồi»; ghi lý do. _(Căn cứ: Danh mục STT 22; D-20)_
  - Q-EL-127: Tổng hợp đánh giá hiển thị ẩn danh. _(Căn cứ: Danh mục STT 24; Luật 91/2025)_
  - Q-EL-129: Ban giám đốc / cán bộ Trung tâm công bố khóa tự học; người dân đăng nhập tự đăng ký. _(Căn cứ: Danh mục STT 30, 97)_
  - Q-EL-133: Trước khi Sở kết luận được gửi bổ sung giải trình; không sửa, xóa bản đã gửi. _(Căn cứ: Danh mục STT 45, 66)_
  - Q-EL-136: Gắn lớp vào dòng kế hoạch khi tạo/sửa lớp; theo dõi số lớp đã tổ chức và số lượt so với kế hoạch (tỉ lệ = thực hiện / kế hoạch). _(Căn cứ: Danh mục STT 9, 49)_
  - Q-EL-141: Thiếu số liệu vẫn gửi hồ sơ được: chỉ tiêu thiếu hiện «-» kèm cảnh báo, người xác nhận trả lại nếu cần. _(Căn cứ: D-21)_
  - Q-EL-143: Đội quản trị hệ thống xử lý yêu cầu hỗ trợ: Mới → Đang xử lý → Đã xử lý; người gửi xem được. _(Căn cứ: Danh mục STT 63, 86)_
  - Q-EL-151: Quản trị hệ thống sáp nhập tại STT 102: chọn đơn vị tiếp nhận, lớp đang mở đi theo, số liệu cũ giữ tên đơn vị cũ. _(Căn cứ: MVP 07/12 Q6; danh mục STT 102)_
  - Q-EL-153: Hết hạn mức thì chặn SMS / Zalo OA / Tammi OA, thông báo trong ứng dụng vẫn gửi; cảnh báo khi dùng từ 80%. _(Căn cứ: Danh mục STT 106 (tỉnh chi trả))_

### D-34 · Phần đã chốt của câu còn mở một phần
- **Chốt:** 2026-12-23
  - Q-EL-89: CS6 tính theo năm dương lịch; mẫu số là lớp đã khai giảng (bỏ nháp, hủy, chưa diễn ra); lớp vắt hai năm ghi theo năm kết thúc. _(Căn cứ: TT 42 «trong 01 năm»; danh mục STT 39)_
  - Q-EL-142: Tài khoản đoàn thẩm định hết hiệu lực lúc 23:59 ngày hết hạn. _(Căn cứ: Thông lệ)_

### D-35 · Dân số chỉ số 3, danh sách chờ, khóa đã kết thúc trên portal
- **Chốt:** 2026-12-23 · đóng Q-EL-65, Q-EL-81, Q-EL-108
- **Người chốt:** QA Phuong chọn trực tiếp trong chat 23/12.
- **Kết luận:**
  - Q-EL-65: Có người hủy đăng ký thì tự đẩy người đầu danh sách chờ vào lớp và báo cho họ.
  - Q-EL-81: Chỉ số 3 năm học 2026–2027 dùng dân số 15–60 của năm 2027 (năm kết thúc năm học).
  - Q-EL-108: Danh sách lớp để đăng ký ẩn lớp đã kết thúc / đã khóa (D-24); danh sách khóa đã triển khai trong năm vẫn hiện (STT 36, chỉ số 4).

### D-36 · Query log bug ELearning
- **Chốt:** 2026-12-28 · QA (Phuong) — bổ sung D-06
- **Kết luận:** Bug ELearning log vào query «ELearningCenter - ListBug flat». Work item tạo là `Issue`
  trong project `E-Learning`, `System.AreaPath` = `E-Learning\ELearningCenter`. Query chỉ hiện Issue
  thuộc area này và có State khác Done. Team `E-Learning Team` và Iteration `E-Learning\Sprint 1` giữ như D-06.
- **Nguồn:** https://dev.azure.com/bpn25106/E-Learning/_queries/query/3baca6be-98eb-495b-868c-d331da08dfb2/
- **Ảnh hưởng:** `cau-hinh-ado/bug-routing.yml` · README §9 · `defects/BUG-LIST.md`

### D-37 · Chia lô testcase cho 2 tester
- **Chốt:** 2026-12-30 · QA (Phuong)
- **Kết luận:** Chia toàn bộ case thành 2 lô (Tester A, Tester B), cân đều từng mức priority P0–P3.
  Trước khi chạy phải hỏi tester là ai và chỉ chạy lô của người đó.
- **Nguồn:** `testcases/chia-lo-2-tester/chia-lo.json`
- **Ảnh hưởng:** README §10 · `testproject.yml` · skill `run-tc`
