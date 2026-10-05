# Charter exploratory — Hủy hồ sơ nhập sai (INT-07)

## ET-01 · Hủy kết hợp Move / trả lại / phối hợp / công khai

| | |
|---|---|
| **Khám phá** | Nút «Hủy tiếp nhận» khi hồ sơ B1 đã qua các thao tác khác: Chuyển quy trình (Move) xã ↔ tỉnh, «Chuyển về bước trước», giao đơn vị phối hợp, bật/tắt «Công khai hồ sơ», hủy rồi Move hoặc trả lại |
| **Bằng** | Tài khoản QA-AT-mttq-tinh, QA-AT-mttq-xa-a, QA-AT-hdnd-tinh, QA-AT-ubnd-tinh; hồ sơ QA-AUTOTEST dựng theo bộ trường của INT07_01; DevTools Network (Preserve log) |
| **Để phát hiện** | Hồ sơ hủy rồi vẫn còn thao tác được; lịch sử mất dòng hoặc sai thứ tự; đơn vị phối hợp giữ quyền sau hủy; hồ sơ đã hủy lọt ra trang công khai; hủy được ở bước không phải B1 |
| **Timebox** | 45 phút |
| **Không đụng** | Hồ sơ thật (`KN-20260806-28235FF0` và mọi hồ sơ không có tiền tố QA-AUTOTEST); cấu hình quy trình dùng chung; lane security trên UAT |
| **Câu hỏi đang mở** | Q-MTTQ-108 · 109 · 113 · 115 |
| **Dọn** | Mỗi hồ sơ tạo ra dọn theo «Sau case» của INT07_01 (D-01, D-02); hồ sơ còn công khai thì tắt công khai trước khi xóa |

### Session ET-01 — <ngày>, <thời lượng thực tế>

- Tester (alias):
- Môi trường (URL · phiên bản · thời điểm):
- Ghi chép:
- Bug nghi ngờ (chưa log, chờ QA xác nhận — H-02):
- Câu hỏi mới:
- Hồ sơ đã tạo / đã dọn:
