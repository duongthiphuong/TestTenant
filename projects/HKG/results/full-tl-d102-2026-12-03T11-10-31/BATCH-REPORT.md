# Full TL D-102 2026-12-03T11-10-31

- UI: https://imeeting.ddns.net
- API: https://hopkhonggiay.ddns.net
- Alias: admin_A (+ đa vai khi chạy)
- Bundle: https://imeeting.ddns.net/assets/app-D2NDhJPC.js
- Self-test: ĐẠT 29/29 · bộ chấm 4/4
- Tổng: 29 · PASS 1 · FAIL 10 · BLOCKED 18

| ID | Status | Summary |
|---|---|---|
| HKG_TLC_123 | FAIL | thanh_vien (người chuẩn bị chung) tải được vào Tài liệu chung của phiên: đã hiện; thanh_vien (người chuẩn bị chung) tải được vào nhóm Mat của phiên: đã hiện; thanh_vien (người chuẩn bị chung) tải được vào Tài liệu chung của nội dung: đã hiện |
| HKG_TLC_127 | BLOCKED | Người duyệt tài liệu chung: không thấy select Người duyệt tài liệu |
| HKG_TLC_128 | FAIL | thanh_vien tải được file phiên (true); thanh_vien tải được file nội dung (true); file phiên = Chờ duyệt (đọc: null); file nội dung = Đã duyệt (đọc: null) |
| HKG_TLC_129 | FAIL | thu_ky tải được vào nhóm gốc nội dung; thanh_vien tải được vào nhóm gốc nội dung; file thư ký = Đã duyệt (đọc: null); file người chuẩn bị = Chờ duyệt (đọc: null) |
| HKG_TLC_130 | BLOCKED | Người duyệt tài liệu của nội dung: không thấy select Người duyệt tài liệu |
| HKG_TLC_131 | FAIL | không tải được vào Tài liệu chung của phiên (uploaded=true; ); tải được vào Tài liệu chung của nội dung (); tải được vào nhóm Mat của nội dung () |
| HKG_TLC_132 | BLOCKED | Người duyệt tài liệu chung: không thấy select Người duyệt tài liệu |
| HKG_TLC_133 | BLOCKED | Không thấy/bật được «Đồng bộ thành phần» trong form sửa nội dung (Q-HKG-154) |
| HKG_TLC_134 | FAIL | thanh_vien tải được vào nhóm gốc (); ho_tro tải được vào nhóm Mat () |
| HKG_TLC_135 | BLOCKED | Người duyệt tài liệu của nội dung: không thấy select Người duyệt tài liệu |
| HKG_TLC_136 | BLOCKED | Người duyệt tài liệu chung: không thấy select Người duyệt tài liệu |
| HKG_TLC_137 | BLOCKED | Đơn vị chuẩn bị «Phòng Công nghệ thông tin»: không có option Phòng Công nghệ thông tin · dropdown: Trống |
| HKG_TLT_121 | FAIL | không tải được vào «Tài liệu chung» (uploaded=true; ); tải được vào nhóm Mật () |
| HKG_TLT_123 | BLOCKED | Không thấy nút + / Thêm nhóm |
| HKG_TLT_124 | FAIL | Không có ô tìm theo tên nhóm trên tab Tài liệu |
| HKG_TLT_127 | PASS | Nhóm Mật đồng cấp nhóm gốc; tên mới được giữ |
| HKG_TLT_129 | BLOCKED | Không sắp xếp được B trước A bằng nút «Sắp xếp»/kéo-thả (thiếu cách thao tác đã biết): {"i0":277,"iA":292,"iB":327} |
| HKG_TLT_130 | FAIL | nhóm Mat của nội dung đã mất |
| HKG_TLT_131 | FAIL | không bị chặn trùng tên khác phạm vi; còn nhóm Mật ở phiên; còn nhóm Mật ở nội dung |
| HKG_TLT_134 | FAIL | file từ thư viện nằm trong phiên (nhóm Mật) |
| HKG_TLP_145 | BLOCKED | [TOOL] TOOL: không thấy nút Lưu nháp / Lưu |
| HKG_TLP_146 | BLOCKED | [TOOL] TOOL: không thấy nút Lưu nháp / Lưu |
| HKG_TLP_147 | BLOCKED | [TOOL] TOOL: không thấy nút Lưu nháp / Lưu |
| HKG_TLP_151 | BLOCKED | [TOOL] TOOL: không thấy nút Lưu nháp / Lưu |
| HKG_TLP_152 | BLOCKED | [TOOL] TOOL: không thấy nút Lưu nháp / Lưu |
| HKG_TLP_156 | BLOCKED | [TOOL] Không chọn được «Người duyệt tài liệu»: không thấy select Người duyệt tài liệu |
| HKG_TLP_158 | BLOCKED | [TOOL] Không chọn được «Người duyệt tài liệu»: không thấy select Người duyệt tài liệu |
| HKG_TLP_159 | BLOCKED | [TOOL] TOOL: không thấy nút Lưu nháp / Lưu |
| HKG_TLP_161 | BLOCKED | [TOOL] TOOL: không thấy nút Lưu nháp / Lưu |

## Cleanup
```json
[
  {
    "id": "c64d253a-fb4a-b184-d5fc-30ca06a7dcad",
    "title": "QA-AUTOTEST TLC_123 202612031110",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  },
  {
    "id": "c84d253a-aefb-2211-ea59-a49dd7ff68c3",
    "title": "QA-AUTOTEST TLC_127 202612031110",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  },
  {
    "id": "c94d253a-c87e-ed8e-a0c2-e9d50fcb7498",
    "title": "QA-AUTOTEST TLC_128 202612031110",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  },
  {
    "id": "cc4d253a-a00f-3918-41a1-d1e02c3a2f03",
    "title": "QA-AUTOTEST TLC_129 202612031110",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  },
  {
    "id": "ce4d253a-f78f-72ad-a099-63c40c21c9fd",
    "title": "QA-AUTOTEST TLC_130 202612031110",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  },
  {
    "id": "cf4d253a-d26e-d9de-5462-865c2d11f74b",
    "title": "QA-AUTOTEST TLC_131 202612031110",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  },
  {
    "id": "d14d253a-ebe5-3f94-224c-53648c73f115",
    "title": "QA-AUTOTEST TLC_132 202612031110",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  },
  {
    "id": "d24d253a-c66c-4d6d-7f35-01c1650f91d7",
    "title": "QA-AUTOTEST TLC_133 202612031110",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  },
  {
    "id": "d24d253a-fbe9-b969-9ab2-e052580ca536",
    "title": "QA-AUTOTEST TLC_134 202612031110",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  },
  {
    "id": "d64d253a-ea66-684f-0256-1f1da827fe1f",
    "title": "QA-AUTOTEST TLC_135 202612031110",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  },
  {
    "id": "d74d253a-3427-f83e-0f67-79adbfc282c4",
    "title": "QA-AUTOTEST TLC_136 202612031110",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  },
  {
    "id": "d74d253a-5ca6-4484-bf93-0195aa03a5ef",
    "title": "QA-AUTOTEST TLC_137 202612031110",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  },
  {
    "id": "d84d253a-d681-7ecd-dc95-ca51912f1c33",
    "title": "QA-AUTOTEST TLT_121 202612031110",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  },
  {
    "id": "da4d253a-ebb5-5e91-7c15-2b08d8ff9e2d",
    "title": "QA-AUTOTEST TLT_123 202612031110",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  },
  {
    "id": "db4d253a-2456-6404-40a4-b4ca3a8443a5",
    "title": "QA-AUTOTEST TLT_124 202612031110",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  },
  {
    "id": "dc4d253a-0f0c-6e41-51b4-7363e1fdf55e",
    "title": "QA-AUTOTEST TLT_127 202612031110",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  },
  {
    "id": "dc4d253a-80e5-858b-890d-6b04f4c6f1e2",
    "title": "QA-AUTOTEST TLT_129 202612031110",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  },
  {
    "id": "dd4d253a-a492-b239-b80d-b7aa4d9fd5cf",
    "title": "QA-AUTOTEST TLT_130 202612031110",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  },
  {
    "id": "df4d253a-1c5b-eb16-5156-b52b18864cfe",
    "title": "QA-AUTOTEST TLT_131 202612031110",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  },
  {
    "id": "e04d253a-338b-d6f2-ccc5-21c336710388",
    "title": "QA-AUTOTEST TLT_134 202612031110",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  },
  {
    "id": "e24d253a-3292-8f7b-40e1-7bb6def9a12f",
    "title": "QA-AUTOTEST TLP_145 202612031110",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  },
  {
    "id": "e34d253a-afd6-68ec-7953-af3a0df324da",
    "title": "QA-AUTOTEST TLP_146 202612031110",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  },
  {
    "id": "e54d253a-2a67-bae1-0f95-b85a191c734b",
    "title": "QA-AUTOTEST TLP_147 202612031110",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  },
  {
    "id": "e64d253a-cad3-f0ff-5e22-4d60dbf1e742",
    "title": "QA-AUTOTEST TLP_151 202612031110",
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
    "id": "e84d253a-d272-7814-097b-fc0e01cba877",
    "title": "QA-AUTOTEST TLP_152 202612031110",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  },
  {
    "id": "e94d253a-6fd4-a341-4a3c-f9f5258e94f9",
    "title": "QA-AUTOTEST TLP_156 202612031110",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  },
  {
    "id": "ea4d253a-1b72-8082-8bdb-c0258591a39e",
    "title": "QA-AUTOTEST TLP_158 202612031110",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  },
  {
    "id": "eb4d253a-af0a-4848-77ba-2dd807244e9d",
    "title": "QA-AUTOTEST TLP_159 202612031110",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  },
  {
    "id": "ec4d253a-7b4e-6ea0-3229-16499f43a297",
    "title": "QA-AUTOTEST TLP_161 202612031110",
    "steps": [
      "deletes:403",
      "cancel:200",
      "deletes:204"
    ],
    "left": 0
  }
]
```