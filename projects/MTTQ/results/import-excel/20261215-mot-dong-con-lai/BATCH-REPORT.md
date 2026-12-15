# INVALIDATED một phần — không trích số của các case dựng sai dữ liệu

> Lượt này còn dùng được cho `TC_IMP_346`, `347`, `348`, `661`, `676`, `766`–`772`, `775`, `776`.
> Các case `711`–`714`, `719`–`722`, `725`–`730`, `732`–`738`, `740` bị dựng sai ô (ghi chữ «trống.» hoặc bỏ sót tình trạng). Số liệu nhóm đó **cấm trích**. Đo lại tại `20261215-mot-dong-con-lai-lan2/`.

# Đo lại case còn lại — import Excel một dòng

## Dấu vân tay môi trường
- URL đã bắn vào: https://ubmattran-caobang.ddns.net
- API dọn dữ liệu: https://ubmattran-caobang.ddns.net
- Commit kho QC: ad72f7d
- Thời điểm: 2026-12-15T03:48:20.671Z → 2026-12-15T03:54:02.615Z
- Tài khoản: admin
- Self-test: ✓ measurement-integrity selftest: 29 đạt, 0 hỏng
- Đăng nhập: được
- Màn import HTTP: 200
- Canary: Tổng 1 dòng — hợp lệ 1 — lỗi 0 · lưu Đã lưu 1 hồ sơ. Bỏ qua 0 dòng lỗi. · remain 0

QA 15/12/2026: không chạy `TC_IMP_800`. Các case dưới đây đo bằng file đúng một dòng dữ liệu.

| Mã TC | Tiêu đề | Kết quả | Xem trước | Lưu | Hồ sơ | Bước | Dọn |
|---|---|---|---|---|---|---|---|
| TC_IMP_676 | Mẫu production không chứa a - a | OBSERVED |  |  | a-a=false; aaa-aaa=false |  | remain= |
| TC_IMP_346 | Ngày nộp bằng ngày tiếp nhận | OBSERVED | Tổng 1 dòng — hợp lệ 1 — lỗi 0 | Đã lưu 1 hồ sơ. Bỏ qua 0 dòng lỗi. | KN-20261215-52EC4E11 | Đã xử lý, chờ công khai B5M | remain=0 |
| TC_IMP_347 | Ngày nộp sau ngày tiếp nhận một ngày | OBSERVED | Tổng 1 dòng — hợp lệ 1 — lỗi 0 | Đã lưu 1 hồ sơ. Bỏ qua 0 dòng lỗi. | KN-20261215-26D89D5C | Đã xử lý, chờ công khai B5M | remain=0 |
| TC_IMP_348 | Ngày nộp ở tương lai | OBSERVED | Tổng 1 dòng — hợp lệ 1 — lỗi 0 | Đã lưu 1 hồ sơ. Bỏ qua 0 dòng lỗi. | KN-20261215-8339208B | Đã xử lý, chờ công khai B5M | remain=0 |
| TC_IMP_661 | Biến thể lĩnh vực CHƯA PHÂN LOẠI | OBSERVED | Tổng 1 dòng — hợp lệ 1 — lỗi 0 | Đã lưu 1 hồ sơ. Bỏ qua 0 dòng lỗi. | KN-20261215-9B35EF76 | Mới tiếp nhận B1 | remain=0 |
| TC_IMP_711 | Đã giải quyết tại xã/phường thiếu N và O | OBSERVED | Tổng 1 dòng — hợp lệ 0 — lỗi 1 | nút Lưu vào hệ thống không bấm được | 0 |  | remain=0 |
| TC_IMP_712 | Đã giải quyết tại xã/phường thiếu N và P | OBSERVED | Tổng 1 dòng — hợp lệ 0 — lỗi 1 | nút Lưu vào hệ thống không bấm được | 0 |  | remain=0 |
| TC_IMP_713 | Đã giải quyết tại xã/phường thiếu O và P | OBSERVED | Tổng 1 dòng — hợp lệ 0 — lỗi 1 | nút Lưu vào hệ thống không bấm được | 0 |  | remain=0 |
| TC_IMP_714 | Đã giải quyết tại xã/phường thiếu N, O và P | OBSERVED | Tổng 1 dòng — hợp lệ 0 — lỗi 1 | nút Lưu vào hệ thống không bấm được | 0 |  | remain=0 |
| TC_IMP_719 | Đã trình UBND tỉnh có đơn vị xử lý chính | OBSERVED | Tổng 1 dòng — hợp lệ 0 — lỗi 1 | nút Lưu vào hệ thống không bấm được | 0 |  | remain=0 |
| TC_IMP_720 | Đã trình trung ương để trống đơn vị xử lý chính | OBSERVED | Tổng 1 dòng — hợp lệ 0 — lỗi 1 | nút Lưu vào hệ thống không bấm được | 0 |  | remain=0 |
| TC_IMP_721 | Đã trình trung ương có đơn vị xử lý chính | OBSERVED | Tổng 1 dòng — hợp lệ 0 — lỗi 1 | nút Lưu vào hệ thống không bấm được | 0 |  | remain=0 |
| TC_IMP_722 | Đã nộp lên HĐND tỉnh để trống đơn vị xử lý chính | OBSERVED | Tổng 1 dòng — hợp lệ 0 — lỗi 1 | nút Lưu vào hệ thống không bấm được | 0 |  | remain=0 |
| TC_IMP_725 | Đang xử lý tại xã/phường để trống cột J | OBSERVED | Tổng 1 dòng — hợp lệ 0 — lỗi 1 | nút Lưu vào hệ thống không bấm được | 0 |  | remain=0 |
| TC_IMP_726 | Đang xử lý tại xã/phường để trống cột U | OBSERVED | Tổng 1 dòng — hợp lệ 1 — lỗi 0 | Đã lưu 1 hồ sơ. Bỏ qua 0 dòng lỗi. | KN-20261215-E5E6B398 | Mới tiếp nhận B1 | remain=0 |
| TC_IMP_727 | Đã giải quyết tại xã/phường để trống cột J | OBSERVED | Tổng 1 dòng — hợp lệ 0 — lỗi 1 | nút Lưu vào hệ thống không bấm được | 0 |  | remain=0 |
| TC_IMP_728 | Đã giải quyết tại xã/phường để trống cột U | OBSERVED | Tổng 1 dòng — hợp lệ 1 — lỗi 0 | Đã lưu 1 hồ sơ. Bỏ qua 0 dòng lỗi. | KN-20261215-6A5F7B23 | Mới tiếp nhận B1 | remain=0 |
| TC_IMP_729 | MTTQ tỉnh tiếp nhận để trống cột J | OBSERVED | Tổng 1 dòng — hợp lệ 0 — lỗi 1 | nút Lưu vào hệ thống không bấm được | 0 |  | remain=0 |
| TC_IMP_730 | MTTQ tỉnh tiếp nhận để trống cột U | OBSERVED | Tổng 1 dòng — hợp lệ 1 — lỗi 0 | Đã lưu 1 hồ sơ. Bỏ qua 0 dòng lỗi. | KN-20261215-25D43DE7 | Mới tiếp nhận B1 | remain=0 |
| TC_IMP_732 | Đã nộp lên HĐND tỉnh để trống cột U | OBSERVED | Tổng 1 dòng — hợp lệ 1 — lỗi 0 | Đã lưu 1 hồ sơ. Bỏ qua 0 dòng lỗi. | KN-20261215-D280D91F | Mới tiếp nhận B1 | remain=0 |
| TC_IMP_733 | Đã trình UBND tỉnh để trống cột J | OBSERVED | Tổng 1 dòng — hợp lệ 0 — lỗi 1 | nút Lưu vào hệ thống không bấm được | 0 |  | remain=0 |
| TC_IMP_734 | Đã trình UBND tỉnh để trống cột U | OBSERVED | Tổng 1 dòng — hợp lệ 1 — lỗi 0 | Đã lưu 1 hồ sơ. Bỏ qua 0 dòng lỗi. | KN-20261215-52373819 | Mới tiếp nhận B1 | remain=0 |
| TC_IMP_735 | Đã giao sở/ngành để trống cột J | OBSERVED | Tổng 1 dòng — hợp lệ 0 — lỗi 1 | nút Lưu vào hệ thống không bấm được | 0 |  | remain=0 |
| TC_IMP_736 | Đã giao sở/ngành để trống cột U | OBSERVED | Tổng 1 dòng — hợp lệ 0 — lỗi 1 | nút Lưu vào hệ thống không bấm được | 0 |  | remain=0 |
| TC_IMP_737 | Đã trình trung ương để trống cột J | OBSERVED | Tổng 1 dòng — hợp lệ 0 — lỗi 1 | nút Lưu vào hệ thống không bấm được | 0 |  | remain=0 |
| TC_IMP_738 | Đã trình trung ương để trống cột U | OBSERVED | Tổng 1 dòng — hợp lệ 1 — lỗi 0 | Đã lưu 1 hồ sơ. Bỏ qua 0 dòng lỗi. | KN-20261215-98557DAF | Mới tiếp nhận B1 | remain=0 |
| TC_IMP_740 | Đang xử lý tại xã/phường để trống xã/phường thụ lý | OBSERVED | Tổng 1 dòng — hợp lệ 0 — lỗi 1 | nút Lưu vào hệ thống không bấm được | 0 |  | remain=0 |
| TC_IMP_766 | Dữ liệu sau import của tình trạng Đang xử lý tại xã/phường | OBSERVED | Tổng 1 dòng — hợp lệ 1 — lỗi 0 | Đã lưu 1 hồ sơ. Bỏ qua 0 dòng lỗi. | KN-20261215-5BF5F371 | UBND tiếp nhận/giao xử lý B4 | remain=0 |
| TC_IMP_767 | Dữ liệu sau import của tình trạng Đã giải quyết tại xã/phường | OBSERVED | Tổng 1 dòng — hợp lệ 1 — lỗi 0 | Đã lưu 1 hồ sơ. Bỏ qua 0 dòng lỗi. | KN-20261215-E2391C2A | Đã xử lý, chờ công khai B5M | remain=0 |
| TC_IMP_768 | Dữ liệu sau import của tình trạng MTTQ tỉnh tiếp nhận | OBSERVED | Tổng 1 dòng — hợp lệ 1 — lỗi 0 | Đã lưu 1 hồ sơ. Bỏ qua 0 dòng lỗi. | KN-20261215-29300A9A | Mới tiếp nhận B2 | remain=0 |
| TC_IMP_769 | Dữ liệu sau import của tình trạng Đã nộp lên HĐND tỉnh | OBSERVED | Tổng 1 dòng — hợp lệ 1 — lỗi 0 | Đã lưu 1 hồ sơ. Bỏ qua 0 dòng lỗi. | KN-20261215-002161C5 | MTTQ đã phân loại B3 | remain=0 |
| TC_IMP_770 | Dữ liệu sau import của tình trạng Đã trình UBND tỉnh | OBSERVED | Tổng 1 dòng — hợp lệ 1 — lỗi 0 | Đã lưu 1 hồ sơ. Bỏ qua 0 dòng lỗi. | KN-20261215-A9A08DFA | HĐND đã phân loại B4 | remain=0 |
| TC_IMP_771 | Dữ liệu sau import của tình trạng Đã giao sở/ngành | OBSERVED | Tổng 1 dòng — hợp lệ 1 — lỗi 0 | Đã lưu 1 hồ sơ. Bỏ qua 0 dòng lỗi. | KN-20261215-67D84C1A | Đang xử lý B5 | remain=0 |
| TC_IMP_772 | Dữ liệu sau import của tình trạng Đã trình trung ương | OBSERVED | Tổng 1 dòng — hợp lệ 1 — lỗi 0 | Đã lưu 1 hồ sơ. Bỏ qua 0 dòng lỗi. | KN-20261215-F74B644E | Theo dõi Trung ương B6 | remain=0 |
| TC_IMP_775 | Công khai Dashboard = Có với Đã giải quyết tại xã/phường | OBSERVED | Tổng 1 dòng — hợp lệ 1 — lỗi 0 | Đã lưu 1 hồ sơ. Bỏ qua 0 dòng lỗi. | KN-20261215-9131C19A | Đã công khai kết quả B5M | remain=0 |
| TC_IMP_776 | Công khai Dashboard = Có với Đã trình trung ương | OBSERVED | Tổng 1 dòng — hợp lệ 1 — lỗi 0 | Đã lưu 1 hồ sơ. Bỏ qua 0 dòng lỗi. | KN-20261215-2BDDC384 | Theo dõi Trung ương B6 | remain=0 |

## TC_IMP_676 — Mẫu production không chứa a - a
- Kỳ vọng: Không có hai giá trị này trên mẫu production.
- File: mau-tai-676.xlsx
- Có «a - a»: false; có «aaa - aaa»: false
- Lĩnh vực trên mẫu: LV00 - Chưa phân loại · LV01 - Sản xuất nông, lâm nghiệp và xây dựng nông thôn mới · LV02 - Công nghiệp – Xây dựng · LV03 - Thương mại – Dịch vụ · LV04 - Cải cách hành chính; cải thiện, nâng cao năng lực cạnh tranh và khuyến khích phát triển kinh tế tư nhân, kinh tế tập thể · LV05 - Quản lý, điều hành ngân sách, tài sản công, hoạt động tín dụng · LV06 - Quy hoạch, đầu tư kết cấu hạ tầng giao thông, hạ tầng đô thị, hạ tầng khu kinh tế, khu công nghiệp · LV07 - Lao động, việc làm, giảm nghèo và an sinh xã hội · LV08 - Y tế, chăm sóc sức khỏe Nhân dân · LV09 - Giáo dục – Đào tạo · LV10 - Khoa học công nghệ và thông tin · LV11 - Văn hóa, thể thao, du lịch và truyền thông · LV12 - Dân tộc, tôn giáo · LV13 - Nội vụ, thanh tra, tư pháp · LV14 - Quản lý tài nguyên, môi trường; phòng chống thiên tai, ứng phó với biến đổi khí hậu · LV15 - Đối ngoại, Quốc phòng – An ninh và trật tự an toàn xã hội · LV16 - Khác
- Hồ sơ: []
- Dọn: {"failed":[]}
- Bằng chứng: TC_IMP_676.png

## TC_IMP_346 — Ngày nộp bằng ngày tiếp nhận
- Kỳ vọng: Theo đề xuất câu 9, ngày nộp bằng ngày tiếp nhận được nhận.
- File: TC_IMP_346.xlsx
- Số dòng dữ liệu: 1
- Dòng đã ghi: ["1","QA-AUTOTEST Nguyễn Văn A","0912345678","vana@email.com","Xóm 3, Phường Thục Phán","Công nhân","Tiếp xúc cử tri (TXCT)","","2026-05-10","Ủy ban MTTQ Việt Nam Phường Thục Phán","LV00 - Chưa phân loại","QA-AUTOTEST TC_IMP_346 ngày nộp bằng ngày tiếp nhận","Cấp sổ đỏ trong 30 ngày","Nội dung kết quả","QĐ số 12/2026","2026-05-10","Không","","Đã giải quyết tại xã/phường","Ủy ban MTTQ Việt Nam Phường Thục Phán",""]
- Xem trước: Tổng 1 dòng — hợp lệ 1 — lỗi 0
- Thông báo: Đơn vị xử lý | STT	Trạng thái	Người gửi	Ngày tiếp nhận	Đơn vị xử lý	Lĩnh vực	Nội dung phản ánh/kiến nghị	Sẽ lưu	Thao tác | Đã điều chỉnh bước theo đơn vị xử lý chính (MTTQ / HĐND / UBND / sở-ngành) | QA-AUTOTEST TC_IMP_346 ngày nộp bằng ngày tiếp nhận | Công khai kết quả tại MTTQ xã | Quy trình cấp xã / phường · Đã xử lý, chờ công khai | Công khai bảng điều khiển: Có · Công khai kết quả: Không | Trang công khai
- Lưu: Đã lưu 1 hồ sơ. Bỏ qua 0 dòng lỗi.
- Hồ sơ: [{"code":"KN-20261215-52EC4E11","status":"PUBLIC_DONE","statusLabel":"Đã xử lý, chờ công khai","workflowStage":"B5M","unit":"Ủy ban MTTQ Việt Nam Phường Thục Phán","receivedAt":"2026-05-10T00:00:00Z","petitionResultIsPublic":false}]
- Dọn: {"deleted":1,"remain":0,"failed":[]}
- Bằng chứng: TC_IMP_346-xem-truoc.png

## TC_IMP_347 — Ngày nộp sau ngày tiếp nhận một ngày
- Kỳ vọng: Theo đề xuất câu 9, ngày nộp sau ngày tiếp nhận được nhận.
- File: TC_IMP_347.xlsx
- Số dòng dữ liệu: 1
- Dòng đã ghi: ["1","QA-AUTOTEST Nguyễn Văn A","0912345678","vana@email.com","Xóm 3, Phường Thục Phán","Công nhân","Tiếp xúc cử tri (TXCT)","","2026-05-10","Ủy ban MTTQ Việt Nam Phường Thục Phán","LV00 - Chưa phân loại","QA-AUTOTEST TC_IMP_347 ngày nộp sau ngày tiếp nhận một ngày","Cấp sổ đỏ trong 30 ngày","Nội dung kết quả","QĐ số 12/2026","2026-05-11","Không","","Đã giải quyết tại xã/phường","Ủy ban MTTQ Việt Nam Phường Thục Phán",""]
- Xem trước: Tổng 1 dòng — hợp lệ 1 — lỗi 0
- Thông báo: Đơn vị xử lý | STT	Trạng thái	Người gửi	Ngày tiếp nhận	Đơn vị xử lý	Lĩnh vực	Nội dung phản ánh/kiến nghị	Sẽ lưu	Thao tác | Đã điều chỉnh bước theo đơn vị xử lý chính (MTTQ / HĐND / UBND / sở-ngành) | QA-AUTOTEST TC_IMP_347 ngày nộp sau ngày tiếp nhận một ngày | Công khai kết quả tại MTTQ xã | Quy trình cấp xã / phường · Đã xử lý, chờ công khai | Công khai bảng điều khiển: Có · Công khai kết quả: Không | Trang công khai
- Lưu: Đã lưu 1 hồ sơ. Bỏ qua 0 dòng lỗi.
- Hồ sơ: [{"code":"KN-20261215-26D89D5C","status":"PUBLIC_DONE","statusLabel":"Đã xử lý, chờ công khai","workflowStage":"B5M","unit":"Ủy ban MTTQ Việt Nam Phường Thục Phán","receivedAt":"2026-05-10T00:00:00Z","petitionResultIsPublic":false}]
- Dọn: {"deleted":1,"remain":0,"failed":[]}
- Bằng chứng: TC_IMP_347-xem-truoc.png

## TC_IMP_348 — Ngày nộp ở tương lai
- Kỳ vọng: Ghi nhận hệ thống nhận hay từ chối ngày nộp tương lai.
- File: TC_IMP_348.xlsx
- Số dòng dữ liệu: 1
- Dòng đã ghi: ["1","QA-AUTOTEST Nguyễn Văn A","0912345678","vana@email.com","Xóm 3, Phường Thục Phán","Công nhân","Tiếp xúc cử tri (TXCT)","","2026-04-10","Ủy ban MTTQ Việt Nam Phường Thục Phán","LV00 - Chưa phân loại","QA-AUTOTEST TC_IMP_348 ngày nộp ở tương lai","Cấp sổ đỏ trong 30 ngày","Nội dung kết quả","QĐ số 12/2026","2026-12-31","Không","","Đã giải quyết tại xã/phường","Ủy ban MTTQ Việt Nam Phường Thục Phán",""]
- Xem trước: Tổng 1 dòng — hợp lệ 1 — lỗi 0
- Thông báo: Đơn vị xử lý | STT	Trạng thái	Người gửi	Ngày tiếp nhận	Đơn vị xử lý	Lĩnh vực	Nội dung phản ánh/kiến nghị	Sẽ lưu	Thao tác | Đã điều chỉnh bước theo đơn vị xử lý chính (MTTQ / HĐND / UBND / sở-ngành) | QA-AUTOTEST TC_IMP_348 ngày nộp ở tương lai | Công khai kết quả tại MTTQ xã | Quy trình cấp xã / phường · Đã xử lý, chờ công khai | Công khai bảng điều khiển: Có · Công khai kết quả: Không | Trang công khai
- Lưu: Đã lưu 1 hồ sơ. Bỏ qua 0 dòng lỗi.
- Hồ sơ: [{"code":"KN-20261215-8339208B","status":"PUBLIC_DONE","statusLabel":"Đã xử lý, chờ công khai","workflowStage":"B5M","unit":"Ủy ban MTTQ Việt Nam Phường Thục Phán","receivedAt":"2026-04-10T00:00:00Z","petitionResultIsPublic":false}]
- Dọn: {"deleted":1,"remain":0,"failed":[]}
- Bằng chứng: TC_IMP_348-xem-truoc.png

## TC_IMP_661 — Biến thể lĩnh vực CHƯA PHÂN LOẠI
- Kỳ vọng: Ghi nhận hệ thống nhận hay từ chối biến thể này.
- File: TC_IMP_661.xlsx
- Số dòng dữ liệu: 1
- Dòng đã ghi: ["1","QA-AUTOTEST Nguyễn Văn A","0912345678","vana@email.com","Xóm 3, Phường Thục Phán","Công nhân","Tiếp xúc cử tri (TXCT)","","2026-04-10","Ủy ban MTTQ Việt Nam Phường Thục Phán","CHƯA PHÂN LOẠI","QA-AUTOTEST TC_IMP_661 Biến thể lĩnh vực CHƯA PHÂN LOẠI","Cấp sổ đỏ trong 30 ngày","","","","Không","","Mới tiếp nhận","",""]
- Xem trước: Tổng 1 dòng — hợp lệ 1 — lỗi 0
- Thông báo: Đơn vị xử lý | STT	Trạng thái	Người gửi	Ngày tiếp nhận	Đơn vị xử lý	Lĩnh vực	Nội dung phản ánh/kiến nghị	Sẽ lưu	Thao tác | Công khai bảng điều khiển: Không · Công khai kết quả: Không | Trang công khai
- Lưu: Đã lưu 1 hồ sơ. Bỏ qua 0 dòng lỗi.
- Hồ sơ: [{"code":"KN-20261215-9B35EF76","status":"NEW","statusLabel":"Mới tiếp nhận","workflowStage":"B1","unit":"Ban dân chủ MTTQ tỉnh Cao Bằng","receivedAt":"2026-04-10T00:00:00Z","petitionResultIsPublic":false}]
- Dọn: {"deleted":1,"remain":0,"failed":[]}
- Bằng chứng: TC_IMP_661-xem-truoc.png

## TC_IMP_711 — Đã giải quyết tại xã/phường thiếu N và O
- Kỳ vọng: Ghi nhận dòng được nhận hay bị từ chối.
- File: TC_IMP_711.xlsx
- Số dòng dữ liệu: 1
- Dòng đã ghi: ["1","QA-AUTOTEST Nguyễn Văn A","0912345678","vana@email.com","Xóm 3, Phường Thục Phán","Công nhân","Tiếp xúc cử tri (TXCT)","","2026-04-10","Ủy ban MTTQ Việt Nam Phường Thục Phán","LV00 - Chưa phân loại","QA-AUTOTEST TC_IMP_711 Đã giải quyết tại xã/phường thiếu N và O","Cấp sổ đỏ trong 30 ngày","","","2026-05-10.","Không","","Đã giải quyết tại xã/phường","Ủy ban MTTQ Việt Nam Phường Thục Phán",""]
- Xem trước: Tổng 1 dòng — hợp lệ 0 — lỗi 1
- Thông báo: Đơn vị xử lý | STT	Trạng thái	Người gửi	Ngày tiếp nhận	Đơn vị xử lý	Lĩnh vực	Nội dung phản ánh/kiến nghị	Sẽ lưu	Thao tác | Tình trạng đã giải quyết bắt buộc có nội dung kết quả/trả lời | Đã điều chỉnh bước theo đơn vị xử lý chính (MTTQ / HĐND / UBND / sở-ngành) | QA-AUTOTEST TC_IMP_711 Đã giải quyết tại xã/phường thiếu N và O | Trang công khai
- Lưu: nút Lưu vào hệ thống không bấm được
- Hồ sơ: []
- Dọn: {"deleted":0,"remain":0,"failed":[]}
- Bằng chứng: TC_IMP_711-xem-truoc.png

## TC_IMP_712 — Đã giải quyết tại xã/phường thiếu N và P
- Kỳ vọng: Ghi nhận dòng được nhận hay bị từ chối.
- File: TC_IMP_712.xlsx
- Số dòng dữ liệu: 1
- Dòng đã ghi: ["1","QA-AUTOTEST Nguyễn Văn A","0912345678","vana@email.com","Xóm 3, Phường Thục Phán","Công nhân","Tiếp xúc cử tri (TXCT)","","2026-04-10","Ủy ban MTTQ Việt Nam Phường Thục Phán","LV00 - Chưa phân loại","QA-AUTOTEST TC_IMP_712 Đã giải quyết tại xã/phường thiếu N và P","Cấp sổ đỏ trong 30 ngày","","QĐ số 12/2026","trống.","Không","","Đã giải quyết tại xã/phường","Ủy ban MTTQ Việt Nam Phường Thục Phán",""]
- Xem trước: Tổng 1 dòng — hợp lệ 0 — lỗi 1
- Thông báo: Đơn vị xử lý | STT	Trạng thái	Người gửi	Ngày tiếp nhận	Đơn vị xử lý	Lĩnh vực	Nội dung phản ánh/kiến nghị	Sẽ lưu	Thao tác | Ngày nộp kết quả không hợp lệ; Tình trạng đã giải quyết bắt buộc có nội dung kết quả/trả lời | Đã điều chỉnh bước theo đơn vị xử lý chính (MTTQ / HĐND / UBND / sở-ngành) | QA-AUTOTEST TC_IMP_712 Đã giải quyết tại xã/phường thiếu N và P | Trang công khai
- Lưu: nút Lưu vào hệ thống không bấm được
- Hồ sơ: []
- Dọn: {"deleted":0,"remain":0,"failed":[]}
- Bằng chứng: TC_IMP_712-xem-truoc.png

## TC_IMP_713 — Đã giải quyết tại xã/phường thiếu O và P
- Kỳ vọng: Ghi nhận dòng được nhận hay bị từ chối.
- File: TC_IMP_713.xlsx
- Số dòng dữ liệu: 1
- Dòng đã ghi: ["1","QA-AUTOTEST Nguyễn Văn A","0912345678","vana@email.com","Xóm 3, Phường Thục Phán","Công nhân","Tiếp xúc cử tri (TXCT)","","2026-04-10","Ủy ban MTTQ Việt Nam Phường Thục Phán","LV00 - Chưa phân loại","QA-AUTOTEST TC_IMP_713 Đã giải quyết tại xã/phường thiếu O và P","Cấp sổ đỏ trong 30 ngày","Nội dung kết quả","","trống.","Không","","Đã giải quyết tại xã/phường","Ủy ban MTTQ Việt Nam Phường Thục Phán",""]
- Xem trước: Tổng 1 dòng — hợp lệ 0 — lỗi 1
- Thông báo: Đơn vị xử lý | STT	Trạng thái	Người gửi	Ngày tiếp nhận	Đơn vị xử lý	Lĩnh vực	Nội dung phản ánh/kiến nghị	Sẽ lưu	Thao tác | Ngày nộp kết quả không hợp lệ | Đã điều chỉnh bước theo đơn vị xử lý chính (MTTQ / HĐND / UBND / sở-ngành) | QA-AUTOTEST TC_IMP_713 Đã giải quyết tại xã/phường thiếu O và P | Trang công khai
- Lưu: nút Lưu vào hệ thống không bấm được
- Hồ sơ: []
- Dọn: {"deleted":0,"remain":0,"failed":[]}
- Bằng chứng: TC_IMP_713-xem-truoc.png

## TC_IMP_714 — Đã giải quyết tại xã/phường thiếu N, O và P
- Kỳ vọng: Ghi nhận dòng được nhận hay bị từ chối.
- File: TC_IMP_714.xlsx
- Số dòng dữ liệu: 1
- Dòng đã ghi: ["1","QA-AUTOTEST Nguyễn Văn A","0912345678","vana@email.com","Xóm 3, Phường Thục Phán","Công nhân","Tiếp xúc cử tri (TXCT)","","2026-04-10","Ủy ban MTTQ Việt Nam Phường Thục Phán","LV00 - Chưa phân loại","QA-AUTOTEST TC_IMP_714 Đã giải quyết tại xã/phường thiếu N, O và P","Cấp sổ đỏ trong 30 ngày","","","trống.","Không","","Đã giải quyết tại xã/phường","Ủy ban MTTQ Việt Nam Phường Thục Phán",""]
- Xem trước: Tổng 1 dòng — hợp lệ 0 — lỗi 1
- Thông báo: Đơn vị xử lý | STT	Trạng thái	Người gửi	Ngày tiếp nhận	Đơn vị xử lý	Lĩnh vực	Nội dung phản ánh/kiến nghị	Sẽ lưu	Thao tác | Ngày nộp kết quả không hợp lệ; Tình trạng đã giải quyết bắt buộc có nội dung kết quả/trả lời | Đã điều chỉnh bước theo đơn vị xử lý chính (MTTQ / HĐND / UBND / sở-ngành) | QA-AUTOTEST TC_IMP_714 Đã giải quyết tại xã/phường thiếu N, O và P | Trang công khai
- Lưu: nút Lưu vào hệ thống không bấm được
- Hồ sơ: []
- Dọn: {"deleted":0,"remain":0,"failed":[]}
- Bằng chứng: TC_IMP_714-xem-truoc.png

## TC_IMP_719 — Đã trình UBND tỉnh có đơn vị xử lý chính
- Kỳ vọng: Ghi nhận dòng được nhận hay bị từ chối.
- File: TC_IMP_719.xlsx
- Số dòng dữ liệu: 1
- Dòng đã ghi: ["1","QA-AUTOTEST Nguyễn Văn A","0912345678","vana@email.com","Xóm 3, Phường Thục Phán","Công nhân","Tiếp xúc cử tri (TXCT)","","2026-04-10","Ủy ban MTTQ Việt Nam Phường Thục Phán","LV00 - Chưa phân loại","QA-AUTOTEST TC_IMP_719 Đã trình UBND tỉnh có đơn vị xử lý chính","Cấp sổ đỏ trong 30 ngày","","","","Không","","Đã trình UBND tỉnh","UBND tỉnh Cao Bằng.",""]
- Xem trước: Tổng 1 dòng — hợp lệ 0 — lỗi 1
- Thông báo: Đơn vị xử lý | STT	Trạng thái	Người gửi	Ngày tiếp nhận	Đơn vị xử lý	Lĩnh vực	Nội dung phản ánh/kiến nghị	Sẽ lưu	Thao tác | Không tìm thấy đơn vị xử lý chính: UBND tỉnh Cao Bằng. | QA-AUTOTEST TC_IMP_719 Đã trình UBND tỉnh có đơn vị xử lý chính | Trang công khai
- Lưu: nút Lưu vào hệ thống không bấm được
- Hồ sơ: []
- Dọn: {"deleted":0,"remain":0,"failed":[]}
- Bằng chứng: TC_IMP_719-xem-truoc.png

## TC_IMP_720 — Đã trình trung ương để trống đơn vị xử lý chính
- Kỳ vọng: Ghi nhận dòng được nhận hay bị từ chối.
- File: TC_IMP_720.xlsx
- Số dòng dữ liệu: 1
- Dòng đã ghi: ["1","QA-AUTOTEST Nguyễn Văn A","0912345678","vana@email.com","Xóm 3, Phường Thục Phán","Công nhân","Tiếp xúc cử tri (TXCT)","","2026-04-10","Ủy ban MTTQ Việt Nam Phường Thục Phán","LV00 - Chưa phân loại","QA-AUTOTEST TC_IMP_720 Đã trình trung ương để trống đơn vị xử lý chính","Cấp sổ đỏ trong 30 ngày","","","","Không","","Đã trình trung ương","trống.",""]
- Xem trước: Tổng 1 dòng — hợp lệ 0 — lỗi 1
- Thông báo: Đơn vị xử lý | STT	Trạng thái	Người gửi	Ngày tiếp nhận	Đơn vị xử lý	Lĩnh vực	Nội dung phản ánh/kiến nghị	Sẽ lưu	Thao tác | Không tìm thấy đơn vị xử lý chính: trống. | QA-AUTOTEST TC_IMP_720 Đã trình trung ương để trống đơn vị xử lý chính | Trang công khai
- Lưu: nút Lưu vào hệ thống không bấm được
- Hồ sơ: []
- Dọn: {"deleted":0,"remain":0,"failed":[]}
- Bằng chứng: TC_IMP_720-xem-truoc.png

## TC_IMP_721 — Đã trình trung ương có đơn vị xử lý chính
- Kỳ vọng: Ghi nhận dòng được nhận hay bị từ chối.
- File: TC_IMP_721.xlsx
- Số dòng dữ liệu: 1
- Dòng đã ghi: ["1","QA-AUTOTEST Nguyễn Văn A","0912345678","vana@email.com","Xóm 3, Phường Thục Phán","Công nhân","Tiếp xúc cử tri (TXCT)","","2026-04-10","Ủy ban MTTQ Việt Nam Phường Thục Phán","LV00 - Chưa phân loại","QA-AUTOTEST TC_IMP_721 Đã trình trung ương có đơn vị xử lý chính","Cấp sổ đỏ trong 30 ngày","","","","Không","","Đã trình trung ương","UBND tỉnh Cao Bằng.",""]
- Xem trước: Tổng 1 dòng — hợp lệ 0 — lỗi 1
- Thông báo: Đơn vị xử lý | STT	Trạng thái	Người gửi	Ngày tiếp nhận	Đơn vị xử lý	Lĩnh vực	Nội dung phản ánh/kiến nghị	Sẽ lưu	Thao tác | Không tìm thấy đơn vị xử lý chính: UBND tỉnh Cao Bằng. | QA-AUTOTEST TC_IMP_721 Đã trình trung ương có đơn vị xử lý chính | Trang công khai
- Lưu: nút Lưu vào hệ thống không bấm được
- Hồ sơ: []
- Dọn: {"deleted":0,"remain":0,"failed":[]}
- Bằng chứng: TC_IMP_721-xem-truoc.png

## TC_IMP_722 — Đã nộp lên HĐND tỉnh để trống đơn vị xử lý chính
- Kỳ vọng: Ghi nhận dòng được nhận hay bị từ chối.
- File: TC_IMP_722.xlsx
- Số dòng dữ liệu: 1
- Dòng đã ghi: ["1","QA-AUTOTEST Nguyễn Văn A","0912345678","vana@email.com","Xóm 3, Phường Thục Phán","Công nhân","Tiếp xúc cử tri (TXCT)","","2026-04-10","Ủy ban MTTQ Việt Nam Phường Thục Phán","LV00 - Chưa phân loại","QA-AUTOTEST TC_IMP_722 Đã nộp lên HĐND tỉnh để trống đơn vị xử lý chính","Cấp sổ đỏ trong 30 ngày","","","","Không","","Đã nộp lên HĐND tỉnh","trống.",""]
- Xem trước: Tổng 1 dòng — hợp lệ 0 — lỗi 1
- Thông báo: Đơn vị xử lý | STT	Trạng thái	Người gửi	Ngày tiếp nhận	Đơn vị xử lý	Lĩnh vực	Nội dung phản ánh/kiến nghị	Sẽ lưu	Thao tác | Không tìm thấy đơn vị xử lý chính: trống. | QA-AUTOTEST TC_IMP_722 Đã nộp lên HĐND tỉnh để trống đơn vị xử lý chính | Trang công khai
- Lưu: nút Lưu vào hệ thống không bấm được
- Hồ sơ: []
- Dọn: {"deleted":0,"remain":0,"failed":[]}
- Bằng chứng: TC_IMP_722-xem-truoc.png

## TC_IMP_725 — Đang xử lý tại xã/phường để trống cột J
- Kỳ vọng: Ghi nhận dòng được nhận hay bị từ chối.
- File: TC_IMP_725.xlsx
- Số dòng dữ liệu: 1
- Dòng đã ghi: ["1","QA-AUTOTEST Nguyễn Văn A","0912345678","vana@email.com","Xóm 3, Phường Thục Phán","Công nhân","Tiếp xúc cử tri (TXCT)","","2026-04-10","trống.","LV00 - Chưa phân loại","QA-AUTOTEST TC_IMP_725 Đang xử lý tại xã/phường để trống cột J","Cấp sổ đỏ trong 30 ngày","","","","Không","","Đang xử lý tại xã/phường","",""]
- Xem trước: Tổng 1 dòng — hợp lệ 0 — lỗi 1
- Thông báo: Đơn vị xử lý | STT	Trạng thái	Người gửi	Ngày tiếp nhận	Đơn vị xử lý	Lĩnh vực	Nội dung phản ánh/kiến nghị	Sẽ lưu	Thao tác | Không tìm thấy đơn vị thụ lý | Trang công khai
- Lưu: nút Lưu vào hệ thống không bấm được
- Hồ sơ: []
- Dọn: {"deleted":0,"remain":0,"failed":[]}
- Bằng chứng: TC_IMP_725-xem-truoc.png

## TC_IMP_726 — Đang xử lý tại xã/phường để trống cột U
- Kỳ vọng: Ghi nhận dòng được nhận hay bị từ chối.
- File: TC_IMP_726.xlsx
- Số dòng dữ liệu: 1
- Dòng đã ghi: ["1","QA-AUTOTEST Nguyễn Văn A","0912345678","vana@email.com","Xóm 3, Phường Thục Phán","Công nhân","Tiếp xúc cử tri (TXCT)","","2026-04-10","Ủy ban MTTQ Việt Nam Phường Thục Phán","LV00 - Chưa phân loại","QA-AUTOTEST TC_IMP_726 Đang xử lý tại xã/phường để trống cột U","Cấp sổ đỏ trong 30 ngày","","","","Không","","Mới tiếp nhận","",""]
- Xem trước: Tổng 1 dòng — hợp lệ 1 — lỗi 0
- Thông báo: Đơn vị xử lý | STT	Trạng thái	Người gửi	Ngày tiếp nhận	Đơn vị xử lý	Lĩnh vực	Nội dung phản ánh/kiến nghị	Sẽ lưu	Thao tác | Công khai bảng điều khiển: Không · Công khai kết quả: Không | Trang công khai
- Lưu: Đã lưu 1 hồ sơ. Bỏ qua 0 dòng lỗi.
- Hồ sơ: [{"code":"KN-20261215-E5E6B398","status":"NEW","statusLabel":"Mới tiếp nhận","workflowStage":"B1","unit":"Ban dân chủ MTTQ tỉnh Cao Bằng","receivedAt":"2026-04-10T00:00:00Z","petitionResultIsPublic":false}]
- Dọn: {"deleted":1,"remain":0,"failed":[]}
- Bằng chứng: TC_IMP_726-xem-truoc.png

## TC_IMP_727 — Đã giải quyết tại xã/phường để trống cột J
- Kỳ vọng: Ghi nhận dòng được nhận hay bị từ chối.
- File: TC_IMP_727.xlsx
- Số dòng dữ liệu: 1
- Dòng đã ghi: ["1","QA-AUTOTEST Nguyễn Văn A","0912345678","vana@email.com","Xóm 3, Phường Thục Phán","Công nhân","Tiếp xúc cử tri (TXCT)","","2026-04-10","trống.  N=Nội dung kết quả","LV00 - Chưa phân loại","QA-AUTOTEST TC_IMP_727 Đã giải quyết tại xã/phường để trống cột J","Cấp sổ đỏ trong 30 ngày","","QĐ số 12/2026","2026-05-10.","Không","","Đã giải quyết tại xã/phường","Ủy ban MTTQ Việt Nam Phường Thục Phán",""]
- Xem trước: Tổng 1 dòng — hợp lệ 0 — lỗi 1
- Thông báo: Đơn vị xử lý | STT	Trạng thái	Người gửi	Ngày tiếp nhận	Đơn vị xử lý	Lĩnh vực	Nội dung phản ánh/kiến nghị	Sẽ lưu	Thao tác | Không tìm thấy đơn vị thụ lý; Tình trạng đã giải quyết bắt buộc có nội dung kết quả/trả lời | Đã điều chỉnh bước theo đơn vị xử lý chính (MTTQ / HĐND / UBND / sở-ngành) | Trang công khai
- Lưu: nút Lưu vào hệ thống không bấm được
- Hồ sơ: []
- Dọn: {"deleted":0,"remain":0,"failed":[]}
- Bằng chứng: TC_IMP_727-xem-truoc.png

## TC_IMP_728 — Đã giải quyết tại xã/phường để trống cột U
- Kỳ vọng: Ghi nhận dòng được nhận hay bị từ chối.
- File: TC_IMP_728.xlsx
- Số dòng dữ liệu: 1
- Dòng đã ghi: ["1","QA-AUTOTEST Nguyễn Văn A","0912345678","vana@email.com","Xóm 3, Phường Thục Phán","Công nhân","Tiếp xúc cử tri (TXCT)","","2026-04-10","Ủy ban MTTQ Việt Nam Phường Thục Phán","LV00 - Chưa phân loại","QA-AUTOTEST TC_IMP_728 Đã giải quyết tại xã/phường để trống cột U","Cấp sổ đỏ trong 30 ngày","Nội dung kết quả","QĐ số 12/2026","2026-05-10.","Không","","Mới tiếp nhận","",""]
- Xem trước: Tổng 1 dòng — hợp lệ 1 — lỗi 0
- Thông báo: Đơn vị xử lý | STT	Trạng thái	Người gửi	Ngày tiếp nhận	Đơn vị xử lý	Lĩnh vực	Nội dung phản ánh/kiến nghị	Sẽ lưu	Thao tác | Công khai bảng điều khiển: Có · Công khai kết quả: Không | Trang công khai
- Lưu: Đã lưu 1 hồ sơ. Bỏ qua 0 dòng lỗi.
- Hồ sơ: [{"code":"KN-20261215-6A5F7B23","status":"NEW","statusLabel":"Mới tiếp nhận","workflowStage":"B1","unit":"Ban dân chủ MTTQ tỉnh Cao Bằng","receivedAt":"2026-04-10T00:00:00Z","petitionResultIsPublic":false}]
- Dọn: {"deleted":1,"remain":0,"failed":[]}
- Bằng chứng: TC_IMP_728-xem-truoc.png

## TC_IMP_729 — MTTQ tỉnh tiếp nhận để trống cột J
- Kỳ vọng: Ghi nhận dòng được nhận hay bị từ chối.
- File: TC_IMP_729.xlsx
- Số dòng dữ liệu: 1
- Dòng đã ghi: ["1","QA-AUTOTEST Nguyễn Văn A","0912345678","vana@email.com","Xóm 3, Phường Thục Phán","Công nhân","Tiếp xúc cử tri (TXCT)","","2026-04-10","trống.","LV00 - Chưa phân loại","QA-AUTOTEST TC_IMP_729 MTTQ tỉnh tiếp nhận để trống cột J","Cấp sổ đỏ trong 30 ngày","","","","Không","","MTTQ tỉnh tiếp nhận","",""]
- Xem trước: Tổng 1 dòng — hợp lệ 0 — lỗi 1
- Thông báo: Đơn vị xử lý | STT	Trạng thái	Người gửi	Ngày tiếp nhận	Đơn vị xử lý	Lĩnh vực	Nội dung phản ánh/kiến nghị	Sẽ lưu	Thao tác | Không tìm thấy đơn vị thụ lý | Trang công khai
- Lưu: nút Lưu vào hệ thống không bấm được
- Hồ sơ: []
- Dọn: {"deleted":0,"remain":0,"failed":[]}
- Bằng chứng: TC_IMP_729-xem-truoc.png

## TC_IMP_730 — MTTQ tỉnh tiếp nhận để trống cột U
- Kỳ vọng: Ghi nhận dòng được nhận hay bị từ chối.
- File: TC_IMP_730.xlsx
- Số dòng dữ liệu: 1
- Dòng đã ghi: ["1","QA-AUTOTEST Nguyễn Văn A","0912345678","vana@email.com","Xóm 3, Phường Thục Phán","Công nhân","Tiếp xúc cử tri (TXCT)","","2026-04-10","Ủy ban MTTQ Việt Nam Phường Thục Phán","LV00 - Chưa phân loại","QA-AUTOTEST TC_IMP_730 MTTQ tỉnh tiếp nhận để trống cột U","Cấp sổ đỏ trong 30 ngày","","","","Không","","Mới tiếp nhận","",""]
- Xem trước: Tổng 1 dòng — hợp lệ 1 — lỗi 0
- Thông báo: Đơn vị xử lý | STT	Trạng thái	Người gửi	Ngày tiếp nhận	Đơn vị xử lý	Lĩnh vực	Nội dung phản ánh/kiến nghị	Sẽ lưu	Thao tác | Công khai bảng điều khiển: Không · Công khai kết quả: Không | Trang công khai
- Lưu: Đã lưu 1 hồ sơ. Bỏ qua 0 dòng lỗi.
- Hồ sơ: [{"code":"KN-20261215-25D43DE7","status":"NEW","statusLabel":"Mới tiếp nhận","workflowStage":"B1","unit":"Ban dân chủ MTTQ tỉnh Cao Bằng","receivedAt":"2026-04-10T00:00:00Z","petitionResultIsPublic":false}]
- Dọn: {"deleted":1,"remain":0,"failed":[]}
- Bằng chứng: TC_IMP_730-xem-truoc.png

## TC_IMP_732 — Đã nộp lên HĐND tỉnh để trống cột U
- Kỳ vọng: Ghi nhận dòng được nhận hay bị từ chối.
- File: TC_IMP_732.xlsx
- Số dòng dữ liệu: 1
- Dòng đã ghi: ["1","QA-AUTOTEST Nguyễn Văn A","0912345678","vana@email.com","Xóm 3, Phường Thục Phán","Công nhân","Tiếp xúc cử tri (TXCT)","","2026-04-10","Ủy ban MTTQ Việt Nam Phường Thục Phán","LV00 - Chưa phân loại","QA-AUTOTEST TC_IMP_732 Đã nộp lên HĐND tỉnh để trống cột U","Cấp sổ đỏ trong 30 ngày","","","","Không","","Mới tiếp nhận","",""]
- Xem trước: Tổng 1 dòng — hợp lệ 1 — lỗi 0
- Thông báo: Đơn vị xử lý | STT	Trạng thái	Người gửi	Ngày tiếp nhận	Đơn vị xử lý	Lĩnh vực	Nội dung phản ánh/kiến nghị	Sẽ lưu	Thao tác | Công khai bảng điều khiển: Không · Công khai kết quả: Không | Trang công khai
- Lưu: Đã lưu 1 hồ sơ. Bỏ qua 0 dòng lỗi.
- Hồ sơ: [{"code":"KN-20261215-D280D91F","status":"NEW","statusLabel":"Mới tiếp nhận","workflowStage":"B1","unit":"Ban dân chủ MTTQ tỉnh Cao Bằng","receivedAt":"2026-04-10T00:00:00Z","petitionResultIsPublic":false}]
- Dọn: {"deleted":1,"remain":0,"failed":[]}
- Bằng chứng: TC_IMP_732-xem-truoc.png

## TC_IMP_733 — Đã trình UBND tỉnh để trống cột J
- Kỳ vọng: Ghi nhận dòng được nhận hay bị từ chối.
- File: TC_IMP_733.xlsx
- Số dòng dữ liệu: 1
- Dòng đã ghi: ["1","QA-AUTOTEST Nguyễn Văn A","0912345678","vana@email.com","Xóm 3, Phường Thục Phán","Công nhân","Tiếp xúc cử tri (TXCT)","","2026-04-10","trống.","LV00 - Chưa phân loại","QA-AUTOTEST TC_IMP_733 Đã trình UBND tỉnh để trống cột J","Cấp sổ đỏ trong 30 ngày","","","","Không","","Đã trình UBND tỉnh","",""]
- Xem trước: Tổng 1 dòng — hợp lệ 0 — lỗi 1
- Thông báo: Đơn vị xử lý | STT	Trạng thái	Người gửi	Ngày tiếp nhận	Đơn vị xử lý	Lĩnh vực	Nội dung phản ánh/kiến nghị	Sẽ lưu	Thao tác | Không tìm thấy đơn vị thụ lý | Trang công khai
- Lưu: nút Lưu vào hệ thống không bấm được
- Hồ sơ: []
- Dọn: {"deleted":0,"remain":0,"failed":[]}
- Bằng chứng: TC_IMP_733-xem-truoc.png

## TC_IMP_734 — Đã trình UBND tỉnh để trống cột U
- Kỳ vọng: Ghi nhận dòng được nhận hay bị từ chối.
- File: TC_IMP_734.xlsx
- Số dòng dữ liệu: 1
- Dòng đã ghi: ["1","QA-AUTOTEST Nguyễn Văn A","0912345678","vana@email.com","Xóm 3, Phường Thục Phán","Công nhân","Tiếp xúc cử tri (TXCT)","","2026-04-10","Ủy ban MTTQ Việt Nam Phường Thục Phán","LV00 - Chưa phân loại","QA-AUTOTEST TC_IMP_734 Đã trình UBND tỉnh để trống cột U","Cấp sổ đỏ trong 30 ngày","","","","Không","","Mới tiếp nhận","",""]
- Xem trước: Tổng 1 dòng — hợp lệ 1 — lỗi 0
- Thông báo: Đơn vị xử lý | STT	Trạng thái	Người gửi	Ngày tiếp nhận	Đơn vị xử lý	Lĩnh vực	Nội dung phản ánh/kiến nghị	Sẽ lưu	Thao tác | Công khai bảng điều khiển: Không · Công khai kết quả: Không | Trang công khai
- Lưu: Đã lưu 1 hồ sơ. Bỏ qua 0 dòng lỗi.
- Hồ sơ: [{"code":"KN-20261215-52373819","status":"NEW","statusLabel":"Mới tiếp nhận","workflowStage":"B1","unit":"Ban dân chủ MTTQ tỉnh Cao Bằng","receivedAt":"2026-04-10T00:00:00Z","petitionResultIsPublic":false}]
- Dọn: {"deleted":1,"remain":0,"failed":[]}
- Bằng chứng: TC_IMP_734-xem-truoc.png

## TC_IMP_735 — Đã giao sở/ngành để trống cột J
- Kỳ vọng: Ghi nhận dòng được nhận hay bị từ chối.
- File: TC_IMP_735.xlsx
- Số dòng dữ liệu: 1
- Dòng đã ghi: ["1","QA-AUTOTEST Nguyễn Văn A","0912345678","vana@email.com","Xóm 3, Phường Thục Phán","Công nhân","Tiếp xúc cử tri (TXCT)","","2026-04-10","trống. T=Sở Xây dựng.","LV00 - Chưa phân loại","QA-AUTOTEST TC_IMP_735 Đã giao sở/ngành để trống cột J","Cấp sổ đỏ trong 30 ngày","","","","Không","","Đã giao sở/ngành","Sở Xây dựng",""]
- Xem trước: Tổng 1 dòng — hợp lệ 0 — lỗi 1
- Thông báo: Đơn vị xử lý | STT	Trạng thái	Người gửi	Ngày tiếp nhận	Đơn vị xử lý	Lĩnh vực	Nội dung phản ánh/kiến nghị	Sẽ lưu	Thao tác | Không tìm thấy đơn vị thụ lý | Trang công khai
- Lưu: nút Lưu vào hệ thống không bấm được
- Hồ sơ: []
- Dọn: {"deleted":0,"remain":0,"failed":[]}
- Bằng chứng: TC_IMP_735-xem-truoc.png

## TC_IMP_736 — Đã giao sở/ngành để trống cột U
- Kỳ vọng: Ghi nhận dòng được nhận hay bị từ chối.
- File: TC_IMP_736.xlsx
- Số dòng dữ liệu: 1
- Dòng đã ghi: ["1","QA-AUTOTEST Nguyễn Văn A","0912345678","vana@email.com","Xóm 3, Phường Thục Phán","Công nhân","Tiếp xúc cử tri (TXCT)","","2026-04-10","Ủy ban MTTQ Việt Nam Phường Thục Phán","LV00 - Chưa phân loại","QA-AUTOTEST TC_IMP_736 Đã giao sở/ngành để trống cột U","Cấp sổ đỏ trong 30 ngày","","","","Không","","Mới tiếp nhận","Sở Xây dựng.",""]
- Xem trước: Tổng 1 dòng — hợp lệ 0 — lỗi 1
- Thông báo: Đơn vị xử lý | STT	Trạng thái	Người gửi	Ngày tiếp nhận	Đơn vị xử lý	Lĩnh vực	Nội dung phản ánh/kiến nghị	Sẽ lưu	Thao tác | Không tìm thấy đơn vị xử lý chính: Sở Xây dựng. | Trang công khai
- Lưu: nút Lưu vào hệ thống không bấm được
- Hồ sơ: []
- Dọn: {"deleted":0,"remain":0,"failed":[]}
- Bằng chứng: TC_IMP_736-xem-truoc.png

## TC_IMP_737 — Đã trình trung ương để trống cột J
- Kỳ vọng: Ghi nhận dòng được nhận hay bị từ chối.
- File: TC_IMP_737.xlsx
- Số dòng dữ liệu: 1
- Dòng đã ghi: ["1","QA-AUTOTEST Nguyễn Văn A","0912345678","vana@email.com","Xóm 3, Phường Thục Phán","Công nhân","Tiếp xúc cử tri (TXCT)","","2026-04-10","trống.","LV00 - Chưa phân loại","QA-AUTOTEST TC_IMP_737 Đã trình trung ương để trống cột J","Cấp sổ đỏ trong 30 ngày","","","","Không","","Đã trình trung ương","",""]
- Xem trước: Tổng 1 dòng — hợp lệ 0 — lỗi 1
- Thông báo: Đơn vị xử lý | STT	Trạng thái	Người gửi	Ngày tiếp nhận	Đơn vị xử lý	Lĩnh vực	Nội dung phản ánh/kiến nghị	Sẽ lưu	Thao tác | Không tìm thấy đơn vị thụ lý | Trang công khai
- Lưu: nút Lưu vào hệ thống không bấm được
- Hồ sơ: []
- Dọn: {"deleted":0,"remain":0,"failed":[]}
- Bằng chứng: TC_IMP_737-xem-truoc.png

## TC_IMP_738 — Đã trình trung ương để trống cột U
- Kỳ vọng: Ghi nhận dòng được nhận hay bị từ chối.
- File: TC_IMP_738.xlsx
- Số dòng dữ liệu: 1
- Dòng đã ghi: ["1","QA-AUTOTEST Nguyễn Văn A","0912345678","vana@email.com","Xóm 3, Phường Thục Phán","Công nhân","Tiếp xúc cử tri (TXCT)","","2026-04-10","Ủy ban MTTQ Việt Nam Phường Thục Phán","LV00 - Chưa phân loại","QA-AUTOTEST TC_IMP_738 Đã trình trung ương để trống cột U","Cấp sổ đỏ trong 30 ngày","","","","Không","","Mới tiếp nhận","",""]
- Xem trước: Tổng 1 dòng — hợp lệ 1 — lỗi 0
- Thông báo: Đơn vị xử lý | STT	Trạng thái	Người gửi	Ngày tiếp nhận	Đơn vị xử lý	Lĩnh vực	Nội dung phản ánh/kiến nghị	Sẽ lưu	Thao tác | Công khai bảng điều khiển: Không · Công khai kết quả: Không | Trang công khai
- Lưu: Đã lưu 1 hồ sơ. Bỏ qua 0 dòng lỗi.
- Hồ sơ: [{"code":"KN-20261215-98557DAF","status":"NEW","statusLabel":"Mới tiếp nhận","workflowStage":"B1","unit":"Ban dân chủ MTTQ tỉnh Cao Bằng","receivedAt":"2026-04-10T00:00:00Z","petitionResultIsPublic":false}]
- Dọn: {"deleted":1,"remain":0,"failed":[]}
- Bằng chứng: TC_IMP_738-xem-truoc.png

## TC_IMP_740 — Đang xử lý tại xã/phường để trống xã/phường thụ lý
- Kỳ vọng: Ghi nhận dòng được nhận hay bị từ chối.
- File: TC_IMP_740.xlsx
- Số dòng dữ liệu: 1
- Dòng đã ghi: ["1","QA-AUTOTEST Nguyễn Văn A","0912345678","vana@email.com","Xóm 3, Phường Thục Phán","Công nhân","Tiếp xúc cử tri (TXCT)","","2026-04-10","trống.","LV00 - Chưa phân loại","QA-AUTOTEST TC_IMP_740 Đang xử lý tại xã/phường để trống xã/phường thụ lý","Cấp sổ đỏ trong 30 ngày","","","","Không","","Đang xử lý tại xã/phường","",""]
- Xem trước: Tổng 1 dòng — hợp lệ 0 — lỗi 1
- Thông báo: Đơn vị xử lý | STT	Trạng thái	Người gửi	Ngày tiếp nhận	Đơn vị xử lý	Lĩnh vực	Nội dung phản ánh/kiến nghị	Sẽ lưu	Thao tác | Không tìm thấy đơn vị thụ lý | Trang công khai
- Lưu: nút Lưu vào hệ thống không bấm được
- Hồ sơ: []
- Dọn: {"deleted":0,"remain":0,"failed":[]}
- Bằng chứng: TC_IMP_740-xem-truoc.png

## TC_IMP_766 — Dữ liệu sau import của tình trạng Đang xử lý tại xã/phường
- Kỳ vọng: Ghi nhận ba thông tin trên. Chưa đối chiếu đạt/không đạt.
- File: TC_IMP_766.xlsx
- Số dòng dữ liệu: 1
- Dòng đã ghi: ["1","QA-AUTOTEST Nguyễn Văn A","0912345678","vana@email.com","Xóm 3, Phường Thục Phán","Công nhân","Tiếp xúc cử tri (TXCT)","","2026-04-10","Ủy ban MTTQ Việt Nam Phường Thục Phán","LV00 - Chưa phân loại","QA-AUTOTEST TC_IMP_766 Sau import Đang xử lý tại xã/phường","Cấp sổ đỏ trong 30 ngày","","","","Không","","Đang xử lý tại xã/phường","",""]
- Xem trước: Tổng 1 dòng — hợp lệ 1 — lỗi 0
- Thông báo: Đơn vị xử lý | STT	Trạng thái	Người gửi	Ngày tiếp nhận	Đơn vị xử lý	Lĩnh vực	Nội dung phản ánh/kiến nghị	Sẽ lưu	Thao tác | Công khai bảng điều khiển: Có · Công khai kết quả: Không | Trang công khai
- Lưu: Đã lưu 1 hồ sơ. Bỏ qua 0 dòng lỗi.
- Hồ sơ: [{"code":"KN-20261215-5BF5F371","status":"ASSIGNED_UBND","statusLabel":"UBND tiếp nhận/giao xử lý","workflowStage":"B4","unit":"UBND Phường Thục Phán","receivedAt":"2026-04-10T00:00:00Z","petitionResultIsPublic":false}]
- Chi tiết: HTTP 200; Phân loại hồ sơ | Đơn vị đang xử lý | UBND Phường Thục Phán | UBND xã tiếp nhận xử lý | UBND tiếp nhận/giao xử lý | Chưa phân loại | QA-AUTOTEST TC_IMP_766 Sau import Đang xử lý tại xã/phường | HĐND xã/phường — chuyển UBND xã/phường | HĐND Phường Thục Phán → UBND Phường Thục Phán | Bước hiện tại UBND xã tiếp nhận xử lý | Quay lại phân loại HĐND | Chuyển lên UBND tỉnh
- Dọn: {"deleted":1,"remain":0,"failed":[]}
- Bằng chứng: TC_IMP_766-xem-truoc.png

## TC_IMP_767 — Dữ liệu sau import của tình trạng Đã giải quyết tại xã/phường
- Kỳ vọng: Ghi nhận ba thông tin trên. Chưa đối chiếu đạt/không đạt.
- File: TC_IMP_767.xlsx
- Số dòng dữ liệu: 1
- Dòng đã ghi: ["1","QA-AUTOTEST Nguyễn Văn A","0912345678","vana@email.com","Xóm 3, Phường Thục Phán","Công nhân","Tiếp xúc cử tri (TXCT)","","2026-04-10","Ủy ban MTTQ Việt Nam Phường Thục Phán","LV00 - Chưa phân loại","QA-AUTOTEST TC_IMP_767 Sau import Đã giải quyết tại xã/phường","Cấp sổ đỏ trong 30 ngày","Nội dung kết quả","QĐ số 12/2026","2026-05-10","Không","","Đã giải quyết tại xã/phường","Ủy ban MTTQ Việt Nam Phường Thục Phán",""]
- Xem trước: Tổng 1 dòng — hợp lệ 1 — lỗi 0
- Thông báo: Đơn vị xử lý | STT	Trạng thái	Người gửi	Ngày tiếp nhận	Đơn vị xử lý	Lĩnh vực	Nội dung phản ánh/kiến nghị	Sẽ lưu	Thao tác | Đã điều chỉnh bước theo đơn vị xử lý chính (MTTQ / HĐND / UBND / sở-ngành) | Công khai kết quả tại MTTQ xã | Quy trình cấp xã / phường · Đã xử lý, chờ công khai | Công khai bảng điều khiển: Có · Công khai kết quả: Không | Trang công khai
- Lưu: Đã lưu 1 hồ sơ. Bỏ qua 0 dòng lỗi.
- Hồ sơ: [{"code":"KN-20261215-E2391C2A","status":"PUBLIC_DONE","statusLabel":"Đã xử lý, chờ công khai","workflowStage":"B5M","unit":"Ủy ban MTTQ Việt Nam Phường Thục Phán","receivedAt":"2026-04-10T00:00:00Z","petitionResultIsPublic":false}]
- Chi tiết: HTTP 200; Phân loại hồ sơ | Đơn vị đang xử lý | Chưa phân loại
- Dọn: {"deleted":1,"remain":0,"failed":[]}
- Bằng chứng: TC_IMP_767-xem-truoc.png

## TC_IMP_768 — Dữ liệu sau import của tình trạng MTTQ tỉnh tiếp nhận
- Kỳ vọng: Ghi nhận ba thông tin trên. Chưa đối chiếu đạt/không đạt.
- File: TC_IMP_768.xlsx
- Số dòng dữ liệu: 1
- Dòng đã ghi: ["1","QA-AUTOTEST Nguyễn Văn A","0912345678","vana@email.com","Xóm 3, Phường Thục Phán","Công nhân","Tiếp xúc cử tri (TXCT)","","2026-04-10","Ủy ban MTTQ Việt Nam Phường Thục Phán","LV00 - Chưa phân loại","QA-AUTOTEST TC_IMP_768 Sau import MTTQ tỉnh tiếp nhận","Cấp sổ đỏ trong 30 ngày","","","","Không","","MTTQ tỉnh tiếp nhận","",""]
- Xem trước: Tổng 1 dòng — hợp lệ 1 — lỗi 0
- Thông báo: Đơn vị xử lý | STT	Trạng thái	Người gửi	Ngày tiếp nhận	Đơn vị xử lý	Lĩnh vực	Nội dung phản ánh/kiến nghị	Sẽ lưu	Thao tác | Công khai bảng điều khiển: Có · Công khai kết quả: Không | Trang công khai
- Lưu: Đã lưu 1 hồ sơ. Bỏ qua 0 dòng lỗi.
- Hồ sơ: [{"code":"KN-20261215-29300A9A","status":"NEW","statusLabel":"Mới tiếp nhận","workflowStage":"B2","unit":"Ủy ban MTTQ Việt Nam tỉnh Cao Bằng","receivedAt":"2026-04-10T00:00:00Z","petitionResultIsPublic":false}]
- Chi tiết: HTTP 200; Phân loại hồ sơ | Đơn vị đang xử lý | Phân loại tại MTTQ tỉnh | Mới tiếp nhận | Chưa phân loại | Bước hiện tại Phân loại tại MTTQ tỉnh
- Dọn: {"deleted":1,"remain":0,"failed":[]}
- Bằng chứng: TC_IMP_768-xem-truoc.png

## TC_IMP_769 — Dữ liệu sau import của tình trạng Đã nộp lên HĐND tỉnh
- Kỳ vọng: Ghi nhận ba thông tin trên. Chưa đối chiếu đạt/không đạt.
- File: TC_IMP_769.xlsx
- Số dòng dữ liệu: 1
- Dòng đã ghi: ["1","QA-AUTOTEST Nguyễn Văn A","0912345678","vana@email.com","Xóm 3, Phường Thục Phán","Công nhân","Tiếp xúc cử tri (TXCT)","","2026-04-10","Ủy ban MTTQ Việt Nam Phường Thục Phán","LV00 - Chưa phân loại","QA-AUTOTEST TC_IMP_769 Sau import Đã nộp lên HĐND tỉnh","Cấp sổ đỏ trong 30 ngày","","","","Không","","Đã nộp lên HĐND tỉnh","",""]
- Xem trước: Tổng 1 dòng — hợp lệ 1 — lỗi 0
- Thông báo: Đơn vị xử lý | STT	Trạng thái	Người gửi	Ngày tiếp nhận	Đơn vị xử lý	Lĩnh vực	Nội dung phản ánh/kiến nghị	Sẽ lưu	Thao tác | Công khai bảng điều khiển: Có · Công khai kết quả: Không | Trang công khai
- Lưu: Đã lưu 1 hồ sơ. Bỏ qua 0 dòng lỗi.
- Hồ sơ: [{"code":"KN-20261215-002161C5","status":"CLASSIFIED_MTTQ","statusLabel":"MTTQ đã phân loại","workflowStage":"B3","unit":"HĐND tỉnh Cao Bằng","receivedAt":"2026-04-10T00:00:00Z","petitionResultIsPublic":false}]
- Chi tiết: HTTP 200; Phân loại hồ sơ | Đơn vị đang xử lý | Phân loại tại HĐND tỉnh | MTTQ đã phân loại | Chưa phân loại | Bước hiện tại Phân loại tại HĐND tỉnh | Quay lại phân loại MTTQ | Chuyển UBND tỉnh | Trình Trung ương
- Dọn: {"deleted":1,"remain":0,"failed":[]}
- Bằng chứng: TC_IMP_769-xem-truoc.png

## TC_IMP_770 — Dữ liệu sau import của tình trạng Đã trình UBND tỉnh
- Kỳ vọng: Ghi nhận ba thông tin trên. Chưa đối chiếu đạt/không đạt.
- File: TC_IMP_770.xlsx
- Số dòng dữ liệu: 1
- Dòng đã ghi: ["1","QA-AUTOTEST Nguyễn Văn A","0912345678","vana@email.com","Xóm 3, Phường Thục Phán","Công nhân","Tiếp xúc cử tri (TXCT)","","2026-04-10","Ủy ban MTTQ Việt Nam Phường Thục Phán","LV00 - Chưa phân loại","QA-AUTOTEST TC_IMP_770 Sau import Đã trình UBND tỉnh","Cấp sổ đỏ trong 30 ngày","","","","Không","","Đã trình UBND tỉnh","",""]
- Xem trước: Tổng 1 dòng — hợp lệ 1 — lỗi 0
- Thông báo: Đơn vị xử lý | STT	Trạng thái	Người gửi	Ngày tiếp nhận	Đơn vị xử lý	Lĩnh vực	Nội dung phản ánh/kiến nghị	Sẽ lưu	Thao tác | Công khai bảng điều khiển: Có · Công khai kết quả: Không | Trang công khai
- Lưu: Đã lưu 1 hồ sơ. Bỏ qua 0 dòng lỗi.
- Hồ sơ: [{"code":"KN-20261215-A9A08DFA","status":"CLASSIFIED_HDND","statusLabel":"HĐND đã phân loại","workflowStage":"B4","unit":"UBND tỉnh Cao Bằng","receivedAt":"2026-04-10T00:00:00Z","petitionResultIsPublic":false}]
- Chi tiết: HTTP 200; Phân loại hồ sơ | Đơn vị đang xử lý | UBND tỉnh Cao Bằng | Tiếp nhận và giao xử lý tại UBND tỉnh | HĐND đã phân loại | Chưa phân loại | QA-AUTOTEST TC_IMP_770 Sau import Đã trình UBND tỉnh | HĐND tỉnh — chuyển UBND tỉnh | HĐND tỉnh Cao Bằng → UBND tỉnh Cao Bằng | Bước hiện tại Tiếp nhận và giao xử lý tại UBND tỉnh | Quay lại phân loại HĐND | Giao sở/ngành
- Dọn: {"deleted":1,"remain":0,"failed":[]}
- Bằng chứng: TC_IMP_770-xem-truoc.png

## TC_IMP_771 — Dữ liệu sau import của tình trạng Đã giao sở/ngành
- Kỳ vọng: Ghi nhận ba thông tin trên. Chưa đối chiếu đạt/không đạt.
- File: TC_IMP_771.xlsx
- Số dòng dữ liệu: 1
- Dòng đã ghi: ["1","QA-AUTOTEST Nguyễn Văn A","0912345678","vana@email.com","Xóm 3, Phường Thục Phán","Công nhân","Tiếp xúc cử tri (TXCT)","","2026-04-10","Ủy ban MTTQ Việt Nam Phường Thục Phán","LV00 - Chưa phân loại","QA-AUTOTEST TC_IMP_771 Sau import Đã giao sở/ngành","Cấp sổ đỏ trong 30 ngày","","","","Không","","Đã giao sở/ngành","Sở Xây dựng",""]
- Xem trước: Tổng 1 dòng — hợp lệ 1 — lỗi 0
- Thông báo: Đơn vị xử lý | STT	Trạng thái	Người gửi	Ngày tiếp nhận	Đơn vị xử lý	Lĩnh vực	Nội dung phản ánh/kiến nghị	Sẽ lưu	Thao tác | Công khai bảng điều khiển: Có · Công khai kết quả: Không | Trang công khai
- Lưu: Đã lưu 1 hồ sơ. Bỏ qua 0 dòng lỗi.
- Hồ sơ: [{"code":"KN-20261215-67D84C1A","status":"IN_PROGRESS","statusLabel":"Đang xử lý","workflowStage":"B5","unit":"Sở Xây dựng","receivedAt":"2026-04-10T00:00:00Z","petitionResultIsPublic":false}]
- Chi tiết: HTTP 200; Phân loại hồ sơ | Đơn vị đang xử lý | Sở Xây dựng | Sở ban ngành thẩm định, xử lý, gửi kết quả | Đang xử lý | Chưa phân loại | QA-AUTOTEST TC_IMP_771 Sau import Đã giao sở/ngành | HĐND tỉnh — chuyển UBND tỉnh | HĐND tỉnh Cao Bằng → UBND tỉnh Cao Bằng xử lý chính | UBND tỉnh — chuyển Sở Xây dựng xử lý chính | UBND tỉnh Cao Bằng → Sở Xây dựng xử lý chính | Bước hiện tại Sở ban ngành thẩm định, xử lý, gửi kết quả
- Dọn: {"deleted":1,"remain":0,"failed":[]}
- Bằng chứng: TC_IMP_771-xem-truoc.png

## TC_IMP_772 — Dữ liệu sau import của tình trạng Đã trình trung ương
- Kỳ vọng: Ghi nhận ba thông tin trên. Chưa đối chiếu đạt/không đạt.
- File: TC_IMP_772.xlsx
- Số dòng dữ liệu: 1
- Dòng đã ghi: ["1","QA-AUTOTEST Nguyễn Văn A","0912345678","vana@email.com","Xóm 3, Phường Thục Phán","Công nhân","Tiếp xúc cử tri (TXCT)","","2026-04-10","Ủy ban MTTQ Việt Nam Phường Thục Phán","LV00 - Chưa phân loại","QA-AUTOTEST TC_IMP_772 Sau import Đã trình trung ương","Cấp sổ đỏ trong 30 ngày","","","","Không","","Đã trình trung ương","",""]
- Xem trước: Tổng 1 dòng — hợp lệ 1 — lỗi 0
- Thông báo: Đơn vị xử lý | STT	Trạng thái	Người gửi	Ngày tiếp nhận	Đơn vị xử lý	Lĩnh vực	Nội dung phản ánh/kiến nghị	Sẽ lưu	Thao tác | Công khai bảng điều khiển: Có · Công khai kết quả: Không | Trang công khai
- Lưu: Đã lưu 1 hồ sơ. Bỏ qua 0 dòng lỗi.
- Hồ sơ: [{"code":"KN-20261215-F74B644E","status":"CENTRAL_FOLLOWING","statusLabel":"Theo dõi Trung ương","workflowStage":"B6","unit":"HĐND tỉnh Cao Bằng","receivedAt":"2026-04-10T00:00:00Z","petitionResultIsPublic":false}]
- Chi tiết: HTTP 200; KN-20261215-F74B644E | Phân loại hồ sơ | Đơn vị đang xử lý | Chuyển Trung ương | Theo dõi Trung ương | Chưa phân loại | QA-AUTOTEST TC_IMP_772 Sau import Đã trình trung ương | HĐND tỉnh — Trình Trung ương | Bước hiện tại Chuyển Trung ương | Quay lại phân loại HĐND
- Dọn: {"deleted":1,"remain":0,"failed":[]}
- Bằng chứng: TC_IMP_772-xem-truoc.png

## TC_IMP_775 — Công khai Dashboard = Có với Đã giải quyết tại xã/phường
- Kỳ vọng: Ghi nhận hồ sơ có hiện trên Dashboard công khai hay không.
- File: TC_IMP_775.xlsx
- Số dòng dữ liệu: 1
- Dòng đã ghi: ["1","QA-AUTOTEST Nguyễn Văn A","0912345678","vana@email.com","Xóm 3, Phường Thục Phán","Công nhân","Tiếp xúc cử tri (TXCT)","","2026-04-10","Ủy ban MTTQ Việt Nam Phường Thục Phán","LV00 - Chưa phân loại","QA-AUTOTEST TC_IMP_775 Dashboard Đã giải quyết tại xã/phường","Cấp sổ đỏ trong 30 ngày","Nội dung kết quả","QĐ số 12/2026","2026-05-10","Có","","Đã giải quyết tại xã/phường","Ủy ban MTTQ Việt Nam Phường Thục Phán",""]
- Xem trước: Tổng 1 dòng — hợp lệ 1 — lỗi 0
- Thông báo: Đơn vị xử lý | STT	Trạng thái	Người gửi	Ngày tiếp nhận	Đơn vị xử lý	Lĩnh vực	Nội dung phản ánh/kiến nghị	Sẽ lưu	Thao tác | Đã điều chỉnh bước theo đơn vị xử lý chính (MTTQ / HĐND / UBND / sở-ngành) | Công khai kết quả tại MTTQ xã | Quy trình cấp xã / phường · Đã công khai kết quả | Công khai bảng điều khiển: Có · Công khai kết quả: Có | Trang công khai
- Lưu: Đã lưu 1 hồ sơ. Bỏ qua 0 dòng lỗi.
- Hồ sơ: [{"code":"KN-20261215-9131C19A","status":"PUBLISHED","statusLabel":"Đã công khai kết quả","workflowStage":"B5M","unit":"Ủy ban MTTQ Việt Nam Phường Thục Phán","receivedAt":"2026-04-10T00:00:00Z","petitionResultIsPublic":true}]
- Chi tiết: HTTP 200; Phân loại hồ sơ | Đơn vị đang xử lý | Đã công khai kết quả | Chưa phân loại
- Dashboard API: HTTP 200; hit=true; trang chủ chứa mã case=false
- Dọn: {"deleted":1,"remain":0,"failed":[]}
- Bằng chứng: TC_IMP_775-xem-truoc.png

## TC_IMP_776 — Công khai Dashboard = Có với Đã trình trung ương
- Kỳ vọng: Ghi nhận hồ sơ có hiện trên Dashboard công khai hay không.
- File: TC_IMP_776.xlsx
- Số dòng dữ liệu: 1
- Dòng đã ghi: ["1","QA-AUTOTEST Nguyễn Văn A","0912345678","vana@email.com","Xóm 3, Phường Thục Phán","Công nhân","Tiếp xúc cử tri (TXCT)","","2026-04-10","Ủy ban MTTQ Việt Nam Phường Thục Phán","LV00 - Chưa phân loại","QA-AUTOTEST TC_IMP_776 Dashboard Đã trình trung ương","Cấp sổ đỏ trong 30 ngày","","","","Có","","Đã trình trung ương","",""]
- Xem trước: Tổng 1 dòng — hợp lệ 1 — lỗi 0
- Thông báo: Đơn vị xử lý | STT	Trạng thái	Người gửi	Ngày tiếp nhận	Đơn vị xử lý	Lĩnh vực	Nội dung phản ánh/kiến nghị	Sẽ lưu	Thao tác | Công khai bảng điều khiển: Có · Công khai kết quả: Không | Trang công khai
- Lưu: Đã lưu 1 hồ sơ. Bỏ qua 0 dòng lỗi.
- Hồ sơ: [{"code":"KN-20261215-2BDDC384","status":"CENTRAL_FOLLOWING","statusLabel":"Theo dõi Trung ương","workflowStage":"B6","unit":"HĐND tỉnh Cao Bằng","receivedAt":"2026-04-10T00:00:00Z","petitionResultIsPublic":false}]
- Chi tiết: HTTP 200; Phân loại hồ sơ | Đơn vị đang xử lý | Chuyển Trung ương | Theo dõi Trung ương | Chưa phân loại | QA-AUTOTEST TC_IMP_776 Dashboard Đã trình trung ương | HĐND tỉnh — Trình Trung ương | Bước hiện tại Chuyển Trung ương | Quay lại phân loại HĐND
- Dashboard API: HTTP 200; hit=true; trang chủ chứa mã case=false
- Dọn: {"deleted":1,"remain":0,"failed":[]}
- Bằng chứng: TC_IMP_776-xem-truoc.png
