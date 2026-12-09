Chạy kiểm thử toàn diện (Full-Site Audit) 4 luồng song song A/B/C/D, độc lập với file Excel TC.

**Đọc `.claude/skills/site-audit/SKILL.md` và làm theo đúng từng phase.**

Cấu trúc 4 luồng:
- **Luồng A**: Vòng đời nghiệp vụ cốt lõi (đúng vai trò thật) + Heuristic/UX/i18n/trang công khai.
- **Luồng B**: Phân quyền API/OData (`norole` + 6 vai trò), IDOR đọc/ghi, vòng đời session, upload bypass, bảo mật thụ động (`.claude/skills/security-audit/SKILL.md`).
- **Luồng C**: Module phụ, CRUD + trùng/biên/silent-error, tìm kiếm không dấu, xuất file, nhật ký bảo mật.
- **Luồng D**: Responsive (Trang + Modal × 7 viewport) + Hiệu năng Frontend (`.claude/skills/responsive-audit/SKILL.md` & `.claude/skills/fe-perf-audit/SKILL.md`).

Cuối đợt: gộp trùng 4 luồng, chấm điểm, ra kết luận Go/No-Go, che PII và xuất báo cáo HTML bằng `.claude/skills/audit-report-html/SKILL.md`.
