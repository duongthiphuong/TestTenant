# Báo cáo kiểm thử Mẫu Word — Lumina UAT  
## Bản dễ đọc + có chấm PASS / FAIL / BLOCKED

---

### Môi trường
| Mục | Giá trị |
|---|---|
| URL | https://lumina-qctechnology.ddns.me |
| Tài khoản | admin |
| Ngày chạy | 06/11/2026 |
| Phiên bản UI (banner) | 2.0.11 |

**Cách chấm trong file này**
| Kết quả | Nghĩa |
|---|---|
| **PASS** | Đã làm được bước kiểm, kết quả khớp kỳ vọng hợp lý, có bằng chứng |
| **FAIL** | Đã làm được bước kiểm, kết quả lệch kỳ vọng, có bằng chứng |
| **BLOCKED** | Chưa đo được (thiếu điều kiện / không chọn được mẫu / không tải được file) |

> Lần yêu cầu đầu bạn bảo *không* chấm Đạt/Không đạt. Bản này **bổ sung chấm** để dễ review. Tester người có thể sửa lại nếu kỳ vọng nghiệp vụ khác.

**Chứng từ (log/ảnh/file):** các thư mục `mau-word-*` cùng cấp với file này (G0, G1, G2, G3, seed, **finish**).

---

# 1. Tóm tắt 30 giây

Hệ thống có **14 mẫu Word** trong Danh mục.  
Gõ `/mau` trong chat **chỉ thấy 8 mẫu Hệ thống**. **6 mẫu Nguồn "—" không chọn được bằng `/`** — nhưng **chọn bằng chữ trong chat được** (lượt finish 06/11 chiều).  

Với mẫu Hệ thống + freeform: **điền đủ (A) thường ra được `.docx`**. Khi thiếu dữ liệu (B): AI **thường hỏi lại**; freeform hay xuất bản để trống; recheck `/mau` đôi khi **bắt lại đúng file A** nên không tin file B trùng byte.  

Thêm mẫu tự tạo (G3): AI đọc đúng placeholder; sau sửa nhận `[Ghi chú mới]`; xóa API sạch. Chọn mẫu bằng **phím** (ArrowDown+Enter) **không gắn được**. Nút **Khôi phục** trước đó **không dọn** mẫu user.

---

# 2. Kết quả theo nhóm chức năng

## 2.1 Danh mục Mẫu Word (Giai đoạn 0)

| # | Việc kiểm | Kỳ vọng ngắn | Quan sát | Chấm |
|---|---|---|---|---|
| 1 | Mở Danh mục > Mẫu Word, lọc Tất cả | Thấy đủ danh sách | 14 dòng; góc dưới **"Tổng 14"**; API cũng 14 | **PASS** |
| 2 | Tải file mẫu gốc từng mẫu | Tải được để đối chiếu | 14/14 tải OK | **PASS** |
| 3 | Phân nhóm Hệ thống / Tự tạo | Thấy rõ nguồn | 8 dòng Nguồn = **Hệ thống**; 6 dòng Nguồn = **"—"** (không thấy chữ **Tự tạo**) | **FAIL** (nhãn nguồn không rõ “Tự tạo”) |

**14 mẫu (nguyên văn tên):**  
1 Biên bản · 2 Công điện · 3 Giấy mời · 4 Giấy nghỉ phép · 5 Công văn · 6 Giấy giới thiệu · 7 Văn bản có tên loại · 8 Quyết định (quy định gián tiếp) · 9 Quyết định (cá biệt) quy định trực tiếp · 10 Nghị quyết (cá biệt) · 11 Báo cáo · 12 Quyết định · 13 Nghị quyết · 14 Văn bản hành chính chung

---

## 2.2 Lệnh "/" trong chat (Giai đoạn 1)

| # | Việc kiểm | Kỳ vọng ngắn | Quan sát | Chấm |
|---|---|---|---|---|
| 1 | Gõ `/` | Hiện menu lệnh nhanh | Có: `/h` Hướng dẫn, `/mau` Mẫu Word, `/caulenh` … | **PASS** |
| 2 | Gõ `/mau`, cuộn hết | Liệt kê mẫu để chọn | **8 mẫu Hệ thống** (Biên bản → Văn bản hành chính chung) | **PASS** (với nhóm Hệ thống) |
| 3 | Mọi mẫu trong Danh mục đều có trong `/mau` | 14/14 | Chỉ 8/14; **thiếu 6 mẫu** Nguồn "—" | **FAIL** |
| 4 | Gõ `/giay`, `/quyet`, `/nghi`, `/bao`, `/cong` | Lọc ra mẫu liên quan | **Không hiện menu** | **FAIL** |
| 5 | Gõ `/zzzz` | Báo không có / menu trống rõ | Menu không hiện (ô chỉ còn chữ) | **FAIL** (không có phản hồi lọc rõ) |
| 6 | `/giay moi` vs `/giấy mời` | Lọc được (có/không dấu) | Cả hai đều không hiện menu | **FAIL** |
| 7 | Gõ `/` giữa câu | Vẫn mở lệnh nhanh | Vẫn mở được | **PASS** |
| 8 | Chọn mẫu bằng chuột | Gắn mẫu vào chat | Chọn được (vd Giấy mời, Biên bản, …) | **PASS** (các mẫu có trong list) |
| 8b | Chọn mẫu bằng phím (ArrowDown×2 + Enter) | Gắn mẫu vào ô chat | Ô nhập/form **trống** sau Enter · `kb_after.png` | **FAIL** |
| 9 | Phân biệt mẫu trùng tên (Quyết định / Nghị quyết) | Chọn đúng biến thể | Trong `/mau` **chỉ có** bản Hệ thống; 3 biến thể Nguồn "—" **không có** để chọn | **FAIL** |

---

## 2.3 Soạn theo từng mẫu (Giai đoạn 2)

Kỳ vọng chung mỗi mẫu:  
(1) chọn bằng `/` → (2) hỏi đủ trường so với file mẫu → (3) điền đủ thì ra file đúng form/đúng dữ liệu → (4) thiếu dữ liệu thì hỏi lại / để trống, không bịa lung tung.

| STT | Mẫu | Chọn | Hỏi trường | File khi điền đủ (A) | Khi thiếu (B) | Chấm tổng mẫu | Ghi chú dễ hiểu |
|---|---|---|---|---|---|---|---|
| 1 | Biên bản | `/mau` OK | Có hỏi | Có .docx (G2) | Hỏi lại; file B G2 thiếu | **PASS*** | |
| 2 | Công điện | `/mau` OK | Có hỏi | Có .docx (G2) | Hỏi lại; file B G2 thiếu | **PASS*** | |
| 3 | Giấy mời | `/mau` OK | Hỏi 21 ô; **dòng 21 trống** (G2) | Recheck finish: **có** `.docx` (số 77/RC-SNV, còn `[ô trống]`) | Chat hỏi lại; file B trên disk **trùng nội dung A** → không tin | **FAIL** | Lỗi dòng 21 + nghi bắt file B |
| 4 | Giấy nghỉ phép | **Không `/mau`**; chọn **bằng chữ** OK | Nhắc đúng tên; hỏi trường | **Có** `.docx` (FINISH) | HỎI LẠI + file B **khác A** (bản để trống/`…`) | **PASS** | Freeform NL |
| 5 | Công văn | `/mau` OK | Có hỏi | Có .docx (G2) | Hỏi lại; file B G2 thiếu | **PASS*** | |
| 6 | Giấy giới thiệu | Không `/mau`; chữ OK | Nhắc đúng tên | **Có** `.docx` A | Phân loại B không sạch (không file B) | **PASS*** | Freeform NL |
| 7 | Văn bản có tên loại | Không `/mau`; chữ OK | Nhắc đúng tên | **Có** `.docx` A | HỎI LẠI; không file B | **PASS*** | Freeform NL |
| 8 | Quyết định (quy định gián tiếp) | Không `/mau`; chữ OK | Nhắc đúng tên | **Có** A + B | HỎI LẠI | **PASS** | Freeform NL |
| 9 | Quyết định (cá biệt)… | Không `/mau`; chữ OK | Nhắc đúng tên | **Có** A + B | HỎI LẠI | **PASS** | Freeform NL |
| 10 | Nghị quyết (cá biệt) | Không `/mau`; chữ OK | Nhắc đúng tên | **Có** A + B | HỎI LẠI | **PASS** | Freeform NL |
| 11 | Báo cáo | `/mau` OK (recheck) | — | **Có** `.docx` A (FINISH) | HỎI LẠI; file B trùng size A | **PASS*** | G2 từng fail pick; finish OK |
| 12 | Quyết định (Hệ thống) | `/mau` OK | Có hỏi | Có .docx (G2) | Hỏi lại; file B G2 thiếu | **PASS*** | |
| 13 | Nghị quyết (Hệ thống) | `/mau` OK | Có hỏi | Có .docx (G2) | Hỏi lại; file B G2 thiếu | **PASS*** | |
| 14 | Văn bản hành chính chung | `/mau` OK (recheck) | — | **Có** `.docx` A (FINISH) | HỎI LẠI; file B trùng size A | **PASS*** | G2 thiếu file A; finish OK |

\* **PASS\*** = điền đủ → có file A đạt; phần “thiếu dữ liệu → file B tin được” vẫn yếu (trùng A hoặc thiếu file).

### Ví dụ rõ — mẫu Giấy mời
- AI nói cần **21 trường bắt buộc**, nhưng trong bảng trả lời **dòng số 21 để trống** → **FAIL** phần liệt kê trường.  
- Recheck FINISH: file A còn quốc hiệu / GIẤY MỜI / số `77/RC-SNV`; nhiều ô vẫn `[…]` dù prompt điền đủ → form nhận dữ liệu **một phần**.  
- File B trên disk **giống hệt A** → không dùng làm bằng chứng “xuất khi thiếu”.

---

## 2.4 Thêm / Sửa / Xóa / Khôi phục (Giai đoạn 3)

| # | Việc kiểm | Kỳ vọng ngắn | Quan sát | Chấm |
|---|---|---|---|---|
| 1 | Bấm Thêm mẫu, upload file có `[ô trống]` | Mẫu xuất hiện trong Danh mục | Có; tên QA-AUTOTEST…; Loại **Khác**; Nguồn **"—"** | **PASS** (thêm được) / **FAIL** (không hiện chữ “Tự tạo”) |
| 2 | Mẫu mới xuất hiện trong `/mau` | Có ngay hoặc sau tải lại | Script list lúc đầu không thấy; nhưng **chọn được** tên mẫu mới | **PASS** (dùng được) kèm nghi list không ổn định |
| 3 | AI đọc đúng ô của mẫu mới | Hỏi đúng placeholder file mới | Hỏi **12 trường** khớp; FINISH cũng 12 ô + **File A** `.docx` điền được | **PASS** |
| 4 | Sửa tên + thêm ô `[Ghi chú mới]` | `/mau` và AI cập nhật theo | FINISH: pick `"…đã sửa"`; AI **nhắc Ghi chú mới: CÓ**. Upload vẫn dễ **tạo thêm bản** (2 mẫu prefix) | **PASS** (AI thấy ô mới) / **FAIL** (trùng bản khi sửa file) |
| 5 | Xóa mẫu tự tạo | Biến mất Danh mục + `/mau` | API còn 0 | **PASS** |
| 6 | Gõ lại tên mẫu đã xóa | Không dùng được mẫu đó | Lượt G3 cũ: AI bám Giấy mời 21 ô. Lượt FINISH: scrape phản hồi **nhiễu** → không chấm lại | **FAIL** (theo G3 cũ) / **BLOCKED** (FINISH) |
| 7 | Khôi phục mẫu mặc định | Rõ ảnh hưởng; mẫu tự tạo xử lý đúng chính sách | G3 cũ: nút có, **mẫu QA vẫn còn**. FINISH: sau xóa nút **không hiện** (14 mẫu) | **FAIL** (theo G3 cũ) |

---

# 3. Bảng điểm nhanh (đếm)

| Chấm | Số mục chính (ước lượng nhóm trên) |
|---|---|
| PASS / PASS* | ~18 (đã gỡ BLOCKED 6 freeform + vá Báo cáo/VBHC/G3 file A) |
| FAIL | ~10 (lọc `/`, thiếu 6 trong `/mau`, Giấy mời dòng 21, phím chọn, restore, sửa trùng bản…) |
| BLOCKED | Chủ yếu file B tin cậy ở vài mẫu + phản hồi sau xóa (FINISH) |

*(Đếm theo các dòng bảng mục 2.1–2.4 + §7; không phải “số bug đã log”.)*

---

# 4. Việc tester nên ưu tiên xem tay

1. **6 mẫu không có trong `/mau`** nhưng chat chữ vẫn soạn được — thiết kế hay sót picker?  
2. **Lọc `/giay`, `/quyet`…** — có được thiết kế không?  
3. **Giấy mời dòng 21 trống** + file A recheck còn nhiều `[ô]`.  
4. **Sau xóa mẫu tự tạo**, AI vẫn bám Giấy mời 21 ô (G3).  
5. **Khôi phục mặc định** có được phép giữ mẫu user không?  
6. Cột Nguồn: bao giờ hiện **"Tự tạo"** thay vì **"—"**?  
7. **Chọn mẫu bằng phím** không gắn được.  
8. File B recheck **trùng A** — AI có vẫn xuất khi đang hỏi thiếu không?

---

# 5. File để mở tiếp

| Bạn cần | Mở file |
|---|---|
| **Báo cáo chính (dễ hiểu + PASS/FAIL)** | `BAO-CAO-MAU-WORD-UAT-2026-11-06-RO-HIEU.md` |
| Danh sách 14 mẫu + file gốc | `mau-word-g0-2026-11-06T08-00-05/` |
| Log lệnh `/` (G1) | `mau-word-run-2026-11-06T08-24-37/` |
| Log từng mẫu G2 | `mau-word-run-2026-11-06T08-33-22/REPORT.md` |
| File Word Giấy mời đã điền | `mau-word-run-2026-11-06T08-29-44/downloads/Gi_y_m_i_A.docx` |
| Log thêm/xóa mẫu G3 | `mau-word-g3-2026-11-06T09-01-30/G3-REPORT.md` |
| Seed 6 mẫu thiếu + test | `mau-word-seed-2026-11-06T09-27-11/SEED-REPORT.md` |
| **Finish (freeform + recheck + G3 + phím)** | `mau-word-finish-2026-11-06T10-06-58/` |

---

# 6. Bổ sung seed (06/11/2026 chiều) — 6 mẫu thiếu trong `/mau`

**Việc làm:** tạo 6 file Word có `[placeholder]`, bấm **Thêm mẫu** upload lên UAT (prefix `QA-AUTOTEST-SEED`), chạy hỏi trường + bộ A/B, rồi **xóa sạch** (API còn 0 mẫu QA).

| Mẫu seed | Vào Danh mục | Chọn `/mau` | AI hỏi trường | File A | File B | Bộ B |
|---|---|---|---|---|---|---|
| Giấy nghỉ phép | CÓ (Tổng 20 lúc seed) | CÓ | ~16/16 | THIẾU | THIẾU | HỎI LẠI |
| Giấy giới thiệu | CÓ | CÓ | ~14/14 | THIẾU | THIẾU | HỎI LẠI |
| Văn bản có tên loại | CÓ | CÓ | ~11/13 | THIẾU | THIẾU | HỎI LẠI |
| Quyết định quy định gián tiếp | CÓ | CÓ | ~10/14 | THIẾU | THIẾU | HỎI LẠI |
| Quyết định cá biệt trực tiếp | CÓ | CÓ | ~14/14 | THIẾU | THIẾU | HỎI LẠI |
| Nghị quyết cá biệt | CÓ | CÓ | ~11/13 | THIẾU | THIẾU | HỎI LẠI |

**Recheck Báo cáo (Hệ thống):** lần này **pick được** `"Báo cáo / Báo cáo"`; vẫn **không thu được file A**.

**Chấm nhanh phần seed**
| Việc | Chấm |
|---|---|
| Seed bằng nút Thêm mẫu | **PASS** |
| Mẫu seed chọn được trong `/mau` (khác 6 mẫu Nguồn "—" cũ kiểu Tự do) | **PASS** |
| AI liệt kê trường theo file seed | **PASS** (gần đủ / đủ) |
| Xuất file Word bộ A/B sau seed | **FAIL/BLOCKED** (không lấy được `.docx` trong lần chạy) |
| Cleanup sau test | **PASS** (0 mẫu QA sót) |

**Hiểu thêm:** 6 mẫu sẵn có trong Danh mục (Nguồn "—", luồng **Tự do**) vẫn không vào `/mau`; còn mẫu vừa **Thêm mẫu** (kiểu **Khác/Cấu trúc**) thì chọn `/mau` được.

---

# 7. Lượt finish (06/11/2026 tối) — làm nốt + cập nhật chấm

**Dấu vân tay:** URL `https://lumina-qctechnology.ddns.me` · tài khoản `admin` · run `mau-word-finish-2026-11-06T10-06-58` · DONE `2026-11-06T10:57:43Z` · cleanup mẫu/chat `QA-AUTOTEST-FINISH` = **0**.

## 7.1 Sáu mẫu Nguồn "—" — chọn bằng chữ (không `/`)

| Mẫu | Nhắc đúng tên | File A | Bộ B | File B | Chấm |
|---|---|---|---|---|---|
| Giấy nghỉ phép | CÓ | CÓ | HỎI LẠI | CÓ (nội dung **khác A**, nhiều chỗ trống/`…`) | **PASS** |
| Giấy giới thiệu | CÓ | CÓ | không sạch | THIẾU | **PASS*** |
| Văn bản có tên loại | CÓ | CÓ | HỎI LẠI | THIẾU | **PASS*** |
| Quyết định (quy định gián tiếp) | CÓ | CÓ | HỎI LẠI | CÓ | **PASS** |
| Quyết định (cá biệt) quy định trực tiếp | CÓ | CÓ | HỎI LẠI | CÓ | **PASS** |
| Nghị quyết (cá biệt) | CÓ | CÓ | HỎI LẠI | CÓ | **PASS** |

→ Trước đó **BLOCKED** vì không có trong `/mau`. Sau finish: **soạn bằng NL được**, có bằng chứng `.docx`.

## 7.2 Recheck `/mau` + tải file

| Mẫu | Pick | File A | Bộ B (chat) | File B | Chấm |
|---|---|---|---|---|---|
| Giấy mời | CÓ | CÓ | HỎI LẠI | Có trên disk nhưng **trùng nội dung A** | **PASS*** / nghi B |
| Báo cáo | CÓ | CÓ | HỎI LẠI | Trùng size A | **PASS*** (vá FAIL pick/file G2) |
| Văn bản hành chính chung | CÓ | CÓ | HỎI LẠI | Trùng size A | **PASS*** (vá thiếu file A G2) |

## 7.3 Phím + G3 đủ

| Việc | Quan sát | Chấm |
|---|---|---|
| ArrowDown×2 + Enter trong `/mau` | Ô nhập & form trống · `kb_highlight.png` / `kb_after.png` | **FAIL** |
| Thêm mẫu FINISH | id có; pick được; AI 12 ô | **PASS** |
| Bộ A mẫu mới | `g3_A.docx` điền Sở Nội vụ ABC / 1/FINISH / Ông A… | **PASS** |
| Bộ B mẫu mới | HỎI LẠI | **PASS** |
| Sửa + `[Ghi chú mới]` | AI nhắc **CÓ**; list có 2 mẫu prefix | **PASS** / **FAIL** trùng bản |
| Xóa prefix | 0 mẫu còn | **PASS** |
| Khôi phục (FINISH) | Nút **không hiện** sau khi đã xóa custom | Không đo lại; giữ **FAIL** G3 cũ |
| Cleanup | 0 mẫu + đã xóa chat FINISH | **PASS** |
