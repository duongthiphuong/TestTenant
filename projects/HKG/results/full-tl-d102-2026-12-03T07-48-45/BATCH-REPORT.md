# Full TL D-102 2026-12-03T07-48-45

- UI: https://imeeting.ddns.net
- API: https://hopkhonggiay.ddns.net
- Alias: admin_A (+ đa vai khi chạy)
- Bundle: https://imeeting.ddns.net/assets/app-D2NDhJPC.js
- Self-test: ĐẠT 29/29 · bộ chấm 4/4
- Tổng: 12 · PASS 0 · FAIL 2 · BLOCKED 10

| ID | Status | Summary |
|---|---|---|
| HKG_TLT_134 | FAIL | Không có lối thêm từ thư viện cá nhân trên dòng nhóm (Failed theo catalog) |
| HKG_TLP_145 | BLOCKED | [TOOL] locator.click: Element is not visible |
| HKG_TLP_146 | BLOCKED | [TOOL] locator.click: Element is not visible |
| HKG_TLP_147 | BLOCKED | [TOOL] locator.click: Element is not visible |
| HKG_TLP_148 | FAIL | ✗ có chỗ chọn nhóm (Thêm tài liệu Kéo file từ máy vào để xem trước. Bấm Xác nhận mới gắn tài liệu vào phiên họp. Kéo file vào đây hoặc bấm đ) · ✗ giá trị sẵn là nhóm gốc «Tài liệu chung» (Thêm tài liệu Kéo file từ máy vào để xem trước. Bấm Xác nhận mới gắn tài liệu vào phiên họp. Kéo file vào đây hoặc bấm đ) · ✓ không có bước chọn chủ đề · ✓ File vào nhóm gốc |
| HKG_TLP_149 | BLOCKED | [TOOL] TOOL: không thấy nút Lưu nháp / Lưu |
| HKG_TLP_150 | BLOCKED | [DATA] Cần phiên có sẵn từ trước 22/10/2026 trên môi trường; catalog cấm tạo phiên mới để kết luận. Runner không có danh sách phiên cũ được QA chốt nên không mở phiên bất kỳ (không Failed). |
| HKG_TLP_151 | BLOCKED | [TOOL] locator.click: Element is not visible |
| HKG_TLP_152 | BLOCKED | [TOOL] locator.click: Element is not visible |
| HKG_TLP_153 | BLOCKED | [TOOL] Không tạo được bản nháp bằng UI (toast: ) nên không dựng được phiên Chờ duyệt |
| HKG_TLP_154 | BLOCKED | [ENV] Case bắt buộc phiên «Đang diễn ra». Dự án cấm bấm «Bắt đầu phiên» (Q-HKG-106 / L-02 ADO #7982): full-tl và tlp-b đều không bắt đầu phiên → không dựng được tiền đề, không Failed. |
| HKG_TLP_155 | BLOCKED | [ENV] Case chỉ chạy khi lượt có bản mobile. Runner Playwright chỉ có web admin, không có bản mobile/địa chỉ mobile được QA cấp (catalog cấm bịa địa chỉ) → Blocked, không Failed. |

## Cleanup
```json
[
  {
    "id": "0d4d253a-7393-05f4-d1af-d57736b97abe",
    "title": "QA-AUTOTEST TLT_134 202612030748",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  },
  {
    "id": "0e4d253a-fd2a-4b12-aee2-98ab4e6b28fb",
    "title": "QA-AUTOTEST TLP_145 202612030748",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  },
  {
    "id": "0e4d253a-e1e3-cc6e-e1b6-ae6837fe2774",
    "title": "QA-AUTOTEST TLP_146 202612030748",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  },
  {
    "id": "0f4d253a-a99d-c69f-caf0-25180ebd8278",
    "title": "QA-AUTOTEST TLP_147 202612030748",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  },
  {
    "id": "104d253a-2658-4739-f130-4b0c4bced44c",
    "title": "QA-AUTOTEST TLP_148 202612030748",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  },
  {
    "id": "114d253a-2111-1843-bf93-37fc6243da36",
    "title": "QA-AUTOTEST TLP_149 202612030748",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  },
  {
    "id": "114d253a-11ae-40a8-9677-da83d9edafda",
    "title": "QA-AUTOTEST TLP_151 202612030748",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  },
  {
    "id": "124d253a-726b-1d9f-b068-e3046c5b3035",
    "title": "QA-AUTOTEST TLP_152 202612030748",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  }
]
```