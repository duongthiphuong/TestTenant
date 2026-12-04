### L-161 · [Họp không giấy] - Không tìm thấy thông tin người dùng khi tạo phiên họp do mới tạo — **CAO**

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

### L-162 · [Quản lý phiên họp] Không hiển thị danh sách đối tượng khi mở chức năng tìm kiếm nâng cao tại Thành phần tham gia mặc định — **CAO**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · trạng thái ADO: Ready For Test · Priority 2

**Tái hiện:** - Truy cập màn hình Quản lý phiên họp → Loại phiên họp. - Chọn sửa một loại phiên họp bất kỳ. - Tại mục Thành phần tham gia mặc định, click vào một trong các trường: Chủ trì, Thư ký, Người tham gia, Khách mời hoặc Người hỗ trợ. - Chọn chức năng tìm kiếm nâng cao. - Quan sát giao diện Thêm thành phần tham dự. Actual Result: - Hệ thống mở panel Thêm thành phần tham dự. - Tại tab Tất cả, danh sách đối tượng không hiển thị dữ liệu, chỉ hiển thị thông báo "Không tìm thấy giá trị tương ứng". - Người dùng không thể tìm kiếm và lựa chọn thành phần tham dự từ danh sách. Expected Result: - Khi mở chức năng tìm kiếm nâng cao, hệ thống hiển thị đầy đủ danh sách đối tượng có thể lựa chọn. - Người dùng có thể tìm kiếm theo từ khóa và lọc theo các tab Tất cả, Đơn vị, Nhóm. - Người dùng có thể lựa chọn và thêm đối tượng vào đúng trường thành phần tham gia mặc định tương ứng.

**Mong đợi:** Result: - Khi mở chức năng tìm kiếm nâng cao, hệ thống hiển thị đầy đủ danh sách đối tượng có thể lựa chọn. - Người dùng có thể tìm kiếm theo từ khóa và lọc theo các tab Tất cả, Đơn vị, Nhóm. - Người dùng có thể lựa chọn và thêm đối tượng vào đúng trường thành phần tham gia mặc định tương ứng.

**Thực tế:** Result: - Hệ thống mở panel Thêm thành phần tham dự. - Tại tab Tất cả, danh sách đối tượng không hiển thị dữ liệu, chỉ hiển thị thông báo "Không tìm thấy giá trị tương ứng". - Người dùng không thể tìm kiếm và lựa chọn thành phần tham dự từ danh sách. Expected Result: - Khi mở chức năng tìm kiếm nâng cao, hệ thống hiển thị đầy đủ danh sách đối tượng có thể lựa chọn. - Người dùng có thể tìm kiếm theo từ khóa và lọc theo các tab Tất cả, Đơn vị, Nhóm. - Người dùng có thể lựa chọn và thêm đối tượng vào đúng trường thành phần tham gia mặc định tương ứng.

**Case:** `—` (chưa gắn case; đối soát testcase sau)

**ADO:** #8726 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint 34-2026 form 17-8 to 21-8?workitem=8726

**Ghi chú sync:** Created 2026-11-19 bởi Phuong; assigned Huy Hoàng Phạm. Ticket đã log trên ADO nhưng chưa có trong sổ BUG-LIST.

---

### L-163 · [Quản lý phiên họp] Sử dụng Checkbox không phù hợp với trường Chủ trì và Thư ký trong chức năng Thêm thành phần tham dự — **Trung bình**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · trạng thái ADO: Doing · Priority 3

**Tái hiện:** - Truy cập chức năng Tạo mới phiên họp. - Tại mục Thành phần tham dự, nhấn nút thêm người tại trường Chủ trì hoặc Thư ký. - Quan sát danh sách người dùng được hiển thị tại panel Thêm thành phần. - Kiểm tra loại control được sử dụng để lựa chọn người dùng. Actual Result: Trường Chủ trì và Thư ký chỉ cho phép lựa chọn một người nhưng danh sách đối tượng lại sử dụng Checkbox (cho phép lựa chọn nhiều đối tượng), không phù hợp với quy tắc lựa chọn của hai trường này. Expected Result: - Đối với trường Chủ trì và Thư ký: Sử dụng Radio Button hoặc cơ chế lựa chọn đơn (Single Select), đảm bảo mỗi trường chỉ được chọn tối đa một người. - Đối với trường Người tham gia, Khách mời và Người hỗ trợ: Tiếp tục sử dụng Checkbox (Multiple Select) nếu nghiệp vụ cho phép lựa chọn nhiều người. - Giao diện và hành vi lựa chọn cần nhất quán với quy tắc nghiệp vụ của từng loại thành phần tham dự.

**Mong đợi:** Result: - Đối với trường Chủ trì và Thư ký: Sử dụng Radio Button hoặc cơ chế lựa chọn đơn (Single Select), đảm bảo mỗi trường chỉ được chọn tối đa một người. - Đối với trường Người tham gia, Khách mời và Người hỗ trợ: Tiếp tục sử dụng Checkbox (Multiple Select) nếu nghiệp vụ cho phép lựa chọn nhiều người. - Giao diện và hành vi lựa chọn cần nhất quán với quy tắc nghiệp vụ của từng loại thành phần tham dự.

**Thực tế:** Result: Trường Chủ trì và Thư ký chỉ cho phép lựa chọn một người nhưng danh sách đối tượng lại sử dụng Checkbox (cho phép lựa chọn nhiều đối tượng), không phù hợp với quy tắc lựa chọn của hai trường này. Expected Result: - Đối với trường Chủ trì và Thư ký: Sử dụng Radio Button hoặc cơ chế lựa chọn đơn (Single Select), đảm bảo mỗi trường chỉ được chọn tối đa một người. - Đối với trường Người tham gia, Khách mời và Người hỗ trợ: Tiếp tục sử dụng Checkbox (Multiple Select) nếu nghiệp vụ cho phép lựa chọn nhiều người. - Giao diện và hành vi lựa chọn cần nhất quán với quy tắc nghiệp vụ của từng loại thành phần tham dự.

**Case:** `—` (chưa gắn case; đối soát testcase sau)

**ADO:** #8728 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint 34-2026 form 17-8 to 21-8?workitem=8728

**Ghi chú sync:** Created 2026-11-19 bởi Phuong; assigned Huy Hoàng Phạm. Ticket đã log trên ADO nhưng chưa có trong sổ BUG-LIST.

---

### L-164 · [Giấy mời họp] Label bị chồng lấn với Input/Dropdown tại các Popup công cụ soạn thảo — **Thấp**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · trạng thái ADO: Doing · Priority 4

**Tái hiện:** - Truy cập chức năng Tạo mới giấy mời họp. - Mở lần lượt các công cụ: - Bảng → Chèn bảng. - Phông chữ. - Đoạn văn. - Liên kết → Chèn siêu liên kết. - Quan sát bố cục Label và các trường nhập liệu trong Popup. Actual Result: Label của các trường bị chồng lấn lên Input/Dropdown hoặc hiển thị sát, đè lên đường viền của trường nhập liệu. Khoảng cách giữa Label và Input không đồng nhất, khiến giao diện bị lỗi bố cục và khó quan sát nội dung. Expected Result: - Label phải hiển thị rõ ràng phía trên Input/Dropdown tương ứng. - Có khoảng cách hợp lý giữa Label và trường nhập liệu. - Các trường nhập liệu không bị chồng lấn hoặc che khuất nội dung. - Bố cục các Popup cần được hiển thị đồng nhất, đảm bảo dễ đọc và dễ thao tác.

**Mong đợi:** Result: - Label phải hiển thị rõ ràng phía trên Input/Dropdown tương ứng. - Có khoảng cách hợp lý giữa Label và trường nhập liệu. - Các trường nhập liệu không bị chồng lấn hoặc che khuất nội dung. - Bố cục các Popup cần được hiển thị đồng nhất, đảm bảo dễ đọc và dễ thao tác.

**Thực tế:** Result: Label của các trường bị chồng lấn lên Input/Dropdown hoặc hiển thị sát, đè lên đường viền của trường nhập liệu. Khoảng cách giữa Label và Input không đồng nhất, khiến giao diện bị lỗi bố cục và khó quan sát nội dung. Expected Result: - Label phải hiển thị rõ ràng phía trên Input/Dropdown tương ứng. - Có khoảng cách hợp lý giữa Label và trường nhập liệu. - Các trường nhập liệu không bị chồng lấn hoặc che khuất nội dung. - Bố cục các Popup cần được hiển thị đồng nhất, đảm bảo dễ đọc và dễ thao tác.

**Case:** `—` (chưa gắn case; đối soát testcase sau)

**ADO:** #8797 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint 34-2026 form 17-8 to 21-8?workitem=8797

**Ghi chú sync:** Created 2026-11-26 bởi Phuong; assigned Huy Hoàng Phạm. Ticket đã log trên ADO nhưng chưa có trong sổ BUG-LIST.

---

### L-165 · [Giấy mời họp] Dropdown hiển thị giá trị không hợp lệ (undefined0, undefined5) tại Popup Đoạn văn — **Thấp**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · trạng thái ADO: To Do · Priority 4

**Tái hiện:** - Truy cập chức năng Tạo mới giấy mời họp. - Chọn công cụ Đoạn văn. - Quan sát các Dropdown tại tab Thụt lề và Khoảng cách. Actual Result: Một số Dropdown hiển thị giá trị không hợp lệ như 0undefined0 , 0undefined5 (theo nội dung hiển thị trên ảnh), thay vì giá trị định dạng có ý nghĩa. Expected Result: Các Dropdown phải hiển thị đúng giá trị và đơn vị tương ứng theo cấu hình định dạng văn bản. Không được xuất hiện các giá trị undefined hoặc dữ liệu không hợp lệ.

**Mong đợi:** Result: Các Dropdown phải hiển thị đúng giá trị và đơn vị tương ứng theo cấu hình định dạng văn bản. Không được xuất hiện các giá trị undefined hoặc dữ liệu không hợp lệ.

**Thực tế:** Result: Một số Dropdown hiển thị giá trị không hợp lệ như 0undefined0 , 0undefined5 (theo nội dung hiển thị trên ảnh), thay vì giá trị định dạng có ý nghĩa. Expected Result: Các Dropdown phải hiển thị đúng giá trị và đơn vị tương ứng theo cấu hình định dạng văn bản. Không được xuất hiện các giá trị undefined hoặc dữ liệu không hợp lệ.

**Case:** `—` (chưa gắn case; đối soát testcase sau)

**ADO:** #8798 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint 34-2026 form 17-8 to 21-8?workitem=8798

**Ghi chú sync:** Created 2026-11-26 bởi Phuong; assigned Minh Nguy. Ticket đã log trên ADO nhưng chưa có trong sổ BUG-LIST.

---

### L-166 · [Thư viện tài liệu] Không mở được file PDF trên thư viện tài liệu — **CAO**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · trạng thái ADO: Doing · Priority 2

**Tái hiện:** - Truy cập chức năng Quản lý phiếu → Thư viện tài liệu. - Mở thư mục có chứa tài liệu PDF. - Nhấn chọn một file PDF (ví dụ: 06_NhomRieng_PhuLuc.pdf ). - Quan sát giao diện xem trước tài liệu. Kết quả thực tế: Giao diện xem trước được mở nhưng nội dung PDF không hiển thị, hệ thống thông báo "Không mở được tài liệu này." Kết quả mong muốn: Hệ thống tải và hiển thị đầy đủ nội dung file PDF trên giao diện xem trước. Trường hợp không thể xem trước, cần có thông báo lỗi rõ ràng và cung cấp phương án tải tài liệu về để xem.

**Mong đợi:** — (xem ADO)

**Thực tế:** Giao diện xem trước được mở nhưng nội dung PDF không hiển thị, hệ thống thông báo "Không mở được tài liệu này." Kết quả mong muốn: Hệ thống tải và hiển thị đầy đủ nội dung file PDF trên giao diện xem trước. Trường hợp không thể xem trước, cần có thông báo lỗi rõ ràng và cung cấp phương án tải tài liệu về để xem.

**Case:** `—` (chưa gắn case; đối soát testcase sau)

**ADO:** #8803 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint 34-2026 form 17-8 to 21-8?workitem=8803

**Ghi chú sync:** Created 2026-11-26 bởi Phuong; assigned Huy Hoàng Phạm. Ticket đã log trên ADO nhưng chưa có trong sổ BUG-LIST.

---

### L-167 · [Biểu mẫu] Không hiển thị biểu mẫu PDF khi tạo giấy mời từ biểu mẫu — **CAO**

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

### L-168 · [Biểu mẫu] Không hiển thị nội dung biểu mẫu PDF khi mở chức năng thiết kế — **CAO**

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

### L-169 · [Phiên họp] Thực hiện chọn loại phòng họp có 3 thư ký A, B, C sau đó thực hiện kiểm tra hiển thị thư ký Lỗi: hệ thống mặc định chọn 3 thư ký A,B, C — **Trung bình**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · trạng thái ADO: Doing · Priority 3

**Tái hiện:** thực hiện: - Thực hiện tạo loại phòng A có 3 thư ký A, B, C - Thực hiện tạo phiên họp với loại phòng A Kết quả thực tế: Hệ thống hiển thị phiên họp với 3 thư ký A, B, C (Chi tiết video đính kèm) Mong muốn: Buộc người dùng phải chọn 1 trong 3 thư ký vì thư ký chỉ được chọn 1 người

**Mong đợi:** — (xem ADO)

**Thực tế:** Hệ thống hiển thị phiên họp với 3 thư ký A, B, C (Chi tiết video đính kèm) Mong muốn: Buộc người dùng phải chọn 1 trong 3 thư ký vì thư ký chỉ được chọn 1 người

**Case:** `—` (chưa gắn case; đối soát testcase sau)

**ADO:** #8853 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint 34-2026 form 17-8 to 21-8?workitem=8853

**Ghi chú sync:** Created 2026-11-30 bởi Trang Ly; assigned Huy Hoàng Phạm. Ticket đã log trên ADO nhưng chưa có trong sổ BUG-LIST.

---

### L-170 · [Giấy mời] Trạng thái nút “Xác nhận chọn file” không đồng nhất khi mở thư mục bằng mũi tên và click trực tiếp vào thư mục — **CAO**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · trạng thái ADO: To Do · Priority 2

**Tái hiện:** - Truy cập chức năng Tạo phiên họp. - Tại mục Giấy mời, chọn Chọn từ thư viện tài liệu . - Click vào mũi tên bên trái thư mục để mở danh sách thư mục con. - Quan sát nút Xác nhận chọn file . - Click trực tiếp vào tên thư mục để mở thư mục đó. - Quan sát lại trạng thái nút. Actual Result: < như video> - Khi mở thư mục con bằng cách click vào mũi tên bên trái, nút Xác nhận chọn file vẫn hiển thị. - Khi click trực tiếp vào tên thư mục, nút Xác nhận chọn file biến mất. Expected Result: Trạng thái hiển thị nút Xác nhận chọn file cần nhất quán giữa hai thao tác mở thư mục. Không nên phụ thuộc vào cách người dùng mở thư mục (click mũi tên hay click trực tiếp vào tên thư mục).

**Mong đợi:** Result: Trạng thái hiển thị nút Xác nhận chọn file cần nhất quán giữa hai thao tác mở thư mục. Không nên phụ thuộc vào cách người dùng mở thư mục (click mũi tên hay click trực tiếp vào tên thư mục).

**Thực tế:** Result: < như video> - Khi mở thư mục con bằng cách click vào mũi tên bên trái, nút Xác nhận chọn file vẫn hiển thị. - Khi click trực tiếp vào tên thư mục, nút Xác nhận chọn file biến mất. Expected Result: Trạng thái hiển thị nút Xác nhận chọn file cần nhất quán giữa hai thao tác mở thư mục. Không nên phụ thuộc vào cách người dùng mở thư mục (click mũi tên hay click trực tiếp vào tên thư mục).

**Case:** `—` (chưa gắn case; đối soát testcase sau)

**ADO:** #8856 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint 34-2026 form 17-8 to 21-8?workitem=8856

**Ghi chú sync:** Created 2026-11-30 bởi Phuong; assigned Huy Hoàng Phạm. Ticket đã log trên ADO nhưng chưa có trong sổ BUG-LIST.

---

### L-171 · [Phiên họp] Không thể tạo thư mục mới trong khu vực Cá nhân khi phiên họp đang diễn ra – API trả lỗi 500 — **CAO**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · trạng thái ADO: Doing · Priority 2

**Tái hiện:** - Truy cập một phiên họp đang diễn ra bằng tài khoản Chủ trì. - Tại khu vực Tài liệu, chọn tab Cá nhân . - Click Thư mục mới . - Nhập tên thư mục (ví dụ: 22 ). - Click Tạo . - Kiểm tra kết quả trên giao diện và Network. Actual Result: - Không tạo được thư mục mới. - API tạo thư mục trả về 500 Internal Server Error (Method: POST). - Thư mục không được tạo thành công. - Expected Result: Hệ thống tạo thư mục mới thành công trong khu vực Cá nhân và hiển thị thư mục vừa tạo trong danh sách tài liệu. Thông tin kỹ thuật: - Request Method: POST - Status Code: 500 Internal Server Error - API: .../api/meetings/.../personal-documents/folders - Thời điểm ghi nhận: 01/12/2026.

**Mong đợi:** Result: Hệ thống tạo thư mục mới thành công trong khu vực Cá nhân và hiển thị thư mục vừa tạo trong danh sách tài liệu. Thông tin kỹ thuật: - Request Method: POST - Status Code: 500 Internal Server Error - API: .../api/meetings/.../personal-documents/folders - Thời điểm ghi nhận: 01/12/2026.

**Thực tế:** Result: - Không tạo được thư mục mới. - API tạo thư mục trả về 500 Internal Server Error (Method: POST). - Thư mục không được tạo thành công. - Expected Result: Hệ thống tạo thư mục mới thành công trong khu vực Cá nhân và hiển thị thư mục vừa tạo trong danh sách tài liệu. Thông tin kỹ thuật: - Request Method: POST - Status Code: 500 Internal Server Error - API: .../api/meetings/.../personal-documents/folders - Thời điểm ghi nhận: 01/12/2026.

**Case:** `—` (chưa gắn case; đối soát testcase sau)

**ADO:** #8865 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint 34-2026 form 17-8 to 21-8?workitem=8865

**Ghi chú sync:** Created 2026-12-01 bởi Phuong; assigned Huy Hoàng Phạm. Ticket đã log trên ADO nhưng chưa có trong sổ BUG-LIST.

---

### L-172 · [Phiên họp] Hiển thị sai tên và ảnh đại diện người phát biểu – hiển thị thông tin của Chủ trì thay vì Thư ký — **CAO**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · trạng thái ADO: Doing · Priority 2

**Tái hiện:** - Đăng nhập tài khoản A có vai trò Thư ký trong phiên họp và được phân quyền duyệt tài liệu. - Đăng nhập tài khoản B (admin – Chủ trì) trên một trình duyệt khác. - Tham gia cùng một phiên họp bằng cả hai tài khoản. - Sử dụng tài khoản A để gửi nội dung phát biểu trong mục Diễn biến. - Quan sát tên và ảnh đại diện hiển thị tại nội dung vừa gửi. Actual Result: <như video> Khi tài khoản A (Thư ký) phát biểu, hệ thống lại hiển thị tên và ảnh đại diện của tài khoản B (admin – Chủ trì), không đúng với tài khoản thực hiện thao tác. Expected Result: Hệ thống phải hiển thị đúng tên và ảnh đại diện của tài khoản thực tế gửi nội dung phát biểu (tài khoản A – Thư ký).

**Mong đợi:** Result: Hệ thống phải hiển thị đúng tên và ảnh đại diện của tài khoản thực tế gửi nội dung phát biểu (tài khoản A – Thư ký).

**Thực tế:** Result: <như video> Khi tài khoản A (Thư ký) phát biểu, hệ thống lại hiển thị tên và ảnh đại diện của tài khoản B (admin – Chủ trì), không đúng với tài khoản thực hiện thao tác. Expected Result: Hệ thống phải hiển thị đúng tên và ảnh đại diện của tài khoản thực tế gửi nội dung phát biểu (tài khoản A – Thư ký).

**Case:** `—` (chưa gắn case; đối soát testcase sau)

**ADO:** #8867 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint 34-2026 form 17-8 to 21-8?workitem=8867

**Ghi chú sync:** Created 2026-12-01 bởi Phuong; assigned Huy Hoàng Phạm. Ticket đã log trên ADO nhưng chưa có trong sổ BUG-LIST.

---

### L-173 · [Phiên họp] Danh sách ghi chú chưa hiển thị thông tin người tạo, thời gian tạo và sắp xếp sai thứ tự — **Trung bình**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · trạng thái ADO: Doing · Priority 3

**Tái hiện:** - Truy cập một phiên họp đang diễn ra. - Mở chức năng Ghi chú . - Tạo nhiều ghi chú với nội dung khác nhau. - Quan sát danh sách ghi chú sau khi tạo. Actual Result: - Danh sách ghi chú không hiển thị thông tin người tạo ghi chú. - Không hiển thị thời gian tạo ghi chú. - Ghi chú mới nhất đang hiển thị ở trên cùng. Expected Result: - Mỗi ghi chú cần hiển thị đầy đủ: - Người tạo ghi chú. - Thời gian tạo ghi chú. - Nội dung ghi chú. - Sắp xếp ghi chú theo thời gian tạo tăng dần: ghi chú cũ ở trên, ghi chú mới nhất ở dưới cùng .

**Mong đợi:** Result: - Mỗi ghi chú cần hiển thị đầy đủ: - Người tạo ghi chú. - Thời gian tạo ghi chú. - Nội dung ghi chú. - Sắp xếp ghi chú theo thời gian tạo tăng dần: ghi chú cũ ở trên, ghi chú mới nhất ở dưới cùng .

**Thực tế:** Result: - Danh sách ghi chú không hiển thị thông tin người tạo ghi chú. - Không hiển thị thời gian tạo ghi chú. - Ghi chú mới nhất đang hiển thị ở trên cùng. Expected Result: - Mỗi ghi chú cần hiển thị đầy đủ: - Người tạo ghi chú. - Thời gian tạo ghi chú. - Nội dung ghi chú. - Sắp xếp ghi chú theo thời gian tạo tăng dần: ghi chú cũ ở trên, ghi chú mới nhất ở dưới cùng .

**Case:** `—` (chưa gắn case; đối soát testcase sau)

**ADO:** #8869 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint 34-2026 form 17-8 to 21-8?workitem=8869

**Ghi chú sync:** Created 2026-12-01 bởi Phuong; assigned Huy Hoàng Phạm. Ticket đã log trên ADO nhưng chưa có trong sổ BUG-LIST.

---

### L-174 · [Phiên họp] Vẫn cho phép thêm/sửa nội dung phát biểu sau khi đã kết thúc phát biểu — **CAO**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · trạng thái ADO: Doing · Priority 2

**Tái hiện:** - Đăng nhập bằng tài khoản người tham gia (ví dụ: Trang), không phải Chủ trì. - Truy cập phiên họp đang diễn ra. - Thực hiện đăng ký phát biểu và chờ Chủ trì duyệt. - Trong khi phát biểu đang được duyệt, thực hiện thêm hoặc chỉnh sửa nội dung phát biểu. - Sau khi Chủ trì cho phép phát biểu, thực hiện kết thúc phát biểu. - Quan sát các nút thao tác trên nội dung phát biểu sau khi kết thúc. Actual Result: <như video> Sau khi người tham gia kết thúc phát biểu, hệ thống vẫn hiển thị các nút Thêm (+) và Sửa (✎) trên nội dung phát biểu, cho phép người dùng tiếp tục thay đổi nội dung. Expected Result: - Khi phát biểu đang chờ duyệt: Không cho phép chỉnh sửa nội dung nếu chưa được duyệt (theo trạng thái hiện tại). - Khi phát biểu đã được duyệt và đang diễn ra: Cho phép người tham gia thêm/sửa nội dung phát biểu. - Khi phát biểu đã kết thúc: Ẩn các nút Thêm (+) và Sửa (✎) , không cho phép thêm hoặc chỉnh sửa nội dung phát biểu đã kết thúc.

**Mong đợi:** Result: - Khi phát biểu đang chờ duyệt: Không cho phép chỉnh sửa nội dung nếu chưa được duyệt (theo trạng thái hiện tại). - Khi phát biểu đã được duyệt và đang diễn ra: Cho phép người tham gia thêm/sửa nội dung phát biểu. - Khi phát biểu đã kết thúc: Ẩn các nút Thêm (+) và Sửa (✎) , không cho phép thêm hoặc chỉnh sửa nội dung phát biểu đã kết thúc.

**Thực tế:** Result: <như video> Sau khi người tham gia kết thúc phát biểu, hệ thống vẫn hiển thị các nút Thêm (+) và Sửa (✎) trên nội dung phát biểu, cho phép người dùng tiếp tục thay đổi nội dung. Expected Result: - Khi phát biểu đang chờ duyệt: Không cho phép chỉnh sửa nội dung nếu chưa được duyệt (theo trạng thái hiện tại). - Khi phát biểu đã được duyệt và đang diễn ra: Cho phép người tham gia thêm/sửa nội dung phát biểu. - Khi phát biểu đã kết thúc: Ẩn các nút Thêm (+) và Sửa (✎) , không cho phép thêm hoặc chỉnh sửa nội dung phát biểu đã kết thúc.

**Case:** `—` (chưa gắn case; đối soát testcase sau)

**ADO:** #8870 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint 34-2026 form 17-8 to 21-8?workitem=8870

**Ghi chú sync:** Created 2026-12-01 bởi Phuong; assigned Huy Hoàng Phạm. Ticket đã log trên ADO nhưng chưa có trong sổ BUG-LIST.

---

### L-175 · [Biểu quyết] Lỗi 403 Forbidden khi Chủ trì phiên họp (khác người tạo phiếu) thực hiện thao tác bắt đầu chạy phiếu biểu quyết — **CAO**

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

### L-176 · [ — **CAO**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · trạng thái ADO: To Do · Priority 2

**Tái hiện:** — (xem mô tả trên ADO)

**Mong đợi:** — (xem ADO)

**Thực tế:** — (xem ADO)

**Case:** `—` (chưa gắn case; đối soát testcase sau)

**ADO:** #8874 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint 34-2026 form 17-8 to 21-8?workitem=8874

**Ghi chú sync:** Created 2026-12-01 bởi Phuong; assigned —. Ticket đã log trên ADO nhưng chưa có trong sổ BUG-LIST.

---

### L-177 · [Ủy quyền][Phiếu biểu quyết] B nhận ủy quyền từ A nhưng k được thao tác chạy phiếu biểu quyết — **CAO**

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

### L-178 · [Phiếu biểu quyết] [Phiên họp] Không đổi trạng thái phiếu biểu quyết khi công bố phiên họp — **CAO**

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

### L-179 · [Phiên họp] Thực hiện cấu hình đối tượng được truy cập vào tài liệu Lỗi: hiển thị người không được thêm vào phiên họp — **CAO**

**Luật:** H-04 đối soát ADO→BUG-LIST 02/12/2026 · trạng thái ADO: Doing · Priority 2

**Tái hiện:** thực hiện: - Thực hiện tạo phiên họp - Tại tab Tài liệu - Thực hiện tạo tài liệu - Thực hiện cấu hình đối tượng được truy cập vào tài liệu Kết quả thực tế: Hiển thị đối tượng là toàn bộ user trên hệ thống Kết quả mong muốn: chỉ hiện thị thành phần được tham dự vào phiên họp

**Mong đợi:** — (xem ADO)

**Thực tế:** Hiển thị đối tượng là toàn bộ user trên hệ thống Kết quả mong muốn: chỉ hiện thị thành phần được tham dự vào phiên họp

**Case:** `—` (chưa gắn case; đối soát testcase sau)

**ADO:** #8879 — https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Features%5CSprint 34-2026 form 17-8 to 21-8?workitem=8879

**Ghi chú sync:** Created 2026-12-01 bởi Trang Ly; assigned Huy Hoàng Phạm. Ticket đã log trên ADO nhưng chưa có trong sổ BUG-LIST.

---

### L-180 · [Ủy quyền] A ủy quyền cho B, B chưa đồng ý nhưng hiển thị những người tham gia là 2 A — **CAO**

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

### L-181 · [Phiên họp] Các phiên đã công bố k được xóa nhưng vẫn hiện nút xóa — **Trung bình**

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

### L-182 · [Ủy quyền] Khi từ chối nhận ủy quyền tham gia phiên họp, popup có Label tiêu đề Modal "Lí do từ chối ủy quyền" bị lặp từ — **Thấp**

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
