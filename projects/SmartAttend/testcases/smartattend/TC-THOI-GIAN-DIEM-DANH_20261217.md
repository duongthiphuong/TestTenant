# Test case chi tiết — Thời gian điểm danh

> Prefix: `SATCA_*` · Path: `/thiet-lap/ca` · Alias: `admin_A`  
> Blueprint: `blueprint_CA_20261217.md` — QA `ok` → sheet Excel đã đẩy  
> Probe: `results/probe-ca-form/PROBE.json` (2026-12-17)  
> Jordan 2026-12-17 · QA `tất cả` #1–#12 · Excel 2026-12-17

**Tiên quyết chung (mọi case trừ khi ghi khác):**
1. Đăng nhập SSO local (landing → Đăng nhập → authserver-qctech) — không VNeID  
2. Topbar **Phạm vi trường học** chọn **một trường** có quyền (vd `QA-AUTOTEST-TRUONG-*` hoặc trường thật trên stag)  
3. Dữ liệu tạo mới: tiền tố `QA-AUTOTEST-CA-` · cleanup sau case (trừ SKIP_CLEANUP)

---

## Không chạy lại (đã có SATD Deep)

Khi chạy sheet «Thời gian điểm danh» / bộ SATCA: **không chạy lại** các ID dưới — chỉ tham chiếu.

| SATCA (cũ / stub) | → SATD | Ghi chú |
|-------------------|--------|---------|
| mở màn / cột / nút | SATD_096, SATD_101 | H1, lưới, nút |
| form presence Tên buổi | SATD_107 | không Lưu |
| trống tên / khoảng trắng | SATD_108, SATD_109 | validation tên |
| trim / TV+ký tự / chuỗi dài | SATD_110–112 | Q-SA-07 |
| CRUD thêm / sửa / xóa / Hủy confirm | SATD_113–116 | |
| Back sau lưu | SATD_117 | |
| Xuất Excel | SATD_118 | |
| Nhập Excel presence | SATD_119 | import chạy: SATCA_61/62 |
| Kết thúc &lt; Bắt đầu | SATD_120 | Q-SA-11 |
| droplist Loại / Trường | SATD_121–122 | |
| muộn = bắt đầu (0 phút) | SATD_123 | Q-SA-11 |
| cột TRẠNG THÁI | SATD_124 | chỗ hở giá trị → BA |

**Bổ sung chạy trong bộ này:** validation giờ còn thiếu · noLate · loại Chiều/Tối đủ giờ · Nhập Excel · phạm vi topbar · silent UI · happy path 4 mốc giờ (làm rõ seed).

---

## B · CRUD thông luồng (bổ sung giờ)

### SATCA_10 · Thêm buổi đủ 4 mốc giờ seed → lưới đúng → dọn
| | |
|---|---|
| **Ưu tiên** | P0 |
| **Liên hệ** | Làm rõ test data cho SATD_113 (không thay thế xóa/sửa/confirm) |
| **Test data** | Tên=`QA-AUTOTEST-CA-{ts}` · Loại=Sáng · Bắt đầu=07:00 · Muộn từ=07:15 · Về sớm trước=10:30 · Kết thúc=11:00 · Trường=đã chọn topbar/form |
| **Bước** | 1. Thêm mới<br>2. Chọn Trường (nếu trống)<br>3. Điền Tên buổi<br>4. Loại buổi = Sáng<br>5. Time picker lần lượt 4 ô giờ (cột HH/mm + OK)<br>6. Lưu<br>7. Tìm trên lưới theo tên<br>8. Xác nhận cột giờ khớp seed<br>9. ★ Xóa bản ghi → verify mất (D-02) |
| **Kỳ vọng** | Toast/ thành công; 1 dòng đúng tên + loại + giờ. F12 POST không 403/5xx im lặng. Cleanup D-02. |
| **Kỹ thuật** | EG · Happy path |

---

## C · Validation bắt buộc (field giờ / trường — chưa có trong SATD)

### SATCA_22 · Bỏ trống Bắt đầu (có Tên + Loại + các ô khác) — Lưu
| | |
|---|---|
| **Ưu tiên** | P0 |
| **Test data** | Tên=`QA-AUTOTEST-CA-VAL-{ts}` · Loại=Sáng · Muộn=07:15 · Về sớm=10:30 · Kết thúc=11:00 · **Bắt đầu trống** |
| **Bước** | 1. Thêm mới<br>2. Chọn Trường + Loại + Tên<br>3. Điền Muộn / Về sớm / Kết thúc<br>4. **Không** chọn Bắt đầu<br>5. Lưu<br>6. Hủy form nếu còn mở |
| **Kỳ vọng** | Báo bắt buộc Bắt đầu (tiếng Việt); không tạo bản ghi. Ghi nguyên văn thông báo (Q-UI-01). |
| **Kỹ thuật** | EP · Negative |

### SATCA_23 · Bỏ trống Kết thúc — Lưu
| | |
|---|---|
| **Ưu tiên** | P0 |
| **Test data** | Tên=`QA-AUTOTEST-CA-VAL-{ts}` · Loại=Sáng · Bắt đầu=07:00 · Muộn=07:15 · Về sớm=10:30 · **Kết thúc trống** |
| **Bước** | 1. Thêm mới<br>2. Chọn Trường + Loại + Tên<br>3. Điền Bắt đầu / Muộn / Về sớm<br>4. **Không** chọn Kết thúc<br>5. Lưu<br>6. Hủy nếu còn mở |
| **Kỳ vọng** | Báo bắt buộc Kết thúc; không tạo bản ghi. Ghi nguyên văn. |
| **Kỹ thuật** | EP |

### SATCA_24 · Bỏ chọn Trường (nếu form cho clear) — Lưu
| | |
|---|---|
| **Ưu tiên** | P1 |
| **Test data** | Đủ field hợp lệ trừ Trường trống / đã clear |
| **Bước** | 1. Thêm mới<br>2. Điền Tên + Loại + đủ giờ<br>3. Clear Trường nếu UI cho (nút × / backspace)<br>4. Lưu<br>5. Nếu **không clear được** → ghi Not test + dừng |
| **Kỳ vọng** | Báo chọn Trường; không tạo. Not test nếu không clear được. |
| **Kỹ thuật** | EP |

### SATCA_25 · Bỏ trống «Bắt đầu tính muộn» khi không tick noLate — Lưu
| | |
|---|---|
| **Ưu tiên** | P0 |
| **Test data** | Tên=`QA-AUTOTEST-CA-VAL-{ts}` · Loại=Sáng · Bắt đầu=07:00 · Kết thúc=11:00 · Về sớm=10:30 (tuỳ) · **Muộn trống** · checkbox noLate **không** tick |
| **Bước** | 1. Thêm mới<br>2. Điền Trường + Tên + Loại + Bắt đầu + Kết thúc (± Về sớm)<br>3. Xác nhận «Không có giờ muộn» **chưa** tick<br>4. Để trống «Bắt đầu tính muộn»<br>5. Lưu |
| **Kỳ vọng** | Báo bắt buộc muộn (ô có `*` trên probe); không tạo bản ghi. |
| **Kỹ thuật** | EP |

### SATCA_26 · Để trống «Trước giờ này là về sớm» + Lưu hợp lệ
| | |
|---|---|
| **Ưu tiên** | P1 |
| **Test data** | Tên=`QA-AUTOTEST-CA-EARLY-{ts}` · Sáng · 07:00 / 07:15 / **early trống** / 11:00 |
| **Bước** | 1. Thêm mới<br>2. Điền đủ field `*` · **không** điền Về sớm<br>3. Lưu<br>4. Kiểm lưới · ★ Xóa |
| **Kỳ vọng** | Lưu thành công (field không `*`); cột MỐC VỀ SỚM trống hoặc mặc định hệ — ghi nhận. Không 5xx. |
| **Kỹ thuật** | EG · Optional field |

---

## D · Thứ tự / logic giờ

### SATCA_32 · Muộn trước Bắt đầu (lateFrom &lt; startTime)
| | |
|---|---|
| **Ưu tiên** | P1 |
| **Liên hệ** | Bổ sung cạnh SATD_120 / SATD_123 · **D-05** |
| **Test data** | Bắt đầu=07:15 · Muộn từ=07:00 · Về sớm=10:30 · Kết thúc=11:00 · Tên=`QA-AUTOTEST-CA-ORD-{ts}` |
| **Bước** | 1. Thêm mới → điền đủ<br>2. Đặt muộn &lt; bắt đầu như test data<br>3. Lưu<br>4. Kiểm UI + F12<br>5. Hủy / ★ dọn nếu tạo được (Fail) |
| **Kỳ vọng** | Không lưu được; có toast/validation tiếng Việt. Lưu được → Fail (D-05). Sàn: không silent 4xx; không 5xx. |
| **Kỹ thuật** | EG |

---

## E · Checkbox «Không có giờ muộn»

### SATCA_40 · Tick «Không có giờ muộn» — ô muộn biến mất + Lưu OK
| | |
|---|---|
| **Ưu tiên** | P0 |
| **Liên hệ** | **D-05** nhánh noLate |
| **Test data** | Tên=`QA-AUTOTEST-CA-NOLATE-{ts}` · Sáng · Bắt đầu=07:00 · Kết thúc=11:00 · không điền muộn |
| **Bước** | 1. Thêm mới → điền Tên/Loại/Bắt đầu/Kết thúc<br>2. **Tick** «Không có giờ muộn»<br>3. Xác nhận ô «Bắt đầu tính muộn» **biến mất**<br>4. Lưu (không điền muộn)<br>5. ★ dọn nếu tạo được |
| **Kỳ vọng** | Ô muộn biến mất; Lưu OK. Ô vẫn hiện bắt buộc hoặc không lưu được → Fail. Sàn: không silent 4xx; không 5xx. |
| **Kỹ thuật** | CL · Toggle phụ thuộc |

### SATCA_41 · Bỏ tick lại — muộn bắt buộc trở lại
| | |
|---|---|
| **Ưu tiên** | P1 |
| **Liên hệ** | **D-05** |
| **Bước** | 1. Form đã tick noLate (từ `_40` hoặc mở lại)<br>2. **Bỏ tick**<br>3. Để trống muộn → Lưu |
| **Kỳ vọng** | Không lưu được; có báo bắt buộc giờ muộn. Lưu được khi muộn trống → Fail. Sàn: không silent 4xx. |
| **Kỹ thuật** | CL |

---

## F · Loại buổi

### SATCA_50 · Thêm loại Chiều (giờ buổi chiều)
| | |
|---|---|
| **Ưu tiên** | P1 |
| **Test data** | Loại=Chiều · 13:00 / 13:15 / 16:30 / 17:00 · tên `QA-AUTOTEST-CA-CHIEU-{ts}` |
| **Bước** | 1. Thêm mới → chọn Chiều + đủ giờ<br>2. Lưu → kiểm cột LOẠI BUỔI<br>3. ★ Cleanup |
| **Kỳ vọng** | Lưu OK; lưới LOẠI BUỔI = Chiều. |
| **Kỹ thuật** | EP · DT |

### SATCA_51 · Thêm loại Tối
| | |
|---|---|
| **Ưu tiên** | P1 |
| **Test data** | Loại=Tối · Bắt đầu=18:00 · Muộn=18:15 · Về sớm=20:30 · Kết thúc=21:00 · tên `QA-AUTOTEST-CA-TOI-{ts}` |
| **Bước** | 1. Thêm mới → chọn Tối + đủ giờ như test data<br>2. Lưu → kiểm lưới<br>3. ★ Cleanup |
| **Kỳ vọng** | Lưu OK; lưới = Tối. |
| **Kỹ thuật** | EP |

---

## G · Excel (Nhập — bổ sung SATD_119)

### SATCA_61 · Nhập Excel sai đuôi (.txt)
| | |
|---|---|
| **Ưu tiên** | P1 |
| **Test data** | File thăm dò `.txt` nhỏ (nội dung bất kỳ) |
| **Bước** | 1. Bấm Nhập Excel<br>2. Chọn file `.txt`<br>3. Xác nhận / hoàn tất theo UI |
| **Kỳ vọng** | Từ chối / báo định dạng; không 5xx; không tạo bản ghi rác. |
| **Kỹ thuật** | EP · Import |

### SATCA_62 · Nhập Excel hợp lệ — tự Xuất rồi Nhập lại
| | |
|---|---|
| **Ưu tiên** | P2 |
| **Liên hệ** | **D-07** (một phần Q-UI-02) |
| **Bước** | 1. Bấm **Xuất Excel** → chờ file tải về<br>2. **Nhập Excel** → chọn đúng file vừa tải<br>3. Xác nhận theo UI<br>4. ★ Chỉ dọn `QA-AUTOTEST-CA` nếu import tạo thêm |
| **Kỳ vọng** | Tải được file; nhập không 5xx; có thông báo kết quả rõ. Không tải được → BLOCKED TOOL. |
| **Kỹ thuật** | EG |

---

## H · Phạm vi topbar

### SATCA_70 · Chọn 1 trường — lưới theo phạm vi
| | |
|---|---|
| **Ưu tiên** | P1 |
| **Bước** | 1. Topbar chọn trường A<br>2. Ghi nhận danh sách tên buổi (screenshot/note)<br>3. Đổi sang trường B (khác A)<br>4. So sánh lưới |
| **Kỳ vọng** | ⚠ Observation: lưới đổi tương ứng phạm vi (chỉ buổi trường đang chọn **hoặc** vẫn hiện nhiều trường nhưng ưu tiên/lọc — ghi đúng một hành vi). **Sàn:** không 5xx; không trắng trang. **Không** Pass theo nhánh «chỉ» vs «ưu tiên» khi chưa chốt. |
| **Kỹ thuật** | CROSS |

### SATCA_71 · Tất cả các trường — Thêm / Lưu không silent fail
| | |
|---|---|
| **Ưu tiên** | P1 |
| **Bước** | 1. Topbar = Tất cả các trường (nếu có)<br>2. Thêm mới → chọn Trường trên form + đủ field seed<br>3. Lưu → F12 + UI<br>4. ★ dọn nếu tạo được |
| **Kỳ vọng** | **Sàn:** không silent 403/4xx. Chấp nhận: lưu được sau khi chọn Trường trên form · **hoặc** nút/form disable + hint rõ. Thiếu cả hai (API lỗi mà UI im) → Fail UX (bài học SA-002). |
| **Kỹ thuật** | CROSS · Scope |

---

## I · Phản hồi lỗi (bài học SA-002)

### SATCA_80 · Lưu bị API từ chối — UI phải hiện message
| | |
|---|---|
| **Ưu tiên** | P0 |
| **Trigger cụ thể** | Dùng cùng dữ liệu `SATCA_32` (muộn &lt; bắt đầu). Nếu hệ **không** trả 4xx cho case đó → thử tạo tên trùng trường+loại nếu UI/API chặn; vẫn không có 4xx → Not test + ghi «chưa tái hiện được 4xx trên màn này». |
| **Bước** | 1. Mở DevTools Network<br>2. Thực hiện trigger<br>3. Đối chiếu response 4xx với toast/validation trên modal |
| **Kỳ vọng** | Khi Network có 4xx: UI **phải** có chữ lỗi tiếng Việt; **cấm** chỉ thấy 403 trong Network mà modal im. Không có 4xx → Not test (không Fail sản phẩm vì thiếu trigger). |
| **Kỹ thuật** | EG · UX |

---

## J · Ghi nhận độ dài tên

### SATCA_90 · Tên buổi vượt max 128
| | |
|---|---|
| **Ưu tiên** | P2 |
| **Liên hệ** | **D-06** (max Tên buổi = 128) |
| **Test data** | Tên đúng **129** ký tự (`QA-AUTOTEST-CA-LONG-{ts}-` + pad) |
| **Bước** | 1. Thêm mới → dán tên 129 ký tự + field `*` tối thiểu<br>2. Lưu<br>3. Kiểm · ★ dọn nếu tạo |
| **Kỳ vọng** | Không lưu nguyên &gt;128. Chặn (vd toast «tối đa 128») hoặc cắt ≤128 = Pass. Lưu nguyên 129+ = Fail. Sàn: không 5xx. |
| **Kỹ thuật** | BVA |

---

## Ma trận phủ (bộ SATCA sau review)

| Nhóm | ID chạy | Ghi chú |
|------|---------|---------|
| CRUD 4 mốc giờ | 10 | bổ sung SATD_113 |
| Validation giờ/trường | 22–26 | mới / đủ bước |
| Logic giờ | 32 | cạnh SATD_120/123 |
| noLate | 40–41 | |
| Loại Chiều/Tối | 50–51 | |
| Nhập Excel | 61–62 | |
| Phạm vi | 70–71 | |
| Silent UI | 80 | trigger gắn 32 |
| Chuỗi dài | 90 | ưu tiên SATD_112 |

**Tổng case chạy đề xuất:** 17 · **Tham chiếu SATD (không chạy lại):** 096–124 (nhóm ca).

---

## Excel

Sheet **«Thời gian điểm danh»** trong `projects/SmartAttend/testcases/testcase_SmartAttend.xlsx`  
Nguồn: `tc-data/satca.js` · script: `xuat-satca-excel.js` · **17** case `SATCA_*`.
