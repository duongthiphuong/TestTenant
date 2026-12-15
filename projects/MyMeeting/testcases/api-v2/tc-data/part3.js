// MyMeeting API /api/v2 — UC-05..UC-07 — Trạng thái tác vụ · Kết quả bóc băng · Danh sách tác vụ
// MM_API_74..MM_API_118
// Sinh lại sau khi áp 33 mục review của Jordan (2026-08-20).
// Sửa nội dung thì sửa ở đây rồi chạy: node xuat-testcase-excel.js

module.exports = [

{
  group: "UC-05 Trạng thái tác vụ › [EP] Lớp tương đương — taskId",
  id: "MM_API_74",
  caseName: "Lấy trạng thái của taskId có tồn tại, trả đủ 5 bước pipeline [api-friendly]",
  priority: "High",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)\n- Tenant có sẵn ít nhất 1 task ở trạng thái completed (2026-08-19 ghi nhận 30 task)",
  steps: "1. Gửi GET {{baseUrl}}/api/v2/processing/tasks?SkipCount=0&MaxResultCount=1, ghi lại task_id\n2. Gửi GET {{baseUrl}}/api/v2/processing/status/{task_id}",
  expectedResult: "2. Phản hồi:\n    - Mã 200, Content-Type JSON\n    - Có đủ các trường: task_id, file_id, status, progress, current_step, created_at, started_at, completed_at, error_message, meeting_title, source_session_id, conversation_derivatives_pipeline\n    - step_progress có đúng 5 khoá: preprocessing, enhancement, transcription, diarization, speaker_identification\n    - Có post_summary_pipeline với các khoá state, phase, chunk_done, chunk_total",
},

{
  group: "UC-05 Trạng thái tác vụ › [EP] Lớp tương đương — taskId",
  id: "MM_API_75",
  caseName: "Mốc thời gian trả về đúng kiểu spec khai — epoch ở task, ISO ở phiên [api-friendly]",
  priority: "High",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)\n- Có sessionId của một phiên và taskId của một task completed\n- ../../docs/API-MAP.md §7.1 đo được 2026-08-19: task trả epoch giây, không phải ISO",
  steps: "1. Gửi GET {{baseUrl}}/api/v2/processing/status/{taskId}\n2. Gửi GET {{baseUrl}}/api/v2/processing/tasks?SkipCount=0&MaxResultCount=1\n3. Gửi GET {{baseUrl}}/api/v2/sessions/{sessionId}\n4. Gửi GET {{baseUrl}}/api/v2/templates, đọc created_at của mẫu đầu tiên",
  expectedResult: "1. created_at, started_at, completed_at là SỐ (JSON number), không phải chuỗi — spec khai number/double\n    - Quy đổi epoch giây ra ngày phải rơi vào khoảng hợp lý (2026), không phải 1970 hay 55xxx\n2. Cùng kết luận cho TaskListItemDto\n3. created_at, updated_at, expected_start_time là CHUỖI ISO 8601 parse được — spec khai string/date-time\n4. created_at của mẫu là chuỗi, nhưng spec KHÔNG khai format — ghi lại nguyên văn giá trị và định dạng thực tế\n    - Đây là dữ kiện đang thiếu trong hợp đồng: ghi vào Q-MYM-33\n    - Ba kiểu khai khác nhau cho cùng một tên trường là lỗ hổng hợp đồng thứ tư, bổ sung vào ../../docs/API-MAP.md §9.4",
},

{
  group: "UC-05 Trạng thái tác vụ › [EP] Lớp tương đương — taskId",
  id: "MM_API_76",
  caseName: "Lấy trạng thái với GUID hợp lệ nhưng không tồn tại (000…000) trả 404 [api-friendly]",
  priority: "High",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)\n- Mốc 2026-08-19: cả hai cổng đều trả 404 kèm JSON error envelope của ABP",
  steps: "1. Gửi GET {{baseUrl}}/api/v2/processing/status/00000000-0000-0000-0000-000000000000",
  expectedResult: "1. Phản hồi:\n    - Mã 404\n    - Content-Type JSON, thân có cấu trúc {\"error\":{\"code\",\"message\",\"details\",\"validationErrors\"}}\n    - Đây cũng là case đối chứng cho ứng viên bug #8: nếu trả 200 kèm HTML thì cấu hình cổng đã đổi",
},

{
  group: "UC-05 Trạng thái tác vụ › [EP] Lớp tương đương — taskId",
  id: "MM_API_77",
  caseName: "Lấy trạng thái với taskId sai định dạng GUID (\"khong-phai-guid\") [api-friendly]",
  priority: "Medium",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)",
  steps: "1. Gửi GET {{baseUrl}}/api/v2/processing/status/khong-phai-guid",
  expectedResult: "1. Phản hồi:\n    - Mã 4xx, thân là JSON\n    - Ghi lại mã và đối chiếu với ««MM_API_173»»: hệ có phân biệt \"sai định dạng\" (400) với \"không tồn tại\" (404) không",
},

{
  group: "UC-05 Trạng thái tác vụ › [EP] Lớp tương đương — taskId",
  id: "MM_API_78",
  caseName: "Lấy trạng thái task thuộc tenant khác [api-friendly]",
  priority: "High",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)\n- ⚠ CHẶN: cần task_id của tenant khác (Q-MYM-06) — ghi BLOCKED nếu chưa có\n- ⚠ CHẶN CÓ ĐIỀU KIỆN: cần task_id thuộc tenant KHÁC (Q-MYM-06). Trước khi ghi BLOCKED phải làm bước 0 — đã có user_DEV (dev cấp 2026-08-20, ../../docs/API-MAP.md §9.1) nhưng chưa ai đo nó thuộc tenant nào",
  steps: "0. Lấy token bằng user_DEV, gửi GET {{authUrl}}/api/permissions/user-permissions và GET {{baseUrl}}/api/v2/processing/tasks; so danh sách task với danh sách của user_QC\n1. Gửi GET {{baseUrl}}/api/v2/processing/status/{task_id của tenant khác}",
  expectedResult: "0. Phân nhánh:\n    - Hai danh sách task KHÁC nhau hoàn toàn → user_DEV ở tenant khác, case CHẠY ĐƯỢC, gỡ cờ BLOCKED và đóng một nửa Q-MYM-06\n    - Hai danh sách GIỐNG nhau → cùng tenant, case vẫn BLOCKED, nhưng ghi rõ đã kiểm chứ không phải phỏng đoán\n1. Mã 403 hoặc 404 — KHÔNG được trả 200 kèm dữ liệu\n    - Trả 200 là rò rỉ chéo tenant: lộ meeting_title, tức tên cuộc họp thật của khách khác",
},

{
  group: "UC-05 Trạng thái tác vụ › [ST] Chuyển trạng thái — vòng đời tác vụ",
  id: "MM_API_79",
  caseName: "Task mới tạo ở trạng thái pending, chưa có completed_at [api-friendly]",
  priority: "High",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)\n- Cần tạo task mới — được phép, môi trường staging (`../decisions.md` D-09)",
  steps: "1. Tải một tệp audio lên tạo task mới\n2. Gửi GET {{baseUrl}}/api/v2/processing/status/{taskId} ngay lập tức",
  expectedResult: "2. Phản hồi:\n    - status là \"pending\" hoặc \"running\"\n    - completed_at là null\n    - progress nhỏ hơn 100",
},

{
  group: "UC-05 Trạng thái tác vụ › [ST] Chuyển trạng thái — vòng đời tác vụ",
  id: "MM_API_80",
  caseName: "Task chuyển pending → running, started_at được điền [api-friendly]",
  priority: "High",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)\n- Môi trường: **staging**, được mutate (`../decisions.md` D-09). Vẫn phải dọn dữ liệu ngay sau case (`D-01`)\n- Đã chạy «««MM_API_101»»»\n- TC này phụ thuộc TC tiền đề nêu trên. Nếu TC tiền đề FAIL hoặc BLOCKED thì TC này ghi BLOCKED, KHÔNG ghi Failed — tránh 1 nguyên nhân bị đếm thành nhiều lỗi (E-05)",
  steps: "1. Gửi GET status mỗi 15 giây tới khi status đổi thành \"running\"\n2. Ghi lại started_at và current_step",
  expectedResult: "2. Khi status là \"running\":\n    - started_at khác null và lớn hơn hoặc bằng created_at\n    - current_step là một trong 5 bước của step_progress\n    - Nếu quá 5 phút vẫn là \"pending\": ghi nhận thời gian chờ hàng đợi, đối chiếu Q-MYM-22",
},

{
  group: "UC-05 Trạng thái tác vụ › [ST] Chuyển trạng thái — vòng đời tác vụ",
  id: "MM_API_81",
  caseName: "Task chuyển running → completed, progress đạt 100 [api-friendly]",
  priority: "High",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)\n- Môi trường: **staging**, được mutate (`../decisions.md` D-09). Vẫn phải dọn dữ liệu ngay sau case (`D-01`)\n- Đã chạy «««MM_API_102»»»\n- TC này phụ thuộc TC tiền đề nêu trên. Nếu TC tiền đề FAIL hoặc BLOCKED thì TC này ghi BLOCKED, KHÔNG ghi Failed — tránh 1 nguyên nhân bị đếm thành nhiều lỗi (E-05)",
  steps: "1. Tiếp tục theo dõi status tới khi thành \"completed\"\n2. Ghi lại completed_at và tổng thời gian (completed_at − started_at)",
  expectedResult: "2. Khi status là \"completed\":\n    - progress bằng 100, current_step là \"completed\"\n    - completed_at khác null và lớn hơn started_at\n    - error_message là null\n    - Ghi lại tỉ lệ (thời gian xử lý ÷ thời lượng audio) để so mốc prod 0,298 (README §12). ⚠ Lệch mạnh KHÔNG kết luận là lỗi trước khi giải thích được nguyên nhân (E-04, Q-MYM-10)",
},

{
  group: "UC-05 Trạng thái tác vụ › [ST] Chuyển trạng thái — vòng đời tác vụ",
  id: "MM_API_82",
  caseName: "Task chuyển sang failed có error_message nêu được lý do [api-friendly]",
  priority: "High",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)\n- Môi trường: **staging**, được mutate (`../decisions.md` D-09). Vẫn phải dọn dữ liệu ngay sau case (`D-01`)\n- Gây lỗi bằng tệp .m4a («««««««««««««MM_API_107»»»»»»»»»»»»») hoặc tệp hỏng",
  steps: "1. Tạo task bằng tệp gây lỗi\n2. Theo dõi status tới khi thành \"failed\"",
  expectedResult: "2. Khi status là \"failed\":\n    - error_message KHÁC null và nêu được nguyên nhân\n    - ⚠ Prod 2026-07-10 có 1 task failed với error_message RỖNG (ứng viên bug #3) — nếu gặp lại, đây là dựng lại được lỗi đó\n    - completed_at hoặc trường thời điểm kết thúc được điền",
},

{
  group: "UC-05 Trạng thái tác vụ › [ST] Chuyển trạng thái — vòng đời tác vụ",
  id: "MM_API_83",
  caseName: "Task chuyển running → cancelled, worker dừng thật và giải phóng tài nguyên [api-friendly]",
  priority: "High",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)\n- Môi trường: **staging**, được mutate (`../decisions.md` D-09). Vẫn phải dọn dữ liệu ngay sau case (`D-01`)\n- Cần một task đang ở trạng thái running (tệp đủ dài để kịp huỷ — dùng full.mp3)\n- ⚠ Huỷ nằm NGOÀI bề mặt đối tác (Q-MYM-34) — dùng đường nội bộ và ghi rõ trong báo cáo",
  steps: "1. Tải tệp lên, theo dõi tới khi status = \"running\", ghi lại current_step và thời điểm\n2. Gửi DELETE {{baseUrl}}/api/v2/processing/tasks/{taskId}/cancel\n3. Gửi GET {{baseUrl}}/api/v2/processing/status/{taskId} ngay sau đó\n4. Gửi lại GET status sau 120 giây",
  expectedResult: "3. status là \"cancelled\"; thân là JSON\n4. So với bước 3:\n    - status VẪN là \"cancelled\" — không tự quay lại running hay nhảy sang completed\n    - progress và step_progress KHÔNG tăng thêm → worker đã dừng thật, không chạy nốt rồi vứt kết quả (Q-MYM-12)\n    - Ghi lại giá trị completed_at: dữ liệu prod cho thấy task cancelled có AudioDurationSeconds rỗng\n    - progress vẫn tăng sau khi huỷ: huỷ chỉ đổi nhãn, GPU vẫn bị chiếm — ghi rõ, đây là câu trả lời cho Q-MYM-12",
},

{
  group: "UC-05 Trạng thái tác vụ › [ST] Chuyển trạng thái — vòng đời tác vụ",
  id: "MM_API_84",
  caseName: "Đọc trạng thái task đã bị xoá trả 404, không trả bản ghi cũ [api-friendly]",
  priority: "High",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)\n- Môi trường: **staging**, được mutate (`../decisions.md` D-09). Vẫn phải dọn dữ liệu ngay sau case (`D-01`)\n- Schema có cột IsDeleted → cần biết là xoá hẳn hay xoá mềm (Q-MYM-16)",
  steps: "1. Tạo task mới, ghi lại taskId\n2. Xoá task qua DELETE {{baseUrl}}/api/v2/processing/tasks/{taskId} (đường nội bộ, ngoài bề mặt đối tác)\n3. Gửi GET {{baseUrl}}/api/v2/processing/status/{taskId}",
  expectedResult: "3. Mã 404\n    - Nếu vẫn trả 200 kèm dữ liệu: xoá chỉ đánh dấu IsDeleted mà API vẫn đọc được → dọn dữ liệu không thật sự sạch, vi phạm D-02. Ghi rõ\n    - Content-Type chứa \"application/json\", KHÔNG phải \"text/html\" — assert mã trạng thái trần sẽ PASS ngay cả khi request rơi vào SPA (Q-MYM-30, ../../docs/API-MAP.md §8)",
},

{
  group: "UC-05 Trạng thái tác vụ › [ST] Chuyển trạng thái — vòng đời tác vụ",
  id: "MM_API_85",
  caseName: "Lấy kết quả khi task còn pending — không trả transcript rỗng như thể đã xong [api-friendly]",
  priority: "High",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)\n- Môi trường: **staging**, được mutate (`../decisions.md` D-09). Vẫn phải dọn dữ liệu ngay sau case (`D-01`)\n- Cần một task vừa tạo, chưa xử lý xong",
  steps: "1. Tạo task mới\n2. Gửi ngay GET {{baseUrl}}/api/v2/processing/result/{taskId}",
  expectedResult: "2. Phản hồi phải phân biệt được với trường hợp đã xong:\n    - Mã 4xx, HOẶC 200 kèm dấu hiệu rõ ràng là chưa có kết quả\n    - KHÔNG được trả 200 với transcription.text rỗng mà không có dấu hiệu nào — đó là kiểu phản hồi khiến hệ khách tưởng bóc băng xong mà không ra chữ nào\n    - Ghi lại nguyên văn phản hồi",
},

{
  group: "UC-05 Trạng thái tác vụ › [ST] Chuyển trạng thái — vòng đời tác vụ",
  id: "MM_API_86",
  caseName: "Lấy kết quả của task đã failed [api-friendly]",
  priority: "Medium",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)\n- Môi trường: **staging**, được mutate (`../decisions.md` D-09). Vẫn phải dọn dữ liệu ngay sau case (`D-01`)\n- Đã có task failed từ «MM_API_173»",
  steps: "1. Gửi GET {{baseUrl}}/api/v2/processing/result/{taskId của task failed}",
  expectedResult: "1. Ghi lại mã và thân:\n    - Kỳ vọng 4xx, hoặc 200 kèm dấu hiệu task thất bại\n    - KHÔNG được trả 200 kèm cấu trúc kết quả rỗng giống hệt task thành công",
},

{
  group: "UC-05 Trạng thái tác vụ › [ST] Chuyển trạng thái — vòng đời tác vụ",
  id: "MM_API_87",
  caseName: "Trạng thái trên API khớp với hai trường gốc DispatchStatus và RunStatus [api-friendly]",
  priority: "Medium",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)\n- Tenant có sẵn ít nhất 1 task ở trạng thái completed (2026-08-19 ghi nhận 30 task)\n- README §4.1: UiStatus là hàm suy ra từ DispatchStatus, RunStatus, hậu tố \"_queued\" và chuỗi trong CompletionTaskStatusJson\n- Nhánh ELSE trả \"unknown\" — dữ liệu prod 51 task chưa từng rơi vào (Q-MYM-13)",
  steps: "1. Gửi GET {{baseUrl}}/api/v2/processing/tasks?SkipCount=0&MaxResultCount=50\n2. Liệt kê toàn bộ giá trị \"status\" xuất hiện trong danh sách",
  expectedResult: "2. Tập giá trị thu được nằm trong: pending, running, completed, failed, cancelled\n    - Nếu xuất hiện \"unknown\": đã chạm nhánh chưa ai thử — ghi lại task_id và chuyển sang analyze-failure ngay\n    - Ghi lại danh sách giá trị thực tế để làm mốc",
},

{
  group: "UC-05 Trạng thái tác vụ › [EG] Đoán lỗi",
  id: "MM_API_88",
  caseName: "Gọi liên tiếp GET status 20 lần trong 10 giây [api-friendly]",
  priority: "Medium",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)\n- Tenant có sẵn ít nhất 1 task ở trạng thái completed (2026-08-19 ghi nhận 30 task)\n- Hệ khách sẽ phải poll vì bề mặt đối tác không có webhook (Q-MYM-34)",
  steps: "1. Gửi 20 request GET {{baseUrl}}/api/v2/processing/status/{taskId} trong 10 giây\n2. Ghi lại mã của từng request",
  expectedResult: "2. Ghi lại:\n    - Toàn bộ 200 → không có giới hạn tần suất ở mức này\n    - Có 429 → ghi lại ngưỡng và header Retry-After nếu có, đóng một phần Q-MYM-22\n    - Đây là con số hệ khách cần để chọn nhịp poll",
},

{
  group: "UC-05 Trạng thái tác vụ › [EG] Đoán lỗi",
  id: "MM_API_89",
  caseName: "Kết quả của task đã completed là bất biến giữa hai lần đọc cách nhau 5 phút [api-friendly]",
  priority: "Medium",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)\n- Cần một task đã ở trạng thái completed ít nhất 10 phút",
  steps: "1. Gửi GET {{baseUrl}}/api/v2/processing/status/{taskId}, ghi lại completed_at, progress, current_step\n2. Chờ 5 phút\n3. Gửi lại GET {{baseUrl}}/api/v2/processing/status/{taskId}",
  expectedResult: "3. So với bước 1:\n    - completed_at, progress, current_step GIỐNG HỆT — kết quả đã chốt thì phải bất biến\n    - Lệch nhau: task completed vẫn còn bị ghi đè, hệ khách đọc hai lần ra hai kết quả. Ghi rõ trường nào đổi\n    - status vẫn là \"completed\", không tự quay về running",
},

{
  group: "UC-06 Kết quả bóc băng › [EP] Lớp tương đương — include_word_timings",
  id: "MM_API_90",
  caseName: "Lấy kết quả với include_word_timings=true (mặc định) có mốc thời gian từng từ [api-friendly]",
  priority: "High",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)\n- Tenant có sẵn ít nhất 1 task ở trạng thái completed (2026-08-19 ghi nhận 30 task)",
  steps: "1. Gửi GET {{baseUrl}}/api/v2/processing/result/{taskId}?include_word_timings=true",
  expectedResult: "1. Phản hồi:\n    - Mã 200, JSON\n    - Có transcription (text, summary, language, segments), diarization (segments, speakers), speaker_identification, conversation, statistics\n    - Mỗi phần tử conversation có mảng \"words\" khác rỗng",
},

{
  group: "UC-06 Kết quả bóc băng › [EP] Lớp tương đương — include_word_timings",
  id: "MM_API_91",
  caseName: "Lấy kết quả với include_word_timings=false cho phản hồi nhẹ hơn [api-friendly]",
  priority: "Medium",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)\n- Tenant có sẵn ít nhất 1 task ở trạng thái completed (2026-08-19 ghi nhận 30 task)\n- Dùng ĐÚNG taskId đã dùng ở ««MM_API_105»»",
  steps: "1. Gửi GET {{baseUrl}}/api/v2/processing/result/{taskId}?include_word_timings=false\n2. So dung lượng phản hồi với ««MM_API_105»»",
  expectedResult: "1. Mã 200; các phần tử conversation không còn mảng \"words\" (hoặc mảng rỗng)\n2. Dung lượng phản hồi nhỏ hơn rõ rệt so với lượt true\n    - Một task 18 phút ở lượt true trả khoảng 46 KB text với 297 segment (mốc 2026-08-19)",
},

{
  group: "UC-06 Kết quả bóc băng › [EP] Lớp tương đương — trạng thái task khi lấy kết quả",
  id: "MM_API_92",
  caseName: "Lấy kết quả của task completed trả đủ transcript và danh sách người nói [api-friendly]",
  priority: "High",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)\n- Tenant có sẵn ít nhất 1 task ở trạng thái completed (2026-08-19 ghi nhận 30 task)",
  steps: "1. Gửi GET {{baseUrl}}/api/v2/processing/result/{taskId của task completed}",
  expectedResult: "1. Phản hồi:\n    - transcription.text khác rỗng\n    - diarization.speakers là mảng khác rỗng\n    - speaker_identification có các trường detected_speaker_id, identified_speaker_name, similarity_score, threshold_met\n    - ⚠ identified_speaker_name chứa TÊN NGƯỜI THẬT — dùng alias khi ghi vào file kết quả (D-04)",
},

{
  group: "UC-06 Kết quả bóc băng › [EP] Lớp tương đương — trạng thái task khi lấy kết quả",
  id: "MM_API_93",
  caseName: "Lấy kết quả với taskId không tồn tại trả 404 [api-friendly]",
  priority: "Medium",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)",
  steps: "1. Gửi GET {{baseUrl}}/api/v2/processing/result/00000000-0000-0000-0000-000000000000",
  expectedResult: "1. Mã 404, thân là JSON\n    ★ Về mã 404 ở trên: đây là kỳ vọng CÓ NGUỒN, không phải từ spec — suy từ mốc đo 2026-08-19 trên /processing/status/000…000 (../../docs/API-MAP.md §8). Spec khai 200 cho 40/40 operation.\n    - Content-Type phải chứa \"application/json\", KHÔNG phải \"text/html\" — nếu 200 + HTML thì đang chạm ứng viên bug #8, không phải lỗi của endpoint này\n    - Ghi lại mã thực tế; nếu KHÁC 404 thì ghi vào Q-MYM-32 để chốt bảng mã lỗi với dev",
},

{
  group: "UC-06 Kết quả bóc băng › [EP] Lớp tương đương — trạng thái task khi lấy kết quả",
  id: "MM_API_94",
  caseName: "Số người nói trong diarization khớp với số khoá trong statistics [api-friendly]",
  priority: "Medium",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)\n- Tenant có sẵn ít nhất 1 task ở trạng thái completed (2026-08-19 ghi nhận 30 task)",
  steps: "1. Gửi GET {{baseUrl}}/api/v2/processing/result/{taskId}\n2. Đếm số phần tử trong diarization.speakers\n3. Đếm số khoá trong statistics",
  expectedResult: "3. Hai số bằng nhau\n    - Lệch nhau nghĩa là có người nói không có thống kê, hoặc ngược lại — ghi rõ danh sách lệch",
},

{
  group: "UC-06 Kết quả bóc băng › [EP] Lớp tương đương — trường tóm tắt",
  id: "MM_API_95",
  caseName: "transcription.summary trả chuỗi rỗng dù task đã completed — tóm tắt nằm ở structured-brief [api-friendly]",
  priority: "High",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)\n- Tenant có sẵn ít nhất 1 task ở trạng thái completed (2026-08-19 ghi nhận 30 task)\n- Quan sát 2026-08-19: trường này rỗng dù task đã xong (../../docs/API-MAP.md §7.2)",
  steps: "1. Gửi GET {{baseUrl}}/api/v2/processing/result/{taskId}, ghi lại giá trị transcription.summary\n2. Gửi GET {{baseUrl}}/api/v2/summary/tasks/{taskId}/structured-brief",
  expectedResult: "1. Ghi lại giá trị thực tế của transcription.summary\n2. structured-brief trả về y_chinh, quyet_dinh, nguoi_phat_bieu khác rỗng\n    - Nếu bước 1 rỗng còn bước 2 có nội dung: xác nhận lại kết luận cũ — trường summary ở result KHÔNG phải chỗ chứa tóm tắt. Đây là bẫy khiến người kiểm dễ báo oan \"AI không tóm tắt\"\n    - Nếu bước 1 có nội dung: hành vi đã đổi, cập nhật ../../docs/API-MAP.md §7.2",
},

{
  group: "UC-06 Kết quả bóc băng › [EP] Lớp tương đương — phân trang hội thoại và từ",
  id: "MM_API_96",
  caseName: "Lấy hội thoại với tham số mặc định (skipCount=0, maxResultCount=100) [api-friendly]",
  priority: "Medium",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)\n- Tenant có sẵn ít nhất 1 task ở trạng thái completed (2026-08-19 ghi nhận 30 task)\n- Cần task có trên 100 segment (task 18 phút ở mốc cũ có 297 segment)",
  steps: "1. Gửi GET {{baseUrl}}/api/v2/processing/result/{taskId}/conversation",
  expectedResult: "1. Phản hồi:\n    - Mã 200, JSON có task_id, total_count, skip, take, items\n    - items có tối đa 100 phần tử\n    - total_count phản ánh tổng số segment, lớn hơn số phần tử items",
},

{
  group: "UC-06 Kết quả bóc băng › [EP] Lớp tương đương — phân trang hội thoại và từ",
  id: "MM_API_97",
  caseName: "Lấy hội thoại trang thứ hai (skipCount=100) không trùng trang đầu [api-friendly]",
  priority: "Medium",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)\n- Tenant có sẵn ít nhất 1 task ở trạng thái completed (2026-08-19 ghi nhận 30 task)\n- Đã chạy «MM_API_104»\n- TC này phụ thuộc TC tiền đề nêu trên. Nếu TC tiền đề FAIL hoặc BLOCKED thì TC này ghi BLOCKED, KHÔNG ghi Failed — tránh 1 nguyên nhân bị đếm thành nhiều lỗi (E-05)",
  steps: "1. Gửi GET {{baseUrl}}/api/v2/processing/result/{taskId}/conversation?skipCount=100&maxResultCount=100\n2. So segment_index của phần tử đầu tiên với trang đầu",
  expectedResult: "2. segment_index của phần tử đầu trang hai lớn hơn segment_index cuối cùng của trang đầu\n    - Không có phần tử nào lặp lại giữa hai trang\n    - ⚠ Spec KHÔNG có min/max cho hai tham số này (Q-MYM-33) — nên chỉ kiểm tính nhất quán, không chấm biên",
},

{
  group: "UC-06 Kết quả bóc băng › [EP] Lớp tương đương — phân trang hội thoại và từ",
  id: "MM_API_98",
  caseName: "Lấy word timings không truyền from_segment/to_segment dùng mặc định 0 và 50 [api-friendly]",
  priority: "Low",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)\n- Cần task completed có trên 50 segment\n- Spec khai mặc định from_segment=0, to_segment=50 (swagger dòng 638, 648)",
  steps: "1. Gửi GET {{baseUrl}}/api/v2/processing/result/{taskId}/words (không truyền tham số)",
  expectedResult: "1. Phản hồi:\n    - Mã 200, JSON\n    - Dải segment trả về bắt đầu từ 0 và không vượt quá 50 — đúng mặc định spec khai\n    - Ghi lại số segment thực tế trả về; khác 50 thì mặc định trong tài liệu không khớp hệ chạy, ghi vào Q-MYM-33",
},

{
  group: "UC-06 Kết quả bóc băng › [EG] Đoán lỗi",
  id: "MM_API_99",
  caseName: "Lấy hội thoại với skipCount lớn hơn tổng số segment [api-friendly]",
  priority: "Medium",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)\n- Tenant có sẵn ít nhất 1 task ở trạng thái completed (2026-08-19 ghi nhận 30 task)",
  steps: "1. Gửi GET {{baseUrl}}/api/v2/processing/result/{taskId}/conversation?skipCount=999999&maxResultCount=100",
  expectedResult: "1. Phản hồi:\n    - Mã 200 với items là mảng rỗng, total_count vẫn đúng bằng tổng thực tế\n    - KHÔNG được trả lỗi máy chủ 5xx",
},

{
  group: "UC-06 Kết quả bóc băng › [EG] Đoán lỗi",
  id: "MM_API_100",
  caseName: "Lấy word timings với from_segment lớn hơn to_segment [api-friendly]",
  priority: "Low",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)\n- Tenant có sẵn ít nhất 1 task ở trạng thái completed (2026-08-19 ghi nhận 30 task)",
  steps: "1. Gửi GET {{baseUrl}}/api/v2/processing/result/{taskId}/words?from_segment=50&to_segment=10",
  expectedResult: "1. Ghi lại mã và thân:\n    - Kỳ vọng 4xx hoặc 200 với danh sách rỗng\n    - KHÔNG được trả 5xx và không được trả toàn bộ dữ liệu như thể bỏ qua tham số",
},

{
  group: "UC-07 Danh sách tác vụ › [EP] Lớp tương đương — bộ lọc",
  id: "MM_API_101",
  caseName: "Lọc danh sách theo Status=\"completed\" chỉ trả task đã hoàn tất [api-friendly]",
  priority: "High",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)\n- Tenant có sẵn ít nhất 1 task ở trạng thái completed (2026-08-19 ghi nhận 30 task)\n- ⚠ Spec không có danh sách giá trị hợp lệ cho Status (enum rỗng — Q-MYM-33). Giá trị dùng ở đây lấy từ dữ liệu quan sát được, không phải từ spec",
  steps: "1. Gửi GET {{baseUrl}}/api/v2/processing/tasks?Status=completed&SkipCount=0&MaxResultCount=20",
  expectedResult: "1. Phản hồi:\n    - Mã 200\n    - Mọi phần tử items có status bằng \"completed\"\n    - stats.completed khớp với total khi lọc",
},

{
  group: "UC-07 Danh sách tác vụ › [EP] Lớp tương đương — bộ lọc",
  id: "MM_API_102",
  caseName: "Lọc theo Status không tồn tại (\"abcxyz\") [api-friendly]",
  priority: "Medium",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)\n- Tenant có sẵn ít nhất 1 task ở trạng thái completed (2026-08-19 ghi nhận 30 task)",
  steps: "1. Gửi GET {{baseUrl}}/api/v2/processing/tasks?Status=abcxyz",
  expectedResult: "1. Ghi lại hành vi:\n    - 200 với danh sách rỗng → bộ lọc hiểu là \"không khớp gì\"\n    - 4xx kèm danh sách giá trị hợp lệ → tốt nhất, đóng một phần Q-MYM-33\n    - 200 trả TOÀN BỘ task → bộ lọc bị bỏ qua khi giá trị lạ; hệ khách lọc sai mà tưởng đúng. Ghi rõ\n★ Sàn bắt buộc (chấm đạt/không đạt được, không phụ thuộc câu hỏi đang treo):\n    - Mã trạng thái KHÔNG thuộc 5xx\n    - Content-Type chứa \"application/json\", KHÔNG phải \"text/html\" (../../docs/API-MAP.md §8)\n    - Thân không chứa stack trace, tên lớp .NET, hay đường dẫn tệp trên máy chủ\n    - Vi phạm bất kỳ mục nào ở trên → Failed, bất kể phần ghi nhận hành vi phía trên ra kết quả gì",
},

{
  group: "UC-07 Danh sách tác vụ › [EP] Lớp tương đương — bộ lọc",
  id: "MM_API_103",
  caseName: "Tìm kiếm theo Search khớp một phần tên cuộc họp [api-friendly]",
  priority: "Medium",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)\n- Tenant có sẵn ít nhất 1 task ở trạng thái completed (2026-08-19 ghi nhận 30 task)\n- Chọn một chuỗi có thật trong meeting_title của tenant",
  steps: "1. Gửi GET {{baseUrl}}/api/v2/processing/tasks?Search=<chuỗi có thật>&MaxResultCount=20",
  expectedResult: "1. Mã 200; mọi phần tử trả về có meeting_title chứa chuỗi đã tìm\n    - Kiểm có phân biệt hoa thường không: tìm lại bằng chuỗi viết hoa toàn bộ và ghi lại kết quả",
},

{
  group: "UC-07 Danh sách tác vụ › [EP] Lớp tương đương — bộ lọc",
  id: "MM_API_104",
  caseName: "Tìm kiếm với chuỗi tiếng Việt có dấu [api-friendly]",
  priority: "Medium",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)\n- Tenant có sẵn ít nhất 1 task ở trạng thái completed (2026-08-19 ghi nhận 30 task)\n- Tenant có task tên \"Họp tiến độ 18/08/2026\" (mốc 2026-08-19)",
  steps: "1. Gửi GET {{baseUrl}}/api/v2/processing/tasks?Search=ti%E1%BA%BFn%20%C4%91%E1%BB%99",
  expectedResult: "1. Tìm được các task có \"tiến độ\" trong tên\n    - Nếu không tìm được nhưng tìm bằng \"tien do\" lại ra: hệ bỏ dấu khi đánh chỉ mục — ghi rõ, vì toàn bộ dữ liệu ở đây là tiếng Việt",
},

{
  group: "UC-07 Danh sách tác vụ › [EP] Lớp tương đương — bộ lọc",
  id: "MM_API_105",
  caseName: "Tìm kiếm với chuỗi rỗng trả về toàn bộ danh sách [api-friendly]",
  priority: "Low",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)\n- Tenant có sẵn ít nhất 1 task ở trạng thái completed (2026-08-19 ghi nhận 30 task)",
  steps: "1. Gửi GET {{baseUrl}}/api/v2/processing/tasks?Search=&MaxResultCount=20\n2. Gửi GET {{baseUrl}}/api/v2/processing/tasks?MaxResultCount=20",
  expectedResult: "2. Hai lượt trả về cùng total — chuỗi rỗng được xử lý như không lọc",
},

{
  group: "UC-07 Danh sách tác vụ › [EP] Lớp tương đương — bộ lọc",
  id: "MM_API_106",
  caseName: "Sắp xếp theo Sorting với tên trường hợp lệ [api-friendly]",
  priority: "Medium",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)\n- Tenant có sẵn ít nhất 1 task ở trạng thái completed (2026-08-19 ghi nhận 30 task)\n- ⚠ Spec không nêu tên trường được phép sắp xếp (Q-MYM-33)",
  steps: "1. Gửi GET {{baseUrl}}/api/v2/processing/tasks?Sorting=creationTime desc&MaxResultCount=20\n2. Gửi GET {{baseUrl}}/api/v2/processing/tasks?Sorting=khong_ton_tai&MaxResultCount=20",
  expectedResult: "1. Danh sách sắp giảm dần theo thời gian tạo\n2. Ghi lại hành vi với tên trường không tồn tại:\n    - 4xx → có kiểm tra đầu vào\n    - 200 kèm thứ tự mặc định → bỏ qua tham số sai\n    - 5xx → tên trường được ghép thẳng vào truy vấn, ghi rõ (nguy cơ chèn câu lệnh)",
},

{
  group: "UC-07 Danh sách tác vụ › [BVA] Giá trị biên — SkipCount (min = 0, max = 2 147 483 647)",
  id: "MM_API_107",
  caseName: "Danh sách với SkipCount=-1 (dưới min 0) [api-friendly]",
  priority: "Medium",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)\n- Tenant có sẵn ít nhất 1 task ở trạng thái completed (2026-08-19 ghi nhận 30 task)\n- Spec khai SkipCount minimum=0 — đây là ràng buộc DUY NHẤT có số thật trong toàn bộ bản Swagger",
  steps: "1. Gửi GET {{baseUrl}}/api/v2/processing/tasks?SkipCount=-1&MaxResultCount=10",
  expectedResult: "1. Phản hồi:\n    - Mã 4xx (kỳ vọng 400, spec KHÔNG khai mã lỗi nào — Q-MYM-32). Ghi lại mã thực tế\n    - Content-Type chứa \"application/json\", KHÔNG phải \"text/html\"\n    - Thân có nêu được tên trường SkipCount (ABP thường trả envelope {\"error\":{...,\"validationErrors\":[...]}} — mốc 2026-08-19)\n    - KHÔNG được 200: spec khai minimum=0, nhận -1 mà báo thành công là sai ràng buộc đã tài liệu hoá\n    - KHÔNG được 5xx",
},

{
  group: "UC-07 Danh sách tác vụ › [BVA] Giá trị biên — SkipCount (min = 0, max = 2 147 483 647)",
  id: "MM_API_108",
  caseName: "Danh sách với SkipCount=0 (đúng min) trả về từ bản ghi đầu tiên [api-friendly]",
  priority: "High",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)\n- Tenant có sẵn ít nhất 1 task ở trạng thái completed (2026-08-19 ghi nhận 30 task)",
  steps: "1. Gửi GET {{baseUrl}}/api/v2/processing/tasks?SkipCount=0&MaxResultCount=10",
  expectedResult: "1. Mã 200; items bắt đầu từ bản ghi đầu tiên của danh sách",
},

{
  group: "UC-07 Danh sách tác vụ › [BVA] Giá trị biên — SkipCount (min = 0, max = 2 147 483 647)",
  id: "MM_API_109",
  caseName: "Danh sách với SkipCount=1 bỏ qua đúng một bản ghi [api-friendly]",
  priority: "Low",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)\n- Tenant có sẵn ít nhất 1 task ở trạng thái completed (2026-08-19 ghi nhận 30 task)\n- Đã chạy «««««««««««««««««««««««««««««««««««««««««MM_API_102»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»5»»»»»» và ghi lại task_id đầu tiên\n- TC này phụ thuộc TC tiền đề nêu trên. Nếu TC tiền đề FAIL hoặc BLOCKED thì TC này ghi BLOCKED, KHÔNG ghi Failed — tránh 1 nguyên nhân bị đếm thành nhiều lỗi (E-05)",
  steps: "1. Gửi GET {{baseUrl}}/api/v2/processing/tasks?SkipCount=1&MaxResultCount=10",
  expectedResult: "1. Phần tử đầu tiên KHÁC task_id đã ghi ở «««««««««««««««««««««««««««««««««««««««««MM_API_102»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»»5»»»»»»\n    - totalCount vẫn giữ nguyên như lượt SkipCount=0",
},

{
  group: "UC-07 Danh sách tác vụ › [BVA] Giá trị biên — SkipCount (min = 0, max = 2 147 483 647)",
  id: "MM_API_110",
  caseName: "Danh sách với SkipCount=2147483647 (đúng max int32) [api-friendly]",
  priority: "Medium",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)\n- Spec khai SkipCount maximum=2147483647 (swagger dòng 721–725) — số CÓ trong spec, không phải ngưỡng phải đi hỏi",
  steps: "1. Gửi GET {{baseUrl}}/api/v2/processing/tasks?SkipCount=2147483647&MaxResultCount=10\n2. Ghi lại thời gian phản hồi",
  expectedResult: "1. Phản hồi:\n    - Mã 200 (spec khai maximum=2147483647 nên đây là giá trị HỢP LỆ), Content-Type JSON\n    - items là mảng rỗng — bỏ qua nhiều hơn tổng số bản ghi\n    - totalCount vẫn đúng bằng tổng thật của tenant\n    - KHÔNG 5xx và KHÔNG timeout: hệ không được thử nạp 2 tỉ bản ghi rồi mới bỏ qua\n2. Ghi lại thời gian phản hồi — chậm bất thường so với SkipCount=0 nghĩa là phân trang duyệt tuần tự, đây là đường làm nghẽn mà đối tác gọi được HỢP LỆ",
},

{
  group: "UC-07 Danh sách tác vụ › [BVA] Giá trị biên — SkipCount (min = 0, max = 2 147 483 647)",
  id: "MM_API_111",
  caseName: "Danh sách với SkipCount=2147483648 (trên max, tràn int32) [api-friendly]",
  priority: "Medium",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)",
  steps: "1. Gửi GET {{baseUrl}}/api/v2/processing/tasks?SkipCount=2147483648&MaxResultCount=10",
  expectedResult: "1. Phản hồi:\n    - Mã 4xx (kỳ vọng 400). Ghi lại mã thực tế — spec khai maximum nhưng KHÔNG khai mã lỗi (Q-MYM-32)\n    - Thân là JSON, nêu được tên trường SkipCount\n    - KHÔNG được 5xx và KHÔNG được lặng lẽ quy về số âm do tràn kiểu — đối chiếu với TC MaxResultCount=2147483648 (cùng dạng lỗi)",
},

{
  group: "UC-07 Danh sách tác vụ › [BVA] Giá trị biên — MaxResultCount (min = 1, max = 2 147 483 647)",
  id: "MM_API_112",
  caseName: "Danh sách với MaxResultCount=0 (dưới min 1) [api-friendly]",
  priority: "Medium",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)\n- Tenant có sẵn ít nhất 1 task ở trạng thái completed (2026-08-19 ghi nhận 30 task)",
  steps: "1. Gửi GET {{baseUrl}}/api/v2/processing/tasks?SkipCount=0&MaxResultCount=0",
  expectedResult: "1. Phản hồi:\n    - Mã 4xx (kỳ vọng 400, spec KHÔNG khai mã lỗi nào — Q-MYM-32). Ghi lại mã thực tế\n    - Content-Type chứa \"application/json\"\n    - Thân nêu được tên trường MaxResultCount\n    - KHÔNG được 200: spec khai minimum=1, nhận 0 mà báo thành công là sai ràng buộc đã tài liệu hoá\n    - KHÔNG được 5xx",
},

{
  group: "UC-07 Danh sách tác vụ › [BVA] Giá trị biên — MaxResultCount (min = 1, max = 2 147 483 647)",
  id: "MM_API_113",
  caseName: "Danh sách với MaxResultCount=1 (đúng min) trả đúng 1 bản ghi [api-friendly]",
  priority: "High",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)\n- Tenant có sẵn ít nhất 1 task ở trạng thái completed (2026-08-19 ghi nhận 30 task)",
  steps: "1. Gửi GET {{baseUrl}}/api/v2/processing/tasks?SkipCount=0&MaxResultCount=1",
  expectedResult: "1. Mã 200; items có đúng 1 phần tử; totalCount vẫn là tổng thật của tenant",
},

{
  group: "UC-07 Danh sách tác vụ › [BVA] Giá trị biên — MaxResultCount (min = 1, max = 2 147 483 647)",
  id: "MM_API_114",
  caseName: "Danh sách với MaxResultCount=2147483647 (đúng max) [api-friendly]",
  priority: "Medium",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)\n- Tenant có sẵn ít nhất 1 task ở trạng thái completed (2026-08-19 ghi nhận 30 task)\n- ⚠ Yêu cầu số bản ghi rất lớn; chỉ chạy khi tenant có ít dữ liệu, tránh làm nặng máy chủ dùng chung",
  steps: "1. Gửi GET {{baseUrl}}/api/v2/processing/tasks?SkipCount=0&MaxResultCount=2147483647\n2. Ghi lại thời gian phản hồi",
  expectedResult: "1. Mã 200, trả về toàn bộ task của tenant, không lỗi tràn số\n2. Ghi lại thời gian phản hồi — nếu quá 30 giây thì đây là đường làm nghẽn máy chủ mà đối tác gọi được hợp lệ. Ghi nhận, đối chiếu Q-MYM-22",
},

{
  group: "UC-07 Danh sách tác vụ › [BVA] Giá trị biên — MaxResultCount (min = 1, max = 2 147 483 647)",
  id: "MM_API_115",
  caseName: "Danh sách với MaxResultCount=2147483648 (trên max, tràn kiểu số nguyên 32 bit) [api-friendly]",
  priority: "Medium",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)\n- Tenant có sẵn ít nhất 1 task ở trạng thái completed (2026-08-19 ghi nhận 30 task)",
  steps: "1. Gửi GET {{baseUrl}}/api/v2/processing/tasks?SkipCount=0&MaxResultCount=2147483648",
  expectedResult: "1. Phản hồi:\n    - Mã 4xx (kỳ vọng 400). Ghi lại mã thực tế — spec khai maximum nhưng KHÔNG khai mã lỗi (Q-MYM-32)\n    - Content-Type chứa \"application/json\"\n    - KHÔNG được 5xx và KHÔNG được lặng lẽ quy về số âm do tràn kiểu",
},

{
  group: "UC-07 Danh sách tác vụ › [BVA] Giá trị biên — MaxResultCount (min = 1, max = 2 147 483 647)",
  id: "MM_API_116",
  caseName: "Danh sách không truyền MaxResultCount dùng giá trị mặc định [api-friendly]",
  priority: "Low",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)\n- Tenant có sẵn ít nhất 1 task ở trạng thái completed (2026-08-19 ghi nhận 30 task)",
  steps: "1. Gửi GET {{baseUrl}}/api/v2/processing/tasks?SkipCount=0\n2. Đếm số phần tử items",
  expectedResult: "2. Ghi lại số phần tử trả về — đó là giá trị mặc định thực tế\n    - Spec không khai mặc định cho tham số này; con số đo được là câu trả lời, ghi vào Q-MYM-33",
},

{
  group: "UC-07 Danh sách tác vụ › [EG] Đoán lỗi",
  id: "MM_API_117",
  caseName: "Phân trang sâu quá tổng số bản ghi không làm hỏng danh sách [api-friendly]",
  priority: "Medium",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)",
  steps: "1. Gửi GET {{baseUrl}}/api/v2/processing/tasks?SkipCount=999999&MaxResultCount=10",
  expectedResult: "1. Phản hồi:\n    - Mã 200, Content-Type chứa \"application/json\"\n    - items là mảng rỗng\n    - totalCount VẪN bằng tổng thật của tenant (không bị đặt về 0)\n    - KHÔNG 5xx — đối chiếu với «MM_API_107» (cùng dạng lỗi trên endpoint conversation)",
},

{
  group: "UC-07 Danh sách tác vụ › [EG] Đoán lỗi",
  id: "MM_API_118",
  caseName: "Lọc Status và Search mâu thuẫn nhau không bị bỏ qua một vế [api-friendly]",
  priority: "Medium",
  prerequisites: "- Đã lấy token qua OAuth2 authorization_code + PKCE (Postman: 00 · Xác thực)\n- Tài khoản: user_QC (quản trị tenant)\n- Biết một chuỗi chỉ xuất hiện trong meeting_title của task đã failed",
  steps: "1. Gửi GET {{baseUrl}}/api/v2/processing/tasks?Status=completed&Search=<chuỗi chỉ có ở task failed>&MaxResultCount=20",
  expectedResult: "1. Phản hồi:\n    - Mã 200, thân JSON\n    - items là mảng rỗng — hai bộ lọc phải AND với nhau\n    - Nếu trả về task failed: bộ lọc Status bị bỏ qua khi có Search\n    - Nếu trả về task completed không khớp Search: bộ lọc Search bị bỏ qua\n      Cả hai đều là lỗi thật — hệ khách lọc sai mà tưởng đúng\n★ Sàn bắt buộc (chấm đạt/không đạt được, không phụ thuộc câu hỏi đang treo):\n    - Mã trạng thái KHÔNG thuộc 5xx\n    - Content-Type chứa \"application/json\", KHÔNG phải \"text/html\" (../../docs/API-MAP.md §8)\n    - Thân không chứa stack trace, tên lớp .NET, hay đường dẫn tệp trên máy chủ\n    - Vi phạm bất kỳ mục nào ở trên → Failed, bất kể phần ghi nhận hành vi phía trên ra kết quả gì",
},
];
