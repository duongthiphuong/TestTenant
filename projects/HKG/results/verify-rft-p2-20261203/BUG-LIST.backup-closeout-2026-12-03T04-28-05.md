> Đối soát hồ sơ D-72 ngày 20/10/2026: liên kết testcase, trạng thái QA và Excel tại [sổ hiện tại](../results/closeout-current-20261020/REPORT.md). Lượt này không tạo ticket, không recheck dev fix và không tự đóng/xóa defect. Các mã REMOTE-7f4849b giữ để phân biệt hồ sơ từ remote.

# Lỗi còn tồn tại — HKG (Họp không giấy)

Môi trường: `https://hopkhonggiay.ddns.net` (stag)
Kiểm lần cuối: **2026-12-03** (recheck #8817/#8824/#8828 Done → xoá L-148/149/153 khỏi sổ + Excel Passed)
> ADO là nơi dev nhận việc. Trạng thái hai bên lệch nhau thì file này đúng.
> Mỗi mục kèm link ngược dạng `/_sprints/taskboard/…?workitem=<id>` khi đã gắn Iteration.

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

### L-43 · [Phiên họp - Tạo mới] Hiện lỗi Tiêu đề không được để trống ngay khi mở form

**Catalog 23/10/2026:** HKG_TSP_164 (ID cũ HKG_TSP_EARLY_TITLE). Ánh xạ: results/catalog-disposition-20261023/ID-MAPPING.json; không có lượt recheck mới.

**Phân loại:** Application Bug · QA xác nhận log toàn bộ ba phát hiện ngày 19/10/2026.

**Tái hiện:** Đăng nhập admin_A → Phiên họp → Thêm mới → không nhập và không bấm Lưu → quan sát dưới ô Tiêu đề.

**Mong đợi:** Vừa mở Thêm mới, chưa nhập/chưa Lưu thì không hiển thị lỗi bắt buộc Tiêu đề.

**Thực tế:** Tiêu đề rỗng; ngay khi mở form đã hiện Tiêu đề không được để trống.

**Phép đo:** https://hopkhonggiay.ddns.net · stag · 2026-10-19T05:43:16.849Z · alias admin_A · commit kho test 96341f8 · bundle app-DGInWKRp.js; phiên bản backend không đọc được.

**Truy vết:** NEW_TITLE_EARLY_VALIDATION · HKG_TSP_01, HKG_TSP_10 · projects/HKG/results/check-new-meeting-title-1792388596849/RESULT.json · projects/HKG/results/check-new-meeting-title-1792388596849/tao-moi-vua-mo.png

**Giới hạn:** Không suy ra thời điểm validation sau blur/Lưu hoặc trường khác; lỗi chỉ là hiển thị sớm khi vừa mở. Chưa có video/Playwright trace; dùng ảnh, DOM và HTTP phù hợp. Dữ liệu test đã xóa và đọc lại 0.

**ADO:** [#8367](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8367) · Iteration eCabinet\Features\Sprint 34-2026 form 17-8 to 21-8 · đã đính kèm ảnh. · Ticket gốc QA Phuong [#8005](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8005) (cùng triệu chứng; đồng bộ sổ 29/10/2026, không tạo mục L mới).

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

### L-59 · [Giấy mời] Người tham gia không thấy giấy mời đã lưu trên màn chờ

**Hồ sơ:** QA50-33 · QA xác nhận log mục #33 ngày 19/10/2026.

**Case:** HKG_GME_90, HKG_GME_93

**Tái hiện:** Admin lưu giấy mời DOCX vào phiên Công bố có thanh_vien; đăng nhập thanh_vien, mở màn chờ; kiểm giấy mời lần đầu, mở lại và F5.

**Mong đợi:** Người tham gia thấy giấy mời đã lưu, xem/tải được và vẫn thấy sau mở lại hoặc F5.

**Thực tế:** HKG_GME_90: Lưu «Cập nhật phiên họp thành công»; mục A = false; mục B = false; số «Xem giấy mời» = 0; «Tải giấy mời» = 0.
HKG_GME_93: Lần 1 có = false; lần 2 (từ Trang chủ) có = false; sau F5 có = false. (KS 08/10 ghi lần 2 rỗng — FAIL tiềm năng.)

**Dấu vân tay:** https://hopkhonggiay.ddns.net · stag · HKG_GME_90: {"url":"https://hopkhonggiay.ddns.net","runId":"202610131456","commit":"c933c09","started":"2026-10-13T07:56:29.089Z","accounts":["admin_A","thanh_vien"],"bundle":"app-DGInWKRp.js","selftest":"ĐẠT — alias, phiên mẫu, nút Sửa, fixture","hygiene":"SẠCH"}
HKG_GME_93: {"url":"https://hopkhonggiay.ddns.net","runId":"202610131456","commit":"c933c09","started":"2026-10-13T07:56:29.089Z","accounts":["admin_A","thanh_vien"],"bundle":"app-DGInWKRp.js","selftest":"ĐẠT — alias, phiên mẫu, nút Sửa, fixture","hygiene":"SẠCH"}

**Bằng chứng:** results/w6-gme-p1-2026-10-13T07-56-29/results.json; results/w6-gme-p1-2026-10-13T07-56-29/results.json · results\w6-gme-p1-2026-10-13T07-56-29\evidence\HKG_GME_90\HKG_GME_90__man-cho.png · results\w6-gme-p1-2026-10-13T07-56-29\evidence\HKG_GME_93\HKG_GME_93__lan-1.png · results\w6-gme-p1-2026-10-13T07-56-29\evidence\HKG_GME_93\HKG_GME_93__lan-2.png

**Giới hạn:** Bằng chứng lịch sử 12–15/10/2026; chưa chạy lại trên bản hiện tại. Chưa có video/trace đầy đủ. Giữ ảnh gốc cục bộ, không upload tự động vì có thể có dữ liệu nền. Commit trong nguồn là commit kho test, không tự coi là phiên bản sản phẩm. 

**ADO:** [#8394](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/eCabinet?workitem=8394) · đã GET đọc lại; iteration eCabinet, QA chỉnh sprint/assign/mức độ trên app.

### REMOTE-7f4849b-L-10 · [Thư viện tài liệu] Bấm nút «Tạo» 2 lần nhanh tạo 2 thư mục trùng tên

**Luật:** E-05 Application Bug · QA ghi nhận ngày 19/10/2026

**Tái hiện:**
1. Đăng nhập `admin_A` trên `https://hopkhonggiay.ddns.net/admin/document-library`.
2. Vào «Thư viện cá nhân» ➔ «Tài liệu của tôi».
3. Bấm «Thư mục mới» ➔ nhập tên thư mục.
4. Bấm liên tiếp nhanh 2 lần nút **Tạo** (double click).
5. Quan sát lưới và request mạng gửi đi.

**Mong đợi:** Nút Tạo bị disable ngay sau click đầu tiên; hệ thống chặn click đúp, chỉ tạo 1 thư mục duy nhất.

**Thực tế:** Hệ thống gửi liên tiếp nhiều request POST tạo thư mục, sinh ra **2 thư mục trùng tên** trong cùng một thư mục cha.

**Phép đo:** `https://hopkhonggiay.ddns.net` · commit `cf338ca` · 2026-10-19T06:00:00.995Z · RUN_ID `202610191300`.
**Case:** `HKG_TVT_36` · **Ảnh:** `projects/HKG/results/w6-tvt-p2-2026-10-19T06-00-00/evidence/HKG_TVT_36/HKG_TVT_36__buoc2-sau-dbl-click.png`.

---

### REMOTE-7f4849b-L-11 · [Thư viện tài liệu] Tải tệp lên thư mục cấp 2 bị hiển thị sai ở cả thư mục cha

**Luật:** E-05 Application Bug · QA ghi nhận ngày 19/10/2026

**Tái hiện:**
1. Tạo thư mục cấp 1 (`TM-A`), trong `TM-A` tạo tiếp thư mục cấp 2 (`TM-B`).
2. Mở vào trong `TM-B`, bấm «Tải lên» một tệp PDF.
3. Quay lại thư mục cha `TM-A` kiểm tra.

**Mong đợi:** Tệp PDF chỉ nằm trong thư mục con `TM-B`. Thư mục cha `TM-A` chỉ chứa thư mục `TM-B`, không chứa tệp vừa tải.

**Thực tế:** Tệp PDF xuất hiện ở cả thư mục cấp 2 (`TM-B`) và hiển thị lộn xộn ở cả thư mục cha cấp 1 (`TM-A`).

**Phép đo:** `https://hopkhonggiay.ddns.net` · commit `cf338ca` · 2026-10-19T06:00:00.995Z · RUN_ID `202610191300`.
**Case:** `HKG_TVT_41` · **Ảnh:** `projects/HKG/results/w6-tvt-p2-2026-10-19T06-00-00/evidence/HKG_TVT_41/HKG_TVT_41__buoc4-TM-A.png`.

**ADO:** [#8458](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8458) · Priority 3 · iteration eCabinet\Features\Sprint 34-2026 form 17-8 to 21-8 · QA yêu cầu log 23/10/2026. Sổ gốc L-80.

---

### REMOTE-7f4849b-L-12 · [Thư viện tài liệu] Thao tác «Hủy duyệt» tài liệu trong Thư viện dùng chung không hiển thị đúng trạng thái

**Luật:** E-05 Application Bug · QA ghi nhận ngày 19/10/2026

**Tái hiện:**
1. Chọn một tài liệu đã được duyệt trong «Thư viện dùng chung».
2. Bấm nút **«Hủy duyệt»** trên thanh công cụ.
3. Quan sát thông báo popup và sự thay đổi trạng thái của tệp trên lưới dùng chung.

**Mong đợi:** Có popup/thông báo kết quả hủy duyệt thành công; tệp chuyển trạng thái rõ ràng hoặc được thu hồi về Thư viện cá nhân theo đúng nghiệp vụ.

**Thực tế:** Thao tác Hủy duyệt không có thông báo toast/popup phản hồi rõ ràng; hệ thống xóa mất tệp ở phía hiển thị dùng chung nhưng trạng thái kiểm soát luồng duyệt chưa được cập nhật tường minh.

**Phép đo:** `https://hopkhonggiay.ddns.net` · commit `cf338ca` · 2026-10-19T06:19:37.119Z · RUN_ID `202610191319`.
**Case:** `HKG_TVT_86` · **Ảnh:** `projects/HKG/results/w6-tvt-p2-2026-10-19T06-19-37/evidence/HKG_TVT_86/HKG_TVT_86__buoc3-sau-huy-duyet.png`.

**ADO:** [#8459](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8459) · Priority 3 · iteration eCabinet\Features\Sprint 34-2026 form 17-8 to 21-8 · QA yêu cầu log 23/10/2026. Sổ gốc L-81.

---

### REMOTE-7f4849b-L-13 · [Danh sách phiên họp] Request OData API trả về mã lỗi HTTP 400 khi thao tác lưới

**Luật:** E-05 Application Bug · QA ghi nhận ngày 19/10/2026

**Tái hiện:**
1. Đăng nhập quyền quản trị mở màn hình Danh sách phiên họp `/admin/meetings`.
2. Bấm thao tác chuyển trang / lọc lưới dữ liệu phiên họp.
3. Bắt request mạng gửi về `odata/Meetings`.

**Mong đợi:** API trả về HTTP 200 kèm danh sách dữ liệu phiên họp hợp lệ.

**Thực tế:** Endpoint `odata/Meetings` trả về liên tiếp 5 mã lỗi **HTTP 400 (Bad Request)**, khiến lưới hiển thị 0 dòng.

**Phép đo:** `https://hopkhonggiay.ddns.net/admin/meetings` · commit `cf338ca` · 2026-10-19T06:38:36.920Z.
**Case:** `HKG_DSP_37` · **Bằng chứng:** `projects/HKG/results/w2-dsp-rest-2026-10-19T06-38-36/evidence/HKG_DSP_37/HKG_DSP_37__ket-qua.png`.

---

### REMOTE-7f4849b-L-15 · [Trang chủ / Quản lý tài khoản] Truy cập trang thông tin tài khoản /Account/Manage trả về lỗi HTTP 500

**Luật:** E-05 Application Bug · QA ghi nhận ngày 19/10/2026

**Tái hiện:**
1. Đăng nhập tài khoản người dùng (vd: `chu_tri`, `admin_A`).
2. Mở đường dẫn trang quản lý thông tin tài khoản: `https://hopkhonggiay.ddns.net/Account/Manage`.
3. Quan sát phản hồi mạng và giao diện hiển thị.

**Mong đợi:** Trang Quản lý tài khoản cá nhân (My profile / My account) hiển thị thông tin hợp lệ, phản hồi HTTP 200 OK.

**Thực tế:** Endpoint `/Account/Manage` trả về mã lỗi **HTTP 500 (Internal Server Error)**, giao diện không tải được thông tin tài khoản.

**Phép đo:** `https://hopkhonggiay.ddns.net/Account/Manage` · commit `5823431` · 2026-10-19T10:53:05.109Z.
**Case:** `HKG_TCH_16` · **Bằng chứng:** `projects/HKG/results/w7-tch-rest-2026-10-19T10-53-05/`.

### L-74 · [Tạo phiên họp - Gửi Email] Báo lỗi Tiêu đề email trống ngay khi bật Gửi Email, trước khi Lưu

**Hồ sơ:** EARLY-VALIDATION-EMAIL-20261020

**Phân loại:** Application Bug · QA yêu cầu log nốt trong hội thoại 20/10/2026.

**Tái hiện:** 1. Đăng nhập admin_A. 2. Vào Phiên họp → Thêm mới. 3. Mở Cấu hình gửi Email. 4. Bật Gửi Email, không nhập tiêu đề email. 5. Quan sát thông báo trước khi bấm Lưu/Gửi Duyệt/Công bố.

**Mong đợi:** Chỉ hiển thị lỗi trường bắt buộc còn trống khi người dùng thực sự Lưu/Hoàn thành. Đổi lựa chọn trên form chưa submit không báo lỗi bắt buộc cho các trường chưa nhập.

**Thực tế:** Tiêu đề email không được để trống xuất hiện sau khi bật Gửi Email, chưa bấm Lưu.

**Dấu vân tay:** {"url":"https://hopkhonggiay.ddns.net","time":"2026-10-20T09:52:28.837Z","alias":"admin_A","bundle":["https://hopkhonggiay.ddns.net/assets/app-CpUiujqk.js"]} · thời điểm case 2026-10-20T09:53:08.783Z

**Bằng chứng:** results/early-validation-1792489948743/RESULT.json (ID phien-doi-lua-chon-1) · phien-doi-lua-chon-1.png cùng thư mục.

**Giới hạn:** DOM ghi nhận Tiêu đề email không được để trống ngay sau bật. Ảnh đính kèm cho thấy Gửi Email đã bật nhưng chưa cuộn tới trường Tiêu đề email; bằng chứng thông báo nằm trong DOM của RESULT.json, không khẳng định ảnh hiển thị thông báo đó. Lượt đo đã đổi Chuẩn bị tài liệu trước thao tác Gửi Email. Lỗi Tiêu đề phiên ngay khi mở là #8367/#8005, khác trường Tiêu đề email, không log lại lỗi cũ. Không có video/trace; không tạo bản ghi hoặc fixture cần dọn.

**ADO:** [#8424](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8424) · iteration eCabinet\Features\Sprint 34-2026 form 17-8 to 21-8 · đã đính kèm ảnh; giới hạn ảnh ghi trong mô tả.

**Recheck 25/11/2026 (verify-bug):** Email nằm trong collapse «Cấu hình nâng cao › Giấy mời và thông báo». Bật «Gửi Email thông báo» trước Lưu → **không** báo «Tiêu đề email…» sớm. `HKG_EARLY_8424` ×3 **PASS**. Evidence: `results/probe-8424-email-2026-11-25T11-25-20` · `…T11-39-07` · `…T11-46-00`. **VERIFIED** — chờ regression.

**Recheck 26/11/2026 (verify-bug):** `HKG_EARLY_8424` ×3 **PASS** — bật Gửi Email, không báo tiêu đề sớm. Evidence: `results/probe-8424-email-2026-11-26T04-01-04` · `…T04-01-21` · `…T04-01-37`. **VERIFIED** — chờ QA duyệt regression; chưa xoá mục / đóng ADO.

### L-75 · [Thư viện tài liệu] Lưới chỉ hiển thị một phần dòng và dữ liệu tràn khỏi khung

**Case:** HKG_TVT_20 · **Phân loại:** Application Bug · QA đã cho phép log các lỗi còn lại sau đối chiếu actual/expected ngày 21/10/2026.

**Mong đợi:** Theo HKG_TVT_20: thanh công cụ, cây và lưới không vỡ/chồng chữ khi zoom 80%/200%; cho phép menu … hoặc cuộn. Dữ liệu phải hiển thị trong khung lưới, không bị cắt một phần dòng/tràn ra ngoài đường viền.

**Thực tế:** Bố cục lưới bị cắt ở cả 100%, 80% và 200%. Vùng thân lưới .e-content lần lượt cao 21/25/28 CSS px, nhỏ hơn chiều cao dòng 52/53.44/65 CSS px; nội dung dòng tràn ra ngoài đường viền lưới, không hiển thị trọn dòng. Ở 200% menu … mở được, hộp Thư mục mở/đóng được và có thể cuộn/focus ô tìm/truy cập dòng; không kết luận mất chức năng hoặc không cuộn được. Browser độc lập ở 100% tái hiện cùng bố cục; stylesheet tải đủ, không có requestfailed. Không quy lỗi chỉ cho zoom 200%.

**Tái hiện:** Đăng nhập admin_A, mở Thư viện tài liệu. → Mở Thư viện cá nhân → Tài liệu của tôi. → Quan sát khung lưới ở 100%; đặt browser zoom 80% rồi 200%. → Mở menu …, mở/đóng hộp Thư mục; cuộn xuống lưới và quan sát nội dung dòng so với đường viền.

**Dấu vân tay:** https://hopkhonggiay.ddns.net · stag · admin_A · app-CpUiujqk.js · 2026-10-21T04:18:09.749Z · native zoom chrome.tabs.getZoom và devicePixelRatio.

**Bằng chứng:** results/qa3-closeout-20261021/failure-bundle.json; results/recheck-qa3-2026-10-21T04-18-09-749Z/RESULT.json; ảnh zoom-200-doi-chung-dong.png, zoom-200-menu.png, normal-browser-100.png và TVT_20-ZOOM.json cùng thư mục nguồn.

**Kiểm trùng:** ADO theo HKG_TVT_20 không có; các ticket chứa lưới/cắt đã đọc, không cùng triệu chứng (21/10/2026). MCP sai org trả401; gọi client với org bpn25106 theo bug-routing.yml thành công, không đổi credential.

**ADO:** [#8441](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8441) · iteration eCabinet\Features\Sprint 34-2026 form 17-8 to 21-8 · QA xác nhận log 22/10/2026. Lịch sprint trong repo không có ngày 22/10; dùng sprint HKG đã xác nhận trước đó. Kiểm trùng title HKG_TVT_20: 0 ticket. Ảnh giữ cục bộ.

**Giới hạn:** Có ảnh/DOM/native zoom và browser đối chứng; chưa có video/trace. Không suy nguyên nhân CSS; chỉ xác nhận triệu chứng bố cục. Không tạo dữ liệu ở TVT_20.

---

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

---

### L-95 · [Màn chờ] Thông báo không kèm lý do vắng

**Phân loại:** Application Bug · QA chốt 26/10/2026, Priority 3.

**Case:** HKG_MC_56, HKG_MC_100

**Tái hiện:** 1. Thành viên Báo vắng kèm lý do. 2. Mở chuông của người tạo phiên. 3. Mở chuông của quản lý lịch đơn vị.

**Mong đợi:** Cả hai chuông đều có lý do vắng.

**Thực tế:** Chuông của `admin_A` và của `quan_ly` không có lý do vắng. Chỉ còn lời chào không có lịch họp.

**Dấu vân tay:** https://hopkhonggiay.ddns.net · 12/10/2026 · results/wave3-mc-p1-rerun-2026-10-12T11-05-24 và results/wave3-unit-2026-10-13T06-26-48.

**ADO:** [#8485](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8485) · Priority 3 · state To Do · đã đọc lại lúc tạo.

---

### L-101 · [Phòng họp] Tới giờ kết thúc mà nội dung không tự kết thúc

**Phân loại:** Application Bug · QA chốt 26–27/10/2026, Priority 3.

**Case:** HKG_DHP_28

**Tái hiện:** 1. Dựng phiên ngắn, bắt đầu phiên và bắt đầu nội dung. 2. Không bấm Kết thúc nội dung. 3. Chờ tới giờ kết thúc cấu hình rồi đọc trạng thái phiên và nội dung.

**Mong đợi:** Tới giờ kết thúc thì phiên và nội dung tự kết thúc.

**Thực tế:** Sau giờ kết thúc, status phiên = 3 nhưng trạng thái nội dung vẫn = [2] (đang diễn ra). Log theo dõi: 594s–746s còn st2, 761s st3.

**Dấu vân tay:** https://hopkhonggiay.ddns.net · 12/10/2026 · results/wave3-dh-timer-2026-10-12T12-30-18.

**ADO:** [#8495](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8495) · Priority 3 · state To Do · đã đọc lại lúc tạo.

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

---

### L-118 · [Đăng nhập] Tên có khoảng trắng đầu/cuối không trim — **Trung bình**

**Luật:** H-02 · D-31 R-8 / Q-HKG-235 · QA 28/10/2026

**Tái hiện:** Đăng nhập `thanh_vien` với khoảng trắng đầu/cuối quanh tên + mật khẩu đúng.

**Mong đợi:** Cắt khoảng trắng rồi vào app.

**Thực tế:** Invalid username or password — không vào.

**Case:** `HKG_DN_17`

**ADO:** [#8520](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8520)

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

---

### L-124 · [Phiên họp] Cho tạo/gán nhiều Chủ trì trong khi mỗi phiên chỉ được 1 Chủ trì — **Trung bình**

**Luật:** E-05 Application Bug · H-02 QA xác nhận log 29/10/2026 · nguồn nghiệp vụ D-72 / D-64

**Tái hiện:**
1. Đăng nhập `admin_A` · mở **Thêm mới** / **Sửa** phiên họp.
2. Ở thành phần tham dự, chọn vai **Chủ trì** cho từ hai người trở lên (hoặc gắn nhiều `ParticipantType` Chủ trì).
3. **Lưu** / **Gửi duyệt** / **Công bố**.

**Mong đợi:** Mỗi phiên chỉ có **một** Chủ trì (D-72). Hệ thống chặn chọn/lưu khi đã có Chủ trì. Chủ trì khác người với Thư ký (D-64). *(Thư ký được chọn nhiều — D-104; không thuộc defect này.)*

**Thực tế:** Vẫn tạo/gán được **nhiều Chủ trì** và lưu thành công.

**Case:** `HKG_TSP_82` (D-72) · **Evidence:** QA manual 2026-10-29 · **Chạy lại:** `node --use-system-ca projects/HKG/run-w2-p1.js HKG_TSP_82`

**Recheck 03/12/2026 (verify-bug):** Witness `HKG_TSP_01` PASS. `HKG_TSP_82` ×3 **PASS** — Chi tiết thành phần = 1 Chủ trì, không multi checkbox (UI Revamp). Evidence: `results/w2-p1-2026-12-03T03-38-30` · `…T03-42-52` · `…T03-47-21`. **VERIFIED** — chờ QA duyệt regression; chưa xoá mục / đóng ADO.

**ADO:** [#8535](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8535)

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

### L-142 · [Phiên họp] UI Tạo mới lệch Revamp (footer, giấy mời, empty-state) — **Trung bình**

**Luật:** E-05 Application Bug · H-02 QA xác nhận 2026-11-17 (kéo khỏi Task/Requirement → Issue/Bug)

**Tái hiện:**
1. Login `admin_A` → `/admin/meetings/new`
2. Đối chiếu mockup `Tạo mới phiên họp – Revamp UI.html`
3. Kiểm footer, cuối form Thông tin, empty-state Khách mời / Người hỗ trợ, breadcrumb

**Mong đợi:** Khớp Revamp — breadcrumb `Phiên họp > Tạo mới`; footer Đóng · Lưu nháp · Gửi duyệt · Công bố + «Chưa lưu thay đổi»; block Danh sách giấy mời; empty «Chọn Khách mời / Người hỗ trợ».

**Thực tế:** LIVE thiếu breadcrumb + block giấy mời; nút **Lưu** (không phải Lưu nháp); không có «Chưa lưu thay đổi»; empty «Chưa có khách mời / người hỗ trợ»; thứ tự footer khác design.

**Evidence:** `results/compare-web-first-revamp-2026-11-17T08-36-09/` · `results/compare-create-alltabs-20261117/`

**ADO:** [#8702](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/eCabinet/Features/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8702) · type **Issue** (Bug category eCabinet; project không có type tên Bug) · state To Do · assign Huy Hoàng Phạm · **không còn parent Requirement** (đã đổi Task→Issue)

---

### L-143 · [App] UI lịch/Phiên họp lệch Revamp mobile (nav, card, filter, FAB) — **Trung bình**

**Luật:** E-05 Application Bug · H-02 QA yêu cầu log Issue riêng 2026-11-17 (tách khỏi #8702 web)

**Tái hiện:**
1. MuMu · package `com.qc.vpso.ecabinet` v1.0.0 · mở app (đã login)
2. Vào lịch / Phiên họp — xem Tháng · Tuần · Ngày · danh sách
3. Đối chiếu frame Mobile trong `Tạo mới phiên họp – Revamp UI.html`

**Mong đợi:** Bottom nav 4 tab (Phiên họp · Tài liệu · Thông báo · Cá nhân); header «Lịch phiên họp»; card có tag loại + trạng thái dot + meta đầy đủ; list có search/chip/FAB +.

**Thực tế:** Nav 5 tab (Trang chủ · Thông báo · FAB camera · Thư viện · Cá nhân); thiếu tiêu đề «Lịch phiên họp»; card «Cá nhân/Hoàn thành»; thiếu search, chip trạng thái, FAB +.

**Evidence:** `results/compare-mumu-revamp-2026-11-17T08-59-37/` · **Related web:** #8702

**ADO:** [#8703](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/eCabinet/Features/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8703) · Issue · To Do · Sprint 34 · related #8702

---

### L-144 · [Tài liệu phiên] Nhóm: tên khoảng trắng · xóa nhóm còn file ở gốc · thiếu ô chuẩn bị chung — **Trung bình**

**Luật:** E-05 Application Bug · H-02 QA gộp ticket 2026-11-19 · D-78/D-102  
**Cập nhật 19/11/2026:** gỡ HKG_TLT_112 (trùng Mat/MAT không phân biệt hoa/thường) — QA chốt không cần thiết → `not-a-bug.md` N-26.  
**Remeasure 03/12/2026 (B02):** `HKG_TLT_115` FAIL «Còn input khoảng trắng»; `HKG_TLT_119` FAIL «nhóm Mat đã mất, file không về nhóm gốc». Evidence: `results/full-tl-d102-2026-12-03T02-56-29/`. `HKG_TLC_116` lượt này BLOCKED TOOL (select chuẩn bị tìm thấy nhưng `not visible`) — chưa chấm lại vế thiếu ô.

**Recheck 03/12/2026 (verify-bug RFT P2):** Witness `HKG_TLC_117` PASS. Scope **REOPEN** — `TLT_115` FAIL (tên trắng); `TLT_119` FAIL (sau xóa Mat, `valid_pdf_1KB.pdf` còn trong RootGroupName — giống triệu chứng file về gốc); `TLC_116` BLOCKED (ô chuẩn bị không visible). Evidence: `results/full-tl-d102-2026-12-03T03-06-23/` · `results/verify-rft-p2-20261203/VERIFY-8724.*`

**Tái hiện:** 1) TLT_115: tên toàn khoảng trắng. 2) TLT_119: xóa nhóm có file → file còn ở Tài liệu chung. 3) TLC_116: tắt Tự động duyệt → không thấy «Cá nhân/Đơn vị chuẩn bị».

**Mong đợi:** Chặn tên trắng; xóa nhóm+file không đẩy về gốc; có ô chuẩn bị chung (D-102).

**Thực tế:** Tên trắng không chặn rõ; file còn ở nhóm gốc sau xóa; cfg nhóm thiếu ô chuẩn bị.

**Case:** `HKG_TLT_115, HKG_TLT_119, HKG_TLC_116` · **Chạy lại:** `node --use-system-ca projects/HKG/run-full-tl-d102.cjs HKG_TLT_115,HKG_TLT_119,HKG_TLC_116`

**ADO:** #8724 — https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8724  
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

**Recheck 01/12/2026 (verify-bug):** hệ `imeeting.ddns.net`. Chứng nhân PASS (chu_tri Start + TV vote). Setup ủy quyền OK (`delegates=1`, B Đồng ý). **FAIL** giống lần log: M1 A `POST /api/survey-response` **200** + `POST /api/MeetingEvent` **200** (B vote cũng 200); M2 A `StartMeeting` **200** status=2 và `EndMeeting` **200** status=3. Evidence: `results/wave3-uq-a-vote-chair-2026-12-01T09-03-25`. **REOPEN** — fix commit `4ee007733` chưa ăn / chưa deploy BE đúng môi trường.

---

### L-150 · [Nhóm tổng hợp] Ô Mã nhóm vẫn cho phép focus và nhập sau khi hệ thống đã sinh mã — **Trung bình**

**Chức năng:** Nhóm tổng hợp → Thêm mới / Sửa

**Tái hiện:** Click ô Mã nhóm (form tạo để trống mã hoặc form sửa).

**Thực tế:** Vẫn focus (nháy con trỏ) và nhập được.

**Mong đợi:** Textbox disabled hẳn — không focus, không nhập.

**Technical Evidence:** QA observe 27/11 · Staging

**ADO:** #8825 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8825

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

### L-162 · [Quản lý phiên họp] Không hiển thị danh sách đối tượng khi mở chức năng tìm kiếm nâng cao tại Thành phần tham gia mặc định — **CAO**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · ADO state: Ready For Test · Priority 2

**Tái hiện:** Module: Quản lý phiên họp → Loại phiên họp → Sửa loại phiên họp Truy cập màn hình Quản lý phiên họp → Loại phiên họp. Chọn sửa một loại phiên họp bất kỳ. Tại mục Thành phần tham gia mặc định, click vào một trong các trường: Chủ trì, Thư ký, Người tham gia, Khách mời hoặc Người hỗ trợ. Chọn chức năng tìm kiếm nâng cao. Quan sát giao diện Thêm thành phần tham dự.

**Mong đợi:** Khi mở chức năng tìm kiếm nâng cao, hệ thống hiển thị đầy đủ danh sách đối tượng có thể lựa chọn. Người dùng có thể tìm kiếm theo từ khóa và lọc theo các tab Tất cả, Đơn vị, Nhóm. Người dùng có thể lựa chọn và thêm đối tượng vào đúng trường thành phần tham gia mặc định tương ứng.

**Thực tế:** Hệ thống mở panel Thêm thành phần tham dự. Tại tab Tất cả, danh sách đối tượng không hiển thị dữ liệu, chỉ hiển thị thông báo "Không tìm thấy giá trị tương ứng". Người dùng không thể tìm kiếm và lựa chọn thành phần tham dự từ danh sách.

**Case:** `HKG_LT_8726` · nguồn sync ADO 02/12/2026

**ADO:** #8726 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8726

**Ghi chú sync:** Created 2026-11-19 bởi Phuong; assigned Huy Hoàng Phạm. Đã log ADO nhưng chưa có trong BUG-LIST trước lượt này.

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

---

### L-165 · [Giấy mời họp] Dropdown hiển thị giá trị không hợp lệ (undefined0, undefined5) tại Popup Đoạn văn — **Thấp**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · ADO state: To Do · Priority 4

**Tái hiện:** Module: Quản lý phiên họp → Giấy mời họp → Công cụ soạn thảo → Đoạn văn Truy cập chức năng Tạo mới giấy mời họp. Chọn công cụ Đoạn văn. Quan sát các Dropdown tại tab Thụt lề và Khoảng cách.

**Mong đợi:** Các Dropdown phải hiển thị đúng giá trị và đơn vị tương ứng theo cấu hình định dạng văn bản. Không được xuất hiện các giá trị undefined hoặc dữ liệu không hợp lệ.

**Thực tế:** Một số Dropdown hiển thị giá trị không hợp lệ như 0undefined0 , 0undefined5 (theo nội dung hiển thị trên ảnh), thay vì giá trị định dạng có ý nghĩa.

**Case:** `HKG_LT_8798` · nguồn sync ADO 02/12/2026

**ADO:** #8798 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8798

**Ghi chú sync:** Created 2026-11-26 bởi Phuong; assigned Minh Nguy. Đã log ADO nhưng chưa có trong BUG-LIST trước lượt này.

---

### L-166 · [Thư viện tài liệu] Không mở được file PDF trên thư viện tài liệu — **CAO**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · ADO state: Doing · Priority 2

**Tái hiện:** Module: Quản lý phiếu → Thư viện tài liệu Chức năng: Xem trước tài liệu PDF Mô tả lỗi: Khi người dùng nhấn vào một tài liệu có định dạng PDF trong thư viện để xem nội dung, hệ thống mở giao diện xem trước nhưng không hiển thị được nội dung tài liệu, thay vào đó hiển thị thông báo "Không mở được tài liệu này." tái hiện: Truy cập chức năng Quản lý phiếu → Thư viện tài liệu. Mở thư mục có chứa tài liệu PDF. Nhấn chọn một file PDF (ví dụ: 06_NhomRieng_PhuLuc.pdf ). Quan sát giao diện xem trước tài liệu.

**Mong đợi:** Hệ thống tải và hiển thị đầy đủ nội dung file PDF trên giao diện xem trước. Trường hợp không thể xem trước, cần có thông báo lỗi rõ ràng và cung cấp phương án tải tài liệu về để xem.

**Thực tế:** Giao diện xem trước được mở nhưng nội dung PDF không hiển thị, hệ thống thông báo "Không mở được tài liệu này."

**Recheck 03/12/2026 (verify-bug RFT P2):** **REOPEN** — upload `valid_pdf_1KB.pdf` → xem trước vẫn «Không mở được tài liệu này.» (giống lần log). Evidence: `results/verify-rft-p2-20261203/evidence/8803/` · `VERIFY-8803.*`

**Case:** `HKG_LT_8803` · nguồn sync ADO 02/12/2026

**ADO:** #8803 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8803

**Ghi chú sync:** Created 2026-11-26 bởi Phuong; assigned Huy Hoàng Phạm. Đã log ADO nhưng chưa có trong BUG-LIST trước lượt này.

---

### L-167 · [Biểu mẫu] Không hiển thị biểu mẫu PDF khi tạo giấy mời từ biểu mẫu — **CAO**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · ADO state: Ready For Test · Priority 2

**Tái hiện:** 1. Chức năng: Quản lý phiên họp → Giấy mời → Tạo mới từ biểu mẫu. 2. Mô tả lỗi: Tại màn hình tạo giấy mời, khi chọn chức năng Tạo mới từ biểu mẫu , hệ thống hiển thị danh sách các biểu mẫu hiện có. Tuy nhiên, danh sách chỉ hiển thị các biểu mẫu có loại mẫu là Word , không hiển thị các biểu mẫu có loại mẫu là PDF đã được cấu hình trong hệ thống. 3. tái hiện: Truy cập chức năng Quản lý phiên họp. Chọn một phiên họp bất kỳ. Tại mục Giấy mời, chọn Tạo mới từ biểu mẫu. Quan sát danh sách biểu mẫu được hiển thị. 4.

**Mong đợi:** Hệ thống hiển thị đầy đủ các biểu mẫu hợp lệ đã được cấu hình, bao gồm cả loại mẫu Word và PDF. Người dùng có thể lựa chọn biểu mẫu PDF để tạo giấy mời (nếu loại biểu mẫu này được hỗ trợ theo nghiệp vụ).

**Thực tế:** Chỉ hiển thị các biểu mẫu có loại mẫu Word. Không hiển thị các biểu mẫu có loại mẫu PDF, mặc dù các biểu mẫu PDF đã tồn tại trong danh sách quản lý biểu mẫu. 5.

**Recheck 03/12/2026 (verify-bug RFT P2):** **VERIFIED** PASS×3 — Admin có 8 PDF + 3 Word; picker «Tạo mới từ biểu mẫu» hiện dòng `.pdf` (vd `BM_GiayMoi_Hop_BanChiDao_CCHC.pdf`). Evidence: `results/verify-rft-p2-20261203/evidence/8821/` · `VERIFY-8821.*`. Chờ QA duyệt regression; chưa xoá mục / đóng ADO.

**Case:** `HKG_LT_8821` · nguồn sync ADO 02/12/2026

**ADO:** #8821 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8821

**Ghi chú sync:** Created 2026-11-27 bởi Phuong; assigned Phuong. Đã log ADO nhưng chưa có trong BUG-LIST trước lượt này.

---

### L-168 · [Biểu mẫu] Không hiển thị nội dung biểu mẫu PDF khi mở chức năng thiết kế — **CAO**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · ADO state: Ready For Test · Priority 2

**Tái hiện:** 1. Chức năng: Quản lý hệ thống → Biểu mẫu → Thiết kế biểu mẫu PDF. 2. Mô tả lỗi: Biểu mẫu PDF đã được tải lên và hiển thị nội dung bình thường khi mở chức năng xem trước. Tuy nhiên, khi người dùng mở chức năng thiết kế biểu mẫu, hệ thống không hiển thị nội dung PDF trên vùng thiết kế, mặc dù các trường thông tin cấu hình vẫn hiển thị ở thanh công cụ bên trái. 3. tái hiện: Truy cập Quản lý hệ thống → Biểu mẫu. Chọn biểu mẫu có định dạng PDF. Mở xem trước để kiểm tra nội dung biểu mẫu. Đóng xem trước và mở chức năng thiết kế biểu mẫu. Quan sát vùng thiết kế. 4.

**Mong đợi:** Khi mở chức năng thiết kế biểu mẫu PDF, hệ thống cần tải và hiển thị đầy đủ nội dung PDF trên vùng thiết kế, cho phép người dùng thao tác thiết kế, bố trí và liên kết các trường thông tin vào biểu mẫu theo chức năng được hỗ trợ.

**Thực tế:** Khi mở xem trước, file PDF hiển thị đầy đủ nội dung. Khi mở chức năng thiết kế, vùng thiết kế bị trắng, không hiển thị nội dung PDF. Danh sách các trường thông tin có thể thêm vẫn hiển thị ở thanh công cụ bên trái. 5.

**Case:** `HKG_LT_8822` · nguồn sync ADO 02/12/2026

**ADO:** #8822 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8822

**Ghi chú sync:** Created 2026-11-27 bởi Phuong; assigned Phuong. Đã log ADO nhưng chưa có trong BUG-LIST trước lượt này.

---

### L-169 · [Phiên họp] Chọn phòng gắn 3 thư ký → phiên tự gắn cả 3 (sai) — **Trung bình**

**Luật:** H-04 · ADO #8853 · QA chốt rule 02/12/2026: **Phòng họp** được gắn nhiều thư ký và **không bắt buộc** có thư ký. Khi **tạo phiên** chọn phòng đó: list Thư ký chỉ hiện đúng những người đã gắn trên phòng; chọn **tối đa 1**; được để trống.

**Tái hiện:** 1) Phòng họp gắn 3 thư ký A,B,C. 2) Tạo phiên → chọn phòng đó. 3) Đọc ô Thư ký / mở picker.

**Mong đợi:** Không prefill cả 3. Picker chỉ A,B,C. Chọn tối đa 1. Để trống vẫn Lưu được.

**Thực tế:** Hệ thống hiển thị / gắn sẵn 3 thư ký A,B,C trên phiên (video đính kèm ADO).

**Case:** `HKG_LT_8853`

**ADO:** #8853 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8853

**Ghi chú:** Created 2026-11-30 bởi Trang Ly. Expect case đã siết theo QA 02/12 (list lọc + max 1 + optional).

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

---

### L-172 · [Phiên họp] Hiển thị sai tên và ảnh đại diện người phát biểu – hiển thị thông tin của Chủ trì thay vì Thư ký — **CAO**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · ADO state: Doing · Priority 2

**Tái hiện:** Module: Phiên họp đang diễn ra → Diễn biến Đăng nhập tài khoản A có vai trò Thư ký trong phiên họp và được phân quyền duyệt tài liệu. Đăng nhập tài khoản B (admin – Chủ trì) trên một trình duyệt khác. Tham gia cùng một phiên họp bằng cả hai tài khoản. Sử dụng tài khoản A để gửi nội dung phát biểu trong mục Diễn biến. Quan sát tên và ảnh đại diện hiển thị tại nội dung vừa gửi.

**Mong đợi:** Hệ thống phải hiển thị đúng tên và ảnh đại diện của tài khoản thực tế gửi nội dung phát biểu (tài khoản A – Thư ký).

**Thực tế:** <như video> Khi tài khoản A (Thư ký) phát biểu, hệ thống lại hiển thị tên và ảnh đại diện của tài khoản B (admin – Chủ trì), không đúng với tài khoản thực hiện thao tác.

**Case:** `HKG_LT_8867` · nguồn sync ADO 02/12/2026

**ADO:** #8867 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8867

**Ghi chú sync:** Created 2026-12-01 bởi Phuong; assigned Huy Hoàng Phạm. Đã log ADO nhưng chưa có trong BUG-LIST trước lượt này.

---

### L-173 · [Phiên họp] Danh sách ghi chú chưa hiển thị thông tin người tạo, thời gian tạo và sắp xếp sai thứ tự — **Trung bình**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · ADO state: Doing · Priority 3

**Tái hiện:** Module: Phiên họp đang diễn ra → Ghi chú Truy cập một phiên họp đang diễn ra. Mở chức năng Ghi chú . Tạo nhiều ghi chú với nội dung khác nhau. Quan sát danh sách ghi chú sau khi tạo.

**Mong đợi:** Mỗi ghi chú cần hiển thị đầy đủ: Người tạo ghi chú. Thời gian tạo ghi chú. Nội dung ghi chú. Sắp xếp ghi chú theo thời gian tạo tăng dần: ghi chú cũ ở trên, ghi chú mới nhất ở dưới cùng .

**Thực tế:** Danh sách ghi chú không hiển thị thông tin người tạo ghi chú. Không hiển thị thời gian tạo ghi chú. Ghi chú mới nhất đang hiển thị ở trên cùng.

**Case:** `HKG_LT_8869` · nguồn sync ADO 02/12/2026

**ADO:** #8869 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8869

**Ghi chú sync:** Created 2026-12-01 bởi Phuong; assigned Huy Hoàng Phạm. Đã log ADO nhưng chưa có trong BUG-LIST trước lượt này.

---

### L-174 · [Phiên họp] Vẫn cho phép thêm/sửa nội dung phát biểu sau khi đã kết thúc phát biểu — **CAO**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · ADO state: Doing · Priority 2

**Tái hiện:** Module: Phiên họp đang diễn ra → Diễn biến → Đăng ký phát biểu Đăng nhập bằng tài khoản người tham gia (ví dụ: Trang), không phải Chủ trì. Truy cập phiên họp đang diễn ra. Thực hiện đăng ký phát biểu và chờ Chủ trì duyệt. Trong khi phát biểu đang được duyệt, thực hiện thêm hoặc chỉnh sửa nội dung phát biểu. Sau khi Chủ trì cho phép phát biểu, thực hiện kết thúc phát biểu. Quan sát các nút thao tác trên nội dung phát biểu sau khi kết thúc.

**Mong đợi:** Khi phát biểu đang chờ duyệt: Không cho phép chỉnh sửa nội dung nếu chưa được duyệt (theo trạng thái hiện tại). Khi phát biểu đã được duyệt và đang diễn ra: Cho phép người tham gia thêm/sửa nội dung phát biểu. Khi phát biểu đã kết thúc: Ẩn các nút Thêm (+) và Sửa (✎) , không cho phép thêm hoặc chỉnh sửa nội dung phát biểu đã kết thúc.

**Thực tế:** <như video> Sau khi người tham gia kết thúc phát biểu, hệ thống vẫn hiển thị các nút Thêm (+) và Sửa (✎) trên nội dung phát biểu, cho phép người dùng tiếp tục thay đổi nội dung.

**Case:** `HKG_LT_8870` · nguồn sync ADO 02/12/2026

**ADO:** #8870 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8870

**Ghi chú sync:** Created 2026-12-01 bởi Phuong; assigned Huy Hoàng Phạm. Đã log ADO nhưng chưa có trong BUG-LIST trước lượt này.

---

### L-175 · [Biểu quyết] Lỗi 403 Forbidden khi Chủ trì phiên họp (khác người tạo phiếu) thực hiện thao tác bắt đầu chạy phiếu biểu quyết — **CAO**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · ADO state: Doing · Priority 2

**Tái hiện:** Module: Biểu quyết / Phiên họp 1. Mô tả lỗi Khi một phiếu biểu quyết được tạo bởi người điều hành A, sau đó được thêm vào phiên họp do người khác (B) chủ trì. Khi B thực hiện thao tác "Bắt đầu chạy phiếu", hệ thống hiển thị toast thông báo "Rejected" và request lên server bị trả về lỗi 403 Forbidden. 2. tái hiện Đăng nhập bằng tài khoản A (Người điều hành). Tạo mới một phiếu biểu quyết (ví dụ: nội dung "a"), trạng thái Hoạt động. Thêm phiếu biểu quyết này vào một phiên họp đang diễn ra. Đăng nhập bằng tài khoản B (Chủ trì phiên họp) và tham gia vào phiên họp chứa phiếu trên. Tại tab Biểu quyết, nhấn nút để Bắt đầu chạy phiếu (Start Voting). Quan sát kết quả trên giao diện và Network Tab. 3. Kết quả

**Mong đợi:** Người chủ trì phiên họp (B) và thư kí có quyền bắt đầu chạy bất kỳ phiếu biểu quyết nào thuộc phiên họp đó, bất kể ai là người tạo phiếu. Phiếu biểu quyết chuyển sang trạng thái đang bỏ phiếu và các thành viên có thể thực hiện bầu chọn. 4. Kết quả t

**Thực tế:** Giao diện hiển thị toast message: ❌ "Rejected". Request API bị lỗi 403 Forbidden. Phiếu biểu quyết không thể được kích hoạt.

**Case:** `HKG_LT_8872` · nguồn sync ADO 02/12/2026

**ADO:** #8872 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8872

**Ghi chú sync:** Created 2026-12-01 bởi Phuong; assigned Huy Hoàng Phạm. Đã log ADO nhưng chưa có trong BUG-LIST trước lượt này.

---

### L-176 · [ADO #8874] Ticket thiếu tiêu đề/mô tả (cần QA bổ sung trên ADO) — **CAO**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · ADO state: To Do · Priority 2

**Tái hiện:** — (xem ADO)

**Mong đợi:** — (xem ADO)

**Thực tế:** — (xem ADO)

**Case:** `HKG_LT_8874` · nguồn sync ADO 02/12/2026

**ADO:** #8874 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8874

**Ghi chú sync:** Created 2026-12-01 bởi Phuong; assigned —. Đã log ADO nhưng chưa có trong BUG-LIST trước lượt này.

**Cảnh báo:** Work item ADO chỉ có tiêu đề `[` và không có mô tả — có thể là ticket nháp/hỏng lúc log. Giữ trong sổ để không mất dấu; QA cần sửa tiêu đề + mô tả trên ADO hoặc đóng nếu trùng ticket khác.

---

### L-177 · [Ủy quyền][Phiếu biểu quyết] B nhận ủy quyền từ A nhưng k được thao tác chạy phiếu biểu quyết — **CAO**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · ADO state: Doing · Priority 2

**Tái hiện:** Step: A tạo 1 phiếu biểu quyết do A là người điều hành, A tạo 1 phiên họp do A là chủ trì A k tham gia được nên ủy quyền cho B => B đồng ý tham gia thay A B cho chạy phiếu biểu quyết Actual: Báo lỗi 403, toast " Reject" Expect: Khi B đã nhận ủy quyền tham gia thay A thì được nhận toàn bộ quyền thao tác của A trong phiên. Vì nếu A k tham gia được, B k có quyền thao tác thì sẽ k được chạy phiếu biểu quyết, làm tê liệt luồng phiếu biểu quyết ( tương tự với các chức năng khác)

**Mong đợi:** — (xem ADO)

**Thực tế:** — (xem ADO)

**Case:** `HKG_LT_8875` · nguồn sync ADO 02/12/2026

**ADO:** #8875 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8875

**Ghi chú sync:** Created 2026-12-01 bởi Phuong; assigned Huy Hoàng Phạm. Đã log ADO nhưng chưa có trong BUG-LIST trước lượt này.

---

### L-178 · [Phiếu biểu quyết] [Phiên họp] Không đổi trạng thái phiếu biểu quyết khi công bố phiên họp — **CAO**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · ADO state: Doing · Priority 2

**Tái hiện:** step: Trong lúc tạo phiên họp, thực hiện tạo mới phiểu biểu quyết ( khi đó phiếu chỉ được lưu nháp vì phiên chưa công bố) Thực hiện công bố phiên họp > bắt đầu chạy phiên họp. Actual: Mở phiếu biểu quyết thì phiếu vẫn đang là bản nháp , phải ra màn phiếu biểu quyết thực hiện đổi trạng thái expect: khi phiên họp đã Công bố thì phiếu phải đổi sang Hoạt động

**Mong đợi:** — (xem ADO)

**Thực tế:** — (xem ADO)

**Case:** `HKG_LT_8876` · nguồn sync ADO 02/12/2026

**ADO:** #8876 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8876

**Ghi chú sync:** Created 2026-12-01 bởi Phuong; assigned Huy Hoàng Phạm. Đã log ADO nhưng chưa có trong BUG-LIST trước lượt này.

---

### L-179 · [Phiên họp] Thực hiện cấu hình đối tượng được truy cập vào tài liệu Lỗi: hiển thị người không được thêm vào phiên họp — **CAO**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · ADO state: Doing · Priority 2

**Tái hiện:** thực hiện: Thực hiện tạo phiên họp Tại tab Tài liệu Thực hiện tạo tài liệu Thực hiện cấu hình đối tượng được truy cập vào tài liệu

**Mong đợi:** chỉ hiện thị thành phần được tham dự vào phiên họp

**Thực tế:** Hiển thị đối tượng là toàn bộ user trên hệ thống

**Case:** `HKG_LT_8879` · nguồn sync ADO 02/12/2026

**ADO:** #8879 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8879

**Ghi chú sync:** Created 2026-12-01 bởi Trang Ly; assigned Huy Hoàng Phạm. Đã log ADO nhưng chưa có trong BUG-LIST trước lượt này.

---

### L-180 · [Ủy quyền] A ủy quyền cho B, B chưa đồng ý nhưng hiển thị những người tham gia là 2 A — **CAO**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · ADO state: Doing · Priority 2

**Tái hiện:** Step: A uỷ quyền cho B, B chưa đồng ý Mở phiên lên xem có ai tham gia phiên Actual: hiển thị 2 tên A expect: chỉ hiển thị 1 tên A, khi B đã đồng ý thay A thì hiển thị B> A ( B là ng ủy quyền của A)

**Mong đợi:** — (xem ADO)

**Thực tế:** — (xem ADO)

**Case:** `HKG_LT_8880` · nguồn sync ADO 02/12/2026

**ADO:** #8880 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8880

**Ghi chú sync:** Created 2026-12-01 bởi Phuong; assigned Huy Hoàng Phạm. Đã log ADO nhưng chưa có trong BUG-LIST trước lượt này.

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

### L-182 · [Ủy quyền] Khi từ chối nhận ủy quyền tham gia phiên họp, popup có Label tiêu đề Modal "Lí do từ chối ủy quyền" bị lặp từ — **Thấp**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · ADO state: Doing · Priority 4

**Tái hiện:** Mô tả: Khi thực hiện thao tác "Từ chối ủy quyền", popup modal hiển thị bị lỗi UI: Tiêu đề của modal và Label của ô nhập liệu đang giống hệt nhau ("Lý do từ chối ủy quyền"). Vị trí lỗi: Tiêu đề Modal (Header): Lý do từ chối ủy quyền Label input field: Lý do từ chối ủy quyền * Kết quả mong đợi Tiêu đề Modal nên là hành động hoặc trạng thái, ví dụ: "Từ chối ủy quyền" hoặc "Xác nhận từ chối". Label input mới là nội dung chi tiết: *"Lý do từ chối ủy quyền ".

**Mong đợi:** — (xem ADO)

**Thực tế:** — (xem ADO)

**Case:** `HKG_LT_8889` · nguồn sync ADO 02/12/2026

**ADO:** #8889 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8889

**Ghi chú sync:** Created 2026-12-02 bởi Phuong; assigned Huy Hoàng Phạm. Đã log ADO nhưng chưa có trong BUG-LIST trước lượt này.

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

