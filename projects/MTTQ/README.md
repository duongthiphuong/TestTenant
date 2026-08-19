# MTTQ Cao Bằng — "Lắng nghe dân nói"

Cổng tiếp nhận phản ánh/kiến nghị của công dân, UAT tại `https://ubmattran-caobang.ddns.net/`.

> ## ⚠ Hai điều phải biết trước khi chạm vào bất cứ thứ gì
>
> 1. **UAT chứa dữ liệu thật của công dân** (~640 hồ sơ), và hệ thống đẩy hồ sơ lên **cổng công khai
>    thật**. Mọi dữ liệu test phải mang tiền tố `QA-AUTOTEST` (hồ sơ) hoặc `QA-AT-` (tài khoản), và
>    **phải dọn** khi kết thúc đợt.
> 2. **Luồng nghiệp vụ đã đổi căn bản ngày 2026-08-10.** Mọi tài liệu trong `docs/` mô tả luồng cũ —
>    **không còn đúng**. Xem `chung/tai-lieu/luong-nghiep-vu.md`.

---

## Hai tầng: kịch bản (người đọc) và code (máy chạy)

Chỗ hay gây nhầm nhất trong kho này: **testcase là văn bản, không phải code.** Có 2 tầng tách biệt,
nối với nhau bằng **ID case** (vd `PQ-03.1`, `INT-03.2`) — không nằm chung 1 file:

```
Tầng 1 — KỊCH BẢN (Markdown, người viết/đọc)      Tầng 2 — CODE (JS, máy chạy)
─────────────────────────────────────────────      ──────────────────────────────
hoso/testcase/testcase.md   (INT-xx)         ────►  qa/engine/cases.js ──► run-cases.js
baocao/testcase/testcase.md (RPT-xx)                  (3 case INT)           │
congkhai/testcase/testcase.md (PUB-xx)  ──► qa/playwright-pub/               ▼
                                                             <nhóm>/ket-qua/RESULT.md

phanquyen/testcase/testcase.md               ────►  phanquyen/script/cases/  ──► run-cases.js
  (mô tả bằng lời: PQ-01 … PQ-06, 30 case)            (21 case PQ)                  │
                                                                                    ▼
                                                                  reports/phanquyen/RESULT.md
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
chung/        ★ PHẦN DÙNG CHUNG cho mọi phân hệ:
  tai-lieu/     quy ước · dữ liệu môi trường · fixture · luồng nghiệp vụ · thứ tự chạy
  ket-qua/      QUESTIONS.md — sổ câu hỏi mở Q-MTTQ-xx, đánh số chung toàn dự án
congkhai/     ★ phân hệ công khai (PUB) — 54 case, chạy bằng qa/playwright-pub/
hoso/         ★ hồ sơ kiến nghị (INT) — chạy bằng qa/engine/
baocao/       ★ báo cáo (RPT) — chạy bằng qa/engine/run-rpt.js, CÓ MUTATE nên phải dọn
testcase/
  CASE-LIST-pub-int-rpt.md      con trỏ — nội dung đã tách ra 5 thư mục, giữ lại vì nhiều chỗ trỏ tới
phanquyen/    ★ MỌI THỨ về kiểm phân quyền (PQ) gom về một chỗ:
  tai-lieu/     nghiệp vụ (R-01…R-13) · ma trận quyền 13 vai trò × 63 quyền
  tai-khoan/    tài khoản fixture (json, được commit) · sổ mật khẩu (bản mẫu)
  testcase/     30 case PQ dạng .md + script xuất ra Excel 8 cột
  script/       code chạy case PQ + fixture + dọn dẹp (bản DUY NHẤT của fixture/cleanup)
  ket-qua/      RESULT.md (kết quả chạy) · BUG-LIST.md (lỗi còn lại)
tongquan/     ★ MỌI THỨ về kiểm màn Tổng quan /admin/Home (menu "Quản trị", nhóm TQ):
  tai-lieu/     cấu trúc màn · cơ chế render · 6 bẫy đo · 4 câu hỏi mở
  testcase/     10 case TQ-01.1…TQ-01.10 (6 có code, 4 chưa)
  ket-qua/      BUG-LIST.md (L-15/16/17) · RESULT-<ngày>.md · LESSONS.md
                code vẫn ở qa/engine/ — xem lý do trong tongquan/README.md
qa/
  engine/              bộ script nhóm INT/RPT (HTTP thuần, không cần browser)
  playwright-pub/      bộ Playwright cho phân hệ PUB (cổng công khai)

```

`MTTQ/` **không có** thư mục `testcases/` như `Portal/` và `Lumina/` — test case của dự án này nằm ở
`testcase/` (và `phanquyen/` riêng cho nhóm PQ) vì đó là bộ đang dùng chính, không phải prompt viết
tay thế hệ trước.

---

## Từng thứ là gì

### `chung/` + ba thư mục phân hệ — nguồn chuẩn

`testcase/CASE-LIST-pub-int-rpt.md` được **tách ra ngày 2026-08-17** cho đúng khuôn `phanquyen/` và
`tongquan/`. File cũ nay chỉ còn bản đồ con trỏ (giữ lại vì ~18 chỗ trong kho đang trỏ tới tên nó).

| Nội dung cũ | Nay ở | Trạng thái |
|---|---|---|
| §0, §0.1, Giới hạn | `chung/tai-lieu/quy-uoc.md` | đọc đầu tiên |
| §0.2 dữ liệu môi trường | `chung/tai-lieu/moi-truong.md` | **chỗ cập nhật duy nhất** |
| §0.3 + §0.6 fixture | `chung/tai-lieu/fixture.md` | `FIX-11`/`FIX-12` đã chết, dùng `FIX-13`…`FIX-19` |
| §0.4 + §0.4b luồng nghiệp vụ, `R-01`/`R-02` | `chung/tai-lieu/luong-nghiep-vu.md` | **đọc trước khi chạy bất kỳ case nào** |
| §0.5 ma trận quyền thật | `phanquyen/tai-lieu/ma-tran-quyen.md` | chuyển 2026-08-11 |
| Phụ lục C — câu hỏi mở | `chung/ket-qua/QUESTIONS.md` | `Q-MTTQ-xx` đánh số chung |
| PART 1 — `PUB` 54 case | `congkhai/testcase/testcase.md` | **chưa rà lại** theo luồng mới |
| PART 2 — `INT` 25 case | `hoso/testcase/testcase.md` | viết 2026-08-10 |
| PART 2 — `RPT` 13 case | `baocao/testcase/testcase.md` | viết 2026-08-10 |
| PART 2 — `PQ` | `phanquyen/testcase/testcase.md` | chuyển 2026-08-11, nay 43 case tới `PQ-08.13` |
| §TQ | `tongquan/testcase/testcase.md` | chuyển 2026-08-13 |

Dự kiến 220 case, **đã viết 115**. Chưa viết: `WF` (quy trình — phải viết lại toàn bộ theo cấu hình
động), `TA`, `SYS`, `SEC`, `PERF`, `CLN`, `EXT`.

### `phanquyen/` — mọi thứ về kiểm phân quyền, gom một chỗ

Trước đây rải rác giữa `testcase/`, `qa/engine/` và `<nhóm>/ket-qua/`. Nay gom cả về `phanquyen/`:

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

### `tongquan/` — mọi thứ về kiểm màn Tổng quan, gom một chỗ

Cùng kiểu gom như `phanquyen/`, tách ra 2026-08-13. Ba tên gọi cùng một màn: menu ghi **"Quản trị"**,
tiêu đề trang ghi **"Tổng quan"**, mã case là **`TQ`**.

| Đường dẫn | Nội dung |
|---|---|
| `tai-lieu/man-hinh-tong-quan.md` | ★ **đọc đầu tiên** — cấu trúc màn, cơ chế render (SERVER, khác `/admin/Petitions`), 6 bẫy đo, 4 câu hỏi mở |
| `testcase/testcase.md` | ★ nguồn chuẩn — 10 case `TQ-01.1`…`TQ-01.10` (chuyển ra từ `CASE-LIST §TQ`) |
| `ket-qua/BUG-LIST.md` | 3 lỗi hiện còn: `L-15` `L-16` `L-17` — chi tiết + bảng số đo |
| `ket-qua/RESULT-20260813.md` | kết quả lượt 13/8 (PASS 1 · FAIL 5 trên 6 case có code) |
| `ket-qua/LESSONS.md` | bài học phương pháp + control/UI mới thấy → TC đề xuất |

**Code vẫn ở `qa/engine/`** (`cases-tq.js` + `lib/tong-quan.js`) vì chung runner với `INT`/`RPT` —
lý do đầy đủ trong bảng cuối `tongquan/README.md`.

> ⚠ **Chạy nhóm này trên `admin` là mù.** `admin` có `Following = 0` nên lỗi `L-15` biến mất sạch.
> Phải quét đủ 18 tài khoản vai trò.

### `qa/engine/` — bộ script nhóm TQ/INT/RPT

HTTP thuần, Node ≥ 18, không phụ thuộc gói ngoài, **không cần browser**.

| Tệp | Việc | Có mutate? |
|---|---|---|
| `cases.js` | định nghĩa 3 case `INT` — ID khớp `CASE-LIST-pub-int-rpt.md`, kỳ vọng, hàm kiểm | **không** |
| `cases-tq.js` · `lib/tong-quan.js` | 6 case `TQ` — kịch bản ở `tongquan/testcase/testcase.md` | **không** |
| `run-cases.js` | chạy case → báo cáo vào `<nhóm>/ket-qua/RESULT.md` | **không** |

Fixture và dọn dẹp không nằm ở đây — dùng chung bản ở `phanquyen/script/`, xem lý do trong
`qa/engine/README.md`. Chi tiết cách chạy và ba luật chấm (PASS phải có bằng chứng · thiếu tiền
điều kiện là BLOCKED · lỗi script là BLOCKED chứ không FAIL) cũng ở file đó.

### `qa/playwright-pub/` — bộ PUB

54 case phân hệ công khai (`PUB-01…PUB-06`) viết bằng Playwright, có từ đợt 2026-08-06.
**Cảnh báo:** một số test tham chiếu tên bước cũ nên sẽ gãy sau thay đổi 2026-08-10 — cần rà lại.

### `<nhóm>/ket-qua/` — báo cáo giao khách (nhóm PUB · INT · RPT)

| Tệp | Nội dung |
|---|---|
| `RESULT-<ngày>.md` | **kết quả chạy case** — `run-cases.js` ghi thẳng vào đây, được commit làm bằng chứng đợt test |

> Báo cáo và bug-list của nhóm **PQ (phân quyền)** nằm ở `reports/phanquyen/`, không ở đây.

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
| **Verify lượt refactor 2026-08-11** | chưa chạy được (server tắt) — phải chạy `phanquyen/script/run-cases.js` đủ bộ khi server lên |
| `VIEWER_TINH` vs `VIEWER_DON_VI` | chờ khách chốt phạm vi từng loại |
| Sở/ngành có được tạo hồ sơ / lập báo cáo không | chờ khách chốt |
| Phân hệ `WF` | chưa viết case — phải viết lại theo cấu hình quy trình động |
| Rà lại `PUB` 54 case | tên bước cũ đã biến mất |
| Case cần thao tác ghi (`R-02a`, `R-02b`, `R-02c`) | chạy riêng có kiểm soát, chưa đưa vào bộ tự động |
| **Dọn 21 tài khoản + 2 hồ sơ test** | đang giữ để chạy tiếp — **phải xoá khi kết thúc đợt** |
