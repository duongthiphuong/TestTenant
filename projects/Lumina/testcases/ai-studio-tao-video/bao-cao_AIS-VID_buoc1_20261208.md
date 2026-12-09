# AIS-VID — Bước 1 (sau duyệt Bước 0)

## Mục tiêu / phạm vi / giả định

- **Mục tiêu:** Bộ TC manual+AI cho `/ai-studio/tao-video` (AIS-VID), 12 nhóm, 3 lớp AUTO/HYBRID/HUMAN.
- **Phạm vi:** UAT; không gồm admin cấu hình system prompt trừ khi case ghi rõ.
- **Giả định:** D-09 còn hiệu lực trừ chỗ gắn `[MÂU THUẪN]` với DOM/locale 2026-12-08; trừ giây khi success.
- **Top 5 rủi ro:** (1) Quota kép giây+lượt (2) L-04 gen fail (3) Upload multiple vs max1 (4) Moderation chưa có (5) Slide PENDING vs GA

## Đầu ra

| File | Mô tả |
|---|---|
| `tc-data/ais-vid-cases.json` | Nguồn case |
| `testcase_ai-studio-tao-video_AIS-VID_20261208.xlsx` | Sheet `AI chạy` + `Manual` |
| `questions_ais-vid_20261208.md` | Câu hỏi Dev/PO |
| `HUONG-DAN-CHAY.md` | Thứ tự AI → người, leave data |
| `step0_discover_AIS-VID_20261208.md` | Spec đã duyệt |

## Ma trận option × nhóm (tóm tắt)

| Option | Case ID tiêu biểu |
|---|---|
| Chế độ tham chiếu / đầu–cuối | FUNC-001..003, 014, 016 |
| Tỉ lệ Tự động/16:9/9:16 | FUNC-004..006, 011, 012 |
| Thời lượng 3–10s | FUNC-007..009, 011, QUOTA-003/008 |
| Upload ảnh/mp4 + biên size | FUNC-013/015, VAL-006..010 |
| Tạo cảnh tiếp theo / 5 phút | SPEC-005/006 |
| Quota giây + mâu thuẫn lượt | QUOTA-001..003 |
| Slide PENDING vs GA | SLIDE-001..004 |

## Tự rà — gap

| Spec | Phủ? |
|---|---|
| C1–C16 controls | Có FUNC/SPEC/UI |
| V1–V12 validation | Có VAL (+ MÂU THUẪN) |
| Q1–Q12 quota | Có QUOTA (reset/IDOR → hỏi) |
| J* job/copy | Có STATE/SPEC |
| M3 moderation | SAFE ghi nhận, không bịa reject |
| Trim UI | SPEC-007 có; có thể Blocked FEATURE |
| DnD upload | Chưa case riêng — gap nhỏ, có thể bổ sung nếu QA yêu cầu |

## Golden set + rubric

Trong `ais-vid-cases.json` → `goldenSet` (14 prompt × ≥3 lần) · `rubric` TB≥3.5, không tiêu chí &lt;2, ≥2 người chấm.
