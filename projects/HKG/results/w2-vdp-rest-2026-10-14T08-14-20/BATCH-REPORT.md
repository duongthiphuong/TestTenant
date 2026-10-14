# Báo cáo kiểm thử — HKG · Phiên họp - Vòng đời (phần còn thiếu)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: bddf120
- Tài khoản: admin_A · quan_ly · chu_tri · thu_ky · thanh_vien (alias, không ghi bí mật)
- Thời điểm: 2026-10-14T08:14:20.204Z → (đang chạy)
- Run ID: 202610141514 | Môi trường: stag
- Tiến độ: 25 đã ghi · PASS 4 · FAIL 0 · BLOCKED 21 · INVALIDATED 0
- Cổng dụng cụ đo: ĐẠT — self-test 2/2 · lọc mẫu 4/4 · Vệ sinh dữ liệu: SẠCH
- Phân tầng đã dùng: T2 (Playwright, logic cố định)
- Lane đã chạy: ui · api 0 · security 0 (không gọi tên) · perf 0 · et 0

## Giới hạn của phép đo này
- Chỉ các `HKG_VDP_*` chưa có kết quả ở các lượt `w2-p0` / `w2-p1` / `w2-p2b` trước đó. Case đã có kết quả không chạy lại.
- Không bấm «Bắt đầu phiên». Không kết thúc phiên. Không đổi vai trò, không seed quyền.
- Lane security không chạy.
- Chấm «đổi nội dung phiên Công bố» theo R-28 (D-36, Q-HKG-97 đã đóng): giữ giờ và địa điểm thì không duyệt lại. UI vẫn sang Chờ duyệt thì ghi Spec mismatch, không FAIL.

## NOT-RUN
- `HKG_VDP_76` — lane security (thanh_vien gọi API duyệt/hủy) — không chạy vì lượt này không gọi tên lane security
- `HKG_VDP_77` — lane security (chu_tri gọi API duyệt) — không chạy vì lượt này không gọi tên lane security
- `HKG_VDP_78` — lane security (API bắt đầu phiên Bản nháp) — không chạy vì lượt này không gọi tên lane security

## BLOCKED vì không được bắt đầu phiên (Q-HKG-106)
Phiên Đang diễn ra / Hoàn thành không xóa được. Các case sau không được đo trên UI.
- `HKG_VDP_36` — Hủy phiên Đang diễn ra — phải bấm Bắt đầu phiên
- `HKG_VDP_39` — Thư ký bắt đầu phiên
- `HKG_VDP_41` — Bắt đầu trước giờ — phải bấm Bắt đầu phiên
- `HKG_VDP_44` — Chủ trì bắt đầu rồi kết thúc phiên
- `HKG_VDP_45` — Diễn biến lúc bắt đầu phiên
- `HKG_VDP_46` — Quá giờ kết thúc — phải bắt đầu phiên rồi chờ
- `HKG_VDP_47` — Sửa phiên Hoàn thành — phải bắt đầu và kết thúc
- `HKG_VDP_48` — Nút phiên Hoàn thành — phải bắt đầu và kết thúc
- `HKG_VDP_49` — Sửa địa điểm khi Đang diễn ra — phải bắt đầu phiên
- `HKG_VDP_50` — Kéo dài giờ khi Đang diễn ra — phải bắt đầu phiên
- `HKG_VDP_51` — Thêm nội dung khoảng đã qua — phải bắt đầu phiên
- `HKG_VDP_52` — Xóa nội dung đang diễn ra — phải bắt đầu phiên
- `HKG_VDP_53` — Xóa nội dung chưa diễn ra khi phiên đang chạy — phải bắt đầu phiên
- `HKG_VDP_59` — Xóa phiên Đang diễn ra — phải bắt đầu phiên
- `HKG_VDP_60` — Xóa phiên Hoàn thành — phải bắt đầu và kết thúc
- `HKG_VDP_70` — Footer admin khi Đang diễn ra — phải bắt đầu phiên
- `HKG_VDP_79` — Thêm khách khi Đang diễn ra — phải bắt đầu phiên
- `HKG_VDP_80` — Kéo dài giờ trùng phòng khi Đang diễn ra — phải bắt đầu phiên
- `HKG_VDP_81` — Thêm nội dung chưa diễn ra khi Đang diễn ra — phải bắt đầu phiên

## FAIL
Không có.

## BLOCKED
### HKG_VDP_36
- DATA · HKG_VDP_36 — Hủy phiên Đang diễn ra — phải bấm Bắt đầu phiên. Q-HKG-106: phiên Đang diễn ra không xóa được, phiên Hoàn thành không xóa được. Không bấm «Bắt đầu phiên», không tạo phiên cho case này.
- Bằng chứng: không thao tác UI

### HKG_VDP_39
- DATA · HKG_VDP_39 — Thư ký bắt đầu phiên. Q-HKG-106: phiên Đang diễn ra không xóa được, phiên Hoàn thành không xóa được. Không bấm «Bắt đầu phiên», không tạo phiên cho case này.
- Bằng chứng: không thao tác UI

### HKG_VDP_41
- DATA · HKG_VDP_41 — Bắt đầu trước giờ — phải bấm Bắt đầu phiên. Q-HKG-106: phiên Đang diễn ra không xóa được, phiên Hoàn thành không xóa được. Không bấm «Bắt đầu phiên», không tạo phiên cho case này.
- Bằng chứng: không thao tác UI

### HKG_VDP_44
- DATA · HKG_VDP_44 — Chủ trì bắt đầu rồi kết thúc phiên. Q-HKG-106: phiên Đang diễn ra không xóa được, phiên Hoàn thành không xóa được. Không bấm «Bắt đầu phiên», không tạo phiên cho case này.
- Bằng chứng: không thao tác UI

### HKG_VDP_45
- DATA · HKG_VDP_45 — Diễn biến lúc bắt đầu phiên. Q-HKG-106: phiên Đang diễn ra không xóa được, phiên Hoàn thành không xóa được. Không bấm «Bắt đầu phiên», không tạo phiên cho case này.
- Bằng chứng: không thao tác UI

### HKG_VDP_46
- DATA · HKG_VDP_46 — Quá giờ kết thúc — phải bắt đầu phiên rồi chờ. Q-HKG-106: phiên Đang diễn ra không xóa được, phiên Hoàn thành không xóa được. Không bấm «Bắt đầu phiên», không tạo phiên cho case này.
- Bằng chứng: không thao tác UI

### HKG_VDP_47
- DATA · HKG_VDP_47 — Sửa phiên Hoàn thành — phải bắt đầu và kết thúc. Q-HKG-106: phiên Đang diễn ra không xóa được, phiên Hoàn thành không xóa được. Không bấm «Bắt đầu phiên», không tạo phiên cho case này.
- Bằng chứng: không thao tác UI

### HKG_VDP_48
- DATA · HKG_VDP_48 — Nút phiên Hoàn thành — phải bắt đầu và kết thúc. Q-HKG-106: phiên Đang diễn ra không xóa được, phiên Hoàn thành không xóa được. Không bấm «Bắt đầu phiên», không tạo phiên cho case này.
- Bằng chứng: không thao tác UI

### HKG_VDP_49
- DATA · HKG_VDP_49 — Sửa địa điểm khi Đang diễn ra — phải bắt đầu phiên. Q-HKG-106: phiên Đang diễn ra không xóa được, phiên Hoàn thành không xóa được. Không bấm «Bắt đầu phiên», không tạo phiên cho case này.
- Bằng chứng: không thao tác UI

### HKG_VDP_50
- DATA · HKG_VDP_50 — Kéo dài giờ khi Đang diễn ra — phải bắt đầu phiên. Q-HKG-106: phiên Đang diễn ra không xóa được, phiên Hoàn thành không xóa được. Không bấm «Bắt đầu phiên», không tạo phiên cho case này.
- Bằng chứng: không thao tác UI

### HKG_VDP_51
- DATA · HKG_VDP_51 — Thêm nội dung khoảng đã qua — phải bắt đầu phiên. Q-HKG-106: phiên Đang diễn ra không xóa được, phiên Hoàn thành không xóa được. Không bấm «Bắt đầu phiên», không tạo phiên cho case này.
- Bằng chứng: không thao tác UI

### HKG_VDP_52
- DATA · HKG_VDP_52 — Xóa nội dung đang diễn ra — phải bắt đầu phiên. Q-HKG-106: phiên Đang diễn ra không xóa được, phiên Hoàn thành không xóa được. Không bấm «Bắt đầu phiên», không tạo phiên cho case này.
- Bằng chứng: không thao tác UI

### HKG_VDP_53
- DATA · HKG_VDP_53 — Xóa nội dung chưa diễn ra khi phiên đang chạy — phải bắt đầu phiên. Q-HKG-106: phiên Đang diễn ra không xóa được, phiên Hoàn thành không xóa được. Không bấm «Bắt đầu phiên», không tạo phiên cho case này.
- Bằng chứng: không thao tác UI

### HKG_VDP_59
- DATA · HKG_VDP_59 — Xóa phiên Đang diễn ra — phải bắt đầu phiên. Q-HKG-106: phiên Đang diễn ra không xóa được, phiên Hoàn thành không xóa được. Không bấm «Bắt đầu phiên», không tạo phiên cho case này.
- Bằng chứng: không thao tác UI

### HKG_VDP_60
- DATA · HKG_VDP_60 — Xóa phiên Hoàn thành — phải bắt đầu và kết thúc. Q-HKG-106: phiên Đang diễn ra không xóa được, phiên Hoàn thành không xóa được. Không bấm «Bắt đầu phiên», không tạo phiên cho case này.
- Bằng chứng: không thao tác UI

### HKG_VDP_70
- DATA · HKG_VDP_70 — Footer admin khi Đang diễn ra — phải bắt đầu phiên. Q-HKG-106: phiên Đang diễn ra không xóa được, phiên Hoàn thành không xóa được. Không bấm «Bắt đầu phiên», không tạo phiên cho case này.
- Bằng chứng: không thao tác UI

### HKG_VDP_79
- DATA · HKG_VDP_79 — Thêm khách khi Đang diễn ra — phải bắt đầu phiên. Q-HKG-106: phiên Đang diễn ra không xóa được, phiên Hoàn thành không xóa được. Không bấm «Bắt đầu phiên», không tạo phiên cho case này.
- Bằng chứng: không thao tác UI

### HKG_VDP_80
- DATA · HKG_VDP_80 — Kéo dài giờ trùng phòng khi Đang diễn ra — phải bắt đầu phiên. Q-HKG-106: phiên Đang diễn ra không xóa được, phiên Hoàn thành không xóa được. Không bấm «Bắt đầu phiên», không tạo phiên cho case này.
- Bằng chứng: không thao tác UI

### HKG_VDP_81
- DATA · HKG_VDP_81 — Thêm nội dung chưa diễn ra khi Đang diễn ra — phải bắt đầu phiên. Q-HKG-106: phiên Đang diễn ra không xóa được, phiên Hoàn thành không xóa được. Không bấm «Bắt đầu phiên», không tạo phiên cho case này.
- Bằng chứng: không thao tác UI

### HKG_VDP_25
- TOOL · HKG_VDP_25 — lỗi dụng cụ/UI: quá 5 phút
- Bằng chứng: evidence\HKG_VDP_25\HKG_VDP_25__loi.png

### HKG_VDP_26
- TOOL · HKG_VDP_26 — lỗi dụng cụ/UI: locator.fill: Timeout 30000ms exceeded.
- Bằng chứng: evidence\HKG_VDP_26\HKG_VDP_26__loi.png

## PASS
`HKG_VDP_03` · `HKG_VDP_17` · `HKG_VDP_19` · `HKG_VDP_20`

## Dọn dẹp
- Đã dọn theo đúng RUN_ID `202610141514`, chỉ phiên còn xóa được. Không xóa phiên của lượt khác.
- Sau khi đọc lại, số phiên QA-AUTOTEST của RUN_ID này còn lại: chưa quét cuối

## Bài học UI / TC đề xuất
Chưa thấy control mới ngoài những gì sheet Vòng đời và sheet Tạo/Sửa phiên đã có (tab Nội dung, nút Thêm nội dung).