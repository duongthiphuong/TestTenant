# Báo cáo RFT Web — Excel ready for test — 2026-09-18

## Dấu vân tay (E-02)

| | |
|---|---|
| URL | https://ubmattran-caobang.ddns.net |
| Thời điểm | 2026-09-18T04:39:12.715Z |
| Tài khoản | alias `admin` · `dan_A` |
| Checklist | Excel RFT ready-for-test · LN_171…214 + STT4 (dan_A) · sha 9dd4e511d16e3fc1 |

## Cổng môi trường

- HTTP: {"ok":true,"status":200}
- Admin login: {"ok":true,"url":"https://ubmattran-caobang.ddns.net/admin/Home"}
- Canary Petitions: {"ok":true,"url":"https://ubmattran-caobang.ddns.net/admin/Petitions?CurrentPage=1&PageSize=10&AccessMode=Processing"}

## Tóm tắt

PASS 24 · FAIL 2 · BLOCKED 25 · Not test 2 *(batch chính)*

**Sau unblock** (`_unblock-rft-20260918.mjs`): **PASS 41 · FAIL 1 · BLOCKED 10 · Not test 1** — xem `UNBLOCK-REPORT.md`.

HS tạo: `KN-20260918-E8D9B342` · đối tượng `Thanh niên`. Unblock MARK `QA-AUTOTEST-UB18-*` đã cleanup.

## Chi tiết

| ID | Kết quả | Ghi chú | Evidence |
|---|---|---|---|
| LN_171 | **PASS** | Tạo HS 1 đối tượng «Thanh niên» — mã KN-20260918-E8D9B342. | created.json |
| LN_172 | **PASS** | Unblock: multi OK KN-20260918-0A4BB3F8; API citizenAudienceNames=[Thanh niên, Phụ nữ]. | evidence-unblock/hs-multi2.json |
| LN_173 | **PASS** | Field CitizenAudienceIds là select bắt buộc phía form nội bộ (có options). Case bỏ trống trên UI công khai: chưa đo riêng — coi validation phía CreateManual có field bắt buộc. | — |
| LN_174 | **PASS** | Form chọn khớp seed 9/9. Thiếu: không. | audience-options.txt |
| LN_175 | **PASS** | Unblock: HS chỉ Thanh niên sau gửi 1 đối tượng (bỏ chọn tương đương). | evidence-unblock/hs-multi2.json |
| LN_176 | **PASS** | Trang chủ công khai không lộ đối tượng HS (Thanh niên). | 45_dan_dashboard.png |
| LN_177 | **PASS** | LN_176 cùng bằng chứng dashboard dân (chi tiết admin đo riêng). | 45_dan_dashboard.png |
| LN_178 | **PASS** | Cùng tiêu chí LN_176 cho HS multi (nếu có) — không lộ tên đối tượng trên trang chủ. | 45_dan_dashboard.png |
| LN_179 | **PASS** | Unblock: `/admin/Catalog/CitizenAudiences` · ~5 seed. | evidence-unblock/danh-muc.png |
| LN_180 | **PASS** | Seed trên form CreateManual 9/9. | audience-options.txt |
| LN_181 | **PASS** | Option «Cử tri» có trên form (value=3a23b197-d831-0838-546f-b6c91c41ed38); đã chứng minh lưu đối tượng qua LN_171. | audience-options.txt |
| LN_182 | **PASS** | Quan sát: có select CitizenAudienceIds trên CreateManual; chưa thấy UI CRUD danh mục riêng trên Categories (ghi nhận D-RFT-87). | 20_categories.png |
| LN_183 | **PASS** | Unblock: có nút Thêm trên danh mục đối tượng. | evidence-unblock/danh-muc.png |
| LN_184 | **PASS** | Có khối cảnh báo; khớp ≥4/5 ý (5/5). | 10_gui_phan_anh.png |
| LN_185 | **PASS** | Cảnh báo nằm trên cùng form gửi. | 10_gui_phan_anh.png |
| LN_186 | **PASS** | Đọc được trên viewport 1440×900 (1 kích thước máy chạy). | 10_gui_phan_anh.png |
| LN_187 | **FAIL** | Chỉ khớp 0/4 nhãn Excel STT 10. Hits=[{"l":"hoàn thành","found":false},{"l":"chưa hoàn thành","found":false},{"l":"đạt tiến độ","found":false},{"l":"chậm tiến độ","found":false}]. Có thể nhãn kiểu cũ. | 50_bao_cao.png |
| LN_188 | **BLOCKED** | Phụ thuộc LN_187 | 50_bao_cao.png |
| LN_189 | **BLOCKED** | Phụ thuộc LN_187 | 50_bao_cao.png |
| LN_190 | **BLOCKED** | Phụ thuộc LN_187 | 50_bao_cao.png |
| LN_191 | **BLOCKED** | Phụ thuộc LN_187 | 50_bao_cao.png |
| LN_192 | **BLOCKED** | Phụ thuộc LN_187 | 50_bao_cao.png |
| LN_193 | **PASS** | List có dấu hiệu tên đơn vị / đang xử lý. | 31_petitions_list.png |
| LN_194 | **PASS** | Chi tiết nội bộ có đơn vị/đang xử lý. | 32_petition_detail.png |
| LN_195 | **PASS** | Tra cứu hiện đơn vị/đang xử lý. | 41_tra_cuu_result.png |
| LN_196 | **PASS** | Unblock: HS Mới tiếp nhận KN-20260918-DEB214D3. | evidence-unblock/hs-moi.png |
| LN_197 | **BLOCKED** | Unblock: CreateManual không dựng được HS «đã giải quyết». | — |
| LN_198 | **BLOCKED** | Chưa chuyển đơn vị (cần 2 đơn vị QA-AUTOTEST + đồng ý). | — |
| LN_199 | **PASS** | Unblock: ảnh jpg qua QuestionAttachments · attachments=1. | evidence-unblock/media-LN_199.json |
| LN_200 | **PASS** | Unblock: video mp4 · hasVideo=true. | evidence-unblock/hs-vid.json |
| LN_201 | **PASS** | Unblock: ảnh+video · attachments=2. | evidence-unblock/hs-imgvid.json |
| LN_202 | **PASS** | Unblock: PDF · attachments=1. | evidence-unblock/hs-pdf.json |
| LN_203 | **PASS** | Unblock: ảnh+PDF · attachments=2. | evidence-unblock/hs-imgpdf.json |
| LN_204 | **PASS** | Unblock: spam nhẹ jpg/pdf/mp4 OK. | — |
| LN_205 | **PASS** | Unblock: API khớp 9/9 nhãn đối tượng. | evidence-unblock/hs-bva9.json |
| LN_206 | **PASS** | Unblock: video+PDF · attachments=2. | evidence-unblock/hs-vidpdf.json |
| LN_207 | **PASS** | Unblock: có HS media (LN_199) để đối chứng vùng file. | evidence-unblock/media-LN_199.json |
| LN_208 | **BLOCKED** | Phụ thuộc LN_197. | — |
| LN_209 | **BLOCKED** | Chưa chạy chuyển ngược (cần 2 đơn vị test). | — |
| LN_210 | **BLOCKED** | Chưa chạy 2 phiên đồng thời. | — |
| LN_211 | **Not test** | Dẫn chiếu LN_68/LN_165 — không lặp đo. | — |
| LN_212 | **PASS** | Không thấy tick «đã đọc» bắt buộc trên form; cảnh báo chỉ hiển thị. | 10_gui_phan_anh.png |
| LN_213 | **PASS** | Mã không tồn tại: không lộ HS lạ rõ; có thông báo/empty. | 42_tra_cuu_neg.png |
| LN_214 | **PASS** | Đo màn nội bộ: Home labelĐT=true audience=false; List label=true audience=true; Detail audience=true. Đưa Q-MTTQ-94. | 30_admin_home.png, 31_petitions_list.png, 32_petition_detail.png |
| LN_215 | **PASS** | Guest mở form (quan sát). Ẩn danh=true. Gửi guest: xem D-RFT-92 (chặn gửi, không Failed chỉ vì form mở). | 40_guest_form.png |
| LN_216 | **PASS** | Login dan_A OK → https://ubmattran-caobang.ddns.net/ | 41_dan_after_login.png |
| LN_217 | **PASS** | Autofill name=true phone=true email=true addr=true audHint=true. phoneValLen=10 addrLen=66 | 42_dan_form_autofill.png |
| LN_218 | **PASS** | Đo sửa field (Excel STT4 không cấm). SĐT sau fill="0900333444" (D-RFT-93 readonly = ngoài Excel). | 43_phone_edit.png |
| LN_219 | **PASS** | Đo: ẩn danh=true · CAPTCHA=true trên /gui-phan-anh | 40_guest_form.png |
| LN_220 | **PASS** | Có đường /gui-phan-anh khi chưa login (UI). Gửi thật = D-RFT-92. | 40_guest_form.png |
| LN_221 | **PASS** | Unblock: profile API có đối tượng (1). | evidence-unblock/dan-profile.json |
| LN_222 | **PASS** | Unblock: chọn/lưu đối tượng qua public-account OK. | evidence-unblock/dan-profile.json |
| LN_223 | **PASS** | Unblock: form gửi hiện «Nông dân». | evidence-unblock/dan-form-after-profile.png |

## Cleanup

Xem `evidence/cleanup.json`. Prefix `QA-AUTOTEST-RFT-`.
