# Charter exploratory — HKG Smoke Shared

Ngày: 2026-08-20 · Gắn blueprint `blueprint_HKG_smoke_shared_20260820.md`

---

## ET-01 · Phiên nhiều nội dung + 2 phiếu

- **Khám phá:** Điều hành một phiên có ≥2 nội dung; gắn/khởi chạy 2 phiếu (độc lập hoặc trong phiên nếu D-04 đã xong).
- **Bằng:** Web + Mobile (cùng tài khoản vai trò Chủ trì rồi người tham dự).
- **Để phát hiện:** Phiếu gắn sai nội dung; list trạng thái lệch giữa hai nền tảng; vote song song hai phiếu.
- **Timebox:** 45–60 phút.
- **Không đụng:** CRUD mẫu phiếu; cấu hình phòng họp.

### Session sheet
| Mục | Ghi |
|---|---|
| Tester | |
| Bắt đầu / kết thúc | |
| Note / bug tiềm năng | |
| Evidence (URL ảnh) | |

---

## ET-02 · Mobile feed diễn biến khi duyệt phát biểu liên tục

- **Khám phá:** Nhiều người đăng ký phát biểu; chủ trì duyệt/từ chối liên tiếp; quan sát feed realtime.
- **Bằng:** App mobile (+ web nếu cần tạo dữ liệu).
- **Để phát hiện:** Feed không cập nhật; nút Duyệt/Từ chối sai trạng thái; lý do từ chối mất.
- **Timebox:** 30 phút.
- **Không đụng:** Tài liệu upload hàng loạt.

### Session sheet
| Mục | Ghi |
|---|---|
| Tester | |
| Bắt đầu / kết thúc | |
| Note / bug tiềm năng | |
| Evidence | |

---

## ET-03 · Ủy quyền đồng ý giữa chừng rồi vote (Web)

- **Khám phá:** A ủy quyền cho B khi phiếu đang chạy; B đồng ý rồi vote; kiểm A còn vote được không.
- **Bằng:** Web màn chờ + phiếu.
- **Để phát hiện:** Lỗ hổng quyền sau ủy quyền; cảnh báo D-04 sai.
- **Timebox:** 30 phút.
- **Không đụng:** Đủ 8 tổ hợp ủy quyền.

### Session sheet
| Mục | Ghi |
|---|---|
| Tester | |
| Bắt đầu / kết thúc | |
| Note | |
| Evidence | |

---

## ET-04 · So lệch chữ Công bố (web) vs Công khai (mobile)

- **Khám phá:** Cùng một phiếu qua chu kỳ Kết thúc → công bố trên web và mobile.
- **Bằng:** Both.
- **Để phát hiện:** Hai hành động khác nghĩa; thiếu Huỷ công khai; assert Fail oan vì lệch chuỗi (đã chốt cùng nghĩa — `D-12`).
- **Timebox:** 20 phút.
- **Không đụng:** Sửa design.

### Session sheet
| Mục | Ghi |
|---|---|
| Chuỗi nút Web | |
| Chuỗi nút Mobile | |
| Kết luận cùng nghĩa? | |
| Evidence | |
