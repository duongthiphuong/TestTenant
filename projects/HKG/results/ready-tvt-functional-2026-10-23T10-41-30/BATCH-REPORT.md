# Báo cáo kiểm thử — HKG wave 6 (ready-tvt-functional)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: 5ad13c9 · bundle app-JXy6TVHG.js   | Tài khoản: admin_A, chu_tri, thanh_vien
- Thời điểm: 2026-10-23T10:41:30.515Z → 2026-10-23T10:45:54.174Z

- Run ID: 202610231741 | Môi trường: stag
- Tiến độ: 6 case · PASS 4 · FAIL 0 · BLOCKED 1 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — 2 dòng gốc, cây «Thư viện văn bản», fixture có  ·  Vệ sinh dữ liệu: SẠCH

## BLOCKED
### HKG_TVT_72 — Xóa thư mục rỗng → mất ở lưới và cây
- Priority: P2 · blockedCause: FEATURE
- Thực tế: Không mở hộp xác nhận xóa (chọn thư mục).
- Dọn: Tài liệu của tôi: còn 0 dòng «QA-AUTOTEST TVT_72 202610231741…» sau dọn (đọc lại bằng duyệt lưới)

## PASS
### HKG_TVT_71 — Chọn 2 tệp → «Xóa» → xác nhận → cả 2 mất, tệp không chọn còn
- Priority: P2
- Thực tế: Hộp xác nhận «Xóa nhiều tệp Bạn có chắc chắn muốn xóa 2 tệp này không? CóKhông»; sau xóa còn: [QA-AUTOTEST TVT_71 202610231741 C.jpg 23/10/2026 17:41 500 KB] (kỳ vọng chỉ …C.jpg).
- Bằng chứng: evidence/HKG_TVT_71/HKG_TVT_71__buoc2-hop-xac-nhan.png · evidence/HKG_TVT_71/HKG_TVT_71__buoc3-sau-xoa.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_71 202610231741…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_74 — Tab A xóa tệp; tab B chưa làm mới chọn tệp đó → «Tải xuống» / «Đổi tên» → báo lỗi rõ, không tái tạo tệp
- Priority: P3
- Thực tế: Tab B thấy tệp = true; tab A xóa → mất = true. Tab B (chưa làm mới) Tải xuống: không có tệp tải về, thông báo «» (chép — Q-HKG-81); Đổi tên: không có, thông báo «». Sau làm mới tab B còn tệp «Hai tab»/«Hồi sinh» = 0 (có → Failed: thao tác trên tệp đã xóa tạo lại tệp).
- Bằng chứng: evidence/HKG_TVT_74/HKG_TVT_74__buoc2-tab-B.png · evidence/HKG_TVT_74/HKG_TVT_74__buoc3-tab-A.png · evidence/HKG_TVT_74/HKG_TVT_74__buoc4-tai-xuong.png · evidence/HKG_TVT_74/HKG_TVT_74__buoc5-doi-ten.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_74 202610231741…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_76 — Đứng ở gốc «Thư viện văn bản» tìm `<RUN_ID>` → ghi nhận có ra tệp trong thư mục cấp 2 không (phạm vi tìm)
- Priority: P2
- Thực tế: Tìm «202610231741» từ gốc «Thư viện văn bản»: 4 dòng [202610231741 TM 23/10/2026 17:42 | 202610231741 TM-A 23/10/2026 17:43 | 202610231741 TM-B 23/10/2026 17:43 | 202610231741 Sâu.pdf 23/10/2026 17:43] (cột «Đường dẫn» = true); từ «Tài liệu của tôi»: 4 dòng [202610231741 TM 23/10/2026 17:42 | 202610231741 TM-A 23/10/2026 17:43 | 202610231741 TM-B 23/10/2026 17:43 | 202610231741 Sâu.pdf 23/10/2026 17:43]. [PENDING Q-HKG-217: phạm vi tìm sâu — chỉ chép].
- Bằng chứng: evidence/HKG_TVT_76/HKG_TVT_76__buoc2-tim-tu-goc.png · evidence/HKG_TVT_76/HKG_TVT_76__buoc3-tim-tu-ca-nhan.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_76 202610231741…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_78 — Tìm chữ thường / không dấu với tên có dấu → ghi nhận
- Priority: P3
- Thực tế: chữ thường «tvt_78 202610231741 biên bản họp» → 1 dòng; không dấu «tvt_78 202610231741 bien ban hop» → 0 dòng. [PENDING Q-HKG-76: chữ thường / không dấu có ra tệp không — chỉ chép].
- Bằng chứng: evidence/HKG_TVT_78/HKG_TVT_78__tim-chữ-thường.png · evidence/HKG_TVT_78/HKG_TVT_78__tim-không-dấu.png
## Dọn dẹp
- Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST READY_TVT_CANARY 202610231741…» sau dọn (đọc lại bằng duyệt lưới)
