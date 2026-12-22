# Triage FAIL → đề xuất log bug — 2026-12-16

> Cổng `H-02`: **chưa tạo ticket ADO**. QA chọn số rồi mới ghi `BUG-LIST` + log Portal.
> SmartAttend `adoProject` trong routing vẫn `FILL_ME` — log ADO board **Portal** (như #9286) nếu QA xác nhận.

---

## Đã có trên sổ / ADO

| Mã | Nội dung | Trạng thái |
|----|----------|------------|
| **SA-001** / ADO **#9286** | Ngày nghỉ không lưu — 403 (QA: hay gặp khi **Toàn Sở**) | Đã log. Recheck `admin_A` 16/12: Toàn Sở **lưu được** — cần xác nhận còn lỗi không |

---

## Đề xuất log mới (chờ duyệt)

### #1 · Nhân viên — GET `next-code` 403 khi mở Thêm / thiếu scope trường
- **Nhãn đề xuất:** Application Bug (phân quyền / silent API)
- **Bằng chứng:** crawl `menu-crawl-2026-12-16T07-39-45` — `403 GET …/api/app/student/next-code?schoolId=…&personKind=1` khi vào `/khai-bao/nhan-vien`
- **Tái hiện gợi ý:** Topbar «Tất cả» hoặc schoolId lệch → mở Nhân viên → Thêm mới → F12
- **Kỳ vọng:** Không 403 im lặng; hoặc UI báo «chọn trường» / disable Thêm rõ ràng
- **TC gắn:** SATF_13
- **Đề xuất title ADO:** `[Điểm danh thông minh][Nhân viên] API next-code trả 403 khi phạm vi/thiếu trường hợp lệ`

### #2 · Nghỉ phép — nút «Thêm đơn» disabled khi topbar «Tất cả các trường»
- **Nhãn đề xuất:** Application Bug **hoặc** Not-a-bug (by design) — **cần PO chốt**
- **Bằng chứng:** `repro-403-nghi-phep-toanso` — `Thêm đơn` `enabled=false` khi Tất cả; chọn 1 trường thì mở được form
- **Kỳ vọng nếu bug:** Cho thêm hoặc thông báo rõ vì sao khóa
- **Kỳ vọng nếu by design:** Ghi `not-a-bug.md` + TC SATF_13 expected = disabled + tooltip/hint
- **Đề xuất title (nếu bug):** `[Điểm danh thông minh][Nghỉ phép] Thêm đơn bị khóa im lặng khi chọn Tất cả các trường`

### #3 · Route chết `/khai-bao/lich-hoc` (trang trắng)
- **Nhãn đề xuất:** Application Bug (routing) — mức **Thấp**
- **Bằng chứng:** crawl recheck — bodyLen=0; path đúng là `/thiet-lap/lich-hoc`
- **Kỳ vọng:** 404 có trang lỗi, hoặc redirect về path đúng — không SPA trắng
- **Đề xuất title:** `[Điểm danh thông minh][Lịch học] URL /khai-bao/lich-hoc trả trang trắng`

---

## Không đề xuất log (Automation / đã hết sau sửa runner)

| Nguồn | Lý do loại |
|-------|------------|
| SATD_001…024 Auth FAIL hàng loạt | Entry SSO sai (`/auth/login` / không chờ hydrate) — **đã sửa** runner landing→SSO |
| SATD_010/018 Đăng xuất BLOCKED | Selector sai — **đã sửa** click email góc phải |
| SATD_113/114 Ca, SATD_142/143 HS «không thấy sau Lưu» | Seed sau đó **tạo được** khi đủ field + scope trường → nghi **Automation/Data Issue** (form fill / scope). Cần đo lại 1 lượt trước khi log bug sản phẩm |
| SATD_180/181 Thiết bị | Thiếu secret/IP hợp lệ trong bước auto — **Data/Automation** |
| SATD_149/150/158/228/229/257 blank/timeout | Runner/nav — **Automation Issue** |
| SATUI_080/082/083 Nghỉ phép | Fill nhầm `ant-select` readonly — **Automation Issue** |
| SATUI_156 Ngày nghỉ «không thấy sau Lưu» | Gộp theo dõi **SA-001/#9286**; không tách ticket trùng |

---

## Cách duyệt (trả lời một dòng)

```
log #1,#3          → ghi BUG-LIST + tạo ADO (Portal) các mục đó
log tất cả         → #1 #2 #3 (với #2 coi là bug)
#2 not-a-bug       → chỉ ghi not-a-bug.md
bỏ #3              → không log route chết
SA-001 đóng        → nếu Toàn Sở đã OK trên mọi role — xóa khỏi BUG-LIST sau khi QA xác nhận
```

TC thông luồng (chờ duyệt riêng): `testcases/smartattend/TC-THONG-LUONG-LESSONS_20261216.md` (`SATF_01…20`).
