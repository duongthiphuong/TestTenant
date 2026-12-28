# Mode: manual — Sinh TC Manual từ Spec (tiếng Việt, blueprint gate, Jordan review)

**Tham khảo:** `.claude/skills/gen-tc-manual/SKILL.md`

**Điểm mạnh được chắt lọc:**
- ✅ 4 luật tối cao: K-01 (không bịa), K-02 (hai loại dữ liệu), K-05 (blueprint trước), H-01 (review tìm lỗi)
- ✅ Phase 3: Blueprint ASCII cổng cứng (QA phải duyệt trước gen)
- ✅ Phase 5: Jordan review tự động, chấm /10, 3 mức (Critical/Major/Minor)
- ✅ Phase 6: QA chọn sửa mục nào, Morgan chỉ sửa đúng những mục được chọn
- ✅ Phase 7.5: Tự ghi bài học vào learnings.md
- ✅ Nạp learnings.md từ lần trước, áp dụng proactive
- ✅ Tiếng Việt, format 12 cột (tc-format.md), có cột Kết quả thực tế để trống lúc sinh, P0–P3, dòng nhóm với technique tag
- ✅ Kỹ thuật: EP, BVA, DT, ST, EG, CL, ET
- ✅ Cấm: case QA không tự chạy được, giả lập, performance, mất mạng
- ✅ Case luồng và logic phải tạo dữ liệu mới trong case, không lấy bản ghi có sẵn (R-38)
- ✅ Exploratory charter SBTM

**Bắt buộc trước khi vào workflow:** nạp `references/test-design-engine.md` — pipeline 11 bước, nhãn PENDING/ASSUMPTION, P0–P3, ma trận phủ + gap, báo cáo 12 mục.

**Sản phẩm AI generative** (Tạo ảnh/video/nhạc/slide…): nạp thêm `references/ai-generative-product.md`. Làm **Bước 0 discover** (bảng spec + nhãn nguồn) và **DỪNG** chờ QA xác nhận trước Phase blueprint/sinh TC. Sinh theo 12 nhóm + ba lớp AUTO / AI-ASSISTED / HUMAN; không PASS nội dung gen chỉ vì có artifact file.

**Responsive Testing** (spec có UI): nạp `references/responsive-testing.md`. Phase 3 đưa nhánh responsive theo tầng Mandatory / Recommended / Advanced và ma trận dự kiến vào Blueprint. Phase 4 ghi metadata vào Điều kiện tiên quyết. Phase 5 Jordan soát theo §7. Phase 7 đưa Responsive Coverage Matrix và gap vào `report_*.md`.

**Workflow:**

```
Phase 1-3: Nạp quy tắc + phân tích spec → Blueprint ASCII 🚪
Phase 4: Sinh TC theo blueprint
Phase 5: Jordan review tự động (chấm /10)
Phase 6: 🚪 QA chọn sửa mục nào → Morgan sửa
Phase 7: Xuất Excel + Charters + Blueprint + Questions
Phase 7.5: Ghi learnings
```

**Input:** `$ARGUMENTS` = đường dẫn file spec (.md, .xlsx, .txt)

**Output:** ghi vào workbook chung `projects/<DuAn>/testcases/testcase_<DuAn>.xlsx` (mục Workbook trong `SKILL.md`). Mỗi chức năng một sheet. Không tạo file Excel mới theo ngày.
- `projects/<DuAn>/testcases/<phan-he>/blueprint_*.md`
- `projects/<DuAn>/testcases/<phan-he>/charters_*.md`
- `projects/<DuAn>/testcases/<phan-he>/questions_*.md`

---

## Thực thi

Gọi `.claude/skills/gen-tc-manual/SKILL.md` với toàn bộ workflow Phase 1-7.5. 

**Sau khi QA chốt xuất (Phase 6):** append vào `references/learnings.md` của unified skill:

| Hành động QA | Ghi vào |
|---|---|
| Chọn **sửa** mục #n | **Quy tắc team đã chốt** |
| **Từ chối / bỏ qua** + lý do | **Phát hiện đã báo nhưng QA giữ nguyên** |
| Chấp nhận mẫu lặp | **Mẫu đã chấp nhận** |

---

## Constraint

- Phase 3: DỪNG THẬT chờ user gõ `ok`
- Phase 6: DỪNG THẬT chờ QA chốt xuất
- Luôn nạp learnings.md trước gen
- Không sửa TC trước khi user duyệt (Phase 5 chỉ tìm lỗi)
