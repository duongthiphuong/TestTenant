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
  const ids = sheet.getRange(1, 1, sheet.getLastRow(), 1).getValues();
  let row = -1;
  for (let i = 1; i < ids.length; i++) {
    if (String(ids[i][0]).trim() === b.id) { row = i + 1; break; }
  }
  if (row < 0) throw new Error('Không thấy ID ' + b.id + ' trong ' + b.chucNang);

  sheet.getRange(row, RESULT_COL).setValue(b.trangThai);
  damBaoCotThucTe(sheet);
  if (b.trangThai === 'Failed' || b.trangThai === 'Blocked') {
    const thucTe = b.thucTe || [b.bangChung, b.ghiChu].filter(Boolean).join(' | ');
    if (thucTe) sheet.getRange(row, ACTUAL_COL).setValue(thucTe).setWrap(true);
  } else {
    sheet.getRange(row, ACTUAL_COL).setValue('');
  }
  const note = [b.ghiChu, b.bangChung ? 'Bằng chứng: ' + b.bangChung : ''].filter(Boolean).join(' | ');
  ss.getSheetByName(SHEET_REPORT).appendRow([
    new Date(), b.moiTruong || '', b.taiKhoan || '', b.chucNang, b.id, b.trangThai, b.bug || '', note,
  ]);
  return { ok: true, row: row };
}

function damBaoCotThucTe(sheet) {
  const header = String(sheet.getRange(1, ACTUAL_COL).getValue() || '');
  if (header) return;
  sheet.getRange(1, ACTUAL_COL).setValue('Kết quả thực tế')
    .setFontWeight('bold').setFontColor('#ffffff').setBackground('#1F4E79').setWrap(true);
  sheet.setColumnWidth(ACTUAL_COL, 360);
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
      sheet.getRange(row, cot[k]).setValue(r[k]).setWrap(true);
    });
    n++;
  });
  return { ok: true, daGhi: n };
}

function dienThucTe(ss, b) {
  need(b, ['chucNang', 'rows']);
  const sheet = ss.getSheetByName(b.chucNang);
  if (!sheet) throw new Error('Không có sheet: ' + b.chucNang);
  damBaoCotThucTe(sheet);
  const ids = sheet.getRange(1, 1, sheet.getLastRow(), 1).getValues();
  const map = {};
  for (let i = 1; i < ids.length; i++) map[String(ids[i][0]).trim()] = i + 1;
  let n = 0;
  b.rows.forEach((r) => {
    const row = map[String(r.id || '').trim()];
    if (!row) return;
    sheet.getRange(row, ACTUAL_COL).setValue(r.thucTe || '').setWrap(true);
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
  ss.getSheetByName(SHEET_EXTRA).appendRow([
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

function themDongTongQuan(ss, name) {
  const ov = ss.getSheetByName(SHEET_OVERVIEW);
  const names = ov.getRange(4, 1, 50, 1).getValues();
  let lastRow = 3;
  for (let i = 0; i < names.length; i++) {
    const v = String(names[i][0]).trim();
    if (v === '') break;
    if (v === name) return;
    lastRow = 4 + i;
  }
  ov.insertRowAfter(lastRow);
  const r = lastRow + 1;
  const q = "'" + name + "'";
  ov.getRange(r, 1, 1, 8).setValues([[
    name,
    '=COUNTIF(' + q + '!A2:A' + MAX_ROW + ',"*_*")',
    '=COUNTIF(' + q + '!K2:K' + MAX_ROW + ',"Passed")',
    '=COUNTIF(' + q + '!K2:K' + MAX_ROW + ',"Failed")',
    '=COUNTIF(' + q + '!K2:K' + MAX_ROW + ',"Blocked")',
    '=B' + r + '-C' + r + '-D' + r + '-E' + r,
    '=IF(B' + r + '=0,0,C' + r + '/B' + r + ')',
    '=IF(COUNTIF(Report!D2:D' + MAX_ROW + ',A' + r + ')=0,"",MAXIFS(Report!A2:A' + MAX_ROW + ',Report!D2:D' + MAX_ROW + ',A' + r + '))',
  ]]);
  ov.getRange(r, 7).setNumberFormat('0%');
  ov.getRange(r, 8).setNumberFormat('dd/MM/yyyy HH:mm');
}
