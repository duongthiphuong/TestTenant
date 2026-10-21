# Báo cáo kiểm thử — HKG · Tài liệu phiên - Chủ đề, duyệt · phần còn thiếu

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: 2382e76 · bundle: app-B_LPo9Cl.js
- Tài khoản: admin_A (và alias chu_tri, thu_ky, thanh_vien, ho_tro, quan_ly, nguoi_duyet_tl khi case cần — không ghi email)
- Thời điểm: 2026-10-21T05:25:15.639Z → 2026-10-21T05:29:20.194Z
- Run ID: 202610211225 | Môi trường: stag
- Tiến độ: 12 · PASS 0 · FAIL 0 · BLOCKED 9 · OBSERVED 0 · NOT-RUN 3 · INVALIDATED 0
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
- **HKG_TLC_92**: HKG_TLC_92 186f243a-0fed-4c23-86d5-30c364b5555b: Không có nút «Đồng bộ chủ đề» — Spec mismatch TLPH_190, Blocked không Failed · bằng chứng: evidence/HKG_TLC_92/HKG_TLC_92__tim-nut.png
- **HKG_TLC_93**: HKG_TLC_93 196f243a-8856-d25f-58a4-50e818cb6f29: Hàng R65/R66 sheet «Tài liệu phiên họp» không có bước thao tác (hoặc không đọc được) — Blocked Q-HKG-140, không Failed · bằng chứng: evidence/HKG_TLC_93/HKG_TLC_93__form.png
- **HKG_TLC_89**: HKG_TLC_89 196f243a-1b7a-7605-ff6b-3fd4566975ca: không có TL1 Đã duyệt để đồng bộ · bằng chứng: evidence/HKG_TLC_89/HKG_TLC_89__upload-415.png
- **HKG_TLC_90**: HKG_TLC_90 1a6f243a-305f-f810-f38f-d5b990fccc8a: HKG_TLC_89 cùng lượt không PASS — case này Blocked, không Failed
- **HKG_TLC_91**: HKG_TLC_91 1a6f243a-da83-dbfd-85a4-35dd75ba925c: không tải TL1 · bằng chứng: evidence/HKG_TLC_91/HKG_TLC_91__upload-415.png
- **HKG_TLC_94**: HKG_TLC_94 1b6f243a-4c56-3e02-4302-598b4ee28b84: không thấy công tắc «Chuẩn bị tài liệu sau khi công bố» · bằng chứng: evidence/HKG_TLC_94/HKG_TLC_94__khong-cong-tac.png
- **HKG_TLC_95**: HKG_TLC_95 1b6f243a-78a8-694b-1fcd-f5bd5e9c9403: không thêm được chủ đề · bằng chứng: evidence/HKG_TLC_95/HKG_TLC_95__loi.png
- **HKG_TLC_96**: HKG_TLC_96 1b6f243a-e1d4-f0cb-9030-7e10ba5b4efb: HKG_TLC_94 cùng lượt không PASS — Blocked, không Failed
- **HKG_TLC_97**: HKG_TLC_97 1c6f243a-1b22-3b81-5394-132ca38987c9: không thêm được chủ đề · bằng chứng: evidence/HKG_TLC_97/HKG_TLC_97__loi.png

## NOT-RUN
- **HKG_TLC_29**: Lane security / XSS — không chạy (không được gọi tên trong lượt này).
- **HKG_TLC_36**: Lane security / XSS — không chạy (không được gọi tên trong lượt này).
- **HKG_TLC_50**: Lane security / XSS — không chạy (không được gọi tên trong lượt này).

## OBSERVED
- (không có)

## PASS
(không có)

## Dọn dẹp
- Đã dọn theo id của RUN_ID 202610211225: 12 phiên · sạch 12 · CLEANUP_FAILED 0
- Sweeper đọc lại còn: 0

## Sổ câu hỏi
### Q-HKG-140 — R65 R66 kỳ vọng trống
- Phát sinh ở: HKG_TLC_93
- Vấn đề: Report không có bước để làm
- Ảnh hưởng: TLC_93

## Bài học UI / TC đề xuất
| # | Quan sát | Đề xuất | Đã ghi CASE-LIST? |
|---|---|---|---|
| L1 | Form Tạo mới tab Tài liệu có hoặc không «Thêm chủ đề» — xem TLC_01 | giữ Q-HKG-148 | chưa (lượt này không sửa file khác) |