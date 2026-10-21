# Báo cáo kiểm thử — HKG · Trong phiên - Tài liệu (nửa đầu TLP_01–70)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: 2382e76 · bundle app-B_LPo9Cl.js
- Tài khoản (alias): admin_A, chu_tri, thu_ky, thanh_vien, ho_tro
- Thời điểm: 2026-10-21T06:31:38.695Z → 2026-10-21T06:36:55.136Z
- Run ID: 202610211331 | Môi trường: stag
- Tiến độ lượt này: 3 dòng · PASS 1 · FAIL 0 · BLOCKED 1 · OBSERVED 1 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — self-test 29/29 · Cổng môi trường: ĐẠT — HTTP 200, admin_A mở /admin/meetings, bundle app-B_LPo9Cl.js · Canary tài liệu: ĐẠT — file còn sau Lưu (1, trạng thái APPROVED) · Vệ sinh dữ liệu: SẠCH
- Phân tầng: T2 (Playwright). Lane: ui. Không chạy security / api / perf.

## Giới hạn của phép đo này
- Chỉ HKG_TLP_01…70. Không đụng TLP_71 trở đi.
- ID đã có kết quả đo mới nhất thì không chạy lại.
- Không bấm «Bắt đầu phiên». Case bắt buộc «Đang diễn ra» ghi BLOCKED (Q-HKG-106), không tạo phiên.
- Lane security (XSS `</table>`, ký tự đại diện SQL) không chạy.
- FAIL là Potential Failure (E-05). Không tạo bug ticket (H-02).

## FAIL
## BLOCKED
### HKG_TLP_66
- blockedCause: TOOL
- HKG_TLP_66: Playwright headless không thả được thư mục của hệ điều hành vào vùng kéo (File không mang webkitRelativePath của thư mục). Không chấm «thư mục bị loại». Đã chụp popup nếu mở được.
- Bằng chứng: evidence/HKG_TLP_66/HKG_TLP_66__popup.png

## OBSERVED
### HKG_TLP_65
- HKG_TLP_65: khối chờ 0/50; 91798 ms; popup «».
- Bằng chứng: evidence/HKG_TLP_65/HKG_TLP_65__50-file.png

## NOT-RUN

## PASS
HKG_TLP_63

## Dọn dẹp
- Phiên đã ghi sổ dọn: 4 · CLEANUP_FAILED: 0
- Thư viện: [{"alias":"thanh_vien","deleted":0,"left":0,"notes":[]},{"alias":"chu_tri","deleted":0,"left":0,"notes":[]},{"alias":"ho_tro","deleted":0,"left":0,"notes":[]},{"alias":"thu_ky","deleted":0,"left":0,"notes":[]}]

## Bài học UI / TC đề xuất
| # | Quan sát trên UI | Case/ID đề xuất | Đã ghi vào CASE-LIST? |
|---|---|---|---|
| L1 | Chưa thấy control mới ngoài bước đã chạy | — | chưa (lượt này chỉ được ghi trong báo cáo) |

## Sổ câu hỏi
### Q-HKG-130 — Số file tối đa mỗi lần chọn
- TLP_65 ghi nhận, 50 không phải ngưỡng
- Cần: BA
