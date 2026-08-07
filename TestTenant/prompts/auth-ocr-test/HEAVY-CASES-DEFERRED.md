# Case nặng tải — tạm hoãn, chờ duyệt

Lọc từ toàn bộ 210 case trong `PROMPT-full-suite.md`. Tiêu chí lọc: case tạo ra tải thật lên
server dùng chung (upload file lớn, nhiều request đồng thời, gọi AI lặp lại nhiều lần trong thời
gian ngắn, hoặc lặp lại toàn bộ luồng nhiều lần) — không phải case "khó" hay "nhiều bước", chỉ
thuần về mức tải hạ tầng.

Bối cảnh: DS-024 (tải file 600MB) đã khiến toàn bộ API của hệ thống treo vô thời hạn trong phiên
chạy vừa rồi (~7 phút không phục hồi) — xem `results/full-suite/BATCH-REPORT-20260806-104616.md`.
Đây là bằng chứng thật, không phải suy đoán, cho việc cần tách nhóm case này ra chạy riêng, có kiểm
soát, vào lúc ít người dùng khác trên server.

**Trạng thái: CHỜ DUYỆT — chưa chạy case nào trong danh sách này. Chỉ chạy khi được gọi tên rõ ràng.**

*Đã rà soát lần 2 (theo yêu cầu double-check): bổ sung DS-037/040/041/042 — nằm trong nhóm "DS-028..042
còn lại, không có trong bảng DATA MAPPING" ở lần lọc đầu nên bị lướt qua. DS-042 dùng file `big.exe`
60MB — cùng dạng rủi ro đã gây treo hệ thống ở DS-024.*

*Đã xem xét nhưng KHÔNG đưa vào danh sách hoãn: **DS-039** (tải file B trong khi file A đang xử lý) —
case không bắt buộc dùng file lớn, có thể test với 2 file nhỏ bình thường nên rủi ro thấp, giữ lại
chạy cùng batch chính.*

## 🔴 Nhóm 1 — Đã xác nhận gây treo hệ thống / cùng cơ chế rủi ro cao nhất

| ID | Mức | Vì sao nặng |
|---|---|---|
| DS-024 | P0 | **Đã xác nhận thực tế**: tải file 600MB khiến toàn bộ API treo vô thời hạn |
| DS-034 | P0 | Cùng cơ chế — file đúng {MAX_MB}+1 byte, cỡ tương đương DS-024 (cũng đang BLOCKED do chưa chốt Q2) |
| DS-042 | P1 | Cùng cơ chế — 1 trong 3 file test là `big.exe` **60MB**, cùng dạng "file lớn không bị chặn trước khi truyền" đã gây treo ở DS-024 |
| DS-023 | P1 | File đúng dung lượng tối đa (giả định 50MB) — cỡ nhỏ hơn DS-024 nhưng vẫn là 1 lần truyền file lớn |
| DS-029 | P2 | File ~30MB + chủ động ngắt/nối lại mạng giữa lúc truyền — vừa nặng vừa khó dọn dẹp nếu treo giữa chừng |
| DS-040 | P1 | File ~30MB + đóng thẳng trình duyệt giữa lúc tải — cùng rủi ro treo tiến trình phía server như DS-029 |
| DS-041 | P1 | File ~30MB + đăng xuất giữa lúc tải — cùng cỡ file, cùng rủi ro như DS-029/040 |
| DS-037 | P1 | Cần "file lớn" để có khoảng 'Đang xử lý' đủ dài rồi xóa giữa chừng — bản chất case đòi hỏi 1 lần upload nặng |

## 🟠 Nhóm 2 — Tài liệu siêu lớn / nhiều trang (nặng tầng OCR-indexing, không chỉ băng thông)

| ID | Mức | Vì sao nặng |
|---|---|---|
| ING-013 | P1 | PDF 500-1000 trang — riêng việc OCR/index cũng tốn CPU/thời gian đáng kể, dù dung lượng có thể dưới 50MB |
| NFR-003 | P1 | Cần bộ 100 tài liệu (~200MB) làm nền, cộng 5 lần tải file 10MB + 10 lần đo mỗi bước khác — tổng tải cộng dồn lớn |

## 🟠 Nhóm 3 — Nhiều phiên/nhiều người dùng đồng thời (server phải xử lý song song thật)

| ID | Mức | Vì sao nặng |
|---|---|---|
| NFR-004 | P1 | **Nặng nhất nhóm này**: 10 tài khoản gửi câu hỏi tới AI ĐỒNG THỜI trong 5 giây — 10 lượt gọi AI song song, cộng dồn với quota AI hiện đang cạn |
| NFR-001 | P0 | 2 phiên sửa đồng thời — nhẹ hơn nhiều (chỉ 2 request tranh chấp), nhưng vẫn cần 2 browser thật chạy song song |
| NFR-002 | P1 | 2 phiên, 1 bên đang stream câu trả lời AI thì bên khác xóa tài liệu — nhẹ về tải, nhưng cần đúng nhịp thời gian (khó làm, dễ phải thử lại nhiều lần) |

*Không đưa vào danh sách này: DS-031/032/035/036, CHAT-018/019/021/027, SRCH-020/021 — các case này CẦN 2 tài khoản nhưng chỉ để kiểm QUYỀN TRUY CẬP (1-2 request mỗi bước), không tạo tải đáng kể.*

## 🟡 Nhóm 4 — Gọi AI lặp lại nhiều lần trong thời gian ngắn (tốn quota, đang là điểm nghẽn thật của hệ thống)

| ID | Mức | Vì sao nặng |
|---|---|---|
| NFR-003 | P1 | (trùng nhóm 2) — riêng phần đo hiệu năng đã là ~10 lần đăng nhập + 10 lần chat + 10 lần tìm kiếm = ~30 lượt gọi lặp |
| BOT-021 | P1 | Hỏi lại đúng 1 câu 3 lần để kiểm tính ổn định — 3 lượt gọi AI cho 1 case |
| CITE-001 | P0 | 5 câu hỏi khác nhau liên tiếp để kiểm trích dẫn — 5 lượt gọi AI cho 1 case |
| CITE-009 | P2 | Hỏi tổng hợp toàn bộ tài liệu — 1 lượt gọi nhưng ngữ cảnh AI rất lớn (tốn token/thời gian xử lý nhiều hơn câu hỏi thường) |
| BOT-020 | P1 | Tài liệu 100 trang, cần truy xuất nhiều đoạn cho 1 câu hỏi — ngữ cảnh lớn tương tự CITE-009 |

## 🟢 Nhóm 5 — Lặp lại toàn bộ luồng nhiều lần (nặng cho máy chạy test, gián tiếp tạo tải lặp lên server)

| ID | Mức | Vì sao nặng |
|---|---|---|
| NFR-005 | P2 | Chạy lại nguyên bộ luồng P0 rút gọn trên 4 trình duyệt khác nhau — tương đương chạy 4 lần các case đăng nhập/upload/hỏi Bot |

---

## Đề xuất xử lý (chờ bạn chọn, chưa làm gì)

Với mỗi nhóm, vài hướng có thể chọn — không nhất thiết phải giống nhau cho tất cả:

1. **Hoãn hẳn**, chạy riêng 1 buổi ít người dùng server, có thông báo trước cho người quản trị hạ tầng.
2. **Chạy bản "nhẹ hơn"** thay thế để vẫn có tín hiệu kiểm thử mà không tạo tải thật:
   - ING-013: dùng file ~50-100 trang thay vì 500-1000 (đã có sẵn `qa/ocr-testdata/out/08-nghintrang/*` với PDF 1000 trang nhẹ — nhưng vẫn nên hỏi trước khi dùng, vì bản thân "1000 trang" chính là loại dữ liệu nhóm này muốn tránh).
   - NFR-004: thử với 3 tài khoản thay vì 10 (chỉ còn 2 tài khoản thật hiện có — case này vốn đã cần thêm tài khoản throwaway, có thể gộp luôn vào lý do hoãn).
   - NFR-003: bỏ vòng lặp 10 lần, chỉ đo 1-2 lần lấy tương đối, ghi rõ đây là số liệu tham khảo không phải baseline chính thức.
   - DS-023/DS-024/DS-034/DS-042: **không có bản "nhẹ hơn" hợp lý** — bản chất case là kiểm giới hạn dung lượng, giảm size sẽ mất hết ý nghĩa. Nhóm này nên hoãn hẳn, không làm nhẹ.
   - DS-029/DS-037/DS-040/DS-041: có thể thử với file nhỏ hơn (~5MB) để vẫn có khoảng thời gian "đang xử lý"/"đang tải" đủ quan sát được, đánh đổi lại là thời gian xử lý ngắn hơn 30MB nên dễ bị trượt qua bước đúng lúc cần (đóng browser/ngắt mạng/đăng xuất đúng lúc 50%) — cân nhắc kỹ trước khi chọn hướng này.
3. **Bỏ hẳn khỏi phạm vi lần này**, ghi BLOCKED với lý do "tránh tải lên server dùng chung", coi như nợ kỹ thuật để làm sau khi có môi trường test riêng.

Case KHÔNG nằm trong 5 nhóm trên (toàn bộ AUTH, đa số DS/ING/CHAT/SRCH/BOT/CITE còn lại) an toàn để
tiếp tục chạy bình thường — mỗi case chỉ tạo 1-2 request nhẹ, không khác gì một người dùng thật
đang dùng ứng dụng.
