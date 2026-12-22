# Seed dữ liệu test — đã có trên stag (KHÔNG dọn)

> Đã tự seed đủ field bắt buộc. Lọc `SEED` / `QA-AUTOTEST` / `SN-SEED` trên UI.

**BASE:** `https://i-attendance.ddns.net/sgddtlangson`  
**Alias:** `admin_A`

## Bắt buộc trước khi xem danh mục / lớp / HS

Trên thanh **Phạm vi trường học**: chọn `QA-AUTOTEST-TRUONG-1797394501960` (không để «Tất cả»).

## Bản ghi theo màn

| Màn | Path | Bản ghi (ví dụ) |
|-----|------|-----------------|
| Trường học | `/thiet-lap/truong` | `QA-AUTOTEST-TRUONG-1797394501960` (+ vài bản `-S` / `OBSERVE`) |
| Năm học | `/khai-bao/danh-muc` → tab Năm học | `QA-AUTOTEST-NH-SEED-1797396862317` |
| Khối | cùng path → tab Khối | `QA-AUTOTEST-KHOI-SEED-1797396916980` |
| Lớp | cùng path → tab Lớp | `QA-AUTOTEST-LOP-SEED-1797396916980` |
| Thời gian điểm danh | `/thiet-lap/ca` | `QA-AUTOTEST-CA-SEED-1797396916980` |
| Khu vực | `/thiet-lap/khu-vuc` | `QA-AUTOTEST-KV-SEED-1797396916980` |
| Thiết bị | `/thiet-lap/thiet-bi` | Serial `SN-SEED-1797396916980` |
| Học sinh | `/khai-bao/khuon-mat` | `QA-AUTOTEST-HS-SEED-1797397074240` (mã `HS52585787`) |

## Không seed (đúng nghiệp vụ)

- Auth / Dashboard — không CRUD danh mục
- Giám sát thiết bị — phụ thuộc máy lab
- Lịch sử điểm danh / Theo buổi — cần sự kiện điểm danh thật

## Script

`node projects/SmartAttend/automation/seed-observe-satd.mjs`  
`node projects/SmartAttend/automation/_verify-seed.mjs`
