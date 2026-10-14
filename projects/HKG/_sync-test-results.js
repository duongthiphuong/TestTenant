/** Đối chiếu result HKG 14/10 vào workbook. Mặc định dry run; --write để ghi. */
const fs = require('fs');
const path = require('path');
const ExcelJS = require('../../node_modules/exceljs');
const root = __dirname;
const repo = path.resolve(root, '../..');
const resultRoot = path.join(root, 'results');
const workbookPath = path.join(root, 'testcases', 'testcase_HKG.xlsx');
const day = '2026-10-14';
const output = path.join(resultRoot, `RECONCILE-${day}`);
const verdicts = new Set(['PASS', 'FAIL', 'BLOCKED']);
const label = { PASS: 'Passed', FAIL: 'Failed', BLOCKED: 'Blocked' };
const clean = s => String(s || '').replace(/[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/g, '[email]')
  .replace(/(?:\+84|0)\d{9,10}/g, '[số điện thoại]').replace(/\s+/g, ' ').trim();
const hasData = p => fs.existsSync(p) && fs.statSync(p).size > 0;

function evidencePath(run, item) {
  if (!item || typeof item !== 'string') return null;
  const v = item.replace(/\\/g, '/');
  return [path.resolve(resultRoot, run, v), path.resolve(root, v), path.resolve(repo, v)]
    .find(p => p.startsWith(root) && hasData(p)) || null;
}

function readResults() {
  const found = [], rejected = [];
  const dirs = fs.readdirSync(resultRoot).filter(d => d.includes(day) && fs.statSync(path.join(resultRoot, d)).isDirectory());
  for (const run of dirs.sort()) {
    const dir = path.join(resultRoot, run);
    const file = ['RESULT.json', 'results.json'].map(n => path.join(dir, n)).find(hasData);
    if (!file) { rejected.push({ run, reason: 'Không có JSON kết quả hoặc file rỗng' }); continue; }
    let data;
    try { data = JSON.parse(fs.readFileSync(file, 'utf8')); }
    catch (e) { rejected.push({ run, reason: `JSON không đọc được: ${e.message}` }); continue; }
    if (!Array.isArray(data.results)) { rejected.push({ run, reason: 'Thiếu mảng results' }); continue; }
    const report = path.join(dir, 'BATCH-REPORT.md');
    const reportText = fs.existsSync(report) ? fs.readFileSync(report, 'utf8') : '';
    const hygiene = String(data.meta?.hygiene || data.fingerprint?.hygiene || '');
    if (/INVALIDATED/i.test(hygiene) || /^>\s*\*\*INVALIDATED/m.test(reportText)) {
      rejected.push({ run, reason: `Toàn batch INVALIDATED (E-04), ${data.results.length} bản ghi không được trích` });
      continue;
    }
    for (const item of data.results) {
      const id = String(item.id || '').replace(/_(\d)$/, '_0$1');
      const status = String(item.status || item.verdict || '').toUpperCase().replace('_', '-');
      if (!/^HKG_[A-Z]+_\d+$/.test(id)) { rejected.push({ run, id, reason: 'ID không hợp lệ' }); continue; }
      if (!verdicts.has(status)) { rejected.push({ run, id, status, reason: 'Chưa có verdict hợp lệ' }); continue; }
      const raw = Array.isArray(item.evidence) ? item.evidence : item.evidence ? [item.evidence] : [];
      const evidence = raw.map(x => evidencePath(run, x)).filter(Boolean);
      if (status !== 'BLOCKED' && !evidence.length) {
        rejected.push({ run, id, status, reason: 'PASS/FAIL thiếu artifact hiện hữu' }); continue;
      }
      const stamp = item.time || data.fingerprint?.started || fs.statSync(file).mtime.toISOString();
      found.push({ id, status, run, resultFile: path.relative(repo, file).replace(/\\/g, '/'),
        evidence: evidence.map(p => path.relative(repo, p).replace(/\\/g, '/')), time: stamp,
        blockedCause: item.blockedCause || '', summary: clean(item.summary || item.note || item.actual || '').slice(0, 240),
        cleanup: clean(item.cleanup || ''), report: fs.existsSync(report) ? path.relative(repo, report).replace(/\\/g, '/') : '',
        reportIncomplete: /đang chạy|chưa chốt|chưa chấm/i.test(reportText.slice(0, 1000)) });
    }
  }
  return { found, rejected };
}

async function main() {
  const { found, rejected } = readResults();
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(workbookPath);
  const cells = new Map();
  for (const sheet of wb.worksheets) {
    if (['Tổng quan', 'Report', 'Case bổ sung', 'Bug tự phát hiện', 'Hướng dẫn'].includes(sheet.name)) continue;
    sheet.eachRow(row => {
      const id = String(row.getCell(1).value || '');
      if (/^HKG_[A-Z]+_\d+$/.test(id)) cells.set(id, { sheet, row });
    });
  }
  const byId = new Map();
  for (const r of found) {
    const old = byId.get(r.id);
    if (!old || new Date(r.time).getTime() >= new Date(old.time).getTime()) byId.set(r.id, r);
  }
  const updated = [], missing = [];
  for (const r of byId.values()) {
    const cell = cells.get(r.id);
    if (!cell) { missing.push(r); continue; }
    const prev = String(cell.row.getCell(11).value || '');
    const preserve = r.status === 'BLOCKED' && r.blockedCause === 'TOOL' && /^(Passed|Failed)$/.test(prev);
    if (!preserve) {
      cell.row.getCell(11).value = label[r.status];
      const evidence = r.evidence[0] ? ` · Bằng chứng: ${r.evidence[0]}` : '';
      cell.row.getCell(12).value = `${r.summary || r.blockedCause || r.status} · ${r.resultFile}${evidence}`.slice(0, 1000);
    }
    updated.push({ ...r, sheet: cell.sheet.name, previous: prev, workbookAction: preserve ? 'GIỮ_KẾT_QUẢ_CŨ' : 'CẬP_NHẬT' });
  }
  const counts = {};
  for (const r of updated) counts[r.status] = (counts[r.status] || 0) + 1;
  const summary = { date: day, sourceCases: found.length, uniqueCases: byId.size, matchedCases: updated.length,
    missingInWorkbook: missing.map(x => x.id), counts,
    preserved: updated.filter(x => x.workbookAction === 'GIỮ_KẾT_QUẢ_CŨ').map(x => x.id), rejected: rejected.length };
  console.log(JSON.stringify(summary, null, 2));
  if (!process.argv.includes('--write')) return;
  const reportSheet = wb.getWorksheet('Report');
  const already = new Set();
  reportSheet.eachRow((row, n) => { if (n > 1) already.add(`${row.getCell(6).value}|${row.getCell(9).value}`); });
  for (const r of updated) {
    const note = `${r.resultFile}${r.evidence[0] ? ' · ' + r.evidence[0] : ''}${r.reportIncomplete ? ' · Báo cáo batch còn dở' : ''}`;
    const key = `${r.id}|${note}`;
    if (!already.has(key)) reportSheet.addRow([null, day, 'https://hopkhonggiay.ddns.net', 'alias trong result', r.sheet, r.id,
      label[r.status], '', note]);
  }
  fs.mkdirSync(output, { recursive: true });
  fs.writeFileSync(path.join(output, 'ledger.json'), JSON.stringify({ summary, updated, missing, rejected }, null, 2));
  const md = ['# Đối chiếu kết quả HKG — 2026-10-14', '', '## Dấu vân tay môi trường',
    '- URL trong các result: https://hopkhonggiay.ddns.net · môi trường stag · commit/bundle xem từng result',
    '- Thời điểm đối chiếu: ' + new Date().toISOString() + ' · tài khoản: alias trong từng result', '',
    `- Đã đối chiếu ${updated.length} case vào workbook: PASS ${counts.PASS || 0}, FAIL ${counts.FAIL || 0}, BLOCKED ${counts.BLOCKED || 0}.`,
    `- Bản ghi bị loại: ${rejected.length}; ID không có trong workbook: ${missing.length}.`,
    '- FAIL chỉ là Potential Failure; không tạo bug ticket.',
    '- Báo cáo batch dở chỉ lấy case có JSON hợp lệ và bằng chứng hiện hữu.',
    '- Chưa kết luận sạch môi trường ở các run có cleanup chưa chấm; xem từng báo cáo nguồn.', '',
    '## Case chưa thể chấm từ các lượt dở',
    ...rejected.slice(0, 200).map(x => `- ${x.id || x.run}: ${x.reason} (${x.run})`),
    rejected.length > 200 ? `- Còn ${rejected.length - 200} bản ghi trong ledger.json` : ''
  ].filter(Boolean).join('\n') + '\n';
  fs.writeFileSync(path.join(output, 'BATCH-REPORT.md'), md);
  await wb.xlsx.writeFile(workbookPath);
  console.log(`Đã ghi ${workbookPath} và ${output}`);
}
main().catch(e => { console.error(e); process.exitCode = 1; });
