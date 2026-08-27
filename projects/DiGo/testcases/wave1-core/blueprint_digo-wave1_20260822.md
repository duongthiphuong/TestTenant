# Blueprint — DiGo Wave 1 (luồng cốt lõi Web + App)

FEATURE: DiGo / Thôn bản số — Wave 1  
prefix `DIGO_W1` · **76 TC** + **3 charter ET**  
Ngày: 2026-08-22 · cập nhật: Jordan «tất cả» + UI probe UC-15 + QA bổ sung UC-16–18 ·
2026-08-27: +W1_70…75 (BA confirm D-19 + UI probe xã Hữu Lễ, đóng Q-DIGO-15) + Jordan review delta
«sửa hết» 24 phát hiện — xem `UI-PROBE_20260827.md` · `review_manual_digo-wave1-delta_20260827.md`  
Spec base: `README.md` §3–4 · `docs/Tóm_tắt_chức_năng.md` · `decisions.md` D-03…D-22  
**Đợt:** gen dần (`D-05`) — bổ sung sau khi QA gửi thêm doc (`K-06`)

Quy ước nền tảng (`D-04`): `[Both]` chung · `[Web]` / `[App]` riêng · không nhân đôi step.

```
FEATURE: DiGo Wave 1               prefix DIGO_W1          76 TC + 3 charter
│
├─ UC-01  Đăng nhập / vào hệ ..................................... 4 TC
│  ├─ [EP]  Đăng nhập hợp lệ ............................... 1  DIGO_W1_01  High  [Both]
│  ├─ [EG]  Sai mật khẩu ................................... 1  DIGO_W1_02  Medium [Both]
│  ├─ [EG]  Email/tài khoản không tồn tại .................. 1  DIGO_W1_03  Medium [Both]
│  └─ [EG]  Email sai định dạng ............................ 1  DIGO_W1_04  Low    [Both]
│
├─ UC-02  Gửi thông báo xã → thôn ................................ 4 TC
│  ├─ [EP]  Xã soạn + gửi thông báo tới 1 thôn ............. 1  DIGO_W1_05  High  [Web]
│  ├─ [EP]  Thôn nhận / mở thông báo trên app .............. 1  DIGO_W1_06  High  [App]
│  ├─ [EG]  Thiếu thôn nhận (giữ tiêu đề QA-AUTOTEST) ...... 1  DIGO_W1_07  Medium [Web]
│  └─ [EG]  Thiếu nội dung (Blocked đến khi có API cleanup) 1  DIGO_W1_07B Medium [Web]
│
├─ UC-03  Giao nhiệm vụ xã → thôn ............................... 13 TC
│  ├─ [EP]  Xã giao nhiệm vụ tới thôn_A + thôn_B ........... 1  DIGO_W1_08  High   [Web]
│  ├─ [ST]  Chỉ thôn_A xác nhận đã nhận ..................... 1  DIGO_W1_09  High   [App]
│  ├─ [EP]  Thôn cập nhật kết quả + ảnh — xã phải thấy ..... 1  DIGO_W1_10  High   [App]
│  ├─ [ST]  Xã xác nhận hoàn thành ......................... 1  DIGO_W1_11  High   [Web]
│  ├─ [EG]  Xã phân biệt thôn_A đã nhận / thôn_B chưa ...... 1  DIGO_W1_12  High   [Web]
│  ├─ [ST]  Xã hoàn thành khi thôn chưa cập nhật (✗) ........ 1  DIGO_W1_48  Medium [Web]
│  ├─ [ST]  Thôn cập nhật khi chưa bấm Đã nhận (✗) ......... 1  DIGO_W1_49  Medium [App]
│  ├─ [ST]  Thôn từ chối nhiệm vụ (D-19) ................... 1  DIGO_W1_70  High   [App]  ← 27/8, sửa theo Jordan
│  ├─ [ST]  Xã sửa/thu hồi/gửi lại nhiệm vụ (D-19) ......... 1  DIGO_W1_71  Medium [Web]  ← 27/8, sửa theo Jordan
│  ├─ [ST]  Quá hạn KHÔNG đổi trạng thái riêng (D-19) ....... 1  DIGO_W1_72  Medium [Web]  ← mới, Jordan #21
│  ├─ [ST]  Thu hồi khi thôn ĐÃ nộp kết quả (D-19) ......... 1  DIGO_W1_73  Medium [Web]  ← mới, Jordan #22
│  ├─ [ST]  Xác nhận hoàn thành khi thôn "Chưa nhận" (✗) .... 1  DIGO_W1_74  Medium [Web]  ← mới, Jordan #23
│  └─ [EG]  Nhắc nhở liên tiếp — chống trùng/spam .......... 1  DIGO_W1_75  Low    [Web]  ← mới, Jordan #23
│
├─ UC-04  Phản ánh nhanh hiện trường + định vị ................... 6 TC
│  ├─ [EP]  Thôn gửi phản ánh kèm ảnh + định vị (online) ... 1  DIGO_W1_13  High  [App]
│  ├─ [EP]  Xã tiếp nhận / thấy trên danh sách ............. 1  DIGO_W1_14  High  [Web]
│  ├─ [EP]  Xã chia việc / cập nhật xử lý .................. 1  DIGO_W1_15  High  [Web]
│  ├─ [EG]  Thiếu ảnh ...................................... 1  DIGO_W1_16  Medium [App]
│  ├─ [EG]  Thiếu loại vụ việc ............................. 1  DIGO_W1_16B Medium [App]
│  └─ [EP]  Marker phản ánh trên bản đồ (D-11) ............. 1  DIGO_W1_17  High  [Both]
│
├─ UC-05  Báo cáo định kỳ thôn → xã .............................. 5 TC
│  ├─ [EP]  Xã phát hành báo cáo cho thôn_A + thôn_B ....... 1  DIGO_W1_18  High  [Web]
│  ├─ [EP]  thôn_A nộp số = 3 ............................... 1  DIGO_W1_19  High  [App]
│  ├─ [EP]  thôn_B nộp số = 5 ............................... 1  DIGO_W1_19B High  [App]
│  ├─ [EP]  Xã cộng dồn 3+5=8 .............................. 1  DIGO_W1_20  High  [Web]
│  └─ [EG]  Nộp thiếu field * (một field/lượt) ............. 1  DIGO_W1_21  Medium [App]
│
├─ UC-06  Offline đồng bộ (D-12) ................................. 4 TC
│  ├─ [EP]  Soạn/gửi khi offline — chưa báo thành công ..... 1  DIGO_W1_22  High  [App]
│  ├─ [EP]  Có mạng — tự đồng bộ (quan sát ≤10 phút) ...... 1  DIGO_W1_23  High  [App]
│  ├─ [EG]  Không tạo bản ghi trùng sau đồng bộ ............ 1  DIGO_W1_24  High  [App]
│  └─ [EP]  Mất sóng giữa lúc đang soạn — không mất form ... 1  DIGO_W1_47  High  [App]
│
├─ UC-07  Cảnh báo khẩn cấp ...................................... 3 TC
│  ├─ [EP]  Xã phát cảnh báo (cổng đồng ý · D-03) ......... 1  DIGO_W1_25  High  [Web]
│  ├─ [EP]  Thôn nhận trên app ............................. 1  DIGO_W1_26  High  [App]
│  └─ [EP]  Thôn xác nhận triển khai + xã tổng hợp ......... 1  DIGO_W1_27  Medium [App]
│
├─ UC-08  Ý kiến dân / thôn · Zalo OA (D-11) ..................... 3 TC
│  ├─ [EP]  Thôn gửi kiến nghị QA-AUTOTEST .................. 1  DIGO_W1_28  High  [App]
│  ├─ [EP]  Xã thấy kiến nghị + hai nguồn dân/thôn ......... 1  DIGO_W1_29  High  [Web]
│  └─ [EP]  Presence Zalo OA (không bắn tin thật) .......... 1  DIGO_W1_30  Medium [Both]
│
├─ UC-09  Sổ tay điện tử / quản lý dân cư (smoke, tránh PII) ..... 2 TC
│  ├─ [EP]  Mở danh mục sổ tay / dân cư .................... 1  DIGO_W1_31  High  [Both]
│  └─ [EP]  Sổ theo dõi đóng góp — mở list .................. 1  DIGO_W1_32  Medium [Both]
│  (Cổng evidence PII: GATE-PII — không tính vào ma trận phủ)
│
├─ UC-10  Giao ban (smoke) ....................................... 3 TC
│  ├─ [EP]  Xã gửi giấy mời điện tử ........................ 1  DIGO_W1_34  Medium [Web]
│  ├─ [EP]  Thôn nhận lịch + presence tham gia họp ........ 1  DIGO_W1_35  Medium [App]
│  └─ [EP]  Biên bản có kết luận (presence) ................. 1  DIGO_W1_36  Low    [Web]
│
├─ UC-11  Bảng điều hành + bản đồ ................................ 3 TC
│  ├─ [EP]  Bảng điều hành — neo QA-AUTOTEST vừa tạo ....... 1  DIGO_W1_37  High  [Web]
│  ├─ [EP]  Bản đồ — lớp ranh giới (marker: W1_17) .......... 1  DIGO_W1_38  High  [Web]
│  └─ [EP]  App thôn — list có nhiệm vụ đã giao ............. 1  DIGO_W1_39  Medium [App]
│
├─ UC-12  Cleanup API sau dữ liệu test (D-03) .................... 2 TC
│  ├─ [EP]  Xoá/thu hồi QA-AUTOTEST qua API ................ 1  DIGO_W1_40  High  [Both]
│  └─ [EP]  Verify + cờ đã xoá/thu hồi + Lọc ............... 1  DIGO_W1_41  High  [Both]
│
├─ UC-13  AI nâng cao — presence Wave 1 .......................... 1 TC
│  └─ [EP]  Presence trợ lý AI + TTS (ghi nhận) ............ 1  DIGO_W1_42  Low    [Both]
│
├─ UC-14  Quản trị & phiên làm việc (nhóm 7 — D-10) .............. 4 TC
│  ├─ [ST]  Đăng xuất kết thúc phiên ....................... 1  DIGO_W1_43  High   [Both]
│  ├─ [EP]  Nhật ký thao tác khớp W1_08 ..................... 1  DIGO_W1_44  High   [Web]
│  ├─ [EP]  Presence màn phân quyền ........................ 1  DIGO_W1_45  Medium [Web]
│  └─ [EG]  Sau đăng xuất không thao tác được bảo vệ ....... 1  DIGO_W1_46  Medium [Both]
│
├─ UC-15  Bổ sung sau UI probe (2026-08-22) .................... 10 TC
│  ├─ [EP]  Phản ánh của dân — list Web (che PII) .......... 1  DIGO_W1_50  High   [Web]
│  ├─ [EP]  Dashboard Sự cố 24h — drill-down badge ......... 1  DIGO_W1_51  High   [Web]
│  ├─ [EP]  Thống kê, xếp hạng — presence (D-13) ........... 1  DIGO_W1_52  Medium [Web]
│  ├─ [EP]  Đóng góp minh bạch — list (tách W1_32) ......... 1  DIGO_W1_53  Medium [Web]
│  ├─ [EP]  Tệp & văn bản — list/upload presence ........... 1  DIGO_W1_54  Medium [Web]
│  ├─ [EP]  Cán bộ thôn — list/tìm (không sửa user thật) ... 1  DIGO_W1_55  High   [Web]
│  ├─ [EP]  Cấu hình LLM — presence form .................... 1  DIGO_W1_56  Medium [Web]
│  ├─ [EP]  Dân cư — menu riêng (che PII) .................. 1  DIGO_W1_57  Medium [Web]
│  ├─ [EP]  Dò Gửi thông báo / Cảnh báo khẩn trên build .... 1  DIGO_W1_58  High   [Web]
│  └─ [EP]  Toggle locale VI — menu vẫn đọc được ........... 1  DIGO_W1_59  Low    [Both]
│
├─ UC-16  App push & phiên làm việc (QA 2026-08-22) .............. 3 TC
│  ├─ [EP]  Push background → deep link chi tiết .......... 1  DIGO_W1_60  High   [App]
│  ├─ [ST]  Idle 15–30p → Login ........................... 1  DIGO_W1_63  Medium [Both]
│  └─ [EP]  Cùng account 2 máy — quan sát máy cũ ........ 1  DIGO_W1_64  High   [App]
│
├─ UC-17  Upload file (D-14) ...................................... 2 TC
│  ├─ [EG]  Sai định dạng .................................. 1  DIGO_W1_61  High   [App]
│  └─ [BVA]  File >15MB .................................... 1  DIGO_W1_62  High   [App]
│
├─ UC-18  Lọc danh sách Web ....................................... 1 TC
│  └─ [EP]  Trạng thái + thời gian ......................... 1  DIGO_W1_66  High   [Web]
│
│  (UC-06 bổ sung offline nâng cao — cùng nhóm D-12/D-18)
│  ├─ [EG]  Mất mạng giữa lúc gửi — tự sync, không trùng .. 1  DIGO_W1_65  High   [App]
│  ├─ [EP]  Timestamp nhận offline (T1 ≠ T2) ............... 1  DIGO_W1_68  High   [App]
│  └─ [EP]  Timestamp gửi offline (T1 sync, ≠ T0 soạn) .... 1  DIGO_W1_69  High   [App]
│
└─ ⚠ CHỖ HỞ
   ├─ Q1  Q-DIGO-02 server sẵn sàng chạy chưa → chặn thực thi, không chặn gen
   ├─ Q2  Q-DIGO-04 account thôn_A/thôn_B → Blocked nếu thiếu 2 thôn (W1_08/20)
   ├─ ~~Q3~~ ~~Q-DIGO-15~~ tên trạng thái — **đã đóng 2026-08-27 → D-19/20/21/22**, xem
   │        UI-PROBE_20260827.md. W1_48/49 (chặn/cho phép khi thiếu bước trước) VẪN MỞ —
   │        chưa được BA/UI probe trả lời trực tiếp.
   ├─ Q4  Q-DIGO-14 cách ly 2 xã → ngoài Wave 1
   ├─ Q5  API cleanup + W1_07B (thiếu nội dung) → Blocked đến khi Dev cung cấp
   └─ BVA ⚠0 mọi field — doc base không có ngưỡng số (D-13 / D-09)

MA TRẬN PHỦ                EP   BVA   DT   ST   EG   CL   ET
  UC-01 Đăng nhập           1    ⚠0    –    –    3    –    –
  UC-02 Thông báo           2    ⚠0    –    –    2    –    –
  UC-03 Nhiệm vụ            2    ⚠0    –    9    2    –    –
  UC-04 Hiện trường         4    ⚠0    –    –    2    –    –
  UC-05 Báo cáo             4    ⚠0    –    –    1    –    –
  UC-06 Offline             5    –     –    –    2    –    –
  UC-07 Cảnh báo            3    –     –    –    –    –    –
  UC-08 Ý kiến/Zalo         3    –     –    –    –    –    –
  UC-09 Sổ tay/PII          2    –     –    –    –    –    –
  UC-10 Giao ban            3    –     –    –    –    –    –
  UC-11 Điều hành/bản đồ    3    –     –    –    –    –    –
  UC-12 Cleanup API         2    –     –    –    –    –    –
  UC-13 AI presence         1    –     –    –    –    –    –
  UC-14 Quản trị/phiên      2    –     –    1    1    –    –
  UC-15 UI probe bổ sung   10    –     –    –    –    –    –
  UC-16 Push/phiên           2    –     –    1    –    –    –
  UC-17 Upload               –    1     –    –    1    –    –
  UC-18 Lọc list             1    –     –    –    –    –    –

Charter ET:
  ET-01 · E2E giao nhiệm vụ Web→App→Web (có ảnh lên xã) · 45–60 phút
  ET-02 · Offline soạn báo cáo rồi bật mạng · 30 phút [App]
  ET-03 · Phản ánh hiện trường + kiểm định vị trên bản đồ xã · 30 phút
```

## Ngoài Wave 1 (gen sau khi có thêm doc/UI)

- Cấu hình hệ thống chi tiết · SMS thật · VNeID · IOC · truyền thanh phát tin
- Ma trận 5 chức danh thôn · cách ly 2 xã · Hạ tầng smoke chi tiết
- Toàn bộ BVA khi có ngưỡng spec

## Duyệt phạm vi

QA 2026-08-22: «gen dần» + Jordan review → **sửa tất cả #1–#36** (Phase 6).  
QA 2026-08-22: UI probe → **gen tất cả W1_50–59** (UC-15).  
QA 2026-08-22: Phuong bổ sung push/upload/phiên/offline/lọc → **W1_60–69** (UC-16–18 + UC-06).
