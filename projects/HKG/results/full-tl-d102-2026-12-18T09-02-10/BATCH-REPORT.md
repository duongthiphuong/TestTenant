# Full TL D-102 2026-12-18T09-02-10

- UI: https://imeeting.ddns.net
- API: https://hopkhonggiay.ddns.net
- Alias: admin_A (+ đa vai khi chạy)
- Bundle: https://imeeting.ddns.net/assets/app-CZGmFnbk.js
- Self-test: ĐẠT 29/29 · bộ chấm 4/4
- Tổng: 5 · PASS 2 · FAIL 3 · BLOCKED 0

| ID | Status | Summary |
|---|---|---|
| HKG_TLC_103 | PASS | Có Tài liệu chung, không chủ đề |
| HKG_TLC_115 | PASS | File Đã duyệt trong nhóm gốc |
| HKG_TLT_130 | FAIL | nhóm Mat của nội dung đã mất |
| HKG_TLT_131 | FAIL | không bị chặn trùng tên khác phạm vi |
| HKG_TLT_134 | FAIL | file từ thư viện nằm trong phiên (nhóm Mật) |

## Cleanup
```json
[
  {
    "id": "909a253a-ab31-f869-32d3-c6fef5161bbb",
    "title": "QA-AUTOTEST TLC_103 202612180902",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  },
  {
    "id": "909a253a-5db4-97ea-f51c-658982dab514",
    "title": "QA-AUTOTEST TLC_115 202612180902",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  },
  {
    "id": "919a253a-8cf7-60ac-8f7f-7a74a3c0a2d7",
    "title": "QA-AUTOTEST TLT_130 202612180902",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  },
  {
    "id": "939a253a-b2a1-c71b-022e-680fd65ad1ac",
    "title": "QA-AUTOTEST TLT_131 202612180902",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  },
  {
    "id": "949a253a-d1c4-d345-f1d0-0b33f5b1b7ed",
    "title": "QA-AUTOTEST TLT_134 202612180902",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  }
]
```