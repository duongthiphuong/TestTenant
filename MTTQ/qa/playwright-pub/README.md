# Script tự động — CASE-LIST-pub-int-rpt.md (MTTQ Cao Bằng)

Hiện thực bằng Playwright cho **phân hệ PUB** của
`../../testcase/CASE-LIST-pub-int-rpt.md` — 54 case (PUB-01.1 … PUB-06.8), chạy ra **73 test** vì các
case data-driven được tách thành 1 test cho mỗi bộ dữ liệu.

> **Phạm vi:** `CASE-LIST-pub-int-rpt.md` kết thúc ở dòng `<!--PART2-->` sau PUB-06.8. Các phân hệ INT / WF / TA /
> RPT / SYS / SEC / PERF / CLN / EXT (166 case còn lại theo Mục lục) **chưa có trong file**, nên chưa
> viết được script. Chỗ nào case PUB tham chiếu sang PART2 (vd `WF-05.5` tạo tệp công khai cho PUB-06.5)
> thì test skip kèm đúng lý do đó thay vì giả định hành vi.

## An toàn — đọc trước khi chạy

UAT chứa **dữ liệu thật của công dân** và bộ case này đẩy hồ sơ lên **cổng công khai thật**
(GIỚI HẠN CẦN BIẾT #2). Vì vậy:

| Cờ | Mở khoá | Mặc định |
|---|---|---|
| `MTTQ_ALLOW_CREATE=1` | Mọi test **tạo hồ sơ** (`@creates`) và toàn bộ seed | tắt → skip |
| `MTTQ_ALLOW_FLOOD=1` | Test bắn nhiều request (`@flood`): PUB-02.13, PUB-06.8 | tắt → skip |
| `MTTQ_CAPTCHA_MODE=interactive` | Test cần gửi form công khai (`@manual`) | `skip` |

- Mọi dữ liệu tạo ra mang tiền tố `QA-AUTOTEST` và được ghi vào
  `results/caobang/cleanup-queue.json` để dọn cuối batch.
- **Không** test nào mutate hồ sơ có sẵn. `{hoSoThat_anDanh}` (PUB-01.5b) chỉ đọc.

Chạy an toàn nhất — chỉ các case đọc-only, không tạo gì:

```bash
npm run test:readonly
```

## Cài & chạy

```bash
npm install
npx playwright install chromium   # lần đầu
npm run gen-files                 # sinh tệp upload cho PUB-04 (~25MB, không commit)

# 1. Dựng fixture FIX-01…FIX-10 (§0.3) — TẠO 10 HỒ SƠ THẬT
MTTQ_ALLOW_CREATE=1 npm run seed

# 2. Chạy case
npm test                                   # toàn bộ (case @creates/@flood tự skip)
MTTQ_ALLOW_CREATE=1 npm test               # thêm case tạo dữ liệu
npm run test:pub01                          # riêng PUB-01
npx playwright test --project=pub -g "PUB-06.4"
```

PowerShell dùng `$env:MTTQ_ALLOW_CREATE=1; npm test` thay cho tiền tố `VAR=…`.

## CAPTCHA — vì sao nhiều case là `@manual`

Form công khai `/gui-phan-anh` có CAPTCHA **ảnh do backend sinh, đổi mỗi lần tải**
(xác nhận 2026-08-06). Không giải được bằng máy, nên không có chế độ nào "đoán bừa rồi coi như pass".
3 cách chạy các case đó:

```bash
# a) Bán tự động: test lưu ảnh CAPTCHA ra results/caobang/captcha/ rồi chờ bạn gõ mã vào stdin
MTTQ_ALLOW_CREATE=1 MTTQ_CAPTCHA_MODE=interactive npx playwright test --project=pub -g "PUB-02.1" --headed

# b) Một mã đọc sẵn (chạy đúng 1 case)
MTTQ_ALLOW_CREATE=1 MTTQ_CAPTCHA_CODE=A7K2P9 npx playwright test --project=pub -g "PUB-02.1"

# c) Mặc định: skip kèm hướng dẫn — dùng khi chạy hồi quy tự động
```

Các case *negative* của CAPTCHA (PUB-03.2 mã sai, PUB-03.4 bỏ tham số) **không** cần giải mã, chạy tự
động bình thường. Tương tự, PUB-02.3/02.9/02.10 chỉ kiểm validate phía client nên client chặn trước
CAPTCHA.

## Cấu trúc

| Tệp | Vai trò |
|---|---|
| `tests/env.ts` | **§0.2 Dữ liệu môi trường** — sửa tham số ở đúng 1 chỗ này |
| `tests/selectors.ts` | Locator, chia rõ `[CONFIRMED]` (đã chạm DOM thật) vs `[FROM-SPEC]` (trích từ case list, chưa dò) |
| `tests/dom.ts` | Đọc bảng/thẻ thống kê/bộ lọc theo **ngữ nghĩa** thay vì class |
| `tests/helpers.ts` | Login, tạo hồ sơ, chuyển bước, tra cứu, CAPTCHA, request thô, hàng đợi dọn dẹp |
| `seed/seed-fixtures.setup.ts` | **§0.3** — dựng FIX-01…FIX-10 |
| `tests/pub-0*.spec.ts` | 54 case |
| `tests/gen-files.js` | Sinh tệp upload cho PUB-04 |

### Fixture (§0.3)

`npm run seed` tạo 10 hồ sơ độc lập ở 10 trạng thái và ghi
`results/caobang/fixtures.json`. Mục đích là **cắt dây chuyền phụ thuộc của v1** — mỗi case chạy
độc lập, không cần case khác chạy trước.

Fixture nào dựng không được thì ghi `status: UNAVAILABLE` kèm lý do thật, và case dùng nó sẽ skip in
đúng lý do đó. Ví dụ đã biết trước: **FIX-09** (hồ sơ ẩn danh) cần ô "ẩn danh" trên
`/admin/Petitions/CreateManual` — chưa dò được ô này bao giờ; nếu không có, FIX-09 chỉ tạo được qua form
công khai có CAPTCHA.

Chuỗi chuyển bước dùng nhánh chính **QT_XA** đã dò đủ B1→B8 ngày 2026-08-06:
`Vào hàng xử lý` → `Phân loại MTTQ → HĐND` → `HĐND chuyển UBND` → `UBND giao / tiếp nhận` → `Bắt đầu`
→ `Sẵn sàng nộp KQ` → `Nộp kết quả` → `Duyệt & công khai`.

## Nguyên tắc viết assertion

1. **Không bịa kết quả.** Thiếu fixture / thiếu tài khoản / thiếu tệp → `test.skip` **kèm lý do cụ thể
   và cách gỡ chặn**, không bao giờ pass giả.
2. **Kỳ vọng bất biến** của case list (dạng "một trong hai") được hiện thực bằng nhánh: mỗi nhánh hợp lệ
   đều pass, chỉ nhánh bị cấm mới fail. Xem PUB-02.5 (cắt bớt âm thầm), PUB-02.8 (chống trùng),
   PUB-04.4 (SVG), PUB-04.8 (file 0 byte).
3. **Thông điệp fail là báo cáo lỗi.** Mỗi `expect` mang message nêu rõ hiện tượng + tham chiếu
   `Q-MTTQ-xx` / `D-xx` khi có, để chuyển thẳng vào batch report.
4. Case kiểm rò rỉ dữ liệu kiểm **cả 3 lớp**: text hiển thị, HTML source, và payload API
   (PUB-01.6, PUB-06.3, PUB-06.4).
5. **Không retry** (`retries: 0`) — 1 lần fail là fail thật.

## Chỗ đã biết là sẽ fail / cần đối chiếu dev

| Case | Vấn đề | Tham chiếu |
|---|---|---|
| PUB-01.2 | Hồ sơ qua B1 **không** tự vào danh sách trang chủ (nghi có lớp công khai thứ 2) | PHÁT HIỆN-A, `Q-MTTQ-28` |
| PUB-02.2 | Chưa rõ form có dropdown chọn xã cụ thể hay không | `D-10` |
| PUB-02.5 | Giới hạn độ dài nội dung chưa chốt | `Q-MTTQ-32`, `D-18` |
| PUB-02.8 | Cơ chế chống trùng có thể đã đổi sang INT-06 | `Q-MTTQ-31` |
| PUB-02.13 / PUB-06.8 | Chưa rõ có giới hạn tần suất | `Q-MTTQ-23` |
| PUB-05.3b | "Phục hồi mã tra cứu" (HS-03) chưa rõ có trên UI | `D-07` |

## Kết quả

- `results/caobang/playwright-report.json` — báo cáo máy đọc (sinh lúc chạy, không commit)
- `playwright-report/` — báo cáo HTML (`npm run report`)
- `results/caobang/fixtures.json` — fixture đã dựng
- `results/caobang/cleanup-queue.json` — **danh sách phải dọn cuối batch (CLN-01/CLN-02)**
