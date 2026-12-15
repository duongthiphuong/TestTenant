# Quyết định đã chốt — CongDuc

Agent bắt buộc đọc trước khi làm (`K-04`). Chưa ai chốt thì thuộc `pending/`.

---

### D-01 · Tên thư mục repo là CongDuc
- **Chốt:** 2026-11-17 · QA (Phuong)
- **Kết luận:** folder dự án = `projects/CongDuc/`. Brand trên UI hiện là «Di tích» — không đổi tên folder theo brand cho tới khi Q-CONGDUC-10 chốt tên báo cáo.
- **Ảnh hưởng:** mọi đường dẫn báo cáo, `bug-routing.yml`, mã câu hỏi `Q-CONGDUC-*`.

### D-02 · UAT được mutate dữ liệu
- **Chốt:** 2026-11-18 · QA (Phuong) — đóng Q-CONGDUC-01
- **Kết luận:** trên `https://congduclangson.ddns.net/` **được** tạo / sửa / xoá dữ liệu khi test.
- **Ảnh hưởng:** case ghi được chạy; bắt buộc cleanup sau case (`D-01` framework); prefix `QA-AUTOTEST` phải dọn trước khi báo xong.

### D-03 · UAT không chứa dữ liệu thật của người dùng
- **Chốt:** 2026-11-18 · QA (Phuong) — đóng Q-CONGDUC-02
- **Kết luận:** môi trường UAT **không** có dữ liệu thật người dùng.
- **Ảnh hưởng:** không cần cảnh báo ⛔ PII môi trường; vẫn không ghi credential / PII vào artifact (`D-04` framework).

### D-04 · Phạm vi đợt này = thanh toán QR (bán vé + công đức)
- **Chốt:** 2026-11-18 · QA (Phuong) theo Dev (Minh) · **xác nhận lại 2026-12-01** (Phuong)
- **Kết luận:** tập trung test **thanh toán QR** đang áp dụng vào hai chức năng **bán vé** và **công đức**. CMS host / multi-tenant / biên tập **ngoài** đợt này trừ khi QA mở rộng.
- **Ảnh hưởng:** README §3 · §4.1–4.2; chưa đủ để đóng hết Q-CONGDUC-03 (vẫn thiếu đặc tả đầy đủ / entry URL).

### D-05 · Mock VietinBank mặc định auto-pay ~3 giây sau khi xuất/tạo QR
- **Chốt:** 2026-11-18 · Dev (Minh) + đối chiếu mock UI (log «auto-pay sau 3s»; Settings «Tự động thanh toán khi tạo QR») · **xác nhận lại 2026-12-01** (Phuong theo Minh)
- **Kết luận:** sau khi tạo QR thành công, simulator tự gửi thanh toán/notify; cấu hình hiện ~**3 giây**. Tester vẫn có thể vào mock xác nhận Pay thủ công hoặc đổi kịch bản.
- **Ảnh hưởng:** case happy path chờ ≥3s (+ buffer); case lỗi phải **tắt/đổi** auto-pay trước; trả về mặc định sau case (README §7).

### D-06 · UAT không nối ngân hàng thật — dùng mock VietinBank
- **Chốt:** 2026-11-18 · Dev (Minh) · **xác nhận lại 2026-12-01** (Phuong: mock do Minh làm; login `vtb_sim_admin` trong `account.md`)
- **Kết luận:** không assert hành vi NH production. Dụng cụ: `https://vietinbank-simulator.ddns.me/` (Pay theo hóa đơn/QR sinh từ hóa đơn, Balance CK trực tiếp không hóa đơn, kịch bản lỗi, đối soát).
- **Ảnh hưởng:** mọi báo cáo thanh toán ghi cả URL CongDuc và URL mock (`E-02`).

### D-07 · Entry UI bán vé / công đức trên UAT (đo UI 2026-11-18)
- **Chốt:** 2026-11-18 · QA probe UI — đóng Q-CONGDUC-11
- **Kết luận:** Nghiệp vụ nằm trên **tenant di tích**, không phải host Default.
  - Site mẫu: `…/denkycung` (Đền Kỳ Cùng), `…/denmaudongdang` (Đền mẫu Đồng Đăng); root `…/congduclangson` (Công Đức Lạng Sơn) quản lý nhiều đền.
  - **Công đức (public):** `/{tenant}/#dt-cong-duc` — form + «Tạo mã QR» / «Xác nhận & tạo mã QR».
  - **Bán vé:** `/{tenant}/ban-ve` (quầy), `/{tenant}/mua-ve` (online), `/{tenant}/soat-ve`.
  - **Admin:** `/{tenant}/Admin` → menu **CÔNG ĐỨC** / **BÁN VÉ** (vd Dashboard `…/Admin/Merit/CongDuc/Dashboard`, `…/Admin/Merit/BanVe/…`).
  - Feature: `Merit.CongDuc`, `Merit.BanVe`, `Portal.Payment` (Penny).
- **Ảnh hưởng:** mọi case thanh toán QR bắt đầu từ URL tenant trên; host `congduclangson.ddns.net/` alone không đủ.

### D-08 · Mô hình tiền: bỏ quỹ nhiều loại — chỉ tiền mặt và chuyển khoản
- **Chốt:** 2026-11-18 · QA (Phuong) — brainstorm sau biên bản họp 18/11
- **Kết luận:** **không** dùng mô hình nhiều quỹ / phân bổ quỹ. Chỉ chia **tiền mặt** và **chuyển khoản** (tiền gửi).
- **Ảnh hưởng:** kỳ vọng UI/admin quỹ; không assert «chờ phân bổ → quỹ công đức» trừ khi Dev còn UI cũ chưa gỡ (khi đó ghi lệch docs↔hệ).

### D-09 · Phiếu công đức in lên phôi sẵn có của khách
- **Chốt:** 2026-11-18 · QA (Phuong)
- **Kết luận:** **đã có** mẫu phôi; QA/Dev **sẽ xin file mẫu từ phía khách**. Không bịa layout phiếu khi chưa có file.
- **Ảnh hưởng:** case in phiếu → BLOCKED cho tới khi có file phôi trong `Docs/` hoặc `shared/`.

### D-10 · Tra cứu phiếu công đức online đã có
- **Chốt:** 2026-11-18 · QA (Phuong)
- **Kết luận:** chức năng tra cứu phiếu online **đã có** (khác ghi chú nháp biên bản «chưa gắn link»).
- **Ảnh hưởng:** được đưa vào scope probe/TC khi cần; entry URL cụ thể: Q-CONGDUC-18.

### D-11 · «Tạm dừng bán vé xe» = ẩn chức năng
- **Chốt:** 2026-11-18 · QA (Phuong)
- **Kết luận:** bán vé xe **ẩn** khỏi thí điểm (không test / không coi là thiếu sót nếu không thấy trên UI thí điểm).
- **Ảnh hưởng:** không FAIL vì thiếu bán vé xe; module BanVe tham quan vẫn theo D-04.

### D-12 · Tenant Đồng Đăng — STK/Penny seed sau
- **Chốt:** 2026-11-18 · QA (Phuong)
- **Kết luận:** cấu hình tài khoản nhận / Penny cho `denmaudongdang` **seed sau**. Trước đó không lấy Đồng Đăng làm tenant chính cho case QR thanh toán.
- **Ảnh hưởng:** tenant test QR mặc định = `denkycung`; Đồng Đăng → BLOCKED hoặc ngoài scope cho tới khi seed.

### D-13 · Căn cứ pháp lý công đức = TT 04/2023/TT-BTC
- **Chốt:** 2026-11-18 · QA (Phuong) — đối chiếu Thư viện pháp luật / Cục Di sản
- **Kết luận:** file trong `legal_refs/TT-04-2023-TT-BTC.md`. Biên bản họp nháp ghi «NĐ 04/2023» / «Thông tư 25» **không** dùng để assert — NĐ 04/2023/NĐ-CP (lao động) và TT 25/2022/TT-BTC (phí chứng khoán) không phải văn bản công đức.
- **Ảnh hưởng:** mọi assert pháp lý công đức phải trích điều khoản từ file `legal_refs` (`K-01`).

### D-14 · Gen/run TC trên UAT; CCU trên Product QC (+ sandbox đa client)
- **Chốt:** 2026-12-01 · QA (Phuong) — đóng Q-CONGDUC-24
- **Kết luận:**
  - **Gen testcase** và **run-tc** → UAT Lạng Sơn `https://congduclangson.ddns.net/` (tenant QR mặc định `denkycung`) + mock `https://vietinbank-simulator.ddns.me/`
  - **CCU / performance** → Product QC `https://congduc-qc.qchub.vn/` (`product_qc_admin` / `host_admin_qc`); ghi `env: product-qc` (không `prod`)
  - Mock CCU **đa client** — mọi thao tác Pay/Balance/Settings phải chọn Client **Công Đức QC**
  - CCU chuyển tiền gồm hai scenario tuần tự: QR/công đức trên product rồi CK trực tiếp trên sandbox; ramp mặc định 1→5→10 VU; báo cáo OBSERVATION (không SLA)
  - API tạo QR public quan sát trên product-QC: `POST /cong-duc-online/create` (JSON `amount`, `donorName`, …). STK nhận Balance mặc định quan sát: `116002680669`
- **Ảnh hưởng:** `Docs/NOTES-GEN-RUN.md` · `README.md` §6 · fingerprint `E-02` (product URL + sandbox URL + tên Client khi CCU) · tooling `automation/ccu-payment/`

### D-15 · ADO log bug CongDuc = Portal / Portal Merit
- **Chốt:** 2026-12-08 · QA (Phuong) — đóng Q-CONGDUC-08
- **Kết luận:**
  - ADO project: **Portal** · team: **Portal Team** · area: **`Portal\Portal Merit`**
  - Work item type: **Issue** (cùng quy ước board Portal)
  - Iteration khi log: theo sprint đang mở trên board (hiện `Portal\Sprint 34-2026 form 17-8 to 21-8`)
  - Sổ gốc: `projects/CongDuc/defects/BUG-LIST.md`
- **Ảnh hưởng:** `bug-routing.yml` route CongDuc · `README.md` §9 · skill `log-bug`

