# Charter exploratory — INT-02 bổ sung: hủy tiếp nhận rồi tiếp nhận lại

Blueprint: `blueprint_INT02-bo-sung_20261008.md` (UC-02). Bộ case: `INT02_326`–`INT02_332`.

## ET-01 · Hồ sơ đã hủy ở đâu, ai thấy nút gì

| | |
|---|---|
| **Khám phá** | Hồ sơ «Hủy tiếp nhận» (hủy ở B1 bởi Ban tỉnh) nằm ở chế độ xem nào («Đang xử lý», «Theo dõi», «Xem hồ sơ đã xóa», bộ lọc trạng thái), mỗi vai thấy nút gì trên chi tiết; sau tiếp nhận lại thì hủy lần hai có được không, lịch sử ghi ra sao |
| **Bằng** | QA-AUTOTEST-ban-tinh, QA-AT-mttq-tinh, QA-AT-admin-super, QA-AT-hdnd-tinh, QA-AT-viewer-tinh; hồ sơ QA-AUTOTEST tạo mới theo bước dựng của `INT02_326`; DevTools Network (Preserve log) |
| **Để phát hiện** | Hồ sơ đã hủy biến mất khỏi mọi chế độ xem (không ai tìm lại được để tiếp nhận lại); vai không liên quan thấy nút tiếp nhận lại; tiếp nhận lại xong vẫn còn nhãn «Hủy tiếp nhận» ở danh sách; lịch sử mất dòng hủy hoặc lý do; hủy lần hai sau tiếp nhận lại làm hỏng trạng thái |
| **Timebox** | 30 phút |
| **Không đụng** | Hồ sơ không có tiền tố QA-AUTOTEST; cấu hình quy trình dùng chung; lane security trên UAT; luồng xã (chờ Q-MTTQ-97) |
| **Câu hỏi đang mở** | Q-MTTQ-164 (ai / nút / bước đích khi tiếp nhận lại) · Q-MTTQ-97 |
| **Dọn** | Mỗi hồ sơ tạo ra dọn theo «Sau case» của bộ (admin alias admin_A, R-31); hồ sơ «Hủy tiếp nhận» không có nút Xóa → ghi mã, CLEANUP_FAILED, báo QA (D-01, D-02) |

### Session ET-01 — <ngày>, <thời lượng thực tế>

- Tester (alias):
- Môi trường (URL · phiên bản · thời điểm):
- Ghi chép:
- Bug nghi ngờ (chưa log, chờ QA xác nhận — H-02):
- Câu hỏi mới:
- Hồ sơ đã tạo / đã dọn:
