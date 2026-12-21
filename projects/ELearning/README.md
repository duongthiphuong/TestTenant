# ELearning — Trung tâm học tập số

> **Đọc trước khi làm bất cứ việc gì trong dự án này** (`K-04`).
> Nghiệp vụ dưới đây rút từ **tài liệu**, chưa đối chiếu hệ thống thật — hai thứ này **đã từng lệch
> nhau**. Thấy hệ thống chạy khác mô tả thì **hệ thống là căn cứ để viết test**, còn chênh lệch đó
> phải thành câu hỏi gửi khách, đừng tự sửa README theo hệ thống.
>
> **Giai đoạn hiện tại (2026-12-21):** Đã có bảng URL UAT Lạng Sơn (D-07) **và** host DDNS user cấp
> hôm nay (`https://elearning-so-gddt.ddns.net/` — xem §6.2, Q-EL-16). Đã có **1 tài khoản** alias
> `so_admin_A` (`account.md`, gitignore): login được, nhưng UI báo **chưa phân công** nên chưa vào
> được chức năng Sở / cổng quản trị (Q-EL-01 còn các vai trò khác · Q-EL-15). **Không** gen TC hàng
> loạt / chạy batch cho đến khi TK làm việc được + QA duyệt phạm vi.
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
| Quản trị viên tỉnh | Quản trị đơn vị tỉnh | Đơn vị, tài khoản/quyền, nhóm xã, ngưỡng/kỳ chỉ số, danh mục | ⚠ CHƯA CÓ TK riêng — Q-EL-01. Alias `so_admin_A` có role `admin` nhưng `/organization` bị đẩy về `/admin` (Q-EL-15) |
| Cán bộ Sở GD&ĐT | Sở Giáo dục và Đào tạo | Theo dõi toàn tỉnh, nhắc xã, hậu kiểm (chủ yếu sau MVP) | Có alias `so_admin_A` (2026-12-21): login được. ⚠ CHƯA CÓ phân công để làm việc Sở — Q-EL-15 |
| Cán bộ / lãnh đạo UBND xã | UBND xã | Theo dõi xã, nhập/đối soát số liệu gốc, duyệt kế hoạch, xác nhận hồ sơ | ⚠ CHƯA CÓ — Q-EL-01 |
| Ban giám đốc / cán bộ / GV / CTV Trung tâm | Trung tâm học tập cộng đồng | Tổ chức lớp, học viên, điểm danh; Giám đốc khóa số liệu | ⚠ CHƯA CÓ — Q-EL-01 |
| Cán bộ thôn/bản/tổ dân phố | Cán bộ địa bàn | Điểm học, đăng ký hộ, điểm danh (MVP hẹp / GĐ1A+) | ⚠ CHƯA CÓ — Q-EL-01 |
| Người dân | Công dân | MVP: xem trang công khai (giới thiệu, tin, lớp công bố) không cần TK | ⚠ CHƯA CÓ — Q-EL-01 |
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
| Mobile điểm danh offline, QR dân, học online… | GĐ2+ | ✗ (ngoài MVP trừ khi QA mở) | thấp (đợt sau) |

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
| Lớp (vòng đời) | Cán bộ có quyền tạo lớp | Theo phân công | ⚠ CHƯA CÓ đủ bảng — Q-EL-04 (đề xuất: nháp / công bố / đang học / kết thúc / đã khóa + dấu cần kiểm tra tách riêng) |
| Buổi đã điểm danh | Cán bộ điểm danh | Giám đốc / cán bộ lớp | ⚠ Q-EL-05 khi đã khóa |
| Số liệu gốc đã xác nhận | Lãnh đạo UBND xã xác nhận | Phạm vi được giao | Sửa → về «Tạm tính» đến khi xác nhận lại (BA Q4 — còn hỏi ai duyệt đính chính) |
| Tin công khai | Người có quyền xuất bản | Người dân (sau công bố) | Luồng: nháp → gửi duyệt → công bố / từ chối — ⚠ Q-EL-06 (ai duyệt, kiêm quyền?) |

**Nhánh rẽ:** buổi hủy/không tổ chức phải có trạng thái rõ trước khi khóa (BA Q2).  
**Điểm không quay lui:** lớp đã khóa → chỉ đọc; điều chỉnh sau khóa thuộc giai đoạn sau (MVP giữ nguyên).  
**Nguồn:** `Tong-quan` «Luồng nghiệp vụ của bản đầu tiên» · MVP sheet «Câu hỏi về nghiệp vụ» Q2–Q4, Q14

### 4.2 Công thức chỉ số 3 (mức tăng lượt người học)

```
(lượt năm học đang xét − lượt năm học trước) / dân số 15–60 tuổi của xã × 100
```

Ngưỡng tối thiểu theo nhóm xã 1 / 2 / 3: **5% / 3% / 2%** (tỉnh có thể cao hơn).  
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

**Nguồn:** MVP Q14 + dòng web công khai STT 90–91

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

---

## 6. Môi trường

| | |
|---|---|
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
| `docs/legal_refs/TT-42-2026-TT-BGDDT.pdf` | Thông tư 42/2026/TT-BGDĐT (assert pháp lý phải trích từ đây, không từ trí nhớ) |
| `docs/_extract/` | bản text rút từ docx/xlsx — chỉ hỗ trợ đọc nhanh, **không** thay file gốc |

---

## 9. Defect — nguồn sự thật (`H-04`)

**`defects/BUG-LIST.md` là sổ gốc.** ADO: project **E-Learning** · team **E-Learning Team**  
(board: [Sprint 1](https://dev.azure.com/bpn25106/E-Learning/_sprints/taskboard/E-Learning%20Team/E-Learning/Sprint%201) · chốt Q-EL-09 · 2026-12-15).  
Ghi file trước, log tracker sau. Lệch nhau thì file đúng. Lỗi đã vá → **xoá khỏi file**.

---

## 10. Chạy

Hiện **chưa chạy batch test**. Đã login alias `so_admin_A` trên host §6.2 (fingerprint trong
`results/probe-so-20261221/PROBE-SO-20261221.md`) nhưng TK chưa có phân công nên chưa vào chức năng
Sở (Q-EL-15). Các vai trò khác còn Q-EL-01.

Khi có TK + được phép chạy:

```bash
node shared/measurement-integrity/selftest.js    # E-01a — bắt buộc trước mỗi batch
# rồi mới testproject.yml / automation
```

---

## 11. Ràng buộc riêng

- **Giai đoạn hiện tại:** ưu tiên đọc `docs/` + `decisions.md` + `pending/`. Đã có host §6.2 và alias
  `so_admin_A`, nhưng **không** gen TC hàng loạt / mở run-tc cho đến khi TK vào được chức năng
  (Q-EL-15) + đủ vai trò cần test (Q-EL-01) + QA duyệt phạm vi.
  Báo cáo phải ghi đúng host + path đã vào (`E-02`) — hiện DDNS và bảng D-07 đang lệch (Q-EL-16).
- **Assert pháp lý / chỉ số / ngưỡng:** chỉ trích `docs/legal_refs/TT-42-2026-TT-BGDDT.pdf` hoặc câu
  đã chốt trong `decisions.md` — không lấy từ trí nhớ (`K-01`).
- **Hai nguồn danh mục:** `Danh-muc-chuc-nang.xlsx` (đầy đủ) vs `MVP-Phan-tich…xlsx` (MVP). Đợt đầu
  bám Phần 11 MVP; không tự coi mọi STT danh mục là trong đợt.
- Nhiều câu BA còn **«Cần BA chốt»** trong file MVP — ghi `pending/`, không biến đề xuất thành expected.
- Prefix dữ liệu test (khi được mutate): `QA-AUTOTEST` + cleanup verify.
