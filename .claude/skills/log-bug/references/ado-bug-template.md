# Template Bug Azure DevOps

Dùng khi Phase 4 tạo work item loại Bug. Title và description **tiếng Việt UTF-8 có dấu**.

## Title

```
[Module] Mô tả hành vi sản phẩm ngắn gọn
```

Prefix `[Automation]` tùy chọn nếu team quy ước. **Không** dùng:
- `Test failed`
- `Playwright timeout`
- `Automation error`

## Description (HTML hoặc Markdown — theo field ADO của team)

```
Environment: {env}
Project: {project}
Test: {testId} — {testName}
URL: {url}

Steps to Reproduce:
1. ...
2. ...

Expected Result:
{expected}

Actual Result:
{actual}

AI Analysis:
Classification: {classification}
Evidence strength: {evidenceStrength}
Reason: {reason}

Failure Details:
{errorMessage}

Automation: Playwright / run-tc / engine
Browser: {browser}
Branch: {gitBranch}
Commit: {gitSha}
Timestamp: {timestamp}
Source: {sourcePath}

Evidence (local paths — attach riêng):
- Screenshot: {screenshot}
- Trace: {trace}
- Video: {video}
```

## Trường ADO thường dùng

| Field | Giá trị |
|---|---|
| System.Title | proposedTitle |
| System.Description | template trên |
| System.IterationPath | **tự đề xuất theo ngày log** (`ado-sprints.yml`) — QA xác nhận |
| System.AreaPath | `areaPath` của route trong `bug-routing.yml` (bỏ trống → ADO dùng area mặc định) |
| Microsoft.VSTS.TCM.ReproSteps | Steps to Reproduce |
| Microsoft.VSTS.Common.Severity | **Không set lúc tạo** — QA chỉnh trên ADO app |
| Microsoft.VSTS.Common.Priority | **Không set lúc tạo** — QA chỉnh trên ADO app |
| System.AssignedTo | **Không set lúc tạo** — QA assign trên ADO app |
| Custom.BugSignature | `{project}:{testId}:{hash ngắn của actual}` — chống trùng |

**Không** đưa PAT, password, cookie vào description.
