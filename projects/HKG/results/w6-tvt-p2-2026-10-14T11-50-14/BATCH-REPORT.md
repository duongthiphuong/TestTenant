# Báo cáo kiểm thử — HKG wave 6 (w6-tvt-p2)

## Dấu vân tay môi trường
- URL đã bắn vào: https://hopkhonggiay.ddns.net
- Commit / phiên bản: bddf120 · bundle app-DGInWKRp.js   | Tài khoản: admin_A, chu_tri, thanh_vien
- Thời điểm: 2026-10-14T11:50:14.986Z → 2026-10-14T12:10:36.023Z

- Run ID: 202610141850 | Môi trường: stag
- Tiến độ: 9 case · PASS 7 · FAIL 2 · BLOCKED 0 · INVALIDATED 0 · NOT-RUN 0
- Cổng dụng cụ đo: ĐẠT — 2 dòng gốc, cây «Thư viện văn bản», fixture có  ·  Vệ sinh dữ liệu: SẠCH

## FAIL
### HKG_TVT_24 — Tạo thư mục cấp 2 trong thư mục QA → nằm đúng trong thư mục cha, không hiện ở cấp Thư viện cá nhân
- Priority: P2 · nhãn: Potential Failure — chưa phân loại
- Thực tế: TM-Con: «QA-AUTOTEST TVT_24 202610141850 TM-Con 14/10/2026 18:52» (thời gian ≈ hiện tại = true); ở cấp cha: có TM = false, KHÔNG có TM-Con = false; trong TM có TM-Con = false.
- Bằng chứng: evidence/HKG_TVT_24/HKG_TVT_24__buoc3-cap-cha.png · evidence/HKG_TVT_24/HKG_TVT_24__buoc4-trong-TM.png
- Dọn: Tài liệu của tôi: còn 0 dòng «QA-AUTOTEST TVT_24 202610141850…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_27 — Tên thư mục có 2 khoảng trắng đầu và cuối → ghi nhận tên lưu có cắt khoảng trắng
- Priority: P3 · nhãn: Requirement Unclear — TC bước 1 «Tạo được» xung đột thông báo của hệ thống («không được kết thúc bằng … khoảng trắng»); chờ Q-HKG-213
- Thực tế: Tạo tên có 2 dấu cách đầu/cuối: KHÔNG tạo được. Toast «Tên tệp hoặc thư mục " QA-AUTOTEST TVT_27 202610141850 TM " chứa các ký tự không hợp lệ. Vui lòng sử dụng tên khác. Tên tệp hoặc thư mục hợp lệ không được kết thúc bằng dấu chấm hoặc khoảng trắng và không chứa bất kỳ ký tự sau đây: \ /: *? "<> |»; dialog «Thư mục Tên tệp hoặc thư mục " QA-AUTOTEST TVT_27 202610141850 TM " chứa các ký tự không hợp lệ. Vui lòng sử dụng tên khác. Tên tệp hoặc thư mục hợp lệ không được kết thúc bằng dấu chấm hoặc khoảng trắng và không chứa bấ». Không có dòng ở lưới. [PENDING Q-HKG-213 phần cắt khoảng trắng].
- Bằng chứng: evidence/HKG_TVT_27/HKG_TVT_27__buoc1-sau-tao.png
- Dọn: Tài liệu của tôi: còn 0 dòng «QA-AUTOTEST TVT_27 202610141850…» sau dọn (đọc lại bằng duyệt lưới)

## PASS
### HKG_TVT_22 — Mặc định dialog «Thư mục»: ô trống placeholder «Nhập tên thư mục của bạn», nút «Tạo», focus ở ô; Enter trong ô → ghi nhận
- Priority: P2
- Thực tế: Tiêu đề «Thư mục»; placeholder «Nhập tên thư mục của bạn»; giá trị đầu «»; nút [Tạo]; có X = true; focus ở INPUT; gõ «a» (không bấm chuột) → ô = «a». Enter trong ô: dialog đóng, thư mục ĐÃ được tạo (ghi nhận, không chấm).
- Bằng chứng: evidence/HKG_TVT_22/HKG_TVT_22__buoc2-dialog.png · evidence/HKG_TVT_22/HKG_TVT_22__buoc4-sau-Enter.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_22 202610141850…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_26 — Tên thư mục chỉ 3 dấu cách → ghi nhận chặn như trống hay tạo được
- Priority: P2
- Thực tế: Trước 0 dòng; tạo tên 3 dấu cách: toast «Tên tệp hoặc thư mục " " chứa các ký tự không hợp lệ. Vui lòng sử dụng tên khác. Tên tệp hoặc thư mục hợp lệ không được kết thúc bằng dấu chấm hoặc khoảng trắng và không chứa bất kỳ ký tự sau đây: \ /: *? "<> |», dialog «Thư mục Tên tệp hoặc thư mục " " chứa các ký tự không hợp lệ. Vui lòng sử dụng tên khác. Tên tệp hoặc thư mục hợp lệ không được kết thúc bằng dấu chấm hoặc khoảng trắng và không chứa bất kỳ ký tự sau đây: \ /: *? "<> | T»; sau: 0 dòng — không có dòng mới. [PENDING Q-HKG-213: chặn như tên trống hay tạo được — chỉ chép].
- Bằng chứng: evidence/HKG_TVT_26/HKG_TVT_26__buoc3-sau-tao-3-dau-cach.png
- Dọn: Tài liệu của tôi: còn 0 dòng «QA-AUTOTEST TVT_26 202610141850…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_28 — Tên thư mục có dấu và ký tự đặc biệt «Biên bản #1 (Đợt 2) & ‘ý kiến’» → hiện đúng từng ký tự ở lưới, cây, đường dẫn
- Priority: P2
- Thực tế: Dòng lưới «QA-AUTOTEST TVT_28 202610141850 Biên bản #1 (Đợt 2) & ‘ý kiến’ 14/10/2026 18:59» (đúng từng ký tự, không thành thực thể HTML = true); đường dẫn «»; nút cây «QA-AUTOTEST TVT_28 202610141850 Biên bản #1 (Đợt 2) & ‘ý kiến’».
- Bằng chứng: evidence/HKG_TVT_28/HKG_TVT_28__buoc1-sau-tao.png · evidence/HKG_TVT_28/HKG_TVT_28__buoc3-cay.png
- Dọn: Tài liệu của tôi: còn 0 dòng «QA-AUTOTEST TVT_28 202610141850…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_29 — Tên thư mục chứa «/» (`… A/B`) → không sinh thư mục lồng A › B; ghi nhận chặn / báo
- Priority: P2
- Thực tế: Tạo «…A/B»: toast «Tên tệp hoặc thư mục "QA-AUTOTEST TVT_29 202610141850 A/B" chứa các ký tự không hợp lệ. Vui lòng sử dụng tên khác. Tên tệp hoặc thư mục hợp lệ không được kết thúc bằng dấu chấm hoặc khoảng trắng và không chứa bất kỳ ký tự sau đây: \ /: *? "<> |», dialog «Thư mục Tên tệp hoặc thư mục "QA-AUTOTEST TVT_29 202610141850 A/B" chứa các ký tự không hợp lệ. Vui lòng sử dụng tên khác. Tên tệp hoặc thư mục hợp lệ không được kết thúc bằng dấu chấm hoặc khoảng trắng và không chứa bất»; dòng mới: [không có]; thư mục «A» chứa «B» (tên bị hiểu thành đường dẫn) = false. [PENDING Q-HKG-213: chặn/báo/thay «/» — chỉ chép].
- Bằng chứng: evidence/HKG_TVT_29/HKG_TVT_29__buoc2-sau-tao.png
- Dọn: Tài liệu của tôi: còn 0 dòng «QA-AUTOTEST TVT_29 202610141850…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_30 — Tên thư mục chứa `: * ? " < > |` → ghi nhận chặn / báo, không 5xx
- Priority: P2
- Thực tế: Toast «Tên tệp hoặc thư mục "QA-AUTOTEST TVT_30 202610141850 a:b*c?d"e<f>g|h" chứa các ký tự không hợp lệ. Vui lòng sử dụng tên khác. Tên tệp hoặc thư mục hợp lệ không được kết thúc bằng dấu chấm hoặc khoảng trắng và không chứa bất kỳ ký tự sau đây: \ /: *? "<> |»; dialog «Thư mục Tên tệp hoặc thư mục "QA-AUTOTEST TVT_30 202610141850 a:b*c?d"e<f>g|h" chứa các ký tự không hợp lệ. Vui lòng sử dụng tên khác. Tên tệp hoặc thư mục hợp lệ không được kết thúc bằng dấu chấm hoặc khoảng trắng và kh»; dòng mới: [không có]. [PENDING Q-HKG-213: chặn / tạo được — chỉ chép].
- Bằng chứng: evidence/HKG_TVT_30/HKG_TVT_30__buoc2-sau-tao.png
- Dọn: Tài liệu của tôi: còn 0 dòng «QA-AUTOTEST TVT_30 202610141850…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_32 — Tên thư mục có emoji «Thư mục 📁» → ghi nhận lưu / hiển thị
- Priority: P3
- Thực tế: Toast «»; lưới: [QA-AUTOTEST TVT_32 202610141850 Thư mục 📁 14/10/2026 19:06]; cây: [không có]; emoji hiện đúng = true. [PENDING Q-HKG-85: chỉ chép].
- Bằng chứng: evidence/HKG_TVT_32/HKG_TVT_32__buoc2-sau-lam-moi.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_32 202610141850…» sau dọn (đọc lại bằng duyệt lưới)

### HKG_TVT_34 — Tên thư mục chỉ khác HOA / thường thư mục đã có → ghi nhận coi là trùng hay khác
- Priority: P3
- Thực tế: Dòng «Hoa»: «QA-AUTOTEST TVT_34 202610141850 Hoa 14/10/2026 19:08»; tạo lần 2 chỉ khác HOA/thường: toast «không có nút Thư mục mới», dialog «»; số dòng chứa «TVT_34 202610141850» (không phân biệt hoa/thường) = 1: [QA-AUTOTEST TVT_34 202610141850 Hoa 14/10/2026 19:08]. [PENDING Q-HKG-76/213: coi là trùng hay tạo thứ hai — chỉ chép]. (Thư mục viết thường tiền tố ngoài QA-AUTOTEST: dọn bằng tên chính xác bên dưới.)
- Bằng chứng: evidence/HKG_TVT_34/HKG_TVT_34__buoc3-sau-tao-2.png
- Dọn: Tài liệu của tôi: đã bấm Xóa; còn 0 dòng «QA-AUTOTEST TVT_34 202610141850…» sau dọn (đọc lại bằng duyệt lưới) · thư mục viết thường: xóa 0, còn 0
