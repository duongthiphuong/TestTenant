# CASE LIST v2 — MTTQ Cao Bằng "Lắng nghe dân nói"

Ngày: 2026-08-06. Bản v2 chỉnh sửa & bổ sung từ `CASE-LIST-generated.md` (v1, 148 case) theo kết quả
review Senior QA. Nguồn: `MTTQ/docs/danh-sach-chuc-nang-CHINH-THUC.xlsx` (hard rule, 30 chức năng chính thức) +
`HS-03_Danh_muc_chuc_nang.docx` + `WORKFLOW_V4.md` + `ROLE_PERMISSION_MATRIX_V4.md` +
`TEST_CHECKLIST_V4.md` + `SECURITY_NOTICE.md` + `00_PHAN_TICH_VA_CAU_HOI_LAM_RO.md` + thực nghiệm UAT
2026-08-06 (`results/caobang/BATCH-REPORT-key-features-20260806.md`).

**Chưa chạy case nào trong file này.** Không có field `status`/PASS/FAIL/BLOCKED. Bằng chứng thực nghiệm
đã có được ghi ở field `Trace:` riêng (KHÔNG phải trạng thái case, chỉ là tham chiếu tài liệu).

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
