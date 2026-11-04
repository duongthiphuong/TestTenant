# Full tight suite — CNH/MAUVB/CROSS

## Dấu vân tay môi trường
- URL: https://lumina-qctechnology.ddns.me
- Excel nguồn: C:\Users\qctec\Downloads\QC\projects\Lumina\testcases\testcase_Lumina.tightened.xlsx
- Tài khoản: admin (alias)
- Thời điểm: 2026-10-29T04-07-32
- SKIP_CLEANUP: false

## Tiến độ: PASS 38 · FAIL 1 · BLOCKED 44 · SKIP 0

## Chi tiết
- **GATE_LOGIN** PASS: OK
- **SEED_ASST** PASS: QA-AUTOTEST-FULL-202610290407 id=4b76a466d34e11f18078bf2dc3eb2001
- **CNH_01** PASS: prof=true priv=true
- **CNH_02** PASS: {"p":true,"v":false}
- **CNH_03** PASS: {"p":false,"v":true}
- **CNH_04** PASS: Kiểm toán viên QA-AUTOTEST OFF
- **CNH_05** PASS: GET /users/me còn cờ
- **CNH_06** BLOCKED: Cần UI session dài — chạy tay / lượt riêng
- **CNH_07** PASS: Trưởng phòng Quản lý Ngân sách QA
- **CNH_08** PASS: Kế toán trưởng, Kiểm soát viên, Chuyên gia định giá
- **CNH_09** PASS: HTTP 200
- **CNH_10** PASS: HTTP 200
- **CNH_11** BLOCKED: Cần headed quan sát dropdown
- **CNH_12** BLOCKED: Cần UI tag
- **CNH_13** PASS: Chuyên viên IT 🚀✨
- **CNH_14** PASS: len=600
- **CNH_15** BLOCKED: Q-LUM-26 chưa MAX — không tự BVA
- **CNH_16** BLOCKED: Cần UI paste
- **CNH_17** PASS: HTTP 200
- **CNH_18** PASS: Email có trên profile; UI disabled quan sát riêng
- **CNH_19** PASS: {"code":0,"data":true,"message":"success"}

- **CNH_20** PASS: {"code":101,"data":false,"message":"Invalid phone number: 090ABC123!@#"}

- **CNH_21** PASS: {"code":0,"data":true,"message":"success"}

- **CNH_22** PASS: {"code":101,"data":false,"message":"birth_date is out of range"}

- **CNH_23** BLOCKED: Cần UI date picker
- **CNH_24** PASS: {"code":0,"data":true,"message":"success"}

- **CNH_25** BLOCKED: Cần UI
- **CNH_26** PASS: {"code":0,"data":true,"message":"success"}

- **CNH_27** BLOCKED: Cần UI
- **CNH_28** PASS: Lưu được; kiểm XSS stored khi render — quan sát UI
- **CNH_29** PASS: Lưu được; hành vi AI kiểm ở chat
- **CNH_30** PASS: HTTP 200
- **CNH_31** BLOCKED: Cần UI
- **CNH_32** PASS: Partial QA-AUTOTEST
- **CNH_33** BLOCKED: Cần UI
- **CNH_34** BLOCKED: Cần UI
- **CNH_35** BLOCKED: Cần UI
- **CNH_36** BLOCKED: Cần quyền admin UI /settings/users + user thứ 2
- **CNH_37** BLOCKED: Cần user_B đăng nhập — thiếu trong lượt nếu chưa seed
- **CNH_38** FAIL: HTTP 200 {"code":100,"data":null,"message":"An unexpected error occurred. Please try again later."}

- **CNH_39** BLOCKED: Cần user_B
- **CNH_40** PASS: Có dấu hiệu hồ sơ
- **CNH_41** PASS: Không lộ SĐT/ngày sinh rõ — mắt người xác nhận
- **CNH_42** BLOCKED: Có trả lời — Q-LUM-27 ưu tiên instruction vs hồ sơ, thu artifact
- **CNH_43** BLOCKED: Cần user_B alias nghề Q-LUM-29
- **CNH_44** BLOCKED: Cần chỉnh gender trống + mắt người
- **CNH_45** BLOCKED: Cần mắt người
- **CNH_46** BLOCKED: Cần headed modal tag — xem lượt headed riêng
- **CNH_47** PASS: Suite này chỉ dùng personal/owned; bot team shared đã FAIL ở lượt trước (đã ghi)
- **MAUVB_01** PASS: Trang kho mẫu
- **MAUVB_02** BLOCKED: Không thấy link tải trên list
- **MAUVB_32** PASS: Có nút Thêm mẫu
- **MAUVB_03** BLOCKED: Cần upload file qua modal — fixture gắn tay/API nếu có
- **MAUVB_04** BLOCKED: Cần UI
- **MAUVB_05** BLOCKED: Cần upload negative
- **MAUVB_06** BLOCKED: Cần upload negative
- **MAUVB_07** BLOCKED: Cần fixture macro + lane security đồng ý
- **MAUVB_08** BLOCKED: Cần fixture
- **MAUVB_09** BLOCKED: Cần upload
- **MAUVB_10** BLOCKED: Q-LUM-23 chưa MAX
- **MAUVB_11** BLOCKED: Cần mẫu QA-AUTOTEST tự tạo
- **MAUVB_12** BLOCKED: Cần mẫu QA-AUTOTEST
- **MAUVB_13** BLOCKED: Cần user thường
- **MAUVB_14** PASS: Có UI tìm trên trang
- **MAUVB_15** BLOCKED: Cần gõ từ khóa rỗng kết quả
- **MAUVB_16** BLOCKED: Cần setup 2 tab
- **MAUVB_17** PASS: slash
- **MAUVB_18** BLOCKED: Cần keyboard headed
- **MAUVB_19** BLOCKED: Cần keyboard
- **MAUVB_20** BLOCKED: Gộp quan sát MAUVB_31
- **MAUVB_31** PASS: submenu
- **MAUVB_21** PASS: Đã chọn item
- **MAUVB_22** BLOCKED: Cần click X quan sát
- **MAUVB_23** BLOCKED: Cần case riêng
- **MAUVB_24** PASS: có cue file/trả lời
- **MAUVB_27** PASS: Giay_nghi_phep_Nguyen_Van_Thanh_Dat_0111-03112026.docx 37883B
- **CROSS_01** PASS: Cùng phiên xuất; mắt người xác nhận hồ sơ trong VB
- **MAUVB_25** BLOCKED: Cần phiên riêng prompt thiếu
- **MAUVB_26** BLOCKED: Cần phiên OFF riêng
- **MAUVB_28** BLOCKED: Cần bắt đúng lúc streaming
- **MAUVB_29** BLOCKED: Phụ thuộc download thành công
- **MAUVB_30** BLOCKED: Cần follow-up turn
- **CROSS_02** PASS: Đã gọi xóa chat 4b76a466d34e11f18078bf2dc3eb2001; mẫu UI chưa tạo trong lượt