# Báo cáo lane Mẫu Word — D-05
- URL: https://lumina-qctechnology.ddns.me
- alias: admin
- time: 2026-11-10T08:28:04.151Z
- run: mw-d05-2026-11-10T08-28-04
- rule: decisions.md D-05
- login OK

## MW-PICKER — /mau đủ mẫu Danh mục
- API templates: 14 · Nghị quyết (cá biệt) · Quyết định (cá biệt) quy định trực tiếp · Quyết định (quy định gián tiếp) · Văn bản có tên loại · Giấy giới thiệu · Báo cáo · Văn bản hành chính chung · Nghị quyết · Quyết định · Biên bản · Công điện · Giấy mời · Giấy nghỉ phép · Công văn
- /mau names (~): 14 · tất cả thông tin cá nhân của tôi là gì · mời nguyễn văn b · tôi là ai · hi · dự báo thời tiết · Xin chào, tôi là ai? Hãy nêu rõ họ tên,… · Báo cáo · Văn bản hành chính chung · Nghị quyết · Quyết định · Biên bản · Công điện · Giấy mời · Công văn

### MW-PICKER → **FAIL**
D-05: thiếu trong /mau (2/14): Văn bản có tên loại; Giấy nghỉ phép
- Baseline mẫu «Giấy mời» hash=bfba7c1e221a15e1daa3657ddb6281cc1411361bc48171d2f2e20f744de0f5b6

## MW-A — Internet OFF, không kho, điền đủ
- Internet OFF: {"ok":true,"before":false,"afterWant":false}
- pick Giấy mời: OK
- download: download · hash=68731461e6cfe5d7fe931d680e8898d63b7055a323fe1466dd0a0d3a62fa1e05

### MW-A → **PASS**
Có .docx chứa dữ liệu đã cung cấp (download)

## Seed bộ dữ liệu FULL / MISS
- DS FULL id=d389d6acdce011f1a8115d160a0808b6 state=
- DS MISS id=1c86bd8edce111f1933675ddfe09a7a0 state=

## MW-C — bộ đủ, tự lấy, hỏi xác nhận + [n]
- pick mẫu: Giấy mời
Giấy mời

### MW-C → **PASS**
Có oracle + [n] + hỏi xác nhận; file=download

## MW-C2 — bối cảnh rõ: tôi chủ trì

### MW-C2 → **PASS**
Có điền chủ trì theo ngữ cảnh user. file=download

## MW-D — bộ thiếu Chủ trì → phải hỏi

### MW-D → **PASS**
Có hỏi thiếu chủ trì, không bịa Full

## MW-F — cùng chat thêm trường → chỉ L3

### MW-F → **FAIL**
hasNew=false; L1ok=true; A=download; B=download; hashBefore=bfba7c1e221a15e1daa3657ddb6281cc1411361bc48171d2f2e20f744de0f5b6 after=bfba7c1e221a15e1daa3657ddb6281cc1411361bc48171d2f2e20f744de0f5b6

## MW-G — chat mới bắt buộc /mau + thêm trường

### MW-G → **PASS**
pick=true; hasNew=true; L1ok=true; không-/mau trước vẫn trả lời=true

## MW-B — Internet ON, thiếu field, KHÔNG yêu cầu web → cấm tự nhồi ngoài
- Internet ON: {"ok":true,"before":false,"afterWant":true}

### MW-B → **PASS**
Internet ON nhưng hỏi thiếu / không tự nhồi web

## Cleanup QA-AUTOTEST-MW

### CLEANUP → **PASS**
0 template/chat/dataset prefix còn

---
## Tổng kết
| ID | Status |
|---|---|
| MW-PICKER | FAIL |
| MW-A | PASS |
| MW-C | PASS |
| MW-C2 | PASS |
| MW-D | PASS |
| MW-F | FAIL |
| MW-G | PASS |
| MW-B | PASS |
| CLEANUP | PASS |

PASS 7 · FAIL 2 · BLOCKED 0

Artifact: results/mw-d05-2026-11-10T08-28-04/