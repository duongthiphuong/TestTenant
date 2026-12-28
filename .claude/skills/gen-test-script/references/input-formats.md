# Định dạng nguồn TC

## 1. Primary — `auto-testcase.json` (gen-tc-auto)

Đường dẫn thường: `projects/{project}/features/{feature}/auto-testcase.json`

```json
{
  "feature": "dang-nhap",
  "variant": null,
  "generated_at": "2026-11-03T00:00:00.000Z",
  "source": "…",
  "source_manual_count": 0,
  "auto_tc_count": 1,
  "testcases": [
    {
      "id": "A_DN_01",
      "module": "Đăng nhập",
      "name": "Đăng nhập thành công bằng tài khoản hợp lệ",
      "priority": "High",
      "precondition": "…",
      "steps": "1. …\n2. …",
      "expected_result": "…",
      "after_condition": "…"
    }
  ]
}
```

Field tối thiểu mỗi case: `id`, `name`, `steps`, `expected_result`.  
`priority`, `precondition`, `after_condition`, `module`, `tags` — dùng khi có để lọc và seed.

`steps` / `expected_result` có thể là string (xuống dòng đánh số) hoặc mảng song song — normalize trước khi gen.

## 2. Legacy module JSON (OTD-style / sheet-sync)

Mỗi case: `id`, `specRef`, `steps[]`, `expected[]`, `priority`, `canBeAutomated`.  
`steps` và `expected` cùng length. Chỉ lấy `canBeAutomated` ∈ {`Yes`,`Partial`}.

## 3. Legacy CSV / XLSX

Parse bằng thư viện CSV/Excel — **không** split tay bằng dấu phẩy.  
Header tối thiểu (alias chấp nhận): Test Case ID · Steps · Expected Results · Priority · Can be automated.

## Map sang spec Playwright

| Nguồn | → Playwright |
|---|---|
| `id` | prefix title `test('{id} …')` |
| `precondition` / seed API | fixture / `apis/` |
| `steps` | method POM theo thứ tự |
| `expected_result` | `expect(…)` |
| `after_condition` | cleanup / queue dọn |
| metadata `[Responsive]` trong `precondition` | `test.use({ viewport, hasTouch, isMobile })`; zoom thật và OS scaling xem `.claude/skills/gen-testcase/references/responsive-testing.md` §9 |
