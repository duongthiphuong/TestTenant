# Quy ước soạn và chạy case — MTTQ Cao Bằng

> Tách từ `MTTQ/testcase/CASE-LIST-pub-int-rpt.md` ngày 2026-08-17 (mục §0, §0.1, "GIỚI HẠN CẦN BIẾT") để gom theo phân hệ, đúng khuôn
> `tongquan/` và `phanquyen/`. File gốc nay chỉ còn bản đồ con trỏ.

Áp cho **mọi** phân hệ: `congkhai/` (PUB) · `hoso/` (INT) · `baocao/` (RPT) ·
`phanquyen/` (PQ) · `tongquan/` (TQ).

---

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

---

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

---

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
