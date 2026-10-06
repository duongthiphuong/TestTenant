# Không phải bug — MTTQ Cao Bằng

FAIL đã được QA kết luận không phải lỗi sản phẩm, kèm lý do (`K-03`).

Mục không ghi **lý do** là mục vô dụng cho lần sau.

---

## Lắng nghe dân nói · form guest / ẩn danh (`LN_215` · `LN_220` · từng gắn L-20)

**Chốt QA:** Phuong, 2026-09-16 — **không log bug** · luật nghiệp vụ = **D-RFT-92** (`decisions.md`).

### Luồng đúng (đã chốt)

1. Người dùng muốn gửi kiến nghị → **bắt buộc đăng ký / đăng nhập**.
2. Sau khi đăng nhập → vẫn được chọn **gửi ẩn danh**.
3. Ẩn danh **chỉ che phía công khai** (tra cứu / trang chủ công khai): Người gửi = «Ẩn danh».
4. **Admin / nội bộ vẫn thấy** đủ họ tên, SĐT, email, địa chỉ (+ nhãn Ẩn danh).

### Đối chứng UAT

`results/lang-nghe-rft/2026-09-16-an-danh/` — guest bị chặn gửi; login còn checkbox ẩn danh; admin thấy PII; tra cứu công khai che PII.

### Vì sao `LN_215`/`LN_220` không vào sổ bug

- Guest **không gửi được** (`guestSent=false`) → nghiệp vụ «bắt ĐK» đã đúng.
- Form/control còn hiện khi chưa login = lệch UI cosmetic so với “chỉ hiện sau ĐN”, **không mở đường gửi thật**.
- Ẩn danh sau login = **đúng D-RFT-92**, không Failed.

---

## L-27 · `QA-AT-norole` «vào Tổng quan» — không phải bug

**Chốt QA:** Phuong, 2026-09-18.

Mở `/admin/Home` khi không vai trò → **điều hướng về trang công khai** `https://ubmattran-caobang.ddns.net/` (Trang chủ dân: Gửi kiến nghị / Tra cứu…), **không** vào màn Tổng quan quản trị (`/admin/Home` KPI nội bộ).

FAIL automation trước = đo nhầm trang công khai (có số liệu/KPI dân) thành «vào được admin Home».

Bằng chứng: `results/recheck-buglist/2026-09-18-chuan/evidence/L27-norole-home.png`

---

## L-29 · Đăng ký tài khoản dân — không phải bug

**Chốt QA:** Phuong, 2026-09-18.

Người dân **được phép đăng ký**; nhập đúng mã OTP gửi về là hợp lệ. Không log việc «còn form đăng ký» như lỗ hổng cổng quản trị.

(Case PQ-05.6 từng nhắm `/admin/Account/Register` — không dùng làm bug khi nghiệp vụ ĐK dân + OTP đã chốt.)

---

## L-31 · ADMIN_HDND / ADMIN_UBND vào màn Người dùng — không phải bug

**Chốt:** **R-07** (khách 17/08/2026) trong `docs/phanquyen/nghiep-vu.md`.

`ADMIN_HDND` và `ADMIN_UBND` **được** tạo/sửa/xoá tài khoản **không giới hạn phạm vi** (mọi đơn vị, mọi vai trò kể cả `ADMIN_SUPER`). Vào `/admin/Identity/Users` là **đúng thiết kế**.

PQ-05.9 («chỉ ADMIN_SUPER») **xung đột R-07** — đã chấm FAIL oan. Không log.

---

## L-03 · Viewer tỉnh vs đơn vị lệch số hồ sơ — không phải bug

**Chốt:** **R-10** — hai vai trò cùng bộ quyền; phạm vi theo **đơn vị được gán**.  
`VIEWER_TINH` gán OU tỉnh (~734 HS) và `VIEWER_DON_VI` gán OU xã (~12 HS) → **lệch số là đúng**, không bắt «thấy giống nhau».

---

## L-04 · Dropdown «Đơn vị xử lý» nhiều option — không phải bug

**Chốt QA:** Phuong, 2026-09-18.

Hiện **đủ đơn vị trong phạm vi / cây dưới** + có tìm kiếm là chấp nhận được. Không log chỉ vì «số option lớn» (~240).

---

## L-32 · HS đã xóa → 404 — hết (recheck PASS)

**Chốt:** Phuong / recheck 2026-09-21 tối.

Sáng probe có `/Error?httpStatusCode=404`; tối mở lại từ «Xem hồ sơ đã xóa» → chi tiết `KN-20260921-3211DF67` **hiện bình thường**. Đã gỡ khỏi `BUG-LIST`.

---

## Hết hạn ngày phối hợp vẫn xem / Tiếp nhận / ghi — không phải bug

**Chốt QA:** Phuong, 2026-09-22 — `D-07` · `Q-MTTQ-36`.

Đo UAT: hạn `CoordinatorDueAt` đã qua → ĐVPH vẫn thấy HS, vẫn Tiếp nhận, vẫn cập nhật tiến độ / Hoàn thành / file. **Không bắt** khóa theo hết hạn ngày; hết quyền khi **chuyển bước** (`INT-04.6`). Không log bug.

---

## L-19 / #8100 · «Chuyển đơn vị mất Hạn xử lý» — **oan** (không phải bug)

**Chốt QA:** Phuong, 2026-09-24 — **gỡ sổ** · **oan cho dev**.

### Vì sao từng tưởng là bug

- LN_209 / regression: sau chuyển thấy Hạn=`«—»` → log L-19 / ADO #8100.
- Nhiều lượt đo (kể cả seed QA) **trước chuyển đã «—»** rồi → chấm «mất hạn» là **sai điều kiện** (không có gì để mất).

### Đối chứng đúng nghĩa (2026-09-24)

Lọc «Chỉ hồ sơ quá hạn» → `KN-20260822-DEAD5437`:

| | Trước | Sau chuyển UBND tỉnh → HĐND tỉnh |
|---|---|---|
| Hạn xử lý | `31/08/2026 (Quá hạn 24 ngày)` | **Còn nguyên** cùng ngày |

Evidence: `results/recheck-buglist/2026-09-24-verify-L19-overdue-1790246658476/`

### Bài học

- Chỉ assert «mất hạn» khi **trước chuyển đã có ngày hạn**.
- HS CreateManual / bước chưa sinh SLA (ô «—» sẵn) **không** dùng để chứng minh L-19.

---

## PUB-01 · «Mã hồ sơ» trên bảng danh sách công khai (desktop) là `href="#"` — không phải bug

**Chốt QA:** Phuong, 2026-10-02 — **không log bug** (`PUB01_289`, `PUB01_290`).

Đo UAT: cột «Mã hồ sơ» là `<a href="#" data-lookup="<mã>">`. Ctrl+click không mở thẻ mới, bấm thường không đổi trang. Nút «Xem chi tiết» cuối dòng (`/ho-so/{mã}`) mở đúng hồ sơ ở cùng thẻ.

**Lý do:** QA chốt đây không phải lỗi, chưa ghi lý do chi tiết — QA bổ sung dòng này khi có (mục không có lý do thì lần sau không dùng được).

**Hệ quả cho bộ TC:** kỳ vọng `Q-NEWTAB` của D-08 («Mã hồ sơ là liên kết thật, chuột phải mở thẻ mới») mâu thuẫn với kết luận này, nên `PUB01_289` và `PUB01_290` chấm FAIL do **kỳ vọng sai** (nhãn `Testcase Issue`), không phải lỗi sản phẩm. Chưa sửa TC, chờ QA duyệt (`H-01`).

Bằng chứng: `results/dashboard-cong-khai/2026-10-02-run2-qdqa/BATCH-REPORT.md`.

---

## PUB-01 · Combobox tìm không dấu: gõ «D» không ra mục có «Đ» — không phải bug

**Chốt QA:** 2026-10-06 15:36 — **không phải lỗi** (`PUB01_131`, từng ghi là L-41 trong `BUG-LIST.md`, đã gỡ).

Đo UAT (trang chủ công khai, chưa đăng nhập): ô tìm bỏ được dấu thanh («cong khai» → «Đã công khai kết quả») nhưng không quy «Đ/đ» về «D/d» — «Da cong», «da xu ly», «Duc Long» đều ra 0 mục; gõ «Đã cong», «Đuc Long» thì ra.

**Lý do (QA 15:38):** «tìm kiếm gần đúng thấy là đúng rồi» — QC-CHUNG-13 đạt khi gõ không dấu tìm gần đúng ra được mục có dấu; không bắt buộc quy «Đ» về «D». Đo được: gõ «cong khai» (không dấu) ra «Đã công khai kết quả».

**Hệ quả cho bộ TC:** `PUB01_131` chấm **Passed** theo cách hiểu trên (căn cứ «cong khai» → «Đã công khai kết quả»). Lần sau chấm case «gõ không dấu» không chọn phần chữ «Đ» làm chuỗi gõ. Câu chữ TC chưa sửa, chờ QA duyệt (`H-01`).

Bằng chứng: `results/danh-muc-d16/202610061519/BATCH-REPORT.md` mục «Phân tích FAIL» · `…/evidence/PUB01_131/PUB01_131__go-khong-dau.png`.

---

## Quy trình · Vai trò chỉ có quyền xem cấu hình (38) bị chặn khỏi màn Cấu hình quy trình — không phải bug

**Chốt QA:** 2026-10-06 ~15:50 (`D-18`, case `QT94`).

Đo UAT: vai trò tạm `QA-AUTOTEST-WF-XEM` có `CitizenVoice.Layouts`, `CitizenVoice.Layouts.Admin`, `CitizenVoice.Workflow`; server cấp đủ ba quyền cho phiên (`/api/abp/application-configuration` → `grantedPolicies`) nhưng `/admin/WorkflowConfig` và `/admin/WorkflowConfig/Edit/QT_TINH` đều chuyển sang `AccessDenied`, menu không có mục. Thêm quyền 29 (`CitizenVoice.Petitions`) vẫn vậy.

**Lý do (QA):** «quyền view thì không cần xem màn đó đâu» · «quyền chỉ xem thì không thao tác được gì làm thay đổi trạng thái hồ sơ».

Bằng chứng: `results/quy-trinh/202610061603/BATCH-REPORT.md` (QT94 Passed) · `…/evidence/QT94/` · đối chứng thêm quyền 29: `results/quy-trinh/202610061545/`.