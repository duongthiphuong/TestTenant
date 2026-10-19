# Báo cáo kiểm thử — HKG · Tài liệu phiên - Tệp, nhóm (nhóm còn thiếu)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net/admin
- Commit / phiên bản: 5823431 · bundle app-DGInWKRp.js   | Tài khoản: admin_A, chu_tri, thu_ky, thanh_vien, ho_tro, nguoi_duyet_tl, nguoi_uy_quyen
- Thời điểm: 2026-10-19T10:07:41.171Z → 2026-10-19T10:30:17.898Z
- Run ID: 202610191707 | Môi trường: stag
- Tiến độ: 36 case · PASS 3 · FAIL 2 · BLOCKED 14 · NOT-RUN 14 · OBSERVED 3 · INVALIDATED 0
- Cổng dụng cụ đo: ĐẠT — 23/23 + lưới thư viện 2 dòng, cây có «Thư viện văn bản»  ·  Vệ sinh dữ liệu: SẠCH
- Phân tầng: T2 (Playwright). Lane: ui. Không chạy security / api replay / perf.

## Giới hạn của phép đo này
- Không bấm «Bắt đầu phiên». Vào phòng (nếu có) chỉ qua «Xác nhận tham gia» + «Tham gia phiên họp» trên phiên Công bố.
- Không đổi vai trò tài khoản. Không chạy XSS / IDOR / phát lại API / EICAR.
- Không tải file ~50MB (TLT_72) — tải nặng lên server dùng chung chưa được đồng ý trong lượt này.
- TLT_52 chạy ngoài batch trên 2 ngày — không dựng dữ liệu giữ lại.
- FAIL là Potential Failure. Không tạo bug ticket (H-02).

## FAIL
### HKG_TLT_71 — HKG_TLT_71
- ✗ Từ tài liệu đầu bấm < về tài liệu cuối (C) (nút prev 0) · ✓ Chủ đề 1 tài liệu không có nút < >
- Bằng chứng: evidence/HKG_TLT_71/HKG_TLT_71__xem-A.png · evidence/HKG_TLT_71/HKG_TLT_71__xem-D.png
- Nhãn: Potential Failure — không log bug (H-02)

### HKG_TLT_88 — HKG_TLT_88
- ✗ nguoi_duyet thấy tài liệu CĐ1 (iMeeting Trang chủ Quản lý phiên họp Phiên họp Lịch họp cá nhân Quản lý phiếu Thư viện tài liệu Tải ứng dụng QA-AUTOTEST) · Đã lưu 2 chủ đề. Vế duyệt chéo phụ thuộc thanh_vien thêm được tài liệu Chờ duyệt và nguoi_duyet_tl vào được phiên. · TL2 của CĐ2 chưa dựng trong lượt này nếu memberAdd chỉ gắn CĐ1. nguoi_duyet thấy chữ TL2 = false.
- Bằng chứng: evidence/HKG_TLT_88/HKG_TLT_88__da-cau-hinh.png
- Nhãn: Potential Failure — không log bug (H-02)

## BLOCKED
### HKG_TLT_32 — HKG_TLT_32
- blockedCause: TOOL · locator.fill: Timeout 30000ms exceeded.
- Bằng chứng: evidence/HKG_TLT_32/HKG_TLT_32__loi.png

### HKG_TLT_33 — HKG_TLT_33
- blockedCause: TOOL · locator.fill: Timeout 30000ms exceeded.
- Bằng chứng: evidence/HKG_TLT_33/HKG_TLT_33__loi.png

### HKG_TLT_34 — HKG_TLT_34
- blockedCause: TOOL · locator.fill: Timeout 30000ms exceeded.
- Bằng chứng: evidence/HKG_TLT_34/HKG_TLT_34__loi.png

### HKG_TLT_35 — HKG_TLT_35
- blockedCause: TOOL · locator.fill: Timeout 30000ms exceeded.
- Bằng chứng: evidence/HKG_TLT_35/HKG_TLT_35__loi.png

### HKG_TLT_68 — HKG_TLT_68
- blockedCause: TOOL · locator.click: Timeout 30000ms exceeded.
- Bằng chứng: evidence/HKG_TLT_68/HKG_TLT_68__xem-docx.png · evidence/HKG_TLT_68/HKG_TLT_68__loi.png

### HKG_TLT_65 — HKG_TLT_65
- blockedCause: TOOL · locator.click: Timeout 30000ms exceeded.
- Bằng chứng: evidence/HKG_TLT_65/HKG_TLT_65__loi.png

### HKG_TLT_85 — HKG_TLT_85
- blockedCause: FEATURE · FEATURE: upload trong phòng «Không thể tải lên tệp»
- Bằng chứng: evidence/HKG_TLT_85/HKG_TLT_85__sau-them.png · evidence/HKG_TLT_85/HKG_TLT_85__loi.png

### HKG_TLT_86 — HKG_TLT_86
- blockedCause: FEATURE · FEATURE: upload trong phòng lỗi
- Bằng chứng: evidence/HKG_TLT_86/HKG_TLT_86__loi.png

### HKG_TLT_92 — HKG_TLT_92
- blockedCause: FEATURE · FEATURE: upload trong phòng lỗi
- Bằng chứng: evidence/HKG_TLT_92/HKG_TLT_92__loi.png

### HKG_TLT_45 — HKG_TLT_45
- blockedCause: ACCOUNT · ACCOUNT: nguoi_duyet_tl không vào được phiên (Q-HKG-49). https://hopkhonggiay.ddns.net/admin/meetings/scheduler
- Bằng chứng: evidence/HKG_TLT_45/HKG_TLT_45__loi.png

### HKG_TLT_102 — HKG_TLT_102
- blockedCause: TOOL · locator.click: Timeout 30000ms exceeded.
- Bằng chứng: evidence/HKG_TLT_102/HKG_TLT_102__loi.png

### HKG_TLT_87 — HKG_TLT_87
- blockedCause: DATA · DATA: tài liệu người chuẩn bị không ở Chờ duyệt — Blocked theo tiên quyết, không Failed
- Bằng chứng: evidence/HKG_TLT_87/HKG_TLT_87__loi.png

### HKG_TLT_89 — HKG_TLT_89
- blockedCause: FEATURE · FEATURE: chu_tri không tải được trong phòng
- Bằng chứng: evidence/HKG_TLT_89/HKG_TLT_89__loi.png

### HKG_TLT_91 — HKG_TLT_91
- blockedCause: FEATURE · FEATURE: upload trong phòng lỗi
- Bằng chứng: evidence/HKG_TLT_91/HKG_TLT_91__loi.png

## NOT-RUN
### HKG_TLT_10 — HKG_TLT_10
- Lane security / XSS / IDOR / phát lại API không chạy trong lượt này.

### HKG_TLT_14 — HKG_TLT_14
- Lane security / XSS / IDOR / phát lại API không chạy trong lượt này.

### HKG_TLT_63 — HKG_TLT_63
- Lane security / XSS / IDOR / phát lại API không chạy trong lượt này.

### HKG_TLT_73 — HKG_TLT_73
- Lane security / XSS / IDOR / phát lại API không chạy trong lượt này.

### HKG_TLT_75 — HKG_TLT_75
- Lane security / XSS / IDOR / phát lại API không chạy trong lượt này.

### HKG_TLT_83 — HKG_TLT_83
- Lane security / XSS / IDOR / phát lại API không chạy trong lượt này.

### HKG_TLT_94 — HKG_TLT_94
- Lane security / XSS / IDOR / phát lại API không chạy trong lượt này.

### HKG_TLT_95 — HKG_TLT_95
- Lane security / XSS / IDOR / phát lại API không chạy trong lượt này.

### HKG_TLT_96 — HKG_TLT_96
- Lane security / XSS / IDOR / phát lại API không chạy trong lượt này.

### HKG_TLT_97 — HKG_TLT_97
- Lane security / XSS / IDOR / phát lại API không chạy trong lượt này.

### HKG_TLT_98 — HKG_TLT_98
- Lane security / XSS / IDOR / phát lại API không chạy trong lượt này.

### HKG_TLT_99 — HKG_TLT_99
- Lane security / XSS / IDOR / phát lại API không chạy trong lượt này.

### HKG_TLT_72 — HKG_TLT_72
- File Word 45–50MB là tải nặng lên server dùng chung. Lượt này chưa đồng ý tải nặng — không tải.

### HKG_TLT_52 — HKG_TLT_52
- Case chạy riêng ngoài batch, chờ tới ngày D+2. Không dựng dữ liệu giữ lại giữa các ngày.

## OBSERVED
### HKG_TLT_70 — HKG_TLT_70
- TL.pptx: chờ 1; toast «» · xem TL.pptx: P QA-AUTOTEST TLT_70 202610191707 TL.pptx · TL.ppt: chờ 1; toast «» · xem TL.ppt: P QA-AUTOTEST TLT_70 202610191707 TL.ppt 1/2 — ghi nhận (lỗi khách #4256), không chấm.
- Bằng chứng: evidence/HKG_TLT_70/HKG_TLT_70__xem-pptx.png · evidence/HKG_TLT_70/HKG_TLT_70__xem-ppt.png

### HKG_TLT_50 — HKG_TLT_50
- Phiên ngày +7, gõ hạn ngày mai 20/10/2026: ô = «». TLPH_95 mâu thuẫn TLPH_93 — chỉ ghi nhận (Q-HKG-133), không chấm.
- Bằng chứng: evidence/HKG_TLT_50/HKG_TLT_50__han.png

### HKG_TLT_90 — HKG_TLT_90
- ho_tro (cùng đơn vị chuẩn bị) ở Tài liệu phiên: TL1=false; ở Tài liệu cá nhân: TL1=false. Ghi nhận Q-HKG-01, không chấm.
- Bằng chứng: evidence/HKG_TLT_90/HKG_TLT_90__ho-tro-ca-nhan.png

## PASS
TLT_67 · TLT_76 · TLT_44

## Dọn dẹp
- phiên: QA-AUTOTEST CANARY <RUN_ID> · deletes:403→cancel:200→deletes:204 · còn 0 · sạch
- phiên: QA-AUTOTEST TLT_32 <RUN_ID> · deletes:403→cancel:200→deletes:204 · còn 0 · sạch
- phiên: QA-AUTOTEST TLT_33 <RUN_ID> · deletes:403→cancel:200→deletes:204 · còn 0 · sạch
- phiên: QA-AUTOTEST TLT_34 <RUN_ID> · deletes:403→cancel:200→deletes:204 · còn 0 · sạch
- phiên: QA-AUTOTEST TLT_35 <RUN_ID> · deletes:403→cancel:200→deletes:204 · còn 0 · sạch
- phiên: QA-AUTOTEST TLT_67 <RUN_ID> · deletes:403→cancel:200→deletes:204 · còn 0 · sạch
- phiên: QA-AUTOTEST TLT_68 <RUN_ID> · deletes:403→cancel:200→deletes:204 · còn 0 · sạch
- phiên: QA-AUTOTEST TLT_70 <RUN_ID> · deletes:403→cancel:200→deletes:204 · còn 0 · sạch
- phiên: QA-AUTOTEST TLT_71 <RUN_ID> · deletes:403→cancel:200→deletes:204 · còn 0 · sạch
- phiên: QA-AUTOTEST TLT_76 <RUN_ID> · deletes:403→cancel:200→deletes:204 · còn 0 · sạch
- phiên: QA-AUTOTEST TLT_44 <RUN_ID> · deletes:403→cancel:200→deletes:204 · còn 0 · sạch
- phiên: QA-AUTOTEST TLT_65 <RUN_ID> · deletes:403→cancel:200→deletes:204 · còn 0 · sạch
- phiên: QA-AUTOTEST TLT_50 <RUN_ID> · deletes:403→cancel:200→deletes:204 · còn 0 · sạch
- phiên: QA-AUTOTEST TLT_85 <RUN_ID> · deletes:403→cancel:200→deletes:204 · còn 0 · sạch
- phiên: QA-AUTOTEST TLT_86 <RUN_ID> · deletes:403→cancel:200→deletes:204 · còn 0 · sạch
- phiên: QA-AUTOTEST TLT_92 <RUN_ID> · deletes:403→cancel:200→deletes:204 · còn 0 · sạch
- phiên: QA-AUTOTEST TLT_45 <RUN_ID> · deletes:403→cancel:200→deletes:204 · còn 0 · sạch
- phiên: QA-AUTOTEST TLT_102 <RUN_ID> · deletes:403→cancel:200→deletes:204 · còn 0 · sạch
- phiên: QA-AUTOTEST TLT_87 <RUN_ID> · deletes:403→cancel:200→deletes:204 · còn 0 · sạch
- phiên: QA-AUTOTEST TLT_90 <RUN_ID> · deletes:403→cancel:200→deletes:204 · còn 0 · sạch
- phiên: QA-AUTOTEST TLT_89 <RUN_ID> · deletes:403→cancel:200→deletes:204 · còn 0 · sạch
- phiên: QA-AUTOTEST TLT_91 <RUN_ID> · deletes:403→cancel:200→deletes:204 · còn 0 · sạch
- phiên: QA-AUTOTEST TLT_88 <RUN_ID> · deletes:403→cancel:200→deletes:204 · còn 0 · sạch
- thư viện: xóa 5 lượt; lưới «Tài liệu của tôi» còn 0 dòng chứa RUN_ID. UI không thấy thùng rác / cờ đã xóa. đã bấm Xóa; đã bấm Xóa; đã bấm Xóa; đã bấm Xóa; đã bấm Xóa; 
- đọc lại phiên: còn 0 phiên chứa RUN_ID

## Bài học UI / TC đề xuất
- Không thấy control mới ngoài các nút đã có trong case.