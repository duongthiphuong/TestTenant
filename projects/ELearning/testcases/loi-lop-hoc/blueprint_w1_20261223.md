# Blueprint đợt 1 — Lớp học → Lịch → Ghi danh → Điểm danh → Khóa  (QA đã duyệt 23/12)

**Bản cuối sau review:** 67 case (Lớp học 16 · Lịch học 12 · Ghi danh 13 · Điểm danh 16 · Khóa 10). Thêm LIC_11, LIC_12, GD_12, GD_13.
**Not covered:** STT 19 «quét thẻ học viên» → đợt 2 (STT 15). Đẩy người chờ lên khi có người hủy → chờ Q-EL-65.

Căn cứ: `docs/Danh-muc-chuc-nang.xlsx` STT 12, 13, 16, 19, 23 · `decisions.md` D-12…D-28.
Chưa chạm hệ thật. Workbook đích: `testcases/testcase_ELearning.xlsx`, mỗi chức năng một sheet.

## Chia đợt cho toàn bộ danh mục (D-12)

| Đợt | STT | Nội dung |
|---|---|---|
| **1** | 12, 13, 16, 19, 23 | Luồng lõi lớp học (web Trung tâm) |
| 2 | 14, 15, 76–80, 87–89, 93–95 | Hồ sơ học viên, người dân, thôn |
| 3 | 38–41, 51–53, 105 | Số liệu gốc, chỉ số |
| 4 | 26–29, 73, 83, 96 | Trực tuyến, kết hợp, liên xã |
| 5 | 31–37, 69–71, 90, 91, 97–101 | Tài liệu, portal, tin |
| 6 | Các STT web còn lại (1–108) | Tổng quan, kế hoạch, UBND xã, Sở, quản trị |
| 7 | 109–170 | Mobile — thuộc phạm vi (D-30), sinh case khi có bản dựng |

## Cây đợt 1

```
LỚP HỌC (STT 12)                                              prefix LH
├─ [Happy] tạo lớp trực tiếp · trực tuyến · kết hợp · sửa lớp · kết thúc lớp (giáo viên)
├─ [EP/EG] bỏ trống Hình thức (bắt buộc) · bỏ trống chương trình / khóa / giáo viên / điểm học
├─ [EG]   chọn «Điểm học tập trung tâm» và điền địa điểm (D-15)
├─ [DT]   vai trò: BGĐ ✓ · cán bộ ✓ · thôn ✗ tạo lớp (D-23)
└─ [ST]   công bố → portal hiện · kết thúc / khóa → portal ẩn (D-24)

LỊCH HỌC (STT 13)                                             prefix LIC
├─ [Happy] tạo buổi · đổi giờ · xem ngày / tuần / tháng
├─ [DT]   chặn trùng: cùng lớp · cùng điểm · cùng giáo viên · cùng học viên (D-26)
├─ [EG]   hai buổi liền kề (kết thúc = bắt đầu) · giờ kết thúc ≤ giờ bắt đầu   (liền kề không tính trùng, D-29)
└─ [ST]   thôn sửa lịch → chờ Trung tâm duyệt → duyệt / không duyệt (D-23)

GHI DANH (STT 16)                                             prefix GD
├─ [Happy] dân tự đăng ký · thôn đăng ký hộ · cán bộ xếp lớp
├─ [BVA]  sĩ số N: người thứ N-1, N, N+1 → N+1 vào danh sách chờ (D-25)
├─ [EG]   đăng ký lại lớp đã đăng ký → chặn (dân, thôn, cán bộ)
└─ [EG]   bấm Đăng ký hai lần liên tiếp · hai người giành chỗ cuối

ĐIỂM DANH (STT 19)                                            prefix DD
├─ [Happy] học viên tự tick · giáo viên tick hộ · quét QR buổi
├─ [EP]   Có mặt / Vắng / Đi muộn / Về sớm → có sinh lượt hay không (D-19)
├─ [ST]   giáo viên bỏ tick; bỏ tick buổi duy nhất → lượt bị trừ (D-30)
├─ [DT]   lượt: 1 buổi = 1 · nhiều buổi cùng lớp = 1 · 2 lớp = 2 · chưa khóa vẫn tính (D-17, D-18)
└─ [EG]   quét QR người chưa ghi danh · quét lại · lưu thời gian và người điểm danh

KHÓA SỐ LIỆU (STT 23)                                         prefix KSL
├─ [Happy] BGĐ khóa · Phó Giám đốc khóa
├─ [DT]   cán bộ / giáo viên / thôn khóa ✗
├─ [ST]   còn buổi chưa điểm danh vẫn khóa được · còn «Cần kiểm tra» vẫn khóa, ghi lý do
├─ [ST]   sửa sau khóa: có lý do ✓ · bỏ trống lý do ✗ · có lưu vết
└─ [EG]   khóa hai lần không đổi số lượt
```

## Bảng happy path

| Chức năng | Vai trò có case thành công |
|---|---|
| Lớp học | BGĐ, cán bộ TT, giáo viên (kết thúc) |
| Lịch học | BGĐ, cán bộ TT, thôn (sửa + duyệt) |
| Ghi danh | dân, thôn, cán bộ TT |
| Điểm danh | học viên, giáo viên |
| Khóa | Giám đốc, Phó Giám đốc |

## Chỗ hở

| Mã | Ảnh hưởng |
|---|---|
| Q-EL-01 | Thiếu tài khoản: vẫn viết case, chạy là Blocked |
| Q-EL-04 | Tên trạng thái lớp: case chỉ ghi nhận nhãn, chưa chấm |
| Q-EL-45 | Ai tạo / công bố / điểm danh trong Trung tâm |

**Chưa có:** ma trận control (textbox, dropdown, ngày…) theo checklist. Spec không liệt kê trường,
cần xem form thật (tài khoản Trung tâm đang không tải được màn lớp — Q-EL-37). Đợt sinh đầu là
case nghiệp vụ theo cây trên; case theo từng control bổ sung sau khi xem được form.
