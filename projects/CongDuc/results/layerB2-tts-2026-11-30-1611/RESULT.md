# B2 — TTS · 2026-11-30

**Câu hỏi:** TTS có bị **503** khi nhiều luồng không?

| | |
|---|---|
| Host | `https://devicecongduclangson.ddns.net` |
| API | `GET /v1/recognitions/{session_id}/tts?kind=confirm\|name` |
| Cách làm | Seed recognition `named` → bắn TTS liên tục 1 → 5 → 10 luồng (hold 90s) |
| Evidence | `summary.json` · `console.txt` · `b2-tts.js` · `run-meta.json` |

## Kết quả

| Luồng | Số request | Lỗi | 503? | p50 | rps |
|---|---:|---:|---|---:|---:|
| 1 | 1539 | 0 | **Không** | 57 ms | ~17 |
| 5 | 8047 | 0 | **Không** | 55 ms | ~89 |
| 10 | 15706 | 0 | **Không** | 56 ms | ~174 |

## Kết luận ngắn

- **TTS không gặp 503** ở 1 / 5 / 10 luồng (cùng 1 chứng chỉ).
- TTS rất nhanh (~55 ms), khác hẳn recognition (B1: chậm + 503 ở 10 luồng).
- 503 lúc trước gắn với **nhận dạng giọng nói**, không phải tải file TTS.
