# Charter exploratory — SmartAttend · 2026-12-15

Định dạng SBTM. Không thay thế TC scripted `SAT_*`.

---

## ET-01 · Login / bề mặt xác thực

| | |
|---|---|
| **Khám phá** | Form đăng nhập, SSO/VNeID nếu lộ trên UI, quên mật khẩu, đa tab |
| **Bằng** | `admin_A`, trình duyệt sạch, BASE_URL giả lập |
| **Để phát hiện** | Lộ lỗi server, trộn eAuth, session lạ, copy tiếng Anh lẫn Việt |
| **Timebox** | 25 phút |
| **Không đụng** | Đổi mật khẩu user thật; lane security sâu |

### Session sheet
- Thời gian bắt đầu / kết thúc:
- Ghi chú:
- Bug ứng viên:

---

## ET-02 · CRUD danh mục trường–lớp–HS

| | |
|---|---|
| **Khám phá** | Quan hệ trường→lớp→HS, xóa mềm, tìm kiếm, import nếu có |
| **Bằng** | Prefix `QA-AUTOTEST`, mutate OK (D-02) |
| **Để phát hiện** | Mồ côi lớp/HS, validation nuốt lỗi, không cleanup được |
| **Timebox** | 40 phút |
| **Không đụng** | Xóa dữ liệu không phải QA-AUTOTEST |

### Session sheet
- …

---

## ET-03 · Giám sát thiết bị realtime

| | |
|---|---|
| **Khám phá** | Dao động online/offline, latency cập nhật, nhiều TB |
| **Bằng** | Máy lab face + vân tay (D-03) |
| **Để phát hiện** | Trạng thái treo, cảnh báo trễ/mất, UI không refresh |
| **Timebox** | 30 phút |
| **Không đụng** | Firmware (SAT_31) trừ khi QA lead gọi tên |

### Session sheet
- …

---

## ET-04 · Điểm danh nhiều HS / bất thường

| | |
|---|---|
| **Khám phá** | Nhiều HS liên tiếp, face rồi vân tay, điểm danh trùng |
| **Bằng** | HS `QA-AUTOTEST-*` đã enroll |
| **Để phát hiện** | Sai mã HS, double submit, cảnh báo «bất thường» (Q-SA-06) |
| **Timebox** | 35 phút |
| **Không đụng** | Dữ liệu học sinh ngoài prefix test |

### Session sheet
- …
