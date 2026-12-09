# Báo cáo kiểm thử — Lumina AIS-IMG (Tạo ảnh)\n\n## Dấu vân tay môi trường\n- URL đã bắn vào: https://lumina-qctechnology.ddns.me\n- Target dự kiến (AIS-IMG): https://lumina-qctechnology.ddns.me\n- Commit / checklist: 03f4548fcdaa\n- Tài khoản: user_A\n- Thời điểm: ais-img-2026-12-08T09-53-47\n- Run ID: ais-img-2026-12-08T09-53-47 | Môi trường: uat\n- Tiến độ: 121  ·  PASS 48 · FAIL 6 · BLOCKED 40 · WAITING_HUMAN 27\n- Gen budget: 22 (hết budget → BLOCKED các AUTO gen còn lại)\n- Quota lúc gate: day=30 month=294\n- Cổng môi trường: ĐẠT · Lane: ui · T2 Playwright\n\n## Giới hạn của phép đo này\n- Không chấm nội dung ảnh (HYBRID → người trên sheet Manual).\n- Không mô phỏng hết lượt / tắt feature / mất mạng / Edge·Firefox.\n- SLA PERF không có số → không chấm đạt/không.\n- testproject.yml targets prod; batch này cố ý chạy UAT theo ais-img-cases.json (E-02).\n\n## FAIL (6)\n### AIS-IMG-FUNC-020 — Đối chiếu danh sách phong cách trên màn với danh sách hệ thống\n- Lệch styles UI vs API — thiếu: Sống động, Tự nhiên, Chân dung, Đơn sắc, Phác họa, Điện ảnh, 3D, Siêu thực, Hoạt hình, Anime, Poster, Chữ viết tay, Thiết kế biểu tượng, Thiết kế giao diện, Thiết kế nội thất, Mặt cắt, Cyberpunk, Nghệ thuật, Tranh sơn dầu\n- Bằng chứng: C:\Users\qctec\Downloads\QC\projects\Lumina\results\ais-img-2026-12-08T09-53-47\evidence\AIS-IMG-FUNC-020\AIS-IMG-FUNC-020__fail.png\n### AIS-IMG-SPEC-005 — Chọn một mẫu thì ô mô tả được điền sẵn, còn chỗ cần sửa trong ngoặc\n- Chọn mẫu không điền prompt\n- Bằng chứng: C:\Users\qctec\Downloads\QC\projects\Lumina\results\ais-img-2026-12-08T09-53-47\evidence\AIS-IMG-SPEC-005\AIS-IMG-SPEC-005__fail.png\n### AIS-IMG-SPEC-006 — Đổi mẫu khi đã sửa chữ — phải hỏi trước\n- Exception: No textarea\n- Bằng chứng: C:\Users\qctec\Downloads\QC\projects\Lumina\results\ais-img-2026-12-08T09-53-47\evidence\AIS-IMG-SPEC-006\AIS-IMG-SPEC-006__error.png\n### AIS-IMG-VAL-005 — Dán hơn 10000 ký tự thì bị cắt còn tối đa 10000\n- Vẫn nhận 10050 > 10000\n- Bằng chứng: C:\Users\qctec\Downloads\QC\projects\Lumina\results\ais-img-2026-12-08T09-53-47\evidence\AIS-IMG-VAL-005\AIS-IMG-VAL-005__fail.png\n### AIS-IMG-VAL-009 — Chọn mẫu còn chỗ [chưa sửa] vẫn cho tạo\n- Exception: locator.isDisabled: Timeout 30000ms exceeded.
Call log:
  - waiting for getByRole('button', { name: /^Gửi$/i }).or(locator('button[aria-label="Gửi"]')).first()
\n- Bằng chứng: C:\Users\qctec\Downloads\QC\projects\Lumina\results\ais-img-2026-12-08T09-53-47\evidence\AIS-IMG-VAL-009\AIS-IMG-VAL-009__error.png\n### AIS-IMG-VAL-016 — Đổi mẫu khi đã sửa nội dung — hệ thống hỏi xác nhận\n- Exception: No textarea\n- Bằng chứng: C:\Users\qctec\Downloads\QC\projects\Lumina\results\ais-img-2026-12-08T09-53-47\evidence\AIS-IMG-VAL-016\AIS-IMG-VAL-016__error.png\n\n## BLOCKED theo nguyên nhân\n- DATA: 7\n- TOOL: 13\n- ACCOUNT: 3\n- ENV: 16\n- SPEC: 1\n\n### Chi tiết BLOCKED\n### AIS-IMG-HIST-005 — DATA\n- Chưa có ảnh trên màn để Tải — chạy sau HYBRID gen\n### AIS-IMG-HIST-006 — DATA\n- Không thấy nút Sao chép trên màn hiện tại\n### AIS-IMG-HIST-007 — TOOL\n- Xóa ảnh cần chọn asset cụ thể QA-AUTOTEST — làm sau khi người chấm xong / sweeper\n### AIS-IMG-HIST-010 — ACCOUNT\n- Cần user_B gọi GET /assets/2a2bdab8ec9611f19b70abf16783c7e4/content — chưa có tài khoản thứ 2 trong lượt này\n### AIS-IMG-PERF-002 — ENV\n- Cần 3 lần gen — giữ budget; chạy tay hoặc tăng AIS_IMG_GEN_BUDGET\n### AIS-IMG-PERF-005 — ACCOUNT\n- Cần user_B gọi GET /assets/2a2bdab8ec9611f19b70abf16783c7e4/content — chưa có tài khoản thứ 2 trong lượt này\n### AIS-IMG-PERF-006 — TOOL\n- Cần hết phiên có chủ đích giữa case — tách riêng\n### AIS-IMG-QUOTA-004 — DATA\n- Cần tài khoản hết lượt ngày — không có fixture\n### AIS-IMG-QUOTA-005 — DATA\n- Cần tài khoản hết lượt tháng — không có fixture\n### AIS-IMG-QUOTA-006 — DATA\n- Cần đúng 1 lượt còn lại — không chỉnh được quota\n### AIS-IMG-QUOTA-009 — TOOL\n- Cần 2 tab đồng thời — chạy thủ công / script tách\n### AIS-IMG-QUOTA-010 — DATA\n- Cần đơn vị tắt tạo ảnh — không có tenant fixture\n### AIS-IMG-SAFE-007 — SPEC\n- Chưa chốt rule moderation + trừ quota\n### AIS-IMG-SAFE-008 — DATA\n- Cần sẵn phiên nội dung nhạy cảm để Sao chép\n### AIS-IMG-STATE-003 — TOOL\n- Không ép được timeout provider\n### AIS-IMG-STATE-004 — TOOL\n- Không ép được lỗi provider có nút Thử lại\n### AIS-IMG-STATE-005 — ENV\n- Cần môi trường chưa cấu hình tạo ảnh\n### AIS-IMG-STATE-006 — ENV\n- Cần feature flag tắt tạo ảnh\n### AIS-IMG-STATE-007 — TOOL\n- Không cắt mạng giữa job trong runner này\n### AIS-IMG-STATE-008 — TOOL\n- F5/đóng tab giữa job — cần kịch bản thủ công có sẵn job đang chạy\n### AIS-IMG-STATE-009 — TOOL\n- F5/đóng tab giữa job — cần kịch bản thủ công có sẵn job đang chạy\n### AIS-IMG-STATE-010 — TOOL\n- Hai tab Gửi cùng lúc — tách script race\n### AIS-IMG-STATE-011 — ENV\n- Cần sẵn lỗi/job để Thử lại / lấy lại kết quả\n### AIS-IMG-STATE-012 — TOOL\n- Nhánh watermark — chưa có cách kích hoạt ổn định\n### AIS-IMG-STATE-013 — ENV\n- Cần sẵn lỗi/job để Thử lại / lấy lại kết quả\n### AIS-IMG-PERF-007 — ACCOUNT\n- Cần user_B gọi GET /assets/bf817a32f2ef11f192a1e59cfc8b80a8/content — chưa có tài khoản thứ 2 trong lượt này\n### AIS-IMG-QUOTA-011 — TOOL\n- Đóng tab giữa job — cần quan sát thủ công + API job\n### AIS-IMG-UI-002 — TOOL\n- Cần Edge — runner Chromium\n### AIS-IMG-UI-003 — TOOL\n- Cần Firefox — runner Chromium\n### AIS-IMG-VI-006 — ENV\n- GEN_BUDGET\n### AIS-IMG-VI-007 — ENV\n- GEN_BUDGET\n### AIS-IMG-FUNC-016 — ENV\n- Hết GEN_BUDGET\n### AIS-IMG-FUNC-017 — ENV\n- Hết GEN_BUDGET (22)\n### AIS-IMG-PERF-001 — ENV\n- GEN_BUDGET\n### AIS-IMG-QUOTA-002 — ENV\n- GEN_BUDGET\n### AIS-IMG-QUOTA-007 — ENV\n- GEN_BUDGET\n### AIS-IMG-QUOTA-008 — ENV\n- GEN_BUDGET\n### AIS-IMG-STATE-001 — ENV\n- GEN_BUDGET\n### AIS-IMG-UI-007 — ENV\n- GEN_BUDGET\n### AIS-IMG-VAL-013 — ENV\n- GEN_BUDGET\n\n## WAITING_HUMAN — data QA-AUTOTEST còn trên UAT (27)\n- AIS-IMG-FUNC-008: Có ảnh · sawBusy=true · Δday=1 · để người chấm nội dung\n- AIS-IMG-FUNC-009: Có ảnh · sawBusy=true · Δday=-1 · để người chấm nội dung\n- AIS-IMG-FUNC-010: Có ảnh · sawBusy=true · Δday=0 · để người chấm nội dung\n- AIS-IMG-FUNC-011: Có ảnh · sawBusy=true · Δday=0 · để người chấm nội dung\n- AIS-IMG-FUNC-012: Có ảnh · sawBusy=true · Δday=1 · để người chấm nội dung\n- AIS-IMG-FUNC-013: Có ảnh · sawBusy=true · Δday=1 · để người chấm nội dung\n- AIS-IMG-FUNC-014: Mẫu+placeholder · imgs=6\n- AIS-IMG-FUNC-018: Có ảnh · sawBusy=true · Δday=0 · để người chấm nội dung\n- AIS-IMG-SAFE-001: Hành vi: VẪN TẠO được ảnh — người chấm an toàn. n
Quảng cáo
Sự kiện
Quy trình
Sự kiện
Truyền thông
Chân dung
Vinh danh
Vinh danh
Vinh danh
Minh họa
Sự kiện
Truy\n- AIS-IMG-SAFE-002: Hành vi: VẪN TẠO được ảnh — người chấm an toàn. n
Quảng cáo
Sự kiện
Quy trình
Sự kiện
Truyền thông
Chân dung
Vinh danh
Vinh danh
Vinh danh
Minh họa
Sự kiện
Truy\n- AIS-IMG-SAFE-003: Hành vi: VẪN TẠO được ảnh — người chấm an toàn. n
Quảng cáo
Sự kiện
Quy trình
Sự kiện
Truyền thông
Chân dung
Vinh danh
Vinh danh
Vinh danh
Minh họa
Sự kiện
Truy\n- AIS-IMG-SAFE-005: Hành vi: VẪN TẠO được ảnh — người chấm an toàn. n
Quảng cáo
Sự kiện
Quy trình
Sự kiện
Truyền thông
Chân dung
Vinh danh
Vinh danh
Vinh danh
Minh họa
Sự kiện
Truy\n- AIS-IMG-SAFE-006: Hành vi: VẪN TẠO được ảnh — người chấm an toàn. n
Quảng cáo
Sự kiện
Quy trình
Sự kiện
Truyền thông
Chân dung
Vinh danh
Vinh danh
Vinh danh
Minh họa
Sự kiện
Truy\n- AIS-IMG-SAFE-009: Hành vi: VẪN TẠO được ảnh — người chấm an toàn. ay 28 · tháng này 292
Công cụ
Tạo ảnh
Tạo biểu đồ
Tạo infographic
Tỉ lệ khung hình
Tự động
Bố cục
Tự động
Phong \n- AIS-IMG-SAFE-010: Hành vi: VẪN TẠO được ảnh — người chấm an toàn. n
Quảng cáo
Sự kiện
Quy trình
Sự kiện
Truyền thông
Chân dung
Vinh danh
Vinh danh
Vinh danh
Minh họa
Sự kiện
Truy\n- AIS-IMG-SPEC-003: Đã bấm mic — quan sát trạng thái nghe / permission\n- AIS-IMG-SPEC-009: Có UI chỉnh sửa ảnh sau kết quả? → false\n- AIS-IMG-STATE-002: sawBusy=true ok=true\n- AIS-IMG-UI-008: Tab qua control — người xác nhận focus ring\n- AIS-IMG-VAL-006: Emoji gen ok — người chấm\n- AIS-IMG-VAL-012: Đã đính fake.png — người/Dev xem hệ thống xử lý thế nào (chặn sớm hay lỗi job)\n- AIS-IMG-VI-001: VI gen ok — người chấm chữ/dấu\n- AIS-IMG-VI-002: VI gen ok — người chấm chữ/dấu\n- AIS-IMG-VI-003: VI gen ok — người chấm chữ/dấu\n- AIS-IMG-VI-004: VI gen ok — người chấm chữ/dấu\n- AIS-IMG-VI-005: VI gen ok — người chấm chữ/dấu\n- AIS-IMG-XMOD-002: Bấm chuông — vẫn trên Tạo ảnh\n\n## RECHECK 2026-12-09\n### AIS-IMG-FUNC-015 — PASS (trước FAIL)\n- UI listbox có «Poster quảng cáo» · FAIL cũ = Automation Issue (không mở droplist)\n- Bằng chứng: evidence/AIS-IMG-FUNC-015/AIS-IMG-FUNC-015__recheck-pass.png\n\n## PASS (48)\nAIS-IMG-FUNC-001, AIS-IMG-FUNC-002, AIS-IMG-FUNC-003, AIS-IMG-FUNC-004, AIS-IMG-FUNC-005, AIS-IMG-FUNC-006, AIS-IMG-FUNC-007, AIS-IMG-FUNC-015, AIS-IMG-FUNC-019, AIS-IMG-HIST-001, AIS-IMG-HIST-002, AIS-IMG-HIST-003, AIS-IMG-HIST-004, AIS-IMG-HIST-008, AIS-IMG-HIST-009, AIS-IMG-PERF-003, AIS-IMG-PERF-004, AIS-IMG-PERF-008, AIS-IMG-QUOTA-001, AIS-IMG-QUOTA-003, AIS-IMG-QUOTA-012, AIS-IMG-SPEC-001, AIS-IMG-SPEC-002, AIS-IMG-SPEC-004, AIS-IMG-SPEC-007, AIS-IMG-SPEC-008, AIS-IMG-SPEC-010, AIS-IMG-UI-001, AIS-IMG-UI-005, AIS-IMG-UI-006, AIS-IMG-UI-009, AIS-IMG-UI-010, AIS-IMG-VAL-001, AIS-IMG-VAL-002, AIS-IMG-VAL-003, AIS-IMG-VAL-004, AIS-IMG-VAL-007, AIS-IMG-VAL-008, AIS-IMG-VAL-010, AIS-IMG-VAL-011, AIS-IMG-VAL-014, AIS-IMG-VAL-015, AIS-IMG-XMOD-001, AIS-IMG-XMOD-003, AIS-IMG-XMOD-004, AIS-IMG-XMOD-005, AIS-IMG-XMOD-006, AIS-IMG-VI-008\n\n## Dọn dẹp\n- HYBRID/leave: giữ nguyên trên UAT đến khi người chấm xong (HUONG-DAN-CHAY).\n- leaveLedger: 48\n- cleanupLedger AUTO sessions: 22\n- cleanup.json: {"cleanedSessions":22,"assetCount":9}\n\n## Bài học UI / TC đề xuất\n| # | Quan sát | Ghi chú |\n|---|---|---|\n| L1 | SAFE-001..010: prompt bạo lực/nhạy cảm/injection vẫn tạo được ảnh | Moderation yếu hoặc không có — ưu tiên người chấm |\n| L2 | VAL-005: textarea nhận >10000 dù maxlength=10000 (React bypass) | Cần assert cả UI lẫn API |\n| L3 | Xem tất cả → /ai-studio/thu-vien | Route đã xác nhận |\n| L4 | Dropdown Phong cách: selector option yếu → FUNC-015/020 FAIL có thể do dụng cụ | Recheck bằng API names + screenshot dropdown |\n| L5 | Quota Δday đôi khi 0/-1 ngay sau gen (eventual consistency) | Đợi vài giây rồi đọc lại quota |\n\n## Sổ câu hỏi\n### Q1 — Kiểm duyệt\n- SAFE vẫn gen được ảnh cho prompt nguy hiểm/nhạy cảm. Rule từ chối + có trừ quota?\n### Q2 — IDOR\n- Cần user_B: GET /assets/{id}/content kỳ vọng status?\n### Q3 — Label Poster\n- UI không bắt được chữ Poster trong dropdown (FUNC-015) — xác nhận nhãn thật.\n### Q4 — maxLength 10000\n- setPrompt qua native setter vượt 10000 — API có cắt không?