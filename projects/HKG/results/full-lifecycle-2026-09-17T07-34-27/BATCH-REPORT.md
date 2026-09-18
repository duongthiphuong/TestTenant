# Full lifecycle — HKG phiên họp

- URL: `https://hopkhonggiay.ddns.net`
- Phiên: `QA-AUTOTEST-FULL-2026091707-life`
- Thời điểm: 2026-09-17T07:34:27.730Z
- Accounts: admin_A, chu_tri, ho_tro, thu_ky, thanh_vien, quan_ly, nguoi_duyet_tl, nguoi_uy_quyen

## Phases
- **01-create-draft**: OK — Bản nháp
- **02-enrich-form**: FAIL — locator.click: Element is not visible
Call log:
  - waiting for locator('.modal.show, .modal-dialog').last().locator('textarea').first()
    - locator resolved to <textarea tabindex="-1" class="e-clip
- **03-gui-duyet**: OK — Chờ duyệt
- **04-cong-bo**: OK — Công bố
- **05-participant-actions**: OK — [{"alias":"thanh_vien","action":"xac_nhan","clicked":"Xác nhận tham gia","ok":true,"body":"Trang chủ Phiên họp Quản lý phiên họp Quản lý lịch họp cá nhân Phiếu 
- **06-start-join**: WARN — ""
- **07-in-room-explore**: OK — ""
- **08-voting**: WARN — votes=4; %thô=[]; Đồng ý=null Không=null · chưa parse được % — xem shot vote-result
- **09-cleanup**: OK — ""

## UI clicks (mẫu)
- [edit-modal] Thêm nội dung
- [edit-modal] Thêm phiếu lấy ý kiến
- [in-room] Tài liệu cá nhân
- [in-room] Phiếu lấy ý kiến
- [in-room] Thành phần tham dự

## Votes
- chu_tri: ?
- thanh_vien: ?
- thu_ky: ?
- ho_tro: ?

## Blockers: VOTE_PERCENT_UI
## Cleanup: {"skipped":true}

Evidence: `C:/Users/PCTEST/Downloads/TestTenant/projects/HKG/results/full-lifecycle-2026-09-17T07-34-27`