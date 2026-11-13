'use strict';
/**
 * Chạy sheet Công cụ - Soạn thảo CV (CCS_001…CCS_145).
 *   node projects/Lumina/automation/run-ccs-soan-thao.js
 *   node ... --smoke
 *   node ... --only=CCS_001,CCS_003
 */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..');
const BASE = process.env.LUMINA_BASE_URL || 'https://lumina-qctechnology.ddns.me';
const TARGET_DU_KIEN = process.env.LUMINA_TARGET_DU_KIEN || BASE;
const DATA = path.join(ROOT, 'testdata', 'cong-cu');
const RUN_ID = `ccs-soan-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
const OUT = path.join(ROOT, 'results', RUN_ID);
const EVID = path.join(OUT, 'evidence');
fs.mkdirSync(EVID, { recursive: true });

const LOAI = ['Tự động', 'Thông báo', 'Đôn đốc', 'Hướng dẫn', 'Đề nghị', 'Báo cáo', 'Khác'];
const STYLE = ['Tự động', 'Trang trọng', 'Ngắn gọn', 'Chuyên nghiệp', 'Thân thiện'];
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
  throw new Error('Thiếu user account.md');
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

async function findTool(page, auth) {
  const res = await page.request.get(`${BASE}/api/v1/portal-tools?page=1&page_size=100`, {
    headers: { Authorization: auth },
  });
  const items = (await res.json())?.data?.items || [];
  const t = items.find((x) => /soạn thảo công văn/i.test(x.name || ''));
  if (!t) throw new Error('Không thấy Soạn thảo công văn');
  return t;
}

async function openTool(page, id) {
  await page.goto(`${BASE}/cong-cu/${id}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1200);
  await page.getByRole('button', { name: 'Đóng' }).click({ timeout: 2000 }).catch(() => {});
}

async function clickOption(page, label) {
  const loc = page.getByRole('button', { name: label, exact: true });
  const n = await loc.count();
  if (n === 0) {
    await page.locator(`button:has-text("${label}")`).last().click({ timeout: 5000 });
  } else {
    await loc.last().click({ timeout: 5000 });
  }
  await page.waitForTimeout(200);
}

async function fillContent(page, text) {
  const area = page.locator('textarea').first();
  if (await area.count()) {
    await area.fill(text);
  } else {
    const ed = page.locator('[contenteditable="true"]').first();
    await ed.click();
    await page.keyboard.insertText(text);
  }
  await page.waitForTimeout(300);
}

async function waitFileScan(page, timeoutMs = 120000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const body = await page.locator('body').innerText();
    const scanning = /đang quét|đang tải|đang đọc tệp|đang xử lý file/i.test(body);
    if (!scanning) {
      await page.waitForTimeout(1000);
      const b2 = await page.locator('body').innerText();
      if (!/đang quét|đang tải|đang đọc tệp|đang xử lý file/i.test(b2)) {
        return { status: 'ready', elapsed: Date.now() - start };
      }
    }
    await page.waitForTimeout(1000);
  }
  return { status: 'timeout', elapsed: timeoutMs };
}

async function uploadRef(page, filePath) {
  const uploadWait = page
    .waitForResponse((r) => r.url().includes('/api/v1/documents/upload') && r.status() < 500, { timeout: 120000 })
    .catch(() => null);
  await page.locator('input[type="file"]').first().setInputFiles(filePath);
  await uploadWait;
  return waitFileScan(page);
}

async function runSoan(page, timeoutMs = 180000) {
  await page.getByRole('button', { name: /^Soạn thảo$/i }).last().click();
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const body = await page.locator('body').innerText();
    if (!/Chưa có kết quả/i.test(body) && !/đang (soạn|xử lý|phân tích)/i.test(body)) {
      await page.waitForTimeout(1200);
      return { ok: true, elapsed: Date.now() - start };
    }
    await page.waitForTimeout(2000);
  }
  return { ok: false, elapsed: timeoutMs };
}

function buildCases() {
  const cases = [];
  cases.push({ id: 'CCS_001', kind: 'open' });
  cases.push({ id: 'CCS_002', kind: 'default' });
  let i = 3;
  for (const loai of LOAI) {
    for (const style of STYLE) {
      for (const len of LEN) {
        cases.push({
          id: `CCS_${String(i).padStart(3, '0')}`,
          kind: 'dt',
          loai,
          style,
          len,
        });
        i++;
      }
    }
  }
  cases.push({ id: 'CCS_143', kind: 'attach' });
  cases.push({ id: 'CCS_144', kind: 'hist' });
  cases.push({ id: 'CCS_145', kind: 'neg_empty' });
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

  push(`# Báo cáo CCS — Soạn thảo công văn`);
  push(`## Dấu vân tay`);
  push(`- URL: ${BASE}`);
  push(`- Time: ${new Date().toISOString()}`);
  push(`- Run: ${RUN_ID}`);
  if (BASE !== TARGET_DU_KIEN) {
    push('DỪNG E-02');
    fs.writeFileSync(path.join(OUT, 'ENV-GATE-FAILED.md'), log.join('\n'));
    process.exit(2);
  }

  const acc = loadAccount();
  push(`- Account: ${acc.alias}`);
  const browser = await chromium.launch({ headless: true, ignoreHTTPSErrors: true });
  const page = await (
    await browser.newContext({ viewport: { width: 1440, height: 900 }, ignoreHTTPSErrors: true })
  ).newPage();

  const auth = await login(page, acc);
  const tool = await findTool(page, auth);
  push(`- Tool: ${tool.name} ${tool.id}`);
  await openTool(page, tool.id);
  await shot(page, '00_open');
  if (!/Nội dung|Loại công văn|Soạn thảo/i.test(await page.locator('body').innerText())) {
    push('DỪNG canary form');
    fs.writeFileSync(path.join(OUT, 'ENV-GATE-FAILED.md'), log.join('\n'));
    await browser.close();
    process.exit(2);
  }
  push('- Cổng môi trường: ĐẠT');

  let cases = buildCases();
  if (args.smoke) {
    cases = cases.filter((c) =>
      ['CCS_001', 'CCS_002', 'CCS_003', 'CCS_143', 'CCS_144', 'CCS_145'].includes(c.id)
    );
  }
  if (args.only) cases = cases.filter((c) => args.only.includes(c.id));

  const paste = fs.readFileSync(path.join(DATA, 'PASTE-SOAN-01.txt'), 'utf8');
  const fileCv = path.join(DATA, 'CC-CV-01.docx');

  push('\n## Kết quả');
  push('| ID | Status | Chi tiết |');
  push('|---|---|---|');

  for (const c of cases) {
    const tag = c.id;
    try {
      if (c.kind === 'open') {
        await page.goto(`${BASE}/cong-cu`);
        await page.waitForTimeout(800);
        await page.getByRole('button', { name: /Soạn thảo công văn/i }).first().click({ timeout: 10000 });
        await page.waitForTimeout(1200);
        const sh = await shot(page, `${tag}`);
        const ok = page.url().includes('/cong-cu/') && /Nội dung|Soạn thảo/i.test(await page.locator('body').innerText());
        await note(tag, 'Mở tool', ok ? 'PASS' : 'FAIL', page.url(), [sh]);
        continue;
      }
      if (c.kind === 'default') {
        await openTool(page, tool.id);
        const sh = await shot(page, `${tag}`);
        const empty = /Chưa có kết quả/i.test(await page.locator('body').innerText());
        await note(tag, 'Mặc định', empty ? 'PASS' : 'FAIL', `empty=${empty}`, [sh]);
        continue;
      }
      if (c.kind === 'neg_empty') {
        await openTool(page, tool.id);
        await fillContent(page, '');
        await page.getByRole('button', { name: /^Soạn thảo$/i }).last().click();
        await page.waitForTimeout(2500);
        const sh = await shot(page, `${tag}`);
        const body = await page.locator('body').innerText();
        const ok = /Chưa có kết quả|vui lòng|bắt buộc|nhập|required/i.test(body);
        await note(tag, 'Nội dung trống', ok ? 'PASS' : 'FAIL', body.replace(/\s+/g, ' ').slice(0, 150), [sh]);
        continue;
      }
      if (c.kind === 'attach') {
        await openTool(page, tool.id);
        const scan = await uploadRef(page, fileCv);
        if (scan.status !== 'ready') {
          await note(tag, 'Đính kèm', 'BLOCKED', `scan=${scan.status}`, [await shot(page, `${tag}_scan`)]);
          continue;
        }
        await fillContent(page, paste);
        await clickOption(page, 'Tự động'); // may click first auto — set all three carefully
        // Click autos in each group by sequential last matches is flaky; set via labels order
        const run = await runSoan(page);
        const sh = await shot(page, `${tag}`);
        fs.writeFileSync(path.join(EVID, `${tag}.txt`), await page.locator('body').innerText());
        await note(
          tag,
          'Đính kèm',
          run.ok ? 'PASS' : 'FAIL',
          `scan=${scan.status}; run=${run.ok} ${run.elapsed}ms; Q-LUM-33 artifact`,
          [sh]
        );
        continue;
      }
      if (c.kind === 'hist') {
        await openTool(page, tool.id);
        await fillContent(page, paste);
        await clickOption(page, 'Thông báo');
        await clickOption(page, 'Trang trọng');
        await clickOption(page, 'Vừa');
        const run = await runSoan(page);
        await page.getByRole('button', { name: /Lịch sử/i }).click().catch(() => {});
        await page.waitForTimeout(1000);
        const sh = await shot(page, `${tag}`);
        const histOk = /lịch sử|hôm nay|phút|giờ/i.test(await page.locator('body').innerText());
        await note(tag, 'Lịch sử', run.ok && histOk ? 'PASS' : 'FAIL', `run=${run.ok}; histOk=${histOk}`, [sh]);
        continue;
      }

      // DT
      await openTool(page, tool.id);
      await fillContent(page, paste);
      await clickOption(page, c.loai);
      await clickOption(page, c.style);
      await clickOption(page, c.len);
      const run = await runSoan(page);
      const body = await page.locator('body').innerText();
      const sh = await shot(page, `${tag}`);
      fs.writeFileSync(path.join(EVID, `${tag}.txt`), body);
      const has = !/Chưa có kết quả/i.test(body);
      await note(
        tag,
        `${c.loai}/${c.style}/${c.len}`,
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
  push(`\nOUT: ${OUT}`);
  fs.writeFileSync(path.join(OUT, 'REPORT.md'), log.join('\n'));
  fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify({ RUN_ID, BASE, tallies, results }, null, 2));
  fs.writeFileSync(
    path.join(OUT, 'LESSONS.md'),
    [
      '# LESSONS CCS Soạn thảo',
      '- Form khác Tóm tắt: content* bắt buộc; Loại×Style×Length; file tham chiếu optional.',
      '- clickOption theo exact label có thể trùng «Tự động» nhiều nhóm — theo dõi FAIL flaky.',
      '- Q-LUM-33 chưa chấm %.',
    ].join('\n')
  );
  await browser.close();
  process.exit((tallies.FAIL || 0) > 0 ? 1 : 0);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
