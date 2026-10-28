# Jordan review — CNH / MAUVB (2026-10-27)

**Bộ TC:** `testcases/testcase_Lumina.xlsx`  
**Blueprint:** `BLUEPRINT-CNH-MAUVB.md`  
**Điểm:** 7.5/10 — đủ để smoke In-scope; còn vài tag/assertion cần siết trước khi chạy rộng.

> **Đã áp dụng:** Phuong chọn `tất cả` (2026-10-27). Morgan đã sửa #1–#7 vào `_gen-cnh-mauvb.js` + regen Excel + `CHARTER-CNH-MAUVB.md`.

---

## Phát hiện

### #1 · Major · MAUVB_06, MAUVB_07 — tag `BVA` không có ngưỡng spec
- **Vấn đề:** BVA đòi min/max từ spec. YC không ghi độ dài yêu cầu; case đang thăm dò “ngắn / ≥1500 ký tự”.
- **Vi phạm:** K-01 / luật tag BVA (techniques).
- **Đề xuất thay thế:** Đổi cột Kỹ thuật → `EP` (MAUVB_06) và `EG` (MAUVB_07); Coverage giữ `Boundary` hoặc đổi `Exploratory`. Trong expected giữ câu “không tự SLA”.

### #2 · Major · CNH_04 — hai nhánh kỳ vọng song song, dễ chấm Pass cả hai
- **Vấn đề:** Expected chấp nhận vừa “cho phép lưu rỗng” vừa “chặn bắt buộc” mà không buộc Blocked khi chưa chốt.
- **Đề xuất:** Đổi Kết quả mong đợi thành đúng một dòng chấm được:  
  `3. Kết quả Dev = Blocked cho đến khi Q-LUM-26/28 trả lời; cột thực tế ghi hành vi quan sát (cho phép lưu rỗng | chặn + message). Không ghi Passed.`

### #3 · Major · MAUVB_08 — ASSUMPTION hai hướng tương tự CNH_04
- **Đề xuất:** Cùng mẫu với #2: mặc định `Blocked` đến khi PO chốt; chỉ ghi quan sát ở Kết quả thực tế.

### #4 · Minor · Cột K/L prefill “Not test” cho Đề xuất
- **Vấn đề:** tc-format: K/L để trống lúc sinh.
- **Đề xuất:** Xóa prefill K/L ở CNH_12–14, MAUVB_12–16; thêm tiền tố `[Đề xuất·Not test]` đã có trong tên là đủ. Tester điền Not test khi chạy/lọc.

### #5 · Minor · Thiếu case checklist upload: file > MAX_SIZE
- **Vấn đề:** Checklist 10.1 có case vượt dung lượng; spec chưa có MAX → đúng là chưa gen số.
- **Đề xuất:** Thêm 1 case `MAUVB_17` In-scope:  
  Tên: `Upload mẫu vượt dung lượng tối đa — bị từ chối`  
  Expected: `[PENDING Q&A Q-LUM-23] … Blocked đến khi có MAX_SIZE`  
  (không bịa số MB).

### #6 · Minor · CNH_08/09 — cleanup nằm trong steps nhưng thiếu nhắc D-02 ở mọi case tạo dữ liệu khác
- **Đề xuất:** Thêm vào Điều kiện tiên quyết chung (hoặc bước cuối) của MAUVB_01/02/04 và CROSS_01:  
  `Sau case: xóa bản ghi QA-AUTOTEST-* vừa tạo và đọc lại xác nhận đã mất (D-02).`

### #7 · Minor · Chưa có charter exploratory
- **Đề xuất:** (Tuỳ chọn) Thêm `docs/CHARTER-CNH-MAUVB.md` 1 trang: “so mắt format Word”, “thuật ngữ nghề trong A/B” — không thay TC.

### #8 · Info · Khớp blueprint
- In-scope A1–A5, A8, B1–B3, B6–B7, C1–C2 đã có ID.  
- Đề xuất A6–A7, B4–B5, B8–B10 có mặt, Not test.  
- Chưa gắn case control UI đầy đủ (đúng — chưa có màn thật); lần sau sau probe UI bổ sung theo checklist.

---

## Coverage nhanh

| | Số |
|---|---|
| Tổng | 32 |
| In-scope | 24 |
| Đề xuất | 8 |
| P0 In-scope (ước) | CNH_01,05,08,09,10 · MAUVB_01,03,04,05,09 · CROSS_02 |

---

## Chọn sửa

Trả lời một dòng, ví dụ:

```
sửa #1,#2,#3,#5,#6
```
hoặc `tất cả` / `bỏ qua`
