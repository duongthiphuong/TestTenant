## Sheet 20 · Thư viện tài liệu (`HKG_TVT_`)

Nguồn: **không có report spec của khách** cho màn này. Nguồn chính là khảo sát `results/survey-wave6-2026-10-08T11-42-46/BAO-CAO-KHAO-SAT.md` §5 (Observed, nhãn ghi `[Observed KS 2026-10-08]`) · D-15 · README dự án · tên UC trong «Module Họp Không Giấy.xlsx» (UC 13, 24, 32, 54, 128, 129 — chỉ có tên, không có quy tắc) · HDSD người dùng v2.4 mục III.7 «Tài liệu cá nhân» (eCabinet cũ) và III.3.12.3 · Figma `cuoc-hop-nhieu-noi-dung` (picker «Chọn tài liệu từ thư viện tài liệu»). HDSD quản trị v2.4 không có mục thư viện.
Quy tắc chấm của sheet: hành vi chỉ thấy ở khảo sát được dùng làm kỳ vọng Observed; **chỉ chấm Failed khi sai chính tả hoặc lỗi rõ ràng** (5xx, crash, mất dữ liệu, lộ dữ liệu cá nhân, chạy script). Quy tắc nghiệp vụ chưa ai chốt → câu hỏi mới trong `w6-q-tvt.json` + lá `[PENDING …]`, chấm phần còn lại theo sàn R-28.
Cổng 2 — QA ủy quyền theo D-30; cổng nghiệp vụ vẫn giữ (PENDING / Blocked), không log bug (H-02).
Dữ liệu: mỗi case tự tạo thư mục / tệp `QA-AUTOTEST <MÃ> <RUN_ID> …` trong «Thư viện cá nhân» (tệp lấy bản sao đổi tên từ `shared/upload-fixtures/data/` qua `FX_DOI`; tệp 50MB cần `PRE_50`), dọn ngay sau case bằng `DON_THU_VIEN` (đọc lại cả «Thư viện dùng chung»). Không đụng hai thư mục gốc và dữ liệu có sẵn.
Helper riêng của sheet: `tc-data/tvt-chung.js` (mở màn, vào thư viện, tạo thư mục, tải lên, chọn dòng, tìm, dọn). Nguồn TC: `tvt-a.js` (01–56) · `tvt-b.js` (57–107) · `tvt.js` gộp.

### Business rule

| Mã | Nội dung | Nguồn |
|---|---|---|
| BR-01 | Màn ở `/admin/document-library`, tiêu đề «Thư viện tài liệu»; menu trái có mục với admin_A, chu_tri, thanh_vien | Observed KS §5 · D-15 |
| BR-02 | Cây gốc «Thư viện văn bản» gồm hai nhánh «Thư viện cá nhân» · «Thư viện dùng chung»; lưới gốc có đúng 2 dòng kèm «Thời gian sửa đổi» dạng dd/mm/yyyy HH:mm | Observed KS §5 |
| BR-03 | Lưới cột «Tên tài liệu» · «Mô tả» · «Thời gian sửa đổi», ô tick đầu dòng; ô tìm «Tìm kiếm Thư viện văn bản» | Observed KS §5 |
| BR-04 | Vào thư mục bằng nhấp đúp dòng ở lưới; bấm mục ở cây trái không đổi đường dẫn (chưa rõ là lỗi hay thiết kế) | Observed KS §5 · Q-HKG-216 |
| BR-05 | Thư viện cá nhân «chỉ hiển thị với cá nhân đó» | HDSD người dùng v2.4 III.3.12.3, III.7 |
| BR-06 | Thanh công cụ không chọn dòng: Thư mục mới · Tải lên · Làm mới · Đưa vào thư viện chung · Duyệt · Hủy duyệt · Chia sẻ tài liệu · Chi tiết | Observed KS §5 |
| BR-07 | Thanh công cụ khi chọn 1 dòng: Xóa · Tải xuống · Đổi tên · Đưa vào thư viện chung · Duyệt · Hủy duyệt · Chia sẻ tài liệu | Observed KS §5 |
| BR-08 | Dialog tạo thư mục: tiêu đề «Thư mục», placeholder «Nhập tên thư mục của bạn», nút «Tạo»; tên trống → «Tên tệp hoặc thư mục không được để trống.» | Observed KS §5 |
| BR-09 | Tạo thư mục ở gốc «Thư viện văn bản» bị chặn: «Không thể tạo thư mục mới tại đây. Vui lòng chọn thư mục khác để tạo thư mục mới!» | Observed KS §5 |
| BR-10 | Ô chọn tệp nhận `.doc, .docx, .xls, .xlsx, .txt, .ppt, .pptx, .pdf, .jpg, .png, .jpeg, .mp4, .mp3, .zip`, chọn nhiều tệp (`multiple`); dialog «Tải lên tệp» | Observed KS §5 · Q-HKG-212 |
| BR-11 | Tải lên ở gốc → «Đã hủy tải lên tệp», không có request; tệp `.exe` → «Loại tệp không được phép» | Observed KS §5 · Q-HKG-216 |
| BR-12 | Tìm không có kết quả → «Không có kết quả» / «Thử với từ khóa khác»; màn kết quả có thêm cột «Đường dẫn» | Observed KS §5 |
| BR-13 | Thao tác thư viện đi qua `POST /api/DocumentLibrary/FileOperations` (Syncfusion FileManager), xác thực bằng `Authorization: Bearer` | Observed KS §5 |
| BR-14 | `thanh_vien` thấy cùng thanh công cụ với admin_A, kể cả «Duyệt» · «Hủy duyệt» — FAIL tiềm năng phân quyền | Observed KS §5, §7 #4 · Q-HKG-210 |
| BR-15 | Tệp từ tài liệu phiên «Thêm vào thư viện cá nhân» → «Thêm vào thư mục cá nhân thành công», vào Thư viện cá nhân › Thư mục gốc | HKG_TLP_14, HKG_TLP_120 (wave 4) |
| BR-16 | Form phiên chọn tài liệu từ thư viện qua picker «Chọn từ thư viện tài liệu» (Thư viện dùng chung / cá nhân / thư mục) | HKG_TLT_32 · Figma `cuoc-hop-nhieu-noi-dung` |
| BR-17 | Ngưỡng dung lượng tải lên của màn thư viện chưa ai ghi — chỉ ghi số đo, ⊘0 | Q-HKG-26 · learnings (K-01) |
| BR-18 | Đưa vào thư viện chung / Duyệt / Hủy duyệt, quyền trên dùng chung, giới hạn tải lên, quy tắc tên, xóa, tải xuống, tìm kiếm, chia sẻ, di chuyển — **chưa có nguồn** | Q-HKG-210 … Q-HKG-219 |

Bảng quyết định — thanh công cụ × dòng đang chọn (Observed, trừ cột chưa quan sát):

| Nút | Không chọn | Chọn 1 tệp | Chọn 2 tệp | Chọn 1 thư mục | Lá |
|---|---|---|---|---|---|
| Thư mục mới · Tải lên · Làm mới · Chi tiết | có | không | — | — | HKG_TVT_17, 18 |
| Xóa · Tải xuống · Đổi tên | không | có | ghi nhận «Đổi tên» | ghi nhận (Q-HKG-215) | HKG_TVT_18, 19 |
| Đưa vào thư viện chung · Duyệt · Hủy duyệt · Chia sẻ tài liệu | có | có | — | ghi nhận (Q-HKG-215) | HKG_TVT_17–19, 97 |

### Cây

{{TREE}}

### Ma trận kỹ thuật

{{TECH}}

### Bảng happy path

| Bước | Lá |
|---|---|
| admin_A mở menu «Thư viện tài liệu» | HKG_TVT_01 |
| Nhấp đúp «Thư viện cá nhân» | HKG_TVT_09 |
| Tạo thư mục QA | HKG_TVT_21 |
| Tải lên 1 PDF vào thư mục | HKG_TVT_38 |
| Tải xuống, so kích thước | HKG_TVT_57 |
| Đổi tên tệp | HKG_TVT_62 |
| Tìm theo tên | HKG_TVT_75 |
| Đưa vào thư viện chung | HKG_TVT_83 |
| Chia sẻ cho chu_tri | HKG_TVT_92 |
| Xóa tệp | HKG_TVT_69 |

### Ma trận control

| Control | Loại | Mục checklist đã phủ | Lá |
|---|---|---|---|
| Cây thư mục (trái) | Tree | mặc định · điều hướng · mở rộng / thu gọn · cập nhật khi tạo · tên đặc biệt / XSS | HKG_TVT_08, 10, 12, 28, 100 |
| Đường dẫn / lên cấp | Breadcrumb | hiện đủ cấp · quay lên · F5 / Back | HKG_TVT_11, 14 |
| Lưới tệp | Grid | mặc định · rỗng · sắp xếp · chọn 1 / nhiều · nhấp đúp · tên dài · thời gian · hai tab | HKG_TVT_08, 13, 15, 18, 53, 60, 74 |
| Thanh công cụ | Toolbar | bộ nút theo ngữ cảnh · chính tả · zoom · nút không chọn dòng | HKG_TVT_17–20, 97 |
| Dialog «Thư mục» | Dialog + textbox | mặc định · focus · Enter · trống · khoảng trắng · trim · ký tự đặc biệt · «/» · `..` · emoji · HOA-thường · trùng · dài · double-click · Esc / X / ngoài | HKG_TVT_21–37 |
| «Tải lên» + dialog «Tải lên tệp» | File upload | luồng chính · ở gốc · nhiều tệp · thư mục cấp 2 · từng đuôi accept · exe · hai đuôi · ngoài accept · đuôi hoa · giả nội dung · 0 byte · 50MB · lô lẫn · tên tiếng Việt · 255 ký tự · trùng · hủy giữa chừng · kéo thả · SVG | HKG_TVT_38–56, 102 |
| «Tải xuống» · «Chi tiết» | Button + popup | 1 tệp · nhiều tệp · thư mục · trường chi tiết · Mô tả | HKG_TVT_57–61 |
| Dialog «Đổi tên» | Dialog + textbox | luồng chính · thư mục · trống · trùng · đổi đuôi · giữ nguyên · thư mục gốc · XSS | HKG_TVT_62–68, 101 |
| «Xóa» + hộp xác nhận | Button + confirm | luồng chính · Hủy · nhiều tệp · thư mục rỗng · thư mục có tệp · hai tab | HKG_TVT_69–74 |
| Ô «Tìm kiếm Thư viện văn bản» | Search box | khớp đủ · phạm vi · không có kết quả · xóa từ khóa · HOA / không dấu · ký tự đặc biệt · wildcard · nhấp đúp kết quả · Làm mới | HKG_TVT_75–82 |
| «Đưa vào thư viện chung» · «Duyệt» · «Hủy duyệt» | Button + popup | luồng chính · người khác thấy · duyệt · hủy duyệt · sai trạng thái · sai quyền · API | HKG_TVT_83–88, 107 |
| «Chia sẻ tài liệu» | Button + popup | luồng chính · chưa chọn người nhận · người nhận thấy · người ngoài không thấy · quyền người nhận · thu hồi · không chọn dòng | HKG_TVT_92–97 |
| API `FileOperations` | API | đọc trái quyền · xóa trái quyền · path `../` · đổi đuôi ở thân | HKG_TVT_103–106 |

### Ranh giới với sheet khác

| Nội dung | Ở sheet khác | Sheet này |
|---|---|---|
| Tải lên vào thư viện rồi chọn ở form phiên «Chọn từ thư viện tài liệu» | HKG_TLT_32 | chỉ HKG_TVT_99 kiểm picker thấy đúng cây / tệp tạo ở màn thư viện |
| Xóa tệp gốc ở thư viện sau khi đã gắn vào phiên (Q-HKG-145) | HKG_TLT_35 | không lặp; HKG_TVT_98 kiểm chiều ngược (xóa bản ở thư viện, tài liệu phiên còn) |
| «Thêm vào thư viện cá nhân» từ màn chờ / phòng họp | HKG_TLP_14, HKG_TLP_120 | chỉ HKG_TVT_98 kiểm đầu nhận ở màn thư viện |
| Tài khoản không có quyền thư viện ở màn phiên | HKG_TLP_07, HKG_TLP_60 | HKG_TVT_05 kiểm menu và URL màn thư viện |
| Phòng họp, quyền phòng (wave 1) | sheet Phòng họp | không lặp |
| «Thêm vào thư viện cá nhân» ở giấy mời | sheet GME | không lặp |

### Đề xuất GỘP / BỎ

Đã áp theo D-30:
- GỘP «Chi tiết» với cột «Mô tả» → HKG_TVT_61.
- GỘP chọn 2 tệp (nút «Đổi tên») vào HKG_TVT_18.
- GỘP Enter trong dialog tạo thư mục vào HKG_TVT_22.
- GỘP xóa từ khóa tìm kiếm vào HKG_TVT_77.
- GỘP zoom 80% / 200% vào HKG_TVT_20.
- GỘP «chưa chọn người nhận» vào HKG_TVT_92.
- GỘP «Đổi tên» / «Xóa» thư mục gốc vào một lá quan sát HKG_TVT_68 (không xác nhận thao tác).
- BỎ đổi tên qua API (đã có xóa trái quyền HKG_TVT_104 và path traversal HKG_TVT_105 cùng endpoint).
- BỎ chia sẻ thư mục (nằm trong Q-HKG-218 — mở lại khi có câu trả lời).
- BỎ đưa cùng tệp vào thư viện chung lần hai (trùng tên đã phủ ở HKG_TVT_33, 54, 65; chờ Q-HKG-213).

### Ngoài phạm vi

- Quy tắc nghiệp vụ chính thức của thư viện: không có spec / report khách — mọi vế chưa có nguồn chờ Q-HKG-210 … 10.
- Popup «Đổi tên», «Chia sẻ tài liệu», «Đưa vào thư viện chung», «Duyệt», «Chi tiết» chưa quan sát được ở khảo sát; tạo thư mục / tải lên thành công cũng chưa quan sát — các lá phụ thuộc sẽ Blocked nếu thao tác dựng (HKG_TVT_21, 38) không chạy được.
- Tệp mp3 / mp4: bộ `shared/upload-fixtures` không có; HKG_TVT_43 cần chuẩn bị tay, thiếu → Blocked.
- Tài khoản chia quyền (không có quyền thư viện, chỉ xem dùng chung…): chưa có (Q-HKG-01, Q-HKG-167) → HKG_TVT_05 Blocked.
- Ngưỡng dung lượng / hạn mức (Q-HKG-26) và hiệu năng thư mục nhiều tệp: không tự chọn ngưỡng (K-01); không chạy tải nặng trên server dùng chung.
- Giao diện ứng dụng di động / eCabinet cũ (HDSD III.7) — chỉ dùng làm nguồn tham khảo tên chức năng.
