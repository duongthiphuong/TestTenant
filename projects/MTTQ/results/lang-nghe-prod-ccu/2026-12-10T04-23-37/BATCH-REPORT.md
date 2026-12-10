# BATCH-REPORT — CCU prod Lắng nghe dân nói

## Dấu vân tay (E-02)

| | |
|---|---|
| **URL** | `https://langnghedannoi.caobang.gov.vn` |
| **Bắt đầu** | 2026-12-10T04:23:37.917Z |
| **Alias** | `admin_prod` (nhiều session song song) |
| **VU waves** | 5 → 10 |
| **Prefix** | `QA-AUTOTEST-PROD-CCU-` |
| **Cleanup** | **CLEANUP_OK** |
| **Chấm** | **OBSERVATION** — chưa có SLA khách (`K-01`) |

## Kết quả theo wave / scenario

| Wave VU | Scenario | N | OK | Err | Err% | p50 ms | p95 ms | max ms |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| 5 | CCU-LOGIN | 5 | 4 | 1 | 20.0% | 571 | 629 | 629 |
| 5 | CCU-NEWS | 5 | 5 | 0 | 0.0% | 87 | 91 | 91 |
| 5 | CCU-HOME | 5 | 5 | 0 | 0.0% | 66 | 83 | 83 |
| 5 | CCU-LOOKUP | 5 | 5 | 0 | 0.0% | 116 | 141 | 141 |
| 5 | CCU-GUI-OPEN | 5 | 5 | 0 | 0.0% | 109 | 110 | 110 |
| 5 | CCU-CREATE | 5 | 1 | 4 | 80.0% | 1396 | 1396 | 1396 |
| 5 | CCU-LOOKUP-CODE | 5 | 5 | 0 | 0.0% | 77 | 111 | 111 |
| 10 | CCU-LOGIN | 10 | 8 | 2 | 20.0% | 481 | 601 | 601 |
| 10 | CCU-NEWS | 10 | 10 | 0 | 0.0% | 75 | 360 | 360 |
| 10 | CCU-HOME | 10 | 10 | 0 | 0.0% | 57 | 67 | 67 |
| 10 | CCU-LOOKUP | 10 | 10 | 0 | 0.0% | 105 | 21148 | 21148 |
| 10 | CCU-GUI-OPEN | 10 | 10 | 0 | 0.0% | 114 | 126 | 126 |
| 10 | CCU-CREATE | 10 | 2 | 8 | 80.0% | 1184 | 1447 | 1447 |
| 10 | CCU-LOOKUP-CODE | 10 | 10 | 0 | 0.0% | 93 | 21103 | 21103 |

## Hồ sơ tạo trong CCU – dọn

Tổng tạo: **3** · Cleanup deleted≈3 · left=0

| Mã | Id |
|---|---|
| KN-20261210-B7EB2E51 | `3a25705f-fbb7-bd40-b952-8846383a5362` |
| KN-20261210-8FCD713F | `3a257061-1563-1734-6e3d-3e8fb7cd9e8d` |
| KN-20261210-6AA8126D | `3a257061-166f-59b0-53c3-cb400db6ec17` |

## Quan sát chính (OBSERVATION — chưa chấm đạt/không đạt theo SLA)

1. **Đọc công khai ổn ở 5–10 VU:** tin tức / trang chủ / mở form gửi — err% ≈ 0; p50 thường &lt; 120 ms.
2. **Login đồng thời ~20% lỗi** (`fetch failed` / timeout mạng) ở cả 5 và 10 VU — có thể do mạng hoặc giới hạn phiên; cần đo lại cửa sổ mạng ổn định hơn.
3. **Tạo nhiều hồ sơ cùng lúc (CreateManual) err% ≈ 80%:** phần lớn **HTTP 409** trên `/admin/Petitions/CreateManual` khi nhiều session admin POST song song. Chỉ 3/15 lần tạo thành công. Đây là tín hiệu race/conflict phía server hoặc antiforgery — **không tự kết luận bug** trước cổng QA (`H-02`); ghi nhận để QA xác nhận.
4. **Tra cứu ở 10 VU:** p95/max ~21 s (đuôi chậm) dù err%=0 — đuôi latency xấu khi đồng thời.
5. **Gửi kiến nghị dân thật:** form bắt login + CAPTCHA → đợt này chỉ đo **mở trang**, không spam submit công dân trên prod.
6. **Cleanup:** **CLEANUP_OK** — 3 HS `QA-AUTOTEST-PROD-CCU-` soft-delete, list sống = 0.

## Ghi chú

- CCU-GUI: form có CAPTCHA + yêu cầu đăng nhập công dân — không spam gửi dân trên prod.
- CreateManual = proxy «nhiều hồ sơ cùng lúc» phía cán bộ (cùng user `admin`, nhiều session).

## Phạm vi

- Theo `docs/ke-hoach-test-ccu-prod-lang-nghe-20261210.md`
- Ramp 5→10 VU; không ramp cao hơn trên prod trừ khi QA ra lệnh