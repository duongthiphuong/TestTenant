BÁNG CÁO RÀ SOÁT ISSUE - ĐÁNH GIÁ MỨC ĐỘ NGHIÊM TRỌNG
===================================================
Thời gian: 27/07/2026 - 27/09/2026
Người LOG: Phuong
Dữ liệu: Chỉ ĐỌC từ Azure DevOps

## 1. TỔNG QUÁT

| Mức độ | Số Issues | % |
|--------|-----------|-----|
| **Critical** | 5 | 6.2% |
| **High** | 7 | 8.6% |
| **Medium** | 42 | 51.9% |
| **Low** | 27 | 33.3% |
| **TỔNG** | **81** | **100%** |

## 2. PHÂN BỐ THEO PROJECT

| Project | Total | Critical | High | Medium | Low |
|---------|-------|----------|------|--------|-----|
| Lắng nghe dân nói | 45 | 4 | 2 | 24 | 15 |
| Lumina | 19 | 0 | 3 | 11 | 5 |
| eCabinet | 17 | 1 | 2 | 7 | 7 |

## 3. TOP 5 CRITICAL ISSUES (Cần fix ngay)

1. **#8127** [Lắng nghe dân nói] - Done
   - **Tiêu đề:** [Lắng nghe dân nói] : [iOS] Bàn phím OTP chỉ hiển thị keypad số, không hỗ trợ nhập OTP chứa chữ
   - **Lý do Critical:** Chặn người dùng đăng ký/đăng nhập (OTP có thể chứa chữ, nhưng bàn phím chỉ nhập số)
   - **Ngày tạo:** 22/9/2026
   - **State:** Done (đã fix)

2. **#8109** [Lắng nghe dân nói] - To Do
   - **Tiêu đề:** Lỗi cho phép nhập SĐT dạng số âm và chuyển sang màn hình xác nhận OTP
   - **Lý do Critical:** Validation sai - nhập -123 vẫn qua và tạo OTP (lỗi bảo mật/logic)
   - **Ngày tạo:** 21/9/2026
   - **State:** To Do (chưa fix)

3. **#8107** [Lắng nghe dân nói] - To Do
   - **Tiêu đề:** Hiển thị sai thông báo "Phiên OTP đã hết hạn" khi người dùng xác nhận lại OTP đã được sử dụng
   - **Lý do Critical:** Thông báo lỗi sai - gây nhầm lẫn, có thể chặn quá trình đăng nhập
   - **Ngày tạo:** 21/9/2026
   - **State:** To Do (chưa fix)

4. **#8072** [Lắng nghe dân nói] - To Do
   - **Tiêu đề:** Lỗi mất tiều đề bài tin tức ở mobile
   - **Lý do Critical:** Mất dữ liệu (tiêu đề tin tức biến mất) - ảnh hưởng hiển thị nội dung
   - **Ngày tạo:** 20/9/2026
   - **State:** To Do (chưa fix)

5. **#8002** [eCabinet] - To Do
   - **Tiêu đề:** Gửi Đăng Kí tài khoản báo lỗi 500
   - **Lý do Critical:** Lỗi 500 - chặn chức năng đăng ký tài khoản hoàn toàn
   - **Ngày tạo:** 28/8/2026
   - **State:** To Do (chưa fix)

## 4. TOP 7 HIGH ISSUES (Cần fix sớm)

1. **#8112** [Lắng nghe dân nói] - To Do: Lỗi không hiển thị số lần thử đăng nhập còn lại
2. **#7726** [Lumina] - Done: Thông báo lỗi validate sai nội dung + không đồng nhất ngôn ngữ
3. **#7695** [Lumina] - Done: Đổi mật khẩu user không work
4. **#7689** [Lumina] - Done: Drag file sai định dạng → báo 2 msg lỗi, Anh-Việt lẫn lộn
5. **#8004** [eCabinet] - To Do: Hiển thị sai số lượng phiên đang diễn ra
6. **#8003** [eCabinet] - To Do: Lỗi UI [web]
7. **#7998** [eCabinet] - Done: Lỗi UI [App]

## 5. TÓM TẮT THEO TRẠNG THÁI

| State | Số Issues |
|-------|-----------|
| Done | 53 |
| To Do | 24 |
| Ready For Test | 4 |

**Điều đáng chú ý:** 29.6% issues chưa fix (24 To Do + 4 Ready For Test)

## 6. PHƯƠNG PHÁP ĐÁNH GIÁ SEVERITY

**Critical (5 issues):** 
- Sập/treo hệ thống hoặc chức năng chính
- Lỗi 500
- Chặn đăng nhập/đăng ký (chức năng cốt lõi)
- Mất dữ liệu (tiêu đề, số liệu)
- Validation sai (chấp nhận giá trị invalid)
- Thông báo lỗi sai (gây nhầm lẫn người dùng)

**High (7 issues):**
- Chức năng chính không hoạt động đúng
- Không hiển thị thông tin quan trọng
- Sai kết quả/số liệu
- Đổi mật khẩu không work

**Medium (42 issues):**
- Lỗi phụ, giao diện
- UX sai
- Thông báo lẫn lộn (Anh-Việt)
- Localization sai

**Low (27 issues):**
- Typo
- UI nhẹ
- Aesthetic

## 7. KHO TĂNG

✓ Lắng nghe dân nói: Fix rate cao (75.6%, 34/45 Done), nhưng còn 4 Critical chưa fix
✓ Lumina: Fix rate rất cao (94.7%, 18/19 Done), quality tốt
⚠ eCabinet: Fix rate thấp (5.9%, 1/17 Done), 16 issues chưa fix - cần ưu tiên
⚠ GovServices-Platform: Không log issue trong khoảng thời gian

## 8. ĐỀ XUẤT

1. **Ưu tiên fix 5 Critical issues ngay** (đặc biệt #8109, #8107, #8072 ở Lắng nghe dân nói, #8002 ở eCabinet)
2. **eCabinet cần chú ý** - tỷ lệ fix thấp, 16 To Do chưa động
3. **Lumina đang đi đúng track** - tiếp tục maintain
4. **Lắng nghe dân nói** - chủ yếp đã fix, còn fix mấy cái cuối

---

**Ghi chú:**
- Tất cả dữ liệu lấy từ Azure DevOps API (WIQL query)
- Severity được đánh giá TỰ ĐỘNG dựa trên nội dung title/description
- Yêu cầu: Chỉ ĐỌC, không sửa đổi work item
