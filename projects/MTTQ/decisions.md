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
