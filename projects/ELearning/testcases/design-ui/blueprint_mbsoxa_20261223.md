# BLUEPRINT — Test giao diện theo design: mobile Sở / UBND xã / Điểm học tập (ELearning)

- Ngày: 23/12/2026. Trạng thái: **CHỜ QA DUYỆT** (cổng 2), chưa sinh test case.
- Nguồn design: `docs/ui-prototype-claude-20261223/project/*.dc.html`, bản chữ `../text/*.txt`.
- Phạm vi: 11 màn (7 `MB-So-*`, 3 `MB-Xa-*`, 1 `MB-Diem-QuanLy`).
- Chưa có bản dựng để chạy. Đối chiếu design là kỳ vọng về **bố cục, nhãn, trạng thái UI**; số liệu trong design là dữ liệu minh họa, **không** dùng làm expected.
- Chỉ phủ phần design/UI mà 694 case đặc tả (`testcases/*/tc-data/w*.mjs`) chưa phủ.

## 0. Quy ước

- Nhãn kỹ thuật: `[HP]` happy path · `[MĐ]` mặc định · `[BT]` biến thể hợp lệ · `[KHL]` không hợp lệ · `[BIÊN]` · `[ĐC]` đối chiếu design/spec.
- `⚠` = ghi nhận, không chấm khi chưa chốt (K-01). Chỗ design lệch decisions thì expected theo decisions.
- Mỗi màn: «D» = case riêng theo design (cây bên dưới), «K» = case của mục checklist (giữ toàn bộ bullet của mục).
- Số ở mỗi nhánh cây là số case ước tính của nhánh đó.
- Case cần dữ liệu (danh sách rỗng, trạng thái đạt/chưa đạt, lớp sắp tới/đã kết thúc) tự dựng `QA-AUTOTEST` và dọn sau case (R-38, D-01).

### Đề xuất gộp/loại so với checklist (QA duyệt)

| # | Đề xuất | Lý do |
|---|---|---|
| G1 | §1, §22, §23 chạy một lần ở sheet chung, dữ liệu là 11 màn; không nhân theo màn | Cùng hành vi (R-63). Nếu không gộp: tăng khoảng 280 case |
| G2 | §2.1, §3, §13.1, §17: bullet cần «Lưu / mở lại / màn Sửa» mà màn không có thì vẫn giữ trong số đếm, khi sinh đánh `N/A` kèm lý do | Không tự lược |
| G3 | §19 chuyển sang lớp AUDIT-BU-PHU, lane `security` (chỉ chạy khi gọi tên) | Luật kho |
| G4 | §14 chỉ áp cho «Kết thúc buổi học» (design không vẽ popup) | Đối chứng heuristic: hành động không đảo ngược |

---

## 1. Chung cho 11 màn — sheet `UI - Chung` (UIC)

- Control: thanh nav dưới Sở «Tổng quan / Xã / Lớp liên xã / Cá nhân»; nav Xã «Tổng quan / Chỉ số / Cảnh báo (badge 4) / Cá nhân»; chuông «Thông báo»; nút quay lại.
- Checklist: §1 (15), §22 (8), §23 (5) = **K 28**.
- Case cũ: chưa có case nào phủ điều hướng mobile Sở/Xã.

```
UIC (D 6)
├─ [HP] Nav Sở: đi đủ các tab, tab đang mở được làm nổi bật (1)
├─ [HP] Nav Xã: đi đủ các tab (1)
├─ [BIÊN] Badge «Cảnh báo» khớp số chỉ số ở màn Cảnh báo; 0 cảnh báo ⚠ (1)
├─ [ĐC] Chuông «Thông báo»: design không có đích ⚠ (1)
├─ [ĐC] Tab «Cá nhân»: design để liên kết rỗng ⚠ (1)
└─ [ĐC] Pill «Năm học» không bấm được ở Sở Tổng quan, Xã Tổng quan, Xã Chỉ số ⚠ Q-NEW-DS-1 (1)
```
Ước tính: **34** (D 6 + K 28). HP 2 / MĐ 0 / BT 0 / KHL-biên-ĐC 4.

---

## 2. `MB-So-TongQuan.dc.html` — sheet `UI - Sở tổng quan` (USTQ)

- Control: tiêu đề «Tổng quan toàn tỉnh»; pill «Năm học 2026–2027»; chip khu vực «Tất cả khu vực / Vùng thấp / Vùng cao / Biên giới»; chip nhóm «Mọi nhóm / Nhóm 1 / 2 / 3»; thẻ «Xã đạt Trung tâm học tập số» (thanh Đạt/Chưa đạt); KPI «Lớp học», «Lượt người học»; «Số xã đạt theo từng chỉ số»; «Kết quả theo xã» với nút sắp xếp và 6 chấm chỉ số; dòng xã bấm sang chi tiết.
- Checklist: §13.1 (9), §15.4 (5) = **K 14**.
- Case cũ đã phủ: SOTD_01 (đủ khối số liệu), SOTD_02 (lọc + sắp xếp hai chiều), SOTD_03 và CSKQ_18…20 (luật đạt 4/6 + chỉ số 3), SOTD_04 (số lớp/lượt tăng), SOTD_05 (cán bộ xã bị chặn).

```
USTQ (D 16)
├─ [HP] Mở màn, đối chiếu thứ tự khối và nhãn theo design (1)
├─ [MĐ] «Tất cả khu vực» + «Mọi nhóm»; sắp xếp «Hoàn thành cao → thấp» (1)
├─ [BT] Chip khu vực/nhóm đổi dòng phạm vi «<vùng> · Nhóm g» (2)
├─ [BT] Lọc áp cho mọi khối: thẻ đạt, KPI, theo chỉ số, danh sách (2)
├─ [ĐC] Đạt + Chưa đạt = tổng xã; % và thanh khớp số (2)
├─ [BIÊN] Tổ hợp lọc không có xã: 0/0, không lỗi chia 0, không NaN (1)
├─ [BT] Chấm chỉ số 1–6: trạng thái và tooltip «Chỉ số N đạt/chưa đạt» (2)
├─ [BIÊN] Xã đồng hạng khi sắp xếp: thứ tự ổn định ⚠ Q-EL-144 (1)
├─ [HP] Bấm một xã không phải xã đầu → chi tiết đúng xã đó (design luôn trỏ Tân Lập) (2)
├─ [KHL] Chỉ số thiếu số liệu hiện «-», không tính «Chưa đạt» âm thầm (D-21) (1)
└─ [ĐC] Ghi chú «ít nhất 4/6… bắt buộc đạt chỉ số 3» đúng nguyên văn (1)
```
Ước tính: **30** (D 16 + K 14). HP 3 / MĐ 1 / BT 6 / KHL-biên-ĐC 6.

Chỗ hở: không có chọn năm học (Q-NEW-DS-1); không thấy lối vào STT 65 (xã chậm cập nhật, nhắc việc) trên mobile — STT 135 không yêu cầu, không tính lỗi.

---

## 3. `MB-So-Xa.dc.html` + `MB-So-ChiTietXa.dc.html` — sheet `UI - Sở DS và chi tiết xã` (USXA)

- Control DS: «Danh sách xã», «N xã»; ô «Tìm theo tên xã»; chip «Tất cả (n) / Đạt (n) / Chưa đạt (n)»; «Mọi khu vực», «Mọi nhóm»; nút «Sắp xếp theo mức độ hoàn thành» («Cao → thấp»/«Thấp → cao»); thẻ xã có lớp, lượt học, «Tăng x,y/100 người»; rỗng «Không có xã phù hợp bộ lọc.».
- Control chi tiết: quay lại; listbox «Chọn năm học» (2026–2027, 2025–2026, 2024–2025) + dòng «Số liệu đến…»/«Kết quả chính thức»; kết luận «n/6 chỉ số đạt»; «Điều kiện công nhận» ✓/✕; KPI Lớp học, Lượt người học, Điểm học tập; 6 thẻ chỉ số (Tiêu chí, Kết quả, Minh chứng); thanh CS3/5/6 có vạch N1–N3; dòng «Thiếu…/Cần thêm…».
- Checklist: §2.6 (8), §15.4 (5), §3 (21, listbox năm), §17 (9) = **K 43**.
- Case cũ đã phủ: SOTD_02, SOTD_03; CSKQ_03…20, 22…25 (công thức, ngưỡng, kỳ tính); CSCB_09, CSCB_10 (số còn thiếu CS5, CS6); UBCS_04, UBCS_09 (ngưỡng theo nhóm); CSTL_07 («-»).

```
USXA (D 26)
├─ Danh sách (10)
│  ├─ [HP] Mở, đối chiếu thẻ xã và nhãn (1)
│  ├─ [MĐ] «Tất cả», «Mọi khu vực», «Mọi nhóm», «Cao → thấp» (1)
│  ├─ [BT] Số đếm trên chip đổi theo khu vực + nhóm + từ khóa (2)
│  ├─ [BT] Kết hợp chip + khu vực + nhóm + tìm (2)
│  ├─ [BIÊN] Tìm không dấu («tan lap») ⚠ Q-NEW-DS-2 (1)
│  ├─ [KHL] Rỗng «Không có xã phù hợp bộ lọc.», «0 xã» (1)
│  ├─ [BIÊN] Mức tăng âm không hiển thị chữ «Tăng» (1)
│  └─ [HP] Bấm xã → đúng chi tiết; quay lại giữ bộ lọc ⚠ (1)
└─ Chi tiết (16)
   ├─ [HP] Đủ 6 thẻ, tên chỉ số, Tiêu chí/Kết quả/Minh chứng (2)
   ├─ [MĐ] Năm hiện hành + dòng «Số liệu đến…» (1)
   ├─ [BT] Đổi năm: kết luận, KPI, 6 thẻ, điều kiện công nhận cùng đổi (2)
   ├─ [BT] Listbox đóng khi bấm ngoài / Esc (design không vẽ) (1)
   ├─ [BT] Vạch N1–N3, nhóm của xã được làm đậm (2)
   ├─ [BIÊN] Đúng bằng ngưỡng không hiện dòng «Thiếu» (1)
   ├─ [ĐC] «Cần thêm K lớp» theo (M+k)/(N+k) ≥ p (D-30 Q-EL-90) (2)
   ├─ [ĐC] «Thiếu X lượt/100 người — chỉ số bắt buộc», «Thiếu N điểm phần trăm» (2)
   ├─ [BIÊN] CS3 âm không thành «+-» (1)
   ├─ [KHL] Năm chưa có số liệu: «-», không kết luận đạt (D-21) (1)
   └─ [ĐC] Số chưa xác nhận hiện «Tạm tính» (Q-EL-82) — design không có (1)
```
Ước tính: **69** (D 26 + K 43). HP 4 / MĐ 2 / BT 9 / KHL-biên-ĐC 11.

Lệch / hở:
- Công thức «lớp cần thêm» trong design là `ceil(tổng × ngưỡng) − hiện có`; D-30 chốt (M+k)/(N+k) ≥ p. Ví dụ chính mock 2024–2025 (1/22, 20%): design ra 4, decision ra 5.
- CS3 ghi «lượt/100 người», TT 42 và case cũ ghi %. ⚠ Q-NEW-DS-3.
- «Mọi khu vực» ở đây, «Tất cả khu vực» ở Tổng quan.
- Cùng xã Tân Lập: màn Sở ghi CS3 4,1, CS5 62%, đạt 5/6; màn Xã ghi 2,1, 46%, 2/6 (mock) → cần case nhất quán chéo vai (đưa vào UXCS).

---

## 4. `MB-So-LopLienXa.dc.html` + `MB-So-LopLienXa-ChiTiet.dc.html` — sheet `UI - Lớp liên xã` (ULLX)

- Control DS: «Lớp liên xã», «Tạo lớp»; tab «Đang diễn ra / Sắp tới / Đã kết thúc»; ô «Tìm kiếm»; thẻ (nhãn «Đang phát», «Phát một chiều», «Tương tác hai chiều», GV, giờ, Xã / Điểm học tập / Học viên); rỗng «Không có lớp phù hợp».
- Control chi tiết: KPI Xã, Điểm học tập, «Đã điểm danh»; radio «Chế độ phát» (2 lựa chọn + mô tả); cảnh báo đề xuất một chiều; «Ghi nhận lượt học theo xã» (mở/thu); «Xem đủ 18 xã», «Mời thêm xã», «Kết thúc buổi học».
- Checklist: §2.6 (8), §15.4 (5), §7 (10), §13.1 (9), §14 (10), §17 (9) = **K 51**.
- Case cũ đã phủ: ONLX_01 (BGĐ tham gia), ONLX_04 (tổ chức buổi 2 xã), ONLX_05 (hiệu lực phát một chiều), ONLX_06 (lượt về đúng xã/thôn), ONLX_07 (Trung tâm không tạo được).

```
ULLX (D 25)
├─ Danh sách (10)
│  ├─ [HP] 3 tab, đúng lớp theo trạng thái (2)
│  ├─ [MĐ] Tab «Đang diễn ra» (1)
│  ├─ [BT] Tìm theo tên lớp và tên giảng viên trong từng tab (2)
│  ├─ [KHL] «Không có lớp phù hợp» (tab rỗng; tìm không thấy) (1)
│  ├─ [BT] Lớp sắp tới hiện «—» ở học viên (1)
│  ├─ [ĐC] Thứ trong tuần khớp ngày (1)
│  └─ [HP] Bấm thẻ → đúng lớp đó, cả lớp sắp tới / đã kết thúc (2)
└─ Chi tiết (15)
   ├─ [HP] Đầu trang, KPI, khối ghi nhận lượt (2)
   ├─ [MĐ] Chế độ phát đúng theo lúc tạo (1)
   ├─ [BT] Đổi chế độ khi đang phát; lưu sau tải lại (2)
   ├─ [ĐC] Câu cảnh báo số điểm; còn hiện sau khi chọn hai chiều? Q-EL-35 (1)
   ├─ [BT] Mở/thu từng xã; tổng thôn = số của xã; tổng xã = «Đã điểm danh» (3)
   ├─ [HP] «Xem đủ 18 xã», «Mời thêm xã» (2)
   ├─ [KHL] «Kết thúc buổi học» có xác nhận, Hủy giữ nguyên buổi (2)
   ├─ [BIÊN] Lớp đã kết thúc: không còn đổi chế độ / kết thúc (1)
   └─ [ĐC] Số «Đã điểm danh» và «Học viên» ở DS cùng nghĩa (1)
```
Ước tính: **76** (D 25 + K 51). HP 8 / MĐ 2 / BT 8 / KHL-biên-ĐC 7.

Lệch / hở:
- Design không có nút vào phòng, video, chat, chia sẻ, ghi hình (D-28; ONLX_01 yêu cầu Sở/BGĐ tham gia được). ⚠ Q-NEW-DS-4.
- «Kết thúc buổi học» không vẽ popup xác nhận. Q-NEW-DS-5.
- Mock: thứ trong tuần sai với năm 2026 (21/12 là thứ Hai, design ghi «Thứ 7»); Thôn Na Hối có lượt dù mặc định bỏ chọn.

---

## 5. `MB-So-TaoLopLienXa.dc.html` — sheet `UI - Tạo lớp liên xã` (UTAO)

- Control: «Tên lớp *» (VD: Phòng chống lừa đảo qua mạng); «Giảng viên *» (Chọn giảng viên); «Ngày học *» (dd/mm/yyyy, lịch); «Giờ học *» (19:30 – 21:00); «Xã tham gia *» chip có ×, «+15 xã», «Thêm xã», «Chọn theo khu vực, nhóm xã hoặc từng xã.»; link «46 điểm tại 18 xã» / «Mặc định chọn tất cả điểm học tập của xã»; radio «Tương tác hai chiều» / «Phát một chiều» [Đề xuất]; ghi chú điểm danh; nút «Tạo lớp và gửi thông báo cho xã».
- Checklist: §2.1 cho «Tên lớp» và «Giờ học» (23×2), §4.1 «Giảng viên» (23), §4.2 «Xã tham gia» (13), §5 «Ngày học» (20), §7 (10), §13.1 (9) = **K 121**.
- Case cũ đã phủ: ONLX_04 (tạo lớp, giảng viên + 2 xã), ONLX_07 (Trung tâm không tạo được), ONLX_10 (ghi danh), SOBC_09 (giảng viên trùng giờ).

```
UTAO (D 14)
├─ [HP] Đủ 5 trường bắt buộc → tạo → lớp xuất hiện đúng tab, xã nhận thông báo (2)
├─ [MĐ] «Phát một chiều», tất cả điểm của xã đã chọn (2)
├─ [KHL] Bỏ từng trường bắt buộc: thông báo lỗi ⚠ (design không vẽ lỗi) Q-NEW-DS-6 (2)
├─ [BT] Bỏ chip xã / thêm xã → «X điểm tại Y xã» cập nhật (2)
├─ [BIÊN] Bỏ hết xã: chặn tạo, số điểm 0 (1)
├─ [BT] Đi Chọn điểm rồi quay lại: giữ dữ liệu đã nhập (2)
├─ [BIÊN] Số điểm quanh mốc 30: ghi nhận chế độ mặc định, không chấm Q-EL-35 (1)
├─ [KHL] Ngày quá khứ, giờ kết thúc ≤ giờ bắt đầu ⚠ Q-NEW-DS-6 (1)
└─ [KHL] Bấm «Tạo lớp…» hai lần chỉ tạo một lớp và một thông báo (1)
```
Ước tính: **135** (D 14 + K 121). HP 2 / MĐ 2 / BT 4 / KHL-biên 6.

Lệch / hở:
- «Tự áp dụng khi có từ 30 điểm tham gia» là ngưỡng cứng trong design; D-31 Q-EL-35 chốt không chấm ngưỡng. Radio vẫn chọn được và có nhãn «Đề xuất» → mâu thuẫn «tự áp dụng». Q-NEW-DS-7.
- Không có chương trình/khóa học (đối chiếu D-16), không có mã kết nối (Q-EL-99: có thể sinh sau khi tạo). ⚠ Q-NEW-DS-6.

---

## 6. `MB-So-ChonDiemHoc.dc.html` — sheet `UI - Chọn điểm học tập` (UCDH)

- Control: ô «Tìm xã, thôn/bản/tổ»; «Đã chọn X/50 điểm · 18 xã»; «Chọn tất cả», «Bỏ chọn»; băng báo «Từ 30 điểm trở lên…» / «Dưới 30 điểm…»; checkbox xã ba trạng thái, mở/thu; checkbox điểm kèm thiết bị (kể cả «Chưa khai báo thiết bị»); nút «Xác nhận X điểm».
- Checklist: §2.6 (8), §6.3 (11), §13.1 (9) = **K 28**.
- Case cũ đã phủ: ONLX_04 (điểm của 2 xã tham gia), THLH_01 (khai báo thiết bị, ở màn khác). Chọn điểm chưa có case.

```
UCDH (D 16)
├─ [HP] Chọn một số điểm → «Xác nhận» → form tạo hiện đúng số điểm/xã (2)
├─ [MĐ] Mọi điểm của xã đã chọn được tick (design đang bỏ 4 điểm) Q-NEW-DS-8 (1)
├─ [BT] Checkbox xã: đủ / một phần / trống, «on/total» (2)
├─ [BT] «Chọn tất cả», «Bỏ chọn» cập nhật tổng và checkbox xã (2)
├─ [KHL] Hai xã cùng có «Nhà văn hóa xã»: tick một không đổi điểm xã kia (2)
├─ [BT] Tìm theo xã và theo thôn (design chưa có xử lý); giữ lựa chọn đang ẩn (2)
├─ [BIÊN] 0 điểm: nút «Xác nhận 0 điểm» bị chặn ⚠ (1)
├─ [BIÊN] «18 xã» giảm khi bỏ hết điểm của một xã (1)
├─ [ĐC] Băng báo đổi quanh mốc 30: ghi nhận Q-EL-35 (1)
├─ [BT] Điểm «Chưa khai báo thiết bị»/thiếu tivi: ghi nhận cho chọn hay không (Q-EL-120 áp cho lớp kết hợp) Q-NEW-DS-8 (1)
└─ [BT] Quay lại không xác nhận → giữ lựa chọn cũ (1)
```
Ước tính: **44** (D 16 + K 28). HP 2 / MĐ 1 / BT 8 / KHL-biên-ĐC 5.

Lệch: design lưu trạng thái tick theo **tên điểm**, nên các «Nhà văn hóa xã» trùng tên bật/tắt cùng nhau; mặc định 46/50 trái câu «Mặc định chọn tất cả».

---

## 7. `MB-Xa-TongQuan.dc.html` — sheet `UI - Xã tổng quan` (UXTQ)

- Control: «Trung tâm học tập cộng đồng», «Xã Tân Lập», «Nhóm 2», pill năm; thẻ «Nguy cơ không đạt tiêu chí» + «Xem cảnh báo»; «Kết quả 06 chỉ số» + «Chi tiết», 6 chấm, chú giải «Đạt / dự báo đạt», «Nguy cơ, thiếu minh chứng»; KPI «Lớp đang mở», «Lượt người học năm học này», «Điểm học tập», «Lượt tăng so với năm trước»; «Tiến độ theo thôn/bản/tổ»; «Xem đủ 8 điểm».
- Checklist: §15.4 (5), §17 (9) = **K 14**.
- Case cũ đã phủ: UBDH_01 (đủ khối, «-»), UBDH_03 (lượt tăng), UBDH_04 (không lẫn xã khác), CSKQ_02.

```
UXTQ (D 14)
├─ [HP] Đối chiếu bố cục, nhãn, chú giải (1)
├─ [HP] «Xem cảnh báo», «Chi tiết», «Xem đủ 8 điểm» (3)
├─ [BT] Nội dung thẻ nguy cơ khớp chỉ số ở màn Cảnh báo (2)
├─ [BIÊN] Không có chỉ số nguy cơ: thẻ cảnh báo ẩn/đổi ⚠ (1)
├─ [ĐC] «n/6 chỉ số dự báo đạt» khớp số chấm xanh (1)
├─ [ĐC] Tổng lượt các thôn = KPI lượt; tổng chênh lệch = «Lượt tăng» Q-NEW-DS-9 (2)
├─ [BT] Thôn tăng / giảm / không đổi: dấu và số «năm trước» (2)
├─ [BIÊN] Lượt tăng âm toàn xã không hiện «+-» (1)
└─ [ĐC] Số «Tạm tính» khi chưa xác nhận (Q-EL-82) (1)
```
Ước tính: **28** (D 14 + K 14). HP 4 / MĐ 0 / BT 4 / KHL-biên-ĐC 6.

Lệch: mock 6 thôn đã cộng đủ 416 lượt trong khi còn «8 điểm»; tổng chênh lệch 6 thôn là +4 nhưng KPI ghi +87. Tân Lập ở màn Sở ghi 1.240 lượt.

---

## 8. `MB-Xa-ChiSo.dc.html` + `MB-Xa-CanhBao.dc.html` — sheet `UI - Xã chỉ số và cảnh báo` (UXCS)

- Control Chỉ số: «Theo dõi 06 chỉ số»; pill «Năm học 2026–2027 · Nhóm 2»; «Kết quả chung», «Dự báo chưa đạt»; «2/6 Đã đạt đến…», «3/6 Dự báo cuối kỳ»; 6 dòng (nhãn «Đạt», «Nguy cơ», «Thiếu minh chứng», «Dự báo đạt»); chân trang «Cập nhật 19/12/2026 06:00».
- Control Cảnh báo: «Cảnh báo nguy cơ», «4 chỉ số cần xử lý…»; khối CS3 (còn thiếu lượt, «Thôn/bản/tổ có kết quả thấp»), CS6 + nút «Gửi đề nghị mở lớp cho Trung tâm», CS5 «Sát ngưỡng», CS4 «Thiếu minh chứng», khối «Chỉ số 1, 2 đã đủ minh chứng».
- Checklist: §13.1 (9), §17 (9) = **K 18**.
- Case cũ đã phủ: CSKQ_02, 17, 18; CSCB_02…12 (còn thiếu, làm tròn, minh chứng, thôn thấp, dự báo); UBCS_01…09 (chỉ số 5, 6 và ngưỡng).

```
UXCS (D 26)
├─ Chỉ số (10)
│  ├─ [HP] 6 dòng đủ tên, nhãn trạng thái, kỳ tính (2)
│  ├─ [ĐC] «Đã đạt» và «Dự báo» khớp nhãn từng dòng (2)
│  ├─ [BT] Đủ 4 loại nhãn trạng thái; nhãn khi đạt cả 6 (2)
│  ├─ [HP] Bấm dòng chưa đạt → đúng khối cảnh báo (1)
│  ├─ [BIÊN] Bấm dòng đang đạt: design vẫn sang Cảnh báo ⚠ (1)
│  ├─ [KHL] Thiếu dân số: CS3 «-», không dự báo số (D-21, D-35) (1)
│  └─ [ĐC] Số chỉ số của một xã giống nhau ở vai Xã và Sở (1)
└─ Cảnh báo (16)
   ├─ [HP] Thứ tự khối, số ở tiêu đề = số khối = badge nav (2)
   ├─ [ĐC] «87/124», «còn thiếu», «dự báo»: ba số nhất quán, ghi công thức Q-EL-92 (2)
   ├─ [BT] Thôn thấp: ghi danh sách hệ thống đưa ra Q-EL-91 (1)
   ├─ [HP] «Gửi đề nghị mở lớp»: phản hồi sau bấm, Trung tâm nhận được Q-NEW-DS-10 (2)
   ├─ [KHL] Bấm gửi hai lần không tạo hai đề nghị (1)
   ├─ [BT] «Sát ngưỡng» và «Nguy cơ»: ghi tiêu chí phân biệt Q-NEW-DS-11 (1)
   ├─ [ĐC] CS1 liệt kê đủ minh chứng theo D-32 Q-EL-87 (2)
   ├─ [ĐC] CS2 liệt kê đủ minh chứng theo D-32 Q-EL-87 (1)
   ├─ [ĐC] CS4: mục «xác nhận đường dẫn» so với D-32 Q-EL-87 (1)
   ├─ [BIÊN] Không có cảnh báo: trạng thái rỗng ⚠ (1)
   └─ [BT] CS5/CS6 về đủ ngưỡng thì khối biến mất (2)
```
Ước tính: **44** (D 26 + K 18). HP 7 / MĐ 0 / BT 6 / KHL-biên-ĐC 13.

Lệch:
- D-32 Q-EL-87: CS1 cần quyết định thành lập, danh sách BGĐ/cán bộ/giáo viên, tên phần mềm + đường dẫn; CS2 cần tên phần mềm, chức năng chính, họ tên – chức vụ – SĐT người quản trị. Design chỉ nêu «phần mềm, người quản trị» mà ghi «đã đủ minh chứng».
- Nút «Gửi đề nghị mở lớp cho Trung tâm» không có trong STT 53/132.

---

## 9. `MB-Diem-QuanLy.dc.html` — sheet `UI - Điểm học tập quản lý` (UDQL)

- Vai: cán bộ thôn/bản/tổ.
- Control: «Quản lý điểm học tập», «Thôn Nà Pồng · Xã Tân Lập», nút «Đóng»; listbox năm học; ghi chú «Số liệu đến…»/«Kết quả cả năm học»; KPI Học viên, Lượt người học, Lớp tại điểm, Chuyên cần TB (chênh so cùng kỳ); «Tiến độ chỉ tiêu năm học» (Đã đạt, Chỉ tiêu, Còn thiếu/Vượt chỉ tiêu); biểu đồ «Lượt người học theo tháng» + «Xem/Ẩn bảng số liệu»; «Học viên theo lớp»; «Học viên theo độ tuổi»; «Tỷ lệ chuyên cần theo tuần», «Mục tiêu 80%».
- Checklist: §3 (21), §13.1 (9), §17 (9) = **K 39**.
- Case cũ đã phủ: UBDH_11…15, TTKH_14…17 (giao chỉ tiêu, bản hiệu lực), UBDH_12 (kết quả thôn tăng). Chưa thấy case nào dẫn STT 137.

```
UDQL (D 22)
├─ [HP] Mở màn đúng thôn, đủ khối (2)
├─ [HP] «Đóng» về trang Cá nhân (1)
├─ [MĐ] Năm hiện hành, bảng số liệu đang ẩn (1)
├─ [BT] Đổi năm: mọi khối, nhãn «cùng kỳ»/«năm trước», chú giải cùng đổi (3)
├─ [BT] «Còn thiếu» ↔ «Đã đạt» ↔ «Vượt chỉ tiêu»; đúng bằng chỉ tiêu (3)
├─ [KHL] Thôn chưa được giao chỉ tiêu / chưa có dữ liệu: «-», không 0% (D-21) (2)
├─ [BT] Biểu đồ tháng: tooltip = bảng = tổng KPI; chênh lệch đúng (3)
├─ [BIÊN] Cột vượt trục 50 không bị cắt (1)
├─ [BT] Lớp vượt 100%; năm cũ có nhiều lớp hơn số hiển thị (2)
├─ [ĐC] Tổng nhóm tuổi so với KPI học viên (người ngoài 15–60) (1)
├─ [BT] Biểu đồ tuần: bảng khớp đồ thị; giá trị dưới trục 60% (2)
└─ [ĐC] Nhãn «Chỉ tiêu … giao cho thôn» theo D-32 (UBND xã giao) (1)
```
Ước tính: **61** (D 22 + K 39). HP 3 / MĐ 1 / BT 13 / KHL-biên-ĐC 5.

Lệch / hở:
- Design ghi «Chỉ tiêu **Trung tâm** giao cho thôn»; D-32 Q-EL-122: chỉ tiêu do **UBND xã** giao là bản hiệu lực.
- STT 137 yêu cầu «danh sách lớp học sắp mở và danh sách học viên» — màn không có. Q-NEW-DS-12.
- Không màn nào trong prototype có liên kết vào màn này (CaNhan-CanBo chỉ trỏ `MB-TT-QuanLy`). Q-NEW-DS-12.
- «Mục tiêu 80%» chuyên cần không có trong spec: không chấm. Q-NEW-DS-13.
- Chú giải năm cũ vẫn ghi «Năm học trước», «So với năm học trước»: đối chiếu khi chạy.

---

## 10. Lớp AUDIT-BU-PHU — sheet `UI - Audit bù phủ` (UAUD)

| Góc | Nội dung | Case | Ghi chú |
|---|---|---|---|
| Authz ngoài UI | Gọi API tổng quan tỉnh / chi tiết xã / tạo lớp liên xã / đổi chế độ / kết thúc buổi / gửi đề nghị / số liệu thôn bằng vai sai hoặc đơn vị khác → 403 JSON | 7 | lane `security`; UI đã có SOTD_05, ONLX_07, CSKQ_21 |
| Vòng đời phiên | Hết phiên, đăng xuất rồi Back ở màn Sở, Xã, Điểm | 3 | |
| Heuristic UX | Lỗi 4xx/5xx và mất mạng được báo; khóa i18n chưa dịch; rời form tạo lớp đang nhập dở | 4 | |
| Responsive | 390 và 1366 cho 11 màn; chữ nhỏ, vùng chạm của 6 chấm chỉ số | 2 | |
| Hiệu năng tải lạnh | Ghi số đo, ngưỡng `[PENDING]` | 1 | không chấm |
| Route công khai | Mở URL 11 màn khi chưa đăng nhập | 1 | |
| Upload | Không có trên 11 màn | 0 | `–` không áp dụng |

---

## 11. Bảng tổng

| Sheet (≤31 ký tự) | Prefix | P0 | P1 | P2 | P3 | Tổng |
|---|---|---|---|---|---|---|
| UI - Chung | UIC | 0 | 8 | 20 | 6 | 34 |
| UI - Sở tổng quan | USTQ | 2 | 12 | 13 | 3 | 30 |
| UI - Sở DS và chi tiết xã | USXA | 3 | 22 | 34 | 10 | 69 |
| UI - Lớp liên xã | ULLX | 4 | 26 | 36 | 10 | 76 |
| UI - Tạo lớp liên xã | UTAO | 3 | 34 | 72 | 26 | 135 |
| UI - Chọn điểm học tập | UCDH | 2 | 18 | 20 | 4 | 44 |
| UI - Xã tổng quan | UXTQ | 2 | 10 | 13 | 3 | 28 |
| UI - Xã chỉ số và cảnh báo | UXCS | 4 | 18 | 18 | 4 | 44 |
| UI - Điểm học tập quản lý | UDQL | 2 | 20 | 30 | 9 | 61 |
| UI - Audit bù phủ | UAUD | 6 | 8 | 4 | 0 | 18 |
| **Tổng** | | **28** | **176** | **260** | **75** | **539** |

Trong đó: D (riêng theo design) 165 · K (checklist) 356 · Audit bù phủ 18.
Gợi ý chạy trước: P0 + P1 = 204.

## 12. Not covered

- Công thức chỉ số, ngưỡng, kỳ tính, luật đạt 4/6: đã có ở CSKQ, CSCB, CSTL, UBCS, SOTD.
- Phòng trực tuyến (âm thanh, hình, chia sẻ), điểm danh, mã kết nối: ONLX, ONKN.
- Màn `MB-*` ngoài phạm vi (kể cả `MB-CaNhan-CanBo`, `MB-TT-*`).
- STT 65, 66–68, 72 trên mobile: design trong phạm vi không có màn.
- Offline, chữ lớn, giọng nói, hiệu năng tải.
- Phần dữ liệu STT 137 không có trên design (lớp sắp mở, danh sách học viên): cần đợt đặc tả riêng.
- Đối chiếu pixel/màu sắc với design (chỉ kiểm bố cục, nhãn, trạng thái).

## 13. Câu hỏi

Đã có, dùng lại: Q-EL-01, Q-EL-37 (tài khoản, quyền — đang treo); Q-EL-89, 35, 90, 91, 92, 144, 82, 87, 99, 120, 122 (đã chốt, áp làm expected hoặc «ghi nhận»).

Mã tạm, **chưa ghi vào `pending/`**:

| Mã | Câu hỏi | Ảnh hưởng | Cần ai |
|---|---|---|---|
| Q-NEW-DS-1 | Sở Tổng quan/DS xã, Xã Tổng quan/Chỉ số có chọn năm học không, hay chỉ hiển thị? | UIC, USTQ, UXCS | BA/Design |
| Q-NEW-DS-2 | Tìm xã, lớp, điểm có bỏ dấu không? | USXA, ULLX, UCDH | BA |
| Q-NEW-DS-3 | CS3 hiển thị «%» hay «lượt/100 người»? | USXA, UXCS | BA |
| Q-NEW-DS-4 | Sở vào phòng lớp liên xã trên mobile từ đâu? | ULLX | BA/Design |
| Q-NEW-DS-5 | «Kết thúc buổi học», đổi chế độ khi đang phát có cần xác nhận không? | ULLX | BA |
| Q-NEW-DS-6 | Form tạo lớp: thông báo lỗi, định dạng giờ, ngày quá khứ, độ dài tên; chương trình/khóa học chọn ở đâu? | UTAO | BA |
| Q-NEW-DS-7 | Phát một chiều «tự áp dụng» (khóa lựa chọn) hay chỉ «đề xuất»? | UTAO, ULLX | BA |
| Q-NEW-DS-8 | Mặc định chọn hết điểm? Điểm chưa khai báo thiết bị có được mời? | UCDH | BA |
| Q-NEW-DS-9 | «Lượt tăng so với năm trước» có bằng tổng chênh lệch các thôn (cùng kỳ) không? | UXTQ | BA |
| Q-NEW-DS-10 | «Gửi đề nghị mở lớp cho Trung tâm»: thuộc phạm vi không, ai nhận, xem ở đâu? | UXCS | BA |
| Q-NEW-DS-11 | Tiêu chí các nhãn «Sát ngưỡng», «Dự báo đạt», «Nguy cơ»? | UXCS | BA |
| Q-NEW-DS-12 | Cán bộ thôn vào màn Quản lý điểm từ đâu; lớp sắp mở và danh sách học viên (STT 137) nằm ở màn nào? | UDQL | Design/BA |
| Q-NEW-DS-13 | «Mục tiêu 80%» chuyên cần lấy từ đâu, có cấu hình không? | UDQL | BA |

## 14. Cần QA duyệt

1. Phạm vi 10 sheet và đề xuất gộp G1–G4.
2. Sinh đủ 539 case hay chỉ P0 + P1 (204) trước.
