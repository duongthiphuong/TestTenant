# Báo cáo kiểm thử — HKG · Tài liệu phiên - Chủ đề, duyệt · phần còn thiếu

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: c1db645 · bundle: app-CYedtNye.js
- Tài khoản: admin_A (và alias chu_tri, thu_ky, thanh_vien, ho_tro, quan_ly, nguoi_duyet_tl khi case cần — không ghi email)
- Thời điểm: 2026-10-22T06:20:36.067Z → 2026-10-22T06:25:06.078Z
- Run ID: 202610221320 | Môi trường: stag
- Tiến độ: 9 · PASS 0 · FAIL 0 · BLOCKED 5 · OBSERVED 1 · NOT-RUN 3 · INVALIDATED 0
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
- **HKG_TLC_66**: HKG_TLC_66 7174243a-efe7-f44c-5e47-efef501ed31f: không có tài liệu Đã duyệt do chu_tri tải trong phòng · bằng chứng: evidence/HKG_TLC_66/HKG_TLC_66__khong-vao-phong.png
- **HKG_TLC_67**: HKG_TLC_67 7274243a-01fd-7d67-3bdc-ccf5186a2b25: không có tài liệu Đã duyệt trong phòng · bằng chứng: evidence/HKG_TLC_67/HKG_TLC_67__khong-vao-phong.png
- **HKG_TLC_90**: HKG_TLC_90 7374243a-4efe-b3a1-957d-6eabe9b7e0e7: HKG_TLC_89 cùng lượt không PASS — case này Blocked, không Failed
- **HKG_TLC_86**: HKG_TLC_86 7574243a-0070-f121-137c-b2680fc133f3: HKG_TLC_85 cùng lượt không PASS — Blocked, không Failed
- **HKG_TLC_96**: HKG_TLC_96 7574243a-9196-8179-3a31-e3fc3ee3eddb: HKG_TLC_94 cùng lượt không PASS — Blocked, không Failed

## NOT-RUN
- **HKG_TLC_29**: Lane security / XSS — không chạy (không được gọi tên trong lượt này).
- **HKG_TLC_36**: Lane security / XSS — không chạy (không được gọi tên trong lượt này).
- **HKG_TLC_50**: Lane security / XSS — không chạy (không được gọi tên trong lượt này).

## OBSERVED
- **HKG_TLC_65**: lưu gán chuẩn bị: Cập nhật phiên họp thành công

## PASS
(không có)

## Dọn dẹp
- Đã dọn theo id của RUN_ID 202610221320: 7 phiên · sạch 7 · CLEANUP_FAILED 0
- Sweeper đọc lại còn: 0

## Sổ câu hỏi
### Q-HKG-134 — Thông báo gán người chuẩn bị
- Phát sinh ở: HKG_TLC_65
- Vấn đề: Chữ và kênh chưa chốt
- Ảnh hưởng: TLC_65 TLC_88

## Bài học UI / TC đề xuất
| # | Quan sát | Đề xuất | Đã ghi CASE-LIST? |
|---|---|---|---|
| L1 | Form Tạo mới tab Tài liệu có hoặc không «Thêm chủ đề» — xem TLC_01 | giữ Q-HKG-148 | chưa (lượt này không sửa file khác) |