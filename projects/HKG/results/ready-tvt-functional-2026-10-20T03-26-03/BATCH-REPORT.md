> CẢNH BÁO TOÀN VẸN — Cleanup 0 của lượt này không đáng tin: quét độc lập còn canary 202610201026. Đã xóa HTTP 200 và đọc lại 0 tại CANARY-CLEANUP-VERIFIED.json; TVT_24 được đo lại độc lập. Không dùng số liệu cleanup cũ để kết luận sạch.

# Báo cáo kiểm thử — HKG wave 6 (ready-tvt-functional)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: 96341f8 · bundle app-DGInWKRp.js   | Tài khoản: admin_A, chu_tri, thanh_vien
- Thời điểm: 2026-10-20T03:26:03.267Z → 2026-10-20T03:26:36.808Z

- Run ID: 202610201026 | Môi trường: stag
- Tiến độ: 1 case · PASS 0 · FAIL 0 · BLOCKED 1 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — 2 dòng gốc, cây «Thư viện văn bản», fixture có  ·  Vệ sinh dữ liệu: SẠCH

## BLOCKED
### HKG_TVT_24 — Tạo thư mục cấp 2 trong thư mục QA → nằm đúng trong thư mục cha, không hiện ở cấp Thư viện cá nhân
- Priority: P2 · blockedCause: FEATURE
- Thực tế: Không tạo/vào được thư mục «Tài liệu của tôi» (bước dựng) — chặn bởi TVT_21.
- Dọn: Tài liệu của tôi: còn 0 dòng «QA-AUTOTEST TVT_24 202610201026…» sau dọn (đọc lại bằng duyệt lưới)
