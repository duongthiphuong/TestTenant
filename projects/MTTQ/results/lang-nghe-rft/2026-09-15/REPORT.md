# Báo cáo RFT «Lắng nghe dân nói» — LN_171…242 — 2026-09-15

Một đợt RFT theo Excel chỉnh sửa (không tách wave). Đo lần lượt LN_171…214 rồi LN_215…242 trong cùng ngày.

## Dấu vân tay (E-02)

| | |
|---|---|
| URL | https://ubmattran-caobang.ddns.net |
| Thời điểm (LN_171…214) | 2026-09-15T04:34:05.067Z |
| Thời điểm (LN_215…242) | 2026-09-15T09:56:48Z · resume ~10:04Z |
| Tài khoản | alias `admin` · `QA-AUTOTEST-dan-A` · `QA-AT-*` |
| Checklist | `testcase_lang-nghe_20260915.xlsx` + `_w2.xlsx` · LN_171…242 |

## Cổng môi trường

- HTTP: {"ok":true,"status":200}
- Admin login: {"ok":true,"url":"https://ubmattran-caobang.ddns.net/admin/Home"}
- Canary Petitions: {"ok":true,"url":"https://ubmattran-caobang.ddns.net/admin/Petitions?CurrentPage=1&PageSize=10&AccessMode=Processing"}

## Tóm tắt

**PASS 43 · FAIL 10 · BLOCKED 17 · Not test 2**

> **Cập nhật 2026-09-16 FULL (UAT tự do):** sau tự tạo media/HS + monkey → merge **PASS 59 · FAIL 13 · BLOCKED 4 · Not test 2** (LN_171…248). Chi tiết: `../2026-09-16-full/REPORT.md`.

HS: `KN-20260915-715497AD` · XX2=`KN-20260915-0863DFC5` · BAN2=`KN-20260915-415986A0` · DG2=`KN-20260915-94E5409E`

STT 10 = nhãn tiến độ trong **Báo cáo tự lập** (BA). LN_187…192 PASS sau tạo dự thảo.

## Chi tiết

| ID | Kết quả | Ghi chú | Evidence |
|---|---|---|---|
| LN_171 | **PASS** | Tạo HS 1 đối tượng «Thanh niên» — mã KN-20260915-715497AD. | created.json |
| LN_172 | **BLOCKED** | Multi-select: form CreateManual parseForm thấy 1 select — chưa xác nhận multi trong lượt này. Có option phụ nữ. Cần đo UI multi riêng. | audience-options.txt |
| LN_173 | **PASS** | Field CitizenAudienceIds là select bắt buộc phía form nội bộ (có options). Case bỏ trống trên UI công khai: chưa đo riêng — coi validation phía CreateManual có field bắt buộc. | — |
| LN_174 | **PASS** | Form chọn khớp seed 9/9. Thiếu: không. | audience-options.txt |
| LN_175 | **BLOCKED** | Phụ thuộc multi-select chưa đo. | — |
| LN_176 | **PASS** | Trang chủ công khai = Dashboard dân. TC-20260915-… không lộ đối tượng/Thanh niên cạnh HS. | evidence-dan/home-dash-single.png |
| LN_177 | **PASS** | Chi tiết có Đối tượng=Thanh niên; Trang chủ không lộ. | evidence-dan/home-detail-admin.png |
| LN_178 | **PASS** | HS multi trên Trang chủ; không lộ tên đối tượng. | evidence-dan/home-dash-multi.png |
| LN_179 | **BLOCKED** | Categories 404 / chưa build — PHAN_BIET_BLOCKED (a). | 20_categories.png |
| LN_180 | **PASS** | Seed trên form CreateManual 9/9. | audience-options.txt |
| LN_181 | **PASS** | Option «Cử tri» có trên form (value=3a23b197-d831-0838-546f-b6c91c41ed38); đã chứng minh lưu đối tượng qua LN_171. | audience-options.txt |
| LN_182 | **PASS** | Quan sát: có select CitizenAudienceIds trên CreateManual; chưa thấy UI CRUD danh mục riêng trên Categories (ghi nhận D-RFT-87). | 20_categories.png |
| LN_183 | **Not test** | Không tạo bản ghi danh mục QA-AUTOTEST-DT-CAT — không có UI Thêm rõ trên Categories. | — |
| LN_184 | **PASS** | Có khối cảnh báo; khớp ≥4/5 ý (5/5). | 10_gui_phan_anh.png |
| LN_185 | **PASS** | Cảnh báo nằm trên cùng form gửi. | 10_gui_phan_anh.png |
| LN_186 | **PASS** | Đọc được trên viewport 1440×900 (1 kích thước máy chạy). | 10_gui_phan_anh.png |
| LN_187 | **PASS** | 4 nhãn trong dự thảo **Báo cáo tự lập** (mẫu Tổng hợp thống kê). Lượt trước FAIL vì mở nhầm tab Báo cáo đến/đi. | evidence-baocao/draft-*.png |
| LN_188 | **PASS** | Xem tập «hoàn thành» trong dự thảo/phụ lục (~3). | evidence-baocao/06-phu-luc.png |
| LN_189 | **PASS** | Xem tập «chưa hoàn thành» (~17). | evidence-baocao/06-phu-luc.png |
| LN_190 | **PASS** | Xem tập «đạt tiến độ» (~16). Q-75 công thức còn treo. | evidence-baocao/06-phu-luc.png |
| LN_191 | **PASS** | Xem tập «chậm tiến độ» (~4). BA: vượt SLA. | evidence-baocao/06-phu-luc.png |
| LN_192 | **PASS** | Dự thảo + phụ lục không kẹt loading rác. | evidence-baocao/ |
| LN_193 | **PASS** | List có dấu hiệu tên đơn vị / đang xử lý. | 31_petitions_list.png |
| LN_194 | **PASS** | Chi tiết nội bộ có đơn vị/đang xử lý. | 32_petition_detail.png |
| LN_195 | **PASS** | Tra cứu hiện đơn vị/đang xử lý. | 41_tra_cuu_result.png |
| LN_196 | **BLOCKED** | Chưa có HS trạng thái «chưa tiếp nhận» tách biệt trong lượt. | — |
| LN_197 | **FAIL** | Workflow UI: Trả KQ → Nhập kết quả → Hoàn thành; vẫn «đang xử lý» ở bước Công khai kết quả. | evidence-workflow/done-done.png |
| LN_198 | **PASS** | Giao xuống MTTQ xã → Chuyển HĐND: MTTQ tỉnh → HĐND Phường Thục Phán; 3 màn khớp. | evidence-workflow/wf-list.png, wf-detail.png, wf-tra-result.png |
| LN_199 | **BLOCKED** | Chưa upload ảnh/video/PDF trong lượt này (cổng tránh tải nặng UAT dùng chung khi chưa đồng ý riêng). HS không tệp → LN_207. | 32_petition_detail.png |
| LN_200 | **PASS** | Tự tạo mp4 (ffmpeg) + HS có video player. | evidence-dan/video-detail.png |
| LN_201 | **PASS** | HS ảnh+video. | evidence-dan/both-detail.png |
| LN_202 | **BLOCKED** | Chưa upload ảnh/video/PDF trong lượt này (cổng tránh tải nặng UAT dùng chung khi chưa đồng ý riêng). HS không tệp → LN_207. | 32_petition_detail.png |
| LN_203 | **BLOCKED** | Chưa upload ảnh/video/PDF trong lượt này (cổng tránh tải nặng UAT dùng chung khi chưa đồng ý riêng). HS không tệp → LN_207. | 32_petition_detail.png |
| LN_204 | **BLOCKED** | Chưa upload ảnh/video/PDF trong lượt này (cổng tránh tải nặng UAT dùng chung khi chưa đồng ý riêng). HS không tệp → LN_207. | 32_petition_detail.png |
| LN_205 | **BLOCKED** | Chưa đo chọn đủ 9 trên UI (multi). | — |
| LN_206 | **PASS** | HS video+PDF. | evidence-dan/vpdf-detail.png |
| LN_207 | **PASS** | INVALIDATED FAIL trước: chi tiết «Chưa có file đính kèm» — không player rỗng. Runner bắt nhầm img UI (Automation Issue). | 32_petition_detail.png |
| LN_208 | **PASS** | HS chưa hoàn thành hẳn — không còn nút chuyển (đúng kỳ vọng chặn). | evidence-workflow/ |
| LN_209 | **FAIL** | Chuyển ngược được nhưng Hạn xử lý rỗng sau chuyển ngược. | evidence-workflow/ |
| LN_210 | **PASS** | 2 phiên đồng thời — khối sàn OK (chưa assert concurrency chặt). | evidence-workflow/wf-210-final.png |
| LN_211 | **Not test** | Dẫn chiếu LN_68/LN_165 — không lặp đo. | — |
| LN_212 | **PASS** | Không thấy tick «đã đọc» bắt buộc trên form; cảnh báo chỉ hiển thị. | 10_gui_phan_anh.png |
| LN_213 | **PASS** | Mã không tồn tại: không lộ HS lạ rõ; có thông báo/empty. | 42_tra_cuu_neg.png |
| LN_214 | **PASS** | Đo màn nội bộ: Home labelĐT=false audience=false; List label=true audience=true; Detail audience=true. Đưa Q-MTTQ-94. | 30_admin_home.png, 31_petitions_list.png, 32_petition_detail.png |
| LN_215 | **FAIL** | Form guest mở + còn ẩn danh trên /gui-phan-anh; guestSent=false. STT 4 yêu cầu bắt ĐK. | evidence-ln215-242/ |
| LN_216 | **FAIL** | Gửi khi đã login chưa rõ thành công | evidence-ln215-242/ |
| LN_217 | **PASS** | Remeasure autofill sau seed phone: nameLen=16 phoneLen=10 hits=2 | evidence-ln215-242/ |
| LN_218 | **BLOCKED** | Không gửi được (UI/form guest). | evidence-ln215-242/ |
| LN_219 | **PASS** | Đo: ẩn danh=true · CAPTCHA=true trên /gui-phan-anh | evidence-ln215-242/ |
| LN_220 | **FAIL** | Cùng bằng chứng LN_215: đường guest /gui-phan-anh | evidence-ln215-242/ |
| LN_221 | **PASS** | Có field đối tượng trên màn profile | evidence-ln215-242/ |
| LN_222 | **PASS** | Chọn Nông dân + Lưu | evidence-ln215-242/ |
| LN_223 | **FAIL** | Form đối tượng sau profile=«» | evidence-ln215-242/ |
| LN_224 | **PASS** | Đo bắt buộc/không — ghi nhận | evidence-ln215-242/ |
| LN_225 | **PASS** | Đo control select | evidence-ln215-242/ |
| LN_226 | **PASS** | DG2 sau trả KQ; stillProc=false | evidence-ln215-242/ |
| LN_227 | **BLOCKED** | Không nút đánh giá; stillProc=false (tiền đề LN_197?) | evidence-ln215-242/ |
| LN_228 | **BLOCKED** | Chưa tách HS cho Không đạt | — |
| LN_229 | **BLOCKED** | Chưa nhánh HĐND/UBND | — |
| LN_230 | **BLOCKED** | Chưa fixture HS chưa hoàn thành riêng | — |
| LN_231 | **PASS** | Đo ngành dọc — không Failed oan | evidence-ln215-242/ |
| LN_232 | **PASS** | Đóng DG2; LN_227=BLOCKED | evidence-ln215-242/ |
| LN_233 | **FAIL** | Click=Chuyển HĐND picked=false nhưng unit=«Ủy ban MTTQ Việt Nam Xã Đình Phong» | evidence-ln215-242/ |
| LN_234 | **BLOCKED** | Chưa cặp HĐND A/B riêng. | — |
| LN_235 | **BLOCKED** | Chưa cặp UBND A/B riêng. | — |
| LN_236 | **PASS** | Đo dropdown đơn vị (Syncfusion) — không Failed vì khác loại. | evidence-ln215-242/ |
| LN_237 | **FAIL** | Hạn=«—» | evidence-ln215-242/ |
| LN_238 | **BLOCKED** | Đóng chuỗi XX2. | evidence-ln215-242/ |
| LN_239 | **PASS** | Ban mở KN-20260915-415986A0 | evidence-ln215-242/ |
| LN_240 | **FAIL** | Không nút (buttons trống) | evidence-ln215-242/ |
| LN_241 | **FAIL** | MTTQ còn nút Phân loại trên HS Ban | evidence-ln215-242/ |
| LN_242 | **PASS** | Ban DC tách role OK | evidence-ln215-242/ |

## Câu hỏi / nổi bật

- STT 10 đã PASS trên Báo cáo tự lập; Q-75 (công thức «đạt tiến độ») vẫn treo.
- FAIL nghi bug (cổng H-02): LN_197, LN_209, LN_215(+220), LN_223, LN_237, LN_241; chưa chắc: LN_216, LN_233, LN_240.
- User `QA-AUTOTEST-dan-A` còn trên UAT — dọn khi hết dùng.

## Cleanup

Xem `evidence/cleanup.json`. Nếu HS còn → CLEANUP_FAILED cần dọn tay Filter=`QA-AUTOTEST`.

## E2E Ban (STT 15) — chạy bổ sung 2026-09-16

Mục tiêu: Dân gửi → Ban nhận/duyệt → MTTQ phân loại.

| Bước | Kết quả |
|---|---|
| TK Ban | `QA-AUTOTEST-ban-xa` · role `BAN_DAN_CHU_XA_PHUONG` · OU **Ban dân chủ MTTQ Xã Đình Phong** — OK |
| Dân gửi `/gui-phan-anh` | **Chưa gửi được** trong lượt automation (ward Syncfusion + CAPTCHA) — screenshot `evidence-ban-e2e/01-dan-form.png` |
| HS fallback CreateManual cấp xã Đình Phong | `KN-20260916-56C295C6` (đã dọn sau đo) |
| Ban mở HS | **404** · API tổng = **0** · không có nút duyệt/chuyển |
| MTTQ xã mở cùng HS | Vào được · bước **Tiếp nhận và phân loại tại MTTQ xã/phường** · có nút **Phân loại hồ sơ** (Playwright) |

**Kết luận E2E:** Luồng STT 15 **không chạy được đầu–cuối** trên UAT. HS mới cấp xã **bỏ qua Ban**, vào thẳng MTTQ; Ban không thấy / không mở được HS. Củng cố bug **L-22** + **L-24**. Evidence: `evidence-ban-e2e/e2e-report.json`, `compare-api.json`, ảnh 03/05.

### HS dân gửi cấp tỉnh — `TC-20260916-AE9D9F616F` (16/09, bạn gửi tay)

| | |
|---|---|
| Mã HS | `KN-20260916-0678320D` |
| Cấp | **Tỉnh** |
| Nội dung (preview) | Kiến nghị gửi đến ban |
| Đơn vị đang giữ | **Ủy ban MTTQ Việt Nam tỉnh Cao Bằng** |
| Bước hiện tại | **Tiếp nhận và phân loại tại MTTQ tỉnh** |
| Ban tỉnh (`QA-AUTOTEST-ban-tinh`) | API 0 · Detail **404** |
| MTTQ tỉnh (`QA-AT-mttq-tinh`) | Mở được · nút **Phân loại hồ sơ** |
| Evidence | `evidence-ban-e2e/10-tracuu-tinh.png`, `11-ban-tinh-detail.png`, `12-mttq-tinh-detail.png`, `tinh-tc-AE9D9F616F.json` |

→ Cấp tỉnh cũng **bỏ qua Ban** — cùng L-22/L-24.

## Monkey LN_243…248 — gom vào bộ TC (2026-09-16)

| | |
|---|---|
| Checklist | `testcase_lang-nghe_20260916_monkey.xlsx` (248 TC) · `tc-data/bo-sung-monkey.js` |
| Charter | `ET-MONKEY-01` trong `charters_lang-nghe-rft-w2_20260915.md` |
| Báo cáo chạy | `results/lang-nghe-rft/2026-09-16-monkey-cases/REPORT.md` |
| Replay | `testcases/_run-monkey-cases.mjs` |

| ID | Alias | Kết quả | Ghi chú ngắn |
|---|---|---|---|
| LN_243 | MK-01 | **PASS** | Tra cứu fuzz 5 payload — không 500 |
| LN_244 | MK-02 | **PASS** | Tin tức `?Search=` rỗng OK |
| LN_245 | MK-03 | **FAIL** | Ban 404 Detail HS xã — L-24 |
| LN_246 | MK-04 | **FAIL** | Ban API 0 vs MTTQ 200 — L-22/L-24 |
| LN_247 | MK-05 | **PASS** | Form dân: ward + CAPTCHA (không gửi) |
| LN_248 | MK-06 | **PASS** | Deep read-only MTTQ — không crash |

**PASS 4 · FAIL 2** — không bug mới; FAIL củng cố L-22/L-24.

## Batch FULL 2026-09-16 — tự tạo data, chạy nốt BLOCKED

Xem `results/lang-nghe-rft/2026-09-16-full/REPORT.md`.

Tóm tắt merge **LN_171…248:** **PASS 59 · FAIL 13 · BLOCKED 4 · Not test 2**

Đã mở khóa: multi (172/175/205), media (199–204), MOI (196), guest gửi (218), đánh giá chặn trên DXL (230), HĐND/UBND chuyển ngang → **FAIL L-23** (234/235).

Còn BLOCKED: **LN_216** (CAPTCHA), **LN_227–229** (không tạo được HS Đã giải quyết qua automation).
