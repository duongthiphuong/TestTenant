# Phân quyền / Role & Permission — độ sâu bắt buộc (AUTHZ)

> Áp dụng khi module có **ma trận quyền** (Role/Department × chức năng), hoặc khi user yêu cầu case
> "Role & Permission", "phân quyền", "RBAC". Sinh từ **feedback QA Lead 2026-09-20** sau khi bộ case
> Role×Module v1 bị đánh giá thiếu chiều sâu bảo mật (xem `lessons-from-client-bugs.md` L-13..L-15).
> Đọc ở **P0** (preflight) và **P3** (ma trận). `technique-map.md` dòng `PERM-*` trỏ về đây.

## 0. Preflight — đo sản phẩm TRƯỚC khi viết case (L-14)

1. **Mô hình quyền trong spec có thể khác sản phẩm** (Academy: spec nói "1 trục Role, 13 Role seed"; sản phẩm
   chạy theo *Department* nhiều giá trị + Role 6 giá trị). Đăng nhập thật từng tài khoản, ghi: menu sidebar,
   mở từng route, có nút Add hay không, thông báo từ chối nguyên văn. Việc này rẻ hơn viết lại cả bộ case.
2. **Điều quan sát được ≠ yêu cầu.** Ghi nguồn từng assertion bằng `Source Type`:
   `FSD` (bảng/mục spec) · `BR` (business rule) · `EC` (edge case) · `Q&A/Decision` (đã chốt) ·
   `Observed` (thấy trên UI, **chưa BA xác nhận** — không bao giờ dùng làm căn cứ chấm Fail một mình).
   Lệch giữa spec và UI → case "Spec mismatch" ghi cả hai vế, chờ BA.
3. Ô mơ hồ trong bảng quyền (`No Yes`, `Edit remove`, cột Role không tồn tại, hai mục nói ngược nhau) →
   **không sinh case**, đưa vào Q&A (`Status=Pending`, có `Impacted TC`).
4. Cần **tài khoản thật cho từng Role/Department** + seed dữ liệu cố định (mọi trạng thái cần thiết:
   Active/Completed/Cancelled, Pending/In-Progress/Completed, lot Open/Closed…). Thiếu tài khoản → Blocked,
   không thay bằng role khác.

## 1. Ba lớp enforcement — mỗi quyền quan trọng phải có đủ

| Lớp | Cần kiểm |
|---|---|
| **UI** | menu/tab/nút hiển thị · ẩn · disabled · row action |
| **Route** | dán thẳng URL List / Detail / Create / Edit / Import / Export (không qua sidebar); chưa đăng nhập |
| **API** | GET / POST / PUT / PATCH / DELETE / Bulk / Import / Export bằng phiên của tài khoản không quyền **và** chỉ-đọc |

**UI ẩn/disabled không phải là bảo mật.** Phải có case gỡ `disabled`/hiện nút bằng DevTools và case phát lại
request (Copy as fetch từ phiên Admin) bằng phiên tài khoản thử → server phải 401/403, dữ liệu không đổi.
Chưa có tài liệu API → ghi "endpoint lấy từ DevTools", **cấm bịa đường dẫn**.

## 2. Cách viết case ma trận: atomic + data-driven, không nhân bản

- **1 step = 1 hành động = 1 Expected riêng** (Read / Create / Edit / Delete / Import / Bulk / Export-Print).
  Cấm gộp "Full access gồm View/Create/Edit/Delete…" vào một Expected, cấm 1 case quét hàng chục tab —
  fail phải chỉ ra đúng hành động.
- Tab/nhóm chức năng **cùng mức quyền** đi chung một case (tab đại diện + "lặp lại, ghi tab lỗi vào Bug").
- Nhiều vai **cùng hành vi** → 1 case "tương đương" có step theo tài khoản, không 1 case/vai. Role khác hành vi
  mới có case riêng. **Không tăng số case bằng Role × Module** — tăng chiều sâu (các lớp bên dưới) thay vào đó.
- Admin: 1 case "mở mọi menu + 1 hành động ghi"; không nhân bản Admin cho từng module.

## 3. Các chiều sâu phải xét (mỗi chiều: có case hoặc ghi "không áp dụng/Pending BA")

- **Object-level / IDOR** — Được với A nhưng không với B: View/Edit/Delete B bằng URL/API. Trong hệ không có
  scope theo object, dùng **status/thuộc tính làm ranh giới object** (Project Active vs Completed, Weld Pending vs
  In-Progress, lot Closed, turnover finalised) + **ID enumeration** (id±1 ở module không quyền: cùng mã lỗi cho
  id có/không tồn tại). Spec không nêu scope theo Project/Company → hỏi BA, không tự dựng.
- **Data scope** — user chỉ thấy dữ liệu đúng phạm vi: list, detail, search, filter, autocomplete/dropdown,
  phân trang, **tổng số dòng/count**, sort/size qua API, export, print, **tab nhúng** trong module khác
  (vd. tab RFI trong Project).
- **Session & đổi quyền** — đổi Role/Department khi đang login; revoke Role; deactivate user; refresh, tab mới,
  Back/Forward, token cũ sau logout/hạ quyền, sửa localStorage/cookie giả role, 2 phiên cùng tài khoản.
  Kỳ vọng: **backend kiểm quyền mỗi request**, không tin UI state/cache/token cũ. Thời hạn hiệu lực chưa
  có trong spec → Q&A, không tự chốt.
- **Status-based & race** — mỗi status hợp lệ của từng module × hành động (UI **và** API). Race: A mở dialog
  Delete/Save trong khi B đổi status/đóng lot/xoá bản ghi → backend **re-check** status + quyền.
- **Lifecycle User/Role/Department** — tạo user → gán → đăng nhập → quyền đúng end-to-end; đổi / bỏ từng
  Role-Department; inactive; **tự nâng quyền** (UI Profile, bỏ disabled, API tự sửa Role, sửa Role người khác
  bằng tài khoản thường); user thiếu Role/Department; Admin tự xoá/hạ quyền/Admin cuối.
- **Multi-Department / multi-Role** — Full+View, Edit+View, Full+Denied, View+Denied. **Không suy luận rule gộp**
  (union / cao nhất / ưu tiên): case chỉ *ghi nhận hành vi thực tế*, để "Not test — Pending BA" tới khi rule
  được xác nhận.
- **Bulk** — 1 record, nhiều record, Select-all trang hiện tại, Select-all qua các trang (nếu UI có), lô lẫn record
  hợp lệ/không hợp lệ (phát lại API với id không đủ điều kiện), lô lẫn record được phép/không được phép.
  All-or-nothing hay bỏ record sai = hỏi BA; nhưng record sai **không bao giờ** được xử lý.
- **Import / Export / Print** — hợp lệ, sai định dạng, trùng khoá, thiếu field bắt buộc, sai kiểu, quá dung
  lượng, lỗi từng phần (partial failure); không quyền → UI, URL, API đều chặn; export/print **không chứa dữ liệu
  ngoài scope**, đúng filter, đúng số dòng, cột ẩn. *Lưu ý môi trường:* import ≥10k dòng làm sập staging —
  case "quá lớn" dùng file lớn về dung lượng, ít dòng, và chỉ chạy sau khi có ngưỡng từ BA.
- **Cross-module security regression** — mã lỗi đúng (401 chưa đăng nhập / 403 không quyền; 404 nếu BA chốt ẩn
  sự tồn tại), body lỗi không lộ count/filter/metadata/stack trace, refresh/Back/Forward không bypass, **logout
  rồi Back** (bfcache/offline) không xem lại dữ liệu bảo vệ, `callbackUrl` không open-redirect.

## 4. Dữ liệu, dọn dẹp, độc lập

- Mọi case Create/Edit/Import/Bulk có **Test Data + Pre-condition + Post-condition/Cleanup** ghi rõ; cleanup chạy
  **cả khi case FAIL**. Tiền tố dữ liệu thử cố định (vd. `QA-RBAC-`).
- Seed cố định (dựng 1 lần, không xoá) tách khỏi dữ liệu do case tạo. Entity không xoá được (Project/ISO/Spool) →
  cleanup bằng đổi Fab Status/Hold và ghi nhật ký dữ liệu bẩn; **tránh tạo mới** khi có thể dùng seed.
- Case race/2-phiên: ghi rõ phiên A/B, thứ tự thao tác.

## 5. Khuôn case (cột Excel / frontmatter)

TC ID · Objective · Requirement/Spec Reference · **Source Type** · Route/Endpoint (route hoặc "lấy từ DevTools") ·
Pre-condition · Test Data · Steps · **Expected theo từng step** (đánh `S1..Sn` khớp Steps) · Post-condition/Cleanup ·
Priority · Type/Category · (Result, Bug) · Thay đổi so với bản trước (khi refactor).

## 6. Priority theo rủi ro — cấm để toàn bộ High

- **Critical**: truy cập dữ liệu trái quyền (đọc), sửa/xoá trái quyền, **tự nâng quyền**, export dữ liệu hạn chế,
  bypass bằng API/route/token cũ, IDOR, race làm hỏng dữ liệu.
- **High**: hành động bị chặn đúng ma trận (negative) ở UI, session/đổi quyền, spec mismatch quan sát.
- **Medium**: hành động được phép chạy đúng (happy path ma trận), tương đương/hồi quy.
- **Low**: chỉ trình bày UI (thứ tự/hiển thị menu, thông báo cosmetics).

## 7. Q&A và traceability

- Q&A có cột **Status** (`Confirmed | Pending | Rejected | Superseded`) và **Impacted TC** (sinh tự động từ tham chiếu
  trong case). Câu trả lời từ quan sát UI ghi rõ "OBSERVED — chưa BA xác nhận", Status vẫn `Pending`.
- Ghi chú rõ trong case: chỗ nào là FSD, BR, EC, Q&A/Decision, Observed.

## 8. Khi refactor bộ case cũ

Giữ case coverage tốt, **không viết lại toàn bộ**; mỗi case ghi "giữ / refactor từ <ID cũ> / mới". Báo cáo cuối gồm:
case đã sửa · case mới · case merge/remove + lý do · coverage gap đã xử lý · Business Rule còn Pending ·
**tổng số case trước/sau**.

## 9. Chạy case API bằng HTTP khi trình duyệt không khả dụng (bài học run 2026-09-21)

- Đăng nhập thật bằng HTTP (NextAuth: `GET /api/auth/csrf` → `POST /api/auth/callback/credentials`, giữ cookie), gọi thẳng API.
  Cần **User-Agent trình duyệt** (UA mặc định của thư viện bị chặn). Endpoint lấy từ bundle JS (`/_next/static/**/*.js`) hoặc DevTools;
  Academy = tRPC `/api/trpc/<resource>.<proc>` (raList, raGetById, create, update, delete…).
- **Probe an toàn nhưng phải HỢP LỆ**: payload rỗng / thiếu field cho `400 BAD_REQUEST` **trước** bước phân quyền → kết quả không kết luận được.
  Muốn biết authz: gửi payload qua validation nhưng trỏ **bản ghi/dự án không tồn tại** (`update`, `delete`), hoặc `create` với dự án không
  tồn tại. Tài khoản có quyền → 404/400 nghiệp vụ (qua authz); không quyền → 403. Luôn có **tài khoản đối chứng có quyền** để thấy khác biệt.
- Chưa đăng nhập → kỳ vọng 401; không quyền → 403 (kiểm cả GET và POST). Xoá thật chỉ khi bản ghi do case tạo.
- Ghi rõ trong kết quả: bước nào chạy bằng API hôm nay, bước nào dựa bằng chứng UI ngày trước, bước nào chưa chạy.
