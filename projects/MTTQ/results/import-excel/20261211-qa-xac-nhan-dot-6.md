# 10 case cần xác nhận — đợt 6

- URL đã bắn vào: https://ubmattran-caobang.ddns.net
- Ngày đưa QA: 11/12/2026
- Tài khoản: admin

| Mục | Case | Ghi nhận |
|---|---|---|
| 1 | TC_IMP_657 | Đo lại một dòng, đối tượng «Công nhân», lĩnh vực «CHƯA PHÂN LOẠI». Xem trước tổng 1 dòng, hợp lệ 1, lỗi 0. Lưu 1 hồ sơ `KN-20261211-55843D54`, lĩnh vực lưu «Chưa phân loại», trạng thái NEW. Đã dọn, remain=0. Ảnh `20261211-do-lai-345-657/TC_IMP_657-xem-truoc.png` và `TC_IMP_657-luu.png`. |
| 2 | TC_IMP_658 | Lĩnh vực «SẢN XUẤT NÔNG, LÂM NGHIỆP VÀ XÂY DỰNG NÔNG THÔN MỚI». Xem trước tổng 1 dòng, hợp lệ 1, lỗi 0. Lưu 1 hồ sơ. Đã dọn. Ảnh `20261211-W6/TC_IMP_658-xem-truoc.png`. |
| 3 | TC_IMP_659 | Lĩnh vực «LV00». Xem trước tổng 1 dòng, hợp lệ 1, lỗi 0. Lưu 1 hồ sơ. Đã dọn. Ảnh `20261211-W6/TC_IMP_659-xem-truoc.png`. |
| 4 | TC_IMP_660 | Lĩnh vực «Chưa phân loại». Xem trước tổng 1 dòng, hợp lệ 1, lỗi 0. Lưu 1 hồ sơ. Đã dọn. Ảnh `20261211-W6/TC_IMP_660-xem-truoc.png`. |
| 5 | TC_IMP_662 | Lĩnh vực «chưa phân loại». Xem trước tổng 1 dòng, hợp lệ 1, lỗi 0. Lưu 1 hồ sơ. Đã dọn. Ảnh `20261211-W6/TC_IMP_662-xem-truoc.png`. |
| 6 | TC_IMP_176 | Ghi chú nguồn dài 32767 ký tự «ă». Xem trước tổng 1 dòng, hợp lệ 0, lỗi 1. Báo «Ghi chú nguồn vượt quá 4000 ký tự». Không tạo hồ sơ. Ảnh `20261211-W4-lan2/TC_IMP_176-xem-truoc.png`. |
| 7 | TC_IMP_226 | Ghi chú nội bộ dài 32767 ký tự «ă». Xem trước tổng 1 dòng, hợp lệ 0, lỗi 1. Báo «Ghi chú nội bộ vượt quá 4000 ký tự». Không tạo hồ sơ. Ảnh `20261211-W4-lan2/TC_IMP_226-xem-truoc.png`. |
| 8 | TC_IMP_830 | Import trên Microsoft Edge. Xem trước tổng 1 dòng, hợp lệ 1, lỗi 0. Lưu 1 hồ sơ `KN-20261211-1B498EE6`. Đã dọn, remain=0. Ảnh `20261211-W12-edge/TC_IMP_830-xem-truoc.png`. |
| 9 | TC_IMP_661 | Case cần biến thể lĩnh vực «CHƯA PHÂN LOẠI». File đã chạy ghi đối tượng «công nhân;phụ n» và lĩnh vực «LV00 - Chưa phân loại». Bị từ chối, báo «Không tìm thấy đối tượng: phụ n». Chưa đo đúng lĩnh vực. Ảnh `20261211-W6/TC_IMP_661-xem-truoc.png`. |
| 10 | TC_IMP_800 | Case cần file 100000 dòng. File đã chạy là file 1000 dòng hợp lệ. Xem trước tổng 1000 dòng, hợp lệ 1000, lỗi 0. Khi lưu hiện thông báo tiếng Anh về xung đột dữ liệu. Không tạo hồ sơ. Ảnh `20261211-W10/TC_IMP_800-xem-truoc.png`. |

Còn lại sau đợt này: TC_IMP_346, TC_IMP_347, TC_IMP_348 chưa chạy lại với đơn vị xử lý chính; các case file chung chưa chạy lại một dòng; TC_IMP_676 đo sai đối tượng; TC_IMP_059, TC_IMP_100, TC_IMP_812, TC_IMP_831, TC_IMP_832 đang BLOCKED.
