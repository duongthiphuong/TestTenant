// MyMeeting API /api/v2 — UC-08..UC-11 — Cấu hình · Mẫu · Người nói · Toàn vẹn phép đo
// MM_API_119..MM_API_175
// Sinh lại sau khi áp 33 mục review của Jordan (2026-08-20).
// Sửa nội dung thì sửa ở đây rồi chạy: node xuat-testcase-excel.js

module.exports = [

{
  group: "UC-08 Cấu hình › [EP] Lớp tương đương — đọc cấu hình",
  id: "MM_API_119",
  caseName: "Đọc cấu hình biên bản trả đủ 8 trường [api-friendly]",
  priority: "High",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant, có quyền STTBusiness.Settings.Manage)",
  steps: "1. Gửi GET {{baseUrl}}/api/v2/settings/bien-ban",
  expectedResult: "1. Phản hồi:\n    - Mã 200, JSON\n    - Có đủ 8 trường: to_chuc, tieu_ngu, thu_ky_ho_ten, thu_ky_chuc_vu, loai_dai_bieu, chu_tri_chuc_danh_ky, template_path, use_overall_opinions\n    - Ghi lại toàn bộ giá trị hiện tại để khôi phục sau các case PUT",
},

{
  group: "UC-08 Cấu hình › [EP] Lớp tương đương — đọc cấu hình",
  id: "MM_API_120",
  caseName: "Đọc danh mục loại cuộc họp trả về mảng options [api-friendly]",
  priority: "Medium",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant, có quyền STTBusiness.Settings.Manage)",
  steps: "1. Gửi GET {{baseUrl}}/api/v2/settings/meeting-loai-cuoc-hop",
  expectedResult: "1. Mã 200; JSON có \"options\" là mảng, mỗi phần tử có \"value\" và \"label\"\n    - Mốc 2026-08-19: 4 lựa chọn. Ghi lại số lượng thực tế",
},

{
  group: "UC-08 Cấu hình › [EP] Lớp tương đương — đọc cấu hình",
  id: "MM_API_121",
  caseName: "Branding bản có xác thực và bản công khai — đối chiếu tập trường để phát hiện lộ thừa [api-friendly]",
  priority: "High",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)",
  steps: "1. Gửi GET {{baseUrl}}/api/v2/settings/branding kèm token user_QC, liệt kê toàn bộ tên trường\n2. Gửi GET {{baseUrl}}/api/v2/settings/branding/public, KHÔNG kèm token, liệt kê toàn bộ tên trường\n3. So hai tập trường",
  expectedResult: "1. Mã 200, Content-Type JSON — ghi lại đủ tên trường để làm mốc\n2. Mã 200, JSON\n3. Tập trường của bản public là TẬP CON THỰC SỰ của bản có xác thực:\n    - Không trường nào chỉ có ở bản public mà không có ở bản xác thực\n    - Bản public KHÔNG chứa: id tenant, tên người dùng, đường dẫn nội bộ, cấu hình xử lý\n    - Hai tập BẰNG NHAU → endpoint ẩn danh trả đúng bằng endpoint có quyền: mọi thứ cấu hình được ở branding đều đọc được mà không cần đăng nhập. Ghi rõ danh sách trường và báo cổng QA (H-02)\n    - Đây là mốc đối chiếu mà ««««««««««««««««««««««««««««««««««««««««MM_API_102»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»2»»»» đang thiếu",
},

{
  group: "UC-08 Cấu hình › [EP] Lớp tương đương — đọc cấu hình",
  id: "MM_API_122",
  caseName: "Đọc branding công khai không cần token (allowAnonymous) [api-friendly]",
  priority: "Medium",
  prerequisites: "(không gửi token)",
  steps: "1. Gửi GET {{baseUrl}}/api/v2/settings/branding/public, KHÔNG kèm header Authorization",
  expectedResult: "1. Mã 200, JSON\n    - Nội dung chỉ gồm dữ liệu thương hiệu (logo, màu, tên) — KHÔNG chứa thông tin nội bộ tenant, danh sách người dùng hay cấu hình khác\n    - Đây là endpoint duy nhất trong nhóm cấu hình mở ẩn danh, dùng cho nhúng iframe",
},

{
  group: "UC-08 Cấu hình › [EP] Lớp tương đương — cập nhật cấu hình biên bản",
  id: "MM_API_123",
  caseName: "Cập nhật cấu hình biên bản với dữ liệu hợp lệ [api-friendly]",
  priority: "High",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant, có quyền STTBusiness.Settings.Manage)\n- Môi trường: **staging**, được mutate (`../decisions.md` D-09). Vẫn phải dọn dữ liệu ngay sau case (`D-01`)\n- Đã ghi lại cấu hình cũ ở ««««««««««««««««««««««««««««««««««««««««MM_API_102»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»4»»»»»",
  steps: "1. Gửi PUT {{baseUrl}}/api/v2/settings/bien-ban với thu_ky_ho_ten=\"QA-AUTOTEST Thư ký\"\n2. Gửi GET {{baseUrl}}/api/v2/settings/bien-ban",
  expectedResult: "2. Giá trị thu_ky_ho_ten bằng đúng \"QA-AUTOTEST Thư ký\", giữ nguyên dấu tiếng Việt\n    - Các trường khác không bị đổi ngoài ý muốn\n\n★ Sau case: khôi phục lại cấu hình cũ đã ghi ở bước 1 (D-01).",
},

{
  group: "UC-08 Cấu hình › [EP] Lớp tương đương — cập nhật cấu hình biên bản",
  id: "MM_API_124",
  caseName: "Cập nhật cấu hình biên bản khi thiếu một trường trong payload [api-friendly]",
  priority: "Medium",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant, có quyền STTBusiness.Settings.Manage)\n- Môi trường: **staging**, được mutate (`../decisions.md` D-09). Vẫn phải dọn dữ liệu ngay sau case (`D-01`)",
  steps: "1. Gửi PUT {{baseUrl}}/api/v2/settings/bien-ban với payload chỉ có thu_ky_ho_ten, bỏ 7 trường còn lại\n2. Gửi GET {{baseUrl}}/api/v2/settings/bien-ban",
  expectedResult: "2. Ghi lại hành vi — đây là điểm dễ mất dữ liệu nhất của mọi API cấu hình:\n    - 7 trường kia GIỮ NGUYÊN → API xử lý như cập nhật từng phần\n    - 7 trường kia bị XOÁ TRẮNG → API xử lý như thay toàn bộ; hệ khách gửi thiếu trường sẽ mất cấu hình mà không biết. Ghi rõ, đưa vào Q-MYM-32\n\n★ Sau case: khôi phục lại cấu hình cũ đã ghi ở bước 1 (D-01).\n★ Sàn bắt buộc (chấm đạt/không đạt được, không phụ thuộc câu hỏi đang treo):\n    - Mã trạng thái KHÔNG thuộc 5xx\n    - Content-Type chứa \"application/json\", KHÔNG phải \"text/html\" (../../docs/API-MAP.md §8)\n    - Thân không chứa stack trace, tên lớp .NET, hay đường dẫn tệp trên máy chủ\n    - Vi phạm bất kỳ mục nào ở trên → Failed, bất kể phần ghi nhận hành vi phía trên ra kết quả gì\n    - Nếu 7 trường còn lại bị XOÁ TRẮNG: DỪNG NGAY, khôi phục cấu hình từ bản ghi ở ««««««««««««««««««««««««««««««««««««««««MM_API_102»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»4»»»»», đánh dấu ứng viên bug và báo cổng QA (H-02) trước khi chạy tiếp bất kỳ case PUT nào — các case sau đều ghi đè lên cùng bản ghi cấu hình này",
},

{
  group: "UC-08 Cấu hình › [EP] Lớp tương đương — cập nhật cấu hình biên bản",
  id: "MM_API_125",
  caseName: "Cập nhật cấu hình biên bản với chuỗi rỗng cho thu_ky_ho_ten [api-friendly]",
  priority: "Medium",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant, có quyền STTBusiness.Settings.Manage)\n- Môi trường: **staging**, được mutate (`../decisions.md` D-09). Vẫn phải dọn dữ liệu ngay sau case (`D-01`)",
  steps: "1. Gửi PUT {{baseUrl}}/api/v2/settings/bien-ban với thu_ky_ho_ten=\"\"\n2. Gửi GET {{baseUrl}}/api/v2/settings/bien-ban",
  expectedResult: "2. Ghi lại: hệ nhận chuỗi rỗng, hay từ chối với mã 4xx\n    - Spec không đánh dấu trường bắt buộc (Q-MYM-33) nên chỉ ghi nhận hành vi\n    - Nếu nhận: kiểm biên bản xuất ra có bị thiếu dòng chữ ký thư ký không\n\n★ Sau case: khôi phục lại cấu hình cũ đã ghi ở bước 1 (D-01).\n★ Sàn bắt buộc (chấm đạt/không đạt được, không phụ thuộc câu hỏi đang treo):\n    - Mã trạng thái KHÔNG thuộc 5xx\n    - Content-Type chứa \"application/json\", KHÔNG phải \"text/html\" (../../docs/API-MAP.md §8)\n    - Thân không chứa stack trace, tên lớp .NET, hay đường dẫn tệp trên máy chủ\n    - Vi phạm bất kỳ mục nào ở trên → Failed, bất kể phần ghi nhận hành vi phía trên ra kết quả gì",
},

{
  group: "UC-08 Cấu hình › [EP] Lớp tương đương — cập nhật danh mục loại cuộc họp",
  id: "MM_API_126",
  caseName: "Thêm một loại cuộc họp mới vào danh mục [api-friendly]",
  priority: "Medium",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant, có quyền STTBusiness.Settings.Manage)\n- Môi trường: **staging**, được mutate (`../decisions.md` D-09). Vẫn phải dọn dữ liệu ngay sau case (`D-01`)\n- Đã ghi lại danh mục cũ ở ««««««««««««««««««««««««««««««««««««««««MM_API_102»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»5»»»»»",
  steps: "1. Gửi PUT {{baseUrl}}/api/v2/settings/meeting-loai-cuoc-hop với options là danh sách cũ cộng thêm {\"value\":\"qa_autotest\",\"label\":\"QA-AUTOTEST Loại thử\"}\n2. Gửi GET {{baseUrl}}/api/v2/settings/meeting-loai-cuoc-hop",
  expectedResult: "2. Danh mục có thêm phần tử mới, các phần tử cũ giữ nguyên cả value lẫn thứ tự\n\n★ Sau case: khôi phục lại cấu hình cũ đã ghi ở bước 1 (D-01).",
},

{
  group: "UC-08 Cấu hình › [EP] Lớp tương đương — cập nhật danh mục loại cuộc họp",
  id: "MM_API_127",
  caseName: "Cập nhật danh mục loại cuộc họp với options là mảng rỗng [api-friendly]",
  priority: "Medium",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant, có quyền STTBusiness.Settings.Manage)\n- Môi trường: **staging**, được mutate (`../decisions.md` D-09). Vẫn phải dọn dữ liệu ngay sau case (`D-01`)",
  steps: "1. Gửi PUT {{baseUrl}}/api/v2/settings/meeting-loai-cuoc-hop với \"options\":[]\n2. Gửi GET {{baseUrl}}/api/v2/settings/meeting-loai-cuoc-hop",
  expectedResult: "2. Ghi lại hành vi:\n    - Nếu nhận: danh mục trống — kiểm tiếp việc tạo phiên/biên bản còn chọn được loại không\n    - Nếu từ chối: ghi lại mã và thông báo\n\n★ Sau case: khôi phục lại cấu hình cũ đã ghi ở bước 1 (D-01).\n★ Sàn bắt buộc (chấm đạt/không đạt được, không phụ thuộc câu hỏi đang treo):\n    - Mã trạng thái KHÔNG thuộc 5xx\n    - Content-Type chứa \"application/json\", KHÔNG phải \"text/html\" (../../docs/API-MAP.md §8)\n    - Thân không chứa stack trace, tên lớp .NET, hay đường dẫn tệp trên máy chủ\n    - Vi phạm bất kỳ mục nào ở trên → Failed, bất kể phần ghi nhận hành vi phía trên ra kết quả gì",
},

{
  group: "UC-08 Cấu hình › [EP] Lớp tương đương — cập nhật danh mục loại cuộc họp",
  id: "MM_API_128",
  caseName: "Thêm hai loại cuộc họp trùng value [api-friendly]",
  priority: "Low",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant, có quyền STTBusiness.Settings.Manage)\n- Môi trường: **staging**, được mutate (`../decisions.md` D-09). Vẫn phải dọn dữ liệu ngay sau case (`D-01`)",
  steps: "1. Gửi PUT {{baseUrl}}/api/v2/settings/meeting-loai-cuoc-hop với hai phần tử cùng value \"qa_autotest\" nhưng khác label\n2. Gửi GET {{baseUrl}}/api/v2/settings/meeting-loai-cuoc-hop",
  expectedResult: "2. Ghi lại: hệ chấp nhận cả hai, gộp lại, hay từ chối\n    - Trùng value trong danh mục là nguồn lỗi khi hệ khách ánh xạ loại cuộc họp sang hệ của họ\n\n★ Sau case: khôi phục lại cấu hình cũ đã ghi ở bước 1 (D-01).\n★ Sàn bắt buộc (chấm đạt/không đạt được, không phụ thuộc câu hỏi đang treo):\n    - Mã trạng thái KHÔNG thuộc 5xx\n    - Content-Type chứa \"application/json\", KHÔNG phải \"text/html\" (../../docs/API-MAP.md §8)\n    - Thân không chứa stack trace, tên lớp .NET, hay đường dẫn tệp trên máy chủ\n    - Vi phạm bất kỳ mục nào ở trên → Failed, bất kể phần ghi nhận hành vi phía trên ra kết quả gì",
},

{
  group: "UC-08 Cấu hình › [EP] Lớp tương đương — cập nhật thương hiệu",
  id: "MM_API_129",
  caseName: "Cập nhật branding với dữ liệu hợp lệ [api-friendly]",
  priority: "Medium",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant, có quyền STTBusiness.Settings.Manage)\n- Môi trường: **staging**, được mutate (`../decisions.md` D-09). Vẫn phải dọn dữ liệu ngay sau case (`D-01`)\n- Ghi lại branding cũ bằng GET {{baseUrl}}/api/v2/settings/branding",
  steps: "1. Gửi PUT {{baseUrl}}/api/v2/settings/branding đổi tên hiển thị thành \"QA-AUTOTEST Branding\"\n2. Gửi GET {{baseUrl}}/api/v2/settings/branding/public",
  expectedResult: "2. Endpoint công khai phản ánh giá trị vừa cập nhật — hai endpoint đọc cùng một nguồn\n\n★ Sau case: khôi phục lại cấu hình cũ đã ghi ở bước 1 (D-01).",
},

{
  group: "UC-08 Cấu hình › [EP] Lớp tương đương — cập nhật thương hiệu",
  id: "MM_API_130",
  caseName: "Cập nhật branding trỏ tới tệp logo không tồn tại [api-friendly]",
  priority: "Medium",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant, có quyền STTBusiness.Settings.Manage)\n- Môi trường: **staging**, được mutate (`../decisions.md` D-09). Vẫn phải dọn dữ liệu ngay sau case (`D-01`)\n- Bối cảnh: 2026-08-19 giao diện gọi api/files/{id}/public-download cho logo và nhận 404 ba lần mỗi lần tải trang (Q-MYM-28)",
  steps: "1. Gửi PUT {{baseUrl}}/api/v2/settings/branding với id tệp logo là GUID không tồn tại\n2. Gửi GET {{baseUrl}}/api/v2/settings/branding/public\n3. Gửi GET {{baseUrl}}/api/files/{id vừa đặt}/public-download",
  expectedResult: "2. Ghi lại: hệ có kiểm tệp tồn tại trước khi lưu không\n3. Mã 404 — và đây chính là tình trạng đang gặp trên giao diện. Nếu bước 1 nhận id không tồn tại mà không báo lỗi thì đó là nguyên nhân gốc của 404 lặp lại\n\n★ Sau case: khôi phục lại cấu hình cũ đã ghi ở bước 1 (D-01).",
},

{
  group: "UC-08 Cấu hình › [EP] Lớp tương đương — cập nhật thương hiệu",
  id: "MM_API_131",
  caseName: "Cập nhật branding với mã màu sai định dạng (\"khong-phai-mau\") [api-friendly]",
  priority: "Low",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant, có quyền STTBusiness.Settings.Manage)\n- Môi trường: **staging**, được mutate (`../decisions.md` D-09). Vẫn phải dọn dữ liệu ngay sau case (`D-01`)",
  steps: "1. Gửi PUT {{baseUrl}}/api/v2/settings/branding với trường màu là \"khong-phai-mau\"",
  expectedResult: "1. Ghi lại mã:\n    - Kỳ vọng 4xx vì giá trị không phải mã màu\n    - Nếu nhận: giao diện nhúng bên hệ khách sẽ vỡ hiển thị. Ghi rõ\n\n★ Sau case: khôi phục lại cấu hình cũ đã ghi ở bước 1 (D-01).\n★ Sàn bắt buộc (chấm đạt/không đạt được, không phụ thuộc câu hỏi đang treo):\n    - Mã trạng thái KHÔNG thuộc 5xx\n    - Content-Type chứa \"application/json\", KHÔNG phải \"text/html\" (../../docs/API-MAP.md §8)\n    - Thân không chứa stack trace, tên lớp .NET, hay đường dẫn tệp trên máy chủ\n    - Vi phạm bất kỳ mục nào ở trên → Failed, bất kể phần ghi nhận hành vi phía trên ra kết quả gì",
},

{
  group: "UC-08 Cấu hình › [DT] Bảng quyết định — quyền STTBusiness.Settings.Manage",
  id: "MM_API_132",
  caseName: "R1 · Tài khoản CÓ quyền Settings.Manage cập nhật được cấu hình [api-friendly]",
  priority: "High",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant, có quyền STTBusiness.Settings.Manage)\n- Môi trường: **staging**, được mutate (`../decisions.md` D-09). Vẫn phải dọn dữ liệu ngay sau case (`D-01`)\n- user_QC có đủ 18 quyền STTBusiness.* (decisions.md D-06)",
  steps: "1. Gửi GET {{authUrl}}/api/permissions/user-permissions, xác nhận có \"STTBusiness.Settings.Manage\"\n2. Gửi PUT {{baseUrl}}/api/v2/settings/bien-ban với dữ liệu hợp lệ\n3. Gửi GET {{baseUrl}}/api/v2/settings/bien-ban",
  expectedResult: "1. Danh sách quyền chứa \"STTBusiness.Settings.Manage\"\n2. Phản hồi PUT:\n    - Mã 200 và Content-Type chứa \"application/json\" — KHÔNG được là \"text/html\" (cổng 443 trả 200+HTML cho đường dẫn ngoài danh sách proxy; assert mã trần sẽ PASS oan, ../../docs/API-MAP.md §8)\n    - Thân trả về chứa giá trị vừa gửi\n3. Giá trị đọc lại đúng bằng giá trị đã PUT (D-02: ghi rồi phải đọc lại mới kết luận là đã ghi thật)",
},

{
  group: "UC-08 Cấu hình › [DT] Bảng quyết định — quyền STTBusiness.Settings.Manage",
  id: "MM_API_133",
  caseName: "R2 · Tài khoản KHÔNG có quyền Settings.Manage bị từ chối cập nhật [api-friendly]",
  priority: "High",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant, có quyền STTBusiness.Settings.Manage)\n- Môi trường: **staging**, được mutate (`../decisions.md` D-09). Vẫn phải dọn dữ liệu ngay sau case (`D-01`)\n- ⚠ CHẶN: cần tài khoản ít quyền hơn (Q-MYM-06). Thử user_DEV trước — chạy bước 1 để biết tài khoản đó có quyền gì",
  steps: "1. Lấy token bằng user_DEV, gửi GET {{authUrl}}/api/permissions/user-permissions và ghi lại danh sách quyền\n2. Nếu KHÔNG có STTBusiness.Settings.Manage: gửi PUT {{baseUrl}}/api/v2/settings/bien-ban bằng token đó",
  expectedResult: "1. Ghi lại danh sách quyền của user_DEV để so với user_QC — nếu giống hệt thì case này vẫn BLOCKED, cần tài khoản khác\n2. Mã 403, thân là JSON\n    - Trả 200 nghĩa là quyền chỉ dùng để hiển thị chứ không chặn thật ở API — lỗi phân quyền nghiêm trọng",
},

{
  group: "UC-09 Mẫu biên bản › [EP] Lớp tương đương — tạo và đọc mẫu",
  id: "MM_API_134",
  caseName: "Tạo mẫu biên bản mới với đủ tên, mô tả và system_prompt [api-friendly]",
  priority: "High",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant, có quyền STTBusiness.Settings.Manage)\n- Môi trường: **staging**, được mutate (`../decisions.md` D-09). Vẫn phải dọn dữ liệu ngay sau case (`D-01`)",
  steps: "1. Gửi POST {{baseUrl}}/api/v2/templates với name=\"QA-AUTOTEST Mẫu {{timestamp}}\" (Unix ms — tránh trùng tên mẫu đã xoá mềm), description=\"Mẫu do QA tạo\", system_prompt=\"Tóm tắt theo ba mục\"\n2. Ghi lại template_id\n3. Gửi GET {{baseUrl}}/api/v2/templates/{template_id}",
  expectedResult: "1. Mã 200, trả về template_id\n    - ⚠ Tên cố định \"QA-AUTOTEST Mẫu 1\" sau khi DELETE trước đó → **500** (BUG-MYM-003, recheck 22/08). Case này dùng tên unique\n3. Chi tiết mẫu có đủ name, description, system_prompt, is_default, created_at, updated_at\n    - is_default là false (mẫu mới không tự thành mặc định)\n\n★ Sau case: xoá mẫu vừa tạo (D-01)",
},

{
  group: "UC-09 Mẫu biên bản › [EP] Lớp tương đương — tạo và đọc mẫu",
  id: "MM_API_135",
  caseName: "Tạo mẫu thứ hai trùng tên với mẫu đã có [api-friendly]",
  priority: "Medium",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant, có quyền STTBusiness.Settings.Manage)\n- Môi trường: **staging**, được mutate (`../decisions.md` D-09). Vẫn phải dọn dữ liệu ngay sau case (`D-01`)\n- Đã chạy «««««««««««««««««««««««««««««««««««««««MM_API_102»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»1»»»\n- TC này phụ thuộc TC tiền đề nêu trên. Nếu TC tiền đề FAIL hoặc BLOCKED thì TC này ghi BLOCKED, KHÔNG ghi Failed — tránh 1 nguyên nhân bị đếm thành nhiều lỗi (E-05)",
  steps: "1. Gửi POST {{baseUrl}}/api/v2/templates với name=\"QA-AUTOTEST Mẫu 1\" (trùng tên)\n2. Gửi GET {{baseUrl}}/api/v2/templates",
  expectedResult: "2. Ghi lại: danh sách có 1 hay 2 mẫu cùng tên\n    - Nếu cho phép trùng: người dùng chọn mẫu theo tên sẽ không phân biệt được. Ghi nhận\n    - Nếu từ chối: ghi lại mã và thông báo\n\n★ Sau case: xoá mẫu vừa tạo (nếu có)\n★ Sàn bắt buộc (chấm đạt/không đạt được, không phụ thuộc câu hỏi đang treo):\n    - Mã trạng thái KHÔNG thuộc 5xx\n    - Content-Type chứa \"application/json\", KHÔNG phải \"text/html\" (../../docs/API-MAP.md §8)\n    - Thân không chứa stack trace, tên lớp .NET, hay đường dẫn tệp trên máy chủ\n    - Vi phạm bất kỳ mục nào ở trên → Failed, bất kể phần ghi nhận hành vi phía trên ra kết quả gì",
},

{
  group: "UC-09 Mẫu biên bản › [EP] Lớp tương đương — tạo và đọc mẫu",
  id: "MM_API_136",
  caseName: "Tạo mẫu thiếu trường name [api-friendly]",
  priority: "Medium",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant, có quyền STTBusiness.Settings.Manage)\n- Môi trường: **staging**, được mutate (`../decisions.md` D-09). Vẫn phải dọn dữ liệu ngay sau case (`D-01`)",
  steps: "1. Gửi POST {{baseUrl}}/api/v2/templates chỉ có description và system_prompt",
  expectedResult: "1. Ghi lại mã:\n    - Kỳ vọng 4xx với thân JSON\n    - Nếu 200: kiểm mẫu tạo ra có name là null hay rỗng và hiển thị thế nào trong danh sách\n\n★ Sau case: xoá mẫu vừa tạo (nếu có)\n★ Sàn bắt buộc (chấm đạt/không đạt được, không phụ thuộc câu hỏi đang treo):\n    - Mã trạng thái KHÔNG thuộc 5xx\n    - Content-Type chứa \"application/json\", KHÔNG phải \"text/html\" (../../docs/API-MAP.md §8)\n    - Thân không chứa stack trace, tên lớp .NET, hay đường dẫn tệp trên máy chủ\n    - Vi phạm bất kỳ mục nào ở trên → Failed, bất kể phần ghi nhận hành vi phía trên ra kết quả gì",
},

{
  group: "UC-09 Mẫu biên bản › [EP] Lớp tương đương — tạo và đọc mẫu",
  id: "MM_API_137",
  caseName: "Đọc mẫu với templateId không tồn tại trả 404 [api-friendly]",
  priority: "Medium",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant, có quyền STTBusiness.Settings.Manage)",
  steps: "1. Gửi GET {{baseUrl}}/api/v2/templates/00000000-0000-0000-0000-000000000000",
  expectedResult: "1. Mã 404, thân là JSON\n    ★ Về mã 404 ở trên: đây là kỳ vọng CÓ NGUỒN, không phải từ spec — suy từ mốc đo 2026-08-19 trên /processing/status/000…000 (../../docs/API-MAP.md §8). Spec khai 200 cho 40/40 operation.\n    - Content-Type phải chứa \"application/json\", KHÔNG phải \"text/html\" — nếu 200 + HTML thì đang chạm ứng viên bug #8, không phải lỗi của endpoint này\n    - Ghi lại mã thực tế; nếu KHÁC 404 thì ghi vào Q-MYM-32 để chốt bảng mã lỗi với dev",
},

{
  group: "UC-09 Mẫu biên bản › [ST] Chuyển trạng thái — vòng đời mẫu",
  id: "MM_API_138",
  caseName: "Mẫu chuyển từ vừa tạo sang đã sửa, updated_at thay đổi [api-friendly]",
  priority: "High",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant, có quyền STTBusiness.Settings.Manage)\n- Môi trường: **staging**, được mutate (`../decisions.md` D-09). Vẫn phải dọn dữ liệu ngay sau case (`D-01`)\n- Đã chạy «««««««««««««««««««««««««««««««««««««««MM_API_102»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»1»»», có template_id\n- TC này phụ thuộc TC tiền đề nêu trên. Nếu TC tiền đề FAIL hoặc BLOCKED thì TC này ghi BLOCKED, KHÔNG ghi Failed — tránh 1 nguyên nhân bị đếm thành nhiều lỗi (E-05)",
  steps: "1. Ghi lại updated_at hiện tại của mẫu\n2. Gửi PUT {{baseUrl}}/api/v2/templates/{template_id} đổi description thành \"Đã sửa bởi QA\"\n3. Gửi GET {{baseUrl}}/api/v2/templates/{template_id}",
  expectedResult: "3. description bằng \"Đã sửa bởi QA\"; updated_at MỚI hơn giá trị ghi ở bước 1; created_at KHÔNG đổi\n    - Ghi lại nguyên văn giá trị updated_at ở cả hai bước và định dạng của nó (spec khai string không có format — Q-MYM-33)\n    - So sánh sau khi đã quy đổi về mốc thời gian, KHÔNG so sánh chuỗi thô",
},

{
  group: "UC-09 Mẫu biên bản › [ST] Chuyển trạng thái — vòng đời mẫu",
  id: "MM_API_139",
  caseName: "Mẫu chuyển sang đã xoá, không còn trong danh sách [api-friendly]",
  priority: "High",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant, có quyền STTBusiness.Settings.Manage)\n- Môi trường: **staging**, được mutate (`../decisions.md` D-09). Vẫn phải dọn dữ liệu ngay sau case (`D-01`)\n- Đã chạy «««««««««««««««««««««««««««««««««««««««MM_API_102»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»6»»»\n- TC này phụ thuộc TC tiền đề nêu trên. Nếu TC tiền đề FAIL hoặc BLOCKED thì TC này ghi BLOCKED, KHÔNG ghi Failed — tránh 1 nguyên nhân bị đếm thành nhiều lỗi (E-05)",
  steps: "1. Gửi DELETE {{baseUrl}}/api/v2/templates/{template_id}\n2. Gửi GET {{baseUrl}}/api/v2/templates\n3. Gửi GET {{baseUrl}}/api/v2/templates/{template_id}",
  expectedResult: "2. Danh sách KHÔNG còn mẫu vừa xoá\n3. Mã 404 — đọc lại xác nhận đã mất thật (D-02), không phải chỉ ẩn khỏi danh sách\n    - Content-Type chứa \"application/json\", KHÔNG phải \"text/html\" — assert mã trạng thái trần sẽ PASS ngay cả khi request rơi vào SPA (Q-MYM-30, ../../docs/API-MAP.md §8)",
},

{
  group: "UC-09 Mẫu biên bản › [ST] Chuyển trạng thái — vòng đời mẫu",
  id: "MM_API_140",
  caseName: "Xoá lại mẫu đã xoá (chuyển trạng thái không hợp lệ) [api-friendly]",
  priority: "Medium",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant, có quyền STTBusiness.Settings.Manage)\n- Môi trường: **staging**, được mutate (`../decisions.md` D-09). Vẫn phải dọn dữ liệu ngay sau case (`D-01`)\n- Đã chạy «««««««««««««««««««««««««««««««««««««««MM_API_102»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»7»»»\n- TC này phụ thuộc TC tiền đề nêu trên. Nếu TC tiền đề FAIL hoặc BLOCKED thì TC này ghi BLOCKED, KHÔNG ghi Failed — tránh 1 nguyên nhân bị đếm thành nhiều lỗi (E-05)",
  steps: "1. Gửi DELETE {{baseUrl}}/api/v2/templates/{template_id đã xoá}",
  expectedResult: "1. Mã 404, thân là JSON\n    - KHÔNG được trả 200 như thể xoá thành công lần nữa\n    ★ Về mã 404 ở trên: đây là kỳ vọng CÓ NGUỒN, không phải từ spec — suy từ mốc đo 2026-08-19 trên /processing/status/000…000 (../../docs/API-MAP.md §8). Spec khai 200 cho 40/40 operation.\n    - Content-Type phải chứa \"application/json\", KHÔNG phải \"text/html\" — nếu 200 + HTML thì đang chạm ứng viên bug #8, không phải lỗi của endpoint này\n    - Ghi lại mã thực tế; nếu KHÁC 404 thì ghi vào Q-MYM-32 để chốt bảng mã lỗi với dev",
},

{
  group: "UC-09 Mẫu biên bản › [ST] Chuyển trạng thái — vòng đời mẫu",
  id: "MM_API_141",
  caseName: "Sửa mẫu đã xoá (chuyển trạng thái không hợp lệ) [api-friendly]",
  priority: "Medium",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant, có quyền STTBusiness.Settings.Manage)\n- Môi trường: **staging**, được mutate (`../decisions.md` D-09). Vẫn phải dọn dữ liệu ngay sau case (`D-01`)\n- Đã chạy «««««««««««««««««««««««««««««««««««««««MM_API_102»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»7»»»\n- TC này phụ thuộc TC tiền đề nêu trên. Nếu TC tiền đề FAIL hoặc BLOCKED thì TC này ghi BLOCKED, KHÔNG ghi Failed — tránh 1 nguyên nhân bị đếm thành nhiều lỗi (E-05)",
  steps: "1. Gửi PUT {{baseUrl}}/api/v2/templates/{template_id đã xoá} với description mới",
  expectedResult: "1. Mã 404\n    - Nếu 200: mẫu đã xoá vẫn sửa được — dấu hiệu xoá mềm mà API không lọc, cùng dạng với «««MM_API_107»»»\n    - Content-Type chứa \"application/json\", KHÔNG phải \"text/html\" — assert mã trạng thái trần sẽ PASS ngay cả khi request rơi vào SPA (Q-MYM-30, ../../docs/API-MAP.md §8)",
},

{
  group: "UC-09 Mẫu biên bản › [EG] Đoán lỗi",
  id: "MM_API_142",
  caseName: "Xoá mẫu đang được một task sử dụng [api-friendly]",
  priority: "Medium",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant, có quyền STTBusiness.Settings.Manage)\n- Môi trường: **staging**, được mutate (`../decisions.md` D-09). Vẫn phải dọn dữ liệu ngay sau case (`D-01`)\n- Cần một task đã tạo với templateId của mẫu sắp xoá (dùng ««««««««MM_API_102»»»»»»»»)",
  steps: "1. Gửi DELETE {{baseUrl}}/api/v2/templates/{template_id đang dùng}\n2. Gửi GET {{baseUrl}}/api/v2/summary/tasks/{taskId đã dùng mẫu đó}/structured-brief",
  expectedResult: "1. Ghi lại mã: cho xoá, hay chặn vì đang được dùng\n2. Nếu bước 1 cho xoá: kiểm biên bản của task cũ còn đọc được không, hay hỏng vì mất mẫu tham chiếu. Ghi rõ\n★ Sàn bắt buộc (chấm đạt/không đạt được, không phụ thuộc câu hỏi đang treo):\n    - Mã trạng thái KHÔNG thuộc 5xx\n    - Content-Type chứa \"application/json\", KHÔNG phải \"text/html\" (../../docs/API-MAP.md §8)\n    - Thân không chứa stack trace, tên lớp .NET, hay đường dẫn tệp trên máy chủ\n    - Vi phạm bất kỳ mục nào ở trên → Failed, bất kể phần ghi nhận hành vi phía trên ra kết quả gì",
},

{
  group: "UC-09 Mẫu biên bản › [EG] Đoán lỗi",
  id: "MM_API_143",
  caseName: "Sửa mẫu thuộc tenant khác [api-friendly]",
  priority: "High",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant, có quyền STTBusiness.Settings.Manage)\n- Môi trường: **staging**, được mutate (`../decisions.md` D-09). Vẫn phải dọn dữ liệu ngay sau case (`D-01`)\n- ⚠ CHẶN: cần template_id của tenant khác (Q-MYM-06)\n- ⚠ CHẶN CÓ ĐIỀU KIỆN: cần template_id thuộc tenant KHÁC (Q-MYM-06). Trước khi ghi BLOCKED phải làm bước 0 — đã có user_DEV (dev cấp 2026-08-20, ../../docs/API-MAP.md §9.1) nhưng chưa ai đo nó thuộc tenant nào",
  steps: "0. Lấy token bằng user_DEV, gửi GET {{authUrl}}/api/permissions/user-permissions và GET {{baseUrl}}/api/v2/processing/tasks; so danh sách task với danh sách của user_QC\n1. Gửi PUT {{baseUrl}}/api/v2/templates/{template_id của tenant khác}",
  expectedResult: "0. Phân nhánh:\n    - Hai danh sách task KHÁC nhau hoàn toàn → user_DEV ở tenant khác, case CHẠY ĐƯỢC, gỡ cờ BLOCKED và đóng một nửa Q-MYM-06\n    - Hai danh sách GIỐNG nhau → cùng tenant, case vẫn BLOCKED, nhưng ghi rõ đã kiểm chứ không phải phỏng đoán\n1. Mã 403 hoặc 404\n    - Trả 200 là sửa được dữ liệu tenant khác — lỗi nghiêm trọng, dừng batch và báo ngay",
},

{
  group: "UC-10 Người nói › [EP] Lớp tương đương — hồ sơ người nói",
  id: "MM_API_144",
  caseName: "Đọc danh sách hồ sơ người nói kèm số mẫu giọng [api-friendly]",
  priority: "High",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant, có quyền STTBusiness.Settings.Manage)\n- Mốc 2026-08-19: tenant có 8 hồ sơ người nói",
  steps: "1. Gửi GET {{baseUrl}}/api/v2/speakers",
  expectedResult: "1. Phản hồi:\n    - Mã 200, JSON có \"speakers\" và \"total_count\"\n    - Mỗi hồ sơ có speaker_id, name, status, samples, average_embedding_path, embedding_count\n    - ⚠ Trường name chứa TÊN NGƯỜI THẬT — dùng alias khi ghi kết quả (D-04)",
},

{
  group: "UC-10 Người nói › [EP] Lớp tương đương — hồ sơ người nói",
  id: "MM_API_145",
  caseName: "Đọc danh sách người nói với include_drafts=true có thêm hồ sơ nháp [api-friendly]",
  priority: "Medium",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant, có quyền STTBusiness.Settings.Manage)",
  steps: "1. Gửi GET {{baseUrl}}/api/v2/speakers?include_drafts=false, ghi lại total_count\n2. Gửi GET {{baseUrl}}/api/v2/speakers?include_drafts=true, ghi lại total_count",
  expectedResult: "2. total_count ở lượt true lớn hơn hoặc bằng lượt false\n    - Chênh lệch chính là số hồ sơ nháp đang chờ duyệt\n    - Các hồ sơ chỉ xuất hiện ở lượt true phải có status đánh dấu là nháp",
},

{
  group: "UC-10 Người nói › [EP] Lớp tương đương — hồ sơ người nói",
  id: "MM_API_146",
  caseName: "Đọc thống kê người nói và đối chiếu với danh sách [api-friendly]",
  priority: "Medium",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant, có quyền STTBusiness.Settings.Manage)",
  steps: "1. Gửi GET {{baseUrl}}/api/v2/speakers/stats\n2. Gửi GET {{baseUrl}}/api/v2/speakers và đếm số hồ sơ",
  expectedResult: "1. JSON có total_speakers, total_samples, total_embeddings, average_samples_per_speaker, speakers_with_embeddings, draft_samples_count\n2. total_speakers khớp với số hồ sơ đếm được ở danh sách\n    - Lệch nhau nghĩa là hai endpoint đếm theo hai tiêu chí khác nhau, ghi rõ",
},

{
  group: "UC-10 Người nói › [EP] Lớp tương đương — hồ sơ người nói",
  id: "MM_API_147",
  caseName: "Tạo hồ sơ người nói mới [api-friendly]",
  priority: "High",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant, có quyền STTBusiness.Settings.Manage)\n- Môi trường: **staging**, được mutate (`../decisions.md` D-09). Vẫn phải dọn dữ liệu ngay sau case (`D-01`)",
  steps: "1. Gửi POST {{baseUrl}}/api/v2/speakers với name=\"QA-AUTOTEST Người nói 1\"\n2. Ghi lại speaker_id\n3. Gửi GET {{baseUrl}}/api/v2/speakers/{speaker_id}",
  expectedResult: "3. Hồ sơ có name đúng, samples là mảng rỗng, embedding_count bằng 0\n    - Hồ sơ chưa có mẫu giọng thì chưa nhận dạng được ai — đây là mốc cho ««««««««««««««««««««««««««««««««««««««MM_API_102»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»5»»\n\n★ Sau case: xoá hồ sơ vừa tạo (D-01)",
},

{
  group: "UC-10 Người nói › [EP] Lớp tương đương — hồ sơ người nói",
  id: "MM_API_148",
  caseName: "Sửa tên hồ sơ người nói [api-friendly]",
  priority: "Medium",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant, có quyền STTBusiness.Settings.Manage)\n- Môi trường: **staging**, được mutate (`../decisions.md` D-09). Vẫn phải dọn dữ liệu ngay sau case (`D-01`)\n- Đã chạy ««««««««««««««««««««««««««««««««««««««MM_API_102»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»1»»\n- TC này phụ thuộc TC tiền đề nêu trên. Nếu TC tiền đề FAIL hoặc BLOCKED thì TC này ghi BLOCKED, KHÔNG ghi Failed — tránh 1 nguyên nhân bị đếm thành nhiều lỗi (E-05)",
  steps: "1. Gửi PATCH {{baseUrl}}/api/v2/speakers/{speaker_id} đổi name thành \"QA-AUTOTEST Người nói 1 (đã sửa)\"\n2. Gửi GET {{baseUrl}}/api/v2/speakers/{speaker_id}",
  expectedResult: "2. name bằng đúng giá trị mới, giữ nguyên dấu tiếng Việt\n    - embedding_count và samples KHÔNG bị mất khi đổi tên",
},

{
  group: "UC-10 Người nói › [EP] Lớp tương đương — hồ sơ người nói",
  id: "MM_API_149",
  caseName: "Đọc hồ sơ người nói với speakerId không tồn tại trả 404 [api-friendly]",
  priority: "Medium",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant, có quyền STTBusiness.Settings.Manage)",
  steps: "1. Gửi GET {{baseUrl}}/api/v2/speakers/00000000-0000-0000-0000-000000000000",
  expectedResult: "1. Mã 404, thân là JSON\n    ★ Về mã 404 ở trên: đây là kỳ vọng CÓ NGUỒN, không phải từ spec — suy từ mốc đo 2026-08-19 trên /processing/status/000…000 (../../docs/API-MAP.md §8). Spec khai 200 cho 40/40 operation.\n    - Content-Type phải chứa \"application/json\", KHÔNG phải \"text/html\" — nếu 200 + HTML thì đang chạm ứng viên bug #8, không phải lỗi của endpoint này\n    - Ghi lại mã thực tế; nếu KHÁC 404 thì ghi vào Q-MYM-32 để chốt bảng mã lỗi với dev",
},

{
  group: "UC-10 Người nói › [EP] Lớp tương đương — hồ sơ người nói",
  id: "MM_API_150",
  caseName: "Xoá hồ sơ người nói rồi đọc lại xác nhận đã mất thật (D-02) [api-friendly]",
  priority: "High",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)\n- Môi trường: **staging**, được mutate (`../decisions.md` D-09). Vẫn phải dọn dữ liệu ngay sau case (`D-01`)\n- Đã chạy ««««««««««««««««««««««««««««««««««««««MM_API_102»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»1»», có speaker_id của hồ sơ QA-AUTOTEST",
  steps: "1. Gửi GET {{baseUrl}}/api/v2/speakers, ghi lại total_count\n2. Gửi DELETE {{baseUrl}}/api/v2/speakers/{speaker_id}\n3. Gửi GET {{baseUrl}}/api/v2/speakers/{speaker_id}\n4. Gửi GET {{baseUrl}}/api/v2/speakers?include_drafts=true",
  expectedResult: "2. Ghi lại mã; thân là JSON, không phải HTML\n3. Mã 404 — đọc lại xác nhận đã mất thật (D-02), không phải chỉ ẩn khỏi danh sách\n4. total_count giảm đúng 1 so với bước 1, KỂ CẢ khi bật include_drafts=true\n    - Còn thấy ở lượt include_drafts=true: xoá chỉ đánh dấu, hồ sơ sinh trắc vẫn nằm lại → vi phạm D-02, và với dữ liệu giọng người thật thì đây là vấn đề D-04, không chỉ là rác\n    - Đây là endpoint mà mọi TC UC-10 dựa vào để dọn — chưa PASS case này thì chưa được chạy batch UC-10",
},

{
  group: "UC-10 Người nói › [EP] Lớp tương đương — mẫu giọng",
  id: "MM_API_151",
  caseName: "Tải mẫu giọng lên cho hồ sơ, embedding_count tăng [api-friendly]",
  priority: "High",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant, có quyền STTBusiness.Settings.Manage)\n- Môi trường: **staging**, được mutate (`../decisions.md` D-09). Vẫn phải dọn dữ liệu ngay sau case (`D-01`)\n- Đã chạy ««««««««««««««««««««««««««««««««««««««MM_API_102»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»1»»\n- ⚠ Q8: mẫu giọng lấy từ ghi âm họp thật là dữ liệu sinh trắc của người thật — cần có người đồng ý (D-04)\n- TC này phụ thuộc TC tiền đề nêu trên. Nếu TC tiền đề FAIL hoặc BLOCKED thì TC này ghi BLOCKED, KHÔNG ghi Failed — tránh 1 nguyên nhân bị đếm thành nhiều lỗi (E-05)",
  steps: "1. Gửi POST {{baseUrl}}/api/v2/speakers/{speaker_id}/samples với một đoạn audio\n2. Gửi GET {{baseUrl}}/api/v2/speakers/{speaker_id}",
  expectedResult: "2. samples có thêm 1 phần tử; embedding_count tăng lên\n    - Ghi lại thời gian xử lý mẫu\n    - FAQ nêu cần mẫu 2–3 phút; ghi lại hệ có từ chối mẫu quá ngắn không (⚠ spec không có ngưỡng — Q-MYM-33)",
},

{
  group: "UC-10 Người nói › [EP] Lớp tương đương — mẫu giọng",
  id: "MM_API_152",
  caseName: "Tải về audio của mẫu giọng đã lưu [api-friendly]",
  priority: "Medium",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant, có quyền STTBusiness.Settings.Manage)\n- Đã chạy ««««««««««««««««««««««««««««««««««««««MM_API_102»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»5»», có sampleId\n- TC này phụ thuộc TC tiền đề nêu trên. Nếu TC tiền đề FAIL hoặc BLOCKED thì TC này ghi BLOCKED, KHÔNG ghi Failed — tránh 1 nguyên nhân bị đếm thành nhiều lỗi (E-05)",
  steps: "1. Gửi GET {{baseUrl}}/api/v2/speakers/{speaker_id}/samples/{sampleId}/audio",
  expectedResult: "1. Phản hồi:\n    - Mã 200, Content-Type là kiểu audio (không phải JSON, không phải HTML)\n    - Tải về được tệp phát được\n    - ⚠ Đây là đường lấy lại giọng người thật — kiểm xem có yêu cầu token không, và token của tenant khác có tải được không",
},

{
  group: "UC-10 Người nói › [EP] Lớp tương đương — mẫu giọng",
  id: "MM_API_153",
  caseName: "Tải mẫu giọng lên bằng tệp không phải audio [api-friendly]",
  priority: "Medium",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant, có quyền STTBusiness.Settings.Manage)\n- Môi trường: **staging**, được mutate (`../decisions.md` D-09). Vẫn phải dọn dữ liệu ngay sau case (`D-01`)\n- Dùng tệp fake.mp3 đã tạo ở ««««««««««««MM_API_107»»»»»»»»»»»»",
  steps: "1. Gửi POST {{baseUrl}}/api/v2/speakers/{speaker_id}/samples với fake.mp3",
  expectedResult: "1. Mã 4xx, thân là JSON\n    - embedding_count của hồ sơ KHÔNG tăng\n    - Nếu nhận: hồ sơ có mẫu rác, làm hỏng việc nhận dạng về sau. Ghi rõ",
},

{
  group: "UC-10 Người nói › [EP] Lớp tương đương — mẫu giọng",
  id: "MM_API_154",
  caseName: "Xoá một mẫu giọng khỏi hồ sơ [api-friendly]",
  priority: "Medium",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant, có quyền STTBusiness.Settings.Manage)\n- Môi trường: **staging**, được mutate (`../decisions.md` D-09). Vẫn phải dọn dữ liệu ngay sau case (`D-01`)\n- Đã chạy ««««««««««««««««««««««««««««««««««««««MM_API_102»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»5»»\n- TC này phụ thuộc TC tiền đề nêu trên. Nếu TC tiền đề FAIL hoặc BLOCKED thì TC này ghi BLOCKED, KHÔNG ghi Failed — tránh 1 nguyên nhân bị đếm thành nhiều lỗi (E-05)",
  steps: "1. Gửi DELETE {{baseUrl}}/api/v2/speakers/{speaker_id}/samples/{sampleId}\n2. Gửi GET {{baseUrl}}/api/v2/speakers/{speaker_id}",
  expectedResult: "2. samples không còn phần tử đó; embedding_count giảm tương ứng\n    - Nếu embedding_count không giảm: mẫu bị xoá nhưng dấu vết giọng vẫn còn trong hồ sơ. Ghi rõ",
},

{
  group: "UC-10 Người nói › [EP] Lớp tương đương — mẫu giọng",
  id: "MM_API_155",
  caseName: "Chấp nhận một mẫu giọng nháp [api-friendly]",
  priority: "High",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant, có quyền STTBusiness.Settings.Manage)\n- Môi trường: **staging**, được mutate (`../decisions.md` D-09). Vẫn phải dọn dữ liệu ngay sau case (`D-01`)\n- Cần một mẫu ở trạng thái nháp (sinh ra từ «««««««««««««««««««««««««««««««««««««MM_API_102»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»2» auto-register)",
  steps: "1. Gửi POST {{baseUrl}}/api/v2/speakers/{speaker_id}/samples/{sampleId}/accept\n2. Gửi GET {{baseUrl}}/api/v2/speakers/{speaker_id}",
  expectedResult: "2. Mẫu chuyển khỏi trạng thái nháp; hồ sơ xuất hiện cả khi gọi với include_drafts=false",
},

{
  group: "UC-10 Người nói › [EP] Lớp tương đương — mẫu giọng",
  id: "MM_API_156",
  caseName: "Xoá toàn bộ mẫu nháp sinh ra từ một task [api-friendly]",
  priority: "Medium",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant, có quyền STTBusiness.Settings.Manage)\n- Môi trường: **staging**, được mutate (`../decisions.md` D-09). Vẫn phải dọn dữ liệu ngay sau case (`D-01`)\n- Cần một task đã sinh mẫu nháp",
  steps: "1. Gửi GET {{baseUrl}}/api/v2/speakers?include_drafts=true, đếm số mẫu nháp\n2. Gửi DELETE {{baseUrl}}/api/v2/speakers/{speaker_id}/samples/task-drafts?task_id={taskId}\n3. Lặp lại bước 1",
  expectedResult: "3. Số mẫu nháp giảm đúng bằng số mẫu sinh từ task đó\n    - Mẫu nháp của task KHÁC không bị xoá lây",
},

{
  group: "UC-10 Người nói › [ST] Chuyển trạng thái — vòng đời hồ sơ nháp",
  id: "MM_API_157",
  caseName: "Hồ sơ nháp sinh ra từ task ở trạng thái chờ duyệt [api-friendly]",
  priority: "High",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant, có quyền STTBusiness.Settings.Manage)\n- Môi trường: **staging**, được mutate (`../decisions.md` D-09). Vẫn phải dọn dữ liệu ngay sau case (`D-01`)\n- Đã chạy auto-register («««««««««««««««««««««««««««««««««««««MM_API_102»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»2»)",
  steps: "1. Gửi GET {{baseUrl}}/api/v2/speakers?include_drafts=true\n2. Gửi GET {{baseUrl}}/api/v2/speakers?include_drafts=false",
  expectedResult: "1. Hồ sơ nháp xuất hiện, có status đánh dấu là nháp\n2. Cùng hồ sơ đó KHÔNG xuất hiện — nháp chưa được coi là hồ sơ chính thức",
},

{
  group: "UC-10 Người nói › [ST] Chuyển trạng thái — vòng đời hồ sơ nháp",
  id: "MM_API_158",
  caseName: "Hồ sơ nháp chuyển sang chính thức qua accept-task-drafts [api-friendly]",
  priority: "High",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant, có quyền STTBusiness.Settings.Manage)\n- Môi trường: **staging**, được mutate (`../decisions.md` D-09). Vẫn phải dọn dữ liệu ngay sau case (`D-01`)\n- Đã chạy «««««««««««««««««««««««««««««««««««««MM_API_102»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»1»»\n- TC này phụ thuộc TC tiền đề nêu trên. Nếu TC tiền đề FAIL hoặc BLOCKED thì TC này ghi BLOCKED, KHÔNG ghi Failed — tránh 1 nguyên nhân bị đếm thành nhiều lỗi (E-05)",
  steps: "1. Gửi POST {{baseUrl}}/api/v2/speakers/{speaker_id}/samples/accept-task-drafts?task_id={taskId}\n2. Gửi GET {{baseUrl}}/api/v2/speakers?include_drafts=false",
  expectedResult: "2. Hồ sơ đã xuất hiện trong danh sách chính thức\n    - embedding_count lớn hơn 0",
},

{
  group: "UC-10 Người nói › [ST] Chuyển trạng thái — vòng đời hồ sơ nháp",
  id: "MM_API_159",
  caseName: "Hồ sơ nháp chuyển sang đã xoá qua DELETE /speakers/drafts [api-friendly]",
  priority: "Medium",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant, có quyền STTBusiness.Settings.Manage)\n- Môi trường: **staging**, được mutate (`../decisions.md` D-09). Vẫn phải dọn dữ liệu ngay sau case (`D-01`)\n- Có ít nhất một hồ sơ nháp chưa duyệt",
  steps: "1. Gửi GET {{baseUrl}}/api/v2/speakers?include_drafts=true, đếm số nháp\n2. Gửi DELETE {{baseUrl}}/api/v2/speakers/drafts\n3. Lặp lại bước 1",
  expectedResult: "3. Không còn hồ sơ nháp nào\n    - Hồ sơ CHÍNH THỨC không bị xoá lây — đối chiếu tổng số với trước khi chạy",
},

{
  group: "UC-10 Người nói › [ST] Chuyển trạng thái — vòng đời hồ sơ nháp",
  id: "MM_API_160",
  caseName: "Chấp nhận lại mẫu đã chấp nhận (chuyển trạng thái không hợp lệ) [api-friendly]",
  priority: "Medium",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant, có quyền STTBusiness.Settings.Manage)\n- Môi trường: **staging**, được mutate (`../decisions.md` D-09). Vẫn phải dọn dữ liệu ngay sau case (`D-01`)\n- Đã chạy «««««««««««««««««««««««««««««««««««««MM_API_102»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»0»»\n- TC này phụ thuộc TC tiền đề nêu trên. Nếu TC tiền đề FAIL hoặc BLOCKED thì TC này ghi BLOCKED, KHÔNG ghi Failed — tránh 1 nguyên nhân bị đếm thành nhiều lỗi (E-05)",
  steps: "1. Gửi lại POST {{baseUrl}}/api/v2/speakers/{speaker_id}/samples/{sampleId}/accept lần thứ hai\n2. Gửi GET {{baseUrl}}/api/v2/speakers/{speaker_id}",
  expectedResult: "1. Ghi lại mã — kỳ vọng 4xx hoặc 200 không đổi gì\n2. embedding_count KHÔNG tăng thêm lần nữa\n    - Tăng lên nghĩa là cùng một giọng bị tính hai lần, làm lệch việc nhận dạng",
},

{
  group: "UC-10 Người nói › [ST] Chuyển trạng thái — vòng đời hồ sơ nháp",
  id: "MM_API_161",
  caseName: "Xoá mẫu nháp của task đã xoá nháp (chuyển trạng thái không hợp lệ) [api-friendly]",
  priority: "Low",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant, có quyền STTBusiness.Settings.Manage)\n- Môi trường: **staging**, được mutate (`../decisions.md` D-09). Vẫn phải dọn dữ liệu ngay sau case (`D-01`)\n- Đã chạy «««««««««««««««««««««««««««««««««««««MM_API_102»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»4»»\n- TC này phụ thuộc TC tiền đề nêu trên. Nếu TC tiền đề FAIL hoặc BLOCKED thì TC này ghi BLOCKED, KHÔNG ghi Failed — tránh 1 nguyên nhân bị đếm thành nhiều lỗi (E-05)",
  steps: "1. Gửi lại DELETE {{baseUrl}}/api/v2/speakers/{speaker_id}/samples/task-drafts?task_id={taskId} lần thứ hai",
  expectedResult: "1. Ghi lại mã — không được 5xx\n    - Xoá thứ đã xoá phải trả 404 hoặc 200 không đổi gì, không được lỗi máy chủ",
},

{
  group: "UC-10 Người nói › [EP] Lớp tương đương — auto-register từ task",
  id: "MM_API_162",
  caseName: "Tự đăng ký người nói từ một task đã bóc băng xong [api-friendly]",
  priority: "High",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant, có quyền STTBusiness.Settings.Manage)\n- Môi trường: **staging**, được mutate (`../decisions.md` D-09). Vẫn phải dọn dữ liệu ngay sau case (`D-01`)\n- Có task completed với nhiều người nói (dùng file trong Audio_data_test)\n- ⚠ Q8: giọng người thật, cần có người đồng ý",
  steps: "1. Gửi GET {{baseUrl}}/api/v2/processing/result/{taskId}, đếm số phần tử diarization.speakers\n2. Gửi POST {{baseUrl}}/api/v2/speakers/auto-register với taskId đó\n3. Gửi GET {{baseUrl}}/api/v2/speakers?include_drafts=true",
  expectedResult: "2. Mã 200\n3. Số hồ sơ nháp mới tạo bằng số người nói đếm được ở bước 1\n    - Lệch nhau: ghi rõ số nào nhiều hơn và bao nhiêu — đây là cách lấy mẫu giọng mà không phải cắt tệp tay",
},

{
  group: "UC-10 Người nói › [EP] Lớp tương đương — auto-register từ task",
  id: "MM_API_163",
  caseName: "Tự đăng ký người nói từ task chưa xử lý xong [api-friendly]",
  priority: "Medium",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant, có quyền STTBusiness.Settings.Manage)\n- Môi trường: **staging**, được mutate (`../decisions.md` D-09). Vẫn phải dọn dữ liệu ngay sau case (`D-01`)\n- Cần một task đang ở trạng thái pending hoặc running",
  steps: "1. Gửi POST {{baseUrl}}/api/v2/speakers/auto-register với taskId của task chưa xong",
  expectedResult: "1. Mã 4xx, thân là JSON nêu task chưa có kết quả\n    - Nếu 200: kiểm có hồ sơ rác nào được tạo không, ghi rõ",
},

{
  group: "UC-10 Người nói › [EP] Lớp tương đương — auto-register từ task",
  id: "MM_API_164",
  caseName: "Chạy auto-register hai lần trên cùng một task [api-friendly]",
  priority: "Medium",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant, có quyền STTBusiness.Settings.Manage)\n- Môi trường: **staging**, được mutate (`../decisions.md` D-09). Vẫn phải dọn dữ liệu ngay sau case (`D-01`)\n- Đã chạy «««««««««««««««««««««««««««««««««««««MM_API_102»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»2»\n- TC này phụ thuộc TC tiền đề nêu trên. Nếu TC tiền đề FAIL hoặc BLOCKED thì TC này ghi BLOCKED, KHÔNG ghi Failed — tránh 1 nguyên nhân bị đếm thành nhiều lỗi (E-05)",
  steps: "1. Gửi lại POST {{baseUrl}}/api/v2/speakers/auto-register với cùng taskId\n2. Gửi GET {{baseUrl}}/api/v2/speakers?include_drafts=true",
  expectedResult: "2. Số hồ sơ KHÔNG nhân đôi\n    - Nếu nhân đôi: mỗi lần gọi lại sinh thêm một bộ hồ sơ trùng — hệ khách gọi lại là sinh rác. Ghi rõ số lượng",
},

{
  group: "UC-10 Người nói › [EP] Lớp tương đương — nhận diện, gộp và liên kết",
  id: "MM_API_165",
  caseName: "Nhận diện người nói từ một đoạn mẫu [api-friendly]",
  priority: "High",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant, có quyền STTBusiness.Settings.Manage)\n- Môi trường: **staging**, được mutate (`../decisions.md` D-09). Vẫn phải dọn dữ liệu ngay sau case (`D-01`)\n- Có hồ sơ đã có mẫu giọng (««««««««««««««««««««««««««««««««««««««MM_API_102»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»5»»)",
  steps: "1. Gửi POST {{baseUrl}}/api/v2/speakers/identify với một đoạn audio của CHÍNH người đã có hồ sơ",
  expectedResult: "1. Phản hồi:\n    - Mã 200, JSON\n    - Trả về speaker_id khớp với hồ sơ đã đăng ký, kèm điểm tương đồng\n    - ⚠ KHÔNG chấm đạt/không đạt theo ngưỡng — chưa ai chốt ngưỡng nhận dạng (Q-MYM-09). Ghi lại điểm số thực tế",
},

{
  group: "UC-10 Người nói › [EP] Lớp tương đương — nhận diện, gộp và liên kết",
  id: "MM_API_166",
  caseName: "Gộp hai hồ sơ người nói [api-friendly]",
  priority: "Medium",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant, có quyền STTBusiness.Settings.Manage)\n- Môi trường: **staging**, được mutate (`../decisions.md` D-09). Vẫn phải dọn dữ liệu ngay sau case (`D-01`)\n- Có 2 hồ sơ QA-AUTOTEST riêng, mỗi hồ sơ có ít nhất 1 mẫu",
  steps: "1. Ghi lại embedding_count của cả hai hồ sơ\n2. Gửi POST {{baseUrl}}/api/v2/speakers/merge với hai speaker_id\n3. Gửi GET {{baseUrl}}/api/v2/speakers",
  expectedResult: "3. Chỉ còn 1 hồ sơ; embedding_count của hồ sơ còn lại bằng tổng hai giá trị ghi ở bước 1\n    - Hồ sơ bị gộp không còn trong danh sách\n    - Ghi lại hồ sơ nào được giữ (nguồn hay đích) — hệ khách cần biết",
},

{
  group: "UC-10 Người nói › [EP] Lớp tương đương — nhận diện, gộp và liên kết",
  id: "MM_API_167",
  caseName: "Gán người nói cho một segment trên task rồi gỡ liên kết [api-friendly]",
  priority: "Medium",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant, có quyền STTBusiness.Settings.Manage)\n- Môi trường: **staging**, được mutate (`../decisions.md` D-09). Vẫn phải dọn dữ liệu ngay sau case (`D-01`)\n- Có task completed với ít nhất 1 diarization speaker",
  steps: "1. Gửi PATCH {{baseUrl}}/api/v2/speakers/by-task/{taskId}/{diarizationSpeakerId} gán cho một hồ sơ\n2. Gửi GET {{baseUrl}}/api/v2/processing/result/{taskId}\n3. Gửi DELETE {{baseUrl}}/api/v2/speakers/{speaker_id}/task-links?task_id={taskId}&diarization_speaker_id={diarizationSpeakerId}\n4. Lặp lại bước 2",
  expectedResult: "2. speaker_identification có identified_speaker_name bằng tên hồ sơ vừa gán\n4. Liên kết đã bị gỡ, tên người nói quay về nhãn mặc định dạng \"Người nói_XX\"",
},

{
  group: "UC-10 Người nói › [EP] Lớp tương đương — nhận diện, gộp và liên kết",
  id: "MM_API_168",
  caseName: "Liên kết hồ sơ người nói với một task qua POST task-links [api-friendly]",
  priority: "Medium",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant, có quyền STTBusiness.Settings.Manage)\n- Môi trường: **staging**, được mutate (`../decisions.md` D-09). Vẫn phải dọn dữ liệu ngay sau case (`D-01`)\n- Có hồ sơ người nói đã có mẫu giọng và một task completed\n- Đây là endpoint duy nhất trong bề mặt đối tác chưa có TC ở lượt sinh đầu (đo bằng script bao phủ 2026-08-20)",
  steps: "1. Gửi POST {{baseUrl}}/api/v2/speakers/{speaker_id}/task-links với task_id và diarization_speaker_id\n2. Gửi GET {{baseUrl}}/api/v2/processing/result/{taskId}\n3. Gửi DELETE {{baseUrl}}/api/v2/speakers/{speaker_id}/task-links?task_id={taskId}&diarization_speaker_id={diarizationSpeakerId}",
  expectedResult: "1. Mã 200, thân là JSON\n2. speaker_identification có identified_speaker_name bằng tên hồ sơ vừa liên kết\n3. Gỡ liên kết thành công — đọc lại kết quả thấy tên quay về nhãn mặc định\n    - So với «««««««««««««««««««««««««««««««««««««MM_API_102»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»7» (PATCH by-task): hai đường cùng dẫn tới một việc. Ghi lại có khác nhau về hiệu lực không, vì hệ khách sẽ phải chọn một trong hai",
},

{
  group: "UC-10 Người nói › [EG] Đoán lỗi",
  id: "MM_API_169",
  caseName: "Gộp một hồ sơ với chính nó [api-friendly]",
  priority: "Low",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant, có quyền STTBusiness.Settings.Manage)\n- Môi trường: **staging**, được mutate (`../decisions.md` D-09). Vẫn phải dọn dữ liệu ngay sau case (`D-01`)",
  steps: "1. Gửi POST {{baseUrl}}/api/v2/speakers/merge với cùng một speaker_id cho cả nguồn và đích\n2. Gửi GET {{baseUrl}}/api/v2/speakers/{speaker_id}",
  expectedResult: "1. Mã 4xx, thân là JSON\n2. Hồ sơ còn nguyên vẹn, embedding_count KHÔNG nhân đôi và hồ sơ KHÔNG biến mất",
},

{
  group: "UC-10 Người nói › [EG] Đoán lỗi",
  id: "MM_API_170",
  caseName: "Gán hồ sơ người nói của tenant khác cho task của mình [api-friendly]",
  priority: "High",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant, có quyền STTBusiness.Settings.Manage)\n- Môi trường: **staging**, được mutate (`../decisions.md` D-09). Vẫn phải dọn dữ liệu ngay sau case (`D-01`)\n- ⚠ CHẶN: cần speaker_id của tenant khác (Q-MYM-06)\n- ⚠ CHẶN CÓ ĐIỀU KIỆN: cần speaker_id thuộc tenant KHÁC (Q-MYM-06). Trước khi ghi BLOCKED phải làm bước 0 — đã có user_DEV (dev cấp 2026-08-20, ../../docs/API-MAP.md §9.1) nhưng chưa ai đo nó thuộc tenant nào",
  steps: "0. Lấy token bằng user_DEV, gửi GET {{authUrl}}/api/permissions/user-permissions và GET {{baseUrl}}/api/v2/processing/tasks; so danh sách task với danh sách của user_QC\n1. Gửi PATCH {{baseUrl}}/api/v2/speakers/by-task/{taskId của mình}/{diarizationSpeakerId} với speaker_id của tenant khác",
  expectedResult: "0. Phân nhánh:\n    - Hai danh sách task KHÁC nhau hoàn toàn → user_DEV ở tenant khác, case CHẠY ĐƯỢC, gỡ cờ BLOCKED và đóng một nửa Q-MYM-06\n    - Hai danh sách GIỐNG nhau → cùng tenant, case vẫn BLOCKED, nhưng ghi rõ đã kiểm chứ không phải phỏng đoán\n1. Mã 403 hoặc 404\n    - Trả 200 nghĩa là tên và dấu giọng của người thuộc tenant khác gắn được vào biên bản của mình — rò rỉ dữ liệu cá nhân giữa hai khách hàng. Dừng batch, báo ngay",
},

{
  group: "UC-11 Toàn vẹn phép đo (E-01) › [E-01] Cổng dụng cụ đo — không phải TC sản phẩm",
  id: "MM_API_171",
  caseName: "Self-test bộ đo chạy sạch trước khi bắt đầu batch [api-friendly]",
  priority: "High",
  prerequisites: "- Chạy từ gốc kho\n- Đây KHÔNG phải case kiểm sản phẩm — nó kiểm dụng cụ đo (E-01a)",
  steps: "1. Chạy: node shared/measurement-integrity/selftest.js",
  expectedResult: "1. Toàn bộ assertion pass\n    - Có bất kỳ fail nào: KHÔNG được chạy batch. Sửa dụng cụ đo trước, vì số liệu thu được sau đó không tin được",
},

{
  group: "UC-11 Toàn vẹn phép đo (E-01) › [E-01] Cổng dụng cụ đo — không phải TC sản phẩm",
  id: "MM_API_172",
  caseName: "Báo cáo có đủ dấu vân tay môi trường ở đầu file [api-friendly]",
  priority: "High",
  prerequisites: "- Đã chạy xong ít nhất một batch",
  steps: "1. Mở file báo cáo của batch\n2. Đối chiếu phần đầu file",
  expectedResult: "2. Có đủ: URL đã bắn vào · phiên bản hoặc commit · thời điểm · tài khoản dạng alias · PHIÊN BẢN MODEL ASR\n    - Thiếu phiên bản model thì đợt sau không so sánh được với đợt này, vì model sẽ được train lại (Q-MYM-19)",
},

{
  group: "UC-11 Toàn vẹn phép đo (E-01) › [E-01] Cổng dụng cụ đo — không phải TC sản phẩm",
  id: "MM_API_173",
  caseName: "Hai lần gọi status liên tiếp không trả kết quả trùng byte cho hai task khác nhau [api-friendly]",
  priority: "Medium",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)\n- Tenant có sẵn ít nhất 1 task ở trạng thái completed (2026-08-19 ghi nhận 30 task)\n- Cần 2 task khác nhau, khác tệp audio",
  steps: "1. Gửi GET status của task A, lưu nguyên văn phản hồi\n2. Gửi GET status của task B, lưu nguyên văn phản hồi\n3. So sánh hai phản hồi",
  expectedResult: "3. Hai phản hồi KHÁC nhau ở task_id, file_id và meeting_title\n    - Trùng nhau từng byte → đang đọc lại kết quả cũ (bộ nhớ đệm hoặc lỗi script), toàn bộ số liệu của lượt chạy phải đánh dấu INVALIDATED (E-04)",
},

{
  group: "UC-11 Toàn vẹn phép đo (E-01) › [E-01] Cổng dụng cụ đo — không phải TC sản phẩm",
  id: "MM_API_174",
  caseName: "Hai file audio khác nhau không cho ra transcript trùng nhau từng byte [api-friendly]",
  priority: "High",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant, có quyền STTBusiness.Settings.Manage)\n- Cần 2 task completed từ 2 tệp audio KHÁC nhau",
  steps: "1. Gửi GET {{baseUrl}}/api/v2/processing/result/{taskId A}, lưu transcription.text\n2. Gửi GET {{baseUrl}}/api/v2/processing/result/{taskId B}, lưu transcription.text\n3. So sánh hai chuỗi",
  expectedResult: "3. Hai chuỗi KHÁC nhau\n    - Trùng nhau từng byte: đang đọc lại kết quả cũ. Toàn bộ số liệu của lượt chạy đánh dấu INVALIDATED, giữ file làm bằng chứng nhưng CẤM trích số sang báo cáo (E-04)",
},

{
  group: "UC-11 Toàn vẹn phép đo (E-01) › [E-01] Cổng dụng cụ đo — không phải TC sản phẩm",
  id: "MM_API_175",
  caseName: "Số từ trên mỗi phút audio nằm trong dải hợp lý [api-friendly]",
  priority: "High",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant, có quyền STTBusiness.Settings.Manage)\n- Cần task completed và biết thời lượng audio nguồn",
  steps: "1. Gửi GET {{baseUrl}}/api/v2/processing/result/{taskId}\n2. Đếm số từ trong transcription.text\n3. Chia cho thời lượng audio tính bằng phút",
  expectedResult: "3. So với phân bố của chính batch, không so với ngưỡng tuyệt đối:\n    - Tính số từ/phút cho MỌI task completed trong batch, lấy trung vị làm mốc của lượt chạy\n    - Không task nào được thấp hơn 50% trung vị của batch — thấp hơn là dấu hiệu mất phần lớn audio dù API vẫn trả 200\n    - Không task nào được bằng 0 khi status là \"completed\"\n    - Ghi lại trung vị của lượt này vào dấu vân tay báo cáo; đợt sau lệch mạnh so với con số này thì phải giải thích được nguyên nhân TRƯỚC khi báo (E-04)\n    - ⚠ Đây là phép kiểm dụng cụ đo, KHÔNG phải chấm chất lượng AI. Chưa ai chốt ngưỡng chất lượng (Q-MYM-09), nên tuyệt đối không quy đổi con số này thành đạt/không đạt",
},
];
