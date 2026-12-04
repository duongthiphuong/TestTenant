# Full TL D-102 2026-12-03T04-25-42

- UI: https://imeeting.ddns.net
- API: https://hopkhonggiay.ddns.net
- Alias: admin_A (+ đa vai khi chạy)
- Bundle: https://imeeting.ddns.net/assets/app-D2NDhJPC.js
- Self-test: ĐẠT 29/29 · bộ chấm 4/4
- Tổng: 3 · PASS 2 · FAIL 1 · BLOCKED 0

| ID | Status | Summary |
|---|---|---|
| HKG_TLC_118 | PASS | Nội dung có nhóm gốc riêng |
| HKG_TLC_119 | PASS | Đã thêm file trong ngữ cảnh nội dung (đối chiếu ảnh phiên/ND) |
| HKG_TLT_128 | FAIL | {"foundLabel":true,"buttons":["Quay lại","Phiên họp","ant-tabs-nav-more","Clear","Clear","Chi tiết thành phần tham dự","Xóa Chủ trì","Thư ký1 đã chọn1","Thêm Thư ký","Xóa QA QA-AUTOTEST Thư ký","Người |

## Cleanup
```json
[
  {
    "id": "534c253a-f3b3-8721-c707-2d925a4e9c27",
    "title": "QA-AUTOTEST TLC_118 202612030425",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  },
  {
    "id": "544c253a-b958-a1e0-6f67-9bff2622f6b6",
    "title": "QA-AUTOTEST TLC_119 202612030425",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  },
  {
    "id": "544c253a-c3fa-24ab-547f-8b88b64df875",
    "title": "QA-AUTOTEST TLT_128 202612030425",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  }
]
```