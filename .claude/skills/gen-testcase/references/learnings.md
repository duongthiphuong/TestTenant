# Bài học tích lũy — gen-testcase (manual + auto + otd + tcgen)

Tích hợp learnings từ `claude_QC/gen-tc-manual`, `claude_QC/gen-tc-auto`, `tcgen/references`.

Mỗi lần QA duyệt case (mode manual, auto, otd, tcgen), sau khi chốt:
- **Quy tắc team đã chốt:** rút quy tắc ngắn từ sửa của QA
- **Mẫu đã chấp nhận:** format/pattern QA chấp nhận (không flag lại)
- **Phát hiện đã báo nhưng QA giữ nguyên:** AI báo cái này sai nhưng QA không sửa + lý do

Nguyên tắc: **không lặp lại lỗi đã chốt.**

---

## Quy tắc team đã chốt

Từ các batch test manual (mode manual + auto):

| ID | Quy tắc | Từ khi nào | Mô tả ngắn |
|---|---|---|---|
| R-01 | Không bịa ngưỡng số | 2026-08-20 (Module 07) | Spec không có số → ghi pending, không BVA giả |
| R-02 | Hai loại dữ liệu | 2026-08-20 | Dữ liệu nghiệp vụ ≠ thăm dò (emoji, script, file lớn) |
| R-03 | Case QA tự chạy được | 2026-08-20 | Cấm: gọi hàm nội bộ, giả lập, performance, mất mạng, lỗi chung chung |

Từ các batch test tcgen (atom + gate):

| ID | Quy tắc | Từ khi nào | Mô tả ngắn |
|---|---|---|---|
| R-04 | Atom buộc tới bước | 2026-09-27 | Mỗi bước phải có ≥1 atom, độ phủ sau chạy tính được |
| R-05 | Writer cách ly | 2026-09-27 | Writer ≤8 atom/lô, không thấy cả spec |
| R-06 | UNCOVERED lộ | 2026-09-27 | Critic bị cấm nói "đủ", mọi gap phải nằm trong output |

Từ khung "QA Test Design Engine" QA gửi 2026-10-01 (áp lần đầu cho Report Academy — `output/patch_report_review_v2_20261001.py`):

| ID | Quy tắc | Từ khi nào | Mô tả ngắn |
|---|---|---|---|
| R-07 | Không đổi giả định thành expected | 2026-10-01 | Spec không nói → expected ghi `[PENDING Q&A #n] …` (ghi nhận, chưa chấm) hoặc `[ASSUMPTION — error guessing] …`; mỗi PENDING phải có dòng Q&A tương ứng. Lỗi đã gặp: tự đặt màu đỏ cho Expired, search trim/không phân biệt hoa-thường, export sau Search ra K dòng |
| R-08 | Priority P0–P3 theo rủi ro | 2026-10-01 | P0 luồng chính / bảo mật / output gửi client · P1 business rule chính · P2 chức năng thường · P3 nhỏ/cosmetic. Thay cho High/Medium/Low |
| R-09 | Cột bắt buộc thêm | 2026-10-01 | Test Data (lớp dữ liệu + giá trị, ghi rõ min−1/min/max… nếu BVA), Kỹ thuật, Coverage Category (Happy path/Positive/Negative/Validation/Boundary/Business rule/Combination/Permission/State transition/Error handling/Cross-module/Output conformance) |
| R-10 | Test data phải có thật trong màn đang test | 2026-10-01 | Không dùng ID ảo kiểu "P-1001", "W-2201"; không search theo cột mà report không có (r0104 không có Weld No). Dùng định dạng dữ liệu thật của hệ thống / template |
| R-11 | BVA đúng biên | 2026-10-01 | Case vi phạm phải nằm ngay sau biên (Date From = To + 1 ngày, không cách 10 ngày) và có case ĐÚNG biên hợp lệ (From = To). Rule "tối đa N" phải có case N+1 (vd r016 5 kết quả/quý) |
| R-12 | Ma trận phủ + gap là output bắt buộc | 2026-10-01 | Sheet Coverage: mục spec → TC IDs → Covered/Partial/Not covered/Pending + gap; dashboard đếm theo Priority, Coverage Category, trạng thái phủ, số case PENDING |
| R-13 | Gộp case trùng hành vi | 2026-10-01 | Case "parity" chỉ đổi report mà cùng hành vi → gộp 1 case nhiều bước; case con nằm trọn trong case khác (vd khổ giấy r0104 ⊂ case so template) → xoá, ghi lý do. Kiểm lại ID tham chiếu chéo giữa các case |
| R-14 | Checklist vùng hay sót | 2026-10-01 | Mỗi module phải tự hỏi: chưa đăng nhập / truy cập URL thẳng (P0), module chỉ đọc có thật chỉ đọc không, tổng tính trên mọi trang hay chỉ trang hiện tại, kết quả rỗng + export rỗng, double-click action chính, đổi dữ liệu ở module nguồn rồi xem lại (cross-module), hết phiên / F5 (nếu spec im lặng → Q&A) |
| R-15 | Khung đã bake vào method | 2026-10-01 | R-07..R-14 + toàn bộ khung giờ nằm ở `test-design-engine.md` (bắt buộc mọi mode); `tc-format.md` đổi sang 11 cột + P0–P3; `techniques.md` thêm PW, BVA 7 điểm, lớp data nghiệp vụ |

Từ batch Đăng nhập MTTQ (2026-10-01, QA chọn «tất cả» 57 mục Jordan):

| ID | Quy tắc | Từ khi nào | Mô tả ngắn |
|---|---|---|---|
| R-16 | Case sai mật khẩu dùng tài khoản test riêng | 2026-10-01 | Không dùng tài khoản admin cho case sai mật khẩu; chỉ chạy khi ngưỡng khóa tài khoản đã có đáp án; thêm dòng «hiện thông báo khóa → dừng batch, Blocked, không chấm Failed». Lỗi đã gặp: 8 lần sai trên admin có thể khóa tài khoản giữa batch |
| R-17 | Bật công cụ đo trước hành động | 2026-10-01 | Case dùng DevTools: mở Network (tick Preserve log) trước khi bấm, không mở sau — mở sau thì «không có yêu cầu ra ngoài» luôn đạt (PASS giả, E-01) |
| R-18 | Gửi bằng API phải giữ cookie và token | 2026-10-01 | Dùng «Copy as cURL» từ Network, chỉ sửa giá trị cần thử; phản hồi lỗi token (400) thì case chưa đo được → Blocked. Không dùng Postman trần |
| R-19 | XSS dùng payload có dấu vết | 2026-10-01 | `document.title='XSS'` và kiểm tiêu đề tab/Console, không chỉ dựa vào `alert()` (CSP có thể chặn) |
| R-20 | Kỳ vọng chữ thông báo chỉ khẳng định khi đã quan sát | 2026-10-01 | Chữ lấy từ localization chưa quan sát với đúng tổ hợp dữ liệu → ghi «lấy từ localization, khác thì chép nguyên văn, Blocked, báo QA», hoặc PENDING Q. Ký tự lạ/định dạng sai: chép nguyên văn + ASSUMPTION, không chấm Failed phần chữ |
| R-21 | Hành vi quan sát trùng thì gộp; giả lập mạng chỉ ghi nhận | 2026-10-01 | Slow 3G/Offline là giả lập (R-03): chỉ ghi nhận (ASSUMPTION). «Bấm thêm lúc chờ» đã có ở case double-click → gộp vào case đó (R-13) |
| R-22 | Case phụ thuộc kết quả case khác thì ghi rõ | 2026-10-01 | Case so sánh (DT) dùng lại kết quả case đã chạy, ghi «Đã chạy DN_xx» ở tiên quyết, không gửi thêm yêu cầu (tránh tăng số lần sai) |
| R-23 | Phủ mặc định và hợp lệ theo từng control | 2026-10-02 | Batch Đăng nhập MTTQ: 100 TC nhưng chỉ 3 case thành công, 0 case «trạng thái mặc định», 66 case lỗi/validation. Nguyên nhân: gộp «mặc định» + «hợp lệ» của từng ô vào vài case end-to-end; né case hợp lệ vì chưa có tài khoản (lẽ ra viết case + `[PENDING]`); Jordan chỉ tìm thiếu về lỗi/bảo mật. Sửa: `test-design-engine.md` §6b (ma trận control bắt buộc), §6c (bảng happy path: UC × dạng đầu vào × vai trò × lớp dữ liệu × vòng đời; thiếu tài khoản vẫn viết case `[PENDING]`/BLOCKED), chiều review thứ 11, Phase 3/5 và Constraints của gen-tc-manual |
| R-24 | Route đã có trong kho thì không để PENDING đường dẫn | 2026-10-02 | INT-06: màn nhập là `/admin/Petitions/CreateManual` (`env.ts`). QA chọn sửa hết review Jordan |
| R-25 | Case tạo hồ sơ phải có «Sau case» và xác nhận hai chế độ xem | 2026-10-02 | Hủy/xóa rồi tick đã xóa hoặc «Xem hồ sơ đã xóa» + Lọc. Còn ở danh sách thường thì CLEANUP_FAILED |
| R-26 | Dữ liệu người gửi tiếng Việt có dấu, kèm mã lần chạy | 2026-10-02 | Không dùng chuỗi không dấu. `<RUN_ID>` = yyyyMMddHHmm để lần chạy sau không đụng dữ liệu cũ |
| R-27 | Không điền ngày sau ngày chạy khi spec không cho ngày tương lai | 2026-10-02 | INT06_03–05 đổi sang 28–30/09/2026 |
| R-28 | Case ghi nhận vẫn có sàn chấm được | 2026-10-02 | Sàn: không 5xx, không stack trace, hồ sơ gốc không bị sửa. Phần chữ cảnh báo vẫn PENDING cho đến khi câu hỏi chốt |
| R-29 | Câu hỏi gắn mã sổ gốc, không tạo mã trùng | 2026-10-02 | Q1–Q7 của INT-06 = Q-MTTQ-102…107; ngưỡng thời gian giữ Q-MTTQ-38 |

Từ batch Hủy hồ sơ nhập sai MTTQ INT-07 (2026-10-02, QA chọn «tất cả» 42 mục Jordan):

| ID | Quy tắc | Từ khi nào | Mô tả ngắn |
|---|---|---|---|
| R-30 | Hồ sơ dựng cho case phải đủ trường bắt buộc và nội dung riêng từng case | 2026-10-02 | Ghi đủ trường bắt buộc của form tạo (MTTQ: theo `fillRequired` của `run-int06.mjs`), nội dung/người gửi mang `<TC_ID>` để hồ sơ của các case không bật nghi trùng lẫn nhau. Popup nghi trùng chặn tạo → Blocked, không chấm case |
| R-31 | Dọn dữ liệu bằng tài khoản đã chứng minh có quyền xóa, kiểm mọi chế độ xem | 2026-10-02 | MTTQ dọn bằng `admin` (không dùng super admin khi L-30 mở). Sau xóa: phải thấy trong «Xem hồ sơ đã xóa» và không thấy ở cả «Đang xử lý» lẫn «Theo dõi». Bổ sung R-25 |
| R-32 | Kỳ vọng chưa chốt không được chấm cứng ở hàng loạt case | 2026-10-02 | Trạng thái sau hành động, nơi hiện log, có lưu sau popup hay không… còn Q mở → một case gốc định nghĩa «lệch thì chép nguyên văn, Blocked, gắn Q», các case khác trỏ về case gốc. Không để 20 case Failed oan vì một câu chưa chốt |
| R-33 | Request sửa tay trên môi trường có dữ liệu thật phải có chốt an toàn | 2026-10-02 | Trước khi gửi cURL đã sửa id: mở bản ghi, xác nhận tiền tố QA-AUTOTEST. Case «chưa đăng nhập» chỉ xoá cookie đăng nhập, giữ cookie antiforgery — xoá hết thì 400 trước lớp xác thực (E-01) |
| R-34 | Case dùng lại dữ liệu của case khác: case nguồn hoãn dọn, case cuối dọn | 2026-10-02 | Ghi rõ ở cả hai phía. Bổ sung R-22 |
| R-35 | Thay đổi dùng chung phải hoàn nguyên trong «Sau case», chạy bất kể kết quả | 2026-10-02 | Cờ cấu hình quy trình, toggle công khai trên site dân đang dùng. Không dùng hồ sơ fixture chung cho case có bước xóa — dựng mới theo khuôn fixture |
| R-36 | Không gộp ký tự 4 byte (emoji) với biến thể khác trong một case | 2026-10-02 | Emoji lỗi lưu (utf8mb4) che kết quả phần còn lại → case riêng |

---

## Mẫu đã chấp nhận (không flag lại)

Từ claude_QC learnings.md:

| Loại | Mẫu | Ghi chú |
|---|---|---|
| Format | Dòng nhóm `UC-XX › [TAG] tên nhánh` | Technique tag mang trong Excel |
| Format | ~~Priority 3 mức: High/Medium/Low~~ → thay bằng P0–P3 theo R-08 (2026-10-01) | Không emoji |
| Format | Expected gạch đầu dòng khi >1 điều | Excel cell wrap text |
| Positive | Happy path 1 case, mỗi Ax 1 case | Không gộp option dropdown vào happy |
| Negative | Mỗi case 1 giá trị sai (EP)/1 cặp giá trị (DT) | Không gộp nhiều sai vào 1 case |
| Edge case | Boundary min−1/min/max/max+1 | Chỉ khi spec có số cụ thể |

Từ tcgen references:

| Loại | Mẫu | Ghi chú |
|---|---|---|
| Atom | EARS format: main flow, alt A, exception E | ID chuỗi, không số |
| Case | Markdown frontmatter + steps | Atom buộc ở từng bước |
| Technique | EP/BVA/DT/ST/EG/CL/ET + GRID + CROSS | 11 nhóm taxonomy, 15 loại field |
| GRID | GRID-A..G mỗi màn list bắt buộc | 7 hạng mục: columns, search, filter, sort, page, print, dedupe |
| CROSS | CROSS-A..E dữ liệu module khác | Auto-create, auto-fill, auto-sync, auto-hold, cascade |

Từ batch INT-07 MTTQ (2026-10-02):

| Loại | Mẫu | Ghi chú |
|---|---|---|
| ID | Thêm case sau review → đánh lại ID liên tục theo thứ tự nhóm, kèm bảng đổi ID ở blueprint | File review giữ ID cũ; bảng đổi ID nối hai bên |
| Data | Nội dung case dạng `QA-AUTOTEST <TC_ID> <RUN_ID>` | Vừa chống nghi trùng chéo, vừa làm chốt an toàn R-33 |

---

## Phát hiện đã báo nhưng QA giữ nguyên

Từ claude_QC learnings.md:

| Phát hiện | QA nói gì | Lý do |
|---|---|---|
| Case dùng data seed (không dựng qua UI) | Giữ nguyên | Data cụ thể chỉ test được với fixture cô lập |
| Case ≥2 giá trị sai trong 1 expected | Giữ nguyên | Tester chạy tay thấy lỗi đầu dừng, không thấy lỗi sau |
| Expected dùng "như mong đợi", "hoạt động bình thường" | Giữ nguyên | Có bối cảnh, không thể viết lại cụ thể |

---

## Cách ghi thêm (bắt đầu Phase 7.5 khi QA chốt)

Khi mode manual/auto/otd/tcgen chốt (user gõ `ok`), append vào section tương ứng:

```markdown
| R-0X | [Quy tắc nếu có] | YYYY-MM-DD | [Ghi chú từ QA] |
```

Hoặc:

```markdown
| [Mẫu nếu chấp nhận] | [Chi tiết format/technique] | [Lưu ý ngữ cảnh] |
```

Hoặc:

```markdown
| [Cái gì] | [QA nói gì] | [Vì sao giữ] |
```

**Không tự thêm** — chỉ thêm khi QA nói rõ "ghi bài học này" hoặc tại Phase 7.5 rút quy tắc từ sửa của QA.

