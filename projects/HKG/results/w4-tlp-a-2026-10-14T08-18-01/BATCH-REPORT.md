# Báo cáo kiểm thử — HKG · Trong phiên - Tài liệu (nửa đầu TLP_01–70)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: bddf120 · bundle app-DGInWKRp.js
- Tài khoản (alias): admin_A, chu_tri, thu_ky, thanh_vien, ho_tro
- Thời điểm: 2026-10-14T08:18:01.937Z → 2026-10-14T08:36:44.860Z
- Run ID: 202610141518 | Môi trường: stag
- Tiến độ lượt này: 59 dòng · PASS 3 · FAIL 0 · BLOCKED 32 · OBSERVED 0 · NOT-RUN 24
- Cổng dụng cụ đo: ĐẠT — self-test 29/29 · Cổng môi trường: ĐẠT — HTTP 200, admin_A mở /admin/meetings, bundle app-DGInWKRp.js · Canary tài liệu: ĐẠT — file còn sau Lưu (1, trạng thái APPROVED) · Vệ sinh dữ liệu: —
- Phân tầng: T2 (Playwright). Lane: ui. Không chạy security / api / perf.

## Giới hạn của phép đo này
- Chỉ HKG_TLP_01…70. Không đụng TLP_71 trở đi.
- ID đã có kết quả đo mới nhất thì không chạy lại.
- Không bấm «Bắt đầu phiên». Case bắt buộc «Đang diễn ra» ghi BLOCKED (Q-HKG-106), không tạo phiên.
- Lane security (XSS `</table>`, ký tự đại diện SQL) không chạy.
- FAIL là Potential Failure (E-05). Không tạo bug ticket (H-02).

## FAIL
## BLOCKED
### HKG_TLP_17
- blockedCause: ENV
- HKG_TLP_17: case bắt buộc phiên «Đang diễn ra». Không bấm «Bắt đầu phiên», không tạo phiên (Q-HKG-106: chỉ phiên Công bố xóa được).


### HKG_TLP_18
- blockedCause: ENV
- HKG_TLP_18: case bắt buộc phiên «Đang diễn ra». Không bấm «Bắt đầu phiên», không tạo phiên (Q-HKG-106: chỉ phiên Công bố xóa được).


### HKG_TLP_20
- blockedCause: ENV
- HKG_TLP_20: case bắt buộc phiên «Đang diễn ra». Không bấm «Bắt đầu phiên», không tạo phiên (Q-HKG-106: chỉ phiên Công bố xóa được).


### HKG_TLP_22
- blockedCause: ENV
- HKG_TLP_22: case bắt buộc phiên «Đang diễn ra». Không bấm «Bắt đầu phiên», không tạo phiên (Q-HKG-106: chỉ phiên Công bố xóa được).


### HKG_TLP_23
- blockedCause: ENV
- HKG_TLP_23: case bắt buộc phiên «Đang diễn ra». Không bấm «Bắt đầu phiên», không tạo phiên (Q-HKG-106: chỉ phiên Công bố xóa được).


### HKG_TLP_24
- blockedCause: ENV
- HKG_TLP_24: case bắt buộc phiên «Đang diễn ra». Không bấm «Bắt đầu phiên», không tạo phiên (Q-HKG-106: chỉ phiên Công bố xóa được).


### HKG_TLP_25
- blockedCause: ENV
- HKG_TLP_25: case bắt buộc phiên «Đang diễn ra». Không bấm «Bắt đầu phiên», không tạo phiên (Q-HKG-106: chỉ phiên Công bố xóa được).


### HKG_TLP_26
- blockedCause: ENV
- HKG_TLP_26: case bắt buộc phiên «Đang diễn ra». Không bấm «Bắt đầu phiên», không tạo phiên (Q-HKG-106: chỉ phiên Công bố xóa được).


### HKG_TLP_27
- blockedCause: ENV
- HKG_TLP_27: case bắt buộc phiên «Đang diễn ra». Không bấm «Bắt đầu phiên», không tạo phiên (Q-HKG-106: chỉ phiên Công bố xóa được).


### HKG_TLP_28
- blockedCause: ENV
- HKG_TLP_28: case bắt buộc phiên «Đang diễn ra». Không bấm «Bắt đầu phiên», không tạo phiên (Q-HKG-106: chỉ phiên Công bố xóa được).


### HKG_TLP_29
- blockedCause: ENV
- HKG_TLP_29: case bắt buộc phiên «Đang diễn ra». Không bấm «Bắt đầu phiên», không tạo phiên (Q-HKG-106: chỉ phiên Công bố xóa được). Thêm: chưa có tài khoản đại diện đơn vị (Q-HKG-110, Q-HKG-01).


### HKG_TLP_30
- blockedCause: ENV
- HKG_TLP_30: case bắt buộc phiên «Đang diễn ra». Không bấm «Bắt đầu phiên», không tạo phiên (Q-HKG-106: chỉ phiên Công bố xóa được). Thêm: chưa có tài khoản khách mời (Q-HKG-01).


### HKG_TLP_31
- blockedCause: ENV
- HKG_TLP_31: case bắt buộc phiên «Đang diễn ra». Không bấm «Bắt đầu phiên», không tạo phiên (Q-HKG-106: chỉ phiên Công bố xóa được).


### HKG_TLP_32
- blockedCause: TOOL
- HKG_TLP_32: case giữ phiên qua 00:00 ngày mai để xem hạn truy cập. Lượt này không chờ qua đêm và không tạo phiên để khỏi để rác (D-01). Q-HKG-133 chưa chốt chữ kỳ vọng.


### HKG_TLP_33
- blockedCause: ENV
- HKG_TLP_33: case bắt buộc phiên «Đang diễn ra». Không bấm «Bắt đầu phiên», không tạo phiên (Q-HKG-106: chỉ phiên Công bố xóa được).


### HKG_TLP_34
- blockedCause: ENV
- HKG_TLP_34: case bắt buộc phiên «Đang diễn ra». Không bấm «Bắt đầu phiên», không tạo phiên (Q-HKG-106: chỉ phiên Công bố xóa được).


### HKG_TLP_35
- blockedCause: ENV
- HKG_TLP_35: case bắt buộc phiên «Đang diễn ra». Không bấm «Bắt đầu phiên», không tạo phiên (Q-HKG-106: chỉ phiên Công bố xóa được).


### HKG_TLP_50
- blockedCause: ENV
- HKG_TLP_50: case bắt buộc phiên «Đang diễn ra». Không bấm «Bắt đầu phiên», không tạo phiên (Q-HKG-106: chỉ phiên Công bố xóa được).


### HKG_TLP_53
- blockedCause: ENV
- HKG_TLP_53: case bắt buộc phiên «Đang diễn ra». Không bấm «Bắt đầu phiên», không tạo phiên (Q-HKG-106: chỉ phiên Công bố xóa được).


### HKG_TLP_54
- blockedCause: ENV
- HKG_TLP_54: case bắt buộc phiên «Đang diễn ra». Không bấm «Bắt đầu phiên», không tạo phiên (Q-HKG-106: chỉ phiên Công bố xóa được).


### HKG_TLP_55
- blockedCause: ENV
- HKG_TLP_55: case bắt buộc phiên «Đang diễn ra». Không bấm «Bắt đầu phiên», không tạo phiên (Q-HKG-106: chỉ phiên Công bố xóa được).


### HKG_TLP_56
- blockedCause: ENV
- HKG_TLP_56: case bắt buộc phiên «Đang diễn ra». Không bấm «Bắt đầu phiên», không tạo phiên (Q-HKG-106: chỉ phiên Công bố xóa được).


### HKG_TLP_57
- blockedCause: ENV
- HKG_TLP_57: case bắt buộc phiên «Đang diễn ra». Không bấm «Bắt đầu phiên», không tạo phiên (Q-HKG-106: chỉ phiên Công bố xóa được).


### HKG_TLP_59
- blockedCause: ENV
- HKG_TLP_59: case bắt buộc phiên «Đang diễn ra». Không bấm «Bắt đầu phiên», không tạo phiên (Q-HKG-106: chỉ phiên Công bố xóa được).


### HKG_TLP_60
- blockedCause: ENV
- HKG_TLP_60: case bắt buộc phiên «Đang diễn ra». Không bấm «Bắt đầu phiên», không tạo phiên (Q-HKG-106: chỉ phiên Công bố xóa được).


### HKG_TLP_04
- blockedCause: DATA
- HKG_TLP_04: DATA: sau Lưu còn 0/30 file ()
- Bằng chứng: evidence/HKG_TLP_04/HKG_TLP_04__loi.png

### HKG_TLP_05
- blockedCause: FEATURE
- HKG_TLP_05: không đặt được ô truy cập chủ đề cho QA-AUTOTEST Thành viên. opts=a admin Email: <email> | CV Chánh Văn phòng Lê Thị Mai SĐT: 0901234502 - Email: <email> | Ct Chủ tịch UBND Nguyễn Văn Thắng SĐT: 0901234501 - Email: <email> | Cv Chuyên viên CNTT Phạm Hoàng Nam SĐT: 0901234504 - Email: <email> | Đb Đại biểu HĐND Lê Văn Cường SĐT: 0901234507 - Email: <email> | Đb Đại biểu HĐND Nguyễn Văn An SĐT: 0901234505 - Email: <email> | Đb Đại biểu HĐND Trần Thị Bình SĐT: 0901234506 - Email: <email> | Gđ Giám đốc Sở KH&ĐT Vũ Quang Huy SĐT: 0901234508 - Email: <email>
- Bằng chứng: evidence/HKG_TLP_05/HKG_TLP_05__khong-dat-truy-cap.png

### HKG_TLP_06
- blockedCause: TOOL
- HKG_TLP_06: TOOL: quá thời gian case
- Bằng chứng: evidence/HKG_TLP_06/HKG_TLP_06__sau-gui.png · evidence/HKG_TLP_06/HKG_TLP_06__loi.png · evidence/HKG_TLP_06/HKG_TLP_06__tim-cn1.png

### HKG_TLP_07
- blockedCause: DATA
- HKG_TLP_07: DATA: sau Lưu còn 0/1 file ()
- Bằng chứng: evidence/HKG_TLP_07/HKG_TLP_07__loi.png

### HKG_TLP_08
- blockedCause: DATA
- HKG_TLP_08: DATA: không dựng được phiên TLP_08: 409
- Bằng chứng: evidence/HKG_TLP_08/HKG_TLP_08__loi.png

### HKG_TLP_09
- blockedCause: DATA
- HKG_TLP_09: DATA: sau Lưu còn 0/2 file ()
- Bằng chứng: evidence/HKG_TLP_09/HKG_TLP_09__loi.png

### HKG_TLP_10
- blockedCause: DATA
- HKG_TLP_10: DATA: không dựng được phiên TLP_10: 409
- Bằng chứng: evidence/HKG_TLP_10/HKG_TLP_10__loi.png

## OBSERVED
## NOT-RUN
- HKG_TLP_43: HKG_TLP_43: không chạy. từ khóa `</table>` / không thực thi — XSS, lane security không được gọi tên.
- HKG_TLP_44: HKG_TLP_44: không chạy. ký tự đại diện SQL `%` `_` — SQLi, lane security không được gọi tên.
- HKG_TLP_12: HKG_TLP_12: ngắt mạch vì blockedCause DATA > 30% các case đã chạy động.
- HKG_TLP_13: HKG_TLP_13: ngắt mạch vì blockedCause DATA > 30% các case đã chạy động.
- HKG_TLP_14: HKG_TLP_14: ngắt mạch vì blockedCause DATA > 30% các case đã chạy động.
- HKG_TLP_15: HKG_TLP_15: ngắt mạch vì blockedCause DATA > 30% các case đã chạy động.
- HKG_TLP_19: HKG_TLP_19: ngắt mạch vì blockedCause DATA > 30% các case đã chạy động.
- HKG_TLP_36: HKG_TLP_36: ngắt mạch vì blockedCause DATA > 30% các case đã chạy động.
- HKG_TLP_37: HKG_TLP_37: ngắt mạch vì blockedCause DATA > 30% các case đã chạy động.
- HKG_TLP_38: HKG_TLP_38: ngắt mạch vì blockedCause DATA > 30% các case đã chạy động.
- HKG_TLP_39: HKG_TLP_39: ngắt mạch vì blockedCause DATA > 30% các case đã chạy động.
- HKG_TLP_40: HKG_TLP_40: ngắt mạch vì blockedCause DATA > 30% các case đã chạy động.
- HKG_TLP_41: HKG_TLP_41: ngắt mạch vì blockedCause DATA > 30% các case đã chạy động.
- HKG_TLP_42: HKG_TLP_42: ngắt mạch vì blockedCause DATA > 30% các case đã chạy động.
- HKG_TLP_45: HKG_TLP_45: ngắt mạch vì blockedCause DATA > 30% các case đã chạy động.
- HKG_TLP_46: HKG_TLP_46: ngắt mạch vì blockedCause DATA > 30% các case đã chạy động.
- HKG_TLP_47: HKG_TLP_47: ngắt mạch vì blockedCause DATA > 30% các case đã chạy động.
- HKG_TLP_48: HKG_TLP_48: ngắt mạch vì blockedCause DATA > 30% các case đã chạy động.
- HKG_TLP_49: HKG_TLP_49: ngắt mạch vì blockedCause DATA > 30% các case đã chạy động.
- HKG_TLP_58: HKG_TLP_58: ngắt mạch vì blockedCause DATA > 30% các case đã chạy động.
- HKG_TLP_61: HKG_TLP_61: ngắt mạch vì blockedCause DATA > 30% các case đã chạy động.
- HKG_TLP_63: HKG_TLP_63: ngắt mạch vì blockedCause DATA > 30% các case đã chạy động.
- HKG_TLP_65: HKG_TLP_65: ngắt mạch vì blockedCause DATA > 30% các case đã chạy động.
- HKG_TLP_66: HKG_TLP_66: ngắt mạch vì blockedCause DATA > 30% các case đã chạy động.

## PASS
HKG_TLP_02 · HKG_TLP_03 · HKG_TLP_11

## Dọn dẹp
- Phiên đã ghi sổ dọn: 9 · CLEANUP_FAILED: 0

## Bài học UI / TC đề xuất
| # | Quan sát trên UI | Case/ID đề xuất | Đã ghi vào CASE-LIST? |
|---|---|---|---|
| L1 | Chưa thấy control mới ngoài bước đã chạy | — | chưa (lượt này chỉ được ghi trong báo cáo) |

## Sổ câu hỏi
### Q-HKG-110 — Đại diện đơn vị
- TLP_29 cũng thiếu tài khoản đại diện
- Cần: BA

### Q-HKG-01 — Tài khoản khách mời
- TLP_30 chưa có khách mời
- Cần: QA

### Q-HKG-133 — Tài liệu hết hạn còn xem được không
- TLP_32 chưa chạy vì phải qua nửa đêm
- Cần: BA

### Q-HKG-107 — Chữ trạng thái rỗng
- TLP_03 chép chữ vùng danh sách, không chấm chữ
- Cần: BA
