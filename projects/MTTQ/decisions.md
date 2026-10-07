# Quyết định đã chốt — MTTQ Cao Bằng

Agent bắt buộc đọc trước khi làm (`K-04`). Chưa ai chốt thì thuộc `pending/`.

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
