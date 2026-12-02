# Pack chuẩn `docs/kich-ban-video/`

Áp khi `init` hoặc dự án mới muốn quay TTS + Playwright. Dự án đã có HD dạng khác (vd quay tay) **không bắt buộc** chuyển hết — chỉ dựng pack khi user gọi.

**Thứ tự ưu tiên:** YEU-CAU dự án > skill `hdsd-video` > mặc định kho. Ghi rõ file đang theo.

```
projects/<DuAn>/docs/kich-ban-video/
├── README.md                 # mục lục clip + lệnh chạy
├── YEU-CAU-QUAY-VIDEO.md     # từ YEU-CAU-template.md
├── 01-kich-ban-<ten>.md      # từ kich-ban-template.md
├── 02-kich-ban-….md
├── segments-<ten>.json       # theo segments-schema.md
├── tts-thuy-trang.js         # hoặc wrapper TTS chung
├── record-helpers.js
├── record-<ten>.js
├── data/
└── output/
    ├── Huong-dan-<ten>-v1.mp4
    ├── <ten>.status.json     # theo status-schema.md
    ├── _verify-frames/       # tạm — có thể gitignore
    └── archive/              # bản v cũ khi tăng phiên bản
```

## Quy ước tên file xuất & phiên bản (`K-14`)

| Quy ước | Ví dụ |
|---|---|
| Tên | `Huong-dan-<ten>-vN.mp4` (`ten` khớp id clip) |
| Tăng `v` | Khi **giao diện hệ thống đổi** (không tăng chỉ vì re-take cùng UI) |
| Bản cũ | Chuyển vào `output/archive/` trước khi ghi bản mới |

Alias không version (vd `Huong-dan-Cong-cu.mp4`) chỉ giữ nếu YEU-CAU dự án ghi rõ — mặc định kho dùng `-vN`.

## Tối thiểu trong `YEU-CAU-QUAY-VIDEO.md`

Dùng stub đủ 6 mục: [YEU-CAU-template.md](YEU-CAU-template.md).

1. Danh sách video (tên file xuất · menu/route · phạm vi demo / không demo)
2. Tài khoản / vai quay (alias → `account.md`)
3. Giọng + tốc độ (nếu TTS)
4. Luật chuột / sync thoại
5. Luật data trên hình + cleanup sau quay
6. Cấm/cho phép tải file, mở app ngoài trong clip

## Template & schema (sinh khi `init`)

| File | Nguồn |
|---|---|
| `YEU-CAU-QUAY-VIDEO.md` | [YEU-CAU-template.md](YEU-CAU-template.md) |
| `01-kich-ban-<ten>.md` | [kich-ban-template.md](kich-ban-template.md) |
| `segments-<ten>.json` | [segments-schema.md](segments-schema.md) |
| `output/<ten>.status.json` | [status-schema.md](status-schema.md) |

## Sao chép từ dự án khác

- Được: helpers TTS, overlay chuột, mux, wait-EverAI CDP, `verify-output.js`.
- Không được: copy nguyên kịch bản/route/demo rồi chỉ find-replace tên dự án.
- Ghi chú nguồn helper trong README pack.

## Verify đầu ra (`K-21`)

```bash
node .claude/skills/hdsd-video/scripts/verify-output.js \
  --mp4 projects/<DuAn>/docs/kich-ban-video/output/Huong-dan-<ten>-v1.mp4 \
  --audio-dir projects/<DuAn>/docs/kich-ban-video/output \
  --audio-glob "<ten>-*.mp3"
```

Vị trí script (đã chốt): **trong skill** `.claude/skills/hdsd-video/scripts/` (giống `log-bug/scripts/`).
