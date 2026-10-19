# Báo cáo kiểm thử — HKG · Tài liệu phiên - Chủ đề, duyệt · phần còn thiếu

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: cf338ca · bundle: app-DGInWKRp.js
- Tài khoản: admin_A (và alias chu_tri, thu_ky, thanh_vien, ho_tro, quan_ly, nguoi_duyet_tl khi case cần — không ghi email)
- Thời điểm: 2026-10-19T09:04:11.465Z → 2026-10-19T09:07:25.442Z
- Run ID: 202610191604 | Môi trường: stag
- Tiến độ: 9 · PASS 2 · FAIL 1 · BLOCKED 3 · OBSERVED 0 · NOT-RUN 3 · INVALIDATED 0
- Cổng dụng cụ đo: ĐẠT — measurement-integrity 29/29 · bộ chấm 4/4 · Vệ sinh dữ liệu: SẠCH
- Phân tầng: T2 (Playwright) · Lane: ui · security không chạy

## Giới hạn của phép đo này
- GET /api/account/my-profile: HTTP 500 (không dùng làm cổng — API cốt lõi là identity by-username, cùng khuôn run-wave4-s1).
- Không bấm «Bắt đầu phiên». Không đổi vai trò.
- Bỏ HKG_TLC_29, HKG_TLC_36, HKG_TLC_50 (security/XSS).
- Case đã có kết quả đo trước đó không chạy lại.
- Không tạo bug ticket.

## FAIL
- **HKG_TLC_04**: ✗ Focus đổi phần tử, không kẹt một chỗ (INPUT|INPUT|INPUT|INPUT|INPUT|INPUT|INPUT|INPUT) · ✓ Zoom 80%: lưới còn các cột (Tiêu đề | Hành động | Tiêu đề | Thành phần chuẩn bị | Hạn truy cập | Hành động) · ✓ Zoom 200%: form Tài liệu còn mở · bằng chứng: evidence/HKG_TLC_04/HKG_TLC_04__zoom-80.png, evidence/HKG_TLC_04/HKG_TLC_04__zoom-200.png

## BLOCKED
- **HKG_TLC_05**: HKG_TLC_05 9565243a-361d-6ff4-1c73-67ef0d6313f5: không bấm được «Xem» trên dòng tài liệu · bằng chứng: evidence/HKG_TLC_05/HKG_TLC_05__truoc.png, evidence/HKG_TLC_05/HKG_TLC_05__sau.png
- **HKG_TLC_43**: HKG_TLC_43 9565243a-02db-9066-6798-dd981085c865: Không có control «Thay đổi thứ tự nhóm» — Spec mismatch TLPH_172, Blocked không Failed · bằng chứng: evidence/HKG_TLC_43/HKG_TLC_43__tim-control.png
- **HKG_TLC_17**: HKG_TLC_17 9665243a-4d75-bc9f-1526-9f4c71587dae: chu_tri không tải được tài liệu trong phòng (415 hoặc không có Thêm tài liệu) — Blocked, không Failed · bằng chứng: evidence/HKG_TLC_17/HKG_TLC_17__upload-415.png

## NOT-RUN
- **HKG_TLC_29**: Lane security / XSS — không chạy (không được gọi tên trong lượt này).
- **HKG_TLC_36**: Lane security / XSS — không chạy (không được gọi tên trong lượt này).
- **HKG_TLC_50**: Lane security / XSS — không chạy (không được gọi tên trong lượt này).

## OBSERVED
- (không có)

## PASS
TLC_01 · TLC_07

## Dọn dẹp
- Đã dọn theo id của RUN_ID 202610191604: 6 phiên · sạch 6 · CLEANUP_FAILED 0
- Sweeper đọc lại còn: 0

## Sổ câu hỏi
### Q-HKG-70 — Thứ tự Tab hợp lý là gì
- Phát sinh ở: HKG_TLC_04
- Vấn đề: Spec không chốt thứ tự focus
- Ảnh hưởng: TLC_04

### TLPH_172 — Control thay đổi thứ tự nhóm
- Phát sinh ở: HKG_TLC_43
- Vấn đề: Nút không có trên tab Tài liệu
- Ảnh hưởng: TLC_43

## Bài học UI / TC đề xuất
| # | Quan sát | Đề xuất | Đã ghi CASE-LIST? |
|---|---|---|---|
| L1 | Form Tạo mới tab Tài liệu có hoặc không «Thêm chủ đề» — xem TLC_01 | giữ Q-HKG-148 | chưa (lượt này không sửa file khác) |