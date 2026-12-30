# Review Manual TC — ELearning cập nhật định dạng R-100

## Review Summary — Manual TC
- Reviewer: Jordan (QA Lead)
- File reviewed: `projects/ELearning/testcases/testcase_ELearning.xlsx` · `projects/ELearning/testcases/cap-nhat-r100/.draft_r100.json` · `projects/ELearning/testcases/live-bo-sung/.draft_live_nua1.json`
- Blueprint: `projects/ELearning/testcases/cap-nhat-r100/blueprint_r100_20261229.md` (QA duyệt `ok` theo mặc định Q-R100-1…4)
- Phạm vi: chỉ định dạng R-100 (K-06). Không đòi case mới, ID mới, R-97/R-98/R-99, nhập Excel, sheet live chưa xuất, hay file Word.
- Total TCs: 2627 (2092 workbook / 100 sheet chức năng + 535 nháp live) | Date: 2026-12-29

| Metric | Số lượng |
|--------|---------|
| TC đạt | 1788 |
| TC có vấn đề | 839 |
| 🔴 Critical | 0 |
| 🟡 Major | 0 |
| 🟢 Minor | 1 |
| Missing TC | 0 |
| Duplicated TC | 0 |

Các mặc định QA đã chốt, không tính là lỗi: chỉ in đậm nhãn đã bọc `«...»` (261 case workbook chưa có `«...»` giữ chữ thường trên cột nội dung); tách bullet expected khi một dòng nhiều ý nối bằng `;` và giữ nguyên chữ; giữ khoảng trắng thăm dò trong `«  Tin học  »` / `«  QA-AUTOTEST …  »`; mặt nạ SĐT/CCCD như `«0912 *** 678»`, `«0012 **** 3456»`, `09xx *** xxx` không phải Markdown; đợt này không xuất `.docx`; 535 case live chỉ định dạng trên JSON; ID, nghĩa nghiệp vụ, cột K/L giữ nguyên.

## Scorecard
| Dimension | Score | Nhận xét |
|-----------|-------|----------|
| **Technique Correctness** (áp đúng EP/BVA/DT/ST) | 10/10 | Đợt này không đổi tag, ID hay kỹ thuật. Không mở lại review thiết kế. |
| **Coverage** (độ phủ requirement) | 10/10 | Không thêm/bớt case. Không trừ điểm vì thiếu R-97/R-98/R-99 hay nhập tệp — các cổng đó đang chờ riêng. |
| **Clarity** (độ rõ ràng) | 8/10 | Steps, expected, tiên quyết đọc được. Thụt bullet expected chưa đồng nhất giữa sheet nghiệp vụ và sheet design-ui. |
| **Completeness** (đầy đủ thông tin) | 9/10 | Heading 1/2/3, rich text `«...»`, wrap/căn trái/căn trên, không dòng trống trong ô đều đạt trên workbook. Còn một lệch thụt danh sách. |
| **Effectiveness** (khả năng bắt bug) | 10/10 | Nghĩa expected/steps/tiên quyết giữ nguyên so với nguồn sau phép biến đổi chỉ-định-dạng. |
| **Independence** (độc lập giữa các TC) | 10/10 | Không gộp case, không đổi phụ thuộc. |
| **Overall Quality** | **9/10** | Định dạng R-100 đã áp đúng phần lớn. Còn một lỗi Minor về thụt bullet trên 839 case design-ui. |

## Kết quả soát 8 điểm R-100

| # | Điểm soát | Workbook 2092 | Nháp live 535 |
|---|---|---|---|
| 1 | Steps đánh số `1.` `2.` `3.` | Đạt 2092/2092 | Đạt 535/535 |
| 2 | Expected đánh số khớp bước; nhiều ý dưới một bước thì bullet | Đạt: 0 dòng expected còn `;` ngoài `«»`; số expected nằm trong tập số bước | Đạt: 0 dòng còn `;` ngoài `«»` |
| 3 | Preconditions bullet khi nhiều dòng | Đạt: nhiều dòng đều `- ` | Đạt |
| 4 | Không dòng trống trong ô; wrap / trái / trên | Đạt trên cột A–J của 2092 case | JSON không có style ô; chữ không có dòng trống |
| 5 | Heading 1 tên sheet, Heading 2 dòng nhóm, Heading 3 in đậm ID + tên case | Đạt: 100 tên sheet; 658/658 dòng nhóm merge + nền `FF2E75B6` + in đậm; 2092/2092 ID và tên case in đậm | Không xuất Excel — đúng mặc định Q-R100-3 |
| 6 | `«...»` in đậm bằng rich text; không sót `**` trên Excel | Đạt: 1831 case có `«...»` đều in đậm từng đoạn; 0 ô còn `**` | 427 case có `«...»`; JSON không mang rich text vì chưa xuất sheet |
| 7 | Nghĩa nghiệp vụ không đổi sau biến đổi chỉ-định-dạng | Đạt 2092/2092 (`nghiaGiuNguyen` nguồn → bản định dạng); workbook khớp `.draft_r100.json` | Đạt 535/535 so với nguồn `nua1-*.mjs` |
| 8 | Khoảng trắng đôi ngoài ngoặc được dọn (HLT_14) | Đạt: HLT_14 còn `[PENDING Q-EL-109]` và `[ASSUMPTION]`, một dấu cách trước `[ASSUMPTION]` | Đạt; 8 payload `«  QA-AUTOTEST …  »` giữ nguyên |

## Spot-check

**LH_01** (`Lớp học`): Steps `1.`…`5.`. Expected bước 4 tách từ `Hình thức là Trực tiếp; chương trình, …` thành dòng số + bullet, giữ nguyên chữ. `«QA-AUTOTEST LH_01 <RUN_ID>»` in đậm rich text. ID và tên case in đậm. Căn trái, wrap, trên.

**ELX_01** (`ELX Xuất tệp`): Expected bước 2 tách `thiếu nút → Blocked, Spec mismatch`. Bước 1 in đậm `«Hồ sơ minh chứng»`. Heading 3 đạt.

**HLT_14** (`Trang tin và thông báo`): Nguồn còn hai dấu cách trước `[ASSUMPTION]`. Workbook: `«đã gửi» [ASSUMPTION]` một dấu cách; bullet bước 2 và bước 3; không mất PENDING/ASSUMPTION.

**UIWCH_62** (`UIW - Checklist chung web`): Test Data `«  Tin học  »` giữ hai khoảng trắng đầu/cuối; expected `«Tin học»` in đậm.

**UIWHV_01** (`UIW - Chi tiết học viên`): Expected giữ `«0012 **** 3456»` và `«0912 *** 678»`, cả hai in đậm rich text; `****` / `***` không bị hiểu là Markdown. Bullet cleanup đang thụt một dấu cách — cùng lỗi #1.

**GD_11** (`Ghi danh`): Expected bước 2 có hai bullet `người còn lại ở danh sách chờ` / `không ai mất yêu cầu`, thụt ba dấu cách.

**LMLOP_01** (nháp live): Expected bước 1 có bullet `tiêu đề «Lớp học»`. **LMLOP_13**: bước 2 giữ `«  QA-AUTOTEST LMLOP_13 <RUN_ID>  »`.

Soát thêm: LH_20, GD_01, DD_01, HVTK_06 (không có `«...»`, cột nội dung không in đậm nhãn — đúng mặc định), CSSL_02, UIWK_10, UIDLP_03, UIM_35 (`«  Nguyễn Văn A  »`), LMCT_19, LMDD_01, LMHV_01.

## Chi tiết từng TC có vấn đề

### #1 · UIWK_01, UIWK_02, UIWK_04, UIWK_06–UIWK_08, UIWK_10–UIWK_12, UIWK_16–UIWK_20, UIWK_22, UIWHV_01, UIWCH_* (các case có bullet), UIDLP_03, UIM_*, UIT_*, UIS_*, và toàn bộ case design-ui còn lại có bullet expected — Thụt bullet Kết quả mong đợi không đồng nhất
**Severity:** 🟢 Minor   **Kỹ thuật:** CL (định dạng R-100)
**Vấn đề:**
- R-100 và `tc-format.md` yêu cầu thụt danh sách đồng nhất. Blueprint mẫu dùng `   - ` (ba dấu cách + gạch + một dấu cách).
- Dump ExcelJS: 720 dòng bullet expected thụt `   - ` trên 474 case sheet nghiệp vụ / ELX (ví dụ LH_01, GD_11, HLT_14, ELX_01). 1275 dòng bullet expected thụt ` - ` (một dấu cách) trên 839 case thuộc các sheet design-ui (`UIW - …`, `UID - …`, `UIM - Chung app`, `UIT - …`, `UIS - …`). Không case nào trộn hai kiểu trong cùng một ô, nhưng cả workbook thì không đồng nhất.
- Nguyên nhân đo được: `design-ui/tc-data/bo-trung.mjs` hàm `apDung` đã gọi `chuanHoaCase` (bullet mới ra `   - `). `xuat-testcase-excel.mjs` gọi `chuanHoaCase` thêm lần nữa cho sheet design. Lần hai, `donKhoangTrang` rút mọi cụm từ hai dấu cách trở lên ngoài `«...»`, kể cả thụt đầu dòng `   - `, thành ` - `. Sheet w* chỉ chuẩn hóa một lần lúc xuất nên còn `   - `. Chạy lại `chuanHoaCase` trên LH_01 đã định dạng cũng rút `   - ` thành ` - `.
- Nháp live 535 case đang thụt `   - ` đồng nhất (597 dòng bullet). Nếu sau này chuẩn hóa lần hai bằng formatter hiện tại, live cũng sẽ bị rút thụt.
- Nghĩa câu không đổi. Tester vẫn đọc được bullet. Đây là lệch trình bày, không phải lệch nghiệp vụ.
**Đề xuất:**
- Sửa `donKhoangTrang` để giữ nguyên thụt đầu dòng của bullet. Nội dung thay thế hàm:

```javascript
export function donKhoangTrang(text) {
  return String(text ?? '').split(/(«[^»]*»)/).map((part, i) => {
    if (i % 2 === 1) return part;
    return part.split('\n').map((line) => {
      const m = line.match(/^([ \t]*)(-\s+)(.*)$/);
      if (m) return `${m[1]}${m[2]}${m[3].replace(/[ \t]{2,}/g, ' ')}`;
      const n = line.match(/^(\d+\.\s+)(.*)$/);
      if (n) return `${n[1]}${n[2].replace(/[ \t]{2,}/g, ' ')}`;
      return line.replace(/[ \t]{2,}/g, ' ');
    }).join('\n');
  }).join('');
}
```

- Trong `apDung`, bỏ lời gọi `chuanHoaCase` (để `xuat-testcase-excel.mjs` chuẩn hóa đúng một lần), hoặc trong export không gọi lại `chuanHoaCase` cho case design đã chuẩn hóa.
- Xuất lại workbook. Mọi bullet Kết quả mong đợi dùng cùng một thụt `   - `. Ví dụ UIWK_02 / UIWHV_01 / UIWK_10 sau sửa:

```
2. Ghi số đo thực tế
   - khớp design thì đạt, lệch thì [PENDING D-31] ghi nhận, không chấm — ghi «Spec mismatch», không Failed (D-31)
```

```
4. 0 dòng
   - không xóa được thì giữ tiền tố QA-AUTOTEST và ghi CLEANUP_FAILED kèm tên bản ghi
```

```
1. Ghi trạng thái sidebar
   - design: thu gọn icon
   - lệch thì [PENDING D-31] ghi nhận, không chấm — ghi «Spec mismatch»
```

- Giữ nguyên chữ từng ý, ID, cột K/L. Không đổi sheet nghiệp vụ đang thụt `   - `.

## Đối chiếu Blueprint
| Nhánh blueprint | TC sinh ra | Trạng thái |
|---|---|---|
| Heading 1/2/3 trên 100 sheet · 658 dòng nhóm · 2092 dòng case | Workbook hiện có | ✅ khớp |
| In đậm nhãn `«...»`, không để `**` trên Excel | 1831 case có `«...»`; 261 case không có `«...»` giữ chữ thường trên cột nội dung | ✅ khớp mặc định Q-R100-1 |
| Expected nhiều ý → bullet, giữ nguyên chữ | 0 dòng expected còn `;` ngoài `«»` | ✅ khớp mặc định Q-R100-2 |
| Khoảng trắng thừa ngoài dữ liệu thăm dò (HLT_14) | HLT_14 đã rút hai dấu cách; payload trim giữ nguyên | ✅ khớp |
| Steps / số expected / dòng trống / wrap | 2092/2092 | ✅ khớp |
| Nháp live 535, chưa xuất sheet | JSON đã bullet + giữ `«  QA-AUTOTEST …  »`; workbook không có sheet LM* | ✅ khớp mặc định Q-R100-3 |
| Không xuất Word `.docx` | Không có file Word trong `cap-nhat-r100/` | ✅ khớp mặc định Q-R100-4 |
| Thụt danh sách đồng nhất (R-100 / `tc-format.md`) | 474 case `   - ` · 839 case ` - ` | 🟢 lệch — issue #1 |
| Không thêm TC, không sửa ID, không đổi K/L | 2092 ID, K/L trống trên case chức năng; Report giữ lịch sử | ✅ khớp |

## Missing Test Cases
Không có. Đợt này không sinh case. Không đưa R-97 / R-98 / R-99 / nhập Excel / sheet live vào Missing.

## Duplicated Test Cases
Không có ID trùng trên 2092 case workbook và 535 case live.

## Weak Assertions
Không soát lại assertion nghiệp vụ trong đợt chỉ-định-dạng. Các câu expected giữ nguyên chữ sau khi tách bullet.

## Coverage Report
### Kỹ thuật
| UC | EP | BVA | DT | ST | EG | CL | ET |
|----|----|----|----|----|----|----|-----|
| R-100 | – | – | – | – | – | 0 TC mới (chỉ định dạng 2092 + 535 nháp) | – |

### Business Flows / Platform Checks
| Check | Covered? | TC IDs |
|-------|----------|--------|
| Định dạng Steps / Expected / Preconditions | Có | 2092 workbook + 535 live |
| In đậm `«...»` trên Excel | Có | 1831 case workbook |
| Word `.docx` | Ngoài phạm vi đợt này (Q-R100-4) | — |
| Sheet live trên workbook | Ngoài phạm vi đợt này (Q-R100-3) | — |
| R-97 / R-98 / R-99 / nhập tệp | Cổng khác, không chấm ở đây | — |

## Kết luận nghĩa nghiệp vụ
Nghĩa **không lệch**. Phép tách `;` thành bullet giữ nguyên từng ý; HLT_14 chỉ rút khoảng trắng thừa; payload trim và mặt nạ số giữ nguyên. Workbook khớp `.draft_r100.json` trên các cột nội dung. Issue #1 chỉ đổi số dấu cách thụt bullet.

> **[Jordan] Hoàn thành review.**
> Bộ TC đạt **9/10**. Có **0 Critical**, **0 Major**, **1 Minor**.
> Ưu tiên cao nhất: thống nhất thụt bullet expected trên 839 case design-ui (issue #1).
> - Báo cáo: `projects/ELearning/testcases/cap-nhat-r100/review_manual_r100_20261229.md`

## Sau QA chọn sửa (29/12/2026)

QA chọn `tất cả` rồi xuất Excel. Đã sửa #1: `donKhoangTrang` giữ thụt bullet; `apDung` không chuẩn hóa trước khi xuất; workbook xuất lại. 1313 case có bullet expected đều thụt `   - `; 0 case còn ` - `. 839 case design-ui đổi thụt, nghĩa nghiệp vụ giữ nguyên. Cột K/L không đổi.
