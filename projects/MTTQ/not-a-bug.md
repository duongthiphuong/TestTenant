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

**Chốt QA:** Phuong, 2026-10-02 — **không log bug** (`PUB01_289`, `PUB01_290`; `PUB01_290` trùng y hệt 289, đã xoá khỏi sheet 06/10).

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

## PUB-01 · Combobox bộ lọc mặc định hiện tên trường thay vì «-- Chọn --» — không phải bug

**Chốt QA:** 2026-10-06 17:39 (`D-19`, case `PUB01_068, 092, 116, 140, 164`).

Đo UAT (trang chủ công khai): khi chưa chọn, combobox hiện tên trường («Cấp giải quyết», «Lĩnh vực», «Đơn vị xử lý», «Địa bàn») hoặc «Tất cả» (Trạng thái). Kỳ vọng TC lấy theo QC-CHUNG-06 là «-- Chọn --».

**Lý do:** QA chốt không phải lỗi, chưa ghi lý do chi tiết — QA bổ sung khi có.

Bằng chứng: `results/dashboard-cong-khai/2026-10-06-chay-lai-full/BATCH-REPORT.md` mục Failed.

---

## PUB-01 · Ô «Nhập mã hồ sơ» nhận chuỗi 31 ký tự không báo lỗi — không phải bug

**Chốt QA:** 2026-10-06 17:39 (`D-19`, case `PUB01_020, 256`).

Đo UAT: gõ 31 ký tự vào ô mã hồ sơ, ô nhận đủ 31 ký tự, không có câu «không được vượt quá 30 ký tự».

**Lý do (QA):** đây là ô tìm kiếm, không giới hạn độ dài tìm kiếm.

Bằng chứng: `results/dashboard-cong-khai/2026-10-06-chay-lai-full/BATCH-REPORT.md` (`nhan=31 coCau=false`).

---

## PUB-01 · Combobox bộ lọc «bấm ra ngoài» / «Enter» không đóng — không phải bug (runner đo sai)

**Chốt QA:** 2026-10-06 17:39 (`D-19`, case `PUB01_078, 102, 126, 150, 174, 184`).

Runner ghi `mo=true` sau khi bấm ra ngoài (và `dongSauEnter=false` ở PUB01_184). QA thao tác tay thấy combobox đóng được → lỗi nằm ở cách runner bấm/đọc trạng thái, nhãn `Automation Issue`. Không dùng các số đo cũ này làm căn cứ.

---

## PUB-01 · Droplist Tháng năm hiện tại chỉ đến tháng hiện tại — không phải bug

**Chốt QA:** 2026-10-06 17:39 (`D-19`, case `PUB01_056`).

Đo UAT: Năm 2026 có «Cả năm, Tháng 1 … Tháng 10» (thiếu 11, 12). Năm 2025 có đủ Tháng 1–12.

**Lý do (QA):** năm nay mới đến tháng 10; lọc năm khác vẫn đủ 12 tháng.

Bằng chứng: `results/dashboard-cong-khai/202610061747-nhom-c/evidence/PUB01_056__nam-2025.png`.

---

## Quy trình · Vai trò chỉ có quyền xem cấu hình (38) bị chặn khỏi màn Cấu hình quy trình — không phải bug

**Chốt QA:** 2026-10-06 ~15:50 (`D-18`, case `QT94`).

Đo UAT: vai trò tạm `QA-AUTOTEST-WF-XEM` có `CitizenVoice.Layouts`, `CitizenVoice.Layouts.Admin`, `CitizenVoice.Workflow`; server cấp đủ ba quyền cho phiên (`/api/abp/application-configuration` → `grantedPolicies`) nhưng `/admin/WorkflowConfig` và `/admin/WorkflowConfig/Edit/QT_TINH` đều chuyển sang `AccessDenied`, menu không có mục. Thêm quyền 29 (`CitizenVoice.Petitions`) vẫn vậy.

**Lý do (QA):** «quyền view thì không cần xem màn đó đâu» · «quyền chỉ xem thì không thao tác được gì làm thay đổi trạng thái hồ sơ».

Bằng chứng: `results/quy-trinh/202610061603/BATCH-REPORT.md` (QT94 Passed) · `…/evidence/QT94/` · đối chứng thêm quyền 29: `results/quy-trinh/202610061545/`.

---

## Đăng nhập · Email/SĐT sai định dạng chỉ báo câu chung, không báo «sai định dạng» — không phải bug

**Chốt QA:** 2026-10-07 ~13:44 (`D-20`, case `DN_40–49, 57, 58, 60, 61`).

Đo UAT: nhập email hoặc SĐT sai định dạng (`trang.gmail.com`, `a@@b.com`, `09123abc78`, `2,5`…) thì không vào được và hiện «Tên đăng nhập hoặc mật khẩu không đúng!». Kỳ vọng cũ đòi câu riêng «sai định dạng» → Failed.

**Lý do (QA):** «sai định dạng thì chỉ cần báo không đúng, validation chỉ cần ở màn đăng ký thôi». Email không phân biệt chữ hoa, chữ thường (`DN_50`) cũng đúng thiết kế.

Bằng chứng: cột Kết quả thực tế lượt `results/dang-nhap/2026-10-04/` (ảnh `evidence/DN_xx.png`) · script chấm lại `testcases/dang-nhap/chot-d20.mjs`.

---

## Tổng quan · Placeholder ô khoảng ngày là «Khoảng thời gian», không phải dd/MM/yyyy — không phải bug

**Chốt QA:** 2026-10-07 ~14:48 (`D-21`, case `TQ01_111`).

Đo UAT: ô khoảng ngày (Syncfusion DateRangePicker, không cho gõ) có placeholder «Khoảng thời gian». Kỳ vọng QC-CHUNG-01 đòi dạng dd/MM/yyyy → Failed.

**Lý do (QA):** «không ảnh hưởng» — ô chỉ chọn qua lịch, người dùng không gõ ngày nên không cần gợi ý định dạng.

---

## Tổng quan · Dropdown Trạng thái có 11 nhãn thay vì 8 — không phải bug

**Chốt QA:** 2026-10-07 ~14:48 (`D-21`, case `TQ01_003`, `TQ01_066`).

Bộ trạng thái hệ thống đã thêm nhóm đánh giá/công khai (`AWAITING_EVALUATION`, `WAITING_EVALUATION`, `PUBLISHED`). Case viết theo 8 mã cũ → `Testcase Issue`, đã sửa case theo bộ 11 trạng thái và đo lại Passed (`results/tongquan/202610071455-d21/`). Màn Hồ sơ kiến nghị cũng vậy (`D-23`, `INT03_052`, `055`, `056`, `067`, lượt `results/hoso/202610071544-d23/`).

---

## Hồ sơ kiến nghị · Ô Đơn vị xử lý không xếp theo tên tiếng Việt — không phải bug

**Chốt QA:** 2026-10-07 (`D-23`, case `INT03_104`).

Đo UAT 03/10: thứ tự mục trong ô lọc Đơn vị xử lý không theo bảng chữ cái tiếng Việt. QA chấp nhận thứ tự hiện tại.

---

## Hồ sơ kiến nghị · F5 giữ cỡ trang «25» thay vì về «10» — không phải bug

**Chốt QA:** 2026-10-07 (`D-23`, case `INT03_132`).

Đo UAT 03/10: chọn Hiển thị «25» rồi tải lại trang, ô vẫn «25». Kỳ vọng cũ (Q-F5) đòi về mặc định «10». QA: giữ «25» sau F5 cũng được.

---

## Hồ sơ kiến nghị · Giao diện danh sách khác tài liệu khảo sát 10/08 — không phải bug

**Chốt QA:** 2026-10-07 (`D-23`, case `INT03_001`, `016`, `162`, `173`).

Tiêu đề màn là «Danh sách hồ sơ» (không phải «Hồ sơ kiến nghị»); cột đầu là «Mã hồ sơ» (ngày nằm dòng nhỏ bên dưới, không có cột «Ngày tiếp nhận» riêng); cột «Đơn vị đang xử lý» thay «Đơn vị đang giữ»; bộ lọc có thêm «Đối tượng», «Chỉ hồ sơ quá hạn». QA: UI hiện tại là đúng → sửa case theo UI, đo lại Passed; `INT03_173` (định dạng cột ngày) Skipped.

---

## Chi tiết hồ sơ · Đính kèm file thứ hai không thay file cũ — không phải bug

**Chốt QA:** 2026-10-07 (`D-23`, case `INT04_020`).

Đo UAT 03/10 (hồ sơ `KN-20261003-514774E6`, QA-AUTOTEST): sau khi đính kèm file thứ hai, chi tiết còn cả hai file. Kỳ vọng cũ đòi file thứ hai thay file thứ nhất. QA: cho đính kèm nhiều file, file cũ vẫn còn → sửa case, Passed.

---

## Cấu hình quy trình · Trạng thái khi hoàn thành mặc định «AWAITING_EVALUATION» — không phải bug

**Chốt QA:** 2026-10-07 (`D-24`, case `QT51`).

Đo UAT 05/10: ô «Trạng thái khi hoàn thành xử lý kết quả» của bước bật «Xử lý kết quả hồ sơ» mặc định «AWAITING_EVALUATION — Đã xử lý, chờ gửi đánh giá». Case viết theo bộ 8 trạng thái cũ (mặc định «Đã xử lý») → `Testcase Issue`, sửa theo bộ 11 trạng thái (`D-21`) → Passed.

---

## Cấu hình quy trình · Nhiều bước cùng bật «Xử lý kết quả hồ sơ» vẫn xuất bản được — không phải bug

**Chốt QA:** 2026-10-07 (`D-24`, case `QT145`).

Đo UAT 07/10 (API chỉ đọc): QT_XA bản đã xuất bản bật cờ ở B2P, B3P, B4; QT_TINH ở B5, B7M, B7H, B7U. `D-12` đã bỏ ràng buộc «chỉ một bước» → sửa case, Passed.

---

## Cấu hình quy trình · Tài khoản đơn vị / ADMIN_HDND không vào được màn Cấu hình quy trình — không phải bug

**Chốt QA:** 2026-10-07 (`D-24`, case `QT161`, `QT162`, `QT163`; cùng lý do `D-18`).

Đo UAT 06/10 (`results/quy-trinh/202610061351/`): menu không có mục, danh sách 0 dòng, cấu hình 0 bước, không có Lưu nháp/Xuất bản với admin_hdnd, mttq_xa_a, ubnd_xa_a. Case cũ đòi «vào được, chỉ xem» → sửa thành «bị chặn», Passed.


---

## L-66 · L-67 · L-68 · L-28 — đã hết (recheck + regression 2026-11-02)

**Chốt QA:** Phuong, 2026-11-02 — gỡ khỏi `BUG-LIST.md` sau VERIFIED 3/3 + regression sạch.

| Bug | Case gốc | Recheck | Regression |
|---|---|---|---|
| L-66 CMS admin khối | `INT02_086`, `087` | Passed 3/3 | `INT02_085`–`096` Passed |
| L-67 UBND xã tự lập báo cáo | `INT02_045` | Passed 3/3 | `INT02_035`–`046` Passed |
| L-68 admin khối xem HS ngoài khối | `INT02_100`, `102` | Passed 3/3 (HTTP 404) | ngoài khối 404 · trong khối 200 · `INT02_118` Passed |
| L-28 ngoài đơn vị giữ còn nút ghi | đo handler/API | không còn nút ghi | `REG_L28` Passed |

Bằng chứng: `results/phanquyen/202611021116-recheck-l68/`, `…/202611021117-recheck-pq-bugs/`, `…/202611021130-regression-pq-verified/`.

---

## L-65 · ADMIN_HDND tạo được tài khoản mang vai ADMIN_SUPER — không phải bug

**Chốt:** Dev Lead anh Hoàng xác nhận 2026-10-26 · Quyết định `D-31` / `RULE-USER-001`.

Lượt chạy `results/phanquyen/202610071258-d23/` (case `INT02_275`) ghi nhận `ADMIN_HDND` tạo tài khoản gán vai `ADMIN_SUPER` thành công (HTTP 200). Trước đó, theo BA trả lời `Q-MTTQ-154` (ngày 07/10), QA đã log bug L-65 vì mong muốn chỉ tạo tài khoản thuộc khối HĐND.

Tuy nhiên, ngày 2026-10-26, Dev Lead (anh Hoàng) xác nhận việc đổi logic để phân quyền tạo người dùng theo từng khối sẽ ảnh hưởng nhiều phần code. Do đó thống nhất giữ phương án cho phép `ADMIN_HDND` và `ADMIN_UBND` tạo người dùng với toàn bộ vai trò (kể cả `ADMIN_SUPER`), không phân theo khối (`RULE-USER-001`, `D-31`). Hành vi này là **đúng thiết kế**, chuyển L-65 sang không phải lỗi và gỡ khỏi `BUG-LIST.md`.

---

## L-71 · CreateManual cấp tỉnh vào Ủy ban MTTQ — không phải bug (dương tính giả automation)

**Chốt QA:** Phuong, 2026-12-07 · ADO [#9073](https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9073) cần đóng/Removed.

**Triệu chứng lúc log:** CreateManual cấp tỉnh → **Đơn vị đang giữ = Ủy ban MTTQ tỉnh** (không vào Ban dân chủ). Đo với `mttq-tinh` và `ban-tinh`.

**Lý do không phải bug:** Script đo tự chọn option đầu của droplist **Đơn vị xử lý chính** (`PrimaryOrganizationUnitId`). UI mặc định để **trống**; option đầu với tài khoản MTTQ/Ban = «Ủy ban MTTQ…» → POST nhét đơn vị đó → holder = Ủy ban MTTQ. Đó là lỗi **dụng cụ đo**, không phải sản phẩm.

**Đối chứng đúng (07/12, để trống Primary như UI):** CreateManual cấp tỉnh với **mọi** tài khoản R-11 được tạo → holder = **Ban dân chủ MTTQ tỉnh**, step B1:

| Vai | Holder |
|---|---|
| admin / ADMIN_SUPER / ADMIN_HDND / ADMIN_UBND | Ban dân chủ MTTQ tỉnh |
| MTTQ_TINH / BAN_TINH / MTTQ_XA (cấp tỉnh) | Ban dân chủ MTTQ tỉnh |

HĐND / UBND / Sở: AccessDenied CreateManual (đúng R-11). Ban xã: login FAIL (ACCOUNT).

**Nhãn:** Automation Issue. Đã sửa `do-chuoi-role` / `chay-chuoi-role` không tự chọn Primary. Gỡ khỏi `BUG-LIST.md`.

Bằng chứng: `results/phanquyen/202612071404-do-holder-createmanual/` · form mặc định `…/202612071404-do-form-default-createmanual/`.

---

## R-01 đợt 2026-12-02 · Toggle «Công khai kết quả» disabled — không phải bug

**Chốt QA:** Phuong, 2026-12-02 · `D-35`.

**Triệu chứng (lượt rà soát):** Ở `PUBLIC_DONE`, toggle `PetitionResultIsPublicToggle` (`form-switch`) bị `disabled`; POST `SetPetitionResultPublic` HTTP 200 nhưng state vẫn `false` / nhãn «Nội bộ». Ban đầu xếp ứng viên Application Bug.

**Lý do không phải bug:** Phải **công khai hồ sơ trước** mới công khai kết quả được. HTML evidence `detail-public-done.html` lúc đo đang «Không công khai» hồ sơ + tooltip «Cần bật Công khai hồ sơ trước khi công khai kết quả.» — khóa toggle là đúng thiết kế.

**Nhãn:** Testcase Issue / Requirement (thiếu precondition), không Application Bug. **Không log ADO.**

Bằng chứng: `results/ra-soat-toan-bo/2026-12-02-ra-soat-chot2-1796183859043/detail-public-done.html`. Lần sau đo: bật hồ sơ → rồi mới assert kết quả.

---

## L-88 · Import Excel: xã/phường thụ lý «HĐND Phường Thục Phán» bị từ chối — không phải bug

**Chốt QA:** yêu cầu xóa bug ngày 11/12/2026 · ADO [#9207](https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9207) đã chuyển **Done**. Tài khoản không đủ quyền xóa work item.

**Triệu chứng lúc log:** case `TC_IMP_655`, một dòng tình trạng «Mới tiếp nhận», cột xã/phường thụ lý ghi «HĐND Phường Thục Phán». Xem trước báo «Tổng 1 dòng — hợp lệ 0 — lỗi 1». Thông báo «Xã/Phường thụ lý phải là Ủy ban MTTQ (không dùng HĐND/UBND)» và «Chưa có quy trình đã xuất bản: —». Không tạo hồ sơ.

**Lý do không phải bug:** Cột xã/phường thụ lý nhận Ủy ban MTTQ của xã/phường. Hồ sơ «Mới tiếp nhận» chưa giao cho HĐND qua cột này. Việc từ chối HĐND/UBND ở cột đó là hành vi đúng, không giữ là lỗi mở. Đã gỡ khỏi `BUG-LIST.md`.

**Bằng chứng:** `results/import-excel/20261211-W6/TC_IMP_655-xem-truoc.png`

---

## INT04_0000042 · INT04_0000043 · INT04_0000044 · Tiến độ ngoài khoảng hoặc lệch bước vẫn hoàn thành — không phải bug

**Chốt QA:** Trang, 2026-12-11 — hành vi hợp lý, không log bug.

**Triệu chứng lúc chạy:** Đơn vị phối hợp Sở Văn hoá, Thể thao và Du lịch nhập tiến độ rồi bấm Hoàn thành. Request `CompleteAssignment` trả HTTP 302.

- `INT04_0000042`: nhập `-1`, thẻ hiện «Hoàn thành 0%».
- `INT04_0000043`: nhập `101`, thẻ hiện «Hoàn thành 100%».
- `INT04_0000044`: nhập `1.5`, thẻ hiện «Hoàn thành 2%».

Kỳ vọng viết trong case là form không gửi và trình duyệt báo lỗi ràng buộc. Nếu gửi được thì case ghi Failed.

**Lý do không phải bug:** QA chốt hành vi này là hợp lý. Giá trị ngoài khoảng được đưa về biên đang hiện trên thẻ, và giá trị lệch bước được làm tròn rồi vẫn hoàn thành. Không giữ ba case này là lỗi mở.

**Bằng chứng:** `results/hoso/202612111201-hoan-thanh-phoi-hop/shots/INT04_0000042-sau.png` · `…/INT04_0000043-sau.png` · `…/INT04_0000044-sau.png`

---

## L-81 · Import Excel: dòng «Đã giải quyết tại xã/phường» bị từ chối khi thiếu đơn vị xử lý chính — không phải bug

**Chốt QA:** Trang, 2026-12-15 — trả lời «ok» khi được hỏi gỡ L-81 theo D-37. ADO [#9200](https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9200) chưa chuyển trạng thái trong lượt này.

**Triệu chứng lúc log:** `TC_IMP_702`, `TC_IMP_708`, `TC_IMP_363`. Một dòng tình trạng «Đã giải quyết tại xã/phường», cột đơn vị xử lý chính trống. Xem trước báo lỗi «Thiếu đơn vị xử lý chính». Không tạo hồ sơ.

**Lý do không phải bug:** D-37 chốt đơn vị xử lý chính bắt buộc với tình trạng «Đã giải quyết tại xã/phường». Từ chối dòng để trống cột đó là hành vi đúng. Đã gỡ khỏi `BUG-LIST.md`.

**Bằng chứng:** `results/import-excel/20261211-W1-lan3/TC_IMP_702-xem-truoc.png` · `results/import-excel/20261211-716-708-dung-case/TC_IMP_708-xem-truoc.png` · `results/import-excel/20261211-W6/TC_IMP_363-xem-truoc.png` · form CreateManual `results/import-excel/20261215-khao-sat-createmanual-tinhtrang/01-createmanual.png`

---

## L-94 · Import Excel: tình trạng «Đang xử lý tại xã/phường» được gán UBND — không phải bug

**Chốt QA:** Trang, 2026-12-15 — trả lời «ok» khi được hỏi gỡ L-94 theo D-37; trước đó cùng ngày chốt PASS `TC_IMP_362`. ADO [#9241](https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9241) lúc đọc 15/12 vẫn **To Do**, chưa chuyển trạng thái trong lượt này.

**Triệu chứng lúc log:** `TC_IMP_701`. File ghi tình trạng «Đang xử lý tại xã/phường». Sau lưu, hồ sơ `KN-20261211-36E76FD6` có trạng thái `ASSIGNED_UBND` «UBND tiếp nhận/giao xử lý», bước B4. `TC_IMP_362` cùng hiện tượng, hồ sơ `KN-20261211-84D6566E`.

**Lý do không phải bug:** D-37 chốt tình trạng này được để trống đơn vị xử lý chính; hệ thống gán theo cấp/địa bàn. Hồ sơ cấp xã/phường vào UBND xã / B4 khớp luật gán đó. CreateManual ghi cùng tập tình trạng và cùng luật bắt buộc đơn vị. Đã gỡ khỏi `BUG-LIST.md`.

**Bằng chứng:** `results/import-excel/20261211-W7/TC_IMP_701-xem-truoc.png` · `results/import-excel/20261211-W7/TC_IMP_701-luu.png` · `results/import-excel/20261211-W6/TC_IMP_362-xem-truoc.png` · `results/import-excel/20261215-khao-sat-createmanual-tinhtrang/01-createmanual.png`
