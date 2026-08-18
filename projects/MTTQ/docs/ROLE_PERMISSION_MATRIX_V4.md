# Ma trận phân quyền V4
**Cổng thông tin điện tử tiếp nhận ý kiến phản ánh và kiến nghị của cử tri**
*Cập nhật: 2026-05-31*

---

## Mục lục

1. [Role codes hiện tại](#1-role-codes-hiện-tại)
2. [Ma trận quyền chức năng](#2-ma-trận-quyền-chức-năng)
3. [Quyền workflow theo từng bước](#3-quyền-workflow-theo-từng-bước)
4. [Quyền Viewer — chỉ đọc](#4-quyền-viewer--chỉ-đọc)
5. [Cách hệ thống kiểm tra quyền](#5-cách-hệ-thống-kiểm-tra-quyền)

---

## 1. Role codes hiện tại

### V4 roles (luồng chính)

| Role code | body_type | unit_level | Mô tả |
|-----------|-----------|-----------|-------|
| `ADMIN_SUPER` | — | — | Admin tối cao, qua mọi kiểm tra quyền |
| `MTTQ_TINH` | MTTQ | TINH | Ủy ban MTTQ tỉnh |
| `MTTQ_XA_PHUONG` | MTTQ | XA_PHUONG | Ủy ban MTTQ xã/phường |
| `HDND_TINH` | HDND | TINH | HĐND tỉnh |
| `HDND_XA_PHUONG` | HDND | XA_PHUONG | HĐND xã/phường |
| `UBND_TINH` | UBND | TINH | UBND tỉnh |
| `UBND_XA_PHUONG` | UBND | XA_PHUONG | UBND xã/phường |
| `SO_NGANH_UBND_TINH` | SO_NGANH | TINH | Sở/ngành trực thuộc UBND tỉnh |
| `VIEWER_TINH` | — | TINH | Xem toàn tỉnh, không thao tác |
| `VIEWER_DON_VI` | — | — | Xem đơn vị mình, không thao tác |

### V3 roles (legacy — vẫn còn tài khoản dùng)
`ADMIN_TINH`, `LANH_DAO_TINH`, `CAN_BO_TIEP_NHAN_TINH`, `CAN_BO_XU_LY_TINH`, `CAN_BO_XA`, `LANH_DAO_XA`, `LANH_DAO`, `VIEWER`

---

## 2. Ma trận quyền chức năng

Ký hiệu:
- ✅ Có quyền
- ❌ Không có quyền
- ⚠️ Có quyền nhưng giới hạn (xem ghi chú)
- — Không liên quan đến role này

| Chức năng | ADMIN_SUPER | MTTQ_TINH | MTTQ_XA | HDND_TINH | HDND_XA | UBND_TINH | UBND_XA | SO_NGANH | VIEWER_TINH | VIEWER_DV |
|-----------|:-----------:|:---------:|:-------:|:---------:|:-------:|:---------:|:-------:|:--------:|:-----------:|:---------:|
| **Đăng nhập** | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| **Xem hồ sơ (toàn tỉnh)** | ✅ | ✅ | ❌ | ✅ | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ |
| **Xem hồ sơ (đơn vị mình)** | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| **Phân loại B1 (MTTQ)** | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **Phân loại B2 (HĐND)** | ✅ | ❌ | ❌ | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **Tiếp nhận (UBND)** | ✅ | ❌ | ❌ | ❌ | ❌ | ✅ | ✅ | ❌ | ❌ | ❌ |
| **Giao sở/ngành** | ✅ | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ | ❌ |
| **Cập nhật tiến độ** | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | ✅ | ❌ | ❌ |
| **Nộp kết quả** | ✅ | ⚠️ | ⚠️ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | ❌ | ❌ |
| **Phê duyệt + công khai (HĐND)** | ✅ | ❌ | ❌ | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **Chuyển Trung ương** | ✅ | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **Hủy tiếp nhận** | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **Trả lại bước trước** | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ |
| **Import Excel/CSV** | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ |
| **Tự lập báo cáo** | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ |
| **Gửi báo cáo** | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ |
| **Xem/nhận báo cáo** | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ |
| **Tải Word/Excel** | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ |
| **Quản lý người dùng** | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **Reset mật khẩu người khác** | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |

> **Ghi chú xem hồ sơ (toàn tỉnh):**
> - `MTTQ_TINH` và `HDND_TINH` được coi là cấp quản lý tỉnh (có trong `_ADMIN_ROLES`), thấy **toàn bộ** hồ sơ để giám sát và lập báo cáo tổng hợp.
> - Tất cả role còn lại (MTTQ_XA, HDND_XA, UBND_TINH, UBND_XA, SO_NGANH) chỉ thấy hồ sơ liên quan đến đơn vị mình: `current_owner_unit_id`, `intake_mttq_unit_id`, `hdnd_classifier_unit_id`, `ubnd_receiver_unit_id`, `processing_agency_id`.

> **⚠️ Ghi chú nộp kết quả:** MTTQ và HĐND chỉ nộp được kết quả trong một số stage đặc biệt (ví dụ MTTQ có thể phân loại và giải quyết ngay qua `classifyAndSubmitResultMTTQ`).

---

## 3. Quyền workflow theo từng bước

### Hành động `CLASSIFY_B1` — MTTQ phân loại bước 1
- **Điều kiện:** `body_type = MTTQ` + hồ sơ đang ở stage `MTTQ_CHO_PHAN_LOAI_B1` + đơn vị đang sở hữu hồ sơ
- **Role có quyền:** `MTTQ_TINH`, `MTTQ_XA_PHUONG`, `ADMIN_SUPER`

### Hành động `CLASSIFY_B2` — HĐND phân loại bước 2
- **Điều kiện:** `body_type = HDND` + stage `HDND_CHO_PHAN_LOAI_B2` + đơn vị đang sở hữu hồ sơ
- **Role có quyền:** `HDND_TINH`, `HDND_XA_PHUONG`, `ADMIN_SUPER`

### Hành động `UBND_RECEIVE` — UBND tiếp nhận
- **Điều kiện:** `body_type = UBND` + stage `UBND_TIEP_NHAN` + đơn vị đang sở hữu hồ sơ
- **Role có quyền:** `UBND_TINH`, `UBND_XA_PHUONG`, `ADMIN_SUPER`

### Hành động `ASSIGN_AGENCY` — Giao sở/ngành
- **Điều kiện:** `body_type = UBND` + `unit_level = TINH` + stage `UBND_TIEP_NHAN` hoặc `UBND_GIAO_SO_NGANH`
- **Role có quyền:** `UBND_TINH`, `ADMIN_SUPER`

### Hành động `UPDATE_PROGRESS` — Cập nhật tiến độ
- **Điều kiện:** `body_type = SO_NGANH` hoặc (`UBND` + `unit_level = XA_PHUONG`) + stage `SO_NGANH_XU_LY` hoặc `UBND_TIEP_NHAN`
- **Ngoại lệ:** `HDND` theo dõi Trung ương ở stage `TRUNG_UONG_THEO_DOI`

### Hành động `SUBMIT_RESULT` — Nộp kết quả
- **Điều kiện:** `body_type` thuộc SO_NGANH / UBND / MTTQ / HDND tùy stage
- **Role có quyền:** `SO_NGANH_UBND_TINH`, `UBND_TINH`, `UBND_XA_PHUONG`, `ADMIN_SUPER`

### Hành động `APPROVE_REPLY` — HĐND phê duyệt và công khai
- **Điều kiện:** `body_type = HDND` + status_global `DA_CO_KET_QUA` hoặc stage `HDND_CHO_DUYET_TRA_LOI`
- **Role có quyền:** `HDND_TINH`, `HDND_XA_PHUONG`, `ADMIN_SUPER`

### Hành động `TRANSFER_CENTRAL` — Chuyển Trung ương
- **Điều kiện:** `body_type = HDND` + `unit_level = TINH` + stage `HDND_CHO_PHAN_LOAI_B2`
- **Role có quyền:** `HDND_TINH`, `ADMIN_SUPER`

### Hành động `CANCEL_INTAKE` — Hủy tiếp nhận
- **Điều kiện:** `body_type = MTTQ` + stage `MTTQ_CHO_PHAN_LOAI_B1` + đơn vị đang sở hữu hồ sơ
- **Role có quyền:** `MTTQ_TINH`, `MTTQ_XA_PHUONG`, `ADMIN_SUPER`

### Hành động `RETURN_PETITION` — Trả lại bước trước
- HĐND B2 → trả về MTTQ B1
- UBND → trả về HĐND B2
- Sở/ngành → trả về UBND
- HĐND → trả về đơn vị xử lý (từ chờ phê duyệt)

---

## 4. Quyền Viewer — chỉ đọc

### `VIEWER_TINH`
- Xem toàn bộ danh sách hồ sơ toàn tỉnh.
- Tải file Excel danh sách hồ sơ.
- Xem chi tiết hồ sơ.
- **Không thể:** phân loại, xử lý, import, lập báo cáo, gửi/nhận, quản lý user.

### `VIEWER_DON_VI`
- Xem hồ sơ của đơn vị mình.
- **Không thể:** bất kỳ thao tác ghi nào.

### Cơ chế chặn Viewer
Backend kiểm tra bằng `assertNotViewer_(user)` **trước** mọi hành động nghiệp vụ:
```javascript
function assertNotViewer_(user) {
  var rc = String(user.role_code || user.role || '').toUpperCase();
  if (rc === 'VIEWER_TINH' || rc === 'VIEWER_DON_VI' || rc === 'VIEWER') {
    throw new Error('Tài khoản Viewer không được thực hiện thao tác này.');
  }
}
```

> **Quan trọng:** Việc ẩn nút trên frontend là UX, không phải bảo mật. Backend **luôn** kiểm tra lại quyền độc lập với frontend.

---

## 5. Cách hệ thống kiểm tra quyền

### Luồng kiểm tra quyền backend

```
Frontend gọi google.script.run.tênHàm(sessionToken, ...)
    │
    ▼
requireAdmin_(sessionToken)       ← chỉ kiểm tra session tồn tại
    hoặc
requireSessionV4_(sessionToken)   ← kiểm tra session + bổ sung V4 fields
    │
    ▼
assertNotViewer_(user)            ← chặn Viewer (nếu là thao tác ghi)
    │
    ▼
assertCanActV4_(user, petition, action) ← kiểm tra body_type + unit_level + stage
    │
    ▼
Thực hiện nghiệp vụ
```

### Lưu ý quan trọng về `requireAdmin_`
```javascript
// requireAdmin_ CHỈ kiểm tra session tồn tại, KHÔNG kiểm tra role
// Bất kỳ user đã đăng nhập đều qua được hàm này
function requireAdmin_(token) { ... }

// requireSessionV4_ kiểm tra đầy đủ hơn và bổ sung V4 fields
function requireSessionV4_(token) { ... }
```

Hàm nào dùng guard nào:
- Workflow actions: dùng `requireSessionV4_` + `assertCanActV4_`
- Admin CRUD: dùng `requireAdmin_` + kiểm tra role riêng trong từng hàm
- Report actions: dùng `requireAdmin_` + kiểm tra `isProvinceReportManager_` hoặc role

### Kiểm tra quyền theo đơn vị
Sau khi check role, workflow còn check `current_owner_unit_id` = `user.unit_id` (`mustOwnPetition()`).
Điều này đảm bảo đơn vị A không thao tác được hồ sơ đang thuộc đơn vị B.
