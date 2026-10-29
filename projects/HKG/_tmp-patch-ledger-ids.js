/** Patch sổ theo ID chọn lọc từ RESULT.json (tránh cascade BLOCKED). */
const fs = require('fs');
const path = require('path');
const OUT = path.join(__dirname, 'results');
const args = process.argv.slice(2);
if (args.length < 2) {
  console.error('Usage: node _tmp-patch-ledger-ids.js <RESULT.json> <ID>[,ID...]');
  process.exit(2);
}
const srcArg = args[0];
const only = new Set(args[1].split(',').map((s) => s.trim()).filter(Boolean));
const rel = srcArg.replace(/^projects\/HKG\//, '').replace(/\\/g, '/');
const abs = path.isAbsolute(srcArg)
  ? srcArg
  : path.join(__dirname, rel.replace(/^results\//, 'results' + path.sep));
const data = JSON.parse(fs.readFileSync(abs, 'utf8'));
const source = rel.startsWith('results/') ? rel : 'results/' + path.relative(OUT, abs).replace(/\\/g, '/');
const measuredAt = data.fingerprint?.finished || data.results?.[0]?.time || new Date().toISOString();
const rsPath = path.join(OUT, 'RUN-STATUS.json');
const regPath = path.join(OUT, 'EXECUTION-REGISTRY.json');
const csvPath = path.join(OUT, 'RUN-STATUS.csv');
const rs = JSON.parse(fs.readFileSync(rsPath, 'utf8'));
const reg = JSON.parse(fs.readFileSync(regPath, 'utf8'));
const byId = new Map(rs.cases.map((c) => [c.id, c]));
const now = new Date().toISOString();
const patched = [];

function followup(status, blockedCause) {
  if (status === 'BLOCKED') return 'Gỡ chặn ' + (blockedCause || 'theo nguồn') + ' rồi chạy lại';
  if (status === 'FAIL') return 'Potential Failure; phân loại và QA xác nhận';
  if (status === 'RECORDED') {
    return 'Đối chiếu kỳ vọng, quyết định và artifact của đúng ID. Case được thiết kế chỉ ghi nhận thì giữ RECORDED và đóng đầu việc hồ sơ sau xác minh; nhánh chấm được phải đo, thiếu nghiệp vụ đưa QA chốt.';
  }
  return '';
}
function normStatus(r) {
  const s = String(r.status || r.verdict || '').toUpperCase().replace('-', '_');
  if (s === 'PASSED') return 'PASS';
  if (s === 'FAILED') return 'FAIL';
  if (s === 'NOT_RUN' || s === 'NOT-RUN') return 'NOT_RUN';
  return s;
}

for (const r of data.results || []) {
  const id = r.id;
  if (!only.has(id)) continue;
  const c = byId.get(id);
  if (!c) {
    console.log('skip missing', id);
    continue;
  }
  const status = normStatus(r);
  const ev = Array.isArray(r.evidence) ? r.evidence : [];
  const blockedCause = r.cause || r.blockedCause || '';
  c.status = status;
  c.execution = status === 'INVALIDATED' ? 'INVALIDATED' : status === 'NOT_RUN' ? 'NOT_RUN' : 'HAS_RESULT';
  c.label = 'Đã có kết quả trong workbook/nguồn chốt';
  c.source = source;
  c.measuredAt = measuredAt;
  c.blockedCause = blockedCause;
  c.followup = followup(status, blockedCause);
  c.evidence = ev;
  c.history = Array.isArray(c.history) ? c.history : [];
  c.history.push({ status, source, line: 0 });
  if (!reg.events.some((e) => e.id === id && e.source === source && e.status === status && e.measuredAt === measuredAt)) {
    reg.events.push({ id, status, source, measuredAt, importedAt: now, blockedCause: blockedCause || undefined, evidence: ev });
  }
  patched.push({ id, status, source });
}

rs.summary = rs.summary || {};
rs.summary.updated = now;
fs.writeFileSync(rsPath, JSON.stringify(rs, null, 2));
fs.writeFileSync(regPath, JSON.stringify(reg, null, 2));
const csv = fs.readFileSync(csvPath, 'utf8').split(/\r?\n/);
const esc = (s) => '"' + String(s ?? '').replace(/"/g, '""') + '"';
for (const { id } of patched) {
  const c = byId.get(id);
  const line = [c.id, c.module, c.execution, c.label || '', c.status, c.source, c.measuredAt || '', c.baseline || '', c.blockedCause || '', c.followup || ''].map(esc).join(',');
  const i = csv.findIndex((l) => l.startsWith('"' + id + '"') || l.startsWith(id + ','));
  if (i > 0) csv[i] = line;
  else csv.push(line);
}
fs.writeFileSync(csvPath, csv.filter((l, i) => i === 0 || l).join('\n') + '\n');
console.log(JSON.stringify({ patched, count: patched.length }, null, 2));
