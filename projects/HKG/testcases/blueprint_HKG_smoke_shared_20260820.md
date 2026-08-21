# Blueprint — HKG Smoke Shared (Web + Mobile)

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
