# Đo: HS quá hạn xử lý → gia hạn ĐVPH? — 2026-09-23

## Dấu vân tay môi trường
- URL: `https://ubmattran-caobang.ddns.net`
- Thời điểm: `2026-09-23T05:19:33Z` (lượt chốt) · cleanup `05:22Z`
- Tài khoản: `admin`
- Lọc: `AccessMode=Processing&OverdueOnly=true`
- HS: `KN-20260822-DEAD5437` · Detail `3a23399a-84d3-a104-846f-6aa5d8c42d51`

## Giả thuyết
Hồ sơ **quá hạn xử lý** → **không gia hạn được** đơn vị phối hợp (hạn ĐVPH không vượt hạn xử lý bước).

## Quan sát

| Mục | Kết quả |
|---|---|
| Hạn xử lý bước | **31/08/2026 (Quá hạn 23 ngày)** |
| Nút trên ĐVPH | Có **Gia hạn** / Giao hạn (evidence 41, 43) |
| Help trên form Sửa/Giao hạn | **«Từ hôm nay đến hạn xử lý chính (31/08/2026).»** |
| Giao ĐVPH **không kèm hạn** khi HS đã quá hạn | **Được** (HTTP `http-nodue` tạo được dòng Sở Công Thương) |
| Gắn / đẩy hạn ĐVPH = **24/09/2026** (ngày mai) | **Không nhận** — sau Lưu hạn vẫn không có `Hạn dd/mm/yyyy` trên dòng ĐVPH |
| Cleanup QA-AUTOTEST | **Đã gỡ** (`CLEANUP.json` · still=false) |

## Verdict

**SUPPORTED** — đúng giả thuyết về **gia hạn hạn ĐVPH**.

Khi HS đã quá hạn xử lý, form vẫn mở «Gia hạn» nhưng ràng buộc UI ghi rõ khoảng hợp lệ là *từ hôm nay → hạn xử lý chính*; hạn chính đã qua (31/08) nên **không còn ngày hợp lệ để gia hạn**. Thử lưu hạn ngày mai không làm dòng ĐVPH hiện hạn mới.

Ngoại lệ quan sát được: **vẫn giao được ĐVPH nếu bỏ trống hạn** (hạn là tùy chọn) — khác với «không gia hạn được».

## Evidence
`projects/MTTQ/results/phoi-hop-gia-han-qua-han/2026-09-23/evidence/`

- `10-list-overdue-only.png` — lọc Chỉ hồ sơ quá hạn
- `20-form-help.png` — help «Từ hôm nay đến hạn xử lý chính (31/08/2026)»
- `41-form.png` — modal Sửa hạn / Gia hạn trên HS quá hạn
- `43-after-save.png` — sau thử ngày mai, ĐVPH vẫn không có hạn
- `46-cleanup2.png` — đã gỡ ĐVPH test
