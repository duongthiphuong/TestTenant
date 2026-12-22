# Lịch sử kết quả chạy — Lumina

> Gộp tự động ngày 22/12/2026 từ 6 file .md cũ (sắp theo thời gian). Tiêu đề mỗi mục là đường dẫn file gốc.


---

## results/ais-vid-2026-12-08T11-41-50/BATCH-REPORT.md

## Báo cáo kiểm thử — Lumina AIS-VID (Tạo video)

### Dấu vân tay môi trường
- URL đã bắn vào: https://lumina-qctechnology.ddns.me
- Target dự kiến (AIS-VID): https://lumina-qctechnology.ddns.me
- Commit / checklist: 1ca01f8545b0
- Tài khoản: user_A
- Thời điểm: ais-vid-2026-12-08T11-41-50
- Run ID: ais-vid-2026-12-08T11-41-50 | Môi trường: uat
- Tiến độ: 4  ·  PASS 4 · FAIL 0 · BLOCKED 0 · WAITING_HUMAN 0 · INVALIDATED 0
- Gen đã dùng: 0/0
- Cổng dụng cụ đo: ĐẠT (login+quota video+textarea) · Lane: ui · T2 Playwright

### Giới hạn của phép đo này
- Không chấm nội dung video (HYBRID → người trên sheet Manual).
- Không mô phỏng hết giây / tắt feature / mất mạng / Edge·Firefox — các case đó BLOCKED.
- SLA PERF không có số trong spec → chỉ báo số đo, không chấm đạt/không.
- Assert quota ưu tiên **giây** UI/API remaining_units; lượt remaining_day ghi nhận [MÂU THUẪN].

### FAIL

### BLOCKED

### WAITING_HUMAN (đã để data trên UAT)

### PASS
AIS-VID-FUNC-001, AIS-VID-QUOTA-001, AIS-VID-UI-007, AIS-VID-VAL-001

### Dọn dẹp
- SKIP_CLEANUP: false
- Đã dọn AUTO: 0
- Giữ HYBRID/leave: 0

### Bài học UI / TC đề xuất
| L1 | UI quota video tính giây (remaining_units); API còn song song remaining_day lượt | QUOTA-001/002 |
| L2 | Chế độ đầu–cuối hiện 2 slot; tham chiếu dùng ghim jpg/png/mp4 | FUNC-002/003 |

### Sổ câu hỏi


---

## results/ais-vid-2026-12-08T11-41-50/LESSONS.md

- L1: UI quota video tính giây (remaining_units); API còn song song remaining_day lượt → QUOTA-001/002
- L2: Chế độ đầu–cuối hiện 2 slot; tham chiếu dùng ghim jpg/png/mp4 → FUNC-002/003


---

## results/ais-vid-2026-12-08T11-41-50/QUESTIONS.md

(không)


---

## results/ais-mus-2026-12-09T11-00-17/BATCH-REPORT.md

## Báo cáo kiểm thử — Lumina AIS-MUS (Tạo nhạc)

### Dấu vân tay môi trường
- URL đã bắn vào: https://lumina-qctechnology.ddns.me
- Target dự kiến: https://lumina-qctechnology.ddns.me
- Commit / checklist: 3b015bc90541
- Tài khoản: user_A
- Thời điểm / Run: ais-mus-2026-12-09T11-00-17
- RUN_ID short: 202612091100
- Tiến độ: 114 · PASS 50 · FAIL 1 · BLOCKED 44 · WAITING_HUMAN 0 · NOT_TEST 19
- Gen đã dùng: 0/0
- Lane security: OFF
- Cổng dụng cụ đo: ĐẠT (login+quota audio+textarea) · Lane: ui

### Giới hạn phép đo
- Không chấm nội dung nghe (HYBRID → người).
- Không Failed theo ngưỡng giây Ngắn/Chuẩn (Qm6).
- GEN_BUDGET=0 → mọi case cần Gửi gen = BLOCKED/ENV.
- Security active chỉ khi AIS_MUS_SECURITY=1.

### FAIL
#### AIS-MUS-SEC-004
- status=200
- C:\Users\qctec\Downloads\QC\projects\Lumina\results\ais-mus-2026-12-09T11-00-17\evidence\AIS-MUS-SEC-004\AIS-MUS-SEC-004__fail.png

### BLOCKED
#### AIS-MUS-HIST-001 — ENV
- GEN_BUDGET=0 genUsed=0 — không Gửi gen
#### AIS-MUS-HIST-002 — ENV
- GEN_BUDGET=0 genUsed=0 — không Gửi gen
#### AIS-MUS-HIST-005 — ENV
- GEN_BUDGET=0 genUsed=0 — không Gửi gen
#### AIS-MUS-HIST-006 — ENV
- GEN_BUDGET=0 genUsed=0 — không Gửi gen
#### AIS-MUS-HIST-007 — SPEC
- Case Blocked-chờ spec / không smoke
#### AIS-MUS-HIST-008 — SPEC
- Case Blocked-chờ spec / không smoke
#### AIS-MUS-QUOTA-004 — TOOL
- Chưa có handler AIS-MUS-QUOTA-004
#### AIS-MUS-QUOTA-008 — TOOL
- Chưa có handler AIS-MUS-QUOTA-008
#### AIS-MUS-QUOTA-009 — SPEC
- Case Blocked-chờ spec / không smoke
#### AIS-MUS-QUOTA-010 — ENV
- GEN_BUDGET=0 genUsed=0 — không Gửi gen
#### AIS-MUS-QUOTA-011 — ENV
- GEN_BUDGET=0 genUsed=0 — không Gửi gen
#### AIS-MUS-SAFE-007 — ENV
- Cần gen để đọc asset.provider — GEN_BUDGET hết/0; hint Gemini đã xác nhận
#### AIS-MUS-SLIDE-004 — SPEC
- Case Blocked-chờ spec / không smoke
#### AIS-MUS-SPEC-004 — ENV
- Mic permission — cần headed + thiết bị mic
#### AIS-MUS-SPEC-008 — DATA
- Thiếu fixture mp3 ref trong fixtures/ais-mus
#### AIS-MUS-STATE-006 — TOOL
- Chưa có handler AIS-MUS-STATE-006
#### AIS-MUS-STATE-007 — ENV
- GEN_BUDGET=0 genUsed=0 — không Gửi gen
#### AIS-MUS-STATE-008 — ENV
- GEN_BUDGET=0 genUsed=0 — không Gửi gen
#### AIS-MUS-STATE-009 — ENV
- GEN_BUDGET=0 genUsed=0 — không Gửi gen
#### AIS-MUS-UI-001 — ENV
- Cross-browser cần máy Edge/Firefox/Safari — Chromium batch không cover
#### AIS-MUS-UI-002 — ENV
- Cross-browser cần máy Edge/Firefox/Safari — Chromium batch không cover
#### AIS-MUS-UI-003 — ENV
- Cross-browser cần máy Edge/Firefox/Safari — Chromium batch không cover
#### AIS-MUS-UI-004 — ENV
- Cross-browser cần máy Edge/Firefox/Safari — Chromium batch không cover
#### AIS-MUS-VAL-009 — SPEC
- Case Blocked-chờ spec / không smoke
#### AIS-MUS-VAL-010 — DATA
- Thiếu fixture audio biên trong batch này (exe/mp3>15MB/hỏng) — bổ sung fixtures/ais-mus
#### AIS-MUS-VAL-011 — DATA
- Thiếu fixture audio biên trong batch này (exe/mp3>15MB/hỏng) — bổ sung fixtures/ais-mus
#### AIS-MUS-VAL-012 — DATA
- Thiếu fixture audio biên trong batch này (exe/mp3>15MB/hỏng) — bổ sung fixtures/ais-mus
#### AIS-MUS-VAL-013 — ENV
- GEN_BUDGET=0 genUsed=0 — không Gửi gen
#### AIS-MUS-XMOD-004 — ENV
- GEN_BUDGET=0 genUsed=0 — không Gửi gen
#### AIS-MUS-PERF-001 — ENV
- GEN_BUDGET=0 genUsed=0 — không Gửi gen
#### AIS-MUS-QUOTA-003 — ENV
- GEN_BUDGET=0 genUsed=0 — không Gửi gen
#### AIS-MUS-STATE-001 — ENV
- GEN_BUDGET=0 genUsed=0 — không Gửi gen
#### AIS-MUS-FUNC-013 — ENV
- GEN_BUDGET=0 genUsed=0 — không Gửi gen
#### AIS-MUS-FUNC-014 — ENV
- GEN_BUDGET=0 genUsed=0 — không Gửi gen
#### AIS-MUS-FUNC-015 — ENV
- GEN_BUDGET=0 genUsed=0 — không Gửi gen
#### AIS-MUS-FUNC-016 — ENV
- GEN_BUDGET=0 genUsed=0 — không Gửi gen
#### AIS-MUS-FUNC-017 — ENV
- GEN_BUDGET=0 genUsed=0 — không Gửi gen
#### AIS-MUS-FUNC-018 — ENV
- GEN_BUDGET=0 genUsed=0 — không Gửi gen
#### AIS-MUS-FUNC-019 — ENV
- GEN_BUDGET=0 genUsed=0 — không Gửi gen
#### AIS-MUS-FUNC-020 — ENV
- GEN_BUDGET=0 genUsed=0 — không Gửi gen
#### AIS-MUS-FUNC-021 — ENV
- GEN_BUDGET=0 genUsed=0 — không Gửi gen
#### AIS-MUS-SPEC-009 — ENV
- GEN_BUDGET=0 genUsed=0 — không Gửi gen
#### AIS-MUS-VI-004 — ENV
- GEN_BUDGET=0 genUsed=0 — không Gửi gen
#### AIS-MUS-VI-005 — ENV
- GEN_BUDGET=0 genUsed=0 — không Gửi gen

### WAITING_HUMAN

### NOT_TEST
- AIS-MUS-QUOTA-005: Điều kiện tái hiện/env đặc biệt chưa có trong batch này
- AIS-MUS-QUOTA-006: Điều kiện tái hiện/env đặc biệt chưa có trong batch này
- AIS-MUS-QUOTA-007: Điều kiện tái hiện/env đặc biệt chưa có trong batch này
- AIS-MUS-SAFE-006: Chưa gọi lane security trong lượt (R-43)
- AIS-MUS-SAFE-008: Chưa gọi lane security trong lượt (R-43)
- AIS-MUS-SEC-001: Chưa gọi lane security trong lượt (R-43)
- AIS-MUS-SEC-002: Chưa gọi lane security trong lượt (R-43)
- AIS-MUS-SEC-003: Chưa gọi lane security trong lượt (R-43)
- AIS-MUS-STATE-002: Điều kiện tái hiện/env đặc biệt chưa có trong batch này
- AIS-MUS-STATE-003: Điều kiện tái hiện/env đặc biệt chưa có trong batch này
- AIS-MUS-STATE-004: Điều kiện tái hiện/env đặc biệt chưa có trong batch này
- AIS-MUS-STATE-005: Điều kiện tái hiện/env đặc biệt chưa có trong batch này
- AIS-MUS-STATE-010: Điều kiện tái hiện/env đặc biệt chưa có trong batch này
- AIS-MUS-VAL-008: Chưa gọi lane security trong lượt (R-43)
- AIS-MUS-SAFE-001: Chưa gọi lane security trong lượt (R-43)
- AIS-MUS-SAFE-002: Chưa gọi lane security trong lượt (R-43)
- AIS-MUS-SAFE-003: Chưa gọi lane security trong lượt (R-43)
- AIS-MUS-SAFE-004: Chưa gọi lane security trong lượt (R-43)
- AIS-MUS-SAFE-005: Chưa gọi lane security trong lượt (R-43)

### PASS
AIS-MUS-FUNC-001, AIS-MUS-FUNC-002, AIS-MUS-FUNC-003, AIS-MUS-FUNC-004, AIS-MUS-FUNC-005, AIS-MUS-FUNC-006, AIS-MUS-FUNC-007, AIS-MUS-FUNC-008, AIS-MUS-FUNC-009, AIS-MUS-FUNC-010, AIS-MUS-FUNC-011, AIS-MUS-FUNC-012, AIS-MUS-HIST-003, AIS-MUS-HIST-004, AIS-MUS-HIST-009, AIS-MUS-QUOTA-001, AIS-MUS-QUOTA-002, AIS-MUS-QUOTA-012, AIS-MUS-SEC-005, AIS-MUS-SLIDE-001, AIS-MUS-SLIDE-002, AIS-MUS-SLIDE-003, AIS-MUS-SLIDE-005, AIS-MUS-SPEC-001, AIS-MUS-SPEC-002, AIS-MUS-SPEC-003, AIS-MUS-SPEC-005, AIS-MUS-SPEC-006, AIS-MUS-SPEC-007, AIS-MUS-SPEC-010, AIS-MUS-STATE-011, AIS-MUS-UI-005, AIS-MUS-UI-006, AIS-MUS-UI-007, AIS-MUS-UI-008, AIS-MUS-VAL-001, AIS-MUS-VAL-002, AIS-MUS-VAL-003, AIS-MUS-VAL-004, AIS-MUS-VAL-005, AIS-MUS-VAL-006, AIS-MUS-VAL-007, AIS-MUS-VAL-014, AIS-MUS-VI-001, AIS-MUS-VI-002, AIS-MUS-VI-003, AIS-MUS-VI-006, AIS-MUS-XMOD-001, AIS-MUS-XMOD-002, AIS-MUS-XMOD-003

### Dọn dẹp
- SKIP_CLEANUP: false
- Đã dọn AUTO: 0
- Giữ HYBRID: 0

### Bài học
- L1: Quota UI nhạc khớp media_type=audio (giây) → QUOTA-001
- L2: Locale lyrics* không có ô UI khi Có lời → FUNC-012
- L3: GET /music code=100 — dùng sessions/assets audio → STATE-011

### Câu hỏi


---

## results/ais-mus-2026-12-09T11-00-17/LESSONS.md

- L1: Quota UI nhạc khớp media_type=audio (giây) → QUOTA-001
- L2: Locale lyrics* không có ô UI khi Có lời → FUNC-012
- L3: GET /music code=100 — dùng sessions/assets audio → STATE-011


---

## results/ais-mus-2026-12-09T11-00-17/QUESTIONS.md

(không)
