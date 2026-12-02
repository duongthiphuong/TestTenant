# Kịch bản quay video hướng dẫn — Lumina

Đối chiếu UI thật trên UAT `https://lumina-qctechnology.ddns.me`.

## Yêu cầu bắt buộc khi quay

Xem chi tiết: [`YEU-CAU-QUAY-VIDEO.md`](./YEU-CAU-QUAY-VIDEO.md)

Tóm tắt:
1. **2 video riêng:** Công cụ trước · AI Studio sau  
2. **Admin** khi quay · **icon chuột** rõ trên hình  
3. Giọng **Thùy Trang** (nữ, miền Bắc)  
4. **Nói đến đâu làm đến đó** — không thao tác trước; không đọc dài nội dung đang dán  
5. Sau kết quả: **xuất Word + mở file** để đối chiếu  
6. Data hành chính thật trong `data/` — không `QA-AUTOTEST`

## File kết quả

| Video | File |
|---|---|
| Công cụ (3 demo) | `output/Huong-dan-Cong-cu.mp4` |
| AI Studio | `output/Huong-dan-AI-Studio.mp4` |

## Kịch bản

| # | File | Menu | Demo |
|---|---|---|---|
| 1 | [01-kich-ban-cong-cu.md](./01-kich-ban-cong-cu.md) | `/cong-cu` | Soạn thảo công văn · Lập PA KT-XH · Viết biên bản họp |
| 2 | [02-kich-ban-ai-studio.md](./02-kich-ban-ai-studio.md) | `/ai-studio` | Tạo ảnh (sửa bôi vàng + giới thiệu) · Tạo slide · HDSD Video · HDSD Nhạc |

## Skill agent

Quy trình chung mọi dự án: `.claude/skills/hdsd-video/SKILL.md`  
Gọi: «quay video Lumina» / `/hdsd-video Lumina` · `ai-studio` · `both`.

## Cách chạy lại

```bash
cd projects/Lumina/docs/kich-ban-video

# 1) TTS Thùy Trang (cần EVERAI_EMAIL / EVERAI_PASSWORD)
node tts-thuy-trang.js segments-cong-cu.json
node tts-thuy-trang.js segments-ai-studio.json

# 2) Quay + ghép (Admin + cursor)
node record-cong-cu.js
node record-ai-studio.js
```

## Cấu trúc thư mục

| Path | Vai trò |
|---|---|
| `YEU-CAU-QUAY-VIDEO.md` | Yêu cầu đã chốt |
| `segments-*.json` | Lời thoại từng cảnh |
| `tts-thuy-trang.js` | Sinh audio EverAI |
| `record-helpers.js` | Admin login + cursor overlay |
| `record-cong-cu.js` / `record-ai-studio.js` | Quay + mux |
| `data/` | File kéo thả khi demo Công cụ |
| `output/` | Audio / raw / mp4 cuối |
