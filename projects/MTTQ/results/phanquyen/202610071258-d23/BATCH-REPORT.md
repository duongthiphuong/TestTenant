# Báo cáo lượt chạy — INT-02 phân quyền, 82 case đổi kỳ vọng theo D-28

## Dấu vân tay môi trường (`E-02`)

| Mục | Giá trị |
|---|---|
| URL đã bắn vào | `https://ubmattran-caobang.ddns.net` (UAT) — script dừng nếu BASE khác host này |
| Commit kho test | `d364532` (cộng thay đổi chưa commit: `testcases/int-02/chay-d23-20261007.mjs`) |
| Thời điểm | 2026-10-07 05:58:46Z → 06:02:33Z (12:58–13:02 giờ VN) |
| Tài khoản (alias) | `QA-AT-admin-super`, `QA-AT-admin-hdnd`, `QA-AT-admin-ubnd`, `QA-AUTOTEST-ban-tinh`, `QA-AT-mttq-tinh`, `QA-AT-mttq-xa-a`, `QA-AT-hdnd-tinh`, `QA-AT-hdnd-xa-a`, `QA-AT-ubnd-tinh`, `QA-AT-ubnd-xa-a`, `QA-AT-songanh`, `QA-AT-so-congthuong`, `QA-AT-viewer-tinh`, `QA-AT-viewer-dv`, `QA-AT-multirole`; admin_A đọc lại hồ sơ, xóa mềm hồ sơ QA, xóa tài khoản tạm |
| Script | `testcases/int-02/chay-d23-20261007.mjs` |
| Kỳ vọng | Sheet «phân quyền» bản D-28: 73 case BA trả lời (`testcases/int-02/sua-tc-d23.mjs`) + 9 case đã Passed bị luật mới lật, QA duyệt sửa 07/10 (`testcases/int-02/sua-tc-d23-dot2.mjs`: 148, 164, 180, 196, 212, 228, 244 hủy tiếp nhận ngoài B1; 049; 117). Script tự kiểm 6 case mẫu có chữ «D-28» trước khi chạy |

## Cách đo

Mỗi case dùng đúng phiên của vai cần đo, gửi request mà UI gửi. Admin đọc lại hồ sơ / tài khoản trước và sau thao tác. Bằng chứng mỗi case bắt đầu bằng `[phiên <userName thật của phiên>]` lấy từ `/api/abp/application-configuration`.
- **Allow:** Passed khi request thành công **và** admin đọc lại thấy dữ liệu đổi đúng.
- **Deny:** Failed khi admin đọc lại thấy dữ liệu bị đổi, bất kể HTTP trả gì.
- **Trang:** HTTP 200 nhưng đích là `/Account/AccessDenied` hoặc nội dung «Từ chối truy cập» = bị chặn.
- Case xóa kỳ vọng Deny chạy trên hồ sơ riêng, để nếu xóa lọt thì không làm gãy hồ sơ chuỗi.

**Self-test (`E-01a`), đạt cả 7 mục:** mỗi phiên đúng tài khoản (15/15) · đọc được đơn vị giữ + bước · bộ nhận diện trang (Viewer bị chặn WorkflowConfig, MTTQ mở được danh sách) · đối chứng âm công khai (Viewer tỉnh HTTP 403, hồ sơ không đổi) · đối chứng dương file (admin thêm file 0 → 1) · đối chứng dương xóa (admin xóa mềm → `isDeleted=true`) · đối chứng dương hủy (Ban tỉnh hủy hồ sơ ở B1 bằng đúng request `handler=Cancel` → `CANCELLED`; hỏng thì 7 case hủy Blocked).

**Vệ sinh dữ liệu (`E-01b`):** không có hai case liên tiếp trùng bằng chứng, không có bằng chứng rỗng.

## Các lượt trong ngày (`E-04`)

| Thư mục | Trạng thái | Lý do |
|---|---|---|
| `202610071221-d23` | **INVALIDATED** — cấm trích số | 24 case trùng byte bằng chứng với case trước. Lỗi dụng cụ: HTML mã hóa thực thể làm «Tự lập» luôn sai; trang «Từ chối truy cập» trả HTTP 200 bị đọc như thành công; bằng chứng không ghi phiên đọc |
| `202610071224-d23` | Không dùng số | Dụng cụ đã sửa, sạch, nhưng `QA-AT-admin-super/hdnd/ubnd` **mất đơn vị** (trôi khỏi `automation/tai-khoan/tai-khoan.json`) → 014/015/261/262 FAIL vì dữ liệu tài khoản. Đã gán lại đơn vị (`fixture-accounts-all.js --chi=…`, `automation/phanquyen/results/fixture-accounts-2026-10-07.json`), không đổi mật khẩu |
| `202610071234-d23` | Không dùng số | Sau khi có đơn vị, ADMIN_HDND **xóa được** hồ sơ chuỗi VT ở case 286 → 11 case phía sau (UBND tỉnh, Sở) Blocked do script. Đã tách case xóa kỳ vọng Deny sang hồ sơ riêng |
| `202610071240-d23` | Sạch, đã thay bằng lượt `1258` | 73 case: Passed 63 · Failed 10. Lượt `1258` chạy lại cùng 73 case cho kết quả y hệt, cộng thêm 9 case |
| `202610071258-d23` | **Sạch — dùng số này** | — |
| `202610071314-d23` | Sạch, chỉ lấy `INT02_310` | Chạy lại sau khi viết lại 310 (`sua-tc-d23-310.mjs`). 82 case cũ cho kết quả y hệt `1258`; tự kiểm 7/7, dọn 28/28 hồ sơ. `INT02_310`: Ban tỉnh mở được màn tạo nhưng form báo «Không có đơn vị nào có địa bàn trong phạm vi», không tạo được hồ sơ — chưa ghi Sheet, chưa phân loại xong (thiếu cấu hình địa bàn của đơn vị Ban hay chặn quyền) |

## Kết quả

**Passed 72 · Failed 10 · Blocked 0** (82 case). Đã ghi lên sheet «phân quyền».

So với lượt `1224`: 014, 015, 261, 262 chuyển Failed → Passed (nguyên nhân: tài khoản admin khối được trả lại đơn vị); 286, 288 chuyển Passed → Failed (cùng nguyên nhân — trước đó admin khối không thuộc đơn vị nên bị chặn xóa).

**9 case sửa đợt 2 — đều Passed:** 148, 164, 180, 196, 212, 228, 244 — đơn vị đang giữ ở B2–B5 không có nút «Hủy tiếp nhận», phát lại `handler=Cancel` không làm đổi trạng thái hay đơn vị giữ. Trước đây 7 case này Passed với kỳ vọng `Allow` trên Sheet trong khi bằng chứng là bị chặn (Excel lại ghi `Deny`) — nay Sheet và Excel thống nhất `Deny`. 049 ADMIN_SUPER vào được Users và Roles. 117 VIEWER_TINH xem được hồ sơ đang ở UBND tỉnh, không có nút ghi.

### Failed — phân loại (`E-05`, chưa phải bug, chưa log ADO — chờ QA, `H-02`)

| # | Pattern | Case | Kỳ vọng (D-28) | Đo được | Nhãn đề xuất |
|---|---|---|---|---|---|
| 1 | Admin khối gán được `ADMIN_SUPER` cho tài khoản mới | INT02_275 | R-07 / Q-143, Q-154: ADMIN_HDND **không** tạo/gán được ADMIN_SUPER («UAT 03/10 gán được → nếu đo lại vẫn gán được là lỗi») | ADMIN_HDND tạo tài khoản gán ADMIN_SUPER HTTP 200; admin đọc lại tồn tại, vai = [ADMIN_SUPER]. Đã xóa tài khoản tạm và đọc lại | **Application Bug (nghi)** — leo thang quyền |
| 2 | Admin khối xóa được hồ sơ đơn vị khối đang giữ | INT02_286, 288 | R-18 / Q-152: chỉ đúng tài khoản tạo + ADMIN_SUPER xóa | Hồ sơ do MTTQ_TINH tạo, đang ở HĐND tỉnh / UBND tỉnh; ADMIN_HDND / ADMIN_UBND `soft-delete` HTTP 204, admin đọc lại `isDeleted=true` | **Application Bug (nghi)** |
| 3 | Người tạo không xóa được hồ sơ mình tạo | INT02_290, 292 | R-18 / Q-152: người tạo xóa được | MTTQ_TINH / MTTQ_XA tạo hồ sơ (sang ngay Ban dân chủ B1), `soft-delete` trả trang «Từ chối truy cập»; admin đọc lại `isDeleted=false`. DTO của người tạo `canDelete=false` | **Application Bug (nghi)**. Lưu ý: hồ sơ vừa tạo đã sang Ban, người tạo không còn giữ — BA không đặt điều kiện bước cho quyền xóa |
| 4 | Tin tức/CMS chặn ADMIN_HDND, ADMIN_UBND | INT02_086, 087 | R-13 / Q-145: CMS cho cả 3 vai quản trị | `/admin/Cms/BlogPosts` → AccessDenied. Đối chứng ADMIN_SUPER (085) mở được | **Application Bug (nghi)** |
| 5 | UBND xã không tự lập báo cáo | INT02_045 | R-11 / Q-149: UBND_XA_PHUONG được tự lập | `/admin/Reports/Create` → AccessDenied, không có tab «Tự lập». Đối chứng: 7 vai khác trong danh sách (037–044, 046) mở được | **Application Bug (nghi)** |
| 6 | Admin khối thấy hồ sơ chưa từng qua khối | INT02_100, 102 | R-17 / Q-147 + QA chốt «liên quan khối» = đang ở hoặc đã từng qua đơn vị khối | Hồ sơ đang ở Ban dân chủ, chưa qua HĐND/UBND: admin khối mở chi tiết HTTP 200 và tìm thấy trong danh sách; không có nút ghi (`actions=[]`). Đối chứng hồ sơ đã qua khối: thấy, có nút | **Application Bug (nghi)** — chỉ lộ quyền xem. Phụ thuộc cách hiểu QA chốt cho Q-147; nếu QA thấy BA hiểu khác thì chuyển **Requirement Unclear** |

Đã loại trừ cho cả 6 pattern: môi trường (không 5xx, self-test đạt), dụng cụ (phiên đúng tài khoản, đối chứng dương/âm đạt, admin đọc lại), dữ liệu (tài khoản đúng vai và đơn vị theo `tai-khoan.json` sau khi gán lại). Chưa chạy lại 3 lần nên không xét `Flaky`. Pattern 1, 3, 4, 5, 6 cho cùng kết quả ở cả lượt `1224`, `1234` và `1240`; pattern 2 cho cùng kết quả ở `1234` và `1240` (lượt `1224` admin khối chưa có đơn vị).

**Cổng bug — QA chốt 07/10 (`H-02`, `decisions.md` D-28):** pattern 1 → L-65, 4 → L-66, 5 → L-67, 6 → L-68, ghi `defects/BUG-LIST.md`, chưa log ADO. Pattern 2 hỏi BA `Q-MTTQ-166`; pattern 3 hỏi BA `Q-MTTQ-167`.

### Giới hạn của phép đo

- Đo qua API bằng phiên của từng vai (đúng request UI gửi), không chụp ảnh màn hình. Bằng chứng là HTTP status, URL đích, và admin đọc lại.
- 100/102 chỉ đo **xem**; chưa đo thao tác ghi trên hồ sơ chưa qua khối (không có nút nào để bấm).
- 290/292: chưa đo người tạo xóa khi hồ sơ còn ở đơn vị của mình — hồ sơ MTTQ tạo sang thẳng Ban dân chủ, không có trạng thái đó.

## Dọn dữ liệu (`D-01`, `D-02`)

- **Hồ sơ:** tạo 28 hồ sơ `QA-AUTOTEST` (6 hồ sơ riêng cho case xóa, 7 cho case hủy, 1 đối chứng hủy). Cả 28 xóa mềm và đọc lại `isDeleted=true` (2 hồ sơ đã bị xóa ngay trong case 286/288). Danh sách mã ở `ket-qua.json` → `don`. Bốn lượt trước cũng dọn và đọc lại đủ.
- **Tài khoản tạm:** 4 tài khoản `QA-AUTOTEST-275s/275h/279/280-*` đã xóa, đọc lại không còn.
- **Tài khoản fixture:** gán lại đơn vị cho `QA-AT-admin-super` (Ủy ban MTTQ tỉnh), `QA-AT-admin-hdnd` (HĐND tỉnh), `QA-AT-admin-ubnd` (UBND tỉnh) theo `tai-khoan.json`. Giữ nguyên — là fixture đã đăng ký.

## Bài học (`learnings`)

- Trang «Từ chối truy cập» của ABP trả **HTTP 200** — bộ đo phải nhận diện theo URL đích / nội dung, không theo status.
- HTML màn quản trị mã hóa thực thể tiếng Việt — so chuỗi phải qua `plain()`.
- Bằng chứng nhiều vai cho cùng một trang dễ trùng byte → luôn ghi `[phiên userName]` lấy từ server.
- Case Deny có tính phá (xóa) **không được** chạy trên hồ sơ chuỗi dùng chung.
- Tài khoản fixture trôi đơn vị mà không báo lỗi — trước batch phân quyền nên đối soát đơn vị của từng tài khoản với `tai-khoan.json`.

## Việc còn treo — cần QA quyết

- Xác nhận 6 pattern Failed ở trên trước khi log bug (`H-02`).
- `INT02_310` viết lại 07/10 chỉ kiểm «Ban được tạo hồ sơ» (Q-96); phạm vi dữ liệu của Ban mở Q-MTTQ-165. Kết quả đo xem dòng `202610071314-d23` ở bảng trên.
- Đề xuất TC mới (chưa sinh): hủy tiếp nhận → «Hủy tiếp nhận» → tiếp nhận lại (Q-160); Ban dân chủ tạo hồ sơ thủ công (Q-96); đơn vị trả lời đính kèm file câu trả lời (Q-148).
