# Seed roles pass 2

- URL: `https://hopkhonggiay.ddns.net` · Prefix `QA-AUTOTEST-R2-2026091706` · 2026-09-17T06:11:55.286Z

## Mẫu phiếu
```json
{
  "ok": false,
  "name": "QA-AUTOTEST-R2-2026091706-mau-phieu",
  "filled": {
    "ok": true,
    "inputs": 7
  },
  "after": "Trang chủ Phiên họp Phiếu biểu quyết Phiếu biểu quyết của tôi Quản lý mẫu phiếu Quản lý phiếu biểu quyết Cấu hình biểu mẫu Thư viện tài liệu Tải ứng dụng Quản trị Danh sách mẫu phiếu Thêm mới Xóa Tiêu đề Người tạo Thời gian tạo Thời gian cập nhập Hành động 3 admin 04/09/2026 11:44 04/09/2026 11:44 Tempalte 2 admin 04/09/2026 10:33 04/09/2026 10:33 Template admin 04/09/2026 10:32 04/09/2026 10:32 1"
}
```

## User tạo mới
- nguoi_duyet_tl: FAIL 
- nguoi_chuan_bi_tl: FAIL 
- nguoi_uy_quyen: FAIL 
- quan_tri_phien: FAIL 

## Khách mời
```json
{
  "ok": false,
  "name": "QA-AUTOTEST-R2-2026091706-khach"
}
```

## Share TL
- shareBtn: Chia sẻ tài liệu
- hasExpiry on modal: false
- thanh_vien thấy file: false

## L-02
```json
{
  "title": "QA-AUTOTEST-R2-2026091706-L02",
  "steps": [
    "Bản nháp",
    "Chờ duyệt",
    "Công bố"
  ],
  "create": {
    "found": true,
    "text": " QA-AUTOTEST-R2-2026091706-L02 Sync daily 18:23 03/09/2026 22:23 03/10/2026 Phòng họp Ban Thường vụ (Phòng 101) Bản nháp ",
    "badge": "Bản nháp"
  },
  "afterGui": {
    "found": true,
    "text": " QA-AUTOTEST-R2-2026091706-L02 Sync daily 18:23 03/09/2026 22:23 03/10/2026 Phòng họp Ban Thường vụ (Phòng 101) Chờ duyệt ",
    "badge": "Chờ duyệt"
  },
  "afterPub": {
    "clicked": "Công bố",
    "found": true,
    "text": " QA-AUTOTEST-R2-2026091706-L02 Sync daily 18:23 03/09/2026 22:23 03/10/2026 Phòng họp Ban Thường vụ (Phòng 101) Công bố ",
    "badge": "Công bố"
  },
  "clickedCard": true,
  "join": null,
  "startClicked": null,
  "body": "Trang chủ Phiên họp Quản lý phiên họp Quản lý lịch họp cá nhân Phiếu biểu quyết Tải ứng dụng Danh sách phiên họp Thêm mới Xóa Tìm kiếm nâng cao Tiêu đề: QA-AUTOTEST-R2-2026091706-L02 Bỏ chọn tất cả Tiêu đề Loại phiên họp Thời gian bắt đầu Thời gian kết thúc Địa điểm Trạng thái Hành động QA-AUTOTEST-R2-2026091706-L02 Sync daily 18:23 03/09/2026 22:23 03/10/2026 Phòng họp Ban Thường vụ (Phòng 101) Công bố QA-AUTOTEST-R2-2026091706-L02 Sync daily 18:23 03/09/2026 22:23 03/10/2026 Phòng họp Ban Thườ",
  "ok": false,
  "toastFail": false
}
```

## Case đề xuất
- `HKG_PROP_SHARE_01` Chia sẻ tài liệu cá nhân cho user khác — kiểm người nhận thấy file
- `HKG_PROP_SHARE_02` Đưa vào thư viện dùng chung — quyền thấy theo role
- `HKG_PROP_EXPIRY_01` Badge hết hạn tài liệu/công việc (Figma) — nếu có field trên form share/chi tiết
- `HKG_PROP_ROLE_MENU` Ma trận menu: admin có Users; thanh_vien không
- `HKG_PROP_ROLE_MEETING` Phiên do admin tạo + mời — từng role thấy đúng quyền thao tác

Cleanup: {"deleted":10,"prefix":"QA-AUTOTEST-R2-2026091706"}
Evidence: C:\Users\PCTEST\Downloads\TestTenant\projects\HKG\results\seed-roles-pass2-2026-09-17T06-11-55