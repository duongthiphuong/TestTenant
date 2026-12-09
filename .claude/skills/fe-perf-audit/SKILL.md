---
name: fe-perf-audit
description: >-
  Đo hiệu năng Frontend bằng Playwright + Chrome DevTools Protocol (CDP): tải lạnh (3 mẫu/trang), tải ấm,
  giả lập mobile 4G chậm + CPU 4x, Web Vitals (DCL, FCP, LCP, thời điểm hiện nội dung, network idle),
  phân tích chuỗi gọi API khởi động (boot waterfall), đếm số file JS/dung lượng và kiểm Cache-Control/gzip/brotli.
  Dùng khi user yêu cầu "đo hiệu năng frontend", "audit hiệu năng", hoặc gọi từ luồng D của site-audit.
---

# FE Perf Audit — Đo Hiệu Năng Frontend & Web Vitals

## Mục đích
Bắt các lỗi hiệu năng phía trình duyệt mà test tải CCU backend không thấy: màn splash kẹt lâu, bảng hiện spinner 5–11s, tải lạnh 5–17s, mobile 4G LCP > 10s, chuỗi gọi API cấu hình tuần tự, tải quá nhiều chunk JS, thiếu `Cache-Control: immutable` hoặc thiếu nén `brotli`.

---

## Các phép đo bắt buộc

1. **Tải lạnh (Cold Load — Laptop `1366×768`):**
   - Mỗi trang mở trong **BrowserContext mới (không cache)**, đo **3 mẫu/trang**.
   - Ghi nhận: `DCL (s)`, `Time-to-Content (s)` (khi phần tử nội dung chính xuất hiện, hết splash/spinner), `Network Idle (s)`, `FCP (ms)`, `LCP (ms)`, tổng số file JS (`js_count`) và dung lượng truyền (`transfer_kb`).
2. **Tải ấm (Warm Load — cùng phiên trình duyệt):**
   - Mở lại cùng trang trong cùng context (2 lượt), đo thời gian hiện nội dung, số resource đọc từ cache và KB truyền mạng.
3. **Mobile giả lập 4G chậm + CPU 4x (`iPhone 390×844`):**
   - Dùng CDP `Network.emulateNetworkConditions` (`1.6 Mbps`, latency `150 ms`) + `Emulation.setCPUThrottlingRate(4)`.
   - Đo `DCL`, `Time-to-Content`, `FCP`, `LCP` cho 3–5 trang quan trọng nhất. Ghi rõ trong báo cáo đây là số đo mô phỏng, không phải thiết bị thật.
4. **Boot Waterfall & Cache Headers:**
   - Ghi nhận chuỗi request khởi động (vd `spa-auth-config` → `application-configuration` → `application-localization` → API dữ liệu) để chỉ ra nút cổ chai tuần tự.
   - Kiểm `curl -I -H "Accept-Encoding: gzip, br"` trên `/assets/*.js` và `/`: kiểm `Cache-Control` (`immutable` cho file có hash?), `Content-Encoding` (`br` vs `gzip`), kích thước `index.html`.

---

## Ngưỡng đánh giá tham chiếu (khi spec không nêu SLA riêng)
- **Cao:** Tải lạnh tới nội dung `> 5s` (hoặc max `> 10s`), spinner/bảng mờ `> 5s` dù API đã trả, hoặc Mobile 4G giả lập `LCP > 10s`.
- **Trung bình:** Màn splash kẹt `> 3–5s`, thiếu `Cache-Control` trên file JS/CSS có hash, `> 100` file JS mỗi lần tải lạnh, không có `brotli`.
- Ghi rõ ngưỡng tham chiếu vào báo cáo (không mạo nhận là SLA của khách hàng).

---

## Runner dùng chung
Chạy script mẫu tại `.claude/skills/fe-perf-audit/scripts/measure-fe-perf.mjs`:

```bash
node .claude/skills/fe-perf-audit/scripts/measure-fe-perf.mjs \
  --config <path/to/perf-config.json> \
  --out <path/to/output-dir>
```

Đầu ra: `perf_cold.json`, `perf_warm.json`, `perf_mobile.json`, `perf_headers.json` — sẵn sàng nạp vào `audit-report-html`.
