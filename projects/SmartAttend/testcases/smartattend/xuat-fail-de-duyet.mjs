/**
 * Xuất danh sách FAIL kèm bước tái hiện / mong đợi / thực tế → markdown để QA duyệt.
 */
import ExcelJS from 'exceljs';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const XLSX = path.join(__dirname, '..', 'testcase_SmartAttend.xlsx');
const OUT = path.join(__dirname, 'FAIL-SATUI-de-duyet_20261218.md');

function cellText(v) {
  if (v == null) return '';
  if (typeof v === 'string' || typeof v === 'number') return String(v);
  if (typeof v === 'object') {
    if (v.text) return String(v.text);
    if (v.richText) return v.richText.map((x) => x.text).join('');
    if (v.result != null) return String(v.result);
  }
  return String(v);
}

async function main() {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(XLSX);
  const fails = [];

  for (const ws of wb.worksheets) {
    const hm = {};
    ws.getRow(1).eachCell((c, i) => {
      hm[String(c.value || '').trim()] = i;
    });
    if (!hm['Kết quả Dev']) continue;

    ws.eachRow((row, i) => {
      if (i === 1) return;
      const id = cellText(row.getCell(1)).trim();
      if (!/^(SAT_|SATUI_|SATCA_|SATCK_)/.test(id)) return;
      const st = cellText(row.getCell(hm['Kết quả Dev'])).trim().toUpperCase();
      if (st !== 'FAIL') return;

      const get = (name, fb) => {
        const col = hm[name] || fb;
        return col ? cellText(row.getCell(col)).trim() : '';
      };

      fails.push({
        sheet: ws.name,
        id,
        name: get('Tên Test Case', 3),
        pri: get('Độ ưu tiên', 4),
        pre: get('Điều kiện tiên quyết', 5),
        data: get('Test Data', 6),
        steps: get('Các bước thực hiện', 7),
        expected: get('Kết quả mong đợi', 8),
        actual: get('Kết quả thực tế', 12),
      });
    });
  }

  const out = [];
  out.push('# Danh sách FAIL — SmartAttend (SATUI) để QA duyệt');
  out.push('');
  out.push('- File TC: `projects/SmartAttend/testcases/testcase_SmartAttend.xlsx`');
  out.push('- Batch: SATUI waves 2026-12-15 (đã ghi vào Excel)');
  out.push(`- Số FAIL: **${fails.length}** — chưa tạo bug ticket (cổng QA)`);
  out.push(`- Ngày xuất: ${new Date().toISOString().slice(0, 10)}`);
  out.push('');
  out.push('> Duyệt: trả lời `tất cả` / `#ID` / `trừ …` — AI phân loại E-05, không tự log bug.');
  out.push('');

  let n = 0;
  let cur = '';
  for (const f of fails) {
    n += 1;
    if (f.sheet !== cur) {
      cur = f.sheet;
      out.push('---');
      out.push('');
      out.push(`## ${cur}`);
      out.push('');
    }
    out.push(`### #${n} · \`${f.id}\`${f.pri ? ` (${f.pri})` : ''}`);
    out.push('');
    out.push(`**Tên:** ${f.name}`);
    out.push('');
    if (f.pre) {
      out.push('#### Điều kiện tiên quyết');
      out.push('');
      out.push(f.pre);
      out.push('');
    }
    out.push('#### Bước tái hiện');
    out.push('');
    out.push(f.steps || '_(không có trong file)_');
    out.push('');
    if (f.data) {
      out.push('#### Test data');
      out.push('');
      out.push(f.data);
      out.push('');
    }
    out.push('#### Kết quả mong đợi');
    out.push('');
    out.push(f.expected || '_(trống)_');
    out.push('');
    out.push('#### Kết quả thực tế');
    out.push('');
    out.push(f.actual || '_(trống)_');
    out.push('');
  }

  out.push('---');
  out.push('');
  out.push('*Hết danh sách FAIL.*');

  fs.writeFileSync(OUT, out.join('\n'), 'utf8');
  console.log(JSON.stringify({ ok: true, file: OUT, count: fails.length, ids: fails.map((f) => f.id) }, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
