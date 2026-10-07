# Câu hỏi mở — Cấu hình quy trình xử lý (/admin/WorkflowConfig)

> Sinh từ `tc-data/cau-hoi.mjs` ngày 2026-10-05, đi kèm sheet «Quy trình» (QT01–QT170) và `blueprint_WFCFG_20261005.md`.
> Sổ gốc là `projects/MTTQ/pending/README.md`. Câu nào chốt thì ghi `decisions.md`, lấp ⚠ ở README §3, xoá khỏi pending (K-03).
> Hai câu chặn nhiều nhất phải trả lời trước lượt chạy đầu: **Q-MTTQ-121** (sửa bản nháp) và **Q-MTTQ-122** (xuất bản).
> Q-MTTQ-45 (đang mở từ trước) cũng chặn QT162, QT163.

| Mã | Câu hỏi | Case bị ảnh hưởng | Số case | Hỏi ai |
|---|---|---|---|---|
| Q-MTTQ-120 | Danh sách control hiện tại của màn Cấu hình quy trình (cột lưới, bộ cờ đã chốt → D-15) | QT01, QT12 | 2 | QA cho phép dò chỉ đọc bằng admin, hoặc Dev |
| ~~Q-MTTQ-121~~ | Đã chốt 05/10 → `decisions.md` D-11: được sửa bản nháp, khôi phục sau từng case | QT14, QT16, QT17, QT18, QT19, QT20 … (xem cột Điều kiện tiên quyết) | 90 | QA Lead / Admin dự án |
| Q-MTTQ-122 | Được xuất bản quy trình trên UAT không | QT140, QT142, QT143, QT144, QT145, QT149 … (xem cột Điều kiện tiên quyết) | 14 | QA Lead / PO |
| Q-MTTQ-123 | (một phần đã chốt 06/10 → D-12) Phiên bản quy trình áp cho hồ sơ thế nào | QT13, QT140, QT141, QT144, QT146, QT157, QT158 | 7 | BA / Dev |
| ~~Q-MTTQ-124~~ | Đã chốt 06/10 → D-12: Ô nào trên màn cấu hình là bắt buộc | QT16, QT42, QT74, QT81, QT101, QT116, QT127 | 7 | BA |
| ~~Q-MTTQ-125~~ | Đã chốt 06/10 → D-12: Tên bước và nhãn nút: xử lý khoảng trắng | QT17, QT18, QT25, QT75 | 4 | Dev |
| Q-MTTQ-126 | Độ dài tối đa của tên bước và nhãn nút | QT27 | 1 | BA / Dev |
| ~~Q-MTTQ-127~~ | Đã chốt 06/10 → D-12: Thứ tự chuẩn của danh sách «Loại xử lý chính» | QT35 | 1 | BA |
| ~~Q-MTTQ-128~~ | Đã chốt 06/10 → D-12: Bước đầu chọn «Xử lý chính của bước trước» | QT43 | 1 | BA |
| Q-MTTQ-129 | Trạng thái đang được bước dùng bị ngưng/xoá ở Danh mục Trạng thái | QT49 | 1 | BA |
| ~~Q-MTTQ-130~~ | Đã chốt 06/10 → D-12: Danh sách nút chuyển bước: giới hạn và hành vi | QT62, QT70, QT84 | 3 | Dev |
| Q-MTTQ-131 | (một phần đã chốt 06/10 → D-12) Nút và đích trùng lặp | QT71, QT80, QT102 | 3 | BA |
| ~~Q-MTTQ-132~~ | Đã chốt 06/10 → D-12: Ràng buộc «mỗi quy trình chỉ một bước Kết quả/hoàn thành» | QT98, QT145 | 2 | Dev |
| ~~Q-MTTQ-133~~ | Đã chốt 06/10 → D-12: Bỏ tích «Áp dụng SLA» | QT106, QT107, QT130 | 3 | Dev |
| ~~Q-MTTQ-134~~ | Đã chốt 06/10 → D-12: Số ngày SLA và Cảnh báo trước: miền giá trị | QT110, QT114, QT117, QT119, QT123, QT126 | 6 | BA |
| ~~Q-MTTQ-135~~ | Đã chốt 06/10 → D-12: Cảnh báo trước so với Số ngày SLA | QT128, QT129 | 2 | BA |
| ~~Q-MTTQ-136~~ | Đã chốt 06/10 → D-12: Rời màn cấu hình khi chưa Lưu nháp | QT137 | 1 | BA |
| ~~Q-MTTQ-137~~ | Đã chốt 06/10 → D-12: Hai quản trị cùng sửa bản nháp | QT138 | 1 | Dev |
| Q-MTTQ-138 | SLA tính ngày lịch hay ngày làm việc | QT155 | 1 | BA |
| Q-MTTQ-139 | Cờ «Công khai hồ sơ» tắt có ẩn nút công khai của đơn vị đang giữ không | QT154 | 1 | BA |
| ~~Q-MTTQ-140~~ | Đã chốt 06/10 → D-12: Nhật ký thay đổi SLA | QT131 | 1 | BA / Dev |
| Q-MTTQ-141 | Ai là «quản trị nghiệp vụ cấp tỉnh được giao thẩm quyền» cấu hình SLA | QT164 | 1 | PO / BA |

---

### Q-MTTQ-120 · Danh sách control hiện tại của màn Cấu hình quy trình
- **Vấn đề:** Bộ cột lưới, bộ cờ (không có «Giao đơn vị phối hợp») và popup nút chuyển bước đã chốt 06/10 → D-15. Còn mở: có nút thêm/xoá BƯỚC không? Ô «Màu» của nút chuyển bước là loại control gì? Dòng `QT_HUY` là quy trình hợp lệ hay dữ liệu thừa? UC-04 (thêm/xoá/sắp xếp bước, ≈18 case) chưa phủ vì chưa biết
- **Case bị ảnh hưởng (2):** QT01 (phần QT_HUY), QT12
- **Cần ai trả lời:** QA cho phép dò chỉ đọc bằng admin, hoặc Dev

### Q-MTTQ-121 · Được sửa bản nháp quy trình trên UAT không
- **Vấn đề:** Bản nháp `v1.1` trên UAT có thể là việc dở của người khác. Lưu nháp lần đầu trên quy trình chưa có nháp sinh nháp mới không xoá được (không vai trò nào có quyền 57). Cần người quyết: được sửa rồi hoàn nguyên không, được tạo nháp mới không
- **Case bị ảnh hưởng (90):** QT14, QT16, QT17, QT18, QT19, QT20, QT21, QT22, QT23, QT24, QT25, QT26, QT27, QT28, QT29, QT30, QT31, QT32, QT37, QT38, QT39, QT40, QT42, QT43, QT44, QT47, QT49, QT50, QT52, QT54, QT58, QT59, QT66, QT67, QT68, QT71, QT73, QT74, QT75, QT76, QT77, QT78, QT79, QT81, QT82, QT83, QT88, QT89, QT91, QT95, QT96, QT97, QT98, QT99, QT101, QT102, QT104, QT108, QT110, QT111, QT112, QT113, QT114, QT115, QT116, QT117, QT118, QT119, QT120, QT121, QT123, QT124, QT125, QT126, QT127, QT128, QT129, QT130, QT131, QT132, QT133, QT134, QT135, QT136, QT138, QT139, QT148, QT167, QT168, QT169
- **Cần ai trả lời:** QA Lead / Admin dự án

### Q-MTTQ-122 · Được xuất bản quy trình trên UAT không
- **Vấn đề:** Xuất bản đổi luồng của mọi hồ sơ mới trên UAT dùng chung có dữ liệu công dân thật. Ai chịu trách nhiệm hoàn nguyên, khung giờ nào được chạy, hay có hệ riêng để thử
- **Case bị ảnh hưởng (14):** QT140, QT142, QT143, QT144, QT145, QT149, QT150, QT151, QT152, QT153, QT154, QT155, QT156, QT157
- **Cần ai trả lời:** QA Lead / PO

### Q-MTTQ-123 · Phiên bản quy trình áp cho hồ sơ thế nào
- **Vấn đề:** Khách yêu cầu mỗi phiên bản có thời điểm hiệu lực, lịch sử thay đổi và xác định được hồ sơ áp dụng phiên bản nào (KH-05). Hồ sơ đang chạy bám bản cũ hay sang bản mới? Hiệu lực đặt thế nào? Xem lịch sử ở đâu? Màn Edit đang sửa bản nào? Sau xuất bản nháp còn không?
- **Case bị ảnh hưởng (7):** QT13, QT140, QT141, QT144, QT146, QT157, QT158
- **Cần ai trả lời:** BA / Dev

### Q-MTTQ-124 · Ô nào trên màn cấu hình là bắt buộc
- **Vấn đề:** Tên bước, Loại xử lý chính, Nhãn nút, Bước đích, Số ngày SLA, Cảnh báo trước, đích chuyển quy trình — ô nào bắt buộc, câu thông báo lỗi là gì
- **Case bị ảnh hưởng (7):** QT16, QT42, QT74, QT81, QT101, QT116, QT127
- **Cần ai trả lời:** BA

### Q-MTTQ-125 · Tên bước và nhãn nút: xử lý khoảng trắng
- **Vấn đề:** Có cắt khoảng trắng đầu/cuối không? Chuỗi toàn khoảng trắng, NBSP, zero-width có coi là rỗng không? (áp cho cả nhãn nút)
- **Case bị ảnh hưởng (4):** QT17, QT18, QT25, QT75
- **Cần ai trả lời:** Dev

### Q-MTTQ-126 · Độ dài tối đa của tên bước và nhãn nút
- **Vấn đề:** Tài liệu không ghi max; tính theo ký tự hay byte. Thiếu số nên các nhánh BVA để ⚠0
- **Case bị ảnh hưởng (1):** QT27
- **Cần ai trả lời:** BA / Dev

### Q-MTTQ-127 · Thứ tự chuẩn của danh sách «Loại xử lý chính»
- **Vấn đề:** Năm giá trị MTTQ · HĐND · UBND · Sở/ngành · Xử lý chính của bước trước — thứ tự hiển thị đúng là gì
- **Case bị ảnh hưởng (1):** QT35
- **Cần ai trả lời:** BA

### Q-MTTQ-128 · Bước đầu chọn «Xử lý chính của bước trước»
- **Vấn đề:** B1 không có bước trước. Hệ thống chặn hay cho lưu, và hồ sơ vào bước đó do ai giữ
- **Case bị ảnh hưởng (1):** QT43
- **Cần ai trả lời:** BA

### Q-MTTQ-129 · Trạng thái đang được bước dùng bị ngưng/xoá ở Danh mục Trạng thái
- **Vấn đề:** Danh mục chặn hay cho ngưng/xoá; nếu cho thì màn cấu hình bước hiện gì
- **Case bị ảnh hưởng (1):** QT49
- **Cần ai trả lời:** BA

### Q-MTTQ-130 · Danh sách nút chuyển bước: giới hạn và hành vi
- **Vấn đề:** Tối đa bao nhiêu nút mỗi bước? Xoá dòng nút có hỏi xác nhận? Mặc định ô «Yêu cầu nhập lý do» của dòng mới? Dòng cũ đang lỗi có chặn thêm dòng mới?
- **Case bị ảnh hưởng (3):** QT62, QT70, QT84
- **Cần ai trả lời:** Dev

### Q-MTTQ-131 · Nút và đích trùng lặp
- **Vấn đề:** Cho hai nút trùng nhãn/đích không? Danh sách «Bước đích» có gồm chính bước đang sửa? Đích chuyển quy trình có được trỏ về chính quy trình đang sửa?
- **Case bị ảnh hưởng (3):** QT71, QT80, QT102
- **Cần ai trả lời:** BA

### Q-MTTQ-132 · Ràng buộc «mỗi quy trình chỉ một bước Kết quả/hoàn thành»
- **Vấn đề:** Màn ghi chú thích này. Chặn lúc bật cờ, lúc Lưu nháp hay lúc Xuất bản; câu thông báo là gì
- **Case bị ảnh hưởng (2):** QT98, QT145
- **Cần ai trả lời:** Dev

### Q-MTTQ-133 · Bỏ tích «Áp dụng SLA»
- **Vấn đề:** Hai ô Số ngày SLA và Cảnh báo trước bị khoá hay ẩn; giá trị cũ giữ hay xoá khi bỏ tích rồi tích lại / sau khi lưu
- **Case bị ảnh hưởng (3):** QT106, QT107, QT130
- **Cần ai trả lời:** Dev

### Q-MTTQ-134 · Số ngày SLA và Cảnh báo trước: miền giá trị
- **Vấn đề:** Min/max, có cho 0, có cho số thập phân (làm tròn/cắt/chặn), định dạng hiển thị, xử lý «1e5», «+5», «007». Thiếu số nên nhánh BVA để ⚠0
- **Case bị ảnh hưởng (6):** QT110, QT114, QT117, QT119, QT123, QT126
- **Cần ai trả lời:** BA

### Q-MTTQ-135 · Cảnh báo trước so với Số ngày SLA
- **Vấn đề:** Cảnh báo trước được bằng hoặc lớn hơn số ngày SLA không
- **Case bị ảnh hưởng (2):** QT128, QT129
- **Cần ai trả lời:** BA

### Q-MTTQ-136 · Rời màn cấu hình khi chưa Lưu nháp
- **Vấn đề:** Có hỏi xác nhận mất dữ liệu không
- **Case bị ảnh hưởng (1):** QT137
- **Cần ai trả lời:** BA

### Q-MTTQ-137 · Hai quản trị cùng sửa bản nháp
- **Vấn đề:** Người lưu sau ghi đè cả bản hay báo xung đột
- **Case bị ảnh hưởng (1):** QT138
- **Cần ai trả lời:** Dev

### Q-MTTQ-138 · SLA tính ngày lịch hay ngày làm việc
- **Vấn đề:** D-06 chốt mốc là lúc đơn vị nhận; chưa biết đếm ngày lịch hay ngày làm việc, có trừ ngày nghỉ lễ không
- **Case bị ảnh hưởng (1):** QT155
- **Cần ai trả lời:** BA

### Q-MTTQ-139 · Cờ «Công khai hồ sơ» tắt có ẩn nút công khai của đơn vị đang giữ không
- **Vấn đề:** Luật đã chốt (luong-tiep-nhan-ho-so §7): đơn vị đang giữ luôn có nút bật/tắt công khai. Cấu hình bước có cờ «Công khai hồ sơ». Khi hai bên mâu thuẫn thì bên nào thắng
- **Case bị ảnh hưởng (1):** QT154
- **Cần ai trả lời:** BA

### Q-MTTQ-140 · Nhật ký thay đổi SLA
- **Vấn đề:** Khách trả lời STT 2: mọi thay đổi SLA phải ghi nhật ký gồm người thay đổi, nội dung trước/sau, thời gian áp dụng, lý do. Nhật ký nằm ở đâu, ghi lúc Lưu nháp hay Xuất bản, có ô nhập lý do không
- **Case bị ảnh hưởng (1):** QT131
- **Cần ai trả lời:** BA / Dev

### Q-MTTQ-141 · Ai là «quản trị nghiệp vụ cấp tỉnh được giao thẩm quyền» cấu hình SLA
- **Vấn đề:** Khách trả lời STT 2 cho nhóm này cấu hình SLA; ma trận quyền hiện chỉ cho ADMIN_SUPER quyền 39/40. Đó là vai trò nào, giao thẩm quyền bằng cách nào
- **Case bị ảnh hưởng (1):** QT164
- **Cần ai trả lời:** PO / BA
