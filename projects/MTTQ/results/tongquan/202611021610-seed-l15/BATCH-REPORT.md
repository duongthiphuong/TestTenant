# Seed + đo L-15 — **REOPEN_LOI_MOI**

| URL | `https://ubmattran-caobang.ddns.net` |
| Commit | `0275943` |
| HS tạo | KN-20261102-4F43626A, KN-20261102-1BB99978, KN-20261102-15ABD1FC |

## Assertions
- **A_HDND_bang_tang**: PASS — chuyển OK 2; Δ bảng HDND=2
- **B_HDND_TQ011**: PASS — khớp
- **C_HDND_TQ016_sau_seed**: FAIL — SUM tháng=2 bảng=11 · cột cuối T11=2
- **D_MTTQ_L15_cu_P_vs_PF**: PASS — không còn pattern SUM=P+F trong khi bảng=P (F=22 SUM=1 bảng=1)
- **E_cot_thang_hien_tai_vs_seed**: PASS — cột T11=2; kỳ vọng ≥ 2 HS seed vừa chuyển
- **F_quaHan_vs_bang_HDND**: PASS — Quá hạn=0 bảng=11 (lỗi kiểu cũ chỉ khi Quá hạn > bảng)

## Số liệu
| | MTTQ trước | MTTQ sau | HDND trước | HDND sau |
|---|---|---|---|---|
| bảng | 0 | 1 | 9 | 11 |
| P / F | 0/20 | 1/22 | 9/10 | 11/10 |
| SUM tháng | 0 | 1 | 0 | 2 |
| Quá hạn | 0 | 0 | 0 | 0 |
| TQ-01.1 | Passed | Passed | Passed | Passed |
| TQ-01.6 | Passed | Passed | Failed | Failed |

**Kết luận: REOPEN_LOI_MOI**
- Không còn lỗi kiểu cũ trên data seed.
- Còn lệch biểu đồ tháng (SUM/cột hiện tại) so với bảng sau khi có HS mới hôm nay.