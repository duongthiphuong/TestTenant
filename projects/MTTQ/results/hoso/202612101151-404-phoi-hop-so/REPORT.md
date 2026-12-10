# Tái hiện 404 — phối hợp Sở Văn hoá cập nhật/hoàn thành tiến độ

- **URL:** https://ubmattran-caobang.ddns.net
- **Thời điểm:** 2026-12-10T04:51:34.152Z
- **Hồ sơ:** KN-20261210-08FAA418
- **Luồng:** Ban → MTTQ → HĐND → UBND → Sở Xây dựng → phối hợp Sở Văn hoá
- **Verdict:** REPRODUCED — có 404 (GET /admin/Petitions/Detail/3a257077-cb6a-db65-2c98-48a374426479 (trang chi tiết))

## Thao tác nhìn thấy (Sở Văn hoá)
- Tiếp nhận
- Lịch sử xử lý chi tiết
- Sở ban ngành thẩm định, xử lý, gửi kết quả Bước hiện tại

## API
```json
{
  "start": {
    "status": 200,
    "msg": ""
  },
  "progress": {
    "status": 200,
    "msg": ""
  },
  "completeProbe": [
    {
      "method": "POST",
      "url": "/api/app/petition-assignment/complete/3a257077-e2ff-1dcb-4343-5924a1f052b3",
      "status": 403,
      "msg": "Vui lòng nhập nội dung kết quả.",
      "ok": false
    },
    {
      "method": "POST",
      "url": "/api/app/petition-assignment/complete/3a257077-e2ff-1dcb-4343-5924a1f052b3",
      "status": 200,
      "msg": "",
      "ok": true
    }
  ]
}
```

## Cleanup
```json
{
  "don": [
    {
      "code": "KN-20261210-08FAA418",
      "deleted": true
    }
  ],
  "donUser": [
    {
      "u": "QA-AT-so-xaydung",
      "deleted": true,
      "http": 204
    },
    {
      "u": "QA-AT-so-vanhoa",
      "deleted": true,
      "http": 204
    }
  ]
}
```