# Bài học tích lũy — Manual TC

> Cập nhật sau mỗi lần QA chốt ở **gen-tc-manual Phase 6/7**.
> **Morgan** (gen) và **Jordan** (review) bắt buộc đọc file này trước Phase 2 / Bước 0.

Mục tiêu: lần gen/review sau **ít lặp lại** cùng một phản hồi — agent áp dụng quy tắc đã chốt,
không flag lại mục QA đã từ chối sửa.

---

## Quy tắc team đã chốt (áp dụng khi gen mới)

| Ngày | Feature / nguồn | Quy tắc |
|------|-----------------|---------|
| 2026-08-20 | HKG Smoke Shared | Bộ smoke dùng chung Web+Mobile: ghi nền tảng `[Both]`/`[Web]`/`[Mobile]` đầu tên case; không gen lại module admin đã PASS trên test report khách; chỗ lệch chữ Công bố/Công khai ghi biến thể, không Fail oan (`Q-HKG-11`). |
| 2026-08-20 | HKG Smoke Shared | Case khởi chạy phiếu từ phiên khi chưa tích hợp Meeting = `Blocked` theo D-04, không ghi Failed. |
| 2026-08-20 | HKG Smoke Shared · Jordan | QA chọn sửa tất cả #1–#8: bỏ deep link SM_07; ghim bước Biểu quyết/Khởi chạy SM_11; Blocked từng phần SM_24; bắt buộc verify A sau ủy quyền SM_42. Thêm UC ghi chú SM_43–45. |

---

## Mẫu đã chấp nhận — Jordan không flag lại

| Mẫu | Ghi chú |
|-----|---------|
| _(chưa có)_ | |

---

## Phát hiện đã báo nhưng QA giữ nguyên

| Ngày | # issue | TC-ID | Lý do QA giữ nguyên |
|------|---------|-------|---------------------|
| _(chưa có)_ | | | |

---

## Cách ghi thêm (agent tự làm, không hỏi)

Sau Phase 6 khi user chốt xuất:

1. Mỗi mục user chọn **sửa** → rút thành 1 dòng trong **Quy tắc team đã chốt**.
2. Mỗi mục user **từ chối / bỏ qua** kèm lý do → 1 dòng trong **Phát hiện đã báo nhưng QA giữ nguyên**.
3. Mẫu format/expected team chấp nhận lặp lại → **Mẫu đã chấp nhận**.

Không xóa dòng cũ — chỉ append. Giữ tối đa ~30 dòng mỗi bảng; khi quá dài, gộp các quy tắc trùng ý.
