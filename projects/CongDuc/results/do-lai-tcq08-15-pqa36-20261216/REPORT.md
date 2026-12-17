# Đo lại TCQ_08 · TCQ_15 · PQA_36 — 2026-12-16

- Env: https://congduclangson.ddns.net/denkycung
- TK chính: host_admin

## TCQ_08: **PASS**
- Tải được file via=button name=phieu-thu-20261216.xlsx bytes=11848
- Evidence: evidence/TCQ_08.png

## TCQ_15: **PASS**
- Tải được file via=button name=phieu-chi-20261216.xlsx bytes=8461
- Evidence: evidence/TCQ_15.png

## PQA_36: **BLOCKED**
- Thiếu tài khoản nghiệp vụ `qa_role_ctv` (hoặc alias CTV) trong account.md UAT — case yêu cầu role KHÔNG có quyền Thu/Chi/Báo cáo. Không đo bằng host_admin (sẽ PASS oan).
- Evidence: evidence/PQA_36.png

