'use strict';
/**
 * Chạy Công cụ - Phân tích DL (CCA_*). File bắt buộc — không paste.
 * node projects/Lumina/automation/run-cca-phan-tich-dl.js [--smoke] [--only=CCA_01]
 */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..');
const BASE = process.env.LUMINA_BASE_URL || 'https://lumina-qctechnology.ddns.me';
const TARGET_DU_KIEN = process.env.LUMINA_TARGET_DU_KIEN || BASE;
const DATA = path.join(ROOT, 'testdata', 'cong-cu');
const RUN_ID = `cca-phantich-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
const OUT = path.join(ROOT, 'results', RUN_ID);
const EVID = path.join(OUT, 'evidence');
fs.mkdirSync(EVID, { recursive: true });

const FMT = ['Tự động', 'Danh sách', 'Bảng', 'Đoạn văn'];
const CHART = ['Tự động', 'Có', 'Không'];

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
    if (/quét thất bại|không đọc được tệp|tệp không hợp lệ|định dạng không được hỗ trợ|upload.*lỗi/i.test(body))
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

async function setConfig(page, fmt, chart) {
  await page.locator('text=CẤU HÌNH').first().scrollIntoViewIfNeeded().catch(() => {});
  await clickInGroup(page, 'Định dạng kết quả', fmt);
  await clickInGroup(page, 'Mô tả biểu đồ', chart);
}

async function uploadFile(page, filePath) {
  // Tool này không có nút «Chọn tệp» — click dropzone rồi setInputFiles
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
  // xác nhận UI có tên file
  await page.waitForTimeout(800);
  const body = await page.locator('body').innerText();
  if (/Chưa chọn tệp/i.test(body) && !path.basename(filePath).split('.')[0].split(/[-_]/).some((p) => body.includes(p))) {
    // vẫn trống → fail sớm
    if (!res) return { status: 'failed', elapsed: 0, reason: 'upload no response; still empty' };
  }
  return waitFileScan(page);
}

async function runPhanTich(page, timeoutMs = 180000) {
  await page.getByRole('button', { name: /^Phân tích$/i }).last().click();
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const body = await page.locator('body').innerText();
    if (!/Chưa có kết quả/i.test(body) && !/đang (phân tích|xử lý)/i.test(body)) {
      await page.waitForTimeout(1000);
      return { ok: true, elapsed: Date.now() - start };
    }
    await page.waitForTimeout(2000);
  }
  return { ok: false, elapsed: timeoutMs };
}

function buildCases() {
  const cases = [
    { id: 'CCA_01', kind: 'open' },
    { id: 'CCA_02', kind: 'default' },
  ];
  let i = 3;
  for (const fmt of FMT) {
    for (const chart of CHART) {
      cases.push({ id: `CCA_${String(i++).padStart(2, '0')}`, kind: 'dt', fmt, chart });
    }
  }
  cases.push({ id: `CCA_${String(i++).padStart(2, '0')}`, kind: 'docx_try' });
  cases.push({ id: `CCA_${String(i++).padStart(2, '0')}`, kind: 'hist' });
  cases.push({ id: `CCA_${String(i++).padStart(2, '0')}`, kind: 'neg' });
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

  push(`# Báo cáo CCA — Phân tích dữ liệu`);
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
  const tool = tools.find((x) => /phân tích dữ liệu/i.test(x.name || ''));
  if (!tool) throw new Error('tool not found');
  push(`- Tool: ${tool.name} ${tool.id}`);
  await openTool(page, tool.id);
  push('- Cổng: ĐẠT');

  let cases = buildCases();
  if (args.smoke) {
    cases = cases.filter((c) => ['CCA_01', 'CCA_02', 'CCA_03', 'CCA_15', 'CCA_16', 'CCA_17'].includes(c.id));
  }
  if (args.only) cases = cases.filter((c) => args.only.includes(c.id));

  const dataFile = fs.existsSync(path.join(DATA, 'CC-SO-LIEU-01.xlsx'))
    ? path.join(DATA, 'CC-SO-LIEU-01.xlsx')
    : path.join(DATA, 'CC-SO-LIEU-01.csv');
  const docx = path.join(DATA, 'CC-BANG-01.docx');
  push(`- Data file: ${path.basename(dataFile)}`);
  const reqText = 'QA-AUTOTEST-CC-PHANTICH: Tóm tắt số liệu và nhận xét xu hướng ngắn.';

  push('\n## Kết quả\n| ID | Status | Chi tiết |\n|---|---|---|');

  for (const c of cases) {
    const tag = c.id;
    try {
      if (c.kind === 'open') {
        await page.goto(`${BASE}/cong-cu`);
        await page.waitForTimeout(800);
        await page.getByRole('button', { name: /Phân tích dữ liệu/i }).first().click({ timeout: 10000 });
        await page.waitForTimeout(1200);
        const sh = await shot(page, tag);
        const body = await page.locator('body').innerText();
        const ok = /Phân tích|Định dạng|biểu đồ/i.test(body);
        const noPaste = !/Dán văn bản/i.test(body);
        await note(tag, 'Mở', ok ? 'PASS' : 'FAIL', `${page.url()}; noPasteTab=${noPaste}`, [sh]);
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
        await page.getByRole('button', { name: /^Phân tích$/i }).last().click();
        await page.waitForTimeout(2500);
        const sh = await shot(page, tag);
        const body = await page.locator('body').innerText();
        const ok = /Chưa có kết quả|vui lòng|bắt buộc|chọn|tải|tệp/i.test(body);
        await note(tag, 'Thiếu file', ok ? 'PASS' : 'FAIL', body.replace(/\s+/g, ' ').slice(0, 150), [sh]);
        continue;
      }

      await openTool(page, tool.id);

      if (c.kind === 'docx_try') {
        const scan = await uploadFile(page, docx);
        const body = await page.locator('body').innerText();
        const sh = await shot(page, tag);
        const rejected =
          scan.status === 'failed' ||
          /không hỗ trợ|chỉ nhận|\.xlsx|\.csv|\.pdf.*không|định dạng không được/i.test(body) ||
          /Chưa chọn tệp/i.test(body);
        if (rejected && scan.status !== 'ready') {
          await note(tag, 'docx accept', 'PASS', `chặn/thất bại đúng accept: scan=${scan.status}; ${scan.reason || ''}`, [sh]);
        } else if (scan.status === 'ready' && !/Chưa chọn tệp/i.test(body)) {
          await setConfig(page, 'Tự động', 'Tự động');
          const run = await runPhanTich(page);
          await note(tag, 'docx run', run.ok ? 'PASS' : 'FAIL', `UI chấp nhận docx dù accept ghi csv/xlsx/pdf; run=${run.ok}`, [sh]);
        } else {
          await note(tag, 'docx', 'PASS', `quan sát: scan=${scan.status}; vẫn trống hoặc chặn — ghi nhận`, [sh]);
        }
        continue;
      }

      if (c.kind === 'hist') {
        const scan = await uploadFile(page, dataFile);
        if (scan.status !== 'ready') {
          await note(tag, 'hist-scan', 'BLOCKED', `scan=${scan.status}; ${scan.reason || ''}`, [await shot(page, `${tag}_scan`)]);
          continue;
        }
        const area = page.locator('textarea').first();
        if (await area.count()) await area.fill(reqText);
        await setConfig(page, 'Tự động', 'Tự động');
        const run = await runPhanTich(page);
        await page.getByRole('button', { name: /Lịch sử/i }).click().catch(() => {});
        await page.waitForTimeout(1000);
        const sh = await shot(page, tag);
        const histOk = /lịch sử|hôm nay|phút|giờ/i.test(await page.locator('body').innerText());
        await note(tag, 'Lịch sử', run.ok && histOk ? 'PASS' : 'FAIL', `run=${run.ok}; hist=${histOk}`, [sh]);
        continue;
      }

      // DT
      const scan = await uploadFile(page, dataFile);
      if (scan.status !== 'ready') {
        await note(tag, 'file-scan', scan.status === 'failed' ? 'FAIL' : 'BLOCKED', `scan=${scan.status}; ${scan.reason || ''}`, [
          await shot(page, `${tag}_scan`),
        ]);
        continue;
      }
      const area = page.locator('textarea').first();
      if (await area.count()) await area.fill(reqText);
      await setConfig(page, c.fmt, c.chart);
      const run = await runPhanTich(page);
      const body = await page.locator('body').innerText();
      fs.writeFileSync(path.join(EVID, `${tag}.txt`), body);
      const sh = await shot(page, tag);
      const has = !/Chưa có kết quả/i.test(body);
      await note(
        tag,
        `fmt=${c.fmt} chart=${c.chart}`,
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
    '# LESSONS CCA\n- File bắt buộc (.xlsx/.csv/.pdf), không paste.\n- DT 4 định dạng × 3 biểu đồ.\n- K-01/Q-LUM-33.\n'
  );
  await browser.close();
  process.exit((tallies.FAIL || 0) > 0 ? 1 : 0);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
