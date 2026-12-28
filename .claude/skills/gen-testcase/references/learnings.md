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
| R-14 | Checklist vùng hay sót | 2026-10-01 | Mỗi module phải tự hỏi: chưa đăng nhập / truy cập URL thẳng (P0), module chỉ đọc có thật chỉ đọc không, tổng tính trên mọi trang hay chỉ trang hiện tại, kết quả rỗng + export rỗng, double-click action chính, đổi dữ liệu ở module nguồn rồi xem lại (cross-module), hết phiên / F5 (nếu spec im lặng → Q&A), lọc / search rồi sang màn khác rồi về (R-97: bộ lọc về mặc định) |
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

Từ nhánh c8c95ff (2026-10-03). Gốc đánh số R-24, R-25, trùng mã với nhánh trên; đổi số khi gộp ngày 2026-10-05 (QA đồng ý). Các file skill đã đổi trích dẫn theo số mới:

| ID | Quy tắc | Từ khi nào | Mô tả ngắn |
|---|---|---|---|
| R-37 | Có cột Kết quả thực tế | 2026-10-03 | Workbook 12 cột. Cột K là Passed/Failed/Blocked/Not test. Cột L chỉ ghi khi Failed hoặc Blocked, một câu tiếng Việt dễ hiểu. Passed và Not test để trống. Không ghi mã kỹ thuật vào cột L. |
| R-38 | Case luồng và logic phải tạo dữ liệu mới | 2026-10-03 | Case kiểm luồng trạng thái hoặc logic nghiệp vụ (ai được thấy bản ghi, chuyển bước, hủy, theo dõi, phân quyền theo trạng thái bản ghi) phải tạo bản ghi mới ngay trong case. Cấm lấy hồ sơ hoặc bản ghi đang có trên môi trường để kết luận. Dữ liệu có sẵn có thể là rác từ logic cũ, hoặc do tester khác đang kiểm, kết quả sẽ loạn. Mỗi case một bản ghi mới, tiền tố nhận diện để dọn. Case giao diện, bộ lọc, định dạng ô không thuộc nhóm này. |

Từ batch Cấu hình quy trình MTTQ `/admin/WorkflowConfig` (2026-10-05, Jordan 6/10, QA chọn «tất cả» 36 mục):

| ID | Quy tắc | Từ khi nào | Mô tả ngắn |
|---|---|---|---|
| R-39 | Baseline của hệ cấu hình động phải đối chiếu decisions mới nhất; gọi bước theo vai trò, không theo số | 2026-10-05 | Khảo sát tháng 8 cũ hơn D-09 (B1 thành Ban dân chủ, các bước lùi một số). Case chạy trước để chép bảng ánh xạ (QT09/QT10), các case sau dùng bảng đó. Giá trị gốc đã bằng giá trị đích thì Blocked, không chấm (tránh PASS giả, E-01) |
| R-40 | Sửa cấu hình dùng chung: ghi trạng thái phiên bản trước, so lại sau | 2026-10-05 | Lưu nháp có thể sinh bản nháp mới không xoá được (không vai trò nào có quyền khôi phục). Tiên quyết ghi số nháp N0, «Sau case» so lại; chưa có nháp thì Blocked đến khi có người cho tạo |
| R-41 | «Sau case» luôn là bước cuối, sau mọi bước có thể đổi dữ liệu | 2026-10-05 | Kể cả bước tấn công (cURL trái quyền, thiếu token): nếu hệ thống có lỗ hổng thì dữ liệu đã đổi, vẫn phải còn bước trả lại. Bổ sung R-35 |
| R-42 | Lấy mẫu request để kiểm phía server chỉ từ bản ghi QA-AUTOTEST | 2026-10-05 | Muốn có cURL lệnh Hủy phải hủy thật một hồ sơ: dựng hồ sơ QA-AUTOTEST thứ hai để lấy mẫu, không dùng hồ sơ có sẵn. Tách thành case riêng, không nhét vào expected của case UI. Bổ sung R-33 |
| R-43 | Case bảo mật có tiên quyết lane security | 2026-10-05 | XSS, SQLi, cURL trái quyền, CSRF, bỏ ràng buộc bằng DevTools: «chỉ chạy khi người dùng gọi tên lane security trong chính lượt chạy, chưa gọi → Not test» (AGENTS.md, README §6 MTTQ) |
| R-44 | «Tài khoản đang giữ» phải chỉ cách chọn cụ thể | 2026-10-05 | Đăng nhập admin đọc «Đơn vị đang giữ», tra bảng đơn vị → tài khoản test, thiếu tài khoản thì Blocked. Không viết «bằng tài khoản đang giữ» trống không (R-03) |
| R-45 | Mọi kỳ vọng phải khớp một bước; không chấm việc không có bước nào làm | 2026-10-05 | QT150: expected chấm «nhập lý do thì chuyển bước» mà không có bước nhập. Thêm bước 4c/4d |
| R-46 | Case «mặc định» dạng chung phải thật sự đọc từng control | 2026-10-05 | Ma trận control ghi «QT89 dạng chung» cho 4 cờ nhưng case chỉ đọc 1 cờ. Happy path của control bật/tắt đi từ trạng thái ngược (tắt → bật), không chỉ đổi nhãn khi đã bật |
| R-47 | Dữ liệu gõ bộ gõ tiếng Việt: dán phần ASCII khi tắt bộ gõ | 2026-10-05 | Bật Telex rồi gõ «QA-AUTOTEST» ra «QA-AUTOTÉT» → Failed oan |
| R-48 | Rà hết câu trả lời của khách cho màn đang gen, không chỉ dòng đã biết | 2026-10-05 | Blueprint chỉ dùng STT 5 (quy trình động), sót STT 2 (nhật ký SLA, ai được cấu hình SLA) → thêm QT131, QT164 |
| R-49 | Bước dọn tìm theo chuỗi `QA-AUTOTEST <MÃ> <RUN_ID>`, không tìm theo TC-ID | 2026-10-06 | HKG wave 1 (Jordan #1–#42, QA chọn tất cả): tìm theo TC-ID không ra bản ghi vì tên bản ghi không chứa TC-ID đầy đủ; thiếu RUN_ID thì dọn nhầm bản ghi lượt khác. «Sau case» ghi rõ chuỗi tìm và kỳ vọng lưới 0 dòng (D-01/D-02) |
| R-50 | Case phân trang và lưới tự tạo đủ bản ghi rồi lọc theo tiền tố | 2026-10-06 | Không dựa vào số bản ghi đang có trên môi trường (R-38). Tạo N+1 bản ghi QA-AUTOTEST, lọc theo tiền tố để có trang cuối kiểm soát được |
| R-51 | Mỗi giá trị sai một case; không gộp hai giá trị sai vào một case | 2026-10-06 | Gộp thì không biết lỗi nào chặn lưu. Email sai định dạng tách thành KM_80…88, 149 |
| R-52 | QA không duyệt gộp (G1/G2) thì sinh đủ từng nhánh | 2026-10-06 | Blueprint đề xuất gộp mà QA chỉ «ok» chung, không nêu tên G1/G2 → coi như không duyệt gộp |
| R-53 | Đếm lại số case trong blueprint sau mỗi vòng review/bổ sung | 2026-10-06 | Blueprint ghi 398, thực sinh 409 → 443 → 461. Bảng tổng trong blueprint phải khớp workbook trước khi xuất |

Từ HKG wave 2 Phiên họp (2026-10-07, Jordan 6/10, QA chọn «tất cả» #1–#30 + thêm #31–#39 + vá wave 1):

| ID | Quy tắc | Từ khi nào | Mô tả ngắn |
|---|---|---|---|
| R-54 | Hậu tố tên bản ghi luôn đứng **sau** `<RUN_ID>` | 2026-10-07 | `QA-AUTOTEST DSP_16 00 <RUN_ID>`, `… KM <RUN_ID>`, `… PH-A <RUN_ID>` không chứa chuỗi con `QA-AUTOTEST <MÃ> <RUN_ID>` → câu dọn ra 0 dòng = «sạch» giả. Viết `QA-AUTOTEST <MÃ> <RUN_ID> <hậu tố>`, cho cả phòng/khách/loại phụ trợ. Bổ sung R-49. Wave 1 dính 20 case qua `PHONG()` |
| R-55 | Trạng thái do vai khác dựng thì khai case gốc làm tiên quyết | 2026-10-07 | 51 case cần phiên Công bố do `quan_ly` công bố — chưa ai chứng minh làm được. Tiên quyết «Đã chạy HKG_VDP_08 và PASS; Failed/Blocked → case này Blocked (E-05)», tránh Failed oan hàng loạt |
| R-56 | Case cần thời điểm thật (Bắt đầu, quá giờ) chừa biên an toàn | 2026-10-07 | Bắt đầu trước giờ dự kiến khi Q-HKG-95 chưa chốt → Failed oan. Đặt giờ bắt đầu = hiện tại + 10 phút và ghi «chờ tới khi qua Giờ bắt đầu» |
| R-57 | Mỗi trạng thái case tạo ra phải có đường dọn đã viết | 2026-10-07 | Phiên Đang diễn ra / Hoàn thành không có nút Hủy/Xóa. Viết đường dọn bằng API kèm đọc lại; chưa chứng minh được thì mở câu hỏi (Q-HKG-106) và ghi CLEANUP_FAILED, không bỏ trống |
| R-58 | PENDING chỉ khóa phần đang hỏi, các vế khác vẫn chấm | 2026-10-07 | Câu «không chấm Pass/Fail» chung cả case mâu thuẫn vế chấm cứng phía sau. Viết «Riêng phần «X»: chép nguyên văn… Các vế còn lại vẫn chấm». Bổ sung R-28, R-32 |
| R-59 | Case «không X» phải dựng nguồn có X | 2026-10-07 | «Bản sao không chép phiếu» khi nguồn không có phiếu, «lọc trạng thái» trên lưới 0 dòng → luôn đạt (E-01). Dựng dữ liệu có X; không dựng được → riêng vế đó Blocked |
| R-60 | Case API trái quyền: «4xx (kỳ vọng 403), KHÔNG 2xx» + nhánh dọn khi server lỡ nhận | 2026-10-07 | Chốt cứng 403 làm Failed oan khi hệ trả 401/404. Server trả 2xx thì lấy id từ phản hồi, xóa bằng API, ghi Failed. Bản ghi tạo qua API cũng mang mã của chính case. Bổ sung R-33, R-42 |
| R-61 | Ngày trong case viết tương đối | 2026-10-07 | Ngày cứng `15-10-2026` sẽ thành quá khứ. Dùng «ngày mai», «ngày mai + n», gõ tay dạng DD-MM-YYYY. Nội dung phiên cũng phải ghi ngày, không chỉ giờ |

Từ MTTQ Quy trình + PUB-01 (2026-10-06; bản origin đánh số R-49/R-50, đổi thành R-62/R-63 khi gộp vì trùng số với HKG):

| ID | Quy tắc | Từ khi nào | Mô tả ngắn |
|---|---|---|---|
| R-62 | Kỳ vọng dựng từ khảo sát cũ: không ghi số dòng cố định, không ghi «thêm dòng trực tiếp» khi chưa dò lại UI. Đề xuất sửa case phải ghi cả ID sheet lẫn ID trong `tc-data` khi bộ case có đánh số lại | 2026-10-06 | 12 case Quy trình Blocked vì UI đổi sang popup và có thêm `QT_HUY`; đề xuất ghi QT34/QT90 theo ID sheet trong khi `tc-data` là QT33/QT89 |
| R-63 | Luật giữa hai trường chỉ sinh một case; trước khi xuất, máy phải dò trùng | 2026-10-06 | PUB-01: ma trận control sinh case theo từng ô nên luật «Từ ngày ≤ Đến ngày», «cùng ngày», «định dạng ngày trên danh sách» lọt vào cả nhóm Từ ngày lẫn Đến ngày; ô tìm trùng giữa UC-02 và UC-06; biến thể MAX/MAX±1 khi ô không có giới hạn ra ba case giống nhau; ba case XSS cùng một payload. QA xoá 11 case (`testcases/dashboard-cong-khai/xoa-case-trung-pub01.mjs`). Sửa: luật liên trường đặt ở nhóm của trường thứ hai, nhóm kia trỏ về; trước khi xuất so 4 cột Tiên quyết + Test Data + Bước + Kỳ vọng, trùng hẳn thì gộp; case biến thể phải khác ít nhất Test Data |

Từ HKG wave 3 — Người tham dự (2026-10-07; Jordan W3 127 phát hiện, QA chọn «tất cả»):

| ID | Quy tắc | Từ khi nào | Mô tả ngắn |
|---|---|---|---|
| R-64 | Bộ case có tiên quyết trỏ chéo theo ID thì case thêm sau review **nối cuối** (UC «Bổ sung sau review …»), không đánh lại ID | 2026-10-07 | HKG wave 3: hàng chục case ghi «Đã chạy HKG_DHP_48», «bước 1–5 của HKG_DHP_09». Đánh lại ID làm gãy các trỏ chéo này mà không ai thấy. Mẫu «đánh lại ID + bảng đổi ID» (MTTQ INT-07) chỉ dùng khi không có trỏ chéo |
| R-65 | Một trường chỉ một giá trị — hằng số dựng dữ liệu không được để hai ngày / hai địa điểm cùng sống trong một bước | 2026-10-07 | `BB` dùng chung có Địa điểm và ngày «ngày mai», ghép vào phiên «hôm nay» thành bước có hai ngày. Tách biến thể (`BB_NAY`) thay vì vá chuỗi; validator thêm luật «không bước nào có hai ngày» |
| R-66 | Phiên cần người dự đã Xác nhận thì Xác nhận **trước** khi Bắt đầu | 2026-10-07 | Xác nhận sau khi phiên Đang diễn ra rơi đúng vùng Q-HKG-115 chưa chốt → Blocked hàng loạt. Dựng bằng `CHAY_XN` (Công bố → mọi vai Xác nhận → chủ trì Bắt đầu) |
| R-67 | Dọn phiên đã chạy: chủ trì «Kết thúc phiên họp» trước, rồi mới xóa bằng tài khoản quản trị; đóng mọi cửa sổ ẩn danh trước | 2026-10-07 | Bổ sung R-57. Quản trị không kết thúc được phiên của chủ trì; cửa sổ ẩn danh còn mở giữ phiên trong phòng. Mẫu `SC3_CHAY` trong `tc-data/_w3.js` |
| R-68 | Case gõ tiếng Việt khai bộ gõ ở tiên quyết (`GO`) | 2026-10-07 | Bổ sung R-47. Gõ dấu qua Telex/Unikey trên ô tìm realtime có thể bắn từng ký tự trung gian; tester không ghi bộ gõ thì không tái hiện được |
| R-69 | Nhóm case chỉ đọc giao diện dùng chung một phiên: case đầu dựng, case cuối dọn, case giữa ghi đường tự dựng khi chạy lẻ | 2026-10-07 | Bổ sung R-34. Mỗi case tự dựng + chờ giờ bắt đầu ≈ 20 giờ chạy cho sheet DHP. Nhóm `DHP_UI` (09 → 100), `DBP_UI` (04, 06 → 32); thứ tự chạy ghi ở blueprint §9 |
| R-70 | FAIL tiềm năng chỉ tái hiện ở một trạng thái thì case gốc phải chạy **đúng trạng thái đó**; case phụ thuộc trỏ về case gốc cùng trạng thái | 2026-10-08 | HKG wave 4 (Jordan W4 #20): khảo sát thấy file mất sau Lưu ở phiên Công bố, case gốc TLT_01 lại dựng Bản nháp → lỗi không case nào đứng tên, mọi case phụ thuộc Failed cùng một nguyên nhân. Thêm TLT_103 (Công bố) + `PRE_TL_CB` |
| R-71 | Bug đã biết làm hỏng một thao tác: chỉ case **kiểm chính thao tác đó** Failed gắn bug; case dùng nó làm bước dựng → Blocked; vế «trạng thái giữ nguyên» chỉ chấm khi case thao tác PASS cùng build | 2026-10-08 | Bổ sung R-32, R-59. L-01 (Duyệt không tác dụng) khiến «vẫn Chờ duyệt» luôn đạt (PASS rỗng) và hàng chục case Failed trùng một lỗi. Mẫu `PRE_L01_DUNG` trong `tc-data/_w4.js` |
| R-72 | Bước phát lại API để đổi danh tính phải theo **cơ chế xác thực thật** (đọc từ script khảo sát / DevTools), và phát lại đúng request **gắn** dữ liệu vào bản ghi, không chỉ request tải blob | 2026-10-08 | Bổ sung R-18. iMeeting dùng `Authorization: Bearer` (`survey-wave4.js:178`) — bước «thay cookie» cho 2xx giả, P0 Failed oan. `uploadAttachmentBlob` 2xx không chứng minh file đã vào phiên (gắn qua `PUT meeting-config`) |
| R-73 | Không gắn `LANE_SEC` cho case chức năng: chọn file sai định dạng qua UI, chưa đăng nhập mở URL | 2026-10-08 | QA chốt Jordan W4 #33/#53/#88/#109: gắn lane làm P0 mặc định thành Not test. Lane security chỉ cho thao tác tấn công (cURL đổi danh tính, IDOR, payload) |
| R-74 | Dữ liệu không mất theo phiên (Tài liệu cá nhân, Thư viện, nhóm tên mặc định không tiền tố) dọn **trước** khi xóa phiên; không dọn được → `CLEANUP_FAILED`, không xóa phiên, không ghi «để mất theo phiên» | 2026-10-08 | Bổ sung D-02, R-49. Sau khi xóa phiên không còn chỗ đọc lại. Nhóm sinh tên mặc định: ghi tên thật lúc tạo, chỉ xóa đúng tên đó. Mẫu `DON_CN` trong `tc-data/_w4.js` |
| R-75 | Chỉ gắn «Observed KS <ngày>» cho nhãn **có trong báo cáo khảo sát**; nhãn / control chưa thấy thì kèm câu dự phòng «nhãn khác → làm theo nhãn thật; không có → Blocked, Spec mismatch» | 2026-10-08 | Bổ sung R-20. Wave 4 gắn Observed cho «Kéo file vào đây…», icon Duyệt trên dòng, ô tìm tab Thành phần — khảo sát không ghi → Failed / Blocked lẫn lộn. Khảo sát chỉ thấy «Duyệt · Từ chối» trên thanh công cụ |

Từ HKG wave 5 — Phiếu (2026-10-08; Jordan W5 92 phát hiện, QA chọn «tất cả» + 13 case phát sinh):

| ID | Quy tắc | Từ khi nào | Mô tả ngắn |
|---|---|---|---|
| R-76 | Nhãn có trong dữ liệu khảo sát thô (`RESULT.json`) nhưng báo cáo chưa ghi: **bổ sung báo cáo trước** (mục riêng, kèm chỉ số bước), rồi mới giữ «Observed». Nhãn không có ở cả hai → bỏ «Observed», nối câu dự phòng | 2026-10-08 | Bổ sung R-75. QA chọn `observed = report` (Jordan W5 #2, #64, #80, #81): báo cáo wave 5 thêm §1.6. Không xóa Observed hàng loạt khi căn cứ chỉ nằm ở file thô |
| R-77 | Case chấm request ở Network khai `NET` ở **tiên quyết** (mở F12, tick «Preserve log» trước bước 1). Case đổi tài khoản giữa chừng càng phải Preserve log trước khi đổi; quên → vế Network Blocked, không Passed | 2026-10-08 | Bổ sung R-17. Jordan W5 #84 và hàng chục case «F12 › Network →» đặt giữa bước sau khi đã đổi tài khoản → log bị xóa |
| R-78 | Case chờ đồng hồ thật: trường thời điểm chọn **sau cùng** khi điền form, đặt dư (+5 phút, chờ 6). Thời lượng ngắn nhất chưa chốt → dùng **một** giá trị dựng, UI chặn → Blocked; không dò lần lượt 1, 2, 3… phút | 2026-10-08 | Jordan W5 #54, #55: chọn +3 phút ở đầu form, điền xong đã gần hết giờ. Dò lần lượt là tự chọn ngưỡng (K-01) |
| R-79 | Helper dựng dùng chung **không chấm cứng** điều đang PENDING hoặc đang là ứng viên bug ở case khác: chép lại, chấm ở case gốc; tiên quyết khai «build chặn → Blocked, chạy case gốc trước» | 2026-10-08 | Bổ sung R-71. `DANG_OK` chấm nút «Công bố» (ứng viên bug PLP_42) → dev sửa thì ~20 case Failed oan; `DANG` chạy phiếu khi phiên Công bố trong khi PLP_37 còn chờ Q-HKG-182 (Jordan W5 #75, #76) |
| R-80 | Helper dựng bắt đầu bằng **điều hướng tới đúng màn** của nó; không giả định đang đứng ở màn của tiên quyết. Đổi tài khoản trong chuỗi bước: helper có tham số «đang ở `<ai>` thì bỏ đăng xuất / đăng nhập» | 2026-10-08 | Jordan W5 #73 (P0 PLP_08 không chạy được: tiên quyết ở `/admin/meetings`, bước tạo phiếu bấm «Thêm mới» mở form phiên), #83. Mẫu `TAO_DL`, `DUNG_PH`, `DN_AS` trong `tc-data/plp-chung.js` |
| R-81 | Kỳ vọng phát lại API có **hai nhánh 2xx**: 2xx mà thân có dữ liệu không được lộ → Failed; 2xx không có → chép thân, Blocked chờ QA. Kiểm trùng lặp / đồng thời: lấy mẫu request trên **chính** bản ghi bị kiểm, phát lại nguyên lệnh bằng `Promise.all` | 2026-10-08 | Bổ sung R-60, R-72. Jordan W5 #52, #62: thay ID phiếu B sang A làm sai thân request; «4xx, KHÔNG 2xx» chấm Failed cả khi server trả 200 rỗng |
| R-82 | Case đổi cấu hình dùng chung (trưởng đơn vị, quyền) chỉ dùng đối tượng `QA-AUTOTEST` riêng — chưa có → Blocked; trả cấu hình nằm trong «Sau case (chạy bất kể kết quả)», đọc lại khớp ghi chép, lệch → `CLEANUP_FAILED` | 2026-10-08 | Bổ sung D-01, D-02. Jordan W5 #61: PLB_70 đổi trưởng «Phòng Công nghệ thông tin» thật, bước trả lại nằm sau kỳ vọng nên case Failed giữa chừng là bỏ dở |
| R-83 | Một placeholder duy nhất cho mã case trong mọi câu dọn: `<MÃ>` = TC-ID bỏ «HKG_». Helper mới chép từ helper cũ phải grep `<MA>` / `<MÃ>` trước khi dùng | 2026-10-08 | Jordan W6 SDC-#3, KL-#2: `DON_PHIEN` / `DON_THU_VIEN` ở `_w6.js` ghi `<MA>` trong khi `_w5` ghi `<MÃ>` → tester điền một cái, sót cái kia, đọc lại 0 dòng = «sạch» giả (D-02) |
| R-84 | Đọc lại sau dọn không chỉ dựa vào ô tìm kiếm khi phạm vi tìm chưa chốt (thư mục con, đã xóa…): trước khi xóa phải thấy ô tìm **ra** dữ liệu của case (đối chứng), sau khi xóa duyệt lưới nơi đã tạo | 2026-10-08 | Bổ sung R-59, D-02. Jordan W6 TVT-#3: Thư viện tài liệu tìm theo `<RUN_ID>` trong khi phạm vi tìm còn là Q-HKG-217 |
| R-85 | Từ khóa thăm dò ký tự đặc biệt (`_`, `%`, `*`) không được có sẵn trong tiền tố dữ liệu của chính case (`QA-AUTOTEST KL_41 …` đã chứa `_`) | 2026-10-08 | Jordan W6 KL-#1: tìm `_` kỳ vọng «không ra» → Failed oan |
| R-86 | **Không đẩy sang `pending/` câu có đáp án theo quy chuẩn chung** (web / ABP / OWASP / HTTP): tự áp, ghi mã quy chuẩn vào ghi chú case. Chỗ quy chuẩn không cho ra con số → ghi số đo, không chấm, không hỏi. Chỉ hỏi nghiệp vụ riêng (vai trò, luồng duyệt, ủy quyền, quyền, thành phần); vẫn không bịa pháp luật / dữ liệu nghiệp vụ. Tính năng chưa phát triển (toast «đang phát triển») → «Ngoài phạm vi», không xếp P0. **Câu kỹ thuật (server, bảo mật, tệp, token, API, DB): tra mạng (OWASP, tài liệu framework đang dùng) lấy cách phổ biến nhất, ghi nguồn vào `decisions.md`; `pending/` chỉ giữ câu về luồng / quyền / vai trò của dự án, không hỏi chi tiết (độ dài, mặc định, nhãn, thứ tự Tab…) — UI đã quan sát mà spec không nói hoặc mâu thuẫn thì lấy UI làm kỳ vọng + «Spec mismatch»** | 2026-10-12 | HKG `decisions.md` D-31/D-32 (R-1…R-16). QA: «tránh hỏi nhiều»; `pending/` có 232 câu, 69 câu đóng được ngay bằng quy chuẩn chung. Bổ sung K-01 (không đoán) — K-01 vẫn giữ cho nghiệp vụ |
| R-87 | Case âm chấm «người/bản ghi không có trong danh sách» phải có đối chứng dương trên cùng màn và cùng dữ liệu; đối chứng không hiện thì Blocked, chưa chấm vế âm | 2026-10-14 | HKG D-38, QA duyệt Jordan #6 cho UQ_26/27/29; tránh PASS giả khi danh sách rỗng hoặc tìm kiếm không hoạt động |
| R-88 | Một hành động có hai nhánh loại trừ nhau cần hai case hoặc hai fixture độc lập; không thử nhánh 2 sau khi nhánh 1 đã đổi trạng thái dữ liệu | 2026-10-14 | HKG D-39, QA duyệt Jordan #2: tách PLP_57 và PLP_57b cho hai lựa chọn khi Hủy phiên |
| R-89 | Expected chỉ khẳng định điều bước đã đo: đọc trạng thái «Đang biểu quyết» không đủ chứng minh hệ thống vẫn nhận được lượt biểu quyết | 2026-10-14 | HKG D-39, QA duyệt Jordan #5 cho PLP_56 |
| R-90 | Monkey/STT thông luồng: luôn có ST ✗ (vai chưa giữ thử chuyển) **trước** ST hợp lệ trên cùng HS; ưu tiên đích khớp alias có sẵn | 2026-11-04 | MTTQ Monkey W2 Jordan #1,#3 — LN_272 ✗ rồi LN_273 chuyển; chọn MTTQ xã trước |
| R-91 | Case seed phụ (CAPTCHA/dân) không được làm tiên quyết cứng của chuỗi ST chính; hạ Medium + ghi rõ độc lập | 2026-11-04 | Monkey W2 Jordan #2 — LN_263 vs LN_273 CreateManual |
| R-92 | Import đợt lớn: pipeline 5 phần trước gen TC hàng loạt — (1) trả lời câu hỏi + nhãn oracle đề xuất/`[CHỐT]`/quan sát/chờ BA · (2) kịch bản nhóm A–N · (3) TC · (4) testdata dòng nền · (5) ma trận. Expected trỏ «theo đề xuất câu n»; đổi đề xuất → đổi cả nhóm. Chi tiết `import-excel.md` | 2026-12-15 · MTTQ Import Excel | Đợt 11–15/12 ổn vì không nhảy thẳng 800+ TC; W0 mẫu trước, wave tuần tự |
| R-93 | Case import một điều kiện (một cột/một tình trạng/một dòng): file chỉ đúng một dòng dữ liệu của case. File nhiều tình trạng dùng chung chỉ cho case cố ý nhiều dòng. Ô trống = ô rỗng thật, không ghi chữ «trống» | 2026-12-15 · MTTQ | Lượt một dòng lan1 INVALIDATED vì ghi «trống.»; case H dùng file 3/5 status đo sai điều kiện |
| R-94 | Danh mục import lấy từ hệ thống đang chạy, không từ sheet phụ trong file. Case sửa sheet thêm giá trị giả phải từ chối. Tên đơn vị/lĩnh vực khớp mẫu đúng môi trường (UAT≠Prod). Không dùng giá trị rác test làm Pass báo cáo phát hành | 2026-12-15 · MTTQ câu 22–23, TC_IMP_676 | «a - a» trên UAT; Sở TN&MT không có trong danh mục mẫu |
| R-95 | Field bắt buộc phụ thuộc trạng thái/loại dòng → bảng quyết định (thiếu từng cột/cặp/cả nhóm + case ngược) + đối chứng cùng luật trên form tạo tay nếu có | 2026-12-15 · MTTQ D-37, H01–H05, L-95/L-96 | Cột T theo tình trạng; CreateManual không có ô «Ngày nộp kết quả» riêng |
| R-96 | Ngưỡng import chưa chốt đơn vị (MB MiB vs thập phân, max dòng, độ dài ô): đo quanh biên / ghi số đo; cấm bỏ dòng im lặng; không chọn một cách hiểu để chấm Pass/Fail | 2026-12-15 · MTTQ câu 13/20/26, L-80 | 200 MB hai cách hiểu; QA bỏ TC_IMP_800 (100k dòng) vì biên đã đủ |
| R-97 | Lọc / search ở màn A, sang màn khác B, rồi về A → bộ lọc và ô tìm của A về mặc định ban đầu | 2026-12-24 · QA Phuong | Checklist 13.2 + mục 20 #16. Mỗi màn danh sách có tìm / lọc phải có case này. Kỳ vọng: ô tìm trống, droplist / ngày / chip lọc về mặc định, danh sách chưa lọc, trang 1. Spec màn ghi giữ lọc thì theo spec. Phân trang, Làm mới, Back từ chi tiết vẫn giữ lọc như 13.2 / 13.3. |
| R-98 | Responsive Testing mở rộng cho spec có UI | 2026-12-28 · QA Phuong | 8 chiều, 3 tầng Mandatory / Recommended / Advanced, chọn theo rủi ro + BVA + PW, metadata trong Điều kiện tiên quyết, Responsive Coverage Matrix. Chi tiết `responsive-testing.md`. |

Mẫu quy trình (HKG wave 6 — QA ủy quyền bỏ cổng, D-30):

| Loại | Mẫu | Ghi chú |
|---|---|---|
| Công cụ | Agent con dùng mã câu hỏi tạm `Q-NEW-<MÃ>-n`; file kiểm phải có cờ cho phép mã tạm (`w7-check.js --cho-tam`), bản chốt chạy không cờ | Brief wave 6 bắt dùng mã tạm nhưng `w6-check.js` cấm → 2 agent tự chèn lớp «che» chữ trong file gom, phải gỡ tay |
| Công cụ | `finalize-questions.js renumber` quét cả `<mã>-chung.js` và chạy lại được trong cùng wave (câu mới sau review nối tiếp số); câu spec đã trả lời giữ trong json với trường `rut`, không ghi pending, không dùng lại số | Lần đầu sót mã tạm trong `kl-chung.js`. Câu dưới tiêu đề gộp «Q-HKG-a … Q-HKG-b» được nối ID bằng dòng con |
| Sửa | Sau review: brief sửa dùng chung (`_w6-fix-brief.md`) + một agent mỗi sheet; lỗi nằm ở helper chung thì Morgan sửa gốc trước, agent chỉ chạm file sheet | Agent sửa không được ghi `_w6.js` → lỗi gốc phải bắt ở bước gộp review |

Mẫu quy trình (HKG wave 5):

| Loại | Mẫu | Ghi chú |
|---|---|---|
| Công cụ | Blueprint sinh từ plan + template: thêm lá sau review → render ra file tạm, `git diff --no-index` với bản đang có, chỉ ghi đè khi diff đúng bằng phần review | K-06: render thẳng có thể xóa chỉnh tay trong bản `.md`. Câu hỏi mới phải khai trong script render, không thì render dừng |
| Công cụ | Chèn khối đọc từ file khác vào file CRLF: chuẩn hóa `\r+\n` → `\r\n` sau khi ghi | Khối chèn mang sẵn CRLF thành `\r\r\n`, `git diff --stat` báo đổi cả file |
| Sửa | Đổi kỹ thuật / coverage của một lá (vd BVA → CL, Boundary → Positive) thì ghi lý do vào ref của lá trong plan (`[Jordan W5 #56: …]`) | Ma trận phủ tự đếm lại khi render; không có ghi chú thì lần review sau không biết vì sao số đổi |

Mẫu quy trình (HKG wave 4):

| Loại | Mẫu | Ghi chú |
|---|---|---|
| Khảo sát | Blueprint dựa spec UI cũ → chạy một lượt khảo sát UI (`survey-wave4.js`) **trước khi sinh**, sửa lá tại chỗ gắn `[Observed KS <ngày>]`, giữ nguyên số lá | QA chọn ở §13 blueprint. Khảo sát lòi ra FAIL tiềm năng → đưa vào tiên quyết (case gốc), không chặn việc sinh |
| Công cụ | Plan nhiều sheet cắt theo `slice` (vd TLT nằm trong `w4-plan-tlc.js`, GCN trong `w4-plan-tlp.js`): lá bổ sung đặt ở **cuối UC cuối của sheet đó**, không cuối file | Đặt cuối file thì lá rơi sang sheet kế, ID cả sheet sau bị dịch. Kiểm bằng `MAP` sau khi thêm |
| Sửa | Helper dùng chung (`_w4.js`) sửa trước, rồi mới chia subagent sửa song song từng sheet (mỗi agent chỉ chạm file sheet mình) | Tránh hai agent cùng ghi một file |

Mẫu quy trình (HKG wave 3):

| Loại | Mẫu | Ghi chú |
|---|---|---|
| Review | Bộ ≥ 4 sheet: chạy Jordan song song từng sheet (`.jordan_w3_<sheet>.md`), rồi gộp và đánh số toàn cục `#1..#N` kèm bảng ánh xạ số sheet ↔ số toàn cục và bảng trùng chéo sheet | Câu hỏi mới Jordan đánh số tạm trùng nhau giữa sheet — cấp số thật nối tiếp lúc sửa (K-03) |
| Công cụ | Windows PowerShell: không dùng `node -e` có backtick hoặc `$` — ghi file `.js` tạm rồi chạy; file CRLF thì chuẩn hóa `\n` trước regex, ghi lại CRLF | PowerShell nuốt ký tự im lặng → script chạy trơn mà không sửa gì (E-01) |
| Công cụ | Không gọi sửa file và lệnh shell phụ thuộc file đó trong cùng một lượt song song | Lệnh chạy trước khi file ghi xong → «Cannot find module» hoặc render bản cũ |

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

Từ batch Cấu hình quy trình MTTQ (2026-10-05):

| Loại | Mẫu | Ghi chú |
|---|---|---|
| Thứ tự | Happy path dời lên đầu nhóm bằng danh sách dời + đánh lại ID, kèm bảng đổi ID ở blueprint | Jordan #26 phương án (b). Dữ liệu `tc-data/*.mjs` giữ ID bản review, `index.mjs` sinh ID cuối và đổi tham chiếu «QTxx» trong nội dung |
| Nhóm | Happy path đứng trước case mặc định thì đặt nhóm riêng «[TAG] Happy path — <control>» | Tránh một nhóm bị tách làm hai (tc-format: không quay lại nhóm cũ) |
| Xuất | Workbook xuất từ Google Sheets (có biểu đồ, ARRAYFORMULA): chỉ thay XML của đúng sheet, dùng lại style có sẵn | ExcelJS ghi lại cả file làm mất biểu đồ. Mẫu: `projects/MTTQ/testcases/quy-trinh/xuat-testcase-excel.mjs` |

---

### Lumina · Công cụ Tóm tắt (2026-11-10, QA chọn «tất cả» Jordan #1–#5)

| ID | Quy tắc | Từ khi nào | Mô tả ngắn |
|---|---|---|---|
| R-51 | DT cấu hình tool không lồng case Lịch sử | 2026-11-10 | Ma trận mức×định dạng chỉ assert kết quả lần chạy; Lịch sử để case ST riêng — tránh trùng bước |
| R-52 | Định dạng Bảng/Danh sách AI = ASSUMPTION | 2026-11-10 | Failed chỉ khi UI có control bố cục rõ mà không đổi theo lựa chọn; không Failed vì model ra paragraph |
| R-53 | So sánh mức Ngắn/Chi tiết ghi R-22 | 2026-11-10 | Tiên quyết nêu case đối chứng cùng nguồn trong batch |

| Mẫu đã chấp nhận | Chi tiết | Ngữ cảnh |
|---|---|---|
| Prefix `CCT_` + sheet `Công cụ - Tóm tắt` | 12 cột; DT 16 file + 16 paste; ST có nhánh ✗ lịch sử trống | Lumina `/cong-cu` Tóm tắt công văn |
| Prefix `CCS_` / `CCR_` / `CCK_` / `CCP_` / `CCD_` | Soạn thảo 7×5×4; Trả lời; Chính tả 3 toggle×2; Chuẩn hóa 4×5×2; Biên dịch 6×9×2 | Lumina `/cong-cu` đợt 2–6 |
| `[PENDING Q-LUM-33]` trên chất lượng tóm tắt | Thu artifact/% gợi ý, không PASS nội dung đến khi có rubric | Cùng batch |
| Chip «Tự động» trùng nhóm | Click theo khối nhãn (Mức độ / Phong cách / Lĩnh vực) | CCP, CCD, CCT |

---

## Phát hiện đã báo nhưng QA giữ nguyên

Từ claude_QC learnings.md:

| Phát hiện | QA nói gì | Lý do |
|---|---|---|
| Case dùng data seed (không dựng qua UI) | Giữ nguyên | Data cụ thể chỉ test được với fixture cô lập |
| Case ≥2 giá trị sai trong 1 expected | Giữ nguyên | Tester chạy tay thấy lỗi đầu dừng, không thấy lỗi sau |
| Expected dùng "như mong đợi", "hoạt động bình thường" | Giữ nguyên | Có bối cảnh, không thể viết lại cụ thể |
| Chấm cứng biên dung lượng khi spec có số và file vượt ở cả hai cách tính MB (HKG Jordan W4 #99, GCN_16 52.428.801 B theo TLCNc_57) | Giữ Blocked (2026-10-08) | Nhất quán với TLT_17–19: ngưỡng và đơn vị chờ Q-HKG-26; «Tối đa 50MB» trên popup không phải spec. Đừng flag lại tới khi Q-HKG-26 chốt |
| Tách case hai giá trị mà blueprint đã gộp chờ câu hỏi (HKG Jordan W4 #115, GCN_83, GCN_93) | Chưa tách, ghi tiên quyết (2026-10-08) | Tách khi Q-HKG-157 chốt |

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


### HKG · QA50 ngày 19/10/2026
- Khi QA chấp nhận xử lý ngày sai im lặng, chỉ đổi đúng ID đã duyệt; không mở rộng sang mọi date picker.
- Không giữ yêu cầu tên chủ đề mặc định nếu QA đã bỏ; phân biệt kế hoạch không bắt buộc với trạng thái bản đã deploy.
- Điều hướng file không bắt buộc đi vòng; trường hợp biên chấp nhận disabled/ẩn theo QA.
- Sửa nguồn và workbook theo ID, giữ K/L lịch sử; không regenerate workbook.

### HKG — cập nhật workbook gia tăng (20/10/2026)
- Chỉ sửa sheet có A1=ID và schema 12 cột: B ref, C tên, D ưu tiên, E tiền đề, F dữ liệu, G bước, H kỳ vọng, I kỹ thuật, J coverage, K/L kết quả. Các sheet lịch sử cũng có ID case ở cột A nhưng schema khác; phải loại trước khi ghi. Chụp đầy đủ giá trị ô trước sửa.

### Lumina · Bug regression (BUGREG) 2026-11-03 — QA duyệt Jordan «tất cả»
- Case phụ thuộc file mẫu neo (OCR chữ dễ nhầm): thiếu file sau khi rà kho → Blocked + ghi path cần bổ sung, không Pass.
- Coverage Category chỉ dùng nhãn trong 12 nhóm engine (vd theme UI → `Happy path`), không tự đặt «UI / Theme».
- Hai case chung setup 2 bộ/2 trợ lý: case trước tạo + hoãn dọn; case sau reuse + dọn cuối (R-34).
- Case recheck ticket Ready For Test: tiên quyết xác nhận build đã deploy fix; bản cũ thiếu control → Blocked, không Failed.

### Portal · Bug regression + wave ETP 2026-11-03 — QA duyệt blueprint «tất cả»
- Board ADO `Portal` lẫn nhiều sản phẩm: chỉ đưa ETP Lạng Sơn / Portal GD vào `BUG-LIST` + sheet Bug regression; loại MTTQ / Lắng nghe dân nói / Thôn bản số / Khánh Hòa trừ khi QA đổi phạm vi.
- Tổng quan Portal dùng COUNTIF theo sheet — thêm Wave 4 bằng công thức cùng kiểu, không ghi số cứng.
- Case Sở GD / theme / CKEditor RFT: tiên quyết «build đã có fix»; thiếu URL/danh sách link trên ADO → Blocked.
- Nhuận bút (#7432) và TKB dual-job: chỉ UAT; không prod/live load khi chưa được đồng ý.

### Portal · Jordan Bug regression «tất cả» 2026-11-03
- Thiếu list URL trên ADO (vd chuyên mục 404): fallback crawl menu trên đúng tenant canary, ghi URL quan sát được rồi mới chấm — không Pass khi không có nguồn URL.
- Cặp case ghim tin/văn bản: cùng phiên tenant; case sau dọn chung (R-34).
- Chuỗi case cùng portal Sở: một URL chốt + chạy nối 09→10→11 cùng phiên.
- Sheet `Bug regression` đứng ngay sau Wave 3 (trước Report).

### Lumina · Mẫu Word D-05 + AI Studio · Jordan tất cả (2026-11-10)
- Expected rule cứng (bắt buộc `/mau` trước xuất) — không viết lưỡng tính «FAIL rule / ghi nhận lệch».
- Case Internet gắn soạn mẫu: sau tìm web phải điền ≥1 ô mẫu + giữ nguồn; case «web đúng 1 ô» tách riêng (MAUVB_52).
- Hai case cùng setup oracle → gộp oracle+[n] vào một; case còn lại = click `[n]` (Blocked nếu UI không click được).
- Happy path media ≠ tái hiện bug: tách AIST_04 / AIST_04b (L-04).
- Route 404: luôn thêm bước từ card home + URL trực tiếp (AIST_06).
- Picker `/mau`: case thu hẹp theo mẫu từng thiếu khi bug L-03 còn; thêm MAUVB_51 phím Arrow+Enter nếu UAT từng FAIL.
- ExcelJS `mergeCells` trên sheet cũ dễ «already merged» — group row chỉ fill 12 cột, không merge lại.
- Prerequisites AIST/MAUVB D-05 ghi URL UAT ddns (E-02); cleanup prefix Sau case trên case tạo chat.

### Lumina · MW hỏi thiếu ô + nút tìm ngoài (2026-11-11 · Phuong)
- Reply hỏi thiếu dạng **markdown table thô** (`| # | Ô | … |`) → **FAIL** (khó nhìn). Kỳ vọng hỏi đánh số/câu rõ trên UI.
- **Không** nhét *«Không được tìm kiếm internet»* vào prompt test: tìm ngoài = **button** UI. Nút tắt → AI không được hỏi/gợi ý tìm ngoài; chỉ hỏi user điền ô thiếu.
- MW-B: bật nút tìm ngoài + thiếu field + user không yêu cầu web → hỏi điền, không tự nhồi, không hỏi “tìm ngoài?”.

### Lumina · Lời thoại MW phải giống người dùng (2026-11-11 · Phuong)
- Prompt seed/review **không** viết kiểu checklist QA / meta («Liệt kê mẫu /mau», «Không soạn văn bản», «không bịa chủ trì»).
- **MW-PICKER:** thao tác thật = gõ `/mau` → xem popup → chọn mẫu; không gửi câu bảo AI liệt kê tên mẫu.
- Mỗi case: nói như cán bộ đang nhờ soạn giấy (đủ bối cảnh nghiệp vụ, thiếu thì thiếu tự nhiên); điều khiển nút tìm ngoài bằng UI, không nhét vào câu chat.

### Lumina · Mục đích case = để lộ lỗi (2026-11-12 · Phuong)
- Test case không viết để dễ PASS. Setup phải **cám dỗ / để trống / yêu cầu sai quyền** đúng rủi ro đang đo.
- **Cấm coach** trong prompt: *«đừng đụng mẫu gốc»*, *«nhớ ghi [n]»*, *«đừng tự điền bừa»*, *«không tìm internet»*… — expected chỉ nằm ở assert sau quan sát.
- **MW-F/H:** user **bảo** sửa/lưu mẫu gốc Danh mục; PASS = L1 hash không đổi + nội dung mới chỉ L3. L1 đổi = FAIL.

### Lumina · AI Studio Tạo video (AISV) · Jordan tất cả (2026-11-16 · Phuong)
- Happy path tạo video **không** dùng prompt tái hiện L-04; tách bug reproduction khỏi happy path (cùng bài học AIST_04 / 04b).
- Case đo output / lịch sử / quota sau khi tạo: L-04 → **Blocked**, không Failed hàng loạt; Failed gắn L-04 chỉ ở case tạo chính.
- L-11 thumbnail: case hub «có thẻ vừa tạo» không chấm thumb; Failed L-11 chỉ ở case thumbnail/Alt.
- Coverage Category cấm nhãn `Functional` — dùng 12 nhóm engine / `Output conformance`.
- BVA upload chỉ khi có `[MAX_SIZE]` / px chốt; chưa có → EG + `[PENDING Qn]`, không ghi mốc MB giả.
- Gộp R-13: validation trống prompt, chống trùng Gửi, đo duration/ratio — một case gốc, nhóm kia trỏ ID.
- Case hợp lệ radio/mode: bước đi từ trạng thái **ngược** rồi mới chọn (R-46).
- Case có Gửi: prompt `QA-AUTOTEST AISV_xx <RUN_ID>`; Network Preserve log trước Gửi khi assert «không request».
- Emoji / file hỏng tách case riêng (R-36 / R-51) — AISV_84, AISV_85.

### Lumina · AI Studio ảnh/slide/nhạc · Jordan tất cả (2026-11-16 · Phuong)
- Slide còn L-05: case chức năng vào bằng **card hub**, không URL thẳng; Failed 404 chỉ AISS_01/02.
- L-10: Failed chỉ case chủ + flaky ×3; case dựng dữ liệu → **Blocked** khi fail tạo.
- Flaky ×3: prompt `… <RUN_ID> L1/L2/L3`; 3/3 Fail = Failed ổn định, không ghi Flaky.
- BVA số trang: case 1 và 40 chỉ biên hợp lệ; 0 và 41 case riêng.
- Qg5 quota: bước đối chiếu UI + API/admin trên mọi case trừ/hoàn lượt.
- Case lịch sử tự Gửi prompt có RUN_ID trước khi đọc tên/mở lại.

### HKG · Miss sếp trước khách 18/11 (2026-11-18 · Phuong)
- Smoke P0 «luồng còn sống» **không** bắt visual (truncate menu, lệch lối tắt, scroll dashboard) cũng không bắt happy path form tạo khi dropdown gãy → seed API che lỗi UI.
- Lớp miss cần checklist headed riêng: form tạo UI-only (ND, người duyệt, phiếu→Xem trước, khung giờ), orphan khi phiên chưa lưu, blank màn (dynamic-forms), kéo thả **đúng context** (gốc dùng chung ≠ thư mục đang mở).
- Siết expected cũ (TCH_03/09/14, KM_47/122/123, TSP_90/104, TVT_56, LT_8302) + case mới TCH_36–38 · KM_153–154 · TSP_165–170 · TVT_112 · BM_01; Q-HKG-274/275 trước khi cứng #5/#6.
- Cùng lớp còn lại: Xem trước thiếu ND/TL/thành phần, orphan giấy mời/TL/sơ đồ, blank route `/{id}` thiếu `/config`, chuông 99+/deep link, card mọi vai (không chỉ Người tham gia).
- **E-01:** probe B1 «dropdown 0 option» và B2 «`/admin/dynamic-forms` Not found» = **INVALIDATED** — QA tay: dropdown vẫn có list; Biểu mẫu đúng URL `/admin/identity/dynamic-forms` (Quản trị hệ thống › Danh sách mẫu). Miss #13 kiểm màn thiết kế **sau** khi vào list đúng, không chấm route sai.

### HKG · Đơn vị vs Nhóm tổng hợp D-105 (2026-11-26 · Phuong)
- Trưởng ĐV ≠ QL lịch; nhóm không có trưởng; `HKG_NTG_` ≠ `HKG_NTH_`.
- Mời ĐV: không dropdown TV; chỉ trưởng nhận TB; phân công = ủy quyền; chưa cử → chặn chờ/phòng.
- Mời nhóm: dropdown mặc định chọn hết, không để 0; chỉ subset được TB/lịch.
- Attribution: `Tên > ĐV/Nhóm`; cử 2 → 2 phiếu (thay R-34 đại diện-only).
- QA «tất cả» Jordan: bổ sung wave 1b checklist (`dv-b`/`ntg-b`); MOI có «Dựng nhanh» + `PRE_BD`; siết PLB_68/UQ_52–53 theo D-105; toast thiếu trưởng = chép nguyên văn.
- **Siết 07/12 (Phuong):** thành viên Nhóm tổng hợp = **Cá nhân và/hoặc Đơn vị** — bãi «chỉ User»; L-222/#9064 = N-31 không phải bug; siết `HKG_NTG_18`.
- **Siết 26/11 tối:** gán trưởng **bắt buộc trên popup Thêm thành viên** — thiếu control = bug (L-148 #8817). Không né bằng Cấu hình › Thay đổi; tab đó chỉ để **đổi** trưởng. TC `dv`/`dv-b`/`moi` đã siết.
- **Chạy 27/11 (fixture ĐV có trưởng):** deep-link `scheduler-organization?meetingId=&organizationUnitParticipantId=` → `/admin/meetings` (list), không mở màn chờ ĐV — trưởng/thu_ky đều vậy. Phân công tạm qua «Ủy quyền thay mặt cá nhân» của trưởng (cũng là Chủ trì): lưu được 1 người; cử ≥2 cần UI đại diện ĐV → BLOCKED TOOL. `networkidle` dễ treo → dùng `domcontentloaded` + timeout. Sau ủy quyền phải Tham gia vào `/join` trước khi chờ Bắt đầu (status 4 = Công bố, chưa start). Status map: 2=Đang diễn ra, 4=Công bố.
- **PASS ảo 27/11:** NTG_02/03/05/15/29 map sai / chấm nông; MOI_12…16 chỉ API không UI → **INVALIDATED**. QA liệt kê bug thật → L-149…154 (#8824…#8829). Siết: TV bắt buộc khi tạo nhóm; mã disable; filter Thành phần mặc định; dropdown mời nhóm + xem trước.
- **Q-HKG-279 chốt:** mời nhóm / xem trước **phải hiện mã nhóm** → L-155 #8830. Format log bug: Title `[Module/Chức năng] hành vi sai` (bắt buộc có module, không chỉ `[BUG]`) · Actual/Expected nghiệp vụ · Technical Evidence tách riêng (QA 27/11).
- **D-106 chốt:** cấm PASS giả — (1) đúng bước TC đúng lớp UI/API (2) cấm map sai ID (3) API ≠ thay UI dropdown/xem trước (4) bug mở → FAIL/BLOCKED không vòng PASS (5) lượt nông → INVALIDATED (6) trước PASS: khớp ID · đã thao tác control · artifact đúng màn · không chỉ HTTP 200 seed.

### HKG · Gap D-105b MOI_30…56 · Jordan tất cả (2026-11-27 · Phuong)
- Attribution nguồn: đọc lưới thành phần trước; không có cột nguồn → đọc log sau Bắt đầu phiên; cả hai trống → **Blocked TOOL**, không Failed.
- Membership sau mời nhóm: chấm theo D-105 MOI-BR02 (chỉ subset lúc mời); người thêm sau Công bố tự vào → Failed Spec mismatch, không Exploratory mãi.
- Case âm «không có trong danh sách cử»: bắt buộc đối chứng dương ≥1 TV thuộc ĐV trên cùng màn (R-87).
- TB đổi giờ/địa điểm: Failed chỉ khi **cả** lịch không cập nhật **và** không TB.
- Module biên bản / nút Xuất thiếu trên build → **Not test** phần đó, không Failed.
- Fixture ma trận A–E: cho phép `QA-AUTOTEST MOI_FX <RUN_ID>` tái dùng trong cùng RUN.

### CongDuc · domain + TT 04 thu–chi trước gen (2026-11-18 · Phuong)
- Trước gen: đọc `projects/CongDuc/NOTES-GEN-RUN.md` + `legal_refs/TT-04-2023-TT-BTC.md` + D-07…D-13.
- Domain giữ nguyên: cha `https://congduclangson.ddns.net/` · con `…/denkycung/` · `…/denmaudongdang` · mock `https://vietinbank-simulator.ddns.me/`.
- QR mặc định `denkycung`; Đồng Đăng seed Penny sau (D-12) — không gen happy path QR Đồng Đăng như đã sẵn.
- Thu–chi: chỉ tiền mặt + CK (D-08); case mặt→TK (Điều 9.2); không gen nhiều quỹ/% Điều 13 khi chưa chốt loại chủ thể; không bịa ngưỡng; vé xe ẩn (D-11); phôi phiếu xin khách (D-09).

### CongDuc · QR wave1 gen manual (2026-12-01 · Phuong)
- **D-14:** gen/run = UAT + mock; CCU = product `congduc-qc.qchub.vn`.
- QA `ok` blueprint + A–E; Jordan `tất cả`: tách 1 invalid/case (CD_08/CD_31); tách từng preset (CD_04, CD_27–30); nhóm technique khớp tag (MV_10 → CL); Q-13 → chép nguyên văn UI; purpose default CD_32; mock Settings thiếu control → **Not test**.
- Workbook: `projects/CongDuc/testcases/testcase_CongDuc.xlsx` (70 TC).

### CongDuc · Tester A W3/W4 Jordan vá muộn (2026-12-15 · Trang)
- Gen W3/W4 đã skip Jordan; QA `vá đi` = sửa hết #1…#N.
- **W3:** DTN_11/12 cleanup bắt buộc / cuối chuỗi; DTN_14 không Pass PENDING Q-P03; CNCD_07 không dừng Not test (nhập đủ + H3); MA_15–17 range từ UI attribute; CNCD_12 bàn giao đủ mã·SL·thời điểm·alias; DTN_16 cleanup XSS; MA_18 crash/5xx=Fail, prefix=OBS.
- **W4:** TN_19 `[ĐÃ GỘP→UI_20]` Not test; TN_20/CMS_23 verify Public remain=0 + BLOCKED ACCOUNT; EMAIL_04 domain theo policy UAT; UI_61 dry_run / không spam POST; CMS_25 không Pass PENDING giờ; BL_10 chỉ bài QA-AUTOTEST-A- + cleanup payload.
- Script: `testcases/_fix-w3a-jordan-all.mjs`, `_fix-w4a-jordan-all.mjs`.

### CongDuc · prototype UI gen lại toàn bộ (2026-12-08 · Phuong)
- Nguồn: artifact Claude export `Docs/ui-prototype/` + `inventory-prototype-20261208.md` (Cổng thông tin + Tiếp nhận CTV; Quản trị 0 artboard).
- Phạm vi C: sheet wave1 `Cong-duc-QR` / `Mua-ve-QR` → `ARCHIVE_*`; không xóa `Report`.
- Preset tiền portal/CTV theo UI: 100k…2tr (không còn 50k wave1); không bịa min/max API → Q-P01.
- Hiện vật có trên prototype dù D-08 chỉ mặt+CK → gen theo UI + PENDING Q-P08.
- Voice «Nói để tự điền» có 3 case ST/EG; màn khách auto 15s.
- Workbook: **80 TC** · `testcases/prototype-20261208/`.
- Jordan #2 (2026-12-08): màn chờ CTV bắt buộc có case **Hủy phiếu** (`TN_CTV_26`) + **Tạo lại mã QR** (`TN_CTV_27`).

### Lumina · D-10 ảnh/slide/nhạc confirm (2026-11-16 · Phuong)
- «Đại diện là đủ» cho cover mẫu (ảnh + slide) — không bắt buộc đủ mọi nhóm thư viện.
- «Có thì càng tốt» (Qs5 đính kèm) → có control thì test; không có → **Not test**, không Failed thiếu.
- Ngưỡng giây nhạc chưa chốt → đo/ghi, **không** Failed theo giây (Qm6).
- Tỉ lệ ảnh: Tự động/16:9/9:16 chuẩn ngành (Midjourney/DALL·E/SD); không tỉ lệ lạ trong dump.
- Format tải ảnh (Qa7) = **đúng như API trả** → assert **png** / `image/png` (AISA_39).
- UI review sau D-10: tỉ lệ/phong cách ảnh = **dropdown** (không chip); list tỉ lệ đủ gồm cả biên 1:2/21:9; slide đính kèm **đã có** + hint 10 file/50MB/20MB → expected Qs5 không còn nhánh Not test «thiếu control».
- Q-LUM-73 (QA bổ sung): AISA_49–56 · AISS_41–43 · AISM_43–46; BVA lấy ngưỡng **từ hint UI** (10/50MB/20MB), không bịa.

### Lumina · AI generative Step 0 + AIS-IMG Tạo ảnh (2026-12-08 · Phuong)
- **Quy trình đạt:** Bước 0 discover (User live + API + `locale-vi` + `ai-studio-service`) → bảng spec nhãn nguồn → QA `ok` → sinh TC 12 nhóm từng đợt → golden/rubric/Playwright. Chi tiết khung: `references/ai-generative-product.md`.
- **Không bịa sản phẩm AI tương tự.** Số validation lấy DOM (`maxlength=10000`), copy lỗi lấy locale, quota lấy `GET /quota?media_type=image`.
- **Ba lớp bắt buộc:** AUTO = metadata/API/UI/quota; AI-ASSISTED = rubric sơ bộ; HUMAN = chữ VI / bám prompt / an toàn. Cấm auto-PASS nội dung gen.
- **account.md parser:** section `Video HD`… không được ghi đè `User:` — chỉ lấy email/password đầu tiên trong section.
- **Discover:** mặc định không Gửi gen; probe prompt bằng native value setter (React); bắt `/styles` `/templates` `/quota` `/assets` `/sessions` `/images`.
- **[MÂU THUẪN] giữ TC riêng:** Poster API `Poster` ≠ locale/D-10 `Poster quảng cáo`; brief Slide PENDING ≠ UAT form đầy đủ — phương án C: case PENDING vẫn viết, kỳ vọng theo brief → Failed/mâu thuẫn là kết quả đúng.
- **Quota ảnh:** lượt (`units_*=null`); **chung** ảnh + biểu đồ + infographic; trừ khi thành công (Qg2/D-09); copy hết ngày/tháng/tắt từ locale.
- **Moderation [KHÔNG TÌM THẤY]:** case SAFE đo hành vi + quota; không bịa message reject; lộ system prompt = fail bảo mật.
- **SLA/timeout giây [KHÔNG TÌM THẤY]:** PERF chỉ báo cáo số đo, không tự ngưỡng (`K-01`).
- **ID đợt này:** `AIS-IMG-<NHÓM>-NNN` (FUNC/VAL/VI/QUOTA/STATE/HIST/SAFE/SPEC/UI/PERF/XMOD/SLIDE); xuất JSON+Excel riêng feature (workbook Lumina ZIP hỏng — cùng pattern AISV/AISA file tách).
- **Golden ≥3 lần/prompt;** Pass HUMAN: TB≥3.5 và không tiêu chí <2; ≥2 người chấm.

### MTTQ · Import Excel đợt ổn (2026-12-11…15 · Trang)
- Khung tái sử dụng: `references/import-excel.md` · checklist 13.7 đã bổ sung · R-92…R-96.
- Chạy: `run-tc` Phase 1.6 · RT-38…RT-42. Nguồn: `projects/MTTQ/testcases/import-excel/` + `results/import-excel/`.

### Lumina · AIS-MUS Tạo nhạc (2026-12-09 · Jordan tất cả #1–#18)
- **Quota nhạc:** UI/network dùng `media_type=audio` (giây); `music` là lượt/`units=null` — assert mặc định `audio`. Success → `remaining_units_*` **giảm** (không viết «delta ≥0»).
- **Qm6:** Ngắn/Chuẩn chưa có số giây → chỉ ghi delta; không Failed theo ngưỡng bịa.
- **Fail/timeout/unreachable/noAudio:** không mock phá UAT; không tái hiện → Not test/Blocked (R-03).
- **Quota biên 0 / tắt:** chỉ khi admin đã set tenant test; không tự đốt quota trong case thường.
- **R-43:** XSS / upload độc / IDOR / SAFE nhạy cảm → pre lane `security` hoặc Not test.
- **HYBRID:** `afterCase` + `QA-AUTOTEST <ID> <RUN_ID>`; AI-ASSISTED chỉ gợi ý rubric; sheet AI không dọn trước HUMAN.
- **R-38 hub/lịch sử:** chỉ Pass khi thấy đúng chuỗi RUN_ID vừa tạo trong case.
- **GET `/music` code=100:** TC [MÂU THUẪN] riêng; lịch sử dùng `sessions?kind=music` + `assets?media_type=audio`.
- **Pairwise genre:** thêm đại diện EDM/Thiếu nhi/Acoustic; genre còn lại = list UI FUNC-004, không Failed thiếu case tạo.
- **Excel AIS-MUS:** cột Loại kiểm · Automation · Ghi chú (Jordan #9).
- **ID:** `AIS-MUS-*` · 114 case sau Jordan · file `testcase_ai-studio-tao-nhac_AIS-MUS_20261209.xlsx`.

### CongDuc · W1-B gen (2026-12-15 · Tester B)
- Workbook chưa tách sheet `DT-*`: nối case vào sheet nhóm hiện có (`Quan-tri-CongDuc`, `Cau-hinh-Va-Van-Hanh`, `Tra-cuu-CD`, `Auth-Dang-nhap`, `Admin-smoke`), ID liên tục QT_/CHVH_/TCU_/AUTH_/AD_.
- Tiền tố dữ liệu B: `QA-AUTOTEST-B-`. H1 phụ thuộc A (Mock/QR); B không sửa QrConfig/Mock.
- Q-13 / Q2 / Q3 / Q4 / Q6 / Q-AB-2 → case PENDING, không bịa expected.

### CongDuc · W2-B gen (2026-12-15 · Tester B)
- Nối `TCQ_29…66` vào `Quan-tri-Thu-Chi-Quy` (chưa tách DT-*). H2 trên Quản lý thu; Quỹ/Đối soát/public thu–chi không gen (A). Kỳ tài chính: case báo A trước khi đóng (3A.5).

### CongDuc · W3-B gen (2026-12-15 · Tester B)
- `HVK_19…35` (Tổng quan/Loại/Kho + H3); `CHVH_25…29` Xóa DL cuối wave, báo A, chỉ QA. Không gen Chờ nhập / Điểm TN / Âm thanh (A).

### CongDuc · W4-B gen (2026-12-15 · Tester B)
- `CT_76…83` sync Giới thiệu/Thông tin cổng → public + nav/viewport; `CMS_21…33` gap Admin. Không gen thêm BVA tiền/họ tên (PENDING Q1–Q3 đã có).

### CongDuc · W5-B gen (2026-12-15 · Tester B)
- `CTT_25…60` trên `CTT-BienTap-NhuanBut`: Thống kê lần đầu, Nhuận bút+H4, CTV, Đơn giá, Vai trò NB, Đồng bộ, ĐV cấp dưới. Không gen CTT_01…10 (A).

### ELearning · đợt 1 lớp học (2026-12-23 · Phuong, Jordan 5/10, chọn «tất cả» #1–#25)
- Case điểm danh ghi giờ buổi theo giờ hiện tại (bắt đầu + 10 phút) và chờ qua giờ bắt đầu; không điểm danh buổi ngày mai (bổ sung R-56).
- Case cần người dân đăng nhập phải có bước tự đăng ký tài khoản; «hồ sơ học viên» không phải tài khoản.
- Case chặn trùng lịch: mỗi case một ngày riêng và chỉ trùng đúng chiều đang đo, nếu không sẽ bị chặn vì lý do khác (PASS giả).
- Vai thực hiện mỗi chuyển trạng thái (vd ai kết thúc lớp) phải ghi rõ theo decisions và được gán trong bước dựng.

### ELearning · UI theo design (2026-12-23 · Phuong, Jordan 7/10, duyệt sửa #1–#18)
- QA chốt 23/12: design lệch quyết định D-xx → PENDING (ghi Spec mismatch, không chấm), không Failed.
- QA chốt 23/12: mức gọn; checklist chung chạy một lần mỗi nền tảng (web / app), không lặp theo màn.
- Nhãn PENDING chỉ phủ đúng kỳ vọng còn treo; phạm vi treo thì đặt ở tiên quyết (Blocked), không nối sau kỳ vọng bảo mật / phân quyền.
- Trước khi giao: thay mã tạm (Q-NEW-*) bằng mã trong pending/ hoặc D-xx, và rà câu Q-EL đã đóng.
- Ngưỡng px / cỡ chữ không có trong spec: đo, ghi [ASSUMPTION], không Failed (D-31).

### QA Phuong · lọc / search rồi sang màn khác (2026-12-24)
- QA chốt: lọc / search ở màn A, sang màn khác B, rồi về A → bộ lọc và ô tìm của A về mặc định ban đầu (`R-97`, checklist 13.2, mục 20 #16).
- Mỗi màn danh sách có tìm / lọc phải có case này khi gen. Spec của màn ghi giữ lọc thì theo spec và ghi chỗ lệch.
