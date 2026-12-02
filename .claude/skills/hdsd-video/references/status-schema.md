# `output/<ten>.status.json`

Một file trạng thái **mỗi clip** (vd `cong-cu.status.json` cạnh mp4/meta).

## Schema

```json
{
  "clipId": "cong-cu",
  "tts": "pending|done|needs-fix",
  "record": "pending|done|needs-fix",
  "qa": "pending|done|needs-fix",
  "speakerConfirm": {
    "voice": "Thùy Trang",
    "uiLabelOk": true,
    "sampleHeardOk": true,
    "at": "ISO-8601"
  },
  "segments": {
    "01": { "textHash": "sha256:…", "audio": "done|pending|stale" },
    "02": { "textHash": "sha256:…", "audio": "stale" }
  },
  "outputFile": "Huong-dan-cong-cu-v1.mp4",
  "updatedAt": "ISO-8601",
  "notes": "alias-only; không ghi secret"
}
```

| Trường | Nghĩa |
|---|---|
| `tts` / `record` | `pending` · `done` · `needs-fix` |
| `qa` | `pending` · `done` · `needs-fix` · thêm **`approved-script`** khi `hdsd-kich-ban` đã được QA duyệt kịch bản (chưa quay) — `[CẦN XÁC NHẬN]` nếu muốn đổi tên |
| `segments.<id>.textHash` | Hash nội dung `text` (và `voice`/`speed` nếu có) của đoạn trong `segments-*.json` |
| `segments.<id>.audio` | `done` khớp hash · `stale` hash đổi / thiếu mp3 · `pending` chưa TTS |
| `speakerConfirm` | Kết quả cổng giọng Phase 1 |
| `notes` | Ghi chú alias / lý do needs-fix — **không** PII/secret |

## Resume & cache (`K-04`, `K-06`)

1. Phase 0 đọc `status.json` trước; không có → suy từ `output/` rồi **tạo** status.
2. So hash từng segment với `segments-*.json`:
   - Hash **đổi** → đánh `audio: stale`, `tts: needs-fix` (chỉ những đoạn đó).
   - Hash **giữ** → tái dùng mp3, không TTS lại.
3. Feedback QA chỉ đụng clip/segment liên quan → `record`/`tts` = `needs-fix` đúng phạm vi — **không** regenerate cả bộ (`K-06`).
