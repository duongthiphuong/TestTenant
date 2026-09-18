# Tổng hợp chạy Web RFT — 2026-09-18

Chỉ mục Excel **ready for test**. Runner: `_run-rft-web-20260918.mjs` + `_run-regression-stt14-15.mjs` + `_unblock-rft-20260918.mjs`.

| | |
|---|---|
| URL | https://ubmattran-caobang.ddns.net |
| Batch chính (trước unblock) | PASS 24 · FAIL 2 · BLOCKED 25 · Not test 2 |
| **Sau unblock (tự tạo data)** | **PASS 41 · FAIL 1 · BLOCKED 10 · Not test 1** |
| Regression 14/15 | `2026-09-18-regression-stt14-15/` · PASS 11 · FAIL 2 |
| Cleanup | HS `QA-AUTOTEST-UB18-*` đã DELETE (10 HS) |

Chi tiết unblock: `UNBLOCK-REPORT.md` · bằng chứng `evidence-unblock/`.

## Theo STT Excel (sau unblock)

| STT | Kết quả | Ghi chú ngắn |
|---|---|---|
| **4** | **ĐẠT phần lớn** | Autofill PASS. SĐT vẫn sửa được (D-RFT-93 ngoài Excel). |
| **5** | **ĐẠT** | LN_172·175·205 **PASS** (multi 2 / bỏ chọn / BVA 9 — API `citizenAudienceNames`). |
| **6** | **ĐẠT** | Không lộ đối tượng trên trang chủ. |
| **7** | **ĐẠT** | Seed 9/9 + LN_179·183 PASS (`/admin/Catalog/CitizenAudiences`). |
| **8** | **ĐẠT** | LN_221·222·223 PASS (profile API + form có «Nông dân»). |
| **9** | **ĐẠT** | Cảnh báo form gửi. |
| **10** | **FAIL đo** | LN_187 FAIL 0/4 nhãn — nghi sai màn Báo cáo (Automation Issue). LN_188…192 còn BLOCKED. |
| **11** | **MỘT PHẦN** | LN_196 PASS (Mới tiếp nhận). LN_197·198·208·209·210 còn BLOCKED (fixture hoàn thành / chuyển đơn vị). |
| **14** | **MỘT PHẦN** | Regression: LN_235 UBND FAIL (L-23); LN_209 mất Hạn (L-19). |
| **15** | **ĐẠT** | Ban xã / Ban tỉnh. |
| **16** | **ĐẠT** | LN_199…207 **PASS** (jpg/mp4/pdf qua `QuestionAttachments`). |

## FAIL còn lại (cần QA)

| Case | Liên quan | Ghi chú |
|---|---|---|
| LN_187 | STT 10 | 0/4 nhãn — nghi Automation (sai màn) hơn bug mới |
| LN_235 | STT 14 / L-23 | UBND không picker xã cùng loại (regression) |
| LN_209 | STT 11/14 / L-19 | Hạn xử lý rỗng sau chuyển (regression) |

## BLOCKED còn (thiếu fixture workflow)

LN_188…192 (phụ thuộc báo cáo) · LN_197·208 (HS hoàn thành) · LN_198·209·210 (chuyển đơn vị / 2 phiên).

## Ngoài Excel

**D-RFT-93** SĐT chỉ đọc: vẫn sửa được trên Web.
