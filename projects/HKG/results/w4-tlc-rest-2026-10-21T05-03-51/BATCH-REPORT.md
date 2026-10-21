# Báo cáo kiểm thử — HKG · Tài liệu phiên - Chủ đề, duyệt · phần còn thiếu

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: 2382e76 · bundle: app-B_LPo9Cl.js
- Tài khoản: admin_A (và alias chu_tri, thu_ky, thanh_vien, ho_tro, quan_ly, nguoi_duyet_tl khi case cần — không ghi email)
- Thời điểm: 2026-10-21T05:03:51.164Z → 2026-10-21T05:06:02.700Z
- Run ID: 202610211203 | Môi trường: stag
- Tiến độ: 6 · PASS 0 · FAIL 1 · BLOCKED 2 · OBSERVED 0 · NOT-RUN 3 · INVALIDATED 0
- Cổng dụng cụ đo: ĐẠT — measurement-integrity 29/29 · bộ chấm 4/4 · Vệ sinh dữ liệu: SẠCH
- Phân tầng: T2 (Playwright) · Lane: ui · security không chạy

## Giới hạn của phép đo này
- GET /api/account/my-profile: HTTP 200 (không dùng làm cổng — API cốt lõi là identity by-username, cùng khuôn run-wave4-s1).
- Không bấm «Bắt đầu phiên». Không đổi vai trò.
- Bỏ HKG_TLC_29, HKG_TLC_36, HKG_TLC_50 (security/XSS).
- Case đã có kết quả đo trước đó không chạy lại.
- Không tạo bug ticket.

## FAIL
- **HKG_TLC_07**: ✓ Hiện File chờ xác nhận (25) hoặc đủ 25 dòng chờ (Thêm tài liệu Kéo file từ máy vào để xem trước. Bấm Xác nhận mới gắn tài liệu và) · ✗ Lưới có 25 dòng (0) · ✓ Không có phân trang (pagination=0) · bằng chứng: evidence/HKG_TLC_07/HKG_TLC_07__luoi-25.png

## BLOCKED
- **HKG_TLC_05**: HKG_TLC_05 056f243a-945b-649b-77a9-dc82cd87b2c4: không bấm được «Xem» trên dòng tài liệu · bằng chứng: evidence/HKG_TLC_05/HKG_TLC_05__truoc.png, evidence/HKG_TLC_05/HKG_TLC_05__sau.png
- **HKG_TLC_17**: HKG_TLC_17 066f243a-af22-00a9-b9e3-f0294bc9864c: chu_tri không tải được tài liệu trong phòng (415 hoặc không có Thêm tài liệu) — Blocked, không Failed · bằng chứng: evidence/HKG_TLC_17/HKG_TLC_17__upload-415.png

## NOT-RUN
- **HKG_TLC_29**: Lane security / XSS — không chạy (không được gọi tên trong lượt này).
- **HKG_TLC_36**: Lane security / XSS — không chạy (không được gọi tên trong lượt này).
- **HKG_TLC_50**: Lane security / XSS — không chạy (không được gọi tên trong lượt này).

## OBSERVED
- (không có)

## PASS
(không có)

## Dọn dẹp
- Đã dọn theo id của RUN_ID 202610211203: 4 phiên · sạch 4 · CLEANUP_FAILED 0
- Sweeper đọc lại còn: 0

## Sổ câu hỏi
- (không phát sinh câu mới)

## Bài học UI / TC đề xuất
| # | Quan sát | Đề xuất | Đã ghi CASE-LIST? |
|---|---|---|---|
| L1 | Form Tạo mới tab Tài liệu có hoặc không «Thêm chủ đề» — xem TLC_01 | giữ Q-HKG-148 | chưa (lượt này không sửa file khác) |