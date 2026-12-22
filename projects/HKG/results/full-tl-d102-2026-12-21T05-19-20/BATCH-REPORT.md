# Full TL D-102 2026-12-21T05-19-20

- UI: https://imeeting.ddns.net
- API: https://hopkhonggiay.ddns.net
- Alias: admin_A (+ đa vai khi chạy)
- Bundle: https://imeeting.ddns.net/assets/app-CZGmFnbk.js
- Self-test: ĐẠT 29/29 · bộ chấm 4/4
- Tổng: 7 · PASS 2 · FAIL 5 · BLOCKED 0

| ID | Status | Summary |
|---|---|---|
| HKG_TLC_117 | PASS | Thấy ô người duyệt; khóa=null |
| HKG_TLT_115 | FAIL | Còn input khoảng trắng |
| HKG_TLT_119 | FAIL | nhóm Mat đã mất |
| HKG_TLC_116 | PASS | Có ô chuẩn bị + chọn được TV |
| HKG_TLT_130 | FAIL | nhóm Mat của nội dung đã mất |
| HKG_TLT_131 | FAIL | không bị chặn trùng tên khác phạm vi |
| HKG_TLT_134 | FAIL | file từ thư viện nằm trong phiên (nhóm Mật) |

## Cleanup
```json
[
  {
    "id": "37a9253a-fb41-88d3-862d-826ebe513217",
    "title": "QA-AUTOTEST TLC_117 202612210519",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  },
  {
    "id": "38a9253a-ba34-f93e-d302-45a7fbf10357",
    "title": "QA-AUTOTEST TLT_115 202612210519",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  },
  {
    "id": "38a9253a-1ad1-3e66-eb15-e3a454b1e4cd",
    "title": "QA-AUTOTEST TLT_119 202612210519",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  },
  {
    "id": "3ba9253a-125a-128a-9e24-72e31d5fe56a",
    "title": "QA-AUTOTEST TLC_116 202612210519",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  },
  {
    "id": "3ca9253a-5a24-a984-dd1d-9a2f32007e58",
    "title": "QA-AUTOTEST TLT_130 202612210519",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  },
  {
    "id": "3da9253a-37d7-4ebf-302c-504a64008534",
    "title": "QA-AUTOTEST TLT_131 202612210519",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  },
  {
    "id": "3ea9253a-e6ff-09c4-67ce-ce8349052085",
    "title": "QA-AUTOTEST TLT_134 202612210519",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  }
]
```