# Lỗi còn tồn tại — DiGo

Môi trường: `https://digital-gov.ddns.net/` — **có dữ liệu thật** (`D-03`); tenant **Xã Hữu Lễ**.
ADO: **GovServices-Platform** / GovServices-Platform Team (`D-06`) — chưa log ADO (thiếu
`AZURE_DEVOPS_PAT`/`AZURE_DEVOPS_ORG` trong môi trường lúc phát hiện).
Kiểm lần cuối: **2026-08-27** · Nguồn: `results/digo/20260827-131509/BATCH-REPORT.md`

> File này **chỉ chứa lỗi hiện còn**. Lỗi đã vá → xoá khỏi đây. Đây là **sổ gốc** (`H-04`);
> Ghi file này **trước**, log tracker sau. Trạng thái hai bên lệch nhau thì file này đúng.

---

### L-01 · Màn "Lịch trực" crash trắng hoàn toàn khi mở — **CAO**

**Tái hiện:** Đăng nhập `admin_A` (vai xã, tenant Xã Hữu Lễ) → menu **Báo cáo hiện trường → Lịch
trực** (hoặc dán thẳng URL `/admin/commune/incidents/duty`). Tái hiện **3/3 lần** thử lại (qua
click menu và qua điều hướng URL trực tiếp), lỗi y hệt cả ba lần — không phải Flaky.

**Mong đợi:** Màn mở được, hiển thị nội dung (tiêu chuẩn tối thiểu áp dụng cho mọi màn trong hệ
thống: không trắng, không lỗi hệ thống).

**Thực tế:** Màn **trắng hoàn toàn**, DOM rỗng. Console ném lỗi runtime của chính sản phẩm:
```
TypeError: object is not iterable (cannot read property Symbol(Symbol.iterator))
    at .../assets/index-CpAnUHv6.js:330:64421
    at Object.Es [as useMemo] (.../DocumentWorkspace.module-mg6X2s9T.js:8:56374)
```
Lỗi xảy ra trong component `DocumentWorkspace` (React `useMemo`) — thuộc bundle JS của sản phẩm,
không phải do thao tác/script kiểm thử.

**Case:** phát hiện qua quét exploratory ngoài phạm vi 76 TC chính thức (không gắn `DIGO_W1_xx`)
· **Chạy lại:** mở URL `/admin/commune/incidents/duty` bằng tài khoản vai xã bất kỳ.

**Bằng chứng:** `results/digo/20260827-131509/evidence/DIGO_probe_lichtruc_jserror.png` (màn
trắng) + console log (không commit — evidence gitignore).

**ADO:** chưa log — thiếu credential lúc phát hiện. Cần tạo work item `GovServices-Platform` /
`GovServices-Platform Team` khi có `AZURE_DEVOPS_PAT`.

> Link ADO khi tạo xong: dạng `/_sprints/taskboard/GovServices-Platform%20Team/<iteration>?workitem=<id>`
> — không dùng `/_workitems/edit`.

---
