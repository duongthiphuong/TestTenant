# Trạng thái chạy — MyMeeting API v2

Cập nhật: 2026-08-22 · agent Casey · QA «tất cả» (D-11)

## Tổng hợp 175 TC

| Folder | PASS | FAIL | BLOCKED | Ghi chú |
|---|---:|---:|---:|---|
| 01 | 132* | 5 | 0 | *134 PASS sau recheck (tên unique) |
| 02 | 2 | 0 | 4 | Thiếu Audios/ + token DEV |
| 03 | 4 | 0 | 0 | |
| 04 | 0 | 0 | 23 | D-10 mở · thiếu Audios/ + Q-MYM-06 |
| 05 | — | — | — | Chưa chạy (tải nặng ~2 GB) |

**Bug đã ghi:** `defects/BUG-LIST.md` — BUG-MYM-001…004 · bug #8 đóng (D-11)

---

## Lượt «tất cả» — 22/08/2026

| Việc | Kết quả |
|---|---|
| Cập nhật TC MM_API_09, 10, 134 | ✓ `tc-data/` + regen collection |
| Log bug (D-11) | ✓ BUG-LIST.md (chưa ADO — Q-MYM-20) |
| Folder 04 | `BATCH-REPORT-FOLDER04-20260822-101300.md` — 23 BLOCKED |
| Audios/ | **Vẫn thiếu** trên máy |

---

## Recheck 6 FAIL folder `01`

| | |
|---|---|
| Báo cáo | `reports/api/BATCH-REPORT-RECHECK-FAIL6-20260822-101013.md` |
| PASS / FAIL | **1 / 5** |

| Case | Recheck |
|---|---|
| MM_API_134 | **PASS** (tên unique + cleanup) |
| MM_API_07, 08, 42, 09, 10 | FAIL (xem BUG-LIST) |

---

## Lượt folder `03`

| | |
|---|---|
| Báo cáo | `reports/api/BATCH-REPORT-FOLDER03-20260822-100709.md` |
| PASS | **4/4** |

---

## Lượt folder `02`

| | |
|---|---|
| Báo cáo | `reports/api/BATCH-REPORT-FOLDER02-20260822-095731.md` |
| PASS / BLOCKED | **2 / 4** |

---

## Lượt folder `01` (batch)

| | |
|---|---|
| Báo cáo | `reports/api/BATCH-REPORT-20260822-164816.md` |
| PASS / FAIL | **131 / 6** → sau recheck còn **5 FAIL** sàn |

Token: `.env.local` (gitignore) — đừng commit.

---

## Việc còn lại (cần dữ liệu ngoài máy)

1. **Copy `Audio_data_test/Audios/`** (~2,7 GB) → folder 02 (4 case), 04 (đa số), 05 (tải nặng)
2. **`ACCESS_TOKEN_DEV`** trong `.env.local` → MM_API_62, 12, 133, … (Q-MYM-06)
3. **ADO project** trong `bug-routing.yml` → log ticket dev

### Script chạy local

```powershell
cd projects\MyMeeting\testcases\api-v2
node _run-folder02-local.mjs
node _run-folder03-local.mjs
node _run-recheck-fail6-local.mjs
node _run-folder04-local.mjs
```

---

## DiGo (tách batch)

Offline/sync: `projects/DiGo/pending/offline-sync-chua-chot.md`
