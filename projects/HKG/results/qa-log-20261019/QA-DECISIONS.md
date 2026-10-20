# Quyết định QA ngày 19/10/2026

Môi trường bằng chứng: https://hopkhonggiay.ddns.net · stag · 12/10/2026 · alias admin_A · phiên bản không ghi. Không chạy test mới.

- #1: xác nhận log HKG_LPH_116 và HKG_KM_121, tách theo chức năng; chưa kết luận cùng nguyên nhân gốc.
- #2: xác nhận log HKG_PH_51.
- #3: xác nhận log HKG_PH_109.
- #4: xác nhận log HKG_KM_50.
- #5 HKG_KM_94: QA yêu cầu không log; không tự kết luận không phải bug.
- #6: xác nhận log HKG_KM_124.
- #7: QA tự kiểm tra, giữ chờ; không log.

Đã tìm trùng ADO theo sáu ID: không có matches. Chưa chốt sprint hiện tại (cấu hình chỉ đến 21/08/2026).

QA xác nhận Iteration: eCabinet\Features\Sprint 34-2026 form 17-8 to 21-8. Lệnh tạo dừng ngay ở bước tìm trùng đầu tiên vì PAT hết hạn (HTTP 401); chưa tạo ticket nào. Kết nối MCP tìm kiếm phản hồi được nhưng giao diện tạo không chuyển Iteration xuống client, nên chưa dùng để tạo sai sprint. Cần cập nhật xác thực ADO để tiếp tục đúng sprint đã duyệt.

PAT mới trong .env đã xác thực thành công. Đã tạo và đọc lại xác minh 6 ticket đúng Iteration QA chỉ định. Không log #5; #7 chờ QA kiểm tra. Link xem BUG-LIST.md và BUNDLES.json.

Đợt #8–#12: #8 HKG_VDP_33 giữ điều tra thêm, không log. #9 HKG_TSP_69, #10 HKG_TSP_144, #11 HKG_DHP_01 được QA xác nhận log vào sprint đã chốt. #12 HKG_UQ_41: QA tái xác nhận D-40 N5.2; phép đo cũ khác hai nhánh cảnh báo, chưa đủ kết luận sản phẩm; không log, không sửa verdict/testcase.

Đợt #13–#22: QA duyệt log tất cả trừ #22 (thử tay đã đọc hết). Đã tạo và xác minh #13=8346, #18=8347, #19=8348, #20=8349, #21=8350 đúng sprint đã chốt. Không tạo #14/#15/#16/#17 vì đối chiếu ảnh và chạy lại chứng minh lỗi đo; ghi not-a-bug, REVIEW-13-22.json. #18 kiểm mới BLOCKED TOOL, ticket ghi rõ dùng bằng chứng 15/10. Các giới hạn #19/#21 đã ghi trong ticket. Dọn phiếu kiểm thêm và quét cuối còn 0.
