/** Đối chiếu workbook với script chạy và sheet Report; không tự chấm kết quả. */
const fs = require('fs');
const path = require('path');
const ExcelJS = require('../../node_modules/exceljs');

const root = __dirname;
const workbookPath = path.join(root, 'testcases', 'testcase_HKG.xlsx');
const out = path.join(root, 'results', 'AUDIT-20261014.md');
const idPattern = /\b(?:HKG_)?[A-Z]{2,8}_\d{1,3}[a-z]?\b/g;
const norm = id => id.startsWith('HKG_') ? id : `HKG_${id}`;

async function main() {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(workbookPath);
  const excluded = new Set(['Tổng quan', 'Report', 'Tiến độ bổ sung', 'Lịch sử batch', 'Phân lô 15-10', 'Case bổ sung', 'Bug tự phát hiện', 'Hướng dẫn']);
  const cases = [];
  for (const sheet of wb.worksheets) {
    if (excluded.has(sheet.name)) continue;
    sheet.eachRow((row, rowNo) => {
      const id = String(row.getCell(1).value || '').trim();
      if (!/^HKG_[A-Z]{2,8}_\d{1,3}[a-z]?$/.test(id)) return;
      cases.push({ id, sheet: sheet.name, row: rowNo, priority: String(row.getCell(4).value || ''),
        status: String(row.getCell(11).value || '').trim(), note: String(row.getCell(12).value || '').trim(),
        security: /\bsecurity\b/i.test([5, 9, 10].map(n => String(row.getCell(n).value || '')).join(' ')),
        expectPending: /\[PENDING|chưa chốt|⚠/i.test(String(row.getCell(8).value || '')) });
    });
  }
  const caseIds = new Set(cases.map(c => c.id));
  const refs = new Map();
  const sources = fs.readdirSync(root).filter(n => /^run-.*\.js$|^w\d+-handlers.*\.js$/.test(n));
  for (const file of sources) {
    const content = fs.readFileSync(path.join(root, file), 'utf8');
    for (const match of content.matchAll(idPattern)) {
      const id = norm(match[0]);
      if (!caseIds.has(id)) continue;
      if (!refs.has(id)) refs.set(id, new Set());
      refs.get(id).add(file);
    }
  }
  const reportIds = new Set();
  const report = wb.getWorksheet('Report');
  report.eachRow((row, n) => {
    if (n === 1) return;
    const id = String(row.getCell(6).value || '').trim();
    if (caseIds.has(id)) reportIds.add(id);
  });
  const historical = new Map();
  let validBatchReports = 0, invalidatedBatchReports = 0;
  function scanReports(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const file = path.join(dir, entry.name);
      if (entry.isDirectory()) { scanReports(file); continue; }
      if (entry.name !== 'BATCH-REPORT.md' || file.includes('RECONCILE-')) continue;
      const body = fs.readFileSync(file, 'utf8');
      if (/^#\s+INVALIDATED/m.test(body) || /^>\s*\*\*INVALIDATED/m.test(body) || /Vệ sinh dữ liệu:\s*INVALIDATED/i.test(body)) {
        invalidatedBatchReports++;
        continue;
      }
      validBatchReports++;
      let section = '';
      for (const line of body.split(/\r?\n/)) {
        if (/^##\s/.test(line)) {
          const h = line.replace(/^##\s+/, '');
          section = /^(PASS|FAIL|BLOCKED|OBSERVED|RECORDED|NOT.?RUN|CHƯA CHẠY)/i.exec(h)?.[1]?.toUpperCase() || '';
          continue;
        }
        if (!section || (!/^###\s/.test(line) && !/^[-*]\s/.test(line) && !/^[A-Z]{2,8}_\d/.test(line))) continue;
        for (const m of line.matchAll(idPattern)) {
          const id = norm(m[0]);
          if (!caseIds.has(id)) continue;
          if (!historical.has(id)) historical.set(id, new Set());
          historical.get(id).add(section);
        }
      }
    }
  }
  scanReports(path.join(root, 'results'));
  const groups = new Map();
  const anomalies = [];
  for (const c of cases) {
    c.scripts = [...(refs.get(c.id) || [])];
    c.reported = reportIds.has(c.id);
    c.historical = [...(historical.get(c.id) || [])];
    if (c.reported && !c.status) anomalies.push(c);
    if (!groups.has(c.sheet)) groups.set(c.sheet, []);
    groups.get(c.sheet).push(c);
  }
  const statusCounts = {};
  for (const c of cases) statusCounts[c.status || 'TRỐNG'] = (statusCounts[c.status || 'TRỐNG'] || 0) + 1;
  const pending = cases.filter(c => !c.status && !c.reported);
  const historicalPending = pending.filter(c => c.historical.some(s => !/NOT.?RUN|CHƯA CHẠY/.test(s)));
  const explicitlyNotRun = pending.filter(c => c.historical.some(s => /NOT.?RUN|CHƯA CHẠY/.test(s)) && !c.historical.some(s => !/NOT.?RUN|CHƯA CHẠY/.test(s)));
  const noHistorical = pending.filter(c => !c.historical.length);
  const referenced = pending.filter(c => c.scripts.length);
  const unreferenced = pending.filter(c => !c.scripts.length);
  const candidateNoPrior = pending.filter(c => !c.security && !c.expectPending && c.scripts.length && !c.historical.some(s => !/NOT.?RUN|CHƯA CHẠY/.test(s)));
  const candidateExplicitNotRun = candidateNoPrior.filter(c => c.historical.length);
  const candidateUnseen = candidateNoPrior.filter(c => !c.historical.length);
  const lines = [
    '# Đối chiếu phạm vi chạy HKG — 2026-10-14', '',
    '## Nguồn và giới hạn',
    '- Nguồn: `testcases/testcase_HKG.xlsx` cột K/L và sheet `Report`; file `run-*.js` và `w*-handlers*.js`.',
    '- `Có tham chiếu script` chỉ nghĩa là ID xuất hiện trong mã chạy; cần kiểm tra handler và điều kiện đầu vào. `Chưa thấy ID trong script` không chứng minh là thiếu kịch bản vì có runner duyệt case động.',
    '- Ô kết quả trống chỉ nghĩa là **chưa ghi kết quả vào workbook**. Nhiều case wave 3/4/5/6/7 đã chạy nhưng kết quả nằm ở báo cáo Markdown; không được coi là chưa từng chạy.',
    '- Báo cáo cũ có thể trùng nhau. Chỉ sheet Report và trạng thái workbook được dùng để nhận diện kết quả đã ghi vào Excel; cần đọc báo cáo từng batch trước khi quyết định chạy lại.',
    '- Các batch INVALIDATED không được tính là kết quả. Case security không nằm trong phạm vi chạy lượt này.', '',
    '## Số liệu trong workbook',
    `- Tổng case: ${cases.length}; ${Object.entries(statusCounts).map(([k,v]) => `${k} ${v}`).join(' · ')}.`,
    `- Có bản ghi trong sheet Report: ${reportIds.size}; ô K trống nhưng đã có Report: ${anomalies.length}.`,
    `- Chưa có trạng thái và chưa có Report trong Excel: ${pending.length}; có tham chiếu script ${referenced.length}; chưa thấy ID trong script ${unreferenced.length}. Đây **không phải số case chưa chạy**.`, '',
    `- Ứng viên sau khi loại security, kỳ vọng còn PENDING/⚠ và mục kết quả trong báo cáo cũ: ${candidateNoPrior.length} ID; trong đó ${candidateExplicitNotRun.length} ID được báo cáo rõ là chưa chạy, ${candidateUnseen.length} ID chưa thấy mục trạng thái. Vẫn phải xác minh handler và dữ liệu đầu vào.`, '',
    `- Trong ${validBatchReports} báo cáo batch hợp lệ đọc được, ${historicalPending.length} ID ô K trống được nhắc rõ dưới mục PASS/FAIL/BLOCKED/OBSERVED/RECORDED; ${explicitlyNotRun.length} ID chỉ nằm ở mục chưa chạy; ${noHistorical.length} ID không tìm thấy trong mục trạng thái. ${invalidatedBatchReports} báo cáo INVALIDATED bị loại. Đây là phép dò văn bản, phải kiểm lại từng mục và artifact trước khi chấm.`, '',
    '| Sheet | Tổng | Đã có trạng thái | Chưa ghi Excel | Có tham chiếu script | Chưa thấy ID trong script |',
    '|---|---:|---:|---:|---:|---:|',
  ];
  for (const [name, rows] of groups) {
    const todo = rows.filter(c => !c.status && !c.reported);
    lines.push(`| ${name} | ${rows.length} | ${rows.filter(c => !!c.status).length} | ${todo.length} | ${todo.filter(c => c.scripts.length).length} | ${todo.filter(c => !c.scripts.length).length} |`);
  }
  lines.push('', '## Cần xác minh trước khi chấm',
    anomalies.length ? anomalies.map(c => `- ${c.id} — ${c.sheet}: có Report, ô K trống`).join('\n') : '- Không có ID nào có Report nhưng ô K trống.', '',
    '## Lô ưu tiên khi cổng môi trường đạt',
    '- Lô A: case ủy quyền đổi rule D-38 (`UQ_03,04,06,26,27,29,76`). Script `run-wave3-uq.js` đã sửa logic cho 03/04/06/26/27/29, chưa kiểm chứng UI; 76 chưa có luồng runner.',
    '- Lô B: vòng đời phiếu D-39 (`PLP_37,43,57,57b,58`). Script PLP hiện thiếu `57b` và có nhánh chặn `58`; phải cập nhật trước khi chạy.',
    '- Lô C1: ưu tiên ID được báo cáo rõ là NOT-RUN/Chưa chạy, có tham chiếu script, kỳ vọng đã chốt; nhóm tối đa 15 ID.',
    '- Lô C2: ID chưa thấy mục trạng thái, có tham chiếu script, kỳ vọng đã chốt; kiểm tra báo cáo tổng và handler trước khi chạy, nhóm tối đa 15 ID.',
    '- Lô D: case chưa thấy ID trong script; kiểm tra runner động và báo cáo cũ trước khi viết kịch bản mới.', '',
    '## Lô C1 — báo cáo ghi rõ chưa chạy, có tham chiếu script',
  );
  for (const [name, rows] of groups) {
    const ids = rows.filter(c => candidateExplicitNotRun.includes(c)).map(c => c.id);
    for (let i = 0; i < ids.length; i += 15) lines.push(`- ${name} · C${String(i / 15 + 1).padStart(2, '0')}: ${ids.slice(i, i + 15).join(', ')}`);
  }
  lines.push('', '## Lô C2 — chưa thấy mục trạng thái, phải kiểm báo cáo tổng trước khi chạy');
  for (const [name, rows] of groups) {
    const ids = rows.filter(c => candidateUnseen.includes(c)).map(c => c.id);
    for (let i = 0; i < ids.length; i += 15) lines.push(`- ${name} · C${String(i / 15 + 1).padStart(2, '0')}: ${ids.slice(i, i + 15).join(', ')}`);
  }
  lines.push('', '## Cổng chạy hiện tại',
    '- `measurement-integrity` self-test: 29/29 đạt.',
    '- Cổng UI: **KHÔNG ĐẠT** vì Playwright/Edge và Chromium headless đều không tạo được tiến trình trong môi trường thực thi hiện tại (`spawn EPERM` / `Access is denied`); xem `results/ENV-GATE-CURRENT.md`.',
    '- Chưa chạy case mới và chưa ghi PASS/FAIL mới vào Excel. Không tạo dữ liệu test.', '');
  fs.writeFileSync(out, lines.join('\n'), 'utf8');
  if (process.argv.includes('--write-excel')) {
    const old = wb.getWorksheet('Tiến độ bổ sung');
    if (old) wb.removeWorksheet(old.id);
    const sheet = wb.addWorksheet('Tiến độ bổ sung');
    sheet.columns = [
      { header: 'Nhóm', key: 'group', width: 25 },
      { header: 'Giá trị / ID', key: 'value', width: 56 },
      { header: 'Trạng thái', key: 'state', width: 29 },
      { header: 'Căn cứ / việc tiếp theo', key: 'note', width: 94 },
    ];
    sheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
    sheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F4E78' } };
    sheet.views = [{ state: 'frozen', ySplit: 16 }];
    const add = (group, value, state, note) => sheet.addRow({ group, value, state, note });
    add('Phạm vi', `${cases.length} case`, 'Đã đối chiếu', 'Nguồn: các sheet chức năng trong workbook hiện tại.');
    add('Đã ghi Excel', `${cases.length - pending.length} case có trạng thái`, 'Giữ nguyên', 'Không cộng số từ các báo cáo cũ vì các lượt có thể trùng ID.');
    add('Ô K trống', `${pending.length} case`, 'Cần đối chiếu', 'Ô trống không chứng minh chưa từng chạy.');
    add('Báo cáo cũ', `${historicalPending.length} ID được nhắc dưới mục kết quả`, 'Chưa nhập tự động', 'Chỉ dò văn bản; cần artifact và kiểm lại verdict trước khi ghi vào cột K/L.');
    add('Chưa chạy trong báo cáo', `${explicitlyNotRun.length} ID chỉ được nhắc ở mục chưa chạy`, 'Ứng viên chạy', 'Cần kiểm tra script và điều kiện đầu vào của từng ID.');
    add('Chưa thấy mục trạng thái', `${noHistorical.length} ID`, 'Cần đối chiếu', 'Có thể có trong báo cáo tổng hợp hoặc run bị thiếu artifact.');
    add('Cổng dụng cụ', '29/29', 'ĐẠT', 'measurement-integrity self-test.');
    add('Cổng UI', 'browserType.launch: spawn EPERM', 'KHÔNG ĐẠT', 'Đã thử Edge và Chromium headless; đều bị chặn tạo tiến trình. Xem results/ENV-GATE-CURRENT.md.');
    add('Lô A · Ủy quyền', 'UQ_03,04,06,26,27,29,76', 'CHƯA CHẠY LƯỢT NÀY', 'Rule D-38; đã sửa logic runner cho 03/04/06/26/27/29, chưa kiểm chứng UI. UQ_76 chưa có luồng runner.');
    add('Lô B · Phiếu', 'PLP_37,43,57,57b,58', 'CHƯA CHẠY LƯỢT NÀY', 'Rule D-39; script PLP thiếu 57b và lượt PLP gần nhất INVALIDATED.');
    add('Lô C1', `${candidateExplicitNotRun.length} ứng viên NOT-RUN`, 'CHỜ CỔNG UI', 'Báo cáo ghi rõ chưa chạy; đã loại security và kỳ vọng PENDING/⚠. Xác minh handler trước khi chạy, nhóm tối đa 15 ID.');
    add('Lô C2', `${candidateUnseen.length} ứng viên chưa rõ`, 'CẦN ĐỐI CHIẾU', 'Chưa thấy mục trạng thái trong báo cáo batch; kiểm tra báo cáo tổng trước khi chạy.');
    add('Giới hạn', 'Không ghi PASS/FAIL mới', 'ĐÚNG QUY TRÌNH', 'Chưa có phép đo UI và artifact hợp lệ cho lượt này; cột K/L không thay đổi.');
    for (const row of sheet.getRows(2, sheet.rowCount - 1)) {
      row.alignment = { vertical: 'top', wrapText: true };
      row.height = 34;
    }
    sheet.getRow(15).getCell(1).value = 'Danh sách case chưa ghi kết quả vào Excel';
    sheet.getRow(15).font = { bold: true, color: { argb: 'FF1F4E78' } };
    ['ID case', 'Chức năng', 'Phân loại đối chiếu', 'Kịch bản / bước tiếp theo'].forEach((h, i) => {
      const cell = sheet.getRow(16).getCell(i + 1);
      cell.value = h;
      cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF548235' } };
    });
    for (const c of pending) {
      const prior = c.historical.some(s => !/NOT.?RUN|CHƯA CHẠY/.test(s));
      const state = prior ? 'Có trong báo cáo cũ' : c.historical.length ? 'Báo cáo ghi chưa chạy' : 'Chưa thấy mục trạng thái';
      const script = c.scripts.length ? `ID xuất hiện trong ${c.scripts.slice(0, 3).join(', ')}` : 'Chưa thấy ID trong mã runner';
      const note = `${script}; cần xác minh handler và báo cáo cũ${c.security ? '; security — ngoài lượt này' : ''}${c.expectPending ? '; kỳ vọng còn PENDING/⚠ — để lại' : ''}`;
      sheet.addRow([c.id, c.sheet, state, note]);
    }
    sheet.autoFilter = `A16:D${sheet.rowCount}`;
    await wb.xlsx.writeFile(workbookPath);
  }
  console.log(JSON.stringify({ total: cases.length, statusCounts, reportIds: reportIds.size, anomalies: anomalies.length,
    pending: pending.length, referenced: referenced.length, unreferenced: unreferenced.length,
    historicalPending: historicalPending.length, explicitlyNotRun: explicitlyNotRun.length,
    noHistorical: noHistorical.length, candidateNoPrior: candidateNoPrior.length,
    candidateExplicitNotRun: candidateExplicitNotRun.length, candidateUnseen: candidateUnseen.length,
    validBatchReports, invalidatedBatchReports, output: out }, null, 2));
}
main().catch(e => { console.error(e); process.exitCode = 1; });
