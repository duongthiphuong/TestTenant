# BATCH-REPORT — CCU Ceiling CreateManual (Tạo hồ sơ quản trị)

- **URL:** `https://langnghedannoi.caobang.gov.vn`
- **Ngưỡng dừng:** lỗi >= 1.0% (tối thiểu 10 req/mức VU)
- **Mức cao nhất < 1% lỗi:** **2 VU**
- **Mức chạm ngưỡng dừng:** **5 VU** (40.0% lỗi — 4/10)
- **Cleanup:** **CLEANUP_OK** (đã xóa 17, còn sót 0)

| VU | Rounds | N | OK | Err | Err% | p50 ms | p95 ms | max ms | Chi tiết lỗi |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| 2 | 5 | 10 | 10 | 0 | 0.0% | 677 | 813 | 813 | — |
| 5 | 2 | 10 | 6 | 4 | 40.0% | 603 | 712 | 712 | fetch failed (UND_ERR_CONNECT_TIMEOUT)×4 |