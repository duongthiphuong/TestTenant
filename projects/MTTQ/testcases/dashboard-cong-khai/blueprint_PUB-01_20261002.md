# Blueprint PUB-01 — Dashboard công khai

Ngày: 2026-10-02. Làm theo `.claude/skills/gen-testcase/SKILL.md` và `checklist_case_theo_loai_control.md`.
Hệ đã mở: `https://ubmattran-caobang.ddns.net/` (tiêu đề «Lắng nghe dân nói»).
Đã sinh sheet «PUB-01 Dashboard công khai» trong `projects/MTTQ/testcases/testcase_MTTQ.xlsx`. Cột Kết quả để trống đến khi chạy.

Đã áp bộ quy chuẩn trường thông tin. Case còn chữ PENDING là quy chuẩn không có số hoặc không có câu chốt. Những case đó lúc chạy là BLOCKED.

## Không đưa vào cây

- Email, số điện thoại, URL, mật khẩu, textarea, slug, ô số, upload, checkbox, radio, toggle, rich text, CRUD, xóa hàng loạt, xuất file, workflow xử lý hồ sơ: màn này không có các control đó.
- Tin nổi bật: thuộc chức năng tin tức, không thuộc PUB-01.
- Nút Làm mới (mục 13.3): không thấy trên màn. Nút «Xoá bộ lọc» là xóa điều kiện, không dùng kỳ vọng «giữ nguyên bộ lọc» của nút Làm mới.
- Case SQL dạng thêm mới hoặc xóa theo URL: màn không có các bước đó (mục 20 #14).

## Bảng happy path

| Chiều | Case |
|---|---|
| Khách mở trang, thấy danh sách | PUB01_001 |
| Ô tìm tiếng Việt có dấu ra đúng dòng | PUB01_026 |
| Tra cứu mã đang có trên danh sách | PUB01_242 |
| Mỗi bộ lọc chọn một giá trị rồi Lọc | Cấp giải quyết PUB01_071 · Lĩnh vực PUB01_095 · Trạng thái PUB01_119 · Đơn vị xử lý PUB01_143 · Địa bàn PUB01_167 |
| Xem chi tiết hồ sơ ẩn danh không lộ số điện thoại | PUB01_294 |
| Vai trò | Trang không bắt đăng nhập. Một case khách. Không tách cán bộ. |
| Hồ sơ đã hủy / chưa được công khai | PENDING Q-HIDDEN, vẫn có case, chưa chấm đạt. |

## Cây case

```
UC-01  11 TC
  [CL] Giao diện chung
    PUB01_001  P1  Mở màn đúng tiêu đề và đúng bộ nút đang thấy
    PUB01_002  P1  Enter khi chưa focus nút — QC-CHUNG-13: Enter hoặc nút tìm
    PUB01_003  P1  Enter khi đang focus một nút
    PUB01_004  P1  Trang 404 thân thiện, tiếng Việt, không lộ stack
    PUB01_005  P1  Menu Trang chủ được làm nổi, tiêu đề tab đúng
    PUB01_006  P2  Focus vào ô đầu tiên và sửa được
    PUB01_007  P2  Chính tả nhãn trên màn
    PUB01_008  P2  Phím Tab đi trái sang phải, trên xuống dưới
    PUB01_009  P2  Phím Shift+Tab đi ngược
    PUB01_010  P2  Thu phóng trình duyệt và zoom 200% không vỡ
    PUB01_011  P3  Nhãn và ô không xô lệch
UC-02  24 TC
  [CL] Ô tra cứu nhanh mã
    PUB01_012  P0  Để trống → tìm không điều kiện
    PUB01_013  P0  Thẻ HTML/script → không thực thi, hiện dạng text đã mã hóa
    PUB01_014  P0  Chữ, số và tiếng Việt có dấu → tìm được
    PUB01_015  P1  Khoảng trắng đầu/cuối → trim — QC: cắt khoảng trắng đầu cuối
    PUB01_016  P1  Toàn khoảng trắng → coi như không nhập
    PUB01_017  P1  Chữ + ký tự đặc biệt → tìm được, không lỗi
    PUB01_018  P1  Dán nội dung hợp lệ → tìm được
    PUB01_019  P1  Nhấn Enter trong ô — QC-CHUNG-13: Enter hoặc nút tìm
    PUB01_020  P2  Độ dài 31 ký tự, báo vượt quá 30 — QC-NGAN-02
    PUB01_021  P2  Độ dài đúng 30 ký tự, chấp nhận — QC-NGAN-02
    PUB01_022  P2  Độ dài 29 ký tự, chấp nhận — QC-NGAN-02
    PUB01_023  P2  Nhập 1 ký tự — quy chuẩn không đặt tối thiểu
  [CL] Ô tìm danh sách
    PUB01_024  P0  Để trống → tìm không điều kiện
    PUB01_025  P0  Thẻ HTML/script → không thực thi, hiện dạng text đã mã hóa
    PUB01_026  P0  Chữ, số và tiếng Việt có dấu → tìm được
    PUB01_027  P1  Khoảng trắng đầu/cuối → trim — QC: cắt khoảng trắng đầu cuối
    PUB01_028  P1  Toàn khoảng trắng → coi như không nhập
    PUB01_029  P1  Chữ + ký tự đặc biệt → tìm được, không lỗi
    PUB01_030  P1  Dán nội dung hợp lệ → tìm được
    PUB01_031  P1  Nhấn Enter trong ô — QC-CHUNG-13: Enter hoặc nút tìm
    PUB01_032  P2  Độ dài [MAX]+1  PENDING Q-MAX
    PUB01_033  P2  Độ dài đúng [MAX]  PENDING Q-MAX
    PUB01_034  P2  Độ dài [MAX]−1  PENDING Q-MAX
    PUB01_035  P2  Nhập 1 ký tự — quy chuẩn không đặt tối thiểu
UC-03  32 TC
  [CL] Droplist Năm
    PUB01_036  P0  Giá trị mặc định đúng theo màn  PENDING Q-DEFAULT
    PUB01_037  P0  Chọn 1 giá trị → đóng và hiện giá trị đó
    PUB01_038  P0  Chọn rồi bấm Lọc → danh sách đúng giá trị
    PUB01_039  P1  Mở danh sách rồi đóng khi bấm ra ngoài
    PUB01_040  P1  Danh sách giá trị đủ, không trùng  PENDING Q-CATALOG
    PUB01_041  P1  Chọn lại giá trị khác
    PUB01_042  P1  Không chọn rồi bấm Lọc — không có dấu *, không bắt buộc
    PUB01_043  P2  Thứ tự giá trị  PENDING Q-ORDER
    PUB01_044  P2  Ctrl/Shift+click vẫn chỉ giữ 1 giá trị
    PUB01_045  P2  Danh sách dài có thanh cuộn
    PUB01_046  P2  Bàn phím: mở, mũi tên, Enter, Esc  PENDING Q-KEY
    PUB01_047  P2  F5 sau khi chọn  PENDING Q-F5
    PUB01_048  P2  Giá trị danh mục đã ngừng vẫn xử lý thế nào  PENDING Q-INACTIVE
    PUB01_049  P2  Ô bị khóa thì không mở được
    PUB01_050  P3  Giá trị dài cắt ... kèm tooltip  PENDING Q-TOOLTIP
    PUB01_051  P3  Căn lề  PENDING Q-ALIGN
  [CL] Droplist Tháng
    PUB01_052  P0  Giá trị mặc định đúng theo màn  PENDING Q-DEFAULT
    PUB01_053  P0  Chọn 1 giá trị → đóng và hiện giá trị đó
    PUB01_054  P0  Chọn rồi bấm Lọc → danh sách đúng giá trị
    PUB01_055  P1  Mở danh sách rồi đóng khi bấm ra ngoài
    PUB01_056  P1  Danh sách giá trị đủ, không trùng  PENDING Q-CATALOG
    PUB01_057  P1  Chọn lại giá trị khác
    PUB01_058  P1  Không chọn rồi bấm Lọc — không có dấu *, không bắt buộc
    PUB01_059  P2  Thứ tự giá trị  PENDING Q-ORDER
    PUB01_060  P2  Ctrl/Shift+click vẫn chỉ giữ 1 giá trị
    PUB01_061  P2  Danh sách dài có thanh cuộn
    PUB01_062  P2  Bàn phím: mở, mũi tên, Enter, Esc  PENDING Q-KEY
    PUB01_063  P2  F5 sau khi chọn  PENDING Q-F5
    PUB01_064  P2  Giá trị danh mục đã ngừng vẫn xử lý thế nào  PENDING Q-INACTIVE
    PUB01_065  P2  Ô bị khóa thì không mở được
    PUB01_066  P3  Giá trị dài cắt ... kèm tooltip  PENDING Q-TOOLTIP
    PUB01_067  P3  Căn lề  PENDING Q-ALIGN
UC-04  120 TC
  [CL] Combobox Cấp giải quyết
    PUB01_068  P0  Giá trị mặc định — QC-CHUNG-06: mặc định «-- Chọn --»
    PUB01_069  P0  Chọn 1 giá trị → đóng và hiện giá trị
    PUB01_070  P0  Ký tự % _ ' " \ < > không lỗi SQL
    PUB01_071  P0  Chọn rồi bấm Lọc → danh sách đúng mục
    PUB01_072  P1  Mở danh sách, có ô tìm
    PUB01_073  P1  Danh sách đủ theo danh mục  PENDING Q-CATALOG
    PUB01_074  P1  Gõ một phần tên có trong danh mục  PENDING Q-CONTAINS
    PUB01_075  P1  Gõ chuỗi không có trong danh mục  PENDING Q-EMPTYLIST
    PUB01_076  P1  Xóa chữ đã gõ → danh sách đầy lại
    PUB01_077  P1  Xóa giá trị đã chọn → ô về trống  PENDING Q-CLEAR
    PUB01_078  P1  Bấm ra ngoài: đóng, giá trị không đổi  PENDING Q-BLUR
    PUB01_079  P1  Gõ dở không chọn rồi bấm Lọc → không lấy chuỗi gõ làm giá trị  PENDING Q-PARTIAL
    PUB01_080  P1  Để trống rồi bấm Lọc — không có dấu *, không bắt buộc
    PUB01_081  P2  Tìm bằng chữ thường
    PUB01_082  P2  Tìm bằng chữ hoa — QC-CHUNG-13: không phân biệt hoa thường
    PUB01_083  P2  Tìm không dấu so với có dấu — QC-CHUNG-13: gõ Nguyen ra Nguyễn
    PUB01_084  P2  Khoảng trắng đầu/cuối khi gõ tìm — QC: cắt khoảng trắng đầu cuối
    PUB01_085  P2  Gõ toàn khoảng trắng → hiện lại toàn bộ
    PUB01_086  P2  Gõ quá dài  PENDING Q-MAX
    PUB01_087  P2  Ctrl/Shift+click vẫn chỉ 1 giá trị
    PUB01_088  P2  Bàn phím: lọc, mũi tên, Enter, Esc  PENDING Q-KEY
    PUB01_089  P2  F5 sau khi chọn  PENDING Q-F5
    PUB01_090  P2  Danh sách lớn không treo, cuộn hoặc tải thêm
    PUB01_091  P3  Giá trị dài cắt ... kèm tooltip  PENDING Q-TOOLTIP
  [CL] Combobox Lĩnh vực
    PUB01_092  P0  Giá trị mặc định — QC-CHUNG-06: mặc định «-- Chọn --»
    PUB01_093  P0  Chọn 1 giá trị → đóng và hiện giá trị
    PUB01_094  P0  Ký tự % _ ' " \ < > không lỗi SQL
    PUB01_095  P0  Chọn rồi bấm Lọc → danh sách đúng mục
    PUB01_096  P1  Mở danh sách, có ô tìm
    PUB01_097  P1  Danh sách đủ theo danh mục  PENDING Q-CATALOG
    PUB01_098  P1  Gõ một phần tên có trong danh mục  PENDING Q-CONTAINS
    PUB01_099  P1  Gõ chuỗi không có trong danh mục  PENDING Q-EMPTYLIST
    PUB01_100  P1  Xóa chữ đã gõ → danh sách đầy lại
    PUB01_101  P1  Xóa giá trị đã chọn → ô về trống  PENDING Q-CLEAR
    PUB01_102  P1  Bấm ra ngoài: đóng, giá trị không đổi  PENDING Q-BLUR
    PUB01_103  P1  Gõ dở không chọn rồi bấm Lọc → không lấy chuỗi gõ làm giá trị  PENDING Q-PARTIAL
    PUB01_104  P1  Để trống rồi bấm Lọc — không có dấu *, không bắt buộc
    PUB01_105  P2  Tìm bằng chữ thường
    PUB01_106  P2  Tìm bằng chữ hoa — QC-CHUNG-13: không phân biệt hoa thường
    PUB01_107  P2  Tìm không dấu so với có dấu — QC-CHUNG-13: gõ Nguyen ra Nguyễn
    PUB01_108  P2  Khoảng trắng đầu/cuối khi gõ tìm — QC: cắt khoảng trắng đầu cuối
    PUB01_109  P2  Gõ toàn khoảng trắng → hiện lại toàn bộ
    PUB01_110  P2  Gõ quá dài  PENDING Q-MAX
    PUB01_111  P2  Ctrl/Shift+click vẫn chỉ 1 giá trị
    PUB01_112  P2  Bàn phím: lọc, mũi tên, Enter, Esc  PENDING Q-KEY
    PUB01_113  P2  F5 sau khi chọn  PENDING Q-F5
    PUB01_114  P2  Danh sách lớn không treo, cuộn hoặc tải thêm
    PUB01_115  P3  Giá trị dài cắt ... kèm tooltip  PENDING Q-TOOLTIP
  [CL] Combobox Trạng thái
    PUB01_116  P0  Giá trị mặc định — QC-CHUNG-06: mặc định «-- Chọn --»
    PUB01_117  P0  Chọn 1 giá trị → đóng và hiện giá trị
    PUB01_118  P0  Ký tự % _ ' " \ < > không lỗi SQL
    PUB01_119  P0  Chọn rồi bấm Lọc → danh sách đúng mục
    PUB01_120  P1  Mở danh sách, có ô tìm
    PUB01_121  P1  Danh sách đủ theo danh mục  PENDING Q-CATALOG
    PUB01_122  P1  Gõ một phần tên có trong danh mục  PENDING Q-CONTAINS
    PUB01_123  P1  Gõ chuỗi không có trong danh mục  PENDING Q-EMPTYLIST
    PUB01_124  P1  Xóa chữ đã gõ → danh sách đầy lại
    PUB01_125  P1  Xóa giá trị đã chọn → ô về trống  PENDING Q-CLEAR
    PUB01_126  P1  Bấm ra ngoài: đóng, giá trị không đổi  PENDING Q-BLUR
    PUB01_127  P1  Gõ dở không chọn rồi bấm Lọc → không lấy chuỗi gõ làm giá trị  PENDING Q-PARTIAL
    PUB01_128  P1  Để trống rồi bấm Lọc — không có dấu *, không bắt buộc
    PUB01_129  P2  Tìm bằng chữ thường
    PUB01_130  P2  Tìm bằng chữ hoa — QC-CHUNG-13: không phân biệt hoa thường
    PUB01_131  P2  Tìm không dấu so với có dấu — QC-CHUNG-13: gõ Nguyen ra Nguyễn
    PUB01_132  P2  Khoảng trắng đầu/cuối khi gõ tìm — QC: cắt khoảng trắng đầu cuối
    PUB01_133  P2  Gõ toàn khoảng trắng → hiện lại toàn bộ
    PUB01_134  P2  Gõ quá dài  PENDING Q-MAX
    PUB01_135  P2  Ctrl/Shift+click vẫn chỉ 1 giá trị
    PUB01_136  P2  Bàn phím: lọc, mũi tên, Enter, Esc  PENDING Q-KEY
    PUB01_137  P2  F5 sau khi chọn  PENDING Q-F5
    PUB01_138  P2  Danh sách lớn không treo, cuộn hoặc tải thêm
    PUB01_139  P3  Giá trị dài cắt ... kèm tooltip  PENDING Q-TOOLTIP
  [CL] Combobox Đơn vị xử lý
    PUB01_140  P0  Giá trị mặc định — QC-CHUNG-06: mặc định «-- Chọn --»
    PUB01_141  P0  Chọn 1 giá trị → đóng và hiện giá trị
    PUB01_142  P0  Ký tự % _ ' " \ < > không lỗi SQL
    PUB01_143  P0  Chọn rồi bấm Lọc → danh sách đúng mục
    PUB01_144  P1  Mở danh sách, có ô tìm
    PUB01_145  P1  Danh sách đủ theo danh mục  PENDING Q-CATALOG
    PUB01_146  P1  Gõ một phần tên có trong danh mục  PENDING Q-CONTAINS
    PUB01_147  P1  Gõ chuỗi không có trong danh mục  PENDING Q-EMPTYLIST
    PUB01_148  P1  Xóa chữ đã gõ → danh sách đầy lại
    PUB01_149  P1  Xóa giá trị đã chọn → ô về trống  PENDING Q-CLEAR
    PUB01_150  P1  Bấm ra ngoài: đóng, giá trị không đổi  PENDING Q-BLUR
    PUB01_151  P1  Gõ dở không chọn rồi bấm Lọc → không lấy chuỗi gõ làm giá trị  PENDING Q-PARTIAL
    PUB01_152  P1  Để trống rồi bấm Lọc — không có dấu *, không bắt buộc
    PUB01_153  P2  Tìm bằng chữ thường
    PUB01_154  P2  Tìm bằng chữ hoa — QC-CHUNG-13: không phân biệt hoa thường
    PUB01_155  P2  Tìm không dấu so với có dấu — QC-CHUNG-13: gõ Nguyen ra Nguyễn
    PUB01_156  P2  Khoảng trắng đầu/cuối khi gõ tìm — QC: cắt khoảng trắng đầu cuối
    PUB01_157  P2  Gõ toàn khoảng trắng → hiện lại toàn bộ
    PUB01_158  P2  Gõ quá dài  PENDING Q-MAX
    PUB01_159  P2  Ctrl/Shift+click vẫn chỉ 1 giá trị
    PUB01_160  P2  Bàn phím: lọc, mũi tên, Enter, Esc  PENDING Q-KEY
    PUB01_161  P2  F5 sau khi chọn  PENDING Q-F5
    PUB01_162  P2  Danh sách lớn không treo, cuộn hoặc tải thêm
    PUB01_163  P3  Giá trị dài cắt ... kèm tooltip  PENDING Q-TOOLTIP
  [CL] Combobox Địa bàn
    PUB01_164  P0  Giá trị mặc định — QC-CHUNG-06: mặc định «-- Chọn --»
    PUB01_165  P0  Chọn 1 giá trị → đóng và hiện giá trị
    PUB01_166  P0  Ký tự % _ ' " \ < > không lỗi SQL
    PUB01_167  P0  Chọn rồi bấm Lọc → danh sách đúng mục
    PUB01_168  P1  Mở danh sách, có ô tìm
    PUB01_169  P1  Danh sách đủ theo danh mục  PENDING Q-CATALOG
    PUB01_170  P1  Gõ một phần tên có trong danh mục  PENDING Q-CONTAINS
    PUB01_171  P1  Gõ chuỗi không có trong danh mục  PENDING Q-EMPTYLIST
    PUB01_172  P1  Xóa chữ đã gõ → danh sách đầy lại
    PUB01_173  P1  Xóa giá trị đã chọn → ô về trống  PENDING Q-CLEAR
    PUB01_174  P1  Bấm ra ngoài: đóng, giá trị không đổi  PENDING Q-BLUR
    PUB01_175  P1  Gõ dở không chọn rồi bấm Lọc → không lấy chuỗi gõ làm giá trị  PENDING Q-PARTIAL
    PUB01_176  P1  Để trống rồi bấm Lọc — không có dấu *, không bắt buộc
    PUB01_177  P2  Tìm bằng chữ thường
    PUB01_178  P2  Tìm bằng chữ hoa — QC-CHUNG-13: không phân biệt hoa thường
    PUB01_179  P2  Tìm không dấu so với có dấu — QC-CHUNG-13: gõ Nguyen ra Nguyễn
    PUB01_180  P2  Khoảng trắng đầu/cuối khi gõ tìm — QC: cắt khoảng trắng đầu cuối
    PUB01_181  P2  Gõ toàn khoảng trắng → hiện lại toàn bộ
    PUB01_182  P2  Gõ quá dài  PENDING Q-MAX
    PUB01_183  P2  Ctrl/Shift+click vẫn chỉ 1 giá trị
    PUB01_184  P2  Bàn phím: lọc, mũi tên, Enter, Esc  PENDING Q-KEY
    PUB01_185  P2  F5 sau khi chọn  PENDING Q-F5
    PUB01_186  P2  Danh sách lớn không treo, cuộn hoặc tải thêm
    PUB01_187  P3  Giá trị dài cắt ... kèm tooltip  PENDING Q-TOOLTIP
UC-05  34 TC
  [CL] Từ ngày
    PUB01_188  P0  Mặc định khi mở màn  PENDING Q-DATEDEF
    PUB01_189  P0  Chọn ngày trên lịch → đóng và hiện đúng dạng
    PUB01_190  P1  Để trống rồi bấm Lọc — không có dấu *, không bắt buộc
    PUB01_191  P1  Gõ sai dạng → báo lỗi, không tự xóa im lặng
    PUB01_192  P1  Gõ ngày không tồn tại (31/04, 29/2 không nhuận) → báo lỗi
    PUB01_193  P1  Gõ ngày hợp lệ (31/01, 29/2/1980, 30/04) → nhận đúng ngày
    PUB01_194  P1  Chỉ điền một đầu của cặp Từ–Đến
    PUB01_195  P1  Từ ngày sau Đến ngày → báo «Ngày kết thúc phải lớn hơn hoặc bằng ngày bắt đầu» — QC-CHUNG-01
    PUB01_196  P2  Placeholder đúng dạng ngày
    PUB01_197  P2  Mở lịch khi ô trống → đứng ở ngày hiện tại  PENDING Q-TODAY
    PUB01_198  P2  Mở lịch khi ô đã có ngày → đứng đúng ngày đó
    PUB01_199  P2  Đổi tháng, đổi năm trên lịch
    PUB01_200  P2  29/2 năm nhuận hợp lệ, năm không nhuận thì lỗi
    PUB01_201  P2  Ngoài khoảng năm cho phép  PENDING Q-YEAR
    PUB01_202  P2  Cùng một ngày ở hai đầu  PENDING Q-INCLUSIVE
    PUB01_203  P2  Đóng lịch khi bấm ra ngoài hoặc Esc
    PUB01_204  P2  Ngày hiện trên danh sách đúng dạng — QC-CHUNG-01: dd/MM/yyyy
  [CL] Đến ngày
    PUB01_205  P0  Mặc định khi mở màn  PENDING Q-DATEDEF
    PUB01_206  P0  Chọn ngày trên lịch → đóng và hiện đúng dạng
    PUB01_207  P1  Để trống rồi bấm Lọc — không có dấu *, không bắt buộc
    PUB01_208  P1  Gõ sai dạng → báo lỗi, không tự xóa im lặng
    PUB01_209  P1  Gõ ngày không tồn tại (31/04, 29/2 không nhuận) → báo lỗi
    PUB01_210  P1  Gõ ngày hợp lệ (31/01, 29/2/1980, 30/04) → nhận đúng ngày
    PUB01_211  P1  Chỉ điền một đầu của cặp Từ–Đến
    PUB01_212  P1  Từ ngày sau Đến ngày → báo «Ngày kết thúc phải lớn hơn hoặc bằng ngày bắt đầu» — QC-CHUNG-01
    PUB01_213  P2  Placeholder đúng dạng ngày
    PUB01_214  P2  Mở lịch khi ô trống → đứng ở ngày hiện tại  PENDING Q-TODAY
    PUB01_215  P2  Mở lịch khi ô đã có ngày → đứng đúng ngày đó
    PUB01_216  P2  Đổi tháng, đổi năm trên lịch
    PUB01_217  P2  29/2 năm nhuận hợp lệ, năm không nhuận thì lỗi
    PUB01_218  P2  Ngoài khoảng năm cho phép  PENDING Q-YEAR
    PUB01_219  P2  Cùng một ngày ở hai đầu  PENDING Q-INCLUSIVE
    PUB01_220  P2  Đóng lịch khi bấm ra ngoài hoặc Esc
    PUB01_221  P2  Ngày hiện trên danh sách đúng dạng — QC-CHUNG-01: dd/MM/yyyy
UC-06  37 TC
  [CL] Nút Lọc
    PUB01_222  P0  Mọi lọc mặc định, ô tìm trống → ra toàn bộ đang công khai
    PUB01_223  P0  Lọc từng tiêu chí một, giá trị lọc còn sau khi bấm
    PUB01_224  P0  Ký tự đặc biệt không lỗi SQL
    PUB01_225  P0  Chuỗi ' OR '1'='1 không trả về mọi hồ sơ
    PUB01_226  P0  Script trong từ khóa không thực thi
    PUB01_227  P1  Nút hiện đúng nhãn, cạnh nút xóa lọc
    PUB01_228  P1  Nhiều tiêu chí cùng lúc là giao của các điều kiện
    PUB01_229  P1  Không có kết quả  PENDING Q-EMPTY
    PUB01_230  P1  Khoảng trắng đầu/cuối vẫn ra đúng — QC: cắt khoảng trắng đầu cuối
    PUB01_231  P1  Sau khi lọc vẫn chuyển trang được và giữ lọc  PENDING Q-PAGE
    PUB01_232  P1  Sau khi lọc rồi sắp xếp vẫn đúng
    PUB01_233  P1  Back sau khi xem chi tiết vẫn giữ bộ lọc
    PUB01_234  P2  Hoa và thường — QC-CHUNG-13: không phân biệt hoa thường
    PUB01_235  P2  Có dấu và không dấu — QC-CHUNG-13: gõ Nguyen ra Nguyễn
    PUB01_236  P2  Bấm liên tiếp không gửi chồng request
    PUB01_237  P2  Từ khóa dài hơn [MAX]  PENDING Q-MAX
    PUB01_238  P2  URL sau khi lọc chia sẻ được cùng kết quả  PENDING Q-URL
    PUB01_239  P2  Bấm Lọc hai lần liên tiếp không nhân bản dòng
  [CL] Nút Ngày tiếp nhận
    PUB01_240  P1  Bấm đổi thứ tự ngày trên danh sách  PENDING Q-SORT
  [CL] Nút Tra cứu
    PUB01_241  P0  Mọi lọc mặc định, ô tìm trống → ra toàn bộ đang công khai
    PUB01_242  P0  Lọc từng tiêu chí một, giá trị lọc còn sau khi bấm
    PUB01_243  P0  Ký tự đặc biệt không lỗi SQL
    PUB01_244  P0  Chuỗi ' OR '1'='1 không trả về mọi hồ sơ
    PUB01_245  P0  Script trong từ khóa không thực thi
    PUB01_246  P1  Nút hiện đúng nhãn, cạnh nút xóa lọc
    PUB01_247  P1  Nhiều tiêu chí cùng lúc là giao của các điều kiện
    PUB01_248  P1  Không có kết quả  PENDING Q-EMPTY
    PUB01_249  P1  Khoảng trắng đầu/cuối vẫn ra đúng — QC: cắt khoảng trắng đầu cuối
    PUB01_250  P1  Sau khi lọc vẫn chuyển trang được và giữ lọc  PENDING Q-PAGE
    PUB01_251  P1  Sau khi lọc rồi sắp xếp vẫn đúng
    PUB01_252  P1  Back sau khi xem chi tiết vẫn giữ bộ lọc
    PUB01_253  P2  Hoa và thường — QC-CHUNG-13: không phân biệt hoa thường
    PUB01_254  P2  Có dấu và không dấu — QC-CHUNG-13: gõ Nguyen ra Nguyễn
    PUB01_255  P2  Bấm liên tiếp không gửi chồng request
    PUB01_256  P2  Từ khóa 31 ký tự, báo vượt quá 30 — QC-NGAN-02
    PUB01_257  P2  URL sau khi lọc chia sẻ được cùng kết quả  PENDING Q-URL
  [CL] Nút Xoá bộ lọc
    PUB01_258  P0  Bấm sau khi đã chọn lọc → các ô về mặc định và danh sách về toàn bộ đang công khai
UC-07  28 TC
  [CL] Lưới danh sách
    PUB01_259  P0  Cột trạng thái đúng nhãn  PENDING Q-STATUS
    PUB01_260  P0  Tải danh sách khớp số liệu API
    PUB01_261  P0  Bấm mã hồ sơ hoặc Xem chi tiết mở đúng hồ sơ
    PUB01_262  P1  Đúng bộ cột và thứ tự  PENDING Q-COLS
    PUB01_263  P1  Cột đơn vị xử lý đúng đơn vị, chưa gán thì hiện ký hiệu trống  PENDING Q-EMPTYCELL
    PUB01_264  P1  Dòng có ký tự đặc biệt không vỡ lưới
    PUB01_265  P1  Mặc định sắp mới nhất hay cũ nhất  PENDING Q-SORT
    PUB01_266  P1  Sắp xếp rồi chuyển trang giữ thứ tự  PENDING Q-PAGE
    PUB01_267  P1  Sắp xếp kèm bộ lọc
    PUB01_268  P1  Tìm không ra → danh sách trống có câu báo  PENDING Q-EMPTY
    PUB01_269  P2  STT sang trang 2  PENDING Q-STT
    PUB01_270  P2  Chữ dài cắt ... và xem đủ khi hover  PENDING Q-ELLIPSIS
    PUB01_271  P2  Cột ngày đúng dạng — QC-CHUNG-01: dd/MM/yyyy
    PUB01_272  P2  Sắp xếp cột có giá trị trống
    PUB01_273  P2  Sắp xếp chữ có dấu tiếng Việt — QC-CHUNG-13: gõ Nguyen ra Nguyễn
    PUB01_274  P2  Chưa có dữ liệu → câu trống, bộ lọc vẫn bấm được
    PUB01_275  P2  Mất mạng khi tải → báo lỗi, giữ từ khóa đã gõ
    PUB01_276  P2  Đang tải có chỉ báo, không bấm chồng
    PUB01_277  P3  Căn chữ, số, ngày và tiêu đề cột
  [CL] Phân trang
    PUB01_278  P1  Đủ [N]−1 bản ghi  PENDING Q-PAGE
    PUB01_279  P1  Đủ [N] bản ghi  PENDING Q-PAGE
    PUB01_280  P1  Đủ [N]+1 bản ghi, trang 2 có 1 dòng  PENDING Q-PAGE
    PUB01_281  P1  Sang trang sau, nút sau tắt ở trang cuối  PENDING Q-PAGE
    PUB01_282  P1  Về trang trước, nút trước tắt ở trang đầu  PENDING Q-PAGE
    PUB01_283  P1  Chuyển trang giữ nguyên bộ lọc và sắp xếp  PENDING Q-PAGE
    PUB01_284  P1  Số dòng mặc định mỗi trang  PENDING Q-PAGE
    PUB01_285  P1  Tổng số bản ghi hiện đúng  PENDING Q-TOTAL
    PUB01_286  P2  Số trang 0, âm, quá lớn, chữ  PENDING Q-PAGE
UC-08  15 TC
  [CL] Link hồ sơ
    PUB01_287  P0  Bấm mã hồ sơ trên danh sách mở đúng hồ sơ
    PUB01_288  P1  Link hồ sơ không còn → trang lỗi thân thiện
    PUB01_289  P2  Chuột phải mở tab mới  PENDING Q-NEWTAB
    PUB01_290  P2  Mở cùng tab hay tab mới  PENDING Q-NEWTAB
    PUB01_291  P2  Hover và Tab rồi Enter vẫn mở được
  [EG] Xem chi tiết
    PUB01_292  P0  Các trường công khai hiện đúng so với hồ sơ  PENDING Q-FIELDS
    PUB01_293  P0  Hồ sơ ẩn danh: người gửi là «Ẩn danh»
    PUB01_294  P0  Hồ sơ ẩn danh: không hiện số điện thoại và email
    PUB01_295  P0  Mã không tồn tại hoặc đã hủy → không lộ dữ liệu nội bộ  PENDING Q-HIDDEN
    PUB01_296  P1  Có tệp công khai thì tải được  PENDING Q-FILE
    PUB01_297  P1  Quay lại danh sách
    PUB01_298  P1  F5 ở màn chi tiết vẫn đúng hồ sơ
    PUB01_299  P1  Mở thẳng URL chi tiết
    PUB01_300  P2  Nội dung dài không vỡ khung
    PUB01_301  P2  Ngày trống hiện ký hiệu trống, ngày có giá trị đúng dạng — QC-CHUNG-01: dd/MM/yyyy
UC-09  14 TC
  [EG] An toàn thông tin
    PUB01_302  P0  Ô tìm: script không thực thi, hiện dạng text
    PUB01_303  P0  URL có script không thực thi
    PUB01_304  P0  Ảnh onerror và iframe không thực thi
    PUB01_305  P0  Giá trị tìm hiện lại trên trang vẫn không thực thi
    PUB01_306  P0  ' OR '1'='1 ở ô tìm không trả mọi hồ sơ
    PUB01_307  P0  Chuỗi union select không lộ bảng khác
    PUB01_308  P0  Dấu nháy đơn không lộ lỗi SQL
    PUB01_309  P0  Gõ URL quản trị khi chưa đăng nhập thì không vào được dữ liệu nội bộ
    PUB01_310  P1  Script mã hóa percent trong ô tìm không thực thi
    PUB01_311  P1  Script mã hóa percent trên URL không thực thi
    PUB01_312  P1  Nhiều thẻ script lồng nhau không thực thi
    PUB01_313  P1  Thoát thuộc tính HTML trong ô tìm không thêm sự kiện
    PUB01_314  P1  Cặp AND 1=1 và AND 1=2 cho cùng một kết quả
    PUB01_315  P1  Lỗi tải không lộ đường dẫn, tên bảng, stack
```

Tổng 315 TC. Happy path đứng trong các case P0 ở đầu mỗi control.


## Đã chốt bằng bộ quy chuẩn

User yêu cầu dùng references/quy-chuan-truong-thong-tin.md.

- Ô tìm, nút Lọc, ô gõ trong combobox: QC-CHUNG-13. Không phân biệt hoa thường. Gõ Nguyen ra Nguyễn. Enter hoặc nút tìm. Cắt khoảng trắng đầu cuối.
- Ô tra cứu mã và nút Tra cứu: QC-NGAN-02, tối đa 30 ký tự. 29 chấp nhận, 30 chấp nhận, 31 báo không được vượt quá 30 ký tự.
- Ngày: QC-CHUNG-01, dạng dd/MM/yyyy. Có hai ô Từ ngày và Đến ngày nên Từ ngày sau Đến ngày thì báo Ngày kết thúc phải lớn hơn hoặc bằng ngày bắt đầu.
- Combobox danh mục: QC-CHUNG-06, mặc định -- Chọn --. Trên 10 mục thì có ô tìm.
- Bộ lọc không có dấu * nên không bắt buộc.
- Ô tìm nội dung và ô gõ combobox: quy chuẩn không ghi độ dài tối đa. Case biên độ dài của các ô này vẫn PENDING.
## Chỗ hở

- Q-MAX — Ô tìm nội dung và ô gõ trong combobox: quy chuẩn không ghi tối đa. Ô tra cứu mã đã chốt 30 ký tự (QC-NGAN-02).
- Q-DEFAULT — Combobox danh mục đã chốt -- Chọn -- (QC-CHUNG-06). Còn Năm và Tháng: quy chuẩn không có ô kỳ.
- Q-CATALOG — Danh mục chính thức của Lĩnh vực, Địa bàn, Trạng thái, Đơn vị, Cấp.
- Q-ORDER — Thứ tự trong droplist Năm/Tháng theo doc nào.
- Q-EMPTY — Không có kết quả thì câu báo là gì, hay chỉ danh sách trống.
- Q-EMPTYLIST — Gõ không có trong combobox thì câu gì, hay danh sách chọn trống.
- Q-CONTAINS — Gõ trong combobox là chứa chuỗi hay bắt đầu bằng.
- Q-PAGE — Mỗi trang bao nhiêu dòng. Chưa thấy thanh trang trên lần mở 2026-10-02, nhưng mô tả chức năng có phân trang. Chưa có số thì case biên trang BLOCKED.
- Q-SORT — Mặc định sắp theo ngày mới nhất hay cũ nhất. Bấm «Ngày tiếp nhận» đổi chiều thế nào.
- Q-COLS — Bộ cột và thứ tự cột của danh sách.
- Q-STATUS — Bảng nhãn và màu trạng thái trên trang công khai.
- Q-DATEDEF — Từ ngày / Đến ngày mặc định trống hay ngày hiện tại.
- Q-YEAR — Năm nhỏ nhất và lớn nhất được nhập.
- Q-INCLUSIVE — Đến ngày có tính cả hết ngày đó không.
- Q-HIDDEN — Hồ sơ nào không được lên trang chủ. Tài liệu V4 nói chưa qua B1 và đã hủy thì ẩn. Quy trình B1 cũ không còn dùng. Chưa có luật mới thì không chấm đạt/không đạt.
- Q-FIELDS — Màn xem chi tiết công khai gồm những trường nào.
- Q-FILE — Tệp đính kèm có hiện và tải trên trang công khai không.
- Q-URL — Sau khi lọc, URL có giữ tham số để gửi lại cùng kết quả không.
- Q-F5 — F5 có giữ bộ lọc đang chọn không.
- Q-STT — Số thứ tự sang trang 2 nối tiếp hay đếm lại từ 1.
- Q-TOTAL — Có hiện tổng số hồ sơ không.
- Q-NEWTAB — Link hồ sơ mở tab mới hay cùng tab.
- Q-KEY — Có bắt buộc thao tác droplist/combobox bằng bàn phím không.
- Q-ALIGN — Có prototype để đối căn lề không. Không có thì case căn lề chỉ ghi nhận, không chấm lệch.
- Q-TOOLTIP — Giá trị dài có tooltip không.
- Q-CLEAR — Combobox có cho xóa về trống không.
- Q-BLUR — Bấm ra ngoài thì chữ đang gõ dở bị xóa hay giữ.
- Q-PARTIAL — Gõ dở trong combobox rồi bấm Lọc có bị nhận là giá trị lọc không.
- Q-INACTIVE — Mục danh mục đã ngừng còn hiện trong bộ lọc không.
- Q-EMPTYCELL — Hồ sơ chưa gán đơn vị hiện ký hiệu gì.
- Q-ELLIPSIS — Nội dung dài cắt sau bao nhiêu ký tự.
- Q-TODAY — Ngày trên lịch theo giờ máy người dùng hay giờ máy chủ.

## Ma trận phủ

UC-01: 11 · UC-02: 24 · UC-03: 32 · UC-04: 120 · UC-05: 34 · UC-06: 37 · UC-07: 28 · UC-08: 15 · UC-09: 14

Đếm theo loại: mặc định và hợp lệ là các case P0. Case PENDING không tính là đã có kỳ vọng.
P0 63 · P1 121 · P2 120 · P3 11
Case có PENDING: 107

## Ma trận control

| Control | Mặc định | Hợp lệ | Không hợp lệ | Biên |
|---|---|---|---|---|
| Giao diện chung | PUB01_001 | – | PUB01_004, PUB01_010, PUB01_011 | ⚠0 thiếu số |
| Ô tra cứu nhanh mã | PUB01_012 | PUB01_012, PUB01_013, PUB01_014 | PUB01_012, PUB01_013, PUB01_016 | PUB01_020, PUB01_021, PUB01_022 |
| Ô tìm danh sách | PUB01_024 | PUB01_024, PUB01_025, PUB01_026 | PUB01_024, PUB01_025, PUB01_028 | PUB01_032, PUB01_033, PUB01_034 |
| Droplist Năm | PUB01_036 | PUB01_036, PUB01_037, PUB01_038 | PUB01_040, PUB01_049 | ⚠0 thiếu số |
| Droplist Tháng | PUB01_052 | PUB01_052, PUB01_053, PUB01_054 | PUB01_056, PUB01_065 | ⚠0 thiếu số |
| Combobox Cấp giải quyết | PUB01_068, PUB01_080 | PUB01_068, PUB01_069, PUB01_070, PUB01_071 | PUB01_070, PUB01_075, PUB01_078 | ⚠0 thiếu số |
| Combobox Lĩnh vực | PUB01_092, PUB01_104 | PUB01_092, PUB01_093, PUB01_094, PUB01_095 | PUB01_094, PUB01_099, PUB01_102 | ⚠0 thiếu số |
| Combobox Trạng thái | PUB01_116, PUB01_128 | PUB01_116, PUB01_117, PUB01_118, PUB01_119 | PUB01_118, PUB01_123, PUB01_126 | ⚠0 thiếu số |
| Combobox Đơn vị xử lý | PUB01_140, PUB01_152 | PUB01_140, PUB01_141, PUB01_142, PUB01_143 | PUB01_142, PUB01_147, PUB01_150 | ⚠0 thiếu số |
| Combobox Địa bàn | PUB01_164, PUB01_176 | PUB01_164, PUB01_165, PUB01_166, PUB01_167 | PUB01_166, PUB01_171, PUB01_174 | ⚠0 thiếu số |
| Từ ngày | PUB01_188, PUB01_190 | PUB01_188, PUB01_189 | PUB01_191, PUB01_192, PUB01_195 | ⚠0 thiếu số |
| Đến ngày | PUB01_205, PUB01_207 | PUB01_205, PUB01_206 | PUB01_208, PUB01_209, PUB01_212 | ⚠0 thiếu số |
| Nút Lọc | PUB01_222 | PUB01_222, PUB01_223, PUB01_224, PUB01_225 | PUB01_224, PUB01_225, PUB01_226 | PUB01_237 |
| Nút Ngày tiếp nhận | – | – | – | ⚠0 thiếu số |
| Nút Tra cứu | PUB01_241 | PUB01_241, PUB01_242, PUB01_243, PUB01_244 | PUB01_243, PUB01_244, PUB01_245 | PUB01_256 |
| Nút Xoá bộ lọc | PUB01_258 | PUB01_258 | – | ⚠0 thiếu số |
| Lưới danh sách | PUB01_265 | PUB01_259, PUB01_260, PUB01_261 | PUB01_264, PUB01_268, PUB01_275 | ⚠0 thiếu số |
| Phân trang | PUB01_284 | – | – | PUB01_278, PUB01_279, PUB01_280 |
| Link hồ sơ | – | PUB01_287 | PUB01_288 | ⚠0 thiếu số |
| Xem chi tiết | – | PUB01_292, PUB01_293, PUB01_294, PUB01_295 | PUB01_294, PUB01_295, PUB01_300 | ⚠0 thiếu số |
| An toàn thông tin | – | PUB01_302, PUB01_303, PUB01_304, PUB01_305 | PUB01_302, PUB01_303, PUB01_304 | ⚠0 thiếu số |

Charter ET-01: chọn đủ bộ lọc, Lọc, mở chi tiết, quay lại. 25 phút. Không thay các case control ở trên.