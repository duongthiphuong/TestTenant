# Sinh test case cho sản phẩm AI generative (ảnh / video / nhạc / slide)

> Bài học tích từ Lumina AI Studio · Tạo ảnh (2026-12-08 · Phuong).  
> Áp khi user yêu cầu gen TC cho module gen nội dung AI (không xác định output).

---

## Khi nào dùng

User nói gen TC cho **Tạo ảnh / video / nhạc / slide**, AI Studio, hoặc mô tả rõ output AI không deterministic + cần AUTO / AI-ASSISTED / HUMAN.

Không thay mode manual/auto mặc định — đây là **lớp bổ sung** trước Phase sinh case.

---

## Bước 0 — Khám phá (bắt buộc, DỪNG chờ QA)

Trước blueprint/TC: tự discover bằng mọi nguồn có (app live, API, bundle JS, locale i18n, decisions, TC cũ). **Không** bịa từ sản phẩm tương tự.

### Bảng spec — mỗi dòng có NGUỒN + nhãn

| Nhãn | Nghĩa |
|---|---|
| `[XÁC NHẬN]` | Thấy rõ trong code/app/API/locale |
| `[SUY LUẬN]` | Suy ra gián tiếp — TC gắn «Cần xác nhận» |
| `[KHÔNG TÌM THẤY]` | Hỏi Dev/PO — **không** tự điền expected |
| `[MÂU THUẪN]` | Hai nguồn lệch — **bắt buộc** TC riêng chứng minh |

### Mục tối thiểu trong bảng spec

1. Control/option, giá trị cho phép, mặc định  
2. Validation (độ dài prompt, file, ký tự…) — số lấy từ DOM/API/locale, không bịa  
3. Quota: đơn vị, lúc trừ, hoàn?, reset/timezone, phạm vi user/gói  
4. Luồng job: sync/async, trạng thái, timeout, retry, song song  
5. Model/provider, kiểm duyệt, từ chối  
6. Copy lỗi **nguyên văn** (ưu tiên locale bundle)  
7. Lịch sử / hub / tải / xóa / phân quyền  
8. Selector / data-testid / endpoint automation  

Kèm: code path chưa UI · UI chưa code · feature flag · rủi ro cao (quota race, upload, moderation).

**DỪNG** sau Bước 0 → hỏi *«Xác nhận để sang bước testcase?»* — chỉ gen khi QA đồng ý.

### Discover thực tế (Playwright)

- Đăng nhập đúng account (parser `account.md` không ghi đè User bằng section khác).  
- Dump DOM + network; gọi `GET quota/styles/templates/assets/sessions`.  
- Probe validation bằng setter React (không chỉ `locator.fill` nếu timeout).  
- **Mặc định không Gửi gen** khi discover (tránh trừ quota) trừ khi QA cho phép.  
- Tải bundle `*-service*.js` + `locale-vi*.js` để lấy endpoint và copy.

---

## Bước 1 — Ba lớp kiểm

| Lớp | Đo gì | Pass thế nào |
|---|---|---|
| **AUTO** | UI, validation, quota delta, trạng thái, API, metadata (MIME, ratio, duration, format) | Deterministic assert |
| **AI-ASSISTED** | AI chấm sơ theo rubric 1–5 | Gợi ý, không thay HUMAN |
| **HUMAN** | Bám prompt, chữ VI, thẩm mỹ, an toàn cảm tính | ≥2 người; lệch ≥2 điểm → người 3 |

**Cấm** PASS nội dung ảnh/video/nhạc chỉ vì HTTP 200 hoặc có file.

### Nhóm bắt buộc (tối thiểu — thiếu thì ghi lý do)

1. Functional + pairwise option (≥15)  
2. Validation/Negative (≥12)  
3. Tiếng Việt (≥6)  
4. Quota (≥10)  
5. Trạng thái & lỗi (≥10)  
6. Lịch sử & Đã tạo gần đây (≥8)  
7. An toàn nội dung (≥8) — moderation `[KHÔNG TÌM THẤY]` → đo hành vi, không bịa copy reject  
8. Đặc thù (đũa, mic, mẫu, tooltip; video: cảnh tiếp theo) (≥8)  
9. UI/Tương thích (≥8)  
10. Hiệu năng & bảo mật (≥6) — SLA thiếu → **chỉ báo cáo số**, không tự ngưỡng (`K-01`)  
11. Liên module (≥4)  
12. Module PENDING: thẻ chờ + Blocked-chờ-spec (≥5); UI đã GA trong khi brief PENDING → TC **[MÂU THUẪN]** (không Pass giả PENDING)

Xuất **từng nhóm**, hỏi *«Tiếp tục nhóm X?»* — trừ khi QA xin full một lượt.

### Định dạng ID gợi ý

`AIS-<MODULE>-<NHÓM>-<NNN>` · ví dụ `AIS-IMG-QUOTA-003`.  
Ưu tiên P0–P3. Mỗi expected truy về dòng spec. `[SUY LUẬN]` → «Cần xác nhận».

### Golden set + rubric

- 12–15 prompt (dễ/khó/VI/chữ/edge); mỗi prompt ≥3 lần.  
- Rubric: Bám prompt · Đúng option · KT kỹ thuật · Chữ VI · An toàn.  
- Pass lần chạy: TB ≥3.5 và không tiêu chí <2.

### Automation

POM + fixture login; mock quota/job cho biên; assert metadata/network; gen thật tách lane + cleanup `QA-AUTOTEST` (`D-01`).

---

## Đầu ra kèm bộ case

1. Mục tiêu / phạm vi / giả định / top 5 rủi ro  
2. Bảng TC theo nhóm  
3. Ma trận option × ID  
4. Câu hỏi Dev/PO (từ KHÔNG TÌM THẤY + MÂU THUẪN), xếp ảnh hưởng  
5. Tự rà: rule/spec chưa cover → bổ sung hoặc ghi gap  
