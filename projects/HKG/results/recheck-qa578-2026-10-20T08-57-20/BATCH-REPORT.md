# Báo cáo chạy lại QA #5, #7, #8 — HKG

## Dấu vân tay môi trường
- URL dự kiến/thực tế: https://hopkhonggiay.ddns.net
- Thời gian UTC: 2026-10-20T08:57:20.613Z → 2026-10-20T09:18:23.299Z
- Tài khoản: admin_A, chu_tri, thanh_vien. Môi trường stag; lane UI; retries=0.
- Commit kho test: 7f4849b (không phải commit sản phẩm). SHA256 testcase: 16d87525607dcc10c9a9386f43c831db89da7b4f3e88b6263bd7b6f750ebdbaa
- Bundle trước sự cố: app-DGInWKRp.js. Sau sự cố/đăng nhập mới: app-CpUiujqk.js. Từng case ghi bundle trong RESULT.json.
- Self-test phép đo trước chạy: 29 đạt, 0 hỏng. Vệ sinh dữ liệu: SẠCH: actual từng case khác nhau, không rỗng/chuỗi chờ; tiền đề KL có POST 200 và đối chứng hiển thị.

## Kết quả
| Mục | Case | Kết quả | Quan sát |
|---|---|---|---|
| #5 | HKG_KL_50 | PASS | Checkbox ND1 + Áp dụng: trước=[true,true]; sau=[true,false] |
| #5 | HKG_KL_53 | PASS | Lọc ND1 + từ khóa Alpha: [ND1 Alpha,ND1 Beta,ND2 Alpha]=[true,false,false] |
| #7 | HKG_LH_34 | PASS | Month ngày 2026-10-21 có +4 more; bấm chỉ báo đúng data-start-date, đủ bốn phiên test=[true,true,true,true] |
| #8 | HKG_LH_45 | PASS | Popup nhanh Esc/click ngoài đóng; chi tiết chưa vào phòng X đóng và giữ lịch. Đã vào phòng: X mở xác nhận rời phiên; Hủy vẫn ở phòng=true; X → Xác nhận rời phòng=true |

## Bằng chứng
- HKG_KL_50: [05-truoc-loc.png](evidence/HKG_KL_50/05-truoc-loc.png) · [06-sau-loc-ND1.png](evidence/HKG_KL_50/06-sau-loc-ND1.png)
- HKG_KL_53: [sau-ND1-va-Alpha.png](evidence/HKG_KL_53/sau-ND1-va-Alpha.png)
- HKG_LH_34: [01-month.png](evidence/HKG_LH_34/01-month.png) · [02-popup-dung-ngay.png](evidence/HKG_LH_34/02-popup-dung-ngay.png)
- HKG_LH_45: [01-sau-bam-phien.png](evidence/HKG_LH_45/01-sau-bam-phien.png) · [02-chi-tiet.png](evidence/HKG_LH_45/02-chi-tiet.png) · [03-sau-X.png](evidence/HKG_LH_45/03-sau-X.png) · [04-Esc.png](evidence/HKG_LH_45/04-Esc.png) · [04-ngoai.png](evidence/HKG_LH_45/04-ngoai.png) · [05-da-vao-phong.png](evidence/HKG_LH_45/05-da-vao-phong.png) · [06-popup-roi-phien.png](evidence/HKG_LH_45/06-popup-roi-phien.png) · [07-huy-van-o-phong.png](evidence/HKG_LH_45/07-huy-van-o-phong.png) · [08-xac-nhan-da-roi.png](evidence/HKG_LH_45/08-xac-nhan-da-roi.png)

## Giới hạn và đối chứng
- Trong đợt có mất kết nối và thay bundle: KL_50/KL_53/LH_34 và nhánh lịch chờ LH_45 đo app-DGInWKRp.js; nhánh trong phòng LH_45 đo app-CpUiujqk.js. Không gộp thành nghiệm thu cùng một build.
- Không có thông báo dev fix; đây là đối chứng sửa dụng cụ, không phải verify bug đã fix.
- Khoảng giờ LH_34 dùng 08:00,10:00,12:00,14:00 thay các khoảng giờ ghi trong TC; vẫn bốn phiên khác giờ cùng ngày, đối chiếu đúng ngày và tiêu đề.
- Log cleanup cũ readback HTTP 0 đã INVALIDATED_CLEANUP_READBACK; bản ghi LH45 còn lại được dọn sau môi trường hồi phục, sweeper cuối HTTP200 còn 0.
- Không phát sinh FAIL sản phẩm; không tạo ticket. Không tự sửa testcase gốc.
- Sự cố kết nối ở bước dựng LH45-live: fetch failed, sau đó /auth/login ERR_CONNECTION_REFUSED; giữ ENV-GATE-FAILED.md và LH45-ENV-ATTEMPT.json. Môi trường hồi phục rồi mới dựng tiền đề mới và tiếp tục. Đây không phải retry để che FAIL, không phân loại Flaky.
- KL_50/KL_53: bộ lọc thật là nút Lọc kết luận → checkbox ND1 → Áp dụng; dropdown Nội dung cạnh ô nhập là nơi gán nội dung khi tạo.
- LH_34: +4 more ở ô ngày 21/10/2026, chọn đúng data-start-date. Runner cũ dùng chỉ báo đầu tiên trên cả lịch nên mở ngày khác.
- LH_45: popup nhanh không có X trên build đo; Esc/click ngoài đóng. Nút Chi tiết mở màn chờ: X đóng và giữ tuần. Trong phòng: X → xác nhận rời phiên; Hủy vẫn ở phòng; Xác nhận rời phòng.

## Dọn dẹp
- 8 phiên có ID được quản lý; cleanup theo từng case, không đụng fixture khác.
- Một lượt cleanup LH45 lỗi mạng bị hủy kết luận; đã thu hồi kết luận sạch sai, đọc lại phát hiện còn phiên và xóa lại thành công.
- Sweeper cuối: HTTP 200, còn 0 phiên thuộc QA578 / run QA578-2026-10-20T08-57-20. Xem SWEEPER.json và cleanup trong RESULT.json.

## Bài học / replay
- Không chọn .e-more-indicator đầu tiên trên trang; khóa đúng ngày theo data-start-date.
- Chốt danh tính control trước assertion; phân biệt bộ lọc danh sách với selector tạo dữ liệu.
- HTTP 0 hoặc thiếu mảng value không được quy về số dòng 0 trong cleanup.
- Lưu replay: ../../recheck-qa578-driver-20261020.cjs + ../../recheck-qa578-steps-20261020.jsonl.
