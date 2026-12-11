# Quyết định QA đợt xác nhận thứ năm — import Excel

- URL đã bắn vào: https://ubmattran-caobang.ddns.net
- Ngày QA xác nhận: 11/12/2026
- Tài khoản: admin

| Mục | Case | Quyết định QA | Ghi nhận |
|---|---|---|---|
| 1 | TC_IMP_805 | PASS | QA chốt PASS ngày 11/12/2026 sau lượt chạy lại đúng file. Ảnh `20261211-check-lai-dot-4/TC_IMP_805-xem-truoc.png` và `TC_IMP_805-luu.png`. |
| 2 | TC_IMP_806 | PASS | QA chốt PASS ngày 11/12/2026 sau lượt chạy lại đúng file. Ảnh `20261211-check-lai-dot-4/TC_IMP_806-xem-truoc.png`. |
| 3 | TC_IMP_678 | PASS | QA chốt PASS ngày 11/12/2026. «Sở Xây dựng Cao Bằng» bị từ chối. Ảnh `20261211-W6/TC_IMP_678-xem-truoc.png`. |
| 4 | TC_IMP_679 | PASS | QA chốt PASS ngày 11/12/2026. «Sở Nội vụ Cao Bằng» bị từ chối. Ảnh `20261211-W6/TC_IMP_679-xem-truoc.png`. |
| 5 | TC_IMP_680 | PASS | QA chốt PASS ngày 11/12/2026. «Sở Tài nguyên và Môi trường Cao Bằng» bị từ chối. Ảnh `20261211-W6/TC_IMP_680-xem-truoc.png`. |
| 6 | TC_IMP_345 | log bug | QA yêu cầu log bug ngày 11/12/2026 sau khi điền đơn vị xử lý chính và kiểm tra ngày. Ghi L-93 · ADO #9215. Ngày tiếp nhận 10/05/2026, ngày nộp kết quả 10/04/2026 vẫn được lưu thành hồ sơ `KN-20261211-137D83C8`. Ảnh `20261211-345-co-don-vi/TC_IMP_345-xem-truoc.png` và `TC_IMP_345-luu.png`. |
| 7 | TC_IMP_175 | PASS | QA chốt PASS ngày 11/12/2026. Ghi chú nguồn dài 4001 ký tự bị từ chối, báo vượt quá 4000 ký tự. |
| 8 | TC_IMP_225 | PASS | QA chốt PASS ngày 11/12/2026. Ghi chú nội bộ dài 4001 ký tự bị từ chối, báo vượt quá 4000 ký tự. |
| 9 | TC_IMP_853 | đã log | QA ghi nhận đã log. Hiện tượng lưu file 1000 dòng hợp lệ thất bại trùng L-85 · ADO #9204. Không tạo bug mới. |
| 10 | TC_IMP_657 | đo lại | Một dòng, đối tượng «Công nhân», lĩnh vực «CHƯA PHÂN LOẠI». Xem trước tổng 1 dòng, hợp lệ 1, lỗi 0. Lưu 1 hồ sơ `KN-20261211-55843D54`, lĩnh vực lưu «Chưa phân loại», trạng thái NEW. Đã dọn, remain=0. Ảnh `20261211-do-lai-345-657/TC_IMP_657-xem-truoc.png` và `TC_IMP_657-luu.png`. |
