# ELearning — Trung tâm học tập số

> **Đọc trước khi làm bất cứ việc gì trong dự án này** (`K-04`).
> Nghiệp vụ dưới đây rút từ **tài liệu**, chưa đối chiếu hệ thống thật — hai thứ này **đã từng lệch
> nhau**. Thấy hệ thống chạy khác mô tả thì **hệ thống là căn cứ để viết test**, còn chênh lệch đó
> phải thành câu hỏi gửi khách, đừng tự sửa README theo hệ thống.
>
<!-- MERGE 22/12 · xung đột: bản REMOTE (lyhuyentrang1202-QC) ở trên, bản LOCAL ở dưới — cần đối chiếu và gộp tay -->
> **Giai đoạn hiện tại (2026-12-21):** Đã có bảng URL UAT Lạng Sơn (D-07) **và** host DDNS user cấp
> hôm nay (`https://elearning-so-gddt.ddns.net/` — xem §6.2, Q-EL-16). Đã có **1 tài khoản** alias
> `so_admin_A` (`account.md`, gitignore): login được, nhưng UI báo **chưa phân công** nên chưa vào
> được chức năng Sở / cổng quản trị (Q-EL-01 còn các vai trò khác · Q-EL-15). **Không** gen TC hàng
> loạt / chạy batch cho đến khi TK làm việc được + QA duyệt phạm vi.
<!-- MERGE 22/12 · ----- bản LOCAL (máy QA) ----- -->
> **Giai đoạn hiện tại (2026-12-21):** đã có môi trường thử (2 tenant) + 2 TK admin cổng nghiệp vụ.
> QA đã nhận 10 điểm confirm từ nhóm phát triển — tổng hợp tại `docs/NGHIEP-VU-CONFIRM-20261221.md`.
> **Chưa gen test case** cho đến khi BA/Dev điền `pending/Cau-hoi-BA-Dev-confirm.xlsx`.
> Việc QA: đối chiếu hệ thật với tài liệu, gom lệch thành `pending/`. Chưa chạy batch ghi dữ liệu
> cho đến khi chốt mutate (Q-EL-07), dữ liệu thật (Q-EL-08) và phạm vi.
<!-- MERGE 22/12 · hết xung đột -->
>
> **Phạm vi MVP (khi chạy test):** dữ liệu mẫu; luồng mở lớp → điểm danh → khóa → chỉ số tăng lượt.
> GĐ2+ trong danh mục **chưa** mặc định trong đợt test đầu trừ khi QA mở rộng.

---

## 1. Hệ thống này làm gì

Trung tâm học tập số hỗ trợ **trung tâm học tập cộng đồng** quản lý hoạt động, tổ chức lớp và cung
cấp cơ hội học trực tiếp / trực tuyến / kết hợp cho người dân. Cán bộ ghi nhận người tham gia theo
từng buổi; UBND xã và Sở GD&ĐT theo dõi kết quả, đối chiếu số liệu và chuẩn bị **hồ sơ minh chứng**
theo sáu chỉ số (Thông tư 42/2026/TT-BGDĐT) — kỳ đánh giá năm 2027, xã cần đạt ít nhất 4/6 chỉ số
trong đó **chỉ số tăng lượt người học (chỉ số 3) bắt buộc đạt**.

**Nguồn:** `docs/Tong-quan-ve-he-thong.docx` §1–2 · `docs/legal_refs/TT-42-2026-TT-BGDDT.pdf`

---

## 2. Vai trò

| Vai trò | Là ai ngoài đời | Làm được gì (theo tài liệu) | Có tài khoản test chưa |
|---|---|---|---|
| Đội vận hành nền tảng | Vận hành SaaS | AdminCenter: tạo tỉnh, gói, theo dõi triển khai | ⚠ CHƯA CÓ — Q-EL-01 |
<!-- MERGE 22/12 · xung đột: bản REMOTE (lyhuyentrang1202-QC) ở trên, bản LOCAL ở dưới — cần đối chiếu và gộp tay -->
| Quản trị viên tỉnh | Quản trị đơn vị tỉnh | Đơn vị, tài khoản/quyền, nhóm xã, ngưỡng/kỳ chỉ số, danh mục | ⚠ CHƯA CÓ TK riêng — Q-EL-01. Alias `so_admin_A` có role `admin` nhưng `/organization` bị đẩy về `/admin` (Q-EL-15) |
| Cán bộ Sở GD&ĐT | Sở Giáo dục và Đào tạo | Theo dõi toàn tỉnh, nhắc xã, hậu kiểm (chủ yếu sau MVP) | Có alias `so_admin_A` (2026-12-21): login được. ⚠ CHƯA CÓ phân công để làm việc Sở — Q-EL-15 |
| Cán bộ / lãnh đạo UBND xã | UBND xã | Theo dõi xã, nhập/đối soát số liệu gốc, duyệt kế hoạch, xác nhận hồ sơ | ⚠ CHƯA CÓ — Q-EL-01 |
| Ban giám đốc / cán bộ / GV / CTV Trung tâm | Trung tâm học tập cộng đồng | Tổ chức lớp, học viên, điểm danh; Giám đốc khóa số liệu | ⚠ CHƯA CÓ — Q-EL-01 |
| Cán bộ thôn/bản/tổ dân phố | Cán bộ địa bàn | Điểm học, đăng ký hộ, điểm danh (MVP hẹp / GĐ1A+) | ⚠ CHƯA CÓ — Q-EL-01 |
| Người dân | Công dân | MVP: xem trang công khai (giới thiệu, tin, lớp công bố) không cần TK | ⚠ CHƯA CÓ — Q-EL-01 |
<!-- MERGE 22/12 · ----- bản LOCAL (máy QA) ----- -->
| Quản trị viên tỉnh | Quản trị đơn vị tỉnh | Đơn vị, tài khoản/quyền, nhóm xã, ngưỡng/kỳ chỉ số, danh mục | ⚠ CHƯA CÓ — Q-EL-01 · 2 TK admin hiện tại không vào `/organization` |
| Cán bộ Sở GD&ĐT | Sở Giáo dục và Đào tạo | Theo dõi toàn tỉnh, nhắc xã, hậu kiểm (chủ yếu sau MVP) | ✓ `admin_so_gddt` vào cổng nghiệp vụ · Sở |
| Cán bộ / lãnh đạo UBND xã | UBND xã | Theo dõi xã, nhập/đối soát số liệu gốc, duyệt kế hoạch, xác nhận hồ sơ | ⚠ CHƯA CÓ — Q-EL-01 · vị trí trên cây ⚠ Q-EL-36 · cán bộ xác nhận thay lãnh đạo — ⚠ Q-EL-54 |
| Ban giám đốc / cán bộ / GV / CTV Trung tâm | Trung tâm học tập cộng đồng | Tổ chức lớp, học viên, điểm danh; Giám đốc khóa số liệu | ✓ `admin_dongkinh` vào cổng nghiệp vụ · Trung tâm (một TK, chưa tách vai trò) · màn chương trình/lớp/lịch không tải hoặc không quyền — ⚠ Q-EL-37 · chỉ số / chỉ tiêu thôn — ⚠ Q-EL-23 · ma trận thao tác / Phó GĐ khóa — ⚠ Q-EL-45 · hồ sơ HV chỉ BGĐ hay cả cán bộ — ⚠ Q-EL-57 |
| Phân công giáo viên / dạy chéo | Cán bộ Trung tâm | Gán GV theo lớp; hết phân công thì hết quyền lớp | ⚠ CHƯA CÓ — Q-EL-12 ai cấp–thu hồi–thời hạn |
| Cán bộ thôn/bản/tổ dân phố | Cán bộ địa bàn | Điểm học, đăng ký hộ, điểm danh (MVP hẹp / GĐ1A+) | ⚠ CHƯA CÓ — Q-EL-01 · tạo lớp / sửa lịch / điểm danh lớp TT — ⚠ Q-EL-46 |
| Tài khoản cấp xã vs quản trị tỉnh | UBND xã / quản trị hệ thống | STT 60 vs STT 103 | ⚠ Q-EL-55 |
| Người dân | Công dân | MVP: xem trang công khai (giới thiệu, tin, lớp công bố) không cần TK | Portal công khai xem được không cần TK |
<!-- MERGE 22/12 · hết xung đột -->
| Đoàn thẩm định | Thẩm định NTM | Tài khoản chỉ xem có thời hạn — từ GĐ4 | ⚠ CHƯA CÓ — Q-EL-01 |

**Nguồn:** `Tong-quan` §2 · `Danh-muc-chuc-nang.xlsx` (cột Đối tượng sử dụng)

---

## 3. Module trong phạm vi

**Bản danh sách chức năng chuẩn hiện có:** `docs/Danh-muc-chuc-nang.xlsx` (một sheet, STT 1…).
Phạm vi **MVP** chi tiết hơn ở `docs/MVP-Phan-tich-nghiep-vu.xlsx` (Phần 11 — 17 chức năng P1–P3).

| Module / nhóm | Chức năng chính (MVP) | Trong phạm vi MVP | Ưu tiên |
|---|---|---|---|
| Quản trị tỉnh / xã | Tạo xã–Trung tâm–TK; phân quyền; nhóm xã & ngưỡng; danh mục thôn | ✓ | cao |
| Chương trình / điểm học / lớp | Chương trình–chủ đề; điểm học; lớp; lịch/buổi; hồ sơ học viên | ✓ | cao |
| Điểm danh & khóa số liệu | Điểm danh web theo danh sách; rà soát–khóa lớp; dấu «Cần kiểm tra» | ✓ | cao |
| Chỉ số 03 | Nhập lượt lịch sử + dân số 15–60; theo dõi chỉ số tăng lượt (đạt/chưa đạt) | ✓ | cao |
| Trang công khai + CMS tin | Giới thiệu TT, lớp công bố, tin bài; nháp → duyệt → công bố | ✓ | cao |
| Tổng quan / nhật ký | Tổng quan TT (Should); nhật ký thao tác trọng yếu (Could) | ⚠ tùy tiến độ | vừa |
| Mobile điểm danh offline, QR dân, học online… | GĐ2+ theo tổng quan; nhóm 21/12 đã confirm LiveKit + liên xã | ⚠ Q-EL-28 · đợt test hiện tại có gồm không · app dân ⚠ Q-EL-15 | vừa / cao nếu PO mở |
| Nguồn chuẩn phạm vi | Danh mục đầy đủ vs file MVP đợt đầu | ⚠ Q-EL-14 chưa chốt bản nào là chuẩn duy nhất | cao nếu gen TC ngoài MVP |

**Nguồn:** `Tong-quan` §3 Giai đoạn 1 · `MVP-Phan-tich-nghiep-vu.xlsx` sheet «Phân tích chức năng»

---

## 4. Luồng nghiệp vụ chính

### 4.1 Luồng MVP — từ mở lớp đến chỉ số tăng lượt học

```
[Thiết lập tỉnh/xã/TT/quyền]
        │ vận hành + quản trị tỉnh/xã
        ▼
[Chương trình · điểm học · lớp · buổi · học viên]
        │ cán bộ TT
        ▼
[Điểm danh từng buổi] ──buổi không tổ chức──► [Không tổ chức]
        │
        ▼
[Rà soát + lượt dự kiến] ──khóa(Giám đốc)──► [Lớp đã khóa / chỉ đọc]
        │                                      │
        │                                      ├─ dấu «Cần kiểm tra»? ⚠ Q-EL-05
        │                                      ▼
        │                              [1 lượt / HV có mặt ≥1 buổi]
        ▼
[Nhập lượt lịch sử (TT) + dân số 15–60 (UBND xã) → lãnh đạo xã xác nhận]
        │
        ▼
[Chỉ số 03: Δ lượt / dân số × 100 · so ngưỡng nhóm xã · đạt/chưa đạt]
```

| Trạng thái / mốc | Ai đưa vào được | Ai thấy | Sửa được không |
|---|---|---|---|
| Lớp (vòng đời) | Cán bộ có quyền tạo lớp | Theo phân công | ⚠ CHƯA CÓ đủ bảng — Q-EL-04 · prototype «Chờ khóa số liệu» ⚠ Q-EL-18 (đề xuất: nháp / công bố / đang học / kết thúc / đã khóa + dấu cần kiểm tra tách riêng) |
| Buổi đã điểm danh | Cán bộ điểm danh | Giám đốc / cán bộ lớp | ⚠ Q-EL-05 khi đã khóa |
| Số liệu gốc đã xác nhận | Lãnh đạo UBND xã xác nhận | Phạm vi được giao | Sửa → về «Tạm tính» đến khi xác nhận lại — ⚠ Q-EL-58 (ai duyệt đính chính) |
| Tin công khai | Người có quyền xuất bản | Người dân (sau công bố) | Luồng: nháp → gửi duyệt → công bố / từ chối — ⚠ Q-EL-06 (ai duyệt, kiêm quyền?) |
| Sinh lượt khi khóa | Giám đốc khóa số liệu | Chỉ số 03 | ⚠ Q-EL-10 · Q-EL-33 · Q-EL-56 thời điểm ghi lượt chính thức · hệ 21/12: chỉ chương trình «Tính vào chỉ số»; BA 07/12: cứ có lớp là tính 1 lượt |

**Nhánh rẽ:** buổi hủy/không tổ chức phải có trạng thái rõ trước khi khóa (BA Q2).  
⚠ Còn buổi chưa điểm danh có được khóa không — Q-EL-40. Trạng thái điểm danh / «có mặt» — Q-EL-39.  
**Điểm không quay lui:** lớp đã khóa → chỉ đọc (MVP); danh mục STT 23 lại cho sửa có lý do — ⚠ Q-EL-42.  
⚠ Kết thúc lớp vs khóa số liệu — Q-EL-52. Ai nhập dân số / lượt lịch sử — Q-EL-41. Sĩ số / hết chỗ — Q-EL-48. Trùng lịch — Q-EL-49. Hồ sơ trùng — Q-EL-51.
⚠ Confirm nhóm 21/12 đề xuất thêm tầng Khóa học chứa lớp — chưa chốt, giữ luồng Chương trình → Lớp hiện tại — Q-EL-26.

**Nguồn:** `Tong-quan` «Luồng nghiệp vụ của bản đầu tiên» · MVP sheet «Câu hỏi về nghiệp vụ» Q2–Q4, Q14

### 4.2 Công thức chỉ số 3 (mức tăng lượt người học)

```
(lượt năm học đang xét − lượt năm học trước) / dân số 15–60 tuổi của xã × 100
```

Ngưỡng tối thiểu theo nhóm xã 1 / 2 / 3: **5% / 3% / 2%** (tỉnh có thể cao hơn).  
⚠ Ngưỡng cứng trong code hay danh mục cấu hình — Q-EL-13. KPI «LỚP ĐANG MỞ … Kết hợp/trực tuyến 25%» trên list lớp — ⚠ Q-EL-20.  
⚠ Đơn vị «một lượt» khi HV học nhiều lớp / ngoài 15–60 / HV xã khác — Q-EL-43. Thiếu dân số, dân số 0, năm trước trống, % âm — Q-EL-50. Năm học của lớp vắt kỳ — Q-EL-44. Đính chính số đã xác nhận — Q-EL-58. Minh chứng / granularity nhập lượt lịch sử — Q-EL-59.  
Xã đạt tiêu chí TT học tập số khi đạt **≥4/6 chỉ số** và **bắt buộc đạt chỉ số 3**.  
MVP chỉ **hiển thị đầy đủ chỉ số 3**; các chỉ số 1–2, 4–6 theo lộ trình GĐ sau.

**Nguồn:** `Tong-quan` §1 · MVP dòng chức năng STT 39 / phản hồi BA chỉ số · TT 42

### 4.3 Luồng tin / trang công khai (MVP)

```
[Nháp] ──gửi duyệt──► [Chờ duyệt] ──công bố──► [Đã công bố] ──gỡ──► ?
                         │
                         └──từ chối──► sửa / gửi lại
```

⚠ CHƯA CÓ — Q-EL-06 · ai duyệt; một người có vừa soạn vừa duyệt không; gỡ về đâu.  
⚠ Công bố lớp / lớp đã khóa còn hiện portal — Q-EL-47.

**Nguồn:** MVP Q14 + dòng web công khai STT 90–91

### 4.4 Cây tổ chức (D-09 — ảnh trên đĩa chưa gửi bản sửa)

Nguồn: D-09 · confirm nhóm điểm 6 và 8 · `docs/NGHIEP-VU-CONFIRM-20261221.md` §1.  
Ảnh `docs/Mô hình cây tổ chức.jpg` **sai** (còn Điểm học tập A1/A2 dưới thôn). Đúng: **1 thôn = 1 điểm học**. Chờ team gửi ảnh đã sửa; không tự sửa file gốc.

```
Tỉnh
├── Sở GD&ĐT
│   └── Trung tâm          ← TT là con Sở; 1 xã = 1 TT (còn Q-EL-38)
│       └── Thôn/bản/TDP   ← D-09: 1 thôn = 1 điểm học
└── UBND xã  —— liên kết Trung tâm cùng xã     (ảnh gốc; nhóm chưa nói lại)
```

⚠ Danh mục STT 5 vẫn quản lý «Trung tâm chính và các điểm học». Portal còn lọc «Điểm học tập trung tâm». → Q-EL-32.  
⚠ Vị trí UBND xã trên cây — Q-EL-36. Cây tenant Sở 21/12 chỉ thấy Phường Đông Kinh · Trung tâm — Q-EL-34.  
⚠ «1 xã = 1 Trung tâm» vs MVP Q10 «không để 1 Trung tâm chỉ thuộc 1 tỉnh» — Q-EL-38.

### 4.5 Học trực tuyến LiveKit (confirm nhóm 21/12 — STT 96/26)

Nguồn: confirm nhóm điểm 1 · danh mục STT 26/96 · tổng quan xếp GĐ3. Chưa smoke được trên hệ (TK TT không xem được lịch).

```
[TT tạo lịch học trực tuyến + phòng LiveKit]
        ▼
[HV bấm «Vào lớp trực tuyến» trên lịch  hoặc  mở đường dẫn được gửi]
        ▼
[ABP kiểm quyền HV + đã ghi danh + đúng giờ buổi] ──fail──► ⚠ thông báo / chặn thế nào? Q-EL-27
        ▼ pass
[Cấp token LiveKit]
        ▼
[Trong phòng: xem video · nghe GV · hỏi bằng văn bản]
        ▼
[Điểm danh / lượt?]  ⚠ STT 26 nói tự ghi thời gian tham dự — confirm nhóm chưa nói
```

⚠ Đợt test có gồm LiveKit không — Q-EL-28. Share màn hình / bảng trắng / chế độ yếu có còn không — Q-EL-27. Nguồn «có mặt» online/kết hợp/liên xã — Q-EL-53.

### 4.6 Lớp trực tuyến liên xã — ba UC (confirm nhóm 21/12)

Lượt ghi về **đúng xã, thôn của học viên**. Chi tiết + lệch STT: `docs/NGHIEP-VU-CONFIRM-20261221.md` §4.

| UC | Ai | STT danh mục | Việc chính | ⚠ |
|---|---|---|---|---|
| Sở | Cán bộ Sở / GV cấp tỉnh | 73 (web) · 136 (mobile) | GV tỉnh giảng nhiều xã; điểm thôn nhiều xã; phát một chiều khi nhiều điểm | Ngưỡng «số điểm lớn» chưa có — Q-EL-35 |
| Trung tâm | BGĐ / cán bộ TT được phân công giảng | 29 · 125 | TT và điểm học của xã tham gia; giảng nhiều xã một buổi | Hệ 21/12: menu TT báo dành cho cán bộ Sở — Q-EL-31 |
| Thôn | Cán bộ thôn | 83 web · 148 mobile | Kết nối điểm thôn vào lớp liên xã; điểm danh tại chỗ | D-10: bỏ số 146 (nhầm) |

### 4.7 Tài khoản người dân (confirm nhóm 21/12)

```
[Dân đăng ký TK tại Trung tâm hoặc tại thôn]
        ▼
[OTP SĐT] ──môi trường test: chưa có OTP thì bypass (D-11)──► bản giao: OTP bật thì expected mã sai/hết hạn ⚠ Q-EL-30
        ▼
[Chờ cán bộ xác nhận] ──xác nhận──► [Được dùng / ghi danh lớp]
        └── từ chối ──► ⚠ Q-EL-29
```

Hệ 21/12 khớp phần «xác nhận mới ghi danh»: menu «Hồ sơ tự đăng ký». Catalog STT 87 = GĐ2. MVP dân xem công khai không cần TK.  
⚠ Dân tự đăng ký **lớp** hay chỉ đăng ký **tài khoản** — Q-EL-19. OTP / VNeID — Q-EL-16.

---

## 5. Từ vựng nghiệp vụ

| Thuật ngữ | Nghĩa | Hay bị nhầm với |
|---|---|---|
| Trung tâm học tập số / cộng đồng | Đơn vị tổ chức lớp GDTX cấp xã | Trường phổ thông |
| Lượt người học | 1 HV có mặt ≥1 buổi trong lớp đủ điều kiện (đã chốt BA Q2) | Số buổi tham dự |
| Khóa số liệu lớp | Giám đốc chốt → lớp chỉ đọc; sinh lượt chính thức | Kết thúc lớp / công bố lớp |
| Chỉ số 03 | Mức tăng lượt / 100 dân 15–60 | Tổng 6 chỉ số |
| Nhóm xã 1/2/3 | Phân nhóm áp ngưỡng chỉ số | Đơn vị hành chính |
| Phân công | Phạm vi tỉnh/xã/TT/lớp được truy cập | Vai trò (thao tác) |
| Tenant / vùng (PA3) | Vùng dữ liệu trong tỉnh khi khởi tạo | «Một tỉnh = một DB» |
| Chương trình / chủ đề | Danh mục GDTX (STT 7); hệ 21/12 vẫn menu «Chương trình, chủ đề» | Khóa học trên portal |
| Chương trình học | Confirm nhóm: chương trình diễn ra mỗi năm — ⚠ Q-EL-26 chưa thấy trên UI | Chương trình danh mục |
| Khóa học | Portal = từng lớp mở đăng ký; nhóm: khóa trong một khoảng thời gian, chứa lớp — ⚠ Q-EL-26 | Lớp học / chương trình |
| Lớp học | Đơn vị tổ chức + điểm danh + khóa số liệu (tài liệu + hệ) | Khóa học |
| Thôn / điểm học | D-09: 1 thôn = 1 điểm học; ảnh trên đĩa còn tách cấp (ảnh sai) | Điểm học tập trung tâm trên portal — ⚠ Q-EL-32 |
| LiveKit | Phòng học trực tuyến team đang dùng | Zoom / tự xây |

---

## 6. Môi trường

| | |
|---|---|
<!-- MERGE 22/12 · xung đột: bản REMOTE (lyhuyentrang1202-QC) ở trên, bản LOCAL ở dưới — cần đối chiếu và gộp tay -->
| **Trạng thái** | Có bảng URL D-07 (2026-12-18) **và** đã vào host DDNS Sở (2026-12-21 · D-08). ⚠ CHƯA CÓ host chuẩn — Q-EL-16 |
| **BASE_URL (đã vào)** | `https://elearning-so-gddt.ddns.net/` · tenant `langson_so_gddt` · xem §6.2 |
| **BASE_URL (bảng UAT 18/12)** | Pattern `{đơn-vị}.langson.edu.vn` — bảng §6.1 · nguồn `docs/uat-langson-urls-2026-12-18.jpg` |
| **Hệ / cổng cùng tồn tại** | Trên host DDNS Sở: `/gioi-thieu` (người dân) · `/admin` (nghiệp vụ) · `/organization` (quản trị đơn vị). Auth `authserver-qctech.ddns.net` · API `elearning-server.ddns.net`. Bảng D-07 vẫn ghi `/can-bo` · `/nguoi-dan`. ⚠ AdminCenter còn treo — Q-EL-03 |
| Tài khoản | `account.md` đã tạo (gitignore) · alias `so_admin_A`. Các vai trò khác — ⚠ Q-EL-01 |
| **Được mutate dữ liệu** | ⚠ CHƯA CÓ — Q-EL-07 |
| **Có dữ liệu thật của người dùng** | ⚠ CHƯA CÓ — Q-EL-08 |

### 6.1 URL UAT thí điểm Lạng Sơn (minh họa đơn vị)

> Subdomain `xa-a` / `thon-b` / `tt-x` trên ảnh là **tên minh họa**; pattern thật = `{mã-đơn-vị}.langson.edu.vn`.
> Khi có tên tenant thật, cập nhật bảng này và `decisions.md` D-07.

| Đơn vị | Địa chỉ truy cập | Phạm vi nghiệp vụ |
|---|---|---|
| Sở GD&ĐT | `sogddt.langson.edu.vn/can-bo` | Tổng hợp, giám sát toàn tỉnh |
| UBND xã A | `xa-a.langson.edu.vn/can-bo` | Quản lý và đối soát số liệu xã |
| Thôn B | `thon-b.langson.edu.vn/can-bo` | Theo dõi học viên, lớp và minh chứng được giao |
| Trung tâm X | `tt-x.langson.edu.vn/can-bo` | Quản lý lớp, giáo viên, học viên, điểm danh |
| Người dân | `tt-x.langson.edu.vn` | Xem thông tin công khai |
| Học viên | `tt-x.langson.edu.vn/nguoi-dan` | Đăng ký và tham gia học tập |

**Nguồn:** ảnh bảng UAT · lưu `docs/uat-langson-urls-2026-12-18.jpg` · D-07

### 6.2 Host đã vào ngày 2026-12-21 (user cấp)

| Mục | Giá trị quan sát |
|---|---|
| Web Sở | `https://elearning-so-gddt.ddns.net/` |
| Cổng người dân | `/gioi-thieu` |
| Cổng nghiệp vụ | `/admin` |
| Cổng quản trị đơn vị | `/organization` |
| Auth | `https://authserver-qctech.ddns.net` · tenant `elearningcenter_langson` |
| API | `https://elearning-server.ddns.net` · tenant `langson_so_gddt` |

Nguồn: probe login alias `so_admin_A` · `results/probe-so-20261221/PROBE-SO-20261221.md` · D-08.  
Khác D-07 (`*.langson.edu.vn` + `/can-bo`) — **chưa** thay D-07; hỏi Q-EL-16.

> Stack trên hệ thật (2026-12-21): SPA React (Vite) · API ABP · Auth Server OpenIddict/OIDC.
> Tài liệu init còn ghi Orchard Core — lệch thì hỏi, chưa sửa README nghiệp vụ theo hệ.
> PostgreSQL / Flutter / PA3: chưa xác minh trên hệ.
<!-- MERGE 22/12 · ----- bản LOCAL (máy QA) ----- -->
| **Trạng thái** | Có hệ thử — smoke chỉ đọc 2026-12-21. Cấp môi trường (dev/stag/uat) ⚠ Q-EL-02 |
| **BASE_URL Sở** | Nghiệp vụ `https://elearning-so-gddt.ddns.net/` · portal `https://elearning-portal-so-gddt.ddns.net/` |
| **BASE_URL Đông Kinh** | Nghiệp vụ `https://elearning-dongkinh.ddns.net/` · portal `https://elearning-portal-dongkinh.ddns.net/` |
| **SSO** | `https://authserver-qctech.ddns.net/` · tenant SSO quan sát `elearningcenter_langson` |
| **Hệ khác cùng tồn tại** | 2 tenant × (host nghiệp vụ + host portal). Cùng host nghiệp vụ có 3 cổng: `/gioi-thieu` · `/admin` · `/organization`. ⚠ Q-EL-03 · Q-EL-17 |
| Tài khoản | `account.md` (gitignore) — 2 alias `admin_so_gddt` / `admin_dongkinh`. Thiếu vai trò khác — Q-EL-01 · `admin_dongkinh` không tải nhiều list MVP — ⚠ Q-EL-37 |
| **Được mutate dữ liệu** | ⚠ CHƯA CÓ — Q-EL-07 · hỏi khi có hệ (doc: MVP dùng dữ liệu mẫu) |
| **Có dữ liệu thật của người dùng** | ⚠ CHƯA CÓ — Q-EL-08 · hỏi khi có hệ |
| **Tên đơn vị / số liệu portal** | Portal Đông Kinh title vs header ⚠ Q-EL-21 · portal Sở 128 TT / 42 xã đạt vs dashboard 0/0 ⚠ Q-EL-22 |
| **App mobile dân** | ⚠ Q-EL-15 — thuộc đợt đầu hay không |
| **Cây tenant trên hệ** | ⚠ Q-EL-34 — UBND xã / thôn trên tenant Sở |

> ⚠ Có nhiều host cùng chạy. Chạy nhầm tenant/cổng **không** làm script chết — báo cáo hợp lý và sai (`E-02`).
> Smoke 2026-12-21: `results/env-probe-20261221/ENV-SMOKE.md`.
>
> Stack theo tài liệu (SSO cán bộ đã thấy trên hệ; phần còn lại chưa xác minh hết): AdminCenter React ·
> web Orchard Core · API ABP · PostgreSQL · SSO cán bộ · app Flutter (sau). PA3: nhiều tenant/vùng trong mỗi tỉnh.
<!-- MERGE 22/12 · hết xung đột -->

---

## 7. Fixture giữ lâu (`D-01`)

Hiện **không có**. Mọi dữ liệu tạo trong lúc test phải dọn ngay sau case (khi đã được phép mutate).

---

## 8. Bộ tài liệu

| File | Nội dung |
|---|---|
| `decisions.md` | nghiệp vụ đã chốt — **đọc cùng README** (`K-04`) |
| `not-a-bug.md` | FAIL đã kết luận không phải lỗi sản phẩm |
| `pending/` | câu hỏi chưa ai chốt |
| `defects/BUG-LIST.md` | **sổ lỗi gốc** (`H-04`) |
| `docs/` | tài liệu nguồn |
| `docs/Mô hình cây tổ chức.jpg` | ảnh cây tổ chức trên đĩa **sai** so với D-09 (còn cấp Điểm học tập dưới thôn) — chờ team gửi bản sửa |
| `docs/NGHIEP-VU-CONFIRM-20261221.md` | tổng hợp 10 điểm confirm nhóm 21/12 + đối chiếu tài liệu/hệ |
| `docs/PHAN-TICH-SPEC-THIEU-RULE-LUONG-20261221.md` | spec còn thiếu rule, luồng, vai trò — nếu A / nếu B chưa viết |
| `docs/legal_refs/TT-42-2026-TT-BGDDT.pdf` | Thông tư 42/2026/TT-BGDĐT (assert pháp lý phải trích từ đây, không từ trí nhớ) |
| `docs/_extract/` | bản text rút từ docx/xlsx — chỉ hỗ trợ đọc nhanh, **không** thay file gốc |
| `pending/Cau-hoi-BA-Dev-confirm.xlsx` | **file duy nhất** hỏi BA/Dev — mỗi câu có cột đề xuất / hỏi ngược; điền xong mới gen TC |

---

## 9. Defect — nguồn sự thật (`H-04`)

**`defects/BUG-LIST.md` là sổ gốc.** ADO: project **E-Learning** · team **E-Learning Team**  
(board: [Sprint 1](https://dev.azure.com/bpn25106/E-Learning/_sprints/taskboard/E-Learning%20Team/E-Learning/Sprint%201) · chốt Q-EL-09 · 2026-12-15).  
Ghi file trước, log tracker sau. Lệch nhau thì file đúng. Lỗi đã vá → **xoá khỏi file**.

---

## 10. Chạy

<!-- MERGE 22/12 · xung đột: bản REMOTE (lyhuyentrang1202-QC) ở trên, bản LOCAL ở dưới — cần đối chiếu và gộp tay -->
Hiện **chưa chạy batch test**. Đã login alias `so_admin_A` trên host §6.2 (fingerprint trong
`results/probe-so-20261221/PROBE-SO-20261221.md`) nhưng TK chưa có phân công nên chưa vào chức năng
Sở (Q-EL-15). Các vai trò khác còn Q-EL-01.

Khi có TK + được phép chạy:
<!-- MERGE 22/12 · ----- bản LOCAL (máy QA) ----- -->
Đã có URL. Smoke chỉ đọc 2026-12-21. Chưa có automation / chưa chạy batch ghi.
<!-- MERGE 22/12 · hết xung đột -->

```bash
node shared/measurement-integrity/selftest.js    # E-01a — bắt buộc trước mỗi batch
# rồi mới testproject.yml / automation — chờ Q-EL-07/08 + QA duyệt phạm vi
```

---

## 11. Ràng buộc riêng

<!-- MERGE 22/12 · xung đột: bản REMOTE (lyhuyentrang1202-QC) ở trên, bản LOCAL ở dưới — cần đối chiếu và gộp tay -->
- **Giai đoạn hiện tại:** ưu tiên đọc `docs/` + `decisions.md` + `pending/`. Đã có host §6.2 và alias
  `so_admin_A`, nhưng **không** gen TC hàng loạt / mở run-tc cho đến khi TK vào được chức năng
  (Q-EL-15) + đủ vai trò cần test (Q-EL-01) + QA duyệt phạm vi.
  Báo cáo phải ghi đúng host + path đã vào (`E-02`) — hiện DDNS và bảng D-07 đang lệch (Q-EL-16).
<!-- MERGE 22/12 · ----- bản LOCAL (máy QA) ----- -->
- **Giai đoạn hiện tại:** đã có môi trường; **không gen test case** cho đến khi BA/Dev điền
  `pending/Cau-hoi-BA-Dev-confirm.xlsx` và chốt Q-EL-07/08 + phạm vi. Ưu tiên đối chiếu
  hệ thật với `docs/` + `pending/`. Đã chốt D-09 · D-10 · D-11; các lệch còn lại nằm trong file Excel duy nhất.
<!-- MERGE 22/12 · hết xung đột -->
- **Assert pháp lý / chỉ số / ngưỡng:** chỉ trích `docs/legal_refs/TT-42-2026-TT-BGDDT.pdf` hoặc câu
  đã chốt trong `decisions.md` — không lấy từ trí nhớ (`K-01`).
- **Hai nguồn danh mục:** `Danh-muc-chuc-nang.xlsx` (đầy đủ) vs `MVP-Phan-tich…xlsx` (MVP). Đợt đầu
  bám Phần 11 MVP; không tự coi mọi STT danh mục là trong đợt.
- Nhiều câu BA còn **«Cần BA chốt»** trong file MVP — ghi `pending/`, không biến đề xuất thành expected.
- Prefix dữ liệu test (khi được mutate): `QA-AUTOTEST` + cleanup verify.
