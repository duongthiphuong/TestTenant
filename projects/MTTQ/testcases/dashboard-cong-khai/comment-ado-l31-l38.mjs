// Ghi kết quả recheck + regression lên ADO #8116 (L-31) và #8189 (L-38). Không đổi trạng thái (đã Done).
// --thu: chỉ đọc trạng thái, không ghi.
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const ado = require('../../../../.claude/skills/log-bug/scripts/ado-client.js');
const fs = require('node:fs');
for (const l of fs.readFileSync(new URL('../../../../.env', import.meta.url), 'utf8').split(/\r?\n/)) {
  const m = l.match(/^\s*([A-Z_]+)\s*=\s*(.*)\s*$/);
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
}
const org = process.env.AZURE_DEVOPS_ORG || ado.loadRouting().org;
const auth = 'Basic ' + Buffer.from(':' + process.env.AZURE_DEVOPS_PAT).toString('base64');
const thu = process.argv.includes('--thu');
const R = 'projects/MTTQ/results/dashboard-cong-khai/';
const NOI_DUNG = {
  8116: `QA recheck 06/10/2026 — VERIFIED. Đối chứng PUB01_095 + PUB01_167 PASS; case gốc (droplist Trạng thái trang chủ công khai không lặp option) PASS 3/3 lượt, mỗi lượt context mới. Regression vòng 1+2 (62 phép lọc đơn + 68 tổ hợp/khoảng ngày, đối chiếu dữ liệu gốc 655 hồ sơ): khớp 130/130. Bằng chứng trong kho QA: ${R}202610061817-verify-l31-l38/ và ${R}202610061836-regression-l31-l38/. Đã gỡ khỏi BUG-LIST.md.`,
  8189: `QA recheck 06/10/2026 — VERIFIED. Lọc Địa bàn «Phường Thục Phán» (đơn và 3 tổ hợp) không còn hồ sơ địa bàn khác/trống, PASS 3/3 lượt; 6 hồ sơ lệch hôm 02/10 vẫn công khai, địa bàn vẫn trống nhưng không còn lọt vào kết quả. Tổng giảm 67 → 26 do dữ liệu UAT đổi (đếm độc lập 26/655). Regression vòng 1+2 (56 địa bàn + 6 trạng thái + 68 tổ hợp/khoảng ngày): khớp 130/130. Bằng chứng: ${R}202610061817-verify-l31-l38/ và ${R}202610061836-regression-l31-l38/. Đã gỡ khỏi BUG-LIST.md.`,
};
for (const [id, text] of Object.entries(NOI_DUNG)) {
  const w = await (await fetch(`https://dev.azure.com/${org}/_apis/wit/workitems/${id}?api-version=7.1`, { headers: { Authorization: auth } })).json();
  const f = w.fields || {};
  console.log(id, f['System.TeamProject'], f['System.WorkItemType'], f['System.State'], '|', (f['System.Title'] || w.message || '').slice(0, 90));
  if (thu || !f['System.TeamProject']) continue;
  const r = await fetch(`https://dev.azure.com/${org}/${encodeURIComponent(f['System.TeamProject'])}/_apis/wit/workItems/${id}/comments?api-version=7.1-preview.4`, {
    method: 'POST', headers: { Authorization: auth, 'Content-Type': 'application/json' }, body: JSON.stringify({ text }),
  });
  console.log(id, 'comment HTTP', r.status);
}
