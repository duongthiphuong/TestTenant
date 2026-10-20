# Xử lý phản hồi QA ngày 19/10/2026

Môi trường bằng chứng: https://hopkhonggiay.ddns.net · stag · app-DGInWKRp.js · kho test 96341f8 · alias thanh_vien (ủy quyền), admin_A/thanh_vien (PLB_26).

- KM_94: chỉ đổi tên và expected ở dòng 106 sheet Khách mời, cùng nguồn TC và replay; giữ kết quả lịch sử.
- HTTP 500 lưu ủy quyền: ADO #8384, Priority 1 đã PATCH và GET xác minh; case UQ_41 cảnh báo bận vẫn BLOCKED. Nguồn lịch sử 2026-10-19T04:52:44.322Z.
- PLB_26: seed mới, đọc lại API rồi kiểm UI chọn 1 sau đó 2: PASS lúc 2026-10-19T10:12:20.773Z; self-test 29/29, cổng môi trường đạt; cleanup đọc lại 0. Nguồn ../plb26-fresh-1792404740772/RESULT.json. Chưa chứng minh nguyên nhân FAIL cũ.
- Mục #7 đầu tiên: QA-DECISIONS.md chỉ ghi QA tự kiểm tra, giữ chờ; không log, thiếu ID/mô tả để định danh. Không gán sang #7 của danh sách khác.

Bài học: kiểm dữ liệu trả về qua OData survey và API voting; enum số và thứ tự answers không đồng nhất với payload chữ. Giữ các lượt dừng bộ đọc làm bằng chứng dụng cụ, không kết luận lỗi sản phẩm từ các lượt đó.
