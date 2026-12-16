import ExcelJS from "exceljs";

const wb = new ExcelJS.Workbook();
await wb.xlsx.readFile("projects/CongDuc/testcases/testcase_CongDuc.xlsx");
const MARKER = "2026-12-16";
const sheets = [
  "DT-Quan-ly-cong-duc",
  "Tiep-nhan-CTV",
  "Man-hinh-khach",
  "Tra-cuu-CD",
  "DT-Quan-ly-thu",
  "DT-Quan-ly-chi",
  "DT-Quy",
  "DT-Doi-soat-ket",
  "DT-Hom-cong-duc",
  "DT-Cau-hinh-QR-Thanh-toan",
  "Mock-VTB",
  "ARCHIVE_Cong-duc-QR",
  "DT-Diem-tiep-nhan",
  "DT-Cho-nhap-tu-cong-duc",
  "DT-Kho-hien-vat",
  "DT-Loai-hien-vat",
  "DT-Bang-vang-cong-duc",
  "DT-Bao-cao-tai-chinh",
  "DT-Ky-tai-chinh",
  "DT-Tai-khoan-nhan",
];

const byPri = {};
const todo = [];
const idRe = /^[A-Za-z][A-Za-z0-9]*(_[A-Za-z0-9]+)*_\d+$/;

for (const name of sheets) {
  const ws = wb.getWorksheet(name);
  if (!ws) continue;
  let inDeep = false;
  ws.eachRow((r, i) => {
    if (i === 1) return;
    const id = String(r.getCell(1).value || "").trim();
    if (id.includes("DEEP") && id.includes(MARKER)) {
      inDeep = true;
      return;
    }
    if (id.includes("›") && !id.includes("DEEP")) {
      inDeep = false;
      return;
    }
    if (!inDeep) return;
    if (!idRe.test(id)) return;
    const pri = String(r.getCell(4).value || "") || "(none)";
    const actual = String(r.getCell(12).value || "");
    const done = /^\[(PASS|FAIL|BLOCKED|Not test)\]/i.test(actual);
    byPri[pri] ??= { n: 0, done: 0, todo: 0 };
    byPri[pri].n++;
    if (done) byPri[pri].done++;
    else {
      byPri[pri].todo++;
      todo.push({ sheet: name, id, pri });
    }
  });
}

console.log(JSON.stringify({ byPri, todoCount: todo.length, todo }, null, 2));
