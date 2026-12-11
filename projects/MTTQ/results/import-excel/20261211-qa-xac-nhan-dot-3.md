# Quyết định QA đợt xác nhận thứ ba — import Excel

- URL đã bắn vào: https://ubmattran-caobang.ddns.net
- Ngày QA xác nhận: 11/12/2026
- Tài khoản: admin

| Mục | Case | Quyết định QA | Ghi nhận |
|---|---|---|---|
| 1 | TC_IMP_717 | PASS | QA chốt PASS ngày 11/12/2026. Một dòng «Đã giao sở/ngành», đơn vị «Sở Xây dựng». Xem trước tổng 1 dòng, hợp lệ 1, lỗi 0. Lưu 1 hồ sơ `KN-20261211-636543DD`, đơn vị được giao «Sở Xây dựng». Đã dọn, remain=0. Ảnh `20261211-mot-dong-dot-3/TC_IMP_717-xem-truoc.png` và `TC_IMP_717-luu.png`. |
| 2 | TC_IMP_718 | PASS | QA chốt PASS ngày 11/12/2026. Một dòng «Đã trình UBND tỉnh», đơn vị xử lý chính trống. Xem trước tổng 1 dòng, hợp lệ 1, lỗi 0. Lưu 1 hồ sơ `KN-20261211-0E8428A5`, đơn vị được giao «UBND tỉnh Cao Bằng». Đã dọn, remain=0. Ảnh `20261211-mot-dong-dot-3/TC_IMP_718-xem-truoc.png` và `TC_IMP_718-luu.png`. |
| 3 | TC_IMP_709 | PASS | QA chốt PASS ngày 11/12/2026. Một dòng «Đã giải quyết tại xã/phường», thiếu số văn bản. Xem trước tổng 1 dòng, hợp lệ 0, lỗi 1. Thông báo «Thiếu đơn vị xử lý chính». Không tạo hồ sơ. Ảnh `20261211-mot-dong-dot-3/TC_IMP_709-xem-truoc.png`. |
| 4 | TC_IMP_731 | PASS | QA chốt PASS ngày 11/12/2026. Một dòng «Đã nộp lên HĐND tỉnh», xã/phường thụ lý trống. Xem trước tổng 1 dòng, hợp lệ 1, lỗi 0. Lưu 1 hồ sơ `KN-20261211-35FAA0A0`. Đã dọn, remain=0. Ảnh `20261211-mot-dong-dot-3/TC_IMP_731-xem-truoc.png` và `TC_IMP_731-luu.png`. |
| 5 | TC_IMP_649 | PASS | QA chốt PASS ngày 11/12/2026. Một dòng, lĩnh vực «aaa - aaa». Xem trước tổng 1 dòng, hợp lệ 1, lỗi 0. Lưu 1 hồ sơ `KN-20261211-30590DC0`. Đã dọn, remain=0. Ảnh `20261211-mot-dong-dot-3/TC_IMP_649-xem-truoc.png` và `TC_IMP_649-luu.png`. |
| 6 | TC_IMP_656 | PASS | QA chốt PASS ngày 11/12/2026. Tên «Sở Tài nguyên và Môi trường Cao Bằng» không có trong danh mục mẫu UAT. Hệ thống từ chối, báo không tìm thấy đơn vị phối hợp. Không tạo hồ sơ. Ảnh `20261211-W6/TC_IMP_656-xem-truoc.png`. |
| 7 | TC_IMP_070 | PASS | Ảnh `20261211-W2-lan2/TC_IMP_070-xem-truoc.png`. Tổng 3 dòng, hợp lệ 2, lỗi 1. Lưu 2 hồ sơ, bỏ qua 1 dòng lỗi. Đã dọn. |
| 8 | TC_IMP_151 | PASS | Ảnh `20261211-W4-lan2/TC_IMP_151-xem-truoc.png`. Tên dài 500 ký tự bị từ chối, báo tên vượt quá 256 ký tự. Không tạo hồ sơ. |
| 9 | TC_IMP_209 | PASS | Ảnh `20261211-W4-lan2/TC_IMP_209-xem-truoc.png`. Số văn bản dài 255 ký tự bị từ chối, báo số văn bản vượt quá 128 ký tự. Không tạo hồ sơ. |
| 10 | TC_IMP_102 | PASS | Ảnh `20261211-W2-lan2/TC_IMP_102-1.png` đến `TC_IMP_102-4.png`. Bốn file tên chứa #, %, &, khoảng trắng đều lưu 1 hồ sơ. Đã dọn 4 hồ sơ. |
