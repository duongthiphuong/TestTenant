# Báo cáo chạy tiếp sau xác nhận QA — 20/10/2026

## Dấu vân tay môi trường

- URL dự kiến và thực tế: https://hopkhonggiay.ddns.net
- Môi trường: stag · bundle: `app-DGInWKRp.js`
- Thời gian chạy: 20/10/2026, 04:55–06:19 UTC; alias theo từng case ghi trong JSON kết quả.
- `96341f8` là commit kho test, không phải phiên bản sản phẩm.
- Self-test phép đo: 29/29; retries = 0; các case có dữ liệu phát sinh đã cleanup và đọc lại còn 0.

## Kết quả đã đối chiếu

| Case | Kết quả | Phân loại / ghi chú |
|---|---|---|
| HKG_TSP_86 | PASS | Không thấy Chủ trì trong danh sách Thư ký khi Chủ trì đã chọn; D-64. |
| HKG_TSP_87 | BLOCKED | Yêu cầu D-64 đã chốt nhưng chức năng chưa được triển khai; kết quả đo phản ánh bản hiện tại, chưa chấm theo kỳ vọng cuối và không log bug. |
| HKG_VDP_71 | PASS | Quản lý mở Chờ duyệt thấy Lưu, Công bố, Từ chối, Đóng; lần chạy sau sửa bộ đọc enum. |
| HKG_TCH_16 | FAIL | /Account/Manage HTTP 500, không thấy lối vào UI; lỗi đã có ADO #8406, không tạo ticket trùng. |
| HKG_TLC_74 | PASS | Tắt Tự động duyệt thì Người duyệt tài liệu được enable; D-68. |
| HKG_TLC_68 | BLOCKED | Không xác nhận được việc chọn option trong ô Truy cập; cần đối chứng thủ công/locator đúng. Không đánh đồng với TLC_74, chưa kết luận bug. |
| HKG_KL_36 | PASS có quan sát ngoài phạm vi | Thư ký thấy kết luận Chủ trì tạo, đúng D-67. Có thể sửa/xóa nhưng D-67 chưa chốt quyền đó; để Q-HKG-208, không chấm đúng/sai. |
| HKG_DHP_89 | FAIL, tái hiện sau #5502 | Xóa thành công theo API, thành viên mất khỏi lịch và danh sách nhưng vẫn ở trong phòng; Hỗ trợ đối chứng vẫn ở phòng. Đã log lại ticket mới #8418 vì #5502 đã Done và lỗi tái hiện. |
| HKG_DHP_20 | INVALIDATED cũ; visual review PASS | Ảnh thể hiện đếm ngược còn 9:46, 4:46, 0:45; bộ đọc cũ bỏ sót dạng m:ss nên FAIL trước đây là Automation Issue. Không tính lại vào số FAIL. |

## Bằng chứng chính

- `qa-confirm-run-2026-10-20T04-55-34/RESULT.json` và `.../evidence/` — TSP_86/87, TCH_16, TLC_74.
- `qa-confirm-run-2026-10-20T05-01-09/RESULT.json` — VDP_71 PASS sau sửa enum.
- `w4-corrected-s1-2026-10-20T05-02-24/RESULT.json` và CONTROL-READBACK — TLC_68 chưa chọn được option.
- `w6-kl-confirm-2026-10-20T05-02-55/results.json` — KL_36.
- `dhp89-direct-2026-10-20T06-17-04/RESULT.json` và `evidence/HKG_DHP_89/` — DHP_89; xác nhận xóa qua modal, POST /api/meeting-attendees 200, GET lại không còn thành viên, lịch trước/sau true/false, thành viên vẫn ở phòng, hỗ trợ vẫn ở phòng.
- `TIMER-VISUAL-REVIEW.json` — đọc trực tiếp ảnh DHP_20.

DHP_89 tái hiện sau ticket ADO #5502 (Done); theo yêu cầu QA đã tạo ticket mới #8418. TSP_87 đang BLOCKED chờ triển khai D-64. HKG_TCH_16 được bổ sung bằng chứng cho ticket #8406; HKG_TLT_42 và HKG_KL_26 đã log #8409/#8410 theo xác nhận trước đó.


**Đối soát ticket DHP_89:** ADO tìm thấy [#5502](https://dev.azure.com/bpn25106/eCabinet/_sprints/taskboard/eCabinet%20Team/Meeting%20Phase%201?workitem=5502), “Người tham dự không bị out khỏi phiên họp sau khi bị xóa khỏi danh sách tham dự” (Done). Lỗi đo ngày 20/10 trùng trực tiếp hành vi này; QA yêu cầu log lại thành #8418. Bằng chứng hiện tại: `dhp89-direct-2026-10-20T06-17-04/RESULT.json`.

