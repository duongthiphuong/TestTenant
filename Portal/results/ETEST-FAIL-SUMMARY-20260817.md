# Tổng hợp tenant lỗi eTest theo theme

- Tổng tenant theme lấy từ unique host trong Tenant xlsx (không lấy batch nhỏ mới nhất).
- MN hôm nay: 08 SKIPPED; chỉ đếm FAIL step 07 khi menu vẫn có «Ngân hàng câu hỏi/đề thi».
- Theme khác: `07_etest_exams` FAIL và/hoặc click «Ngân hàng câu hỏi» FAIL.

| Theme | Tổng tenant (xlsx) | Tenant lỗi eTest | Tỷ lệ |
|---|---:|---:|---:|
| Mầm non (MN) | 224 | 43 | 43/224 (19.2%) |
| Tiểu học (TH) | 150 | 18 | 18/150 (12.0%) |
| THCS | 122 | 8 | 8/122 (6.6%) |
| THPT & TH+THCS | 110 | 9 | 9/110 (8.2%) |
| Sở / GDTX / DTNT | 22 | 4 | 4/22 (18.2%) |

## Mầm non (MN)

- Báo cáo: `BATCH-REPORT-20260817-155643.md`
- Lỗi eTest: **43** tenant

- `mn1710.langson.edu.vn` — 07_theme_specific_check (menu etest trên MN)
- `mn195.langson.edu.vn` — 07_theme_specific_check (menu etest trên MN)
- `mn29.langson.edu.vn` — 07_theme_specific_check (menu etest trên MN)
- `mn83.langson.edu.vn` — 07_theme_specific_check (menu etest trên MN)
- `mnbangmac.langson.edu.vn` — 07_theme_specific_check (menu etest trên MN)
- `mnbason.langson.edu.vn` — 07_theme_specific_check (menu etest trên MN)
- `mnbinhgia.langson.edu.vn` — 07_theme_specific_check (menu etest trên MN)
- `mncaolau.langson.edu.vn` — 07_theme_specific_check (menu etest trên MN)
- `mnchilangtk.langson.edu.vn` — 07_theme_specific_check (menu etest trên MN)
- `mndaidong.langson.edu.vn` — 07_theme_specific_check (menu etest trên MN)
- `mndetham.langson.edu.vn` — 07_theme_specific_check (menu etest trên MN)
- `mndoanket.langson.edu.vn` — 07_theme_specific_check (menu etest trên MN)
- `mndongdang.langson.edu.vn` — 07_theme_specific_check (menu etest trên MN)
- `mngialoc.langson.edu.vn` — 07_theme_specific_check (menu etest trên MN)
- `mnhoabinhcl.langson.edu.vn` — 07_theme_specific_check (menu etest trên MN)
- `mnhoacu.langson.edu.vn` — 07_theme_specific_check (menu etest trên MN)
- `mnhoahong.langson.edu.vn` — 07_theme_specific_check (menu etest trên MN)
- `mnhoahongtt.langson.edu.vn` — 07_theme_specific_check (menu etest trên MN)
- `mnhoahuongduong.langson.edu.vn` — 07_theme_specific_check (menu etest trên MN)
- `mnhoasua.langson.edu.vn` — 07_theme_specific_check (menu etest trên MN)
- `mnhongphonghp.langson.edu.vn` — 07_theme_specific_check (menu etest trên MN)
- `mnhungson.langson.edu.vn` — 07_theme_specific_check (menu etest trên MN)
- `mnkhangchien.langson.edu.vn` — 07_theme_specific_check (menu etest trên MN)
- `mnkimdong.langson.edu.vn` — 07_theme_specific_check (menu etest trên MN)
- `mnlamson.langson.edu.vn` — 07_theme_specific_check (menu etest trên MN)
- `mnlienco.langson.edu.vn` — 07_theme_specific_check (menu etest trên MN)
- `mnmaipha.langson.edu.vn` — 07_theme_specific_check (menu etest trên MN)
- `mnmaisao.langson.edu.vn` — 07_theme_specific_check (menu etest trên MN)
- `mnminhkhai.langson.edu.vn` — 07_theme_specific_check (menu etest trên MN)
- `mnquockhanh.langson.edu.vn` — 07_theme_specific_check (menu etest trên MN)
- `mntanlien.langson.edu.vn` — 07_theme_specific_check (menu etest trên MN)
- `mntanminh.langson.edu.vn` — 07_theme_specific_check (menu etest trên MN)
- `mntantien.langson.edu.vn` — 07_theme_specific_check (menu etest trên MN)
- `mntanvan.langson.edu.vn` — 07_theme_specific_check (menu etest trên MN)
- `mnthaibinh.langson.edu.vn` — 07_theme_specific_check (menu etest trên MN)
- `mnthuongcuong.langson.edu.vn` — 07_theme_specific_check (menu etest trên MN)
- `mnthuyhung.langson.edu.vn` — 07_theme_specific_check (menu etest trên MN)
- `mntohieu.langson.edu.vn` — 07_theme_specific_check (menu etest trên MN)
- `mntriphuong.langson.edu.vn` — 07_theme_specific_check (menu etest trên MN)
- `mnvanlinh.langson.edu.vn` — 07_theme_specific_check (menu etest trên MN)
- `mnytich.langson.edu.vn` — 07_theme_specific_check (menu etest trên MN)
- `nhomtreanhduong.langson.edu.vn` — 07_theme_specific_check (menu etest trên MN)
- `nhomtrehoamai.langson.edu.vn` — 07_theme_specific_check (menu etest trên MN)

## Tiểu học (TH)

- Báo cáo: `BATCH-REPORT-20260804-163249.md`
- Lỗi eTest: **18** tenant

- `th1dinhlap.langson.edu.vn` — 07_etest_exams
- `th1huulung.langson.edu.vn` — 07_etest_exams
- `thaiquoc.langson.edu.vn` — 07_etest_exams
- `thcaikinh.langson.edu.vn` — 07_etest_exams
- `thhoangviet.langson.edu.vn` — 07_etest_exams
- `thhoathamph1.langson.edu.vn` — 07_etest_exams; nganHangCauHoiAccess
- `thhongphong.langson.edu.vn` — 07_etest_exams
- `thminhhoa.langson.edu.vn` — 07_etest_exams
- `thnhanly.langson.edu.vn` — 07_etest_exams
- `thsanvien.langson.edu.vn` — 07_etest_exams; nganHangCauHoiAccess
- `thsonha.langson.edu.vn` — 07_etest_exams
- `ththcsbasonph2.langson.edu.vn` — 07_etest_exams
- `ththcstanlapph1.langson.edu.vn` — 07_etest_exams
- `ththcstanlapvlph1.langson.edu.vn` — nganHangCauHoiAccess
- `thvannham.langson.edu.vn` — 07_etest_exams
- `thvulangph1.langson.edu.vn` — 07_etest_exams; nganHangCauHoiAccess
- `thyenloph1.langson.edu.vn` — 07_etest_exams; nganHangCauHoiAccess
- `thyenthinh.langson.edu.vn` — 07_etest_exams

## THCS

- Báo cáo: `BATCH-REPORT-20260731-164943.md`
- Lỗi eTest: **8** tenant

- `thcsgiacat.langson.edu.vn` — 07_etest_exams; nganHangCauHoiAccess
- `thcsluongnang.langson.edu.vn` — nganHangCauHoiAccess
- `thcsnhattien.langson.edu.vn` — 07_etest_exams; nganHangCauHoiAccess
- `thcsnhattienhl.langson.edu.vn` — 07_etest_exams; nganHangCauHoiAccess
- `thcsquanglang.langson.edu.vn` — 07_etest_exams
- `thcsvanan.langson.edu.vn` — 07_etest_exams; nganHangCauHoiAccess
- `ththcsbasonph3.langson.edu.vn` — 07_etest_exams; nganHangCauHoiAccess
- `ththcsbasonph4.langson.edu.vn` — 07_etest_exams; nganHangCauHoiAccess

## THPT & TH+THCS

- Báo cáo: `BATCH-REPORT-20260803-183612.md`
- Lỗi eTest: **9** tenant

- `ptdtbtththcslienhoi.langson.edu.vn` — 07_etest_exams
- `thcsthachdanph3.langson.edu.vn` — 07_etest_exams; nganHangCauHoiAccess
- `ththcsbacthuy.langson.edu.vn` — 07_etest_exams; nganHangCauHoiAccess
- `ththcsdongdangph2.langson.edu.vn` — 07_etest_exams; nganHangCauHoiAccess
- `ththcshoangvanthuph3.langson.edu.vn` — 07_etest_exams; nganHangCauHoiAccess
- `ththcslequydon.langson.edu.vn` — 07_etest_exams; nganHangCauHoiAccess
- `ththcslienson.langson.edu.vn` — 07_etest_exams; nganHangCauHoiAccess
- `ththcsmoda.langson.edu.vn` — 07_etest_exams; nganHangCauHoiAccess
- `ththcsvinhyen.langson.edu.vn` — 07_etest_exams; nganHangCauHoiAccess

## Sở / GDTX / DTNT

- Báo cáo: `BATCH-REPORT-20260803-094332.md`
- Lỗi eTest: **4** tenant

- `dtntchilang.langson.edu.vn` — 07_etest_exams
- `dtnthuulung.langson.edu.vn` — 07_etest_exams
- `dtntthcsbacson.langson.edu.vn` — 07_etest_exams; nganHangCauHoiAccess
- `trungtamgdtx2.langson.edu.vn` — 07_etest_exams; nganHangCauHoiAccess

