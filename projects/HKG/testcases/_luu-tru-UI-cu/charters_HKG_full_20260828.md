# Charter exploratory — HKG Full Regression

Ngày: 2026-08-28 · Gắn blueprint `blueprint_HKG_full_20260828.md`  
8 charter ET-F01…F08 (ET-F09/F10 là mục tiêu con trong wave tương ứng).

> **Excel (2026-09-07):** mỗi charter có 1 dòng chạy trong `testcase_HKG_shared_20260828.xlsx`  
> ID `HKG_ET_F01`…`HKG_ET_F08` — ghi Passed/Failed/Blocked sau session; chi tiết vẫn theo file này.

---

## ET-F01 · Phiên 3 nội dung + toggle công bố + 2 phiếu

- **Mục tiêu:** Điều hành phiên có ≥3 nội dung; bật/tắt toggle công bố × TL; gắn và khởi chạy 2 phiếu (độc lập hoặc trong phiên nếu D-04 sẵn).
- **Phạm vi:** Web + Mobile · vai Chủ trì/Thư ký + ít nhất 2 người dự · MOD-F01 + MOD-F07 liên quan.
- **Dữ liệu QA-AUTOTEST:** Phiên `QA-AUTOTEST-ET-F01-*` · 2 phiếu `QA-AUTOTEST-phieu-ET1/ET2` · TL có tiền tố QA-AUTOTEST.
- **Thời lượng:** 60 phút.
- **Ghi chép bắt buộc:** URL từng bước · badge trạng thái phiên/phiếu · ảnh toggle · ghi D-04 nếu phiếu trong phiên Blocked · cleanup cuối session (D-01).

### Session sheet
| Mục | Ghi |
|---|---|
| Tester | |
| Bắt đầu / kết thúc | |
| Note / bug tiềm năng | |
| Evidence (URL ảnh) | |

---

## ET-F02 · Ma trận 4 vai × 3 trạng thái tài liệu

- **Mục tiêu:** Trên cùng một phiên, quan sát quyền xem TL theo README §4.2 với ≥4 vai và ≥3 trạng thái TL (đã duyệt / chờ duyệt / từ chối).
- **Phạm vi:** Web · MOD-F02 DT · không test upload hàng loạt.
- **Dữ liệu QA-AUTOTEST:** Phiên `QA-AUTOTEST-ET-F02-TL` · file TL tiền tố QA-AUTOTEST · alias: người dự, đại diện đơn vị, duyệt viên, chủ trì.
- **Thời lượng:** 45 phút.
- **Ghi chép bắt buộc:** Bảng quyết định điền ✔/✘ thực tế · ảnh từng vai · ghi ô lệch spec → pending.

### Session sheet
| Mục | Ghi |
|---|---|
| Tester | |
| Vai đã dùng | |
| Ma trận thực tế | |
| Evidence | |

---

## ET-F03 · Màn chờ → ủy quyền → đồng ý → vào phiên vote

- **Mục tiêu:** Luồng A ủy quyền B trên màn chờ → B đồng ý → vào phiên → vote phiếu đang chạy; kiểm A không vote được nếu đã ủy quyền.
- **Phạm vi:** Web · MOD-F03 + MOD-F07 · D-04 nếu phiếu gắn phiên.
- **Dữ liệu QA-AUTOTEST:** Phiên công bố · phiếu đang BQ hoặc khởi chạy trong session · alias A, B, C (dự phòng).
- **Thời lượng:** 40 phút.
- **Ghi chép bắt buộc:** Trạng thái ủy quyền từng bước · cảnh báo D-04 · evidence vote.

---

## ET-F04 · Combo ủy quyền 5+6+7 trên 1 phiên

- **Mục tiêu:** Thực hiện combo 5 (QL đơn vị), 6 (hai đơn vị), 7 (đa nguồn — đồng ý một hủy còn lại) trên cùng phiên hoặc chuỗi phiên liên tiếp.
- **Phạm vi:** Web · MOD-F04 · cần ≥2 đơn vị + QL lịch.
- **Dữ liệu QA-AUTOTEST:** Phiên `QA-AUTOTEST-ET-F04-UY` · tham chiếu SM_89 cho combo 7.
- **Thời lượng:** 50 phút.
- **Ghi chép bắt buộc:** Sơ đồ ủy quyền vẽ tay · lịch cá nhân từng user · cleanup ủy quyền QA-AUTOTEST.

---

## ET-F05 · Chủ trì duyệt phát biểu liên tục + 2 phiếu

- **Mục tiêu:** Nhiều đăng ký phát biểu — duyệt/từ chối liên tiếp; song song 2 phiếu trong phiên (ET-01 delta).
- **Phạm vi:** Web + Mobile feed · MOD-F05 + phiếu.
- **Dữ liệu QA-AUTOTEST:** Phiên đang diễn ra · ≥3 user đăng ký PB · 2 phiếu QA-AUTOTEST.
- **Thời lượng:** 45 phút.
- **Ghi chép bắt buộc:** Feed cập nhật realtime · thứ tự PB · trạng thái 2 phiếu không lẫn.

---

## ET-F06 · Tab Quản trị sửa TP+TL+phiếu trong phiên live

- **Mục tiêu:** Trong phiên đang diễn ra, quản trị phiên thêm/xóa TP, thêm TL, gắn/khởi chạy phiếu từ tab Quản trị.
- **Phạm vi:** Web · MOD-F06 · D-04 cho khởi chạy phiếu.
- **Dữ liệu QA-AUTOTEST:** Phiên live · TP/TL/phiếu tiền tố QA-AUTOTEST.
- **Thời lượng:** 40 phút.
- **Ghi chép bắt buộc:** Mọi thay đổi phản ánh cho người dự · không 5xx · cleanup.

---

## ET-F07 · Admin tạo mẫu→phiếu→gắn phiên→vote→công bố

- **Mục tiêu:** End-to-end admin: mẫu phiếu → phiếu → gắn phiên → khởi chạy → vote → kết thúc → công bố (D-12).
- **Phạm vi:** Web admin + Web/Mobile vote · MOD-F07.
- **Dữ liệu QA-AUTOTEST:** Mẫu + phiếu + phiên QA-AUTOTEST · ≥2 voter.
- **Thời lượng:** 50 phút.
- **Ghi chép bắt buộc:** Chuỗi trạng thái D-10/D-12 · số vote đối chiếu · cleanup toàn bộ QA-AUTOTEST.

---

## ET-F08 · Tạo loại+phòng → gán phiên QA-AUTOTEST

- **Mục tiêu:** Admin tạo loại phiên mới + phòng mới → tạo phiên nháp gán loại/phòng → gửi duyệt (hoặc dừng ở nháp).
- **Phạm vi:** Web admin · MOD-F08.
- **Dữ liệu QA-AUTOTEST:** Loại `QA-AUTOTEST-loai-*` · phòng `QA-AUTOTEST-phong-*` · phiên `QA-AUTOTEST-ET-F08`.
- **Thời lượng:** 35 phút.
- **Ghi chép bắt buộc:** ID loại/phòng trên phiên khớp · cleanup tick «đã xoá» + Lọc (D-01/D-02).

### Session sheet (dùng chung)
| Mục | Ghi |
|---|---|
| Charter ID | ET-F0? |
| Tester | |
| Môi trường URL | |
| Bắt đầu / kết thúc | |
| Findings | |
| Cleanup xác nhận | |


---

# PHỤ LỤC — Charter smoke (ET-01…04 · 2026-08-20)

> Gộp vào file này 2026-08-28. ET-01/ET-03 gần trùng ET-F01/ET-F03; ET-02 (mobile feed) và ET-04 (lệch chữ Công bố/Công khai, `D-12`) là góc riêng của smoke.
> Ngày gốc: 2026-08-20 · gắn blueprint smoke = `blueprint_HKG_full_20260828.md` Phụ lục A.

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
