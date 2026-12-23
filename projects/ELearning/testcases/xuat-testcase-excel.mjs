/**
 * Ghi testcase của các đợt (<phân hệ>/tc-data/w*.mjs) và đợt UI theo design (design-ui/tc-data) vào testcase_ELearning.xlsx.
 * Sheet đợt w* đã có thì giữ nguyên (không xóa, không dựng lại); sheet design-ui dựng lại, giữ cột kết quả theo ID.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, '../../..');
const ExcelJS = createRequire(path.join(ROOT, 'package.json'))('exceljs');
const OUT = path.join(HERE, 'testcase_ELearning.xlsx');
const MAU = path.join(ROOT, 'shared/workbook-mau/testcase_MAU.xlsx');
const MAX = 2000;

// Nạp các đợt theo thứ tự w1, w2…
const files = fs.readdirSync(HERE, { withFileTypes: true }).filter((d) => d.isDirectory()).flatMap((d) => {
  const dir = path.join(HERE, d.name, 'tc-data');
  return fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => /^w\d+\.mjs$/.test(f)).map((f) => ({ f, p: path.join(dir, f) })) : [];
}).sort((a, b) => a.f.localeCompare(b.f, 'en', { numeric: true }));
// Đợt UI theo design: chỉ nạp file điểm vào (mbdan-1…3, mbtt-1…2 đã được mbdan.mjs, mbtt.mjs nạp)
for (const f of ['web-1.mjs', 'web-2.mjs', 'web-3.mjs', 'mbdan.mjs', 'mbtt.mjs', 'mbsoxa.mjs']) {
  files.push({ f, p: path.join(HERE, 'design-ui/tc-data', f), design: true });
}

const { apDung } = await import(pathToFileURL(path.join(HERE, 'design-ui/tc-data/bo-trung.mjs')).href);

const sheets = []; // { name, prefix, cases }
const ids = new Set();
const problems = [];
for (const { f, p, design } of files) {
  const mod = await import(pathToFileURL(p).href);
  const { SHEETS } = mod;
  const CASES = design ? apDung(mod.CASES) : mod.CASES;
  for (const [prefix, name] of Object.entries(SHEETS)) {
    if (name.length > 31 || /[:\\/?*[\]]/.test(name)) problems.push(`${f}: tên sheet lỗi ${name}`);
    if (sheets.some((s) => s.name === name || s.prefix === prefix)) problems.push(`${f}: trùng sheet/prefix ${prefix}`);
    sheets.push({ name, prefix, design, cases: CASES.filter((c) => c.id.replace(/_[^_]+$/, '') === prefix) });
  }
  for (const c of CASES) {
    if (ids.has(c.id)) problems.push(`${f}: trùng ID ${c.id}`);
    ids.add(c.id);
    if (!SHEETS[c.id.replace(/_[^_]+$/, '')]) problems.push(`${f}: ${c.id} không thuộc sheet nào`);
    for (const k of ['group', 'ref', 'caseName', 'priority', 'technique', 'coverage', 'steps', 'expectedResult']) {
      if (!c[k]) problems.push(`${c.id}: thiếu ${k}`);
    }
    const steps = String(c.steps).split('\n').filter((l) => /^\d+\./.test(l)).length;
    if (String(c.expectedResult).split('\n').some((l) => parseInt(l, 10) > steps)) problems.push(`${c.id}: kỳ vọng vượt số bước`);
  }
}
if (problems.length) {
  console.log(problems.join('\n'));
  process.exit(1);
}

const HEADERS = ['ID', 'Requirement / Rule Ref', 'Tên Test Case (scenario)', 'Độ ưu tiên', 'Điều kiện tiên quyết', 'Test Data',
  'Các bước thực hiện', 'Kết quả mong đợi', 'Kỹ thuật', 'Coverage Category', 'Kết quả Dev', 'Kết quả thực tế'];
const WIDTHS = [14, 18, 48, 10, 46, 36, 55, 55, 10, 18, 14, 45];
const fill = (argb) => ({ type: 'pattern', pattern: 'solid', fgColor: { argb } });
const WHITE = { bold: true, color: { argb: 'FFFFFFFF' } };

const wb = new ExcelJS.Workbook();
await wb.xlsx.readFile(fs.existsSync(OUT) ? OUT : MAU);
const mau = wb.getWorksheet('Mẫu chức năng');
if (mau) wb.removeWorksheet(mau.id);

for (const { name, cases, design } of sheets) {
  const old = wb.getWorksheet(name);
  if (old && !design) {
    const have = new Set();
    old.eachRow((r) => have.add(r.getCell(1).value));
    const thieu = cases.filter((c) => !have.has(c.id)).map((c) => c.id);
    if (thieu.length) console.log(`CẢNH BÁO: sheet cũ «${name}» giữ nguyên, chưa có ${thieu.join(', ')}`);
    continue;
  }
  const kept = {};
  if (old) {
    old.eachRow((r) => { kept[r.getCell(1).value] = [r.getCell(11).value || '', r.getCell(12).value || '']; });
    wb.removeWorksheet(old.id);
  }
  const ws = wb.addWorksheet(name, { views: [{ state: 'frozen', ySplit: 1 }] });
  const head = ws.addRow(HEADERS);
  HEADERS.forEach((_, i) => {
    ws.getColumn(i + 1).width = WIDTHS[i];
    Object.assign(head.getCell(i + 1), { fill: fill('FF1F4E79'), font: WHITE, alignment: { wrapText: true, vertical: 'middle', horizontal: 'center' } });
  });
  // Giữ thứ tự nhóm; case cùng nhóm đứng liền nhau
  const groups = [...new Set(cases.map((c) => c.group))];
  for (const group of groups) {
    const g = ws.addRow([group]);
    ws.mergeCells(g.number, 1, g.number, 12);
    Object.assign(g.getCell(1), { fill: fill('FF2E75B6'), font: WHITE });
    for (const t of cases.filter((c) => c.group === group)) {
      const row = ws.addRow([t.id, t.ref, t.caseName, t.priority, t.prerequisites, t.testData, t.steps, t.expectedResult,
        t.technique, t.coverage, ...(kept[t.id] || ['', ''])]);
      for (let c = 1; c <= 12; c++) row.getCell(c).alignment = { wrapText: true, vertical: 'top' };
      row.getCell(11).dataValidation = { type: 'list', allowBlank: true, formulae: ['"Passed,Failed,Blocked,Not test"'] };
    }
  }
}

const names = sheets.map((s) => s.name);
const rest = wb.worksheets.filter((w) => !['Tổng quan', 'Report', ...names].includes(w.name));
[wb.getWorksheet('Tổng quan'), wb.getWorksheet('Report'), ...names.map((n) => wb.getWorksheet(n)), ...rest]
  .forEach((w, i) => { w.orderNo = i; });

// Viết lại sheet Tổng quan
wb.removeWorksheet(wb.getWorksheet('Tổng quan').id);
const tq = wb.addWorksheet('Tổng quan');
tq.orderNo = -1;
[34, 12, 10, 10, 10, 12, 14, 20].forEach((w, i) => { tq.getColumn(i + 1).width = w; });
tq.addRow(['Tổng quan test — cập nhật tự động từ các sheet chức năng và sheet Report']).font = { bold: true };
tq.addRow([]);
tq.addRow(['Chức năng (tên sheet)', 'Số case', 'Passed', 'Failed', 'Blocked', 'Chưa chạy', 'Tỉ lệ Passed', 'Lần chạy cuối']).font = { bold: true };
for (const n of names) {
  const r = tq.rowCount + 1;
  const q = `'${n}'`;
  tq.addRow([n,
    { formula: `COUNTIF(${q}!A2:A${MAX},"*_*")` },
    { formula: `COUNTIF(${q}!K2:K${MAX},"Passed")` },
    { formula: `COUNTIF(${q}!K2:K${MAX},"Failed")` },
    { formula: `COUNTIF(${q}!K2:K${MAX},"Blocked")` },
    { formula: `B${r}-C${r}-D${r}-E${r}` },
    { formula: `IF(B${r}=0,0,C${r}/B${r})` },
    { formula: `IF(COUNTIF(Report!D2:D${MAX},A${r})=0,"",MAXIFS(Report!A2:A${MAX},Report!D2:D${MAX},A${r}))` },
  ]);
  tq.getCell(r, 7).numFmt = '0%';
}
const last = tq.rowCount;
tq.addRow(['Tổng', ...['B', 'C', 'D', 'E', 'F'].map((c) => ({ formula: `SUM(${c}4:${c}${last})` }))]).font = { bold: true };
tq.addRow([]);
tq.addRow(['Bug tự phát hiện (monkey / free test)']).font = { bold: true };
tq.addRow(['Tổng số bug', { formula: `COUNTA('Bug tự phát hiện'!A2:A${MAX})` }]);
tq.addRow(['Chờ QA xác nhận', { formula: `COUNTIF('Bug tự phát hiện'!M2:M${MAX},"Chờ")` }]);
tq.addRow(['Đã có link Azure', { formula: `COUNTA('Bug tự phát hiện'!O2:O${MAX})` }]);
tq.addRow([]);
tq.addRow(['Case bổ sung trong lúc free test', { formula: `COUNTA('Case bổ sung'!D2:D${MAX})` }]);

await wb.xlsx.writeFile(OUT);
for (const s of sheets) console.log(s.name, s.cases.length);
console.log('Tổng', ids.size, 'case ·', sheets.length, 'sheet');
