# Portal — Cổng thông tin giáo dục Lạng Sơn (ETP)

## Môi trường

| | |
|---|---|
| Target | `*.langson.edu.vn` (nhiều tenant) · `auth.qchub.vn` |
| Nguồn danh sách tenant | `docs/tenants/*.xlsx` — **không** lấy từ batch nhỏ mới nhất |
| Tài khoản | xem `.claude/skills/run-tc/SKILL.md` Phase 0 · file thật đã `.gitignore` |

Đây là dự án **đa tenant**: 628 tenant chia theo cấp học. Một lỗi thường xuất hiện trên hàng chục
tenant cùng lúc — báo cáo phải **gộp pattern**, không liệt kê 43 dòng cho cùng một lỗi.

## Theme và luật phủ định

Mỗi cấp học có bộ chức năng khác nhau. Với **Mầm non (MN)** có hai mục **CẤM**:

| Chức năng | MN | TH / THCS / THPT |
|---|---|---|
| Thời khóa biểu | **không có menu + link phải bị chặn** | có, 9 mục con trong baseline |
| Ngân hàng đề thi & câu hỏi | **không có menu + link etest phải bị chặn** | có, phải mở được |

Vì vậy **hai prompt khác nhau**, không dùng lẫn:
- `testcases/etp-mamnon-smoke/` — cho MN, chạy check **phủ định**
- `testcases/etp-smoke/` — cho các cấp còn lại, hai module trên nằm trong baseline **bắt buộc có**

> Rule cũ `adminMenuMustNotContain: "Tạo thời khóa biểu"` so khớp **nguyên chuỗi** — menu thật là
> nhóm cha "Thời khóa biểu" + 9 mục con, không có mục nào tên "Tạo thời khóa biểu", nên nó **luôn
> PASS oan**. Rule hiện hành so khớp **chứa** và còn thử truy cập link.

## Bố cục — vì sao Portal không có `automation/`

Năm tầng chuẩn của v1.1 là `docs/ testcases/ automation/ reports/ defects/`. Portal **cố ý không có
`automation/` riêng**: mỗi bộ test ở `testcases/<tên>/` gồm *cả* file prompt `.md` (định nghĩa case)
*lẫn* `scripts/` (automation của chính bộ đó), và chúng tham chiếu nhau bằng đường dẫn tương đối.
Tách `scripts/` ra một cây riêng sẽ làm gãy các tham chiếu đó mà không đổi lại được gì.

```
testcases/etp-mamnon-smoke/    PROMPT-*.md · selectors.*.json · scripts/
testcases/etp-smoke/           …
testcases/chuyen-muc-thcs/     …
```

`perf/` (bộ load test k6) và `verify/` (đối chiếu claim) nằm **ngoài 5 tầng** vì chúng không thuộc
tầng nào — ngoại lệ được v1.1 §VI cho phép, không phải sót.

---

## Phạm vi test

| Mảng | Nơi để |
|---|---|
| Smoke đa tenant | `testcases/etp-mamnon-smoke/` · `testcases/etp-smoke/` |
| Kết quả theo cấp | `reports/mn/` `reports/th/` `reports/thcs/` `reports/thpt-ththcs/` `reports/so-gdtx-dtnt/` |
| Load test k6 | `perf/PROMPT-load-test.md` — chưng cất từ đợt 633 tenant production |
| Verify claim | `verify/` |

## Bộ tài liệu

| File | Nội dung |
|---|---|
| `decisions.md` | nghiệp vụ đã chốt — **đọc trước khi làm** (`K-04`) |
| `not-a-bug.md` | FAIL đã kết luận không phải lỗi sản phẩm |
| `pending/` | câu hỏi chưa ai chốt |
| `reports/BUG-LIST.md` | **sổ lỗi gốc** (`H-04`) |

## Defect — nguồn sự thật (`H-04`)

**`reports/BUG-LIST.md` là sổ gốc.** ADO project `Portal`, team `Portal Team`.

## Fixture giữ lâu (`D-01`)

Hiện **không có**. Mọi dữ liệu tạo trong lúc test phải dọn ngay sau case.
