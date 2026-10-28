# Mẫu văn bản thăm dò (CNH / MAUVB)

Sinh lại: `node projects/Lumina/testdata/mau-vb/_gen-files.js`  
Manifest: `MANIFEST.json`

| File | Mô tả | Case |
|---|---|---|
| `TPL-01-don-gian.docx` | 1 trang, tiêu đề + đoạn + chỗ trống | MAUVB_01…05 |
| `TPL-02-bang.docx` | Bảng 3 cột + danh sách đánh số | MAUVB_04, B6 |
| `TPL-03-nhieu-trang.docx` | ≥3 trang, header+logo, footer số trang | Charter A, MAUVB_13 (Đề xuất) |
| `TPL-BAD.txt-as-docx.docx` | Đuôi docx nhưng nội dung text | MAUVB_09 |
| `TPL-BAD-0byte.docx` | 0 byte | MAUVB_10 |
| `TPL-BAD-fake.exe` | Sai định dạng | MAUVB_09 |
| `YEU-CAU-DAI-1500.txt` | Chuỗi ≥1500 ký tự | MAUVB_07 |

Fixture hỏi đáp: `../cnh-fixture/` (`DOC-CNH-01.txt`, `DOC-CNH-02.docx`, `CAU-HOI.md`).

Tiền tố trên hệ thống khi upload: `QA-AUTOTEST-MAUVB-*` / `QA-AUTOTEST-CNH-*`.
