/** Patch sổ theo ID từ RESULT.json — không gọi sync-overview (lệch 279≠272). */
const fs = require('fs');
const path = require('path');
const OUT = path.join(__dirname, 'results');
const sources = process.argv.slice(2);
if (!sources.length) {
  console.error('Usage: node _tmp-patch-ledger-20261028.js <rel RESULT.json>...');
  process.exit(2);
}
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

for (const srcArg of sources) {
  const rel = srcArg.replace(/^projects\/HKG\//, '').replace(/\\/g, '/');
  const abs = path.isAbsolute(srcArg) ? srcArg : path.join(__dirname, rel.replace(/^results\//, 'results' + path.sep));
  const data = JSON.parse(fs.readFileSync(abs, 'utf8'));
  const measuredAt = data.fingerprint?.finished || data.results?.[0]?.time || now;
  const source = rel.startsWith('results/') ? rel : 'results/' + path.relative(OUT, abs).replace(/\\/g, '/');
  for (const r of data.results || []) {
    const id = r.id;
    const c = byId.get(id);
    if (!c) {
      console.log('skip missing', id);
      continue;
    }
    const status = r.status;
    const ev = Array.isArray(r.evidence) ? r.evidence : [];
    const blockedCause = r.cause || r.blockedCause || '';
    c.status = status;
    c.execution = status === 'INVALIDATED' ? 'INVALIDATED' : 'HAS_RESULT';
    c.label = 'Đã có kết quả trong workbook/nguồn chốt';
    c.source = source;
    c.measuredAt = measuredAt;
    c.blockedCause = blockedCause;
    c.followup = followup(status, blockedCause);
    c.evidence = ev;
    c.history = Array.isArray(c.history) ? c.history : [];
    c.history.push({ status, source, line: 0 });
    if (!reg.events.some((e) => e.id === id && e.source === source && e.status === status && e.measuredAt === measuredAt)) {
      reg.events.push({
        id,
        status,
        source,
        measuredAt,
        importedAt: now,
        blockedCause: blockedCause || undefined,
        evidence: ev,
      });
    }
    patched.push({ id, status, source });
  }
}

rs.summary = rs.summary || {};
rs.summary.updated = now;
fs.writeFileSync(rsPath, JSON.stringify(rs, null, 2));
fs.writeFileSync(regPath, JSON.stringify(reg, null, 2));

const csv = fs.readFileSync(csvPath, 'utf8').split(/\r?\n/);
const esc = (s) => '"' + String(s ?? '').replace(/"/g, '""') + '"';
for (const { id } of patched) {
  const c = byId.get(id);
  const line = [
    c.id,
    c.module,
    c.execution,
    c.label || '',
    c.status,
    c.source,
    c.measuredAt || '',
    c.baseline || '',
    c.blockedCause || '',
    c.followup || '',
  ]
    .map(esc)
    .join(',');
  const i = csv.findIndex((l) => l.startsWith('"' + id + '"') || l.startsWith(id + ','));
  if (i > 0) csv[i] = line;
  else csv.push(line);
}
fs.writeFileSync(csvPath, csv.filter((l, i) => i === 0 || l).join('\n') + '\n');
console.log(JSON.stringify({ patched, count: patched.length }, null, 2));
