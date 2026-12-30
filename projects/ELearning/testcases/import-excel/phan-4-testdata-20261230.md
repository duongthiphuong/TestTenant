# Phần 4 · Testdata — Nhập từ Excel · ELearning

- Ngày ghi: 30/12/2026
- Nguồn: Phần 2 đã duyệt 30/12/2026; R-93, R-94. Không tạo tệp `.xlsx` thật trong đợt này; tester clone khi chạy.
- Case: `tc-data/w10.mjs` (292). Không xuất Excel.

## Dòng nền

Clone dòng nền rồi **chỉ đổi cột ghi trong Test Data** của case. Ô để trống = **ô rỗng thật**, không ghi chữ «trống» / «null».

### Hồ sơ học viên · web (HVW, HVT, HVHS_09–11, HVHST_02)

| Cột | Giá trị nền |
|---|---|
| Họ tên | «QA-AUTOTEST \<ID\> \<RUN_ID\>» |
| Năm sinh | 1990. Nếu W0 thấy cột ngày sinh: 15/06/1990 |
| Giới tính | Nữ (đúng danh mục hệ thống đang chạy) |
| Thôn/bản/tổ | T_A (tên thật chép lúc chạy) |
| Số điện thoại | Số thử chưa dùng, 10 chữ số bắt đầu 0, **ô kiểu chữ** |
| CCCD | 12 số thử chưa dùng. W0 không có cột CCCD → case CCCD Blocked (Q-EL-159) |

HVT / HVAT: cùng dòng nền, thôn T_A trừ case phạm vi T_B.

### Hồ sơ học viên · app (HVA, HVAT, UITHV_32–44)

Như web, cột ngày sinh **15/06/1990** (design app). UITHV hồ sơ gốc: CCCD thử C0, SĐT thử S0.

### Tài khoản (TKN)

| Cột | Giá trị nền |
|---|---|
| Họ tên | «QA-AUTOTEST \<ID\> \<RUN_ID\>» |
| Định danh đăng nhập | Chuỗi thử chưa dùng |
| Đơn vị | Trung tâm của xã A (danh mục hệ thống) |
| Vai trò | Cán bộ Trung tâm |
| Điện thoại | Số thử chưa dùng, kiểu chữ |

W0 chép cột thật; cột W0 không thấy thì case cột đó Blocked / Not test.

## Quy tắc clone và tệp

1. Mỗi case **một điều kiện = một dòng dữ liệu**, trừ case ghi «cố ý nhiều dòng» (happy 3 dòng cũ, lẫn đúng/lỗi, dòng trống xen, trùng trong cùng tệp, UITHV_32–34/36/40–44).
2. Danh mục giới tính / thôn / đơn vị / vai trò lấy từ **hệ thống đang chạy**, không từ sheet phụ trong tệp (R-94). Case sửa sheet thêm giá trị giả phải bị từ chối; mẫu không có sheet danh mục → Not test.
3. SĐT và CCCD thử không dùng số người thật; mỗi case một bộ chưa dùng.
4. Tệp đặt tên theo ID case. Đuôi / header / kiểu ô đổi đúng Test Data.
5. Case tạo hồ sơ hoặc tài khoản: tiền tố `QA-AUTOTEST`, sau case dọn và tìm lại → 0 dòng. W0 không tạo bản ghi.
6. ⚠0 (số dòng tối đa): không dựng tệp max cho đến khi UI hoặc BA nêu số. Không bịa ngưỡng.
7. Lane security: payload HTML / `=1+1&«QA-AUTOTEST …»` / tệp thực thi đổi đuôi; chỉ chạy khi gọi tên lane.

## Nhóm tệp (không tạo sẵn)

| Nhóm | Dùng cho | Ghi chú |
|---|---|---|
| Mau-W0 | A01–A03 từng luồng | Chỉ tải, chép header |
| Nen-1 | Happy 1 dòng, F01–F02, D10 | Clone dòng nền |
| Doi-1-cot | C, D, E, F biến thể | Đổi đúng một cột |
| Lech-header | B14–B22 | Một kiểu lệch / tệp |
| Rong-hong | B08–B13 / TK B04–B07 | 0 KB, chỉ header, hỏng, mật khẩu |
| Nhieu-dong | I lẫn lỗi, B23–B24, HVA H02, TK H02 | Ghi rõ số dòng |
| Trung | I13–I18 / HVT I01–I02 / TK I03–I05 | Tạo hồ sơ/TK gốc trong case |
| Lon | L03 / TK L01 | Ít dòng, dung lượng lớn |
| W0-CCCD | D11–D14, H tuổi | Blocked nếu mẫu không có CCCD |
