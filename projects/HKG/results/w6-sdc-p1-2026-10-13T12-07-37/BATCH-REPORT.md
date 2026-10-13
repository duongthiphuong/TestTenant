# Báo cáo kiểm thử — HKG wave 6 (w6-sdc-p1)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: c933c09 · bundle app-DGInWKRp.js   | Tài khoản: admin_A
- Thời điểm: 2026-10-13T12:07:37.712Z → 2026-10-13T12:12:24.394Z

- Run ID: 202610131907 | Môi trường: stag
- Tiến độ: 3 case · PASS 1 · FAIL 2 · BLOCKED 0 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — 4 alias, phiên mẫu, trang Phòng họp, fixture PNG  ·  Vệ sinh dữ liệu: SẠCH

- Dọn chung: phiên 5747243a: deletes:403→cancel:200→deletes:204; còn 0 phiên · phiên 5747243a: deletes:403→cancel:200→deletes:204; còn 0 phiên · phòng QA-AUTOTEST SDC_P1ui 202610131907 Phòng: «Xóa thành công!»; còn 0 dòng «QA-AUTOTEST SDC_P1ui 202610131907 Phòng» · phòng QA-AUTOTEST SDC_P1no 202610131907 Phòng: «Xóa thành công!»; còn 0 dòng «QA-AUTOTEST SDC_P1no 202610131907 Phòng» · phòng QA-AUTOTEST SDC_P1sv 202610131907 Phòng: «Xóa thành công!»; còn 0 dòng «QA-AUTOTEST SDC_P1sv 202610131907 Phòng»

## FAIL
### HKG_SDC_69 — Tìm tên không có trong danh sách đã xếp → «Không có dữ liệu phù hợp»
- Priority: P1 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Có «Không có dữ liệu phù hợp» = false.
- Bằng chứng: evidence/HKG_SDC_69/HKG_SDC_69__ket-qua.png
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «» → đã dọn sạch cuối lượt

### HKG_SDC_72 — Danh sách đã xếp: lọc vai trò mặc định «Lọc tất cả», có mục thư ký
- Priority: P1 · nhãn: Potential Failure — chưa phân loại
- Thực tế: Mặc định «Lọc theo vai trò»; mục: Chủ trì | Thư kí | Khách mời | Đơn vị | Cá nhân tham gia | Người hỗ trợ.
- Bằng chứng: evidence/HKG_SDC_72/HKG_SDC_72__vai-tro-da-xep.png
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «» → đã dọn sạch cuối lượt

## PASS
### HKG_SDC_73 — Danh sách đã xếp: lọc «Thư ký» → chỉ thu_ky
- Priority: P1
- Thực tế: Chọn được «Thư ký» = true; khu đã xếp: Thư ký = true, Chủ trì = false, Hỗ trợ = false.
- Bằng chứng: evidence/HKG_SDC_73/HKG_SDC_73__loc-thu-ky.png
- Dọn: (nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «» → đã dọn sạch cuối lượt
