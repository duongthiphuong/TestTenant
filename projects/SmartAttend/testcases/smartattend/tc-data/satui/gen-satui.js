'use strict';
const screens = require('./screens-meta');
const {
  BASE, ALIAS, AUTH_HINT, PRE_APP, PRE_LOGIN, PRE_HW, PRE_HW2, CLEAN, PENDING,
} = require('./_chung-ui');

let seq = 0;
const out = [];

function id() {
  seq += 1;
  return `SATUI_${String(seq).padStart(3, '0')}`;
}

function add(partial) {
  out.push({
    ref: partial.ref || '',
    testData: partial.testData || '',
    technique: partial.technique || 'EG',
    coverage: partial.coverage || 'Positive',
    ...partial,
    id: partial.id || id(),
  });
}

function group(m, tag, branch) {
  return `${m.id} ${m.name} › [${tag}] ${branch}`;
}

function pathUrl(m) {
  return `${BASE}${m.path}`;
}

// ── M01 Auth ──────────────────────────────────────────────
(function genM01() {
  const m = screens.find((s) => s.id === 'M01');
  add({
    group: group(m, 'EG', 'Landing'),
    ref: 'Probe landing',
    caseName: 'Mở landing SmartAttend — hiện Đăng nhập và Đăng nhập VNeID',
    priority: 'P0',
    prerequisites: `- Trình duyệt sạch\n- URL ${BASE}`,
    testData: 'Không đăng nhập',
    steps: `1. Mở ${BASE}\n2. Quan sát header/hero`,
    expectedResult: `2. Có nút «Đăng nhập» và «Đăng nhập VNeID» (hoặc tương đương)\n- Không lộ stack trace`,
    technique: 'EG',
    coverage: 'Happy path',
  });
  add({
    group: group(m, 'EG', 'SSO form'),
    ref: 'Probe SSO',
    caseName: 'Bấm Đăng nhập — mở form SSO local (UserNameOrEmail + Password)',
    priority: 'P0',
    prerequisites: `- Mở ${BASE}`,
    testData: AUTH_HINT,
    steps: `1. Bấm «Đăng nhập» (không bấm VNeID)\n2. Quan sát form`,
    expectedResult: `2. Form SSO có:\n- Ô «Tên đăng nhập hoặc địa chỉ email»\n- Ô mật khẩu\n- Nút «Đăng nhập»\n- Có mục «Đăng nhập bằng VNeID» tách riêng\n- Action form trỏ authserver-qctech (quan sát DevTools nếu cần)`,
    technique: 'EG',
    coverage: 'Happy path',
  });
  add({
    group: group(m, 'EG', 'Happy login'),
    ref: 'Delta SAT_01',
    caseName: 'Đăng nhập SSO thành công bằng admin_A — vào /dashboard',
    priority: 'P0',
    prerequisites: `- Credential alias ${ALIAS}\n- ${AUTH_HINT}`,
    testData: `Username/password của ${ALIAS}`,
    steps: `1. Mở form SSO\n2. Nhập username và mật khẩu ${ALIAS}\n3. Bấm «Đăng nhập» (không VNeID)\n4. Đợi redirect về app`,
    expectedResult: `4. URL chứa ${BASE}/dashboard (hoặc tương đương đã xác thực)\n- Có sidebar TỔNG QUAN / …\n- Không còn form SSO`,
    technique: 'EG',
    coverage: 'Happy path',
  });
  add({
    group: group(m, 'EP', 'Invalid login'),
    caseName: 'SSO thất bại khi mật khẩu sai (username đúng admin_A)',
    priority: 'P0',
    prerequisites: '- Form SSO mở',
    testData: 'Password sai: Qc@SAI#UI01',
    steps: `1. Nhập username ${ALIAS}, mật khẩu sai\n2. Bấm Đăng nhập`,
    expectedResult: `2. Không vào dashboard\n- Có thông báo lỗi (ghi nguyên văn)\n- Không lộ stack`,
    technique: 'EP',
    coverage: 'Negative',
  });
  add({
    group: group(m, 'EP', 'Invalid login'),
    caseName: 'SSO thất bại khi bỏ trống tên đăng nhập (có mật khẩu thăm dò)',
    priority: 'P0',
    prerequisites: '- Form SSO mở',
    testData: 'User rỗng; pass Qc@ThamDo#01',
    steps: `1. Để trống user; nhập mật khẩu thăm dò\n2. Bấm Đăng nhập`,
    expectedResult: `2. Validation / không đăng nhập thành công`,
    technique: 'EP',
    coverage: 'Validation',
  });
  add({
    group: group(m, 'EP', 'Invalid login'),
    caseName: 'SSO thất bại khi bỏ trống mật khẩu (username admin_A)',
    priority: 'P0',
    prerequisites: '- Form SSO mở',
    testData: 'Pass rỗng',
    steps: `1. Nhập username ${ALIAS}; để trống MK\n2. Bấm Đăng nhập`,
    expectedResult: `2. Validation mật khẩu / không vào app`,
    technique: 'EP',
    coverage: 'Validation',
  });
  add({
    group: group(m, 'EP', 'Invalid login'),
    caseName: 'SSO thất bại khi tài khoản không tồn tại QA-NO-USER-UI',
    priority: 'P0',
    prerequisites: '- Form SSO mở',
    testData: 'QA-NO-USER-UI',
    steps: `1. Nhập QA-NO-USER-UI + MK bất kỳ\n2. Bấm Đăng nhập`,
    expectedResult: `2. Lỗi đăng nhập; không vào app`,
    technique: 'EP',
    coverage: 'Negative',
  });
  add({
    group: group(m, 'EG', 'Ghi nhớ / Quên MK'),
    caseName: 'Presence checkbox Ghi nhớ đăng nhập và link Quên mật khẩu',
    priority: 'P2',
    prerequisites: '- Form SSO mở',
    testData: 'Chỉ quan sát',
    steps: `1. Tìm «Ghi nhớ đăng nhập»\n2. Tìm «Quên mật khẩu?»\n3. Ghi nhận có/không`,
    expectedResult: `1–3. Artifact presence\n- ${PENDING('Q-UI-01 Quên MK', 'Luồng quên MK: ghi nhận; chưa chốt expected')}`,
    technique: 'EG',
    coverage: 'UI',
  });
  add({
    group: group(m, 'EG', 'VNeID'),
    caseName: '[Not test batch thường] Đăng nhập bằng VNeID — chỉ khi QA gọi tên',
    priority: 'P2',
    prerequisites: '- ⛔ Mặc định Not test trừ khi QA lead gọi «chạy VNeID» trong lượt',
    testData: 'VNeID UAT',
    steps: `1. Nếu không có cổng → Not test\n2. (Có cổng) Bấm Đăng nhập bằng VNeID và ghi nhận`,
    expectedResult: `1. Not test mặc định\n2. Khi chạy: ghi URL/callback — ${PENDING('VNeID', 'không Fail oan thiếu tài khoản VNeID')}`,
    technique: 'EG',
    coverage: 'Out of scope default',
  });
  add({
    group: group(m, 'EG', 'Đăng xuất'),
    caseName: 'Đăng xuất từ app — về trạng thái chưa xác thực',
    priority: 'P1',
    prerequisites: PRE_APP,
    testData: 'Menu user admin@…',
    steps: `1. Mở menu user (admin@…)\n2. Bấm Đăng xuất nếu có\n3. Mở lại ${BASE}/dashboard`,
    expectedResult: `2–3. Không còn vào dashboard đã xác thực; yêu cầu đăng nhập lại\n- Không có Đăng xuất trên UI → Blocked + ghi menu user`,
    technique: 'EG',
    coverage: 'State',
  });
  add({
    group: group(m, 'EG', 'Session'),
    caseName: 'Reload /dashboard khi đã login — phiên còn hoặc về login',
    priority: 'P2',
    prerequisites: PRE_APP,
    testData: 'F5',
    steps: `1. Đang ở dashboard\n2. Reload\n3. Ghi nhận`,
    expectedResult: `3. ${PENDING('rule phiên', 'Còn phiên hoặc về SSO — ghi nhận')}\n- Sàn: không 5xx / không stack`,
    technique: 'EG',
    coverage: 'State',
  });
  add({
    group: group(m, 'EG', 'Audit'),
    caseName: 'Không dùng mật khẩu thật trong báo cáo — chỉ alias admin_A',
    priority: 'P3',
    prerequisites: '- Quy tắc D-04',
    testData: 'Meta',
    steps: `1. Khi chạy batch, kiểm tra file kết quả/report không chứa mật khẩu plaintext`,
    expectedResult: `1. Report chỉ dùng alias ${ALIAS}`,
    technique: 'EG',
    coverage: 'AUDIT-BU-PHU',
  });
})();

// ── M02 Dashboard ─────────────────────────────────────────
(function genM02() {
  const m = screens.find((s) => s.id === 'M02');
  add({
    group: group(m, 'EG', 'Mở màn'),
    caseName: 'Mở /dashboard sau login — chào user và khối thống kê',
    priority: 'P0',
    prerequisites: PRE_APP,
    testData: pathUrl(m),
    steps: `1. Mở ${pathUrl(m)}\n2. Quan sát tiêu đề chào và khối KPI/thiết bị`,
    expectedResult: `2. Có lời chào / khu vực thống kê (Mật độ điểm danh / Sự kiện thiết bị…)\n- Sidebar có TỔNG QUAN`,
    technique: 'EG',
    coverage: 'Happy path',
  });
  for (const label of ['1 ngày', '1 tuần', '1 tháng']) {
    add({
      group: group(m, 'EP', 'Khoảng thời gian'),
      caseName: `Dashboard đổi radio «${label}» — biểu đồ/KPI cập nhật không lỗi`,
      priority: 'P1',
      prerequisites: PRE_APP + `\n- Đang ở ${pathUrl(m)}`,
      testData: label,
      steps: `1. Chọn «${label}»\n2. Quan sát khu vực mật độ / sự kiện`,
      expectedResult: `2. Không 5xx; UI phản hồi (số liệu có thể đổi hoặc giữ — ghi nhận)\n- Không trắng trang`,
      technique: 'EP',
      coverage: 'Positive',
    });
  }
  add({
    group: group(m, 'EG', 'Xuất / deep link'),
    caseName: 'Dashboard — nút Xuất báo cáo / Lập lịch báo cáo nếu có',
    priority: 'P2',
    prerequisites: PRE_APP,
    testData: 'Nút trên dashboard',
    steps: `1. Tìm «Xuất báo cáo» hoặc «Lập lịch báo cáo»\n2. Bấm một nút\n3. Ghi URL đích`,
    expectedResult: `2–3. Điều hướng hoặc tải file không 5xx\n- Không có nút → Not test phần đó`,
    technique: 'EG',
    coverage: 'Positive',
  });
  add({
    group: group(m, 'EG', 'KPI thiết bị'),
    caseName: 'Dashboard hiển thị ô Kết nối / Mất kết nối / Đồng bộ / Sự kiện',
    priority: 'P1',
    prerequisites: PRE_APP,
    testData: 'KPI probe',
    steps: `1. Đọc các ô thống kê thiết bị trên dashboard\n2. Ghi số liệu`,
    expectedResult: `2. Có các chỉ số kết nối (artifact)\n- Không chuỗi «Đang tải…» mãi (E-01b)`,
    technique: 'EG',
    coverage: 'Positive',
  });
  add({
    group: group(m, 'EG', 'Responsive'),
    caseName: 'Dashboard viewport 1366 và 390 — chỉ ghi nhận',
    priority: 'P3',
    prerequisites: PRE_APP,
    testData: '1366×768 · 390×844',
    steps: `1. Xem 1366 — chụp\n2. Xem 390 — chụp\n3. Ghi tràn/cắt`,
    expectedResult: `3. Artifact; không tự đặt ngưỡng Pass/Fail`,
    technique: 'EG',
    coverage: 'AUDIT-BU-PHU',
  });
  add({
    group: group(m, 'EG', 'Sidebar'),
    caseName: 'Sidebar đủ nhóm TỔNG QUAN … KẾT NỐI VÀ ĐỒNG BỘ',
    priority: 'P1',
    prerequisites: PRE_APP,
    testData: 'Menu probe',
    steps: `1. Đọc sidebar\n2. Đối chiếu đủ nhóm chính`,
    expectedResult: `2. Có ít nhất: TỔNG QUAN, DANH MỤC NHÀ TRƯỜNG, HỌC SINH, THIẾT BỊ, GIÁM SÁT, BÁO CÁO, KẾT NỐI VÀ ĐỒNG BỘ\n- Thiếu nhóm → Failed kèm danh sách thực tế`,
    technique: 'EG',
    coverage: 'UI',
  });
})();

function genOpenList(m) {
  add({
    group: group(m, 'EG', 'Mở màn'),
    ref: `Probe ${m.path}`,
    caseName: `Mở ${m.name} — H1 «${m.h1}» và lưới/empty`,
    priority: 'P0',
    prerequisites: PRE_APP,
    testData: pathUrl(m),
    steps: `1. Mở ${pathUrl(m)}\n2. Đọc H1 và bảng`,
    expectedResult: `2. H1 chứa «${m.h1}» (hoặc tương đương)\n- Có lưới cột: ${(m.columns || []).slice(0, 6).join(', ')}${(m.columns || []).length > 6 ? '…' : ''}\n- Hoặc empty state rõ; không 5xx`,
    technique: 'EG',
    coverage: 'Happy path',
  });
}

function genSearch(m) {
  if (!m.searchPh) {
    add({
      group: group(m, 'EG', 'Làm mới / lọc'),
      caseName: `${m.name} — Xóa lọc / Làm mới nếu có nút`,
      priority: 'P2',
      prerequisites: PRE_APP + `\n- Đang ở ${m.name}`,
      testData: 'Xóa lọc / Làm mới',
      steps: `1. Tìm nút Xóa lọc hoặc Làm mới\n2. Bấm\n3. Quan sát`,
      expectedResult: `2–3. Không 5xx; danh sách tải lại\n- Không có nút → Not test`,
      technique: 'EG',
      coverage: 'Positive',
    });
    return;
  }
  add({
    group: group(m, 'EP', 'Tìm kiếm'),
    caseName: `${m.name} — tìm với từ khóa có thể khớp (placeholder «${m.searchPh}»)`,
    priority: 'P1',
    prerequisites: PRE_APP + `\n- Đang ở ${m.name}`,
    testData: `Ô «${m.searchPh}»; từ khóa ngắn thăm dò (vd «a» hoặc mã QA-AUTOTEST nếu có)`,
    steps: `1. Nhập từ khóa vào ô tìm\n2. Bấm Tìm kiếm\n3. Quan sát lưới`,
    expectedResult: `3. Lưới lọc theo từ khóa hoặc empty\n- Không bỏ qua bộ lọc (không trả full list khi đang lọc)`,
    technique: 'EP',
    coverage: 'Positive',
  });
  add({
    group: group(m, 'EP', 'Tìm kiếm'),
    caseName: `${m.name} — tìm QA-AUTOTEST-ZZZ-NOHIT — không kết quả`,
    priority: 'P2',
    prerequisites: PRE_APP + `\n- Đang ở ${m.name}`,
    testData: 'QA-AUTOTEST-ZZZ-NOHIT',
    steps: `1. Nhập QA-AUTOTEST-ZZZ-NOHIT\n2. Tìm kiếm`,
    expectedResult: `2. Empty / không có dữ liệu; không lỗi`,
    technique: 'EP',
    coverage: 'Negative',
  });
  add({
    group: group(m, 'EG', 'Xóa lọc'),
    caseName: `${m.name} — Xóa lọc trả lại danh sách không lọc`,
    priority: 'P1',
    prerequisites: PRE_APP + `\n- Đã áp một bộ lọc`,
    testData: 'Xóa lọc',
    steps: `1. Bấm Xóa lọc\n2. Quan sát`,
    expectedResult: `2. Bộ lọc reset; danh sách tải lại không 5xx\n- Không có nút → Not test`,
    technique: 'EG',
    coverage: 'Positive',
  });
}

function genCrud(m) {
  const pfx = m.prefix || 'QA-AUTOTEST';
  // Jordan #3 — M26: không đụng kết nối sẵn / không bật sync hàng loạt
  const knGate = m.id === 'M26'
    ? `\n- Chỉ tạo kết nối tên ${pfx}-*; ★ xóa + verify D-02; không sửa kết nối có sẵn; không bật đồng bộ hàng loạt`
    : '';
  add({
    group: group(m, 'EG', 'Thêm mới'),
    caseName: `${m.name} — thêm ${pfx}-01 thành công`,
    priority: 'P0',
    prerequisites: PRE_APP + (m.hw ? `\n${PRE_HW}` : '') + knGate + `\n${CLEAN(`${pfx}-*`)}`,
    testData: `Tạo mới trong case, tiền tố ${pfx}, không dùng bản ghi có sẵn. Mã/tên: ${pfx}-01`,
    steps: `1. Bấm «${m.addBtn || 'Thêm mới'}»\n2. Điền field bắt buộc với ${pfx}-01 và dữ liệu thăm dò hợp lệ trên form\n3. Lưu\n4. Tìm lại trên lưới`,
    expectedResult: `3–4. Có bản ghi ${pfx}-01\n- Form không mở được → Blocked ghi nút thực tế`,
    technique: 'EG',
    coverage: 'Happy path',
  });
  add({
    group: group(m, 'EP', 'Validation'),
    caseName: `${m.name} — thêm thất bại khi bỏ trống field bắt buộc đầu tiên`,
    priority: 'P1',
    prerequisites: PRE_APP + knGate,
    testData: 'Một field * để trống',
    steps: `1. Bấm ${m.addBtn || 'Thêm mới'}\n2. Để trống đúng 1 field bắt buộc; điền các field khác nếu cần\n3. Lưu`,
    expectedResult: `3. Không tạo bản ghi; validation (ghi nguyên văn / field)`,
    technique: 'EP',
    coverage: 'Validation',
  });
  add({
    group: group(m, 'EG', 'Sửa'),
    caseName: `${m.name} — sửa bản ghi ${pfx}-01`,
    priority: 'P1',
    prerequisites: PRE_APP + knGate + `\n- Có ${pfx}-01 (case thêm) — Failed/Blocked → Blocked\n${CLEAN(`${pfx}-*`)}`,
    testData: `${pfx}-01-S`,
    steps: `1. Mở sửa ${pfx}-01\n2. Đổi tên/mô tả thành ${pfx}-01-S\n3. Lưu\n4. Tìm lại`,
    expectedResult: `3–4. Lưới phản ánh giá trị mới`,
    technique: 'EG',
    coverage: 'Positive',
  });
  add({
    group: group(m, 'EG', 'Xóa'),
    caseName: `${m.name} — xóa bản ghi ${pfx} tạo trong case (+ confirm)`,
    priority: 'P1',
    prerequisites: PRE_APP + knGate + `\n- Tạo ${pfx}-DEL trong case nếu cần\n${CLEAN(`${pfx}-DEL`)}`,
    testData: `${pfx}-DEL`,
    steps: `1. Tạo bản ghi xóa thử nếu chưa có\n2. Xóa\n3. Confirm nếu có popup\n4. Verify không còn trên lưới (+ đã xóa nếu có cờ)`,
    expectedResult: `3. ${PENDING('confirm xóa', 'Có/không confirm: ghi nhận')}\n4. Đã mất — D-02`,
    technique: 'EG',
    coverage: 'Negative',
  });
}

function genExportImport(m) {
  if (m.hasExport) {
    add({
      group: group(m, 'EG', 'Xuất Excel'),
      caseName: `${m.name} — Xuất Excel tải được file`,
      priority: 'P2',
      prerequisites: PRE_APP + `\n- Đang ở ${m.name}`,
      testData: 'Xuất Excel',
      steps: `1. Bấm Xuất Excel\n2. Mở file tải về`,
      expectedResult: `2. File mở được; dung lượng > 0\n- Không có nút → Not test`,
      technique: 'EG',
      coverage: 'Positive',
    });
  }
  if (m.hasImport) {
    add({
      group: group(m, 'EG', 'Nhập Excel'),
      caseName: `${m.name} — Nhập Excel file hợp lệ (mẫu hệ hoặc Dev giao)`,
      priority: 'P2',
      prerequisites: PRE_APP + `\n- Có file mẫu — chưa có → Blocked\n${CLEAN('bản ghi import QA-AUTOTEST')}`,
      testData: 'File mẫu import',
      steps: `1. Bấm Nhập Excel\n2. Chọn file hợp lệ\n3. Xác nhận`,
      expectedResult: `3. Import thành công hoặc báo rõ từng dòng\n- ${PENDING('Q-UI-02', 'Whitelist đuôi/mẫu: ghi nhận')}`,
      technique: 'EG',
      coverage: 'Positive',
    });
    add({
      group: group(m, 'EP', 'Nhập Excel'),
      caseName: `${m.name} — Nhập Excel file sai đuôi (.txt)`,
      priority: 'P1',
      prerequisites: PRE_APP,
      testData: 'QA-AUTOTEST-import-fake.txt',
      steps: `1. Nhập Excel với file .txt\n2. Xác nhận`,
      expectedResult: `2. Từ chối / báo định dạng\n- Không xóa dữ liệu hiện có`,
      technique: 'EP',
      coverage: 'Negative',
    });
  }
}

function genEgBack(m) {
  add({
    group: group(m, 'EG', 'Đoán lỗi'),
    caseName: `${m.name} — Back trình duyệt sau khi ở màn không gây 5xx`,
    priority: 'P3',
    prerequisites: PRE_APP + `\n- Đã mở ${m.name}`,
    testData: 'Back',
    steps: `1. Bấm Back trình duyệt\n2. Quan sát`,
    expectedResult: `2. Không 5xx trắng trang; điều hướng hợp lệ`,
    technique: 'EG',
    coverage: 'Negative',
  });
}

// CRUD / list screens
for (const m of screens) {
  if (!['crud', 'list', 'report'].includes(m.kind)) continue;
  if (m.id === 'M01' || m.id === 'M02') continue;

  genOpenList(m);
  genSearch(m);

  if (m.kind === 'crud') {
    genCrud(m);
    genExportImport(m);
  }

  if (m.kind === 'report') {
    if (m.dateRange) {
      add({
        group: group(m, 'EG', 'Khoảng ngày'),
        caseName: `${m.name} — lọc Ngày bắt đầu / Ngày kết thúc hợp lệ`,
        priority: 'P1',
        prerequisites: PRE_APP + `\n- Đang ở ${m.name}`,
        testData: 'Khoảng 7 ngày gần nhất (thăm dò)',
        steps: `1. Nhập ngày bắt đầu và kết thúc\n2. Tìm kiếm`,
        expectedResult: `2. Lưới theo khoảng hoặc empty; không 5xx`,
        technique: 'EG',
        coverage: 'Positive',
      });
      add({
        group: group(m, 'EP', 'Khoảng ngày'),
        caseName: `${m.name} — ngày kết thúc trước ngày bắt đầu`,
        priority: 'P1',
        prerequisites: PRE_APP,
        testData: 'End < Start',
        steps: `1. Đặt kết thúc < bắt đầu\n2. Tìm kiếm`,
        expectedResult: `2. Validation hoặc không trả dữ liệu sai kỳ\n- ${PENDING('Q-UI-01', 'Hành vi exact: ghi nhận')}`,
        technique: 'EP',
        coverage: 'Validation',
      });
    }
    add({
      group: group(m, 'EG', 'Lọc lớp / mã'),
      caseName: `${m.name} — lọc thêm Lớp nếu có ô Lớp`,
      priority: 'P2',
      prerequisites: PRE_APP,
      testData: 'Ô Lớp nếu có',
      steps: `1. Nếu có ô Lớp: nhập giá trị thăm dò\n2. Tìm\n3. Không có ô → Not test`,
      expectedResult: `2. Lọc áp dụng hoặc empty\n3. Not test nếu không có control`,
      technique: 'EG',
      coverage: 'Positive',
    });
  }

  if (m.extraButtons) {
    for (const btn of m.extraButtons) {
      add({
        group: group(m, 'EG', `Nút ${btn}`),
        caseName: `${m.name} — bấm «${btn}» không 5xx`,
        priority: 'P2',
        prerequisites: PRE_APP + `\n- Đang ở ${m.name}` + (m.hw ? `\n${PRE_HW}` : ''),
        testData: btn,
        steps: `1. Bấm «${btn}»\n2. Quan sát kết quả (dialog/navigate/tải file)`,
        expectedResult: `2. Có phản hồi UI; không 5xx\n- Nút disabled/không có → Not test`,
        technique: 'EG',
        coverage: 'Positive',
      });
    }
  }

  if (m.cardNotTest) {
    add({
      group: group(m, 'EG', 'HW thẻ'),
      caseName: `${m.name} — [Not test HW thẻ D-03] chỉ kiểm UI danh sách`,
      priority: 'P2',
      prerequisites: PRE_APP + '\n- D-03 không HW thẻ → không đo gắn thẻ thật',
      testData: 'UI only',
      steps: `1. Mở màn\n2. Quan sát cột Thẻ / Mặt / Vân tay\n3. Không thao tác đầu đọc thẻ`,
      expectedResult: `2. Lưới hiển thị được\n3. Không Failed vì thiếu HW thẻ`,
      technique: 'EG',
      coverage: 'Out of scope lab',
    });
  }

  if (m.hw && m.id === 'M04') {
    add({
      group: group(m, 'ST', 'Online/Offline'),
      caseName: 'Thiết bị — UI trạng thái kết nối khi máy lab online',
      priority: 'P0',
      prerequisites: PRE_APP + `\n${PRE_HW}`,
      testData: 'TB lab',
      steps: `1. Đảm bảo máy lab online\n2. Mở ${m.name} / chi tiết TB\n3. Đọc cột Kết nối / Trạng thái`,
      expectedResult: `3. Nhãn online/kết nối khớp thực tế (ghi exact)`,
      technique: 'ST',
      coverage: 'State',
    });
    add({
      group: group(m, 'ST', 'Online/Offline'),
      caseName: 'Thiết bị — ngắt mạng lab → UI mất kết nối',
      priority: 'P0',
      prerequisites: PRE_APP + `\n${PRE_HW}\n- ★ Khôi phục mạng sau case`,
      testData: 'Ngắt mạng có kiểm soát',
      steps: `1. Ngắt mạng TB\n2. Làm mới danh sách thiết bị\n3. Đọc trạng thái\n4. Khôi phục mạng`,
      expectedResult: `3. Chuyển mất kết nối/offline (ghi nhận thời gian)\n4. Mạng đã khôi phục`,
      technique: 'ST',
      coverage: 'State',
    });
  }

  if (m.tabs && m.tabs.length) {
    for (const tab of m.tabs) {
      // Jordan #4 — M22 tab Năm học: quay từ Khối (không trùng open mặc định)
      if (m.id === 'M22' && tab === 'Năm học') {
        add({
          group: group(m, 'EP', 'Tab'),
          caseName: `${m.name} — từ tab Khối bấm lại «Năm học» — lưới năm học hiện lại`,
          priority: 'P1',
          prerequisites: PRE_APP + `\n- Đang ở ${m.name}`,
          testData: 'Khối → Năm học',
          steps: `1. Bấm tab «Khối»\n2. Bấm lại tab «Năm học»\n3. Quan sát lưới`,
          expectedResult: `3. Tab «Năm học» active; lưới cột Tên/Từ/Đến/Đang dùng (hoặc empty); không 5xx`,
          technique: 'EP',
          coverage: 'Positive',
        });
        continue;
      }
      add({
        group: group(m, 'EP', 'Tab'),
        caseName: `${m.name} — chuyển tab «${tab}» — lưới/form không 5xx`,
        priority: 'P1',
        prerequisites: PRE_APP + `\n- Đang ở ${m.name}`,
        testData: tab,
        steps: `1. Bấm tab «${tab}»\n2. Quan sát nội dung`,
        expectedResult: `2. Tab active; có lưới/form hoặc empty rõ; không 5xx`,
        technique: 'EP',
        coverage: 'Positive',
      });
    }
  }

  // Jordan #1 — M22 CRUD tab Khối / Lớp
  if (m.id === 'M22') {
    for (const [tab, pfx, label] of [
      ['Khối', 'QA-AUTOTEST-KHOI', 'Khối'],
      ['Lớp', 'QA-AUTOTEST-LOP', 'Lớp'],
    ]) {
      add({
        group: group(m, 'EG', `CRUD tab ${tab}`),
        caseName: `${m.name} — tab «${tab}»: thêm ${pfx}-01 nếu có nút Thêm`,
        priority: 'P1',
        prerequisites: PRE_APP + `\n- Đang ở ${m.name}\n${CLEAN(`${pfx}-*`)}`,
        testData: `${pfx}-01`,
        steps: `1. Bấm tab «${tab}»\n2. Tìm nút Thêm / Thêm ${label} (hoặc tương đương)\n3. Nếu không có nút → dừng Not test\n4. Nếu có: tạo ${pfx}-01, Lưu, tìm lại\n5. ★ Xóa ${pfx}-* + verify`,
        expectedResult: `3. Không có nút → Not test (không Failed)\n4. Có bản ghi ${pfx}-01 trên lưới tab «${tab}»\n5. Đã dọn — D-02`,
        technique: 'EG',
        coverage: 'Happy path',
      });
    }
  }

  // Jordan #2 — M24 tab Lịch học trong tuần
  if (m.id === 'M24') {
    add({
      group: group(m, 'EG', 'Lịch tuần'),
      caseName: 'Lịch học, ngày nghỉ — tab «Lịch học trong tuần»: sửa 1 ô thăm dò rồi hoàn tác',
      priority: 'P1',
      prerequisites: PRE_APP + `\n- Đang ở ${m.name}\n- ★ Hoàn tác mọi thay đổi lịch tuần sau case`,
      testData: '1 ô lịch tuần thăm dò',
      steps: `1. Bấm tab «Lịch học trong tuần»\n2. Ghi nhận control thấy được (checkbox/ô giờ/…)\n3. Nếu có Lưu: đổi 1 ô thăm dò → Lưu → ★ hoàn tác về trạng thái bước 2\n4. Không có Lưu/không sửa được → Not test + ghi control`,
      expectedResult: `2–4. Artifact control\n- Có Lưu: thay đổi rồi hoàn tác thành công\n- Không Lưu → Not test (không Failed)\n- Không 5xx`,
      technique: 'EG',
      coverage: 'Positive',
    });
  }

  // Jordan #6 — M23 giờ lệch (EG + PENDING, không BVA)
  if (m.id === 'M23') {
    add({
      group: group(m, 'EG', 'Khung giờ lệch'),
      caseName: 'Thời gian điểm danh — thêm ca với Kết thúc < Bắt đầu (thăm dò)',
      priority: 'P1',
      prerequisites: PRE_APP + `\n${CLEAN('QA-AUTOTEST-CA-LECH-*')}`,
      testData: 'Kết thúc < Bắt đầu (vd bắt đầu 17:00, kết thúc 07:00) — không gắn ngưỡng BVA',
      steps: `1. Bấm Thêm mới\n2. Điền tên QA-AUTOTEST-CA-LECH-01\n3. Đặt Kết thúc trước Bắt đầu\n4. Lưu\n5. ★ Xóa bản ghi nếu vẫn tạo được`,
      expectedResult: `4. ${PENDING('Q-UI-01 khung giờ', 'Validation chặn hoặc cho phép — ghi nhận; sàn không 5xx / không Pass phần PENDING')}\n5. Đã dọn nếu có bản ghi`,
      technique: 'EG',
      coverage: 'Validation',
    });
  }

  if (m.hw && m.id === 'M07') {
    add({
      group: group(m, 'EG', '★ Face'),
      ref: 'Mở rộng SAT_33 (Wave 1)',
      caseName: 'Học sinh — đăng ký khuôn mặt QA-AUTOTEST trên TB lab',
      priority: 'P0',
      prerequisites: PRE_APP + `\n${PRE_HW}\n- Có HS QA-AUTOTEST trên lưới\n${CLEAN('enroll face test')}\n- Delta UI của SAT_33`,
      testData: 'Modality face',
      steps: `1. Chọn HS QA-AUTOTEST\n2. Thực hiện đăng ký khuôn mặt theo UI màn Học sinh\n3. Đọc cột Khuôn mặt trên lưới`,
      expectedResult: `3. Trạng thái đã có khuôn mặt / đồng bộ được ghi nhận trên đúng màn M07`,
      technique: 'EG',
      coverage: 'Happy path',
    });
    add({
      group: group(m, 'EG', '★ Vân tay'),
      ref: 'Mở rộng SAT_34 (Wave 1)',
      caseName: 'Học sinh — đăng ký vân tay QA-AUTOTEST trên TB lab',
      priority: 'P1',
      prerequisites: PRE_APP + `\n${PRE_HW}\n${CLEAN('enroll vân tay')}\n- Delta UI của SAT_34`,
      testData: 'Modality fingerprint',
      steps: `1. Đăng ký vân tay cho HS test từ màn Học sinh\n2. Đọc trạng thái trên UI`,
      expectedResult: `2. Đăng ký thành công hoặc có trạng thái rõ trên lưới/chi tiết M07`,
      technique: 'EG',
      coverage: 'Happy path',
    });
    add({
      group: group(m, 'EG', 'Nhận diện thử'),
      caseName: 'Học sinh — Nhận diện thử với face đã enroll',
      priority: 'P1',
      prerequisites: PRE_APP + `\n${PRE_HW}\n- Đã enroll face`,
      testData: 'Nhận diện thử',
      steps: `1. Bấm Nhận diện thử\n2. Đưa mặt đã enroll\n3. Đọc kết quả`,
      expectedResult: `3. Nhận đúng HS hoặc báo rõ khớp/không khớp\n- Không có nút → Not test`,
      technique: 'EG',
      coverage: 'Positive',
    });
  }

  if (m.hw && m.id === 'M25') {
    add({
      group: group(m, 'EG', '★ Face NV'),
      caseName: 'Nhân viên — đăng ký khuôn mặt QA-AUTOTEST-NV trên TB lab',
      priority: 'P0',
      prerequisites: PRE_APP + `\n${PRE_HW}\n- Có NV QA-AUTOTEST-NV trên lưới\n${CLEAN('enroll face NV')}`,
      testData: 'Modality face · NV',
      steps: `1. Chọn NV QA-AUTOTEST-NV\n2. Đăng ký khuôn mặt theo UI màn Nhân viên\n3. Đọc cột Khuôn mặt`,
      expectedResult: `3. Trạng thái khuôn mặt cập nhật trên M25`,
      technique: 'EG',
      coverage: 'Happy path',
    });
    add({
      group: group(m, 'EG', '★ Vân tay NV'),
      caseName: 'Nhân viên — đăng ký vân tay QA-AUTOTEST-NV trên TB lab',
      priority: 'P1',
      prerequisites: PRE_APP + `\n${PRE_HW}\n${CLEAN('enroll vân tay NV')}`,
      testData: 'Modality fingerprint · NV',
      steps: `1. Đăng ký vân tay cho NV test từ màn Nhân viên\n2. Đọc trạng thái UI`,
      expectedResult: `2. Thành công hoặc trạng thái rõ trên lưới/chi tiết M25`,
      technique: 'EG',
      coverage: 'Happy path',
    });
    // Jordan #5 — Nhận diện thử sau enroll face
    add({
      group: group(m, 'EG', 'Nhận diện thử'),
      caseName: 'Nhân viên — Nhận diện thử với face đã enroll',
      priority: 'P1',
      prerequisites: PRE_APP + `\n${PRE_HW}\n- Đã enroll face NV (case «đăng ký khuôn mặt QA-AUTOTEST-NV») — Failed/Blocked → Blocked`,
      testData: 'Nhận diện thử',
      steps: `1. Bấm Nhận diện thử\n2. Đưa mặt NV đã enroll\n3. Đọc kết quả`,
      expectedResult: `3. Nhận đúng NV hoặc báo rõ khớp/không khớp\n- Không có nút → Not test`,
      technique: 'EG',
      coverage: 'Positive',
    });
  }

  if (m.hw && m.id === 'M11') {
    add({
      group: group(m, 'EG', '★ Cảnh báo'),
      caseName: 'Giám sát thiết bị — mất kết nối phản ánh trên lưới sau ngắt mạng',
      priority: 'P0',
      prerequisites: PRE_APP + `\n${PRE_HW}\n- ★ Khôi phục mạng`,
      testData: 'Ngắt mạng',
      steps: `1. Ghi trạng thái trước\n2. Ngắt mạng TB\n3. Làm mới\n4. Đọc cột mất kết nối\n5. Khôi phục`,
      expectedResult: `4. Có tín hiệu mất kết nối\n5. Mạng OK`,
      technique: 'EG',
      coverage: 'Happy path',
    });
  }

  genEgBack(m);
}

// ── M13 Webhook ───────────────────────────────────────────
(function genM13() {
  const m = screens.find((s) => s.id === 'M13');
  add({
    group: group(m, 'EG', 'Mở màn'),
    caseName: 'Mở Địa chỉ nhận cảnh báo — có ô URL và nút Lưu',
    priority: 'P0',
    prerequisites: PRE_APP,
    testData: pathUrl(m),
    steps: `1. Mở ${pathUrl(m)}\n2. Quan sát form`,
    expectedResult: `2. Có ô URL (placeholder https://…) và nút Lưu`,
    technique: 'EG',
    coverage: 'Happy path',
  });
  add({
    group: group(m, 'EG', 'Lưu hợp lệ'),
    caseName: 'Lưu webhook URL thăm dò https://example.com/qa-autotest-hook',
    priority: 'P1',
    prerequisites: PRE_APP + `\n- ★ Khôi phục URL cũ sau case nếu có`,
    testData: 'https://example.com/qa-autotest-hook',
    steps: `1. Nhập URL thăm dò\n2. Lưu\n3. Mở lại xác nhận\n4. Khôi phục giá trị cũ nếu cần`,
    expectedResult: `2–3. Lưu thành công; giá trị còn sau reload\n4. Đã khôi phục`,
    technique: 'EG',
    coverage: 'Happy path',
  });
  add({
    group: group(m, 'EP', 'Validation'),
    caseName: 'Lưu webhook khi URL rỗng',
    priority: 'P1',
    prerequisites: PRE_APP,
    testData: 'URL rỗng',
    steps: `1. Xóa URL\n2. Lưu`,
    expectedResult: `2. Validation hoặc không lưu rỗng im lặng — ghi nhận`,
    technique: 'EP',
    coverage: 'Validation',
  });
  add({
    group: group(m, 'EP', 'Validation'),
    caseName: 'Lưu webhook URL không phải http(s) — «abc»',
    priority: 'P1',
    prerequisites: PRE_APP,
    testData: 'abc',
    steps: `1. Nhập abc\n2. Lưu`,
    expectedResult: `2. ${PENDING('Q-UI-01 format URL', 'Chặn hoặc chấp nhận — ghi nhận; sàn không 5xx')}`,
    technique: 'EP',
    coverage: 'Validation',
  });
  add({
    group: group(m, 'EG', 'Back'),
    caseName: 'Webhook — Back không 5xx',
    priority: 'P3',
    prerequisites: PRE_APP,
    testData: 'Back',
    steps: `1. Back\n2. Quan sát`,
    expectedResult: `2. Không 5xx`,
    technique: 'EG',
    coverage: 'Negative',
  });
})();

// ── M18 Backup ────────────────────────────────────────────
(function genM18() {
  const m = screens.find((s) => s.id === 'M18');
  add({
    group: group(m, 'EG', 'Mở màn'),
    caseName: 'Mở Sao lưu, khôi phục — đủ nút tải/chọn file',
    priority: 'P0',
    prerequisites: PRE_APP,
    testData: pathUrl(m),
    steps: `1. Mở ${pathUrl(m)}\n2. Liệt kê nút`,
    expectedResult: `2. Có «Tải bản sao lưu», «Chọn file khôi phục», chọn thư mục/ảnh/zip (theo probe)`,
    technique: 'EG',
    coverage: 'Happy path',
  });
  add({
    group: group(m, 'EG', 'Tải backup'),
    caseName: 'Tải bản sao lưu — file dung lượng > 0',
    priority: 'P0',
    prerequisites: PRE_APP + '\n- ★ Xóa file tạm sau case',
    testData: 'Tải backup',
    steps: `1. Bấm Tải bản sao lưu\n2. Kiểm tra file`,
    expectedResult: `2. File tải về; size > 0`,
    technique: 'EG',
    coverage: 'Happy path',
  });
  add({
    group: group(m, 'EG', 'Restore'),
    caseName: 'Khôi phục từ file backup vừa tải (có confirm nếu có)',
    priority: 'P0',
    prerequisites: PRE_APP + '\n- Có file từ case tải — Failed → Blocked',
    testData: 'File backup',
    steps: `1. Chọn file khôi phục\n2. Xác nhận\n3. Quan sát`,
    expectedResult: `2–3. ${PENDING('Q-SA-06 restore', 'Confirm/ghi đè: ghi nhận')}\n- Không 5xx`,
    technique: 'EG',
    coverage: 'Positive',
  });
  add({
    group: group(m, 'EP', 'File sai'),
    caseName: 'Khôi phục file .txt sai định dạng',
    priority: 'P1',
    prerequisites: PRE_APP,
    testData: 'fake.txt',
    steps: `1. Chọn .txt\n2. Xác nhận`,
    expectedResult: `2. Từ chối; không xóa dữ liệu face hiện có`,
    technique: 'EP',
    coverage: 'Negative',
  });
  add({
    group: group(m, 'EP', 'File hỏng'),
    caseName: 'Khôi phục file 0 byte / cắt cụt',
    priority: 'P1',
    prerequisites: PRE_APP,
    testData: '0 byte',
    steps: `1. Upload file hỏng\n2. Xác nhận`,
    expectedResult: `2. Báo lỗi; không wipe im lặng`,
    technique: 'EP',
    coverage: 'Negative',
  });
  add({
    group: group(m, 'EG', 'Ảnh / zip'),
    caseName: 'Presence chọn thư mục ảnh / nhiều ảnh / file zip',
    priority: 'P2',
    prerequisites: PRE_APP,
    testData: 'Các nút chọn ảnh/zip',
    steps: `1. Thử từng nút chọn thư mục/ảnh/zip (hủy ngay nếu mở file picker)\n2. Ghi nhận`,
    expectedResult: `2. Control mở được file picker\n- ${PENDING('Q-UI-02', 'Luồng import ảnh hàng loạt')}`,
    technique: 'EG',
    coverage: 'UI',
  });
  add({
    group: group(m, 'EG', 'Checkbox'),
    caseName: 'Checkbox «Thay ảnh cho người đã có khuôn mặt» — bật/tắt được',
    priority: 'P2',
    prerequisites: PRE_APP,
    testData: 'Checkbox probe',
    steps: `1. Bật checkbox\n2. Tắt checkbox`,
    expectedResult: `1–2. Trạng thái đổi được trên UI`,
    technique: 'EG',
    coverage: 'Positive',
  });
  add({
    group: group(m, 'EG', 'Back'),
    caseName: 'Sao lưu — Back không 5xx',
    priority: 'P3',
    prerequisites: PRE_APP,
    testData: 'Back',
    steps: `1. Back`,
    expectedResult: `1. Không 5xx`,
    technique: 'EG',
    coverage: 'Negative',
  });
})();

// ── M19 Sync ──────────────────────────────────────────────
(function genM19() {
  const m = screens.find((s) => s.id === 'M19');
  add({
    group: group(m, 'EG', 'Mở màn'),
    caseName: 'Mở Đồng bộ giữa thiết bị — có chọn nguồn/đích và Chuyển dữ liệu',
    priority: 'P0',
    prerequisites: PRE_APP,
    testData: pathUrl(m),
    steps: `1. Mở ${pathUrl(m)}\n2. Quan sát`,
    expectedResult: `2. Có control chọn thiết bị và nút «Chuyển dữ liệu»`,
    technique: 'EG',
    coverage: 'Happy path',
  });
  add({
    group: group(m, 'EG', '★ Sync'),
    caseName: 'Chuyển dữ liệu nhận dạng TB nguồn → đích (2 máy lab)',
    priority: 'P0',
    prerequisites: PRE_APP + `\n${PRE_HW2}`,
    testData: '2 TB lab',
    steps: `1. Chọn nguồn và đích\n2. Chuyển dữ liệu\n3. Kiểm tra đích`,
    expectedResult: `2–3. Thành công; đích nhận diện được HS đã sync\n- 1 máy → Blocked`,
    technique: 'EG',
    coverage: 'Happy path',
  });
  add({
    group: group(m, 'EP', 'Đích offline'),
    caseName: 'Đồng bộ khi đích offline — không thành công giả',
    priority: 'P1',
    prerequisites: PRE_APP + `\n${PRE_HW2}\n- ★ Khôi phục mạng`,
    testData: 'Đích offline',
    steps: `1. Ngắt mạng đích\n2. Chuyển dữ liệu\n3. Đọc thông báo\n4. Khôi phục`,
    expectedResult: `3. Có lỗi/cảnh báo`,
    technique: 'EP',
    coverage: 'Negative',
  });
  add({
    group: group(m, 'EP', 'Thiếu chọn'),
    caseName: 'Chuyển dữ liệu khi chưa chọn đủ nguồn/đích',
    priority: 'P1',
    prerequisites: PRE_APP,
    testData: 'Bỏ trống select',
    steps: `1. Không chọn đủ\n2. Bấm Chuyển dữ liệu`,
    expectedResult: `2. Validation / không chạy sync`,
    technique: 'EP',
    coverage: 'Validation',
  });
  add({
    group: group(m, 'EG', 'Meta 1 máy'),
    caseName: '[Meta lab] Chỉ 1 máy — Blocked các case sync 2 máy',
    priority: 'P2',
    prerequisites: '- Đếm máy lab trước batch',
    testData: '1 hoặc ≥2 máy',
    steps: `1. Đếm máy\n2. =1 → Blocked case sync 2 máy trên Report`,
    expectedResult: `2. Artifact số máy`,
    technique: 'EG',
    coverage: 'Environment',
  });
  add({
    group: group(m, 'EG', 'Back'),
    caseName: 'Đồng bộ TB — Back không 5xx',
    priority: 'P3',
    prerequisites: PRE_APP,
    testData: 'Back',
    steps: `1. Back`,
    expectedResult: `1. Không 5xx`,
    technique: 'EG',
    coverage: 'Negative',
  });
})();

// ── M20 empty ─────────────────────────────────────────────
(function genM20() {
  const m = screens.find((s) => s.id === 'M20');
  add({
    group: group(m, 'EG', 'Presence'),
    caseName: 'Mở Giám sát nhập dữ liệu — ghi nhận UI (probe từng trống)',
    priority: 'P1',
    prerequisites: PRE_APP,
    testData: pathUrl(m),
    steps: `1. Mở ${pathUrl(m)}\n2. Chụp và ghi nội dung`,
    expectedResult: `2. ${PENDING('M20 UI', 'Có nội dung hoặc trang trống/đang xây — ghi nhận; không Failed chỉ vì trống nếu sản phẩm chưa làm')}\n- 5xx → Failed`,
    technique: 'EG',
    coverage: 'Exploration',
  });
  add({
    group: group(m, 'EG', 'Sidebar'),
    caseName: 'Giám sát nhập liệu — vào được từ menu KẾT NỐI VÀ ĐỒNG BỘ',
    priority: 'P2',
    prerequisites: PRE_APP,
    testData: 'Menu',
    steps: `1. Tìm mục menu dẫn tới màn\n2. Click`,
    expectedResult: `2. Vào đúng path hoặc Blocked nếu không có menu`,
    technique: 'EG',
    coverage: 'UI',
  });
})();

// ── Bổ sung gói A cho màn còn mỏng ────────────────────────
(function boost() {
  const byId = (id) => screens.find((s) => s.id === id);

  // M06 lịch BC
  {
    const m = byId('M06');
    add({
      group: group(m, 'EG', 'Cột lưới'),
      caseName: 'Lập lịch báo cáo — lưới đủ cột Phạm vi/Chu kỳ/Nội dung/Người nhận/Trạng thái',
      priority: 'P1',
      prerequisites: PRE_APP,
      testData: pathUrl(m),
      steps: `1. Mở ${pathUrl(m)}\n2. Đọc header cột`,
      expectedResult: `2. Có đủ cột probe: Phạm vi, Chu kỳ, Nội dung, Người nhận, Trạng thái, Lần sinh gần nhất`,
      technique: 'EG',
      coverage: 'UI',
    });
    add({
      group: group(m, 'EG', 'Tạo lịch'),
      caseName: 'Lập lịch báo cáo — tạo lịch QA-AUTOTEST nếu UI cho Thêm',
      priority: 'P1',
      prerequisites: PRE_APP + `\n${CLEAN('lịch QA-AUTOTEST')}\n- Probe 2026-12-15: chưa thấy nút Thêm trên màn này`,
      testData: 'QA-AUTOTEST-LICH-01',
      steps: `1. Tìm nút Thêm/Tạo lịch trên UI\n2. Không có nút → ghi Not test (không Failed) và dừng\n3. Có nút: tạo QA-AUTOTEST-LICH-01 và tìm lại trên lưới`,
      expectedResult: `2. Không có Thêm → Kết quả Dev = Not test (Jordan #3 — không Failed)\n3. Có Thêm → bản ghi xuất hiện trên lưới`,
      technique: 'EG',
      coverage: 'Happy path',
    });
    add({
      group: group(m, 'EG', 'Xóa / tắt'),
      caseName: 'Lập lịch báo cáo — xóa hoặc tắt lịch QA-AUTOTEST',
      priority: 'P2',
      prerequisites: PRE_APP + '\n- Có lịch test hoặc Not test',
      testData: 'Cleanup lịch',
      steps: `1. Xóa/tắt lịch test\n2. Verify`,
      expectedResult: `2. Không còn lịch test hoặc Not test nếu không tạo được`,
      technique: 'EG',
      coverage: 'Positive',
    });
    add({
      group: group(m, 'EG', 'Deep link'),
      caseName: 'Từ Lập lịch — Xem báo cáo đã lưu điều hướng đúng',
      priority: 'P1',
      prerequisites: PRE_APP + `\n- Đang ở ${pathUrl(m)}`,
      testData: 'Xem báo cáo đã lưu',
      steps: `1. Bấm «Xem báo cáo đã lưu»\n2. Đọc URL/H1`,
      expectedResult: `2. Vào /bao-cao/da-luu hoặc H1 «Báo cáo đã lưu»`,
      technique: 'EG',
      coverage: 'Integration',
    });
    add({
      group: group(m, 'EG', 'Empty'),
      caseName: 'Lập lịch báo cáo — empty state hoặc có dòng',
      priority: 'P2',
      prerequisites: PRE_APP,
      testData: 'Quan sát',
      steps: `1. Quan sát lưới trống/có dữ liệu`,
      expectedResult: `1. Empty rõ hoặc có dòng; không 5xx`,
      technique: 'EG',
      coverage: 'UI',
    });
  }

  // M08 chưa ánh xạ
  {
    const m = byId('M08');
    add({
      group: group(m, 'EG', 'Cột'),
      caseName: 'Định danh chưa ánh xạ — đủ cột Ảnh/PIN/Họ tên máy/Gợi ý/Trạng thái',
      priority: 'P1',
      prerequisites: PRE_APP,
      testData: pathUrl(m),
      steps: `1. Mở màn\n2. Đọc cột`,
      expectedResult: `2. Có cột Ảnh, PIN trên máy, Họ tên trên máy, Gợi ý, Trạng thái, Thiết bị`,
      technique: 'EG',
      coverage: 'UI',
    });
    add({
      group: group(m, 'EG', 'Thêm PIN'),
      caseName: 'Định danh chưa ánh xạ — Thêm PIN (form mở được)',
      priority: 'P1',
      prerequisites: PRE_APP + `\n${CLEAN('PIN QA-AUTOTEST nếu tạo')}`,
      testData: 'Thêm PIN',
      steps: `1. Bấm Thêm PIN\n2. Quan sát form\n3. Hủy hoặc lưu với dữ liệu test rồi dọn`,
      expectedResult: `2. Form/dialog mở\n3. ${PENDING('Q-UI-01 PIN', 'Rule PIN: ghi nhận')}`,
      technique: 'EG',
      coverage: 'Positive',
    });
    add({
      group: group(m, 'EG', 'Ánh xạ'),
      caseName: 'Định danh chưa ánh xạ — thao tác gợi ý ánh xạ nếu có dòng',
      priority: 'P1',
      prerequisites: PRE_APP + '\n- Có ≥1 dòng chưa ánh xạ — không có → Blocked',
      testData: 'Gợi ý',
      steps: `1. Chọn một dòng có gợi ý\n2. Thực hiện ánh xạ theo UI\n3. Verify trạng thái`,
      expectedResult: `3. Trạng thái đổi hoặc có thông báo rõ\n- Không có dòng → Blocked`,
      technique: 'EG',
      coverage: 'Happy path',
    });
    add({
      group: group(m, 'EP', 'Lọc'),
      caseName: 'Định danh chưa ánh xạ — dùng bộ lọc/select trên màn',
      priority: 'P2',
      prerequisites: PRE_APP,
      testData: 'Select probe',
      steps: `1. Đổi giá trị select lọc nếu có\n2. Quan sát lưới`,
      expectedResult: `2. Lưới phản hồi; không 5xx`,
      technique: 'EP',
      coverage: 'Positive',
    });
    add({
      group: group(m, 'EG', 'Empty'),
      caseName: 'Định danh chưa ánh xạ — không còn dòng: empty rõ',
      priority: 'P2',
      prerequisites: PRE_APP,
      testData: 'Empty',
      steps: `1. Quan sát khi không có dữ liệu (hoặc lọc về rỗng)`,
      expectedResult: `1. Empty state tiếng Việt hoặc lưới 0 dòng; không lỗi`,
      technique: 'EG',
      coverage: 'UI',
    });
  }

  // M09 nghỉ phép — thêm tìm/validation ngày
  {
    const m = byId('M09');
    add({
      group: group(m, 'EP', 'Ngày'),
      caseName: 'Nghỉ phép — đến ngày trước từ ngày',
      priority: 'P1',
      prerequisites: PRE_APP,
      testData: 'End < Start',
      steps: `1. Thêm đơn\n2. Đến ngày < Từ ngày\n3. Lưu`,
      expectedResult: `3. Validation\n- Không tạo đơn lệch ngày`,
      technique: 'EP',
      coverage: 'Validation',
    });
    add({
      group: group(m, 'EG', 'Cột'),
      caseName: 'Nghỉ phép — lưới đủ cột Mã/Họ tên/Lớp/Từ–Đến/Buổi/Lý do',
      priority: 'P2',
      prerequisites: PRE_APP,
      testData: 'Cột',
      steps: `1. Đọc header`,
      expectedResult: `1. Đủ cột probe`,
      technique: 'EG',
      coverage: 'UI',
    });
    add({
      group: group(m, 'EG', 'Buổi'),
      caseName: 'Nghỉ phép — chọn buổi (sáng/chiều) trên form thêm',
      priority: 'P2',
      prerequisites: PRE_APP,
      testData: 'Buổi',
      steps: `1. Thêm đơn\n2. Chọn buổi nếu có control\n3. Hủy hoặc lưu test rồi dọn`,
      expectedResult: `2. Control buổi chọn được\n- Không có → Not test`,
      technique: 'EG',
      coverage: 'Positive',
    });
  }

  // M10 RFID UI
  {
    const m = byId('M10');
    add({
      group: group(m, 'EG', 'Cột biometrics'),
      caseName: 'Thẻ RFID — cột Mặt / Vân tay hiển thị trạng thái',
      priority: 'P1',
      prerequisites: PRE_APP,
      testData: 'Cột',
      steps: `1. Đọc cột Mặt, Vân tay, Thẻ`,
      expectedResult: `1. Cột có trên lưới (giá trị có/không tùy dữ liệu)`,
      technique: 'EG',
      coverage: 'UI',
    });
    add({
      group: group(m, 'EG', 'Khu vực'),
      caseName: 'Thẻ RFID — cột Khu vực có dữ liệu hoặc trống rõ',
      priority: 'P2',
      prerequisites: PRE_APP,
      testData: 'Khu vực',
      steps: `1. Đọc cột Khu vực`,
      expectedResult: `1. Cột tồn tại`,
      technique: 'EG',
      coverage: 'UI',
    });
    add({
      group: group(m, 'EP', 'Tìm'),
      caseName: 'Thẻ RFID — tìm theo mã/tên không ra',
      priority: 'P2',
      prerequisites: PRE_APP,
      testData: 'QA-AUTOTEST-ZZZ-RFID',
      steps: `1. Tìm QA-AUTOTEST-ZZZ-RFID`,
      expectedResult: `1. Empty`,
      technique: 'EP',
      coverage: 'Negative',
    });
  }

  // M11 giám sát TB
  {
    const m = byId('M11');
    add({
      group: group(m, 'EG', 'Xuất hoạt động'),
      caseName: 'Giám sát thiết bị — Xuất hoạt động tải file hoặc điều hướng',
      priority: 'P2',
      prerequisites: PRE_APP,
      testData: 'Xuất hoạt động',
      steps: `1. Bấm Xuất hoạt động\n2. Quan sát`,
      expectedResult: `2. File hoặc trang báo cáo; không 5xx`,
      technique: 'EG',
      coverage: 'Positive',
    });
    add({
      group: group(m, 'EG', 'Làm mới'),
      caseName: 'Giám sát thiết bị — Làm mới cập nhật lưới',
      priority: 'P1',
      prerequisites: PRE_APP,
      testData: 'Làm mới',
      steps: `1. Bấm Làm mới\n2. Quan sát`,
      expectedResult: `2. Lưới reload không 5xx`,
      technique: 'EG',
      coverage: 'Positive',
    });
    add({
      group: group(m, 'EP', 'Tìm serial'),
      caseName: 'Giám sát thiết bị — tìm serial không tồn tại',
      priority: 'P2',
      prerequisites: PRE_APP,
      testData: 'SERIAL-NOHIT-UI',
      steps: `1. Nhập SERIAL-NOHIT-UI\n2. Tìm`,
      expectedResult: `2. Empty`,
      technique: 'EP',
      coverage: 'Negative',
    });
    add({
      group: group(m, 'EG', 'Cột thời gian'),
      caseName: 'Giám sát thiết bị — cột thời gian kiểm tra / mất kết nối / kết nối lần cuối',
      priority: 'P1',
      prerequisites: PRE_APP,
      testData: 'Cột thời gian',
      steps: `1. Đọc header cột thời gian`,
      expectedResult: `1. Có các cột thời gian theo probe`,
      technique: 'EG',
      coverage: 'UI',
    });
  }

  // M12 sĩ số
  {
    const m = byId('M12');
    add({
      group: group(m, 'EG', 'Cột sĩ số'),
      caseName: 'Giám sát sĩ số — cột Có mặt/Vắng/Có phép/Ngoài khu vực',
      priority: 'P1',
      prerequisites: PRE_APP,
      testData: 'Cột',
      steps: `1. Đọc cột`,
      expectedResult: `1. Đủ cột probe`,
      technique: 'EG',
      coverage: 'UI',
    });
    add({
      group: group(m, 'EG', 'Làm mới'),
      caseName: 'Giám sát sĩ số — Làm mới',
      priority: 'P1',
      prerequisites: PRE_APP,
      testData: 'Làm mới',
      steps: `1. Bấm Làm mới`,
      expectedResult: `1. Reload không 5xx`,
      technique: 'EG',
      coverage: 'Positive',
    });
    add({
      group: group(m, 'EG', 'Số liệu'),
      caseName: 'Giám sát sĩ số — Sĩ số ≥ Có mặt (bất biến nếu có dòng)',
      priority: 'P1',
      prerequisites: PRE_APP + '\n- Có ≥1 dòng lớp — không có → Blocked',
      testData: 'Đối chiếu số',
      steps: `1. Với mỗi dòng: ghi Sĩ số, Có mặt, Vắng\n2. Kiểm tra Sĩ số ≥ Có mặt`,
      expectedResult: `2. Không âm; Sĩ số ≥ Có mặt\n- Lệch → Failed`,
      technique: 'EG',
      coverage: 'Data integrity',
    });
    add({
      group: group(m, 'EG', 'Empty'),
      caseName: 'Giám sát sĩ số — empty khi không có lớp',
      priority: 'P2',
      prerequisites: PRE_APP,
      testData: 'Empty',
      steps: `1. Quan sát empty/có dữ liệu`,
      expectedResult: `1. Hiển thị hợp lệ`,
      technique: 'EG',
      coverage: 'UI',
    });
  }

  // M14–M16 báo cáo bổ sung
  for (const id of ['M14', 'M15', 'M16']) {
    const m = byId(id);
    add({
      group: group(m, 'EG', 'Cột đầy đủ'),
      caseName: `${m.name} — đối chiếu đủ cột chính trên header`,
      priority: 'P1',
      prerequisites: PRE_APP,
      testData: (m.columns || []).join(', '),
      steps: `1. Đọc header cột\n2. Đối chiếu danh sách probe`,
      expectedResult: `2. Có các cột: ${(m.columns || []).slice(0, 8).join(', ')}…`,
      technique: 'EG',
      coverage: 'UI',
    });
    add({
      group: group(m, 'EG', 'Xuất nếu có'),
      caseName: `${m.name} — xuất/tải nếu có nút Xuất`,
      priority: 'P3',
      prerequisites: PRE_APP,
      testData: 'Xuất',
      steps: `1. Tìm nút Xuất\n2. Có thì bấm; không thì Not test`,
      expectedResult: `2. File hoặc Not test`,
      technique: 'EG',
      coverage: 'Positive',
    });
  }

  // M17 báo cáo đã lưu
  {
    const m = byId('M17');
    add({
      group: group(m, 'EG', 'Cột'),
      caseName: 'Báo cáo đã lưu — cột Chu kỳ/Kỳ/Trường/Nội dung/Số dòng/Sinh lúc/TT',
      priority: 'P1',
      prerequisites: PRE_APP,
      testData: 'Cột',
      steps: `1. Đọc header`,
      expectedResult: `1. Đủ cột probe`,
      technique: 'EG',
      coverage: 'UI',
    });
    add({
      group: group(m, 'EG', 'Tải / xem'),
      caseName: 'Báo cáo đã lưu — mở/tải một báo cáo nếu có dòng',
      priority: 'P1',
      prerequisites: PRE_APP + '\n- Có ≥1 báo cáo — không có → Blocked',
      testData: 'Dòng đầu',
      steps: `1. Mở/tải báo cáo đầu tiên\n2. Quan sát`,
      expectedResult: `2. File hoặc trang chi tiết; không 5xx\n- Không có dòng → Blocked`,
      technique: 'EG',
      coverage: 'Happy path',
    });
    add({
      group: group(m, 'EG', 'Lọc'),
      caseName: 'Báo cáo đã lưu — dùng select lọc nếu có',
      priority: 'P2',
      prerequisites: PRE_APP,
      testData: 'Select',
      steps: `1. Đổi select\n2. Quan sát`,
      expectedResult: `2. Lưới cập nhật hoặc giữ; không 5xx`,
      technique: 'EG',
      coverage: 'Positive',
    });
    add({
      group: group(m, 'EG', 'Empty'),
      caseName: 'Báo cáo đã lưu — empty state khi không có báo cáo',
      priority: 'P2',
      prerequisites: PRE_APP,
      testData: 'Empty',
      steps: `1. Quan sát`,
      expectedResult: `1. Empty rõ hoặc có dòng`,
      technique: 'EG',
      coverage: 'UI',
    });
  }

  // M04 thêm GATE firmware UI
  {
    const m = byId('M04');
    add({
      group: group(m, 'EG', 'GATE firmware'),
      caseName: '[GATE·Not test mặc định] Thiết bị — cập nhật firmware trên UI',
      priority: 'P2',
      prerequisites: PRE_APP + `\n${PRE_HW}\n- Mặc định Not test trừ QA lead gọi tên`,
      testData: 'Firmware',
      steps: `1. Không có cổng → Not test\n2. Có cổng: cập nhật theo UI`,
      expectedResult: `1. Not test mặc định`,
      technique: 'EG',
      coverage: 'Risk',
    });
    add({
      group: group(m, 'EG', 'Chi tiết TB'),
      caseName: 'Thiết bị — mở chi tiết một TB xem Serial/Trường/Khuôn mặt',
      priority: 'P1',
      prerequisites: PRE_APP + '\n- Có ≥1 TB trên lưới — không có → Blocked',
      testData: 'Chi tiết',
      steps: `1. Mở một dòng TB\n2. Đọc thông tin`,
      expectedResult: `2. Có Serial/trạng thái; không 5xx`,
      technique: 'EG',
      coverage: 'Positive',
    });
  }

  // M03 thêm cột/trạng thái
  {
    const m = byId('M03');
    add({
      group: group(m, 'EG', 'Trạng thái'),
      caseName: 'Trường học — cột Trạng thái hiển thị được',
      priority: 'P2',
      prerequisites: PRE_APP,
      testData: 'Trạng thái',
      steps: `1. Đọc cột Trạng thái trên lưới`,
      expectedResult: `1. Cột có giá trị hoặc trống rõ`,
      technique: 'EG',
      coverage: 'UI',
    });
    add({
      group: group(m, 'EG', 'Lọc select'),
      caseName: 'Trường học — dùng các select lọc trên thanh công cụ',
      priority: 'P2',
      prerequisites: PRE_APP,
      testData: 'Select',
      steps: `1. Đổi từng select\n2. Tìm/quan sát`,
      expectedResult: `2. Không 5xx`,
      technique: 'EG',
      coverage: 'Positive',
    });
  }

  // Jordan #1 — bổ sung M13 webhook
  {
    const m = byId('M13');
    add({
      group: group(m, 'EG', 'Reload sau lưu'),
      caseName: 'Webhook — sau Lưu, reload trang vẫn giữ URL đã lưu',
      priority: 'P1',
      prerequisites: PRE_APP + `\n- Đã lưu URL thăm dò trong case trước hoặc trong case này\n- ★ Khôi phục URL cũ`,
      testData: 'https://example.com/qa-autotest-hook-2',
      steps: `1. Lưu URL thăm dò\n2. Reload trang\n3. Đọc giá trị ô URL\n4. Khôi phục`,
      expectedResult: `3. URL còn đúng giá trị đã lưu`,
      technique: 'EG',
      coverage: 'State',
    });
    add({
      group: group(m, 'EP', 'URL thăm dò'),
      caseName: 'Webhook — URL chứa `<script>` (thăm dò XSS lưu trữ)',
      priority: 'P1',
      prerequisites: PRE_APP + '\n- ★ Không để URL độc trên hệ; khôi phục sau case\n- Cổng giả lập D-02',
      testData: 'https://example.com/?q=<script>alert(1)</script>',
      steps: `1. Nhập URL có đoạn script\n2. Lưu\n3. Reload và xem ô URL / HTML\n4. Khôi phục URL an toàn`,
      expectedResult: `3. Không thực thi script trên trang admin\n- Giá trị được encode/escapes hoặc từ chối — ghi nhận\n4. Đã khôi phục`,
      technique: 'EP',
      coverage: 'Security',
    });
    add({
      group: group(m, 'EG', 'HTTPS'),
      caseName: 'Webhook — lưu URL http:// (không s) — ghi nhận chặn/cho phép',
      priority: 'P2',
      prerequisites: PRE_APP + '\n- ★ Khôi phục',
      testData: 'http://example.com/qa-hook',
      steps: `1. Nhập http://…\n2. Lưu\n3. Ghi nhận\n4. Khôi phục`,
      expectedResult: `3. ${PENDING('Q-UI-01 http', 'Chặn hoặc cho phép — ghi nhận; sàn không 5xx')}`,
      technique: 'EG',
      coverage: 'Validation',
    });
    add({
      group: group(m, 'EG', 'Sidebar'),
      caseName: 'Webhook — vào từ menu GIÁM SÁT',
      priority: 'P2',
      prerequisites: PRE_APP,
      testData: 'Menu',
      steps: `1. Mở sidebar GIÁM SÁT\n2. Chọn mục địa chỉ cảnh báo / webhook\n3. Xác nhận path`,
      expectedResult: `3. Vào ${pathUrl(m)} hoặc H1 đúng\n- Không có menu → mở trực tiếp path vẫn Pass phần URL`,
      technique: 'EG',
      coverage: 'UI',
    });
    genEgBack(m);
  }

  // Jordan #1 — bổ sung M19 sync
  {
    const m = byId('M19');
    add({
      group: group(m, 'EP', 'Nguồn = đích'),
      caseName: 'Đồng bộ — chọn cùng một TB làm nguồn và đích',
      priority: 'P1',
      prerequisites: PRE_APP + `\n${PRE_HW}`,
      testData: 'Nguồn = đích',
      steps: `1. Chọn cùng TB cho nguồn và đích\n2. Chuyển dữ liệu`,
      expectedResult: `2. Validation / từ chối hoặc báo không hợp lệ\n- Không làm hỏng dữ liệu TB`,
      technique: 'EP',
      coverage: 'Validation',
    });
    add({
      group: group(m, 'EG', 'Nguồn trống enroll'),
      caseName: 'Đồng bộ — nguồn không có dữ liệu nhận dạng',
      priority: 'P1',
      prerequisites: PRE_APP + `\n${PRE_HW2}`,
      testData: 'Nguồn trống',
      steps: `1. Chọn nguồn chưa enroll\n2. Chuyển sang đích\n3. Đọc thông báo`,
      expectedResult: `3. Báo không có dữ liệu / 0 bản ghi — không xóa dữ liệu đích`,
      technique: 'EG',
      coverage: 'Negative',
    });
    add({
      group: group(m, 'EG', 'Delta Wave 1'),
      ref: 'Mở rộng SAT_42',
      caseName: 'Đồng bộ UI — đối chiếu với luồng SAT_42 (Wave 1)',
      priority: 'P2',
      prerequisites: PRE_APP + `\n${PRE_HW2}`,
      testData: 'Cùng 2 TB lab',
      steps: `1. Chạy chuyển dữ liệu trên đúng màn M19\n2. Ghi nhận khác biệt UI so với mô tả SAT_42`,
      expectedResult: `2. Sync chạy được trên path /quan-ly/dong-bo-thiet-bi\n- Artifact so với Wave 1`,
      technique: 'EG',
      coverage: 'Integration',
    });
    add({
      group: group(m, 'EG', 'Select'),
      caseName: 'Đồng bộ — hai ô chọn thiết bị mở danh sách TB',
      priority: 'P1',
      prerequisites: PRE_APP,
      testData: 'Dropdown',
      steps: `1. Mở select nguồn\n2. Mở select đích\n3. Đóng`,
      expectedResult: `1–2. Có danh sách TB hoặc empty rõ`,
      technique: 'EG',
      coverage: 'UI',
    });
  }

  // Jordan #1 — M20 giữ 2 + làm rõ
  {
    const m = byId('M20');
    add({
      group: group(m, 'EG', 'Ghi chú probe'),
      caseName: 'Giám sát nhập liệu — [chấp nhận 2 case] UI trống theo probe không Failed',
      priority: 'P2',
      prerequisites: PRE_APP + '\n- Jordan #1: màn probe trống — không bổ sung CRUD giả',
      testData: 'Meta',
      steps: `1. Xác nhận vẫn path ${pathUrl(m)}\n2. Ghi nhận không có lưới/nút nghiệp vụ`,
      expectedResult: `2. Trang mở được; trống → Pass phần presence + ghi chú\n- 5xx → Failed`,
      technique: 'EG',
      coverage: 'Exploration',
    });
  }

  // M21 meta — sau probe 2026-12-15
  {
    add({
      group: 'M21 Submenu probe › [EG] Xác nhận bản đồ',
      ref: 'Q-probe-01 đóng · D-SA-04',
      caseName: '[Meta] Xác nhận 6 path mới M22–M27 mở được từ sidebar / deep link',
      priority: 'P1',
      prerequisites: PRE_APP + '\n- Probe M21 labels/DOM 2026-12-15',
      testData: [
        '/khai-bao/danh-muc',
        '/thiet-lap/ca',
        '/thiet-lap/lich-hoc',
        '/khai-bao/nhan-vien',
        '/ket-noi',
        '/huong-dan',
      ].join(' · '),
      steps: `1. Mở lần lượt 6 path trên (hoặc qua menu DANH MỤC / NHÂN VIÊN / KẾT NỐI / TRỢ GIÚP)\n2. Đối chiếu H1 với M22–M27\n3. Mở QUẢN TRỊ — ghi nhận có/không mục con`,
      expectedResult: `1–2. Đủ 6 H1: Năm học… · Thời gian điểm danh · Lịch học… · Nhân viên · Các kết nối · Hướng dẫn sử dụng\n3. QUẢN TRỊ không có leaf path riêng với admin_A → ghi nhận (không Failed) — Q-probe-02`,
      technique: 'EG',
      coverage: 'Environment',
    });
  }
})();

// ── M27 Hướng dẫn ─────────────────────────────────────────
(function genM27() {
  const m = screens.find((s) => s.id === 'M27');
  add({
    group: group(m, 'EG', 'Mở màn'),
    caseName: 'Mở Hướng dẫn sử dụng — H1 đúng, có mục lục chức năng',
    priority: 'P1',
    prerequisites: PRE_APP,
    testData: pathUrl(m),
    steps: `1. Mở ${pathUrl(m)} (hoặc menu TRỢ GIÚP)\n2. Đọc H1 và danh sách mục`,
    expectedResult: `2. H1 «Hướng dẫn sử dụng»\n- Có liên kết/mục tới các chức năng (Trường học, Học sinh, Nhân viên…)`,
    technique: 'EG',
    coverage: 'Happy path',
  });
  add({
    group: group(m, 'EG', 'Deep link mục'),
    caseName: 'Hướng dẫn — bấm một mục (vd «Trường học») điều hướng hoặc cuộn đúng nội dung',
    priority: 'P2',
    prerequisites: PRE_APP + `\n- Đang ở ${pathUrl(m)}`,
    testData: 'Mục «Trường học»',
    steps: `1. Bấm mục «Trường học» (hoặc tương đương)\n2. Quan sát`,
    expectedResult: `2. Cuộn tới đoạn hướng dẫn / mở trang liên quan; không 5xx`,
    technique: 'EG',
    coverage: 'Positive',
  });
  add({
    group: group(m, 'EG', 'Menu TRỢ GIÚP'),
    caseName: 'Vào Hướng dẫn từ nhóm menu TRỢ GIÚP',
    priority: 'P2',
    prerequisites: PRE_APP,
    testData: 'Sidebar TRỢ GIÚP',
    steps: `1. Bấm TRỢ GIÚP trên sidebar\n2. Chọn Hướng dẫn nếu có submenu\n3. Xác nhận path /huong-dan`,
    expectedResult: `3. Vào ${pathUrl(m)}\n- Menu không bung / không có mục → mở deep link vẫn Pass phần URL`,
    technique: 'EG',
    coverage: 'UI',
  });
  genEgBack(m);
})();

module.exports = { TEST_CASES: out, count: out.length, lastId: out[out.length - 1]?.id };
