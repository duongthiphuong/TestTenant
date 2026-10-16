# k6 — chỉ kiểm tra truy cập Lumina

Script: `access-test.js`; cấu hình: `access-config.json`; launcher: `run-access.cjs`.

Phạm vi chỉ GET: `/`, `/huong-dan-su-dung`, `/tro-chuyen`, `/api/v1/users/me`, danh sách dataset và trợ lý trang đầu. Header Authorization lấy từ tài khoản đầu tiên trong account.md bằng RSA login trước tải. Sáu VUs cùng danh tính; không đo nhiều tài khoản độc lập. Không tạo dữ liệu nghiệp vụ, không cần cleanup dataset.

Kiểm tra không gọi mạng:

```powershell
node projects/Lumina/automation/k6/run-access.cjs --inspect
```

Chạy bằng `--run` sau khi QA duyệt quyền tải, target và cửa sổ trong cấu hình riêng của lần chạy; đặt `LUMINA_ACCESS_CONFIG` trỏ cấu hình đó và `LUMINA_TARGET_DU_KIEN` trùng baseUrl. Launcher tự tạo RUN_ID, log, raw metrics và báo cáo JSON/Markdown; không truyền token trên CLI. Chạy `report-access.cjs <RUN_ID>` để đối chiếu counter với raw JSON và bổ sung bằng chứng VUs thực tế.

Đã chạy 2026-10-15: `access-20261015-124708-c19510`, 6 VUs, 30 giây → 5 phút → 30 giây. 1.968 HTTP 200, lỗi 0, timeout 0; P95 tổng 1.963,10 ms. Xem [báo cáo](reports/access-20261015-124708-c19510-REPORT.md).

Không có SLA: chưa chấm PASS/FAIL. HTML chỉ được kiểm tra SPA shell; không đo render browser. Kết quả không áp dụng cho upload/processing/chat.
