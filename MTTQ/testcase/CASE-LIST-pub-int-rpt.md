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
| 14 | Thiếu case theo đặc tả gốc | Bổ sung: phiên có thời hạn, đăng xuất, % tiến độ, tài liệu tiến độ, nội dung trả lời, tệp kết quả, **B10 Lưu trữ**, từ chối duyệt, 3 mẫu + 9 mục báo cáo, đối chiếu số liệu báo cáo, soft-delete |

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
| RPT — Báo cáo | 19 | **23** | +4 (đối chiếu số liệu, 3 mẫu, 9 mục, phạm vi tra cứu) |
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

## 0.5 MA TRẬN QUYỀN THẬT — ĐÃ CHUYỂN CHỖ

Ma trận 13 vai trò × 63 quyền (chụp 2026-08-10) và bảy bất thường rút ra từ nó nay nằm ở
**`../phanquyen/tai-lieu/ma-tran-quyen.md`**, cùng chỗ với mọi thứ khác về phân quyền.

Giữ một bản duy nhất là cố ý: ma trận nằm hai nơi thì sớm muộn hai bản lệch nhau, và không ai
biết bản nào đang đúng.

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
Bộ lọc: `Từ khóa` · `Trạng thái` (Chưa đọc/Đã đọc/Đã hoàn thành) · `Mẫu báo cáo` (3) · `Đơn vị lập` ·
`Khoảng thời gian` · cờ `Hiển thị báo cáo đã xóa/thu hồi`.
**3 mẫu:** `Tổng hợp thống kê` · `Kết quả trả lời` · `Thủ công`.

**RPT-01.1** [P0 · Positive · Data] Số liệu báo cáo tổng hợp khớp danh sách hồ sơ cùng điều kiện
- TĐK: Tài khoản có quyền 45.
- Bước: 1) Ở tab `Tự lập báo cáo`, chọn `Mẫu báo cáo = Tổng hợp thống kê`, nhập `Kỳ = {kyX}`, `Đơn vị lập = {dvX}` (giữ nguyên mọi filter/Lĩnh vực/Cấp/Nguồn hồ sơ nếu form có) và nhấn `Tạo dự thảo từ dữ liệu hồ sơ` / 2) Ghi lại **toàn bộ** các con số trong phần `Tổng hợp thống kê` của báo cáo / 3) Sang `/admin/Petitions`, áp bộ lọc tương ứng chính xác với form tạo báo cáo (cùng `Kỳ = {kyX}`, cùng `Đơn vị = {dvX}`, và các filter phụ nếu có) / 4) VERIFY: **từng** con số trong báo cáo khớp tuyệt đối với kết quả đếm/tổng hợp từ danh sách hồ sơ theo đúng bộ lọc ở bước 3
- Dữ liệu: `{kyX}` = kỳ gần nhất có dữ liệu; `{dvX}` = 1 đơn vị nhiều hồ sơ (để đủ độ tin cậy khi đối chiếu)
- Kỳ vọng: Báo cáo và danh sách dùng **cùng một** nguồn số liệu. Lệch = lỗi nghiêm trọng vì báo cáo là sản phẩm gửi cấp trên.
- FLAG: `SUSPECTED-GAP` — báo cáo và danh sách nhiều khả năng là 2 truy vấn độc lập.
- Vai trò: quyền 45

**RPT-01.2** [P0 · Positive · Data] Báo cáo chốt số tại thời điểm sinh, không đổi theo dữ liệu sau đó
- TĐK: Đã sinh 1 báo cáo `QA-AUTOTEST` với `Mẫu báo cáo = Tổng hợp thống kê`, `Kỳ = {kyX}`, `Đơn vị lập = {dvX}`.
- Bước: 1) Mở báo cáo cũ (ghi nhớ URL hoặc report title `QA-AUTOTEST …`) và **ghi lại toàn bộ** các con số trong phần `Tổng hợp thống kê` / 2) Tạo thêm 1 hồ sơ `QA-AUTOTEST` sao cho thỏa **đúng cùng bộ lọc** mà report đang dùng (cùng `Kỳ = {kyX}`, cùng `Đơn vị = {dvX}`, và các filter phụ nếu report có) / 3) Mở lại báo cáo cũ / 4) VERIFY: toàn bộ con số của báo cáo cũ **không** đổi / 5) Sinh báo cáo mới với **cùng tham số** (Mẫu báo cáo, Kỳ, Đơn vị, filter phụ giữ nguyên) / 6) VERIFY: báo cáo mới **có** sự thay đổi phản ánh hồ sơ vừa thêm (ví dụ `Tổng`/các số liên quan tăng đúng theo cách đếm của report)
- Dữ liệu: `{kyX}`, `{dvX}` lấy như RPT-01.1; hồ sơ thêm dùng tiền tố `QA-AUTOTEST`
- Kỳ vọng (bất biến): Báo cáo đã sinh là **ảnh chụp**, không phải truy vấn sống. Nếu là truy vấn sống thì báo cáo đã gửi cấp trên sẽ tự đổi số — phải báo cáo rõ hành vi nào đang đúng.
- Dọn: `CLN-01`
- FLAG: Đây là câu hỏi thiết kế, không phải lỗi hiển nhiên — ghi nhận hành vi thật rồi đối chiếu PO.
- Hỏi: `Q-MTTQ-39`
- Vai trò: quyền 45

**RPT-01.3** [P0 · Positive · Functional] Vòng đời: lập → gửi → đến → đọc → hoàn thành
- TĐK: `FIX-13` — tài khoản đơn vị gửi (quyền 45+46) và tài khoản đơn vị nhận (quyền 48).
- Bước: 1) Đơn vị A lập báo cáo `QA-AUTOTEST` (chọn đầy đủ `Kỳ`/`Đơn vị lập`/`Mẫu báo cáo` theo form), VERIFY: report xuất hiện đúng dòng tại tab `Tự lập báo cáo` của A / 2) A bấm `Gửi báo cáo`, chọn đơn vị nhận (1 hoặc multi), click ra ngoài dropdown nếu cần, bấm Gửi rồi **Đồng ý** trên popup confirm, VERIFY: report chuyển sang tab `Báo cáo đi` của A / 3) Đăng nhập đơn vị B, VERIFY: report xuất hiện đúng dòng tại tab `Báo cáo đến` của B, label trạng thái đúng chuỗi `Chưa đọc` / 4) B bấm `Xem` → bấm `Đánh dấu đã đọc`, VERIFY: về danh sách `Báo cáo đến` label chuyển đúng chuỗi `Đã đọc` / 5) B mở lại chi tiết, VERIFY: **không còn** nút `Đánh dấu đã đọc` / 6) B bấm `Hoàn thành` (có thể hoàn thành cả khi chưa đánh dấu đã đọc), VERIFY: label trạng thái chuyển đúng chuỗi `Đã hoàn thành` / 7) Đăng nhập lại đơn vị A, VERIFY: label trạng thái tại tab `Báo cáo đi` hiển thị đúng `Đã hoàn thành`
- Dữ liệu: tiêu đề `QA-AUTOTEST bao cao ky {kyX}`
- Kỳ vọng: Trạng thái đồng bộ hai chiều giữa đơn vị gửi và nhận.
- Dọn: `CLN-01`
- FLAG: Case xương sống của phân hệ báo cáo.
- Vai trò: `FIX-13`

**RPT-01.4** [P1 · Negative · Functional] Thu hồi báo cáo đã gửi
- TĐK: Báo cáo `QA-AUTOTEST` đã gửi từ đơn vị A sang đơn vị B. Tài khoản đơn vị A có quyền 47.
- Bước: 1) (Trường hợp 1 — B CHƯA đọc) A gửi báo cáo `QA-AUTOTEST` sang B → tại B, VERIFY report nằm ở tab `Báo cáo đến` và label là `Chưa đọc` / 2) A thao tác `Thu hồi` trên report đó (mô tả rõ nút “Thu hồi”/hành động tương đương) / 3) VERIFY: report biến mất khỏi tab `Báo cáo đến` của B / 4) Vào tab `Tra cứu báo cáo`, nhập từ khóa đúng tiêu đề report: (a) **không** tick `Hiển thị báo cáo đã xóa/thu hồi` → bấm `Lọc` → VERIFY **không** thấy report; (b) tick `Hiển thị báo cáo đã xóa/thu hồi` → bấm `Lọc` → VERIFY report **hiện** và cột `Trạng thái` phản ánh đã thu hồi/xóa (ghi đúng chuỗi UI) / 5) (Gửi cho bên khác sau khi thu hồi) Sau khi thu hồi xong, A mở lại report từ Tra cứu (cờ bật), chỉnh sửa nếu cần và gửi lại sang **một đơn vị nhận khác** `dvC` (không gửi lại cho B) → VERIFY: report mới hiển thị đúng trên tab `Báo cáo đến` của dvC / 6) (Trường hợp 2 — B ĐÃ đọc) Lặp lại quy trình gửi một report mới: A gửi sang B → B mở chi tiết và VERIFY label chuyển sang `Đã đọc` / 7) Quay lại đơn vị A: VERIFY report đó **không còn nút** `Thu hồi` (không hiển thị hoặc bị disable) / 8) Nếu vẫn thấy hành động Thu hồi, thử thao tác và VERIFY: backend chặn (không chuyển trạng thái thành “đã thu hồi”), đồng thời dấu vết không bị ghi nhận sai
- Dữ liệu: —
- Kỳ vọng (bất biến):
  - Nếu bên nhận **chưa đọc**: Thu hồi làm report biến mất khỏi `Báo cáo đến`; dấu vết chỉ thấy trên tab `Tra cứu báo cáo` khi **đã tick** `Hiển thị báo cáo đã xóa/thu hồi` rồi bấm `Lọc` (tắt cờ thì lọc không ra); đồng thời bên gửi **vẫn có thể** gửi cho bên khác sau khi đã thu hồi và chỉnh sửa.
  - Nếu bên nhận **đã đọc**: bên gửi **không còn nút** `Thu hồi` cho report đó (hoặc bị disable/chặn ở tầng quyền).
- Dọn: `CLN-01`
- FLAG:
- Hỏi: `Q-MTTQ-40`
- Vai trò: quyền 47

**RPT-01.5** [P1 · Negative · Security] Đơn vị không thấy báo cáo của đơn vị khác
- TĐK: `FIX-14`.
- Bước: 1) Đơn vị A lập báo cáo `QA-AUTOTEST` (chưa gửi) / 2) Đăng nhập đơn vị B / 3) VERIFY: báo cáo không xuất hiện ở bất kỳ tab nào khi đã điền đủ điều kiện lọc / 4) Dùng bộ lọc `Đơn vị lập = A` và các filter phù hợp, VERIFY: vẫn không ra / 5) Copy URL chi tiết report của A / 6) Mở thẳng URL đó bằng tài khoản B / 7) VERIFY: bị chặn ở tầng truy cập (HTTP 403/404 hoặc trang “không có quyền”); và **không** hiển thị nội dung report
- Dữ liệu: —
- Kỳ vọng: Báo cáo nháp thuộc riêng đơn vị lập; bộ lọc "Đơn vị lập" không phải lỗ hổng xem chéo.
- FLAG: Dropdown `Đơn vị lập` liệt kê **mọi** đơn vị — cần xác nhận đây chỉ là danh mục, không phải quyền xem.
- Vai trò: `FIX-14`

**RPT-01.6** [P1 · Positive · Data] Ba mẫu báo cáo cho ra cấu trúc/nội dung đúng mô tả
- TĐK: Quyền 45.
- Bước: 1) Sinh lần lượt **3 mẫu** cho cùng `Kỳ = {kyX}` + `Đơn vị lập = {dvX}`: `Tổng hợp thống kê`, `Kết quả trả lời`, `Thủ công` / 2) VERIFY: mỗi mẫu đều có đủ **9 mục đề cương** theo thứ tự (Tổng quan → Phân tích → Kết quả → Tồn đọng → Khó khăn → Nguyên nhân → Kiến nghị → Phụ lục → Tổng kết) và hiển thị đúng tiêu đề mục / 3) VERIFY đúng khác biệt theo mẫu:
   - `Tổng hợp thống kê`: phần thống kê/bảng số liệu có dữ liệu (không hiển thị placeholder “đang xử lý”)
   - `Kết quả trả lời`: phần nội dung trả lời hiển thị nội dung tương ứng hồ sơ đã xử lý
   - `Thủ công`: có nội dung do người dùng nhập (dùng 1 chuỗi test duy nhất để đối chiếu)
  / 4) VERIFY: cùng tham số → cùng mẫu → kết quả lặp lại được (sinh lại lần 2 cho ra đúng cùng nội dung/số liệu)
- Dữ liệu: 3 mẫu; với `Thủ công` có chuỗi test duy nhất để kiểm đối chiếu
- Kỳ vọng: Mẫu quyết định cấu trúc; sinh lại cho kết quả như nhau.
- FLAG:
- Hỏi: `Q-MTTQ-41`
- Vai trò: quyền 45

**RPT-01.7** [P2 · Edge · Data] Kỳ báo cáo không có dữ liệu
- TĐK: Quyền 45.
- Bước: 1) Sang `/admin/Petitions`, áp bộ lọc cho kỳ tương lai `{kyFuture}` và VERIFY `Tổng hồ sơ = 0` / 2) Sinh báo cáo với cùng `Kỳ = {kyFuture}` / 3) VERIFY: báo cáo sinh được với số `0`, **không** lỗi / 4) VERIFY: hiển thị số `0` (không hiển thị “—”/rỗng gây hiểu nhầm)
- Dữ liệu: kỳ tương lai
- Kỳ vọng: 0 phải hiển thị là 0.
- Dọn: `CLN-01`
- FLAG:
- Vai trò: quyền 45

**RPT-01.8** [P1 · Positive · Functional] Tải Word/Excel đúng nội dung và đúng trạng thái báo cáo
- TĐK: Quyền 45; có ít nhất 1 báo cáo `QA-AUTOTEST` đang ở trạng thái UI cho phép tải.
- Bước: 1) Sinh báo cáo `QA-AUTOTEST` (chọn mẫu bất kỳ trong 3 mẫu) và đảm bảo báo cáo có dữ liệu đầy đủ / 2) Mở trang chi tiết báo cáo và bấm `Tải Word (.docx)` / 3) VERIFY: file tải về mở được và không lỗi / 4) VERIFY nội dung file có chứa tiêu đề `QA-AUTOTEST` và ít nhất 1 tiêu đề mục (ví dụ “Tổng quan” hoặc “Tổng kết”) / 5) Bấm `Tải Excel (.xlsx)` / 6) VERIFY: file Excel mở được và chứa bảng dữ liệu phản ánh các con số đúng như trên báo cáo
- Dữ liệu: `QA-AUTOTEST`
- Kỳ vọng: Export đúng nội dung báo cáo đang xem.
- Dọn: `CLN-01`
- FLAG: `MANUAL-ONLY` (nếu cần mở file để verify nội dung)
- Vai trò: quyền 45

**RPT-01.9** [P1 · Positive · Data] Tra cứu báo cáo đúng theo bộ lọc (keyword/status/template/unit/time + đã xóa/thu hồi)
- TĐK: Quyền 45; có tối thiểu 3 báo cáo `QA-AUTOTEST` khác nhau theo: template, đơn vị và trạng thái/đã thu hồi.
- Bước: 1) Tạo:
  a) `QA-AUTOTEST-A` với `Mẫu báo cáo = Tổng hợp thống kê` thuộc `Đơn vị lập = dvA` và trạng thái tương ứng `Chưa đọc/Đã đọc` (theo UI) / 
  b) `QA-AUTOTEST-B` với `Mẫu báo cáo = Kết quả trả lời` thuộc `Đơn vị lập = dvA` / 
  c) `QA-AUTOTEST-C` thuộc `Đơn vị lập = dvB` và tạo thêm 1 báo cáo đã `thu hồi/xóa mềm` để test cờ `Hiển thị báo cáo đã xóa/thu hồi`
  2) Mở tab `Tra cứu báo cáo` / 3) VERIFY lần lượt từng filter độc lập và kết hợp:
     - `Từ khóa = QA-AUTOTEST-A` chỉ ra report A
     - `Trạng thái` chỉ ra đúng report theo chuỗi dropdown
     - `Mẫu báo cáo` chỉ ra đúng template
     - `Đơn vị lập` chỉ ra đúng dvA/dvB
     - `Khoảng thời gian/Kỳ` chỉ ra đúng kỳ `{kyX}`
     - bật/tắt `Hiển thị báo cáo đã xóa/thu hồi` → report đã thu hồi chỉ xuất hiện khi cờ bật
  4) Mở thử 1 report trúng filter và VERIFY nội dung có chứa title `QA-AUTOTEST-...`
- Dữ liệu: `QA-AUTOTEST-A/B/C`, `{kyX}`, `dvA`, `dvB`
- Kỳ vọng: Tra cứu lọc đúng và không rò nội dung ngoài filter.
- Dọn: `CLN-01`
- FLAG: `TOOL-DEVTOOLS` (nếu cần devtools để xác nhận ẩn/hiện theo rule)
- Vai trò: quyền 45

**RPT-01.10** [P2 · Edge · Security] Nút “Copy Prompt AI” chỉ copy ra clipboard, không gọi AI
- TĐK: Có báo cáo `QA-AUTOTEST` đã sinh.
- Bước: 1) Mở trang chi tiết báo cáo `QA-AUTOTEST` / 2) Mở DevTools → tab `Network` và bật record (lọc theo “openai/anthropic/claude/chatgpt” nếu có) / 3) Bấm `🤖 Copy Prompt AI` / 4) Dán clipboard vào Notepad/ghi chú và VERIFY: clipboard có chứa tiêu đề báo cáo + phần nội dung báo cáo + phần prompt AI hướng dẫn copy / 5) VERIFY: không có request network tới endpoint AI bên ngoài (network không tăng bất thường)
- Dữ liệu: `QA-AUTOTEST`
- Kỳ vọng: Copy đúng nội dung; không có gọi AI trực tiếp.
- Dọn: `CLN-01`
- FLAG: `TOOL-DEVTOOLS` + `MANUAL-ONLY`
- Vai trò: quyền 45

**RPT-01.11** [P1 · Positive · Functional] Gửi báo cáo tới **nhiều** đơn vị nhận
- TĐK: Quyền 45+46; có ≥2 đơn vị nhận hợp lệ (vd HĐND tỉnh + UBND tỉnh).
- Bước: 1) A lập báo cáo `QA-AUTOTEST` → Chi tiết → `Gửi báo cáo` / 2) Mở Đơn vị nhận, **tick ≥2 đơn vị**, click ra ngoài dropdown, điền ghi chú nếu có → `Gửi báo cáo` → **Đồng ý** / 3) VERIFY popup/confirm phản ánh số đơn vị đã chọn (≥2) / 4) VERIFY tab `Báo cáo đi` của A có report / 5) Đăng nhập lần lượt từng đơn vị nhận → VERIFY report xuất hiện trên `Báo cáo đến` của **mỗi** bên với `Chưa đọc` / 6) Bấm `Xem danh sách đơn vị đã gửi` (nếu có trên Chi tiết/đi) → VERIFY danh sách khớp các đơn vị đã tick
- Dữ liệu: tiêu đề `QA-AUTOTEST multi {stamp}`
- Kỳ vọng: Multi-select gửi đúng đủ bên nhận; danh sách đơn vị đã gửi khớp.
- Dọn: `CLN-01`
- FLAG: Bài học UI 2026-08-12 — form cho chọn nhiều đơn vị, không chỉ HĐND.
- Vai trò: `FIX-13`

**RPT-01.12** [P1 · Positive · Functional] Chi tiết báo cáo: Xem phụ lục chi tiết + Xem danh sách đơn vị đã gửi
- TĐK: Có báo cáo `QA-AUTOTEST` đã gửi (≥1 đơn vị nhận).
- Bước: 1) Mở Chi tiết báo cáo / 2) Bấm `Xem phụ lục chi tiết` → VERIFY mở được phụ lục/nội dung phụ (không lỗi trống vô lý) · chụp ảnh / 3) Đóng phụ lục nếu là modal / 4) Bấm `Xem danh sách đơn vị đã gửi` (hoặc tương đương trên Báo cáo đi) → VERIFY liệt kê đúng đơn vị đã gửi kèm trạng thái đọc nếu UI có / 5) Thử các nút phụ nhìn thấy trên thanh hành động (vd `Gửi thêm đơn vị`) — ghi nhận hành vi, không phá dữ liệu ngoài scope
- Dữ liệu: `QA-AUTOTEST`
- Kỳ vọng: Các nút phụ trên Chi tiết hoạt động; không 500/trang trắng.
- Dọn: `CLN-01`
- FLAG: Bài học UI 2026-08-12 — Chi tiết có `Xem phụ lục chi tiết`, `Xem danh sách đơn vị đã gửi`.
- Vai trò: quyền 45+46

**RPT-01.13** [P2 · Edge · Functional] Sau thu hồi/xóa: Tra cứu phải tick cờ mới thấy
- TĐK: Đã thu hồi hoặc xóa mềm 1 báo cáo `QA-AUTOTEST`.
- Bước: 1) Tab `Tra cứu báo cáo`, từ khóa = tiêu đề, **không** tick `Hiển thị báo cáo đã xóa/thu hồi` → `Lọc` → VERIFY **không** thấy (hoặc không còn ở danh sách thường) / 2) Tick cờ → `Lọc` → VERIFY thấy và cột `Trạng thái` = chuỗi UI đã thu hồi/đã xóa / 3) Ghi đúng chuỗi trạng thái quan sát được
- Kỳ vọng: Cờ điều khiển hiển thị bản ghi đã xóa/thu hồi; tắt cờ không lộ bản đã thu hồi như bản thường.
- Dọn: `CLN-01`
- FLAG: Khớp xác nhận PO/QA 2026-08-12. Nếu tắt cờ vẫn thấy «Đã thu hồi» → FAIL sản phẩm.
- Vai trò: quyền 45

---

## PQ — Phân quyền & màn vai trò

**Đã chuyển sang `../phanquyen/`** — toàn bộ nhóm PQ gom về một thư mục riêng, thay vì rải rác
giữa `testcase/`, `qa/engine/` và `results/caobang/`:

| Cần gì | Ở đâu |
|---|---|
| Quy tắc nghiệp vụ `R-01`…`R-13`, bảng kỳ vọng, luật chấm, coverage | `../phanquyen/tai-lieu/nghiep-vu.md` |
| Ma trận quyền thật 13 vai trò × 63 quyền (§0.5 cũ) | `../phanquyen/tai-lieu/ma-tran-quyen.md` |
| Test case `PQ-01`…`PQ-06` | `../phanquyen/testcase/` |
| Script chạy case · fixture · dọn dẹp | `../phanquyen/script/` |
| Kết quả chạy · lỗi còn lại | `../phanquyen/ket-qua/` |

Thay thế `INT-02` của v1 (vốn dựa trên 10 role code tĩnh, nay đã sai). Mô hình thật:
**Vai trò** (làm được gì — 63 quyền CitizenVoice) **×** **Đơn vị tổ chức** (thấy dữ liệu nào), cả hai
đều gán **nhiều** cho một tài khoản.

Câu hỏi mở (`Q-MTTQ-xx`) và thứ tự chạy đề xuất chung cho `PQ`/`INT`/`RPT` vẫn nằm dưới đây (Phụ lục C).


---

## TQ — Màn Tổng quan `/admin/Home` (menu gọi là "Quản trị")

Viết 2026-08-13 sau lượt kiểm số liệu dashboard trên **toàn bộ tài khoản**.
Code: `../qa/engine/cases-tq.js` · tầng đo: `../qa/engine/lib/tong-quan.js` · kết quả: `../results/caobang/RESULT.md`.

Cấu trúc màn (xác nhận 2026-08-13): 4 thẻ KPI (`Chờ xử lý` · `Đang xử lý` · `Quá hạn` ·
`Hoàn thành tháng này`) · widget `Hồ sơ quá hạn / sắp đến hạn` (4 dòng) · 2 biểu đồ
(`Số hồ sơ tiếp nhận theo tháng` · `Theo lĩnh vực`, chỉ top 8) · bảng 10 dòng/trang kèm bộ lọc
`Filter` `CategoryId` `AreaWardId` `Status` `AssignedOrganizationUnitId` `HandlingLevel` `FromDate` `ToDate`.

> ⚠ **Màn này render ở SERVER** — khác `/admin/Petitions` (đã chuyển sang JS + `/api/app/petition`).
> Mọi con số nằm sẵn trong HTML, đọc thẳng HTML là hợp lệ. Xem chú thích đầu `lib/tong-quan.js`.

> ⚠ **Đặc tả KHÔNG định nghĩa 4 thẻ KPI** (`docs/` chỉ mô tả dashboard **công khai**) → `Q-MTTQ-55`.
> Vì vậy nhóm TQ chỉ chấm bằng **nhất quán nội bộ** (số này khớp số kia trên chính màn đó) và
> **bất biến logic**, không suy diễn ý đồ thiết kế.

> ⚠ **Chạy trên `admin` là KHÔNG đủ.** `admin` có `Following=0` nên hai phạm vi trùng nhau và lỗi
> `TQ-01.1` **biến mất**. Phải quét tài khoản vai trò thật. Đây là bài học của lượt 2026-08-13.

**TQ-01.1** [P0 · Negative · Data] Thẻ KPI và bảng trên cùng màn phải cùng một phạm vi
- TĐK: Mọi tài khoản mở được `/admin/Home`. Cùng bản chất với `INT-03.1` nhưng ở màn Tổng quan.
- Bước: 1) Đọc 4 thẻ KPI / 2) Đếm tổng bảng: `(số trang − 1) × 10 + số dòng trang cuối` / 3) Lọc `Status=NEW`, đếm lại / 4) Lặp cho 4 trạng thái giữa luồng (`CLASSIFIED_MTTQ` `CLASSIFIED_HDND` `ASSIGNED_UBND` `IN_PROGRESS`) / 5) Đọc lại 4 thẻ — đổi thì `BLOCKED` (dữ liệu trôi) / 6) VERIFY: `Chờ xử lý` = đếm `NEW` / 7) VERIFY: `Đang xử lý` = tổng 4 trạng thái giữa luồng / 8) VERIFY: `Chờ + Đang ≤` tổng bảng
- Dữ liệu: toàn bộ tài khoản fixture + `admin`
- Kỳ vọng (bất biến): Khớp tuyệt đối. Thẻ đếm nhiều hơn danh sách ngay dưới nó = lỗi, kể cả lệch 1 — người dùng không tra ra được hồ sơ mà thẻ đang đếm.
- FLAG: `VERIFIED-20260813` — **FAIL** 7/18 tài khoản.
- Vai trò: mọi vai trò nghiệp vụ

**TQ-01.2** [P0 · Negative · Data] Thẻ "Hoàn thành tháng này" đếm được hồ sơ hoàn thành trong tháng
- TĐK: Có ≥1 hồ sơ **tiếp nhận trong tháng hiện tại** và nay ở trạng thái `PUBLIC_DONE`.
- Bước: 1) Đọc thẻ `Hoàn thành tháng này` / 2) Lọc `Status=PUBLIC_DONE&FromDate=<ngày 1 tháng này>`, đếm / 3) VERIFY: thẻ ≥ số đếm được
- Dữ liệu: `FromDate` = ngày 1 tháng hiện tại
- Kỳ vọng (bất biến — **không cần đặc tả**): hồ sơ tiếp nhận trong tháng này mà nay đã "Đã xử lý" thì thời điểm hoàn thành nằm giữa ngày tiếp nhận và hôm nay, tức **trong tháng này**. Vậy số đó là **cận dưới** của thẻ. Thẻ nhỏ hơn cận dưới = sai.
- FLAG: `VERIFIED-20260813` — **FAIL**, thẻ = 0 ở mọi tài khoản.
- Vai trò: mọi vai trò nghiệp vụ

**TQ-01.3** [P1 · Negative · Data] Bộ lọc "Trạng thái" chỉ liệt kê trạng thái hợp lệ
- TĐK: Mở `/admin/Home`.
- Bước: 1) Đọc mọi `<option>` của `<select name="Status">` / 2) VERIFY: mọi giá trị thuộc 8 mã quy trình (`NEW` `CLASSIFIED_MTTQ` `CLASSIFIED_HDND` `ASSIGNED_UBND` `IN_PROGRESS` `PUBLIC_DONE` `CANCELLED` `CENTRAL_FOLLOWING`) / 3) Đối chiếu nguồn: `/admin/Catalog/StatusConfigs`
- Dữ liệu: —
- Kỳ vọng: Dropdown chỉ có 8 trạng thái quy trình. Option lạ = danh mục trạng thái đã nhiễm dữ liệu rác.
- FLAG: `VERIFIED-20260813` — **FAIL** 18/18 tài khoản, 107 option rác. Cùng dropdown ở `/admin/Petitions`.
- Vai trò: mọi vai trò nghiệp vụ

**TQ-01.4** [P0 · Negative · Security] Số liệu không vượt phạm vi hồ sơ tài khoản được thấy
- TĐK: Mọi tài khoản fixture.
- Bước: 1) Đếm tổng bảng màn Tổng quan / 2) Gọi `/api/app/petition` với `accessMode=Processing` và `Following`, lấy `totalCount` / 3) VERIFY: tổng bảng = `Processing` / 4) VERIFY: không thẻ nào > `Processing + Following`
- Dữ liệu: toàn bộ tài khoản fixture + `admin`
- Kỳ vọng: Màn Tổng quan không để lộ số hồ sơ ngoài phạm vi tài khoản.
- FLAG: `VERIFIED-20260813` — **PASS** 18/18. Không rò rỉ phạm vi; lỗi `TQ-01.1` là **lệch phạm vi nội bộ**, không phải lộ dữ liệu.
- Vai trò: mọi vai trò nghiệp vụ

**TQ-01.5** [P1 · Negative · Data] Biểu đồ "Theo lĩnh vực" khớp bảng khi lọc theo chính lĩnh vực đó
- TĐK: Tài khoản có ≥1 lĩnh vực trên biểu đồ.
- Bước: 1) Đọc từng cột (tên + số) / 2) Ánh xạ tên → `CategoryId` từ dropdown cùng màn / 3) Lọc `CategoryId`, đếm tổng bảng / 4) VERIFY: hai số bằng nhau
- Dữ liệu: top 8 lĩnh vực hiển thị
- Kỳ vọng: Biểu đồ và bảng cùng màn phải cùng nguồn số liệu.
- FLAG: `VERIFIED-20260813` — **FAIL** 33/66 phép so. Cùng nguyên nhân gốc với `TQ-01.1`.
- Vai trò: mọi vai trò nghiệp vụ

**TQ-01.6** [P1 · Negative · Data] Biểu đồ theo tháng cộng lại bằng tổng bảng
- TĐK: Tài khoản có biểu đồ theo tháng.
- Bước: 1) Cộng tổng các cột / 2) Đếm tổng bảng / 3) Đọc lại KPI — đổi thì `BLOCKED` / 4) VERIFY: hai số bằng nhau
- Dữ liệu: 6 tháng gần nhất
- Kỳ vọng: Biểu đồ và bảng cùng màn phải cùng phạm vi.
- FLAG: `VERIFIED-20260813` — **FAIL** 7/18 tài khoản. Cùng nguyên nhân gốc với `TQ-01.1`.
- Vai trò: mọi vai trò nghiệp vụ

**TQ đề xuất — chưa viết code** (bài học lượt 2026-08-13, xem `../results/caobang/LESSONS-TQ.md`):
`TQ-01.7` widget "Hồ sơ quá hạn / sắp đến hạn" — thứ tự ưu tiên và tiêu chí chọn 4 dòng ·
`TQ-01.8` biểu đồ "Theo lĩnh vực" chỉ hiện top 8/17 mà không ghi nhãn "top 8" ·
`TQ-01.9` nhãn "Số hồ sơ **tiếp nhận** theo tháng" nhưng `FromDate/ToDate` lọc theo ngày **tạo bản ghi**
(hồ sơ nhập ngày 10/8 với `slaDueAt` 21/5 rơi vào cột T8) — nhãn hay phép lọc sai? ·
`TQ-01.10` ô `Màu` của danh mục trạng thái đổ thẳng vào `style="background:..."` — cần case kiểm giá trị hợp lệ.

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
| `Q-MTTQ-41` | 3 mẫu báo cáo khác nhau ở đâu? Mẫu nào là bản gửi cấp trên chính thức? | `RPT-01.6` |
| `Q-MTTQ-42` | `ADMIN_SUPER` **không** có quyền Hủy/Công khai/Move — cố ý hay thiếu sót cấu hình? | `PQ-01.2` |
| `Q-MTTQ-43` | Ngữ nghĩa quyền 37 "Xử lý mọi hồ sơ" | `PQ-01.4` |
| ~~`Q-MTTQ-44`~~ | ~~Quyền thao tác tại một bước do 63 quyền hay do "Loại xử lý chính"?~~ → **ĐÃ TRẢ LỜI 2026-08-10, xem `R-02` §0.4b.** Do người được giao xử lý, giới hạn theo bước | `PQ-06.1…3` |
| `Q-MTTQ-45` | Vai trò cấp xã xem được cấu hình quy trình toàn hệ thống — cố ý? | `PQ-01.8` |
| `Q-MTTQ-46` | Đổi quyền vai trò có hiệu lực ngay hay chờ hết phiên? Độ trễ tối đa? | `PQ-02.2` |
| `Q-MTTQ-47` | Phạm vi dữ liệu có kế thừa theo cây đơn vị không? | `PQ-03.3` |
| `Q-MTTQ-48` | Một người vừa xử lý vừa duyệt — quy chế có cấm không? | `PQ-04.1` |
| `Q-MTTQ-49` | Vai trò `admin` (khác `ADMIN_SUPER`) là gì? 13 vs 12 vs 10 vai trò | `PQ-05.1` |
| `Q-MTTQ-50` | `/admin/Account/Register` — có chủ ý mở đăng ký trên cổng quản trị không? | `PQ-05.6` |
| ~~`Q-MTTQ-51`~~ | ~~Đơn vị đã chuyển hồ sơ đi có còn xem được không?~~ → **ĐÃ TRẢ LỜI 2026-08-10, xem `R-01` §0.4b.** Xem được suốt vòng đời, chỉ mất quyền xử lý | `PQ-06.4` |
| `Q-MTTQ-52` | Quyền 36 `Quản lý tệp đính kèm` chi phối cái gì? Sở/ngành không được cấp vẫn tải file lên được — quyền này có thừa không? | `PQ-06.3` |
| `Q-MTTQ-53` | Đường tắt `B1_B4` / `B2_B4` "Trả kết quả" bỏ qua HĐND và UBND — quy chế có cho phép không? | `PQ-06.5` |
| `Q-MTTQ-54` | Bước cuối do UBND giữ nhưng quyền công khai chỉ HĐND có — ai công khai hồ sơ? | `PQ-06.6` |

### Câu hỏi mở thêm sau lượt kiểm màn Tổng quan (2026-08-13)

| Mã | Câu hỏi | Chặn case |
|---|---|---|
| `Q-MTTQ-55` | **4 thẻ KPI của `/admin/Home` định nghĩa thế nào?** Phạm vi mỗi thẻ là hồ sơ **đang giữ** (`Processing`) hay **đã từng chạm** (`Processing ∪ Following`)? Đo được: thẻ + 2 biểu đồ dùng phạm vi hợp, bảng ngay dưới dùng `Processing` — cần chốt bên nào đúng để biết sửa bảng hay sửa thẻ | `TQ-01.1` `TQ-01.5` `TQ-01.6` |
| `Q-MTTQ-56` | "Hoàn thành tháng này" tính theo mốc nào — ngày chuyển `PUBLIC_DONE`, ngày công khai kết quả, hay ngày duyệt? Hệ thống **không** hiển thị mốc hoàn thành ở đâu nên chỉ chặn được cận dưới | `TQ-01.2` |
| `Q-MTTQ-57` | Danh mục trạng thái (`/admin/Catalog/StatusConfigs`) có **147 mục**, phần lớn là chuỗi rác của công cụ quét. Ai được thêm trạng thái, và có được xoá sạch mục rác trên UAT không? | `TQ-01.3` |
| `Q-MTTQ-58` | Biểu đồ ghi "Số hồ sơ **tiếp nhận** theo tháng" nhưng khoảng ngày lọc theo **ngày tạo bản ghi** — với hồ sơ nhập liệu lịch sử (tiếp nhận 5/2026, nhập 8/2026) thì cột nào mới đúng? | `TQ-01.9` (chưa viết) |

## Thứ tự chạy đề xuất cho PART 2

1. `PQ-01.1` — chốt đường cơ sở ma trận quyền (mọi case sau dựa vào)
2. `PQ-05.6` · `PQ-01.3` · `PQ-04.3` — ba case bảo mật chi phí thấp, hậu quả cao
3. `FIX-13`…`FIX-19` — dựng tài khoản và hồ sơ
4. `PQ-01.5` · `PQ-01.9` — hai case quyết định mô hình quyền; kết quả có thể làm đổi cách viết `WF`
5. `INT-03` → `INT-04` → `INT-05`
6. `RPT`
7. `PQ-02` · `PQ-03` · `PQ-04`
8. `PQ-05.2` · `PQ-05.4` · `PQ-02.2` · `PQ-02.3` (nhóm `DESTRUCTIVE`) — cuối cùng, ghi giá trị gốc trước khi đổi
9. `CLN-01` · `CLN-02` — **bắt buộc**
