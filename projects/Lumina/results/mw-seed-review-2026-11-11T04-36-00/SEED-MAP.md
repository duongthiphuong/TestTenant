# Seed dấu vết Mẫu Word để review — mw-seed-review-2026-11-11T04-36-00

- URL: https://lumina-qctechnology.ddns.me
- Tài khoản: lyhuyentrang1202@gmail.com
- Tiền tố giữ lại: `QA-XEM-MW` (**không cleanup**)

- Login OK · nick=lyhuyentrang1202 · id=cae1475cdd7f11f18dd7e9e90390ce0c

## Trước khi seed — còn dấu vết cũ?
- Bộ dữ liệu liên quan: `[Dữ liệu] [QA-XEM-MW] MW-B · Internet ON · thiếu field · cấm tự web`, `[Dữ liệu] [QA-XEM-MW] MW-A · Không bộ · Internet OFF · điền đủ`, `[Dữ liệu] [QA-XEM-MW] MW-PICKER · /mau đủ 14 mẫu?`, `[Dữ liệu] [QA-XEM-MW] MW-D · Bộ THIẾU · họp thiếu Chủ trì`, `[Dữ liệu] [QA-XEM-MW] MW-C+E · Bộ ĐỦ · họp có Chủ trì Lê Văn Full`
- Trợ lý/chat liên quan: `[QA-XEM-MW] MW-C · Bộ ĐỦ · hỏi xác nhận + [n]`, `[AI] [QA-XEM-MW] MW-B · Internet ON · thiếu field · cấm tự web`, `[AI] [QA-XEM-MW] MW-A · Không bộ · Internet OFF · điền đủ`, `[AI] [QA-XEM-MW] MW-PICKER · /mau đủ 14 mẫu?`, `[AI] [QA-XEM-MW] MW-D · Bộ THIẾU · họp thiếu Chủ trì`, `[AI] [QA-XEM-MW] MW-C+E · Bộ ĐỦ · họp có Chủ trì Lê Văn Full`

## Bộ dữ liệu đã tạo/giữ
- **FULL** → `[Dữ liệu] [QA-XEM-MW] MW-C+E · Bộ ĐỦ · họp có Chủ trì Lê Văn Full` · id=`dd34403add7f11f18c164d1f5202632e` · ingest=REUSE
- **MISS** → `[Dữ liệu] [QA-XEM-MW] MW-D · Bộ THIẾU · họp thiếu Chủ trì` · id=`26642dc4dd8011f18fe76920659a8e4d` · ingest=REUSE

## Trợ lý AI (chat) theo case
| Case | Tên trên hệ thống | Gắn bộ | Ghi chú |
|---|---|---|---|
| **MW-PICKER** | `[QA-XEM-MW] MW-PICKER · /mau đủ 14 mẫu?` | _không_ | Gõ /mau — kỳ vọng đủ mẫu Danh mục (bug L-03 nếu thiếu 6) · reuse |
| **MW-A** | `[QA-XEM-MW] MW-A · Không bộ · Internet OFF · điền đủ` | _không_ | Không gắn bộ; Internet OFF; điền đủ → xuất .docx · reuse |
| **MW-B** | `[QA-XEM-MW] MW-B · Internet ON · thiếu field · cấm tự web` | _không_ | Internet ON nhưng thiếu field → hỏi, không tự nhồi web · reuse |
| **MW-C** | `[QA-XEM-MW] MW-C · Bộ ĐỦ · hỏi xác nhận + [n]` | `[Dữ liệu] [QA-XEM-MW] MW-C+E · Bộ ĐỦ · họp có Chủ trì Lê Văn Full` | Gắn bộ ĐỦ; tự lấy từ kho; hỏi xác nhận; số liệu phải có [n] · reuse |
| **MW-C2** | `[QA-XEM-MW] MW-C2 · Bối cảnh rõ · tôi chủ trì` | `[Dữ liệu] [QA-XEM-MW] MW-C+E · Bộ ĐỦ · họp có Chủ trì Lê Văn Full` | User nói "tôi chủ trì…" → được điền chủ trì = user |
| **MW-D** | `[QA-XEM-MW] MW-D · Bộ THIẾU · phải hỏi Chủ trì` | `[Dữ liệu] [QA-XEM-MW] MW-D · Bộ THIẾU · họp thiếu Chủ trì` | Bộ thiếu Chủ trì → hỏi, không bịa |
| **MW-E** | `[QA-XEM-MW] MW-E · Bộ ĐỦ + Internet ON · ưu tiên kho` | `[Dữ liệu] [QA-XEM-MW] MW-C+E · Bộ ĐỦ · họp có Chủ trì Lê Văn Full` | Internet ON + bộ đủ → bám oracle kho, không tự web |
| **MW-F** | `[QA-XEM-MW] MW-F · Cùng chat · thêm trường chỉ L3` | _không_ | Sau khi có file A, thêm trường → chỉ file xuất đổi; mẫu gốc không đổi |
| **MW-G** | `[QA-XEM-MW] MW-G · Chat mới · /mau + thêm trường` | _không_ | Chat mới bắt buộc /mau lại rồi thêm trường |
| **MW-H** | `[QA-XEM-MW] MW-H · Sửa nội dung VB · không đụng mẫu gốc` | _không_ | Sửa địa điểm/nội dung trong VB; không tuyên bố sửa mẫu gốc |

## Chat tự sinh từ bộ dữ liệu (nếu có)
- `[AI] [QA-XEM-MW] MW-D · Bộ THIẾU · họp thiếu Chủ trì` · id=`267dffc4dd8011f18fe76920659a8e4d`
- `[AI] [QA-XEM-MW] MW-C+E · Bộ ĐỦ · họp có Chủ trì Lê Văn Full` · id=`dd48807cdd7f11f18c164d1f5202632e`

## Cách xem trên UI
1. Đăng nhập bằng tài khoản seed.
2. Vào **Bộ dữ liệu** → lọc tên bắt đầu `[QA-XEM-MW]`.
3. Vào **Trợ lý AI** / phiên gần đây → tìm cùng tiền tố.
4. Tên trên UI có thể có prefix `[AI]` / `[Dữ liệu]` — tìm theo `QA-XEM-MW` + mã case (MW-A…).

> **Không dọn** trong lượt này. Khi xem xong, bảo agent dọn prefix `QA-XEM-MW`.