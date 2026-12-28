# Template Bug Azure DevOps

Dùng khi Phase 4 tạo work item loại Bug. Title và description **tiếng Việt UTF-8 có dấu**.

## Nguyên tắc title + mô tả (QA HKG chốt 27/11/2026)

1. **Title:** `[Chức năng hoặc Module] hành vi sai ngắn`. **Bắt buộc** có module/chức năng trong ngoặc vuông (vd `[Quản lý phiên họp]`, `[Nhóm tổng hợp]`, `[Đơn vị]`). **Không** chỉ `[BUG] …` không có module. **Không** dùng mã test làm tiêu đề.
2. **Actual:** Người dùng thao tác gì, hệ thống phản hồi thế nào (ngôn ngữ nghiệp vụ).
3. **Expected:** Hệ thống cần hoạt động thế nào.
4. **Technical Evidence:** API, payload, response, log automation, path evidence — **để riêng**, không trộn vào mô tả nghiệp vụ.

## Title

```
[Quản lý phiên họp] Không hiển thị danh sách đối tượng khi mở tìm kiếm nâng cao tại Thành phần tham gia
[Nhóm tổng hợp] Lưu tạo nhóm khi chưa thêm thành viên báo thành công nhưng không thấy trên danh sách
```

**Không** dùng:
- Chỉ `[BUG] …` mà thiếu tên chức năng/module
- `Test failed` / `Playwright timeout` / `Automation error`
- Mã TC làm tiêu đề (`HKG_MOI_14 …`)
- Jargon API trong title (`NewAttendees=[]`)

## Description (HTML)

```
Environment: Staging
Project: {HKG|…}
Chức năng: {module → màn / luồng (hoặc "Nhiều màn hình" nếu QA yêu cầu gom từ Phase 1.5)}

Các màn hình bị ảnh hưởng (bắt buộc khi gom nhiều màn cùng lỗi):
- {Màn 1} ({URL/đường dẫn}): {ghi chú ngắn nếu có}
- {Màn 2} ({URL/đường dẫn}): {ghi chú ngắn nếu có}

Các bước tái hiện:
1. …
2. …

Kết quả thực tế:
{actual — nghiệp vụ}

Kết quả mong muốn:
{expected — nghiệp vụ}

---
Technical Evidence (không trộn mô tả nghiệp vụ)
- Test case: {testId}
- Automation: {PASS|FAIL|Manual} – {batch/ngày}
- Evidence: {path RESULT / ảnh / note}
- (tuỳ chọn) API / payload / HTTP — chỉ ở đây
- (lỗi responsive) Thiết bị · Viewport · Zoom · OS Scaling · Browser · Orientation · ảnh chụp
```

## Trường ADO

| Field | Giá trị |
|---|---|
| System.Title | `[BUG] …` theo nguyên tắc 1 |
| System.Description | template trên |
| System.IterationPath | đề xuất theo `ado-sprints.yml` — QA xác nhận |
| System.AreaPath | `areaPath` trong `bug-routing.yml` |
| Severity / Priority / AssignedTo | **Không set lúc tạo** — QA chỉnh trên app |

**Không** đưa PAT, password, cookie, email thật vào description.
