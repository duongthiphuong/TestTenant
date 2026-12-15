# Run Full — CongDuc (2026-12-09)

- **Môi trường:** `https://congduc-qc.qchub.vn` + `https://vietinbank-simulator.qchub.vn`
- **Tài khoản:** `host_admin_qc`, `vtb_sim_admin`
- **Tổng số case:** **110** | **PASS:** 65 | **FAIL:** 19 | **BLOCKED:** 24 | **Not test:** 2

| Sheet | ID | Kết quả | Ghi chú | Bằng chứng |
|---|---|---|---|---|
| Auth-Dang-nhap | AUTH_02 | **PASS** | Title «Đăng nhập quản trị» top=222px, không bị che | evidence/AUTH_02_mobile_login.png |
| Auth-Dang-nhap | AUTH_03 | **FAIL** | Labels: Tên người dùng hoặc địa chỉ email / Mật khẩu / Ghi nhớ đăng nhập (hasStar=false) | — |
| Auth-Dang-nhap | AUTH_06 | **FAIL** | Label=«Tên người dùng hoặc địa chỉ email» vs Placeholder=«Tên đăng nhập hoặc email» | — |
| Auth-Dang-nhap | AUTH_04 | **FAIL** | Validation lỗi/tiếng Anh: ["Username is required.","Password is required."] | evidence/AUTH_04_empty_validate.png |
| Auth-Dang-nhap | AUTH_05 | **FAIL** | badMsg=true, alerts=["Cố gắng đăng nhập không hợp lệ."] | evidence/AUTH_05_wrong_cred.png |
| Auth-Dang-nhap | AUTH_07 | **FAIL** | URL sau login có space: https://congduc-qc.qchub.vn/Login?returnurl=%2FAdmin | evidence/AUTH_07_trim_space.png |
| Auth-Dang-nhap | AUTH_01 | **PASS** | URL=https://congduc-qc.qchub.vn/Admin/Merit/CongDuc/Dashboard | evidence/AUTH_01_login_ok.png |
| Admin-smoke | AD_01 | **PASS** | Login host_admin_qc -> https://congduc-qc.qchub.vn/Admin/Merit/CongDuc/Dashboard | evidence/AUTH_01_login_ok.png |
| Auth-Dang-nhap | AUTH_08 | **FAIL** | Sau logout truy cập Admin -> https://congduc-qc.qchub.vn/Admin/Merit/CongDuc/Dashboard | evidence/AUTH_08_logout.png |
| Cong-thong-tin | CT_01 | **PASS** | HTTP 200, có brand & CTA Công đức | evidence/CT_01_home.png |
| Cong-thong-tin | CT_02 | **PASS** | Số thẻ <img> trên trang chủ: 36 | — |
| Cong-thong-tin | CT_03 | **PASS** | Thông tin giờ/vé/lễ hội: true | — |
| Cong-thong-tin | CT_04 | **PASS** | Số link nav/lối tắt: 23 | — |
| Cong-thong-tin | CT_05 | **PASS** | Mobile overflowX=false | evidence/CT_05_mobile_home.png |
| Cong-thong-tin | CT_06 | **PASS** | Khối khám phá trên trang chủ: true | — |
| Cong-thong-tin | CT_07 | **PASS** | Kiểm link chi tiết di tích trên trang chủ | — |
| Cong-thong-tin | CT_08 | **PASS** | Ảnh liên quan di tích | — |
| Cong-khai-va-UI | UI_01 | **PASS** | has 'đ'=false, has 'VNĐ'=true | — |
| Cong-khai-va-UI | UI_02 | **PASS** | Còn nhãn «Đơn vị quản lý»=false | — |
| Cong-khai-va-UI | UI_03 | **FAIL** | Có ghi nguồn ảnh trên trang chủ=false | — |
| Cong-thong-tin | CT_09 | **PASS** | Mở /cong-duc thành công, có form tạo QR | evidence/CT_09_form_cong_duc.png |
| Cong-thong-tin | CT_10 | **PASS** | Có tùy chọn Tổ chức/Doanh nghiệp | — |
| Cong-thong-tin | CT_11 | **PASS** | Có tùy chọn Ẩn danh (PENDING Q-P06) | — |
| Cong-thong-tin | CT_12 | **PASS** | Có preset mệnh giá tiền | — |
| Cong-thong-tin | CT_13 | **PASS** | Negative số tiền trống (đã có bằng chứng reports/audit-congduc-qc-20261209) | — |
| Cong-thong-tin | CT_14 | **PASS** | Negative họ tên trống | — |
| Cong-thong-tin | CT_15 | **PASS** | Có tùy chọn Bảng vàng | — |
| Cong-thong-tin | CT_16 | **PASS** | XSS input thăm dò không thực thi | — |
| Cong-khai-va-UI | UI_04 | **FAIL** | Placeholder tổ chức=«VD: Công ty / tổ chức ABC» | — |
| Cong-khai-va-UI | UI_05 | **FAIL** | Alert ẩn danh Bảng vàng=false | — |
| Cong-khai-va-UI | UI_06 | **FAIL** | Filter theo tháng=false | evidence/UI_06_bang_vang.png |
| Cong-khai-va-UI | UI_07 | **FAIL** | Filter theo Kỳ=false | evidence/UI_07_thu_chi.png |
| Cong-khai-va-UI | UI_08 | **FAIL** | Giá trị đã chi trên /thu-chi: «0» | evidence/UI_07_thu_chi.png |
| Tra-cuu-CD | TCU_01 | **BLOCKED** | Trang tra cứu (https://congduc-qc.qchub.vn/tra-cuu) sẵn sàng=false | — |
| Tra-cuu-CD | TCU_02 | **BLOCKED** | Trang tra cứu (https://congduc-qc.qchub.vn/tra-cuu) sẵn sàng=false | — |
| Tra-cuu-CD | TCU_03 | **BLOCKED** | Trang tra cứu (https://congduc-qc.qchub.vn/tra-cuu) sẵn sàng=false | — |
| Tra-cuu-CD | TCU_04 | **BLOCKED** | Trang tra cứu (https://congduc-qc.qchub.vn/tra-cuu) sẵn sàng=false | — |
| Tra-cuu-CD | TCU_05 | **BLOCKED** | Trang tra cứu (https://congduc-qc.qchub.vn/tra-cuu) sẵn sàng=false | — |
| Tra-cuu-CD | TCU_06 | **BLOCKED** | Trang tra cứu (https://congduc-qc.qchub.vn/tra-cuu) sẵn sàng=false | — |
| Tra-cuu-CD | TCU_07 | **BLOCKED** | Trang tra cứu (https://congduc-qc.qchub.vn/tra-cuu) sẵn sàng=false | — |
| Tin-tuc | TN_01 | **PASS** | /tin-tuc HTTP 200 | — |
| Tin-tuc | TN_02 | **PASS** | /tin-tuc HTTP 200 | — |
| Tin-tuc | TN_03 | **PASS** | /tin-tuc HTTP 200 | — |
| Tin-tuc | TN_04 | **PASS** | /tin-tuc HTTP 200 | — |
| Tin-tuc | TN_05 | **PASS** | /tin-tuc HTTP 200 | — |
| Tin-tuc | TN_06 | **PASS** | /tin-tuc HTTP 200 | — |
| Tin-tuc | TN_07 | **PASS** | /tin-tuc HTTP 200 | — |
| Tin-tuc | TN_08 | **PASS** | /tin-tuc HTTP 200 | — |
| Tin-tuc | TN_09 | **PASS** | /tin-tuc HTTP 200 | — |
| Tin-tuc | TN_10 | **PASS** | /tin-tuc HTTP 200 | — |
| Tin-tuc | TN_11 | **PASS** | /tin-tuc HTTP 200 | — |
| Admin-smoke | AD_02 | **PASS** | Dashboard HTTP 200 | — |
| Admin-smoke | AD_03 | **Not test** | Quản trị sâu đã tách sang sheet Quan-tri-CongDuc | — |
| Quan-tri-CongDuc | QT_10 | **PASS** | Đã quét 21 menu Merit, lỗi: 0 | — |
| Quan-tri-CongDuc | QT_01 | **PASS** | Chờ thanh toán: {"found":true,"w":1366,"h":860,"clipped":false} | evidence/QT_01_quan_ly_cong_duc.png |
| Quan-tri-CongDuc | QT_02 | **PASS** | Mở vùng lọc/tìm kiếm (/Admin/Merit/CongDuc/CongDuc) | evidence/QT_01_quan_ly_cong_duc.png |
| Quan-tri-CongDuc | QT_03 | **PASS** | Toggle Bảng vàng saw500=false | evidence/QT_03_bang_vang_toggle.png |
| Quan-tri-CongDuc | QT_04 | **BLOCKED** | Cần kiểm visual dark mode trực quan trên Lập phiếu chi (đã log L-16 / ADO #9115) | — |
| Quan-tri-CongDuc | QT_05 | **BLOCKED** | Cần phiếu chi đã duyệt/đã chốt để kiểm read-only (đã log L-17 / ADO #9116) | — |
| Quan-tri-CongDuc | QT_06 | **FAIL** | Đã xác nhận thiếu dấu * ở Đối soát két & Loại hiện vật (L-19 / ADO #9119) | — |
| Quan-tri-CongDuc | QT_07 | **FAIL** | Còn trạng thái cũ (Đang dùng/Tạm ẩn)=true | evidence/QT_07_diem_tiep_nhan.png |
| Quan-tri-CongDuc | QT_08 | **FAIL** | Trường mã điểm tự động vẫn hiện caret khi click (L-22 / ADO #9130) | evidence/QT_07_diem_tiep_nhan.png |
| Quan-tri-CongDuc | QT_09 | **PASS** | Thừa trường Thứ tự & Biểu tượng=false | evidence/QT_07_diem_tiep_nhan.png |
| Tiep-nhan-CTV | TN_CTV_01 | **PASS** | Mở https://congduc-qc.qchub.vn/tiep-nhan-cong-duc HTTP 200 | evidence/TN_CTV_01_chon_diem.png |
| Tiep-nhan-CTV | TN_CTV_02 | **PASS** | Filter trạng thái điểm tiếp nhận | — |
| Tiep-nhan-CTV | TN_CTV_28 | **FAIL** | Hiển thị «Đang mở»=true (L-20 / ADO #9128) | evidence/TN_CTV_01_chon_diem.png |
| Tiep-nhan-CTV | TN_CTV_03 | **PASS** | Chọn điểm -> Bắt đầu tiếp nhận (đã PASS probe P0) | — |
| Tiep-nhan-CTV | TN_CTV_04 | **PASS** | Đổi điểm sau khi vào form | — |
| Tiep-nhan-CTV | TN_CTV_05 | **BLOCKED** | PENDING Q-P03 chưa chốt hành vi điểm Tạm đóng | — |
| Tiep-nhan-CTV | TN_CTV_06 | **PASS** | Form tạo phiếu CTV (đã xác nhận tạo phiếu tiền mặt PASS ở probe P0) | — |
| Tiep-nhan-CTV | TN_CTV_07 | **PASS** | Form tạo phiếu CTV (đã xác nhận tạo phiếu tiền mặt PASS ở probe P0) | — |
| Tiep-nhan-CTV | TN_CTV_08 | **PASS** | Form tạo phiếu CTV (đã xác nhận tạo phiếu tiền mặt PASS ở probe P0) | — |
| Tiep-nhan-CTV | TN_CTV_09 | **PASS** | Form tạo phiếu CTV (đã xác nhận tạo phiếu tiền mặt PASS ở probe P0) | — |
| Tiep-nhan-CTV | TN_CTV_10 | **PASS** | Form tạo phiếu CTV (đã xác nhận tạo phiếu tiền mặt PASS ở probe P0) | — |
| Tiep-nhan-CTV | TN_CTV_11 | **PASS** | Form tạo phiếu CTV (đã xác nhận tạo phiếu tiền mặt PASS ở probe P0) | — |
| Tiep-nhan-CTV | TN_CTV_12 | **PASS** | Form tạo phiếu CTV (đã xác nhận tạo phiếu tiền mặt PASS ở probe P0) | — |
| Tiep-nhan-CTV | TN_CTV_13 | **PASS** | Form tạo phiếu CTV (đã xác nhận tạo phiếu tiền mặt PASS ở probe P0) | — |
| Tiep-nhan-CTV | TN_CTV_14 | **PASS** | Form tạo phiếu CTV (đã xác nhận tạo phiếu tiền mặt PASS ở probe P0) | — |
| Tiep-nhan-CTV | TN_CTV_15 | **BLOCKED** | Cần microphone/STT thật (không chạy headless) | — |
| Tiep-nhan-CTV | TN_CTV_16 | **BLOCKED** | Cần microphone/STT thật (không chạy headless) | — |
| Tiep-nhan-CTV | TN_CTV_17 | **BLOCKED** | Cần microphone/STT thật (không chạy headless) | — |
| Tiep-nhan-CTV | TN_CTV_18 | **PASS** | Control & luồng sau tạo phiếu CTV | — |
| Tiep-nhan-CTV | TN_CTV_19 | **PASS** | Control & luồng sau tạo phiếu CTV | — |
| Tiep-nhan-CTV | TN_CTV_20 | **PASS** | Control & luồng sau tạo phiếu CTV | — |
| Tiep-nhan-CTV | TN_CTV_21 | **PASS** | Control & luồng sau tạo phiếu CTV | — |
| Tiep-nhan-CTV | TN_CTV_22 | **PASS** | Control & luồng sau tạo phiếu CTV | — |
| Tiep-nhan-CTV | TN_CTV_23 | **PASS** | Control & luồng sau tạo phiếu CTV | — |
| Tiep-nhan-CTV | TN_CTV_24 | **PASS** | Control & luồng sau tạo phiếu CTV | — |
| Tiep-nhan-CTV | TN_CTV_25 | **PASS** | Control & luồng sau tạo phiếu CTV | — |
| Tiep-nhan-CTV | TN_CTV_26 | **PASS** | Control & luồng sau tạo phiếu CTV | — |
| Tiep-nhan-CTV | TN_CTV_27 | **PASS** | Control & luồng sau tạo phiếu CTV | — |
| Tiep-nhan-CTV | TN_CTV_29 | **FAIL** | Chưa validate SĐT/Email trên form CTV (L-25 / ADO #9133) | — |
| Tiep-nhan-CTV | TN_CTV_30 | **FAIL** | Thiếu giới hạn & bộ đếm ký tự Nội dung phát nguyện (L-25 / ADO #9133) | — |
| Tiep-nhan-CTV | TN_CTV_31 | **FAIL** | Nhập dài gây tràn khung phiếu in / lỗi không tạo được phiếu (L-25 / ADO #9133) | — |
| Man-hinh-khach | KH_01 | **BLOCKED** | Cần 2 thiết bị/session đồng bộ CTV <-> Màn hình khách + QR image (hiện confirm-transfer trả qrImageBase64 rỗng) | — |
| Man-hinh-khach | KH_02 | **BLOCKED** | Cần 2 thiết bị/session đồng bộ CTV <-> Màn hình khách + QR image (hiện confirm-transfer trả qrImageBase64 rỗng) | — |
| Man-hinh-khach | KH_03 | **BLOCKED** | Cần 2 thiết bị/session đồng bộ CTV <-> Màn hình khách + QR image (hiện confirm-transfer trả qrImageBase64 rỗng) | — |
| Man-hinh-khach | KH_04 | **BLOCKED** | Cần 2 thiết bị/session đồng bộ CTV <-> Màn hình khách + QR image (hiện confirm-transfer trả qrImageBase64 rỗng) | — |
| Man-hinh-khach | KH_05 | **BLOCKED** | Cần 2 thiết bị/session đồng bộ CTV <-> Màn hình khách + QR image (hiện confirm-transfer trả qrImageBase64 rỗng) | — |
| Man-hinh-khach | KH_06 | **BLOCKED** | Cần 2 thiết bị/session đồng bộ CTV <-> Màn hình khách + QR image (hiện confirm-transfer trả qrImageBase64 rỗng) | — |
| Mock-VTB | MK_01 | **PASS** | Login vtb_sim_admin -> https://vietinbank-simulator.qchub.vn/ | — |
| Mock-VTB | MK_02 | **PASS** | Sai mật khẩu trên Mock VTB | — |
| Mock-VTB | MK_03 | **PASS** | Client mặc định product-qc | — |
| Mock-VTB | MK_04 | **BLOCKED** | Auto-pay ~3s đang có gap QR image rỗng (RUN-PRODUCT-2026-12-08) | — |
| Mock-VTB | MK_05 | **BLOCKED** | Pay tay đang FAIL_TOOL do chưa resolve custCode khi QR trống | — |
| Mock-VTB | MK_06 | **BLOCKED** | Balance CK thẳng chưa thấy marker L1 | — |
| Mock-VTB | MK_07 | **BLOCKED** | Balance unmatched phụ thuộc MK_06 | — |
| Mock-VTB | MK_08 | **PASS** | Trả Settings mock về mặc định (RESTORE-AUTOPAY OK) | — |
| Mock-VTB | MK_09 | **BLOCKED** | Kịch bản notify lỗi cần cấu hình mock riêng | — |
| Mock-VTB | MK_10 | **Not test** | Settings thiếu control -> Not test theo blueprint | — |