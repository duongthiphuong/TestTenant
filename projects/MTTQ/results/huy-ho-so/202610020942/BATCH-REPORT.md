# Báo cáo kiểm thử — MTTQ · INT-07 Hủy hồ sơ nhập sai

## Dấu vân tay môi trường
- URL đã bắn vào: https://ubmattran-caobang.ddns.net (HTTP 200)
- Commit / phiên bản: kho QA `d36e2d4` + thay đổi chưa commit; phiên bản app không đọc được từ UI
- Thời điểm: 2026-10-02T09:42:49.947Z → 2026-10-02T09:43:40.458Z
- Tài khoản (alias): QA-AUTOTEST-ban-tinh (người hủy, D-09) · QA-AT-mttq-tinh (tạo hồ sơ) · các QA-AT-* trong case · admin_A (dọn)

- Run ID: 202610020942 | Môi trường: stag (UAT)
- Tiến độ: 1/1 · PASS 0 · FAIL 0 · BLOCKED 1 · INVALIDATED 0
- Cổng dụng cụ đo: ĐẠT — self-test 7/7 · canary API hủy: ĐẠT (HTTP 200 → /admin/Petitions/Detail/{id})
- Vệ sinh dữ liệu: SẠCH
- Phân tầng: T2 1 · Lane: ui 1 · security 0 (tắt — README §6)

## Giới hạn của phép đo này
- Người hủy là Ban dân chủ MTTQ theo D-09 (QA chốt 2026-10-02). Kết luận không áp cho cách hiểu «Ủy ban MTTQ hủy».
- Case «ghi nhận» (PENDING) để Blocked · SPEC kèm hành vi quan sát; sàn bị vi phạm thì Failed.
- Không chạy lane security (24–31) và case đổi cấu hình (39) trên UAT.
- «Lịch sử» đọc từ thân trang chi tiết + popup «Lịch sử xử lý chi tiết».

## FAIL

## BLOCKED
### INT07_04 · SPEC — Hủy hồ sơ QT_TINH ở B1 có nguồn Import Excel
- Thực tế: Import 1 dòng (Tình trạng «Đang xử lý tại xã/phường», thụ lý «HĐND Phường Thục Phán»): hồ sơ vào «UBND xã tiếp nhận xử lý» (B4) do «UBND Phường Thục Phán» giữ, trạng thái «UBND tiếp nhận/giao xử lý»; đơn vị đang giữ (QA-AT-ubnd-phuong-thuc-phan) thấy nút Hủy = false; super admin thấy nút Hủy = true (R-06). Mẫu import không có tình trạng «Mới tiếp nhận» nên hồ sơ import không vào B1 → đơn vị giữ không hủy được (đúng luật «chỉ ở B1»). Chờ Q-MTTQ-114, Q-MTTQ-98. · hồ sơ KN-20261002-0AB9BC4B
- Quan sát: Import ghi «Công khai Dashboard = Không» nhưng chi tiết hiện «Công khai hồ sơ»: CÔNG KHAI (ngoài phạm vi INT-07 — chuyển INT-08)
- Bằng chứng: `projects/MTTQ/results/huy-ho-so/202610020942/evidence/INT07_04/INT07_04__chi-tiet-don-vi-giu.png`

## PASS

## Dọn dẹp
- Đã xóa sau từng case: 3 hồ sơ · xác minh sạch (có trong «đã xóa», không còn ở danh sách thường): 3
- Sweeper theo RUN_ID dọn thêm: 0 · còn sót: 0