# Báo Dev (a Hoàng) — luồng dân khi hồ sơ bị trả lại

> **Nguồn:** BA confirm 2026-08-26 · câu **14** (QA làm rõ: “a Hoàng” = **Dev**).  
> **Không** gắn câu **5** (đã gửi → không sửa) hay câu **6** (không đồng ý KQ → mở HS mới).  
> Đối chiếu: `decisions.md` D-06 · `REVIEW-BA-CONFIRM.md` M-17 · theo dõi `pending/` **Q-MTTQ-62**.

---

## Việc cần Dev làm

Thêm **luồng phía người dân**: khi hồ sơ **bị trả lại** (từ chối đầu luồng), dân được **sửa và gửi lại**.

### Bối cảnh nghiệp vụ đã chốt (để Dev không nhầm)

| Tình huống | Hành vi đúng (đã chốt) | Nguồn |
|---|---|---|
| Kiến nghị **đã gửi** (đang xử lý bình thường) | **Không** sửa / rút / gửi bổ sung | Câu 5 · M-05 |
| Dân **không đồng ý kết quả** | **Mở hồ sơ mới** (không phản hồi trên HS cũ) | Câu 6 · M-06 |
| Hồ sơ **bị trả lại** / từ chối đầu luồng | Cần **sửa + gửi lại** (luồng mới — Dev) | Câu 14 · M-17 |
| “Không đạt” phía cơ quan | **Trả lại** cho xử lý chính xử lý lại; không gọi thu hồi; không giới hạn lần | M-20 |

### Phạm vi Dev cần thiết kế / code (QA cần Dev chốt lại khi làm)

1. **Trigger:** trạng thái / hành động nào = “bị trả lại” (từ Ban? từ MTTQ? từ đánh giá Không đạt trả về dân?) — map mã trạng thái UAT.
2. **UI dân:** màn nào cho sửa; field nào được sửa; tệp đính kèm có gửi lại không.
3. **Mã hồ sơ:** giữ mã cũ khi gửi lại, hay sinh mã mới? (Chuyển cấp đã chốt **giữ mã** — A-06; gửi lại sau trả lại **chưa** chốt.)
4. **Thông báo:** dân thấy gì trong tài khoản khi bị trả lại (đã chốt kênh TB trong TK).
5. **Giới hạn:** số lần dân gửi lại sau trả lại? (phía cơ quan M-20 = không giới hạn; phía dân **chưa** chốt.)
6. **Figma / API:** có frame chưa, hay Dev tự đề xuất rồi BA duyệt.

---

## Không thuộc handoff này

- Câu 5 — chỉ “Không” (không mở luồng sửa khi đã gửi bình thường).
- Câu 6 — chỉ “Mở hồ sơ mới” khi không đồng ý kết quả.
- Biên soạn Ban / dân xem bản sửa — QA ghi nhận tạm: dân **có xem được** (D-06 M-22).
- Audit retention — QA ghi nhận tạm: **vĩnh viễn** (D-06 audit).

---

*QA tổng hợp 2026-08-26 — gửi a Hoàng (Dev).*
