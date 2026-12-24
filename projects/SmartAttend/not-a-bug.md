# Không phải bug — SmartAttend

FAIL đã phân loại **không phải lỗi sản phẩm**, kèm lý do (`K-03`).

> Mục dưới là phân loại AI sau recheck 2026-12-21. QA chưa đứng tên «không phải bug» trên cổng 3; chưa log ADO.

## NAB-SA-01 · SATCK FAIL chồng ca sáng / đọc nhầm hàng map

- **Case:** SATCK_20, SATCK_23, SATCK_24, SATCK_32, SATCK_36, SATCK_51 (lượt gốc `satck-2026-12-21T04-08-07`)
- **Nhãn:** AUTOMATION ISSUE + DATA ISSUE
- **Lý do:** seed 08:00–11:00 chồng Buổi sáng 07:00–12:00; runner map PIN lúc 08:05 rồi đọc hàng đầu. Recheck khung 19:00–22:00 các case này PASS.
- **Nguồn:** `results/SATCK-FAIL-CLASSIFY-2026-12-21.md`

## NAB-SA-02 · SATCK FAIL nhãn Về sớm trên lần chấm thứ hai

- **Case:** SATCK_22, SATCK_25, SATCK_26, SATCK_27, SATCK_41 (recheck `satck-recheck-2026-12-21T05-19-53`)
- **Nhãn:** AUTOMATION ISSUE
- **Lý do:** runner punch map 19:05 rồi mới chấm giờ case. Recheck 3 lần chấm đầu = giờ case, seed 03:00–06:00: 22/25/26/27/41 PASS đúng muộn/đúng giờ.
- **Nguồn:** `results/SATCK-RECHECK3-LATEST.md`

## NAB-SA-03 · SATCK_42 / SATCK_62 «Không tìm thấy» trên recheck 2

- **Nhãn:** UNKNOWN trên lượt 2; PASS trên recheck 3
- **Lý do:** recheck 3 có đủ hàng lịch sử, nhãn ngoài ca / muộn đúng expected.
- **Nguồn:** `results/satck-recheck3-2026-12-21T06-58-12/`

## NAB-SA-04 · SATCK_54 giám sát sĩ số không hiện giờ / nhãn

- **Case:** SATCK_54
- **Nhãn:** không phải bug · QA chốt PASS 2026-12-22 (`decisions.md` D-09)
- **Lý do:** QA: màn Giám sát sĩ số chỉ check đã vào hay còn vắng; đi muộn vẫn tính có mặt. Đo 21/12: lịch sử 13:35 Đúng giờ; Lớp 12D2 có mặt 1/1.
- **Nguồn:** `results/recheck-satck54-gs-2026-12-21T09-28-29/` · `results/GS-VIEW-RULE-LATEST.md`
## NAB-SA-05 · File mẫu Import Học sinh / Nhân viên không có cột Trạng thái
- **Chốt:** 2026-12-22 · QA (Trang)
- **Triệu chứng:** Form Thêm Học sinh / Giáo viên, nhân viên có trường Trạng thái, file mẫu Import không có cột này.
- **Nhãn:** Testcase Issue
- **Lý do:** Bản ghi tạo qua import luôn mặc định Hoạt động, không cần cột Trạng thái. Không bắt bug.
- **Case:** `SATIMP_03` (chuyển Passed), `SATIMP_09` (vẫn Failed vì lỗi khác — #9406)

## NAB-SA-06 · SATUI_001 landing không thấy nút VNeID
- **Chốt:** 2026-12-24 · QA (Phuong)
- **Triệu chứng:** Lượt prod 23/12 runner không thấy «Đăng nhập VNeID» trên trang chủ.
- **Nhãn:** không phải bug
- **Lý do:** QA xác nhận trên giao diện có nút VNeID. Không log.
- **Case:** `SATUI_001`

## NAB-SA-07 · SATUI_029 file xuất Trường học không có cột Cập nhật
- **Chốt:** 2026-12-24 · QA (Phuong)
- **Triệu chứng:** Lưới Trường học có cột Cập nhật; file Xuất Excel không có cột này.
- **Nhãn:** không phải bug
- **Lý do:** QA: Cập nhật là thời gian cập nhật, không cần đưa vào file export. Không log. Phần Trường học thiếu Cập nhật trên #9411 cần QA xem lại với Dev nếu ticket vẫn đang mở.
- **Case:** `SATUI_029`

## NAB-SA-08 · Ma trận M02–M04 / Q07–Q09 không phải lỗi: first-in last-out bỏ lượt ngoài ca
- **Chốt:** 2026-12-24 · QA (Phuong) — nhắc rule first-in last-out đã áp 21/12 (`D-14`)
- **Triệu chứng:** Lượt `matrix-hth-2026-12-24T07-45-39` ghi FAIL vì file test mong Ra = Về sớm / Đúng giờ. Thực tế: lượt ngoài ca giữ nhãn Ngoài ca; lần đầu trong ca gắn Đúng giờ hoặc Muộn.
- **Nhãn:** Testcase Issue
- **Lý do:** Expected file `docs/test_cham_cong_buoi_sang.md` (giả định 3: mỗi lượt vào/ra có trạng thái riêng) lệch rule QA đã chốt. Thực tế khớp D-14. Không log bug.
- **Case:** `M02`, `M03`, `M04`, `Q07`, `Q08`, `Q09`
- **Nguồn:** `results/BANG-CHAM-CONG-2026-12-21.md` · `results/matrix-hth-2026-12-24T07-45-39/`
