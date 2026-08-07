# Schemas — run-tc

Đọc file này khi cần ghi result, sinh replay script, hoặc dựng api-map.

---

## 1. Result JSON

Đường dẫn: `results/<project>/<runId>/{FAIL|BLOCKED}/<checkId>.json`
(case PASS không ghi file lẻ — chỉ vào BATCH-REPORT)

```json
{
  "checkId": "ETP-03",
  "title": "Menu quản trị đủ mục baseline",
  "priority": "P0",
  "status": "FAIL",
  "blockedReason": "",
  "blockedCause": null,
  "envDegraded": false,

  "target": "https://thcstohieu.langson.edu.vn",
  "account": "user_admin",

  "expected": "Menu admin hiển thị đủ 52 mục baseline, không có mục 'Đơn vị'",
  "actual": "Mục 'Đơn vị' xuất hiện trong nhóm Thời khóa biểu. Không thiếu mục baseline nào.",

  "evidence": {
    "httpStatus": 200,
    "domSnippet": "<li class=\"menu-item\">Đơn vị</li>",
    "screenshot": "evidence/ETP-03-thcstohieu.png",
    "networkTrace": null
  },

  "stepsRun": [
    { "step": "Login SSO", "result": "PASS", "note": "" },
    { "step": "Mở /admin, đọc menu", "result": "PASS", "note": "52/52 baseline" },
    { "step": "Kiểm mục cấm 'Đơn vị'", "result": "FAIL", "note": "xuất hiện" }
  ],

  "run": {
    "runId": "20260807-142530",
    "tier": 2,
    "tierReason": "",
    "checklistVersion": "sha256:a3f1c9…",
    "gitSha": "18732fb",
    "env": "prod",
    "startedAt": "2026-08-07T14:25:30Z",
    "finishedAt": "2026-08-07T14:25:47Z"
  }
}
```

### Bắt buộc

- **`evidence` không được rỗng khi `status` = PASS hoặc FAIL.** Không có bằng chứng → phải là `BLOCKED`.
- **`run.checklistVersion`** — để sau này biết kết quả sinh từ phiên bản checklist nào. Thiếu field này thì result không dùng được cho nghiệm thu.
- **`run.tierReason`** — bắt buộc điền khi `tier: 3`, giải thích vì sao không hạ được xuống T1/T2.
- **`blockedReason`** — bắt buộc khi `status: BLOCKED`. Mô tả tự do, cho người đọc.
- **`blockedCause`** — bắt buộc khi `status: BLOCKED`. Chọn đúng 1 giá trị từ danh sách cố định dưới đây.
  Đây là field máy đọc, dùng để tính ngắt mạch — không được tự đặt giá trị mới.

  | Giá trị | Nghĩa | Ai gỡ được |
  |---|---|---|
  | `SPEC` | đặc tả chưa chốt, kỳ vọng mơ hồ / nhiều cách hiểu | PO · BA · khách hàng |
  | `ENV` | môi trường hoặc hạ tầng hỏng (pipeline nghẽn, API chết) | Dev · hạ tầng |
  | `DATA` | thiếu fixture/file để dựng tiền điều kiện | user cấp dữ liệu |
  | `ACCOUNT` | thiếu tài khoản hoặc thiếu vai trò cần thiết | user cấp tài khoản |
  | `TOOL` | công cụ kiểm thử không mô phỏng được điều kiện | không ai — nợ kỹ thuật |
  | `FEATURE` | chức năng không tồn tại trong sản phẩm | Dev (nếu là thiếu sót) |

- **`envDegraded`** — đặt `true` cho MỌI result chạy sau khi cổng môi trường (Phase 0.5) không đạt mà user
  vẫn yêu cầu chạy tiếp. Nếu thiếu cờ này, người đọc sau sẽ nhầm đống BLOCKED do hạ tầng thành lỗi sản phẩm.

### Cấm (dữ liệu cá nhân)

Không ghi vào bất kỳ field nào: mật khẩu · email thật · số điện thoại thật · số căn cước/CCCD · họ tên người thật · địa chỉ.

`account` chỉ ghi **alias** khớp key trong `accounts_file`. `domSnippet` và `screenshot` phải che dữ liệu cá nhân trước khi lưu.

---

## 2. Replay script

Sinh tự động sau khi agent chạy thành công một check tầng T2.
Đường dẫn: `<cache.replay_dir>/<checkId>.js`

```js
// SINH TỰ ĐỘNG bởi run-tc — không sửa tay.
// Sửa tay sẽ bị ghi đè ở lần agent chạy lại tiếp theo.
module.exports = {
  checkId: 'ETP-03',
  title: 'Menu quản trị đủ mục baseline',
  tier: 2,
  checklistVersion: 'sha256:a3f1c9…',
  recordedAt: '2026-08-07T14:25:47Z',
  recordedFrom: 'https://thcstohieu.langson.edu.vn',

  // page  : Playwright Page đã mở sẵn
  // ctx   : { baseUrl, account, timeout, expect, evidence, log }
  async run(page, ctx) {
    await page.context().clearCookies();          // SSO dính chéo giữa tenant

    await page.goto(`${ctx.baseUrl}/admin`, { timeout: ctx.timeout });
    await page.fill('#UserName', ctx.account.username);
    await page.fill('#Password', ctx.account.password);
    await page.click('button[type=submit]');
    await page.waitForURL('**/admin/**', { timeout: ctx.timeout });

    const items = await page.$$eval('.sidebar .menu-item', els =>
      els.map(e => e.textContent.trim())
    );

    const forbidden = items.filter(t => t === 'Đơn vị');

    return ctx.evidence({
      pass: forbidden.length === 0,
      expected: "Không có mục 'Đơn vị' trong menu admin",
      actual: forbidden.length
        ? `Xuất hiện mục cấm: ${forbidden.join(', ')}`
        : 'Không có mục cấm',
      domSnippet: forbidden.length ? forbidden.join(', ') : null,
    });
  }
};
```

### Quy tắc viết replay

- **Phẳng.** Không POM, không class, không fixture, không lớp config. Một file = một check.
- **Không hardcode cred.** Luôn lấy từ `ctx.account`.
- **Không hardcode base URL.** Luôn `ctx.baseUrl` — đó là điều kiện để fan-out sang N tenant.
- **Selector đúng cái agent vừa dùng thật**, không "làm đẹp" lại thành selector chưa kiểm chứng.
- **`clearCookies()` đầu mỗi target** nếu các target dùng chung SSO.
- Trả về qua `ctx.evidence({...})` — runner tự gói thành Result JSON.

### Khi replay gãy

Runner bắt lỗi → đánh dấu check đó `needsRerecord` → agent chạy lại check đó bằng MCP Playwright → ghi đè bản replay mới. Chỉ check gãy mới rơi xuống agent, các check khác vẫn chạy node.

---

## 3. api-map (dùng để dọn dữ liệu bằng API)

Đường dẫn: `<cache.api_map>`

```json
{
  "discoveredAt": "2026-08-07",
  "authMode": "cookie",
  "authNote": "Cookie .AspNet.ApplicationCookie lấy từ phiên login, tái dùng cho mọi call",
  "entities": {
    "dataset": {
      "create": { "method": "POST",   "path": "/api/datasets" },
      "delete": { "method": "DELETE", "path": "/api/datasets/{id}" },
      "list":   { "method": "GET",    "path": "/api/datasets?q={prefix}" },
      "idFrom": "response.body.id"
    },
    "document": {
      "delete": { "method": "DELETE", "path": "/api/datasets/{datasetId}/docs/{id}" },
      "parent": "dataset"
    }
  }
}
```

### Cách dựng lần đầu

1. Lần đầu tạo + xóa một object bằng UI, bật `browser_network_requests` ghi lại toàn bộ request.
2. Lọc ra request tạo và request xóa: lấy method, path, payload, header auth.
3. Ghi vào api-map, lưu lại. Từ đó về sau cleanup gọi thẳng API, không click.

### Quy tắc cleanup

- Ghi object vào sổ dọn **ngay khi tạo xong**, trước cả bước assert.
- Cleanup đặt trong `finally` — case crash vẫn dọn.
- Idempotent: HTTP 404 khi xóa = đã xóa rồi, không tính lỗi.
- Có `parent` → xóa con trước cha.
- Cuối batch: `list` theo `prefix` rồi xóa phần sót. Sweeper dọn được > 0 object nghĩa là có case dọn hụt → ghi vào báo cáo.
- Dọn thất bại (API trả 500, nút xóa không hoạt động) là **defect của sản phẩm** → ghi result, không nuốt lỗi.
