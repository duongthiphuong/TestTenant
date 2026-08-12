# Kết quả chạy case — MTTQ Cao Bằng

Ngày: 2026-08-11 10:15 · Môi trường: `https://ubmattran-caobang.ddns.net`
Nguồn case: `../../testcase/CASE-LIST-pub-int-rpt.md (nhóm PUB/INT/RPT) và ../../phanquyen/testcase.md (nhóm PQ)` · Chạy bởi: `qa/engine/run-cases.js` (chỉ đọc)

**PASS 0 · FAIL 1 · BLOCKED 0** trên tổng 1 case

## Tổng hợp

| Case | Ưu tiên | Loại | Tên | Kết quả |
|---|---|---|---|---|
| `PQ-01.7` | P0 | Functional | Sở/ngành được lập báo cáo (dù KHÔNG được tạo hồ sơ) | **✗ FAIL** |

## Case FAIL — chi tiết để log lỗi

### `PQ-01.7` · Sở/ngành được lập báo cáo (dù KHÔNG được tạo hồ sơ)

- **Ưu tiên:** P0 · **Loại:** Functional
- **Kỳ vọng:** R-11: Sở/ngành vào được màn Báo cáo và có tab "Tự lập báo cáo"
- **Thực tế:** browser: Sở/ngành KHÔNG có "Tự lập báo cáo" trong khi admin CÓ đủ 4 tab
- **Bằng chứng:** `songanh tab: Báo cáo đến · Báo cáo đi · Tra cứu báo cáo · ảnh C:\Users\PCTEST\Downloads\TestTenant\MTTQ\phanquyen\ket-qua\evidence\PQ-01.7-songanh.png · admin tab: Báo cáo đến · Tự lập báo cáo · Báo cáo đi · Tra cứu báo cáo · ảnh C:\Users\PCTEST\Downloads\TestTenant\MTTQ\phanquyen\ket-qua\evidence\PQ-01.7-admin.png`
