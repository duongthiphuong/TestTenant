# MTTQ Cao Bằng — "Lắng nghe dân nói"

Cổng tiếp nhận phản ánh/kiến nghị của công dân, UAT tại `https://ubmattran-caobang.ddns.net/`.

> ## ⚠ Hai điều phải biết trước khi chạm vào bất cứ thứ gì
>
> 1. **UAT chứa dữ liệu thật của công dân** (~640 hồ sơ), và hệ thống đẩy hồ sơ lên **cổng công khai
>    thật**. Mọi dữ liệu test phải mang tiền tố `QA-AUTOTEST` (hồ sơ) hoặc `QA-AT-` (tài khoản), và
>    **phải dọn** khi kết thúc đợt.
> 2. **Luồng nghiệp vụ đã đổi căn bản ngày 2026-08-10.** Mọi tài liệu trong `docs/` và toàn bộ nội dung
>    trong `testcase/cu/` mô tả luồng cũ — **không còn đúng**. Xem §0.4 của `testcase/CASE-LIST-v2.md`.

---

## Bố cục

```
docs/         tài liệu khách gửi — CHỈ ĐỌC, không sửa
testcase/
  CASE-LIST-v2.md      ★ NGUỒN CHUẨN DUY NHẤT của test case
  cu/                  thế hệ trước, giữ để tra cứu — KHÔNG chạy theo
qa/
  runner/              ★ bộ script đang dùng (HTTP thuần, không cần browser)
  playwright-pub/      bộ Playwright cho phân hệ PUB (cổng công khai)
results/caobang/       báo cáo giao khách
```

`MTTQ/` **không có** thư mục `prompts/` như `Portal/` và `Lumina/` — test case của dự án này nằm ở
`testcase/` vì nó là bộ đang dùng chính, không phải prompt viết tay thế hệ trước.

---

## Từng thứ là gì

### `testcase/CASE-LIST-v2.md` — nguồn chuẩn

Bộ test case đang dùng. Cấu trúc:

| Phần | Nội dung | Trạng thái |
|---|---|---|
| §0.1–0.3 | quy ước · dữ liệu môi trường · fixture | dùng được, trừ chỗ §0.4 nói là đã lỗi thời |
| §0.4 | **luồng nghiệp vụ đã đổi những gì** (2026-08-10) | đọc trước tiên |
| §0.4b | **quy tắc nghiệp vụ đã chốt** `R-01`, `R-02a/b/c` | kỳ vọng chuẩn để chấm đúng/sai |
| §0.5 | **ma trận quyền thật** 13 vai trò × 63 quyền | căn cứ cho mọi case phân quyền |
| PART 1 | phân hệ `PUB` — 54 case | **chưa rà lại** theo luồng mới |
| PART 2 | `INT` (hồ sơ) · `RPT` (báo cáo) · `PQ` (phân quyền) — 61 case | mới viết 2026-08-10 |

Dự kiến 220 case, **đã viết 115**. Chưa viết: `WF` (quy trình — phải viết lại toàn bộ theo cấu hình
động), `TA`, `SYS`, `SEC`, `PERF`, `CLN`, `EXT`.

### `testcase/cu/` — thế hệ trước, đừng chạy theo

| Tệp | Vì sao giữ | Vì sao không dùng |
|---|---|---|
| `CASE-LIST-generated.md` | v1, 148 case | v2 đã liệt kê 14 lỗi của nó (kỳ vọng "chưa rõ", không có bước VERIFY, không teardown…) |
| `PROMPT-generate-testcase.md` | prompt đã sinh ra v1 | đường dẫn trong file trỏ về bố cục cũ |

### `qa/runner/` — bộ script đang dùng

HTTP thuần, Node ≥ 18, không phụ thuộc gói ngoài, **không cần browser**. Một lượt toàn bộ case ~1 phút.

| Tệp | Việc | Có mutate? |
|---|---|---|
| `cases.js` | ★ định nghĩa case — ID khớp `CASE-LIST-v2.md`, kỳ vọng, hàm kiểm | **không** |
| `run-cases.js` | ★ chạy case → báo cáo vào `results/caobang/RESULT-<ngày>.md` | **không** |
| `accounts.json` | danh sách tài khoản fixture (không chứa mật khẩu) | — |
| `fixture-accounts.js` | dựng tài khoản theo vai trò × đơn vị | có — `MTTQ_ALLOW_CREATE=1` |
| `fixture-petitions.js` | tạo hồ sơ test `QA-AUTOTEST` | có — `MTTQ_ALLOW_CREATE=1` |
| `fixture-advance.js` | đẩy hồ sơ qua các bước để có fixture đúng trạng thái | có — `MTTQ_ALLOW_ADVANCE=1` |
| `cleanup.js` | xoá hồ sơ + tài khoản test | có — cần `--confirm` |

Chi tiết cách chạy và ba luật chấm (PASS phải có bằng chứng · thiếu tiền điều kiện là BLOCKED · lỗi
script là BLOCKED chứ không FAIL): `qa/runner/README.md`.

### `testcase/PROMPT-kiem-phan-quyen.md`

Prompt kiểm phân quyền: ai thấy màn gì · ai thấy hồ sơ nào · ai làm được gì. Chứa 8 quy tắc nghiệp vụ
khách đã chốt (`R-01`…`R-08`) và **bảng kỳ vọng cần khách điền** — chưa điền thì case màn hình phải
ghi `BLOCKED`, không lấy hiện trạng làm kỳ vọng.

### `qa/playwright-pub/` — bộ PUB

54 case phân hệ công khai (`PUB-01…PUB-06`) viết bằng Playwright, có từ đợt 2026-08-06.
**Cảnh báo:** một số test tham chiếu tên bước cũ nên sẽ gãy sau thay đổi 2026-08-10 — cần rà lại.

### `results/caobang/` — báo cáo giao khách

| Tệp | Nội dung |
|---|---|
| `BUG-LIST-20260810.md` | **mới nhất** — danh sách lỗi để log, kèm bước tái hiện |
| `RESULT-<ngày>.md` | **kết quả chạy case** — `run-cases.js` ghi thẳng vào đây, được commit làm bằng chứng đợt test |

Chỉ **dữ liệu thô `.json`** của lượt chạy nằm ở `qa/runner/results/` và bị `.gitignore`. Báo cáo `.md`
luôn được commit — báo cáo một lượt chạy là bằng chứng tại một thời điểm, hệ thống đổi thì chạy lại ra
kết quả khác, không tái tạo được.

---

## Chạy nhanh

```bash
cd MTTQ/qa/runner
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
| **Bảng kỳ vọng màn hình theo vai trò** | chờ khách điền §2 của `testcase/PROMPT-kiem-phan-quyen.md` — chưa có thì case màn hình `BLOCKED` |
| `VIEWER_TINH` vs `VIEWER_DON_VI` | chờ khách chốt phạm vi từng loại |
| Sở/ngành có được tạo hồ sơ / lập báo cáo không | chờ khách chốt |
| Phân hệ `WF` | chưa viết case — phải viết lại theo cấu hình quy trình động |
| Rà lại `PUB` 54 case | tên bước cũ đã biến mất |
| Case cần thao tác ghi (`R-02a`, `R-02b`, `R-02c`) | chạy riêng có kiểm soát, chưa đưa vào bộ tự động |
| **Dọn 21 tài khoản + 2 hồ sơ test** | đang giữ để chạy tiếp — **phải xoá khi kết thúc đợt** |
