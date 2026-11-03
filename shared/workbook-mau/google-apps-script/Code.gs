// Dán vào Extensions > Apps Script của Google Sheet, rồi Project Settings > Script properties
// thêm TOKEN = một chuỗi bí mật dài. Deploy > New deployment > Web app:
// Execute as "Me", Who has access "Anyone". Copy URL /exec.
// URL và TOKEN chỉ để trong .env của máy chạy test. Không ghi vào repo.

const SHEET_REPORT = 'Report';
const SHEET_BUG = 'Bug tự phát hiện';
const SHEET_EXTRA = 'Case bổ sung';
const STATUS_OK = ['Passed', 'Failed', 'Blocked', 'Not test'];
const QA_OK = ['Chờ', 'Đã xác nhận', 'Không phải bug'];
const RESULT_COL = 11;
const ACTUAL_COL = 12;
const SHEET_OVERVIEW = 'Tổng quan';
const MAX_ROW = 2000;
const TC_HEADERS = [
  'ID', 'Requirement / Rule Ref', 'Tên Test Case (scenario)', 'Độ ưu tiên',
  'Điều kiện tiên quyết', 'Test Data', 'Các bước thực hiện', 'Kết quả mong đợi',
  'Kỹ thuật', 'Coverage Category', 'Kết quả Dev', 'Kết quả thực tế',
];
const TC_WIDTHS = [90, 120, 300, 70, 260, 240, 360, 360, 80, 130, 100, 360];

function doPost(e) {
  let body;
  try {
    body = JSON.parse(e.postData.contents);
  } catch (err) {
    return reply({ ok: false, error: 'JSON không hợp lệ' });
  }
  const token = PropertiesService.getScriptProperties().getProperty('TOKEN');
  if (!token || body.token !== token) return reply({ ok: false, error: 'Sai token' });

  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const handlers = {
      ghiKetQua: () => ghiKetQua(ss, body),
      suaNoiDung: () => suaNoiDung(ss, body),
      dienThucTe: () => dienThucTe(ss, body),
      themBug: () => themBug(ss, body),
      capNhatBug: () => capNhatBug(ss, body),
      themCase: () => themCase(ss, body),
      taoSheetChucNang: () => taoSheetChucNang(ss, body),
      datDanhSachModule: () => datDanhSachModule(ss, body),
      sapXepSheet: () => sapXepSheet(ss, body),
      taoTongQuan: () => xayTongQuan(ss),
      xemSheet: () => xemSheet(ss, body),
      taoSheetViettel: () => taoSheetViettel(ss, body),
      ghiTheoKhoa: () => ghiTheoKhoa(ss, body),
      docVung: () => docVung(ss, body),
      thayKhungBang11Cot: () => thayKhungBang11Cot(ss, body),
      themGiaTriTrangThai: () => themGiaTriTrangThai(ss, body),
      xoaCaseTheoId: () => xoaCaseTheoId(ss, body),
    };
    if (!handlers[body.action]) return reply({ ok: false, error: 'Action không có: ' + body.action });
    return reply(handlers[body.action]());
  } catch (err) {
    return reply({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function reply(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function need(body, keys) {
  const missing = keys.filter((k) => !body[k]);
  if (missing.length) throw new Error('Thiếu: ' + missing.join(', '));
}

function ghiKetQua(ss, b) {
  need(b, ['chucNang', 'id', 'trangThai']);
  if (STATUS_OK.indexOf(b.trangThai) < 0) throw new Error('Trạng thái phải là: ' + STATUS_OK.join(' / '));
  if (b.trangThai === 'Passed' && !b.bangChung) throw new Error('Passed phải có bằng chứng');

  const sheet = ss.getSheetByName(b.chucNang);
  if (!sheet) throw new Error('Không có sheet: ' + b.chucNang);
  const meta = cotCuaSheet(sheet);
  const idCol = meta.idCol || 1;
  const ids = sheet.getRange(1, idCol, sheet.getLastRow(), 1).getValues();
  let row = -1;
  for (let i = 1; i < ids.length; i++) {
    if (String(ids[i][0]).trim() === b.id) { row = i + 1; break; }
  }
  if (row < 0 && idCol !== 1) {
    const cotA = sheet.getRange(1, 1, sheet.getLastRow(), 1).getValues();
    for (let i = 1; i < cotA.length; i++) {
      if (String(cotA[i][0]).trim() === b.id) { row = i + 1; break; }
    }
  }
  if (row < 0) throw new Error('Không thấy ID ' + b.id + ' trong ' + b.chucNang);

  const cotStatus = meta.statusCol || RESULT_COL;
  sheet.getRange(row, cotStatus).setValue(b.trangThai);
  const cotThucTe = damBaoCotThucTe(sheet);
  if (b.trangThai === 'Failed' || b.trangThai === 'Blocked') {
    const thucTe = b.thucTe || [b.bangChung, b.ghiChu].filter(Boolean).join(' | ');
    if (thucTe) sheet.getRange(row, cotThucTe).setValue(thucTe);
  } else {
    sheet.getRange(row, cotThucTe).setValue('');
  }
  const note = [b.ghiChu, b.bangChung ? 'Bằng chứng: ' + b.bangChung : ''].filter(Boolean).join(' | ');
  const report = ss.getSheetByName(SHEET_REPORT);
  if (report) {
    report.appendRow([
      new Date(), b.moiTruong || '', b.taiKhoan || '', b.chucNang, b.id, b.trangThai, b.bug || '', note,
    ]);
  }
  return { ok: true, row: row, cotStatus: cotStatus, idCol: idCol };
}

// Sheet format Viettel dùng cột 11–12 cho Độ ưu tiên / Kỹ thuật, nên không ghi cứng ACTUAL_COL.
// Định dạng sheet do QA chỉnh tay: không tự thêm cột, thiếu thì báo lỗi.
function damBaoCotThucTe(sheet) {
  const headerRow = cotCuaSheet(sheet).headerRow || 1;
  const lastCol = Math.max(sheet.getLastColumn(), 1);
  const headers = sheet.getRange(headerRow, 1, 1, lastCol).getValues()[0]
    .map((h) => String(h || '').trim().toLowerCase());
  const coSan = headers.indexOf('kết quả thực tế');
  if (coSan >= 0) return coSan + 1;
  throw new Error('Sheet ' + sheet.getName() + ' không có cột «Kết quả thực tế» ở dòng tiêu đề ' + headerRow + ' — không tự thêm cột, hỏi QA');
}

function cotCuaSheet(sheet) {
  const lastCol = Math.min(Math.max(sheet.getLastColumn(), 1), 40);
  const scanRows = Math.min(Math.max(sheet.getLastRow(), 1), 30);
  const grid = sheet.getRange(1, 1, scanRows, lastCol).getValues();
  let headerRow = 0;
  let headers = null;
  for (let r = 0; r < grid.length; r++) {
    const idColTry = cotTheo(grid[r], (h) => h === 'id' || h === 'mã trường hợp kiểm thử');
    const statusTry = cotUuTien(grid[r], ['kết quả dev', 'status', 'trạng thái', 'kết quả hiện tại']);
    const prioTry = cotTheo(grid[r], (h) => h === 'độ ưu tiên' || h === 'priority' || h === 'ưu tiên');
    if (idColTry && (statusTry || prioTry)) {
      headerRow = r + 1;
      headers = grid[r];
      break;
    }
  }
  if (!headerRow) return { headerRow: 0, idCol: 1, statusCol: 0, headers: [] };
  return {
    headerRow: headerRow,
    idCol: cotTheo(headers, (h) => h === 'id' || h === 'mã trường hợp kiểm thử'),
    statusCol: cotUuTien(headers, ['kết quả dev', 'status', 'trạng thái', 'kết quả hiện tại']),
    headers: headers.map((h) => String(h || '').trim()),
  };
}

function xemSheet(ss, b) {
  need(b, ['chucNang']);
  const sheet = ss.getSheetByName(b.chucNang);
  if (!sheet) throw new Error('Không có sheet: ' + b.chucNang);
  const meta = cotCuaSheet(sheet);
  const last = sheet.getLastRow();
  const cols = Math.min(Math.max(sheet.getLastColumn(), 1), 16);
  const soDongDau = Math.min(last, 5);
  const dau = sheet.getRange(1, 1, soDongDau, cols).getValues().map((r) => r.map((c) => String(c == null ? '' : c).slice(0, 80)));
  const idCol = meta.idCol || 1;
  const stCol = meta.statusCol || RESULT_COL;
  const start = (meta.headerRow || 1) + 1;
  const n = last < start ? 0 : last - start + 1;
  const ids = n ? sheet.getRange(start, idCol, n, 1).getValues() : [];
  const sts = n ? sheet.getRange(start, stCol, n, 1).getValues() : [];
  const dem = { Pass: 0, Fail: 0, Blocked: 0, 'Not Run': 0, Khac: 0, tong: 0 };
  const mau = [];
  for (let i = 0; i < n; i++) {
    const id = String(ids[i][0] || '').trim();
    if (!(/^\S+$/.test(id) && /\d/.test(id) && id.charAt(0) !== '#')) continue;
    const raw = String(sts[i][0] || '').trim();
    const norm = chuanStatus(raw);
    dem.tong++;
    if (dem[norm] !== undefined) dem[norm]++;
    else dem.Khac++;
    if (mau.length < 8) mau.push({ dong: i + start, id: id.slice(0, 40), st: raw.slice(0, 40) });
  }
  let dongDn = 0;
  const cotA = last ? sheet.getRange(1, 1, last, 1).getValues() : [];
  for (let i = 1; i < cotA.length; i++) {
    if (String(cotA[i][0]).trim() === 'DN_01') { dongDn = i + 1; break; }
  }
  return { ok: true, last: last, cols: sheet.getLastColumn(), meta: meta, dau: dau, dem: dem, mau: mau, dongDn: dongDn };
}

// rows: [{ khoa, giaTri: { <số cột>: giá trị } }]. Khớp dòng theo nội dung cột cotKhoa (bỏ khoảng trắng thừa).
// thu: true chỉ báo kết quả khớp, không ghi.
function ghiTheoKhoa(ss, b) {
  need(b, ['chucNang', 'cotKhoa', 'rows']);
  const sheet = ss.getSheetByName(b.chucNang);
  if (!sheet) throw new Error('Không có sheet: ' + b.chucNang);
  const meta = cotCuaSheet(sheet);
  const start = (meta.headerRow || 1) + 1;
  const last = sheet.getLastRow();
  if (last < start) return { ok: true, khop: 0 };
  const n = last - start + 1;
  const chuan = (s) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
  const khoa = sheet.getRange(start, b.cotKhoa, n, 1).getValues().map((r) => chuan(r[0]));
  const ids = sheet.getRange(start, meta.idCol || 1, n, 1).getValues().map((r) => String(r[0] || '').trim());
  const theoKhoa = {};
  b.rows.forEach((r) => { theoKhoa[chuan(r.khoa)] = r.giaTri; });

  const cots = {};
  b.rows.forEach((r) => Object.keys(r.giaTri).forEach((c) => { cots[c] = true; }));
  const cuaCot = {};
  Object.keys(cots).forEach((c) => { cuaCot[c] = sheet.getRange(start, Number(c), n, 1).getValues(); });

  const khongKhop = [];
  let khop = 0;
  for (let i = 0; i < n; i++) {
    const id = ids[i];
    if (!(/^\S+$/.test(id) && /\d/.test(id) && id.charAt(0) !== '#')) continue;
    const gt = theoKhoa[khoa[i]];
    if (!gt) { khongKhop.push(id); continue; }
    khop++;
    Object.keys(gt).forEach((c) => { cuaCot[c][i][0] = gt[c]; });
  }
  if (!b.thu) {
    Object.keys(cuaCot).forEach((c) => sheet.getRange(start, Number(c), n, 1).setValues(cuaCot[c]));
    Object.keys(b.tieuDe || {}).forEach((c) => sheet.getRange(meta.headerRow, Number(c)).setValue(b.tieuDe[c]));
  }
  return { ok: true, thu: !!b.thu, khop: khop, khongKhop: khongKhop };
}

// Nối thêm giá trị vào dropdown cột Kết quả Dev, giữ nguyên các giá trị cũ. Chỉ đụng cột statusCol.
function themGiaTriTrangThai(ss, b) {
  need(b, ['chucNang', 'giaTri']);
  const sheet = ss.getSheetByName(b.chucNang);
  if (!sheet) throw new Error('Không có sheet: ' + b.chucNang);
  const meta = cotCuaSheet(sheet);
  const col = meta.statusCol || RESULT_COL;
  const start = (meta.headerRow || 1) + 1;
  const range = sheet.getRange(start, col, sheet.getMaxRows() - start + 1, 1);
  const cu = range.getCell(1, 1).getDataValidation();
  let ds = STATUS_OK.slice();
  if (cu && cu.getCriteriaType() === SpreadsheetApp.DataValidationCriteria.VALUE_IN_LIST) ds = cu.getCriteriaValues()[0].slice();
  const truoc = ds.slice();
  [].concat(b.giaTri).forEach((v) => { if (ds.indexOf(v) < 0) ds.push(v); });
  if (!b.thu) {
    range.setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(ds, true).setAllowInvalid(false).build());
  }
  return { ok: true, thu: !!b.thu, cot: col, tuDong: start, truoc: truoc, sau: ds };
}

// Xoá hẳn dòng case theo ID (case trùng/bỏ). thu: true chỉ báo dòng sẽ xoá.
// Thiếu ID nào hoặc một ID nằm ở nhiều dòng thì không xoá gì.
function xoaCaseTheoId(ss, b) {
  need(b, ['chucNang', 'ids']);
  if (!Array.isArray(b.ids) || !b.ids.length) throw new Error('ids phải là mảng khác rỗng');
  if (b.ids.length > 50) throw new Error('Tối đa 50 ID mỗi lần');
  const sheet = ss.getSheetByName(b.chucNang);
  if (!sheet) throw new Error('Không có sheet: ' + b.chucNang);
  const meta = cotCuaSheet(sheet);
  const start = (meta.headerRow || 1) + 1;
  const last = sheet.getLastRow();
  if (last < start) throw new Error('Sheet không có dòng case');
  const can = {};
  b.ids.forEach((id) => { can[String(id).trim()] = true; });
  const ids = sheet.getRange(start, meta.idCol || 1, last - start + 1, 1).getValues();
  const dong = [];
  for (let i = 0; i < ids.length; i++) {
    const id = String(ids[i][0] || '').trim();
    if (can[id]) dong.push({ dong: i + start, id: id });
  }
  const thay = dong.map((d) => d.id);
  const thieu = Object.keys(can).filter((id) => thay.indexOf(id) < 0);
  const lap = thay.filter((id, i) => thay.indexOf(id) !== i);
  if (thieu.length) throw new Error('Không thấy ID: ' + thieu.join(', '));
  if (lap.length) throw new Error('ID nằm ở nhiều dòng: ' + lap.join(', '));
  dong.forEach((d) => { d.anBoiLoc = sheet.isRowHiddenByFilter(d.dong); });
  if (b.thu) return { ok: true, thu: true, dong: dong, coLoc: !!sheet.getFilter() };

  // Dòng bị bộ lọc ẩn thì deleteRow bỏ qua: gỡ tạm điều kiện lọc, xoá, đặt lại như cũ.
  const loc = sheet.getFilter();
  const dieuKien = {};
  if (loc) {
    const r = loc.getRange();
    for (let c = r.getColumn(); c <= r.getLastColumn(); c++) {
      const k = loc.getColumnFilterCriteria(c);
      if (k) { dieuKien[c] = k.copy().build(); loc.removeColumnFilterCriteria(c); }
    }
  }
  try {
    dong.slice().sort((x, y) => y.dong - x.dong).forEach((d) => sheet.deleteRow(d.dong));
  } finally {
    const locSau = sheet.getFilter();
    if (locSau) Object.keys(dieuKien).forEach((c) => locSau.setColumnFilterCriteria(Number(c), dieuKien[c]));
  }
  SpreadsheetApp.flush();
  const conLai = sheet.getRange(start, meta.idCol || 1, Math.max(sheet.getLastRow() - start + 1, 1), 1).getValues()
    .map((r) => String(r[0] || '').trim()).filter((id) => can[id]);
  if (conLai.length) throw new Error('Đã gọi xoá nhưng còn: ' + conLai.join(', '));
  return { ok: true, thu: false, dong: dong, daGoTamLoc: Object.keys(dieuKien).map(Number) };
}

function docVung(ss, b) {
  need(b, ['chucNang', 'tuDong', 'denDong']);
  const sheet = ss.getSheetByName(b.chucNang);
  if (!sheet) throw new Error('Không có sheet: ' + b.chucNang);
  const last = sheet.getLastRow();
  const den = Math.min(b.denDong, last);
  const soCot = Math.min(b.soCot || 12, Math.max(sheet.getLastColumn(), 1));
  if (den < b.tuDong) return { ok: true, last: last, dong: [] };
  const v = sheet.getRange(b.tuDong, 1, den - b.tuDong + 1, soCot).getDisplayValues();
  const gioiHan = b.dayDu ? 50000 : 50;
  return { ok: true, last: last, dong: v.map((r, i) => ({ dong: b.tuDong + i, o: r.map((c) => c.slice(0, gioiHan)) })) };
}

// Xoá dòng tuDong..denDong (khung cũ) rồi đặt dòng tiêu đề 11 cột chuẩn tại tuDong.
function thayKhungBang11Cot(ss, b) {
  need(b, ['chucNang', 'tuDong', 'denDong']);
  if (b.tuDong <= TT_ROWS) throw new Error('Không xoá vào bảng tổng hợp (dòng 1–' + TT_ROWS + ')');
  if (b.denDong < b.tuDong) throw new Error('denDong phải >= tuDong');
  const sheet = ss.getSheetByName(b.chucNang);
  if (!sheet) throw new Error('Không có sheet: ' + b.chucNang);
  const n = b.denDong - b.tuDong + 1;
  sheet.setFrozenRows(0);
  sheet.getRange(b.tuDong, 1, n, sheet.getMaxColumns()).breakApart();
  sheet.deleteRows(b.tuDong, n);
  sheet.insertRowsBefore(b.tuDong, 1);
  const head = sheet.getRange(b.tuDong, 1, 1, sheet.getMaxColumns());
  head.clear();
  head.clearDataValidations();
  sheet.getRange(b.tuDong, 1, 1, TC_HEADERS.length).setValues([TC_HEADERS])
    .setFontWeight('bold').setFontColor('#ffffff').setBackground(NAVY).setWrap(true);
  TC_WIDTHS.forEach((w, i) => sheet.setColumnWidth(i + 1, w));
  sheet.setFrozenRows(b.tuDong);
  return { ok: true, daXoa: n, dongTieuDe: b.tuDong };
}

function suaNoiDung(ss, b) {
  need(b, ['chucNang', 'rows']);
  const sheet = ss.getSheetByName(b.chucNang);
  if (!sheet) throw new Error('Không có sheet: ' + b.chucNang);
  const ids = sheet.getRange(1, 1, sheet.getLastRow(), 1).getValues();
  const map = {};
  for (let i = 1; i < ids.length; i++) map[String(ids[i][0]).trim()] = i + 1;
  const cot = {
    ref: 2, ten: 3, uuTien: 4, tienQuyet: 5, testData: 6,
    buoc: 7, mongDoi: 8, kyThuat: 9, coverage: 10,
  };
  let n = 0;
  b.rows.forEach((r) => {
    const row = map[String(r.id || '').trim()];
    if (!row) return;
    Object.keys(cot).forEach((k) => {
      if (r[k] === undefined) return;
      sheet.getRange(row, cot[k]).setValue(r[k]);
    });
    n++;
  });
  return { ok: true, daGhi: n };
}

function dienThucTe(ss, b) {
  need(b, ['chucNang', 'rows']);
  const sheet = ss.getSheetByName(b.chucNang);
  if (!sheet) throw new Error('Không có sheet: ' + b.chucNang);
  const cotThucTe = damBaoCotThucTe(sheet);
  const ids = sheet.getRange(1, 1, sheet.getLastRow(), 1).getValues();
  const map = {};
  for (let i = 1; i < ids.length; i++) map[String(ids[i][0]).trim()] = i + 1;
  let n = 0;
  b.rows.forEach((r) => {
    const row = map[String(r.id || '').trim()];
    if (!row) return;
    sheet.getRange(row, cotThucTe).setValue(r.thucTe || '');
    n++;
  });
  return { ok: true, daGhi: n };
}

function themBug(ss, b) {
  need(b, ['nguoiPhatHien', 'cachPhatHien', 'manHinh', 'tomTat', 'buocTaiHien', 'thucTe', 'mongDoi']);
  const sheet = ss.getSheetByName(SHEET_BUG);
  const next = sheet.getLastRow();
  const code = 'BUG-TD-' + ('0' + next).slice(-2);
  sheet.appendRow([
    code, new Date(), b.nguoiPhatHien, b.cachPhatHien, b.manHinh, b.moiTruong || '',
    b.tomTat, b.buocTaiHien, b.thucTe, b.mongDoi, b.bangChung || '',
    '', 'Chờ', '', '', 'Mới', b.ghiChu || '',
  ]);
  return { ok: true, maBug: code };
}

function capNhatBug(ss, b) {
  need(b, ['maBug']);
  const sheet = ss.getSheetByName(SHEET_BUG);
  const codes = sheet.getRange(1, 1, sheet.getLastRow(), 1).getValues();
  let row = -1;
  for (let i = 1; i < codes.length; i++) {
    if (String(codes[i][0]).trim() === b.maBug) { row = i + 1; break; }
  }
  if (row < 0) throw new Error('Không thấy ' + b.maBug);

  if (b.qaXacNhan !== undefined) {
    if (QA_OK.indexOf(b.qaXacNhan) < 0) throw new Error('QA xác nhận phải là: ' + QA_OK.join(' / '));
    sheet.getRange(row, 13).setValue(b.qaXacNhan);
  }
  if (b.mucDo !== undefined) sheet.getRange(row, 12).setValue(b.mucDo);
  if (b.maAdo !== undefined || b.linkAzure !== undefined) {
    const qa = sheet.getRange(row, 13).getValue();
    if (qa !== 'Đã xác nhận') throw new Error('Chưa được QA xác nhận, không ghi mã ADO');
    if (b.maAdo !== undefined) sheet.getRange(row, 14).setValue(b.maAdo);
    if (b.linkAzure !== undefined) sheet.getRange(row, 15).setValue(b.linkAzure);
    sheet.getRange(row, 16).setValue('Đã log Azure');
  }
  if (b.trangThai !== undefined) sheet.getRange(row, 16).setValue(b.trangThai);
  return { ok: true, row: row };
}

function themCase(ss, b) {
  need(b, ['nguoiThem', 'nguon', 'id', 'ten', 'buoc', 'mongDoi']);
  let sheet = ss.getSheetByName(SHEET_EXTRA);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_EXTRA);
    sheet.appendRow([
      'Thời điểm', 'Người thêm', 'Nguồn',
      'ID', 'Requirement / Rule Ref', 'Tên Test Case (scenario)', 'Độ ưu tiên',
      'Điều kiện tiên quyết', 'Test Data', 'Các bước thực hiện', 'Kết quả mong đợi',
      'Kỹ thuật', 'Coverage Category', 'Kết quả Dev', 'Kết quả thực tế',
    ]);
    sheet.setFrozenRows(1);
  }
  sheet.appendRow([
    new Date(), b.nguoiThem, b.nguon,
    b.id, b.ref || '', b.ten, b.uuTien || '', b.tienQuyet || '', b.testData || '',
    b.buoc, b.mongDoi, b.kyThuat || '', b.coverage || '', '', '',
  ]);
  return { ok: true };
}

function taoSheetChucNang(ss, b) {
  need(b, ['chucNang', 'rows']);
  if (b.chucNang.length > 31) throw new Error('Tên sheet tối đa 31 ký tự');

  let sheet = ss.getSheetByName(b.chucNang);
  const created = !sheet;
  if (created) {
    const extra = ss.getSheetByName(SHEET_EXTRA);
    sheet = extra ? ss.insertSheet(b.chucNang, extra.getIndex() - 1) : ss.insertSheet(b.chucNang);
    sheet.getRange(1, 1, 1, TC_HEADERS.length).setValues([TC_HEADERS])
      .setFontWeight('bold').setFontColor('#ffffff').setBackground('#1F4E79').setWrap(true);
    sheet.setFrozenRows(1);
    TC_WIDTHS.forEach((w, i) => sheet.setColumnWidth(i + 1, w));
    sheet.getRange(2, RESULT_COL, sheet.getMaxRows() - 1, 1).setDataValidation(
      SpreadsheetApp.newDataValidation().requireValueInList(STATUS_OK, true).setAllowInvalid(false).build(),
    );
  }

  const existing = {};
  const last = sheet.getLastRow();
  if (last > 1) {
    sheet.getRange(2, 1, last - 1, 1).getValues().forEach((r) => { existing[String(r[0]).trim()] = true; });
  }

  let added = 0;
  let skipped = 0;
  b.rows.forEach((r) => {
    const row = sheet.getLastRow() + 1;
    if (r.nhom) {
      if (existing[r.nhom]) return;
      sheet.getRange(row, 1).setValue(r.nhom);
      sheet.getRange(row, 1, 1, TC_HEADERS.length).setBackground('#2E75B6').setFontColor('#ffffff').setFontWeight('bold');
      existing[r.nhom] = true;
      return;
    }
    if (existing[r.id]) { skipped++; return; }
    sheet.getRange(row, 1, 1, TC_HEADERS.length).setValues([[
      r.id, r.ref || '', r.ten, r.uuTien || '', r.tienQuyet || '', r.testData || '',
      r.buoc, r.mongDoi, r.kyThuat || '', r.coverage || '', '', '',
    ]]).setWrap(true).setVerticalAlignment('top');
    existing[r.id] = true;
    added++;
  });

  if (created) themDongTongQuan(ss, b.chucNang);
  return { ok: true, taoMoi: created, daThem: added, boQuaViTrung: skipped };
}

function themDongTongQuan(ss) {
  xayTongQuan(ss);
}

function datDanhSachModule(ss, b) {
  need(b, ['modules']);
  const xoa = b.xoa || ['Màn hình UAT', 'Quản trị'];
  xoa.forEach((name) => {
    const cu = ss.getSheetByName(name);
    if (cu) ss.deleteSheet(cu);
  });

  const listName = 'Danh sách module';
  const cuList = ss.getSheetByName(listName);
  if (cuList) ss.deleteSheet(cuList);
  const list = ss.insertSheet(listName, 1);
  list.getRange(1, 1, 1, 3).setValues([['STT', 'Tên module', 'Đường link']])
    .setFontWeight('bold').setFontColor('#ffffff').setBackground(NAVY);
  list.setFrozenRows(1);
  list.setColumnWidth(1, 56);
  list.setColumnWidth(2, 280);
  list.setColumnWidth(3, 460);
  const values = b.modules.map((m, i) => [i + 1, m.ten, m.link || '']);
  if (values.length) list.getRange(2, 1, values.length, 3).setValues(values);

  let daTao = 0;
  b.modules.forEach((m) => {
    const ten = String(m.ten || '').trim();
    if (!ten || ten.length > 31 || /[\\/?*[\]:]/.test(ten)) throw new Error('Tên sheet không hợp lệ: ' + ten);
    if (ss.getSheetByName(ten)) return;
    const sheet = ss.insertSheet(ten);
    sheet.getRange(1, 1, 1, TC_HEADERS.length).setValues([TC_HEADERS])
      .setFontWeight('bold').setFontColor('#ffffff').setBackground(NAVY).setWrap(true);
    sheet.setFrozenRows(1);
    TC_WIDTHS.forEach((w, i) => sheet.setColumnWidth(i + 1, w));
    sheet.getRange(2, RESULT_COL, sheet.getMaxRows() - 1, 1).setDataValidation(
      SpreadsheetApp.newDataValidation().requireValueInList(STATUS_OK, true).setAllowInvalid(false).build(),
    );
    daTao++;
  });
  return { ok: true, daTaoSheet: daTao, soModule: b.modules.length };
}

function sapXepSheet(ss, b) {
  need(b, ['ten']);
  const seen = {};
  const ordered = [];
  function push(name) {
    const ten = String(name || '');
    if (!ten || seen[ten]) return;
    const sheet = ss.getSheetByName(ten);
    if (!sheet) return;
    seen[ten] = true;
    ordered.push(sheet);
  }
  b.ten.forEach(push);
  ss.getSheets().forEach((sheet) => {
    if (sheet.getName().charAt(0) === '_') return;
    push(sheet.getName());
  });
  ss.getSheets().forEach((sheet) => push(sheet.getName()));
  ordered.forEach((sheet, i) => {
    const an = sheet.isSheetHidden();
    if (an) sheet.showSheet();
    ss.setActiveSheet(sheet);
    ss.moveActiveSheet(i + 1);
    if (an) sheet.hideSheet();
  });
  const tong = ss.getSheetByName(SHEET_OVERVIEW);
  if (tong) {
    ss.setActiveSheet(tong);
    ss.moveActiveSheet(1);
  }
  return { ok: true, thuTu: ss.getSheets().map((s) => s.getName()) };
}

function thuTuModule(ss, sources) {
  const list = ss.getSheetByName('Danh sách module');
  const rank = {};
  if (list && list.getLastRow() > 1) {
    list.getRange(2, 2, list.getLastRow() - 1, 1).getValues().forEach((r, i) => {
      const name = String(r[0] || '').trim();
      if (name && rank[name] === undefined) rank[name] = i;
    });
  }
  return sources.slice().sort((a, b) => {
    const ra = rank[a.name] === undefined ? 999 : rank[a.name];
    const rb = rank[b.name] === undefined ? 999 : rank[b.name];
    return ra - rb;
  });
}

const SHEET_NGUON = '_Nguon';
const SKIP_SHEETS = {
  'Tổng quan': true,
  'Report': true,
  'Hướng dẫn': true,
  'Bug tự phát hiện': true,
  'Case bổ sung': true,
  'Danh sách module': true,
  '_Nguon': true,
};

const NAVY = '#1F4E79';
const PASS_BG = '#E8F5E9';
const PASS_FG = '#1B5E20';
const FAIL_BG = '#FFEBEE';
const FAIL_FG = '#B71C1C';
const BLOCK_BG = '#FFF3E0';
const BLOCK_FG = '#E65100';
const NR_BG = '#F5F5F5';
const NR_FG = '#616161';

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('QA Dashboard')
    .addItem('Cập nhật Tổng quan', 'taoTongQuan')
    .addToUi();
}

function taoTongQuan() {
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const res = xayTongQuan(SpreadsheetApp.getActiveSpreadsheet());
    SpreadsheetApp.getActive().toast('Đã cập nhật Tổng quan', 'QA Dashboard', 5);
    return res;
  } finally {
    lock.releaseLock();
  }
}

function taoTongQuanKiemTra() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const res = xayTongQuan(ss);
  const check = thuDoiStatus(ss);
  const ov = ss.getSheetByName(SHEET_OVERVIEW);
  ov.getRange('A125').setValue(
    'Kiểm tra đổi Status (đã khôi phục): trước ' + check.before +
    ', khi ghi Failed ' + check.mid +
    ', sau khôi phục ' + check.after +
    (check.ok ? ' — OK' : ' — LỆCH') +
    (check.row ? ' (dòng ' + check.row + ')' : '')
  );
  return { res: res, check: check };
}

function xayTongQuan(ss) {
  ARG = chonDau(damBaoSheet(ss, SHEET_NGUON));
  timNguon(ss).forEach((src) => damBaoTomTat(ss.getSheetByName(src.name)));
  const sources = timNguon(ss);
  sources.forEach((src) => {
    const sheet = ss.getSheetByName(src.name);
    veTomTat(sheet, src);
    noiKhoiViettel(sheet);
  });

  const report = timReport(ss);
  const nguon = damBaoSheet(ss, SHEET_NGUON);
  nguon.clear();
  nguon.getCharts().forEach((c) => nguon.removeChart(c));
  ghiNguon(ss, nguon, sources, report);

  let ov = ss.getSheetByName(SHEET_OVERVIEW);
  if (!ov) ov = ss.insertSheet(SHEET_OVERVIEW, 0);
  ov.getCharts().forEach((c) => ov.removeChart(c));
  ov.getRange('A1:Z500').breakApart();
  ov.clearConditionalFormatRules();
  ov.getRange('A1:Z500').clear();
  const layout = veDashboard(ss, ov, sources, report);

  SpreadsheetApp.flush();
  const text = String(ov.getRange(layout.doiSoatRow, 1).getDisplayValue());
  const doiSoat = { ok: text.indexOf(': OK') >= 0, text: text };
  nguon.hideSheet();
  ov.setTabColor(NAVY);
  ss.setActiveSheet(ov);
  ss.moveActiveSheet(1);
  const dn = sources.find((s) => s.name === 'Đăng nhập') || null;
  return {
    ok: doiSoat.ok,
    sheets: sources.map((s) => s.name),
    doiSoat: doiSoat,
    dangNhap: dn ? { statusCol: dn.statusCol, idCol: dn.idCol, mode: dn.mode, dataStart: dn.dataStart } : null,
    coReport: !!report,
    coSeverity: false,
  };
}

const TT_TITLE = 'TỔNG HỢP KẾT QUẢ';
const TT_ROWS = 9;
const TT_LABELS = ['Nhóm', 'Tổng', 'Pass', 'Fail', 'Blocked', 'Not Run', 'In Progress', 'Skipped', 'Khác', 'Pass Rate'];
const TT_STATUS = ['Pass', 'Fail', 'Blocked', 'Not Run', 'In Progress', 'Skipped', 'Khác'];
const TT_GROUPS = ['Tất cả', 'P0', 'P1', 'P2', 'P3', 'Chưa gán'];
const TT_PRIO = ['P0', 'P1', 'P2', 'P3', 'Chưa gán'];
const TT_FROZEN_MAX = 12;

// Bảng tổng hợp nằm cố định ở A1:J8 của mọi sheet test case. Dòng 3 là Tất cả, dòng 4–8 là
// P0 · P1 · P2 · P3 · Chưa gán. Cột: B Tổng · C Pass · D Fail · E Blocked · F Not Run ·
// G In Progress · H Skipped · I Khác · J Pass Rate. Tổng quan đọc thẳng các ô này.
function damBaoTomTat(sheet) {
  let them = 0;
  let tu = 1;
  if (String(sheet.getRange(1, 1).getValue()).trim() !== TT_TITLE) {
    them = TT_ROWS;
  } else if (String(sheet.getRange(2, 1).getValue()).trim() !== TT_LABELS[0]) {
    them = TT_ROWS - 4;
    tu = 4;
  }
  if (!them) return false;
  sheet.insertRowsBefore(tu, them);
  const top = sheet.getRange(1, 1, TT_ROWS, sheet.getMaxColumns());
  top.breakApart();
  top.clear();
  top.clearDataValidations();
  return true;
}

function veTomTat(sheet, src) {
  const n = TT_LABELS.length;
  const g = TT_GROUPS.length;
  if (sheet.getMaxColumns() < n) sheet.insertColumnsAfter(sheet.getMaxColumns(), n - sheet.getMaxColumns());
  sheet.getRange(1, 1, 1, n).breakApart();
  sheet.getRange(1, 1, 1, n).merge().setValue(TT_TITLE)
    .setBackground(NAVY).setFontColor('#ffffff').setFontWeight('bold').setHorizontalAlignment('left');
  sheet.getRange(2, 1, 1, n).setValues([TT_LABELS])
    .setBackground('#F4F7FA').setFontColor('#5F6B7A').setFontWeight('bold').setHorizontalAlignment('center');
  const body = sheet.getRange(3, 1, g, n);
  body.clearContent();
  sheet.getRange(3, 1, g, 1).setValues(TT_GROUPS.map((x) => [x]));
  sheet.getRange(3, 2).setFormula(congThucTomTat(src));
  for (let i = 0; i < g; i++) {
    const r = 3 + i;
    sheet.getRange(r, n).setFormula(locFormula('=IF(B' + r + '-F' + r + '<=0,"N/A",C' + r + '/(B' + r + '-F' + r + '))'));
  }
  body.setFontWeight('normal').setFontSize(10).setHorizontalAlignment('center').setBackground('#FFFFFF').setFontColor('#37474F');
  sheet.getRange(3, 1, g, 1).setFontWeight('bold').setHorizontalAlignment('left');
  sheet.getRange(3, 1, 1, n).setFontWeight('bold').setFontSize(12).setFontColor(NAVY);
  sheet.getRange(3, 2, g, n - 2).setNumberFormat('#,##0');
  sheet.getRange(3, n, g, 1).setNumberFormat('0.0%');
  sheet.getRange('C3').setBackground(PASS_BG).setFontColor(PASS_FG);
  sheet.getRange('D3').setBackground(FAIL_BG).setFontColor(FAIL_FG);
  sheet.getRange('E3').setBackground(BLOCK_BG).setFontColor(BLOCK_FG);
  sheet.getRange('F3').setBackground(NR_BG).setFontColor(NR_FG);
  sheet.getRange(2, 1, g + 1, n).setBorder(true, true, true, true, true, true, '#D0D7DE', SpreadsheetApp.BorderStyle.SOLID);
  sheet.setFrozenRows(src.dataStart - 1 <= TT_FROZEN_MAX ? src.dataStart - 1 : 0);
}

function congThucTomTat(src) {
  const r = (col) => colLetter(col) + src.dataStart + ':' + colLetter(col);
  const stR = src.statusCol ? r(src.statusCol) : '""';
  const raw0 = src.statusFallbackCol
    ? 'IF(TRIM(' + stR + '&"")="",' + r(src.statusFallbackCol) + ',' + stR + ')'
    : stR;
  const prR = src.priorityCol ? r(src.priorityCol) : '""';
  const ok = src.mode === 'priority'
    ? 'REGEXMATCH(TRIM(' + prR + '&""),"^P[0-3]$")*1'
    : 'REGEXMATCH(id,"^\\S+$")*REGEXMATCH(id,"\\d")*(LEFT(id,1)<>"#")';
  const dong = (m) => 'HSTACK(SUM(' + m + '),' + TT_STATUS.map((s) => 'SUM(' + m + '*(st="' + s + '"))').join(',') + ')';
  const nhom = ['ok'].concat(TT_PRIO.map((p) => 'ok*(pr="' + p + '")')).map(dong).join(',');
  return locFormula('=ARRAYFORMULA(LET(id,IFERROR(TRIM(' + r(src.idCol) + '&""),""),raw,IFERROR(' + raw0 + ',""),ok,' + ok +
    ',st,' + statusExpr('raw') +
    ',pu,UPPER(TRIM(IFERROR(' + prR + ',"")&"")),pr,IF(REGEXMATCH(pu,"^P[0-3]$"),pu,"Chưa gán")' +
    ',VSTACK(' + nhom + ')))');
}

// Khối thông tin của sheet format Viettel (Số trường hợp kiểm thử đạt (P)...) trỏ về bảng tổng hợp.
function noiKhoiViettel(sheet) {
  const rows = Math.min(sheet.getLastRow(), 30);
  const cols = Math.min(sheet.getLastColumn(), 6);
  if (rows < 1 || cols < 2) return;
  const grid = sheet.getRange(1, 1, rows, cols).getValues();
  const map = [['không đạt', 'D3'], ['đạt (p)', 'C3'], ['đang xem xét', 'G3'], ['chưa thực hiện', 'F3'], ['tổng số trường hợp', 'B3']];
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[r].length - 1; c++) {
      const nhan = String(grid[r][c] || '').trim().toLowerCase();
      if (nhan.indexOf('số trường hợp kiểm thử') < 0) continue;
      const hit = map.find((m) => nhan.indexOf(m[0]) >= 0);
      if (hit) sheet.getRange(r + 1, c + 2).setFormula('=' + hit[1]);
    }
  }
}

function timNguon(ss) {
  const out = [];
  ss.getSheets().forEach((sheet) => {
    const name = sheet.getName();
    if (SKIP_SHEETS[name] || name.charAt(0) === '_') return;
    const lastCol = Math.min(Math.max(sheet.getLastColumn(), 1), 20);
    const scanRows = Math.min(Math.max(sheet.getLastRow(), 1), 30);
    const grid = sheet.getRange(1, 1, scanRows, lastCol).getValues();
    let headerRow = 0;
    let headers = null;
    for (let r = 0; r < grid.length; r++) {
      const idColTry = cotTheo(grid[r], (h) => h === 'id' || h === 'mã trường hợp kiểm thử');
      const statusTry = cotUuTien(grid[r], ['kết quả dev', 'status', 'trạng thái', 'kết quả hiện tại']);
      const prioTry = cotTheo(grid[r], (h) => h === 'độ ưu tiên' || h === 'priority' || h === 'ưu tiên');
      if (idColTry && (statusTry || prioTry)) {
        headerRow = r + 1;
        headers = grid[r];
        break;
      }
    }
    if (!headerRow) return;
    const idCol = cotTheo(headers, (h) => h === 'id' || h === 'mã trường hợp kiểm thử');
    const statusCol = cotUuTien(headers, ['kết quả dev', 'status', 'trạng thái', 'kết quả hiện tại']);
    const priorityCol = cotTheo(headers, (h) => h === 'độ ưu tiên' || h === 'priority' || h === 'ưu tiên');
    const severityCol = cotTheo(headers, (h) => h === 'severity' || h.indexOf('mức nghiêm') >= 0 || h.indexOf('mức độ lỗi') >= 0);
    if (!idCol) return;
    let dataStart = headerRow + 1;
    let statusFallbackCol = 0;
    if (headerRow < scanRows) {
      const sub = grid[headerRow];
      for (let c = 0; c < sub.length; c++) {
        if (String(sub[c]).trim().toLowerCase() === 'lần 1') statusFallbackCol = c + 1;
      }
      if (statusFallbackCol) dataStart = headerRow + 2;
    }
    const mode = chonCheDo(sheet, dataStart, idCol, priorityCol);
    if (mode === 'priority' && !priorityCol) return;
    if (mode === 'id' && !idCol) return;
    out.push({
      name: name,
      idCol: idCol,
      statusCol: statusCol,
      statusFallbackCol: statusFallbackCol,
      priorityCol: priorityCol,
      severityCol: severityCol,
      dataStart: dataStart,
      mode: mode,
    });
  });
  return out;
}

function chonCheDo(sheet, dataStart, idCol, priorityCol) {
  const last = sheet.getLastRow();
  const n = Math.max(last - dataStart + 1, 0);
  if (n <= 0) return 'id';
  const ids = sheet.getRange(dataStart, idCol, n, 1).getValues();
  const mau = Math.min(n, 40);
  const prios = priorityCol ? sheet.getRange(dataStart, priorityCol, mau, 1).getValues() : [];
  let goodId = 0;
  let prioHit = 0;
  for (let i = 0; i < n; i++) {
    const id = String(ids[i][0]).trim();
    if (/^\S+$/.test(id) && /\d/.test(id) && id.charAt(0) !== '#') goodId++;
    if (i < mau) {
      const p = prios[i] ? String(prios[i][0]).trim() : '';
      if (/^P[0-3]$/.test(p)) prioHit++;
    }
  }
  if (goodId >= 3) return 'id';
  if (prioHit >= 3) return 'priority';
  return 'id';
}

function timReport(ss) {
  const sheet = ss.getSheetByName(SHEET_REPORT);
  if (!sheet || sheet.getLastRow() < 2) return null;
  const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  const dateCol = cotTheo(headers, (h) => h.indexOf('thời điểm') >= 0 || h.indexOf('ngày chạy') >= 0 || h === 'execution date' || h === 'date');
  const accountCol = cotTheo(headers, (h) => h.indexOf('tài khoản') >= 0 || h.indexOf('tester') >= 0 || h.indexOf('người chạy') >= 0 || h.indexOf('người test') >= 0);
  const statusCol = cotUuTien(headers, ['trạng thái', 'status', 'kết quả']);
  if (!dateCol || !statusCol) return null;
  return { name: sheet.getName(), dateCol: dateCol, accountCol: accountCol, statusCol: statusCol };
}

function cotTheo(headers, pred) {
  for (let i = 0; i < headers.length; i++) {
    const h = String(headers[i] || '').trim().toLowerCase();
    if (!h) continue;
    if (h.indexOf('mong đợi') >= 0 || h.indexOf('mong muốn') >= 0 || h.indexOf('thực tế') >= 0) continue;
    if (pred(h)) return i + 1;
  }
  return 0;
}

function cotUuTien(headers, prefs) {
  const lowered = headers.map((h) => String(h || '').trim().toLowerCase());
  for (let p = 0; p < prefs.length; p++) {
    const idx = lowered.indexOf(prefs[p]);
    if (idx >= 0) return idx + 1;
  }
  return 0;
}

const BLOCK = 2000;

function ghiNguon(ss, nguon, sources, report) {
  ARG = chonDau(nguon);
  nguon.getRange('Z2').setValue('sep=' + ARG);
  nguon.getRange('F1:H1').setValues([['Account', 'ReportStatus', 'RunDate']]);
  nguon.getRange('F1:H1').setFontWeight('bold').setFontColor('#ffffff').setBackground(NAVY);
  if (report) {
    const q = qName(report.name);
    const dateR = q + '!' + colLetter(report.dateCol) + '2:' + colLetter(report.dateCol) + '5000';
    const statR = q + '!' + colLetter(report.statusCol) + '2:' + colLetter(report.statusCol) + '5000';
    const hasDate = call('LEN', [call('TRIM', [dateR + '&""'])]);
    if (report.accountCol) {
      const accR = q + '!' + colLetter(report.accountCol) + '2:' + colLetter(report.accountCol) + '5000';
      nguon.getRange('F2').setFormula('=' + call('ARRAYFORMULA', [
        call('IF', [hasDate + '=0', '""', call('IF', [call('TRIM', [accR + '&""']) + '=""', '"(trống)"', call('TRIM', [accR + '&""'])])]),
      ]));
    }
    nguon.getRange('G2').setFormula('=' + call('ARRAYFORMULA', [
      call('IF', [hasDate + '=0', '""', statusExpr(statR)]),
    ]));
    nguon.getRange('H2').setFormula('=' + call('ARRAYFORMULA', [
      call('IF', [hasDate + '=0', '""', call('INT', [dateR])]),
    ]));
  }
  if (!sources.length) {
    nguon.getRange('A1').setValue('Không có sheet test case');
    return;
  }
  sources.forEach((src, i) => {
    const row = 2 + i * BLOCK;
    const end = src.dataStart + BLOCK - 1;
    const q = qName(src.name);
    const idR = q + '!' + colLetter(src.idCol) + src.dataStart + ':' + colLetter(src.idCol) + end;
    const stR = src.statusCol ? (q + '!' + colLetter(src.statusCol) + src.dataStart + ':' + colLetter(src.statusCol) + end) : '""';
    const raw0 = src.statusFallbackCol
      ? call('IF', [call('TRIM', [stR + '&""']) + '=""', q + '!' + colLetter(src.statusFallbackCol) + src.dataStart + ':' + colLetter(src.statusFallbackCol) + end, stR])
      : stR;
    const raw = call('IFERROR', [raw0, '""']);
    const prR = src.priorityCol
      ? (q + '!' + colLetter(src.priorityCol) + src.dataStart + ':' + colLetter(src.priorityCol) + end)
      : '""';
    let pred;
    let idExpr;
    if (src.mode === 'priority') {
      pred = call('REGEXMATCH', [call('TRIM', [prR + '&""']), '"^P[0-3]$"']);
      idExpr = sheetString(src.name) + '&"-"&' + call('ROW', [prR]);
    } else {
      idExpr = call('IFERROR', [call('TRIM', [idR + '&""']), '""']);
      pred = '(' + call('REGEXMATCH', [idExpr, '"^\\S+$"']) + ')*(' + call('REGEXMATCH', [idExpr, '"\\d"']) + ')*(LEFT(' + idExpr + ARG + '1)<>"#")';
    }
    const prExpr = call('IF', [call('TRIM', [prR + '&""']) + '=""', '"(trống)"', call('TRIM', [prR + '&""'])]);
    const ten = sheetString(src.name);
    nguon.getRange(row, 1).setFormula('=' + call('ARRAYFORMULA', [call('IF', [pred, ten, '""'])]));
    nguon.getRange(row, 2).setFormula('=' + call('ARRAYFORMULA', [call('IF', [pred, idExpr, '""'])]));
    nguon.getRange(row, 3).setFormula('=' + call('ARRAYFORMULA', [call('IF', [pred, statusExpr(raw), '""'])]));
    nguon.getRange(row, 4).setFormula('=' + call('ARRAYFORMULA', [call('IF', [pred, prExpr, '""'])]));
  });
  nguon.getRange('A1:D1').setValues([['Module', 'ID', 'Status', 'Priority']]);
  nguon.getRange('A1:D1').setFontWeight('bold').setFontColor('#ffffff').setBackground(NAVY);
  const theoThuTu = thuTuModule(ss, sources);
  nguon.getRange(1, 10).setValue('ModuleOrder').setFontWeight('bold').setFontColor('#ffffff').setBackground(NAVY);
  if (theoThuTu.length) nguon.getRange(2, 10, theoThuTu.length, 1).setValues(theoThuTu.map((s) => [s.name]));
  nguon.setFrozenRows(1);
  nguon.setColumnWidth(1, 220);
  nguon.setColumnWidth(2, 180);
}

let ARG = ',';

function chonDau(sheet) {
  const cell = sheet.getRange('Z1');
  cell.setFormula('=SUM(1,1)');
  SpreadsheetApp.flush();
  if (Number(cell.getValue()) === 2) {
    cell.clearContent();
    return ',';
  }
  cell.setFormula('=SUM(1;1)');
  SpreadsheetApp.flush();
  cell.clearContent();
  return ';';
}

function call(name, list) {
  return name + '(' + list.join(ARG) + ')';
}

function boLocCase(src) {
  const q = qName(src.name);
  const start = src.dataStart;
  const idR = q + '!' + colLetter(src.idCol) + start + ':' + colLetter(src.idCol);
  const stR = src.statusCol ? (q + '!' + colLetter(src.statusCol) + start + ':' + colLetter(src.statusCol)) : '""';
  const raw0 = src.statusFallbackCol
    ? 'IF(TRIM(' + stR + '&"")="",' + q + '!' + colLetter(src.statusFallbackCol) + start + ':' + colLetter(src.statusFallbackCol) + ',' + stR + ')'
    : stR;
  const raw = 'IFERROR(' + raw0 + ',"")';
  const prR = src.priorityCol
    ? (q + '!' + colLetter(src.priorityCol) + start + ':' + colLetter(src.priorityCol))
    : '""';
  const prExpr = 'IF(TRIM(' + prR + '&"")="","(trống)",TRIM(' + prR + '&""))';
  const ten = sheetString(src.name);
  if (src.mode === 'priority') {
    const pred = 'REGEXMATCH(TRIM(' + prR + '&""),"^P[0-3]$")';
    const idExpr = ten + '&"-"&ROW(' + prR + ')';
    return 'IFERROR(FILTER({IF(' + pred + ',' + ten + ',),' + idExpr + ',' + statusExpr(raw) + ',' + prExpr + '},' + pred + '),{"","","",""})';
  }
  const idExpr = 'IFERROR(TRIM(' + idR + '&""),"")';
  const pred1 = 'REGEXMATCH(' + idExpr + ',"^\\S+$")';
  const pred2 = 'REGEXMATCH(' + idExpr + ',"\\d")';
  const pred3 = 'LEFT(' + idExpr + ',1)<>"#"';
  return 'IFERROR(FILTER({IF((' + pred1 + ')*(' + pred2 + ')*(' + pred3 + '),' + ten + ',),' + idExpr + ',' + statusExpr(raw) + ',' + prExpr + '},' + pred1 + ',' + pred2 + ',' + pred3 + '),{"","","",""})';
}

function statusExpr(raw) {
  const s = call('TRIM', ['(' + raw + ')&""']);
  const l = call('LOWER', [s]);
  return call('IF', [s + '=""', '"Not Run"',
    call('IF', [call('REGEXMATCH', [l, '"^(passed|pass|p|đạt|dat)$"']), '"Pass"',
    call('IF', [call('REGEXMATCH', [l, '"^(failed|fail|f|không đạt|khong dat)$"']), '"Fail"',
    call('IF', [call('REGEXMATCH', [l, '"^(blocked|block)$"']), '"Blocked"',
    call('IF', [call('REGEXMATCH', [l, '"^(skipped|bỏ qua|bo qua)$"']), '"Skipped"',
    call('IF', [call('REGEXMATCH', [l, '"^(in progress|đang chạy|dang chay|đang thực hiện|dang thuc hien|pe)$"']), '"In Progress"',
    call('IF', [call('REGEXMATCH', [l, '"not test|not run|chưa|chua"']), '"Not Run"', '"Khác"'])])])])])])]);
}

function chuanStatus(raw) {
  const s = String(raw || '').trim().toLowerCase();
  if (!s) return 'Not Run';
  if (/^(passed|pass|p|đạt|dat)$/.test(s)) return 'Pass';
  if (/^(failed|fail|f|không đạt|khong dat)$/.test(s)) return 'Fail';
  if (/^(blocked|block)$/.test(s)) return 'Blocked';
  if (/^(skipped|bỏ qua|bo qua)$/.test(s)) return 'Skipped';
  if (/^(in progress|đang chạy|dang chay|đang thực hiện|dang thuc hien|pe)$/.test(s)) return 'In Progress';
  if (/not test|not run|chưa|chua/.test(s)) return 'Not Run';
  return 'Khác';
}

function veDashboard(ss, ov, sources, report) {
  const coPrio = sources.some((s) => s.priorityCol);
  const coTester = !!(report && report.accountCol);
  const coTrend = !!report;

  ov.setHiddenGridlines(true);
  ov.setFrozenRows(6);
  ov.getRange('A1:I220').setFontFamily('Arial').setVerticalAlignment('middle');
  [32, 16, 14, 14, 14, 14, 14, 14, 16].forEach((w, i) => ov.setColumnWidth(i + 1, w * 8));
  ov.setColumnWidth(10, 24);

  ov.getRange('A1:I1').merge().setValue('QA Dashboard — Testcase MTTQ')
    .setBackground(NAVY).setFontColor('#ffffff').setFontSize(20).setFontWeight('bold').setHorizontalAlignment('left');
  ov.setRowHeight(1, 40);
  ov.getRange('A2:I2').merge().setValue('KPI, Status, Module và Priority là công thức trỏ vào bảng «' + TT_TITLE + '» ở dòng 1–8 của từng sheet test case. Đổi trạng thái hoặc Priority trên sheet thì số tự cập nhật, không cần điền tay. Tester và xu hướng là công thức đọc sheet Report. Thêm sheet chức năng mới: menu QA Dashboard > Cập nhật Tổng quan.')
    .setFontColor('#5F6B7A').setFontSize(9).setWrap(true).setBackground('#F7F9FB');
  ov.setRowHeight(2, 36);

  const kpiLabels = ['Total Test Case', 'Executed', 'Pass', 'Fail', 'Blocked', 'Not Run', 'Pass Rate', 'Fail Rate', 'Execution Rate'];
  ov.getRange(4, 1, 1, kpiLabels.length).setValues([kpiLabels])
    .setFontSize(9).setFontColor('#5F6B7A').setFontWeight('bold').setHorizontalAlignment('center').setBackground('#F4F7FA');
  ov.getRange('A5').setFormula('=SUM(B10:B16)');
  ov.getRange('B5').setFormula('=A5-B13-B15');
  ov.getRange('C5').setFormula('=B10');
  ov.getRange('D5').setFormula('=B11');
  ov.getRange('E5').setFormula('=B12');
  ov.getRange('F5').setFormula('=B13');
  ov.getRange('G5').setFormula('=IF(B5=0,"N/A",C5/B5)');
  ov.getRange('H5').setFormula('=IF(B5=0,"N/A",D5/B5)');
  ov.getRange('I5').setFormula('=IF(A5=0,"N/A",B5/A5)');
  ov.getRange('A5:F5').setNumberFormat('#,##0').setFontSize(20).setFontWeight('bold').setHorizontalAlignment('center');
  ov.getRange('G5:I5').setNumberFormat('0.0%').setFontSize(20).setFontWeight('bold').setHorizontalAlignment('center');
  ov.setRowHeight(5, 46);
  ov.getRange('A5').setBackground('#E3F2FD').setFontColor('#0D47A1');
  ov.getRange('B5').setBackground('#E8EAF6').setFontColor('#283593');
  ov.getRange('C5').setBackground(PASS_BG).setFontColor(PASS_FG);
  ov.getRange('D5').setBackground(FAIL_BG).setFontColor(FAIL_FG);
  ov.getRange('E5').setBackground(BLOCK_BG).setFontColor(BLOCK_FG);
  ov.getRange('F5').setBackground(NR_BG).setFontColor(NR_FG);
  ov.getRange('G5:I5').setBackground('#FFFFFF').setFontColor(NAVY);
  ov.getRange('A4:I5').setBorder(true, true, true, true, true, true, '#D0D7DE', SpreadsheetApp.BorderStyle.SOLID);
  datTen(ss, 'KPI_Total', ov.getRange('A5'));
  datTen(ss, 'KPI_Executed', ov.getRange('B5'));
  datTen(ss, 'KPI_Pass', ov.getRange('C5'));
  datTen(ss, 'KPI_Fail', ov.getRange('D5'));
  datTen(ss, 'KPI_Blocked', ov.getRange('E5'));
  datTen(ss, 'KPI_NotRun', ov.getRange('F5'));

  const theoThuTu = thuTuModule(ss, sources);
  const soModule = Math.max(sources.length, 1);
  const modStart = 21;
  const modEnd = modStart + soModule - 1;
  const cotStatus = { Pass: 'C', Fail: 'D', Blocked: 'E', 'Not Run': 'F' };
  const cotTomTat = { 'In Progress': 'G', Skipped: 'H', 'Khác': 'I' };
  const oTomTat = (src, cot, dong) => qName(src.name) + '!' + cot + (dong || 3);
  const congCacSheet = (cot, dong) => (theoThuTu.length
    ? '=SUM(' + theoThuTu.map((s) => oTomTat(s, cot, dong)).join(',') + ')'
    : '=0');

  tieuDe(ov, 8, 'Test Status');
  const statuses = TT_STATUS;
  ov.getRange('A9:B9').setValues([['Status', 'Số lượng']]);
  ov.getRange('A9:B9').setBackground(NAVY).setFontColor('#ffffff').setFontWeight('bold');
  statuses.forEach((name, i) => {
    ov.getRange(10 + i, 1).setValue(name);
    const cot = cotStatus[name];
    ov.getRange(10 + i, 2).setFormula(cot
      ? '=SUM(' + cot + modStart + ':' + cot + modEnd + ')'
      : congCacSheet(cotTomTat[name]));
  });
  ov.getRange('B10:B16').setNumberFormat('#,##0').setHorizontalAlignment('center');
  ov.getRange('A10:B16').setBorder(true, true, true, true, true, true, '#E6EAEF', SpreadsheetApp.BorderStyle.SOLID);
  ov.getRange('A17').setValue('Cộng status');
  ov.getRange('B17').setFormula('=SUM(B10:B16)').setNumberFormat('#,##0').setFontWeight('bold');
  ov.getRange('C17').setFormula('=IF(B17=A5,"Khớp Total","Lệch Total")');

  const statusColors = {
    Pass: [PASS_BG, PASS_FG],
    Fail: [FAIL_BG, FAIL_FG],
    Blocked: [BLOCK_BG, BLOCK_FG],
    'Not Run': [NR_BG, NR_FG],
    'In Progress': ['#E3F2FD', '#0D47A1'],
    Skipped: ['#F3E5F5', '#6A1B9A'],
    'Khác': ['#ECEFF1', '#455A64'],
  };
  const rules = [];
  Object.keys(statusColors).forEach((name) => {
    const pair = statusColors[name];
    rules.push(SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(name)
      .setBackground(pair[0]).setFontColor(pair[1]).setBold(true)
      .setRanges([ov.getRange('A10:A16')]).build());
    rules.push(SpreadsheetApp.newConditionalFormatRule()
      .whenFormulaSatisfied('=$A10="' + name + '"')
      .setBackground(pair[0]).setFontColor(pair[1])
      .setRanges([ov.getRange('B10:B16')]).build());
  });

  themBieuDo(ov, Charts.ChartType.PIE, ov.getRange('A9:B16'), 8, 11, 'Test Status', ['#2E7D32', '#C62828', '#EF6C00', '#9E9E9E', '#1565C0', '#6A1B9A', '#546E7A']);

  const modHead = 20;
  tieuDe(ov, 19, 'Tổng quan theo Module');
  ov.getRange(modHead, 1, 1, 8).setValues([['Module', 'Total', 'Pass', 'Fail', 'Blocked', 'Not Run', 'Pass Rate', 'Fail Rate']])
    .setBackground(NAVY).setFontColor('#ffffff').setFontWeight('bold').setHorizontalAlignment('center');
  theoThuTu.forEach((src, i) => {
    const r = modStart + i;
    const sheet = ss.getSheetByName(src.name);
    ov.getRange(r, 1).setRichTextValue(SpreadsheetApp.newRichTextValue()
      .setText(src.name).setLinkUrl('#gid=' + sheet.getSheetId()).build());
    ov.getRange(r, 2, 1, 5).setFormulas([['B', 'C', 'D', 'E', 'F'].map((c) => '=' + oTomTat(src, c))]);
    ov.getRange(r, 7).setFormula('=IF(B' + r + '-F' + r + '<=0,"N/A",C' + r + '/(B' + r + '-F' + r + '))');
    ov.getRange(r, 8).setFormula('=IF(B' + r + '-F' + r + '<=0,"N/A",D' + r + '/(B' + r + '-F' + r + '))');
  });
  ov.getRange(modStart, 2, soModule, 5).setNumberFormat('#,##0');
  ov.getRange(modStart, 7, soModule, 2).setNumberFormat('0.0%');
  rules.push(SpreadsheetApp.newConditionalFormatRule().whenNumberGreaterThan(0).setBackground(FAIL_BG).setFontColor(FAIL_FG).setRanges([ov.getRange(modStart, 4, soModule, 1)]).build());
  rules.push(SpreadsheetApp.newConditionalFormatRule().whenNumberGreaterThan(0).setBackground(BLOCK_BG).setFontColor(BLOCK_FG).setRanges([ov.getRange(modStart, 5, soModule, 1)]).build());
  rules.push(SpreadsheetApp.newConditionalFormatRule().whenNumberGreaterThan(0).setBackground(PASS_BG).setFontColor(PASS_FG).setRanges([ov.getRange(modStart, 3, soModule, 1)]).build());
  themBieuDoHai(ov, ov.getRange(modHead, 1, soModule + 1, 1), ov.getRange(modHead, 4, soModule + 1, 2), 19, 11, 'Fail / Blocked theo Module', Charts.ChartType.COLUMN, ['#C62828', '#EF6C00']);

  let cursor = modEnd + 2;
  let highlightPrio = '="N/A"';
  if (coPrio) {
    const prioTitle = cursor;
    const prioHead = cursor + 1;
    const prioStart = cursor + 2;
    const prioN = TT_PRIO.length;
    tieuDe(ov, prioTitle, 'Tổng quan theo Priority');
    ov.getRange(prioHead, 1, 1, 7).setValues([['Priority', 'Total', 'Pass', 'Fail', 'Blocked', 'Not Run', 'Pass Rate']])
      .setBackground(NAVY).setFontColor('#ffffff').setFontWeight('bold').setHorizontalAlignment('center');
    TT_PRIO.forEach((p, i) => {
      const r = prioStart + i;
      const dongTomTat = 4 + i;
      ov.getRange(r, 1).setValue(p);
      ov.getRange(r, 2, 1, 5).setFormulas([['B', 'C', 'D', 'E', 'F'].map((c) => congCacSheet(c, dongTomTat))]);
      ov.getRange(r, 7).setFormula('=IF(B' + r + '-F' + r + '<=0,"N/A",C' + r + '/(B' + r + '-F' + r + '))');
    });
    ov.getRange(prioStart, 2, prioN, 5).setNumberFormat('#,##0');
    ov.getRange(prioStart, 7, prioN, 1).setNumberFormat('0.0%');
    rules.push(SpreadsheetApp.newConditionalFormatRule().whenNumberGreaterThan(0).setBackground(FAIL_BG).setFontColor(FAIL_FG).setRanges([ov.getRange(prioStart, 4, prioN, 1)]).build());
    themBieuDoHai(ov, ov.getRange(prioHead, 1, prioN + 1, 1), ov.getRange(prioHead, 4, prioN + 1, 1), prioTitle, 11, 'Fail theo Priority', Charts.ChartType.BAR, ['#C62828']);
    highlightPrio = '=IF(COUNT(D' + prioStart + ':D' + (prioStart + prioN - 1) + ')=0,"N/A",IF(MAX(D' + prioStart + ':D' + (prioStart + prioN - 1) + ')=0,"Không có",INDEX(A' + prioStart + ':A' + (prioStart + prioN - 1) + ',MATCH(MAX(D' + prioStart + ':D' + (prioStart + prioN - 1) + '),D' + prioStart + ':D' + (prioStart + prioN - 1) + ',0))))';
    cursor = prioStart + prioN + 2;
  }

  if (coTester) {
    const testerN = 25;
    tieuDe(ov, cursor, 'Theo tài khoản chạy');
    ov.getRange(cursor + 1, 1, 1, 6).merge().setValue('Nguồn: sheet Report. Mỗi dòng là một lần chạy. Chỉ thống kê, không đánh giá năng lực.')
      .setFontColor('#5F6B7A').setFontSize(9).setBackground('#F7F9FB');
    ov.getRange(cursor + 2, 1, 1, 6).setValues([['Tester', 'Executed', 'Pass', 'Fail', 'Blocked', 'Pass Rate']])
      .setBackground(NAVY).setFontColor('#ffffff').setFontWeight('bold').setHorizontalAlignment('center');
    const testerStart = cursor + 3;
    ov.getRange(testerStart, 1).setFormula(
      '=IFERROR(LET(accs,SORT(UNIQUE(FILTER(\'_Nguon\'!F2:F,\'_Nguon\'!F2:F<>"",\'_Nguon\'!G2:G<>"Not Run"))),' +
      'BYROW(accs,LAMBDA(a,LET(executed,COUNTIFS(\'_Nguon\'!F:F,a,\'_Nguon\'!G:G,"<>Not Run"),pass,COUNTIFS(\'_Nguon\'!F:F,a,\'_Nguon\'!G:G,"Pass"),fail,COUNTIFS(\'_Nguon\'!F:F,a,\'_Nguon\'!G:G,"Fail"),blocked,COUNTIFS(\'_Nguon\'!F:F,a,\'_Nguon\'!G:G,"Blocked"),HSTACK(a,executed,pass,fail,blocked,IF(executed<=0,"N/A",pass/executed)))))),"")'
    );
    ov.getRange(testerStart, 2, testerN, 4).setNumberFormat('#,##0');
    ov.getRange(testerStart, 6, testerN, 1).setNumberFormat('0.0%');
    rules.push(SpreadsheetApp.newConditionalFormatRule().whenNumberGreaterThan(0).setBackground(FAIL_BG).setFontColor(FAIL_FG).setRanges([ov.getRange(testerStart, 4, testerN, 1)]).build());
    cursor = testerStart + testerN + 2;
  }

  if (coTrend) {
    const trendN = 22;
    tieuDe(ov, cursor, 'Xu hướng Execution');
    ov.getRange(cursor + 1, 1, 1, 6).merge().setValue('Nguồn: sheet Report, gom theo ngày chạy. Executed không tính Not test / Not Run.')
      .setFontColor('#5F6B7A').setFontSize(9).setBackground('#F7F9FB');
    ov.getRange(cursor + 2, 1, 1, 6).setValues([['Date', 'Executed', 'Pass', 'Fail', 'Blocked', 'Pass Rate']])
      .setBackground(NAVY).setFontColor('#ffffff').setFontWeight('bold').setHorizontalAlignment('center');
    const trendStart = cursor + 3;
    ov.getRange(trendStart, 1).setFormula(
      '=IFERROR(LET(days,SORT(UNIQUE(FILTER(\'_Nguon\'!H2:H,\'_Nguon\'!H2:H<>"",\'_Nguon\'!G2:G<>"Not Run"))),' +
      'BYROW(days,LAMBDA(d,LET(executed,COUNTIFS(\'_Nguon\'!H:H,d,\'_Nguon\'!G:G,"<>Not Run"),pass,COUNTIFS(\'_Nguon\'!H:H,d,\'_Nguon\'!G:G,"Pass"),fail,COUNTIFS(\'_Nguon\'!H:H,d,\'_Nguon\'!G:G,"Fail"),blocked,COUNTIFS(\'_Nguon\'!H:H,d,\'_Nguon\'!G:G,"Blocked"),HSTACK(d,executed,pass,fail,blocked,IF(executed<=0,"N/A",pass/executed)))))),"")'
    );
    ov.getRange(trendStart, 1, trendN, 1).setNumberFormat('dd/MM/yyyy');
    ov.getRange(trendStart, 2, trendN, 4).setNumberFormat('#,##0');
    ov.getRange(trendStart, 6, trendN, 1).setNumberFormat('0.0%');
    themBieuDo(ov, Charts.ChartType.LINE, ov.getRange(cursor + 2, 1, trendN + 1, 4), cursor, 11, 'Xu hướng theo ngày', ['#283593', '#2E7D32', '#C62828']);
    cursor = trendStart + trendN + 2;
  }

  tieuDe(ov, cursor, 'Testing Highlights');
  const hi = cursor + 1;
  const lines = [
    ['Tổng số testcase', '=A5'],
    ['Số testcase Fail', '=D5'],
    ['Số testcase Blocked', '=E5'],
    ['Số testcase chưa chạy', '=F5'],
    ['Module có nhiều Fail nhất', '=IF(COUNT(D' + modStart + ':D' + modEnd + ')=0,"N/A",IF(MAX(D' + modStart + ':D' + modEnd + ')=0,"Không có",INDEX(A' + modStart + ':A' + modEnd + ',MATCH(MAX(D' + modStart + ':D' + modEnd + '),D' + modStart + ':D' + modEnd + ',0))))'],
    ['Module có nhiều Blocked nhất', '=IF(COUNT(E' + modStart + ':E' + modEnd + ')=0,"N/A",IF(MAX(E' + modStart + ':E' + modEnd + ')=0,"Không có",INDEX(A' + modStart + ':A' + modEnd + ',MATCH(MAX(E' + modStart + ':E' + modEnd + '),E' + modStart + ':E' + modEnd + ',0))))'],
    ['Priority có nhiều Fail nhất', highlightPrio],
    ['Severity có nhiều Fail nhất', '="N/A"'],
    ['Pass Rate hiện tại', '=G5'],
    ['Fail Rate hiện tại', '=H5'],
  ];
  lines.forEach((pair, i) => {
    const r = hi + i;
    ov.getRange(r, 1).setValue(pair[0]).setFontColor('#37474F');
    ov.getRange(r, 2).setFormula(pair[1]).setFontWeight('bold');
  });
  ov.getRange(hi, 2, 4, 1).setNumberFormat('#,##0');
  ov.getRange(hi + 8, 2, 2, 1).setNumberFormat('0.0%');
  ov.getRange(hi, 1, lines.length, 2).setBorder(true, true, true, true, true, true, '#E6EAEF', SpreadsheetApp.BorderStyle.SOLID);
  ov.getRange(hi + 1, 1).setBackground(FAIL_BG);
  ov.getRange(hi + 2, 1).setBackground(BLOCK_BG);
  ov.getRange(hi + 3, 1).setBackground(NR_BG);
  const doiSoatRow = hi + lines.length + 2;
  const nC = (s) => 'COUNTIF(\'_Nguon\'!C2:C,"' + s + '")';
  ov.getRange(doiSoatRow, 1).setFormula(
    '="Đối soát với từng dòng case: "&IF(AND(A5=COUNTIF(\'_Nguon\'!A2:A,"?*"),C5=' + nC('Pass') + ',D5=' + nC('Fail') +
    ',E5=' + nC('Blocked') + ',F5=' + nC('Not Run') + '),"OK","LỆCH")&" — Total "&A5&", Pass "&C5&", Fail "&D5&", Blocked "&E5&", Not Run "&F5',
  ).setFontWeight('bold').setFontColor(PASS_FG);
  rules.push(SpreadsheetApp.newConditionalFormatRule().whenTextContains('LỆCH').setFontColor(FAIL_FG).setBackground(FAIL_BG)
    .setRanges([ov.getRange(doiSoatRow, 1)]).build());
  ov.setConditionalFormatRules(rules);
  ov.getRange(doiSoatRow + 2, 1).setValue('Dấu phân cách công thức: ' + ARG);
  suaDau(ov);
  return { doiSoatRow: doiSoatRow };
}

function locFormula(formula) {
  if (ARG !== ';') return formula;
  let out = '';
  let quoted = false;
  for (let i = 0; i < formula.length; i++) {
    const ch = formula[i];
    if (ch === '"') quoted = !quoted;
    out += (ch === ',' && !quoted) ? ';' : ch;
  }
  return out;
}

function suaDau(sheet) {
  if (ARG !== ';') return;
  const range = sheet.getDataRange();
  const formulas = range.getFormulas();
  for (let r = 0; r < formulas.length; r++) {
    for (let c = 0; c < formulas[r].length; c++) {
      const f = formulas[r][c];
      if (!f || f.indexOf(',') < 0) continue;
      const body = f.charAt(0) === '=' ? f.slice(1) : f;
      const next = '=' + locFormula(body);
      if (next !== f) range.getCell(r + 1, c + 1).setFormula(next);
    }
  }
}

function tieuDe(ov, row, text) {
  ov.getRange(row, 1, 1, 9).merge().setValue(text)
    .setBackground('#E8EEF4').setFontColor(NAVY).setFontSize(13).setFontWeight('bold');
  ov.setRowHeight(row, 28);
}

function themBieuDo(ov, type, range, row, col, title, colors) {
  const chart = ov.newChart()
    .setChartType(type)
    .addRange(range)
    .setPosition(row, col, 0, 0)
    .setOption('title', title)
    .setOption('width', 460)
    .setOption('height', 280)
    .setOption('legend', { position: 'right' })
    .setOption('backgroundColor', '#ffffff')
    .setOption('colors', colors);
  if (type === Charts.ChartType.PIE) chart.setOption('pieHole', 0.5);
  ov.insertChart(chart.build());
}

function themBieuDoHai(ov, labelRange, seriesRange, row, col, title, type, colors) {
  const chart = ov.newChart()
    .setChartType(type)
    .addRange(labelRange)
    .addRange(seriesRange)
    .setPosition(row, col, 0, 0)
    .setOption('title', title)
    .setOption('width', 520)
    .setOption('height', 300)
    .setOption('legend', { position: 'bottom' })
    .setOption('backgroundColor', '#ffffff')
    .setOption('colors', colors)
    .setOption('isStacked', false);
  ov.insertChart(chart.build());
}

function thuDoiStatus(ss) {
  const sheet = ss.getSheetByName('Dashboard công khai');
  if (!sheet) return { ok: false, error: 'Không có sheet Dashboard công khai', before: '', mid: '', after: '' };
  const meta = cotCuaSheet(sheet);
  const idCol = meta.idCol || 1;
  const stCol = meta.statusCol;
  if (!stCol) return { ok: false, error: 'Không có cột Kết quả Dev', before: '', mid: '', after: '' };
  const start = (meta.headerRow || 1) + 1;
  const last = Math.min(sheet.getLastRow(), start + 800);
  const ids = sheet.getRange(start, idCol, last - start + 1, 1).getValues();
  const sts = sheet.getRange(start, stCol, last - start + 1, 1).getValues();
  let row = -1;
  for (let i = 0; i < ids.length; i++) {
    const id = String(ids[i][0] || '').trim();
    const st = String(sts[i][0] || '').trim();
    if (/^\S+$/.test(id) && /\d/.test(id) && st === '') {
      row = i + start;
      break;
    }
  }
  if (row < 0) return { ok: false, error: 'Không thấy case Not Run', before: '', mid: '', after: '' };
  const cell = sheet.getRange(row, stCol);
  const kpi = ss.getRangeByName('KPI_Fail');
  const before = Number(kpi.getValue()) || 0;
  try {
    cell.setValue('Failed');
    SpreadsheetApp.flush();
    Utilities.sleep(4000);
    const mid = Number(kpi.getValue()) || 0;
    cell.setValue('');
    SpreadsheetApp.flush();
    Utilities.sleep(4000);
    const after = Number(kpi.getValue()) || 0;
    return { ok: mid === before + 1 && after === before, row: row, before: before, mid: mid, after: after };
  } catch (err) {
    cell.setValue('');
    return { ok: false, error: String(err), row: row, before: before, mid: '', after: '' };
  }
}

function datTen(ss, name, range) {
  const existing = ss.getNamedRanges();
  for (let i = 0; i < existing.length; i++) {
    if (existing[i].getName() === name) existing[i].remove();
  }
  ss.setNamedRange(name, range);
}

function damBaoSheet(ss, name) {
  return ss.getSheetByName(name) || ss.insertSheet(name);
}

function qName(name) {
  return "'" + String(name).replace(/'/g, "''") + "'";
}

function sheetString(name) {
  return '"' + String(name).replace(/"/g, '""') + '"';
}

function colLetter(n) {
  let s = '';
  let x = n;
  while (x > 0) {
    const m = (x - 1) % 26;
    s = String.fromCharCode(65 + m) + s;
    x = Math.floor((x - 1) / 26);
  }
  return s;
}

// ---------------------------------------------------------------------------
// Sheet chức năng theo format Viettel (viettel_testcases.xlsx). Không đụng sheet
// Tổng quan / Report cũ: các sheet đó vẫn theo format 11 cột.
// Payload: { chucNang, tenManHinh, prefix, items:[...], sheetFail?, ghiDe? }
//   item: { type:'info', text, url } | { type:'yellow'|'white'|'sec'|'l1'|'l2'|'plain', text }
//       | { type:'tc', n, b, c, d, j, k, l, m, n2 }   (b=mục đích, c=bước, d=kết quả mong muốn,
//         j=Requirement, k=ưu tiên, l=kỹ thuật, m=coverage, n2=mã cũ)
// ---------------------------------------------------------------------------
const VT_FONT = 'Times New Roman';
const VT_COLS = 14;
const VT_WIDTHS = [105, 355, 395, 375, 110, 120, 110, 195, 155, 210, 80, 80, 150, 110];
const VT_FILL = { head: '#00CCFF', green: '#CCFFCC', yellow: '#FFFF00', l1: '#F8CBAD', l2: '#E2EFDA', white: '#FFFFFF', fail: '#FF5555' };
const VT_FIRST = 12;
const VT_LAST_ROW = 3000;

function taoSheetViettel(ss, b) {
  need(b, ['chucNang', 'tenManHinh', 'prefix', 'items']);
  if (b.chucNang.length > 31) throw new Error('Tên sheet tối đa 31 ký tự');

  let sheet = ss.getSheetByName(b.chucNang);
  if (sheet && !b.ghiDe) throw new Error('Đã có sheet ' + b.chucNang + '. Gửi ghiDe:true để dựng lại.');
  if (sheet) {
    sheet.getRange(1, 1, sheet.getMaxRows(), sheet.getMaxColumns()).breakApart().clearDataValidations();
    sheet.clear();
  } else {
    const extra = ss.getSheetByName(SHEET_EXTRA);
    sheet = extra ? ss.insertSheet(b.chucNang, extra.getIndex() - 1) : ss.insertSheet(b.chucNang);
  }
  if (sheet.getMaxColumns() < VT_COLS) sheet.insertColumnsAfter(sheet.getMaxColumns(), VT_COLS - sheet.getMaxColumns());
  const bodyRows = b.items.length;
  const lastBody = VT_FIRST + bodyRows - 1;
  if (sheet.getMaxRows() < lastBody + 5) sheet.insertRowsAfter(sheet.getMaxRows(), lastBody + 5 - sheet.getMaxRows());

  sheet.setTabColor('#4A86E8');
  VT_WIDTHS.forEach((w, i) => sheet.setColumnWidth(i + 1, w));
  sheet.getRange(1, 1, lastBody + 5, VT_COLS)
    .setFontFamily(VT_FONT).setFontSize(13).setVerticalAlignment('middle').setWrap(true).setBackground('#FFFFFF');

  // Khối thông tin dòng 1-8
  sheet.getRange('C1:D1').merge().setValue('KỊCH BẢN KIỂM THỬ *').setFontWeight('bold').setHorizontalAlignment('center');
  const last = VT_LAST_ROW;
  sheet.getRange(2, 3, 7, 2).setValues([
    ['Tên màn hình/Tên chức năng', b.tenManHinh],
    ['Mã trường hợp kiểm thử', b.prefix],
    ['Số trường hợp kiểm thử đạt (P)', '=COUNTIF(E' + VT_FIRST + ':E' + last + ',"P")'],
    ['Số trường hợp kiểm thử không đạt (F)', '=COUNTIF(E' + VT_FIRST + ':E' + last + ',"F")'],
    ['Số trường hợp kiểm thử đang xem xét (PE)', '=COUNTIF(E' + VT_FIRST + ':E' + last + ',"PE")'],
    ['Số trường hợp kiểm thử chưa thực hiện ', '=D8-D4-D5-D6'],
    ['Tổng số trường hợp kiểm thử', '=COUNTIF(A' + VT_FIRST + ':A' + last + ',"' + b.prefix + '_*")'],
  ]);
  sheet.getRange('C2:C8').setFontWeight('bold');
  sheet.getRange('D2:D3').setFontWeight('bold').setHorizontalAlignment('center');
  sheet.getRange('D4:D8').setBackground(VT_FILL.green).setHorizontalAlignment('center');
  sheet.getRange('C2:D8').setBorder(true, true, true, true, true, true, '#000000', SpreadsheetApp.BorderStyle.SOLID);

  // Hai dòng tiêu đề 10-11
  sheet.getRange(10, 1, 2, VT_COLS).setValues([
    ['Mã trường hợp kiểm thử', 'Mục đích kiểm thử', 'Các bước thực hiện', 'Kết quả mong muốn', 'Chrome 114.0', '', '',
      'Kết quả hiện tại', 'Mã lỗi', 'Requirement / Rule Ref', 'Độ ưu tiên', 'Kỹ thuật', 'Coverage Category', 'Mã cũ (blueprint)'],
    ['', '', '', '', 'Lần 1', 'Lần 2', 'Lần 3', '', '', '', '', '', '', ''],
  ]);
  [1, 2, 3, 4, 8, 9, 10, 11, 12, 13, 14].forEach((c) => sheet.getRange(10, c, 2, 1).merge());
  sheet.getRange('E10:G10').merge();
  sheet.getRange(10, 1, 2, VT_COLS).setBackground(VT_FILL.head).setFontWeight('bold').setHorizontalAlignment('center')
    .setBorder(true, true, true, true, true, true, '#000000', SpreadsheetApp.BorderStyle.SOLID);

  // Thân bảng: dựng mảng giá trị một lần
  const body = [];
  const rowsOf = { sec: [], yellow: [], white: [], l1: [], l2: [], plain: [], tc: [], info: [] };
  b.items.forEach((it, idx) => {
    const r = VT_FIRST + idx;
    rowsOf[it.type].push(r);
    if (it.type === 'tc') {
      body.push(['="' + b.prefix + '_"&TEXT(ROW()-' + (r - it.n) + ',"00")', it.b, it.c, it.d, '', '', '', '', '',
        it.j || '', it.k || '', it.l || '', it.m || '', it.n2 || '']);
    } else {
      const row = new Array(VT_COLS).fill('');
      row[1] = it.text;
      body.push(row);
    }
  });
  const bodyRange = sheet.getRange(VT_FIRST, 1, bodyRows, VT_COLS);
  bodyRange.setValues(body);
  bodyRange.setBorder(true, true, true, true, true, true, '#000000', SpreadsheetApp.BorderStyle.SOLID);
  sheet.getRange(VT_FIRST, 1, bodyRows, 1).setBackground(VT_FILL.green).setHorizontalAlignment('center');
  sheet.getRange(VT_FIRST, 5, bodyRows, 3).setHorizontalAlignment('center').setFontSize(12);
  [9, 11, 12, 14].forEach((c) => sheet.getRange(VT_FIRST, c, bodyRows, 1).setHorizontalAlignment('center'));

  // Dòng gộp B:I theo cấp
  const style = {
    info: { fill: VT_FILL.white, bold: true, italic: true, left: false },
    yellow: { fill: VT_FILL.yellow, bold: true, italic: true, left: true },
    white: { fill: VT_FILL.white, bold: true, italic: true, left: false },
    sec: { fill: VT_FILL.green, bold: true, italic: true, left: false },
    l1: { fill: VT_FILL.l1, bold: true, italic: false, left: true },
    l2: { fill: VT_FILL.l2, bold: true, italic: false, left: true },
    plain: { fill: VT_FILL.white, bold: false, italic: false, left: true },
  };
  Object.keys(style).forEach((t) => {
    rowsOf[t].forEach((r) => {
      const rg = sheet.getRange(r, 2, 1, 8);
      rg.merge().setBackground(style[t].fill).setFontWeight(style[t].bold ? 'bold' : 'normal')
        .setFontStyle(style[t].italic ? 'italic' : 'normal').setHorizontalAlignment(style[t].left ? 'left' : 'center');
    });
  });
  // Dòng thông tin truy cập: căn trái, có liên kết
  b.items.forEach((it, idx) => {
    if (it.type !== 'info') return;
    const r = VT_FIRST + idx;
    sheet.getRange(r, 2).setHorizontalAlignment('left');
    if (it.url && it.text.indexOf(it.url) >= 0) {
      const i0 = it.text.indexOf(it.url);
      sheet.getRange(r, 2).setRichTextValue(
        SpreadsheetApp.newRichTextValue().setText(it.text).setLinkUrl(i0, i0 + it.url.length, it.url).build(),
      );
    }
    sheet.setRowHeight(r, 80);
  });

  // Chữ P / F / PE ở Lần 1-3
  if (rowsOf.tc.length) {
    const rule = SpreadsheetApp.newDataValidation().requireValueInList(['P', 'F', 'PE'], true).setAllowInvalid(true).build();
    const rules = b.items.map((it) => (it.type === 'tc' ? [rule, rule, rule] : [null, null, null]));
    sheet.getRange(VT_FIRST, 5, bodyRows, 3).setDataValidations(rules);
  }

  sheet.setFrozenRows(11);
  SpreadsheetApp.flush();
  sheet.autoResizeRows(VT_FIRST + 1, bodyRows - 1);

  let failInfo = null;
  if (b.sheetFail) failInfo = taoSheetFailViettel(ss, b.sheetFail, b.chucNang);
  return { ok: true, sheet: b.chucNang, soTC: rowsOf.tc.length, soDongNhom: bodyRows - rowsOf.tc.length, fail: failInfo };
}

function taoSheetFailViettel(ss, name, source) {
  let sheet = ss.getSheetByName(name);
  if (sheet) {
    sheet.getRange(1, 1, sheet.getMaxRows(), sheet.getMaxColumns()).breakApart().clearDataValidations();
    sheet.clear();
  } else {
    sheet = ss.insertSheet(name, ss.getSheetByName(source).getIndex());
  }
  if (sheet.getMaxColumns() < 10) sheet.insertColumnsAfter(sheet.getMaxColumns(), 10 - sheet.getMaxColumns());
  sheet.setTabColor('#FF0000');
  [90, 355, 415, 280, 90, 90, 90, 465, 140, 175].forEach((w, i) => sheet.setColumnWidth(i + 1, w));
  sheet.getRange(1, 1, 22, 10).setFontFamily(VT_FONT).setFontSize(13).setVerticalAlignment('middle').setWrap(true);
  sheet.getRange(1, 1, 2, 10).setValues([
    ['Mã trường hợp kiểm thử', 'Mục đích kiểm thử', 'Các bước thực hiện', 'Kết quả mong muốn', 'Chrome 114.0', '', '',
      'Kết quả hiện tại', 'Trạng thái thực tế', 'Comment'],
    ['', '', '', '', 'Lần 1', 'Lần 2', 'Lần 3', '', '', ''],
  ]);
  [1, 2, 3, 4, 8, 9, 10].forEach((c) => sheet.getRange(1, c, 2, 1).merge());
  sheet.getRange('E1:G1').merge();
  sheet.getRange(1, 1, 2, 10).setBackground(VT_FILL.fail).setFontWeight('bold').setHorizontalAlignment('center')
    .setBorder(true, true, true, true, true, true, '#000000', SpreadsheetApp.BorderStyle.SOLID);
  sheet.getRange('A3').setFormula(
    "=IFERROR(FILTER('" + source + "'!A" + VT_FIRST + ':H' + VT_LAST_ROW + ",'" + source + "'!E" + VT_FIRST + ':E' + VT_LAST_ROW + '="F"),"")',
  );
  sheet.getRange('A3:J22').setBorder(true, true, true, true, true, true, '#000000', SpreadsheetApp.BorderStyle.SOLID);
  sheet.getRange('I3:I22').setFontWeight('bold').setHorizontalAlignment('center').setDataValidation(
    SpreadsheetApp.newDataValidation()
      .requireValueInList(['Testing', 'Pending', 'Fail', 'Reject', 'Doing', 'Dev OK', 'Notpass', 'Pass'], true)
      .setAllowInvalid(false).build(),
  );
  sheet.setFrozenRows(2);
  return name;
}
