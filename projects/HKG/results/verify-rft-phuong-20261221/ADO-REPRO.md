# ADO Repro — Assigned Phuong RFT 2026-12-21

Count: 35

---

## #4280 · P4 · Ready For Test

**Title:** [View dialog] Lỗi trình xem hình thu nhỏ trang của file PDF

**Changed:** 2026-12-08T05:57:02.647Z

### ReproSteps

(empty)

### Description

<div><div style="box-sizing:border-box;">link:&nbsp;<a href="https://qctech.ddns.net:44375/MeetingDocumentDemo" style="box-sizing:border-box;text-decoration:underline;cursor:pointer;">https://qctech.ddns.net:44375/MeetingDocumentDemo</a> </div><div style="box-sizing:border-box;">Người thuê: TrangTT </div><div style="box-sizing:border-box;">acc: choykien@gmail.com / 1q2w3E* </div><br>Step: </div><div><ol><li>Vào upload file&nbsp; </li><li>Thực hiện upload file PDF từ thư viện tài liệu/thiết bị </li><li>Nhấn icon xem file PDF </li><li>Mở xem trình thu nhỏ trang ở màn Preview / toàn màn hình </li> </ol><div>Thực tế: Lỗi hiển thị màn preview bị che đi </div><div><img src="https://dev.azure.com/bpn25106/059353eb-0fa9-49ba-83f8-8d6c1e5b7307/_apis/wit/attachments/da29799c-f672-4131-a07d-8e703ba78747?fileName=Screenshot%202024-10-28%20162929.jpg" alt="Screenshot 2024-10-28 162929.jpg"><br> </div><div>Mong muốn: Sửa lỗi hiển thị hình thu nhỏ trang&nbsp; </div> </div>

---

## #4702 · P4 · Ready For Test

**Title:** [Thư viện tài liệu] Hiển thị thông báo lỗi khi đang thực hiện gán tài liệu

**Changed:** 2026-12-08T06:01:53.653Z

### ReproSteps

(empty)

### Description

<div>Step: </div><div><ol><li>Vào thư viện tài liệu </li><li>Vào thư viện cá nhân </li><li>Vào thư mục gốc </li><li>Chọn tài liệu </li><li>Nhấn coppy tài liệu </li><li>Chọn thư mục bất kì </li><li>Nhấn gán tài liệu vừa coppy </li> </ol><div>Thực tế: Hiển thị thông báo lỗi khi thực hiện gán tài liệu (lỗi sometime và chưa tìm ra được nguyên nhân) </div><div><img src="https://dev.azure.com/bpn25106/059353eb-0fa9-49ba-83f8-8d6c1e5b7307/_apis/wit/attachments/8d5bc5cc-ca5d-4640-a936-2e6a97b59792?fileName=image_2024-11-26_14-13-53.png" alt=Image><br> </div><div>Mong muốn: Khi gán tài liệu không xảy ra lỗi thông báo </div><div><br> </div> </div>

---

## #4728 · P4 · Ready For Test

**Title:** [Quản lý phiên họp - Render email] Không đánh số được văn bản sau khi nhấn tổ hợp phím Ctrl + Shift + 7

**Changed:** 2026-12-02T09:32:14.433Z

### ReproSteps

(empty)

### Description

<div style="box-sizing:border-box;">Link:&nbsp;<a href="https://qctech.ddns.net:44383/meetings?meetingId=3a167ddd-8df9-42bb-8841-2a899dff5969" style="box-sizing:border-box;text-decoration:underline;cursor:pointer;">https://qctech.ddns.net:44383/meetings?meetingId=3a167ddd-8df9-42bb-8841-2a899dff5969</a> </div><div style="box-sizing:border-box;">Người thuê: TrangT </div><div style="box-sizing:border-box;">Acc: choykien / 1q2w3E* </div><div style="box-sizing:border-box;"><br style="box-sizing:border-box;"> </div><div style="box-sizing:border-box;">Step: </div><div style="box-sizing:border-box;"><ol style="box-sizing:border-box;padding-left:40px;"><li style="box-sizing:border-box;">Vào Chỉnh sửa email </li><li style="box-sizing:border-box;">Vào bôi đen một văn bản có nhiều đoạn ngắt xuống dòng </li><li style="box-sizing:border-box;">Nhấn tổ hợp phím Ctrl + Shift + 7 </li> </ol><div style="box-sizing:border-box;">Thực tế: Các đoạn trong văn bản vừa được bôi đen chưa được tự động đánh số đầu dòng mặc định </div><div style="box-sizing:border-box;"><br style="box-sizing:border-box;"> </div><div style="box-sizing:border-box;"><b style="box-sizing:border-box;">Mong muốn:&nbsp;</b> </div><div style="box-sizing:border-box;"><ul style="box-sizing:border-box;padding:0px 0px 0px 40px;"><li style="box-sizing:border-box;">Sau khi nhấn tổ hợp phím&nbsp;<span style="box-sizing:border-box;text-align:left;display:inline !important;">Ctrl + Shift + 7 thì c<span style="box-sizing:border-box;text-align:start;display:inline !important;">ác đoạn trong văn bản vừa được bôi đen được tự động đánh số đầu dòng mặc định</span></span> </li><li style="box-sizing:border-box;"><span style="box-sizing:border-box;text-align:left;display:inline !important;"><span style="box-sizing:border-box;text-align:start;display:inline !important;">Nhấn tổ hợp phím&nbsp;<span style="box-sizing:border-box;text-align:left;display:inline !important;">Ctrl + Shift + 7 sau khi</span><span>&nbsp;</span>trỏ con trỏ soạn thảo tới một dòng văn bản thì con trỏ soạn thảo tự động thêm đánh số đầu dòng đầu tiên và cho phép bắt đầu nhập văn bản</span></span> </li><li style="box-sizing:border-box;"><span style="box-sizing:border-box;text-align:left;display:inline !important;"><span style="box-sizing:border-box;text-align:start;display:inline !important;">Bôi đen một đoạn văn được đánh số đầu dòng và nhấn tổ hợp phím&nbsp;<span style="box-sizing:border-box;text-align:left;display:inline !important;">Ctrl + Shift + 7=&gt; đoạn văn đó bỏ đánh số đầu dòng</span></span></span> </li> </ul><div><b>Ảnh ví dụ về đánh số đầu dòng</b> </div><div><br> </div> </div> </div><img src="https://dev.azure.com/bpn25106/059353eb-0fa9-49ba-83f8-8d6c1e5b7307/_apis/wit/attachments/06b52d13-723f-4b7c-b1bc-a4461493ae9d?fileName=image.png" alt=Image><br>

---

## #4758 · P4 · Ready For Test

**Title:** [Quản lý phiên họp - Render email] Popup lưới bảng của tính năng chèn bảng hiển thị quá ít hàng để chọn

**Changed:** 2026-12-02T09:32:15.64Z

### ReproSteps

(empty)

### Description

<div><div style="box-sizing:border-box;">Link:&nbsp;<a href="https://qctech.ddns.net:44383/meetings?meetingId=3a167ddd-8df9-42bb-8841-2a899dff5969" style="box-sizing:border-box;text-decoration:underline;cursor:pointer;">https://qctech.ddns.net:44383/meetings?meetingId=3a167ddd-8df9-42bb-8841-2a899dff5969</a> </div><div style="box-sizing:border-box;">Người thuê: TrangT </div><div style="box-sizing:border-box;">Acc: choykien / 1q2w3E* </div><div style="box-sizing:border-box;"><br style="box-sizing:border-box;"> </div><div style="box-sizing:border-box;">Step: </div><ol style="box-sizing:border-box;padding-left:40px;"><li style="box-sizing:border-box;">Vào chỉnh sửa email </li><li style="box-sizing:border-box;">Nhấn biểu tượng chèn bảng </li><li style="box-sizing:border-box;">Kiểm tra popup lưới bảng </li> </ol><div>Thực tế: Popup lưới bảng hiển thị quá ít hàng để chọn (3 hàng) </div> </div><div><img src="https://dev.azure.com/bpn25106/059353eb-0fa9-49ba-83f8-8d6c1e5b7307/_apis/wit/attachments/315a791c-69f4-420e-a7cd-edfdc972e2bd?fileName=Screenshot%202024-11-29%20135434.jpg" alt="Screenshot 2024-11-29 135434.jpg"><br> </div><div>Mong muốn: Popup lưới bngr hiển thị mặc định 10 cột 10 hàng </div>

---

## #8458 · P3 · Ready For Test

**Title:** [Thư viện tài liệu] Tải tệp lên thư mục cấp 2 vẫn hiện ở thư mục cha (HKG_TVT_41)

**Changed:** 2026-12-08T06:24:28.55Z

### ReproSteps

(empty)

### Description

<p><strong>Environment:</strong> stag </p>
<p><strong>Project:</strong> HKG </p>
<p><strong>Test:</strong> HKG_TVT_41 — Tải tệp lên thư mục cấp 2 </p>
<p><strong>URL:</strong> https://hopkhonggiay.ddns.net </p>
<p><strong>Expected:</strong> Tệp chỉ nằm trong thư mục con. Thư mục cha chỉ chứa thư mục con, không chứa tệp vừa tải. </p>
<p><strong>Actual:</strong> Tệp PDF xuất hiện ở cả thư mục cấp 2 và thư mục cha. </p>
<p><strong>AI Classification:</strong> PRODUCT_BUG (strong) </p>
<p><strong>Reason:</strong> QA yêu cầu log 23/10/2026, priority 3. Nguồn REMOTE-7f4849b-L-11. </p>
<p><strong>Error:</strong> — </p>
<p><strong>Source:</strong> projects/HKG/results/w6-tvt-p2-2026-10-19T06-00-00/evidence/HKG_TVT_41/HKG_TVT_41__buoc4-TM-A.png </p>
<p><strong>Automation:</strong> BUG-LIST remote </p>

---

## #8459 · P3 · Ready For Test

**Title:** [Thư viện tài liệu] Hủy duyệt không cập nhật trạng thái trên thư viện dùng chung (HKG_TVT_86)

**Changed:** 2026-12-08T06:24:28.55Z

### ReproSteps

(empty)

### Description

<p><strong>Environment:</strong> stag </p>
<p><strong>Project:</strong> HKG </p>
<p><strong>Test:</strong> HKG_TVT_86 — Hủy duyệt thư viện dùng chung </p>
<p><strong>URL:</strong> https://hopkhonggiay.ddns.net </p>
<p><strong>Expected:</strong> Có thông báo kết quả hủy duyệt. Trạng thái tệp trên lưới dùng chung đổi rõ, hoặc tệp được thu hồi về thư viện cá nhân. </p>
<p><strong>Actual:</strong> Không có toast/popup. Tệp mất khỏi hiển thị dùng chung nhưng trạng thái duyệt không được cập nhật tường minh. </p>
<p><strong>AI Classification:</strong> PRODUCT_BUG (strong) </p>
<p><strong>Reason:</strong> QA yêu cầu log 23/10/2026, priority 3. Nguồn REMOTE-7f4849b-L-12. </p>
<p><strong>Error:</strong> — </p>
<p><strong>Source:</strong> projects/HKG/results/w6-tvt-p2-2026-10-19T06-19-37/evidence/HKG_TVT_86/HKG_TVT_86__buoc3-sau-huy-duyet.png </p>
<p><strong>Automation:</strong> BUG-LIST remote </p>

---

## #8485 · P3 · Ready For Test

**Title:** [Màn chờ] Thông báo không kèm lý do vắng

**Changed:** 2026-12-08T05:14:23.027Z

### ReproSteps

(empty)

### Description

<p><strong>Environment:</strong> https://hopkhonggiay.ddns.net </p>
<p><strong>Project:</strong> HKG </p>
<p><strong>Test:</strong> HKG_MC_56 — Người tạo phiên và quản lý lịch đơn vị nhận thông báo kèm lý do vắng </p>
<p><strong>URL:</strong> https://hopkhonggiay.ddns.net </p>
<p><strong>Expected:</strong> Chuông thông báo của người tạo phiên và của quản lý lịch đơn vị có lý do vắng. </p>
<p><strong>Actual:</strong> Chuông của admin_A và của quan_ly không có lý do vắng. Chuông chỉ còn lời chào không có lịch họp. </p>
<p><strong>AI Classification:</strong> PRODUCT_BUG (partial) </p>
<p><strong>Reason:</strong> QA chốt 26/10/2026 theo số đo 12/10/2026. </p>
<p><strong>Error:</strong> — </p>
<p><strong>Source:</strong> projects/HKG/results/wave3-mc-p1-rerun-2026-10-12T11-05-24/RESULT.json </p>
<p><strong>Automation:</strong> run-tc </p>

---

## #8495 · P3 · Ready For Test

**Title:** [Phòng họp] Tới giờ kết thúc mà nội dung không tự kết thúc

**Changed:** 2026-12-08T05:14:23.473Z

### ReproSteps

(empty)

### Description

<p><strong>Environment:</strong> stag </p>
<p><strong>Project:</strong> HKG </p>
<p><strong>Test:</strong> HKG_DHP_28 — Toi gio ket thuc phien va noi dung phai tu ket thuc </p>
<p><strong>URL:</strong> https://hopkhonggiay.ddns.net </p>
<p><strong>Expected:</strong> Khong bam Ket thuc noi dung cuoi. Toi gio ket thuc cau hinh thi phien va noi dung tu ket thuc. QA chot 26-27/10/2026. </p>
<p><strong>Actual:</strong> Sau gio ket thuc: status phien=3, trang thai noi dung van=[2] (dang dien ra). Log: 594s-746s st2, 761s st3. </p>
<p><strong>AI Classification:</strong> PRODUCT_BUG (—) </p>
<p><strong>Reason:</strong> — </p>
<p><strong>Error:</strong> — </p>
<p><strong>Source:</strong> projects/HKG/results/wave3-dh-timer-2026-10-12T12-30-18/RESULT.json </p>
<p><strong>Automation:</strong> run-tc </p>

---

## #8503 · P3 · Ready For Test

**Title:** [Quản trị phiên] Phiên Đã hủy vẫn còn Duyệt / Từ chối tài liệu

**Changed:** 2026-12-08T05:14:27.15Z

### ReproSteps

(empty)

### Description

<p><strong>Environment:</strong> stag </p>
<p><strong>Project:</strong> HKG </p>
<p><strong>Test:</strong> HKG_QTP_10 — Phien Da huy / Hoan thanh van con Duyet Tu choi tai lieu </p>
<p><strong>URL:</strong> https://hopkhonggiay.ddns.net </p>
<p><strong>Expected:</strong> Phien Da huy va Hoan thanh khong con nut Duyet / Tu choi tai lieu va khong doi duoc trang thai thanh phan. QA chot 27/10/2026 (D-92). </p>
<p><strong>Actual:</strong> Phien Da huy van co Duyet, Tu choi. Bo dem Cho duyet 1/1. Evidence: HKG_QTP_10__da-huy.png </p>
<p><strong>AI Classification:</strong> PRODUCT_BUG (—) </p>
<p><strong>Reason:</strong> — </p>
<p><strong>Error:</strong> — </p>
<p><strong>Source:</strong> projects/HKG/results/w4-qtp-a-2026-10-21T05-31-52/RESULT.json </p>
<p><strong>Automation:</strong> run-tc </p>

---

## #8523 · P2 · Ready For Test

**Title:** [Phiếu] API survey thiếu chặn quyền tạo/gửi/publish/run

**Changed:** 2026-12-08T07:21:59.98Z

### ReproSteps

(empty)

### Description

<p><strong>Environment:</strong> stag </p>
<p><strong>Project:</strong> HKG </p>
<p><strong>Test:</strong> HKG_PLQ_117,HKG_PLB_34,HKG_PLB_73,HKG_PLP_60,HKG_PLP_62,HKG_PLP_63 — Survey API authorization </p>
<p><strong>URL:</strong> https://hopkhonggiay.ddns.net </p>
<p><strong>Expected:</strong> Các thao tác survey bởi vai không đủ quyền → 4xx (403). </p>
<p><strong>Actual:</strong> PLQ_117 POST survey 200; PLB_34 response ngoài DS 200; PLB_73 publish 200; PLP_60 ngoài phiên response 200; PLP_62/63 chưa XN tham gia vẫn 200. Đối chứng PASS: PLQ_118, PLB_72, PLP_59 (403). </p>
<p><strong>AI Classification:</strong> PRODUCT_BUG (strong) </p>
<p><strong>Reason:</strong> Lane security 2026-10-28: API trả 200 thay vì 4xx khi token không đủ quyền (IDOR / thiếu phân quyền). </p>
<p><strong>Error:</strong> — </p>
<p><strong>Source:</strong> projects/HKG/results/security-lane-2026-10-28T11-05-50 </p>
<p><strong>Automation:</strong> undefined </p>

---

## #8703 · P2 · Ready For Test

**Title:** [HKG][App] UI lịch/Phiên họp lệch Revamp mobile (nav, card, filter, FAB) — QA 17/11

**Changed:** 2026-12-08T05:14:24.643Z

### ReproSteps

(empty)

### Description

<p><b>Nền tảng:</b> App Android trên MuMu · package <code>com.qc.vpso.ecabinet</code> v1.0.0 · Android 15 · 720×1280 </p>
<p><b>Đối chiếu:</b> file mockup <code>Tạo mới phiên họp – Revamp UI.html</code> — các frame <b>Mobile</b> (Lịch Tháng/Tuần/Ngày, Danh sách phiên họp, Chi tiết, Thanh điều hướng). </p>
<p><b>Tách scope:</b> Issue này chỉ <b>UI App</b>. Gap web «Tạo mới phiên họp» nằm ở <a href="https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8702">#8702</a> (không gộp). </p>
<p><b>Alias tài khoản quan sát:</b> admin đã login sẵn trên emulator (không ghi credential). </p>

<h3>Mong đợi (theo Revamp mobile) </h3>
<ul>
  <li>Bottom nav 4 tab: <b>Phiên họp · Tài liệu · Thông báo · Cá nhân</b> (icon lịch cho Phiên họp) </li>
  <li>Header lịch có tiêu đề <b>Lịch phiên họp</b>; filter dạng ô vuông </li>
  <li>Card phiên: tag loại (Thường kỳ / Chuyên đề / Trực tuyến), trạng thái có dot, địa điểm + chủ trì/avatar </li>
  <li>Tab danh sách: ô tìm kiếm + chip Tất cả / Sắp diễn ra / Đã kết thúc; FAB <b>+</b> </li>
</ul>

<h3>Thực tế (App MuMu 17/11) </h3>
<ol>
  <li><b>Bottom nav lệch cấu trúc:</b> 5 tab — Trang chủ · Thông báo · Phiên họp (FAB camera nổi giữa) · Thư viện · Cá nhân. Không có tab Tài liệu như Revamp; có Trang chủ + Thư viện thay thế. </li>
  <li><b>Header lịch:</b> không thấy tiêu đề «Lịch phiên họp»; tháng dạng «Tháng 11/2026»; filter icon viền (không phải ô xanh đậm). </li>
  <li><b>Card / list:</b> tag «Cá nhân» + pill đen «Hoàn thành»; thiếu tag loại Thường kỳ/Chuyên đề; thiếu search + chip trạng thái; không thấy FAB +. </li>
  <li><b>Giống / giữ:</b> segment Tháng · Tuần · Ngày · Phiên họp; lưới tháng có chấm; empty «Không có phiên họp ngày này». </li>
</ol>

<h3>Ngoài phạm vi Issue này </h3>
<ul>
  <li>Màn Desktop «Tạo mới phiên họp» trong cùng file HTML → web admin (#8702); APK theo D-07 không bắt buộc CRUD tạo phiên. </li>
  <li>Dashboard Trang chủ app (Xin chào + 3 ô thống kê) — Revamp HTML không có frame tương ứng; ghi nhận lệch, chưa chấm FAIL riêng nếu chưa có design chốt. </li>
</ul>

<p><b>Bằng chứng QA:</b> <code>projects/HKG/results/compare-mumu-revamp-2026-11-17T08-59-37/</code> (DIFF.md · ảnh mumu_* · revamp_frame_Mobile_*) </p>
<p><b>Sổ gốc:</b> <code>projects/HKG/defects/BUG-LIST.md</code> · L-143 </p>

---

## #8724 · P2 · Ready For Test

**Title:** [Tài liệu phiên] Nhóm tài liệu: tên khoảng trắng · xóa nhóm còn file ở gốc · thiếu ô chuẩn bị chung

**Changed:** 2026-12-08T07:21:59.98Z

### ReproSteps

(empty)

### Description

<p><strong>Environment:</strong> stag · UI <code>https://imeeting.ddns.net</code> · API <code>https://hopkhonggiay.ddns.net</code> </p>
<p><strong>Project:</strong> HKG (eCabinet) · Bundle <code>app-Cn6OAn0F.js</code> · Commit <code>060ded4</code> </p>
<p><strong>Run:</strong> <code>results/full-tl-d102-2026-11-19T03-34-57</code> · Alias <code>admin_A</code> </p>
<p><strong>Phạm vi ticket (QA cập nhật 19/11/2026):</strong> HKG_TLT_115 · HKG_TLT_119 · HKG_TLC_116 </p>
<p><strong>Đã gỡ khỏi ticket:</strong> HKG_TLT_112 (trùng tên Mat/MAT không phân biệt hoa thường) — QA chốt <em>không cần thiết</em>, không phải lỗi. </p>
<p><strong>Nguồn kỳ vọng:</strong> D-78 / D-102 · testcases/imeeting/tc-data/tl-update-221026.js </p>
<hr>
<p><strong>1) HKG_TLT_115 — Tên nhóm toàn khoảng trắng</strong> </p>
<ol>
<li>Thêm nhóm, tên chỉ gồm khoảng trắng → lưu nhóm. </li>
</ol>
<p><strong>Mong đợi:</strong> Không tạo nhóm (như validation tên trống). </p>
<p><strong>Thực tế:</strong> Runner còn thấy input khoảng trắng sau thao tác lưu; không có chặn rõ. </p>
<hr>
<p><strong>2) HKG_TLT_119 — Xóa nhóm đang có file</strong> </p>
<ol>
<li>Thêm nhóm <code>… Mat</code>, thêm file PDF vào nhóm → Lưu. </li>
<li>Xóa nhóm (xác nhận) → Lưu → mở lại. </li>
</ol>
<p><strong>Mong đợi:</strong> Nhóm và file không còn; file <em>không</em> xuất hiện trong nhóm gốc. </p>
<p><strong>Thực tế:</strong> Sau xóa, <code>valid_pdf_1KB.pdf</code> còn trong «Tài liệu chung» (ảnh). </p>
<hr>
<p><strong>3) HKG_TLC_116 — Thiếu ô người chuẩn bị chung</strong> </p>
<ol>
<li>Tạo phiên → tắt «Tự động duyệt» → tìm «Cá nhân/ Đơn vị chuẩn bị» (đầu tab hoặc cấu hình nhóm). </li>
</ol>
<p><strong>Mong đợi:</strong> Có ô chuẩn bị chung (D-102 / Q-HKG-275). Không thấy → Failed (UI thiếu), không Blocked. </p>
<p><strong>Thực tế:</strong> Popup «Cấu hình nhóm» có Đồng bộ / Đối tượng truy cập / Người duyệt — <em>không</em> có ô chuẩn bị. </p>
<hr>
<p><strong>Chạy lại:</strong> <code>node --use-system-ca projects/HKG/run-full-tl-d102.cjs HKG_TLT_115,HKG_TLT_119,HKG_TLC_116</code> </p>
<p><em>Ghi chú:</em> QA chọn sprint / Severity / Priority / Assign trên ADO. </p>

---

## #8765 · P2 · Ready For Test

**Title:** [Ủy quyền] Sau khi A ủy quyền cho B (B đã Đồng ý), A vẫn phát biểu / biểu quyết / điều khiển — chỉ được theo dõi

**Changed:** 2026-12-08T07:21:59.98Z

### ReproSteps

(empty)

### Description

<p><strong>Environment:</strong> test/dev </p>
<p><strong>Project:</strong> HKG </p>
<p><strong>Test:</strong> HKG_UQ_BLOCK_A </p>
<p><strong>URL:</strong> https://imeeting.ddns.net </p>
<p><strong>Expected:</strong> Sau khi A ủy quyền cho B và B đã Đồng ý: A vẫn được theo dõi quá trình phiên họp, nhưng không được phát biểu, biểu quyết, hay thực hiện hành động nào khác ngoài theo dõi. Chỉ B (người nhận đã Đồng ý) thay A tham dự và thao tác (phát biểu, biểu quyết, Bắt đầu/Kết thúc…). </p>
<p><strong>Actual:</strong> Đo 25/11/2026 trên imeeting.ddns.net (probe-uq-a-vote-chair):<br>1) A=thanh_vien ủy → B Đồng ý: A vẫn Tham gia / phát biểu (hiện «Người được ủy quyền &lt; Thành viên»); POST /api/survey-response của A = HTTP 200; B cũng vote HTTP 200.<br>2) A=chu_tri ủy → B Đồng ý: A vẫn Bắt đầu (status=2) và Kết thúc (status=3); diễn biến ghi «Người được ủy quyền &lt; Chủ trì». </p>
<p><strong>QA:</strong> Sửa kỳ vọng 25/11/2026 — A được theo dõi phiên; không phát biểu / biểu quyết / hành động khác ngoài theo dõi. </p>
<p><strong>Source:</strong> projects/HKG/results/wave3-uq-a-vote-chair-2026-11-25T06-44-44/ </p>

---

## #8832 · P2 · Ready For Test

**Title:** [Quản lý phiên họp] Danh sách cử/ủy quyền ĐV vẫn hiện người không thuộc đơn vị được mời

**Changed:** 2026-12-08T07:21:59.98Z

### ReproSteps

(empty)

### Description

<p><strong>Environment:</strong> Staging </p>
<p><strong>Project:</strong> HKG </p>
<p><strong>Chức năng:</strong> Quản lý phiên họp → Màn chờ → Ủy quyền / phân công thành viên đơn vị </p>
<p><strong>Các bước tái hiện:</strong> </p>
<ol><li>Chuẩn bị: có Đơn vị X (vd fixture QA-AUTOTEST Đơn vị test HKG) với thành viên A = «QA-AUTOTEST Thành viên»; có người D = «QA-AUTOTEST Người được ủy quyền» thuộc Nhóm Y nhưng <strong>không</strong> thuộc Đơn vị X. </li><li>Đăng nhập admin → tạo / công bố phiên họp <strong>chỉ mời Đơn vị X</strong> (không mời D với tư cách cá nhân). </li><li>Đăng nhập tài khoản Trưởng / Chủ trì của Đơn vị X → mở màn chờ phiên vừa tạo → Xác nhận tham gia nếu được yêu cầu. </li><li>Bấm «Ủy quyền thay mặt» (hoặc tương đương phân công cử người đi thay ĐV). </li><li>Trong danh sách «cá nhân/đơn vị có thể ủy quyền»: tìm «QA-AUTOTEST Thành viên» (đối chứng dương — phải thấy). </li><li>Tiếp tục tìm «QA-AUTOTEST Người được ủy quyền» (D — người ngoài ĐV X). </li> </ol>
<p><strong>Kết quả thực tế:</strong><br>Danh sách vẫn hiện được D («QA-AUTOTEST Người được ủy quyền») dù D không thuộc Đơn vị X được mời. Đối chứng: A thuộc ĐV vẫn hiện bình thường. </p>
<p><strong>Kết quả mong muốn:</strong><br>Danh sách cử / ủy quyền chỉ gồm thành viên thuộc Đơn vị X. Người chỉ thuộc nhóm ngoài ĐV không xuất hiện và không chọn được. </p>
<hr>
<p><strong>Technical Evidence</strong> (không trộn mô tả nghiệp vụ) </p>
<ul>
<li><strong>Test case:</strong> HKG_MOI_40 (D-105b G8) </li>
<li><strong>Automation:</strong> FAIL – Batch gap P1 27/11/2026 ~15:06 </li>
<li><strong>Evidence:</strong> `projects/HKG/results/wave3-d105-moi-gap-p1-rerun-2026-11-27T08-06-36` · hasInOu=true hasOutsider=true </li>
</ul>

---

## #8833 · P2 · Ready For Test

**Title:** [Quản lý phiên họp] Chỉ mời Nhóm — Trưởng ĐV (không thuộc nhóm) vẫn nhận lịch/TB phiên

**Changed:** 2026-12-08T06:24:28.55Z

### ReproSteps

(empty)

### Description

<p><strong>Environment:</strong> Staging </p>
<p><strong>Project:</strong> HKG </p>
<p><strong>Chức năng:</strong> Quản lý phiên họp → Mời nhóm / Lời mời &amp; thông báo </p>
<p><strong>Các bước tái hiện:</strong> </p>
<ol><li>Chuẩn bị Nhóm Y có thành viên A = «QA-AUTOTEST Thành viên»; đảm bảo Trưởng Đơn vị X = «QA-AUTOTEST Chủ trì» <strong>không</strong> thuộc Nhóm Y. </li><li>Đăng nhập admin → tạo / công bố phiên họp <strong>chỉ mời Nhóm Y</strong>, subset thành viên gồm A (không gồm Trưởng X). </li><li>Đăng nhập A → mở Lịch cá nhân / chuông: xác nhận A có sự kiện / TB phiên (đối chứng dương). </li><li>Đăng nhập Trưởng X → mở Lịch cá nhân và chuông thông báo → kiểm tra có sự kiện / TB của phiên vừa tạo hay không. </li> </ol>
<p><strong>Kết quả thực tế:</strong><br>Trưởng X vẫn nhận lịch cá nhân và TB phiên dù không thuộc Nhóm Y và phiên không mời Đơn vị X (calTruong=true, bellTruong=true). A vẫn có lịch đúng. </p>
<p><strong>Kết quả mong muốn:</strong><br>Khi chỉ mời Nhóm: Trưởng ĐV không thuộc subset nhóm không nhận TB/lịch chỉ vì là Trưởng. Chỉ thành viên trong subset nhóm mới nhận. </p>
<hr>
<p><strong>Technical Evidence</strong> (không trộn mô tả nghiệp vụ) </p>
<ul>
<li><strong>Test case:</strong> HKG_MOI_44 (D-105b G9) </li>
<li><strong>Automation:</strong> FAIL – Batch gap P1 27/11/2026 ~15:06 </li>
<li><strong>Evidence:</strong> `projects/HKG/results/wave3-d105-moi-gap-p1-rerun-2026-11-27T08-06-36/evidence/HKG_MOI_44/` · calA=true calTruong=true bellTruong=true </li>
</ul>

---

## #8834 · P2 · Ready For Test

**Title:** [Quản lý phiên họp] Gỡ thành viên khỏi Nhóm sau khi chỉ mời nhóm — người đó vẫn còn lịch phiên

**Changed:** 2026-12-08T06:24:28.55Z

### ReproSteps

(empty)

### Description

<p><strong>Environment:</strong> Staging </p>
<p><strong>Project:</strong> HKG </p>
<p><strong>Chức năng:</strong> Quản lý phiên họp + Quản trị › Nhóm tổng hợp (membership sau Công bố) </p>
<p><strong>Các bước tái hiện:</strong> </p>
<ol><li>Chuẩn bị Nhóm Y có A = «QA-AUTOTEST Thành viên» (và có thể thêm thành viên khác để nhóm không rỗng sau khi gỡ). </li><li>Đăng nhập admin → tạo / công bố phiên họp <strong>chỉ mời Nhóm Y</strong>, subset lúc mời gồm A. </li><li>Đăng nhập A → mở Lịch cá nhân: xác nhận A có sự kiện phiên (đối chứng trước khi gỡ). </li><li>Đăng nhập admin → Quản trị hệ thống → Nhóm tổng hợp → Sửa Nhóm Y → gỡ A khỏi thành viên → Lưu thành công. </li><li>Đăng nhập lại A → mở Lịch cá nhân / chuông / thử mở màn chờ phiên: kiểm tra còn sự kiện / quyền dự hay không. </li> </ol>
<p><strong>Kết quả thực tế:</strong><br>Sau khi gỡ A khỏi Nhóm Y (Lưu thành công), A vẫn còn lịch phiên (calBefore=true, calAfter=true). </p>
<p><strong>Kết quả mong muốn:</strong><br>Khi phiên chỉ dựa nguồn Nhóm Y: sau khi A bị gỡ khỏi nhóm, A mất lịch/TB và không còn quyền tham dự phiên đó. </p>
<hr>
<p><strong>Technical Evidence</strong> (không trộn mô tả nghiệp vụ) </p>
<ul>
<li><strong>Test case:</strong> HKG_MOI_47 (D-105b G10/G13) </li>
<li><strong>Automation:</strong> FAIL – Batch gap P1 27/11/2026 ~15:06 </li>
<li><strong>Evidence:</strong> `projects/HKG/results/wave3-d105-moi-gap-p1-rerun-2026-11-27T08-06-36` · ui=saved · calAfter=true </li>
</ul>

---

## #8853 · P3 · Ready For Test

**Title:** [HKG][Phiên họp] Thực hiện chọn loại phòng họp có 3 thư ký A, B, C sau đó thực hiện kiểm tra hiển thị thư ký Lỗi: hệ thống mặc định chọn 3 thư ký A,B, C

**Changed:** 2026-12-08T06:24:28.55Z

### ReproSteps

(empty)

### Description

<div>Các bước thực hiện:&nbsp; </div><div><ol><li>Thực hiện tạo loại phòng A có 3 thư ký A, B, C </li><li>Thực hiện tạo phiên họp với loại phòng A </li> </ol><div>Kết quả thực tế:&nbsp; </div><div>Hệ thống hiển thị phiên họp với 3 thư ký A, B, C </div><div>(Chi tiết video đính kèm) </div><div>Mong muốn: Buộc người dùng phải chọn 1 trong 3 thư ký vì thư ký chỉ được chọn 1 người </div> </div>

---

## #8865 · P2 · Ready For Test

**Title:** [Phiên họp] Không thể tạo thư mục mới trong khu vực Cá nhân khi phiên họp đang diễn ra – API trả lỗi 500

**Changed:** 2026-12-08T07:21:59.98Z

### ReproSteps

(empty)

### Description

<div><p><span><span><strong>Module:</strong></span></span><span> Phiên họp đang diễn ra → Tài liệu → Cá nhân</span> </p><p><span><span><strong>Steps to Reproduce:</strong></span></span> </p><ol><li><div><div><p><span>Truy cập một phiên họp đang diễn ra bằng tài khoản Chủ trì.</span> </p> </div> </div> </li><li><div><div><p><span>Tại khu vực Tài liệu, chọn tab </span><span><span><strong>Cá nhân</strong></span></span><span>.</span> </p> </div> </div> </li><li><div><div><p><span>Click </span><span><span><strong>Thư mục mới</strong></span></span><span>.</span> </p> </div> </div> </li><li><div><div><p><span>Nhập tên thư mục (ví dụ: </span><code><span>22</span></code><span>).</span> </p> </div> </div> </li><li><div><div><p><span>Click </span><span><span><strong>Tạo</strong></span></span><span>.</span> </p> </div> </div> </li><li><div><div><p><span>Kiểm tra kết quả trên giao diện và Network.</span> </p> </div> </div> </li> </ol><p><span><span><strong>Actual Result:</strong></span></span> </p><ul><li><div><div><p><span>Không tạo được thư mục mới.</span> </p> </div> </div> </li><li><div><div><p><span>API tạo thư mục trả về </span><span><span><strong>500 Internal Server Error</strong></span></span><span> (Method: POST).</span> </p> </div> </div> </li><li><div><div><p><span>Thư mục không được tạo thành công.</span> </p> </div> </div> </li><li><p><span><img src="https://dev.azure.com/bpn25106/059353eb-0fa9-49ba-83f8-8d6c1e5b7307/_apis/wit/attachments/fceb21c5-0abc-424c-b23c-86232347ca7a?fileName=image.png" alt=Image><br></span> </p> </li> </ul><p><span><span><strong>Expected Result:</strong></span></span> </p><p><span>Hệ thống tạo thư mục mới thành công trong khu vực Cá nhân và hiển thị thư mục vừa tạo trong danh sách tài liệu.</span> </p><p><span><span><strong>Thông tin kỹ thuật:</strong></span></span> </p><ul><li><div><div><p><span>Request Method: </span><code><span>POST</span></code> </p> </div> </div> </li><li><div><div><p><span>Status Code: </span><code><span>500 Internal Server Error</span></code> </p> </div> </div> </li><li><div><div><p><span>API: </span><code><span>.../api/meetings/.../personal-documents/folders</span></code> </p> </div> </div> </li><li><div><div><p><span>Thời điểm ghi nhận: 01/12/2026.</span> </p> </div> </div> </li> </ul><br> </div>

---

## #8869 · P3 · Ready For Test

**Title:** [Phiên họp] Danh sách ghi chú chưa hiển thị thông tin người tạo, thời gian tạo và sắp xếp sai thứ tự

**Changed:** 2026-12-08T06:24:28.55Z

### ReproSteps

(empty)

### Description

<div><p><span><span><strong>Module:</strong></span></span><span> Phiên họp đang diễn ra → Ghi chú</span> </p><p><span><span><strong>Steps to Reproduce:</strong></span></span> </p><ol><li><div><div><p><span>Truy cập một phiên họp đang diễn ra.</span> </p> </div> </div> </li><li><div><div><p><span>Mở chức năng </span><span><span><strong>Ghi chú</strong></span></span><span>.</span> </p> </div> </div> </li><li><div><div><p><span>Tạo nhiều ghi chú với nội dung khác nhau.</span> </p> </div> </div> </li><li><div><div><p><span>Quan sát danh sách ghi chú sau khi tạo.</span> </p> </div> </div> </li> </ol><p><span><span><strong>Actual Result:</strong></span></span> </p><ul><li><div><div><p><span>Danh sách ghi chú không hiển thị thông tin người tạo ghi chú.</span> </p> </div> </div> </li><li><div><div><p><span>Không hiển thị thời gian tạo ghi chú.</span> </p> </div> </div> </li><li><div><div><p><span>Ghi chú mới nhất đang hiển thị ở trên cùng.</span> </p> </div> </div> </li> </ul><div><img src="https://dev.azure.com/bpn25106/059353eb-0fa9-49ba-83f8-8d6c1e5b7307/_apis/wit/attachments/e34ebc02-d27d-404a-9ecd-4f783d37da4c?fileName=image.png" alt=Image><br> </div><p><span><span><strong>Expected Result:</strong></span></span> </p><ul><li><div><div><p><span>Mỗi ghi chú cần hiển thị đầy đủ:</span> </p><ul><li><div><div><p><span>Người tạo ghi chú.</span> </p> </div> </div> </li><li><div><div><p><span>Thời gian tạo ghi chú.</span> </p> </div> </div> </li><li><div><div><p><span>Nội dung ghi chú.</span> </p> </div> </div> </li> </ul> </div> </div> </li><li><div><div><p><span>Sắp xếp ghi chú theo thời gian tạo tăng dần: </span><span><span><strong>ghi chú cũ ở trên, ghi chú mới nhất ở dưới cùng</strong></span></span><span>.</span> </p> </div> </div> </li> </ul><br> </div>

---

## #8931 · P2 · Ready For Test

**Title:** [Phiên họp] thanh_vien OData Meetings lộ phiên Bản nháp không mời (IDOR) — HKG_DSP_85

**Changed:** 2026-12-08T06:24:28.55Z

### ReproSteps

(empty)

### Description

<p><strong>Environment:</strong> stag · UI https://imeeting.ddns.net · API https://hopkhonggiay.ddns.net </p>
<p><strong>Project:</strong> HKG </p>
<p><strong>Chức năng:</strong> Danh sách phiên họp — OData Meetings </p>
<p><strong>Các bước tái hiện:</strong> </p>
<ol><li>Admin tạo phiên Bản nháp QA-AUTOTEST DSP_85 (không mời thanh_vien) </li><li>Đăng nhập thanh_vien </li><li>Gọi OData Meetings filter contains(Title, DSP_85) </li><li>Đọc HTTP status + số dòng + tiêu đề </li> </ol>
<p><strong>Kết quả thực tế:</strong><br>HTTP 200 · dòng=1 · lộ tiêu đề phiên=true · meetingId có giá trị </p>
<p><strong>Kết quả mong muốn:</strong><br>4xx (kỳ vọng 403) hoặc 200 với danh sách rỗng; không được 2xx kèm tiêu đề phiên Bản nháp không mời </p>
<hr><p><strong>Technical Evidence</strong> (không trộn mô tả nghiệp vụ) </p>
<ul><li><strong>Test case:</strong> HKG_DSP_85 — thanh_vien OData Meetings không lộ phiên Bản nháp không mời </li><li><strong>Automation:</strong> node --use-system-ca projects/HKG/run-security-lane-20261028.js HKG_DSP_85 </li><li><strong>Evidence:</strong> evidence/HKG_DSP_85/HKG_DSP_85__odata-tv.png </li><li><strong>Error / log:</strong> HTTP 200 lộ tiêu đề phiên Bản nháp không mời </li><li><strong>URL:</strong> https://imeeting.ddns.net/admin/meetings </li><li><strong>AI class:</strong> PRODUCT_BUG (strong) </li> </ul>

---

## #8936 · P2 · Ready For Test

**Title:** [Thư viện tài liệu] Upload file .exe được API chấp nhận (HTTP 200)

**Changed:** 2026-12-08T06:24:28.55Z

### ReproSteps

(empty)

### Description

<p><strong>Environment:</strong> stag · UI https://imeeting.ddns.net · API https://hopkhonggiay.ddns.net </p>
<p><strong>Project:</strong> HKG </p>
<p><strong>Chức năng:</strong> Thư viện tài liệu — upload </p>
<p><strong>Các bước tái hiện:</strong> </p>
<ol><li>Đăng nhập admin_A hoặc actor theo case </li><li>Upload tệp .exe qua API thư viện </li><li>Đọc HTTP status </li> </ol>
<p><strong>Kết quả thực tế:</strong><br>HTTP 200 </p>
<p><strong>Kết quả mong muốn:</strong><br>4xx / từ chối upload .exe </p>
<hr><p><strong>Technical Evidence</strong> (không trộn mô tả nghiệp vụ) </p>
<ul><li><strong>Test case:</strong> HKG_TVT_106 — [Thư viện tài liệu] Upload file .exe được API chấp nhận (HTTP 200) </li><li><strong>Automation:</strong> node --use-system-ca projects/HKG/run-security-lane-rest.js HKG_TVT_106 </li><li><strong>Evidence:</strong> HKG_TVT_106/HKG_TVT_106__tvt106.png </li><li><strong>Error / log:</strong> HTTP 200 </li><li><strong>URL:</strong> https://imeeting.ddns.net </li><li><strong>AI class:</strong> PRODUCT_BUG (strong) </li> </ul>

---

## #8943 · P2 · Ready For Test

**Title:** [Ủy quyền] Sau Đồng ý + Bắt đầu phiên — người nhận không có «Tham gia phiên họp» / không vào phòng

**Changed:** 2026-12-08T06:24:28.55Z

### ReproSteps

(empty)

### Description

<p><strong>Environment:</strong> stag · UI https://imeeting.ddns.net · API https://hopkhonggiay.ddns.net </p>
<p><strong>Project:</strong> HKG </p>
<p><strong>Chức năng:</strong> Ủy quyền — màn chờ / vào phòng </p>
<p><strong>Các bước tái hiện:</strong> </p>
<ol><li>admin_A seed phiên Công bố có chu_tri/thanh_vien (nguoi_uy_quyen ngoài mời) </li><li>thanh_vien Ủy quyền thay mặt → chọn nguoi_uy_quyen → Lưu </li><li>nguoi_uy_quyen Đồng ý ủy quyền (trước Bắt đầu) </li><li>chu_tri Xác nhận → tới giờ → Bắt đầu phiên họp (status=2) </li><li>nguoi_uy_quyen mở màn chờ / lịch → tìm «Tham gia phiên họp» → vào phòng </li> </ol>
<p><strong>Kết quả thực tế:</strong><br>Đồng ý ủy quyền trước khi Bắt đầu OK (trạng thái Tham gia, có Người thay mặt). Sau Bắt đầu phiên: nút rỗng; không bấm được «Tham gia phiên họp»; URL không có join=1. checks: coNutThamGia=false, vaoPhong=false. </p>
<p><strong>Kết quả mong muốn:</strong><br>Sau Đồng ý ủy quyền và chủ trì Bắt đầu phiên (Đang diễn ra): người nhận có nút «Tham gia phiên họp», vào phòng (URL có join=1), header hiện tiêu đề phiên (MTT_6). </p>
<hr><p><strong>Technical Evidence</strong> (không trộn mô tả nghiệp vụ) </p>
<ul><li><strong>Test case:</strong> HKG_UQ_31 — Đồng ý ủy quyền → sau khi phiên bắt đầu, người nhận vào phòng được </li><li><strong>Automation:</strong> ONLY=HKG_UQ_31 node --use-system-ca projects/HKG/run-wave3-uq.js </li><li><strong>Evidence:</strong> results/wave3-uq-rerun-2026-12-03T07-11-02/evidence/HKG_UQ_31/ </li><li><strong>Error / log:</strong> coNutThamGia=false · vaoPhong=false · nút rỗng sau Bắt đầu </li><li><strong>URL:</strong> https://imeeting.ddns.net/admin/meetings/scheduler </li><li><strong>AI class:</strong> PRODUCT_BUG (strong) </li> </ul>

---

## #8944 · P2 · Ready For Test

**Title:** [Phân quyền] Sau khi gỡ khỏi thành phần, thanh_vien vẫn đọc chi tiết phiên / tài liệu (HTTP 200, leak)

**Changed:** 2026-12-08T06:24:28.55Z

### ReproSteps

(empty)

### Description

<p><strong>Environment:</strong> stag · UI https://imeeting.ddns.net · API https://hopkhonggiay.ddns.net </p>
<p><strong>Project:</strong> HKG </p>
<p><strong>Chức năng:</strong> Phân quyền — thành phần phiên / IDOR </p>
<p><strong>Các bước tái hiện:</strong> </p>
<ol><li>Admin seed phiên Công bố có thanh_vien trong thành phần </li><li>thanh_vien GET /api/meeting-config/{id} → 200 (còn quyền) </li><li>Admin PUT meeting-config gỡ ParticipantId của thanh_vien </li><li>Cùng Bearer thanh_vien GET lại meeting-config và get-document-topics </li><li>Đọc HTTP + thân có Title/MeetingInformation </li> </ol>
<p><strong>Kết quả thực tế:</strong><br>before=200 put=200 after=200 docs=200 leak=true </p>
<p><strong>Kết quả mong muốn:</strong><br>Sau khi bị gỡ khỏi thành phần: 4xx (hoặc 200 không lộ dữ liệu phiên/tài liệu) khi phát lại request đọc chi tiết / tài liệu (HKG_PQ_28) </p>
<hr><p><strong>Technical Evidence</strong> (không trộn mô tả nghiệp vụ) </p>
<ul><li><strong>Test case:</strong> HKG_PQ_28 — [Phân quyền] Sau khi gỡ khỏi thành phần, thanh_vien vẫn đọc chi tiết phiên / tài liệu (HTTP 200, leak) </li><li><strong>Automation:</strong> HKG_LANE_SECURITY=1 node --use-system-ca projects/HKG/run-security-lane-rest.js HKG_PQ_28 </li><li><strong>Evidence:</strong> HKG_PQ_28/HKG_PQ_28__pq28.png </li><li><strong>Error / log:</strong> before=200 put=200 after=200 docs=200 leak=true </li><li><strong>URL:</strong> https://imeeting.ddns.net </li><li><strong>AI class:</strong> PRODUCT_BUG (strong) </li> </ul>

---

## #8947 · P2 · Ready For Test

**Title:** [Ủy quyền ĐV] Phân công nhiều TV ĐV — chọn 2 nhưng sau Lưu chỉ còn 1 ủy quyền

**Changed:** 2026-12-08T06:24:31.87Z

### ReproSteps

(empty)

### Description

<p><strong>Environment:</strong> stag · UI https://imeeting.ddns.net · API https://hopkhonggiay.ddns.net </p>
<p><strong>Project:</strong> HKG </p>
<p><strong>Chức năng:</strong> Ủy quyền / phân công ĐV </p>
<p><strong>Các bước tái hiện:</strong> </p>
<ol><li>admin_A seed phiên Công bố mời ĐV fixture QA-AUTOTEST Đơn vị test HKG + chu_tri/thu_ky </li><li>chu_tri (trưởng) mở màn chờ → Ủy quyền thay mặt / phân công </li><li>Chọn QA-AUTOTEST Thành viên + QA-AUTOTEST Hỗ trợ → Lưu </li><li>Đọc Đã ủy quyền / GET meetingAttendeeDelegates </li> </ol>
<p><strong>Kết quả thực tế:</strong><br>Chọn được 2 (delegated=true) nhưng GET meetingAttendeeDelegates chỉ còn dl=1; calB=true. Runner dùng «Ủy quyền thay mặt» (deep-link ĐV không mở được) — sau Lưu chỉ giữ 1 người. </p>
<p><strong>Kết quả mong muốn:</strong><br>Phiên mời ĐV: đại diện/trưởng phân công trên màn chờ chọn được ≥2 thành viên ĐV → Lưu → Đã ủy quyền ≥2 (D-105 D13/D17). </p>
<hr><p><strong>Technical Evidence</strong> (không trộn mô tả nghiệp vụ) </p>
<ul><li><strong>Test case:</strong> HKG_UQ_88 — Phiên mời ĐV — phân công chọn được nhiều TV ĐV </li><li><strong>Automation:</strong> ONLY=HKG_UQ_88 node --use-system-ca projects/HKG/run-d105-full.js </li><li><strong>Evidence:</strong> results/wave3-d105-full-rerun-2026-12-03T07-32-43/evidence/HKG_UQ_88/ </li><li><strong>Error / log:</strong> delegated=true dl=1 (kỳ vọng ≥2) · calB=true </li><li><strong>URL:</strong> https://imeeting.ddns.net/admin/meetings/scheduler </li><li><strong>AI class:</strong> PRODUCT_BUG (strong) </li> </ul>

---

## #8952 · P2 · Ready For Test

**Title:** [Phiếu trong phiên] Hủy phiên khi phiếu Đang biểu quyết không cảnh báo / không «Đi đến màn phiếu»

**Changed:** 2026-12-08T06:24:31.87Z

### ReproSteps

(empty)

### Description

<p><strong>Environment:</strong> stag · UI https://imeeting.ddns.net · API https://hopkhonggiay.ddns.net </p>
<p><strong>Project:</strong> HKG </p>
<p><strong>Chức năng:</strong> Phiếu lấy ý kiến trong phiên — Hủy phiên (D-39) </p>
<p><strong>Các bước tái hiện:</strong> </p>
<ol><li>admin_A dựng phiên Công bố, gắn phiếu vào phiên, Chạy phiếu → status Processing/Đang biểu quyết </li><li>Mở Sửa phiên → bấm «Hủy phiên họp» </li><li>Đọc nội dung popup: có cảnh báo phiếu đang chạy và nút/hướng «Đi đến màn phiếu» không </li><li>Nếu có hướng 2 → bấm và kiểm URL danh sách phiếu </li> </ol>
<p><strong>Kết quả thực tế:</strong><br>surveyStatus=Processing; dlg chỉ «Hủy phiên họp … Lý do hủy * Gửi Hủy»; warn=false; nav=false; không có «Đi đến màn phiếu» </p>
<p><strong>Kết quả mong muốn:</strong><br>Khi phiếu đang chạy (Processing/Đang biểu quyết), bấm «Hủy phiên họp» → cảnh báo phiếu đang chạy + hướng «Đi đến màn phiếu» → điều hướng /admin/votings/surveys (D-39) </p>
<hr><p><strong>Technical Evidence</strong> (không trộn mô tả nghiệp vụ) </p>
<ul><li><strong>Test case:</strong> HKG_PLP_57b — [Phiếu trong phiên] Hủy phiên khi phiếu Đang biểu quyết không cảnh báo / không «Đi đến màn phiếu» </li><li><strong>Automation:</strong> node --use-system-ca projects/HKG/probe-d108-retry.js HKG_PLP_57b </li><li><strong>Evidence:</strong> projects/HKG/results/probe-d108-retry-2026-12-03T08-11-43/evidence/HKG_PLP_57b/HKG_PLP_57b__canh-bao.png · projects/HKG/results/probe-d108-retry-2026-12-03T08-11-43/evidence/HKG_PLP_57b/HKG_PLP_57b__sau-chay.png </li><li><strong>Error / log:</strong> surveyStatus=Processing; dlg chỉ «Hủy phiên họp … Lý do hủy * Gửi Hủy»; warn=false; nav=false; không có «Đi đến màn phiếu» </li><li><strong>URL:</strong> https://imeeting.ddns.net/admin/meetings </li><li><strong>AI class:</strong> PRODUCT_BUG (strong) </li> </ul>

---

## #8954 · P2 · Ready For Test

**Title:** [Ủy quyền ĐV] Đổi trưởng giữa chừng — trưởng mới không mở được ủy quyền/phân công trên màn chờ

**Changed:** 2026-12-08T06:24:31.87Z

### ReproSteps

(empty)

### Description

<p><strong>Environment:</strong> stag · UI https://imeeting.ddns.net · API https://hopkhonggiay.ddns.net </p>
<p><strong>Project:</strong> HKG </p>
<p><strong>Chức năng:</strong> Ủy quyền / phân công ĐV · đổi trưởng </p>
<p><strong>Các bước tái hiện:</strong> </p>
<ol><li>admin_A seed phiên Công bố mời ĐV fixture QA-AUTOTEST Đơn vị test HKG </li><li>Cấu hình đơn vị › Thay đổi trưởng → chọn username QA_TV (thanh_vien) → Lưu </li><li>Đăng nhập thanh_vien → mở màn chờ phiên → thử «Ủy quyền đại diện / Ủy quyền thay mặt / phân công» </li><li>Đăng nhập chu_tri (trưởng cũ) → đọc nút đại diện ĐV </li><li>Restore trưởng QA_chutri </li> </ol>
<p><strong>Kết quả thực tế:</strong><br>Đổi trưởng fixture sang QA_TV (thanh_vien) thành công (changed=true). Trưởng cũ (chu_tri) không còn «Ủy quyền đại diện» (oldBlocked=true). Trưởng mới mở màn chờ: không bấm được «Ủy quyền đại diện|Ủy quyền thay mặt|phân công» (newOk=false / truongMoiThaoTac=false). </p>
<p><strong>Kết quả mong muốn:</strong><br>Sau đổi trưởng ĐV (Cấu hình › Thay đổi): trưởng mới thao tác ủy quyền/phân công trên màn chờ phiên mời ĐV được; trưởng cũ không còn quyền đại diện ĐV (D-105 A2 · HKG_UQ_92). </p>
<hr><p><strong>Technical Evidence</strong> (không trộn mô tả nghiệp vụ) </p>
<ul><li><strong>Test case:</strong> HKG_UQ_92 — Đổi trưởng giữa chừng — trưởng mới ủy quyền được; trưởng cũ không </li><li><strong>Automation:</strong> ONLY=HKG_UQ_92 node --use-system-ca projects/HKG/run-d105-full.js </li><li><strong>Evidence:</strong> results/wave3-d105-full-rerun-2026-12-03T08-03-48/evidence/HKG_UQ_92/ </li><li><strong>Error / log:</strong> changed=true newOk=false oldBlocked=true · truongMoiThaoTac=false </li><li><strong>URL:</strong> https://imeeting.ddns.net/admin/identity/organization-units </li><li><strong>AI class:</strong> PRODUCT_BUG (strong) </li> </ul>

---

## #9003 · P2 · Ready For Test

**Title:** [Diễn biến] Tab đang sửa không được báo tải lại khi tab kia đã xóa diễn biến (toast Rejected)

**Changed:** 2026-12-08T06:24:31.87Z

### ReproSteps

(empty)

### Description

<p><strong>Environment:</strong> stag · UI https://imeeting.ddns.net </p>
<p><strong>Project:</strong> HKG </p>
<p><strong>Chức năng:</strong> Trong phiên — Diễn biến (hai tab/phiên) </p>
<p><strong>Các bước tái hiện:</strong> </p>
<ol><li>chu_tri và thu_ky vào cùng phiên Đang diễn ra, mở panel Diễn biến </li><li>chu_tri thêm diễn biến `QA-AUTOTEST DBP_81 ` </li><li>thu_ky: More → Chỉnh sửa nội dung diễn biến đó (chưa Gửi) </li><li>chu_tri: More → Xóa → xác nhận xóa diễn biến </li><li>thu_ky: bấm Gửi/Lưu bản sửa → đọc toast và feed </li> </ol>
<p><strong>Kết quả thực tế:</strong><br>chu_tri xóa khi thu_ky đang sửa → thu_ky bấm Gửi: toast «Rejected»; thu_ky vẫn thấy diễn biến trong feed; không 5xx. Không có toast/hướng «tải lại trang». </p>
<p><strong>Kết quả mong muốn:</strong><br>Thao tác trên bản ghi đã bị đổi/xóa ở tab/phiên khác phải báo bản ghi đã thay đổi / yêu cầu tải lại trang (D-98 · DBP_81). Không ghi đè im lặng; chỉ «Rejected» không đủ. </p>
<hr><p><strong>Technical Evidence</strong> (không trộn mô tả nghiệp vụ) </p>
<ul><li><strong>Test case:</strong> HKG_DBP_81 — [Diễn biến] Tab đang sửa không được báo tải lại khi tab kia đã xóa diễn biến (toast Rejected) </li><li><strong>Automation:</strong> ONLY=HKG_DBP_81 node --use-system-ca projects/HKG/run-wave3-db.js </li><li><strong>Evidence:</strong> projects/HKG/results/wave3-db-rerun-2026-12-03T11-49-08/evidence/HKG_DBP_81/HKG_DBP_81__thu-ky.png </li><li><strong>Error / log:</strong> chu_tri xóa khi thu_ky đang sửa → thu_ky bấm Gửi: toast «Rejected»; thu_ky vẫn thấy diễn biến trong feed; không 5xx. Không có toast/hướng «tải lại trang». </li><li><strong>URL:</strong> https://imeeting.ddns.net </li><li><strong>AI class:</strong> PRODUCT_BUG (strong) </li> </ul>

---

## #9004 · P3 · Ready For Test

**Title:** [Tài liệu nội dung] Xóa nhóm Mat rồi Lưu — nhóm vẫn còn (file/nhóm không biến)

**Changed:** 2026-12-08T06:24:31.87Z

### ReproSteps

(empty)

### Description

<p><strong>Environment:</strong> stag · UI https://imeeting.ddns.net · API https://hopkhonggiay.ddns.net </p>
<p><strong>Project:</strong> HKG </p>
<p><strong>Chức năng:</strong> Tài liệu phiên — Xóa nhóm của nội dung </p>
<p><strong>Các bước tái hiện:</strong> </p>
<ol><li>admin_A: phiên Công bố → thêm ND1 → tab Tài liệu ND → thêm nhóm Mat → upload PDF → Lưu </li><li>Mở lại → ND → Xóa nhóm Mat → Lưu </li><li>Mở lại scope ND + phiên: đọc còn nhóm Mat / file không </li> </ol>
<p><strong>Kết quả thực tế:</strong><br>FAIL: «nhóm Mat của nội dung đã mất»=false. Evidence nd-sau-luu vẫn thấy «QA-AUTOTEST TLT_130 … Mat» trong danh sách nhóm. </p>
<p><strong>Kết quả mong muốn:</strong><br>Xóa nhóm Mat của nội dung → Lưu → mở lại: không còn nhóm Mat; file không chuyển về nhóm gốc ND/phiên </p>
<hr><p><strong>Technical Evidence</strong> (không trộn mô tả nghiệp vụ) </p>
<ul><li><strong>Test case:</strong> HKG_TLT_130 — [Tài liệu nội dung] Xóa nhóm Mat rồi Lưu — nhóm vẫn còn (file/nhóm không biến) </li><li><strong>Automation:</strong> node --use-system-ca projects/HKG/run-full-tl-d102.cjs TLT_130 </li><li><strong>Evidence:</strong> projects/HKG/results/full-tl-d102-2026-12-03T11-10-31/evidence/HKG_TLT_130/HKG_TLT_130__nd-sau-luu.png · projects/HKG/results/full-tl-d102-2026-12-03T11-10-31/evidence/HKG_TLT_130/HKG_TLT_130__truoc-xoa.png · projects/HKG/results/full-tl-d102-2026-12-03T11-10-31/evidence/HKG_TLT_130/HKG_TLT_130__sau-xoa.png </li><li><strong>Error / log:</strong> FAIL: «nhóm Mat của nội dung đã mất»=false. Evidence nd-sau-luu vẫn thấy «QA-AUTOTEST TLT_130 … Mat» trong danh sách nhóm. </li><li><strong>URL:</strong> https://imeeting.ddns.net </li><li><strong>AI class:</strong> PRODUCT_BUG (strong) </li> </ul>

---

## #9005 · P3 · Ready For Test

**Title:** [Tài liệu] Chặn trùng tên nhóm giữa phiên và nội dung (D-102 cho phép khác phạm vi)

**Changed:** 2026-12-08T06:24:31.87Z

### ReproSteps

(empty)

### Description

<p><strong>Environment:</strong> stag · UI https://imeeting.ddns.net · API https://hopkhonggiay.ddns.net </p>
<p><strong>Project:</strong> HKG </p>
<p><strong>Chức năng:</strong> Tài liệu phiên — Tên nhóm theo phạm vi </p>
<p><strong>Các bước tái hiện:</strong> </p>
<ol><li>admin_A: tab Tài liệu phiên → thêm nhóm Mat </li><li>Thêm nội dung ND1 → scope ND → thêm nhóm cùng tên Mat → Lưu </li><li>Đọc toast; mở lại phiên + ND: còn cả hai nhóm Mat không </li> </ol>
<p><strong>Kết quả thực tế:</strong><br>Toast: «Không thể đặt trùng tên nhóm tài liệu». Checks: không bị chặn=false; còn Mat phiên/ND=false. Ảnh ND sau mở lại: chỉ «Tài liệu chung» (1 nhóm). </p>
<p><strong>Kết quả mong muốn:</strong><br>Thêm nhóm «Mat» ở phiên rồi cùng tên ở ND → Lưu OK; còn Mat ở phiên và ở ND </p>
<hr><p><strong>Technical Evidence</strong> (không trộn mô tả nghiệp vụ) </p>
<ul><li><strong>Test case:</strong> HKG_TLT_131 — [Tài liệu] Chặn trùng tên nhóm giữa phiên và nội dung (D-102 cho phép khác phạm vi) </li><li><strong>Automation:</strong> node --use-system-ca projects/HKG/run-full-tl-d102.cjs TLT_131 </li><li><strong>Evidence:</strong> projects/HKG/results/full-tl-d102-2026-12-03T11-10-31/evidence/HKG_TLT_131/HKG_TLT_131__nd.png · projects/HKG/results/full-tl-d102-2026-12-03T11-10-31/evidence/HKG_TLT_131/HKG_TLT_131__phien.png </li><li><strong>Error / log:</strong> Toast: «Không thể đặt trùng tên nhóm tài liệu». Checks: không bị chặn=false; còn Mat phiên/ND=false. Ảnh ND sau mở lại: chỉ «Tài liệu chung» (1 nhóm). </li><li><strong>URL:</strong> https://imeeting.ddns.net </li><li><strong>AI class:</strong> PRODUCT_BUG (strong) </li> </ul>

---

## #9006 · P3 · Ready For Test

**Title:** [Tài liệu] Thêm từ thư viện cá nhân vào nhóm Mật — file không nằm trong nhóm

**Changed:** 2026-12-08T06:24:31.87Z

### ReproSteps

(empty)

### Description

<p><strong>Environment:</strong> stag · UI https://imeeting.ddns.net · API https://hopkhonggiay.ddns.net </p>
<p><strong>Project:</strong> HKG </p>
<p><strong>Chức năng:</strong> Tài liệu phiên — Thư viện cá nhân → nhóm </p>
<p><strong>Các bước tái hiện:</strong> </p>
<ol><li>admin_A: phiên Công bố → thêm nhóm Mat </li><li>Thêm file vào thư viện cá nhân (nếu thiếu) → trên dòng nhóm / empty-state chọn từ thư viện → gắn vào Mat → Lưu </li><li>Mở lại: đọc file trong nhóm Mat </li> </ol>
<p><strong>Kết quả thực tế:</strong><br>FAIL: nhóm Mật tồn tại=true; file từ thư viện trong nhóm Mật=false. Residual: TV admin còn file QA-AUTOTEST_TLT_134_…_TL1.pdf. </p>
<p><strong>Kết quả mong muốn:</strong><br>Thư viện cá nhân → chọn file → vào nhóm Mat → Lưu → mở lại thấy file trong nhóm Mat </p>
<hr><p><strong>Technical Evidence</strong> (không trộn mô tả nghiệp vụ) </p>
<ul><li><strong>Test case:</strong> HKG_TLT_134 — [Tài liệu] Thêm từ thư viện cá nhân vào nhóm Mật — file không nằm trong nhóm </li><li><strong>Automation:</strong> node --use-system-ca projects/HKG/run-full-tl-d102.cjs TLT_134 </li><li><strong>Evidence:</strong> projects/HKG/results/full-tl-d102-2026-12-03T11-10-31/evidence/HKG_TLT_134/HKG_TLT_134__mo-lai.png · projects/HKG/results/full-tl-d102-2026-12-03T11-10-31/evidence/HKG_TLT_134/HKG_TLT_134__bam-thu-vien.png · projects/HKG/results/full-tl-d102-2026-12-03T11-10-31/evidence/HKG_TLT_134/HKG_TLT_134__thu-vien.png </li><li><strong>Error / log:</strong> FAIL: nhóm Mật tồn tại=true; file từ thư viện trong nhóm Mật=false. Residual: TV admin còn file QA-AUTOTEST_TLT_134_…_TL1.pdf. </li><li><strong>URL:</strong> https://imeeting.ddns.net </li><li><strong>AI class:</strong> PRODUCT_BUG (strong) </li> </ul>

---

## #9008 · P3 · Ready For Test

**Title:** [Giấy mời] Sao chép phiên có giấy mời → không tạo bản sao / bản sao không có GM (HKG_GME_147)

**Changed:** 2026-12-08T06:24:31.87Z

### ReproSteps

(empty)

### Description

<p><strong>Environment:</strong> stag · UI https://imeeting.ddns.net · API https://hopkhonggiay.ddns.net </p>
<p><strong>Project:</strong> HKG </p>
<p><strong>Chức năng:</strong> Giấy mời &amp; Email — sao chép phiên </p>
<p><strong>Các bước tái hiện:</strong> </p>
<ol><li>Login admin_A · tạo/mở phiên Công bố · Sửa → tải GM.docx vào khối Giấy mời → Lưu (xác nhận «Vẫn lưu» nếu popup trùng phòng) </li><li>Đóng form → danh sách phiên → Sao chép dòng phiên nguồn </li><li>Đặt tiêu đề bản sao → Công bố </li><li>Đọc toast; OData/Meetings theo tiêu đề bản sao; mở Sửa bản sao → khối Giấy mời còn GM không </li> </ol>
<p><strong>Kết quả thực tế:</strong><br>Lưu GM nguồn toast «Cập nhật phiên họp thành công». Bấm Sao chép → form «Tạo mới phiên họp» với tiêu đề bản sao; bấm Công bố: toast rỗng; OData không thấy bản sao; có GM trên bản sao=false. Ảnh form-sao-chep còn cảnh báo trùng giờ dưới Thời gian bắt đầu. </p>
<p><strong>Kết quả mong muốn:</strong><br>Sao chép phiên đã có giấy mời → tạo được phiên bản sao; mở Sửa bản sao → khối Giấy mời còn tệp GM nguồn (D-20 / tc HKG_GME_147). </p>
<hr><p><strong>Technical Evidence</strong> (không trộn mô tả nghiệp vụ) </p>
<ul><li><strong>Test case:</strong> HKG_GME_147 — Sao chép phiên có giấy mời → bản sao có giấy mời </li><li><strong>Automation:</strong> node --use-system-ca projects/HKG/probe-d116-gme.js HKG_GME_147 </li><li><strong>Evidence:</strong> evidence/HKG_GME_147/HKG_GME_147__sau-luu-gm.png · HKG_GME_147__form-sao-chep.png </li><li><strong>Error / log:</strong> Sao chép toast=«»; bản sao id=không; có GM trên bản sao=false </li><li><strong>URL:</strong> https://imeeting.ddns.net/admin/meetings </li><li><strong>AI class:</strong> PRODUCT_BUG (strong) </li> </ul>

---

## #9012 · P2 · Ready For Test

**Title:** [Email] RTE: cỡ chữ / căn lề·thụt / Undo-Redo / chèn ảnh không hiệu lực (GME_126/129/132/133)

**Changed:** 2026-12-08T06:24:31.87Z

### ReproSteps

(empty)

### Description

<p><strong>Environment:</strong> stag · UI https://imeeting.ddns.net · API https://hopkhonggiay.ddns.net </p>
<p><strong>Project:</strong> HKG </p>
<p><strong>Chức năng:</strong> Giấy mời &amp; Email — trình soạn nội dung email (Syncfusion RTE) </p>
<p><strong>Các bước tái hiện:</strong> </p>
<ol><li>admin_A → Sửa phiên Công bố → mở collapse Giấy mời và thông báo → Bật «Gửi Email thông báo» </li><li>GME_126: gõ chữ → chọn Font Arial → chọn cỡ 20 → đọc HTML </li><li>GME_129: gõ 2 đoạn → mở căn lề / thụt → đọc HTML </li><li>GME_132: gõ A rồi B → Undo (nút) / Ctrl+Z → Redo / Ctrl+Y → đọc nội dung </li><li>GME_133: Insert Image → chọn PNG → đọc số ảnh trong nội dung </li><li>Tắt Gửi Email → Đóng form không Lưu </li> </ol>
<p><strong>Kết quả thực tế:</strong><br>GME_126: Arial ok; cỡ 20 chọn=false, HTML không có cỡ 20. GME_129: không thấy/không chọn được căn lề; không thấy margin-left. GME_132: Undo/Redo nút + Ctrl không đổi nội dung (còn B=false sau Undo). GME_133: chèn được 0 ảnh; HTML <p><br> </p>. </p>
<p><strong>Kết quả mong muốn:</strong><br>Chọn cỡ 20 → HTML có cỡ 20; hộp căn lề + thụt đổi đoạn; Undo/Redo (nút + Ctrl+Z/Y) đổi nội dung; Insert Image chèn ≥1 ảnh vào nội dung </p>
<hr><p><strong>Technical Evidence</strong> (không trộn mô tả nghiệp vụ) </p>
<ul><li><strong>Test case:</strong> HKG_GME_126+129+132+133 — [Email] RTE: cỡ chữ / căn lề·thụt / Undo-Redo / chèn ảnh không hiệu lực (GME_126/129/132/133) </li><li><strong>Automation:</strong> node --use-system-ca projects/HKG/run-wave6-gme-p2b.js HKG_GME_126,HKG_GME_129,HKG_GME_132,HKG_GME_133 </li><li><strong>Evidence:</strong> projects/HKG/results/w6-gme-p2b-2026-12-03T13-56-23/evidence/HKG_GME_126/HKG_GME_126__buoc6-co-20.png · projects/HKG/results/w6-gme-p2b-2026-12-03T13-56-23/evidence/HKG_GME_129/HKG_GME_129__buoc5-can-le.png · projects/HKG/results/w6-gme-p2b-2026-12-03T13-56-23/evidence/HKG_GME_132/HKG_GME_132__sau-hoan-tac.png · projects/HKG/results/probe-d112-115-2026-12-03T13-16-40/evidence/HKG_GME_133/HKG_GME_133__chen-anh.png </li><li><strong>Error / log:</strong> GME_126: Arial ok; cỡ 20 chọn=false, HTML không có cỡ 20. GME_129: không thấy/không chọn được căn lề; không thấy margin-left. GME_132: Undo/Redo nút + Ctrl không đổi nội dung (còn B=false sau Undo). GME_133: chèn được 0 ảnh; HTML <p><br> </p>. </li><li><strong>URL:</strong> https://imeeting.ddns.net/admin/meetings </li><li><strong>AI class:</strong> PRODUCT_BUG (strong) </li> </ul>

---

## #9017 · P3 · Ready For Test

**Title:** [Giấy mời] Trình soạn sửa: Xuất Word / Xuất PDF không tải được (HKG_GME_41)

**Changed:** 2026-12-08T06:24:35.487Z

### ReproSteps

(empty)

### Description

<p><strong>Environment:</strong> stag · UI https://imeeting.ddns.net · API https://hopkhonggiay.ddns.net </p>
<p><strong>Project:</strong> HKG </p>
<p><strong>Chức năng:</strong> Giấy mời — trình soạn sửa giấy mời Word </p>
<p><strong>Các bước tái hiện:</strong> </p>
<ol><li>admin_A → Sửa phiên → tải GM.docx → Lưu → mở lại → icon Sửa dòng </li><li>Thử Undo/Redo, Image PNG, Table 2×2, Link </li><li>Bấm Xuất → kiểm download Word; Xuất PDF → kiểm download PDF </li><li>Hủy trình soạn (không lưu) </li> </ol>
<p><strong>Kết quả thực tế:</strong><br>Undo=true Redo=true; Image=input; Table=dialog; Link=dialog; Xuất=false PDF=false </p>
<p><strong>Kết quả mong muốn:</strong><br>Mở Sửa dòng .docx → thử nhanh Undo/Redo, Image, Table, Link, Xuất, Xuất PDF → mỗi công cụ cho kết quả như tạo mới </p>
<hr><p><strong>Technical Evidence</strong> (không trộn mô tả nghiệp vụ) </p>
<ul><li><strong>Test case:</strong> HKG_GME_41 — [Giấy mời] Trình soạn sửa: Xuất Word / Xuất PDF không tải được (HKG_GME_41) </li><li><strong>Automation:</strong> node --use-system-ca projects/HKG/probe-d110-111.js HKG_GME_41 </li><li><strong>Evidence:</strong> projects/HKG/results/probe-d110-111-2026-12-03T12-50-03/evidence/HKG_GME_41/HKG_GME_41__export.png · projects/HKG/results/probe-d110-111-2026-12-03T12-50-03/evidence/HKG_GME_41/HKG_GME_41__trinh-sua.png </li><li><strong>Error / log:</strong> Undo=true Redo=true; Image=input; Table=dialog; Link=dialog; Xuất=false PDF=false </li><li><strong>URL:</strong> https://imeeting.ddns.net/admin/meetings </li><li><strong>AI class:</strong> PRODUCT_BUG (strong) </li> </ul>

---

## #9068 · P3 · Ready For Test

**Title:** [HKG][Màn chờ/Ủy quyền] Hai tab đổi bản ghi không yêu cầu tải lại (HKG_MC_93 · HKG_UQ_77 · D-96)

**Changed:** 2026-12-09T03:53:47.57Z

### ReproSteps

(empty)

### Description

<p><b>Environment:</b> HKG · https://imeeting.ddns.net · tenant imeeting </p>
<p><b>Rule:</b> D-96 / D-89 — tab thao tác trên bản ghi đã đổi ở tab khác phải báo / yêu cầu tải lại; không ghi đè im lặng. </p>
<p><b>Cases:</b> HKG_MC_93, HKG_UQ_77 </p>
<p><b>Expected:</b> Sau khi tab 1 đổi trạng thái (Báo vắng / Ủy quyền), tab 2 thao tác Xác nhận phải có toast/popup yêu cầu tải lại. </p>
<p><b>Actual (đóng RECORDED 2026-12-07):</b> </p>
<ul>
<li><b>HKG_MC_93:</b> Báo vắng tab 1, Xác nhận tab 2 (chưa tải lại) — toast tab 2 «không»; sau reload mới thấy Tham gia. </li>
<li><b>HKG_UQ_77:</b> Tab 1 ủy quyền, tab 2 Xác nhận — không toast reload; trạng thái cuối vẫn hiện nút ủy quyền/xác nhận. </li>
</ul>
<p><b>Evidence:</b> </p>
<ul>
<li>results/wave3-mc-low-rerun-2026-12-03T13-08-35/evidence/HKG_MC_93/ </li>
<li>results/wave3-uq-rerun-2026-12-03T13-09-17/evidence/HKG_UQ_77/ </li>
</ul>
<p><b>Related:</b> cùng họ 2-tab #8480 (L-92 / VDP_75/TSP); không gộp ticket vì màn chờ/ủy quyền. </p>

---

## #9069 · P3 · Ready For Test

**Title:** [HKG][Lịch] Year bấm ngày không chuyển Day (HKG_LH_17 · D-94)

**Changed:** 2026-12-09T03:53:47.57Z

### ReproSteps

(empty)

### Description

<p><b>Environment:</b> HKG · https://imeeting.ddns.net · alias admin_A / thanh_vien </p>
<p><b>Rule:</b> D-94 — trong view Year, bấm một ngày phải chuyển sang Day của đúng ngày được bấm. </p>
<p><b>Case:</b> HKG_LH_17 </p>
<p><b>Expected:</b> Bấm ô ngày mai trên Year → chế độ Day, đúng ngày đó. </p>
<p><b>Actual:</b> Year appts/withEvent đo được; bấm ô ngày mai → chế độ «(không đổi / không bấm được)» — không chuyển Day (đo 03/12/2026 + chốt FAIL đóng RECORDED 07/12/2026). </p>
<p><b>Evidence:</b> results/w7-lh2-2026-12-03T11-45-04/RESULT.json · BATCH-REPORT (HKG_LH_17 BLOCKED TOOL / không chuyển Day) </p>


