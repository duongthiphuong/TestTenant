# Case đề xuất — Share TL · Hết hạn · Phân role (HKG)

Nguồn: seed 2026-09-17 (`seed-roles-*.js`) · **chưa** gen vào Excel chính — chờ QA nếu muốn vào bộ `testcase_HKG_shared_*`.

| ID | Tên | Ưu tiên | Căn cứ UI đã thấy |
|---|---|---|---|
| `HKG_PROP_SHARE_01` | [Web] Toolbar «Chia sẻ tài liệu» — chọn file → modal người nhận | High | `#file_tb_sharedocument` · admin/quan_ly |
| `HKG_PROP_SHARE_02` | [Web] Chia sẻ TL cá nhân → người nhận thấy file | High | Cần acc nhận có quyền DocLib (xem ma trận dưới) |
| `HKG_PROP_SHARE_03` | [Web] «Đưa vào thư viện dùng chung» theo role | Medium | Toolbar cùng màn |
| `HKG_PROP_EXPIRY_01` | [Web] Badge/field hết hạn TL (Figma: Đã/Sắp/Chưa đến hạn) | Medium | **Chưa thấy** trên modal share 2026-09-17 → có thể BLOCKED SPEC hoặc nằm form khác |
| `HKG_PROP_ROLE_DOCLIB` | [Web] Ma trận quyền Thư viện tài liệu | High | Đo được: admin/quan_ly OK · chu_tri/thanh_vien/ho_tro **AccessDenied** |
| `HKG_PROP_ROLE_MENU` | [Web] Menu Quản trị / Users chỉ admin | Medium | Probe menus pass1 |
| `HKG_PROP_ROLE_MEETING` | [Web] Acc yếu không Sao chép được → admin tạo + mời | High | thanh_vien/ho_tro grid trống; quan_ly không nút Sao chép |
| `HKG_PROP_BALLOT_OWN` | [Web] Tạo mẫu phiếu riêng (`/votings` Thêm mới) | Medium | Pass3: tạo OK với admin |
| `HKG_PROP_USER_CREATE` | [Web] Admin «Người dùng mới» + Vai trò + login | High | Pass3: `QA_duyetTL` · `QA_uyquyen` tạo + login OK |

## Ma trận DocLib (đo 2026-09-17)

| Alias | `/DocumentLibrary` |
|---|---|
| admin_A | OK |
| quan_ly | OK |
| chu_tri | DENIED |
| thanh_vien | DENIED |
| ho_tro | DENIED |

## Unblock L-02

`QA_QC2` quan sát **Đang diễn ra** + vào màn Diễn biến/Điểm danh/Kết thúc phiên được (pass3 + sm08-join 2026-09-17).  
→ **Không còn lý do NOTE-BLOCK 70 case chỉ vì L-02 lịch sử** — cần chạy lại batch **bỏ** auto-block L-02 (hoặc chỉ block khi toast «Bắt đầu thất bại» thật sự).

L-01 (duyệt TL Quản trị) vẫn mở — không tự bypass bằng data.
