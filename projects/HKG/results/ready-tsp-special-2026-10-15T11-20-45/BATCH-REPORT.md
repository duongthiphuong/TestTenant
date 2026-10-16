# Báo cáo kiểm thử — HKG wave 6 (ready-tsp-special)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: f3dd38e   | Tài khoản: admin_A
- Thời điểm: 2026-10-15T11:20:45.925Z → 2026-10-15T11:22:11.637Z

- Run ID: 202610151820 | Môi trường: stag
- Tiến độ: 2 case · PASS 2 · FAIL 0 · BLOCKED 0 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: 29/29 + kiểm đủ 15 alias fixture  ·  Vệ sinh dữ liệu: SẠCH

## PASS
### HKG_TSP_104 — 15 người tham gia → thẻ xuống dòng/thu gọn, modal không tràn ngang
- Priority: P3
- Thực tế: Chọn đủ 15 user QA; hiện trong ô=15; số dòng thẻ=5; thu gọn=false; modal scroll/client=1440/1440
- Bằng chứng: evidence/HKG_TSP_104/HKG_TSP_104__15-user.png
- Dọn: Chỉ mở form, không lưu/không tạo bản ghi

### HKG_TSP_162 — Chọn nhóm → lưu → mở lại nhóm và danh sách chi tiết
- Priority: P3
- Thực tế: Toast lưu thành công; nhóm còn sau mở lại=true; danh sách chi tiết giống trước=true; cách hiển thị nhóm chỉ ghi nhận theo D-36 R-26.
- Bằng chứng: evidence/HKG_TSP_162/HKG_TSP_162__chi-tiet-truoc.png · evidence/HKG_TSP_162/HKG_TSP_162__chi-tiet-sau.png · evidence/HKG_TSP_162/HKG_TSP_162__mo-lai.png
- Dọn: Đã dọn phiên riêng và đọc lại còn 0
