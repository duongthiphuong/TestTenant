# Báo cáo kiểm thử — HKG · Phiên họp - Vòng đời (phần còn thiếu)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: 96341f8
- Tài khoản: admin_A · quan_ly · chu_tri · thu_ky · thanh_vien (alias, không ghi bí mật)
- Thời điểm: 2026-10-20T02:44:46.214Z → 2026-10-20T03:04:02.031Z
- Run ID: 202610200944 | Môi trường: stag
- Tiến độ: 8 đã ghi · PASS 5 · FAIL 1 · BLOCKED 2 · INVALIDATED 0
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
### HKG_VDP_73
- HKG_VDP_73 — chu_tri × form Sửa — Bản nháp: ["Lưu","Gửi Duyệt","Đóng"] · Chờ duyệt: ["Lưu","Công bố","Từ chối","Đóng"] · Công bố: ["Lưu","Hủy phiên họp","Đóng"] · kỳ vọng mỗi form thấy được chỉ có «Đóng», và phải thấy phiên Công bố
- Bằng chứng: evidence\HKG_VDP_73\HKG_VDP_73__Công-bố.png

## BLOCKED
### HKG_VDP_74
- SPEC · HKG_VDP_74 — nhãn đọc được (Bản nháp / Chờ duyệt / Công bố + form Thêm mới): Thêm mới | Lưu | Gửi Duyệt | Công bố | Đóng | Bản nháp:Lưu | Bản nháp:Gửi Duyệt | Bản nháp:Đóng | Chờ duyệt:Lưu | Chờ duyệt:Công bố | Chờ duyệt:Từ chối | Chờ duyệt:Đóng | Công bố:Lưu | Công bố:Hủy phiên họp | Công bố:Đóng | panel:Bắt đầu phiên họp. Không mở Đang diễn ra / Hoàn thành (Q-HKG-106), không bấm Bắt đầu phiên. Cách viết hoa không thống nhất thì ghi nhận, không chấm Failed (TC). Chính tả có dấu trên các nhãn đã đọc.
- Bằng chứng: evidence\HKG_VDP_74\HKG_VDP_74__ket-qua.png

### HKG_VDP_75
- SPEC · HKG_VDP_75 — hai thao tác đều báo thành công — ghi đè im lặng thì chỉ ghi nhận (R-7, Q-HKG-81). Công bố="Công bố phiên họp thành công" · Từ chối="Từ chối phiên họp thành công" · dòng=" QA-AUTOTEST VDP_75 202610200944 QA-AUTOTEST-FIX-LOAI-W2 09:00 21/10/2026 11:00 21/10/2026 Phòng họp Hội đồng Nhân dân (Phòng 202) Từ chối "
- Bằng chứng: evidence\HKG_VDP_75\HKG_VDP_75__ket-qua.png

## PASS
`HKG_VDP_27` · `HKG_VDP_31` · `HKG_VDP_65` · `HKG_VDP_83` · `HKG_VDP_84`

## Dọn dẹp
- Đã dọn theo đúng RUN_ID `202610200944`, chỉ phiên còn xóa được. Không xóa phiên của lượt khác.
- Sau khi đọc lại, số phiên QA-AUTOTEST của RUN_ID này còn lại: 0
- Chi tiết còn lại: 0

## Bài học UI / TC đề xuất
Chưa thấy control mới ngoài những gì sheet Vòng đời và sheet Tạo/Sửa phiên đã có (tab Nội dung, nút Thêm nội dung).