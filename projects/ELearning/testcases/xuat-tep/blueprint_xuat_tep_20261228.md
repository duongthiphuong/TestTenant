# BLUEPRINT cập nhật gia tăng ELearning cho phần xuất tệp (28/12/2026)

> **QA duyệt ngày 28/12/2026, không chọn G2.** Đã áp dụng 52 mục review của Jordan và xuất vào `testcase_ELearning.xlsx`.
> Nguồn quy tắc: checklist 13.5, GRID-G trong `techniques.md`, `authz-depth.md`, checklist 19.
> Nguồn dự án: danh mục chức năng STT 6, 17, 21, 42–44, 56–58, 64, 68, 107; design 23/12; probe live 24/12; `decisions.md`.
> Cách làm: K-06. Giữ nguyên ID cũ, chỉ sửa case bị ảnh hưởng và thêm case mới.
> Phần nhập tệp nằm riêng ở `testcases/import-excel/phan-1-tra-loi-20261228.md`.

## Tóm tắt

| | Số lượng |
|---|---|
| Case mới | 136 (P0 17 · P1 90 · P2 27 · P3 2) |
| Case cũ cần sửa | 20 |

| Màn | ID | Case |
|---|---|---|
| Hồ sơ minh chứng Trung tâm (STT 42, 43) | ELX_01–05 | 5 |
| Hồ sơ minh chứng xã (STT 56, 57) | ELX_06–09 | 4 |
| Báo cáo hoạt động Trung tâm (STT 44) | ELX_10–29 | 20 |
| Báo cáo hoạt động xã (STT 58) | ELX_30–44 | 15 |
| Sở — Tổng quan toàn tỉnh, Xuất CSV | ELX_45–55 | 11 |
| Sở — Báo cáo toàn tỉnh (STT 68) | ELX_56–64 | 9 |
| Kết xuất dữ liệu tỉnh (STT 107) | ELX_65–69 | 5 |
| Kinh phí hoạt động, Xuất CSV (live) | ELX_70–79 | 10 |
| Danh sách lớp, Xuất Excel (design) | ELX_80–92 | 13 |
| Chi tiết lớp, Xuất danh sách học viên (design) | ELX_93–98 | 6 |
| AdminCenter, Xuất báo cáo (design) | ELX_99–104 | 6 |
| App — Kết quả học tập, Xuất Excel | ELX_105–113 | 9 |
| App — Kết quả khảo sát, Xuất Excel | ELX_114–119 | 6 |
| App — Tải file các dòng lỗi | ELX_120–123 | 4 |
| Chung theo nền tảng | ELX_124–129 | 6 |
| Lane security (chỉ chạy khi gọi tên lane) | ELX_130–136 | 7 |

## Đề xuất gộp

- **G2**: STT 58 mô tả cùng bộ lọc với STT 44. Bỏ 6 case lọc từng tiêu chí của xã, giữ lọc kết hợp và phạm vi dữ liệu. Còn 130 case. QA không nêu tên G2 thì sinh đủ (R-52).

## Quy ước

- Mỗi màn có nút xuất được kiểm riêng theo GRID-G: liệt kê nút, tải tệp thật, xuất theo bộ lọc và đủ mọi trang.
- Hành vi chung của nút xuất (bấm liên tiếp, mất phiên, tên tệp) chạy một lần mỗi nền tảng, theo mức gọn QA chốt 23/12.
- Xuất khi không có dữ liệu: checklist 13.5 yêu cầu báo không có dữ liệu và không tạo tệp. Dự án đang chấp nhận cả tệp chỉ có tiêu đề theo D-31. Blueprint giữ cách của dự án và thêm điều kiện tệp không có dòng dữ liệu. Nếu QA muốn chấm cứng theo 13.5 thì báo khi duyệt.
- Danh sách cột, định dạng chưa nêu, tên tệp: ghi nhận theo hệ thống (D-31). Chấm dữ liệu khớp màn hình.
- Nút chỉ có trên design mà bản giao không có: Not test kèm lý do.
- Nút theo danh mục chức năng mà bản giao không có: Blocked và ghi Spec mismatch.
- Case lọc có dữ liệu đối chứng nằm ngoài bộ lọc (R-87).
- Tệp đã tải được xóa khỏi máy test sau case.

## Cây

```
FEATURE: ELearning xuất tệp     prefix ELX     dự kiến 136 TC
├─ Hồ sơ minh chứng Trung tâm (STT 42, 43) · đã có TTMC_01–03, 05, 07 ..... 5
│  ├─ [CL] Liệt kê nút xuất trên màn; mỗi nút tải tệp thật đúng định dạng Excel hoặc PDF   ELX_01  P1
│  ├─ [EP] Đổi kỳ tính rồi xuất: tệp chỉ chứa số liệu của kỳ đang chọn   ELX_02  P1
│  ├─ [CL] Excel sau khi xác nhận cũng có người xác nhận và thời gian (TTMC_03 mới kiểm PDF)   ELX_03  P1
│  ├─ [CL] Cột ngày, số, tỉ lệ đúng kiểu; nội dung dài không bị cắt   ELX_04  P2
│  └─ [AUTHZ] CB_A không thấy và không mở được chức năng xuất hồ sơ minh chứng (D-33 Q-EL-45)   ELX_05  P0
├─ Hồ sơ minh chứng xã (STT 56, 57) · đã có UBCS_10, 11, 13–15 ..... 4
│  ├─ [CL] Liệt kê nút xuất trên màn; mỗi nút tải tệp thật đúng định dạng   ELX_06  P1
│  ├─ [EP] Đổi kỳ tính rồi xuất: tệp chỉ chứa số liệu của kỳ đang chọn   ELX_07  P1
│  ├─ [CL] Excel sau khi xác nhận cũng có người xác nhận và thời gian (UBCS_15 mới kiểm PDF)   ELX_08  P1
│  └─ [AUTHZ] Tệp xuất chỉ có dữ liệu xã mình, có dữ liệu xã thứ hai làm đối chứng   ELX_09  P0
├─ Báo cáo hoạt động Trung tâm (STT 44) · đã có TTMC_14, 16, 22 ..... 20
│  ├─ [CL] Liệt kê đủ 4 nút xuất live: Excel, PDF, Cộng đồng học tập Excel, Cộng đồng học tập PDF   ELX_10  P0
│  ├─ [EP] Không lọc: Excel chứa toàn bộ dữ liệu kỳ mặc định, đủ mọi trang   ELX_11  P1
│  ├─ [EP] Lọc chủ đề rồi xuất Excel: chỉ dữ liệu chủ đề đó   ELX_12  P1
│  ├─ [EP] Lọc thôn rồi xuất Excel: chỉ dữ liệu thôn đó   ELX_13  P1
│  ├─ [EP] Lọc giới tính rồi xuất Excel: chỉ dữ liệu giới tính đó   ELX_14  P1
│  ├─ [EP] Lọc độ tuổi rồi xuất Excel: chỉ dữ liệu trong khoảng tuổi   ELX_15  P1
│  ├─ [EP] Lọc hình thức học rồi xuất Excel: chỉ dữ liệu hình thức đó   ELX_16  P1
│  ├─ [EP] Lọc theo tháng, quý, năm, năm học rồi xuất Excel: tệp đúng kỳ   ELX_17  P1
│  ├─ [DT] Lọc kết hợp giới tính, thôn, hình thức rồi xuất Excel   ELX_18  P1
│  ├─ [EP] Lọc kết hợp rồi xuất PDF: PDF khớp Excel cùng bộ lọc   ELX_19  P1
│  ├─ [EG] Đổi bộ lọc nhưng chưa bấm «Xem báo cáo» rồi xuất: ghi nhận tệp theo bộ lọc nào   ELX_20  P1
│  ├─ [EP] Xóa bộ lọc rồi xuất: tệp trở về toàn bộ kỳ mặc định   ELX_21  P2
│  ├─ [EG] Lọc ra rỗng rồi xuất PDF   ELX_22  P2
│  ├─ [CL] Xuất Cộng đồng học tập Excel: tệp mở được, số liệu khớp phần tổng hợp trên màn   ELX_23  P1
│  ├─ [CL] Xuất Cộng đồng học tập PDF: nội dung khớp bản Excel   ELX_24  P1
│  ├─ [EP] Đổi kỳ rồi xuất Cộng đồng học tập: ghi nhận tệp có theo kỳ không   ELX_25  P2
│  ├─ [CROSS] Thêm lượt học mới rồi xuất lại: tệp có số mới   ELX_26  P1
│  ├─ [CL] Cột ngày, số đúng kiểu; tên lớp dài không bị cắt   ELX_27  P2
│  ├─ [AUTHZ] CB_A không thấy và không mở được chức năng xuất báo cáo hoạt động (D-33 Q-EL-45)   ELX_28  P0
│  └─ [AUTHZ] Tệp xuất chỉ có dữ liệu Trung tâm mình, có dữ liệu xã thứ hai làm đối chứng   ELX_29  P0
├─ Báo cáo hoạt động xã (STT 58) · đã có UBBC_03, 04, 06, 07 ..... 15
│  ├─ [CL] Liệt kê nút xuất trên màn; mỗi nút tải tệp thật đúng định dạng   ELX_30  P1
│  ├─ [EP] Không lọc: Excel chứa toàn bộ dữ liệu kỳ mặc định, đủ mọi trang   ELX_31  P1
│  ├─ [EP] Lọc chương trình rồi xuất Excel   ELX_32  P1
│  ├─ [EP] Lọc chủ đề rồi xuất Excel   ELX_33  P1
│  ├─ [EP] Lọc giới tính rồi xuất Excel   ELX_34  P1
│  ├─ [EP] Lọc độ tuổi rồi xuất Excel   ELX_35  P1
│  ├─ [EP] Lọc hình thức học rồi xuất Excel   ELX_36  P1
│  ├─ [EP] Lọc theo quý, năm, năm học rồi xuất Excel   ELX_37  P1
│  ├─ [DT] Lọc kết hợp nhiều tiêu chí rồi xuất Excel   ELX_38  P1
│  ├─ [EP] Lọc rồi xuất PDF: PDF khớp Excel cùng bộ lọc   ELX_39  P1
│  ├─ [EG] Lọc ra rỗng rồi xuất PDF   ELX_40  P2
│  ├─ [CL] Xuất Cộng đồng học tập Excel: số liệu khớp phần tổng hợp trên màn   ELX_41  P1
│  ├─ [CL] Xuất Cộng đồng học tập PDF: nội dung khớp bản Excel   ELX_42  P1
│  ├─ [CROSS] Thêm lượt học mới rồi xuất lại: tệp có số mới   ELX_43  P1
│  └─ [AUTHZ] Tệp xuất chỉ có dữ liệu xã mình, có dữ liệu xã thứ hai làm đối chứng   ELX_44  P0
├─ Sở · Tổng quan toàn tỉnh, Xuất CSV (live) · chưa có case ..... 11
│  ├─ [CL] Bấm «Xuất CSV»: tải tệp .csv thật, số dòng bằng tổng số xã trên màn   ELX_45  P0
│  ├─ [CL] Mở CSV bằng Excel: tiếng Việt đúng dấu, ghi nhận có BOM   ELX_46  P1
│  ├─ [EP] Tìm một xã rồi xuất: tệp chỉ có xã khớp   ELX_47  P1
│  ├─ [EP] Lọc nhóm xã rồi xuất   ELX_48  P1
│  ├─ [EP] Lọc khu vực rồi xuất (nút live không có ô khu vực thì Not test)   ELX_49  P1
│  ├─ [EP] Chọn chip kết quả rồi xuất   ELX_50  P1
│  ├─ [DT] Lọc kết hợp nhóm xã và chip kết quả rồi xuất   ELX_51  P1
│  ├─ [EP] Lọc và sắp xếp rồi xuất: tệp giữ đúng thứ tự trên màn   ELX_52  P1
│  ├─ [EG] Tìm không ra xã nào rồi xuất   ELX_53  P2
│  ├─ [CROSS] Số liệu xã đổi rồi xuất lại: tệp có số mới   ELX_54  P1
│  └─ [CL] Cột số, tỉ lệ đọc được; giá trị «—» giữ nguyên   ELX_55  P2
├─ Sở · Báo cáo toàn tỉnh (STT 68) · đã có SOBC_04, 05 ..... 9
│  ├─ [CL] Liệt kê nút «Tải Excel dự thảo» và «In PDF»; mỗi nút tải tệp thật   ELX_56  P0
│  ├─ [EP] Báo cáo Sơ kết: Excel dự thảo khớp số liệu trên màn   ELX_57  P1
│  ├─ [EP] Báo cáo Tổng kết: Excel dự thảo khớp số liệu trên màn   ELX_58  P1
│  ├─ [EP] Báo cáo Bộ: Excel dự thảo khớp số liệu trên màn   ELX_59  P1
│  ├─ [CL] In PDF: nội dung khớp Excel dự thảo cùng báo cáo   ELX_60  P1
│  ├─ [EP] Đổi kỳ rồi xuất: tệp đúng kỳ   ELX_61  P1
│  ├─ [EP] Lọc xã hoặc khu vực rồi xuất, nếu màn có bộ lọc   ELX_62  P1
│  ├─ [ST] Ghi nhận bản xuất sau khi phát hành nội bộ có khác bản nháp không   ELX_63  P2
│  └─ [AUTHZ] XA_A không mở được chức năng xuất báo cáo tỉnh   ELX_64  P0
├─ Kết xuất dữ liệu tỉnh (STT 107) · đã có QTDL_04, 07 ..... 5
│  ├─ [CL] Ghi nhận định dạng và danh mục thành phần trong tệp kết xuất   ELX_65  P1
│  ├─ [CL] Tệp có đủ dữ liệu của cả hai xã kiểm thử   ELX_66  P1
│  ├─ [CL] CCCD và SĐT giữ số 0 đầu, không thành dạng khoa học   ELX_67  P1
│  ├─ [CL] Tệp không chứa mật khẩu dạng rõ hay khóa bí mật   ELX_68  P1
│  └─ [EG] Bấm kết xuất hai lần liên tiếp: không treo, tệp tải về không hỏng   ELX_69  P2
├─ Kinh phí hoạt động, Xuất CSV (live) · đã có LMKP_09, 10, 37, 38 ..... 10
│  ├─ [CL] Mở CSV bằng Excel: tiếng Việt đúng dấu, ghi nhận có BOM   ELX_70  P1
│  ├─ [EP] Lọc năm rồi xuất: chỉ khoản của năm đó   ELX_71  P1
│  ├─ [EP] Lọc kỳ rồi xuất: chỉ khoản trong kỳ   ELX_72  P1
│  ├─ [EP] Lọc loại thu hoặc chi rồi xuất   ELX_73  P1
│  ├─ [DT] Lọc kết hợp năm, kỳ, loại rồi xuất   ELX_74  P1
│  ├─ [EP] Nhiều khoản hơn một trang: tệp có đủ mọi trang   ELX_75  P1
│  ├─ [CROSS] Sửa và xóa khoản rồi xuất lại: tệp theo dữ liệu mới   ELX_76  P1
│  ├─ [EG] Nội dung có dấu phẩy, dấu nháy kép, xuống dòng: tệp không vỡ cột   ELX_77  P1
│  ├─ [CL] Ngày và số tiền đúng định dạng, khớp lưới   ELX_78  P2
│  └─ [AUTHZ] CB_A không thấy và không mở được chức năng xuất kinh phí (D-33 Q-EL-45)   ELX_79  P0
├─ Danh sách lớp, Xuất Excel (design) · đã có UIWCH_98–101 ..... 13
│  ├─ [EP] Không lọc, không chọn: tệp có đủ mọi lớp của mọi trang   ELX_80  P1
│  ├─ [EP] Tìm theo tên lớp rồi xuất: chỉ lớp khớp   ELX_81  P1
│  ├─ [EP] Lọc năm học rồi xuất   ELX_82  P1
│  ├─ [EP] Lọc hình thức rồi xuất   ELX_83  P1
│  ├─ [DT] Lọc kết hợp nhiều tiêu chí rồi xuất   ELX_84  P1
│  ├─ [EP] Lọc và sắp xếp rồi xuất, nếu lưới có sắp xếp   ELX_85  P2
│  ├─ [DT] Chọn 1 lớp rồi xuất: ghi nhận tệp theo lớp đã chọn hay theo bộ lọc   ELX_86  P1
│  ├─ [DT] Chọn nhiều lớp rồi xuất   ELX_87  P1
│  ├─ [DT] Lọc và chọn lớp rồi xuất   ELX_88  P1
│  ├─ [CROSS] Tạo, sửa, đổi trạng thái lớp rồi xuất lại: tệp theo dữ liệu mới   ELX_89  P1
│  ├─ [EG] Tên lớp có dấu phẩy và ký tự đặc biệt: không vỡ cột   ELX_90  P2
│  ├─ [CL] Cột thời gian, buổi đã học đúng kiểu; tên lớp dài không bị cắt   ELX_91  P2
│  └─ [AUTHZ] Tệp chỉ có lớp thuộc phạm vi đơn vị đang chọn   ELX_92  P0
├─ Chi tiết lớp, Xuất danh sách học viên (design) · đã có UIWCL_25 ..... 6
│  ├─ [CL] Ghi nhận định dạng tệp và danh sách cột   ELX_93  P2
│  ├─ [EG] Lớp chưa có học viên rồi xuất   ELX_94  P2
│  ├─ [EP] Lớp có nhiều học viên hơn một trang: tệp có đủ   ELX_95  P1
│  ├─ [CROSS] Thêm và hủy ghi danh rồi xuất lại: tệp theo danh sách mới   ELX_96  P1
│  ├─ [CL] SĐT và CCCD giữ số 0 đầu, không thành dạng khoa học   ELX_97  P1
│  └─ [AUTHZ] GV_A xuất danh sách: CCCD dạng che (D-33 Q-EL-11)   ELX_98  P0
├─ AdminCenter, Xuất báo cáo (design) · chưa có case ..... 6
│  ├─ [CL] Bấm «Xuất báo cáo»: tải tệp thật, ghi nhận định dạng và cột   ELX_99  P1
│  ├─ [EP] Tìm tên tỉnh hoặc mã nhánh rồi xuất   ELX_100  P1
│  ├─ [EP] Lọc giai đoạn rồi xuất   ELX_101  P1
│  ├─ [EP] Lọc tình trạng rồi xuất   ELX_102  P1
│  ├─ [EG] Lọc ra rỗng rồi xuất   ELX_103  P2
│  └─ [CL] Tệp không chứa chuỗi kết nối hay thông tin bí mật   ELX_104  P1
├─ App · Kết quả học tập, Xuất Excel · đã có UITKQ_17, UITAU_08 ..... 9
│  ├─ [EP] Tab Đạt rồi xuất: ghi nhận tệp theo tab hay cả lớp   ELX_105  P1
│  ├─ [EP] Tab Chưa đạt rồi xuất   ELX_106  P1
│  ├─ [EP] Lớp nhiều học viên hơn số đang hiển thị: tệp có đủ cả lớp   ELX_107  P1
│  ├─ [CL] Lớp không yêu cầu điểm: kết quả trong tệp khớp màn   ELX_108  P1
│  ├─ [CROSS] Sửa điểm rồi xuất lại: tệp có điểm và kết quả mới   ELX_109  P1
│  ├─ [EG] Lớp chưa có học viên rồi xuất   ELX_110  P2
│  ├─ [CL] Điểm thập phân đúng kiểu số; tên dài không bị cắt   ELX_111  P2
│  ├─ [EG] Tên có dấu phẩy và ký tự đặc biệt: không vỡ cột   ELX_112  P2
│  └─ [AUTHZ] Tệp chỉ có học viên của lớp đang mở   ELX_113  P0
├─ App · Kết quả khảo sát, Xuất Excel · đã có UITKS_09, 14 ..... 6
│  ├─ [EG] Đợt chưa có phiếu nào rồi xuất   ELX_114  P2
│  ├─ [EP] Nhiều góp ý hơn số đang hiển thị: tệp có đủ mọi góp ý   ELX_115  P1
│  ├─ [CROSS] Thêm phiếu mới rồi xuất lại: tệp có số mới   ELX_116  P1
│  ├─ [EG] Góp ý có dấu phẩy, xuống dòng, ký tự đặc biệt: không vỡ cột   ELX_117  P1
│  ├─ [CL] Ngày góp ý và số liệu đúng kiểu   ELX_118  P2
│  └─ [AUTHZ] CB_A không xuất được kết quả khảo sát (D-33 Q-EL-45)   ELX_119  P0
├─ App · Tải file các dòng lỗi · đã có UITHV_43 ..... 4
│  ├─ [CL] Ghi nhận định dạng và cột của tệp lỗi   ELX_120  P2
│  ├─ [EG] Không có dòng lỗi: ghi nhận nút tải   ELX_121  P2
│  ├─ [CL] SĐT trong tệp lỗi giữ số 0 đầu   ELX_122  P1
│  └─ [EG] Dòng lỗi có ký tự đặc biệt: tệp không vỡ cột   ELX_123  P2
├─ Chung theo nền tảng ..... 6
│  ├─ [EG] Web: bấm xuất liên tiếp và bấm khi đang tải, không treo, không tải tệp hỏng   ELX_124  P2
│  ├─ [ST] Web: đăng xuất ở tab khác rồi bấm xuất, không tải được dữ liệu   ELX_125  P1
│  ├─ [CL] Web: ghi nhận tên tệp xuất của từng màn   ELX_126  P3
│  ├─ [EG] App: chạm xuất liên tiếp, không treo, không tải tệp hỏng   ELX_127  P2
│  ├─ [ST] App: hết phiên rồi bấm xuất, không tải được dữ liệu   ELX_128  P1
│  └─ [CL] App: ghi nhận tên tệp xuất của từng màn   ELX_129  P3
├─ Lane security (chỉ chạy khi gọi tên lane) ..... 7
│  ├─ [EG] CSV kinh phí: nội dung bắt đầu bằng ký tự công thức được vô hiệu khi mở   ELX_130  P1
│  ├─ [EG] Excel báo cáo hoạt động: tên lớp bắt đầu bằng ký tự công thức được vô hiệu   ELX_131  P1
│  ├─ [EG] Excel khảo sát: góp ý bắt đầu bằng ký tự công thức được vô hiệu   ELX_132  P1
│  ├─ [EG] Tệp dòng lỗi: giá trị bắt đầu bằng ký tự công thức được vô hiệu   ELX_133  P1
│  ├─ [AUTHZ] Gọi thẳng API xuất bằng vai không quyền bị từ chối   ELX_134  P0
│  ├─ [AUTHZ] Gọi thẳng API xuất khi chưa đăng nhập bị từ chối   ELX_135  P0
│  └─ [AUTHZ] Đổi mã đơn vị trong yêu cầu xuất không lấy được dữ liệu ngoài phạm vi   ELX_136  P0
```

## Case cũ cần sửa

| Case | Nội dung sửa |
|---|---|
| TTMC_01 | Thêm kiểm nút xuất bật được, tệp tải về là .xlsx, ghi nhận tên tệp. |
| TTMC_14 | Thêm một lớp của chương trình khác làm đối chứng để chứng minh tệp chỉ chứa dữ liệu đã lọc. Bỏ STT 44 lặp ở ref. |
| TTMC_16 | Giữ cách chấp nhận hai hành vi theo D-31. Thêm: nếu có tệp thì không có dòng dữ liệu; ghi nhận hành vi thực tế. |
| TTMC_22 | Bỏ STT 44 lặp ở ref. |
| UBBC_04 | Thêm kiểm tệp tải về là .pdf. |
| UBBC_06 | Đổi tên thành «Bộ lọc không có dữ liệu: trạng thái rỗng và hành vi khi xuất» cho khớp expected. Thêm: nếu có tệp thì không có dòng dữ liệu. |
| SOBC_04 | Thêm ghi nhận định dạng tệp xuất và kiểm tệp tải về thật. |
| SOBC_05 | Thêm ghi nhận có tải tệp hay không; nếu có thì không lẫn số liệu kỳ khác. |
| QTDL_04 | Thêm kiểm số lượng bản ghi của lớp thử khớp hệ thống. |
| UIWCH_98 | Dùng lớp QA-AUTOTEST do case tạo thay cho dữ liệu có sẵn. Kiểm thứ tự cột, bỏ cột Thao tác, số dòng bằng tổng. |
| UIWCH_99 | Nêu rõ màn Lớp học. Tạo hai lớp khác trạng thái. Thêm bước mở tệp và đối chiếu số dòng. |
| UIWCH_100 | Nêu rõ màn Lớp học. Nếu có tệp thì không có dòng dữ liệu. |
| UIWCH_101 | Thêm tiên quyết lane security như UITAU_08. Thêm trường hợp tên lớp bị chặn ngay khi tạo. |
| UIWCL_25 | Thêm lớp thứ hai có học viên khác để chứng minh tệp chỉ chứa học viên lớp đang mở. |
| UITKQ_17 | Kiểm tệp là .xlsx và ghi nhận danh sách cột. |
| UITKS_14 | Kiểm tệp là .xlsx và ghi nhận danh sách cột. |
| LMKP_09 | Đổi tên thành «Xuất CSV khi danh sách 0 khoản». Điều kiện là cả danh sách rỗng, không chỉ 0 khoản QA. Hạ P2. |
| LMKP_10 | Đối chiếu từng cột của dòng QA với lưới và số dòng bằng tổng trên lưới. |
| LMKP_37 | Tạo một khoản QA trước khi xuất để tệp có dữ liệu. Đối chiếu cột với lưới. |
| LMKP_38 | Tạo một khoản QA trước khi xuất. Kiểm đuôi .csv. |

## Tránh trùng với blueprint live chưa sinh

- LMBC_16, 17, 18, 19, 23, 24 được thay bằng TTMC_14, TTMC_16 và nhóm Báo cáo hoạt động Trung tâm ở đây. Khi sinh LMBC thì bỏ các ID đó.
- Phần xuất CSV trong LMSOTQ và phần Tải Excel dự thảo, In PDF trong LMSOBC được thay bằng hai nhóm Sở ở đây.

## Ma trận phủ checklist 13.5

| Mục 13.5 | Trạng thái sau đợt này |
|---|---|
| Nút xuất bật được | Covered qua case liệt kê nút của từng màn |
| Không có dữ liệu | Covered, chấm theo quy ước D-31 |
| Nội dung, cột, định dạng, tiếng Việt | Covered |
| Lọc, sắp xếp, chọn dòng | Covered trên màn có control tương ứng |
| Dữ liệu động | Covered |
| Ký tự đặc biệt, dấu phẩy, xuống dòng | Covered |
| Công thức | Covered trong lane security |
| CSV UTF-8, số 0 đầu | Covered |
| Cột ngày, số, nội dung dài | Covered |
| Bấm liên tiếp, mất quyền | Covered theo nền tảng |
| Tên tệp | Covered, ghi nhận |
| Dữ liệu lớn, giới hạn dòng | N/A — chưa có ngưỡng, dự án không sinh case hiệu năng |
| Mất mạng | N/A — dự án không sinh case giả lập mạng |

## Ngoài phạm vi

- In thẻ QR, giấy chứng nhận, sổ lớp, in trang tin: đã có HVTHE_01, 02, 04, TTKQ_22, 28–32, UIWHV_10, UIDKQ_13, UITDD_20–24, UIWTT_09. Giữ nguyên.
- Tải tài liệu, tệp âm thanh, video: là tải tệp đính kèm, không thuộc xuất dữ liệu.
- Giới hạn số dòng xuất tối đa: ⚠0, chưa có ngưỡng.

## Chỗ hở

| Mã | Ảnh hưởng |
|---|---|
| Q-EL-200 (mới) | Tổng hợp «Cộng đồng học tập» cấp xã gồm những chỉ tiêu nào? Chỉ chấm khớp màn hình |
| Q-EL-01 | Thiếu tài khoản theo vai |
| Q-EL-156 | Hồ sơ minh chứng cần xã hoặc kỳ kiểm thử riêng |
| Q-EL-159 | Vai được xem SĐT đầy đủ trong tệp xuất |
| Q-EL-194 | AdminCenter chưa có domain và tài khoản |

## Cách ghi vào bộ test case

- Case mới: `testcases/xuat-tep/tc-data/w9.mjs`, sheet `ELX Xuất tệp`.
- Case sửa: sửa tại file nguồn. design-ui chỉ sửa nội dung. LMKP sửa trong `live-bo-sung/tc-data` rồi chạy lại `gen-nua1.mjs`.
- `xuat-testcase-excel.mjs` cần cho phép cập nhật dòng đã sửa của sheet w* và giữ cột kết quả.
- Sau khi sinh: Jordan review, rồi chờ QA chọn sửa.
