# Blueprint SATEXP — Xuất Excel 9 màn có Import · 2026-12-22

> **Cổng cứng** — QA chưa duyệt thì chưa sinh TC, chưa chạy (`K-05`).
> Nguồn: `discover-20261222/discover.json`, `catalog.json` (cột danh sách probe live `admin_A` 22/12).
> Bộ case prefix **`SATEXP`**, thêm sheet `SATEXP-Export` vào `testcase_SmartAttend.xlsx`.
> Môi trường: `https://i-attendance.ddns.net/sgddtlangson` · phạm vi trường `82883322 - mới`.

---

## Phạm vi

| Màn | Path | Cột danh sách (UI) | Regression export cũ |
|---|---|---|---|
| M03 Trường học | `/thiet-lap/truong` | Mã, Tên, Mô tả, Cập nhật, Trạng thái | #9321 cột Trạng thái |
| M05 Khu vực điểm danh | `/thiet-lap/khu-vuc` | Mã, Tên | — |
| M07 Học sinh | `/khai-bao/khuon-mat` | Mã HS, Họ tên, PIN trên máy, Họ tên trên máy, Thẻ trên máy, Năm sinh, Lớp, Khuôn mặt, Trạng thái, Máy đồng bộ, Mã CSDLN, Cập nhật | #9344 không có Mã thẻ |
| M22 Năm học | `/khai-bao/danh-muc` tab Năm học | Tên, Từ, Đến | — |
| M22 Khối | tab Khối | Tên, Thứ tự | — |
| M22 Lớp | tab Lớp | Mã, Tên, Năm học, Khối, Sĩ số | #9327 cột Sĩ số |
| M23 Thời gian điểm danh | `/thiet-lap/ca` | Trường, Tên buổi, Loại buổi, Áp dụng cho, Bắt đầu, Bắt đầu tính muộn, Mốc về sớm, Kết thúc, Trạng thái | — |
| M24 Ngày nghỉ | `/thiet-lap/lich-hoc` tab Ngày nghỉ | Tên, Phạm vi, Từ ngày, Đến ngày, Buổi | #9335 toàn sở có mã trường |
| M25 Giáo viên/ nhân viên | `/khai-bao/nhan-vien` | Mã NV, Họ tên, PIN trên máy, Họ tên trên máy, Thẻ trên máy, Email, Điện thoại, Năm sinh, Phòng ban, Tổ bộ môn, Khuôn mặt, Trạng thái, Máy đồng bộ, Cập nhật | — |

**Ngoài phạm vi:** Xuất BC Dashboard, Xuất hoạt động thiết bị (M11), báo cáo M14–M17 — không có Import, để đợt sau.
**Ngoài phạm vi:** CSV/formula injection (`=1+1` trong tên) — lane security, chỉ chạy khi QA gọi tên.

---

## Cây case

```
SATEXP (~33 case)
│
├─ W0 · Cột + giá trị khớp danh sách ............................ 9   P0
│  ├─ [CL] Mỗi màn: Xuất Excel → header file = cột danh sách UI (trừ cột thao tác)
│  │        + 1 dòng QA-AUTOTEST seed: từng ô khớp giá trị trên lưới
│  │        + regression #9321 / #9327 / #9335 / #9344 nằm trong case màn tương ứng
│  └─ ⚠ Q-SA-13 cột thuộc thiết bị (PIN/Họ tên/Thẻ trên máy, Khuôn mặt, Máy đồng bộ, Cập nhật)
│
├─ W1 · Xuất → Nhập lại (round-trip) ............................ 9   P0
│  ├─ [ST] Mỗi màn: Xuất Excel → Nhập Excel chính file vừa xuất
│  │        → xem trước Lỗi 0, Thêm mới 0, Cập nhật 0, toàn bộ «Không đổi»
│  ├─ Chỉ xem trước rồi Hủy — KHÔNG bấm Nhập (không đụng dữ liệu gốc)
│  └─ Bắt lệch hai chiều: Mã thẻ, Phòng ban, Khối/Lớp, định dạng ngày giờ
│
├─ W2 · Bộ lọc & phạm vi ........................................ 6   P1
│  ├─ [EP] Học sinh: tìm theo mã QA-AUTOTEST → file chỉ chứa dòng khớp
│  ├─ [EP] Học sinh: lọc Trạng thái = Vô hiệu → file chỉ dòng Vô hiệu
│  ├─ [EP] Nhân viên: tìm + lọc trạng thái → file đúng tập lọc
│  ├─ [EP] Trường học: lọc trạng thái → file đúng tập lọc
│  ├─ [EP] Lọc ra 0 dòng → Xuất: file chỉ có header hoặc thông báo rõ (không lỗi)
│  └─ [EP] Màn theo phạm vi trường (Khu vực / Ca / Ngày nghỉ): chỉ dữ liệu trường đang chọn
│
├─ W3 · Phân trang .............................................. 2   P0
│  ├─ [BVA] Học sinh 11 dòng QA-AUTOTEST (10/trang) → file đủ 11 dòng, không chỉ trang 1
│  └─ [BVA] Nhân viên 11 dòng → tương tự
│
├─ W4 · Định dạng ............................................... 5   P1
│  ├─ Ngày dd/MM/yyyy (Năm học, Ngày nghỉ) — ô là ngày/text đúng, không số serial Excel
│  ├─ Giờ HH:mm (Thời gian điểm danh)
│  ├─ Cột Cập nhật đúng giờ UTC+7, khớp lưới (regression #9297 lệch 7 tiếng)
│  ├─ Mã trường / mã số giữ nguyên dạng text (không mất số 0 đầu, không 8.29E+07)
│  └─ Tiếng Việt có dấu, tên file + tên sheet đọc được
│
└─ W5 · Cột Cột (ẩn/hiện) ....................................... 2   P2
   ├─ Ẩn 1 cột qua «Cột (n/n)» → Xuất: file theo cột hiển thị hay đủ cột?
   └─ ⚠ Q-SA-14 hành vi mong đợi chưa chốt → chạy ghi nhận, không chấm Failed
```

---

## Dữ liệu

| Loại | Cách làm | Cleanup |
|---|---|---|
| Dòng seed mỗi màn | Import 1 dòng `QA-AUTOTEST-EXP-*` đủ cột tùy chọn (dùng luồng import đã PASS) | Xóa ngay sau case, đọc lại xác nhận mất (`D-01`, `D-02`) |
| 11 HS / 11 NV phân trang | Import 1 file 11 dòng `QA-AUTOTEST-EXP-PG-*` | Xóa sau W3 |
| Dữ liệu gốc (`82883322`, `Lớp 12D2`, `HS81041684`, năm học 2026-2027) | Chỉ đọc; round-trip chỉ xem trước rồi Hủy | Không đụng |

Bằng chứng mỗi case: file xuất `.xlsx` + ảnh lưới lúc xuất + ảnh xem trước (W1).

---

## Câu hỏi chặn (sẽ ghi `pending/`)

- **Q-SA-13** · File xuất có phải chứa các cột lấy từ thiết bị (PIN trên máy, Họ tên trên máy, Thẻ trên máy, Khuôn mặt, Máy đồng bộ) và cột Cập nhật không?
  Đề xuất mặc định: file xuất = mọi cột dữ liệu trên lưới (theo tiền lệ #9321, #9327). Chưa chốt thì case W0 chấm các cột này là «ghi nhận», không Failed.
- **Q-SA-14** · Ẩn cột qua nút «Cột» thì Xuất Excel theo cột đang hiển thị hay luôn đủ cột?
