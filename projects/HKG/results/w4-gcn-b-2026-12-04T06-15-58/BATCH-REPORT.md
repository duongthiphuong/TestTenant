# Báo cáo kiểm thử — HKG · Ghi chú & Tài liệu cá nhân (GCN_61–118)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: c76397d · bundle app-D2NDhJPC.js
- Tài khoản: admin_A, chu_tri, thu_ky, thanh_vien, ho_tro
- Thời điểm: 2026-12-04T06:15:58.563Z → 2026-12-04T06:19:41.207Z
- Run ID: 202612041315 | Môi trường: stag
- Tiến độ: 7 case · PASS 0 · FAIL 1 · BLOCKED 6 · NOT-RUN 0 · INVALIDATED 0
- Cổng dụng cụ đo: ĐẠT — measurement-integrity 29/29 + tự kiểm vệ sinh/fixture/alias/guard · Vệ sinh dữ liệu: SẠCH
- Cổng môi trường: ĐẠT — ONLY ghi chú: bỏ canary Tài liệu cá nhân / CĐ-TV
- Phân tầng: T2 (Playwright). Lane: ui. security không chạy.

## Giới hạn của phép đo này
- Không bấm «Bắt đầu phiên». Không đổi vai trò. Không đụng GCN_01–60 và không xóa dữ liệu agent khác.
- Case ghi «thanh_vien trong phòng / Đang diễn ra» không vào được khi phiên còn Công bố. Panel Ghi chú đo trên `chu_tri` đã «Tham gia phiên họp» (Công bố). Kết quả đó không kết luận quyền của thanh_vien.
- HKG_GCN_116 chỉ ghi nhận (Q-HKG-26 chưa chốt ngưỡng) — không chấm Pass/Fail.
- FAIL là Potential Failure. Không tạo bug ticket.

## FAIL
### HKG_GCN_118 — Hai tab cùng phòng (chu_tri, phiên Công bố) cùng sửa một ghi chú → còn đúng 1 ghi chú, không ghép, không nhân bản — ghi nhận bản nào thắng
- Ưu tiên: P2
- Thực tế: HKG_GCN_118: toast tab2 «»; toast tab1 «»; sau F5 số dòng GCN_118=0; tab1=false; tab2=false; còn gốc=false. Bản thắng: không tách được.
- Bằng chứng: evidence/HKG_GCN_118/HKG_GCN_118__tab1.png · evidence/HKG_GCN_118/HKG_GCN_118__tab2.png · evidence/HKG_GCN_118/HKG_GCN_118__sau-f5.png

## BLOCKED
### HKG_GCN_61 — 
- Ưu tiên: ? · nguyên nhân: ENV
- Thực tế: HKG_GCN_61: cần thanh_vien trong phòng khi Đang diễn ra. thanh_vien Tham gia=false; URL /admin/meetings/df51253a-5541-ecf1-7113-bc45483c0b7b/join; status API=4; không bấm «Bắt đầu phiên». Phiên Công bố không bắt đầu — không ghi Fail.
- Bằng chứng: evidence/HKG_GCN_61/HKG_GCN_61__thanh-vien-khong-bat-dau.png

### HKG_GCN_62 — 
- Ưu tiên: ? · nguyên nhân: ENV
- Thực tế: HKG_GCN_62: cần thanh_vien trong phòng khi Đang diễn ra. thanh_vien Tham gia=false; URL /admin/meetings/df51253a-5541-ecf1-7113-bc45483c0b7b/join; status API=4; không bấm «Bắt đầu phiên». Phiên Công bố không bắt đầu — không ghi Fail.
- Bằng chứng: evidence/HKG_GCN_61/HKG_GCN_61__thanh-vien-khong-bat-dau.png

### HKG_GCN_63 — 
- Ưu tiên: ? · nguyên nhân: ENV
- Thực tế: HKG_GCN_63: cần thanh_vien trong phòng khi Đang diễn ra. thanh_vien Tham gia=false; URL /admin/meetings/df51253a-5541-ecf1-7113-bc45483c0b7b/join; status API=4; không bấm «Bắt đầu phiên». Phiên Công bố không bắt đầu — không ghi Fail.
- Bằng chứng: evidence/HKG_GCN_61/HKG_GCN_61__thanh-vien-khong-bat-dau.png

### HKG_GCN_64 — 
- Ưu tiên: ? · nguyên nhân: ENV
- Thực tế: HKG_GCN_64: cần thanh_vien trong phòng khi Đang diễn ra. thanh_vien Tham gia=false; URL /admin/meetings/df51253a-5541-ecf1-7113-bc45483c0b7b/join; status API=4; không bấm «Bắt đầu phiên». Phiên Công bố không bắt đầu — không ghi Fail.
- Bằng chứng: evidence/HKG_GCN_61/HKG_GCN_61__thanh-vien-khong-bat-dau.png

### HKG_GCN_65 — 
- Ưu tiên: ? · nguyên nhân: ENV
- Thực tế: HKG_GCN_65: cần thanh_vien trong phòng khi Đang diễn ra. thanh_vien Tham gia=false; URL /admin/meetings/df51253a-5541-ecf1-7113-bc45483c0b7b/join; status API=4; không bấm «Bắt đầu phiên». Phiên Công bố không bắt đầu — không ghi Fail.
- Bằng chứng: evidence/HKG_GCN_61/HKG_GCN_61__thanh-vien-khong-bat-dau.png

### HKG_GCN_66 — 
- Ưu tiên: ? · nguyên nhân: ENV
- Thực tế: HKG_GCN_66: cần thanh_vien trong phòng khi Đang diễn ra. thanh_vien Tham gia=false; URL /admin/meetings/df51253a-5541-ecf1-7113-bc45483c0b7b/join; status API=4; không bấm «Bắt đầu phiên». Phiên Công bố không bắt đầu — không ghi Fail.
- Bằng chứng: evidence/HKG_GCN_61/HKG_GCN_61__thanh-vien-khong-bat-dau.png

## Dọn dẹp
- ghi chú GCN_61–118 trong phòng GCNB: phiên còn 0 · file/ghi chú còn 0
- QA-AUTOTEST GCNB <RUN_ID>: phiên còn 0 · file/ghi chú còn ? · deletes:403; cancel:200; deletes:204
- Sweeper: đọc lại 1 phiên GCNB/GCNB2 của RUN 202612041315: còn 0. Dòng tài liệu cá nhân GCN_61–118 trên màn thanh_vien: 0.

## Bài học UI / TC đề xuất
| # | Quan sát trên UI | Case/ID đề xuất | Đã ghi vào CASE-LIST? |
|---|---|---|---|
| L1 | Panel Ghi chú placeholder: Nhập ghi chú... | đối chiếu GC_3 nếu thiếu ô Tiêu đề | chưa |

## Sổ câu hỏi
- Không phát sinh câu mới ngoài Q đã ghi trong case.