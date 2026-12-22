# WAVE 3e5 — Duyệt segment → Thủ công (làm lại, đã hiệu chỉnh)

| Case | Verdict | Note |
|---|---|---|
| STT_VISIBLE | PASS | Panel STT mở, có segment |
| APPROVE_CLICK | PASS | Menu `ການດຳເນີນການ` → chọn **ນຳໄປເປັນເນື້ອຫາກອງປະຊຸມ** (đưa thành nội dung họp) |
| LAO_DB_09_APPROVE | **PASS một phần** | Đưa được sang diễn biến (Timeline có dòng mới) |
| LAO_DB_10b (→ Thủ công) | **FAIL** | Kỳ vọng tab **Thủ công**; thực tế dòng gắn badge **Hệ thống**. Tab Thủ công **trống** |

## Menu thật trên segment

1. `ແກ້ໄຂເນື້ອຫາ` — Sửa nội dung  
2. `ນຳໄປເປັນເນື້ອຫາກອງປະຊຸມ` — Đưa thành nội dung họp ← **đã click**  
3. `ເລືອກ` — Chọn  
4. `ລຶບ` — Xóa  

## Ảnh

- `evidence/W3e5-menu-labels.png` — menu  
- `evidence/W3e5-after-approve.png` — sau click: Timeline có event badge **Hệ thống**  
- `evidence/W3e5-thucong.png` — tab Thủ công **trống**  
- `evidence/W3e5-hethong.png` / `W3e5-tatca.png` — event nằm **Hệ thống**

## Kết luận đo

Luồng duyệt tay **có** (menu trên segment). Sau duyệt, diễn biến nhận bản ghi nhưng đang vào **Hệ thống**, không vào **Thủ công**.

**QA chốt 2026-12-18:** đây là **bug** (phải vào Thủ công) → **L-LAO-04** · ADO [#9357](https://dev.azure.com/bpn25106/eCabinet/_workitems/edit/9357).
