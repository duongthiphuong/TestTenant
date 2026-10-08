// Gộp với origin/main 08/10: origin (commit 73483a9, 07/10) đã dùng D-20..D-24 và L-47..L-61 cho nội dung khác.
// QA chọn giữ số của origin, đổi số phía local: D-20..D-25 → D-25..D-30, L-47..L-53 → L-62..L-68.
//   node projects/MTTQ/testcases/doi-ma-trung-20261008.mjs --file        # đổi mã trong file text local + gộp testcase_MTTQ.xlsx
//   node projects/MTTQ/testcases/doi-ma-trung-20261008.mjs --sheet [--ghi] # đổi mã trong ô Google Sheet (mặc định chỉ thử)
// Chỉ chạy TRƯỚC khi merge origin/main: danh sách file lấy từ git status (thay đổi chưa commit của local).
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { ghiSheet } from '../../../shared/workbook-mau/ghi-sheet.mjs';

const require = createRequire(import.meta.url);
const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const MAP = { 'D-20': 'D-25', 'D-21': 'D-26', 'D-22': 'D-27', 'D-23': 'D-28', 'D-24': 'D-29', 'D-25': 'D-30', 'L-47': 'L-62', 'L-48': 'L-63', 'L-49': 'L-64', 'L-50': 'L-65', 'L-51': 'L-66', 'L-52': 'L-67', 'L-53': 'L-68' };
const RE = /\b(D-2[0-5]|L-(?:4[7-9]|5[0-3]))\b/g;
const doi = (s) => s.replace(RE, (m) => MAP[m]);
// Sheet chỉ local sửa — mã trong đó là mã local. Các sheet khác mang mã của origin, không đụng.
const SHEET_LOCAL = ['Dashboard công khai', 'phân quyền'];
// Sheet chỉ origin sửa, hoặc cả hai sửa: đưa thay đổi của origin vào bản local theo ID case. Ô hai bên cùng sửa lấy origin (D-20 origin 13:44 thay mục 4–5 của D-22 local 11:17).
const SHEET_REMOTE = ['Đăng nhập', 'Dashboard tổng quan', 'Hồ sơ kiến nghị', 'Chi tiết hồ sơ'];
const XLSX = 'projects/MTTQ/testcases/testcase_MTTQ.xlsx';
const BO_QUA = ['.claude/agent-memory/reviewer/project-digo-wave1-delta-review.md'];

if (process.argv.includes('--file')) {
  const ds = execSync('git -c core.quotepath=off status --porcelain=v1 -uall', { cwd: repo, encoding: 'utf8' })
    .split('\n').filter(Boolean).filter((l) => !l.startsWith(' D')).map((l) => l.slice(3).replace(/^"|"$/g, ''))
    .filter((f) => /\.(md|mjs|js|json|txt)$/.test(f) && !BO_QUA.includes(f) && f !== 'projects/MTTQ/testcases/doi-ma-trung-20261008.mjs');
  let tong = 0;
  for (const f of ds) {
    const p = path.join(repo, f);
    if (!fs.existsSync(p)) continue;
    const cu = fs.readFileSync(p, 'utf8');
    const moi = doi(cu);
    if (moi === cu) continue;
    const n = (cu.match(RE) || []).length;
    tong += n;
    fs.writeFileSync(p, moi, 'utf8');
    console.log(`${String(n).padStart(4)}  ${f}`);
  }
  console.log(`File text: đổi ${tong} chỗ`);

  // ---- Excel: nền là bản local (giữ định dạng), đổi mã ở sheet local, nhận ô origin đã sửa ----
  const ExcelJS = require(path.join(process.env.TEMP, 'qc-xlsx/node_modules/exceljs'));
  const tmp = path.join(process.env.TEMP, 'xl-merge');
  fs.mkdirSync(tmp, { recursive: true });
  for (const [ten, ref] of [['base', 'HEAD'], ['remote', 'origin/main']]) fs.writeFileSync(path.join(tmp, `${ten}.xlsx`), execSync(`git show ${ref}:${XLSX}`, { cwd: repo, maxBuffer: 64 << 20 }));
  const doc = async (f) => { const w = new ExcelJS.Workbook(); await w.xlsx.readFile(f); return w; };
  const L = await doc(path.join(repo, XLSX));
  const B = await doc(path.join(tmp, 'base.xlsx'));
  const R = await doc(path.join(tmp, 'remote.xlsx'));
  const txt = (c) => { const v = c.value; if (v == null) return ''; if (typeof v === 'object') { if (v.richText) return v.richText.map((x) => x.text).join(''); if (v.text !== undefined) return String(v.text); if (v.result !== undefined) return String(v.result); } return String(v); };
  let dx = 0;
  for (const s of SHEET_LOCAL) {
    L.getWorksheet(s).eachRow((row) => row.eachCell((c) => {
      if (typeof c.value === 'string' && RE.test(c.value)) { RE.lastIndex = 0; c.value = doi(c.value); dx++; }
      else if (c.value?.richText) { const t = txt(c); RE.lastIndex = 0; if (RE.test(t)) { RE.lastIndex = 0; c.value = { richText: c.value.richText.map((x) => ({ ...x, text: doi(x.text) })) }; dx++; } }
      RE.lastIndex = 0;
    }));
  }
  console.log(`Excel: đổi mã ở ${dx} ô (${SHEET_LOCAL.join(', ')})`);
  const theoId = (ws) => { const m = new Map(); ws.eachRow((row, i) => { const id = txt(row.getCell(1)).trim(); if (/^[A-Z0-9]+_?\d/i.test(id) && /\d/.test(id) && !m.has(id)) m.set(id, i); }); return m; };
  for (const s of SHEET_REMOTE) {
    const wb = B.getWorksheet(s); const wr = R.getWorksheet(s); const wl = L.getWorksheet(s);
    const mb = theoId(wb); const mr = theoId(wr); const ml = theoId(wl);
    let nhan = 0; let lay = 0; const thieu = [];
    for (const [id, ir] of mr) {
      const ib = mb.get(id); const il = ml.get(id);
      if (!ib || !il) { thieu.push(id); continue; }
      const so = Math.max(wr.getRow(ir).cellCount, wb.getRow(ib).cellCount);
      for (let c = 1; c <= so; c++) {
        const vb = txt(wb.getRow(ib).getCell(c)); const vr = txt(wr.getRow(ir).getCell(c)); const cl = wl.getRow(il).getCell(c); const vl = txt(cl);
        if (vb === vr || vl === vr) continue;
        if (vl !== vb) lay++; // hai bên cùng sửa → lấy origin
        cl.value = wr.getRow(ir).getCell(c).value;
        nhan++;
      }
    }
    console.log(`Excel «${s}»: nhận ${nhan} ô của origin (trong đó ${lay} ô hai bên cùng sửa, lấy origin)${thieu.length ? `; ID không ghép được: ${thieu.join(', ')}` : ''}`);
  }
  await L.xlsx.writeFile(path.join(repo, XLSX));
  console.log(`Đã ghi ${XLSX}`);
}

if (process.argv.includes('--sheet')) {
  // Mã mới D-25 nằm trong khoảng mã cũ → KHÔNG chạy lại trên sheet đã đổi (D-25 mới sẽ thành D-30). Chọn sheet bằng --chi.
  const ghi = process.argv.includes('--ghi');
  const iChi = process.argv.indexOf('--chi');
  for (const s of iChi > 0 ? [process.argv[iChi + 1]] : SHEET_LOCAL) {
    const r = await ghiSheet('docVung', { chucNang: s, tuDong: 1, denDong: 8000, soCot: 16, dayDu: true });
    const dem = new Map();
    for (const d of r.dong) { const id = d.o[0].trim(); if (id) dem.set(id, (dem.get(id) || 0) + 1); }
    const rows = []; const loi = [];
    for (const d of r.dong) {
      const giaTri = {};
      d.o.forEach((c, i) => { RE.lastIndex = 0; if (RE.test(c)) giaTri[i + 1] = doi(c); });
      RE.lastIndex = 0;
      if (!Object.keys(giaTri).length) continue;
      const id = d.o[0].trim();
      if (!id || dem.get(id) !== 1) { loi.push(`dòng ${d.dong} (khóa «${id}»)`); continue; }
      rows.push({ khoa: id, giaTri });
    }
    if (loi.length) throw new Error(`«${s}»: không ghi theo khóa được: ${loi.join(', ')}`);
    const res = await ghiSheet('ghiTheoKhoa', { chucNang: s, cotKhoa: 1, thu: !ghi, rows });
    console.log(`«${s}»: ${ghi ? 'GHI' : 'THỬ'} ${rows.length} dòng, khớp ${res.khop}`);
    if (ghi) {
      const sau = await ghiSheet('docVung', { chucNang: s, tuDong: 1, denDong: 8000, soCot: 16, dayDu: true });
      const ky = new Map(rows.map((x) => [x.khoa, x.giaTri]));
      const lech = sau.dong.filter((d) => { const g = ky.get(d.o[0].trim()); return g && Object.entries(g).some(([c, v]) => d.o[Number(c) - 1] !== v); });
      if (lech.length) throw new Error(`«${s}» đọc lại lệch giá trị mong đợi ở dòng ${lech.map((d) => d.dong).join(', ')}`);
      console.log(`«${s}»: đọc lại khớp ${ky.size}/${rows.length} dòng`);
    }
  }
}
