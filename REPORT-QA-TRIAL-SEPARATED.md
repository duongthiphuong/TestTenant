BÁNG CÁO THỐNG KÊ BUG - THỬ VIỆC QA
=====================================
Thời gian: 27/07/2026 - 27/09/2026
Người tạo: Phuong

## 1. BẢNG TỔNG HỢP

| Project | Tổng Issues | Critical | High | Đã Fix | To Do | Ready 4 Test |
|---------|------------|----------|------|--------|-------|-------------|
| Lắng nghe dân nói | 45 | 0 | 0 | 34 | 7 | 4 |
| Lumina | 19 | 0 | 0 | 18 | 1 | 0 |
| eCabinet | 17 | 0 | 0 | 1 | 16 | 0 |
| GovServices-Platform | 0 | 0 | 0 | 0 | 0 | 0 |
| **TỔNG CỘNG** | **81** | **0** | **0** | **53** | **24** | **4** |

## 2. CHI TIẾT THEO PROJECT

### Lắng nghe dân nói (Project thực tế)
- **Tổng:** 45 issues
- **Đã fix:** 34 (75.6%)
- **Chưa fix:** 11 (7 To Do + 4 Ready For Test)
- **High/Critical:** 0
- **Trạng thái:** To Do: 7, Done: 34, Ready For Test: 4

### Lumina
- **Tổng:** 19 issues
- **Đã fix:** 18 (94.7%)
- **Chưa fix:** 1 (To Do)
- **High/Critical:** 0
- **Trạng thái:** To Do: 1, Done: 18

### eCabinet (Họp không giấy)
- **Tổng:** 17 issues
- **Đã fix:** 1 (5.9%)
- **Chưa fix:** 16 (To Do)
- **High/Critical:** 0
- **Trạng thái:** To Do: 16, Done: 1

### GovServices-Platform (Thôn bản số)
- **Tổng:** 0 issues do Phuong tạo trong khoảng thời gian

## 3. TOP 5 ISSUES LẮNG NGHE DÂN NÓI (Chưa fix)

1. **#8132**
   - Tiêu đề: [ Lắng nghe dân nói] [web] Banner bị che
   - State: To Do
   - Ngày tạo: 22/9/2026
   - Severity: N/A
   - Mô tả: Step: Mở trang web, check banner Actual: đang bị che, k hiển thị đầy đủ&nbsp;  expet: hiển thị đầy đủ , k được che 

2. **#8113**
   - Tiêu đề: [Lắng nghe dân nói] Tài khoản bị khóa trong thời gian vượt quá 30 phút sau khi nhập sai mật khẩu 5 lần
   - State: To Do
   - Ngày tạo: 21/9/2026
   - Severity: N/A
   - Mô tả: Steps: Đăng nhập bằng tài khoản hợp lệ. Nhập sai mật khẩu liên tiếp 5 lần. Kiểm tra thời điểm tài khoản bị khóa.

3. **#8112**
   - Tiêu đề: [Lắng nghe dân nói] Lỗi không hiển thị số lần thử đăng nhập còn lại khi nhập sai mật khẩu
   - State: To Do
   - Ngày tạo: 21/9/2026
   - Severity: N/A

4. **#8109**
   - Tiêu đề: [ Lắng nghe dân nói] ] Lỗi cho phép nhập SĐT dạng số âm và chuyển sang màn hình xác nhận OTP
   - State: To Do
   - Ngày tạo: 21/9/2026
   - Severity: N/A

5. **#8104**
   - Tiêu đề: [Lắng nghe dân nói] Bổ sung thêm " Gửi lại" khi vừa gửi OTP
   - State: Ready For Test
   - Ngày tạo: 21/9/2026
   - Severity: N/A

## 4. GHI CHÚ VÀ GIỚI HẠN

✓ Dữ liệu: Chỉ ĐỌC từ Azure DevOps, không sửa đổi
✓ Chỉ thống kê issues do chính **Phuong LOG (tạo)**
✓ Work item type: 'Issue' (các project không dùng 'Bug')
✓ Tổng cộng: 81 issues

⚠ Severity: Chủ yếu 'N/A' (không có High/Critical)
⚠ Reopen: Không có dữ liệu trực tiếp từ WIQL (cần kiểm tra history)
⚠ Test Case/Test Plan: 0 items do Phuong tạo (không có dữ liệu)
⚠ GovServices-Platform: 0 issues - có thể dùng loại work item khác

## 5. WIQL ĐANG DÙNG

```sql
Select [System.Id], [System.Title], [System.State], [System.CreatedBy], [System.CreatedDate]
From WorkItems 
Where [System.TeamProject] IN ('Portal', 'Lumina', 'eCabinet', 'GovServices-Platform')
  And [System.WorkItemType] = 'Issue'
  And [System.CreatedBy] Contains 'Phuong'
  And [System.CreatedDate] >= '2026-07-27'
  And [System.CreatedDate] <= '2026-09-27'
```

**Lưu ý:** Từ Portal, chỉ lấy issues có Title chứa "Lắng nghe dân nói" để tránh lẫn với Portal giáo dục (được log từ file Excel).
