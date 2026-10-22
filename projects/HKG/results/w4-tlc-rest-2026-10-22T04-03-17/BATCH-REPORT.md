> **INVALIDATED (E-02):** không trích số hoặc verdict từ lượt này. Luồng đăng nhập/API đã quan sát có lúc về domain cũ; cần đo lại bằng guard origin/issuer. Giữ hồ sơ để điều tra dụng cụ.

# Báo cáo kiểm thử — HKG · Tài liệu phiên - Chủ đề, duyệt · phần còn thiếu

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: c1db645 · bundle: app-CYedtNye.js
- Tài khoản: admin_A (và alias chu_tri, thu_ky, thanh_vien, ho_tro, quan_ly, nguoi_duyet_tl khi case cần — không ghi email)
- Thời điểm: 2026-10-22T04:03:17.218Z → 2026-10-22T04:06:59.228Z
- Run ID: 202610221103 | Môi trường: stag
- Tiến độ: 9 · PASS 0 · FAIL 0 · BLOCKED 6 · OBSERVED 0 · NOT-RUN 3 · INVALIDATED 0
- Cổng dụng cụ đo: ĐẠT — measurement-integrity 29/29 · bộ chấm 4/4 · Vệ sinh dữ liệu: SẠCH
- Phân tầng: T2 (Playwright) · Lane: ui · security không chạy

## Giới hạn của phép đo này
- GET /api/account/my-profile: HTTP 200 (không dùng làm cổng — API cốt lõi là identity by-username, cùng khuôn run-wave4-s1).
- odata contains không trả danh sách (HTTP 401) — chỉ dọn id đã tạo của RUN_ID này
- Không bấm «Bắt đầu phiên». Không đổi vai trò.
- Bỏ HKG_TLC_29, HKG_TLC_36, HKG_TLC_50 (security/XSS).
- Case đã có kết quả đo trước đó không chạy lại.
- Không tạo bug ticket.

## FAIL
- (không có)

## BLOCKED
- **HKG_TLC_66**: HKG_TLC_66 f473243a-4543-dc39-8515-3484db3481d3: không có tài liệu Đã duyệt do chu_tri tải trong phòng · bằng chứng: evidence/HKG_TLC_66/HKG_TLC_66__khong-vao-phong.png
- **HKG_TLC_67**: HKG_TLC_67 f573243a-1f65-fdbd-b82c-45b38f76476f: không có tài liệu Đã duyệt trong phòng · bằng chứng: evidence/HKG_TLC_67/HKG_TLC_67__khong-vao-phong.png
- **HKG_TLC_90**: HKG_TLC_90 : Không dựng được phiên QA-AUTOTEST TLC_90 202610221103: 401 "\r\n<!DOCTYPE html>\r\n<html lang=\"en\" dir=\"\">\r\n\r\n<head>\r\n\r\n    \r\n\r\n\r\n    <title>H&#x1ECD;p th&#xF4;ng minh - iMeeting</title>\r\n\r\n    <meta name=\"viewport\" content=\"width=dev · bằng chứng: evidence/HKG_TLC_90/HKG_TLC_90__loi.png
- **HKG_TLC_65**: HKG_TLC_65 : Không dựng được phiên QA-AUTOTEST TLC_65 202610221103: 401 "\r\n<!DOCTYPE html>\r\n<html lang=\"en\" dir=\"\">\r\n\r\n<head>\r\n\r\n    \r\n\r\n\r\n    <title>H&#x1ECD;p th&#xF4;ng minh - iMeeting</title>\r\n\r\n    <meta name=\"viewport\" content=\"width=dev · bằng chứng: evidence/HKG_TLC_65/HKG_TLC_65__loi.png
- **HKG_TLC_86**: HKG_TLC_86 : Không dựng được phiên QA-AUTOTEST TLC_86 202610221103: 401 "\r\n<!DOCTYPE html>\r\n<html lang=\"en\" dir=\"\">\r\n\r\n<head>\r\n\r\n    \r\n\r\n\r\n    <title>H&#x1ECD;p th&#xF4;ng minh - iMeeting</title>\r\n\r\n    <meta name=\"viewport\" content=\"width=dev · bằng chứng: evidence/HKG_TLC_86/HKG_TLC_86__loi.png
- **HKG_TLC_96**: HKG_TLC_96 : DATA: không dựng được phiên nháp QA-AUTOTEST TLC_96 202610221103: 401 · bằng chứng: evidence/HKG_TLC_96/HKG_TLC_96__loi.png

## NOT-RUN
- **HKG_TLC_29**: Lane security / XSS — không chạy (không được gọi tên trong lượt này).
- **HKG_TLC_36**: Lane security / XSS — không chạy (không được gọi tên trong lượt này).
- **HKG_TLC_50**: Lane security / XSS — không chạy (không được gọi tên trong lượt này).

## OBSERVED
- (không có)

## PASS
(không có)

## Dọn dẹp
- Đã dọn theo id của RUN_ID 202610221103: 2 phiên · sạch 2 · CLEANUP_FAILED 0
- Sweeper đọc lại còn: ?

## Sổ câu hỏi
- (không phát sinh câu mới)

## Bài học UI / TC đề xuất
| # | Quan sát | Đề xuất | Đã ghi CASE-LIST? |
|---|---|---|---|
| L1 | Form Tạo mới tab Tài liệu có hoặc không «Thêm chủ đề» — xem TLC_01 | giữ Q-HKG-148 | chưa (lượt này không sửa file khác) |