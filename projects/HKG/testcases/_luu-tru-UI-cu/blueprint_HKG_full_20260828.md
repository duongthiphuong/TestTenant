# Blueprint — HKG Full / Regression (Web + Mobile delta)

FEATURE: HKG Full Regression — nghiệp vụ đầy đủ ngoài smoke  
prefix `HKG_REG` · **dự kiến 286 TC mới** (`HKG_REG_001`…`286`) + **8 charter ET**  
Ngày: 2026-08-28 · Morgan (gen-tc-manual Phase 3)  
Spec: `README.md` §3–§4 · `Module Họp Không Giấy.xlsx` (~180 UC) · `Thao tác cho từng thành phần tham gia.xlsx` · test report khách (`INVENTORY-reuse-pass.md`)  
Quan hệ bộ smoke: **`HKG_SM_01…105` giữ nguyên, không duplicate** — bộ full bổ sung depth; chạy regression = smoke + REG (hoặc merge Excel sau khi duyệt).

## Nguyên tắc phạm vi (QA chọn A — blueprint full)

| Quyết định | Chi tiết |
|---|---|
| **Không copy 2.000+ case report khách** | Baseline admin đã PASS — full chỉ **delta + ma trận + Untest có giá trị** |
| **Không regen smoke** | `K-06` — smoke đã review Jordan + QA; full nối thêm `HKG_REG_*` |
| **Một file Excel** | **Đã chốt `D-18`** — `testcase_HKG_shared_20260828.xlsx`: SM_01…105 + REG_001…286 |
| **3 wave ưu tiên** | Wave 1 P0 → Wave 2 P1 → Wave 3 P2; gen theo wave sau duyệt |
| **D-17 ngoài phạm vi** | Tọa độ · chat emoji · kết luận CV/VB · giao việc — không sinh |
| **D-07 mobile** | APK: luồng trong phiên đã có smoke; full mobile = **delta** ngoài checklist 25/8 |
| **Nền tảng** | Ghi `[Web]` / `[Mobile]` / `[Both]` đầu tên case (cùng quy ước smoke) |
| **Dữ liệu** | Tiền tố `QA-AUTOTEST` · ★ dọn cuối case/chuỗi · alias `account.md` |

## Ước lượng tổng

| Wave | Module | TC mới | Charter |
|---:|---|---:|---:|
| 1 P0 | MOD-F01…F04 | 110 | 4 |
| 2 P1 | MOD-F05…F08 | 109 | 3 |
| 3 P2 | MOD-F09…F13 | 67 | 1 |
| — | **Tổng HKG_REG** | **286** | **8** |
| *(tham chiếu)* | HKG_SM smoke | 105 | 4 |
| *(tổng executable)* | Smoke + Full | **391** | **12** |

ID: `HKG_REG_001` … `HKG_REG_286` (liên tục, không nhảy số).

---

```
FEATURE: HKG Full Regression          prefix HKG_REG          286 TC + 8 charter
│
├─ MOD-F01  Cấu hình phiên họp — vòng đời & cấu hình sâu .......... 38 TC
│  ├─ [ST]  Vòng đời phiên (đầy đủ) .............................. 14
│  │   ├─ Nháp ──gửi duyệt──► Chờ duyệt ──duyệt──► Công bố .... REG_001  High  [Web]
│  │   ├─ Chờ duyệt ──từ chối(+lý do)──► Nháp ──sửa──► gửi lại .. REG_002  High  [Web]
│  │   ├─ Công bố ──bắt đầu(chủ trì)──► Đang diễn ra ──kết thúc──► Đã kết thúc REG_003  High  [Both]
│  │   ├─ ✗ Bắt đầu từ Nháp / Chờ duyệt ......................... REG_004  Medium [Web]
│  │   ├─ ✗ Sửa/xóa khi Đã kết thúc (D-09) ...................... REG_005  Medium [Web]
│  │   ├─ ✗ Khôi phục khi Đã hủy (D-09) ......................... REG_006  Medium [Web]
│  │   ├─ Hủy phiên (người tạo) + thông báo ..................... REG_007  High  [Web]  *(delta SM_92)*
│  │   ├─ Hủy phiên (QL lịch đơn vị) ............................ REG_008  High  [Web]
│  │   ├─ Sửa sau Công bố → phải duyệt lại ...................... REG_009  High  [Web]  *(delta SM_87)*
│  │   ├─ Sao chép phiên → tiêu đề trống (UC) · nhập → Nháp · REG_010  Medium [Web]  *(delta SM_85 · D-20)*
│  │   ├─ ✗ Gửi duyệt khi thiếu field bắt buộc cấu hình ........ REG_011  Medium [Web]
│  │   ├─ ✗ Duyệt phiên khi user không có quyền QL lịch đơn vị .. REG_012  High  [Web]
│  │   ├─ Thông báo khi duyệt / từ chối / hủy (quan sát có gửi) REG_013  Medium [Web]  *(Q-HKG-22)*
│  │   └─ Trạng thái badge khớp D-08 trên list + chi tiết ..... REG_014  Medium [Both]
│  ├─ [DT]  Toggle «Công bố» × quyền chuẩn bị tài liệu ........... 4
│  │   ├─ off → chuẩn bị TL trước & sau công bố ................. REG_015  High  [Web]
│  │   ├─ on → chuẩn bị TL chỉ sau công bố ...................... REG_016  High  [Web]
│  │   ├─ ✗ Thêm TL trước công bố khi toggle on ................. REG_017  High  [Web]
│  │   └─ ✗ Gửi duyệt TL trước công bố khi toggle on ............ REG_018  High  [Web]
│  ├─ [EP]  Thành phần tham dự (cấu hình) ........................ 10
│  │   ├─ Thêm cá nhân + đơn vị + nhóm người dùng ............... REG_019  High  [Web]
│  │   ├─ Thêm khách mời ........................................ REG_020  High  [Web]
│  │   ├─ Gán chủ trì · thư ký · hỗ trợ · quản trị phiên ........ REG_021  High  [Web]
│  │   ├─ Gán người duyệt/chuẩn bị tài liệu theo chủ đề ......... REG_022  High  [Web]  *(BLOCKED Q-HKG-01)*
│  │   ├─ Xóa thành phần trước công bố ........................... REG_023  Medium [Web]
│  │   ├─ ✗ Xóa chủ trì duy nhất ................................ REG_024  Medium [Web]
│  │   ├─ Phiên nhiều nội dung — thêm 2 nội dung + thứ tự ....... REG_025  High  [Web]
│  │   ├─ Bắt đầu/kết thúc từng nội dung trong phiên ............ REG_026  High  [Both]
│  │   ├─ Gắn phiếu vào phiên (cấu hình, chưa khởi chạy) ......... REG_027  High  [Web]
│  │   └─ Cấu hình giấy mời (nội dung + phát hành) .............. REG_028  Medium [Web]
│  ├─ [EP]  Lên lịch / thời gian (mở rộng smoke UC-14) ........... 6
│  │   ├─ *(Smoke SM_53–58 đã phủ happy+EG cơ bản — REG chỉ delta)*
│  │   ├─ Phiên qua ngày (bắt đầu hôm nay, kết thúc ngày mai) .... REG_029  Medium [Web]
│  │   ├─ Đổi giờ sau khi đã Công bố → duyệt lại? (quan sát) .... REG_030  Medium [Web]  *(Q-HKG-23)*
│  │   ├─ Múi giờ / hiển thị lịch đơn vị ........................ REG_031  Low    [Web]
│  │   ├─ ✗ Trùng phòng cùng khung giờ (nếu hệ chặn) ............ REG_032  Medium [Web]  *(Q-HKG-24)*
│  │   ├─ Filter/tìm phiên trên grid cấu hình ................... REG_033  Low    [Web]
│  │   └─ Export/in giấy mời từ cấu hình (nếu có nút) ........... REG_034  Low    [Web]
│  ├─ [EG]  Mail/SMS cấu hình phiên .............................. 4
│  │   ├─ Bật gửi mail mời — quan sát (Untest report) ........... REG_035  Low    [Web]  *(Q-HKG-25 → Not test/BLOCKED)*
│  │   ├─ Bật SMS — quan sát .................................... REG_036  Low    [Web]  *(Q-HKG-25)*
│  │   ├─ ✗ Template mail trống / thiếu placeholder ............. REG_037  Medium [Web]
│  │   └─ ✗ Gửi thử khi chưa công bố ............................ REG_038  Medium [Web]
│  └─ [ET]  Charter ET-F01 · Phiên 3 nội dung + 2 phiếu + toggle công bố · 60 phút
│
├─ MOD-F02  Vòng đời tài liệu phiên họp ............................ 30 TC
│  ├─ [ST]  Chu trình tài liệu ................................... 12
│  │   ├─ Thành viên thêm → Chờ duyệt → Duyệt → hiện người dự .. REG_039  High  [Web]
│  │   ├─ Chủ trì/thư ký thêm → mặc định Đã duyệt ............... REG_040  High  [Web]
│  │   ├─ Từ chối duyệt (+ lý do) → xóa được .................... REG_041  High  [Web]
│  │   ├─ Thu hồi (người gửi) → sửa → gửi lại ................... REG_042  High  [Web]
│  │   ├─ ✗ Xóa khi đang Chờ duyệt (phải thu hồi trước) ......... REG_043  High  [Web]
│  │   ├─ ✗ Sửa file khi đã Duyệt (phải thu hồi/gửi lại) ........ REG_044  High  [Web]
│  │   ├─ Duyệt viên A duyệt đúng chủ đề được gán .............. REG_045  High  [Web]  *(BLOCKED Q-HKG-01)*
│  │   ├─ ✗ Duyệt viên B duyệt chủ đề không thuộc quyền ........ REG_046  High  [Web]
│  │   ├─ Chuỗi: gửi → thu hồi → gửi → duyệt (fixture) .......... REG_047  High  [Web]
│  │   ├─ Tài liệu tab Cá nhân vs Phiên họp (mobile) ............ REG_048  Medium [Mobile]  *(delta SM_21)*
│  │   ├─ Chọn từ thư viện dùng chung vào phiên ................. REG_049  High  [Web]
│  │   └─ ✗ Upload file sai định dạng ........................... REG_050  Medium [Web]  *(Q-HKG-26 — không bịa MB)*
│  ├─ [DT]  Ai thấy gì (README §4.2) .............................. 12
│  │   ├─ Người dự: chỉ TL phiên đã duyệt + TL của mình ......... REG_051  High  [Web]
│  │   ├─ Đại diện đơn vị: + TL mọi người trong đơn vị gửi lên . REG_052  High  [Web]
│  │   ├─ Duyệt viên: thấy hàng chờ chủ đề mình .................. REG_053  High  [Web]
│  │   ├─ Quản trị/chủ trì/thư ký: thấy tất cả .................. REG_054  High  [Web]
│  │   ├─ ✗ Người dự không thấy TL Chờ duyệt của người khác .... REG_055  High  [Web]
│  │   ├─ ✗ Khách mời không thấy TL nội bộ chưa duyệt .......... REG_056  Medium [Web]
│  │   ├─ Hỗ trợ: xem được, không thêm/sửa TL cuộc họp .......... REG_057  High  [Web]
│  │   ├─ Quản trị phiên: sửa TL mọi trạng thái ................. REG_058  High  [Web]  *(delta SM_73)*
│  │   ├─ Ghi chú cá nhân → đồng bộ chú thích TL (nếu có) ....... REG_059  Medium [Both]
│  │   ├─ Tải xuống / in tài liệu đã duyệt ...................... REG_060  Medium [Both]
│  │   ├─ Version/history tài liệu (nếu UI có) .................. REG_061  Low    [Web]  *(Q-HKG-27)*
│  │   └─ ✗ Truy cập link tài liệu phiên khác (IDOR) ............ REG_062  High  [Web]
│  ├─ [EG]  Biên & lỗi upload .................................... 6
│  │   ├─ Tên file trùng trong cùng phiên ....................... REG_063  Medium [Web]
│  │   ├─ ✗ Gửi duyệt khi chưa chọn chủ đề duyệt ................ REG_064  Medium [Web]
│  │   ├─ ✗ Từ chối bỏ trống lý do (nếu bắt buộc) .............. REG_065  Medium [Web]
│  │   ├─ File 0 byte ........................................... REG_066  Medium [Web]
│  │   ├─ PDF hỏng (shared fixture) ............................. REG_067  Medium [Web]
│  │   └─ ✗ Upload vượt ngưỡng (BLOCKED đến Q-HKG-26) ........... REG_068  Medium [Web]
│  └─ [ET]  Charter ET-F02 · Ma trận 4 vai × 3 trạng thái TL trên cùng phiên · 45 phút
│
├─ MOD-F03  Màn hình chờ (full) .................................... 26 TC
│  ├─ [EP]  Thông tin & thao tác cơ bản .......................... 8
│  │   ├─ Xem chi tiết phiên (thời gian, địa điểm, TP) .......... REG_069  High  [Web]
│  │   ├─ Xác nhận tham dự ...................................... REG_070  High  [Web]  *(delta SM_40)*
│  │   ├─ Báo vắng .............................................. REG_071  Medium [Web]  *(delta SM_41)*
│  │   ├─ Xem giấy mời trên màn chờ ............................. REG_072  Medium [Web]  *(delta SM_93)*
│  │   ├─ Tài liệu cá nhân trên màn chờ ......................... REG_073  High  [Web]
│  │   ├─ Sơ đồ chỗ ngồi (web) .................................. REG_074  Medium [Web]  *(Q-HKG-28)*
│  │   ├─ Deep link thông báo [Mời] → màn chờ ................... REG_075  High  [Web]  *(delta SM_72 · Q-HKG-20)*
│  │   └─ Mobile màn chờ (nếu build có) ......................... REG_076  Medium [Mobile]  *(D-07 ngoài APK — Not test)*
│  ├─ [ST]  Trạng thái tham dự trên màn chờ ...................... 6
│  │   ├─ Chưa xác nhận → Xác nhận → badge đổi .................. REG_077  High  [Web]
│  │   ├─ Chưa xác nhận → Báo vắng .............................. REG_078  Medium [Web]
│  │   ├─ ✗ Báo vắng sau khi đã xác nhận (quan sát) ............. REG_079  Medium [Web]  *(Q-HKG-29)*
│  │   ├─ ✗ Xác nhận sau khi đã báo vắng ........................ REG_080  Medium [Web]
│  │   ├─ Phiên đã hủy — màn chờ không thao tác ................. REG_081  High  [Web]
│  │   └─ Phiên đã kết thúc — chỉ xem ........................... REG_082  Medium [Web]
│  ├─ [EP]  Ủy quyền từ màn chờ (kiểu 1) ........................ 8
│  │   ├─ Ủy quyền cho cá nhân — gửi yêu cầu .................... REG_083  High  [Web]  *(delta SM_59)*
│  │   ├─ Người nhận đồng ý → quyền như người dự ................ REG_084  High  [Web]  *(delta SM_60)*
│  │   ├─ Người nhận từ chối → phiên biến mất lịch cá nhân họ .. REG_085  High  [Web]
│  │   ├─ Huỷ ủy quyền đã gửi ................................... REG_086  Medium [Web]  *(delta SM_90)*
│  │   ├─ ✗ Biểu quyết khi ủy quyền chưa đồng ý ................. REG_087  High  [Web]  *(delta SM_42)*
│  │   ├─ ✗ Khởi chạy phiếu khi chưa xác nhận/ủy quyền .......... REG_088  High  [Web]  *(delta SM_28)*
│  │   ├─ ✗ Xem kết quả phiếu khi chưa xác nhận .................. REG_089  High  [Web]  *(delta SM_39)*
│  │   └─ Menu ủy quyền global vs trong phiên (quan sát) ........ REG_090  Medium [Web]  *(Q-HKG-19)*
│  ├─ [EG]  Biên màn chờ ......................................... 4
│  │   ├─ ✗ Ủy quyền cho chính mình ............................. REG_091  Medium [Web]
│  │   ├─ ✗ Ủy quyền cho người không thuộc đơn vị (nếu chặn) .... REG_092  Medium [Web]
│  │   ├─ Phiên không được mời — không vào màn chờ .............. REG_093  High  [Web]  *(delta SM_07)*
│  │   └─ Hết hạn/deadline xác nhận (nếu có) .................... REG_094  Low    [Web]  *(Q-HKG-30)*
│  └─ [ET]  Charter ET-F03 · Màn chờ → ủy quyền → đồng ý → vào phiên vote · 40 phút
│
├─ MOD-F04  Ủy quyền — ma trận 8 tổ hợp + kiểu 2 ................. 16 TC
│  ├─ [DT]  8 tổ hợp (sheet Phân tích ủy quyền) .................. 8
│  │   ├─ Combo 1: cá nhân → cá nhân đã mời ..................... REG_095  High  [Web]
│  │   ├─ Combo 2: cá nhân → cá nhân chưa mời ................... REG_096  High  [Web]
│  │   ├─ Combo 3: cá nhân → đơn vị đã mời ...................... REG_097  High  [Web]
│  │   ├─ Combo 4: cá nhân → đơn vị chưa mời .................... REG_098  High  [Web]
│  │   ├─ Combo 5: đơn vị → thành viên (QL lịch) ................ REG_099  High  [Web]
│  │   ├─ Combo 6: hai đơn vị cùng mời — QL đơn vị A ủy quyền ... REG_100  High  [Web]
│  │   ├─ Combo 7: nhận nhiều ủy quyền — đồng ý một → hủy còn lại REG_101  High  [Web]  *(delta SM_89)*
│  │   └─ Combo 8: đa nguồn + từ chối một nhánh ................ REG_102  Medium [Web]
│  ├─ [ST]  Kiểu 2 — QL lịch đơn vị ủy quyền thay đơn vị ....... 4
│  │   ├─ QL đơn vị ủy quyền thành viên trong đơn vị .......... REG_103  High  [Web]
│  │   ├─ Thành viên đồng ý → đi họp thay đơn vị ................ REG_104  High  [Web]
│  │   ├─ ✗ Thành viên ngoài đơn vị (nếu chặn) .................. REG_105  Medium [Web]
│  │   └─ Huỷ ủy quyền kiểu 2 + thông báo ...................... REG_106  Medium [Web]
│  ├─ [EG]  Biên ủy quyền ....................................... 4
│  │   ├─ ✗ Ủy quyền khi đã báo vắng ........................... REG_107  Medium [Web]
│  │   ├─ ✗ Ủy quyền vòng (A→B, B→C) ............................ REG_108  Medium [Web]  *(Q-HKG-31)*
│  │   ├─ ✗ Đồng ý ủy quyền sau khi phiên đã bắt đầu ............ REG_109  Medium [Web]
│  │   └─ Lịch cá nhân người nhận hiển thị tên cả hai ............ REG_110  Medium [Web]
│  └─ [ET]  Charter ET-F04 · Chạy lần lượt combo 5+6+7 trên 1 phiên · 50 phút
│
├─ MOD-F05  Tham gia phiên — điều hành & phát biểu (full) ........ 28 TC
│  ├─ [ST]  Điều hành chương trình ............................... 8
│  │   ├─ Bắt đầu phiên → bắt đầu nội dung 1 → kết thúc nội dung REG_111  High  [Both]
│  │   ├─ Chuyển nội dung 2 trong cùng phiên .................... REG_112  High  [Both]
│  │   ├─ Kết thúc điểm danh (nếu tách bước) .................... REG_113  Medium [Web]  *(Q-HKG-32)*
│  │   ├─ ✗ Bắt đầu nội dung khi phiên chưa bắt đầu .............. REG_114  Medium [Web]
│  │   ├─ ✗ Kết thúc phiên khi còn nội dung đang mở ............. REG_115  Medium [Web]  *(Q-HKG-33)*
│  │   ├─ Thư ký điểm danh hộ ................................... REG_116  High  [Web]
│  │   ├─ Quản trị phiên điểm danh hộ ........................... REG_117  High  [Web]
│  │   └─ Điểm danh tự động (toggle) — quan sát ................. REG_118  Low    [Web]  *(D-17 adj — quan sát only)*
│  ├─ [EP]  Phát biểu — đầy đủ ................................... 10
│  │   ├─ Đăng ký → duyệt → thực hiện → kết thúc ............... REG_119  High  [Both]  *(delta SM_13–16)*
│  │   ├─ Chỉ định phát biểu từ danh sách TP .................... REG_120  High  [Web]  *(Q-HKG-16 · SM_75)*
│  │   ├─ Chỉ định từ sơ đồ chỗ ngồi ............................ REG_121  Medium [Web]  *(Q-HKG-28)*
│  │   ├─ Chỉ định vắng mặt (điều hành) ......................... REG_122  Medium [Web]  *(delta SM_94)*
│  │   ├─ Huỷ đăng ký trước khi duyệt ........................... REG_123  Medium [Both]  *(delta SM_14)*
│  │   ├─ ✗ Phát biểu khi chưa được duyệt ....................... REG_124  High  [Both]
│  │   ├─ Thứ tự phát biểu / hàng đợi ........................... REG_125  Medium [Both]
│  │   ├─ Feed diễn biến ghi sự kiện biểu quyết ................. REG_126  Medium [Both]  *(delta SM_18)*
│  │   ├─ Hỗ trợ: thực hiện hỗ trợ, không sửa TL ................ REG_127  High  [Web]
│  │   └─ Mobile wizard phát biểu (nếu khác web) ................ REG_128  Medium [Mobile]
│  ├─ [EP]  Điểm danh & thống kê (mở rộng smoke) ................. 6
│  │   ├─ *(SM_09–11, SM_52 smoke — REG delta số liệu đa vai)* ...
│  │   ├─ Thống kê theo đơn vị (nếu UI có) ...................... REG_129  Medium [Web]
│  │   ├─ Khách mời điểm danh cá nhân ........................... REG_130  High  [Web]  *(BLOCKED Q-HKG-01)*
│  │   ├─ ✗ Vote khi báo vắng ................................... REG_131  High  [Both]
│  │   ├─ ✗ Điểm danh hộ khi không có quyền ..................... REG_132  High  [Web]
│  │   ├─ Export danh sách TP (nếu có) .......................... REG_133  Low    [Web]
│  │   └─ Badge ✓/✗ trên danh sách TP khớp thao tác ............. REG_134  Medium [Both]
│  ├─ [EG]  Biên tham dự ......................................... 4
│  │   ├─ Vào phiên qua nút «Tham gia» từ màn chờ ................ REG_135  High  [Both]  *(Q-HKG-18)*
│  │   ├─ ✗ Vào phiên khi chưa công bố ........................... REG_136  High  [Web]
│  │   ├─ Reload trang giữ trạng thái phiên ...................... REG_137  Medium [Both]
│  │   └─ Hai tab cùng user cùng phiên ............................ REG_138  Low    [Web]
│  └─ [ET]  Charter ET-F05 · Chủ trì duyệt phát biểu liên tục + 2 phiếu · 45 phút  *(delta ET-02 smoke)*
│
├─ MOD-F06  Quản trị phiên họp (tab Quản trị) ..................... 22 TC
│  ├─ [EP]  Quản trị thành phần .................................. 8
│  │   ├─ Thêm/xóa TP trên tab Quản trị ......................... REG_139  High  [Web]
│  │   ├─ Đổi vai trò TP (chủ trì ↔ thư ký) ..................... REG_140  High  [Web]
│  │   ├─ Chỉ định vắng mặt hàng loạt ........................... REG_141  Medium [Web]
│  │   ├─ ✗ User không quản trị không vào tab ................... REG_142  High  [Web]  *(delta SM_91)*
│  │   ├─ Sửa trạng thái tham dự TP ............................. REG_143  High  [Web]
│  │   ├─ Gửi thông báo nhắc TP (nếu có) ........................ REG_144  Low    [Web]
│  │   ├─ Lọc/tìm TP trên tab ................................... REG_145  Low    [Web]
│  │   └─ ✗ Xóa chủ trì duy nhất trên tab QT ................... REG_146  Medium [Web]
│  ├─ [EP]  Quản trị tài liệu .................................... 8
│  │   ├─ Thêm TL mới trên tab QT ............................... REG_147  High  [Web]  *(delta SM_73)*
│  │   ├─ Sửa metadata TL ....................................... REG_148  Medium [Web]
│  │   ├─ Duyệt/từ chối TL trên tab QT .......................... REG_149  High  [Web]
│  │   ├─ Thu hồi TL thay người gửi ............................. REG_150  High  [Web]
│  │   ├─ Xóa TL ở trạng thái được phép ......................... REG_151  Medium [Web]
│  │   ├─ ✗ Thư ký không tab QT (nếu chỉ quản trị) .............. REG_152  Medium [Web]
│  │   ├─ Upload TL trực tiếp tab QT ............................ REG_153  High  [Web]
│  │   └─ Gắn TL vào nội dung cụ thể ............................. REG_154  Medium [Web]
│  ├─ [EP]  Quản trị phiếu trên phiên ............................ 6
│  │   ├─ Gắn/bỏ phiếu trên tab QT ............................... REG_155  High  [Web]
│  │   ├─ Khởi chạy phiếu từ tab QT ............................. REG_156  High  [Web]  *(D-04)*
│  │   ├─ Kết thúc/công bố từ tab QT ............................ REG_157  High  [Web]
│  │   ├─ ✗ Khởi chạy khi chưa gắn phiếu ........................ REG_158  Medium [Web]
│  │   ├─ Xem kết quả tổng hợp tab QT ........................... REG_159  High  [Web]
│  │   └─ ✗ Thành viên thường không thấy tab QT ................. REG_160  High  [Web]
│  └─ [ET]  Charter ET-F06 · Quản trị sửa TP+TL+phiếu trong phiên đang diễn ra · 40 phút
│
├─ MOD-F07  Phiếu biểu quyết — admin & vòng đời ................... 31 TC
│  ├─ [EP]  Mẫu phiếu (CRUD rút gọn) ............................. 8
│  │   ├─ Tạo mẫu phiếu mới ..................................... REG_161  High  [Web]
│  │   ├─ Sửa mẫu — thêm/xóa câu hỏi ............................. REG_162  High  [Web]
│  │   ├─ Sao chép mẫu .......................................... REG_163  Medium [Web]
│  │   ├─ Xóa mẫu không dùng .................................... REG_164  Medium [Web]
│  │   ├─ ✗ Xóa mẫu đang gắn phiếu active ....................... REG_165  High  [Web]
│  │   ├─ Kích hoạt/vô hiệu mẫu ................................. REG_166  Medium [Web]
│  │   ├─ Tìm/lọc mẫu phiếu ...................................... REG_167  Low    [Web]
│  │   └─ ✗ Tên mẫu trùng ....................................... REG_168  Medium [Web]
│  ├─ [ST]  Phiếu — tạo → chạy → kết thúc (admin list) .......... 10
│  │   ├─ Tạo phiếu từ mẫu ...................................... REG_169  High  [Web]
│  │   ├─ Sửa phiếu trạng thái Nháp/Hoàn thành ................. REG_170  High  [Web]
│  │   ├─ Khởi chạy → Đang biểu quyết ........................... REG_171  High  [Web]  *(delta SM_26)*
│  │   ├─ Kết thúc → Công bố kết quả ............................ REG_172  High  [Web]  *(delta SM_34–35 · D-12)*
│  │   ├─ ✗ Công bố khi chưa kết thúc ........................... REG_173  High  [Web]  *(delta SM_37)*
│  │   ├─ Huỷ công khai (mobile/web) ............................ REG_174  Low    [Both]  *(delta SM_36)*
│  │   ├─ ✗ Sửa phiếu đang Đang biểu quyết (admin) .............. REG_175  High  [Web]
│  │   ├─ Xóa phiếu chưa chạy .................................... REG_176  Medium [Web]
│  │   ├─ ✗ Xóa phiếu đã có vote ................................ REG_177  High  [Web]
│  │   └─ Phiếu độc lập (ngoài phiên) — chạy full vòng .......... REG_178  Medium [Web]
│  ├─ [EP]  Vote & kết quả (mở rộng smoke) ....................... 7
│  │   ├─ *(SM_29–33, SM_38, SM_50–51 — REG delta ma trận loại phiếu)*
│  │   ├─ Phiếu nhiều câu — web một form ........................ REG_179  High  [Web]
│  │   ├─ Phiếu nhiều câu — mobile wizard ....................... REG_180  High  [Mobile]
│  │   ├─ Phiếu chọn một / chọn nhiều (nếu có loại) ............. REG_181  Medium [Both]  *(Q-HKG-34)*
│  │   ├─ Sửa vote khi còn Đang BQ .............................. REG_182  Medium [Both]  *(delta SM_33)*
│  │   ├─ ✗ Vote sau khi kết thúc phiếu ......................... REG_183  High  [Both]
│  │   ├─ Kết quả: đối chiếu số vote vs nhật ký ................. REG_184  High  [Both]
│  │   └─ ✗ Xem kết quả trước công bố ........................... REG_185  High  [Web]
│  ├─ [EG]  Biên phiếu ........................................... 6
│  │   ├─ ✗ Khởi chạy phiếu trống câu hỏi ....................... REG_186  High  [Web]
│  │   ├─ ✗ Gửi vote bỏ trống câu bắt buộc ...................... REG_187  High  [Both]
│  │   ├─ Phiếu gắn phiên — khởi chạy từ trong phiên (D-04) .... REG_188  High  [Both]  *(BLOCKED D-04)*
│  │   ├─ ✗ Khởi chạy từ phiên khi chưa tích hợp .............. REG_189  High  [Both]  *(delta SM_27)*
│  │   ├─ Timeout/tự kết thúc (nếu có) .......................... REG_190  Low    [Web]  *(Q-HKG-35)*
│  │   └─ Song song 2 phiếu trên 1 phiên ........................ REG_191  Medium [Both]  *(ET-01 delta)*
│  └─ [ET]  Charter ET-F07 · Admin tạo mẫu→phiếu→gắn phiên→vote→công bố · 50 phút
│
├─ MOD-F08  Loại phiên & Phòng họp (CRUD delta) ................... 28 TC
│  ├─ [EP]  Loại phiên họp ........................................ 10
│  │   ├─ Tạo loại phiên mới .................................... REG_192  High  [Web]
│  │   ├─ Sửa tên/mô tả ......................................... REG_193  Medium [Web]
│  │   ├─ Vô hiệu hóa loại phiên ............................... REG_194  Medium [Web]
│  │   ├─ ✗ Xóa loại đang gắn phiên active ...................... REG_195  High  [Web]
│  │   ├─ Tìm/lọc danh sách ..................................... REG_196  Low    [Web]  *(delta SM_95)*
│  │   ├─ ✗ Tên trùng ........................................... REG_197  Medium [Web]
│  │   ├─ ✗ Bỏ trống tên bắt buộc ............................... REG_198  Medium [Web]
│  │   ├─ Gán loại phiên khi tạo phiên mới ...................... REG_199  High  [Web]
│  │   ├─ Đổi loại phiên trên phiên Nháp ........................ REG_200  Medium [Web]
│  │   └─ ✗ Đổi loại trên phiên đã Công bố ...................... REG_201  Medium [Web]
│  ├─ [EP]  Phòng họp ............................................ 14
│  │   ├─ Tạo phòng mới ......................................... REG_202  High  [Web]
│  │   ├─ Sửa sức chứa/địa điểm ................................. REG_203  Medium [Web]
│  │   ├─ Upload sơ đồ phòng từ thư viện ....................... REG_204  Medium [Web]
│  │   ├─ Gán phòng cho phiên ................................... REG_205  High  [Web]
│  │   ├─ ✗ Xóa phòng đang gắn phiên tương lai .................. REG_206  High  [Web]
│  │   ├─ Vô hiệu phòng ......................................... REG_207  Medium [Web]
│  │   ├─ Tìm/lọc phòng ......................................... REG_208  Low    [Web]  *(delta SM_96)*
│  │   ├─ ✗ Trùng mã/tên phòng .................................. REG_209  Medium [Web]
│  │   ├─ Cấu hình thiết bị/phòng (nếu có) ...................... REG_210  Low    [Web]  *(Q-HKG-36)*
│  │   ├─ ✗ Sức chứa = 0 / âm ................................... REG_211  Medium [Web]
│  │   ├─ Phòng ảo / không địa điểm ............................. REG_212  Medium [Web]
│  │   ├─ Liên kết nhiều phiên cùng phòng — quan sát ............ REG_213  Medium [Web]
│  │   ├─ Export danh sách phòng ................................ REG_214  Low    [Web]
│  │   └─ ✗ User thường không CRUD phòng ........................ REG_215  High  [Web]
│  ├─ [EG]  Khách mời (admin) .................................... 4
│  │   ├─ Tạo khách mời ......................................... REG_216  High  [Web]  *(delta SM_97)*
│  │   ├─ Gán khách vào phiên ................................... REG_217  High  [Web]
│  │   ├─ ✗ Email khách sai định dạng ........................... REG_218  Medium [Web]
│  │   └─ Vô hiệu khách mời ..................................... REG_219  Medium [Web]
│  └─ [ET]  Charter ET-F08 · Tạo loại+phòng → gán phiên QA-AUTOTEST · 35 phút
│
├─ MOD-F09  Sơ đồ chỗ ngồi ......................................... 12 TC
│  ├─ [EP]  Cấu hình sơ đồ trên phiên ............................ 8
│  │   ├─ Mở editor sơ đồ ....................................... REG_220  High  [Web]  *(Q-HKG-28)*
│  │   ├─ Gán ghế cho TP ........................................ REG_221  High  [Web]
│  │   ├─ Đổi ghế / xóa gán ..................................... REG_222  Medium [Web]
│  │   ├─ Lưu & hiển thị trên màn chờ ............................ REG_223  High  [Web]
│  │   ├─ Hiển thị trong phiên (web) ............................ REG_224  Medium [Web]
│  │   ├─ ✗ Gán trùng một ghế cho 2 người ....................... REG_225  High  [Web]
│  │   ├─ Import từ phòng (nếu có) .............................. REG_226  Medium [Web]
│  │   └─ ✗ Sửa sơ đồ khi phiên đang diễn ra .................... REG_227  Medium [Web]  *(Q-HKG-37)*
│  ├─ [EG]  Biên sơ đồ ........................................... 4
│  │   ├─ Phiên không cấu hình sơ đồ — UI graceful .............. REG_228  Medium [Web]
│  │   ├─ TP không có ghế — vẫn vào phiên ........................ REG_229  Medium [Web]
│  │   ├─ ✗ Chỉ định phát biểu từ ghế trống .................... REG_230  Medium [Web]
│  │   └─ Untest report (21) — in/export sơ đồ .................. REG_231  Low    [Web]  *(Not test nếu thiếu)*
│  └─ [ET]  Charter ET-F09 · Gán 10 ghế + chỉ định phát biểu từ sơ đồ · 30 phút
│
├─ MOD-F10  Thư viện tài liệu ...................................... 14 TC
│  ├─ [EP]  Thư viện dùng chung ................................... 6
│  │   ├─ Upload file vào thư viện ............................... REG_232  High  [Web]  *(delta SM_100)*
│  │   ├─ Tìm/lọc thư viện ...................................... REG_233  Medium [Web]
│  │   ├─ Xóa file (tick hiển thị đã xóa + Lọc) ................ REG_234  High  [Web]
│  │   ├─ Tải xuống file ........................................ REG_235  Medium [Web]
│  │   ├─ ✗ Upload sai định dạng ................................ REG_236  Medium [Web]
│  │   └─ ✗ Dung lượng vượt ngưỡng (BLOCKED Q-HKG-26) ........... REG_237  Medium [Web]
│  ├─ [EP]  Thư viện cá nhân ..................................... 4
│  │   ├─ Upload cá nhân ........................................ REG_238  Medium [Web]
│  │   ├─ Chọn từ cá nhân vào phiên ............................. REG_239  High  [Web]
│  │   ├─ ✗ User A không thấy thư viện cá nhân B ................. REG_240  High  [Web]
│  │   └─ Xóa file cá nhân ...................................... REG_241  Medium [Web]
│  └─ [EP]  Cấu hình biểu mẫu .................................... 4
│      ├─ Mở danh sách biểu mẫu ................................. REG_242  Low    [Web]  *(delta SM_101)*
│      ├─ Tạo/sửa biểu mẫu (nếu có UI) .......................... REG_243  Medium [Web]  *(Q-HKG-38)*
│      ├─ ✗ User không quyền admin biểu mẫu .................... REG_244  High  [Web]
│      └─ Gán biểu mẫu giấy mời ................................. REG_245  Medium [Web]
│
├─ MOD-F11  Lịch cá nhân & Lịch đơn vị ............................ 12 TC
│  ├─ [EP]  Lịch cá nhân ......................................... 6
│  │   ├─ Xem lịch theo tháng/tuần/ngày .......................... REG_246  High  [Both]  *(delta SM_04–06)*
│  │   ├─ Lọc theo trạng thái phiên ............................. REG_247  Medium [Both]
│  │   ├─ Phiên được mời vs phiên mình tạo ...................... REG_248  Medium [Web]
│  │   ├─ Phiên nhận ủy quyền hiển thị đúng .................... REG_249  High  [Web]
│  │   ├─ ✗ AccessDenied /scheduler (hiện trạng) ................ REG_250  High  [Web]  *(Q-HKG-18 · BLOCKED)*
│  │   └─ Export lịch (nếu có) .................................. REG_251  Low    [Web]
│  ├─ [EP]  Lịch đơn vị .......................................... 4
│  │   ├─ QL lịch xem lịch đơn vị ............................... REG_252  High  [Web]
│  │   ├─ Duyệt phiên từ lịch đơn vị ............................ REG_253  High  [Web]  *(delta SM_67)*
│  │   ├─ ✗ Thành viên thường không vào lịch đơn vị ............. REG_254  High  [Web]
│  │   └─ Lọc phiên Chờ duyệt trên lịch đơn vị .................. REG_255  Medium [Web]
│  └─ [EG]  Biên lịch ............................................ 2
│      ├─ Phiên qua nửa đêm hiển thị đúng slot ................... REG_256  Medium [Both]
│      └─ Múi giờ khi user đổi locale ........................... REG_257  Low    [Both]  *(Q-HKG-21)*
│
├─ MOD-F12  Quản trị hệ thống (delta admin smoke) ................. 14 TC
│  ├─ [EP]  Người dùng & phân quyền ............................... 6
│  │   ├─ Mở quản lý người dùng .................................. REG_258  Medium [Web]  *(delta SM_102)*
│  │   ├─ Tạo user QA-AUTOTEST + gán quyền ...................... REG_259  High  [Web]  *(★ cleanup)*
│  │   ├─ ✗ User thường không vào admin user .................... REG_260  High  [Web]
│  │   ├─ Cơ cấu tổ chức — thêm đơn vị con ....................... REG_261  Medium [Web]  *(delta SM_103)*
│  │   ├─ Gán quyền QL lịch đơn vị ............................... REG_262  High  [Web]  *(Q-HKG-17)*
│  │   └─ ✗ Gỡ quyền MANAGER_PERSONAL_SCHEDULE ................ REG_263  Medium [Web]
│  ├─ [EP]  APK & nhật ký ........................................ 4
│  │   ├─ Trang tải APK .......................................... REG_264  Low    [Web]  *(delta SM_104)*
│  │   ├─ Nhật ký thao tác — lọc theo user ....................... REG_265  Medium [Web]  *(delta SM_105)*
│  │   ├─ Nhật ký ghi thao tác tạo phiên QA-AUTOTEST ............ REG_266  Medium [Web]
│  │   └─ ✗ User thường không xem nhật ký hệ thống .............. REG_267  High  [Web]
│  ├─ [CL]  Shell (delta smoke) .................................... 4
│  │   ├─ Toggle EN/VI — phạm vi i18n ........................... REG_268  Medium [Web]  *(delta SM_78 · Q-HKG-21)*
│  │   ├─ Theme sáng/tối ......................................... REG_269  Low    [Web]  *(delta SM_79)*
│  │   ├─ Đăng xuất + không back-cache phiên .................... REG_270  High  [Web]  *(delta SM_80)*
│  │   └─ Trang 404 ............................................... REG_271  Low    [Web]  *(delta SM_86)*
│  └─ [ET]  Charter ET-F10 · Admin tạo user→gán quyền→verify lịch cá nhân · 40 phút
│
├─ MOD-F13  Đăng nhập & bảo mật (delta — không trùng smoke) ....... 15 TC
│  ├─ [EP]  Session & phân quyền .................................. 5
│  │   ├─ *(SM_01–02, 46–47 smoke — REG chỉ delta)*
│  │   ├─ Session timeout / idle (quan sát) ..................... REG_272  Medium [Web]  *(Q-HKG-39)*
│  │   ├─ ✗ Truy cập URL admin không quyền ...................... REG_273  High  [Web]
│  │   ├─ ✗ IDOR mở phiên bằng ID người khác .................... REG_274  High  [Web]
│  │   ├─ Đổi mật khẩu / Tài khoản của tôi ...................... REG_275  Medium [Web]  *(delta SM_81)*
│  │   └─ Hai user cùng phiên — thao tác độc lập ................ REG_276  Medium [Web]
│  ├─ [EG]  Quên MK (mở rộng) .................................... 4
│  │   ├─ *(SM_03, 48–49 smoke)*
│  │   ├─ OTP hết hạn (quan sát) ................................ REG_277  Medium [Both]  *(Q-HKG-12 · D-13)*
│  │   ├─ ✗ OTP sai ............................................. REG_278  Medium [Both]
│  │   ├─ ✗ Brute force lock (nếu có) ........................... REG_279  Low    [Both]  *(Q-HKG-40)*
│  │   └─ Reset MK thành công → login MK mới .................... REG_280  Medium [Both]
│  └─ [EG]  Inject & XSS (chỉ test env QA) ....................... 6
│      ├─ Tên phiên `<script>` — không execute .................... REG_281  Medium [Web]
│      ├─ Lý do từ chối `<img onerror>` .......................... REG_282  Medium [Web]
│      ├─ Ghi chú cá nhân emoji unicode ......................... REG_283  Low    [Both]
│      ├─ ✗ SQL inject chuỗi tìm kiếm grid ....................... REG_284  Medium [Web]
│      ├─ Upload `.exe` disguised (nếu chặn) .................... REG_285  Medium [Web]
│      └─ Header security (quan sát DevTools) ................... REG_286  Low    [Web]  *(lane security — cổng QA)*
│
└─ ⚠ CHỖ HỞ — cần quyết trước / khi gen
   ├─ Q-HKG-01  Bộ 10 vai trò + 2 đơn vị → chặn ~45 TC (DT tài liệu, ủy quyền, khách mời…)
   ├─ Q-HKG-16  UI chỉ định phát biểu → REG_120 BLOCKED
   ├─ Q-HKG-17  quan_ly = QL lịch đơn vị? → REG_253, REG_262
   ├─ Q-HKG-18  AccessDenied /scheduler → REG_135, REG_250 + smoke trong phiên
   ├─ Q-HKG-19  Ủy quyền menu global → REG_090
   ├─ Q-HKG-20  Deep link TB → REG_075
   ├─ Q-HKG-21  Phạm vi i18n → REG_268, REG_257
   ├─ Q-HKG-22  Thông báo duyệt/từ chối/hủy phiên có bắt buộc assert gửi mail/push? → REG_013
   ├─ Q-HKG-23  Sửa giờ sau Công bố có cần duyệt lại? → REG_030
   ├─ Q-HKG-24  Hệ có chặn trùng phòng cùng giờ? → REG_032
   ├─ Q-HKG-25  Mail/SMS trên dev có bật được? → REG_035–036 Not test/BLOCKED
   ├─ Q-HKG-26  Ngưỡng MB upload file → REG_050, REG_068, REG_237 (⚠0 BVA)
   ├─ Q-HKG-27  UI version/history tài liệu? → REG_061
   ├─ Q-HKG-28  Sơ đồ chỗ ngồi build web đủ editor? → REG_074, REG_121, REG_220–231
   ├─ Q-HKG-29  Đổi Xác nhận ↔ Báo vắng được không? → REG_079–080
   ├─ Q-HKG-30  Deadline xác nhận trước họp? → REG_094
   ├─ Q-HKG-31  Ủy quyền vòng A→B→C? → REG_108
   ├─ Q-HKG-32  «Kết thúc điểm danh» tách bước trên build? → REG_113
   ├─ Q-HKG-33  Chặn kết thúc phiên khi còn nội dung mở? → REG_115
   ├─ Q-HKG-34  Loại phiếu (một/nhiều lựa chọn) trên build? → REG_181
   ├─ Q-HKG-35  Phiếu tự kết thúc theo timer? → REG_190
   ├─ Q-HKG-36  Cấu hình thiết bị phòng? → REG_210
   ├─ Q-HKG-37  Sửa sơ đồ khi đang họp? → REG_227
   ├─ Q-HKG-38  CRUD biểu mẫu đủ UI? → REG_243
   ├─ Q-HKG-39  Session timeout phút? → REG_272 (⚠0 BVA)
   ├─ Q-HKG-40  Lock account sau N lần sai? → REG_279 (⚠0 BVA)
   ├─ D-04  Tích hợp phiếu Meeting → REG_188–189, REG_156 BLOCKED đến khi build có
   ├─ D-17  UC chưa ưu tiên → không sinh (chat emoji kết luận CV…)
   └─ ○  Test report khách (~2k case) — **tham chiếu**, không import nguyên; spot-check khi build đổi

MA TRẬN PHỦ (ước lượng TC theo kỹ thuật)
  MOD-F01 Cấu hình phiên      16   ⚠0    4    14    8    –    1
  MOD-F02 Tài liệu            8    ⚠0    12   12    6    –    1
  MOD-F03 Màn chờ             16   –     –    6     8    4    1
  MOD-F04 Ủy quyền            4    –     8    4     4    –    1
  MOD-F05 Tham dự             18   –     –    8     4    2    1
  MOD-F06 Quản trị phiên      22   –     –    –     4    –    1
  MOD-F07 Phiếu               24   –     –    10    6    –    1
  MOD-F08 Loại phiên/Phòng    28   –     –    –     8    –    1
  MOD-F09 Sơ đồ               8    –     –    –     4    –    1
  MOD-F10 Thư viện            14   ⚠0    –    –     4    –    –
  MOD-F11 Lịch                10   –     –    –     2    –    –
  MOD-F12 Admin delta         14   –     –    –     2    4    1
  MOD-F13 Auth/security       5    ⚠0    –    –     10    –    –
  TỔNG (~)                    187  3*    24   54    66   10   8 ET

  * ⚠0 = có nhánh BVA/upload/timeout chờ ngưỡng — xem Q-HKG-26, Q-HKG-39, Q-HKG-40

Charter ET (8):
  ET-F01  Phiên 3 nội dung + toggle công bố + 2 phiếu · 60 phút
  ET-F02  Ma trận vai × trạng thái tài liệu · 45 phút
  ET-F03  Màn chờ → ủy quyền → vote · 40 phút
  ET-F04  Combo ủy quyền 5+6+7 · 50 phút
  ET-F05  Phát biểu liên tục + 2 phiếu · 45 phút
  ET-F06  Tab quản trị trong phiên live · 40 phút
  ET-F07  Admin phiếu end-to-end · 50 phút
  ET-F08  Loại phiên + phòng + phiên mới · 35 phút
  ET-F09  Sơ đồ 10 ghế · 30 phút
  ET-F10  Admin user + quyền lịch · 40 phút
  *(ET-F09/F10 đếm trong 8 — F09+F10; F01–F08 = 8 charter chính; liệt kê 10 mục tiêu, gen 8 session — gộp F09 vào wave 3, F10 vào MOD-F12)*

Charter thực tế xuất file: **8 charter** (ET-F01…F08); ET-F09/F10 ghi trong MOD-F09/F12 là mục tiêu con, merge vào charter wave tương ứng nếu QA muốn gọn.

## Wave triển khai (sau duyệt blueprint)

| Wave | Module | TC | Điều kiện chạy |
|---:|---|---:|---|
| **1 P0** | F01–F04 | 110 | Q-HKG-01 đủ vai trò · Q-HKG-18 fix quyền lịch |
| **2 P1** | F05–F08 | 109 | Wave 1 PASS cơ bản · D-04 nếu test phiếu trong phiên |
| **3 P2** | F09–F13 | 67 | Sơ đồ/biểu mẫu UI sẵn · admin spot-check |

## Quan hệ với smoke

| Nội dung | Smoke `HKG_SM` | Full `HKG_REG` |
|---|---|---|
| Đăng nhập cơ bản | SM_01–03, 46–49 | REG_272–280 delta |
| Trong phiên vote | SM_22–39 | REG_171–185 mở rộng |
| Ủy quyền tối thiểu | SM_42, 59–61, 89–90 | REG_083–110 ma trận |
| Admin mở list | SM_95–105 | REG_192–267 CRUD delta |
| Shell | SM_78–86 | REG_268–271 (không bắt buộc chạy lại nếu smoke PASS) |

**Khuyến nghị chạy:** Smoke 105 TC trước → Wave 1 REG → Wave 2 → Wave 3.

## Đã cân nhắc và bỏ qua

- Import nguyên 827 case Cấu hình phiên từ report khách
- UC D-17 (tọa độ, chat emoji, kết luận CV/VB, giao việc)
- BVA bịa (OTP 4|6, file 11MB không có trong spec)
- Redesign web phase 4 (`D-06`)
- Duplicate ID smoke trong bộ REG

## Duyệt phạm vi — ✅ QA chốt 2026-08-28

| # | Quyết định QA |
|---|---|
| 1 | **Giữ nguyên** blueprint (3 wave, đủ module) |
| 2 | **D-19:** UC spec «chưa ưu tiên» — **có UI thì test**; không UI → Not test |
| 3 | Q-HKG-22…40 → TC ghi **Blocked** khi thiếu spec (không bịa ngưỡng) |
| 4 | Gen **all** — 286 REG + 4 D-17 probe = **290 REG** |
| 5 | **Một file** Excel — `D-18` |

**Đã gen + rework:** `testcase_HKG_shared_20260828.xlsx` — **408 TC** (105 SM + 303 REG) · draft `.draft_HKG_shared.json`

Jordan review: ✅ **đã chạy 2026-08-28** (`JORDAN-REVIEW_HKG_shared_20260828.md`) — bộ REG đầu tiên chấm
**3/10** («ruột trống»), QA chọn `tất cả` (35/35). Đã viết lại bước + kỳ vọng theo case
(`tc-data/full/_reg-builder.js` + `reg-catalog.js` + `reg-dt-tables.js` + `reg-overrides.js`),
bổ sung **+13 case** hậu tố (`reg-supplement.js`: `211_1…211_5`, `005_1`, `082_1`… — không đánh số lại, `K-06`),
xuất 8 charter ET (`charters_HKG_full_20260828.md`). Bài học: `learnings.md` 2026-08-28 (4 dòng «HKG Full REG · Jordan»).


---

# PHỤ LỤC A — Blueprint smoke gốc (SM_01–58 · 2026-08-20)

> Gộp vào file này 2026-08-28 khi dọn kho. Bản duyệt phạm vi gate-2 cho bộ smoke gốc.


FEATURE: HKG Smoke Shared — E2E đang họp + phiếu + trước họp tối giản
prefix `HKG_SM` · **58 TC** + **4 charter ET**
Ngày: 2026-08-20 · cập nhật: 2026-08-21 QA review (login · quên MK · số liệu phiếu · lên lịch ngày/giờ)
Spec: `README.md` §4 · `docs/figma/hop-khong-giay-mobile.md` · `docs/figma/REVIEW-mobile-vs-desktop.md` · test report Tham dự / Phiếu · `decisions.md` D-04/D-05
Inventory: `INVENTORY-reuse-pass.md`

Phạm vi đã chốt theo plan 4 ngày (user implement plan = duyệt scope):
- Gen tối giản, một Excel dùng chung, cột nền tảng trong tên case
- Không gen lại admin đã PASS (loại/phòng/cấu hình/mẫu phiếu)
- Luồng 1 → 2 → 3
- 2026-08-21: bổ sung theo QA review (không regenerate toàn bộ)

```
FEATURE: HKG Smoke Shared          prefix HKG_SM          58 TC + 4 charter
│
├─ UC-01  Đăng nhập / vào hệ ..................................... 7 TC
│  ├─ [EP]  Đăng nhập hợp lệ (email+MK đúng) ............... 1  HKG_SM_01  High  [Both]
│  ├─ [EP]  Đăng nhập sai mật khẩu ......................... 1  HKG_SM_02  Medium [Both]
│  ├─ [EG]  Đăng nhập email sai định dạng .................. 1  HKG_SM_46  Medium [Both]
│  ├─ [EG]  Đăng nhập tài khoản không tồn tại .............. 1  HKG_SM_47  Medium [Both]
│  ├─ [EG]  Quên mật khẩu / OTP — có mã là đủ (D-13) ....... 1  HKG_SM_03  Low   [Mobile]
│  ├─ [EG]  Quên MK — email sai định dạng .................. 1  HKG_SM_48  Medium [Both]
│  └─ [EG]  Quên MK — email không tồn tại .................. 1  HKG_SM_49  Medium [Both]
│
├─ UC-02  Lịch và mở phiên họp ................................... 4 TC
│  ├─ [EP]  Xem danh sách/lịch có phiên được mời ........... 1  HKG_SM_04  High  [Both]
│  ├─ [EP]  Mở chi tiết phiên từ lịch ...................... 1  HKG_SM_05  High  [Both]
│  ├─ [CL]  Mobile đổi xem Tháng / Tuần / Ngày ............. 1  HKG_SM_06  Medium [Mobile]
│  └─ [EG]  Phiên không được mời không mở được (nếu UI chặn) 1  HKG_SM_07  Low   [Both]
│
├─ UC-03  Bắt đầu phiên và điểm danh ............................. 6 TC
│  ├─ [ST]  Bản công bố → Đang diễn ra (chủ trì bắt đầu) ... 1  HKG_SM_08  High  [Both]
│  ├─ [EP]  Điểm danh thủ công — xác nhận có mặt ........... 1  HKG_SM_09  High  [Both]
│  ├─ [EP]  Điểm danh — báo vắng ........................... 1  HKG_SM_10  Medium [Both]
│  ├─ [EP]  Thống kê đã/chưa tham gia (hoặc vắng) .......... 1  HKG_SM_52  High  [Both]
│  ├─ [EG]  Người chưa xác nhận tham dự bị cảnh báo khi thao tác quan trọng 1 HKG_SM_11 Medium [Both]
│  └─ [ST]  ✗ Kết thúc phiên khi chưa bắt đầu (không hợp lệ) 1  HKG_SM_12  Low   [Web]
│
├─ UC-04  Diễn biến và phát biểu ................................. 6 TC
│  ├─ [EP]  Người tham gia đăng ký phát biểu ............... 1  HKG_SM_13  High  [Both]
│  ├─ [EP]  Huỷ đăng ký phát biểu .......................... 1  HKG_SM_14  Medium [Both]
│  ├─ [DT]  Chủ trì Duyệt đăng ký .......................... 1  HKG_SM_15  High  [Both]
│  ├─ [DT]  Chủ trì Từ chối + nhập lý do ................... 1  HKG_SM_16  High  [Both]
│  ├─ [EG]  Từ chối bỏ trống lý do (nếu bắt buộc trên UI) .. 1  HKG_SM_17  Medium [Mobile]
│  └─ [EP]  Feed hiện sự kiện «Bắt đầu biểu quyết» ......... 1  HKG_SM_18  Medium [Both]
│
├─ UC-05  Tài liệu trong phiên (smoke) ........................... 3 TC
│  ├─ [EP]  Xem danh sách tài liệu phiên đã duyệt .......... 1  HKG_SM_19  High  [Both]
│  ├─ [EP]  Mở/xem một file tài liệu ....................... 1  HKG_SM_20  High  [Both]
│  └─ [EG]  Tab Phiên họp / Cá nhân (mobile) ............... 1  HKG_SM_21  Low   [Mobile]
│
├─ UC-06  Danh sách phiếu biểu quyết ............................. 4 TC
│  ├─ [EP]  Thấy phiếu gắn phiên (chủ trì) ................. 1  HKG_SM_22  High  [Both]
│  ├─ [EP]  Thấy phiếu «Đang biểu quyết» (người tham gia) .. 1  HKG_SM_23  High  [Both]
│  ├─ [ST]  Trạng thái list: Chưa bắt đầu / Đang BQ / Đã kết thúc 1 HKG_SM_24 Medium [Both]
│  └─ [EP]  Phân biệt Đã tham gia / Chưa tham gia (mobile) . 1  HKG_SM_25  Medium [Mobile]
│
├─ UC-07  Khởi chạy phiếu ........................................ 3 TC
│  ├─ [ST]  Hoàn thành → Đang biểu quyết (độc lập hoặc đã tích hợp) 1 HKG_SM_26 High [Both]
│  ├─ [EG]  Khởi chạy từ phiên họp khi chưa tích hợp → BLOCKED D-04 1 HKG_SM_27 High [Both]
│  └─ [DT]  Chưa xác nhận tham dự / chưa đồng ý ủy quyền → không khởi chạy được 1 HKG_SM_28 High [Web]
│
├─ UC-08  Thực hiện biểu quyết ................................... 5 TC
│  ├─ [EP]  Vote loại Đồng ý/Không đồng ý .................. 1  HKG_SM_29  High  [Both]
│  ├─ [EP]  Vote nhiều vấn đề — mobile wizard Câu tiếp/Gửi . 1  HKG_SM_30  High  [Mobile]
│  ├─ [EP]  Vote trên web (một form / gửi một lần) ......... 1  HKG_SM_31  High  [Web]
│  ├─ [DT]  Chưa xác nhận tham dự → cảnh báo không vote .... 1  HKG_SM_32  High  [Both]
│  └─ [EP]  Chỉnh sửa phiếu đã gửi khi còn Đang biểu quyết . 1  HKG_SM_33  Medium [Both]
│
├─ UC-09  Kết thúc và công bố kết quả ............................ 4 TC
│  ├─ [ST]  Đang biểu quyết → Kết thúc (thủ công) .......... 1  HKG_SM_34  High  [Both]
│  ├─ [ST]  Kết thúc → Công bố / Công khai kết quả ......... 1  HKG_SM_35  High  [Both]
│  ├─ [EP]  Mobile Huỷ công khai (nếu có trên UI) .......... 1  HKG_SM_36  Low   [Mobile]
│  └─ [EG]  ✗ Công bố khi phiếu còn Đang biểu quyết ........ 1  HKG_SM_37  Medium [Both]
│
├─ UC-10  Xem kết quả ............................................ 4 TC
│  ├─ [EP]  % / tỉ lệ khớp số phiếu đã đếm ................. 1  HKG_SM_38  High  [Both]
│  ├─ [EP]  Số vote Đồng ý / Không đồng ý khớp nhật ký ..... 1  HKG_SM_50  High  [Both]
│  ├─ [EP]  Số đã vote / chưa vote (tổng) .................. 1  HKG_SM_51  High  [Both]
│  └─ [DT]  Chưa xác nhận tham dự → không xem kết quả phiếu gắn phiên 1 HKG_SM_39 Medium [Web]
│
├─ UC-11  Trước họp — xác nhận / báo vắng ........................ 2 TC
│  ├─ [EP]  Xác nhận tham dự trên màn chờ .................. 1  HKG_SM_40  High  [Web]
│  └─ [EP]  Báo vắng trên màn chờ .......................... 1  HKG_SM_41  Medium [Web]
│
├─ UC-12  Ủy quyền chặn biểu quyết (tối giản) .................... 1 TC
│  └─ [DT]  Ủy quyền chưa đồng ý → không được biểu quyết ... 1  HKG_SM_42  High  [Web]
│
├─ UC-13  Ghi chú cá nhân (smoke) ................................ 3 TC
│  ├─ [EP]  Thêm ghi chú ................................... 1  HKG_SM_43  High  [Both]
│  ├─ [EP]  Chỉ mình thấy .................................. 1  HKG_SM_44  High  [Both]
│  └─ [EP]  Sửa + xoá (cleanup QA-AUTOTEST) ................ 1  HKG_SM_45  Medium [Both]
│
├─ UC-14  Lên lịch phiên (ngày/giờ) — Web ........................ 6 TC
│  ├─ [EP]  Set ngày+giờ bắt đầu/kết thúc hợp lệ, lưu nháp . 1  HKG_SM_53  High  [Web]
│  ├─ [EP]  Chi tiết/lịch hiển thị đúng ngày giờ đã set .... 1  HKG_SM_54  High  [Web]
│  ├─ [EG]  Giờ kết thúc trước giờ bắt đầu (cùng ngày) ..... 1  HKG_SM_55  High  [Web]
│  ├─ [EG]  Ngày kết thúc trước ngày bắt đầu ............... 1  HKG_SM_56  High  [Web]
│  ├─ [EG]  Bỏ trống Ngày/Thời gian bắt đầu bắt buộc ....... 1  HKG_SM_57  Medium [Web]
│  └─ [EG]  Bắt đầu trong quá khứ — quan sát chặn/cho phép . 1  HKG_SM_58  Medium [Web]
│
└─ ⚠ CHỖ HỞ — cần quyết / chấp nhận BLOCKED
   ├─ Q1  Q-HKG-01 tài khoản — chờ QA tạo account.md (chặn chạy)
   ├─ Q2  D-13 OTP — có mã là đủ (không Blocked vì 4|6)
   ├─ Q3  D-12 Công bố = Công khai — biến thể chữ OK
   ├─ Q4  D-04 tích hợp phiếu Meeting → HKG_SM_27 BLOCKED đến khi dev xong
   ├─ Q5  D-08 badge «Đang diễn ra»
   ├─ Q6  D-07 phạm vi mobile → UC-12 ủy quyền chỉ Web; APK theo CHECKLIST-APK-20260825
   ├─ Q8  D-17 «chưa ưu tiên» → không nằm trong blueprint này
   └─ Q9  Cấm thời gian bắt đầu quá khứ? — SM_58 chỉ quan sát đến khi PO chốt

MA TRẬN PHỦ                EP   BVA   DT   ST   EG   CL   ET
  UC-01 Đăng nhập           2    ⚠0    –    –    5    –    –
  UC-02 Lịch                2    –     –    –    1    1    –
  UC-03 Điểm danh           3    –     –    2    1    –    –
  UC-04 Diễn biến           3    –     2    –    1    –    –
  UC-05 Tài liệu            2    –     –    –    1    –    –
  UC-06 List phiếu          3    –     –    1    –    –    –
  UC-07 Khởi chạy           –    –     1    1    1    –    –
  UC-08 Vote                4    –     1    –    –    –    –
  UC-09 Kết thúc/công bố    1    –     –    2    1    –    –
  UC-10 Kết quả             3    –     1    –    –    –    –
  UC-11 Trước họp           2    –     –    –    –    –    –
  UC-12 Ủy quyền            –    –     1    –    –    –    –
  UC-13 Ghi chú             3    –     –    –    –    –    –
  UC-14 Lên lịch ngày/giờ   2    –     –    –    4    –    –

Charter ET:
  ET-01 · Phiên nhiều nội dung + 2 phiếu song song · 45–60 phút
  ET-02 · Mobile feed diễn biến khi chủ trì duyệt phát biểu liên tục · 30 phút
  ET-03 · Ủy quyền đồng ý giữa chừng rồi vote · 30 phút (Web)
  ET-04 · So lệch chữ Công bố (web) vs Công khai (mobile) trên cùng phiếu · 20 phút
```

## Đã cân nhắc và bỏ qua (theo plan)

- CRUD loại phiên / phòng / mẫu phiếu / cấu hình đầy đủ
- Ma trận 8 tổ hợp ủy quyền
- Sơ đồ chỗ ngồi mobile (không design)
- Untest tài liệu hàng trăm case
- BVA OTP / dung lượng file (thiếu ngưỡng chốt)
- UC «chưa ưu tiên» sheet Tham gia phiên họp — điểm danh tọa độ · kết luận tạo CV/VB · giao việc · chat emoji (`D-17`)

## Duyệt phạm vi

User đã yêu cầu **implement plan** (scope 3 luồng + trần ~50 TC) → coi như duyệt blueprint này để gen.
Nếu cần chỉnh nhánh: sửa file này rồi gen lại phần bị ảnh hưởng (`K-06`).


---

# PHỤ LỤC B — Blueprint smoke bổ sung (SM_59–105 · 2026-08-28)

> Gộp vào file này 2026-08-28. Gap sau quét UI: nghiệp vụ · shell · Missing Jordan · admin smoke.


FEATURE: HKG Smoke Supplement — gap sau quét UI  
prefix `HKG_SM` · **+47 TC bổ sung** (SM_59…105) · nối cuối bộ 58 TC gốc  
Ngày: 2026-08-28 · nguồn: UI probe `results/ui-gap-2026-08-28T03-35-28/` · README §2–§4

Phạm vi bổ sung: gap nghiệp vụ · shell/header · Missing Jordan · **admin smoke** (mở list — không CRUD hàng loạt; baseline CRUD khách vẫn reuse INVENTORY-reuse-pass).

```
FEATURE: HKG Smoke Supplement          +47 TC (SM_59…105)
│
├─ UC-15 … UC-22  (gap nghiệp vụ) ............................ 19 TC  SM_59…77
├─ UC-23  Shell / header ...................................... 9 TC  SM_78…86
├─ UC-24  Missing Jordan (#29–#36) ............................ 8 TC  SM_87…94
└─ UC-25  Admin smoke (Web) .................................. 11 TC  SM_95…105

Chi tiết UC-15…22: (xem phiên bản trước — ủy quyền · thư ký · duyệt phiên · lịch · quản trị · giấy mời/phiếu)

├─ UC-23  Shell / header (re-check probe)
│  ├─ [EP]  Toggle EN/VI .................................... HKG_SM_78  Medium [Web]
│  ├─ [EP]  Theme Sáng/Tối/Nửa tối .......................... HKG_SM_79  Low    [Web]
│  ├─ [ST]  Đăng xuất ....................................... HKG_SM_80  High   [Web]
│  ├─ [EP]  Tài khoản của tôi ............................... HKG_SM_81  Medium [Web]
│  ├─ [EP]  Tải ứng dụng .................................... HKG_SM_82  Low    [Web]
│  ├─ [EP]  Chuông thông báo (smoke list) ................... HKG_SM_83  Medium [Web]
│  ├─ [EP]  Trang chủ widget ................................ HKG_SM_84  Medium [Web]
│  ├─ [EP]  Sao chép phiên grid ............................. HKG_SM_85  Medium [Web]
│  └─ [EG]  Trang 404 → Trang chủ ........................... HKG_SM_86  Low    [Web]
│
├─ UC-24  Missing Jordan (#29–#36)
│  ├─ [ST]  Sửa sau Công bố → Chờ duyệt .................... HKG_SM_87  High   [Web]
│  ├─ [ST]  Không bắt đầu từ Nháp/Chờ duyệt ................ HKG_SM_88  Medium [Web]
│  ├─ [ST]  Ủy quyền đa nguồn .............................. HKG_SM_89  High   [Web]
│  ├─ [ST]  Huỷ ủy quyền đã gửi ........................... HKG_SM_90  Medium [Web]
│  ├─ [EG]  Biên quyền Quản trị phiên ...................... HKG_SM_91  Medium [Web]
│  ├─ [EP]  Hủy phiên + thông báo .......................... HKG_SM_92  Medium [Web]
│  ├─ [EP]  Giấy mời trên màn chờ .......................... HKG_SM_93  Medium [Web]
│  └─ [EP]  Chỉ định vắng mặt (điều hành) .................. HKG_SM_94  Medium [Web]
│
├─ UC-25  Admin smoke (Web)
│  ├─ [EP]  Loại phiên · Phòng · Khách mời ................. HKG_SM_95…97
│  ├─ [EP]  Mẫu phiếu · Quản lý phiếu ....................... HKG_SM_98…99
│  ├─ [EP]  Thư viện · Cấu hình biểu mẫu ................... HKG_SM_100…101
│  └─ [EP]  Người dùng · Cơ cấu TC · APK · Nhật ký ........ HKG_SM_102…105
│
└─ ⚠ pending: Q-HKG-16…21 (xem `../pending/README.md`)

Tổng bộ sau bổ sung: **105 TC** (58 + 47)
```

Dữ liệu: `tc-data/bo-sung-ui-gap.js` · `bo-sung-shell-ui.js` · `bo-sung-missing-jordan.js` · `bo-sung-admin-smoke.js` · Excel: `testcase_HKG_shared_20260828.xlsx`

Re-check UI probe → TC: bài học đã ghi vào `learnings.md` (2026-08-28 · «re-check sau UI probe»).
