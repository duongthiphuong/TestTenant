# Báo cáo kiểm thử — HKG · Tài liệu phiên - Tệp, nhóm (nhóm còn thiếu)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net/admin
- Commit / phiên bản: c1db645 · bundle app-CYedtNye.js   | Tài khoản: admin_A, chu_tri, thu_ky, thanh_vien, ho_tro, nguoi_duyet_tl, nguoi_uy_quyen
- Thời điểm: 2026-10-22T06:28:35.270Z → 2026-10-22T06:31:25.541Z
- Run ID: 202610221328 | Môi trường: stag
- Tiến độ: 37 case · PASS 0 · FAIL 0 · BLOCKED 23 · NOT-RUN 14 · OBSERVED 0 · INVALIDATED 0
- Cổng dụng cụ đo: ĐẠT — 23/23 + lưới thư viện 2 dòng, cây có «Thư viện văn bản»  ·  Vệ sinh dữ liệu: SẠCH
- Phân tầng: T2 (Playwright). Lane: ui. Không chạy security / api replay / perf.

## Giới hạn của phép đo này
- Không bấm «Bắt đầu phiên». Vào phòng (nếu có) chỉ qua «Xác nhận tham gia» + «Tham gia phiên họp» trên phiên Công bố.
- Không đổi vai trò tài khoản. Không chạy XSS / IDOR / phát lại API / EICAR.
- Không tải file ~50MB (TLT_72) — tải nặng lên server dùng chung chưa được đồng ý trong lượt này.
- TLT_52 chạy ngoài batch trên 2 ngày — không dựng dữ liệu giữ lại.
- FAIL là Potential Failure. Không tạo bug ticket (H-02).

## BLOCKED
### HKG_TLT_69 — HKG_TLT_69
- blockedCause: TOOL · Không có ffmpeg để sinh mp4/mp3 10 giây (tiên quyết PRE_FF). Không chấm xem ảnh/phát bằng tệp giả.

### HKG_TLT_32 — HKG_TLT_32
- blockedCause: TOOL · locator.fill: Timeout 30000ms exceeded.
- Bằng chứng: evidence/HKG_TLT_32/HKG_TLT_32__loi.png

### HKG_TLT_33 — HKG_TLT_33
- blockedCause: TOOL · Unexpected end of JSON input
- Bằng chứng: evidence/HKG_TLT_33/HKG_TLT_33__loi.png

### HKG_TLT_34 — HKG_TLT_34
- blockedCause: DATA · DATA: không dựng được phiên TLT_34: 502
- Bằng chứng: evidence/HKG_TLT_34/HKG_TLT_34__loi.png

### HKG_TLT_35 — HKG_TLT_35
- blockedCause: DATA · DATA: không dựng được phiên TLT_35: 502
- Bằng chứng: evidence/HKG_TLT_35/HKG_TLT_35__loi.png

### HKG_TLT_67 — HKG_TLT_67
- blockedCause: DATA · DATA: không dựng được phiên TLT_67: 502
- Bằng chứng: evidence/HKG_TLT_67/HKG_TLT_67__loi.png

### HKG_TLT_68 — HKG_TLT_68
- blockedCause: DATA · DATA: không dựng được phiên TLT_68: 502
- Bằng chứng: evidence/HKG_TLT_68/HKG_TLT_68__loi.png

### HKG_TLT_70 — HKG_TLT_70
- blockedCause: DATA · DATA: không dựng được phiên TLT_70: 502
- Bằng chứng: evidence/HKG_TLT_70/HKG_TLT_70__loi.png

### HKG_TLT_71 — HKG_TLT_71
- blockedCause: DATA · DATA: không dựng được phiên TLT_71: 502
- Bằng chứng: evidence/HKG_TLT_71/HKG_TLT_71__loi.png

### HKG_TLT_76 — HKG_TLT_76
- blockedCause: DATA · DATA: không dựng được phiên TLT_76: 502
- Bằng chứng: evidence/HKG_TLT_76/HKG_TLT_76__loi.png

### HKG_TLT_44 — HKG_TLT_44
- blockedCause: DATA · DATA: không dựng được phiên TLT_44: 502
- Bằng chứng: evidence/HKG_TLT_44/HKG_TLT_44__loi.png

### HKG_TLT_65 — HKG_TLT_65
- blockedCause: DATA · DATA: không dựng được phiên TLT_65: 502
- Bằng chứng: evidence/HKG_TLT_65/HKG_TLT_65__loi.png

### HKG_TLT_50 — HKG_TLT_50
- blockedCause: DATA · DATA: không dựng được phiên TLT_50: 502
- Bằng chứng: evidence/HKG_TLT_50/HKG_TLT_50__loi.png

### HKG_TLT_85 — HKG_TLT_85
- blockedCause: DATA · DATA: không dựng được phiên TLT_85: 502
- Bằng chứng: evidence/HKG_TLT_85/HKG_TLT_85__loi.png

### HKG_TLT_86 — HKG_TLT_86
- blockedCause: DATA · DATA: không dựng được phiên TLT_86: 502
- Bằng chứng: evidence/HKG_TLT_86/HKG_TLT_86__loi.png

### HKG_TLT_92 — HKG_TLT_92
- blockedCause: DATA · DATA: không dựng được phiên TLT_92: 502
- Bằng chứng: evidence/HKG_TLT_92/HKG_TLT_92__loi.png

### HKG_TLT_45 — HKG_TLT_45
- blockedCause: DATA · DATA: không dựng được phiên TLT_45: 502
- Bằng chứng: evidence/HKG_TLT_45/HKG_TLT_45__loi.png

### HKG_TLT_102 — HKG_TLT_102
- blockedCause: DATA · DATA: không dựng được phiên TLT_102: 502
- Bằng chứng: evidence/HKG_TLT_102/HKG_TLT_102__loi.png

### HKG_TLT_87 — HKG_TLT_87
- blockedCause: DATA · DATA: không dựng được phiên TLT_87: 502
- Bằng chứng: evidence/HKG_TLT_87/HKG_TLT_87__loi.png

### HKG_TLT_90 — HKG_TLT_90
- blockedCause: DATA · DATA: không dựng được phiên TLT_90: 502
- Bằng chứng: evidence/HKG_TLT_90/HKG_TLT_90__loi.png

### HKG_TLT_89 — HKG_TLT_89
- blockedCause: DATA · DATA: không dựng được phiên TLT_89: 502
- Bằng chứng: evidence/HKG_TLT_89/HKG_TLT_89__loi.png

### HKG_TLT_91 — HKG_TLT_91
- blockedCause: DATA · DATA: không dựng được phiên TLT_91: 502
- Bằng chứng: evidence/HKG_TLT_91/HKG_TLT_91__loi.png

### HKG_TLT_88 — HKG_TLT_88
- blockedCause: DATA · DATA: không dựng được phiên TLT_88: 502
- Bằng chứng: evidence/HKG_TLT_88/HKG_TLT_88__loi.png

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

## Dọn dẹp
- phiên: QA-AUTOTEST CANARY <RUN_ID> · deletes:403→cancel:200→deletes:204 · còn 0 · sạch
- phiên: QA-AUTOTEST TLT_32 <RUN_ID> · deletes:403→cancel:200→deletes:204 · còn 0 · sạch
- thư viện: CLEANUP_FAILED page.waitForSelector: Timeout 30000ms exceeded.
Call log:
[2m  - waiting for locator('.e-filemanager') to be visible[22m

- phiên: QA-AUTOTEST TLT_33 <RUN_ID> · deletes:403→cancel:200→deletes:204 · còn 0 · sạch
- phiên: QA-AUTOTEST GME_132 <RUN_ID> · deletes:403→cancel:200→deletes:204 · còn 0 · sạch
- phiên: QA-AUTOTEST GME_131 <RUN_ID> · deletes:403→cancel:200→deletes:204 · còn 0 · sạch
- đọc lại phiên: còn 0 phiên chứa RUN_ID

## Bài học UI / TC đề xuất
- Không thấy control mới ngoài các nút đã có trong case.
# INVALIDATED (E-04) — không trích số liệu. Runner chạy ngoài danh sách ID được chọn, sweeper dọn chéo dữ liệu GME và cleanup thư viện timeout. Giữ nguyên báo cáo làm bằng chứng lỗi dụng cụ; cleanup cuối đã được xác minh riêng.

