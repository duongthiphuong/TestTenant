# BATCH-REPORT — Smoke prod Lắng nghe dân nói

## Dấu vân tay môi trường (E-02)

| | |
|---|---|
| **URL** | `https://langnghedannoi.caobang.gov.vn` |
| **Thời điểm** | 2026-12-10T02:57:58.947Z → 2026-12-10T02:58:49.772Z |
| **Tài khoản** | alias `admin_prod` |
| **Prefix** | `QA-AUTOTEST-PROD-` |
| **Mode** | HTTP-first (Playwright timeout mạng) |
| **Cleanup** | **CLEANUP_OK** |

## Tóm tắt

PASS **24** · FAIL **0** · BLOCKED **1** · Tổng 25

## Kết quả từng mục

| Mã | TT | Chi tiết | Evidence |
|---|---|---|---|
| P0-LOGIN-HTTP | PASS | Login OK user=admin | — |
| P0-HOST | PASS | TARGET=https://langnghedannoi.caobang.gov.vn | — |
| P1-HOME | PASS | HTTP 200 url=https://langnghedannoi.caobang.gov.vn/ len=4654 | [file](evidence/P1-HOME.html) |
| P1-GUI | PASS | HTTP 200 url=https://langnghedannoi.caobang.gov.vn/gui-phan-anh len=2817 | [file](evidence/P1-GUI.html) |
| P1-TRA-CUU | PASS | HTTP 200 url=https://langnghedannoi.caobang.gov.vn/tra-cuu len=857 | [file](evidence/P1-TRA-CUU.html) |
| P1-TIN | PASS | HTTP 200 url=https://langnghedannoi.caobang.gov.vn/tin-tuc len=1929 | [file](evidence/P1-TIN.html) |
| P1-HD | PASS | HTTP 200 url=https://langnghedannoi.caobang.gov.vn/huong-dan len=5782 | [file](evidence/P1-HD.html) |
| P1-ADMIN-HOME | PASS | HTTP 200 url=https://langnghedannoi.caobang.gov.vn/admin/Home | [file](evidence/P1-ADMIN-HOME.html) |
| P1-PETITIONS | PASS | HTTP 200 url=https://langnghedannoi.caobang.gov.vn/admin/Petitions | [file](evidence/P1-PETITIONS.html) |
| P1-CREATE-OPEN | PASS | HTTP 200 url=https://langnghedannoi.caobang.gov.vn/admin/Petitions/CreateManual | [file](evidence/P1-CREATE-OPEN.html) |
| P1-ROLES | PASS | HTTP 200 url=https://langnghedannoi.caobang.gov.vn/admin/Identity/Roles | [file](evidence/P1-ROLES.html) |
| P1-USERS | PASS | HTTP 200 url=https://langnghedannoi.caobang.gov.vn/admin/Identity/Users | [file](evidence/P1-USERS.html) |
| P1-WFC | PASS | HTTP 200 url=https://langnghedannoi.caobang.gov.vn/admin/WorkflowConfig | [file](evidence/P1-WFC.html) |
| P1-REPORTS | PASS | HTTP 200 url=https://langnghedannoi.caobang.gov.vn/admin/Reports | [file](evidence/P1-REPORTS.html) |
| P0-RELOGIN | PASS | Logout rồi login lại OK | — |
| P1-CREATE | PASS | Tạo KN-20261210-B199718A id=3a257010-3e53-9424-aadb-bd25b0e7f351 | [file](evidence/P1-CREATE.html) |
| P1-DETAIL | PASS | Detail OK https://langnghedannoi.caobang.gov.vn/admin/Petitions/Detail/3a257010-3e53-9424-aadb-bd25b0e7f351 | [file](evidence/P1-DETAIL.html) |
| P1-API-DETAIL | PASS | GET petition 200 code=KN-20261210-B199718A | [file](evidence/P1-API-DETAIL.json) |
| P1-LIST-FILTER | PASS | Filter thấy HS | [file](evidence/P1-LIST-FILTER.json) |
| P1-ADVANCE | BLOCKED | Chỉ có admin_prod — không chuyển 1 bước trên prod (an toàn holder) | — |
| P3-CLEANUP | PASS | soft-delete OK · list sống=0 · includeDeleted total≈1 | [file](evidence/P3-CLEANUP.json) |
| P3-SWEEPER | PASS | Không còn HS sống prefix QA-AUTOTEST-PROD- | — |
| P2-RESP-HOME | PASS | Screenshot trang chủ (Playwright) | [file](evidence/P2-RESP-HOME.png) |
| P2-RESP-390 | PASS | Screenshot mobile 390 | [file](evidence/P2-RESP-390.png) |
| P0-LOGOUT | PASS | HTTP logout | — |

## Dữ liệu test đã tạo – dọn

| Mã HS | Id | Trạng thái dọn |
|---|---|---|
| KN-20261210-B199718A | `3a257010-3e53-9424-aadb-bd25b0e7f351` | CLEANUP_OK |

## Ghi chú

- Không tự chuyển bước trên prod bằng admin (tránh lệch holder). Case P1-ADVANCE quan sát = BLOCKED ACCOUNT/ROLE nếu không có tài khoản Ban/MTTQ → `pending/` **Q-MTTQ-183**.
- Cleanup trong batch: soft-delete HTTP **204**, `isDeleted: true`, list sống filter prefix = 0 (`evidence/P3-CLEANUP.json`). Lần re-verify ngay sau bị `UND_ERR_CONNECT_TIMEOUT` (mạng prod không ổn định) — không làm mất bằng chứng cleanup của batch.
- Host thứ hai (prod) đã ghi `decisions.md` **D-36** (đóng Q-MTTQ-61).

## Phạm vi

- Theo `docs/ke-hoach-test-prod-lang-nghe-20261210.md`
- Không lane security · không xuất bản WorkflowConfig