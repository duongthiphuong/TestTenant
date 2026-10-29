

### 2026-10-29 — HKG: miss bug khi seed/demo → learn + siết TC
- Nguyên nhân: agent tập trung seed phiên / hướng dẫn video, không chạy checklist trong phòng; QA tự phát hiện rồi mới bảo log → L-124…L-129 (+ nhánh list stale gộp L-92).
- Lần sau: mọi lượt «vào phòng / demo phiên» phải chạy checklist RT HKG 29/10 trong `run-tc/references/learnings.md`; quan sát miệng của QA → CASE-LIST cùng lượt.
- TC đã cập nhật: `tsp.js` (82/88/135/142), `dhp.js` (51/59/60/94/111 + 113), `dbp.js` (56), `plp-b.js` (66). File đề xuất: `projects/HKG/testcases/CASE-LIST-proposed-20261029-miss-bugs.md`.


### HKG-D72-source-precedence · 20/10/2026
Kết quả cùng nhãn PASS ở snapshot cũ và workbook mới vẫn khác nguồn/thời điểm/bằng chứng. Đồng bộ không được lấy nguồn snapshot cũ chỉ vì nhãn trùng nhau. Quyết định QA chấp nhận hành vi thì RECORDED nếu chưa xác minh thực thi mới; lỗi reader thì INVALIDATED, không giữ FAIL sản phẩm; chờ triển khai phải BLOCKED dù TC cũ từng PASS theo kỳ vọng đã bị thay. Defect có mã phát sinh ngoài mẫu TC-ID phải vào sheet Bug tự phát hiện, không cộng vào 2940 case.


### 23/10/2026 — HKG: dọn trạng thái phải giữ truy vết
- ID phát sinh dạng chữ bị bộ đồng bộ catalog ID số bỏ qua. Gộp case trùng hoặc cấp ID chuẩn, lưu ánh xạ và dòng gốc; cập nhật cả nguồn tc-data, không chỉ Excel.
- RECORDED có thể là quan sát đúng thiết kế, quyết định QA chưa đo lại hoặc bước chưa hoàn tất. Phân luồng theo đúng nguồn; không đổi hàng loạt thành PASS/Not test. Ảnh của lượt BLOCKED trước không chứng minh PASS của lượt sau có evidence rỗng.


### 23/10/2026 — HKG: đóng đầu việc tồn đọng chỉ khi hết nhánh chấm
- Ghi chú nguyên nhân không đóng case. RECORDED chỉ đóng hồ sơ khi kỳ vọng hiện hành là ghi nhận và không còn nhánh Failed/Blocked/sàn chấm/vế còn lại. Nhánh đã có quyết định thì phải có verdict từ phép đo, không nâng từ câu «chưa chốt».

- HKG-D94 · 27/10/2026: Không dùng BLOCKED/RECORDED làm hàng chờ confirm. Phải đối chiếu chốt QA mới nhất và quy tắc dùng chung; đã chốt nghiệp vụ nhưng chưa đo là việc thực thi. Cùng hành vi khác màn phải cập nhật cùng lượt; không hỏi lại.

- HKG-STATUS-QA · 27/10/2026: QA chốt thực tế đã quan sát thì phải cập nhật verdict và Excel, không chỉ thêm cờ đã hỏi. Giữ riêng trường hợp chỉ chốt kỳ vọng nhưng thiếu phép đo. Chốt mới có ưu tiên hơn kết quả cũ; tổng báo cáo tính từ catalog hiện tại, không kế thừa summary.total.
