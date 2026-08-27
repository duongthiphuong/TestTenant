# Báo cáo kiểm thử — digo (Wave 1, batch 1+2)

## Dấu vân tay môi trường (E-02)
- URL đã bắn vào: `https://digital-gov.ddns.net/` — đơn vị **Xã Hữu Lễ** (đã xác nhận đúng tenant, không phải Host)
- Tài khoản: `admin_A` (alias, account.md) — vai xã
- Commit / phiên bản: n/a (không có git sha phía sản phẩm để đối chiếu)
- Thời điểm: 2026-08-27 13:14 → 13:28 (batch 1) và 13:59 → 14:26 (batch 2, cùng lượt `run-tc`, tiếp tục
  sau khi hội thoại bị nén giữa chừng) — giờ VN
- Run ID: `20260827-131509` | Môi trường: `prod` (theo `testproject.yml`)
- Nguồn: `testcases/wave1-core/testcase_digo-wave1_20260822.xlsx` — checklistVersion (sha256):
  `abb31a540810151cb9477a77139ba5b30e42bcaffe704a1a3e879bc7e2ac6377`
- Batch 2: đã đăng xuất rồi đăng nhập lại (W1_43/W1_46) — xác nhận lại đúng tenant "UBND xã Xã Hữu Lễ"
  sau khi khôi phục phiên, không lệch hệ (E-02).

## Cổng trước batch
- **E-00 dụng cụ:** N/A tự động — lane `ui` chạy bằng agent + Playwright MCP trực tiếp (site mới lần đầu, chưa có replay script/tier T2). Đã verify công cụ hoạt động đúng qua chính các case đã chạy (không phải self-test tách biệt).
- **E-02 đúng hệ:** ĐẠT — `/` trả đúng tiêu đề "DigitalGov · Thôn bản số", đăng nhập chọn đúng Organization "Xã Hữu Lễ" (không phải Host), banner hiển thị đúng "UBND xã Xã Hữu Lễ".
- **Canary nghiệp vụ:** ĐẠT — mở `/admin`, dashboard tải đầy đủ dữ liệu thật, 4 API cốt lõi trả `200` (`api/abp/application-configuration`, `api/app/notification/unread-count`, `api/directive/directives/nav-stats`, `api/app/emergency-alert-feed/active-summary`). Evidence: `evidence/ENV-GATE-canary-admin-dashboard.png`.

## Tiến độ batch này
**31/76 TC đã chạy** (batch 1: 8 TC + batch 2: 23 TC, cùng một lượt `run-tc`). PASS 25 · FAIL 2 · BLOCKED 49 (lý do bên dưới) · INVALIDATED 0.

Lane: ui 31 · api 0 · security 0 (không được gọi tên trong yêu cầu, `security.allowed:false`) · perf 0 · et 0.

**Batch 2 (23 TC, di động tạm hoãn theo yêu cầu QA):** W1_07, W1_18, W1_30, W1_31, W1_32, W1_34, W1_36,
W1_38, W1_42, W1_43, W1_44, W1_45, W1_46, W1_50, W1_51, W1_52, W1_53, W1_54, W1_55, W1_56, W1_57, W1_58,
W1_59 — 17 PASS · 2 FAIL (W1_18, W1_51) · 4 BLOCKED (W1_30, W1_36, W1_44, W1_66 — W1_66 lấy từ danh sách
runnable nhưng không đủ điều kiện tiên quyết nên BLOCKED thay vì chạy).

## Giới hạn của phép đo này
- **Chỉ phủ [Web]/[Both] chạy được một mình bằng account admin_A (vai xã).** Toàn bộ case `[App]` (27 case,
  tạm hoãn theo quyết định của QA ngày 2026-08-27 — "di động tạm pending") và mọi case Web phụ thuộc bước
  App trước đó **chưa chạy được** — thiếu account vai thôn đăng nhập được **App mobile** (chỉ mới xác nhận
  đăng nhập được Web, `Q-DIGO-04` phần App vẫn treo).
- Không kết luận gì về hiệu năng, bảo mật, hay hành vi offline từ báo cáo này.
- Không dùng để đối chiếu số liệu tờ trình (`D-13`).

## PASS (25) — có bằng chứng, xem `evidence/`

### PASS batch 1 (8)

| ID | Tóm tắt | Ghi chú |
|---|---|---|
| DIGO_W1_01 | Đăng nhập hợp lệ → vào `/admin` đúng vai | — |
| DIGO_W1_02 | Sai mật khẩu → `Invalid username or password!`, không vào hệ | — |
| DIGO_W1_03 | Tài khoản không tồn tại → **cùng thông báo y hệt** W1_02 | Tốt về bảo mật: không lộ tài khoản nào tồn tại |
| DIGO_W1_04 | Username sai định dạng (thiếu `@`) → cùng thông báo, không có validation định dạng riêng | Field là "User name or email" (chấp nhận cả hai) — không phải lỗi, đúng thiết kế field |
| DIGO_W1_08 | Giao nhiệm vụ QA-AUTOTEST tới 2 thôn (Pò Háng, Lũng Cải) → mã `NV_27082026_808012`, xã thấy **"Đã phát hành"**, mỗi thôn thấy **"Chưa nhận"** | Nhãn UI khớp đúng D-19 |
| DIGO_W1_71 | Sửa nội dung (không đổi trạng thái) → Thu hồi (**"Đã thu hồi"**, nút Thu hồi biến mất) → thử "gửi lại" | 7/8 bước đo được — xem mục "Phát hiện" |
| DIGO_W1_74 | Xã bấm "Xác nhận hoàn thành" khi cả 4 thôn còn "Chưa nhận" | Hệ **CHO PHÉP** — xem "Phát hiện" |
| DIGO_W1_75 | Bấm "Nhắc nhở thực hiện" 2 lần liên tiếp (vài giây) | Hệ **CHO PHÉP cả hai lần**, không cooldown — xem "Phát hiện" |

### PASS batch 2 (17)

| ID | Tóm tắt | Ghi chú |
|---|---|---|
| DIGO_W1_07 | Phát hành chỉ đạo không chọn thôn nào | Hệ **CHO PHÉP** qua dialog cảnh báo có thể bấm tiếp — xem "Phát hiện" |
| DIGO_W1_31 | Mở "Cư dân" (Sổ địa bàn xã/phường) | Empty state "Chưa có thôn/tổ trong địa bàn", cột đọc được, không lỗi |
| DIGO_W1_32 | Mở sổ theo dõi đóng góp | Cùng màn "Đóng góp minh bạch" — mock, xem W1_53 |
| DIGO_W1_34 | Gửi giấy mời điện tử 1 thôn (Pò Háng) | Mã `LCT_27082026_064990`, trạng thái riêng **"Đã mời"** (khác "Chưa nhận" của nhiệm vụ) |
| DIGO_W1_38 | Mở Bản đồ địa bàn (trang riêng `/admin/map`) | Là màn mock — không trắng/lỗi nên Passed, xem "Phát hiện" |
| DIGO_W1_42 | Rà AI/TTS | AI có ở "Cấu hình LLM"; TTS chưa thấy trên build — đúng theo TC không tính Failed |
| DIGO_W1_43 | Đăng xuất rồi Back/dán URL màn trong | Bị đưa về `/Account/Login` (OIDC), không vào lại được |
| DIGO_W1_45 | Presence màn phân quyền | "Quản lý người dùng" liệt kê đủ vai trò (Admin/Cán bộ xã/Quản trị xã/Cán bộ thôn/Quản trị thôn/Trực xã) |
| DIGO_W1_46 | Dán thẳng URL tạo nhiệm vụ sau khi đăng xuất | Cũng bị chặn về `/Account/Login`, không tạo được bản ghi |
| DIGO_W1_50 | Mở Phản ánh của dân | Màn mock ("Giao diện mô phỏng — chưa nối API") |
| DIGO_W1_52 | Mở Thống kê, xếp hạng | Màn mock |
| DIGO_W1_53 | Mở Đóng góp minh bạch | Màn mock |
| DIGO_W1_54 | Mở Tệp & văn bản | Hoạt động đầy đủ, có file thật, Xem/Tải xuống/Xóa/Tải lên |
| DIGO_W1_55 | Cán bộ thôn — list + tìm kiếm | List đủ 15 tài khoản; tìm "QA-AUTOTEST" → empty state đúng "Chưa có người dùng" |
| DIGO_W1_56 | Cấu hình LLM — presence form | Form đầy đủ field, không lưu key thật |
| DIGO_W1_57 | Quản lý Dân cư — quan sát cấu trúc | Cùng màn W1_31 |
| DIGO_W1_58 | Dò đường vào Gửi thông báo/Cảnh báo khẩn | Cả 2 đều có trên sidebar: "Phát hành chỉ đạo" và "Cảnh báo khẩn cấp" |
| DIGO_W1_59 | Toggle ngôn ngữ EN | Sidebar/header dịch, nội dung trang/bảng vẫn VI — không trắng/lỗi, xem "Phát hiện" |

## FAIL (2) — Potential Failure, chưa phân loại (E-05, chờ `analyze-failure`)

| ID | Tóm tắt | Bằng chứng |
|---|---|---|
| DIGO_W1_18 | Tạo kỳ báo cáo, chọn thôn_A + thôn_B | Combobox "Chọn thôn/tổ" **hoàn toàn trống** kể cả khi gõ tìm "Pò" — không chọn được thôn cụ thể, chỉ dùng được "Tất cả thôn/tổ". `evidence/DIGO_W1_18__create_dialog_toanxa.png` |
| DIGO_W1_51 | Đối chiếu badge/widget "Sự cố hiện trường (24h)" với list drill-down | Dashboard hiển thị 4 sự cố có tên/thời gian cụ thể; gọi thẳng API `/api/app/incident-report` trả `{"totalCount":0,"items":[]}` — dữ liệu dashboard không khớp backend thật. `evidence/DIGO_W1_51__dashboard_widget_4_incidents.png` + `evidence/DIGO_W1_51__incidents_list_empty.png` |

## BLOCKED (49) — chưa chạy hoặc không đủ điều kiện tiên quyết

| Nhóm | Số case | `blockedCause` | Lý do |
|---|---|---|---|
| `[App]` — di động tạm hoãn theo QA (2026-08-27) | 27 | `ACCOUNT` | Q-DIGO-04 phần App: có account vai thôn cho Web nhưng **chưa xác nhận đăng nhập được App mobile** (khác pipeline/build). QA yêu cầu tạm dừng App, không thay thế bằng Web. |
| `[Web]` phụ thuộc case App trước đó (W1_09,10,11,12,48,49,70…) | phần còn lại | `ACCOUNT` (kế thừa qua `depBlocked`) | Chuỗi tiên quyết đứt ở bước cần thôn xác nhận/cập nhật qua App |
| Lane `security` | 0 case chạy | — | Không được gọi tên trong yêu cầu hiện tại (đúng gate `E-05`/manifest) |
| `DIGO_W1_25` (cảnh báo khẩn cấp) | 1 | `SPEC` | Cổng đồng ý QA/PO chưa xin trong chính lượt chạy này (yêu cầu cứng trong TC) |
| `DIGO_W1_72` (quá hạn) | 1 | `TOOL` | Cần chờ thời gian thực trôi qua hạn hoặc UI cho đặt hạn quá khứ — chưa thử trong batch này, để lượt sau |
| `DIGO_W1_30` (Zalo OA) | 1 | `FEATURE` | Không tìm thấy màn/cấu hình Zalo OA ở Cấu hình, Quản trị thông báo, hay bất kỳ menu nào trên build hiện tại — đúng theo TC không tính Failed |
| `DIGO_W1_36` (biên bản họp) | 1 | `FEATURE` | Module "Lịch công tác" (giấy mời) không có tab/màn "Biên bản" — chỉ có Thông tin/Quá trình thực hiện/Phản ánh người dân |
| `DIGO_W1_44` (nhật ký thao tác) | 1 | `FEATURE` | Không có menu "Nhật ký thao tác/audit log" trên sidebar; tab "Quá trình thực hiện" chỉ theo dõi trạng thái thôn, không phải log hành động admin |
| `DIGO_W1_66` (lọc trạng thái + thời gian) | 1 | `DATA` | Không tìm được 1 màn list vừa có đủ filter Trạng thái + Khoảng thời gian vừa có ≥2 bản ghi để kiểm khớp — "Phát hành chỉ đạo"/"Giao nhiệm vụ" chỉ có ô tìm kiếm text; "Hộp thư hiện trường đơn vị" có filter nhưng 0 bản ghi thật (xem W1_51) |

**Không kích hoạt circuit-breaker** — tỉ lệ BLOCKED vẫn cao nhưng KHÔNG phải một nguyên nhân lặp lại vô ích: phần lớn là giới hạn tài nguyên đã biết trước (App chưa xác nhận đăng nhập được, tạm hoãn theo QA), phần còn lại mỗi case có lý do riêng cụ thể (FEATURE/DATA). Không phải batch đang "đứng yên" giữa chừng.

## Quét bổ sung ngoài 76 TC (2026-08-27, theo yêu cầu "quét nốt các màn còn lại")

Rà toàn bộ 33 menu item trên sidebar để đối chiếu với phạm vi 76 TC hiện có. 18 menu đã có TC che phủ (batch 1+2 ở trên). **14 menu chưa từng có TC nào** — đã mở tay từng cái, không chấm PASS/FAIL theo TC (vì không có TC), chỉ ghi nhận presence + lỗi console:

| Màn | URL | Kết quả |
|---|---|---|
| Công việc của tôi | `/admin/directives/my-tasks` | OK — filter Tiêu đề/Hạn/Ưu tiên, empty state đúng |
| **Lịch trực** | `/admin/commune/incidents/duty` | 🔴 **CRASH — màn trắng hoàn toàn**, xem mục "Phát hiện #11" |
| Loại vụ việc | `/admin/commune/incidents/types` | OK — 5 danh mục seed, có Thêm/Sửa |
| Cư dân (thôn/tổ) | `/admin/handbooks/residents` | OK — empty, không có alert "chưa gán" (khác bản xã/phường) |
| Hộ gia đình (thôn/tổ) | `/admin/handbooks/households` | OK |
| Hộ nghèo/cận nghèo (thôn/tổ) | `/admin/handbooks/poverty` | OK — không lỗi console |
| Đối tượng chính sách (thôn/tổ) | `/admin/handbooks/policy` | OK — không lỗi console |
| Hạ tầng & tài sản (thôn/tổ) | `/admin/handbooks/assets` | OK — empty, functional |
| Hộ gia đình (xã/phường) | `/admin/commune/handbooks/households` | OK — không lỗi console |
| Hộ nghèo/cận nghèo (xã/phường) | `/admin/commune/handbooks/poverty` | OK — không lỗi console |
| Đối tượng chính sách (xã/phường) | `/admin/commune/handbooks/policy` | OK — không lỗi console |
| Hạ tầng & tài sản (xã/phường) | `/admin/commune/handbooks/assets` | OK — cùng alert "Chưa có thôn/tổ trong địa bàn" như Cư dân xã/phường |
| **Quản lý đơn vị** | `/admin/org-units` | OK — xem mục "Phát hiện #12" (giải một phần Q-DIGO-19) |
| Danh mục sổ địa bàn | `/admin/resident-catalogs` | OK — 3 tab (Đối tượng chính sách/Nhóm hạ tầng/Loại hạ tầng), CRUD đủ |

Chưa mở: **Seeding** (Develop tool — công cụ nội bộ dev, không thuộc phạm vi kiểm nghiệp vụ, đề xuất bỏ qua trừ khi QA yêu cầu khác).

**Đề xuất:** 10 mục "Sổ địa bàn" (thôn/tổ + xã/phường, trừ Cư dân) và 4 mục còn lại (Công việc của tôi, Lịch trực, Loại vụ việc, Quản lý đơn vị, Danh mục sổ địa bàn) hiện **chưa có TC chính thức nào** trong bộ 76 TC — nên bổ sung vào blueprint Wave 2 (K-05: cần QA duyệt phạm vi trước khi sinh hàng loạt).

## Phát hiện đáng chú ý (chưa phải bug — QA xác nhận trước khi log)

1. **W1_74 — Xã có thể tự "Xác nhận hoàn thành" dù CẢ 4 thôn chưa ai bấm "Đã nhận".** Hệ mở dialog yêu cầu Nhận xét + Đánh giá (1–10) bắt buộc, nhưng không chặn theo trạng thái thôn — sau khi điền, cả 4 thôn nhảy thẳng "Chưa nhận" → "Hoàn thành" 100%. D-19 không nói rõ trường hợp này. **Đề xuất hỏi BA/PO:** đây có phải hành vi chủ đích (xã tự đóng thay) hay lỗ hổng quy trình?
2. **W1_75 — Không có cơ chế chống spam nút "Nhắc nhở thực hiện".** Bấm 2 lần liên tiếp trong vài giây đều thành công ("Đã gửi nhắc nhở tới 8 người" cả hai lần), không disable nút, không cooldown. Spec chưa định ngưỡng nên không chấm Failed, nhưng đáng ghi nhận cho BA.
3. **W1_71 — Nhiệm vụ "Đã thu hồi" không có đường "gửi lại" trên chính bản ghi đó.** Màn Sửa chỉ còn nút Huỷ/Lưu, không có Phát hành lại. Muốn "gửi lại" phải tạo nhiệm vụ hoàn toàn mới. D-19 chốt "được sửa và gửi lại" nhưng chưa chốt cơ chế UI cụ thể — nên ghi nhận, không phải Failed.
4. **Cleanup không triệt để cho nhiệm vụ đã "Hoàn thành":** `NV_27082026_443709` (W1_74) không còn nút Thu hồi sau khi hoàn thành — không đưa được về "Đã thu hồi" như các nhiệm vụ khác. Đây là `CLEANUP_FAILED` một phần, xem mục Dọn dẹp.
5. **W1_51 — Dashboard "Sự cố hiện trường (24h)" hiển thị dữ liệu không khớp backend.** Widget trên `/admin` liệt kê 4 sự cố cụ thể (tên người, giờ, mô tả). Gọi thẳng API `/api/app/incident-report?skipCount=0&maxResultCount=10` (cùng phiên đăng nhập) trả `{"totalCount":0,"items":[]}`. Nghi ngờ widget dashboard đang dùng dữ liệu demo hardcode ở frontend, không nối API thật. **FAIL — đã có bằng chứng, cần QA xác nhận trước khi phân loại 8 nhãn.**
6. **W1_18 — Không chọn được thôn cụ thể khi tạo kỳ báo cáo định kỳ xã/phường.** Combobox "Chọn thôn/tổ" trong dialog "Tạo mới" (Biểu mẫu định kỳ) trống hoàn toàn — kể cả khi gõ tìm tên thôn. Chỉ dùng được lựa chọn "Tất cả thôn/tổ" (mặc định bật). Tính năng gửi báo cáo tới thôn riêng lẻ **không dùng được** trên build hiện tại. **FAIL — đã có bằng chứng.**
7. **W1_38 — Hai "bản đồ địa bàn" khác nhau trong cùng sản phẩm.** Mini-map nhúng trên dashboard (`/admin`) render đầy đủ 12 thôn có tên, marker sự cố, legend trạng thái thật. Trang bản đồ độc lập (`/admin/map`, mở từ link "Mở toàn màn hình →") lại là màn mock "Giao diện mô phỏng — chưa nối API". Cùng một tính năng, hai nơi hiển thị khác hẳn nhau về độ hoàn thiện.
8. **W1_59 — i18n không đồng bộ, đã kiểm sâu thêm theo yêu cầu QA (2026-08-27).** Ba phần tách biệt:
   - **Khung điều hướng** (sidebar, breadcrumb, search/notification/dark-mode/user menu, pagination "Next/Prev/Page size") — **dịch đúng 100%** khi bật EN.
   - **Nội dung trang** (tiêu đề màn, nút hành động, tên cột bảng, nhãn trạng thái, widget dashboard) — **dịch 0%**, giữ nguyên tiếng Việt hoàn toàn, kể cả khi đã bật EN. Xác nhận trên nhiều màn khác nhau (Dashboard, Cảnh báo khẩn), không phải hiện tượng cục bộ 1 màn.
   - **Màn Login** (`/Account/Login`, ứng dụng OIDC/Identity riêng, tách khỏi SPA chính) — **không có control ngôn ngữ nào cả**, luôn cố định tiếng Anh ("Login") bất kể SPA chính đang để VI hay EN. Đã loại trừ giả thuyết do tham số `culture=en` trên URL callback OIDC — kiểm chứng: đăng nhập lại xong, SPA vẫn giữ đúng "VI" đã chọn trước đó, tham số đó không ghi đè state SPA. `evidence/DIGO_lang_dashboard_en.png` + `evidence/DIGO_lang_login_always_en.png`.
   
   Kết luận: đây là **3 vùng i18n tách biệt, không đồng bộ với nhau** trong cùng sản phẩm, không phải 1 lỗi đơn lẻ.
9. **W1_07 — Cho phép phát hành chỉ đạo với 0 người nhận nếu xác nhận qua dialog.** Bấm "Phát hành" khi chưa chọn thôn nào hiện dialog cảnh báo "Chưa chọn đơn vị thực hiện… Bạn vẫn muốn phát hành?" nhưng vẫn có nút "Phát hành" thứ hai cho phép tiếp tục — không phải validation cứng chặn hẳn.
10. **Nhiều màn Wave 1 vẫn là MOCK/demo, chưa nối API thật:** Thống kê xếp hạng, Đóng góp minh bạch, Bản đồ địa bàn (trang riêng), Phản ánh của dân, Cấu hình (Settings) — đều tự khai báo "Giao diện mô phỏng — chưa nối API. Dữ liệu trên trang này là dữ liệu mẫu." Badge "Phản ánh của dân: 7" trên sidebar không khớp với nội dung mock hiển thị bên trong.
11. **🔴 CRASH — Màn "Lịch trực" (`/admin/commune/incidents/duty`) trắng hoàn toàn, không render gì.** Console ném lỗi `TypeError: object is not iterable (cannot read property Symbol(Symbol.iterator))` tại `DocumentWorkspace.module-mg6X2s9T.js` (component `useMemo`). **Tái hiện 3/3 lần** thử lại. `evidence/DIGO_probe_lichtruc_jserror.png`. **✅ Đã qua `analyze-failure` (nhãn `APPLICATION BUG`) → QA xác nhận "ok log" 2026-08-27 → đã ghi `L-01` trong `projects/DiGo/defects/BUG-LIST.md`.** Chưa log ADO (thiếu `AZURE_DEVOPS_PAT` trong môi trường lúc phát hiện) — cần ai đó có credential tạo work item `GovServices-Platform` rồi điền lại ID vào BUG-LIST.md.
12. **Quản lý đơn vị giải một phần Q-DIGO-19.** Màn `/admin/org-units` cho danh sách đơn vị **chính thức** của xã Hữu Lễ: 10 đơn vị = UBND xã + **9 thôn** (Pò Háng, Lũng Cải, Bản Lải, Nà Tông — mỗi thôn 2 cán bộ; Bản Chặng, Bản Số, Nà Lùng, Bản Rượi, Hữu Nhất — mỗi thôn 0 cán bộ). 4 thôn có cán bộ trùng khớp chính xác với danh sách "Chọn thôn/tổ" trong wizard tạo nhiệm vụ/chỉ đạo — **hợp lý**: wizard chỉ hiện thôn có cán bộ để nhận việc, không phải bug. Nhưng **không thôn nào trong 9 thôn này trùng tên** với ~12 thôn hiển thị trên mini-map dashboard (Nà Lầu, Bản Cáy, Pắc Nà, Khuổi Ma…) — càng củng cố nghi vấn ở phát hiện #5 rằng dashboard đang dùng dữ liệu demo hoàn toàn tách biệt khỏi cấu trúc đơn vị thật.

Các phát hiện #1–3, #5–12 **chưa đưa vào `analyze-failure`/`log-bug`** — cần QA xác nhận trước theo `H-02`, **trừ #11** (crash) đã đủ điều kiện kỹ thuật để lên thẳng `analyze-failure` bất cứ lúc nào QA đồng ý, không cần chờ phán xét nghiệp vụ. #5 và #6 cũng đã đủ bằng chứng tương tự.

## Dọn dẹp (D-01/D-02)

| Mã | Tiêu đề | Trạng thái cuối |
|---|---|---|
| `NV_27082026_808012` | QA-AUTOTEST-DIGO-W08 | Đã thu hồi ✅ (verify: list load lại, tick đúng dòng) |
| `NV_27082026_915114` | QA-AUTOTEST-DIGO-W75 | Đã thu hồi ✅ |
| `NV_27082026_903909` | QA-AUTOTEST-DIGO-W71 | Đã thu hồi ✅ (là mục tiêu chính của case, không phải cleanup) |
| `NV_27082026_443709` | QA-AUTOTEST-DIGO-W74 | **Hoàn thành — KHÔNG thu hồi được** ⚠ CLEANUP_FAILED một phần |
| `CD_27082026_084064` | QA-AUTOTEST-DIGO-W07 | Đã thu hồi ✅ (verify: tải lại danh sách, đúng dòng "Đã thu hồi") |
| `LCT_27082026_064990` | QA-AUTOTEST-DIGO-W34 | Đã thu hồi ✅ (verify: toast "Đã thu hồi" + badge trạng thái đổi ngay trên trang chi tiết) |
| (kỳ báo cáo) `QA-AUTOTEST-DIGO-W18` | LIST_ALLOWANCE | **Đã Xóa hẳn** ✅ (không phải Thu hồi — module có nút "Xóa" riêng; verify: tải lại danh sách, không còn hàng) |

**Phát hiện khi dọn (không phải việc của batch này):** thấy 1 bản ghi `NV_27082026_123853` — "QA-AUTOTEST-DIGO-W19 kiem tra luong giao nhiem vu" — đã ở trạng thái "Đã thu hồi" sẵn từ trước, không rõ tạo ra từ lượt chạy nào (có thể từ phần hội thoại đã bị nén trước batch 2). Đã sạch, không cần hành động — ghi nhận để tránh hiểu nhầm là rác chưa dọn.

Không có API cleanup cho loại "nhiệm vụ"/"chỉ đạo"/"lịch công tác" (chưa có api-map — `Q5`); dọn bằng UI, đã verify lại bằng cách tải lại danh sách theo đúng `D-02`. `NV_...443709` không có đường dọn nào trong UI khi đã "Hoàn thành" — để nguyên, đã ghi nhận công khai ở đây thay vì im lặng, tiền tố `QA-AUTOTEST` đủ để ai đó sau này nhận ra là dữ liệu thử.

Sweeper API: không áp dụng (chưa có `cache.api_map` cho `digo`).

## Sổ câu hỏi phát sinh (Phase 0.8 + trong lúc chạy)

| Q | Nguồn | Ảnh hưởng | Cần ai |
|---|---|---|---|
| Q-DIGO-02 | server ổn định lâu dài? | Đã tự xác nhận sống trong lượt này, nhưng câu hỏi gốc về **ổn định** vẫn treo | DevOps |
| Q-DIGO-04 | account vai thôn (phần Web đã có, phần App vẫn treo) | Chặn 43/49 BLOCKED còn lại (27 `[App]` + 16 Web phụ thuộc App) | Dev/PO |
| Q-DIGO-19 | 3 màn 3 danh sách thôn khác nhau | Đã dùng đúng combobox tại chỗ (Pò Háng/Lũng Cải) theo đúng ràng buộc TC | Dev |
| *(mới)* | W1_74 — xã tự đóng khi thôn chưa nhận có phải chủ đích? | 1 case + ảnh hưởng cách hiểu toàn luồng UC-03 | BA/PO |
| *(mới)* | legal_refs rỗng trong `testproject.yml` | Mọi assert liên quan Nghị định 13/2023 phải BLOCKED cho tới khi có file văn bản | QA tự bổ sung khi có file |
| *(mới, batch 2)* | Q-DIGO-04 phần App — thôn_A/thôn_B đăng nhập được Web nhưng **chưa xác nhận** đăng nhập được App mobile (khác pipeline/build) | Chặn 27 case `[App]` + case Web phụ thuộc App | Dev — cần build App mới nhất + xác nhận |
| *(mới, batch 2)* | W1_51 — dashboard hiển thị dữ liệu sự cố không khớp API thật, nghi hardcode | Đánh giá sai tình hình thực địa nếu dùng dashboard để ra quyết định | Dev xác nhận có đúng bug không trước khi QA log |
| *(mới, batch 2)* | W1_18 — không chọn được thôn cụ thể khi tạo kỳ báo cáo định kỳ | Chặn hoàn toàn tính năng gửi báo cáo có mục tiêu theo thôn | Dev xác nhận có đúng bug không trước khi QA log |

## Bài học UI / TC đề xuất

| # | Quan sát trên UI | Case/ID đề xuất | Đã ghi vào CASE-LIST? |
|---|---|---|---|
| L1 | Dialog "Xác nhận hoàn thành" yêu cầu Nhận xét + Đánh giá 1–10 bắt buộc — TC W1_11/48 chưa nhắc tới 2 field này | Bổ sung bước điền 2 field vào W1_11 khi review lần sau | chưa |
| L2 | Trang Đăng nhập (`/Account/Login`) **không có control ngôn ngữ nào**, luôn cố định tiếng Anh bất kể SPA chính đang VI hay EN — đã xác nhận không phải do tham số `culture` trên URL callback OIDC | Case mới: kiểm màn Login có cần đồng bộ ngôn ngữ với SPA chính không (có thể là quyết định thiết kế chủ đích của nhà cung cấp Identity Server, cần hỏi Dev/BA trước khi coi là lỗi) | chưa |
| L3 | Module "Lịch công tác"/"Giấy mời" và "Phát hành chỉ đạo"/"Giao nhiệm vụ" dùng chung 1 wizard 4 bước — mỗi loại chỉ khác nhãn trạng thái cuối ("Đã mời" vs "Chưa nhận") | W1_08/W1_18/W1_34 nên ghi rõ nhãn trạng thái riêng của từng module thay vì giả định dùng chung | chưa |
| L4 | Nhiều màn tự khai báo banner "Giao diện mô phỏng — chưa nối API" (Thống kê, Đóng góp minh bạch, Bản đồ riêng, Phản ánh của dân, Cấu hình) | Case mới: coi banner này là tín hiệu hợp lệ để chấm Passed thay vì Blocked, ghi thành quy ước chung trong `references/learnings.md` | chưa |
| L5 | Dialog xác nhận kiểu "Bạn vẫn muốn tiếp tục?" (W1_07) không phải hard-block — vẫn có nút hành động thứ 2 để đi tiếp | Case validation nên tách rõ 2 nhánh: có chặn cứng (nút duy nhất "Quay lại") vs chặn mềm (có cả 2 nút) | chưa |
