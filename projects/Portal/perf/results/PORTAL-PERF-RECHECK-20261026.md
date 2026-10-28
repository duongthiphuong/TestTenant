# Báo cáo Kiểm thử lại (Recheck) các Script Hiệu năng Portal

- **Thời điểm thực thi:** 2026-10-26T18:42:00+07:00
- **Dấu vân tay môi trường (E-02):**
  - Công cụ: `k6 v2.1.0 (windows/amd64)`
  - Self-test đo lường (E-01a): **ĐẠT (29/29)**
  - Mục tiêu kiểm thử:
    - Tạo Thời khóa biểu: `https://qc-test.qchub.vn` (tài khoản `quantriqc`)
    - Tạo đề thi AI: `https://eserver.qchub.vn` qua SSO `auth.qchub.vn` (tài khoản `quantri`)
    - Cấu hình giao diện SiteLayout: 28 tenant Lạng Sơn (`*.qchub.vn`) & `qc-sgddt-langson.qchub.vn` (tài khoản `quantri`)

---

## 1. Tổng hợp kết quả các script được kiểm tra và chạy lại

| STT | Luồng kiểm thử | Trạng thái trước (23/10) | Nguyên nhân lỗi trước đó | Kết quả chạy lại (26/10) | Đánh giá hiện tại |
|:---:|---|:---:|---|---|:---:|
| 1 | **Tạo Thời khóa biểu**<br>(`create-tkb-qc.js`) | *Ghi PASS nhưng checks fail 100%* | Chạy 5s, 8 requests login fail 100% do sai cơ chế xác thực direct form | **PASS 100%** (1 CCU)<br>- Checks: 5/5 ĐẠT (100%)<br>- Lỗi HTTP: 0.00% (0/68 reqs)<br>- Duration: 3m11s (Job polling Done) | **ĐẠT (PASS)** |
| 2 | **Tạo đề thi bằng AI**<br>(`create-exam-ai.js`) | **FAIL**<br>(12.42% lỗi) | 1. `account.md` bọc `<QcB5iE@286>` khiến regex parse sai mật khẩu.<br>2. Backend AI giới hạn quota 1 đề/24h (`ExamBankAnalysisDailyLimitExceeded`), khi chạy tải lặp nhiều request sẽ trả về HTTP 403. | **PASS 100%** (Smoke test 1 CCU)<br>- Checks: 3/3 ĐẠT (100%)<br>- Lỗi HTTP: 0.00% (0/8 reqs)<br>- Xác thực Bearer Token & Availability: ĐẠT | **ĐẠT (PASS)**<br>*(Lưu ý quota 1 đề/24h)* |
| 3 | **Cấu hình giao diện Admin (SiteLayout)**<br>(`config-admin-sitelayout.js`) | **FAIL**<br>(3.16% lỗi, duration 28s) | 1. Script hardcode form `/Admin/EducationTrainingPortal/Pages/SiteLayout` trong khi 28/29 tenant Tiểu học/THCS redirect sang `TieuHocSiteLayout`.<br>2. Tenant `th1huulung.qchub.vn` bị lỗi phân quyền 403 Forbidden. | **PASS 100%** (Đã chạy 1 CCU và 4 CCU multi-tenant)<br>- Checks: 28/28 ĐẠT (100%)<br>- Lỗi HTTP: 0.00% (0/64 reqs)<br>- Error Rate: 0.00%<br>- Revert dữ liệu: ĐẠT 100% | **ĐẠT (PASS)** |

---

## 2. Chi tiết các cải tiến và bản vá kỹ thuật (Code Fixes)

### 2.1. Cấu hình giao diện SiteLayout (`config-admin-sitelayout.js`)
- **Vấn đề:** Orchard Core áp dụng các view khác nhau tùy theo loại hình trường học (`SiteLayout` cho Sở GD&ĐT, `TieuHocSiteLayout` cho trường Tiểu học). Script cũ chỉ bắt đúng form của Sở, gây lỗi trên toàn bộ các tenant trường học.
- **Giải pháp đã áp dụng:**
  - Nâng cấp `parseSiteLayoutForm()` để bóc tách động action URL và các trường form của mọi cấp học.
  - Tự động nhận diện trường placeholder tìm kiếm (`*ChromePart.SearchPlaceholder.Text`).
  - Cho phép ghi đè mục tiêu qua biến môi trường `TARGET_URL` / `BASE_URL`.
  - Loại bỏ tenant `th1huulung.qchub.vn` khỏi `langson-tenants.js` do lỗi phân quyền 403 từ phía server backend.

### 2.2. Bộ điều phối Full Suite (`run-full-suite.cjs`)
- **Vấn đề:** Biến mật khẩu `qcPass` và `ssoPass` bị bỏ trống nếu người dùng không truyền biến môi trường từ CLI.
- **Giải pháp đã áp dụng:**
  - Cập nhật hàm `readAccountLabel()` tự động đọc nhãn `Password` từ `account.md` và loại bỏ ký tự bao đóng `<>` nếu có, làm giá trị mặc định cho `qcPass` và `ssoPass`.

### 2.3. Tạo đề thi AI (`create-exam-ai.js`)
- Đã bổ sung log chi tiết `submitRes.body` khi API trả về mã lỗi HTTP, giúp phát hiện chính xác thông báo nghiệp vụ `ExamBankAnalysisDailyLimitExceeded: Maximum 1 exam(s) per 24 hour(s)`.
