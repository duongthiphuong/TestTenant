Quay / tái sản xuất video hướng dẫn sử dụng (HDSD) — **mọi dự án** trong kho.

**Đọc `.claude/skills/hdsd-video/SKILL.md` và làm theo đúng từng phase.**

Thứ tự ưu tiên: **YEU-CAU dự án > skill > mặc định kho** — ghi rõ file đang theo.  
Checklist mã luật: `references/checklist.md`.

Tham số: `<DuAn>` bắt buộc · thêm tên clip / `both` / `tts=…` / `init`.

Không bỏ qua:

- **Phase 0** — đúng dự án; resume qua `output/<ten>.status.json` (fallback liệt kê `output/`).
- **K-25** — chỉ quay khi kịch bản đã duyệt (`S-06`) **và** PASS độ sâu `S-07` (`hdsd-kich-ban/references/do-sau-gioi-thieu.md`).
- **Phase 1** — confirm giọng (UI + nghe mẫu) → ghi `speakerConfirm`; Google chặn → Chrome CDP.
- **Phase 2** — overlay chuột rõ + ẩn cursor OS (`K-09`); chuột từ từ (`K-22`); gõ từng ký tự (`K-23`); nhịp không nhanh (`K-24`); thông số/lỗi trong `references/record-defaults.md`; selector fail → DỪNG clip, không bỏ cảnh.
- **Phase 3** — `scripts/verify-output.js` (ffprobe · duration · frames · thấy chuột) trước bàn giao; sửa gia tăng (`K-06`).
