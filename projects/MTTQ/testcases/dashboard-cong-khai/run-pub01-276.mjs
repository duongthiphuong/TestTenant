// PUB01_276 — «Đang tải có chỉ báo, không bấm chồng». Trang công khai, chỉ đọc, không đăng nhập.
// Mạng chậm giả lập bằng CDP (độ trễ chỉ bật sau khi trang đã tải xong) để kịp quan sát lúc danh sách đang tải.
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const BASE = 'https://ubmattran-caobang.ddns.net';
const DIR = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(DIR, '../../../..');
const LATENCY_MS = Number(process.env.LATENCY_MS || 3000);
const now = new Date();
const pad = (x) => String(x).padStart(2, '0');
const runId = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}${pad(now.getHours())}${pad(now.getMinutes())}`;
const OUT = path.join(REPO, 'projects/MTTQ/results/dashboard-cong-khai', `${runId}-pub01-276`);
fs.mkdirSync(path.join(OUT, 'evidence'), { recursive: true });
const rel = (f) => path.relative(path.join(REPO, 'projects/MTTQ'), f).replace(/\\/g, '/');

const DAU_HIEU = /Đang tải|Loading|Đang tìm|Vui lòng chờ/i;

// E-01a: tự kiểm bộ đọc
function selfTest() {
  const t = [];
  const eq = (n, a, b) => t.push({ n, ok: JSON.stringify(a) === JSON.stringify(b) });
  eq('trùng mã', dupes(['KN-1', 'KN-2', 'KN-1']), ['KN-1']);
  eq('không trùng', dupes(['KN-1', 'KN-2']), []);
  eq('dấu hiệu tải', [DAU_HIEU.test('Đang tải dữ liệu…'), DAU_HIEU.test('Đã công khai kết quả')], [true, false]);
  return t;
}
function dupes(a) { const s = new Set(); const d = new Set(); for (const x of a) (s.has(x) ? d : s).add(x); return [...d]; }

const st = selfTest();
if (st.some((x) => !x.ok)) throw new Error('Self-test hỏng: ' + st.filter((x) => !x.ok).map((x) => x.n).join(', '));

const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, locale: 'vi-VN' });
const p = await ctx.newPage();
const reqs = [];
p.on('request', (q) => { if (['xhr', 'fetch'].includes(q.resourceType()) || (q.resourceType() === 'document' && q.url() !== BASE + '/')) reqs.push({ t: Date.now(), m: q.method(), u: q.url().replace(BASE, ''), type: q.resourceType() }); });
const res0 = await p.goto(BASE + '/', { waitUntil: 'networkidle' });
const title = (await p.title()).trim();
if (new URL(p.url()).origin !== BASE || res0?.status() !== 200) throw new Error(`Cổng môi trường: ${p.url()} HTTP ${res0?.status()}`);

// Mỗi dòng bảng lấy một mã, không gộp trùng — gộp trùng thì không bắt được lỗi nhân đôi dòng.
const codes = () => p.evaluate(() => [...document.querySelectorAll('table tbody tr')].map((tr) => (tr.innerText.match(/KN-\d{8}-[0-9A-F]+/) || [])[0]).filter(Boolean));
const before = await codes();
const loc = p.getByRole('button', { name: /^Lọc$/ });
const nLoc = await loc.count();

// Khảo DOM trong lúc tải: phần tử hiển thị mang dấu hiệu tải / spinner / aria-busy / nút Lọc bị khoá
const probe = () => p.evaluate((re) => {
  const R = new RegExp(re, 'i');
  const vis = (e) => !!(e.offsetParent || getComputedStyle(e).position === 'fixed') && getComputedStyle(e).visibility !== 'hidden' && Number(getComputedStyle(e).opacity) > 0.05;
  const txt = [...document.querySelectorAll('body *')].filter((e) => e.childElementCount === 0 && R.test(e.textContent) && vis(e)).map((e) => `${e.tagName.toLowerCase()}.${e.className}: «${e.textContent.trim().slice(0, 60)}»`);
  const spin = [...document.querySelectorAll('[class*=spinner],[class*=loading],[class*=loader],[class*=skeleton],[aria-busy=true],[role=progressbar]')].filter(vis).map((e) => `${e.tagName.toLowerCase()}.${String(e.className).slice(0, 60)}${e.getAttribute('aria-busy') ? ' aria-busy' : ''}`);
  const btn = [...document.querySelectorAll('button')].find((x) => x.textContent.trim() === 'Lọc');
  const rows = [...document.querySelectorAll('table tbody tr')].filter((tr) => /KN-\d{8}-/.test(tr.innerText)).length;
  return { txt: txt.slice(0, 5), spin: spin.slice(0, 5), btnDis: !!btn?.disabled, btnAria: btn?.getAttribute('aria-busy') || null, rows, url: location.pathname + location.search };
}, DAU_HIEU.source);

const cdp = await ctx.newCDPSession(p);
await cdp.send('Network.enable');
await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: LATENCY_MS, downloadThroughput: 50 * 1024, uploadThroughput: 50 * 1024 });
const r0 = reqs.length;
const t0 = Date.now();
await loc.first().click({ noWaitAfter: true });
const samples = [];
const shots = [];
await p.waitForTimeout(300);
samples.push({ ms: Date.now() - t0, ...(await probe()) });
shots.push(path.join(OUT, 'evidence', 'PUB01_276__dang-tai-1.png')); await p.screenshot({ path: shots.at(-1) });
// Bước 3: bấm Lọc thêm một lần trong lúc đang tải
let click2 = 'đã bấm';
await loc.first().click({ noWaitAfter: true, timeout: 2000 }).catch((e) => { click2 = `không bấm được: ${e.message.split('\n')[0]}`; });
await p.waitForTimeout(400);
samples.push({ ms: Date.now() - t0, ...(await probe()) });
shots.push(path.join(OUT, 'evidence', 'PUB01_276__dang-tai-2.png')); await p.screenshot({ path: shots.at(-1) });
await p.waitForLoadState('networkidle', { timeout: 60000 }).catch(() => {});
await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
await p.waitForTimeout(1500);
const after = await codes();
samples.push({ ms: Date.now() - t0, ...(await probe()) });
shots.push(path.join(OUT, 'evidence', 'PUB01_276__tai-xong.png')); await p.screenshot({ path: shots.at(-1), fullPage: true });
const loadReqs = reqs.slice(r0).map((x) => `${x.m} ${x.u} (${x.type}, +${x.t - t0}ms)`);
await b.close();

// E-01b: vệ sinh dữ liệu thu được
const ve = [];
if (!after.length) ve.push('danh sách sau khi tải rỗng');
if (!loadReqs.length) ve.push('không thấy request nào sau khi bấm Lọc — có thể không đo đúng lúc tải');

const dangTai = samples.slice(0, 2);
const coChiBao = dangTai.some((s) => s.txt.length || s.spin.length || s.btnDis || s.btnAria);
const dup = dupes(after);
const status = ve.length ? 'Blocked' : (coChiBao && !dup.length ? 'Passed' : 'Failed');
const ghiChu = `Mạng chậm giả lập (CDP latency ${LATENCY_MS}ms, 50KB/s) bật sau khi trang tải xong. Nút Lọc: ${nLoc}. Bấm Lọc lần 1, sau 300ms: ${JSON.stringify(dangTai[0])}. Bấm Lọc lần 2 (${click2}), sau 400ms: ${JSON.stringify(dangTai[1])}. Request sau khi bấm: ${loadReqs.join(' · ') || 'không'}. Tải xong: ${after.length} mã (trước ${before.length}), trùng: ${dup.join(', ') || 'không'}. Chỉ báo đang tải=${coChiBao}.${ve.length ? ` Vệ sinh: ${ve.join('; ')}.` : ''}`;
const sha = execSync('git rev-parse --short HEAD', { cwd: REPO }).toString().trim();
const result = { id: 'PUB01_276', status, ghiChu, bangChung: shots.map(rel).join(' · '), taiKhoan: 'chưa đăng nhập' };
fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify({ runId, fingerprint: { url: BASE, title, commit: sha, at: now.toISOString(), account: 'chưa đăng nhập' }, results: [result] }, null, 1));
fs.writeFileSync(path.join(OUT, 'REPORT.md'), `# PUB01_276 — Đang tải có chỉ báo, không bấm chồng

## Dấu vân tay môi trường
- URL: ${BASE} · tiêu đề «${title}» · commit repo ${sha} · ${now.toISOString()} · tài khoản: chưa đăng nhập
- Self-test bộ đọc: ${st.filter((x) => x.ok).length}/${st.length}

## Kết quả
- **${status}**: ${ghiChu}
- Bằng chứng: ${result.bangChung}

## Dọn dẹp
- Không tạo dữ liệu (trang công khai, chỉ đọc). Mạng giả lập đã trả về bình thường trước khi đóng trình duyệt.
`);
console.log(status, '\n', ghiChu, '\n', rel(OUT));
