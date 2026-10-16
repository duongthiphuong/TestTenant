# Báo cáo kiểm thử — HKG · Trong phiên - Tài liệu (nửa đầu TLP_01–70)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: f3dd38e · bundle app-DGInWKRp.js
- Tài khoản (alias): admin_A, chu_tri, thu_ky, thanh_vien, ho_tro
- Thời điểm: 2026-10-15T03:46:26.400Z → 2026-10-15T03:51:38.375Z
- Run ID: 202610151046 | Môi trường: stag
- Tiến độ lượt này: 5 dòng · PASS 0 · FAIL 1 · BLOCKED 2 · OBSERVED 2 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — self-test 29/29 · Cổng môi trường: ĐẠT — HTTP 200, admin_A mở /admin/meetings, bundle app-DGInWKRp.js · Canary tài liệu: ĐẠT — file còn sau Lưu (1, trạng thái APPROVED) · Vệ sinh dữ liệu: SẠCH
- Phân tầng: T2 (Playwright). Lane: ui. Không chạy security / api / perf.

## Giới hạn của phép đo này
- Chỉ HKG_TLP_01…70. Không đụng TLP_71 trở đi.
- ID đã có kết quả đo mới nhất thì không chạy lại.
- Không bấm «Bắt đầu phiên». Case bắt buộc «Đang diễn ra» ghi BLOCKED (Q-HKG-106), không tạo phiên.
- Lane security (XSS `</table>`, ký tự đại diện SQL) không chạy.
- FAIL là Potential Failure (E-05). Không tạo bug ticket (H-02).

## FAIL
### HKG_TLP_38 — Trong phòng tìm TL1 kèm đường dẫn
- Thực tế: HKG_TLP_38: hiện=false; ẩn TL2=true; có đường dẫn dạng /a/b/=true. Trước: . Sau: .
- Bằng chứng: evidence/HKG_TLP_38/HKG_TLP_38__tim.png
- Potential Failure — chưa phải bug (H-02)
- Dọn: sạch deletes:403,cancel:200,deletes:204

## BLOCKED
### HKG_TLP_13
- blockedCause: TOOL
- HKG_TLP_13: không bấm/bắt được tải xuống (click=false). Đã chụp màn Xem.
- Bằng chứng: evidence/HKG_TLP_13/HKG_TLP_13__xem.png · evidence/HKG_TLP_13/HKG_TLP_13__tai-xuong.png

### HKG_TLP_36
- blockedCause: FEATURE
- HKG_TLP_36: mục Nội dung › ND1 có TL-DD=false. Chữ quanh «Tài liệu»: «Tài liệu phiên họp Phiếu lấy ý kiến Thành phần tham dự Tài liệu cá nhân Thông tin phiên họp Chủ trì QA-AUTOTEST Chủ trì Thư ký QA-AUTOTEST Thư ký QA-AUTOTEST Thư ký QA-AUTOTEST Thư».
- Bằng chứng: evidence/HKG_TLP_36/HKG_TLP_36__nd1.png

## OBSERVED
### HKG_TLP_19
- HKG_TLP_19: phiên Công bố, nút «Tham gia phiên họp» bấm được=false; URL cuối /admin/meetings/scheduler?meetingId=d94f243a-209a-077d-73af-7cda2880546f. Không vào phòng — vế icon Tài liệu không chấm. Nút trên màn: Trang chủ, Quản lý phiên họp, Phiên họp, Lịch họp cá nhân, Quản lý phiếu, Thư viện tài liệu, Tải ứng dụng, Đăng xuất, Đóng menu, Thông báo, Previous, Next, 11 - 17 Tháng 10 2026, Today, Day, Week, Month, Year, Agenda, QA-AUTOTEST-FIX-QC2, QA-AUTOTEST-FIX-QC, Đóng, Thông tin, Nội dung, QA-AUTOTEST ND1 TLP_19, Tài liệu phiên họp, Phiếu lấy ý kiến, Thành phần tham dự, Tài liệu cá nhân, Thông tin phiên họp, Thông tin người tham dự, Xác nhận tham gia, Ủy quyền thay mặt, Báo vắng, Nội dung phiên họp.
- Bằng chứng: evidence/HKG_TLP_19/HKG_TLP_19__tham-gia.png

### HKG_TLP_47
- HKG_TLP_47: API QA-AUTOTEST TLP_47 202610151046 TL-DD.pdf:WAIT_APPROVE | QA-AUTOTEST TLP_47 202610151046 TL-TC.pdf:WAIT_APPROVE | QA-AUTOTEST TLP_47 202610151046 TL-CD.pdf:WAIT_APPROVE; bộ đếm «Tổng: 3 · Đã duyệt: 0/3 · Từ chối: 0/3 · Chờ duyệt: 3/3»; nút Tổng: 3, Đã duyệt: 0/3, Từ chối: 0/3, Chờ duyệt: 3/3.
- Bằng chứng: evidence/HKG_TLP_47/HKG_TLP_47__bo-loc.png

## NOT-RUN

## PASS
—

## Dọn dẹp
- Phiên đã ghi sổ dọn: 6 · CLEANUP_FAILED: 0
- Thư viện: [{"alias":"thanh_vien","deleted":0,"left":0,"notes":[]},{"alias":"chu_tri","deleted":0,"left":0,"notes":[]},{"alias":"ho_tro","deleted":0,"left":0,"notes":[]},{"alias":"thu_ky","deleted":0,"left":0,"notes":[]}]

## Bài học UI / TC đề xuất
| # | Quan sát trên UI | Case/ID đề xuất | Đã ghi vào CASE-LIST? |
|---|---|---|---|
| L1 | Chưa thấy control mới ngoài bước đã chạy | — | chưa (lượt này chỉ được ghi trong báo cáo) |

## Sổ câu hỏi
- Không phát sinh câu mới ngoài các Q đã gắn trong actual.
