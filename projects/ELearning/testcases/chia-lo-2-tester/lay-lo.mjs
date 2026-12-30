/**
 * Lấy danh sách case của một tester từ chia-lo.json (bản chia cố định).
 *   node lay-lo.mjs                      → in danh sách tester để hỏi
 *   node lay-lo.mjs A                    → toàn bộ lô của Tester A, xếp P0 → P3
 *   node lay-lo.mjs B --priority P0,P1   → lọc theo priority
 *   node lay-lo.mjs B --sheet "Lớp học"  → lọc theo tên sheet
 *   node lay-lo.mjs B --tc ID1,ID2       → lọc theo ID, báo lỗi nếu ID thuộc lô khác
 *   node lay-lo.mjs B --ids              → chỉ in ID, cách nhau bằng dấu phẩy
 *   node lay-lo.mjs --kiem-tra           → đối chiếu bản chia với workbook
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, '../../../..');
const ExcelJS = createRequire(path.join(ROOT, 'package.json'))('exceljs');
const PLAN = JSON.parse(fs.readFileSync(path.join(HERE, 'chia-lo.json'), 'utf8'));
const LOTS = { A: PLAN.testerA, B: PLAN.testerB };
const PRI = ['P0', 'P1', 'P2', 'P3'];

function fail(msg) {
  console.error(msg);
  process.exit(2);
}

function text(v) {
  if (v == null) return '';
  if (typeof v === 'object') {
    if (Array.isArray(v.richText)) return v.richText.map((x) => x.text).join('');
    if (v.text != null) return text(v.text);
    if (v.result != null) return String(v.result);
  }
  return String(v).trim();
}

async function readWorkbook() {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(path.join(HERE, '..', 'testcase_ELearning.xlsx'));
  const map = new Map();
  for (const ws of wb.worksheets) {
    if (text(ws.getRow(1).getCell(1).value) !== 'ID' || text(ws.getRow(1).getCell(4).value) !== 'Độ ưu tiên') continue;
    ws.eachRow((r, i) => {
      const id = text(r.getCell(1).value);
      if (i === 1 || r.getCell(4).isMerged || !/^[A-Z][A-Z0-9]*_[0-9]+$/.test(id)) return;
      map.set(id, { id, sheet: ws.name, priority: text(r.getCell(4).value), result: text(r.getCell(11).value) });
    });
  }
  return map;
}

function parseArgs(argv) {
  const o = { tester: '' };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--ids') o.ids = true;
    else if (a === '--kiem-tra') o.check = true;
    else if (['--priority', '--sheet', '--tc'].includes(a)) {
      if (!argv[i + 1]) fail(`Thiếu giá trị cho ${a}`);
      o[a.slice(2)] = argv[++i];
    } else if (a.startsWith('--')) fail(`Cờ không hợp lệ: ${a}`);
    else o.tester = `${o.tester} ${a}`.trim();
  }
  return o;
}

const list = (s) => s.split(',').map((x) => x.trim()).filter(Boolean);
const menu = Object.values(LOTS)
  .map((l) => `Tester ${l.tester}: ${l.counts.n} case (${PRI.map((p) => `${p} ${l.counts[p]}`).join(' · ')})`)
  .join('\n');

const o = parseArgs(process.argv.slice(2));

if (o.check) {
  const wb = await readWorkbook();
  const seen = new Set();
  const errs = [];
  for (const l of Object.values(LOTS)) {
    const c = { P0: 0, P1: 0, P2: 0, P3: 0, n: 0 };
    for (const id of l.ids) {
      if (seen.has(id)) errs.push(`${id} bị giao trùng`);
      seen.add(id);
      const t = wb.get(id);
      if (!t) { errs.push(`${id} không còn trong workbook`); continue; }
      c[t.priority]++;
      c.n++;
    }
    for (const k of Object.keys(c)) if (c[k] !== l.counts[k]) errs.push(`Tester ${l.tester} ${k}: workbook ${c[k]}, bản chia ${l.counts[k]}`);
  }
  for (const id of wb.keys()) if (!seen.has(id)) errs.push(`${id} chưa được giao cho tester nào`);
  if (errs.length) fail(errs.join('\n'));
  console.log(`Bản chia khớp workbook: ${wb.size} case, không trùng, không sót.\n${menu}`);
  process.exit(0);
}

if (!o.tester) fail(`Tester này là ai? Chọn một tester:\n${menu}`);
const key = o.tester.replace(/^tester\s*/i, '').toUpperCase();
const lot = LOTS[key];
if (!lot) fail(`Không có tester «${o.tester}». Chọn một tester:\n${menu}`);

const wb = await readWorkbook();
const missing = lot.ids.filter((id) => !wb.has(id));
if (missing.length) fail(`ID trong lô ${key} không còn trong workbook: ${missing.join(', ')}`);

let cases = lot.ids.map((id) => wb.get(id));
if (o.tc) {
  const want = list(o.tc);
  const mine = new Set(lot.ids);
  const other = want.filter((id) => !mine.has(id));
  if (other.length) fail(`ID không thuộc lô Tester ${key}: ${other.join(', ')}`);
  cases = cases.filter((c) => want.includes(c.id));
}
if (o.priority) {
  const want = list(o.priority.toUpperCase());
  const bad = want.filter((p) => !PRI.includes(p));
  if (bad.length) fail(`Priority không hợp lệ: ${bad.join(', ')}`);
  cases = cases.filter((c) => want.includes(c.priority));
}
if (o.sheet) {
  cases = cases.filter((c) => c.sheet === o.sheet);
  if (!cases.length) fail(`Lô Tester ${key} không có case khớp trong sheet «${o.sheet}»`);
}
cases.sort((a, b) => PRI.indexOf(a.priority) - PRI.indexOf(b.priority));

if (o.ids) console.log(cases.map((c) => c.id).join(','));
else console.log(JSON.stringify({ tester: key, runIdPrefix: key, total: cases.length, cases }, null, 2));
