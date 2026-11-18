# Review Jordan — Manual TC · AI Studio · Tạo video

- Reviewer: Jordan (QA Lead)
- File reviewed: `projects/Lumina/testcases/ai-studio-tao-video/tc-data/.draft_ai-studio-tao-video.json`
- Blueprint: `projects/Lumina/testcases/blueprint_ai-studio-tao-video_20261116.md` (QA duyệt `ok` 2026-11-16)
- Total TCs: 83 (AISV_01–AISV_83, không lỗ số) · Date: 2026-11-16
- Không sửa draft JSON / blueprint. Sửa khi áp dụng phải ghi **cả** `groups` và `flat` (hai bản cùng nội dung).

## Review Summary — Manual TC

| Metric | Số lượng |
|--------|---------|
| TC đạt (không dính mục nào) | 15 |
| TC có vấn đề | 68 |
| Trong đó chỉ lệch nhãn coverage `Functional` | 20 |
| 🔴 Critical | 2 |
| 🟡 Major | 22 |
| 🟢 Minor | 5 |
| Missing so với lá blueprint đã duyệt | 0 |
| Duplicated (đề xuất gộp, R-13) | 4 cặp |

TC đạt: AISV_05, 06, 14, 15, 20, 21, 28, 29, 39, 40, 51, 61, 79, 80, 83.

**Điểm: 6/10.** Cây lá đã duyệt có mặt đủ, ngưỡng thiếu để `[PENDING]` (K-01), AISV_61 đúng ASSUMPTION (R-03/R-21). Điểm bị kéo xuống vì BVA gắn số spec không có, bốn cặp trùng hành vi, và nhiều expected không chấm được (dung sai tự chọn, prompt tái hiện L-04, click vào giá trị đang active).

## Scorecard

| Dimension | Score | Nhận xét |
|-----------|-------|----------|
| Technique Correctness | 6/10 | Slider 3s/10s đúng biên kịch bản. AISV_42/43 gắn BVA khi Q8/Q9 chưa có số. |
| Coverage | 8/10 | Khớp bảng happy path và ma trận control. Không sinh nhánh ⚠0. |
| Clarity | 7/10 | Tiếng Việt có dấu. Một số expected dùng «thường», «gần nhất», «lệch nhiều». |
| Completeness | 6/10 | Thiếu Preserve log trước Gửi, thiếu chuỗi dọn `QA-AUTOTEST <MÃ> <RUN_ID>`. |
| Effectiveness | 6/10 | Happy path AISV_10 dùng đúng prompt tái hiện L-04. Case output Failed trùng bug tạo video. |
| Independence | 5/10 | AISV_55 ⊂ 31; AISV_65 ⊂ 25/26; AISV_66 ⊂ 17/18; AISV_57 ⊂ 56. |
| **Overall Quality** | **6/10** | Phủ đủ phạm vi đã duyệt; chưa chạy được sạch cho đến khi gộp trùng và bỏ số BVA giả. |

## Bảng phát hiện

| # | Mức | TC-ID | Kỹ thuật | Vấn đề | Đề xuất sửa thành |
|---|---|---|---|---|---|
| 1 | 🔴 Critical | AISV_42 | BVA | Tag BVA và test data «vd >20MB» trong khi Q8 chưa có `[MAX_SIZE]`. Số 20MB không có trong kịch bản. Tên case và câu đầu expected («cảnh báo và không tải») chấm cứng một ngưỡng tự chọn (K-01, R-01). | `technique`: EG. `coverage`: Negative. `caseName`: Tải ảnh dung lượng lớn — ghi nhận chặn hoặc nhận (chưa có MAX). `testData`: `[PENDING Q8] Một file JPG. Ghi số byte thực tế của file đã dùng. Không ghi mốc 20MB. Không chấm đạt/không đạt theo số MB.` `steps`: 1. Ghi số byte của file. 2. Upload file đó vào slot ảnh. 3. Chép nguyên văn thông báo (nếu có) và trạng thái slot. 4. Evidence. `expectedResult`: `[PENDING Q8] Chép nguyên văn thông báo và ghi dung lượng file (byte). Ghi slot có nhận ảnh hay không. Không Failed vì file lớn hơn một số tự chọn. Không crash. Khi Q8 chốt mới bổ sung BVA max−1 / max / max+1.` |
| 2 | 🔴 Critical | AISV_43 | BVA | Tag BVA với «1×1 px» và «phân giải rất lớn» — spec không có min/max px (Q9). Một case chứa hai giá trị không hợp lệ (R-51): lỗi thứ nhất che lỗi sau. | `technique`: EG. `coverage`: Negative. `caseName`: Tải ảnh rất nhỏ — ghi nhận chấp nhận hoặc từ chối (chưa có min px). `testData`: `[PENDING Q9] Chỉ một file JPG 1×1 px. Đây là thăm dò, không phải biên spec. Không upload ảnh phân giải lớn trong case này.` `steps`: 1. Upload đúng một ảnh 1×1 px. 2. Chép thông báo và trạng thái slot. 3. Evidence. `expectedResult`: `[PENDING Q9] Chép nguyên văn: chấp nhận, cảnh báo, hoặc từ chối. Không Failed theo ngưỡng px tự chọn. Không crash.` Ảnh phân giải lớn để ở TC phát sinh, không nhét vào case này. |
| 3 | 🟡 Major | AISV_55 | EP | Cùng hành vi AISV_31: prompt trống rồi Gửi. Expected viết «Cùng kỳ vọng AISV_31». Blueprint đã ghi `=AISV_31`. R-13: case nằm trọn trong case khác thì xóa. | Xóa AISV_55 khỏi `groups` và `flat`. Không đánh lại ID. Nhóm `UC-06 › [EP] Validation trước Gửi` thay bằng một dòng trỏ: `Không có case riêng — cùng hành vi AISV_31 (R-13).` File câu hỏi Q5: ảnh hưởng còn AISV_31 và AISV_32. |
| 4 | 🟡 Major | AISV_65 | EG | Một case «3s hoặc 10s», cho phép dùng lại evidence AISV_25/26. Không đo thêm gì so với hai case kia. Chọn một trong hai mức thì mức còn lại không được đo tại case này. | Xóa AISV_65. Nhóm `UC-06 › [EG] Output conformance` ghi: `Thời lượng đầu ra — trỏ AISV_25 (3 giây) và AISV_26 (10 giây). Không gửi thêm job.` |
| 5 | 🟡 Major | AISV_66 | EG | «16:9 hoặc 9:16», trỏ evidence AISV_17/18. Cùng phép đo tỉ lệ khung, tốn thêm một lần tạo video. | Xóa AISV_66. Cùng nhóm output ghi: `Tỉ lệ đầu ra — trỏ AISV_17 (16:9) và AISV_18 (9:16). Không gửi thêm job.` |
| 6 | 🟡 Major | AISV_56, AISV_57 | EG | AISV_57 (bấm lúc đang loading) nằm trong hành vi chống trùng của AISV_56 (R-21, R-13). Hai case cùng đếm request tạo, cùng trừ quota, cùng Failed một lỗi. AISV_56 còn chữ «ideally». | Giữ AISV_56. Xóa AISV_57, nhóm chống trùng ghi `trỏ AISV_56`. AISV_56 `testData`: `Prompt «QA-AUTOTEST AISV_56 <RUN_ID> cảnh biển không chữ». Thời lượng 3 giây. Network Preserve log bật trước bước Gửi (R-17).` `steps`: 1. Mở DevTools → Network, tick Preserve log. 2. Nhập prompt, đặt 3 giây. 3. Bấm Gửi 5 lần ngay khi nút còn bấm được. 4. Trong lúc loading, bấm Gửi thêm 3 lần. 5. Đếm request tạo video và số job mới. 6. Evidence. `expectedResult`: `Đúng một request tạo video hoặc một job. Các lần bấm sau không tạo thêm request. Nút Gửi disable hoặc bỏ qua click trong lúc loading. Từ hai job hoặc hai request trở lên → Failed chống trùng.` |
| 7 | 🟡 Major | AISV_01, 04, 12, 16, 19, 24, 27, 33, 34, 35, 38, 45, 46, 47, 48, 49, 50, 53, 67, 68, 69, 72, 73, 74, 76, 81 | CL / EG | Cột coverage = `Functional`. `tc-format.md` chỉ cho 12 nhóm engine §5 hoặc `Output conformance`. `Functional` không nằm trong danh sách nên dashboard phủ bỏ sót các case này. | Đổi đúng một trường `coverage` (áp ở `groups` và `flat`): AISV_04, AISV_16, AISV_74 → `State transition`. AISV_27, AISV_35 → `Combination`. Các ID còn lại trong dòng này → `Positive`. Không đổi các case đang ghi `Positive` (cùng nghĩa với «Positive variation» của engine; file này đã dùng `Positive`). |
| 8 | 🟡 Major | AISV_17, AISV_18, AISV_25, AISV_26 | EG | «Dung sai nhỏ», «lệch nhiều», «≈ 16:9» là ngưỡng tester tự chọn (K-01). Spec không có dung sai encode. | AISV_17 `expectedResult`: `Đo width và height, ghi tỉ lệ số. Chọn 16:9 mà khung dọc (height > width) → Failed. Mọi chênh khác so với 16/9: ghi số đo, không Pass và không Fail. Không có video hoặc UI «Tạo video không thành công» → Blocked, chưa đo được đầu ra.` AISV_18: cùng câu, đổi «chọn 9:16 mà khung ngang (width > height) → Failed». AISV_25 `expectedResult`: `Ghi số giây đo được trên player hoặc metadata. Chọn 3 giây mà thời lượng gần mức 10 giây → Failed. Mọi chênh khác: ghi số, không Pass và không Fail. Không có video → Blocked.` AISV_26: cùng câu, «chọn 10 giây mà thời lượng gần mức 3 giây → Failed». |
| 9 | 🟡 Major | AISV_17, 18, 25, 26, 64, 70, 77 | EG | L-04 làm hỏng thao tác tạo. Các case này đo đầu ra, lịch sử, hoặc quota sau khi đã có video. Expected đang ghi Failed khi tạo thất bại → hàng loạt Failed cùng một bug (R-71). Case kiểm chính việc tạo là AISV_10, AISV_11, AISV_58. | Thêm vào cuối `expectedResult` của AISV_17, 18, 25, 26, 64, 70, 77 (nếu #8 đã viết lại 17/18/25/26 thì câu Blocked trong #8 là đủ, không thêm Failed): `Nếu UI hiện «Tạo video không thành công» (L-04): Blocked — chưa đo được vế của case này. Không Failed. Failed gắn L-04 chỉ ở AISV_10, AISV_11 và AISV_58.` AISV_54 giữ nguyên: case đó chấm tiếp nhận và loading, được phép kết thúc bằng thông báo lỗi. |
| 10 | 🟡 Major | AISV_10, AISV_64 | EG | AISV_10 dùng prompt «Nền xanh trơn, không chữ, không người» — đúng câu tái hiện L-04 trong `BUG-LIST.md`. Happy path chế độ dính bug prompt, không tách được «chế độ hỏng» và «prompt đã biết fail» (bài học AIST_04 / AIST_04b). Thời lượng «mặc định hoặc 5s» không tái hiện được (Q4 còn mở). AISV_64 dùng lại câu L-04 và vẫn Failed «lệch hoàn toàn» dù blueprint cấm Pass/Fail thẩm mỹ. | AISV_10 `testData`: `Tạo mới trong case. Prompt: «QA-AUTOTEST AISV_10 <RUN_ID> cảnh đồng lúa buổi sáng, không hiển thị chữ, không người». Không dùng câu tái hiện L-04. Ảnh JPG tham chiếu. Chế độ ảnh tham chiếu. Tỉ lệ Tự động. Thời lượng 3 giây.` `expectedResult`: `Player hiển thị video. Quan sát có bám ảnh tham chiếu, không chấm thẩm mỹ. UI «Tạo video không thành công» → Failed happy path, gắn L-04. Không đo tỉ lệ hay thời lượng tại case này.` AISV_64 `testData`: `Prompt: «QA-AUTOTEST AISV_64 <RUN_ID> nền xanh lá trơn, không chữ, không người». Không dùng câu tái hiện L-04.` `expectedResult`: `Chụp khung hình và ghi mô tả quan sát. Không chấm Pass hay Fail thẩm mỹ. Không có video hoặc L-04 → Blocked, chưa đo nội dung. Sàn: không crash, không stack trace trên UI.` |
| 11 | 🟡 Major | AISV_02, AISV_03, AISV_13 | EP | R-46: case hợp lệ đi từ trạng thái ngược. AISV_13 bấm «Tự động» trong khi blueprint ghi mặc định quan sát là Tự động → click không đổi gì vẫn Pass. AISV_02 và AISV_03 bấm đúng chế độ có thể đang active (Q1 chưa chốt). | AISV_02 `steps`: 1. Chọn «Dùng ảnh đầu – cuối». 2. Click «Dùng ảnh tham chiếu». 3. Quan sát active, hướng dẫn, slot. 4. Evidence. `expectedResult`: `Sau bước 2, «Dùng ảnh tham chiếu» active và chế độ kia không active. Hướng dẫn hoặc slot là một vùng ảnh tham chiếu, không phải hai slot đầu–cuối. Active sau bước 2 giống hệt sau bước 1 → Failed.` AISV_03 `steps`: 1. Chọn «Dùng ảnh tham chiếu». 2. Click «Dùng ảnh đầu – cuối». 3. Quan sát active và hai slot. 4. Evidence. `expectedResult`: `Sau bước 2, «Dùng ảnh đầu – cuối» active. UI có slot ảnh đầu và slot ảnh cuối. Active không đổi so với bước 1 → Failed.` AISV_13 `steps`: 1. Chọn «16:9». 2. Click «Tự động». 3. Quan sát nhóm tỉ lệ. 4. Evidence. `expectedResult`: `«Tự động» active; 16:9 và 9:16 không active. Trạng thái sau bước 2 không đổi so với sau bước 1 → Failed.` |
| 12 | 🟡 Major | AISV_07, AISV_08, AISV_09, AISV_31, AISV_32 | EG / EP | Expected có vế «có request tạo hay không» nhưng tiên quyết không mở Network trước khi Gửi. Mở Network sau click thì «không thấy request» luôn đạt (R-17, E-01). | Thêm vào `prerequisites` của cả năm case: `- Mở DevTools → Network, tick Preserve log, trước bước Gửi (R-17).` Thêm vào `expectedResult`: `Network: không có request tạo video khi UI chặn. Có request thì ghi method, URL và status, không bỏ qua vế này.` AISV_55 không sửa nếu đã xóa theo #3. |
| 13 | 🟡 Major | AISV_07, AISV_08 | EG | AISV_07 expected chấm «không trừ lượt» nhưng không có bước ghi quota trước/sau (R-45). AISV_08 cùng kiểu thiếu ảnh mà không có vế quota, hai case lệch nhau. | Thêm bước cho cả hai, trước khi Gửi: `Ghi số «Còn lại hôm nay» và «tháng này».` Sau Gửi: `Đọc lại hai số.` `expectedResult` dùng chung, AISV_07 nói «thiếu ảnh cuối», AISV_08 nói «thiếu ảnh đầu»: `Không tạo video thành công. Có thông báo thì chép nguyên văn. Quota không đổi so với số đã ghi. Quota giảm → ghi delta, gắn Q16, không Pass vế hạn mức. Không mở Network sau khi đã Gửi.` |
| 14 | 🟡 Major | AISV_22, AISV_23 | EP | «Đúng 5 giây (hoặc mức gần nhất nếu step không liên tục)» cho phép mọi số gần 5 đều Pass. | AISV_22 `expectedResult`: `Nhãn thời lượng đúng 5 giây theo chữ trên UI (ví dụ «5 giây» hoặc «5s»). Số khác 5 → không Pass. Thanh không có mốc 5 → Blocked, ghi các mốc thật sự bấm được, không tự đổi sang mốc khác.` AISV_23: cùng câu với 7 giây. |
| 15 | 🟡 Major | AISV_12 | CL | «Đúng theo thiết kế (thường «Tự động»)» không falsify được. Kịch bản chỉ liệt kê ba lựa chọn, không khóa giá trị đang active. | `expectedResult`: `Đúng một tỉ lệ active. Ghi nguyên văn nhãn đang active. Active là «Tự động» → đạt vế mặc định theo quan sát blueprint. Active khác → chép nguyên văn, không Failed, không mở mã câu hỏi mới. Hai lựa chọn cùng active → Failed.` |
| 16 | 🟡 Major | AISV_30 | EP | Một case vừa emoji vừa `@#$%^&*() <>`. R-36: emoji 4 byte che kết quả phần ký tự còn lại. Ghi chú «tách nếu lỗi» là tách sau khi đã chạy lẫn. | AISV_30 `testData`: `«Cảnh biển — QA-AUTOTEST AISV_30 @#$%^&*() <>». Không emoji.` `expectedResult`: `Không crash UI. Chuỗi ký tự đặc biệt còn trong ô prompt. Không chấm emoji tại case này.` Case emoji: xem TC phát sinh AISV_84, không đánh lại ID hiện có. |
| 17 | 🟡 Major | AISV_41 | EP | Test data «.txt (hoặc .pdf)» — tester chọn một, định dạng kia không được đo (R-51). Blueprint liệt kê .exe/.txt/.pdf trong một lá; lá đã duyệt một đại diện, nhưng chữ «hoặc» làm case không tái hiện. | `testData`: `Một file QA-AUTOTEST-not-image.txt, nội dung «không phải ảnh». Không gửi .pdf hay .exe trong case này.` `steps`: 1. Upload đúng file .txt đó. 2. Đọc thông báo và slot. 3. Evidence. `expectedResult`: `Có thông báo thì chép nguyên văn. Slot không hiện preview ảnh. Không crash.` |
| 18 | 🟡 Major | AISV_44 | EG | «0 byte hoặc header hỏng» là hai cách hỏng khác nhau trong một case (R-51). | `testData`: `Một file QA-AUTOTEST-empty.jpg, dung lượng 0 byte. Không dùng file header hỏng trong case này.` `steps`: 1. Upload đúng file 0 byte. 2. Đọc thông báo và slot. 3. Evidence. `expectedResult`: `Có thông báo thì chép nguyên văn. Slot không coi đây là ảnh hợp lệ. Không crash.` File header hỏng: TC phát sinh AISV_85. |
| 19 | 🟡 Major | AISV_47 | CL | Expected nói «không giữ nhầm ảnh cũ khi gửi sau này» trong khi các bước không bấm Gửi (R-45). | `expectedResult`: `Preview của slot chỉ còn ảnh mới, không còn thumbnail ảnh cũ. Case này không bấm Gửi và không kết luận ảnh nào được gửi lên server.` |
| 20 | 🟡 Major | AISV_67 | CL | «Play/pause hoạt động; video chạy được» không chỉ ra cách đo. | `expectedResult`: `Sau Play, currentTime của player tăng. Sau Pause, currentTime ngừng tăng. Không mất hình. Không có video trên UI → Blocked, không Failed player.` |
| 21 | 🟡 Major | AISV_59, AISV_60, AISV_78 | EG | AISV_59 và AISV_78 cần lỗi hệ thống nhưng không có cách gây lỗi ngoài «chờ L-04». Video tạo thành công thì không có nhánh Blocked → dễ Failed oan (R-03). AISV_60 expected là phép hoặc («gửi lại hoặc cho chỉnh»), lệch thì chỉ «chép nguyên văn». AISV_78 còn câu meta «đúng P1 bạn nêu». | AISV_59 `expectedResult`: `Nếu ra màn lỗi hệ thống (kể cả chữ L-04): chép nguyên văn thông báo; không stack trace trên UI; ghi có hoặc không nút «Thử lại». Nếu video tạo thành công và không có cách chủ động gây lỗi hệ thống → Blocked, không Failed.` AISV_60 `prerequisites` thêm: `Đang thấy nút «Thử lại». Không thấy nút → Blocked, không Failed.` `expectedResult`: `Preserve log đã bật trước khi bấm. Sau «Thử lại»: UI vào loading hoặc có thêm đúng một request tạo. Nút bấm không đổi trạng thái → Failed. Job sau đó vẫn lỗi L-04 → ghi nhận, không Failed case này chỉ vì video chưa tạo được.` AISV_78 `expectedResult`: `[PENDING Q16] Ghi quota trước và sau một lần tạo thất bại hệ thống. Không dùng lỗi validation (prompt trống, thiếu ảnh). Chưa chốt rule → chỉ ghi delta, không Pass và không Fail phần số. Không gây được thất bại hệ thống → Blocked.` |
| 22 | 🟡 Major | AISV_35 | CL | «Giữ nguyên trừ khi thiết kế quy định xóa» và «không mất ngoài dự kiến» — case nào cũng diễn giải được là Pass (R-07). Q2 đang mở. | `expectedResult`: `[PENDING Q2] Chép nguyên văn prompt sau khi đổi chế độ: giữ từng ký tự, bị xóa, hoặc bị sửa. Không Failed cứng phần giữ hay xóa đến khi Q2 chốt. Không crash.` |
| 23 | 🟡 Major | AISV_71, AISV_75 | EG | Cả hai cùng Failed nếu còn L-11 (thumbnail hỏng + Alt = prompt). R-71: chỉ case kiểm chính lỗi đó Failed gắn bug. AISV_75 chạy được trên thẻ có sẵn, không tốn lượt tạo — không xóa. AISV_71 cần giữ vế «video vừa tạo có trên hub». | AISV_71 `expectedResult`: `Trong «Đã tạo gần đây» có thẻ video vừa tạo (nhận bằng chuỗi prompt QA-AUTOTEST AISV_71 <RUN_ID> hoặc ID đã ghi). Không thấy thẻ → Failed vế lịch sử hub. Không chấm thumbnail và Alt tại case này.` AISV_75 giữ expected L-11: `Không hiện icon ảnh lỗi; không lộ Alt bằng cả prompt. Đúng triệu chứng L-11 → Failed gắn L-11. Không có thẻ Video → Blocked.` AISV_71 `testData` phải chứa `QA-AUTOTEST AISV_71 <RUN_ID>` trong prompt của video vừa tạo. |
| 24 | 🟡 Major | AISV_07, 08, 09, 10, 11, 17, 18, 25, 26, 54, 58, 62, 63, 64, 70, 74, 77, 82 | EG / CL | Case có bước Gửi không gắn chuỗi `QA-AUTOTEST <MÃ> <RUN_ID>` (R-49, R-54). «QA-AUTOTEST» trần hoặc prompt tự do không tìm lại được trên lịch sử và không đối chứng khi dọn. `<RUN_ID>` = `yyyyMMddHHmm`, đứng ngay sau mã. | Với mỗi ID, `testData` có một dòng prompt (hoặc câu nhận diện) đúng dạng `QA-AUTOTEST AISV_xx <RUN_ID>` cộng nội dung cảnh. Mẫu: AISV_11 `«QA-AUTOTEST AISV_11 <RUN_ID> chuyển từ cảnh sáng sang cảnh tối, không chữ»`; AISV_17 `«QA-AUTOTEST AISV_17 <RUN_ID> nền xám trơn, không chữ»`; AISV_18 đổi mã 18; AISV_25 `«QA-AUTOTEST AISV_25 <RUN_ID> cảnh biển lặng, không chữ»` và duration 3 giây; AISV_26 mã 26, duration 10 giây; AISV_54 và AISV_58 `«QA-AUTOTEST AISV_xx <RUN_ID> cảnh trời quang, không chữ»`, duration 3 giây; AISV_70 và AISV_74 và AISV_77 và AISV_82 thay `xx` bằng đúng mã case. AISV_10 và AISV_64 lấy prompt ở #10, không viết đè. `afterCase` thêm: `Tìm trong lịch sử đúng chuỗi «QA-AUTOTEST AISV_xx <RUN_ID>». Chưa có nút xóa video trên màn này → ghi ID, không xóa nhầm bản ghi khác. Có nút xóa mà sau khi xóa vẫn còn dòng → CLEANUP_FAILED.` |
| 25 | 🟢 Minor | AISV_36 | EG | Bước 3 «(Tuỳ chọn) Gửi nếu còn quota» — gửi hay không tùy tester, case không còn một đường chạy. | Xóa bước Gửi. `steps`: 1. Dán `<script>document.title='XSS'</script> cảnh biển` vào ô prompt. 2. Đọc `document.title` và nhìn UI. 3. Evidence. `expectedResult` giữ nguyên câu ASSUMPTION hiện có (không crash, title không thành `XSS`, có thực thi script → Failed, không gắn lane security). |
| 26 | 🟢 Minor | AISV_37 | EG | Coverage `Boundary` trong khi MAX chưa có (Q6). ~2000 ký tự là thăm dò, expected đã PENDING — tag EG đúng, nhãn coverage thì không. | `coverage`: Negative. Giữ technique EG, giữ `[PENDING Q6]`, không thêm số max giả. |
| 27 | 🟢 Minor | AISV_52 | CL | «Cho phép sai STT nhỏ» là ngưỡng không có trong spec. | `expectedResult`: `Ô prompt có chữ sau khi nói câu «cảnh biển buổi sáng không chữ». Chép nguyên văn chữ nhận được. Ô vẫn trống sau khi đã nói và đã dừng ghi → Failed. Không nghe được hoặc trình duyệt không cấp mic → Blocked. Không Fail vì lệch vài từ so với câu đã nói.` |
| 28 | 🟢 Minor | AISV_69 | CL | «Mở danh sách lịch sử tạo video (hoặc lịch sử media liên quan)» — vế sau làm panel sai cũng Pass. | `expectedResult`: `Mở danh sách lịch sử trên màn Tạo video. Danh sách không mở, hoặc mở 404, hoặc crash → Failed. Panel mở nhưng không thấy mục video nào và tài khoản vốn đã có video → ghi nhận, không Pass vế «đúng lịch sử video».` |
| 29 | 🟢 Minor | AISV_77 | EG | «Thường −1» gợi ý một rule Q16 chưa chốt, trong khi câu sau bảo không đoán Pass. | `expectedResult`: `[PENDING Q16] Ghi quota hôm nay và tháng này trước và sau một lần tạo thành công. Ghi delta. Số tăng sau khi tạo thành công → Failed. Chưa chốt rule → không Pass và không Fail chỉ vì delta khác 1. Không tạo được video (L-04) → Blocked, chưa đo quota thành công.` |

## Đối chiếu blueprint

| Nhánh blueprint | TC | Trạng thái |
|---|---|---|
| UC-01 CL mặc định → AISV_01 | AISV_01 | Khớp. PENDING Q1 đúng. |
| UC-01 EP hai chế độ → 02, 03 | AISV_02, 03 | Có case. #11 sửa bước đi từ chế độ kia. |
| UC-01 CL chuyển liên tục → 04 | AISV_04 | Khớp. |
| UC-01 DT đổi chế độ khi đã có ảnh → 05, 06 | AISV_05, 06 | Khớp. PENDING Q2 đúng. |
| UC-01 EG thiếu ảnh đầu/cuối/không ảnh → 07, 08, 09 | AISV_07–09 | Khớp lá. #12, #13 sửa cách đo. |
| UC-01 EG happy path chế độ → 10, 11 | AISV_10, 11 | Có case. #10 đổi prompt AISV_10 ra khỏi câu L-04. |
| UC-02 mặc định / EP / loại trừ / output → 12–18 | AISV_12–18 | Khớp. #8, #15 siết expected. |
| UC-03 mặc định, BVA 3s và 10s, EP 5s/7s, kéo, output, giữ prompt → 19–27 | AISV_19–27 | Khớp. Biên 3 và 10 lấy từ kịch bản «3s / 10s», có bước kéo vượt — không flag BVA giả. |
| UC-04 prompt 28–37; BVA MAX ⚠0 | AISV_28–37, không có case max | Khớp. ⚠0 không bị sinh. |
| UC-05 upload/tool 38–53 | AISV_38–53 | Khớp 16 lá (header blueprint ghi 18 — lệch số cộng, không thiếu lá). |
| UC-06 54–68, gồm trỏ MODE sang 10/11 | AISV_54–68 | Đủ ID. #3 #4 #5 #6 đề xuất xóa 55, 65, 66, 57 vì trùng, không phải vì thiếu lá. |
| UC-07 69–75 | AISV_69–75 | Khớp 7 lá (header blueprint ghi 8). |
| UC-08 76–80 | AISV_76–80 | Khớp 5 lá (header blueprint ghi 6). |
| UC-09 81–83; BVA ~5 phút ⚠0 | AISV_81–83, không có case 5 phút | Khớp. ⚠0 không bị sinh. |
| Charter ET-AISV-01, ET-AISV-02 | File charter riêng | Không nằm trong draft JSON — đúng, không đếm vào 83 case. |
| Nhóm 1 hub, tạo ảnh/nhạc, lane security | Không có trong draft | Đúng ngoài phạm vi. |

### Bảng happy path (blueprint) so với case

| Dòng blueprint | Case | Đo đúng việc của dòng? |
|---|---|---|
| UC-01 tham chiếu + ảnh + prompt VI | AISV_10 | Có tạo ở chế độ tham chiếu. Prompt hiện tại trùng câu L-04 và thời lượng không cố định — #10. |
| UC-01 đầu–cuối + 2 ảnh | AISV_11 | Có. Prompt còn chung — #24 gắn chuỗi nhận diện. |
| UC-02 16:9 / 9:16 | AISV_17, AISV_18 | Có đo khung. Dung sai chưa có số — #8. |
| UC-03 3s / 10s | AISV_25, AISV_26 | Có đo duration. #8. AISV_65 không được tính thêm cho dòng này. |
| UC-04 prompt hợp lệ → Gửi tiếp nhận | AISV_54, AISV_58 | Tách đúng: 54 = tiếp nhận/loading (được kết thúc bằng lỗi); 58 = có player. Không gộp. |
| UC-05 JPG/PNG slot | AISV_39, 40, 45, 46 | Khớp. |
| UC-06 thành công + play | AISV_58, AISV_67 | Có. #20 làm 67 đo được currentTime. |
| UC-07 lịch sử + hub | AISV_70, AISV_71 | Có. #23 tách vế L-11 sang AISV_75. |
| UC-08 còn lượt → tạo | AISV_76, AISV_77 | Có. 76 PENDING Q15 đúng. 77 bỏ «thường −1» (#29). |
| UC-09 cảnh tiếp theo | AISV_82 | Có, PENDING Q18 đúng. |

### Ma trận control — Default / Valid / Invalid

| Control | Mặc định | Hợp lệ | Không hợp lệ | Biên |
|---|---|---|---|---|
| Chế độ tạo | AISV_01 PENDING Q1 | AISV_02, 03 (sửa #11) | AISV_07, 08, 09 | — |
| Tỉ lệ | AISV_12 (sửa #15) | AISV_13–15 | Không có lá invalid — đúng ma trận (loại trừ nằm ở AISV_16) | — |
| Thời lượng | AISV_19 PENDING Q4 | AISV_22, 23 (sửa #14) | — | AISV_20 min 3s, AISV_21 max 10s — giữ BVA |
| Prompt | Ma trận để «–» | AISV_28, 29 | AISV_31, 32, 36 | AISV_37 PENDING Q6, không BVA |
| Upload | — | AISV_39, 40 | AISV_41, 44 (sửa #17, #18) | AISV_42, 43 bỏ tag BVA (#1, #2) |
| Nút Gửi | — | AISV_54, 58 | AISV_31 (sau khi xóa 55), AISV_56 (sau khi xóa 57) | — |
| Đũa thần / mic | — | AISV_49, 50, 52 | AISV_51 | — |
| Lịch sử / hub | — | AISV_69, 70 | AISV_75 (L-11) | — |
| Quota | AISV_76 | AISV_77 | AISV_78, 79 | — |
| Cảnh tiếp theo | — | AISV_82 PENDING Q18 | — | ⚠0 Q18, không sinh |

## Thiếu so với blueprint

Không thiếu lá đã gán ID. Các header đếm «18 / 8 / 6 / 4 TC» trên blueprint lệch so với số lá có ID; draft sinh đúng từng ID AISV_01–83.

Không sinh, và không được sinh ở lượt này:

- BVA độ dài prompt max−1 / max / max+1 (⚠0, Q6).
- BVA tổng thời lượng cảnh tiếp theo ~5 phút (⚠0, Q18).
- BVA dung lượng và px dưới dạng chấm đạt/không đạt (Q8, Q9) — case ghi nhận được giữ sau #1 và #2, không bịa mốc.

Không có case nằm ngoài cây đã duyệt.

## TC phát sinh (chưa thêm vào draft)

Không đánh lại AISV_01–83 (R-64). Nếu QA chọn thêm, nối cuối.

### AISV_84 · Prompt chỉ emoji

- Lý do: R-36, tách khỏi AISV_30 (#16).
- Priority P1 · technique EP · coverage Positive.
- `testData`: `«Cảnh biển 🌊✨»`
- `steps`: 1. Nhập đúng chuỗi trên vào ô prompt. 2. Quan sát ô và UI. 3. Evidence.
- `expectedResult`: `Không crash. Emoji còn trong ô, hoặc hệ thống từ chối và có thông báo (chép nguyên văn). Lỗi hiển thị hoặc mất cả emoji → Failed riêng case này.`

### AISV_85 · Ảnh đuôi jpg nhưng header hỏng

- Lý do: tách khỏi AISV_44 (#18).
- Priority P1 · technique EG · coverage Negative.
- `testData`: `File QA-AUTOTEST-bad-header.jpg: đổi đuôi hoặc cắt header, dung lượng khác 0.`
- `steps`: 1. Upload file đó. 2. Đọc thông báo và slot. 3. Evidence.
- `expectedResult`: `Có thông báo thì chép nguyên văn. Slot không hiện preview ảnh hợp lệ. Không crash.`

### AISV_86 · Đính kèm video mp4 làm tham chiếu

- Lý do: dump UI 2026-11-10 (`results/ai-rest-recheck-2026-11-10T09-13-24/RECHECK.md`) có câu «Đính kèm ảnh (jpg, png) hoặc video mp4 làm tham chiếu». Blueprint đã duyệt không có lá mp4 — đây là đề xuất, không phải case thiếu so với blueprint.
- Priority P1 · technique EP · coverage Positive · PENDING nếu UI không còn câu mp4 thì Blocked.
- `testData`: `Một file MP4 ngắn, tên QA-AUTOTEST-ref.mp4. Chế độ ảnh tham chiếu.`
- `steps`: 1. Chọn chế độ tham chiếu. 2. Đính kèm file mp4. 3. Quan sát slot. 4. Evidence.
- `expectedResult`: `Nếu UI còn cho phép mp4: slot nhận file, có dấu hiệu đã gắn. Nếu UI từ chối: chép nguyên văn, không Failed «thiếu hỗ trợ mp4» cho đến khi PO xác nhận câu chữ trên UI.`

## Chỗ hở còn treo

- Q1–Q18 (đề xuất sổ Q-LUM-35 … Q-LUM-52) giữ nguyên. Không chốt hộ trong expected.
- L-04 và L-11 còn trong `BUG-LIST.md`. Sau #9 và #23, Failed gắn bug chỉ ở AISV_10, AISV_11, AISV_58 (L-04) và AISV_75 (L-11).
- AISV_61 giữ ASSUMPTION. Không đổi thành Pass/Fail cứng.
- Màn này không mô tả nút xóa video. `afterCase` hiện chỉ «ghi nhận ID». #24 bổ sung điều kiện CLEANUP_FAILED khi có nút xóa. Chưa có nút thì không bịa bước xóa.
- Evidence L-04 (2026-11-10) thấy hạn mức kiểu 10 lượt/ngày. Nhiều case P0 đều Gửi thật. Sau khi xóa AISV_55, 57, 65, 66 vẫn còn nhiều job. Nên xếp thứ tự: case không Gửi trước; case đo output dùng đúng một video cho một cấu hình (R-22), ghi «đã chạy AISV_xx» ở tiên quyết của case chỉ đọc lại.
- Tỉ lệ mặc định không có câu hỏi riêng. #15 cố ý không mở mã Q mới: ghi nhận nhãn active, chỉ Failed khi hai lựa chọn cùng active.
- Chưa đăng nhập mở thẳng URL: ngoài blueprint (đã có hướng AIST). Không tính là case thiếu của draft này.

## Không đưa vào danh sách issue

- Tiếng Việt không dấu: không thấy. Không có một Critical format toàn file.
- AISV_20, AISV_21: mốc 3 giây và 10 giây có trong kịch bản («3s / 10s») và có bước kéo vượt min/max.
- AISV_61: ASSUMPTION theo R-03/R-21, đúng yêu cầu review.
- Nhánh ⚠0 (prompt MAX, cảnh ~5 phút): không sinh case — đúng.
- Priority P0–P3: đúng R-08, không đòi High/Medium/Low.
- AISV_54 và AISV_58: không trùng. 54 chấm tiếp nhận; 58 chấm có video.
- `flat` trùng ID với `groups`: cấu trúc xuất, không phải case chạy hai lần. Sửa nội dung phải sửa cả hai nơi cho khớp.

## Thông báo kết thúc

**[Jordan] Hoàn thành review.** Bộ TC đạt **6/10**. Có **2 Critical**, **22 Major**, **5 Minor**. Ưu tiên cao nhất: bỏ BVA giả ở AISV_42 và AISV_43; gộp AISV_55 vào AISV_31, AISV_65 vào AISV_25/26, AISV_66 vào AISV_17/18, AISV_57 vào AISV_56. Báo cáo: `projects/Lumina/testcases/ai-studio-tao-video/review_jordan_ai-studio-tao-video_20261116.md`.
