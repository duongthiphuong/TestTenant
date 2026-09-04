# APK MuMu — HKG · 2026-09-04

> Checklist presence (`CHECKLIST-APK-20260825.md` · `D-07`) — **chưa săn lỗi UI**.
> Evidence: thư mục này · ADB MuMu `emulator-5554` · package `com.qc.vpso.ecabinet` · versionName `1.0.0` · versionCode `1`

| | |
|---|---|
| Target backend (app) | quan sát UI — user `admin` đã login sẵn trên MuMu |
| Tài khoản (alias) | `admin_A` (session sẵn trên máy) |
| Máy | MuMu · model SM-A235F · Android 15 · landscape 1600×900 (input) |

---

## Checklist nhanh

| # | Hạng mục | ★ | Kết quả | Evidence |
|---|---|---|---|---|
| A1 | Cài APK | ★ | **OK** — package đã cài | `pm path com.qc.vpso.ecabinet` |
| A2 | Màn đăng nhập | ★ | **OK** | `A2-ui.xml` · splash `A2-login-screen.png` |
| A3 | Đăng nhập vào app | ★ | **OK** (session sẵn `admin`) | `now.png` · home |
| B1 | Trang chủ có phiên | ★ | **OK** — thấy `QA_QC2` · Công bố | `now.png` / `H1.png` |
| B2 | Mở chi tiết phiên | ★ | **OK** — modal → Chi tiết | `C-modal.png` · `C-detail.png` |
| B3 | Đổi Tháng/Tuần/Ngày | | **OK** — tab lịch có | `nav-phienhop.png` |
| B4 | Tab Cá nhân / Thông báo / … | | **OK** — bottom nav | `nav-*.png` |
| C1–C6 | Điểm danh / diễn biến / phát biểu trong phòng | ★ | **N/A / chưa vào phòng** — nút **Tham gia phiên họp** bấm không vào room (phiên badge **Công bố**; counter home «Đang diễn ra: 1» lệch badge) | `I-tap*.png` |
| C7 | Tài liệu — danh sách | ★ | **OK màn** — empty «Không có tài liệu» | `F-tailieu.png` |
| C8 | Tài liệu — mở file | ★ | **N/A** — không có file trên fixture | |
| C10 | Ghi chú | ★ | **Chưa tới** — chưa vào phòng / chưa thấy entry ghi chú ngoài chi tiết | |
| D | Phiếu biểu quyết | | **OK màn** — empty «Không có phiếu…» | `F-phieu.png` |
| — | Xác nhận tham gia | | **OK** — toast «Đã xác nhận tham gia» · badge → Tham gia | `F-xacnhan.png` |
| — | Ủy quyền thay mặt | | **OK màn** mở được | `G-join-room.png` |
| — | Báo vắng | | **OK màn** form lý do | `J-notify.png` (nhầm mở từ nút Báo vắng) |
| — | Thư viện | | **OK** — cá nhân / dùng chung | `nav-thuvien.png` |
| — | Hồ sơ cá nhân | | **OK** | `nav-canhan.png` |

---

## Ghi chú quan sát (không chấm bug trong lượt checklist)

1. Home counter **Đang diễn ra: 1** trong khi card `QA_QC2` badge **Công bố** — lệch trạng thái.
2. **Thời gian kết thúc** trên chi tiết: `15:23 ngày 03/10/2026` (tháng 10) trong khi bắt đầu `03/09/2026` — cần đối chiếu web/spec.
3. Nút **Tham gia phiên họp** trên mobile với phiên Công bố: bấm không vào phòng (khác web có `?join=1`). Có thể phụ thuộc L-02 / trạng thái Đang diễn ra — **chưa đủ căn cứ Application Bug** trong lượt này.
4. Case `HKG_REG_048/076/128/180` batch `run-all-real` ghi «chưa có APK» là **sai môi trường lúc đó** — APK đã có trên MuMu hôm nay; cần re-run mobile / đánh dấu Environment Issue cũ.

Cleanup: không tạo `QA-AUTOTEST` mới trên app trong lượt này.
