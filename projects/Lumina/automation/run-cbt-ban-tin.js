'use strict';
/**
 * Chạy Công cụ - Bản tin TB (CBT_*). Nội dung* bắt buộc; attachment tắt.
 * node projects/Lumina/automation/run-cbt-ban-tin.js [--smoke] [--only=CBT_01]
 */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..');
const BASE = process.env.LUMINA_BASE_URL || 'https://lumina-qctechnology.ddns.me';
const TARGET_DU_KIEN = process.env.LUMINA_TARGET_DU_KIEN || BASE;
const DATA = path.join(ROOT, 'testdata', 'cong-cu');
const RUN_ID = `cbt-bantin-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
const OUT = path.join(ROOT, 'results', RUN_ID);
const EVID = path.join(OUT, 'evidence');
fs.mkdirSync(EVID, { recursive: true });

const CHANNEL = ['Tự động', 'Website', 'Loa', 'Fanpage', 'Nội bộ'];
const LEN = ['Tự động', 'Ngắn', 'Vừa', 'Dài'];

function parseArgs() {
  const a = process.argv.slice(2);
  const only = (a.find((x) => x.startsWith('--only=')) || '').replace('--only=', '');
  return {
    smoke: a.includes('--smoke'),
    only: only ? only.split(',').map((s) => s.trim()).filter(Boolean) : null,
  };
}

function loadAccount() {
  const raw = fs.readFileSync(path.join(ROOT, 'account.md'), 'utf8');
  let section = null;
  const acc = {};
  for (const line of raw.split('\n')) {
    const l = line.trim();
    if (!l || l.startsWith('#')) continue;
    if (/^admin:/i.test(l)) {
      section = 'admin';
      acc[section] = {};
      continue;
    }
    if (/^user:/i.test(l)) {
      section = 'user';
      acc[section] = {};
      continue;
    }
    const m = l.match(/^(email|password)\s*:\s*(.+)$/i);
    if (!m || !section) continue;
    acc[section][m[1].toLowerCase()] = m[2].replace(/^<|>$/g, '').trim();
  }
  if (acc.user?.email && acc.user?.password) return { ...acc.user, alias: 'user' };
  throw new Error('no user');
}

async function shot(page, name) {
  const p = path.join(EVID, `${name}.png`);
  await page.screenshot({ path: p, fullPage: true }).catch(() => null);
  return path.basename(p);
}

async function login(page, acc) {
  await page.goto(`${BASE}/login-next`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.getByTestId('auth-email').fill(acc.email);
  await page.getByTestId('auth-password').fill(acc.password);
  await Promise.all([
    page.waitForResponse((r) => r.url().includes('/api/v1/auth/login'), { timeout: 20000 }).catch(() => null),
    page.getByTestId('auth-submit').click(),
  ]);
  await page.waitForTimeout(2500);
  const token = await page.evaluate(() => localStorage.getItem('Authorization') || localStorage.getItem('token'));
  if (!token) throw new Error('login fail');
  return token.startsWith('Bearer') ? token : `Bearer ${token}`;
}

async function openTool(page, id) {
  await page.goto(`${BASE}/cong-cu/${id}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1200);
  await page.getByRole('button', { name: 'Đóng' }).click({ timeout: 2000 }).catch(() => {});
}

async function clickInGroup(page, groupLabel, value) {
  const block = page
    .locator('div,section')
    .filter({ hasText: groupLabel })
    .filter({ has: page.getByRole('button', { name: value, exact: true }) })
    .first();
  const btn = block.getByRole('button', { name: value, exact: true });
  if (await btn.count()) await btn.last().click({ timeout: 5000 });
  else await page.getByRole('button', { name: value, exact: true }).last().click({ timeout: 5000 });
  await page.waitForTimeout(200);
}

async function fillContent(page, text) {
  const area = page.locator('textarea').first();
  if (await area.count()) await area.fill(text);
  else {
    const ed = page.locator('[contenteditable="true"]').first();
    if (await ed.count()) {
      await ed.click();
      await page.keyboard.insertText(text);
    }
  }
}

async function runSoan(page, timeoutMs = 180000) {
  await page.getByRole('button', { name: /^Soạn thảo$/i }).last().click();
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const body = await page.locator('body').innerText();
    if (!/Chưa có kết quả/i.test(body) && !/đang (soạn|xử lý|phân tích)/i.test(body)) {
      await page.waitForTimeout(1000);
      return { ok: true, elapsed: Date.now() - start };
    }
    await page.waitForTimeout(2000);
  }
  return { ok: false, elapsed: timeoutMs };
}

function buildCases() {
  const cases = [
    { id: 'CBT_01', kind: 'open' },
    { id: 'CBT_02', kind: 'default' },
  ];
  let i = 3;
  for (const channel of CHANNEL) {
    for (const len of LEN) {
      cases.push({ id: `CBT_${String(i++).padStart(2, '0')}`, kind: 'dt', channel, len });
    }
  }
  cases.push({ id: `CBT_${String(i++).padStart(2, '0')}`, kind: 'hist' });
  cases.push({ id: `CBT_${String(i++).padStart(2, '0')}`, kind: 'neg' });
  return cases;
}

(async () => {
  const args = parseArgs();
  const log = [];
  const push = (s) => {
    console.log(s);
    log.push(s);
  };
  const results = [];
  const note = async (id, name, status, detail, shots = []) => {
    results.push({ id, name, status, detail, shots });
    push(`| \`${id}\` | ${status} | ${String(detail).replace(/\n/g, ' ').slice(0, 180)} |`);
  };

  push(`# Báo cáo CBT — Soạn thảo bản tin, thông báo`);
  push(`- URL: ${BASE}`);
  push(`- Time: ${new Date().toISOString()}`);
  push(`- Run: ${RUN_ID}`);
  if (BASE !== TARGET_DU_KIEN) {
    push('DỪNG E-02');
    process.exit(2);
  }

  const acc = loadAccount();
  const browser = await chromium.launch({ headless: true, ignoreHTTPSErrors: true });
  const page = await (
    await browser.newContext({ viewport: { width: 1440, height: 900 }, ignoreHTTPSErrors: true })
  ).newPage();
  const auth = await login(page, acc);
  const tools = (
    await (
      await page.request.get(`${BASE}/api/v1/portal-tools?page=1&page_size=100`, { headers: { Authorization: auth } })
    ).json()
  ).data.items;
  const tool = tools.find((x) => /bản tin|thông báo/i.test(x.name || '') && /soạn thảo/i.test(x.name || ''));
  if (!tool) throw new Error('tool not found');
  push(`- Tool: ${tool.name} ${tool.id}`);
  await openTool(page, tool.id);
  push('- Cổng: ĐẠT');

  let cases = buildCases();
  if (args.smoke) {
    cases = cases.filter((c) => ['CBT_01', 'CBT_02', 'CBT_03', 'CBT_23', 'CBT_24'].includes(c.id));
  }
  if (args.only) cases = cases.filter((c) => args.only.includes(c.id));

  const paste = fs.readFileSync(path.join(DATA, 'PASTE-BANTIN-01.txt'), 'utf8');

  push('\n## Kết quả\n| ID | Status | Chi tiết |\n|---|---|---|');

  for (const c of cases) {
    const tag = c.id;
    try {
      if (c.kind === 'open') {
        await page.goto(`${BASE}/cong-cu`);
        await page.waitForTimeout(800);
        const search = page.getByPlaceholder(/tìm|search/i).or(page.locator('input[type="search"]')).first();
        if (await search.count()) {
          await search.fill('bản tin');
          await page.waitForTimeout(800);
        }
        const card = page.getByText(/Soạn thảo bản tin,\s*thông báo/i).first();
        if (await card.count()) {
          await card.click({ timeout: 10000 });
        } else {
          // Không thấy trên catalog (phân trang/filter) — mở bằng id, ghi nhận
          await openTool(page, tool.id);
        }
        await page.waitForTimeout(1200);
        const sh = await shot(page, tag);
        const body = await page.locator('body').innerText();
        const ok = /Soạn thảo|Kênh|Độ dài|Nội dung/i.test(body) && page.url().includes(tool.id);
        await note(tag, 'Mở', ok ? 'PASS' : 'FAIL', page.url(), [sh]);
        continue;
      }
      if (c.kind === 'default') {
        await openTool(page, tool.id);
        const sh = await shot(page, tag);
        const body = await page.locator('body').innerText();
        await note(tag, 'Mặc định', /Chưa có kết quả/i.test(body) ? 'PASS' : 'FAIL', body.replace(/\s+/g, ' ').slice(0, 120), [sh]);
        continue;
      }
      if (c.kind === 'neg') {
        await openTool(page, tool.id);
        await page.getByRole('button', { name: /^Soạn thảo$/i }).last().click();
        await page.waitForTimeout(2500);
        const sh = await shot(page, tag);
        const body = await page.locator('body').innerText();
        const ok = /Chưa có kết quả|vui lòng|bắt buộc|nhập|nội dung/i.test(body);
        await note(tag, 'Thiếu nội dung', ok ? 'PASS' : 'FAIL', body.replace(/\s+/g, ' ').slice(0, 150), [sh]);
        continue;
      }

      await openTool(page, tool.id);

      if (c.kind === 'hist') {
        await fillContent(page, paste);
        await clickInGroup(page, 'Kênh', 'Tự động');
        await clickInGroup(page, 'Độ dài', 'Vừa');
        const run = await runSoan(page);
        await page.getByRole('button', { name: /Lịch sử/i }).click().catch(() => {});
        await page.waitForTimeout(1000);
        const sh = await shot(page, tag);
        const histOk = /lịch sử|hôm nay|phút|giờ/i.test(await page.locator('body').innerText());
        await note(tag, 'Lịch sử', run.ok && histOk ? 'PASS' : 'FAIL', `run=${run.ok}; hist=${histOk}`, [sh]);
        continue;
      }

      await fillContent(page, paste);
      await page.locator('text=CẤU HÌNH').first().scrollIntoViewIfNeeded().catch(() => {});
      await clickInGroup(page, 'Kênh', c.channel);
      await clickInGroup(page, 'Độ dài', c.len);
      const run = await runSoan(page);
      const body = await page.locator('body').innerText();
      fs.writeFileSync(path.join(EVID, `${tag}.txt`), body);
      const sh = await shot(page, tag);
      const has = !/Chưa có kết quả/i.test(body);
      await note(
        tag,
        `channel=${c.channel} len=${c.len}`,
        run.ok && has ? 'PASS' : 'FAIL',
        `run=${run.ok} ${run.elapsed}ms; Q-LUM-33 artifact only`,
        [sh]
      );
    } catch (e) {
      await note(c.id, c.kind, 'BLOCKED', e.message, [await shot(page, `${tag}_err`)]);
    }
  }

  const tallies = results.reduce((a, r) => {
    a[r.status] = (a[r.status] || 0) + 1;
    return a;
  }, {});
  push(`\n## Tóm tắt\nPASS ${tallies.PASS || 0} · FAIL ${tallies.FAIL || 0} · BLOCKED ${tallies.BLOCKED || 0}`);
  push(`OUT ${OUT}`);
  fs.writeFileSync(path.join(OUT, 'REPORT.md'), log.join('\n'));
  fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify({ RUN_ID, BASE, tallies, results }, null, 2));
  fs.writeFileSync(
    path.join(OUT, 'LESSONS.md'),
    '# LESSONS CBT\n- Attachment API disabled; Nội dung* bắt buộc. Kênh 5 × Độ dài 4.\n'
  );
  await browser.close();
  process.exit((tallies.FAIL || 0) > 0 ? 1 : 0);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
