# Báo cáo đo tiêu chí 1.5 — Hiệu năng tải trang UX

## Dấu vân tay môi trường (E-02)

| Mục | Giá trị |
|---|---|
| URL | `https://ctt-langson2.qchub.vn` |
| HTTP trang chủ | 200 |
| Tài khoản (alias) | `adminqc` |
| Thời điểm | 2026-11-11T06:52:49.108Z |
| Công cụ | playwright-chromium + PerformanceObserver (FCP/LCP/nav Timing) |
| Số lần đo / scope | 3 (lấy median) |
| Căn cứ | CV BKHCN 2026 mục 1.5 · Điều 6 TT 22/2023/TT-BTTTT Phụ lục II |
| Băng thông | Máy đo local — chưa chứng minh ≥100 Mbps theo CV; ghi nhận điều kiện thực tế. |
| Cleanup | Không tạo bản ghi nghiệp vụ / prefix QA-AUTOTEST — chỉ đo tải trang + đăng nhập phiên. Đã xoá storageState sau đo. |

## Kết luận tổng (trang chủ công khai)

**ĐẠT cả 4 yêu cầu (theo median)**

> Lưu ý ánh xạ: CV không ghi tên chỉ số Chrome. Phép đo dùng FCP / LCP / `loadEventEnd` / TTFB request — khớp mô tả Phụ lục II. Nếu Bộ KHCN dùng công cụ khác, số có thể lệch; đây là bằng chứng nội bộ QA.

## Trang chủ công khai (chưa đăng nhập)

| STT yêu cầu | Median đo | Ngưỡng | Kết luận |
|---|---:|---:|---|
| 1. Nội dung đầu tiên (≈FCP) | 1.648s | < 3s | **ĐẠT** |
| 2. Nội dung lâu nhất (≈LCP) | 1.648s | < 4s | **ĐẠT** |
| 3. Tải nội dung (≈Load) | 2.802s | < 5.8s | **ĐẠT** |
| 4. Đáp ứng request (max TTFB) | 0.489s | < 0.6s | **ĐẠT** |

Không có request nào TTFB ≥ 0.6s trong các lần đo.


## Trang chủ sau đăng nhập (alias adminqc)

| STT yêu cầu | Median đo | Ngưỡng | Kết luận |
|---|---:|---:|---|
| 1. Nội dung đầu tiên (≈FCP) | 1.544s | < 3s | **ĐẠT** |
| 2. Nội dung lâu nhất (≈LCP) | 1.728s | < 4s | **ĐẠT** |
| 3. Tải nội dung (≈Load) | 1.651s | < 5.8s | **ĐẠT** |
| 4. Đáp ứng request (max TTFB) | 0.499s | < 0.6s | **ĐẠT** |

Không có request nào TTFB ≥ 0.6s trong các lần đo.


## Ảnh bằng chứng

- `perf/results/PORTAL-UX-1.5-2026-11-11T06-52-49/public-home-run1.png`
- `perf/results/PORTAL-UX-1.5-2026-11-11T06-52-49/public-home-run2.png`
- `perf/results/PORTAL-UX-1.5-2026-11-11T06-52-49/public-home-run3.png`
- `perf/results/PORTAL-UX-1.5-2026-11-11T06-52-49/authed-home-run1.png`
- `perf/results/PORTAL-UX-1.5-2026-11-11T06-52-49/authed-home-run2.png`
- `perf/results/PORTAL-UX-1.5-2026-11-11T06-52-49/authed-home-run3.png`

## Raw

- `projects/Portal/perf/results/PORTAL-UX-1.5-2026-11-11T06-52-49/raw.json`
