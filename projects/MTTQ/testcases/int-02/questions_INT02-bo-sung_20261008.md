# Câu hỏi chờ trả lời — INT-02 bổ sung: file câu trả lời · hủy rồi tiếp nhận lại · ô upload kết quả

Sinh ngày 2026-10-08 cùng bộ `INT02_311…390` (sheet «phân quyền»). Mã gắn sổ gốc `pending/README.md`.
Mỗi câu chưa có đáp án thì case liên quan ghi nhận hành vi (`[PENDING]`) hoặc `Blocked`, không chấm Failed.

| Mã | Câu hỏi | TC bị ảnh hưởng | Cần ai trả lời |
|---|---|---|---|
| Q-MTTQ-168 | ADMIN_HDND / ADMIN_UBND có được đính file câu trả lời vào kết quả giải quyết của hồ sơ đang ở đơn vị thuộc khối mình (vd ADMIN_UBND với hồ sơ ở Sở B5) không? | 2 TC chưa sinh (nhánh `⚠0` UC-01) | BA |
| Q-MTTQ-169 | Form kết quả nhận những định dạng file nào? Kiểm theo đuôi hay theo nội dung? Đuôi chữ hoa (`.PDF`) có nhận không? | `334` chỉ ghi nhận; 4 nhánh `⚠0`; nhánh dự phòng «.pdf bị từ chối → Blocked» ở 311–317, 337, 343, 344 | BA / Dev |
| Q-MTTQ-170 | Dung lượng tối đa của một file kết quả là bao nhiêu? File 0 KB có được nhận không? | `346`, `347` (nhánh lưu được) chỉ ghi nhận; 2 nhánh `⚠0` (MAX, MAX + 1); `350–352` Blocked nếu file 20 MB bị từ chối | BA / Dev |
| Q-MTTQ-171 | File câu trả lời có bắt buộc khi nhập kết quả không? Một hay nhiều file, tối đa bao nhiêu file? | `348` chỉ ghi nhận; `338`, `349` một phần; nhóm §10.2 nhiều file (≈17 TC) chưa sinh | BA / Dev |
| Q-MTTQ-172 | «Sửa kết quả giải quyết» kèm file mới: file đính lần trước còn trên kết quả không, đường dẫn cũ còn tải được không? | `318` chỉ ghi nhận | BA |
| Q-MTTQ-173 | File đính vào kết quả giải quyết (và hồ sơ) có phải quét mã độc / cách ly không? | `356` chỉ ghi nhận | BA / Dev |
| Q-MTTQ-174 | Sau khi đơn vị nhập kết quả đã bấm chuyển hồ sơ khỏi bước của mình (vd Sở rời B5), còn sửa được kết quả và file câu trả lời không? | `321` chỉ ghi nhận | BA |
| Q-MTTQ-175 | File đã bấm «Tải lên» trong hộp thoại «Thêm file đính kèm» nhưng người dùng «Hủy» form / F5, không «Lưu nháp» — file còn gắn vào kết quả, bị xóa, hay nằm lại máy chủ? | `360` chỉ ghi nhận | BA / Dev |
| Q-MTTQ-176 | Xóa mềm hồ sơ có xóa file kết quả đã tải lên không? Có API / màn nào xem hoặc xóa file theo documentId không? | Dọn dữ liệu (D-02) mọi case có «Tải lên» | Dev |
| Q-MTTQ-177 | «Số văn bản» tối đa bao nhiêu ký tự (DOM đang 128)? «Ngày văn bản» có bắt buộc không, có cho ngày tương lai không, định dạng nào? | `365–370`, `372` chỉ ghi nhận | BA |
| Q-MTTQ-178 | Nhiều file kết quả: hai file trùng tên thì sao? Chọn lẫn file hợp lệ và không hợp lệ thì từ chối cả lô hay chỉ file lỗi? Thứ tự hiển thị theo gì? Có giới hạn tổng dung lượng không? | `373`, `386–388` chỉ ghi nhận; nhánh tổng dung lượng chưa sinh | BA / Dev |

Câu có sẵn trong sổ, bộ này cũng phụ thuộc:

| Mã | Ảnh hưởng ở bộ bổ sung |
|---|---|
| Q-MTTQ-164 | Ai / nút nào / về bước nào khi tiếp nhận lại hồ sơ đã hủy — `326` chỉ chấm «có đường tiếp nhận lại», phần còn lại ghi nhận; `327–332` phụ thuộc 326; charter ET-01 |
| Q-MTTQ-97 | Luồng xã của UC-02 (hủy rồi tiếp nhận lại) chưa sinh |

Tài khoản `QA-AT-*` đăng nhập được 12/12 từ 08/10 sau khi QA sửa `.env`.

Quan sát UAT 08/10 13:33 (không phải spec, không dùng làm ngưỡng): hộp thoại ghi «Tối đa 10 tệp, mỗi tệp không quá 50 MB» — liên quan Q-170, Q-171.
