# Phân loại các lượt PLP hợp lệ

Fingerprint: https://hopkhonggiay.ddns.net · stag · commit kho test 2382e76 · các lượt hợp lệ hiện chạy bundle app-B_LPo9Cl.js (nhóm đo trước đó có app-CpUiujqk.js). Tài khoản chỉ ghi alias; chi tiết thời gian nằm ở từng source. Self-test 29/29, scorer 6/6; lượt có kết quả đã cleanup còn 0.

- PLP_10 — **Environment Issue**: đã chọn đủ hai phiếu; cập nhật phiên có `net::ERR_QUIC_PROTOCOL_ERROR`; đọc lại phiếu vẫn Độc lập. Không kết luận lỗi ứng dụng.
- PLP_05, PLP_14 — **Unknown / chờ QA xác nhận nguồn yêu cầu**: đã hoàn tất lưu modal ND1 và phiên cha; PUT phiên trả HTTP 200 nhưng readback `Nơi sử dụng` vẫn Độc lập, trái expected của testcase. Figma xác nhận có khu vực phiếu riêng trong nội dung phiên, nhưng chưa thấy nguồn đặc tả chính thức xác nhận cách ghi trường `Nơi sử dụng`. Potential Failure; chưa tạo ticket.
- PLP_07 — **Unknown / BLOCKED tiền điều kiện**: UI tạo G2 và PUT phiên trả HTTP 200 nhưng OData vẫn Độc lập; chưa kiểm được bộ lọc đã gắn phiên khác.
- PLP_32 — **Environment Issue / BLOCKED tiền điều kiện**: form không có toast tạo phiếu thành công; PUT cập nhật phiên trả HTTP 502 và không có hàng phiếu ND1 để xóa. Đã dọn sạch.
- PLP_17 và PLP_21 — PASS sau khi sửa selector hai nhóm đồng bộ, thêm tay Chủ trì/Thành viên và điền thời lượng.
- PLP_03 — lượt mới dừng ở cổng đăng nhập (timeout admin_A/chu_tri); không có kết quả testcase, không tính FAIL.

Không tự tạo ticket. PLP_05/14 cần QA/BA xác nhận expected và cổng 3 trước khi log bug.

## Chạy bù sau phân loại

- Các lượt `w5-plp-2026-10-21T10-11-35` và `w5-plp-2026-10-21T10-34-19` đều bị **INVALIDATED** theo E-04 vì kiểm vệ sinh bắt gặp mảng `parts` giống hệt ở các case liền nhau. Không trích verdict hoặc số liệu từ hai lượt này để phân loại sản phẩm; xem [lượt 10:11](../w5-plp-2026-10-21T10-11-35/BATCH-REPORT.md) và [lượt 10:34](../w5-plp-2026-10-21T10-34-19/BATCH-REPORT.md).
- Trong các artifact INVALIDATED, nguyên nhân lặp khiến runner ngắt là lưu phiên không gắn phiếu và readback còn `Độc lập`; đây là tín hiệu cần điều tra phép lưu/môi trường, chưa phải phân loại Application Bug. Cổng canary của lượt 10:34 đạt; không dùng điều đó thay cho bằng chứng kết quả case.
- Lượt `09-39-18` dừng ở cổng đăng nhập và không có verdict testcase.
