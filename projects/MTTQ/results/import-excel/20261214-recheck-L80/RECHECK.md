# Recheck L-80 — Import Excel file vượt mốc 200 MB

## Dấu vân tay môi trường
- URL đã bắn vào: https://ubmattran-caobang.ddns.net
- API dọn dữ liệu: https://ubmattran-caobang.ddns.net
- Commit kho QC: `ad72f7d`
- Dev báo sửa: commit `68fe546` (develop), comment ADO 2026-12-14
- Thời điểm: 2026-12-14T04:21:59.571Z → 2026-12-14T04:23:21.089Z
- Tài khoản: `admin`
- Bug: L-80 · ADO [#9199](https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9199) · trạng thái lúc đọc: Ready For Test
- Case gốc: `TC_IMP_094`
- Lượt gốc: `results/import-excel/20261211-W2-lan2/`

## Cổng đo
- Self-test runner: ĐẠT
- Đăng nhập: được
- Màn import HTTP: 200
- Cùng hệ với lượt gốc: UAT `ubmattran-caobang.ddns.net`

## Chứng nhân
`TC_IMP_027` — lần trước lưu được 1 hồ sơ. Lượt này vẫn xem trước «Tổng 1 dòng — hợp lệ 1 — lỗi 0» và «Đã lưu 1 hồ sơ. Bỏ qua 0 dòng lỗi.» Hồ sơ `KN-20261214-72FB59FD` đã dọn, còn sót 0.

Bằng chứng: `results/import-excel/20261214-recheck-L80-witness/`

## Case gốc `TC_IMP_094`
File sinh lại đúng cách cũ: `TC_IMP_094.xlsx`, đo được **209715201** byte.

| Lần | Thời điểm | URL sau kiểm tra | Thông báo trên màn | Hồ sơ tạo | Ảnh |
|---|---|---|---|---|---|
| 1 | 2026-12-14T04:22:29Z | `/admin/Petitions/Import` | Popup «File Excel vượt quá dung lượng cho phép (tối đa 200 MB)» · nút «Vâng» | 0 | `20261214-recheck-L80-lan1/TC_IMP_094-xem-truoc.png` |
| 2 | 2026-12-14T04:22:54Z | `/admin/Petitions/Import` | Cùng popup, cùng câu | 0 | `20261214-recheck-L80-lan2/TC_IMP_094-xem-truoc.png` |
| 3 | 2026-12-14T04:23:08Z | `/admin/Petitions/Import` | Cùng popup, cùng câu | 0 | `20261214-recheck-L80-lan3/TC_IMP_094-xem-truoc.png` |

Đối chiếu lượt gốc: trang «400» / «Không thể hoàn tất yêu cầu lúc này.» không còn. Người dùng ở lại màn import. Thông báo nói rõ file vượt dung lượng, tối đa 200 MB.

## Kết luận recheck
**VERIFIED** so với mong muốn đã log của L-80: thông báo rõ lý do vượt giới hạn, không đưa sang trang 400 chung. PASS 3/3.

Chưa đóng bug trên `BUG-LIST.md` và chưa chuyển ADO: regression chưa chạy, chờ QA duyệt scope (`H-03`).

Câu 26 / `Q-MTTQ-184` vẫn chưa chốt đơn vị 200 MB. Recheck này chỉ chấm triệu chứng đã log, không chấm mốc MiB hay MB thập phân.

## Vệ sinh dữ liệu
- Chứng nhân và case gốc cho kết quả khác nhau, không trùng byte.
- Ba lần case gốc cùng một hành vi mới, khác hẳn trang 400 lần trước — đây là lặp lại có chủ đích, không phải đọc lại kết quả cũ.
- Không tạo hồ sơ từ file 209715201 byte. Dọn case gốc: 0 tạo / 0 sót.

## Dọn dẹp
- Chứng nhân: đã xoá 1, còn sót 0.
- Case gốc 3 lần: không tạo hồ sơ.
- File `TC_IMP_094.xlsx` ≥ 50 MB bị runner xoá ngay sau mỗi lần, giống lượt gốc. Không giữ file 200 MB trên đĩa.

## Đề xuất scope regression — chờ QA chọn
Dev sửa: commit `68fe546` (develop) · đã VERIFIED `TC_IMP_094` PASS 3/3.

**Vòng 1** — cùng màn `/admin/Petitions/Import`, cùng nhóm dung lượng:
- `TC_IMP_091` file khoảng 100 MB — lần trước báo «File contains corrupted data.»
- `TC_IMP_092` 209715199 byte
- `TC_IMP_093` 209715200 byte
- `TC_IMP_095` 199999999 byte
- `TC_IMP_096` 200000000 byte
- `TC_IMP_097` 200000001 byte

**Vòng 2** — cùng đường từ chối file trên màn import:
- `TC_IMP_008` từ chối `.xls`
- `TC_IMP_018` `.exe` đổi đuôi `.xlsx`
- `TC_IMP_020` xlsx cắt cụt

**Vòng 3** — luồng import hợp lệ đi qua cùng màn:
- `TC_IMP_027` đổi tên sheet, lưu 1 hồ sơ

QA chọn: `vòng 1` / `vòng 1+2` / `tất cả` / `chỉ #…` / `bỏ qua regression`.
