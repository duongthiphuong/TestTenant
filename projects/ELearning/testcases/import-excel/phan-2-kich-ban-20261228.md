# Phần 2 · Kịch bản — Nhập từ Excel · ELearning

- Ngày ghi: 28/12/2026
- Trạng thái: **QA duyệt 30/12/2026, đã sinh 292, đã sửa Jordan #1..#41, đã xuất Excel 30/12/2026.**
- Oracle: `phan-1-tra-loi-20261228.md`, đã duyệt ngày 28/12/2026, không chọn G1.
- Mỗi kịch bản tương ứng một test case ở Phần 3. Cột «Câu» trỏ về câu hỏi ở Phần 1.

## Tóm tắt

| Luồng | Tiền tố | Số kịch bản | Ưu tiên |
|---|---|---|---|
| Hồ sơ học viên · web Trung tâm (STT 14) | KB_HVW | 119 | P0 7 · P1 44 · P2 52 · P3 16 |
| Hồ sơ học viên · web thôn (STT 76) | KB_HVT | 6 | P0 2 · P1 3 · P2 1 · P3 0 |
| Hồ sơ học viên · app Trung tâm (STT 114) | KB_HVA | 115 | P0 8 · P1 44 · P2 48 · P3 15 |
| Hồ sơ học viên · app thôn (STT 139) | KB_HVAT | 2 | P0 2 · P1 0 · P2 0 · P3 0 |
| Tài khoản · web quản trị đơn vị (CongQuanTriDonVi) | KB_TK | 50 | P0 7 · P1 24 · P2 19 · P3 0 |
| **Tổng** | | **292** | P0 26 · P1 115 · P2 120 · P3 31 |

App Trung tâm được phủ đủ nhóm A–N vì QA không chọn G1. Nếu muốn rút gọn, nêu tên **G1** để app chỉ giữ phần mẫu, chọn tệp, happy path, ngày sinh và phạm vi.

Số kịch bản web Trung tâm cao hơn ước lượng 90–110 ở Phần 1 vì mỗi lệch header và mỗi định dạng ngày được tách thành một kịch bản riêng. Bảy kịch bản ngày sinh chỉ chạy khi W0 thấy cột ngày sinh.

Luồng tài khoản dùng bộ đại diện của checklist 13.7 theo các cột dự kiến ở câu 30.

## Quy ước

- Mỗi kịch bản một điều kiện dùng một tệp có đúng một dòng dữ liệu, clone từ dòng nền và chỉ đổi cột cần thử (R-93).
- Dòng nền học viên: họ tên «QA-AUTOTEST <ID> <RUN_ID>», năm sinh 1990 (hoặc ngày sinh 15/06/1990), giới tính Nữ, thôn T_A, SĐT và CCCD thử chưa dùng.
- Dòng nền tài khoản: họ tên «QA-AUTOTEST <ID> <RUN_ID>», định danh đăng nhập thử chưa dùng, đơn vị Trung tâm của xã A, vai cán bộ Trung tâm, điện thoại thử.
- Ô để trống là ô rỗng thật. Danh mục lấy từ hệ thống đang chạy (R-94).
- Cột nào W0 không thấy trên mẫu thì kịch bản của cột đó chuyển Blocked hoặc Not test theo Phần 1.
- Kịch bản có ⚠0 chỉ sinh sau khi có ngưỡng.
- Kịch bản ghi «Lane security» chỉ chạy khi gọi tên lane.
- Thứ tự chạy theo wave: W0, smoke, cấu trúc tệp, bắt buộc, validate ô, ngày, danh mục, quy tắc điều kiện, kết quả, trùng lặp, quy mô, bảo mật.
- Case đã có không sinh lại: HVHS_09–12, HVHST_02, HVHST_05, UITHV_32–44, UIWBP_05, ELX_120–123, ELX_133.

## Hồ sơ học viên · web Trung tâm (STT 14)

| Mã kịch bản | Nhóm | Mô tả | Mức ưu tiên | Kỹ thuật áp dụng | Câu |
|---|---|---|---|---|---|
| KB_HVW_A01 | A | W0: tải mẫu nhập học viên, chép nguyên văn header từng ký tự, sheet, named range; đối chiếu họ tên, năm sinh, giới tính, thôn, số điện thoại, CCCD. Không tạo bản ghi | P0 | CL | 2, 17, 18 |
| KB_HVW_A02 | A | Tải mẫu hai lần trong cùng ngày: header và danh mục giống nhau | P2 | EG | 2 |
| KB_HVW_A03 | A | Đối chiếu cột có dấu * trên mẫu với trường có dấu * trên form tạo tay | P1 | CL | 15 |
| KB_HVW_B01 | B | Tệp đuôi viết hoa `.XLSX` chứa dòng nền | P1 | EP | 3 |
| KB_HVW_B02 | B | Tệp `.xls` chứa dòng nền | P2 | EP | 3 |
| KB_HVW_B03 | B | Tệp `.csv` UTF-8 chứa dòng nền | P2 | EP | 3 |
| KB_HVW_B04 | B | Tệp `.pdf` ngoài danh sách định dạng trên UI | P2 | EP | 3 |
| KB_HVW_B05 | B | Tệp không có đuôi | P2 | EG | 3 |
| KB_HVW_B06 | B | Tệp hai đuôi `hocvien.xlsx.exe` | P2 | EG | 3 |
| KB_HVW_B07 | B | Tệp `.txt` đổi đuôi thành `.xlsx` | P2 | EG | 3, 12 |
| KB_HVW_B08 | B | Tệp `.xlsx` 0 KB | P1 | EP | 6, 12 |
| KB_HVW_B09 | B | Workbook rỗng, không có header và dữ liệu | P1 | EP | 6 |
| KB_HVW_B10 | B | Tệp theo mẫu chỉ có dòng header | P1 | EP | 6 |
| KB_HVW_B11 | B | Tệp `.xlsx` bị hỏng, cắt cụt | P1 | EG | 12 |
| KB_HVW_B12 | B | Tệp `.xlsx` đặt mật khẩu mở | P2 | EG | 12 |
| KB_HVW_B13 | B | Tệp đang mở trong Excel khi chọn tải lên | P3 | EG | 12 |
| KB_HVW_B14 | B | Thiếu cột Họ tên: từ chối cả tệp và nêu tên cột | P1 | EP | 7 |
| KB_HVW_B15 | B | Thừa một cột ở cuối bảng | P2 | EP | 7 |
| KB_HVW_B16 | B | Sai tên một header | P2 | EP | 7 |
| KB_HVW_B17 | B | Đảo thứ tự hai cột | P2 | EP | 7 |
| KB_HVW_B18 | B | Header có khoảng trắng đầu hoặc cuối | P2 | EP | 7 |
| KB_HVW_B19 | B | Header khác hoa thường | P2 | EP | 7 |
| KB_HVW_B20 | B | Header chứa ký tự zero-width | P3 | EG | 7 |
| KB_HVW_B21 | B | Header chứa NBSP | P3 | EG | 7 |
| KB_HVW_B22 | B | Header mất dấu * (mẫu không dùng dấu * → Not test) | P2 | EP | 7 |
| KB_HVW_B23 | B | Một dòng trống xen giữa hai dòng hợp lệ | P1 | EP | 8 |
| KB_HVW_B24 | B | Một dòng toàn khoảng trắng xen giữa hai dòng hợp lệ | P2 | EP | 8 |
| KB_HVW_B25 | B | Ô họ tên là công thức trả về chuỗi | P2 | EG | 11 |
| KB_HVW_B26 | B | Ô gộp trên vùng dữ liệu | P3 | EG | 11 |
| KB_HVW_B27 | B | Tệp có thêm một sheet thứ hai chứa dữ liệu | P2 | EG | 11 |
| KB_HVW_B28 | B | Tệp có sheet ẩn chứa dữ liệu | P3 | EG | 11 |
| KB_HVW_B29 | B | Bật filter ẩn bớt một dòng rồi lưu tệp | P3 | EG | 11 |
| KB_HVW_B30 | B | Vùng dữ liệu chuyển thành Excel Table | P3 | EG | 11 |
| KB_HVW_B31 | B | Tên tệp có tiếng Việt, dấu cách và ký tự đặc biệt | P3 | EP | 3 |
| KB_HVW_C01 | C | Để trống riêng ô Họ tên (ô rỗng thật); chấm theo dấu * trên form | P1 | EP | 15 |
| KB_HVW_C02 | C | Để trống riêng ô Năm sinh (ô rỗng thật); chấm theo dấu * trên form | P1 | EP | 15 |
| KB_HVW_C03 | C | Để trống riêng ô Giới tính (ô rỗng thật); chấm theo dấu * trên form | P1 | EP | 15 |
| KB_HVW_C04 | C | Để trống riêng ô Thôn/bản/tổ (ô rỗng thật); chấm theo dấu * trên form | P1 | EP | 15 |
| KB_HVW_C05 | C | Để trống riêng ô Số điện thoại (ô rỗng thật); chấm theo dấu * trên form, đối chứng HVHS_13 | P1 | EP | 15 |
| KB_HVW_C06 | C | Để trống cả Họ tên và Thôn/bản/tổ trên cùng một dòng; ghi nhận báo đủ lỗi hay lỗi đầu | P2 | DT | 15, 10 |
| KB_HVW_C07 | C | Để trống mọi cột bắt buộc trên một dòng chỉ còn một ô không bắt buộc có giá trị | P2 | DT | 15 |
| KB_HVW_C08 | C | Họ tên chỉ có khoảng trắng | P2 | EP | 15 |
| KB_HVW_C09 | C | Họ tên chỉ có NBSP | P2 | EP | 15 |
| KB_HVW_D01 | D | Họ tên tiếng Việt có dấu «Nguyễn Thị Ánh Tuyết» lưu đúng | P1 | EP | 22 |
| KB_HVW_D02 | D | Họ tên có emoji | P3 | EG | 22 |
| KB_HVW_D03 | D | Đo độ dài họ tên được nhận; ghi số đo | P2 | EG | 22 |
| KB_HVW_D04 | D | Họ tên có khoảng trắng đầu và cuối | P2 | EG | 22 |
| KB_HVW_D05 | D | Số điện thoại có ký tự đặc biệt «09#12@3456» | P1 | EP | 20 |
| KB_HVW_D06 | D | Số điện thoại thiếu một chữ số so với dòng nền | P2 | EP | 20 |
| KB_HVW_D07 | D | Số điện thoại thừa một chữ số so với dòng nền | P2 | EP | 20 |
| KB_HVW_D08 | D | Số điện thoại ghi dạng +84 | P2 | EP | 20 |
| KB_HVW_D09 | D | Số điện thoại ở ô kiểu số làm mất số 0 đầu | P1 | EG | 20 |
| KB_HVW_D10 | D | Số điện thoại ở ô kiểu chữ giữ số 0 đầu | P1 | EP | 20 |
| KB_HVW_D11 | D | CCCD có chữ cái | P2 | EP | 21, 17 |
| KB_HVW_D12 | D | CCCD 11 chữ số | P2 | EP | 21, 17 |
| KB_HVW_D13 | D | CCCD 13 chữ số | P2 | EP | 21, 17 |
| KB_HVW_D14 | D | CCCD ở ô kiểu số làm mất số 0 đầu | P1 | EG | 21, 17 |
| KB_HVW_D15 | D | CSV UTF-8 có BOM với họ tên có dấu (chỉ khi UI nhận CSV) | P3 | EP | 3, 22 |
| KB_HVW_D16 | D | CSV UTF-8 không BOM với họ tên có dấu (chỉ khi UI nhận CSV) | P3 | EP | 3, 22 |
| KB_HVW_D17 | D | CSV mã hóa ANSI với họ tên có dấu (chỉ khi UI nhận CSV) | P3 | EP | 3, 22 |
| KB_HVW_E01 | E | Năm sinh bằng năm hiện tại + 1, đối chứng HVHS_16 | P1 | EP | 18 |
| KB_HVW_E02 | E | Năm sinh là chữ «abc» | P2 | EP | 18 |
| KB_HVW_E03 | E | Năm sinh ghi ở ô kiểu chữ «1990» | P2 | EP | 18 |
| KB_HVW_E04 | E | Ngày sinh dạng chữ DD/MM/YYYY (chỉ khi W0 thấy cột ngày sinh) | P2 | EP | 18 |
| KB_HVW_E05 | E | Ngày sinh dạng chữ YYYY-MM-DD (chỉ khi W0 thấy cột ngày sinh) | P2 | EP | 18 |
| KB_HVW_E06 | E | Ngày sinh là ô kiểu Date (chỉ khi W0 thấy cột ngày sinh) | P2 | EP | 18 |
| KB_HVW_E07 | E | Ngày sinh 03/04/1990: ghi nhận cách đọc ngày và tháng (chỉ khi W0 thấy cột ngày sinh) | P2 | EP | 18 |
| KB_HVW_E08 | E | Ngày sinh không tồn tại 31/02/1990 (chỉ khi W0 thấy cột ngày sinh) | P2 | EP | 18 |
| KB_HVW_E09 | E | Ngày sinh là số serial trong ô General (chỉ khi W0 thấy cột ngày sinh) | P3 | EG | 18 |
| KB_HVW_E10 | E | Ngày sinh kèm giờ 23:30: ngày lưu không lệch một ngày (chỉ khi W0 thấy cột ngày sinh) | P3 | EG | 18 |
| KB_HVW_F01 | F | Giới tính Nam theo danh mục hệ thống | P1 | EP | 19 |
| KB_HVW_F02 | F | Thôn T_B theo danh mục hệ thống | P1 | EP | 19 |
| KB_HVW_F03 | F | Giới tính ngoài danh mục | P1 | EP | 19 |
| KB_HVW_F04 | F | Thôn ngoài danh mục | P1 | EP | 19 |
| KB_HVW_F05 | F | Thêm thôn giả vào sheet danh mục của tệp rồi nhập dòng dùng thôn giả (mẫu không có sheet danh mục → Not test) | P1 | EG | 19 |
| KB_HVW_F06 | F | Thôn khác hoa thường | P2 | EP | 19 |
| KB_HVW_F07 | F | Thôn có khoảng trắng đầu cuối | P2 | EP | 19 |
| KB_HVW_F08 | F | Thôn viết không dấu | P2 | EP | 19 |
| KB_HVW_F09 | F | Thôn gần đúng, sai một ký tự | P2 | EP | 19 |
| KB_HVW_F10 | F | Thôn ghi bằng mã thay tên | P2 | EP | 19 |
| KB_HVW_H01 | H | Một dòng nền hợp lệ: tạo đúng 1 hồ sơ, đọc lại mã hồ sơ và từng trường | P0 | EP | 26 |
| KB_HVW_H02 | H | Học viên 15 tuổi để trống CCCD, đối chứng HVHS_14 | P1 | BVA | 16, 17 |
| KB_HVW_H03 | H | Học viên 13 tuổi để trống CCCD, đối chứng HVHS_15 | P1 | BVA | 16, 17 |
| KB_HVW_H04 | H | Học viên đúng 14 tuổi để trống CCCD, đối chứng HVHS_17 | P1 | BVA | 16, 17 |
| KB_HVW_H05 | H | Case ngược: học viên 13 tuổi vẫn điền CCCD | P2 | DT | 16, 17 |
| KB_HVW_H06 | H | Thiếu phiếu đồng ý thì cảnh báo, không chặn, đối chứng HVHS_19 | P1 | DT | 26 |
| KB_HVW_I01 | I | Tệp 2 dòng đều lỗi: báo đủ 2 dòng, không tạo hồ sơ | P1 | EP | 9, 10 |
| KB_HVW_I02 | I | Thông báo lỗi nêu dòng, cột, lý do | P1 | CL | 10 |
| KB_HVW_I03 | I | Dòng 2 hợp lệ, dòng 3 trống, dòng 4 lỗi: ghi nhận số dòng được báo | P2 | EG | 10 |
| KB_HVW_I04 | I | Sửa tệp bị báo lỗi rồi nhập lại | P2 | ST | 9 |
| KB_HVW_I05 | I | Ghi nhận web có bước xem trước không | P2 | CL | 14 |
| KB_HVW_I06 | I | Xem trước: sửa một ô rồi lưu, hồ sơ mang giá trị đã sửa | P1 | ST | 14 |
| KB_HVW_I07 | I | Xem trước: bỏ một dòng rồi lưu, dòng đó không được tạo | P1 | ST | 14 |
| KB_HVW_I08 | I | Xem trước: bấm lưu hai lần liên tiếp không nhân đôi hồ sơ | P1 | EG | 14 |
| KB_HVW_I09 | I | Ghi nhận web có tệp dòng lỗi để tải về không | P2 | CL | 10 |
| KB_HVW_I10 | I | Dừng trước khi xác nhận lưu: chưa có hồ sơ mới | P1 | ST | 14 |
| KB_HVW_I11 | I | Ghi nhận trạng thái hồ sơ sau nhập | P2 | CL | 26 |
| KB_HVW_I12 | I | Ghi nhận nhật ký người nhập, thời điểm, số dòng | P3 | CL | 13 |
| KB_HVW_I13 | I | Trùng CCCD, khác SĐT với hồ sơ đã có, đối chứng HVHS_04 | P1 | DT | 23 |
| KB_HVW_I14 | I | Trùng họ tên và năm sinh, khác CCCD, đối chứng HVHS_06 | P2 | DT | 23 |
| KB_HVW_I15 | I | Chỉ trùng SĐT với hồ sơ đã có | P2 | DT | 23 |
| KB_HVW_I16 | I | Hai dòng trong cùng tệp trùng CCCD và SĐT | P1 | EG | 24 |
| KB_HVW_I17 | I | Nhập lại cùng một tệp đã nhập thành công | P1 | EG | 24 |
| KB_HVW_I18 | I | BGD_A và CB_A cùng lúc nhập tệp có cùng một người | P2 | EG | 24 |
| KB_HVW_L01 | L | Tệp đúng số dòng tối đa (⚠0 đến khi UI hoặc BA nêu số) | P1 | BVA | 5 |
| KB_HVW_L02 | L | Tệp vượt số dòng tối đa 1 dòng, không bỏ dòng im lặng (⚠0 đến khi UI hoặc BA nêu số) | P1 | BVA | 5 |
| KB_HVW_L03 | L | Đo dung lượng tệp quanh giới hạn trên UI theo cả 1024² và 10⁶; tệp lớn về dung lượng, ít dòng | P2 | BVA | 4 |
| KB_HVW_M01 | M | CB_A nhập được tệp dòng nền | P0 | AUTHZ | 28 |
| KB_HVW_M02 | M | GV_A không thấy và không mở được chức năng nhập | P0 | AUTHZ | 28 |
| KB_HVW_M03 | M | DAN_A không mở được chức năng nhập | P0 | AUTHZ | 28 |
| KB_HVW_M04 | M | Chưa đăng nhập không mở được chức năng nhập | P0 | AUTHZ | 28 |
| KB_HVW_M05 | M | Hết phiên sau khi chọn tệp rồi bấm lưu thì không tạo hồ sơ | P1 | ST | 28 |
| KB_HVW_M06 | M | Lane security: vai không quyền gọi thẳng API nhập bị từ chối | P0 | AUTHZ | 28 |
| KB_HVW_M07 | M | Lane security: họ tên chứa thẻ HTML/script được hiển thị an toàn | P1 | EG | 22 |
| KB_HVW_M08 | M | Lane security: họ tên dạng chữ bắt đầu bằng «=1+1» được lưu an toàn | P1 | EG | 11 |
| KB_HVW_M09 | M | Lane security: tệp thực thi vô hại đổi đuôi `.xlsx` bị từ chối | P1 | EG | 3 |
| KB_HVW_N01 | N | Màn nhập có nút chọn tệp, chỗ tải mẫu và hướng dẫn định dạng, dung lượng; ghi chú khớp hành vi | P1 | CL | 1, 3, 4 |
| KB_HVW_N02 | N | Chọn tệp hiển thị đúng tên tệp; hủy hộp chọn tệp không đổi dữ liệu | P2 | EP | 3 |
| KB_HVW_N03 | N | Màn nhập ở 1366px và 375px không vỡ bố cục | P3 | CL | 1 |

## Hồ sơ học viên · web thôn (STT 76)

| Mã kịch bản | Nhóm | Mô tả | Mức ưu tiên | Kỹ thuật áp dụng | Câu |
|---|---|---|---|---|---|
| KB_HVT_A01 | A | W0: THON_A tải mẫu, chép header và danh mục thôn trong mẫu | P1 | CL | 2, 25 |
| KB_HVT_C01 | C | THON_A nhập dòng để trống ô thôn: ghi nhận báo lỗi hay gán T_A | P1 | EP | 25, 15 |
| KB_HVT_I01 | I | THON_A nhập dòng trùng CCCD khác SĐT với hồ sơ đã có: chuyển Trung tâm xử lý gộp, thôn không tự gộp, đối chứng HVHST_06 | P0 | DT | 25, 23 |
| KB_HVT_I02 | I | THON_A nhập dòng trùng cả CCCD và SĐT với hồ sơ đã có | P1 | DT | 25, 23 |
| KB_HVT_I03 | I | THON_A nhập tệp 1 dòng đúng và 1 dòng lỗi | P2 | EP | 9 |
| KB_HVT_M01 | M | Cảnh báo trùng cho THON_A không lộ CCCD đầy đủ của hồ sơ thôn khác, đối chứng HVHST_07 | P0 | AUTHZ | 25 |

## Hồ sơ học viên · app Trung tâm (STT 114)

| Mã kịch bản | Nhóm | Mô tả | Mức ưu tiên | Kỹ thuật áp dụng | Câu |
|---|---|---|---|---|---|
| KB_HVA_A01 | A | W0: tải mẫu nhập học viên, chép nguyên văn header từng ký tự, sheet, named range; đối chiếu họ tên, ngày sinh, giới tính, thôn, số điện thoại, CCCD. Không tạo bản ghi. App không có chỗ tải mẫu thì ghi nhận theo Q-EL-169 | P0 | CL | 2, 17, 18 |
| KB_HVA_A02 | A | Tải mẫu hai lần trong cùng ngày: header và danh mục giống nhau | P2 | EG | 2 |
| KB_HVA_A03 | A | Đối chiếu cột có dấu * trên mẫu với trường có dấu * trên form tạo tay | P1 | CL | 15 |
| KB_HVA_B01 | B | Tệp đuôi viết hoa `.XLSX` chứa dòng nền | P1 | EP | 3 |
| KB_HVA_B02 | B | Tệp `.xls` chứa dòng nền | P2 | EP | 3 |
| KB_HVA_B03 | B | Tệp `.csv` UTF-8 chứa dòng nền | P2 | EP | 3 |
| KB_HVA_B04 | B | Tệp `.txt` chứa một dòng dữ liệu | P2 | EP | 3 |
| KB_HVA_B05 | B | Tệp `.pdf` ngoài danh sách định dạng trên UI | P2 | EP | 3 |
| KB_HVA_B06 | B | Tệp không có đuôi | P2 | EG | 3 |
| KB_HVA_B07 | B | Tệp hai đuôi `hocvien.xlsx.exe` | P2 | EG | 3 |
| KB_HVA_B08 | B | Tệp `.txt` đổi đuôi thành `.xlsx` | P2 | EG | 3, 12 |
| KB_HVA_B09 | B | Tệp `.xlsx` 0 KB | P1 | EP | 6, 12 |
| KB_HVA_B10 | B | Workbook rỗng, không có header và dữ liệu | P1 | EP | 6 |
| KB_HVA_B11 | B | Tệp theo mẫu chỉ có dòng header | P1 | EP | 6 |
| KB_HVA_B12 | B | Tệp `.xlsx` bị hỏng, cắt cụt | P1 | EG | 12 |
| KB_HVA_B13 | B | Tệp `.xlsx` đặt mật khẩu mở | P2 | EG | 12 |
| KB_HVA_B14 | B | Thiếu cột Họ tên: từ chối cả tệp và nêu tên cột | P1 | EP | 7 |
| KB_HVA_B15 | B | Thừa một cột ở cuối bảng | P2 | EP | 7 |
| KB_HVA_B16 | B | Sai tên một header | P2 | EP | 7 |
| KB_HVA_B17 | B | Đảo thứ tự hai cột | P2 | EP | 7 |
| KB_HVA_B18 | B | Header có khoảng trắng đầu hoặc cuối | P2 | EP | 7 |
| KB_HVA_B19 | B | Header khác hoa thường | P2 | EP | 7 |
| KB_HVA_B20 | B | Header chứa ký tự zero-width | P3 | EG | 7 |
| KB_HVA_B21 | B | Header chứa NBSP | P3 | EG | 7 |
| KB_HVA_B22 | B | Header mất dấu * (mẫu không dùng dấu * → Not test) | P2 | EP | 7 |
| KB_HVA_B23 | B | Một dòng trống xen giữa hai dòng hợp lệ | P1 | EP | 8 |
| KB_HVA_B24 | B | Một dòng toàn khoảng trắng xen giữa hai dòng hợp lệ | P2 | EP | 8 |
| KB_HVA_B25 | B | Ô họ tên là công thức trả về chuỗi | P2 | EG | 11 |
| KB_HVA_B26 | B | Ô gộp trên vùng dữ liệu | P3 | EG | 11 |
| KB_HVA_B27 | B | Tệp có thêm một sheet thứ hai chứa dữ liệu | P2 | EG | 11 |
| KB_HVA_B28 | B | Tệp có sheet ẩn chứa dữ liệu | P3 | EG | 11 |
| KB_HVA_B29 | B | Bật filter ẩn bớt một dòng rồi lưu tệp | P3 | EG | 11 |
| KB_HVA_B30 | B | Vùng dữ liệu chuyển thành Excel Table | P3 | EG | 11 |
| KB_HVA_B31 | B | Tên tệp có tiếng Việt, dấu cách và ký tự đặc biệt | P3 | EP | 3 |
| KB_HVA_C01 | C | Để trống riêng ô Họ tên (ô rỗng thật); chấm theo dấu * trên form | P1 | EP | 15 |
| KB_HVA_C02 | C | Để trống riêng ô Ngày sinh (ô rỗng thật); chấm theo dấu * trên form | P1 | EP | 15 |
| KB_HVA_C03 | C | Để trống riêng ô Giới tính (ô rỗng thật); chấm theo dấu * trên form | P1 | EP | 15 |
| KB_HVA_C04 | C | Để trống riêng ô Thôn/bản/tổ (ô rỗng thật); chấm theo dấu * trên form | P1 | EP | 15 |
| KB_HVA_C05 | C | Để trống riêng ô Số điện thoại (ô rỗng thật); chấm theo dấu * trên form, đối chứng HVHS_13 | P1 | EP | 15 |
| KB_HVA_C06 | C | Để trống cả Họ tên và Thôn/bản/tổ trên cùng một dòng; ghi nhận báo đủ lỗi hay lỗi đầu | P2 | DT | 15, 10 |
| KB_HVA_C07 | C | Để trống mọi cột bắt buộc trên một dòng chỉ còn một ô không bắt buộc có giá trị | P2 | DT | 15 |
| KB_HVA_C08 | C | Họ tên chỉ có khoảng trắng | P2 | EP | 15 |
| KB_HVA_C09 | C | Họ tên chỉ có NBSP | P2 | EP | 15 |
| KB_HVA_D01 | D | Họ tên tiếng Việt có dấu «Nguyễn Thị Ánh Tuyết» lưu đúng | P1 | EP | 22 |
| KB_HVA_D02 | D | Họ tên có emoji | P3 | EG | 22 |
| KB_HVA_D03 | D | Đo độ dài họ tên được nhận; ghi số đo | P2 | EG | 22 |
| KB_HVA_D04 | D | Họ tên có khoảng trắng đầu và cuối | P2 | EG | 22 |
| KB_HVA_D05 | D | Số điện thoại có ký tự đặc biệt «09#12@3456» | P1 | EP | 20 |
| KB_HVA_D06 | D | Số điện thoại thiếu một chữ số so với dòng nền | P2 | EP | 20 |
| KB_HVA_D07 | D | Số điện thoại thừa một chữ số so với dòng nền | P2 | EP | 20 |
| KB_HVA_D08 | D | Số điện thoại ghi dạng +84 | P2 | EP | 20 |
| KB_HVA_D09 | D | Số điện thoại ở ô kiểu số làm mất số 0 đầu | P1 | EG | 20 |
| KB_HVA_D10 | D | Số điện thoại ở ô kiểu chữ giữ số 0 đầu | P1 | EP | 20 |
| KB_HVA_D11 | D | CCCD có chữ cái | P2 | EP | 21, 17 |
| KB_HVA_D12 | D | CCCD 11 chữ số | P2 | EP | 21, 17 |
| KB_HVA_D13 | D | CCCD 13 chữ số | P2 | EP | 21, 17 |
| KB_HVA_D14 | D | CCCD ở ô kiểu số làm mất số 0 đầu | P1 | EG | 21, 17 |
| KB_HVA_D15 | D | CSV UTF-8 có BOM với họ tên có dấu (chỉ khi UI nhận CSV) | P3 | EP | 3, 22 |
| KB_HVA_D16 | D | CSV UTF-8 không BOM với họ tên có dấu (chỉ khi UI nhận CSV) | P3 | EP | 3, 22 |
| KB_HVA_D17 | D | CSV mã hóa ANSI với họ tên có dấu (chỉ khi UI nhận CSV) | P3 | EP | 3, 22 |
| KB_HVA_E01 | E | Ngày sinh sau ngày hiện tại, đối chứng HVHS_16 | P1 | EP | 18 |
| KB_HVA_E02 | E | Ngày sinh dạng chữ DD/MM/YYYY | P1 | EP | 18 |
| KB_HVA_E03 | E | Ngày sinh dạng chữ YYYY-MM-DD | P2 | EP | 18 |
| KB_HVA_E04 | E | Ngày sinh là ô kiểu Date | P2 | EP | 18 |
| KB_HVA_E05 | E | Ngày sinh 03/04/1990: ghi nhận cách đọc ngày và tháng | P2 | EP | 18 |
| KB_HVA_E06 | E | Ngày sinh không tồn tại 31/02/1990 | P1 | EP | 18 |
| KB_HVA_E07 | E | Ngày sinh là số serial trong ô General | P3 | EG | 18 |
| KB_HVA_E08 | E | Ngày sinh kèm giờ 23:30: ngày lưu không lệch một ngày | P3 | EG | 18 |
| KB_HVA_F01 | F | Giới tính Nam theo danh mục hệ thống | P1 | EP | 19 |
| KB_HVA_F02 | F | Thôn T_B theo danh mục hệ thống | P1 | EP | 19 |
| KB_HVA_F03 | F | Giới tính ngoài danh mục | P1 | EP | 19 |
| KB_HVA_F04 | F | Thôn ngoài danh mục | P1 | EP | 19 |
| KB_HVA_F05 | F | Thêm thôn giả vào sheet danh mục của tệp rồi nhập dòng dùng thôn giả (mẫu không có sheet danh mục → Not test) | P1 | EG | 19 |
| KB_HVA_F06 | F | Thôn khác hoa thường | P2 | EP | 19 |
| KB_HVA_F07 | F | Thôn có khoảng trắng đầu cuối | P2 | EP | 19 |
| KB_HVA_F08 | F | Thôn viết không dấu | P2 | EP | 19 |
| KB_HVA_F09 | F | Thôn gần đúng, sai một ký tự | P2 | EP | 19 |
| KB_HVA_F10 | F | Thôn ghi bằng mã thay tên | P2 | EP | 19 |
| KB_HVA_H01 | H | Một dòng nền hợp lệ: tạo đúng 1 hồ sơ, đọc lại mã hồ sơ và từng trường | P0 | EP | 26 |
| KB_HVA_H02 | H | Tệp 3 dòng hợp lệ: tạo đúng 3 hồ sơ | P1 | EP | 26 |
| KB_HVA_H03 | H | Học viên 15 tuổi để trống CCCD, đối chứng HVHS_14 | P1 | BVA | 16, 17 |
| KB_HVA_H04 | H | Học viên 13 tuổi để trống CCCD, đối chứng HVHS_15 | P1 | BVA | 16, 17 |
| KB_HVA_H05 | H | Học viên đúng 14 tuổi để trống CCCD, đối chứng HVHS_17 | P1 | BVA | 16, 17 |
| KB_HVA_H06 | H | Case ngược: học viên 13 tuổi vẫn điền CCCD | P2 | DT | 16, 17 |
| KB_HVA_H07 | H | Thiếu phiếu đồng ý thì cảnh báo, không chặn, đối chứng HVHS_19 | P1 | DT | 26 |
| KB_HVA_H08 | H | Cột «Không có điện thoại thông minh» nếu mẫu có cột này | P2 | EP | 2 |
| KB_HVA_I01 | I | Tệp 2 dòng đều lỗi: báo đủ 2 dòng, không tạo hồ sơ | P1 | EP | 9, 10 |
| KB_HVA_I02 | I | Tệp 1 dòng đúng và 1 dòng lỗi: dòng lỗi được báo, không bỏ im lặng | P1 | EP | 9 |
| KB_HVA_I03 | I | Dòng 2 hợp lệ, dòng 3 trống, dòng 4 lỗi: ghi nhận số dòng được báo | P2 | EG | 10 |
| KB_HVA_I04 | I | Sửa tệp bị báo lỗi rồi nhập lại | P2 | ST | 9 |
| KB_HVA_I05 | I | Dừng trước khi xác nhận lưu: chưa có hồ sơ mới | P1 | ST | 14 |
| KB_HVA_I06 | I | Ghi nhận trạng thái hồ sơ sau nhập | P2 | CL | 26 |
| KB_HVA_I07 | I | Ghi nhận nhật ký người nhập, thời điểm, số dòng | P3 | CL | 13 |
| KB_HVA_I08 | I | Trùng cả CCCD và SĐT với hồ sơ đã có, đối chứng HVHS_05 [PENDING D-27] | P0 | DT | 23 |
| KB_HVA_I09 | I | Trùng CCCD, khác SĐT với hồ sơ đã có, đối chứng HVHS_04 [PENDING D-27] | P1 | DT | 23 |
| KB_HVA_I10 | I | Trùng họ tên và năm sinh, khác CCCD, đối chứng HVHS_06 [PENDING D-27] | P2 | DT | 23 |
| KB_HVA_I11 | I | Chỉ trùng SĐT với hồ sơ đã có [PENDING D-27] | P2 | DT | 23 |
| KB_HVA_I12 | I | Hai dòng trong cùng tệp trùng CCCD và SĐT [PENDING D-27] | P1 | EG | 24 |
| KB_HVA_I13 | I | Nhập lại cùng một tệp đã nhập thành công [PENDING D-27] | P1 | EG | 24 |
| KB_HVA_I14 | I | BGD_A và CB_A cùng lúc nhập tệp có cùng một người [PENDING D-27] | P2 | EG | 24 |
| KB_HVA_L01 | L | Tệp đúng số dòng tối đa (⚠0 đến khi UI hoặc BA nêu số) | P1 | BVA | 5 |
| KB_HVA_L02 | L | Tệp vượt số dòng tối đa 1 dòng, không bỏ dòng im lặng (⚠0 đến khi UI hoặc BA nêu số) | P1 | BVA | 5 |
| KB_HVA_L03 | L | Đo dung lượng tệp quanh giới hạn trên UI theo cả 1024² và 10⁶; tệp lớn về dung lượng, ít dòng | P2 | BVA | 4 |
| KB_HVA_M01 | M | CB_A nhập được tệp dòng nền | P0 | AUTHZ | 28 |
| KB_HVA_M02 | M | GV_A không thấy và không mở được chức năng nhập | P0 | AUTHZ | 28 |
| KB_HVA_M03 | M | DAN_A không mở được chức năng nhập | P0 | AUTHZ | 28 |
| KB_HVA_M04 | M | Chưa đăng nhập không mở được chức năng nhập | P0 | AUTHZ | 28 |
| KB_HVA_M05 | M | Hết phiên sau khi chọn tệp rồi bấm lưu thì không tạo hồ sơ | P1 | ST | 28 |
| KB_HVA_M06 | M | Lane security: vai không quyền gọi thẳng API nhập bị từ chối | P0 | AUTHZ | 28 |
| KB_HVA_M07 | M | Lane security: họ tên chứa thẻ HTML/script được hiển thị an toàn | P1 | EG | 22 |
| KB_HVA_M08 | M | Lane security: họ tên dạng chữ bắt đầu bằng «=1+1» được lưu an toàn | P1 | EG | 11 |
| KB_HVA_M09 | M | Lane security: tệp thực thi vô hại đổi đuôi `.xlsx` bị từ chối | P1 | EG | 3 |
| KB_HVA_N01 | N | Màn nhập có nút chọn tệp, chỗ tải mẫu và hướng dẫn định dạng, dung lượng; ghi chú khớp hành vi | P1 | CL | 1, 3, 4 |
| KB_HVA_N02 | N | Chọn tệp hiển thị đúng tên tệp; hủy hộp chọn tệp không đổi dữ liệu | P2 | EP | 3 |
| KB_HVA_N03 | N | Màn nhập trên app ở màn hình dọc không vỡ bố cục | P3 | CL | 1 |

## Hồ sơ học viên · app thôn (STT 139)

| Mã kịch bản | Nhóm | Mô tả | Mức ưu tiên | Kỹ thuật áp dụng | Câu |
|---|---|---|---|---|---|
| KB_HVAT_H01 | H | App thôn: THON_A nhập một dòng nền thuộc T_A, hồ sơ được tạo ở T_A | P0 | EP | 25, 26 |
| KB_HVAT_M01 | M | App thôn: THON_A nhập dòng thuộc T_B thì không ghi vào T_B | P0 | AUTHZ | 25 |

## Tài khoản · web quản trị đơn vị (CongQuanTriDonVi)

| Mã kịch bản | Nhóm | Mô tả | Mức ưu tiên | Kỹ thuật áp dụng | Câu |
|---|---|---|---|---|---|
| KB_TK_A01 | A | W0: tải mẫu tài khoản, chép nguyên văn header, sheet, named range. Không tạo tài khoản | P0 | CL | 29, 30 |
| KB_TK_A02 | A | Đối chiếu cột bắt buộc trên mẫu với trường có dấu * trên form thêm tài khoản | P1 | CL | 30 |
| KB_TK_B01 | B | Tệp `.xls` | P2 | EP | 3 |
| KB_TK_B02 | B | Tệp `.csv` | P2 | EP | 3 |
| KB_TK_B03 | B | Tệp `.txt` | P2 | EP | 3 |
| KB_TK_B04 | B | Tệp `.xlsx` 0 KB | P1 | EP | 6, 12 |
| KB_TK_B05 | B | Tệp theo mẫu chỉ có header | P1 | EP | 6 |
| KB_TK_B06 | B | Tệp `.xlsx` bị hỏng | P1 | EG | 12 |
| KB_TK_B07 | B | Tệp `.xlsx` đặt mật khẩu | P2 | EG | 12 |
| KB_TK_B08 | B | Thiếu cột định danh đăng nhập | P1 | EP | 7 |
| KB_TK_B09 | B | Thừa một cột | P2 | EP | 7 |
| KB_TK_B10 | B | Sai tên một header | P2 | EP | 7 |
| KB_TK_B11 | B | Đảo thứ tự hai cột | P2 | EP | 7 |
| KB_TK_B12 | B | Dòng trống xen giữa hai dòng hợp lệ | P2 | EP | 8 |
| KB_TK_C01 | C | Để trống riêng ô Họ tên; chấm theo dấu * trên form | P1 | EP | 30, 31 |
| KB_TK_C02 | C | Để trống riêng ô Định danh đăng nhập; chấm theo dấu * trên form | P1 | EP | 30, 31 |
| KB_TK_C03 | C | Để trống riêng ô Đơn vị; chấm theo dấu * trên form, đối chứng QTDV_14 | P1 | EP | 30, 31 |
| KB_TK_C04 | C | Để trống riêng ô Vai trò; chấm theo dấu * trên form | P1 | EP | 30, 31 |
| KB_TK_C05 | C | Để trống riêng ô Điện thoại; chấm theo dấu * trên form | P1 | EP | 30, 31 |
| KB_TK_D01 | D | Họ tên tiếng Việt có dấu lưu đúng | P1 | EP | 30 |
| KB_TK_D02 | D | Định danh đăng nhập sai định dạng so với form tạo tay | P2 | EP | 30 |
| KB_TK_D03 | D | Điện thoại có ký tự đặc biệt | P2 | EP | 30 |
| KB_TK_D04 | D | Điện thoại ở ô kiểu số làm mất số 0 đầu | P1 | EG | 30 |
| KB_TK_F01 | F | Đơn vị ngoài danh mục hệ thống | P1 | EP | 31 |
| KB_TK_F02 | F | Vai trò ngoài danh mục hệ thống | P1 | EP | 31 |
| KB_TK_F03 | F | Đơn vị khác hoa thường | P2 | EP | 30 |
| KB_TK_F04 | F | Thêm đơn vị giả vào sheet danh mục của tệp rồi nhập | P2 | EG | 31 |
| KB_TK_G01 | G | Một ô vai trò chứa hai vai cách nhau bằng dấu `;` | P2 | EG | 33 |
| KB_TK_H01 | H | Một dòng nền hợp lệ: tạo đúng 1 tài khoản, đọc lại định danh, đơn vị, vai trò | P0 | EP | 30, 32 |
| KB_TK_H02 | H | Tệp 3 dòng hợp lệ: tạo đúng 3 tài khoản | P1 | EP | 30 |
| KB_TK_H03 | H | Vai cán bộ thôn nhưng đơn vị không phải thôn | P1 | DT | 31 |
| KB_TK_H04 | H | Một người có hai phân công ở hai đơn vị trong cùng tệp | P2 | DT | 33 |
| KB_TK_I01 | I | Tệp 1 dòng đúng và 1 dòng lỗi; tổng khớp số dòng | P1 | EP | 9, 10 |
| KB_TK_I02 | I | Thông báo lỗi nêu dòng, cột, lý do | P1 | CL | 10 |
| KB_TK_I03 | I | Trùng định danh với tài khoản đã có, đối chứng UBTI_08 | P1 | DT | 31 |
| KB_TK_I04 | I | Hai dòng trong cùng tệp trùng định danh | P1 | EG | 31 |
| KB_TK_I05 | I | Nhập lại cùng một tệp đã nhập thành công | P1 | EG | 31 |
| KB_TK_I06 | I | Bấm xác nhận nhập hai lần liên tiếp không nhân đôi tài khoản | P2 | EG | 31 |
| KB_TK_I07 | I | Tài khoản xã vừa nhập dùng được, không chờ tỉnh duyệt, đối chứng UBTI_01 | P1 | ST | 32 |
| KB_TK_I08 | I | Ghi nhận trạng thái «Chờ kích hoạt» sau nhập | P2 | CL | 32 |
| KB_TK_I09 | I | Nhật ký quản trị ghi nhận tài khoản được tạo qua nhập tệp | P2 | CL | 13 |
| KB_TK_L01 | L | Đo dung lượng tệp quanh giới hạn trên UI | P2 | BVA | 4 |
| KB_TK_L02 | L | Vượt số dòng tối đa 1 dòng, không bỏ dòng im lặng (⚠0 đến khi có số) | P2 | BVA | 5 |
| KB_TK_M01 | M | XA_A nhập dòng thuộc xã khác bị từ chối, đối chứng UBTI_06 | P0 | AUTHZ | 31 |
| KB_TK_M02 | M | XA_A nhập dòng vai cán bộ Sở bị từ chối, đối chứng UBTI_07 | P0 | AUTHZ | 31 |
| KB_TK_M03 | M | XA_A nhập dòng vai Quản trị hệ thống bị từ chối, đối chứng UBTI_07 | P0 | AUTHZ | 31 |
| KB_TK_M04 | M | GV_A không thấy và không mở được chức năng nhập tài khoản | P0 | AUTHZ | 31 |
| KB_TK_M05 | M | Lane security: vai không quyền gọi thẳng API nhập tài khoản bị từ chối | P0 | AUTHZ | 31 |
| KB_TK_M06 | M | Lane security: họ tên chứa thẻ HTML/script được hiển thị an toàn | P1 | EG | 30 |
| KB_TK_N01 | N | Màn nhập có nút chọn tệp, chỗ tải mẫu và hướng dẫn định dạng, dung lượng | P1 | CL | 29, 3, 4 |

## Nhóm không áp dụng

| Nhóm | Lý do |
|---|---|
| G cho học viên | Mẫu học viên không có cột đa giá trị theo STT 14. W0 thấy cột đa giá trị thì bổ sung |
| E cho tài khoản | Các trường dự kiến không có cột ngày. W0 thấy cột ngày thì bổ sung |
| Dữ liệu lớn, lỗi mạng giữa chừng | Ngoài phạm vi theo câu 27; giữ UITHV_42 |

## Case cũ sẽ sửa ở Phần 3

Giữ nguyên danh sách ở cuối `phan-1-tra-loi-20261228.md`: HVHS_09, HVHS_10, HVHS_11, HVHST_02, UITHV_32–44.

## Cách ghi vào bộ test case

- Case mới ghi vào `testcases/import-excel/tc-data/w10.mjs`, mỗi luồng một sheet.
- Case cũ sửa tại file nguồn.

Phần 2 dừng tại đây. Phần 3 đã sinh 292 case vào `tc-data/w10.mjs` ngày 30/12/2026; QA chọn sửa tất cả Jordan #1..#41; đã xuất Excel 30/12/2026.
