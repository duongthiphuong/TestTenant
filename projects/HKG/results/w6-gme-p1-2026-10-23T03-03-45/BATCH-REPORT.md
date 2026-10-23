# Báo cáo kiểm thử — HKG wave 6 (w6-gme-p1)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: da10adb · bundle app-JXy6TVHG.js   | Tài khoản: admin_A, thanh_vien, nguoi_duyet_tl
- Thời điểm: 2026-10-23T03:03:45.783Z → 2026-10-23T03:05:15.082Z

- Run ID: 202610231003 | Môi trường: stag
- Tiến độ: 1 case · PASS 0 · FAIL 0 · BLOCKED 1 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — alias, phiên mẫu, nút Sửa, fixture  ·  Vệ sinh dữ liệu: SẠCH

## BLOCKED
### HKG_GME_96 — nguoi_duyet_tl (không thuộc phiên) mở URL màn chờ → không thấy giấy mời
- Priority: P1 · blockedCause: FEATURE
- Thực tế: Form «Cập nhật phiên họp» không có khối «Giấy mời» trên các tab Thông tin, Nội dung, Tài liệu, Phiếu lấy ý kiến, Sơ đồ chỗ ngồi.
- Bằng chứng: evidence/HKG_GME_96/HKG_GME_96__form-giay-moi.png
## Dọn dẹp
- Dọn: phiên e378243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_96 202610231003» sau dọn (đọc lại OData)

## Bài học UI / TC đề xuất
| # | Quan sát trên UI | Case/ID đề xuất | Đã ghi vào CASE-LIST? |
|---|---|---|---|
| L1 | Form «Cập nhật phiên họp» trên bundle app-JXy6TVHG.js có 5 tab: Thông tin phiên họp, Nội dung phiên họp, Tài liệu, Phiếu lấy ý kiến, Sơ đồ chỗ ngồi. Không thấy khối «Giấy mời» / «Tải lên giấy mời» trên các tab đó. | HKG_GME_96 và các case giấy mời trên form sửa phiên | chưa |
