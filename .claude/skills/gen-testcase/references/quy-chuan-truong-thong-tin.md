# Quy chuẩn trường thông tin — dùng chung

Nguồn BA: `../Bộ quy chuẩn riêng cho các trường thông tin QC.docx` (cùng thư mục skill `gen-testcase`).

Dùng cho mọi dự án khi viết hoặc chấm test case. Đây là mặc định. Màn hình ghi khác trong đặc tả thì làm theo màn hình, không bắt file chung phải sửa theo từng dự án.

Khi spec không ghi độ dài hoặc định dạng, nhưng trường khớp một mã ở dưới, lấy số và quy tắc của mã đó. Không coi là thiếu ngưỡng, không hỏi lại. Trường không khớp mã nào và spec cũng không ghi số thì không tự bịa.

Mã viết thống nhất hai chữ số: `QC-NGAN-01`, `QC-DAI-01`, `QC-CHUNG-01`. File gốc có chỗ ghi `QC-NGAN-1` hoặc `QC-NGAN- 2` thì vẫn là cùng mã đó.

Chỗ ghi **Tạm** là cách đọc tạm, vì file gốc đang nói hai ý. Không hỏi lại BA. BA sửa file gốc thì sửa dòng Tạm cho khớp.

## Quy tắc chung

Áp cho mọi trường, trừ khi dòng của mã đó nói khác.

- Khoảng trắng đầu và cuối: mật khẩu giữ nguyên. Trường khác tự cắt. Nhiều khoảng trắng ở giữa thì gộp còn một.
- Trường bắt buộc: có dấu `*` đỏ cạnh nhãn. Để trống, hoặc chỉ gõ khoảng trắng, thì chưa tính là đã nhập.
- Trường dài: hiện bộ đếm `đã gõ / tối đa`.
- Báo lỗi: hiện dưới ô, chữ đỏ. Nói lỗi gì. Với email, số điện thoại, mã số thuế, căn cước thì kèm ví dụ đúng. **Tạm:** file gốc có mẫu “không đúng định dạng” nhưng không kèm ví dụ — bốn trường vừa nêu vẫn phải có ví dụ.
- Chống mã độc: hệ thống xử lý khi lưu và khi hiện ra màn hình. Không vì việc này mà cấm ký tự mà mã trường đã cho phép. Họ tên vẫn nhập được dấu `'`.
- Placeholder chỉ gợi ý cách nhập, không thay cho nhãn.
- Mỗi màn hình vẫn tự ghi: giá trị sẵn, ô có bắt buộc không, ô chỉ xem, ô ẩn hay hiện theo điều kiện nào.

## Trường ngắn — ô một dòng

| Mã | Trường | Quy chuẩn đang dùng |
|---|---|---|
| QC-NGAN-01 | Họ và tên | Tối đa 100. Chữ cái, khoảng trắng, dấu `'`, dấu `-`. Không chứa số, không chứa ký tự ngoài bộ này. **Tạm:** dấu `'` vẫn hợp lệ. |
| QC-NGAN-02 | Mã, số hiệu (hồ sơ, đơn vị) | Tối đa 30. Chữ, số, `-`, `_`, `/`. Không dấu, không khoảng trắng. Không trùng trong hệ thống. Nên để hệ thống tự sinh. Đã lưu thì không sửa. |
| QC-NGAN-03 | Tên cơ quan, đơn vị, tổ chức | Tối đa 255. Chữ, số, dấu câu thông dụng. Không trùng tên trong cùng cấp quản lý. |
| QC-NGAN-04 | Tiêu đề, tên công việc, thủ tục, nhiệm vụ | Tối đa 255. Chữ, số, dấu câu thông dụng. Không được chỉ toàn ký tự đặc biệt. |
| QC-NGAN-05 | Số điện thoại di động | Chỉ số, bắt đầu bằng 0. Kiểm tra đầu số nhà mạng. Lỗi: "Số điện thoại không hợp lệ". **Tạm:** mặc định đúng 10 số. Số máy bàn chỉ kiểm khi màn hình ghi riêng. |
| QC-NGAN-06 | Email | Tối đa 100. Không có khoảng trắng. Thường lưu chữ thường. **Tạm:** hợp lệ gồm địa chỉ như `ten@donvi.gov.vn`, không chỉ mẫu `abc@domain.xx`. |
| QC-NGAN-07 | CCCD | Đúng 12 chữ số. Không cho nhập chữ. |
| QC-NGAN-08 | Mã số thuế | 10 số, hoặc 13 số dạng `0123456789-001`. |
| QC-NGAN-09 | Số văn bản | Tối đa 50. Chữ, số, `/`, `-`. Dạng số/ký hiệu, ví dụ `123/QĐ-UBND`. |
| QC-NGAN-10 | Tên đăng nhập | 5 đến 50. Chữ không dấu, số, `.`, `_`. Không trùng. Không khoảng trắng. |
| QC-NGAN-11 | Mật khẩu | 8 đến 30, giữ nguyên khoảng trắng đầu cuối. Có chữ hoa, chữ thường, số và ký tự đặc biệt. Che bằng `•`, có nút hiện hoặc ẩn. Không ghi ra log. |
| QC-NGAN-12 | Biển số xe | Tối đa 15. Chữ hoa, số, `-`, `.`. |
| QC-NGAN-13 | Website, URL | Tối đa 255. Bắt đầu bằng `http://` hoặc `https://`. |
| QC-NGAN-14 | Địa chỉ ngắn (số nhà, đường) | Tối đa 255. Chữ, số, dấu phẩy, dấu chấm, gạch ngang, gạch chéo. |

## Trường dài

| Mã | Trường | Ô nhập | Quy chuẩn đang dùng |
|---|---|---|---|
| QC-DAI-01 | Trích yếu nội dung | Nhiều dòng | Tối đa 500. Theo quy định trình bày văn bản hành chính. |
| QC-DAI-02 | Mô tả, nội dung chi tiết | Nhiều dòng | Tối đa 2.000. Hiện bộ đếm. Ô tự cao thêm khi gõ. |
| QC-DAI-03 | Ghi chú | Nhiều dòng | Tối đa 1.000. Chữ, số, ký tự đặc biệt. |
| QC-DAI-04 | Lý do từ chối, trả lại, bổ sung | Nhiều dòng | Tối đa 1.000. Chữ, số, ký tự đặc biệt. |
| QC-DAI-05 | Ý kiến xử lý, ý kiến chỉ đạo | Nhiều dòng | Tối đa 2.000. Chữ, số, ký tự đặc biệt. |
| QC-DAI-06 | Địa chỉ chi tiết | Nhiều dòng | Tối đa 500. Chữ, số, ký tự đặc biệt. |
| QC-DAI-07 | Nội dung bài viết, tin, công văn | Soạn thảo có định dạng | Lọc HTML và script. Có giới hạn ảnh chèn và dung lượng khi lưu. **Tạm:** mặc định tối đa 50.000 ký tự. Màn hình ghi mức khác, hoặc ghi không giới hạn, thì theo màn hình. |

## Trường chung

| Mã | Trường | Quy chuẩn đang dùng |
|---|---|---|
| QC-CHUNG-01 | Ngày | Ô lịch, dạng `dd/MM/yyyy`. Gõ tay hoặc chọn lịch đều được. **Tạm:** “ngày kết thúc bằng hoặc sau ngày bắt đầu” chỉ áp khi màn hình có hai ô ngày. |
| QC-CHUNG-02 | Ngày giờ | Dạng `dd/MM/yyyy HH:mm`, múi giờ GMT+7. Giờ do hệ thống tự ghi thì chỉ xem, không sửa. |
| QC-CHUNG-03 | Số nguyên, số lượng | Chỉ nhập số. Tối đa 15 ký tự. |
| QC-CHUNG-04 | Số thập phân, tỷ lệ % | Số chữ số thập phân và dấu thập phân theo cấu hình hệ thống. Tỷ lệ từ 0 đến 100. |
| QC-CHUNG-05 | Số tiền (VNĐ) | Ngăn hàng nghìn bằng dấu `.`. Không có phần thập phân. Không âm. Văn bản tài chính có thể hiện thêm dòng bằng chữ. **Tạm:** file gốc ghi tối đa 15 ký tự nhưng chưa nói 15 đã tính dấu chấm hay chưa. Không tự chấm đúng hoặc sai ở biên này. Màn hình ghi rõ thì mới chấm. |
| QC-CHUNG-06 | Danh sách chọn một | Lấy từ danh mục dùng chung. Sẵn có dòng `-- Chọn --`. Trên 10 mục thì có ô tìm trong danh sách. |
| QC-CHUNG-07 | Chọn nhiều | Được chọn không giới hạn, trừ khi màn hình ghi số lượng tối đa. |
| QC-CHUNG-08 | Chọn một bằng nút tròn | Dùng khi có 2 đến 4 lựa chọn. Có giá trị sẵn, hoặc để trống và báo lỗi nếu bắt buộc mà chưa chọn. |
| QC-CHUNG-09 | Ô tick một mục | Dùng cho xác nhận, đồng ý. Mặc định là chưa tick. |
| QC-CHUNG-10 | Trạng thái | Danh mục cố định, ví dụ Hoạt động / Ngừng hoạt động. Màu từng trạng thái ghi ở danh mục hoặc ở màn hình. **Tạm:** nhãn chỉ để xem và nút bật/tắt là hai thứ. Màn hình ghi đang dùng cái nào. |
| QC-CHUNG-11 | Tệp đính kèm | Đuôi cho phép: pdf, doc, docx, xls, xlsx, jpg, png. Mỗi tệp thường tối đa 50MB. Tên tệp không có ký tự đặc biệt. Quét virus khi hồ sơ ATTT của dự án yêu cầu. Số tệp tối đa do màn hình ghi. |
| QC-CHUNG-12 | Ảnh đại diện | jpg hoặc png, tối đa 5MB, có xem trước. Kích thước ảnh do màn hình ghi. |
| QC-CHUNG-13 | Ô tìm kiếm | Không phân biệt hoa thường. Chỉ tìm khi bấm Enter hoặc nút Tìm. **Tạm:** mặc định có bỏ dấu — gõ `Nguyen` ra `Nguyễn`. Màn hình ghi không bỏ dấu thì theo màn hình. |
| QC-CHUNG-14 | Chữ ký số | Loại chữ ký (USB Token, SmartCA hoặc loại khác), định dạng tệp ký, và câu báo khi chứng thư hết hạn: theo màn hình và hồ sơ ATTT của dự án. |

## Câu báo lỗi dùng chung

Tên trường trong câu là đúng nhãn trên màn hình.

| Tình huống | Câu báo |
|---|---|
| Để trống ô bắt buộc | `<Tên trường>` không được để trống |
| Dài hơn mức tối đa | `<Tên trường>` không được vượt quá `<n>` ký tự |
| Ngắn hơn mức tối thiểu | `<Tên trường>` phải có ít nhất `<n>` ký tự |
| Sai định dạng | `<Tên trường>` không đúng định dạng. **Tạm:** email, số điện thoại, mã số thuế, căn cước thì thêm ví dụ đúng |
| Trùng dữ liệu | `<Tên trường>` đã tồn tại trong hệ thống |
| Ngày kết thúc đứng trước ngày bắt đầu | Ngày kết thúc phải lớn hơn hoặc bằng ngày bắt đầu |
| Tệp sai đuôi hoặc quá dung lượng | Tệp phải thuộc định dạng `<...>` và dung lượng không quá `<n>`MB |
| Số điện thoại di động sai | Số điện thoại không hợp lệ |
