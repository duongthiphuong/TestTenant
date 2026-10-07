# Review Summary — Manual TC (Jordan) · wave 2 Phiên họp: Danh sách · Tạo sửa · Vòng đời

- Reviewer: Jordan (QA Lead) — gọi từ `gen-testcase` mode manual Phase 5 (H-01: chỉ tìm lỗi, không sửa). Agent chỉ có quyền đọc; Morgan ghi nguyên văn báo cáo ra file này.
- File reviewed: `projects/HKG/testcases/imeeting/.draft_wave2.json` (nguồn `tc-data/_w2.js`, `_chung.js`, `dsp.js`, `tsp.js`, `vdp.js`, `w2-plan.js`)
- Blueprint đối chiếu: `blueprint_wave2_PhienHop_20261006.md` (QA «ok» nguyên trạng)
- Spec: sheet «Cấu hình cuộc họp» CHNND_1…217 (bản trích `w2-cauhinh.txt`)
- Khảo sát: `survey-wave2-meetings-…T10-46-18`, `survey-wave2-probe-…T10-52-25`, `survey-wave2-roles-…T10-59-00`; `seed-fixtures-imeeting.js`
- Đã đọc trước: 2 file `learnings.md` (R-01…R-53), `agent-review.md`, AGENTS.md, decisions D-08/D-09/D-20/D-21/D-22, `pending/README.md`
- Total TCs: **328** (DSP 90 · TSP 160 · VDP 78) | Date: 2026-10-06

## Điểm: **6/10**

| Metric | Số lượng |
|--------|---------|
| Phát hiện | 39 (#1…#39) |
| Critical | **1** |
| Major | **20** (16 trong bộ + 4 phát sinh) |
| Minor | **18** (13 trong bộ + 5 phát sinh) |
| TC chịu lỗi dùng chung #1 (tìm/dọn lệch tiêu đề) | ~45 |
| TC chịu #2 (tìm thiếu RUN_ID) | ~40 |
| TC phụ thuộc dựng Công bố (#3) | 50 |
| Missing so với blueprint | 0 ID thiếu; 4 nhánh sinh lệch nội dung (#9, #14, #15, #6) |
| Duplicated TC | 0 |

### Kiểm số lượng
- Đủ ID liên tục DSP_01…90, TSP_01…160, VDP_01…78 = 328, khớp blueprint §4b.
- Lane security 10 case (DSP_85, 86 · TSP_150–154 · VDP_76–78) đều có tiên quyết `LANE_SEC` (R-43).
- Nhóm/tag sinh từ `w2-plan.js` nên khớp cột Kỹ thuật. Tiếng Việt có dấu đầy đủ.
- Bảng happy path §2.3, §3.3, §4.3: mọi ID đều có case — không có Critical về happy path.

## Scorecard

| Dimension | Score | Nhận xét |
|-----------|-------|----------|
| Technique Correctness | 7/10 | Biên TSP_71–73 đúng; ST có đủ chuyển ✗. Tag BVA phủ cả nhánh UC-07 (#24); TSP_149 khẳng định thứ không có dữ liệu (#14) |
| Coverage | 7/10 | Đủ nhánh blueprint và ô ma trận control. DSP_60 «đạt» với 0 dòng (#15). CHNND_146/147/185/186/197/199 chưa có nhánh (phát sinh) |
| Clarity | 6/10 | Nội dung thiếu ngày (#8), VDP_52/53 xóa nội dung chưa tạo (#9), câu PENDING mâu thuẫn vế chấm cứng (#17) |
| Completeness | 6/10 | Câu dọn không bắt được ~45 case (#1); chưa có đường dọn Đang diễn ra/Hoàn thành (#5) |
| Effectiveness | 6/10 | TSP_77 bắt đúng lỗi múi giờ, VDP_47 bắt đúng lệch D-09; nhiều case có thể Failed oan do tiên quyết (#3, #4, #6, #7, #10, #11) |
| Independence | 5/10 | 50 case phụ thuộc quan_ly Công bố chưa khai Blocked; mọi phiên cùng phòng 202, cùng khung giờ; VDP_76 phụ thuộc evidence VDP_77 |
| **Overall Quality** | **6/10** | Khung tốt, bám blueprint sát. Phải sửa #1 và nhóm tiên quyết vòng đời (#3–#7) trước khi chạy |

---

## Bảng phát hiện

> «MÃ» = TC-ID bỏ tiền tố `HKG_`.

### Critical

| # | Mức | TC-ID | Kỹ thuật | Vấn đề | Đề xuất sửa |
|---|---|---|---|---|---|
| 1 | Critical | DSP_16, 17, 21, 22, 31, 32, 33, 39, 40, 56, 57, 58, 61, 62, 64, 65, 69 · TSP_09, 30, 31, 32, 37, 38, 39, 42, 45, 51, 96, 97, 135, 148, 149, 155 · VDP_24, 35, 42, 73, 76, 77, 78 | D-01 · D-02 · R-49 | Hậu tố chèn **giữa** MÃ và `<RUN_ID>` (vd `QA-AUTOTEST DSP_16 00 <RUN_ID>`, `… TSP_148 COPY <RUN_ID>`, `… VDP_77 MAU <RUN_ID>`, phòng/khách `… KM <RUN_ID>`). Câu dọn tìm «QA-AUTOTEST <MÃ> <RUN_ID>» không phải chuỗi con → luôn 0 dòng = «sạch» giả; phiên phân trang, bản sao, phiên MAU Công bố/Đang diễn ra còn lại. §7 hứa dọn phân trang bằng Xóa hàng loạt nhưng case chỉ gắn SC chung | Đặt **hậu tố sau `<RUN_ID>`** mọi chỗ: `TIEU = (id, extra='') => '`QA-AUTOTEST ' + id + ' <RUN_ID>' + extra + '`'`; `TAOP/DUNG_CB/GUIDUYET/CONGBO` nhận tham số hậu tố; bỏ mọi `.replace('X <RUN_ID>', …)`. Tiêu đề mới: `QA-AUTOTEST DSP_16 <RUN_ID> 00…09`, `… DSP_31 <RUN_ID> A/B`, `… TSP_30 <RUN_ID> Khánh QC họp`, `… TSP_148 <RUN_ID> COPY`, `… VDP_77 <RUN_ID> MAU`, khách `… TSP_09 <RUN_ID> KM`, phòng `… DSP_62 <RUN_ID> PH-A`, loại `… DSP_61 <RUN_ID> LOAI`. `SAOCHEP_N` «Tiêu đề = `QA-AUTOTEST <id> <RUN_ID> NN`». DSP_39 bước 2 `TIM('DSP_39 <RUN_ID> Giao')`, bước 3 `TIM('Giao ban tuần')`; DSP_40 tìm `Hop ra soat`; TSP_39 dán `QA-AUTOTEST TSP_39 <RUN_ID>` + xuống dòng + `dòng 2`. DSP_16/17/21/22 Sau case: «Tìm `QA-AUTOTEST <MÃ> <RUN_ID>` → check «Tất cả» → Xóa → xác nhận → lặp tới 0 dòng». `PHONG()` trong `_chung.js` cùng kiểu lệch (ảnh hưởng wave 1 — báo QA) |

### Major

| # | Mức | TC-ID | Kỹ thuật | Vấn đề | Đề xuất sửa |
|---|---|---|---|---|---|
| 2 | Major | Case dùng `KHONG_TAO`, `TT`, `SUA`, `MOSUA`, `QT`, `XOA`, `TIM('QA-AUTOTEST <MÃ>')` không kèm RUN_ID — vd TSP_10, 14, 16, 23–25, 49–50, 63–66, 71–74, 84, 110, 117–119; VDP_02, 03 | R-49 · E-01 | Đếm dòng trên chuỗi thiếu RUN_ID bị nhiễm dữ liệu sót lượt trước; `TSP_10…16` là tiền tố của `TSP_100…160` | Các helper nhận `(id, hau='')` và tìm `QA-AUTOTEST <id> <RUN_ID><hau>`; mọi `TIM` dùng để đếm thêm `<RUN_ID>` |
| 3 | Major | 50 case dựng Công bố (`DUNG_CB`/`CONGBO`) | R-22 · E-05 · K-01 | «quan_ly → Công bố» mới chỉ quan sát có nút, chưa ai công bố thật; seed dùng API admin; D-22 ghi «Chưa làm» gán quan_ly vào QL lịch đơn vị. Không case nào khai «tiền đề Failed → Blocked» | Tiên quyết: `- Đã chạy HKG_VDP_08 và PASS. VDP_08 Failed/Blocked → case này Blocked (E-05)`. VDP_08 thêm tiên quyết gán quan_ly tại `/admin/organization-unit-calendar-managers`; mở Q-HKG-105 |
| 4 | Major | VDP_36–40, 43–45, 47–53, 59, 60, 70, 78 · VDP_46 | ST · R-32 | Bấm Bắt đầu trước giờ dự kiến (+5 phút) khi Q-HKG-95 chưa chốt → P0 VDP_37/38/43 có thể Failed oan; VDP_46 +2 phút quá sát | `NGAY_NAY` giờ bắt đầu = hiện tại + 10 phút; `BATDAU_NOW` = «Chờ tới khi qua Giờ bắt đầu; » + BATDAU (VDP_41 giữ). VDP_46: +10 / +20 phút, chờ sau kết thúc 5 phút |
| 5 | Major | SC của case Đang diễn ra / Hoàn thành | D-01 · D-02 | Form Đang diễn ra chỉ có Lưu · Đóng (không Hủy); SC không nói Hoàn thành; chỉ chứng minh cancel→delete cho Công bố | `SC_CHAY`: Đang diễn ra → Kết thúc; Hoàn thành/Đang diễn ra → API `deletes`, 4xx → `cancel-request-publish` → `deletes`; GET OData 0 dòng; còn → CLEANUP_FAILED. Mở Q-HKG-106 (Dev) |
| 6 | Major | Mọi case tạo phiên (phòng 202, ngày mai 09–11) · DSP_16/17/21/22 (11 bản sao) · DSP_31–33, 56–58, 64, 65, 69 · `DUNG_CB_NOW` | R-38 | Q-HKG-101 (trùng phòng) chưa chốt mà mọi phiên cùng phòng, cùng giờ | Tiên quyết «Đã chạy HKG_TSP_51; hệ chặn/cảnh báo trùng → dùng ngày khác»; bản sao ngày mai + NN; phiên B/C ngày khác; `DUNG_CB_NOW` kiểm phòng trống, có thì đổi phòng 204 |
| 7 | Major | DSP_16, 17, 21, 22 · TSP_144–149 | R-03 · E-01 | Form Sao chép chưa quan sát công tắc «Gửi Email»; bật lại thì Lưu bị chặn | Bước Sao chép thêm «đọc công tắc Gửi Email, Bật thì tắt rồi mới Lưu»; TSP_144 kỳ vọng ghi trạng thái công tắc |
| 8 | Major | TSP_115, 119, 121, 123, 126–129, 132, 137–139, 144, 149 · VDP_25, 26 | R-03 | Nội dung chỉ ghi giờ, không ghi ngày (ngày mặc định PENDING Q-102) | `THEM_ND` thêm «Ngày bắt đầu = Ngày kết thúc = ngày mai»; các chuỗi «thêm ND1 09:00–10:00» thành «ngày mai 09:00–10:00» |
| 9 | Major | VDP_52, 53 | R-45 · R-03 | Xóa ND1/ND2 nhưng bước dựng không tạo nội dung | Dựng phiên kèm ND1 (VDP_52) và ND1 + ND2 (VDP_53) theo giờ bắt đầu |
| 10 | Major | VDP_21 | R-45 | Tìm `VDP_21 SUA` không khớp tiêu đề `… VDP_21 <RUN_ID> SUA` | Bước 5 `TT('VDP_21')`; kỳ vọng «1 dòng, tiêu đề kết thúc « SUA», vẫn Công bố» |
| 11 | Major | VDP_77 | R-03 | quan_ly không có Thêm mới, thiếu bước đăng nhập lại admin | Bước 3 kết thúc bằng «→ đăng xuất, đăng nhập lại `admin_A`» |
| 12 | Major | TSP_152 | E-01 · R-45 | Phiên tiêu đề rỗng (nếu server nhận) không tìm được → PASS giả, không dọn | Kỳ vọng 4 «4xx, ghi mã; KHÔNG 2xx»; kỳ vọng 5 «2xx → lấy id, GET, xóa bằng API, Failed» |
| 13 | Major | TSP_153 | D-01 · R-42 | Bước 1 tạo phiên tên TSP_152, ngoài câu dọn | Bước 1 tự tạo `QA-AUTOTEST TSP_153 <RUN_ID>` lấy cURL; bước 3 body tiêu đề `… <RUN_ID> TV`; kỳ vọng 4 «1 dòng của admin, không có « TV»» |
| 14 | Major | TSP_149 (144) | E-01 · DT | «Không chép phiếu» khi nguồn không có phiếu → luôn đạt | Nguồn tạo 1 phiếu `… <RUN_ID> PHIEU`; kỳ vọng bản sao không có phiếu; chưa tạo được phiếu → vế phiếu Blocked (wave 5) |
| 15 | Major | DSP_60 (11, 12) | EP · E-01 · R-38 | Lọc trạng thái trên dữ liệu có sẵn, 0 dòng vẫn đạt | Tạo 6 phiên `QA-AUTOTEST DSP_60 <RUN_ID> CD/CB/DDR/HT/TC/DH`; mỗi lọc đúng 1 dòng; không dựng được → Blocked phần đó. DSP_11/12 dùng lại (R-34) |
| 16 | Major | DSP_84 | R-32 · DT | Chấm cứng điều Q-HKG-94 đang hỏi | Kỳ vọng 2 → PENDING Q-HKG-94; giữ chấm bước 3, 4 |
| 17 | Major | DSP_11, 33, 78–81 · TSP_08, 14, 111, 119, 139 · VDP_14, 29, 43… | R-28 · R-32 | Câu PENDING «không chấm Pass/Fail» mâu thuẫn vế chấm cứng phía sau | `GHI` = «[PENDING Q&A q] Riêng phần «việc»: chép nguyên văn, chưa chấm… Các vế còn lại vẫn chấm Pass/Fail»; kỳ vọng dạng `PENDING(...) + '; có toast'` tách «Phần chữ / phần chấm được» |

### Minor

| # | Mức | TC-ID | Kỹ thuật | Vấn đề | Đề xuất sửa |
|---|---|---|---|---|---|
| 18 | Minor | DSP_48 | EG | Thử `_` phụ thuộc dữ liệu (mọi tiêu đề QA đều có `_`) | Tạo `QA-AUTOTEST DSP-48 <RUN_ID>`; tìm `DSP%48`, `DSP_48` → 0 dòng; ra phiên → Failed |
| 19 | Minor | DSP_37 | EG | «không vài chục» không chấm được | «N ≤ 5, không 4xx/5xx, ghi N» |
| 20 | Minor | DSP_26 | CL | Dữ liệu lọc không kiểm soát | Tạo 2 phiên `… DSP_26 <RUN_ID> A/B`, tìm rồi check |
| 21 | Minor | KHONG_TAO cases · TSP_28, 29, 41 · DSP_31 · VDP_54–57, 63–65 | D-01 | Thiếu nhánh dọn khi hệ lỡ lưu / xóa không thành | Nối «còn dòng → Failed + Sau case xóa»; TSP_28/29/41: lỡ lưu → phiên mới nhất đầu lưới → Xóa → ghi id |
| 22 | Minor | DSP_85 · TSP_153, 154 · VDP_76–78 | AUTHZ · R-33 | Mã cứng 403, thiếu «KHÔNG 2xx»; thiếu chốt xác nhận bản ghi QA-AUTOTEST trước khi gửi | «4xx (kỳ vọng 403), ghi mã; KHÔNG 2xx» + bước mở `/api/meeting-config/<id>` xác nhận tiêu đề |
| 23 | Minor | VDP_76 | R-22 · R-34 | Phụ thuộc VDP_77 chưa khai; Test Data ghi «2 phiên» mà liệt kê 3 | Thêm tiên quyết phụ thuộc; «3 phiên» |
| 24 | Minor | TSP_53–57, 67, 76, 77 | BVA | Tag BVA cho case không có biên | Nhóm `[BVA/CL]`; cột Kỹ thuật CL (TSP_77 EG) |
| 25 | Minor | VDP_12 · TSP_33 | R-45 · R-17 | Kỳ vọng nằm trong cột Bước; vế API không có bước | VDP_12 chuyển cụm sang kỳ vọng; TSP_33 thêm bước bật Network và đọc phản hồi |
| 26 | Minor | DSP_03 · DSP_74 · TSP_85 | R-20 | Chữ chưa quan sát mà chấm cứng | Thêm «(chép nguyên văn nếu khác, không chấm Failed phần chữ)» |
| 27 | Minor | DSP_09 · VDP_09 · VDP_45 | E-05 · R-32 | Lỗi múi giờ bị đếm 4 lần | «giờ lệch → Failed, cùng nguyên nhân HKG_TSP_77, không log bug riêng» |
| 28 | Minor | TSP_58 | R-27 | Ngày cứng 15-10-2026 sẽ thành quá khứ | Ngày = ngày mai gõ tay DD-MM-YYYY |
| 29 | Minor | TSP_94, 103 · VDP_20 · TSP_80 | R-03 | Thiếu tên người, thiếu bước đăng nhập lại, câu Observed mơ hồ | Ghi đủ tên người; VDP_20 thêm đăng nhập lại admin; TSP_80 «sai thứ tự → Failed kèm ảnh» |
| 30 | Minor | TSP_150 | R-19 | Bước tìm bắt gõ payload XSS | Tìm `QA-AUTOTEST TSP_150 <RUN_ID>` |

---

## Thiếu so với blueprint

| Nhánh blueprint | TC | Trạng thái |
|---|---|---|
| DSP / TSP / VDP (90 / 160 / 78 nhánh) | đủ ID | khớp |
| §2.3 «7 trạng thái DSP_60» | dữ liệu có sẵn | lệch (#15) |
| TSP_149 «không chép phiếu» | nguồn không có phiếu | không đo được (#14) |
| VDP_52/53 | không dựng nội dung | không chạy được (#9) |
| §7 dọn phân trang bằng Xóa hàng loạt | SC chung, chuỗi lệch | lệch (#1) |
| §7 Đang diễn ra / Hoàn thành | bắt đầu trước giờ, chưa có đường dọn | rủi ro (#4, #5) |
| §1 tắt Gửi Email | thiếu ở form Sao chép | một phần (#7) |
| Q-HKG-87…104 | có trong pending | khớp |

## TC phát sinh nên thêm (ngoài blueprint — QA quyết riêng)

| # | Mức | Đề xuất | Lý do |
|---|---|---|---|
| 31 | Major | Đang diễn ra: thêm khách mời → Lưu → không chuyển Chờ duyệt (PENDING Q-96) | CHNND_146 |
| 32 | Major | Đang diễn ra: kéo dài giờ trùng phiên khác cùng phòng → gửi duyệt lại (Q-96 + Q-101) | CHNND_147, 197 |
| 33 | Major | Đang diễn ra: thêm nội dung vào khoảng chưa diễn ra → cho thêm, duyệt lại | CHNND_199 |
| 34 | Minor | Sửa Bản nháp: giảm giờ kết thúc khi không có / không ảnh hưởng nội dung → lưu được | CHNND_185, 186 |
| 35 | Major | Vòng Công bố → sửa giờ → Chờ duyệt → Công bố lại; thành phần thấy giờ mới | ST chuyển lòng vòng |
| 36 | Minor | Người tham gia chọn nhóm người dùng → Lưu → mở lại đúng | CHNND_150 |
| 37 | Minor | Sửa nội dung (tiêu đề/giờ ND1) → Lưu → mở lại đúng | CHNND_189 |
| 38 | Minor | chu_tri, thu_ky thấy phiên đã công bố ở Lịch họp cá nhân | CHNND_2, 3 |
| 39 | Minor | Xóa phiên Chờ duyệt ở tab 1, quan_ly Công bố ở tab 2 → báo không còn tồn tại | ST thao tác trên đối tượng đã xóa |

## Chỗ hở còn treo
- **#1 phải sửa trước khi chạy** — không sửa thì mỗi lượt để lại ~60 phiên QA-AUTOTEST mà báo cáo vẫn «sạch».
- Câu hỏi mới đề xuất (nối tiếp Q-HKG-104): **Q-HKG-105** gán quan_ly làm QL lịch đơn vị (#3) · **Q-HKG-106** cách dọn phiên Hoàn thành / Đang diễn ra (#5).
- Sửa `PHONG()` trong `_chung.js` ảnh hưởng ngược wave 1 — QA quyết có vá wave 1 cùng lượt không.
- Q-HKG-101 chốt «chặn trùng phòng» thì toàn bộ BB đổi sang khung giờ riêng từng case.
- Bổ sung #31…#39 (nếu duyệt): nối cuối (K-06), không đánh lại ID; cập nhật §4b (R-53).
