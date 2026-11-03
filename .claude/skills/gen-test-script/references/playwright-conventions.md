# Playwright conventions (dùng chung mọi dự án)

Convention **mặc định** khi scaffold mới. Nếu `automation/playwright/` (hoặc root khai báo) đã có cấu trúc nhất quán khác → **giữ cấu trúc cũ**, chỉ áp file này cho chỗ trống, và ghi khác biệt vào báo cáo.

## Layout

```text
{playwright.root}/
  package.json
  playwright.config.ts
  tsconfig.json
  pages/           Page Objects
  fixtures/        auth session, seed, wiring test.extend
  apis/            API wrap để seed/cleanup (nếu dự án có API)
  data/            fixture không-secret (file mẫu biên nằm shared/ nếu dùng chung kho)
  tests/
    {feature}/
      {feature}.spec.ts
  .auth/           session storage (gitignore)
```

- `@playwright/test` + TypeScript strict.
- Spec thuộc thư mục feature/module; không nhồi mọi project vào một file.

## Locator & POM

Thứ tự ưu tiên locator:
1. `getByRole`
2. `getByLabel`
3. `getByText` (nhãn ổn định)
4. `data-testid` / thuộc tính test ổn định

Cấm: XPath; CSS vị trí (`nth-child` mong manh); đoán selector từ prose khi chưa mở UI.

POM:
- Constructor nhận `Page`
- Locator = `readonly` property
- Hành động = method tên nghiệp vụ (`submitLogin`, `openPetition`, …)
- Spec chỉ dùng POM/fixture, không raw `page` (trừ test đúng màn login)

Chờ: dùng auto-wait của locator/`expect`. Không `waitForTimeout` cố định.

## Dữ liệu

- Mỗi test **tự tạo** dữ liệu cần thiết (prefix `QA-AUTOTEST` hoặc prefix dự án). Không dựa bản ghi có sẵn trên UAT trừ fixture đã đăng ký đủ 4 mục `D-01`.
- Ưu tiên seed **API** trong `apis/` + `fixtures/`; UI chỉ khi chính case đang test màn tạo.
- Cleanup: theo sweeper/cleanup của dự án (`D-01`/`D-02`). Không bỏ mặc định.
- Cấm hardcode id hồ sơ/user thật của môi trường.

## Auth

- `fixtures/global-setup` (hoặc tương đương) lưu session theo role → `.auth/{role}.json`.
- Spec dùng `useRole("…")` / fixture đã login; chỉ test login mới đi form đăng nhập.
- Role thiếu credential → `test.skip` kèm tên biến env / alias account, không fail cả suite.

## Config

- `baseURL` từ env hoặc đọc từ `testproject.yml` targets — không hardcode domain trong POM/spec.
- `retries: 0` (khớp `E-05` mặc định kho).
- Trace/screenshot retain-on-failure; không commit report.

## Title test

Bắt đầu bằng đúng Test Case ID nguồn (`A_…`, `TC-…`, …) để đối soát ngược `auto-testcase.json`.
