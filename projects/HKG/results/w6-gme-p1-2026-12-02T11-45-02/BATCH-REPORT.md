# Báo cáo kiểm thử — HKG wave 6 (w6-gme-p1)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: d9d803e · bundle app-CSnCzPtx.js   | Tài khoản: admin_A, thanh_vien, nguoi_duyet_tl
- Thời điểm: 2026-12-02T11:45:02.409Z → 2026-12-02T11:47:18.590Z

- Run ID: 202612021845 | Môi trường: stag
- Tiến độ: 1 case · PASS 0 · FAIL 0 · BLOCKED 1 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — alias, phiên mẫu, nút Sửa, fixture  ·  Vệ sinh dữ liệu: SẠCH

## BLOCKED
### HKG_GME_96 — nguoi_duyet_tl (không thuộc phiên) mở URL màn chờ → không thấy giấy mời
- Priority: P1 · blockedCause: DATA
- Thực tế: Không Lưu được giấy mời vào phiên (toast «QA QA-AUTOTEST Chủ trì đang bận trong khoảng thời gian diễn ra cuộc họp Chi tiết | Gửi Email thông báo Tự động gửi email đến người tham dự khi phiên họp được công bố») — thường do xung đột lịch/chủ trì bận. Không chấm vế màn chờ.
- Bằng chứng: evidence/HKG_GME_96/HKG_GME_96__form-giay-moi.png
- Dọn: phiên bf48253a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_96 202612021845» sau dọn (đọc lại OData)
