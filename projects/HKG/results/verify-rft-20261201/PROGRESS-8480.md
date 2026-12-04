# Verify — #8480 / L-92 — 01/12/2026

**Hệ:** `https://imeeting.ddns.net` (API `hopkhonggiay.ddns.net`)  
**Fix dev:** `d65dc0e8b` — version check khi Lưu / Gửi duyệt / Công bố / Từ chối / Hủy

| ADO | Case | ×3 | Kết luận |
|---|---|---|---|
| #8480 | HKG_TSP_142 | PASS | **VERIFIED** |
| #8480 | HKG_VDP_75 | PASS | **VERIFIED** |
| #8480 | HKG_TSP_135 (1 tab list) | PASS | **VERIFIED** |

Chứng nhân `HKG_TSP_134` PASS mỗi lượt. **Chờ QA duyệt scope regression** trước khi đóng ADO / xoá L-92.

## Evidence

| Lần | OUT |
|---|---|
| 1 | `results/probe-8480-l92-2026-12-01T10-54-03` |
| 2 | `results/probe-8480-l92-2026-12-01T10-56-01` |
| 3 | `results/probe-8480-l92-2026-12-01T10-57-53` |

## Actual đo được (lần 1)

- **TSP_142:** tab1 «Cập nhật phiên họp thành công»; tab2 «Cập nhật phiên họp thất bại: Phiên họp đã được cập nhật ở nơi khác. Vui lòng tải lại trang…»; tiêu đề cuối `… T1`.
- **TSP_135:** Lưu nháp thành công → lưới hiện tiêu đề `… SUA` **không F5**.
- **VDP_75:** quan_ly Công bố thành công; admin Từ chối → «Từ chối phiên họp thất bại: Phiên họp đã được cập nhật ở nơi khác…»; dòng «Công bố».
