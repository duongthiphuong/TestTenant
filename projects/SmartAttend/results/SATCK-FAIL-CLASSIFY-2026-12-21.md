# Phân loại FAIL SATCK — 2026-12-21

## Dấu vân tay môi trường

- **URL đã bắn vào:** `https://i-attendance.ddns.net/sgddtlangson` + `https://qc-gialap.ddns.net/Terminals`
- **Commit:** `d5d0c2f` (nhánh `main`) — cây làm việc bẩn
- **Thời điểm phân loại:** 2026-12-21 (ICT)
- **Tài khoản:** `admin_A` · giả lập `terminal_sim_A` · trường `00000000`
- **Phép đo:** HỢP LỆ — self-test 29/29 trên các lượt recheck
- **Ca sẵn có trường Trang:** Buổi sáng 07:00–12:00 · Buổi chiều / chiều 13:30–18:00

## Lượt đo dùng để phân loại

| Lượt | Run ID | Khung seed | Cách map | Kết quả dùng |
|---|---|---|---|---|
| Gốc | `satck-2026-12-21T04-08-07` | 08:00–11:00 chồng ca sáng | punch map 08:05 rồi chấm case | 14 FAIL — **không dùng để log bug** (chồng ca / đọc nhầm hàng) |
| Recheck 2 | `satck-recheck-2026-12-21T05-19-53` | 19:00–22:00 | punch map 19:05 rồi chấm case | 20/23/24/32/36/51 PASS; 8 FAIL còn lại chưa chắc |
| Recheck 3 | `satck-recheck3-2026-12-21T06-58-12` + `…T07-28-42` | 03:00–06:00 | **lần chấm đầu = giờ case** | 22/25/26/27/41/42/62 PASS |

---

## Kết luận log bug

**Không có case APPLICATION BUG đã chắc để log ADO.**

QA đã yêu cầu: case chưa chắc thì chạy lại khung khác; case đã chắc thì log Area `Portal\SmartAttend`, assign Chu Quang Huy. Sau recheck 3, các FAIL nhãn vào/ra đều PASS khi đo lần chấm đầu trên khung không chồng ca. `SATCK_54` vẫn chưa đủ căn cứ log bug.

ADO: Personal Access Token trong `.env` hết hạn (`401 Access Denied`) — kể cả khi có bug chắc cũng chưa tạo work item được cho đến khi PAT mới.

---

========================================
PHÂN LOẠI THẤT BẠI
========================================

### PATTERN A — FAIL gốc do chồng ca sáng / đọc nhầm hàng map 08:05

- **Nhãn:** AUTOMATION ISSUE + DATA ISSUE (ca sẵn có)
- **Case:** SATCK_20, SATCK_23, SATCK_24, SATCK_32, SATCK_36, SATCK_51 (FAIL lượt gốc)
- **Recheck 2 (19:00–22:00):** PASS — 18:30/18:59/22:15/22:01/22:30 = ngoài ca; 19:00 = đúng giờ
- **Căn cứ:** probe `probe-satck-after-2026-12-21T04-45-08` — punch 08:xx rơi Buổi sáng = Muộn
- **Đề xuất:** KHÔNG PHẢI BUG sản phẩm trên các case này
- **Log bug:** không

### PATTERN B — FAIL recheck 2 vì lần chấm thứ hai sau punch map 19:05

- **Nhãn:** AUTOMATION ISSUE
- **Case:** SATCK_22, SATCK_25, SATCK_26, SATCK_27, SATCK_41
- **Expected (D-08 / TC):** Vào 08:20/08:15/08:16 = muộn; Vào 08:14 = đúng giờ; SATCK_41 vào muộn + ra đúng giờ
- **Actual recheck 2:** lần chấm case (sau map 19:05) gắn **Về sớm** + sự kiện Vào; SATCK_41 mọi hàng Đúng giờ
- **Actual recheck 3 (lần chấm đầu = giờ case, seed 03:00/03:15/05:30/06:00):**
  - SATCK_22 vào 03:20 = Muộn · Vào · ca seed · `SATCK_22__history.png` + `__history-times.png`
  - SATCK_25 vào 03:14 = Đúng giờ · Vào
  - SATCK_26 vào 03:15 = Muộn · Vào (lượt `…T07-28-42`)
  - SATCK_27 vào 03:16 = Muộn · Vào
  - SATCK_41 vào 03:20 = Muộn · ra 05:45 = Đúng giờ
- **Đã loại trừ:** chồng ca sáng/chiều; đọc nhầm hàng map
- **Đề xuất:** KHÔNG PHẢI BUG theo expected của chính các TC này. Quan sát phụ: lần chấm Vào thứ hai trong ngày bị gắn Về sớm — D-08 chỉ chốt «cho phép nhiều lần chấm», chưa chốt nhãn lần 2 → chưa log bug; nếu QA muốn bắt hành vi lần 2 thì cần case riêng / chốt BA
- **Log bug:** không

### PATTERN C — SATCK_42 / SATCK_62 không thấy bản ghi trên recheck 2

- **Nhãn:** UNKNOWN trên recheck 2 → **PASS trên recheck 3**
- **SATCK_42 recheck 3:** vào 02:30 + ra 06:15 đều Ngoài ca · có 2 hàng · ảnh `SATCK_42__history.png`
- **SATCK_62 recheck 3:** 04:00 = Muộn · ca seed Ca-A · ảnh `SATCK_62__history.png`
- **Đề xuất:** KHÔNG PHẢI BUG trên hai case này sau khi đo lại
- **Log bug:** không

### PATTERN D — SATCK_54 lịch sử đúng giờ nhưng giám sát sĩ số trống

- **Nhãn:** TESTCASE ISSUE / AUTOMATION ISSUE (giám sát realtime theo đồng hồ tường)
- **Recheck 2 actual:** lịch sử 19:05 Đúng giờ ca seed; `/giam-sat/truc-tiep` = «Hiện không trong ca điểm danh» · sĩ số 0
- **Lúc chạy recheck 2:** ~12:19–12:40 ICT — ngoài seed 19:00–22:00 và ngoài ca sáng (hết 12:00)
- **Chưa chạy lại được SATCK_54 trong ca seed đang mở mà không chồng ca chiều 13:30–18:00** (lượt này kết thúc ~14:33 ICT, đang trong ca chiều)
- **Đề xuất:** chưa log bug. Chạy lại SATCK_54 sau 18:00 với seed phủ đồng hồ tường (ví dụ 18:10–19:20) nếu QA muốn đóng case
- **Log bug:** không

### Quan sát chưa đủ để log bug

- SATCK_41 recheck 3: hàng 05:45 nhãn Đúng giờ nhưng cột **Sự kiện = Vào** (script chấm Ra). Nhãn khớp expected ra đúng giờ; D-08 không chốt cột Sự kiện. Không log.
- Lịch sử điểm danh giữ hàng `QA-AUTOTEST-CK-HS-*` sau khi xóa HS — không phải case FAIL.

========================================

## Dọn dẹp

- Recheck 3 lượt `06-58-12`: sweeper máy giả lập timeout; đã `--cleanup-only` lúc `07-26-07` · máy QA remain=false
- Recheck SATCK_26 `07-28-42`: remain=0 HS/ca/TB/máy
- Ảnh chưa ánh xạ sau dọn: `…/SATCK_99__after.png` — «Chưa có định danh cần ánh xạ»

## Việc QA

1. Không log bug SATCK từ các FAIL đã giải thích ở trên.
2. `SATCK_54` còn mở — chạy lại sau 18:00 nếu cần đóng.
3. Gia hạn `AZURE_DEVOPS_PAT` trước lần log bug sau.
4. Q-SA-05 vẫn FILL_ME; lần này không tạo work item.
