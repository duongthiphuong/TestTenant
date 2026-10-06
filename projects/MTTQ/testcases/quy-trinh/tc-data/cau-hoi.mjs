// Câu hỏi mở của bộ case Cấu hình quy trình (Q-MTTQ-120…141). Nguồn duy nhất cho
// questions_WFCFG_20261005.md và các mục tương ứng trong pending/README.md.
// Case bị ảnh hưởng tính từ bộ case cuối (tc-data/index.mjs), không ghi tay.
import ds from './index.mjs';

export const CAU_HOI = [
  ['Q-MTTQ-120', 'Danh sách control hiện tại của màn Cấu hình quy trình', 'Bộ cột lưới, bộ cờ (không có «Giao đơn vị phối hợp») và popup nút chuyển bước đã chốt 06/10 → D-15. Còn mở: có nút thêm/xoá BƯỚC không? Ô «Màu» của nút chuyển bước là loại control gì? Dòng QT_HUY là quy trình hợp lệ hay dữ liệu thừa? UC-04 (thêm/xoá/sắp xếp bước, ≈18 case) chưa phủ vì chưa biết', 'QA cho phép dò chỉ đọc bằng admin, hoặc Dev'],
  ['Q-MTTQ-121', 'Được sửa bản nháp quy trình trên UAT không', 'Bản nháp `v1.1` trên UAT có thể là việc dở của người khác. Lưu nháp lần đầu trên quy trình chưa có nháp sinh nháp mới không xoá được (không vai trò nào có quyền 57). Cần người quyết: được sửa rồi hoàn nguyên không, được tạo nháp mới không', 'QA Lead / Admin dự án'],
  ['Q-MTTQ-122', 'Được xuất bản quy trình trên UAT không', 'Xuất bản đổi luồng của mọi hồ sơ mới trên UAT dùng chung có dữ liệu công dân thật. Ai chịu trách nhiệm hoàn nguyên, khung giờ nào được chạy, hay có hệ riêng để thử', 'QA Lead / PO'],
  ['Q-MTTQ-123', 'Phiên bản quy trình áp cho hồ sơ thế nào', 'Khách yêu cầu mỗi phiên bản có thời điểm hiệu lực, lịch sử thay đổi và xác định được hồ sơ áp dụng phiên bản nào (KH-05). Hồ sơ đang chạy bám bản cũ hay sang bản mới? Hiệu lực đặt thế nào? Xem lịch sử ở đâu? Màn Edit đang sửa bản nào? Sau xuất bản nháp còn không?', 'BA / Dev'],
  ['Q-MTTQ-124', 'Ô nào trên màn cấu hình là bắt buộc', 'Tên bước, Loại xử lý chính, Nhãn nút, Bước đích, Số ngày SLA, Cảnh báo trước, đích chuyển quy trình — ô nào bắt buộc, câu thông báo lỗi là gì', 'BA'],
  ['Q-MTTQ-125', 'Tên bước và nhãn nút: xử lý khoảng trắng', 'Có cắt khoảng trắng đầu/cuối không? Chuỗi toàn khoảng trắng, NBSP, zero-width có coi là rỗng không? (áp cho cả nhãn nút)', 'Dev'],
  ['Q-MTTQ-126', 'Độ dài tối đa của tên bước và nhãn nút', 'Tài liệu không ghi max; tính theo ký tự hay byte. Thiếu số nên các nhánh BVA để ⚠0', 'BA / Dev'],
  ['Q-MTTQ-127', 'Thứ tự chuẩn của danh sách «Loại xử lý chính»', 'Năm giá trị MTTQ · HĐND · UBND · Sở/ngành · Xử lý chính của bước trước — thứ tự hiển thị đúng là gì', 'BA'],
  ['Q-MTTQ-128', 'Bước đầu chọn «Xử lý chính của bước trước»', 'B1 không có bước trước. Hệ thống chặn hay cho lưu, và hồ sơ vào bước đó do ai giữ', 'BA'],
  ['Q-MTTQ-129', 'Trạng thái đang được bước dùng bị ngưng/xoá ở Danh mục Trạng thái', 'Danh mục chặn hay cho ngưng/xoá; nếu cho thì màn cấu hình bước hiện gì', 'BA'],
  ['Q-MTTQ-130', 'Danh sách nút chuyển bước: giới hạn và hành vi', 'Tối đa bao nhiêu nút mỗi bước? Xoá dòng nút có hỏi xác nhận? Mặc định ô «Yêu cầu nhập lý do» của dòng mới? Dòng cũ đang lỗi có chặn thêm dòng mới?', 'Dev'],
  ['Q-MTTQ-131', 'Nút và đích trùng lặp', 'Cho hai nút trùng nhãn/đích không? Danh sách «Bước đích» có gồm chính bước đang sửa? Đích chuyển quy trình có được trỏ về chính quy trình đang sửa?', 'BA'],
  ['Q-MTTQ-132', 'Ràng buộc «mỗi quy trình chỉ một bước Kết quả/hoàn thành»', 'Màn ghi chú thích này. Chặn lúc bật cờ, lúc Lưu nháp hay lúc Xuất bản; câu thông báo là gì', 'Dev'],
  ['Q-MTTQ-133', 'Bỏ tích «Áp dụng SLA»', 'Hai ô Số ngày SLA và Cảnh báo trước bị khoá hay ẩn; giá trị cũ giữ hay xoá khi bỏ tích rồi tích lại / sau khi lưu', 'Dev'],
  ['Q-MTTQ-134', 'Số ngày SLA và Cảnh báo trước: miền giá trị', 'Min/max, có cho 0, có cho số thập phân (làm tròn/cắt/chặn), định dạng hiển thị, xử lý «1e5», «+5», «007». Thiếu số nên nhánh BVA để ⚠0', 'BA'],
  ['Q-MTTQ-135', 'Cảnh báo trước so với Số ngày SLA', 'Cảnh báo trước được bằng hoặc lớn hơn số ngày SLA không', 'BA'],
  ['Q-MTTQ-136', 'Rời màn cấu hình khi chưa Lưu nháp', 'Có hỏi xác nhận mất dữ liệu không', 'BA'],
  ['Q-MTTQ-137', 'Hai quản trị cùng sửa bản nháp', 'Người lưu sau ghi đè cả bản hay báo xung đột', 'Dev'],
  ['Q-MTTQ-138', 'SLA tính ngày lịch hay ngày làm việc', 'D-06 chốt mốc là lúc đơn vị nhận; chưa biết đếm ngày lịch hay ngày làm việc, có trừ ngày nghỉ lễ không', 'BA'],
  ['Q-MTTQ-139', 'Cờ «Công khai hồ sơ» tắt có ẩn nút công khai của đơn vị đang giữ không', 'Luật đã chốt (luong-tiep-nhan-ho-so §7): đơn vị đang giữ luôn có nút bật/tắt công khai. Cấu hình bước có cờ «Công khai hồ sơ». Khi hai bên mâu thuẫn thì bên nào thắng', 'BA'],
  ['Q-MTTQ-140', 'Nhật ký thay đổi SLA', 'Khách trả lời STT 2: mọi thay đổi SLA phải ghi nhật ký gồm người thay đổi, nội dung trước/sau, thời gian áp dụng, lý do. Nhật ký nằm ở đâu, ghi lúc Lưu nháp hay Xuất bản, có ô nhập lý do không', 'BA / Dev'],
  ['Q-MTTQ-141', 'Ai là «quản trị nghiệp vụ cấp tỉnh được giao thẩm quyền» cấu hình SLA', 'Khách trả lời STT 2 cho nhóm này cấu hình SLA; ma trận quyền hiện chỉ cho ADMIN_SUPER quyền 39/40. Đó là vai trò nào, giao thẩm quyền bằng cách nào', 'PO / BA'],
];

export function caseCuaCauHoi(q) {
  const re = new RegExp(`\\b${q}\\b`);
  return ds.filter((x) => ['prerequisites', 'testData', 'steps', 'expectedResult'].some((k) => re.test(x[k]))).map((x) => x.id);
}
