'use strict';
/**
 * Sinh sheet «Công cụ - Tóm tắt» — bản sau Jordan (QA chọn tất cả #1–#5).
 * Chạy: node projects/Lumina/testcases/_gen-cct-tom-tat.js
 */
const fs = require('fs');
const path = require('path');
const ExcelJS = require('exceljs');

const XLSX = path.join(__dirname, 'testcase_Lumina.xlsx');
const DRAFT = path.join(__dirname, '.draft_cong-cu-tom-tat.json');
const SHEET = 'Công cụ - Tóm tắt';

const MUC = ['Tự động', 'Ngắn gọn', 'Trung bình', 'Chi tiết'];
const DINH_DANG = ['Tự động', 'Danh sách', 'Bảng', 'Đoạn văn'];

const PRE =
  'Đăng nhập user có quyền mở /cong-cu. Có file testdata/cong-cu/CC-CV-01.docx và PASTE-CV-01.txt. Tiền tố lần chạy QA-AUTOTEST-CC-<RUN_ID>.';

function stepsFile(muc, dd) {
  return [
    '1. Mở /cong-cu → tìm/mở «Tóm tắt công văn» (URL dạng /cong-cu/{id}).',
    '2. Tab «Chọn tệp»: kéo/chọn file CC-CV-01.docx (hoặc bấm chọn tệp).',
    '3. Chờ file **quét xong** (D-06) — không bấm Tóm tắt khi còn «Đang quét/đang tải». Quét lỗi → dừng, ghi Failed/Blocked theo thông báo.',
    `4. CẤU HÌNH → Mức độ tóm tắt: chọn đúng «${muc}».`,
    `5. Định dạng kết quả: chọn đúng «${dd}».`,
    '6. Bấm CTA «Tóm tắt». Chờ kết quả (không đóng tab).',
    '7. Chụp màn hình + lưu text kết quả vào results (artifact).',
  ].join('\n');
}

function stepsPaste(muc, dd) {
  return [
    '1. Mở /cong-cu → «Tóm tắt công văn».',
    '2. Tab «Dán văn bản»: mở PASTE-CV-01.txt → copy toàn bộ → dán vào ô.',
    `3. Mức độ tóm tắt: «${muc}».`,
    `4. Định dạng kết quả: «${dd}».`,
    '5. Bấm «Tóm tắt». Chờ kết quả.',
    '6. Lưu artifact (ảnh + text).',
  ].join('\n');
}

function formatExpected(dd) {
  if (dd === 'Danh sách') {
    return (
      '[ASSUMPTION] Mong UI/kết quả thiên về danh sách hoặc gạch đầu dòng. ' +
      'Nếu vùng kết quả chỉ là đoạn văn thuần: ghi artifact, Failed chỉ khi UI có control/bố cục «bảng·danh sách» rõ mà không đổi theo lựa chọn. Không Failed chỉ vì model viết paragraph.'
    );
  }
  if (dd === 'Bảng') {
    return (
      '[ASSUMPTION] Mong UI/kết quả thiên về bảng. ' +
      'Nếu chỉ ra đoạn văn: ghi artifact; Failed chỉ khi UI có control bảng rõ mà không đổi theo lựa chọn «Bảng». Không Failed chỉ vì model không vẽ table HTML.'
    );
  }
  if (dd === 'Đoạn văn') {
    return 'Kết quả dạng đoạn văn liên tục (quan sát UI) — ghi artifact.';
  }
  return 'Định dạng «Tự động»: hệ thống tự chọn bố cục — ghi nhận dạng thực tế vào artifact.';
}

function mucExpected(muc) {
  if (muc === 'Ngắn gọn') {
    return (
      'Độ dài kết quả ngắn hơn rõ so với mức «Chi tiết» trên cùng nguồn. ' +
      'Tiên quyết so sánh: đã chạy case mức Chi tiết cùng nguồn trong batch (R-22) — ghi ID case đối chứng vào cột Kết quả thực tế khi chạy.'
    );
  }
  if (muc === 'Chi tiết') {
    return (
      'Kết quả dài/đủ ý hơn mức «Ngắn gọn» trên cùng nguồn. ' +
      'Tiên quyết so sánh: đã chạy case mức Ngắn gọn cùng nguồn trong batch (R-22) — ghi ID case đối chứng khi chạy.'
    );
  }
  return `Mức «${muc}»: ghi nhận độ dài/ý vào artifact.`;
}

function expected(muc, dd, nguon) {
  return [
    `Nguồn «${nguon}» được nhận; CTA chạy được.`,
    `Kết quả hiện ở vùng kết quả (không còn «Chưa có kết quả»).`,
    `Cấu hình đã chọn vẫn hiển thị: mức «${muc}», định dạng «${dd}».`,
    formatExpected(dd),
    mucExpected(muc),
    '[PENDING Q-LUM-33] Thu %/đối chiếu ý chính theo GOLD-STUB.json — KHÔNG chấm PASS/FAIL chất lượng nội dung đến khi có rubric.',
  ].join('\n');
}

function prereqForMuc(muc) {
  if (muc === 'Ngắn gọn') {
    return (
      PRE +
      ' So sánh độ dài (R-22): trong cùng batch đã chạy (hoặc sẽ chạy) case mức «Chi tiết» cùng nguồn file/paste — ghi ID đối chứng khi báo cáo.'
    );
  }
  if (muc === 'Chi tiết') {
    return (
      PRE +
      ' So sánh độ dài (R-22): trong cùng batch đã chạy (hoặc sẽ chạy) case mức «Ngắn gọn» cùng nguồn — ghi ID đối chứng khi báo cáo.'
    );
  }
  return PRE;
}

const cases = [];
let n = 0;
const nextId = () => {
  n += 1;
  return `CCT_${String(n).padStart(2, '0')}`;
};

function pushCase(row) {
  cases.push({
    group: row.group,
    id: row.id,
    ref: row.ref,
    caseName: row.caseName,
    priority: row.priority,
    prerequisites: row.prerequisites,
    testData: row.testData,
    steps: row.steps,
    expectedResult: row.expectedResult,
    technique: row.technique,
    coverage: row.coverage,
    resultDev: '',
    actualResult: '',
  });
}

const G_OPEN = 'UC-02 Chạy Tóm tắt công văn › [EG] Mở tool và điều khiển cơ bản';
pushCase({
  group: G_OPEN,
  id: nextId(),
  ref: 'UC-02',
  caseName: 'Mở «Tóm tắt công văn» từ /cong-cu — hiện form nguồn + cấu hình + CTA',
  priority: 'P0',
  prerequisites: PRE,
  testData: 'Route /cong-cu; tool name = Tóm tắt công văn',
  steps: [
    '1. Đăng nhập → mở /cong-cu.',
    '2. Tìm card «Tóm tắt công văn» (ô tìm nếu cần) → mở.',
    '3. Quan sát: tab Chọn tệp / Dán văn bản / Chọn từ bộ dữ liệu; khối CẤU HÌNH (mức độ, định dạng); nút «Tóm tắt»; mục Lịch sử.',
  ].join('\n'),
  expectedResult:
    'Vào /cong-cu/{id}. Có đủ nguồn (tệp/dán/bộ dữ liệu), cấu hình mức độ + định dạng, CTA «Tóm tắt», Lịch sử. Không 404 / không báo thiếu quyền.',
  technique: 'EG',
  coverage: 'Happy path',
});

pushCase({
  group: G_OPEN,
  id: nextId(),
  ref: 'UC-02',
  caseName: 'Trạng thái mặc định form Tóm tắt — chưa chọn nguồn, vùng kết quả trống',
  priority: 'P1',
  prerequisites: 'Đã mở tool Tóm tắt công văn (CCT_01).',
  testData: 'Không chọn file; không dán văn bản',
  steps: [
    '1. Mở tool (làm mới trang nếu cần).',
    '2. Quan sát mặc định: tab nguồn, mức độ, định dạng, vùng kết quả, trạng thái CTA.',
  ].join('\n'),
  expectedResult:
    'Mức độ mặc định quan sát được (ghi nhận, thường «Tự động»). Định dạng mặc định ghi nhận. Vùng kết quả «Chưa có kết quả» hoặc tương đương. CTA: ghi nhận enabled/disabled khi chưa có nguồn (không đoán — chép UI).',
  technique: 'CL',
  coverage: 'Happy path',
});

const G_FILE = 'UC-02 Chạy Tóm tắt công văn › [DT] Upload file × mức độ × định dạng (đủ 16)';
for (const muc of MUC) {
  for (const dd of DINH_DANG) {
    pushCase({
      group: G_FILE,
      id: nextId(),
      ref: 'UC-02 DT-file',
      caseName: `Tóm tắt từ file CC-CV-01.docx — mức «${muc}» + định dạng «${dd}»`,
      priority: muc === 'Tự động' && dd === 'Tự động' ? 'P0' : 'P1',
      prerequisites: prereqForMuc(muc),
      testData: `File: testdata/cong-cu/CC-CV-01.docx (tạo mới lần chạy, tiền tố QA-AUTOTEST-CC). Mức=${muc}; Định dạng=${dd}. Không dùng bản ghi lịch sử có sẵn để kết luận.`,
      steps: stepsFile(muc, dd),
      expectedResult: expected(muc, dd, 'Chọn tệp'),
      technique: 'DT',
      coverage: 'Combination',
    });
  }
}

const G_PASTE = 'UC-02 Chạy Tóm tắt công văn › [DT] Copy-paste × mức độ × định dạng (đủ 16)';
for (const muc of MUC) {
  for (const dd of DINH_DANG) {
    pushCase({
      group: G_PASTE,
      id: nextId(),
      ref: 'UC-02 DT-paste',
      caseName: `Tóm tắt từ paste PASTE-CV-01.txt — mức «${muc}» + định dạng «${dd}»`,
      priority: muc === 'Tự động' && dd === 'Tự động' ? 'P0' : 'P1',
      prerequisites: prereqForMuc(muc),
      testData: `Paste: toàn bộ nội dung testdata/cong-cu/PASTE-CV-01.txt. Mức=${muc}; Định dạng=${dd}. Tạo mới trong case.`,
      steps: stepsPaste(muc, dd),
      expectedResult: expected(muc, dd, 'Dán văn bản'),
      technique: 'DT',
      coverage: 'Combination',
    });
  }
}

const G_HIST = 'UC-02 Chạy Tóm tắt công văn › [ST] Lịch sử phiên';
pushCase({
  group: G_HIST,
  id: nextId(),
  ref: 'UC-02 CCH',
  caseName: 'Lịch sử ghi nhận sau một lần tóm tắt file thành công (mức Trung bình · Danh sách)',
  priority: 'P0',
  prerequisites:
    'Đã chạy CCT file mức Trung bình + Danh sách trong batch (hoặc chạy lại ngay trong case). Không lấy lịch sử cũ có sẵn để kết luận (R-38).',
  testData: 'CC-CV-01.docx; mức Trung bình; định dạng Danh sách; RUN_ID trên artifact',
  steps: [
    '1. Chạy một lần Tóm tắt: file CC-CV-01.docx, mức «Trung bình», định dạng «Danh sách».',
    '2. Ghi thời điểm bắt đầu/kết thúc và vài dòng đầu kết quả.',
    '3. Mở «Lịch sử».',
    '4. Chọn mục mới nhất — đối chiếu thời điểm và nội dung/cấu hình nếu UI hiện.',
  ].join('\n'),
  expectedResult:
    'Có mục lịch sử mới sau lần chạy. Thời điểm khớp (± sai số hợp lý). Mở lại xem được kết quả/cấu hình tương ứng nếu UI hỗ trợ. Không lẫn với phiên tool khác.',
  technique: 'ST',
  coverage: 'State transition',
});

pushCase({
  group: G_HIST,
  id: nextId(),
  ref: 'UC-02 CCH',
  caseName: 'Lịch sử ghi nhận sau lần tóm tắt bằng paste (mức Chi tiết · Đoạn văn)',
  priority: 'P1',
  prerequisites: PRE + ' Không dùng mục lịch sử có sẵn (R-38).',
  testData: 'PASTE-CV-01.txt; mức Chi tiết; định dạng Đoạn văn',
  steps: [
    '1. Dán PASTE-CV-01.txt; mức «Chi tiết»; định dạng «Đoạn văn»; chạy Tóm tắt.',
    '2. Mở Lịch sử → mục mới nhất.',
    '3. Đối chiếu với artifact vừa lưu.',
  ].join('\n'),
  expectedResult: 'Mục lịch sử mới khớp lần paste vừa chạy.',
  technique: 'ST',
  coverage: 'State transition',
});

// #2 Jordan — nhánh ST ✗
pushCase({
  group: G_HIST,
  id: nextId(),
  ref: 'UC-02 CCH ✗',
  caseName: '✗ Lịch sử khi chưa từng chạy Tóm tắt trong phiên/tool — không có mục ảo',
  priority: 'P1',
  prerequisites:
    'Dùng tài khoản/phiên sạch hoặc tool chưa có lịch sử của lần QA này (có thể cửa sổ ẩn danh + user test). Không dựa lịch sử người khác trên môi trường chung để kết luận «có mục».',
  testData: 'Chưa bấm Tóm tắt thành công trong phiên kiểm; mở đúng tool Tóm tắt công văn',
  steps: [
    '1. Mở «Tóm tắt công văn» khi chưa chạy tóm tắt nào trong phiên này (hoặc sau khi xác nhận không có mục QA-AUTOTEST-CC của mình).',
    '2. Mở «Lịch sử».',
    '3. Quan sát danh sách / empty state — chụp artifact.',
  ].join('\n'),
  expectedResult:
    'Không xuất hiện mục lịch sử giả vừa «chạy» khi chưa từng submit. Empty state hoặc chỉ mục cũ không thuộc lần chạy hiện tại — ghi rõ. Có mục mới không nguồn → Failed.',
  technique: 'ST',
  coverage: 'State transition',
});

const G_NEG = 'UC-02 Chạy Tóm tắt công văn › [EG] Đầu vào biên / thiếu nguồn';
pushCase({
  group: G_NEG,
  id: nextId(),
  ref: 'UC-02 NEG',
  caseName: 'Bấm «Tóm tắt» khi chưa chọn tệp và chưa dán văn bản',
  priority: 'P1',
  prerequisites: 'Mở tool Tóm tắt; không chọn nguồn.',
  testData: 'Không file; paste trống',
  steps: [
    '1. Đảm bảo chưa có tệp, ô dán trống (tab Dán văn bản rỗng).',
    '2. Giữ mức/định dạng mặc định.',
    '3. Bấm «Tóm tắt».',
    '4. Chép thông báo / hành vi UI.',
  ].join('\n'),
  expectedResult:
    '[ASSUMPTION — error guessing] Hệ thống không sinh kết quả giả từ nguồn rỗng: báo lỗi/validation rõ hoặc CTA không chạy. Chép nguyên văn thông báo. Không coi Passed nếu vẫn ra nội dung bịa không nguồn.',
  technique: 'EG',
  coverage: 'Negative',
});

pushCase({
  group: G_NEG,
  id: nextId(),
  ref: 'UC-02 NEG',
  caseName: 'Dán văn bản rỗng (PASTE-EMPTY.txt) rồi bấm Tóm tắt',
  priority: 'P2',
  prerequisites: PRE,
  testData: 'PASTE-EMPTY.txt (0 byte nội dung)',
  steps: ['1. Tab Dán văn bản — dán nội dung rỗng / xóa hết.', '2. Bấm Tóm tắt.'].join('\n'),
  expectedResult:
    'Không trả kết quả hợp lệ từ chuỗi rỗng; có validation hoặc thông báo. Chép nguyên văn. [ASSUMPTION]',
  technique: 'EP',
  coverage: 'Negative',
});

pushCase({
  group: G_NEG,
  id: nextId(),
  ref: 'UC-02 NEG · D-06',
  caseName: 'Upload file 0 byte CC-BAD-0byte.docx — chờ quét rồi mới xử lý',
  priority: 'P1',
  prerequisites: PRE + ' D-06: không bấm Tóm tắt khi file còn đang quét.',
  testData: 'testdata/cong-cu/CC-BAD-0byte.docx (0 byte trên đĩa)',
  steps: [
    '1. Tab Chọn tệp — chọn CC-BAD-0byte.docx.',
    '2. Chờ trạng thái quét kết thúc (hết «Đang quét/đang tải», hoặc báo lỗi quét). Quan sát chip file.',
    '3. Nếu quét lỗi / file bị từ chối: dừng — không bấm Tóm tắt; chụp artifact.',
    '4. Nếu quét xong mà vẫn cho chạy: mức Tự động · định dạng Tự động → bấm Tóm tắt; ghi kết quả.',
  ].join('\n'),
  expectedResult:
    'Ưu tiên: hệ thống chặn ở bước quét/upload (thông báo lỗi, không cho Tóm tắt). Nếu vẫn cho chạy sau quét: không sinh nội dung giả hợp lệ từ file rỗng — chép nguyên văn. Lượt FAIL cũ khi bấm sớm (chưa chờ quét) → INVALIDATED (D-06).',
  technique: 'EP',
  coverage: 'Negative',
});

pushCase({
  group: G_NEG,
  id: nextId(),
  ref: 'UC-02 · Q-LUM-34',
  caseName: '[PENDING] Chọn từ bộ dữ liệu làm nguồn tóm tắt — chờ xác nhận UI/quyền',
  priority: 'P2',
  prerequisites: 'Có bộ dữ liệu Sẵn sàng gắn được. [PENDING Q-LUM-34] nếu tab không hoạt động.',
  testData: 'Bộ dữ liệu test tiền tố QA-AUTOTEST (nếu có); không bịa ID',
  steps: [
    '1. Tab «Chọn từ bộ dữ liệu».',
    '2. Chọn một tài liệu/bộ đã Sẵn sàng.',
    '3. Mức Trung bình · định dạng Danh sách → Tóm tắt.',
  ].join('\n'),
  expectedResult:
    '[PENDING Q-LUM-34] Nếu tab dùng được: chạy được và có kết quả + lịch sử. Nếu không có quyền/UI: Blocked, ghi bằng chứng, không Failed sản phẩm.',
  technique: 'EG',
  coverage: 'Cross-module',
});

fs.writeFileSync(
  DRAFT,
  JSON.stringify({ sheet: SHEET, generated_at: new Date().toISOString(), jordan_fixes: 'all #1-#5', count: cases.length, cases }, null, 2),
  'utf8'
);

(async () => {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(XLSX);

  let ws = wb.getWorksheet(SHEET);
  if (ws) wb.removeWorksheet(ws.id);
  ws = wb.addWorksheet(SHEET);

  const headers = [
    'ID',
    'Requirement / Rule Ref',
    'Tên Test Case (scenario)',
    'Độ ưu tiên',
    'Điều kiện tiên quyết',
    'Test Data',
    'Các bước thực hiện',
    'Kết quả mong đợi',
    'Kỹ thuật',
    'Coverage Category',
    'Kết quả Dev',
    'Kết quả thực tế',
  ];
  ws.addRow(headers);
  ws.getRow(1).font = { bold: true };
  ws.getRow(1).alignment = { wrapText: true, vertical: 'middle' };

  let lastGroup = null;
  for (const c of cases) {
    if (c.group !== lastGroup) {
      const gr = ws.addRow([c.group]);
      ws.mergeCells(gr.number, 1, gr.number, 12);
      gr.font = { bold: true, color: { argb: 'FFFFFFFF' } };
      gr.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF2F5496' } };
      lastGroup = c.group;
    }
    const r = ws.addRow([
      c.id,
      c.ref,
      c.caseName,
      c.priority,
      c.prerequisites,
      c.testData,
      c.steps,
      c.expectedResult,
      c.technique,
      c.coverage,
      '',
      '',
    ]);
    r.alignment = { wrapText: true, vertical: 'top' };
  }

  [12, 16, 48, 10, 36, 32, 48, 48, 10, 16, 14, 28].forEach((w, i) => {
    ws.getColumn(i + 1).width = w;
  });

  const tong = wb.getWorksheet('Tổng quan');
  if (tong) {
    tong.eachRow((row, i) => {
      if (i === 1) return;
      const name = String(row.getCell(1).value || '');
      if (name.includes('Tóm tắt') || name.includes('Công cụ ·')) {
        row.getCell(2).value = cases.length;
        row.getCell(6).value = cases.length;
        row.getCell(7).value = '0% (chưa chạy)';
      }
      if (name.includes('TỔNG')) {
        row.getCell(2).value = 47 + 34 + cases.length;
        row.getCell(7).value = 'Chờ chạy CCT + CNH/MAUVB';
      }
    });
  }

  await wb.xlsx.writeFile(XLSX);
  console.log(JSON.stringify({ sheet: SHEET, count: cases.length, lastId: cases[cases.length - 1].id }, null, 2));
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
