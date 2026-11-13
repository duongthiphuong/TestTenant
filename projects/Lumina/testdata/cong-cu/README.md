# Testdata — Công cụ (`/cong-cu`)

Sinh lại: `node projects/Lumina/testdata/cong-cu/_gen-files.js`  
Manifest: `MANIFEST.json` · Gợi ý ý chính (chưa chấm %): `GOLD-STUB.json` (Q-LUM-33)

**Luật QA (D-05):** mỗi case chạy tool phải lấy file/paste từ folder này; **mix đủ** mức độ × định dạng (không random một tổ hợp); kiểm Lịch sử sau chạy.

Tiền tố trên hệ thống: `QA-AUTOTEST-CC-*`.

---

## File dùng kéo thả / upload

| File | Mô tả | Dùng cho |
|---|---|---|
| `CC-CV-01.docx` | Công văn hành chính ngắn (NĐ 30 nhắc trong nội dung) | Tóm tắt / soạn / trả lời / chính tả… |
| `CC-BC-01.docx` | Báo cáo tháng có mục I–III | Phân tích / báo cáo |
| `CC-BANG-01.docx` | Bảng số liệu 4 cột | Phân tích dữ liệu & tạo báo cáo |
| `CC-SO-LIEU-01.csv` | Cùng số liệu dạng CSV | Tool nhận bảng (nếu UI chấp nhận) |
| `CC-SO-LIEU-01.xlsx` | Cùng số liệu Excel | Phân tích dữ liệu & tạo báo cáo (CCA) |
| `CC-BAD-0byte.docx` | 0 byte | Negative |
| `CC-BAD.txt-as-docx.docx` | Đuôi docx nhưng text | Negative |
| `CC-BAD-fake.exe` | Sai định dạng | Negative |

## File dùng copy-paste

| File | Mô tả |
|---|---|
| `PASTE-CV-01.txt` | Cùng nội dung công văn — mở file, Ctrl+A, Ctrl+C, dán vào tool |
| `PASTE-BC-01.txt` | Nội dung báo cáo |
| `PASTE-SOAN-01.txt` | Yêu cầu soạn thảo |
| `PASTE-TRALOI-01.txt` | Công văn đến + ý trả lời |
| `PASTE-CHINHTA-01.txt` | Văn bản thiếu dấu / thiếu thể thức (CCK) |
| `PASTE-CHUANHOA-01.txt` | Văn nói / thiếu hành chính (CCP) |
| `PASTE-BIENDICH-01.txt` | Đoạn hành chính ngắn để dịch (CCD) |
| `PASTE-TACDONG-01.txt` | Dự thảo chính sách mẫu (CTS) |
| `PASTE-GOPY-01.txt` | Góc nhìn góp ý (CGY — ô textarea, không thay file) |
| `PASTE-LONG-01.txt` | Văn bản dài (~40 đoạn) |
| `PASTE-EMPTY.txt` | Rỗng |
| `PASTE-SCRIPT.txt` | Chuỗi thăm dò `<script>` |

## Ma trận cấu hình — Tóm tắt công văn (mẫu)

Mức độ: `Tự động` · `Ngắn gọn` · `Trung bình` · `Chi tiết`  
Định dạng: `Tự động` · `Danh sách` · `Bảng` · `Đoạn văn`

→ **16** tổ hợp × **2** nguồn (file `CC-CV-01.docx` | paste `PASTE-CV-01.txt`) = **32** lần chạy tối thiểu cho tool này, cộng kiểm Lịch sử.

Tool khác: lập ma trận theo đúng control trên form (Q-LUM-34), vẫn **mix đủ**, không random.
