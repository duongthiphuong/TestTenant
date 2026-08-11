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
testcase/CASE-LIST-pub-int-rpt.md            ────►  qa/engine/cases.js ──► run-cases.js
  (mô tả bằng lời: PUB-xx, INT-xx, RPT-xx)            (3 case INT)           │
                                                                            ▼
                                                             results/caobang/RESULT.md

phanquyen/testcase/testcase.md               ────►  phanquyen/script/cases/  ──► run-cases.js
  (mô tả bằng lời: PQ-01 … PQ-06, 30 case)            (21 case PQ)                  │
                                                                                    ▼
                                                                  phanquyen/ket-qua/RESULT.md
```

**Không phải case nào trong Tầng 1 cũng có code ở Tầng 2.** Viết kịch bản xong không có nghĩa đã tự
động hoá — phải tự tay viết thêm hàm trong `cases/` thì `run-cases.js` mới chạy được case đó. Case
chưa có code thì phải test tay theo đúng bước ghi trong Tầng 1. Muốn biết case nào đã có code, case
nào chưa: bảng coverage ở `phanquyen/tai-lieu/nghiep-vu.md` §5, và sheet **"Doi chieu code"** của
`phanquyen/testcase/PQ-testcase.xlsx` (đối chiếu từng ID).

---

## Bố cục

```
docs/         tài liệu khách gửi — CHỈ ĐỌC, không sửa
testcase/
  CASE-LIST-pub-int-rpt.md      ★ NGUỒN CHUẨN của test case nhóm PUB · INT · RPT
phanquyen/    ★ MỌI THỨ về kiểm phân quyền (PQ) gom về một chỗ:
  tai-lieu/     nghiệp vụ (R-01…R-13) · ma trận quyền 13 vai trò × 63 quyền
  tai-khoan/    tài khoản fixture (json, được commit) · sổ mật khẩu (bản mẫu)
  testcase/     30 case PQ dạng .md + script xuất ra Excel 8 cột
  script/       code chạy case PQ + fixture + dọn dẹp (bản DUY NHẤT của fixture/cleanup)
  ket-qua/      RESULT.md (kết quả chạy) · BUG-LIST.md (lỗi còn lại)
qa/
  engine/              bộ script nhóm INT/RPT (HTTP thuần, không cần browser)
  playwright-pub/      bộ Playwright cho phân hệ PUB (cổng công khai)
results/caobang/       báo cáo giao khách của nhóm PUB · INT · RPT (báo cáo PQ ở phanquyen/ket-qua/)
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
| §0.5 | ma trận quyền thật — **đã chuyển sang `phanquyen/tai-lieu/ma-tran-quyen.md`** | căn cứ cho mọi case phân quyền |
| PART 1 | phân hệ `PUB` — 54 case | **chưa rà lại** theo luồng mới |
| PART 2 | `INT` (hồ sơ) · `RPT` (báo cáo) · `PQ` (phân quyền — nay ở `phanquyen/testcase/`) — 61 case | mới viết 2026-08-10 |

Dự kiến 220 case, **đã viết 115**. Chưa viết: `WF` (quy trình — phải viết lại toàn bộ theo cấu hình
động), `TA`, `SYS`, `SEC`, `PERF`, `CLN`, `EXT`.

### `phanquyen/` — mọi thứ về kiểm phân quyền, gom một chỗ

Trước đây rải rác giữa `testcase/`, `qa/engine/` và `results/caobang/`. Nay gom cả về `phanquyen/`:

| Thư mục | Nội dung |
|---|---|
| `tai-lieu/nghiep-vu.md` | ★ **đọc đầu tiên** — quy tắc đã chốt (`R-01`…`R-13`), bảng kỳ vọng, luật chấm, bảng coverage |
| `tai-lieu/ma-tran-quyen.md` | ma trận quyền thật 13 vai trò × 63 quyền (chính là §0.5 cũ của CASE-LIST) |
| `tai-khoan/tai-khoan.json` | 19 tài khoản fixture — ai vai trò gì, đơn vị nào. **Không** chứa mật khẩu, được commit |
| `tai-khoan/mat-khau.example.md` | bản mẫu sổ mật khẩu; bản thật `mat-khau.md` đã `.gitignore` |
| `testcase/testcase.md` | ★ nguồn chuẩn — 30 case `PQ-01`…`PQ-06` mô tả bằng lời |
| `testcase/xuat-testcase-excel.js` | sinh `PQ-testcase.xlsx` 8 cột theo chuẩn `.claude/skills/gen-tc-manual` |
| `script/` | code chạy 21 case PQ + fixture + dọn dẹp — **bản duy nhất** của `fixture-*`/`cleanup` |
| `ket-qua/` | `RESULT.md` (kết quả chạy) · `BUG-LIST.md` (lỗi hiện còn) |

Đọc `tai-lieu/nghiep-vu.md` trước — ai thấy màn gì · ai thấy hồ sơ nào · ai làm được gì, và bảng kỳ
vọng chưa điền thì case màn hình phải ghi `BLOCKED`, không lấy hiện trạng làm kỳ vọng.

### `qa/engine/` — bộ script nhóm INT/RPT

HTTP thuần, Node ≥ 18, không phụ thuộc gói ngoài, **không cần browser**.

| Tệp | Việc | Có mutate? |
|---|---|---|
| `cases.js` | định nghĩa 3 case `INT` — ID khớp `CASE-LIST-pub-int-rpt.md`, kỳ vọng, hàm kiểm | **không** |
| `run-cases.js` | chạy case → báo cáo vào `results/caobang/RESULT.md` | **không** |

Fixture và dọn dẹp không nằm ở đây — dùng chung bản ở `phanquyen/script/`, xem lý do trong
`qa/engine/README.md`. Chi tiết cách chạy và ba luật chấm (PASS phải có bằng chứng · thiếu tiền
điều kiện là BLOCKED · lỗi script là BLOCKED chứ không FAIL) cũng ở file đó.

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
export MTTQ_ADMIN_PASS='...'      # xem MTTQ/phanquyen/tai-khoan/mat-khau.example.md
export MTTQ_QA_PASS='...'         # mật khẩu chung các tài khoản QA-AT-*

cd MTTQ/phanquyen/script && node run-cases.js   # 21 case phân quyền — an toàn, chỉ đọc
cd MTTQ/qa/engine        && node run-cases.js   # 3 case INT       — an toàn, chỉ đọc
```

PowerShell dùng `$env:MTTQ_ADMIN_PASS='...'`.

---

## Đang còn dở

| Việc | Chặn ở đâu |
|---|---|
| **Bảng kỳ vọng màn hình theo vai trò** | chờ khách điền §2 của `phanquyen/tai-lieu/nghiep-vu.md` — chưa có thì case màn hình `BLOCKED` |
| **`PQ-01.6` và `PQ-01.7` xung đột ID** | kịch bản và code dùng cùng ID cho hai case khác nhau — cần chốt lại |
| **9 case có code nhưng chưa có kịch bản** | `PQ-03.5` `PQ-05.7…05.12` `PQ-06.7` `PQ-06.9` `PQ-06.10` — cần bổ sung mô tả vào `testcase.md` |
| `VIEWER_TINH` vs `VIEWER_DON_VI` | chờ khách chốt phạm vi từng loại |
| Sở/ngành có được tạo hồ sơ / lập báo cáo không | chờ khách chốt |
| Phân hệ `WF` | chưa viết case — phải viết lại theo cấu hình quy trình động |
| Rà lại `PUB` 54 case | tên bước cũ đã biến mất |
| Case cần thao tác ghi (`R-02a`, `R-02b`, `R-02c`) | chạy riêng có kiểm soát, chưa đưa vào bộ tự động |
| **Dọn 21 tài khoản + 2 hồ sơ test** | đang giữ để chạy tiếp — **phải xoá khi kết thúc đợt** |
