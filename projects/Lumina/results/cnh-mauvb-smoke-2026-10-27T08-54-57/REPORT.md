# Smoke CNH/MAUVB — 2026-10-27T08-54-57

- **Môi trường:** https://lumina.qctechnology.vn
- **Target dự kiến:** https://lumina.qctechnology.vn
- **E-02 khớp:** true
- **Tài khoản:** alias `user_A`
- **Seed:** `QA-AUTOTEST-CNH-SEED-2026-10-2708-5` (tự tạo nếu thiếu; cleanup mặc định)
- **Quy ước:** khi run nếu chưa có data thì tự seed
- **Thời điểm:** 2026-10-27T08:55:48.883Z

| ID | Kết quả | Chi tiết |
|---|---|---|
| SEED_LOCAL | PASS | Fixture local TPL + DOC-CNH-01 đã có — không gen lại |
| GATE_LOGIN | PASS | Đăng nhập alias user_A OK · URL=https://lumina.qctechnology.vn/trang-chu |
| SEED_DATASET | PASS | Tạo mới QA-AUTOTEST-CNH-SEED-2026-10-2708-5 id=1818a85ad1e411f1a8047154424d6375 |
| SEED_DOC | PASS | Upload + ingest DOC-CNH-01.txt docId=18438674d1e411f1a2a5ad48bead7b76 |
| SEED_INGEST | PASS | Trạng thái bóc tách DOC: DONE (chờ ≤90s) |
| SEED_CHAT | PASS | Trợ lý QA-AUTOTEST-CNH-SEED-2026-10-2708-5 id=1a59ef98d1e411f1bd351b8612abdcde |
| API_PROFILE_FIELDS | BLOCKED | users/me keys=[avatar,color_schema,create_date,create_time,email,has_password,id,is_active,is_anonymous,is_authenticated,is_superuser,language,last_login_time,login_channel,nickname,organizations,phone,saas_tenant_id,status,timezone,update_date,update_time,user_type] — chưa có 3 trường YC |
| CNH_01 | BLOCKED | YC 3 trường chưa có trên API/UI (Q-LUM-26/31) |
| SEED_USER_B | PASS | Đã tạo user_B nick=QA-AUTOTEST-CNH-B id=1c6038bad1e411f1a2a5ad48bead7b76 (lưu account.auto-created.local.md) |
| CNH_10 | PASS | user_A không thấy hội thoại QA-AUTOTEST-CNH-ISO-B-2026-10-2708 của B (API list) |
| CNH_05 | BLOCKED | A.ok=false B.ok=true — không đủ artifact (chat/UI) |
| CNH_08 | PASS | Câu trả lời chứa QT-LUMINA-2026-88 (artifact) |
| MAUVB_01 | BLOCKED | UI thư viện mẫu chưa có. Local TPL đã seed (SEED_LOCAL). Q-LUM-22/31. |
| MAUVB_04 | BLOCKED | Phụ thuộc UI mẫu VB |
| MAUVB_05 | BLOCKED | Phụ thuộc UI mẫu VB |
| CROSS_01 | BLOCKED | Phụ thuộc UI mẫu VB |
| DISCOVER_UI | PASS | mauVb=false · seed=QA-AUTOTEST-CNH-SEED-2026-10-2708-5 · alias=user_A |
| CROSS_02 | PASS | Đã xóa seed QA-AUTOTEST-CNH-SEED-2026-10-2708-5 và verify sạch |
| CANARY_TRO_CHUYEN | PASS | Mở /tro-chuyen · URL=https://lumina.qctechnology.vn/tro-chuyen |

**Tóm tắt:** PASS 12 · FAIL 0 · BLOCKED 7

Artifact: `shots/`, `seed.json`, `api-me.json`.