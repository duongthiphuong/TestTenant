# Tái hiện 404 — phối hợp Sở Văn hoá cập nhật/hoàn thành tiến độ

- **URL:** https://ubmattran-caobang.ddns.net
- **Thời điểm:** 2026-12-10T05:01:46.872Z
- **Hồ sơ:** KN-20261210-B5DB6979
- **Luồng:** Ban → MTTQ → HĐND → UBND → Sở Xây dựng → phối hợp Sở Văn hoá
- **Verdict:** CHƯA BẮT ĐƯỢC 404 — UI VH landed={"tried":"/admin/Petitions/Detail/3a257081-25c4-d345-38e6-0b54472526f3","finalUrl":"/admin/Petitions/Detail/3a257081-25c4-d345-38e6-0b54472526f3","http":200,"is404":false,"hasPetition":true,"title":"Lắng nghe dân nói Bảng quản trị nội bộ Quản trị Hồ sơ kiến nghị Báo cáo Hướng dẫn sử dụng Chi tiết hồ sơ Chi tiết hồ sơ Danh sách KN-20261210-B5DB6979 Công khai hồ sơ Không công kh"}; progress HTTP -; complete=403,200

## Thao tác nhìn thấy (Sở Văn hoá)
- Tiếp nhận
- Lịch sử xử lý chi tiết
- Sở ban ngành thẩm định, xử lý, gửi kết quả Bước hiện tại

## API
```json
{
  "start": {
    "status": "-",
    "msg": "skip"
  },
  "progress": {
    "status": "-",
    "msg": "skip"
  },
  "completeProbe": [
    {
      "method": "POST",
      "url": "/api/app/petition-assignment/complete/3a257081-3e56-40db-add8-3c7a1817708c",
      "status": 403,
      "msg": "Vui lòng nhập nội dung kết quả.",
      "ok": false
    },
    {
      "method": "POST",
      "url": "/api/app/petition-assignment/complete/3a257081-3e56-40db-add8-3c7a1817708c",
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
      "code": "KN-20261210-B5DB6979",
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