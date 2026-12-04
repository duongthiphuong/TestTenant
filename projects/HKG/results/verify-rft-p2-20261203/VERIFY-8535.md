# Verify #8535 — VERIFIED

**ADO:** [#8535](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8535)  
**Case:** `HKG_TSP_82` · D-72 mỗi phiên 1 Chủ trì  
**Hệ:** `https://imeeting.ddns.net` · 2026-12-03

## Kết luận

**VERIFIED** — witness PASS · case gốc **PASS 3/3**. Chưa Done (chờ regression).

| Bước | Kết quả |
|------|---------|
| Witness `HKG_TSP_01` | **PASS** (sau vá footer Revamp) |
| `HKG_TSP_82` ×3 | **PASS / PASS / PASS** |

## Đo

Trên UI Revamp: mở **Chi tiết thành phần tham dự** → đúng **1** dòng Vai trò «Chủ trì»; không checkbox multi. Không còn `#id-meeting-chair`.

## Evidence

- `w2-p1-2026-12-03T03-10-29` (witness)
- `w2-p1-2026-12-03T03-38-30` · `T03-42-52` · `T03-47-21`

## Đề xuất regression (chờ QA chọn)

| Vòng | Case | Lý do |
|------|------|-------|
| 1 | `HKG_TSP_88` | Ô Thư ký nhiều người (đối chứng không bị siết nhầm) |
| 1 | `HKG_LT_8728` / panel chọn Chủ trì single | Cùng control thành phần |
| 2 | Tạo phiên từ loại có Chủ trì mặc định | Prefill 1 Chủ trì |
| 3 | `HKG_TSP_01` smoke form tạo mới | Chrome footer/tabs |
