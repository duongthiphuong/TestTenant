# Phân công 2 QA — HKG (Họp không giấy) · Web + App

Ngày lập: 2026-08-28 · cập nhật sau Jordan review + rework REG (QA `tất cả`, 15:25) ·
Nguồn: `README.md` §3–§4 · `Module Họp Không Giấy.xlsx` · `blueprint_HKG_full_20260828.md` (+ Phụ lục A/B smoke) ·
`JORDAN-REVIEW_HKG_shared_20260828.md` · `CHECKLIST-APK-20260825.md` · `RUN-STATUS_20260820.md` ·
`decisions.md` D-06/D-07/D-18/D-19

> QA-1 / QA-2 là nhãn tạm — đổi thành tên thật khi chốt. Chia theo **miền nghiệp vụ**, mỗi QA
> tự chạy cả Web lẫn App phần mình phụ trách (không chia theo nền tảng — App phạm vi hẹp `D-07`
> và luồng trong phiên có trạng thái, tách 2 người chạy dở sẽ loạn).

---

## 1. HKG có bao nhiêu module

| Nguồn đếm | Con số | Chi tiết |
|---|---|---|
| `Module Họp Không Giấy.xlsx` | **8 sheet module** (+2 sheet phụ) | Quản lý phòng họp (5 UC) · Quản lý loại phiên họp (4) · Quản lý phiên họp (23) · Màn hình chờ (20) · **Tham gia phiên họp (118)** · Quản trị phiên họp (21) · Quản lý lịch cá nhân (3) · Quản lý lịch đơn vị (1) — tổng ~195 dòng UC (README làm tròn «~180») |
| `README.md` §3 — phạm vi test | **9 module nghiệp vụ** | 8 sheet trên **+ Phiếu biểu quyết** (thư mục riêng `Module Phiếu biểu quyết`, 2 test report, nav riêng trên UI) |
| + chức năng xuyên suốt | 1 | **Thư viện tài liệu** — không có sheet riêng, là component tài liệu (`D-15`) |
| Ngoài phạm vi | — | **Đơn vị tổ chức** — thư mục Test rỗng, không có màn Figma (`D-15`) |
| `blueprint_HKG_full_20260828.md` — nhóm thực thi | **13 nhóm** `MOD-F01…F13` (+`F14` probe) | Gộp lại từ 9 module trên, tách thêm **Shell/header**, **Đăng nhập & bảo mật**, **Quản trị hệ thống** thành nhóm riêng cho tiện chạy |

**Chốt để phân công: 9 module nghiệp vụ**, triển khai qua **13 nhóm TC** (+`F14` probe) + charter ET.
Bộ TC hiện có: **408 TC** = `HKG_SM_01…105` smoke (105) + `HKG_REG_001…290` full (303 — gồm bổ sung
hậu tố `211_1…211_5`, `005_1`, `082_1`… sau Jordan review `tất cả`, `K-06`) + **12 charter ET**
(4 smoke ET-01…04 + 8 full ET-F01…F08) — file `testcase_HKG_shared_20260828.xlsx` (`D-18`).

### Module nào chạy trên App

`D-07` — APK mốc 2026-08-25 **chỉ** gồm: đăng nhập · lịch/trang chủ · **trong phiên** (điểm danh ·
diễn biến/phát biểu · tài liệu phiên · phiếu biểu quyết · ghi chú cá nhân).
**Web-only đợt này:** CRUD/cấu hình phiên · loại phiên · phòng họp · màn hình chờ · ủy quyền ·
báo vắng · quản trị phiên · lịch đơn vị · khách mời · sơ đồ chỗ ngồi · thư viện · kết luận · chat.

---

## 2. Nguyên tắc chia

1. **Theo miền, không theo nền tảng.** Mỗi QA sở hữu trọn vòng đời của miền mình → chạy được cả
   Web và App phần đó, không phải bàn giao giữa chừng.
2. **QA-1 = "Vòng đời phiên & chuẩn bị"** — phần lớn Web + App (đăng nhập, lịch).
   **QA-2 = "Trong phiên & Phiếu biểu quyết"** — Web **và** App (chủ lực App vì luồng trong phiên).
3. **Cân bằng theo công sức, không theo số TC thô.** QA-1 nhiều case hơn nhưng nhẹ (mở list, EG
   validation, shell); QA-2 ít hơn nhưng nặng (đa vai trò, trạng thái, realtime).
4. **Charter ET** chia kèm miền.
5. Dữ liệu: tiền tố `QA-AUTOTEST`, dọn ngay sau case (`D-01`), alias `account.md` (`D-04`).

---

## 3. QA-1 — Vòng đời phiên & Chuẩn bị

**Miền:** đăng nhập/bảo mật · lịch (cá nhân + đơn vị) · màn hình chờ · ủy quyền · CRUD & cấu hình
phiên · loại phiên · phòng họp · khách mời · quản trị hệ thống · shell.

| Nhóm | Module (README §3) | Smoke | Full REG | Nền tảng |
|---|---|---|---|---|
| MOD-F13 | Đăng nhập & bảo mật | SM_01–03, 46–49 | REG_272–286 (15) | **Web + App** (A1–A5 APK) |
| MOD-F11 | Quản lý lịch cá nhân + Lịch đơn vị | SM_04–07, 70–71 | REG_246–257 (12) | **Web + App** (B1–B4 APK) |
| MOD-F01 | Quản lý phiên họp — vòng đời & cấu hình | SM_53–58, 66–69, 76–77, 87–88, 92 | REG_001–038 (+`005_1`) = 39 | Web |
| MOD-F03 | Màn hình chờ | SM_40–41, 72, 93 | REG_069–094 (28) | Web (REG_076 mobile → Not test `D-07`) |
| MOD-F04 | Ủy quyền — 8 tổ hợp + kiểu 2 | SM_42, 59–61, 89–90 | REG_095–110 (19) | Web |
| MOD-F08 | Loại phiên họp + Phòng họp + Khách mời | SM_95–97 | REG_192–219 (+`211_1…211_5`) = 33 | Web |
| MOD-F12 | Quản trị hệ thống + Shell/header | SM_78–86, 98–105 | REG_258–271 (14) | Web |

**Cộng QA-1: 58 smoke + 160 REG = 218 TC** (Web 194 · Both 21 · Mobile 3) · **5 charter**
(ET-03, ET-F01, ET-F03, ET-F04, ET-F08).

**App phần QA-1:** APK checklist **mục A (Cài & vào hệ)** + **mục B (Lịch / vào phiên)** —
`CHECKLIST-APK-20260825.md`. Bàn giao cho QA-2 tại B2 "vào phiên từ lịch".

---

## 4. QA-2 — Trong phiên & Phiếu biểu quyết

**Miền:** điều hành phiên · điểm danh · diễn biến & phát biểu · tài liệu phiên (vòng đời duyệt +
ai-thấy-gì) · ghi chú cá nhân · phiếu biểu quyết (mẫu → chạy → vote → công bố → kết quả) ·
quản trị phiên · sơ đồ chỗ ngồi · thư viện tài liệu.

| Nhóm | Module (README §3) | Smoke | Full REG | Nền tảng |
|---|---|---|---|---|
| MOD-F05 | Tham gia phiên — điều hành, điểm danh, phát biểu | SM_08–18, 52, 62–63, 75, 94 | REG_111–138 (30) | **Web + App** (C1–C6 APK) |
| MOD-F02 | Vòng đời tài liệu phiên họp | SM_19–21, 64–65 | REG_039–068 (+`082_1`…) = 30 | **Web + App** (C7–C9 APK) |
| — | Ghi chú cá nhân (thuộc Tham gia phiên) | SM_43–45 | *(trong F05/F02)* | **Web + App** (C10–C12 APK) |
| MOD-F07 | Phiếu biểu quyết — mẫu, vòng đời, vote, kết quả | SM_22–39, 50–51 | REG_161–191 (31) | **Web + App** (D1–D10 APK) |
| MOD-F06 | Quản trị phiên họp (tab Quản trị) | SM_73–74, 91 | REG_139–160 (22) | Web |
| MOD-F09 | Sơ đồ chỗ ngồi | — | REG_220–231 (12) | Web (`Q-HKG-28`) |
| MOD-F10 | Thư viện tài liệu + Cấu hình biểu mẫu | *(SM_100–101 QA-1 mở list)* | REG_232–245 (14) | Web |
| MOD-F14 | Probe UI D-17 (có control thì test) | — | REG_287–290 (4) | Web/App tuỳ build (`D-19`) |

**Cộng QA-2: 47 smoke + 143 REG = 190 TC** (Web 130 · Both 52 · Mobile 8) · **7 charter**
(ET-01, ET-02, ET-04, ET-F02, ET-F05, ET-F06, ET-F07).

**App phần QA-2:** APK checklist **mục C (Trong phiên)** + **mục D (Phiếu biểu quyết)** — phần
cốt lõi ★ của mốc 25/8. Nhận bàn giao từ QA-1 tại B2.

---

## 5. APK checklist 2026-08-25 — chia mục

`CHECKLIST-APK-20260825.md` — nghiệm thu "đủ tính năng chạy được", chưa săn lỗi (`D-06`/`D-07`).

| Mục APK | Nội dung | Chủ |
|---|---|---|
| Dấu vân tay build | Điền khi nhận APK | Ai nhận file trước |
| A · Cài & vào hệ | A1–A5 (cài, đăng nhập, sai MK, OTP) | **QA-1** |
| B · Lịch / vào phiên | B1–B4 (trang chủ, mở phiên, chế độ xem, tab/filter) | **QA-1** |
| C · Trong phiên | C1–C12 (điểm danh, diễn biến, phát biểu, tài liệu, ghi chú) | **QA-2** |
| D · Phiếu biểu quyết | D1–D10 (list, vote, kết thúc, công khai, kết quả) | **QA-2** |
| E · Ngoài phạm vi | Đánh dấu đã xác nhận không có trên APK | Cả hai (mục nào của mình) |
| Kết luận mốc | Tổng hợp ★ KO, blocker | **QA-1** tổng hợp, QA-2 xác nhận phần C·D |

> Nếu chỉ có **1 thiết bị**: chạy 1 lượt presence pass chung (2 người 1 máy), rồi tách săn lỗi
> theo bộ `HKG_SM_*` / `HKG_REG_*` như bảng §3–§4.

---

## 6. Chặn hiện tại & việc chạy được ngay (2026-08-27)

| Chặn | Ảnh hưởng | Ai vướng nhiều |
|---|---|---|
| **Q-HKG-01** — chưa đủ bộ 10 vai trò (thiếu: duyệt/chuẩn bị tài liệu · khách mời · đại diện đơn vị · người được ủy quyền · đơn vị thứ 2) | ~45 TC phân quyền / ủy quyền / tài liệu chéo | Cả hai |
| **Q-HKG-18** — `chu_tri`/role account bị **AccessDenied** trên `/meetings` và `/scheduler` | **Toàn bộ luồng trong phiên** + màn chờ/lịch theo vai trò | **QA-2** (gần như đứng hình đến khi cấp quyền `MeetingManage.MANAGER_PERSONAL_SCHEDULE`) |
| **APK chưa nhận** — chưa có file/version/backend | Mọi case `[Mobile]` + `[Both]` phần App (84 TC) | Cả hai, QA-2 nhiều hơn |
| **D-04** — phiếu chưa tích hợp vào phiên | REG_156, 188–189 · SM_27 → ghi **BLOCKED**, không FAIL | QA-2 |
| ~~Jordan review REG chưa chạy~~ | ✅ **Đã xong 2026-08-28** — QA `tất cả` (35/35), REG viết lại bước+kỳ vọng, +13 case bổ sung (`JORDAN-REVIEW_HKG_shared_20260828.md`) | — |

**QA-1 chạy được ngay (tài khoản `admin_A`):**
- Smoke: SM_01, 02, 04, 05, 46–49, 53–58 (đã có kết quả — xem `RUN-STATUS`), 66–69, 76–77, 87–88, 92, 95–105, 78–86
- Full: MOD-F08 (loại phiên/phòng/khách — REG_192–219), MOD-F12 (REG_258–271), phần MOD-F01 cấu hình bằng `admin_A`, MOD-F13 auth/security (REG_272–286)
- ⚠ `SM_54` đang **FAIL** — cần recheck (mở modal sửa, chụp ngày/giờ thật) trước khi kết luận

**QA-2 khi chưa có quyền/APK — việc chuẩn bị:**
- Soạn sẵn dữ liệu phiếu + kịch bản vote (D-04 xong là chạy ngay — `decisions.md` D-04 mục 2)
- Đối chiếu 4 test report khách (Tham dự · Cấu hình · Quản trị phiên · 2 report Phiếu) làm baseline cho F02/F05/F06/F07
- Chuẩn hoá expected APK mục C·D theo Figma `hop-khong-giay-mobile.md`
- Viết script replay `run-tc` cho luồng trong phiên (chạy được khi Q-HKG-18 mở)

---

## 7. Bảng tổng hợp

| | QA-1 (Vòng đời & chuẩn bị) | QA-2 (Trong phiên & Phiếu) | Tổng |
|---|---:|---:|---:|
| Smoke `HKG_SM` | 58 | 47 | 105 |
| Full `HKG_REG` | 160 | 143 | 303 |
| **Tổng TC** | **218** | **190** | **408** |
| — trong đó chạy trên App (Both+Mobile) | 24 | 60 | 84 |
| Charter ET | 5 | 7 | 12 |
| Nhóm MOD | F01, F03, F04, F08, F11, F12, F13 | F02, F05, F06, F07, F09, F10, F14 | 13+1 |
| APK checklist | Mục A, B | Mục C, D | A–E |

Thứ tự chạy khuyến nghị (`blueprint_HKG_full` §Wave): **Smoke 105 → Wave 1 (F01–F04) →
Wave 2 (F05–F08) → Wave 3 (F09–F13)**. Mỗi QA chạy phần mình trong từng wave, đồng bộ mốc cuối wave.
