# L-13 verify seed mới nhất

→ `2026-09-24-verify-L13-seeded-1793593152093/REPORT.md`

# Recheck L-13 · #8097 — **VERIFIED** (seed mới mỗi lần)

| | |
|---|---|
| URL | `https://ubmattran-caobang.ddns.net` |
| Thời điểm | 2026-11-02T04:19:13.712Z |
| Mark | `QA-AUTOTEST-L13-1793593152093` |
| HS seed | `KN-20261102-332F597A` · Ban dân chủ giám sát và phản biện xã hội MTTQ tỉnh tiếp nhận, duyệt, biên soạn · OU Ban dân chủ MTTQ tỉnh Cao Bằng |
| Series admin | PASS · PASS · PASS |
| Cleanup | DELETE 404 · stillOpen=1 |

## Chi tiết

### Lượt 1
- **admin**: **PASS** — Ban + có toggle + bật/tắt OK · ĐV=Ban dân chủ MTTQ tỉnh Cao Bằng
- **QA-AT-admin-super**: **BLOCKED** — login status 200 → https://ubmattran-caobang.ddns.net/admin/Account/Login

### Lượt 2
- **admin**: **PASS** — Ban + có toggle + bật/tắt OK · ĐV=Ban dân chủ MTTQ tỉnh Cao Bằng
- **QA-AT-admin-super**: **BLOCKED** — login status 200 → https://ubmattran-caobang.ddns.net/admin/Account/Login

### Lượt 3
- **admin**: **PASS** — Ban + có toggle + bật/tắt OK · ĐV=Ban dân chủ MTTQ tỉnh Cao Bằng
- **QA-AT-admin-super**: **BLOCKED** — login status 200 → https://ubmattran-caobang.ddns.net/admin/Account/Login

HS gốc `C92DEF9B` không còn / không tìm được → verify bằng **seed Ban mới** (CreateManual cấp xã → Ban tỉnh).

🚪 Regression: nếu chưa chạy «tất cả» trên seed này — QA chọn lại scope hoặc dùng kết quả reg trước (PQ-06.10 vẫn FAIL trên fixture cũ).
