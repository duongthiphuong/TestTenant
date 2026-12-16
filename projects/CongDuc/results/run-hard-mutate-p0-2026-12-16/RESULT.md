# Hard mutate P0 — QA-AUTOTEST-D (v4 iframe/Edit)

- **Môi trường:** `https://congduclangson.ddns.net/denkycung`
- **Tài khoản:** `host_admin`
- **Phạm vi:** PRE=QA-AUTOTEST-D; Edit iframe named fields; CAPTCHA public BLOCKED
- **Tổng:** **9** | PASS 8 | FAIL 0 | BLOCKED 1 | Not test 0

## FAIL (0)
- (none)

| Sheet | ID | Kết quả | Ghi chú | Evidence |
|---|---|---|---|---|
| (sheet) | LOGIN | **PASS** | logged in as admin | — |
| Tiep-nhan-CTV | TN_CTV_45 | **PASS** | saveOk=true; listHit=true; marker=QA-AUTOTEST-D-TN_CTV_45-97734406 | C:\Users\menhd\Downloads\Phuong_QC\TestTenant\projects\CongDuc\results\run-hard-mutate-p0-2026-12-16\evidence\TN_CTV_45_after_save.png |
| DT-Quan-ly-cong-duc | QT_57 | **PASS** | via=iframe:nkycung/Admin/Merit/CongDuc/CongDuc/Edit; steps=DonorName,Amount; readBack=QA-AUTOTEST-D-QT_57-97781826; saveOk=true; listHit=true; cleanup=false; marker=QA-AUTOTEST-D-QT_57-97781826 | C:\Users\menhd\Downloads\Phuong_QC\TestTenant\projects\CongDuc\results\run-hard-mutate-p0-2026-12-16\evidence\QT_57_after_save.png |
| DT-Quan-ly-thu | TCQ_75 | **PASS** | via=iframe:t/denkycung/Admin/Merit/CongDuc/Thu/Edit; steps=Name,Amount; readBack=QA-AUTOTEST-D-TCQ_75-97807991; saveOk=true; listHit=true; cleanup=false; marker=QA-AUTOTEST-D-TCQ_75-97807991 | C:\Users\menhd\Downloads\Phuong_QC\TestTenant\projects\CongDuc\results\run-hard-mutate-p0-2026-12-16\evidence\TCQ_75_after_save.png |
| DT-Quan-ly-chi | TCQ_82 | **PASS** | via=iframe:t/denkycung/Admin/Merit/CongDuc/Chi/Edit; steps=Name,Amount; readBack=QA-AUTOTEST-D-TCQ_82-97834172; saveOk=true; listHit=true; cleanup=false; marker=QA-AUTOTEST-D-TCQ_82-97834172 | C:\Users\menhd\Downloads\Phuong_QC\TestTenant\projects\CongDuc\results\run-hard-mutate-p0-2026-12-16\evidence\TCQ_82_after_save.png |
| DT-Diem-tiep-nhan | DTN_19 | **PASS** | via=iframe:ng/Admin/Merit/CongDuc/DiemTiepNhan/Edit; steps=Name; readBack=QA-AUTOTEST-D-DTN_19-97860264; saveOk=true; listHit=true; cleanup=false; marker=QA-AUTOTEST-D-DTN_19-97860264 | C:\Users\menhd\Downloads\Phuong_QC\TestTenant\projects\CongDuc\results\run-hard-mutate-p0-2026-12-16\evidence\DTN_19_after_save.png |
| DT-Loai-hien-vat | LHV_01 | **PASS** | via=iframe:nkycung/Admin/Merit/CongDuc/HienVat/Edit; steps=Name; readBack=QA-AUTOTEST-D-LHV_01-97904135; saveOk=true; listHit=true; cleanup=false; marker=QA-AUTOTEST-D-LHV_01-97904135 | C:\Users\menhd\Downloads\Phuong_QC\TestTenant\projects\CongDuc\results\run-hard-mutate-p0-2026-12-16\evidence\LHV_01_after_save.png |
| DT-Tai-khoan-nhan | TKN_01 | **PASS** | via=create-url; steps=FundName,AccountNo; saveOk=true; listHit=true; cleanup=false; marker=QA-AUTOTEST-D-TKN_01-97975967 | C:\Users\menhd\Downloads\Phuong_QC\TestTenant\projects\CongDuc\results\run-hard-mutate-p0-2026-12-16\evidence\TKN_01_after_save.png |
| Man-hinh-khach | CD_33 | **BLOCKED** | Public /cong-duc tạo QR cần CAPTCHA tay | — |