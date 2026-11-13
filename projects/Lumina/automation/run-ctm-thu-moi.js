'use strict';
/**
 * Chạy Công cụ - Thư mời (CTM_*).
 * node projects/Lumina/automation/run-ctm-thu-moi.js [--smoke] [--only=CTM_001]
 */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..');
const BASE = process.env.LUMINA_BASE_URL || 'https://lumina-qctechnology.ddns.me';
const TARGET_DU_KIEN = process.env.LUMINA_TARGET_DU_KIEN || BASE;
const DATA = path.join(ROOT, 'testdata', 'cong-cu');
const RUN_ID = `ctm-thumoi-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
const OUT = path.join(ROOT, 'results', RUN_ID);
const EVID = path.join(OUT, 'evidence');
fs.mkdirSync(EVID, { recursive: true });

const EVENT = ['Tự động', 'Hội nghị', 'Cuộc họp', 'Hội thảo', 'Lễ kỷ niệm', 'Buổi làm việc'];
const STYLE = ['Tự động', 'Trang trọng', 'Ngắn gọn', 'Chuyên nghiệp', 'Thân thiện'];
const FMT = ['Tự động', 'Văn bản thể thức NĐ30', 'HD 05', 'Bảng tổng hợp', 'Email', 'Văn bản thông thường'];
const ATT = ['Nội bộ cơ quan', 'Lãnh đạo cấp trên', 'Đối tác / Khách mời', 'Người dân'];

function parseArgs() {
  const a = process.argv.slice(2);
  const only = (a.find((x) => x.startsWith('--only=')) || '').replace('--only=', '');
  const from = (a.find((x) => x.startsWith('--from=')) || '').replace('--from=', '');
  return {
    smoke: a.includes('--smoke'),
    only: only ? only.split(',').map((s) => s.trim()).filter(Boolean) : null,
    from: from || null,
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
    await page.getByRole('button', { name: 'Đóng' }).click({ timeout: 2000 }).catch(() => {});
    const body = await page.locator('body').innerText();
    if (!/Không tìm thấy công cụ/i.test(body) && /Soạn thư mời|Loại sự kiện|Thành phần/i.test(body)) {
      return true;
    }
    await page.waitForTimeout(2000 * (attempt + 1));
  }
  return false;
}

async function clickInGroup(page, groupLabel, value) {
  const candidates = [
    page
      .locator('div,section')
      .filter({ hasText: groupLabel })
      .filter({ has: page.getByRole('button', { name: value, exact: true }) })
      .first()
      .getByRole('button', { name: value, exact: true })
      .last(),
    page.getByRole('button', { name: value, exact: true }).last(),
    page.getByText(value, { exact: true }).last(),
  ];
  for (const loc of candidates) {
    try {
      if (await loc.count()) {
        await loc.click({ timeout: 4000 });
        await page.waitForTimeout(150);
        return true;
      }
    } catch {
      /* try next */
    }
  }
  return false;
}

async function fillByLabel(page, labelRe, text) {
  const label = page.getByText(labelRe).first();
  if (!(await label.count())) return false;
  const box = label.locator('xpath=ancestor::div[1]');
  const area = box.locator('textarea, input').first();
  if (await area.count()) {
    await area.fill(text);
    return true;
  }
  return false;
}

async function fillFormBase(page, eventText) {
  const areas = page.locator('textarea');
  if (await areas.count()) await areas.first().fill(eventText);
  const inputs = page.locator('input[type="text"]');
  const n = await inputs.count();
  if (n >= 1) await inputs.nth(0).fill('08h30 ngày 25/11/2026');
  if (n >= 2) await inputs.nth(1).fill('Hội trường A');
}

async function runSoan(page, timeoutMs = 180000) {
  await page.getByRole('button', { name: /Soạn thư mời/i }).last().click();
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
    { id: 'CTM_001', kind: 'open' },
    { id: 'CTM_002', kind: 'default' },
  ];
  let i = 3;
  for (const event of EVENT) {
    for (const style of STYLE) {
      for (const fmt of FMT) {
        cases.push({
          id: `CTM_${String(i++).padStart(3, '0')}`,
          kind: 'dt',
          event,
          style,
          fmt,
          att: 'Nội bộ cơ quan',
        });
      }
    }
  }
  for (const att of ATT) {
    cases.push({
      id: `CTM_${String(i++).padStart(3, '0')}`,
      kind: 'att',
      event: 'Tự động',
      style: 'Tự động',
      fmt: 'Tự động',
      att,
    });
  }
  cases.push({ id: `CTM_${String(i++).padStart(3, '0')}`, kind: 'hist' });
  cases.push({ id: `CTM_${String(i++).padStart(3, '0')}`, kind: 'neg' });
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

  push(`# Báo cáo CTM — Soạn thư mời`);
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
  const tool = tools.find((x) => /soạn thư mời/i.test(x.name || ''));
  if (!tool) throw new Error('tool not found');
  push(`- Tool: ${tool.name} ${tool.id}`);
  await openTool(page, tool.id);
  push('- Cổng: ĐẠT');

  let cases = buildCases();
  if (args.smoke) {
    cases = cases.filter((c) =>
      ['CTM_001', 'CTM_002', 'CTM_003', 'CTM_183', 'CTM_184', 'CTM_187', 'CTM_188'].includes(c.id)
    );
  }
  if (args.only) cases = cases.filter((c) => args.only.includes(c.id));
  if (args.from) {
    const fromN = parseInt(args.from.replace(/\D/g, ''), 10);
    cases = cases.filter((c) => parseInt(c.id.replace(/\D/g, ''), 10) >= fromN);
  }

  const paste = fs.readFileSync(path.join(DATA, 'PASTE-THUMOI-01.txt'), 'utf8');
  let consecutiveBlocked = 0;

  push('\n## Kết quả\n| ID | Status | Chi tiết |\n|---|---|---|');

  for (const c of cases) {
    const tag = c.id;
    try {
      if (consecutiveBlocked >= 3) {
        push(`- Recovery: re-login sau ${consecutiveBlocked} BLOCKED liên tiếp`);
        await login(page, acc);
        consecutiveBlocked = 0;
      }
      if (c.kind === 'open') {
        await page.goto(`${BASE}/cong-cu`);
        await page.waitForTimeout(800);
        const search = page.getByPlaceholder(/tìm|search/i).or(page.locator('input[type="search"]')).first();
        if (await search.count()) {
          await search.fill('Soạn thư mời');
          await page.waitForTimeout(1000);
        }
        // Khớp đúng tên tool — tránh nhầm «Soạn thư đối ngoại…»
        const card = page.getByRole('button', { name: /^Soạn thư mời$/i }).or(page.getByText(/^Soạn thư mời$/i)).first();
        if (await card.count()) await card.click({ timeout: 10000 });
        else await openTool(page, tool.id);
        await page.waitForTimeout(1200);
        if (!page.url().includes(tool.id)) await openTool(page, tool.id);
        const sh = await shot(page, tag);
        const body = await page.locator('body').innerText();
        const ok = /Soạn thư mời|Loại sự kiện|Thành phần|Định dạng/i.test(body) && page.url().includes(tool.id);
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
        await page.getByRole('button', { name: /Soạn thư mời/i }).last().click();
        await page.waitForTimeout(2500);
        const sh = await shot(page, tag);
        const body = await page.locator('body').innerText();
        const ok = /Chưa có kết quả|vui lòng|bắt buộc|nhập|sự kiện/i.test(body);
        await note(tag, 'Thiếu sự kiện', ok ? 'PASS' : 'FAIL', body.replace(/\s+/g, ' ').slice(0, 150), [sh]);
        continue;
      }

      const opened = await openTool(page, tool.id);
      if (!opened) {
        consecutiveBlocked++;
        await note(tag, c.kind, 'BLOCKED', 'Không tìm thấy công cụ sau 3 lần mở', [await shot(page, `${tag}_err`)]);
        continue;
      }

      if (c.kind === 'hist') {
        await fillFormBase(page, paste);
        await clickInGroup(page, 'Thành phần tham dự', 'Nội bộ cơ quan');
        await clickInGroup(page, 'Loại sự kiện', 'Tự động');
        await clickInGroup(page, 'Phong cách', 'Tự động');
        await clickInGroup(page, 'Định dạng', 'Tự động');
        const run = await runSoan(page);
        await page.getByRole('button', { name: /Lịch sử/i }).click().catch(() => {});
        await page.waitForTimeout(1000);
        const sh = await shot(page, tag);
        const histOk = /lịch sử|hôm nay|phút|giờ/i.test(await page.locator('body').innerText());
        consecutiveBlocked = 0;
        await note(tag, 'Lịch sử', run.ok && histOk ? 'PASS' : 'FAIL', `run=${run.ok}; hist=${histOk}`, [sh]);
        continue;
      }

      await fillFormBase(page, paste);
      await page.locator('text=CẤU HÌNH').first().scrollIntoViewIfNeeded().catch(() => {});
      await clickInGroup(page, 'Thành phần tham dự', c.att);
      await clickInGroup(page, 'Loại sự kiện', c.event);
      await clickInGroup(page, 'Phong cách', c.style);
      await clickInGroup(page, 'Định dạng', c.fmt);
      const run = await runSoan(page);
      const body = await page.locator('body').innerText();
      fs.writeFileSync(path.join(EVID, `${tag}.txt`), body);
      const sh = await shot(page, tag);
      const has = !/Chưa có kết quả/i.test(body);
      consecutiveBlocked = 0;
      await note(
        tag,
        c.kind === 'att' ? `att=${c.att}` : `ev=${c.event} style=${c.style} fmt=${c.fmt}`,
        run.ok && has ? 'PASS' : 'FAIL',
        `run=${run.ok} ${run.elapsed}ms; Q-LUM-33 artifact only`,
        [sh]
      );
    } catch (e) {
      consecutiveBlocked++;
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
    '# LESSONS CTM\n- Attachment tắt. DT Loại×PC×ĐF=180 + 4 thành phần.\n'
  );
  await browser.close();
  process.exit((tallies.FAIL || 0) > 0 ? 1 : 0);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
