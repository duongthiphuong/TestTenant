# Blueprint — Cá nhân hóa hồ sơ + Mẫu văn bản

> **Cổng 2 · đã duyệt 2026-10-27** (In-scope chạy; Đề xuất = Not test; Q-LUM trả lời sau).
> TC: `../testcases/testcase_Lumina.xlsx` · Jordan: `REVIEW-CNH-MAUVB.md` (chờ chọn sửa `H-01`).

**Nguồn:** `yeu-cau-bo-sung-mau-vb-va-ca-nhan-hoa.md`  
**Môi trường dự kiến:** `https://lumina.qctechnology.vn`  
**Prefix ID đề xuất:** `CNH_` (cá nhân hóa) · `MAUVB_` (mẫu văn bản) · `CROSS_` (kết hợp)

---

## Sơ đồ phạm vi

```
                    ┌─────────────────────────────────────┐
                    │         YC gốc (In-scope)           │
                    │  · 3 trường hồ sơ lúc tạo TK        │
                    │  · dùng để tối ưu diễn đạt          │
                    │  · upload/chọn mẫu VB → sinh → tải  │
                    └──────────────┬──────────────────────┘
                                   │
          ┌────────────────────────┼────────────────────────┐
          ▼                        ▼                        ▼
   [CNH] Hồ sơ + A/B        [MAUVB] Thư viện mẫu     [CROSS] Kết hợp
   diễn đạt                 + xuất file              (nếu cùng release)
          │                        │
          └──────────┬─────────────┘
                     ▼
            ┌────────────────┐
            │ Đề xuất (treo) │  custom instructions, giọng/độ dài riêng,
            │ Q-LUM-22…30    │  quyền mẫu, NFR macro/load, tương thích 3 app
            └────────────────┘
```

**Không nằm blueprint này (đã có / tách):** OCR CER, A/B 60 tài liệu cũ, k6 tải — chỉ regression nhẹ trích dẫn khi đụng tầng sinh.

---

## Nhóm case đề xuất

### A · CNH — Cá nhân hóa (In-scope)

| Nhóm | Phạm vi | Nội dung | Kỹ thuật |
|---|---|---|---|
| A1 | In-scope | Tạo tài khoản / hồ sơ: nhập chức vụ, lĩnh vực, chuyên môn; lưu thành công; hiển thị lại đúng | EP · ST |
| A2 | In-scope | Sửa / xóa (để trống) từng trường sau tạo — hành vi theo spec; thiếu spec → BLOCKED + Q | ST |
| A3 | In-scope | A/B: cùng câu hỏi, 2 user hồ sơ khác (vd kế toán vs pháp chế) → thu 2 câu trả lời làm artifact; **không** chấm “đủ chuyên ngành” nếu PO chưa tiêu chí | EG · DT |
| A4 | In-scope | Hồ sơ trống / thiếu: hệ thống vẫn trả lời được; ghi nhận có/không khác biệt | EP |
| A5 | In-scope | Hỏi theo tài liệu: còn bám nội dung + có trích dẫn (nếu tính năng trích dẫn bật); không bịa khi tài liệu không có | EG · CROSS |
| A6 | Đề xuất | Giọng văn / độ dài / ngôn ngữ mặc định / custom instructions / ghi nhớ sở thích qua phiên mới | — chờ Q-LUM-27 |
| A7 | Đề xuất | Ưu tiên khi instruction cá nhân mâu thuẫn câu hỏi | — chờ Q-LUM-27 |
| A8 | In-scope* | Cách ly: A không thấy lịch sử/hồ sơ/sở thích B (*nếu có ≥2 user — Q-LUM-15) | AUTHZ |

### B · MAUVB — Mẫu văn bản + xuất (In-scope)

| Nhóm | Phạm vi | Nội dung | Kỹ thuật |
|---|---|---|---|
| B1 | In-scope | Upload mẫu hợp lệ (`.docx` thăm dò) → xuất hiện trong thư viện; đổi tên; xóa | EP · ST |
| B2 | In-scope | Chọn mẫu + nhập nội dung/yêu cầu → sinh VB → tải về được file | ST · PW |
| B3 | In-scope | File tải mở được (Word và/hoặc LibreOffice); không báo file hỏng | Output conformance |
| B4 | Đề xuất | Placeholder `{{...}}` thay hết, không sót token — **chỉ khi** PO xác nhận có placeholder (Q-LUM-23) | EP |
| B5 | Đề xuất | Giữ font, cỡ, style tiêu đề, header/footer, logo, số trang — tiêu chí chấp nhận cần chốt | Output conformance |
| B6 | In-scope | Biên nội dung: ngắn / dài (nhiều trang) / rỗng hoặc gần rỗng — quan sát, không tự SLA thời gian | BVA (nội dung) |
| B7 | In-scope | Upload sai định dạng / file hỏng → báo lỗi rõ, không lưu mẫu rác | EP negative |
| B8 | Đề xuất | Mỗi user chỉ thấy mẫu của mình; chia sẻ nhóm — chờ Q-LUM-24 | AUTHZ |
| B9 | Đề xuất | Tương thích Google Docs + macro/mã độc bị chặn + link tải hết hạn | NFR — chờ đồng ý lane |
| B10 | Đề xuất | Hiệu năng xuất file lớn / nhiều user đồng thời | NFR — Q-LUM-20 liên quan |

### C · CROSS — Kết hợp

| Nhóm | Phạm vi | Nội dung |
|---|---|---|
| C1 | In-scope* | Nội dung xuất phản ánh hồ sơ (diễn đạt) **và** (nếu có) nội dung từ tài liệu — *khi cả hai YC cùng release* |
| C2 | In-scope | Cleanup: sau case, mẫu `QA-AUTOTEST-*` đã mất (verify đọc lại) |

---

## Chỗ hở (không sinh expected giả)

1. Module mới hay mở rộng #13 / #21? Route UI? → **Q-LUM-22**
2. Định dạng mẫu, placeholder, tiêu chí “giữ bố cục” → **Q-LUM-23**
3. Quyền mẫu (riêng/nhóm/hệ thống) → **Q-LUM-24**
4. Sinh từ mẫu có RAG + `[n]` không? → **Q-LUM-25**
5. 3 trường: bắt buộc? enum? sửa sau? → **Q-LUM-26**
6. Cá nhân hóa = chỉ 3 trường hay cả giọng/độ dài/instructions? Cách đo? → **Q-LUM-27**
7. Tài khoản cũ / hồ sơ trống mặc định? → **Q-LUM-28**
8. Có ≥2 user test cho A/B và cách ly? → **Q-LUM-15** (đã mở) + **Q-LUM-29** (alias nghề kế toán/pháp chế/QL)
9. Cho phép lane security (macro) / perf xuất đồng thời trên môi trường này? → **Q-LUM-18**, **Q-LUM-30**

---

## Checklist control (áp sau khi có UI thật)

Khi dò được màn hình: lấy đúng mục upload file, textbox, droplist, button Xuất, CRUD từ `checklist_case_theo_loai_control.md` — **giữ nguyên** case trong mục đã chọn; muốn bỏ → ghi vào lượt duyệt blueprint này.

Hiện **chưa có mock/UI** → chưa gắn số case control; lần gen sau duyệt sẽ bổ sung.

---

## Ước lượng sau duyệt In-scope (không gồm Đề xuất)

| Sheet | Nhóm | ~số case |
|---|---|---|
| Cá nhân hóa hồ sơ | A1–A5, A8 | 12–18 |
| Mẫu văn bản | B1–B3, B6–B7, C2 | 12–16 |
| Kết hợp | C1 | 2–4 |
| **Tổng In-scope** | | **~26–38** |
| Đề xuất (treo) | A6–A7, B4–B5, B8–B10 | ghi sheet riêng hoặc cột Phạm vi, **Not test** đến khi chốt |

---

## Dữ liệu tối thiểu (xem DATA-INVENTORY)

- 2 user khác hồ sơ (In-scope A3) — thiếu → BLOCKED A3/A8
- 1 bộ tài liệu nhỏ DONE + trợ lý (A5, C1)
- 3 file mẫu `.docx` thăm dò + 1 file hỏng/sai định dạng (B1–B7)

---

## Quyết định cần từ Phuong (trả lời một dòng)

```
duyệt In-scope
```
hoặc
```
duyệt tất cả (kể cả Đề xuất → gen sẵn, trạng thái Not test)
```
hoặc
```
trừ A8, B6; thêm …
```
