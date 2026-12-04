# D-105 remeasure 2026-12-02

Đã từng chạy 26–27/11 nhưng Excel gần như trống / không vào RUN-STATUS. Đo lại hôm nay.

## Batches
- `results/d105-dv-ntg-p0-2026-12-02T10-52-11`
- `results/wave3-d105-full-2026-12-02T10-57-01`
- `results/wave3-d105-moi-gap-p0-2026-12-02T11-17-24`
- `results/wave3-d105-moi-gap-p1-2026-12-02T11-39-42`

## Verdict gộp (ưu tiên PASS/FAIL đo thật > BLOCKED stub)
- PASS: 30
- FAIL: 9
- BLOCKED: 21

## Excel 3 sheet
- **Đơn vị**: ghi 9 · còn trống 29
- **Nhóm tổng hợp**: ghi 12 · còn trống 32
- **Mời ĐV-Nhóm**: ghi 33 · còn trống 25

## FAIL
- **HKG_DV_08** — toastCreate«Đã thêm đơn vị» onTree=true headOk=false head«DATA: không chọn được trưởng «QA-AUTOTEST Chủ trì»» · CLEANUP_FAILED true
- **HKG_NTG_12** — tags=[] both=false rows=0 apiN=5
- **HKG_NTG_14** — toast«Vui lòng thêm thành viên cho nhóm» code«» mem«»
- **HKG_MOI_06** — btns= delegated=false dl=0 drawer=
- **HKG_UQ_88** — delegated=false dl=0 calB=false
- **HKG_MOI_07** — calA=false bellA=false dl=0
- **HKG_MOI_09** — calA=false dl=0
- **HKG_MOI_14** — Lưu được lời mời nhóm với 0 thành viên
- **HKG_MOI_36** — hasOu=true groups=(none) calA=false

## P1 còn thiếu (site timeout)
- MOI_38, 43–47 chưa chạy nốt.
- MOI_41/42/48–56: runner chỉ đánh BLOCKED TOOL (chưa harness) — chưa ghi Excel vì chưa có RESULT.
