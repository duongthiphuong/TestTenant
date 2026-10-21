> **INVALIDATED** — không trích số lượt này sang báo cáo khác.

# Báo cáo kiểm thử — HKG · Tài liệu phiên - Chủ đề, duyệt · phần còn thiếu

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: 2382e76 · bundle: app-B_LPo9Cl.js
- Tài khoản: admin_A (và alias chu_tri, thu_ky, thanh_vien, ho_tro, quan_ly, nguoi_duyet_tl khi case cần — không ghi email)
- Thời điểm: 2026-10-21T05:10:23.502Z → 2026-10-21T05:15:59.065Z
- Run ID: 202610211210 | Môi trường: stag
- Tiến độ: 8 · PASS 0 · FAIL 0 · BLOCKED 3 · OBSERVED 1 · NOT-RUN 3 · INVALIDATED 1
- Cổng dụng cụ đo: ĐẠT — measurement-integrity 29/29 · bộ chấm 4/4 · Vệ sinh dữ liệu: INVALIDATED — vệ sinh dữ liệu: INVALIDATED — 1/5 mẫu (NGAN_BAT_THUONG=1)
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
- **HKG_TLC_71**: HKG_TLC_71 0c6f243a-db1c-a9b3-a005-68a90f478da8: locator.click: Timeout 30000ms exceeded. · bằng chứng: evidence/HKG_TLC_71/HKG_TLC_71__loi.png
- **HKG_TLC_66**: HKG_TLC_66 0d6f243a-3451-ff0d-6a1d-a055d4edad53: không có tài liệu Đã duyệt do chu_tri tải trong phòng · bằng chứng: evidence/HKG_TLC_66/HKG_TLC_66__upload-415.png
- **HKG_TLC_67**: HKG_TLC_67 0e6f243a-e237-b58b-fe24-62d95291e7ea: không có tài liệu Đã duyệt trong phòng · bằng chứng: evidence/HKG_TLC_67/HKG_TLC_67__upload-415.png

## NOT-RUN
- **HKG_TLC_29**: Lane security / XSS — không chạy (không được gọi tên trong lượt này).
- **HKG_TLC_36**: Lane security / XSS — không chạy (không được gọi tên trong lượt này).
- **HKG_TLC_50**: Lane security / XSS — không chạy (không được gọi tên trong lượt này).

## OBSERVED
- **HKG_TLC_65**: lưu gán chuẩn bị: Cập nhật phiên họp thành công

## PASS
(không có)

## Dọn dẹp
- Đã dọn theo id của RUN_ID 202610211210: 7 phiên · sạch 7 · CLEANUP_FAILED 0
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