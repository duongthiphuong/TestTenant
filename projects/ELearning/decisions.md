# Quyết định đã chốt — ELearning

Agent bắt buộc đọc trước khi làm (`K-04`). Chưa ai chốt thì thuộc `pending/`.

---

### D-01 · Tên thư mục repo là ELearning
- **Chốt:** 2026-12-15 · QA (Trang) — init dự án
- **Kết luận:** folder = `projects/ELearning/`. Tên sản phẩm: «Trung tâm học tập số» / e-learning.
- **Ảnh hưởng:** `bug-routing.yml`, mã câu hỏi `Q-EL-*`, đường dẫn báo cáo.

<!-- MERGE 22/12 · xung đột: bản REMOTE (lyhuyentrang1202-QC) ở trên, bản LOCAL ở dưới — cần đối chiếu và gộp tay -->
### D-05 · Giai đoạn hiện tại = tìm hiểu tài liệu (+ URL UAT từ 2026-12-18, + TK Sở 2026-12-21)
- **Chốt:** 2026-12-15 · QA (Trang) — **bổ sung 2026-12-18** sau D-07 — **bổ sung 2026-12-21** sau D-08
- **Kết luận ban đầu:** Dev mới bắt đầu; chưa có bản dựng / URL → chỉ đọc doc, gom `pending/`.
- **Cập nhật 2026-12-18:** Đã có bảng URL UAT thí điểm Lạng Sơn (`D-07` / Q-EL-02 đóng).
- **Cập nhật 2026-12-21:** User cấp host DDNS + 1 TK Sở (alias `so_admin_A`). Đã login, chưa vào được
  chức năng vì chưa phân công (Q-EL-15). **Không** gen TC hàng loạt, **không** chạy batch đến khi
  TK làm việc được + QA duyệt phạm vi.
- **Ảnh hưởng:** README §0 · §6 · §10–11; Q-EL-01 (còn vai trò khác), 03 (AdminCenter), 07–08, 15–16 còn treo.

### D-08 · Host DDNS Sở đã vào ngày 2026-12-21 (quan sát, chưa thay D-07)
- **Chốt:** 2026-12-21 · user cấp URL + TK; QA probe login (chưa phải chốt PO về host chuẩn)
- **Kết luận quan sát:** Web `https://elearning-so-gddt.ddns.net/` · cổng `/gioi-thieu` · `/admin` ·
  `/organization` · auth `authserver-qctech.ddns.net` (tenant `elearningcenter_langson`) · API
  `elearning-server.ddns.net` (tenant `langson_so_gddt`). Alias `so_admin_A` login được.
- **Không thay D-07:** bảng `*.langson.edu.vn` vẫn giữ đến khi Q-EL-16 được trả lời.
- **Ảnh hưởng:** README §6.2 · fingerprint báo cáo phải ghi host thật đã bắn (`E-02`).

### D-07 · URL UAT thí điểm Lạng Sơn (đóng Q-EL-02)
- **Chốt:** 2026-12-18 · nguồn ảnh bảng UAT (user cung cấp)
- **Kết luận:** Pattern `{đơn-vị}.langson.edu.vn` + path theo vai trò:
  - Cán bộ (Sở / UBND xã / thôn / Trung tâm): `…/can-bo`
  - Người dân (công khai): gốc tenant Trung tâm (không path)
  - Học viên: `…/nguoi-dan`
- **Bảng minh họa trên ảnh:** `sogddt` · `xa-a` · `thon-b` · `tt-x` (ba tên sau là minh họa, chưa
  phải mã tenant thật).
- **File ảnh:** `docs/uat-langson-urls-2026-12-18.jpg`
- **Ảnh hưởng:** README §6; fingerprint báo cáo (`E-02`) phải ghi đủ host + path; Q-EL-02 đóng.
  Chưa thay Q-EL-01 (account) / Q-EL-07–08 (mutate, PII).
<!-- MERGE 22/12 · ----- bản LOCAL (máy QA) ----- -->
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
<!-- MERGE 22/12 · hết xung đột -->

### D-06 · ADO project / team log bug
- **Chốt:** 2026-12-15 · QA (Trang) — đóng Q-EL-09
- **Kết luận:** `adoProject: E-Learning` · `adoTeam: E-Learning Team` · Iteration path
  `E-Learning\Sprint 1` (từ URL taskboard). Area path: chưa khai (dùng mặc định ADO).
- **Nguồn:** https://dev.azure.com/bpn25106/E-Learning/_sprints/taskboard/E-Learning%20Team/E-Learning/Sprint%201
- **Ảnh hưởng:** `cau-hinh-ado/bug-routing.yml` · `ado-sprints.yml` · README §9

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
