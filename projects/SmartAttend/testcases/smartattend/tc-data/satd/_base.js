'use strict';
const { BASE_URL, ALIAS, PRE_LOGIN, PRE_HW, CLEAN, PENDING } = require('../_chung');

const PRE_APP = [
  PRE_LOGIN,
  '- Đăng nhập qua SSO local authserver-qctech (không bấm VNeID)',
].join('\n');

let _n = 0;
function nextId() {
  _n += 1;
  return `SATD_${String(_n).padStart(3, '0')}`;
}
function resetId(n = 0) { _n = n; }
function currentCount() { return _n; }

function tc({
  group, caseName, priority = 'P1', prerequisites = PRE_APP, testData = '',
  steps, expectedResult, technique = 'CL', coverage = 'UI control', ref = '',
}) {
  return {
    group,
    id: nextId(),
    caseName,
    priority,
    prerequisites,
    testData,
    steps,
    expectedResult,
    technique,
    coverage,
    ref,
  };
}

/** Case textbox sâu — không bịa MIN/MAX; biên số = PENDING */
function textboxDeep(screen, fieldLabel, opts = {}) {
  const {
    path, h1, required = true, unique = false, prefix = 'QA-AUTOTEST',
    addBtn = 'Thêm mới', isCodeAuto = false, extraPre = '',
  } = opts;
  const g = (tag, name) => `${screen} › [${tag}] ${name}`;
  const pre = extraPre ? `${PRE_APP}\n${extraPre}` : PRE_APP;
  const open = `1. Đăng nhập alias \`${ALIAS}\`\n2. Mở \`${path}\`\n3. Bấm «${addBtn}»`;
  const out = [];

  if (!isCodeAuto) {
    // Jordan #1: mặc định/presence only — Lưu hợp lệ để CRUD
    out.push(tc({
      group: g('CL', `Textbox ${fieldLabel} — mặc định / presence`),
      caseName: `${h1} — ô «${fieldLabel}» màn Thêm trống, enable${required ? ', có *' : ''} (không Lưu trong case này)`,
      priority: 'P0',
      ref: path,
      prerequisites: pre,
      testData: 'Không tạo bản ghi — chỉ VERIFY trạng thái ô',
      steps: `${open}\n4. Xác nhận ô «${fieldLabel}» trống, enable${required ? ', có dấu *' : ''}\n5. (Tuỳ chọn) gõ thử rồi Hủy/Đóng — không Lưu\n6. VERIFY không phát sinh bản ghi mới trên lưới`,
      expectedResult: `4. Ô đúng trạng thái mặc định\n5–6. Không tạo bản ghi; Lưu hợp lệ kiểm ở case CRUD thêm`,
      technique: 'CL',
      coverage: 'UI control',
    }));
  }

  out.push(tc({
    group: g('EP', `Textbox ${fieldLabel} — không hợp lệ`),
    caseName: `${h1} — để trống «${fieldLabel}» rồi Lưu (một invalid)`,
    priority: 'P0',
    ref: path,
    prerequisites: pre,
    testData: 'Không tạo bản ghi; chỉ validation',
    steps: `${open}\n4. Để trống «${fieldLabel}»\n5. Điền field bắt buộc khác (nếu có) trừ «${fieldLabel}»\n6. Bấm Lưu`,
    expectedResult: required
      ? `6. Không tạo bản ghi; báo lỗi bắt buộc trên «${fieldLabel}» (tiếng Việt); highlight/focus nếu UI có\n- Ghi nhận nguyên văn thông báo (Q-UI-01 nếu lệch)`
      : `6. Cho phép lưu hoặc hành vi theo spec — ghi nhận; ⚠ HỎI QA nếu chưa chốt bắt buộc`,
    technique: 'EP',
    coverage: 'Negative',
  }));

  out.push(tc({
    group: g('EP', `Textbox ${fieldLabel} — không hợp lệ`),
    caseName: `${h1} — «${fieldLabel}» chỉ khoảng trắng rồi Lưu`,
    priority: 'P1',
    ref: path,
    prerequisites: pre,
    testData: 'Chuỗi thăm dò: khoảng trắng',
    steps: `${open}\n4. Nhập chỉ khoảng trắng vào «${fieldLabel}»\n5. Lưu`,
    expectedResult: required
      ? '5. Từ chối như trống / trim thành trống — không tạo bản ghi rác'
      : '5. Ghi nhận trim hoặc cho phép — ⚠ HỎI QA',
    technique: 'EP',
    coverage: 'Negative',
  }));

  out.push(tc({
    group: g('EP', `Textbox ${fieldLabel} — biến thể`),
    caseName: `${h1} — «${fieldLabel}» khoảng trắng đầu/cuối (trim)`,
    priority: 'P1',
    ref: path,
    prerequisites: pre,
    testData: `Tạo mới \`${prefix}-TRIM-*\`; chuỗi có space đầu/cuối`,
    steps: `${open}\n4. Nhập \`"  ${prefix}-TRIM  "\` vào «${fieldLabel}»\n5. Lưu → mở lại Sửa hoặc xem lưới\n6. VERIFY giá trị đã lưu (trim hay giữ) — ghi nhận\n7. ★ Cleanup`,
    expectedResult: `5–6. ${PENDING('Q-SA-07', 'trim hay giữ khoảng trắng — không Pass phần nhãn đến khi chốt')}\n- Sàn: không 5xx; có bản ghi hoặc validation rõ`,
    technique: 'EP',
    coverage: 'UI control',
  }));

  out.push(tc({
    group: g('EG', `Textbox ${fieldLabel} — ký tự đặc biệt / TV`),
    caseName: `${h1} — «${fieldLabel}» tiếng Việt + ký tự đặc biệt / emoji thăm dò`,
    priority: 'P1',
    ref: path,
    prerequisites: pre,
    testData: `Thăm dò: \`Ánh-Tuấn <script>\` · emoji · không dùng làm XSS exploit`,
    steps: `${open}\n4. Nhập chuỗi tiếng Việt có dấu + ký tự \`<>&'"\` + emoji vào «${fieldLabel}»\n5. Lưu\n6. VERIFY hiển thị lại dạng text (không thực thi HTML)\n7. ★ Cleanup nếu tạo được`,
    expectedResult: '5–6. Lưu được hoặc báo định dạng rõ; hiển thị không execute script (mục 19 sàn)\n- Artifact: screenshot ô sau lưu',
    technique: 'EG',
    coverage: 'Security passive',
  }));

  out.push(tc({
    group: g('EG', `Textbox ${fieldLabel} — biên độ dài (chưa có ngưỡng)`),
    caseName: `${h1} — «${fieldLabel}» chuỗi thăm dò dài (không BVA số bịa)`,
    priority: 'P2',
    ref: path,
    prerequisites: pre,
    testData: 'Chuỗi thăm dò ~200–500 ký tự (không lấy số làm ngưỡng chấm)',
    steps: `${open}\n4. Dán chuỗi dài vào «${fieldLabel}»\n5. Lưu\n6. Ghi nhận: chấp nhận / cắt / báo lỗi`,
    expectedResult: `${PENDING('Q-SA-07', 'MAX độ dài chưa chốt — không Pass/Fail theo số tự đặt')}\n- Sàn: không 5xx / không trắng trang`,
    technique: 'EG',
    coverage: 'Boundary pending',
  }));

  if (unique) {
    out.push(tc({
      group: g('EP', `Textbox ${fieldLabel} — unique`),
      caseName: `${h1} — thêm trùng «${fieldLabel}» đã tồn tại (một invalid)`,
      priority: 'P0',
      ref: path,
      prerequisites: pre,
      testData: `Tạo ${prefix}-UQ-A rồi thử trùng cùng giá trị`,
      steps: `${open}\n4. Tạo bản ghi A với «${fieldLabel}»=\`${prefix}-UQ-A\` → Lưu\n5. Thêm mới lại cùng «${fieldLabel}»\n6. Lưu\n7. ★ Cleanup A (và bản ghi thừa nếu tạo nhầm)`,
      expectedResult: '6. Báo trùng / không tạo bản thứ hai; thông báo tiếng Việt\n- ⚠ HỎI QA phạm vi unique nếu hành vi khác',
      technique: 'EP',
      coverage: 'Negative',
    }));
  }

  return out;
}

function gridDeep(screen, opts) {
  const { path, h1, columns = [], lean = false } = opts;
  const g = (tag, name) => `${screen} › [${tag}] ${name}`;
  const out = [
    tc({
      group: g('CL', 'Lưới — mở / empty / cột'),
      caseName: `${h1} — mở màn: H1 đúng, lưới hoặc empty rõ, cột probe hiện`,
      priority: 'P0',
      ref: path,
      prerequisites: PRE_APP,
      steps: `1. Login \`${ALIAS}\`\n2. Mở \`${path}\`\n3. VERIFY H1 chứa «${h1}»\n4. VERIFY bảng hoặc empty state\n5. VERIFY cột (nếu có dữ liệu): ${columns.slice(0, 6).join(', ') || '(theo probe)'}`,
      expectedResult: '3–5. Màn render; không 5xx; artifact screenshot',
      technique: 'CL',
      coverage: 'UI control',
    }),
    tc({
      group: g('CL', 'Lưới — phân trang'),
      caseName: `${h1} — phân trang / số dòng mỗi trang nếu UI có`,
      priority: 'P2',
      ref: path,
      steps: `1. Login\n2. Mở \`${path}\`\n3. Nếu có phân trang: đổi trang / page size\n4. VERIFY không lỗi; dữ liệu đổi hoặc disable đúng khi 1 trang`,
      expectedResult: '3–4. Phân trang hoạt động hoặc Not test nếu không có control',
      technique: 'CL',
      coverage: 'UI control',
    }),
  ];
  if (!lean) {
    out.push(
      tc({
        group: g('CL', 'Lưới — sắp xếp'),
        caseName: `${h1} — click tiêu đề cột sắp xếp (nếu UI có)`,
        priority: 'P2',
        ref: path,
        steps: `1. Login\n2. Mở \`${path}\`\n3. Click tiêu đề cột (ví dụ cột đầu)\n4. VERIFY thứ tự đổi hoặc Not test nếu không sort`,
        expectedResult: '3–4. Sort tăng/giảm hoặc không hỗ trợ — ghi nhận',
        technique: 'CL',
        coverage: 'UI control',
      }),
      tc({
        group: g('CL', 'Lưới — Tab / Enter'),
        caseName: `${h1} — Tab qua ô tìm / nút; Enter kích hoạt tìm hoặc nút chính`,
        priority: 'P2',
        ref: path,
        steps: `1. Login\n2. Mở \`${path}\`\n3. Tab qua control trên thanh công cụ\n4. Enter khi focus ô tìm hoặc nút chính`,
        expectedResult: '3–4. Focus đi được; Enter không vỡ trang',
        technique: 'CL',
        coverage: 'UI control',
      }),
    );
  }
  out.push(tc({
    group: g('EG', 'Lưới — không lộ stack'),
    caseName: `${h1} — UI không lộ stack / HTML lỗi kỹ thuật khi mở màn`,
    priority: 'P2',
    ref: path,
    steps: `1. Login\n2. Mở \`${path}\`\n3. VERIFY không stack trace / đường dẫn server`,
    expectedResult: '3. Sàn an toàn hiển thị (mục 19)',
    technique: 'EG',
    coverage: 'Security passive',
  }));
  return out;
}

/** Giao diện chung màn danh sách (mục 1 rút gọn). hasAdd=false → bỏ case unsaved form (Jordan #2) */
function commonListDeep(screen, opts) {
  const { path, h1, hasAdd = true } = opts;
  const g = (tag, name) => `${screen} › [${tag}] ${name}`;
  const out = [
    tc({
      group: g('CL', 'Giao diện chung — tiêu đề / nút'),
      caseName: `${h1} — tiêu đề màn và bộ nút chính hiện đủ`,
      priority: 'P1',
      ref: path,
      steps: `1. Login\n2. Mở \`${path}\`\n3. VERIFY tiêu đề «${h1}»\n4. VERIFY nút chính (Thêm / Tìm / Xuất nếu có theo probe)`,
      expectedResult: '3–4. Đủ control theo probe; thiếu so probe → ghi nhận',
      technique: 'CL',
      coverage: 'UI control',
    }),
  ];
  if (hasAdd) {
    out.push(tc({
      group: g('CL', 'Giao diện chung — rời form chưa lưu'),
      caseName: `${h1} — mở Thêm, nhập dở rồi Back/menu — ghi nhận cảnh báo`,
      priority: 'P2',
      ref: path,
      steps: `1. Login\n2. Thêm mới → nhập một field\n3. Back hoặc chuyển menu\n4. Ghi nhận có/không cảnh báo mất dữ liệu`,
      expectedResult: `${PENDING('Q-SA-07', 'cảnh báo unsaved — không Pass/Fail đến khi chốt')}`,
      technique: 'CL',
      coverage: 'UI control',
    }));
  }
  return out;
}

/** Khoảng ngày trên báo cáo (mục 5 rút gọn — không BVA năm DB) */
function dateRangeDeep(screen, opts) {
  const { path, h1 } = opts;
  const g = (tag, name) => `${screen} › [${tag}] ${name}`;
  return [
    tc({
      group: g('CL', 'Date — mặc định / placeholder'),
      caseName: `${h1} — ô từ/đến ngày: mặc định và placeholder định dạng`,
      priority: 'P1',
      ref: path,
      steps: `1. Login\n2. Mở \`${path}\`\n3. Quan sát từ ngày / đến ngày\n4. Ghi nhận mặc định (rỗng / hôm nay) và placeholder`,
      expectedResult: `${PENDING('Q-SA-07', 'mặc định ngày — ghi nhận; không tự chấm')}`,
      technique: 'CL',
      coverage: 'UI control',
    }),
    tc({
      group: g('CL', 'Date — chọn Calendar'),
      caseName: `${h1} — chọn ngày từ Calendar → ô hiển thị đúng, Calendar đóng`,
      priority: 'P0',
      ref: path,
      steps: `1. Login\n2. Mở Calendar từ ngày\n3. Chọn một ngày hợp lệ\n4. VERIFY ô hiển thị; Calendar đóng`,
      expectedResult: '3–4. Chọn được; định dạng theo UI',
      technique: 'CL',
      coverage: 'UI control',
    }),
    tc({
      group: g('EP', 'Date — nhập tay sai định dạng'),
      caseName: `${h1} — nhập tay sai định dạng ngày (một invalid) — báo lỗi, không xóa im lặng`,
      priority: 'P0',
      ref: path,
      testData: 'Thăm dò: abcdefgh hoặc 32/04/2009',
      steps: `1. Login\n2. Nhập tay giá trị không hợp lệ vào ô ngày\n3. Tìm / blur / Lưu tùy control\n4. VERIFY có thông báo lỗi (✅ mục 20 #6)`,
      expectedResult: '4. Báo lỗi tiếng Việt; không tự xóa im lặng giá trị vừa gõ',
      technique: 'EP',
      coverage: 'Negative',
    }),
    tc({
      group: g('CL', 'Date — cùng một ngày từ=đến'),
      caseName: `${h1} — từ ngày = đến ngày rồi Tìm`,
      priority: 'P1',
      ref: path,
      steps: `1. Login\n2. Đặt từ = đến (cùng ngày)\n3. Tìm\n4. VERIFY không 5xx; kết quả trong ngày hoặc empty`,
      expectedResult: '3–4. Cho phép khoảng 1 ngày',
      technique: 'CL',
      coverage: 'UI control',
    }),
    tc({
      group: g('CL', 'Date — Esc / click ngoài đóng Calendar'),
      caseName: `${h1} — Calendar đóng bằng Esc hoặc click ngoài`,
      priority: 'P2',
      ref: path,
      steps: `1. Login\n2. Mở Calendar\n3. Esc hoặc click ngoài\n4. VERIFY đóng`,
      expectedResult: '3–4. Calendar đóng; Not test nếu không Calendar',
      technique: 'CL',
      coverage: 'UI control',
    }),
  ];
}

function searchDeep(screen, opts) {
  const { path, h1, searchHint = 'từ khóa', nohit = 'QA-AUTOTEST-ZZZ-NOHIT' } = opts;
  const g = (tag, name) => `${screen} › [${tag}] ${name}`;
  return [
    tc({
      group: g('CL', 'Tìm kiếm / lọc'),
      caseName: `${h1} — tìm với từ khóa có thể khớp`,
      priority: 'P0',
      ref: path,
      steps: `1. Login\n2. Mở \`${path}\`\n3. Nhập từ khóa hợp lệ vào ô tìm (${searchHint})\n4. Tìm kiếm\n5. VERIFY kết quả ⊆ khớp hoặc empty hợp lệ`,
      expectedResult: '5. Lưới cập nhật; không 5xx',
      technique: 'CL',
      coverage: 'UI control',
    }),
    tc({
      group: g('EP', 'Tìm kiếm — không khớp'),
      caseName: `${h1} — tìm \`${nohit}\` — không kết quả`,
      priority: 'P1',
      ref: path,
      testData: nohit,
      steps: `1. Login\n2. Mở \`${path}\`\n3. Tìm \`${nohit}\`\n4. VERIFY empty / không dòng`,
      expectedResult: '4. Không hiện bản ghi lạ; empty rõ',
      technique: 'EP',
      coverage: 'Negative',
    }),
    tc({
      group: g('EP', 'Tìm kiếm — ký tự đặc biệt'),
      caseName: `${h1} — tìm chuỗi thăm dò \`% _ <script>\` — không 5xx / không lộ stack`,
      priority: 'P2',
      ref: path,
      testData: 'Thăm dò: % _ <script> — một chuỗi invalid/biên hiển thị',
      steps: `1. Login\n2. Mở \`${path}\`\n3. Tìm chuỗi thăm dò\n4. VERIFY empty hoặc không khớp; không lỗi kỹ thuật`,
      expectedResult: '4. Sàn an toàn; không Failed nếu empty',
      technique: 'EP',
      coverage: 'Negative',
    }),
    tc({
      group: g('CL', 'Xóa lọc'),
      caseName: `${h1} — Xóa lọc trả danh sách không lọc`,
      priority: 'P1',
      ref: path,
      steps: `1. Login\n2. Mở \`${path}\`\n3. Đặt bộ lọc/tìm khác rỗng\n4. Bấm Xóa lọc (nếu có)\n5. VERIFY danh sách về trạng thái không lọc`,
      expectedResult: '4–5. Lọc được gỡ; Not test nếu không có nút Xóa lọc',
      technique: 'CL',
      coverage: 'UI control',
    }),
  ];
}

function crudDeep(screen, opts) {
  const {
    path, h1, prefix, addBtn = 'Thêm mới', nameField = 'Tên', extraPre = '',
  } = opts;
  const g = (tag, name) => `${screen} › [${tag}] ${name}`;
  const pre = extraPre ? `${PRE_APP}\n${extraPre}` : PRE_APP;
  return [
    tc({
      group: g('EG', 'CRUD — thêm thành công'),
      caseName: `${h1} — thêm ${prefix}-* thành công rồi dọn`,
      priority: 'P0',
      ref: path,
      prerequisites: pre,
      testData: `Tạo mới trong case, tiền tố ${prefix}, không dùng bản ghi có sẵn`,
      steps: `1. Login\n2. Mở \`${path}\`\n3. «${addBtn}»\n4. Điền «${nameField}»=\`${prefix}-\${ts}\` + field bắt buộc\n5. Lưu\n6. VERIFY lưới có bản ghi\n7. ★ ${CLEAN(prefix + '-*')}`,
      expectedResult: '5–6. Có đúng bản ghi vừa tạo\n7. Cleanup verify đã mất ≤30s nếu không → CLEANUP_FAILED',
      technique: 'EG',
      coverage: 'Happy path',
    }),
    tc({
      group: g('EG', 'CRUD — sửa'),
      caseName: `${h1} — sửa bản ghi ${prefix}-* vừa tạo trong case`,
      priority: 'P0',
      ref: path,
      prerequisites: pre,
      testData: `Tạo mới ${prefix}-* trong pre; sửa thành …-S`,
      steps: `1. Login\n2. Tạo pre \`${prefix}-\${ts}\` trên \`${path}\`\n3. Mở Sửa\n4. Đổi «${nameField}» thành giá trị + \`-S\`\n5. Lưu\n6. VERIFY lưới\n7. ★ Cleanup`,
      expectedResult: '5–6. Phản ánh giá trị mới\n- Không nút Sửa → BLOCKED FEATURE',
      technique: 'EG',
      coverage: 'Happy path',
    }),
    tc({
      group: g('EG', 'CRUD — xóa + confirm'),
      caseName: `${h1} — xóa ${prefix}-* (+ confirm nếu có)`,
      priority: 'P0',
      ref: path,
      prerequisites: pre,
      testData: `Tạo ${prefix}-*-DEL trong case`,
      steps: `1. Login\n2. Tạo pre \`${prefix}-\${ts}-DEL\`\n3. Xóa → nếu popup confirm thì Đồng ý\n4. VERIFY không còn trên lưới (tick đã xóa + Lọc nếu có)\n5. Nếu sót → thử lại ≤30s; vẫn còn → CLEANUP_FAILED`,
      expectedResult: '3–4. Bản ghi mất (D-02)\n- Ghi nhận có/không confirm',
      technique: 'EG',
      coverage: 'Happy path',
    }),
    tc({
      group: g('CL', 'Popup confirm'),
      caseName: `${h1} — hủy confirm xóa (nếu có popup) — bản ghi còn`,
      priority: 'P1',
      ref: path,
      prerequisites: pre,
      testData: `Tạo ${prefix}-*-KEEP`,
      steps: `1. Login\n2. Tạo pre\n3. Bấm Xóa\n4. Nếu có confirm → Hủy/Đóng\n5. VERIFY bản ghi vẫn còn\n6. ★ Cleanup`,
      expectedResult: '4–5. Không xóa khi Hủy; Not test nếu không popup',
      technique: 'CL',
      coverage: 'UI control',
    }),
    tc({
      group: g('EG', 'Double submit / Back sau lưu'),
      caseName: `${h1} — Lưu thành công rồi Back trình duyệt — không tạo trùng`,
      priority: 'P2',
      ref: path,
      prerequisites: pre,
      testData: `Một lần tạo ${prefix}-*`,
      steps: `1. Login\n2. Thêm + Lưu thành công một bản ghi\n3. Bấm Back trình duyệt\n4. VERIFY không phát sinh bản ghi trùng cùng thao tác\n5. ★ Cleanup`,
      expectedResult: '3–4. Không double-create; sàn không 5xx',
      technique: 'EG',
      coverage: 'Error guessing',
    }),
  ];
}

/** Xuất + presence Nhập (Jordan #8 — không BLOCKED lặp từng màn; meta Q-UI-02 riêng) */
function exportImportDeep(screen, opts) {
  const { path, h1 } = opts;
  const g = (tag, name) => `${screen} › [${tag}] ${name}`;
  return [
    tc({
      group: g('CL', 'Xuất Excel'),
      caseName: `${h1} — Xuất Excel tải được file`,
      priority: 'P1',
      ref: path,
      steps: `1. Login\n2. Mở \`${path}\`\n3. Bấm Xuất Excel\n4. VERIFY download file (tên/dung lượng >0)`,
      expectedResult: '4. Có file tải về; Not test nếu không có nút',
      technique: 'CL',
      coverage: 'UI control',
    }),
    tc({
      group: g('CL', 'Nhập Excel — presence'),
      caseName: `${h1} — presence nút Nhập Excel (không chạy import — xem meta Q-UI-02)`,
      priority: 'P2',
      ref: path,
      steps: `1. Login\n2. Mở \`${path}\`\n3. VERIFY có/không nút Nhập Excel\n4. Không upload file trong case này`,
      expectedResult: '3–4. Presence ghi nhận; chạy import chỉ khi có mẫu chốt (SATD meta Q-UI-02)',
      technique: 'CL',
      coverage: 'UI control',
    }),
  ];
}

const PRE_HS_LOP = '- Có ≥1 lớp trên danh mục (setup P0-4 / `QA-AUTOTEST-LOP-*`); thiếu → BLOCKED DATA, không Failed';

module.exports = {
  BASE_URL,
  ALIAS,
  PRE_APP,
  PRE_HW,
  PRE_HS_LOP,
  CLEAN,
  PENDING,
  tc,
  nextId,
  resetId,
  currentCount,
  textboxDeep,
  gridDeep,
  searchDeep,
  crudDeep,
  exportImportDeep,
  commonListDeep,
  dateRangeDeep,
};
