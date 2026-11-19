# DIFF-SCAN HKG imeeting 2026-11-18T09-27-12

- URL thực tế: https://imeeting.ddns.net/admin
- Tenant: null
- Alias: admin_A
- Bundle: https://imeeting.ddns.net/assets/app-CCIf4sMQ.js
- Mode: read-only
- Evidence: `C:/Users/qctec/Downloads/QC/projects/HKG/results/diff-scan-imeeting-2026-11-18T09-27-12`

## Menu
- iMeeting
- Trang chủ
- Quản lý phiên họp
- Quản lý phiếu
- Thư viện tài liệu
- Quản trị hệ thống

## Module
| ID | Tên | OK | HTTP | notFound | oldMarkers | newMarkers | Lỗi |
|---|---|---|---|---|---|---|---|
| home | Trang chủ | true | 200 | false |  |  |  |
| meetings | Danh sách phiên họp | true | 200 | false |  |  |  |
| scheduler | Lịch cá nhân | true | 200 | false |  |  |  |
| scheduler-org | Lịch đơn vị | true | 200 | false |  |  |  |
| types | Loại phiên họp | true | 200 | false |  |  |  |
| rooms | Phòng họp | true | 200 | false |  |  |  |
| guests | Khách mời | true | 200 | false |  |  |  |
| votings | Biểu quyết (hub) | true | 200 | false |  |  |  |
| surveys | Phiếu / khảo sát | true | 200 | false |  |  |  |
| my-surveys | Phiếu của tôi | true | 200 | false |  |  |  |
| opinion | Phiếu lấy ý kiến (meetings) | true | 200 | true |  |  |  |
| opinion-tpl | Mẫu phiếu (meetings) | true | 200 | true |  |  |  |
| library-root | Thư viện (root) | true | 200 | false |  |  |  |
| library-mtg | Thư viện (meetings) | true | 200 | true |  |  |  |
| cal-managers | QL lịch đơn vị | true | 200 | true |  |  |  |
| download-app | Tải ứng dụng | true | 200 | true |  |  |  |

## Forms (Thêm mới, không lưu)
```json
{
  "meetings": {
    "opened": true,
    "title": "Tạo mới phiên họp",
    "labels": [
      "Thông tin phiên họp",
      "Nội dung phiên họp",
      "Tài liệu",
      "Phiếu lấy ý kiến",
      "Sơ đồ chỗ ngồi",
      "Xem trước",
      "Tiêu đề *",
      "Loại phiên họp",
      "Địa điểm *",
      "Thời gian bắt đầu *",
      "Thời gian kết thúc *",
      "Người tham gia Chưa có người tham gia 0",
      "Khách mời Chưa có khách mời 0",
      "Người hỗ trợ Chưa có người hỗ trợ 0",
      "Cấu hình nâng cao Giấy mời và thông báo"
    ],
    "switches": [],
    "oldMarkers": [],
    "newMarkers": []
  },
  "types": {
    "opened": true,
    "title": "Thêm loại phiên họp",
    "labels": [
      "Tên loại phiên họp",
      "Mô tả",
      "Địa điểm mặc định",
      "Trạng thái",
      "Thành phần tham gia mặc định",
      "Chủ trì",
      "Thư ký",
      "Người tham gia",
      "Khách mời",
      "Người hỗ trợ"
    ],
    "switches": [],
    "oldMarkers": [],
    "newMarkers": []
  },
  "rooms": {
    "opened": true,
    "title": "Thêm phòng họp",
    "labels": [
      "Mã phòng họp",
      "Tên phòng",
      "Trạng thái",
      "Kinh độ",
      "Vĩ độ",
      "Sơ đồ phòng họp"
    ],
    "switches": [],
    "oldMarkers": [],
    "newMarkers": []
  },
  "guests": {
    "opened": true,
    "title": "Thêm khách mời",
    "labels": [
      "Ảnh đại diện",
      "Họ và tên",
      "Ngày sinh",
      "Giới tính",
      "Nam",
      "Nữ",
      "Hiển thị giới tính trước họ và tên",
      "Trạng thái hoạt động",
      "Hoạt động",
      "Không hoạt động",
      "Đơn vị",
      "Chức vụ",
      "Số điện thoại",
      "Email",
      "Nhận lịch họp qua Email"
    ],
    "switches": [
      {
        "on": false,
        "near": "Hiển thị giới tính trước họ và tên"
      },
      {
        "on": false,
        "near": "Nhận lịch họp qua Email"
      }
    ],
    "oldMarkers": [],
    "newMarkers": []
  },
  "surveys": {
    "opened": true,
    "title": "Tạo mới phiếu biểu quyết\nBản nháp\nCho phép xem thông tin biểu quyết",
    "labels": [
      "Mẫu phiếu",
      "Tiêu đề *",
      "Chọn thời gian biểu quyết",
      "Chọn thời điểm kết thúc biểu quyết",
      "Thời gian biểu quyết",
      "Thời điểm kết thúc biểu quyết",
      "Vấn đề 1",
      "Biểu quyết",
      "Chọn 1 phương án",
      "Chọn nhiều phương án",
      "Nội dung biểu quyết *"
    ],
    "switches": [
      {
        "on": false,
        "near": ""
      },
      {
        "on": false,
        "near": ""
      }
    ],
    "oldMarkers": [],
    "newMarkers": []
  }
}
```

## Documents
```json
{
  "listStatus": 200,
  "count": 0,
  "picked": null
}
```

## Findings
1. **[OBS]** ENV: Modules OK visible=11; notFound=opinion,opinion-tpl,library-mtg,cal-managers,download-app; fail=0
2. **[CHANGE]** ENV/URL: hopkhonggiay.ddns.net/auth/login → 404; app chạy qua imeeting.ddns.net (OIDC auth vẫn host hopkhonggiay Account/Login). testproject.yml/w3-lib còn trỏ hopkhonggiay.
3. **[UNKNOWN]** Tài liệu phiên: Chưa mở được UI tài liệu phiên để đối chiếu
4. **[OBS]** Form thêm phiên: labels=Thông tin phiên họp | Nội dung phiên họp | Tài liệu | Phiếu lấy ý kiến | Sơ đồ chỗ ngồi | Xem trước | Tiêu đề * | Loại phiên họp | Địa điểm * | Thời gian bắt đầu * | Thời gian kết thúc * | Người tham gia Chưa có người tham gia 0 | Khách mời Chưa có khách mời 0 | Người hỗ trợ Chưa có người hỗ trợ 0 | Cấu hình nâng cao Giấy mời và thông báo

## Errors
- (không)