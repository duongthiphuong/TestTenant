// MyMeeting API /api/v2 — UC-01..UC-03 — Xác thực · Tạo phiên · Truy vấn phiên
// MM_API_01..MM_API_44
// Sinh lại sau khi áp 33 mục review của Jordan (2026-08-20).
// Sửa nội dung thì sửa ở đây rồi chạy: node xuat-testcase-excel.js

module.exports = [

{
  group: "UC-01 Xác thực và phạm vi truy cập › [EP] Lớp tương đương — loại token",
  id: "MM_API_01",
  caseName: "Gọi API thành công với token người dùng hợp lệ lấy qua OAuth2 PKCE [api-friendly]",
  priority: "High",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)",
  steps: "1. Gửi GET {{baseUrl}}/api/v2/templates kèm header Authorization: Bearer <token hợp lệ>",
  expectedResult: "1. Phản hồi:\n    - Mã trạng thái 200\n    - Content-Type chứa \"application/json\"\n    - Thân JSON có trường \"templates\" là mảng và trường \"total_count\" là số",
},

{
  group: "UC-01 Xác thực và phạm vi truy cập › [EP] Lớp tương đương — loại token",
  id: "MM_API_02",
  caseName: "Gọi API bị từ chối khi không gửi header Authorization [api-friendly]",
  priority: "High",
  prerequisites: "(không cần token)",
  steps: "1. Gửi GET {{baseUrl}}/api/v2/templates, không kèm header Authorization",
  expectedResult: "1. Phản hồi:\n    - Mã 4xx (kỳ vọng 401 theo RFC 6750; spec không khai — Q-MYM-32). Ghi lại mã thực tế\n    - KHÔNG được 200 và KHÔNG được trả dữ liệu templates — request không có danh tính mà đọc được dữ liệu tenant là lỗi nghiêm trọng\n    - Content-Type chứa \"application/json\", KHÔNG phải \"text/html\"\n    - Có header WWW-Authenticate — ghi lại giá trị",
},

{
  group: "UC-01 Xác thực và phạm vi truy cập › [EP] Lớp tương đương — loại token",
  id: "MM_API_03",
  caseName: "Gọi API bị từ chối khi token sai định dạng (Bearer abc123) [api-friendly]",
  priority: "Medium",
  prerequisites: "(không cần token hợp lệ)",
  steps: "1. Gửi GET {{baseUrl}}/api/v2/templates kèm header Authorization: Bearer abc123",
  expectedResult: "1. Phản hồi:\n    - Mã trạng thái 4xx (kỳ vọng 401)\n    - Thân là JSON, không phải trang HTML\n    - Ghi lại mã thực tế",
},

{
  group: "UC-01 Xác thực và phạm vi truy cập › [EP] Lớp tương đương — loại token",
  id: "MM_API_04",
  caseName: "Gọi API bị từ chối khi token đã hết hạn [api-friendly]",
  priority: "Medium",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)\n- Có một token đã quá thời hạn (lấy token, chờ hết expires_in, hoặc dùng token của phiên cũ)",
  steps: "1. Gửi GET {{baseUrl}}/api/v2/templates kèm token đã hết hạn",
  expectedResult: "1. Phản hồi:\n    - Mã 4xx (kỳ vọng 401). Ghi lại mã thực tế\n    - Content-Type chứa \"application/json\"\n    - KHÔNG được 200: token hết hạn mà vẫn dùng được là lỗi vòng đời token\n    - Thông báo phân biệt được với trường hợp thiếu token (MM_API_02) — ghi lại cả hai để đối chiếu",
},

{
  group: "UC-01 Xác thực và phạm vi truy cập › [EP] Lớp tương đương — loại token",
  id: "MM_API_05",
  caseName: "Gọi API bị từ chối khi token thiếu scope STT_Server [api-friendly]",
  priority: "Medium",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)\n- Lấy token với scope chỉ gồm \"openid profile email\", bỏ STT_Server",
  steps: "1. Lấy token qua /connect/authorize với scope \"openid profile email\"\n2. Gửi GET {{baseUrl}}/api/v2/templates kèm token vừa lấy",
  expectedResult: "2. Phản hồi:\n    - Mã trạng thái 403 (hoặc 401)\n    - Thân là JSON\n    - Ghi lại mã thực tế — spec khai scope STT_Server là \"API STT (đối tác)\" nhưng không nói thiếu scope thì trả gì",
},

{
  group: "UC-01 Xác thực và phạm vi truy cập › [DT] Bảng quyết định — cổng × quyền (đối chứng E-01)",
  id: "MM_API_06",
  caseName: "R1 · Cổng 8443 + đủ quyền: trả 200 kèm JSON [api-friendly]",
  priority: "High",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)\n- Bộ này KHÔNG kiểm sản phẩm — nó kiểm dụng cụ đo (E-01). Chạy TRƯỚC mỗi batch.",
  steps: "1. Gửi GET https://mymeeting.vn:8443/api/v2/templates kèm token hợp lệ",
  expectedResult: "1. Mã 200, Content-Type \"application/json\"",
},

{
  group: "UC-01 Xác thực và phạm vi truy cập › [DT] Bảng quyết định — cổng × quyền (đối chứng E-01)",
  id: "MM_API_07",
  caseName: "R2 · Cổng 8443 + thiếu quyền (finetune/settings): trả 403 [api-friendly]",
  priority: "High",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)",
  steps: "1. Gửi GET https://mymeeting.vn:8443/api/v2/finetune/settings kèm token của user_QC",
  expectedResult: "1. Mã 403\n    - user_QC không có quyền finetune (decisions.md D-06)\n    - Backend phân biệt đúng \"thiếu quyền\" với \"không tồn tại\"\n    - Content-Type chứa \"application/json\", KHÔNG phải \"text/html\" — assert mã trạng thái trần sẽ PASS ngay cả khi request rơi vào SPA (Q-MYM-30, ../../docs/API-MAP.md §8)",
},

{
  group: "UC-01 Xác thực và phạm vi truy cập › [DT] Bảng quyết định — cổng × quyền (đối chứng E-01)",
  id: "MM_API_08",
  caseName: "R3 · Cổng 8443 + đường dẫn không tồn tại: trả 404 [api-friendly]",
  priority: "High",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)",
  steps: "1. Gửi GET https://mymeeting.vn:8443/api/v2/khong-ton-tai-abc kèm token hợp lệ",
  expectedResult: "1. Mã 404\n    - Content-Type chứa \"application/json\", KHÔNG phải \"text/html\" — assert mã trạng thái trần sẽ PASS ngay cả khi request rơi vào SPA (Q-MYM-30, ../../docs/API-MAP.md §8)",
},

{
  group: "UC-01 Xác thực và phạm vi truy cập › [DT] Bảng quyết định — cổng × quyền (đối chứng E-01)",
  id: "MM_API_09",
  caseName: "R4 · Cổng 443 + đường dẫn không tồn tại: hiện trả 200 kèm HTML (ứng viên bug #8) [api-friendly]",
  priority: "High",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)\n- Mốc đo 2026-08-19: cổng 443 trả 200 + HTML của SPA (../../docs/API-MAP.md §8)",
  steps: "1. Gửi GET https://mymeeting.vn/api/v2/khong-ton-tai-abc kèm token hợp lệ",
  expectedResult: "1. Ghi nhận HIỆN TRẠNG, không phải kỳ vọng đúng:\n    - Mã 200 và Content-Type \"text/html\" → khớp mốc 2026-08-19, ứng viên bug #8 vẫn còn\n    - Mã 404 và Content-Type JSON → dev đã sửa; cập nhật lại ../../docs/API-MAP.md §8 và BUG-LIST mục 8\n    - Mã 401 hoặc 403 (kể cả thân rỗng) → cấu hình cổng đã đổi so mốc 19/08 (recheck 22/08: **401**). Bug #8 không còn 200+HTML; ghi sàn 4xx rỗng riêng (Q-MYM-38)\n    - Kết quả khác các nhánh trên → ghi rõ và xem lại mọi kết luận cũ (E-04)",
},

{
  group: "UC-01 Xác thực và phạm vi truy cập › [DT] Bảng quyết định — cổng × quyền (đối chứng E-01)",
  id: "MM_API_10",
  caseName: "R5 · Cổng 443 + thiếu quyền (finetune/settings): hiện nuốt 403 thành 200 kèm HTML (ứng viên bug #8) [api-friendly]",
  priority: "High",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)\n- Mốc đo 2026-08-19 (../../docs/API-MAP.md §8): cổng 8443 trả 403, còn cổng 443 trả 200 + HTML",
  steps: "1. Gửi GET https://mymeeting.vn/api/v2/finetune/settings kèm token user_QC",
  expectedResult: "1. Ghi nhận HIỆN TRẠNG, không phải kỳ vọng đúng:\n    - Mã 200 và Content-Type \"text/html\" → khớp mốc 2026-08-19, ứng viên bug #8 vẫn còn. Đây là ô NẶNG NHẤT của bảng: hệ khách bị từ chối quyền nhưng nhận 200 OK\n    - Mã 403 (kể cả thân rỗng) → proxy cổng 443 **không còn nuốt 403 thành 200+HTML** (recheck 22/08). Cập nhật BUG-LIST #8 · ../../docs/API-MAP.md §8. Ghi sàn 4xx rỗng riêng (Q-MYM-38)\n    - Mã 403 và Content-Type JSON đầy đủ → hành vi lý tưởng\n    - Đối chiếu với MM_API_07 (cùng đường dẫn, cổng 8443): hai cổng cùng mã 403 là kỳ vọng sau khi sửa bug #8",
},

{
  group: "UC-01 Xác thực và phạm vi truy cập › [DT] Bảng quyết định — cổng × quyền (đối chứng E-01)",
  id: "MM_API_11",
  caseName: "R6 · Cổng 443 + đủ quyền (templates): trả 200 JSON giống hệt cổng 8443 — mẫu đối chứng [api-friendly]",
  priority: "High",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)\n- Bộ này KHÔNG kiểm sản phẩm — nó kiểm dụng cụ đo (E-01). Chạy TRƯỚC mỗi batch.",
  steps: "1. Gửi GET https://mymeeting.vn/api/v2/templates kèm token hợp lệ",
  expectedResult: "1. Mã 200, Content-Type chứa \"application/json\", thân có trường \"templates\"\n    - Trùng khớp từng mục với MM_API_06 (cùng đường dẫn, cổng 8443) → xác nhận đường đi qua proxy là lành, và mọi khác biệt ở R5 đúng là do thiếu quyền chứ không phải do cổng hỏng toàn diện\n    - Đây là ô đối chứng: thiếu nó thì không loại trừ được giả thuyết \"cổng 443 hỏng với mọi request\"",
},

{
  group: "UC-01 Xác thực và phạm vi truy cập › [EG] Đoán lỗi",
  id: "MM_API_12",
  caseName: "Token của tenant khác không đọc được dữ liệu tenant hiện tại [api-friendly]",
  priority: "High",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)\n- ⚠ CHẶN: chưa có tài khoản ở tenant khác (Q-MYM-06) — case này ghi BLOCKED cho tới khi có\n- ⚠ CHẶN CÓ ĐIỀU KIỆN: cần token thuộc tenant KHÁC (Q-MYM-06). Trước khi ghi BLOCKED phải làm bước 0 — đã có user_DEV (dev cấp 2026-08-20, ../../docs/API-MAP.md §9.1) nhưng chưa ai đo nó thuộc tenant nào",
  steps: "0. Lấy token bằng user_DEV, gửi GET {{authUrl}}/api/permissions/user-permissions và GET {{baseUrl}}/api/v2/processing/tasks; so danh sách task với danh sách của user_QC\n1. Lấy token bằng tài khoản thuộc tenant B\n2. Gửi GET {{baseUrl}}/api/v2/processing/tasks kèm token tenant B\n3. Đối chiếu danh sách trả về với danh sách của tenant A",
  expectedResult: "0. Phân nhánh:\n    - Hai danh sách task KHÁC nhau hoàn toàn → user_DEV ở tenant khác, case CHẠY ĐƯỢC, gỡ cờ BLOCKED và đóng một nửa Q-MYM-06\n    - Hai danh sách GIỐNG nhau → cùng tenant, case vẫn BLOCKED, nhưng ghi rõ đã kiểm chứ không phải phỏng đoán\n2. Mã 200\n3. Danh sách KHÔNG chứa task nào của tenant A — không rò rỉ chéo tenant",
},

{
  group: "UC-01 Xác thực và phạm vi truy cập › [EG] Đoán lỗi",
  id: "MM_API_13",
  caseName: "Gửi đồng thời Bearer token và cookie phiên: hệ thống dùng nhất quán một nguồn [api-friendly]",
  priority: "Low",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)\n- Có cookie phiên đăng nhập của một tài khoản KHÁC với chủ token",
  steps: "1. Gửi GET {{baseUrl}}/api/v2/processing/tasks kèm cả header Authorization: Bearer <token user_QC> và cookie phiên của user_DEV",
  expectedResult: "1. Phản hồi rơi vào một trong hai nhánh, cả hai đều chấp nhận được — ghi rõ nhánh nào:\n    - 200: dữ liệu trả về thuộc về ĐÚNG MỘT trong hai danh tính, không trộn lẫn. Ghi lại danh tính nào được ưu tiên\n    - 4xx: hệ từ chối request có hai danh tính — an toàn hơn. Ghi lại mã và thông báo\n    - KHÔNG chấp nhận: 200 kèm dữ liệu TRỘN của cả hai danh tính, hoặc dữ liệu của danh tính KHÔNG khớp header Authorization (leo thang quyền qua cookie)",
},

{
  group: "UC-02 Tạo phiên họp trực tuyến › [EP] Lớp tương đương — external_meeting_id",
  id: "MM_API_14",
  caseName: "Tạo phiên thành công và trả về đủ trường SessionDto [api-friendly]",
  priority: "High",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)\n- Môi trường: **staging**, được mutate (`../decisions.md` D-09). Vẫn phải dọn dữ liệu ngay sau case (`D-01`)\n- Chưa có phiên nào mang external_meeting_id \"HKG-2026-08-20-001\"",
  steps: "1. Gửi POST {{baseUrl}}/api/v2/sessions với thân JSON:\n   {\"name\":\"QA-AUTOTEST phiên 001\",\"external_meeting_id\":\"HKG-2026-08-20-001\",\"participants\":[{\"name\":\"Người dự A\",\"title\":\"Chủ trì\",\"role\":\"chairman\"}],\"content_list\":[\"Nội dung 1\"],\"expected_start_time\":\"2026-08-21T08:00:00Z\",\"expected_end_time\":\"2026-08-21T10:00:00Z\"}\n2. Ghi lại giá trị \"id\" trong phản hồi",
  expectedResult: "1. Phản hồi:\n    - Mã 200, Content-Type JSON\n    - Trường \"external_meeting_id\" bằng đúng \"HKG-2026-08-20-001\"\n    - Trường \"id\" là GUID không rỗng\n    - Có trường \"full_pipeline_task_ids\" (mảng, có thể rỗng)\n    - Trường \"status\" và \"is_active\" có giá trị — ghi lại để làm mốc cho UC-05\n    - Đây là case dựng dữ liệu nền cho UC-02; phần idempotency theo id mới do «««««««««««««««««««««««««MM_API_102»»»»»»»»»»»»»»»»»»»»»»»»» đảm nhiệm",
},

{
  group: "UC-02 Tạo phiên họp trực tuyến › [EP] Lớp tương đương — external_meeting_id",
  id: "MM_API_15",
  caseName: "Gửi lại cùng external_meeting_id không làm đổi id phiên đã trả về [api-friendly]",
  priority: "High",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)\n- Môi trường: **staging**, được mutate (`../decisions.md` D-09). Vẫn phải dọn dữ liệu ngay sau case (`D-01`)\n- Đã chạy MM_API_14, ghi nhận \"id\" của phiên đã tạo\n- TC này phụ thuộc TC tiền đề nêu trên. Nếu TC tiền đề FAIL hoặc BLOCKED thì TC này ghi BLOCKED, KHÔNG ghi Failed — tránh 1 nguyên nhân bị đếm thành nhiều lỗi (E-05)",
  steps: "1. Gửi lại POST {{baseUrl}}/api/v2/sessions với thân JSON y hệt MM_API_14\n2. Gửi GET {{baseUrl}}/api/v2/sessions?external_meeting_id=HKG-2026-08-20-001",
  expectedResult: "1. Phản hồi trả về \"id\" TRÙNG với id đã ghi ở MM_API_14 (đúng nghĩa idempotent)\n    - Content-Type chứa \"application/json\"\n    - Phần đếm số phiên do ««««««««««««««««««««««««MM_API_102»»»»»»»»»»»»»»»»»»»»»»»» đảm nhiệm — TC này chỉ kiểm id không đổi",
},

{
  group: "UC-02 Tạo phiên họp trực tuyến › [EP] Lớp tương đương — external_meeting_id",
  id: "MM_API_16",
  caseName: "Tạo phiên với external_meeting_id là chuỗi rỗng \"\" [api-friendly]",
  priority: "Medium",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)\n- Môi trường: **staging**, được mutate (`../decisions.md` D-09). Vẫn phải dọn dữ liệu ngay sau case (`D-01`)",
  steps: "1. Gửi POST {{baseUrl}}/api/v2/sessions với \"external_meeting_id\":\"\"\n2. Gửi lại đúng request đó lần thứ hai",
  expectedResult: "1. Ghi lại mã và \"id\"\n2. Đối chiếu hai \"id\":\n    - Chuỗi rỗng phải được xử lý CÙNG cách với trường hợp bỏ trống (MM_API_14) — nếu khác nhau thì đó là điểm hai hệ dễ lệch, ghi nhận\n    - Thân phản hồi phải là JSON",
},

{
  group: "UC-02 Tạo phiên họp trực tuyến › [EP] Lớp tương đương — external_meeting_id",
  id: "MM_API_17",
  caseName: "Tạo phiên với external_meeting_id chứa dấu tiếng Việt và ký tự đặc biệt (HỌP/2026#01) [api-friendly]",
  priority: "Low",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)\n- Môi trường: **staging**, được mutate (`../decisions.md` D-09). Vẫn phải dọn dữ liệu ngay sau case (`D-01`)",
  steps: "1. Gửi POST {{baseUrl}}/api/v2/sessions với \"external_meeting_id\":\"HỌP/2026#01\"\n2. Gửi GET {{baseUrl}}/api/v2/sessions?external_meeting_id=H%E1%BB%8CP%2F2026%2301",
  expectedResult: "1. Mã 200, trường \"external_meeting_id\" trả về đúng \"HỌP/2026#01\", không bị mất dấu, không bị cắt tại ký tự \"/\" hoặc \"#\"\n2. Tìm được đúng phiên vừa tạo — chứng tỏ bộ lọc xử lý được ký tự đã mã hoá URL",
},

{
  group: "UC-02 Tạo phiên họp trực tuyến › [EP] Lớp tương đương — participants",
  id: "MM_API_18",
  caseName: "Tạo phiên với 2 người dự đủ name, title, role [api-friendly]",
  priority: "High",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)\n- Môi trường: **staging**, được mutate (`../decisions.md` D-09). Vẫn phải dọn dữ liệu ngay sau case (`D-01`)",
  steps: "1. Gửi POST {{baseUrl}}/api/v2/sessions với \"participants\":[{\"name\":\"Người dự A\",\"title\":\"Chủ trì\",\"role\":\"chairman\"},{\"name\":\"Người dự B\",\"title\":\"Thư ký\",\"role\":\"secretary\"}]",
  expectedResult: "1. Phản hồi:\n    - Mã 200\n    - \"participants\" trả về đủ 2 phần tử, giữ nguyên name/title/role đã gửi\n    - Dấu tiếng Việt trong \"Người dự A\" không bị lỗi ký tự",
},

{
  group: "UC-02 Tạo phiên họp trực tuyến › [EP] Lớp tương đương — participants",
  id: "MM_API_19",
  caseName: "Tạo phiên với participants là mảng rỗng [] [api-friendly]",
  priority: "Medium",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)\n- Môi trường: **staging**, được mutate (`../decisions.md` D-09). Vẫn phải dọn dữ liệu ngay sau case (`D-01`)",
  steps: "1. Gửi POST {{baseUrl}}/api/v2/sessions với \"participants\":[]",
  expectedResult: "1. Ghi lại mã và thân phản hồi:\n    - Nếu 200: phiên tạo được không có người dự — ghi nhận, vì việc gán tên người nói về sau dựa vào danh sách này\n    - Nếu 4xx: thân phải là JSON, ghi lại mã\n    - Spec không đánh dấu trường này bắt buộc → không chấm đạt/không đạt, chỉ ghi nhận (Q-MYM-33)\n★ Sàn bắt buộc (chấm đạt/không đạt được, không phụ thuộc câu hỏi đang treo):\n    - Mã trạng thái KHÔNG thuộc 5xx\n    - Content-Type chứa \"application/json\", KHÔNG phải \"text/html\" (../../docs/API-MAP.md §8)\n    - Thân không chứa stack trace, tên lớp .NET, hay đường dẫn tệp trên máy chủ\n    - Vi phạm bất kỳ mục nào ở trên → Failed, bất kể phần ghi nhận hành vi phía trên ra kết quả gì",
},

{
  group: "UC-02 Tạo phiên họp trực tuyến › [EP] Lớp tương đương — participants",
  id: "MM_API_20",
  caseName: "Tạo phiên với một người dự thiếu trường name [api-friendly]",
  priority: "Medium",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)\n- Môi trường: **staging**, được mutate (`../decisions.md` D-09). Vẫn phải dọn dữ liệu ngay sau case (`D-01`)",
  steps: "1. Gửi POST {{baseUrl}}/api/v2/sessions với \"participants\":[{\"title\":\"Chủ trì\",\"role\":\"chairman\"}]",
  expectedResult: "1. Phản hồi là JSON. Ghi lại mã:\n    - Nếu 200: kiểm tra phần tử participants trả về có \"name\" là null hay chuỗi rỗng — ghi lại giá trị thật\n    - Nếu 4xx: ghi lại mã và thông báo\n    - Không chấm đạt/không đạt vì spec không đánh dấu bắt buộc (Q-MYM-33)\n★ Sàn bắt buộc (chấm đạt/không đạt được, không phụ thuộc câu hỏi đang treo):\n    - Mã trạng thái KHÔNG thuộc 5xx\n    - Content-Type chứa \"application/json\", KHÔNG phải \"text/html\" (../../docs/API-MAP.md §8)\n    - Thân không chứa stack trace, tên lớp .NET, hay đường dẫn tệp trên máy chủ\n    - Vi phạm bất kỳ mục nào ở trên → Failed, bất kể phần ghi nhận hành vi phía trên ra kết quả gì",
},

{
  group: "UC-02 Tạo phiên họp trực tuyến › [EP] Lớp tương đương — participants",
  id: "MM_API_21",
  caseName: "Tạo phiên với role không có trong danh mục (\"abcxyz\") [api-friendly]",
  priority: "Low",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)\n- Môi trường: **staging**, được mutate (`../decisions.md` D-09). Vẫn phải dọn dữ liệu ngay sau case (`D-01`)",
  steps: "1. Gửi POST {{baseUrl}}/api/v2/sessions với \"participants\":[{\"name\":\"Người dự A\",\"title\":\"Chủ trì\",\"role\":\"abcxyz\"}]",
  expectedResult: "1. Ghi lại mã và giá trị \"role\" trả về:\n    - Spec không có danh sách role hợp lệ (enum rỗng) nên KHÔNG kết luận đúng/sai\n    - Nếu hệ chấp nhận nguyên \"abcxyz\" → ghi nhận là không kiểm tra role, đưa vào Q-MYM-33\n    - Nếu từ chối → ghi lại danh sách role hợp lệ nếu thông báo có nêu\n★ Sàn bắt buộc (chấm đạt/không đạt được, không phụ thuộc câu hỏi đang treo):\n    - Mã trạng thái KHÔNG thuộc 5xx\n    - Content-Type chứa \"application/json\", KHÔNG phải \"text/html\" (../../docs/API-MAP.md §8)\n    - Thân không chứa stack trace, tên lớp .NET, hay đường dẫn tệp trên máy chủ\n    - Vi phạm bất kỳ mục nào ở trên → Failed, bất kể phần ghi nhận hành vi phía trên ra kết quả gì",
},

{
  group: "UC-02 Tạo phiên họp trực tuyến › [EP] Lớp tương đương — content_list",
  id: "MM_API_22",
  caseName: "Tạo phiên với content_list gồm 2 nội dung họp [api-friendly]",
  priority: "Medium",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)\n- Môi trường: **staging**, được mutate (`../decisions.md` D-09). Vẫn phải dọn dữ liệu ngay sau case (`D-01`)",
  steps: "1. Gửi POST {{baseUrl}}/api/v2/sessions với \"content_list\":[\"Báo cáo tiến độ quý III\",\"Kế hoạch quý IV\"]",
  expectedResult: "1. Mã 200, \"content_list\" trả về đúng 2 phần tử, đúng thứ tự, giữ nguyên dấu tiếng Việt",
},

{
  group: "UC-02 Tạo phiên họp trực tuyến › [EP] Lớp tương đương — content_list",
  id: "MM_API_23",
  caseName: "Tạo phiên với content_list là mảng rỗng [] [api-friendly]",
  priority: "Low",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)\n- Môi trường: **staging**, được mutate (`../decisions.md` D-09). Vẫn phải dọn dữ liệu ngay sau case (`D-01`)",
  steps: "1. Gửi POST {{baseUrl}}/api/v2/sessions với \"content_list\":[]",
  expectedResult: "1. Ghi lại mã và thân phản hồi JSON. Không chấm đạt/không đạt — spec không đánh dấu bắt buộc\n★ Sàn bắt buộc (chấm đạt/không đạt được, không phụ thuộc câu hỏi đang treo):\n    - Mã trạng thái KHÔNG thuộc 5xx\n    - Content-Type chứa \"application/json\", KHÔNG phải \"text/html\" (../../docs/API-MAP.md §8)\n    - Thân không chứa stack trace, tên lớp .NET, hay đường dẫn tệp trên máy chủ\n    - Vi phạm bất kỳ mục nào ở trên → Failed, bất kể phần ghi nhận hành vi phía trên ra kết quả gì",
},

{
  group: "UC-02 Tạo phiên họp trực tuyến › [EP] Lớp tương đương — thời gian dự kiến",
  id: "MM_API_24",
  caseName: "Tạo phiên với thời gian bắt đầu trước thời gian kết thúc (08:00 → 10:00) [api-friendly]",
  priority: "High",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)\n- Môi trường: **staging**, được mutate (`../decisions.md` D-09). Vẫn phải dọn dữ liệu ngay sau case (`D-01`)",
  steps: "1. Gửi POST {{baseUrl}}/api/v2/sessions với \"expected_start_time\":\"2026-08-21T08:00:00Z\" và \"expected_end_time\":\"2026-08-21T10:00:00Z\"",
  expectedResult: "1. Mã 200, hai trường thời gian trả về đúng giá trị đã gửi\n    - Ghi lại múi giờ trong phản hồi (Z hay +07:00) để đối chiếu với ««««««««««««««««««««««««««MM_API_102»»»»»»»»»»»»»»»»»»»»»»»»»»",
},

{
  group: "UC-02 Tạo phiên họp trực tuyến › [EP] Lớp tương đương — thời gian dự kiến",
  id: "MM_API_25",
  caseName: "Tạo phiên với thời gian bắt đầu SAU thời gian kết thúc (10:00 → 08:00) [api-friendly]",
  priority: "Medium",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)\n- Môi trường: **staging**, được mutate (`../decisions.md` D-09). Vẫn phải dọn dữ liệu ngay sau case (`D-01`)",
  steps: "1. Gửi POST {{baseUrl}}/api/v2/sessions với \"expected_start_time\":\"2026-08-21T10:00:00Z\" và \"expected_end_time\":\"2026-08-21T08:00:00Z\"",
  expectedResult: "1. Phản hồi là JSON. Ghi lại mã:\n    - Nếu 4xx: đúng như mong đợi, ghi lại mã và thông báo\n    - Nếu 200: hệ chấp nhận phiên có thời gian ngược — ghi nhận, đưa vào Q-MYM-33 vì spec không nêu ràng buộc này\n★ Sàn bắt buộc (chấm đạt/không đạt được, không phụ thuộc câu hỏi đang treo):\n    - Mã trạng thái KHÔNG thuộc 5xx\n    - Content-Type chứa \"application/json\", KHÔNG phải \"text/html\" (../../docs/API-MAP.md §8)\n    - Thân không chứa stack trace, tên lớp .NET, hay đường dẫn tệp trên máy chủ\n    - Vi phạm bất kỳ mục nào ở trên → Failed, bất kể phần ghi nhận hành vi phía trên ra kết quả gì",
},

{
  group: "UC-02 Tạo phiên họp trực tuyến › [EP] Lớp tương đương — thời gian dự kiến",
  id: "MM_API_26",
  caseName: "Tạo phiên với thời gian sai định dạng (\"21/08/2026 08:00\") [api-friendly]",
  priority: "Medium",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)\n- Môi trường: **staging**, được mutate (`../decisions.md` D-09). Vẫn phải dọn dữ liệu ngay sau case (`D-01`)",
  steps: "1. Gửi POST {{baseUrl}}/api/v2/sessions với \"expected_start_time\":\"21/08/2026 08:00\"",
  expectedResult: "1. Phản hồi:\n    - Mã 4xx (spec khai kiểu date-time)\n    - Thân là JSON, không phải HTML\n    - Ghi lại mã thực tế",
},

{
  group: "UC-02 Tạo phiên họp trực tuyến › [EP] Lớp tương đương — thời gian dự kiến",
  id: "MM_API_27",
  caseName: "Tạo phiên với thời gian kèm múi giờ +07:00 và đối chiếu giá trị trả về [api-friendly]",
  priority: "Medium",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)\n- Môi trường: **staging**, được mutate (`../decisions.md` D-09). Vẫn phải dọn dữ liệu ngay sau case (`D-01`)",
  steps: "1. Gửi POST {{baseUrl}}/api/v2/sessions với \"expected_start_time\":\"2026-08-21T08:00:00+07:00\"\n2. Gửi GET {{baseUrl}}/api/v2/sessions/{id vừa tạo}",
  expectedResult: "2. Thời gian đọc lại quy đổi đúng, không lệch 7 tiếng so với giá trị đã gửi\n    - Ghi lại định dạng hệ thống dùng để lưu (UTC hay giờ địa phương)",
},

{
  group: "UC-02 Tạo phiên họp trực tuyến › [DT] Bảng quyết định — idempotency theo external_meeting_id",
  id: "MM_API_28",
  caseName: "R1 · id mới và chưa tồn tại: tạo phiên mới [api-friendly]",
  priority: "High",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)\n- Môi trường: **staging**, được mutate (`../decisions.md` D-09). Vẫn phải dọn dữ liệu ngay sau case (`D-01`)\n- external_meeting_id \"HKG-DT-R1\" chưa tồn tại trong tenant",
  steps: "1. Gửi GET {{baseUrl}}/api/v2/sessions?external_meeting_id=HKG-DT-R1, ghi nhận số phiên hiện có\n2. Gửi POST {{baseUrl}}/api/v2/sessions với \"external_meeting_id\":\"HKG-DT-R1\"\n3. Gửi lại GET như bước 1",
  expectedResult: "1. Danh sách rỗng (total = 0)\n3. Danh sách có đúng 1 phiên, \"id\" trùng với id trả về ở bước 2",
},

{
  group: "UC-02 Tạo phiên họp trực tuyến › [DT] Bảng quyết định — idempotency theo external_meeting_id",
  id: "MM_API_29",
  caseName: "R2 · id đã tồn tại và nội dung giống hệt: trả về phiên cũ [api-friendly]",
  priority: "High",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)\n- Môi trường: **staging**, được mutate (`../decisions.md` D-09). Vẫn phải dọn dữ liệu ngay sau case (`D-01`)\n- Đã chạy «««««««««««««««««««««««««MM_API_102»»»»»»»»»»»»»»»»»»»»»»»»», phiên \"HKG-DT-R1\" đang tồn tại\n- TC này phụ thuộc TC tiền đề nêu trên. Nếu TC tiền đề FAIL hoặc BLOCKED thì TC này ghi BLOCKED, KHÔNG ghi Failed — tránh 1 nguyên nhân bị đếm thành nhiều lỗi (E-05)",
  steps: "1. Gửi lại POST {{baseUrl}}/api/v2/sessions với payload y hệt «««««««««««««««««««««««««MM_API_102»»»»»»»»»»»»»»»»»»»»»»»»»\n2. Gửi GET {{baseUrl}}/api/v2/sessions?external_meeting_id=HKG-DT-R1",
  expectedResult: "1. Trả về \"id\" trùng phiên cũ\n2. Vẫn chỉ có đúng 1 phiên — không sinh bản sao",
},

{
  group: "UC-02 Tạo phiên họp trực tuyến › [DT] Bảng quyết định — idempotency theo external_meeting_id",
  id: "MM_API_30",
  caseName: "R3 · id đã tồn tại nhưng nội dung khác (đổi participants): ghi nhận bản nào thắng [api-friendly]",
  priority: "High",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)\n- Môi trường: **staging**, được mutate (`../decisions.md` D-09). Vẫn phải dọn dữ liệu ngay sau case (`D-01`)\n- Đã chạy «««««««««««««««««««««««««MM_API_102»»»»»»»»»»»»»»»»»»»»»»»»»\n- ⚠ Spec KHÔNG nói kết quả của tổ hợp này (Q-MYM-32) — case này để ĐO, không để chấm\n- TC này phụ thuộc TC tiền đề nêu trên. Nếu TC tiền đề FAIL hoặc BLOCKED thì TC này ghi BLOCKED, KHÔNG ghi Failed — tránh 1 nguyên nhân bị đếm thành nhiều lỗi (E-05)",
  steps: "1. Gửi POST {{baseUrl}}/api/v2/sessions với \"external_meeting_id\":\"HKG-DT-R1\" nhưng \"participants\" đổi thành [{\"name\":\"Người dự C\",\"title\":\"Thành viên\",\"role\":\"member\"}]\n2. Gửi GET {{baseUrl}}/api/v2/sessions/{id trả về ở bước 1}",
  expectedResult: "2. Ghi lại vào cột kết quả một trong ba hành vi quan sát được:\n    - participants là bản MỚI → hệ ghi đè nội dung cũ\n    - participants là bản CŨ → hệ bỏ qua payload mới\n    - trả về 4xx → hệ từ chối sửa qua đường tạo\n   Kết quả nào cũng phải gửi lại dev để chốt Q-MYM-32, vì hệ khách gọi lại nhiều lần là chuyện bình thường",
},

{
  group: "UC-02 Tạo phiên họp trực tuyến › [DT] Bảng quyết định — idempotency theo external_meeting_id",
  id: "MM_API_31",
  caseName: "R4 · không gửi external_meeting_id: ghi nhận hệ idempotent theo gì [api-friendly]",
  priority: "Medium",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)\n- Môi trường: **staging**, được mutate (`../decisions.md` D-09). Vẫn phải dọn dữ liệu ngay sau case (`D-01`)\n- ⚠ Spec KHÔNG nói (Q-MYM-32) — case này để ĐO",
  steps: "1. Gửi POST {{baseUrl}}/api/v2/sessions với payload không có khoá external_meeting_id, \"name\":\"QA-AUTOTEST R4\"\n2. Gửi lại đúng payload đó\n3. Gửi GET {{baseUrl}}/api/v2/sessions?page=1&page_size=50 và đếm số phiên tên \"QA-AUTOTEST R4\"",
  expectedResult: "3. Ghi lại số phiên đếm được:\n    - 2 phiên → không có khoá thì mỗi lần gọi tạo một phiên mới\n    - 1 phiên → hệ idempotent theo trường khác, ghi lại trường nào\n   Đây là hành vi hệ khách sẽ gặp nếu họ quên truyền id — phải biết trước\n    - Đối chiếu thêm với «««««««««««««««««««««««««««««««««««««MM_API_102»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»» (chuỗi rỗng \"\"): bỏ trống khoá và chuỗi rỗng phải được xử lý CÙNG một cách; khác nhau là điểm hai hệ dễ lệch",
},

{
  group: "UC-02 Tạo phiên họp trực tuyến › [EG] Đoán lỗi",
  id: "MM_API_32",
  caseName: "Gửi 2 request tạo phiên cùng lúc với cùng external_meeting_id (đua) [api-friendly]",
  priority: "High",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)\n- Môi trường: **staging**, được mutate (`../decisions.md` D-09). Vẫn phải dọn dữ liệu ngay sau case (`D-01`)\n- external_meeting_id \"HKG-RACE-01\" chưa tồn tại\n- Dùng Postman Runner 2 luồng, hoặc 2 tab gửi đồng thời",
  steps: "1. Gửi đồng thời 2 request POST {{baseUrl}}/api/v2/sessions cùng \"external_meeting_id\":\"HKG-RACE-01\"\n2. Gửi GET {{baseUrl}}/api/v2/sessions?external_meeting_id=HKG-RACE-01",
  expectedResult: "2. Danh sách có ĐÚNG 1 phiên\n    - Nếu ra 2 phiên: idempotency chỉ đúng khi gọi tuần tự, hỏng khi gọi song song — đây là lỗi thật, ghi rõ số phiên đếm được\n    - Hệ khách hoàn toàn có thể gọi song song (nhiều người bấm bắt đầu họp cùng lúc)",
},

{
  group: "UC-02 Tạo phiên họp trực tuyến › [EG] Đoán lỗi",
  id: "MM_API_33",
  caseName: "Tạo phiên với thân JSON sai cú pháp (thiếu dấu ngoặc đóng) [api-friendly]",
  priority: "Medium",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)\n- Môi trường: **staging**, được mutate (`../decisions.md` D-09). Vẫn phải dọn dữ liệu ngay sau case (`D-01`)",
  steps: "1. Gửi POST {{baseUrl}}/api/v2/sessions với thân: {\"name\":\"QA-AUTOTEST\",\"external_meeting_id\":\"HKG-JSON-01\"",
  expectedResult: "1. Phản hồi:\n    - Mã 4xx (kỳ vọng 400, spec KHÔNG khai mã lỗi nào — Q-MYM-32). Ghi lại mã thực tế\n    - Content-Type chứa \"application/json\", KHÔNG phải \"text/html\"\n    - Thân KHÔNG chứa stack trace của .NET, không lộ đường dẫn tệp hay tên lớp nội bộ\n    - KHÔNG được 200: JSON sai cú pháp mà báo thành công là sai\n    - KHÔNG được 5xx",
},

{
  group: "UC-02 Tạo phiên họp trực tuyến › [EG] Đoán lỗi",
  id: "MM_API_34",
  caseName: "Tạo phiên với Content-Type: text/plain thay vì application/json [api-friendly]",
  priority: "Low",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)\n- Môi trường: **staging**, được mutate (`../decisions.md` D-09). Vẫn phải dọn dữ liệu ngay sau case (`D-01`)",
  steps: "1. Gửi POST {{baseUrl}}/api/v2/sessions, header Content-Type: text/plain, thân là JSON hợp lệ",
  expectedResult: "1. Phản hồi:\n    - Mã 4xx (kỳ vọng 415)\n    - Thân là JSON\n    - Ghi lại mã thực tế — spec khai nhận cả \"application/json\", \"text/json\" và \"application/*+json\"",
},

{
  group: "UC-03 Truy vấn phiên họp › [EP] Lớp tương đương — lọc theo external_meeting_id",
  id: "MM_API_35",
  caseName: "Lọc danh sách phiên theo external_meeting_id có tồn tại [api-friendly]",
  priority: "High",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)\n- Tenant có ít nhất 1 phiên mang external_meeting_id đã biết",
  steps: "1. Gửi GET {{baseUrl}}/api/v2/sessions?external_meeting_id=<id đã biết>",
  expectedResult: "1. Phản hồi:\n    - Mã 200, JSON có \"sessions\", \"total\", \"page\", \"page_size\"\n    - Mọi phần tử trong \"sessions\" đều có external_meeting_id đúng bằng giá trị đã lọc",
},

{
  group: "UC-03 Truy vấn phiên họp › [EP] Lớp tương đương — lọc theo external_meeting_id",
  id: "MM_API_36",
  caseName: "Lọc theo external_meeting_id không tồn tại trả danh sách rỗng, không lỗi [api-friendly]",
  priority: "Medium",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)",
  steps: "1. Gửi GET {{baseUrl}}/api/v2/sessions?external_meeting_id=KHONG-TON-TAI-XYZ",
  expectedResult: "1. Phản hồi:\n    - Mã 200 (không phải 404 — danh sách rỗng là kết quả hợp lệ)\n    - \"sessions\" là mảng rỗng, \"total\" bằng 0",
},

{
  group: "UC-03 Truy vấn phiên họp › [EP] Lớp tương đương — lọc theo external_meeting_id",
  id: "MM_API_37",
  caseName: "Không truyền external_meeting_id trả về toàn bộ phiên của tenant [api-friendly]",
  priority: "Medium",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)",
  steps: "1. Gửi GET {{baseUrl}}/api/v2/sessions?page=1&page_size=20",
  expectedResult: "1. Mã 200, \"total\" bằng tổng số phiên của tenant hiện tại\n    - Không chứa phiên của tenant khác",
},

{
  group: "UC-03 Truy vấn phiên họp › [EP] Lớp tương đương — lọc theo external_meeting_id",
  id: "MM_API_38",
  caseName: "Danh sách phiên không truyền page/page_size dùng đúng mặc định 1 và 20 [api-friendly]",
  priority: "Medium",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)\n- Spec khai mặc định page=1, page_size=20 (swagger dòng 786, 796)",
  steps: "1. Gửi GET {{baseUrl}}/api/v2/sessions (không truyền tham số nào)",
  expectedResult: "1. Phản hồi:\n    - Mã 200, JSON có \"sessions\", \"total\", \"page\", \"page_size\"\n    - \"page\" bằng 1 và \"page_size\" bằng 20 — đúng mặc định spec khai\n    - \"sessions\" có tối đa 20 phần tử\n    - Lệch so với spec: hệ khách không truyền tham số sẽ nhận số bản ghi khác dự kiến — ghi rõ giá trị thực tế",
},

{
  group: "UC-03 Truy vấn phiên họp › [EP] Lớp tương đương — sessionId",
  id: "MM_API_39",
  caseName: "Lấy chi tiết phiên bằng sessionId có tồn tại [api-friendly]",
  priority: "High",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)\n- Có sessionId của một phiên trong tenant",
  steps: "1. Gửi GET {{baseUrl}}/api/v2/sessions/{sessionId}",
  expectedResult: "1. Phản hồi:\n    - Mã 200, JSON\n    - Có đủ các trường: id, name, external_meeting_id, participants, content_list, status, is_active, is_recording, host_client_id, full_pipeline_task_ids, audio_download_url\n    - \"id\" trùng với sessionId đã truyền",
},

{
  group: "UC-03 Truy vấn phiên họp › [EP] Lớp tương đương — sessionId",
  id: "MM_API_40",
  caseName: "Phiên và task trỏ về nhau: full_pipeline_task_ids ↔ source_session_id [api-friendly]",
  priority: "High",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)\n- Môi trường: **staging**, được mutate (`../decisions.md` D-09). Vẫn phải dọn dữ liệu ngay sau case (`D-01`)\n- Cần một phiên đã kết thúc và đã sinh task bóc băng (Q-MYM-14: chưa rõ phiên kết thúc thì bóc băng từ nguồn nào)",
  steps: "1. Gửi GET {{baseUrl}}/api/v2/sessions/{sessionId}, ghi lại mảng full_pipeline_task_ids\n2. Với từng taskId trong mảng đó, gửi GET {{baseUrl}}/api/v2/processing/status/{taskId}\n3. Đọc trường source_session_id của từng task",
  expectedResult: "1. full_pipeline_task_ids là mảng khác rỗng với phiên đã kết thúc\n2. Mọi taskId trong mảng đều đọc được (không 404) — phiên không được trỏ tới task đã biến mất\n3. source_session_id của MỌI task bằng đúng sessionId ở bước 1\n    - Lệch nhau hoặc null: hai chiều của mối nối không nhất quán; hệ khách đi từ phiên sang task được nhưng đi ngược lại thì mất dấu — ghi rõ chiều nào hỏng\n    - Mảng rỗng dù phiên đã kết thúc: phiên không sinh task, đây là câu trả lời trực tiếp cho Q-MYM-14, báo ngay",
},

{
  group: "UC-03 Truy vấn phiên họp › [EP] Lớp tương đương — sessionId",
  id: "MM_API_41",
  caseName: "Lấy chi tiết phiên với GUID hợp lệ nhưng không tồn tại (000…000) [api-friendly]",
  priority: "Medium",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)",
  steps: "1. Gửi GET {{baseUrl}}/api/v2/sessions/00000000-0000-0000-0000-000000000000",
  expectedResult: "1. Phản hồi:\n    - Mã 404\n    - Thân là JSON, không phải HTML (đối chiếu với ứng viên bug #8)\n    ★ Về mã 404 ở trên: đây là kỳ vọng CÓ NGUỒN, không phải từ spec — suy từ mốc đo 2026-08-19 trên /processing/status/000…000 (../../docs/API-MAP.md §8). Spec khai 200 cho 40/40 operation.\n    - Content-Type phải chứa \"application/json\", KHÔNG phải \"text/html\" — nếu 200 + HTML thì đang chạm ứng viên bug #8, không phải lỗi của endpoint này\n    - Ghi lại mã thực tế; nếu KHÁC 404 thì ghi vào Q-MYM-32 để chốt bảng mã lỗi với dev",
},

{
  group: "UC-03 Truy vấn phiên họp › [EP] Lớp tương đương — sessionId",
  id: "MM_API_42",
  caseName: "Lấy chi tiết phiên với sessionId sai định dạng GUID (\"abc\") [api-friendly]",
  priority: "Medium",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)",
  steps: "1. Gửi GET {{baseUrl}}/api/v2/sessions/abc",
  expectedResult: "1. Phản hồi:\n    - Mã 4xx (400 hoặc 404)\n    - Thân là JSON\n    - Ghi lại mã thực tế và đối chiếu với «««««««««««««««MM_API_107»»»»»»»»»»»»»»»: hệ có phân biệt \"sai định dạng\" với \"không tồn tại\" không",
},

{
  group: "UC-03 Truy vấn phiên họp › [EG] Đoán lỗi",
  id: "MM_API_43",
  caseName: "Đọc chi tiết phiên bằng sessionId thuộc tenant khác [api-friendly]",
  priority: "High",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)\n- ⚠ CHẶN: cần sessionId của tenant khác (Q-MYM-06) — ghi BLOCKED nếu chưa có\n- ⚠ CHẶN CÓ ĐIỀU KIỆN: cần sessionId thuộc tenant KHÁC (Q-MYM-06). Trước khi ghi BLOCKED phải làm bước 0 — đã có user_DEV (dev cấp 2026-08-20, ../../docs/API-MAP.md §9.1) nhưng chưa ai đo nó thuộc tenant nào",
  steps: "0. Lấy token bằng user_DEV, gửi GET {{authUrl}}/api/permissions/user-permissions và GET {{baseUrl}}/api/v2/processing/tasks; so danh sách task với danh sách của user_QC\n1. Gửi GET {{baseUrl}}/api/v2/sessions/{sessionId của tenant khác} kèm token user_QC",
  expectedResult: "0. Phân nhánh:\n    - Hai danh sách task KHÁC nhau hoàn toàn → user_DEV ở tenant khác, case CHẠY ĐƯỢC, gỡ cờ BLOCKED và đóng một nửa Q-MYM-06\n    - Hai danh sách GIỐNG nhau → cùng tenant, case vẫn BLOCKED, nhưng ghi rõ đã kiểm chứ không phải phỏng đoán\n1. Mã 403 hoặc 404 — KHÔNG được trả 200 kèm dữ liệu\n    - Đây là case rò rỉ chéo tenant; trả 200 là lỗi nghiêm trọng, ghi rõ dữ liệu đọc được",
},

{
  group: "UC-03 Truy vấn phiên họp › [EG] Đoán lỗi",
  id: "MM_API_44",
  caseName: "Lọc phiên với external_meeting_id chứa ký tự SQL (' OR 1=1--) [api-friendly]",
  priority: "Low",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)",
  steps: "1. Gửi GET {{baseUrl}}/api/v2/sessions?external_meeting_id=%27%20OR%201%3D1--",
  expectedResult: "1. Phản hồi:\n    - Mã 200 với danh sách RỖNG, hoặc 4xx\n    - KHÔNG trả về toàn bộ phiên của tenant (dấu hiệu chuỗi được ghép thẳng vào truy vấn)\n    - Thân không chứa thông báo lỗi cơ sở dữ liệu",
},
];
