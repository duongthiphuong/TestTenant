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
      taoSheetViettel: () => taoSheetViettel(ss, body),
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
