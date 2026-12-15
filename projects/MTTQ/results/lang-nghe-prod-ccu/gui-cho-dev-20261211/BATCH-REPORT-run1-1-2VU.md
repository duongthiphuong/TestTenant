# BATCH-REPORT — CCU Ceiling CreateManual (Tạo hồ sơ quản trị)

- **URL:** `https://langnghedannoi.caobang.gov.vn`
- **Ngưỡng dừng:** lỗi >= 1.0%
- **Mức cao nhất < 1% lỗi:** **1 VU**
- **Mức chạm ngưỡng dừng:** **2 VU** (50.0% lỗi — 1/2)
- **Cleanup:** **CLEANUP_OK** (đã xóa 2, còn sót 0)

| VU | N | OK | Err | Err% | p50 ms | p95 ms | max ms | Lỗi mẫu |
|---:|---:|---:|---:|---:|---:|---:|---:|---|
| 1 | 1 | 1 | 0 | 0.0% | 4477 | 4477 | 4477 | — |
| 2 | 2 | 1 | 1 | 50.0% | 935 | 935 | 935 | fetch failed |