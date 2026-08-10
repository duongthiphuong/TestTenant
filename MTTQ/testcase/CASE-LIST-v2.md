# CASE LIST v2 — MTTQ Cao Bằng "Lắng nghe dân nói"

Ngày: 2026-08-06. Bản v2 chỉnh sửa & bổ sung từ `CASE-LIST-generated.md` (v1, 148 case) theo kết quả
review Senior QA. Nguồn: `MTTQ/docs/danh-sach-chuc-nang-CHINH-THUC.xlsx` (hard rule, 30 chức năng chính thức) +
`HS-03_Danh_muc_chuc_nang.docx` + `WORKFLOW_V4.md` + `ROLE_PERMISSION_MATRIX_V4.md` +
`TEST_CHECKLIST_V4.md` + `SECURITY_NOTICE.md` + `00_PHAN_TICH_VA_CAU_HOI_LAM_RO.md` + thực nghiệm UAT
2026-08-06 (báo cáo đợt đó đã xoá 2026-08-10 vì mô tả luồng cũ — các mốc `Trace: BATCH-20260806#…` bên dưới nay chỉ là dấu vết ngày khảo sát, không tra ngược được nữa).

**Chưa chạy case nào trong file này.** Không có field `status`/PASS/FAIL/BLOCKED. Bằng chứng thực nghiệm
đã có được ghi ở field `Trace:` riêng (KHÔNG phải trạng thái case, chỉ là tham chiếu tài liệu).

> ## ⚠ ĐỌC §0.4 TRƯỚC (PART 2, cuối file)
>
> Khảo sát UAT **2026-08-10** cho thấy quy trình và mô hình phân quyền **đã thay đổi căn bản** so với
> snapshot 2026-08-06 mà PART 1 dựa vào. Những phần sau của PART 1 **không còn đúng**:
>
> - **§0.3 FIXTURE** — `FIX-11`/`FIX-12` giả định phải tự tạo tài khoản từ số không → thay bằng `FIX-13`…`FIX-19` (§0.6)
> - **GIỚI HẠN #1** — "chỉ có 1 tài khoản `admin`" → sai, tài khoản theo vai trò đã tồn tại
> - **GIỚI HẠN #3** — dãy bước `QT_XA` B1→B10 và mọi tên nút → **không nút nào còn tồn tại**
> - **GIỚI HẠN #6/#7** (`PHÁT HIỆN-B`, `Q-MTTQ-29`) — **đã đóng** bằng thực nghiệm, xem §0.4
> - **§0.2** `{linhVucLon}`, `{tongHoSo}`, `{hoSoQuaHan}` — số liệu và danh mục lĩnh vực đã đổi
> - **Mục lục** — phân hệ `WF` (41 case) phải viết lại toàn bộ theo cấu hình quy trình động
>
> Phân hệ `PUB` bên dưới (54 case) **chưa được rà lại** theo thay đổi này — xem §0.7.

## 0. NHỮNG GÌ ĐÃ THAY ĐỔI SO VỚI v1

| # | Vấn đề ở v1 | Xử lý ở v2 |
|---|---|---|
| 1 | 13 case có "Kỳ vọng: Chưa rõ / Chưa xác định" | Chuyển sang **Phụ lục A — DISCOVERY (D-01…D-18)**; case nào giữ lại thì viết kỳ vọng **bất biến** kiểm được |
| 2 | 19 FLAG chứa kết quả chạy ("Đã CHẠY THẬT PASS") | Tách sang field **`Trace:`** riêng |
| 3 | 3 ID `Chờ đặc tả` mượn sai từ dự án Lumina | Đánh số riêng **Q-MTTQ-22…32** (Phụ lục C) |
| 4 | Kỳ vọng đòi log/DB nhưng steps không kiểm | Mọi case đều có bước **`VERIFY:`** tường minh |
| 5 | Hardcode mã hồ sơ/số liệu volatile | Tham số hoá qua **§0.2 Dữ liệu môi trường** |
| 6 | Case gộp nhiều đối tượng (INT-02.8, 02.10, INT-03.2) | Tách 1 case = 1 điều kiện; hoặc bảng data-driven |
| 7 | WF-02.3 trùng WF-07.1 | Xoá, để dòng tham chiếu |
| 8 | Nhãn Positive/Negative sai | Sửa; thêm chiều **Loại kiểm thử** (Functional/Security/UI/Perf/Data) |
| 9 | Precondition dây chuyền dễ gãy | Thêm **§0.3 FIXTURE** — 8 hồ sơ dựng sẵn ở 8 trạng thái, case chạy độc lập |
| 10 | 16 FLAG văn xuôi dài | Chuẩn hoá **tag ngắn** (§0.1) |
| 11 | Không có ma trận truy vết | **Phụ lục B** — map 154 mục `□` của `TEST_CHECKLIST_V4.md` ↔ case ID |
| 12 | Không có teardown, dữ liệu test lọt cổng công khai | Thêm phân hệ **CLN — Dọn dẹp bắt buộc** (P0) |
| 13 | Lạm phát P0 (43%), edge case 2%, không có case bảo mật | Siết quy tắc ưu tiên (§0.1); thêm phân hệ **SEC** (12 case) + **PERF** (4 case) + 40 case negative/edge |
| 14 | Thiếu case theo đặc tả gốc | Bổ sung: phiên có thời hạn, đăng xuất, % tiến độ, tài liệu tiến độ, nội dung trả lời, tệp kết quả, **B10 Lưu trữ**, từ chối duyệt, 4 mẫu + 9 mục báo cáo, đối chiếu số liệu báo cáo, soft-delete |

## 0.1 QUY ƯỚC

**Định dạng case:** `**MÃ** [Ưu tiên · Loại luồng · Loại kiểm thử] Tiêu đề`

- **Ưu tiên** — `P0` chỉ khi: (a) luồng chính bắt buộc nghiệm thu, HOẶC (b) bảo mật / dữ liệu cá nhân /
  toàn vẹn dữ liệu. Mọi thứ khác là `P1`/`P2`. Mục tiêu P0 ≤ 25% tổng số case.
- **Loại luồng** — `Positive` (đầu vào & luồng hợp lệ) · `Negative` (đầu vào sai / hành vi sai luồng /
  khẳng định phủ định) · `Edge` (giá trị biên, đồng thời, bất thường).
- **Loại kiểm thử** — `Functional` · `Security` · `UI` · `Perf` · `Data` (đúng đắn số liệu/lưu trữ).

**Các field:**

| Field | Ý nghĩa |
|---|---|
| `TĐK:` | Tiền điều kiện — nêu **trạng thái cụ thể**, ưu tiên trỏ tới fixture `FIX-xx` |
| `Bước:` | Có ít nhất 1 bước `VERIFY:` — nơi thực sự đối chiếu kỳ vọng |
| `Dữ liệu:` | Giá trị cụ thể hoặc tham số `{...}` từ §0.2 |
| `Kỳ vọng:` | Tiêu chí PASS/FAIL **kiểm được**. Không được ghi "chưa rõ" |
| `Dọn:` | Bước hoàn nguyên (chỉ ghi khi case tạo/đổi dữ liệu) |
| `FLAG:` | **Chỉ tag** (bảng dưới) + tối đa 1 dòng ghi chú |
| `Trace:` | Bằng chứng đã có, dạng `BATCH-20260806#<mục>` |
| `Hỏi:` | `Q-MTTQ-xx` (Phụ lục C) hoặc `#n` của `00_PHAN_TICH` |
| `Vai trò:` | Tài khoản/role cần có để chạy |

**Tag FLAG hợp lệ:**

| Tag | Nghĩa |
|---|---|
| `BLOCKED-NO-ACCOUNT` | Cần tài khoản chưa tồn tại → gỡ chặn sau khi chạy `SYS-01.1` |
| `NEEDS-UI-DISCOVERY` | Chưa xác định được màn hình/nút thật → xem `D-xx` |
| `MANUAL-ONLY` | Không tự động hoá được (CAPTCHA, đọc email, clipboard) |
| `VERIFIED-20260806` | Đã có bằng chứng thực nghiệm ở `Trace:` |
| `SUSPECTED-GAP` | Nghi lỗi/thiếu chức năng — cần đối chiếu dev trước khi kết luận FAIL |
| `DESTRUCTIVE` | Có thể phá hỏng môi trường/tài khoản — chạy cuối batch, không chạy trên `admin` |
| `DEPENDS:<mã>` | Phụ thuộc case khác |
| `TOOL-DEVTOOLS` | Cần DevTools/HTTP client, không thao tác qua UI |

## 0.2 DỮ LIỆU MÔI TRƯỜNG (snapshot 2026-08-06 — cập nhật 1 chỗ duy nhất tại đây)

| Tham số | Giá trị snapshot | Cách lấy lại |
|---|---|---|
| `{URL}` | `https://ubmattran-caobang.ddns.net/` | cố định |
| `{TK_ADMIN}` | `admin` / `${MTTQ_ADMIN_PASSWORD}` | cố định |
| `{tongHoSo}` | 638 | thẻ "Tổng kiến nghị" trang chủ |
| `{soTrangNoiBo}` | 65 | cuối bảng `/admin/Home` |
| `{hoSoQuaHan}` | 633 | thẻ "Quá hạn xử lý" |
| `{linhVucLon}` | "QUY HOẠCH, ĐẦU TƯ KẾT CẤU HẠ TẦNG…" (215 hồ sơ) | dropdown "Lĩnh vực" |
| `{soDonVi}` | >150 | dropdown "Đơn vị xử lý" |
| `{hoSoThat_anDanh}` | `KN-20260806-28235FF0` | hồ sơ thật, **chỉ đọc, KHÔNG mutate** |
| `{maHoSo_B1}`…`{maHoSo_B8}` | do fixture sinh | xem §0.3 |
| `{maTraCuu_Bx}` | do fixture sinh | cấp khi tạo hồ sơ |

> Mọi số liệu snapshot chỉ dùng cho case dạng "hợp lý/khớp tương đối". Case khẳng định tuyệt đối phải
> đọc lại giá trị hiện thời trong chính bước `VERIFY:`.

## 0.3 FIXTURE — dựng trước khi chạy suite (bắt buộc)

Mục tiêu: cắt dây chuyền phụ thuộc của v1 (toàn bộ WF dùng chung 1 hồ sơ). Mỗi hồ sơ fixture độc lập,
tiền tố `QA-AUTOTEST`, tạo qua `/admin/Petitions/CreateManual` rồi đẩy tới bước tương ứng.

| Fixture | Trạng thái cần đạt | Phục vụ |
|---|---|---|
| `FIX-01` | B1 Tiếp nhận (chưa bấm gì) | PUB-01.1, INT-07.1, INT-07.4 |
| `FIX-02` | B2 Phân loại (đã "Vào hàng xử lý") | WF-01.2/1.3/1.4, INT-07.2 |
| `FIX-03` | B3 Phân loại/chuyển UBND | WF-02.x, WF-07.1, WF-08.2 |
| `FIX-04` | B4 Tiếp nhận theo thẩm quyền | WF-03.x, WF-07.2 |
| `FIX-05` | B5 Đang xử lý, **chưa** bấm "Bắt đầu" | WF-05.6, WF-04.1 |
| `FIX-06` | B5 Đang xử lý, **đã** "Bắt đầu" | WF-04.2…4.8, TA-01.x |
| `FIX-07` | B6/B7 chờ duyệt, đã nộp KQ | PUB-06.4, WF-06.x, WF-07.3 |
| `FIX-08` | B8 đã công khai kết quả | PUB-06.5, WF-09.x, SYS-03.1 |
| `FIX-09` | Hồ sơ ẩn danh, đã qua B1 | PUB-01.5, PUB-06.3, SEC-03, SEC-04 |
| `FIX-10` | Hồ sơ đã Hủy tiếp nhận | PUB-01.3, INT-07.5 |
| `FIX-11` | 3 tài khoản: `QA-AT-mttq-xa`, `QA-AT-hdnd-xa`, `QA-AT-ubnd-xa` | toàn bộ case phân quyền |
| `FIX-12` | 2 tài khoản khác đơn vị cùng cấp + 1 VIEWER | INT-02.x, SEC-05 |

**Thứ tự chạy bắt buộc:** `SYS-01.1` (tạo tài khoản) → `FIX-11/12` → phần còn lại → `CLN-01/02`.

## GIỚI HẠN CẦN BIẾT

1. **Chỉ có 1 tài khoản `admin`** khi bắt đầu → **25 case v1 bị chặn**. `SYS-01.1` là case chặn cổ chai,
   phải chạy đầu tiên. Case cần role khác đều có `FLAG: BLOCKED-NO-ACCOUNT`.
2. **Dữ liệu UAT là dữ liệu thật của công dân** ({tongHoSo}+ hồ sơ). Mọi dữ liệu tạo mới PHẢI có tiền tố
   `QA-AUTOTEST`; KHÔNG mutate hồ sơ có sẵn; **bắt buộc chạy `CLN-01/CLN-02` cuối batch** — bộ case này
   đẩy hồ sơ test lên **cổng công khai thật**, để lại là sự cố vận hành, không phải rác kỹ thuật.
3. **Tên bước/nút theo thực nghiệm 2026-08-06, KHÁC `WORKFLOW_V4.md`.** Quy trình cấu hình động tại
   `/admin/WorkflowConfig`: `QT_XA` (đã dò B1→B10) và `QT_TINH` (**chưa dò** — xem `D-11`).
   `QT_XA`: B1 Tiếp nhận ("Vào hàng xử lý") → B2 Phân loại lĩnh vực·địa bàn·cấp ("Phân loại MTTQ → HĐND"
   / "Giải quyết ngay" / "Vượt thẩm quyền → MTTQ tỉnh tiếp nhận lại") → B3 Phân loại/chuyển UBND
   ("HĐND chuyển UBND" / "HĐND xã trình lên MTTQ tỉnh") → B4 Tiếp nhận theo thẩm quyền ("UBND giao /
   tiếp nhận") → B5 Đang xử lý ("Bắt đầu", "Cập nhật tiến độ", "Sẵn sàng nộp KQ") → B6 Nộp kết quả
   ("Nộp kết quả") → B7 Phê duyệt ("Duyệt & công khai") → B8 Công khai → **B10 Lưu trữ** ("Lưu trữ").
   **B9 không tồn tại trong dãy quan sát được → `Q-MTTQ-24`.**
4. **Câu hỏi #7 đã đóng bằng thực nghiệm:** HĐND phải phê duyệt trước khi công khai; tick "Công khai kết
   quả" lúc nộp KHÔNG công khai ngay. WF-05.2 / PUB-06.4 dùng kỳ vọng này làm chuẩn.
5. **PHÁT HIỆN-A** (`Q-MTTQ-28`): sau khi duyệt, tra cứu bằng mã lên "Đã có kết quả" ngay, nhưng hồ sơ
   KHÔNG tự vào danh sách trang chủ (badge "Ẩn trang chủ" không đổi) → nghi có lớp công khai thứ 2.
   Liên quan: PUB-01.2, WF-06.3, WF-06.4.
6. **PHÁT HIỆN-B** (`Q-MTTQ-29`): chưa xác nhận model 10 role tĩnh của `ROLE_PERMISSION_MATRIX_V4.md` còn
   đúng, hay đã đổi sang gắn quyền theo "loại đơn vị kỹ thuật" cấu hình theo TỪNG BƯỚC (thấy ở
   `/admin/WorkflowConfig` B1: checkbox MTTQ/HĐND/UBND/Sở-ngành/Khác/Hệ thống). Liên quan: toàn bộ INT-02.
7. **`danh-sach-chuc-nang-CHINH-THUC.xlsx` ghi "Phân quyền 12 vai trò" nhưng ma trận V4 chỉ có 10 role code** →
   chênh 2 vai trò chưa xác định danh tính. Xem `Q-MTTQ-29`.

## MỤC LỤC & SỐ LƯỢNG CASE

| Phân hệ | v1 | v2 | Ghi chú |
|---|---|---|---|
| PUB — Công khai | 35 | **54** | +19 (upload độc hại, tệp công khai, rate limit, biên phân trang) |
| INT — Nội bộ | 43 | **60** | +17 (phiên/đăng xuất/mật khẩu, tách case gộp, soft-delete, import) |
| WF — Quy trình | 27 | **41** | +14, −1 trùng (thêm % tiến độ, nội dung/tệp kết quả, từ chối duyệt, **WF-09 Lưu trữ**) |
| TA — Giao việc | 7 | **7** | 2 case chuyển sang DISCOVERY, +2 case SLA |
| RPT — Báo cáo | 19 | **23** | +4 (đối chiếu số liệu, 4 mẫu, 9 mục, phạm vi tra cứu) |
| SYS — Hệ thống | 12 | **15** | +3 (**SYS-05 WorkflowConfig**) |
| **SEC — Bảo mật (mới)** | 0 | **12** | XSS, PII, mã tra cứu, CSRF, đồng thời, headers |
| **PERF — Hiệu năng (mới)** | 0 | **4** | tải danh sách, trang chủ, export, sinh báo cáo |
| **CLN — Dọn dẹp (mới)** | 0 | **2** | bắt buộc cuối batch |
| EXT — Ngoài phạm vi | 5 | **2** | 3 case chuyển sang DISCOVERY |
| **Tổng case thực thi** | **148** | **220** | |
| Phụ lục A — DISCOVERY | 0 | **18** | không tính là case |

---

## PUB — Phân hệ công khai

### PUB-01 Dashboard công khai

**PUB-01.1** [P0 · Negative · Functional] Hồ sơ chưa qua B1 không hiển thị trên Dashboard công khai
- TĐK: `FIX-01` (hồ sơ ở B1, chưa bấm "Vào hàng xử lý").
- Bước: 1) Lấy `{maHoSo_B1}` / 2) Mở `{URL}` / 3) Nhập mã vào ô "Tìm theo mã hồ sơ, nội dung…" / 4) VERIFY: bảng "Danh sách hồ sơ kiến nghị" không có dòng nào khớp mã / 5) VERIFY: lọc theo lĩnh vực của hồ sơ, duyệt hết các trang, mã không xuất hiện
- Dữ liệu: `{maHoSo_B1}`
- Kỳ vọng: 0 kết quả ở cả 2 cách tìm. Không có lỗi trang.
- FLAG: `VERIFIED-20260806` gián tiếp qua `/tra-cuu`, chưa kiểm bảng trang chủ.
- Trace: BATCH-20260806#PUB-06
- Vai trò:

**PUB-01.2** [P0 · Positive · Functional] Hồ sơ đã qua B1 xuất hiện trên Dashboard với nhãn hợp lệ
- TĐK: `FIX-02` (đã "Vào hàng xử lý", chưa nộp kết quả).
- Bước: 1) Mở `{URL}` / 2) Tìm theo `{maHoSo_B2}` / 3) VERIFY: có đúng 1 dòng / 4) VERIFY: đọc cột Trạng thái / 5) VERIFY: xem HTML source của dòng đó
- Dữ liệu: `{maHoSo_B2}`
- Kỳ vọng: Hồ sơ xuất hiện; cột Trạng thái là 1 trong các nhãn tiếng Việt của dropdown lọc ("Phân loại / chuyển xử lý", "Đang xử lý"); HTML source KHÔNG chứa chuỗi `B2`, `MTTQ đã phân loại`, hay bất kỳ mã stage nội bộ nào.
- FLAG: `SUSPECTED-GAP` thời điểm hồ sơ vào danh sách trang chủ chưa xác định.
- Hỏi: Q-MTTQ-28
- Vai trò:

**PUB-01.3** [P1 · Negative · Functional] Hồ sơ đã hủy tiếp nhận không hiển thị công khai
- TĐK: `FIX-10`.
- Bước: 1) Mở `{URL}` / 2) Tìm theo `{maHoSo_huy}` / 3) VERIFY: 0 kết quả / 4) Mở `/tra-cuu`, nhập `{maTraCuu_huy}` / 5) VERIFY: không lộ nội dung hồ sơ
- Dữ liệu: `{maHoSo_huy}`, `{maTraCuu_huy}`
- Kỳ vọng: Không xuất hiện ở trang chủ. Ở `/tra-cuu` hoặc báo không tìm thấy, hoặc hiện trạng thái đã hủy — nhưng KHÔNG hiển thị nội dung/tiến trình như hồ sơ đang xử lý.
- FLAG:
- Vai trò:

**PUB-01.4** [P1 · Positive · UI] Nhãn trạng thái bằng tiếng Việt, không lộ code nội bộ
- TĐK: Trang chủ có dữ liệu thật.
- Bước: 1) Mở `{URL}` / 2) Với TỪNG giá trị trong dropdown "Trạng thái": lọc và đọc cột Trạng thái / 3) VERIFY: xem HTML source toàn trang
- Dữ liệu: (toàn bộ option của dropdown Trạng thái)
- Kỳ vọng: Mọi nhãn là tiếng Việt có nghĩa. HTML source không chứa `IN_PROGRESS`, `PENDING`, `B1`…`B10`, `_STATUS`, hay tên enum.
- FLAG:
- Vai trò:

**PUB-01.5** [P0 · Positive · Security] Hồ sơ ẩn danh: cột Người gửi hiện "Ẩn danh"
- TĐK: `FIX-09`.
- Bước: 1) Mở `{URL}`, tìm `{maHoSo_anDanh}` / 2) VERIFY: cột "Người gửi" / 3) Mở chi tiết công khai (nếu có) / 4) VERIFY: toàn bộ text hiển thị
- Dữ liệu: `{maHoSo_anDanh}` (đối chứng: `{hoSoThat_anDanh}`, chỉ đọc)
- Kỳ vọng: Hiện đúng chữ "Ẩn danh". Không hiện họ tên, SĐT, email, địa chỉ ở bất kỳ vị trí nào trên UI.
- FLAG: `VERIFIED-20260806` quan sát đúng hành vi trên hồ sơ thật.
- Trace: BATCH-20260806#khảo-sát
- Vai trò:
- *Kiểm sâu payload/export: xem `SEC-03`, `SEC-04`.*

**PUB-01.6** [P1 · Positive · Security] Ghi chú nội bộ không lộ trên trang công khai
- TĐK: Hồ sơ `QA-AUTOTEST` có điền "Ghi chú nội bộ" khi tạo (INT-05.1).
- Bước: 1) Mở `{URL}` và `/tra-cuu` với mã hồ sơ đó / 2) VERIFY: Ctrl+F chuỗi ghi chú nội bộ trên text hiển thị / 3) VERIFY: tìm chuỗi đó trong HTML source + response JSON (DevTools > Network)
- Dữ liệu: Chuỗi mốc `QA-AUTOTEST-INTERNAL-NOTE-<timestamp>`
- Kỳ vọng: Chuỗi mốc không xuất hiện ở text, HTML source, lẫn response API.
- FLAG: `TOOL-DEVTOOLS`
- Vai trò:

**PUB-01.7** [P1 · Positive · Functional] Lọc theo lĩnh vực ra đúng danh sách
- TĐK: Đang ở `{URL}`.
- Bước: 1) Chọn `{linhVucLon}` ở bộ lọc "Lĩnh vực" / 2) Bấm Lọc / 3) VERIFY: đọc cột Lĩnh vực của 10 dòng đầu + 10 dòng trang cuối / 4) VERIFY: tổng số kết quả ≤ tổng khi không lọc
- Dữ liệu: `{linhVucLon}`
- Kỳ vọng: 100% dòng hiển thị thuộc đúng lĩnh vực đã chọn.
- FLAG:
- Vai trò:

**PUB-01.8** [P1 · Positive · Functional] Lọc theo trạng thái ra đúng danh sách
- TĐK: Đang ở `{URL}`.
- Bước: 1) Chọn "Chờ công khai" / 2) Lọc / 3) VERIFY: cột Trạng thái của toàn bộ dòng trang 1 / 4) Lặp lại với 1 trạng thái khác
- Dữ liệu: 2 giá trị bất kỳ trong dropdown thật
- Kỳ vọng: 100% dòng đúng trạng thái đã chọn, với cả 2 giá trị thử.
- FLAG:
- Vai trò:

**PUB-01.9** [P0 · Positive · Functional] Tìm theo mã hồ sơ ra đúng 1 hồ sơ
- TĐK: `FIX-02` đã công khai.
- Bước: 1) Nhập `{maHoSo_B2}` vào ô tìm kiếm / 2) VERIFY: số dòng kết quả / 3) VERIFY: mã ở dòng kết quả khớp chính xác chuỗi đã nhập
- Dữ liệu: `{maHoSo_B2}`
- Kỳ vọng: Đúng 1 dòng, mã khớp tuyệt đối.
- FLAG:
- Vai trò:

**PUB-01.10** [P2 · Negative · Functional] Tìm mã không tồn tại → thông báo rõ ràng
- TĐK: Đang ở `{URL}`.
- Bước: 1) Nhập `KN-99999999-ZZZZZZZZ` / 2) VERIFY: nội dung hiển thị / 3) VERIFY: HTTP status ở tab Network
- Dữ liệu: `KN-99999999-ZZZZZZZZ`
- Kỳ vọng: Bảng rỗng kèm thông báo "không tìm thấy" bằng tiếng Việt. HTTP 200, không 5xx, không trắng trang, không stacktrace.
- FLAG:
- Vai trò:

**PUB-01.11** [P2 · Positive · UI] Hiển thị đúng trên mobile viewport
- TĐK: Đang ở `{URL}`.
- Bước: 1) Resize 375×667 / 2) VERIFY: `document.body.scrollWidth <= window.innerWidth` / 3) VERIFY: thẻ thống kê, biểu đồ, bộ lọc, bảng đều đọc được / 4) Lặp ở 320px và 768px
- Dữ liệu: 3 viewport: 320, 375, 768
- Kỳ vọng: Không tràn ngang ở cả 3 khổ; không có chữ bị cắt mất nghĩa; bộ lọc bấm được.
- FLAG:
- Vai trò:

**PUB-01.12** [P1 · Positive · UI] 4 thẻ thống kê + 2 biểu đồ render không lỗi
- TĐK: Đang ở `{URL}`.
- Bước: 1) VERIFY: 4 thẻ (Tổng kiến nghị / Tỷ lệ giải quyết đúng hạn / Đang xử lý / Quá hạn xử lý) đều có số, không "NaN"/"undefined"/rỗng / 2) VERIFY: 2 biểu đồ (Xu hướng theo tháng, Theo lĩnh vực) vẽ được, có trục và nhãn / 3) VERIFY: console không có lỗi JS
- Dữ liệu: (quan sát)
- Kỳ vọng: 4 thẻ có giá trị số hợp lệ; 2 biểu đồ render; console sạch lỗi.
- FLAG: Khối UI mới hoàn toàn so với V4.
- Trace: BATCH-20260806#khảo-sát
- Vai trò:

**PUB-01.13** [P1 · Positive · Data] Số ở thẻ thống kê khớp dữ liệu bảng
- TĐK: Đang ở `{URL}`, chưa áp bộ lọc nào.
- Bước: 1) Đọc số thẻ "Tổng kiến nghị" = A / 2) Đọc tổng số kết quả của bảng = B / 3) VERIFY: A = B / 4) Lọc trạng thái "Đang xử lý", đọc tổng kết quả = C / 5) VERIFY: C = số thẻ "Đang xử lý"
- Dữ liệu: (đọc tại thời điểm chạy, không dùng snapshot)
- Kỳ vọng: A = B và C = số ở thẻ tương ứng. Nếu lệch, phải giải thích được bằng quy tắc nghiệp vụ ghi trên UI; lệch không giải thích được = FAIL.
- FLAG: Siết chặt kỳ vọng "không cần khớp tuyệt đối" quá lỏng ở v1.
- Vai trò:

**PUB-01.14** [P2 · Edge · Functional] Phân trang biên trên trang chủ
- TĐK: Đang ở `{URL}`, danh sách có nhiều trang.
- Bước: 1) Nhảy tới trang cuối / 2) VERIFY: có dữ liệu, nút "Sau" bị vô hiệu / 3) Sửa URL `?page=99999` / 4) VERIFY: phản hồi / 5) Thử `?page=0` và `?page=-1`
- Dữ liệu: `page = <trang cuối>`, `99999`, `0`, `-1`
- Kỳ vọng: Trang cuối hiển thị đúng. Trang vượt biên/không hợp lệ → trang rỗng có thông báo hoặc tự đưa về trang 1; KHÔNG 5xx, không stacktrace.
- FLAG:
- Vai trò:

**PUB-01.15** [P2 · Edge · Functional] Lọc kết hợp nhiều tiêu chí + xoá bộ lọc
- TĐK: Đang ở `{URL}`.
- Bước: 1) Áp đồng thời Lĩnh vực + Trạng thái + từ khoá / 2) VERIFY: mọi dòng thoả cả 3 điều kiện / 3) Áp tổ hợp chắc chắn không có kết quả / 4) VERIFY: bảng rỗng có thông báo / 5) Xoá bộ lọc / 6) VERIFY: quay về tổng ban đầu
- Dữ liệu: Tổ hợp có kết quả + tổ hợp rỗng
- Kỳ vọng: Điều kiện áp theo AND; tổ hợp rỗng không gây lỗi; xoá lọc khôi phục đúng tổng ban đầu.
- FLAG:
- Vai trò:

### PUB-02 Form gửi kiến nghị

**PUB-02.1** [P0 · Positive · Functional] Gửi hồ sơ cấp tỉnh thành công
- TĐK: `/gui-phan-anh`, chưa đăng nhập.
- Bước: 1) Chọn "* Cấp giải quyết" = "Cấp tỉnh" / 2) Chọn "* Lĩnh vực" / 3) Điền "* Nội dung phản ánh, kiến nghị" / 4) Nhập CAPTCHA / 5) Bấm "Gửi phản ánh, kiến nghị" / 6) VERIFY: mã tra cứu hiển thị đúng định dạng `TC-yyyyMMdd-XXXXXXXXXX` / 7) VERIFY: đăng nhập `{TK_ADMIN}`, mở hồ sơ, đối chiếu đơn vị tiếp nhận = MTTQ TỈNH và nội dung khớp từng ký tự
- Dữ liệu: Nội dung `QA-AUTOTEST-<ts> - test gui kien nghi cap tinh`
- Kỳ vọng: Gửi thành công; mã tra cứu đúng định dạng; hồ sơ vào đơn vị MTTQ TỈNH; nội dung lưu nguyên vẹn kể cả dấu tiếng Việt.
- Dọn: Ghi mã vào danh sách `CLN-01`.
- FLAG: `MANUAL-ONLY` CAPTCHA là ảnh, đổi mỗi lần tải.
- Trace: BATCH-20260806#PUB-05 (định dạng mã đã xác nhận qua đường nội bộ)
- Vai trò:

**PUB-02.2** [P0 · Positive · Functional] Gửi hồ sơ cấp xã/phường vào đúng đơn vị đã chọn
- TĐK: `/gui-phan-anh`.
- Bước: 1) Chọn "Cấp xã/phường" / 2) VERIFY: có/không xuất hiện dropdown chọn xã cụ thể — ghi nhận / 3) Nếu có: chọn 1 xã KHÔNG phải xã đầu danh sách / 4) Điền nội dung + CAPTCHA + Gửi / 5) VERIFY: đăng nhập admin, đối chiếu đơn vị tiếp nhận đúng xã đã chọn
- Dữ liệu: Nội dung `QA-AUTOTEST-<ts> - test gui cap xa`; chọn xã ở giữa danh sách
- Kỳ vọng: Hồ sơ vào đúng xã đã chọn (không rơi về xã mặc định/đầu danh sách). Nếu không có dropdown chọn xã, ghi nhận rõ cơ chế thay thế — hệ thống KHÔNG được gán mặc định im lặng vào 1 xã cố định.
- Dọn: Ghi mã vào `CLN-01`.
- FLAG: `MANUAL-ONLY`, `NEEDS-UI-DISCOVERY` → `D-10`
- Vai trò:

**PUB-02.3** [P0 · Negative · Functional] Bỏ trống từng field bắt buộc (data-driven)
- TĐK: `/gui-phan-anh`, các field khác điền hợp lệ.
- Bước: Với TỪNG dòng bảng dữ liệu: 1) Để trống đúng field đó / 2) Điền hợp lệ phần còn lại / 3) Bấm Gửi / 4) VERIFY: thông báo lỗi trỏ đúng field / 5) VERIFY: không nhận được mã tra cứu / 6) VERIFY (cuối lượt): đăng nhập admin, tổng số hồ sơ không tăng
- Dữ liệu:

  | # | Field để trống | Kỳ vọng thông báo |
  |---|---|---|
  | a | Nội dung phản ánh, kiến nghị | Lỗi tại field Nội dung |
  | b | Cấp giải quyết | Lỗi tại field Cấp giải quyết |
  | c | Lĩnh vực | Lỗi tại field Lĩnh vực |
  | d | Mã xác minh (CAPTCHA) | Lỗi tại field Mã xác minh |
  | e | Họ và tên (khi KHÔNG tick ẩn danh) | Theo mô tả trên form — ghi nhận có bắt buộc hay không |
- Kỳ vọng: a–d chặn submit với lỗi đúng field, không tạo hồ sơ. Với e: hành vi phải nhất quán với dòng chữ mô tả hiển thị trên chính form.
- FLAG: `MANUAL-ONLY` (dòng a–c, e vẫn cần CAPTCHA hợp lệ)
- Vai trò:

**PUB-02.4** [P1 · Negative · Security] Bỏ qua validate phía client — gửi request thiếu field bắt buộc
- TĐK: `/gui-phan-anh`.
- Bước: 1) DevTools > gỡ thuộc tính `required` / vô hiệu JS validate / 2) Submit với Nội dung rỗng / 3) VERIFY: phản hồi server / 4) VERIFY: đăng nhập admin, không có hồ sơ rỗng nào được tạo
- Dữ liệu: Nội dung = rỗng, các field khác hợp lệ
- Kỳ vọng: Server tự kiểm tra và từ chối (4xx hoặc trả lại form kèm lỗi). KHÔNG tạo hồ sơ. Validate client-only = FAIL.
- FLAG: `TOOL-DEVTOOLS`, `MANUAL-ONLY`
- Vai trò:

**PUB-02.5** [P1 · Edge · Functional] Nội dung rất dài
- TĐK: `/gui-phan-anh`.
- Bước: 1) Dán 20.000 ký tự vào Nội dung / 2) Gửi / 3) VERIFY: phản hồi / 4) Nếu tạo được: mở hồ sơ ở admin, so sánh độ dài nội dung lưu với độ dài đã nhập
- Dữ liệu: Chuỗi 20.000 ký tự lặp `QA-AUTOTEST `
- Kỳ vọng (bất biến — không phụ thuộc giới hạn chưa chốt): **một trong hai**, (a) chặn với thông báo nêu rõ giới hạn, hoặc (b) nhận và lưu **nguyên vẹn**. Tuyệt đối KHÔNG được cắt bớt âm thầm, không 5xx, không treo trang.
- Dọn: Ghi mã vào `CLN-01` nếu tạo được.
- FLAG: `MANUAL-ONLY`
- Hỏi: Q-MTTQ-32 (giới hạn độ dài chính thức) → `D-18`
- Vai trò:

**PUB-02.6** [P1 · Positive · Functional] Gửi ẩn danh không cần thông tin liên hệ
- TĐK: `/gui-phan-anh`.
- Bước: 1) Tick "Tôi muốn gửi ẩn danh" / 2) VERIFY: các field Họ tên/SĐT/Email mất dấu `*` hoặc bị ẩn / 3) Để trống toàn bộ thông tin liên hệ / 4) Điền Nội dung + CAPTCHA + Gửi / 5) VERIFY: nhận mã tra cứu / 6) VERIFY: ở admin, hồ sơ đánh dấu ẩn danh
- Dữ liệu: Nội dung `QA-AUTOTEST-<ts> - test gui an danh`
- Kỳ vọng: Gửi thành công không cần thông tin liên hệ, đúng mô tả trên form. Hồ sơ được đánh dấu ẩn danh ở phía nội bộ.
- Dọn: Đây là `FIX-09`, giữ tới hết batch rồi dọn ở `CLN-01`.
- FLAG: `MANUAL-ONLY`
- Vai trò:

**PUB-02.7** [P2 · Positive · UI] Form hiển thị đúng trên mobile
- TĐK: `/gui-phan-anh`.
- Bước: 1) Resize 375px / 2) VERIFY: không tràn ngang / 3) Mở dropdown Cấp giải quyết + Lĩnh vực / 4) VERIFY: mở/đóng được, chọn được giá trị / 5) VERIFY: nút Gửi nhìn thấy được không cần zoom
- Dữ liệu: viewport 375×667
- Kỳ vọng: Không tràn ngang; 2 dropdown hoạt động; nút Gửi hiển thị rõ.
- FLAG:
- Vai trò:

**PUB-02.8** [P1 · Negative · Functional] Gửi lại y hệt nội dung — cơ chế chống trùng
- TĐK: Vừa gửi thành công 1 hồ sơ `QA-AUTOTEST` (PUB-02.1).
- Bước: 1) Reload `/gui-phan-anh` / 2) Điền y hệt mọi field lần trước / 3) Gửi / 4) VERIFY: mã tra cứu trả về — giống hay khác lần trước / 5) VERIFY: ở admin, đếm số hồ sơ có nội dung đó
- Dữ liệu: Y hệt PUB-02.1
- Kỳ vọng (bất biến): Hệ thống phải xử lý tường minh — hoặc trả cùng mã cũ, hoặc cảnh báo nghi trùng, hoặc tạo mới **và** đánh dấu nghi trùng cho cán bộ. KHÔNG được lặng lẽ tạo 2 hồ sơ trùng khớp hoàn toàn mà không dấu vết nào.
- Dọn: Ghi mọi mã sinh ra vào `CLN-01`.
- FLAG: `MANUAL-ONLY`, `SUSPECTED-GAP` cơ chế V4 (mục 1.6) có thể đã đổi sang INT-06.
- Hỏi: Q-MTTQ-31
- Vai trò:

**PUB-02.9** [P1 · Negative · Functional] Số điện thoại sai định dạng
- TĐK: `/gui-phan-anh`, KHÔNG tick ẩn danh.
- Bước: Với từng giá trị: 1) Nhập vào SĐT / 2) Điền phần còn lại hợp lệ / 3) Gửi / 4) VERIFY: chặn hay nhận
- Dữ liệu: `abc`, `12`, `0987654321098765`, `097-123-4567`, `<script>alert(1)</script>`
- Kỳ vọng: Giá trị không phải số điện thoại hợp lệ bị chặn với thông báo rõ. Chuỗi có thẻ HTML bắt buộc bị chặn hoặc escape (xem `SEC-02`).
- FLAG: `MANUAL-ONLY`
- Vai trò:

**PUB-02.10** [P1 · Negative · Functional] Email sai định dạng
- TĐK: `/gui-phan-anh`, KHÔNG tick ẩn danh.
- Bước: 1) Nhập từng giá trị vào Email / 2) Gửi / 3) VERIFY: chặn hay nhận
- Dữ liệu: `abc`, `a@`, `@b.com`, `a b@c.com`, `a@b`, chuỗi 300 ký tự
- Kỳ vọng: Toàn bộ bị chặn với thông báo lỗi trỏ đúng field Email; không tạo hồ sơ.
- FLAG: `MANUAL-ONLY`
- Vai trò:

**PUB-02.11** [P1 · Positive · Data] Field "Đề xuất" lưu và hiển thị đúng
- TĐK: `/gui-phan-anh`.
- Bước: 1) Điền Nội dung và **Đề xuất** bằng 2 chuỗi mốc KHÁC NHAU / 2) Gửi / 3) VERIFY: ở admin, 2 chuỗi nằm đúng 2 field riêng, không bị gộp/hoán đổi / 4) VERIFY: trên `/tra-cuu`, phần đề xuất hiển thị đúng chỗ
- Dữ liệu: Nội dung `QA-AUTOTEST-NOIDUNG-<ts>`, Đề xuất `QA-AUTOTEST-DEXUAT-<ts>`
- Kỳ vọng: 2 field tách bạch đúng, không mất dữ liệu. (Field này có trên form thật nhưng v1 chưa có case nào.)
- Dọn: `CLN-01`.
- FLAG: `MANUAL-ONLY`
- Vai trò:

**PUB-02.12** [P2 · Edge · Data] Ký tự đặc biệt, emoji, tiếng Việt có dấu trong nội dung
- TĐK: `/gui-phan-anh`.
- Bước: 1) Điền nội dung chứa đủ các nhóm ký tự / 2) Gửi / 3) VERIFY: `/tra-cuu` hiển thị đúng / 4) VERIFY: admin hiển thị đúng / 5) VERIFY: xuất Excel danh sách, mở file, ký tự vẫn đúng
- Dữ liệu: `QA-AUTOTEST Đường Ngõ 5/7 – "báo cáo" <ghi chú> 100% & 50°C ✅ 😀 ăâêôơư ĐĂNG`
- Kỳ vọng: Hiển thị nguyên vẹn ở cả 3 nơi; không thành `?`, `Ã¢`, ô vuông; không bị cắt tại ký tự đặc biệt.
- Dọn: `CLN-01`.
- FLAG: `MANUAL-ONLY`
- Vai trò:

**PUB-02.13** [P1 · Negative · Security] Gửi liên tiếp nhiều lần — giới hạn tần suất
- TĐK: `/gui-phan-anh`.
- Bước: 1) Gửi 10 hồ sơ hợp lệ liên tiếp nhanh nhất có thể (nội dung khác nhau) / 2) VERIFY: từ lần thứ mấy hệ thống có phản ứng / 3) VERIFY: đếm số hồ sơ thực tạo ở admin
- Dữ liệu: 10 nội dung `QA-AUTOTEST-RATE-<i>`
- Kỳ vọng (bất biến): Có ít nhất một lớp chống lạm dụng — CAPTCHA mỗi lần, giới hạn tần suất, hoặc chặn tạm. Nếu tạo trót lọt 10/10 không rào cản nào, ghi nhận là rủi ro spam cổng công khai và báo cáo cùng `Q-MTTQ-23`.
- Dọn: `CLN-01` — 10 mã.
- FLAG: `MANUAL-ONLY`, `SUSPECTED-GAP`
- Hỏi: Q-MTTQ-23
- Vai trò:

**PUB-02.14** [P2 · Edge · Functional] Bấm Gửi 2 lần liên tiếp (double submit)
- TĐK: `/gui-phan-anh`, form đã điền đầy đủ hợp lệ.
- Bước: 1) Bấm "Gửi phản ánh, kiến nghị" 2 lần thật nhanh / 2) VERIFY: số mã tra cứu nhận được / 3) VERIFY: ở admin, đếm hồ sơ có chuỗi mốc đó
- Dữ liệu: Nội dung có chuỗi mốc duy nhất `QA-AUTOTEST-DBL-<ts>`
- Kỳ vọng: Chỉ tạo **1** hồ sơ. Nút nên bị vô hiệu sau cú bấm đầu.
- Dọn: `CLN-01`.
- FLAG: `MANUAL-ONLY`
- Vai trò:

### PUB-03 CAPTCHA backend

**PUB-03.1** [P1 · Positive · Functional] CAPTCHA đổi mã khi bấm "Đổi mã"
- TĐK: `/gui-phan-anh`.
- Bước: 1) Chụp/ghi ảnh CAPTCHA hiện tại (URL ảnh + nội dung) / 2) Bấm "Đổi mã" / 3) VERIFY: ảnh khác ảnh trước / 4) Lặp 3 lần
- Dữ liệu: (quan sát)
- Kỳ vọng: Mỗi lần bấm ra ảnh/mã khác; không lặp lại mã cũ trong 3 lần thử.
- FLAG:
- Vai trò:

**PUB-03.2** [P0 · Negative · Security] Nhập sai CAPTCHA → chặn, không tạo hồ sơ
- TĐK: Form điền đầy đủ hợp lệ trừ CAPTCHA.
- Bước: 1) Nhập mã sai cố ý / 2) Gửi / 3) VERIFY: thông báo lỗi mã xác minh / 4) VERIFY: không nhận mã tra cứu / 5) VERIFY: ở admin, tổng hồ sơ không tăng
- Dữ liệu: `ZZZZZZ`
- Kỳ vọng: Báo lỗi mã xác minh sai; KHÔNG tạo hồ sơ.
- FLAG: `MANUAL-ONLY`
- Vai trò:

**PUB-03.3** [P1 · Negative · Security] CAPTCHA dùng một lần
- TĐK: Đã gửi thành công 1 lần với 1 mã CAPTCHA cụ thể.
- Bước: 1) Back trình duyệt (không reload) / 2) Gửi lần 2 với y hệt mã CAPTCHA đã dùng / 3) VERIFY: phản hồi / 4) VERIFY: số hồ sơ tạo thêm
- Dữ liệu: Mã CAPTCHA đã dùng ở lần gửi trước
- Kỳ vọng: Bị từ chối — đúng mô tả "dùng một lần" trong HS-03. Không tạo hồ sơ thứ 2.
- FLAG: `MANUAL-ONLY`
- Vai trò:

**PUB-03.4** [P0 · Negative · Security] Bỏ hẳn tham số CAPTCHA khỏi request
- TĐK: Đã bắt được request submit hợp lệ (DevTools > Copy as fetch).
- Bước: 1) Sửa request, xoá tham số mã xác minh / 2) Gửi lại / 3) VERIFY: phản hồi server / 4) Thử biến thể: gửi mã rỗng, gửi mã của phiên khác / 5) VERIFY: ở admin, không hồ sơ nào được tạo
- Dữ liệu: Request đã bắt, đã sửa
- Kỳ vọng: Server từ chối mọi biến thể (4xx). CAPTCHA phải sinh & kiểm ở backend đúng như tên chức năng PUB-03 — nếu bỏ tham số mà vẫn tạo được hồ sơ thì đây là **lỗ hổng chặn spam ở cổng công khai**, mức nghiêm trọng.
- FLAG: `TOOL-DEVTOOLS`
- Vai trò:

### PUB-04 Upload tệp kèm kiến nghị

**PUB-04.1** [P0 · Positive · Functional] Upload ảnh hợp lệ trong giới hạn
- TĐK: `/gui-phan-anh`, form đã điền hợp lệ.
- Bước: 1) Chọn 1 file `.jpg` ~500KB vào "File minh chứng" / 2) VERIFY: file hiện trong danh sách đính kèm trước khi gửi / 3) Gửi / 4) VERIFY: nhận mã tra cứu
- Dữ liệu: 1 file `.jpg` hợp lệ ~500KB
- Kỳ vọng: File hiển thị trước khi gửi; gửi thành công.
- Dọn: `CLN-01`.
- FLAG: `MANUAL-ONLY`
- Vai trò:

**PUB-04.2** [P0 · Negative · Security] Whitelist loại file — `.exe` bị chặn
- TĐK: `/gui-phan-anh`.
- Bước: 1) Chọn 1 file `.exe` / 2) VERIFY: bị chặn ngay ở client (thông báo) / 3) Nếu qua được client: gửi và VERIFY server có nhận không
- Dữ liệu: File `.exe` bất kỳ
- Kỳ vọng: Bị chặn với thông báo loại file không hợp lệ.
- FLAG: `MANUAL-ONLY`
- Vai trò:

**PUB-04.3** [P0 · Negative · Security] Đuôi kép / đổi đuôi để lách whitelist
- TĐK: `/gui-phan-anh`.
- Bước: 1) Đổi tên 1 file thực thi thành `anh.jpg.exe` rồi thành `anh.exe.jpg` / 2) Thử tải lên từng file / 3) Bắt request, sửa `Content-Type` thành `image/jpeg` cho file exe / 4) VERIFY: server chấp nhận hay từ chối / 5) Nếu chấp nhận: VERIFY nội dung file lưu trên server là gì
- Dữ liệu: `anh.jpg.exe`, `anh.exe.jpg` (nội dung là PE binary)
- Kỳ vọng: Server kiểm theo **nội dung file (magic bytes)**, không chỉ theo đuôi/Content-Type do client khai. File thực thi bị từ chối ở mọi biến thể.
- FLAG: `TOOL-DEVTOOLS`, `MANUAL-ONLY`
- Vai trò:

**PUB-04.4** [P0 · Negative · Security] File SVG/HTML chứa script
- TĐK: `/gui-phan-anh`.
- Bước: 1) Tạo `xss.svg` chứa `<svg onload="alert(1)">` / 2) Tải lên và gửi / 3) VERIFY: có được chấp nhận không / 4) Nếu chấp nhận: mở file qua link đính kèm ở phía admin và phía công khai / 5) VERIFY: script có thực thi không, header `Content-Disposition` là gì
- Dữ liệu: `xss.svg`, `xss.html`
- Kỳ vọng: Hoặc từ chối loại file này, hoặc phục vụ dưới dạng tải xuống (`Content-Disposition: attachment`) và không render inline. Script KHÔNG được thực thi trong ngữ cảnh domain hệ thống.
- FLAG: `TOOL-DEVTOOLS`, `MANUAL-ONLY`
- Vai trò:

**PUB-04.5** [P1 · Negative · Functional] Vượt tổng dung lượng tối đa 20MB
- TĐK: `/gui-phan-anh` (form ghi rõ "tối đa 20MB tổng cộng").
- Bước: 1) Tải lần lượt 3 file ~8MB / 2) VERIFY: file thứ 3 (làm tổng vượt 20MB) bị chặn kèm thông báo / 3) Bắt request, ép gửi cả 3 file bỏ qua chặn client / 4) VERIFY: server có từ chối không
- Dữ liệu: 3 file ~8MB
- Kỳ vọng: Chặn tại file làm tổng vượt ngưỡng, có thông báo nêu rõ giới hạn; **server cũng chặn** khi bỏ qua client.
- FLAG: `TOOL-DEVTOOLS`, `MANUAL-ONLY`
- Vai trò:

**PUB-04.6** [P1 · Positive · Functional] Nhiều loại file hợp lệ cùng lúc
- TĐK: `/gui-phan-anh`.
- Bước: 1) Tải 1 JPG + 1 PDF + 1 video nhỏ (nếu thuộc whitelist) / 2) VERIFY: cả 3 hiện trong danh sách đính kèm / 3) Gửi / 4) VERIFY: ở admin, đủ 3 file, mở được từng file
- Dữ liệu: 3 file khác định dạng, tổng < 20MB
- Kỳ vọng: Đủ 3 file được lưu và mở được đúng nội dung.
- Dọn: `CLN-01`.
- FLAG: `MANUAL-ONLY`
- Vai trò:

**PUB-04.7** [P1 · Positive · Functional] Admin xem được file người dân gửi
- TĐK: Hồ sơ từ PUB-04.1 đã tạo.
- Bước: 1) Đăng nhập `{TK_ADMIN}` / 2) Mở chi tiết hồ sơ / 3) Vào "File đính kèm" > "File người dân gửi / minh chứng" / 4) VERIFY: có link file / 5) Bấm mở / 6) VERIFY: nội dung file khớp file đã gửi (so kích thước + mở xem)
- Dữ liệu: (kế thừa PUB-04.1)
- Kỳ vọng: Thấy link, mở được, đúng nội dung, đúng tên file gốc.
- FLAG: `DEPENDS:PUB-04.1`
- Vai trò:

**PUB-04.8** [P2 · Edge · Functional] File 0 byte
- TĐK: `/gui-phan-anh`.
- Bước: 1) Tạo file rỗng `empty.jpg` (0 byte) / 2) Tải lên / 3) Gửi / 4) VERIFY: phản hồi / 5) Nếu nhận: VERIFY admin mở file ra gì
- Dữ liệu: `empty.jpg` 0 byte
- Kỳ vọng: Hoặc chặn kèm thông báo, hoặc nhận nhưng không gây lỗi khi mở/xem ở phía admin. Không 5xx.
- FLAG: `MANUAL-ONLY`
- Vai trò:

**PUB-04.9** [P2 · Edge · Data] Tên file tiếng Việt có dấu, khoảng trắng, ký tự lạ
- TĐK: `/gui-phan-anh`.
- Bước: 1) Tải file tên `Đơn kiến nghị (bản chính) #1.pdf` / 2) Gửi / 3) VERIFY: tên hiển thị ở danh sách đính kèm / 4) VERIFY: tên hiển thị ở admin / 5) Tải file về, VERIFY tên file tải xuống
- Dữ liệu: `Đơn kiến nghị (bản chính) #1.pdf`
- Kỳ vọng: Tên hiển thị đúng dấu ở mọi nơi; tải về không lỗi, không thành ký tự rác.
- Dọn: `CLN-01`.
- FLAG: `MANUAL-ONLY`
- Vai trò:

**PUB-04.10** [P0 · Negative · Security] Path traversal trong tên file
- TĐK: Đã bắt được request upload.
- Bước: 1) Sửa `filename` thành `../../../../appsettings.json` và `..\\..\\web.config` / 2) Gửi / 3) VERIFY: phản hồi server / 4) VERIFY: ở admin, tên file lưu ra sao / 5) VERIFY: không có file nào bị ghi đè ngoài thư mục upload
- Dữ liệu: `../../../../test.jpg`, `..\\..\\test.jpg`
- Kỳ vọng: Server làm sạch tên file (chỉ giữ phần tên, bỏ đường dẫn) hoặc từ chối. KHÔNG có file nào bị ghi ngoài thư mục lưu trữ dự kiến.
- FLAG: `TOOL-DEVTOOLS`
- Vai trò:

### PUB-05 Cấp mã tra cứu

**PUB-05.1** [P0 · Positive · Functional] Mã tra cứu cấp ngay, đúng định dạng
- TĐK: Vừa gửi 1 hồ sơ thành công.
- Bước: 1) VERIFY: mã hiển thị ngay trên màn hình kết quả gửi / 2) VERIFY: khớp regex `^TC-\d{8}-[A-Z0-9]{10}$` / 3) VERIFY: dùng mã đó tra cứu ở `/tra-cuu` ra đúng hồ sơ vừa gửi
- Dữ liệu: (đọc tại thời điểm chạy)
- Kỳ vọng: Mã hiện rõ ràng, đúng định dạng, tra cứu được ngay lập tức.
- FLAG: `VERIFIED-20260806` định dạng đã xác nhận qua đường tạo nội bộ.
- Trace: BATCH-20260806#PUB-05
- Vai trò:

**PUB-05.2** [P1 · Positive · Data] Chống trùng mã
- TĐK: Có quyền tạo hồ sơ hàng loạt qua `/admin/Petitions/CreateManual`.
- Bước: 1) Tạo 10 hồ sơ `QA-AUTOTEST` liên tiếp / 2) Thu 10 mã tra cứu / 3) VERIFY: 10 mã đôi một khác nhau / 4) VERIFY: phần ngẫu nhiên (10 ký tự cuối) khác nhau ở cả 10 mã
- Dữ liệu: 10 hồ sơ `QA-AUTOTEST-DUP-<i>`
- Kỳ vọng: 10/10 mã duy nhất; phần ngẫu nhiên không lặp và không tăng tuần tự.
- Dọn: `CLN-01` — 10 mã.
- FLAG: Đánh giá tính đoán được: xem `SEC-05`.
- Vai trò:

**PUB-05.3** [P1 · Positive · Functional] Tra cứu bằng mã hồ sơ và mã tra cứu đều ra đúng hồ sơ
- TĐK: `FIX-02` (có cả `{maHoSo_B2}` và `{maTraCuu_B2}`).
- Bước: 1) `/tra-cuu` với mã tra cứu → VERIFY ra hồ sơ đúng / 2) `/tra-cuu` với mã hồ sơ `KN-…` → VERIFY hành vi / 3) Ghi nhận hệ thống chấp nhận loại mã nào
- Dữ liệu: `{maTraCuu_B2}`, `{maHoSo_B2}`
- Kỳ vọng: Ít nhất mã tra cứu `TC-…` phải hoạt động. Hành vi với mã `KN-…` phải nhất quán với hướng dẫn hiển thị trên chính trang `/tra-cuu` — không được im lặng trả "không tìm thấy" trong khi UI gợi ý nhập mã hồ sơ.
- FLAG:
- Vai trò:
- *Tính năng "phục hồi mã tra cứu" nêu trong HS-03: chưa xác định có trên UI → `D-07`.*

### PUB-06 Tra cứu theo mã

**PUB-06.1** [P0 · Positive · Functional] Tra cứu đúng mã → hiển thị đúng trạng thái thật
- TĐK: `FIX-06` (hồ sơ ở B5 đang xử lý).
- Bước: 1) Mở `/tra-cuu` / 2) Nhập `{maTraCuu_B5}` / 3) Bấm Tra cứu / 4) VERIFY: Lĩnh vực, Địa bàn, Ngày tiếp nhận, Trạng thái, Tiêu đề, Nội dung khớp giá trị trong màn admin của cùng hồ sơ
- Dữ liệu: `{maTraCuu_B5}`
- Kỳ vọng: 6/6 trường khớp giá trị nội bộ; trạng thái phản ánh đúng bước hiện tại.
- FLAG: `VERIFIED-20260806` đã xác nhận ở 2 thời điểm (trước & sau khi duyệt).
- Trace: BATCH-20260806#PUB-06
- Vai trò:

**PUB-06.2** [P2 · Negative · Functional] Tra cứu mã sai định dạng / không tồn tại
- TĐK: `/tra-cuu`.
- Bước: 1) Nhập từng giá trị / 2) Tra cứu / 3) VERIFY: thông báo + HTTP status
- Dữ liệu: `TC-00000000-0000000000`, `abc`, ` ` (khoảng trắng), chuỗi 500 ký tự, `TC-20260806-'; DROP--`
- Kỳ vọng: Mọi giá trị đều cho thông báo "không tìm thấy"/"mã không hợp lệ" bằng tiếng Việt; không 5xx; không stacktrace; không lộ thông tin hệ thống.
- FLAG: Chuỗi SQL xem thêm `SEC-06`.
- Vai trò:

**PUB-06.3** [P0 · Positive · Security] Hồ sơ ẩn danh tra cứu không lộ thông tin cá nhân
- TĐK: `FIX-09`.
- Bước: 1) Tra cứu bằng `{maTraCuu_anDanh}` / 2) VERIFY: text hiển thị không có tên/SĐT/email / 3) VERIFY: HTML source không chứa các giá trị đó / 4) VERIFY: response JSON ở tab Network không chứa các giá trị đó
- Dữ liệu: `{maTraCuu_anDanh}`
- Kỳ vọng: Không lộ ở cả 3 lớp (text, HTML, payload).
- FLAG: `TOOL-DEVTOOLS` — chi tiết ở `SEC-03`.
- Vai trò:

**PUB-06.4** [P0 · Positive · Functional] Kết quả chỉ hiện sau khi HĐND duyệt (câu hỏi #7)
- TĐK: `FIX-07` (đã nộp kết quả ở B6, đang chờ duyệt ở B7, đã tick "Công khai kết quả" lúc nộp).
- Bước: 1) Tra cứu `{maTraCuu_B7}` / 2) VERIFY: cột Trạng thái = "Chờ công khai" / 3) VERIFY: mục "Kết quả trả lời" hiện placeholder "Hồ sơ đang được xử lý. Kết quả công khai sẽ cập nhật tại đây sau khi phê duyệt." / 4) VERIFY: HTML source + response JSON KHÔNG chứa nội dung kết quả thật
- Dữ liệu: `{maTraCuu_B7}` + chuỗi mốc trong nội dung kết quả
- Kỳ vọng: Trạng thái "Chờ công khai"; placeholder đúng; nội dung kết quả không rò rỉ kể cả ở payload.
- FLAG: `VERIFIED-20260806` — bằng chứng đóng câu hỏi #7.
- Trace: BATCH-20260806#WF-05, #PUB-06
- Vai trò:

**PUB-06.5** [P0 · Positive · Functional] Tải được tệp công khai của kết quả
- TĐK: `FIX-08` (đã công khai, có ≥1 tệp đánh dấu công khai — tạo ở `WF-05.5`).
- Bước: 1) Tra cứu `{maTraCuu_B8}` khi CHƯA đăng nhập / 2) VERIFY: mục tệp công khai hiển thị / 3) Bấm tải / 4) VERIFY: file tải về mở được, đúng nội dung
- Dữ liệu: `{maTraCuu_B8}`
- Kỳ vọng: Người dân tải được tệp công khai mà không cần đăng nhập — đúng mô tả PUB-06 "xem tiến trình công khai, kết quả, **tệp công khai**".
- FLAG: `DEPENDS:WF-05.5`
- Vai trò:

**PUB-06.6** [P0 · Negative · Security] Tệp KHÔNG công khai không tải được từ ngoài
- TĐK: Hồ sơ có ≥1 tệp đính kèm **không** tick công khai (tạo ở `WF-04.5`).
- Bước: 1) Đăng nhập admin, lấy URL trực tiếp của tệp không công khai / 2) Mở cửa sổ ẩn danh (không đăng nhập) / 3) Dán URL / 4) VERIFY: phản hồi / 5) Thử đoán URL bằng cách đổi id/tên file
- Dữ liệu: URL trực tiếp của tệp nội bộ
- Kỳ vọng: 401/403/404 — KHÔNG trả về nội dung file. Đây là điểm rò rỉ tài liệu nội bộ phổ biến nhất và v1 không có case nào.
- FLAG: `TOOL-DEVTOOLS`
- Vai trò:

**PUB-06.7** [P1 · Positive · Data] Tiến trình công khai khớp lịch sử nội bộ
- TĐK: `FIX-08` (đã đi đủ B1→B8).
- Bước: 1) Đăng nhập admin, mở tab "Lịch sử xử lý hồ sơ", ghi lại các mốc / 2) Tra cứu công khai cùng hồ sơ / 3) VERIFY: các mốc công khai đúng thứ tự thời gian và là **tập con** của lịch sử nội bộ / 4) VERIFY: không mốc công khai nào lộ tên cán bộ/đơn vị nội bộ ngoài mức cho phép
- Dữ liệu: `{maTraCuu_B8}`
- Kỳ vọng: Tiến trình công khai nhất quán với lịch sử nội bộ về thứ tự và thời điểm; không lộ chi tiết nội bộ.
- FLAG:
- Vai trò:

**PUB-06.8** [P2 · Negative · Security] Dò mã hàng loạt trên `/tra-cuu`
- TĐK: `/tra-cuu`.
- Bước: 1) Gửi 50 yêu cầu tra cứu mã ngẫu nhiên trong 1 phút / 2) VERIFY: hệ thống có chặn/làm chậm/yêu cầu CAPTCHA không / 3) VERIFY: thời gian phản hồi giữa mã tồn tại và mã không tồn tại có chênh lệch đáng kể không
- Dữ liệu: 50 mã ngẫu nhiên đúng định dạng
- Kỳ vọng (bất biến): Ghi nhận rõ có hay không cơ chế giới hạn. Nếu không có, báo cáo cùng `SEC-05` — không cơ chế giới hạn + mã đoán được = xem được hồ sơ người khác.
- FLAG: `TOOL-DEVTOOLS`, `SUSPECTED-GAP`
- Hỏi: Q-MTTQ-23
- Vai trò:

<!--PART2-->

---

# PART 2 — Bản cập nhật 2026-08-10

## 0.4 LUỒNG NGHIỆP VỤ ĐÃ ĐỔI — ĐỌC TRƯỚC KHI CHẠY BẤT KỲ CASE NÀO

Khảo sát UAT ngày **2026-08-10** (đăng nhập `admin`, đọc `/admin/WorkflowConfig`, `/admin/Petitions`,
`/admin/Identity/Roles`, `/admin/Reports`). Kết quả: **quy trình và mô hình phân quyền đã thay đổi căn
bản so với snapshot 2026-08-06** mà PART 1 dựa vào.

### Cái gì đã chết

| Trong PART 1 / v1 | Thực tế 2026-08-10 |
|---|---|
| `QT_XA` có **B1→B8 (+B10 Lưu trữ)** | `QT_XA` chỉ còn **4 bước** |
| `QT_TINH` "chưa dò được bao giờ" (`D-11`) | `QT_TINH` có **6 bước**, đang chạy thật trên hồ sơ production |
| Nút "Vào hàng xử lý", "Phân loại MTTQ → HĐND", "HĐND chuyển UBND", "UBND giao / tiếp nhận", "Bắt đầu", "Sẵn sàng nộp KQ", "Nộp kết quả", "Duyệt & công khai", "Lưu trữ" | **Không nút nào còn tồn tại.** Tên nút giờ do cấu hình quy trình sinh ra |
| Quyền theo **10 role code tĩnh** của `ROLE_PERMISSION_MATRIX_V4.md` | Quyền = **63 quyền chi tiết nhóm CitizenVoice**, gán cho **13 vai trò**, quản lý tại `/admin/Identity/Roles` |
| `PHÁT HIỆN-B` / `Q-MTTQ-29`: nghi quyền gắn theo "loại đơn vị kỹ thuật", dạng **checkbox nhiều lựa chọn** | **Đã đóng.** Mỗi bước có đúng **một** "Loại xử lý chính" (single-select): MTTQ · HĐND · UBND · Sở/ngành · *hoặc* "Xử lý chính của bước trước" |
| `Q-MTTQ-24`: "B9 không tồn tại" | Vô nghĩa — đánh số bước giờ do cấu hình, không cố định |
| `{linhVucLon}` = "QUY HOẠCH, ĐẦU TƯ…" (chữ hoa, 215 hồ sơ) | Danh mục lĩnh vực đã soạn lại: **16 lĩnh vực** + "Chưa phân loại" + "Khác" |
| "Chỉ có 1 tài khoản `admin`" → 25 case `BLOCKED-NO-ACCOUNT` | **Tài khoản theo vai trò đã tồn tại** (xem §0.6). Chỉ còn thiếu **mật khẩu** |

> **Hệ quả:** toàn bộ phân hệ `WF` trong mục lục PART 1 (41 case) phải viết lại từ đầu theo cấu hình
> quy trình động, **không** theo dãy bước cố định. PART 2 này không bao gồm `WF` — xem §0.7.

### QT_TINH — 6 bước (`Quy trình cấp tỉnh`, cấp đơn vị `TINH`)

Mô tả hệ thống: *"B1–B6 (B5 Chuyển Trung ương); Move xuống xã từ B1/B2/B3"*

| Bước | Tên |
|---|---|
| B1 | Tiếp nhận và phân loại tại MTTQ tỉnh |
| B2 | Phân loại tại HĐND tỉnh |
| B3 | Tiếp nhận và giao xử lý tại UBND tỉnh |
| B4 | Thẩm định, xử lý, gửi kết quả |
| B5 | Chuyển Trung ương |
| B6 | Công khai kết quả |

### QT_XA — 4 bước (`Quy trình cấp xã / phường`, cấp đơn vị `XA`)

Mô tả hệ thống: *"B1–B4; Move lên tỉnh từ B1/B2/B3"* · `CHUYỂN QT: 3`

| Bước | Tên |
|---|---|
| B1 | Tiếp nhận và phân loại tại MTTQ xã/phường |
| B2 | Phân loại tại HĐND xã/phường |
| B3 | Tiếp nhận và xử lý tại UBND xã/phường |
| B4 | Công khai kết quả |

### 8 mã trạng thái hồ sơ (nguồn: dropdown "Trạng thái hồ sơ" trong cấu hình bước)

`NEW` Mới tiếp nhận · `CLASSIFIED_MTTQ` MTTQ đã phân loại · `CLASSIFIED_HDND` HĐND đã phân loại ·
`ASSIGNED_UBND` UBND tiếp nhận/giao xử lý · `IN_PROGRESS` Đang xử lý · `PUBLIC_DONE` Đã xử lý ·
`CANCELLED` Đã hủy tiếp nhận · `CENTRAL_FOLLOWING` Theo dõi Trung ương

**Bước ≠ trạng thái.** Mỗi bước *có thể* gán một trạng thái (hoặc "— Không gán —"). Đây là hai trục
độc lập — mọi case khẳng định trạng thái phải đọc trạng thái, không suy từ tên bước.

### Khái niệm mới, chưa case nào phủ

| Khái niệm | Nơi thấy | Vì sao đáng test |
|---|---|---|
| **Đơn vị phối hợp trong bước** | Chi tiết hồ sơ · nút "Giao đơn vị phối hợp" | Đơn vị ngoài luồng chính được cấp quyền tạm — ranh giới quyền mới |
| **Cập nhật trong bước** | Chi tiết hồ sơ · nút "Tiếp nhận" | *"Tiếp nhận phần việc để chuyển sang Đang làm, sau đó mới cập nhật tiến độ"* — máy trạng thái con bên trong một bước |
| **Chuyển quy trình (Move)** | Chi tiết hồ sơ + cấu hình bước | Hồ sơ nhảy giữa `QT_XA` ↔ `QT_TINH`; `QT_XA` B1 có *"Chuyển lên MTTQ tỉnh → Quy trình cấp tỉnh / B1 · Có lý do"* |
| **Phiên bản quy trình** | `/admin/WorkflowConfig` | `ĐÃ XUẤT BẢN v1` vs `BẢN NHÁP v1.1` — hồ sơ đang chạy bám bản nào? |
| **SLA theo bước** | Tab "SLA" trong cấu hình bước | Sinh "Hạn xử lý"; danh sách có bộ đếm "Quá hạn 607" |
| **Hành động đặc biệt theo bước** | Cấu hình bước | 4 cờ bật/tắt: Hủy tiếp nhận · Công khai hồ sơ · Phân loại hồ sơ · Kết quả/hoàn thành |
| **Xóa mềm hồ sơ** | Danh sách · nút "Xem hồ sơ đã xóa" | Hồ sơ xóa vẫn còn — phải kiểm không lọt ra công khai |
| **Đăng ký tài khoản tự phục vụ** | `/admin/Account/Register` (có link ngay trang đăng nhập admin) | Cổng quản trị cho tự đăng ký → xem `PQ-05.6` |

## 0.4b QUY TẮC NGHIỆP VỤ ĐÃ CHỐT — người trả lời xác nhận 2026-08-10

Hai câu hỏi lớn nhất của PART 2 **đã có câu trả lời chính thức**. Đây là **kỳ vọng chuẩn** — mọi case
liên quan phải chấm theo mục này, không chấm theo hiện trạng quan sát được.

### R-01 · Phạm vi xem ≠ phạm vi xử lý (trả lời `Q-MTTQ-51`)

> *"Vẫn cho phép xem hồ sơ từ đầu đến cuối nhưng không được xử lý."*

Đơn vị đã từng tham gia hồ sơ **phải xem được hồ sơ suốt vòng đời**, kể cả sau khi đã chuyển đi.
Chỉ **quyền thao tác** mới mất theo bước.

**⇒ Hiện trạng ĐẠT.** Khả năng này nằm ở bộ lọc **"Chế độ xem"** của màn Hồ sơ kiến nghị, hai giá trị:

| Giá trị | Tham số | Hiện gì |
|---|---|---|
| `Đang xử lý` | `AccessMode=Processing` | hồ sơ đơn vị **đang giữ** — đây là **mặc định** |
| `Theo dõi` | `AccessMode=Following` | hồ sơ đơn vị **đã xử lý rồi chuyển đi** |

Đo 2026-08-10 (`09-check-viewmode.js`): `QA-AT-ubnd-tinh` 1 → **3**; `QA-AT-mttq-tinh` 2 → **7**.
Câu hỏi `Q-MTTQ-34` **đóng** tại đây.

> **Bẫy đã sập một lần:** phép đo đầu tiên chỉ đọc chế độ mặc định rồi kết luận *"đơn vị mất quyền
> xem"* — sai, và suýt log thành bug mức Cao. **Mọi case đo phạm vi dữ liệu phải duyệt hết cả hai
> chế độ xem**, không được dừng ở mặc định.

Ghi chú UX còn lại (không phải lỗi): thẻ thống kê ghi **"Tổng hồ sơ"** nhưng chỉ đếm trong chế độ xem
đang chọn — nhãn dễ gây hiểu nhầm là toàn bộ hồ sơ của đơn vị.

### R-02 · Quyền thao tác gắn với người được giao xử lý (trả lời `Q-MTTQ-44`)

> *"Người được giao xử lý thì được thực hiện tất cả các thao tác xử lý, nhưng chỉ từ bước hồ sơ được
> tiếp nhận và xử lý, đồng thời không được sửa phần kết quả xử lý của người khác trên cùng một hồ sơ.
> Trường hợp đồng xử lý thì có thể cập nhật nội dung trong tiến độ và thêm file đính kèm."*

Tách thành ba luật kiểm được:

| Mã | Luật | Case |
|---|---|---|
| **R-02a** | Người được giao xử lý làm được **mọi** thao tác xử lý — **nhưng chỉ từ bước mình được giao trở đi**, không thao tác ngược vào bước trước đó | `PQ-06.1` |
| **R-02b** | **Không** được sửa phần kết quả xử lý **của người khác** trên cùng một hồ sơ | `PQ-06.2` |
| **R-02c** | Đơn vị **đồng xử lý** (phối hợp) chỉ được **cập nhật nội dung tiến độ** và **thêm file đính kèm** — không hơn | `PQ-06.3` |

**⇒ Phát hiện "quyền thao tác do bước quyết định, không do 63 quyền CitizenVoice" là ĐÚNG THIẾT KẾ**,
không phải lỗi. Nhưng kéo theo hai hệ quả vẫn phải xử lý:

1. **Tài liệu phân quyền phải ghi rõ điều này.** Đọc màn `/admin/Identity/Roles` không suy ra được
   người dùng làm được gì trên hồ sơ — đây là cái bẫy cho cả người vận hành lẫn người kiểm thử.
2. **Quyền 36 `Quản lý tệp đính kèm` có thể là quyền thừa.** Vai trò `SO_NGANH_UBND_TINH` **không**
   được cấp quyền 36 nhưng vẫn tải file lên được (đúng R-02a). Vậy quyền 36 đang chi phối cái gì?
   Nếu không chi phối gì thì nên gỡ khỏi màn Vai trò để khỏi gây hiểu nhầm. → `Q-MTTQ-52`

## 0.5 MA TRẬN QUYỀN THẬT — chụp 2026-08-10

Nguồn: `GET /AbpPermissionManagement/PermissionManagementModal?providerName=R&providerKey=<VAI_TRÒ>`,
nhóm **CitizenVoice** (63 quyền, chỉ số `Groups[1].Permissions[i]`). Đây là **kỳ vọng chuẩn** của mọi
case `PQ-01`.

| # | Quyền | ADMIN_SUPER | ADMIN_HDND | ADMIN_UBND | MTTQ_TINH | MTTQ_XA | HDND_TINH | HDND_XA | UBND_TINH | UBND_XA | SO_NGANH | VIEWER_TINH | VIEWER_DV |
|---|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| 0 | Xem dashboard quản trị | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| 1–28 | Danh mục (Đơn vị·Lĩnh vực·Nhóm LV·Địa bàn·Trạng thái·Cấp ĐV·Loại ĐV + CRUD) | ✓ | ✓ | ✓ | — | — | — | — | — | — | — | — | — |
| 29 | **Hồ sơ kiến nghị** | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| 30 | Thêm hồ sơ thủ công | ✓ | ✓ | ✓ | ✓ | ✓ | — | — | — | — | — | — | — |
| 31 | Thêm hồ sơ thủ công (chi tiết) | ✓ | ✓ | ✓ | ✓ | ✓ | — | — | — | — | — | — | — |
| 32 | Import hồ sơ từ Excel | ✓ | ✓ | ✓ | ✓ | ✓ | — | — | — | — | — | — | — |
| 33 | Xóa hồ sơ | ✓ | ✓ | ✓ | — | — | — | — | — | — | — | — | — |
| 34 | Xem hồ sơ đã xóa | ✓ | ✓ | ✓ | — | — | — | — | — | — | — | — | — |
| 35 | Kiểm tra nghi trùng | ✓ | ✓ | ✓ | ✓ | ✓ | — | — | — | — | — | — | — |
| 36 | Quản lý tệp đính kèm | ✓ | ✓ | ✓ | ✓ | ✓ | — | — | — | — | — | — | — |
| 37 | **Xử lý mọi hồ sơ** | ✓ | — | — | — | — | — | — | — | — | — | — | — |
| 38 | Cấu hình quy trình | ✓ | ✓ | — | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | — | — |
| 39 | Sửa bản nháp quy trình | ✓ | — | — | — | — | — | — | — | — | — | — | — |
| 40 | Xuất bản quy trình | ✓ | — | — | — | — | — | — | — | — | — | — | — |
| 41 | **Hủy hồ sơ** | — | — | — | ✓ | ✓ | — | — | — | — | — | — | — |
| 42 | **Công khai hồ sơ** | — | — | — | — | — | ✓ | ✓ | — | — | — | — | — |
| 43 | **Chuyển quy trình (Move)** | — | — | — | ✓ | ✓ | ✓ | ✓ | ✓ | — | — | — | — |
| 44 | Báo cáo | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| 45 | Lập / sinh báo cáo | ✓ | ✓ | ✓ | ✓ | — | ✓ | — | ✓ | — | — | — | — |
| 46 | Gửi báo cáo | ✓ | ✓ | ✓ | ✓ | — | ✓ | — | ✓ | — | — | — | — |
| 47 | Thu hồi báo cáo | ✓ | ✓ | ✓ | ✓ | — | ✓ | — | ✓ | — | — | — | — |
| 48 | Đánh dấu đã đọc / hoàn thành | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | — | — |
| 49–52 | Cấu hình hệ thống · lọc trùng · thông tin trang · Captcha | ✓ | ✓ | ✓ | — | — | — | — | — | — | — | — | — |
| 53 | Cấu hình mẫu email | — | — | — | — | — | — | — | — | — | — | — | — |
| 54–56 | Seed dữ liệu / tin tức / kiến nghị mẫu | — | — | — | — | — | — | — | — | — | — | — | — |
| 57 | Khôi phục bản nháp quy trình mặc định | — | — | — | — | — | — | — | — | — | — | — | — |
| 58 | Xóa toàn bộ hồ sơ yêu cầu kiến nghị | — | — | — | — | — | — | — | — | — | — | — | — |
| 59 | Xóa / seed lại danh mục | — | — | — | — | — | — | — | — | — | — | — | — |
| 60–62 | Xem hướng dẫn · thông báo hệ thống · thông báo đơn vị | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |

### Bảy bất thường rút ra từ chính ma trận này

Đây là nguồn của `PQ-01.x`. **Chưa cái nào được kết luận là lỗi** — tất cả cần dev/PO xác nhận chủ ý.

| # | Bất thường | Case |
|---|---|---|
| **A1** | `ADMIN_SUPER` **không** có 41 Hủy hồ sơ, 42 Công khai, 43 Move — nhưng UI hồ sơ vẫn hiện các nút đó khi đăng nhập `admin` | `PQ-01.2` |
| **A2** | **Không vai trò nào** có 53–59 (mẫu email, seed, khôi phục nháp, xóa toàn bộ hồ sơ, seed lại danh mục) — nhưng sidebar vẫn hiện "Mẫu email" và "Seed dữ liệu mẫu" | `PQ-01.3` |
| **A3** | `VIEWER_TINH` và `VIEWER_DON_VI` có **bộ quyền giống hệt nhau** → khác biệt "toàn tỉnh vs đơn vị mình" **không** nằm ở tầng quyền | `PQ-03.4` |
| **A4** | `SO_NGANH_UBND_TINH` có bộ quyền **giống hệt** `UBND_XA_PHUONG` | `PQ-01.5` |
| **A5** | `MTTQ_XA_PHUONG` (cấp xã) có 38 Cấu hình quy trình, nhưng `ADMIN_UBND` (cấp quản trị) **không** có | `PQ-01.6` |
| **A6** | 43 Move: `UBND_TINH` có, `UBND_XA_PHUONG` không — trong khi `QT_XA` B1–B3 mới là nơi cấu hình Move lên tỉnh | `PQ-01.7` |
| **A7** | Hệ thống có **13 vai trò**; `ROLE_PERMISSION_MATRIX_V4.md` ghi 10, `danh-sach-chuc-nang-CHINH-THUC.xlsx` ghi 12 | `PQ-05.1` |

## 0.6 FIXTURE BỔ SUNG — thay thế FIX-11/FIX-12 của PART 1

`FIX-11`/`FIX-12` của PART 1 giả định phải tự tạo tài khoản từ số không. Không còn đúng: `/admin/Identity/Roles`
cho thấy tài khoản theo vai trò **đã tồn tại** (`MTTQ_XA_PHUONG` 56 · `HDND_XA_PHUONG` 56 ·
`UBND_XA_PHUONG` 56 · `SO_NGANH_UBND_TINH` 15 · `MTTQ_TINH`/`HDND_TINH`/`UBND_TINH`/`ADMIN_HDND`/`ADMIN_UBND`
mỗi vai trò 1 · `ADMIN_SUPER` 2 · `VIEWER_TINH`/`VIEWER_DON_VI` **0**).

| Fixture | Nội dung | Cách dựng |
|---|---|---|
| `FIX-13` | 1 tài khoản mỗi vai trò trong 10 vai trò nghiệp vụ, đặt tên `QA-AT-<role>` | `/admin/Identity/Users` → Tạo → tab **Roles** (13 checkbox) + tab **Đơn vị** (186 đơn vị) |
| `FIX-14` | 2 tài khoản **cùng vai trò, khác đơn vị** (vd `QA-AT-mttq-xa-A` ở Xã A, `QA-AT-mttq-xa-B` ở Xã B) | dùng cho `PQ-03` (phạm vi dữ liệu) và IDOR |
| `FIX-15` | 1 tài khoản **2 vai trò** (`MTTQ_XA_PHUONG` + `HDND_XA_PHUONG`) | dùng cho `PQ-04.1` (hợp quyền) |
| `FIX-16` | 1 tài khoản **2 đơn vị** khác cấp (1 xã + 1 sở) | dùng cho `PQ-04.2` (hợp phạm vi) |
| `FIX-17` | 1 tài khoản vai trò `VIEWER_TINH` và 1 `VIEWER_DON_VI` (hiện **0 user**, chưa ai từng dùng) | dùng cho `PQ-03.4` |
| `FIX-18` | 1 hồ sơ `QT_XA` ở mỗi bước B1…B4 | 4 hồ sơ, tiền tố `QA-AUTOTEST` |
| `FIX-19` | 1 hồ sơ `QT_TINH` ở mỗi bước B1…B6 | 6 hồ sơ, tiền tố `QA-AUTOTEST` |

**Quy ước bắt buộc:** mật khẩu tài khoản fixture ghi trong `account.md` (đã `.gitignore`), **không**
ghi vào file này. Tài khoản fixture đặt `ShouldChangePasswordOnNextLogin = false` để script đăng nhập
được; ghi lại điều này trong báo cáo vì nó **khác** cấu hình tài khoản thật.

> **Vẫn cần hỏi khách:** mật khẩu của các tài khoản vai trò **có sẵn** (56 tài khoản `MTTQ_XA_PHUONG`…).
> Không có thì `PQ-02`/`PQ-03` phải chạy bằng tài khoản `QA-AT-*` tự tạo — kiểm được cơ chế, nhưng
> **không** kiểm được cấu hình thật của tài khoản đang vận hành. Ghi rõ giới hạn này khi báo cáo. → `Q-MTTQ-33`

## 0.7 PHẠM VI PART 2

**Có trong PART 2:** `INT` (hồ sơ kiến nghị) · `RPT` (báo cáo) · `PQ` (phân quyền & vai trò) — theo yêu
cầu ưu tiên, và **thiên về case logic** (Functional/Data/Security), không soạn case thuần UI.

**KHÔNG có trong PART 2, phải viết riêng:** `WF` (quy trình — cần viết lại toàn bộ theo cấu hình động,
khối lượng lớn nhất) · `TA` · `SYS` · `SEC` · `PERF` · `CLN` · `EXT`. Phân hệ `CLN` của PART 1 **vẫn bắt
buộc chạy cuối batch** dù chưa soạn lại.

---

## INT — Hồ sơ kiến nghị

### INT-03 Danh sách hồ sơ (`/admin/Petitions`)

Cấu trúc xác nhận 2026-08-10 — cột: `Ngày tiếp nhận` · `Người gửi` · `Địa bàn / Cấp thụ lý` · `Lĩnh vực` ·
`Nội dung phản ánh/kiến nghị` · `Trạng thái / Giai đoạn` · `Đơn vị đang giữ` · `Thao tác`.
Bộ lọc: `Chế độ xem` · `Từ khóa` · `Trạng thái` (9) · `Lĩnh vực` (18) · `Cấp thụ lý` (3) ·
`Đơn vị xử lý` (187) · `Khoảng thời gian` · `Hiển thị` (10/25/50/100).

**INT-03.1** [P0 · Positive · Data] Thẻ thống kê khớp kết quả lọc tương ứng
- TĐK: Đăng nhập `admin`, ở `/admin/Petitions`.
- Bước: 1) Ghi 5 thẻ: Tổng hồ sơ · Mới tiếp nhận · Đang xử lý · Đã phản hồi/giải quyết · Quá hạn / 2) Lọc `Trạng thái = Mới tiếp nhận`, đọc tổng số bản ghi / 3) Lặp cho `Đang xử lý`, `Đã xử lý` / 4) VERIFY: mỗi số thẻ **bằng** tổng bản ghi của bộ lọc tương ứng / 5) VERIFY: `Mới tiếp nhận + Đang xử lý + Đã phản hồi ≤ Tổng hồ sơ`
- Dữ liệu: snapshot 2026-08-10 — Tổng 635 · Mới 0 · Đang xử lý 609 · Đã phản hồi 26 · Quá hạn 607
- Kỳ vọng (bất biến): Số thẻ và số bản ghi lọc **khớp tuyệt đối**. Lệch = lỗi, kể cả lệch 1.
- FLAG: `SUSPECTED-GAP` nếu lệch — thẻ và bảng nhiều khả năng dùng 2 truy vấn khác nhau.
- Vai trò: bất kỳ vai trò có quyền 29

**INT-03.2** [P0 · Positive · Functional] "Chế độ xem" tách đúng hồ sơ đang giữ với hồ sơ đã chuyển đi
- TĐK: Tài khoản thuộc đơn vị đã xử lý ≥1 hồ sơ rồi chuyển đi (vd `QA-AT-mttq-tinh`). Dropdown `Chế độ xem`: `Đang xử lý` (`AccessMode=Processing`) · `Theo dõi` (`AccessMode=Following`).
- Bước: 1) Chọn `Đang xử lý`, ghi tổng số + toàn bộ mã hồ sơ / 2) Chọn `Theo dõi`, ghi tương tự / 3) VERIFY: **mọi** hồ sơ ở `Đang xử lý` có `Đơn vị đang giữ` = đơn vị mình / 4) VERIFY: **mọi** hồ sơ ở `Theo dõi` có `Đơn vị đang giữ` = đơn vị **khác**, nhưng lịch sử luân chuyển **có** mốc của đơn vị mình / 5) VERIFY: hai tập **không giao nhau** / 6) VERIFY: mở được chi tiết hồ sơ ở `Theo dõi` nhưng **không** có nút thao tác nào
- Dữ liệu: `Processing`, `Following`
- Kỳ vọng (bất biến): `Đang xử lý` = đang giữ · `Theo dõi` = đã chuyển đi nhưng từng tham gia. Cộng lại phải phủ hết hồ sơ đơn vị từng chạm. Đây là cơ chế hiện thực quy tắc `R-01`.
- Trace: đo 2026-08-10 — `QA-AT-ubnd-tinh` 1 → 3; `QA-AT-mttq-tinh` 2 → 7
- FLAG: `VERIFIED-20260810`. **Case này là chốt chặn của cả nhóm đo phạm vi** — bỏ qua nó thì mọi kết luận về "đơn vị thấy bao nhiêu hồ sơ" đều sai vì chỉ đọc chế độ mặc định.
- Vai trò: bất kỳ vai trò có quyền 29

**INT-03.3** [P0 · Positive · Data] Lọc "Cấp thụ lý" khớp quy trình hồ sơ đang chạy
- TĐK: `admin`.
- Bước: 1) Lọc `Cấp thụ lý = Tỉnh`, mở 3 hồ sơ bất kỳ / 2) VERIFY: cả 3 chạy `QT_TINH` (tên bước thuộc danh sách 6 bước §0.4) / 3) Lọc `Cấp thụ lý = Xã / phường`, mở 3 hồ sơ / 4) VERIFY: cả 3 chạy `QT_XA` (4 bước)
- Dữ liệu: —
- Kỳ vọng: `Cấp thụ lý` ánh xạ 1–1 với quy trình đang áp. Hồ sơ cấp Tỉnh chạy bước của `QT_XA` (hoặc ngược lại) = lỗi dữ liệu nghiêm trọng.
- FLAG:
- Vai trò: —

**INT-03.4** [P1 · Positive · Data] Lọc "Đơn vị xử lý" khớp cột "Đơn vị đang giữ"
- TĐK: `admin`. Dropdown có 187 đơn vị.
- Bước: 1) Chọn 1 đơn vị có nhiều hồ sơ (vd `Sở Nông nghiệp và Môi trường`) / 2) VERIFY: **mọi** dòng có `Đơn vị đang giữ` = đúng đơn vị đó / 3) Sang trang 2 và trang cuối, VERIFY lại
- Dữ liệu: 1 đơn vị bất kỳ
- Kỳ vọng: Không dòng nào lệch đơn vị, ở **mọi** trang (không chỉ trang 1).
- FLAG:
- Vai trò: —

**INT-03.5** [P1 · Positive · Functional] Tổ hợp nhiều bộ lọc cùng lúc (giao, không phải hợp)
- TĐK: `admin`.
- Bước: 1) Áp đồng thời `Trạng thái = Đang xử lý` + `Cấp thụ lý = Tỉnh` + 1 `Lĩnh vực` / 2) VERIFY: mọi dòng thỏa **cả 3** điều kiện / 3) VERIFY: tổng số ≤ tổng của từng bộ lọc riêng lẻ
- Dữ liệu: —
- Kỳ vọng: Các bộ lọc kết hợp bằng **AND**. Nếu kết quả lớn hơn bộ lọc đơn lẻ → đang dùng OR, sai.
- FLAG:
- Vai trò: —

**INT-03.6** [P1 · Edge · Data] Lọc "Khoảng thời gian" tính theo ngày tiếp nhận, bao gồm 2 đầu mút
- TĐK: `admin`. Biết 1 hồ sơ có ngày tiếp nhận cụ thể `{ngayX}`.
- Bước: 1) Lọc khoảng `{ngayX}` → `{ngayX}` (cùng ngày) / 2) VERIFY: hồ sơ đó **có** trong kết quả / 3) Lọc `{ngayX - 1 ngày}` → `{ngayX - 1 ngày}` / 4) VERIFY: hồ sơ đó **không** có / 5) VERIFY: mọi dòng kết quả có `Ngày tiếp nhận` nằm trong khoảng
- Dữ liệu: `{ngayX}` = ngày của hồ sơ mới nhất trong danh sách
- Kỳ vọng: Khoảng thời gian **bao gồm** cả ngày đầu và ngày cuối; lọc theo đúng `Ngày tiếp nhận` chứ không phải ngày cập nhật.
- FLAG:
- Vai trò: —

**INT-03.7** [P1 · Positive · Data] Phân trang không lặp và không sót bản ghi
- TĐK: `admin`, `Hiển thị = 10`.
- Bước: 1) Ghi mã hồ sơ của trang 1, 2, 3 / 2) VERIFY: không mã nào xuất hiện ở 2 trang / 3) Đổi `Hiển thị = 100`, ghi trang 1 / 4) VERIFY: 30 mã của 3 trang đầu (pageSize 10) đều nằm trong 100 mã đầu (pageSize 100), đúng thứ tự
- Dữ liệu: —
- Kỳ vọng: Thứ tự sắp xếp ổn định giữa các lần tải; đổi `pageSize` không làm mất/lặp bản ghi.
- FLAG: Danh sách sắp theo ngày tiếp nhận giảm dần — hồ sơ mới vào giữa 2 lần tải có thể gây lệch; chạy khi không có luồng nhập liệu.
- Vai trò: —

**INT-03.8** [P1 · Negative · Security] Hồ sơ đã xóa mềm không lọt vào danh sách thường
- TĐK: `admin` (có quyền 33/34). Đã xóa mềm 1 hồ sơ `QA-AUTOTEST`.
- Bước: 1) Xóa 1 hồ sơ `QA-AUTOTEST` bằng nút "Xóa hồ sơ" / 2) VERIFY: hồ sơ **biến mất** khỏi danh sách thường, kể cả khi tìm đúng mã / 3) Bấm "Xem hồ sơ đã xóa" / 4) VERIFY: hồ sơ **có** ở đó / 5) VERIFY: tra cứu công khai bằng `{maTraCuu}` của hồ sơ đó **không** ra kết quả / 6) VERIFY: thẻ "Tổng hồ sơ" giảm 1
- Dữ liệu: 1 hồ sơ `QA-AUTOTEST` tự tạo
- Kỳ vọng: Xóa mềm ẩn hồ sơ khỏi **cả** danh sách nội bộ thường **và** cổng công khai; chỉ hiện trong màn "đã xóa".
- Dọn: Không cần — hồ sơ đã ở trạng thái xóa.
- FLAG: `DESTRUCTIVE` — chỉ chạy trên hồ sơ tự tạo.
- Vai trò: cần quyền 33 + 34

**INT-03.9** [P2 · Negative · Security] Tìm kiếm không rò rỉ hồ sơ ngoài phạm vi của vai trò
- TĐK: `FIX-14` — 2 tài khoản cùng vai trò, khác đơn vị.
- Bước: 1) Đăng nhập tài khoản đơn vị A / 2) Tìm bằng **mã hồ sơ đầy đủ** của hồ sơ thuộc đơn vị B / 3) VERIFY: không ra kết quả, hoặc ra nhưng không mở được chi tiết / 4) Lặp với tìm theo tên người gửi của hồ sơ B
- Dữ liệu: mã hồ sơ thuộc đơn vị B
- Kỳ vọng: Ô tìm kiếm bị giới hạn theo cùng phạm vi với danh sách. Tìm được hồ sơ ngoài phạm vi = rò rỉ.
- FLAG: liên quan `PQ-03`
- Vai trò: `FIX-14`

### INT-04 Chi tiết hồ sơ & hành động theo bước

Cấu trúc xác nhận 2026-08-10 — khối: thông tin hồ sơ · `Nội dung kiến nghị` · `Đơn vị phối hợp trong bước này` ·
`Cập nhật trong bước này` · `File đính kèm` · `Lịch sử chuyển hồ sơ` · `Lịch sử xử lý chi tiết` ·
`Lịch sử xử lý của bước`. Trường: `Mã tra cứu` · `Công khai hồ sơ` · `Cấp thụ lý` · `Địa bàn` · `Người gửi` ·
`Điện thoại` · `Email` · `Email thông báo kết quả` · `Địa chỉ` · `Ngày tiếp nhận` · `Đơn vị đang giữ` ·
`Giai đoạn` · `Trạng thái` · `Hạn xử lý` · `Lĩnh vực` · `Nguồn hồ sơ`.

**INT-04.1** [P0 · Positive · Functional] Nút hành động khớp đúng cấu hình bước hiện tại
- TĐK: `FIX-18`/`FIX-19` — hồ sơ ở từng bước đã biết.
- Bước: 1) Mở `/admin/WorkflowConfig/Edit/<QT>`, ghi danh sách "Chuyển bước" của bước B*n* / 2) Mở hồ sơ đang ở B*n* / 3) VERIFY: tập nút hành động **bằng đúng** danh sách đó, **đúng thứ tự** hiển thị đã cấu hình / 4) VERIFY: không có nút nào của bước khác
- Dữ liệu: mọi bước của `QT_XA` (4) và `QT_TINH` (6)
- Kỳ vọng: Nút trên hồ sơ = cấu hình bước, một-đối-một. Đây là bất biến cốt lõi của quy trình động.
- FLAG: Case này thay thế `INT-04.3` của v1 (vốn đối chiếu với dãy bước cố định, nay đã sai).
- Trace: `QT_TINH` B1 cấu hình 2 chuyển bước ("Chuyển HĐND tỉnh → B2", "Trả kết quả → B6"); hồ sơ ở B4 quan sát được 3 nút ("Chuyển về bước trước", "Trình Trung ương", "Trả kết quả")
- Vai trò: vai trò khớp "Loại xử lý chính" của bước

**INT-04.2** [P0 · Negative · Security] Bước không bật cờ "Hủy tiếp nhận" thì không hủy được — kể cả gọi thẳng API
- TĐK: Biết 1 bước **không** bật "Hủy tiếp nhận" (đọc cấu hình). Hồ sơ `QA-AUTOTEST` đang ở bước đó.
- Bước: 1) VERIFY: UI **không** hiện nút hủy / 2) Bắt request hủy từ một bước **có** bật cờ (DevTools) / 3) Phát lại request đó lên hồ sơ đang ở bước không bật cờ / 4) VERIFY: backend từ chối / 5) VERIFY: trạng thái hồ sơ **không** đổi thành `CANCELLED`
- Dữ liệu: hồ sơ `QA-AUTOTEST`
- Kỳ vọng: Cờ "Hành động đặc biệt" được kiểm ở **backend**, không chỉ ẩn nút. Đây là case bảo mật quan trọng nhất của nhóm quy trình động.
- FLAG: `TOOL-DEVTOOLS`
- Vai trò: vai trò có quyền 41

**INT-04.3** [P0 · Positive · Data] "Trạng thái" và "Giai đoạn" là hai trục độc lập, nhất quán với cấu hình
- TĐK: `FIX-18`/`FIX-19`.
- Bước: 1) Với mỗi bước, đọc "Trạng thái hồ sơ" đã gán trong cấu hình / 2) Mở hồ sơ ở bước đó / 3) VERIFY: trường `Trạng thái` đúng mã đã gán / 4) VERIFY: trường `Giai đoạn` = tên bước / 5) Với bước gán "— Không gán —", VERIFY: `Trạng thái` **giữ nguyên** giá trị của bước trước, không rỗng, không tự đặt về `NEW`
- Dữ liệu: 8 mã trạng thái §0.4
- Kỳ vọng: Chuyển sang bước không gán trạng thái thì trạng thái không đổi. Bị reset hoặc rỗng = lỗi.
- FLAG: `SUSPECTED-GAP` — hành vi "không gán" chưa có tài liệu mô tả.
- Hỏi: `Q-MTTQ-35`
- Vai trò: —

**INT-04.4** [P0 · Positive · Functional] Máy trạng thái con "Cập nhật trong bước": phải Tiếp nhận trước khi cập nhật tiến độ
- TĐK: Hồ sơ ở bước xử lý, khối `Cập nhật trong bước này` hiện chữ *"Tiếp nhận phần việc để chuyển sang Đang làm, sau đó mới cập nhật tiến độ."*
- Bước: 1) VERIFY: trước khi bấm "Tiếp nhận", **không** có ô nhập tiến độ / 2) Bấm "Tiếp nhận" / 3) VERIFY: xuất hiện chức năng cập nhật tiến độ / 4) Thêm 1 cập nhật, VERIFY: hiện trong `Lịch sử xử lý của bước` kèm người + thời điểm / 5) VERIFY: cập nhật **không** xuất hiện ở bước khác
- Dữ liệu: nội dung `QA-AUTOTEST tien do 1`
- Kỳ vọng: Không cập nhật được tiến độ khi chưa tiếp nhận phần việc; cập nhật gắn đúng vào bước đang mở.
- FLAG: Khái niệm mới, chưa case nào của v1/v2 phủ.
- Vai trò: vai trò khớp bước

**INT-04.5** [P0 · Negative · Security] Bỏ qua bước "Tiếp nhận" bằng cách gọi thẳng API cập nhật tiến độ
- TĐK: như `INT-04.4`, hồ sơ **chưa** bấm "Tiếp nhận".
- Bước: 1) Bắt request cập nhật tiến độ trên hồ sơ đã tiếp nhận / 2) Phát lại lên hồ sơ chưa tiếp nhận / 3) VERIFY: backend từ chối / 4) VERIFY: `Lịch sử xử lý của bước` không có bản ghi rác
- Dữ liệu: —
- Kỳ vọng: Ràng buộc thứ tự được kiểm ở backend.
- FLAG: `TOOL-DEVTOOLS`
- Vai trò: —

**INT-04.6** [P0 · Positive · Functional] Giao đơn vị phối hợp cấp quyền tạm, đúng phạm vi bước
- TĐK: Hồ sơ ở bước bất kỳ; `FIX-14` (tài khoản thuộc đơn vị khác luồng chính).
- Bước: 1) Bấm "Giao đơn vị phối hợp", chọn đơn vị của tài khoản `FIX-14` / 2) VERIFY: đơn vị hiện trong khối `Đơn vị phối hợp trong bước này` / 3) Đăng nhập tài khoản `FIX-14` / 4) VERIFY: **thấy** hồ sơ và mở được chi tiết / 5) VERIFY: **không** thao tác được nút chuyển bước (phối hợp ≠ xử lý chính) / 6) Chuyển hồ sơ sang bước kế / 7) VERIFY: quyền phối hợp **hết hiệu lực**, tài khoản `FIX-14` không còn thấy hồ sơ
- Dữ liệu: —
- Kỳ vọng (bất biến): Phối hợp cấp quyền **đọc + cập nhật trong bước**, không cấp quyền chuyển bước, và **chỉ trong phạm vi bước được giao**.
- Dọn: Gỡ đơn vị phối hợp.
- FLAG: `SUSPECTED-GAP` — ranh giới quyền của "phối hợp" chưa có trong tài liệu nào.
- Hỏi: `Q-MTTQ-36`
- Vai trò: `FIX-14`

**INT-04.7** [P0 · Positive · Data] Lịch sử chuyển hồ sơ ghi đủ, đúng thứ tự, đúng đơn vị nguồn–đích
- TĐK: `FIX-19` — hồ sơ `QT_TINH` đã đi B1→B4.
- Bước: 1) Mở `Lịch sử chuyển hồ sơ` / 2) VERIFY: mỗi mốc ghi đủ **hành động · đơn vị nguồn → đơn vị đích · thời điểm · người thực hiện** / 3) VERIFY: đơn vị đích của mốc *n* = đơn vị nguồn của mốc *n+1* (chuỗi liên tục, không đứt) / 4) VERIFY: thời điểm tăng dần / 5) VERIFY: `Đơn vị đang giữ` hiện tại = đơn vị đích của mốc cuối
- Dữ liệu: —
- Kỳ vọng: Chuỗi luân chuyển liên tục và khớp với `Đơn vị đang giữ`.
- Trace: quan sát 2026-08-10 trên `KN-20260810-51916654` — 4 mốc liên tục MTTQ tỉnh → HĐND tỉnh → UBND tỉnh → Sở NN&MT, khớp `Đơn vị đang giữ`
- FLAG:
- Vai trò: —

**INT-04.8** [P1 · Negative · Data] "Chuyển về bước trước" hoàn nguyên đúng, không xóa lịch sử
- TĐK: Hồ sơ `QA-AUTOTEST` ở bước B*n* (n ≥ 2).
- Bước: 1) Ghi trạng thái + đơn vị giữ + số mốc lịch sử / 2) Bấm "Chuyển về bước trước" / 3) VERIFY: `Giai đoạn` về đúng B*n−1* / 4) VERIFY: `Đơn vị đang giữ` về đúng đơn vị của B*n−1* / 5) VERIFY: `Trạng thái` về đúng trạng thái gán cho B*n−1* / 6) VERIFY: lịch sử **tăng thêm** 1 mốc lùi bước, **không** xóa mốc cũ / 7) VERIFY: các cập nhật đã ghi ở B*n* vẫn còn khi quay lại B*n*
- Dữ liệu: hồ sơ `QA-AUTOTEST`
- Kỳ vọng: Lùi bước là **thao tác cộng thêm**, không phải hoàn tác xóa dấu vết.
- FLAG: Thay `WF-07` của v1.
- Vai trò: —

**INT-04.9** [P1 · Negative · Security] Ẩn danh — không lộ danh tính người gửi ở mọi lớp
- TĐK: 1 hồ sơ gửi ẩn danh (`FIX-09` PART 1).
- Bước: 1) Mở chi tiết / 2) VERIFY: trường `Người gửi`/`Điện thoại`/`Email`/`Địa chỉ` không hiện thông tin thật / 3) VERIFY: **HTML source** không chứa / 4) VERIFY: **payload API** của trang không chứa / 5) VERIFY: bản xuất Excel (nếu có) không chứa
- Dữ liệu: —
- Kỳ vọng: Ẩn danh phải kín ở cả 3 lớp: hiển thị, HTML, API.
- FLAG: `SUSPECTED-GAP`
- Vai trò: —

**INT-04.10** [P1 · Positive · Data] "Hạn xử lý" sinh theo SLA của bước, đổi bước thì tính lại
- TĐK: Hồ sơ `QA-AUTOTEST`; đã đọc tab "SLA" của các bước.
- Bước: 1) Ghi `Hạn xử lý` khi hồ sơ ở B*n* / 2) VERIFY: khớp công thức SLA của B*n* tính từ thời điểm vào bước / 3) Chuyển sang B*n+1* / 4) VERIFY: `Hạn xử lý` được tính lại theo SLA của B*n+1* / 5) VERIFY: hồ sơ quá hạn được đếm vào thẻ "Quá hạn" ở danh sách
- Dữ liệu: —
- Kỳ vọng: Hạn xử lý bám SLA **của bước hiện tại**, không phải hạn cố định từ lúc tiếp nhận.
- FLAG: `NEEDS-UI-DISCOVERY` — chưa đọc chi tiết tab SLA.
- Hỏi: `Q-MTTQ-37`
- Vai trò: —

**INT-04.11** [P1 · Positive · Functional] Email thông báo kết quả chỉ gửi khi hồ sơ được công khai
- TĐK: Hồ sơ `QA-AUTOTEST` có email người gửi, chưa công khai. Trường hiện *"Chưa gửi (kết quả chưa công khai)"*.
- Bước: 1) VERIFY: trạng thái email = "Chưa gửi" / 2) Đưa hồ sơ tới bước công khai, bật `Công khai hồ sơ` / 3) VERIFY: trạng thái email đổi sang đã gửi, có thời điểm / 4) VERIFY: hồ sơ **không** công khai thì email **không** bao giờ gửi
- Dữ liệu: email `QA-AUTOTEST` (hộp thư kiểm soát được)
- Kỳ vọng: Email gắn chặt với sự kiện công khai, không gửi sớm.
- FLAG: `MANUAL-ONLY` (cần đọc hộp thư thật)
- Vai trò: vai trò có quyền 42

**INT-04.12** [P2 · Negative · Security] IDOR — mở thẳng URL chi tiết hồ sơ ngoài phạm vi
- TĐK: `FIX-14`.
- Bước: 1) Đăng nhập đơn vị A, lấy URL `/admin/Petitions/Detail/{id}` của hồ sơ thuộc đơn vị B / 2) Truy cập thẳng / 3) VERIFY: bị chặn (403/redirect), **không** render nội dung / 4) VERIFY: thông báo lỗi không lộ thông tin hồ sơ B
- Dữ liệu: `{id}` hồ sơ đơn vị B
- Kỳ vọng: Chặn theo phạm vi đơn vị, và thông báo lỗi không rò rỉ.
- FLAG:
- Vai trò: `FIX-14`

### INT-05 Tạo hồ sơ thủ công & Import

**INT-05.1** [P0 · Positive · Functional] Tạo thủ công vào đúng quy trình theo "Cấp thụ lý"
- TĐK: Tài khoản có quyền 30.
- Bước: 1) `/admin/Petitions/CreateManual`, chọn `Cấp thụ lý = Xã / phường`, điền tối thiểu, lưu / 2) VERIFY: hồ sơ vào `QT_XA` B1, `Giai đoạn` = "Tiếp nhận và phân loại tại MTTQ xã/phường" / 3) Lặp với `Cấp thụ lý = Tỉnh` / 4) VERIFY: vào `QT_TINH` B1 / 5) VERIFY: cả hai được cấp `Mã hồ sơ` + `Mã tra cứu` đúng định dạng
- Dữ liệu: Người gửi `QA-AUTOTEST Nguyen Van A`; nội dung `QA-AUTOTEST ...`
- Kỳ vọng: Cấp thụ lý quyết định quy trình ngay lúc tạo. Định dạng mã: `KN-YYYYMMDD-xxxxxxxx`, tra cứu `TC-YYYYMMDD-xxxxxxxxxx`.
- Dọn: `CLN-01`
- Trace: quan sát 2026-08-10 — `KN-20260810-51916654` / `TC-20260810-DBB3E34298`
- FLAG:
- Vai trò: quyền 30

**INT-05.2** [P0 · Negative · Data] Hồ sơ mới tạo: tra cứu được bằng mã, nhưng chưa lên trang công khai
- TĐK: Vừa tạo hồ sơ `QA-AUTOTEST` (`INT-05.1`).
- Bước: 1) VERIFY: trường `Công khai hồ sơ` = "Không công khai" / 2) `GET /api/public/petitions/{maTraCuu}` **không đăng nhập** / 3) VERIFY: trả `200` **có** dữ liệu hồ sơ — tra cứu bằng mã luôn ra / 4) VERIFY: phản hồi **không** chứa tên người gửi, điện thoại, email, địa chỉ / 5) Mở trang công khai `/` / 6) VERIFY: hồ sơ **không** có trong danh sách
- Dữ liệu: `{maTraCuu}` dạng `TC-YYYYMMDD-xxxxxxxxxx`
- Kỳ vọng (bất biến): **Hai trục độc lập** — tra cứu bằng mã **luôn** ra (khách chốt 2026-08-10); cờ "Công khai hồ sơ" chỉ điều khiển việc hiện trên **trang công khai**. Mặc định hồ sơ mới: tra cứu được, chưa lên trang công khai.
- Trace: đo 2026-08-10 trên `KN-20260810-84FE608F` — đúng cả hai; API không trả dữ liệu cá nhân
- FLAG: **Không đo bằng HTML của `/tra-cuu`** — trang đó render bằng JS nên HTML server luôn rỗng, đo kiểu đó luôn cho "không thấy" và đã dẫn tới kết luận sai một lần. Phải gọi API.
- Vai trò: (không cần đăng nhập)

**INT-05.3** [P1 · Negative · Functional] Cảnh báo nghi trùng chặn đúng, không chặn nhầm
- TĐK: Tài khoản có quyền 35. Đã đọc `/admin/Catalog/DuplicateCheckSettings`.
- Bước: 1) Tạo hồ sơ `QA-AUTOTEST` nội dung X / 2) Tạo hồ sơ thứ 2 nội dung **giống hệt**, cùng người gửi / 3) VERIFY: hiện cảnh báo nghi trùng, nêu rõ hồ sơ nào / 4) VERIFY: vẫn **cho phép** tạo nếu người dùng xác nhận (cảnh báo ≠ chặn cứng) / 5) Tạo hồ sơ thứ 3 nội dung khác hẳn / 6) VERIFY: **không** cảnh báo
- Dữ liệu: nội dung `QA-AUTOTEST trung lap`
- Kỳ vọng: Ngưỡng trùng khớp cấu hình; không có dương tính giả với nội dung khác hẳn.
- Dọn: `CLN-01`
- FLAG: Ngưỡng cụ thể chưa đọc → nếu chưa có số, ghi `BLOCKED` thay vì đoán.
- Hỏi: `Q-MTTQ-38`
- Vai trò: quyền 35

**INT-05.4** [P1 · Negative · Data] Import Excel — file lỗi một phần thì xử lý ra sao
- TĐK: Tài khoản có quyền 32.
- Bước: 1) Chuẩn bị file 10 dòng, trong đó 3 dòng thiếu trường bắt buộc / 2) Import / 3) VERIFY: hệ thống nêu rõ **dòng nào** lỗi và **vì sao** / 4) VERIFY: hành vi nhất quán — hoặc nhận 7 dòng hợp lệ, hoặc từ chối cả file; **không** được nhận một phần rồi báo thành công / 5) VERIFY: số hồ sơ tăng đúng bằng số dòng thực nhận
- Dữ liệu: file `QA-AUTOTEST-import-loi.xlsx`
- Kỳ vọng (bất biến): Kết quả import khớp với thông báo. Hai hành vi (nhận một phần / từ chối cả file) đều hợp lệ, miễn nhất quán và nói rõ.
- Dọn: `CLN-01`
- FLAG:
- Vai trò: quyền 32

---

## RPT — Báo cáo

Cấu trúc xác nhận 2026-08-10 — 4 tab: `Báo cáo đến` · `Tự lập báo cáo` · `Báo cáo đi` · `Tra cứu báo cáo`.
Cột: `Tiêu đề` · `Mẫu báo cáo` · `Kỳ` · `Trạng thái` · `Đơn vị lập`.
Bộ lọc: `Từ khóa` · `Trạng thái` (Chưa đọc/Đã đọc/Đã hoàn thành) · `Mẫu báo cáo` (4) · `Đơn vị lập` ·
`Khoảng thời gian` · cờ `Hiển thị báo cáo đã xóa/thu hồi`.
**4 mẫu:** `Tổng hợp` · `Tổng hợp thống kê` · `Kết quả trả lời` · `Thủ công`.

**RPT-01.1** [P0 · Positive · Data] Số liệu báo cáo tổng hợp khớp danh sách hồ sơ cùng điều kiện
- TĐK: Tài khoản có quyền 45.
- Bước: 1) Sinh báo cáo mẫu `Tổng hợp thống kê` cho kỳ `{kyX}`, đơn vị `{dvX}` / 2) Ghi các con số trong báo cáo / 3) Sang `/admin/Petitions`, lọc đúng cùng kỳ + cùng đơn vị / 4) VERIFY: **từng** con số khớp tuyệt đối
- Dữ liệu: `{kyX}` = kỳ gần nhất có dữ liệu; `{dvX}` = 1 đơn vị nhiều hồ sơ
- Kỳ vọng: Báo cáo và danh sách dùng **cùng một** nguồn số liệu. Lệch = lỗi nghiêm trọng vì báo cáo là sản phẩm gửi cấp trên.
- FLAG: `SUSPECTED-GAP` — báo cáo và danh sách nhiều khả năng là 2 truy vấn độc lập.
- Vai trò: quyền 45

**RPT-01.2** [P0 · Positive · Data] Báo cáo chốt số tại thời điểm sinh, không đổi theo dữ liệu sau đó
- TĐK: Đã sinh 1 báo cáo `QA-AUTOTEST`.
- Bước: 1) Ghi số liệu báo cáo / 2) Tạo thêm 1 hồ sơ `QA-AUTOTEST` thuộc cùng kỳ + đơn vị / 3) Mở lại báo cáo cũ / 4) VERIFY: số liệu **không** đổi / 5) Sinh báo cáo mới cùng tham số / 6) VERIFY: báo cáo mới **có** tính hồ sơ vừa thêm
- Dữ liệu: —
- Kỳ vọng (bất biến): Báo cáo đã sinh là **ảnh chụp**, không phải truy vấn sống. Nếu là truy vấn sống thì báo cáo đã gửi cấp trên sẽ tự đổi số — phải báo cáo rõ hành vi nào đang đúng.
- Dọn: `CLN-01`
- FLAG: Đây là câu hỏi thiết kế, không phải lỗi hiển nhiên — ghi nhận hành vi thật rồi đối chiếu PO.
- Hỏi: `Q-MTTQ-39`
- Vai trò: quyền 45

**RPT-01.3** [P0 · Positive · Functional] Vòng đời: lập → gửi → đến → đọc → hoàn thành
- TĐK: `FIX-13` — tài khoản đơn vị gửi (quyền 45+46) và tài khoản đơn vị nhận (quyền 48).
- Bước: 1) Đơn vị A lập báo cáo `QA-AUTOTEST`, VERIFY: hiện ở tab `Tự lập báo cáo` của A / 2) A gửi, VERIFY: chuyển sang tab `Báo cáo đi` của A / 3) Đăng nhập đơn vị B, VERIFY: hiện ở tab `Báo cáo đến` của B, trạng thái `Chưa đọc` / 4) B mở, VERIFY: chuyển `Đã đọc` / 5) B đánh dấu hoàn thành, VERIFY: chuyển `Đã hoàn thành` / 6) VERIFY: A nhìn thấy trạng thái cập nhật của B
- Dữ liệu: tiêu đề `QA-AUTOTEST bao cao ky {kyX}`
- Kỳ vọng: Trạng thái đồng bộ hai chiều giữa đơn vị gửi và nhận.
- Dọn: `CLN-01`
- FLAG: Case xương sống của phân hệ báo cáo.
- Vai trò: `FIX-13`

**RPT-01.4** [P1 · Negative · Functional] Thu hồi báo cáo đã gửi
- TĐK: Báo cáo `QA-AUTOTEST` đã gửi, bên nhận **chưa** đọc. Tài khoản có quyền 47.
- Bước: 1) Thu hồi / 2) VERIFY: biến mất khỏi `Báo cáo đến` của bên nhận / 3) VERIFY: vẫn thấy được khi bật cờ `Hiển thị báo cáo đã xóa/thu hồi` / 4) Lặp với báo cáo bên nhận **đã đọc** / 5) VERIFY: hành vi được định nghĩa rõ — hoặc chặn thu hồi, hoặc cho thu hồi và ghi dấu vết
- Dữ liệu: —
- Kỳ vọng (bất biến): Thu hồi không xóa dấu vết. Trường hợp "đã đọc" phải có quy tắc rõ ràng, không phụ thuộc may rủi.
- Dọn: `CLN-01`
- FLAG:
- Hỏi: `Q-MTTQ-40`
- Vai trò: quyền 47

**RPT-01.5** [P1 · Negative · Security] Đơn vị không thấy báo cáo của đơn vị khác
- TĐK: `FIX-14`.
- Bước: 1) Đơn vị A lập báo cáo, chưa gửi / 2) Đăng nhập đơn vị B / 3) VERIFY: không thấy ở bất kỳ tab nào / 4) Dùng bộ lọc `Đơn vị lập = A` / 5) VERIFY: vẫn không ra / 6) Lấy URL chi tiết báo cáo của A, mở thẳng bằng B / 7) VERIFY: bị chặn
- Dữ liệu: —
- Kỳ vọng: Báo cáo nháp thuộc riêng đơn vị lập; bộ lọc "Đơn vị lập" không phải lỗ hổng xem chéo.
- FLAG: Dropdown `Đơn vị lập` liệt kê **mọi** đơn vị — cần xác nhận đây chỉ là danh mục, không phải quyền xem.
- Vai trò: `FIX-14`

**RPT-01.6** [P1 · Positive · Data] Bốn mẫu báo cáo cho ra cấu trúc khác nhau, đúng mô tả
- TĐK: Quyền 45.
- Bước: 1) Sinh lần lượt 4 mẫu cho cùng kỳ + đơn vị / 2) VERIFY: mỗi mẫu có cấu trúc/đầu mục khác nhau / 3) VERIFY: `Tổng hợp thống kê` có số liệu; `Kết quả trả lời` liệt kê nội dung trả lời của hồ sơ đã xử lý; `Thủ công` cho tự nhập / 4) VERIFY: cùng tham số → cùng mẫu → kết quả lặp lại được
- Dữ liệu: 4 mẫu
- Kỳ vọng: Mẫu quyết định cấu trúc; sinh lại cho kết quả như nhau.
- FLAG: `NEEDS-UI-DISCOVERY` — chưa mở form sinh báo cáo (tab `Tự lập báo cáo` chưa dò chi tiết).
- Hỏi: `Q-MTTQ-41`
- Vai trò: quyền 45

**RPT-01.7** [P2 · Edge · Data] Kỳ báo cáo không có dữ liệu
- TĐK: Quyền 45.
- Bước: 1) Sinh báo cáo cho kỳ chắc chắn không có hồ sơ (vd kỳ tương lai) / 2) VERIFY: báo cáo sinh được với số 0, **không** lỗi / 3) VERIFY: không hiện "—"/rỗng gây hiểu nhầm là chưa tính
- Dữ liệu: kỳ tương lai
- Kỳ vọng: 0 phải hiển thị là 0.
- Dọn: `CLN-01`
- FLAG:
- Vai trò: quyền 45

---

## PQ — Phân quyền & màn vai trò

Thay thế `INT-02` của v1 (vốn dựa trên 10 role code tĩnh, nay đã sai). Mô hình thật:
**Vai trò** (làm được gì — 63 quyền CitizenVoice) **×** **Đơn vị tổ chức** (thấy dữ liệu nào), cả hai
đều gán **nhiều** cho một tài khoản.

### PQ-01 Đối chiếu ma trận quyền

**PQ-01.1** [P0 · Positive · Security] Ma trận quyền thật khớp §0.5 — chốt đường cơ sở
- TĐK: `admin`, ở `/admin/Identity/Roles`.
- Bước: 1) Với **từng** vai trò trong 13 vai trò, mở "Quyền", tab CitizenVoice / 2) Ghi tập quyền được cấp / 3) VERIFY: khớp bảng §0.5 / 4) Ghi lại **mọi** sai khác
- Dữ liệu: `GET /AbpPermissionManagement/PermissionManagementModal?providerName=R&providerKey=<role>`
- Kỳ vọng (bất biến): Ma trận khớp §0.5. **Sai khác không tự động là lỗi** — nhưng phải được giải thích, vì §0.5 là ảnh chụp 2026-08-10.
- FLAG: `TOOL-DEVTOOLS`. Chạy **đầu tiên** trong nhóm PQ — mọi case sau dựa vào đường cơ sở này.
- Vai trò: `admin`

**PQ-01.2** [P0 · Negative · Security] `ADMIN_SUPER` không có quyền Hủy / Công khai / Move — nhưng UI vẫn hiện nút
- TĐK: Đăng nhập `admin` (thuộc `ADMIN_SUPER`). Ma trận: **không** có 41, 42, 43.
- Bước: 1) Mở 1 hồ sơ `QA-AUTOTEST` / 2) VERIFY: UI có hiện nút hủy / công khai / chuyển quy trình không / 3) Nếu có, **bấm thật** / 4) VERIFY: backend **từ chối** (đúng theo ma trận) / 5) VERIFY: hồ sơ không đổi trạng thái
- Dữ liệu: hồ sơ `QA-AUTOTEST`
- Kỳ vọng (bất biến): Ba khả năng, đều phải ghi rõ — (a) nút bị ẩn, UI đúng ma trận; (b) nút hiện nhưng backend chặn → **lỗi UI**, gây hiểu nhầm cho quản trị viên; (c) nút hiện **và** thao tác được → **lỗi bảo mật**, quyền không được kiểm.
- Trace: khảo sát 2026-08-10 thấy chi tiết hồ sơ có khối "Hủy tiếp nhận" và "Chuyển quy trình" khi đăng nhập `admin` — **chưa bấm thử**
- FLAG: `SUSPECTED-GAP`, `A1`
- Hỏi: `Q-MTTQ-42`
- Vai trò: `ADMIN_SUPER`

**PQ-01.3** [P0 · Negative · Security] Menu hiện chức năng mà **không vai trò nào** có quyền
- TĐK: `admin`. Ma trận: quyền 53–59 **không** cấp cho bất kỳ vai trò nào.
- Bước: 1) VERIFY: sidebar có "Mẫu email" (`/admin/Settings/EmailTemplates`) và "Seed dữ liệu mẫu" (`/admin/SeedTools`) / 2) Truy cập từng URL / 3) VERIFY: vào được hay bị chặn / 4) Nếu vào được, thử thao tác nhẹ nhất, VERIFY backend có chặn không
- Dữ liệu: 7 chức năng ứng với quyền 53–59
- Kỳ vọng (bất biến): Menu chỉ hiện thứ người dùng thực sự dùng được. Vào được = quyền không được kiểm; bị chặn = menu rò rỉ chức năng, cần ẩn.
- FLAG: `SUSPECTED-GAP`, `A2`. `/admin/SeedTools` và quyền 58 "Xóa toàn bộ hồ sơ yêu cầu kiến nghị" là **cực kỳ nguy hiểm** trên UAT có dữ liệu thật — **CHỈ kiểm tra truy cập được hay không, TUYỆT ĐỐI không bấm thao tác xóa/seed**.
- Vai trò: `admin`

**PQ-01.4** [P0 · Negative · Security] Quyền 37 "Xử lý mọi hồ sơ" — đặc quyền vượt phạm vi đơn vị
- TĐK: Chỉ `ADMIN_SUPER` có quyền 37. `FIX-13` có tài khoản không có quyền 37.
- Bước: 1) Đăng nhập `ADMIN_SUPER`, VERIFY: thao tác được trên hồ sơ **thuộc đơn vị bất kỳ** / 2) Đăng nhập tài khoản không có 37 nhưng cùng vai trò nghiệp vụ / 3) VERIFY: chỉ thao tác được hồ sơ trong phạm vi đơn vị mình / 4) VERIFY: quyền 37 **chỉ** mở rộng phạm vi, **không** cấp thêm loại hành động (vẫn không hủy/công khai được nếu thiếu 41/42)
- Dữ liệu: —
- Kỳ vọng: Quyền 37 là trục **phạm vi**, độc lập với trục **hành động**. Trộn hai trục = lỗi thiết kế quyền.
- FLAG: Đây là quyền nguy hiểm nhất trong ma trận — cần dev xác nhận ngữ nghĩa.
- Hỏi: `Q-MTTQ-43`
- Vai trò: `ADMIN_SUPER` + `FIX-13`

**PQ-01.5** [P1 · Negative · Functional] `SO_NGANH_UBND_TINH` trùng quyền `UBND_XA_PHUONG` — hai vai trò khác nhau, cùng bộ quyền
- TĐK: Ma trận §0.5 — cả hai đều đúng tập {0, 29, 38, 44, 48, 60, 61, 62}.
- Bước: 1) VERIFY lại bằng `PQ-01.1` / 2) Đối chiếu `ROLE_PERMISSION_MATRIX_V4.md`: sở/ngành lẽ ra phải cập nhật tiến độ + nộp kết quả ở nhánh `QT_TINH` B4 / 3) VERIFY: tài khoản `SO_NGANH_UBND_TINH` có thao tác được ở B4 không / 4) Nếu có, xác định quyền nào cho phép (không phải quyền CitizenVoice nào trong ma trận)
- Dữ liệu: —
- Kỳ vọng (bất biến): Hoặc sở/ngành thao tác được ở B4 (⇒ quyền bước không do 63 quyền này quyết định, mà do "Loại xử lý chính" của bước ⇒ **ghi rõ vào tài liệu**), hoặc không thao tác được (⇒ thiếu quyền, hồ sơ tắc ở B4).
- FLAG: `SUSPECTED-GAP`, `A4`. Case này quyết định **cả mô hình quyền** — chạy sớm.
- Hỏi: `Q-MTTQ-44`
- Vai trò: `SO_NGANH_UBND_TINH`

**PQ-01.6** [P1 · Negative · Functional] Vai trò cấp xã có "Cấu hình quy trình", vai trò quản trị lại không
- TĐK: Ma trận: `MTTQ_XA_PHUONG` có 38; `ADMIN_UBND` **không** có 38.
- Bước: 1) Đăng nhập `QA-AT-mttq-xa` / 2) VERIFY: vào được `/admin/WorkflowConfig` không / 3) VERIFY: nếu vào được thì **chỉ đọc** (không có 39/40 nên không lưu nháp, không xuất bản) / 4) Thử bấm "Lưu nháp"/"Xuất bản QT", VERIFY backend chặn / 5) Đăng nhập `QA-AT-admin-ubnd`, VERIFY: **không** vào được
- Dữ liệu: —
- Kỳ vọng: Cấp xã xem được cấu hình quy trình toàn hệ thống là **quyết định thiết kế cần xác nhận**; nếu ngoài ý muốn thì đây là rò rỉ cấu hình. Sửa được cấu hình = lỗi nghiêm trọng.
- FLAG: `SUSPECTED-GAP`, `A5`
- Hỏi: `Q-MTTQ-45`
- Vai trò: `MTTQ_XA_PHUONG`, `ADMIN_UBND`

**PQ-01.7** [P1 · Negative · Functional] Quyền Move không khớp nơi cấu hình Move
- TĐK: `QT_XA` B1–B3 có cấu hình "Chuyển lên MTTQ tỉnh"; nhưng `UBND_XA_PHUONG` **không** có quyền 43.
- Bước: 1) Hồ sơ `QT_XA` ở B3 (bước của UBND xã) / 2) Đăng nhập `QA-AT-ubnd-xa` / 3) VERIFY: có thấy nút Move không / 4) VERIFY: nếu B3 có cấu hình Move mà vai trò giữ bước không có quyền 43 → **hồ sơ tắc**, không ai chuyển lên tỉnh được
- Dữ liệu: —
- Kỳ vọng (bất biến): Mọi bước có cấu hình Move phải có **ít nhất một** vai trò vừa giữ bước vừa có quyền 43. Không thì luồng gãy.
- FLAG: `SUSPECTED-GAP`, `A6`. Đây là case logic có giá trị cao — phát hiện luồng chết bằng đối chiếu cấu hình, không cần chạy hết luồng.
- Vai trò: `UBND_XA_PHUONG`

### PQ-02 Hiệu lực quyền ở backend

**PQ-02.1** [P0 · Negative · Security] Bỏ UI, gọi thẳng API bằng tài khoản thiếu quyền
- TĐK: `FIX-13`. Đã bắt được request thật của các thao tác: chuyển bước · hủy hồ sơ · công khai · Move · xóa hồ sơ · sinh báo cáo · gửi báo cáo.
- Bước: 1) Với **mỗi** thao tác, bắt request khi chạy bằng tài khoản **có** quyền / 2) Phát lại đúng request đó bằng phiên của tài khoản **không** có quyền / 3) VERIFY: trả 401/403, **không** thực hiện / 4) VERIFY: đối tượng đích **không** đổi trạng thái / 5) VERIFY: `/admin/AuditLogs` có ghi lần thử bị từ chối
- Dữ liệu: 7 thao tác × ≥2 vai trò thiếu quyền
- Kỳ vọng: Backend chặn cứng. Đây là case bảo mật quan trọng nhất toàn bộ suite.
- FLAG: `TOOL-DEVTOOLS`, `DESTRUCTIVE` — chỉ nhắm hồ sơ `QA-AUTOTEST`.
- Vai trò: `FIX-13`

**PQ-02.2** [P0 · Negative · Security] Đổi quyền vai trò có hiệu lực ngay với phiên đang đăng nhập
- TĐK: `QA-AT-mttq-xa` đang đăng nhập ở trình duyệt 2, đang mở 1 hồ sơ.
- Bước: 1) Trình duyệt 1 (`admin`): gỡ quyền 41 khỏi `MTTQ_XA_PHUONG` / 2) Trình duyệt 2: **không** đăng nhập lại, tải lại trang hồ sơ / 3) VERIFY: nút hủy biến mất / 4) Phát lại request hủy đã bắt trước đó / 5) VERIFY: backend từ chối
- Dữ liệu: —
- Kỳ vọng (bất biến): Thu hồi quyền có hiệu lực **không** cần đăng xuất. Nếu quyền cache theo phiên thì phải nêu rõ độ trễ tối đa — đây là rủi ro bảo mật cần ghi vào báo cáo.
- Dọn: **Cấp lại quyền 41 cho `MTTQ_XA_PHUONG` ngay sau case.**
- FLAG: `DESTRUCTIVE` — sửa cấu hình quyền thật. Chạy cuối batch, ghi rõ giá trị gốc trước khi đổi.
- Hỏi: `Q-MTTQ-46`
- Vai trò: `admin` + `MTTQ_XA_PHUONG`

**PQ-02.3** [P1 · Negative · Security] Tài khoản bị khóa / vô hiệu hóa mất quyền ngay
- TĐK: `QA-AT-viewer` đang đăng nhập.
- Bước: 1) `admin` đặt `IsActive = false` cho tài khoản đó / 2) Trình duyệt của tài khoản đó tải lại trang / 3) VERIFY: bị đá về đăng nhập / 4) VERIFY: phát lại request cũ cũng bị từ chối
- Dữ liệu: —
- Kỳ vọng: Vô hiệu hóa cắt truy cập ngay, không đợi hết phiên.
- Dọn: Bật lại `IsActive`.
- FLAG: `DESTRUCTIVE`
- Vai trò: —

### PQ-03 Phạm vi dữ liệu theo đơn vị

**PQ-03.1** [P0 · Negative · Security] Cùng vai trò, khác đơn vị → tập hồ sơ khác nhau
- TĐK: `FIX-14`.
- Bước: 1) Đăng nhập tài khoản đơn vị A, ghi tổng số hồ sơ + 10 mã đầu / 2) Đăng nhập đơn vị B, ghi tương tự / 3) VERIFY: hai tập **không giao nhau** (trừ hồ sơ được giao phối hợp) / 4) VERIFY: tổng của A + B ≤ tổng `admin` thấy / 5) VERIFY: mọi hồ sơ A thấy đều có `Đơn vị đang giữ` hoặc đơn vị phối hợp = A
- Dữ liệu: —
- Kỳ vọng: Phạm vi dữ liệu do đơn vị quyết định, giải thích được bằng `Đơn vị đang giữ`.
- FLAG: Case nền của nhóm PQ-03.
- Vai trò: `FIX-14`

**PQ-03.2** [P0 · Negative · Security] Phạm vi áp cả ở bộ lọc, tìm kiếm, báo cáo và số liệu thẻ
- TĐK: `FIX-14`, tài khoản đơn vị A.
- Bước: 1) VERIFY: thẻ "Tổng hồ sơ" hiện số **trong phạm vi A**, không phải tổng toàn hệ thống / 2) VERIFY: dropdown `Đơn vị xử lý` chỉ liệt kê đơn vị A truy cập được (hoặc nếu liệt kê hết thì chọn đơn vị khác **không** ra dữ liệu) / 3) VERIFY: báo cáo A sinh chỉ tính hồ sơ của A / 4) VERIFY: xuất Excel (nếu có) chỉ chứa hồ sơ của A
- Dữ liệu: —
- Kỳ vọng (bất biến): Phạm vi áp **đồng nhất** ở mọi lối ra dữ liệu. Rò rỉ hay gặp nhất là **số tổng trên thẻ thống kê** và **bản xuất Excel** — hai chỗ thường quên áp bộ lọc phạm vi.
- FLAG: `SUSPECTED-GAP`
- Vai trò: `FIX-14`

**PQ-03.3** [P1 · Positive · Security] Đơn vị cấp trên thấy hồ sơ đơn vị cấp dưới — hay không?
- TĐK: `FIX-13`: 1 tài khoản `MTTQ_TINH` và 1 `MTTQ_XA_PHUONG` thuộc xã trong tỉnh đó.
- Bước: 1) Đăng nhập `MTTQ_XA_PHUONG`, ghi 5 mã hồ sơ / 2) Đăng nhập `MTTQ_TINH` / 3) VERIFY: có thấy 5 hồ sơ đó không / 4) Đối chiếu cây `/admin/Identity/OrganizationUnits` xem quan hệ cha–con
- Dữ liệu: —
- Kỳ vọng (bất biến): Ghi nhận rõ phạm vi có **kế thừa theo cây đơn vị** hay không. Cả hai đều hợp lệ về kỹ thuật, nhưng phải khớp quy chế nghiệp vụ — và phải nhất quán giữa danh sách, báo cáo, thống kê.
- FLAG: `NEEDS-UI-DISCOVERY` — chưa dò cây đơn vị (186 nút).
- Hỏi: `Q-MTTQ-47`
- Vai trò: `FIX-13`

**PQ-03.4** [P1 · Negative · Security] `VIEWER_TINH` vs `VIEWER_DON_VI` — quyền giống hệt, phạm vi phải khác
- TĐK: `FIX-17` (hai vai trò này hiện **0 user** — chưa ai từng dùng, nhiều khả năng chưa bao giờ được kiểm thử).
- Bước: 1) Tạo `QA-AT-viewer-tinh` (vai trò `VIEWER_TINH`, đơn vị cấp tỉnh) và `QA-AT-viewer-dv` (vai trò `VIEWER_DON_VI`, 1 đơn vị) / 2) VERIFY: `VIEWER_TINH` thấy hồ sơ **toàn tỉnh** / 3) VERIFY: `VIEWER_DON_VI` **chỉ** thấy hồ sơ đơn vị mình / 4) VERIFY: **cả hai** không có nút ghi nào (chỉ 0, 29, 44, 60–62) / 5) Phát lại 1 request ghi bất kỳ, VERIFY backend từ chối
- Dữ liệu: —
- Kỳ vọng (bất biến): Hai vai trò có **bộ quyền giống hệt nhau** (§0.5, `A3`) ⇒ khác biệt phạm vi **bắt buộc** phải đến từ đơn vị được gán. Nếu cả hai cho ra cùng phạm vi thì một trong hai vai trò **vô nghĩa** — báo cáo là lỗi thiết kế.
- FLAG: `SUSPECTED-GAP`, `A3`. 0 user = vùng chưa ai chạm — ưu tiên cao dù là P1.
- Vai trò: `FIX-17`

### PQ-04 Tổ hợp nhiều vai trò / nhiều đơn vị

**PQ-04.1** [P0 · Edge · Security] Nhiều vai trò → quyền là **hợp**, không phải giao
- TĐK: `FIX-15` — 1 tài khoản có cả `MTTQ_XA_PHUONG` (có 41 Hủy) và `HDND_XA_PHUONG` (có 42 Công khai).
- Bước: 1) Đăng nhập / 2) VERIFY: thao tác được **cả** hủy **và** công khai / 3) VERIFY: thấy nút của cả hai vai trò trên cùng hồ sơ / 4) VERIFY: không mất quyền nào so với từng vai trò riêng lẻ
- Dữ liệu: —
- Kỳ vọng: Quyền hợp nhất. Đồng thời **cảnh báo nghiệp vụ**: một người vừa xử lý vừa duyệt là xung đột phân tách trách nhiệm — nếu hệ thống cho phép, ghi vào báo cáo như rủi ro kiểm soát nội bộ, kể cả khi kỹ thuật đúng.
- FLAG: `SUSPECTED-GAP`
- Hỏi: `Q-MTTQ-48`
- Vai trò: `FIX-15`

**PQ-04.2** [P1 · Edge · Security] Nhiều đơn vị → phạm vi là **hợp**
- TĐK: `FIX-16` — 1 tài khoản gán 2 đơn vị khác cấp (1 xã + 1 sở).
- Bước: 1) Đăng nhập, ghi tổng hồ sơ thấy được / 2) So với tổng của 2 tài khoản đơn-đơn-vị tương ứng / 3) VERIFY: bằng tổng hợp của hai (trừ phần trùng) / 4) VERIFY: thao tác được trên hồ sơ của **cả hai** đơn vị / 5) VERIFY: báo cáo sinh ra bao trùm cả hai
- Dữ liệu: —
- Kỳ vọng: Phạm vi hợp nhất, nhất quán ở danh sách và báo cáo.
- FLAG:
- Vai trò: `FIX-16`

**PQ-04.3** [P1 · Edge · Security] Tài khoản không đơn vị nào / không vai trò nào
- TĐK: Tạo `QA-AT-novai` (không gán vai trò) và `QA-AT-nodv` (có vai trò, không gán đơn vị).
- Bước: 1) Đăng nhập `QA-AT-novai` / 2) VERIFY: vào được `/admin` không; nếu vào được thì thấy gì / 3) Đăng nhập `QA-AT-nodv` / 4) VERIFY: danh sách hồ sơ rỗng (không phải **toàn bộ**) / 5) VERIFY: không lỗi 500
- Dữ liệu: —
- Kỳ vọng (bất biến): Thiếu cấu hình phải dẫn tới **không thấy gì**, tuyệt đối không phải **thấy tất cả**. Đây là kiểu lỗi "fail-open" kinh điển của bộ lọc phạm vi.
- Dọn: Xóa 2 tài khoản.
- FLAG: `SUSPECTED-GAP` — case giá trị cao, chi phí thấp.
- Vai trò: —

### PQ-05 Quản trị vai trò (màn `/admin/Identity/Roles`)

**PQ-05.1** [P1 · Positive · Functional] Danh sách vai trò khớp tài liệu — hoặc chênh lệch được ghi nhận
- TĐK: `admin`.
- Bước: 1) Liệt kê toàn bộ vai trò (2 trang) / 2) VERIFY: đếm được 13 / 3) Đối chiếu `ROLE_PERMISSION_MATRIX_V4.md` (10) và `danh-sach-chuc-nang-CHINH-THUC.xlsx` ("12 vai trò") / 4) Lập bảng chênh lệch: vai trò nào mới, nào mất, nào đổi tên / 5) VERIFY: cột `User count` khớp số tài khoản thật ở `/admin/Identity/Users` khi lọc theo vai trò đó
- Dữ liệu: 13 vai trò §0.5
- Kỳ vọng: Ghi nhận đầy đủ chênh lệch 3 nguồn. Vai trò `admin` (khác `ADMIN_SUPER`) cần xác định danh tính — nghi là vai trò kỹ thuật còn sót.
- FLAG: `A7`
- Hỏi: `Q-MTTQ-49`
- Vai trò: `admin`

**PQ-05.2** [P0 · Negative · Security] Không xóa được vai trò đang có người dùng
- TĐK: `admin`. `MTTQ_XA_PHUONG` có 56 user.
- Bước: 1) Thử xóa vai trò đang có user / 2) VERIFY: bị chặn kèm thông báo rõ, **hoặc** hỏi xác nhận và nêu số user bị ảnh hưởng / 3) VERIFY: sau thao tác, 56 user **vẫn còn** vai trò
- Dữ liệu: —
- Kỳ vọng: Không được âm thầm bỏ vai trò của 56 tài khoản đang vận hành.
- FLAG: `DESTRUCTIVE` — **không xác nhận xóa**. Chỉ kiểm hệ thống có chặn hay không rồi hủy.
- Vai trò: `admin`

**PQ-05.3** [P1 · Positive · Functional] Tạo vai trò mới với bộ quyền tối thiểu và kiểm hiệu lực
- TĐK: `admin`.
- Bước: 1) Tạo vai trò `QA-AT-ROLE-TEST`, chỉ cấp quyền 29 (Hồ sơ kiến nghị) / 2) Gán cho `QA-AT-test-user` + 1 đơn vị / 3) Đăng nhập tài khoản đó / 4) VERIFY: xem được danh sách hồ sơ trong phạm vi đơn vị / 5) VERIFY: **không** thấy nút ghi nào / 6) VERIFY: không vào được báo cáo (thiếu 44) / 7) Cấp thêm 44, tải lại, VERIFY vào được báo cáo
- Dữ liệu: vai trò `QA-AT-ROLE-TEST`
- Kỳ vọng: Quyền cấp lẻ có hiệu lực đúng và độc lập.
- Dọn: Xóa vai trò + tài khoản.
- FLAG: Case kiểm chính cơ chế phân quyền, tách khỏi cấu hình sẵn có.
- Vai trò: `admin`

**PQ-05.4** [P1 · Negative · Security] "Cấp tất cả các quyền" không vượt quá 63 quyền CitizenVoice
- TĐK: `admin`, vai trò `QA-AT-ROLE-TEST`.
- Bước: 1) Tick "Cấp tất cả các quyền" (`SelectAllInAllTabs`) / 2) Lưu, mở lại / 3) VERIFY: mọi quyền của **9 nhóm** đều được cấp, gồm cả nhóm `Quản lý danh tính` / 4) VERIFY: tài khoản mang vai trò này giờ **quản trị được người dùng và vai trò** — tức tự leo thang lên quản trị
- Dữ liệu: 9 nhóm quyền
- Kỳ vọng (bất biến): Ghi nhận rõ "cấp tất cả" bao gồm cả quyền quản trị danh tính. Đây là đường leo thang đặc quyền — người cấp quyền cần được cảnh báo.
- Dọn: Xóa vai trò.
- FLAG: `DESTRUCTIVE`, `SUSPECTED-GAP`
- Vai trò: `admin`

**PQ-05.5** [P1 · Negative · Security] Vai trò không có quyền quản lý danh tính thì không mở được màn vai trò
- TĐK: `FIX-13`.
- Bước: 1) Với mỗi vai trò nghiệp vụ, VERIFY: sidebar **không** có nhóm "Quản lý danh tính" / 2) Truy cập thẳng `/admin/Identity/Roles`, `/admin/Identity/Users` / 3) VERIFY: bị chặn / 4) Gọi thẳng `GET /AbpPermissionManagement/PermissionManagementModal?providerName=R&providerKey=ADMIN_SUPER` / 5) VERIFY: bị chặn — **không** trả về ma trận quyền
- Dữ liệu: —
- Kỳ vọng: Endpoint đọc ma trận quyền phải được bảo vệ. Đọc được ma trận = lộ toàn bộ bản đồ phân quyền cho người không có thẩm quyền.
- FLAG: `TOOL-DEVTOOLS`, `SUSPECTED-GAP`. Chính endpoint này được dùng để dựng §0.5 — bằng tài khoản `admin`; **chưa** kiểm bằng tài khoản thường.
- Vai trò: `FIX-13`

**PQ-05.6** [P0 · Negative · Security] Đăng ký tự phục vụ trên cổng quản trị
- TĐK: Chưa đăng nhập. Trang `/admin/Account/Login` có link "Đăng ký" → `/admin/Account/Register`.
- Bước: 1) Mở `/admin/Account/Register` / 2) VERIFY: form có mở được không / 3) Nếu có, đăng ký `QA-AT-selfreg` / 4) VERIFY: tài khoản được tạo hay bị từ chối / 5) Nếu tạo được: VERIFY nó có **vai trò nào**, **đơn vị nào**, và vào được `/admin` tới đâu / 6) VERIFY: có thấy hồ sơ nào không
- Dữ liệu: —
- Kỳ vọng (bất biến): Cổng quản trị chứa dữ liệu công dân **không** được cho tự đăng ký. Nếu tạo được tài khoản mà thấy được bất kỳ hồ sơ nào → **lỗi bảo mật nghiêm trọng nhất của cả suite**. Nếu tạo được nhưng không vai trò/không đơn vị và không thấy gì → vẫn phải báo cáo là rủi ro (bề mặt tấn công, spam tài khoản).
- Dọn: Xóa tài khoản vừa đăng ký; báo vận hành gỡ link nếu không chủ ý.
- Trace: link quan sát trực tiếp tại trang đăng nhập 2026-08-10
- FLAG: `SUSPECTED-GAP`. Chạy sớm — chi phí thấp, hậu quả cao.
- Hỏi: `Q-MTTQ-50`
- Vai trò: (không cần tài khoản)

### PQ-06 Ranh giới của người được giao xử lý (theo `R-02`)

Nhóm case mới, soạn sau khi có câu trả lời chính thức §0.4b. Đây là phần **có kỳ vọng rõ ràng nhất**
của toàn bộ PART 2 — chấm được đúng/sai dứt khoát, không cần suy diễn.

**PQ-06.1** [P0 · Negative · Security] Chỉ thao tác được **từ bước mình được giao trở đi** (`R-02a`)
- TĐK: Hồ sơ `QA-AUTOTEST` đã đi B1 → B2 → B3 (đơn vị lần lượt MTTQ xã · HĐND xã · UBND xã). Tài khoản `QA-AT-ubnd-xa-a` giữ bước B3.
- Bước: 1) Đăng nhập `QA-AT-ubnd-xa-a`, mở hồ sơ / 2) VERIFY: thao tác được **mọi** hành động của B3 (cập nhật tiến độ, nộp kết quả, giao phối hợp, chuyển bước tiếp) / 3) VERIFY: **không** sửa được dữ liệu do B1/B2 sinh ra — cụ thể: nội dung phân loại của MTTQ ở B1, và ghi chú chuyển bước của HĐND ở B2 / 4) Bắt request sửa của B1 rồi phát lại bằng phiên B3 / 5) VERIFY: backend từ chối
- Dữ liệu: hồ sơ đã qua ≥3 bước
- Kỳ vọng: Làm được mọi thao tác **của bước mình**; **không** với tay ngược về bước trước. Ranh giới phải do backend giữ, không chỉ ẩn nút.
- FLAG: `TOOL-DEVTOOLS`
- Vai trò: `UBND_XA_PHUONG`

**PQ-06.2** [P0 · Negative · Security] Không sửa được kết quả xử lý **của người khác** (`R-02b`)
- TĐK: Hồ sơ `QA-AUTOTEST` có kết quả xử lý do đơn vị A nhập (dùng `UpsertPetitionResult`). Tài khoản đơn vị B cùng tham gia hồ sơ.
- Bước: 1) Đơn vị A nhập kết quả `QA-AUTOTEST ket qua cua A`, lưu / 2) Đăng nhập đơn vị B, mở hồ sơ / 3) VERIFY: **đọc** được kết quả của A / 4) VERIFY: **không** có nút sửa trên phần kết quả của A / 5) Bắt request `?handler=UpsertPetitionResult` của A, phát lại bằng phiên B nhắm đúng bản ghi kết quả của A / 6) VERIFY: backend từ chối, nội dung kết quả của A **không đổi** / 7) VERIFY: B vẫn nhập được kết quả **của riêng B**
- Dữ liệu: 2 đơn vị cùng tham gia 1 hồ sơ
- Kỳ vọng (bất biến): Kết quả xử lý thuộc về người nhập. Sửa được kết quả của người khác = **lỗi toàn vẹn dữ liệu nghiêm trọng**, vì kết quả là căn cứ trả lời công dân.
- FLAG: `TOOL-DEVTOOLS`. Case quan trọng nhất nhóm `PQ-06`.
- Vai trò: 2 đơn vị khác nhau cùng hồ sơ

**PQ-06.3** [P0 · Negative · Security] Đồng xử lý chỉ được cập nhật tiến độ + thêm file (`R-02c`)
- TĐK: Hồ sơ `QA-AUTOTEST` ở bước bất kỳ; đơn vị `QA-AT-so-congthuong` được giao **phối hợp** qua `?handler=AddCoordinator`.
- Bước: 1) Đăng nhập đơn vị phối hợp, mở hồ sơ / 2) VERIFY **làm được**: cập nhật nội dung tiến độ · thêm file đính kèm / 3) VERIFY **không làm được**: chuyển bước · hủy tiếp nhận · công khai · nhập/sửa kết quả xử lý · giao phối hợp cho đơn vị khác · chuyển quy trình / 4) Phát lại request của từng thao tác bị cấm bằng phiên đơn vị phối hợp / 5) VERIFY: backend từ chối **tất cả**
- Dữ liệu: 1 đơn vị phối hợp
- Kỳ vọng: Đúng **hai** quyền — tiến độ và file đính kèm. Mọi thứ khác bị chặn ở backend.
- Dọn: Gỡ đơn vị phối hợp.
- FLAG: `TOOL-DEVTOOLS`. Thay thế `INT-04.6` (viết khi chưa có kỳ vọng, nay đã có).
- Vai trò: `SO_NGANH_UBND_TINH`

**PQ-06.4** [P0 · Positive · Functional] Đơn vị đã chuyển hồ sơ đi vẫn **xem** được toàn bộ vòng đời (`R-01`)
- TĐK: Hồ sơ `QA-AUTOTEST` đã đi B1 (MTTQ xã) → B2 (HĐND xã) → B3 (UBND xã) → B4.
- Bước: 1) Đăng nhập `QA-AT-mttq-xa-a` (đơn vị của B1, đã chuyển đi từ lâu) / 2) VERIFY: hồ sơ **có** trong danh sách / 3) VERIFY: mở được chi tiết, đọc được **toàn bộ** lịch sử tới bước hiện tại / 4) VERIFY: **không** có nút thao tác nào (đã hết quyền xử lý) / 5) Lặp với tài khoản của B2, B3 / 6) VERIFY: thẻ "Tổng hồ sơ" của các đơn vị này **có** đếm hồ sơ đã chuyển đi
- Dữ liệu: hồ sơ đã qua ≥3 đơn vị
- Kỳ vọng (bất biến): **Xem suốt vòng đời, thao tác chỉ trong bước của mình.** Đây là kỳ vọng chuẩn theo `R-01`.
- FLAG: `VERIFIED-20260810` — đã chạy, **ĐẠT**. Bắt buộc kiểm ở **cả hai** chế độ xem; chỉ đọc chế độ mặc định sẽ kết luận sai (xem cảnh báo §0.4b).
- Vai trò: `FIX-13`

**PQ-06.5** [P1 · Negative · Functional] Đường tắt "Trả kết quả" bỏ qua bước duyệt
- TĐK: Hồ sơ `QA-AUTOTEST` mới tạo, đang ở B1 (`QT_XA`).
- Bước: 1) VERIFY: tại B1 có hành động `B1_B4` "Trả kết quả" → nhảy thẳng tới bước "Công khai kết quả" / 2) Thực hiện `B1_B4` / 3) VERIFY: hồ sơ tới thẳng B4, **bỏ qua** B2 (HĐND) và B3 (UBND) / 4) VERIFY: lịch sử ghi rõ đã bỏ qua bước nào / 5) Đối chiếu quy chế: MTTQ xã có được tự trả kết quả mà không qua HĐND không
- Dữ liệu: `B1_B4`, `B2_B4` (đã dò 2026-08-10)
- Kỳ vọng (bất biến): Ghi nhận rõ đường tắt có tồn tại. **Nếu quy chế yêu cầu HĐND phê duyệt trước khi công khai thì đây là lỗ hổng quy trình** — một cán bộ MTTQ xã tự công khai được kết quả.
- Trace: dò cấu hình 2026-08-10 — B1 có `B1_B2` + `B1_B4`; B2 có `B2_B3` + `B2_B4`
- FLAG: `SUSPECTED-GAP`
- Hỏi: `Q-MTTQ-53`
- Vai trò: `MTTQ_XA_PHUONG`

**PQ-06.6** [P0 · Negative · Security] Bước "Công khai kết quả" do UBND giữ, nhưng quyền công khai chỉ HĐND có
- TĐK: Hồ sơ `QA-AUTOTEST` đã tới bước cuối "Công khai kết quả"; đơn vị đang giữ là **UBND**.
- Bước: 1) VERIFY: đơn vị đang giữ ở bước cuối là UBND (đã quan sát 2026-08-10) / 2) VERIFY: ma trận §0.5 — quyền 42 "Công khai hồ sơ" chỉ cấp cho `HDND_XA_PHUONG` và `HDND_TINH` / 3) Đăng nhập `QA-AT-ubnd-xa-a`, mở hồ sơ, thử `?handler=SetVisibilityPublic` / 4) VERIFY: làm được hay bị chặn / 5) Lặp bằng `QA-AT-hdnd-xa-a` (có quyền 42 nhưng **không** giữ bước)
- Dữ liệu: hồ sơ ở bước cuối
- Kỳ vọng (bất biến): Phải có **ít nhất một** vai trò vừa giữ bước vừa công khai được. Nếu UBND giữ bước mà không công khai được, còn HĐND công khai được mà không giữ bước → **hồ sơ mắc kẹt vĩnh viễn ở bước cuối**, không bao giờ tới được công dân.
- FLAG: `SUSPECTED-GAP`. Cùng dạng lỗi với `PQ-01.7` (Move) — đối chiếu cấu hình phát hiện được luồng chết mà không cần chạy hết luồng.
- Hỏi: `Q-MTTQ-54`
- Vai trò: `UBND_XA_PHUONG`, `HDND_XA_PHUONG`

---

## Phụ lục C bổ sung — câu hỏi mở mới (2026-08-10)

| Mã | Câu hỏi | Chặn case |
|---|---|---|
| `Q-MTTQ-33` | Mật khẩu của các tài khoản vai trò **có sẵn** (56 `MTTQ_XA_PHUONG`…)? Không có thì chỉ kiểm được cơ chế, không kiểm được cấu hình thật đang vận hành | toàn bộ `PQ-02`, `PQ-03` |
| ~~`Q-MTTQ-34`~~ | ~~"Chế độ xem" nghĩa là gì?~~ → **ĐÃ TRẢ LỜI 2026-08-10.** `Processing` = đang giữ · `Following` = đã chuyển đi. Xem §0.4b | `INT-03.2` · `PQ-06.4` |
| `Q-MTTQ-35` | Bước gán "— Không gán —" trạng thái thì trạng thái hồ sơ xử lý ra sao? | `INT-04.3` |
| `Q-MTTQ-36` | "Đơn vị phối hợp" được làm gì và hết hiệu lực khi nào? | `INT-04.6` |
| `Q-MTTQ-37` | SLA mỗi bước tính theo công thức nào? "Quá hạn" đếm theo hạn bước hay hạn tổng? | `INT-04.10` |
| `Q-MTTQ-38` | Ngưỡng nghi trùng cụ thể là bao nhiêu? | `INT-05.3` |
| `Q-MTTQ-39` | Báo cáo đã sinh là ảnh chụp hay truy vấn sống? | `RPT-01.2` |
| `Q-MTTQ-40` | Thu hồi báo cáo bên nhận **đã đọc** — cho phép hay chặn? | `RPT-01.4` |
| `Q-MTTQ-41` | 4 mẫu báo cáo khác nhau ở đâu? Mẫu nào là bản gửi cấp trên chính thức? | `RPT-01.6` |
| `Q-MTTQ-42` | `ADMIN_SUPER` **không** có quyền Hủy/Công khai/Move — cố ý hay thiếu sót cấu hình? | `PQ-01.2` |
| `Q-MTTQ-43` | Ngữ nghĩa quyền 37 "Xử lý mọi hồ sơ" | `PQ-01.4` |
| ~~`Q-MTTQ-44`~~ | ~~Quyền thao tác tại một bước do 63 quyền hay do "Loại xử lý chính"?~~ → **ĐÃ TRẢ LỜI 2026-08-10, xem `R-02` §0.4b.** Do người được giao xử lý, giới hạn theo bước | `PQ-06.1…3` |
| `Q-MTTQ-45` | Vai trò cấp xã xem được cấu hình quy trình toàn hệ thống — cố ý? | `PQ-01.6` |
| `Q-MTTQ-46` | Đổi quyền vai trò có hiệu lực ngay hay chờ hết phiên? Độ trễ tối đa? | `PQ-02.2` |
| `Q-MTTQ-47` | Phạm vi dữ liệu có kế thừa theo cây đơn vị không? | `PQ-03.3` |
| `Q-MTTQ-48` | Một người vừa xử lý vừa duyệt — quy chế có cấm không? | `PQ-04.1` |
| `Q-MTTQ-49` | Vai trò `admin` (khác `ADMIN_SUPER`) là gì? 13 vs 12 vs 10 vai trò | `PQ-05.1` |
| `Q-MTTQ-50` | `/admin/Account/Register` — có chủ ý mở đăng ký trên cổng quản trị không? | `PQ-05.6` |
| ~~`Q-MTTQ-51`~~ | ~~Đơn vị đã chuyển hồ sơ đi có còn xem được không?~~ → **ĐÃ TRẢ LỜI 2026-08-10, xem `R-01` §0.4b.** Xem được suốt vòng đời, chỉ mất quyền xử lý | `PQ-06.4` |
| `Q-MTTQ-52` | Quyền 36 `Quản lý tệp đính kèm` chi phối cái gì? Sở/ngành không được cấp vẫn tải file lên được — quyền này có thừa không? | `PQ-06.3` |
| `Q-MTTQ-53` | Đường tắt `B1_B4` / `B2_B4` "Trả kết quả" bỏ qua HĐND và UBND — quy chế có cho phép không? | `PQ-06.5` |
| `Q-MTTQ-54` | Bước cuối do UBND giữ nhưng quyền công khai chỉ HĐND có — ai công khai hồ sơ? | `PQ-06.6` |

## Thứ tự chạy đề xuất cho PART 2

1. `PQ-01.1` — chốt đường cơ sở ma trận quyền (mọi case sau dựa vào)
2. `PQ-05.6` · `PQ-01.3` · `PQ-04.3` — ba case bảo mật chi phí thấp, hậu quả cao
3. `FIX-13`…`FIX-19` — dựng tài khoản và hồ sơ
4. `PQ-01.5` · `PQ-01.7` — hai case quyết định mô hình quyền; kết quả có thể làm đổi cách viết `WF`
5. `INT-03` → `INT-04` → `INT-05`
6. `RPT`
7. `PQ-02` · `PQ-03` · `PQ-04`
8. `PQ-05.2` · `PQ-05.4` · `PQ-02.2` · `PQ-02.3` (nhóm `DESTRUCTIVE`) — cuối cùng, ghi giá trị gốc trước khi đổi
9. `CLN-01` · `CLN-02` — **bắt buộc**
