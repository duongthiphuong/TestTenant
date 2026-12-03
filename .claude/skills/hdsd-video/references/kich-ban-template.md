# Template `01-kich-ban-<ten>.md`

```markdown
# Kịch bản quay — <Tên clip>

- **Dự án:** <DuAn>
- **Route / menu:** …
- **File xuất:** `Huong-dan-<ten>-v1.mp4`
- **Tài khoản quay (alias):** …
- **YEU-CAU đang theo:** `docs/kich-ban-video/YEU-CAU-QUAY-VIDEO.md`
- **Độ sâu (`S-07`):** theo `.claude/skills/hdsd-kich-ban/references/do-sau-gioi-thieu.md`

## Thông tin chung (khảo sát)

| Mục | Nội dung |
|---|---|
| Mục đích tính năng | … |
| Mục tiêu sau clip | … |
| Đường tạo / vào | thủ công / import / cổng ngoài / … |
| List: tìm + lọc | … |
| Form tạo: các trường | liệt kê nhãn UI |
| Chi tiết: nhóm chức năng | công khai / kết quả / phối hợp / chuyển / sửa / … |
| Luồng chính tới kết quả | … |

## Bảng cảnh

| Cảnh | Lời thoại (id segment) | Thao tác trên màn hình | Thời gian chờ | Data dùng |
|---|---|---|---|---|
| 1 | `01` — mục đích tính năng + kết quả clip | warmup · overlay chuột | hết audio + pause | — |
| 2 | `02` — … | Scroll giữa → chuột tới → rồi thoại → rồi click… | chờ UI **[ms]** | `data/…` |
| 3 | `03` — … | Gõ từng ký tự… nêu giá trị trên ô | pauseAfterMs ≥ 900 | `data/…` |

Thứ tự gợi ý: Mở (mục đích) → List (**từng** đường vào, tìm, **từng** lọc) → Form từng trường L→R → Chi tiết / chuyển → Luồng tới kết quả → Kết.

## Tự kiểm độ sâu trước duyệt

- [ ] Mở đầu nói được mục đích
- [ ] List / form / chi tiết / luồng đủ theo `do-sau-gioi-thieu.md` §7 (hoặc ghi rõ UI không có)
- [ ] Cột thao tác có scroll giữa + chuột trước thoại (`S-08` / `K-26`)
- [ ] Trường bắt buộc nói kỹ; có nêu giá trị demo
- [ ] Không cắt bước / qua loa chỉ để rút ngắn — clip dài OK
- [ ] `pauseAfterMs` không 0 hàng loạt

## Không làm trong clip

- …
```
