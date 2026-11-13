'use strict';
/**
 * Chạy Công cụ - Chính tả NĐ30 (CCK_*).
 * node projects/Lumina/automation/run-cck-chinh-ta.js [--smoke] [--only=CCK_01]
 */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..');
const BASE = process.env.LUMINA_BASE_URL || 'https://lumina-qctechnology.ddns.me';
const TARGET_DU_KIEN = process.env.LUMINA_TARGET_DU_KIEN || BASE;
const DATA = path.join(ROOT, 'testdata', 'cong-cu');
const RUN_ID = `cck-chinhta-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
const OUT = path.join(ROOT, 'results', RUN_ID);
const EVID = path.join(OUT, 'evidence');
fs.mkdirSync(EVID, { recursive: true });

const TOGGLES = [
  { spelling: true, nd30: true, export: false },
  { spelling: true, nd30: true, export: true },
  { spelling: true, nd30: false, export: false },
  { spelling: true, nd30: false, export: true },
  { spelling: false, nd30: true, export: false },
  { spelling: false, nd30: true, export: true },
  { spelling: false, nd30: false, export: false },
  { spelling: false, nd30: false, export: true },
];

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
    if (/quét thất bại|không đọc được|không hợp lệ/i.test(body)) return { status: 'failed', elapsed: Date.now() - start };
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

/**
 * Đặt toggle theo nhãn field. UI hiện «Bật»/«Tắt» cạnh label.
 * Click vào nút Bật hoặc Tắt trong khối chứa label.
 */
async function setToggle(page, fieldLabel, wantOn) {
  const want = wantOn ? 'Bật' : 'Tắt';
  // Tìm container chứa label rồi bấm đúng Bật/Tắt
  const block = page.locator('div,section,label').filter({ hasText: fieldLabel }).first();
  const btn = block.getByRole('button', { name: want, exact: true });
  if (await btn.count()) {
    await btn.first().click({ timeout: 5000 }).catch(async () => {
      await page.getByText(fieldLabel).first().locator('..').getByRole('button', { name: want }).click();
    });
  } else {
    // fallback: switch/checkbox
    const sw = block.locator('[role="switch"], input[type="checkbox"]').first();
    if (await sw.count()) {
      const checked = await sw.isChecked().catch(() => null);
      if (checked !== null && checked !== wantOn) await sw.click();
    }
  }
  await page.waitForTimeout(250);
}

async function setAllToggles(page, t) {
  await setToggle(page, 'Bật kiểm tra chính tả', t.spelling);
  await setToggle(page, 'Bật kiểm tra thể thức NĐ 30', t.nd30);
  await setToggle(page, 'Xuất file sau khi sửa', t.export);
}

async function pasteContent(page, text) {
  await page.getByRole('button', { name: /Dán văn bản/i }).click().catch(() => {});
  await page.waitForTimeout(400);
  const area = page.locator('textarea').first();
  if (await area.count()) await area.fill(text);
  else {
    const ed = page.locator('[contenteditable="true"]').first();
    await ed.click();
    await page.keyboard.insertText(text);
  }
}

async function uploadFile(page, filePath) {
  await page.getByRole('button', { name: /Chọn tệp/i }).click().catch(() => {});
  const wait = page
    .waitForResponse((r) => r.url().includes('/api/v1/documents/upload') && r.status() < 500, { timeout: 120000 })
    .catch(() => null);
  await page.locator('input[type="file"]').first().setInputFiles(filePath);
  await wait;
  return waitFileScan(page);
}

async function runCheck(page, timeoutMs = 180000) {
  await page.getByRole('button', { name: /^Kiểm tra$/i }).last().click();
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const body = await page.locator('body').innerText();
    if (!/Chưa có kết quả/i.test(body) && !/đang (kiểm|xử lý|phân tích)/i.test(body)) {
      await page.waitForTimeout(1000);
      return { ok: true, elapsed: Date.now() - start };
    }
    await page.waitForTimeout(2000);
  }
  return { ok: false, elapsed: timeoutMs };
}

function buildCases() {
  const cases = [
    { id: 'CCK_01', kind: 'open' },
    { id: 'CCK_02', kind: 'default' },
  ];
  let i = 3;
  for (const src of ['paste', 'file']) {
    for (const t of TOGGLES) {
      cases.push({ id: `CCK_${String(i++).padStart(2, '0')}`, kind: 'dt', src, t });
    }
  }
  cases.push({ id: `CCK_${String(i++).padStart(2, '0')}`, kind: 'hist' });
  cases.push({ id: `CCK_${String(i++).padStart(2, '0')}`, kind: 'neg' });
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

  push(`# Báo cáo CCK — Chính tả / thể thức NĐ30`);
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
  const tool = tools.find((x) => /chính tả|thể thức/i.test(x.name || ''));
  if (!tool) throw new Error('tool not found');
  push(`- Tool: ${tool.name} ${tool.id}`);
  await openTool(page, tool.id);
  push('- Cổng: ĐẠT');

  let cases = buildCases();
  if (args.smoke) {
    cases = cases.filter((c) => ['CCK_01', 'CCK_02', 'CCK_03', 'CCK_11', 'CCK_19', 'CCK_20'].includes(c.id));
  }
  if (args.only) cases = cases.filter((c) => args.only.includes(c.id));

  const paste = fs.readFileSync(path.join(DATA, 'PASTE-CHINHTA-01.txt'), 'utf8');
  const fileCv = path.join(DATA, 'CC-CV-01.docx');

  push('\n## Kết quả\n| ID | Status | Chi tiết |\n|---|---|---|');

  for (const c of cases) {
    const tag = c.id;
    try {
      if (c.kind === 'open') {
        await page.goto(`${BASE}/cong-cu`);
        await page.waitForTimeout(800);
        await page.getByRole('button', { name: /Kiểm tra chính tả/i }).first().click({ timeout: 10000 });
        await page.waitForTimeout(1200);
        const sh = await shot(page, tag);
        const ok = /chính tả|NĐ 30|Kiểm tra/i.test(await page.locator('body').innerText());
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
        await page.getByRole('button', { name: /^Kiểm tra$/i }).last().click();
        await page.waitForTimeout(2500);
        const sh = await shot(page, tag);
        const body = await page.locator('body').innerText();
        const ok = /Chưa có kết quả|vui lòng|bắt buộc|nhập|chọn|tải/i.test(body);
        await note(tag, 'Thiếu nguồn', ok ? 'PASS' : 'FAIL', body.replace(/\s+/g, ' ').slice(0, 150), [sh]);
        continue;
      }

      await openTool(page, tool.id);

      if (c.kind === 'hist') {
        await pasteContent(page, paste);
        await setAllToggles(page, { spelling: true, nd30: true, export: false });
        const run = await runCheck(page);
        await page.getByRole('button', { name: /Lịch sử/i }).click().catch(() => {});
        await page.waitForTimeout(1000);
        const sh = await shot(page, tag);
        const histOk = /lịch sử|hôm nay|phút|giờ/i.test(await page.locator('body').innerText());
        await note(tag, 'Lịch sử', run.ok && histOk ? 'PASS' : 'FAIL', `run=${run.ok}; hist=${histOk}`, [sh]);
        continue;
      }

      // DT
      if (c.src === 'paste') {
        await pasteContent(page, paste);
      } else {
        const scan = await uploadFile(page, fileCv);
        if (scan.status !== 'ready') {
          await note(tag, 'file-scan', scan.status === 'failed' ? 'FAIL' : 'BLOCKED', `scan=${scan.status}`, [
            await shot(page, `${tag}_scan`),
          ]);
          continue;
        }
      }
      await setAllToggles(page, c.t);
      const run = await runCheck(page);
      const body = await page.locator('body').innerText();
      fs.writeFileSync(path.join(EVID, `${tag}.txt`), body);
      const sh = await shot(page, tag);
      const bothOff = !c.t.spelling && !c.t.nd30;
      const has = !/Chưa có kết quả/i.test(body);
      const ok = bothOff ? run.ok || has || /không có|tắt|chọn/i.test(body) : run.ok && has;
      await note(
        tag,
        `${c.src} spell=${c.t.spelling} nd30=${c.t.nd30} exp=${c.t.export}`,
        ok ? 'PASS' : 'FAIL',
        `run=${run.ok} ${run.elapsed}ms; K-01 không chấm NĐ30`,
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
    '# LESSONS CCK\n- 3 boolean toggle; nguồn file hoặc paste (or_text_key).\n- K-01: không chấm đúng NĐ 30 từ trí nhớ.\n'
  );
  await browser.close();
  process.exit((tallies.FAIL || 0) > 0 ? 1 : 0);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
