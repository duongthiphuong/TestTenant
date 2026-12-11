# Quyết định QA đợt xác nhận thứ hai — import Excel

- URL đã bắn vào: https://ubmattran-caobang.ddns.net
- Ngày QA xác nhận: 11/12/2026
- Tài khoản: admin

| Mục | Case | Quyết định QA | Ghi nhận |
|---|---|---|---|
| 1 | TC_IMP_794 | log bug | L-85 · ADO #9204 · file 1000 dòng hợp lệ không lưu được |
| 2 | TC_IMP_004 | log bug | L-86 · ADO #9205 · mẫu UAT còn «a - a» và «aaa - aaa» |
| 3 | TC_IMP_796 | PASS | Ảnh `20261211-W1-lan3/TC_IMP_796-xem-truoc.png` hiện «Vượt quá số dòng cho phép.» Không tạo hồ sơ. |
| 4 | TC_IMP_648 | PASS | QA chốt PASS ngày 11/12/2026 sau phần giải thích. Ảnh `20261211-W6/TC_IMP_648-xem-truoc.png`. File đã tải có đối tượng «công nhân;phụ n» và lĩnh vực «LV00 - Chưa phân loại». Thông báo «Không tìm thấy đối tượng: phụ n». Không tạo hồ sơ. |
| 5 | TC_IMP_716 | PASS | QA chốt PASS ngày 11/12/2026 sau lượt chạy đúng case. Ảnh `20261211-716-708-dung-case/TC_IMP_716-xem-truoc.png`. Một dòng «Đã giao sở/ngành», đơn vị xử lý chính trống. Xem trước «Tổng 1 dòng — hợp lệ 0 — lỗi 1», thông báo «Thiếu đơn vị xử lý chính». Không tạo hồ sơ. Dọn remain=0. |
| 6 | TC_IMP_708 | gắn vào bug đã log | QA yêu cầu gắn chung. Đã gắn vào L-81 · ADO #9200 cùng `TC_IMP_702`. Ảnh `20261211-716-708-dung-case/TC_IMP_708-xem-truoc.png` đã đính kèm work item #9200. |
| 7 | TC_IMP_026 | PASS | Ảnh `20261211-W2-lan2/TC_IMP_026-xem-truoc.png` hiện tổng 1 dòng, hợp lệ 1, lỗi 0. Báo cáo ghi đã lưu 1 hồ sơ rồi dọn. |
| 8 | TC_IMP_655 | log bug, sau đó QA yêu cầu xóa ngày 11/12/2026 | L-88 đã gỡ khỏi BUG-LIST, ghi `not-a-bug.md`. ADO #9207 chuyển Done vì không đủ quyền xóa work item. Xã/phường thụ lý «HĐND Phường Thục Phán» bị từ chối |
| 9 | TC_IMP_677 | log bug | L-87 · ADO #9206 · «Sở Tài chính Cao Bằng» bị từ chối |
| 10 | TC_IMP_033 | PASS | Ảnh `20261211-W2-lan2/TC_IMP_033-xem-truoc.png` hiện «Header Excel không khớp mẫu V4.» Không tạo hồ sơ. |
