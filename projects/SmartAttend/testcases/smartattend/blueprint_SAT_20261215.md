# Blueprint — SmartAttend (QC-SAT) · 2026-12-15

> **Cổng cứng Phase 3** — chưa duyệt → chưa sinh TC (`K-05`).  
> Spec: `docs/Danh_sach_chuc_nang_QC_eAuth_QC_SmartAttend.xlsx` · README · decisions D-01/D-02.  
> Prefix đề xuất: **`SAT`**. Môi trường: giả lập `https://i-attendance.ddns.net/sgddtlangson`.  
> **eAuth:** ngoài phạm vi wave này trừ khi QA mở Q-SA-01.  
> **Thiết bị phần cứng:** UC-05…UC-08 bắt buộc có máy điểm danh thật (hoặc lab đã đăng ký); thiếu → `BLOCKED`, không Failed.

---

```
FEATURE: QC SmartAttend — điểm danh / thiết bị          prefix SAT          dự kiến ~78 TC + 4 charter
│
├─ UC-01  Đăng nhập / đăng xuất / phiên .............................. 8 TC
│  ├─ [EG]  Happy path đăng nhập admin_A ............................. 1   SAT_01  P0
│  ├─ [EP]  Sai mật khẩu · bỏ trống · tài khoản không tồn tại ........ 3   SAT_02–04  P0
│  ├─ [EG]  Đăng xuất · mở lại URL cần đăng nhập lại ................. 2   SAT_05–06  P1
│  ├─ [EG]  Phiên hết hạn / reload (quan sát — PENDING nếu chưa rule) 1   SAT_07  P2
│  └─ [ET]  Charter ET-01 · dò surface login / SSO / VNeID trên UI
│
├─ UC-02  Danh mục: Trường · Lớp · Học sinh · Năm học · Khối ........ 14 TC
│  ├─ [EG]  Happy path tạo mới từng loại (prefix QA-AUTOTEST) ........ 5   SAT_08–12  P0
│  ├─ [EP]  Một field bắt buộc bỏ trống (mỗi loại 1 đại diện) ....... 5   SAT_13–17  P1
│  ├─ [EG]  Sửa · Xóa (+ confirm nếu có) 1 bản ghi QA-AUTOTEST ...... 2   SAT_18–19  P1
│  ├─ [EG]  Danh sách / empty / lỗi tải (quan sát) ................... 1   SAT_20  P2
│  ├─ [BVA] Độ dài / định dạng mã HS · tên ........................... ⚠0  (Q1)
│  └─ [ET]  Charter ET-02 · dò CRUD danh mục + quan hệ trường–lớp–HS
│
├─ UC-03  Quản lý người dùng (trên SmartAttend) ...................... 5 TC
│  ├─ [EG]  Happy path tạo user QA-AUTOTEST (nếu UI cho phép) ........ 1   SAT_21  P1  [PENDING Q-SA-04]
│  ├─ [EP]  Bỏ trống bắt buộc · trùng username (1 invalid/TC) ........ 2   SAT_22–23  P1
│  ├─ [EG]  Phân quyền presence menu (admin vs thiếu role) ........... 1   SAT_24  P1  [PENDING Q-SA-04]
│  └─ [BVA] Độ dài mật khẩu / username ............................... ⚠0  (Q1)
│
├─ UC-04  Quản lý thiết bị (UI — đăng ký / cấu hình / giám sát) ...... 10 TC
│  ├─ [EG]  Happy path khai báo thiết bị QA-AUTOTEST-* ............... 1   SAT_25  P0
│  ├─ [EP]  Thiếu thông tin kết nối bắt buộc ......................... 1   SAT_26  P1  [PENDING field]
│  ├─ [ST]  Online ──► Offline / mất kết nối (đối chiếu UI) .......... 2   SAT_27–28  P0  ★ cần HW hoặc giả lập mạng
│  ├─ [ST]  ✗ Khởi động lại khi TB offline ............................ 1   SAT_28_1  P1  ★ HW (Jordan re-review #2)
│  ├─ [EG]  Cấu hình từ xa: khởi động lại · đồng bộ thời gian ........ 2   SAT_29–30  P1  ★ cần HW
│  ├─ [EG]  Cập nhật firmware (chỉ khi QA lead gọi tên — cổng cứng) .. 1   SAT_31  P2  [GATE]
│  ├─ [EG]  Phân quyền điểm danh theo thiết bị / khu vực (presence) .. 1   SAT_32  P2  [PENDING Q-SA-04]
│  ├─ [BVA] Ngưỡng timeout / số thiết bị ............................. ⚠0  (Q2)
│  └─ [ET]  Charter ET-03 · giám sát trạng thái thiết bị realtime
│
├─ UC-05  ★ HW — Khai báo định danh trên thiết bị .................... 9 TC
│  │         (khuôn mặt · vân tay · thẻ) — tiên quyết: máy điểm danh lab
│  ├─ [EG]  Đăng ký khuôn mặt HS QA-AUTOTEST lên TB thành công ....... 1   SAT_33  P0
│  ├─ [EG]  Đăng ký vân tay (nếu TB hỗ trợ) .......................... 1   SAT_34  P1
│  ├─ [EG]  Đăng ký / gắn thẻ (mã thẻ cụ thể trong Test Data) ........ 1   SAT_35  P0
│  ├─ [EP]  HS chưa có trên danh mục · TB offline khi đăng ký ........ 2   SAT_36–37  P1
│  ├─ [EG]  Trạng thái «đã đăng ký / chưa» đối chiếu UI ↔ TB ......... 1   SAT_38  P1
│  ├─ [EG]  Xóa / hủy đăng ký định danh trên TB (+ confirm) .......... 1   SAT_39  P1
│  ├─ [ST]  ✗ Đăng ký lại khi đã có · ✗ thao tác khi TB mất kết nối .. 2   SAT_40–41  P1
│  └─ [BVA] Chất lượng ảnh / số mẫu khuôn mặt ........................ ⚠0  (Q3)
│
├─ UC-06  ★ HW — Đồng bộ nhận dạng giữa thiết bị ..................... 5 TC
│  ├─ [EG]  Đồng bộ TB nguồn → TB đích (2 máy lab) ................... 1   SAT_42  P0
│  ├─ [EP]  Đồng bộ khi đích offline · khi nguồn không có dữ liệu .... 2   SAT_43–44  P1
│  ├─ [EG]  Lịch sử đồng bộ học sinh — có bản ghi sau sync ........... 1   SAT_45  P1
│  └─ [EG]  Chỉ 1 máy lab → case 2 máy = BLOCKED (ghi rõ) ............ 1   SAT_46  P2  (meta / điều kiện)
│
├─ UC-07  Backup / restore dữ liệu khuôn mặt ......................... 6 TC
│  ├─ [EG]  Sao lưu ra file · tải về máy ............................. 1   SAT_47  P0
│  ├─ [EG]  Restore từ file backup hợp lệ ............................ 1   SAT_48  P0
│  ├─ [EP]  File sai định dạng · file hỏng (thăm dò) ................. 2   SAT_49–50  P1
│  ├─ [EG]  Restore đè dữ liệu hiện có (confirm nếu có — PENDING) .... 1   SAT_51  P1  [PENDING Q-SA-06]
│  └─ [BVA] [MAX_SIZE] file backup ................................... ⚠0  (Q4)
│
├─ UC-08  ★ HW — Điểm danh thật (vào / ra / muộn / sớm) .............. 12 TC
│  ├─ [EG]  Happy: HS đã enroll → điểm danh vào trong khung giờ ...... 1   SAT_52  P0
│  ├─ [EG]  Điểm danh ra + cặp vào–ra (gom SAT_53) · vân tay (SAT_54) . 2   SAT_53–54  P0
│  │         ↳ Jordan #2 / QA 2026-12-15: lệch blueprint gốc có chủ đích (D-03 face+vân tay)
│  ├─ [DT]  Trong khung giờ × Ngoài khung × Chưa thiết lập giờ ....... 3   SAT_55–57  P0  [PENDING rule muộn/sớm]
│  ├─ [EP]  HS chưa enroll · thẻ lạ · khuôn mặt không khớp ........... 3   SAT_58–60  P1
│  ├─ [EG]  Chuẩn hóa mã HS / mã thẻ trên bản ghi sau điểm danh ...... 1   SAT_61  P1
│  ├─ [ST]  ✗ Điểm danh khi TB offline (không sinh bản ghi ảo) ....... 1   SAT_62  P1
│  ├─ [BVA] Biên giờ vào/ra (phút) ................................... ⚠0  (Q5)
│  └─ [ET]  Charter ET-04 · điểm danh nhiều HS liên tiếp / bất thường
│
├─ UC-09  Dashboard realtime · cảnh báo .............................. 5 TC
│  ├─ [EG]  Dashboard: số có mặt · lịch sử · trạng thái TB ........... 1   SAT_63  P1
│  ├─ [EG]  ★ Cảnh báo mất kết nối khi rút/ngắt TB ................... 1   SAT_64  P0
│  ├─ [EG]  Cảnh báo điểm danh bất thường (PENDING định nghĩa) ....... 1   SAT_65  P2  [PENDING Q-SA-06]
│  ├─ [EG]  Không TB nào online → empty / thông báo rõ ............... 1   SAT_66  P2
│  └─ [EG]  Responsive 1366 & 390 (chỉ ghi nhận, không ngưỡng) ....... 1   SAT_67  P3  [AUDIT-BU-PHU]
│
├─ UC-10  Báo cáo · tìm · lọc ........................................ 6 TC
│  ├─ [EG]  Báo cáo lịch sử điểm danh có dữ liệu sau UC-08 ........... 1   SAT_68  P1
│  ├─ [EG]  Báo cáo lịch sử đồng bộ .................................. 1   SAT_69  P2
│  ├─ [EP]  Lọc theo trường · lớp · học sinh · mã HS (từng lọc) ...... 2   SAT_70–71  P1
│  ├─ [EG]  Tìm không ra kết quả · xuất file nếu có nút .............. 2   SAT_72–73  P2
│  └─ [BVA] Khoảng ngày / phân trang ................................. ⚠0  (Q6)
│
├─ UC-11  Thiết lập thời gian điểm danh · lịch báo cáo ............... 4 TC
│  ├─ [EG]  Happy: đặt giờ sáng / chiều cho trường QA-AUTOTEST ....... 1   SAT_74  P0
│  ├─ [EP]  Giờ kết thúc ≤ giờ bắt đầu (1 invalid) ................... 1   SAT_75  P1
│  ├─ [EG]  Lập lịch báo cáo (nếu UI có) — tạo / hủy .................. 1   SAT_76  P2
│  └─ [EG]  ★ Sau đổi giờ: điểm danh lại phản ánh rule mới (HW) ...... 1   SAT_77  P1
│
├─ UC-12  Kết nối / tích hợp API (quan sát) .......................... 3 TC
│  ├─ [EG]  Presence cấu hình / log tích hợp PM trường (nếu có UI) ... 1   SAT_78  P2
│  ├─ [EG]  [api-friendly] Gọi API điểm danh bằng mã HS — PENDING .... 1   SAT_79  P2  [PENDING endpoint]
│  └─ [AUTHZ] Token norole / hết hạn → không 200 dữ liệu ............. 1   SAT_80  P1  [AUDIT-BU-PHU]
│
├─ UC-13  AUDIT-BU-PHU (ngoài spec Excel) ............................ 4 TC
│  ├─ [EG]  Session: đăng xuất → token/cookie cũ không dùng lại ...... 1   SAT_81  P1
│  ├─ [EG]  Heuristic: xóa có confirm · lỗi 4xx/5xx hiện UI .......... 1   SAT_82  P2
│  ├─ [EG]  Tải lạnh trang chính — ghi thời gian, ngưỡng PENDING ..... 1   SAT_83  P3
│  └─ [EG]  Route lạ / 404 — trang thân thiện, không stack ........... 1   SAT_84  P2
│
└─ ⚠ CHỖ HỞ — cần quyết trước khi gen / khi chạy
   ├─ Q1  Ngưỡng min/max độ dài mã HS, tên, username, mật khẩu? → BVA UC-02/03 = ⚠0
   ├─ Q2  Timeout mất kết nối TB · giới hạn số TB / trường? → BVA UC-04 = ⚠0
   ├─ Q3  Số mẫu / độ phân giải / định dạng ảnh khuôn mặt? → BVA UC-05 = ⚠0
   ├─ Q4  [MAX_SIZE] / whitelist đuôi file backup khuôn mặt? → BVA UC-07 = ⚠0
   ├─ Q5  Rule «đi muộn / về sớm» (phút, theo buổi)? → DT/BVA UC-08
   ├─ Q6  Phân trang báo cáo · khoảng ngày mặc định? → BVA UC-10 = ⚠0
   ├─ Q7  ✅ CHỐT D-03: lab = face + vân tay; không thẻ → case thẻ Not test.
   │      Số máy cụ thể / model: chưa chốt — thiếu 2 máy cho sync → BLOCKED

   ├─ Q8  Wave 1 có bung full checklist control (textbox/grid/upload…) sau probe UI không,
   │      hay giữ bộ chức năng ~84 TC như cây trên?
   ├─ ○  Q-SA-01 eAuth · Q-SA-02 (a)/(b) · Q-SA-04 role · Q-SA-05 ADO · Q-SA-06 vòng đời
   └─ ○  Menu/field thật trên UI chưa probe — CL chi tiết sau khi QA duyệt phạm vi
```

---

## BẢNG HAPPY PATH (bắt buộc)

| UC | Đầu vào hợp lệ | Vai trò | Lớp dữ liệu | Case |
|---|---|---|---|---|
| UC-01 | user/pass đúng | `admin_A` | credential test | SAT_01 |
| UC-02 | form đủ field | `admin_A` | tạo mới `QA-AUTOTEST-*` | SAT_08–12 |
| UC-03 | user mới hợp lệ | `admin_A` | `QA-AUTOTEST-user-*` | SAT_21 `[PENDING Q-SA-04]` |
| UC-04 | khai báo TB đủ thông tin | `admin_A` | `QA-AUTOTEST-TB-*` | SAT_25 |
| UC-05 | HS + TB online + sinh trắc học/thẻ | `admin_A` + **HW** | HS `QA-AUTOTEST` | SAT_33 / 35 |
| UC-06 | 2 TB online, nguồn có dữ liệu | `admin_A` + **2×HW** | sync lab | SAT_42 |
| UC-07 | backup file hợp lệ | `admin_A` | file sinh trong case | SAT_47–48 |
| UC-08 | HS enrolled + trong khung giờ | `admin_A` + **HW** | điểm danh thật | SAT_52–54 |
| UC-09 | có ≥1 TB / ≥1 bản ghi | `admin_A` | sau UC-08 | SAT_63–64 |
| UC-10 | có dữ liệu lọc | `admin_A` | sau UC-08 | SAT_68 |
| UC-11 | giờ sáng/chiều hợp lệ | `admin_A` | trường QA-AUTOTEST | SAT_74 |
| UC-12 | UI/API tích hợp hiện diện | `admin_A` | quan sát | SAT_78 |
| UC-13 | — | `admin_A` | audit | SAT_81 |

---

## MA TRẬN PHỦ (kỹ thuật)

| UC | EP | BVA | DT | ST | EG | CL | ET |
|---|---|---|---|---|---|---|---|
| UC-01 Auth | 3 | – | – | – | 5 | ○¹ | 1 |
| UC-02 Danh mục | 5 | ⚠0 | – | – | 8 | ○¹ | 1 |
| UC-03 User | 2 | ⚠0 | – | – | 3 | ○¹ | – |
| UC-04 Thiết bị UI | 1 | ⚠0 | – | 2 | 6 | ○¹ | 1 |
| UC-05 ★ HW định danh | 2 | ⚠0 | – | 2 | 5 | ○¹ | – |
| UC-06 ★ HW sync | 2 | – | – | – | 3 | ○¹ | – |
| UC-07 Backup | 2 | ⚠0 | – | – | 4 | ○¹ | – |
| UC-08 ★ HW điểm danh | 3 | ⚠0 | 3 | 1 | 4 | ○¹ | 1 |
| UC-09 Dashboard | – | – | – | – | 5 | ○¹ | – |
| UC-10 Báo cáo | 2 | ⚠0 | – | – | 4 | ○¹ | – |
| UC-11 Thiết lập giờ | 1 | – | – | – | 3 | ○¹ | – |
| UC-12 Tích hợp | – | – | – | – | 2 | – | – |
| UC-13 Audit | – | – | – | – | 3 | – | – |
| UC-12/13 AUTHZ | – | – | – | – | – | – | – |

¹ CL = checklist control đầy đủ **sau probe UI** (Q8). Wave này không giả field.

---

## MA TRẬN CONTROL (wave chức năng — chưa bung checklist từng ô)

| Control / bề mặt (từ Excel) | Mặc định | Hợp lệ điển hình | Biến thể hợp lệ | Không hợp lệ | Biên |
|---|---|---|---|---|---|
| Form đăng nhập (user/pass) | SAT_01 mở form | SAT_01 | – | SAT_02–04 | ⚠0 Q1 |
| Form Trường/Lớp/HS/Năm/Khối | SAT_08–12 mở | SAT_08–12 | – | SAT_13–17 | ⚠0 Q1 |
| Form / lưới thiết bị | SAT_25 | SAT_25 | SAT_29–30 HW | SAT_26 | ⚠0 Q2 |
| Enroll khuôn mặt / vân tay / thẻ | SAT_33–35 | SAT_33–35 | SAT_34 | SAT_36–37,58–60 | ⚠0 Q3 |
| Upload backup khuôn mặt | SAT_47 | SAT_47–48 | – | SAT_49–50 | ⚠0 Q4 |
| Đồng bộ TB↔TB | SAT_42 | SAT_42 | – | SAT_43–44 | – |
| Điểm danh HW + rule giờ | SAT_52 | SAT_52–54 | SAT_77 | SAT_58–60,62 | ⚠0 Q5 |
| Lọc/tìm báo cáo | SAT_68 | SAT_70–71 | SAT_69 | SAT_72 | ⚠0 Q6 |
| Thiết lập giờ sáng/chiều | SAT_74 | SAT_74 | – | SAT_75 | – |

**Tổng wave:** mặc định+hợp lệ có happy path từng UC · không hợp lệ tách 1 lỗi/TC · biên = ⚠0 đến khi có số.

**nguồn AUDIT-BU-PHU:** site-audit A/B/D — UC-09 responsive · UC-12 AUTHZ · UC-13 session/heuristic/perf/404.

---

## Fixture thiết bị phần cứng (đề xuất — chờ Q7)

| | |
|---|---|
| Prefix | `QA-AUTOTEST-TB-01` … (đăng ký trên Admin thiết bị) |
| Mục đích | Điểm danh face / fingerprint / card thật |
| Ai chịu trách nhiệm | ⚠ hỏi QA |
| Nơi lưu ghi chú model/IP | `projects/SmartAttend/.local/devices/` (gitignore) |
| Cờ dọn | Không xóa máy vật lý; chỉ gỡ bản ghi test trên server sau batch |

Mẫu tham chiếu: CongDuc fixture CCU (`README` § fixture thiết bị).

---

## Ngoài phạm vi wave này (cố ý)

- Toàn bộ **QC eAuth / VNeID** (trừ charter ET-01 dò surface) — Q-SA-01  
- Full checklist control mọi textbox/grid sau khi chưa probe  
- Tải nặng / lane security sâu trên host dùng chung — cần gọi tên trong lượt chạy  
- Firmware update chạy thật trừ khi QA lead gọi tên (SAT_31 cổng)
)
