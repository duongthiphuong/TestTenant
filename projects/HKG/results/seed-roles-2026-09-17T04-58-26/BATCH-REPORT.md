# Seed roles + unblock BLOCKED — HKG

## Dấu vân tay
- URL: `https://hopkhonggiay.ddns.net`
- Prefix: `QA-AUTOTEST-ROLE-2026091704`
- Thời điểm: 2026-09-17T04:58:26.864Z
- Accounts: admin_A, chu_tri, thu_ky, thanh_vien, quan_ly, ho_tro

## Per-account seed
- **admin_A**: meeting `QA-AUTOTEST-ROLE-2026091704-admin_A-meeting` → PASS (Bản nháp) · mẫu phiếu: SKIP/FAIL ()
- **chu_tri**: meeting `QA-AUTOTEST-ROLE-2026091704-chu_tri-meeting` → PASS (Bản nháp) · mẫu phiếu: SKIP/FAIL (Không thấy nút Thêm mẫu phiếu)
- **thu_ky**: meeting `QA-AUTOTEST-ROLE-2026091704-thu_ky-meeting` → PASS (Bản nháp) · mẫu phiếu: SKIP/FAIL (Không thấy nút Thêm mẫu phiếu)
- **thanh_vien**: meeting `QA-AUTOTEST-ROLE-2026091704-thanh_vien-meeting` → FAIL Grid trống — không sao chép được (seed meetings trước) · mẫu phiếu: SKIP/FAIL (Không thấy nút Thêm mẫu phiếu)
- **quan_ly**: meeting `QA-AUTOTEST-ROLE-2026091704-quan_ly-meeting` → FAIL Không thấy nút Sao chép trên dòng nguồn · mẫu phiếu: SKIP/FAIL (Không thấy nút Thêm mẫu phiếu)
- **ho_tro**: meeting `QA-AUTOTEST-ROLE-2026091704-ho_tro-meeting` → FAIL Grid trống — không sao chép được (seed meetings trước) · mẫu phiếu: SKIP/FAIL (Không thấy nút Thêm mẫu phiếu)

## Document share / hết hạn (probe UI)
- **admin_A**: upload=true · shareUI=true · expiryUI=false
- **chu_tri**: upload=false · shareUI=false · expiryUI=false
- **thu_ky**: upload=false · shareUI=false · expiryUI=false
- **thanh_vien**: upload=false · shareUI=false · expiryUI=false
- **quan_ly**: upload=true · shareUI=true · expiryUI=false
- **ho_tro**: upload=false · shareUI=false · expiryUI=false

## Tạo user thiếu role (Q-HKG-01)
- Mở màn Người dùng: **true** · URL: `https://hopkhonggiay.ddns.net/Identity/Users`
- `nguoi_duyet_tl`: KHÔNG — Không thấy nút Thêm người dùng
- `nguoi_chuan_bi_tl`: KHÔNG — Không thấy nút Thêm người dùng
- `khach_moi`: KHÔNG — Không thấy nút Thêm người dùng
- `nguoi_uy_quyen`: KHÔNG — Không thấy nút Thêm người dùng
- `quan_tri_phien`: KHÔNG — Không thấy nút Thêm người dùng

## Recheck L-02 (Bắt đầu phiên)
```json
{
  "title": "QA-AUTOTEST-ROLE-2026091704-L02-recheck",
  "steps": [
    "created Bản nháp",
    "guiDuyet Chờ duyệt",
    "congBo Công bố clicked=Công bố"
  ],
  "create": {
    "found": true,
    "text": " QA-AUTOTEST-ROLE-2026091704-L02-recheck Sync daily 18:23 03/09/2026 22:23 03/10/2026 Phòng họp Ban Thường vụ (Phòng 101) Bản nháp ",
    "badge": "Bản nháp"
  },
  "afterGui": {
    "found": true,
    "text": " QA-AUTOTEST-ROLE-2026091704-L02-recheck Sync daily 18:23 03/09/2026 22:23 03/10/2026 Phòng họp Ban Thường vụ (Phòng 101) Chờ duyệt ",
    "badge": "Chờ duyệt"
  },
  "afterPub": {
    "clicked": "Công bố",
    "found": true,
    "text": " QA-AUTOTEST-ROLE-2026091704-L02-recheck Sync daily 18:23 03/09/2026 22:23 03/10/2026 Phòng họp Ban Thường vụ (Phòng 101) Công bố ",
    "badge": "Công bố"
  },
  "badgeBeforeStart": "Công bố",
  "foundForChuTri": true,
  "joined": null,
  "startClicked": null,
  "bodyAfter": "Trang chủ Phiên họp Quản lý phiên họp Quản lý lịch họp cá nhân Phiếu biểu quyết Tải ứng dụng Quản lý lịch Quản lý lịch cá nhân Theo dõi và quản lý các cuộc họp cá nhân được mời tham dự hoặc nhận ủy quyền CHÚ THÍCH: Tham gia Chưa phản hồi Vắng mặt Được ủy quyền 13 - 19 Tháng 9 2026 Hôm nay ngày Tuần tháng Năm Chương trình nghị sự QA-AUTOTEST-SEED-2026091606-published 18:23 - 22:23 QA-AUTOTEST-SEED-2026091605-published 18:23 - 22:23 QA_QC2 18:23 - 22:23 QA-AUTOTEST-ROLE-2026091704-L02-recheck 18:2",
  "start": {
    "ok": false,
    "toastFail": false,
    "hasDangDienRa": false
  }
}
```

## Ma trận role (menu)
| Alias | Admin menus | Ballot | DocLib | Sees own meeting |
|---|---|---|---|---|
| admin_A | true | true | true | true |
| chu_tri | true | true | false | true |
| thu_ky | true | true | false | true |
| thanh_vien | true | true | false | false |
| quan_ly | true | true | true | false |
| ho_tro | true | true | false | false |

## Case đề xuất (chưa gen Excel — chờ QA nếu cần vào bộ chính)
- `HKG_PROP_SHARE_01` [Web] Thư viện — Chia sẻ tài liệu cá nhân cho user khác — Chạy exploratory trong batch này; gen vào Excel khi QA duyệt
- `HKG_PROP_EXPIRY_01` [Web] Thư viện — Tài liệu hết hạn / sắp hết hạn badge — Figma có badge Đã hết hạn · Sắp hết hạn · Chưa đến hạn
- `HKG_PROP_ROLE_01` [Web] Ma trận menu theo role (admin vs chu_tri vs thanh_vien…) — Assert từ roleMatrix trong báo cáo này

## Cleanup: {"deleted":8,"prefix":"QA-AUTOTEST-ROLE-2026091704"}

Evidence: `projects\HKG\results\seed-roles-2026-09-17T04-58-26`