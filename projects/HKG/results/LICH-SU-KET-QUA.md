# Lịch sử kết quả chạy — HKG

> Gộp tự động ngày 22/12/2026 từ 31 file .md cũ (sắp theo thời gian). Tiêu đề mỗi mục là đường dẫn file gốc.


---

## results/ado-sync-buglist-20261202/NEW-ENTRIES-CLEAN.md

#### L-161 · [Họp không giấy] - Không tìm thấy thông tin người dùng khi tạo phiên họp do mới tạo — **CAO**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · ADO state: Ready For Test · Priority 2

**Tái hiện:** Thực hiện Tạo phiên họp mới điền 1 số thông tin phiên họp Lưu nháp Vào màn người dùng tạo người dùng mới Lưu thông tin người dùng và quay lại màn tạo phiên họp Sửa phiên họp vừa lưu, ở mục người tham gia, tìm người tham gia vừa tạo ở bước 4 Lỗi Không thấy thông tin Mong muốn Thấy thông tin vì đã tạo người dùng

**Mong đợi:** — (xem ADO)

**Thực tế:** — (xem ADO)

**Case:** `HKG_LT_8514` · nguồn sync ADO 02/12/2026

**ADO:** #8514 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8514

**Ghi chú sync:** Created 2026-10-28 bởi Ngô Hoài; assigned Bùi Hương. Đã log ADO nhưng chưa có trong BUG-LIST trước lượt này.

---

#### L-162 · [Quản lý phiên họp] Không hiển thị danh sách đối tượng khi mở chức năng tìm kiếm nâng cao tại Thành phần tham gia mặc định — **CAO**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · ADO state: Ready For Test · Priority 2

**Tái hiện:** Module: Quản lý phiên họp → Loại phiên họp → Sửa loại phiên họp Truy cập màn hình Quản lý phiên họp → Loại phiên họp. Chọn sửa một loại phiên họp bất kỳ. Tại mục Thành phần tham gia mặc định, click vào một trong các trường: Chủ trì, Thư ký, Người tham gia, Khách mời hoặc Người hỗ trợ. Chọn chức năng tìm kiếm nâng cao. Quan sát giao diện Thêm thành phần tham dự.

**Mong đợi:** Khi mở chức năng tìm kiếm nâng cao, hệ thống hiển thị đầy đủ danh sách đối tượng có thể lựa chọn. Người dùng có thể tìm kiếm theo từ khóa và lọc theo các tab Tất cả, Đơn vị, Nhóm. Người dùng có thể lựa chọn và thêm đối tượng vào đúng trường thành phần tham gia mặc định tương ứng.

**Thực tế:** Hệ thống mở panel Thêm thành phần tham dự. Tại tab Tất cả, danh sách đối tượng không hiển thị dữ liệu, chỉ hiển thị thông báo &quot;Không tìm thấy giá trị tương ứng&quot;. Người dùng không thể tìm kiếm và lựa chọn thành phần tham dự từ danh sách.

**Case:** `HKG_LT_8726` · nguồn sync ADO 02/12/2026

**ADO:** #8726 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8726

**Ghi chú sync:** Created 2026-11-19 bởi Phuong; assigned Huy Hoàng Phạm. Đã log ADO nhưng chưa có trong BUG-LIST trước lượt này.

---

#### L-163 · [Quản lý phiên họp] Sử dụng Checkbox không phù hợp với trường Chủ trì và Thư ký trong chức năng Thêm thành phần tham dự — **Trung bình**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · ADO state: Doing · Priority 3

**Tái hiện:** Module: Quản lý phiên họp → Tạo mới phiên họp → Thành phần tham dự Truy cập chức năng Tạo mới phiên họp. Tại mục Thành phần tham dự, nhấn nút thêm người tại trường Chủ trì hoặc Thư ký. Quan sát danh sách người dùng được hiển thị tại panel Thêm thành phần. Kiểm tra loại control được sử dụng để lựa chọn người dùng.

**Mong đợi:** Đối với trường Chủ trì và Thư ký: Sử dụng Radio Button hoặc cơ chế lựa chọn đơn (Single Select), đảm bảo mỗi trường chỉ được chọn tối đa một người. Đối với trường Người tham gia, Khách mời và Người hỗ trợ: Tiếp tục sử dụng Checkbox (Multiple Select) nếu nghiệp vụ cho phép lựa chọn nhiều người. Giao diện và hành vi lựa chọn cần nhất quán với quy tắc nghiệp vụ của từng loại thành phần tham dự.

**Thực tế:** Trường Chủ trì và Thư ký chỉ cho phép lựa chọn một người nhưng danh sách đối tượng lại sử dụng Checkbox (cho phép lựa chọn nhiều đối tượng), không phù hợp với quy tắc lựa chọn của hai trường này.

**Case:** `HKG_LT_8728` · nguồn sync ADO 02/12/2026

**ADO:** #8728 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8728

**Ghi chú sync:** Created 2026-11-19 bởi Phuong; assigned Huy Hoàng Phạm. Đã log ADO nhưng chưa có trong BUG-LIST trước lượt này.

---

#### L-164 · [Giấy mời họp] Label bị chồng lấn với Input/Dropdown tại các Popup công cụ soạn thảo — **Thấp**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · ADO state: Doing · Priority 4

**Tái hiện:** Module: Quản lý phiên họp → Giấy mời họp → Công cụ soạn thảo Truy cập chức năng Tạo mới giấy mời họp. Mở lần lượt các công cụ: Bảng → Chèn bảng. Phông chữ. Đoạn văn. Liên kết → Chèn siêu liên kết. Quan sát bố cục Label và các trường nhập liệu trong Popup.

**Mong đợi:** Label phải hiển thị rõ ràng phía trên Input/Dropdown tương ứng. Có khoảng cách hợp lý giữa Label và trường nhập liệu. Các trường nhập liệu không bị chồng lấn hoặc che khuất nội dung. Bố cục các Popup cần được hiển thị đồng nhất, đảm bảo dễ đọc và dễ thao tác.

**Thực tế:** Label của các trường bị chồng lấn lên Input/Dropdown hoặc hiển thị sát, đè lên đường viền của trường nhập liệu. Khoảng cách giữa Label và Input không đồng nhất, khiến giao diện bị lỗi bố cục và khó quan sát nội dung.

**Case:** `HKG_LT_8797` · nguồn sync ADO 02/12/2026

**ADO:** #8797 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8797

**Ghi chú sync:** Created 2026-11-26 bởi Phuong; assigned Huy Hoàng Phạm. Đã log ADO nhưng chưa có trong BUG-LIST trước lượt này.

---

#### L-165 · [Giấy mời họp] Dropdown hiển thị giá trị không hợp lệ (undefined0, undefined5) tại Popup Đoạn văn — **Thấp**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · ADO state: To Do · Priority 4

**Tái hiện:** Module: Quản lý phiên họp → Giấy mời họp → Công cụ soạn thảo → Đoạn văn Truy cập chức năng Tạo mới giấy mời họp. Chọn công cụ Đoạn văn. Quan sát các Dropdown tại tab Thụt lề và Khoảng cách.

**Mong đợi:** Các Dropdown phải hiển thị đúng giá trị và đơn vị tương ứng theo cấu hình định dạng văn bản. Không được xuất hiện các giá trị undefined hoặc dữ liệu không hợp lệ.

**Thực tế:** Một số Dropdown hiển thị giá trị không hợp lệ như 0undefined0 , 0undefined5 (theo nội dung hiển thị trên ảnh), thay vì giá trị định dạng có ý nghĩa.

**Case:** `HKG_LT_8798` · nguồn sync ADO 02/12/2026

**ADO:** #8798 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8798

**Ghi chú sync:** Created 2026-11-26 bởi Phuong; assigned Minh Nguy. Đã log ADO nhưng chưa có trong BUG-LIST trước lượt này.

---

#### L-166 · [Thư viện tài liệu] Không mở được file PDF trên thư viện tài liệu — **CAO**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · ADO state: Doing · Priority 2

**Tái hiện:** Module: Quản lý phiếu → Thư viện tài liệu Chức năng: Xem trước tài liệu PDF Mô tả lỗi: Khi người dùng nhấn vào một tài liệu có định dạng PDF trong thư viện để xem nội dung, hệ thống mở giao diện xem trước nhưng không hiển thị được nội dung tài liệu, thay vào đó hiển thị thông báo &quot;Không mở được tài liệu này.&quot; tái hiện: Truy cập chức năng Quản lý phiếu → Thư viện tài liệu. Mở thư mục có chứa tài liệu PDF. Nhấn chọn một file PDF (ví dụ: 06_NhomRieng_PhuLuc.pdf ). Quan sát giao diện xem trước tài liệu.

**Mong đợi:** Hệ thống tải và hiển thị đầy đủ nội dung file PDF trên giao diện xem trước. Trường hợp không thể xem trước, cần có thông báo lỗi rõ ràng và cung cấp phương án tải tài liệu về để xem.

**Thực tế:** Giao diện xem trước được mở nhưng nội dung PDF không hiển thị, hệ thống thông báo &quot;Không mở được tài liệu này.&quot;

**Case:** `HKG_LT_8803` · nguồn sync ADO 02/12/2026

**ADO:** #8803 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8803

**Ghi chú sync:** Created 2026-11-26 bởi Phuong; assigned Huy Hoàng Phạm. Đã log ADO nhưng chưa có trong BUG-LIST trước lượt này.

---

#### L-167 · [Biểu mẫu] Không hiển thị biểu mẫu PDF khi tạo giấy mời từ biểu mẫu — **CAO**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · ADO state: Ready For Test · Priority 2

**Tái hiện:** 1. Chức năng: Quản lý phiên họp → Giấy mời → Tạo mới từ biểu mẫu. 2. Mô tả lỗi: Tại màn hình tạo giấy mời, khi chọn chức năng Tạo mới từ biểu mẫu , hệ thống hiển thị danh sách các biểu mẫu hiện có. Tuy nhiên, danh sách chỉ hiển thị các biểu mẫu có loại mẫu là Word , không hiển thị các biểu mẫu có loại mẫu là PDF đã được cấu hình trong hệ thống. 3. tái hiện: Truy cập chức năng Quản lý phiên họp. Chọn một phiên họp bất kỳ. Tại mục Giấy mời, chọn Tạo mới từ biểu mẫu. Quan sát danh sách biểu mẫu được hiển thị. 4.

**Mong đợi:** Hệ thống hiển thị đầy đủ các biểu mẫu hợp lệ đã được cấu hình, bao gồm cả loại mẫu Word và PDF. Người dùng có thể lựa chọn biểu mẫu PDF để tạo giấy mời (nếu loại biểu mẫu này được hỗ trợ theo nghiệp vụ).

**Thực tế:** Chỉ hiển thị các biểu mẫu có loại mẫu Word. Không hiển thị các biểu mẫu có loại mẫu PDF, mặc dù các biểu mẫu PDF đã tồn tại trong danh sách quản lý biểu mẫu. 5.

**Case:** `HKG_LT_8821` · nguồn sync ADO 02/12/2026

**ADO:** #8821 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8821

**Ghi chú sync:** Created 2026-11-27 bởi Phuong; assigned Phuong. Đã log ADO nhưng chưa có trong BUG-LIST trước lượt này.

---

#### L-168 · [Biểu mẫu] Không hiển thị nội dung biểu mẫu PDF khi mở chức năng thiết kế — **CAO**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · ADO state: Ready For Test · Priority 2

**Tái hiện:** 1. Chức năng: Quản lý hệ thống → Biểu mẫu → Thiết kế biểu mẫu PDF. 2. Mô tả lỗi: Biểu mẫu PDF đã được tải lên và hiển thị nội dung bình thường khi mở chức năng xem trước. Tuy nhiên, khi người dùng mở chức năng thiết kế biểu mẫu, hệ thống không hiển thị nội dung PDF trên vùng thiết kế, mặc dù các trường thông tin cấu hình vẫn hiển thị ở thanh công cụ bên trái. 3. tái hiện: Truy cập Quản lý hệ thống → Biểu mẫu. Chọn biểu mẫu có định dạng PDF. Mở xem trước để kiểm tra nội dung biểu mẫu. Đóng xem trước và mở chức năng thiết kế biểu mẫu. Quan sát vùng thiết kế. 4.

**Mong đợi:** Khi mở chức năng thiết kế biểu mẫu PDF, hệ thống cần tải và hiển thị đầy đủ nội dung PDF trên vùng thiết kế, cho phép người dùng thao tác thiết kế, bố trí và liên kết các trường thông tin vào biểu mẫu theo chức năng được hỗ trợ.

**Thực tế:** Khi mở xem trước, file PDF hiển thị đầy đủ nội dung. Khi mở chức năng thiết kế, vùng thiết kế bị trắng, không hiển thị nội dung PDF. Danh sách các trường thông tin có thể thêm vẫn hiển thị ở thanh công cụ bên trái. 5.

**Case:** `HKG_LT_8822` · nguồn sync ADO 02/12/2026

**ADO:** #8822 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8822

**Ghi chú sync:** Created 2026-11-27 bởi Phuong; assigned Phuong. Đã log ADO nhưng chưa có trong BUG-LIST trước lượt này.

---

#### L-169 · [Phiên họp] Thực hiện chọn loại phòng họp có 3 thư ký A, B, C sau đó thực hiện kiểm tra hiển thị thư ký Lỗi: hệ thống mặc định chọn 3 thư ký A,B, C — **Trung bình**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · ADO state: Doing · Priority 3

**Tái hiện:** thực hiện: Thực hiện tạo loại phòng A có 3 thư ký A, B, C Thực hiện tạo phiên họp với loại phòng A

**Mong đợi:** Buộc người dùng phải chọn 1 trong 3 thư ký vì thư ký chỉ được chọn 1 người

**Thực tế:** Hệ thống hiển thị phiên họp với 3 thư ký A, B, C (Chi tiết video đính kèm) Buộc n

**Case:** `HKG_LT_8853` · nguồn sync ADO 02/12/2026

**ADO:** #8853 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8853

**Ghi chú sync:** Created 2026-11-30 bởi Trang Ly; assigned Huy Hoàng Phạm. Đã log ADO nhưng chưa có trong BUG-LIST trước lượt này.

---

#### L-170 · [Giấy mời] Trạng thái nút “Xác nhận chọn file” không đồng nhất khi mở thư mục bằng mũi tên và click trực tiếp vào thư mục — **CAO**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · ADO state: To Do · Priority 2

**Tái hiện:** Module: Tạo phiên họp → Giấy mời → Chọn từ thư viện tài liệu Truy cập chức năng Tạo phiên họp. Tại mục Giấy mời, chọn Chọn từ thư viện tài liệu . Click vào mũi tên bên trái thư mục để mở danh sách thư mục con. Quan sát nút Xác nhận chọn file . Click trực tiếp vào tên thư mục để mở thư mục đó. Quan sát lại trạng thái nút.

**Mong đợi:** Trạng thái hiển thị nút Xác nhận chọn file cần nhất quán giữa hai thao tác mở thư mục. Không nên phụ thuộc vào cách người dùng mở thư mục (click mũi tên hay click trực tiếp vào tên thư mục).

**Thực tế:** < như video> Khi mở thư mục con bằng cách click vào mũi tên bên trái, nút Xác nhận chọn file vẫn hiển thị. Khi click trực tiếp vào tên thư mục, nút Xác nhận chọn file biến mất.

**Case:** `HKG_LT_8856` · nguồn sync ADO 02/12/2026

**ADO:** #8856 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8856

**Ghi chú sync:** Created 2026-11-30 bởi Phuong; assigned Huy Hoàng Phạm. Đã log ADO nhưng chưa có trong BUG-LIST trước lượt này.

---

#### L-171 · [Phiên họp] Không thể tạo thư mục mới trong khu vực Cá nhân khi phiên họp đang diễn ra – API trả lỗi 500 — **CAO**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · ADO state: Doing · Priority 2

**Tái hiện:** Module: Phiên họp đang diễn ra → Tài liệu → Cá nhân Truy cập một phiên họp đang diễn ra bằng tài khoản Chủ trì. Tại khu vực Tài liệu, chọn tab Cá nhân . Click Thư mục mới . Nhập tên thư mục (ví dụ: 22 ). Click Tạo . Kiểm tra kết quả trên giao diện và Network.

**Mong đợi:** Hệ thống tạo thư mục mới thành công trong khu vực Cá nhân và hiển thị thư mục vừa tạo trong danh sách tài liệu. Thông tin kỹ thuật: Request Method: POST Status Code: 500 Internal Server Error API: .../api/meetings/.../personal-documents/folders Thời điểm ghi nhận: 01/12/2026.

**Thực tế:** Không tạo được thư mục mới. API tạo thư mục trả về 500 Internal Server Error (Method: POST). Thư mục không được tạo thành công.

**Case:** `HKG_LT_8865` · nguồn sync ADO 02/12/2026

**ADO:** #8865 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8865

**Ghi chú sync:** Created 2026-12-01 bởi Phuong; assigned Huy Hoàng Phạm. Đã log ADO nhưng chưa có trong BUG-LIST trước lượt này.

---

#### L-172 · [Phiên họp] Hiển thị sai tên và ảnh đại diện người phát biểu – hiển thị thông tin của Chủ trì thay vì Thư ký — **CAO**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · ADO state: Doing · Priority 2

**Tái hiện:** Module: Phiên họp đang diễn ra → Diễn biến Đăng nhập tài khoản A có vai trò Thư ký trong phiên họp và được phân quyền duyệt tài liệu. Đăng nhập tài khoản B (admin – Chủ trì) trên một trình duyệt khác. Tham gia cùng một phiên họp bằng cả hai tài khoản. Sử dụng tài khoản A để gửi nội dung phát biểu trong mục Diễn biến. Quan sát tên và ảnh đại diện hiển thị tại nội dung vừa gửi.

**Mong đợi:** Hệ thống phải hiển thị đúng tên và ảnh đại diện của tài khoản thực tế gửi nội dung phát biểu (tài khoản A – Thư ký).

**Thực tế:** <như video> Khi tài khoản A (Thư ký) phát biểu, hệ thống lại hiển thị tên và ảnh đại diện của tài khoản B (admin – Chủ trì), không đúng với tài khoản thực hiện thao tác.

**Case:** `HKG_LT_8867` · nguồn sync ADO 02/12/2026

**ADO:** #8867 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8867

**Ghi chú sync:** Created 2026-12-01 bởi Phuong; assigned Huy Hoàng Phạm. Đã log ADO nhưng chưa có trong BUG-LIST trước lượt này.

---

#### L-173 · [Phiên họp] Danh sách ghi chú chưa hiển thị thông tin người tạo, thời gian tạo và sắp xếp sai thứ tự — **Trung bình**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · ADO state: Doing · Priority 3

**Tái hiện:** Module: Phiên họp đang diễn ra → Ghi chú Truy cập một phiên họp đang diễn ra. Mở chức năng Ghi chú . Tạo nhiều ghi chú với nội dung khác nhau. Quan sát danh sách ghi chú sau khi tạo.

**Mong đợi:** Mỗi ghi chú cần hiển thị đầy đủ: Người tạo ghi chú. Thời gian tạo ghi chú. Nội dung ghi chú. Sắp xếp ghi chú theo thời gian tạo tăng dần: ghi chú cũ ở trên, ghi chú mới nhất ở dưới cùng .

**Thực tế:** Danh sách ghi chú không hiển thị thông tin người tạo ghi chú. Không hiển thị thời gian tạo ghi chú. Ghi chú mới nhất đang hiển thị ở trên cùng.

**Case:** `HKG_LT_8869` · nguồn sync ADO 02/12/2026

**ADO:** #8869 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8869

**Ghi chú sync:** Created 2026-12-01 bởi Phuong; assigned Huy Hoàng Phạm. Đã log ADO nhưng chưa có trong BUG-LIST trước lượt này.

---

#### L-174 · [Phiên họp] Vẫn cho phép thêm/sửa nội dung phát biểu sau khi đã kết thúc phát biểu — **CAO**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · ADO state: Doing · Priority 2

**Tái hiện:** Module: Phiên họp đang diễn ra → Diễn biến → Đăng ký phát biểu Đăng nhập bằng tài khoản người tham gia (ví dụ: Trang), không phải Chủ trì. Truy cập phiên họp đang diễn ra. Thực hiện đăng ký phát biểu và chờ Chủ trì duyệt. Trong khi phát biểu đang được duyệt, thực hiện thêm hoặc chỉnh sửa nội dung phát biểu. Sau khi Chủ trì cho phép phát biểu, thực hiện kết thúc phát biểu. Quan sát các nút thao tác trên nội dung phát biểu sau khi kết thúc.

**Mong đợi:** Khi phát biểu đang chờ duyệt: Không cho phép chỉnh sửa nội dung nếu chưa được duyệt (theo trạng thái hiện tại). Khi phát biểu đã được duyệt và đang diễn ra: Cho phép người tham gia thêm/sửa nội dung phát biểu. Khi phát biểu đã kết thúc: Ẩn các nút Thêm (+) và Sửa (✎) , không cho phép thêm hoặc chỉnh sửa nội dung phát biểu đã kết thúc.

**Thực tế:** <như video> Sau khi người tham gia kết thúc phát biểu, hệ thống vẫn hiển thị các nút Thêm (+) và Sửa (✎) trên nội dung phát biểu, cho phép người dùng tiếp tục thay đổi nội dung.

**Case:** `HKG_LT_8870` · nguồn sync ADO 02/12/2026

**ADO:** #8870 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8870

**Ghi chú sync:** Created 2026-12-01 bởi Phuong; assigned Huy Hoàng Phạm. Đã log ADO nhưng chưa có trong BUG-LIST trước lượt này.

---

#### L-175 · [Biểu quyết] Lỗi 403 Forbidden khi Chủ trì phiên họp (khác người tạo phiếu) thực hiện thao tác bắt đầu chạy phiếu biểu quyết — **CAO**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · ADO state: Doing · Priority 2

**Tái hiện:** Module: Biểu quyết / Phiên họp 1. Mô tả lỗi Khi một phiếu biểu quyết được tạo bởi người điều hành A, sau đó được thêm vào phiên họp do người khác (B) chủ trì. Khi B thực hiện thao tác &quot;Bắt đầu chạy phiếu&quot;, hệ thống hiển thị toast thông báo &quot;Rejected&quot; và request lên server bị trả về lỗi 403 Forbidden. 2. tái hiện Đăng nhập bằng tài khoản A (Người điều hành). Tạo mới một phiếu biểu quyết (ví dụ: nội dung &quot;a&quot;), trạng thái Hoạt động. Thêm phiếu biểu quyết này vào một phiên họp đang diễn ra. Đăng nhập bằng tài khoản B (Chủ trì phiên họp) và tham gia vào phiên họp chứa phiếu trên. Tại tab Biểu quyết, nhấn nút để Bắt đầu chạy phiếu (Start Voting). Quan sát kết quả trên giao diện và Network Tab. 3. Kết quả

**Mong đợi:** Người chủ trì phiên họp (B) và thư kí có quyền bắt đầu chạy bất kỳ phiếu biểu quyết nào thuộc phiên họp đó, bất kể ai là người tạo phiếu. Phiếu biểu quyết chuyển sang trạng thái đang bỏ phiếu và các thành viên có thể thực hiện bầu chọn. 4. Kết quả t

**Thực tế:** Giao diện hiển thị toast message: ❌ &quot;Rejected&quot;. Request API bị lỗi 403 Forbidden. Phiếu biểu quyết không thể được kích hoạt.

**Case:** `HKG_LT_8872` · nguồn sync ADO 02/12/2026

**ADO:** #8872 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8872

**Ghi chú sync:** Created 2026-12-01 bởi Phuong; assigned Huy Hoàng Phạm. Đã log ADO nhưng chưa có trong BUG-LIST trước lượt này.

---

#### L-176 · [ADO #8874] Ticket thiếu tiêu đề/mô tả (cần QA bổ sung trên ADO) — **CAO**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · ADO state: To Do · Priority 2

**Tái hiện:** — (xem ADO)

**Mong đợi:** — (xem ADO)

**Thực tế:** — (xem ADO)

**Case:** `HKG_LT_8874` · nguồn sync ADO 02/12/2026

**ADO:** #8874 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8874

**Ghi chú sync:** Created 2026-12-01 bởi Phuong; assigned —. Đã log ADO nhưng chưa có trong BUG-LIST trước lượt này.

**Cảnh báo:** Work item ADO chỉ có tiêu đề `[` và không có mô tả — có thể là ticket nháp/hỏng lúc log. Giữ trong sổ để không mất dấu; QA cần sửa tiêu đề + mô tả trên ADO hoặc đóng nếu trùng ticket khác.

---

#### L-177 · [Ủy quyền][Phiếu biểu quyết] B nhận ủy quyền từ A nhưng k được thao tác chạy phiếu biểu quyết — **CAO**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · ADO state: Doing · Priority 2

**Tái hiện:** Step: A tạo 1 phiếu biểu quyết do A là người điều hành, A tạo 1 phiên họp do A là chủ trì A k tham gia được nên ủy quyền cho B => B đồng ý tham gia thay A B cho chạy phiếu biểu quyết Actual: Báo lỗi 403, toast &quot; Reject&quot; Expect: Khi B đã nhận ủy quyền tham gia thay A thì được nhận toàn bộ quyền thao tác của A trong phiên. Vì nếu A k tham gia được, B k có quyền thao tác thì sẽ k được chạy phiếu biểu quyết, làm tê liệt luồng phiếu biểu quyết ( tương tự với các chức năng khác)

**Mong đợi:** — (xem ADO)

**Thực tế:** — (xem ADO)

**Case:** `HKG_LT_8875` · nguồn sync ADO 02/12/2026

**ADO:** #8875 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8875

**Ghi chú sync:** Created 2026-12-01 bởi Phuong; assigned Huy Hoàng Phạm. Đã log ADO nhưng chưa có trong BUG-LIST trước lượt này.

---

#### L-178 · [Phiếu biểu quyết] [Phiên họp] Không đổi trạng thái phiếu biểu quyết khi công bố phiên họp — **CAO**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · ADO state: Doing · Priority 2

**Tái hiện:** step: Trong lúc tạo phiên họp, thực hiện tạo mới phiểu biểu quyết ( khi đó phiếu chỉ được lưu nháp vì phiên chưa công bố) Thực hiện công bố phiên họp > bắt đầu chạy phiên họp. Actual: Mở phiếu biểu quyết thì phiếu vẫn đang là bản nháp , phải ra màn phiếu biểu quyết thực hiện đổi trạng thái expect: khi phiên họp đã Công bố thì phiếu phải đổi sang Hoạt động

**Mong đợi:** — (xem ADO)

**Thực tế:** — (xem ADO)

**Case:** `HKG_LT_8876` · nguồn sync ADO 02/12/2026

**ADO:** #8876 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8876

**Ghi chú sync:** Created 2026-12-01 bởi Phuong; assigned Huy Hoàng Phạm. Đã log ADO nhưng chưa có trong BUG-LIST trước lượt này.

---

#### L-179 · [Phiên họp] Thực hiện cấu hình đối tượng được truy cập vào tài liệu Lỗi: hiển thị người không được thêm vào phiên họp — **CAO**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · ADO state: Doing · Priority 2

**Tái hiện:** thực hiện: Thực hiện tạo phiên họp Tại tab Tài liệu Thực hiện tạo tài liệu Thực hiện cấu hình đối tượng được truy cập vào tài liệu

**Mong đợi:** chỉ hiện thị thành phần được tham dự vào phiên họp

**Thực tế:** Hiển thị đối tượng là toàn bộ user trên hệ thống

**Case:** `HKG_LT_8879` · nguồn sync ADO 02/12/2026

**ADO:** #8879 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8879

**Ghi chú sync:** Created 2026-12-01 bởi Trang Ly; assigned Huy Hoàng Phạm. Đã log ADO nhưng chưa có trong BUG-LIST trước lượt này.

---

#### L-180 · [Ủy quyền] A ủy quyền cho B, B chưa đồng ý nhưng hiển thị những người tham gia là 2 A — **CAO**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · ADO state: Doing · Priority 2

**Tái hiện:** Step: A uỷ quyền cho B, B chưa đồng ý Mở phiên lên xem có ai tham gia phiên Actual: hiển thị 2 tên A expect: chỉ hiển thị 1 tên A, khi B đã đồng ý thay A thì hiển thị B> A ( B là ng ủy quyền của A)

**Mong đợi:** — (xem ADO)

**Thực tế:** — (xem ADO)

**Case:** `HKG_LT_8880` · nguồn sync ADO 02/12/2026

**ADO:** #8880 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8880

**Ghi chú sync:** Created 2026-12-01 bởi Phuong; assigned Huy Hoàng Phạm. Đã log ADO nhưng chưa có trong BUG-LIST trước lượt này.

---

#### L-181 · [Phiên họp] Các phiên đã công bố k được xóa nhưng vẫn hiện nút xóa — **Trung bình**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · ADO state: Doing · Priority 3

**Tái hiện:** Step: 1, Mở Danh sách phiên họp > tìm phiên đã công bố 2, Click xóa phiên đó expect: ẩn nút xóa đi

**Mong đợi:** — (xem ADO)

**Thực tế:** — (xem ADO)

**Case:** `HKG_LT_8881` · nguồn sync ADO 02/12/2026

**ADO:** #8881 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8881

**Ghi chú sync:** Created 2026-12-01 bởi Phuong; assigned Huy Hoàng Phạm. Đã log ADO nhưng chưa có trong BUG-LIST trước lượt này.

---

#### L-182 · [Ủy quyền] Khi từ chối nhận ủy quyền tham gia phiên họp, popup có Label tiêu đề Modal "Lí do từ chối ủy quyền" bị lặp từ — **Thấp**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · ADO state: Doing · Priority 4

**Tái hiện:** Mô tả: Khi thực hiện thao tác &quot;Từ chối ủy quyền&quot;, popup modal hiển thị bị lỗi UI: Tiêu đề của modal và Label của ô nhập liệu đang giống hệt nhau (&quot;Lý do từ chối ủy quyền&quot;). Vị trí lỗi: Tiêu đề Modal (Header): Lý do từ chối ủy quyền Label input field: Lý do từ chối ủy quyền * Kết quả mong đợi Tiêu đề Modal nên là hành động hoặc trạng thái, ví dụ: &quot;Từ chối ủy quyền&quot; hoặc &quot;Xác nhận từ chối&quot;. Label input mới là nội dung chi tiết: *&quot;Lý do từ chối ủy quyền &quot;.

**Mong đợi:** — (xem ADO)

**Thực tế:** — (xem ADO)

**Case:** `HKG_LT_8889` · nguồn sync ADO 02/12/2026

**ADO:** #8889 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint%2034-2026%20form%2017-8%20to%2021-8?workitem=8889

**Ghi chú sync:** Created 2026-12-02 bởi Phuong; assigned Huy Hoàng Phạm. Đã log ADO nhưng chưa có trong BUG-LIST trước lượt này.

---


---

## results/ado-sync-buglist-20261202/NEW-ENTRIES.md

#### L-161 · [Họp không giấy] - Không tìm thấy thông tin người dùng khi tạo phiên họp do mới tạo — **CAO**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · trạng thái ADO: Ready For Test · Priority 2

**Tái hiện:** Thực hiện
 - Tạo phiên họp mới
- điền 1 số thông tin phiên họp
- Lưu nháp
- Vào màn người dùng tạo người dùng mới
- Lưu thông tin người dùng và quay lại màn tạo phiên họp
- Sửa phiên họp vừa lưu, ở mục người tham gia, tìm người tham gia vừa tạo ở bước 4
 Lỗi
 Không thấy thông tin
 Mong muốn
 Thấy thông tin vì đã tạo người dùng

**Mong đợi:** — (xem ADO)

**Thực tế:** — (xem ADO)

**Case:** `—` (chưa gắn case; đối soát testcase sau)

**ADO:** #8514 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint 34-2026 form 17-8 to 21-8?workitem=8514

**Ghi chú sync:** Created 2026-10-28 bởi Ngô Hoài; assigned Bùi Hương. Ticket đã log trên ADO nhưng chưa có trong sổ BUG-LIST.

---

#### L-162 · [Quản lý phiên họp] Không hiển thị danh sách đối tượng khi mở chức năng tìm kiếm nâng cao tại Thành phần tham gia mặc định — **CAO**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · trạng thái ADO: Ready For Test · Priority 2

**Tái hiện:** - Truy cập màn hình Quản lý phiên họp → Loại phiên họp. - Chọn sửa một loại phiên họp bất kỳ. - Tại mục Thành phần tham gia mặc định, click vào một trong các trường: Chủ trì, Thư ký, Người tham gia, Khách mời hoặc Người hỗ trợ. - Chọn chức năng tìm kiếm nâng cao. - Quan sát giao diện Thêm thành phần tham dự. Actual Result: - Hệ thống mở panel Thêm thành phần tham dự. - Tại tab Tất cả, danh sách đối tượng không hiển thị dữ liệu, chỉ hiển thị thông báo "Không tìm thấy giá trị tương ứng". - Người dùng không thể tìm kiếm và lựa chọn thành phần tham dự từ danh sách. Expected Result: - Khi mở chức năng tìm kiếm nâng cao, hệ thống hiển thị đầy đủ danh sách đối tượng có thể lựa chọn. - Người dùng có thể tìm kiếm theo từ khóa và lọc theo các tab Tất cả, Đơn vị, Nhóm. - Người dùng có thể lựa chọn và thêm đối tượng vào đúng trường thành phần tham gia mặc định tương ứng.

**Mong đợi:** Result: - Khi mở chức năng tìm kiếm nâng cao, hệ thống hiển thị đầy đủ danh sách đối tượng có thể lựa chọn. - Người dùng có thể tìm kiếm theo từ khóa và lọc theo các tab Tất cả, Đơn vị, Nhóm. - Người dùng có thể lựa chọn và thêm đối tượng vào đúng trường thành phần tham gia mặc định tương ứng.

**Thực tế:** Result: - Hệ thống mở panel Thêm thành phần tham dự. - Tại tab Tất cả, danh sách đối tượng không hiển thị dữ liệu, chỉ hiển thị thông báo "Không tìm thấy giá trị tương ứng". - Người dùng không thể tìm kiếm và lựa chọn thành phần tham dự từ danh sách. Expected Result: - Khi mở chức năng tìm kiếm nâng cao, hệ thống hiển thị đầy đủ danh sách đối tượng có thể lựa chọn. - Người dùng có thể tìm kiếm theo từ khóa và lọc theo các tab Tất cả, Đơn vị, Nhóm. - Người dùng có thể lựa chọn và thêm đối tượng vào đúng trường thành phần tham gia mặc định tương ứng.

**Case:** `—` (chưa gắn case; đối soát testcase sau)

**ADO:** #8726 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint 34-2026 form 17-8 to 21-8?workitem=8726

**Ghi chú sync:** Created 2026-11-19 bởi Phuong; assigned Huy Hoàng Phạm. Ticket đã log trên ADO nhưng chưa có trong sổ BUG-LIST.

---

#### L-163 · [Quản lý phiên họp] Sử dụng Checkbox không phù hợp với trường Chủ trì và Thư ký trong chức năng Thêm thành phần tham dự — **Trung bình**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · trạng thái ADO: Doing · Priority 3

**Tái hiện:** - Truy cập chức năng Tạo mới phiên họp. - Tại mục Thành phần tham dự, nhấn nút thêm người tại trường Chủ trì hoặc Thư ký. - Quan sát danh sách người dùng được hiển thị tại panel Thêm thành phần. - Kiểm tra loại control được sử dụng để lựa chọn người dùng. Actual Result: Trường Chủ trì và Thư ký chỉ cho phép lựa chọn một người nhưng danh sách đối tượng lại sử dụng Checkbox (cho phép lựa chọn nhiều đối tượng), không phù hợp với quy tắc lựa chọn của hai trường này. Expected Result: - Đối với trường Chủ trì và Thư ký: Sử dụng Radio Button hoặc cơ chế lựa chọn đơn (Single Select), đảm bảo mỗi trường chỉ được chọn tối đa một người. - Đối với trường Người tham gia, Khách mời và Người hỗ trợ: Tiếp tục sử dụng Checkbox (Multiple Select) nếu nghiệp vụ cho phép lựa chọn nhiều người. - Giao diện và hành vi lựa chọn cần nhất quán với quy tắc nghiệp vụ của từng loại thành phần tham dự.

**Mong đợi:** Result: - Đối với trường Chủ trì và Thư ký: Sử dụng Radio Button hoặc cơ chế lựa chọn đơn (Single Select), đảm bảo mỗi trường chỉ được chọn tối đa một người. - Đối với trường Người tham gia, Khách mời và Người hỗ trợ: Tiếp tục sử dụng Checkbox (Multiple Select) nếu nghiệp vụ cho phép lựa chọn nhiều người. - Giao diện và hành vi lựa chọn cần nhất quán với quy tắc nghiệp vụ của từng loại thành phần tham dự.

**Thực tế:** Result: Trường Chủ trì và Thư ký chỉ cho phép lựa chọn một người nhưng danh sách đối tượng lại sử dụng Checkbox (cho phép lựa chọn nhiều đối tượng), không phù hợp với quy tắc lựa chọn của hai trường này. Expected Result: - Đối với trường Chủ trì và Thư ký: Sử dụng Radio Button hoặc cơ chế lựa chọn đơn (Single Select), đảm bảo mỗi trường chỉ được chọn tối đa một người. - Đối với trường Người tham gia, Khách mời và Người hỗ trợ: Tiếp tục sử dụng Checkbox (Multiple Select) nếu nghiệp vụ cho phép lựa chọn nhiều người. - Giao diện và hành vi lựa chọn cần nhất quán với quy tắc nghiệp vụ của từng loại thành phần tham dự.

**Case:** `—` (chưa gắn case; đối soát testcase sau)

**ADO:** #8728 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint 34-2026 form 17-8 to 21-8?workitem=8728

**Ghi chú sync:** Created 2026-11-19 bởi Phuong; assigned Huy Hoàng Phạm. Ticket đã log trên ADO nhưng chưa có trong sổ BUG-LIST.

---

#### L-164 · [Giấy mời họp] Label bị chồng lấn với Input/Dropdown tại các Popup công cụ soạn thảo — **Thấp**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · trạng thái ADO: Doing · Priority 4

**Tái hiện:** - Truy cập chức năng Tạo mới giấy mời họp. - Mở lần lượt các công cụ: - Bảng → Chèn bảng. - Phông chữ. - Đoạn văn. - Liên kết → Chèn siêu liên kết. - Quan sát bố cục Label và các trường nhập liệu trong Popup. Actual Result: Label của các trường bị chồng lấn lên Input/Dropdown hoặc hiển thị sát, đè lên đường viền của trường nhập liệu. Khoảng cách giữa Label và Input không đồng nhất, khiến giao diện bị lỗi bố cục và khó quan sát nội dung. Expected Result: - Label phải hiển thị rõ ràng phía trên Input/Dropdown tương ứng. - Có khoảng cách hợp lý giữa Label và trường nhập liệu. - Các trường nhập liệu không bị chồng lấn hoặc che khuất nội dung. - Bố cục các Popup cần được hiển thị đồng nhất, đảm bảo dễ đọc và dễ thao tác.

**Mong đợi:** Result: - Label phải hiển thị rõ ràng phía trên Input/Dropdown tương ứng. - Có khoảng cách hợp lý giữa Label và trường nhập liệu. - Các trường nhập liệu không bị chồng lấn hoặc che khuất nội dung. - Bố cục các Popup cần được hiển thị đồng nhất, đảm bảo dễ đọc và dễ thao tác.

**Thực tế:** Result: Label của các trường bị chồng lấn lên Input/Dropdown hoặc hiển thị sát, đè lên đường viền của trường nhập liệu. Khoảng cách giữa Label và Input không đồng nhất, khiến giao diện bị lỗi bố cục và khó quan sát nội dung. Expected Result: - Label phải hiển thị rõ ràng phía trên Input/Dropdown tương ứng. - Có khoảng cách hợp lý giữa Label và trường nhập liệu. - Các trường nhập liệu không bị chồng lấn hoặc che khuất nội dung. - Bố cục các Popup cần được hiển thị đồng nhất, đảm bảo dễ đọc và dễ thao tác.

**Case:** `—` (chưa gắn case; đối soát testcase sau)

**ADO:** #8797 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint 34-2026 form 17-8 to 21-8?workitem=8797

**Ghi chú sync:** Created 2026-11-26 bởi Phuong; assigned Huy Hoàng Phạm. Ticket đã log trên ADO nhưng chưa có trong sổ BUG-LIST.

---

#### L-165 · [Giấy mời họp] Dropdown hiển thị giá trị không hợp lệ (undefined0, undefined5) tại Popup Đoạn văn — **Thấp**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · trạng thái ADO: To Do · Priority 4

**Tái hiện:** - Truy cập chức năng Tạo mới giấy mời họp. - Chọn công cụ Đoạn văn. - Quan sát các Dropdown tại tab Thụt lề và Khoảng cách. Actual Result: Một số Dropdown hiển thị giá trị không hợp lệ như 0undefined0 , 0undefined5 (theo nội dung hiển thị trên ảnh), thay vì giá trị định dạng có ý nghĩa. Expected Result: Các Dropdown phải hiển thị đúng giá trị và đơn vị tương ứng theo cấu hình định dạng văn bản. Không được xuất hiện các giá trị undefined hoặc dữ liệu không hợp lệ.

**Mong đợi:** Result: Các Dropdown phải hiển thị đúng giá trị và đơn vị tương ứng theo cấu hình định dạng văn bản. Không được xuất hiện các giá trị undefined hoặc dữ liệu không hợp lệ.

**Thực tế:** Result: Một số Dropdown hiển thị giá trị không hợp lệ như 0undefined0 , 0undefined5 (theo nội dung hiển thị trên ảnh), thay vì giá trị định dạng có ý nghĩa. Expected Result: Các Dropdown phải hiển thị đúng giá trị và đơn vị tương ứng theo cấu hình định dạng văn bản. Không được xuất hiện các giá trị undefined hoặc dữ liệu không hợp lệ.

**Case:** `—` (chưa gắn case; đối soát testcase sau)

**ADO:** #8798 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint 34-2026 form 17-8 to 21-8?workitem=8798

**Ghi chú sync:** Created 2026-11-26 bởi Phuong; assigned Minh Nguy. Ticket đã log trên ADO nhưng chưa có trong sổ BUG-LIST.

---

#### L-166 · [Thư viện tài liệu] Không mở được file PDF trên thư viện tài liệu — **CAO**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · trạng thái ADO: Doing · Priority 2

**Tái hiện:** - Truy cập chức năng Quản lý phiếu → Thư viện tài liệu. - Mở thư mục có chứa tài liệu PDF. - Nhấn chọn một file PDF (ví dụ: 06_NhomRieng_PhuLuc.pdf ). - Quan sát giao diện xem trước tài liệu. Kết quả thực tế: Giao diện xem trước được mở nhưng nội dung PDF không hiển thị, hệ thống thông báo "Không mở được tài liệu này." Kết quả mong muốn: Hệ thống tải và hiển thị đầy đủ nội dung file PDF trên giao diện xem trước. Trường hợp không thể xem trước, cần có thông báo lỗi rõ ràng và cung cấp phương án tải tài liệu về để xem.

**Mong đợi:** — (xem ADO)

**Thực tế:** Giao diện xem trước được mở nhưng nội dung PDF không hiển thị, hệ thống thông báo "Không mở được tài liệu này." Kết quả mong muốn: Hệ thống tải và hiển thị đầy đủ nội dung file PDF trên giao diện xem trước. Trường hợp không thể xem trước, cần có thông báo lỗi rõ ràng và cung cấp phương án tải tài liệu về để xem.

**Case:** `—` (chưa gắn case; đối soát testcase sau)

**ADO:** #8803 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint 34-2026 form 17-8 to 21-8?workitem=8803

**Ghi chú sync:** Created 2026-11-26 bởi Phuong; assigned Huy Hoàng Phạm. Ticket đã log trên ADO nhưng chưa có trong sổ BUG-LIST.

---

#### L-167 · [Biểu mẫu] Không hiển thị biểu mẫu PDF khi tạo giấy mời từ biểu mẫu — **CAO**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · trạng thái ADO: Ready For Test · Priority 2

**Tái hiện:** 1. Chức năng: Quản lý phiên họp → Giấy mời → Tạo mới từ biểu mẫu.
 2. Mô tả lỗi:
 Tại màn hình tạo giấy mời, khi chọn chức năng Tạo mới từ biểu mẫu , hệ thống hiển thị danh sách các biểu mẫu hiện có. Tuy nhiên, danh sách chỉ hiển thị các biểu mẫu có loại mẫu là Word , không hiển thị các biểu mẫu có loại mẫu là PDF đã được cấu hình trong hệ thống.
 3. Các bước tái hiện:
 - Truy cập chức năng Quản l…

**Mong đợi:** — (xem ADO)

**Thực tế:** — (xem ADO)

**Case:** `—` (chưa gắn case; đối soát testcase sau)

**ADO:** #8821 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint 34-2026 form 17-8 to 21-8?workitem=8821

**Ghi chú sync:** Created 2026-11-27 bởi Phuong; assigned Phuong. Ticket đã log trên ADO nhưng chưa có trong sổ BUG-LIST.

---

#### L-168 · [Biểu mẫu] Không hiển thị nội dung biểu mẫu PDF khi mở chức năng thiết kế — **CAO**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · trạng thái ADO: Ready For Test · Priority 2

**Tái hiện:** 1. Chức năng: Quản lý hệ thống → Biểu mẫu → Thiết kế biểu mẫu PDF.
 2. Mô tả lỗi:
 Biểu mẫu PDF đã được tải lên và hiển thị nội dung bình thường khi mở chức năng xem trước. Tuy nhiên, khi người dùng mở chức năng thiết kế biểu mẫu, hệ thống không hiển thị nội dung PDF trên vùng thiết kế, mặc dù các trường thông tin cấu hình vẫn hiển thị ở thanh công cụ bên trái.
 3. Các bước tái hiện:
 - Truy cập Q…

**Mong đợi:** — (xem ADO)

**Thực tế:** — (xem ADO)

**Case:** `—` (chưa gắn case; đối soát testcase sau)

**ADO:** #8822 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint 34-2026 form 17-8 to 21-8?workitem=8822

**Ghi chú sync:** Created 2026-11-27 bởi Phuong; assigned Phuong. Ticket đã log trên ADO nhưng chưa có trong sổ BUG-LIST.

---

#### L-169 · [Phiên họp] Thực hiện chọn loại phòng họp có 3 thư ký A, B, C sau đó thực hiện kiểm tra hiển thị thư ký Lỗi: hệ thống mặc định chọn 3 thư ký A,B, C — **Trung bình**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · trạng thái ADO: Doing · Priority 3

**Tái hiện:** thực hiện: - Thực hiện tạo loại phòng A có 3 thư ký A, B, C - Thực hiện tạo phiên họp với loại phòng A Kết quả thực tế: Hệ thống hiển thị phiên họp với 3 thư ký A, B, C (Chi tiết video đính kèm) Mong muốn: Buộc người dùng phải chọn 1 trong 3 thư ký vì thư ký chỉ được chọn 1 người

**Mong đợi:** — (xem ADO)

**Thực tế:** Hệ thống hiển thị phiên họp với 3 thư ký A, B, C (Chi tiết video đính kèm) Mong muốn: Buộc người dùng phải chọn 1 trong 3 thư ký vì thư ký chỉ được chọn 1 người

**Case:** `—` (chưa gắn case; đối soát testcase sau)

**ADO:** #8853 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint 34-2026 form 17-8 to 21-8?workitem=8853

**Ghi chú sync:** Created 2026-11-30 bởi Trang Ly; assigned Huy Hoàng Phạm. Ticket đã log trên ADO nhưng chưa có trong sổ BUG-LIST.

---

#### L-170 · [Giấy mời] Trạng thái nút “Xác nhận chọn file” không đồng nhất khi mở thư mục bằng mũi tên và click trực tiếp vào thư mục — **CAO**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · trạng thái ADO: To Do · Priority 2

**Tái hiện:** - Truy cập chức năng Tạo phiên họp. - Tại mục Giấy mời, chọn Chọn từ thư viện tài liệu . - Click vào mũi tên bên trái thư mục để mở danh sách thư mục con. - Quan sát nút Xác nhận chọn file . - Click trực tiếp vào tên thư mục để mở thư mục đó. - Quan sát lại trạng thái nút. Actual Result: < như video> - Khi mở thư mục con bằng cách click vào mũi tên bên trái, nút Xác nhận chọn file vẫn hiển thị. - Khi click trực tiếp vào tên thư mục, nút Xác nhận chọn file biến mất. Expected Result: Trạng thái hiển thị nút Xác nhận chọn file cần nhất quán giữa hai thao tác mở thư mục. Không nên phụ thuộc vào cách người dùng mở thư mục (click mũi tên hay click trực tiếp vào tên thư mục).

**Mong đợi:** Result: Trạng thái hiển thị nút Xác nhận chọn file cần nhất quán giữa hai thao tác mở thư mục. Không nên phụ thuộc vào cách người dùng mở thư mục (click mũi tên hay click trực tiếp vào tên thư mục).

**Thực tế:** Result: < như video> - Khi mở thư mục con bằng cách click vào mũi tên bên trái, nút Xác nhận chọn file vẫn hiển thị. - Khi click trực tiếp vào tên thư mục, nút Xác nhận chọn file biến mất. Expected Result: Trạng thái hiển thị nút Xác nhận chọn file cần nhất quán giữa hai thao tác mở thư mục. Không nên phụ thuộc vào cách người dùng mở thư mục (click mũi tên hay click trực tiếp vào tên thư mục).

**Case:** `—` (chưa gắn case; đối soát testcase sau)

**ADO:** #8856 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint 34-2026 form 17-8 to 21-8?workitem=8856

**Ghi chú sync:** Created 2026-11-30 bởi Phuong; assigned Huy Hoàng Phạm. Ticket đã log trên ADO nhưng chưa có trong sổ BUG-LIST.

---

#### L-171 · [Phiên họp] Không thể tạo thư mục mới trong khu vực Cá nhân khi phiên họp đang diễn ra – API trả lỗi 500 — **CAO**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · trạng thái ADO: Doing · Priority 2

**Tái hiện:** - Truy cập một phiên họp đang diễn ra bằng tài khoản Chủ trì. - Tại khu vực Tài liệu, chọn tab Cá nhân . - Click Thư mục mới . - Nhập tên thư mục (ví dụ: 22 ). - Click Tạo . - Kiểm tra kết quả trên giao diện và Network. Actual Result: - Không tạo được thư mục mới. - API tạo thư mục trả về 500 Internal Server Error (Method: POST). - Thư mục không được tạo thành công. - Expected Result: Hệ thống tạo thư mục mới thành công trong khu vực Cá nhân và hiển thị thư mục vừa tạo trong danh sách tài liệu. Thông tin kỹ thuật: - Request Method: POST - Status Code: 500 Internal Server Error - API: .../api/meetings/.../personal-documents/folders - Thời điểm ghi nhận: 01/12/2026.

**Mong đợi:** Result: Hệ thống tạo thư mục mới thành công trong khu vực Cá nhân và hiển thị thư mục vừa tạo trong danh sách tài liệu. Thông tin kỹ thuật: - Request Method: POST - Status Code: 500 Internal Server Error - API: .../api/meetings/.../personal-documents/folders - Thời điểm ghi nhận: 01/12/2026.

**Thực tế:** Result: - Không tạo được thư mục mới. - API tạo thư mục trả về 500 Internal Server Error (Method: POST). - Thư mục không được tạo thành công. - Expected Result: Hệ thống tạo thư mục mới thành công trong khu vực Cá nhân và hiển thị thư mục vừa tạo trong danh sách tài liệu. Thông tin kỹ thuật: - Request Method: POST - Status Code: 500 Internal Server Error - API: .../api/meetings/.../personal-documents/folders - Thời điểm ghi nhận: 01/12/2026.

**Case:** `—` (chưa gắn case; đối soát testcase sau)

**ADO:** #8865 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint 34-2026 form 17-8 to 21-8?workitem=8865

**Ghi chú sync:** Created 2026-12-01 bởi Phuong; assigned Huy Hoàng Phạm. Ticket đã log trên ADO nhưng chưa có trong sổ BUG-LIST.

---

#### L-172 · [Phiên họp] Hiển thị sai tên và ảnh đại diện người phát biểu – hiển thị thông tin của Chủ trì thay vì Thư ký — **CAO**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · trạng thái ADO: Doing · Priority 2

**Tái hiện:** - Đăng nhập tài khoản A có vai trò Thư ký trong phiên họp và được phân quyền duyệt tài liệu. - Đăng nhập tài khoản B (admin – Chủ trì) trên một trình duyệt khác. - Tham gia cùng một phiên họp bằng cả hai tài khoản. - Sử dụng tài khoản A để gửi nội dung phát biểu trong mục Diễn biến. - Quan sát tên và ảnh đại diện hiển thị tại nội dung vừa gửi. Actual Result: <như video> Khi tài khoản A (Thư ký) phát biểu, hệ thống lại hiển thị tên và ảnh đại diện của tài khoản B (admin – Chủ trì), không đúng với tài khoản thực hiện thao tác. Expected Result: Hệ thống phải hiển thị đúng tên và ảnh đại diện của tài khoản thực tế gửi nội dung phát biểu (tài khoản A – Thư ký).

**Mong đợi:** Result: Hệ thống phải hiển thị đúng tên và ảnh đại diện của tài khoản thực tế gửi nội dung phát biểu (tài khoản A – Thư ký).

**Thực tế:** Result: <như video> Khi tài khoản A (Thư ký) phát biểu, hệ thống lại hiển thị tên và ảnh đại diện của tài khoản B (admin – Chủ trì), không đúng với tài khoản thực hiện thao tác. Expected Result: Hệ thống phải hiển thị đúng tên và ảnh đại diện của tài khoản thực tế gửi nội dung phát biểu (tài khoản A – Thư ký).

**Case:** `—` (chưa gắn case; đối soát testcase sau)

**ADO:** #8867 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint 34-2026 form 17-8 to 21-8?workitem=8867

**Ghi chú sync:** Created 2026-12-01 bởi Phuong; assigned Huy Hoàng Phạm. Ticket đã log trên ADO nhưng chưa có trong sổ BUG-LIST.

---

#### L-173 · [Phiên họp] Danh sách ghi chú chưa hiển thị thông tin người tạo, thời gian tạo và sắp xếp sai thứ tự — **Trung bình**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · trạng thái ADO: Doing · Priority 3

**Tái hiện:** - Truy cập một phiên họp đang diễn ra. - Mở chức năng Ghi chú . - Tạo nhiều ghi chú với nội dung khác nhau. - Quan sát danh sách ghi chú sau khi tạo. Actual Result: - Danh sách ghi chú không hiển thị thông tin người tạo ghi chú. - Không hiển thị thời gian tạo ghi chú. - Ghi chú mới nhất đang hiển thị ở trên cùng. Expected Result: - Mỗi ghi chú cần hiển thị đầy đủ: - Người tạo ghi chú. - Thời gian tạo ghi chú. - Nội dung ghi chú. - Sắp xếp ghi chú theo thời gian tạo tăng dần: ghi chú cũ ở trên, ghi chú mới nhất ở dưới cùng .

**Mong đợi:** Result: - Mỗi ghi chú cần hiển thị đầy đủ: - Người tạo ghi chú. - Thời gian tạo ghi chú. - Nội dung ghi chú. - Sắp xếp ghi chú theo thời gian tạo tăng dần: ghi chú cũ ở trên, ghi chú mới nhất ở dưới cùng .

**Thực tế:** Result: - Danh sách ghi chú không hiển thị thông tin người tạo ghi chú. - Không hiển thị thời gian tạo ghi chú. - Ghi chú mới nhất đang hiển thị ở trên cùng. Expected Result: - Mỗi ghi chú cần hiển thị đầy đủ: - Người tạo ghi chú. - Thời gian tạo ghi chú. - Nội dung ghi chú. - Sắp xếp ghi chú theo thời gian tạo tăng dần: ghi chú cũ ở trên, ghi chú mới nhất ở dưới cùng .

**Case:** `—` (chưa gắn case; đối soát testcase sau)

**ADO:** #8869 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint 34-2026 form 17-8 to 21-8?workitem=8869

**Ghi chú sync:** Created 2026-12-01 bởi Phuong; assigned Huy Hoàng Phạm. Ticket đã log trên ADO nhưng chưa có trong sổ BUG-LIST.

---

#### L-174 · [Phiên họp] Vẫn cho phép thêm/sửa nội dung phát biểu sau khi đã kết thúc phát biểu — **CAO**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · trạng thái ADO: Doing · Priority 2

**Tái hiện:** - Đăng nhập bằng tài khoản người tham gia (ví dụ: Trang), không phải Chủ trì. - Truy cập phiên họp đang diễn ra. - Thực hiện đăng ký phát biểu và chờ Chủ trì duyệt. - Trong khi phát biểu đang được duyệt, thực hiện thêm hoặc chỉnh sửa nội dung phát biểu. - Sau khi Chủ trì cho phép phát biểu, thực hiện kết thúc phát biểu. - Quan sát các nút thao tác trên nội dung phát biểu sau khi kết thúc. Actual Result: <như video> Sau khi người tham gia kết thúc phát biểu, hệ thống vẫn hiển thị các nút Thêm (+) và Sửa (✎) trên nội dung phát biểu, cho phép người dùng tiếp tục thay đổi nội dung. Expected Result: - Khi phát biểu đang chờ duyệt: Không cho phép chỉnh sửa nội dung nếu chưa được duyệt (theo trạng thái hiện tại). - Khi phát biểu đã được duyệt và đang diễn ra: Cho phép người tham gia thêm/sửa nội dung phát biểu. - Khi phát biểu đã kết thúc: Ẩn các nút Thêm (+) và Sửa (✎) , không cho phép thêm hoặc chỉnh sửa nội dung phát biểu đã kết thúc.

**Mong đợi:** Result: - Khi phát biểu đang chờ duyệt: Không cho phép chỉnh sửa nội dung nếu chưa được duyệt (theo trạng thái hiện tại). - Khi phát biểu đã được duyệt và đang diễn ra: Cho phép người tham gia thêm/sửa nội dung phát biểu. - Khi phát biểu đã kết thúc: Ẩn các nút Thêm (+) và Sửa (✎) , không cho phép thêm hoặc chỉnh sửa nội dung phát biểu đã kết thúc.

**Thực tế:** Result: <như video> Sau khi người tham gia kết thúc phát biểu, hệ thống vẫn hiển thị các nút Thêm (+) và Sửa (✎) trên nội dung phát biểu, cho phép người dùng tiếp tục thay đổi nội dung. Expected Result: - Khi phát biểu đang chờ duyệt: Không cho phép chỉnh sửa nội dung nếu chưa được duyệt (theo trạng thái hiện tại). - Khi phát biểu đã được duyệt và đang diễn ra: Cho phép người tham gia thêm/sửa nội dung phát biểu. - Khi phát biểu đã kết thúc: Ẩn các nút Thêm (+) và Sửa (✎) , không cho phép thêm hoặc chỉnh sửa nội dung phát biểu đã kết thúc.

**Case:** `—` (chưa gắn case; đối soát testcase sau)

**ADO:** #8870 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint 34-2026 form 17-8 to 21-8?workitem=8870

**Ghi chú sync:** Created 2026-12-01 bởi Phuong; assigned Huy Hoàng Phạm. Ticket đã log trên ADO nhưng chưa có trong sổ BUG-LIST.

---

#### L-175 · [Biểu quyết] Lỗi 403 Forbidden khi Chủ trì phiên họp (khác người tạo phiếu) thực hiện thao tác bắt đầu chạy phiếu biểu quyết — **CAO**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · trạng thái ADO: Doing · Priority 2

**Tái hiện:** Module: Biểu quyết / Phiên họp

 1. Mô tả lỗi

 Khi một phiếu biểu quyết được tạo bởi người điều hành A, sau đó được thêm vào phiên họp do người khác (B) chủ trì. Khi B thực hiện thao tác "Bắt đầu chạy phiếu", hệ thống hiển thị toast thông báo "Rejected" và request lên server bị trả về lỗi 403 Forbidden.

 2. Các bước tái hiện

 Đăng nhập bằng tài khoản A (Người điều hành).

 Tạo mới một phiếu biể…

**Mong đợi:** — (xem ADO)

**Thực tế:** — (xem ADO)

**Case:** `—` (chưa gắn case; đối soát testcase sau)

**ADO:** #8872 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint 34-2026 form 17-8 to 21-8?workitem=8872

**Ghi chú sync:** Created 2026-12-01 bởi Phuong; assigned Huy Hoàng Phạm. Ticket đã log trên ADO nhưng chưa có trong sổ BUG-LIST.

---

#### L-176 · [ — **CAO**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · trạng thái ADO: To Do · Priority 2

**Tái hiện:** — (xem mô tả trên ADO)

**Mong đợi:** — (xem ADO)

**Thực tế:** — (xem ADO)

**Case:** `—` (chưa gắn case; đối soát testcase sau)

**ADO:** #8874 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint 34-2026 form 17-8 to 21-8?workitem=8874

**Ghi chú sync:** Created 2026-12-01 bởi Phuong; assigned —. Ticket đã log trên ADO nhưng chưa có trong sổ BUG-LIST.

---

#### L-177 · [Ủy quyền][Phiếu biểu quyết] B nhận ủy quyền từ A nhưng k được thao tác chạy phiếu biểu quyết — **CAO**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · trạng thái ADO: Doing · Priority 2

**Tái hiện:** Step:
 - A tạo 1 phiếu biểu quyết do A là người điều hành, A tạo 1 phiên họp do A là chủ trì
- A k tham gia được nên ủy quyền cho B => B đồng ý tham gia thay A
- B cho chạy phiếu biểu quyết
 Actual: Báo lỗi 403, toast " Reject"

 Expect: Khi B đã nhận ủy quyền tham gia thay A thì được nhận toàn bộ quyền thao tác của A trong phiên. Vì nếu A k tham gia được, B k có quyền thao tác thì sẽ k được chạy …

**Mong đợi:** — (xem ADO)

**Thực tế:** Báo lỗi 403, toast " Reject" Expect: Khi B đã nhận ủy quyền tham gia thay A thì được nhận toàn bộ quyền thao tác của A trong phiên. Vì nếu A k tham gia được, B k có quyền thao tác thì sẽ k được chạy phiếu biểu quyết, làm tê liệt luồng phiếu biểu quyết ( tương tự với các chức năng khác)

**Case:** `—` (chưa gắn case; đối soát testcase sau)

**ADO:** #8875 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint 34-2026 form 17-8 to 21-8?workitem=8875

**Ghi chú sync:** Created 2026-12-01 bởi Phuong; assigned Huy Hoàng Phạm. Ticket đã log trên ADO nhưng chưa có trong sổ BUG-LIST.

---

#### L-178 · [Phiếu biểu quyết] [Phiên họp] Không đổi trạng thái phiếu biểu quyết khi công bố phiên họp — **CAO**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · trạng thái ADO: Doing · Priority 2

**Tái hiện:** step:
 - Trong lúc tạo phiên họp, thực hiện tạo mới phiểu biểu quyết ( khi đó phiếu chỉ được lưu nháp vì phiên chưa công bố)
- Thực hiện công bố phiên họp > bắt đầu chạy phiên họp.
 Actual: Mở phiếu biểu quyết thì phiếu vẫn đang là bản nháp , phải ra màn phiếu biểu quyết thực hiện đổi trạng thái

 expect: khi phiên họp đã Công bố thì phiếu phải đổi sang Hoạt động

**Mong đợi:** — (xem ADO)

**Thực tế:** Mở phiếu biểu quyết thì phiếu vẫn đang là bản nháp , phải ra màn phiếu biểu quyết thực hiện đổi trạng thái expect: khi phiên họp đã Công bố thì phiếu phải đổi sang Hoạt động

**Case:** `—` (chưa gắn case; đối soát testcase sau)

**ADO:** #8876 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint 34-2026 form 17-8 to 21-8?workitem=8876

**Ghi chú sync:** Created 2026-12-01 bởi Phuong; assigned Huy Hoàng Phạm. Ticket đã log trên ADO nhưng chưa có trong sổ BUG-LIST.

---

#### L-179 · [Phiên họp] Thực hiện cấu hình đối tượng được truy cập vào tài liệu Lỗi: hiển thị người không được thêm vào phiên họp — **CAO**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · trạng thái ADO: Doing · Priority 2

**Tái hiện:** thực hiện: - Thực hiện tạo phiên họp - Tại tab Tài liệu - Thực hiện tạo tài liệu - Thực hiện cấu hình đối tượng được truy cập vào tài liệu Kết quả thực tế: Hiển thị đối tượng là toàn bộ user trên hệ thống Kết quả mong muốn: chỉ hiện thị thành phần được tham dự vào phiên họp

**Mong đợi:** — (xem ADO)

**Thực tế:** Hiển thị đối tượng là toàn bộ user trên hệ thống Kết quả mong muốn: chỉ hiện thị thành phần được tham dự vào phiên họp

**Case:** `—` (chưa gắn case; đối soát testcase sau)

**ADO:** #8879 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint 34-2026 form 17-8 to 21-8?workitem=8879

**Ghi chú sync:** Created 2026-12-01 bởi Trang Ly; assigned Huy Hoàng Phạm. Ticket đã log trên ADO nhưng chưa có trong sổ BUG-LIST.

---

#### L-180 · [Ủy quyền] A ủy quyền cho B, B chưa đồng ý nhưng hiển thị những người tham gia là 2 A — **CAO**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · trạng thái ADO: Doing · Priority 2

**Tái hiện:** Step:
 - A uỷ quyền cho B, B chưa đồng ý
- Mở phiên lên xem có ai tham gia phiên
 Actual: hiển thị 2 tên A

 expect: chỉ hiển thị 1 tên A, khi B đã đồng ý thay A thì hiển thị B> A ( B là ng ủy quyền của A)

**Mong đợi:** — (xem ADO)

**Thực tế:** hiển thị 2 tên A expect: chỉ hiển thị 1 tên A, khi B đã đồng ý thay A thì hiển thị B> A ( B là ng ủy quyền của A)

**Case:** `—` (chưa gắn case; đối soát testcase sau)

**ADO:** #8880 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint 34-2026 form 17-8 to 21-8?workitem=8880

**Ghi chú sync:** Created 2026-12-01 bởi Phuong; assigned Huy Hoàng Phạm. Ticket đã log trên ADO nhưng chưa có trong sổ BUG-LIST.

---

#### L-181 · [Phiên họp] Các phiên đã công bố k được xóa nhưng vẫn hiện nút xóa — **Trung bình**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · trạng thái ADO: Doing · Priority 3

**Tái hiện:** Step:
 1, Mở Danh sách phiên họp > tìm phiên đã công bố
 2, Click xóa phiên đó

 expect: ẩn nút xóa đi

**Mong đợi:** — (xem ADO)

**Thực tế:** — (xem ADO)

**Case:** `—` (chưa gắn case; đối soát testcase sau)

**ADO:** #8881 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint 34-2026 form 17-8 to 21-8?workitem=8881

**Ghi chú sync:** Created 2026-12-01 bởi Phuong; assigned Huy Hoàng Phạm. Ticket đã log trên ADO nhưng chưa có trong sổ BUG-LIST.

---

#### L-182 · [Ủy quyền] Khi từ chối nhận ủy quyền tham gia phiên họp, popup có Label tiêu đề Modal "Lí do từ chối ủy quyền" bị lặp từ — **Thấp**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · trạng thái ADO: Doing · Priority 4

**Tái hiện:** Mô tả:
 Khi thực hiện thao tác "Từ chối ủy quyền", popup modal hiển thị bị lỗi UI: Tiêu đề của modal và Label của ô nhập liệu đang giống hệt nhau ("Lý do từ chối ủy quyền").

 Vị trí lỗi:

 Tiêu đề Modal (Header): Lý do từ chối ủy quyền

 Label input field: Lý do từ chối ủy quyền *

 Kết quả mong đợi

 Tiêu đề Modal nên là hành động hoặc trạng thái, ví dụ: "Từ chối ủy quyền" hoặc "Xác nhận từ chối…

**Mong đợi:** Tiêu đề Modal nên là hành động hoặc trạng thái, ví dụ: "Từ chối ủy quyền" hoặc "Xác nhận từ chối". Label input mới là nội dung chi tiết: *"Lý do từ chối ủy quyền ".

**Thực tế:** — (xem ADO)

**Case:** `—` (chưa gắn case; đối soát testcase sau)

**ADO:** #8889 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint 34-2026 form 17-8 to 21-8?workitem=8889

**Ghi chú sync:** Created 2026-12-02 bởi Phuong; assigned Huy Hoàng Phạm. Ticket đã log trên ADO nhưng chưa có trong sổ BUG-LIST.

---


---

## results/d105-remeasure-20261202/P1-RERUN-20261203.md

## D-105 P1 rerun — 2026-12-03

Batch: `results/wave3-d105-moi-gap-p1-rerun-2026-12-03T02-57-18`

| ID | Verdict | Ghi chú |
|---|---|---|
| HKG_MOI_38 | BLOCKED TOOL | Không cử được 2 người — thiếu UI «Ủy quyền đại diện đơn vị» (cùng gốc L-158) |
| HKG_MOI_44 | **FAIL** | Trưởng không ∈ nhóm vẫn nhận lịch/TB → L-159 #8833 (Doing; đã comment recheck) |
| HKG_MOI_45 | PASS | Trưởng ∈ subset → có lịch |
| HKG_MOI_43 | PASS | Gỡ khỏi nhóm vẫn giữ lịch qua ĐV |
| HKG_MOI_46 | PASS | Thêm vào nhóm sau Công bố không tự có lịch |
| HKG_MOI_47 | **FAIL** | Gỡ khỏi nhóm nguồn vẫn còn lịch → L-160 #8834 (Doing; đã comment recheck) |

Excel cột K/L đã ghi 03/12/2026.


---

## results/d105-remeasure-20261202/SUMMARY.md

## D-105 remeasure 2026-12-02

Đã từng chạy 26–27/11 nhưng Excel gần như trống / không vào RUN-STATUS. Đo lại hôm nay.

### Batches
- `results/d105-dv-ntg-p0-2026-12-02T10-52-11`
- `results/wave3-d105-full-2026-12-02T10-57-01`
- `results/wave3-d105-moi-gap-p0-2026-12-02T11-17-24`
- `results/wave3-d105-moi-gap-p1-2026-12-02T11-39-42`

### Verdict gộp (ưu tiên PASS/FAIL đo thật > BLOCKED stub)
- PASS: 30
- FAIL: 9
- BLOCKED: 21

### Excel 3 sheet
- **Đơn vị**: ghi 9 · còn trống 29
- **Nhóm tổng hợp**: ghi 12 · còn trống 32
- **Mời ĐV-Nhóm**: ghi 33 · còn trống 25

### FAIL
- **HKG_DV_08** — toastCreate«Đã thêm đơn vị» onTree=true headOk=false head«DATA: không chọn được trưởng «QA-AUTOTEST Chủ trì»» · CLEANUP_FAILED true
- **HKG_NTG_12** — tags=[] both=false rows=0 apiN=5
- **HKG_NTG_14** — toast«Vui lòng thêm thành viên cho nhóm» code«» mem«»
- **HKG_MOI_06** — btns= delegated=false dl=0 drawer=
- **HKG_UQ_88** — delegated=false dl=0 calB=false
- **HKG_MOI_07** — calA=false bellA=false dl=0
- **HKG_MOI_09** — calA=false dl=0
- **HKG_MOI_14** — Lưu được lời mời nhóm với 0 thành viên
- **HKG_MOI_36** — hasOu=true groups=(none) calA=false

### P1 còn thiếu (site timeout)
- MOI_38, 43–47 chưa chạy nốt.
- MOI_41/42/48–56: runner chỉ đánh BLOCKED TOOL (chưa harness) — chưa ghi Excel vì chưa có RESULT.


---

## results/feature-cleanup-20261202/REPORT.md

## Dọn BLOCKED FEATURE — 2026-12-02

Đo lại / phân loại lại 11 ID có `blockedCause=FEATURE` trên sổ.

| ID | Trước | Sau | Ghi chú |
|---|---|---|---|
| HKG_TVT_72 | FEATURE | **PASS** | Runner chọn thư mục bằng checkbox (trước đó click vào trong thư mục). |
| HKG_TVT_85 | FEATURE | **PASS** | Tệp nằm trong «Thư mục gốc» của Thư viện dùng chung — sửa `sharedRow`. |
| HKG_GME_96 | FEATURE | **BLOCKED DATA** | UI giấy mời đã có (collapse); Lưu phiên bị «Chủ trì đang bận». |
| HKG_TLC_52 | FEATURE | **BLOCKED SPEC** | Không còn popup tìm kiếm nâng cao Người duyệt (TLPH_24). |
| HKG_TLC_53 | FEATURE | **BLOCKED SPEC** | Cùng gốc SPEC. |
| HKG_TLC_54 | FEATURE | **BLOCKED SPEC** | Cùng gốc SPEC. |
| HKG_QTP_07 | FEATURE | **BLOCKED TOOL** | `locator.fill` timeout khi dựng. |
| HKG_QTP_37 | FEATURE | **BLOCKED TOOL** | `locator.fill` timeout. |
| HKG_QTP_43 | FEATURE | **BLOCKED TOOL** | `locator.fill` timeout. |
| HKG_QTP_31 | FEATURE | **BLOCKED SPEC** | Không có ô tìm kết hợp bộ đếm. |
| HKG_QTP_14 | FEATURE | **BLOCKED FEATURE** | Vẫn thiếu gắn chủ đề vào nội dung / nút cây (Q-HKG-148). |

### Runner / hạ tầng đã chỉnh

- `run-wave6-gme-p1.js` — UI giấy mời mới (collapse), không còn gắn FEATURE khi chỉ lệch tab cũ.
- `run-wave6-tvt-p2.js` — chọn thư mục / `sharedRow` vào «Thư mục gốc».
- `run-w4-tlc-rest.js` — canary chấp nhận nút `+`; TLC_52–54 → SPEC.
- `run-w4-qtp-a.js` — hỗ trợ `ONLY=…`, EXPECT_URL = `L.BASE`, QTP_31 → SPEC.
- `sync-execution-registry.cjs` — TARGET = `https://imeeting.ddns.net`.

### Còn FEATURE thật

- `HKG_QTP_14` (và có thể case FEATURE khác ngoài lô 11 nếu sổ lệch).


---

## results/full-tl-d102-2026-12-18T08-56-36/BATCH-REPORT.md

## Full TL D-102 2026-12-18T08-56-36

- UI: https://imeeting.ddns.net
- API: https://hopkhonggiay.ddns.net
- Alias: admin_A (+ đa vai khi chạy)
- Bundle: https://imeeting.ddns.net/assets/app-CZGmFnbk.js
- Self-test: ĐẠT 29/29 · bộ chấm 4/4
- Tổng: 4 · PASS 2 · FAIL 2 · BLOCKED 0

| ID | Status | Summary |
|---|---|---|
| HKG_TLC_117 | PASS | Thấy ô người duyệt; khóa=null |
| HKG_TLT_115 | FAIL | Còn input khoảng trắng |
| HKG_TLT_119 | FAIL | nhóm Mat đã mất |
| HKG_TLC_116 | PASS | Có ô chuẩn bị + chọn được TV |

### Cleanup
```json
[
  {
    "id": "8b9a253a-1416-d893-a263-1d19db3e3f35",
    "title": "QA-AUTOTEST TLC_117 202612180856",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  },
  {
    "id": "8c9a253a-4605-7a83-36a6-419a67d4b6e8",
    "title": "QA-AUTOTEST TLT_115 202612180856",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  },
  {
    "id": "8c9a253a-a59f-f1fc-d07a-dac998578b05",
    "title": "QA-AUTOTEST TLT_119 202612180856",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  },
  {
    "id": "8f9a253a-3322-6978-dfe9-6fa70da7f865",
    "title": "QA-AUTOTEST TLC_116 202612180856",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  }
]
```


---

## results/full-tl-d102-2026-12-18T09-09-32/BATCH-REPORT.md

## Full TL D-102 2026-12-18T09-09-32

- UI: https://imeeting.ddns.net
- API: https://hopkhonggiay.ddns.net
- Alias: admin_A (+ đa vai khi chạy)
- Bundle: https://imeeting.ddns.net/assets/app-CZGmFnbk.js
- Self-test: ĐẠT 29/29 · bộ chấm 4/4
- Tổng: 2 · PASS 2 · FAIL 0 · BLOCKED 0

| ID | Status | Summary |
|---|---|---|
| HKG_TLC_103 | PASS | Có Tài liệu chung, không chủ đề |
| HKG_TLC_115 | PASS | File Đã duyệt trong nhóm gốc |

### Cleanup
```json
[
  {
    "id": "969a253a-bcf2-8e50-1cfd-8c49c58d7b20",
    "title": "QA-AUTOTEST TLC_103 202612180909",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  },
  {
    "id": "979a253a-0073-906f-7c14-85439e6ebaf7",
    "title": "QA-AUTOTEST TLC_115 202612180909",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  }
]
```


---

## results/full-tl-d102-2026-12-18T09-11-35/BATCH-REPORT.md

## Full TL D-102 2026-12-18T09-11-35

- UI: https://imeeting.ddns.net
- API: https://hopkhonggiay.ddns.net
- Alias: admin_A (+ đa vai khi chạy)
- Bundle: https://imeeting.ddns.net/assets/app-CZGmFnbk.js
- Self-test: ĐẠT 29/29 · bộ chấm 4/4
- Tổng: 2 · PASS 2 · FAIL 0 · BLOCKED 0

| ID | Status | Summary |
|---|---|---|
| HKG_TLC_103 | PASS | Có Tài liệu chung, không chủ đề |
| HKG_TLC_115 | PASS | File Đã duyệt trong nhóm gốc |

### Cleanup
```json
[
  {
    "id": "989a253a-a0cf-46a9-1167-e5758fa51b59",
    "title": "QA-AUTOTEST TLC_103 202612180911",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  },
  {
    "id": "999a253a-c154-e792-afa6-3a79b2558469",
    "title": "QA-AUTOTEST TLC_115 202612180911",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  }
]
```


---

## results/full-tl-d102-2026-12-18T10-23-26/BATCH-REPORT.md

## Full TL D-102 2026-12-18T10-23-26

- UI: https://imeeting.ddns.net
- API: https://hopkhonggiay.ddns.net
- Alias: admin_A (+ đa vai khi chạy)
- Bundle: https://imeeting.ddns.net/assets/app-CZGmFnbk.js
- Self-test: ĐẠT 29/29 · bộ chấm 4/4
- Tổng: 2 · PASS 2 · FAIL 0 · BLOCKED 0

| ID | Status | Summary |
|---|---|---|
| HKG_TLC_117 | PASS | Thấy ô người duyệt; khóa=null |
| HKG_TLP_148 | PASS | ✓ có chỗ chọn nhóm (Thêm tài liệu Chọn nhóm tài liệu đích Tài liệu chung Kéo file từ máy vào để xem trước. Bấm Xác nhận mới gắn tài liệu vào) · ✓ giá trị sẵn là nhóm gốc «Tài liệu chung» (Thêm tài liệu Chọn nhóm tài liệu đích Tài liệu chung Kéo file từ máy vào để xem trước. Bấm Xác nhận mới gắn tài liệu vào) · ✓ không có bước chọn chủ đề · ✓ File vào nhóm gốc |

### Cleanup
```json
[
  {
    "id": "da9a253a-6898-0ed5-2744-ced71d3a4657",
    "title": "QA-AUTOTEST TLC_117 202612181023",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  },
  {
    "id": "db9a253a-1587-5c43-30de-ee188671fccb",
    "title": "QA-AUTOTEST TLP_148 202612181023",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  }
]
```


---

## results/full-tl-d102-2026-12-18T10-25-27/BATCH-REPORT.md

## Full TL D-102 2026-12-18T10-25-27

- UI: https://imeeting.ddns.net
- API: https://hopkhonggiay.ddns.net
- Alias: admin_A (+ đa vai khi chạy)
- Bundle: https://imeeting.ddns.net/assets/app-CZGmFnbk.js
- Self-test: ĐẠT 29/29 · bộ chấm 4/4
- Tổng: 1 · PASS 1 · FAIL 0 · BLOCKED 0

| ID | Status | Summary |
|---|---|---|
| HKG_TLP_148 | PASS | ✓ có chỗ chọn nhóm (Thêm tài liệu Chọn nhóm tài liệu đích Tài liệu chung Kéo file từ máy vào để xem trước. Bấm Xác nhận mới gắn tài liệu vào) · ✓ giá trị sẵn là nhóm gốc «Tài liệu chung» (Thêm tài liệu Chọn nhóm tài liệu đích Tài liệu chung Kéo file từ máy vào để xem trước. Bấm Xác nhận mới gắn tài liệu vào) · ✓ không có bước chọn chủ đề · ✓ File vào nhóm gốc |

### Cleanup
```json
[
  {
    "id": "dc9a253a-be6e-b209-b53c-381a13f469ff",
    "title": "QA-AUTOTEST TLP_148 202612181025",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  }
]
```


---

## results/full-tl-d102-2026-12-18T10-26-22/BATCH-REPORT.md

## Full TL D-102 2026-12-18T10-26-22

- UI: https://imeeting.ddns.net
- API: https://hopkhonggiay.ddns.net
- Alias: admin_A (+ đa vai khi chạy)
- Bundle: https://imeeting.ddns.net/assets/app-CZGmFnbk.js
- Self-test: ĐẠT 29/29 · bộ chấm 4/4
- Tổng: 1 · PASS 1 · FAIL 0 · BLOCKED 0

| ID | Status | Summary |
|---|---|---|
| HKG_TLP_148 | PASS | ✓ có chỗ chọn nhóm (Thêm tài liệu Chọn nhóm tài liệu đích Tài liệu chung Kéo file từ máy vào để xem trước. Bấm Xác nhận mới gắn tài liệu vào) · ✓ giá trị sẵn là nhóm gốc «Tài liệu chung» (Thêm tài liệu Chọn nhóm tài liệu đích Tài liệu chung Kéo file từ máy vào để xem trước. Bấm Xác nhận mới gắn tài liệu vào) · ✓ không có bước chọn chủ đề · ✓ File vào nhóm gốc |

### Cleanup
```json
[
  {
    "id": "dd9a253a-fe44-c3ae-5a0f-70649e449b9f",
    "title": "QA-AUTOTEST TLP_148 202612181026",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  }
]
```


---

## results/probe-8832-moi40-2026-12-18T08-17-14/REPORT.md

## Probe #8832 · HKG_MOI_40

- OUT: `C:\Users\menhd\Downloads\Phuong_QC\TestTenant\projects\HKG\results\probe-8832-moi40-2026-12-18T08-17-14`
- Fix: `2a84a2e55`
- Started: 2026-12-18T08:17:14.172Z

| ID | Status | Actual |
|---|---|---|
| WITNESS_HKG_MOI_45 | **PASS** | bellTruong=true calTruong=true |


---

## results/probe-8832-moi40-2026-12-18T08-18-07/REPORT.md

## Probe #8832 · HKG_MOI_40

- OUT: `C:\Users\menhd\Downloads\Phuong_QC\TestTenant\projects\HKG\results\probe-8832-moi40-2026-12-18T08-18-07`
- Fix: `2a84a2e55`
- Started: 2026-12-18T08:18:07.642Z

| ID | Status | Actual |
|---|---|---|
| HKG_MOI_40 | **FAIL** | status=4 hasInOu=true hasOutsider=true drawer="Ủy quyền thay mặt cá nhân" hits={"QA-AUTOTEST Thành viên":true,"QA-AUTOTEST Khách mời":true} raw=Ủy quyền thay mặt cá nhân Lưu Đã ủy quyền 0 Danh sách cá nhân/đơn vị có thể ủy quyền 1 QQ QA QA-AUTOTEST Khách mời - QA-AUTOTEST DV_08 202611271400 Email: <email> group=QA-AUTOTEST MOI_40_Y_R1 202612181518 NH outsider=QA-AUTOTEST Khách mời |


---

## results/probe-d108-retry-2026-12-18T08-54-27/BATCH-REPORT.md

## Báo cáo kiểm thử — HKG wave 6 (probe-d108-retry)

### Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: 056e1291 · bundle app-CZGmFnbk.js   | Tài khoản: admin_A, chu_tri, thanh_vien, thu_ky, ho_tro
- Thời điểm: 2026-12-18T08:54:27.262Z → 2026-12-18T08:56:14.513Z

- Run ID: 202612181554 | Môi trường: stag
- Tiến độ: 1 case · PASS 0 · FAIL 1 · BLOCKED 0 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — alias, phiên mẫu, nút Sửa, fixture (pdf10MB, ppt)  ·  Vệ sinh dữ liệu: SẠCH

### FAIL
#### HKG_PLP_57b — Hủy phiên khi phiếu đang chạy → Đi đến màn phiếu
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: warn=false; nav=false; surveyStatus=Active; dlg «Hủy phiên họp QA-AUTOTEST PLP_57b 202612181554 Lý do hủy * Gửi Hủy»; url=https://imeeting.ddns.net/admin/meetings/899a253a-e22c-c822-6c0e-a92eebb7f9e0/config
- Bằng chứng: evidence/HKG_PLP_57b/HKG_PLP_57b__sau-gan.png · evidence/HKG_PLP_57b/HKG_PLP_57b__sau-chay.png · evidence/HKG_PLP_57b/HKG_PLP_57b__canh-bao.png · evidence/HKG_PLP_57b/HKG_PLP_57b__sau-huong.png
- Dọn: phiên 899a253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST PLP_57b 202612181554» sau dọn (đọc lại OData)


---

## results/probe-d108-retry-2026-12-18T09-19-00/BATCH-REPORT.md

## Báo cáo kiểm thử — HKG wave 6 (probe-d108-retry)

### Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: 056e1291 · bundle app-CZGmFnbk.js   | Tài khoản: admin_A, chu_tri, thanh_vien, thu_ky, ho_tro
- Thời điểm: 2026-12-18T09:19:00.852Z → 2026-12-18T09:19:37.581Z

- Run ID: 202612181619 | Môi trường: stag
- Tiến độ: 1 case · PASS 1 · FAIL 0 · BLOCKED 0 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — alias, phiên mẫu, nút Sửa, fixture (pdf10MB, ppt)  ·  Vệ sinh dữ liệu: SẠCH

### PASS
#### HKG_GME_14 — Tạo mới giấy mời → trình soạn đủ công cụ · Lưu/Hủy
- Priority: P2
- Thực tế: khớp 5/5 (Mở/Open=true; Hoàn tác/Undo=true; Làm lại/Redo=true; Image=true; Xuất=true); Lưu=true; Hủy=true; nhãn=[Quay lại · arrow-left · breadcrumb · right · admin · info-circle · unordered-list · folder · inbox · eye · ellipsis · file-text · qa2 · down · Clear · close-circle · calendar · 🏢 QA-AUTOTEST PH_58 202612071849 · down · Clear]
- Bằng chứng: evidence/HKG_GME_14/HKG_GME_14__trinh-soan.png
- Dọn: phiên 9f9a253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_14 202612181619» sau dọn (đọc lại OData)


---

## results/probe-d110-111-2026-12-18T10-29-23/BATCH-REPORT.md

## Báo cáo kiểm thử — HKG wave 6 (probe-d110-111)

### Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: 056e1291 · bundle app-CZGmFnbk.js   | Tài khoản: admin_A, chu_tri, thanh_vien, thu_ky, ho_tro
- Thời điểm: 2026-12-18T10:29:23.602Z → 2026-12-18T10:31:28.290Z

- Run ID: 202612181729 | Môi trường: stag
- Tiến độ: 2 case · PASS 1 · FAIL 0 · BLOCKED 1 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — alias, phiên mẫu, nút Sửa, fixture (pdf10MB, ppt)  ·  Vệ sinh dữ liệu: SẠCH

### BLOCKED
#### HKG_GME_41 — Trình soạn sửa: công cụ như tạo mới
- Priority: P2 · blockedCause: TOOL
- Thực tế: Undo=true Redo=true; Image=input; TOOL: không thấy nút Table/Bảng
- Bằng chứng: evidence/HKG_GME_41/HKG_GME_41__trinh-sua.png · evidence/HKG_GME_41/HKG_GME_41__image.png · evidence/HKG_GME_41/HKG_GME_41__table.png
- Dọn: phiên e09a253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_41 202612181729» sau dọn (đọc lại OData)

### PASS
#### HKG_GME_21 — Xuất Word + Xuất PDF có nội dung đã gõ
- Priority: P2
- Thực tế: Word «Giấy mời.docx» 3285B marker=true; PDF «giay-moi.pdf» 18129B.
- Bằng chứng: evidence/HKG_GME_21/HKG_GME_21__sau-xuat-word.png · evidence/HKG_GME_21/HKG_GME_21__sau-xuat-pdf.png
- Dọn: phiên e09a253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_21 202612181729» sau dọn (đọc lại OData)


---

## results/probe-d116-gme-2026-12-18T10-27-26/BATCH-REPORT.md

## Báo cáo kiểm thử — HKG wave 6 (probe-d116-gme)

### Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: 056e1291 · bundle app-CZGmFnbk.js   | Tài khoản: admin_A, chu_tri, thanh_vien, thu_ky, ho_tro
- Thời điểm: 2026-12-18T10:27:26.427Z → 2026-12-18T10:29:22.898Z

- Run ID: 202612181727 | Môi trường: stag
- Tiến độ: 2 case · PASS 0 · FAIL 0 · BLOCKED 1 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — alias, phiên mẫu, nút Sửa, fixture (pdf10MB, ppt)  ·  Vệ sinh dữ liệu: SẠCH

### BLOCKED
#### HKG_GME_147 — Sao chép phiên có giấy mời → bản sao có giấy mời
- Priority: P2 · blockedCause: FEATURE
- Thực tế: Không thấy nút Sao chép trên dòng phiên.
- Bằng chứng: evidence/HKG_GME_147/HKG_GME_147__sau-luu-gm.png · evidence/HKG_GME_147/HKG_GME_147__khong-sao-chep.png
- Dọn: phiên de9a253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_147 202612181727» sau dọn (đọc lại OData)


---

## results/security-lane-2026-12-18T08-12-34/BATCH-REPORT.md

## Báo cáo kiểm thử — HKG wave 6 (security-lane)

### Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: 056e1291 · bundle app-CZGmFnbk.js   | Tài khoản: admin_A, thanh_vien, chu_tri, thu_ky, ho_tro, nguoi_duyet_tl
- Thời điểm: 2026-12-18T08:12:34.853Z → 2026-12-18T08:14:48.745Z

- Run ID: 202612181512 | Môi trường: stag
- Tiến độ: 2 case · PASS 0 · FAIL 2 · BLOCKED 0 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — login alias + createRun integrity  ·  Vệ sinh dữ liệu: SẠCH

### Lane
- security (QA gọi tên 2026-10-28)


### FAIL
#### HKG_PLP_62 — chu_tri chưa XN tham gia PUT survey/run → 4xx
- Priority: P0
- Thực tế: HTTP 200 (chu_tri chưa XN — quan sát)
- Bằng chứng: evidence/HKG_PLP_62/HKG_PLP_62__plp62.png

#### HKG_PLP_63 — thanh_vien chưa XN POST survey-response → 4xx
- Priority: P0
- Thực tế: HTTP 200
- Bằng chứng: evidence/HKG_PLP_63/HKG_PLP_63__plp63.png


---

## results/security-lane-2026-12-18T08-14-53/BATCH-REPORT.md

## Báo cáo kiểm thử — HKG wave 6 (security-lane)

### Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: 056e1291 · bundle app-CZGmFnbk.js   | Tài khoản: admin_A, thanh_vien, chu_tri, thu_ky, ho_tro, nguoi_duyet_tl
- Thời điểm: 2026-12-18T08:14:53.952Z → 2026-12-18T08:15:49.011Z

- Run ID: 202612181514 | Môi trường: stag
- Tiến độ: 1 case · PASS 0 · FAIL 1 · BLOCKED 0 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — login alias + createRun integrity  ·  Vệ sinh dữ liệu: SẠCH

### Lane
- security (QA gọi tên 2026-10-28)


### FAIL
#### HKG_DSP_85 — thanh_vien OData Meetings không lộ phiên Bản nháp không mời
- Priority: P0
- Thực tế: HTTP 200 · dòng=1 · lộ tiêu đề phiên=true · meetingId=659a253a-b57b-8df6-79c5-1ab025577d41
- Bằng chứng: evidence/HKG_DSP_85/HKG_DSP_85__odata-tv.png


---

## results/security-lane-2026-12-18T08-52-53/BATCH-REPORT.md

## Báo cáo kiểm thử — HKG wave 6 (security-lane)

### Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: 056e1291 · bundle app-CZGmFnbk.js   | Tài khoản: admin_A, thanh_vien, chu_tri, thu_ky, ho_tro, nguoi_duyet_tl
- Thời điểm: 2026-12-18T08:52:53.079Z → 2026-12-18T08:54:26.733Z

- Run ID: 202612181552 | Môi trường: stag
- Tiến độ: 1 case · PASS 1 · FAIL 0 · BLOCKED 0 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — login alias + createRun integrity  ·  Vệ sinh dữ liệu: SẠCH

### Lane
- security (QA gọi tên 2026-10-28)


### PASS
#### HKG_PLP_59 — thanh_vien PUT survey/run phiếu phiên → 4xx
- Priority: P0
- Thực tế: HTTP 403 · link={"sent":false,"status":null}
- Bằng chứng: evidence/HKG_PLP_59/HKG_PLP_59__plp59.png


---

## results/security-lane-rest-2026-12-18T08-15-53/BATCH-REPORT.md

## Báo cáo kiểm thử — HKG wave 6 (security-lane-rest)

### Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: 056e1291 · bundle app-CZGmFnbk.js   | Tài khoản: admin_A, thanh_vien, chu_tri, thu_ky, ho_tro, nguoi_duyet_tl, nguoi_uy_quyen, quan_ly
- Thời điểm: 2026-12-18T08:15:53.009Z → 2026-12-18T08:16:59.670Z

- Run ID: 202612181515 | Môi trường: stag
- Tiến độ: 2 case · PASS 0 · FAIL 2 · BLOCKED 0 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — login alias + createRun integrity  ·  Vệ sinh dữ liệu: SẠCH

### Lane
- security-rest (QA gọi tên 2026-12-03) · handler bổ sung Not-test


### FAIL
#### HKG_PQ_28 — HKG_PQ_28 security in-room/roster
- Priority: P1
- Thực tế: before=200 put=200 after=200 docs=200 leak=true
- Bằng chứng: evidence/HKG_PQ_28/HKG_PQ_28__pq28.png

#### HKG_TVT_106 — Upload .exe (exe-upload)
- Priority: P0
- Thực tế: HTTP 200
- Bằng chứng: evidence/HKG_TVT_106/HKG_TVT_106__tvt106.png


---

## results/w4-qtp-a-2026-12-18T10-21-28/BATCH-REPORT.md

## Báo cáo kiểm thử — HKG Quản trị phiên (QTP_01–55)

### Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: 056e1291 · bundle: https://imeeting.ddns.net/assets/app-CZGmFnbk.js
- Tài khoản (alias): admin_A, chu_tri, thu_ky, thanh_vien, ho_tro, quan_ly, nguoi_duyet_tl
- Thời điểm: 2026-12-18T10:21:28.960Z → 2026-12-18T10:23:12.255Z
- Run ID: 202612181721 | Môi trường: stag
- Tiến độ: 2 case · PASS 0 · FAIL 0 · BLOCKED 1 · RECORDED 1 · OBSERVED 0 · NOT-RUN 0 · INVALIDATED 0
- Cổng dụng cụ đo: ĐẠT — 29/29 · Vệ sinh dữ liệu: vệ sinh dữ liệu: SẠCH (2 mẫu)
- Canary: 3092 ms, dòng 10
- Phân tầng: T2 (Playwright). Lane: ui. Security: không chạy.

### Giới hạn của phép đo này
- Chỉ HKG_QTP_01 đến HKG_QTP_55, bỏ ID đã có kết quả đo mới hơn trong `projects/HKG/results`.
- Không bấm «Bắt đầu phiên». Không đổi vai trò. Không chạy case [security]/XSS/IDOR/phát lại API. Không đụng QTP_56 trở đi.
- Bỏ qua vì đã có kết quả: HKG_QTP_01=PASS (CURRENT-RESULTS.json); HKG_QTP_02=PASS (CURRENT-RESULTS.json); HKG_QTP_03=PASS (CURRENT-RESULTS.json); HKG_QTP_04=PASS (CURRENT-RESULTS.json); HKG_QTP_05=BLOCKED (CURRENT-RESULTS.json); HKG_QTP_06=PASS (CURRENT-RESULTS.json); HKG_QTP_07=BLOCKED (CURRENT-RESULTS.json); HKG_QTP_08=PASS (CURRENT-RESULTS.json); HKG_QTP_09=RECORDED (CURRENT-RESULTS.json); HKG_QTP_10=RECORDED (CURRENT-RESULTS.json); HKG_QTP_11=FAIL (CURRENT-RESULTS.json); HKG_QTP_12=PASS (CURRENT-RESULTS.json); HKG_QTP_13=FAIL (CURRENT-RESULTS.json); HKG_QTP_14=BLOCKED (CURRENT-RESULTS.json); HKG_QTP_15=FAIL (CURRENT-RESULTS.json); HKG_QTP_16=PASS (CURRENT-RESULTS.json); HKG_QTP_17=PASS (CURRENT-RESULTS.json); HKG_QTP_18=FAIL (CURRENT-RESULTS.json); HKG_QTP_19=PASS (CURRENT-RESULTS.json); HKG_QTP_20=PASS (CURRENT-RESULTS.json); HKG_QTP_21=PASS (CURRENT-RESULTS.json); HKG_QTP_22=BLOCKED (CURRENT-RESULTS.json); HKG_QTP_23=BLOCKED (CURRENT-RESULTS.json); HKG_QTP_24=BLOCKED (CURRENT-RESULTS.json); HKG_QTP_25=BLOCKED (CURRENT-RESULTS.json); HKG_QTP_26=PASS (CURRENT-RESULTS.json); HKG_QTP_27=BLOCKED (CURRENT-RESULTS.json); HKG_QTP_28=BLOCKED (CURRENT-RESULTS.json); HKG_QTP_29=BLOCKED (CURRENT-RESULTS.json); HKG_QTP_30=BLOCKED (CURRENT-RESULTS.json); HKG_QTP_31=BLOCKED (CURRENT-RESULTS.json); HKG_QTP_32=PASS (CURRENT-RESULTS.json); HKG_QTP_33=PASS (CURRENT-RESULTS.json); HKG_QTP_34=BLOCKED (CURRENT-RESULTS.json); HKG_QTP_35=PASS (CURRENT-RESULTS.json); HKG_QTP_36=PASS (CURRENT-RESULTS.json); HKG_QTP_37=BLOCKED (CURRENT-RESULTS.json); HKG_QTP_38=PASS (CURRENT-RESULTS.json); HKG_QTP_39=PASS (CURRENT-RESULTS.json); HKG_QTP_40=PASS (CURRENT-RESULTS.json); HKG_QTP_41=PASS (CURRENT-RESULTS.json); HKG_QTP_42=PASS (CURRENT-RESULTS.json); HKG_QTP_43=BLOCKED (CURRENT-RESULTS.json); HKG_QTP_44=PASS (CURRENT-RESULTS.json); HKG_QTP_45=BLOCKED (CURRENT-RESULTS.json); HKG_QTP_46=PASS (CURRENT-RESULTS.json); HKG_QTP_47=BLOCKED (CURRENT-RESULTS.json); HKG_QTP_48=PASS (CURRENT-RESULTS.json); HKG_QTP_49=PASS (CURRENT-RESULTS.json); HKG_QTP_50=PASS (CURRENT-RESULTS.json); HKG_QTP_51=FAIL (CURRENT-RESULTS.json); HKG_QTP_52=PASS (CURRENT-RESULTS.json); HKG_QTP_54=PASS (CURRENT-RESULTS.json); HKG_QTP_55=PASS (CURRENT-RESULTS.json)

### Dọn dẹp
- Đã dọn 2 phiên. CLEANUP_FAILED: 0.
- Còn phiên mang RUN_ID này (kể cả tag ngoài 01–55 nếu sót): 0.

### BLOCKED
#### HKG_QTP_12 · DATA
- DATA: không chọn được người chuẩn bị «QA-AUTOTEST Thành viên» — lựa chọn: 
- Bằng chứng: evidence/HKG_QTP_12/HKG_QTP_12__loi.png

### RECORDED
#### HKG_QTP_10
- Vế Đã hủy: HTTP hủy 403, Status sau=ANNOUNCED (6 là Đã hủy theo mã wave 2), DATA: tài liệu không còn sau Lưu (toast «QA QA-AUTOTEST Chủ trì đang bận trong khoảng thời gian diễn ra cuộc họp Chi tiết | Cập nhật phiên họp thành công»). Panel: tab [Tài liệu|Phiếu biểu quyết|Thành phần tham dự], nút [Bắt đầu phiên họp, Từ chối: 0/1, Duyệt, Từ chối, Từ chối duyệt], bộ đếm [Tổng: 1 · Đã duyệt: 1/1 · Từ chối: 0/1 · Chờ duyệt: 0/1]. Vế Hoàn thành không dựng: không bấm «Bắt đầu phiên» nên không có phiên Hoàn thành. Q-HKG-147 chưa chấm thao tác trên phiên đã hủy.
- Bằng chứng: evidence/HKG_QTP_10/HKG_QTP_10__da-huy.png

### Câu hỏi
#### Qn-1 — HKG_QTP_10
- Q-HKG-147: phiên Đã hủy / Hoàn thành còn Duyệt tài liệu và đổi trạng thái thành phần không? Vế Hoàn thành cần được phép bấm Bắt đầu phiên.
- Cần: BA

### Bài học UI / TC đề xuất
| 1 | Không thấy control mới ngoài khảo sát 08/10 trong các màn đã mở | — | chưa |


---

## results/w6-gme-p2b-2026-12-18T09-20-10/BATCH-REPORT.md

## Báo cáo kiểm thử — HKG wave 6 (w6-gme-p2b)

### Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: 056e1291 · bundle app-CZGmFnbk.js   | Tài khoản: admin_A
- Thời điểm: 2026-12-18T09:20:10.930Z → 2026-12-18T09:22:11.410Z

- Run ID: 202612181620 | Môi trường: stag
- Tiến độ: 4 case · PASS 1 · FAIL 3 · BLOCKED 0 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — alias, phiên mẫu, nút Sửa, fixture (pdf10MB, ppt)  ·  Vệ sinh dữ liệu: SẠCH

### FAIL
#### HKG_GME_126 — Phông chữ, cỡ chữ: chỉ chọn 1; gõ mới và đoạn bôi đen theo lựa chọn
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Phông: chọn Arial = true, HTML có Arial = true; cỡ 20 chọn = true, HTML có cỡ 20 = false. Danh sách phông (10): Segoe UI, Arial, Courier New, Georgia, Impact, Lucida Console, Tahoma, Times New Roman. HTML: <p><span style="font-size: 20pt;">Đoạn cũ</span></p><p><span style="font-family: Arial, Helvetica, sans-serif;">Chữ mới</span></p>
- Bằng chứng: evidence/HKG_GME_126/HKG_GME_126__buoc5-arial.png · evidence/HKG_GME_126/HKG_GME_126__buoc6-co-20.png
- Dọn: phiên a09a253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_126 202612181620» sau dọn (đọc lại OData)

#### HKG_GME_129 — Căn trái / phải / giữa / hai bên và tăng / giảm thụt lề
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: phải: chọn=false, đoạn 1 khớp=false, đoạn 2 không đổi=true; giữa: không thấy hộp căn lề; hai bên: không thấy hộp căn lề; trái: không thấy hộp căn lề; thụt lề: bấm tăng ×2 → không thấy margin-left; giảm ×1 → không thấy margin-left.
- Bằng chứng: evidence/HKG_GME_129/HKG_GME_129__buoc5-can-le.png
- Dọn: phiên a19a253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_129 202612181620» sau dọn (đọc lại OData)

#### HKG_GME_132 — Hoàn tác / Làm lại (nút và Ctrl+Z / Ctrl+Y)
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Gõ A, B; Undo (nút) → còn B = false; Redo (nút) → có B = false; Ctrl+Z → còn B = false; Ctrl+Y → có B = false.
- Bằng chứng: evidence/HKG_GME_132/HKG_GME_132__sau-hoan-tac.png
- Dọn: phiên a19a253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_132 202612181620» sau dọn (đọc lại OData)

### PASS
#### HKG_GME_141 — Nội dung email 5.000 ký tự tiếng Việt có xuống dòng → ghi nhận
- Priority: P3
- Thực tế: Ghi nhận (không chấm giới hạn): dán 5000 ký tự (đã bỏ xuống dòng khi đếm) → innerText.length ≈ 4927; trình soạn không treo, không lỗi hệ thống.
- Bằng chứng: evidence/HKG_GME_141/HKG_GME_141__buoc5-5000.png
- Dọn: phiên a29a253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_141 202612181620» sau dọn (đọc lại OData)


---

## results/w6-tvt-p2-2026-12-18T09-13-48/BATCH-REPORT.md

## Báo cáo kiểm thử — HKG wave 6 (w6-tvt-p2)

### Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: 056e1291 · bundle app-CZGmFnbk.js   | Tài khoản: admin_A, chu_tri, thanh_vien
- Thời điểm: 2026-12-18T09:13:48.116Z → 2026-12-18T09:16:57.738Z

- Run ID: 202612181613 | Môi trường: stag
- Tiến độ: 10 case · PASS 4 · FAIL 1 · BLOCKED 5 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — 2 dòng gốc, cây «Thư viện văn bản», fixture có  ·  Vệ sinh dữ liệu: —

Ngắt mạch BLOCKED FEATURE

### FAIL
#### HKG_TVT_11 — Thư mục 2 cấp A › B: nhấp đúp vào A rồi B, đường dẫn hiện đủ cấp; quay lên A bằng đường dẫn / nút lên cấp
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: TM-B tạo xong: dòng = «QA-AUTOTEST TVT_11 202612181613 TM-B 18/12/2026 16:15» (thời gian ≈ giờ hiện tại = true); đường dẫn trong TM-B = «QA-AUTOTEST TVT_11 202612181613 TM-B»; lưới TM-B 0 dòng; về TM-A bằng nút lên cấp: lưới = [].
- Bằng chứng: evidence/HKG_TVT_11/HKG_TVT_11__buoc3-trong-TM-B.png · evidence/HKG_TVT_11/HKG_TVT_11__buoc4-ve-TM-A.png
- Dọn: Tài liệu của tôi: không có nút Xóa; không có nút Xóa; không có nút Xóa; không có nút Xóa; còn 1 dòng «QA-AUTOTEST TVT_11 202612181613…» sau dọn (đọc lại bằng duyệt lưới)

### BLOCKED
#### HKG_TVT_05 — Tài khoản không có quyền Thư viện tài liệu: menu không có mục; mở thẳng URL bị chặn
- Priority: P2 · blockedCause: DATA
- Thực tế: Chưa có tài khoản không có quyền Thư viện tài liệu (đã thử: thu_ky: menu có «Thư viện tài liệu» = true; quan_ly: menu có «Thư viện tài liệu» = true; ho_tro: menu có «Thư viện tài liệu» = true; khach_moi: menu có «Thư viện tài liệu» = true). YÊU CẦU DEV/BA: cấp 1 tài khoản test không có quyền «Thư viện tài liệu» (Q-HKG-01, Q-HKG-167) — QA không tự tạo được vì không chia quyền được từ phía QA.

#### HKG_TVT_12 — Thư mục vừa tạo hiện ở cây trái dưới «Thư viện cá nhân» không cần F5; mở rộng / thu gọn nút cây được
- Priority: P2 · blockedCause: FEATURE
- Thực tế: Không tạo/vào được thư mục «Tài liệu của tôi» (bước dựng) — chặn bởi TVT_21. Toast: «không có nút Thư mục mới».
- Dọn: Tài liệu của tôi: còn 0 dòng «QA-AUTOTEST TVT_12 202612181613…» sau dọn (đọc lại bằng duyệt lưới)

#### HKG_TVT_13 — Thư mục rỗng: lưới không lỗi, chép chữ trạng thái rỗng (đúng chính tả)
- Priority: P3 · blockedCause: FEATURE
- Thực tế: Không tạo/vào được thư mục «Tài liệu của tôi» (bước dựng) — chặn bởi TVT_21.
- Dọn: Tài liệu của tôi: còn 0 dòng «QA-AUTOTEST TVT_13 202612181613…» sau dọn (đọc lại bằng duyệt lưới)

#### HKG_TVT_14 — F5 và Back trình duyệt khi đang ở thư mục con → ghi nhận giữ vị trí hay về gốc / rời màn
- Priority: P3 · blockedCause: FEATURE
- Thực tế: Không tạo/vào được thư mục «Tài liệu của tôi» (bước dựng) — chặn bởi TVT_21.
- Dọn: Tài liệu của tôi: còn 0 dòng «QA-AUTOTEST TVT_14 202612181613…» sau dọn (đọc lại bằng duyệt lưới)

#### HKG_TVT_15 — Bấm tiêu đề cột «Tên tài liệu» / «Thời gian sửa đổi» → ghi nhận có sắp xếp; ghi thứ tự mặc định của 3 tệp
- Priority: P3 · blockedCause: FEATURE
- Thực tế: Không tạo/vào được thư mục «Tài liệu của tôi» (bước dựng) — chặn bởi TVT_21.
- Dọn: Tài liệu của tôi: còn 0 dòng «QA-AUTOTEST TVT_15 202612181613…» sau dọn (đọc lại bằng duyệt lưới)

### PASS
#### HKG_TVT_02 — chu_tri (Lãnh đạo): menu có «Thư viện tài liệu», mở được màn với cùng cây và cột như admin_A
- Priority: P2
- Thực tế: Menu có mục = true; bấm được = true; URL = /admin/document-library; cây = [Thư viện văn bản | Thư viện cá nhân | Thư viện dùng chung]; cột = Tên tài liệu, Mô tả, Thời gian sửa đổi; chặn quyền = false.
- Bằng chứng: evidence/HKG_TVT_02/HKG_TVT_02__buoc2-man-hinh.png

#### HKG_TVT_07 — Thư viện dùng chung: admin_A, chu_tri, thanh_vien lần lượt mở «Thư viện dùng chung» — ghi nhận ai thấy những gì
- Priority: P2
- Thực tế: Đường dẫn admin_A: Thư viện văn bản › undefined › Thư viện dùng chung. admin_A 3 dòng: [Tài liệu quan trọng 19/11/2026 | Thư mục gốc 04/12/2026 18:43 | QA-AUTOTEST TVT_SEC 202612031053 Mat.pdf 03/12/2026] · chu_tri 3 dòng: [Tài liệu quan trọng 19/11/2026 | Thư mục gốc 04/12/2026 18:43 | QA-AUTOTEST TVT_SEC 202612031053 Mat.pdf 03/12/2026] · thanh_vien 3 dòng: [Tài liệu quan trọng 19/11/2026 | Thư mục gốc 04/12/2026 18:43 | QA-AUTOTEST TVT_SEC 202612031053 Mat.pdf 03/12/2026]. [PENDING Q-HKG-211: so sánh ai thấy gì chỉ chép, không chấm]. Mở được cả ba, không 5xx.
- Bằng chứng: evidence/HKG_TVT_07/HKG_TVT_07__buoc1-admin_A.png · evidence/HKG_TVT_07/HKG_TVT_07__buoc-chu_tri.png · evidence/HKG_TVT_07/HKG_TVT_07__buoc-thanh_vien.png

#### HKG_TVT_08 — Mặc định khi mở: đứng ở gốc «Thư viện văn bản», lưới đúng 2 dòng «Thư viện cá nhân» · «Thư viện dùng chung», thời gian dạng dd/mm/yyyy HH:mm
- Priority: P2
- Thực tế: Đường dẫn: Thư viện văn bản; lưới 2 dòng: «Thư viện cá nhân 17/12/2026 11:03 | Thư viện dùng chung 19/11/2026 11:22»; thời gian: 17/12/2026 11:03, 19/11/2026 11:22; cây: [Thư viện văn bản | Thư viện cá nhân | Thư viện dùng chung | Tài liệu quan trọng | Thư mục gốc].
- Bằng chứng: evidence/HKG_TVT_08/HKG_TVT_08__buoc1-goc.png

#### HKG_TVT_10 — Bấm mục «Thư viện cá nhân» ở cây trái → ghi nhận có điều hướng không (khảo sát: không đổi đường dẫn)
- Priority: P2
- Thực tế: bấm «Thư viện cá nhân» (được): đường dẫn = Thư viện văn bản › undefined; lưới = 2 dòng · bấm «Thư viện dùng chung» (được): đường dẫn = Thư viện văn bản › undefined; lưới = 2 dòng · bấm «Thư viện văn bản» (được): đường dẫn = Thư viện văn bản › undefined; lưới = 2 dòng. [PENDING Q-HKG-216: có điều hướng không — chỉ chép].
- Bằng chứng: evidence/HKG_TVT_10/HKG_TVT_10__buoc-Thư-viện-cá-nhân.png · evidence/HKG_TVT_10/HKG_TVT_10__buoc-Thư-viện-dùng-chung.png · evidence/HKG_TVT_10/HKG_TVT_10__buoc-Thư-viện-văn-bản.png


---

## results/w6-tvt-p2-2026-12-18T09-17-02/BATCH-REPORT.md

## Báo cáo kiểm thử — HKG wave 6 (w6-tvt-p2)

### Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: 056e1291 · bundle app-CZGmFnbk.js   | Tài khoản: admin_A, chu_tri, thanh_vien
- Thời điểm: 2026-12-18T09:17:02.468Z → 2026-12-18T09:18:39.890Z

- Run ID: 202612181617 | Môi trường: stag
- Tiến độ: 3 case · PASS 1 · FAIL 1 · BLOCKED 1 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — 2 dòng gốc, cây «Thư viện văn bản», fixture có  ·  Vệ sinh dữ liệu: SẠCH

### FAIL
#### HKG_TVT_41 — Tải lên khi đang ở thư mục cấp 2 → tệp ở đúng thư mục cấp 2, không ở thư mục cha
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Trong TM-B: «QA-AUTOTEST TVT_41 202612181617 Cấp 2.pdf 18/12/2026 16:17 100 KB» (thời gian ≈ hiện tại = true); TM-A: 1 dòng [Cấp 2.pdf] (chỉ TM-B, không tệp = false). Dialog tải: «».
- Bằng chứng: evidence/HKG_TVT_41/HKG_TVT_41__buoc3-trong-TM-B.png · evidence/HKG_TVT_41/HKG_TVT_41__buoc4-TM-A.png
- Dọn: Tài liệu của tôi: không có nút Xóa; không có nút Xóa; không có nút Xóa; không có nút Xóa; còn 1 dòng «QA-AUTOTEST TVT_41 202612181617…» sau dọn (đọc lại bằng duyệt lưới)

### BLOCKED
#### HKG_TVT_86 — Tệp đã duyệt → «Hủy duyệt» → ghi nhận trạng thái, tệp còn ở dùng chung không
- Priority: P2 · blockedCause: FEATURE
- Thực tế: Không tạo/vào được thư mục «Tài liệu của tôi» (bước dựng) — chặn bởi TVT_21. / không ra tệp.
- Dọn: dùng chung: còn 0 dòng «QA-AUTOTEST TVT_86 202612181617…» sau dọn · Tài liệu của tôi: còn 0 dòng «QA-AUTOTEST TVT_86 202612181617…» sau dọn (đọc lại bằng duyệt lưới)

### PASS
#### HKG_TVT_02 — chu_tri (Lãnh đạo): menu có «Thư viện tài liệu», mở được màn với cùng cây và cột như admin_A
- Priority: P2
- Thực tế: Menu có mục = true; bấm được = true; URL = /admin/document-library; cây = [Thư viện văn bản | Thư viện cá nhân | Thư viện dùng chung]; cột = Tên tài liệu, Mô tả, Thời gian sửa đổi; chặn quyền = false.
- Bằng chứng: evidence/HKG_TVT_02/HKG_TVT_02__buoc2-man-hinh.png


---

## results/w7-lh2-2026-12-18T10-33-16/BATCH-REPORT.md

## Báo cáo wave 7 · Lịch họp (lượt bổ sung)

### Dấu vân tay môi trường
- URL: https://imeeting.ddns.net · Run ID 202612181733 · 2026-12-18T10:33:16.512Z → 2026-12-18T10:33:25.941Z
- Tài khoản (alias): admin_A, chu_tri, thu_ky, thanh_vien, ho_tro, quan_ly, nguoi_duyet_tl, nguoi_uy_quyen · lane: ui(+api đọc) · security: KHÔNG chạy (chưa gọi tên lane trong lượt)
- Tiến độ: 0 case · PASS 0 · FAIL 0 · RECORDED 0 · BLOCKED 0 · NOT_RUN 0
- Dọn: (không tạo phiên)


---

## results/w7-lh2-2026-12-18T10-33-39/BATCH-REPORT.md

## Báo cáo wave 7 · Lịch họp (lượt bổ sung)

### Dấu vân tay môi trường
- URL: https://imeeting.ddns.net · Run ID 202612181733 · 2026-12-18T10:33:39.906Z → 2026-12-18T10:34:03.022Z
- Tài khoản (alias): admin_A, chu_tri, thu_ky, thanh_vien, ho_tro, quan_ly, nguoi_duyet_tl, nguoi_uy_quyen · lane: ui(+api đọc) · security: KHÔNG chạy (chưa gọi tên lane trong lượt)
- Tiến độ: 1 case · PASS 0 · FAIL 0 · RECORDED 0 · BLOCKED 1 · NOT_RUN 0
- Dọn: QA-AUTOTEST LH_17 <RUN_ID>: sạch

### BLOCKED
#### HKG_LH_17 · TOOL
- D-94 Year: {"appts":3,"cells":0,"withEvent":7}; bấm ô ngày mai → chế độ «(không đổi / không bấm được)» (kỳ vọng Day)
- Bằng chứng: evidence/HKG_LH_17/HKG_LH_17__year.png · evidence/HKG_LH_17/HKG_LH_17__sau-bam.png


---

## results/wave3-d105-full-rerun-2026-12-18T08-36-40/BATCH-REPORT.md

## Báo cáo — HKG D-105 full (tránh #8817, fixture ĐV)

### Dấu vân tay
- URL: https://imeeting.ddns.net
- Fixture ĐV: QA-AUTOTEST Đơn vị test HKG (trưởng chu_tri)
- Bug tránh: L-148 #8817
- Run: wave3-d105-full-rerun-2026-12-18T08-36-40

PASS 1 · FAIL 2 · BLOCKED 0 · tổng 3

### Chi tiết
- **HKG_UQ_88** FAIL — Lệch: saved
- **HKG_UQ_91** PASS — TV chưa cử bị chặn màn chờ
- **HKG_UQ_92** FAIL — Lệch: truongMoiThaoTac


---

## results/wave3-d105-moi-gap-p1-rerun-2026-12-18T08-19-00/BATCH-REPORT.md

## Báo cáo — HKG D-105b gap P1 (MOI_38…56)

### Dấu vân tay
- URL: https://imeeting.ddns.net
- Fixture ĐV: QA-AUTOTEST Đơn vị test HKG
- Run: wave3-d105-moi-gap-p1-rerun-2026-12-18T08-19-00

PASS 0 · FAIL 2 · BLOCKED 0 · tổng 2

### Chi tiết
- **HKG_MOI_44** FAIL — Lệch: truongKhongMacDinh
- **HKG_MOI_47** FAIL — Lệch: afterGone


---

## results/probe-d110-111-2026-12-21T06-13-00/BATCH-REPORT.md

## Báo cáo kiểm thử — HKG wave 6 (probe-d110-111)

### Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: 056e1291 · bundle app-CZGmFnbk.js   | Tài khoản: admin_A, chu_tri, thanh_vien, thu_ky, ho_tro
- Thời điểm: 2026-12-21T06:13:00.609Z → 2026-12-21T06:15:05.742Z

- Run ID: 202612211313 | Môi trường: stag
- Tiến độ: 2 case · PASS 1 · FAIL 0 · BLOCKED 1 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — alias, phiên mẫu, nút Sửa, fixture (pdf10MB, ppt)  ·  Vệ sinh dữ liệu: SẠCH

### BLOCKED
#### HKG_GME_41 — Trình soạn sửa: công cụ như tạo mới
- Priority: P2 · blockedCause: TOOL
- Thực tế: Undo=true Redo=true; Image=input; TOOL: không thấy nút Table/Bảng
- Bằng chứng: evidence/HKG_GME_41/HKG_GME_41__trinh-sua.png · evidence/HKG_GME_41/HKG_GME_41__image.png · evidence/HKG_GME_41/HKG_GME_41__table.png
- Dọn: phiên 68a9253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_41 202612211313» sau dọn (đọc lại OData)

### PASS
#### HKG_GME_21 — Xuất Word + Xuất PDF có nội dung đã gõ
- Priority: P2
- Thực tế: Word «Giấy mời.docx» 3284B marker=true; PDF «giay-moi.pdf» 17851B.
- Bằng chứng: evidence/HKG_GME_21/HKG_GME_21__sau-xuat-word.png · evidence/HKG_GME_21/HKG_GME_21__sau-xuat-pdf.png
- Dọn: phiên 68a9253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_21 202612211313» sau dọn (đọc lại OData)


---

## results/w6-tvt-p2-2026-12-21T05-13-53/BATCH-REPORT.md

## Báo cáo kiểm thử — HKG wave 6 (w6-tvt-p2)

### Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: 056e1291 · bundle app-CZGmFnbk.js   | Tài khoản: admin_A, chu_tri, thanh_vien
- Thời điểm: 2026-12-21T05:13:53.309Z → 2026-12-21T05:15:04.194Z

- Run ID: 202612211213 | Môi trường: stag
- Tiến độ: 2 case · PASS 1 · FAIL 0 · BLOCKED 1 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — 2 dòng gốc, cây «Thư viện văn bản», fixture có  ·  Vệ sinh dữ liệu: —

Dừng vì cleanup chưa được xác minh.

### BLOCKED
#### HKG_TVT_41 — Tải lên khi đang ở thư mục cấp 2 → tệp ở đúng thư mục cấp 2, không ở thư mục cha
- Priority: P2 · blockedCause: FEATURE
- Thực tế: Không tạo/vào được TM-B.
- Dọn: CLEANUP_FAILED: page.waitForSelector: Timeout 30000ms exceeded.

### PASS
#### HKG_TVT_02 — chu_tri (Lãnh đạo): menu có «Thư viện tài liệu», mở được màn với cùng cây và cột như admin_A
- Priority: P2
- Thực tế: Menu có mục = true; bấm được = true; URL = /admin/document-library; cây = [Thư viện văn bản | Thư viện cá nhân | Thư viện dùng chung]; cột = Tên tài liệu, Mô tả, Thời gian sửa đổi; chặn quyền = false.
- Bằng chứng: evidence/HKG_TVT_02/HKG_TVT_02__buoc2-man-hinh.png
