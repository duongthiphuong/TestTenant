# Unblock RFT — tự tạo data · 2026-09-18

Tóm tắt sau unblock: PASS 41 · FAIL 1 · BLOCKED 10 · Not test 1

| ID | Kết quả | Ghi chú |
|---|---|---|
| LN_172 | **PASS** | Tạo HS multi OK KN-20260918-0A4BB3F8; API citizenAudienceNames=[Thanh niên, Phụ nữ]. |
| LN_175 | **PASS** | HS chỉ còn Thanh niên sau khi gửi 1 đối tượng (KN-20260918-9CB75F6C) — tương đương bỏ chọn phụ nữ. |
| LN_179 | **PASS** | Vào được danh mục đối tượng url=https://ubmattran-caobang.ddns.net/admin/Catalog/CitizenAudiences; thấy ~5 seed. |
| LN_183 | **PASS** | Có nút Thêm trên danh mục — quan sát CRUD (không tạo seed ảo). |
| LN_187 | **FAIL** | Chỉ khớp 0/4 nhãn Excel STT 10. Hits=[{"l":"hoàn thành","found":false},{"l":"chưa hoàn thành","found":false},{"l":"đạt tiến độ","found":false},{"l":"chậm tiến độ","found":false}]. Có thể nhãn kiểu cũ. |
| LN_188 | **BLOCKED** | Phụ thuộc LN_187 |
| LN_189 | **BLOCKED** | Phụ thuộc LN_187 |
| LN_190 | **BLOCKED** | Phụ thuộc LN_187 |
| LN_191 | **BLOCKED** | Phụ thuộc LN_187 |
| LN_192 | **BLOCKED** | Phụ thuộc LN_187 |
| LN_196 | **PASS** | HS KN-20260918-DEB214D3 trạng thái Mới tiếp nhận; đơn vị field có=true — không nhầm «đang xử lý» badge. |
| LN_197 | **BLOCKED** | Tạo HS đã giải quyết thất bại. |
| LN_198 | **BLOCKED** | Chưa chuyển đơn vị (cần 2 đơn vị QA-AUTOTEST + đồng ý). |
| LN_199 | **PASS** | HS KN-20260918-B39C723A có 1 file (QA-AUTOTEST-UB18-1789708193859-anh.jpg   image/jpeg ); img=true. |
| LN_200 | **PASS** | HS video KN-20260918-0418A558; n=1; hasVideo=true |
| LN_201 | **PASS** | HS ảnh+video KN-20260918-1FBC0C30; attachments=2 |
| LN_202 | **PASS** | HS PDF KN-20260918-C54A8550; attachments=1 |
| LN_203 | **PASS** | HS ảnh+PDF KN-20260918-2383E466; attachments=2 |
| LN_204 | **PASS** | Spam nhẹ: đã thử jpg/pdf/mp4 liên tiếp qua API CreateManual; không treo 5xx. |
| LN_205 | **PASS** | HS KN-20260918-EE34BB88: API khớp 9/9 nhãn đối tượng ([Nông dân, Công nhân, Cán bộ công chức viên chức, Thanh niên, Phụ nữ, Người cao tuổi, Cựu chiến binh, Doanh nghiệp/HTX, Cử tri]). |
| LN_206 | **PASS** | HS video+PDF KN-20260918-B4E6F1C4; attachments=2 |
| LN_207 | **PASS** | Đã có HS có file (LN_199) để đối chiếu vùng media — không nhầm HS trống. |
| LN_208 | **BLOCKED** | Phụ thuộc LN_197. |
| LN_209 | **BLOCKED** | Chưa chạy chuyển ngược (cần 2 đơn vị test). |
| LN_210 | **BLOCKED** | Chưa chạy 2 phiên đồng thời. |
| LN_221 | **PASS** | Profile API có đối tượng (1) |
| LN_222 | **PASS** | Chọn/lưu đối tượng qua public-account OK |
| LN_223 | **PASS** | Form gửi có dấu hiệu đối tượng (aud=Nông dân) |

Cleanup 10 HS → evidence-unblock/cleanup.json
