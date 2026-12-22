# Blueprint — Thời gian điểm danh (`/thiet-lap/ca`)

> Probe UI 2026-12-17 · `admin_A` · stag `i-attendance.ddns.net/sgddtlangson`  
> Jordan 2026-12-17 · QA `tất cả` #1–#12  
> **Cổng K-05:** QA `ok` 2026-12-17 → đã đẩy sheet «Thời gian điểm danh» vào `testcase_SmartAttend.xlsx`.

```
┌─ Thời gian điểm danh ─────────────────────────────────────┐
│ URL: /thiet-lap/ca                                         │
│ H1:  Thời gian điểm danh                                   │
│ Nút: Thêm mới · Xuất Excel · Nhập Excel                    │
│ Lưới cột: TRƯỜNG | TÊN BUỔI | LOẠI BUỔI | BẮT ĐẦU |        │
│   BẮT ĐẦU TÍNH MUỘN | MỐC VỀ SỚM | KẾT THÚC | TRẠNG THÁI   │
├─ Form Thêm/Sửa (modal) ───────────────────────────────────┤
│ * Trường          droplist (trường trong tenant)           │
│ * Tên buổi        textbox #name                            │
│ * Loại buổi       droplist: Sáng | Chiều | Tối             │
│ * Bắt đầu         time picker #startTime                   │
│ □ Không có giờ muộn   checkbox #noLate                     │
│ * Bắt đầu tính muộn   time #lateFrom                       │
│   Trước giờ này là về sớm  time #earlyFrom (không *)       │
│ * Kết thúc        time #endTime                            │
└────────────────────────────────────────────────────────────┘
```

## Trong phạm vi (đã chỉnh sau Jordan)

| Nhóm | Nội dung | Case |
|------|----------|------|
| B | CRUD thêm đủ 4 mốc giờ seed | SATCA_10 (bổ sung SATD_113) |
| C | Validation * giờ / trường / muộn / early optional | SATCA_22–26 |
| D | lateFrom &lt; startTime | SATCA_32 · Q-SA-11 |
| E | Checkbox noLate | SATCA_40–41 · Q-SA-11 |
| F | Loại Chiều / Tối đủ giờ | SATCA_50–51 |
| G | Nhập Excel (.txt + mẫu) | SATCA_61–62 · Q-UI-02 |
| H | Phạm vi topbar | SATCA_70–71 |
| I | Silent 4xx → UI message | SATCA_80 |

## Không chạy lại — SATD Deep P0-5 ca

`SATD_096` … `SATD_124` (mở màn, textbox tên, CRUD, Excel xuất, Kết thúc&lt;Bắt đầu, droplist, 0 phút muộn, **TRẠNG THÁI**).  
Chi tiết map: `TC-THOI-GIAN-DIEM-DANH_20261217.md` § «Không chạy lại».

## Ngoài phạm vi / Not test

- VNeID · máy điểm danh vật lý  
- BVA min/max độ dài tên khi chưa chốt → SATD_112 / SATCA_90 ghi nhận · Q-SA-07  
- Responsive audit 7 viewport đầy đủ  

## Chỗ hở (⚠)

1. **Q-SA-11** — Sai thứ tự giờ trên form ca; tick «Không có giờ muộn» → `lateFrom` ẩn/disable/bắt buộc?  
2. **Q-UI-02** — File mẫu Nhập Excel màn ca.  
3. Cột **TRẠNG THÁI** — giá trị nghĩa gì / bật-tắt? (presence: SATD_124; nghĩa → BA)  
4. Trùng tên buổi cùng trường + cùng loại — cho phép hay không?

## Liên hệ bộ cũ

Không regenerate SATD. Bộ SATCA = **bổ sung** control giờ / noLate / Chiều-Tối / Nhập / phạm vi / silent UI.
