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
| `scripts-b1-b7/` | script Playwright đi luồng B1→B7 | **đã hỏng** — mọi tên bước/nút trong đó không còn tồn tại |

### `qa/runner/` — bộ script đang dùng

HTTP thuần, Node ≥ 18, không phụ thuộc gói ngoài, **không cần browser**. Một lượt 18 tài khoản ~1 phút.

| Script | Việc | Có mutate? |
|---|---|---|
| `01-create-petitions.js` | tạo hồ sơ test (`--discover` để xem form trước) | có — cần `MTTQ_ALLOW_CREATE=1` |
| `02-run-perm-matrix.js` | ma trận phân quyền toàn bộ tài khoản | **không** |
| `03-cleanup.js` | dọn hồ sơ + tài khoản | có — cần `--confirm` |
| `04-discover-workflow.js` | dò cấu hình quy trình + cơ chế chuyển bước | **không** |
| `05-walk-workflow.js` | đi hết luồng tạo → duyệt | có — cần `MTTQ_ALLOW_ADVANCE=1` |
| `06-check-publish.js` | kiểm bước công khai ở cuối luồng | có — cần `MTTQ_ALLOW_ADVANCE=1` |
| `07-check-identity-crud.js` | ai thêm/sửa/xoá được người dùng | có — tự dọn ngay |
| `08-check-login.js` | tài khoản đăng nhập được không | **không** |

Chi tiết cách chạy: `qa/runner/README.md`.

### `qa/playwright-pub/` — bộ PUB

54 case phân hệ công khai (`PUB-01…PUB-06`) viết bằng Playwright, có từ đợt 2026-08-06.
**Cảnh báo:** một số test tham chiếu tên bước cũ nên sẽ gãy sau thay đổi 2026-08-10 — cần rà lại.

### `results/caobang/` — báo cáo giao khách

| Tệp | Nội dung |
|---|---|
| `BATCH-REPORT-key-features-20260806.md` | đợt khảo sát đầu, luồng cũ |
| `BATCH-REPORT-phanquyen-20260810.md` | **mới nhất** — phân quyền + luồng tạo→duyệt, 13 lỗi ghi nhận |

Kết quả thô của `qa/runner` nằm ở `qa/runner/results/` — đã `.gitignore` vì là trạng thái cục bộ.

---

## Chạy nhanh

```bash
cd MTTQ/qa/runner
export MTTQ_ADMIN_PASS='...'      # lấy từ ../account.md (đã .gitignore)
export MTTQ_QA_PASS='...'         # mật khẩu chung các tài khoản QA-AT-*

node 02-run-perm-matrix.js                    # an toàn, chỉ đọc
node 04-discover-workflow.js                  # an toàn, chỉ đọc
node 08-check-login.js --all                  # an toàn, chỉ đọc
```

PowerShell dùng `$env:MTTQ_ADMIN_PASS='...'`.

---

## Đang còn dở

| Việc | Chặn ở đâu |
|---|---|
| Bước **công khai** cuối luồng | chưa chạy được — nghi không vai trò nào vừa giữ bước vừa có quyền 42 (`PQ-06.6`) |
| Luồng `QT_TINH` 6 bước | chưa chạy, có thêm nhánh "Chuyển Trung ương" |
| Phân hệ `WF` | chưa viết case — phải viết lại theo cấu hình quy trình động |
| Rà lại `PUB` 54 case | tên bước cũ đã biến mất |
| **Dọn 18 tài khoản + 2 hồ sơ test** | đang giữ để chạy tiếp — **phải xoá khi kết thúc đợt** |
