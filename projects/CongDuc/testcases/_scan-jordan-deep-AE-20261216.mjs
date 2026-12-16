import ExcelJS from "exceljs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const XLSX = path.join(path.dirname(fileURLToPath(import.meta.url)), "testcase_CongDuc.xlsx");
const marker = "2026-12-16";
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

const wb = new ExcelJS.Workbook();
await wb.xlsx.readFile(XLSX);

const issues = [];
const p0 = [];
const all = [];

for (const name of sheets) {
  const ws = wb.getWorksheet(name);
  let inDeep = false;
  ws.eachRow((r, i) => {
    if (i === 1) return;
    const id = String(r.getCell(1).value || "").trim();
    if (id.includes("DEEP") && id.includes(marker)) {
      inDeep = true;
      return;
    }
    if (id.includes("›") && !id.includes("DEEP")) {
      inDeep = false;
      return;
    }
    if (!inDeep) return;
    if (!/^[A-Z]/.test(id) || id.includes("›")) return;

    const nameC = String(r.getCell(3).value || "");
    const pri = String(r.getCell(4).value || "");
    const pre = String(r.getCell(5).value || "");
    const data = String(r.getCell(6).value || "");
    const steps = String(r.getCell(7).value || "");
    const exp = String(r.getCell(8).value || "");
    const tech = String(r.getCell(9).value || "");
    const cov = String(r.getCell(10).value || "");
    const blob = pre + data + steps + exp + nameC;
    const row = { sheet: name, id, pri, tech, cov, nameC: nameC.slice(0, 90) };
    all.push(row);
    if (pri === "P0") p0.push({ sheet: name, id, name: nameC.slice(0, 80) });

    const creates =
      /Tạo |tạo |Thêm |Nhập kho|Xuất kho|Ghi lãi|Nộp |Đối soát|phiếu|Ghi nhận|Lưu thành công|CRUD/i.test(
        nameC + steps,
      ) && /QA-AUTOTEST/i.test(blob);
    if (creates && !/cleanup|Cleanup|hoàn tác|★|CLEANUP|dọn|Restore|trả lại|Trả /i.test(blob)) {
      issues.push({ sev: "Crit", ...row, issue: "Tạo/biến động data thiếu ★ cleanup/verify" });
    }
    if (tech === "BVA" && !/ASSUMPTION|đọc từ UI|PENDING|BLOCKED SPEC|min hiển thị|min trên UI/i.test(blob)) {
      issues.push({ sev: "Med", ...row, issue: "BVA thiếu ASSUMPTION / đọc min từ UI" });
    }
    if (tech === "BVA" && /min/i.test(blob) && !/min-1|min − 1|min−1|min\+1|min \+ 1/i.test(blob)) {
      issues.push({ sev: "Med", ...row, issue: "BVA min chưa đủ bộ biên (min-1 / min / min+1)" });
    }
    if (/«abc» hoặc số âm|chữ\/âm|chữ hoặc âm/i.test(data) || (/abc/.test(data) && /âm/.test(data))) {
      issues.push({ sev: "Crit", ...row, issue: "Hai invalid trong 1 TC (chữ + âm) — phải tách" });
    }
    if (
      /Quỹ|Nộp|số dư|TM |TG |tiền mặt.*tăng|tăng đúng/i.test(nameC) &&
      /tăng|giảm|nộp|đối chiếu/i.test(nameC + steps) &&
      !/snapshot|Ghi số dư|đối chiếu trước|Ghi dư|Ghi tồn trước/i.test(steps + pre)
    ) {
      issues.push({ sev: "High", ...row, issue: "Biến động quỹ/tồn thiếu snapshot trước" });
    }
    if (/Decode được thì|hoặc chặn theo rule|Hoặc chặn rõ, hoặc lưu OK/i.test(exp) && !/Not test|BLOCKED|PENDING|OBS/i.test(exp)) {
      issues.push({ sev: "Med", ...row, issue: "Expected lưỡng khả chưa gắn Not test/BLOCKED/OBS rõ" });
    }
  });
}

console.log(JSON.stringify({ totalDeep: all.length, p0: p0.length, issues: issues.length, p0List: p0, issues }, null, 2));
