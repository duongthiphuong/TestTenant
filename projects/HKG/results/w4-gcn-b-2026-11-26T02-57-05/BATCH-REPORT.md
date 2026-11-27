# Báo cáo kiểm thử — HKG · Ghi chú & Tài liệu cá nhân (GCN_61–118)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: 060ded4 · bundle app-Dl3n1zuz.js
- Tài khoản: admin_A, chu_tri, thu_ky, thanh_vien, ho_tro
- Thời điểm: 2026-11-26T02:57:05.538Z → 2026-11-26T02:58:31.597Z
- Run ID: 202611260957 | Môi trường: stag
- Tiến độ: 7 case · PASS 0 · FAIL 0 · BLOCKED 7 · NOT-RUN 0 · INVALIDATED 0
- Cổng dụng cụ đo: ĐẠT — measurement-integrity 29/29 + tự kiểm vệ sinh/fixture/alias/guard · Vệ sinh dữ liệu: SẠCH
- Cổng môi trường: ĐẠT — ONLY ghi chú: bỏ canary Tài liệu cá nhân / CĐ-TV
- Phân tầng: T2 (Playwright). Lane: ui. security không chạy.

## Giới hạn của phép đo này
- Không bấm «Bắt đầu phiên». Không đổi vai trò. Không đụng GCN_01–60 và không xóa dữ liệu agent khác.
- Case ghi «thanh_vien trong phòng / Đang diễn ra» không vào được khi phiên còn Công bố. Panel Ghi chú đo trên `chu_tri` đã «Tham gia phiên họp» (Công bố). Kết quả đó không kết luận quyền của thanh_vien.
- HKG_GCN_116 chỉ ghi nhận (Q-HKG-26 chưa chốt ngưỡng) — không chấm Pass/Fail.
- FAIL là Potential Failure. Không tạo bug ticket.

## BLOCKED
### HKG_GCN_61 — 
- Ưu tiên: ? · nguyên nhân: ENV
- Thực tế: HKG_GCN_61: cần thanh_vien trong phòng khi Đang diễn ra. thanh_vien Tham gia=false; URL /admin/meetings/f627253a-6447-7652-84a4-da2841404a57/information; status API=4; không bấm «Bắt đầu phiên». Phiên Công bố không bắt đầu — không ghi Fail.
- Bằng chứng: evidence/HKG_GCN_61/HKG_GCN_61__thanh-vien-khong-bat-dau.png

### HKG_GCN_62 — 
- Ưu tiên: ? · nguyên nhân: ENV
- Thực tế: HKG_GCN_62: cần thanh_vien trong phòng khi Đang diễn ra. thanh_vien Tham gia=false; URL /admin/meetings/f627253a-6447-7652-84a4-da2841404a57/information; status API=4; không bấm «Bắt đầu phiên». Phiên Công bố không bắt đầu — không ghi Fail.
- Bằng chứng: evidence/HKG_GCN_61/HKG_GCN_61__thanh-vien-khong-bat-dau.png

### HKG_GCN_63 — 
- Ưu tiên: ? · nguyên nhân: ENV
- Thực tế: HKG_GCN_63: cần thanh_vien trong phòng khi Đang diễn ra. thanh_vien Tham gia=false; URL /admin/meetings/f627253a-6447-7652-84a4-da2841404a57/information; status API=4; không bấm «Bắt đầu phiên». Phiên Công bố không bắt đầu — không ghi Fail.
- Bằng chứng: evidence/HKG_GCN_61/HKG_GCN_61__thanh-vien-khong-bat-dau.png

### HKG_GCN_64 — 
- Ưu tiên: ? · nguyên nhân: ENV
- Thực tế: HKG_GCN_64: cần thanh_vien trong phòng khi Đang diễn ra. thanh_vien Tham gia=false; URL /admin/meetings/f627253a-6447-7652-84a4-da2841404a57/information; status API=4; không bấm «Bắt đầu phiên». Phiên Công bố không bắt đầu — không ghi Fail.
- Bằng chứng: evidence/HKG_GCN_61/HKG_GCN_61__thanh-vien-khong-bat-dau.png

### HKG_GCN_65 — 
- Ưu tiên: ? · nguyên nhân: ENV
- Thực tế: HKG_GCN_65: cần thanh_vien trong phòng khi Đang diễn ra. thanh_vien Tham gia=false; URL /admin/meetings/f627253a-6447-7652-84a4-da2841404a57/information; status API=4; không bấm «Bắt đầu phiên». Phiên Công bố không bắt đầu — không ghi Fail.
- Bằng chứng: evidence/HKG_GCN_61/HKG_GCN_61__thanh-vien-khong-bat-dau.png

### HKG_GCN_66 — 
- Ưu tiên: ? · nguyên nhân: ENV
- Thực tế: HKG_GCN_66: cần thanh_vien trong phòng khi Đang diễn ra. thanh_vien Tham gia=false; URL /admin/meetings/f627253a-6447-7652-84a4-da2841404a57/information; status API=4; không bấm «Bắt đầu phiên». Phiên Công bố không bắt đầu — không ghi Fail.
- Bằng chứng: evidence/HKG_GCN_61/HKG_GCN_61__thanh-vien-khong-bat-dau.png

### HKG_GCN_118 — Hai tab cùng phòng (chu_tri, phiên Công bố) cùng sửa một ghi chú → còn đúng 1 ghi chú, không ghép, không nhân bản — ghi nhận bản nào thắng
- Ưu tiên: P2 · nguyên nhân: ENV
- Thực tế: HKG_GCN_118: không có panel Ghi chú để sửa đồng thời.
- Bằng chứng: evidence/HKG_GCN_114/HKG_GCN_114__panel-ghi-chu.png

## Dọn dẹp
- ghi chú GCN_61–118 trong phòng GCNB: phiên còn 0 · file/ghi chú còn 0
- QA-AUTOTEST GCNB <RUN_ID>: phiên còn 0 · file/ghi chú còn ? · deletes:403; cancel:200; deletes:204
- Sweeper: đọc lại 1 phiên GCNB/GCNB2 của RUN 202611260957: còn 0. Dòng tài liệu cá nhân GCN_61–118 trên màn thanh_vien: 0.

## Bài học UI / TC đề xuất
- Không thấy control mới ngoài bước đã có trong case.

## Sổ câu hỏi
- Không phát sinh câu mới ngoài Q đã ghi trong case.