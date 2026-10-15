/** Ghi lịch sử báo cáo HKG và phân lô tester. Không tự suy diễn PASS/FAIL vào cột K. */
const fs = require('fs');
const path = require('path');
const ExcelJS = require('../../node_modules/exceljs');

const root = __dirname;
const repo = path.resolve(root, '../..');
const workbookPath = path.join(root, 'testcases', 'testcase_HKG.xlsx');
const resultsRoot = path.join(root, 'results');
const out = path.join(resultsRoot, 'PHAN-LO-20261015.md');
const idRe = /\b(?:HKG_)?[A-Z]{2,8}_\d{1,3}[a-z]?\b/g;
const excluded = new Set(['Tổng quan', 'Report', 'Tiến độ bổ sung', 'Lịch sử batch', 'Phân lô 15-10', 'Case bổ sung', 'Bug tự phát hiện', 'Hướng dẫn']);
const delta = new Set('HKG_UQ_03 HKG_UQ_04 HKG_UQ_06 HKG_UQ_26 HKG_UQ_27 HKG_UQ_29 HKG_UQ_76 HKG_PLP_37 HKG_PLP_43 HKG_PLP_57 HKG_PLP_57b HKG_PLP_58'.split(' '));
const norm = id => id.startsWith('HKG_') ? id : `HKG_${id}`;
const rel = file => path.relative(repo, file).replace(/\\/g, '/');

function walk(dir, found = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(p, found);
    else if (entry.name.endsWith('BATCH-REPORT.md') && !p.includes('RECONCILE-')) found.push(p);
  }
  return found;
}
function sectionOf(header) {
  const m = /^(?:\d+\.\s*)?(PASS|FAIL|BLOCKED|OBSERVED|RECORDED|NOT[_ -]?RUN|CHƯA CHẠY|CHƯA KẾT LUẬN)/i.exec(header);
  if (!m) return '';
  const s = m[1].toUpperCase();
  return /^NOT|CHƯA CHẠY/.test(s) ? 'NOT_RUN' : s === 'CHƯA KẾT LUẬN' ? 'CHƯA KẾT LUẬN' : s;
}
function scanReport(file, caseIds) {
  const body = fs.readFileSync(file, 'utf8');
  if (/^#\s+INVALIDATED/m.test(body) || /^>\s*\*\*INVALIDATED/m.test(body) || /Vệ sinh dữ liệu:\s*INVALIDATED/i.test(body)) {
    return { invalidated: true, rows: [] };
  }
  const rows = [], seen = new Set();
  let section = '';
  const lines = body.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (/^##\s+/.test(line)) { section = sectionOf(line.replace(/^##\s+/, '')); continue; }
    if (!section) continue;
    if (!/^###\s/.test(line) && !/^\s*-\s+(?:\*\*|`)?(?:HKG_)?[A-Z]{2,8}_\d/.test(line) && !/^\s*(?:HKG_)?[A-Z]{2,8}_\d/.test(line)) continue;
    for (const m of line.matchAll(idRe)) {
      const id = norm(m[0]);
      if (!caseIds.has(id)) continue;
      const key = `${id}|${section}`;
      if (seen.has(key)) continue;
      seen.add(key);
      rows.push({ id, status: section, source: rel(file), line: i + 1 });
    }
  }
  return { invalidated: false, rows };
}
function styleHeader(sheet, rowNo, labels, color) {
  const row = sheet.getRow(rowNo);
  labels.forEach((label, i) => {
    const cell = row.getCell(i + 1);
    cell.value = label;
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: color } };
    cell.alignment = { vertical: 'middle', wrapText: true };
  });
  row.height = 28;
}
function priorityOf(value) {
  const m = /P[0-3]/i.exec(value || '');
  return m ? m[0].toUpperCase() : 'P?';
}

async function main() {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(workbookPath);
  const cases = [];
  for (const sheet of wb.worksheets) {
    if (excluded.has(sheet.name)) continue;
    sheet.eachRow((row, rowNo) => {
      const id = String(row.getCell(1).value || '').trim();
      if (!/^HKG_[A-Z]{2,8}_\d{1,3}[a-z]?$/.test(id)) return;
      const expected = String(row.getCell(8).value || '');
      cases.push({ id, module: sheet.name, row: rowNo, priority: priorityOf(String(row.getCell(4).value || '')),
        result: String(row.getCell(11).value || '').trim(), pending: /\[PENDING|chưa chốt|⚠/i.test(expected),
        security: /\bsecurity\b/i.test([5, 9, 10].map(n => String(row.getCell(n).value || '')).join(' ')) });
    });
  }
  const byId = new Map(cases.map(c => [c.id, c]));
  const caseIds = new Set(byId.keys());
  const records = [], invalidated = [];
  const reportSheet = wb.getWorksheet('Report');
  reportSheet.eachRow((row, n) => {
    if (n === 1) return;
    const id = String(row.getCell(6).value || '').trim();
    if (!caseIds.has(id)) return;
    records.push({ id, status: String(row.getCell(7).value || '').toUpperCase(), source: 'Sheet Report · dòng ' + n, line: n, level: 'Đã ghi Excel' });
  });
  const reports = walk(resultsRoot).sort();
  for (const file of reports) {
    const scan = scanReport(file, caseIds);
    if (scan.invalidated) invalidated.push(rel(file));
    else for (const r of scan.rows) records.push({ ...r, level: 'Chỉ có báo cáo Markdown' });
  }
  const historyById = new Map();
  for (const r of records) {
    if (!historyById.has(r.id)) historyById.set(r.id, []);
    historyById.get(r.id).push(r);
  }
  const historyWithoutExcel = new Set(records.filter(r => r.level === 'Chỉ có báo cáo Markdown' && !byId.get(r.id).result).map(r => r.id));
  const oldHistory = wb.getWorksheet('Lịch sử batch');
  if (oldHistory) wb.removeWorksheet(oldHistory.id);
  const history = wb.addWorksheet('Lịch sử batch');
  history.columns = [
    { width: 23 }, { width: 34 }, { width: 18 }, { width: 27 }, { width: 95 }, { width: 15 }, { width: 24 },
  ];
  styleHeader(history, 1, ['ID case', 'Chức năng', 'Trạng thái ghi trong nguồn', 'Mức xác minh', 'Nguồn', 'Dòng', 'Trạng thái cột K'], 'FF1F4E78');
  for (const r of records.sort((a, b) => a.id.localeCompare(b.id, 'en') || a.source.localeCompare(b.source, 'en'))) {
    const c = byId.get(r.id);
    history.addRow([r.id, c.module, r.status, r.level, r.source, r.line, c.result || 'Trống']);
  }
  for (const source of invalidated) history.addRow(['', '', 'INVALIDATED', 'Không trích verdict', source, '', '']);
  history.addRow(['', 'Wave 3', 'Báo cáo tổng 402 case', 'Chưa có ánh xạ verdict từng ID', 'projects/HKG/results/wave3-ALL-BATCH-REPORT.md', '', 'Không tự ghi K']);
  history.views = [{ state: 'frozen', ySplit: 1 }];
  history.autoFilter = `A1:G${history.rowCount}`;

  const oldPlan = wb.getWorksheet('Phân lô 15-10');
  if (oldPlan) wb.removeWorksheet(oldPlan.id);
  const plan = wb.addWorksheet('Phân lô 15-10');
  plan.columns = [
    { width: 16 }, { width: 14 }, { width: 32 }, { width: 16 }, { width: 24 }, { width: 18 }, { width: 13 }, { width: 100 }, { width: 75 }, { width: 20 },
  ];
  styleHeader(plan, 1, ['Mã lô', 'Người chạy', 'Chức năng', 'Ưu tiên', 'Nhóm', 'Cách chạy', 'Số case', 'ID case', 'Lưu ý', 'Lượt dự kiến'], 'FF548235');
  const candidates = [];
  for (const c of cases) {
    if (c.id === 'HKG_UQ_76') continue;
    if (c.result || c.security || c.pending) continue;
    const prior = historyById.get(c.id) || [];
    const measured = prior.some(r => !['NOT_RUN', 'CHƯA KẾT LUẬN'].includes(r.status) && r.level !== 'Đã ghi Excel');
    if (measured && !delta.has(c.id)) continue;
    const group = delta.has(c.id) ? 'Rule mới D-38/D-39' : prior.some(r => r.status === 'NOT_RUN') ? 'Báo cáo ghi NOT_RUN' : 'Chưa thấy verdict cá nhân';
    candidates.push({ ...c, group });
  }
  const sortRank = { 'Rule mới D-38/D-39': 0, 'Báo cáo ghi NOT_RUN': 1, 'Chưa thấy verdict cá nhân': 2 };
  candidates.sort((a, b) => sortRank[a.group] - sortRank[b.group] || a.priority.localeCompare(b.priority) || a.module.localeCompare(b.module, 'vi') || a.id.localeCompare(b.id, 'en'));
  const grouped = new Map();
  for (const c of candidates) {
    const key = `${c.group}|${c.module}|${c.priority}`;
    if (!grouped.has(key)) grouped.set(key, []);
    grouped.get(key).push(c);
  }
  let batchNo = 0;
  const assignments = { 'Tester A': 0, 'Tester B': 0 };
  const moduleOwner = new Map();
  const moduleSizes = new Map();
  for (const c of candidates) moduleSizes.set(c.module, (moduleSizes.get(c.module) || 0) + 1);
  const plannedLoads = { 'Tester A': 0, 'Tester B': 0 };
  for (const [module, size] of [...moduleSizes].sort((a, b) => b[1] - a[1])) {
    const tester = plannedLoads['Tester A'] <= plannedLoads['Tester B'] ? 'Tester A' : 'Tester B';
    moduleOwner.set(module, tester);
    plannedLoads[tester] += size;
  }
  const firstDayBatches = { 'Tester A': 0, 'Tester B': 0 };
  const batchRows = [];
  for (const [key, list] of grouped) {
    const [group, module, priority] = key.split('|');
    for (let i = 0; i < list.length; i += 12) {
      const items = list.slice(i, i + 12);
      const tester = moduleOwner.get(module);
      assignments[tester] += items.length;
      const code = `HKG-15-10-${String(++batchNo).padStart(3, '0')}`;
      const method = group === 'Rule mới D-38/D-39' && module === 'Phiếu trong phiên' ? 'Manual UI' : 'UI / script nếu đã xác minh';
      let note = group === 'Chưa thấy verdict cá nhân'
        ? 'Kiểm tra báo cáo tổng và artifact cũ trước khi chạy; không ghi đè kết quả hợp lệ.'
        : 'Dùng RUN_ID riêng, dọn và đọc lại sau từng case; chỉ ghi PASS/FAIL khi có bằng chứng.';
      if (items.some(x => x.id === 'HKG_UQ_76')) note += ' UQ_76 cần kiểm tra tài khoản đơn vị 2 và chạy thủ công vì runner chưa có luồng.';
      const wave = firstDayBatches[tester]++ < 5 ? 'Ưu tiên 15/10' : 'Backlog';
      batchRows.push({ code, tester, module, priority, group, method, ids: items.map(x => x.id), note, wave });
      plan.addRow([code, tester, module, priority, group, method, items.length, items.map(x => x.id).join(', '), note, wave]);
    }
  }
  plan.addRow(['HKG-15-10-CHO-01', 'Chưa giao', 'Ủy quyền', 'P3', 'Chờ dữ liệu/kịch bản', 'Manual UI', 1, 'HKG_UQ_76', 'Cần đối chứng khác đơn vị và hoàn thiện luồng runner; không đưa vào lô sẵn sàng.', 'Chờ điều kiện']);
  plan.addRow(['HKG-15-10-CHO-02', 'Chưa giao', 'Phiếu trong phiên', 'P2', 'Chờ kỳ vọng phần cuối', 'Manual UI', 1, 'HKG_PLP_57b', 'D-39 chốt cảnh báo/điều hướng; trạng thái sau chọn hướng còn cần xác nhận trước khi chấm toàn case.', 'Chờ điều kiện']);
  const assignedIds = new Set();
  for (const batch of batchRows) {
    if (batch.ids.length > 12) throw new Error(`Lô ${batch.code} quá 12 case`);
    for (const id of batch.ids) {
      if (assignedIds.has(id)) throw new Error(`Case trùng lô: ${id}`);
      assignedIds.add(id);
      const c = byId.get(id);
      if (!c || c.result || c.security || c.pending) throw new Error(`Case không đủ điều kiện vào lô: ${id}`);
    }
  }
  if (assignedIds.size !== candidates.length) throw new Error('Số ID được giao không khớp danh sách ứng viên');
  plan.views = [{ state: 'frozen', ySplit: 1 }];
  plan.autoFilter = `A1:J${plan.rowCount}`;
  for (const row of plan.getRows(2, plan.rowCount - 1)) { row.alignment = { vertical: 'top', wrapText: true }; row.height = 42; }

  await wb.xlsx.writeFile(workbookPath);
  const statusCounts = {};
  for (const r of records) statusCounts[r.status] = (statusCounts[r.status] || 0) + 1;
  const lines = ['# HKG · lịch sử chạy và phân lô 15/10/2026', '',
    '## Nguyên tắc nhập Excel',
    '- Sheet `Lịch sử batch` ghi mọi verdict có thể đọc được từ sheet Report và báo cáo Markdown theo từng ID; các lượt INVALIDATED chỉ ghi cảnh báo, không trích PASS/FAIL.',
    '- Cột K/L của các sheet chức năng giữ nguyên. Báo cáo tổng wave 3 không còn file ánh xạ verdict từng ID trong checkout nên không tự chấm 402 case.',
    '- `Phân lô 15-10` chỉ chứa case chưa có kết quả Excel, không thuộc security, không còn kỳ vọng PENDING/⚠; case đã có verdict cá nhân trong báo cáo cũ được giữ lại, trừ nhóm rule mới cần kiểm lại.', '',
    `- ${records.length} dòng lịch sử đọc được (bao gồm bản ghi có thể trùng case), ${new Set(records.map(r => r.id)).size} ID; ${historyWithoutExcel.size} ID có báo cáo Markdown nhưng cột K còn trống; ${invalidated.length} batch INVALIDATED.`,
    `- ${batchRows.length} lô, ${candidates.length} ID ứng viên; Tester A ${assignments['Tester A']} ID, Tester B ${assignments['Tester B']} ID. Mỗi module giao một tester để giảm xung đột dữ liệu.`,
    '- Mỗi tester có 5 lô đầu gắn «Ưu tiên 15/10»; các lô khác là backlog. Hai tester dùng RUN_ID riêng và dọn/đọc lại sau từng case. Người chạy ghi kết quả vào cột K/L và sheet Report sau khi thu bằng chứng.', '',
    '## Lô ưu tiên (rule đã chốt và NOT_RUN)',
    '| Lô | Người chạy | Chức năng | Nhóm | Số case | Lượt | ID |', '|---|---|---|---|---:|---|---|',
    ...batchRows.filter(b => b.group !== 'Chưa thấy verdict cá nhân').map(b => `| ${b.code} | ${b.tester} | ${b.module} | ${b.group} | ${b.ids.length} | ${b.wave} | ${b.ids.join(', ')} |`), '',
    '## Điều kiện còn thiếu',
    '- `UQ_76`: runner chưa có luồng hoàn chỉnh; cần xác minh tài khoản/đơn vị đối chứng trước khi chạy. Đã tách thành lô CHO-01.',
    '- `PLP_57b`: phần trạng thái sau khi chọn hướng điều hướng chưa chốt; tách CHO-02. `PLP_58` cần chạy thủ công hoặc hoàn thiện handler; lượt PLP gần nhất INVALIDATED.',
    '- Cổng UI của phiên agent hiện tại không mở được Chromium/Edge (`spawn EPERM`), nên không có verdict mới trong lượt này.', ''
  ];
  fs.writeFileSync(out, lines.join('\n'), 'utf8');
  console.log(JSON.stringify({ caseCount: cases.length, historyRows: records.length, historyIds: new Set(records.map(r => r.id)).size,
    historyWithoutExcel: historyWithoutExcel.size,
    invalidated: invalidated.length, statusCounts, batches: batchRows.length, candidateIds: candidates.length, assignments, out }, null, 2));
}
main().catch(e => { console.error(e); process.exitCode = 1; });
