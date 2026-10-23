'use strict';
const fs = require('fs');
const p = require('path');
const assert = require('assert');
const E = require('exceljs');
const cp = require('child_process');
const R = __dirname;
const D = p.join(R, 'results/catalog-disposition-20261023');
const B = p.join(R, 'testcases/testcase_HKG.xlsx');
const APPLY = process.argv.includes('--apply');

function readJson(f) { return JSON.parse(fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, '')); }

function evidenceOk(source, id, evidence) {
  const file = p.join(R, source.split(';')[0].split(':')[0].trim());
  const base = p.dirname(file);
  const list = Array.isArray(evidence) ? evidence : evidence ? [evidence] : [];
  return list.some((e) => {
    const f = String(e).replace(/\\/g, '/');
    return [p.join(base, f), p.join(R, f), p.join(base, 'evidence', id, p.basename(f))].some((c) => {
      try { return fs.existsSync(c) && fs.statSync(c).size > 0; } catch { return false; }
    });
  });
}

function sourceRow(source, id) {
  const file = p.join(R, source.split(';')[0].split(':')[0].trim());
  if (!fs.existsSync(file)) return null;
  const d = readJson(file);
  const rows = Array.isArray(d.results) ? d.results : [];
  return rows.find((r) => r.id === id || r.caseId === id) || null;
}

function decide(item, expected) {
  const body = String(expected || '').split('Sau case:')[0];
  const row = sourceRow(item.source, item.id);
  const actual = String((row && (row.actual || row.summary)) || '');
  const ev = !!(row && evidenceOk(item.source, item.id, row.evidence));
  if (item.execution === 'UNCONFIRMED') {
    return { closed: false, kind: 'chua-do', conclusion: 'Còn mở: đã quét các file kết quả đến 23/10/2026, bản ghi của case không đủ fingerprint, artifact, kết thúc và cleanup. Sync dry-run không nhập thêm verdict. Giữ Unconfirmed cho đến khi có phép đo mới.' };
  }
  if (item.execution === 'HISTORICAL') {
    return { closed: false, kind: 'do-lai', conclusion: 'Còn mở: lượt PASS ngày 12/10/2026 có evidence rỗng. Không dùng ảnh của lượt BLOCKED trước để đóng. Cần đo lại đúng case, có fingerprint, artifact và cleanup đọc lại 0.' };
  }
  if (item.id === 'HKG_PH_98') {
    return { closed: true, kind: 'qa-quan-sat', conclusion: 'Đóng đầu việc hồ sơ: giữ RECORDED. D-69 chốt chọn ảnh qua hộp file; kỳ vọng không chấm FAIL chỉ vì không có kéo thả. QA đã chấp nhận hành vi hiện tại. Không có phép đo mới và không nâng PASS.' };
  }
  const incomplete = /chưa đo|Lighthouse không|chưa chạy lại|chưa tự ghi PASS|chưa có người đang|không chạy/.test(actual) || item.group.startsWith('Bổ sung');
  if (incomplete || !ev) {
    const why = !ev ? 'thiếu artifact còn nội dung trên đĩa' : 'nguồn ghi bước chưa đo hoặc phép đo chưa đủ';
    return { closed: false, kind: 'thieu-bang-chung', conclusion: 'Còn mở: ' + why + '. Giữ RECORDED. Không nâng PASS.' };
  }
  const observation = /ghi nhận hành vi thật vào evidence, không chấm|chỉ ghi nhận, không chấm|không chấm ngưỡng|ghi lại, không chấm|chỉ ghi nhận, không bắt buộc/.test(body);
  const blockedBranch = /Các vế còn lại vẫn chấm|sàn chấm|→ Failed|\bBlocked\b|Pass\/Fail/.test(body);
  const stale = /chưa chấm/.test(actual);
  const contradictsLaterDecision = /nút còn: Từ chối ủy quyền/.test(actual);
  if (observation && !blockedBranch && !stale && !contradictsLaterDecision && actual.trim().length >= 40) {
    return { closed: true, kind: 'giu-quan-sat', conclusion: 'Đóng đầu việc hồ sơ: giữ RECORDED. Kỳ vọng hiện hành yêu cầu ghi nhận hành vi, không chấm đạt/trượt. Nguồn đã có quan sát và artifact. Không nâng PASS.' };
  }
  if (contradictsLaterDecision) {
    return { closed: false, kind: 'lech-quyet-dinh', conclusion: 'Còn mở: quan sát còn nút Từ chối ủy quyền sau Đồng ý, trong khi D-40 N5.1 yêu cầu ẩn nút đó. Không tự đổi verdict và không tự log bug. Cần QA xác nhận trước khi chấm FAIL.' };
  }
  return { closed: false, kind: 'nhanh-cham', conclusion: 'Còn mở: kỳ vọng hiện hành còn nhánh chấm được, hoặc actual chưa tách đủ nhánh đó. Giữ RECORDED. Không ép quan sát thành PASS/FAIL.' };
}

(async () => {
  const q = readJson(p.join(D, 'DISPOSITION.json'));
  const wb = new E.Workbook();
  await wb.xlsx.readFile(B);
  const rows = new Map();
  for (const s of wb.worksheets) {
    if (s.getCell('A1').text !== 'ID') continue;
    s.eachRow((r) => { if (/^HKG_/.test(r.getCell(1).text)) rows.set(r.getCell(1).text, r); });
  }
  const defs = [];
  for (const [id, r] of rows) defs.push([id, ...Array.from({ length: 11 }, (_, i) => r.getCell(i + 1).value)]);
  const decisions = [];
  for (const item of q.items) {
    const r = rows.get(item.id);
    assert(r, item.id);
    const d = decide(item, r.getCell(8).text);
    decisions.push({ id: item.id, group: item.group, ...d });
  }
  const closed = decisions.filter((x) => x.closed);
  const open = decisions.filter((x) => !x.closed);
  const byKind = {};
  for (const x of decisions) byKind[x.kind] = (byKind[x.kind] || 0) + 1;
  const preview = { closed: closed.length, open: open.length, byKind, closedIds: closed.map((x) => x.id) };
  fs.writeFileSync(p.join(D, '_close-preview.json'), JSON.stringify({ preview, decisions }, null, 2), 'utf8');
  console.log(JSON.stringify(preview, null, 2));
  if (!APPLY) return;

  const markerClose = '\n[Đóng đầu việc hồ sơ 23/10/2026]';
  for (const d of decisions) {
    const item = q.items.find((x) => x.id === d.id);
    item.closed = d.closed;
    item.closedOn = d.closed ? '2026-10-23' : null;
    item.conclusionKind = d.kind;
    item.conclusion = d.conclusion;
    if (!d.closed) continue;
    const r = rows.get(d.id);
    const note = r.getCell(12).text.split(markerClose)[0];
    r.getCell(12).value = note + markerClose + '\n' + d.conclusion;
  }
  const cols = ['id', 'module', 'title', 'execution', 'status', 'group', 'closed', 'conclusionKind', 'reason', 'action', 'owner', 'closeCondition', 'conclusion', 'source'];
  const quote = (v) => '"' + String(v ?? '').replace(/"/g, '""') + '"';
  fs.writeFileSync(p.join(D, 'DISPOSITION.csv'), '\uFEFF' + cols.join(',') + '\n' + q.items.map((x) => cols.map((k) => quote(x[k])).join(',')).join('\n') + '\n', 'utf8');
  const report = fs.readFileSync(p.join(D, 'REPORT.md'), 'utf8').split('\n## Đối chiếu điều kiện đóng')[0].trimEnd();
  fs.writeFileSync(p.join(D, 'REPORT.md'), report + '\n\n## Đối chiếu điều kiện đóng\n\nĐối chiếu hồ sơ ngày 23/10/2026, không chạy hệ thống, không đổi cột K, không tạo verdict mới.\n\n| Kết quả | Số |\n|---|---:|\n| Đóng, giữ RECORDED | ' + closed.length + ' |\n| Còn mở | ' + open.length + ' |\n\n' + Object.entries(byKind).map(([k, v]) => '- ' + k + ': ' + v).join('\n') + '\n\nĐã đóng: ' + closed.map((x) => x.id).join(', ') + '. Các case này có kỳ vọng ghi nhận hoặc quyết định QA đã khớp, không còn nhánh chấm được chưa đo.\n\n' + open.length + ' case còn lại không đủ điều kiện đóng trong DISPOSITION.json: 136 chưa có phép đo hợp lệ, 4 case lịch sử cần đo lại, các case RECORDED còn nhánh chấm được hoặc thiếu artifact. Không nâng các ghi nhận đó thành PASS/FAIL.\n', 'utf8');
  const readme = p.join(R, 'README.md');
  let rd = fs.readFileSync(readme, 'utf8');
  const addition = ' Đối chiếu điều kiện đóng cùng ngày: đóng ' + closed.length + ' đầu việc hồ sơ (giữ RECORDED), còn mở ' + open.length + '. Chi tiết: [QUEUE-CLOSURE.json](results/catalog-disposition-20261023/QUEUE-CLOSURE.json).';
  if (!rd.includes('QUEUE-CLOSURE.json')) rd = rd.replace('Đầu việc chỉ đóng khi đủ điều kiện ghi trong DISPOSITION.json.', 'Đầu việc chỉ đóng khi đủ điều kiện ghi trong DISPOSITION.json.' + addition);
  fs.writeFileSync(readme, rd, 'utf8');
  const after = [];
  for (const [id, r] of rows) after.push([id, ...Array.from({ length: 11 }, (_, i) => r.getCell(i + 1).value)]);
  assert.deepStrictEqual(after, defs, 'A–K bị đổi');
  fs.writeFileSync(p.join(D, 'DISPOSITION.json'), JSON.stringify(q, null, 2) + '\n', 'utf8');
  fs.writeFileSync(p.join(D, 'QUEUE-CLOSURE.json'), JSON.stringify({
    date: new Date().toISOString(),
    productTestRun: false,
    closed: closed.length,
    open: open.length,
    byKind,
    items: decisions,
  }, null, 2) + '\n', 'utf8');
  const tmp = B + '.queue-close.tmp.xlsx';
  await wb.xlsx.writeFile(tmp);
  const v = new E.Workbook();
  await v.xlsx.readFile(tmp);
  const check = [];
  for (const s of v.worksheets) if (s.getCell('A1').text === 'ID') s.eachRow((r) => { if (/^HKG_/.test(r.getCell(1).text)) check.push([r.getCell(1).text, ...Array.from({ length: 11 }, (_, i) => r.getCell(i + 1).value)]); });
  assert.deepStrictEqual(check, defs, 'A–K bị đổi sau ghi');
  try { fs.renameSync(tmp, B); } catch (e) {
    if (e.code !== 'EPERM') throw e;
    cp.execFileSync('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', p.join(R, 'sync-open-workbook.ps1'), '-StagedPath', tmp, '-WorkbookPath', B], { windowsHide: true });
  }
  const learn = p.resolve(R, '../../.claude/skills/update-knowledge/references/learnings.md');
  if (fs.existsSync(learn)) fs.appendFileSync(learn, '\n\n### 23/10/2026 — HKG: đóng đầu việc tồn đọng chỉ khi hết nhánh chấm\n- Ghi chú nguyên nhân không đóng case. RECORDED chỉ đóng hồ sơ khi kỳ vọng hiện hành là ghi nhận và không còn nhánh Failed/Blocked/sàn chấm/vế còn lại. Nhánh đã có quyết định thì phải có verdict từ phép đo, không nâng từ câu «chưa chốt».\n', 'utf8');
  console.log(JSON.stringify({ applied: true, ...preview }));
})().catch((e) => { console.error(e.stack); process.exitCode = 1; });
