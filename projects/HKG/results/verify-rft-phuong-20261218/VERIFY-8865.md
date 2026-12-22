# Verify #8865 — REOPEN

**Case:** `HKG_LT_8865`  
**Witness Start:** HTTP 0 (FETCH_ERR đo start) — môi trường API start không ổn; vẫn gọi được POST folders.  
**Gốc:** POST `/api/meetings/{id}/personal-documents/folders` → **HTTP 500**  
`{"message":"An internal error occurred during your request!"}`  

**Evidence:** `probe-lt-8865-2026-12-18T10-52-17` · So BUG-LIST gốc: **GIỐNG** (500).
