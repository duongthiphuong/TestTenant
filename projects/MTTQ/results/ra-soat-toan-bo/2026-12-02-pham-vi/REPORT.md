# Báo cáo khảo sát phạm vi rà soát MTTQ — Phase 0

| | |
|---|---|
| **Ngày** | 2026-12-02 |
| **Môi trường dự kiến** | `https://ubmattran-caobang.ddns.net/` (UAT) |
| **Giai đoạn** | Khảo sát tài liệu + lập phạm vi — **chưa chạy kiểm thử diện rộng** |
| **Nguồn chính** | `README.md` · `decisions.md` · `docs/danh-sach-chuc-nang-CHINH-THUC.xlsx` · `testcases/dat-danh-sach-module.mjs` · `docs/chung/luong-nghiep-vu.md` · `defects/BUG-LIST.md` · `pending/` · `testproject.yml` |

> **Dấu vân tay môi trường (E-02):** URL dự kiến UAT như trên · chưa đo lại commit/phiên bản phía server trong lượt này · chưa đăng nhập trong lượt này.

---

## 0. Kết luận khảo sát (để đi tiếp)

1. Hệ thống là **tiếp nhận–xử lý–công khai kiến nghị cử tri** (Cao Bằng), hai cấp xã/tỉnh, nhiều vai.
2. UAT **có dữ liệu thật công dân** → mọi mutate chỉ trên tiền tố `QA-AUTOTEST`; không security/perf tải nặng trừ ngoại lệ đã chốt.
3. Đợt này **chưa chấm PASS/FAIL mới**. Cột «Lịch sử» chỉ tham chiếu kết quả đã ghi trước (chủ yếu 10/2026–11/2026).
4. **Ưu tiên tiếp theo:** xác minh môi trường (chỉ đọc) → smoke E2E thông luồng với seed `QA-AUTOTEST` → mới đi sâu biên/âm.

---

## A. Danh sách phạm vi

### A.1 Vai trò người dùng

| Role | Cấp | Việc chính trên hồ sơ | Tài khoản fixture (alias) |
|---|---|---|---|
| `ADMIN_SUPER` / `admin` | hệ thống | cấu hình QT, thao tác nghiệp vụ cao (`R-06`) | `QA-AT-admin-super`, `admin` |
| `ADMIN_HDND` / `ADMIN_UBND` | quản trị khối | quản lý TK; khác nhau quyền trình TW (`R-16`) | `QA-AT-admin-hdnd`, `QA-AT-admin-ubnd` |
| `BAN_DAN_CHU_TINH` / `BAN_DAN_CHU_XA_PHUONG` | tỉnh / xã | bước Ban đầu luồng; quyền CitizenVoice trùng MTTQ cùng cấp | `QA-AT` (+ Ban); **Q-MTTQ-182** còn treo về Ban xã |
| `MTTQ_TINH` / `MTTQ_XA_PHUONG` | tỉnh / xã | tạo HS, xử lý khi đơn vị đang giữ | `QA-AT-mttq-tinh`, `QA-AT-mttq-xa-a/b`, `…-phuong-thuc-phan` |
| `HDND_*` / `UBND_*` | tỉnh / xã | xử lý khi đang giữ; không tạo HS | `QA-AT-hdnd-*`, `QA-AT-ubnd-*` |
| `SO_NGANH_UBND_TINH` | tỉnh | xử lý khi được giao / phối hợp; lập báo cáo | `QA-AT-songanh`, `QA-AT-so-*` |
| `VIEWER_TINH` / `VIEWER_DON_VI` | xem | chỉ đọc; xem BC, không tự lập (`D-28`) | `QA-AT-viewer-tinh`, `QA-AT-viewer-dv` |
| `QA` | hệ thống | vai Identity ngoài ma trận 12 | (Identity) |
| Người dân | công khai | ĐK/ĐN, gửi KN, tra cứu, xem dashboard công khai | tài khoản dân / guest; form bắt ĐK/ĐN (`D-RFT-92`) |

**Luật quyền quan trọng:** thao tác trên HS do **bước quy trình** quyết định, không suy từ ma trận `/admin/Identity/Roles` (`R-02`). Đo phạm vi dữ liệu phải duyệt cả hai chế độ xem **Đang xử lý** / **Theo dõi** (`R-01`).

### A.2 Module UI (39 màn trên sheet «Danh sách module») + ánh xạ chức năng chính thức

| Module (URL) | Chức năng chính thức / liên quan | Vai trò chính | Đã kiểm tra? (đợt 02/12) | Kết quả đợt này | Lịch sử gần nhất (tham chiếu, không thay bằng chứng mới) |
|---|---|---|---|---|---|
| Dashboard công khai `/` | PUB-01 | Dân / guest | Chưa | NOT TESTED | 07/10: ~Passed 284 · Failed 6 (L-43…L-45, L-62…) |
| Gửi kiến nghị `/gui-phan-anh` | PUB-02…05 | Dân (đã ĐN) | Chưa | NOT TESTED | 04/10 happy/neg gửi Passed; CAPTCHA còn (`Q-118`) |
| Tra cứu hồ sơ `/tra-cuu` | PUB-06 | Dân / guest | Chưa | NOT TESTED | Menu/happy cổng dân 04/10 Passed |
| Tin tức `/tin-tuc` | CMS công khai | Dân | Chưa | NOT TESTED | Happy mở màn Passed |
| Hướng dẫn sử dụng `/huong-dan` | — | Dân | Chưa | NOT TESTED | Happy Passed; L-34 giới hạn 200MB |
| Đăng ký `/admin/Account/Register` | INT-01 (dân) | Dân | Chưa | NOT TESTED | 07/10: Passed 28 · Failed 2 (L-63) |
| Đăng nhập `/admin/Account/Login` | INT-01 | Tất cả | Chưa | NOT TESTED | 07/10: Failed L-47, L-64 |
| Dashboard tổng quan `/admin/Home` | SYS-04 | Nội bộ / viewer | Chưa | NOT TESTED | 07/10 + recheck 02/11 L-15 |
| Hồ sơ kiến nghị `/admin/Petitions` | INT-03, INT-05, INT-08 | Nội bộ | Chưa | NOT TESTED | INT-03 07/10: Passed 168 · Failed 2 |
| Chi tiết hồ sơ `/admin/Petitions/Detail` | INT-04, WF-*, TA-*, INT-07 | Nội bộ theo bước | Chưa | NOT TESTED | INT-04 07/10: Failed L-51; E2E admin 03/10 đi hết |
| Báo cáo `/admin/Reports` | RPT-01…04 | MTTQ/HĐND (+ viewer xem) | Chưa | NOT TESTED | Sheet BC 0 case đầy; L-67 UBND xã không tự lập BC |
| Thông báo `/admin/Notifications` | SYS-03 | Nội bộ | Chưa | NOT TESTED | Happy mở + CRUD `QA-AUTOTEST` 04/10 |
| Đăng bài `/admin/Cms/BlogPosts` | CMS | Admin khối | Chưa | NOT TESTED | Happy 04/10; L-66 ADMIN_HDND/UBND bị chặn CMS |
| Lĩnh vực / Nhóm lĩnh vực | Catalog | Admin | Chưa | NOT TESTED | Happy/neg danh mục 04–06/10 |
| Đối tượng | Catalog | Admin | Chưa | NOT TESTED | Happy danh mục |
| Tỉnh-TP / Xã-Phường | Catalog | Admin | Chưa | NOT TESTED | Happy danh mục |
| Trạng thái | Catalog (11 mã `D-21`) | Admin | Chưa | NOT TESTED | Liên quan L-61 |
| Cấp đơn vị | Catalog | Admin | Chưa | NOT TESTED | Happy |
| Quy trình `/admin/WorkflowConfig` | WF động (thay WF-01…08 cố định) | Admin | Chưa | NOT TESTED | 06–07/10: nhiều Fail L-39, L-42, L-52…L-61; E2E bước 03/10 admin OK |
| Hướng dẫn QT quản trị | — | Admin | Chưa | NOT TESTED | Happy mở màn |
| Đơn vị tổ chức | Identity OU | Admin | Chưa | NOT TESTED | Happy; fixture OU Ban ảnh hưởng L-13 |
| phân quyền `/admin/Identity/Roles` | INT-02 | Admin | Chưa | NOT TESTED | INT-02 sheet: Passed 286 · Failed 23; L-30 REOPEN 02/11 |
| Người dùng | SYS-01 | Admin | Chưa | NOT TESTED | Happy; pending Q-179/180 |
| Loại claim | Identity | Admin | Chưa | NOT TESTED | Happy mỏng |
| Nhật ký bảo mật | SYS-02 (một phần) | Admin | Chưa | NOT TESTED | Happy mỏng |
| Thông tin trang / Mẫu email | SYS-03 | Admin | Chưa | NOT TESTED | Happy |
| Cấu hình lọc trùng | INT-06 | Admin | Chưa | NOT TESTED | Luật popup `D-08`; nhiều Q-102…107 |
| Quản lý thông báo | SYS-03 | Admin | Chưa | NOT TESTED | Happy |
| Yêu cầu xóa tài khoản | — | Admin / dân | Chưa | NOT TESTED | `D-ADR-01` |
| Cấu hình Hub / Kết nối Hub | Hub | Admin | Chưa | NOT TESTED | Happy mỏng 04/10 |
| Seed dữ liệu mẫu | Tool | Admin | Chưa | NOT TESTED | **Không dùng trên dữ liệu thật** trong đợt rà soát |
| Cập nhật APK / Phiên bản app | App | Admin | Chưa | NOT TESTED | L-33 filter trùng phiên bản |
| Cài đặt | Setting | Admin | Chưa | NOT TESTED | Happy |
| Nhật ký kiểm tra `/admin/AuditLogs` | SYS-02 | Admin | Chưa | NOT TESTED | 04/10 Failed mở màn |

### A.3 Chức năng chính thức chưa gắn 1:1 một sheet riêng (vẫn trong phạm vi)

| Mã | Chức năng | Ghi chú phạm vi | Đợt này |
|---|---|---|---|
| TA-01…03 | Đồng xử lý / SLA quá hạn | Nằm trong Chi tiết HS + cấu hình bước; `D-07` | NOT TESTED |
| WF Move xã↔tỉnh | Chuyển quy trình | Khác «chuyển bước» | NOT TESTED |
| App mobile | Cổng dân app | `Q-MTTQ-82` lệch Web; phạm vi app `D-RFT-84` | NOT TESTED / rủi ro BLOCKED luật |
| Lắng nghe (LN Monkey W2) | Cập nhật design | 04/11: PASS 14 · BLOCKED 1 CAPTCHA | Tham chiếu; chưa chạy lại |

---

## B. Danh sách luồng end-to-end (đã nhận diện — chưa chạy đợt này)

| Luồng | Các bước | Kết quả đợt này | Bước lỗi / điểm nghẽn đã biết (lịch sử) | Ghi chú an toàn |
|---|---|---|---|---|
| **E2E-01** Dân gửi → Ban/MTTQ tiếp nhận → công khai | ĐK/ĐN → `/gui-phan-anh` → mã KN → nội bộ xử lý → công khai → tra cứu | NOT TESTED | CAPTCHA (`Q-118`); bắt ĐN (`D-RFT-92`); autofill SĐT chỉ đọc | Chỉ tạo HS `QA-AUTOTEST`; cleanup soft-delete |
| **E2E-02** QT tỉnh đủ nhánh chính | Ban → MTTQ → HĐND → UBND → Sở → đánh giá → công khai | NOT TESTED | Lượt 03/10 admin đi hết; lượt giao đúng vai 4/7 fail (đơn vị không mở HS) | Seed CreateManual; nhiều role `QA-AT-*` |
| **E2E-03** QT xã | MTTQ xã → HĐND xã → UBND xã → công khai (± Move lên tỉnh) | NOT TESTED | Cần đơn vị gắn đúng | Prefix `QA-AUTOTEST` |
| **E2E-04** Trả lại / rẽ nhánh | Trả MTTQ; Trả kết quả; Trình TW | NOT TESTED | `Q-76` TW còn mở; dân sửa HS trả lại chờ Dev (`Q-62`) | Không khẳng định TW còn là yêu cầu |
| **E2E-05** Phối hợp (TA) | Giao ĐV phối hợp → cập nhật tiến độ/file → hết khi chuyển bước | NOT TESTED | `D-07` | |
| **E2E-06** Hủy tiếp nhận | B1 → Hủy → `CANCELLED` → không tiếp nhận lại | NOT TESTED | `D-32` thắng `D-29` cũ | |
| **E2E-07** Nghi trùng | Tạo trùng → popup cảnh báo | NOT TESTED | L-35; Q-102…107 | |
| **E2E-08** Báo cáo | Lập → gửi (+ Đồng ý) → HĐND duyệt → thu hồi/xóa mềm | NOT TESTED | Sheet BC mỏng; L-67 | Confirm popup `D-04` |
| **E2E-09** Phân quyền cổng | Login từng role → menu/màn đúng; HS theo bước | NOT TESTED | L-30, L-66, L-68; Q-165…182 | Trước batch: kiểm OU mọi `QA-AT-*` |
| **E2E-10** Cấu hình QT | Đọc bản xuất bản; (tuỳ chọn) sửa nháp + khôi phục | NOT TESTED | Nhiều L-39…L-61 | Chỉ sửa nháp khi có `D-11` + khôi phục; **không** xuất bản lung tung |

---

## C. Danh sách bug

**Đợt khảo sát này không phát hiện bug mới** (chưa chạy UI/API). Sổ mở hiện hành: `defects/BUG-LIST.md` (cập nhật ~02/11/2026).

| ID | Tiêu đề ngắn | Ưu tiên đề xuất (từ sổ / ảnh hưởng luồng) | Trạng thái xác minh gần nhất |
|---|---|---|---|
| L-13 | Super admin thiếu «Công khai hồ sơ» khi HS ở Ban | Cao (quản trị) | Recheck seed Ban 02/11 PASS 3/3 — chờ đóng ADO #8097 |
| L-15 | Tổng quan KPI/biểu đồ ≠ bảng | Cao (lãnh đạo) | 02/11 REOPEN triệu chứng đổi (biểu đồ tháng) |
| L-18 | Nhãn «đang xử lý» sau công khai KQ | Trung bình | 21/09 VERIFIED — chờ đóng ADO |
| L-30 | ADMIN_SUPER thiếu Hủy/Công khai/Chuyển QT | Cao | **REOPEN 02/11** |
| L-33…L-35, L-37 | APK trùng version; form 200MB; nghi trùng; import công khai | TB–Cao | Trong sổ |
| L-39, L-42, L-52…L-61 | Cụm cấu hình quy trình (500, antiforgery, SLA, xuất bản…) | Cao (cấu hình) | Trong sổ + ADO |
| L-40, L-48, L-49 | Tổng quan filter/địa bàn/tìm không dấu | TB | Trong sổ |
| L-43…L-46, L-62 | Dashboard công khai filter/paging/cắt chữ | TB–Cao | Trong sổ |
| L-47, L-63, L-64 | Đăng nhập/Đăng ký validation & phiên | TB | Trong sổ |
| L-50, L-51 | HS filter cắt chữ; Hủy hiện sai bước | TB–Cao | Trong sổ |
| L-66, L-67, L-68 | CMS bị chặn; UBND xã không lập BC; admin khối xem vượt phạm vi | Cao (PQ) | Một phần verified 02/11 rồi gỡ; còn mục liên quan trong sổ |
| L-69 | Filter phân biệt hoa/thường | TB | Trong sổ |

Chi tiết bước tái hiện / Expected / Actual / evidence: xem từng mục trong `defects/BUG-LIST.md` (không sao chép lại toàn bộ tại đây).

---

## D. Các vấn đề cần làm rõ (rút gọn ưu tiên E2E)

Nguồn: `pending/README.md` (~77 mục còn trong file; một số đã đóng trong `decisions.md`).

| Mã | Nội dung cần BA/PO/Dev | Chặn gì |
|---|---|---|
| Q-MTTQ-61 | Có host dev/staging ngoài UAT? | Rủi ro E-02 chạy nhầm hệ |
| Q-MTTQ-62 | Dân sửa + gửi lại HS bị trả | Nhánh E2E dân |
| Q-MTTQ-76 / 118 / 77 / 82 | TW còn dùng? CAPTCHA form? Form cũ song song? App theo luật nào? | E2E dân + nhánh TW |
| Q-MTTQ-119 / 165 / 182 | Phạm vi xem Ban / người nhập; Ban xã còn role? | Phân quyền + seed |
| Q-MTTQ-102…107 | Luật INT-06 nghi trùng chi tiết | E2E-07 |
| Q-MTTQ-109…117 | Chi tiết INT-07 hủy | E2E-06 biên |
| Q-MTTQ-166…178 | File kết quả / xóa mềm / admin khối | Chi tiết HS + PQ |
| Q-MTTQ-179 / 180 | Phạm vi ADMIN_HDND/UBND quản user + cây OU | SYS-01 |
| Q-MTTQ-32, 66…70 | Ngưỡng độ dài / MK / OTP / SĐT / dung lượng file form mới | Case biên (không tự chọn ngưỡng) |

---

## E. Tổng kết Phase 0

| Chỉ số | Giá trị |
|---|---|
| Module UI trong phạm vi | **39** |
| Chức năng chính thức (PUB/INT/WF/TA/RPT/SYS) | **~30 mã** (+ TA, app, LN) |
| Luồng E2E nhận diện | **10** |
| Đã kiểm tra đợt 02/12 | **0** |
| PASS / FAIL / BLOCKED (đợt này) | **0 / 0 / 0** |
| NOT TESTED (đợt này) | **toàn bộ phạm vi trên** |
| Bug mở trên sổ (tham chiếu) | **~40 mục L-*** còn trong `BUG-LIST.md` |
| Pending còn trong file | **~77** mục (một phần đã giảm ảnh hưởng nhờ `decisions.md`) |

### Đánh giá sẵn sàng (dựa lịch sử + ràng buộc, chưa phải verdict đợt mới)

- **Luồng lõi hồ sơ** từng đi được trên UAT (admin, 2026-10-03); giao đúng vai từng fail một phần — **rủi ro thông luồng theo role vẫn cao**, cần ưu tiên E2E-02/03 với `QA-AT-*`.
- **Cổng dân** từng Passed happy; **CAPTCHA + lệch app/Web** là điểm nghẽn BLOCKED tiềm năng.
- **Phân quyền & tổng quan** còn bug mở/reopen (L-15, L-30…).
- **Cấu hình QT** nhiều Fail lịch sử — chỉ đọc / sửa nháp có khôi phục.
- **UAT lẫn dữ liệu thật** → sẵn sàng chạy **có điều kiện**, không sẵn sàng “full regression tự do”.

### Rủi ro còn lại

1. Mutate nhầm HS thật / thiếu cleanup `QA-AUTOTEST`.
2. Chạy nhầm hệ nếu sau này có host thứ hai (`Q-61`).
3. Kết luận sai từ nhãn bước thay vì đọc trạng thái; hoặc chỉ đo một chế độ xem.
4. Tài khoản mất OU → false FAIL phân quyền (đã xảy ra 06–07/10).
5. Spec treo → tự suy diễn ngưỡng (vi phạm `K-01`).

---

## Kế hoạch Phase 1 — thao tác an toàn (chờ Phuong duyệt mới chạy)

**Cho phép ngay (chỉ đọc / không ghi nghiệp vụ):**

1. Self-test dụng cụ đo (`shared/measurement-integrity/selftest.js`).
2. Mở trang công khai (dashboard, tin, hướng dẫn, tra cứu) — không gửi form.
3. Đăng nhập `QA-AT-*` / `admin` → mở list/menu → **không** Lưu/Gửi/Xóa/Xuất bản.
4. Đọc WorkflowConfig bản đang xuất bản (không sửa).
5. Đối chiếu `MTTQ_TARGET_DU_KIEN` với URL thực tế (`E-02`).

**Cho phép sau khi Phuong xác nhận mutate:**

6. Seed HS `QA-AUTOTEST-*` → đi E2E-02 (tỉnh) và/hoặc E2E-03 (xã) tối thiểu tới công khai hoặc điểm nghẽn.
7. Cleanup verify (soft-delete / sweeper) trước khi báo xong (`D-01`/`D-02`).
8. Chỉ sau thông luồng mới mở biên/âm theo module.

**Cấm trong đợt rà soát này trừ khi Phuong gọi tên rõ:**

- Lane `security` / `perf` tải nặng.
- SeedTools trên UAT; xuất bản QT production-like không khôi phục.
- Mutate HS không mang tiền tố `QA-AUTOTEST` (kể cả HS mẫu lịch sử).

**Câu hỏi cổng trước Phase 1:**

1. Cho phép mutate `QA-AUTOTEST` trên UAT trong đợt này không?
2. Ưu tiên E2E nào trước: **tỉnh (E2E-02)**, **xã (E2E-03)**, hay **cổng dân (E2E-01)**?
3. App mobile có nằm trong phạm vi đợt này không?
