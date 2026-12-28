> Đối soát hồ sơ D-72 ngày 20/10/2026: liên kết testcase, trạng thái QA và Excel tại [sổ hiện tại](../results/closeout-current-20261020/REPORT.md). Lượt này không tạo ticket, không recheck dev fix và không tự đóng/xóa defect. Các mã REMOTE-7f4849b giữ để phân biệt hồ sơ từ remote.

# Lỗi còn tồn tại — HKG (Họp không giấy)

Môi trường: `https://hopkhonggiay.ddns.net` (stag) · UI chính hiện tại cũng qua `https://imeeting.ddns.net`
Kiểm lần cuối: **2026-12-17** (Lao STT Wave 0–2i) · trước đó 2026-12-08 closeout VERIFIED
> ADO là nơi dev nhận việc. Trạng thái hai bên lệch nhau thì file này đúng.
> Mỗi mục kèm link ngược dạng `/_sprints/taskboard/…?workitem=<id>` khi đã gắn Iteration.

---

### L-LAO-01 · [STT / Lào] Task `language=lo` fail 400 — `speakersSnapshot is not valid JSON`

**Phân loại:** Application Bug · phát hiện Wave 1 chạy 2026-12-17 (RUN `20261217-1431`).

**Tái hiện:** `admin_A` → `https://imeeting.ddns.net` → chọn ngôn ngữ ລາວ → Transcription `/admin/stt/transcriptions` → xem các dòng cột ngôn ngữ `lo`.

**Mong đợi:** Bóc băng tiếng Lào (`lo`) nhận task và xử lý được (hoặc lỗi nghiệp vụ rõ ràng, không 400 do payload JSON hỏng).

**Thực tế:** ≥3 task `lo` trạng thái ຜິດພາດ (Failed). Thông báo (lẫn tiếng Việt):  
`Hệ thống STT từ chối tác vụ bóc băng (400): speakersSnapshot is not valid JSON: The JSON value could not be converted to STT.Business.Application.Dtos.Jobs.Speakers.SpeakersSnapshotDto. Path: $ | LineNumber: 0 | BytePositionInLine: 1.`  
(Nhiều task `vi` trên cùng lưới vẫn ສໍາເລັດ.)

**Phép đo:** imeeting.ddns.net · alias admin_A · 2026-12-17 · `results/lao-stt-live-20261217-1431/`.

**Bằng chứng:** `evidence/E4-stt-transcriptions.png` · `evidence/W1-transcriptions.png` · `transcriptions-body.txt` · `WAVE1-REPORT.md`.

**Giới hạn:** Chưa tái hiện từ bước upload mới trong cùng lượt (nút + chưa bắt được bằng automation — LAO_LG_01 BLOCKED dụng cụ). Lỗi đã có sẵn trên dữ liệu `lo` ngày 16/12/2026. Có thể cùng gốc với [#9288](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/9288) (speakersSnapshot JSON 400 ở luồng Join/upload).

**ADO:** [#9329](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/9329) · Issue · Area `eCabinet\Features\MeetingsManagement` · **chưa gắn Iteration** (lịch `ado-sprints.yml` eCabinet hết hạn — QA chọn sprint / Severity / Priority / Assign trên ADO). Đã đính kèm ảnh; related #9288.

---

### L-LAO-02 · [UI / Lào] Nhãn Việt lẫn trên màn join / live STT khi locale ລາວ

**Phân loại:** Application Bug · phát hiện Wave 2i (RUN `20261217-1431`).

**Tái hiện:** `admin_A` → `https://imeeting.ddns.net` → chọn ລາວ → `/admin/meetings/{id}/join` (vd. Boc bang 3) → mở ຖອດຂໍ້ຄວາມສົດ / ເສັ້ນເວລາ.

**Mong đợi:** Toàn bộ nhãn filter/speaker theo locale ລາວ.

**Thực tế:** Vẫn hiện tiếng Việt: `Tất cả`, `Thủ công`, `Hệ thống`, `Người nói 1/2` (cùng màn chữ Lào).

**Phép đo:** imeeting · admin_A · 2026-12-17 · `WAVE2I-REPORT.md` · `evidence/W2i-stt-panel.png`.

**ADO:** [#9331](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/9331) · Issue · Area `MeetingsManagement` · **chưa gắn Iteration** — QA chọn sprint / Severity / Priority / Assign. Related #9329. Đã đính kèm ảnh.

---

### L-LAO-03 · [STT live] Timestamp phụ dạng `29956829:xx` trên segment

**Phân loại:** Application Bug · phát hiện Wave 2i.

**Tái hiện:** Cùng `/join` → panel ຖອດຂໍ້ຄວາມສົດ → đọc segment #1/#2/#3.

**Mong đợi:** Timestamp/offset hợp lệ trong phiên (mm:ss hoặc hh:mm:ss).

**Thực tế:** Bên cạnh giờ tường `03:29:44 PM` còn chuỗi phụ `(29956829:29–29956829:44)` — nghi lỗi format offset.

**Phép đo:** `w2i-segments.json` · `WAVE2I-REPORT.md`.

**ADO:** [#9332](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/9332) · Issue · Area `MeetingsManagement` · **chưa gắn Iteration** — QA chọn sprint / Severity / Priority / Assign. Related #9329. Đã đính kèm ảnh.

---


### L-LAO-04 · [STT live] Duyệt segment vào diễn biến gắn Hệ thống — phải vào Thủ công

**Phân loại:** Application Bug · phát hiện Wave 3e5 (RUN `20261217-1431`) · QA chốt 2026-12-18.

**Tái hiện:** `admin_A` → imeeting.ddns.net → ລາວ → `/join` (Boc bang 3) → ຖອດຂໍ້ຄວາມສົດ → mode Duyệt → ການດຳເນີນການ → ນຳໄປເປັນເນື້ອຫາກອງປະຊຸມ → Timeline tab Thủ công / Hệ thống.

**Mong đợi:** Bản ghi sau duyệt nằm ở tab **Thủ công** (D-LAO-07).

**Thực tế:** Bản ghi xuất hiện với badge **Hệ thống**; tab **Thủ công trống**.

**Case:** `LAO_DB_10b` · Evidence: `WAVE3E5-REPORT.md` · `evidence/W3e5-thucong.png` · `W3e5-hethong.png` · `W3e5-menu-labels.png`.

**ADO:** [#9357](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/9357) · Issue · Area MeetingsManagement.

---

### L-40 · [Phiên họp] F5 vẫn giữ từ khóa thay vì đưa bộ lọc về mặc định (HKG_DSP_52)

**Phân loại:** Application Bug · QA xác nhận log mục #8 ngày 19/10/2026.

**Tái hiện:** admin_A → Danh sách phiên họp. → Tìm một tiêu đề QA-AUTOTEST có một kết quả, sau đó nhấn F5. → Đọc lại từ khóa và danh sách sau khi tải lại trang.

**Mong đợi:** F5 ở Danh sách phiên họp đưa bộ lọc về mặc định, mất từ khóa theo D-31 R-3; QA xác nhận lại 19/10/2026. Nguồn: D-55; testcase_HKG.xlsx HKG_DSP_52.

**Thực tế:** sau F5 từ khóa="QA-AUTOTEST 202610151913-P16492 DSP_45" · N=1 (R-3: F5 về mặc định, mất từ khóa)

**Phép đo:** https://hopkhonggiay.ddns.net · stag · 2026-10-15T12:13:07.575Z · alias admin_A · runId 202610151913 · commit kho test f3dd38e; commit/bundle sản phẩm không ghi.

**Bằng chứng:** results\ready-dsp-ui-2026-10-15T12-13-07\RESULT.json · results\ready-dsp-ui-2026-10-15T12-13-07\evidence\HKG_DSP_52\HKG_DSP_52__ket-qua.png.

**Giới hạn:** Kết quả lịch sử, chưa chạy lại trên bản hiện tại. Yêu cầu reset từ khóa theo QA xác nhận lượt này; ticket lịch sử về giữ màn hình sau F5 ở chức năng khác không đồng nghĩa trùng case này. Không có video/network trace đầy đủ; ảnh gốc giữ cục bộ do có thể chứa email hoặc dữ liệu nền.

**Dọn:** Nguồn ghi sotSauDon=0.

**ADO:** [#8364](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/eCabinet?workitem=8364) · iteration mặc định ADO; QA chọn sprint, assign, Severity/Priority trên app. Ảnh gốc giữ cục bộ; giới hạn bằng chứng đã ghi trong ticket.

### L-54 · [Khách mời] Tìm không dấu không ra họ tên có dấu

**Hồ sơ:** QA50-3 · QA xác nhận log mục #3 ngày 19/10/2026.

**Case:** HKG_KM_24

**Tái hiện:** Tạo khách tổng hợp có họ tên tiếng Việt có dấu; tìm cùng tên không dấu; kiểm tra kết quả; dọn khách sau case.

**Mong đợi:** Tìm kiếm không phân biệt dấu tiếng Việt theo D-41.

**Thực tế:** HKG_KM_24: tìm không dấu → 0

**Bổ sung 26/10/2026 (D-79):** cùng quy tắc tìm không dấu phải ra bản ghi có dấu. HKG_LPH_96, ô Địa điểm mặc định của Loại phiên họp: `phong hop` → 0 phòng, `PHÒNG HỌP` → 4 phòng. Ảnh `results/w1-p3-lph-2026-10-14T10-31-00/evidence/HKG_LPH_96/HKG_LPH_96__ket-qua.png`. Không tạo ticket mới.

**Dấu vân tay:** https://hopkhonggiay.ddns.net · stag · HKG_KM_24: {}

**Bằng chứng:** Workbook cột K/L · 

**Giới hạn:** Bằng chứng lịch sử 12–15/10/2026; chưa chạy lại trên bản hiện tại. Chưa có video/trace đầy đủ. Giữ ảnh gốc cục bộ, không upload tự động vì có thể có dữ liệu nền. Commit trong nguồn là commit kho test, không tự coi là phiên bản sản phẩm. 

**ADO:** [#8389](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/eCabinet?workitem=8389) · Priority 3 · đã đọc lại 26/10/2026, state To Do.

### L-74 · [Tạo phiên họp - Gửi Email] Báo lỗi Tiêu đề email trống ngay khi bật Gửi Email, trước khi Lưu

**Hồ sơ:** EARLY-VALIDATION-EMAIL-20261020

**Phân loại:** Application Bug · QA yêu cầu log nốt trong hội thoại 20/10/2026.

**Tái hiện:** 1. Đăng nhập admin_A. 2. Vào Phiên họp → Thêm mới. 3. Mở Cấu hình gửi Email. 4. Bật Gửi Email, không nhập tiêu đề email. 5. Quan sát thông báo trước khi bấm Lưu/Gửi Duyệt/Công bố.

**Mong đợi:** Chỉ hiển thị lỗi trường bắt buộc còn trống khi người dùng thực sự Lưu/Hoàn thành. Đổi lựa chọn trên form chưa submit không báo lỗi bắt buộc cho các trường chưa nhập.

**Thực tế:** Tiêu đề email không được để trống xuất hiện sau khi bật Gửi Email, chưa bấm Lưu.

**Dấu vân tay:** {"url":"https://hopkhonggiay.ddns.net","time":"2026-10-20T09:52:28.837Z","alias":"admin_A","bundle":["https://hopkhonggiay.ddns.net/assets/app-CpUiujqk.js"]} · thời điểm case 2026-10-20T09:53:08.783Z

**Bằng chứng:** results/early-validation-1792489948743/RESULT.json (ID phien-doi-lua-chon-1) · phien-doi-lua-chon-1.png cùng thư mục.

**Giới hạn:** DOM ghi nhận Tiêu đề email không được để trống ngay sau bật. Ảnh đính kèm cho thấy Gửi Email đã bật nhưng chưa cuộn tới trường Tiêu đề email; bằng chứng thông báo nằm trong DOM của RESULT.json, không khẳng định ảnh hiển thị thông báo đó. Lượt đo đã đổi Chuẩn bị tài liệu trước thao tác Gửi Email. Lỗi Tiêu đề phiên ngay khi mở là #8367/#8005 (đã closeout 08/12), khác trường Tiêu đề email, không log lại lỗi cũ. Không có video/trace; không tạo bản ghi hoặc fixture cần dọn.

**ADO:** [#8424](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8424) · iteration eCabinet\Features\Sprint 34-2026 form 17-8 to 21-8 · đã đính kèm ảnh; giới hạn ảnh ghi trong mô tả.

**Recheck 25/11/2026 (verify-bug):** Email nằm trong collapse «Cấu hình nâng cao › Giấy mời và thông báo». Bật «Gửi Email thông báo» trước Lưu → **không** báo «Tiêu đề email…» sớm. `HKG_EARLY_8424` ×3 **PASS**. Evidence: `results/probe-8424-email-2026-11-25T11-25-20` · `…T11-39-07` · `…T11-46-00`. **VERIFIED** — chờ regression.

**Recheck 26/11/2026 (verify-bug):** `HKG_EARLY_8424` ×3 **PASS** — bật Gửi Email, không báo tiêu đề sớm. Evidence: `results/probe-8424-email-2026-11-26T04-01-04` · `…T04-01-21` · `…T04-01-37`. **VERIFIED** — chờ QA duyệt regression; chưa xoá mục / đóng ADO.

### L-77 · [Phòng họp] Esc và click ngoài form đã nhập không hỏi xác nhận

**Phân loại:** Application Bug · QA xác nhận log ngày 22/10/2026.

**Case:** HKG_PH_132

**Tái hiện:** 1. Đăng nhập admin_A. 2. Mở Phòng họp → Thêm mới, nhập tên. 3. Nhấn Esc. 4. Mở lại Thêm mới, nhập tên, click ra ngoài form. 5. Tìm lại tên vừa nhập.

**Mong đợi:** Form đã nhập thì Esc và click ngoài hỏi xác nhận. Đồng ý đóng thì bỏ dữ liệu, không tự lưu (D-31 R-2).

**Thực tế:** Cả Esc và click ngoài đều không có hộp xác nhận (asks=0) và không tạo dòng (rows=0).

**Bổ sung 26/10/2026 (D-79):** đã nhập rồi bấm ra ngoài phải hiện popup xác nhận. Không hiện:
- HKG_LPH_114: bấm ra ngoài, modal vẫn mở, không có popup xác nhận. Ảnh `results/w1-p3-lph-2026-10-14T10-31-00/evidence/HKG_LPH_114/HKG_LPH_114__ket-qua.png`.
- HKG_KM_120: bấm nền không đóng, hộp hỏi = 0. Ảnh `results/w1-p3-km-2026-10-14T10-05-27/evidence/HKG_KM_120/HKG_KM_120__ket-qua.png`.
- HKG_TSP_17: bấm ra ngoài, form vẫn mở. Ảnh `results/w2-tsp-rest-2026-10-15T10-44-23/evidence/HKG_TSP_17/HKG_TSP_17__ket-qua.png`.
- HKG_TSP_16: đóng form Thêm phiên đã nhập dở, hộp xác nhận = 0, form đóng, không tạo phiên. Ảnh `results/w2-p2-2026-10-12T15-16-37/evidence/HKG_P2_A1/HKG_P2_A1__dong-do.png`.
Không tạo ticket mới.

**Dấu vân tay:** https://hopkhonggiay.ddns.net · stag · admin_A · commit c1db645 · bundle app-CYedtNye.js · 2026-10-22T06:07:50.561Z. Self-test 29/29.

**Bằng chứng:** results/u247-catalog-2026-10-22T06-07-50/RESULT.json và HKG_PH_132.png. Ảnh là danh sách trống sau khi form đã đóng, giữ cục bộ vì góc màn hình có tài khoản. Đã dọn, đọc lại còn 0.

**Kiểm trùng:** Không có ticket cùng triệu chứng trên form Thêm phòng họp.

**ADO:** [#8443](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8443) · Priority 3 · đã đọc lại 26/10/2026, state To Do. Ảnh giữ cục bộ.

**Giới hạn:** Ảnh không bắt được khoảnh khắc hộp xác nhận vì hộp không xuất hiện. Kết luận dựa trên bộ đếm hộp xác nhận và số dòng đọc lại.

### L-80 · [Thư viện tài liệu] Tải tệp lên thư mục cấp 2 vẫn hiện ở thư mục cha

**Phân loại:** Application Bug · QA yêu cầu log 23/10/2026, Priority 3.

**Case:** HKG_TVT_41. Nguồn remote REMOTE-7f4849b-L-11.

**Tái hiện:** 1. Tạo thư mục cấp 1 TM-A, trong đó tạo thư mục cấp 2 TM-B. 2. Mở TM-B, tải lên một tệp PDF. 3. Quay lại TM-A.

**Mong đợi:** Tệp chỉ nằm trong TM-B. TM-A chỉ chứa thư mục TM-B.

**Thực tế:** Tệp PDF xuất hiện ở cả TM-B và TM-A.

**Dấu vân tay:** https://hopkhonggiay.ddns.net · commit cf338ca · 2026-10-19T06:00:00.995Z · RUN_ID 202610191300.

**Bằng chứng:** projects/HKG/results/w6-tvt-p2-2026-10-19T06-00-00/evidence/HKG_TVT_41/HKG_TVT_41__buoc4-TM-A.png. Đã đính kèm trên ADO.

**ADO:** [#8458](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8458) · Priority 3 · iteration eCabinet\Features\Sprint 34-2026 form 17-8 to 21-8 · đã đọc lại title và priority.

**Recheck 08/12/2026 (verify-bug):** witness `HKG_TVT_02` PASS · `HKG_TVT_41` **FAIL** — TM-A vẫn hiện `Cấp 2.pdf`. **REOPEN** (cùng triệu chứng). Evidence: `results/w6-tvt-p2-2026-12-08T03-21-44/evidence/HKG_TVT_41/`.

**Recheck 21/12/2026 (verify-bug RFT Phuong):** witness `HKG_TVT_02` PASS · `HKG_TVT_41` **FAIL** — TM-A vẫn hiện `Cấp 2.pdf` (**giống** 08/12). **REOPEN**. Evidence: `results/w6-tvt-p2-2026-12-21T05-18-01` · `results/verify-rft-phuong-20261221/VERIFY-8458.md`.

---

### L-81 · [Thư viện tài liệu] Hủy duyệt không cập nhật trạng thái trên thư viện dùng chung

**Phân loại:** Application Bug · QA yêu cầu log 23/10/2026, Priority 3.

**Case:** HKG_TVT_86. Nguồn remote REMOTE-7f4849b-L-12.

**Tái hiện:** 1. Chọn tài liệu đã duyệt trong Thư viện dùng chung. 2. Bấm Hủy duyệt. 3. Quan sát thông báo và trạng thái trên lưới.

**Mong đợi:** Có thông báo kết quả hủy duyệt. Trạng thái tệp đổi rõ, hoặc tệp được thu hồi về thư viện cá nhân.

**Thực tế:** Không có toast/popup. Tệp mất khỏi hiển thị dùng chung nhưng trạng thái duyệt không được cập nhật tường minh.

**Dấu vân tay:** https://hopkhonggiay.ddns.net · commit cf338ca · 2026-10-19T06:19:37.119Z · RUN_ID 202610191319.

**Bằng chứng:** projects/HKG/results/w6-tvt-p2-2026-10-19T06-19-37/evidence/HKG_TVT_86/HKG_TVT_86__buoc3-sau-huy-duyet.png. Đã đính kèm trên ADO.

**ADO:** [#8459](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8459) · Priority 3 · iteration eCabinet\Features\Sprint 34-2026 form 17-8 to 21-8 · đã đọc lại title và priority.

**Recheck 08/12/2026 (verify-bug):** witness TVT_02 PASS · sau «Hủy duyệt» vẫn `popup «»` / `thông báo «»`; tệp **còn** ở dùng chung (khác gốc: trước mất khỏi dùng chung). Kỳ vọng BUG-LIST chưa đạt. **REOPEN**. Evidence: `results/w6-tvt-p2-2026-12-08T03-32-36/evidence/HKG_TVT_86/`.

**Recheck 21/12/2026 (verify-bug RFT Phuong):** witness TVT_02 PASS. Runner TVT_86 ghi PASS vì Q-HKG-210 chỉ chép. So mong đợi BUG-LIST: sau Hủy duyệt vẫn `popup «»` / `thông báo «»`; tệp **còn** ở dùng chung (**giống** 08/12). **REOPEN**. Evidence: `results/w6-tvt-p2-2026-12-21T05-16-20/evidence/HKG_TVT_86/` · `results/verify-rft-phuong-20261221/VERIFY-8459.md`.

---

### L-84 · [Phiên họp / Loại phiên họp] Trường chỉ gồm ký tự rộng bằng 0 (ZWSP) vẫn lưu được

**Phân loại:** Application Bug · QA chốt 26/10/2026, Priority 3 · bổ sung case 04/12/2026.

**Case:** HKG_TSP_41, HKG_LPH_80

**Tái hiện:** 1. Đăng nhập admin_A. 2. Thêm phiên họp (TSP) hoặc loại phiên họp (LPH). 3. Nhập tiêu đề/tên chỉ gồm ký tự rộng bằng 0 (U+200B) hoặc khoảng trắng đặc biệt. 4. Lưu.

**Mong đợi:** Trường để toàn khoảng trắng / ZWSP phải báo lỗi và không lưu (D-80).

**Thực tế:** TSP_41: NBSP bị chặn; ZWSP lưu thành công. LPH_80: OBSERVED lịch sử cùng nhóm khoảng trắng đặc biệt — QA 04/12 gắn L-84.

**Bằng chứng:** results/w2-tsp-rest-2026-10-21T03-54-16/evidence/HKG_TSP_41/HKG_TSP_41__ket-qua.png · results/w1-p3-lph-2026-10-14T10-31-00/RESULT.json

**ADO:** [#8466](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8466) · Priority 3.

---

### L-95 · [Màn chờ] Thông báo không kèm lý do vắng

**Phân loại:** Application Bug · QA chốt 26/10/2026, Priority 3.

**Case:** HKG_MC_56, HKG_MC_100

**Tái hiện:** 1. Thành viên Báo vắng kèm lý do. 2. Mở chuông của người tạo phiên. 3. Mở chuông của quản lý lịch đơn vị.

**Mong đợi:** Cả hai chuông đều có lý do vắng.

**Thực tế:** Chuông của `admin_A` và của `quan_ly` không có lý do vắng. Chỉ còn lời chào không có lịch họp.

**Dấu vân tay:** https://hopkhonggiay.ddns.net · 12/10/2026 · results/wave3-mc-p1-rerun-2026-10-12T11-05-24 và results/wave3-unit-2026-10-13T06-26-48.

**ADO:** [#8485](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8485) · Priority 3 · state To Do · đã đọc lại lúc tạo.

**Recheck 08/12/2026 (verify-bug):** chuông `admin_A` vẫn không có lý do vắng (chỉ greeting). Runner `BLOCKED/SPEC`; so BUG-LIST → **REOPEN**. Witness MC_52/MC_18 cũng FAIL (luồng MC lệch). Evidence: `results/wave3-mc-p1-rerun-2026-12-08T03-34-38/evidence/HKG_MC_56/`.

**Recheck 21/12/2026 (verify-bug RFT Phuong):** witness `HKG_MC_52` **FAIL** (sau báo vắng vẫn «Tham gia phiên họp»). `HKG_MC_56` **BLOCKED SPEC**. Quan sát: chuông admin không có lý do vắng. Witness FAIL → **BLOCKED**. Evidence: `results/wave3-mc-p1-rerun-2026-12-21T05-30-04` · `results/verify-rft-phuong-20261221/VERIFY-8485.md`.

**Chấm lại 21/12 chiều (QA):** Expected ticket đã chốt — cả hai chuông phải có lý do vắng. Đo lại: chuông `admin_A` đã có lý do; chuông `quan_ly` không có báo vắng / không có lý do. → **REOPEN**. ADO comment + To Do. Evidence: `results/verify-rft-phuong-20261221/probe-ticket-steps-2026-12-21T08-15-11`.

---

### L-101 · [Phòng họp] Tới giờ kết thúc mà nội dung không tự kết thúc

**Phân loại:** Application Bug · QA chốt 26–27/10/2026, Priority 3.

**Case:** HKG_DHP_28

**Tái hiện:** 1. Dựng phiên ngắn, bắt đầu phiên và bắt đầu nội dung. 2. Không bấm Kết thúc nội dung. 3. Chờ tới giờ kết thúc cấu hình rồi đọc trạng thái phiên và nội dung.

**Mong đợi:** Tới giờ kết thúc thì phiên và nội dung tự kết thúc.

**Thực tế:** Sau giờ kết thúc, status phiên = 3 nhưng trạng thái nội dung vẫn = [2] (đang diễn ra). Log theo dõi: 594s–746s còn st2, 761s st3.

**Dấu vân tay:** https://hopkhonggiay.ddns.net · 12/10/2026 · results/wave3-dh-timer-2026-10-12T12-30-18.

**ADO:** [#8495](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8495) · Priority 3 · state To Do · đã đọc lại lúc tạo.

**Recheck 08/12/2026:** chứng nhân `HKG_DHP_20` **FAIL** (không cảnh báo). Case gốc RECORDED: phiên=3 · nội dung=[2] (giống triệu chứng). → **BLOCKED**. `results/verify-rft-p3-20261208/VERIFY-8495.*`

**Recheck 21/12/2026 (verify-bug RFT Phuong):** chứng nhân `HKG_DHP_20` **FAIL** (không cảnh báo 10/5/1). Case gốc `HKG_DHP_28` RECORDED: phiên=3 · nội dung=[2] (**giống**). → **BLOCKED**. `results/wave3-dh-timer-2026-12-21T06-19-14` · `results/verify-rft-phuong-20261221/VERIFY-8495.md`.

**Chấm lại 21/12 chiều (QA):** case gốc FAIL so với Expected ticket (nội dung vẫn [2] sau giờ kết thúc) → **REOPEN**. ADO comment + To Do.

**D-123 / D-124 24/12/2026:** QA đánh **Done** phần nội dung không tự kết thúc. Nội dung có thể kéo dài ngoài dự tính; chỉ cần cảnh báo. Kỳ vọng cũ «nội dung phải tự kết thúc» không còn là lỗi. Chưa đóng ADO #8495 trong lượt này. Đo 24/12: có đếm ngược «Phiên họp kết thúc sau m:ss»; `results/d123-remeasure-2026-12-24T09-32-31/`.

---

### L-109 · [Quản trị phiên] Phiên Đã hủy vẫn còn Duyệt / Từ chối tài liệu

**Phân loại:** Application Bug · QA chốt 27/10/2026, Priority 3.

**Case:** HKG_QTP_10

**Tái hiện:** 1. Tạo phiên, thêm tài liệu Chờ duyệt, Công bố. 2. Hủy phiên. 3. Mở panel Quản trị phiên Đã hủy, tab Tài liệu.

**Mong đợi:** Không còn nút Duyệt / Từ chối. Không đổi được trạng thái thành phần. Áp cả phiên Hoàn thành (D-92).

**Thực tế:** Phiên Đã hủy vẫn có Duyệt, Từ chối. Bộ đếm Chờ duyệt 1/1.

**Dấu vân tay:** https://hopkhonggiay.ddns.net · admin_A · 21/10/2026 · results/w4-qtp-a-2026-10-21T05-31-52.

**Bằng chứng:** results/w4-qtp-a-2026-10-21T05-31-52/evidence/HKG_QTP_10/HKG_QTP_10__da-huy.png

**ADO:** [#8503](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8503) · Priority 3 · state To Do · đã đọc lại lúc tạo.

**Recheck 08/12/2026:** sau UI Hủy phiên họp (status=4) panel vẫn còn **Duyệt, Từ chối**. → **REOPEN**. `results/verify-rft-p3-20261208/VERIFY-8503.*`

---

### L-110 · [Mẫu phiếu] Toast trùng tiêu đề bị chìm dưới popup Sao chép

**Phân loại:** Application Bug · QA yêu cầu log ngày 28/10/2026 (D-96).

**Case:** HKG_MP_66.

**Tái hiện:** Tạo mẫu phiếu → Sao chép → nhập tiêu đề trùng mẫu gốc → Lưu.

**Mong đợi:** Toast báo lỗi hiển thị rõ phía trên popup và lớp che. Không tạo mẫu trùng.

**Thực tế:** Có toast «Tạo mới mẫu phiếu biểu quyết thất bại. Tiêu đề đã tồn tại. Vui lòng kiểm tra lại!» nhưng bị ant-modal-wrap che; elementFromPoint ở tâm toast trả về ant-modal-wrap.

**Dấu vân tay:** https://hopkhonggiay.ddns.net · tenant imeeting · alias admin_A · commit bb2fb99 · bundle app-JXy6TVHG.js · 2026-10-28T05:05:22.909Z.

**Bằng chứng:** results/confirm-phiếu-20261028-2026-10-28T05-05-22-908Z/evidence/HKG_MP_66-toast.png; MP66-layer.json cùng thư mục.

**Trùng lặp:** Đã tìm ADO theo HKG_MP_66, không có kết quả; không trùng lỗi trong sổ gốc.

**ADO:** [#8512](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8512) · Sprint 34 do QA xác nhận; đã đính kèm ảnh vùng lỗi và DOM.

**Recheck 08/12/2026:** `HKG_MP_66` **REOPEN** — witness create+list PASS; Sao chép + tiêu đề trùng → toast vẫn bị `ant-modal-wrap` che (`inViewport=false`, `topIsWrap=true`, z=1). Evidence: `results/verify-rft-p4-20261208/probe-mp66-2026-12-08T04-38-01`.

---

### L-114 · [Diễn biến] Từ chối đăng ký phát biểu khi để trống lý do vẫn cho qua — **VERIFIED**

**Luật:** H-02 · D-98 · L-114/#8516

**Recheck 25/11/2026 + verify-bug 07/12/2026:** `HKG_DBP_58` **PASS** — trống lý do bị chặn, số đăng ký không giảm. Evidence: `results/wave3-db-rerun-2026-12-07T04-27-45`. REOPEN lúc đóng RECORDED (thiếu đo) là nhầm → đóng lại Done.

**Case:** `HKG_DBP_58` · **Chạy lại:** `ONLY=HKG_DBP_58,HKG_DBP_61 node --use-system-ca projects/HKG/run-wave3-db.js`

**ADO:** [#8516](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8516) · **Done**

---

### L-115 · [Diễn biến] Từ chối đăng ký nhưng số đăng ký không giảm — **VERIFIED**

**Luật:** H-02 · D-98 · L-115/#8517

**Recheck 25/11/2026 + verify-bug 07/12/2026:** `HKG_DBP_61` **PASS** — từ chối (lý do dài) → bộ đếm giảm. Evidence: `results/wave3-db-rerun-2026-12-07T04-27-45`. REOPEN lúc đóng RECORDED là nhầm → đóng lại Done.

**Case:** `HKG_DBP_61` · **Chạy lại:** `ONLY=HKG_DBP_58,HKG_DBP_61 node --use-system-ca projects/HKG/run-wave3-db.js`

**ADO:** [#8517](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8517) · **Done**

---

### L-121 · [Phiếu] API survey thiếu chặn quyền (tạo / gửi / publish / run) — **Nghiêm trọng**

**Luật:** E-05 Application Bug · H-02 QA xác nhận log 28/10/2026 · lane `security`

**Tái hiện (cùng batch security 28/10):**
1. `HKG_PLQ_117`: `thanh_vien` `POST /api/survey` → HTTP 200, tạo được phiếu.
2. `HKG_PLB_34`: `thu_ky` (không trong DS biểu quyết) `POST /api/survey-response` → HTTP 200.
3. `HKG_PLB_73`: `thanh_vien` `PUT /api/survey/publish/<id>` phiếu đã đóng → HTTP 200.
4. `HKG_PLP_60`: `nguoi_duyet_tl` (ngoài phiên) `POST /api/survey-response` → HTTP 200.
5. `HKG_PLP_62`: `chu_tri` chưa xác nhận tham gia `PUT /api/survey/run/<id>` → HTTP 200.
6. `HKG_PLP_63`: `thanh_vien` chưa xác nhận tham gia `POST /api/survey-response` → HTTP 200.

**Đối chứng PASS cùng batch:** `PLQ_118` (run phiếu không điều hành → 403), `PLB_72` (close → 403), `PLP_59` (TV run phiếu phiên → 403).

**Mong đợi:** 4xx (kỳ vọng 403) với các thao tác trên; không đổi trạng thái / không ghi phiếu.

**Case:** `HKG_PLQ_117`, `HKG_PLB_34`, `HKG_PLB_73`, `HKG_PLP_60`, `HKG_PLP_62`, `HKG_PLP_63` · **Evidence:** `results/security-lane-2026-10-28T11-05-50/evidence/` · **Chạy lại:** `node --use-system-ca projects/HKG/run-security-lane-20261028.js HKG_PLQ_117,HKG_PLB_34,HKG_PLB_73,HKG_PLP_60,HKG_PLP_62,HKG_PLP_63`

**ADO:** [#8523](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8523)

**Recheck 25/11/2026 (security):** PASS 403: PLQ_117, PLB_34, PLB_73, PLP_60. **FAIL** vẫn HTTP 200: **PLP_62**, **PLP_63** (chưa XN tham gia vẫn run/response). Evidence: `results/security-lane-2026-11-25T11-19-43` · `…T11-39-24`. **REOPEN** nhánh PLP_62/63.

**Recheck 26/11/2026:** chứng nhân PASS 403: PLQ_117/118, PLB_34/72/73, PLP_59/60. **FAIL** giữ HTTP **200**: **PLP_62**, **PLP_63**. Evidence: `results/security-lane-2026-11-26T03-20-08`. **REOPEN** xác nhận — fix chưa ăn nhánh chưa XN tham gia.

**Recheck 01/12/2026 (verify-bug):** hệ `imeeting.ddns.net`. Chứng nhân PASS 403: `PLQ_117`, `PLP_59`, `PLP_60`. Case gốc **FAIL** giữ HTTP **200**: **PLP_62**, **PLP_63** — **giống** 26/11. Evidence: `results/security-lane-2026-12-01T08-47-29`. **REOPEN**.

**Recheck 03/12/2026 (security lane):** chứng nhân PASS 403: PLQ_117/118, PLB_34/72/73, PLP_59/60. **FAIL** giữ HTTP **200**: **PLP_62**, **PLP_63**. Evidence: `results/security-lane-2026-12-03T03-53-22`.

**Recheck 07/12/2026 (verify-bug):** hệ `imeeting.ddns.net`. Chứng nhân PASS 403: `PLQ_117`, `PLB_34/72/73`, `PLP_59/60`. Case gốc **FAIL** giữ HTTP **200** (giống 03/12): **PLP_62**, **PLP_63**. Evidence: `results/security-lane-2026-12-07T10-14-56` · `…T10-18-52` · `results/verify-rft-p2-20261207/VERIFY-8523.md`. **REOPEN**.

**Recheck 18/12/2026 (verify-bug RFT Phuong):** chứng nhân PASS 403. Case gốc **FAIL** HTTP **200** (giống 07/12): **PLP_62**, **PLP_63**. Evidence: `results/security-lane-2026-12-18T08-10-04` · `…T08-12-34` · `results/verify-rft-phuong-20261218/VERIFY-8523.md`. **REOPEN**.

**Recheck 21/12/2026 (verify-bug RFT Phuong):** chứng nhân PASS 403: PLQ_117, PLB_34/72/73, PLP_59/60. Case gốc **FAIL** HTTP **200** (**giống** 18/12): **PLP_62**, **PLP_63**. Evidence: `results/security-lane-2026-12-21T05-08-44` · `results/verify-rft-phuong-20261221/VERIFY-8523.md`. **REOPEN**.

---

### L-130 · [Web+App] Click Lưu trên form phiếu → các nút bên cạnh cũng hiện load — **Thấp**

**Luật:** Đồng bộ sổ 29/10/2026 · ticket ADO QA Phuong đã log · chưa recheck trong lượt ghi sổ

**Tái hiện:** Mở màn tạo phiếu bất kỳ → bấm **Lưu**.

**Mong đợi:** Chỉ nút vừa bấm hiện trạng thái loading.

**Thực tế:** Các nút bên cạnh cũng hiện load.

**ADO:** [#7988](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=7988) · state To Do · tạo 2026-09-04 · Phuong

---

### L-133 · [i18n] Empty state phiếu biểu quyết hiện «No records to display» khi UI tiếng Việt — **Thấp**

**Luật:** Đồng bộ sổ 29/10/2026 · ticket ADO QA Phuong · chưa recheck trong lượt ghi sổ

**Tái hiện:** Tạo phiên → mở chi tiết trên Trang chủ → Phiếu biểu quyết (không có bản ghi) · ngôn ngữ Việt.

**Mong đợi:** Thông báo empty bằng tiếng Việt.

**Thực tế:** Hiện «No records to display».

**ADO:** [#8001](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8001) · state To Do · tạo 2026-09-07 · Phuong

---

### L-134 · [UI web] Nhiều lệch UI (search, Tìm kiếm nâng cao, dark mode, menu, chào buổi sáng) — **Thấp**

**Luật:** Đồng bộ sổ 29/10/2026 · ticket ADO QA Phuong (gom nhiều quan sát UI trong một ticket) · chưa recheck từng vế trong lượt ghi sổ

**Tái hiện:** Quan sát theo mô tả ADO #8003: khung search lệch nút; Tìm kiếm nâng cao (dropdown hiện textbox, nút xóa trắng); dark mode; form mẫu phiếu (textbox đè nút xóa, đỏ ô Mô tả không bắt buộc); thu gọn menu + hover logo; thiếu * khi từ chối phiên; lời chào «buổi sáng» buổi chiều.

**Mong đợi:** UI khớp design / đúng control / đúng dark mode / đúng dấu bắt buộc / chào đúng buổi.

**Thực tế:** Các lệch như mô tả ticket.

**ADO:** [#8003](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8003) · state To Do · tạo 2026-09-07 · Phuong

---

### L-141 · [HKG] Ticket «Kiểm thử» thiếu mô tả — cần bổ sung trước khi triage — **Trung bình**

**Luật:** Đồng bộ sổ 29/10/2026 · ticket ADO Trang Ly · **description trống** trên ADO

**Tái hiện / Mong đợi / Thực tế:** Chưa ghi trên work item — QA cần bổ sung bước tái hiện và kỳ vọng trên [#8305](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8305) trước khi chấm / gán module.

**ADO:** [#8305](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8305) · state To Do · tạo 2026-10-15 · Trang Ly · area `eCabinet`

---

### L-143 · [App] UI lịch/Phiên họp lệch Revamp mobile (nav, card, filter, FAB) — **Trung bình**

**Luật:** E-05 Application Bug · H-02 QA yêu cầu log Issue riêng 2026-11-17 (tách khỏi #8702 web)

**Tái hiện:**
1. MuMu · package `com.qc.meeting_management_mobile` v1.0.0 (BUG-LIST cũ ghi `com.qc.vpso.ecabinet`) · mở app (đã login)
2. Vào lịch / Phiên họp — xem Tháng · Tuần · Ngày · danh sách
3. Đối chiếu frame Mobile trong `Tạo mới phiên họp – Revamp UI.html`

**Mong đợi:** Bottom nav 4 tab (Phiên họp · Tài liệu · Thông báo · Cá nhân); header «Lịch phiên họp»; card có tag loại + trạng thái dot + meta đầy đủ; list có search/chip/FAB +.

**Thực tế:** Nav 5 tab (Trang chủ · Thông báo · Phiên họp · Thư viện · Cá nhân); thiếu tiêu đề «Lịch phiên họp»; thiếu search/chip/FAB +.

**Evidence:** `results/compare-mumu-revamp-2026-11-17T08-59-37/` · **Related web:** #8702

**Recheck 07/12/2026 (verify-bug RFT P2):** **BLOCKED TOOL** — không có MuMu / adb trong session.

**Recheck 08/12/2026 (verify-bug RFT P2):** MuMu `127.0.0.1:16384` + probe `probe-8703-mumu.cjs` ×3 → **REOPEN** — nav vẫn 5 tab Trang chủ/Thông báo/Phiên họp/Thư viện/Cá nhân; không header «Lịch phiên họp»; không Tài liệu tab Revamp. Evidence: `results/verify-rft-p2-20261207/evidence-8703-2026-12-08T05-00-41/` · `VERIFY-8703.*`

**Recheck 21/12/2026 (verify-bug RFT Phuong):** MuMu ×3 ảnh + login dump → **REOPEN** — nav vẫn 5 tab; không header «Lịch phiên họp»; không tab Tài liệu Revamp (**giống** 08/12). Evidence: `results/verify-rft-phuong-20261221/evidence-8703-2026-12-21T07-52-37/` · `evidence-8703-login-2026-12-21T07-54-48/` · `VERIFY-8703.md`.

**ADO:** [#8703](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/eCabinet/Features/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8703) · Issue · Sprint 34 · related #8702

**Chạy lại:** `node projects/HKG/results/verify-rft-p2-20261207/probe-8703-mumu.cjs`

---

### L-144 · [Tài liệu phiên] Nhóm: tên khoảng trắng · xóa nhóm còn file ở gốc · thiếu ô chuẩn bị chung — **Trung bình**

**Luật:** E-05 Application Bug · H-02 QA gộp ticket 2026-11-19 · D-78/D-102  
**Cập nhật 19/11/2026:** gỡ HKG_TLT_112 (trùng Mat/MAT không phân biệt hoa/thường) — QA chốt không cần thiết → `not-a-bug.md` N-26.  
**Remeasure 03/12/2026 (B02):** `HKG_TLT_115` FAIL «Còn input khoảng trắng»; `HKG_TLT_119` FAIL «nhóm Mat đã mất, file không về nhóm gốc». Evidence: `results/full-tl-d102-2026-12-03T02-56-29/`. `HKG_TLC_116` lượt này BLOCKED TOOL (select chuẩn bị tìm thấy nhưng `not visible`) — chưa chấm lại vế thiếu ô.

**Recheck 03/12/2026 (verify-bug RFT P2):** Witness `HKG_TLC_117` PASS. Scope **REOPEN** — `TLT_115` FAIL (tên trắng); `TLT_119` FAIL (sau xóa Mat, `valid_pdf_1KB.pdf` còn trong RootGroupName — giống triệu chứng file về gốc); `TLC_116` BLOCKED (ô chuẩn bị không visible). Evidence: `results/full-tl-d102-2026-12-03T03-06-23/` · `results/verify-rft-p2-20261203/VERIFY-8724.*`

**Recheck 07/12/2026 (verify-bug RFT P2):** Witness `HKG_TLC_117` PASS. Scope **BLOCKED** — `TLT_115` PASS 3/3; `TLT_119`/`TLC_116` TOOL/DATA. Evidence: `results/verify-rft-p2-20261207/VERIFY-8724.*` (lượt 07/12).

**Recheck 08/12/2026 (tool/fixture):** `fillGroupName` không bấm shell Lưu; `ensureOnEditForm`; TLC_116 assert ô chuẩn bị. Scope **REOPEN** — `TLT_115` PASS; `TLC_116` PASS 3/3; **`TLT_119` FAIL** (sau xóa Mat file còn RootGroup — giống product 03/12). Evidence: `results/verify-rft-p2-20261207/VERIFY-8724.*`

**Tái hiện:** 1) TLT_115: tên toàn khoảng trắng. 2) TLT_119: xóa nhóm có file → file còn ở Tài liệu chung. 3) TLC_116: tắt Tự động duyệt → không thấy «Cá nhân/Đơn vị chuẩn bị».

**Mong đợi:** Chặn tên trắng; xóa nhóm+file không đẩy về gốc; có ô chuẩn bị chung (D-102).

**Thực tế:** Tên trắng không chặn rõ; file còn ở nhóm gốc sau xóa; cfg nhóm thiếu ô chuẩn bị.

**Case:** `HKG_TLT_115, HKG_TLT_119, HKG_TLC_116` · **Chạy lại:** `node --use-system-ca projects/HKG/run-full-tl-d102.cjs HKG_TLT_115,HKG_TLT_119,HKG_TLC_116`

**ADO:** #8724 — https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8724  

**Ghi chú D-102 rest 03/12:** TLC_123/128/134/137 · TLT_121 runner FAIL «không thấy chuẩn bị» — ảnh cfg có **«Người soạn thảo nhóm»** (đổi nhãn). Không ticket mới; sửa locator handler. Comment ADO #8724.
*(Chưa gắn Iteration — `ado-sprints.yml` hết hạn; QA chọn sprint / Severity / Priority / Assign trên ADO.)*

---

### L-145 · Ô Thư ký chỉ chọn được 1 người trong khi được phép chọn nhiều — **Trung bình**

**Luật:** E-05 Application Bug · H-02 QA xác nhận log 25/11/2026 · nguồn nghiệp vụ D-104 / D-64 · case HKG_TSP_88

**Tái hiện:** 1. Đăng nhập `admin_A` · mở **Thêm mới** / **Sửa** phiên họp.
2. Ở ô **Thư ký**, chọn «QA-AUTOTEST Thư ký».
3. Chọn thêm người thứ hai (vd «QA-AUTOTEST Hỗ trợ» / «QA-AUTOTEST Thành viên»).
4. Đọc số thẻ/người trong ô Thư ký; thử **Lưu**.

**Mong đợi:** Ô Thư ký giữ **≥2** người đã chọn; Lưu thành công (D-104). Không thay/xóa người đã chọn trước. Chủ trì vẫn tối đa 1 (D-72); từng Thư ký khác Chủ trì (D-64).

**Thực tế:** Chỉ chọn được **1** thư ký (chọn người thứ hai thì thay hoặc không giữ nhiều).

**Case:** `HKG_TSP_88` · **Chạy lại:** `form tạo/sửa phiên — chọn ≥2 người ô Thư ký → Lưu · hoặc `node projects/HKG/run-w2-p2.js` (assert TSP_88)`

**ADO:** #8761 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8761

---

### L-147 · Sau khi A ủy quyền cho B (B đã Đồng ý), A vẫn phát biểu / biểu quyết / điều khiển — chỉ được theo dõi — **CAO**

**Luật:** E-05 Application Bug · H-02 QA chốt 25/11/2026 (sửa kỳ vọng cùng ngày): sau ủy quyền A→B (B Đồng ý), A được theo dõi phiên nhưng không phát biểu / biểu quyết / hành động khác · liên quan D-04 / HKG_UQ_75

**Tái hiện:** 1. Dựng phiên Công bố; A (thành viên hoặc chủ trì) mở màn chờ → Ủy quyền thay mặt → chọn B (chưa được mời) → Lưu. 2. B Đồng ý ủy quyền. 3a. A thử Tham gia / phát biểu / POST biểu quyết. 3b. Nếu A=chủ trì: thử Bắt đầu / Kết thúc phiên. 4. Đọc nút màn chờ của A, HTTP vote, diễn biến (danh tính).

**Mong đợi:** Sau khi A ủy quyền cho B và B đã Đồng ý: A vẫn được **theo dõi** quá trình phiên họp, nhưng **không** được phát biểu, biểu quyết, hay thực hiện hành động nào khác ngoài theo dõi. Chỉ B (người nhận đã Đồng ý) thay A tham dự và thao tác (phát biểu, biểu quyết, Bắt đầu/Kết thúc…).

**Thực tế:** A vẫn còn Tham gia / Chỉnh sửa / Báo vắng; vào phòng được; phát biểu hiện «Người được ủy quyền < A»; vote A HTTP 200; chu_tri sau ủy vẫn Bắt đầu (status=2) và Kết thúc (status=3), diễn biến gắn B < Chủ trì.

**Case:** `HKG_UQ_BLOCK_A` · **Chạy lại:** `node --use-system-ca projects/HKG/probe-uq-a-vote-chair.cjs`

**Bằng chứng:** `results/wave3-uq-a-vote-chair-2026-11-25T06-44-44/` (RESULT.json · M1_A_inroom_vote · M2_A_chair_actions · M1_A_delegate)

**ADO:** #8765 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8765

**Recheck 01/12/2026 (verify-bug):** hệ `imeeting.ddns.net`. Chứng nhân PASS. **FAIL** M1 A vote/MeetingEvent **200**; M2 A Start/End **200**. Evidence: `results/wave3-uq-a-vote-chair-2026-12-01T09-03-25`. **REOPEN**.

**Recheck 07/12/2026:** **BLOCKED** — witness vote **404** (admin `survey/run` 403 → survey chưa chạy). Evidence: `VERIFY-8765.*` (lượt 07/12).

**Recheck 08/12/2026 (tool fix):** `runSurveyLinked()` dùng **chu_tri** `PUT /api/survey/run` (admin 403). Witness PASS (vote 200). Case gốc **REOPEN** — M1 A vote **403** nhưng A MeetingEvent **200**; M2 A Start/End **200** st=2/3 (A vẫn điều khiển). Evidence: `results/wave3-uq-a-vote-chair-2026-12-08T04-36-08/` · `VERIFY-8765.*`

**Recheck 21/12/2026 (verify-bug RFT Phuong):** witness PASS. Case gốc **FAIL** — M1 A vote/MeetingEvent **200**; M2 A Start/End **200** (**giống** triệu chứng A vẫn điều khiển). **REOPEN**. Evidence: `results/wave3-uq-a-vote-chair-2026-12-21T05-34-31` · `results/verify-rft-phuong-20261221/VERIFY-8765.md`.

---

### L-150 · [Nhóm tổng hợp] Ô Mã nhóm vẫn cho phép focus và nhập sau khi hệ thống đã sinh mã — **Trung bình**

**Chức năng:** Nhóm tổng hợp → Thêm mới / Sửa

**Tái hiện:** Click ô Mã nhóm (form tạo để trống mã hoặc form sửa).

**Thực tế:** Vẫn focus (nháy con trỏ) và nhập được.

**Mong đợi:** Textbox disabled hẳn — không focus, không nhập.

**Technical Evidence:** QA observe 27/11 · Staging

**ADO:** #8825 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8825

---

### L-154 · [Quản lý phiên họp] Mời nhóm thiếu chọn thành viên và Xem trước hiện dấu gạch — **CAO**

**Khôi phục sổ** (ADO đã có; mất mục trong BUG-LIST hiện tại). Liên quan `HKG_MOI_12…15`, `HKG_MOI_57`.

**Tái hiện:** Thêm nhóm vào thành phần → xem control chọn TV → Xem trước.

**Mong đợi:** Có chọn TV trong nhóm; xem trước liệt kê nhóm + TV đã chọn (không chỉ «-»).

**Recheck 07/12/2026:** `HKG_MOI_57` **FAIL** (`hasMembers=false`) — `results/wave3-d105-moi-rest-2026-12-07T04-19-38/evidence/HKG_MOI_57/`. Chọn nhóm được; thiếu TV trên preview. Còn mở.

**ADO:** [#8829](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8829)

---

### L-155 · [Quản lý phiên họp] Khi mời nhóm vào phiên không hiển thị mã nhóm — **Trung bình**

**Khôi phục sổ** · Q-HKG-279 / D-105 · `HKG_MOI_58`.

**Mong đợi:** Picker / Xem trước hiện mã nhóm kèm tên.

**Recheck 07/12/2026:** `HKG_MOI_58` **PASS** — picker hiện mã kèm tên. Chờ QA verify/đóng #8830.

**ADO:** [#8830](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8830)

---

### L-158 · [Quản lý phiên họp] Danh sách cử ĐV vẫn hiện người không thuộc đơn vị — **CAO**

**Luật:** E-05 · H-02 QA 27/11 · D-105b G8 · **đã patch bước tái hiện trên ADO 27/11 chiều**

**Các bước tái hiện:**
1. ĐV X có TV A; người D chỉ ∈ Nhóm Y, không ∈ X.
2. Tạo phiên **chỉ mời ĐV X**.
3. Trưởng X mở màn chờ → «Ủy quyền thay mặt».
4. Tìm A (đối chứng dương) rồi tìm D trên danh sách cử.

**Thực tế:** D vẫn hiện dù không thuộc ĐV X.

**Mong đợi:** Chỉ TV thuộc ĐV X; người ngoài ĐV không có / không chọn được.

**Technical Evidence:** `HKG_MOI_40` · `results/wave3-d105-moi-gap-p1-rerun-2026-11-27T08-06-36`

**ADO:** #8832 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8832

**Recheck phụ 02/12/2026:** cụm `MOI_06/UQ_88/MOI_07/MOI_09` FAIL (không mở/lưu ủy quyền ĐV, dl=0) + `MOI_36` FAIL (cử A nhưng calA=false). Gắn evidence wave3-d105-full / moi-gap-p0 — cùng gốc thiếu luồng ủy quyền đại diện ĐV.

**Recheck 02/12/2026:** chứng nhân `HKG_MOI_45` PASS. Case gốc `HKG_MOI_40` **FAIL** — `hasInOu=true` · `hasOutsider=true` (drawer «Ủy quyền thay mặt cá nhân»; D=`QA-AUTOTEST Khách mời` ∈ DV_08, không ∈ fixture ĐV X). Triệu chứng **giống** 27/11 (`noOutsider`). Fix `2a84a2e55` (lọc đại diện ĐV) chưa ăn trên đường đo case gốc / chưa thấy nút «Ủy quyền đại diện đơn vị» (fixture ĐV role Lãnh đạo userCount=0). Evidence: `results/probe-8832-moi40-2026-12-02T04-14-11` · `results/probe-8832-moi40-2026-12-02T04-05-01` (witness). → **REOPEN**.

**Recheck 07/12/2026 (verify-bug RFT P2):** chứng nhân `HKG_MOI_45` PASS. Case gốc `HKG_MOI_40` **FAIL** — `hasInOu=true` · `hasOutsider=true` (drawer «Ủy quyền thay mặt cá nhân»; D=`QA-AUTOTEST Khách mời`). Triệu chứng **giống** 02/12. Evidence: `results/probe-8832-moi40-2026-12-07T10-30-28` · `results/verify-rft-p2-20261207/VERIFY-8832.*`. → **REOPEN**.

**Recheck 21/12/2026 (verify-bug RFT Phuong):** chứng nhân `HKG_MOI_45` PASS. Case gốc `HKG_MOI_40` **FAIL** — `hasOutsider=true` (**giống** 07/12). → **REOPEN**. Evidence: `results/probe-8832-moi40-2026-12-21T05-42-21` · `results/verify-rft-phuong-20261221/VERIFY-8832.md`.

---

### L-159 · [Quản lý phiên họp] Chỉ mời Nhóm — Trưởng ĐV (không ∈ nhóm) vẫn nhận lịch/TB — **CAO**

**Luật:** E-05 · H-02 QA 27/11 · D-105b G9 · **đã patch bước tái hiện trên ADO 27/11 chiều**

**Các bước tái hiện:**
1. Nhóm Y có A; Trưởng X **không** ∈ Y.
2. Tạo phiên **chỉ mời Nhóm Y** (subset có A, không có Trưởng X).
3. A mở lịch/chuông (đối chứng dương).
4. Trưởng X mở lịch/chuông — kiểm tra có phiên vừa tạo không.

**Thực tế:** Trưởng X vẫn có lịch + TB; A cũng có lịch đúng.

**Mong đợi:** Trưởng không ∈ subset nhóm không nhận TB/lịch chỉ vì là Trưởng.

**Technical Evidence:** `HKG_MOI_44` · cùng batch P1 08-06-36

**Recheck 03/12/2026:** `HKG_MOI_44` **FAIL** lại — `calA=true` · `calTruong=true` · `bellTruong=true`. Evidence: `results/wave3-d105-moi-gap-p1-rerun-2026-12-03T02-57-18/evidence/HKG_MOI_44/`.

**Recheck 07/12/2026 (verify-bug RFT P2):** chứng nhân `HKG_MOI_45` PASS. Case gốc `HKG_MOI_44` **FAIL** — `calA=true` · `calTruong=true` · `bellTruong=true` (**giống** 03/12). Evidence: `results/wave3-d105-moi-gap-p1-rerun-2026-12-07T10-32-06/` · `results/verify-rft-p2-20261207/VERIFY-8833.*`. → **REOPEN**.

**Recheck 21/12/2026 (verify-bug RFT Phuong):** chứng nhân `HKG_MOI_45` PASS. Case gốc `HKG_MOI_44` **FAIL** — `calTruong=true` · `bellTruong=true` (**giống**). → **REOPEN**. Evidence: `results/wave3-d105-moi-gap-p1-rerun-2026-12-21T05-43-37` · `results/verify-rft-phuong-20261221/VERIFY-8833.md`.

**ADO:** #8833 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8833

---

### L-160 · [Quản lý phiên họp] Gỡ TV khỏi Nhóm sau khi chỉ mời nhóm — vẫn còn lịch — **CAO**

**Luật:** E-05 · H-02 QA 27/11 · D-105b G10/G13 · **đã patch bước tái hiện trên ADO 27/11 chiều**

**Các bước tái hiện:**
1. Nhóm Y có A → tạo phiên **chỉ mời Nhóm Y** (subset có A).
2. A mở lịch — xác nhận có sự kiện.
3. Admin › Nhóm tổng hợp › Sửa Y → gỡ A → Lưu.
4. A mở lại lịch/chuông/màn chờ — kiểm tra còn quyền dự không.

**Thực tế:** Lưu gỡ OK nhưng A vẫn còn lịch phiên.

**Mong đợi:** A mất lịch/TB/quyền dự sau khi không còn trong nhóm nguồn duy nhất.

**Technical Evidence:** `HKG_MOI_47` · cùng batch P1 08-06-36

**Recheck 03/12/2026:** `HKG_MOI_47` **FAIL** lại — gỡ A khỏi nhóm nguồn: `calBefore=true` · `calAfter=true` (`afterGone=false`). Batch: `results/wave3-d105-moi-gap-p1-rerun-2026-12-03T02-57-18/`.

**Recheck 07/12/2026 (verify-bug RFT P2):** chứng nhân `HKG_MOI_45` PASS. Case gốc `HKG_MOI_47` **FAIL** — `calBefore=true` · `calAfter=true` · `ui=saved` (**giống** 03/12). Evidence: `results/wave3-d105-moi-gap-p1-rerun-2026-12-07T10-34-05/` · `results/verify-rft-p2-20261207/VERIFY-8834.*`. → **REOPEN**.

**Recheck 21/12/2026 (verify-bug RFT Phuong):** chứng nhân `HKG_MOI_45` PASS. Case gốc `HKG_MOI_47` **FAIL** — `calAfter=true` (**giống**). → **REOPEN**. Evidence: `results/wave3-d105-moi-gap-p1-rerun-2026-12-21T05-43-37` · `results/verify-rft-phuong-20261221/VERIFY-8834.md`.

**ADO:** #8834 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8834

---

### L-161 · [Họp không giấy] - Không tìm thấy thông tin người dùng khi tạo phiên họp do mới tạo — **CAO**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · ADO state: Ready For Test · Priority 2

**Tái hiện:** Thực hiện Tạo phiên họp mới điền 1 số thông tin phiên họp Lưu nháp Vào màn người dùng tạo người dùng mới Lưu thông tin người dùng và quay lại màn tạo phiên họp Sửa phiên họp vừa lưu, ở mục người tham gia, tìm người tham gia vừa tạo ở bước 4 Lỗi Không thấy thông tin Mong muốn Thấy thông tin vì đã tạo người dùng

**Mong đợi:** — (xem ADO)

**Thực tế:** — (xem ADO)

**Case:** `HKG_LT_8514` · nguồn sync ADO 02/12/2026

**ADO:** #8514 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8514

**Ghi chú sync:** Created 2026-10-28 bởi Ngô Hoài; assigned Bùi Hương. Đã log ADO nhưng chưa có trong BUG-LIST trước lượt này.

---

### L-163 · [Quản lý phiên họp] Sử dụng Checkbox không phù hợp với trường Chủ trì và Thư ký trong chức năng Thêm thành phần tham dự — **Trung bình**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · ADO state: Doing · Priority 3

**Tái hiện:** Module: Quản lý phiên họp → Tạo mới phiên họp → Thành phần tham dự Truy cập chức năng Tạo mới phiên họp. Tại mục Thành phần tham dự, nhấn nút thêm người tại trường Chủ trì hoặc Thư ký. Quan sát danh sách người dùng được hiển thị tại panel Thêm thành phần. Kiểm tra loại control được sử dụng để lựa chọn người dùng.

**Mong đợi:** Đối với trường Chủ trì và Thư ký: Sử dụng Radio Button hoặc cơ chế lựa chọn đơn (Single Select), đảm bảo mỗi trường chỉ được chọn tối đa một người. Đối với trường Người tham gia, Khách mời và Người hỗ trợ: Tiếp tục sử dụng Checkbox (Multiple Select) nếu nghiệp vụ cho phép lựa chọn nhiều người. Giao diện và hành vi lựa chọn cần nhất quán với quy tắc nghiệp vụ của từng loại thành phần tham dự.

**Thực tế:** Trường Chủ trì và Thư ký chỉ cho phép lựa chọn một người nhưng danh sách đối tượng lại sử dụng Checkbox (cho phép lựa chọn nhiều đối tượng), không phù hợp với quy tắc lựa chọn của hai trường này.

**Case:** `HKG_LT_8728` · nguồn sync ADO 02/12/2026

**ADO:** #8728 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8728

**Ghi chú sync:** Created 2026-11-19 bởi Phuong; assigned Huy Hoàng Phạm. Đã log ADO nhưng chưa có trong BUG-LIST trước lượt này.

---

### L-164 · [Giấy mời họp] Label bị chồng lấn với Input/Dropdown tại các Popup công cụ soạn thảo — **Thấp**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · ADO state: Doing · Priority 4

**Tái hiện:** Module: Quản lý phiên họp → Giấy mời họp → Công cụ soạn thảo Truy cập chức năng Tạo mới giấy mời họp. Mở lần lượt các công cụ: Bảng → Chèn bảng. Phông chữ. Đoạn văn. Liên kết → Chèn siêu liên kết. Quan sát bố cục Label và các trường nhập liệu trong Popup.

**Mong đợi:** Label phải hiển thị rõ ràng phía trên Input/Dropdown tương ứng. Có khoảng cách hợp lý giữa Label và trường nhập liệu. Các trường nhập liệu không bị chồng lấn hoặc che khuất nội dung. Bố cục các Popup cần được hiển thị đồng nhất, đảm bảo dễ đọc và dễ thao tác.

**Thực tế:** Label của các trường bị chồng lấn lên Input/Dropdown hoặc hiển thị sát, đè lên đường viền của trường nhập liệu. Khoảng cách giữa Label và Input không đồng nhất, khiến giao diện bị lỗi bố cục và khó quan sát nội dung.

**Case:** `HKG_LT_8797` · nguồn sync ADO 02/12/2026

**ADO:** #8797 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8797

**Ghi chú sync:** Created 2026-11-26 bởi Phuong; assigned Huy Hoàng Phạm. Đã log ADO nhưng chưa có trong BUG-LIST trước lượt này.

**Recheck 08/12/2026 (verify-bug RFT P4):** witness StartMeeting PASS · gốc **FAIL** — DOM overlap + screenshot trên Chèn bảng («Số hàng» đè viền) và Chèn siêu liên kết («Địa chỉ»/«Văn bản mẹo màn hình»). Triệu chứng **giống** BUG-LIST. → **REOPEN**. Evidence: `results/verify-rft-p4-20261208/probe-lt-p4-2026-12-08T04-46-51` · `VERIFY-8797.*`

---

### L-166 · [Thư viện tài liệu] Không mở được file PDF trên thư viện tài liệu — **CAO**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · ADO state: Doing · Priority 2

**Tái hiện:** Module: Quản lý phiếu → Thư viện tài liệu Chức năng: Xem trước tài liệu PDF Mô tả lỗi: Khi người dùng nhấn vào một tài liệu có định dạng PDF trong thư viện để xem nội dung, hệ thống mở giao diện xem trước nhưng không hiển thị được nội dung tài liệu, thay vào đó hiển thị thông báo "Không mở được tài liệu này." tái hiện: Truy cập chức năng Quản lý phiếu → Thư viện tài liệu. Mở thư mục có chứa tài liệu PDF. Nhấn chọn một file PDF (ví dụ: 06_NhomRieng_PhuLuc.pdf ). Quan sát giao diện xem trước tài liệu.

**Mong đợi:** Hệ thống tải và hiển thị đầy đủ nội dung file PDF trên giao diện xem trước. Trường hợp không thể xem trước, cần có thông báo lỗi rõ ràng và cung cấp phương án tải tài liệu về để xem.

**Thực tế:** Giao diện xem trước được mở nhưng nội dung PDF không hiển thị, hệ thống thông báo "Không mở được tài liệu này."

**Recheck 03/12/2026 (verify-bug RFT P2):** **REOPEN** — upload `valid_pdf_1KB.pdf` → xem trước vẫn «Không mở được tài liệu này.» (giống lần log). Evidence: `results/verify-rft-p2-20261203/evidence/8803/` · `VERIFY-8803.*`

**Case:** `HKG_LT_8803` · nguồn sync ADO 02/12/2026

**ADO:** #8803 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8803

**Recheck 21/12/2026:** vẫn FAIL — Thư viện cá nhân và Thư viện dùng chung mở PDF vẫn «Không mở được tài liệu này.» ADO lúc tìm trùng đang **Done**. QA chọn tạo ticket mới L-233 cho cùng viewer, gồm cả form phiên.

**Ghi chú sync:** Created 2026-11-26 bởi Phuong; assigned Huy Hoàng Phạm. Đã log ADO nhưng chưa có trong BUG-LIST trước lượt này.

---

### L-169 · [Phiên họp] Chọn phòng gắn 3 thư ký → phiên tự gắn cả 3 (sai) — **Trung bình**

**Luật:** H-04 · ADO #8853 · QA chốt rule 02/12/2026: **Phòng họp** được gắn nhiều thư ký và **không bắt buộc** có thư ký. Khi **tạo phiên** chọn phòng đó: list Thư ký chỉ hiện đúng những người đã gắn trên phòng; chọn **tối đa 1**; được để trống.

**Tái hiện:** 1) Phòng họp gắn 3 thư ký A,B,C. 2) Tạo phiên → chọn phòng đó. 3) Đọc ô Thư ký / mở picker.

**Mong đợi:** Không prefill cả 3. Picker chỉ A,B,C. Chọn tối đa 1. Để trống vẫn Lưu được.

**Thực tế:** Hệ thống hiển thị / gắn sẵn 3 thư ký A,B,C trên phiên (video đính kèm ADO).

**Case:** `HKG_LT_8853`

**ADO:** #8853 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8853

**Ghi chú:** Created 2026-11-30 bởi Trang Ly. Expect case đã siết theo QA 02/12 (list lọc + max 1 + optional).

**Recheck 21/12/2026 (verify-bug RFT Phuong):** runner gốc `HKG_LT_8853` không còn. Probe không chọn được phòng. → **BLOCKED**. `results/verify-rft-phuong-20261221/VERIFY-8853.md`.

**Chạy lại 21/12 chiều theo bước ticket:** loại phiên họp gắn 3 thư ký; tạo phiên chọn loại đó. Ô Thư ký trống (0), không tự gắn cả 3. Picker vẫn liệt kê toàn bộ người dùng. Kỳ vọng buộc chọn 1 trong 3. → **REOPEN**. ADO comment + To Do. Evidence: `results/verify-rft-phuong-20261221/probe-8853-x3-2026-12-21T08-32-16`.

---

### L-170 · [Giấy mời] Trạng thái nút “Xác nhận chọn file” không đồng nhất khi mở thư mục bằng mũi tên và click trực tiếp vào thư mục — **CAO**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · ADO state: To Do · Priority 2

**Tái hiện:** Module: Tạo phiên họp → Giấy mời → Chọn từ thư viện tài liệu Truy cập chức năng Tạo phiên họp. Tại mục Giấy mời, chọn Chọn từ thư viện tài liệu . Click vào mũi tên bên trái thư mục để mở danh sách thư mục con. Quan sát nút Xác nhận chọn file . Click trực tiếp vào tên thư mục để mở thư mục đó. Quan sát lại trạng thái nút.

**Mong đợi:** Trạng thái hiển thị nút Xác nhận chọn file cần nhất quán giữa hai thao tác mở thư mục. Không nên phụ thuộc vào cách người dùng mở thư mục (click mũi tên hay click trực tiếp vào tên thư mục).

**Thực tế:** < như video> Khi mở thư mục con bằng cách click vào mũi tên bên trái, nút Xác nhận chọn file vẫn hiển thị. Khi click trực tiếp vào tên thư mục, nút Xác nhận chọn file biến mất.

**Case:** `HKG_LT_8856` · nguồn sync ADO 02/12/2026

**ADO:** #8856 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8856

**Ghi chú sync:** Created 2026-11-30 bởi Phuong; assigned Huy Hoàng Phạm. Đã log ADO nhưng chưa có trong BUG-LIST trước lượt này.

---

### L-171 · [Phiên họp] Không thể tạo thư mục mới trong khu vực Cá nhân khi phiên họp đang diễn ra – API trả lỗi 500 — **CAO**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · ADO state: Doing · Priority 2

**Tái hiện:** Module: Phiên họp đang diễn ra → Tài liệu → Cá nhân Truy cập một phiên họp đang diễn ra bằng tài khoản Chủ trì. Tại khu vực Tài liệu, chọn tab Cá nhân . Click Thư mục mới . Nhập tên thư mục (ví dụ: 22 ). Click Tạo . Kiểm tra kết quả trên giao diện và Network.

**Mong đợi:** Hệ thống tạo thư mục mới thành công trong khu vực Cá nhân và hiển thị thư mục vừa tạo trong danh sách tài liệu. Thông tin kỹ thuật: Request Method: POST Status Code: 500 Internal Server Error API: .../api/meetings/.../personal-documents/folders Thời điểm ghi nhận: 01/12/2026.

**Thực tế:** Không tạo được thư mục mới. API tạo thư mục trả về 500 Internal Server Error (Method: POST). Thư mục không được tạo thành công.

**Case:** `HKG_LT_8865` · nguồn sync ADO 02/12/2026

**ADO:** #8865 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8865

**Ghi chú sync:** Created 2026-12-01 bởi Phuong; assigned Huy Hoàng Phạm. Đã log ADO nhưng chưa có trong BUG-LIST trước lượt này.

**Recheck 21/12/2026 (verify-bug RFT Phuong):** witness Start HTTP 0 (đo probe). Case gốc `HKG_LT_8865` **FAIL** ×2 — POST folders HTTP **500** (**giống** gốc). → **REOPEN**. Evidence: `results/verify-rft-phuong-20261218/probe-lt-8865-2026-12-21T07-53-11` · `results/verify-rft-phuong-20261221/VERIFY-8865.md`.

---

### L-173 · [Phiên họp] Danh sách ghi chú chưa hiển thị thông tin người tạo, thời gian tạo và sắp xếp sai thứ tự — **Trung bình**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · ADO state: Doing · Priority 3

**Tái hiện:** Module: Phiên họp đang diễn ra → Ghi chú Truy cập một phiên họp đang diễn ra. Mở chức năng Ghi chú . Tạo nhiều ghi chú với nội dung khác nhau. Quan sát danh sách ghi chú sau khi tạo.

**Mong đợi:** Mỗi ghi chú cần hiển thị đầy đủ: Người tạo ghi chú. Thời gian tạo ghi chú. Nội dung ghi chú. Sắp xếp ghi chú theo thời gian tạo tăng dần: ghi chú cũ ở trên, ghi chú mới nhất ở dưới cùng .

**Thực tế:** Danh sách ghi chú không hiển thị thông tin người tạo ghi chú. Không hiển thị thời gian tạo ghi chú. Ghi chú mới nhất đang hiển thị ở trên cùng.

**Case:** `HKG_LT_8869` · nguồn sync ADO 02/12/2026

**ADO:** #8869 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8869

**Ghi chú sync:** Created 2026-12-01 bởi Phuong; assigned Huy Hoàng Phạm. Đã log ADO nhưng chưa có trong BUG-LIST trước lượt này.

**Recheck 08/12/2026:** witness StartMeeting PASS · không mở được panel Ghi chú (TOOL). → **BLOCKED**. `results/verify-rft-p3-20261208/VERIFY-8869.*`

**Recheck 21/12/2026 (verify-bug RFT Phuong):** runner gốc `HKG_LT_8869` không còn. Probe panel Ghi chú trống (chưa gửi note). → **BLOCKED**. `results/verify-rft-phuong-20261221/VERIFY-8869.md`.

**Chạy lại 21/12 chiều theo bước ticket:** phiên Đang diễn ra, tạo 2 ghi chú. Có thời gian, ghi chú cũ ở trên. Người tạo hiện «—». → **REOPEN**. ADO comment + To Do. Evidence: `results/verify-rft-phuong-20261221/probe-ticket-retry-2026-12-21T08-22-00`.

**QA 28/12/2026:** tên người ghi vẫn hiện «—». Giữ #8869, không tạo ticket mới.

---

### L-176 · [Phòng họp] Chưa sửa gì nhưng đóng popup thì hiện confirm — **Trung bình**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · ADO state: To Do · Priority 3 (INVENTORY)

**Tái hiện:** Phòng họp → Thêm mới → không sửa gì → Esc / Hủy.

**Mong đợi:** Không hỏi confirm khi form chưa đụng.

**Thực tế:** (lúc log) hiện confirm dù chưa sửa.

**Case:** `HKG_LT_8874` · nguồn sync ADO 02/12/2026

**ADO:** #8874 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8874

**Recheck 08/12/2026:** `HKG_LT_8874` **PASS 3/3** (asks=0). → **VERIFIED** (chờ QA regression). `results/verify-rft-p3-20261208/VERIFY-8874.*`

---

### L-181 · [Phiên họp] Các phiên đã công bố k được xóa nhưng vẫn hiện nút xóa — **Trung bình**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · ADO state: Doing · Priority 3

**Tái hiện:** Step: 1, Mở Danh sách phiên họp > tìm phiên đã công bố 2, Click xóa phiên đó expect: ẩn nút xóa đi

**Mong đợi:** — (xem ADO)

**Thực tế:** — (xem ADO)

**Case:** `HKG_LT_8881` · nguồn sync ADO 02/12/2026

**ADO:** #8881 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8881

**Ghi chú sync:** Created 2026-12-01 bởi Phuong; assigned Huy Hoàng Phạm. Đã log ADO nhưng chưa có trong BUG-LIST trước lượt này.

---

### L-183 · [Tài liệu phiên] Nhóm gốc hiện RootGroupName thay vì «Tài liệu chung» — **Trung bình**

**Luật:** E-05 Application Bug · H-02 QA yêu cầu log FAIL 02/12/2026 · D-102 · QA thu hẹp 03/12 (Đồng bộ có trong Cấu hình nâng cao)

**Tái hiện:**
1. Login `admin_A` → `https://imeeting.ddns.net` → Thêm mới phiên họp
2. Mở tab **Tài liệu**
3. Đọc tên nhóm gốc trên «Danh sách nhóm»
4. (Tham chiếu) Nút **Cấu hình** → dropdown **Cấu hình nâng cao** → thấy «Đồng bộ từ phiên họp»

**Mong đợi:** Nhóm gốc tên «Tài liệu chung» (D-102).

**Thực tế:** Cây nhóm / ô Tên nhóm hiện **RootGroupName**. Cấu hình + Đồng bộ mở được (không còn là vế lỗi).

**Case:** `HKG_TLC_103`, `HKG_TLT_110` · **Chạy lại:** `node --use-system-ca projects/HKG/run-full-tl-d102.cjs HKG_TLC_103,HKG_TLT_110`

**Evidence:** `results/full-tl-d102-2026-12-03T02-44-20/evidence/HKG_TLC_103/` (cfg: Đồng bộ ON trong Cấu hình nâng cao) · đo lại TLC_103 FAIL chỉ check «Tài liệu chung»

**Remeasure 03/12 B01:** TLC_103 + TLT_110 vẫn FAIL RootGroupName. `HKG_TLT_120` FAIL vì assert còn tìm chữ «Tài liệu chung» (`i0=-1`) trong khi UI hiện RootGroupName — **cascade kỳ vọng**, không mở ticket riêng; sửa expect/`ROOT_GROUP_RE` rồi đo lại thứ tự nhóm.

**ADO:** [#8920](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8920) · Issue · Area MeetingsManagement · Priority 3 · *(Chưa gắn Iteration — QA chọn sprint / assign trên ADO.)*

**Recheck 08/12/2026 (verify-bug RFT P3):** chứng nhân `HKG_TLC_117` PASS. Case gốc **FAIL** — nhóm gốc = **Shared documents** (khác 03/12: RootGroupName); vẫn ≠ «Tài liệu chung». → **REOPEN**. `results/verify-rft-p3-20261208/VERIFY-8920.*`

**Recheck 18/12/2026 (verify-bug RFT Phuong):** chứng nhân `HKG_TLC_117` PASS. Case gốc `HKG_TLC_103` **PASS 3/3** («Tài liệu chung»). → **VERIFIED** (chờ QA duyệt regression — chưa xoá mục / chưa Done ADO). Evidence: `results/full-tl-d102-2026-12-18T09-02-10` · `…T09-09-32` · `…T09-11-35` · `results/verify-rft-phuong-20261218/VERIFY-8920.*`

---

### L-184 · [Phòng họp] Hai tab cùng sửa một phòng ghi đè im lặng — không báo xung đột — **Trung bình**

**Phân loại:** Application Bug · QA confirm kỳ vọng D-96 «báo xung đột» ngày 02/12/2026 · đo Failed cùng ngày.

**Case:** `HKG_PH_137`

**Tái hiện:** admin_A → Phòng họp → Thêm mới phòng QA-AUTOTEST → Lưu. Mở Sửa cùng phòng ở Tab 1 và Tab 2. Tab 1 đổi Kinh độ = 10 → Lưu. Tab 2 đổi Kinh độ = 20 → Lưu. Reload Tab 1, mở Sửa, đọc Kinh độ.

**Mong đợi:** Tab 2 không ghi đè im lặng; báo bản ghi đã thay đổi / yêu cầu tải lại (D-96).

**Thực tế:** Tab 1 và Tab 2 đều toast «Cập nhật phòng họp thành công»; sau reload Kinh độ = 20 (ghi đè im lặng, conflict=false).

**Phép đo:** https://imeeting.ddns.net · stag · 2026-12-02T11:24:03Z · alias admin_A · run probe-confirm-ph137-dsp-rerun.

**Bằng chứng:** `results/probe-confirm-ph137-dsp-rerun-2026-12-02T11-24-03/evidence/HKG_PH_137/` (tab1-save, tab2-save, reload).

**Dọn:** Đã xóa phòng QA sau case.

**ADO:** [#8923](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8923) · Issue · To Do · Priority 3 · Iteration Sprint 34-2026 form 17-8 to 21-8.

---

---

### L-185 · [Phiên họp] thanh_vien OData Meetings lộ phiên Bản nháp không mời (IDOR) — **CAO**

**Luật:** E-05 Application Bug · lane `security` QA gọi tên 03/12/2026 · HKG_DSP_85

**Tái hiện:** Admin tạo phiên Bản nháp QA-AUTOTEST DSP_85 (không mời thanh_vien). Đăng nhập thanh_vien → gọi `odata/Meetings` filter tiêu đề → đọc HTTP + thân.

**Mong đợi:** 4xx (kỳ vọng 403) hoặc 200 danh sách rỗng; không lộ tiêu đề phiên Bản nháp không mời.

**Thực tế:** HTTP 200 · dòng=1 · lộ tiêu đề=true.

**Case:** `HKG_DSP_85` · Evidence: `results/security-lane-2026-12-03T03-53-22/evidence/HKG_DSP_85/`

**ADO:** [#8931](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8931)

**Recheck 21/12/2026 (verify-bug RFT Phuong):** `HKG_DSP_85` **FAIL** — HTTP 200 · lộ tiêu đề=true (**giống**). → **REOPEN**. Evidence: `results/security-lane-2026-12-21T05-08-44` · `results/verify-rft-phuong-20261221/VERIFY-8931.md`.

---

### L-186 · [Tài liệu phiên] Upload PDF rồi Lưu/mở lại — nhóm gốc 0 tài liệu (file mất) — **Trung bình**

**Luật:** E-05 Application Bug · H-02 QA yêu cầu log FAIL 03/12/2026 · D-102 · case HKG_TLC_115

**Tái hiện:**
1. Login `admin_A` → phiên (API/UI) → tab **Tài liệu** · Tự động duyệt Bật
2. Upload `valid_pdf_1KB.pdf` vào nhóm gốc
3. Lưu phiên → mở lại Sửa → tab Tài liệu

**Mong đợi:** File còn trong nhóm gốc, trạng thái Đã duyệt.

**Thực tế:** «Tài liệu chung» · **0 tài liệu** · empty «Chưa có tài liệu trong nhóm».

**Case:** `HKG_TLC_115` · Evidence: `results/full-tl-d102-2026-12-03T04-15-59/evidence/HKG_TLC_115/`

**ADO:** [#8932](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8932)

**Ghi chú locator-rerun 03/12:** TLC_123 · 128 · 129 · 131 · 134 · TLT_121 — upload=true / persisted|found=false sau Lưu (cùng L-186). Comment ADO #8932. Không ticket mới.

**Recheck 08/12/2026 (verify-bug RFT P3):** chứng nhân `HKG_TLC_117` PASS. Case gốc **FAIL** — `file trong Tài liệu chung`=false nhưng ảnh `mo-lai` thấy `valid_pdf_1KB.pdf` **Đã duyệt** dưới **Shared documents** (khác 03/12: 0 tài liệu/file mất — cascade tên nhóm L-183). → **REOPEN**. `results/verify-rft-p3-20261208/VERIFY-8932.*`

**Recheck 18/12/2026 (verify-bug RFT Phuong):** chứng nhân `HKG_TLC_117` PASS. Case gốc `HKG_TLC_115` **PASS 3/3** (File Đã duyệt trong nhóm gốc). → **VERIFIED** (chờ QA duyệt regression — chưa xoá mục / chưa Done ADO). Evidence: `results/full-tl-d102-2026-12-18T09-02-10` · `…T09-09-32` · `…T09-11-35` · `results/verify-rft-phuong-20261218/VERIFY-8932.*`

---

### L-187 · [Phiếu trong phiên] Tạo phiếu từ tab OK nhưng Lưu phiên không gắn — còn Độc lập — **Trung bình**

**Luật:** E-05 Application Bug · H-02 QA yêu cầu log FAIL 03/12/2026 · case HKG_PLP_26

**Tái hiện:**
1. Sửa phiên Công bố → tab **Phiếu lấy ý kiến**
2. Nút + (`aria-label=Thêm phiếu lấy ý kiến`) → **Tạo phiếu mới** → Hoàn thành
3. Lưu phiên → đọc `SurveyList.linkItemName`

**Mong đợi:** Nơi sử dụng = `Phiên họp: <tên>`; toast cập nhật phiên thành công.

**Thực tế:** Toast tạo phiếu OK; sau Lưu phiếu vẫn **Active · Độc lập**.

**Case:** `HKG_PLP_26` · Evidence: `results/w5-plp-2026-12-03T04-20-11/evidence/PLP_26/`

**ADO:** [#8933](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8933)

### L-190 · [Thư viện tài liệu] Upload file .exe được API chấp nhận (HTTP 200) — **CAO**

**Luật:** E-05 Application Bug · lane `security` QA gọi chạy nốt 03/12/2026 · HKG_TVT_106

**Tái hiện:**
1. Đăng nhập admin_A hoặc actor theo case
2. Upload tệp .exe qua API thư viện
3. Đọc HTTP status

**Mong đợi:** 4xx / từ chối upload .exe

**Thực tế:** HTTP 200

**Case:** `HKG_TVT_106` · Evidence: `projects/HKG/results/security-lane-rest-2026-12-03T04-32-45/evidence/HKG_TVT_106/`

**ADO:** [#8936](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8936)

**Recheck 21/12/2026 (verify-bug RFT Phuong):** `HKG_TVT_106` **FAIL** — HTTP 200 (**giống**). → **REOPEN**. Evidence: `results/security-lane-rest-2026-12-21T05-12-35` · `results/verify-rft-phuong-20261221/VERIFY-8936.md`.

---

### L-191 · [Diễn biến phòng] thanh_vien xóa diễn biến của chủ trì trả HTTP 500 thay vì 4xx — **Trung bình**

**Luật:** E-05 Application Bug · lane `security` QA gọi chạy nốt 03/12/2026 · HKG_DBP_79

**Tái hiện:**
1. Chuẩn bị diễn biến do chu_tri tạo
2. Đăng nhập thanh_vien
3. Gọi API xóa diễn biến đó
4. Đọc HTTP status

**Mong đợi:** 4xx (403/401) khi thanh_vien xóa diễn biến không thuộc quyền

**Thực tế:** HTTP 500

**Case:** `HKG_DBP_79` · Evidence: `projects/HKG/results/security-lane-rest-2026-12-03T04-32-45/evidence/HKG_DBP_79/`

**ADO:** [#8937](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8937)

---

### L-194 · Sau Đồng ý + Bắt đầu phiên — người nhận không có «Tham gia phiên họp» / không vào phòng — **Trung bình**

**Luật:** MTT_6 · HKG_UQ_31 · README §4.3 đồng ý ủy quyền → quyền như người dự

**Tái hiện:** admin_A seed phiên Công bố có chu_tri/thanh_vien (nguoi_uy_quyen ngoài mời) → thanh_vien Ủy quyền thay mặt → chọn nguoi_uy_quyen → Lưu → nguoi_uy_quyen Đồng ý ủy quyền (trước Bắt đầu) → chu_tri Xác nhận → tới giờ → Bắt đầu phiên họp (status=2) → nguoi_uy_quyen mở màn chờ / lịch → tìm «Tham gia phiên họp» → vào phòng

**Mong đợi:** Sau Đồng ý ủy quyền và chủ trì Bắt đầu phiên (Đang diễn ra): người nhận có nút «Tham gia phiên họp», vào phòng (URL có join=1), header hiện tiêu đề phiên (MTT_6).

**Thực tế:** Đồng ý ủy quyền trước khi Bắt đầu OK (trạng thái Tham gia, có Người thay mặt). Sau Bắt đầu phiên: nút rỗng; không bấm được «Tham gia phiên họp»; URL không có join=1. checks: coNutThamGia=false, vaoPhong=false.

**Case:** `HKG_UQ_31` · **Chạy lại:** `ONLY=HKG_UQ_31 node --use-system-ca projects/HKG/run-wave3-uq.js`

**ADO:** https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8943

**Recheck 07/12/2026 (verify-bug RFT P2):** chứng nhân `HKG_UQ_87` PASS. Case gốc **FAIL** — `coNutThamGia=false` · `vaoPhong=false` (**giống** 03/12). Evidence: `results/wave3-uq-rerun-2026-12-07T11-22-38/` · `results/verify-rft-p2-20261207/VERIFY-8943.*`. → **REOPEN**.

**Recheck 21/12/2026 (verify-bug RFT Phuong):** chứng nhân `HKG_UQ_87` PASS. Case gốc `HKG_UQ_31` **FAIL** — `coNutThamGia=false` · `vaoPhong=false` (**giống**). → **REOPEN**. Evidence: `results/wave3-uq-rerun-2026-12-21T05-45-58` · `results/verify-rft-phuong-20261221/VERIFY-8943.md`.

---

### L-195 · [Phân quyền] Sau khi gỡ khỏi thành phần, thanh_vien vẫn đọc chi tiết phiên / tài liệu (HTTP 200, leak) — **CAO**

**Luật:** E-05 Application Bug · lane `security` rerun gỡ BLOCKED 03/12/2026 · HKG_PQ_28

**Tái hiện:**
1. Admin seed phiên Công bố có thanh_vien trong thành phần
2. thanh_vien GET /api/meeting-config/{id} → 200 (còn quyền)
3. Admin PUT meeting-config gỡ ParticipantId của thanh_vien
4. Cùng Bearer thanh_vien GET lại meeting-config và get-document-topics
5. Đọc HTTP + thân có Title/MeetingInformation

**Mong đợi:** Sau khi bị gỡ khỏi thành phần: 4xx (hoặc 200 không lộ dữ liệu phiên/tài liệu) khi phát lại request đọc chi tiết / tài liệu (HKG_PQ_28)

**Thực tế:** before=200 put=200 after=200 docs=200 leak=true

**Case:** `HKG_PQ_28` · Evidence: `projects/HKG/results/security-lane-rest-2026-12-03T07-28-31/evidence/HKG_PQ_28/`

**ADO:** [#8944](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8944)

**Recheck 21/12/2026 (verify-bug RFT Phuong):** `HKG_PQ_28` **FAIL** — after=200 docs=200 leak=true (**giống**). → **REOPEN**. Evidence: `results/security-lane-rest-2026-12-21T05-12-35` · `results/verify-rft-phuong-20261221/VERIFY-8944.md`.

---

### L-198 · Phân công nhiều TV ĐV — chọn 2 nhưng sau Lưu chỉ còn 1 ủy quyền — **Cao**

**Luật:** D-105 D13/D17 · HKG_UQ_88 · phân công ≥2 TV ĐV

**Tái hiện:** admin_A seed phiên Công bố mời ĐV fixture QA-AUTOTEST Đơn vị test HKG + chu_tri/thu_ky → chu_tri (trưởng) mở màn chờ → Ủy quyền thay mặt / phân công → Chọn QA-AUTOTEST Thành viên + QA-AUTOTEST Hỗ trợ → Lưu → Đọc Đã ủy quyền / GET meetingAttendeeDelegates

**Mong đợi:** Phiên mời ĐV: đại diện/trưởng phân công trên màn chờ chọn được ≥2 thành viên ĐV → Lưu → Đã ủy quyền ≥2 (D-105 D13/D17).

**Thực tế:** Chọn được 2 (delegated=true) nhưng GET meetingAttendeeDelegates chỉ còn dl=1; calB=true. Runner dùng «Ủy quyền thay mặt» (deep-link ĐV không mở được) — sau Lưu chỉ giữ 1 người.

**Case:** `HKG_UQ_88` · **Chạy lại:** `ONLY=HKG_UQ_88 node --use-system-ca projects/HKG/run-d105-full.js`

**ADO:** https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8947

**Recheck 07/12/2026 (verify-bug RFT P2):** chứng nhân `HKG_UQ_91` PASS. Case gốc **FAIL** — `delegated=true dl=1 calB=true` (**giống** 03/12). Evidence: `results/wave3-d105-full-rerun-2026-12-07T11-31-44/` · `results/verify-rft-p2-20261207/VERIFY-8947.*`. → **REOPEN**.

**Recheck 21/12/2026 (verify-bug RFT Phuong):** chứng nhân `HKG_UQ_91` PASS. Case gốc `HKG_UQ_88` **FAIL** — `delegated=true dl=1` (**giống**). → **REOPEN**. Evidence: `results/wave3-d105-full-rerun-2026-12-21T05-53-36` · `results/verify-rft-phuong-20261221/VERIFY-8947.md`.

---

### L-200 · [Quản trị phiên] Ô tìm Thành phần: từ khóa không tồn tại vẫn còn dòng (không về 0) — **CAO**

**Luật:** E-05 Application Bug · D-108 đo 03/12/2026 · `HKG_QTP_103`

**Tái hiện:**
1. admin_A dựng phiên Công bố có chu_tri/thu_ky/thanh_vien/ho_tro; thu_ky Xác nhận tham gia
2. Mở panel Quản trị → tab Thành phần tham dự
3. Gõ `không-tồn-tại-QA` vào ô «Tìm kiếm theo tên» → Enter → đọc số dòng
4. Giữ nguyên ô tìm → lọc vai trò Thư ký + Người hỗ trợ → bấm bộ đếm «Chưa phản hồi» → đọc số dòng

**Mong đợi:** Gõ `không-tồn-tại-QA` → lưới 0 dòng; giữ từ khóa đó + lọc vai trò Thư ký/Hỗ trợ + bấm «Chưa phản hồi» → vẫn 0 dòng (D-108)

**Thực tế:** Đếm trước Tổng:5 · Tham gia:1/5 · Vắng:0/5 · Chưa phản hồi:4/5. Tìm không tồn tại: 4 dòng. AND + vai trò + Chưa phản hồi: 4 dòng.

**Case:** `HKG_QTP_103` · Evidence: `projects/HKG/results/w4-qtp-b-2026-12-03T08-11-42/evidence/HKG_QTP_103/HKG_QTP_103__khong-thay.png`

**Chạy lại:** `ONLY=HKG_QTP_103 node --use-system-ca projects/HKG/run-w4-qtp-b.js`

**ADO:** [#8951](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8951)

**Recheck 07/12/2026:** chứng nhân `HKG_QTP_101` PASS. Case gốc **FAIL** — tìm không tồn tại vẫn 4 dòng (giống 03/12). → **REOPEN**. `results/verify-rft-p2-20261207/VERIFY-8951.*`

---

### L-201 · [Phiếu trong phiên] Hủy phiên khi phiếu Đang biểu quyết không cảnh báo / không «Đi đến màn phiếu» — **CAO**

**Luật:** E-05 Application Bug · D-108 đo 03/12/2026 · `HKG_PLP_57b`

**Tái hiện:**
1. admin_A dựng phiên Công bố, gắn phiếu vào phiên, Chạy phiếu → status Processing/Đang biểu quyết
2. Mở Sửa phiên → bấm «Hủy phiên họp»
3. Đọc nội dung popup: có cảnh báo phiếu đang chạy và nút/hướng «Đi đến màn phiếu» không
4. Nếu có hướng 2 → bấm và kiểm URL danh sách phiếu

**Mong đợi:** Khi phiếu đang chạy (Processing/Đang biểu quyết), bấm «Hủy phiên họp» → cảnh báo phiếu đang chạy + hướng «Đi đến màn phiếu» → điều hướng /admin/votings/surveys (D-39)

**Thực tế:** surveyStatus=Processing; dlg chỉ «Hủy phiên họp … Lý do hủy * Gửi Hủy»; warn=false; nav=false; không có «Đi đến màn phiếu»

**Case:** `HKG_PLP_57b` · Evidence: `projects/HKG/results/probe-d108-retry-2026-12-03T08-11-43/evidence/HKG_PLP_57b/HKG_PLP_57b__canh-bao.png`

**Chạy lại:** `node --use-system-ca projects/HKG/probe-d108-retry.js HKG_PLP_57b`

**ADO:** [#8952](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8952)

**Recheck 07/12/2026:** chứng nhân `HKG_PLP_59` PASS. Case gốc **FAIL** — warn=false; nav=false; surveyStatus=Active (trước Processing). → **REOPEN**. `results/verify-rft-p2-20261207/VERIFY-8952.*`

**Recheck 21/12/2026 (verify-bug RFT Phuong):** chứng nhân `HKG_PLP_59` PASS. Case gốc `HKG_PLP_57b` **FAIL** — warn=false; nav=false; surveyStatus=Active (**giống**). → **REOPEN**. Evidence: `results/probe-d108-retry-2026-12-21T05-56-28` · `results/verify-rft-phuong-20261221/VERIFY-8952.md`.

---

### L-202 · [Giấy mời] Trình soạn thiếu Undo / Redo (HKG_GME_18 · liên quan HKG_GME_14) — **Trung bình**

**Luật:** E-05 Application Bug · D-108 đo 03/12/2026 · `HKG_GME_18`

**Tái hiện:**
1. admin_A mở Sửa phiên Công bố → vùng Giấy mời → «Tạo mới giấy mời» / «Tạo mới từ biểu mẫu»
2. Đọc thanh công cụ: có Undo/Redo (hoặc Hoàn tác/Làm lại) không
3. Gõ chữ → thử Undo rồi Redo

**Mong đợi:** Mở «Tạo mới giấy mời» → thanh công cụ có Undo/Redo (Ctrl+Z/Y); HKG_GME_14 kỳ vọng đủ công cụ gồm Undo/Redo

**Thực tế (lượt đầu):** HKG_GME_18: Undo=false; Redo=false. HKG_GME_14: khớp toolbar EN/Undo chỉ 1/5 — **false alarm**: UI Việt hóa (`Hoàn tác`/`Làm lại`), harness chỉ khớp EN.

**Recheck 03/12/2026:** sửa selector VI → `HKG_GME_14` **PASS** (5/5 gồm Hoàn tác/Làm lại) · `HKG_GME_18` **PASS** (Hoàn tác/Undo=true; Làm lại/Redo=true). Evidence: `results/probe-d108-retry-2026-12-03T10-44-40/evidence/HKG_GME_14/` · `…/HKG_GME_18/`. **VERIFIED** — false alarm harness; chờ QA đóng ADO #8953.

**Recheck 08/12/2026:** chứng nhân `HKG_GME_14` PASS. Case gốc **PASS 3/3** (Undo/Redo nút=true). → **VERIFIED** (re-measure). `results/verify-rft-p3-20261208/VERIFY-8953.*`

**Case:** `HKG_GME_18` · Evidence gốc: `projects/HKG/results/probe-d108-retry-2026-12-03T08-11-43/evidence/HKG_GME_18/HKG_GME_18__sau-undo.png`

**Chạy lại:** `node --use-system-ca projects/HKG/probe-d108-retry.js HKG_GME_18,HKG_GME_14`

**ADO:** [#8953](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8953)

---

### L-203 · Đổi trưởng giữa chừng — trưởng mới không mở được ủy quyền/phân công trên màn chờ — **Cao**

**Luật:** D-105 A2 · HKG_UQ_92 · đổi trưởng giữa chừng

**Tái hiện:** admin_A seed phiên Công bố mời ĐV fixture QA-AUTOTEST Đơn vị test HKG → Cấu hình đơn vị › Thay đổi trưởng → chọn username QA_TV (thanh_vien) → Lưu → Đăng nhập thanh_vien → mở màn chờ phiên → thử «Ủy quyền đại diện / Ủy quyền thay mặt / phân công» → Đăng nhập chu_tri (trưởng cũ) → đọc nút đại diện ĐV → Restore trưởng QA_chutri

**Mong đợi:** Sau đổi trưởng ĐV (Cấu hình › Thay đổi): trưởng mới thao tác ủy quyền/phân công trên màn chờ phiên mời ĐV được; trưởng cũ không còn quyền đại diện ĐV (D-105 A2 · HKG_UQ_92).

**Thực tế:** Đổi trưởng fixture sang QA_TV (thanh_vien) thành công (changed=true). Trưởng cũ (chu_tri) không còn «Ủy quyền đại diện» (oldBlocked=true). Trưởng mới mở màn chờ: không bấm được «Ủy quyền đại diện|Ủy quyền thay mặt|phân công» (newOk=false / truongMoiThaoTac=false).

**Case:** `HKG_UQ_92` · **Chạy lại:** `ONLY=HKG_UQ_92 node --use-system-ca projects/HKG/run-d105-full.js`

**ADO:** https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8954

**Recheck 07/12/2026 (verify-bug RFT P2):** chứng nhân `HKG_UQ_91` PASS. Case gốc **FAIL** — `changed=true newOk=false oldBlocked=true headNewUser=QA_TV` (**giống** 03/12). Evidence: `results/wave3-d105-full-rerun-2026-12-07T11-33-08/` · `results/verify-rft-p2-20261207/VERIFY-8954.*`. → **REOPEN**.

**Recheck 21/12/2026 (verify-bug RFT Phuong):** chứng nhân `HKG_UQ_91` PASS. Case gốc `HKG_UQ_92` **FAIL** — `newOk=false` (**giống**). → **REOPEN**. Evidence: `results/wave3-d105-full-rerun-2026-12-21T05-53-36` · `results/verify-rft-phuong-20261221/VERIFY-8954.md`.

---

### L-204 · [Trong phòng] Thêm tài liệu không có chỗ chọn nhóm (mặc định nhóm gốc) — **Trung bình**

**Luật:** E-05 Application Bug · D-102 rest đo 03/12/2026 · `HKG_TLP_148`

**Tái hiện:**
1. admin_A dựng phiên Công bố (create-and-approve-publish)
2. chu_tri mở phiên → vào phòng (không Bắt đầu) → mở tài liệu phiên → Thêm tài liệu
3. Đọc popup: có ô chọn nhóm / mặc định nhóm gốc không

**Mong đợi:** Trong phòng → thêm file → có chỗ chọn nhóm; giá trị sẵn là nhóm gốc phạm vi đang đứng; không bước chọn chủ đề; file vào nhóm gốc sau Xác nhận

**Thực tế:** Popup «Thêm tài liệu»: vùng kéo file + «Chọn từ thư viện tài liệu» + File chờ xác nhận; không có dropdown/ô chọn nhóm hay «Tài liệu chung» mặc định.

**Case:** `HKG_TLP_148` · Evidence: `projects/HKG/results/full-tl-d102-2026-12-03T07-48-45/evidence/HKG_TLP_148/HKG_TLP_148__chon-file-hop-thoai.png`

**Chạy lại:** `node --use-system-ca projects/HKG/run-full-tl-d102.cjs TLP_148`

**ADO:** [#8955](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8955)

**Recheck 08/12/2026 (verify-bug RFT P3):** chứng nhân `HKG_TLC_117` PASS (không có nearby TLP PASS). Case gốc **BLOCKED TOOL** ×2 — trong phòng không thấy nút/menu «Thêm tài liệu» (khác 03/12 FAIL product popup thiếu chọn nhóm). → **BLOCKED**. `results/verify-rft-p3-20261208/VERIFY-8955.*`

---

### L-205 · [Tài liệu cá nhân] Gửi duyệt: ô nhóm đích trống — không mặc định «Tài liệu chung» — **Trung bình**

**Luật:** E-05 Application Bug · D-102 rest đo 03/12/2026 · `HKG_GCN_119`

**Tái hiện:**
1. admin_A dựng phiên Công bố
2. thanh_vien mở Tài liệu cá nhân của phiên → tải TL1.pdf → Gửi duyệt
3. Đọc dialog chọn nhóm đích: giá trị mặc định

**Mong đợi:** Gửi duyệt → đích là nhóm (gom phiên/ND); mặc định «Tài liệu chung» của phiên; không ô chọn chủ đề

**Thực tế:** Dialog «Chọn nhóm tài liệu đích» · dropdown placeholder «Chọn nhóm tài liệu» (trống) · Hủy/Xác nhận. Không thấy mặc định «Tài liệu chung»/RootGroupName.

**Case:** `HKG_GCN_119` · Evidence: `projects/HKG/results/full-tl-d102-2026-12-03T07-55-47/evidence/HKG_GCN_119/HKG_GCN_119__gui-119-hop-thoai.png`

**Chạy lại:** `node --use-system-ca projects/HKG/run-full-tl-d102.cjs GCN_119`

**ADO:** [#8956](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8956)

**Recheck 08/12/2026 (verify-bug RFT P3):** chứng nhân `HKG_TLC_117` PASS. Case gốc **PASS 3/3** — dialog mặc định «Tài liệu chung» (khác 03/12: placeholder trống). → **VERIFIED** (chưa xoá mục — chờ QA duyệt regression). `results/verify-rft-p3-20261208/VERIFY-8956.*`

---

### L-208 · [Diễn biến] Tab đang sửa không được báo tải lại khi tab kia đã xóa diễn biến (toast Rejected) — **CAO**

**Luật:** E-05 Application Bug · D-98 / D-94 đo 03/12/2026 · `HKG_DBP_81`

**Tái hiện:**
1. chu_tri và thu_ky vào cùng phiên Đang diễn ra, mở panel Diễn biến
2. chu_tri thêm diễn biến `QA-AUTOTEST DBP_81 <RUN_ID>`
3. thu_ky: More → Chỉnh sửa nội dung diễn biến đó (chưa Gửi)
4. chu_tri: More → Xóa → xác nhận xóa diễn biến
5. thu_ky: bấm Gửi/Lưu bản sửa → đọc toast và feed

**Mong đợi:** Thao tác trên bản ghi đã bị đổi/xóa ở tab/phiên khác phải báo bản ghi đã thay đổi / yêu cầu tải lại trang (D-98 · DBP_81). Không ghi đè im lặng; chỉ «Rejected» không đủ.

**Thực tế:** chu_tri xóa khi thu_ky đang sửa → thu_ky bấm Gửi: toast «Rejected»; thu_ky vẫn thấy diễn biến trong feed; không 5xx. Không có toast/hướng «tải lại trang».

**Case:** `HKG_DBP_81` · Evidence: `projects/HKG/results/wave3-db-rerun-2026-12-03T11-49-08/evidence/HKG_DBP_81/HKG_DBP_81__thu-ky.png`

**Chạy lại:** `ONLY=HKG_DBP_81 node --use-system-ca projects/HKG/run-wave3-db.js`

**ADO:** [#9003](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/9003)

**Recheck 07/12/2026:** chứng nhân `HKG_DBP_61` PASS. Case gốc **FAIL** — `baoReload=false`; thu_ky vẫn thấy; toast «Rejected» → không toast. → **REOPEN**. `results/verify-rft-p2-20261207/VERIFY-9003.*`

**Recheck 21/12/2026 (verify-bug RFT Phuong):** chứng nhân `HKG_DBP_61` PASS. Case gốc `HKG_DBP_81` **FAIL** — baoReload=false; thu_ky vẫn thấy; toast «không» (**giống**). → **REOPEN**. Evidence: `results/wave3-db-rerun-2026-12-21T05-58-15` · `results/verify-rft-phuong-20261221/VERIFY-9003.md`.

---

### L-209 · [Tài liệu nội dung] Xóa nhóm Mat rồi Lưu — nhóm vẫn còn (file/nhóm không biến) — **Trung bình**

**Luật:** E-05 Application Bug · D-102 locator-rerun đo 03/12/2026 · `HKG_TLT_130`

**Tái hiện:**
1. admin_A: phiên Công bố → thêm ND1 → tab Tài liệu ND → thêm nhóm Mat → upload PDF → Lưu
2. Mở lại → ND → Xóa nhóm Mat → Lưu
3. Mở lại scope ND + phiên: đọc còn nhóm Mat / file không

**Mong đợi:** Xóa nhóm Mat của nội dung → Lưu → mở lại: không còn nhóm Mat; file không chuyển về nhóm gốc ND/phiên

**Thực tế:** FAIL: «nhóm Mat của nội dung đã mất»=false. Evidence nd-sau-luu vẫn thấy «QA-AUTOTEST TLT_130 … Mat» trong danh sách nhóm.

**Case:** `HKG_TLT_130` · Evidence: `projects/HKG/results/full-tl-d102-2026-12-03T11-10-31/evidence/HKG_TLT_130/HKG_TLT_130__nd-sau-luu.png`

**Chạy lại:** `node --use-system-ca projects/HKG/run-full-tl-d102.cjs TLT_130`

**ADO:** [#9004](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/9004)

**Recheck 08/12/2026 (verify-bug RFT P3):** chứng nhân `HKG_TLC_117`/`HKG_TLT_118` PASS. Case gốc **FAIL** — nhóm Mat vẫn còn sau xóa+Lưu (**giống** 03/12). → **REOPEN**. `results/verify-rft-p3-20261208/VERIFY-9004.*`

**Recheck 21/12/2026 (verify-bug RFT Phuong):** chứng nhân `HKG_TLC_117` PASS. Case gốc `HKG_TLT_130` **FAIL** — nhóm Mat vẫn còn sau xóa+Lưu (**giống**). → **REOPEN**. Evidence: `results/full-tl-d102-2026-12-21T05-19-20` · `results/verify-rft-phuong-20261221/VERIFY-9004.md`.

---

### L-210 · [Tài liệu] Chặn trùng tên nhóm giữa phiên và nội dung (D-102 cho phép khác phạm vi) — **Trung bình**

**Luật:** E-05 Application Bug · D-102 locator-rerun đo 03/12/2026 · `HKG_TLT_131`

**Tái hiện:**
1. admin_A: tab Tài liệu phiên → thêm nhóm Mat
2. Thêm nội dung ND1 → scope ND → thêm nhóm cùng tên Mat → Lưu
3. Đọc toast; mở lại phiên + ND: còn cả hai nhóm Mat không

**Mong đợi:** Thêm nhóm «Mat» ở phiên rồi cùng tên ở ND → Lưu OK; còn Mat ở phiên và ở ND

**Thực tế:** Toast: «Không thể đặt trùng tên nhóm tài liệu». Checks: không bị chặn=false; còn Mat phiên/ND=false. Ảnh ND sau mở lại: chỉ «Tài liệu chung» (1 nhóm).

**Case:** `HKG_TLT_131` · Evidence: `projects/HKG/results/full-tl-d102-2026-12-03T11-10-31/evidence/HKG_TLT_131/HKG_TLT_131__nd.png`

**Chạy lại:** `node --use-system-ca projects/HKG/run-full-tl-d102.cjs TLT_131`

**ADO:** [#9005](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/9005)

**Recheck 08/12/2026 (verify-bug RFT P3):** chứng nhân `HKG_TLC_117`/`HKG_TLT_118` PASS. Case gốc **FAIL** — toast «Không thể đặt trùng tên nhóm tài liệu» (**giống** 03/12). → **REOPEN**. `results/verify-rft-p3-20261208/VERIFY-9005.*`

**Recheck 21/12/2026 (verify-bug RFT Phuong):** chứng nhân `HKG_TLC_117` PASS. Case gốc `HKG_TLT_131` **FAIL** — toast «Không thể đặt trùng tên nhóm tài liệu» (**giống**). → **REOPEN**. Evidence: `results/full-tl-d102-2026-12-21T05-19-20` · `results/verify-rft-phuong-20261221/VERIFY-9005.md`.

---

### L-211 · [Tài liệu] Thêm từ thư viện cá nhân vào nhóm Mật — file không nằm trong nhóm — **Trung bình**

**Luật:** E-05 Application Bug · D-102 locator-rerun đo 03/12/2026 · `HKG_TLT_134`

**Tái hiện:**
1. admin_A: phiên Công bố → thêm nhóm Mat
2. Thêm file vào thư viện cá nhân (nếu thiếu) → trên dòng nhóm / empty-state chọn từ thư viện → gắn vào Mat → Lưu
3. Mở lại: đọc file trong nhóm Mat

**Mong đợi:** Thư viện cá nhân → chọn file → vào nhóm Mat → Lưu → mở lại thấy file trong nhóm Mat

**Thực tế:** FAIL: nhóm Mật tồn tại=true; file từ thư viện trong nhóm Mật=false. Residual: TV admin còn file QA-AUTOTEST_TLT_134_…_TL1.pdf.

**Case:** `HKG_TLT_134` · Evidence: `projects/HKG/results/full-tl-d102-2026-12-03T11-10-31/evidence/HKG_TLT_134/HKG_TLT_134__mo-lai.png`

**Chạy lại:** `node --use-system-ca projects/HKG/run-full-tl-d102.cjs TLT_134`

**ADO:** [#9006](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/9006)

**Recheck 08/12/2026 (verify-bug RFT P3):** chứng nhân `HKG_TLC_117`/`HKG_TLT_118` PASS. Case gốc **FAIL** — Mat tồn tại; file từ thư viện không trong Mat (**giống** 03/12). → **REOPEN**. `results/verify-rft-p3-20261208/VERIFY-9006.*`

**Recheck 21/12/2026 (verify-bug RFT Phuong):** chứng nhân `HKG_TLC_117` PASS. Case gốc `HKG_TLT_134` **FAIL** — Mat tồn tại; file từ thư viện không trong Mat (**giống**). → **REOPEN**. Evidence: `results/full-tl-d102-2026-12-21T05-19-20` · `results/verify-rft-phuong-20261221/VERIFY-9006.md`.

---

### L-212 · [Điểm danh] Sau Kết thúc điểm danh, chủ trì vẫn điểm danh hộ được — **CAO**

**Luật:** E-05 Application Bug · D-94 đo 03/12/2026 · `HKG_DHP_61`

**Tái hiện:**
1. chu_tri bắt đầu phiên Đang diễn ra; mở panel Thành phần tham dự (icon team)
2. Bấm «Kết thúc điểm danh» → xác nhận
3. Trên hàng «QA-AUTOTEST Hỗ trợ» tìm nút điểm danh hộ (bàn tay xanh) → bấm nếu còn
4. Đọc trạng thái hàng và bộ đếm

**Mong đợi:** Sau khi bấm «Kết thúc điểm danh» (xác nhận), chủ trì không còn điểm danh hộ được trên hàng thành phần (nút bị ẩn/disable hoặc thao tác bị chặn).

**Thực tế:** điểm danh hộ: bấm được (FAIL); hàng Hỗ trợ sau thao tác: «… Hỗ trợ/ Đã điểm danh». Evidence: panel Thành phần sau kết thúc điểm danh vẫn cho chu_tri điểm danh hộ.

**Case:** `HKG_DHP_61` · Evidence: `projects/HKG/results/wave3-dh-team-rerun-2026-12-03T12-33-12/evidence/HKG_DHP_61/HKG_DHP_61__sau.png`

**Recheck 07/12/2026:** chứng nhân `HKG_DHP_49` PASS. Case gốc **FAIL** — vẫn điểm danh hộ được (giống 03/12). → **REOPEN**. `results/verify-rft-p2-20261207/VERIFY-9007.*`

**Chạy lại:** `ONLY=HKG_DHP_61 GROUP=T1 node --use-system-ca projects/HKG/run-wave3-dh-team.js`

**ADO:** [#9007](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/9007)

---

### L-213 · [Giấy mời] Sao chép phiên có giấy mời → không tạo bản sao / bản sao không có GM (HKG_GME_147) — **Trung bình**

**Luật:** E-05 Application Bug · D-116 measure 03/12/2026 · HKG_GME_147

**Tái hiện:** 1. admin_A: phiên Công bố → Sửa → tải GM.docx → Lưu
2. Danh sách → Sao chép → tiêu đề bản sao → Công bố
3. Đọc toast / OData; mở Sửa bản sao → khối Giấy mời

**Mong đợi:** Sao chép phiên đã có giấy mời → tạo được phiên bản sao; mở Sửa bản sao → khối Giấy mời còn tệp GM nguồn (D-20 / tc HKG_GME_147).

**Thực tế:** Lưu GM nguồn toast «Cập nhật phiên họp thành công». Bấm Sao chép → form «Tạo mới phiên họp» với tiêu đề bản sao; bấm Công bố: toast rỗng; OData không thấy bản sao; có GM trên bản sao=false. Ảnh form-sao-chep còn cảnh báo trùng giờ dưới Thời gian bắt đầu.

**Recheck 08/12/2026:** chứng nhân `HKG_GME_141` PASS. Case gốc **BLOCKED FEATURE ×2** — không thấy nút Sao chép trên dòng (khác triệu chứng 03/12). → **BLOCKED**. `results/verify-rft-p3-20261208/VERIFY-9008.*`

**Case:** `HKG_GME_147` · **Chạy lại:** `node --use-system-ca projects/HKG/probe-d116-gme.js HKG_GME_147`

**ADO:** [#9008](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/9008)

**Recheck 21/12/2026 (verify-bug RFT Phuong):** `HKG_GME_147` **BLOCKED FEATURE** — không thấy nút Sao chép trên dòng phiên (**giống** 08/12). → **BLOCKED**. Evidence: `results/probe-d116-gme-2026-12-21T06-15-06` · `results/verify-rft-phuong-20261221/VERIFY-9008.md`.

**Chạy lại 21/12 chiều theo bước ticket:** nút dòng là `Copy` (không phải aria «Sao chép»). Nguồn có GM. Copy mở form, Công bố toast «Công bố phiên họp thất bại», không tạo bản sao. → **REOPEN**. ADO comment + To Do. Evidence: `results/verify-rft-phuong-20261221/probe-ticket-retry-2026-12-21T08-22-00`.

---

### L-214 · [Email] RTE: cỡ chữ / căn lề·thụt / Undo-Redo / chèn ảnh không hiệu lực (GME_126/129/132/133) — **CAO**

**Luật:** E-05 Application Bug · D-110…D-115 đo 03/12/2026 · `HKG_GME_126+129+132+133`

**Tái hiện:**
1. admin_A → Sửa phiên Công bố → mở collapse Giấy mời và thông báo → Bật «Gửi Email thông báo»
2. GME_126: gõ chữ → chọn Font Arial → chọn cỡ 20 → đọc HTML
3. GME_129: gõ 2 đoạn → mở căn lề / thụt → đọc HTML
4. GME_132: gõ A rồi B → Undo (nút) / Ctrl+Z → Redo / Ctrl+Y → đọc nội dung
5. GME_133: Insert Image → chọn PNG → đọc số ảnh trong nội dung
6. Tắt Gửi Email → Đóng form không Lưu

**Mong đợi:** Chọn cỡ 20 → HTML có cỡ 20; hộp căn lề + thụt đổi đoạn; Undo/Redo (nút + Ctrl+Z/Y) đổi nội dung; Insert Image chèn ≥1 ảnh vào nội dung

**Thực tế:** GME_126: Arial ok; cỡ 20 chọn=false, HTML không có cỡ 20. GME_129: không thấy/không chọn được căn lề; không thấy margin-left. GME_132: Undo/Redo nút + Ctrl không đổi nội dung (còn B=false sau Undo). GME_133: chèn được 0 ảnh; HTML <p><br></p>.

**Case:** `HKG_GME_126+129+132+133` · Evidence: `projects/HKG/results/w6-gme-p2b-2026-12-03T13-56-23/evidence/HKG_GME_126/HKG_GME_126__buoc6-co-20.png`

**Chạy lại:** `node --use-system-ca projects/HKG/run-wave6-gme-p2b.js HKG_GME_126,HKG_GME_129,HKG_GME_132,HKG_GME_133`

**ADO:** [#9012](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/9012)

---

### L-215 · [Email] RTE: bỏ định dạng đậm/nghiêng/gạch không hết; link thiếu gạch chân (GME_127/135) — **Trung bình**

**Luật:** E-05 Application Bug · D-110…D-115 đo 03/12/2026 · `HKG_GME_127+135`

**Tái hiện:**
1. admin_A → Sửa phiên → Bật Gửi Email
2. GME_127: Ctrl+B/I/U gõ Dam/Nghieng/Gach → Ctrl+A → bấm lại Bold/Italic/Underline → đọc HTML
3. GME_135: gõ LINK QA → Insert Link https://example.org/qa → đọc style text-decoration; Ctrl+click
4. Tắt Email → Đóng không Lưu

**Mong đợi:** Ctrl+B/I/U tạo đậm/nghiêng/gạch chân; bôi đen + bấm lại nút → bỏ định dạng. Chèn link → chữ xanh + gạch chân; Ctrl+click mở đúng URL

**Thực tế:** GME_127: đậm/nghiêng/gạch tạo được; bấm lại nút trên toàn bộ → bỏ định dạng=false. GME_135: có <a href> + Ctrl+click mở https://example.org/qa; deco=none (không underline).

**Recheck 08/12/2026:** chứng nhân `HKG_GME_141` PASS. Case gốc `HKG_GME_127` **FAIL** — bỏ định dạng=false (giống 03/12). → **REOPEN**. `results/verify-rft-p3-20261208/VERIFY-9013.*`

**Case:** `HKG_GME_127+135` · Evidence: `projects/HKG/results/w6-gme-p2b-2026-12-03T13-56-23/evidence/HKG_GME_127/HKG_GME_127__buoc5-dinh-dang.png`

**Chạy lại:** `node --use-system-ca projects/HKG/run-wave6-gme-p2b.js HKG_GME_127,HKG_GME_135`

**ADO:** [#9013](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/9013)

---

### L-216 · [Email] Xóa trống tiêu đề sau chọn mẫu → không hiện lỗi bắt buộc (HKG_GME_116) — **Trung bình**

**Luật:** E-05 Application Bug · D-110…D-115 đo 03/12/2026 · `HKG_GME_116`

**Tái hiện:**
1. admin_A → Sửa phiên → Bật Gửi Email → Chọn mẫu email (MAU_A)
2. Xóa trống ô Tiêu đề email → click ra ngoài ô
3. Đọc .ant-form-item-explain-error / toast
4. Tắt Email → Đóng không Lưu

**Mong đợi:** Chọn mẫu → xóa trống Tiêu đề email → blur → lỗi «Vui lòng không bỏ trống trường tiêu đề» (CHGES_33/35)

**Thực tế:** Tiêu đề sau xóa «»; lỗi «không» (không thấy thông báo bắt buộc).

**Recheck 08/12/2026:** chứng nhân `HKG_GME_112` PASS. Case gốc **FAIL** — tiêu đề «»; lỗi «không» (giống 03/12). → **REOPEN**. `results/verify-rft-p3-20261208/VERIFY-9014.*`

**Case:** `HKG_GME_116` · Evidence: `projects/HKG/results/probe-d112-115-2026-12-03T13-16-40/evidence/HKG_GME_116/HKG_GME_116__tieu-de-trong.png`

**Chạy lại:** `node --use-system-ca projects/HKG/probe-d112-115.js HKG_GME_116`

**ADO:** [#9014](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/9014)

---

### L-217 · [Email] Popup xem trước mẫu: nút X không đóng (HKG_GME_123) — **Trung bình**

**Luật:** E-05 Application Bug · D-110…D-115 đo 03/12/2026 · `HKG_GME_123`

**Tái hiện:**
1. admin_A → Sửa phiên → Bật Gửi Email → Chọn mẫu Email
2. Bấm icon xem trước một mẫu
3. Lần lượt đóng bằng: nút Đóng, X, Esc, bấm ngoài (mỗi lần mở lại)
4. Ghi cách nào không đóng

**Mong đợi:** Mỗi cách Đóng, X, Esc, bấm ngoài đều đóng popup xem trước về danh sách mẫu (CHGES_42–43)

**Thực tế:** Cách đóng: nútĐóng→đóng; X→còn; Esc→đóng; ngoài→đóng.

**Recheck 08/12/2026:** chứng nhân `HKG_GME_112` PASS. Case gốc **FAIL** — X→còn (giống 03/12). → **REOPEN**. `results/verify-rft-p3-20261208/VERIFY-9015.*`

**Case:** `HKG_GME_123` · Evidence: `projects/HKG/results/probe-d112-115-2026-12-03T13-16-40/evidence/HKG_GME_123/HKG_GME_123__dong-preview.png`

**Chạy lại:** `node --use-system-ca projects/HKG/probe-d112-115.js HKG_GME_123`

**ADO:** [#9015](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/9015)

---

### L-218 · [Giấy mời] Tên ký tự đặc biệt hiện đúng rồi Lưu / mở lại mất dòng (HKG_GME_36) — **CAO**

**Luật:** E-05 Application Bug · D-110…D-115 đo 03/12/2026 · `HKG_GME_36`

**Tái hiện:**
1. admin_A → Sửa phiên Công bố → Tạo mới giấy mời từ biểu mẫu
2. Đặt tên kiểu «Giấy mời số 01/2026 — (Đợt 2) & ‘họp’» → Lưu trình soạn
3. Đọc dòng bảng (literal)
4. Lưu phiên → Đóng → mở lại Sửa → đọc còn dòng / tên không

**Mong đợi:** Tạo GM tên có dấu, số, ký tự đặc biệt → dòng hiện nguyên văn; Lưu phiên thành công; mở lại vẫn còn tên đúng

**Thực tế:** Bảng lần1 literal=true; Lưu toast«»; mở lại literal=false n=0; tệp«».

**Case:** `HKG_GME_36` · Evidence: `projects/HKG/results/probe-d110-111-2026-12-03T12-50-03/evidence/HKG_GME_36/HKG_GME_36__sau-doi-ten.png`

**Chạy lại:** `node --use-system-ca projects/HKG/probe-d110-111.js HKG_GME_36`

**ADO:** [#9016](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/9016)

---

### L-219 · [Giấy mời] Trình soạn sửa: Xuất Word / Xuất PDF không tải được (HKG_GME_41) — **Trung bình**

**Luật:** E-05 Application Bug · D-110…D-115 đo 03/12/2026 · `HKG_GME_41`

**Tái hiện:**
1. admin_A → Sửa phiên → tải GM.docx → Lưu → mở lại → icon Sửa dòng
2. Thử Undo/Redo, Image PNG, Table 2×2, Link
3. Bấm Xuất → kiểm download Word; Xuất PDF → kiểm download PDF
4. Hủy trình soạn (không lưu)

**Mong đợi:** Mở Sửa dòng .docx → thử nhanh Undo/Redo, Image, Table, Link, Xuất, Xuất PDF → mỗi công cụ cho kết quả như tạo mới

**Thực tế:** Undo=true Redo=true; Image=input; Table=dialog; Link=dialog; Xuất=false PDF=false

**Recheck 08/12/2026:** chứng nhân `HKG_GME_21` PASS (Xuất Word/PDF tạo mới). Case gốc **BLOCKED TOOL ×2** — không thấy nút Table/Bảng (GME_19 cũng TOOL) → chưa đo Xuất/PDF. → **INVALIDATED**. `results/verify-rft-p3-20261208/VERIFY-9017.*`

**Case:** `HKG_GME_41` · Evidence: `projects/HKG/results/probe-d110-111-2026-12-03T12-50-03/evidence/HKG_GME_41/HKG_GME_41__export.png`

**Chạy lại:** `node --use-system-ca projects/HKG/probe-d110-111.js HKG_GME_41`

**ADO:** [#9017](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/9017)

---

### L-220 · [Giấy mời] Màn chờ: «Tải giấy mời» không tải được tệp (HKG_GME_92) — **CAO**

**Luật:** E-05 Application Bug · D-110…D-115 đo 03/12/2026 · `HKG_GME_92`

**Tái hiện:**
1. admin_A: phiên Công bố có thanh_vien → Sửa → tải GM.docx → Lưu
2. Đăng nhập thanh_vien → mở màn chờ phiên (scheduler?meetingId=…)
3. Bấm «Tải giấy mời» → kiểm download event / tên tệp / mở Word

**Mong đợi:** Admin Lưu GM.docx → thanh_vien màn chờ → «Tải giấy mời» → download đúng tên + mở được nội dung

**Thực tế:** Lưu «Cập nhật phiên họp thành công»; tải từ màn chờ: «không tải được» (kỳ vọng tên QA-AUTOTEST GME_92 … GM.docx); mở được và có nội dung đúng = false. Không trùng L-59 (#8394): cùng lượt GME_94 PASS (chu_tri/thu_ky/ho_tro thấy Xem/Tải).

**Case:** `HKG_GME_92` · Evidence: `projects/HKG/results/w6-gme-p2-2026-12-03T13-35-54/evidence/HKG_GME_92/HKG_GME_92__buoc5-man-cho.png`

**Chạy lại:** `node --use-system-ca projects/HKG/run-wave6-gme-p2.js HKG_GME_92`

**ADO:** [#9018](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/9018)

**Recheck 2026-12-07 (Devon):** witness `HKG_GME_141` PASS · gốc `HKG_GME_92` FAIL 1/1 → **REOPEN**. Actual giống lần trước (không download event); UI đã hiện tên GM.docx + icon Xem/Tải. Evidence: `results/w6-gme-p2-2026-12-07T10-20-48` · báo cáo `results/verify-rft-p2-20261207/VERIFY-9018.md`.

---

### L-223 · [Đơn vị] Enter trên form Thêm mới đã nhập tên không Lưu — **Thấp**

**Luật:** E-05 Application Bug · checklist Enter · đo 07/12/2026 · `HKG_DV_32`

**Tái hiện:**
1. admin_A → Đơn vị → Thêm mới
2. Nhập tên `QA-AUTOTEST DV_32 <RUN_ID>`
3. Enter trên ô tên → đọc cây

**Mong đợi:** Enter tương đương Lưu — có node trên cây.

**Thực tế:** toast rỗng; nodes=0.

**Case:** `HKG_DV_32` · Evidence: `results/d105-dv-ntg-rest-2026-12-07T02-55-38/evidence/HKG_DV_32/HKG_DV_32__enter.png`

**ADO:** [#9065](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9065)

---

### L-224 · [Nhóm tổng hợp] Mở Tạo mới không focus ô Tên — gõ ngay không vào ô — **Thấp**

**Luật:** E-05 Application Bug · Jordan #1 checklist · đo 07/12/2026 · `HKG_NTG_32`

**Tái hiện:**
1. admin_A → Nhóm tổng hợp → Thêm mới
2. Gõ `QA` không click ô Tên
3. Đọc value ô Tên nhóm

**Mong đợi:** Focus sẵn ô Tên; ký tự vào ô ngay.

**Thực tế:** value ô Tên rỗng sau type.

**Case:** `HKG_NTG_32` · Evidence: `results/d105-dv-ntg-rest-2026-12-07T02-55-38/evidence/HKG_NTG_32/HKG_NTG_32__focus.png`

**ADO:** [#9066](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9066)

---

### L-226 · [Màn chờ / Ủy quyền] Hai tab đổi bản ghi không yêu cầu tải lại — **Trung bình**

**Luật:** E-05 Application Bug · D-96 / D-89 · đóng RECORDED → FAIL 07/12/2026 · `HKG_MC_93`, `HKG_UQ_77`

**Tái hiện:**
1. Mở cùng phiên Công bố trên 2 tab cùng user
2. **MC_93:** Tab 1 Báo vắng → Tab 2 (chưa reload) Xác nhận tham gia → đọc toast
3. **UQ_77:** Tab 1 Ủy quyền → Tab 2 Xác nhận → đọc toast / nút còn lại

**Mong đợi:** Thao tác trên bản ghi đã đổi ở tab khác phải báo / yêu cầu tải lại (D-96); không cho thao tác im lặng.

**Thực tế:** MC_93 toast tab 2 «không»; UQ_77 không toast reload, vẫn hiện nút ủy quyền/xác nhận.

**Case:** `HKG_MC_93`, `HKG_UQ_77` · Evidence: `results/wave3-mc-low-rerun-2026-12-03T13-08-35/evidence/HKG_MC_93/` · `results/wave3-uq-rerun-2026-12-03T13-09-17/evidence/HKG_UQ_77/`

**Liên quan:** #8480 (L-92 / VDP–TSP, state Done) — triệu chứng cùng họ, ticket riêng cho màn chờ/ủy quyền.

**ADO:** [#9068](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/9068)

**Recheck 21/12/2026 (verify-bug RFT Phuong):** `HKG_MC_93` toast tab 2 «không»; `HKG_UQ_77` tab 2 vẫn Xác nhận, không toast reload (**giống**). → **REOPEN**. Evidence: `results/wave3-mc-low-rerun-2026-12-21T06-17-04` · `results/wave3-uq-rerun-2026-12-21T06-17-43` · `results/verify-rft-phuong-20261221/VERIFY-9068.md`.

---

### L-227 · [Lịch] Year bấm ngày không chuyển Day — **Trung bình**

**Luật:** E-05 Application Bug · D-94 · đóng RECORDED → FAIL 07/12/2026 · `HKG_LH_17`

**Tái hiện:**
1. Mở Lịch cá nhân → chế độ Year
2. Bấm ô một ngày (vd. ngày mai)
3. Đọc chế độ view sau khi bấm

**Mong đợi:** Chuyển sang Day đúng ngày được bấm (D-94).

**Thực tế:** Bấm ô ngày mai → chế độ «(không đổi / không bấm được)» — không sang Day (đo 03/12/2026).

**Case:** `HKG_LH_17` · Evidence: `results/w7-lh2-2026-12-03T11-45-04/RESULT.json` · BATCH-REPORT

**ADO:** [#9069](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/9069)

---

### L-228 · [Hồ sơ giọng nói] Loại Người dùng: click field không mở dropdown — phải nhập tên mới hiện list — **Trung bình**

**Luật:** Manual QA 2026-12-17 · PRODUCT_BUG · không trùng #9290 (list sai loại)

**Tái hiện:** Đăng nhập HKG (staging) → Vào Transcription → Hồ sơ giọng nói (Speaker profiles) /admin/stt/speakers → Bấm Add / Tạo hồ sơ giọng nói → Chọn Loại hồ sơ = Người dùng (User) → Click vào field «Người dùng» (chưa gõ gì) → Quan sát dropdown → Gõ một tên/ký tự rồi quan sát lại dropdown

**Mong đợi:** Click vào field «Người dùng» mở dropdown danh sách (có thể search); không bắt buộc phải gõ trước mới hiện list

**Thực tế:** Click không mở dropdown; chỉ sau khi nhập ít nhất một tên/ký tự thì dropdown mới hiện

**Case:** `MANUAL-VOICE-USER-DROPDOWN` · **Chạy lại:** `manual`

**ADO:** https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9304

---

### L-229 · [Cài đặt STT] Không nhập gì vẫn Lưu thành công — báo đã lưu — **Trung bình**

**Luật:** Manual QA 2026-12-17 · PRODUCT_BUG · thiếu validation trước Lưu

**Tái hiện:** Đăng nhập HKG (staging) → Vào Cài đặt STT (STT settings) → Không nhập / để trống các trường bắt buộc (nếu có) hoặc để form trống → Click «Lưu cài đặt xử lý» → Quan sát thông báo kết quả

**Mong đợi:** Không cho Lưu khi thiếu dữ liệu bắt buộc — báo validation / lỗi, không báo thành công

**Thực tế:** Click Lưu khi không nhập gì vẫn báo đã lưu (thành công)

**Case:** `MANUAL-STT-SAVE-EMPTY` · **Chạy lại:** `manual`

**ADO:** https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9308

---

### L-230 · [Phiếu trong phiên] Sửa phiếu — chữ «Tự động đồng bộ từ Phiên họp» bị sát vào nhau — **Thấp**

**Luật:** Manual QA 2026-12-21 · PRODUCT_BUG · QA yêu cầu log luôn, không tái hiện · không trùng #5304 (icon tìm kiếm/sửa phiếu, Done)

**Tái hiện:** Đăng nhập HKG (staging) → Mở Cập nhật phiên họp của phiên đã có phiếu lấy ý kiến → Click sửa phiếu → Quan sát cụm Thành phần tham gia

**Mong đợi:** Chữ «Tự động đồng bộ từ Phiên họp» hiển thị tách rõ, đủ khoảng cách, đọc được; không bị sát hoặc dính vào nhau

**Thực tế:** Tại cụm Thành phần tham gia, chữ «Tự động đồng bộ từ Phiên họp» bị sát vào nhau

**Case:** `MANUAL-PLP-SYNC-LABEL-SPACING` · **Chạy lại:** `manual` (QA bỏ tái hiện lượt log)

**ADO:** [#9370](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9370)

---

### L-231 · [Phiếu biểu quyết] Chưa xác nhận tham gia vẫn hiện nút Chạy phiếu và toast «Rejected» — **Trung bình**

**Luật:** D-04 mục 3 · R-13 / Q-HKG-184 (ẩn nút khi chưa xác nhận tham gia)

**Tái hiện:** admin_A tạo phiên + phiếu gắn phiên, admin là điều hành và người tham gia → Công bố hoặc đã Bắt đầu phiên → không bấm Xác nhận tham gia → panel Quản trị tab Phiếu biểu quyết → bấm Chạy phiếu

**Mong đợi:** Chưa xác nhận tham gia thì không chạy được phiếu. Ẩn nút Chạy phiếu; nếu vẫn hiện thì thông báo rõ cần xác nhận tham gia, không chỉ «Rejected».

**Thực tế:** Panel vẫn hiện nút Chạy phiếu khi phiên Công bố và khi Đang diễn ra. Bấm thì toast «Rejected», PUT /api/survey/run trả 302, phiếu vẫn Hoạt động. Sau khi xác nhận tham gia thì chạy được (HTTP 200).

**Case:** `MANUAL-PLP-UNCONFIRMED-RUN` · **Chạy lại:** `node --use-system-ca projects/HKG/probe-survey-unconfirmed-similar.js`

**ADO:** #9375 — https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/9375

---

### L-232 · [Thông báo] Mở thông báo hiện chữ tiếng Anh khi đang chọn tiếng Việt — **Thấp**

**Luật:** Manual QA 2026-12-21 · PRODUCT_BUG · QA yêu cầu log luôn, không tái hiện · không trùng #8001 (empty phiếu «No records to display», Done) · không trùng #8385 (màn login lẫn Anh–Việt, Done) · không trùng #7997 (nhiều chỗ mở thông báo trên Trang chủ, Done)

**Tái hiện:** Đăng nhập HKG (staging) → chọn ngôn ngữ Tiếng Việt → mở thông báo → quan sát chữ trên panel / màn thông báo

**Mong đợi:** Khi đang chọn tiếng Việt, toàn bộ chữ trên thông báo hiển thị bằng tiếng Việt

**Thực tế:** Đang chọn tiếng Việt, mở thông báo thì chữ đang hiển thị tiếng Anh

**Case:** `MANUAL-TB-I18N-EN-WHEN-VI` · **Chạy lại:** `manual` (QA bỏ tái hiện lượt log)

**Giới hạn:** QA mô tả trực tiếp; thiếu ảnh và chuỗi chữ tiếng Anh chính xác.

**ADO:** [#9377](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9377)

---

### L-233 · [Tài liệu phiên họp] Xem trước PDF bằng icon mắt báo «Không mở được tài liệu này.» — **Cao**

**Luật:** Manual QA 2026-12-21 · PRODUCT_BUG · Phase 1.5 gom màn cùng viewer · QA xác nhận Bug + Tạo Bug mới · không dùng lại #8803 dù cùng câu lỗi · tạo không gắn Iteration (resolver HKG trả nhầm E-Learning Sprint 1)

**Tái hiện:** admin_A → `/admin/meetings/new` → tab Tài liệu → Thêm tài liệu PDF hợp lệ → click icon mắt «Xem tài liệu» → quan sát viewer

**Mong đợi:** Viewer tải và hiện nội dung PDF. Nếu không xem trước được thì thông báo rõ và cho tải về.

**Thực tế:** Viewer mở, tiêu đề đúng tên file, giữa trang báo «Không mở được tài liệu này.» API `document-viewer/access` và `/bytes` HTTP 200, bytes đúng kích thước file. Lỗi không luôn lần nào cũng hiện: form tạo phiên có lúc lần click đầu đã xem được, có lúc lần đầu lỗi rồi click lại thì hiện nội dung. Cùng viewer trên sửa phiên, thư viện cá nhân, thư viện dùng chung cũng báo cùng câu.

**Các màn hình bị ảnh hưởng:**
- Tạo phiên `/admin/meetings/new` tab Tài liệu — FAIL (tái hiện, không ổn định)
- Sửa phiên `/admin/meetings/{id}/config` tab Tài liệu — FAIL (lần 1 và lần 2)
- Thư viện cá nhân `/admin/document-library` — FAIL (#8803 / L-166 vẫn còn)
- Thư viện dùng chung — FAIL cùng câu

**Case:** `MANUAL-PDF-PREVIEW-EYE` · **Chạy lại:** `node --use-system-ca projects/HKG/probe-pdf-preview-isolate.js` · `probe-pdf-preview-phase15.js`

**Evidence:** `results/probe-pdf-preview-isolate-2026-12-21T07-05-31/` · `results/probe-pdf-preview-phase15-2026-12-21T07-08-51/` · bundle `app-CZGmFnbk.js`

**Giới hạn:** Chưa đo được xem trước sau khi chọn PDF từ picker thư viện (picker hiện 0 tài liệu) và tab tài liệu nội dung. DOCX trên form tạo phiên xem trước được. Lưu nháp rồi mở lại: file không còn trên tab Tài liệu (0 tài liệu) — khác lỗi viewer này.

**ADO:** [#9378](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/9378) · Issue · Area `eCabinet\Features\MeetingsManagement` · **chưa gắn Iteration** (QA chọn sprint trên ADO). Related ngữ cảnh #8803.

---

### L-234 · [Quản lý người dùng] Import Excel chọn «Lưu và ghi đè» không cập nhật thông tin user đã tồn tại — **Cao**

**Luật:** Observed 2026-12-22 · PRODUCT_BUG · QA yêu cầu log 2 case fail đợt Import/Export Người dùng

**Tái hiện:** admin_A → `/admin/identity/users` → có sẵn user `qa_autotest_ie_08` (SĐT `0901234508`) → «Nhập» → «Nhập» → upload file `.xlsx` trùng username với SĐT mới `0909999999` → «Kiểm tra» (nhận diện Đã tồn tại (1)) → bấm «Lưu và ghi đè» → kiểm tra lại qua API

**Mong đợi:** Chọn «Lưu và ghi đè» phải cập nhật thông tin mới (Họ và tên, SĐT `0909999999`) cho user đã tồn tại theo đúng hướng dẫn file mẫu và modal Import.

**Thực tế:** Thông tin user `qa_autotest_ie_08` không được cập nhật (`phoneNumber` vẫn giữ `0901234508`).

**Case:** `HKG_IE_11` · **Chạy lại:** `node --use-system-ca projects/HKG/run-import-export-users.cjs`

**Evidence:** `results/import-export-20261222/evidence/HKG_IE_11-preview.png` · `results/import-export-20261222/RESULT.json`

**ADO:** [#9414](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/9414) · Area `eCabinet\Features\MeetingsManagement`

---

### L-235 · [Quản lý người dùng] Import Excel không validate định dạng Email ở bước Kiểm tra — **Trung bình**

**Luật:** Observed 2026-12-22 · PRODUCT_BUG · QA yêu cầu log 2 case fail đợt Import/Export Người dùng

**Tái hiện:** admin_A → `/admin/identity/users` → «Nhập» → «Nhập» → upload file `.xlsx` có 1 dòng user mới với `Email * = not-an-email` → bấm «Kiểm tra»

**Mong đợi:** Bước Kiểm tra phải phát hiện email sai định dạng, hiển thị `Lỗi (1) · Hợp lệ (0)` kèm lý do lỗi.

**Thực tế:** Bước Kiểm tra chấm `Tất cả (1) · Lỗi (0) · Hợp lệ (1)`, không báo lỗi định dạng email.

**Case:** `HKG_IE_17` · **Chạy lại:** `node --use-system-ca projects/HKG/run-import-export-users.cjs`

**Evidence:** `results/import-export-20261222/evidence/HKG_IE_17-bad-email.png` · `results/import-export-20261222/RESULT.json`

**ADO:** [#9415](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/9415) · Area `eCabinet\Features\MeetingsManagement`

---

### L-236 · [Ghi chú] Người dùng xem được ghi chú của người khác trong phiên họp — **chỉnh trên ADO**

**Luật:** Manual QA 2026-12-28 (mục 1) · PRODUCT_BUG · QA yêu cầu log, không tái hiện · README «Ghi chú cá nhân — chỉ mình thấy» · HKG_GCN_70 · phần tên người ghi hiện «—» trùng L-173 #8869 nên không log lại

**Tái hiện:** user_A và user_B cùng tham gia một phiên họp đang diễn ra. → user_A mở mục Ghi chú và tạo một ghi chú. → user_B mở mục Ghi chú trong cùng phiên họp.

**Mong đợi:** Ghi chú là ghi chú cá nhân. Mỗi người chỉ thấy ghi chú do chính mình tạo.

**Thực tế:** user_B nhìn thấy ghi chú do user_A tạo.

**Case:** `MANUAL-GCN-XEM-GHI-CHU-NGUOI-KHAC` · liên quan `HKG_GCN_70` · **Chạy lại:** `manual`

**Giới hạn:** QA mô tả trực tiếp; thiếu ảnh.

**ADO:** [#9448](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9448)

---

### L-237 · [Phiếu biểu quyết] Sửa phiếu đang biểu quyết bị chặn bởi lỗi «Vui điền đầy đủ…» — **chỉnh trên ADO**

**Luật:** Manual QA 2026-12-28 (mục 2) · PRODUCT_BUG · QA yêu cầu log, không tái hiện · R-34 (sửa phiếu Đang biểu quyết: phần giao diện cho phép sửa)

**Tái hiện:** Mở một phiếu biểu quyết đang ở trạng thái Đang biểu quyết. → Chọn sửa phiếu, chỉnh phần thông tin được phép sửa. → Bấm Lưu.

**Mong đợi:** Người có quyền lưu được thay đổi trên các trường được phép sửa của phiếu Đang biểu quyết. Nếu có trường bắt buộc còn thiếu thì hệ thống chỉ rõ trường đó.

**Thực tế:** Hệ thống báo lỗi «Vui điền đầy đủ…» và chặn việc sửa phiếu.

**Case:** `MANUAL-PLP-SUA-PHIEU-DANG-BIEU-QUYET` · **Chạy lại:** `manual`

**Giới hạn:** QA mô tả trực tiếp; thiếu ảnh và chuỗi thông báo lỗi đầy đủ.

**ADO:** [#9449](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9449)

---

### L-238 · [Điểm danh] Kết thúc điểm danh báo thất bại nhưng vẫn kết thúc, phiên sau không kết thúc được điểm danh — **chỉnh trên ADO**

**Luật:** Manual QA 2026-12-28 (mục 3) · PRODUCT_BUG · QA yêu cầu log, không tái hiện · Khác #9007 (điểm danh hộ sau khi kết thúc, Done) và #8539 (HTTP 403, Done)

**Tái hiện:** Chủ trì vào một phiên họp đang diễn ra. → Bấm Kết thúc điểm danh và quan sát thông báo cùng trạng thái điểm danh. → Sang phiên họp tiếp theo đang diễn ra và bấm Kết thúc điểm danh.

**Mong đợi:** Kết thúc điểm danh thành công thì hệ thống báo thành công và cập nhật đúng trạng thái. Nếu báo thất bại thì trạng thái điểm danh giữ nguyên. Ở các phiên họp tiếp theo vẫn kết thúc điểm danh bình thường.

**Thực tế:** Ở phiên đầu, hệ thống báo kết thúc điểm danh thất bại nhưng điểm danh vẫn được kết thúc. Sang phiên họp tiếp theo thì không kết thúc được điểm danh.

**Case:** `MANUAL-DD-KET-THUC-DIEM-DANH` · **Chạy lại:** `manual`

**Giới hạn:** QA mô tả trực tiếp; thiếu ảnh và nội dung thông báo thất bại.

**ADO:** [#9450](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9450)

---

### L-239 · [Phiếu biểu quyết] Chi tiết biểu quyết ghi 2/3 nhưng cả 3 người đều hiện «Đã biểu quyết» — **chỉnh trên ADO**

**Luật:** Manual QA 2026-12-28 (mục 4) · PRODUCT_BUG · QA yêu cầu log, không tái hiện · Khác #8378 (số liệu phương án, Done)

**Tái hiện:** Có một phiếu biểu quyết với 3 người tham gia biểu quyết. → Mở chi tiết biểu quyết của phiếu. → Đối chiếu số người đã biểu quyết với trạng thái của từng người.

**Mong đợi:** Số tổng và trạng thái từng người khớp nhau. Chỉ người đã gửi phiếu mới hiện «Đã biểu quyết», người chưa gửi hiện trạng thái chưa biểu quyết.

**Thực tế:** Số tổng ghi 2/3 nhưng danh sách chi tiết hiển thị cả 3 người đều ở trạng thái «Đã biểu quyết».

**Case:** `MANUAL-PLP-LECH-SO-BIEU-QUYET` · **Chạy lại:** `manual`

**Giới hạn:** QA mô tả trực tiếp; thiếu ảnh.

**ADO:** [#9451](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9451)

---

### L-240 · [Quản trị phiên] Bắt đầu được phiên họp từ màn quản trị khi không phải Chủ trì hoặc Thư ký — **chỉnh trên ADO**

**Luật:** Manual QA 2026-12-28 (mục 5) · PRODUCT_BUG · QA yêu cầu log, không tái hiện · D-125 · lệch kỳ vọng cũ của HKG_VDP_37

**Tái hiện:** Có một phiên họp đã Công bố, đã phân Chủ trì và Thư ký. → Đăng nhập bằng tài khoản không được phân làm Chủ trì hoặc Thư ký của phiên đó. → Mở màn quản trị của phiên và bấm Bắt đầu phiên họp.

**Mong đợi:** Chỉ người được phân làm Chủ trì hoặc Thư ký của phiên mới được bắt đầu phiên họp. Người tham dự và các tài khoản khác không bắt đầu được, kể cả từ màn quản trị.

**Thực tế:** Từ màn quản trị, người dùng bắt đầu được phiên họp dù không được phân làm Chủ trì hoặc Thư ký của phiên.

**Case:** `MANUAL-VDP-BAT-DAU-TU-QUAN-TRI` · liên quan `HKG_VDP_37` · **Chạy lại:** `manual`

**Giới hạn:** QA mô tả trực tiếp; thiếu ảnh.

**ADO:** [#9452](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9452)

---

### L-241 · [Email mời họp] Người được mời không nhận được email mời họp — **chỉnh trên ADO**

**Luật:** Manual QA 2026-12-28 (mục 6) · PRODUCT_BUG · QA yêu cầu log, không tái hiện · Liên quan HKG_GME_109 (phần thực nhận trước đây BLOCKED theo D-44)

**Tái hiện:** Tạo phiên họp, thêm người tham dự có địa chỉ email hợp lệ. → Bật gửi email mời họp và điền đủ tiêu đề, nội dung email. → Lưu và công bố phiên họp. → Kiểm tra hộp thư của người được mời.

**Mong đợi:** Người được mời nhận được email mời họp với đúng tiêu đề và nội dung đã cấu hình.

**Thực tế:** Người được mời không nhận được email mời họp.

**Case:** `MANUAL-GME-KHONG-NHAN-MAIL-MOI` · liên quan `HKG_GME_109` · **Chạy lại:** `manual`

**Giới hạn:** QA mô tả trực tiếp; thiếu ảnh, thời điểm gửi và hộp thư đã kiểm tra.

**ADO:** [#9453](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9453)

---

### L-242 · [Diễn biến] Gắn thẻ người tham dự thì tên người gửi hiện thành người được gắn thẻ — **chỉnh trên ADO**

**Luật:** Manual QA 2026-12-28 (mục 7) · PRODUCT_BUG · QA yêu cầu log, không tái hiện · D-123 mục 1

**Tái hiện:** Chủ trì vào phiên họp đang diễn ra và mở panel Diễn biến. → Trong ô nhập diễn biến, gõ @ để gắn thẻ một người tham dự (user_B) và nhập nội dung. → Bấm Gửi diễn biến và quan sát tên người gửi trên dòng vừa tạo.

**Mong đợi:** Tên người gửi là người đã thực sự gửi diễn biến (Chủ trì). Tên người được gắn thẻ hiển thị ở phía dưới trong khung chat và được ghi rõ để không nhầm với tên người gửi.

**Thực tế:** Tên người gửi trên dòng diễn biến hiển thị là user_B, tức người được gắn thẻ.

**Case:** `MANUAL-DBP-TAG-SAI-NGUOI-GUI` · liên quan `HKG_DBP_08, HKG_DBP_09` · **Chạy lại:** `manual`

**Evidence:** `projects/HKG/results/d123-remeasure-2026-12-24T09-32-31/evidence/tag-sau-gui.png`

**ADO:** [#9454](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9454)

---

### L-243 · [Điều hành phiên] Thiếu cảnh báo khi nội dung phiên họp hết giờ — **chỉnh trên ADO**

**Luật:** Manual QA 2026-12-28 (mục 8) · PRODUCT_BUG · QA yêu cầu log, không tái hiện · D-123 mục 2 · D-124 · khác L-101 #8495 (kỳ vọng cũ nội dung tự kết thúc đã bỏ)

**Tái hiện:** Tạo phiên họp có nội dung với giờ kết thúc sớm hơn giờ kết thúc của phiên. → Bắt đầu phiên họp và bắt đầu nội dung đó. → Chờ tới giờ kết thúc của nội dung và quan sát màn hình.

**Mong đợi:** Khi nội dung hết giờ, hệ thống hiện cảnh báo cho nội dung đó. Nội dung không bắt buộc tự kết thúc vì có thể kéo dài hơn dự kiến.

**Thực tế:** Khi nội dung hết giờ, hệ thống không hiện cảnh báo nào cho nội dung. Chỉ thấy cảnh báo khi cả phiên họp gần hết giờ.

**Case:** `MANUAL-DHP-THIEU-CANH-BAO-NOI-DUNG` · liên quan `HKG_DHP_28` · **Chạy lại:** `manual`

**Giới hạn:** QA mô tả trực tiếp; thiếu ảnh.

**ADO:** [#9455](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9455)

---

### L-244 · [Tài liệu phiên] Chủ trì và Thư ký xem được tài liệu riêng dù không được cấp quyền xem — **chỉnh trên ADO**

**Luật:** Manual QA 2026-12-28 (mục 9) · PRODUCT_BUG · QA yêu cầu log, không tái hiện · D-124 · thay hướng cũ của #8958 / HKG_TLT_132

**Tái hiện:** Trong phiên họp, tạo một nhóm tài liệu riêng. → Tắt «Đồng bộ từ phiên họp» và chỉ chọn user_B ở «Đối tượng được truy cập». → Thêm tài liệu vào nhóm đó, lưu và công bố phiên họp. → Lần lượt đăng nhập bằng Thư ký và Chủ trì của phiên, mở Tài liệu phiên họp.

**Mong đợi:** Chỉ người được cấp quyền xem mới thấy tài liệu riêng. Chủ trì và Thư ký không có ngoại lệ nếu không được cấp quyền xem.

**Thực tế:** Thư ký và Chủ trì vẫn nhìn thấy tài liệu riêng dù không nằm trong danh sách được cấp quyền xem.

**Case:** `MANUAL-TLT-TAI-LIEU-RIENG` · liên quan `HKG_TLT_42, HKG_TLT_117, HKG_QTP_66` · **Chạy lại:** `manual`

**Evidence:** `projects/HKG/results/d123-docs-nhom3-2026-12-24T10-10-02/`

**ADO:** [#9456](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9456)

---

### L-245 · [Hướng dẫn sử dụng] Còn mục hướng dẫn Đăng nhập dù phải đăng nhập mới xem được — **chỉnh trên ADO**

**Luật:** Manual QA 2026-12-28 (mục 10) · PRODUCT_BUG · QA yêu cầu log, không tái hiện · D-123 mục 3

**Tái hiện:** Đăng nhập vào hệ thống. → Mở mục Hướng dẫn sử dụng trên menu. → Quan sát danh sách hướng dẫn.

**Mong đợi:** Bỏ mục hướng dẫn «Đăng nhập» khỏi Hướng dẫn sử dụng, vì người dùng phải đăng nhập mới xem được trang này.

**Thực tế:** Danh sách Hướng dẫn sử dụng vẫn có mục «Đăng nhập».

**Case:** `MANUAL-HDSD-BO-MUC-DANG-NHAP` · **Chạy lại:** `manual`

**Evidence:** `projects/HKG/results/d123-chot-2026-12-24T09-17-10/evidence/hdsd-sau-dang-nhap.png`

**ADO:** [#9457](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9457)

---

### L-246 · [Quản lý phiên họp] Mục Người hỗ trợ thiếu ảnh đại diện — **chỉnh trên ADO**

**Luật:** Manual QA 2026-12-28 (mục 11) · PRODUCT_BUG · QA yêu cầu log, không tái hiện

**Tái hiện:** Mở form phiên họp có chọn Người hỗ trợ. → Quan sát mục Người hỗ trợ.

**Mong đợi:** Mục Người hỗ trợ hiển thị ảnh đại diện của người được chọn, đồng nhất với các mục thành phần khác.

**Thực tế:** Mục Người hỗ trợ không hiển thị ảnh đại diện của người được chọn.

**Case:** `MANUAL-TSP-AVATAR-NGUOI-HO-TRO` · **Chạy lại:** `manual`

**Giới hạn:** QA mô tả trực tiếp; thiếu ảnh.

**ADO:** [#9458](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9458)

---

### L-247 · [Quản lý phiên họp] Chưa tìm được thành phần tham dự theo email — **chỉnh trên ADO**

**Luật:** Manual QA 2026-12-28 (mục 12) · PRODUCT_BUG · QA yêu cầu log, không tái hiện · D-125

**Tái hiện:** Có một tài khoản chưa nhập tên, khi hiển thị chỉ có email. → Mở form phiên họp, vào phần thêm thành phần tham dự. → Nhập email của tài khoản đó vào ô tìm kiếm.

**Mong đợi:** Cho phép tìm thành phần tham dự theo email, để tìm được cả những tài khoản chưa có tên.

**Thực tế:** Tài khoản chưa có tên chỉ hiển thị bằng email, nhưng ô tìm thành phần tham dự chưa hỗ trợ tìm theo email.

**Case:** `MANUAL-TSP-TIM-THANH-PHAN-THEO-EMAIL` · **Chạy lại:** `manual`

**Giới hạn:** QA mô tả trực tiếp; thiếu ảnh.

**ADO:** [#9459](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9459)

---

### L-248 · [Phiên họp] Người bị loại khỏi nhóm được mời mở URL phiên thì thông báo hiện liên tục — **chỉnh trên ADO**

**Luật:** Manual QA 2026-12-28 (mục 13) · PRODUCT_BUG · QA yêu cầu log, không tái hiện · Khác #8834 (gỡ thành viên khỏi nhóm sau khi mời) và #8944

**Tái hiện:** Có nhóm QA gồm hai thành viên user_A và user_B. → Tạo phiên họp và mời nhóm QA, nhưng loại user_A khỏi danh sách được mời. → Lưu và công bố phiên họp. → Đăng nhập bằng user_A và mở URL của phiên họp đó.

**Mong đợi:** user_A không được mời nên không vào được phiên. Hệ thống chỉ thông báo một lần, rõ ràng, rằng người dùng không có quyền truy cập phiên.

**Thực tế:** Khi user_A mở URL phiên họp, hệ thống hiện thông báo liên tục.

**Case:** `MANUAL-MOI-LOAI-KHOI-NHOM-MO-URL` · **Chạy lại:** `manual`

**Giới hạn:** QA mô tả trực tiếp; thiếu ảnh và nội dung thông báo.

**ADO:** [#9460](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9460)

---

### L-249 · [Quản lý phiên họp] Đơn vị được mời vào phiên hiển thị không có thành viên — **chỉnh trên ADO**

**Luật:** Manual QA 2026-12-28 (mục 14) · PRODUCT_BUG · QA yêu cầu log, không tái hiện · Khác #8832 (danh sách cử hiện người ngoài đơn vị)

**Tái hiện:** Có một đơn vị gồm hai thành viên user_A và user_B. → Tạo phiên họp và mời đơn vị đó vào thành phần tham dự. → Mở đơn vị vừa mời để xem danh sách thành viên.

**Mong đợi:** Khi mở đơn vị được mời, hệ thống hiển thị đúng các thành viên của đơn vị (user_A và user_B).

**Thực tế:** Đơn vị vừa mời hiển thị không có thành viên nào.

**Case:** `MANUAL-MOI-DON-VI-KHONG-CO-THANH-VIEN` · **Chạy lại:** `manual`

**Giới hạn:** QA mô tả trực tiếp; thiếu ảnh.

**ADO:** [#9461](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9461)

---

### L-250 · [Thông báo] Giao diện thông báo bị ảnh đại diện người dùng đè lên — **chỉnh trên ADO**

**Luật:** Manual QA 2026-12-28 (mục 15) · PRODUCT_BUG · QA yêu cầu log, không tái hiện

**Tái hiện:** Đăng nhập vào hệ thống. → Mở thông báo và quan sát giao diện.

**Mong đợi:** Giao diện thông báo hiển thị đầy đủ, không bị ảnh đại diện người dùng che hoặc đè lên.

**Thực tế:** Ảnh đại diện người dùng đè lên giao diện thông báo.

**Case:** `MANUAL-TB-AVATAR-DE` · **Chạy lại:** `manual`

**Giới hạn:** QA mô tả trực tiếp; thiếu ảnh và vị trí màn hình cụ thể.

**ADO:** [#9462](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9462)

---
