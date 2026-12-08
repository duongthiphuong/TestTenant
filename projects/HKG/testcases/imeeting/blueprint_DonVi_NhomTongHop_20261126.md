# Blueprint — Đơn vị · Nhóm tổng hợp · Mời / phân công / attribution

> `gen-testcase` mode **manual** · Morgan · 2026-11-26 · ✅ **CỔNG 2 đã qua** — QA Phuong «gen hết» 2026-11-26.  
> Rule đã chốt: `decisions.md` **D-105** (trả lời A1–F23).  
> Observed UI: `results/probe-ou-group-2026-11-26T10-22-52/` · `probe-ou-group2-…` · `probe-ou-group3-…`.  
> Đã sinh + Jordan «tất cả»: `dv`+`dv-b` (38) · `ntg`+`ntg-b` (41) · `moi` (29) · `uq-d105` (5) · `plb-d105` (3) · siết PLB_68/UQ_52–53 → `testcase_HKG.xlsx` (~2705 TC).

## 0. Nguồn & dấu vân tay

| Nguồn | Nội dung | Source Type |
|---|---|---|
| Chat QA Phuong 26/11/2026 (A1–F23) → **D-105** | Rule Đơn vị ≠ Nhóm; trưởng; mời; phân công=ủy quyền; attribution `A > ĐV`; biểu quyết 1 người = 1 phiếu | BR đã chốt |
| README §Figma #10·#11 | Quản lý nhóm tổng hợp · Cấu hình trưởng đơn vị (Đã Duyệt, thiếu link) | Design |
| Live UI `imeeting.ddns.net` 26/11 | Menu Quản trị HT › Đơn vị / Nhóm tổng hợp | Observed |
| R-30 · R-34 · R-37 · D-26 · case UQ/TSP hiện có | Ủy quyền đơn vị, lịch, biểu quyết — cần hồi quy theo F23-D | BR cũ / TC cũ |

**Dấu vân tay quan sát (E-02):** `https://imeeting.ddns.net` · alias `admin_A` · 2026-11-26 · không tạo bản ghi mới trên probe (chỉ mở form).

**Observed (26/11):**

| Màn | Quan sát |
|---|---|
| `/admin/identity/organization-units` | Cây trái + tìm «Tìm kiếm đơn vị» · chọn node → 4 tab: **Thành viên · Vai trò · Cấu hình đơn vị · Quản lý lịch đơn vị** · Thêm mới đơn vị: Đơn vị cha · Tên đơn vị |
| Tab Cấu hình đơn vị | Nhãn **Trưởng đơn vị** + tên người + nút **Thay đổi** (vd QA-AUTOTEST Chủ trì) — **tách** tab Quản lý lịch đơn vị |
| `/admin/identity/group-generals` | «Danh sách nhóm tổng hợp» · lọc Mã / Tên / Chọn thành phần · cột **Mã nhóm · Tên nhóm · Thành phần · Số thành viên · Hành động** · Thêm mới: Mã (để trống tự sinh) · Tên · Mô tả 0/1000 · Thành viên + Thêm thành viên |
| Mời phiên (chưa probe sâu form thành phần lần này) | Rule D-105: đơn vị không dropdown TV; nhóm có dropdown mặc định chọn hết |

⚠ **Lệch mô tả QA «1 màn 2 tab / chọn trưởng lúc thêm thành viên» vs Observed 4 tab + trưởng ở «Cấu hình đơn vị»** — đề xuất chấm theo Observed; hỏi lại ở §13 nếu QA muốn khác.

---

## 1. Phạm vi đề xuất (F23 = D)

```
MOD-DV   Đơn vị (Quản trị HT) ......................... ~35–45 TC   prefix HKG_DV_
MOD-NTH  Nhóm tổng hợp (Quản trị HT) .................. ~30–40 TC   prefix HKG_NTG_
MOD-MOI  Mời ĐV/Nhóm vào phiên + TB + lịch ............ ~25–35 TC   (có thể gắn sheet TSP/MC hoặc sheet riêng HKG_MOI_)
MOD-PC   Phân công (=ủy quyền) + chặn người không cử .. ~15–20 TC   (gia tăng UQ / MC)
MOD-ATT  Attribution `Tên > ĐV/Nhóm` + biểu quyết phiếu .. ~15–20 TC   (DBP/DN/PLB liên quan)
MOD-REG  Hồi quy UQ đơn vị bị ảnh hưởng D-105 ......... ~10–15 TC   (siết expected, không regenerate cả sheet)
─────────────────────────────────────────────────────
Ước tổng mới + siết: ~130–175 lá (trước khi QA cắt)
```

**Ngoài phạm vi lần này (trừ khi QA mở):** CRUD Vai trò trên Đơn vị · quyền lẻ từng permission · mobile · lane security đầy đủ (chỉ vài lá P0 IDOR nếu QA giữ).

**Sheet workbook đề xuất** (thêm vào `testcase_HKG.xlsx`, không file mới):

| Sheet (≤31 ký tự) | Prefix | Ghi chú |
|---|---|---|
| `Đơn vị` | `HKG_DV_` | CRUD + trưởng |
| `Nhóm tổng hợp` | `HKG_NTG_` | CRUD + thành viên |
| `Mời ĐV-Nhóm` | `HKG_MOI_` | mời / TB / lịch / dropdown |
| *(gia tăng)* `Ủy quyền` / phiếu / diễn biến | `HKG_UQ_*` · PLB · DBP | siết theo D-105, không gen lại cả sheet |

---

## 2. Business rules (tóm từ D-105)

| BR | Nội dung | Ảnh hưởng |
|---|---|---|
| DV-BR01 | Trưởng ĐV ≠ QL lịch; đúng 1 trưởng/đơn vị; đổi trưởng → phiên Công bố chuyển lời mời/phân công sang trưởng mới | DV · MOI · PC |
| DV-BR02 | Tạo + sửa đơn vị / cấu hình: **bắt buộc** có trưởng; thiếu → toast, không lưu | DV |
| DV-BR03 | User thuộc nhiều đơn vị được | ATT · MOI |
| NTG-BR01 | Nhóm không có trưởng; lưới 5 cột như Observed; form Mã/Tên/Mô tả/Thành viên | NTG |
| NTG-BR02 | Thành viên nhóm = Cá nhân (User) và/hoặc Đơn vị; user nhiều nhóm được (D-105 siết 07/12 — bãi «chỉ User») | NTG · MOI |
| MOI-BR01 | Mời ĐV: không dropdown TV; Công bố chỉ trưởng nhận TB; phân công xong mới TB người được cử | MOI |
| MOI-BR02 | Mời Nhóm: dropdown mặc định chọn hết; bỏ bớt OK; **không để 0**; chỉ subset được TB/lịch/thành phần | MOI |
| PC-BR01 | Phân công = luồng ủy quyền hiện có; nhiều người được; trưởng tự phân công mình nếu muốn đi | PC · UQ |
| PC-BR02 | Không được cử → không lịch + chặn màn chờ/vào phòng | PC |
| LH-BR01 | Lịch cá nhân: trưởng + người được cử; Lịch ĐV: trưởng/QL theo hiện trạng | MOI · LH |
| ATT-BR01 | Mọi hành động nêu: format `A > Tester` | ATT |
| ATT-BR02 | Nhiều tập thể: liệt kê các ĐV/Nhóm được mời; **không chấm thứ tự** | ATT |
| ATT-BR03 | Vừa mời cá nhân + ĐV/Nhóm → attribution theo kênh ĐV/Nhóm | ATT |
| ATT-BR04 | Chỉ nhóm: `Tên > Nhóm Y` | ATT |
| PLB-BR01 | Người được cử biểu quyết; 2 người = 2 phiếu (thay R-34 đại diện-only) | ATT · PLB |

---

## 3. Cây phạm vi (ASCII — chờ duyệt)

```
Đơn vị (/admin/identity/organization-units)
├─ [EP] Mở màn + cây + tìm kiếm ........................ P1
├─ [EP] Thêm đơn vị (cha / gốc) + bắt buộc trưởng ...... P0
├─ [EP] Thiếu trưởng → toast, không lưu ................ P0
├─ [EP] Đổi trưởng (Thay đổi) + phiên đã Công bố ....... P0
├─ [EP] Thành viên: thêm / gỡ · user nhiều ĐV .......... P1
├─ [CL] Tab Vai trò / QL lịch — smoke mở được .......... P2  (không sâu quyền)
└─ [CL] Xóa đơn vị + cleanup QA-AUTOTEST ............... P1

Nhóm tổng hợp (/admin/identity/group-generals)
├─ [EP] Danh sách 5 cột + lọc Mã/Tên/Thành phần ........ P1
├─ [EP] Thêm nhóm: tên bắt buộc · mã trống tự sinh ..... P0
├─ [EP] Thêm thành viên · đếm Số thành viên ............ P0
├─ [EP] Sửa / Xóa · F5 giữ ............................. P1
├─ [BVA] Mô tả biên 1000 (Observed counter) — nếu spec không ghi ngưỡng khác: chấm theo UI counter, ⚠0 không bịa MAX khác
└─ [CL] Trống / Làm mới / phân trang ................... P2

Mời vào phiên
├─ [EP] Mời ĐV: không dropdown TV · Công bố · chỉ trưởng TB · lịch
├─ [EP] Phân công (=UQ) A+B · TB người cử · lịch cá nhân
├─ [NG] Người không cử: không lịch + chặn chờ/phòng .... P0
├─ [EP] Mời Nhóm: dropdown mặc định hết · bỏ bớt · chặn 0
├─ [NG] Người không chọn trên dropdown: không TB/lịch .. P0
└─ [EP] Trưởng không đi họp / tự phân công mình ........ P1

Attribution + phiếu
├─ [EP] Phát biểu / điểm danh / … → `A > Tester` ....... P0
├─ [EP] D ∈ ĐVx + NhómY + ĐVz (chỉ mời x,y) → `D > …` ghi nhận thứ tự
├─ [EP] Chỉ nhóm → `Tên > Nhóm`
└─ [EP] Cử 2 người ĐV → 2 phiếu biểu quyết ............. P0

Hồi quy UQ (gia tăng)
└─ Siết expected: đại diện/QL lịch vs trưởng; không regenerate cả sheet
```

---

## 4. Checklist control — giữ / cắt (đưa QA duyệt)

Áp `checklist_case_theo_loai_control.md` **chỉ** control có trên Observed:

| Control | Giữ đủ mục checklist? | Ghi chú |
|---|---|---|
| Textbox (tên ĐV, mã/tên nhóm, mô tả) | Có — bắt buộc / trống / độ dài theo UI | Mô tả Observed 1000; mã nhóm «để trống tự sinh» |
| Combobox / chọn người (trưởng, thành viên, dropdown mời nhóm) | Có | |
| Lưới + lọc + Thêm mới + Xóa | Có | Nhóm: Xóa bộ lọc |
| Tree đơn vị | Smoke + tìm | |
| Tab | Smoke 4 tab | |
| Workflow mời→TB→phân công→lịch→hành động | Có (luồng) | |
| Upload / date / rich text | **Cắt** | Không có trên 2 màn này |
| Security IDOR đầy đủ | **Cắt** trừ 2–3 lá P0 nếu QA giữ | Lane security chỉ khi gọi tên |

Muốn cắt thêm lá nào → ghi vào phản hồi cổng 2.

---

## 5. Chỗ hở còn lại (không chặn blueprint nếu chấp nhận «ghi nhận»)

| # | Nội dung | Đề xuất khi gen |
|---|---|---|
| H1 | Nguyên văn toast thiếu trưởng | Case chép toast UI; chưa có chuỗi cố định |
| H2 | QA «2 tab / chọn trưởng lúc thêm TV» vs Observed «Cấu hình đơn vị» | Theo Observed trừ khi QA sửa |
| H3 | Form mời phiên: control dropdown nhóm chưa probe sâu 26/11 | Lá đầu tiên = khảo sát UI + chấm theo D-105 |
| H4 | Kênh TB (chuông / mail) | Theo R-12 / ghi nhận |
| H5 | Q-HKG-273 và pending khác | Không đụng |

---

## 13. Cổng 2 — QA duyệt

Trả lời ngắn:

1. **Duyệt phạm vi §1** như đề xuất? (`tất cả` / cắt bớt sheet nào / chỉ CRUD trước)
2. **Prefix & sheet:** `HKG_DV_` · `HKG_NTG_` · `HKG_MOI_` — OK?
3. **H2:** chấm trưởng theo tab **Cấu hình đơn vị** (Observed) — OK?
4. **Hồi quy UQ:** liệt kê ID cụ thể sau khi duyệt, hay agent đề xuất danh sách rồi QA chọn?
5. Cho phép sang **Phase 4 gen TC**?

> Sau duyệt: Phase 4 gen → Phase 5 Jordan review (đánh số, **không** tự sửa) → Phase 6 QA chọn mục sửa.
