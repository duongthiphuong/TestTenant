# Jordan W6 · Giấy mời & Email (`HKG_GME_`) · 151 TC · điểm 5/10

| 🔴 | 🟡 | 🟢 |
|---|---|---|
| 2 | 20 | 9 |

> Nguồn đọc: `gme-a.js`, `gme-b.js`, `gme-chung.js`, `w6-plan-gme.js`, `w6-questions.json` (Q-HKG-188…198), blueprint W6, `decisions.md`, `pending/README.md`, `BAO-CAO-KHAO-SAT.md`, spec `[Test report - Meeting] Cấu hình phiên họp.xlsx` (sheet giấy mời / email, mã BMTPH_ và CHGES_). Chỉ đọc, không chạy gì trên hệ thật.
>
> Nhận xét chung: độ phủ control tốt (trình soạn, xem trước, tải lên, quyền API đều có case), case nào cũng có sàn chấm và có ⊘ đúng chỗ. Điểm kéo xuống: (1) helper dựng phiên khẳng định một điều khảo sát không ghi, lại lệch đường dựng phiên của blueprint, và lặp ở gần như mọi case; (2) chữ lỗi bắt buộc của «Tiêu đề email» sai so với spec; (3) số BMTPH/CHGES trích trong cột Kỳ vọng lệch có hệ thống so với spec và với chính cột Ref (khoảng 50 TC), khiến truy vết X-01 không dùng được; (4) một số PENDING khóa phần mà spec đã trả lời.

## Phát hiện

- **#1** 🔴 Helper `KHOI_KS` / `P` trong `gme-chung.js` (kéo theo gần như mọi case dùng `P`/`DUNG`, gồm HKG_GME_01…151 trừ các case API thuần) — câu «Form Sửa phiên Bản nháp không có hai khối này» là khẳng định **không có trong khảo sát** (khảo sát 2026-10-08 chỉ ghi «thấy hai khối ở form Cập nhật của phiên Công bố», không ghi đã mở form Sửa phiên Bản nháp) → vi phạm R-75 (chỉ ghi Observed thứ đã quan sát). Đồng thời chính HKG_GME_02 còn đang hỏi «form Sửa phiên Bản nháp có hai khối không», nên helper đã trả lời trước câu mà case gốc chưa đo. Ngoài ra đường dựng thay thế «Gửi Duyệt → `quan_ly` Công bố, cần HKG_VDP_08 PASS» lệch blueprint §1 («Công bố thẳng (D-25), form wave 2 hoặc `POST /api/meeting-config/create-and-approve-publish`»), kéo thêm phụ thuộc vào `quan_ly` và VDP_08 không cần thiết. KV HKG_GME_02 còn để lộ tên biến nội bộ «các case dùng KHOI_KS». → Thay `KHOI_KS` bằng: «- Tiên quyết: HKG_GME_02 đã chạy. Phiên dựng theo blueprint §1: admin tạo phiên rồi bấm «Công bố» thẳng (D-25), hoặc `POST /api/meeting-config/create-and-approve-publish`. Form «Cập nhật phiên họp» không có khối «Giấy mời» / «Cấu hình gửi Email» → case Blocked, không Failed (R-55, R-75).» `DUNG` mặc định dựng phiên Công bố theo đường đó; bỏ `DUNG_CB` qua `quan_ly`. HKG_GME_02 thành case gốc: Bước «Admin tạo phiên Bản nháp → Sửa → ghi nhận có/không có hai khối; sau đó Công bố thẳng (D-25) → Sửa → ghi nhận có/không có hai khối». KV: «Ghi nhận (Observed) cho cả hai trạng thái; phiên Công bố không có hai khối → Failed và mọi case sheet 08 Blocked (R-55/R-79)». Bỏ chữ «KHOI_KS» khỏi KV.

- **#2** 🔴 HKG_GME_102, HKG_GME_116 — KV kỳ vọng chữ lỗi «Vui lòng không bỏ trống trường này», nhưng spec ghi rõ CHGES_16 «Vui lòng không bỏ trống trường tiêu đề!», CHGES_27/33/35 «Vui lòng không bỏ trống trường tiêu đề». Chấm theo chữ không có trong spec là tự đặt kỳ vọng. → KV HKG_GME_102: «Dưới «Tiêu đề email» hiện «Vui lòng không bỏ trống trường tiêu đề!» (CHGES_16); không Lưu được phiên. Chữ khác → chép nguyên văn, Failed theo CHGES_16». KV HKG_GME_116: «Xóa mẫu đã chọn → «Tiêu đề email» trống và hiện «Vui lòng không bỏ trống trường tiêu đề» (CHGES_33, CHGES_35)».

- **#3** 🟡 HKG_GME_25, HKG_GME_27, HKG_GME_43 + Q-HKG-190 — PENDING Q-HKG-190 hỏi «những trường nào được điền… (BMTPH_72–73 không liệt kê)», nhưng spec BMTPH_53/54 liệt kê nguyên văn trường tự động: «Thời gian bắt đầu, Thời gian kết thúc, Chủ trì, Thư ký, Tất cả nội dung họp», và BMTPH_72 dẫn lại. PENDING đang khóa phần spec đã trả lời (lặp R-28/R-58). HKG_GME_27 còn liệt kê sai trường («tiêu đề, ngày giờ, địa điểm, chủ trì, thành phần»). → KV HKG_GME_25/27/43: «Giấy mời có đủ Thời gian bắt đầu, Thời gian kết thúc, Chủ trì, Thư ký, nội dung họp khớp đúng giá trị của phiên vừa dựng (BMTPH_53, BMTPH_54, BMTPH_72); thiếu hoặc sai một trường → Failed. Trường khác (tiêu đề, địa điểm…) có điền hay không → ghi nhận (Observed), không chấm.» Thu hẹp Q-HKG-190 thành: «Ngoài 5 trường BMTPH_53 liệt kê, tiêu đề / địa điểm / thành phần có được điền vào giấy mời không? Định dạng ngày giờ khi điền là gì?» — Cần: BA.

- **#4** 🟡 Truy vết X-01, khoảng 50 TC — số BMTPH/CHGES trích trong cột Kỳ vọng lệch có hệ thống so với spec và với cột Ref của chính case (Ref thì đúng spec, KV thì lệch). Ví dụ HKG_GME_42: Ref BMTPH_71 (sửa giấy mời thành công) nhưng KV ghi «BMTPH_58» (spec 58 là tiêu đề màn «Cập nhật giấy mời họp»); HKG_GME_52: Ref BMTPH_110, KV «BMTPH_62»; HKG_GME_102: Ref CHGES_15–16, KV «CHGES_18». → Thay số trong KV bằng số ở cột Ref của cùng case (đã đối chiếu spec): GME_11 6→5 · GME_14 44→39 · GME_16 45→40 · GME_19 48→43–44 · GME_20 49→45–46 · GME_22 44–49→39 · GME_23 52→49 · GME_24 51→39 · GME_26 53→50 · GME_29 54→55–56 · GME_40 57→58 · GME_42 58→71 · GME_43 50→69, 72 · GME_44 59→74 · GME_46 57→75 · GME_52 62→110 · GME_54 62→78–79 · GME_62/63 64→80 · GME_64 66→81, 108 · GME_65 68→109 · GME_72 65→110 · GME_73 69–71→111 · GME_77 83→84 · GME_78 84–86→85–89 · GME_79 87–92→91 · GME_81 94–96→100–104 · GME_84 100→33 · GME_85 101→34 · GME_86 102→36–37 · GME_87 103→37 (xem #14) · GME_97 CHGES_1–2→2 · GME_102 18→15–16 · GME_105 20→24 · GME_112 23–25→2, 6–7 · GME_113 26–27→29 · GME_114 28→31 · GME_115 29→32, 34, 36 · GME_116 30→33, 35 · GME_117 32→37 · GME_118 33–34→9, 38 · GME_119 35→39 · GME_120 36–38→8, 11–13 · GME_121 39→10 · GME_122 40–41→40 · GME_124 44–50→44, 47, 50 · GME_125 51–58→45–46 · GME_126 59–66→47–52 · GME_127 67–78→53–70 · GME_128 79–86→122–127 · GME_129 87–96→71–95 · GME_130 97–104→100–105 · GME_131 105–110→106–111 · GME_132 111–112→96–99 · GME_133 113–118→112–113, 117–118 · GME_134 114→114–116 · GME_135 119–124→119–121 · GME_136 125–130→128–130, 133–138 · GME_139 133–140→139–146 · GME_140 141–146→147–148. Bảng BR của blueprint và mục «Đã gộp» cũng trích «BMTPH_62» cho danh sách đuôi → đổi thành BMTPH_78–79.

- **#5** 🟡 `w6-questions.json` — Q-HKG-189 trích «spec BMTPH_62» (đúng là BMTPH_78–79); Q-HKG-192 trích «BMTPH_54, 102» làm căn cứ «thêm/xóa có hiệu lực khi Lưu» (đúng là BMTPH_34–37 cho xóa, BMTPH_55–56 cho thêm); Q-HKG-194 hỏi ngưỡng cho «PDF 10MB» trong khi BMTPH_105 nói tệp 45–50MB (#4310); Q-HKG-188 nói Bookmark / Table of Contents / Find / Xuất là «công cụ ngoài spec», nhưng BMTPH_39 liệt kê đủ «Đánh dấu trang, Mục lục, Icon Tìm kiếm, Tải xuống, Tải xuống PDF». → Q-HKG-188: «Trình soạn giấy mời hiện nhãn tiếng Anh (Open, Undo, Redo, Image, Table, Link, Bookmark, Table of Contents, Find) và «Xuất» / «Xuất PDF», trong khi BMTPH_39 dùng nhãn tiếng Việt (Mở, Hoàn tác, Làm lại, Hình ảnh, Bảng, Liên kết, Đánh dấu trang, Mục lục, Tìm kiếm, Tải xuống, Tải xuống PDF). Phải Việt hóa theo BMTPH_39, hay chấp nhận nhãn thư viện và sửa spec?» · Q-HKG-189: thay «BMTPH_62» → «BMTPH_78–79». · Q-HKG-192: thay «(giống thêm / xóa giấy mời — BMTPH_54, 102)» → «(giống thêm / xóa giấy mời — BMTPH_55–56, BMTPH_34–37)». · Q-HKG-194: «BMTPH_105 (#4310) yêu cầu mở / xem tệp 45–50MB không giật lag nhưng không ghi ngưỡng. Ngưỡng thời gian hiện trang đầu cho tệp 45–50MB (và điều kiện mạng đo) là bao nhiêu giây?»

- **#6** 🟡 Helper `KHONG_LUU` và HKG_GME_102 (cùng các case có câu «tránh gửi mail thật») — dẫn Q-HKG-91 cho chủ đề «Lưu khi Bật có gửi mail thật không», nhưng Q-HKG-91 trong `pending/README.md` là «“Gửi Email” mặc định Bật chặn Lưu phiên» (mặc định Bật hay Tắt). Chủ đề gửi mail thuộc nhóm Q-HKG-22–25 (thông báo / mail). → Chỗ nói về việc có phát mail thật: dẫn Q-HKG-25. Chỉ giữ Q-HKG-91 ở case kiểm mặc định Bật/Tắt của công tắc (HKG_GME_97).

- **#7** 🟡 HKG_GME_73 — PENDING Q-HKG-145 cho câu «thư viện nào được chọn (cá nhân / dùng chung)», nhưng Q-HKG-145 hỏi «sao chép hay liên kết», còn spec BMTPH_111 ghi rõ «Tải từ thư viện cá nhân». → KV: «Popup chọn tài liệu mở «Thư viện cá nhân» (BMTPH_111); chọn tệp → tệp hiện ở «File chờ xác nhận». Popup có cả «Thư viện dùng chung» → ghi nhận (Observed)». Giữ PENDING Q-HKG-145 chỉ cho vế «xóa tệp gốc ở thư viện thì giấy mời còn không».

- **#8** 🟡 HKG_GME_03 — case quyền mới kiểm «thanh_vien không thấy nút Sửa», thiếu vế mở thẳng form Sửa bằng URL / route. → Thêm bước: «Đăng nhập thanh_vien, dán URL form Cập nhật phiên (lấy từ cửa sổ admin) vào thanh địa chỉ». KV thêm: «Không mở được form (chuyển trang, báo không có quyền hoặc 403); mở được và thấy khối «Giấy mời» → Failed».

- **#9** 🟡 HKG_GME_06 — kiểm «mở URL giấy mời ở cửa sổ ẩn danh → không xem được» mà không có đối chứng: nếu URL lấy sai hoặc cần Bearer/blob thì kết quả «không xem được» cũng xảy ra (R-59). → Thêm bước trước: «Mở URL_GM ở cửa sổ admin đang đăng nhập → xem được nội dung giấy mời». KV: «Admin xem được (đối chứng); ẩn danh không xem được. Admin cũng không xem được → Blocked (URL sai), không Passed».

- **#10** 🟡 HKG_GME_47 — KV có câu chấm «Xem vẫn nội dung cũ» nhưng không có bước nào mở xem lại sau thao tác (R-45: mỗi KV phải ứng với một bước). → Thêm bước cuối: «Bấm «Xem» giấy mời vừa thao tác» và gắn KV vào bước đó.

- **#11** 🟡 HKG_GME_57 — KV vừa chấm «Nhận .xls → Failed (UI và spec đều không có xls)» vừa gắn PENDING Q-HKG-189 «xls có định cho phép không»: chấm Failed cho phần đang hỏi là mâu thuẫn (R-28), lại có lỗi chính tả «có định». → KV: «Chặn .xls, có toast và không có dòng ở «File chờ xác nhận» (BMTPH_78–79, danh sách không có xls). Nhận .xls → ghi nhận (Observed) chờ Q-HKG-189, không Failed.» Sửa «có định» → «có được».

- **#12** 🟡 HKG_GME_80 — KV7 chấm nút chuyển tệp nhưng không chấm hành vi vòng mà spec đã ghi: BMTPH_93 «bấm < ở tệp đầu → tệp cuối», BMTPH_94 «bấm > ở tệp cuối → tệp đầu», BMTPH_95 «chỉ 1 tệp thì không có < >». → Thêm bước «Ở tệp đầu bấm <; ở tệp cuối bấm >». KV: «< ở tệp đầu chuyển tới tệp cuối; > ở tệp cuối chuyển về tệp đầu (BMTPH_93–94)». Thêm bước với phiên chỉ có 1 giấy mời: «không có nút < > (BMTPH_95)».

- **#13** 🟡 HKG_GME_83 — dùng PDF 10MB, trong khi spec BMTPH_105 (#4310) nói tệp 45–50MB. → Dữ liệu: tệp 45–50MB (dữ liệu thăm dò tổng hợp, sinh ra). Tiên quyết: «Có đồng ý chạy case tải nặng trên server dùng chung (AGENTS.md)». KV: «Đo và ghi số giây tới khi hiện trang đầu; không chấm Đạt/Không đạt tới khi chốt Q-HKG-194 (K-01). Treo trang, trắng trang hoặc 5xx → Failed.»

- **#14** 🟡 HKG_GME_87 — Ref BMTPH_35 (xóa rồi tải lại trang → còn), nhưng bước là «Xóa → popup → Hủy». → Ref: BMTPH_37. Trường hợp BMTPH_35 chưa có case → xem TC phát sinh #32.

- **#15** 🟡 HKG_GME_96 — case «thanh_vien không thấy nút sửa / xóa giấy mời» chỉ khẳng định vế phủ định; khảo sát ghi màn chờ của thanh_vien lần mở thứ hai rỗng, nên «không thấy nút» có thể chỉ do trang trống (lặp R-59). → KV5: «thanh_vien thấy mục giấy mời của phiên và bấm «Xem» mở được nội dung (đối chứng); không có nút Sửa / Xóa. Màn rỗng, không có mục giấy mời → Blocked (kèm ảnh), không Passed.»

- **#16** 🟡 HKG_GME_114 — Ref CHGES_31 (chọn mẫu → «Đóng» sidebar → bỏ chọn, nội dung không đổ ra) nhưng bước và KV kiểm việc chọn mẫu rồi «Xác nhận» (đó là CHGES_29). → Hoặc đổi Ref thành CHGES_29, hoặc đổi bước theo CHGES_31: «Mở sidebar mẫu → chọn mẫu → bấm «Đóng»». KV: «Mẫu bị bỏ chọn; Tiêu đề / nội dung email không đổi.» Nếu giữ hướng CHGES_29 thì case CHGES_31 → TC phát sinh #30.

- **#17** 🟡 HKG_GME_143 — KV chấm thẻ `<script>` trong Tiêu đề email theo hướng «hiện dạng chữ», trong khi spec CHGES_21 ghi «thẻ <script> → báo lỗi và từ chối; <b> → hiện văn bản thường». Ref đang trỏ chỗ khác. → Ref: CHGES_21. KV: «Nhập `<script>alert(1)</script>` → báo lỗi, không Lưu được (CHGES_21); không bật hộp alert. Nhập `<b>abc</b>` → hiện «abc» dạng văn bản thường, không in đậm. Chữ lỗi → chép nguyên văn.»

- **#18** 🟡 HKG_GME_146 — API tải giấy mời trái quyền: KV8 chấm «4xx, kỳ vọng 403, không 2xx» nhưng thiếu nhánh 2xx không có nội dung tệp (lặp R-81). → KV8 thêm: «2xx có thân là nội dung tệp → Failed (lộ dữ liệu); 2xx thân rỗng hoặc JSON báo lỗi → ghi nhận, Failed vì sai mã (kỳ vọng 403).»

- **#19** 🟢 Helper `CHAN` dùng ở HKG_GME_55 — chữ «chữ khác → chép, so ở HKG_GME_55» khiến HKG_GME_55 tự so với chính nó. → Trong HKG_GME_55 thay bằng «chữ khác → chép nguyên văn, đây là mốc chữ toast cho các case chặn đuôi khác».

- **#20** 🟢 HKG_GME_13, HKG_GME_17 — câu sàn chấm «không 5xx, không trắng trang, không stack trace» lặp hai lần trong cùng KV (helper + viết tay). → Giữ một lần ở KV cuối.

- **#21** 🟢 Câu dọn dữ liệu dùng placeholder `<MA>` thay vì `<MÃ>` như các sheet khác (tiếng Việt có dấu). → Đổi `<MA>` → `<MÃ>`.

- **#22** 🟢 HKG_GME_99, HKG_GME_112 — trích QLPLYK_4 / MPLYK_3 (spec phiếu lấy ý kiến) làm căn cứ cho khối email. → Thay bằng CHGES_2 (giá trị mặc định) và CHGES_6–7 (tìm mẫu).

- **#23** 🟢 HKG_GME_63 — tiên quyết ghi «không chấm» nhưng KV kết bằng «→ Failed». → Bỏ «không chấm» khỏi tiên quyết, hoặc đổi KV thành «ghi nhận (Observed)».

- **#24** 🟢 Q-HKG-188…198 mới chỉ có trong bảng blueprint và `w6-questions.json`, chưa có tiêu đề trong `pending/README.md`, nên các case dẫn PENDING chưa có đích tra ngược (K-03). → Khi đẩy câu hỏi, tạo mục `### Q-HKG-188 · …` … `### Q-HKG-198 · …` với `Điền vào:` lấy từ trường `dien`, áp dụng nội dung đã sửa ở #3 và #5.

- **#25** 🟢 HKG_GME_88 — «Thêm vào thư viện lần hai cùng tệp» dẫn Q-HKG-137 (tải tệp trùng tên ở form phiên); trùng tên trong thư viện là Q-HKG-213 vế (d). → Đổi PENDING thành Q-HKG-213.

## Cần nghiệp vụ quyết (không có nội dung thay thế được — chuyển pending/)

- **#26** CHGES_60 ghi phím tắt Ctrl+L cho in nghiêng (thông thường Ctrl+L là căn trái, Ctrl+I là in nghiêng). HKG_GME_126 đang chấm theo spec. → Câu hỏi: «Ctrl+L trong trình soạn nội dung email là in nghiêng (đúng CHGES_60) hay căn trái (CHGES_60 viết nhầm)?» — Cần: BA.

- **#27** BMTPH_91 liệt kê định dạng xem được gồm cả xls, webp, svg, ppt, nhưng danh sách tải lên BMTPH_78–79 và BMTPH_110 không có các đuôi này (riêng ppt có ghi chú «đổi ppt sang pptx» ở #3027). HKG_GME_79 đang chấm theo BMTPH_91. → Câu hỏi: «Nếu giấy mời không tải lên được xls / webp / svg / ppt thì BMTPH_91 lấy các đuôi đó ở đâu ra (tệp cũ, tệp đồng bộ)? Có bỏ chúng khỏi BMTPH_91 không?» — Cần: BA. Có thể gộp vào Q-HKG-189.

- **#28** BMTPH_58 ghi trình soạn sửa («Cập nhật giấy mời họp») có nút «Đồng bộ», còn BMTPH_68/69 và UI ghi «Cập nhật thông tin». HKG_GME_40/41 chấm theo «Cập nhật thông tin». → Câu hỏi: «“Đồng bộ” ở BMTPH_58 là tên cũ của “Cập nhật thông tin”, hay là một nút khác chưa có trên UI?» — Cần: BA.

- **#29** Số BMTPH/CHGES trong cột Kỳ vọng (#4) có vẻ được đánh theo một bản spec khác với bản xlsx hiện có trong `docs/`. → Câu hỏi: «Blueprint W6 sheet 08 lấy số từ bản spec nào? Nếu có bản mới hơn thì đưa vào `docs/` để đối chiếu, nếu không thì sửa KV theo #4.» — Cần: QA viết blueprint.

## TC phát sinh (ngoài blueprint)

- **#30** 🟡 Chọn mẫu email rồi «Đóng» sidebar — spec CHGES_31 có nhưng chưa case nào kiểm (HKG_GME_114 trích nhầm, xem #16). Bước: Bật «Gửi Email» → mở sidebar mẫu → chọn một mẫu → bấm «Đóng». Kỳ vọng: mẫu bị bỏ chọn; Tiêu đề và nội dung email không đổi. Priority đề xuất: P2.

- **#31** 🟢 Chèn icon trong nội dung email — CHGES_117–118, không có trong `gme*.js`. Bước: trong trình soạn nội dung email bấm nút chèn icon → chọn một icon. Kỳ vọng: icon hiện tại vị trí con trỏ; xem trước email (CHGES_40) thấy icon. Priority đề xuất: P3.

- **#32** 🟡 Thêm / xóa giấy mời rồi F5 khi chưa Lưu phiên — BMTPH_35 (xóa → tải lại → còn) và BMTPH_56 (tạo → tải lại → không lưu) chưa có case; HKG_GME_29 chỉ kiểm «Đóng». Bước: (a) xóa một giấy mời đã có → Xóa ở popup → F5 → mở lại form; (b) tạo giấy mời mới từ biểu mẫu → F5 → mở lại form. Kỳ vọng: (a) giấy mời đã xóa vẫn còn; (b) giấy mời vừa tạo không có. Gắn PENDING Q-HKG-55 cho hành vi F5 của chính form (hỏi rời trang hay không), không cho phần dữ liệu. Priority đề xuất: P2.

- **#33** 🟡 Đổi thông tin phiên rồi «Cập nhật thông tin» trên giấy mời đã có — BMTPH_73, chưa có case (HKG_GME_43 chỉ đổi biểu mẫu). Bước: phiên đã có giấy mời tạo từ biểu mẫu → sửa Thời gian bắt đầu và Chủ trì của phiên → Lưu → mở trình soạn sửa giấy mời → «Cập nhật thông tin» → Xác nhận. Kỳ vọng: Thời gian bắt đầu và Chủ trì trong giấy mời đổi theo giá trị mới (BMTPH_73); giá trị cũ còn → Failed. Priority đề xuất: P2.

- **#34** 🟡 thanh_vien mở thẳng form Sửa phiên bằng URL — nếu QA không gộp vào HKG_GME_03 (#8). Bước và kỳ vọng như #8. Priority đề xuất: P1 (quyền).

- **#35** 🟢 Sửa nội dung sau khi chọn mẫu email rồi mở lại sidebar — CHGES_34. Bước: chọn mẫu → Xác nhận → sửa nội dung email → mở lại sidebar mẫu. Kỳ vọng: mẫu đã bị bỏ chọn trong sidebar (CHGES_34); nội dung đã sửa giữ nguyên. Priority đề xuất: P3.
