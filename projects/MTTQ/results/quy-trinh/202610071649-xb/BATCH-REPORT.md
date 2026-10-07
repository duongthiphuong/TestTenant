# Báo cáo — MTTQ · Quy trình · nhóm xuất bản + hồ sơ (D-24 g6)

## Dấu vân tay môi trường
- URL: https://ubmattran-caobang.ddns.net · commit 4fa7482 · bundle `_v=639269611560091245` · 2026-10-07T09:49:09.276Z → 2026-10-07T09:51:19.665Z
- Tài khoản (alias): admin_A, mttq_xa_a, ban_tinh, hdnd_xa_a, ubnd_xa_a · Self-test 6/6
- Kết quả: PASS 7 · FAIL 0 · BLOCKED 3

## Giới hạn
- Sửa nháp và xuất bản gửi đúng API màn cấu hình gọi (PUT draft, POST publish), không thao tác trên màn cấu hình — giao diện màn cấu hình đã đo ở QT140–QT143.
- Hồ sơ tạo bằng form Tạo hồ sơ (POST CreateManual) của QA-AT-mttq-xa-a; nút ở chi tiết hồ sơ bấm trên giao diện bằng tài khoản đơn vị đang giữ (B1 ban_tinh · B2 mttq_xa_a · B3 hdnd_xa_a · B4 ubnd_xa_a). QT154 đưa hồ sơ tới B4 bằng API execute-transition của từng đơn vị giữ.

### QT148 — Bản nháp chưa xuất bản không làm đổi tên giai đoạn của hồ sơ mới tạo
- Passed: B1 đổi tên «QA-AUTOTEST tên nháp», Lưu nháp HTTP 200, KHÔNG xuất bản. Hồ sơ KN-20261007-C6D67594 (QA-AT-mttq-xa-a tạo): «Giai đoạn» trên chi tiết «Ban dân chủ giám sát và phản biện xã hội MTTQ tỉnh tiếp nhận, duyệt, biên soạn», API workflowStageLabel «Ban dân chủ giám sát và phản biện xã hội MTTQ tỉnh tiếp nhận, duyệt, biên soạn», bước B1, phiên bản QT 6.0. Tên B1 bản đã xuất bản «Ban dân chủ giám sát và phản biện xã hội MTTQ tỉnh tiếp nhận, duyệt, biên soạn».
- Bằng chứng: `results/quy-trinh/202610071649-xb/evidence/QT148/QT148__chi-tiet-admin.png`

### QT149 — Hồ sơ tạo sau khi xuất bản mang tên bước mới
- Passed: B1 đổi tên «QA-AUTOTEST tên mới», Lưu nháp HTTP 200. Xuất bản thử HTTP 200 (mức None), lịch sử 13 → 14, bản XB mới v6. Hồ sơ KN-20261007-BCF81D21 tạo sau xuất bản: «Giai đoạn» trên chi tiết «QA-AUTOTEST tên mới», API «QA-AUTOTEST tên mới», phiên bản QT 6.0. Hoàn nguyên: xem Dọn dẹp.
- Bằng chứng: `results/quy-trinh/202610071649-xb/evidence/QT149/QT149__chi-tiet-admin.png`

### QT150 — Nút chuyển bước mới xuất bản hiện ở chi tiết hồ sơ và chuyển đúng bước đích
- Passed: B1 thêm nút «QA-AUTOTEST nhảy B3» đích B3. Xuất bản thử HTTP 200 (mức None), lịch sử 15 → 16, bản XB mới v6. Hồ sơ KN-20261007-4C9F9F5C: ban_tinh (đơn vị giữ B1) thấy nút: có (B1_B3:QA-AUTOTEST nhảy B3) · các nút B1_B2:Gửi MTTQ phân loại, B1_B3:QA-AUTOTEST nhảy B3. Bấm nút: popup «QA-AUTOTEST nhảy B3», request POST /admin/Petitions/Detail/{id}?handler=ExecuteTransition → 302 · POST /signalr-hubs/system-notification/negotiate?negotiateVersion=1 → 200, thông báo «không». Sau đó admin đọc: «Giai đoạn» «HĐND xã phân loại», bước B3, đơn vị giữ «HĐND Xã Đình Phong».
- Bằng chứng: `results/quy-trinh/202610071649-xb/evidence/QT150/QT150__nut-don-vi-giu.png` · `results/quy-trinh/202610071649-xb/evidence/QT150/QT150__sau-bam.png` · `results/quy-trinh/202610071649-xb/evidence/QT150/QT150__chi-tiet-admin.png`

### QT151 — Nút có «Yêu cầu nhập lý do» bắt nhập lý do khi bấm ở chi tiết hồ sơ
- Passed: B1 thêm nút «QA-AUTOTEST cần lý do» đích B2, tích «Yêu cầu nhập lý do». Xuất bản thử HTTP 200 (mức None), lịch sử 17 → 18, bản XB mới v6. Hồ sơ KN-20261007-E60984CB, ban_tinh: nút có. Lần 1 để trống lý do: popup «QA-AUTOTEST cần lý do» có ô lý do=true (required=true), popup còn mở=true, thông báo ô «Please fill out this field.», toast «! Vui lòng nhập ghi chú cho thao tác này. Vâng», request không; bước sau đó B1. Lần 2 nhập «QA-AUTOTEST lý do»: request POST /admin/Petitions/Detail/{id}?handler=ExecuteTransition → 302 · POST /signalr-hubs/system-notification/negotiate?negotiateVersion=1 → 200, toast «không»; bước B2, «Giai đoạn» «MTTQ xã tiếp nhận và phân loại». Lịch sử có «QA-AUTOTEST lý do»: true.
- Bằng chứng: `results/quy-trinh/202610071649-xb/evidence/QT151/QT151__ly-do-trong.png` · `results/quy-trinh/202610071649-xb/evidence/QT151/QT151__co-ly-do.png` · `results/quy-trinh/202610071649-xb/evidence/QT151/QT151__lich-su-admin.png`

### QT152 — Hồ sơ tới bước đọc đúng trạng thái đã gán cho bước đó
- Passed: B2 «MTTQ xã tiếp nhận và phân loại»: Trạng thái hồ sơ NEW → CLASSIFIED_HDND. Xuất bản thử HTTP 200 (mức None), lịch sử 19 → 20, bản XB mới v6. Hồ sơ KN-20261007-EB2CD605: ban_tinh bấm «Gửi MTTQ phân loại» (B1_B2): request POST /admin/Petitions/Detail/{id}?handler=ExecuteTransition → 302 · POST /signalr-hubs/system-notification/negotiate?negotiateVersion=1 → 200. Admin đọc: bước B2, «Trạng thái» trên chi tiết «HĐND đã phân loại», API «HĐND đã phân loại» (CLASSIFIED_HDND).
- Bằng chứng: `results/quy-trinh/202610071649-xb/evidence/QT152/QT152__chi-tiet-admin.png`

### QT153 — Tắt cờ Hủy tiếp nhận ở B1 làm mất nút Hủy ở hồ sơ đang ở B1
- Passed: B1: tắt cờ «Hủy tiếp nhận». Xuất bản thử HTTP 200 (mức None), lịch sử 21 → 22, bản XB mới v6. Hồ sơ KN-20261007-E9416AB8 ở B1, ban_tinh mở chi tiết: nút mở popup Hủy tiếp nhận không có; các nút B1_B2:Gửi MTTQ phân loại; API availableActions của ban_tinh: B1_B2:Gửi MTTQ phân loại.
- Bằng chứng: `results/quy-trinh/202610071649-xb/evidence/QT153/QT153__chi-tiet-don-vi-giu.png`

### QT154 — Tắt cờ Công khai hồ sơ ở bước cuối: đơn vị đang giữ còn nút bật/tắt công khai không
- Blocked (SPEC): [PENDING Q-MTTQ-139] Đã quan sát: B4 «UBND xã tiếp nhận xử lý»: tắt cờ «Công khai hồ sơ». Xuất bản thử HTTP 200 (mức None), lịch sử 23 → 24, bản XB mới v6. Hồ sơ KN-20261007-6553F045 đưa tới B4 bằng tài khoản từng đơn vị giữ: B1_B2 ban_tinh HTTP 200 · B2_B3 mttq_xa_a HTTP 200 · B3_B4 hdnd_xa_a HTTP 200. Admin đọc: bước B4, đơn vị giữ «UBND Xã Đình Phong». ubnd_xa_a mở chi tiết: điều khiển công khai thấy được không có; API canManagePublicVisibility=false; các nút TRANSFER_PRIMARY:Chuyển xử lý chính, B4_B3_BACK:Quay lại phân loại HĐND, B4_B4E:Gửi đánh giá. Chờ đáp án, không chấm.
- Bằng chứng: `results/quy-trinh/202610071649-xb/evidence/QT154/QT154__chi-tiet-ubnd-xa.png`

### QT155 — SLA N ngày sinh «Hạn xử lý» tính từ lúc đơn vị nhận
- Blocked (SPEC): [PENDING Q-MTTQ-138] Đã quan sát: B1: tích Áp dụng SLA, Số ngày 3, Cảnh báo trước 1. Xuất bản thử HTTP 200 (mức None), lịch sử 25 → 26, bản XB mới v6. Hồ sơ KN-20261007-3017181E ở B1: «Hạn xử lý» trên chi tiết «10/10/2026»; API slaDueAt «2026-10-10T00:00:00Z», slaWarningBeforeDays «1»; đơn vị «Ban dân chủ MTTQ tỉnh Cao Bằng» nhận lúc «2026-10-07T09:50:39.784954Z», hạn của phân công «2026-10-10T00:00:00Z»; chênh hạn − lúc nhận = 62.2 giờ. Chờ đáp án, không chấm.
- Bằng chứng: `results/quy-trinh/202610071649-xb/evidence/QT155/QT155__chi-tiet-admin.png`

### QT156 — Gửi thẳng lệnh Hủy tiếp nhận cho hồ sơ ở B1 sau khi cờ Hủy đã tắt bị từ chối
- Passed: Trước xuất bản: ban_tinh hủy hồ sơ B KN-20261007-FD046BE5 lý do «QA-AUTOTEST» trên giao diện: request POST /admin/Petitions/Detail/{id}?handler=Cancel → 302; B sau đó «Đã hủy tiếp nhận». B1 tắt «Hủy tiếp nhận». Xuất bản thử HTTP 200 (mức None), lịch sử 27 → 28, bản XB mới v6. Hồ sơ A KN-20261007-6415EDEC (bước B1, nút của ban_tinh: B1_B2:Gửi MTTQ phân loại). Gửi thẳng POST /admin/Petitions/Detail/{A}?handler=Cancel bằng phiên ban_tinh, có token: HTTP 200, chuyển tới /admin/Petitions/Detail/{id}?handler=Cancel, nội dung «Chi ti&#x1EBF;t h&#x1ED3; s&#x1A1; &#xB7; KN-20261007-6415EDEC | L&#x1EAF;ng nghe d&#xE2;n n&#xF3;i :root { --lpx-logo: »; từ chối rõ=false. Admin đọc A: «Trạng thái» «Mới tiếp nhận» (NEW).
- Bằng chứng: `results/quy-trinh/202610071649-xb/evidence/QT156/QT156__huy-B-truoc-xb.png` · `results/quy-trinh/202610071649-xb/evidence/QT156/QT156__chi-tiet-A-admin.png`

### QT157 — Hồ sơ tạo trước khi xuất bản bám phiên bản nào
- Blocked (SPEC): [PENDING Q-MTTQ-123] Đã quan sát: Hồ sơ KN-20261007-120BEA61 tạo TRƯỚC xuất bản: «Giai đoạn» «Ban dân chủ giám sát và phản biện xã hội MTTQ tỉnh tiếp nhận, duyệt, biên soạn», bước B1, phiên bản QT 6.0, nút của ban_tinh B1_B2:Gửi MTTQ phân loại, CANCEL:Hủy tiếp nhận. Sau đó B2 đổi tên «QA-AUTOTEST B2 mới». Xuất bản thử HTTP 200 (mức None), lịch sử 29 → 30, bản XB mới v6. ban_tinh bấm «Gửi MTTQ phân loại»: request POST /admin/Petitions/Detail/{id}?handler=ExecuteTransition → 302 · POST /signalr-hubs/system-notification/negotiate?negotiateVersion=1 → 200. Admin đọc: bước B2, «Giai đoạn» trên chi tiết «QA-AUTOTEST B2 mới», API «QA-AUTOTEST B2 mới», phiên bản QT hồ sơ 6.0 (tên B2 bản cũ «MTTQ xã tiếp nhận và phân loại»). Chờ đáp án, không chấm.
- Bằng chứng: `results/quy-trinh/202610071649-xb/evidence/QT157/QT157__truoc-xb.png` · `results/quy-trinh/202610071649-xb/evidence/QT157/QT157__sau-chuyen-b2.png`

## Dọn dẹp (D-16 mục 3, D-01/D-02)
| Case | XB trước | XB thử | Trả nháp | Xuất bản lại | XB sau | Phiên bản mới trong lịch sử | Hồ sơ xoá mềm | Kết quả |
|---|---|---|---|---|---|---|---|---|
| QT148 | v6.0 | — | có | không cần | v6.0 | — | KN-20261007-C6D67594 ✓ | SẠCH |
| QT149 | v6.0 | v6.0 | có | có (None) | v6.0 | v6 (QA-AUTOTEST hoàn nguyên sau QT149 — nội dung về v6.0); v6 (QA-AUTOTEST QT149 202610071649-xb) | KN-20261007-BCF81D21 ✓ | SẠCH |
| QT150 | v6.0 | v6.0 | có | có (None) | v6.0 | v6 (QA-AUTOTEST QT150 202610071649-xb); v6 (QA-AUTOTEST hoàn nguyên sau QT149 — nội dung về v6.0) | KN-20261007-4C9F9F5C ✓ | SẠCH |
| QT151 | v6.0 | v6.0 | có | có (None) | v6.0 | v6 (QA-AUTOTEST QT150 202610071649-xb); v6 (QA-AUTOTEST hoàn nguyên sau QT149 — nội dung về v6.0) | KN-20261007-E60984CB ✓ | SẠCH |
| QT152 | v6.0 | v6.0 | có | có (None) | v6.0 | v6 (QA-AUTOTEST hoàn nguyên sau QT152 — nội dung về v6.0); v6 (QA-AUTOTEST hoàn nguyên sau QT149 — nội dung về v6.0) | KN-20261007-EB2CD605 ✓ | SẠCH |
| QT153 | v6.0 | v6.0 | có | có (None) | v6.0 | v6 (QA-AUTOTEST QT150 202610071649-xb); v6 (QA-AUTOTEST hoàn nguyên sau QT149 — nội dung về v6.0) | KN-20261007-E9416AB8 ✓ | SẠCH |
| QT154 | v6.0 | v6.0 | có | có (None) | v6.0 | v6 (QA-AUTOTEST QT150 202610071649-xb); v6 (QA-AUTOTEST hoàn nguyên sau QT149 — nội dung về v6.0) | KN-20261007-6553F045 ✓ | SẠCH |
| QT155 | v6.0 | v6.0 | có | có (None) | v6.0 | v6 (QA-AUTOTEST QT150 202610071649-xb); v6 (QA-AUTOTEST hoàn nguyên sau QT149 — nội dung về v6.0) | KN-20261007-3017181E ✓ | SẠCH |
| QT156 | v6.0 | v6.0 | có | có (None) | v6.0 | v6 (QA-AUTOTEST QT156 202610071649-xb); v6 (QA-AUTOTEST hoàn nguyên sau QT149 — nội dung về v6.0) | KN-20261007-FD046BE5 ✓, KN-20261007-6415EDEC ✓ | SẠCH |
| QT157 | v6.0 | v6.0 | có | có (None) | v6.0 | v6 (QA-AUTOTEST QT150 202610071649-xb); v6 (QA-AUTOTEST hoàn nguyên sau QT149 — nội dung về v6.0) | KN-20261007-120BEA61 ✓ | SẠCH |
