# ELearning — Trung tâm học tập số

> **Đọc trước khi làm bất cứ việc gì trong dự án này** (`K-04`).
> Nghiệp vụ dưới đây rút từ **tài liệu**, chưa đối chiếu hệ thống thật — hai thứ này **đã từng lệch
> nhau**. Thấy hệ thống chạy khác mô tả thì **hệ thống là căn cứ để viết test**, còn chênh lệch đó
> phải thành câu hỏi gửi khách, đừng tự sửa README theo hệ thống.
>
> **Giai đoạn hiện tại (2026-12-21):** đã có môi trường thử (2 tenant) + 2 TK admin cổng nghiệp vụ.
> QA đã nhận 10 điểm confirm từ nhóm phát triển — tổng hợp tại `docs/NGHIEP-VU-CONFIRM-20261221.md`.
> **23/12:** BA/Dev đã trả lời (`decisions.md` D-12…D-28). Được viết testcase (blueprint duyệt trước).
> Việc QA: đối chiếu hệ thật với tài liệu, gom lệch thành `pending/`. Chưa chạy batch ghi dữ liệu
> cho đến khi chốt mutate (✓ D-13), dữ liệu thật (✓ D-13) và phạm vi.
>
> **Phạm vi MVP (khi có bản dựng):** dữ liệu mẫu; luồng mở lớp → điểm danh → khóa → chỉ số tăng lượt.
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
| Quản trị viên tỉnh | Quản trị đơn vị tỉnh | Đơn vị, tài khoản/quyền, nhóm xã, ngưỡng/kỳ chỉ số, danh mục | ⚠ CHƯA CÓ — Q-EL-01 · 2 TK admin hiện tại không vào `/organization` |
| Cán bộ Sở GD&ĐT | Sở Giáo dục và Đào tạo | Theo dõi toàn tỉnh, nhắc xã, hậu kiểm (chủ yếu sau MVP) | ✓ `admin_so_gddt` vào cổng nghiệp vụ · Sở |
| Cán bộ / lãnh đạo UBND xã | UBND xã | Theo dõi xã, nhập/đối soát số liệu gốc, duyệt kế hoạch, xác nhận hồ sơ | ⚠ CHƯA CÓ — Q-EL-01 · vị trí trên cây ✓ D-15 · cán bộ xác nhận thay lãnh đạo — ✓ D-21 |
| Ban giám đốc / cán bộ / GV / CTV Trung tâm | Trung tâm học tập cộng đồng | Tổ chức lớp, học viên, điểm danh; Giám đốc khóa số liệu | ✓ `admin_dongkinh` vào cổng nghiệp vụ · Trung tâm (một TK, chưa tách vai trò) · màn chương trình/lớp/lịch không tải hoặc không quyền — ⚠ Q-EL-37 · chỉ số / chỉ tiêu thôn — ⚠ Q-EL-37 · ma trận thao tác / Phó GĐ khóa — ✓ D-33 (Q-EL-45) · hồ sơ HV chỉ BGĐ hay cả cán bộ — ✓ D-24 |
| Phân công giáo viên / dạy chéo | Cán bộ Trung tâm | Gán GV theo lớp; hết phân công thì hết quyền lớp | ✓ D-33 (Q-EL-12) ai cấp–thu hồi–thời hạn |
| Cán bộ thôn/bản/tổ dân phố | Cán bộ địa bàn | Điểm học, đăng ký hộ, điểm danh (MVP hẹp / GĐ1A+) | ⚠ CHƯA CÓ — Q-EL-01 · tạo lớp / sửa lịch / điểm danh lớp TT — ✓ D-23 |
| Tài khoản cấp xã vs quản trị tỉnh | UBND xã / quản trị hệ thống | STT 60 vs STT 103 | ✓ D-27 |
| Người dân | Công dân | MVP: xem trang công khai (giới thiệu, tin, lớp công bố) không cần TK | Portal công khai xem được không cần TK |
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
| Mobile điểm danh offline, QR dân, học online… | GĐ2+ theo tổng quan; nhóm 21/12 đã confirm LiveKit + liên xã | ✓ D-12 · đợt test hiện tại có gồm không · app dân ✓ D-30 | vừa / cao nếu PO mở |
| Nguồn chuẩn phạm vi | Danh mục đầy đủ vs file MVP đợt đầu | ✓ D-12 chưa chốt bản nào là chuẩn duy nhất | cao nếu gen TC ngoài MVP |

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
[Điểm danh từng buổi: Có mặt / Vắng / Đi muộn / Về sớm]   D-19
        │
        ├──► [Có mặt ≥1 buổi = 1 lượt, tính ngay]           D-17
        ▼
[Giáo viên kết thúc lớp] ──► [Ban giám đốc khóa; sau khóa sửa phải ghi lý do]   D-20
        ▼
[Chỉ số 03: Δ lượt / dân số × 100 · so ngưỡng nhóm xã · đạt/chưa đạt]
```

| Trạng thái / mốc | Ai đưa vào được | Ai thấy | Sửa được không |
|---|---|---|---|
| Lớp (vòng đời) | Cán bộ có quyền tạo lớp | Theo phân công | ✓ D-32 (Q-EL-04) · «Chờ khóa số liệu» = đã kết thúc chưa khóa ( nháp / công bố / đang học / kết thúc / đã khóa + dấu cần kiểm tra tách riêng) |
| Buổi đã điểm danh | Cán bộ điểm danh | Giám đốc / cán bộ lớp | ✓ D-20 khi đã khóa |
| Số liệu gốc đã xác nhận | Lãnh đạo UBND xã xác nhận | Phạm vi được giao | Sửa → về «Tạm tính» đến khi xác nhận lại — ✓ D-21 (ai duyệt đính chính) |
| Tin công khai | Người có quyền xuất bản | Người dân (sau công bố) | Luồng: nháp → gửi duyệt → công bố / từ chối — ✓ D-33 (Q-EL-06) (ai duyệt, kiêm quyền?) |
| Sinh lượt khi khóa | Giám đốc khóa số liệu | Chỉ số 03 | ✓ D-17 · ✓ D-17 · ✓ D-17 thời điểm ghi lượt chính thức · hệ 21/12: chỉ chương trình «Tính vào chỉ số»; BA 07/12: cứ có lớp là tính 1 lượt |

**Nhánh rẽ:** buổi hủy/không tổ chức phải có trạng thái rõ trước khi khóa (BA Q2).  
⚠ Còn buổi chưa điểm danh có được khóa không — ✓ D-20. Trạng thái điểm danh / «có mặt» — ✓ D-19.  
**Điểm không quay lui:** lớp đã khóa → chỉ đọc (MVP); danh mục STT 23 lại cho sửa có lý do — ✓ D-20.  
⚠ Kết thúc lớp vs khóa số liệu — ✓ D-20. Ai nhập dân số / lượt lịch sử — ✓ D-21. Sĩ số / hết chỗ — ✓ D-25. Trùng lịch — ✓ D-26. Hồ sơ trùng — ✓ D-27.
⚠ Confirm nhóm 21/12 đề xuất thêm tầng Khóa học chứa lớp — chưa chốt, giữ luồng Chương trình → Lớp hiện tại — ✓ D-16.

**Nguồn:** `Tong-quan` «Luồng nghiệp vụ của bản đầu tiên» · MVP sheet «Câu hỏi về nghiệp vụ» Q2–Q4, Q14

### 4.2 Công thức chỉ số 3 (mức tăng lượt người học)

```
(lượt năm học đang xét − lượt năm học trước) / dân số 15–60 tuổi của xã × 100
```

Ngưỡng tối thiểu theo nhóm xã 1 / 2 / 3: **5% / 3% / 2%** (tỉnh có thể cao hơn).  
⚠ Ngưỡng cứng trong code hay danh mục cấu hình — ✓ D-21. KPI «LỚP ĐANG MỞ … Kết hợp/trực tuyến 25%» trên list lớp — ✓ D-21.  
⚠ Đơn vị «một lượt» khi HV học nhiều lớp / ngoài 15–60 / HV xã khác — ✓ D-18. Thiếu dân số, dân số 0, năm trước trống, % âm — ✓ D-21. Năm học của lớp vắt kỳ — ✓ D-33 (Q-EL-44). Đính chính số đã xác nhận — ✓ D-21. Minh chứng / granularity nhập lượt lịch sử — ✓ D-21.  
Xã đạt tiêu chí TT học tập số khi đạt **≥4/6 chỉ số** và **bắt buộc đạt chỉ số 3**.  
MVP chỉ **hiển thị đầy đủ chỉ số 3**; các chỉ số 1–2, 4–6 theo lộ trình GĐ sau.

**Nguồn:** `Tong-quan` §1 · MVP dòng chức năng STT 39 / phản hồi BA chỉ số · TT 42

### 4.3 Luồng tin / trang công khai (MVP)

```
[Nháp] ──gửi duyệt──► [Chờ duyệt] ──công bố──► [Đã công bố] ──gỡ──► ?
                         │
                         └──từ chối──► sửa / gửi lại
```

✓ D-33 (Q-EL-06) · Ban giám đốc duyệt; đủ quyền được tự duyệt; gỡ → «Đã gỡ».  
⚠ Công bố lớp / lớp đã khóa còn hiện portal — ✓ D-24.

**Nguồn:** MVP Q14 + dòng web công khai STT 90–91

### 4.4 Cây tổ chức (D-09 — ảnh trên đĩa chưa gửi bản sửa)

Nguồn: D-09 · confirm nhóm điểm 6 và 8 · `docs/NGHIEP-VU-CONFIRM-20261221.md` §1.  
Ảnh `docs/Mô hình cây tổ chức.jpg` **sai** (còn Điểm học tập A1/A2 dưới thôn). Đúng: **1 thôn = 1 điểm học**. Chờ team gửi ảnh đã sửa; không tự sửa file gốc.

```
Tỉnh
├── Sở GD&ĐT
│   └── Trung tâm          ← TT là con Sở; 1 xã = 1 TT công lập (✓ D-32)
│       └── Thôn/bản/TDP   ← D-09: 1 thôn = 1 điểm học
└── UBND xã  —— liên kết Trung tâm cùng xã     (ảnh gốc; nhóm chưa nói lại)
```

⚠ Danh mục STT 5 vẫn quản lý «Trung tâm chính và các điểm học». Portal còn lọc «Điểm học tập trung tâm». → ✓ D-15.  
⚠ Vị trí UBND xã trên cây — ✓ D-15. Cây tenant Sở 21/12 chỉ thấy Phường Đông Kinh · Trung tâm — ✓ D-13.  
⚠ «1 xã = 1 Trung tâm» vs MVP Q10 «không để 1 Trung tâm chỉ thuộc 1 tỉnh» — ✓ D-32 (Q-EL-38): mỗi xã một TT công lập, được dạy cho nhiều xã.

> **TT 105/2026/TT-BGDĐT** (quy chế Trung tâm học tập cộng đồng, hiệu lực 15/01/2027): UBND xã trực tiếp quản lý Trung tâm công lập; Giám đốc là lãnh đạo xã hoặc phòng VH-XH kiêm nhiệm; thêm vị trí Điều phối viên (Q-EL-158).

### 4.5 Học trực tuyến LiveKit (confirm nhóm 21/12 — STT 96/26)

Nguồn: confirm nhóm điểm 1 · danh mục STT 26/96 · tổng quan xếp GĐ3. Chưa smoke được trên hệ (TK TT không xem được lịch).

```
[TT tạo lịch học trực tuyến + phòng LiveKit]
        ▼
[HV bấm «Vào lớp trực tuyến» trên lịch  hoặc  mở đường dẫn được gửi]
        ▼
[ABP kiểm quyền HV + đã ghi danh + đúng giờ buổi] ──fail──► ⚠ thông báo / chặn thế nào? ✓ D-28
        ▼ pass
[Cấp token LiveKit]
        ▼
[Trong phòng: xem video · nghe GV · hỏi bằng văn bản]
        ▼
[Điểm danh / lượt?]  ⚠ STT 26 nói tự ghi thời gian tham dự — confirm nhóm chưa nói
```

⚠ Đợt test có gồm LiveKit không — ✓ D-12. Share màn hình / bảng trắng / chế độ yếu có còn không — ✓ D-28. Nguồn «có mặt» online/kết hợp/liên xã — ✓ D-19.

### 4.6 Lớp trực tuyến liên xã — ba UC (confirm nhóm 21/12)

Lượt ghi về **đúng xã, thôn của học viên**. Chi tiết + lệch STT: `docs/NGHIEP-VU-CONFIRM-20261221.md` §4.

| UC | Ai | STT danh mục | Việc chính | ⚠ |
|---|---|---|---|---|
| Sở | Cán bộ Sở / GV cấp tỉnh | 73 (web) · 136 (mobile) | GV tỉnh giảng nhiều xã; điểm thôn nhiều xã; phát một chiều khi nhiều điểm | Ngưỡng «số điểm lớn» chỉ ghi số đo — ✓ D-31 |
| Trung tâm | BGĐ / cán bộ TT được phân công giảng | 29 · 125 | TT và điểm học của xã tham gia; giảng nhiều xã một buổi | Hệ 21/12: menu TT báo dành cho cán bộ Sở — Q-EL-37 |
| Thôn | Cán bộ thôn | 83 web · 148 mobile | Kết nối điểm thôn vào lớp liên xã; điểm danh tại chỗ | D-10: bỏ số 146 (nhầm) |

### 4.7 Tài khoản người dân (confirm nhóm 21/12)

```
[Dân tự tạo TK] ──► [OTP SĐT; môi trường test bypass — D-11] ──► [Dùng được ngay, không cần duyệt — D-22]
        ▼
[Tự đăng ký khóa / lớp, hoặc cán bộ xã, thôn đăng ký hộ] ──hết chỗ──► [Danh sách chờ — D-25]
```

✓ D-29: quy tắc OTP theo NIST; số giây gửi lại chỉ ghi số đo.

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
| Chương trình học | Confirm nhóm: chương trình diễn ra mỗi năm — ✓ D-16 chưa thấy trên UI | Chương trình danh mục |
| Khóa học | Portal = từng lớp mở đăng ký; nhóm: khóa trong một khoảng thời gian, chứa lớp — ✓ D-16 | Lớp học / chương trình |
| Lớp học | Đơn vị tổ chức + điểm danh + khóa số liệu (tài liệu + hệ) | Khóa học |
| Thôn / điểm học | D-09: 1 thôn = 1 điểm học; ảnh trên đĩa còn tách cấp (ảnh sai) | Điểm học tập trung tâm trên portal — ✓ D-15 |
| LiveKit | Phòng học trực tuyến team đang dùng | Zoom / tự xây |

---

## 6. Môi trường

| | |
|---|---|
| **Trạng thái** | Có hệ thử — smoke chỉ đọc 2026-12-21. Cấp môi trường (dev/stag/uat) ✓ D-13 |
| **BASE_URL Sở** | Nghiệp vụ `https://elearning-so-gddt.ddns.net/` · portal `https://elearning-portal-so-gddt.ddns.net/` |
| **BASE_URL Đông Kinh** | Nghiệp vụ `https://elearning-dongkinh.ddns.net/` · portal `https://elearning-portal-dongkinh.ddns.net/` |
| **SSO** | `https://authserver-qctech.ddns.net/` · tenant SSO quan sát `elearningcenter_langson` |
| **Hệ khác cùng tồn tại** | 2 tenant × (host nghiệp vụ + host portal). Cùng host nghiệp vụ có 3 cổng: `/gioi-thieu` · `/admin` · `/organization`. ✓ D-13 · ✓ D-13 |
| Tài khoản | `account.md` (gitignore) — 2 alias `admin_so_gddt` / `admin_dongkinh`. Thiếu vai trò khác — Q-EL-01 · `admin_dongkinh` không tải nhiều list MVP — ⚠ Q-EL-37 |
| **Được mutate dữ liệu** | ⚠ CHƯA CÓ — ✓ D-13 · hỏi khi có hệ (doc: MVP dùng dữ liệu mẫu) |
| **Có dữ liệu thật của người dùng** | ⚠ CHƯA CÓ — ✓ D-13 · hỏi khi có hệ |
| **Tên đơn vị / số liệu portal** | Portal Đông Kinh title vs header ✓ D-14 · portal Sở 128 TT / 42 xã đạt vs dashboard 0/0 ✓ D-14 |
| **App mobile dân** | ✓ D-30 — thuộc phạm vi, chờ bản dựng |
| **Cây tenant trên hệ** | ✓ D-13 — UBND xã / thôn trên tenant Sở |

> ⚠ Có nhiều host cùng chạy. Chạy nhầm tenant/cổng **không** làm script chết — báo cáo hợp lý và sai (`E-02`).
> Smoke 2026-12-21: `results/env-probe-20261221/ENV-SMOKE.md`.
>
> Stack theo tài liệu (SSO cán bộ đã thấy trên hệ; phần còn lại chưa xác minh hết): AdminCenter React ·
> web Orchard Core · API ABP · PostgreSQL · SSO cán bộ · app Flutter (sau). PA3: nhiều tenant/vùng trong mỗi tỉnh.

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
| `pending/Cau-hoi-BA-Dev-confirm.xlsx` | **file duy nhất** hỏi BA/Dev — sheet «Hỏi BA», «Hỏi Dev - môi trường» là câu còn mở (điền cột «Trả lời»); sheet «Đã trả lời…» là câu đã confirm; bản cũ ở `docs/_archive/cau-hoi-20261223/` |

---

## 9. Defect — nguồn sự thật (`H-04`)

**`defects/BUG-LIST.md` là sổ gốc.** ADO: project **E-Learning** · team **E-Learning Team**  
(board: [Sprint 1](https://dev.azure.com/bpn25106/E-Learning/_sprints/taskboard/E-Learning%20Team/E-Learning/Sprint%201) · chốt Q-EL-09 · 2026-12-15).  
Log bug vào query [ELearningCenter - ListBug flat](https://dev.azure.com/bpn25106/E-Learning/_queries/query/3baca6be-98eb-495b-868c-d331da08dfb2/):
loại `Issue`, Area `E-Learning\ELearningCenter` (D-36 · 2026-12-28).  
Ghi file trước, log tracker sau. Lệch nhau thì file đúng. Lỗi đã vá → **xoá khỏi file**.

---

## 10. Chạy

**Chia lô 2 tester (D-37):** trước khi chạy test phải hỏi tester là A hay B, rồi chỉ chạy lô của người đó.
Bản chia và hướng dẫn: `testcases/chia-lo-2-tester/HUONG-DAN-CHAY.md`.

Đã có URL. Smoke chỉ đọc 2026-12-21. Chưa có automation / chưa chạy batch ghi.

```bash
node shared/measurement-integrity/selftest.js    # E-01a — bắt buộc trước mỗi batch
# rồi mới testproject.yml / automation — chờ ✓ D-13/08 + QA duyệt phạm vi
```

---

## 11. Ràng buộc riêng

- **Giai đoạn hiện tại:** viết testcase theo blueprint đã duyệt (D-12…D-28). Ưu tiên đối chiếu
  hệ thật với `docs/` + `pending/`. Đã chốt D-09 · D-10 · D-11; các lệch còn lại nằm trong file Excel duy nhất.
- **Assert pháp lý / chỉ số / ngưỡng:** chỉ trích `docs/legal_refs/TT-42-2026-TT-BGDDT.pdf` hoặc câu
  đã chốt trong `decisions.md` — không lấy từ trí nhớ (`K-01`).
- **Hai nguồn danh mục:** `Danh-muc-chuc-nang.xlsx` (đầy đủ) vs `MVP-Phan-tich…xlsx` (MVP). Đợt đầu
  bám Phần 11 MVP; không tự coi mọi STT danh mục là trong đợt.
- Nhiều câu BA còn **«Cần BA chốt»** trong file MVP — ghi `pending/`, không biến đề xuất thành expected.
- Prefix dữ liệu test (khi được mutate): `QA-AUTOTEST` + cleanup verify.
