# Recheck FAIL — MW-PICKER + MW-F
- URL: https://lumina-qctechnology.ddns.me · alias admin · 2026-11-10T08:50:19.552Z · mw-d05-recheck-2026-11-10T08-50-19
- login OK

## Recheck MW-PICKER (khớp exact)
- Catalog API (14): Nghị quyết (cá biệt) · Quyết định (cá biệt) quy định trực tiếp · Quyết định (quy định gián tiếp) · Văn bản có tên loại · Giấy giới thiệu · Báo cáo · Văn bản hành chính chung · Nghị quyết · Quyết định · Biên bản · Công điện · Giấy mời · Giấy nghỉ phép · Công văn
- /mau strict (8): Báo cáo · Văn bản hành chính chung · Nghị quyết · Quyết định · Biên bản · Công điện · Giấy mời · Công văn

### MW-PICKER → **FAIL**
Vẫn thiếu exact 6/14: Nghị quyết (cá biệt); Quyết định (cá biệt) quy định trực tiếp; Quyết định (quy định gián tiếp); Văn bản có tên loại; Giấy giới thiệu; Giấy nghỉ phép. /mau có 8 mục.

## Recheck MW-F (tải đúng file QC-F-999)
- hash mẫu Giấy mời trước: bfba7c1e221a15e1daa3657ddb6281cc1411361bc48171d2f2e20f744de0f5b6
- A: none size=undefined has999=false
- B: none size=undefined tried=["[AI] QA-AUTOTEST-MW-RC-F Đã xuất lại giấy mời với trường bổ sung Mã cuộc họp: QC-F-999: Tên cuộc họp: Họp F — Mã cuộc họ"]
- hash mẫu sau: bfba7c1e221a15e1daa3657ddb6281cc1411361bc48171d2f2e20f744de0f5b6

### MW-F → **FAIL**
Chat có QC-F-999 nhưng nội dung file không có. sameAsA=null L1ok=true howB=none sizeB=undefined

## Cleanup prefix QA-AUTOTEST-MW-RC — done

---
## Tổng recheck
| ID | Status |
|---|---|
| MW-PICKER | FAIL |
| MW-F | FAIL |