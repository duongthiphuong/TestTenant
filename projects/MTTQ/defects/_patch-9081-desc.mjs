import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const envTxt = fs.readFileSync(path.join(repo, '.env'), 'utf8');
let pat = '';
for (const line of envTxt.split(/\r?\n/)) {
  const m = line.trim().match(/^(?:export\s+)?AZURE_DEVOPS_PAT\s*=\s*(.*)$/);
  if (m) pat = m[1].trim().replace(/^['"]|['"]$/g, '');
}
const auth = `Basic ${Buffer.from(':' + pat).toString('base64')}`;
const desc = [
  '<p><strong>Các bước thực hiện:</strong></p>',
  '<ol>',
  '<li>Đăng nhập quản trị → menu Báo cáo → tab «Tự lập báo cáo» → «Sinh từ hệ thống».</li>',
  '<li>Điền Tiêu đề; chọn Đơn vị báo cáo, Mẫu báo cáo, Khoảng thời gian, Cấp xử lý, Lĩnh vực (không để mặc định).</li>',
  '<li>Bấm «Xóa bộ lọc».</li>',
  '</ol>',
  '<p><strong>Thực tế:</strong><br/>Tiêu đề về trống; các droplist (Đơn vị báo cáo, Mẫu báo cáo, Cấp xử lý, Lĩnh vực) và Khoảng thời gian vẫn giữ giá trị đã chọn.</p>',
  '<p><strong>Mong muốn:</strong><br/>«Xóa bộ lọc» reset toàn bộ bộ lọc: tiêu đề trống và mọi droplist/khoảng thời gian về mặc định (Tất cả / trống).</p>',
].join('');

const res = await fetch('https://dev.azure.com/bpn25106/Portal/_apis/wit/workitems/9081?api-version=7.1', {
  method: 'PATCH',
  headers: { Authorization: auth, 'Content-Type': 'application/json-patch+json' },
  body: JSON.stringify([{ op: 'replace', path: '/fields/System.Description', value: desc }]),
});
const text = await res.text();
if (!res.ok) throw new Error(`${res.status} ${text}`);
const j = JSON.parse(text);
console.log(JSON.stringify({ id: j.id, area: j.fields['System.AreaPath'], rev: j.rev }, null, 2));
