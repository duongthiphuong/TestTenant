# Lumina — Wave gen Playwright POM (full dự án)

Mục tiêu: phủ **luồng dài chính** kho tri thức Lumina bằng suite `automation/playwright/`, không ôm hết OCR/biên.

Mỗi wave = `/gen-test-script Lumina --wave=Wn` (sau khi có `features/{slug}/auto-testcase.json`).

**Nguyên tắc**
- `auto-testcase.json` gồm **happy / main_path + negative/toast + e2e luồng dài** (không cắt chỉ happy)
- Gen script: `--tags=main_path,e2e,toast,negative` (hoặc `--all-smoke`). `--main-path` chỉ khi daily siêu mỏng
- **Không nhảy cóc qua W0** (auth + cổng đúng hệ)
- Prefix data: `QA-AUTOTEST` · cleanup bắt buộc (`D-01`)
- **E-02:** `BASE_URL` phải khớp `LUMINA_TARGET_DU_KIEN` / `targets[]` — không chạy nhầm `ai.quanglam.gov.vn`
- Credential chỉ từ `account.md` / env — không hardcode
- Case toast: expected chép **nguyên văn** UI — không bịa chữ thông báo

**Map feature** → `projects/Lumina/features/{slug}/auto-testcase.json`

---

## Tổng quan wave

| Wave | Tên | Feature slug(s) | ~script main-path | Phụ thuộc |
|---|---|---|---|---|
| **W0** | Nền tảng + đúng hệ | `dang-nhap`, `_shared` | ~10 (happy+toast+e2e) | — |
| **W1** | Bộ dữ liệu | `bo-du-lieu` | ~9 | W0 |
| **W2** | Trợ lý & hỏi đáp | `tro-ly-hoi-dap` | ~8 | W0, W1 |
| **W3** | Tìm kiếm & trích dẫn | `tim-kiem-trich-dan` | ~7 | W0, W2 |
| **W4** | Cá nhân hóa (CNH) | `ca-nhan-hoa` | 2–4 | W0 |
| **W5** | Mẫu văn bản (MAUVB) | `mau-van-ban` | 2–4 | W0, W2 |
| **W6** | Nhóm & chia sẻ | `nhom-chia-se` | 2–4 | W0 (+ ≥2 user) |
| **W7** | Công cụ nâng cao | `mindmap-workflow-crawl-embed` | 4–6 | W0 |
| **W8** | Phụ trợ UX | `phu-tro` | 3–5 | W0 |
| **W9** | Đo OCR / A-B bridge | `do-ocr-ab` | 1–2 | W0, W1 |

Daily ổn định thường **W0→W3** (+ W4/W5 khi UI sẵn). W6 cần Q-LUM-15 (đủ 2 user). W4/W5 có thể BLOCKED nếu API/UI chưa có (smoke 2026-10-27).

---

## W0 — Nền tảng (bắt buộc đầu)

**Làm gì**
- Scaffold Playwright POM
- Login `/login-next` (`auth-email` / `auth-password` / `auth-submit`)
- Assert đúng host (`lumina.qctechnology.vn` hoặc `LUMINA_BASE_URL` đã chốt)
- Lưu `.auth/admin.json` + `.auth/user.json`
- Canary mở `/tro-chuyen` hoặc `/trang-chu`

**Nguồn:** account.md (admin + user)

**Xong khi:** login admin + user pass; session lưu được; URL không còn `/login`.

---

## W1 — Bộ dữ liệu

| Main-path | Ghi chú |
|---|---|
| Mở danh sách bộ dữ liệu | route quan sát UI (vd thư mục / dataset) |
| Tạo bộ `QA-AUTOTEST-*` | cờ `LUMINA_ALLOW_CREATE=1` |
| Upload 1 file nhỏ TXT → theo dõi trạng thái | không đợi OCR nặng trừ khi wave đo |

Cleanup dataset sau case.

---

## W2 — Trợ lý & hỏi đáp

- Tạo trợ lý gắn dataset sẵn sàng
- Hỏi 1 câu → có câu trả lời (không chỉ lời chào — `E-01` / N-01)
- Prefix chat `QA-AUTOTEST`

---

## W3 — Tìm kiếm & trích dẫn

- Ô tìm trong bộ dữ liệu (nếu có UI)
- Bấm citation `[n]` → mở đoạn gốc (khi UI sẵn)
- Phân biệt lỗi tìm đoạn vs sinh (ghi note, không tự ngưỡng)

---

## W4 — Cá nhân hóa hồ sơ (CNH)

Theo `docs/BLUEPRINT-CNH-MAUVB.md` / sheet «Cá nhân hóa AI».  
Smoke: mở form hồ sơ / tạo TK có chức vụ·lĩnh vực·chuyên môn.  
**BLOCKED** nếu API/UI chưa có (giữ skip + lý do Q-LUM-26..).

---

## W5 — Mẫu văn bản (MAUVB)

Sheet «Mẫu văn bản Word» + fixture `testdata/mau-vb/`.  
Smoke: upload/chọn mẫu → sinh → tải (khi UI có).  
**BLOCKED** nếu UI chưa có (Q-LUM-22..).

---

## W6 — Nhóm & chia sẻ

Cần ≥2 user (Q-LUM-15).  
Tạo nhóm · mời · chấp nhận · dataset share — chỉ main-path.

---

## W7 — Mindmap / workflow / crawl / embed

Chỉ **mở màn + heading** từng module; không crawl thật lên site ngoài trừ QA đồng ý.

---

## W8 — Phụ trợ

Trang chủ · theme · ngôn ngữ · thông báo · ghi chú · việc — smoke mở.

---

## W9 — OCR / A-B bridge

Không tái lập toàn bộ `ocr-testdata` trong POM.  
Một canary: gọi self-test / hoặc 1 probe UI đã có selector ổn — ghi bridge tới `automation/ocr-testdata`.

---

## Thứ tự

```
W0 → W1 → W2 → W3 → (daily)
         ↘ W4 / W5 khi UI CNH/MAUVB sẵn
         ↘ W6 khi đủ 2 user
         ↘ W7 → W8 → W9
```

---

## Theo dõi tiến độ

| Wave | auto JSON | Script POM | Daily | Ghi chú |
|---|---|---|---|---|
| W0 | ☑ | ☑ | ☑ | PASS 2026-11-03 · 4/4 (setup+A_DN_01/02) · `.auth/admin.json`·`user.json` |
| W1 | ☑ | ☑ | ☑ | PASS 2026-11-03 · 5/5 · route `/thu-muc` · tên lưu có thể kèm `[Dữ liệu]` |
| W2 | ☑ | ☑ | ☑ | PASS 2026-11-03 · 5/5 · completion có mã fixture |
| W3 | ☑ | ☑ | ☑ | PASS 2026-11-03 · 4/4 · filter tên + reference.chunks |
| W4 | ☐ | ☐ | ☐ | có thể BLOCKED UI |
| W5 | ☐ | ☐ | ☐ | có thể BLOCKED UI |
| W6 | ☐ | ☐ | ☐ | chờ Q-LUM-15 |
| W7 | ☐ | ☐ | ☐ | |
| W8 | ☐ | ☐ | ☐ | |
| W9 | ☐ | ☐ | ☐ | |
