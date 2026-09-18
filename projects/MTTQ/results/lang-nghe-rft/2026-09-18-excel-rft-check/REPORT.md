# Đối chiếu Excel RFT — chỉ mục **ready for test**

- **Nguồn:** `docs/Yêu cầu chỉnh sửa Lắng nghe dân nói.xlsx` (mtime **2026-09-16** 10:07)
- **Sheet1 · ready for test:** STT **4 · 5 · 6 · 7 · 8 · 9 · 10 · 11 · 12 · 14 · 15 · 16** (12 mục)
- **Không đo trong bảng này:** STT 1 doing · 2–3 new · 13 doing · 17 done
- **Hệ:** `https://ubmattran-caobang.ddns.net` (+ MuMu app khi ghi rõ)
- **Ngày tổng hợp:** 2026-09-18

> Chấm theo **đúng chữ Excel**. Rule thêm D-RFT-93 (SĐT chỉ đọc) **không** nằm trong Excel STT 4 — ghi riêng cuối bảng.

---

## Tóm tắt nhanh

| | STT |
|---|---|
| **ĐẠT** (đủ theo Excel) | **5** · **6** · **9** · **15** · **16** |
| **MỘT PHẦN** | **4** · **7** · **8** · **10** · **11** · **12** · **14** |
| **CHƯA ĐẠT** | *(không có mục RFT nào fail toàn phần)* |

**Kết luận:** Chưa đạt hết 12/12 RFT. Phần dân/form (5·6·9·16) và Ban đầu (15) ổn hơn; còn lệch ở autofill đối tượng profile→form (8), báo cáo nhãn tiến độ (10), đơn vị đang xử lý sau hoàn thành (11), đánh giá ngành dọc (12), chuyển xã↔xã HĐND/UBND (14).

---

## Chi tiết từng STT ready for test

| STT | Yêu cầu Excel (rút) | Kết quả | Căn cứ / còn lệch |
|---|---|---|---|
| **4** | Chỉ gửi khi đã ĐK; autofill họ tên · SĐT · **đối tượng** · địa chỉ | **MỘT PHẦN** | **Đạt:** autofill tên/SĐT/email/địa chỉ/đối tượng Web + **MuMu chiều 14:07** (`mumu-rft-v2`). Guest **không gửi được** (D-RFT-92). **Lệch Web:** form guest còn mở + CAPTCHA. App: login SĐT FAIL (username OK). |
| **5** | Field «Bạn thuộc đối tượng» bắt buộc, multi, form gửi + fill | **ĐẠT** | LN_171…175 · LN_205 PASS (full 16/09): multi + seed trên form; MuMu 18/09 có field + «Cử tri». |
| **6** | Không hiện đối tượng trên Dashboard dân | **ĐẠT** | LN_176…178 PASS — Trang chủ công khai không lộ tên đối tượng. |
| **7** | Danh mục đối tượng cấu hình + seed 9 giá trị | **MỘT PHẦN** | **Đạt:** seed 9/9 trên form (LN_174 · LN_180 · LN_181). **Chưa đủ:** UI CRUD danh mục riêng — LN_179 Categories 404 / LN_183 Not test (D-RFT-87). |
| **8** | Field đối tượng trên thông tin người dùng | **MỘT PHẦN** | **Đạt:** có field trên profile (LN_221·222 · MuMu `m18_06`). **Lệch:** đổi trên profile **không** lên form gửi — **L-21** / LN_223 FAIL. |
| **9** | Cảnh báo 5 ý phía trên form gửi | **ĐẠT** | LN_184…186 · LN_212 PASS; MuMu `m18_10` có khối Lưu ý. |
| **10** | Báo cáo: hoàn thành / chưa HT / đạt tiến độ / chậm tiến độ | **MỘT PHẦN** | Có 4 nhãn trên **Báo cáo tự lập** (LN_187…192). **Lệch:** công thức «đạt tiến độ» khi còn hạn — **L-25** (#8081). |
| **11** | Đang xử lý → thấy đơn vị đang xử lý | **MỘT PHẦN** | List/chi tiết/tra cứu thấy đơn vị (LN_193…195 · 198). **Lệch:** sau hoàn thành vẫn «đang xử lý» — **L-18** / LN_197; mất Hạn sau chuyển — **L-19**. |
| **12** | Sau trả lời → gửi cấp thẩm quyền đánh giá đạt/không đạt | **MỘT PHẦN** | Có dấu hiệu luồng đánh giá (LN_226 · 231…). Nhiều nhánh **BLOCKED** (LN_227…229) — chưa chứng minh đủ MTTQ/HĐND/UBND ngành dọc end-to-end. |
| **14** | Quy trình xã ↔ xã (cùng loại đơn vị) | **MỘT PHẦN** | **Đạt:** MTTQ↔MTTQ (LN_233 PASS). **Lệch:** HĐND/UBND picker sai loại — **L-23** / LN_234 · LN_235 (regression 16/09). |
| **15** | Bước đầu Ban DC GS&PBXH duyệt/biên soạn trước MTTQ | **ĐẠT** | L-22/L-24 **VERIFIED** 16/09 (LN_239…246 · Ban tỉnh E2E). HS vào Ban trước; MTTQ 404 khi còn Ban. |
| **16** | Video + ảnh hiển thị; định dạng khác → danh sách | **ĐẠT** | Web LN_199…206 PASS. **App MuMu chiều:** chọn thật jpg+mp4 → `(2/5)` (`mumu-rft-v2/UPLOAD-STT16.md`). |

---

## Bug Excel-RFT còn mở (đã trên sổ)

| Bug | STT Excel | Trạng thái sổ |
|---|---|---|
| **L-21** | 8 | Còn — profile đối tượng ≠ form gửi |
| **L-25** | 10 | Còn — #8081 nhãn «đạt tiến độ» |
| **L-18** | 11 | Còn — hoàn thành vẫn «đang xử lý» |
| **L-19** | 11/14 | Còn — mất Hạn sau chuyển |
| **L-23** | 14 | Còn — HĐND/UBND xã↔xã sai loại |
| L-22 · L-24 | 15 | **Đã fix** — gỡ sổ |

---

## Ngoài Excel (nhắc riêng — không chấm vào cột RFT)

**D-RFT-93** (chốt Phuong 18/09): SĐT trên form gửi **chỉ đọc**.  
- **Web** 18/09 → **FAIL** (vẫn sửa được).  
- **App MuMu chiều 14:07** (`mumu-rft-v2`) → **PASS** (SĐT hiện text, không EditText).  
Không ghi vào cột «ĐẠT theo Excel STT 4» vì Excel STT 4 **không** ghi rule này.

---

## Nguồn bằng chứng chính

| Đợt | Phạm vi |
|---|---|
| `results/lang-nghe-rft/2026-09-16-full/` | LN_171…248 merge |
| `results/lang-nghe-rft/2026-09-16-verify-l22-l24/` · `…/2026-09-16-regression-stt14-15/` | STT 14–15 |
| `results/lang-nghe-rft/2026-09-18-drft93/` | Autofill Web (STT 4) |
| `results/mobile/2026-09-18-mumu-rft/` | App MuMu sáng (STT app) |
| `results/mobile/2026-09-18-mumu-rft-v2/` | App MuMu chiều 14:07 — D-RFT-93 **PASS** trên app |
| `defects/BUG-LIST-lang-nghe.md` | Sổ lỗi còn mở |
