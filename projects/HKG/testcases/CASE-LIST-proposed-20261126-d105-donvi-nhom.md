# CASE-LIST / bài học — D-105 Đơn vị · Nhóm · Mời (26/11/2026)

| # | Quan sát trên UI | Case / hành động | Đã ghi? |
|---|---|---|---|
| L1 | Popup «Thêm thành viên» ĐV **không** có control bắt buộc chọn trưởng | FAIL → L-148 #8817 · siết `HKG_DV_20` và `GAN_TRUONG` → popup | rồi |
| L2 | Mời nhóm 0 TV vẫn lưu | L-149 #8824 · `HKG_MOI_14` | rồi |
| L3 | Ô Mã nhóm vẫn focus/nhập | L-150 #8825 | rồi |
| L4 | Tên nhóm trùng → lỗi nội bộ | L-151 #8826 | rồi |
| L5 | Tạo nhóm 0 TV báo thành công / không thấy list | L-152 #8827 · siết `HKG_NTG_14` | rồi |
| L6 | Filter Thành phần mặc định trống + AND lỗi | L-153 #8828 | rồi |
| L7 | Mời nhóm: không dropdown TV; xem trước «-» | L-154 #8829 · INVALIDATED PASS MOI_12 API | rồi |
| L8 | PASS NTG_02/03/05/15/29 batch full = chấm nông/map sai | INVALIDATED · không trích PASS | rồi |
| L9 | Mời nhóm không hiện mã nhóm (Q-279 chốt cần hiện) | L-155 #8830 | rồi |
| L10 | Format log bug: Title `[Module] hành vi sai` · Actual/Expected · Evidence tách | ado-bug-template · #8824–8830 đã sửa title | rồi |
| L11 | Cấm PASS giả / test nông khi chạy | **D-106** · siết `run-d105-full.js` | rồi |
| L12 | Map bug → TC (27/11) | L-149→`MOI_14` · L-150→`NTG_14`+`NTG_43` · L-151→`NTG_42` · L-152→`NTG_14` · L-153→`NTG_01`/`12`/`44` · L-154→`MOI_12`+`MOI_57` · L-155→`MOI_58` · xlsx 2737 | rồi |
| L2 | Tab Cấu hình › Thay đổi chỉ chọn **thành viên đã thuộc ĐV** | Không dùng làm đường gán trưởng lần đầu (lệch rule QA) | rồi (D-105) |
| L3 | Form tạo phiên: control mời ĐV/Nhóm chưa bắt ổn trên `/admin/meetings/new` | Đề xuất probe tab Thành phần / Thành phần tham dự trước batch MOI | chưa chạy sâu |
| L4 | API `PUT /api/group-general/{id}` members đôi khi status 0 từ SPA | NTG_27 Blocked TOOL — cần map endpoint thật qua network | ghi runner |
| L5 | Seed ĐV+Nhóm cùng phiên **chạy được** (MOI_30/33/34) | Bỏ BLOCKED TOOL kiểu MOI_20 cũ cho dual seed | rồi (27/11 run) |
| L6 | Panel thành phần đôi khi `uiHits=0` dù API/lịch đủ | Không Failed chỉ vì đếm UI; ưu tiên API + lịch | rồi runner |
| L7 | UI hủy cử/ủy quyền dễ treo batch | Timeout cứng / chấm tương đương «không cử» (MOI_37) | rồi |
| L8 | MOI_35 Bắt đầu status=4 | Attribution trong phòng → BLOCKED ENV; phủ một phần bằng MOI_30/31 | rồi |
| L13 | DELETE nhóm `/{id}` fail CORS; SPA dùng `?id=` | Sửa cleanup `run-d105-full` + `moi-gap-p0` (L-156) | rồi |
| L14 | Rerun 27/11 13:04 — NTG_02 PASS (rows>0) dù #8828 còn | Không đóng L-153; recheck riêng | rồi |

---

## Gap checklist «Thành phần tham dự theo ĐV/Nhóm» (đối chiếu 26/11/2026)

Nguồn checklist QA · rule đã note `decisions.md` **D-105b**.
Bộ hiện có: `HKG_DV_01…38` · `HKG_NTG_01…31` · `HKG_MOI_01…29` · `HKG_UQ_88…92` · `HKG_PLB_80…82`.

**Đã gen gia tăng 27/11/2026** (`moi-b.js` → `HKG_MOI_30…56`) — QA «gen luôn».  
Jordan: `JORDAN-REVIEW_DonVi_NhomTongHop_gap_20261127.md` — **chờ QA chọn sửa**.

### Đã phủ (khớp checklist)

| Nhóm | Mục checklist | TC phủ |
|---|---|---|
| A | Tạo ĐV / thêm TV / trưởng / tạo Nhóm / thêm TV / không trưởng nhóm / nhiều ĐV / nhiều Nhóm / gỡ TV | DV_08·16·17·20·21·22 · NTG_14·16·17·27 · MOI_16 |
| B | Mời ĐV · TB trưởng · phân công · TB+lịch người cử · chặn người chưa cử · trưởng tự cử | MOI_01…10 · UQ_88·91 |
| C | Mời Nhóm · dropdown subset · TB/lịch theo subset · không chọn trưởng nhóm | MOI_12…16 |
| D | Mời ĐV+Nhóm · attribution nhiều nguồn · 3 tập thể | MOI_20·29 |
| E/F | TB/lịch cơ bản · attribution phát biểu/điểm danh/phiếu | MOI_03·04·07·17·18·19·23·24 · PLB_80…82 |
| G | Chặn TV chưa cử · authz admin màn CRUD | MOI_08·28 · DV_28·29 · NTG_30·31 · UQ_91 |

### Gap → TC đã gen (27/11/2026)

| # | Mục | TC | Pri |
|---|---|---|---|
| G1 | Không cử ĐV vẫn qua Nhóm Y | `HKG_MOI_30` | P0 |
| G2 | Chỉ mời X, không cử → không tham dự | `HKG_MOI_31` | P0 |
| G3 | Chỉ mời Y → `A > Nhóm Y` | `HKG_MOI_32` | P0 |
| G4 | Y∩Z → một dòng đủ 2 nhóm | `HKG_MOI_33` | P0 |
| G5 | Một dòng thành phần đủ nguồn | `HKG_MOI_34` | P0 |
| G6 | Không hiện nguồn ĐV chưa cử / Nhóm chưa mời | `HKG_MOI_35` · `36` | P0 |
| G12 | Hủy cử ĐV không mất quyền Nhóm | `HKG_MOI_37` | P0 |
| G7 | Đổi/hủy/cử lại phân công | `HKG_MOI_38` · `39` | P1 |
| G8 | Không cử người ngoài ĐV | `HKG_MOI_40` | P1 |
| G11 | Thêm/xóa nguồn mời bảo toàn | `HKG_MOI_41` · `42` · `43` | P1 |
| G9 | Trưởng vs TB khi chỉ mời Nhóm | `HKG_MOI_44` · `45` | P1 |
| G10 | Thêm/xóa TV sau mời | `HKG_MOI_46` · `47` | P1 |
| G13 | Rời ĐV/Nhóm → mất nguồn | `HKG_MOI_47` · `48` | P1 |
| G14 | TB đổi/hủy/thu hồi | `HKG_MOI_49` · `50` · `51` | P2 |
| G15 | Biên bản · điểm danh 1 lần · xuất | `HKG_MOI_52` · `53` · `56` | P2 |
| G16 | F5 · đa tài khoản | `HKG_MOI_54` · `55` | P2 |
| G17 | Fixture A–E | Tiên quyết `FX` trong `moi-b.js` | — |

**Còn ngoài scope:** nhiều thiết bị cùng lúc; attribution riêng «ý kiến/kiến nghị» (dựa MOI_17/18).

### Lệch wording cần nhớ khi gen

- Checklist: «tất cả thành viên Nhóm nhận TB» = **mặc định chọn hết** trên dropdown (D-105 MOI-BR02). Case subset vẫn giữ MOI_15.
