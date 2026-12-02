Quay / tái sản xuất video hướng dẫn sử dụng (HDSD) — **mọi dự án** trong kho.

**Đọc `.claude/skills/hdsd-video/SKILL.md` và làm theo đúng từng phase.**

Thứ tự ưu tiên: **YEU-CAU dự án > skill > mặc định kho** — ghi rõ file đang theo.  
Checklist mã luật: `references/checklist.md`.

Tham số: `<DuAn>` bắt buộc · thêm tên clip / `both` / `tts=…` / `init`.

Không bỏ qua:

- **Phase 0** — đúng dự án; resume qua `output/<ten>.status.json` (fallback liệt kê `output/`).
- **Phase 1** — confirm giọng (UI + nghe mẫu) → ghi `speakerConfirm`; Google chặn → Chrome CDP.
- **Phase 2** — chuột rõ + đi từ từ vừa phải (`K-09`/`K-22`); gõ từng ký tự (`K-23`); thông số/lỗi trong `references/record-defaults.md`; selector fail → DỪNG clip, không bỏ cảnh.
- **Phase 3** — `scripts/verify-output.js` (ffprobe · duration · frames) trước bàn giao; sửa gia tăng (`K-06`).
