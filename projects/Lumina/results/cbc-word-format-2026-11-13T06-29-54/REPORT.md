# Probe CBC — Soạn báo cáo công tác → tải Word

**URL:** `https://lumina-qctechnology.ddns.me`  
**Tool:** Soạn báo cáo công tác  
**Tài khoản:** user (alias)  
**Thời điểm:** 2026-11-13  
**Evidence:** `evidence/02-result-ui.png` · `03-word-text.txt` · `Soạn báo cáo công tác.docx`

## Kết luận (Potential Failure)

**Có — nghi Application Bug.** File Word (và panel Kết quả) **không** phải văn bản báo cáo hành chính sạch.

### Thực tế quan sát được

1. **Lộ chuỗi suy nghĩ / meta của model (tiếng Anh)** vào kết quả và vào `.docx`, ví dụ:
   - `The user wants a work report…`
   - `Format: auto → văn bản Markdown`
   - `Let's write.` / `Header:` / `Then sections.`
2. Phần báo cáo tiếng Việt có tiêu đề `BÁO CÁO CÔNG TÁC QUÝ III NĂM 2026` nhưng bị **trộn** với meta trên.
3. Nút **Word** xuất đúng nội dung panel (kể cả phần meta) — không phải chỉ lệch preview.

### Mong đợi (hợp lý nghiệp vụ)

- Panel Kết quả / file Word chỉ chứa **nội dung báo cáo** (tiêu đề, mục, bảng, nơi nhận…).
- Không lộ prompt nội bộ, kế hoạch soạn thảo, hay chỉ dẫn markdown của model.

### Không chấm

- Độ «đúng nội dung AI» / ngưỡng tỉ lệ (Q-LUM-33 chưa chốt).
- Quốc hiệu/tiêu ngữ pháp lý từ trí nhớ — lần này lỗi đã đủ rõ ở lộ CoT + không phải file báo cáo sạch.

## Phân loại đề xuất (analyze-failure)

`Application Bug` · evidence **strong** · chưa log ADO (chờ QA xác nhận cổng H-02).
