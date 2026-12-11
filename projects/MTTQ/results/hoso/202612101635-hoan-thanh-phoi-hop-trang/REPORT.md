# Bấm Hoàn thành — phần giao đơn vị phối hợp

Hồ sơ `KN-20261210-E221C60A`. Tài khoản `trang` mở được trang chi tiết HTTP 200.
Trong «Đơn vị phối hợp trong bước này», thẻ Sở Văn hoá, Thể thao và Du lịch đang «Đang làm».
Bấm «Cập nhật tiến độ», điền tiến độ 50% và nội dung kết quả vì hai ô này bắt buộc, rồi bấm «Hoàn thành» và «Đồng ý».
POST `handler=CompleteAssignment` trả HTTP 302 về trang chi tiết. Trang sau đó vẫn là chi tiết hồ sơ, thẻ phối hợp chuyển «Hoàn thành» 50%. Không có HTTP 404.

## Bài học UI / TC đề xuất
| # | Quan sát trên UI | Case/ID đề xuất | Đã ghi vào CASE-LIST? |
|---|---|---|---|
| L1 | Nút «Hoàn thành» nằm trong modal «Cập nhật tiến độ» của thẻ phối hợp, không nằm sẵn trên thẻ | Case hoàn thành phối hợp phải mở «Cập nhật tiến độ» trước | chưa |

## Dấu vân tay môi trường
- URL đã bắn vào: https://ubmattran-caobang.ddns.net/Petitions/Detail/3a25716a-09af-a82d-45d3-243fb1c18195?returnUrl=%2Fadmin%2FPetitions%3FCurrentPage%3D1%26PageSize%3D10%26AccessMode%3DProcessing
- Tài khoản: trang
- Thời điểm: 2026-12-10T09:35:14.821Z
- Sau đăng nhập: /admin/Home
- Mở hồ sơ: HTTP 200 · /Petitions/Detail/3a25716a-09af-a82d-45d3-243fb1c18195?returnUrl=%2Fadmin%2FPetitions%3FCurrentPage%3D1%26PageSize%3D10%26AccessMode%3DProcessing
- Kết quả: KHÔNG thấy 404 sau khi bấm Hoàn thành

## Nút nhìn thấy
- Danh sách
- Xem thêm
- Xem
- Cập nhật tiến độ
- Lịch sử xử lý chi tiết
- 22

## Sau thao tác
```json
{
  "url": "/Petitions/Detail/3a25716a-09af-a82d-45d3-243fb1c18195",
  "is404Page": false,
  "bodyHead": "Lắng nghe dân nói Bảng quản trị nội bộ Quản trị Hồ sơ kiến nghị Báo cáo Hướng dẫn sử dụng Chi tiết hồ sơ Chi tiết hồ sơ Danh sách KN-20261210-E221C60A Công khai hồ sơ Không công khai Công khai kết quả Nội bộ Cấp thụ lý Tỉnh Người gửi admin Aad Ẩn danh Đối tượng Nông dân Công nhân Xem thêm Điện thoại 0123456789 Email admin@abp.io Email thông báo kết quả Chưa gửi (kết quả chưa công khai) Địa chỉ 36 Xuân La Ngày tiếp nhận 10/12/2026 Đơn vị đang xử lý Công an tỉnh Giai đoạn Sở ban ngành thẩm định, xử lý, gửi kết quả Trạng thái Đang xử lý Hạn xử lý — Lĩnh vực Chưa phân loại Nguồn hồ sơ Công dân gửi trực tiếp Nội dung kiến nghị Nội dung kiến nghị 13 File đính kèm File người dân gửi / minh chứng Ch",
  "related": [
    {
      "status": 302,
      "method": "POST",
      "url": "/Petitions/Detail/3a25716a-09af-a82d-45d3-243fb1c18195?handler=CompleteAssignment",
      "location": "/Petitions/Detail/3a25716a-09af-a82d-45d3-243fb1c18195"
    },
    {
      "status": 200,
      "method": "GET",
      "url": "/Themes/LeptonX/Global/side-menu/css/bootstrap-light.css",
      "location": ""
    },
    {
      "status": 200,
      "method": "GET",
      "url": "/Themes/LeptonX/Global/side-menu/css/light.css",
      "location": ""
    },
    {
      "status": 200,
      "method": "GET",
      "url": "/__bundles/LeptonX.Global.14F0D49F1E8ADDFD21371A540BE6DF90.css?_v=639324885946316799",
      "location": ""
    },
    {
      "status": 200,
      "method": "GET",
      "url": "/__bundles/css.petition-workspace.CC1982160B82C5C741E7DD069C183830.css?_v=639324886163567305",
      "location": ""
    },
    {
      "status": 200,
      "method": "GET",
      "url": "/__bundles/css.cv-file-item.D217130B58812015A910E417F62F3FA3.css?_v=639324886163605680",
      "location": ""
    },
    {
      "status": 200,
      "method": "GET",
      "url": "/__bundles/css.cv-file-media.8DA7C3FD9B909C043DBD81AE68698FB9.css?_v=639324886163634294",
      "location": ""
    },
    {
      "status": 200,
      "method": "GET",
      "url": "/__bundles/css.document-preview-modal.35454369754F3EC136C2C5897134F101.css?_v=639324886163665999",
      "location": ""
    },
    {
      "status": 200,
      "method": "GET",
      "url": "/public-ui/assets/logo.png",
      "location": ""
    },
    {
      "status": 200,
      "method": "GET",
      "url": "/api/account/profile-picture-file/3a257067-db38-967c-84b7-bfa09cb0b0f8",
      "location": ""
    },
    {
      "status": 200,
      "method": "GET",
      "url": "/libs/@fortawesome/fontawesome-free/webfonts/fa-solid-900.woff2",
      "location": ""
    },
    {
      "status": 200,
      "method": "GET",
      "url": "/Themes/LeptonX/Global/side-menu/libs/bootstrap-icons/font/fonts/bootstrap-icons.woff2?30af91bf14e37666a085fb8a161ff36d",
      "location": ""
    },
    {
      "status": 200,
      "method": "GET",
      "url": "/Petitions/Detail/3a25716a-09af-a82d-45d3-243fb1c18195",
      "location": ""
    },
    {
      "status": 200,
      "method": "GET",
      "url": "/__bundles/LeptonX.Global.AA1FFC0836A45DD6AD64F8C2343906E7.js?_v=639324885953981891",
      "location": ""
    },
    {
      "status": 304,
      "method": "GET",
      "url": "/libs/jquery-validation/localization/messages_vi.js?_v=639319166960000000",
      "location": ""
    },
    {
      "status": 304,
      "method": "GET",
      "url": "/libs/select2/js/i18n/vi.js?_v=639319948860000000",
      "location": ""
    },
    {
      "status": 304,
      "method": "GET",
      "url": "/libs/timeago/locales/jquery.timeago.vi.js?_v=639319166840000000",
      "location": ""
    },
    {
      "status": 304,
      "method": "GET",
      "url": "/libs/bootstrap-datepicker/locales/bootstrap-datepicker.vi.min.js?_v=639319166680000000",
      "location": ""
    },
    {
      "status": 304,
      "method": "GET",
      "url": "/libs/moment/locale/vi.js?_v=639319167040000000",
      "location": ""
    },
    {
      "status": 302,
      "method": "GET",
      "url": "/Abp/ApplicationLocalizationScript?cultureName=vi",
      "location": "/admin/Abp/ApplicationLocalizationScript?cultureName=vi"
    },
    {
      "status": 302,
      "method": "GET",
      "url": "/Abp/ApplicationConfigurationScript",
      "location": "/admin/Abp/ApplicationConfigurationScript"
    },
    {
      "status": 302,
      "method": "GET",
      "url": "/Abp/ServiceProxyScript",
      "location": "/admin/Abp/ServiceProxyScript"
    },
    {
      "status": 200,
      "method": "GET",
      "url": "/js/syncfusion/locales/vi.json",
      "location": ""
    },
    {
      "status": 200,
      "method": "GET",
      "url": "/__bundles/js.cv-file-item.696DE7141F412F054D7499615146221C.js?_v=639324886163979705",
      "location": ""
    },
    {
      "status": 200,
      "method": "GET",
      "url": "/__bundles/js.cv-text-clamp.01FEEFF3E89A70576C73EFA51BC61387.js?_v=639324886164002280",
      "location": ""
    },
    {
      "status": 200,
      "method": "GET",
      "url": "/__bundles/js.pages.document-preview-modal.04797E503B4AE16B86A30F4C15AB98D3.js?_v=639324886164060655",
      "location": ""
    },
    {
      "status": 200,
      "method": "GET",
      "url": "/__bundles/js.pages.cv-media-gallery.DE858F9EA34B1682BA5582ACDD1CA609.js?_v=639324886164112958",
      "location": ""
    },
    {
      "status": 200,
      "method": "GET",
      "url": "/__bundles/js.cv-public-result-email.14C2392B29A6988C1CE80274997E9896.js?_v=639324886164136391",
      "location": ""
    },
    {
      "status": 200,
      "method": "GET",
      "url": "/__bundles/js.pages.petition-detail.6CF7CAC198768FFE1D284E8362876F93.js?_v=639324886164597747",
      "location": ""
    },
    {
      "status": 200,
      "method": "GET",
      "url": "/js/admin-shell.oo6o3356fw.js",
      "location": ""
    },
    {
      "status": 200,
      "method": "GET",
      "url": "/admin/Abp/ApplicationConfigurationScript",
      "location": ""
    },
    {
      "status": 200,
      "method": "GET",
      "url": "/admin/Abp/ServiceProxyScript",
      "location": ""
    },
    {
      "status": 200,
      "method": "GET",
      "url": "/admin/Abp/ApplicationLocalizationScript?cultureName=vi",
      "location": ""
    },
    {
      "status": 200,
      "method": "GET",
      "url": "/api/app/user-notification/unread-count",
      "location": ""
    },
    {
      "status": 200,
      "method": "POST",
      "url": "/signalr-hubs/system-notification/negotiate?negotiateVersion=1",
      "location": ""
    }
  ],
  "net404": [],
  "all404": []
}
```
