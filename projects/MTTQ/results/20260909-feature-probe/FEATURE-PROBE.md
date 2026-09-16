# Probe — MTTQ đã cập nhật tính năng mới (D-06) chưa?

- **URL:** https://ubmattran-caobang.ddns.net
- **Stamp:** 20260909064427
- **Loại:** đọc UI công khai, **không** submit / không login

## Kết luận

**CHƯA cập nhật theo D-06 trên web công khai — form cũ /gui-phan-anh vẫn mang dấu hiệu luồng cũ**

> **2026-09-09 · Dev:** tạm chưa làm — để lại (`pending/README.md`).

Đối chiếu D-06 (web):
```json
{
  "d06Expected": {
    "mustLogin": true,
    "noCaptcha": true,
    "noAnonymous": true,
    "citizenRegister": true
  },
  "observedWeb": {
    "formAlive": true,
    "captcha": true,
    "anonymous": true,
    "noLoginNeeded": false,
    "mustLogin": false,
    "registerRouteFound": true
  },
  "verdict": "CHƯA cập nhật theo D-06 trên web công khai — form cũ /gui-phan-anh vẫn mang dấu hiệu luồng cũ",
  "note": "App probe cùng ngày 2026-09-09: cũng CHƯA theo D-06 (v1.0.2). Q-MTTQ-82 còn mở."
}
```

## `/gui-phan-anh`
```json
{
  "url": "https://ubmattran-caobang.ddns.net/gui-phan-anh",
  "status": {
    "len": 857,
    "hasCaptcha": true,
    "hasAnonymous": true,
    "noLoginNeeded": false,
    "mustLogin": false,
    "hasRegister": false,
    "hasGuiKn": true,
    "hasBanDc": false,
    "hasTraCuu": true,
    "titleHints": [
      "KIẾN NGHỊ",
      "phản ánh, kiến nghị",
      "phản ánh, kiến nghị",
      "phản ánh, kiến nghị",
      "phản ánh, kiến nghị",
      "kiến nghị"
    ]
  },
  "evidence": "02-gui-phan-anh.png",
  "fields": {
    "labels": [
      "Tôi muốn gửi ẩn danh",
      "Họ và tên",
      "Số điện thoại",
      "Email",
      "Địa chỉ chi tiết",
      "Cấp tỉnh",
      "Cấp xã/phường",
      "Chọn xã/phường giải quyết *",
      "* Nội dung phản ánh, kiến nghị",
      "Kéo thả hoặc chọn để tải tệp lên",
      "* Mã xác minh"
    ],
    "inputs": [
      {
        "tag": "input",
        "type": "checkbox",
        "name": "anonymous",
        "placeholder": "",
        "id": "cvAnonymous"
      },
      {
        "tag": "input",
        "type": "text",
        "name": "fullName",
        "placeholder": "Nhập họ và tên",
        "id": "cvFullName"
      },
      {
        "tag": "input",
        "type": "tel",
        "name": "phone",
        "placeholder": "Nhập số điện thoại",
        "id": "cvPhone"
      },
      {
        "tag": "input",
        "type": "email",
        "name": "email",
        "placeholder": "Nhập email nếu muốn nhận thông báo",
        "id": "cvEmail"
      },
      {
        "tag": "input",
        "type": "text",
        "name": "address",
        "placeholder": "Số nhà, thôn/xóm, tổ...",
        "id": "cvAddress"
      },
      {
        "tag": "input",
        "type": "radio",
        "name": "level",
        "placeholder": "",
        "id": "cvLevel_TINH"
      },
      {
        "tag": "input",
        "type": "radio",
        "name": "level",
        "placeholder": "",
        "id": "cvLevel_XA"
      },
      {
        "tag": "select",
        "type": "",
        "name": "areaWardId",
        "placeholder": "",
        "id": "cvWard_hidden"
      },
      {
        "tag": "select",
        "type": "",
        "name": "",
        "placeholder": "",
        "id": "cvWard"
      },
      {
        "tag": "input",
        "type": "text",
        "name": "",
        "placeholder": "-- Chọn xã/phường --",
        "id": ""
      },
      {
        "tag": "textarea",
        "type": "",
        "name": "content",
        "placeholder": "Nhập rõ nội dung, địa điểm, thời gian, kiến nghị xử lý nếu có",
        "id": "cvContent"
      },
      {
        "tag": "input",
        "type": "file",
        "name": "files",
        "placeholder": "",
        "id": "cvFiles"
      },
      {
        "tag": "input",
        "type": "text",
        "name": "captcha",
        "placeholder": "Nhập mã",
        "id": "cvCaptcha"
      },
      {
        "tag": "input",
        "type": "hidden",
        "name": "",
        "placeholder": "",
        "id": "cvCaptchaId"
      }
    ]
  },
  "head": "TRANG CHỦ GỬI KIẾN NGHỊ TRA CỨU HỒ SƠ TIN TỨC HƯỚNG DẪN SỬ DỤNG Đăng nhập Gửi phản ánh, kiến nghị Thông tin người gửi Tôi muốn gửi ẩn danh Họ và tên Số điện thoại Email Địa chỉ chi tiết Nội dung phản ánh, kiến nghị * Cấp giải quyết Cấp tỉnh Cấp xã/phường * Nội dung phản ánh, kiến nghị File minh chứng Kéo thả hoặc chọn để tải tệp lên Xác minh * Mã xác minh Gửi phản ánh, kiến nghị Huỷ bỏ Ủy ban Mặt "
}
```

## Routes
| Route | Status | Final | Captcha | Ẩn danh | Không cần login |
|---|---|---|---|---|---|
| `/` | 200 | `/` | false | false | false |
| `/gui-phan-anh` | 200 | `/gui-phan-anh` | true | true | false |
| `/Account/Login` | 200 | `/admin/Account/Login` | false | false | false |
| `/Account/Register` | 200 | `/admin/Account/Register` | false | false | false |
| `/admin/Account/Login` | 200 | `/admin/Account/Login` | false | false | false |
| `/citizen` | 404 | `/Error?httpStatusCode=404` | false | false | false |
| `/Citizen` | 404 | `/Error?httpStatusCode=404` | false | false | false |
| `/cong-dan` | 404 | `/Error?httpStatusCode=404` | false | false | false |
| `/lang-nghe` | 404 | `/Error?httpStatusCode=404` | false | false | false |
| `/lang-nghe-dan-noi` | 404 | `/Error?httpStatusCode=404` | false | false | false |
| `/gui-kien-nghi` | 404 | `/Error?httpStatusCode=404` | false | false | false |
| `/kien-nghi` | 404 | `/Error?httpStatusCode=404` | false | false | false |
| `/tra-cuu` | 200 | `/tra-cuu` | true | false | false |
| `/Identity/Account/Register` | 404 | `/admin/Error?httpStatusCode=404` | false | false | false |
| `/Identity/Account/Login` | 404 | `/admin/Error?httpStatusCode=404` | false | false | false |
