# Báo cáo kiểm thử — HKG · Tài liệu phiên - Chủ đề, duyệt · phần còn thiếu

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: d9d803e · bundle: app-CSnCzPtx.js
- Tài khoản: admin_A (và alias chu_tri, thu_ky, thanh_vien, ho_tro, quan_ly, nguoi_duyet_tl khi case cần — không ghi email)
- Thời điểm: 2026-12-02T11:15:23.428Z → 2026-12-02T11:17:51.256Z
- Run ID: 202612021815 | Môi trường: stag
- Tiến độ: 6 · PASS 0 · FAIL 0 · BLOCKED 3 · OBSERVED 0 · NOT-RUN 3 · INVALIDATED 0
- Cổng dụng cụ đo: ĐẠT — measurement-integrity 29/29 · bộ chấm 4/4 · Vệ sinh dữ liệu: SẠCH
- Phân tầng: T2 (Playwright) · Lane: ui · security không chạy

## Giới hạn của phép đo này
- GET /api/account/my-profile: HTTP 200 (không dùng làm cổng — API cốt lõi là identity by-username, cùng khuôn run-wave4-s1).
- Không bấm «Bắt đầu phiên». Không đổi vai trò.
- Bỏ HKG_TLC_29, HKG_TLC_36, HKG_TLC_50 (security/XSS).
- Case đã có kết quả đo trước đó không chạy lại.
- Không tạo bug ticket.

## FAIL
- (không có)

## BLOCKED
- **HKG_TLC_52**: HKG_TLC_52 a448253a-3f89-2667-55fc-9fc7fb7c35c6: Không thấy lối mở popup tìm kiếm nâng cao ở ô Người duyệt tài liệu chung — Spec mismatch TLPH_24, Blocked không Failed · bằng chứng: evidence/HKG_TLC_52/HKG_TLC_52__popup.png
- **HKG_TLC_53**: HKG_TLC_53 a548253a-f129-2b94-239c-97063b537241: Không mở được popup tìm kiếm nâng cao — Spec mismatch, Blocked không Failed · bằng chứng: evidence/HKG_TLC_53/HKG_TLC_53__popup.png
- **HKG_TLC_54**: HKG_TLC_54 a548253a-b9d7-af6a-3974-21deb6ce0ed7: Không mở được popup tìm kiếm nâng cao — Spec mismatch, Blocked không Failed · bằng chứng: evidence/HKG_TLC_54/HKG_TLC_54__popup.png

## NOT-RUN
- **HKG_TLC_29**: Lane security / XSS — không chạy (không được gọi tên trong lượt này).
- **HKG_TLC_36**: Lane security / XSS — không chạy (không được gọi tên trong lượt này).
- **HKG_TLC_50**: Lane security / XSS — không chạy (không được gọi tên trong lượt này).

## OBSERVED
- (không có)

## PASS
(không có)

## Dọn dẹp
- Đã dọn theo id của RUN_ID 202612021815: 4 phiên · sạch 4 · CLEANUP_FAILED 0
- Sweeper đọc lại còn: 0

## Sổ câu hỏi
- (không phát sinh câu mới)

## Bài học UI / TC đề xuất
| # | Quan sát | Đề xuất | Đã ghi CASE-LIST? |
|---|---|---|---|
| L1 | Form Tạo mới tab Tài liệu có hoặc không «Thêm chủ đề» — xem TLC_01 | giữ Q-HKG-148 | chưa (lượt này không sửa file khác) |