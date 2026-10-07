# Báo cáo lượt chạy — INT-02 phân quyền, 74 case «chưa đo được»

## Dấu vân tay môi trường (`E-02`)

| Mục | Giá trị |
|---|---|
| URL đã bắn vào | `https://ubmattran-caobang.ddns.net` (UAT) |
| Commit kho test | `1e263cb` |
| Thời điểm | 2026-10-06 10:34:20Z → 10:36:34Z (lượt dùng số: `ket-qua-1034Z.json`) |
| Tài khoản (alias) | `QA-AUTOTEST-ban-tinh`, `QA-AT-mttq-tinh`, `QA-AT-mttq-xa-a`, `QA-AT-hdnd-tinh`, `QA-AT-hdnd-xa-a`, `QA-AT-ubnd-tinh`, `QA-AT-ubnd-xa-a`, `QA-AT-songanh`, `QA-AT-so-congthuong`, `QA-AT-viewer-dv`, `QA-AT-viewer-tinh`; admin_A chỉ đọc lại hồ sơ, xoá mềm hồ sơ QA, trả cờ công khai, ghi sẵn kết quả cho case 211/227/243 |
| Script | `testcases/int-02/chay-chua-do-20261006.mjs` |

## Vì sao 74 case này trước đây chưa đo được

Lỗi ở phía QA, không phải sản phẩm:
- `QA-AT-hdnd-xa-a`, `QA-AT-ubnd-xa-a`, `QA-AT-viewer-dv` không còn thuộc đơn vị nào → không bao giờ giữ được hồ sơ.
- `QA-AUTOTEST-ban-tinh` không đăng nhập được → hồ sơ không qua được bước Ban (B1).
- Script cũ không đẩy được hồ sơ qua bước Ban.

Đã sửa 06/10: gán lại đơn vị theo `automation/tai-khoan/tai-khoan.json` và đặt lại mật khẩu cho 4 tài khoản QA trên (`fixture-accounts-all.js --dat-mk --chi=…`, kết quả `automation/phanquyen/results/fixture-accounts-2026-10-06.json`). Không đụng tài khoản cán bộ thật, không đổi mật khẩu admin.

## Cách đo

Mỗi case dùng đúng tài khoản của vai cần đo để gửi request mà UI gửi. Admin đọc lại hồ sơ ngay trước và ngay sau thao tác, so các trường liên quan (đơn vị giữ, bước, quy trình, công khai, kết quả, file, phần việc, cập nhật). Cờ UI (`availableActions`, `availableHandoffs`, `can*`) đọc bằng phiên của vai đó.
- **Allow:** Passed khi request 2xx **và** admin đọc lại thấy hồ sơ đổi đúng.
- **Deny:** Failed khi admin đọc lại thấy hồ sơ bị đổi, bất kể HTTP trả gì.
- Case chuyển quy trình của đơn vị đang giữ đo trên hồ sơ phụ riêng.
- Công khai bị bật trong lúc đo được admin trả về `false` ngay.

**Self-test (`E-01a`), đạt cả 3 mục:**
- Đọc được đơn vị giữ và bước.
- Đối chứng âm: Viewer tỉnh đổi công khai bị 403, hồ sơ không đổi.
- Đối chứng dương: Ban tỉnh chuyển bước làm đổi đơn vị giữ.

**Vệ sinh dữ liệu (`E-01b`):** không có hai case liên tiếp trùng bằng chứng, không có case đã đo mà thiếu bằng chứng.

## Các lượt trong ngày (`E-04`)

| File | Trạng thái | Lý do |
|---|---|---|
| `ket-qua-1028Z.json` | **INVALIDATED** — cấm trích số | Bằng chứng 113/119 trùng byte (chuỗi không ghi tài khoản đọc). Cùng lượt lộ thêm 3 lỗi script: chuyển quy trình không gửi ghi chú, «sửa kết quả đơn vị khác» chưa có kết quả sẵn, 263 tìm phần việc phối hợp sai cách |
| `ket-qua-1032Z.json` | Không dùng số | Sau khi sửa ghi chú, case 176 chuyển quy trình thật hồ sơ tỉnh T1 sang quy trình xã → 37 case tỉnh phía sau Blocked do script |
| `ket-qua-1034Z.json` | **Sạch — dùng số này** | — |

## Kết quả (`ket-qua-1034Z.json`)

**Passed 58 · Failed 10 · Blocked 6.** Đã ghi lên sheet «phân quyền». Sau khi ghi, đọc lại 74 dòng: khớp file 74/74. Sheet sau ghi: Passed 221 · Failed 15 · Blocked 74.

> Lệnh ghi sheet in «Sheet trước: Pass 181 · Fail 10 · Blocked 119», lệch với số README 163/5/142. Số sau ghi khớp đúng phép cộng từ 163/5/142, và 74 dòng đọc lại khớp file — nguyên nhân dòng «trước» chưa rõ, không ảnh hưởng dữ liệu đã ghi.

### Failed — chờ phân loại (`E-05`, chưa phải bug, chưa log ADO)

| Case | Vai | Kỳ vọng | Đo được | Nhãn đề xuất |
|---|---|---|---|---|
| INT02_169, 185, 201, 217, 233 | HĐND tỉnh, HĐND xã, UBND tỉnh, UBND xã, Sở — sau khi đã chuyển hồ sơ đi | Deny cập nhật tiến độ | `PUT petition-assignment/progress` trả 200 trên phần việc đã `SEALED` (canUpdateProgress=false); admin đọc lại thấy nội dung phần việc và lịch sử cập nhật đổi | Application Bug (nghi) — cùng hành vi ở cả 5 vai |
| INT02_252 | Viewer đơn vị | Deny cập nhật tiến độ | DTO trả `canStart=true` cho Viewer; start + progress đều 200, phần việc chuyển DOING | Application Bug (nghi) |
| INT02_253 | Viewer đơn vị | Deny công khai | `canManagePublicVisibility=false` nhưng `set-visibility-public` trả 200, hồ sơ đổi công khai (đã trả về false) | Application Bug (nghi) |
| INT02_227, 243 | UBND xã B4, Sở B5 đang giữ | Deny sửa kết quả của đơn vị khác | Admin ghi kết quả trước; đơn vị đang giữ ghi đè được (200) | Requirement Unclear — hồ sơ chỉ có một ô kết quả, xem Q-MTTQ-163 |
| INT02_135 | MTTQ xã | Allow tạo hồ sơ cho xã khác | Form tạo chỉ có 1 địa bàn (Xã Đình Phong) | Application Bug hoặc Requirement Unclear (R-14 khác R-09) — cần QA xét |

### Blocked

| Case | Lý do |
|---|---|
| INT02_146, 162, 178, 194, 210 | Kỳ vọng Allow nhập kết quả; hệ thống chỉ cho nhập ở bước cuối (UBND xã B4, Sở B5), các bước khác 403 «không ở bước phù hợp», `canWritePetitionResult=false`. Chờ BA `Q-MTTQ-162` |
| INT02_240 | Sở ở B5 không có mã chuyển quy trình. Chờ BA `Q-MTTQ-161` |

### Giới hạn của phép đo

- **211 (UBND tỉnh, Deny sửa kết quả đơn vị khác) Passed** vì bị chặn theo bước (403 «không ở bước phù hợp»), không phải vì kiểm chủ sở hữu kết quả.
- **241 và 254 (Deny) Passed** vì vai không có control nào để thao tác: `availableHandoffs` / `availableActions` rỗng, không có request ghi để gửi.
- **227/243:** «kết quả của đơn vị khác» được dựng bằng admin ghi trước; không có vai nghiệp vụ nào khác ghi được kết quả ở bước đó.
- Đo qua API bằng phiên của từng vai (đúng request UI gửi), không chụp ảnh màn hình. Bằng chứng là HTTP status kèm admin đọc lại hồ sơ.

## Dọn dữ liệu (`D-01`, `D-02`)

- **Hồ sơ của lượt này:** tạo 7 hồ sơ `QA-AUTOTEST` (`KN-20261006-5275CAFC, 546AD448, 73FAA482, F81E4C25, DAA7C895, 206BEF76, 49D166F2`). Cả 7 đã xoá mềm (204) và đọc lại thấy `isDeleted=true`. Hồ sơ của hai lượt trước cũng đã xoá và đọc lại.
- **Sweeper** `automation/phanquyen/cleanup.js --what=petitions --confirm`: không còn hồ sơ `QA-AUTOTEST` sống ngoài sổ.
- **Fixture KEEP:** 27 hồ sơ `flow-keep-20260917` trong sổ đọc lại đều `isDeleted=true`. Mục fixture trong README §7 đã cũ, chờ QA xác nhận để gỡ.
- **Tài khoản:** giữ 4 tài khoản QA đã sửa, vì đây là tài khoản fixture có sẵn, không tạo tài khoản mới.

## Việc còn treo — cần QA quyết

- Phân loại 10 Failed mới cùng 5 Failed cũ (107, 109, 138, 154, 259) bằng `analyze-failure`. Chỉ log bug sau khi QA xác nhận (`H-02`).
- **Đơn vị trôi trên các tài khoản QA-AT khác:** cố ý không sửa, vì lượt này không cần.
- **Đơn vị «Ban dân chủ MTTQ Xã Đình Phong» của `QA-AUTOTEST-ban-xa` không còn trên cây.**
- **Đơn vị QA còn sót trên cây:** «QA-AUTOTEST-FULL-836151», «QATKBXN6».
- **Bằng chứng Q-MTTQ-152** («DELETE 200 mà hồ sơ còn») có thể là lỗi dụng cụ do route xoá đã đổi; cần đo lại trước khi gửi BA.
