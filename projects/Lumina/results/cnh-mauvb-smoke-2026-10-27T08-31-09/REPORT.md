# Smoke CNH/MAUVB — 2026-10-27T08-31-09

- **Môi trường:** https://lumina.qctechnology.vn
- **Target dự kiến:** https://lumina.qctechnology.vn
- **E-02 khớp:** true
- **E-01a self-test:** 29/29 đạt (trước batch)
- **Tài khoản:** alias `admin` (user_A sai mật khẩu trên UI)
- **Thời điểm:** 2026-10-27T08:31–08:32Z
- **Script:** `automation/smoke-cnh-mauvb.js`

| ID | Kết quả | Chi tiết |
|---|---|---|
| GATE_LOGIN | PASS | Đăng nhập admin OK → `/trang-chu` |
| GATE_LOGIN_TRY_user_A | BLOCKED | Sai mật khẩu / crypt — cập nhật `account.md` |
| DISCOVER_UI | PASS | Menu: không thấy mẫu VB; 43 link |
| CNH_01 | BLOCKED | API `GET /api/v1/users/me` **không** có 3 trường YC; chữ “lĩnh vực/chuyên môn” trên landing là marketing (false positive) |
| CNH_02…04 | BLOCKED | Phụ thuộc UI/API 3 trường |
| CNH_05 / CNH_10 | BLOCKED | Thiếu ≥2 user hồ sơ khác (Q-LUM-15/29); user_A không login được |
| MAUVB_01…05,09 | BLOCKED | Không có UI thư viện mẫu trên build (Q-LUM-22). File TPL đã sẵn local |
| CROSS_01 | BLOCKED | Phụ thuộc MAUVB + CNH |
| API_PROFILE_FIELDS | BLOCKED | `/users/me` 200 nhưng không có field mở rộng |
| CROSS_02 | PASS | Không tạo QA-AUTOTEST — cleanup N/A |
| CANARY_TRO_CHUYEN | PASS | `/tro-chuyen` mở được |

**Tóm tắt:** PASS 4 · FAIL 0 · BLOCKED (phần lớn In-scope do YC chưa deploy + thiếu TK)

## Kết luận

Không ghi PASS nghiệp vụ CNH/MAUVB. Môi trường sống, login admin và canary chat list OK. **Chặn chính:** YC chưa có trên build + credential user + thiếu user thứ hai.

Artifact: `shots/`, `nav-probe.json`, `api-me-probe.json`, `LESSONS.md`.
