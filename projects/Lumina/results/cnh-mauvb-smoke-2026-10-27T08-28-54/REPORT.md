# Smoke CNH/MAUVB — 2026-10-27T08-28-54

- **Môi trường:** https://lumina.qctechnology.vn
- **Target dự kiến:** https://lumina.qctechnology.vn
- **E-02 khớp:** true
- **Tài khoản:** alias `user_A` (không ghi email/password)
- **Thời điểm:** 2026-10-27T08:29:29.313Z

| ID | Kết quả | Chi tiết |
|---|---|---|
| GATE_LOGIN | BLOCKED | locator.fill: Timeout 30000ms exceeded.
Call log:
  - waiting for locator('input[type="email"], input[type="text"]').first()
 |

**Tóm tắt:** PASS 0 · FAIL 0 · BLOCKED 1

## Kết luận

Lượt này là **discover + cổng môi trường**. YC mẫu VB / 3 trường hồ sơ **chưa quan sát được trên UI** (hoặc thiếu TK thứ hai) → case nghiệp vụ In-scope ghi BLOCKED, không ghi PASS giả.

Artifact: thư mục `shots/`, `nav-probe.json`, `api-me-probe.json`.