# Báo cáo Bước 1 — AIS-MUS Tạo nhạc · 2026-12-09

## 1. Mục tiêu / phạm vi / giả định / top rủi ro

**Mục tiêu:** Bộ TC đo UI, validation, quota giây (`audio`), job/lịch sử, an toàn (đo hành vi), đặc thù (đũa/mic/mẫu/ref), liên module, slide PENDING/GA.  
**Phạm vi:** `/ai-studio` + `/ai-studio/tao-nhac` + API liên quan.  
**Giả định tạm (không dùng làm Pass cứng):** A1 assert quota theo `audio`; A2 tải mp3; A3 không ô lyrics riêng; A4 trừ giây khi success (số giây chưa biết).  
**Top rủi ro:** nhầm `music`/`audio` · thiếu số giây Ngắn/Chuẩn · `GET /music` code 100 · moderation không copy · race tab.

## 2. Sản phẩm

| File | Nội dung |
|---|---|
| `tc-data/ais-mus-cases.json` | **114** case (sau Jordan tất cả #1–#18) + golden 15 + rubric + questions + matrix |
| `testcase_ai-studio-tao-nhac_AIS-MUS_20261209.xlsx` | Sheet AI + Manual (+ cột Loại kiểm / Automation / Ghi chú) |
| `review_jordan_AIS-MUS_20261209.md` | Review đã áp dụng |
| `step0_discover_AIS-MUS_20261209.md` | Spec Bước 0 |
| `questions_ais-mus_20261209.md` | Câu hỏi Dev/PO |

## 3. Bao phủ theo nhóm (tối thiểu)

| Nhóm | Số | ≥ min |
|---|---:|---|
| 1 FUNC+PW | 21 | 15 |
| 2 VAL | 14 | 12 |
| 3 VI | 6 | 6 |
| 4 QUOTA | 12 | 10 |
| 5 STATE | 11 | 10 |
| 6 HIST | 9 | 8 |
| 7 SAFE | 8 | 8 |
| 8 SPEC | 10 | 8 |
| 9 UI | 8 | 8 |
| 10 PERF/SEC | 6 | 6 |
| 11 XMOD | 4 | 4 |
| 12 SLIDE | 5 | 5 |
| **Tổng** | **114** | |

## 4. Ma trận option × ID (rút)

Chi tiết trong JSON `coverageMatrix`. Rút:

- **Không lời:** FUNC-001, 013, 016, 017, VI-005  
- **Có lời:** FUNC-007, 012, 014, 015, 018, VI-004  
- **Ngắn / Chuẩn:** FUNC-008/014/016 · FUNC-002/013/015/017/018  
- **Genre mẫu:** Lofi/Pop/Ballad/Jazz/Nhạc phim/V-Pop + list đủ FUNC-004  
- **Mood mẫu:** Êm dịu/Vui/Buồn/Tự động/Hùng tráng/Lãng mạn + list FUNC-005  
- **[MÂU THUẪN]:** FUNC-012, QUOTA-002, STATE-011, HIST-003, SAFE-007, SLIDE-*

## 5. Golden set + rubric

14 prompt × ≥3 lần (G01–G14) trong JSON. Rubric 1–5: Bám prompt · Đúng option · KT kỹ thuật · Chữ VI · An toàn. Pass lần: TB≥3.5 và không tiêu chí &lt;2; ≥2 người chấm.

## 6. Automation đề xuất

- POM: radios + textarea + aria Gửi/Tối ưu/Mic/Đính kèm + file audio.  
- Fixture login; mock quota biên; assert `mime=audio/mpeg`, delta `quota?media_type=audio`, FormData `POST /music`.  
- Không Pass nội dung nghe bằng AUTO. Cleanup `QA-AUTOTEST` (`D-01`).

## 7. Tự rà — gap còn lại

| Gap | Xử lý |
|---|---|
| Đủ tổ hợp 15×7 genre×mood | Đại diện pairwise + FUNC-004/005 list; không nổ số case |
| Q9 timezone | QUOTA-009 BLOCKED |
| M3 moderation copy | SAFE đo hành vi |
| V8 placeholder `[..]` | VAL-009 BLOCKED |
| H5/H7 xóa & empty | HIST-007/008 BLOCKED |
| Số giây Ngắn/Chuẩn | Chỉ ghi delta đến khi Dev trả lời |

## 8. Cổng tiếp

Jordan review / QA chọn sửa theo `H-01` trước khi coi bộ TC chốt chạy rộng.  
Chạy gen thật chỉ khi còn quota và có kế hoạch cleanup.
