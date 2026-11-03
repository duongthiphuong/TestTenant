# Lọc case — chỉ luồng dài chính

Mặc định skill này **không** automate toàn bộ auto JSON. Mục tiêu suite daily: vài luồng E2E/smoke bền, không ôm validation biên.

## Cờ

| Cờ | Nghĩa |
|---|---|
| `--main-path` (mặc định) | Luồng dài chính — xem tiêu chí dưới |
| `--all-smoke` | Lấy toàn bộ case trong `auto-testcase.json` (file này vốn đã filter smoke ở gen-tc-auto) |
| `--priority=High,Critical` | Giao cắt thêm theo priority (case-insensitive) |

## Tiêu chí `--main-path`

Giữ case khi **đủ một** nhóm sau:

1. `priority` ∈ {`High`, `Critical`, `P0`, `P1`} (nếu field có)
2. Tên/module gợi ý end-to-end: đăng nhập thành công → vào việc, tạo→gửi→duyệt, nộp hồ sơ công khai trọn dòng, … (khớp wording steps)
3. Field tùy chọn `tags` / `lane` chứa `main`, `main_path`, `e2e`, `smoke-core`

Loại khi **không** bị bắt bởi trên, hoặc khớp loại trừ:

- Chỉ validation field / biên / negative / phân quyền từng nút lẻ
- `priority` ∈ {`Low`, `P3`} trừ khi user nêu tên ID
- Case `canBeAutomated` / tương đương = `No` (legacy format)

## Cờ `--tags=` (MTTQ / khi QA muốn toast + luồng dài)

Ví dụ: `--tags=main_path,e2e,toast,negative`

Giữ case nếu **giao** ít nhất một tag trong danh sách (case-insensitive).  
**Không** loại `negative`/`toast` chỉ vì chúng validation — đó là mục tiêu khi QA gọi cờ này.

Ưu tiên dự án (vd MTTQ): xem `references/projects/mttq.md` — mặc định wave full dùng bộ tag trên, không cắt happy-only.

## Báo cáo bắt buộc

Mỗi ID loại phải có **một lý do ngắn** (vd `edge validation`, `priority Low`, `canBeAutomated=No`). Không im lặng bỏ High/Critical.

## Source đã là smoke

`gen-tc-auto` đã lọc happy path. `--main-path` là **lớp lọc thêm** trên smoke đó (core E2E). Muốn toàn bộ smoke → `--all-smoke`.
