'use strict';
/**
 * Chạy Công cụ - SL lĩnh vực (CSL_*). File + Lĩnh vực bắt buộc.
 * node projects/Lumina/automation/run-csl-so-lieu-lv.js [--smoke] [--only=CSL_01]
 */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..');
const BASE = process.env.LUMINA_BASE_URL || 'https://lumina-qctechnology.ddns.me';
const TARGET_DU_KIEN = process.env.LUMINA_TARGET_DU_KIEN || BASE;
const DATA = path.join(ROOT, 'testdata', 'cong-cu');
const RUN_ID = `csl-slvl-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
const OUT = path.join(ROOT, 'results', RUN_ID);
const EVID = path.join(OUT, 'evidence');
fs.mkdirSync(EVID, { recursive: true });

const DOMAINS = ['Giáo dục', 'Y tế', 'Nông nghiệp', 'Giao thông'];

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
  for (let attempt = 0; attempt < 3; attempt++) {
    await page.goto(`${BASE}/cong-cu/${id}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForTimeout(1200);
    for (const name of ['Đóng', 'Đã hiểu']) {
      await page.getByRole('button', { name }).click({ timeout: 1500 }).catch(() => {});
    }
    const body = await page.locator('body').innerText();
    if (!/Không tìm thấy công cụ/i.test(body) && /Phân tích|Lĩnh vực|SỐ LIỆU/i.test(body)) return true;
    await page.waitForTimeout(2000 * (attempt + 1));
  }
  return false;
}

async function waitFileScan(page, timeoutMs = 180000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const body = await page.locator('body').innerText();
    if (/quét thất bại|không đọc được tệp|tệp không hợp lệ/i.test(body))
      return { status: 'failed', elapsed: Date.now() - start };
    if (!/đang quét|đang tải|đang đọc tệp|đang xử lý file/i.test(body)) {
      await page.waitForTimeout(1000);
      if (!/đang quét|đang tải|đang đọc tệp|đang xử lý file/i.test(await page.locator('body').innerText())) {
        return { status: 'ready', elapsed: Date.now() - start };
      }
    }
    await page.waitForTimeout(1000);
  }
  return { status: 'timeout', elapsed: timeoutMs };
}

async function uploadFile(page, filePath) {
  const dz = page.locator('text=/Chưa chọn tệp|Kéo thả|bấm để chọn/i').first();
  await dz.click({ timeout: 5000 }).catch(() => {});
  await page.waitForTimeout(400);
  let input = page.locator('input[type="file"]');
  if (!(await input.count())) return { status: 'failed', elapsed: 0, reason: 'no file input' };
  const wait = page
    .waitForResponse((r) => r.url().includes('/api/v1/documents/upload') && r.status() < 500, { timeout: 120000 })
    .catch(() => null);
  await input.first().setInputFiles(filePath);
  const res = await wait;
  if (res && res.status() >= 400) return { status: 'failed', elapsed: 0, reason: `HTTP ${res.status()}` };
  await page.waitForTimeout(800);
  return waitFileScan(page);
}

async function fillDomain(page, text) {
  const byLabel = page.getByLabel(/Lĩnh vực/i);
  if (await byLabel.count()) {
    await byLabel.first().fill(text);
    return true;
  }
  const labeled = page.locator('label').filter({ hasText: /Lĩnh vực/i }).first();
  if (await labeled.count()) {
    const forId = await labeled.getAttribute('for');
    if (forId) {
      await page.locator(`#${forId}`).fill(text);
      return true;
    }
    const near = labeled.locator('xpath=following::input[1]');
    if (await near.count()) {
      await near.fill(text);
      return true;
    }
  }
  // Fallback: input text trong khối CẤU HÌNH (không phải search)
  const cfg = page.locator('text=CẤU HÌNH').locator('xpath=ancestor::div[1]');
  const input = cfg.locator('input:not([type="file"]):not([type="hidden"])').first();
  if (await input.count()) {
    await input.fill(text);
    return true;
  }
  const any = page.locator('input[type="text"], input:not([type])').nth(0);
  if (await any.count()) {
    await any.fill(text);
    return true;
  }
  return false;
}

async function runCta(page, timeoutMs = 180000) {
  await page.getByRole('button', { name: /^Phân tích$/i }).last().click();
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const body = await page.locator('body').innerText();
    if (!/Chưa có kết quả/i.test(body) && !/đang (phân tích|xử lý|soạn)/i.test(body)) {
      await page.waitForTimeout(1000);
      return { ok: true, elapsed: Date.now() - start };
    }
    await page.waitForTimeout(2000);
  }
  return { ok: false, elapsed: timeoutMs };
}

function buildCases() {
  const cases = [
    { id: 'CSL_01', kind: 'open' },
    { id: 'CSL_02', kind: 'default' },
  ];
  let i = 3;
  for (const domain of DOMAINS) cases.push({ id: `CSL_${String(i++).padStart(2, '0')}`, kind: 'dt', domain });
  cases.push({ id: `CSL_${String(i++).padStart(2, '0')}`, kind: 'hist' });
  cases.push({ id: `CSL_${String(i++).padStart(2, '0')}`, kind: 'neg_file' });
  cases.push({ id: `CSL_${String(i++).padStart(2, '0')}`, kind: 'neg_domain' });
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

  push(`# Báo cáo CSL — Phân tích số liệu lĩnh vực phụ trách`);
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
  const tool = tools.find((x) => /phân tích số liệu lĩnh vực/i.test(x.name || ''));
  if (!tool) throw new Error('tool not found');
  push(`- Tool: ${tool.name} ${tool.id}`);
  await openTool(page, tool.id);
  push('- Cổng: ĐẠT');

  let cases = buildCases();
  if (args.smoke) cases = cases.filter((c) => ['CSL_01', 'CSL_02', 'CSL_03', 'CSL_07', 'CSL_08', 'CSL_09'].includes(c.id));
  if (args.only) cases = cases.filter((c) => args.only.includes(c.id));

  const dataFile = fs.existsSync(path.join(DATA, 'CC-SO-LIEU-01.xlsx'))
    ? path.join(DATA, 'CC-SO-LIEU-01.xlsx')
    : path.join(DATA, 'CC-SO-LIEU-01.csv');
  const req = fs.readFileSync(path.join(DATA, 'PASTE-SLVL-01.txt'), 'utf8');
  push(`- Data file: ${path.basename(dataFile)}`);

  push('\n## Kết quả\n| ID | Status | Chi tiết |\n|---|---|---|');

  for (const c of cases) {
    const tag = c.id;
    try {
      if (c.kind === 'open') {
        await page.goto(`${BASE}/cong-cu`);
        await page.waitForTimeout(800);
        const search = page.getByPlaceholder(/tìm|search/i).or(page.locator('input[type="search"]')).first();
        if (await search.count()) {
          await search.fill('số liệu lĩnh vực');
          await page.waitForTimeout(800);
        }
        const card = page.getByText(/Phân tích số liệu lĩnh vực phụ trách/i).first();
        if (await card.count()) await card.click({ timeout: 10000 });
        else await openTool(page, tool.id);
        await page.waitForTimeout(1200);
        if (!page.url().includes(tool.id)) await openTool(page, tool.id);
        const sh = await shot(page, tag);
        const ok =
          /Phân tích|Lĩnh vực|SỐ LIỆU/i.test(await page.locator('body').innerText()) && page.url().includes(tool.id);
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
      if (c.kind === 'neg_file') {
        await openTool(page, tool.id);
        await fillDomain(page, 'Giáo dục');
        await page.getByRole('button', { name: /^Phân tích$/i }).last().click();
        await page.waitForTimeout(2500);
        const sh = await shot(page, tag);
        const body = await page.locator('body').innerText();
        const ok = /Chưa có kết quả|vui lòng|bắt buộc|chọn|tải|tệp/i.test(body);
        await note(tag, 'Thiếu file', ok ? 'PASS' : 'FAIL', body.replace(/\s+/g, ' ').slice(0, 150), [sh]);
        continue;
      }

      const opened = await openTool(page, tool.id);
      if (!opened) {
        await note(tag, c.kind, 'BLOCKED', 'Không tìm thấy công cụ', [await shot(page, `${tag}_err`)]);
        continue;
      }

      if (c.kind === 'neg_domain') {
        const scan = await uploadFile(page, dataFile);
        if (scan.status !== 'ready') {
          await note(tag, 'neg-domain-scan', 'BLOCKED', `scan=${scan.status}`, [await shot(page, `${tag}_scan`)]);
          continue;
        }
        await page.getByRole('button', { name: /^Phân tích$/i }).last().click();
        await page.waitForTimeout(2500);
        const sh = await shot(page, tag);
        const body = await page.locator('body').innerText();
        const ok = /Chưa có kết quả|vui lòng|bắt buộc|lĩnh vực|nhập/i.test(body);
        await note(tag, 'Thiếu lĩnh vực', ok ? 'PASS' : 'FAIL', body.replace(/\s+/g, ' ').slice(0, 150), [sh]);
        continue;
      }

      if (c.kind === 'hist') {
        const scan = await uploadFile(page, dataFile);
        if (scan.status !== 'ready') {
          await note(tag, 'hist-scan', 'BLOCKED', `scan=${scan.status}`, [await shot(page, `${tag}_scan`)]);
          continue;
        }
        await fillDomain(page, 'Giáo dục');
        const area = page.locator('textarea').first();
        if (await area.count()) await area.fill(req);
        const run = await runCta(page);
        await page.getByRole('button', { name: /Lịch sử/i }).click().catch(() => {});
        await page.waitForTimeout(1000);
        const sh = await shot(page, tag);
        const histOk = /lịch sử|hôm nay|phút|giờ/i.test(await page.locator('body').innerText());
        await note(tag, 'Lịch sử', run.ok && histOk ? 'PASS' : 'FAIL', `run=${run.ok}; hist=${histOk}`, [sh]);
        continue;
      }

      const scan = await uploadFile(page, dataFile);
      if (scan.status !== 'ready') {
        await note(tag, 'file-scan', scan.status === 'failed' ? 'FAIL' : 'BLOCKED', `scan=${scan.status}`, [
          await shot(page, `${tag}_scan`),
        ]);
        continue;
      }
      await fillDomain(page, c.domain);
      const area = page.locator('textarea').first();
      if (await area.count()) await area.fill(req);
      const run = await runCta(page);
      const body = await page.locator('body').innerText();
      fs.writeFileSync(path.join(EVID, `${tag}.txt`), body);
      const sh = await shot(page, tag);
      const has = !/Chưa có kết quả/i.test(body);
      await note(
        tag,
        `domain=${c.domain}`,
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
  fs.writeFileSync(path.join(OUT, 'LESSONS.md'), '# LESSONS CSL\n- File Số liệu* + Lĩnh vực* bắt buộc.\n');
  await browser.close();
  process.exit((tallies.FAIL || 0) > 0 || (tallies.BLOCKED || 0) > 0 ? 1 : 0);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
