# Báo cáo bug — UI sweep 2026-09-21

UAT: `https://ubmattran-caobang.ddns.net` · Chỉ giữ lỗi còn mở.

| Mã | Mức | Màn | Vấn đề |
|---|---|---|---|
| **L-31** | FAIL | Trang chủ `/` → filter **Trạng thái** | «Phân loại / chuyển xử lý» ×2 · «Đang xử lý» ×3 |
| **L-33** | FAIL | Admin → **Cập nhật APK** → filter **Phiên bản** | «1.0.2 (build 1)» ×2 |

## Evidence

- L-31: `evidence/L31-trang-chu-filter-trang-thai.png`
- L-33: `evidence/L33-cap-nhat-apk-alt.png` · `evidence/L33-cap-nhat-apk-full.png`

## Đã hết / không giữ

- L-32 (HS xóa → 404): recheck tối 21/09 **PASS** — đã gỡ khỏi BUG-LIST.
- L-34 (AuditLogs 404): false positive — đã rút trước đó.
- Title site bị đổi khi click-all: đã khôi phục «Lắng nghe dân nói».
