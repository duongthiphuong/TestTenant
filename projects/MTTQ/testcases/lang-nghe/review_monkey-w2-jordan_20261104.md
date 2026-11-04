# Jordan review — Monkey W2 (LN_261…274) — 2026-11-04

**Điểm: 7.5/10** · 🔴 0 Critical · 🟡 4 Major · 🟢 3 Minor  
**Đối chiếu:** `blueprint_monkey-w2_20261104.md` (đã duyệt) · `tc-data/bo-sung-monkey-w2.js`  
**Learnings:** R-32/38/58 áp dụng; không flag lại chỗ Q mở đã gắn Blocked/quan sát.

## Bảng phát hiện

| # | Mức | TC-ID | Kỹ thuật | Vấn đề | Đề xuất sửa thành |
|---|-----|-------|----------|--------|-------------------|
| 1 | 🟡 | UC-05 / LN_272 | ST | Chỉ có chuyển hợp lệ; `techniques.md` yêu cầu nhánh ST ✗. Blueprint smoke 1 bước cố ý thiếu ✗ | **A)** Thêm 1 case `LN_272b`: ✗ MTTQ xã bấm Chuyển/Phân loại trên HS **còn B1** (trước LN_272) — bị chặn hoặc không có nút; **hoặc B)** ghi ở blueprint «Đã cân nhắc: ST ✗ = LN_267 quan sát, không sinh case ST riêng» |
| 2 | 🟡 | LN_263 | EP | Happy path dân phụ thuộc CAPTCHA → thường BLOCKED TOOL; bảng happy path vẫn liệt kê như đường chính | Hạ priority **Medium**; expected thêm dòng: «Chuỗi ST LN_272 **không** phụ thuộc LN_263 Pass — LN_263 chỉ đối chứng holder» |
| 3 | 🟡 | LN_272 | ST | Chưa ghi rõ khi UI có cả MTTQ tỉnh + xã thì chọn cái nào để LN_273 khớp alias | Steps bước 2 thêm: «Ưu tiên chọn MTTQ **xã** Đình Phong nếu có (khớp `QA-AT-mttq-xa-a`); nếu chỉ có MTTQ tỉnh → ghi Blocked ACCOUNT ở LN_273, không Fail LN_272» |
| 4 | 🟡 | LN_267 | EG | Expected cho phép «mở được đầy đủ … không Fail» dễ Pass rỗng khi Following/R-01 lộ hết | Đổi: «Nếu mở được **và** thao tác xử lý (có nút Tiếp nhận/Chuyển): ghi nhận + hỏi Q (có thể lệch B1); nếu chỉ xem Following không nút xử lý: Pass quan sát» |
| 5 | 🟢 | LN_265 | DT | Tag DT nhưng chỉ một chiều Ban (không bảng ≥2 điều kiện thật) | Đổi technique → **EG** hoặc **EP**; giữ steps |
| 6 | 🟢 | LN_261 | EP | Không assert địa bàn Đình Phong còn trên Detail sau tạo | Expected thêm: «Detail có địa bàn / ward chứa Đình Phong (hoặc id ward đã chọn)» |
| 7 | 🟢 | LN_273 | CL | Group ghi `[EP][CL]` trong khi cột technique chỉ `CL` | Đổi group → `› [CL] MTTQ sau chuyển` (bỏ EP trên group) |

## Thiếu so với blueprint
Không — 14/14 nhánh đã sinh, ID liên tục 261…274.

## TC phát sinh (chưa thêm)
| # | Ý tưởng | Vì sao |
|---|---------|--------|
| 8 | Canary ENV HTTP trước seed (timeout 03/11) | Tránh batch FAIL giả — có thể nằm runner, không cần TC sheet |

## Chỗ hở còn treo
| Q | Chặn / ảnh hưởng | Hỏi ai |
|---|-------------------|--------|
| Q1 Q-181 | LN_268 | BA/PO |
| Q2 holder CreateManual | LN_262/264 | BA + đo |
| Q3 alias Ban tỉnh | LN_264…272 | QA env |
| Q4 đích MTTQ | LN_272/273 | BA |
| Q5 tra cứu công khai | LN_270 | BA |
