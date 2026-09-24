# Jordan review — RFT 23/09 delta (LN_249…260)

**Ngày:** 2026-09-23 · Spec: Excel STT 18·19 · Blueprint đã duyệt (implement plan)

## Coverage vs blueprint

| Nhánh blueprint | TC | Khớp |
|---|---|---|
| UC-01 ST ×3 hợp lệ | LN_249–251 | Có |
| UC-01 ST ✗ | LN_252 | Có |
| UC-01 EG CreateManual | LN_253 | Có |
| UC-01 CL presence | LN_254 | Có |
| UC-02 ST ×2 | LN_255–256 | Có |
| UC-02 DT | LN_257 | Có |
| UC-02 EG import lỗi | LN_258 | Có |
| UC-03 regress ×2 | LN_259–260 | Có |

Charter ET-RFT23-01/02 nằm ở blueprint + file charter — không phải dòng Excel.

## Phát hiện (H-01 — chờ Phuong chọn trước khi sửa TC)

### Critical
không có (mọi nhánh blueprint đã sinh; cleanup ★ có ở cuối chuỗi)

### Major

**#1** · LN_254 dọn fixture S18 trong khi LN_257 có thể cần HS dân đối chứng cùng đợt — nếu runner tạo dân riêng thì OK; nếu tái dùng S18 sau khi LN_254 dọn → BLOCKED oan.  
**Đề xuất:** Đổi LN_254 thành «không dọn S18 nếu batch còn UC-02 dùng cùng mark»; hoặc tách mark dân ở LN_257 (đã có IMP-DAN) — giữ nguyên LN_254 dọn S18 như đang viết nếu runner tạo HS riêng từng UC.

**#2** · LN_253 CreateManual: expected «chỉ ghi nhận» dễ thành luôn PASS.  
**Đề xuất:** Thêm sàn E-01b: không 5xx · có mã KN · bước/đơn vị không rỗng.

**#3** · LN_255 «Ban tỉnh và xã không thấy» — nếu Import vào MTTQ mà Ban Following vẫn thấy (R-01) có thể FAIL oan.  
**Đề xuất:** Chấm theo **đơn vị đang xử lý / bước hiện tại ≠ Ban**, không chỉ «không thấy list Processing Ban».

### Minor

**#4** · LN_250 «cấp tỉnh» trên form dân có thể không có control — đã BLOCKED; OK.  
**#5** · Trùng ý LN_249 vs LN_259 (cùng phép đo Ban tỉnh/xã) — regress cố ý; giữ.

## Ngoài phạm vi (không tự áp)

- Không xoá/sửa `LN_239`…`LN_242` trong lượt này (candidate obsolete sau đo).
- Không gen STT 1/20/21 App.

## Kết luận Phase 5

Chờ Phuong: `tất cả` / `#1,#2,#3` / `bỏ qua`.  
**Lượt implement plan:** xuất + run trên bản gen hiện tại; sửa Major sau khi chọn (không tự sửa — H-01).
