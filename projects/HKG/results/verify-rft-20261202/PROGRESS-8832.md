# Verify #8832 — 02/12/2026

**ADO:** [#8832](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/8832) · Ready For Test → **To Do**  
**Case gốc:** `HKG_MOI_40` (L-158) · Fix claim: `2a84a2e55`  
**Hệ:** `https://imeeting.ddns.net`

## Kết luận

| | Kết quả |
|---|---|
| Chứng nhân `HKG_MOI_45` | **PASS** (`bellTruong=true calTruong=true`) |
| Case gốc `HKG_MOI_40` | **FAIL** — `noOutsider` |
| Verdict | **REOPEN** |

Triệu chứng **giống** batch 27/11: đối chứng dương OK, người ngoài ĐV vẫn hiện trong danh sách cử.

## Chi tiết đo

- Seed phiên Công bố (status=4) chỉ mời fixture ĐV `QA-AUTOTEST Đơn vị test HKG` (code `00001`).
- `chu_tri` mở màn chờ → «Ủy quyền thay mặt» (drawer title: **Ủy quyền thay mặt cá nhân**).
- Search `QA-AUTOTEST Thành viên` → có (∈ ĐV X).
- Search `QA-AUTOTEST Khách mời` → **có** (∈ `QA-AUTOTEST DV_08…`, **không** ∈ ĐV X).
- Không thấy nút «Ủy quyền đại diện đơn vị» trên màn chờ (OU role Lãnh đạo `userCount=0`).

## Evidence

- Witness: `results/probe-8832-moi40-2026-12-02T04-05-01`
- Case gốc FAIL: `results/probe-8832-moi40-2026-12-02T04-14-11`
- Probe: `projects/HKG/probe-8832-moi40.js`
