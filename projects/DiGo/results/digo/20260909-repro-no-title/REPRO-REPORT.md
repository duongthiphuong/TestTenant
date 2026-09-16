# Repro — chỉ đạo không tiêu đề

- **URL:** https://digital-gov.ddns.net
- **Tài khoản:** `nguyenvanhung` (Thất Khê)
- **Stamp:** 20260909041616
- **Kết luận:** TÁI HIỆN ĐƯỢC — Lưu nháp tạo bản ghi title rỗng

## Cách làm
1. Tạo mới Phát hành chỉ đạo
2. Điền Nội dung `QA body`, **để trống Tiêu đề**
3. Bấm **Lưu nháp**

## Kết quả
```json
{
  "createdId": "3a23968e-9bee-1b32-c163-ced738d9e198",
  "afterUrl": "https://digital-gov.ddns.net/admin/directives/publications/create/3a23968e-9bee-1b32-c163-ced738d9e198",
  "apiHits": [
    {
      "method": "POST",
      "status": 200,
      "url": "https://digital-gov.ddns.net/api/directive/directives/save",
      "reqContent": "QA body",
      "resId": "3a23968e-9bee-1b32-c163-ced738d9e198",
      "resTitle": "",
      "resCode": null,
      "resLifecycle": 0
    }
  ],
  "verify": {
    "status": 200,
    "id": "3a23968e-9bee-1b32-c163-ced738d9e198",
    "code": null,
    "title": "",
    "titleIsBlank": true,
    "content": "QA body",
    "lifecycleStatus": 0,
    "wizardStep": 1
  },
  "originalStillBlank": {
    "status": 200,
    "title": "",
    "content": "QA body",
    "lifecycleStatus": 0
  },
  "cleanup": {
    "status": 204
  }
}
```
