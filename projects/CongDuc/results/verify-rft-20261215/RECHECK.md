# Recheck RFT CongDuc — 2026-12-15

- **Env (ADO):** `https://congduclangson.ddns.net/denkycung` (UAT)
- **Alias:** `host_admin`
- **Bắt đầu / kết thúc:** xem `report.json`
- **Script:** `verify-rft.mjs` · `verify-tn30.mjs` · `verify-tn30-boundary.mjs`

## Chứng nhân

| ID | Kết quả | Bằng chứng |
|---|---|---|
| TN_CTV_01 (màn chọn điểm CTV) | **PASS** | `evidence/witness-TN_CTV_01.png` |
| WITNESS_Admin_Dashboard | **PASS** | `evidence/witness-admin-dashboard.png` |
| WITNESS_QL_CongDuc_ipad1024 | **PASS** (0 nút action bị cắt) | `evidence/witness-QT-CongDuc-ipad.png` |

→ Môi trường ổn định, phép đo có nghĩa (`E-04`).

---

## Bug #9133 · L-25 · case gốc `TN_CTV_29` / `TN_CTV_30` / `TN_CTV_31`

**Kết luận recheck: VERIFIED** (PASS 3/3 từng case sau khi loại lượt đo bẩn).

| Case | Kết quả | Chi tiết |
|---|---|---|
| TN_CTV_29 | **PASS 3/3** | Popup UI tiếng Việt «Email không hợp lệ (tối đa 128 ký tự).» — không còn chỉ HTML5 trình duyệt (triệu chứng reopen Phuong). Form có `maxLength` SĐT=10, Email=128. Evidence: `TN_CTV_29-run1..3.png` |
| TN_CTV_30 | **PASS 3/3** (rerun) | Nhãn «tối đa 1000 ký tự» + bộ đếm `n/1000` + `maxLength=1000`. Nhập 1001 → cắt còn 1000. **Lượt FAIL đầu (`TN_CTV_30-run*`) INVALIDATED** — fill nhầm vào Họ tên (counter lời nguyện vẫn 0/1000). Evidence đúng: `TN_CTV_30-rerun1..3.png`. Biên phụ: 100 & 500 ký tự tạo phiếu OK (`tn30-boundary.json`) |
| TN_CTV_31 | **PASS 3/3** | Tạo phiếu với dữ liệu dài hợp lệ thành công (mã `CD-20261215-…`). Evidence: `TN_CTV_31-run1..3.png` |

**Dev sửa (quan sát hành vi, không có commit ghi trên ADO):** validate + maxlength + bộ đếm trên form CTV; popup «Thông báo» tiếng Việt.

**Chưa xoá mục BUG-LIST** — chờ QA duyệt scope regression (`H-03`/`H-04`).

---

## Bug #9147 · L-59 · case gốc `MANUAL-L-59`

**Kết luận recheck: VERIFIED** (PASS **3/3**).

- Viewport iPad Pro 13 dọc `1024×1366` · `/Admin/Merit/CongDuc/HienVat`
- Đo action buttons trong panel: **0 bị cắt**; `scrollW=clientW=678`
- Evidence: `MANUAL-L-59-run1..3.png`

**Chưa xoá mục BUG-LIST** — chờ regression (đặc biệt các màn cùng nguyên nhân L-61).

---

## Cleanup (`D-01`)

Phiếu tạo trong verify:

- `CD-20261215-6CBF6B3777F00C9D`
- `CD-20261215-0968C7A61B3E5605`
- `CD-20261215-2EA1D788A7567065`
- `CD-20261215-AAEE8D2888AB38C1` (boundary 100)
- `CD-20261215-BB0C7E47A8535D70` (boundary 500)

Script `cleanup-tickets.mjs` **không tìm thấy dòng** trên `/Admin/Merit/CongDuc/CongDuc` (search UI) → **CLEANUP_FAILED / cần QA dọn tay** hoặc chỉ đường API/xóa đúng màn.

---

## ĐỀ XUẤT SCOPE REGRESSION — chờ QA chọn

### Bug #9133

```
========================================
ĐỀ XUẤT SCOPE REGRESSION — Bug #9133
========================================
Dev sửa:     validate / maxlength / bộ đếm form CTV tạo phiếu
Đã VERIFIED: TN_CTV_29 · TN_CTV_30 · TN_CTV_31 — PASS 3/3

VÒNG 1 (~15–20 phút)
  TN_CTV_13  Thiếu họ tên — lỗi          ← cùng form validate
  TN_CTV_14  Thiếu số tiền — lỗi         ← cùng form validate
  TN_CTV_06  Happy path tiền mặt         ← tạo phiếu sau validate
  TN_CTV_08  Tổ chức / doanh nghiệp      ← field tên tổ chức maxlength
VÒNG 2 (~15 phút)
  TN_CTV_07  Chuyển khoản + QR
  TN_CTV_09  Ẩn danh
  TN_CTV_21  Xem trước phiếu
VÒNG 3 (~10 phút)
  CT_09 / form `/cong-duc` public       ← L-30 liên quan validate phía public
========================================
```

### Bug #9147

```
========================================
ĐỀ XUẤT SCOPE REGRESSION — Bug #9147
========================================
Dev sửa:     layout/responsive bảng Loại hiện vật @1024px
Đã VERIFIED: MANUAL-L-59 — PASS 3/3

VÒNG 1 (~20 phút) — cùng nguyên nhân khả nghi L-61
  QA-SMOKE / MANUAL trên iPad 1024×1366:
  · Quản lý thu `/Admin/Merit/CongDuc/Thu`
  · Quản lý chi `/Admin/Merit/CongDuc/Chi`
  · Điểm tiếp nhận `/Admin/Merit/CongDuc/DiemTiepNhan`
  · Bảng vàng `/Admin/Merit/CongDuc/BangVang`
VÒNG 2 (~10 phút)
  · Quản lý công đức (chứng nhân đã PASS)
  · Kho hiện vật / Chờ nhập từ công đức
VÒNG 3
  · (bỏ qua nếu vòng 1 sạch)
========================================
```

QA chọn: `vòng 1` / `vòng 1+2` / `tất cả` / `chỉ #…` / `bỏ qua regression`.
**Không tự chạy regression khi chưa chọn.**
