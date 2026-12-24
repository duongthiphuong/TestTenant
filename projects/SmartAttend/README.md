# SmartAttend — Điểm danh / chấm công thông minh (QC SmartAttend)

> **Đọc trước khi làm bất cứ việc gì trong dự án này** (`K-04`).
> Nghiệp vụ dưới đây rút từ **tài liệu**, chưa đối chiếu hệ thống thật — hai thứ này **đã từng lệch
> nhau**. Thấy hệ thống chạy khác mô tả thì **hệ thống là căn cứ để viết test**, còn chênh lệch đó
> phải thành câu hỏi gửi khách, đừng tự sửa README theo hệ thống.
>
> File danh sách chức năng còn kèm **QC eAuth** (xác thực VNeID). Folder này là **SmartAttend**; phạm
> vi đợt test có gồm eAuth hay không → ⚠ CHƯA CÓ — Q-SA-01.

---

## 1. Hệ thống này làm gì

QC SmartAttend hỗ trợ cơ sở giáo dục **điểm danh học sinh** qua thiết bị (khuôn mặt, vân tay, thẻ):
đăng ký / giám sát thiết bị, thu thập và chuẩn hóa dữ liệu điểm danh, xác định giờ vào–ra / đi muộn–
về sớm theo buổi học, đồng bộ định danh với phần mềm quản lý trường học, cảnh báo mất kết nối /
điểm danh bất thường, và xuất báo cáo tình hình điểm danh. Dữ liệu điểm danh được cung cấp theo mã
học sinh cho phần mềm quản lý trường và Hệ thống IOC EDU.

**Nguồn:** `docs/Danh_sach_chuc_nang_QC_eAuth_QC_SmartAttend.xlsx` — khối «2. QC-SAT, QC SmartAttend»

---

## 2. Vai trò

Tài liệu **không** có ma trận vai trò–quyền. Chỉ có tài khoản admin trên môi trường giả lập.

| Vai trò | Là ai ngoài đời | Làm được gì | Có tài khoản test chưa |
|---|---|---|---|
| Admin (ước lượng) | Quản trị hệ / vận hành | Đăng nhập; phạm vi thao tác trên UI **chưa** đối chiếu tài liệu | ✓ `admin_A` trong `account.md` |
| Vai trò khác (trường / lớp / thiết bị…) | ⚠ CHƯA CÓ — Q-SA-04 | ⚠ CHƯA CÓ — Q-SA-04 | ⚠ CHƯA CÓ — Q-SA-04 |

**Nguồn:** tài liệu không liệt kê vai trò · tài khoản do QA cung cấp lúc init (2026-12-15)

---

## 3. Module trong phạm vi

**Bản danh sách chức năng hiện có:** `docs/Danh_sach_chuc_nang_QC_eAuth_QC_SmartAttend.xlsx`
(1 sheet). File gồm **hai** phần mềm; bảng dưới chỉ tóm **SmartAttend**.

⚠ CHƯA CÓ — Q-SA-01 · đợt này có gồm QC eAuth không.  
⚠ CHƯA CÓ — Q-SA-02 · BASE_URL đang là thành phần (a), (b), hay cả hai.

### SmartAttend — (a) Giám sát thiết bị điểm danh

| Nhóm | Chức năng chính (STT) | Trong phạm vi | Ưu tiên |
|---|---|---|---|
| Quản lý thiết bị | Đăng ký/cấu hình; trạng thái online/offline; cấu hình từ xa (1–3) | ⚠ Q-SA-02 | cao |
| Thu thập dữ liệu | Nhận push/pull/realtime; chuẩn hóa mã HS / thẻ (4–5) | ⚠ Q-SA-02 | cao |
| Nghiệp vụ điểm danh | Giờ vào/ra, muộn/sớm; liên kết HS–thiết bị–vị trí (6–7) | ⚠ Q-SA-02 | cao |
| Định danh trên thiết bị | Mã HS/thẻ/khuôn mặt/vân tay; đồng bộ PM quản lý trường; phân quyền (8–10) | ⚠ Q-SA-02 | cao |
| Giám sát, cảnh báo | Dashboard realtime; cảnh báo mất kết nối / bất thường (11–12) | ⚠ Q-SA-02 | vừa |
| Báo cáo | Thống kê điểm danh & hoạt động thiết bị (13) | ⚠ Q-SA-02 | vừa |

### SmartAttend — (b) Nhận diện tự động tích hợp PM quản lý trường

| Nhóm | Chức năng chính (STT) | Trong phạm vi | Ưu tiên |
|---|---|---|---|
| Quản lý điểm danh | Trường, lớp, HS, người dùng; đồng bộ nhận dạng; backup/restore khuôn mặt; giám sát nhập liệu (1–7) | ⚠ Q-SA-02 | cao |
| Quản lý thiết bị | Khai báo, cấu hình, giám sát trạng thái (8–10) | ⚠ Q-SA-02 | cao |
| Khai báo dữ liệu | Khuôn mặt; năm học; khối; lớp; lịch sử đồng bộ HS (11–15) | ⚠ Q-SA-02 | cao |
| Thiết lập hệ thống | Thời gian điểm danh sáng/chiều; lập lịch báo cáo (16–17) | ⚠ Q-SA-02 | vừa |
| Báo cáo | Lịch sử điểm danh / đồng bộ; tìm & lọc theo trường–lớp–HS (18–21) | ⚠ Q-SA-02 | vừa |
| Kết nối | API PM quản lý trường; cung cấp dữ liệu điểm danh cho PM trường / IOC EDU (22–23) | ⚠ Q-SA-02 | vừa |

### QC eAuth (cùng file — ngoài folder mặc định)

| Nhóm | Chức năng | Trong phạm vi đợt này |
|---|---|---|
| Quản lý người dùng, xác thực VNeID, thống kê/nhật ký, kết nối NDXP/SSO | STT 1–17 khối QC-AUTH | ⚠ CHƯA CÓ — Q-SA-01 |

**Nguồn:** cùng file Excel — tiêu đề «DANH SÁCH CHỨC NĂNG PHẦN MỀM QC eAuth, QC SmartAttend»

**Yêu cầu chung (tài liệu):** cả hai phần mềm triển khai trên hạ tầng Hệ thống xác thực; dùng thống
nhất quản lý người dùng, phân quyền, nhật ký, sao lưu và phương án an ninh mạng của Hệ thống xác thực.

---

## 4. Luồng nghiệp vụ chính

Tài liệu **chỉ liệt kê chức năng**, không mô tả vòng đời trạng thái / nhánh rẽ. Sơ đồ dưới là khung
quan sát từ danh sách chức năng — **không** dùng làm expected chuyển trạng thái cho đến khi chốt
Q-SA-06.

### 4.1 Điểm danh từ thiết bị → báo cáo / tích hợp

```
[Khai báo trường · lớp · HS · năm học · thời gian điểm danh]
        │
        ▼
[Đăng ký / cấu hình thiết bị] ──trạng thái──► [Online / Offline / mất kết nối]
        │                                         │
        │                                         └──cảnh báo──► [Thông báo]
        ▼
[Đăng ký định danh trên TB: khuôn mặt / vân tay / thẻ]
        │  ⚠ PIN 1001 máy 8465561899 trường hthvietteltest — Q-SA-24
        │ đồng bộ ↔ PM quản lý trường (? chi tiết — Q-SA-06)
        ▼
[Thiết bị gửi dữ liệu điểm danh (push/pull/realtime)]
        │
        ▼
[Chuẩn hóa theo mã HS / mã thẻ]
        │
        ▼
[Xác định giờ vào · giờ ra · đi muộn · về sớm theo buổi]
        │
        ├──► [Dashboard realtime: có mặt · lịch sử · trạng thái TB]
        ├──► [Báo cáo / lọc theo trường · lớp · HS]
        └──► [API → PM quản lý trường / IOC EDU]
```

| Trạng thái / mốc | Ai đưa vào được | Ai thấy | Sửa được không |
|---|---|---|---|
| Thiết bị Online / Offline / mất kết nối | Hệ thống theo kết nối TB | ⚠ Q-SA-04 | — |
| Bản ghi điểm danh (vào/ra/muộn/sớm) | Thiết bị → hệ thống | ⚠ Q-SA-04 | ⚠ CHƯA CÓ — Q-SA-06 |
| Định danh đã đăng ký trên TB | Người có quyền khai báo | ⚠ Q-SA-04 | ⚠ Q-SA-06 (sửa/xoá/đồng bộ?) |
| File backup khuôn mặt | Người dùng (theo STT b.6) | Người tải file | ⚠ Q-SA-06 |

**Nhánh rẽ:** điểm danh bất thường → cảnh báo qua dịch vụ gửi thông báo (STT a.12) — điều kiện
«bất thường» ⚠ CHƯA CÓ — Q-SA-06.  
**Điểm không quay lui:** tài liệu không nói — ⚠ Q-SA-06.  
**Nguồn:** Excel khối QC-SAT (a)+(b) — suy ra thứ tự chức năng, **không** phải workflow đã duyệt

---

## 5. Từ vựng nghiệp vụ

| Thuật ngữ | Nghĩa (theo tài liệu) | Hay bị nhầm với |
|---|---|---|
| QC SmartAttend / QC-SAT | Phần mềm điểm danh, chấm công thông minh | QC eAuth |
| QC eAuth / QC-AUTH | Xác thực tập trung người dùng (VNeID) | SmartAttend |
| Thiết bị điểm danh | Máy nhận diện khuôn mặt / vân tay / thẻ | App điểm danh trên điện thoại (tài liệu không nói) |
| Chuẩn hóa dữ liệu | Map về mã học sinh / mã thẻ | Sửa tay bản ghi điểm danh |
| Đồng bộ cấu hình nhận dạng | Đồng bộ khuôn mặt/vân tay/thẻ giữa các thiết bị | Đồng bộ điểm danh về PM trường |
| IOC EDU | Hệ thống nhận dữ liệu điểm danh / xác thực (cùng hệ sinh thái) | Phần mềm quản lý trường học |
| NDXP / VNeID | Kết nối định danh Bộ Công an (khối eAuth) | Đăng nhập SmartAttend |

---

## 6. Môi trường

| | |
|---|---|
| **BASE_URL** | `https://i-attendance.ddns.net/sgddtlangson` (**giả lập** — chốt D-02) |
| **Hệ khác cùng tồn tại** | ⚠ CHƯA CÓ — Q-SA-03 |
| Tài khoản | `account.md` (đã `.gitignore`) — alias `admin_A` |
| **Được mutate dữ liệu** | **CÓ** (môi trường giả lập — D-02) |
| **Có dữ liệu thật của người dùng** | **KHÔNG** (giả lập — D-02) |

> Path `/sgddtlangson` gợi ý tenant Sở GD&ĐT Lạng Sơn trên host dùng chung. Trước khi tin số liệu,
> đối chiếu dấu vân tay môi trường ở đầu báo cáo (`E-02`). Danh sách hệ/tenant khác → Q-SA-03.

---

## 7. Fixture giữ lâu (`D-01`)

### Fixture thiết bị điểm danh lab (D-03)

| | |
|---|---|
| Prefix bản ghi trên server | `QA-AUTOTEST-TB-*` · HS `QA-AUTOTEST-HS-*` |
| Modalities | **Khuôn mặt** · **Vân tay** (chốt D-03) |
| Không có trong lab | Thẻ / RFID → case thẻ = Not test |
| Mục đích | Enroll + điểm danh thật + (nếu đủ 2 máy) đồng bộ nhận dạng |
| Ai chịu trách nhiệm | QA (Trang) |
| Nơi ghi chú model/IP | `projects/SmartAttend/.local/devices/` (**gitignore**) |
| Cờ dọn | Không xóa máy vật lý; sau batch gỡ bản ghi `QA-AUTOTEST*` trên server + verify |

Mọi dữ liệu mềm khác tạo lúc test vẫn dọn ngay sau case (`QA-AUTOTEST` + verify đã mất).

---

## 8. Bộ tài liệu

| File | Nội dung |
|---|---|
| **`testcases/testcase_SmartAttend.xlsx`** | **Nguồn TC duy nhất** — sheet `Tat-ca` = **617** case (SAT 86 + SATUI 263 + SATD Deep 268); sheet `SATD-Deep` = 11 màn P0; sheet theo màn để lọc |
| `decisions.md` | nghiệp vụ đã chốt — **đọc cùng README** (`K-04`) |
| `not-a-bug.md` | FAIL đã kết luận không phải lỗi sản phẩm, kèm lý do |
| `pending/` | câu hỏi chưa ai chốt — đang treo |
| `defects/BUG-LIST.md` | **sổ lỗi gốc** (`H-04`) — chỉ chứa lỗi hiện còn |
| `docs/` | tài liệu nguồn khách / team gửi |
| `docs/Danh_sach_chuc_nang_QC_eAuth_QC_SmartAttend.xlsx` | danh sách chức năng eAuth + SmartAttend |

> File `testcase_SAT_*.xlsx` / `testcase_SATUI_*.xlsx` trong `testcases/smartattend/` nếu còn = bản theo ngày; **không** dùng làm nguồn chạy đợt mới.

---

## 9. Defect — nguồn sự thật (`H-04`)

**`defects/BUG-LIST.md` là sổ gốc.** ADO: ⚠ CHƯA CÓ — Q-SA-05 (`FILL_ME` trong `bug-routing.yml`).  
Ghi file trước, log tracker sau. Lệch nhau thì file đúng. Lỗi đã vá → **xoá khỏi file**.

---

## 10. Chạy

```bash
node shared/measurement-integrity/selftest.js              # E-01a — bắt buộc trước mỗi batch
node projects/SmartAttend/automation/run-smoke-asa.mjs     # smoke A_SA_01..10
node projects/SmartAttend/automation/run-satui-waves.mjs   # SATUI 263 case · --wave=W1..W7|all
node projects/SmartAttend/automation/consolidate-satui-waves.mjs
# --gate-only | --tc=A_SA_01,A_SA_04 | --wave=W2 --limit=20
```

Manifest: `testproject.yml` · smoke: `features/smartattend/auto-testcase.json` · SATUI: `data/satui-all-cases.json` · `env: stag`.  
Index waves: `results/SATUI-WAVES-INDEX.md`.

---

## 11. Ràng buộc riêng

- **Môi trường giả lập:** được mutate; **không** coi dữ liệu trên site là dữ liệu thật sản xuất.
  Vẫn che PII nếu UI hiện họ tên / mã định danh học sinh trong báo cáo (`D-04`).
- **Hai sản phẩm trong một file Excel:** không tự mở rộng đợt test sang eAuth trước khi chốt Q-SA-01.
- **Không bịa luồng trạng thái:** Excel không có workflow — expected chuyển trạng thái phải chờ
  Q-SA-06 hoặc quan sát hệ + ghi `pending/` / `decisions.md`.
- Prefix dữ liệu test: `QA-AUTOTEST` + cleanup verify (`D-01` · `D-02`).
- ⚠ CHƯA CÓ — Q-SA-13 · lượt sáng 21/12 tạo NV bị 403 `PersonnelNotEnabled`; lượt chiều cùng ngày tạo được hồ sơ và đo S05. Chờ QA chốt có đóng câu hỏi.
- Chưa duyệt blueprint → **không** gen TC hàng loạt (`K-05` · cổng Testcase).
