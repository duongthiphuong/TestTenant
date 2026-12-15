# Quyết định QA đợt xác nhận thứ mười — import Excel

- URL đã bắn vào: https://ubmattran-caobang.ddns.net
- Ngày QA xác nhận: 15/12/2026
- Tài khoản: admin
- Bằng chứng đo: `20261215-mot-dong-con-lai/` (346–348, 661, 676, 766–772, 775–776) · `20261215-mot-dong-con-lai-lan2/` (711–714, 719–722, 725–730, 732–738, 740; đối chiếu dashboard 775–776)

| Mục | Case | Quyết định QA | Ghi nhận |
|---|---|---|---|
| 1 | TC_IMP_346 | PASS | QA: «1,2 pass». Ngày nộp = ngày tiếp nhận 2026-05-10. Xem trước hợp lệ 1. Lưu `KN-20261215-52EC4E11`. «Đã xử lý, chờ công khai», B5M. remain=0. |
| 2 | TC_IMP_347 | PASS | QA: «1,2 pass». Ngày nộp 2026-05-11 sau ngày tiếp nhận. Xem trước hợp lệ 1. Lưu `KN-20261215-26D89D5C`. «Đã xử lý, chờ công khai», B5M. remain=0. |
| 3 | TC_IMP_348 | BUG → L-95 | QA: «3. bug». Ngày nộp 2026-12-31, ngày tiếp nhận 2026-04-10. Xem trước hợp lệ 1. Lưu `KN-20261215-8339208B`. Không từ chối ngày nộp tương lai. |
| 4 | TC_IMP_661 | PASS | QA: «4.pass». Lĩnh vực «CHƯA PHÂN LOẠI» → lưới «Chưa phân loại». Lưu `KN-20261215-9B35EF76`. «Mới tiếp nhận», B1. remain=0. |
| 5 | TC_IMP_676 | PASS | QA: mẫu không còn «a - a»/«aaa - aaa»; còn trong danh sách lĩnh vực đang hoạt động thì xóa là được. Sheet DanhMuc: a-a=false, aaa-aaa=false. Ảnh `TC_IMP_676.png`. |
| 6 | TC_IMP_711 | PASS | QA: «còn lại pass». Thiếu N và O → lỗi «Tình trạng đã giải quyết bắt buộc có nội dung kết quả/trả lời». Không lưu. |
| 7 | TC_IMP_712 | PASS | QA: «còn lại pass». Thiếu N và P → cùng thông báo bắt buộc. Không lưu. |
| 8 | TC_IMP_713 | PASS | QA: «còn lại pass». Có N, thiếu O và P. Xem trước hợp lệ 1. Lưu `KN-20261215-904F412D`. B5M. remain=0. |
| 9 | TC_IMP_714 | PASS | QA: «còn lại pass». Thiếu N, O và P → lỗi bắt buộc nội dung kết quả. Không lưu. |
| 10 | TC_IMP_719 | PASS | QA: «còn lại pass». «Đã trình UBND tỉnh», đơn vị UBND tỉnh Cao Bằng. Lưu `KN-20261215-3E81575E`. B4. remain=0. |
| 11 | TC_IMP_720 | PASS | QA: «còn lại pass». «Đã trình trung ương», trống đơn vị xử lý chính. Lưu `KN-20261215-E84F1FE9`. B6. remain=0. |
| 12 | TC_IMP_721 | PASS | QA: «còn lại pass». «Đã trình trung ương» + UBND tỉnh → lỗi yêu cầu đơn vị khối HĐND. Không lưu. |
| 13 | TC_IMP_722 | PASS | QA: «còn lại pass». «Đã nộp lên HĐND tỉnh», trống đơn vị. Lưu `KN-20261215-CE01BA58`. B3. remain=0. |
| 14 | TC_IMP_725 | PASS | QA: «còn lại pass». «Đang xử lý tại xã/phường», trống J → «Thiếu xã/phường thụ lý». Không lưu. |
| 15 | TC_IMP_726 | PASS | QA: «còn lại pass». Trống U. Lưu `KN-20261215-3D8FF852`. B4. remain=0. |
| 16 | TC_IMP_727 | PASS | QA: «còn lại pass». «Đã giải quyết…», trống J → thiếu xã/phường thụ lý. Không lưu. |
| 17 | TC_IMP_728 | PASS | QA: «còn lại pass». Trống U. Lưu `KN-20261215-C20B1F26`. B5M. remain=0. |
| 18 | TC_IMP_729 | PASS | QA: «còn lại pass». «MTTQ tỉnh tiếp nhận», trống J. Lưu `KN-20261215-B0A5C595`. B2. remain=0. |
| 19 | TC_IMP_730 | PASS | QA: «còn lại pass». Trống U. Lưu `KN-20261215-13F16AC9`. B2. remain=0. |
| 20 | TC_IMP_732 | PASS | QA: «còn lại pass». «Đã nộp lên HĐND tỉnh», trống U. Lưu `KN-20261215-99C16C02`. B3. remain=0. |
| 21 | TC_IMP_733 | PASS | QA: «còn lại pass». «Đã trình UBND tỉnh», trống J. Lưu `KN-20261215-773111AB`. B4. remain=0. |
| 22 | TC_IMP_734 | PASS | QA: «còn lại pass». Trống U. Lưu `KN-20261215-E49EBEDB`. B4. remain=0. |
| 23 | TC_IMP_735 | PASS | QA: «còn lại pass». «Đã giao sở/ngành», trống J, đơn vị Sở Xây dựng. Lưu `KN-20261215-CE67260A`. B5. remain=0. |
| 24 | TC_IMP_736 | PASS | QA: «còn lại pass». Trống U. Lưu `KN-20261215-8338B146`. B5. remain=0. |
| 25 | TC_IMP_737 | PASS | QA: «còn lại pass». «Đã trình trung ương», trống J. Lưu `KN-20261215-BAB0AE52`. B6. remain=0. |
| 26 | TC_IMP_738 | PASS | QA: «còn lại pass». Trống U. Lưu `KN-20261215-659388F3`. B6. remain=0. |
| 27 | TC_IMP_740 | PASS | QA: «còn lại pass». Trống xã/phường thụ lý → «Thiếu xã/phường thụ lý». Không lưu. |
| 28 | TC_IMP_766 | PASS | QA: «còn lại pass». «Đang xử lý tại xã/phường». Lưu `KN-20261215-5BF5F371`. B4. remain=0. |
| 29 | TC_IMP_767 | PASS | QA: «còn lại pass». «Đã giải quyết tại xã/phường». Lưu `KN-20261215-E2391C2A`. B5M. remain=0. |
| 30 | TC_IMP_768 | PASS | QA: «còn lại pass». «MTTQ tỉnh tiếp nhận». Lưu `KN-20261215-29300A9A`. B2. remain=0. |
| 31 | TC_IMP_769 | PASS | QA: «còn lại pass». «Đã nộp lên HĐND tỉnh». Lưu `KN-20261215-002161C5`. B3. remain=0. |
| 32 | TC_IMP_770 | PASS | QA: «còn lại pass». «Đã trình UBND tỉnh». Lưu `KN-20261215-A9A08DFA`. B4. remain=0. |
| 33 | TC_IMP_771 | PASS | QA: «còn lại pass». «Đã giao sở/ngành». Lưu `KN-20261215-67D84C1A`. B5. remain=0. |
| 34 | TC_IMP_772 | PASS | QA: «còn lại pass». «Đã trình trung ương». Lưu `KN-20261215-F74B644E`. B6. remain=0. |
| 35 | TC_IMP_775 | PASS | QA: «còn lại pass». Q=Có. API dashboard Filter trả đúng mã; ảnh trang chủ sau tìm không thấy mã trên phần nhìn thấy. remain=0. |
| 36 | TC_IMP_776 | PASS | QA: «còn lại pass». Q=Có, «Đã trình trung ương». API dashboard Filter trả đúng mã. remain=0. |

## Bỏ theo quyết định QA (không PASS)

| Case | Ghi nhận |
|---|---|
| TC_IMP_800 | QA 15/12/2026: không cần test 100000 dòng; test biên đã đủ. Không chạy. |
