/**
 * Ma trận buổi sáng đã gộp vào sheet «30 Chấm công».
 * Không tạo sheet riêng «31 Ma trận sáng», không xóa sheet chấm công.
 */
import ExcelJS from 'exceljs';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const XLSX = path.join(__dirname, '..', 'testcase_SmartAttend.xlsx');

async function main() {
  if (!fs.existsSync(XLSX)) throw new Error(`Không thấy ${XLSX}`);
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(XLSX);
  const ws = wb.getWorksheet('30 Chấm công') || wb.getWorksheet('30 Chấm công E2E');
  if (!ws) throw new Error('Không thấy sheet «30 Chấm công». Không tự tạo sheet mới.');
  console.log(JSON.stringify({
    ok: true,
    skipped: true,
    sheet: ws.name,
    reason: 'Ma trận buổi sáng đã nằm trong sheet «30 Chấm công». Ghi lại bằng ghi-matrix-vao-cham-cong.mjs.',
  }, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
