---
name: log-bug
description: Log bug lên Azure DevOps (cổng QA) — cần project + nguồn FAIL
argument-hint: <Portal|Lumina|MTTQ> [--source=engine|run-tc|playwright-json|mcp-batch] [--path=...] [--testId=...]
---

Log bug sau test — chuyển FAIL sang Azure DevOps (Issue) qua cổng QA.

**Đọc `.claude/skills/log-bug/SKILL.md` và làm theo đúng từng phase.**

## Gợi ý tham số (user gõ sau `/log-bug`)

```
/log-bug <Portal|Lumina|MTTQ> [--source=...] [--path=...] [--testId=...]
         │                      │              │            └─ tùy chọn: PQ-01.2, ETP-03, AUTH-004…
         │                      │              └─ bắt buộc nếu có --source (đường dẫn file kết quả FAIL)
         │                      └─ engine | run-tc | playwright-json | mcp-batch
         └─ bắt buộc
```

| Project | `--source` gợi ý | `--path` mẫu |
|---|---|---|
| **MTTQ** | `engine` | `projects/MTTQ/automation/qa/engine/results/RESULT-latest.json` |
| **Portal** | `mcp-batch` | `projects/Portal/reports/thcs/<tenant-fail>.json` |
| **Lumina** | `playwright-json` | `projects/Lumina/reports/full-suite/playwright-report.json` |
| **run-tc** | `run-tc` | `results/<project>/<runId>/FAIL/<checkId>.json` |

**Ví dụ đầy đủ:**

```
/log-bug MTTQ --source=engine --path=projects/MTTQ/automation/qa/engine/results/RESULT-latest.json --testId=PQ-01.2
/log-bug Portal --source=mcp-batch --path=projects/Portal/reports/thcs/4-thcsdaidong....json
/log-bug Lumina --source=playwright-json --path=projects/Lumina/reports/full-suite/playwright-report.json
```

**Nếu user chỉ gõ `/log-bug` không kèm gì** → in bảng gợi ý trên (1 lần, ngắn) rồi hỏi: project nào, file FAIL ở đâu, testId (nếu file có nhiều FAIL).

**Điều kiện môi trường:** `AZURE_DEVOPS_PAT` đã set (org `bpn25106` trong `cau-hinh-ado/bug-routing.yml`). MTTQ log vào ADO project **Portal**.

**Iteration:** tự chọn theo ngày log (`cau-hinh-ado/ado-sprints.yml`). **Link BUG-LIST** dùng `/_sprints/taskboard/...?workitem={id}` — không dùng `/_workitems/edit`. **Severity / Priority / Assign** — QA chỉnh trên ADO app sau khi tạo.

Bốn luật không được vi phạm:

- **Không auto tạo Bug** khi test FAIL — chỉ sau QA «Xác nhận Bug» + «Tạo Bug mới».
- **Không đoán ADO project** — đọc `cau-hinh-ado/bug-routing.yml`.
- **Không đưa secret** (PAT, password, cookie) vào bundle / Bug / log.
- **MCP không bypass Manual Review** (Phase 2).
- **Manual bug phải quét chéo các màn tương tự (Phase 1.5)**: khi QA đưa 1 case lỗi manual, re-run check cùng hướng test trên các màn khác trong dự án; màn nào gặp cùng lỗi thì gom log chung 1 task ADO, tránh 1 kiểu lỗi khác màn phải log nhiều ticket.
