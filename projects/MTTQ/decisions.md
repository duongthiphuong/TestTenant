# Quyết định đã chốt — MTTQ Cao Bằng

Agent bắt buộc đọc trước khi làm (`K-04`). Chưa ai chốt thì thuộc `pending/`.

> **Đổi mã 08/10 khi gộp hai máy:** máy kia đẩy lên `D-20…D-24` và bug `L-47…L-61` trước (commit `73483a9`, 07/10).
> Các mục ghi song song ở máy này được đổi số: `D-20…D-25` → `D-25…D-30`, `L-47…L-53` → `L-62…L-68`
> (script `testcases/doi-ma-trung-20261008.mjs`). Tên file/thư mục cũ (`*-d20`, `*-d21`, `*-d23`, `doi-skipped-d25`),
> ghi chú trên sheet Report và nội dung ADO đã gửi trước 08/10 vẫn mang số cũ — đối chiếu bằng bảng trên.

---

### D-01 · Luồng thật khác tài liệu `WORKFLOW_V4.md`
- **Chốt:** 2026-08-06 · xác minh trên UAT
- **Kết luận:** khi tài liệu và hệ thống thật lệch nhau, **hệ thống thật là căn cứ để viết test**,
  nhưng chênh lệch đó phải được ghi thành câu hỏi gửi khách — không tự coi tài liệu là sai.

### D-02 · Đăng báo cáo cần HĐND phê duyệt
- **Chốt:** 2026-08-06 · trả lời cho câu hỏi #7
- **Kết luận:** không phải publish-on-submit. Gửi xong vẫn phải qua bước phê duyệt.

### D-03 · Danh sách chức năng dùng bản CHÍNH THỨC
- **Chốt:** trước 2026-08-06
- **Kết luận:** dùng `docs/danh-sach-chuc-nang-CHINH-THUC.xlsx` (30 chức năng).
- **Bẫy:** bản `THAM-KHAO-V4` (44 chức năng) trông rất giống và **đã gây nhầm một lần**. Nó kế thừa
  phạm vi cổng thông tin V4 cũ — có nguyên một khối CMS tin bài / thư viện ảnh / thăm dò ý kiến /
  nhuận bút **không có** trong bản chính thức.
- **Đã đổi tên thành `KHONG-DUNG-danh-sach-chuc-nang-THAM-KHAO-V4.xlsx`** (2026-08-19) — giữ lại vì
  vẫn cần đối chiếu khi chốt phạm vi với khách (xem `pending/` Q về 30 vs 44 chức năng), nhưng tiền
  tố khiến không ai mở nhầm nữa. Một luật trong `decisions.md` chỉ bảo vệ được người **đã đọc** nó;
  đổi tên file bảo vệ cả người chưa đọc.

### D-04 · Luồng gửi báo cáo có bước xác nhận không ghi trong TC
- **Chốt:** 2026-08-13 · quan sát UI thật
- **Kết luận:** `Gửi → chọn Đơn vị nhận → click ngoài dropdown → Gửi → **Đồng ý**`.
  Step trong TC là **danh sách kiểm tối thiểu**, không phải kịch bản đầy đủ. Thấy nút liên quan
  luồng (Xem phụ lục, Danh sách đơn vị đã gửi, multi-select) thì phải thao tác hoặc ghi nhận.

### D-05 · 15 lỗi trong hai sổ đã được QA log lên ADO
- **Chốt:** 2026-08-19 · QA tự log
- **Phạm vi:** `defects/BUG-LIST.md` (một sổ lỗi gốc toàn dự án).
- **Còn thiếu để đúng `H-04`:** mỗi mục trong hai sổ **chưa có link ngược** về work item. `H-04`
  quy định sổ trong repo là nguồn sự thật và mỗi mục phải kèm link dạng
  `/_sprints/taskboard/<team>/<sprint>?workitem=<id>`.
- **Vì sao cần:** không có link thì lần recheck sau không biết lỗi nào ứng với ticket nào, và khi
  dev báo "đã fix #xxxx" thì phải dò tay. Bổ sung ID khi tiện.

### D-06 · BA chốt UPDATE «Lắng nghe dân nói» (wave 2026-08-26)
- **Chốt:** 2026-08-26 · BA (confirm từ ảnh/văn bản QA chuyển)
- **Nguồn hỏi:** `docs/update/lang-nghe-dan-noi/REVIEW-BA-CONFIRM.md`
- **Ảnh hưởng:** gen TC UPDATE phải đọc `UPDATE.md` + khối dưới — **không** gen cho đến khi QA ra lệnh
- **Còn mở:** `pending/` **Q-MTTQ-62** (chờ Dev a Hoàng) · REVIEW §B CÒN TREO
- **Bổ sung cùng ngày (QA làm rõ):** câu 5 chỉ “Không”; câu 6 chỉ “Mở hồ sơ mới”; câu 14 → báo Dev; câu 13+15 = **QA suy luận** (ghi dưới, chưa BA ký cứng)

#### Cổng đầu / OTP / tài khoản dân
| Mã | Kết luận |
|---|---|
| **C-08** | Ban DC GS&PBXH và MTTQ = **2 vai trò trên hệ** (2 queue), không phải 1 bước tên dài |
| **C-10** | Đổi SĐT → **bắt buộc OTP**. Thiết bị lạ → **không** OTP. Gửi kiến nghị vẫn không OTP |
| **M-01** | Quên MK: **có reset OTP**. Khóa tài khoản sau **5 lần sai MK** — TC phải có **cảnh báo** trước/khi khóa |
| **M-02** | Đổi SĐT/email sau ĐK: **giữ lại hồ sơ** (thông tin gắn hồ sơ cũ không đổi theo profile mới) |
| *(mới)* | Đăng ký **chưa** bắt CCCD/eKYC và **chưa** bắt độ tuổi |

#### Cổng người dân — kiến nghị / thông báo
| Mã | Kết luận |
|---|---|
| **M-05** (câu 5) | Đã gửi: **không** sửa / rút / gửi bổ sung. (Hết — không gắn luồng Dev) |
| **M-06** (câu 6) | Không đồng ý kết quả → **mở hồ sơ mới** (không phản hồi trên HS cũ) |
| *(TB)* | Không có email: báo **trong tài khoản** trên hệ thống Lắng nghe (không bắt buộc email) |

#### Nội bộ cơ quan
| Mã | Kết luận |
|---|---|
| **A-02** | Sau Ban: nhánh MTTQ / HĐND / UBND do **cán bộ chọn tay** (không auto theo lĩnh vực) |
| **M-19** | **Xử lý chính** đóng hồ sơ cuối; công khai **ghi tên xử lý chính** (không ghi đơn vị hỗ trợ làm chủ) |
| **M-20** | “Không đạt” **không** gọi là thu hồi — hồ sơ **bị trả lại**, xử lý chính xử lý lại; **không giới hạn** số lần |
| **M-21** | Chuyển sai địa bàn: **bắt buộc lý do**. Đơn vị nhận **không từ chối** — có thể **chọn chuyển lại** |
| **M-22** (câu 13) | Biên soạn = nội dung KN + tệp đính kèm. Dân **có xem được** bản đã biên soạn — *QA suy luận 2026-08-26, chưa BA ký cứng* |
| **M-17** (câu 14) | Từ chối / trả lại đầu luồng → cần luồng dân sửa+gửi lại — **báo Dev a Hoàng** (`DEV-HANDOFF.md` · `Q-MTTQ-62`) |
| *(audit)* (câu 15) | Đơn vị liên quan đã tiếp nhận đều xem được. Lưu **vĩnh viễn** — *QA suy luận 2026-08-26, chưa BA ký cứng* |

#### Sơ đồ / chuyển cấp / SLA
| Mã | Kết luận |
|---|---|
| **A-04** | HĐND xã tự xử lý: **giữ như hệ thống cũ** |
| **A-05** (+ “Xử lý ngay”) | UBND tỉnh **có thể** tự xử lý **hoặc** giao Sở. **Mọi cơ quan ở các bước đều có quyền xử lý ngay** hồ sơ |
| **A-06** | Chuyển tỉnh → xã: **giữ mã hồ sơ cũ** |
| **A-07** | Chuyển lên tỉnh: trạng thái dạng **Đã chuyển cho MTTQ tỉnh / UBND tỉnh / HĐND tỉnh**. Chuyển ngang cấp xã: giữ kiểu trạng thái như **MTTQ xã tiếp nhận**, nhưng **hiển thị tên xã tiếp nhận**; có log |
| **M-16** | SLA **bắt đầu khi đơn vị nhận được hồ sơ**. **Không** có quy định số ngày pháp lý cụ thể → QA **tự cấu hình SLA trên môi trường test** (xem `docs/update/…/SLA-TEST.md`) để sẵn sàng gen TC khi được lệnh |

### D-RFT · Cổng duyệt Excel RFT «Lắng nghe dân nói» (2026-09-15)

- **Chốt:** 2026-09-15 · QA Phuong (blueprint RFT)
- **Nguồn:** `docs/Yêu cầu chỉnh sửa Lắng nghe dân nói.xlsx` / `docs/RFT-EXCEL-2026-09-15.md`
- **TC:** `LN_171`…`LN_204` · `testcases/lang-nghe/tc-data/bo-sung-rft.js`

| Mã | Câu hỏi | Chốt |
|---|---|---|
| **D-RFT-84** | Web hay cả App? | **Chỉ Web** cho STT nội bộ/quản trị (Báo cáo, danh mục, quy trình…). **App mobile chỉ phạm vi trang công khai phía dân** (ĐN/ĐK · dashboard · gửi KN · TT cá nhân · DS KN · tin) — **không** yêu cầu trang quản trị. Khớp `316-1011`. Chốt lại Phuong 2026-09-18. |
| **D-RFT-85** | Dashboard nào không hiện đối tượng? | **Dashboard dân = Trang chủ công khai** (`/`) — chốt Phuong 2026-09-15 |
| **D-RFT-86** | Excel STT 5 (field đối tượng) có vào đợt không? | **Có** (kể cả Sheet còn `doing`) |
| **D-RFT-87** | CRUD danh mục đối tượng? | **Chưa chốt** — đợt này đo seed + form; CRUD = quan sát |
| **D-RFT-88** | Cảnh báo có bắt tick xác nhận không? | **Không** — chỉ hiển thị |
| **D-RFT-89** | Đơn vị đang xử lý hiện ở đâu? | **List + chi tiết nội bộ + tra cứu dân** (+ LN_81 chi tiết dân) |
| **D-RFT-90** | Rule định dạng/dung lượng media? | **Chưa có** — spam/probe, không bịa ngưỡng Fail |
| **D-RFT-91** | STT 10 «Báo cáo» 4 nhãn tiến độ ở đâu? | **Báo cáo tự lập** (sinh dự thảo từ HS), **không** phải tab Báo cáo đến/đi. BA 2026-09-15: hoàn thành = đã xử lý; chưa hoàn thành; chậm tiến độ = vượt SLA. **BA 2026-09-17:** chưa xong + còn hạn → chỉ «Chưa hoàn thành»; quá hạn → «Chưa hoàn thành, Chậm tiến độ». Hệ còn «…, đạt tiến độ» trên case trong hạn → **L-25**. «Hoàn thành, đạt tiến độ» BA chưa chốt (Q-75 còn phần đó) |

### D-RFT-92 · Gửi kiến nghị: bắt ĐK/ĐN + ẩn danh chỉ phía công khai (2026-09-16)

- **Chốt:** 2026-09-16 · QA Phuong
- **Đo đối chứng:** `results/lang-nghe-rft/2026-09-16-an-danh/REPORT.md`

| Luật | Kỳ vọng |
|---|---|
| Gửi kiến nghị | **Bắt buộc đăng ký / đăng nhập** — không có đường gửi guest thật |
| Sau khi đã login | Vẫn được chọn **«Tôi muốn gửi ẩn danh»** |
| Tra cứu / trang công khai | Ẩn danh **chỉ che phía ngoài**: Người gửi = «Ẩn danh» — không lộ họ tên/SĐT |
| Admin / nội bộ | **Vẫn thấy đủ** thông tin người gửi + nhãn Ẩn danh |

→ Form guest còn hiện control khi chưa ĐN = lệch UI / cosmetic nếu đã chặn gửi → **không bug** (`not-a-bug.md`).  
→ Checkbox ẩn danh **sau login** = **đúng thiết kế**, không Failed.  
→ App mobile (Q-MTTQ-82) nếu vẫn gửi không login = **lệch** so với luật Web này — câu app **chưa đóng**.

### D-RFT-93 · Form gửi sau ĐK/ĐN: autofill + SĐT chỉ đọc (2026-09-18)

- **Chốt:** 2026-09-18 · QA Phuong
- **Liên quan:** Excel STT 4 (autofill) · D-06 **C-10** (đổi SĐT → OTP) · D-06 **M-02** (đổi SĐT/email không kéo theo HS cũ)
- **Ảnh hưởng TC:** `LN_217` (autofill) · cần case/kỳ vọng **SĐT readonly** trên form gửi; `LN_218` vẫn hợp lệ nếu sửa **địa chỉ** (không phải SĐT). Đổi SĐT đo qua màn thông tin cá nhân + xác minh (OTP), không đo sửa SĐT trên form gửi.

| Luật | Kỳ vọng |
|---|---|
| Sau đăng ký / đăng nhập, mở form gửi | **Tự động điền** từ hồ sơ cá nhân: **họ tên · số điện thoại · địa chỉ · email** |
| Số điện thoại trên form gửi | **Chỉ đọc** — **không** cho sửa tại chỗ trên form gửi |
| Muốn đổi SĐT | Vào **Thông tin cá nhân** → sửa → **xác minh lại** (OTP theo C-10) |
| Họ tên / địa chỉ / email trên form gửi | Autofill; **không** bị rule này khóa chỉ đọc (chỉ SĐT bị khóa) |

### D-07 · Đơn vị phối hợp: hết hiệu lực khi nào (`Q-MTTQ-36`)
- **Chốt:** 2026-09-22 · QA Phuong
- **Đo UAT:** `results/phoi-hop-het-han/2026-09-22/` · `…/2026-09-22-quyen/`
- **Kết luận:**
  1. **Được làm gì:** đúng `R-02c` — cập nhật tiến độ + thêm file (sau Tiếp nhận); không chuyển bước.
  2. **Hết hiệu lực khi chuyển bước** — ĐVPH **không còn thấy** HS (`INT-04.6`).
  3. **Hết hạn ngày** trên phối hợp: **không bắt** hệ khóa xem / Tiếp nhận / ghi. Hành vi UAT hiện tại (vẫn thấy + vẫn Tiếp nhận + vẫn ghi sau hạn) **chấp nhận** — không ghi bug, không thêm case “hết hạn → chặn thao tác”.
- **Ảnh hưởng:** `INT-04.6` · `R-02c` — chỉ assert hết khi **chuyển bước**; không assert theo `CoordinatorDueAt`.

### D-08 · INT-06: popup nghi trùng đạt khi có câu cảnh báo và danh sách hồ sơ trùng (`Q-MTTQ-102`)
- **Chốt:** 2026-10-02 · QA Phuong
- **Kết luận:** Khi hồ sơ đang nhập bị nghi trùng, hệ thống hiện popup. Đạt khi popup có nguyên câu «Phát hiện hồ sơ có thông tin gần giống. Kiểm tra trước khi tạo mới.» và kèm các hồ sơ trùng.
- **Ảnh hưởng:** `INT06_01`, `INT06_03`, `INT06_04`, `INT06_05` chấm theo câu này. Phần «bấm Vẫn tạo hồ sơ này thì có lưu không» vẫn ở `Q-MTTQ-102`. `INT06_02` vẫn chờ `Q-MTTQ-103`.

### D-09 · INT-07: «MTTQ» trong spec Hủy hồ sơ nhập sai = Ban dân chủ MTTQ tại B1
- **Chốt:** 2026-10-02 · QA Phuong (trả lời Casey khi run-tc ngắt mạch lượt dò)
- **Căn cứ quan sát UAT 2026-10-02:** hồ sơ cấp tỉnh nhập thủ công vào B1 «Ban dân chủ MTTQ tỉnh tiếp nhận, duyệt, biên soạn» do Ban dân chủ MTTQ tỉnh giữ; nút «Hủy tiếp nhận» chỉ có ở B1. B2 «Phân loại tại MTTQ tỉnh» (Ủy ban MTTQ tỉnh giữ) không có nút Hủy. Biên bản: `results/huy-ho-so/202610020823-discover2/DISCOVER-REPORT.md`
- **Kết luận:** Actor «MTTQ» của INT-07 hiểu là Ban dân chủ MTTQ (tài khoản test `QA-AUTOTEST-ban-tinh`, `QA-AUTOTEST-ban-xa`). Ủy ban MTTQ tỉnh/xã không có nút Hủy ở bước của mình là **đúng**, không log bug.
- **Ảnh hưởng:** bộ `INT07_*` (`testcases/huy-ho-so/`) đổi người hủy sang Ban DC. Hồ sơ cấp xã vào B1 của Ban DC nào vẫn chờ `Q-MTTQ-97` — case xã đọc đơn vị giữ thực tế trước khi chạy.

### D-ADR-01 · User hủy YC xóa TK → không hiện trong list (2026-09-24)
- **Chốt:** 2026-09-24 · BA («user hủy yêu cầu xóa thì mình ko hiển thị trong list nữa»)
- **Kỳ vọng TC:** sau Hủy (Pending → Cancelled), record **không** còn trên list mặc định / «Tất cả» (API + Admin UI).
- **Đo UAT:** `results/account-deletion/2026-09-24-cancel-hide/MEASURE.md` → **FAIL**: hủy thành công (`Cancelled` / «Đã hủy») nhưng **vẫn hiện** trong list «Tất cả».
- **Ảnh hưởng:** ADR_18 — kỳ vọng cũ «đổi status» chưa đủ; assert thêm **ẩn khỏi list**. Chờ QA xác nhận trước khi log bug (`H-02`).
- **Ghi chú môi trường:** user `trang` đã không còn trong identity (404) lúc đo lại — dùng fixture QA tạm rồi dọn.

### D-08 · PUB-01: QA tự quyết kỳ vọng cho case PENDING theo kinh nghiệm (2026-10-02)
- **Chốt:** 2026-10-02 · QA Phuong ủy quyền «tự quyết theo kinh nghiệm tester, phân vân mới hỏi»
- **Phạm vi:** 92 case PENDING của `testcases/dashboard-cong-khai/` (sheet «PUB-01 Dashboard công khai»). 92 case đã có kỳ vọng, không còn PENDING
- **Nguyên tắc:** kỳ vọng ghi theo hành vi chuẩn của droplist, combobox, lịch ngày, phân trang. **Không chọn con số** khi spec không ghi (số ký tự tối đa, số dòng mỗi trang, năm nhỏ nhất) — để PENDING hoặc ghi «ghi lại số đo, không chấm»
- **Truy vết:** mỗi kỳ vọng kết thúc bằng thẻ `[QĐ-QA Q-xxx]`. Đây là kỳ vọng của QA, chưa phải đặc tả khách. Lượt chạy nào Fail vì kỳ vọng này phải ghi rõ căn cứ là D-08 khi phân loại (`E-05`), không tính là «vi phạm quy chuẩn»
- **Công cụ:** `testcases/dashboard-cong-khai/ap-quyet-dinh-pending.js`

| Nhóm | Kỳ vọng đã chốt |
|---|---|
| Q-KEY | Tab vào có viền focus; Enter/mũi tên xuống mở; mũi tên lên-xuống di chuyển; Enter chọn và đóng; Esc đóng, giữ giá trị cũ |
| Q-CONTAINS | Gõ lọc theo mục CHỨA chuỗi, không phân biệt hoa thường |
| Q-EMPTYLIST | Hiện dòng «không có kết quả», không mục để chọn, không lỗi |
| Q-CLEAR | Cho đưa về mặc định «Tất cả» hoặc nút xóa; bộ lọc không bắt buộc |
| Q-BLUR / Q-PARTIAL | Bấm ra ngoài: đóng, bỏ chữ gõ dở, hiện lại giá trị cũ; chữ gõ dở không dùng làm giá trị lọc |
| Q-MAX (combobox) | Không chấm theo số; không lỗi, không treo, không vỡ giao diện; ghi lại số ký tự nhận được |
| Q-CATALOG (combobox) | Không trùng, không rỗng, không hiện mã nội bộ/null; đối chiếu được với dữ liệu thật |
| Q-TOOLTIP / Q-ELLIPSIS | Chữ dài cắt «...» và rê chuột hiện đủ chữ |
| Q-ALIGN | Căn trái, cùng kiểu các droplist khác |
| Q-INACTIVE | Năm/Tháng không có trạng thái ngừng → không áp dụng, đề nghị loại case (PUB01_048, PUB01_064) |
| Q-TODAY | Lịch mở ở ngày hiện tại theo đồng hồ máy người dùng (GMT+7) |
| Q-INCLUSIVE | Lọc theo ngày tính trọn ngày (đến hết 23:59:59) |
| Chỉ một đầu ngày | Chỉ «Từ ngày» → từ ngày đó trở đi; chỉ «Đến ngày» → đến hết ngày đó; không báo lỗi |
| Q-SORT | Mặc định mới nhất trước; bấm nút đổi chiều; về trang 1 |
| Q-STATUS / Q-EMPTYCELL / Q-STT | Nhãn tiếng Việt cùng tập với droplist Trạng thái; đơn vị trống hiện «—» (như cột Địa bàn); STT nối tiếp qua trang |
| Q-PAGE (không cần N) | Sang trang giữ lọc và thứ tự; nút trước/sau tắt ở đầu/cuối; trang bất thường tự về trang hợp lệ |
| Q-TOTAL | Nếu có hiện tổng thì đúng bằng số hồ sơ khớp lọc |
| Q-NEWTAB | Link thật có href; chuột phải mở thẻ mới được; bấm thường mở cùng thẻ |
| Q-HIDDEN / Q-FILE | Mã không tồn tại và mã đã hủy cùng một kiểu «không tìm thấy», không lộ dữ liệu nội bộ; tệp công khai tải được |

### D-09 · PUB-01: F5, phạm vi Năm/Tháng, số dòng mỗi trang (`Q-MTTQ-102`, `Q-MTTQ-103`, `Q-MTTQ-104`)
- **Chốt:** 2026-10-02 · QA Phuong (trả lời trực tiếp)
- **Kết luận:**
  1. **F5 không giữ bộ lọc:** sau F5 mọi bộ lọc về mặc định, danh sách về trang 1. Hành vi đo được trên UAT đúng thiết kế.
  2. **Năm:** 2022 đến 2026, mặc định 2026.
  3. **Tháng:** «Cả năm» rồi đủ 12 tháng, **không** ẩn tháng chưa tới.
  4. **Số dòng mỗi trang:** 10, đây là thiết kế.
  5. **Ô «Từ ngày» và «Đến ngày»:** không chặn gì theo khoảng năm. Ngày ngoài 2022–2026 vẫn nhập và lọc được.
- **Ảnh hưởng:** `PUB01_047/063/089/113/137/161/185` (F5) · `PUB01_040/056` (Năm, Tháng) · `PUB01_278/279/280/284` (phân trang) · `PUB01_201/218` (ngày ngoài khoảng năm)
- **Chờ chạy:** UAT đo 2026-10-02 chỉ có Tháng 1 đến Tháng 10 (thiếu Tháng 11, 12). Lệch với kết luận 3, `PUB01_056` nhiều khả năng Fail, phân loại bằng `analyze-failure` rồi QA xác nhận mới log bug (`H-02`)

### D-10 · PUB-01: kết luận của QA sau lượt chạy run2-qdqa (2026-10-02)
- **Chốt:** 2026-10-02 · QA Phuong (trả lời trực tiếp)
- **Kết luận:**
  1. **Gõ chuỗi dài vào combobox lọc làm đơ trang: tạm thời bypass.** Không chấm, không log bug trong lượt này. 5 case `PUB01_086`, `PUB01_110`, `PUB01_134`, `PUB01_158`, `PUB01_182` bị loại khỏi lượt chạy mặc định của `run-pub01-qdqa.mjs` (danh sách `BYPASS`). Đây là **bypass tạm, không phải kết luận «không phải bug»**: số đo vẫn ở `BATCH-REPORT.md` của lượt `2026-10-02-run2-qdqa`. Gỡ khỏi `BYPASS` khi QA cho đo lại
  2. **Lọc «Phường Thục Phán» lẫn 6 hồ sơ có địa bàn trống: QA đã log bug.** Ghi ở `defects/BUG-LIST.md` mục L-38. Số work item ADO chưa có trong kho, QA bổ sung
  3. **«Mã hồ sơ» trên bảng desktop là `href="#"`: không phải lỗi.** Ghi ở `not-a-bug.md`. Kỳ vọng `Q-NEWTAB` trong D-08 («link thật có href») mâu thuẫn với kết luận này, nên `PUB01_289` và `PUB01_290` cần QA duyệt sửa kỳ vọng trước lượt chạy sau
  4. **Phân trang bỏ sót và lặp hồ sơ (125/688 hồ sơ không bao giờ hiện): QA đang tự xem lại.** → đã chốt là bug 06/10, xem `D-19` mục 9 / L-46
- **Ảnh hưởng:** `PUB01_086/110/134/158/182` (bypass) · `PUB01_289/290` (kỳ vọng cần sửa)

### D-11 · Cấu hình quy trình: được sửa bản nháp trên UAT, khôi phục sau từng case (`Q-MTTQ-121`)
- **Chốt:** 2026-10-05 · QA (chọn «cho phép sửa bản nháp trên UAT, có snapshot và khôi phục sau mỗi case» khi xem số case Blocked của sheet «Quy trình»)
- **Kết luận:**
  1. **Được** sửa và Lưu nháp các bản nháp đang có trên UAT (QT_TINH, QT_XA) để chạy case. Mỗi case chụp bản nháp trước khi chạy, sau case khôi phục đúng nội dung bằng API rồi đọc lại xác nhận; lệch thì `CLEANUP_FAILED`, dừng các case sửa còn lại
  2. Có thay đổi không phải của lượt chạy (concurrencyStamp lạ) thì **không ghi đè**, dừng và báo QA
  3. **Không** nằm trong quyết định này: xuất bản (`Q-MTTQ-122`), «Xóa bản nháp», «Khôi phục QT tỉnh·xã», thêm/xoá mục ở Danh mục Trạng thái (QT48, QT49), tạo nháp cho quy trình chưa có nháp
- **Đo UAT 2026-10-05** (`results/quy-trinh/202610051747/`): Lưu nháp **không** tăng số nháp (v1.1 giữ nguyên); server trả `stepActions` theo thứ tự ngẫu nhiên nên so nội dung theo tập hợp
- **Ảnh hưởng:** 90 case sheet «Quy trình» trước đây Blocked vì Q-121 chạy được bằng `chay-wfcfg.mjs --sua`. Case lane security vẫn Not test; case PENDING khác vẫn chỉ ghi quan sát

### D-12 · Cấu hình quy trình: QA chốt kỳ vọng theo chuẩn kiểm thử chung cho các case PENDING (`Q-MTTQ-124, 125, 127, 128, 130, 132, 133, 134, 135, 136, 137, 140`; một phần `Q-MTTQ-123, 131`)
- **Chốt:** 2026-10-06 · QA (yêu cầu agent tự đánh giá như tester senior, rồi duyệt «tất cả #1–#24»). Khách chưa trả lời các câu này; khách trả lời khác thì sửa theo khách và ghi quyết định mới
- **Nguyên tắc đã duyệt:** không lặng lẽ đổi giá trị người dùng nhập (trừ ép về biên hợp lệ như tối thiểu 1); không cho lưu cấu hình vô nghĩa; không mất dữ liệu không cảnh báo; yêu cầu khách đã trả lời thì là căn cứ
- **Kỳ vọng chốt — hành vi hiện tại ĐÚNG (Passed):**
  1. Nhãn nút rỗng / toàn khoảng trắng: popup chặn, «Nhập tên hiển thị.» (QT62, QT74, QT75). Bước đích không có lựa chọn trống (QT81)
  2. Tên bước cắt khoảng trắng đầu/cuối (QT18)
  3. Số ngày SLA tối thiểu 1 (nhập 0 → 1) (QT110). Cảnh báo trước 0 hoặc trống → 0 = không cảnh báo (QT123, QT127). Cảnh báo ≤ Số ngày SLA; lớn hơn thì hạ về bằng (QT128, QT129)
  4. Đích chuyển quy trình không được là chính quy trình đang sửa (QT102)
  5. Thứ tự «Loại xử lý chính»: Bước trước → Ban dân chủ → MTTQ → HĐND → UBND → Sở/ngành (QT35)
  6. Xoá nút chuyển bước không cần hỏi xác nhận; «Yêu cầu nhập lý do» mặc định chưa tích (QT70, QT84)
  7. Bỏ tích «Áp dụng SLA» xoá cả hai số (QT130)
  8. Hai người sửa cùng bản nháp: người lưu sau bị chặn, «Dữ liệu đã thay đổi. Tải lại trang rồi thử lại.» (QT138; ghi chú: HTTP 403 thay vì 409)
  9. Màn sửa hiện «Đã XB vN · Nháp vN.M»; Lịch sử có phiên bản, thời điểm, người xuất bản (QT13, QT146)
- **Kỳ vọng chốt — hành vi hiện tại SAI (Failed, chờ QA xác nhận bug theo `H-02`):**
  10. Số thập phân ở Số ngày SLA / Cảnh báo trước phải bị chặn hoặc báo, không lặng lẽ cắt (QT114, QT126)
  11. «1e5» không được lưu thành 1 (QT117)
  12. Đang tích SLA mà để trống Số ngày phải báo bắt buộc, không tự lưu 1 (QT116)
  13. Bật «Cho phép chuyển quy trình» phải có ít nhất một đích (QT101)
  14. Bước đầu không được chọn «Xử lý chính của bước trước» (QT43)
  15. Không cho hai nút cùng nhãn và cùng đích trong một bước (QT71)
  16. Tên bước chỉ gồm ký tự vô hình (zero-width, NBSP) coi như rỗng (QT25)
  17. Rời màn khi có thay đổi chưa Lưu nháp phải cảnh báo (QT137)
  18. Đổi SLA phải ghi nhật ký có người, trước/sau, thời gian, lý do — theo khách trả lời STT 2 (QT131)
- **Không chấm, sửa case:** cờ «Kết quả/hoàn thành» không còn ràng buộc «mỗi quy trình một bước» (seed bật 3 bước, chú thích trên màn đã bỏ) → QT98, QT145 là Testcase Issue, gộp vào đợt sửa case theo `Q-MTTQ-120`
- **Còn mở:** `Q-MTTQ-131` chỉ còn câu «Bước đích có gồm chính bước đang sửa» (QT80); `Q-MTTQ-123` chỉ còn câu «hồ sơ áp phiên bản nào» (QT158 + case cần xuất bản)
- **Chấm lại:** `results/quy-trinh/202610061030-cham-lai/` — không chạy lại hệ thống, dùng bằng chứng lượt `202610051757` và `202610051849`
### D-13 · PUB-01: payload an toàn thông tin, ô ngày lịch gốc, kỳ vọng D-08 trong Excel (2026-10-06)
- **Chốt:** 2026-10-06 11:50 · QA (trả lời trực tiếp sau lượt chạy lại đủ 315 case `2026-10-06-chay-lai-full`)
- **Kết luận:**
  1. **Được chạy payload an toàn thông tin của PUB-01 trên UAT** (XSS, `' OR '1'='1`, UNION, nháy đơn, mã hóa percent, thoát thuộc tính). Phạm vi: chỉ gõ vào ô tìm, ô tra cứu mã và tham số URL của trang công khai, không đăng nhập, không lưu dữ liệu. Ngoài phạm vi này, cấm lane `security` ở README §6 vẫn giữ nguyên
  2. **Ô Từ ngày / Đến ngày dùng lịch gốc của trình duyệt (`input type=date`): case kiểm hành vi lịch cho Passed.** Bằng chứng là DOM `type=date` đo trong lượt. Áp cho `PUB01_192, 193, 197, 198, 199, 200, 209, 210, 214, 215, 216, 217`
  3. **Không áp lại thẻ kỳ vọng D-08 vào `testcase_MTTQ.xlsx`.** Runner chạy trên bản sao tạm có áp D-08 bằng `ap-quyet-dinh-pending.js` (biến `PUB_XLSX`)
  4. **Thiếu dữ liệu mẫu thì tự seed `QA-AUTOTEST` rồi test**, dọn sau case theo `D-01`. Không bao gồm sửa Danh mục (`PUB01_083/107/131` cần mục chứa «Nguyễn» trong danh mục — vẫn chờ QA cho phép riêng)
- **Ảnh hưởng:** lượt `buoc4-bosung` (20 case payload + 3 case link hồ sơ) · 12 case lịch gốc · `run-pub01-*.mjs` nhận đường dẫn qua biến môi trường

### D-14 · Đăng nhập: được chạy lane bảo mật trên UAT; đặt lại mật khẩu bộ QA-AT (2026-10-06)
- **Chốt:** 2026-10-06 ~13:45 · QA (chọn «sec_dn» và «tao_qaat» khi hỏi gỡ Blocked)
- **Kết luận:**
  1. **Được chạy 9 case bảo mật của Đăng nhập trên UAT** (`DN_35, 69, 81, 83, 88, 89, 90, 95, 96`): gửi API bỏ kiểm tra giao diện, SQL injection theo thời gian, thiếu/sai token, header và tệp nhạy cảm, GET thay POST, XSS qua `ReturnUrl`/fragment, thêm trường ẩn, http→https. Giữ ràng buộc: không tải nặng, không gửi mật khẩu sai vào tài khoản thật (dùng tên không tồn tại, Q1 chưa chốt), không nhập mật khẩu qua http. Lane `security` của các phân hệ khác (vd 10 case Not test của Quy trình) vẫn cấm
  2. **Được đặt lại mật khẩu bộ fixture `QA-AT-*`** về giá trị ghi trong `automation/qa/account.md` (mật khẩu bị đổi ngày 03/10, không rõ ai). Dùng `PUT /api/identity/users/{id}/change-password` — `PUT /api/identity/users/{id}` trả 200 nhưng bỏ qua trường mật khẩu. Vai trò và đơn vị đọc lại sau khi đổi: giữ nguyên cả 21 tài khoản. Bộ QA-AT có `lockoutEnabled=false` nên đăng nhập sai không khoá
- **Ảnh hưởng:** `testcases/dang-nhap/chay-dang-nhap-bosung2.mjs` · `automation/phanquyen/dat-lai-mk-qaat.js` · lượt chạy lại `QT94, 148, 161–166`

### D-15 · Cấu hình quy trình: lấy UI 05/10 làm kỳ vọng cho 13 case; chốt bộ cột lưới và bộ cờ (2026-10-06)
- **Chốt:** 2026-10-06 · QA chọn «tất cả» trong `testcases/quy-trinh/de-xuat-sua_Q-MTTQ-120_20261006.md` (#1–#13). Chốt một phần `Q-MTTQ-120`
- **Kết luận:**
  1. **Lưới danh sách quy trình có 9 cột theo thứ tự:** MÃ QUY TRÌNH · TÊN QUY TRÌNH · CẤP ĐƠN VỊ · BẢN NHÁP · ĐÃ XB · ĐẦU VÀO · ĐANG HOẠT ĐỘNG · HỆ THỐNG · THAO TÁC
  2. **Màn cấu hình không có cờ «Giao đơn vị phối hợp».** Bộ cờ hành động đặc biệt của mỗi bước gồm 7 cờ: Hủy tiếp nhận · Công khai hồ sơ · Công khai kết quả trả lời · Phân loại hồ sơ · Chỉnh sửa hồ sơ · Chuyển xử lý chính · Xử lý kết quả hồ sơ (tên mới của «Kết quả/hoàn thành»)
  3. **Nút chuyển bước thêm qua popup** «+ Thêm chuyển bước» (Tên hiển thị, Đến bước, Màu, «Yêu cầu nhập lý do»), xoá bằng menu của từng dòng. Hủy popup không thêm dòng
  4. Số dòng lưới không cố định; dòng khác QT_TINH, QT_XA (05/10: `QT_HUY`) chỉ ghi nhận — còn mở trong `Q-MTTQ-120`
- **Ảnh hưởng:** `QT01, 06, 07, 34, 56, 61, 64, 65, 69, 90, 97, 98, 103` (ID sheet) trong `testcases/quy-trinh/tc-data/`. QT97, QT98 vẫn Blocked vì `Q-MTTQ-121`

### D-16 · Gỡ Blocked: Danh mục, Xuất bản, lane bảo mật Quy trình, Skipped (2026-10-06)
- **Chốt:** 2026-10-06 ~14:40 · QA trả lời bảng «Quyết định để gỡ Blocked»
- **Kết luận:**
  1. **Được chạy 7 case Quy trình theo `D-11`** (sửa bản nháp, khôi phục sau từng case): QT97, 98, 148, 106, 107, 109, 122
  2. **Được thêm/ngưng mục `QA-AUTOTEST` ở Danh mục** (Trạng thái, Lĩnh vực, Địa bàn, Đơn vị, Cấp giải quyết) để chạy QT48, 49, TQ01_042/058/074/090/106, PUB01_083/107/131. Dọn và xác minh ngay sau từng case (`D-01`, `D-02`). Thay cho ràng buộc «không sửa Danh mục» ở `D-13` mục 4
  3. **Được Xuất bản quy trình trên UAT** (chốt một phần `Q-MTTQ-122`) với điều kiện: sau mỗi case xuất bản lại nội dung bản đã xuất bản trước đó, đọc lại xác nhận nội dung trùng; lệch thì `CLEANUP_FAILED`, dừng và báo QA. Vẫn không bấm «Xóa bản nháp», «Khôi phục QT tỉnh·xã»
  4. **Được chạy lane `security` cho 10 case Not test của Quy trình** (QT28, 29, 42, 78, 82, 120, 156, 167, 168, 170), không tải nặng
  5. **Đổi sang Skipped:** 9 case Dashboard công khai đã chốt không áp dụng/bỏ qua (PUB01_048, 064, 086, 110, 134, 158, 182, 269, 287 — theo `D-08`, `D-10`) và 5 case cần thao tác hệ điều hành hoặc mắt người (QT20, 30, 36, DN_27, DN_30)
- **Ảnh hưởng:** sheet «Quy trình», «Đăng nhập», «Dashboard công khai», «Dashboard tổng quan»; README §6 ngoại lệ lane `security`

### D-17 · Super admin có toàn quyền; thêm Skipped; tài khoản chỉ xem cấu hình cho QT94 (2026-10-06)
- **Chốt:** 2026-10-06 ~15:10 · QA trả lời bảng «Gỡ Blocked — các quyết định chốt được ngay»
- **Kết luận:**
  1. **Super admin phải có toàn bộ quyền**, kể cả quyền 57 (khôi phục quy trình mặc định). Nút «Khôi phục QT tỉnh·xã» hiện và bấm được với super admin là **đúng thiết kế**. QT147 (kỳ vọng «không vai trò nào có quyền 57») lệch thiết kế → Testcase Issue, ghi Skipped. Vẫn không bấm nút này trên UAT (`D-16` mục 3)
  2. **Đổi sang Skipped:** QT29 (ô Tên bước vốn không bắt buộc, case tự ghi «thì Not test») và QT42 (Loại xử lý chính không có dòng rỗng). PUB01_285, TQ01_137 giữ Blocked
  3. **TQ01_157 giữ Blocked** chờ BA — không dùng quy chuẩn trường thông tin
  4. **QT94: được tạo vai trò + tài khoản `QA-AUTOTEST` chỉ có quyền xem cấu hình quy trình**, dọn (xoá tài khoản, xoá vai trò) và xác minh ngay sau case
  5. **Danh mục dùng chung chỉ ngưng được, không xoá cứng** (QA xác nhận 15:35). «Xóa» trên giao diện danh mục = chuyển «Ngưng dùng/Không hoạt động». Dọn mục `QA-AUTOTEST` ở danh mục = ngưng + xác minh không còn hiện ở droplist liên quan; dòng ngưng còn lại trong danh mục không tính là `CLEANUP_FAILED`. Đơn vị tổ chức thì xoá được (`DeleteModal`) — phải xoá
  6. **TQ01_058 là bug** (QA xác nhận 15:35) → `BUG-LIST.md` L-40, chưa log ADO. **PUB01_131 không phải lỗi** (QA sửa lại 15:36–15:38: «tìm kiếm gần đúng thấy là đúng rồi» — QC-CHUNG-13 đạt khi gõ không dấu tìm gần đúng ra mục có dấu, không bắt buộc quy «Đ» về «D») → chấm Passed, `not-a-bug.md`; L-41 đã gỡ khỏi `BUG-LIST.md`, số L-41 không dùng lại. Đã xoá đơn vị tồn dư «QA-AUTOTEST-FULL-836151» (tạo 21/09, không người dùng/vai trò/đơn vị con/hồ sơ)
- **Ảnh hưởng:** sheet «Quy trình»; runner `chay-wfcfg.mjs` (QT94); `danh-muc/chay-dm-d16.mjs`; `BUG-LIST.md`

### D-18 · Quyền chỉ xem không cần vào màn Cấu hình quy trình (2026-10-06)
- **Chốt:** 2026-10-06 ~15:50 · QA trả lời sau lượt QT94 `results/quy-trinh/202610061547`; chấm lại ở `202610061603`
- **Kết luận:** «quyền view thì không cần xem màn đó đâu» · «quyền chỉ xem thì không thao tác được gì làm thay đổi trạng thái hồ sơ». Vai trò có `CitizenVoice.Workflow` (quyền 38) mà không có 39/40 bị `AccessDenied` ở `/admin/WorkflowConfig` và trang Edit là **đúng** → `not-a-bug.md`. QT94 chấm Passed: kỳ vọng «không đổi được cờ» đạt vì bị chặn từ cửa vào màn
- **Ảnh hưởng:** QT94 (runner `chay-wfcfg.mjs`); kỳ vọng «ADMIN_HDND (quyền 38) xem được» ở blueprint QT161 không còn đúng — câu chữ TC chưa sửa, chờ QA duyệt (`H-01`)

### D-19 · PUB-01: QA duyệt 37 Fail của lượt chạy lại 06/10 (2026-10-06)
- **Chốt:** 2026-10-06 17:39 · QA trả lời danh sách 37 Fail tab «Dashboard công khai» (lượt `results/dashboard-cong-khai/2026-10-06-chay-lai-full/`)
- **Kết luận:**
  1. **Không phải lỗi → Passed:** `PUB01_068, 092, 116, 140, 164` (combobox mặc định hiện tên trường / «Tất cả» thay vì «-- Chọn --» là chấp nhận) · `PUB01_020, 256` (ô mã hồ sơ là ô tìm kiếm, không giới hạn độ dài) · `PUB01_078, 102, 126, 150, 174, 184` (QA thao tác tay thấy combobox đóng được — runner đo sai) · `PUB01_056` (năm hiện tại chỉ có đến tháng hiện tại; năm khác đủ 12 tháng — đo 06/10: Năm 2025 có Tháng 1–12). Mục 3 của `D-09` về đủ 12 tháng chỉ áp cho năm đã qua
  2. **Đổi sang Skipped:** `PUB01_191, 208` (gõ sai định dạng vào ô ngày)
  3. **Log bug:** `PUB01_195, 212` (Từ ngày lớn hơn Đến ngày không báo lỗi) → L-43 · `PUB01_121, 259` gộp một bug (droplist Trạng thái thiếu «Tiếp nhận») → L-44 · `PUB01_270` (nội dung bị cắt không xem được đủ) → L-45, Priority 4
  4. **Nhóm nghi lỗi dụng cụ đo: đo lại** → lượt `results/dashboard-cong-khai/202610061747-nhom-c/`
  5. **`PUB01_038, 054`: Năm/Tháng chỉ lọc biểu đồ, danh sách hồ sơ là phần khác** (QA ~17:55, sau lượt đo lại) → kỳ vọng «danh sách đổi theo Năm/Tháng» sai, nhãn `Testcase Issue`, đổi sang Skipped (cùng cách xử lý PUB01_287 ở `D-16`)
  6. Log ADO iteration `Portal\Sprint 34-2026 form 17-8 to 21-8` (QA xác nhận): L-43 #8222 · L-44 #8223 · L-45 #8224
  7. **Sửa câu chữ TC — QA chọn «tất cả» đề xuất #1–#11 (18:25):** 21 case sửa trên Excel + Sheet (script `testcases/dashboard-cong-khai/sua-tc-d19.mjs`). `PUB01_247` (đề xuất #7, trùng ô Tra cứu nhanh, không thuộc Bộ lọc) → Skipped. testData của `PUB01_038, 054` vẫn ghi «Mục thứ hai, rồi nút Lọc» — không nằm trong đề xuất được duyệt nên chưa sửa
  8. **L-31 #8116 · L-38 #8189 — VERIFIED + regression sạch** (QA duyệt scope vòng 1+2): recheck `results/dashboard-cong-khai/202610061817-verify-l31-l38/` PASS 3/3 mỗi bug; regression `202610061836-regression-l31-l38/` khớp 130/130 → gỡ khỏi `BUG-LIST.md`, comment kết quả lên ADO (giữ Done)
  9. **Phân trang lặp/sót hồ sơ là bug** (đóng `D-10` mục 4) → `BUG-LIST.md` L-46, chỉ ghi sổ, **chưa log ADO** (QA chọn 06/10 ~18:55)
  10. **11 case bị xoá trên sheet là chủ ý** (QA dọn case trùng): `PUB01_033, 034, 212, 219, 221, 230, 249, 256, 290, 305, 312` → xoá theo trên `testcase_MTTQ.xlsx`. `PUB01_289, 290` chạy lại theo kỳ vọng mới đều Passed (`202610061850-pub01-289-290/`)
- **Ảnh hưởng:** tab «Dashboard công khai» trên Google Sheet + `testcase_MTTQ.xlsx`; `not-a-bug.md`; `BUG-LIST.md` L-43..46 (thêm), L-31/L-38 (gỡ)

### D-25 · PUB-01: gỡ 3 case Blocked cuối (2026-10-07)
- **Chốt:** 2026-10-07 09:59 · QA trả lời danh sách Blocked tab «Dashboard công khai»
- **Kết luận:**
  1. **`PUB01_143`: tự tạo hồ sơ** cho đơn vị không có dữ liệu. Cách tạo: import Excel 1 dòng tình trạng «Đã giao sở/ngành», «Đơn vị xử lý chính» = đơn vị cần lọc, «Công khai Dashboard» = Có, tiền tố `QA-AUTOTEST-PUB143-*`; dọn bằng `POST /api/app/petition/{id}/soft-delete` rồi đọc lại danh sách admin và API công khai. Lượt `results/dashboard-cong-khai/202610071006-d20/` → Passed, đã dọn
  2. **`PUB01_263`: không có «ký hiệu trống» nào** — case hiểu là lọc Tất cả, cột Đơn vị xử lý hiện đúng đơn vị của từng hồ sơ. Đóng `Q-MTTQ-142`. Đã sửa câu chữ TC (Excel + Sheet, `sua-tc-d20.mjs`). Lượt `202610071003-d20/` → Passed (10/10 dòng khớp trang chi tiết)
  3. **`PUB01_285`: danh sách phải hiện tổng số hồ sơ** → bug `BUG-LIST.md` L-62, ADO #8227 (iteration `Portal\Sprint 34-2026 form 17-8 to 21-8`, QA chọn). Kỳ vọng TC sửa thành «hiện tổng số hồ sơ đúng theo bộ lọc đang áp»
- **Ảnh hưởng:** tab «Dashboard công khai» + `testcase_MTTQ.xlsx` (PUB01_263, 285); `BUG-LIST.md` L-62; `pending/` (xoá Q-MTTQ-142); README §3

### D-26 · Kết quả giải quyết: đơn vị đang giữ ở bước giải quyết được nhập và ghi đè kết quả (`Q-MTTQ-163`)
- **Chốt:** 2026-10-07 · QA (sau khi xem quan sát UI, chọn «đóng theo A, Sở sau ghi đè kết quả Sở trước là đúng thiết kế»)
- **Kết luận:**
  1. «Kết quả» trong INT02_211/227/243 là **kết quả giải quyết** (`petitionResultContent`, ghi qua `POST /api/app/petition/{id}/upsert-petition-result`), không phải ô kết quả của «Cập nhật tiến độ». Hồ sơ chỉ có **một** kết quả
  2. Chỉ đơn vị **đang giữ hồ sơ ở bước giải quyết** (UBND xã B4, Sở/ngành B5) thấy nút «Nhập kết quả»; khi đã có kết quả nút đổi thành «Sửa kết quả giải quyết». Đơn vị ở bước khác, đơn vị không giữ, đơn vị đã trả hồ sơ đi: không có nút. Admin có nút ở mọi bước
  3. **Đúng thiết kế:** đơn vị giải quyết sau (vd UBND tỉnh giao lại cho Sở khác) ghi đè kết quả của đơn vị trước; nội dung cũ bị thay, không lưu lịch sử trên khối kết quả
  4. «Trả kết quả» ở UBND tỉnh/MTTQ/HĐND là nút chuyển bước, không phải nhập kết quả
- **Đo UAT 2026-10-07** (`results/phanquyen/202610071103-quan-sat-ket-qua/`, ảnh `tinh-17-SO_CT-dang-giu-lan-2__khoi-ket-qua.png`): Sở Công Thương nhận hồ sơ đã có kết quả của Sở Nông nghiệp, thấy «Sửa kết quả giải quyết», ghi đè HTTP 200. Kèm lượt 06/10 `2026-10-06-chay-chua-do/ket-qua-1034Z.json` (admin ghi trước, UBND xã B4 / Sở B5 ghi đè HTTP 200)
- **Ảnh hưởng:** `INT02_227, 243` đổi kỳ vọng Deny → Allow (Excel + Sheet, `testcases/int-02/sua-tc-d21.mjs`), chấm Passed. `INT02_211` (UBND tỉnh B4, Deny) giữ nguyên — vẫn đúng vì B4 tỉnh không phải bước giải quyết. `pending/` và file BA bỏ Q-MTTQ-163; README §3

### D-27 · Đăng nhập: nút con mắt, tài khoản email/SĐT, định dạng SĐT, CSRF, DN_75 là bug (2026-10-07)
- **Chốt:** 2026-10-07 11:17 · QA trả lời danh sách Failed/Blocked tab «Đăng nhập»
- **Kết luận:**
  1. **`DN_21, 23, 25` là Testcase Issue** — form có nút con mắt hiện/ẩn mật khẩu. Đã sửa TC: DN_21 kiểm con mắt bấm hiện/che; DN_23, DN_25 theo thứ tự hiển thị tên → mật khẩu → con mắt → «Ghi nhớ đăng nhập» → «Quên mật khẩu?» → Đăng nhập. Hai control Ghi nhớ và Quên mật khẩu được đưa vào theo màn thật (QA chỉ nêu con mắt)
  2. **`DN_75` là bug** → `BUG-LIST.md` L-64, ADO #8231 (iteration `Portal\Sprint 34-2026 form 17-8 to 21-8`, cùng sprint QA chọn ở `D-25`)
  3. **Q11: tài khoản test `trang`** cho case đăng nhập bằng email/SĐT. Email, SĐT đọc từ API người dùng, ghi trong `automation/qa/account.md`. `lockoutEnabled = true` — không gửi mật khẩu sai vào tài khoản này
  4. **Q14: định danh sai định dạng phải báo «không đúng định dạng»**, không dùng câu chung «Tên đăng nhập hoặc mật khẩu không đúng!». Đúng định dạng mà chưa có tài khoản thì báo câu chung như DN_02. QA chưa chốt câu chữ chính xác — chấm theo nghĩa
  5. **Q13: SĐT hợp lệ chỉ gồm đúng 10 chữ số, bắt đầu bằng 0; không chấp nhận +84**
  6. **Q16: form đăng nhập không bắt buộc token chống CSRF** → DN_83 chỉ chấm không lỗi 500, không lộ kỹ thuật
  7. **Q5 không cần cho DN_95** — DN_95 kiểm thêm trường ẩn có nâng quyền không; so với lần đăng nhập thường của cùng tài khoản là đủ, không cần danh sách menu chuẩn. Đã sửa bước và kỳ vọng DN_95. Q5 còn mở cho DN_24 (chỉ ghi nhận)
- **Lượt chạy:** `results/dang-nhap/2026-10-07-d21/` — 33 case: Passed 12 · Failed 18 · Blocked 3 (DN_47, 48, 50 chờ Q12)
- **Ảnh hưởng:** tab «Đăng nhập» + `testcase_MTTQ.xlsx` + `tc-data/dang-nhap.json` (30 case sửa câu chữ, script `sua-tc-d21.mjs`); runner `chay-dang-nhap-d21.mjs`; `BUG-LIST.md` L-64; `questions_dang-nhap_20261001.md` (đóng Q11, Q13, Q14, Q16)
- **Lưu ý mã:** quyết định này lúc đầu đánh nhầm `D-21`, sau đó thành `D-22`, rồi đổi sang `D-27` khi gộp với origin 08/10 (xem ghi chú đầu file). Tên file, thư mục kết quả (`*-d21`), ghi chú trên sheet Report («Chạy lại theo D-21» / «D-22») và ADO #8231 giữ nguyên — đọc là `D-27`
- **Bị thay một phần:** mục 4 (Q14) và mục 5 (Q13) bị `D-20` (07/10 ~13:44, sau quyết định này) thay: màn đăng nhập không kiểm định dạng, sai định dạng chỉ báo câu chung; luật SĐT 10 chữ số chỉ áp ở màn đăng ký

### D-28 · Phân quyền INT-02: BA trả lời file câu hỏi 06/10 (`Q-MTTQ-143…162`, `Q-MTTQ-96`)
- **Chốt:** 2026-10-07 · BA trả lời `cau-hoi-BA-phan-quyen-20261006.xlsx` (cột «BA chốt», 21/22 câu; Q-MTTQ-163 đã đóng ở D-26) + QA chốt cách hiểu các câu còn mơ hồ (07/10 ~11:40)
- **Kết luận BA:**
  1. `Q-143`, `Q-154`: ADMIN_HDND chỉ quản trị tài khoản khối HĐND, ADMIN_UBND chỉ khối UBND; **không** tạo/gán được ADMIN_SUPER (UAT 03/10 gán được → nếu đo lại vẫn gán được là lỗi)
  2. `Q-144`: Danh mục chỉ ADMIN_SUPER. `Q-145`: Tin tức/CMS cho cả 3 vai quản trị (chức năng dev tự thêm); vai nghiệp vụ và Viewer không vào
  3. `Q-146`: VIEWER_TINH xem toàn tỉnh. `Q-153`: Viewer xem được Báo cáo, không tự lập
  4. `Q-147`: ADMIN_HDND/ADMIN_UBND xem và xử lý hồ sơ «liên quan đến các role thuộc khối» mình
  5. `Q-148`: file đính kèm **vào hồ sơ**: chỉ người gửi, người tạo, ADMIN_SUPER, ADMIN_HDND, ADMIN_UBND, vai Ban dân chủ. File đính kèm **câu trả lời**: đơn vị trả lời + ADMIN_SUPER
  6. `Q-149`: tự lập báo cáo: MTTQ_TINH, MTTQ_XA_PHUONG, HDND_TINH, HDND_XA_PHUONG, UBND_TINH, UBND_XA_PHUONG, SO_NGANH_UBND_TINH, ADMIN_SUPER, ADMIN_HDND, ADMIN_UBND
  7. `Q-150`: đơn vị đang giữ bật/tắt công khai hồ sơ + ADMIN_SUPER; công khai kết quả trả lời do đơn vị xử lý chính + ADMIN_SUPER
  8. `Q-151`: 3 vai quản trị được tạo hồ sơ. `Q-96`: Ban dân chủ được tạo hồ sơ thủ công
  9. `Q-152`: người tạo hồ sơ + ADMIN_SUPER được xóa
  10. `Q-155`: nhiều vai = hợp quyền. `Q-156`: gỡ vai / khóa tài khoản có hiệu lực ngay
  11. `Q-157`: trả lại / mở lại theo cấu hình quy trình. `Q-158`: vai chính thức theo HS-04
  12. `Q-159`: phối hợp nhập kết quả của mình vào phần riêng qua «Cập nhật tiến độ» (nội dung + file)
  13. `Q-160`: hủy tiếp nhận «chỉ ở bước 2 – sau MTTQ tiếp nhận», hủy xong trạng thái «Hủy tiếp nhận», vẫn cho tiếp nhận lại. `Q-161`: Sở không chuyển quy trình
  14. `Q-162`: ai nhấn giải quyết ngay thì người đó nhập kết quả; đã chuyển UBND xã thì UBND xã nhập; tới UBND tỉnh thì Sở được giao xử lý chính nhập
- **QA chốt cách hiểu (07/10):** «bước 2» của Q-160 = **B1 Ban dân chủ** (hiện trạng UAT đúng: nút Hủy chỉ ở B1) · «Trả kết quả» ở luồng tỉnh = **giải quyết ngay** (Q-162) · «liên quan khối» = hồ sơ **đang ở hoặc đã từng qua** đơn vị khối đó (Q-147) · «người tạo» = **đúng tài khoản** đã tạo (Q-152) · ADMIN_HDND/UBND **không** vào màn Vai trò (Q-143) · INT02_309 Passed nếu đủ 12 vai HS-04, 2 vai Ban hợp lệ, vai admin/QA ghi chú (Q-158) · luật cũ bị lật thì **quét case đã Passed, liệt kê cho QA duyệt** rồi mới sửa
- **Dò UI trước khi viết kỳ vọng:** `results/phanquyen/202610071209-do-giai-quyet-ngay/` — bấm «Trả kết quả» (MTTQ tỉnh B2) / «Xử lý ngay» (MTTQ xã B2) thì hồ sơ sang bước con (B7M / B2P) vẫn do đơn vị đó giữ, có nút «Nhập kết quả», ghi kết quả HTTP 200. Đã xóa mềm 2 hồ sơ QA-AUTOTEST và đọc lại
- **Luật sửa:** `docs/phanquyen/nghiep-vu.md` R-03, R-07, R-07b (hết hiệu lực), R-10, R-11, R-13, R-02c; thêm R-02d, R-02e, R-17…R-22; bảng §2.2, §2.3
- **Ảnh hưởng:** 73 case sheet «phân quyền» đổi kỳ vọng (Excel + Sheet, `testcases/int-02/sua-tc-d23.mjs`); `INT02_310` giữ Blocked (kỳ vọng trong file TC vẫn «TBD — cấp Ban đứng trên tỉnh»; BA trả lời Q-96 chỉ chọn «A. CÓ» = Ban được tạo hồ sơ, **chưa** nói phạm vi dữ liệu của Ban — câu «Ban quyền trùng MTTQ cùng cấp» trong file câu hỏi là QA đo UAT 06/10, không phải BA chốt; tài khoản Ban tỉnh đã đăng nhập được 07/10). `pending/` xoá Q-MTTQ-143…162 và Q-MTTQ-96; README §3
- **Đề xuất chờ QA duyệt (chưa sinh):** case «hủy tiếp nhận → trạng thái Hủy tiếp nhận → tiếp nhận lại» (Q-160); case «Ban dân chủ tạo hồ sơ thủ công» (Q-96); case «đơn vị trả lời đính kèm file câu trả lời» (Q-148)
- **Đợt 2 (QA duyệt 07/10 ~13:00):** 9 case đã Passed nhưng kỳ vọng theo luật cũ — `INT02_148, 164, 180, 196, 212, 228, 244` (Sheet ghi Allow hủy tiếp nhận ngoài B1, trái R-19; Excel đã ghi Deny), `INT02_049` (câu R-07 cũ), `INT02_117` (Viewer tỉnh theo R-10 mới). Sửa bằng `testcases/int-02/sua-tc-d23-dot2.mjs`, chạy lại `results/phanquyen/202610071258-d23/` — cả 9 Passed
- **Cổng bug (QA 07/10):** xác nhận bug `INT02_275` (L-65), `086/087` (L-66), `045` (L-67), `100/102` (L-68) — ghi `defects/BUG-LIST.md`, **chưa log ADO** theo QA. `286/288` và `290/292` chưa phải bug: hỏi lại BA (`Q-MTTQ-166`, `Q-MTTQ-167`)
- **INT02_310 (QA 07/10):** chỉ kiểm «Ban dân chủ tạo được hồ sơ thủ công» (Q-96); phạm vi dữ liệu của Ban mở `Q-MTTQ-165`. Lượt `202610071314-d23`: form tạo của Ban tỉnh báo «Không có đơn vị nào có địa bàn trong phạm vi» → QA chốt `Blocked` (DATA), QA kiểm cấu hình địa bàn đơn vị Ban
### D-29 · INT-07 hủy tiếp nhận: đóng phần chính `Q-MTTQ-108`, `Q-MTTQ-113` bằng câu BA trả lời `Q-MTTQ-160`
- **Chốt:** 2026-10-07 · BA trả lời `Q-MTTQ-160` trong `cau-hoi-BA-phan-quyen-20261006.xlsx`, nguyên văn: «Chỉ để ở bước 2 - Sau MTTQ tiếp nhận. Hủy xong thì ở trạng thái Hủy tiếp nhận. Nhưng vẫn cho phép tiếp nhận lại» · QA duyệt dùng câu này đóng Q-108/Q-113 (07/10 ~13:00)
- **Kết luận:**
  1. `Q-108`: «hủy mềm» = **đổi trạng thái** sang «Hủy tiếp nhận» (`CANCELLED`), không chuyển vào «Xem hồ sơ đã xóa» — khớp quan sát UAT 02/10 (`results/huy-ho-so/202610020943/`)
  2. `Q-113`: hồ sơ đã hủy **được tiếp nhận lại**
- **Chưa trả lời — tách sang `Q-MTTQ-164`:** hồ sơ đã hủy hiện ở chế độ xem nào, đơn vị giữ / giai đoạn sau hủy, Tổng quan có đếm không; ai tiếp nhận lại, bằng nút nào, về bước nào; đơn vị phối hợp còn quyền gì
- **Cần đo lại:** UAT 02/10 sau hủy chỉ còn nút «Danh sách» và «Lịch sử xử lý chi tiết», không thấy đường tiếp nhận lại — nếu đo lại vẫn vậy là lệch câu BA (đưa `analyze-failure`, không tự log bug)
- **Ảnh hưởng:** `pending/` xoá Q-108, Q-113, thêm Q-164; README §3 dòng «Hủy hồ sơ nhập sai (INT-07)»

### D-30 · INT-02 bổ sung: 5 case lane bảo mật upload đổi sang Skipped (2026-10-08)
- **Chốt:** 2026-10-08 18:37 · QA (trả lời trực tiếp sau lượt `202610081718-bo-sung`: «những case bảo mật cho skipped đi»)
- **Kết luận:** `INT02_356` (EICAR), `357` (zip lồng nhiều lớp), `358` (tên file `../`, `<script>`, byte rỗng), `359` (SVG/HTML có script, polyglot), `374` («Số văn bản» chứa script) ghi **Skipped**, không chạy trên UAT. Cấm lane `security` ở README §6 giữ nguyên cho INT-02 — không mở ngoại lệ như `D-13`, `D-14`, `D-16`
- **Ảnh hưởng:** sheet «phân quyền» 5 dòng trên; `results/phanquyen/202610081718-bo-sung/BATCH-REPORT.md` mục Blocked