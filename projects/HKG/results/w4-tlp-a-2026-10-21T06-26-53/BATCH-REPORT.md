# Báo cáo kiểm thử — HKG · Trong phiên - Tài liệu (nửa đầu TLP_01–70)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: 2382e76 · bundle app-B_LPo9Cl.js
- Tài khoản (alias): admin_A, chu_tri, thu_ky, thanh_vien, ho_tro
- Thời điểm: 2026-10-21T06:26:53.255Z → 2026-10-21T06:28:59.710Z
- Run ID: 202610211326 | Môi trường: stag
- Tiến độ lượt này: 3 dòng · PASS 0 · FAIL 0 · BLOCKED 1 · OBSERVED 0 · NOT-RUN 2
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
### HKG_TLP_37
- blockedCause: FEATURE
- HKG_TLP_37: ND1 có TL-DD=false; ND2 có TL-DD=false. Không thấy khối tài liệu thuộc nội dung — có thể chưa gắn được chủ đề vào ND1.
- Bằng chứng: evidence/HKG_TLP_37/HKG_TLP_37__nd1.png · evidence/HKG_TLP_37/HKG_TLP_37__nd2.png

## OBSERVED
## NOT-RUN
- HKG_TLP_43: HKG_TLP_43: không chạy. từ khóa `</table>` / không thực thi — XSS, lane security không được gọi tên.
- HKG_TLP_44: HKG_TLP_44: không chạy. ký tự đại diện SQL `%` `_` — SQLi, lane security không được gọi tên.

## PASS
—

## Dọn dẹp
- Phiên đã ghi sổ dọn: 2 · CLEANUP_FAILED: 0
- Thư viện: [{"alias":"thanh_vien","deleted":0,"left":0,"notes":[]},{"alias":"chu_tri","deleted":0,"left":0,"notes":[]},{"alias":"ho_tro","deleted":0,"left":0,"notes":[]},{"alias":"thu_ky","deleted":0,"left":0,"notes":[]}]

## Bài học UI / TC đề xuất
| # | Quan sát trên UI | Case/ID đề xuất | Đã ghi vào CASE-LIST? |
|---|---|---|---|
| L1 | Chưa thấy control mới ngoài bước đã chạy | — | chưa (lượt này chỉ được ghi trong báo cáo) |

## Sổ câu hỏi
- Không phát sinh câu mới ngoài các Q đã gắn trong actual.