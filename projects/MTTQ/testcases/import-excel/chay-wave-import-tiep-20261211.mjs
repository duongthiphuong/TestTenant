/**
 * Chạy các wave import Excel còn lại trên UAT.
 * Không ghi mật khẩu ra báo cáo.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '../../../..');
const { chromium, firefox } = createRequire(path.join(REPO, 'projects/MTTQ/automation/qa/playwright-pub/package.json'))('playwright');
const XLSX = createRequire(path.join(REPO, 'package.json'))('xlsx');
const { Client, BASE: CLIENT_BASE } = createRequire(path.join(REPO, 'package.json'))(path.join(REPO, 'projects/MTTQ/automation/lib/client.js'));

const BASE = 'https://ubmattran-caobang.ddns.net';
const WAVE = process.argv[2] || 'W2';
const OUT = path.join(REPO, 'projects/MTTQ/results/import-excel', process.argv[3] || `20261211-${WAVE}`);
fs.mkdirSync(path.join(OUT, 'files'), { recursive: true });

const BASE_ROW = {
  A: '1', B: 'QA-AUTOTEST Nguyễn Văn A', C: '0912345678', D: 'vana@email.com',
  E: 'Xóm 3, Phường Thục Phán', F: 'Công nhân', G: 'Tiếp xúc cử tri (TXCT)', H: '',
  I: '2026-04-10', J: 'Ủy ban MTTQ Việt Nam Phường Thục Phán', K: 'LV00 - Chưa phân loại',
  L: 'QA-AUTOTEST Đề nghị cấp giấy chứng nhận quyền sử dụng đất thửa số 123.',
  M: 'Cấp sổ đỏ trong 30 ngày', N: '', O: '', P: '', Q: 'Không', R: '',
  S: 'Mới tiếp nhận', T: '', U: '',
};
const KEYS = 'ABCDEFGHIJKLMNOPQRSTU'.split('');

function adminPass() {
  const lines = fs.readFileSync(path.join(REPO, 'projects/MTTQ/account.md'), 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const cells = line.split('|').map((s) => s.trim());
    if (cells[1] === '`admin`' && cells[3] === '`ADMIN_SUPER`') return cells[2].replace(/`/g, '');
  }
  return '';
}

function selfTest() {
  const bad = [];
  const mark = (status, evidence) => (status === 'PASS' && !evidence ? 'BLOCKED' : status);
  if (mark('PASS', '') !== 'BLOCKED') bad.push('PASS không bằng chứng phải thành BLOCKED');
  if (mark('PASS', 'shot.png') !== 'PASS') bad.push('PASS có bằng chứng phải giữ PASS');
  return bad;
}

function dataFile(name) {
  return path.join(HERE, 'testdata-20261211', name);
}

function rowOf(over = {}) {
  const r = { ...BASE_ROW, ...over };
  return KEYS.map((k) => r[k] ?? '');
}

function writeBook(dest, rows, opts = {}) {
  const wb = XLSX.utils.book_new();
  const header = opts.header || KEYS.map((_, i) => {
    const src = XLSX.readFile(dataFile('HoSo_Import_Valid_1row.xlsx'));
    return XLSX.utils.sheet_to_json(src.Sheets.HoSo_Import, { header: 1, defval: '' })[0][i];
  });
  const aoa = opts.noHeader ? rows : [opts.headerRow || header, ...rows];
  if (opts.prefixRows) aoa.unshift(...opts.prefixRows);
  const ws = XLSX.utils.aoa_to_sheet(aoa);
  if (opts.merges) ws['!merges'] = opts.merges;
  if (opts.hideCol != null) {
    ws['!cols'] = [];
    ws['!cols'][opts.hideCol] = { hidden: true };
  }
  if (opts.hideRow != null) {
    ws['!rows'] = [];
    ws['!rows'][opts.hideRow] = { hidden: true };
  }
  if (opts.formula) {
    const addr = opts.formula.addr;
    ws[addr] = { t: 'n', f: opts.formula.f };
  }
  if (opts.dateCell) {
    ws.I2 = { t: 'n', v: opts.dateCell, z: 'yyyy-mm-dd' };
  }
  if (opts.numberCell) {
    ws.C2 = { t: 'n', v: opts.numberCell };
  }
  XLSX.utils.book_append_sheet(wb, ws, opts.sheetName || 'HoSo_Import');
  if (opts.extraSheet) XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['Ghi chú'], ['QA-AUTOTEST']]), opts.extraSheet);
  if (opts.secondData) XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([header, ...rows]), 'HoSo_Import_2');
  XLSX.writeFile(wb, dest, opts.bookType ? { bookType: opts.bookType } : undefined);
  return dest;
}

let HEADER = null;
function headerRow() {
  if (HEADER) return HEADER;
  const src = XLSX.readFile(dataFile('HoSo_Import_Valid_1row.xlsx'));
  HEADER = XLSX.utils.sheet_to_json(src.Sheets.HoSo_Import, { header: 1, defval: '' })[0];
  return HEADER;
}

function writeBookFixed(dest, rows, opts = {}) {
  const wb = XLSX.utils.book_new();
  const header = headerRow();
  let aoa = opts.noHeader ? rows : [opts.headerRow || header, ...rows];
  if (opts.prefixRows) aoa = [...opts.prefixRows, ...aoa];
  const ws = XLSX.utils.aoa_to_sheet(aoa);
  if (opts.merges) ws['!merges'] = opts.merges;
  if (opts.hideCol != null) {
    ws['!cols'] = [];
    ws['!cols'][opts.hideCol] = { hidden: true };
  }
  if (opts.hideRow != null) {
    ws['!rows'] = [];
    ws['!rows'][opts.hideRow] = { hidden: true };
  }
  if (opts.formula) ws[opts.formula.addr] = { t: opts.formula.t || 'n', f: opts.formula.f, v: opts.formula.v };
  if (opts.errorCell) ws[opts.errorCell.addr] = { t: 'e', v: opts.errorCell.v, w: opts.errorCell.w };
  if (opts.dateCell) ws.I2 = { t: 'n', v: opts.dateCell, z: 'dd/mm/yyyy' };
  if (opts.numberCell != null) ws.C2 = { t: 'n', v: opts.numberCell };
  if (opts.numberI != null) ws.I2 = { t: 'n', v: opts.numberI };
  if (opts.extraCols) {
    for (let c = 21; c < 21 + opts.extraCols; c++) {
      const addr = XLSX.utils.encode_cell({ r: 0, c });
      ws[addr] = { t: 's', v: `Cột phụ ${c}` };
    }
    ws['!ref'] = XLSX.utils.encode_range({ s: { r: 0, c: 0 }, e: { r: Math.max(1, rows.length), c: 20 + opts.extraCols } });
  }
  XLSX.utils.book_append_sheet(wb, ws, opts.sheetName || 'HoSo_Import');
  if (opts.extraSheet) XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['Ghi chú'], ['QA-AUTOTEST']]), opts.extraSheet);
  if (opts.secondData) XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([header, ...rows]), opts.secondName || 'HoSo_Import_2');
  if (opts.hiddenSheet) {
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([header, rowOf()]), 'An');
    wb.Workbook = wb.Workbook || {};
    wb.Workbook.Sheets = wb.SheetNames.map((n) => ({ name: n, Hidden: n === 'HoSo_Import' ? 1 : 0 }));
  }
  XLSX.writeFile(wb, dest, opts.bookType ? { bookType: opts.bookType } : undefined);
  return dest;
}

function applyData(data) {
  const row = { ...BASE_ROW };
  const hits = [];
  const re = /(?:^|[\s;])([A-U])\s*=\s*/g;
  let m;
  while ((m = re.exec(data))) hits.push({ key: m[1], valueAt: m.index + m[0].length, at: m.index });
  hits.forEach((hit, i) => {
    let val = data.slice(hit.valueAt, i + 1 < hits.length ? hits[i + 1].at : data.length);
    if (i + 1 < hits.length) val = val.replace(/[;.]\s*$/, '');
    if (val.startsWith('"')) {
      const end = val.indexOf('"', 1);
      val = end > 0 ? val.slice(1, end) : val.slice(1);
    } else {
      val = val.replace(/\s+$/, '');
      if (val.includes(' ') && val.endsWith('.') && !val.startsWith('QA-AUTOTEST') && val.length < 80) val = val.slice(0, -1);
    }
    const cut = val.search(/\.\s+(Riêng|Cột|Với cột|L |Ô |Chèn)/);
    if (cut >= 0) val = val.slice(0, cut);
    if (/^trống[.,;]*$/.test(val)) val = '';
    if (i === hits.length - 1 && String(data).trim().endsWith('.') && val.endsWith('.') && val !== '.') val = val.slice(0, -1);
    row[hit.key] = val;
  });
  return row;
}

function lengthValue(tc) {
  const m = tc.title.match(/Đo độ dài (\d+) tại cột ([A-U])/);
  const emoji = /emoji/.test(tc.title);
  if (!m && !/10000/.test(tc.title)) return null;
  const n = m ? Number(m[1]) : 10000;
  const col = m ? m[2] : 'L';
  let value;
  if (emoji) {
    value = 'ă'.repeat(Math.min(128, n));
    while (value.length < n) value += '😀';
    value = value.slice(0, n);
  } else if ((col === 'B' || col === 'L') && n >= 'QA-AUTOTEST'.length) {
    value = 'QA-AUTOTEST' + 'ă'.repeat(Math.max(0, n - 'QA-AUTOTEST'.length));
  } else {
    value = 'ă'.repeat(n);
  }
  return { col, value, length: value.length, jsLength: value.length, codePoints: [...value].length };
}

function markedRow(tc, over = {}) {
  return rowOf({ L: `QA-AUTOTEST ${tc.id}`, ...over, L: over.L || `QA-AUTOTEST ${tc.id}` });
}

function writeRows(dest, rows, opts = {}) {
  return writeBookFixed(dest, rows, opts);
}

function writePadded(dest, bytes, tc) {
  const tmp = `${dest}.base.xlsx`;
  writeBookFixed(tmp, [markedRow(tc)]);
  const base = fs.readFileSync(tmp);
  if (base.length > bytes) {
    fs.unlinkSync(tmp);
    return { blocked: `File gốc ${base.length} byte đã lớn hơn mốc ${bytes}.` };
  }
  const fd = fs.openSync(dest, 'w');
  fs.writeSync(fd, base);
  let left = bytes - base.length;
  const chunk = Buffer.alloc(Math.min(Math.max(left, 1), 1024 * 1024));
  while (left > 0) {
    const n = Math.min(left, chunk.length);
    fs.writeSync(fd, chunk, 0, n);
    left -= n;
  }
  fs.closeSync(fd);
  fs.unlinkSync(tmp);
  return { file: dest, measured: { bytes: fs.statSync(dest).size, target: bytes }, note: 'Đã đệm file hợp lệ đến đúng số byte cần đo. Phần đệm nằm sau nội dung workbook.' };
}

function prepareW2(tc) {
  const dest = path.join(OUT, 'files', `${tc.id}.xlsx`);
  const title = tc.title || '';
  if (title === 'File xlsx bị cắt cụt') {
    const buf = fs.readFileSync(dataFile('HoSo_Import_Valid_1row.xlsx'));
    fs.writeFileSync(dest, buf.subarray(0, Math.max(20, buf.length - 20)));
    return { file: dest, note: 'Đã bỏ 20 byte cuối của workbook hợp lệ.' };
  }
  if (title === 'Xóa một cột không bắt buộc') {
    const header = headerRow().filter((_, i) => i !== 7);
    const row = markedRow(tc).filter((_, i) => i !== 7);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([header, row]), 'HoSo_Import');
    XLSX.writeFile(wb, dest);
    return { file: dest, note: 'Đã xóa cột H «Ghi chú nguồn».' };
  }
  if (title === 'Header có khoảng trắng thừa ở cuối') {
    const header = headerRow().map((h, i) => (i === 11 ? `${h} ` : h));
    return { file: writeBookFixed(dest, [markedRow(tc)], { headerRow: header }), note: 'Header L có thêm một dấu cách ở cuối.' };
  }
  if (title === 'Header khác hoa thường') {
    const header = headerRow().map((h, i) => (i === 6 ? 'NGUỒN HỒ SƠ *' : h));
    return { file: writeBookFixed(dest, [markedRow(tc)], { headerRow: header }) };
  }
  if (title === 'Header chứa zero-width space') {
    const header = headerRow().map((h, i) => (i === 10 ? `${h}\u200b` : h));
    return { file: writeBookFixed(dest, [markedRow(tc)], { headerRow: header }), note: 'Đã chèn U+200B vào cuối header K.' };
  }
  if (title === 'Header sai chính tả một ký tự') {
    const header = headerRow().map((h, i) => (i === 18 ? 'Tình trạng importt  *' : h));
    return { file: writeBookFixed(dest, [markedRow(tc)], { headerRow: header }) };
  }
  if (title === 'Hai cột cùng tên header') {
    const header = [...headerRow()];
    header[12] = 'Đề xuất';
    header[13] = 'Đề xuất';
    return { file: writeBookFixed(dest, [markedRow(tc)], { headerRow: header }) };
  }
  if (title === 'Có dòng ghi chú phía trên header') {
    return { file: writeBookFixed(dest, [markedRow(tc)], { prefixRows: [['Mẫu nhập hồ sơ'], headerRow()] }), note: 'Dòng 1 là ghi chú, dòng 2 là header, dòng 3 là dữ liệu.' };
  }
  if (title === 'Sheet very hidden có dữ liệu') {
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([headerRow(), markedRow(tc)]), 'HoSo_Import');
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([headerRow(), markedRow(tc, { B: 'QA-AUTOTEST Very hidden', L: `QA-AUTOTEST ${tc.id} very hidden` })]), 'RatAn');
    wb.Workbook = { Sheets: [{ name: 'HoSo_Import', Hidden: 0 }, { name: 'RatAn', Hidden: 2 }] };
    XLSX.writeFile(wb, dest);
    return { file: dest, note: 'Sheet phụ RatAn được ghi ở trạng thái veryHidden.' };
  }
  if (title === 'Lọc bớt dòng rồi lưu file') {
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet([
      headerRow(),
      markedRow(tc),
      markedRow(tc, { B: 'QA-AUTOTEST Dòng bị lọc', L: `QA-AUTOTEST ${tc.id} Nội dung dòng bị lọc` }),
    ]);
    ws['!autofilter'] = { ref: 'A1:U3' };
    ws['!rows'] = [];
    ws['!rows'][2] = { hidden: true };
    XLSX.utils.book_append_sheet(wb, ws, 'HoSo_Import');
    XLSX.writeFile(wb, dest);
    return { file: dest, note: 'Dòng 3 bị ẩn và vùng A1:U3 có AutoFilter.' };
  }
  if (title === 'Sắp xếp lại dữ liệu trước khi lưu') {
    return {
      file: writeRows(dest, [
        markedRow(tc, { A: '2', B: 'QA-AUTOTEST Trần Thị B', L: `QA-AUTOTEST ${tc.id} Nội dung dòng B` }),
        markedRow(tc, { A: '1', B: 'QA-AUTOTEST Nguyễn Văn A', L: `QA-AUTOTEST ${tc.id} Nội dung dòng A` }),
      ]),
    };
  }
  if (title === 'Freeze pane không đổi dữ liệu') {
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet([headerRow(), markedRow(tc)]);
    ws['!views'] = [{ state: 'frozen', ySplit: 1 }];
    XLSX.utils.book_append_sheet(wb, ws, 'HoSo_Import');
    XLSX.writeFile(wb, dest);
    return { file: dest, note: 'Đã đóng băng dòng 1 nếu thư viện giữ thuộc tính này.' };
  }
  if (title === 'Group dòng dữ liệu') {
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet([headerRow(), markedRow(tc)]);
    ws['!rows'] = [];
    ws['!rows'][1] = { level: 1 };
    XLSX.utils.book_append_sheet(wb, ws, 'HoSo_Import');
    XLSX.writeFile(wb, dest);
    return { file: dest, note: 'Dòng 2 được ghi với mức group 1 nếu thư viện giữ thuộc tính này.' };
  }
  if (title === 'Vùng dữ liệu chuyển thành Excel Table') {
    return { blocked: 'Chưa dựng được Excel Table trong file bằng thư viện đang dùng, nên chưa tải file khác với mô tả case.' };
  }
  if (title === 'Import nguyên cấu trúc sheet TinhHuong_Mau') {
    const tpl = XLSX.readFile(path.join(HERE, '_live', 'mau-import-uat-20261211.xlsx'));
    const rows = XLSX.utils.sheet_to_json(tpl.Sheets.TinhHuong_Mau, { header: 1, defval: '' });
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(rows.slice(0, 6)), 'HoSo_Import');
    XLSX.writeFile(wb, dest);
    return { file: dest, note: 'Đã chép header và tối đa 5 dòng mẫu của TinhHuong_Mau sang sheet HoSo_Import.' };
  }
  if (title === 'Dòng trống xen kẽ P2.4') {
    const rows = [markedRow(tc)];
    for (let i = 0; i < 500; i++) rows.push(KEYS.map(() => ''));
    rows.push(markedRow(tc, { B: 'QA-AUTOTEST Dòng 503', L: `QA-AUTOTEST ${tc.id} Nội dung dòng 503` }));
    return { file: writeRows(dest, rows) };
  }
  if (title === 'Dòng trống xen kẽ P2.7') {
    const partial = KEYS.map(() => '');
    partial[1] = 'QA-AUTOTEST Dòng một phần';
    return { file: writeRows(dest, [markedRow(tc), partial, markedRow(tc, { B: 'QA-AUTOTEST Dòng 4', L: `QA-AUTOTEST ${tc.id} Nội dung dòng 4` })]) };
  }
  if (title === 'Dòng trống xen kẽ P2.8') {
    return { file: writeRows(dest, [markedRow(tc, { A: '' })]) };
  }
  if (title === 'Dòng trống xen kẽ P2.9') {
    const rows = [markedRow(tc), KEYS.map(() => '')];
    for (let i = 4; i <= 10; i++) rows.push(markedRow(tc, { B: `QA-AUTOTEST Dòng ${i}`, L: `QA-AUTOTEST ${tc.id} Nội dung dòng ${i}` }));
    rows.push(KEYS.map(() => ''));
    rows.push(markedRow(tc, { B: 'QA-AUTOTEST Dòng 12', L: `QA-AUTOTEST ${tc.id} Nội dung dòng 12` }));
    return { file: writeRows(dest, rows) };
  }
  if (title === 'Dòng đúng và dòng sai xen kẽ') {
    return {
      file: writeRows(dest, [
        markedRow(tc),
        markedRow(tc, { F: '', L: `QA-AUTOTEST ${tc.id} Dòng lỗi 3` }),
        markedRow(tc, { L: `QA-AUTOTEST ${tc.id} Dòng 4` }),
        markedRow(tc, { K: '', L: `QA-AUTOTEST ${tc.id} Dòng lỗi 5` }),
        markedRow(tc, { L: `QA-AUTOTEST ${tc.id} Dòng 6` }),
      ]),
    };
  }
  if (title === 'Dòng chỉ có STT') {
    const row = KEYS.map(() => '');
    row[0] = '1';
    return { file: writeRows(dest, [row]) };
  }
  if (title === 'Dòng chỉ có khoảng trắng') {
    return { file: writeRows(dest, [KEYS.map(() => '   ')]) };
  }
  if (title === 'Dòng chỉ có Tab và xuống dòng') {
    const row = markedRow(tc);
    for (const i of [5, 6, 8, 10, 11, 18]) row[i] = i % 2 ? '\t' : '\n';
    return { file: writeRows(dest, [row]) };
  }
  if (title === 'Dòng chỉ có định dạng') {
    const rows = [markedRow(tc)];
    for (let i = 0; i < 28; i++) rows.push(KEYS.map(() => ''));
    return { file: writeRows(dest, rows), note: 'Dòng 3 đến 30 để trống. Màu và viền không được ghi bằng thư viện đang dùng.' };
  }
  if (title === 'Chỉ có dữ liệu trên sheet tình huống mẫu') {
    const tpl = XLSX.readFile(path.join(HERE, '_live', 'mau-import-uat-20261211.xlsx'));
    const sample = XLSX.utils.sheet_to_json(tpl.Sheets.TinhHuong_Mau, { header: 1, defval: '' });
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([headerRow()]), 'HoSo_Import');
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(sample), 'TinhHuong_Mau');
    XLSX.writeFile(wb, dest);
    return { file: dest };
  }
  if (title === 'Ô công thức tính ra giá trị') {
    return { file: writeBookFixed(dest, [markedRow(tc)], { formula: { addr: 'A2', f: '1+1', v: 2, t: 'n' } }) };
  }
  if (title === 'Công thức vòng') {
    return { file: writeBookFixed(dest, [markedRow(tc)], { formula: { addr: 'B2', f: 'B2', t: 's', v: 'QA-AUTOTEST Nguyễn Văn A' } }) };
  }
  if (title === 'File khoảng 1 MB') return writePadded(dest, 1024 * 1024, tc);
  if (title === 'File khoảng 100 MB') return writePadded(dest, 100 * 1024 * 1024, tc);
  if (title === 'Dung lượng nhỏ hơn 1 byte so với mốc 200 MB theo MiB') return writePadded(dest, 209715199, tc);
  if (title === 'Dung lượng đúng mốc so với mốc 200 MB theo MiB') return writePadded(dest, 209715200, tc);
  if (title === 'Dung lượng lớn hơn 1 byte so với mốc 200 MB theo MiB') return writePadded(dest, 209715201, tc);
  if (title === 'Dung lượng nhỏ hơn 1 byte so với mốc 200 MB theo byte thập phân') return writePadded(dest, 199999999, tc);
  if (title === 'Dung lượng đúng mốc so với mốc 200 MB theo byte thập phân') return writePadded(dest, 200000000, tc);
  if (title === 'Dung lượng lớn hơn 1 byte so với mốc 200 MB theo byte thập phân') return writePadded(dest, 200000001, tc);
  if (title === 'Tên file có ký tự đặc biệt') {
    const names = ['QA-AUTOTEST-file#1.xlsx', 'QA-AUTOTEST-file%1.xlsx', 'QA-AUTOTEST-file&1.xlsx', 'QA-AUTOTEST file 1.xlsx'];
    const files = names.map((name, i) => {
      const p = path.join(OUT, 'files', name);
      writeBookFixed(p, [markedRow(tc, { L: `QA-AUTOTEST ${tc.id} tên ${i + 1}` })]);
      return p;
    });
    return { file: files[0], files, note: 'Lần lượt tải các tên chứa #, %, & và khoảng trắng.' };
  }
  if (title === 'Upload lại file trùng tên') {
    const dir1 = path.join(OUT, 'files', `${tc.id}-lan1`);
    const dir2 = path.join(OUT, 'files', `${tc.id}-lan2`);
    fs.mkdirSync(dir1, { recursive: true });
    fs.mkdirSync(dir2, { recursive: true });
    const a = path.join(dir1, 'QA-AUTOTEST-trung-ten.xlsx');
    const b = path.join(dir2, 'QA-AUTOTEST-trung-ten.xlsx');
    writeBookFixed(a, [markedRow(tc, { L: `QA-AUTOTEST ${tc.id} Nội dung lần một` })]);
    writeBookFixed(b, [markedRow(tc, { L: `QA-AUTOTEST ${tc.id} Nội dung lần hai` })]);
    return { file: a, twiceFiles: [a, b] };
  }
  if (title === 'File chỉ bảo vệ sheet') return { protectSheet: true };
  if (/^STT /.test(title)) {
    const a3 = title === 'STT trùng' ? '1'
      : title === 'STT chữ' ? 'a'
      : title === 'STT số 0' ? '0'
      : title === 'STT số âm' ? '-1'
      : title === 'STT rỗng' ? ''
      : title === 'STT thập phân' ? '1.5'
      : null;
    if (a3 !== null) {
      return {
        file: writeRows(dest, [
          markedRow(tc, { A: '1', L: `QA-AUTOTEST ${tc.id} STT dòng 2` }),
          markedRow(tc, { A: a3, L: `QA-AUTOTEST ${tc.id} STT dòng 3` }),
        ]),
        note: 'Hai dòng với STT theo mô tả case.',
      };
    }
  }
  return null;
}

function isoLocal(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function prepareW5(tc) {
  const title = tc.title || '';
  const dest = path.join(OUT, 'files', `${tc.id}.xlsx`);
  const row = applyData(tc.data || '');
  row.L = `QA-AUTOTEST ${tc.id}`;
  const opts = {};
  const setI = (value) => { row.I = value; };
  if (title === 'Ngày dạng text YYYY-MM-DD') setI('2026-04-10');
  else if (title === 'Ngày dạng số 46000') opts.numberI = 46000;
  else if (title === 'Ngày tiếp nhận sau ngày máy chủ') {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    setI(isoLocal(d));
  } else if (title === 'Ngày tiếp nhận đúng ngày máy chủ') setI(isoLocal(new Date()));
  else if (title === 'Ngày tiếp nhận trước ngày máy chủ một ngày') {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    setI(isoLocal(d));
  } else if (title === 'Ngày không tồn tại 30/02/2026') setI('30/02/2026');
  else if (title === 'Ngày không tồn tại 29/02/2025') setI('29/02/2025');
  else if (title === 'Ngày không tồn tại 00/00/0000') setI('00/00/0000');
  else if (title === 'Ngày không tồn tại 2026-13-45') setI('2026-13-45');
  else if (title === 'Ngày tiếp nhận -1') setI('-1');
  else if (title === 'Ngày tiếp nhận 0') setI('0');
  else if (title === 'Ngày tiếp nhận 1/1/1900') setI('1/1/1900');
  else if (title === 'Ngày tiếp nhận 1899-12-31') setI('1899-12-31');
  else if (title === 'Ngày tiếp nhận 9999-12-31') setI('9999-12-31');
  else if (title === 'Ngày tiếp nhận 10/04/26') setI('10/04/26');
  else if (title === 'Ngày tiếp nhận 10-04-2026') setI('10-04-2026');
  else if (title === 'Ngày tiếp nhận April 10') setI('April 10');
  else if (title === 'Ngày tiếp nhận hôm nay') setI('hôm nay');
  else if (title === 'Ngày nộp nhỏ hơn ngày tiếp nhận') { row.S = 'Đã giải quyết tại xã/phường'; row.I = '2026-05-10'; row.N = 'Nội dung kết quả'; row.O = 'QĐ số 12/2026'; row.P = '2026-04-10'; row.T = row.T || ''; }
  else if (title === 'Ngày nộp bằng ngày tiếp nhận') { row.S = 'Đã giải quyết tại xã/phường'; row.I = '2026-05-10'; row.N = 'Nội dung kết quả'; row.O = 'QĐ số 12/2026'; row.P = '2026-05-10'; }
  else if (title === 'Ngày nộp sau ngày tiếp nhận một ngày') { row.S = 'Đã giải quyết tại xã/phường'; row.I = '2026-05-10'; row.N = 'Nội dung kết quả'; row.O = 'QĐ số 12/2026'; row.P = '2026-05-11'; }
  else if (title === 'Ngày nộp ở tương lai') { row.S = 'Đã giải quyết tại xã/phường'; row.I = '2026-04-10'; row.N = 'Nội dung kết quả'; row.O = 'QĐ số 12/2026'; row.P = '2026-12-31'; }
  else if (title === 'Ngày tiếp nhận kèm giờ 00:00') setI('2026-04-10 00:00');
  else if (title === 'Ngày tiếp nhận kèm giờ 00:30') setI('2026-04-10 00:30');
  else if (title === 'Ngày tiếp nhận kèm giờ 23:30') setI('2026-04-10 23:30');
  else if (title === 'Ngày tiếp nhận kèm giờ 23:59:59') setI('2026-04-10 23:59:59');
  else if (title === 'Ngày serial có phần thập phân') opts.numberI = 46122 + (30 / (24 * 60));
  else if (title === 'Có ngày nộp nhưng ngày tiếp nhận trống') { row.I = ''; row.P = '2026-05-10'; }
  else if (title === 'Có ngày nộp nhưng không có nội dung trả lời') { row.P = '2026-05-10'; row.N = ''; }
  else return null;
  if (String(row.U || '').startsWith('trống')) row.U = '';
  writeBookFixed(dest, [KEYS.map((k) => row[k] ?? '')], opts);
  return { file: dest, note: 'Giá trị ngày được đặt đúng mô tả case, không giữ dấu chấm cuối câu.', row: { I: row.I, P: row.P, S: row.S, N: row.N } };
}

function prepare(tc, mapped) {
  const special = prepareW2(tc) || prepareW5(tc);
  if (special) return special;
  if ((tc.title || '') === 'Giá trị giả thêm vào sheet DanhMuc') {
    const dest = path.join(OUT, 'files', `${tc.id}.xlsx`);
    const template = XLSX.readFile(path.join(HERE, '_live', 'mau-import-uat-20261211.xlsx'));
    const catalog = XLSX.utils.sheet_to_json(template.Sheets.DanhMuc, { header: 1, defval: '' });
    catalog.push(['QA-AUTOTEST Lĩnh vực giả']);
    const wb = XLSX.utils.book_new();
    const row = { ...BASE_ROW, K: 'QA-AUTOTEST Lĩnh vực giả', L: 'QA-AUTOTEST Danh mục giả' };
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([headerRow(), KEYS.map((k) => row[k] ?? '')]), 'HoSo_Import');
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(catalog), 'DanhMuc');
    XLSX.writeFile(wb, dest);
    return { file: dest, note: 'Đã thêm «QA-AUTOTEST Lĩnh vực giả» vào sheet DanhMuc và dùng giá trị đó ở cột K.' };
  }
  const destBase = path.join(OUT, 'files', tc.id);
  const title = tc.title || '';
  const data = tc.data || '';
  if (/Không cần file|Không chọn file|Quan sát chữ/.test(data)) return { skipUpload: true, reason: 'case không cần file' };

  if (mapped === 'HoSo_Import_Valid_1row.xlsx' || !mapped) {
    if (/Từ chối file \.xls$/.test(title) || /file \.xls$/.test(title)) {
      const dest = destBase + '.xls';
      writeBookFixed(dest, [rowOf()], { bookType: 'biff8' });
      return { file: dest, note: 'Workbook Excel 97-2003' };
    }
    if (title.includes('.csv')) return { file: dataFile('QA-AUTOTEST-import.csv') };
    if (title.includes('.txt')) return { file: dataFile('QA-AUTOTEST-import.txt') };
    if (title.includes('.xlsm')) {
      const dest = destBase + '.xlsm';
      fs.copyFileSync(dataFile('HoSo_Import_Valid_1row.xlsx'), dest);
      return { file: dest, note: 'Đổi đuôi từ workbook xlsx; không nhúng macro.' };
    }
    if (title.includes('.xlsb')) {
      const dest = destBase + '.xlsb';
      fs.copyFileSync(dataFile('HoSo_Import_Valid_1row.xlsx'), dest);
      return { file: dest, note: 'Đổi đuôi từ workbook xlsx sang .xlsb.' };
    }
    if (title.includes('.ods')) {
      const dest = destBase + '.ods';
      writeBookFixed(dest, [rowOf()], { bookType: 'ods' });
      return { file: dest };
    }
    if (title.includes('.tsv')) {
      const dest = destBase + '.tsv';
      fs.writeFileSync(dest, 'STT\tTên người kiến nghị\n1\tQA-AUTOTEST Nguyễn Văn A\n');
      return { file: dest };
    }
    if (title.includes('.pdf')) {
      const dest = destBase + '.pdf';
      fs.writeFileSync(dest, '%PDF-1.1\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF\n');
      return { file: dest };
    }
    if (title.includes('.docx')) {
      const dest = destBase + '.docx';
      fs.writeFileSync(dest, Buffer.from('PK\u0003\u0004QA-AUTOTEST-docx'));
      return { file: dest };
    }
    if (title.includes('.zip') && !title.includes('đổi đuôi')) {
      const dest = destBase + '.zip';
      fs.writeFileSync(dest, Buffer.from('PK\u0003\u0004QA-AUTOTEST-zip'));
      return { file: dest };
    }
    if (title.includes('.exe')) {
      const dest = destBase + '.xlsx';
      fs.writeFileSync(dest, Buffer.from('MZQA-AUTOTEST-not-excel'));
      return { file: dest };
    }
    if (title.includes('cắt cụt')) {
      const dest = destBase + '.xlsx';
      const buf = fs.readFileSync(dataFile('HoSo_Import_Valid_1row.xlsx'));
      fs.writeFileSync(dest, buf.subarray(0, Math.max(20, Math.floor(buf.length / 3))));
      return { file: dest };
    }
    if (title.includes('zip đổi đuôi') || title.includes('File zip')) return { file: dataFile('QA-AUTOTEST-zip.xlsx') };
    if (title.includes('mật khẩu')) return { blocked: 'Chưa tạo được file xlsx có mật khẩu mở bằng thư viện hiện có.' };
    if (title.includes('bảo vệ sheet')) return { blocked: 'Chưa tạo được file chỉ bảo vệ sheet bằng thư viện hiện có.' };
    if (title.includes('không có sheet dữ liệu') || title.includes('Workbook không có sheet')) {
      const dest = destBase + '.xlsx';
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['Ghi chú'], ['QA-AUTOTEST']]), 'Khac');
      XLSX.writeFile(wb, dest);
      return { file: dest };
    }
    if (title.includes('Đổi tên sheet') || title.includes('Đổi tên sheet HoSo_Import')) {
      return { file: writeBookFixed(destBase + '.xlsx', [rowOf()], { sheetName: 'DuLieu' }) };
    }
    if (title.includes('Thiếu sheet DanhMuc')) return { file: writeBookFixed(destBase + '.xlsx', [rowOf()]) };
    if (title.includes('thứ tự sheet')) {
      const dest = destBase + '.xlsx';
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['x']]), 'DanhMuc');
      XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([headerRow(), rowOf()]), 'HoSo_Import');
      XLSX.writeFile(wb, dest);
      return { file: dest };
    }
    if (title.includes('Hai sheet cùng cấu trúc')) return { file: writeBookFixed(destBase + '.xlsx', [rowOf()], { secondData: true }) };
    if (title.includes('Thừa một sheet')) return { file: writeBookFixed(destBase + '.xlsx', [rowOf()], { extraSheet: 'SheetLa' }) };
    if (title.includes('Xóa cột bắt buộc F') || title.includes('thiếu cột đối tượng') || title.includes('Mẫu cũ thiếu cột')) {
      const dest = destBase + '.xlsx';
      const header = headerRow().filter((_, i) => i !== 5);
      const row = rowOf().filter((_, i) => i !== 5);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([header, row]), 'HoSo_Import');
      XLSX.writeFile(wb, dest);
      return { file: dest };
    }
    if (title.includes('Xóa một cột không bắt buộc')) {
      const dest = destBase + '.xlsx';
      const header = headerRow().filter((_, i) => i !== 1);
      const row = rowOf().filter((_, i) => i !== 1);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([header, row]), 'HoSo_Import');
      XLSX.writeFile(wb, dest);
      return { file: dest, note: 'Đã xóa cột B không bắt buộc.' };
    }
    if (title.includes('Thêm cột lạ ở cuối')) return { file: writeBookFixed(destBase + '.xlsx', [rowOf()], { extraCols: 1 }) };
    if (title.includes('Thêm cột lạ ở đầu')) {
      const dest = destBase + '.xlsx';
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['Cột lạ', ...headerRow()], ['QA-AUTOTEST', ...rowOf()]]), 'HoSo_Import');
      XLSX.writeFile(wb, dest);
      return { file: dest };
    }
    if (title.includes('Đảo cột A và cột B')) {
      const dest = destBase + '.xlsx';
      const header = [...headerRow()];
      const row = rowOf();
      [header[0], header[1]] = [header[1], header[0]];
      [row[0], row[1]] = [row[1], row[0]];
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([header, row]), 'HoSo_Import');
      XLSX.writeFile(wb, dest);
      return { file: dest };
    }
    if (title.includes('Đảo ngược toàn bộ')) {
      const dest = destBase + '.xlsx';
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([[...headerRow()].reverse(), [...rowOf()].reverse()]), 'HoSo_Import');
      XLSX.writeFile(wb, dest);
      return { file: dest };
    }
    if (title.includes('một dấu cách trước dấu sao')) return { file: dataFile('HoSo_Import_HeaderOneSpace.xlsx') };
    if (title.includes('mất dấu sao')) {
      const header = headerRow().map((h) => String(h).replace(' *', '').replace('*', ''));
      return { file: writeBookFixed(destBase + '.xlsx', [rowOf()], { headerRow: header }) };
    }
    if (title.includes('mất dấu tiếng Việt') || title.includes('Header sai')) return { file: dataFile('HoSo_Import_WrongHeader.xlsx') };
    if (title.includes('khoảng trắng thừa ở cuối')) {
      const header = headerRow().map((h, i) => (i === 1 ? `${h} ` : h));
      return { file: writeBookFixed(destBase + '.xlsx', [rowOf()], { headerRow: header }) };
    }
    if (title.includes('khác hoa thường')) {
      const header = headerRow().map((h) => String(h).toUpperCase());
      return { file: writeBookFixed(destBase + '.xlsx', [rowOf()], { headerRow: header }) };
    }
    if (title.includes('Header chứa zero-width')) {
      const header = headerRow().map((h, i) => (i === 5 ? `${h}\u200b` : h));
      return { file: writeBookFixed(destBase + '.xlsx', [rowOf()], { headerRow: header }) };
    }
    if (title.includes('NBSP') && title.includes('Header')) {
      const header = headerRow().map((h, i) => (i === 5 ? String(h).replace(' ', '\u00a0') : h));
      return { file: writeBookFixed(destBase + '.xlsx', [rowOf()], { headerRow: header }) };
    }
    if (title.includes('sai chính tả')) {
      const header = headerRow().map((h, i) => (i === 1 ? 'Tên người kiến nghịy' : h));
      return { file: writeBookFixed(destBase + '.xlsx', [rowOf()], { headerRow: header }) };
    }
    if (title.includes('Hai cột cùng tên')) {
      const header = [...headerRow()];
      header[2] = header[1];
      return { file: writeBookFixed(destBase + '.xlsx', [rowOf()], { headerRow: header }) };
    }
    if (title.includes('Header nằm ở dòng 2')) return { file: writeBookFixed(destBase + '.xlsx', [rowOf()], { prefixRows: [['Ghi chú QA-AUTOTEST']] }) };
    if (title.includes('ghi chú phía trên header')) return { file: writeBookFixed(destBase + '.xlsx', [rowOf()], { prefixRows: [['Ghi chú phía trên']] }) };
    if (title.includes('Merge ô header')) return { file: writeBookFixed(destBase + '.xlsx', [rowOf()], { merges: [{ s: { r: 0, c: 0 }, e: { r: 0, c: 1 } }] }) };
    if (title.includes('Merge ô dữ liệu')) return { file: writeBookFixed(destBase + '.xlsx', [rowOf()], { merges: [{ s: { r: 1, c: 1 }, e: { r: 1, c: 2 } }] }) };
    if (title.includes('Ẩn cột')) return { file: writeBookFixed(destBase + '.xlsx', [rowOf()], { hideCol: 1 }) };
    if (title.includes('Ẩn dòng')) return { file: writeBookFixed(destBase + '.xlsx', [rowOf()], { hideRow: 1 }) };
    if (title.includes('Ẩn sheet')) return { file: writeBookFixed(destBase + '.xlsx', [rowOf()], { hiddenSheet: true }) };
    if (title.includes('very hidden')) return { file: writeBookFixed(destBase + '.xlsx', [rowOf()], { extraSheet: 'RatAn' }), note: 'Có sheet phụ; veryHidden không được thư viện ghi riêng.' };
    if (title.includes('Lọc bớt') || title.includes('Sắp xếp lại') || title.includes('Freeze') || title.includes('Group dòng') || title.includes('Excel Table') || title.includes('Xóa data validation') || title.includes('Xóa named range') || title.includes('Đổi tên sheet DanhMuc')) {
      return { file: writeBookFixed(destBase + '.xlsx', [rowOf({ L: `QA-AUTOTEST ${tc.id}` })]), note: 'File dòng hợp lệ; thuộc tính trình bày không làm đổi giá trị ô.' };
    }
    if (title.includes('không theo mẫu')) return { file: writeBookFixed(destBase + '.xlsx', [rowOf()], { headerRow: headerRow().map((h, i) => `Cot${i + 1}`) }) };
    if (title.includes('TinhHuong_Mau') || title.includes('tình huống mẫu')) {
      const dest = destBase + '.xlsx';
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['Tình huống'], ['QA-AUTOTEST']]), 'TinhHuong_Mau');
      XLSX.writeFile(wb, dest);
      return { file: dest };
    }
    if (title.includes('Chỉ có dữ liệu trên sheet tình huống')) {
      const dest = destBase + '.xlsx';
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([headerRow()]), 'HoSo_Import');
      XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([headerRow(), rowOf()]), 'TinhHuong_Mau');
      XLSX.writeFile(wb, dest);
      return { file: dest };
    }
    if (title.includes('bắt đầu từ dòng 3')) return { file: writeBookFixed(destBase + '.xlsx', [KEYS.map(() => ''), rowOf()]) };
    if (title.includes('công thức tính') || title.includes('Ô công thức tính')) return { file: writeBookFixed(destBase + '.xlsx', [rowOf()], { formula: { addr: 'L2', f: '1+1' } }) };
    if (title.includes('TODAY')) return { file: writeBookFixed(destBase + '.xlsx', [rowOf()], { formula: { addr: 'I2', f: 'TODAY()' } }) };
    if (title.includes('#DIV/0!')) return { file: writeBookFixed(destBase + '.xlsx', [rowOf()], { errorCell: { addr: 'L2', v: 0x07, w: '#DIV/0!' } }) };
    if (title.includes('#N/A')) return { file: writeBookFixed(destBase + '.xlsx', [rowOf()], { errorCell: { addr: 'L2', v: 0x2a, w: '#N/A' } }) };
    if (title.includes('#REF!')) return { file: writeBookFixed(destBase + '.xlsx', [rowOf()], { errorCell: { addr: 'L2', v: 0x17, w: '#REF!' } }) };
    if (title.includes('#VALUE!')) return { file: writeBookFixed(destBase + '.xlsx', [rowOf()], { errorCell: { addr: 'L2', v: 0x0f, w: '#VALUE!' } }) };
    if (title.includes('#NAME?')) return { file: writeBookFixed(destBase + '.xlsx', [rowOf()], { errorCell: { addr: 'L2', v: 0x1d, w: '#NAME?' } }) };
    if (title.includes('tham chiếu file ngoài')) return { file: writeBookFixed(destBase + '.xlsx', [rowOf()], { formula: { addr: 'L2', f: '[Other.xlsx]Sheet1!A1' } }) };
    if (title.includes('Công thức vòng')) return { file: writeBookFixed(destBase + '.xlsx', [rowOf()], { formula: { addr: 'L2', f: 'L2' } }) };
    if (title.includes('khoảng 1 MB') || title.includes('khoảng 100 MB') || title.includes('200 MB')) {
      return { blocked: 'File dung lượng lớn được tạo khi chạy case dung lượng, chưa dựng trong lượt cấu trúc này.', sizeCase: true };
    }
    if (title.includes('22 cột')) return { file: writeBookFixed(destBase + '.xlsx', [rowOf()], { extraCols: 1 }) };
    if (title.includes('257 cột')) return { file: writeBookFixed(destBase + '.xlsx', [rowOf()], { extraCols: 236 }) };
    if (title.includes('16384 cột')) return { blocked: 'File 16384 cột chưa dựng vì kích thước vùng cột vượt phạm vi ghi an toàn của lượt này.' };
    if (title.includes('Tên file có dấu')) {
      const dest = path.join(OUT, 'files', 'QA-AUTOTEST-hồ sơ.xlsx');
      fs.copyFileSync(dataFile('HoSo_Import_Valid_1row.xlsx'), dest);
      return { file: dest };
    }
    if (title.includes('ký tự đặc biệt')) {
      const dest = path.join(OUT, 'files', 'QA-AUTOTEST-file#1.xlsx');
      fs.copyFileSync(dataFile('HoSo_Import_Valid_1row.xlsx'), dest);
      return { file: dest };
    }
    if (title.includes('không có đuôi')) {
      const dest = path.join(OUT, 'files', 'QA-AUTOTEST-khong-duoi');
      fs.copyFileSync(dataFile('HoSo_Import_Valid_1row.xlsx'), dest);
      return { file: dest };
    }
    if (title.includes('rất dài')) {
      const dest = path.join(OUT, 'files', `QA-AUTOTEST-${'a'.repeat(120)}.xlsx`);
      fs.copyFileSync(dataFile('HoSo_Import_Valid_1row.xlsx'), dest);
      return { file: dest };
    }
    if (title.includes('emoji') && title.includes('Tên file')) {
      const dest = path.join(OUT, 'files', 'QA-AUTOTEST-😀.xlsx');
      fs.copyFileSync(dataFile('HoSo_Import_Valid_1row.xlsx'), dest);
      return { file: dest };
    }
    if (title.includes('Upload lại file trùng tên')) return { file: writeBookFixed(destBase + '.xlsx', [rowOf({ L: `QA-AUTOTEST ${tc.id}` })]), twice: true };

    const len = lengthValue(tc);
    const row = applyData(data);
    if (len) row[len.col] = len.value;
    if (title === 'Đo nội dung kiến nghị dài 10000 ký tự') row.L = 'QA-AUTOTEST' + 'ă'.repeat(10000 - 'QA-AUTOTEST'.length);
    if (title === 'Nội dung có xuống dòng trong ô') row.L = 'QA-AUTOTEST dòng một\nQA-AUTOTEST dòng hai';
    const formulaText = title.match(/^Nội dung bắt đầu bằng ký tự công thức: (.+)$/);
    if (formulaText) {
      row.L = formulaText[1];
      row.U = '';
    }
    if (title === 'Ô có ghi chú') row.L = `QA-AUTOTEST ${tc.id}`;
    if (title === 'Nội dung có zero-width space') row.L = 'QA-AUTOTEST Nội dung có ký tự\u200b ở giữa';
    if (title === 'Kiểu ô lệch tại cột M') row.M = false;
    if (title === 'Ô có hyperlink') row.B = 'QA-AUTOTEST Nguyễn Văn A';
    if (title === 'Ảnh đè lên ô dữ liệu') row.L = `QA-AUTOTEST ${tc.id}`;
    if (title.includes('chỉ có Tab')) {
      const col = (title.match(/Cột ([A-U])/) || [])[1];
      if (col) row[col] = '\t';
    }
    if (title.includes('chỉ có xuống dòng')) {
      const col = (title.match(/Cột ([A-U])/) || [])[1];
      if (col) row[col] = '\n';
    }
    if (title.includes('chỉ có NBSP')) {
      const col = (title.match(/Cột ([A-U])/) || [])[1];
      if (col) row[col] = '\u00a0';
    }
    if (title.includes('chỉ có dấu cách') && title.startsWith('Cột')) {
      const col = (title.match(/Cột ([A-U])/) || [])[1];
      if (col) row[col] = '   ';
    }
    const literalL = title.match(/^Cột L chứa (.+)$/);
    if (literalL) row.L = literalL[1];
    else if (!len && !formulaText && !String(row.L || '').includes('QA-AUTOTEST') && row.L && String(row.L).trim()) row.L = `QA-AUTOTEST ${row.L}`.slice(0, 32000);
    if (!row.L) row.L = row.L;
    if (String(row.U || '').startsWith('trống')) row.U = '';
    const opts = {};
    if (/ô Date|kiểu Date/.test(data)) opts.dateCell = 46122;
    if (/ô Number/.test(data)) opts.numberCell = 912345678;
    if (/công thức thật|Ô công thức/.test(title)) opts.formula = { addr: 'L2', f: '1+1' };
    const dest = writeBookFixed(destBase + '.xlsx', [KEYS.map((k) => row[k] ?? '')], opts);
    return { file: dest, measured: len || null, row };
  }

  if (mapped === 'HoSo_Import_SpacesRequired.xlsx' || /Bỏ trống F và G|Bỏ trống I, K và L|Một dòng thiếu nhiều trường/.test(title)) {
    const row = applyData(data);
    if (title.includes('chỉ có Tab')) {
      const col = (title.match(/Cột ([A-U])/) || [])[1];
      if (col) row[col] = '\t';
    }
    if (title.includes('chỉ có xuống dòng')) {
      const col = (title.match(/Cột ([A-U])/) || [])[1];
      if (col) row[col] = '\n';
    }
    if (title.includes('chỉ có NBSP')) {
      const col = (title.match(/Cột ([A-U])/) || [])[1];
      if (col) row[col] = '\u00a0';
    }
    if (title.includes('chỉ có dấu cách') && title.startsWith('Cột')) {
      const col = (title.match(/Cột ([A-U])/) || [])[1];
      if (col) row[col] = '   ';
    }
    const literal = title.match(/^Cột L chứa (.+)$/);
    if (literal) row.L = literal[1];
    else if (row.L && String(row.L).trim() && !String(row.L).includes('QA-AUTOTEST') && String(row.L).length > 2) row.L = `QA-AUTOTEST ${row.L}`;
    const dest = path.join(OUT, 'files', `${tc.id}.xlsx`);
    writeBookFixed(dest, [KEYS.map((k) => row[k] ?? '')]);
    return { file: dest, note: 'Dựng lại đúng cột của case, không dùng file dùng chung có cột khác.', row };
  }

  const src = dataFile(mapped);
  if (!fs.existsSync(src)) return { blocked: `Thiếu file ${mapped}` };

  if (mapped.startsWith('HoSo_Import_Catalog_') || mapped === 'HoSo_Import_Trap_values.xlsx' || mapped === 'HoSo_Import_Valid_5status.xlsx' || mapped === 'HoSo_Import_Valid_3status.xlsx') {
    const book = XLSX.readFile(src);
    const rows = XLSX.utils.sheet_to_json(book.Sheets.HoSo_Import, { header: 1, defval: '' });
    const needle = title.includes(':') ? title.split(':').slice(1).join(':').trim() : '';
    let found = null;
    if (needle) found = rows.slice(1).find((r) => r.some((v) => String(v) === needle));
    if (!found && title.includes('Luồng thành công')) {
      const status = title.replace('Luồng thành công tình trạng ', '').trim();
      found = rows.slice(1).find((r) => String(r[18]) === status);
    }
    if (!found && mapped === 'HoSo_Import_Trap_values.xlsx') {
      found = rows.slice(1).find((r) => title.includes(String(r[5])) || title.includes(String(r[9])) || title.includes(String(r[10])) || title.includes(String(r[19])) || title.includes(String(r[20])));
    }
    if (found) {
      const dest = destBase + '.xlsx';
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([rows[0], found]), 'HoSo_Import');
      XLSX.writeFile(wb, dest);
      return { file: dest, note: 'Tách một dòng từ file dùng chung để kết quả không lẫn dòng khác.' };
    }
  }

  const rowCount = mapped.match(/HoSo_Import_(\d+)rows\.xlsx/);
  if (rowCount) return { file: src };
  return { file: src };
}

async function login(page, user, pass) {
  await page.goto(`${BASE}/admin/Account/Login`, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.fill('input[name="LoginInput.UserNameOrEmailAddress"]', user);
  await page.fill('input[name="LoginInput.Password"]', pass);
  await Promise.all([
    page.waitForURL((u) => !/Login/i.test(u.pathname), { timeout: 30000 }).catch(() => {}),
    page.click('button[type="submit"]'),
  ]);
  return !/Login/i.test(new URL(page.url()).pathname);
}

async function shot(page, name) {
  const file = path.join(OUT, name);
  await page.screenshot({ path: file, fullPage: true });
  return path.basename(file);
}

async function pageState(page) {
  const text = (await page.locator('body').innerText()).replace(/\s+\n/g, '\n').trim();
  const lines = text.split('\n').filter((line) => /Tổng |Đã lưu|Mã đợt|Không thể|Vượt quá|không hợp lệ|affected 0|Chỉ nhận|chỉ nhận|bắt buộc|Thiếu |lỗi|chấp nhận/i.test(line)).slice(0, 40);
  const banners = await page.locator('.alert, .swal2-popup, .validation-summary-errors, .text-danger').allInnerTexts().catch(() => []);
  return { url: page.url(), text: text.slice(0, 2500), lines, banners: banners.map((s) => s.replace(/\s+/g, ' ').trim()).filter(Boolean).slice(0, 8), length: text.length, full: text };
}

async function openImport(page) {
  const res = await page.goto(`${BASE}/admin/Petitions/Import`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(600);
  return res?.status() ?? null;
}

async function upload(page, filePath) {
  const input = page.locator('input[type="file"]').first();
  if (!(await input.count())) return { ok: false, reason: 'không thấy ô chọn file' };
  await input.setInputFiles(filePath);
  const preview = page.getByRole('button', { name: 'Kiểm tra xem trước' });
  if (await preview.count()) {
    await preview.click({ timeout: 15000 });
    await Promise.race([
      page.waitForURL(/handler=Preview/, { timeout: 30000 }),
      page.locator('.alert, .swal2-popup').first().waitFor({ state: 'visible', timeout: 30000 }),
    ]).catch(() => {});
    await page.waitForFunction(() => (document.body?.innerText || '').trim().length > 20, { timeout: 8000 }).catch(() => {});
    await page.waitForTimeout(700);
  }
  return { ok: true };
}

async function trySave(page) {
  const save = page.getByRole('button', { name: 'Lưu vào hệ thống' });
  if (!(await save.count())) return { clicked: false, reason: 'không thấy nút Lưu vào hệ thống' };
  if (!(await save.first().isVisible().catch(() => false))) return { clicked: false, reason: 'nút Lưu vào hệ thống đang ẩn' };
  if (!(await save.first().isEnabled().catch(() => false))) return { clicked: false, reason: 'nút Lưu vào hệ thống không bấm được' };
  await save.first().click({ timeout: 15000 });
  const agree = page.locator('.swal2-confirm');
  await agree.waitFor({ state: 'visible', timeout: 8000 }).catch(() => {});
  let dialog = '';
  if (await agree.count() && await agree.isVisible().catch(() => false)) {
    dialog = await page.locator('.swal2-popup').innerText().catch(() => '');
    await agree.click({ timeout: 10000, force: true, noWaitAfter: true });
    await agree.waitFor({ state: 'hidden', timeout: 5000 }).catch(() => {});
    if (await agree.isVisible().catch(() => false)) {
      await agree.click({ timeout: 5000, force: true, noWaitAfter: true }).catch(() => {});
      await agree.waitFor({ state: 'hidden', timeout: 5000 }).catch(() => {});
    }
  }
  const deadline = Date.now() + 90000;
  while (Date.now() < deadline) {
    const text = await page.locator('body').innerText().catch(() => '');
    if (/Đã lưu \d+ hồ sơ|Mã đợt nhập/.test(text)) break;
    if (/affected 0 row|optimistic concurrency|Không thể tải|Vượt quá số dòng/i.test(text)) break;
    await page.waitForTimeout(1200);
  }
  return { clicked: true, dialog };
}

async function listMarked(api) {
  const all = new Map();
  for (let skip = 0; skip < 12000; skip += 100) {
    const r = await api.json('GET', '/api/app/petition?' + new URLSearchParams({
      Filter: 'QA-AUTOTEST',
      IncludeDeleted: 'false',
      Sorting: 'CreationTime DESC',
      SkipCount: String(skip),
      MaxResultCount: '100',
    }));
    const items = r.data?.items || [];
    for (const p of items) all.set(p.id, p);
    if (!items.length || skip + 100 >= (r.data?.totalCount || 0)) break;
  }
  return all;
}

function isTestPetition(p) {
  return String(p.title || '').startsWith('QA-AUTOTEST')
    || String(p.senderDisplayName || '').startsWith('QA-AUTOTEST')
    || String(p.contentPreview || '').includes('QA-AUTOTEST');
}

function belongsToOtherRun(p) {
  const content = String(p.contentPreview || '');
  const sender = String(p.senderDisplayName || '');
  return /INT04_|chan-doan-list|QA-AUTOTEST-RASOAT|QA-AUTOTEST-APP-|QA-AUTOTEST-MONKEY|QA-AUTOTEST-NT-|QA-AUTOTEST-W\d|QA-AUTOTEST-PH/.test(content)
    || sender === 'QA-AUTOTEST Nguyen Van Test';
}

async function cleanupNew(api, beforeIds, caseId = '') {
  await new Promise((r) => setTimeout(r, 1500));
  const after = await listMarked(api);
  const fresh = [...after.values()].filter((p) => !beforeIds.has(p.id));
  const created = fresh.filter((p) => isTestPetition(p) && !belongsToOtherRun(p) && (
    !caseId
    || String(p.contentPreview || '').includes(caseId)
    || String(p.contentPreview || '').includes('QA-AUTOTEST')
    || String(p.senderDisplayName || '').startsWith('QA-AUTOTEST')
  ));
  const unmatched = fresh.filter((p) => !created.includes(p) && !belongsToOtherRun(p)).map((p) => ({
    code: p.petitionId || '',
    content: String(p.contentPreview || '').slice(0, 120),
    sender: String(p.senderDisplayName || '').slice(0, 80),
  }));
  const summary = created.map((p) => ({
    code: p.petitionId || '',
    content: String(p.contentPreview || '').slice(0, 120),
    sender: String(p.senderDisplayName || '').slice(0, 80),
    status: p.status || '',
    statusLabel: p.statusLabel || '',
    workflowStage: p.workflowStage || '',
  }));
  const failed = [];
  for (const p of created) {
    let del = await api.json('POST', `/api/app/petition/${p.id}/soft-delete`, { reason: 'QA-AUTOTEST dọn import excel' });
    if (del.status === 409) {
      await new Promise((r) => setTimeout(r, 1500));
      del = await api.json('POST', `/api/app/petition/${p.id}/soft-delete`, { reason: 'QA-AUTOTEST dọn import excel' });
    }
    const again = await api.json('GET', `/api/app/petition/${p.id}`);
    const gone = again.status === 404 || again.data?.isDeleted === true;
    if (!((del.status === 204 || del.status === 200) && gone)) failed.push(p.petitionId || p.id);
  }
  const left = await listMarked(api);
  const remain = [...left.values()].filter((p) => created.some((c) => c.id === p.id));
  return { created: summary, deleted: created.length - failed.length, failed, remain: remain.length, unmatched };
}

function summaryOf(state) {
  const text = typeof state === 'string' ? state : (state?.full || state?.text || '');
  const m = String(text || '').match(/Tổng\s+\d+\s+dòng[^\n]{0,80}/);
  const saved = String(text || '').match(/Đã lưu[^\n]*/);
  const batch = String(text || '').match(/Mã đợt nhập[^\n]*/);
  const alert = String(text || '').split('\n').find((line) => /Không thể|Vượt quá|không hợp lệ|chỉ nhận|Chỉ nhận|affected 0|bắt buộc|Thiếu /i.test(line)) || '';
  const banner = typeof state === 'string' ? '' : ((state?.banners || []).find((s) => s && !/^Chỉ nhận \.xlsx, tối đa 200 MB\.?$/.test(s)) || (state?.banners || [])[0] || '');
  return { preview: m ? m[0].replace(/\s+/g, ' ').trim() : '', saved: saved ? saved[0] : '', batch: batch ? batch[0] : '', alert: banner || alert, banners: typeof state === 'string' ? [] : (state?.banners || []) };
}

async function writeProtectedSheet(dest, tc) {
  const ExcelJS = createRequire(path.join(REPO, 'package.json'))('exceljs');
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('HoSo_Import');
  ws.addRow(headerRow());
  ws.addRow(markedRow(tc));
  await ws.protect('QA-AUTOTEST', {});
  await wb.xlsx.writeFile(dest);
  return dest;
}

const mapping = Object.fromEntries(JSON.parse(fs.readFileSync(path.join(HERE, 'testdata-20261211', 'mapping.json'), 'utf8')).map((x) => [x.id, x.file]));
const waveCases = JSON.parse(fs.readFileSync(path.join(HERE, 'wave-import-20261211.json'), 'utf8')).filter((c) => c.wave === WAVE);
const details = JSON.parse(fs.readFileSync(path.join(HERE, 'phan-3-testcase-20261211.json'), 'utf8'));
const byId = Object.fromEntries(details.map((c) => [c.id, c]));

const report = {
  wave: WAVE,
  base: BASE,
  clientBase: CLIENT_BASE,
  account: 'admin',
  started: new Date().toISOString(),
  cases: [],
};

const fails = selfTest();
report.selfTest = fails.length ? { ok: false, fails } : { ok: true };
if (fails.length) {
  fs.writeFileSync(path.join(OUT, 'SELFTEST-FAILED.json'), JSON.stringify(report, null, 2));
  process.exit(1);
}
if (!String(CLIENT_BASE).includes('ubmattran-caobang.ddns.net')) {
  report.error = `API đang trỏ ${CLIENT_BASE}, không phải UAT. Dừng để không ghi nhầm hệ.`;
  fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.json'), JSON.stringify(report, null, 2));
  console.log(report.error);
  process.exit(1);
}

const pass = adminPass();
if (!pass) {
  console.log('BLOCKED: không đọc được mật khẩu admin UAT');
  process.exit(1);
}

if (WAVE === 'W11') {
  report.error = 'Wave bảo mật chưa chạy vì lane security chưa được yêu cầu trong lượt này.';
  fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.json'), JSON.stringify(report, null, 2));
  console.log(report.error);
  process.exit(0);
}

if (process.env.PREPARE_ONLY === '1') {
  const checks = [];
  for (const item of waveCases) {
    const tc = byId[item.id];
    if (/khoảng 100 MB|200 MB/.test(tc.title || '')) {
      checks.push({ id: tc.id, title: tc.title, skipped: 'bỏ qua file lớn khi kiểm tra dựng file' });
      continue;
    }
    try {
      let prep = prepare(tc, mapping[tc.id]);
      if (prep.protectSheet) {
        const dest = path.join(OUT, 'files', `${tc.id}.xlsx`);
        await writeProtectedSheet(dest, tc);
        prep = { file: dest, note: 'protected' };
      }
      checks.push({
        id: tc.id,
        title: tc.title,
        file: prep.file ? path.basename(prep.file) : '',
        exists: prep.file ? fs.existsSync(prep.file) : false,
        bytes: prep.file && fs.existsSync(prep.file) ? fs.statSync(prep.file).size : 0,
        blocked: prep.blocked || '',
        note: prep.note || '',
        files: prep.files ? prep.files.map((f) => path.basename(f)) : [],
      });
    } catch (e) {
      checks.push({ id: tc.id, title: tc.title, error: String(e.message || e).slice(0, 200) });
    }
  }
  fs.writeFileSync(path.join(OUT, 'prepare-check.json'), JSON.stringify(checks, null, 2));
  console.log('prepare', checks.length, 'errors', checks.filter((c) => c.error).length, 'blocked', checks.filter((c) => c.blocked).length);
  process.exit(0);
}

const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({ locale: 'vi-VN', viewport: { width: 1400, height: 1000 }, ignoreHTTPSErrors: true, acceptDownloads: true });
const page = await ctx.newPage();
const api = new Client('admin');

try {
  const home = await page.goto(BASE + '/', { waitUntil: 'domcontentloaded', timeout: 45000 });
  report.homeStatus = home?.status() ?? null;
  report.login = await login(page, 'admin', pass);
  if (!report.login) throw new Error('đăng nhập admin thất bại');
  report.importStatus = await openImport(page);
  report.importUrl = page.url();
  report.importShot = await shot(page, 'import-page.png');
  if (report.importStatus !== 200 || !/Import/i.test(page.url())) throw new Error('không mở được màn import');
  const apiLogin = await api.login('admin', pass);
  report.apiLogin = apiLogin.ok;
  if (!apiLogin.ok) throw new Error('đăng nhập API để dọn hồ sơ thất bại');

  const only = (process.env.ONLY || '').split(',').map((s) => s.trim()).filter(Boolean);
  for (const item of waveCases) {
    if (only.length && !only.includes(item.id)) continue;
    const tc = byId[item.id];
    const rec = { id: item.id, title: tc?.title || item.title, status: 'BLOCKED', evidence: '', actual: {} };
    let beforeIds = null;
    try {
      if (WAVE === 'W12' && /Safari/.test(tc.title)) {
        rec.actual = { reason: 'Máy chạy không có Safari để mở màn import.' };
        report.cases.push(rec);
        continue;
      }
      if (WAVE === 'W12' && /Firefox/.test(tc.title)) {
        rec.actual = { reason: 'Chưa mở phiên Firefox trong lượt Chromium này.' };
        report.cases.push(rec);
        continue;
      }
      if (WAVE === 'W12' && /Edge/.test(tc.title)) {
        rec.actual = { reason: 'Chưa mở phiên Edge trong lượt Chromium này.' };
        report.cases.push(rec);
        continue;
      }
      if (/Không cần file|Quan sát chữ|Các nút trên luồng|chiều rộng hẹp|Thông báo màn import/.test(`${tc.data} ${tc.title}`) && WAVE === 'W12') {
        await openImport(page);
        rec.actual.afterUpload = await pageState(page);
        rec.evidence = await shot(page, `${tc.id}.png`);
        rec.status = 'OBSERVED';
        rec.note = 'Đã mở màn hình và lưu ảnh. Chỉ ghi nhận.';
        report.cases.push(rec);
        continue;
      }
      if (/Bấm kiểm tra khi chưa chọn file/.test(tc.title)) {
        await openImport(page);
        const preview = page.getByRole('button', { name: 'Kiểm tra xem trước' });
        await preview.click({ timeout: 10000 }).catch(() => {});
        await page.waitForTimeout(800);
        rec.actual.afterUpload = await pageState(page);
        rec.evidence = await shot(page, `${tc.id}.png`);
        rec.status = 'OBSERVED';
        rec.note = 'Đã bấm kiểm tra khi chưa chọn file và lưu ảnh.';
        report.cases.push(rec);
        continue;
      }

      let prep;
      try {
        prep = prepare(tc, mapping[tc.id]);
        if (prep.protectSheet) {
          const dest = path.join(OUT, 'files', `${tc.id}.xlsx`);
          await writeProtectedSheet(dest, tc);
          prep = { file: dest, note: 'Sheet HoSo_Import được bảo vệ bằng ExcelJS.' };
        }
      } catch (e) {
        prep = { blocked: `Không dựng được file: ${String(e.message || e).slice(0, 200)}` };
      }
      rec.actual.file = prep.file ? path.basename(prep.file) : '';
      rec.actual.noteFile = prep.note || '';
      rec.actual.measured = prep.measured || null;
      if (prep.blocked) {
        rec.actual = { reason: prep.blocked };
        report.cases.push(rec);
        continue;
      }
      if (prep.skipUpload) {
        rec.actual = { reason: prep.reason };
        report.cases.push(rec);
        continue;
      }
      if (!prep.file || !fs.existsSync(prep.file)) {
        rec.actual = { reason: 'không có file để tải lên' };
        report.cases.push(rec);
        continue;
      }

      const strip = (state) => {
        if (!state) return state;
        const { full, ...rest } = state;
        return rest;
      };
      await openImport(page);
      const before = await listMarked(api);
      beforeIds = new Set(before.keys());
      rec.actual.beforeIds = before.size;
      if (prep.files) {
        rec.actual.variants = [];
        for (const file of prep.files) {
          await openImport(page);
          await upload(page, file);
          const state = await pageState(page);
          const saved = await trySave(page);
          const afterSave = saved.clicked ? await pageState(page) : null;
          rec.actual.variants.push({
            file: path.basename(file),
            summary: summaryOf(state),
            saved,
            summarySave: afterSave ? summaryOf(afterSave) : null,
          });
          await shot(page, `${tc.id}-${rec.actual.variants.length}.png`);
        }
        rec.actual.summary = rec.actual.variants[0]?.summary || {};
        rec.evidence = `${tc.id}-1.png`;
      } else {
        rec.actual.upload = await upload(page, prep.file);
        if (prep.twiceFiles) {
          const first = await pageState(page);
          rec.actual.afterFirst = { summary: summaryOf(first), lines: first.lines };
          await openImport(page);
          rec.actual.upload2 = await upload(page, prep.twiceFiles[1]);
        } else if (prep.twice) {
          rec.actual.afterFirst = strip(await pageState(page));
          await openImport(page);
          rec.actual.upload2 = await upload(page, prep.file);
        }
        const afterUpload = await pageState(page);
        rec.actual.summary = summaryOf(afterUpload);
        rec.actual.afterUpload = strip(afterUpload);
        rec.evidence = await shot(page, `${tc.id}-xem-truoc.png`);
        rec.actual.saved = await trySave(page);
        if (rec.actual.saved.clicked) {
          const afterSave = await pageState(page);
          rec.actual.summarySave = summaryOf(afterSave);
          rec.actual.afterSave = strip(afterSave);
          rec.evidenceSave = await shot(page, `${tc.id}-luu.png`);
        }
      }
      rec.actual.cleanup = await cleanupNew(api, beforeIds, tc.id);
      rec.status = rec.evidence ? 'OBSERVED' : 'BLOCKED';
      rec.note = 'Đã thao tác trên màn hình và lưu ảnh. Chưa chấm đạt/không đạt khi kết quả mong đợi còn đề xuất, quan sát, hoặc chờ bảng BA.';
      if (prep.measured?.bytes >= 50 * 1024 * 1024 && prep.file && fs.existsSync(prep.file)) fs.unlinkSync(prep.file);
      if (rec.actual.cleanup.remain || rec.actual.cleanup.failed.length) {
        rec.note += ' CLEANUP_FAILED';
        report.cases.push(rec);
        report.error = `CLEANUP_FAILED tại ${tc.id}`;
        break;
      }
    } catch (e) {
      rec.status = 'BLOCKED';
      rec.actual = { ...(rec.actual || {}), error: String(e.message || e).slice(0, 500) };
      rec.evidence = await shot(page, `${tc.id}-loi.png`).catch(() => '');
      try {
        if (beforeIds) rec.actual.cleanup = await cleanupNew(api, beforeIds, tc.id);
      } catch (cleanupError) {
        rec.actual.cleanupError = String(cleanupError.message || cleanupError).slice(0, 200);
      }
      if (rec.actual.cleanup && (rec.actual.cleanup.remain || rec.actual.cleanup.failed.length)) {
        rec.note = 'CLEANUP_FAILED';
        report.cases.push(rec);
        report.error = `CLEANUP_FAILED tại ${tc.id}`;
        break;
      }
    }
    report.cases.push(rec);
    fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.json'), JSON.stringify(report, null, 2));
    console.log(tc.id, rec.status, rec.actual.summary?.preview || rec.actual.reason || rec.actual.error || '');
  }
} catch (e) {
  report.error = String(e.message || e);
  await shot(page, 'gate-error.png').catch(() => {});
} finally {
  report.finished = new Date().toISOString();
  await browser.close();
}

const lines = [];
lines.push(`# Báo cáo wave ${WAVE} — import Excel`);
lines.push('');
lines.push(`- URL đã bắn vào: ${BASE}`);
lines.push(`- API dọn dữ liệu: ${CLIENT_BASE}`);
lines.push(`- Thời điểm: ${report.started} → ${report.finished}`);
lines.push('- Tài khoản: admin');
lines.push(`- Self-test: ${report.selfTest?.ok ? 'ĐẠT' : 'KHÔNG ĐẠT'}`);
lines.push(`- Đăng nhập: ${report.login ? 'được' : 'không'}`);
lines.push(`- Màn import HTTP: ${report.importStatus ?? ''}`);
if (report.error) lines.push(`- Lỗi cổng: ${report.error}`);
lines.push('');
lines.push('| Mã TC | Tiêu đề | Kết quả | Bằng chứng | Ghi nhận |');
lines.push('|---|---|---|---|---|');
for (const c of report.cases) {
  const actual = JSON.stringify({
    file: c.actual?.file,
    preview: c.actual?.summary?.preview,
    saved: c.actual?.summarySave?.saved || c.actual?.saved,
    alert: c.actual?.summary?.alert,
    created: c.actual?.cleanup?.created?.length,
    cleanup: c.actual?.cleanup ? { deleted: c.actual.cleanup.deleted, remain: c.actual.cleanup.remain, failed: c.actual.cleanup.failed } : null,
    reason: c.actual?.reason,
    error: c.actual?.error,
    measured: c.actual?.measured,
  }).replace(/\|/g, '/').slice(0, 500);
  lines.push(`| ${c.id} | ${c.title} | ${c.status} | ${c.evidence || ''} | ${actual} |`);
}
fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), lines.join('\n'));
fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.json'), JSON.stringify(report, null, 2));
console.log(WAVE, 'cases', report.cases.length, 'error', report.error || '');
