# `shared/seed-documents/` — tài liệu seed nghiệp vụ (hành chính)

Dùng chung khi **seed / demo / tạo biểu mẫu** cần file có nội dung đọc được.
**Không** nhầm với `shared/upload-fixtures/` (fixture biên · hỏng · bảo mật — `K-02` thăm dò tổng hợp).

## Luật cứng (D-106 · 2026-11-27)

1. Mọi file seed ở đây phải là **văn bản / bảng / sơ đồ hành chính nguyên chất**: tờ trình, báo cáo, giấy mời, thông báo kết luận, quy chế, danh mục TTHC, tiến độ nhiệm vụ…
2. **Cấm** nội dung stub kiểu «QA-AUTOTEST», «test file», «lorem ipsum», PDF 1KB trống chữ, DOCX chỉ có một dòng sample.
3. Tên file và tiêu đề trong file phải **nghiệp vụ** (số/ký hiệu, cơ quan, ngày) — không gắn mã TC vào nội dung văn bản.
4. Tiền tố `QA-AUTOTEST` chỉ dùng cho **tên bản ghi trên hệ** (phiên, thư mục) để dọn (`D-01`), **không** đưa vào nội dung tệp mẫu.
5. Một nguồn sự thật (`D-03`): sửa / sinh lại ở đây; dự án chỉ trỏ path, không giữ bản sao lệch.

## Cấu trúc

```
shared/seed-documents/
├── README.md
├── gen-bieu-mau-files.cjs          ← sinh tệp mẫu Biểu mẫu
└── hanh-chinh/
    ├── README.md
    ├── bieu-mau/                   ← Giấy mời / Kết luận (PDF + DOCX)
    ├── tai-lieu-phien/             ← tài liệu đính kèm phiên họp seed
    └── so-do/                      ← sơ đồ phòng họp
```

```bash
node shared/seed-documents/gen-bieu-mau-files.cjs
```

## Phân biệt nhanh

| Chỗ | Loại dữ liệu | Ví dụ |
|---|---|---|
| `shared/seed-documents/` | Nghiệp vụ / trình bày | Giấy mời CCHC, tờ trình, thông báo kết luận |
| `shared/upload-fixtures/data/` | Thăm dò biên / security | `valid_pdf_1KB.pdf`, `empty_pdf_0B.pdf`, `.exe` |
