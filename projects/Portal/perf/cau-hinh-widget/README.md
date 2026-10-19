# Bộ Load Test: Cấu hình Giao diện & Chỉnh sửa Widget (k6)

Thư mục: `projects/Portal/perf/cau-hinh-widget/`  
Tenant mục tiêu: **`https://qc-test.qchub.vn`** (Môi trường Staging / Test Performance)

---

## 1. Tổng quan hai luồng kiểm thử cấu hình giao diện

Hệ thống Portal cung cấp 2 cơ chế chỉnh sửa giao diện riêng biệt:

1. **Chỉnh sửa Widget trực tiếp trên Trang chủ (Flow Widget):**
   - Kích hoạt qua `/?flowEdit=1`
   - Lấy Snapshot layout: `GET /api/portal-flow-widget/snapshot?pageId=4etp00001homepage0000001`
   - Bấm Save nháp: `POST /api/portal-flow-widget/snapshot` (`publish: false`)
   - Bấm Save hẳn (Phát hành): `POST /api/portal-flow-widget/snapshot` (`publish: true`)
   - Hoàn nguyên (Rollback): `POST /api/portal-flow-widget/snapshot/discard-draft`

2. **Cấu hình giao diện trong Admin (Admin SiteLayout):**
   - URL: `/Admin/EducationTrainingPortal/Pages/SiteLayout`
   - Cấu hình các thông số toàn cổng: Tên cơ quan chủ quản, tiêu đề cổng, màu sắc chủ đạo (`PrimaryColor`), hiển thị ô tìm kiếm (`ShowHeaderSearch`), tin nổi bật (`Ticker`), liên kết header/footer.
   - Thao tác: GET lấy form + Anti-forgery Token -> POST cập nhật form -> Tự động khôi phục dữ liệu ban đầu để bảo vệ dữ liệu môi trường.

---

## 2. Cấu trúc thư mục

```
projects/Portal/perf/cau-hinh-widget/
├── script/
│   ├── config-widget.js            # Script đo tải sửa widget trên trang chủ & bấm Save (draft/publish)
│   ├── cleanup-widget.js           # Script xóa bản nháp test (discard-draft) và hoàn nguyên trang chủ
│   └── config-admin-sitelayout.js  # Script đo tải cấu hình giao diện SiteLayout trong trang Admin
└── README.md
```

---

## 3. Các biến môi trường hỗ trợ

| Tên biến | Bắt buộc | Mặc định | Ý nghĩa |
|---|:---:|---|---|
| `QC_USER` | **Có** | `quantriqc` | Tên đăng nhập tài khoản quản trị |
| `QC_PASS` | **Có** | — | Mật khẩu tài khoản quản trị |
| `TARGET_URL` / `BASE_URL` | Không | `https://qc-test.qchub.vn` | Domain mục tiêu kiểm thử |
| `SAVE_ACTION` | Không | `draft` | Cho `config-widget.js`: `draft` (Lưu nháp) hoặc `publish` (Lưu hẳn) |
| `TEST_MODE` | Không | `smoke` | `smoke` (1 VU, 1 iter) hoặc `load` (ramp-up CCU) |
| `TARGET_CCU` | Không | `300` | Mức tải CCU tối đa khi chạy ở chế độ `load` |
| `HOLD_DURATION` | Không | `5m` | Thời gian duy trì mức tải đỉnh |

---

## 4. Hướng dẫn thực thi

### Kịch bản A: Cấu hình giao diện trong Admin (`config-admin-sitelayout.js`)

#### 1. Chạy Smoke Test (1 VU, đã nghiệm thu 100% PASS)
```powershell
& "C:\Program Files\k6\k6.exe" run `
  -e QC_USER=quantriqc `
  -e QC_PASS="Qc@06#286" `
  projects/Portal/perf/cau-hinh-widget/script/config-admin-sitelayout.js
```

#### 2. Chạy Đo Tải 300 CCU Đồng Thời (Load Test Mode)
Mô phỏng ramp-up lên 300 CCU cùng truy cập và lưu cấu hình giao diện trong 5 phút:
```powershell
& "C:\Program Files\k6\k6.exe" run `
  -e QC_USER=quantriqc `
  -e QC_PASS="Qc@06#286" `
  -e TEST_MODE=load `
  -e TARGET_CCU=300 `
  -e HOLD_DURATION=5m `
  projects/Portal/perf/cau-hinh-widget/script/config-admin-sitelayout.js
```
*(Kịch bản tự động sao lưu giá trị cũ trước khi sửa và revert lại ngay sau khi hoàn thành, tuân thủ nghiêm ngặt Data Integrity D-01/D-02).*

---

### Kịch bản B: Chỉnh sửa Widget trên Trang chủ (`config-widget.js`)

#### 1. Chạy Smoke Test
```powershell
& "C:\Program Files\k6\k6.exe" run `
  -e QC_USER=quantriqc `
  -e QC_PASS="Qc@06#286" `
  projects/Portal/perf/cau-hinh-widget/script/config-widget.js
```

#### 2. Chạy Đo Tải 300 CCU Đồng Thời (Load Test Mode)
Mô phỏng 300 CCU cùng thao tác sửa widget và bấm Save đồng thời trong 5 phút:
```powershell
& "C:\Program Files\k6\k6.exe" run `
  -e QC_USER=quantriqc `
  -e QC_PASS="Qc@06#286" `
  -e TEST_MODE=load `
  -e TARGET_CCU=300 `
  -e HOLD_DURATION=5m `
  projects/Portal/perf/cau-hinh-widget/script/config-widget.js
```
*(Nếu muốn đo tải hành vi bấm "Phát hành / Lưu hẳn", truyền thêm `-e SAVE_ACTION=publish`)*.

#### 3. Dọn dẹp bản nháp & Hoàn nguyên trang chủ (Cleanup)
```powershell
& "C:\Program Files\k6\k6.exe" run `
  -e QC_USER=quantriqc `
  -e QC_PASS="Qc@06#286" `
  projects/Portal/perf/cau-hinh-widget/script/cleanup-widget.js
```
