## Phạm vi hiện tại: CRUD bộ dữ liệu trống

`load-test.js` chỉ tạo → đọc → đổi tên → đọc lại → xoá → xác minh đã mất. Không upload tài liệu, không ingest, không chat. Canary cũng chạy CRUD. Mỗi vòng đều quét/xác minh cleanup, kể cả khi lỗi. Chế độ mặc định là `crud`; giữ cách nạp 30 tài khoản Excel.

Lệnh chuẩn bị: `node run.cjs`. Chọn số CCU: `node run.cjs --vus 10`. Chỉ thêm `--run` sau khi cấu hình cổng môi trường/quyền tải. Các phần nói về upload/chat bên dưới là tài liệu lịch sử, không áp dụng cho `load-test.js` hiện tại.

## CCU từ Excel

Chạy `node run.cjs` trong thư mục này để chuẩn bị cục bộ, không gửi request. Mặc định đọc Email/Mật khẩu từ `mau-import-nguoi-dung (7).xlsx`, dùng toàn bộ 30 tài khoản, mỗi VU một tài khoản. Mật khẩu mã hoá RSA trong bộ nhớ; Excel được gitignore. Cần dependency `xlsx` có sẵn trong node_modules gốc.

Dùng `node run.cjs --accounts "mau-import-nguoi-dung (7).xlsx" --vus 10` để chọn CCU. Chặn số VU không nguyên dương, thiếu credential, email trùng hoặc thiếu tài khoản. Thêm `--run` sau khi QA cấu hình quyền tải/mutate, cửa sổ chạy và target dự kiến. Biến môi trường credential vẫn được hỗ trợ; `--accounts` ưu tiên file.

Giữ lịch tải và workflow hiện có: upload → ingest → chat → cleanup. VUs có polling/thời gian nghỉ, không đồng nghĩa cùng gửi request tại mọi thời điểm. Các giới hạn 5–6 VUs bên dưới là hướng dẫn lịch sử, đã được thay bằng số tài khoản Excel.

## Chế độ một token dùng chung

Có thể dùng một tài khoản trong `account.md` cho 6 VUs:

~~~powershell
# Chuẩn bị cục bộ, chưa login hoặc gửi tải:
.\run.ps1 -UseAccountFile -SharedToken
# Chỉ khi QA quyết định chạy và đã cấu hình cửa sổ:
.\run.ps1 -UseAccountFile -SharedToken -Run
~~~

Launcher lấy cặp email/password đầu tiên trong account.md, mã hoá RSA rồi login một lần khi có -Run. Token được giữ trong bộ nhớ và truyền sang k6 qua environment; không in hoặc lưu token. Nếu đã có token, nạp LUMINA_SHARED_AUTHORIZATION bằng secret manager rồi dùng -SharedToken, không cần -UseAccountFile. Token hết hạn hoặc server từ chối thì ghi lỗi, không tự refresh/retry làm sai tải.

6 VUs dùng cùng danh tính, nhưng dataset/trợ lý/session và tên tài liệu riêng. Báo cáo ghi authMode=shared-token và uniqueIdentities=1. Kết quả phản ánh tải của một tài khoản, bao gồm quota/rate limit của tài khoản đó; không suy ra sáu người dùng độc lập.

Các hướng dẫn yêu cầu credential riêng bên dưới áp dụng cho chế độ mặc định per-vu; chế độ SharedToken không yêu cầu bổ sung tài khoản.

# k6 cho Lumina — upload, xử lý tài liệu và AI chat

Bộ script đã triển khai đủ workflow theo contract frontend đang chạy, xem CONTRACT.md.
**Chưa chạy Load Test hoặc canary thật.** Kiểm tra cục bộ gồm parser SSE, mã hoá login và vòng đời chat bằng mock.
Report NOT_RUN không chứa số liệu giả.

## File

- load-test.js: k6 6 VUs; canary trong setup; workflow và sweeper.
- chat-adapter.js: tạo trợ lý, kiểm gắn dataset, session riêng, POST chat SSE, kiểm session lưu và cleanup.
- protocol.mjs: bộ đọc SSE/trạng thái/danh sách dùng chung với self-test.
- config.json: lịch tải, timeout, target, quyền chạy và cửa sổ QA duyệt.
- run.ps1 / run.cjs: nạp account.md, mã hoá password trong bộ nhớ, gọi k6 khi có lệnh chạy rõ ràng.
- login-public-key.pem: **public key** lấy từ frontend; không phải secret.
- selftest.cjs: kiểm dụng cụ đo trước mỗi batch.
- shared/lumina-performance ở gốc kho: tài liệu tổng hợp và manifest câu hỏi/đáp án.

## Chuẩn bị và kiểm tra — không gửi request

Chạy tại projects/Lumina/automation/k6:

~~~powershell
.\run.ps1 -Inspect
# Sau khi bổ sung đủ tài khoản riêng vào projects/Lumina/account.md:
.\run.ps1 -UseAccountFile
# Giảm xuống 5:
.\run.ps1 -UseAccountFile -Vus 5
~~~

Không có -Run thì launcher chỉ chuẩn bị credential trong bộ nhớ, **không gọi site**.
-Inspect không cần credential, chạy self-test và k6 inspect.
Node >=20 và Grafana k6 đã cài; launcher tìm K6_BIN, rồi C:\Program Files\k6\k6.exe, cuối cùng PATH.
Không cần npm install.

account.md hiện dùng format từng mục có email: và password:; cần đủ 6 danh tính, hoặc 5 nếu chọn Vus 5.
Launcher kiểm ghép từng cặp và từ chối tài khoản lặp. Không gửi password/token vào chat hoặc commit.
Có thể dùng LUMINA_USER_1_EMAIL / LUMINA_USER_1_PASSWORD tới user 6 từ secret manager; token sẵn dùng LUMINA_USER_n_AUTHORIZATION (giá trị header đầy đủ).
Password được Base64 UTF-8 rồi RSA PKCS1 v1.5 theo frontend; chỉ ciphertext được truyền sang tiến trình k6 qua environment.
Không đưa secret vào tham số CLI. Không bật --http-debug hoặc dump environment.

## Chạy sau khi QA quyết định

Trong config.json, QA đặt loadAllowed và mutationsAllowed thành true, xác nhận environment không phải prod, điền approvedWindowStart và approvedWindowEnd dạng ISO 8601 có timezone theo cửa sổ được duyệt. Các cổng này theo run-tc §perf; script chuẩn bị không tự bật quyền.

~~~powershell
$env:LUMINA_TARGET_DU_KIEN = 'https://lumina.qctechnology.vn'
# Nếu biết backend version:
$env:LUMINA_SERVER_VERSION = '<phiên bản thực tế>'
.\run.ps1 -UseAccountFile -Run
# Hoặc:
.\run.ps1 -UseAccountFile -Vus 5 -Run
~~~

Launcher tạo RUN_ID duy nhất; chống ghi đè file đã có. REPORT_DIR cho đổi thư mục output.
Lệnh k6 CLI trực tiếp cũng dùng được khi môi trường đã có LUMINA_USER_n_LOGIN_PASSWORD (RSA ciphertext) hoặc AUTHORIZATION:

~~~powershell
$env:VUS = '6'
$env:RUN_ID = 'lumina-<mã-duy-nhất>'
& 'C:\Program Files\k6\k6.exe' run --out json=reports/raw.json load-test.js
~~~

Ưu tiên launcher để chạy self-test, chuẩn bị credential, chống ghi đè và lưu log metadata tự động.
Không override --vus/--duration vì sẽ thay đổi lịch tải trong script.

## Workflow và tải

0 → 6 VUs trong 30 giây → giữ 6 VUs trong 5 phút → giảm 0 trong 30 giây. Cho chọn 5 VUs.
Mỗi VU chạy tuần tự, có credential riêng; giữ token giữa iteration, không tái login mỗi câu.
Mỗi iteration tạo dataset/trợ lý/session riêng; upload một trong ba tài liệu TXT tổng hợp, kích hoạt ingest, polling đúng ID tới run DONE/3 hoặc FAIL/4/timeout, hỏi câu liên quan, nhận SSE, kiểm câu hỏi/đáp án được lưu đúng session.
Có một canary workflow đầy đủ trong setup bằng user_1; canary lỗi dừng trước tải và vẫn cleanup.
Frontend entry khác bản đã khảo sát sẽ chặn trước login để tránh chạy bằng contract cũ.

HTTP timeout 60 giây, AI 300 giây, xử lý tài liệu 300 giây, poll 3 giây; tất cả là giới hạn vận hành, **không phải SLA**.
Graceful stop 15 phút để ưu tiên cleanup của request AI chậm. Khoảng workload đúng 6 phút, tổng phiên có thể dài hơn vì setup, canary, graceful stop và teardown.
Cửa sổ QA duyệt cần bao gồm phần thời gian này. Ramp-down ưu tiên hoàn thành iteration, nên VUs thực tế có thể giảm chậm khi AI đang bận.

## Metrics và báo cáo

reports/<RUN_ID>.json và .md sinh bởi handleSummary; launcher lưu thêm -raw.json và -events.log.
Không kết luận PASS/FAIL khi chưa có SLA/rubric. Exit code k6 0 không phải chứng nhận SLA.

| Chỉ số | Ý nghĩa |
|---|---|
| upload_response_ms | HTTP upload, kể cả upload lỗi có response |
| processing_complete_ms | Bắt đầu upload → poll đầu thấy DONE; chỉ sample hoàn tất |
| processing_after_ingest_ms | Bắt đầu ingest → poll thấy DONE |
| processing_attempt_ms | Thời gian chờ mọi lượt, kể cả lỗi/timeout |
| ai_response_ms | Từ gửi chat tới nhận đủ SSE hợp lệ; chỉ sample hoàn tất |
| ai_attempt_ms | Mọi lần gọi chat, kể cả lỗi/timeout |
| workflow_ms | Cả workflow và cleanup |
| workload.rps trong summary | Requests/second = số request pha tải / cửa sổ từ lúc gửi request tải đầu tới response tải cuối |
| successful_requests / failed_requests | HTTP 2xx + envelope code=0; chat còn phải có SSE hợp lệ |
| observed_error_rate | Lỗi request/contract trên tổng observed_requests |
| workflow_error_rate | Lỗi workflow trên lượt thử |
| http_status_0/429/500/502/503 | Counter riêng, mọi status khác có tag status trong raw JSON |
| transport_timeouts / processing_timeouts | Timeout HTTP và timeout chờ ingest riêng |
| answer_reference_match | Tỷ lệ câu trả lời chứa đúng mã của tài liệu tổng hợp; không tự chấm nghiệp vụ |
| invalidated_answers | Hai câu hỏi khác nhau nhưng đáp án giống hệt ở cùng VU; dừng và huỷ kết quả |
| cleanup_failed / swept_resources | Không xác minh sạch / số tài nguyên sweeper phải dọn thêm |

Trend có median/p95/p99/max. ai_answer_chars ghi độ dài để QA xem phân bố; không tự đặt ngưỡng “quá ngắn”.
Metrics custom chỉ tính phase load, trừ cảnh báo cleanup/invalidation ghi cả canary. Built-in http_* gồm cả setup/cleanup; lọc scenario=users, phase=load trong raw JSON để tách workload.
Các raw event chỉ ghi alias, status, duration, ID tài nguyên tạo, hash/độ dài đáp án, không ghi response body hay credential.
Fingerprint gồm target, frontend build, thời điểm, alias và backend version nếu QA cung cấp; null nghĩa chưa biết, không bịa commit.
Không trích metrics từ report INVALIDATED. Report CLEANUP_FAILED không chứng nhận môi trường đã sạch.

## SSE và TTFT

Frontend dùng POST /api/v1/chat/completions với SSE, không phải endpoint suy luận theo sản phẩm khác.
Bộ đọc hỗ trợ CRLF, comments, multiline data, cumulative/delta, final replacement; bắt lỗi bên trong HTTP 200, sai session, thiếu terminal, stream cắt, lời chào, trạng thái chờ và thông báo lỗi.
AI response time đo được bằng k6/http khi body SSE hoàn tất. **TTFT hiện ghi null**, vì nhận body buffered không có timestamp token đầu đến; http_req_waiting chỉ là TTFB.
Nếu cần TTFT, dùng [extension SSE trong registry Grafana](https://grafana.com/docs/k6/latest/extensions/explore/) hoặc sidecar Node/Go đọc stream, đo từ lúc gửi đến event đầu có answer token hiển thị, bỏ heartbeat/metadata/reasoning. Cần self-test callback trước khi lấy số; không thay TTFT bằng TTFB.
Bản giao dùng k6 chuẩn, không bắt cài extension.

## Cleanup và phục hồi

Session xoá và GET danh sách kiểm đã mất; trợ lý xoá rồi list kiểm ID; dataset xoá rồi list kiểm ID.
Cleanup chạy trong finally khi thành công/lỗi/timeout; sweeper theo prefix chính xác RUN_ID và VU; teardown quét lại từng tài khoản.
Không đụng fixture A/B/OCR hoặc dữ liệu ngoài RUN_ID.
Nếu tiến trình bị kill/mất mạng hoàn toàn, finally không được bảo đảm; log resource_intent/name/ID dùng phục hồi. QA phải quét lại bằng đúng tài khoản và RUN_ID, xác minh không còn trước khi đóng batch.
Nếu deployment có bộ lọc hiển thị bản ghi đã xoá, phải xác nhận cơ chế này trước khi kết luận đã sạch.

## Căn cứ và giới hạn kiểm định

CONTRACT.md liệt kê các bundle và contract đã đọc trực tiếp. Không sửa source ứng dụng.
Chưa chạy workflow thật, nên canary đầu tiên là bước xác minh runtime cần thiết khi QA cấp đủ tài khoản và duyệt chạy.
TXT là tài liệu thăm dò không nhạy cảm; không mô tả nghiệp vụ thật. Nếu ingest TXT không hoạt động, canary chặn batch.
Payload chat sử dụng effective defaults của tenant; không tự chọn model. Nếu thiếu prompt_config, script báo MISSING_EFFECTIVE_CHAT_DEFAULTS, không thử dò payload.
Tham khảo [k6 custom summary](https://grafana.com/docs/k6/latest/results-output/end-of-test/custom-summary/) và [Node crypto publicEncrypt](https://nodejs.org/api/crypto.html#cryptopublicencryptkey-buffer).

Counter.values.rate mặc định của k6 dùng khoảng tổng hợp của k6; dùng trường workload.rps đã tách cửa sổ tải để báo cáo. Hai trend load_request_start_epoch_ms / load_request_end_epoch_ms chỉ dùng xác định cửa sổ này, không phải latency. RPS gồm polling và thao tác hỗ trợ, không phải số câu hỏi AI/giây.
