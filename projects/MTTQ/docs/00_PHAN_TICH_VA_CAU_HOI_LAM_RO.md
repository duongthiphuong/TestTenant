# PHÂN TÍCH NGHIỆP VỤ & YÊU CẦU HỆ THỐNG
## Cổng thông tin "Lắng nghe dân nói" — Ủy ban MTTQ Việt Nam tỉnh Cao Bằng

*Người thực hiện: phân tích độc lập trên bộ hồ sơ trong `docs/` (bộ HS-00→HS-10, PL-01/02, tài liệu hệ thống V4 cũ, dữ liệu mẫu).*
*Ngày phân tích: 2026-08-06*

---

## A. TÓM TẮT DỰ ÁN

Đây là dự án xây dựng **chính thức, cấp production** cho một cổng tiếp nhận – phân loại – xử lý – công khai kết quả ý kiến/kiến nghị của cử tri, để **thay thế** một bản mẫu đang chạy trên **Google Apps Script + Google Sheets + Google Drive ("V4")**. Bộ hồ sơ yêu cầu (HS-00 → HS-10, PL-01, PL-02) là bản dự thảo 1.0, tháng 7/2026, dùng làm căn cứ làm việc với Sở KH&CN Cao Bằng và đơn vị triển khai sẽ được lựa chọn sau.

Nguyên tắc nền tảng quan trọng nhất (nêu rõ trong `00_Tai_lieu_khung_tong_hop`): **bản Apps Script V4 chỉ là bản mẫu tham chiếu nghiệp vụ/giao diện, không được nâng cấp tiếp mà phải xây lại trên kiến trúc chuyên nghiệp** (DB quan hệ, backend riêng, kho tệp riêng, hạ tầng cloud cấp tỉnh có backup/giám sát).

Quy trình lõi (đã nhất quán giữa bản V4 cũ và bộ hồ sơ mới): **Người dân chọn cấp thụ lý → MTTQ cùng cấp tiếp nhận/phân loại B1 → HĐND cùng cấp phân loại B2 → UBND (giao sở/ngành nếu cấp tỉnh) xử lý → HĐND phê duyệt & công khai kết quả**. 12 vai trò, phân quyền kiểm tra ở backend theo `body_type` (MTTQ/HĐND/UBND/Sở-ngành) × `unit_level` (Tỉnh/Xã-phường) × bước hồ sơ.

---

## B. PHÂN TÍCH LOGIC NGHIỆP VỤ

### B1. Quy trình xử lý (HS-02 + đối chiếu WORKFLOW_V4.md)
- Luồng chuẩn B0→B9, có 2 luồng rút gọn: (a) MTTQ "phân loại và giải quyết ngay" nếu thuộc thẩm quyền MTTQ (bỏ qua HĐND B2 + UBND); (b) UBND xã/phường tự xử lý và trả lời trực tiếp (bỏ qua bước giao sở/ngành, vốn chỉ áp dụng cấp tỉnh).
- Trạng thái công khai được **đơn giản hóa** so với trạng thái nội bộ (ví dụ `DANG_PHAN_LOAI`, `DANG_XU_LY`, `DA_CO_KET_QUA` nội bộ đều hiển thị công khai là "Đang xử lý") — đúng nguyên tắc không lộ chi tiết nội bộ.
- Quy tắc hiển thị công khai: chỉ hiện sau khi qua B1 (MTTQ phân loại), ẩn hoàn toàn nếu đã hủy tiếp nhận; hồ sơ ẩn danh che họ tên/SĐT/email/địa chỉ ở mọi kênh công khai.
- **Trả lời chính thức từ khách hàng (đã chốt, không cần hỏi lại):** cho phép **chuyển chéo cấp trực tiếp** (VD: MTTQ xã phát hiện hồ sơ thuộc thẩm quyền tỉnh → được chuyển thẳng tới HĐND tỉnh, không bắt buộc phải đi qua MTTQ tỉnh hoặc HĐND xã) — hệ thống phải lưu đơn vị chuyển/nhận, người thực hiện, thời gian, lý do.
- **Trả lời đã chốt:** cấu hình SLA chỉ Admin hệ thống + admin nghiệp vụ cấp tỉnh được sửa, mọi thay đổi phải ghi log (người sửa, giá trị cũ/mới, thời điểm áp dụng, lý do).
- **Trả lời đã chốt:** hệ thống **phải hỗ trợ cấu hình quy trình động** (đổi bước xử lý, đơn vị tiếp nhận, điều kiện chuyển bước, SLA, vai trò thao tác) trong phạm vi quy trình đã duyệt; mỗi phiên bản quy trình có hiệu lực theo thời điểm, có lịch sử, hồ sơ gắn với đúng phiên bản đang áp dụng; chỉ Admin có thẩm quyền được cấu hình.

### B2. Phân quyền (HS-04 + ROLE_PERMISSION_MATRIX_V4.md)
12 vai trò, nguyên tắc 3 lớp kiểm tra backend (phiên hợp lệ → vai trò được phép → phạm vi đơn vị/bước hiện tại). Điểm đáng chú ý kế thừa từ V4: `MTTQ_TINH` và `HDND_TINH` được xếp vào nhóm "cấp quản lý tỉnh" nên **nhìn thấy toàn bộ hồ sơ toàn tỉnh** (để giám sát/báo cáo tổng hợp), khác với các vai trò còn lại chỉ thấy hồ sơ liên quan đơn vị mình — chi tiết này có trong tài liệu V4 nhưng **không được nói rõ trong HS-04 bản mới** (HS-04 chỉ ghi "Toàn tỉnh theo nghiệp vụ MTTQ/HĐND" khá mơ hồ).

### B3. Báo cáo
Module báo cáo tự sinh nội dung **hoàn toàn từ dữ liệu hồ sơ thật**, dùng ngân hàng câu văn hành chính + luật điều kiện, **không tích hợp AI** (nút "Copy Prompt AI" trong bản V4 chỉ copy văn bản ra clipboard để dán vào ChatGPT/Claude bên ngoài — HS-03/HS-10 không nhắc lại chi tiết này, cần xác nhận có giữ hay bỏ tính năng "copy prompt AI" ở bản mới).

---

## C. CÁC ĐIỂM MÂU THUẪN / RỦI RO PHÁT HIỆN KHI ĐỐI CHIẾU CHÉO TÀI LIỆU

*(Đây là phần giá trị nhất của việc đọc toàn bộ bộ hồ sơ cùng lúc — các điểm này không thấy được nếu chỉ đọc từng file riêng lẻ.)*

1. **Mâu thuẫn nghiêm trọng về logic công khai kết quả.** HS-02 quy định dứt khoát: *"Kết quả trả lời chỉ công khai sau khi HĐND phê duyệt/công khai"* (bước B6/B7), và HS-04/checklist HS-10 đều kiểm thử theo nguyên tắc này. Nhưng trong file theo dõi tiến độ thực tế `danh-sach-chuc-nang-CHINH-THUC.xlsx`, mục **WF-05 "Nộp kết quả"** ghi chú thêm: *"Kèm nội dung trả lời và tệp kết quả **+ công khai kết quả (yêu cầu thay đổi)**"*. Nếu yêu cầu thay đổi này được áp dụng, kết quả sẽ công khai **ngay khi đơn vị xử lý nộp**, bỏ qua vai trò kiểm duyệt của HĐND — mâu thuẫn trực tiếp với toàn bộ đặc tả HS-02/HS-04/HS-10 hiện hành. **Đây là câu hỏi ưu tiên cao nhất cần chốt trước khi code**, vì ảnh hưởng đến state machine, quyền hạn HĐND, và tiêu chí nghiệm thu.

2. **Phạm vi chức năng chưa thống nhất giữa 2 nguồn.** HS-03 (tài liệu chính thức) chốt **30 chức năng** xoay quanh tiếp nhận–xử lý–báo cáo kiến nghị. Nhưng file `KHONG-DUNG-danh-sach-chuc-nang-THAM-KHAO-V4.xlsx` (44 chức năng, có vẻ kế thừa từ phạm vi cổng thông tin V4 cũ) có thêm nguyên một khối **không xuất hiện trong HS-03**: CMS tin tức/tin bài, thư viện ảnh/video, thăm dò ý kiến trực tuyến (bình chọn/khảo sát), tra cứu văn bản pháp quy, **quản lý nhuận bút**, quản lý danh bạ nhân sự cán bộ, cấu hình banner/logo/thông tin liên hệ. Đây là một hệ thống con dạng "cổng thông tin điện tử tổng hợp" khác hẳn về kiến trúc (cần CMS, quản lý media, engine khảo sát, module tính nhuận bút) so với hệ thống quản lý quy trình kiến nghị thuần túy. **Nếu các chức năng này vẫn trong phạm vi, effort và kiến trúc sẽ tăng đáng kể** — cần chốt dứt khoát.

3. **"Phân hệ giao việc (TA)" chưa có trong đặc tả chính thức.** File tracking có thêm nhóm TA-01/02/03 (phân công nhiều đơn vị phối hợp xử lý cùng một hồ sơ), không có trong HS-03/HS-04. Đáng chú ý là dữ liệu mẫu `HoSo_Import` **đã có sẵn cột "Đơn vị phối hợp"** tách biệt với "Đơn vị xử lý chính" — xác nhận nhu cầu xử lý đa đơn vị trên cùng một hồ sơ có thật trong thực tế nghiệp vụ, nhưng mô hình dữ liệu hiện tại trong HS-06 (`petition_assignments`) chỉ mô tả sơ lược, chưa rõ có hỗ trợ nhiều đơn vị phối hợp + vai trò khác nhau (chính/phối hợp) hay không.

4. **Số lượng lĩnh vực không khớp.** HS-06/00_Tai_lieu đều ghi "15 lĩnh vực", nhưng dữ liệu mẫu thực tế `du-lieu-don-vi-va-linh-vuc.xlsx` có **16 lĩnh vực (LV01–LV16) + LV00 "Chưa phân loại"** = 17 mã. Chi tiết nhỏ nhưng cần chốt số liệu chính xác trước khi seed database và viết migration mapping.

5. **Import Excel: tài liệu để "chưa chốt" nhưng thực tế đã có dữ liệu thật cần nhập ngay.** HS-03 xếp Import Excel là "tùy chọn/chốt khảo sát". Nhưng đã có sẵn file `HoSo_Import_V4_Phu_luc_19-6-2026.xlsx` — đây là **dữ liệu kiến nghị cử tri thật** ("Phụ lục 1 ngày 19/6/2026 — Tổng hợp kiến nghị cử tri trước Kỳ họp thường lệ giữa năm 2026 của HĐND tỉnh", hàng trăm dòng). Với khối lượng dữ liệu lịch sử thật cần đưa vào hệ thống ngay từ đầu, Import Excel gần như chắc chắn phải là **bắt buộc giai đoạn 1**, không nên để ngỏ.

6. **Nguy cơ đang phát triển tiếp trên nền tảng cũ, trái nguyên tắc đã đề ra.** File `danh-sach-chuc-nang-CHINH-THUC.xlsx` cho thấy đã có coder (Hương, Hoàng) đang code một số chức năng ở trạng thái "Doing"/cột "Coder" — trong khi `00_Tai_lieu_khung_tong_hop` (nguyên tắc II) nói rõ **không được tiếp tục nâng cấp trực tiếp trên nền tảng Apps Script**, và bộ hồ sơ HS-06/07/08 mô tả một kiến trúc production hoàn toàn khác (DB quan hệ, backend riêng, cloud). Cần xác nhận: phần đang "Doing" đó là code cho hệ thống MỚI (theo kiến trúc HS-06/07/08) hay vẫn đang vá tiếp trên Apps Script V4 — nếu là vế sau thì đang đi ngược lại quyết định đã ghi trong hồ sơ.

7. **Cấu hình quy trình động chưa được thiết kế trong HS-02/HS-06.** Câu trả lời đã chốt với khách hàng xác nhận **có** yêu cầu quy trình động (versioned workflow config), nhưng HS-02 mô tả quy trình như một state machine cố định (B0–B9 hardcode), và HS-06 (database) không có bảng nào kiểu `workflow_config`/`workflow_version`. Đây là **thay đổi kiến trúc lớn** (từ state machine cố định sang rules-engine có thể cấu hình + versioning) — cần được phản ánh lại vào HS-02/HS-06 trước khi đơn vị triển khai thiết kế kỹ thuật, nếu không sẽ phải làm lại phần lõi.

8. **Rủi ro bảo mật đã biết từ hệ thống cũ cần đảm bảo không lặp lại.** `SECURITY_NOTICE.md` cảnh báo rõ: hệ thống V4 cũ dùng cơ chế chia sẻ file Google Drive kiểu "ANYONE_WITH_LINK", mật khẩu mặc định toàn hệ thống (`must_change_password` bắt buộc đổi nhưng giá trị mặc định vẫn dùng chung), và **không được tái sử dụng cách này** cho hệ thống mới (phải kiểm quyền backend hoặc signed URL có thời hạn, mật khẩu tạm sinh riêng lưu bằng bcrypt/Argon2). HS-07/HS-08 đã có yêu cầu đúng hướng (signed URL, kiểm quyền), nhưng nên đưa checklist bảo mật này vào tiêu chí nghiệm thu HS-10 một cách tường minh hơn.

9. **Timeline & khối lượng dữ liệu chuyển đổi.** V4 hiện có đủ dấu hiệu là **hệ thống đang chạy thật** (189 tài khoản seed, 186 đơn vị, quy trình đủ 4 bước, có audit trail thật, có TestRunner với 18 nhóm smoke test) — không chỉ là bản demo. Điều này ảnh hưởng trực tiếp đến kế hoạch "chạy song song ở chế độ chỉ đọc" và mốc cutover nêu trong HS-09, cần biết mức độ phụ thuộc thực tế vào hệ thống cũ hiện nay.

---

## D. DANH SÁCH CÂU HỎI CẦN LÀM RÕ VỚI KHÁCH HÀNG (MTTQ tỉnh / Sở KH&CN)

> Nhóm 1 là các câu đã được liệt kê sẵn trong `00_Tai_lieu_khung_tong_hop` (mục V) — nhắc lại vì vẫn chưa thấy câu trả lời chính thức trong bộ hồ sơ đọc được. Từ nhóm 2 trở đi là phát hiện thêm qua việc đối chiếu chéo toàn bộ tài liệu.

### Nhóm 1 — Các nội dung khung đã tự nêu nhưng chưa chốt
1. Import Excel: bắt buộc giai đoạn 1 hay để giai đoạn sau? (Khuyến nghị: **bắt buộc**, vì đã có sẵn dữ liệu thật cần nhập — xem mục C.5)
2. Loại CSDL chính thức Sở KH&CN chuẩn hóa: PostgreSQL hay hệ khác?
3. SSO/VNeID: tích hợp ngay từ đầu hay dùng tài khoản nội bộ trước, tích hợp sau?
4. Dung lượng kho tệp ban đầu và thời hạn lưu trữ log/hồ sơ chính thức là bao nhiêu? (HS-08 đề xuất tối thiểu 2TB, log kỹ thuật ≥90 ngày, audit nghiệp vụ ≥5 năm — cần xác nhận đây là số cuối hay chỉ là đề xuất)
5. Mốc chuyển đổi (cutover) và thời gian chạy song song bản mẫu V4 ở chế độ chỉ đọc là bao lâu (1-2 tuần theo HS-09 hay khác)?
6. Đơn vị triển khai đã được lựa chọn/dự kiến chưa, theo hình thức đấu thầu hay chỉ định?

### Nhóm 2 — Logic nghiệp vụ cần chốt ngay (phát hiện từ đối chiếu chéo)
7. **[Ưu tiên cao nhất]** Kết quả xử lý có được công khai ngay khi đơn vị xử lý nộp kết quả (bỏ qua phê duyệt của HĐND), hay bắt buộc phải qua HĐND phê duyệt trước khi công khai như HS-02 quy định? (Xem mâu thuẫn ở mục C.1 — ghi chú "yêu cầu thay đổi" ở WF-05 cần được xác nhận hoặc bác bỏ chính thức.)
8. 44 chức năng trong `KHONG-DUNG-danh-sach-chuc-nang-THAM-KHAO-V4.xlsx` (CMS tin bài, thư viện ảnh/video, thăm dò ý kiến, tra cứu văn bản pháp quy, quản lý nhuận bút, danh bạ cán bộ, cấu hình giao diện...) — chức năng nào nằm trong phạm vi hệ thống mới, chức năng nào KHÔNG? Đề nghị đối chiếu và ra một danh mục 30 (hoặc N) chức năng cuối cùng đã thống nhất, thay vì để 2 danh sách song song (30 vs 44) gây hiểu nhầm phạm vi.
9. "Phân hệ giao việc" (phân công nhiều đơn vị phối hợp xử lý 1 hồ sơ, có "đơn vị xử lý chính" + "đơn vị phối hợp") có phải yêu cầu chính thức không? Nếu có, cần bổ sung đặc tả nghiệp vụ (quyền của đơn vị phối hợp là gì — chỉ xem hay được cập nhật tiến độ?) và mô hình dữ liệu tương ứng vào HS-02/HS-04/HS-06.
10. Xác nhận chính xác số lượng lĩnh vực nghiệp vụ (15, 16 hay 17 mã tính cả "Chưa phân loại") và chốt danh mục cuối cùng.
11. Vai trò `MTTQ_TINH`/`HDND_TINH` có mặc định xem được **toàn bộ hồ sơ toàn tỉnh** (kế thừa từ V4) hay chỉ xem theo nghiệp vụ như câu chữ hiện tại của HS-04 đang mô tả khá chung chung? Cần quy định tường minh trong ma trận quyền để tránh hiểu sai khi lập trình.
12. Cơ chế "quy trình động" (đã chốt là cần) — ai là người có thẩm quyền phê duyệt một phiên bản quy trình mới trước khi Admin cấu hình? Có cần quy trình phê duyệt ngoài hệ thống (văn bản) trước khi áp dụng vào hệ thống không?

### Nhóm 3 — Dữ liệu & migration
13. File `HoSo_Import_V4_Phu_luc_19-6-2026.xlsx` và `du-lieu-don-vi-va-linh-vuc.xlsx` là **dữ liệu migration thật** (từ Google Sheets V4 đang chạy) hay chỉ là **dữ liệu mẫu/minh họa** để thiết kế import? (Câu hỏi 4 trong `tra-loi-cau-hoi-1.2.5.xlsx` hỏi đúng vấn đề này nhưng cột trả lời đang để trống.)
14. Hệ thống Apps Script V4 hiện tại có đang được cán bộ các cấp sử dụng vận hành thật hàng ngày không, hay chỉ là môi trường test/demo? Mức độ phụ thuộc thực tế quyết định cách lập kế hoạch chạy song song và cutover.
15. Có được cấp quyền truy cập trực tiếp Google Sheet V4 + Google Drive V4 để đối soát số liệu trong giai đoạn viết migration script không, hay chỉ nhận file export tĩnh?
16. Mật khẩu 189 tài khoản cũ sẽ reset toàn bộ về mặc định theo đúng phương án HS-09 — đơn vị nào chịu trách nhiệm thông báo cho từng cán bộ trước cutover?

### Nhóm 4 — Kỹ thuật & kiến trúc
17. HS-07 để ngỏ "REST/JSON hoặc chuẩn tương đương do đơn vị triển khai đề xuất" — MTTQ tỉnh có yêu cầu bắt buộc chuẩn cụ thể (REST thuần, không GraphQL...) hay để đơn vị triển khai đề xuất và phê duyệt sau?
18. Tính năng "Copy Prompt AI" (copy nội dung báo cáo để dán vào ChatGPT/Claude bên ngoài, không tích hợp AI trực tiếp) trong bản V4 cũ — giữ lại ở bản mới hay bỏ? Nếu giữ, có cần nêu rõ trong HS-03/HS-05 vì hiện chưa được nhắc tới.
19. Hạ tầng cloud cấp tỉnh cụ thể là nhà cung cấp nào (Viettel Cloud được nhắc tới thoáng qua trong HS-08 phần giám sát) — đã có thỏa thuận khung với Sở KH&CN chưa, hay vẫn đang chờ xác định?

### Nhóm 5 — Tổ chức & bàn giao
20. Việc một số chức năng đã ở trạng thái "Doing" với coder cụ thể (Hương, Hoàng) — đây có phải đội đang phát triển chính thức song song với quá trình chốt hồ sơ yêu cầu không? Nếu có, cần đồng bộ ngay: họ đang code trên nền tảng nào (Apps Script cũ hay kiến trúc mới theo HS-06/07/08)? Việc chốt yêu cầu chậm hơn tiến độ code sẽ tạo rủi ro phải làm lại.
21. Ai là người có thẩm quyền ký xác nhận trả lời cho Nhóm 2 và Nhóm 3 ở trên (vì đây là các quyết định ảnh hưởng kiến trúc, cần chốt bằng văn bản trước khi đơn vị triển khai bắt đầu thiết kế chi tiết, đúng tinh thần HS-00 mục I)?

---

## E. GHI CHÚ VỀ TỔ CHỨC TÀI LIỆU

Toàn bộ file tài liệu gốc (.docx, .xlsx, .md, .txt) từ thư mục `MTTQ/` và `MTTQ/OneDrive_2026-08-06/` đã được gom vào `docs/` (giữ nguyên bản gốc, không chỉnh sửa). Các bản .docx/.xlsx đã được trích xuất song song sang text/CSV (UTF-8) trong `docs/_converted/` để tiện tra cứu nhanh bằng công cụ text — không thay thế bản gốc.
