import ExcelJS from 'exceljs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));

function cellInfo(cell) {
  if (cell == null) return null;
  const v = cell.value;
  let shown = v;
  if (v && typeof v === 'object') {
    if (v.richText) shown = v.richText.map((t) => t.text).join('');
    else if (v.text) shown = v.text;
    else if (v.result !== undefined) shown = { formula: v.formula, result: v.result };
    else if (v instanceof Date) shown = v.toISOString();
    else shown = JSON.stringify(v);
  }
  return {
    addr: cell.address,
    type: cell.type,
    numFmt: cell.numFmt || '',
    value: shown,
  };
}

async function dump(file) {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(path.join(dir, file));
  const out = {
    file,
    creator: wb.creator,
    sheets: wb.worksheets.map((s) => ({ name: s.name, state: s.state, rowCount: s.rowCount, actualRowCount: s.actualRowCount, columnCount: s.columnCount })),
    names: [],
    comments: [],
  };
  wb.definedNames.model && (out.names = wb.definedNames.model);
  try {
    out.names = Object.keys(wb.definedNames || {});
  } catch {}

  const defined = [];
  wb.definedNames.forEach?.((ranges, name) => defined.push({ name, ranges }));
  if (!defined.length && wb.definedNames.model) {
    out.definedNames = wb.definedNames.model;
  } else {
    out.definedNames = defined;
  }

  for (const ws of wb.worksheets) {
    const validations = [];
    const dv = ws.dataValidations?.model || ws.dataValidations;
    if (dv) {
      for (const [sqref, rule] of Object.entries(dv)) {
        validations.push({
          sqref,
          type: rule.type,
          formulae: rule.formulae,
          allowBlank: rule.allowBlank,
          showErrorMessage: rule.showErrorMessage,
          showInputMessage: rule.showInputMessage,
          errorStyle: rule.errorStyle,
          promptTitle: rule.promptTitle,
          prompt: rule.prompt,
          error: rule.error,
          operator: rule.operator,
        });
      }
    }
    out[ws.name] = { validations, merged: ws._merges ? Object.keys(ws._merges) : [], autoFilter: ws.autoFilter || null };

    const rows = [];
    ws.eachRow({ includeEmpty: false }, (row, n) => {
      if (ws.name === 'HoSo_Import' && n > 8 && n < 630) return;
      if (ws.name === 'DanhMuc' && n > 25 && n < 180) return;
      const cells = [];
      row.eachCell({ includeEmpty: false }, (cell) => cells.push(cellInfo(cell)));
      rows.push({ n, cells });
    });
    out[ws.name].rows = rows;

    if (ws.name === 'DanhMuc') {
      const cols = { A: [], D: [], G: [], J: [], M: [], P: [], R: [] };
      ws.eachRow({ includeEmpty: false }, (row, n) => {
        if (n === 1) return;
        for (const col of Object.keys(cols)) {
          const c = row.getCell(col);
          const info = cellInfo(c);
          if (info && info.value !== '' && info.value != null) cols[col].push({ n, v: info.value, type: info.type });
        }
      });
      out[ws.name].catalogs = Object.fromEntries(
        Object.entries(cols).map(([k, arr]) => [k, { count: arr.length, values: arr }]),
      );
    }

    if (ws.name === 'TinhHuong_Mau') {
      const sample = [];
      for (let r = 1; r <= 12; r++) {
        const row = ws.getRow(r);
        const cells = [];
        for (let c = 1; c <= 21; c++) {
          const cell = row.getCell(c);
          if (cell.value == null || cell.value === '') continue;
          cells.push(cellInfo(cell));
        }
        sample.push({ r, cells });
      }
      out[ws.name].sampleTyped = sample;
      // comments
      ws.eachRow((row) => {
        row.eachCell((cell) => {
          if (cell.note) out.comments.push({ sheet: ws.name, addr: cell.address, note: cell.note });
        });
      });
    }
  }

  // header exact codes
  const h = wb.getWorksheet('HoSo_Import').getRow(1);
  out.headers = [];
  for (let c = 1; c <= 21; c++) {
    const v = String(h.getCell(c).value ?? '');
    out.headers.push({
      col: c,
      text: v,
      codes: [...v].map((ch) => ch.charCodeAt(0)),
      len: v.length,
    });
  }
  const h2 = wb.getWorksheet('TinhHuong_Mau').getRow(1);
  out.headersMau = [];
  for (let c = 1; c <= 21; c++) {
    const v = String(h2.getCell(c).value ?? '');
    out.headersMau.push({ col: c, text: v, len: v.length });
  }
  return out;
}

const uat = await dump('mau-import-uat-20261211.xlsx');
const prod = await dump('mau-import-prod-20261211.xlsx');

function slimCatalog(d) {
  const c = d.DanhMuc.catalogs;
  return Object.fromEntries(Object.entries(c).map(([k, v]) => [k, v.values.map((x) => x.v)]));
}

const uatCat = slimCatalog(uat);
const prodCat = slimCatalog(prod);
const diffs = {};
for (const k of Object.keys(uatCat)) {
  const a = uatCat[k];
  const b = prodCat[k] || [];
  diffs[k] = {
    uat: a.length,
    prod: b.length,
    onlyUat: a.filter((x) => !b.includes(x)),
    onlyProd: b.filter((x) => !a.includes(x)),
    sameOrder: JSON.stringify(a) === JSON.stringify(b),
  };
}

const report = {
  uatSheets: uat.sheets,
  prodSheets: prod.sheets,
  uatNames: uat.definedNames,
  prodNames: prod.definedNames,
  uatHeaders: uat.headers,
  prodHeaders: prod.headers,
  uatHeadersMau: uat.headersMau,
  prodHeadersMau: prod.headersMau,
  uatValidationsHoSo: uat.HoSo_Import.validations,
  prodValidationsHoSo: prod.HoSo_Import.validations,
  uatValidationsMau: uat.TinhHuong_Mau.validations,
  prodValidationsMau: prod.TinhHuong_Mau.validations,
  uatSample: uat.TinhHuong_Mau.sampleTyped,
  prodSample: prod.TinhHuong_Mau.sampleTyped,
  uatComments: uat.comments,
  catalogsUat: uat.DanhMuc.catalogs,
  catalogsProdCounts: Object.fromEntries(Object.entries(prod.DanhMuc.catalogs).map(([k, v]) => [k, v.count])),
  diffs,
  uatHoSoRows: uat.HoSo_Import.rows,
  prodHoSoFirst: prod.HoSo_Import.rows.slice(0, 4),
  danhMucHeaderUat: uat.DanhMuc.rows.find((r) => r.n === 1),
  danhMucHeaderProd: prod.DanhMuc.rows.find((r) => r.n === 1),
  uatMerged: { h: uat.HoSo_Import.merged, t: uat.TinhHuong_Mau.merged, d: uat.DanhMuc.merged },
  filterMauUat: uat.TinhHuong_Mau.autoFilter,
};

fs.writeFileSync(path.join(dir, '_dump-phan1.json'), JSON.stringify(report, null, 2));
console.log('wrote', path.join(dir, '_dump-phan1.json'));
console.log(JSON.stringify({ diffs, headers: uat.headers.map((h) => h.text), validations: uat.HoSo_Import.validations.map((v) => ({ sqref: v.sqref, type: v.type, formulae: v.formulae, showErrorMessage: v.showErrorMessage })), mauVal: uat.TinhHuong_Mau.validations, prodMauVal: prod.TinhHuong_Mau.validations, namesUat: uat.definedNames, namesProd: prod.definedNames }, null, 2));
