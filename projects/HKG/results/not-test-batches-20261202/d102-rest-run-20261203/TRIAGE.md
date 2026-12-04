# Triage D-102 rest — FAIL / BLOCKED — 2026-12-03

**Stt:** nguyên nhân `DATA` / `TOOL` / `ENV` → status **BLOCKED** (không ghi FAIL). FAIL chỉ khi đã đo được hành vi sản phẩm sai.

## Rerun locator (1) — `full-tl-d102-2026-12-03T11-10-31`

`ONLY` cụm TOOL · PASS **1** · FAIL **10** · BLOCKED **18**

- Locator «Người soạn thảo nhóm» + username `QA_TV` + `gotoTab(Nội dung)`: qua được bước chọn (các case trước FAIL «không thấy chuẩn bị» → FAIL đo upload/status hoặc PASS).
- Còn BLOCKED: ô «Người duyệt tài liệu» (không nằm trong modal cfg nhóm) · TLP `Lưu nháp/Lưu` · TLC_137 option đơn vị trống · TLT_123/129 thao tác nhóm.

## FAIL 14 → xử lý

| Nhóm | ID | Verdict triage | Việc làm |
|---|---|---|---|
| Chuẩn bị / duyệt select | TLC_123 · 127 · 128 · 132 · 134 · 136 · 137 · TLT_121 | **TOOL** (nhãn UI đổi) | Không ticket mới. Cfg nhóm hiện **«Người soạn thảo nhóm»** + «Đối tượng được truy cập». Sửa `pickSelectByLabel` / handler tìm `soạn thảo`. Comment #8724. |
| Đồng bộ xem file | **TLT_118** | **PRODUCT** | Log bug — ho_tro thấy nhóm, không thấy file đã duyệt |
| Tắt đồng bộ ban ĐH | **TLT_132** | **PRODUCT** | Log bug — chu_tri/thu_ky/admin không thấy nhóm Mat |
| Tìm nhóm | TLT_124 | **DATA/TOOL** | Ảnh dính popup trùng phòng TLC_130 — không log; seed khung giờ lệch / dismiss conflict |
| Thư viện trên nhóm | TLT_134 | **TOOL** | Empty-state đã ghi «thư viện cá nhân»; sửa locator nút/đường thêm từ TV |
| Trong phòng chọn nhóm | **TLP_148** | **PRODUCT** | Log bug — popup Thêm tài liệu không có ô chọn nhóm |
| Gửi duyệt mặc định | **GCN_119** | **PRODUCT** | Log bug — dialog đích trống, không mặc định Tài liệu chung |

## BLOCKED 35 → vì sao + hướng

### A. Tab «Nội dung» timeout (~10 case)
TLC_129–131 · 133 · 135 · TLT_123 · 127 · 129–131  
**Vì sao:** `gotoTab(Nội dung)` / click tab resolved nhưng click timeout (overlay / tab chưa active).  
**Hướng:** Sửa `gotoTab` (force + wait panel `meeting-config-content`); dismiss modal trùng phòng trước khi đổi tab; seed `From/To` lệch phút theo case tránh conflict.

### B. Select option / quyền thiếu dữ liệu
TLT_117 · TLT_133 — không có option «QA-AUTOTEST Thành viên» trong ô truy cập.  
**Hướng:** Đảm bảo `thanh_vien` nằm trong thành phần phiên trước khi mở cfg; hoặc gõ username thay display name.

### C. TOOL locator / seed UI
- TLP_145–147 · 151–152 · 156 · 158–159 · 161: `Element is not visible` (select chuẩn bị cùng gốc nhãn) → sửa locator «soạn thảo».
- TLP_149 · GCN_124 · TLP_153: không Lưu nháp / không tạo nháp UI → dùng API draft/`createMeetingViaApi` Status=0 rồi GUI duyệt (đã có pattern).
- TLP_160 · GCN_120–123: thêm nhóm/thư mục/chọn đích — cải thiện fillGroupName + chọn option trong dialog Gửi duyệt.
- TLT_125: bấm tải không có download event — headed / `acceptDownloads` + bắt event đúng nút nhóm.

### D. ENV / DATA cố ý (không Failed)
| ID | Cause | Hướng |
|---|---|---|
| TLP_150 | DATA — cần phiên pre-22/10 | QA cấp ID phiên cũ trên stag hoặc bỏ case |
| TLP_154 · GCN_125 | ENV — cần Đang diễn ra; cấm Bắt đầu (#7982) | Chờ Q-HKG-106 / seed status=2 bằng API nếu được phép |
| TLP_155 | ENV — mobile | Chỉ chạy khi có build/APK |
| TLP_157 | DATA — file chưa hiện admin | Cùng gốc TLT_118/L-186 upload mất; fix sản phẩm rồi đo lại |

## Ưu tiên sửa runner (không cần Dev)
1. Đổi locator chuẩn bị → `Người soạn thảo nhóm` / `soạn thảo`.
2. `gotoTab('Nội dung')` + dismiss conflict phòng.
3. Seed giờ lệch theo case (tránh popup trùng phòng).
4. GCN dialog: đọc/assert option list + set mặc định nếu UI có.

## Ưu tiên Dev (sau log)
TLP_148 · GCN_119 · TLT_118 · TLT_132 (+ theo dõi L-186 upload mất file).
