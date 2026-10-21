# Báo cáo kiểm thử — HKG · Tài liệu phiên - Chủ đề, duyệt · phần còn thiếu

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: 2382e76 · bundle: app-B_LPo9Cl.js
- Tài khoản: admin_A (và alias chu_tri, thu_ky, thanh_vien, ho_tro, quan_ly, nguoi_duyet_tl khi case cần — không ghi email)
- Thời điểm: 2026-10-21T05:29:27.027Z → 2026-10-21T05:31:44.153Z
- Run ID: 202610211229 | Môi trường: stag
- Tiến độ: 7 · PASS 1 · FAIL 1 · BLOCKED 2 · OBSERVED 0 · NOT-RUN 3 · INVALIDATED 0
- Cổng dụng cụ đo: ĐẠT — measurement-integrity 29/29 · bộ chấm 4/4 · Vệ sinh dữ liệu: SẠCH
- Phân tầng: T2 (Playwright) · Lane: ui · security không chạy

## Giới hạn của phép đo này
- GET /api/account/my-profile: HTTP 200 (không dùng làm cổng — API cốt lõi là identity by-username, cùng khuôn run-wave4-s1).
- Không bấm «Bắt đầu phiên». Không đổi vai trò.
- Bỏ HKG_TLC_29, HKG_TLC_36, HKG_TLC_50 (security/XSS).
- Case đã có kết quả đo trước đó không chạy lại.
- Không tạo bug ticket.

## FAIL
- **HKG_TLC_100**: ✗ Hai chủ đề cùng tên mặc định ( | ) · ✓ Không toast thành công (Tên chủ đề không được để trống | Không thể đặt trùng tên chủ đề) · ✓ Không lưu hai chủ đề trùng tên mặc định (API 0) · bằng chứng: evidence/HKG_TLC_100/HKG_TLC_100__sau-luu.png

## BLOCKED
- **HKG_TLC_99**: HKG_TLC_99 khong-tao-99: Form Tạo mới không có «Thêm chủ đề» — Blocked Q-HKG-148, không Failed. Không Lưu. · bằng chứng: evidence/HKG_TLC_99/HKG_TLC_99__tao-moi.png
- **HKG_TLC_102**: HKG_TLC_102 1d6f243a-6d4c-09f3-c70c-1ee6f1ffa1ae: thanh_vien không thêm được tài liệu ở màn chờ · bằng chứng: evidence/HKG_TLC_102/HKG_TLC_102__tv-tai-lieu-ca-nhan.png, evidence/HKG_TLC_102/HKG_TLC_102__tv-khong-them.png

## NOT-RUN
- **HKG_TLC_29**: Lane security / XSS — không chạy (không được gọi tên trong lượt này).
- **HKG_TLC_36**: Lane security / XSS — không chạy (không được gọi tên trong lượt này).
- **HKG_TLC_50**: Lane security / XSS — không chạy (không được gọi tên trong lượt này).

## OBSERVED
- (không có)

## PASS
TLC_101

## Dọn dẹp
- Đã dọn theo id của RUN_ID 202610211229: 4 phiên · sạch 4 · CLEANUP_FAILED 0
- Sweeper đọc lại còn: 0

## Sổ câu hỏi
- (không phát sinh câu mới)

## Bài học UI / TC đề xuất
| # | Quan sát | Đề xuất | Đã ghi CASE-LIST? |
|---|---|---|---|
| L1 | Form Tạo mới tab Tài liệu có hoặc không «Thêm chủ đề» — xem TLC_01 | giữ Q-HKG-148 | chưa (lượt này không sửa file khác) |