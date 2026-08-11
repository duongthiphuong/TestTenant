# MTTQ Cao Bằng — "Lắng nghe dân nói"

Cổng tiếp nhận phản ánh/kiến nghị của công dân, UAT tại `https://ubmattran-caobang.ddns.net/`.

> ## ⚠ Hai điều phải biết trước khi chạm vào bất cứ thứ gì
>
> 1. **UAT chứa dữ liệu thật của công dân** (~640 hồ sơ), và hệ thống đẩy hồ sơ lên **cổng công khai
>    thật**. Mọi dữ liệu test phải mang tiền tố `QA-AUTOTEST` (hồ sơ) hoặc `QA-AT-` (tài khoản), và
>    **phải dọn** khi kết thúc đợt.
> 2. **Luồng nghiệp vụ đã đổi căn bản ngày 2026-08-10.** Mọi tài liệu trong `docs/` mô tả luồng cũ —
>    **không còn đúng**. Xem §0.4 của `testcase/CASE-LIST-pub-int-rpt.md`.

---

## Hai tầng: kịch bản (người đọc) và code (máy chạy)

Chỗ hay gây nhầm nhất trong kho này: **testcase là văn bản, không phải code.** Có 2 tầng tách biệt,
nối với nhau bằng **ID case** (vd `PQ-03.1`, `INT-03.2`) — không nằm chung 1 file:

```
Tầng 1 — KỊCH BẢN (Markdown, người viết/đọc)      Tầng 2 — CODE (JS, máy chạy)
─────────────────────────────────────────────      ──────────────────────────────
testcase/CASE-LIST-pub-int-rpt.md            ──┐
  (mô tả bằng lời: PUB-xx, INT-xx, RPT-xx)      │
                                                 ├──►  qa/engine/cases.js
phanquyen/testcase.md                           │       (hàm run() cho từng ID —
  (mô tả bằng lời: PQ-01 … PQ-06)              ──┘        gọi hệ thống thật, so kỳ vọng)
                                                            │
                                                            ▼
                                                   qa/engine/run-cases.js
                                                     (chạy toàn bộ cases.js)
                                                            │
                                                            ▼
                                          results/caobang/RESULT-*.md · phanquyen/ket-qua/RESULT-*.md
                                                     (bằng chứng đã chạy)
```

**Không phải case nào trong Tầng 1 cũng có code ở Tầng 2.** Viết kịch bản xong không có nghĩa đã tự
động hoá — phải tự tay viết thêm hàm trong `cases.js` thì `run-cases.js` mới chạy được case đó. Case
chưa có code thì phải test tay theo đúng bước ghi trong Tầng 1. Muốn biết case nào đã có code, case
nào chưa: xem bảng coverage ở `phanquyen/nghiep-vu.md` mục 5 (cho nhóm PQ).

---

## Bố cục

```
docs/         tài liệu khách gửi — CHỈ ĐỌC, không sửa
testcase/
  CASE-LIST-pub-int-rpt.md      ★ NGUỒN CHUẨN của test case nhóm PUB · INT · RPT (nhóm PQ đã chuyển sang phanquyen/)
phanquyen/    ★ MỌI THỨ về kiểm phân quyền (PQ) gom về một chỗ — nghiệp vụ, tài khoản, testcase, kết quả
qa/
  runner/              ★ bộ script đang dùng (HTTP thuần, không cần browser)
  playwright-pub/      bộ Playwright cho phân hệ PUB (cổng công khai)
results/caobang/       báo cáo giao khách của nhóm PUB · INT · RPT (báo cáo PQ nằm ở phanquyen/ket-qua/)
```

`MTTQ/` **không có** thư mục `prompts/` như `Portal/` và `Lumina/` — test case của dự án này nằm ở
`testcase/` (và `phanquyen/` riêng cho nhóm PQ) vì đó là bộ đang dùng chính, không phải prompt viết
tay thế hệ trước.

---

## Từng thứ là gì

### `testcase/CASE-LIST-pub-int-rpt.md` — nguồn chuẩn

Bộ test case đang dùng. Cấu trúc:

| Phần | Nội dung | Trạng thái |
|---|---|---|
| §0.1–0.3 | quy ước · dữ liệu môi trường · fixture | dùng được, trừ chỗ §0.4 nói là đã lỗi thời |
| §0.4 | **luồng nghiệp vụ đã đổi những gì** (2026-08-10) | đọc trước tiên |
| §0.4b | **quy tắc nghiệp vụ đã chốt** `R-01`, `R-02a/b/c` | kỳ vọng chuẩn để chấm đúng/sai |
| §0.5 | **ma trận quyền thật** 13 vai trò × 63 quyền | căn cứ cho mọi case phân quyền |
| PART 1 | phân hệ `PUB` — 54 case | **chưa rà lại** theo luồng mới |
| PART 2 | `INT` (hồ sơ) · `RPT` (báo cáo) · `PQ` (phân quyền — nay ở `phanquyen/testcase.md`) — 61 case | mới viết 2026-08-10 |

Dự kiến 220 case, **đã viết 115**. Chưa viết: `WF` (quy trình — phải viết lại toàn bộ theo cấu hình
động), `TA`, `SYS`, `SEC`, `PERF`, `CLN`, `EXT`.

### `qa/engine/` — bộ script đang dùng

HTTP thuần, Node ≥ 18, không phụ thuộc gói ngoài, **không cần browser**. Một lượt toàn bộ case ~1 phút.

| Tệp | Việc | Có mutate? |
|---|---|---|
| `cases.js` | ★ định nghĩa case — ID khớp `CASE-LIST-pub-int-rpt.md`/`phanquyen/testcase.md`, kỳ vọng, hàm kiểm | **không** |
| `run-cases.js` | ★ chạy case → báo cáo vào `results/caobang/RESULT-<ngày>.md` | **không** |
| `../../phanquyen/tai-khoan.json` | danh sách tài khoản fixture (không chứa mật khẩu) | — |
| `fixture-accounts.js` | dựng tài khoản theo vai trò × đơn vị | có — `MTTQ_ALLOW_CREATE=1` |
| `fixture-petitions.js` | tạo hồ sơ test `QA-AUTOTEST` | có — `MTTQ_ALLOW_CREATE=1` |
| `fixture-advance.js` | đẩy hồ sơ qua các bước để có fixture đúng trạng thái | có — `MTTQ_ALLOW_ADVANCE=1` |
| `cleanup.js` | xoá hồ sơ + tài khoản test | có — cần `--confirm` |

Chi tiết cách chạy và ba luật chấm (PASS phải có bằng chứng · thiếu tiền điều kiện là BLOCKED · lỗi
script là BLOCKED chứ không FAIL): `qa/engine/README.md`.

### `phanquyen/` — mọi thứ về kiểm phân quyền, gom một chỗ

Trước đây rải rác giữa `testcase/PROMPT-kiem-phan-quyen.md`, `qa/engine/accounts.json` (tên cũ của
`phanquyen/tai-khoan.json`) và `results/caobang/`. Nay gom về `phanquyen/`:

| Tệp | Nội dung |
|---|---|
| `nghiep-vu.md` | quy tắc nghiệp vụ đã chốt (`R-01`…`R-12`), bảng kỳ vọng cần khách điền, cách chạy, luật chấm, bảng coverage (case nào đã tự động) |
| `tai-khoan.json` | danh sách tài khoản fixture đã tạo để test quyền (không chứa mật khẩu) — `qa/engine/run-cases.js` đọc trực tiếp từ đây |
| `testcase.md` | test case nhóm `PQ-01`…`PQ-06`, tách từ `testcase/CASE-LIST-pub-int-rpt.md` |
| `ket-qua/` | `RESULT-<ngày>.md` (kết quả chạy) và `BUG-LIST-<ngày>.md` (lỗi để log) của các đợt kiểm phân quyền |

Đọc `nghiep-vu.md` trước — ai thấy màn gì · ai thấy hồ sơ nào · ai làm được gì, và bảng kỳ vọng
chưa điền thì case màn hình phải ghi `BLOCKED`, không lấy hiện trạng làm kỳ vọng.

### `qa/playwright-pub/` — bộ PUB

54 case phân hệ công khai (`PUB-01…PUB-06`) viết bằng Playwright, có từ đợt 2026-08-06.
**Cảnh báo:** một số test tham chiếu tên bước cũ nên sẽ gãy sau thay đổi 2026-08-10 — cần rà lại.

### `results/caobang/` — báo cáo giao khách (nhóm PUB · INT · RPT)

| Tệp | Nội dung |
|---|---|
| `RESULT-<ngày>.md` | **kết quả chạy case** — `run-cases.js` ghi thẳng vào đây, được commit làm bằng chứng đợt test |

> Báo cáo và bug-list của nhóm **PQ (phân quyền)** nằm ở `phanquyen/ket-qua/`, không ở đây.

Chỉ **dữ liệu thô `.json`** của lượt chạy nằm ở `qa/engine/results/` và bị `.gitignore`. Báo cáo `.md`
luôn được commit — báo cáo một lượt chạy là bằng chứng tại một thời điểm, hệ thống đổi thì chạy lại ra
kết quả khác, không tái tạo được.

---

## Chạy nhanh

```bash
cd MTTQ/qa/engine
export MTTQ_ADMIN_PASS='...'      # lấy từ ../account.md (đã .gitignore)
export MTTQ_QA_PASS='...'         # mật khẩu chung các tài khoản QA-AT-*

node run-cases.js                 # toàn bộ case — an toàn, chỉ đọc
node run-cases.js --id=PQ-05      # riêng nhóm quản trị
```

PowerShell dùng `$env:MTTQ_ADMIN_PASS='...'`.

---

## Đang còn dở

| Việc | Chặn ở đâu |
|---|---|
| **Bảng kỳ vọng màn hình theo vai trò** | chờ khách điền §2 của `phanquyen/nghiep-vu.md` — chưa có thì case màn hình `BLOCKED` |
| `VIEWER_TINH` vs `VIEWER_DON_VI` | chờ khách chốt phạm vi từng loại |
| Sở/ngành có được tạo hồ sơ / lập báo cáo không | chờ khách chốt |
| Phân hệ `WF` | chưa viết case — phải viết lại theo cấu hình quy trình động |
| Rà lại `PUB` 54 case | tên bước cũ đã biến mất |
| Case cần thao tác ghi (`R-02a`, `R-02b`, `R-02c`) | chạy riêng có kiểm soát, chưa đưa vào bộ tự động |
| **Dọn 21 tài khoản + 2 hồ sơ test** | đang giữ để chạy tiếp — **phải xoá khi kết thúc đợt** |
