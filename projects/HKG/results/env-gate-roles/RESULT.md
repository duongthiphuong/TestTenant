# Env-gate vai trò — 2026-08-27

Target: `https://hopkhonggiay.ddns.net`

## Login (5/5 ĐẠT)

| Alias | User | Login |
|---|---|---|
| `chu_tri` | QA_chutri | OK → `/` |
| `ho_tro` | QA_hotro | OK → `/` |
| `thu_ky` | QA_TK | OK → `/` |
| `thanh_vien` | QA_TV | OK → `/` |
| `quan_ly` | QA_Qli | OK → `/` |

Evidence: `results/env-gate-roles/`

## Dữ liệu phiên (chặn case High còn lại)

| Alias | Lịch cá nhân | `/meetings` |
|---|---|---|
| `chu_tri` · `ho_tro` · `thu_ky` · `thanh_vien` | 0 phiên | grid trống |
| `quan_ly` | 0 phiên hôm nay | thấy danh sách phiên đơn vị |

Khi admin gán **Chủ trì** trên form tạo phiên, gõ `QA_chutri` → **«Không có dữ liệu được tìm thấy»** (ảnh `results/probe-chu-tri/search-chutri.png`).

→ Case High phụ thuộc phiên đang họp / được mời (`HKG_SM_08`…điểm danh, vote, phiếu…) vẫn **BLOCKED — Data Issue**: account đăng nhập được nhưng **chưa gắn vào phiên / chưa tìm thấy trong danh bạ thành phần**.

## Cần từ QA

1. Gán 5 user vào **một phiên Công bố** (hoặc tạo fixture tay): `QA_chutri`=Chủ trì, `QA_TK`=Thư ký, `QA_hotro`=Hỗ trợ, `QA_TV`=Thành viên.
2. Hoặc xác nhận tên hiển thị trong danh bạ (không phải username) để automation tìm được.
3. Vẫn thiếu cho ủy quyền: người được ủy quyền / ≥2 chủ sở hữu riêng.
