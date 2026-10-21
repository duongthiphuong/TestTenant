import XLSX from 'xlsx';

const wb = XLSX.readFile('projects/Portal/testcases/testcase_Portal.xlsx');
for (const s of ['Wave 1 - Toa soan', 'Wave 2 - De thi TKB', 'Wave 3 - Quan tri']) {
  const ws = wb.Sheets[s];
  const rows = XLSX.utils.sheet_to_json(ws);
  const fails = rows.filter(r => r['Kết quả Dev'] === 'Failed');
  if (fails.length > 0) {
    console.log(`\n=== ${s} FAILS (${fails.length}) ===`);
    fails.forEach(f => console.log(`[${f.ID}] ${f['Tên Test Case (scenario)']}: ${f['Kết quả thực tế']}`));
  }
}
