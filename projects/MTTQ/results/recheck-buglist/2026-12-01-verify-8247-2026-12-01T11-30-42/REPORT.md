# Recheck #8247 / L-58 — VERIFIED

**Ngày:** 2026-12-01T11:30:44.734Z
**Môi trường:** `https://ubmattran-caobang.ddns.net` · commit kho QA `ae78ee8` · tài khoản `admin_A`
**Case gốc:** `QT131` · quy trình đo: `QT_QAAT` (D-24, không đụng QT_XA)
**ADO:** To Do + Fixed in Commit `a97d1a3…` · https://dev.azure.com/bpn25106/Portal/_workitems/edit/8247
**Expected (D-12 / BUG-LIST):** Đổi SLA ghi nhật ký có người, trước/sau, thời gian, lý do

## Phase 1
- Chứng nhân (Lịch sử QT_QAAT sau publish): **PASS** · 2 phiên bản · `results/recheck-buglist/2026-12-01-verify-8247-2026-12-01T11-30-42/evidence/00-witness-qt-qaat-lich-su.png`
- QT131-r1: **PASS** · history items=2 · slaWord=true · 5→6=true · reasonForm=true · evidence: `results/recheck-buglist/2026-12-01-verify-8247-2026-12-01T11-30-42/evidence/QT131-r1__lich-su.png` · `results/recheck-buglist/2026-12-01-verify-8247-2026-12-01T11-30-42/evidence/QT131-r1__audit-logs.png`
- QT131-r2: **PASS** · history items=2 · slaWord=true · 5→6=true · reasonForm=true · evidence: `results/recheck-buglist/2026-12-01-verify-8247-2026-12-01T11-30-42/evidence/QT131-r2__lich-su.png` · `results/recheck-buglist/2026-12-01-verify-8247-2026-12-01T11-30-42/evidence/QT131-r2__audit-logs.png`
- QT131-r3: **PASS** · history items=2 · slaWord=true · 5→6=true · reasonForm=true · evidence: `results/recheck-buglist/2026-12-01-verify-8247-2026-12-01T11-30-42/evidence/QT131-r3__lich-su.png` · `results/recheck-buglist/2026-12-01-verify-8247-2026-12-01T11-30-42/evidence/QT131-r3__audit-logs.png`

## Quan sát modal (lần 1)
```
Lịch sử thay đổi QT_QAAT — QA-AUTOTEST quy trình thử Phiên bản Thay đổi bản nháp 4 lần lưu 01/12/2026 18:32 admin QA-AUTOTEST đổi SLA 5→6 QT131-r1 v1 Khởi tạo Đã XB 01/12/2026 18:25 admin QA-AUTOTEST publish verify-8247 2026-12-01-verify-8247-2026-12-01T11-25-35 Thay đổi bản nháp Mỗi lần Lưu nháp có thay đổi: người sửa, thời gian, giá trị trước → sau và lý do. 01/12/2026 18:32 admin Bản nháp v1.1 
```

## Cleanup QT_QAAT: {"deleted":false,"status":403,"msg":"Không tìm thấy quy trình 3A25438C-D87C-5D0A-B72E-585D470D1CCA."}

## Verdict: **VERIFIED**