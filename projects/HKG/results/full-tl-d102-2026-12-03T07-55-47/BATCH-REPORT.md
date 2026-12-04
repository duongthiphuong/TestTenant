# Full TL D-102 2026-12-03T07-55-47

- UI: https://imeeting.ddns.net
- API: https://hopkhonggiay.ddns.net
- Alias: admin_A (+ đa vai khi chạy)
- Bundle: https://imeeting.ddns.net/assets/app-D2NDhJPC.js
- Self-test: ĐẠT 29/29 · bộ chấm 4/4
- Tổng: 13 · PASS 0 · FAIL 1 · BLOCKED 12

| ID | Status | Summary |
|---|---|---|
| HKG_TLP_156 | BLOCKED | [TOOL] locator.click: Element is not visible |
| HKG_TLP_157 | BLOCKED | [DATA] Tiền đề thiếu: file chưa hiện cho admin_A nên không chấm người ngoài |
| HKG_TLP_158 | BLOCKED | [TOOL] locator.click: Element is not visible |
| HKG_TLP_159 | BLOCKED | [TOOL] locator.click: Element is not visible |
| HKG_TLP_160 | BLOCKED | [TOOL] Không thấy nút thêm nhóm trong ngữ cảnh nội dung |
| HKG_TLP_161 | BLOCKED | [TOOL] locator.click: Element is not visible |
| HKG_GCN_119 | FAIL | ✓ có hộp thoại/ô chọn nhóm đích (Chọn nhóm tài liệu đích Chọn nhóm tài liệu Hủy Xác nhận) · ✗ mặc định «Tài liệu chung» của phiên (Chọn nhóm tài liệu đích Chọn nhóm tài liệu Hủy Xác nhận) · ✓ không có ô chọn chủ đề · ✓ file gốc vẫn ở kho cá nhân (QA-AUTOTEST GCN_119 202612030755 TL1.pdf) · ✗ bản copy nằm ở nhóm gốc của phiên |
| HKG_GCN_120 | BLOCKED | [TOOL] Tạo thư mục xong nhưng không thấy dòng thư mục |
| HKG_GCN_121 | BLOCKED | [TOOL] Thêm nhóm «QA-AUTOTEST GCN_121 202612030755 Mat» không còn sau khi Lưu/mở lại (không dựng được tiền đề) |
| HKG_GCN_122 | BLOCKED | [TOOL] Thêm nhóm «QA-AUTOTEST GCN_122 202612030755 Mat» không còn sau khi Lưu/mở lại (không dựng được tiền đề) |
| HKG_GCN_123 | BLOCKED | [TOOL] Hộp thoại gửi duyệt không chọn được đích /Tài liệu chung/RootGroupName/ (nội dung hộp: Chọn nhóm tài liệu đích Chọn nhóm tài liệu Hủy Xác nhận) |
| HKG_GCN_124 | BLOCKED | [TOOL] Không tạo được phiên Bản nháp bằng UI (toast: ) |
| HKG_GCN_125 | BLOCKED | [ENV] Case bắt buộc phiên «Đang diễn ra». Dự án cấm bấm «Bắt đầu phiên» (Q-HKG-106 / L-02 ADO #7982) → chưa dựng được tiền đề, Blocked không Failed. |

## Cleanup
```json
[
  {
    "id": "144d253a-8b03-ccb7-c830-be9ab0674a87",
    "title": "QA-AUTOTEST TLP_156 202612030755",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  },
  {
    "id": "144d253a-40c0-a807-8587-1b0a7d451f60",
    "title": "QA-AUTOTEST TLP_157 202612030755",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  },
  {
    "id": "154d253a-be59-873e-c9e1-74b4005e4ae4",
    "title": "QA-AUTOTEST TLP_158 202612030755",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  },
  {
    "id": "164d253a-3c14-488d-21e5-97f9abfcf30b",
    "title": "QA-AUTOTEST TLP_159 202612030755",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  },
  {
    "id": "164d253a-e3cd-8139-2f1f-e4f54cc3aad8",
    "title": "QA-AUTOTEST TLP_160 202612030755",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  },
  {
    "id": "174d253a-662d-2b95-d395-c90740093e83",
    "title": "QA-AUTOTEST TLP_161 202612030755",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  },
  {
    "id": "174d253a-b1e8-8e71-352e-0573ec085f95",
    "title": "QA-AUTOTEST GCN_119 202612030755",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  },
  {
    "id": "194d253a-24af-59a9-0993-167348ce37e1",
    "title": "QA-AUTOTEST GCN_120 202612030755",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  },
  {
    "id": "1a4d253a-e86d-982e-752c-61b2ae6c4014",
    "title": "QA-AUTOTEST GCN_121 202612030755",
    "steps": [
      "deletes:403",
      "cancel:409",
      "deletes:403",
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  },
  {
    "id": "1b4d253a-511e-5455-6f90-4f3c0d94ad27",
    "title": "QA-AUTOTEST GCN_122 202612030755",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  },
  {
    "id": "1b4d253a-40b9-7791-de25-bb1d491d4f4c",
    "title": "QA-AUTOTEST GCN_123 202612030755",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  }
]
```