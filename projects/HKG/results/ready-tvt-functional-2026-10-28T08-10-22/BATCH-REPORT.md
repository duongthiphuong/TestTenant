# Báo cáo kiểm thử — HKG wave 6 (ready-tvt-functional)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: bb2fb99 · bundle app-JXy6TVHG.js   | Tài khoản: admin_A, chu_tri, thanh_vien
- Thời điểm: 2026-10-28T08:10:22.159Z → 2026-10-28T08:11:30.570Z

- Run ID: 202610281510 | Môi trường: stag
- Tiến độ: 1 case · PASS 0 · FAIL 1 · BLOCKED 0 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — 2 dòng gốc, cây «Thư viện văn bản», fixture có  ·  Vệ sinh dữ liệu: SẠCH

## FAIL
### HKG_TVT_48 — Nội dung tệp chạy được (PE) đổi đuôi `.pdf` → không cho nhận
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: D-97 / Q-HKG-132: không cho nhận .exe đổi đuôi .pdf. dialog «», toast «»; ở lưới = true; tải về «QA-AUTOTEST TVT_48 202610281510 Giả.pdf», 8192 B, 2 byte đầu = MZ. Nhận vào lưới → Failed.
- Bằng chứng: evidence/HKG_TVT_48/HKG_TVT_48__buoc3-thong-bao.png · evidence/HKG_TVT_48/HKG_TVT_48__buoc3-tai-xuong.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_48 202610281510…» sau dọn (đọc lại bằng duyệt lưới)
