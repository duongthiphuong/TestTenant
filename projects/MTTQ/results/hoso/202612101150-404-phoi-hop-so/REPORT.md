# Tái hiện 404 — phối hợp Sở Văn hoá cập nhật/hoàn thành tiến độ

- **URL:** https://ubmattran-caobang.ddns.net
- **Thời điểm:** 2026-12-10T04:50:22.302Z
- **Hồ sơ:** KN-20261210-32189E60
- **Luồng:** Ban → MTTQ → HĐND → UBND → Sở Xây dựng → phối hợp Sở Văn hoá
- **Verdict:** CHƯA BẮT ĐƯỢC 404 trên API/UI lượt này — progress HTTP 200; completeProbe=403,200; UI update=undefined; UI complete=undefined

## Thao tác nhìn thấy (Sở Văn hoá)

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
      "url": "/api/app/petition-assignment/complete/3a257076-ce86-826f-6182-d0411e20bbc9",
      "status": 403,
      "msg": "Vui lòng nhập nội dung kết quả.",
      "ok": false
    },
    {
      "method": "POST",
      "url": "/api/app/petition-assignment/complete/3a257076-ce86-826f-6182-d0411e20bbc9",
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
      "code": "KN-20261210-32189E60",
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