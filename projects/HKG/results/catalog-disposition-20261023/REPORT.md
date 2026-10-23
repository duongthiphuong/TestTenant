# HKG — Xử lý catalog và tồn đọng ngày 23/10/2026

Đối soát hồ sơ; không chạy hệ thống, không thay đổi trạng thái bug, không tạo verdict thực thi. Target tham chiếu https://hopkhonggiay.ddns.net, tenant imeeting theo D-77; không có bundle/tài khoản/thời điểm chạy mới.

## Bốn dòng ngoài catalog

| ID cũ | ID chuẩn | Cách xử lý | Bug |
|---|---|---|---|
| HKG_DSP_ADV_STATUS | HKG_DSP_58, HKG_DSP_60 | Gộp case trùng | #8368 |
| HKG_DSP_ADV_CLEAR | HKG_DSP_70 | Gộp case trùng | #8369 |
| HKG_TSP_EARLY_TITLE | HKG_TSP_164 | Chuẩn hóa ID | #8367 |
| HKG_UQ_41_DELEGATE_HTTP500 | HKG_UQ_87 | Chuẩn hóa ID | #8384 |

Hai dòng trùng được gộp nguồn vào cột L; giữ verdict của case đích. Hai dòng đổi ID giữ nguyên nội dung B–J, dùng Not test cho phép đo theo ID chuẩn, dẫn hồ sơ bug cũ tại L; không coi đổi ID là lượt FAIL mới. ID cũ không dùng lại. ID-MAPPING.json giữ nguyên 12 cột gốc.

## Bốn case lịch sử

TLC_45/47/48/49 đều kiểm Người duyệt tài liệu chung, vẫn thuộc D-78. Nguồn PASS 12/10/2026 có evidence=[]; không được nâng thành PASS. Giữ Historical và lập đầu việc đo lại riêng. Không dùng ảnh lỗi của lượt BLOCKED trước để chứng minh lượt PASS sau.

## 302 đầu việc đã phân luồng

| Nhóm | Số case |
|---|---:|
| Không có dấu vết thực thi | 69 |
| Đối chiếu chốt QA và đo lại | 7 |
| Rà quan sát theo kỳ vọng hiện hành | 100 |
| Có handler, thiếu kết quả | 67 |
| Đối chiếu câu hỏi đã đóng | 38 |
| Bổ sung bằng chứng hoặc bước chưa đo | 17 |
| Đo lại bốn case người duyệt chung | 4 |

Từng ID, nguyên nhân, hành động, người xử lý và điều kiện đóng: [DISPOSITION.csv](DISPOSITION.csv), [DISPOSITION.json](DISPOSITION.json). Phân luồng theo nội dung hồ sơ, chưa phải kết luận mới về nghiệp vụ. Câu hỏi còn mở dẫn về pending hiện có; mã xuất hiện trong decisions chỉ là dấu vết để đối chiếu, không tự suy toàn bộ kỳ vọng đã được chốt.

## Thu hoạch tri thức

1. Nghiệp vụ mới: không có; áp dụng D-68/D-76/D-77/D-78 đã chốt.
2. Kết luận không phải bug mới: không có.
3. Câu hỏi mới: không có; các đầu việc dẫn lại câu hỏi hiện có khi tìm thấy.
4. Bài học: ID phát sinh phải có ánh xạ catalog; tách quản lý danh mục khỏi verdict, quyết định QA khỏi phép đo.
5. Thay đổi trạng thái lỗi: không có; giữ bốn bug và link ADO gốc.
6. Hiện trạng: dọn hai dòng trùng, chuẩn hóa hai ID, lập hàng chờ 302 case; môi trường và fixture không đổi.

## Giới hạn tra cứu mã câu hỏi

139/302 đầu việc có ít nhất một mã Q chưa định vị được bằng đối chiếu mã trực tiếp trong pending/decisions. Không kết luận các mã đó còn mở hoặc đã đóng; từng mã lưu tại unlocatedReferences trong DISPOSITION.json để đọc bảng đóng theo dải và nguồn gốc trước khi hỏi lại QA.

## Đối chiếu điều kiện đóng

Đối chiếu hồ sơ ngày 23/10/2026, không chạy hệ thống, không đổi cột K, không tạo verdict mới.

| Kết quả | Số |
|---|---:|
| Đóng, giữ RECORDED | 2 |
| Còn mở | 300 |

- chua-do: 136
- qa-quan-sat: 1
- nhanh-cham: 132
- thieu-bang-chung: 27
- lech-quyet-dinh: 1
- giu-quan-sat: 1
- do-lai: 4

Đã đóng: HKG_PH_98, HKG_DHP_85. Các case này có kỳ vọng ghi nhận hoặc quyết định QA đã khớp, không còn nhánh chấm được chưa đo.

300 case còn lại không đủ điều kiện đóng trong DISPOSITION.json: 136 chưa có phép đo hợp lệ, 4 case lịch sử cần đo lại, các case RECORDED còn nhánh chấm được hoặc thiếu artifact. Không nâng các ghi nhận đó thành PASS/FAIL.
