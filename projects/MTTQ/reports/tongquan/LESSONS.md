# Bài học — màn Tổng quan `/admin/Home` (nhóm TQ)

Nguồn: lượt kiểm số liệu dashboard **trên toàn bộ tài khoản**, 2026-08-13.
Code: `../../qa/engine/cases-tq.js` · tầng đo: `../../qa/engine/lib/tong-quan.js`
Kết quả: `RESULT-20260813.md` (bản trích chốt) · lượt chạy mới ghi vào `ket-qua/RESULT.md` của từng nhóm.

## Bài học phương pháp — cái này quan trọng hơn bản thân 3 lỗi

| # | Bài học | Hệ quả |
|---|---|---|
| **B1** | **Chạy trên `admin` là mù.** `admin` có `Following=0` nên hai phạm vi `Processing` và `Processing ∪ Following` **trùng nhau** — lỗi lệch phạm vi (`TQ-01.1`) **biến mất hoàn toàn**. Chỉ 7/18 tài khoản vai trò thật mới lộ ra. | Mọi case số liệu phải quét tài khoản vai trò, không lấy `admin` làm đại diện. Đã ghi thành cảnh báo trong `../testcase/testcase.md`. |
| **B2** | **Không có đặc tả vẫn chấm được** — bằng *nhất quán nội bộ* (số này khớp số kia **trên chính màn đó**) và *bất biến logic* (hồ sơ tiếp nhận tháng 8 mà đã "Đã xử lý" thì không thể hoàn thành ở tháng khác). Không phải cứ thiếu spec là `BLOCKED`. | `TQ-01.1`/`TQ-01.2` kết luận `FAIL` chắc chắn dù `Q-MTTQ-55`/`56` chưa ai trả lời. |
| **B3** | **Dữ liệu UAT trôi giữa hai request** — trong một lượt đo, tổng tụt 3.841 → 3.834. So hai số lấy ở hai thời điểm mà không chốt lại là tự tạo lỗi giả. | Mọi case TQ đọc lại thẻ KPI sau khi đo; đổi thì `BLOCKED`, không `FAIL`. |
| **B4** | **Widget "cần xử lý ngay" nằm ở ĐẦU mọi trang**, kể cả trang đã lọc. Regex quét mã hồ sơ trên cả trang sẽ bắt nhầm 4 dòng của widget thay vì dòng bảng. | Suýt báo nhầm "hồ sơ đã xử lý vẫn nằm trong danh sách quá hạn". Phải cắt đúng `<tbody>`. Cùng họ với bẫy `khoiThongTin()` ở `lib/dom.js`. |
| **B5** | **Màn này render ở SERVER**, ngược với `/admin/Petitions` (JS + `/api/app/petition`). Đọc thẳng HTML là hợp lệ ở đây — không phải phép đo mù. | Đã ghi rõ đầu `lib/tong-quan.js` để lần sau không ai "sửa nhầm cho giống `danhSach()`". |
| **B6** | **Pager chỉ cho số TRANG.** Lấy `soTrang × 10` dôi tối đa 9 hồ sơ và làm mọi phép đối chiếu lệch. | `tongBang()` luôn tải thêm trang cuối để đếm phần dư. |

## Control / hành vi UI mới thấy — TC đề xuất

| # | Quan sát trên UI | Case đề xuất | Đã ghi CASE-LIST? |
|---|---|---|---|
| L1 | Widget `Hồ sơ quá hạn / sắp đến hạn` cố định **4 dòng** — không rõ tiêu chí chọn và thứ tự ưu tiên | `TQ-01.7` | rồi (mục "chưa viết code") |
| L2 | Biểu đồ `Theo lĩnh vực` chỉ hiện **top 8/17** lĩnh vực, **không** có nhãn "top 8" → người đọc dễ tưởng là toàn bộ (tổng 8 cột = 3.728 ≠ 3.834) | `TQ-01.8` | rồi |
| L3 | Nhãn "Số hồ sơ **tiếp nhận** theo tháng" nhưng `FromDate/ToDate` lọc theo **ngày tạo bản ghi**: hồ sơ `KN-20260810-*` có `slaDueAt` 21/5 vẫn rơi vào cột T8 | `TQ-01.9` | rồi (`Q-MTTQ-58`) |
| L4 | `/admin/Catalog/StatusConfigs`: ô `Màu` đổ thẳng vào `style="background:1"` — giá trị không được kiểm | `TQ-01.10` | rồi |
| L5 | Bộ lọc `Đơn vị xử lý` trên màn Tổng quan **đúng phạm vi**: `admin`=186 · `mttq-tinh`=57 · xã/sở=1. Trong khi `PQ-03.2` đo được **186 đơn vị** trên `/admin/Petitions` cho tài khoản chỉ thấy 3 hồ sơ → hai màn dùng **hai cách dựng dropdown khác nhau**; màn Tổng quan làm đúng, `/admin/Petitions` làm sai | bằng chứng đối chứng cho `PQ-03.2` | chưa — nên gắn vào `PQ-03.2` làm gợi ý sửa |
| L6 | Bộ lọc `Trạng thái` thì ngược lại: **115 option ở mọi tài khoản** (8 hợp lệ + 107 rác), không phụ thuộc vai trò | `TQ-01.3` | rồi |
| L7 | (2026-10-06) Ô `Khoảng thời gian` là **DateRangePicker có nút «Áp dụng/Hủy»**: bấm một ngày không đóng lịch, phải chọn mốc đầu + mốc cuối rồi «Áp dụng». Bước `TQ01_114` («chọn một ngày → lịch đóng») viết theo date picker đơn | sửa bước `TQ01_114`: chọn mốc đầu, mốc cuối, bấm «Áp dụng» | chưa — chờ QA duyệt sửa TC |
| L8 | (2026-10-06) Bấm vào **phần chữ** của ô khoảng ngày (readonly) **không mở lịch**, chỉ biểu tượng lịch mở được. Quy chuẩn chưa nói ô phải mở lịch khi bấm vào chữ | TC mới: «Bấm vào chữ trong ô khoảng ngày thì mở lịch» — cần QA chốt kỳ vọng trước | chưa |
| L9 | (2026-10-06) Popup droplist `Lĩnh vực` cắt chữ 10/18 mục, `Đơn vị xử lý` cắt 44/189 mục (popup rộng bằng ô 204–252px, có `…`). Quy chuẩn không bắt — chỉ ghi nhận | nếu QA muốn chấm: TC «tên dài trong droplist hiện đủ khi rê chuột (tooltip)» | chưa |
| L10 | (2026-10-06) Enter khi focus ở vùng trống (`body`) không gửi form Lọc — `TQ01_008` Failed theo câu chữ TC, đề xuất Testcase Issue/Requirement Unclear (QC-CHUNG-13 không nói vùng trống) | chờ QA phân loại | — |

## Nguyên nhân gốc gom nhóm

`TQ-01.1` + `TQ-01.5` + `TQ-01.6` là **một lỗi**, không phải ba:

> Thẻ KPI và 2 biểu đồ tính trên `Processing ∪ Following`; bảng và bộ lọc ngay dưới tính trên `Processing`.

Đo được trên 6 tài khoản, khớp tuyệt đối từng con số:

| Tài khoản | bảng | Processing | Following | P+F | SUM tháng | Chờ+Đang | thẻ Quá hạn | API overdue(P+F) |
|---|---|---|---|---|---|---|---|---|
| `QA-AT-mttq-xa-b` | 0 | 0 | 35 | 35 | **35** | **35** | **35** | **35** |
| `QA-AT-mttq-tinh` | 507 | 507 | 14 | 521 | **521** | 519 | **5** | **5** |
| `QA-AT-hdnd-tinh` | 293 | 293 | 7 | 300 | **300** | 299 | **292** | **292** |
| `QA-AT-ubnd-tinh` | 4 | 4 | 5 | 9 | **9** | 8 | **1** | **1** |
| `QA-AT-hdnd-phuong-thuc-phan` | 1 | 1 | 17 | 18 | **18** | 18 | **17** | **17** |
| `admin` | 3834 | 3834 | 0 | 3834 | **3834** | 3803 | **613** | **613** |

`SUM tháng` = `P+F` ở **cả 6**; `bảng` = `Processing` ở **cả 6**; thẻ `Quá hạn` = overdue của `P+F` ở **cả 6**.
Dòng `admin` là chứng minh của bài học **B1**: hai cột trùng nhau nên không lộ lỗi.

Trường hợp nặng nhất — `QA-AT-mttq-xa-b`: thẻ báo **35 quá hạn**, bảng ngay dưới **rỗng**.
Người dùng không có cách nào mở ra được hồ sơ nào trong 35 hồ sơ đó từ màn này.
