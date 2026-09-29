/**
 * Bộ TC Đổi mật khẩu — sau QA duyệt «tất cả» #1–#26 (2026-09-25).
 * KHÔNG gồm TC phát sinh #27–#37 (ngoài blueprint — chờ QA gọi tên riêng).
 * Prefix DMK_ · blueprint_doi-mat-khau_20260925.md
 */
const PRE_WEB =
  '- BASE_URL UAT `https://ubmattran-caobang.ddns.net/` (E-02)\n' +
  '- Alias mật khẩu tra `account.md` / biến môi trường — KHÔNG ghi mật khẩu thật vào TC hay file kết quả (D-04)';

const MK_MOI_RULE =
  '- `<MK_MOI_n>` sinh lúc chạy = tiền tố `QaAt` + 8 ký tự ngẫu nhiên [A-Za-z0-9] + `@` + 2 chữ số\n' +
  '  Chỉ lưu vào `account.md` local sau khi đổi thành công — KHÔNG ghi giá trị vào TC/báo cáo (D-04)';

const POLICY_DAN =
  '- Policy độ dài/min ký tự dân chưa chốt (Q-MTTQ-66) → «MK mới hợp lệ» = chuỗi theo quy tắc `<MK_MOI_n>` ở trên, không tự đặt ngưỡng số';

const POLICY_CANBO =
  '- Policy MK cán bộ = cấu hình ABP Identity (chưa đọc trên Settings) — không bịa ngưỡng min; maxLength=128 lấy từ probe HTML 2026-09-25';

const FIX_DAN =
  '- Fixture trong-batch `dan_dmk` = `QA-AUTOTEST-dan-dmk-<stamp>` (hoặc `QA-AUTOTEST-dan-mumu-*` tạo mới cho đợt)\n' +
  '  Dùng chung từ DMK_01…DMK_28 (và App) — KHÔNG dọn giữa chuỗi; KHÔNG dùng `dan_A`\n' +
  '- Tạo trước chuỗi (admin API / ĐK) với MK ban đầu trong `account.md` local; MustChangePassword=false';

const FIX_CANBO =
  '- Fixture trong-batch `canbo_dmk` = `QA-AUTOTEST-dmk-canbo-<stamp>`\n' +
  '  Tạo tại `/admin/Identity/Users`: 1 vai trò MTTQ xã, 1 đơn vị test, `extraProperties.MustChangePassword=false`\n' +
  '  Dùng từ DMK_12…DMK_17 — KHÔNG dọn giữa chuỗi; KHÔNG dùng `QA-AT-mttq-xa-a` (FIX-14)\n' +
  '- Ghi người tạo vào báo cáo lượt chạy';

const PRE_MUMU =
  '- App `caobang.langnghedannoi` trên MuMu (`127.0.0.1:16384` hoặc host đang dùng)\n' +
  '- Ghi versionName/versionCode vào báo cáo (E-02)\n' +
  '- Login App bằng **username** (không Fail oan nếu SĐT ĐN lỗi — Q-MTTQ-82)\n' +
  '- Che PII trên ảnh chụp trước khi lưu (UAT có dữ liệu công dân)';

const FAILSAFE_AM =
  '- Nếu bước submit báo **thành công** dù đang test case âm → dừng, ghi Failed, admin hoàn nguyên MK ngay, cập nhật `account.md`';

const TEST_CASES = [
  // ══════════════ UC-01 Web dân ══════════════
  {
    group: 'UC-01 Web dân — modal Đổi MK › [EP] Lớp tương đương — ba field mật khẩu',
    id: 'DMK_01',
    caseName: '[Web] Đổi MK thành công khi MK hiện tại đúng, MK mới và xác nhận khớp',
    priority: 'High',
    prerequisites: `${PRE_WEB}\n${POLICY_DAN}\n${MK_MOI_RULE}\n${FIX_DAN}\n- Đã đăng nhập cổng dân bằng username của dan_dmk`,
    steps:
      '1. Mở menu tài khoản (tên hiển thị góc phải)\n' +
      '2. Bấm «Đổi mật khẩu»\n' +
      '3. Nhập MK hiện tại đúng (alias mk_cu của dan_dmk trong account.md)\n' +
      '4. Sinh `<MK_MOI_1>` theo quy tắc; nhập vào «Mật khẩu mới»\n' +
      '5. Nhập lại cùng `<MK_MOI_1>` vào «Xác nhận mật khẩu mới»\n' +
      '6. Bấm «Đổi mật khẩu»\n' +
      '7. Đăng xuất\n' +
      '8. Đăng nhập lại bằng username dan_dmk và `<MK_MOI_1>`',
    expectedResult:
      '2. Modal/form Đổi MK hiện đủ 3 field: Mật khẩu hiện tại · Mật khẩu mới · Xác nhận mật khẩu mới\n' +
      '6. Hệ báo đổi thành công (ghi nguyên văn thông báo) — không còn lỗi validation trên form\n' +
      '8. Đăng nhập thành công, thấy tên tài khoản trên header\n' +
      '★ Cập nhật mk của dan_dmk trong account.md local = `<MK_MOI_1>`; không ghi MK vào file kết quả',
  },
  {
    group: 'UC-01 Web dân — modal Đổi MK › [EP] Lớp tương đương — ba field mật khẩu',
    id: 'DMK_02',
    caseName: '[Web] Đổi MK bị chặn khi MK hiện tại sai «SaiCu@999»',
    priority: 'High',
    prerequisites: `${PRE_WEB}\n${POLICY_DAN}\n${FIX_DAN}\n${FAILSAFE_AM}\n- Đã đăng nhập dan_dmk`,
    steps:
      '1. Mở «Đổi mật khẩu»\n' +
      '2. Nhập MK hiện tại «SaiCu@999»\n' +
      '3. Nhập MK mới tạm và xác nhận khớp (chuỗi bất kỳ đủ dài, không cần lưu sổ)\n' +
      '4. Bấm «Đổi mật khẩu»\n' +
      '5. Đăng xuất rồi đăng nhập lại dan_dmk bằng MK đúng trong sổ',
    expectedResult:
      '4. Bị chặn — ghi nguyên văn thông báo; MK không đổi\n' +
      '5. Đăng nhập bằng MK cũ thành công',
  },
  {
    group: 'UC-01 Web dân — modal Đổi MK › [EP] Lớp tương đương — ba field mật khẩu',
    id: 'DMK_03',
    caseName: '[Web] Đổi MK bị chặn khi bỏ trống «Mật khẩu hiện tại»',
    priority: 'Medium',
    prerequisites: `${PRE_WEB}\n${POLICY_DAN}\n${FIX_DAN}\n${FAILSAFE_AM}\n- Đã đăng nhập dan_dmk`,
    steps:
      '1. Mở «Đổi mật khẩu»\n' +
      '2. Để trống «Mật khẩu hiện tại»\n' +
      '3. Điền MK mới tạm và xác nhận khớp\n' +
      '4. Bấm «Đổi mật khẩu»',
    expectedResult:
      '4. Trình duyệt chặn submit hoặc báo bắt buộc tại ô «Mật khẩu hiện tại» (ô có required trên probe); tab Network không có request đổi MK thành công; không báo đổi thành công',
  },
  {
    group: 'UC-01 Web dân — modal Đổi MK › [EP] Lớp tương đương — ba field mật khẩu',
    id: 'DMK_04',
    caseName: '[Web] Đổi MK bị chặn khi bỏ trống «Mật khẩu mới»',
    priority: 'Medium',
    prerequisites: `${PRE_WEB}\n${POLICY_DAN}\n${FIX_DAN}\n${FAILSAFE_AM}\n- Đã đăng nhập dan_dmk`,
    steps:
      '1. Mở «Đổi mật khẩu»\n' +
      '2. Nhập MK hiện tại đúng\n' +
      '3. Để trống «Mật khẩu mới»\n' +
      '4. Điền «Xác nhận mật khẩu mới» = `QaAtDmk@Tmp02` (chỉ một invalid: MK mới trống)\n' +
      '5. Bấm «Đổi mật khẩu»',
    expectedResult:
      '5. Báo bắt buộc tại ô «Mật khẩu mới» (ô có required) — ghi nguyên văn; nếu chỉ báo «không khớp» mà không báo trống thì ghi nhận thêm; không đổi MK',
  },
  {
    group: 'UC-01 Web dân — modal Đổi MK › [EP] Lớp tương đương — ba field mật khẩu',
    id: 'DMK_05',
    caseName: '[Web] Đổi MK bị chặn khi bỏ trống «Xác nhận mật khẩu mới»',
    priority: 'Medium',
    prerequisites: `${PRE_WEB}\n${POLICY_DAN}\n${FIX_DAN}\n${FAILSAFE_AM}\n- Đã đăng nhập dan_dmk`,
    steps:
      '1. Mở «Đổi mật khẩu»\n' +
      '2. Nhập MK hiện tại đúng\n' +
      '3. Nhập MK mới tạm `QaAtDmk@Tmp03`\n' +
      '4. Để trống «Xác nhận mật khẩu mới»\n' +
      '5. Bấm «Đổi mật khẩu»',
    expectedResult:
      '5. Bị chặn — báo thiếu xác nhận hoặc không khớp (ghi nguyên văn); không đổi MK',
  },
  {
    group: 'UC-01 Web dân — modal Đổi MK › [EP] Lớp tương đương — ba field mật khẩu',
    id: 'DMK_06',
    caseName: '[Web] Đổi MK bị chặn khi xác nhận «QaAtDmk@A» khác MK mới «QaAtDmk@B»',
    priority: 'High',
    prerequisites: `${PRE_WEB}\n${POLICY_DAN}\n${FIX_DAN}\n${FAILSAFE_AM}\n- Đã đăng nhập dan_dmk`,
    steps:
      '1. Mở «Đổi mật khẩu»\n' +
      '2. Nhập MK hiện tại đúng\n' +
      '3. Nhập MK mới `QaAtDmk@A`\n' +
      '4. Nhập xác nhận `QaAtDmk@B`\n' +
      '5. Bấm «Đổi mật khẩu»',
    expectedResult:
      '5. Bị chặn — thông báo hai mật khẩu mới không khớp (ghi nguyên văn); MK cũ vẫn dùng được',
  },
  {
    group: 'UC-01 Web dân — modal Đổi MK › [EP] Lớp tương đương — ba field mật khẩu',
    id: 'DMK_07',
    caseName: '[Web] Đo hành vi khi MK mới trùng đúng chuỗi MK hiện tại',
    priority: 'Medium',
    prerequisites: `${PRE_WEB}\n${POLICY_DAN}\n${FIX_DAN}\n${FAILSAFE_AM}\n- Đã đăng nhập dan_dmk\n- Spec chưa cấm trùng MK cũ (Q-MTTQ-66) → chỉ đo, không Fail oan nếu cho phép`,
    steps:
      '1. Mở «Đổi mật khẩu»\n' +
      '2. Nhập MK hiện tại đúng\n' +
      '3. Nhập MK mới = đúng chuỗi MK hiện tại; xác nhận khớp\n' +
      '4. Bấm «Đổi mật khẩu»\n' +
      '5. Ghi nguyên văn thông báo / kết quả',
    expectedResult:
      '5. Ghi rõ hệ CHẶN hay CHO QUA\n' +
      '   - Khối sàn: không 5xx · không lộ stack trace\n' +
      '   - Policy chưa chốt → không chấm đạt/không đạt phần chặn; ghi quan sát vào mục Q-MTTQ-66 trong `pending/README.md`',
  },
  {
    group: 'UC-01 Web dân — modal Đổi MK › [DT] (MK hiện tại đúng/sai) × (xác nhận khớp/lệch)',
    id: 'DMK_08',
    caseName: '[Web] R4 — MK hiện tại «SaiCu@999» và xác nhận lệch: bị chặn; ghi lỗi nào hiện trước',
    priority: 'High',
    prerequisites:
      `${PRE_WEB}\n${POLICY_DAN}\n${FIX_DAN}\n${FAILSAFE_AM}\n` +
      '- Bảng DT: R1=DMK_01 · R2=DMK_06 · R3=DMK_02 · R4=DMK_08\n' +
      '- Đã đăng nhập dan_dmk',
    steps:
      '1. Mở «Đổi mật khẩu»\n' +
      '2. MK hiện tại «SaiCu@999» · MK mới `QaAtDmk@R4a` · xác nhận `QaAtDmk@R4b`\n' +
      '3. Bấm «Đổi mật khẩu»\n' +
      '4. Ghi nguyên văn mọi thông báo / field error hiện ra (thứ tự)\n' +
      '5. Đăng xuất · ĐN lại bằng MK đúng trong sổ',
    expectedResult:
      '3–4. Bị chặn — ghi lỗi nào hiện trước (sai MK hiện tại hay không khớp xác nhận)\n' +
      '5. ĐN bằng MK cũ thành công',
  },
  {
    group: 'UC-01 Web dân — modal Đổi MK › [EG] Đoán lỗi — phiên song song',
    id: 'DMK_09',
    caseName: '[Web] Phiên thứ 2 mở trước khi đổi MK: sau đổi ở phiên 1, thao tác tiếp ở phiên 2',
    priority: 'High',
    prerequisites:
      `${PRE_WEB}\n${POLICY_DAN}\n${MK_MOI_RULE}\n${FIX_DAN}\n` +
      '- Hai trình duyệt (hoặc một thường + một ẩn danh), cùng dan_dmk\n' +
      '- Policy vô hiệu phiên sau đổi MK chưa chốt → chỉ đo, không Failed',
    steps:
      '1. Trình duyệt A và B: ĐN dan_dmk\n' +
      '2. Trên A: đổi MK thành công sang `<MK_MOI_2>` (như DMK_01)\n' +
      '3. Trên B (không ĐN lại): mở menu tài khoản / tải lại trang chủ\n' +
      '4. Ghi B còn phiên hay bị đẩy về ĐN',
    expectedResult:
      '2. A đổi thành công; cập nhật account.md local = `<MK_MOI_2>`\n' +
      '4. Ghi nhận còn phiên hay bị ĐN — không Failed khi chưa có policy (mở câu hỏi phiên nếu cần)',
  },
  {
    group: 'UC-01 Web dân — modal Đổi MK › [EG] Đoán lỗi — phiên và truy cập',
    id: 'DMK_10',
    caseName: '[Web] Chưa đăng nhập không mở được form Đổi MK',
    priority: 'High',
    prerequisites: `${PRE_WEB}\n- Phiên ẩn danh / đã đăng xuất`,
    steps:
      '1. Phiên ẩn danh, mở `/`\n' +
      '2. Kiểm header: có nút tài khoản `cvAccountToggle` / mục «Đổi mật khẩu» không\n' +
      '3. Mở `/admin/Account/Manage`\n' +
      '4. Ghi URL cuối cùng sau redirect',
    expectedResult:
      '2. Không có nút tài khoản đã ĐN / mục «Đổi mật khẩu» của user\n' +
      '3–4. URL cuối chứa `/Account/Login` và `ReturnUrl` (cùng mẫu ADR); không hiện form đổi MK',
  },
  {
    group: 'UC-01 Web dân — modal Đổi MK › [EG] Đoán lỗi — phiên và truy cập',
    id: 'DMK_11',
    caseName: '[Web] Sau đổi MK thành công: ĐN bằng MK cũ thất bại',
    priority: 'High',
    prerequisites:
      `${PRE_WEB}\n${FIX_DAN}\n` +
      '- Vừa đổi MK thành công ở DMK_01 (MK cũ = giá trị ngay trước lần đổi, tra account.md)\n' +
      '- Nếu DMK_01 Failed/Blocked → case này Blocked',
    steps:
      '1. Đăng xuất (nếu còn phiên)\n' +
      '2. Đăng nhập dan_dmk bằng MK cũ (trước DMK_01)',
    expectedResult:
      '2. ĐN thất bại — thông báo sai MK / không vào được khu vực cá nhân',
  },

  // ══════════════ UC-02 Web cán bộ ══════════════
  {
    group: 'UC-02 Web cán bộ — Account/Manage › Đổi MK › [EP] Form ABP Đổi mật khẩu',
    id: 'DMK_12',
    caseName: '[Web] Cán bộ đổi MK thành công tại tab Đổi mật khẩu rồi ĐN lại',
    priority: 'High',
    prerequisites: `${PRE_WEB}\n${POLICY_CANBO}\n${MK_MOI_RULE}\n${FIX_CANBO}`,
    steps:
      '1. Đăng nhập `/Account/Login` bằng canbo_dmk\n' +
      '2. Mở `/admin/Account/Manage`\n' +
      '3. Bấm tab «Đổi mật khẩu»\n' +
      '4. Nhập MK hiện tại đúng · sinh `<MK_MOI_CB1>` · xác nhận khớp\n' +
      '5. Bấm «Gửi»\n' +
      '6. Đăng xuất · ĐN lại bằng `<MK_MOI_CB1>`',
    expectedResult:
      '3. Form hiện: Mật khẩu hiện tại · Mật khẩu mới · Xác nhận · nút Gửi\n' +
      '5. Báo thành công (nguyên văn)\n' +
      '6. Vào được /admin (vd /admin/Home)\n' +
      '★ Cập nhật account.md local = `<MK_MOI_CB1>`',
  },
  {
    group: 'UC-02 Web cán bộ — Account/Manage › Đổi MK › [EP] Form ABP Đổi mật khẩu',
    id: 'DMK_13',
    caseName: '[Web] Cán bộ bị chặn khi MK hiện tại sai trên tab Đổi mật khẩu',
    priority: 'High',
    prerequisites: `${PRE_WEB}\n${POLICY_CANBO}\n${FIX_CANBO}\n${FAILSAFE_AM}\n- Đã ĐN canbo_dmk`,
    steps:
      '1. Mở tab «Đổi mật khẩu»\n' +
      '2. MK hiện tại «SaiCu@999» · MK mới tạm · xác nhận khớp\n' +
      '3. Bấm «Gửi»\n' +
      '4. Đăng xuất\n' +
      '5. ĐN lại bằng MK đúng trong sổ',
    expectedResult:
      '3. Bị chặn — ghi nguyên văn\n' +
      '5. ĐN MK cũ thành công',
  },
  {
    group: 'UC-02 Web cán bộ — Account/Manage › Đổi MK › [EP] Form ABP Đổi mật khẩu',
    id: 'DMK_14',
    caseName: '[Web] Cán bộ bị chặn khi xác nhận MK mới không khớp',
    priority: 'High',
    prerequisites: `${PRE_WEB}\n${POLICY_CANBO}\n${FIX_CANBO}\n${FAILSAFE_AM}\n- Đã ĐN canbo_dmk`,
    steps:
      '1. Tab «Đổi mật khẩu»\n' +
      '2. MK hiện tại đúng · mới `QaAtDmk@CbA` · xác nhận `QaAtDmk@CbB`\n' +
      '3. Bấm «Gửi»\n' +
      '4. Đăng xuất · ĐN lại bằng MK cũ trong sổ',
    expectedResult:
      '3. Bị chặn — ghi nguyên văn; không đổi MK\n' +
      '4. ĐN bằng MK cũ thành công',
  },
  {
    group: 'UC-02 Web cán bộ — Account/Manage › Đổi MK › [EP] Form ABP Đổi mật khẩu',
    id: 'DMK_15',
    caseName: '[Web] Cán bộ — lần lượt bỏ trống từng field bắt buộc (một invalid mỗi lần)',
    priority: 'Medium',
    prerequisites: `${PRE_WEB}\n${POLICY_CANBO}\n${FIX_CANBO}\n${FAILSAFE_AM}\n- Đã ĐN canbo_dmk`,
    steps:
      '1. Lần 1: trống MK hiện tại, điền mới+xác nhận khớp, Gửi — ghi thông báo\n' +
      '2. Lần 2: có MK hiện tại, trống MK mới, Gửi — ghi thông báo\n' +
      '3. Lần 3: có hiện tại+mới, trống xác nhận, Gửi — ghi thông báo',
    expectedResult:
      '1–3. Ghi kết quả riêng lần 1/2/3; mỗi lần bị chặn; TC Failed nếu BẤT KỲ lần nào báo thành công',
  },
  {
    group: 'UC-02 Web cán bộ — Account/Manage › Đổi MK › [EP] Form ABP Đổi mật khẩu',
    id: 'DMK_16',
    caseName: '[Web] Cán bộ — quan sát chỉ báo «Độ mạnh» khi gõ MK mới',
    priority: 'Low',
    prerequisites:
      `${PRE_WEB}\n${POLICY_CANBO}\n` +
      '- Tài khoản quan sát `QA-AT-mttq-xa-a` (không submit đổi thành công)\n' +
      '- Đã ĐN',
    steps:
      '1. Tab «Đổi mật khẩu»\n' +
      '2. Gõ lần lượt vào MK mới: `a` · `abcdef` · chuỗi mạnh kiểu QaAt+ký tự+@số\n' +
      '3. Ghi nhãn Độ mạnh sau mỗi lần (probe từng thấy «Mạnh»)',
    expectedResult:
      '3. Có chỉ báo Độ mạnh thay đổi theo chuỗi nhập — ghi các nhãn quan sát được\n' +
      '   - Không chấm đạt/không đạt theo ngưỡng số',
  },
  {
    group: 'UC-02 Web cán bộ — Account/Manage › Đổi MK › [BVA] maxLength=128 trên field MK',
    id: 'DMK_17',
    caseName: '[Web] Cán bộ — MK mới 127 và 128 ký tự; Gửi 128 rồi ĐN lại',
    priority: 'Medium',
    prerequisites:
      `${PRE_WEB}\n${POLICY_CANBO}\n${MK_MOI_RULE}\n${FIX_CANBO}\n` +
      '- Nguồn ngưỡng: probe 2026-09-25 maxLength=128 trên CurrentPassword/NewPassword/NewPasswordConfirm\n' +
      '- ★ Case đóng chuỗi canbo_dmk',
    steps:
      '1. Tab «Đổi mật khẩu» · MK hiện tại đúng\n' +
      '2. Dán đúng 127 ký tự ASCII in được vào «Mật khẩu mới» — đếm số trong ô\n' +
      '3. Xóa · dán đúng 128 ký tự — đếm số trong ô\n' +
      '4. Xác nhận khớp 128 ký tự · Bấm «Gửi» — ghi CHẶN/CHO QUA\n' +
      '5. Nếu CHO QUA: đăng xuất · ĐN bằng đúng 128 ký tự vừa đặt\n' +
      '6. ★ Đóng chuỗi canbo_dmk: admin xoá user tại /admin/Identity/Users → tìm lại, tick hiển thị đã xoá nếu có + Lọc → xác nhận mất; ĐN bằng canbo_dmk phải thất bại',
    expectedResult:
      '2–3. Ô giữ đúng 127 rồi 128 ký tự\n' +
      '4. Ghi CHẶN/CHO QUA (không bịa kỳ vọng policy min)\n' +
      '5. Nếu đã CHO QUA ở 4 mà ĐN thất bại hoặc ô ĐN cắt <128 → Failed (MK đặt được nhưng không dùng được); nếu ĐN OK → cập nhật account.md rồi vẫn chạy bước 6 xoá fixture\n' +
      '6. User đã mất / ĐN thất bại; hỏng → CLEANUP_FAILED. Nếu case Blocked giữa chừng vẫn chạy ★ này',
  },
  {
    group: 'UC-02 Web cán bộ — Account/Manage › Đổi MK › [BVA] maxLength=128 trên field MK',
    id: 'DMK_18',
    caseName: '[Web] Cán bộ — cố nhập 129 ký tự vào MK mới (max+1)',
    priority: 'Low',
    prerequisites:
      `${PRE_WEB}\n${POLICY_CANBO}\n` +
      '- Tài khoản quan sát `QA-AT-mttq-xa-a` (không bắt buộc Gửi)\n' +
      '- Nguồn: maxLength=128 (probe)',
    steps:
      '1. Dán 129 ký tự vào «Mật khẩu mới»\n' +
      '2. Đếm số ký tự trong ô',
    expectedResult:
      '2. Browser/UI cắt còn ≤128 hoặc từ chối ký tự thứ 129 — ghi số thực tế trong ô',
  },
  {
    group: 'UC-02 Web cán bộ — Account/Manage › Đổi MK › [EG] Deep-link',
    id: 'DMK_19',
    caseName: '[Web] Deep-link Manage/ChangePassword — ghi nhận; form mở được qua tab Manage',
    priority: 'Low',
    prerequisites: `${PRE_WEB}\n- Đã ĐN QA-AT-mttq-xa-a (quan sát)`,
    steps:
      '1. Mở `/admin/Account/Manage/ChangePassword`\n' +
      '2. Ghi status/URL/thông báo\n' +
      '3. Mở `/admin/Account/Manage` → tab «Đổi mật khẩu»',
    expectedResult:
      '1–2. Ghi status/URL (probe 25/09 từng 404) — không chấm đạt/không đạt theo mã cố định\n' +
      '3. Form đổi MK mở được qua tab',
  },

  // ══════════════ UC-03 MustChange lần đầu ══════════════
  {
    group: 'UC-03 Buộc đổi MK lần đầu (MustChangePassword) › [ST] Chuyển trạng thái',
    id: 'DMK_20',
    caseName: '[Web] Tài khoản MustChangePassword=true bị buộc đổi MK trước khi vào hệ',
    priority: 'High',
    prerequisites:
      `${PRE_WEB}\n${POLICY_CANBO}\n${MK_MOI_RULE}\n` +
      '- Nguồn: INT-01 — **cán bộ nội bộ**, trạng thái To do tại 2026-09-25; chỉ fixture cán bộ\n' +
      '- Q-MTTQ-100: nếu không tạo được cờ trên UAT → BLOCKED + bằng chứng, không bịa\n' +
      '- Fixture `QA-AUTOTEST-dmk-force-<stamp>` (không dùng dân)',
    steps:
      '0. Admin tạo user qua API/UI Identity với extraProperties.MustChangePassword=true; đọc lại user xác nhận cờ = true\n' +
      '1. Đăng nhập bằng tài khoản force-change\n' +
      '2. Quan sát màn sau ĐN (form buộc đổi MK hay vào thẳng Home) — ghi URL + nhãn nút\n' +
      '3. Thử mở `/admin/Home` nếu chưa đổi\n' +
      '4. Tại màn buộc đổi: đăng xuất rồi ĐN lại — còn bị ép đổi không\n' +
      '5. Mở thẳng `/admin/Petitions` (hoặc hồ sơ) khi chưa đổi — bị đẩy về form đổi không',
    expectedResult:
      '0. Cờ = true trên user vừa tạo; không tạo được → BLOCKED (Q-MTTQ-100)\n' +
      '2. Hệ buộc đổi MK trước khi dùng chức năng — ghi URL + nhãn\n' +
      '3. Không vào được nghiệp vụ đầy đủ khi chưa đổi (hoặc bị đẩy lại form đổi)\n' +
      '4. Vẫn bị ép đổi sau ĐN lại\n' +
      '5. Bị đẩy về form đổi hoặc AccessDenied — ghi nhận\n' +
      '   - Nếu UAT không buộc đổi → BLOCKED (INT-01 chưa build), đính URL sau ĐN; KHÔNG Failed\n' +
      '★ Nếu DMK_21 không chạy được → xoá fixture ngay tại đây, đọc lại xác nhận đã mất (D-02)',
  },
  {
    group: 'UC-03 Buộc đổi MK lần đầu (MustChangePassword) › [ST] Sau khi đổi',
    id: 'DMK_21',
    caseName: '[Web] Sau đổi MK lần đầu: ĐN lại bình thường, không bị ép đổi nữa',
    priority: 'High',
    prerequisites:
      `${PRE_WEB}\n${POLICY_CANBO}\n${MK_MOI_RULE}\n` +
      '- Tiền đề DMK_20 đã hiện form buộc đổi\n' +
      '- Nếu DMK_20 Failed/Blocked → Blocked (trừ khi ★ dọn đã chạy ở DMK_20)',
    steps:
      '0. (Tuỳ chọn đo) Thử đặt MK mới = MK tạm ban đầu trên form buộc đổi — ghi CHẶN/CHO QUA, không chấm\n' +
      '1. Hoàn tất đổi MK: sinh `<MK_MOI_FORCE>` · xác nhận khớp · gửi\n' +
      '2. Đăng xuất\n' +
      '3. Đăng nhập bằng `<MK_MOI_FORCE>`\n' +
      '4. Quan sát có còn ép đổi MK không\n' +
      '5. ★ Xoá fixture force → đọc lại xác nhận đã mất (D-02)',
    expectedResult:
      '0. Ghi nhận CHẶN/CHO QUA (cảnh báo MK mặc định dùng chung — 00_PHAN_TICH)\n' +
      '1. Đổi thành công\n' +
      '3–4. Vào được hệ thống; không còn màn buộc đổi ngay sau ĐN\n' +
      '5. Fixture đã mất; hỏng → CLEANUP_FAILED',
  },

  // ══════════════ UC-04 App MuMu ══════════════
  {
    group: 'UC-04 App MuMu — Hồ sơ › Đổi mật khẩu › [EP] Điều hướng và form',
    id: 'DMK_22',
    caseName: '[App/MuMu] Từ tab Hồ sơ mở được «Đổi mật khẩu»',
    priority: 'High',
    prerequisites: `${PRE_WEB}\n${PRE_MUMU}\n${FIX_DAN}\n- Đã ĐN App bằng username dan_dmk`,
    steps:
      '0. Probe tab Hồ sơ: ghi nhãn thật các mục + versionName/versionCode\n' +
      '1. Mở tab «Hồ sơ»\n' +
      '2. Bấm mục Đổi mật khẩu (nhãn probe 18/09 từng «Cập nhật mật khẩu đăng nhập» — lấy nhãn thật bước 0)\n' +
      '3. Chụp màn hình form (che PII)',
    expectedResult:
      '0–2. Thấy mục đổi MK và mở được form với ô MK hiện tại / mới / xác nhận (hoặc nhãn tương đương)\n' +
      '   - Không thấy mục → BLOCKED + ảnh + versionName; mở câu hỏi App có phạm vi đổi MK không. KHÔNG Failed khi chưa xác nhận build',
  },
  {
    group: 'UC-04 App MuMu — Hồ sơ › Đổi mật khẩu › [EP] Điều hướng và form',
    id: 'DMK_23',
    caseName: '[App/MuMu] Đổi MK thành công rồi ĐN lại App bằng MK mới',
    priority: 'High',
    prerequisites:
      `${PRE_WEB}\n${PRE_MUMU}\n${POLICY_DAN}\n${MK_MOI_RULE}\n${FIX_DAN}\n` +
      '- Nếu DMK_22 Failed/Blocked → Blocked',
    steps:
      '1. Trên form Đổi MK: MK hiện tại đúng · sinh `<MK_MOI_APP1>` · xác nhận khớp\n' +
      '2. Xác nhận đổi (nút lưu/đổi trên App)\n' +
      '3. Đăng xuất App\n' +
      '4. ĐN lại bằng username + `<MK_MOI_APP1>`',
    expectedResult:
      '2. Báo thành công (nguyên văn / toast)\n' +
      '4. Vào được App (thấy tab Hồ sơ / tên user)\n' +
      '★ Cập nhật account.md local = `<MK_MOI_APP1>`',
  },
  {
    group: 'UC-04 App MuMu — Hồ sơ › Đổi mật khẩu › [EP] Điều hướng và form',
    id: 'DMK_24',
    caseName: '[App/MuMu] Đổi MK bị chặn khi MK hiện tại sai',
    priority: 'High',
    prerequisites: `${PRE_WEB}\n${PRE_MUMU}\n${FIX_DAN}\n${FAILSAFE_AM}\n- Đã ĐN App bằng username dan_dmk`,
    steps:
      '1. Mở Đổi MK\n' +
      '2. MK hiện tại «SaiCu@999» · MK mới tạm · xác nhận khớp\n' +
      '3. Xác nhận đổi\n' +
      '4. Đăng xuất\n' +
      '5. ĐN lại bằng MK đúng trong sổ',
    expectedResult:
      '3. Bị chặn — ghi thông báo\n' +
      '5. MK cũ vẫn ĐN được',
  },
  {
    group: 'UC-04 App MuMu — Hồ sơ › Đổi mật khẩu › [EP] Điều hướng và form',
    id: 'DMK_25',
    caseName: '[App/MuMu] Đổi MK bị chặn khi xác nhận khác MK mới',
    priority: 'High',
    prerequisites: `${PRE_WEB}\n${PRE_MUMU}\n${FIX_DAN}\n${FAILSAFE_AM}\n- Đã ĐN App bằng username dan_dmk`,
    steps:
      '1. MK hiện tại đúng · mới `QaAtDmk@AppA` · xác nhận `QaAtDmk@AppB`\n' +
      '2. Xác nhận đổi\n' +
      '3. Đăng xuất · ĐN lại bằng MK cũ trong sổ',
    expectedResult:
      '2. Bị chặn — ghi nguyên văn; không đổi MK\n' +
      '3. ĐN bằng MK cũ thành công',
  },
  {
    group: 'UC-04 App MuMu — Hồ sơ › Đổi mật khẩu › [EP] Điều hướng và form',
    id: 'DMK_26',
    caseName: '[App/MuMu] Lần lượt bỏ trống từng field (một invalid mỗi lần submit)',
    priority: 'Medium',
    prerequisites: `${PRE_WEB}\n${PRE_MUMU}\n${FIX_DAN}\n${FAILSAFE_AM}\n- Đã ĐN App bằng username dan_dmk`,
    steps:
      '1. Trống MK hiện tại, điền mới+xác nhận, submit — ghi thông báo\n' +
      '2. Có hiện tại, trống mới, submit — ghi\n' +
      '3. Có hiện tại+mới, trống xác nhận, submit — ghi',
    expectedResult:
      '1–3. Ghi kết quả riêng lần 1/2/3; mỗi lần bị chặn; TC Failed nếu BẤT KỲ lần nào báo thành công',
  },
  {
    group: 'UC-04 App MuMu — Hồ sơ › Đổi mật khẩu › [EG] Đồng bộ Web ↔ App',
    id: 'DMK_27',
    caseName: '[App→Web] Sau đổi MK trên App: Web ĐN MK mới OK; phiên Web cũ — ghi nhận',
    priority: 'High',
    prerequisites:
      `${PRE_WEB}\n${PRE_MUMU}\n${FIX_DAN}\n` +
      '- Vừa PASS đổi MK trên App (DMK_23); nếu Failed/Blocked → Blocked\n' +
      '- Trước khi App đổi: mở sẵn phiên Web đã ĐN dan_dmk (để đo phiên cũ)',
    steps:
      '1. Trên Web (phiên đã mở từ trước): kéo làm mới / mở menu tài khoản — ghi còn phiên hay bị ĐN\n' +
      '2. Web: ĐN (hoặc phiên mới) bằng MK mới sau App\n' +
      '3. Web: thử ĐN bằng MK cũ (trước App đổi)',
    expectedResult:
      '1. Ghi nhận còn phiên hay bị ĐN — không Failed (policy phiên chưa chốt)\n' +
      '2. ĐN Web thành công bằng MK mới\n' +
      '3. ĐN MK cũ thất bại',
  },
  {
    group: 'UC-04 App MuMu — Hồ sơ › Đổi mật khẩu › [EG] Đồng bộ Web ↔ App',
    id: 'DMK_28',
    caseName: '[Web→App] Sau đổi MK trên Web: App ĐN MK mới OK; phiên App cũ — ghi nhận',
    priority: 'High',
    prerequisites:
      `${PRE_WEB}\n${PRE_MUMU}\n${POLICY_DAN}\n${MK_MOI_RULE}\n${FIX_DAN}\n` +
      '- App đã ĐN dan_dmk **trước** khi đổi trên Web (chạy nền)\n' +
      '- ★ Case đóng chuỗi dan_dmk',
    steps:
      '1. Web: đổi MK dan_dmk sang `<MK_MOI_WEB2APP>` (happy path như DMK_01)\n' +
      '2. Quay lại App (không ĐN lại), kéo làm mới tab Hồ sơ — ghi còn phiên hay bị ĐN\n' +
      '3. App: ĐN bằng `<MK_MOI_WEB2APP>`\n' +
      '4. App: thử ĐN bằng MK cũ\n' +
      '5. ★ Đóng chuỗi dan_dmk: admin xoá user tại /admin/Identity/Users → tìm lại, tick hiển thị đã xoá nếu có + Lọc → xác nhận mất; ĐN Web/App bằng dan_dmk phải thất bại',
    expectedResult:
      '1. Đổi Web thành công; cập nhật account.md local\n' +
      '2. Ghi nhận còn phiên hay bị ĐN — không Failed\n' +
      '3. App ĐN MK mới thành công\n' +
      '4. App ĐN MK cũ thất bại\n' +
      '5. User đã mất; hỏng → CLEANUP_FAILED. Nếu case Blocked giữa chừng vẫn chạy ★ này',
  },
  {
    group: 'UC-04 App MuMu — Hồ sơ › Đổi mật khẩu › [EG] Đăng nhập App',
    id: 'DMK_29',
    caseName: '[App/MuMu] Sau đổi MK: ĐN username + MK mới OK; ĐN SĐT + MK mới — ghi nhận (Q-MTTQ-82)',
    priority: 'Medium',
    prerequisites:
      `${PRE_WEB}\n${PRE_MUMU}\n${FIX_DAN}\n` +
      '- Chạy sau DMK_23 (hoặc khi dan_dmk đang dùng MK mới đã biết trong sổ)\n' +
      '- Nếu chuỗi đã đóng ở DMK_28 trước → Blocked hoặc tạo fixture mới chỉ cho case này',
    steps:
      '1. App: ĐN bằng username + MK mới đúng — ghi kết quả\n' +
      '2. App: ĐN bằng SĐT gắn TK + cùng MK mới — ghi nguyên văn thông báo\n' +
      '3. Đối chiếu với Q-MTTQ-82',
    expectedResult:
      '1. Username → vào được App\n' +
      '2. SĐT → ghi CHẶN/CHO QUA + nguyên văn; nếu vẫn lỗi như probe → ghi nhận, không Failed sản phẩm trừ khi BA đã chốt SĐT phải ĐN được\n' +
      '3. Cập nhật quan sát vào báo cáo lượt chạy',
  },
];

module.exports = { TEST_CASES };
