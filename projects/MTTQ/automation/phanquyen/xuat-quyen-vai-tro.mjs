// Xuất quyền thực tế của từng vai trò trên UAT (màn /admin/Identity/Roles → modal Quyền) để BA chốt.
// Chỉ đọc: mọi request không phải GET bị chặn ở trình duyệt (trừ đăng nhập).
// Chạy: node projects/MTTQ/automation/phanquyen/xuat-quyen-vai-tro.mjs   (cần MTTQ_ADMIN_PASS trong biến môi trường)
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { xuatQuyenExcel } from './xuat-quyen-excel.mjs';

const BASE = 'https://ubmattran-caobang.ddns.net';
const DIR = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(DIR, '../../../..');
const now = new Date();
const pad = (x) => String(x).padStart(2, '0');
const ngay = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}`;
const OUT_DOC = path.join(REPO, 'projects/MTTQ/docs/phanquyen');
const OUT_EV = path.join(REPO, 'projects/MTTQ/results/phanquyen', `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}-quyen-vai-tro`);
fs.mkdirSync(OUT_EV, { recursive: true });
if (!process.env.MTTQ_ADMIN_PASS) throw new Error('Thiếu MTTQ_ADMIN_PASS');

const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1600, height: 1000 }, locale: 'vi-VN' });
const blocked = [];
await ctx.route('**/*', (r) => {
  const q = r.request();
  if (q.method() === 'GET' || /\/Account\/Login/i.test(q.url())) return r.continue();
  blocked.push(`${q.method()} ${q.url().replace(BASE, '')}`); return r.abort();
});
const p = await ctx.newPage();
await p.goto(BASE + '/admin/Account/Login', { waitUntil: 'domcontentloaded' });
await p.fill('input[name="LoginInput.UserNameOrEmailAddress"]', 'admin');
await p.fill('input[name="LoginInput.Password"]', process.env.MTTQ_ADMIN_PASS);
await Promise.all([p.waitForURL((u) => !/Login/i.test(u.toString()), { timeout: 40000 }).catch(() => {}), p.click('button[type=submit]')]);
if (/Login/i.test(p.url())) throw new Error('admin không đăng nhập được');

const resRoles = await p.goto(BASE + '/admin/Identity/Roles', { waitUntil: 'networkidle' });
if (new URL(p.url()).origin !== BASE || resRoles?.status() !== 200) throw new Error(`Cổng môi trường: ${p.url()} HTTP ${resRoles?.status()}`);
await p.waitForTimeout(1500);
await p.screenshot({ path: path.join(OUT_EV, 'man-vai-tro.png'), fullPage: true });
const uiRoles = await p.evaluate(() => [...document.querySelectorAll('table tbody tr')].map((tr) => tr.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean));

const get = async (u) => { const r = await p.request.get(BASE + u); if (r.status() !== 200) throw new Error(`GET ${u} HTTP ${r.status()}`); return r.json(); };
const roles = (await get('/api/identity/roles?MaxResultCount=1000')).items
  .map((x) => ({ name: x.name, isDefault: x.isDefault, isPublic: x.isPublic, isStatic: x.isStatic }))
  .sort((a, c) => a.name.localeCompare(c.name));

const perms = new Map(); // key = tên quyền → { group, groupName, name, displayName, parent, by: Set(role) }
const order = [];
for (const r of roles) {
  const t = await get(`/api/permission-management/permissions?providerName=R&providerKey=${encodeURIComponent(r.name)}`);
  for (const g of t.groups) {
    for (const x of g.permissions) {
      if (!perms.has(x.name)) { perms.set(x.name, { group: g.name, groupName: g.displayName, name: x.name, displayName: x.displayName, parent: x.parentName, by: new Set() }); order.push(x.name); }
      if (x.isGranted) perms.get(x.name).by.add(r.name);
    }
  }
}
// Số người dùng theo vai trò (chỉ đếm, không ghi tên/email)
const userCount = {};
try {
  let skip = 0; const all = [];
  for (;;) { const u = await get(`/api/identity/users?SkipCount=${skip}&MaxResultCount=1000`); all.push(...u.items); skip += u.items.length; if (!u.items.length || skip >= u.totalCount) break; }
  for (const u of all) {
    const rs = await get(`/api/identity/users/${u.id}/roles`);
    for (const r of rs.items) userCount[r.name] = (userCount[r.name] || 0) + 1;
  }
} catch (e) { userCount.__err = e.message; }
await b.close();

// E-01b: vệ sinh dữ liệu thu được
const ve = [];
if (!roles.length) ve.push('không đọc được vai trò nào');
if (perms.size < 20) ve.push(`chỉ có ${perms.size} quyền — nghi đọc nhầm`);
const sig = roles.map((r) => [...perms.values()].filter((x) => x.by.has(r.name)).map((x) => x.name).join(','));
if (roles.length > 2 && new Set(sig).size === 1) ve.push('mọi vai trò có bộ quyền giống hệt — nghi đọc lại cùng một vai trò');
if (ve.length) throw new Error('Dữ liệu thu được không sạch: ' + ve.join('; '));

const sha = execSync('git rev-parse --short HEAD', { cwd: REPO }).toString().trim();
const R = roles.map((r) => r.name);
const depth = (x) => { let d = 0; let c = x; while (c.parent && perms.get(c.parent)) { d += 1; c = perms.get(c.parent); } return d; };
const md = [];
md.push(`# Quyền thực tế của từng vai trò trên UAT — ${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()}`);
md.push('');
md.push('> **Mục đích:** đưa BA chốt quyền đúng của từng vai trò, làm căn cứ sửa kết quả mong đợi của các case phân quyền.');
md.push('> Đây là **ảnh chụp hiện trạng hệ thống**, không phải kỳ vọng nghiệp vụ. BA đánh dấu ô nào sai thì ghi vào cột/ghi chú tương ứng.');
md.push('');
md.push('## Dấu vân tay môi trường');
md.push(`- Màn: ${BASE}/admin/Identity/Roles (HTTP ${resRoles.status()}) · nguồn quyền: \`GET /api/permission-management/permissions?providerName=R&providerKey=<vai trò>\` (dữ liệu của modal «Quyền»)`);
md.push(`- Thời điểm: ${now.toISOString()} · tài khoản: admin_A (super admin) · commit repo: ${sha}`);
md.push(`- Chỉ đọc: request ghi bị chặn ở trình duyệt (${blocked.length}): ${blocked.slice(0, 5).join(' · ') || 'không'}`);
md.push(`- Ảnh màn vai trò: \`results/phanquyen/${path.basename(OUT_EV)}/man-vai-tro.png\` · bản Excel: \`docs/phanquyen/quyen-thuc-te-UAT-${ngay}.xlsx\``);
md.push('');
md.push(`## ${roles.length} vai trò`);
md.push('');
md.push('| Vai trò | Mặc định | Công khai | Tĩnh | Số người dùng | Số quyền được cấp |');
md.push('|---|:-:|:-:|:-:|--:|--:|');
for (const r of roles) md.push(`| \`${r.name}\` | ${r.isDefault ? '✓' : ''} | ${r.isPublic ? '✓' : ''} | ${r.isStatic ? '✓' : ''} | ${userCount.__err ? '?' : userCount[r.name] || 0} | ${[...perms.values()].filter((x) => x.by.has(r.name)).length} / ${perms.size} |`);
if (userCount.__err) md.push(`\n_Không đếm được người dùng: ${userCount.__err}_`);
md.push('');
md.push('## Ma trận vai trò × quyền');
md.push('');
md.push('✓ = được cấp · trống = không cấp. Quyền con thụt lề bằng «↳». Cột cuối để BA ghi chốt.');
let curGroup = '';
for (const k of order) {
  const x = perms.get(k);
  if (x.group !== curGroup) {
    curGroup = x.group;
    md.push('');
    md.push(`### ${x.groupName} (\`${x.group}\`)`);
    md.push('');
    md.push(`| Quyền | Mã | ${R.map((n) => `\`${n}\``).join(' | ')} | BA chốt |`);
    md.push(`|---|---|${R.map(() => ':-:').join('|')}|---|`);
  }
  md.push(`| ${'↳ '.repeat(depth(x))}${x.displayName} | \`${x.name}\` | ${R.map((n) => (x.by.has(n) ? '✓' : '')).join(' | ')} | |`);
}
md.push('');
md.push('## Danh sách quyền theo từng vai trò');
for (const r of roles) {
  const g = [...perms.values()].filter((x) => x.by.has(r.name));
  md.push('');
  md.push(`### \`${r.name}\` — ${g.length} quyền`);
  md.push('');
  if (!g.length) { md.push('_Không có quyền nào._'); continue; }
  const byGroup = {};
  for (const x of g) (byGroup[x.groupName] ||= []).push(`${x.displayName} (\`${x.name}\`)`);
  for (const [gn, list] of Object.entries(byGroup)) md.push(`- **${gn}:** ${list.join(' · ')}`);
}
md.push('');
md.push('## Vai trò hiển thị trên màn (đối chiếu)');
md.push('');
for (const u of uiRoles) md.push(`- ${u}`);
md.push('');
fs.mkdirSync(OUT_DOC, { recursive: true });
const mdFile = path.join(OUT_DOC, `quyen-thuc-te-UAT-${ngay}.md`);
fs.writeFileSync(mdFile, md.join('\n'));
const data = { at: now.toISOString(), roles, userCount, perms: order.map((k) => ({ ...perms.get(k), by: [...perms.get(k).by] })) };
fs.writeFileSync(path.join(OUT_EV, 'quyen.json'), JSON.stringify(data, null, 1));
xuatQuyenExcel(data, path.join(OUT_DOC, `quyen-thuc-te-UAT-${ngay}.xlsx`), { sha });
console.log(`${roles.length} vai trò · ${perms.size} quyền · ${path.relative(REPO, mdFile)}`);
console.log(roles.map((r) => `${r.name}: ${[...perms.values()].filter((x) => x.by.has(r.name)).length}`).join(' · '));
