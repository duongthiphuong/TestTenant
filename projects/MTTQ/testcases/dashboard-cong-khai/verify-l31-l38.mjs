// verify-bug L-31 (#8116, combobox Trạng thái lặp giá trị) và L-38 (#8189, lọc Phường Thục Phán lẫn hồ sơ địa bàn trống).
// Chứng nhân PUB01_095, PUB01_167 → case gốc mỗi bug 3 lần. Chỉ đọc trang công khai.
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const dir = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(dir, '../../../..');
const { chromium } = require(path.join(repo, 'node_modules/playwright-core'));
const BASE = 'https://ubmattran-caobang.ddns.net';
const API = '/api/public/dashboard/petitions';
const stamp = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 16).replace(/\D/g, '');
const OUT = path.join(repo, 'projects/MTTQ/results/dashboard-cong-khai', stamp + '-verify-l31-l38');
const SAU = ['KN-20260923-8F38996A', 'KN-20260922-0ED0B030', 'KN-20260918-2E7DFE9A', 'KN-20260817-46BDD466', 'KN-20261002-9514F4FF', 'KN-20260924-FECB7016'];
const TP = 'Phường Thục Phán';
const TO_HOP = [
  ['category', 'Sản xuất nông, lâm nghiệp và xây dựng nông thôn mới'],
  ['status', 'Đang xử lý'],
  ['status', 'Đã xử lý, chờ công khai'],
];
const SEL = { category: '#cvFilterCategory', ward: '#cvFilterWard', status: '#cvFilterStatus' };

function trung(list) {
  const d = {};
  for (const x of list) d[x] = (d[x] || 0) + 1;
  return Object.entries(d).filter(([, n]) => n > 1);
}
function selfTest() {
  const ok = [trung(['a', 'b', 'a']).length === 1, trung(['a', 'b']).length === 0, trung(['Đang xử lý', 'Đang xử lý', 'Đang xử lý'])[0][1] === 3];
  if (!ok.every(Boolean)) throw new Error('self-test');
  return `${ok.length}/${ok.length}`;
}

const kq = [];
const add = (id, lan, status, evidence) => {
  kq.push({ id, lan, status, evidence });
  console.log(id, lan, status, evidence.slice(0, 220));
};

const st = selfTest();
const home = await fetch(BASE + '/');
const title = ((await home.text()).match(/<title>([^<]*)<\/title>/i) || [])[1] || '';
if (home.status !== 200) throw new Error('Sai hệ');
fs.mkdirSync(path.join(OUT, 'evidence'), { recursive: true });
const t0 = new Date().toISOString();
const browser = await chromium.launch({ channel: 'chrome', headless: true });

async function moTrang() {
  const ctx = await browser.newContext({ locale: 'vi-VN', viewport: { width: 1400, height: 1000 } });
  const page = await ctx.newPage();
  page.last = null;
  page.on('response', async (r) => {
    if (r.url().includes(API)) page.last = { url: r.url().replace(BASE, ''), body: await r.json().catch(() => null) };
  });
  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForFunction(() => (document.querySelector('#cvFilterCategory')?.options.length || 0) > 5, { timeout: 30000 });
  await page.locator('table thead').first().scrollIntoViewIfNeeded();
  await page.waitForFunction(() => document.querySelectorAll("table tbody a[href*='/ho-so/']").length > 0, { timeout: 30000 });
  await page.addStyleTag({ content: 'table tbody td:nth-child(2){filter:blur(5px)!important}' });
  return { ctx, page };
}
async function chon(page, sel, text) {
  const w = page.locator(sel + ' + .ts-wrapper');
  await w.locator('.ts-control').click();
  await page.waitForTimeout(250);
  await w.locator('.option', { hasText: text }).first().click();
  await page.waitForTimeout(200);
  await page.keyboard.press('Escape');
}
async function loc(page) {
  page.last = null;
  await page.getByRole('button', { name: /^Lọc$/ }).click();
  for (let i = 0; i < 60 && !page.last; i++) await page.waitForTimeout(250);
  await page.waitForTimeout(800);
  return page.last;
}
async function toanBo(urlTrang) {
  const u = new URL(BASE + urlTrang);
  u.searchParams.set('MaxResultCount', '50');
  const all = [];
  let total = 0;
  for (let skip = 0; skip < 2000; skip += 50) {
    u.searchParams.set('SkipCount', String(skip));
    const j = await (await fetch(u)).json();
    total = j.totalCount;
    all.push(...(j.items || []));
    if (!j.items?.length || all.length >= total) break;
    await new Promise((r) => setTimeout(r, 300));
  }
  return { total, items: all };
}
async function shot(page, id, ten) {
  const f = path.join(OUT, 'evidence', `${id}__${ten}.png`);
  await page.screenshot({ path: f });
  return 'evidence/' + path.basename(f);
}

// 1. Chứng nhân
for (const [id, k, v, cot] of [['PUB01_095', 'category', 'Giáo dục – Đào tạo', 'categoryName'], ['PUB01_167', 'ward', 'Xã Bảo Lâm', 'areaWardName']]) {
  const { ctx, page } = await moTrang();
  await chon(page, SEL[k], v);
  const r = await loc(page);
  const all = await toanBo(r.url);
  const sai = all.items.filter((x) => x[cot] !== v).length;
  add(id, 1, all.total > 0 && sai === 0 ? 'Passed' : 'Failed', `chứng nhân · ${v}: tổng ${all.total}, lệch ${sai} · ${await shot(page, id, 'chung-nhan')}`);
  await ctx.close();
}
const chungNhanOk = kq.every((x) => x.status === 'Passed');

if (chungNhanOk) {
  for (let lan = 1; lan <= 3; lan++) {
    // 2a. L-31: option combobox Trạng thái không lặp
    {
      const { ctx, page } = await moTrang();
      const w = page.locator(SEL.status + ' + .ts-wrapper');
      await w.locator('.ts-control').click();
      await page.waitForTimeout(400);
      const opts = (await w.locator('.option').allInnerTexts()).map((t) => t.trim()).filter(Boolean);
      const lap = trung(opts);
      add('L-31', lan, opts.length > 1 && lap.length === 0 ? 'Passed' : 'Failed', `${opts.length} option: ${opts.join(' · ')} · lặp: ${lap.map(([t, n]) => t + '×' + n).join(', ') || 'không'} · ${await shot(page, 'L-31', 'lan' + lan)}`);
      await ctx.close();
    }
    // 2b. L-38: Phường Thục Phán + 3 tổ hợp lệch hôm 02/10
    {
      const { ctx, page } = await moTrang();
      await chon(page, SEL.ward, TP);
      const r = await loc(page);
      const all = await toanBo(r.url);
      const sai = all.items.filter((x) => x.areaWardName !== TP);
      const coSau = all.items.filter((x) => SAU.includes(x.petitionId)).map((x) => x.petitionId);
      const anh = await shot(page, 'L-38', 'lan' + lan);
      await ctx.close();
      const th = [];
      for (const [k, v] of TO_HOP) {
        const c = await moTrang();
        await chon(c.page, SEL.ward, TP);
        await chon(c.page, SEL[k], v);
        const r2 = await loc(c.page);
        const a2 = await toanBo(r2.url);
        th.push(`${v}: tổng ${a2.total}, địa bàn khác ${a2.items.filter((x) => x.areaWardName !== TP).length}`);
        await c.ctx.close();
      }
      const thSai = th.some((t) => !/địa bàn khác 0$/.test(t));
      add('L-38', lan, all.total > 0 && sai.length === 0 && !thSai ? 'Passed' : 'Failed', `Lọc ${TP}: tổng ${all.total} (02/10: 67), hồ sơ địa bàn khác/trống ${sai.length}${sai.length ? ' (' + sai.slice(0, 6).map((x) => x.petitionId + ':' + (x.areaWardName || 'trống')).join(', ') + ')' : ''} · 6 hồ sơ lệch 02/10 còn trong kết quả: ${coSau.length} · tổ hợp: ${th.join(' ; ')} · ${anh}`);
    }
  }
}
await browser.close();

// E-01b
const loi = [];
for (const id of ['L-31', 'L-38']) {
  const ev = kq.filter((x) => x.id === id).map((x) => x.evidence.replace(/lan\d/g, ''));
  if (!ev.length && chungNhanOk) loi.push(id + ' không có kết quả');
}
for (const x of kq) if (/^(Đang tải|Loading)/.test(x.evidence)) loi.push(x.id + ' chuỗi chờ');
const ket = (id) => {
  const r = kq.filter((x) => x.id === id);
  if (!chungNhanOk) return 'BLOCKED (chứng nhân FAIL — môi trường đổi)';
  const p = r.filter((x) => x.status === 'Passed').length;
  return p === 3 ? 'VERIFIED (PASS 3/3)' : p === 0 ? `REOPEN (FAIL ${r.length}/${r.length})` : `FLAKY (PASS ${p}/3)`;
};
const commit = execSync('git rev-parse --short HEAD', { cwd: repo }).toString().trim();
const md = [
  `# Recheck L-31 (#8116) · L-38 (#8189) — ${stamp}`,
  '',
  '## Dấu vân tay môi trường',
  `- URL đã bắn vào: ${BASE}/ (HTTP ${home.status}, tiêu đề «${title.trim()}») — cùng hệ với lượt gốc (ui-sweep 2026-09-21, 2026-10-02-run2-qdqa)`,
  `- Commit kho kiểm thử: ${commit} · Thời điểm: ${t0} → ${new Date().toISOString()}`,
  '- Tài khoản: không đăng nhập · Chromium headless · chỉ đọc, không tạo dữ liệu',
  `- Self-test: ${st} · Vệ sinh: ${loi.length ? 'INVALIDATED — ' + loi.join('; ') : 'SẠCH'}`,
  '',
  '## Kết luận',
  `- L-31: **${ket('L-31')}**`,
  `- L-38: **${ket('L-38')}**`,
  '',
  '## Từng lần chạy',
  ...kq.map((x) => `- ${x.id} lần ${x.lan} · ${x.status}: ${x.evidence}`),
  '',
].join('\n');
fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), md);
fs.writeFileSync(path.join(OUT, 'ket-qua.json'), JSON.stringify({ kq, l31: ket('L-31'), l38: ket('L-38') }, null, 2));
console.log(JSON.stringify({ OUT, l31: ket('L-31'), l38: ket('L-38'), veSinh: loi }));
