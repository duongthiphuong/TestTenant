# Báo cáo kiểm thử — HKG · Tài liệu phiên - Chủ đề, duyệt · phần còn thiếu

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: 2382e76 · bundle: app-B_LPo9Cl.js
- Tài khoản: admin_A (và alias chu_tri, thu_ky, thanh_vien, ho_tro, quan_ly, nguoi_duyet_tl khi case cần — không ghi email)
- Thời điểm: 2026-10-21T05:16:05.535Z → 2026-10-21T05:25:08.836Z
- Run ID: 202610211216 | Môi trường: stag
- Tiến độ: 11 · PASS 0 · FAIL 0 · BLOCKED 8 · OBSERVED 0 · NOT-RUN 3 · INVALIDATED 0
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
- **HKG_TLC_84**: HKG_TLC_84 106f243a-198e-86a1-d9c1-bffceb4b710b: chu_tri không tải được trong phòng · bằng chứng: evidence/HKG_TLC_84/HKG_TLC_84__upload-415.png
- **HKG_TLC_79**: HKG_TLC_79 116f243a-3385-e545-64b7-4e347fb45965: thanh_vien không thêm được tài liệu ở màn chờ · bằng chứng: evidence/HKG_TLC_79/HKG_TLC_79__tv-tai-lieu-ca-nhan.png, evidence/HKG_TLC_79/HKG_TLC_79__tv-khong-them.png
- **HKG_TLC_81**: HKG_TLC_81 126f243a-98af-0de5-4cc8-d414e0456c4e: thanh_vien không thêm được tài liệu ở màn chờ · bằng chứng: evidence/HKG_TLC_81/HKG_TLC_81__tv-tai-lieu-ca-nhan.png, evidence/HKG_TLC_81/HKG_TLC_81__tv-khong-them.png
- **HKG_TLC_83**: HKG_TLC_83 136f243a-00d8-d6fe-047e-4657e1078114: thanh_vien không thêm được tài liệu ở màn chờ · bằng chứng: evidence/HKG_TLC_83/HKG_TLC_83__tv-tai-lieu-ca-nhan.png, evidence/HKG_TLC_83/HKG_TLC_83__tv-khong-them.png
- **HKG_TLC_85**: HKG_TLC_85 146f243a-6af0-00b1-4fc4-67e86175a644: thanh_vien không thêm được tài liệu ở màn chờ · bằng chứng: evidence/HKG_TLC_85/HKG_TLC_85__tv-tai-lieu-ca-nhan.png, evidence/HKG_TLC_85/HKG_TLC_85__tv-khong-them.png
- **HKG_TLC_86**: HKG_TLC_86 166f243a-6418-6258-3715-69c94463eeeb: HKG_TLC_85 cùng lượt không PASS — Blocked, không Failed
- **HKG_TLC_87**: HKG_TLC_87 166f243a-d73b-be55-5ef1-72a45e578230: thanh_vien không thêm được tài liệu ở màn chờ · bằng chứng: evidence/HKG_TLC_87/HKG_TLC_87__tv-tai-lieu-ca-nhan.png, evidence/HKG_TLC_87/HKG_TLC_87__tv-khong-them.png
- **HKG_TLC_88**: HKG_TLC_88 176f243a-1350-ab45-1d6f-f966959096c8: thanh_vien không thêm được tài liệu ở màn chờ · bằng chứng: evidence/HKG_TLC_88/HKG_TLC_88__tv-tai-lieu-ca-nhan.png, evidence/HKG_TLC_88/HKG_TLC_88__tv-khong-them.png

## NOT-RUN
- **HKG_TLC_29**: Lane security / XSS — không chạy (không được gọi tên trong lượt này).
- **HKG_TLC_36**: Lane security / XSS — không chạy (không được gọi tên trong lượt này).
- **HKG_TLC_50**: Lane security / XSS — không chạy (không được gọi tên trong lượt này).

## OBSERVED
- (không có)

## PASS
(không có)

## Dọn dẹp
- Đã dọn theo id của RUN_ID 202610211216: 9 phiên · sạch 9 · CLEANUP_FAILED 0
- Sweeper đọc lại còn: 0

## Sổ câu hỏi
- (không phát sinh câu mới)

## Bài học UI / TC đề xuất
| # | Quan sát | Đề xuất | Đã ghi CASE-LIST? |
|---|---|---|---|
| L1 | Form Tạo mới tab Tài liệu có hoặc không «Thêm chủ đề» — xem TLC_01 | giữ Q-HKG-148 | chưa (lượt này không sửa file khác) |