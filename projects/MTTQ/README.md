# MTTQ — Hệ thống tiếp nhận và xử lý kiến nghị cử tri (Cao Bằng)

> **Đọc trước khi làm bất cứ việc gì trong dự án này** (`K-04`).
> **README này căn theo hiện trạng tới hết 2026-12-15** (đóng đợt QA import Excel + đối chứng
> CreateManual). Luật nghiệp vụ: khảo sát UAT 2026-08-10 + `decisions.md` (mới nhất `D-37`).
> Case/sheet: `testcases/testcase_MTTQ.xlsx` · kết quả: `results/`.
>
> **Đóng đợt 15/12/2026 — việc đã xong:** Import Excel xác nhận đợt 7→10; đo lại một dòng các
> case còn lại; `TC_IMP_800` bỏ (QA: biên đã đủ); CreateManual đối chứng ngày tương lai đã đo +
> log. **Sổ lỗi còn mở:** `defects/BUG-LIST.md` (gồm L-95 #9258, L-96 #9259; L-80 recheck PASS 3/3
> chờ QA đóng #9199). **Còn BLOCKED import:** `059`, `100`, `812`, `831`, `832`. Prod/CCU 14/12
> chỉ quan sát, không chấm ngưỡng.

Tài liệu `*_V4.md` mô tả một mô hình quy trình **không còn là nhãn trên màn hình**. Thấy hệ thống
chạy khác mô tả thì **hệ thống là căn cứ để viết test**, còn chênh lệch đó phải thành câu hỏi gửi
khách (`decisions.md` D-01).

---

## 0. Hiện trạng đóng đợt (2026-12-15)

### Môi trường đang dùng

| | |
|---|---|
| **UAT** | `https://ubmattran-caobang.ddns.net` — import Excel, CreateManual, recheck L-80 |
| **PROD** | `https://langnghedannoi.caobang.gov.vn` — smoke 10/12 · CCU 5 kịch bản 14/12 (quan sát) |
| **Tài khoản đo** | UAT: `admin` / `QA-AT-*` · PROD: alias `admin_prod` — mật khẩu chỉ trong `account.md` |
| **Mutate** | UAT: tiền tố `QA-AUTOTEST` · PROD: `QA-AUTOTEST-PROD-` / `QA-AUTOTEST-PROD-CCU-` — dọn verify remain=0 |

### Import Excel (chốt 15/12/2026)

| Mục | Trạng thái |
|---|---|
| Xác nhận QA | Đợt 7–10: `results/import-excel/20261214-qa-xac-nhan-dot-7.md` … `20261215-qa-xac-nhan-dot-10.md` |
| Đo lại một dòng | `20261215-mot-dong-con-lai/` + `…-lan2/` (lan1 INVALIDATED một phần vì dựng sai ô trống) |
| Danh sách chờ confirm | **Hết** — `20261211-qa-xac-nhan-con-lai.md` chỉ còn BLOCKED + `TC_IMP_800` bỏ |
| `D-37` | Đơn vị xử lý chính chỉ bắt buộc với «Đã giải quyết tại xã/phường» và «Đã giao sở/ngành»; CreateManual cùng 8 tình trạng như import |
| Bug ngày kết quả | **L-95** import ngày nộp tương lai vẫn lưu — [#9258](https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9258) · **L-93** ngày nộp sớm hơn ngày tiếp nhận — #9215 |
| CreateManual đối chứng | Form **không** có ô «Ngày nộp kết quả»; `submittedAt` = Ngày tiếp nhận. Đặt ReceivedAt=31/12/2026 + tình trạng đã giải quyết → lưu `PUBLIC_DONE` — **L-96** [#9259](https://dev.azure.com/bpn25106/Portal/_sprints/taskboard/Portal%20Team/Sprint%2034-2026%20form%2017-8%20to%2021-8?workitem=9259) · evidence `results/import-excel/20261215-createmanual-ngay-nop-tuong-lai/` |
| L-80 (file >200 MB → 400) | Recheck 14/12 **PASS 3/3** — chờ QA đóng #9199 / regression |
| L-86 (mẫu a-a) | Mẫu tải 15/12 **không còn** a-a trên sheet DanhMuc (`TC_IMP_676` PASS); QA: còn trong danh mục lĩnh vực đang hoạt động → xóa danh mục; L-86 giữ |
| Gỡ không-bug | L-81, L-94 → `not-a-bug.md` (D-37) |

### Prod / hiệu năng (14/12/2026)

| Mục | Trạng thái |
|---|---|
| Smoke prod | `results/lang-nghe-prod/` · kế hoạch `docs/ke-hoach-test-prod-lang-nghe-20261210.md` |
| CCU UAT | `results/lang-nghe-uat-ccu/BAO-CAO-CCU-5-KICH-BAN-UAT-20261214.md` |
| CCU PROD | `results/lang-nghe-prod-ccu/BAO-CAO-CCU-5-KICH-BAN-PROD-20261214.md` — 200 VU × 3 lần; **OBSERVATION** (chưa ngưỡng khách). Tra cứu mã ~70% lỗi (chủ yếu HTTP 429); đăng nhập ~50% `fetch failed` |
| Cleanup prod CCU | Prefix `QA-AUTOTEST-PROD-CCU-` — báo cáo ghi CLEANUP sau lượt |

### Việc còn mở khi đóng đợt

1. Sổ `defects/BUG-LIST.md` — lỗi chưa vá (không liệt kê đủ ở README; mở file).
2. L-80: QA xác nhận đóng #9199 + scope regression nếu cần.
3. Import BLOCKED: `TC_IMP_059`, `100`, `812`, `831`, `832`.
4. `pending/` còn câu hỏi BA/khách (kể cả `Q-MTTQ-184` đề xuất import). Đã chốt thì phải rời pending → `decisions.md`.
5. Câu treo cũ vẫn ghi ⚠ trong các mục dưới (Ban xã Q-182, …) — không tự bịa trả lời.

### Lịch sử đợt trước (giữ truy vết)

- Monkey W2 Lắng nghe 2026-11-04: PASS 14 · FAIL 0 · BLOCKED 1 (CAPTCHA) — `results/lang-nghe-rft/2026-11-04-monkey-w2-ui/REPORT.md`
- Recheck phân quyền / tổng quan / Ban xã 02–03/11 — `results/phanquyen/`, `results/tongquan/`

---

## 1. Hệ thống này làm gì

Cử tri gửi kiến nghị lên chính quyền. Hệ thống theo dõi mỗi kiến nghị từ lúc nhận tới lúc công khai
kết quả trả lời, đi qua tay nhiều cơ quan: **Ban dân chủ** tiếp nhận đầu → **MTTQ** phân loại →
**HĐND** phân loại tiếp → **UBND** giao sở/ngành xử lý → đánh giá kết quả → **công khai** cho dân xem.
Nhánh **Trình Trung ương** vẫn bấm được trên UAT (2026-10-03).

Chạy ở **hai cấp**: tỉnh và xã/phường. Hồ sơ **chuyển được giữa hai cấp** khi vượt thẩm quyền.

Ngoài luồng hồ sơ còn có phân hệ **báo cáo**, **trang công khai** cho người dân, và khối **quản trị**
(danh mục, người dùng, quy trình, thông báo, app).

**Nguồn luật:** `docs/chung/luong-nghiep-vu.md` · `decisions.md`
**Nguồn màn hình đang có case:** sheet «Danh sách module» trong `testcases/testcase_MTTQ.xlsx`

> ⛔ **UAT chứa dữ liệu thật của công dân.** Xem §6 trước khi chạy bất cứ thứ gì.

---

## 2. Vai trò

⚠ **Mô hình phân quyền đã đổi căn bản.** `ROLE_PERMISSION_MATRIX_V4.md` mô tả **10 role code**.
Trên `/admin/Identity/Roles`, đo 2026-09-18 và đối chiếu lại 2026-10-03, hệ đang có **16 vai**:
12 vai của ma trận 2026-08-10, cộng `BAN_DAN_CHU_TINH`, `BAN_DAN_CHU_XA_PHUONG`, `QA`, `admin`.
`INT02_309` Passed với đúng danh sách này. Câu «13 vai chưa chép» (`Q-MTTQ-60`) không còn là hiện trạng.
Quyền thực tế từng vai trò (đọc lại 2026-10-06, 155 quyền): `docs/phanquyen/quyen-thuc-te-UAT-20261006.md`
(+ `.xlsx`). Ảnh chụp 2026-08-10 trong `docs/phanquyen/ma-tran-quyen.md` đã cũ — không dùng làm tiền đề.

Ban và MTTQ là **hai vai, hai hàng đợi** (`D-06` C-08). Quyền CitizenVoice của Ban **trùng** MTTQ cùng
cấp (PQ-09.2: xã 20≡20, tỉnh 21≡21; đo lại 06/10 vẫn trùng toàn bộ). Khác nhau ở bước đang giữ: hồ sơ mới cấp tỉnh mở được bằng
`BAN_DAN_CHU_TINH`, tài khoản `MTTQ_TINH` nhận 404 trên bước đó (PQ-09.4, 2026-09-18).
Đo 2026-10-22: hồ sơ cấp tỉnh tạo bằng `QA-AT-mttq-tinh` vào bước B1 nhưng đơn vị đang giữ là **Ủy ban MTTQ Việt Nam tỉnh Cao Bằng**, không còn là Ban dân chủ (`results/phanquyen/202610221822-recheck-l68/`). Tên bước B1 trên cấu hình QT_TINH vẫn là «Ban dân chủ MTTQ tỉnh tiếp nhận, duyệt, biên soạn».

**Chốt nghiệp vụ & phân quyền mới nhất (2026-10-26, `D-31`..`D-34`):**
- `D-31` (RULE-USER-001): `ADMIN_SUPER`, `ADMIN_HDND`, `ADMIN_UBND` đều được tạo tài khoản với **toàn bộ vai trò**, không phân theo khối (Dev Lead xác nhận; runner tại `testcases/phanquyen/chay-user-rule001.mjs`).
- `D-32` (RULE-PETITION-CANCEL-001): Hồ sơ sau khi «Hủy tiếp nhận» chuyển sang `CANCELLED`, kết thúc luồng, **không có vai trò nào được tiếp nhận lại** (đóng `Q-MTTQ-164`).
- `D-33` & `D-34`: Nghiệm thu phân quyền theo UI — các thao tác không hiển thị nút/menu trên UI và kiểm tra phím Tab (`INT02_385`) chuyển sang `Skipped` trong đợt này.
- Ma trận phân quyền chi tiết: xem `docs/phanquyen/phan-quyen-ma-tran-role.md`.

| Role | Cấp | Việc vai này làm trên hồ sơ |
|---|---|---|
| `ADMIN_SUPER` | hệ thống | thao tác nghiệp vụ đã liệt kê ở `R-06`, cấu hình quy trình |
| `ADMIN_HDND` / `ADMIN_UBND` | quản trị | quản lý tài khoản; khác nhau ở quyền trình Trung ương (`R-16`) |
| `BAN_DAN_CHU_TINH` / `BAN_DAN_CHU_XA_PHUONG` | tỉnh / xã | giữ bước Ban đầu luồng; quyền trùng MTTQ cùng cấp. ⚠ CHƯA CÓ — Q-MTTQ-182 · Ban xã còn vai trò gì sau STT 18 / ObsoleteRoleNames, hay đã bỏ/gộp sang role xã-phường? |
| `MTTQ_TINH` / `MTTQ_XA_PHUONG` | tỉnh / xã | tạo hồ sơ, xử lý từ bước MTTQ khi đơn vị đang giữ |
| `HDND_TINH` / `HDND_XA_PHUONG` | tỉnh / xã | xử lý khi đang giữ; không tạo hồ sơ |
| `UBND_TINH` / `UBND_XA_PHUONG` | tỉnh / xã | xử lý khi đang giữ; không tạo hồ sơ |
| `SO_NGANH_UBND_TINH` | tỉnh | xử lý khi được giao hoặc khi là phối hợp; lập báo cáo |
| `VIEWER_TINH` / `VIEWER_DON_VI` | `VIEWER_TINH` toàn tỉnh · `VIEWER_DON_VI` theo đơn vị được gán | xem, không ghi; xem được Báo cáo, không tự lập (`decisions.md` D-28, Q-MTTQ-146, Q-MTTQ-153; `R-10` sửa 07/10) |
| `admin` / `QA` | hệ thống | hai vai có sẵn trên Identity, ngoài bộ 12 của ma trận |

**Luật quan trọng nhất về quyền:**

> **Quyền thao tác do BƯỚC quy trình quyết định, không do danh sách quyền CitizenVoice.** Đọc màn
> `/admin/Identity/Roles` **không suy ra được** người dùng làm được gì trên hồ sơ.

Đây là **đúng thiết kế**, không phải lỗi (`R-02`, xác nhận 2026-08-10). Ba luật con:

| Mã | Luật |
|---|---|
| `R-02a` | Người được giao xử lý làm được thao tác xử lý — nhưng **chỉ từ bước mình được giao trở đi** |
| `R-02b` | **Không** sửa được phần kết quả xử lý **của người khác** trên cùng hồ sơ |
| `R-02c` | Đơn vị **đồng xử lý** chỉ **cập nhật tiến độ** và **thêm file**. Hết hiệu lực khi **chuyển bước** (`INT-04.6`). **Không** bắt khóa thao tác khi hết hạn ngày (`D-07`, chốt Phuong 2026-09-22) |

**Tài khoản test:** `QA-AT-*`, gồm cả `QA-AT` gắn `BAN_DAN_CHU_TINH` và `BAN_DAN_CHU_XA_PHUONG`.
Mật khẩu ở `automation/tai-khoan/` và `account.md` (đã `.gitignore`, root dự án). Lượt INT-03 còn
dùng `qa_tinh`, `qa_xa`.

**Nguồn:** `results/phanquyen/2026-09-18-pq09-ban/REPORT.md` ·
`results/phanquyen/2026-10-03-int02/het-evidence.json` (`INT02_309`) ·
`docs/chung/luong-nghiep-vu.md` §0.4b

---

## 3. Phạm vi đang chạy

Case đang thực thi nằm trên **`testcases/testcase_MTTQ.xlsx`**: một sheet một màn, cột kết quả ghi
ngược lên Google Sheet khi máy có `SHEET_WEBAPP_URL`. Danh sách màn và URL nằm ở
`testcases/dat-danh-sach-module.mjs`.

**Đối soát sheet «Tổng quan» sau lượt negative 2026-10-04:** 1443 case · Passed 973 · Failed 182 ·
Blocked 173 · Not Run 115 (`results/man-trong/2026-10-04/BATCH-NEGATIVE.md`).

### Cổng dân và tài khoản

| Sheet | Lượt gần nhất | Kết quả |
|---|---|---|
| Dashboard công khai | 2026-10-06, bộ PUB-01 chạy lại đủ (`results/dashboard-cong-khai/2026-10-06-chay-lai-full/`); 2026-10-07 gỡ 3 Blocked cuối (`D-25`, `results/dashboard-cong-khai/202610071003-d20/`, `202610071006-d20/`) | Sheet 07/10 ~10:10: 304 case · Passed 284 · Failed 6 · Blocked 0 · Skipped/Not test 14. Failed: L-43 (`PUB01_195`), L-44 (`121`, `259`), L-45 (`270`), L-62 (`285`), và `PUB01_289` (sheet chưa ghi kết quả chạy lại 06/10 18:50 — Passed). Payload an toàn thông tin và ô ngày lịch gốc theo `D-13`. Hồ sơ «chưa gán đơn vị» không có trên trang công khai (`D-25`) |
| Gửi kiến nghị, Tra cứu hồ sơ, Tin tức, Hướng dẫn sử dụng | 2026-10-04 | Menu 16/16 Passed. Happy control 36/36 Passed. Gửi khi đã đăng nhập 9/9 Passed (tạo `KN-20261004-39DA0649`, tiền tố `QA-AUTOTEST`). Negative gửi 8/8 Passed |
| Đăng ký tài khoản | 2026-10-03, recheck 2026-10-07 | Passed 28 · Failed 2 · Blocked 0 · Skipped 4 |
| Đăng nhập | 2026-10-07 (chạy lại 33 case theo `D-27` lúc 11:17, rồi chấm lại 15 case theo `D-20` lúc 13:44) | Sheet: Passed 92 · Failed 6 · Blocked 0 · Skipped 2 (`D-16`). Màn đăng nhập không phân biệt hoa/thường, không kiểm định dạng email/SĐT, sai thì báo câu chung (`D-20`, thay mục 4–5 của `D-27`). Failed còn: `DN_75` (đã đăng nhập mở lại trang Login vẫn hiện form — bug L-64, ADO #8231) và `DN_54, 56, 59, 62, 63` (SĐT sai định dạng hoặc dạng +84 vẫn đăng nhập được — bug L-47, ADO #8233) |

Form gửi trên Web là **`/gui-phan-anh`**. Luật đang chấm: phải đăng ký/đăng nhập mới gửi được;
ẩn danh chỉ che phía công khai (`D-RFT-92`). Sau đăng nhập, form tự điền họ tên, SĐT, địa chỉ, email;
**SĐT chỉ đọc** (`D-RFT-93`). Lượt 2026-10-04 đã đi đúng các luật này.

Dashboard công khai `PUB-01` (khách không đăng nhập), QA chốt 2026-10-02 (`D-08`, `D-09`): F5 **không**
giữ bộ lọc · Năm 2022 đến 2026 (mặc định 2026) · Tháng «Cả năm» rồi đủ 12 tháng · 10 dòng mỗi trang ·
ô «Từ ngày»/«Đến ngày» không chặn theo khoảng năm. Còn mở `Q-MTTQ-103` (ô ngày có chặn ngày ngoài
2022–2026 không).

### Hồ sơ, tổng quan, phân quyền, quy trình

| Sheet / bộ | Lượt gần nhất | Kết quả |
|---|---|---|
| Dashboard tổng quan | 2026-10-07 (QA duyệt Fail `D-21`, đo lại `results/tongquan/202610071455-d21/`), 166 case `TQ01_*` | Sheet 07/10 15:14: Passed 159 · Failed 3 · Blocked 0 · Skipped 4. Failed đều là bug đã log: `TQ01_058` (L-40, ADO #8219), `TQ01_120` (L-48, #8236), `TQ01_020` (L-49, #8237). Biểu đồ «tiếp nhận theo tháng» tính theo ngày tiếp nhận hay ngày tạo đều được (`D-22`) |
| Hồ sơ kiến nghị (INT-03) | 2026-10-07 (QA duyệt Fail `D-23`, đo lại `results/hoso/202610071544-d23/`), 183 case | Sheet 07/10: Passed 168 · Failed 2 · Blocked 0 · Skipped 13. Failed đều là bug đã log: `INT03_077`, `111` (L-50, ADO #8238) |
| Chi tiết hồ sơ (INT-04) | 2026-10-07 (`D-23`), 25 case | Passed 24 · Failed 1: `INT04_016` (L-51, trùng ADO #8196) |
| Hồ sơ trùng (INT-06) | Chốt 2026-10-02 | Đạt khi popup có «Phát hiện hồ sơ có thông tin gần giống. Kiểm tra trước khi tạo mới.» kèm hồ sơ trùng. Còn mở `Q-MTTQ-102` (phần «Vẫn tạo hồ sơ này»), `Q-MTTQ-103…107`, `Q-MTTQ-38` |
| Hủy hồ sơ nhập sai (INT-07) | 64 case kịch bản (`testcases/huy-ho-so/`) | Chưa chạy đủ bộ. `D-29` (07/10) từng ghi hủy = `CANCELLED` và được tiếp nhận lại; **`D-32` (26/10) thắng**: sau «Hủy tiếp nhận» kết thúc luồng, **không** tiếp nhận lại (đóng `Q-MTTQ-164`). Còn mở `Q-MTTQ-109…112, 114…117` |
| Lắng nghe — Monkey W2 (`LN_261…275`) | 2026-11-04 UI (`_run-monkey-w2-cases.mjs`) · Excel `testcase_lang-nghe_20261104_monkey-w2.xlsx` | **PASS 14 · FAIL 0 · BLOCKED 1** (CAPTCHA LN_263). Seed CreateManual UI → holder Ban tỉnh → «Gửi MTTQ phân loại» tới **Phường Thục Phán** → MTTQ `QA-AT-mttq-phuong-thuc-phan` · soft-delete OK. Ban xã không thấy HS B1 tỉnh (ghi Q-MTTQ-182). Báo cáo: `results/lang-nghe-rft/2026-11-04-monkey-w2-ui/` |
| Import Excel (`TC_IMP_*`) | 2026-12-11…15 · xác nhận QA đợt 7–10 · đo một dòng 15/12 | Chốt đợt 10: còn lại PASS trừ `TC_IMP_348` → L-95; CreateManual ngày tương lai → L-96. Bỏ `TC_IMP_800`. BLOCKED: 059/100/812/831/832. Chi tiết §0 · `results/import-excel/` |
| CCU Lắng nghe (UAT + PROD) | 2026-12-14 · 5 kịch bản × 200 VU × 3 lần | Chỉ **quan sát** (chưa ngưỡng). PROD: lookup ~70% lỗi (429); login ~50% fail. Báo cáo §0 · `results/lang-nghe-prod-ccu/` · `results/lang-nghe-uat-ccu/` |
| phân quyền (INT-02) | Sinh 310 case; chạy 2026-10-03; đối chiếu quyền thực tế 2026-10-06 (`results/phanquyen/2026-10-06-doi-chieu-quyen/`) | Sheet 07/10 (sau lượt D-28 `results/phanquyen/202610071258-d23/`): Passed 286 · Failed 23 · Blocked 1. BA đã trả lời file câu hỏi 06/10 → 82 case đổi kỳ vọng và chạy lại (73 đợt 1 + 9 đợt 2: 7 case hủy, `049`, `117`) (`decisions.md` D-28; luật `docs/phanquyen/nghiep-vu.md`). `INT02_227, 243` Passed theo D-26. `INT02_310` viết lại 07/10: chỉ kiểm Ban dân chủ tạo được hồ sơ (Q-96). Phạm vi dữ liệu của Ban: ⚠ CHƯA CÓ — Q-MTTQ-165. Failed D-28: QA xác nhận bug `275` (L-65), `086, 087` (L-66), `045` (L-67), `100, 102` (L-68) — chỉ ghi BUG-LIST, chưa log ADO; `286, 288` ⚠ CHƯA CÓ — Q-MTTQ-166; `290, 292` ⚠ CHƯA CÓ — Q-MTTQ-167; admin khối đính file câu trả lời ⚠ CHƯA CÓ — Q-MTTQ-168; định dạng / dung lượng / số file của form kết quả ⚠ CHƯA CÓ — Q-MTTQ-169, Q-MTTQ-170, Q-MTTQ-171; sửa kết quả thì file cũ giữ hay thay ⚠ CHƯA CÓ — Q-MTTQ-172; upload có phải quét mã độc không ⚠ CHƯA CÓ — Q-MTTQ-173; Sở còn sửa kết quả sau khi chuyển khỏi B5 không ⚠ CHƯA CÓ — Q-MTTQ-174; file đã «Tải lên» mà không lưu kết quả thì còn không ⚠ CHƯA CÓ — Q-MTTQ-175; xóa mềm hồ sơ có xóa file kết quả không ⚠ CHƯA CÓ — Q-MTTQ-176; ràng buộc số/ngày văn bản ⚠ CHƯA CÓ — Q-MTTQ-177; nhiều file: trùng tên / lô lẫn / thứ tự / tổng dung lượng ⚠ CHƯA CÓ — Q-MTTQ-178 (blueprint bổ sung `testcases/int-02/blueprint_INT02-bo-sung_20261008.md` QA đã duyệt 08/10; `INT02_311–390` đã xuất Excel + Google Sheet tab «phân quyền» 08/10 (361–390: văn bản hồ sơ + nhiều file, blueprint §8), sửa theo luồng upload thật dò 08/10 13:33 (file lên qua hộp thoại «Thêm file đính kèm» → «Tải lên», tách khỏi «Lưu nháp»), chưa chạy; tài khoản `QA-AT-*` đăng nhập được 12/12 từ 08/10) và `107, 109, 135, 138, 154, 169, 185, 201, 217, 233, 252, 253, 259` (cũ). Trước khi chạy batch phân quyền phải kiểm đơn vị của **mọi** tài khoản QA, kể cả quản trị (06/10 ba tài khoản xã mất đơn vị; 07/10 ba tài khoản quản trị mất đơn vị) |
| Quy trình | 2026-10-03 | Đi bằng admin trên UI: 11/11 bước đã bấm đều qua (Ban → HĐND → UBND → sở → đánh giá → công khai, cộng trả lại và Trình Trung ương). Cùng ngày, lượt giao cho đúng vai: 4 qua / 7 fail — tài khoản đơn vị không mở được hồ sơ mà admin mở được |
| Cấu hình quy trình `/admin/WorkflowConfig` | 2026-10-05, 170 case `QT01–QT170` (`testcases/quy-trinh/`) | Lượt chỉ xem: `results/quy-trinh/202610051604/`. Sửa bản nháp được, khôi phục sau từng case (`D-11`, `chay-wfcfg.mjs --sua`). Kỳ vọng ô bắt buộc, khoảng trắng, miền giá trị SLA, trùng nút, rời màn, sửa đồng thời, nhật ký SLA: `D-12`. Cột lưới, bộ 7 cờ hành động (không có «Giao đơn vị phối hợp»), popup nút chuyển bước: `D-15`. Sheet 06/10 16:30: Passed 121 · Failed 24 · Blocked 18 · Skipped 6 · Not test 1. Lane bảo mật, Skipped, QT94 (`D-17`, `D-18`), xuất bản QT140–144 (`D-16` mục 3, tự xuất bản lại nội dung cũ và đọc lại: `chay-wfcfg.mjs --xb`). QA duyệt Fail/Blocked 07/10 (`D-24`): bug L-39, L-42, L-52…L-59 (ADO #8239–#8247, #8249); QT03, QT63, QT141 Skipped; QT51, 145, 161–163 sửa case Passed. Xuất bản + hồ sơ QT148–157: `chay-xb-d24.mjs`, lượt `results/quy-trinh/202610071649-xb/` (QT148–153 Passed, QT154/155/157 PENDING). Còn mở `Q-MTTQ-120` (thêm/xoá bước, ô Màu, dòng QT_HUY), `123`, `126`, `129`, `131`, `138`, `139`, `141` |

Bộ `WF` cũ viết theo dãy bước cố định B1→B8 **không còn là bộ đang chạy**. Case quy trình hiện tại
bám nhãn cấu hình trên `/admin/WorkflowConfig`.

### Màn quản trị còn lại

Ngày 2026-10-04 đã phủ các sheet trước đó trống hoặc chỉ có một case (danh mục, báo cáo, người dùng,
thông báo, Hub, app, cài đặt, nhật ký):

- Happy path mở màn: Thông báo Passed; Nhật ký kiểm tra Failed (vào `/admin/AuditLogs` không mở được màn).
- Lưu / gửi / xóa dữ liệu `QA-AUTOTEST`: 21/21 Passed, đối tượng tạo ra đã xóa hoặc đã ngừng.
- Happy bổ sung: 160/160 Passed.
- Negative bổ sung: Passed 50 · Failed 4 (`QT07`, `KN06`, `AK06`, `ST12` — các màn không có ô chữ để gõ biên).

**Nguồn:** `results/dashboard-cong-khai/` · `results/dang-ky/` · `results/dang-nhap/` ·
`results/hoso/` · `results/phanquyen/2026-10-03-int02/` · `results/quy-trinh/` · `results/man-trong/2026-10-04/`

---

## 4. Luồng nghiệp vụ chính

### 4.1 Việc đã đi được trên UAT ngày 2026-10-03

> ⚠ **Luồng đơn vị đã đổi trên UAT (2026-12-16) — `decisions.md` D-39.** Chuỗi mới (chưa đo lại tên bước):
> **xã** MTTQ xã → HĐND → UBND · **tỉnh** MTTQ xã → Ban dân chủ → HĐND → UBND → sở/ban ngành.
> Còn treo: ⚠ CHƯA CÓ — Q-MTTQ-185 · Q-MTTQ-186 · Q-MTTQ-187 · Q-MTTQ-188 · Q-MTTQ-189.
> Blueprint TC: `testcases/blueprint_luong-moi-phan-quyen_20261216.md`.
> Sơ đồ dưới đây là **lịch sử đo 2026-10-03** — không dùng làm kỳ vọng đợt TC mới.

Sơ đồ 6 bước / 4 bước trong `docs/chung/luong-nghiep-vu.md` vẫn là khung nghiệp vụ. **Nhãn bước trên
màn không còn là «B1…B6».** Hồ sơ tạo mới cấp tỉnh ngày 2026-10-03 rơi vào Ban, không rơi vào MTTQ.

Đường admin đã đi hết trên hồ sơ `KN-20261003-A441AA27` (và hai hồ sơ rẽ nhánh):

```
Tạo mới
  Ban dân chủ MTTQ tỉnh Cao Bằng
  | Ban dân chủ MTTQ tỉnh tiếp nhận, duyệt, biên soạn
  | Mới tiếp nhận
        │  Gửi MTTQ phân loại → Chuyển HĐND tỉnh
        ▼
  HĐND tỉnh Cao Bằng | Phân loại tại HĐND tỉnh | MTTQ đã phân loại
        │  Chuyển UBND tỉnh
        ▼
  UBND tỉnh Cao Bằng | Tiếp nhận và giao xử lý tại UBND tỉnh | HĐND đã phân loại
        │  Giao sở/ngành
        ▼
  Sở Nội vụ | Sở ban ngành thẩm định, xử lý, gửi kết quả | Đang xử lý
        │  Tiếp nhận, ghi tiến độ, Gửi đánh giá
        ▼
  UBND tỉnh Cao Bằng | UBND tỉnh đánh giá kết quả xử lý của sở ban ngành
  | Đang đánh giá kết quả
        │  Nhập kết quả → công khai hồ sơ → công khai kết quả
        │  (`D-35`: phải CK hồ sơ trước mới CK kết quả được)
        ▼
  Khối Kết quả giải quyết có nội dung vừa nhập; lịch sử có cả hai lần công khai

Rẽ nhánh đã bấm cùng ngày
  «Trả kết quả» từ MTTQ  → Công khai kết quả tại MTTQ tỉnh | Đang xử lý
  «Quay lại phân loại MTTQ» / HĐND trả lại → về Phân loại tại MTTQ tỉnh
  «Trình Trung ương» → HĐND tỉnh | Chuyển Trung ương | Theo dõi Trung ương
```

Màn cấu hình quy trình cùng ngày đọc được **10 dòng bước** (`results/hoso/20261003-int04/browser/tom-tat.json`).
Tên bước và số bước lấy từ cấu hình, không lấy từ sơ đồ tài liệu.

### 4.2 Bước ≠ Trạng thái — hai trục độc lập

Hồ sơ có **bước** (vị trí trong quy trình) và **trạng thái** (nhãn trạng thái). Hai thứ khác nhau.
Mỗi bước có thể gán một trạng thái, hoặc không gán.

**8 mã trong tài liệu nghiệp vụ:**

| Mã | Nghĩa |
|---|---|
| `NEW` | Mới tiếp nhận |
| `CLASSIFIED_MTTQ` | MTTQ đã phân loại |
| `CLASSIFIED_HDND` | HĐND đã phân loại |
| `ASSIGNED_UBND` | UBND tiếp nhận / giao xử lý |
| `IN_PROGRESS` | Đang xử lý |
| `PUBLIC_DONE` | Đã xử lý |
| `CANCELLED` | Đã hủy tiếp nhận |
| `CENTRAL_FOLLOWING` | Theo dõi Trung ương |

> **Mọi case khẳng định trạng thái phải ĐỌC trạng thái, không suy từ tên bước.**

⚠ Bộ trạng thái hiện hành có **11** mã (QA chốt 07/10, `D-21`): thêm `AWAITING_EVALUATION` «Đã xử lý,
chờ gửi đánh giá», `WAITING_EVALUATION` «Đang đánh giá kết quả», `PUBLISHED` «Đã công khai kết quả»;
`PUBLIC_DONE` hiện mang nhãn «Đã xử lý, chờ công khai». Danh sách đủ: `testcases/tongquan/tc-data-d21-trang-thai.json`.
Case mới viết theo 11 mã. `INT03_052`, `055`, `056`, `067` đã sửa theo 11 mã (`D-23`).

### 4.3 Phạm vi xem ≠ phạm vi xử lý (`R-01`)

Quy tắc đã được người trả lời chốt 2026-08-10:

> *"Vẫn cho phép xem hồ sơ từ đầu đến cuối nhưng không được xử lý."*

Đơn vị đã từng tham gia hồ sơ **xem được suốt vòng đời**, kể cả sau khi đã chuyển đi. Chỉ **quyền
thao tác** mới mất theo bước.

> ⚠ CHƯA CÓ — Q-MTTQ-119 · người nhập hồ sơ (Ủy ban MTTQ tỉnh) không xem được hồ sơ mình vừa nhập khi hồ sơ
> ở B1 Ban dân chủ (quan sát 2026-10-02).

Thực hiện bằng bộ lọc **«Chế độ xem»** trên màn Hồ sơ kiến nghị:

| Giá trị | Tham số | Hiện gì |
|---|---|---|
| `Đang xử lý` | `AccessMode=Processing` | hồ sơ đơn vị **đang giữ** — **mặc định** |
| `Theo dõi` | `AccessMode=Following` | hồ sơ đơn vị **đã xử lý rồi chuyển đi** |

> ⚠ **Bẫy đã sập một lần:** phép đo đầu chỉ đọc chế độ **mặc định** rồi kết luận *"đơn vị mất quyền
> xem"* — sai. **Mọi case đo phạm vi dữ liệu phải duyệt cả hai chế độ xem.**

Sau khi gán đơn vị (2026-10-03): `QA-AT-mttq-tinh` thấy Đang xử lý 15 và Theo dõi 20;
`QA-AT-mttq-xa-a` thấy Đang xử lý 3 và Theo dõi 2. Trước khi gán, cả hai đều `totalCount=0`.

### 4.4 Luồng báo cáo

`Gửi → chọn Đơn vị nhận → click ngoài dropdown → Gửi → **Đồng ý**`

Step trong TC là **danh sách kiểm tối thiểu**, không phải kịch bản đầy đủ (`decisions.md` D-04).
Đăng báo cáo **cần HĐND phê duyệt** — không phải publish-on-submit (`D-02`).

### 4.5 Khái niệm dễ sót

| Khái niệm | Việc cần nhớ lúc này |
|---|---|
| **Đơn vị phối hợp** | Chỉ cập nhật tiến độ và thêm file. Hết khi chuyển bước, không hết theo ngày (`D-07`) |
| **Cập nhật trong bước** | Máy trạng thái con trong một bước. Lượt UI 2026-10-03 ghi được tiến độ 40% |
| **Phiên bản quy trình** | Hồ sơ đang chạy bám bản đã xuất, không bám bản nháp |
| **SLA theo bước** | Có cờ bật/tắt từng bước trên màn cấu hình. Công thức hạn vẫn chưa chốt (`Q-SLA` trong blueprint INT-04) |
| **Xóa mềm hồ sơ** | Hồ sơ xóa vẫn còn — kiểm không lọt ra trang công khai |
| **Đăng ký** | `/admin/Account/Register` sống. Form không có CCCD, eKYC, ngày sinh, ảnh đại diện (đo 2026-10-03). Có bước OTP |
| **Đổi mật khẩu** | Bộ `testcases/doi-mat-khau/` (`DMK_*`). Fixture buộc đổi MK lần đầu vẫn chưa có (`Q-MTTQ-100`) |

Mật khẩu form đăng ký, đọc được ngày 2026-10-03 (`DK_25`, Passed khi recheck 2026-10-07: nhãn «Độ mạnh» chỉ hiện lúc gõ, mất sau khi gửi form):
ít nhất 6 ký tự, một chữ thường, một chữ hoa, một ký tự không phải chữ và số. `Q-MTTQ-66` chưa được
BA ký thành luật riêng — dùng câu thông báo trên form, đừng bịa thêm ngưỡng.

**Nguồn:** `docs/chung/luong-nghiep-vu.md` · `results/quy-trinh/20261003-ui/ket-qua.json`

---

## 5. Từ vựng nghiệp vụ

| Thuật ngữ | Nghĩa trong hệ thống này | Hay bị nhầm với |
|---|---|---|
| **Kiến nghị / Hồ sơ** | một đề đạt của cử tri, có mã `KN-<ngày>-<hash>` | *Báo cáo* — văn bản tổng hợp nhiều kiến nghị |
| **Bước** | vị trí trong quy trình; tên do cấu hình sinh | *Trạng thái* — hai trục **độc lập** |
| **Trạng thái** | nhãn trạng thái trên hồ sơ | *Bước* |
| **Chế độ xem** | bộ lọc `Đang xử lý` / `Theo dõi` | *quyền xem* — chế độ xem chỉ là bộ lọc |
| **Chuyển quy trình (Move)** | hồ sơ nhảy giữa cấp xã và cấp tỉnh | *chuyển bước* — đi tiếp trong cùng quy trình |
| **Đồng xử lý / phối hợp** | đơn vị được kéo vào hỗ trợ, quyền hạn chế (`R-02c`) | *được giao xử lý* — quyền đầy đủ từ bước được giao |
| **Xóa mềm** | hồ sơ vẫn còn trong DB, ẩn khỏi danh sách | *xóa* — mất hẳn |
| **Thu hồi** (báo cáo) | rút lại báo cáo đã gửi | *xóa báo cáo* |
| **Đơn vị xử lý chính** | mỗi bước có **đúng một**: MTTQ · HĐND · UBND · Sở/ngành · Ban · hoặc xử lý chính của bước trước | checkbox nhiều lựa chọn |

---

## 6. Môi trường

| | |
|---|---|
| **BASE_URL (UAT)** | `https://ubmattran-caobang.ddns.net/` (**UAT**) — môi trường chạy case hàng ngày |
| **BASE_URL (PROD)** | `https://langnghedannoi.caobang.gov.vn/` (**prod**) — đợt smoke 2026-12-10; kế hoạch `docs/ke-hoach-test-prod-lang-nghe-20261210.md` |
| **Hệ khác** | Hai host: UAT (`ubmattran-caobang.ddns.net`) và PROD (`langnghedannoi.caobang.gov.vn`). App và `.env.development` historically trỏ UAT. `Q-MTTQ-61` còn mở |
| **Form gửi trên Web** | `/gui-phan-anh` đang sống và là form các case `GK_*` đang chạy. `D-RFT-92`, `D-RFT-93`. Form vẫn còn «Mã xác minh», lệch `D-06` (`Q-MTTQ-118` còn mở) |
| **Cổng mới tách khỏi form này** | `Q-MTTQ-77` chưa đóng hết |
| **App di động** | `caobang.langnghedannoi` v1.0.2, cùng host UAT. Phạm vi app theo `D-RFT-84` chỉ là phía dân. Luồng app còn lệch luật Web (`Q-MTTQ-82` chưa đóng) |
| Tài khoản | `account.md` (root dự án) · `automation/tai-khoan/tai-khoan.json` · prod: alias `admin_prod` |
| **Được mutate dữ liệu** | UAT: Có — chỉ `QA-AUTOTEST`. PROD: Có — chỉ `QA-AUTOTEST-PROD-`, cleanup verify sạch bắt buộc trước khi báo xong |
| **Có dữ liệu thật của người dùng** | **Có** (cả UAT và PROD) |

> ⛔ **UAT chứa dữ liệu thật của công dân.**
> - **Không** chạy lane `security` — ngoại lệ: payload ô tìm/ô mã/URL công khai của PUB-01 (`D-13`) 9 case bảo mật của Đăng nhập (`D-14`), 10 case bảo mật của Quy trình (`D-16`)
> - **Không** chạy case tải nặng
> - Che dữ liệu cá nhân **trước khi** ghi ra đĩa; dùng alias trong mọi file kết quả (`D-04`)
> - Hồ sơ thật `KN-20260806-28235FF0` — **chỉ đọc, không mutate**
> - Mọi đối tượng tạo ra phải mang tiền tố `QA-AUTOTEST`

> ⛔ **PROD (`langnghedannoi.caobang.gov.vn`) — khách đang dùng.**
> - **Không** chạy lane `security` độc hại · không tải nặng · không quét OData/IDOR rộng
> - Chỉ mutate bản ghi tiền tố `QA-AUTOTEST-PROD-`; **không** đụng hồ sơ công dân
> - Kết thúc đợt: soft-delete → list thường = 0 → tick «đã xoá/thu hồi» + Lọc → sweeper → sót = `CLEANUP_FAILED`
> - Fingerprint mọi báo cáo: URL prod · thời điểm · alias (`E-02`)
> - Chi tiết đợt: `docs/ke-hoach-test-prod-lang-nghe-20261210.md` · kết quả: `results/lang-nghe-prod/`

Số liệu snapshot **2026-08-06** (638 hồ sơ, 633 quá hạn) nằm ở `docs/chung/moi-truong.md` và **không
còn là số hiện thời**. Lượt 2026-10-03, admin đọc danh sách hồ sơ ra `totalCount=1400`. Case khẳng
định tuyệt đối phải đọc lại giá trị trong chính bước kiểm tra. Đừng chép 638 hay 1400 sang file khác
rồi dùng làm mốc cứng.

Chặn chạy nhầm hệ (UAT): `MTTQ_TARGET_DU_KIEN=https://ubmattran-caobang.ddns.net/`
Chặn chạy nhầm hệ (PROD đợt này): `MTTQ_TARGET_DU_KIEN=https://langnghedannoi.caobang.gov.vn/`

---

## 7. Fixture giữ lâu (`D-01`)

Cờ dọn: `node automation/qa/engine/cleanup-rpt.js --confirm` (nhóm báo cáo) ·
`automation/phanquyen/cleanup.js` (nhóm phân quyền; **mặc định bỏ qua** `keep:true`).

> Báo cáo **đã đọc/hoàn thành** API trả 403 khi dọn — ghi `stuck`, **không giả vờ đã sạch**.

### `flow-keep-20260917` — hồ sơ xuyên luồng Ban→MTTQ→HĐND→UBND

| | |
|---|---|
| **Tiền tố** | `QA-AUTOTEST-FLOW-KEEP-` |
| **Giữ để làm gì** | QA kiểm tay thông luồng cấp xã + tỉnh, đủ 9 đối tượng |
| **Ai chịu trách nhiệm** | Phuong (QA) — yêu cầu SKIP_CLEANUP 2026-09-17 |
| **Cờ dọn riêng** | `node automation/phanquyen/cleanup.js --confirm --what=petitions --include-keep` |
| **Lịch quét** | 14 ngày kể từ 2026-09-17, tức khoảng 2026-10-01. **Tới 2026-10-04 chưa có biên bản dọn.** Coi là còn sống cho đến khi QA xác nhận đã kiểm xong |
| **Inventory** | `results/lang-nghe-rft/2026-09-17-flow-keep/INVENTORY.md` |
| **Script tạo** | `testcases/_seed-flow-keep-all-audiences.mjs` |
| **Ghi chú 06/10** | Lượt đối chiếu quyền 06/10 thấy 27 hồ sơ KEEP trong sổ đã bị xoá trên UAT (không do lượt nào của QA ghi biên bản). Chờ QA xác nhận rồi gỡ mục fixture này |

### `QA-AUTOTEST` tài khoản đơn vị phối hợp — fixture của đợt hoàn thành phối hợp

| | |
|---|---|
| **Tiền tố** | `QA-AUTOTEST-PH-` |
| **Giữ để làm gì** | Đăng nhập đúng đơn vị phối hợp khi đơn vị đó chưa có tài khoản, trong đợt kiểm Hoàn thành phối hợp trên UAT |
| **Ai chịu trách nhiệm** | Trang |
| **Cờ dọn riêng** | Xóa tài khoản có tên bắt đầu bằng `QA-AUTOTEST-PH-` sau khi đợt chạy kết thúc |
| **Lịch quét** | Quét khi kết thúc đợt chạy, và quét lại sau 14 ngày nếu đợt chưa kết thúc |

### `dan_moi` chưa phải fixture giữ lâu

`LN_76` cần một tài khoản luôn rỗng. Tài khoản đó chỉ thành fixture khi có đủ 4 điều kiện của `D-01`.
Hiện vẫn thiếu script cleanup trong `testcases/lang-nghe/` và thiếu lịch quét. `LN_76` tạo tài khoản
ngay trong case rồi dọn sau case. Đừng để một tài khoản rỗng trên UAT rồi gọi là fixture.

---

## 8. Bộ tài liệu và chỗ đặt case

| File | Nội dung |
|---|---|
| `decisions.md` | nghiệp vụ đã chốt — **đọc cùng README** |
| `not-a-bug.md` | FAIL đã kết luận không phải lỗi sản phẩm |
| `pending/` | câu hỏi chưa ai chốt. ⚠ CHƯA CÓ — Q-MTTQ-184 (đề xuất import Excel; một phần đã chốt qua D-37 / đợt 10 — xem `pending/README.md`) |
| `defects/BUG-LIST.md` | sổ lỗi còn mở — đối chiếu lại **2026-12-15** (L-95 #9258, L-96 #9259 mới) |
| `docs/` | tài liệu khách gửi — **chỉ đọc**, trừ `docs/update/` do QA ghi |
| `docs/chung/moi-truong.md` | snapshot số liệu. Bản trong file vẫn là mốc 2026-08-06 |
| `docs/chung/luong-nghiep-vu.md` | luật `R-01`…`R-16` và khung hai cấp |
| `testcases/testcase_MTTQ.xlsx` | **danh sách case đang chạy**, một sheet một màn |
| `testcases/int-02/` · `testcases/hoso/` · `testcases/tongquan/` · `testcases/quy-trinh/` · `testcases/dashboard-cong-khai/` · `testcases/dang-ky/` · `testcases/dang-nhap/` | script chạy và blueprint của đợt 2026-10-02 → 2026-10-04 |
| `testcases/lang-nghe/` | bộ «Lắng nghe dân nói» và RFT (`LN_171`…`LN_204` + Monkey W2 `LN_261…275` / `testcase_lang-nghe_20261104_monkey-w2.xlsx`). App không thuộc đợt RFT (`D-RFT-84`) |
| `testcases/_run-monkey-w2-cases.mjs` | runner UI Playwright Monkey W2 (seed EJ2 · Ban · chuyển MTTQ · cleanup soft-delete) |

`docs/danh-sach-chuc-nang-CHINH-THUC.xlsx` là bản phạm vi chính thức (`D-03`). File
`docs/KHONG-DUNG-danh-sach-chuc-nang-THAM-KHAO-V4.xlsx` giữ để đối chiếu, không dùng để sinh case.

Engine JS cũ (`automation/qa/engine/`, `automation/phanquyen/`, `automation/qa/playwright-pub/`)
vẫn chạy được các case `PQ-*` / `PUB-*` / `INT-*` đời trước. Case sinh từ 2026-10-02 trở đi chạy
bằng script `.mjs` trong `testcases/`, ghi kết quả vào xlsx và `results/`.

**Playwright POM (gen-test-script):** sau khi có `features/{feature}/auto-testcase.json`, sinh suite
bền vào `automation/playwright/` (khai báo `playwright.root` trong `testproject.yml`). Lệnh:
`/gen-test-script MTTQ {feature}` hoặc theo wave `/gen-test-script MTTQ --wave=W0` …
Kế hoạch full dự án: `automation/playwright/WAVES.md` (W0→W9, chỉ main-path). Không trộn với `playwright-pub`.

---

## 9. Defect — nguồn sự thật (`H-04`)

**`defects/BUG-LIST.md` là sổ gốc** (đối chiếu lại **2026-12-15**). ADO: org `bpn25106`, project **Portal**,
team `Portal Team`. Ghi file trước, log ADO sau. Lỗi đã vá thì xoá khỏi file.

Sổ còn nhiều mục từ L-13 trở đi (phân quyền, quy trình, import, CreateManual…). **Không** liệt kê
đủ ở đây — mở `defects/BUG-LIST.md`.

**Mốc gần (12/2026):**
- L-95 #9258 — Import: ngày nộp kết quả tương lai vẫn lưu (`TC_IMP_348`)
- L-96 #9259 — CreateManual: đã giải quyết + ngày tiếp nhận tương lai vẫn lưu
- L-93 #9215 — Import: ngày nộp sớm hơn ngày tiếp nhận vẫn lưu
- L-80 #9199 — file >200 MB; recheck 14/12 PASS 3/3, chờ QA đóng
- L-81 / L-94 — đã gỡ, ghi `not-a-bug.md` (D-37)

Đọc `docs/Tài liệu hướng dẫn đánh giá Severity.docx` trước khi đánh mức severity.

---

## 10. Chạy

```bash
node shared/measurement-integrity/selftest.js         # bắt buộc trước mỗi batch

# Đợt đang chạy — đứng tại projects/MTTQ/testcases
node dang-nhap/chay-dang-nhap.mjs
node dang-ky/chay-dang-ky.mjs
node dashboard-cong-khai/run-menu-cong-khai.mjs
node dashboard-cong-khai/run-happy-component.mjs
node dashboard-cong-khai/run-gui-dang-nhap.mjs
node dashboard-cong-khai/run-gui-negative.mjs
node tongquan/chay-home.mjs
node hoso/chay-int03.mjs
node hoso/chay-int04.mjs
node int-02/chay-va-ghi.mjs
node quy-trinh/chay-wf-ui.mjs
node run-man-trong.mjs
node run-luu-gui.mjs
node bo-sung-happy.mjs
node bo-sung-negative.mjs

# Bộ engine cũ
cd projects/MTTQ/automation/qa/engine && node run-cases.js
cd projects/MTTQ/automation/phanquyen && node run-cases.js
node automation/qa/engine/cleanup-rpt.js --confirm
```

> Chạy một id để soi nhanh **không** thay cho một lượt đã ghi ở `results/`. Sửa một chỗ có thể làm
> hỏng chỗ khác. Khi báo «đã chạy», trỏ tới file `BATCH-REPORT.md` hoặc `ket-qua.json` của đúng ngày.

---

## 11. Ràng buộc riêng

- **Dữ liệu thật của công dân** — xem §6.
- **Bước ≠ trạng thái.** Case khẳng định trạng thái phải **đọc** trạng thái.
- **Dropdown trạng thái trên UAT rộng hơn 8 mã trong tài liệu.** Đo lại trước khi chấm đúng/sai danh sách.
- **Đo phạm vi dữ liệu phải duyệt cả hai «Chế độ xem».**
- **Quyền thao tác do bước quyết định.** Đọc `/admin/Identity/Roles` không suy ra thao tác trên hồ sơ.
- **Nhãn bước lấy từ cấu hình đang xuất bản.** Hồ sơ mới cấp tỉnh, đo 2026-10-03, vào Ban dân chủ trước.
- **Tài liệu `*_V4.md` không phải kỳ vọng test** cho quy trình và phân quyền.
- **Dùng `danh-sach-chuc-nang-CHINH-THUC.xlsx`**, không dùng bản `KHONG-DUNG-*` (`D-03`).
- **Case từ 2026-10-02 nằm trên `testcase_MTTQ.xlsx`**, không nằm trong bộ `WF` 41 case cũ.
- **App di động không suy ra từ luật Web.** `Q-MTTQ-82` còn mở.
