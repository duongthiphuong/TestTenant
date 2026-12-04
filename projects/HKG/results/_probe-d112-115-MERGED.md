# probe-d112-115 MERGED

| ID | Status | Cause | Actual |
|---|---|---|---|
| HKG_GME_49 | PASS |  | Lưu lần 1 «Cập nhật phiên họp thành công»; rename ok=true; Đóng ask «»; mở lại dòng: [QA-AUTOTEST GME_49 202612031916 GM.docx DOCX · 1 B · Tải lên] — giữ tên cũ=true, hiện tên mới=false (D-112: tên mới = FAIL). |
| HKG_GME_75 | PASS |  | Toast TV «Thêm vào thư mục cá nhân thành công» (folder=«Tài liệu của tôi»; opts=[Tài liệu của tôi / Tài liệu của tôi / QA-AUTOTEST TVT_SEC 202611261020 / QA-AUTOTEST TVT_SEC 202611261020 / QA-AUTOTEST TVT_SEC 20261203105 |
| HKG_GME_82 | OBSERVED |  | Không thấy icon toàn màn hình ở xem trước — không đo được comment/sửa fullscreen. Q-HKG-193 ghi nhận. |
| HKG_GME_83 | OBSERVED |  | D-01 OK tải nặng. Tệp 49494551 B (~47.2 MiB). Thời gian hiện trang đầu (giây): 1.4, 0.2, 0.7. Không chấm SLA tới Q-HKG-194. |
| HKG_GME_89 | PASS |  | Toast TV «Thêm vào thư mục cá nhân thành công» (folder=«Tài liệu của tôi»; opts=[Tài liệu của tôi / Tài liệu của tôi / QA-AUTOTEST TVT_SEC 202611261020 / QA-AUTOTEST TVT_SEC 202611261020 / QA-AUTOTEST TVT_SEC 20261203105 |
| HKG_GME_99 | OBSERVED |  | Đã chụp zoom 100/80/200 (cách: cdp/cdp). Font khối «"Be Vietnam Pro", system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans", "Liberation Sans", Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoj |
| HKG_GME_100 | OBSERVED |  | Tab →: INPUT#emailSubject[Thư mời tham dự phiên họp] → textbox#email-Content-id_rte-edit-view. Shift+Tab ←: textbox#email-Content-id_rte-edit-view → INPUT#emailSubject[Thư mời tham dự phiên họp] → BUTTON{Chọn mẫu Email}. |
| HKG_GME_103 | BLOCKED (GATE) | GATE | BLOCKED GATE — case yêu cầu «Lưu» khi «Gửi Email» Bật; Q-HKG-25 vẫn mở (chưa biết Lưu có gửi mail thật). D-113 chốt trim cho GME_103 nhưng không ủy quyền gửi mail → không Save với Email ON. |
| HKG_GME_104 | BLOCKED (GATE) | GATE | BLOCKED GATE — case yêu cầu «Lưu» khi «Gửi Email» Bật; Q-HKG-25 vẫn mở (chưa biết Lưu có gửi mail thật). D-113 chốt trim cho GME_103 nhưng không ủy quyền gửi mail → không Save với Email ON. |
| HKG_GME_105 | BLOCKED (GATE) | GATE | BLOCKED GATE — case yêu cầu «Lưu» khi «Gửi Email» Bật; Q-HKG-25 vẫn mở (chưa biết Lưu có gửi mail thật). D-113 chốt trim cho GME_103 nhưng không ủy quyền gửi mail → không Save với Email ON. |
| HKG_GME_108 | BLOCKED (GATE) | GATE | BLOCKED GATE — case yêu cầu «Lưu» khi «Gửi Email» Bật; Q-HKG-25 vẫn mở (chưa biết Lưu có gửi mail thật). D-113 chốt trim cho GME_103 nhưng không ủy quyền gửi mail → không Save với Email ON. |
| HKG_GME_111 | BLOCKED (GATE) | GATE | BLOCKED GATE — case yêu cầu «Lưu» khi «Gửi Email» Bật; Q-HKG-25 vẫn mở (chưa biết Lưu có gửi mail thật). D-113 chốt trim cho GME_103 nhưng không ủy quyền gửi mail → không Save với Email ON. |
| HKG_GME_112 | PASS |  | Ô tìm «» (trống=true); 6 mẫu; icon xem≈4 (0=UI có thể không có icon riêng). Mẫu: Mẫu email cơ bản Người tạo: admin Mẫu email 2 Người tạo: adm / Mẫu email cơ bản Người tạo: admin / Mẫu email cơ bản. |
| HKG_GME_114 | PASS |  | Trước: tiêu đề «QA-AUTOTEST GME_114 202612031938 Email» nội dung «»; sau Đóng: tiêu đề «QA-AUTOTEST GME_114 202612031938 Email» nội dung «» giữ=true; selected count=0. |
| HKG_GME_115 | PASS |  | A: tiêu đề «»…; sau sửa có marker; B: tiêu đề «Mời tham dự phiên họp QA-AUTOTEST GME_115 202612031938»; còn marker sửa=false; thay bằng B=true. |
| HKG_GME_116 | FAIL |  | Tiêu đề sau xóa «»; lỗi «không». |
| HKG_GME_117 | PASS |  | Tìm «Mẫu email cơ bản Người tạo: admin Mẫu email 2 Người tạo: adm» → 1 (trước 6); xóa ô → 6. |
| HKG_GME_118 | PASS |  | Từ «email» → 6; HOA «EMAIL» → 6. |
| HKG_GME_119 | PASS |  | Tìm «QA-AUTOTEST GME_119 202612031951 KHONGCO»: 1 dòng; empty=true; có chữ «Không tìm thấy mẫu email»=true. Slice: Chọn mẫu Email Không tìm thấy mẫu email Hủy Xác nhận |
| HKG_GME_120 | PASS |  | Keyword «  email  » (ô=«  email  ») → 6 mẫu (D-113 trim). Không ra = FAIL. |
| HKG_GME_121 | PASS |  | Lần lượt: %→ô«%» n=1 err=false; _→ô«_» n=1 err=false; </table>→ô«</table>» n=1 err=false. |
| HKG_GME_122 | PASS |  | Xem trước: popup «Xem trước Email GIẤY MỜI Về việc tham dự phiên họp/hội nghị [Tiêu đề] Kính gửi Ông/Bà: Nguyễn Văn A - Giám đốc Đơn vị A Nguyễn Văn B - Giám »; nghi tiêu đề đậm=true. |
| HKG_GME_123 | FAIL |  | Cách đóng: nútĐóng→đóng; X→còn; Esc→đóng; ngoài→đóng. |
| HKG_GME_128 | PASS |  | HTML có màu chữ=true; nền/đánh dấu=true. HTML: <p><span style="background-color: rgb(255, 255, 0);"><span style="color: rgb(255, 0, 0); text-decoration: inherit;">Do</span></span></p> |
| HKG_GME_133 | FAIL |  | Chèn được 0 ảnh (lần 1=0); sau Delete còn 0. HTML: <p><br></p> |
| HKG_GME_134 | BLOCKED (FEATURE) | FEATURE | Không thấy nút bảng (Bold (Ctrl+B) / Italic (Ctrl+I) / Underline (Ctrl+U) / Strikethrough (Ctrl+Shift+S) / Font Name / Font Size / Font Color / Background Color / Lower Case (Ctrl+Shift+L) / Upper Case (Ctrl+Shift+U) / C |
| HKG_GME_136 | PASS |  | Sau cắt/dán: có Doan1+Doan2=true; giữ đậm=true. Plain paste HTML slice: <p><br></p><p><span style="font-weight: 700; font-size: 17.3333px;">Doan1</span><span style="font-size: 17.3333px; font-weight: 700; background-colo |
| HKG_GME_137 | PASS |  | Dán HTML mô phỏng Word (bold+table+img) qua ClipboardItem: đậm=true bảng=true ảnh=true. (Không phải app Word thật — headless.) |
| HKG_GME_138 | PASS |  | Trước clear HTML có đậm/cỡ20: true; sau: mất đậm=true; fontSize computed=16px. GHI Q-HKG-197: cỡ sau xóa = 16px (spec 12 vs 13). HTML: <p><span style="font-size: 12pt;"><span style="font-family: &quot;Times New Roman&quo |