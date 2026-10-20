> CẢNH BÁO TOÀN VẸN — INVALIDATED phần đọc trạng thái sau Gửi duyệt: rowNow trả dòng DOM cũ nếu dòng còn tồn tại. Không trích số liệu lượt này; xem lượt đối chứng ngày 20/10 tại ../qa50-resume-20261020/BATCH-REPORT.md. Giữ nguyên bản ghi để điều tra.

# Báo cáo kiểm thử — HKG · Phiên họp - Vòng đời (phần còn thiếu)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: 96341f8
- Tài khoản: admin_A · quan_ly · chu_tri · thu_ky · thanh_vien (alias, không ghi bí mật)
- Thời điểm: 2026-10-19T12:29:50.236Z → (đang chạy)
- Run ID: 202610191929 | Môi trường: stag
- Tiến độ: 7 đã ghi · PASS 0 · FAIL 7 · BLOCKED 0 · INVALIDATED 0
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
### HKG_VDP_27
- HKG_VDP_27 — sau Gửi Duyệt toast="Gửi duyệt phiên họp thành công" · dòng=" QA-AUTOTEST VDP_27 202610191929 QA-AUTOTEST-FIX-LOAI-W2 09:00 20/10/2026 11:00 20/10/2026 Phòng họp Hội đồng Nhân dân (Phòng 202) Bản nháp "
- Bằng chứng: evidence\HKG_VDP_27\HKG_VDP_27__dung-that-bai.png

### HKG_VDP_31
- HKG_VDP_31 — sau Gửi Duyệt toast="Gửi duyệt phiên họp thành công" · dòng=" QA-AUTOTEST VDP_31 202610191929 QA-AUTOTEST-FIX-LOAI-W2 09:00 20/10/2026 11:00 20/10/2026 Phòng họp Hội đồng Nhân dân (Phòng 202) Bản nháp "
- Bằng chứng: evidence\HKG_VDP_31\HKG_VDP_31__dung-that-bai.png

### HKG_VDP_65
- HKG_VDP_65 — sau Gửi Duyệt toast="Gửi duyệt phiên họp thành công" · dòng=" QA-AUTOTEST VDP_65 202610191929 QA-AUTOTEST-FIX-LOAI-W2 09:00 20/10/2026 11:00 20/10/2026 Phòng họp Hội đồng Nhân dân (Phòng 202) Bản nháp "
- Bằng chứng: evidence\HKG_VDP_65\HKG_VDP_65__dung-that-bai.png

### HKG_VDP_73
- HKG_VDP_73 — chờ duyệt: sau Gửi Duyệt toast="Gửi duyệt phiên họp thành công" · dòng=" QA-AUTOTEST VDP_73 202610191929 CD QA-AUTOTEST-FIX-LOAI-W2 09:00 20/10/2026 11:00 20/10/2026 Phòng họp Hội đồng Nhân dân (Phòng 202) Bản nháp "
- Bằng chứng: evidence\HKG_VDP_73\HKG_VDP_73__dung-that-bai.png

### HKG_VDP_74
- HKG_VDP_74 — sau Gửi Duyệt toast="Gửi duyệt phiên họp thành công" · dòng=" QA-AUTOTEST VDP_74 202610191929 CD QA-AUTOTEST-FIX-LOAI-W2 09:00 20/10/2026 11:00 20/10/2026 Phòng họp Hội đồng Nhân dân (Phòng 202) Bản nháp "
- Bằng chứng: evidence\HKG_VDP_74\HKG_VDP_74__dung-that-bai.png

### HKG_VDP_75
- HKG_VDP_75 — sau Gửi Duyệt toast="Gửi duyệt phiên họp thành công" · dòng=" QA-AUTOTEST VDP_75 202610191929 QA-AUTOTEST-FIX-LOAI-W2 09:00 20/10/2026 11:00 20/10/2026 Phòng họp Hội đồng Nhân dân (Phòng 202) Bản nháp "
- Bằng chứng: evidence\HKG_VDP_75\HKG_VDP_75__dung-that-bai.png

### HKG_VDP_83
- HKG_VDP_83 — sau Gửi Duyệt toast="Gửi duyệt phiên họp thành công" · dòng=" QA-AUTOTEST VDP_83 202610191929 QA-AUTOTEST-FIX-LOAI-W2 09:00 20/10/2026 11:00 20/10/2026 Phòng họp Hội đồng Nhân dân (Phòng 202) Bản nháp "
- Bằng chứng: evidence\HKG_VDP_83\HKG_VDP_83__dung-that-bai.png

## BLOCKED
## PASS
Không có.

## Dọn dẹp
- Đã dọn theo đúng RUN_ID `202610191929`, chỉ phiên còn xóa được. Không xóa phiên của lượt khác.
- Sau khi đọc lại, số phiên QA-AUTOTEST của RUN_ID này còn lại: chưa quét cuối

## Bài học UI / TC đề xuất
Chưa thấy control mới ngoài những gì sheet Vòng đời và sheet Tạo/Sửa phiên đã có (tab Nội dung, nút Thêm nội dung).