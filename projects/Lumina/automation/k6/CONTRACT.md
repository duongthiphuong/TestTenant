# Contract Lumina khảo sát ngày 2026-10-15

Target: https://lumina.qctechnology.vn · frontend entry: /entry/js/index-DCHjkzIq.js.
Nguồn là JavaScript frontend đang được site phục vụ, đọc công khai bằng browser.
Đã đọc source triển khai, chưa xác nhận bằng một lượt workflow thật. Không ghi credential hoặc dữ liệu người dùng.

| Chức năng | Contract | Nguồn frontend /chunk/js/ |
|---|---|---|
| Login | POST /api/v1/auth/login; password = RSA PKCS1 v1.5(Base64 UTF-8(password)); header Authorization đầy đủ, fallback data.authorization | index-WZgwugPV.js; index-BXfd0q0W.js; use-login-request-DGVwuhi7.js |
| API prefix | /api/v1 | api-DG47mv2L.js |
| Poll trạng thái | GET /datasets/{id}/documents/status?ids={documentId}; data.docs | hooks-XD-uU4bp.js, Re |
| Chat mặc định | GET /tenant-config/chat_defaults/effective; data.payload | tenant-config-service-Czo-tHNn.js, A |
| Tạo trợ lý | POST /chats, name, dataset_ids, prompt_config, llm_setting và các cấu hình retrieval đang dùng | hooks-XD-uU4bp.js, jt; default-chat-prompt-QRlMnJC8.js |
| Cấu hình Balance | temperature .4, top_p .9, frequency_penalty .3, presence_penalty .2, max_tokens 32768, parameter Balance; ghi đè bởi effective llm_setting | knowledge-CzARAaNJ.js; hooks-XD-uU4bp.js, ze |
| Tạo session | POST /chats/{chatId}/sessions; JSON name; data.id | hooks-XD-uU4bp.js, Xt |
| Gửi hỏi | POST /chat/completions; chat_id, session_id, internet, reasoning, messages [{id,role,content,files}] | session-DZ5M0NYr.js, B(G.completionUrl,...) |
| Streaming | POST fetch → TextDecoderStream → eventsource-parser; envelope code/data; data.answer; data.final; dữ liệu boolean được frontend bỏ qua | logic-hooks-DEI9IsRX.js, ut |
| Đọc session | GET /chats/{chatId}/sessions/{sessionId}; session có messages | next-chat-service-BpN8sQZf.js; api-DG47mv2L.js; session-utils-C6QgdpLC.js |
| Xoá session | DELETE /chats/{chatId}/sessions, JSON ids:[sessionId] | hooks-XD-uU4bp.js, Yt |
| Xoá trợ lý | DELETE /chats/{chatId} | hooks-XD-uU4bp.js, Vt |

Upload/dataset/ingest/cleanup dựa thêm trên automation/ocr-testdata/run-ocr-image-cases.js và cleanup-qa-testdata.js như ghi nhận trước đó.

Bộ đọc k6 yêu cầu terminal boolean true hoặc data.final=true cùng event SSE trọn vẹn; điều kiện này thận trọng hơn UI (UI có thể chỉ đợi EOF). Stream không đáp ứng được ghi lỗi contract/incomplete để QA kiểm tra, không tự coi câu trả lời đã hoàn tất.
Không đồng nhất data.id với session ID: trong stream đó có thể là message ID. Chỉ kiểm session_id/conversation_id nếu server gửi.

Không có SLA hoặc rubric chất lượng đã chốt. Tỷ lệ xuất hiện mã đáp án tham chiếu là quan sát trên corpus tổng hợp, không phải kết luận AI đúng mọi nghiệp vụ.
