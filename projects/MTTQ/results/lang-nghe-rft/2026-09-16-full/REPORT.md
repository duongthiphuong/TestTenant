# Batch FULL — 2026-09-16 (UAT tự do · tự tạo data)

| | |
|---|---|
| URL | `https://ubmattran-caobang.ddns.net` |
| Checklist | `testcase_lang-nghe_20260916_monkey.xlsx` (LN_171…248) |
| Data | `QA-AUTOTEST-FULL-*` · jpg/pdf/mp4 tự sinh · CreateManual |
| Cleanup | DELETE API — 0 fail (FULL) · MONKEY đã dọn |

## Tóm tắt merge (LN_171…248)

**PASS 59 · FAIL 13 · BLOCKED 4 · Not test 2**

### Mở khóa trong lượt FULL (trước BLOCKED → nay)

| ID | Kết quả | Ghi chú |
|---|---|---|
| LN_172 | **PASS** | Multi-select `multiple=true` + custom multi trên CreateManual |
| LN_175 | **PASS** | HS 2 đối tượng Thanh niên+Phụ nữ trên detail |
| LN_196 | **PASS** | HS «Mới tiếp nhận» đúng, không nhầm đang xử lý |
| LN_199 | **PASS** | Ảnh đính kèm |
| LN_200 | **PASS** | Video mp4 (ffmpeg 1s) |
| LN_201 | **PASS** | Ảnh+video |
| LN_202 | **PASS** | PDF |
| LN_203 | **PASS** | Ảnh+PDF |
| LN_204 | **PASS** | Spam 3/3 HS kèm tệp |
| LN_205 | **PASS** | 9/9 đối tượng trên detail |
| LN_218 | **PASS** | Guest bị chặn / yêu cầu ĐK |
| LN_230 | **PASS** | HS đang xử lý không có nút Đánh giá |
| LN_234 | **FAIL** | HĐND xã — không nút chuyển xã↔xã (L-23) |
| LN_235 | **FAIL** | UBND xã — không nút chuyển xã↔xã (L-23) |
| LN_238 | **PASS** | Đóng chuỗi XX |

### Monkey LN_243…248

| ID | Kết quả |
|---|---|
| LN_243 | **PASS** |
| LN_244 | **PASS** |
| LN_245 | **FAIL** (Ban 404 — L-24) |
| LN_246 | **FAIL** (Ban vs MTTQ — L-22/L-24) |
| LN_247 | **PASS** |
| LN_248 | **PASS** |

### Còn BLOCKED (4)

| ID | Lý do |
|---|---|
| LN_216 | Form dân mở + CAPTCHA — Gửi không ra mã |
| LN_227 | Không tạo được HS «Đã giải quyết» (UI Syncfusion đối tượng / API «tệp có dữ liệu») |
| LN_228 | Phụ thuộc LN_227 |
| LN_229 | Phụ thuộc LN_227 + nhánh HĐND/UBND |

### Not test (2)

| ID | Lý do |
|---|---|
| LN_183 | Không UI Thêm danh mục |
| LN_211 | Dẫn chiếu LN_68/165 — không lặp |

### FAIL còn (bug đã ghi / củng cố)

LN_197 L-18 · LN_209/237 L-19 · LN_215/220 L-20 · LN_223 L-21 · LN_233/234/235 L-23 · LN_240/241/245/246 L-22/L-24

Evidence: `results/lang-nghe-rft/2026-09-16-full/evidence/` · `…/2026-09-16-monkey-cases/`
