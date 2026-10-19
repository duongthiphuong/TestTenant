# Báo cáo kiểm thử — HKG · Tài liệu phiên - Chủ đề, duyệt · phần còn thiếu

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: cf338ca · bundle: app-DGInWKRp.js
- Tài khoản: admin_A (và alias chu_tri, thu_ky, thanh_vien, ho_tro, quan_ly, nguoi_duyet_tl khi case cần — không ghi email)
- Thời điểm: 2026-10-19T09:11:20.394Z → 2026-10-19T09:14:54.674Z
- Run ID: 202610191611 | Môi trường: stag
- Tiến độ: 9 · PASS 1 · FAIL 0 · BLOCKED 4 · OBSERVED 1 · NOT-RUN 3 · INVALIDATED 0
- Cổng dụng cụ đo: ĐẠT — measurement-integrity 29/29 · bộ chấm 4/4 · Vệ sinh dữ liệu: SẠCH
- Phân tầng: T2 (Playwright) · Lane: ui · security không chạy

## Giới hạn của phép đo này
- GET /api/account/my-profile: HTTP 500 (không dùng làm cổng — API cốt lõi là identity by-username, cùng khuôn run-wave4-s1).
- Không bấm «Bắt đầu phiên». Không đổi vai trò.
- Bỏ HKG_TLC_29, HKG_TLC_36, HKG_TLC_50 (security/XSS).
- Case đã có kết quả đo trước đó không chạy lại.
- Không tạo bug ticket.

## FAIL
- (không có)

## BLOCKED
- **HKG_TLC_52**: HKG_TLC_52 9b65243a-6d35-5a9f-1fc9-7dfaa5af30b1: Không thấy lối mở popup tìm kiếm nâng cao ở ô Người duyệt tài liệu chung — Spec mismatch TLPH_24, Blocked không Failed · bằng chứng: evidence/HKG_TLC_52/HKG_TLC_52__popup.png
- **HKG_TLC_53**: HKG_TLC_53 9b65243a-775c-99b6-d5af-ab927b89ac5e: Không mở được popup tìm kiếm nâng cao — Spec mismatch, Blocked không Failed · bằng chứng: evidence/HKG_TLC_53/HKG_TLC_53__popup.png
- **HKG_TLC_54**: HKG_TLC_54 9b65243a-fa83-9c64-04b9-a8046a36983c: Không mở được popup tìm kiếm nâng cao — Spec mismatch, Blocked không Failed · bằng chứng: evidence/HKG_TLC_54/HKG_TLC_54__popup.png
- **HKG_TLC_55**: HKG_TLC_55 9b65243a-cfaa-c7c2-819a-ea6367239bbc: Không mở được popup tìm kiếm nâng cao — Spec mismatch, Blocked không Failed · bằng chứng: evidence/HKG_TLC_55/HKG_TLC_55__popup.png

## NOT-RUN
- **HKG_TLC_29**: Lane security / XSS — không chạy (không được gọi tên trong lượt này).
- **HKG_TLC_36**: Lane security / XSS — không chạy (không được gọi tên trong lượt này).
- **HKG_TLC_50**: Lane security / XSS — không chạy (không được gọi tên trong lượt này).

## OBSERVED
- **HKG_TLC_65**: lưu gán chuẩn bị: Cập nhật phiên họp thành công

## PASS
TLC_61

## Dọn dẹp
- Đã dọn theo id của RUN_ID 202610191611: 7 phiên · sạch 7 · CLEANUP_FAILED 0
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