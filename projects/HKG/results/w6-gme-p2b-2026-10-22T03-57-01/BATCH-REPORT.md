> **INVALIDATED (E-02):** không trích số hoặc verdict từ lượt này. Luồng đăng nhập/API đã quan sát có lúc về domain cũ; cần đo lại bằng guard origin/issuer. Giữ hồ sơ để điều tra dụng cụ.

# Báo cáo kiểm thử — HKG wave 6 (w6-gme-p2b)

## Dấu vân tay môi trường
- URL đã bắn vào: https://imeeting.ddns.net
- Commit / phiên bản: c1db645 · bundle app-CYedtNye.js   | Tài khoản: admin_A
- Thời điểm: 2026-10-22T03:57:01.276Z → 2026-10-22T03:58:12.364Z

- Run ID: 202610221057 | Môi trường: stag
- Tiến độ: 1 case · PASS 1 · FAIL 0 · BLOCKED 0 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — alias, phiên mẫu, nút Sửa, fixture (pdf10MB, ppt)  ·  Vệ sinh dữ liệu: SẠCH

## PASS
### HKG_GME_98 — Bật → nhập tiêu đề → Tắt → Bật lại: ghi nhận giữ hay mất
- Priority: P3
- Thực tế: Tắt: công tắc = Tắt; Bật lại: tiêu đề «QA-AUTOTEST GME_98 202610221057 Email» — GIỮ (ghi nhận, không chấm).
- Bằng chứng: evidence/HKG_GME_98/HKG_GME_98__buoc5-tat.png · evidence/HKG_GME_98/HKG_GME_98__buoc6-bat-lai.png
- Dọn: phiên ee73243a: deletes:403→cancel:200→deletes:204; còn 0 phiên «QA-AUTOTEST GME_98 202610221057» sau dọn (đọc lại OData)
