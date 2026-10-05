# Blueprint — Hủy hồ sơ nhập sai (INT-07) · bản cuối

- Duyệt phạm vi: user gõ `ok` ngày 2026-10-02 (61 TC + 1 charter).
- Review Jordan 6/10 (1 Critical · 18 Major · 23 Minor). QA chọn **tất cả** 42 mục ngày 2026-10-02
  → bản cuối **64 TC + 1 charter** (thêm 3 case: #38 tách emoji, #41, #42).
- Review: `review_manual_huy-ho-so_20261002.md` (dùng ID cũ — xem bảng đổi ID cuối file).

Nguồn spec: dòng INT-07 trong `Danh sách chức năng.xlsx`. Actor MTTQ. «Chỉ ở B1, hủy mềm, có lý do và log.»
Prefix `INT07`.

Nguồn đối chiếu: `docs/phanquyen/luong-tiep-nhan-ho-so.md` §5, §7 (handler `?handler=Cancel`, cờ «Hủy tiếp nhận»
theo bước) · README §4.2 (`CANCELLED` «Đã hủy tiếp nhận») · `docs/phanquyen/nghiep-vu.md` R-02c, R-06 ·
PQ-06.8 · `docs/00_PHAN_TICH_VA_CAU_HOI_LAM_RO.md` (ẩn khỏi công khai) · `run-int06.mjs` (trường bắt buộc CreateManual).
Bộ `*_V4.md` lỗi thời — chỉ đọc ý đồ. Không lặp: INT-04.2 (API ở bước tắt cờ), INT-03.8 (xóa mềm bằng nút Xóa).

```
FEATURE: Hủy hồ sơ nhập sai (INT-07)     prefix INT07     64 TC + 1 charter
│
├─ UC-01  Hủy hồ sơ tại B1 — happy path ............................. 7 TC
│  ├─ [EP] Vai trò × cấp: MTTQ tỉnh 01 P0 · MTTQ xã 02 P0 · Super admin 03 P1 (R-06; L-30)
│  ├─ [EP] Nguồn / lớp dữ liệu: Import 04 P1 · Dân gửi 05 P1 · Đã giao phối hợp 06 P2
│  └─ [EP] Vòng đời F5 / đăng nhập lại / đổi người dùng 07 P1
├─ UC-02  Ô «Lý do hủy» (checklist 2.1 + 2.10 + 19) ................... 24 TC
│  ├─ [CL] Mặc định 08
│  ├─ [CL] Biến thể hợp lệ 09–17 (17 = emoji, tách từ 10)
│  ├─ [EP] Không hợp lệ 18–22 (22 = thiếu hẳn trường lý do)
│  ├─ [BVA] MIN/MAX ⚠0 Q-MTTQ-111 · sàn 10.000 ký tự 23
│  └─ [CL] An toàn thông tin 24–31 (FLAG lane security — không chạy trên UAT)
├─ UC-03  Ràng buộc bước «chỉ ở B1» [ST] ............................. 11 TC (32–42)
├─ UC-04  Phân quyền [AUTHZ] .......................................... 9 TC (43–51)
├─ UC-05  Popup xác nhận [CL] ......................................... 7 TC (52–58)
├─ UC-06  Hệ quả sau hủy [CROSS] ...................................... 6 TC (59–64)
├─ [ET] Charter ET-01 · charters_huy-ho-so_20261002.md
└─ ⚠ Câu hỏi Q-MTTQ-108…117 · questions_huy-ho-so_20261002.md
```

Gộp đã duyệt: focus mặc định → 08 · khoá nút khi xử lý → 42 · kiểm thông báo lỗi → 18 · F5 sau lưu → 07.
Nhánh `⚠0` không sinh test case.

## Bảng happy path

| Chiều | Case |
|---|---|
| Use case | UC-01 → 01 · UC-02 → 01 · UC-03 → 32, 33 · UC-04 → 01–03 · UC-05 → 01 · UC-06 → 59, 60 |
| Dạng đầu vào | lý do điển hình 01 · biến thể 09–17 |
| Vai trò | MTTQ tỉnh 01 · MTTQ xã 02 · super admin 03 |
| Lớp dữ liệu | thủ công 01 · import 04 · dân gửi 05 · có phối hợp 06 · B1 sau trả về 32 · B1 sau Move 33 · không tồn tại / đã xóa: – (chờ Q-MTTQ-108) |
| Vòng đời | 07 |

## Ma trận control

| Control | Mặc định | Hợp lệ điển hình | Biến thể hợp lệ | Không hợp lệ | Biên |
|---|---|---|---|---|---|
| Nút «Hủy tiếp nhận» | 01, 02 | 01 | 02–06, 32, 33 | 34–38, 43–51 | – (không có số) |
| Ô «Lý do hủy» | 08 | 01 | 09–17 | 18–22, 24–31 | ⚠0 Q-MTTQ-111 · 23 (sàn) |
| Popup xác nhận | 52 | 01 | 56 | 53–55, 57, 58 | – |
| Nút «Xác nhận» | 08 | 01 | 56 (Enter) | 41, 42 | – |
| Nút Đóng / Hủy popup | 52 | 53 | 54, 55 | – (không có giá trị sai) | – |

**Đếm (§6c luật 5):** happy 9 (01–07, 32, 33) · mặc định 2 (08, 52) · hợp lệ khác 12 (09–17, 53, 56, 57) ·
không hợp lệ / quyền / an toàn / hệ quả 41. Nghiêng về không hợp lệ vì checklist bắt buộc 8 case an toàn + 5 case
không hợp lệ cho ô lý do, và hủy là thao tác khó đảo nên ranh giới quyền/bước là rủi ro chính.

## Quyết định khi sửa theo review

| Mục | Quyết định |
|---|---|
| #1 | Bộ trường tạo hồ sơ lấy theo `fillRequired` của `run-int06.mjs`; **không** thêm trường «Đề xuất» Jordan nêu (script không điền, chưa thấy là bắt buộc) — form còn trường bắt buộc khác thì chọn giá trị đầu tiên và ghi lại |
| #30 | QA chọn «tất cả» nhưng chưa chọn vế → Morgan chọn **bỏ cờ security ở 50, 51** (cũ 47, 48): blueprint chỉ gắn cờ cho 24–31, INT-04.2 cùng loại đã chạy trên UAT. QA muốn ngược lại thì đổi |
| #38 | Emoji tách thành case riêng 17 thay vì gộp vào case `null` |
| Đổi ID | Thêm 3 case vào đúng nhóm rồi đánh lại ID liên tục theo thứ tự nhóm |

## Bảng đổi ID (ID trong review → ID bản cuối)

| Cũ | Mới | Cũ | Mới | Cũ | Mới | Cũ | Mới |
|---|---|---|---|---|---|---|---|
| 01–05 | 01–05 | 13 | 14 | 21 | 24 | 30–61 | +3 (33–64) |
| 62 (mới, #41) | 06 | 14 | 15 | 22 | 25 | | |
| 06–12 | 07–13 | 15 | 16 | 63 (mới, #42) | 22 | | |
| 64 (mới, #38) | 17 | 16–19 | 18–21 | 20 | 23 | 23–29 | 26–32 |
