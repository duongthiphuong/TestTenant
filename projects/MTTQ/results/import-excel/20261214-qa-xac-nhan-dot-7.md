# Quyết định QA đợt xác nhận thứ bảy — import Excel

- URL đã bắn vào: https://ubmattran-caobang.ddns.net
- Ngày QA xác nhận: 14/12/2026
- Tài khoản: admin

| Mục | Case | Quyết định QA | Ghi nhận |
|---|---|---|---|
| 1 | TC_IMP_657 | PASS | QA chốt PASS ngày 14/12/2026. Một dòng, lĩnh vực «CHƯA PHÂN LOẠI». Xem trước hợp lệ 1. Lưu 1 hồ sơ `KN-20261211-55843D54`, lĩnh vực «Chưa phân loại». Đã dọn, remain=0. Ảnh `20261211-do-lai-345-657/TC_IMP_657-xem-truoc.png` và `TC_IMP_657-luu.png`. |
| 2 | TC_IMP_658 | PASS | QA trả lời «ok» ngày 14/12/2026. Lĩnh vực viết hoa không kèm mã được nhận. Lưu 1 hồ sơ `KN-20261211-D87E2DE9`. Đã dọn. Ảnh `20261211-W6/TC_IMP_658-xem-truoc.png`. |
| 3 | TC_IMP_659 | PASS | QA trả lời «ok» ngày 14/12/2026. Lĩnh vực «LV00» được nhận, map «Chưa phân loại». Lưu 1 hồ sơ `KN-20261211-48C65745`. Đã dọn. Ảnh `20261211-W6/TC_IMP_659-xem-truoc.png`. |
| 4 | TC_IMP_660 | PASS | QA trả lời «ok» ngày 14/12/2026. Lĩnh vực «Chưa phân loại» được nhận. Lưu 1 hồ sơ `KN-20261211-9E971E31`. Đã dọn. Ảnh `20261211-W6/TC_IMP_660-xem-truoc.png`. |
| 5 | TC_IMP_662 | PASS | QA trả lời «ok» ngày 14/12/2026. Lĩnh vực «chưa phân loại» được nhận. Lưu 1 hồ sơ `KN-20261211-B146C59F`. Đã dọn. Ảnh `20261211-W6/TC_IMP_662-xem-truoc.png`. |
| 6 | TC_IMP_176 | PASS | QA chốt PASS ngày 14/12/2026. Ghi chú nguồn 32767 ký tự bị từ chối, báo vượt quá 4000 ký tự. Không tạo hồ sơ. Ảnh `20261211-W4-lan2/TC_IMP_176-xem-truoc.png`. |
| 7 | TC_IMP_226 | PASS | QA chốt PASS ngày 14/12/2026. Ghi chú nội bộ 32767 ký tự bị từ chối, báo vượt quá 4000 ký tự. Không tạo hồ sơ. Ảnh `20261211-W4-lan2/TC_IMP_226-xem-truoc.png`. |
| 8 | TC_IMP_830 | PASS | QA trả lời «ok» ngày 14/12/2026. Import trên Microsoft Edge lưu 1 hồ sơ `KN-20261211-1B498EE6`. Đã dọn, remain=0. Ảnh `20261211-W12-edge/TC_IMP_830-xem-truoc.png`. |
| 9 | TC_IMP_700 | PASS | QA trả lời «ok» ngày 14/12/2026 sau khi xác nhận không phải bug. Kỳ vọng: hồ sơ ở bước Ban tỉnh. Sau lưu, hồ sơ `KN-20261211-3FCD7C70` trạng thái NEW «Mới tiếp nhận», bước B1 «Ban dân chủ giám sát và phản biện xã hội MTTQ tỉnh tiếp nhận, duyệt, biên soạn». Dọn lần hai HTTP 204, `isDeleted=true`. Ảnh `20261211-W1-lan3/TC_IMP_700-xem-truoc.png` · `TC_IMP_700-luu.png`. Bằng chứng bước: `20261211-W1-lan3/CLEANUP-409.json`. |
| 10 | TC_IMP_701 | sai lúc 14/12; 15/12 không phải bug | QA ngày 14/12/2026: sai, yêu cầu log bug. File ghi tình trạng «Đang xử lý tại xã/phường». Xem trước hợp lệ 1. Preview «Sẽ lưu»: «UBND xã tiếp nhận xử lý» · «Quy trình cấp xã / phường · UBND tiếp nhận/giao xử lý». Sau lưu hồ sơ `KN-20261211-36E76FD6` trạng thái `ASSIGNED_UBND` «UBND tiếp nhận/giao xử lý», bước B4. Đã dọn, remain=0. Ảnh `20261211-W7/TC_IMP_701-xem-truoc.png` · `TC_IMP_701-luu.png`. Đã ghi L-94 · ADO #9241. Ngày 15/12/2026 QA chốt D-37 và «ok» gỡ L-94: hành vi gán UBND theo cấp/địa bàn không phải bug. Xem `not-a-bug.md`. |
