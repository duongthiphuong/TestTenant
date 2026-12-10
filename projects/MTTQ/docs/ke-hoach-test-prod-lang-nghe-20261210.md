# Kế hoạch test prod — Lắng nghe dân nói (Cao Bằng)

> Ngày lập: 2026-12-10 · Dự án: MTTQ · Phân hệ: cổng «Lắng nghe dân nói»
> Đợt: smoke/sanity trên **prod** (bước nền) + **CCU** đồng thời — xem `ke-hoach-test-ccu-prod-lang-nghe-20261210.md`.

## 1. Bối cảnh

| | |
|---|---|
| **TARGET** | `https://langnghedannoi.caobang.gov.vn/` (**prod**) |
| **UAT tham chiếu** | `https://ubmattran-caobang.ddns.net/` — không bắn nhầm |
| **Tài khoản** | alias `admin_prod` (user `admin`) — mật khẩu trong `account.md` (gitignore) |
| **Phạm vi** | Smoke/sanity + 1 nhánh thông luồng ngắn có ghi |
| **Không làm** | Full site-audit 4 luồng · lane `security` độc hại · INT-02 full · Monkey W2 nguyên bộ · WorkflowConfig xuất bản |
| **Mutate** | CÓ — chỉ tiền tố `QA-AUTOTEST-PROD-` |
| **Cleanup** | Bắt buộc soft-delete + tick «đã xoá» + sweeper + verify 0 sót trước khi báo xong |

## 2. Ràng buộc cứng trên prod

```
⛔ Có dữ liệu thật · khách đang dùng
· Không sửa/xóa/chuyển bước hồ sơ công dân / hồ sơ không có tiền tố QA-AUTOTEST-PROD-
· Không chạy payload bảo mật chủ động, không tải nặng, không quét OData/IDOR rộng
· CAPTCHA / OTP chặn → BLOCKED (không Fail sản phẩm)
· Mọi PASS phải có artifact (ảnh/DOM/HTTP) — thiếu → BLOCKED (E-03)
· Kết thúc batch: soft-delete → list thường = 0 → tick «đã xóa/thu hồi» + Lọc
  → sweeper quét lại → CLEANUP_FAILED nếu còn sót
```

## 3. Luồng thực thi

```
Phase 0  Cổng E-02 + login admin + fingerprint
   │
Phase 1  Sitemap chỉ đọc (cổng dân + admin)
   │
Phase 2  Smoke P0–P2 (CreateManual QA-AUTOTEST-PROD + detail; 1 bước nếu đủ quyền)
   │
Phase 3  Cleanup cứng (soft-delete + sweeper + verify)
   │
Phase 4  BATCH-REPORT + evidence + trạng thái cleanup
```

### Phase 0 — Cổng an toàn

1. Self-test dụng cụ đo (`node shared/measurement-integrity/selftest.js`) nếu dùng runner kho — fail → dừng.
2. Đối chiếu URL thực tế = `langnghedannoi.caobang.gov.vn`.
3. Login `admin` → xác nhận menu; fingerprint: URL · thời điểm · alias.
4. Sổ mutate: chỉ `QA-AUTOTEST-PROD-`; ghi ID vào `created-petitions.json` (hoặc tương đương trong thư mục results đợt).

### Phase 1 — Sitemap (chỉ đọc)

**Cổng dân:** `/` · tin nổi bật · thống kê · danh sách HS công khai · `/gui-phan-anh` · `/tra-cuu` · form đăng ký/đăng nhập công dân (chỉ mở).

**Admin:** dashboard tổng quan · danh sách hồ sơ · CreateManual (chỉ mở) · Identity Users/Roles (chỉ xem) · WorkflowConfig (chỉ xem, **không xuất bản**) · danh mục/thông báo/báo cáo nếu có.

Lệch UAT → `pending/`, không tự suy (`K-01`).

### Phase 2 — Smoke chức năng

| Ưu tiên | Việc | Mutate? |
|---|---|---|
| P0 | Login admin; logout; vào lại | Không |
| P0 | Dashboard công khai load số liệu / không silent error | Không |
| P0 | `/gui-phan-anh` + `/tra-cuu` mở được | Không / gửi nếu được; CAPTCHA → BLOCKED |
| P1 | CreateManual 1–2 HS `QA-AUTOTEST-PROD-…` | Có |
| P1 | Detail/Workspace + list filter theo mã | Không thêm |
| P1 | Chuyển đúng 1 bước trên HS test nếu đủ quyền | Có |
| P2 | Mở màn quản trị còn lại (không lưu cấu hình) | Không |
| P2 | Responsive nhanh 1920 + 390 (trang chủ + 1 modal) | Không |

### Phase 3 — Cleanup (cổng cứng)

Sweeper: `projects/MTTQ/automation/phanquyen/cleanup.js` — **BASE_URL = prod** + admin prod.

1. Soft-delete mọi ID trong sổ đợt này.
2. List thường filter mã/prefix → **0**.
3. Tick «hiển thị đã xoá/thu hồi» + Lọc → xác nhận soft-delete.
4. Sweeper quét lại mark `QA-AUTOTEST` / `QA-AUTOTEST-PROD-` — chỉ xoá khi khớp sổ `KN-…`.
5. Không tạo `QA-AT-*` mới trừ khi được phép; nếu có → dọn cùng đợt.
6. Báo cáo mục **Dữ liệu test đã tạo – đã dọn**; sót → `CLEANUP_FAILED`.

### Phase 4 — Báo cáo

- Thư mục: `projects/MTTQ/results/lang-nghe-prod/<timestamp>/`
- `BATCH-REPORT.md` + evidence; che PII (`D-04`)
- FAIL → `analyze-failure` (8 nhãn); nghi bug → cổng QA (`H-02`)

## 4. Prefix & fingerprint

- Prefix nội dung / đánh dấu: `QA-AUTOTEST-PROD-`
- Chặn nhầm hệ: `MTTQ_TARGET_DU_KIEN=https://langnghedannoi.caobang.gov.vn/` (chỉ khi chạy đợt prod này)

## 5. Tham chiếu

- README dự án §6 môi trường
- Bộ TC LN: `testcases/lang-nghe/` (tham chiếu, không regenerate)
- Cleanup: `automation/phanquyen/cleanup.js`
- Runner đợt: `automation/lang-nghe-prod/smoke-prod-http-20261210.mjs` (HTTP-first; `smoke-prod-20261210.mjs` = Playwright full khi mạng ổn)

## 6. Kết quả đợt 2026-12-10

| | |
|---|---|
| **Báo cáo** | `results/lang-nghe-prod/2026-12-10T02-57-58/BATCH-REPORT.md` |
| **Tóm tắt** | PASS 24 · FAIL 0 · BLOCKED 1 (`P1-ADVANCE`) |
| **HS tạo** | `KN-20261210-B199718A` |
| **Cleanup** | **CLEANUP_OK** (soft-delete + sweeper) |
| **Q mới** | Q-MTTQ-183 (cần tài khoản Ban/MTTQ trên prod) |
