# HKG — kiểm tra và chạy lại 50 case PLP

URL thực tế: https://hopkhonggiay.ddns.net · stag · 2026-10-21T09:37:45.271Z

Bundle: https://hopkhonggiay.ddns.net/assets/app-CpUiujqk.js, https://hopkhonggiay.ddns.net/assets/app-B_LPo9Cl.js · commit kho test: 2382e76 · tài khoản dùng alias; thời điểm từng lượt nằm trong RESULT.json.

## Kết quả
- CHƯA CÓ KẾT QUẢ HỢP LỆ: 37
- OBSERVED: 2
- FAIL: 3
- BLOCKED: 2
- PASS: 6

## Nhật ký chạy bù sau báo cáo (không nhập verdict)

Các lượt dưới đây xảy ra sau thời điểm tạo báo cáo này. Chúng bị đánh dấu **INVALIDATED (E-04)**, vì vậy không thay đổi các số liệu hợp lệ và verdict theo từng ID ở bảng bên dưới.

- `w5-plp-2026-10-21T10-11-35`: chạy tiếp phạm vi còn thiếu; ngắt mạch ENV do lưu phiên không gắn phiếu, toast cập nhật thất bại và đọc lại vẫn `Độc lập`. Kiểm vệ sinh phát hiện kết quả `parts` liền nhau giống hệt. [Báo cáo INVALIDATED](../w5-plp-2026-10-21T10-11-35/BATCH-REPORT.md) · [ngắt mạch](../w5-plp-2026-10-21T10-11-35/CIRCUIT-BREAK.md).
- `w5-plp-2026-10-21T10-34-19`: chạy bù PLP_39–45, PLP_49–50, PLP_52–54, PLP_56–57, PLP_57b, PLP_61, PLP_64–65. Ngắt mạch sau các lần gắn phiếu thất bại; các ID PLP_53, PLP_54, PLP_56, PLP_57, PLP_61, PLP_64, PLP_65 bị ghi NOT-RUN, PLP_57b chưa có handler. Kiểm vệ sinh đánh dấu INVALIDATED do các `parts` liền nhau giống hệt. [Báo cáo INVALIDATED](../w5-plp-2026-10-21T10-34-19/BATCH-REPORT.md) · [ngắt mạch](../w5-plp-2026-10-21T10-34-19/CIRCUIT-BREAK.md).
- Lượt `w5-plp-2026-10-21T09-39-18` bị dừng ở cổng đăng nhập sau timeout khi điền form; không có verdict testcase.
- Các lượt INVALIDATED giữ lại làm bằng chứng về lỗi phép đo/môi trường; không được cộng vào kết quả HKG. Dọn cuối batch `10-11-35` và `10-34-19` đọc lại còn 0 phiếu, 0 phiên.

Không đồng nhất đã gọi handler với đã chạy đủ testcase. BLOCKED/NOT-RUN phải đọc lý do từng ID. Lượt đầu INVALIDATED giữ nguyên hồ sơ và loại khỏi số liệu.

## Dụng cụ và bằng chứng
- Self-test chung 29/29, bộ chấm 6/6; self-test selector DOM 3/3.
- Sửa đọc nhầm bảng phiên phía sau form; đọc lỗi validation đang hiển thị; không lấy việc có dòng phiếu thay cho bước riêng của case.
- Không sửa nguồn testcase; không tạo ticket.

## Từng case
| ID | Kết quả | Tên / lý do | Bằng chứng |
|---|---|---|---|
| HKG_PLP_01 | CHƯA CÓ KQ HỢP LỆ | Chưa có kết quả hợp lệ trong lượt chạy mới |  |
| HKG_PLP_02 | CHƯA CÓ KQ HỢP LỆ | Chưa có kết quả hợp lệ trong lượt chạy mới |  |
| HKG_PLP_03 | CHƯA CÓ KQ HỢP LỆ | Chưa có kết quả hợp lệ trong lượt chạy mới |  |
| HKG_PLP_04 | OBSERVED | Form Tạo mới phiên (chưa lưu lần nào) → ghi nhận có tab Phiếu không, thêm phiếu trước khi lưu phiên được không | [mở](../plp50-verified-2026-10-21T03-52-29/evidence/PLP_04/PLP_04__form-tao-moi.png) · [mở](../plp50-verified-2026-10-21T03-52-29/evidence/PLP_04/PLP_04__form-phieu-chua-co-id.png) |
| HKG_PLP_05 | FAIL | Nơi sử dụng gắn phiên và nội dung: Độc lập | [mở](../w5-plp-2026-10-21T08-58-51/evidence/PLP_05/PLP_05__tab-noi-dung.png) · [mở](../w5-plp-2026-10-21T08-58-51/evidence/PLP_05/PLP_05__khoi-phieu-nd1.png) · [mở](../w5-plp-2026-10-21T08-58-51/evidence/PLP_05/PLP_05__sau-luu-nd1.png) |
| HKG_PLP_07 | BLOCKED | Không gắn được phiếu G2 vào phiên thứ hai nên không chấm vế «đã gắn phiên khác». Các vế HD/DB/KT nằm ở phần trên. Không bấm Bắt đầu phiên. | [mở](../w5-plp-2026-10-21T09-13-17/evidence/PLP_07/PLP_07__ngan-keo-loc.png) · [mở](../w5-plp-2026-10-21T09-13-17/evidence/PLP_07/PLP_07__loi.png) |
| HKG_PLP_10 | FAIL | Lưu phiên thành công: Cập nhật phiên họp thất bại; Nơi sử dụng của phiếu đã chọn là phiên: Độc lập · Độc lập | [mở](../plp50-verified-2026-10-21T04-36-42/evidence/PLP_10/PLP_10__hai-phieu.png) · [mở](../plp50-verified-2026-10-21T04-36-42/evidence/PLP_10/PLP_10__sau-luu-phien.png) |
| HKG_PLP_12 | PASS | Tick → Hủy / X → không thêm phiếu nào | [mở](../plp50-verified-2026-10-21T03-52-29/evidence/PLP_12/PLP_12__sau-dong-x.png) |
| HKG_PLP_14 | FAIL | Nơi sử dụng ghi ND1: Độc lập | [mở](../w5-plp-2026-10-21T09-07-22/evidence/PLP_14/PLP_14__noi-su-dung-nd1.png) |
| HKG_PLP_15 | PASS | «Tạo phiếu mới» và «Thêm phiếu lấy ý kiến» mở cùng form; công tắc đổi tên «Tự động đồng bộ từ Phiên họp» | [mở](../plp50-verified-2026-10-21T03-52-29/evidence/PLP_15/PLP_15__nut-1.png) · [mở](../plp50-verified-2026-10-21T03-52-29/evidence/PLP_15/PLP_15__nut-2.png) |
| HKG_PLP_17 | PASS | Thành phần đồng bộ không xóa được (thẻ không có X) | [mở](../w5-plp-2026-10-21T08-19-38/evidence/PLP_17/PLP_17__dong-bo-bat.png) · [mở](../w5-plp-2026-10-21T08-19-38/evidence/PLP_17/PLP_17__hai-nhom-dong-bo.png) |
| HKG_PLP_18 | OBSERVED | Người hỗ trợ nằm trong người biểu quyết khi đồng bộ — ghi nhận | [mở](../plp50-verified-2026-10-21T03-52-29/evidence/PLP_18/PLP_18__thanh-phan-dong-bo.png) |
| HKG_PLP_19 | CHƯA CÓ KQ HỢP LỆ | Chưa có kết quả hợp lệ trong lượt chạy mới |  |
| HKG_PLP_20 | CHƯA CÓ KQ HỢP LỆ | Chưa có kết quả hợp lệ trong lượt chạy mới |  |
| HKG_PLP_21 | PASS | Tắt đồng bộ → thành phần đồng bộ bị gỡ, thêm tay được | [mở](../w5-plp-2026-10-21T08-38-46/evidence/PLP_21/PLP_21__tat-dong-bo.png) · [mở](../w5-plp-2026-10-21T08-38-46/evidence/PLP_21/PLP_21__danh-sach-chu-tri-them-tay.png) · [mở](../w5-plp-2026-10-21T08-38-46/evidence/PLP_21/PLP_21__danh-sach-thanh-vien-them-tay.png) · [mở](../w5-plp-2026-10-21T08-38-46/evidence/PLP_21/PLP_21__hoan-thanh.png) |
| HKG_PLP_22 | CHƯA CÓ KQ HỢP LỆ | Chưa có kết quả hợp lệ trong lượt chạy mới |  |
| HKG_PLP_23 | CHƯA CÓ KQ HỢP LỆ | Chưa có kết quả hợp lệ trong lượt chạy mới |  |
| HKG_PLP_24 | PASS | Hủy form tạo phiếu → không thêm phiếu | [mở](../plp50-verified-2026-10-21T03-52-29/evidence/PLP_24/PLP_24__sau-huy.png) |
| HKG_PLP_25 | PASS | Hoàn thành khi trống → báo bắt buộc | [mở](../plp50-verified-2026-10-21T03-52-29/evidence/PLP_25/PLP_25__trong-hoan-thanh.png) |
| HKG_PLP_26 | CHƯA CÓ KQ HỢP LỆ | Chưa có kết quả hợp lệ trong lượt chạy mới |  |
| HKG_PLP_27 | CHƯA CÓ KQ HỢP LỆ | Chưa có kết quả hợp lệ trong lượt chạy mới |  |
| HKG_PLP_28 | CHƯA CÓ KQ HỢP LỆ | Chưa có kết quả hợp lệ trong lượt chạy mới |  |
| HKG_PLP_29 | CHƯA CÓ KQ HỢP LỆ | Chưa có kết quả hợp lệ trong lượt chạy mới |  |
| HKG_PLP_30 | CHƯA CÓ KQ HỢP LỆ | Chưa có kết quả hợp lệ trong lượt chạy mới |  |
| HKG_PLP_31 | CHƯA CÓ KQ HỢP LỆ | Chưa có kết quả hợp lệ trong lượt chạy mới |  |
| HKG_PLP_32 | BLOCKED | Không tìm thấy phiếu ND1 để xóa; OData tìm thấy 0: 0 dòng | [mở](../w5-plp-2026-10-21T09-22-37/evidence/PLP_32/PLP_32__loi.png) |
| HKG_PLP_33 | CHƯA CÓ KQ HỢP LỆ | Chưa có kết quả hợp lệ trong lượt chạy mới |  |
| HKG_PLP_34 | CHƯA CÓ KQ HỢP LỆ | Chưa có kết quả hợp lệ trong lượt chạy mới |  |
| HKG_PLP_37 | CHƯA CÓ KQ HỢP LỆ | Chưa có kết quả hợp lệ trong lượt chạy mới |  |
| HKG_PLP_38 | CHƯA CÓ KQ HỢP LỆ | Chưa có kết quả hợp lệ trong lượt chạy mới |  |
| HKG_PLP_39 | CHƯA CÓ KQ HỢP LỆ | Chưa có kết quả hợp lệ trong lượt chạy mới |  |
| HKG_PLP_40 | CHƯA CÓ KQ HỢP LỆ | Chưa có kết quả hợp lệ trong lượt chạy mới |  |
| HKG_PLP_41 | CHƯA CÓ KQ HỢP LỆ | Chưa có kết quả hợp lệ trong lượt chạy mới |  |
| HKG_PLP_42 | CHƯA CÓ KQ HỢP LỆ | Chưa có kết quả hợp lệ trong lượt chạy mới |  |
| HKG_PLP_43 | CHƯA CÓ KQ HỢP LỆ | Chưa có kết quả hợp lệ trong lượt chạy mới |  |
| HKG_PLP_44 | CHƯA CÓ KQ HỢP LỆ | Chưa có kết quả hợp lệ trong lượt chạy mới |  |
| HKG_PLP_45 | CHƯA CÓ KQ HỢP LỆ | Chưa có kết quả hợp lệ trong lượt chạy mới |  |
| HKG_PLP_49 | CHƯA CÓ KQ HỢP LỆ | Chưa có kết quả hợp lệ trong lượt chạy mới |  |
| HKG_PLP_50 | CHƯA CÓ KQ HỢP LỆ | Chưa có kết quả hợp lệ trong lượt chạy mới |  |
| HKG_PLP_51 | CHƯA CÓ KQ HỢP LỆ | Chưa có kết quả hợp lệ trong lượt chạy mới |  |
| HKG_PLP_52 | CHƯA CÓ KQ HỢP LỆ | Chưa có kết quả hợp lệ trong lượt chạy mới |  |
| HKG_PLP_53 | CHƯA CÓ KQ HỢP LỆ | Chưa có kết quả hợp lệ trong lượt chạy mới |  |
| HKG_PLP_54 | CHƯA CÓ KQ HỢP LỆ | Chưa có kết quả hợp lệ trong lượt chạy mới |  |
| HKG_PLP_55 | CHƯA CÓ KQ HỢP LỆ | Chưa có kết quả hợp lệ trong lượt chạy mới |  |
| HKG_PLP_56 | CHƯA CÓ KQ HỢP LỆ | Chưa có kết quả hợp lệ trong lượt chạy mới |  |
| HKG_PLP_57 | CHƯA CÓ KQ HỢP LỆ | Chưa có kết quả hợp lệ trong lượt chạy mới |  |
| HKG_PLP_58 | CHƯA CÓ KQ HỢP LỆ | Chưa có kết quả hợp lệ trong lượt chạy mới |  |
| HKG_PLP_61 | CHƯA CÓ KQ HỢP LỆ | Chưa có kết quả hợp lệ trong lượt chạy mới |  |
| HKG_PLP_64 | CHƯA CÓ KQ HỢP LỆ | Chưa có kết quả hợp lệ trong lượt chạy mới |  |
| HKG_PLP_65 | CHƯA CÓ KQ HỢP LỆ | Chưa có kết quả hợp lệ trong lượt chạy mới |  |

## Dọn dẹp
- results/plp50-verified-2026-10-21T03-52-29: {"Survey":0,"Meeting":0,"Voting":0}
- results/plp50-verified-2026-10-21T04-17-10: "Dừng ở cổng đăng nhập; chưa tạo dữ liệu"
- results/plp50-verified-2026-10-21T04-25-17: {"Survey":0,"Meeting":0,"Voting":0}
- results/plp50-verified-2026-10-21T04-34-08: {"Survey":0,"Meeting":0,"Voting":0}
- results/plp50-verified-2026-10-21T04-36-42: {"Survey":0,"Meeting":0,"Voting":0}
- results/plp50-verified-2026-10-21T04-43-22: {"Survey":0,"Meeting":0,"Voting":0}
- results/w5-plp-2026-10-21T08-19-38: {"Survey":0,"Meeting":0}
- results/w5-plp-2026-10-21T08-25-20: {"Survey":0,"Meeting":0}
- results/w5-plp-2026-10-21T08-31-07: {"Survey":0,"Meeting":0}
- results/w5-plp-2026-10-21T08-38-46: {"Survey":0,"Meeting":0}
- results/w5-plp-2026-10-21T08-44-59: {"Survey":0,"Meeting":0}
- results/w5-plp-2026-10-21T08-48-52: {"Survey":0,"Meeting":0}
- results/w5-plp-2026-10-21T08-58-51: {"Survey":0,"Meeting":0}
- results/w5-plp-2026-10-21T09-07-22: {"Survey":0,"Meeting":0}
- results/w5-plp-2026-10-21T09-13-17: {"Survey":0,"Meeting":0}
- results/w5-plp-2026-10-21T09-18-24: {"Survey":0,"Meeting":0}
- results/w5-plp-2026-10-21T09-22-37: {"Survey":0,"Meeting":0}
- results/w5-plp-2026-10-21T09-31-55: "Dừng ở cổng đăng nhập; chưa tạo dữ liệu"

## Thu hoạch tri thức
- Nghiệp vụ mới: không có.
- Không phải bug: phép đo cũ PLP_21 thiếu thêm người thủ công; lỗi reader validation tại PLP_25.
- Câu hỏi nghiệp vụ mới: không có; các blocker automation giữ nguyên lý do.
- Bài học: scope selector vào đúng bảng của modal; xác minh đủ bước riêng trước khi cho PASS.
- Trạng thái defect: không tạo/sửa ticket từ lượt này.
- Hiện trạng: xem từng source và artifact trong RESULT.json; không dùng sổ trạng thái cũ để thay số mới.
