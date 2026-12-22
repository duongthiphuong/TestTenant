# Verify #8920 — VERIFIED

**ADO:** [#8920](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8920)  
**Case:** `HKG_TLC_103` · Witness `HKG_TLC_117` PASS (cùng ngày batch TL)  
**Verdict: VERIFIED** — gốc **PASS 3/3** («Tài liệu chung», không chủ đề/RootGroupName)

| Run | Result | Dir |
|-----|--------|-----|
| 1 | PASS | `full-tl-d102-2026-12-18T09-02-10` |
| 2 | PASS | `full-tl-d102-2026-12-18T09-09-32` |
| 3 | PASS | `full-tl-d102-2026-12-18T09-11-35` |

**So prior REOPEN 08/12:** đảo chiều FAIL→PASS (trước: Shared documents / RootGroupName).

## Đề xuất regression (chờ QA duyệt — chưa Done)

| Vòng | Case | Lý do |
|------|------|-------|
| 1 | TLC_115 | Upload PDF nhóm gốc cùng màn |
| 1 | TLC_117 | Ô duyệt / khóa |
| 2 | TLT_119 | Xóa nhóm Mat cascade |
