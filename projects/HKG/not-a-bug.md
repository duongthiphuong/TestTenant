# Không phải bug — HKG (Họp không giấy)

FAIL đã được QA kết luận **không phải lỗi sản phẩm**, kèm lý do (`K-03`).

Mục đích không phải thủ tục: lần sau gặp lại đúng triệu chứng này, agent đọc file này sẽ không đem
đi log bug lần nữa. Mục không ghi **lý do** là mục vô dụng.

---

### N-01 · HKG_GME_46 — icon bút chì trên giấy mời .pdf / .png / .xlsx

**QA:** 2026-10-14 · không tạo ADO

**Triệu chứng:** Form «Cập nhật phiên họp», bảng Giấy mời, mỗi dòng `.png`, `.pdf`, `.xlsx` có nút `[aria-label=edit]` (bút chì) cạnh tên. Ảnh: `results/w6-gme-p1-2026-10-13T07-56-29/evidence/HKG_GME_46/HKG_GME_46__hang-hanh-dong.png`.

**Vì sao không phải bug:** Bút chì là **đổi tên** dòng, không phải «Sửa» nội dung Word (BMTPH_75). Case chưa bấm icon. Không log lại triệu chứng này.
