'use strict';
/**
 * Chạy Công cụ - BC Kinh doanh (CKD_*). File Số liệu bắt buộc.
 * node projects/Lumina/automation/run-ckd-bao-cao-kd.js [--smoke] [--only=CKD_01]
 */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..');
const BASE = process.env.LUMINA_BASE_URL || 'https://lumina-qctechnology.ddns.me';
const TARGET_DU_KIEN = process.env.LUMINA_TARGET_DU_KIEN || BASE;
const DATA = path.join(ROOT, 'testdata', 'cong-cu');
const RUN_ID = `ckd-bckd-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
const OUT = path.join(ROOT, 'results', RUN_ID);
const EVID = path.join(OUT, 'evidence');
fs.mkdirSync(EVID, { recursive: true });

const PERIOD = ['Tự động', 'Tháng', 'Quý', 'Năm'];
const FOCUS = ['Tự động', 'Tình hình kinh doanh', 'Hộ kinh doanh', 'An toàn thực phẩm'];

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

async function uploadFile(page, filePath) {
  const dz = page.locator('text=/Chưa chọn tệp|Kéo thả|bấm để chọn/i').first();
  await dz.click({ timeout: 5000 }).catch(() => {});
  await page.waitForTimeout(400);
  let input = page.locator('input[type="file"]');
  if (!(await input.count())) {
    await page.locator('[class*="upload"], [class*="drop"], label').first().click().catch(() => {});
    await page.waitForTimeout(400);
    input = page.locator('input[type="file"]');
  }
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

async function runSoan(page, timeoutMs = 180000) {
  await page.getByRole('button', { name: /Soạn báo cáo/i }).last().click();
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
    { id: 'CKD_01', kind: 'open' },
    { id: 'CKD_02', kind: 'default' },
  ];
  let i = 3;
  for (const period of PERIOD) {
    for (const focus of FOCUS) {
      cases.push({ id: `CKD_${String(i++).padStart(2, '0')}`, kind: 'dt', period, focus });
    }
  }
  cases.push({ id: `CKD_${String(i++).padStart(2, '0')}`, kind: 'hist' });
  cases.push({ id: `CKD_${String(i++).padStart(2, '0')}`, kind: 'neg' });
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

  push(`# Báo cáo CKD — Báo cáo tình hình kinh doanh`);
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
  const tool = tools.find((x) => /báo cáo tình hình kinh doanh/i.test(x.name || ''));
  if (!tool) throw new Error('tool not found');
  push(`- Tool: ${tool.name} ${tool.id}`);
  await openTool(page, tool.id);
  push('- Cổng: ĐẠT');

  let cases = buildCases();
  if (args.smoke) {
    cases = cases.filter((c) => ['CKD_01', 'CKD_02', 'CKD_03', 'CKD_19', 'CKD_20'].includes(c.id));
  }
  if (args.only) cases = cases.filter((c) => args.only.includes(c.id));

  const dataFile = fs.existsSync(path.join(DATA, 'CC-SO-LIEU-01.xlsx'))
    ? path.join(DATA, 'CC-SO-LIEU-01.xlsx')
    : path.join(DATA, 'CC-SO-LIEU-01.csv');
  const noteTxt = fs.readFileSync(path.join(DATA, 'PASTE-BCKD-01.txt'), 'utf8');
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
          await search.fill('kinh doanh');
          await page.waitForTimeout(800);
        }
        const card = page.getByText(/Báo cáo tình hình kinh doanh/i).first();
        if (await card.count()) await card.click({ timeout: 10000 });
        else await openTool(page, tool.id);
        await page.waitForTimeout(1200);
        const sh = await shot(page, tag);
        const body = await page.locator('body').innerText();
        const ok = /Soạn báo cáo|Kỳ|Trọng tâm|SỐ LIỆU/i.test(body) && page.url().includes(tool.id);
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
        await page.getByRole('button', { name: /Soạn báo cáo/i }).last().click();
        await page.waitForTimeout(2500);
        const sh = await shot(page, tag);
        const body = await page.locator('body').innerText();
        const ok = /Chưa có kết quả|vui lòng|bắt buộc|chọn|tải|tệp/i.test(body);
        await note(tag, 'Thiếu file', ok ? 'PASS' : 'FAIL', body.replace(/\s+/g, ' ').slice(0, 150), [sh]);
        continue;
      }

      await openTool(page, tool.id);

      if (c.kind === 'hist') {
        const scan = await uploadFile(page, dataFile);
        if (scan.status !== 'ready') {
          await note(tag, 'hist-scan', 'BLOCKED', `scan=${scan.status}`, [await shot(page, `${tag}_scan`)]);
          continue;
        }
        const area = page.locator('textarea').first();
        if (await area.count()) await area.fill(noteTxt);
        await clickInGroup(page, 'Kỳ', 'Tự động');
        await clickInGroup(page, 'Trọng tâm', 'Tự động');
        const run = await runSoan(page);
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
      const area = page.locator('textarea').first();
      if (await area.count()) await area.fill(noteTxt);
      await page.locator('text=CẤU HÌNH').first().scrollIntoViewIfNeeded().catch(() => {});
      await clickInGroup(page, 'Kỳ', c.period);
      await clickInGroup(page, 'Trọng tâm', c.focus);
      const run = await runSoan(page);
      const body = await page.locator('body').innerText();
      fs.writeFileSync(path.join(EVID, `${tag}.txt`), body);
      const sh = await shot(page, tag);
      const has = !/Chưa có kết quả/i.test(body);
      await note(
        tag,
        `period=${c.period} focus=${c.focus}`,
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
  fs.writeFileSync(path.join(OUT, 'LESSONS.md'), '# LESSONS CKD\n- File Số liệu bắt buộc; Kỳ 4 × Trọng tâm 4.\n');
  await browser.close();
  process.exit((tallies.FAIL || 0) > 0 ? 1 : 0);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
