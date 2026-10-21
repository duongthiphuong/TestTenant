# Báo cáo kiểm thử — HKG wave 6 (w6-sdc-rest)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: 2382e76 · bundle app-B_LPo9Cl.js   | Tài khoản: admin_A, chu_tri, thu_ky, ho_tro, nguoi_duyet_tl
- Thời điểm: 2026-10-21T07:52:38.183Z → 2026-10-21T08:04:06.169Z

- Run ID: 202610211452 | Môi trường: stag
- Tiến độ: 10 case · PASS 4 · FAIL 1 · BLOCKED 5 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — 4 alias, phiên mẫu, đơn vị CNTT, trang Phòng họp, fixture PNG/JPG/PDF  ·  Vệ sinh dữ liệu: SẠCH

- Dọn chung: phiên a06f243a: deletes:403→cancel:200→deletes:204; còn 0 phiên · phiên a06f243a: deletes:403→cancel:200→deletes:204; còn 0 phiên · phiên a06f243a: deletes:403→cancel:200→deletes:204; còn 0 phiên · phòng QA-AUTOTEST SDC_P2ui 202610211452 Phòng: «Xóa thành công!»; còn 0 dòng «QA-AUTOTEST SDC_P2ui 202610211452 Phòng» · phòng QA-AUTOTEST SDC_P2no 202610211452 Phòng: «Xóa thành công!»; còn 0 dòng «QA-AUTOTEST SDC_P2no 202610211452 Phòng» · phòng QA-AUTOTEST SDC_P2rf 202610211452 Phòng: «Xóa thành công!»; còn 0 dòng «QA-AUTOTEST SDC_P2rf 202610211452 Phòng» · phòng QA-AUTOTEST SDC_P2sv 202610211452 Phòng: «Xóa thành công!»; còn 0 dòng «QA-AUTOTEST SDC_P2sv 202610211452 Phòng»

## FAIL
### HKG_SDC_39 — «Chọn từ thư viện tài liệu» với PDF
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: [Form thật: «Chỉnh sửa phòng họp Mã phòng họp Tên phò…» — TC mô tả «Thêm mới phòng họp»; chấm theo hành vi] Tải PDF lên Thư viện cá nhân: có = true; mở «Chọn từ thư viện tài liệu» (hộp: ["Cập nhật phiên họp Thông tin phiên họp Nội dung phiên họp Tài liệu Phiếu lấy ý kiến Sơ đồ chỗ ngồi Tổng: 4|Đã xếp chỗ: 0/4|Chưa xếp chỗ: 4/4 Chưa có sơ đồ nào được chọn Chọn sơ đồ phòng họp Lưu Hủy ph","Sắp xếp chỗ ngồ); tìm «QA-AUTOTEST SDC_39»: PDF HIỆN trong danh sách chọn (TC: nếu hiện thì chọn → phải báo «Không đúng định dạng…» — chưa thao tác thêm). Tên phòng sau case không đổi.
- Bằng chứng: evidence/HKG_SDC_39/HKG_SDC_39__form-phong.png · evidence/HKG_SDC_39/HKG_SDC_39__thu-vien.png · evidence/HKG_SDC_39/HKG_SDC_39__tim-pdf.png
- Dọn: thư viện: đã bấm Xóa; còn 0 tệp «QA-AUTOTEST SDC_39 202610211452…» ở Thư viện cá nhân · (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «» → đã dọn sạch cuối lượt

## BLOCKED
### HKG_SDC_44 — «Thêm vào sơ đồ phòng họp» chỉ hiện khi tick ≥ 1 cá nhân
- Priority: P2 · blockedCause: SPEC
- Thực tế: Spec mismatch (R-75): popup thật không có ô tick trên thẻ người (role=checkbox = 0, input/wrapper checkbox = 0) và không có nút «Thêm vào sơ đồ phòng họp» (xuất hiện trong chữ popup = false); mỗi thẻ có nút «+». Không thể chấm hành vi «hiện khi tick ≥ 1» — cần BA/dev xác nhận thiết kế hiện hành (SĐCN-CH_73 vs UI mới).
- Bằng chứng: evidence/HKG_SDC_44/HKG_SDC_44__sau-chon-so-do.png
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «» → đã dọn sạch cuối lượt

### HKG_SDC_59 — Lọc nhiều vai trò Chủ trì + Hỗ trợ
- Priority: P2 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: locator.click: Timeout 5000ms exceeded.
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «» → đã dọn sạch cuối lượt

### HKG_SDC_61 — Tìm «QA-AUTOTEST» + lọc Thư ký → chỉ thu_ky; bỏ lọc → đủ 4
- Priority: P2 · blockedCause: TOOL
- Thực tế: Ngoại lệ khi chạy: locator.click: Timeout 5000ms exceeded.
- Bằng chứng: evidence/HKG_SDC_61/HKG_SDC_61__tim-va-loc.png
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «» → đã dọn sạch cuối lượt

### HKG_SDC_60 — Phiên có khách mời → lọc «Khách mời» → chỉ khách
- Priority: P2 · blockedCause: ACCOUNT
- Thực tế: Lọc «Khách mời» cần tài khoản khách mời (Q-HKG-01). Không bịa tài khoản, không tạo dữ liệu.

### HKG_SDC_62 — Phiên có ủy quyền → danh sách hiện người ủy quyền hay người nhận — ghi nhận
- Priority: P3 · blockedCause: ACCOUNT
- Thực tế: Cần luồng ủy quyền và tài khoản người nhận. Q-HKG-203 đã đóng (R-35: ghi hành vi thật) nhưng Q-HKG-01 vẫn thiếu tài khoản khách/ủy quyền đủ để dựng. Không bịa tài khoản.

## PASS
### HKG_SDC_50 — Tìm bằng phím Enter → chỉ Thư ký
- Priority: P2
- Thực tế: Danh sách chưa xếp sau Enter: Thư ký = true, Chủ trì/Thành viên/Hỗ trợ = false/false/false.
- Bằng chứng: evidence/HKG_SDC_50/HKG_SDC_50__ket-qua.png
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «» → đã dọn sạch cuối lượt

### HKG_SDC_38 — Ảnh sơ đồ > 50MB → spec «Vượt quá dung lượng cho phép: 50MB!» (ghi nhận)
- Priority: P2
- Thực tế: [Form thật: «Chỉnh sửa phòng họp Mã phòng họp Tên phò…» — TC mô tả «Thêm mới phòng họp»; chấm theo hành vi] Tệp thăm dò 53989376 byte (51.5MB); form: tệp được nhận = false, thông báo «Vượt quá dung lượng» = false, toast «» (ngưỡng chưa chấm — Q-HKG-26); 5xx mới = 0; trang vẫn sống = true. Tên phòng sau case không đổi.
- Bằng chứng: evidence/HKG_SDC_38/HKG_SDC_38__form-phong.png · evidence/HKG_SDC_38/HKG_SDC_38__sau-chon.png
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «» → đã dọn sạch cuối lượt

### HKG_SDC_40 — Chọn 2 ảnh một lần vào vùng sơ đồ (ghi nhận)
- Priority: P3
- Thực tế: [Form thật: «Chỉnh sửa phòng họp Mã phòng họp Tên phò…» — TC mô tả «Thêm mới phòng họp»; chấm theo hành vi] Ô file multiple = true; sau chọn valid_png_500KB.png + valid_jpg_500KB.jpg: png trong form = false, jpg trong form = false (ghi nhận nhận 1 hay nhiều, SĐCN-TD_52); 5xx mới = 0. Tên phòng sau case không đổi.
- Bằng chứng: evidence/HKG_SDC_40/HKG_SDC_40__form-phong.png · evidence/HKG_SDC_40/HKG_SDC_40__sau-chon-2.png
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «» → đã dọn sạch cuối lượt

### HKG_SDC_42 — Phiên mời thêm đơn vị → danh sách; nhiều dòng có thanh cuộn (ghi nhận)
- Priority: P3
- Thực tế: Phiên mời thêm đơn vị «Phòng Công nghệ thông tin»: Tổng: 5|Đã xếp chỗ: 0/5|Chưa xếp chỗ: 5/5; số thẻ có Email trong popup = 4 (đơn vị hiện chưa mở rộng thành cá nhân); thanh cuộn: có (scrollHeight 1128 > 770, cuộn tới 358); dòng cuối hiển thị = true.
- Bằng chứng: evidence/HKG_SDC_42/HKG_SDC_42__popup.png · evidence/HKG_SDC_42/HKG_SDC_42__cuon.png
- Dọn: phiên a86f243a: deletes:403→cancel:200→deletes:204; còn 0 phiên
