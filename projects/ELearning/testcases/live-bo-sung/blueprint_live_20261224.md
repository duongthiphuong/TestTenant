# BLUEPRINT — Case bổ sung theo màn live · ELearning · 24/12/2026

> **Cổng 2.** L1 hôm nay: QA đã gõ `ok` — 309 case, được gen. L2 mai: QA «mai cần bung chi tiết cùng mức» — cây mới **768**, **chờ `ok mai`**, chưa gen L2.
> Bản L1 thay bản 50 case: QA 24/12 «hôm nay gen được ít vậy» → mở **chi tiết từng control live** trên các màn Tổ chức lớp.
> Nguồn live: `results/probe-ui-20261224/CHECK.md`, `FORMS.json`, ảnh form.
> Bộ đã có: `testcase_ELearning.xlsx` — **1957 case**. Case mới **không viết lại** hành vi đã có ID.
> Checklist nền `UIW - Checklist chung web` (128) vẫn chạy **một lần** trên màn đại diện — không copy 128 case sang từng màn.
> Prefix mới `LM*`. Sheet mới thêm vào workbook, không dựng lại sheet cũ.

Dấu vân tay: `https://elearning-dongkinh.ddns.net/` · alias `admin_dongkinh` · bundle `index-B5drEDsc.js` · 24/12/2026.

## Luật chống trùng

1. Hành vi đã có ID (LH_, LIC_, GD_, DD_, KSL_, TTKH_, HVHS_, UIWL_, UIWCL_, UIWHV_, UIWCH_, TTKQ chứng nhận/đối tác) → **không sinh case mới**; khi chạy dùng ID cũ.
2. Case mới chỉ khi: (a) control/nhãn **live** khác bước case cũ, hoặc (b) màn live chưa có case theo **từng control** của form/lưới đó.
3. Cờ «Tính vào chỉ số»: **đã có** TTKH_02, DD_13 — không viết lại luật D-17. Case UI chỉ đọc radio live; lệch D-17 → ghi Spec mismatch, không chấm lại.
4. LH_01…LH_03 bước còn «khóa học, giáo viên, điểm học». Form live 24/12 **không có** ba ô đó; có Thôn tổ chức, ngày, sĩ số. Case mới bám **form live**. Lệch D-16 → `[PENDING]`, không Failed vì thiếu ô không có trên form.
5. 2 chương trình mẫu và «Kế hoạch 1» **không** dùng làm dữ liệu kết luận (R-38). Case luồng tạo bản ghi `QA-AUTOTEST`.

## Cách đếm «chi tiết từng màn» (đề xuất để QA duyệt)

Mỗi control live có đủ năm cột ma trận: **Mặc định · Hợp lệ · Biến thể · Không hợp lệ · Biên**. Mỗi giá trị sai = một case (R-51). Ngưỡng UI đã ghi số (Mô tả `0/2000`) → BVA quanh số đó. MIN/MAX spec không ghi → **đo, không BVA giả** (K-01, D-31).

QA 23/12 từng chốt mức gọn cho **bộ design**. Đợt live này QA nói 50 case là ít, nên blueprint **không** gộp checklist từng ô vào 1 case «mở form đọc nhãn».

Cố ý **không** bung trong đợt này (cần QA gật nếu muốn thêm):

| Mục checklist | Lý do chưa đưa vào 309 |
|---|---|
| §1 giao diện chung, Tab/Enter, zoom | UIWCH chạy một lần |
| §19 XSS / SQLi / gọi API bỏ `required` | Lane security; QA chưa gọi tên trong lượt này |
| §2.1 min/max chuỗi khi spec không có số | `⚠0` — đo độ dài UI chấp nhận |
| Bàn phím combobox, NBSP, NFD/NFC | QA 23/12 không yêu cầu; thêm thì nói |

---

## Chia ngày gen

| Ngày | Wave | Màn live | Prefix | Case mới |
|---|---|---|---|---|
| **Hôm nay 24/12** | L1 | Lớp học + form Tạo lớp / Sửa | LMLOP | 84 |
| Hôm nay | L1 | Chương trình, chủ đề | LMCT | 50 |
| Hôm nay | L1 | Điểm học tập | LMDH | 20 |
| Hôm nay | L1 | Lịch học | LMLICH | 16 |
| Hôm nay | L1 | Đăng ký học | LMDK | 14 |
| Hôm nay | L1 | Điểm danh (lưới ngày) | LMDD | 14 |
| Hôm nay | L1 | Sổ lớp và điểm danh | LMSL | 10 |
| Hôm nay | L1 | Khóa số liệu (lưới live) | LMKSL | 9 |
| Hôm nay | L1 | Hồ sơ học viên | LMHV | 14 |
| Hôm nay | L1 | Hồ sơ tự đăng ký | LMTDK | 16 |
| Hôm nay | L1 | Giấy chứng nhận | LMCN | 14 |
| Hôm nay | L1 | Đơn vị phối hợp + form Thêm | LMDT | 48 |
| **Cộng hôm nay** | | 12 màn Tổ chức lớp | | **309** |
| **Mai 25/12** | L2 | 21 màn TT còn lại + 11 màn Sở + 2 portal + route công khai | xem `blueprint_live_mai_20261224.md` | **768** |
| **Cộng mai** | | cùng mức chi tiết L1 | | **768** |
| **Tổng case mới** | | | | **1077** |

Happy path hôm nay: **32**. Happy path mai: **48**. App mobile: không gen thêm.

Hai màn **Giấy chứng nhận** và **Đơn vị phối hợp** trên live nằm breadcrumb «Tổ chức lớp» — kéo vào hôm nay. Cây mai chi tiết: `blueprint_live_mai_20261224.md`. Bản 62 case gọn đã bỏ.

---

## HÔM NAY — Wave L1

Tài khoản mặc định: `admin_dongkinh` (alias chạy). Case vai khác: `BGD_A` / `CB_A` / `THON_A` — thiếu TK thì viết case, chạy `BLOCKED` (Q-EL-01). Mỗi màn có 2 case AUDIT-BU-PHU: viewport **1366** và **390** (spec không ngưỡng px → đo, D-31). Mỗi màn có 1 case chưa đăng nhập mở thẳng URL.

### LMLOP · Lớp học + form Tạo lớp (live) · 84 TC

**Đã phủ, không viết lại:** LH_01…LH_20 vòng đời/quyền; UIWL KPI/lọc theo design; UIWCL chi tiết lớp theo design.

**Live 24/12 — danh sách:** Tìm theo tên lớp · Lọc theo trạng thái · Phạm vi lớp · KPI LỚP ĐANG HỌC / SẮP MỞ / CHỜ KHÓA / ĐÃ KHÓA · cột Lớp học, Hình thức, Thời gian, Giáo viên, Trạng thái · «Chưa có lớp học.» · nút Tạo lớp.

**Live form Tạo lớp:** cảnh báo «Chưa đủ dữ liệu để tạo lớp… chưa có điểm học tập đang dùng»; `* Tên lớp`; `* Chương trình`; Chủ đề; `* Thôn tổ chức`; `* Hình thức` Trực tiếp / Trực tuyến / Kết hợp; `* Ngày khai giảng`; `* Ngày kết thúc` (`dd/mm/yyyy`); `* Sĩ số tối đa`; Đóng; Hủy. Nút lưu trên ảnh: «Tạo lớp».

```
LMLOP  prefix LMLOP   84 TC
├─ [EP] Happy path danh sách + tạo ................ 8
│  ├─ Mở /admin/elearning/classes, đọc KPI + cột live     LMLOP_01 P0
│  ├─ Mở form Tạo lớp, đủ nhãn live, không có ô Khóa/GV/Điểm LMLOP_02 P0
│  ├─ Tạo lớp Trực tiếp đủ ô * live, thấy trên lưới       LMLOP_03 P0
│  ├─ Tạo lớp Trực tuyến đủ ô * live                      LMLOP_04 P0
│  ├─ Tạo lớp Kết hợp đủ ô * live                         LMLOP_05 P0
│  ├─ Tạo lớp có chọn Chủ đề của chương trình             LMLOP_06 P1
│  ├─ Mở lớp vừa tạo, đọc lại từng ô live                 LMLOP_07 P0
│  └─ Sửa tên lớp + sĩ số trên form live, lưu, mở lại     LMLOP_08 P1
├─ [EP] Tìm / lọc / lưới ................................. 14
│  ├─ Tìm trống = không lọc                               LMLOP_09 P2
│  ├─ Tìm tên không có → «Chưa có lớp học.» hoặc 0 dòng   LMLOP_10 P1
│  ├─ Tìm đúng tên lớp QA-AUTOTEST vừa tạo                LMLOP_11 P0
│  ├─ Tìm tiếng Việt có dấu                               LMLOP_12 P1
│  ├─ Tìm khoảng trắng đầu cuối (trim: ghi nhận)          LMLOP_13 P2
│  ├─ Tìm ký tự đặc biệt, không 5xx                       LMLOP_14 P2
│  ├─ Lọc trạng thái: mặc định + đổi từng giá trị live    LMLOP_15 P1
│  ├─ Phạm vi lớp: mặc định + đổi giá trị live            LMLOP_16 P1
│  ├─ Tìm + lọc cùng lúc                                  LMLOP_17 P2
│  ├─ KPI 4 ô = 0 khi chưa có lớp                         LMLOP_18 P1
│  ├─ Tạo 1 lớp Nháp/mới: KPI đổi đúng ô live (ghi nhận nhãn) LMLOP_19 P1
│  ├─ Cột lưới live đúng 5 cột                            LMLOP_20 P1
│  ├─ Lưới 0 dòng: câu rỗng live                          LMLOP_21 P2
│  └─ Sau khi tạo: tìm lại theo tên, 1 dòng               LMLOP_22 P1
├─ [CL] Tên lớp .......................................... 10
│  ├─ Mặc định trống, có *                                LMLOP_23 P1
│  ├─ Tên có dấu QA-AUTOTEST lưu được                     LMLOP_24 P0
│  ├─ Bỏ trống → không tạo                                LMLOP_25 P0
│  ├─ Chỉ khoảng trắng → không tạo                        LMLOP_26 P1
│  ├─ Khoảng trắng đầu cuối — ghi nhận trim               LMLOP_27 P2
│  ├─ Ký tự đặc biệt lưu và hiện lại dạng chữ             LMLOP_28 P2
│  ├─ Emoji trong tên (case riêng, R-36)                  LMLOP_29 P2
│  ├─ Dán chuỗi tên hợp lệ                                LMLOP_30 P2
│  ├─ Độ dài: đo MAX UI, không chấm số bịa                LMLOP_31 P2  ⚠0
│  └─ Lưu xong F5 / mở lại đúng tên                       LMLOP_32 P1
├─ [CL] Chương trình + Chủ đề ............................ 10
│  ├─ Chương trình mặc định placeholder                   LMLOP_33 P1
│  ├─ Mở danh sách, chọn CT QA-AUTOTEST vừa tạo           LMLOP_34 P0
│  ├─ Tìm CT trong ô (có / không có)                      LMLOP_35 P1
│  ├─ Bỏ trống Chương trình → không tạo                   LMLOP_36 P0
│  ├─ CT đã lưu trữ không chọn được cho lớp mới           LMLOP_37 P1  (TTKH_03 đã có luật; case này chỉ form live)
│  ├─ Chủ đề disable / rỗng khi chưa chọn CT              LMLOP_38 P1
│  ├─ Chọn CT → Chủ đề tải đúng chủ đề của CT đó          LMLOP_39 P1
│  ├─ Đổi CT → Chủ đề cũ bị xóa hoặc còn nếu còn thuộc CT LMLOP_40 P1  PENDING hành vi
│  ├─ CT không có chủ đề → ô Chủ đề rỗng                  LMLOP_41 P2
│  └─ Bỏ trống Chủ đề (không *) → tạo được                LMLOP_42 P1
├─ [CL] Thôn tổ chức + Hình thức ......................... 8
│  ├─ Thôn mặc định «Chọn thôn»                           LMLOP_43 P1
│  ├─ Chọn thôn đang có điểm dùng                         LMLOP_44 P0
│  ├─ Bỏ trống Thôn → không tạo                           LMLOP_45 P0
│  ├─ Danh sách thôn: chỉ thôn/điểm đang dùng (câu live)  LMLOP_46 P1
│  ├─ Hình thức mặc định = Trực tiếp                      LMLOP_47 P1
│  ├─ Ba nút/radio: mỗi giá trị chọn được, chỉ một        LMLOP_48 P1
│  ├─ Click nhãn Hình thức đổi lựa chọn                   LMLOP_49 P2
│  └─ Đổi hình thức rồi Hủy: không tạo lớp                LMLOP_50 P2
├─ [CL] Ngày khai giảng / kết thúc ....................... 16
│  ├─ KG mặc định trống, placeholder dd/mm/yyyy           LMLOP_51 P1
│  ├─ KT mặc định trống, placeholder dd/mm/yyyy           LMLOP_52 P1
│  ├─ Bỏ trống KG → không tạo                             LMLOP_53 P0
│  ├─ Bỏ trống KT → không tạo                             LMLOP_54 P0
│  ├─ Chọn KG trên lịch                                   LMLOP_55 P1
│  ├─ Chọn KT trên lịch                                   LMLOP_56 P1
│  ├─ Gõ tay KG hợp lệ ngày mai                           LMLOP_57 P1
│  ├─ Gõ KG sai định dạng MM/DD/YYYY                      LMLOP_58 P1
│  ├─ Gõ KG 32/04/2027                                    LMLOP_59 P1
│  ├─ Gõ KG 29/02/2028 (nhuận)                            LMLOP_60 P2
│  ├─ Gõ KG 29/02/2027 (không nhuận)                      LMLOP_61 P2
│  ├─ KT trước KG                                         LMLOP_62 P0
│  ├─ KT cùng ngày KG                                     LMLOP_63 P1
│  ├─ Gõ KT sai định dạng                                 LMLOP_64 P1
│  ├─ Gõ KT 31/04/2027                                    LMLOP_65 P1
│  └─ Lịch đóng khi click ra ngoài / Esc                  LMLOP_66 P2
├─ [CL] Sĩ số tối đa ..................................... 9
│  ├─ Mặc định trống, có *                                LMLOP_67 P1
│  ├─ Nhập 20, lưu, mở lại                                LMLOP_68 P0
│  ├─ Bỏ trống → không tạo                                LMLOP_69 P0
│  ├─ Nhập 0 — ghi nhận, không bịa expected               LMLOP_70 P1  PENDING
│  ├─ Nhập -1                                             LMLOP_71 P1
│  ├─ Nhập chữ abc                                        LMLOP_72 P1
│  ├─ Nhập 20.5                                           LMLOP_73 P2
│  ├─ Nhập ký tự đặc biệt                                 LMLOP_74 P2
│  └─ Số rất lớn 999999 — đo, không chấm MAX              LMLOP_75 P2  ⚠0
├─ [ST] Banner / hủy / trùng nút ......................... 6
│  ├─ Banner thiếu điểm hiện khi 0 điểm đang dùng         LMLOP_76 P0
│  ├─ Bấm Tạo lớp khi banner còn — ghi nhận chặn hay lưu  LMLOP_77 P0  PENDING
│  ├─ Hủy form đã nhập: không tạo lớp                     LMLOP_78 P1
│  ├─ Đóng (X): không tạo lớp                             LMLOP_79 P1
│  ├─ Đóng khi đã nhập dở: hỏi hay mất — ghi nhận         LMLOP_80 P2
│  └─ Double-click Tạo lớp: chỉ 1 lớp                     LMLOP_81 P1
└─ [AUTHZ][AUDIT] ........................................ 3
   ├─ Chưa đăng nhập mở /classes → về đăng nhập           LMLOP_82 P0
   ├─ Viewport 1366 form + lưới không cắt nút Tạo lớp     LMLOP_83 P2  AUDIT-BU-PHU
   └─ Viewport 390 form + lưới — đo tràn, không chấm px   LMLOP_84 P2  AUDIT-BU-PHU
```

**Bảng happy path LMLOP**

| UC | Đầu vào hợp lệ | Vai | Dữ liệu | Case |
|---|---|---|---|---|
| Mở danh sách | — | admin_dongkinh | — | LMLOP_01 |
| Mở form | — | admin_dongkinh | — | LMLOP_02 |
| Tạo Trực tiếp | đủ ô * live | BGD_A hoặc admin_dongkinh | QA-AUTOTEST; CT + thôn tự tạo trong case | LMLOP_03 |
| Tạo Trực tuyến | đủ ô * | cùng | như trên | LMLOP_04 |
| Tạo Kết hợp | đủ ô * | cùng | như trên | LMLOP_05 |
| Tạo có Chủ đề | CT + chủ đề | cùng | như trên | LMLOP_06 |
| Xem lại | lớp vừa tạo | cùng | lớp của LMLOP_03 hoặc tạo mới trong case | LMLOP_07 |
| Sửa | tên + sĩ số mới | cùng | lớp QA-AUTOTEST của chính case | LMLOP_08 |
| Tìm thấy | tên lớp vừa tạo | cùng | LMLOP_11 |
| Vai thôn tạo lớp | — | THON_A | thiếu TK → BLOCKED | không viết lại LH_13 |

**Ma trận control form Tạo lớp**

| Control | Mặc định | Hợp lệ | Biến thể | Không hợp lệ | Biên |
|---|---|---|---|---|---|
| Tên lớp | _23 | _24 | _27 _28 _29 _30 | _25 _26 | _31 ⚠0 MAX |
| Chương trình | _33 | _34 | _35 | _36 | — |
| Chủ đề | _38 | _39 _06 | _42 trống | — | — |
| Thôn tổ chức | _43 | _44 | _46 | _45 | — |
| Hình thức | _47 | _03 _04 _05 | _48 _49 | luôn có 1 giá trị | — |
| Ngày KG | _51 | _55 _57 | _60 | _53 _58 _59 _61 | _63 cùng ngày |
| Ngày KT | _52 | _56 | _63 | _54 _62 _64 _65 | _63 |
| Sĩ số | _67 | _68 | — | _69 _71 _72 _73 _74 | _70 PENDING 0; _75 ⚠0 |
| Banner điểm | _76 | hết banner khi có điểm — gắn _03 nếu tạo được | — | _77 | — |

**Not covered LMLOP:** kết thúc / công bố / portal — LH_05, LH_14…LH_16. Trùng lịch — LIC_. Công thức KPI design — UIWL (nhãn live khác thì case _18/_19 chỉ đọc nhãn live).

---

### LMCT · Chương trình, chủ đề · 50 TC

**Đã phủ:** TTKH_01 tạo CT+chủ đề+khóa+lớp; TTKH_02 thống kê lượt / cờ; TTKH_03 lưu trữ; TTKH_04 bỏ trống tên.

**Live danh sách:** Tìm theo tên chương trình, chủ đề · Trạng thái · Thống kê lượt · Thêm / Sửa / Lưu trữ · KPI 2 CT đang dùng, 1/2 tính chỉ số, 2 chủ đề, 0 lưu trữ · cột Chương trình, Chủ đề, Chỉ số lượt · «Hiển thị 1–2 trong 2 chương trình».

**Live form:** `* Tên chương trình` · Mô tả (UI 0/2000 trên probe form — xác nhận lại lúc gen nếu counter hiện) · radio Tính vào chỉ số / Không tính · Chủ đề 1 · Thêm chủ đề · Bỏ chủ đề 1 · Hủy · Đóng.

```
LMCT  50 TC
├─ [EP] Happy ........................................... 6
│  ├─ Mở danh sách, đọc KPI + cột live                   LMCT_01 P0
│  ├─ Thêm CT + 1 chủ đề QA-AUTOTEST, thấy trên lưới     LMCT_02 P0
│  ├─ Thêm CT + 2 chủ đề                                 LMCT_03 P1
│  ├─ Sửa tên + mô tả CT vừa tạo, mở lại                 LMCT_04 P1
│  ├─ Mở Thống kê lượt, đọc được màn (không chấm D-17)   LMCT_05 P1
│  └─ Lọc «Đang dùng» thấy CT vừa tạo                    LMCT_06 P1
├─ [EP] Tìm / lưới ...................................... 8
│  ├─ Tìm trống                                          LMCT_07 P2
│  ├─ Tìm tên CT vừa tạo                                 LMCT_08 P0
│  ├─ Tìm tên chủ đề vừa tạo                             LMCT_09 P1
│  ├─ Tìm không có → 0 dòng                              LMCT_10 P1
│  ├─ Tìm có dấu                                         LMCT_11 P2
│  ├─ Lọc trạng thái Đang dùng / Đã lưu trữ              LMCT_12 P1
│  ├─ Cột live đúng 3 cột                                LMCT_13 P1
│  └─ 2 CT mẫu: chỉ đọc nhãn, không kết luận số KPI      LMCT_14 P2
├─ [CL] Tên chương trình ................................ 8
│  ├─ Mặc định trống, *                                  LMCT_15 P1
│  ├─ Tên có dấu                                         LMCT_16 P0
│  ├─ Bỏ trống (TTKH_04 đã có — case này form live còn mở) LMCT_17 P1
│  ├─ Chỉ khoảng trắng                                   LMCT_18 P1
│  ├─ Trim đầu cuối — ghi nhận                           LMCT_19 P2
│  ├─ Ký tự đặc biệt                                     LMCT_20 P2
│  ├─ Emoji                                              LMCT_21 P2
│  └─ Đo MAX tên, không BVA giả                          LMCT_22 P2  ⚠0
├─ [CL] Mô tả 0/2000 .................................... 7
│  ├─ Mặc định trống, counter 0/2000                     LMCT_23 P1
│  ├─ Để trống mô tả, lưu được                           LMCT_24 P1
│  ├─ Xuống dòng nhiều dòng, mở lại giữ xuống dòng       LMCT_25 P1
│  ├─ Đúng 2000 ký tự                                    LMCT_26 P1
│  ├─ 2001 ký tự — không lưu hoặc cắt, ghi nhận          LMCT_27 P1
│  ├─ 1999 ký tự                                         LMCT_28 P2
│  └─ Counter tăng theo ký tự đang gõ                    LMCT_29 P2
├─ [CL] Radio chỉ số + chủ đề động ...................... 12
│  ├─ Radio mặc định (ghi nhận đang chọn gì)             LMCT_30 P1
│  ├─ Chọn «Tính vào chỉ số», lưu, mở lại                LMCT_31 P1
│  ├─ Chọn «Không tính», lưu, mở lại                     LMCT_32 P1
│  ├─ Hai radio loại trừ nhau                            LMCT_33 P1
│  ├─ Click nhãn radio                                   LMCT_34 P2
│  ├─ Lệch D-17: chép chú thích UI, trỏ TTKH_02          LMCT_35 P1
│  ├─ Chủ đề 1 mặc định placeholder «Tên chủ đề»         LMCT_36 P1
│  ├─ Thêm chủ đề thứ 2, lưu, lưới đủ 2 tên              LMCT_37 P1
│  ├─ Bỏ chủ đề 1 rồi lưu                                LMCT_38 P2
│  ├─ Bỏ hết chủ đề rồi lưu — ghi nhận                   LMCT_39 P2
│  ├─ Tên chủ đề trống khi đã bấm Thêm — ghi nhận        LMCT_40 P2
│  └─ Tên chủ đề có dấu                                  LMCT_41 P1
├─ [ST] Lưu trữ / hủy ................................... 6
│  ├─ Lưu trữ CT QA-AUTOTEST: popup xác nhận             LMCT_42 P1
│  ├─ Hủy popup lưu trữ: CT còn Đang dùng                LMCT_43 P1
│  ├─ Xác nhận lưu trữ: sang bộ lọc Đã lưu trữ           LMCT_44 P1
│  ├─ Hủy form Thêm: không tạo CT                        LMCT_45 P1
│  ├─ Đóng form đã nhập dở — ghi nhận                    LMCT_46 P2
│  └─ Double-click lưu: chỉ 1 CT                         LMCT_47 P1
└─ [AUTHZ][AUDIT] ....................................... 3
   ├─ Chưa đăng nhập mở /programs                        LMCT_48 P0
   ├─ Viewport 1366                                      LMCT_49 P2
   └─ Viewport 390                                       LMCT_50 P2
```

**Happy path LMCT:** LMCT_01, _02, _03, _04, _05, _06, _08.

**Ma trận Tên / Mô tả / Radio / Chủ đề:** đủ 5 cột như cây trên; biên mô tả = 1999/2000/2001 vì UI ghi `0/2000`.

---

### LMDH · Điểm học tập · 20 TC

**Đã phủ:** TTHS_20…24.

**Live:** «Mỗi thôn là một điểm học…»; 0 điểm; «Chưa cấu hình ngưỡng Internet…»; KPI ĐIỂM ĐANG DÙNG / ĐỦ ĐIỀU KIỆN HỌC KẾT HỢP «—» / ĐÃ LƯU TRỮ; Tìm theo tên điểm học; Trạng thái; Lọc theo thôn; cột Thôn, Tên điểm, Sức chứa, Học kết hợp, Người phụ trách. **Không có nút Thêm điểm** trên probe.

```
LMDH  20 TC
├─ Mở màn, đọc câu live + 3 KPI                          LMDH_01 P0
├─ Câu rỗng «Chưa có điểm học. Kiểm tra danh sách thôn đang hoạt động.»  LMDH_02 P1
├─ KPI kết hợp = «—» / «Chưa có ngưỡng»                  LMDH_03 P1
├─ Cảnh báo chưa cấu hình ngưỡng Internet                LMDH_04 P1
├─ Tìm trống                                             LMDH_05 P2
├─ Tìm tên không có → 0 dòng                             LMDH_06 P1
├─ Tìm có dấu / trim                                     LMDH_07 P2
├─ Lọc trạng thái Đang dùng (mặc định)                   LMDH_08 P1
├─ Đổi lọc trạng thái                                    LMDH_09 P1
├─ Lọc thôn «Mọi thôn» rồi đổi thôn                      LMDH_10 P1
├─ Tìm + lọc thôn                                        LMDH_11 P2
├─ Cột lưới đủ 5 cột live                                LMDH_12 P1
├─ Không có nút Thêm điểm — ghi nhận, không bịa CRUD     LMDH_13 P0
├─ Click dòng khi 0 điểm: không có chi tiết              LMDH_14 P2
├─ Tìm ký tự đặc biệt, không 5xx                         LMDH_15 P2
├─ Breadcrumb Tổ chức lớp / Điểm học tập                 LMDH_16 P2
├─ Chưa đăng nhập mở /learning-points                    LMDH_17 P0
├─ Viewport 1366                                         LMDH_18 P2
├─ Viewport 390                                          LMDH_19 P2
└─ Sau khi thôn/điểm QA-AUTOTEST xuất hiện (nếu tenant sinh điểm từ thôn): tìm thấy tên  LMDH_20 P1
   └─ Không dựng được điểm → BLOCKED, không lấy 2 CT mẫu
```

Happy: LMDH_01. Tạo điểm: `○` — live không có form; Q mới khi duyệt.

---

### LMLICH · Lịch học · 16 TC

**Đã phủ:** LIC_01… tạo buổi, trùng lịch, thôn sửa.

**Live:** Tuần trước / Tuần sau · Từ ngày · Đến ngày · Lọc giáo viên · Lọc thôn hoặc điểm học cũ · cột Lớp học, Ngày, Giờ, Điểm học · «Không có buổi học trong khoảng ngày đã chọn…». Probe **không** thấy nút Ngày/Tháng — không bịa chế độ xem.

```
LMLICH  16 TC
├─ Mở lịch, đọc khoảng 21–27/12/2026 (ghi ngày chạy thật) LMLICH_01 P0
├─ Tuần sau đổi khoảng ngày                              LMLICH_02 P1
├─ Tuần trước về khoảng cũ                               LMLICH_03 P1
├─ Từ ngày / Đến ngày mặc định                           LMLICH_04 P1
├─ Từ = Đến cùng một ngày                                LMLICH_05 P1
├─ Từ > Đến                                              LMLICH_06 P1
├─ Chỉ nhập Từ, để trống Đến                             LMLICH_07 P2
├─ Gõ ngày sai định dạng                                 LMLICH_08 P1
├─ Lọc giáo viên mặc định «Tất cả giáo viên»             LMLICH_09 P1
├─ Lọc thôn mặc định + đổi                               LMLICH_10 P1
├─ Lưới 0 buổi: câu rỗng live                            LMLICH_11 P1
├─ Cột đủ 4 cột                                          LMLICH_12 P1
├─ Tạo lớp + 1 buổi QA-AUTOTEST trong tuần đang xem, thấy trên lưới  LMLICH_13 P0
├─ Chưa đăng nhập mở /schedule                           LMLICH_14 P0
├─ Viewport 1366                                         LMLICH_15 P2
└─ Viewport 390                                          LMLICH_16 P2
```

Happy: LMLICH_01, LMLICH_13. Không viết lại LIC trùng giờ.

---

### LMDK · Đăng ký học · 14 TC

**Đã phủ:** GD_01… dân/thôn/cán bộ ghi danh, sĩ số, trùng.

**Live:** tab Chờ duyệt · Danh sách chờ · Đã xếp lớp · Từ chối · Tất cả · Lọc theo lớp · cột Người đăng ký, Lớp học, Nguồn, Gửi lúc, Trạng thái · «Không có yêu cầu phù hợp bộ lọc.»

```
LMDK  14 TC
├─ Mở màn, đọc 5 tab + cột                               LMDK_01 P0
├─ Tab Chờ duyệt (0)                                     LMDK_02 P1
├─ Tab Danh sách chờ                                     LMDK_03 P1
├─ Tab Đã xếp lớp                                        LMDK_04 P1
├─ Tab Từ chối                                           LMDK_05 P1
├─ Tab Tất cả                                            LMDK_06 P1
├─ Lọc lớp mặc định «Tất cả lớp»                         LMDK_07 P1
├─ Lọc một lớp QA-AUTOTEST (tạo lớp trong case)          LMDK_08 P1
├─ Tab + lọc lớp cùng lúc                                LMDK_09 P2
├─ Câu rỗng live                                         LMDK_10 P1
├─ Dân tự đăng ký lớp QA-AUTOTEST trên portal; cán bộ thấy yêu cầu ở tab live; duyệt nếu có nút  LMDK_11 P0
├─ Chưa đăng nhập mở /enrollments                        LMDK_12 P0
├─ Viewport 1366                                         LMDK_13 P2
└─ Viewport 390                                          LMDK_14 P2
```

Happy: LMDK_01, LMDK_11. Thiếu TK dân / portal → BLOCKED, không bỏ case. Không viết lại GD_01 happy ghi danh hộ.

---

### LMDD · Điểm danh (lưới ngày) · 14 TC

**Đã phủ:** DD_01… tick Có mặt / QR / lượt.

**Live:** Hôm trước / Hôm sau · Ngày học · Lọc theo điểm học · cột Giờ, Lớp học, Điểm học · «Không có buổi học nào trong ngày.»

```
LMDD  14 TC
├─ Mở điểm danh hôm nay                                  LMDD_01 P0
├─ Hôm trước đổi ngày                                    LMDD_02 P1
├─ Hôm sau về lại / sang ngày sau                        LMDD_03 P1
├─ Ô Ngày học mặc định = hôm nay                         LMDD_04 P1
├─ Chọn ngày trên lịch                                   LMDD_05 P1
├─ Gõ ngày sai định dạng                                 LMDD_06 P1
├─ Gõ 32/04/2027                                         LMDD_07 P1
├─ Lọc điểm mặc định «Tất cả điểm học»                   LMDD_08 P1
├─ Đổi lọc điểm                                          LMDD_09 P1
├─ Ngày không có buổi: câu rỗng live                     LMDD_10 P1
├─ Có buổi QA-AUTOTEST hôm nay: dòng hiện đúng giờ/lớp   LMDD_11 P0
├─ Chưa đăng nhập mở /attendance                         LMDD_12 P0
├─ Viewport 1366                                         LMDD_13 P2
└─ Viewport 390                                          LMDD_14 P2
```

Happy: LMDD_01, LMDD_11. Tick điểm danh: không viết lại DD_01.

---

### LMSL · Sổ lớp và điểm danh · 10 TC

**Đã phủ:** TTKQ sổ lớp (TTKQ_32 vùng).

**Live:** Tìm tên lớp · Chọn lớp học · Mẫu sổ · «Chọn lớp và mẫu sổ» · «Sổ theo dõi lớp».

```
LMSL  10 TC
├─ Mở sổ, chưa chọn lớp → không hiện nội dung sổ         LMSL_01 P0
├─ Tìm tên lớp trống                                     LMSL_02 P2
├─ Tìm tên không có                                      LMSL_03 P1
├─ Tạo lớp QA-AUTOTEST, tìm thấy, chọn lớp               LMSL_04 P0
├─ Mở danh sách Mẫu sổ, chép các mẫu live                LMSL_05 P1
├─ Chọn một mẫu, sổ hiện (hoặc câu live nếu chưa có buổi) LMSL_06 P1
├─ Đổi mẫu sổ                                            LMSL_07 P2
├─ Chưa đăng nhập mở /books                              LMSL_08 P0
├─ Viewport 1366                                         LMSL_09 P2
└─ Viewport 390                                          LMSL_10 P2
```

Happy: LMSL_01, LMSL_04, LMSL_06.

---

### LMKSL · Khóa số liệu (lưới live) · 9 TC

**Đã phủ:** KSL_01… quyền khóa, sửa sau khóa.

**Live:** KPI CHỜ KHÓA / QUÁ HẠN KHÓA / ĐÃ KHÓA · tab Chờ khóa / Đã khóa · cột Lớp học, Giáo viên, Trạng thái · «Không có lớp chờ khóa…».

```
LMKSL  9 TC
├─ Mở màn, 3 KPI = 0                                     LMKSL_01 P0
├─ Tab Chờ khóa + câu rỗng                               LMKSL_02 P1
├─ Tab Đã khóa                                           LMKSL_03 P1
├─ Đọc «QUÁ HẠN KHÓA» / «trên trang này»                 LMKSL_04 P2
├─ Cột đủ 3 cột                                          LMKSL_05 P1
├─ Lớp QA-AUTOTEST đã kết thúc hiện tab Chờ khóa         LMKSL_06 P0
├─ Chưa đăng nhập mở /data-locks                         LMKSL_07 P0
├─ Viewport 1366                                         LMKSL_08 P2
└─ Viewport 390                                          LMKSL_09 P2
```

Happy: LMKSL_01, LMKSL_06. Bấm khóa: không viết lại KSL_01.

---

### LMHV · Hồ sơ học viên · 14 TC

**Đã phủ:** HVHS tạo/sửa/trùng/gộp/Excel; UIWHV chi tiết.

**Live:** Tìm theo họ tên · Lọc theo thôn · Hồ sơ tự đăng ký · Gộp hồ sơ trùng · cột Họ và tên, Thôn cư trú · «Chưa có hồ sơ học viên.» **Không thấy nút Thêm học viên.** Câu live: hồ sơ mới khi ghi danh hoặc khi xác nhận tự đăng ký.

```
LMHV  14 TC
├─ Mở danh sách, đọc câu live + 2 nút                    LMHV_01 P0
├─ Lưới rỗng: câu «Chưa có hồ sơ học viên.»              LMHV_02 P1
├─ Tìm trống                                             LMHV_03 P2
├─ Tìm họ tên không có                                   LMHV_04 P1
├─ Tìm có dấu                                            LMHV_05 P2
├─ Lọc thôn mặc định «Tất cả thôn» + đổi                 LMHV_06 P1
├─ Tìm + lọc thôn                                        LMHV_07 P2
├─ Cột đủ 2 cột live                                     LMHV_08 P1
├─ Bấm «Hồ sơ tự đăng ký» đúng URL                       LMHV_09 P0
├─ Bấm «Gộp hồ sơ trùng» mở được, không gộp dữ liệu mẫu  LMHV_10 P1
├─ Không có nút Thêm học viên — ghi nhận live            LMHV_11 P1
├─ Chưa đăng nhập mở /learners                           LMHV_12 P0
├─ Viewport 1366                                         LMHV_13 P2
└─ Viewport 390                                          LMHV_14 P2
```

Happy: LMHV_01, LMHV_09. Tạo hồ sơ / gộp thật: HVHS, không viết lại.

---

### LMTDK · Hồ sơ tự đăng ký · 16 TC

**Đã phủ:** gần như chưa có case mở màn web này.

**Live:** Tìm họ tên hoặc SĐT · tab Chờ xác nhận (0) / Đã xác nhận (0) / Từ chối (0) · cột Người đăng ký, Thôn cư trú, Điện thoại, Ngày đăng ký, Trạng thái · «Không có hồ sơ ở trạng thái này.» Câu live: hồ sơ được xác nhận mới dùng để ghi danh.

```
LMTDK  16 TC
├─ Mở /learner-registrations, đọc câu live               LMTDK_01 P0
├─ Tab Chờ xác nhận (0)                                  LMTDK_02 P1
├─ Tab Đã xác nhận (0)                                   LMTDK_03 P1
├─ Tab Từ chối (0)                                       LMTDK_04 P1
├─ Tìm trống                                             LMTDK_05 P2
├─ Tìm họ tên không có                                   LMTDK_06 P1
├─ Tìm theo SĐT không có                                 LMTDK_07 P1
├─ Tìm có dấu                                            LMTDK_08 P2
├─ Cột đủ 5 cột                                          LMTDK_09 P1
├─ Câu rỗng live                                         LMTDK_10 P1
├─ Dân tự đăng ký hồ sơ QA-AUTOTEST trên portal → hiện tab Chờ  LMTDK_11 P0
├─ Xác nhận hồ sơ đó → sang Đã xác nhận; hành vi nút live PENDING nếu chưa thấy nút  LMTDK_12 P0
├─ Từ chối một hồ sơ QA-AUTOTEST khác                    LMTDK_13 P1
├─ Chưa đăng nhập mở URL                                 LMTDK_14 P0
├─ Viewport 1366                                         LMTDK_15 P2
└─ Viewport 390                                          LMTDK_16 P2
```

Happy: LMTDK_01, _11, _12. D-22 chỉ nói tài khoản dân không cần duyệt; câu live hồ sơ học viên nói phải xác nhận mới ghi danh — không lấy D-22 làm expected cho hồ sơ. Lưới 0 dòng chưa thấy nút xác nhận → case _12/_13 ghi nhận UI khi đã có dòng QA-AUTOTEST.

---

### LMCN · Giấy chứng nhận · 14 TC

**Đã phủ:** TTKQ cấp/thu hồi (không viết lại happy cấp giấy).

**Live:** KPI ĐÃ CẤP NĂM NAY / CHỜ CẤP / ĐÃ THU HỒI / LỚP ĐÃ KHÓA · «chỉ lớp đã khóa số liệu mới cấp được» · cột Lớp học, Thời gian, Học viên, Đủ điều kiện, Đã cấp · «Chưa có lớp đã khóa.» Probe không thấy nút cấp trên list 0 lớp.

```
LMCN  14 TC
├─ Mở màn, 4 KPI = 0                                     LMCN_01 P0
├─ Câu «chỉ lớp đã khóa số liệu mới cấp được giấy»       LMCN_02 P1
├─ Lưới rỗng + «0 lớp đã khóa»                           LMCN_03 P1
├─ Cột đủ 5 cột                                          LMCN_04 P1
├─ Không có lớp khóa: không cấp được (không có nút hoặc nút chặn)  LMCN_05 P0
├─ Lớp QA-AUTOTEST đã kết thúc chưa khóa: không hiện / không cấp  LMCN_06 P0
├─ Lớp QA-AUTOTEST đã khóa: hiện trên lưới               LMCN_07 P0
├─ Đọc Đủ điều kiện / Đã cấp trên dòng đó — ghi số, không bịa công thức  LMCN_08 P1
├─ Breadcrumb Tổ chức lớp / Giấy chứng nhận              LMCN_09 P2
├─ KPI khớp số dòng lưới                                 LMCN_10 P1
├─ Năm học chưa cấu hình: KPI năm nay — ghi nhận         LMCN_11 P2
├─ Chưa đăng nhập mở /certificates                       LMCN_12 P0
├─ Viewport 1366                                         LMCN_13 P2
└─ Viewport 390                                          LMCN_14 P2
```

Happy: LMCN_01, _07. Cấp giấy / thu hồi: TTKQ, không viết lại.

---

### LMDT · Đơn vị phối hợp · 48 TC

**Đã phủ:** TTHS đối tác (happy thêm đơn vị nghiệp vụ). Case mới bám **form live**.

**Live danh sách:** Tìm theo tên đơn vị · Lọc loại · Thêm đơn vị · tab Đơn vị / Đề xuất mở lớp · KPI 4 ô = 0 · cột Đơn vị, Liên hệ, Đề xuất, Lớp đã mở, Trạng thái.

**Live form:** `* Tên đơn vị` · `* Loại đơn vị` · Người liên hệ (Tùy chọn) · Điện thoại (Tùy chọn) · Email (Tùy chọn) · Ghi chú (Tùy chọn) · checkbox «Đang phối hợp (bỏ chọn để ngừng nhận đề xuất mới)» · Hủy · Đóng.

```
LMDT  48 TC
├─ [EP] Happy ........................................... 6
│  ├─ Mở danh sách, KPI + tab + cột                      LMDT_01 P0
│  ├─ Mở form Thêm, đủ nhãn live                         LMDT_02 P0
│  ├─ Thêm đơn vị chỉ đủ 2 ô * , tùy chọn trống          LMDT_03 P0
│  ├─ Thêm đơn vị đủ cả ô tùy chọn                       LMDT_04 P0
│  ├─ Mở lại đơn vị vừa tạo, đúng từng ô                 LMDT_05 P0
│  └─ Tab Đề xuất mở lớp (0 đề xuất)                     LMDT_06 P1
├─ [EP] Tìm / lọc ....................................... 7
│  ├─ Tìm trống                                          LMDT_07 P2
│  ├─ Tìm đúng tên vừa tạo                               LMDT_08 P0
│  ├─ Tìm không có                                       LMDT_09 P1
│  ├─ Tìm có dấu                                         LMDT_10 P2
│  ├─ Lọc loại mặc định «Mọi loại đơn vị» + đổi          LMDT_11 P1
│  ├─ Tìm + lọc loại                                     LMDT_12 P2
│  └─ KPI tăng 1 sau khi thêm QA-AUTOTEST                LMDT_13 P1
├─ [CL] Tên đơn vị ...................................... 7
│  ├─ Mặc định trống *                                   LMDT_14 P1
│  ├─ Bỏ trống → không lưu                               LMDT_15 P0
│  ├─ Chỉ khoảng trắng                                   LMDT_16 P1
│  ├─ Trim — ghi nhận                                    LMDT_17 P2
│  ├─ Ký tự đặc biệt                                     LMDT_18 P2
│  ├─ Emoji                                              LMDT_19 P2
│  └─ Đo MAX, không BVA giả                              LMDT_20 P2  ⚠0
├─ [CL] Loại đơn vị ..................................... 5
│  ├─ Mặc định placeholder                               LMDT_21 P1
│  ├─ Mở danh sách, chép đủ giá trị live                 LMDT_22 P1
│  ├─ Chọn từng loại (mỗi loại 1 lần lưu trong cùng case hoặc tách — tách: giữ 1 case/loại nếu ≤5 loại; >5 thì mỗi loại 1 case, cộng thêm lúc gen sau khi chép list)  LMDT_23 P0
│  ├─ Bỏ trống loại → không lưu                          LMDT_24 P0
│  └─ Đổi loại rồi Hủy: không tạo                        LMDT_25 P2
├─ [CL] Liên hệ / ĐT / Email / Ghi chú .................. 14
│  ├─ Liên hệ trống vẫn lưu (Tùy chọn)                   LMDT_26 P1
│  ├─ Liên hệ có dấu                                     LMDT_27 P1
│  ├─ ĐT trống vẫn lưu                                   LMDT_28 P1
│  ├─ ĐT 0912345678                                      LMDT_29 P1
│  ├─ ĐT chữ                                             LMDT_30 P1
│  ├─ ĐT thiếu số — độ dài chuẩn PENDING, ghi nhận       LMDT_31 P2
│  ├─ Email trống vẫn lưu                                LMDT_32 P1
│  ├─ Email hợp lệ dạng chữ@không-phải-hộp-thư-thật      LMDT_33 P1
│  ├─ Email thiếu @                                      LMDT_34 P1
│  ├─ Email thiếu miền                                   LMDT_35 P1
│  ├─ Email khoảng trắng giữa                            LMDT_36 P2
│  ├─ Ghi chú trống vẫn lưu                              LMDT_37 P1
│  ├─ Ghi chú xuống dòng                                 LMDT_38 P2
│  └─ Ghi chú ký tự đặc biệt                             LMDT_39 P2
├─ [CL] Checkbox + nút .................................. 6
│  ├─ Checkbox mặc định (ghi nhận tick hay không)        LMDT_40 P1
│  ├─ Bỏ tick Đang phối hợp, lưu, lưới đúng trạng thái   LMDT_41 P1
│  ├─ Tick lại, lưu                                      LMDT_42 P1
│  ├─ Hủy form: không tạo                                LMDT_43 P1
│  ├─ Đóng form đã nhập                                  LMDT_44 P2
│  └─ Double-click lưu: 1 đơn vị                         LMDT_45 P1
└─ [AUTHZ][AUDIT] ....................................... 3
   ├─ Chưa đăng nhập mở /partners                        LMDT_46 P0
   ├─ Viewport 1366                                      LMDT_47 P2
   └─ Viewport 390                                       LMDT_48 P2
```

Happy: LMDT_01…_05, _08.

**Ma trận form Thêm đơn vị:** Tên _14/_03/_17/_18/_15/_16/_20; Loại _21/_23/_24; Liên hệ _26/_27; ĐT _28/_29/_30; Email _32/_33/_34/_35/_36; Ghi chú _37/_38/_39; Checkbox _40/_41/_42.

Loại đơn vị: số case = số giá trị live sau khi mở droplist lúc gen; blueprint giữ tối thiểu 1 case chọn loại + liệt kê. Nếu live có 4 loại thì LMDT_23 tách 23a không dùng — ID liền: thêm LMDT_49… nếu nhiều loại. Tạm tính **48** với 1 case «chọn một loại hợp lệ» + 1 case «chép đủ list». QA muốn mỗi loại một happy thì cộng thêm lúc duyệt.

---

## MAI — Wave L2 (chi tiết cùng mức L1)

QA 24/12: «mai cần bung chi tiết cùng mức». Cây đầy đủ, đếm 768, chỗ hở L2: `blueprint_live_mai_20261224.md`.

Tóm tắt nhóm: Tổng quan · Hồ sơ TT · Kế hoạch · Chỉ tiêu · Khảo sát · Dữ liệu cá nhân · Kinh phí · Hỗ trợ · CS3 · CS6 · Minh chứng · Báo cáo · Chỉ số TT 42 · Giải trình · Thẩm định · Thông báo · Liên xã · Tự học · Kho · Học liệu tỉnh · 11 màn Sở · 2 portal.

Không dùng «Kế hoạch 1», 2 tài liệu kho mẫu, số portal Sở làm oracle.

---

## MA TRẬN PHỦ hôm nay (kỹ thuật)

| Màn | EP | BVA | DT | ST | EG | CL | AUTHZ | AUDIT |
|---|---|---|---|---|---|---|---|---|
| LMLOP | 22 | 2 (2000 không; sĩ số ⚠0) | 1 | 6 | 18 | 32 | 1 | 2 |
| LMCT | 14 | 3 (1999/2000/2001) | – | 6 | 8 | 16 | 1 | 2 |
| LMDH | 12 | ⚠0 ngưỡng | – | – | 2 | 3 | 1 | 2 |
| LMLICH | 10 | – | – | – | 3 | 1 | 1 | 2 |
| LMDK | 11 | – | – | 1 | – | 1 | 1 | 2 |
| LMDD | 8 | – | – | – | 3 | 1 | 1 | 2 |
| LMSL | 6 | – | – | – | 1 | 1 | 1 | 2 |
| LMKSL | 6 | – | – | – | – | 1 | 1 | 2 |
| LMHV | 9 | – | – | – | 1 | 2 | 1 | 2 |
| LMTDK | 11 | – | – | 2 | 1 | 1 | 1 | 2 |
| LMCN | 8 | – | – | 2 | – | 2 | 1 | 2 |
| LMDT | 13 | ⚠0 MAX tên | – | 3 | 12 | 17 | 1 | 2 |

Cột BVA chỉ có số khi UI đã ghi (mô tả 2000). Chỗ khác `⚠0` hoặc `–`.

Đếm mặc định / hợp lệ / không hợp lệ (xấp xỉ, khớp cây): hôm nay nghiêng về control live — mỗi form có đủ mặc định và hợp lệ trước case lỗi (R-23).

---

## Chỗ hở (không bịa expected)

| Mã | Câu | Ảnh hưởng |
|---|---|---|
| Q-EL-01 | Thiếu TK vai trò | AUTHZ / thôn / dân → BLOCKED |
| Q-EL-109 | SMS/Zalo — thuộc mai | LMTB |
| Q-EL-169 | Design thiếu form tạo lớp | LMLOP_02 đối chiếu design |
| Mới khi duyệt | Form Tạo lớp live không có Khóa / GV / Điểm học — D-16 còn 3 tầng? | LMLOP_03 bước nhập |
| Mới khi duyệt | Banner thiếu điểm: chặn nút Tạo lớp hay vẫn lưu? | LMLOP_76 _77 |
| Mới khi duyệt | Sĩ số = 0 có lưu không? | LMLOP_70 |
| Mới khi duyệt | Hồ sơ tự đăng ký: nút xác nhận / từ chối nằm đâu khi lưới có dòng? | LMTDK_12 _13 |
| Mới khi duyệt | Điểm học tạo ở màn nào nếu list không có Thêm? | LMDH_13 _20 |
| Mới khi duyệt | Trim khoảng trắng tên lớp / tên CT / tên đơn vị? | các case trim |
| Năm học | Tenant chưa cấu hình năm học / mốc sổ / ngưỡng | LMCN_11, mai LMTQ / LM3 / LM6 / LMMC / LM42 |

Câu mới mở vào `pending/` **khi QA duyệt blueprint**, mã nối Q-EL-197+. Không mở trước.

## Not covered đợt này

- 1957 case cũ — giữ nguyên ID.
- UIWCH 128 — chạy một lần, không nhân theo 12 màn.
- Lane security §19.
- App mobile.
- UBND xã / thôn / `/organization`.

---

**[Morgan] L1 đã duyệt 309. L2 bung xong — 768 TC mai. Tổng dự kiến 1077.**

Cây mai: `projects/ELearning/testcases/live-bo-sung/blueprint_live_mai_20261224.md`

Trước khi gen L2, bạn xem giúp:
1. 768 case mai đã đủ dày chưa?
2. Có nhánh thừa không?
3. Cây Sở đang rút theo nhóm — cần in từng ID như form Kế hoạch không?
4. Gõ **`ok mai`** để gen 768. L1 309 vẫn gen theo `ok` trước đó.

Chưa có `ok mai` thì chưa sinh case L2.
