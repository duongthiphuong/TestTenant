# Báo cáo kiểm thử — HKG · Trong phiên - Tài liệu (nửa đầu TLP_01–70)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: de8b84b · bundle app-DGInWKRp.js
- Tài khoản (alias): admin_A, chu_tri, thu_ky, thanh_vien, ho_tro
- Thời điểm: 2026-10-16T08:47:09.515Z → 2026-10-16T08:56:39.599Z
- Run ID: 202610161547 | Môi trường: stag
- Tiến độ lượt này: 13 dòng · PASS 1 · FAIL 3 · BLOCKED 3 · OBSERVED 6 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — self-test 29/29 · Cổng môi trường: ĐẠT — HTTP 200, admin_A mở /admin/meetings, bundle app-DGInWKRp.js · Canary tài liệu: ĐẠT — file còn sau Lưu (1, trạng thái APPROVED) · Vệ sinh dữ liệu: SẠCH
- Phân tầng: T2 (Playwright). Lane: ui. Không chạy security / api / perf.

## Giới hạn của phép đo này
- Chỉ HKG_TLP_01…70. Không đụng TLP_71 trở đi.
- ID đã có kết quả đo mới nhất thì không chạy lại.
- Không bấm «Bắt đầu phiên». Case bắt buộc «Đang diễn ra» ghi BLOCKED (Q-HKG-106), không tạo phiên.
- Lane security (XSS `</table>`, ký tự đại diện SQL) không chạy.
- FAIL là Potential Failure (E-05). Không tạo bug ticket (H-02).

## FAIL
### HKG_TLP_39 — Trong phòng tìm tên chủ đề kèm đường dẫn
- Thực tế: HKG_TLP_39: hiện=false; ẩn —=true; có đường dẫn dạng /a/b/=true. Trước: . Sau: .
- Bằng chứng: evidence/HKG_TLP_39/HKG_TLP_39__tim.png
- Potential Failure — chưa phải bug (H-02)
- Dọn: sạch deletes:403,cancel:200,deletes:204

### HKG_TLP_40 — Trong phòng tìm tên nội dung kèm đường dẫn
- Thực tế: HKG_TLP_40: hiện=false; ẩn —=true; có đường dẫn dạng /a/b/=true. Trước: . Sau: .
- Bằng chứng: evidence/HKG_TLP_40/HKG_TLP_40__tim.png
- Potential Failure — chưa phải bug (H-02)
- Dọn: sạch deletes:403,cancel:200,deletes:204

### HKG_TLP_58 — Sau công bố thanh_vien thêm được tài liệu
- Thực tế: HKG_TLP_58: có hàng chủ đề nhưng không có «Thêm tài liệu» — bị chặn.
- Bằng chứng: evidence/HKG_TLP_58/HKG_TLP_58__khong-nut.png
- Potential Failure — chưa phải bug (H-02)
- Dọn: sạch deletes:403,cancel:200,deletes:204

## BLOCKED
### HKG_TLP_15
- blockedCause: TOOL
- HKG_TLP_15: locator.fill: Timeout 30000ms exceeded.
- Bằng chứng: evidence/HKG_TLP_15/HKG_TLP_15__menu-nhom.png · evidence/HKG_TLP_15/HKG_TLP_15__loi.png

### HKG_TLP_37
- blockedCause: FEATURE
- HKG_TLP_37: ND1 có TL-DD=false; ND2 có TL-DD=false. Không thấy khối tài liệu thuộc nội dung — có thể chưa gắn được chủ đề vào ND1.
- Bằng chứng: evidence/HKG_TLP_37/HKG_TLP_37__nd1.png · evidence/HKG_TLP_37/HKG_TLP_37__nd2.png

### HKG_TLP_66
- blockedCause: TOOL
- HKG_TLP_66: Playwright headless không thả được thư mục của hệ điều hành vào vùng kéo (File không mang webkitRelativePath của thư mục). Không chấm «thư mục bị loại». Đã chụp popup nếu mở được.
- Bằng chứng: evidence/HKG_TLP_66/HKG_TLP_66__popup.png

## OBSERVED
### HKG_TLP_42
- HKG_TLP_42: sau F5 ô tìm=«»; cây: (trống). Không chấm đúng/sai spec (Q-HKG-55).
- Bằng chứng: evidence/HKG_TLP_42/HKG_TLP_42__sau-f5.png

### HKG_TLP_45
- HKG_TLP_45: «tl1» → (trống); «Bao cao» → (trống).
- Bằng chứng: evidence/HKG_TLP_45/HKG_TLP_45__khong-dau.png

### HKG_TLP_46
- HKG_TLP_46: ô giữ 300/300 ký tự; lỗi console=0.
- Bằng chứng: evidence/HKG_TLP_46/HKG_TLP_46__chuoi-300.png

### HKG_TLP_48
- HKG_TLP_48: API QA-AUTOTEST TLP_48 202610161547 TL-DD.pdf:WAIT_APPROVE | QA-AUTOTEST TLP_48 202610161547 TL-CD.pdf:WAIT_APPROVE; bộ đếm «Tổng: 2 · Đã duyệt: 0/2 · Từ chối: 0/2 · Chờ duyệt: 2/2»; nút Tổng: 2, Đã duyệt: 0/2, Từ chối: 0/2, Chờ duyệt: 2/2.
- Bằng chứng: evidence/HKG_TLP_48/HKG_TLP_48__bo-loc.png

### HKG_TLP_49
- HKG_TLP_49: API QA-AUTOTEST TLP_49 202610161547 TL-CD.pdf:WAIT_APPROVE | QA-AUTOTEST TLP_49 202610161547 TL-DD.pdf:WAIT_APPROVE | QA-AUTOTEST TLP_49 202610161547 KH-CD.pdf:WAIT_APPROVE; bộ đếm «Tổng: 3 · Đã duyệt: 0/3 · Từ chối: 0/3 · Chờ duyệt: 3/3»; nút Tổng: 3, Đã duyệt: 0/3, Từ chối: 0/3, Chờ duyệt: 3/3.
- Bằng chứng: evidence/HKG_TLP_49/HKG_TLP_49__bo-loc.png

### HKG_TLP_61
- HKG_TLP_61: không thấy vùng kéo; khối chờ có file=false. Popup: «Tải lên tệpDuyệt ...».
- Bằng chứng: evidence/HKG_TLP_61/HKG_TLP_61__sau-tha.png

## NOT-RUN

## PASS
HKG_TLP_41

## Dọn dẹp
- Phiên đã ghi sổ dọn: 14 · CLEANUP_FAILED: 0
- Thư viện: [{"alias":"thanh_vien","deleted":0,"left":0,"notes":[]},{"alias":"chu_tri","deleted":0,"left":0,"notes":[]},{"alias":"ho_tro","deleted":0,"left":0,"notes":[]},{"alias":"thu_ky","deleted":0,"left":0,"notes":[]}]

## Bài học UI / TC đề xuất
| # | Quan sát trên UI | Case/ID đề xuất | Đã ghi vào CASE-LIST? |
|---|---|---|---|
| L1 | Chưa thấy control mới ngoài bước đã chạy | — | chưa (lượt này chỉ được ghi trong báo cáo) |

## Sổ câu hỏi
### Q-HKG-107 — Chữ khi tìm không ra
- TLP_41 chép chữ, không chấm đúng từng chữ spec
- Cần: BA

### Q-HKG-55 — Giữ từ khóa sau F5
- TLP_42 chỉ ghi nhận
- Cần: BA

### Q-HKG-76 — Tìm không phân biệt hoa/dấu
- TLP_45 chỉ ghi nhận
- Cần: BA

### Q-HKG-77 — Giới hạn độ dài từ khóa
- TLP_46 ghi số ký tự ô giữ, không chấm ngưỡng
- Cần: BA
