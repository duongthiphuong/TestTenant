# Báo cáo kiểm thử — HKG · Trong phiên - Tài liệu (nửa đầu TLP_01–70)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: de8b84b · bundle app-DGInWKRp.js
- Tài khoản (alias): admin_A, chu_tri, thu_ky, thanh_vien, ho_tro
- Thời điểm: 2026-10-16T08:41:34.753Z → 2026-10-16T08:44:10.713Z
- Run ID: 202610161541 | Môi trường: stag
- Tiến độ lượt này: 2 dòng · PASS 1 · FAIL 0 · BLOCKED 1 · OBSERVED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — self-test 29/29 · Cổng môi trường: ĐẠT — HTTP 200, admin_A mở /admin/meetings, bundle app-DGInWKRp.js · Canary tài liệu: ĐẠT — file còn sau Lưu (1, trạng thái APPROVED) · Vệ sinh dữ liệu: SẠCH
- Phân tầng: T2 (Playwright). Lane: ui. Không chạy security / api / perf.

## Giới hạn của phép đo này
- Chỉ HKG_TLP_01…70. Không đụng TLP_71 trở đi.
- ID đã có kết quả đo mới nhất thì không chạy lại.
- Không bấm «Bắt đầu phiên». Case bắt buộc «Đang diễn ra» ghi BLOCKED (Q-HKG-106), không tạo phiên.
- Lane security (XSS `</table>`, ký tự đại diện SQL) không chạy.
- FAIL là Potential Failure (E-05). Không tạo bug ticket (H-02).

## FAIL
## BLOCKED
### HKG_TLP_14
- blockedCause: FEATURE
- HKG_TLP_14: bấm nút=false; toast «(không)»; trong thư viện=false (đường Thư viện cá nhân › Tài liệu của tôi).
- Bằng chứng: evidence/HKG_TLP_14/HKG_TLP_14__sau-them-thu-vien.png · evidence/HKG_TLP_14/HKG_TLP_14__thu-vien.png

## OBSERVED
## NOT-RUN

## PASS
HKG_TLP_12

## Dọn dẹp
- Phiên đã ghi sổ dọn: 3 · CLEANUP_FAILED: 0
- Thư viện: [{"alias":"thanh_vien","deleted":0,"left":0,"notes":[]},{"alias":"chu_tri","deleted":0,"left":0,"notes":[]},{"alias":"ho_tro","deleted":0,"left":0,"notes":[]},{"alias":"thu_ky","deleted":0,"left":0,"notes":[]}]

## Bài học UI / TC đề xuất
| # | Quan sát trên UI | Case/ID đề xuất | Đã ghi vào CASE-LIST? |
|---|---|---|---|
| L1 | Chưa thấy control mới ngoài bước đã chạy | — | chưa (lượt này chỉ được ghi trong báo cáo) |

## Sổ câu hỏi
- Không phát sinh câu mới ngoài các Q đã gắn trong actual.