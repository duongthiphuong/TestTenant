# Quyết định QA đợt xác nhận thứ tám — import Excel

- URL đã bắn vào: https://ubmattran-caobang.ddns.net
- Ngày QA xác nhận: 15/12/2026
- Tài khoản: admin

| Mục | Case | Quyết định QA | Ghi nhận |
|---|---|---|---|
| 1 | TC_IMP_703 | PASS | QA trả lời «ok» ngày 15/12/2026. Tình trạng «MTTQ tỉnh tiếp nhận». Xem trước hợp lệ 1. Preview «Sẽ lưu»: «Phân loại tại MTTQ tỉnh», trạng thái «Mới tiếp nhận». Lưu `KN-20261211-B22B39E4`. Sau lưu: «Mới tiếp nhận», bước B2. Đã dọn, remain=0. Ảnh `20261211-W7/TC_IMP_703-xem-truoc.png`. |
| 2 | TC_IMP_704 | PASS | QA trả lời «ok» ngày 15/12/2026. Tình trạng «Đã nộp lên HĐND tỉnh». Xem trước hợp lệ 1. Preview «Sẽ lưu»: «Phân loại tại HĐND tỉnh», trạng thái «MTTQ đã phân loại». Lưu `KN-20261211-72682981`. Sau lưu: `CLASSIFIED_MTTQ`, bước B3. Đã dọn, remain=0. Ảnh `20261211-W7/TC_IMP_704-xem-truoc.png`. |
| 3 | TC_IMP_705 | PASS | QA trả lời «ok» ngày 15/12/2026. Tình trạng «Đã trình UBND tỉnh». Xem trước hợp lệ 1. Preview «Sẽ lưu»: «Tiếp nhận và giao xử lý tại UBND tỉnh», trạng thái «HĐND đã phân loại». Lưu `KN-20261211-1521C49A`. Sau lưu: `CLASSIFIED_HDND`, bước B4. Đã dọn, remain=0. Ảnh `20261211-W7/TC_IMP_705-xem-truoc.png`. |
| 4 | TC_IMP_707 | PASS | QA trả lời «ok» ngày 15/12/2026. Tình trạng «Đã trình trung ương». Xem trước hợp lệ 1. Preview «Sẽ lưu»: «Chuyển Trung ương», trạng thái «Theo dõi Trung ương». Lưu `KN-20261211-129681E3`. Sau lưu: `CENTRAL_FOLLOWING`, bước B6. Đã dọn, remain=0. Ảnh `20261211-W7/TC_IMP_707-xem-truoc.png`. |
| 5 | TC_IMP_361 | PASS | QA trả lời «ok» ngày 15/12/2026. Tình trạng «Mới tiếp nhận». Xem trước hợp lệ 1, nghi trùng 1 với `KN-20261125-A3ED1B17`. Preview «Sẽ lưu»: bước Ban dân chủ MTTQ tỉnh. Lưu `KN-20261211-0E76B64A`. Sau lưu: «Mới tiếp nhận», bước B1. Đã dọn, remain=0. Ảnh `20261211-W6/TC_IMP_361-xem-truoc.png`. |
| 6 | TC_IMP_362 | PASS | QA chốt PASS ngày 15/12/2026. Lý do QA: lỗi đã bị reject; CreateManual cũng ghi cùng luật. Tình trạng «Đang xử lý tại xã/phường». File để trống đơn vị xử lý chính. Xem trước hợp lệ 1. Lưu `KN-20261211-84D6566E`. Sau lưu `ASSIGNED_UBND`, bước B4. Đã dọn, remain=0. Luật D-37: tình trạng này được để trống đơn vị xử lý chính; hệ thống gán theo cấp/địa bàn. Ảnh `20261211-W6/TC_IMP_362-xem-truoc.png` · `TC_IMP_362-luu.png`. Khảo sát CreateManual: `20261215-khao-sat-createmanual-tinhtrang/01-createmanual.png`. |
| 7 | TC_IMP_364 | PASS | QA trả lời «ok» ngày 15/12/2026. Tình trạng «MTTQ tỉnh tiếp nhận». Xem trước hợp lệ 1. Preview «Sẽ lưu»: «Phân loại tại MTTQ tỉnh». Lưu `KN-20261211-CDBDC525`. Sau lưu: «Mới tiếp nhận», bước B2. Đã dọn, remain=0. Ảnh `20261211-W6/TC_IMP_364-xem-truoc.png`. |
| 8 | TC_IMP_365 | PASS | QA trả lời «ok» ngày 15/12/2026. Tình trạng «Đã nộp lên HĐND tỉnh». Xem trước hợp lệ 1. Preview «Sẽ lưu»: «Phân loại tại HĐND tỉnh». Lưu `KN-20261211-BBC2D3DB`. Sau lưu: «MTTQ đã phân loại», bước B3. Đã dọn, remain=0. Ảnh `20261211-W6/TC_IMP_365-xem-truoc.png`. |
| 9 | TC_IMP_366 | PASS | QA trả lời «ok» ngày 15/12/2026 sau khi được hỏi mục 9 PASS không. Tình trạng «Đã trình UBND tỉnh». Xem trước hợp lệ 1. Preview «Sẽ lưu»: «Tiếp nhận và giao xử lý tại UBND tỉnh», trạng thái «HĐND đã phân loại». Lưu `KN-20261211-7B8DAFF5`. Sau lưu: «HĐND đã phân loại», bước B4. Đã dọn, remain=0. Ảnh `20261211-W6/TC_IMP_366-xem-truoc.png`. |
| 10 | TC_IMP_367 | PASS | QA trả lời «ôk» ngày 15/12/2026. Tình trạng «Đã giao sở/ngành». File có đơn vị xử lý chính «Sở Xây dựng». Preview «Sẽ lưu»: «Sở ban ngành thẩm định, xử lý, gửi kết quả». Lưu `KN-20261211-87B2BA5F`. Sau lưu: `IN_PROGRESS` «Đang xử lý», bước B5. Đã dọn, remain=0. Ảnh `20261211-W6/TC_IMP_367-xem-truoc.png`. |

Cùng câu «ok» ngày 15/12/2026, QA đồng ý gỡ L-81 và L-94 khỏi sổ lỗi, ghi `not-a-bug.md` theo D-37. ADO #9200 và #9241 chưa chuyển trạng thái trong lượt này.
