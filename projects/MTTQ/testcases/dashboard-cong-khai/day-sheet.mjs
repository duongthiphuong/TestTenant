/**
 * Đẩy sheet «PUB-01 Dashboard công khai» và «Dashboard tổng quan» lên Google Sheet.
 * Tạo sheet Tổng quan quản trị trong workbook nếu chưa có, từ kịch bản TQ-01.1 … TQ-01.6.
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { ghiSheet } from '../../../../shared/workbook-mau/ghi-sheet.mjs';

const require = createRequire(import.meta.url);
const ExcelJS = require('C:/Users/Windows/AppData/Local/Temp/qc-xlsx/node_modules/exceljs');
const XLSX = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'testcase_MTTQ.xlsx');
const HOME = 'https://ubmattran-caobang.ddns.net/admin/Home';
const BATCH = 15;

const TQ_SHEET = 'Dashboard tổng quan';
const PUB_SHEET = 'PUB-01 Dashboard công khai';

function textOf(v) {
  if (v == null) return '';
  if (typeof v === 'object' && v.richText) return v.richText.map((t) => t.text).join('');
  if (typeof v === 'object' && v.text) return String(v.text);
  return String(v);
}
function lines(arr) {
  return arr.map((t, i) => `${i + 1}. ${t}`).join('\n');
}

const TQ = [
  {
    id: 'TQ01_001',
    ref: 'TQ-01.1',
    ten: 'Thẻ KPI và bảng trên cùng màn phải cùng một phạm vi',
    uuTien: 'P0',
    tienQuyet: `Mọi tài khoản mở được ${HOME}.`,
    testData: 'Toàn bộ tài khoản fixture và admin. Admin một mình không đủ vì Following = 0.',
    buoc: lines([
      'Đọc 4 thẻ KPI',
      'Đếm tổng bảng: (số trang − 1) × 10 + số dòng trang cuối',
      'Lọc Status = NEW, đếm lại',
      'Lặp cho CLASSIFIED_MTTQ, CLASSIFIED_HDND, ASSIGNED_UBND, IN_PROGRESS',
      'Đọc lại 4 thẻ. Thẻ đổi so với bước 1 thì dừng, ghi dữ liệu trôi',
    ]),
    mongDoi: 'Chờ xử lý bằng số dòng NEW. Đang xử lý bằng tổng 4 trạng thái giữa luồng. Chờ xử lý + Đang xử lý không lớn hơn tổng bảng. Lệch 1 hồ sơ là sai.',
    kyThuat: 'Data',
    coverage: 'Negative',
  },
  {
    id: 'TQ01_002',
    ref: 'TQ-01.2',
    ten: 'Thẻ Hoàn thành tháng này đếm được hồ sơ hoàn thành trong tháng',
    uuTien: 'P0',
    tienQuyet: 'Có ít nhất 1 hồ sơ tiếp nhận trong tháng hiện tại và đang ở PUBLIC_DONE.',
    testData: 'FromDate là ngày 1 của tháng hiện tại.',
    buoc: lines([
      'Đọc thẻ Hoàn thành tháng này',
      'Lọc Status = PUBLIC_DONE và FromDate = ngày 1 tháng này, đếm',
      'So thẻ với số vừa đếm',
    ]),
    mongDoi: 'Thẻ lớn hơn hoặc bằng số hồ sơ tiếp nhận trong tháng này mà nay đã hoàn thành. Thẻ nhỏ hơn số đó là sai.',
    kyThuat: 'Data',
    coverage: 'Negative',
  },
  {
    id: 'TQ01_003',
    ref: 'TQ-01.3',
    ten: 'Bộ lọc Trạng thái chỉ liệt kê trạng thái hợp lệ',
    uuTien: 'P1',
    tienQuyet: `Mở ${HOME}.`,
    testData: '8 mã: NEW, CLASSIFIED_MTTQ, CLASSIFIED_HDND, ASSIGNED_UBND, IN_PROGRESS, PUBLIC_DONE, CANCELLED, CENTRAL_FOLLOWING.',
    buoc: lines([
      'Đọc mọi option của select Trạng thái',
      'Đối chiếu với 8 mã quy trình',
      'Đối chiếu nguồn /admin/Catalog/StatusConfigs',
    ]),
    mongDoi: 'Dropdown chỉ có 8 trạng thái quy trình. Option lạ là danh mục trạng thái bị nhiễm dữ liệu rác.',
    kyThuat: 'Data',
    coverage: 'Negative',
  },
  {
    id: 'TQ01_004',
    ref: 'TQ-01.4',
    ten: 'Số liệu không vượt phạm vi hồ sơ tài khoản được thấy',
    uuTien: 'P0',
    tienQuyet: 'Đăng nhập từng tài khoản fixture.',
    testData: 'Toàn bộ tài khoản fixture và admin.',
    buoc: lines([
      'Đếm tổng bảng màn Tổng quan',
      'Gọi /api/app/petition với accessMode = Processing và Following, lấy totalCount',
      'So tổng bảng với Processing',
      'So từng thẻ với Processing + Following',
    ]),
    mongDoi: 'Tổng bảng bằng Processing. Không thẻ nào lớn hơn Processing + Following.',
    kyThuat: 'Security',
    coverage: 'Negative',
  },
  {
    id: 'TQ01_005',
    ref: 'TQ-01.5',
    ten: 'Biểu đồ Theo lĩnh vực khớp bảng khi lọc đúng lĩnh vực đó',
    uuTien: 'P1',
    tienQuyet: 'Tài khoản có ít nhất 1 lĩnh vực trên biểu đồ.',
    testData: 'Tối đa 8 lĩnh vực đang hiện trên biểu đồ.',
    buoc: lines([
      'Đọc từng cột: tên và số',
      'Ánh xạ tên sang CategoryId từ dropdown cùng màn',
      'Lọc CategoryId đó và đếm tổng bảng',
      'So với số trên cột',
    ]),
    mongDoi: 'Số trên cột bằng số dòng bảng sau khi lọc đúng lĩnh vực đó.',
    kyThuat: 'Data',
    coverage: 'Negative',
  },
  {
    id: 'TQ01_006',
    ref: 'TQ-01.6',
    ten: 'Biểu đồ theo tháng cộng lại bằng tổng bảng',
    uuTien: 'P1',
    tienQuyet: 'Tài khoản có biểu đồ theo tháng.',
    testData: '6 tháng gần nhất trên biểu đồ.',
    buoc: lines([
      'Cộng các cột của biểu đồ theo tháng',
      'Đếm tổng bảng',
      'Đọc lại KPI. KPI đổi thì dừng, ghi dữ liệu trôi',
      'So tổng cột với tổng bảng',
    ]),
    mongDoi: 'Tổng các cột bằng tổng bảng. Hai số lấy trên cùng một màn, cùng phạm vi.',
    kyThuat: 'Data',
    coverage: 'Negative',
  },
];

function sheetRows(ws) {
  const rows = [];
  ws.eachRow((row, i) => {
    if (i === 1) return;
    const id = textOf(row.getCell(1).value).trim();
    if (!id) return;
    if (!/^(PUB01|TQ01)_\d+$/.test(id)) {
      rows.push({ nhom: id });
      return;
    }
    const ten = textOf(row.getCell(3).value).trim();
    rows.push({
      id,
      ref: textOf(row.getCell(2).value),
      ten,
      uuTien: textOf(row.getCell(4).value),
      tienQuyet: textOf(row.getCell(5).value),
      testData: textOf(row.getCell(6).value),
      buoc: textOf(row.getCell(7).value),
      mongDoi: textOf(row.getCell(8).value),
      kyThuat: textOf(row.getCell(9).value),
      coverage: textOf(row.getCell(10).value),
    });
  });
  return rows;
}

function ensureTongQuan(wb) {
  if (wb.getWorksheet(TQ_SHEET)) return false;
  const ws = wb.addWorksheet(TQ_SHEET);
  const headers = ['ID', 'Requirement / Rule Ref', 'Tên Test Case (scenario)', 'Độ ưu tiên', 'Điều kiện tiên quyết', 'Test Data', 'Các bước thực hiện', 'Kết quả mong đợi', 'Kỹ thuật', 'Coverage Category', 'Kết quả Dev'];
  ws.addRow(headers);
  ws.addRow(['UC-01 Số liệu màn Tổng quan /admin/Home']);
  for (const tc of TQ) {
    ws.addRow([tc.id, tc.ref, tc.ten, tc.uuTien, tc.tienQuyet, tc.testData, tc.buoc, tc.mongDoi, tc.kyThuat, tc.coverage, '']);
  }
  return true;
}

async function day(name, rows) {
  let added = 0;
  let skipped = 0;
  for (let i = 0; i < rows.length; i += BATCH) {
    const slice = rows.slice(i, i + BATCH);
    const res = await ghiSheet('taoSheetChucNang', { chucNang: name, rows: slice });
    added += res.daThem || 0;
    skipped += res.boQuaViTrung || 0;
    console.log(`${name} lô ${i / BATCH + 1}: thêm ${res.daThem || 0}, bỏ trùng ${res.boQuaViTrung || 0}`);
  }
  return { added, skipped, cases: rows.filter((r) => r.id).length };
}

const wb = new ExcelJS.Workbook();
await wb.xlsx.readFile(XLSX);
const created = ensureTongQuan(wb);
if (created) {
  await wb.xlsx.writeFile(XLSX);
  console.log('Đã thêm sheet Dashboard tổng quan vào workbook');
}
const pub = sheetRows(wb.getWorksheet(PUB_SHEET));
const tq = sheetRows(wb.getWorksheet(TQ_SHEET));
if (!pub.length) throw new Error('Sheet PUB-01 trống');
console.log(`PUB ${pub.filter((r) => r.id).length} case, TQ ${tq.filter((r) => r.id).length} case`);
const a = await day(PUB_SHEET, pub);
const b = await day(TQ_SHEET, tq);
console.log(JSON.stringify({ pub: a, tongQuan: b }));
