### L-34 · [Điểm danh thông minh][Danh sách] Lọc/tìm kiếm không reset khi rời màn rồi quay lại — **chỉnh trên ADO**

**Luật:** R-97 / checklist 13.2 #16 — lọc search ở A → sang B → về A thì phải reset bộ lọc của A về ban đầu

**Môi trường:** `https://i-attendance.ddns.net/sgddtlangson` · UI v1.1.2.2 · commit `ae0aa543` (cây làm việc bẩn) · 2026-12-24 · `admin_A`

**Tái hiện:** Mở màn danh sách A → lọc/search → menu sang Thống kê → menu về A → xem ô tìm / dropdown.

**Mong đợi:** Về A: ô tìm trống, bộ lọc về mặc định, danh sách chưa lọc, trang 1.

**Thực tế:** 11 màn giữ bộ lọc cũ. 6 màn giữ từ khóa `R97KHONGCO`; 5 màn giữ dropdown trường học.

**Case:** `R97_M03, R97_M07, R97_M25, R97_M04, R97_M11, R97_M15, R97_M24, R97_M16, R97_M17, R97_M06, R97_M29` · **Chạy lại:** `node projects/SmartAttend/automation/run-r97-filter-reset-v3.mjs`

**ADO:** chờ điền sau khi tạo
