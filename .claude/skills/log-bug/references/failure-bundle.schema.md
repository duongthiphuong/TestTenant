# FailureBundle — schema chuẩn cho skill log-bug

Mọi adapter (`from-run-tc`, `from-engine-result`, `from-playwright-json`, `from-mcp-batch`) phải
xuất hoặc chuẩn hoá về cấu trúc này trước khi agent phân tích.

## JSON schema (mô tả)

```json
{
  "bundleVersion": "1.0",
  "source": "run-tc | engine | playwright-json | mcp-batch",
  "sourcePath": "đường dẫn file gốc",

  "project": "Portal | Lumina | MTTQ | PROJECT_UNKNOWN",
  "projectKey": "Portal",
  "env": "dev | stag | prod | uat | unknown",

  "testId": "PQ-01.2",
  "testName": "ADMIN_SUPER thiếu quyền hủy hồ sơ",
  "testFile": "MTTQ/automation/qa/engine/cases.js",
  "testTitle": "optional — title đầy đủ từ runner",

  "status": "FAIL | BLOCKED",
  "url": "https://example.com/admin/...",
  "browser": "chromium | null",
  "os": "win32 | null",

  "timestamp": "2026-08-12T07:00:00.000Z",
  "errorMessage": "Assertion failed: ...",
  "stackTrace": "optional",

  "expected": "Mong đợi theo spec/TC",
  "actual": "Thực tế quan sát được",

  "evidence": {
    "screenshot": "path hoặc null",
    "trace": "path hoặc null",
    "video": "path hoặc null",
    "networkTrace": "path hoặc null",
    "domSnippet": "optional",
    "httpStatus": 200
  },

  "evidenceMissing": ["spec-cite", "screenshot"],

  "run": {
    "runId": "20260812-070000",
    "gitBranch": "main",
    "gitSha": "abc1234",
    "tier": 2
  },

  "blockedCause": null,
  "raw": {}
}
```

## Quy tắc bắt buộc

1. **`status: FAIL`** mới đủ điều kiện đề xuất log bug sản phẩm. `BLOCKED` → phân loại theo `blockedCause`, không ADO.
2. **`evidence` không rỗng** khi `status: FAIL` — thiếu artifact → ghi `evidenceMissing`, `evidenceStrength: weak`.
3. **Không ghi secret** vào bất kỳ field nào (password, PAT, cookie, Authorization header).
4. **`project: PROJECT_UNKNOWN`** khi adapter không xác định được từ metadata — skill hỏi QA chọn.
5. **`account`** nếu có chỉ ghi alias (`user_admin`), không ghi username/password thật.

## AI Analysis output (Phase 1 skill — không trigger ADO)

```json
{
  "classification": "PRODUCT_BUG | AUTOMATION_ERROR | TEST_DATA_ERROR | ENVIRONMENT_ERROR | NETWORK_ERROR | EXPECTED_BEHAVIOR | UNKNOWN",
  "evidenceStrength": "strong | partial | weak",
  "eligibleForAdo": true,
  "blockedCauseMapped": null,
  "summary": "Mô tả ngắn hành vi sản phẩm",
  "reason": "Giải thích dựa trên evidence",
  "recommendedAction": "MANUAL_REVIEW",
  "proposedTitle": "[Module] Mô tả bug cho dev",
  "evidenceMissing": []
}
```

**Không dùng `confidence` phần trăm** — thay bằng `evidenceStrength` + liệt kê thiếu gì.

## Cờ an toàn trước khi gọi ADO

Tất cả phải `true` mới được `ado-client createBug`:

- `CONFIRMED_BY_QA === true`
- `project !== 'PROJECT_UNKNOWN'`
- `CREATE_NEW_BUG === true`
- `eligibleForAdo === true`
- `adoProject !== 'FILL_ME'`
