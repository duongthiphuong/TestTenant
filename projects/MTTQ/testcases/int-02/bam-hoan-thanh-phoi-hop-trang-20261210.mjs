/**
 * Mở hồ sơ được chỉ định, đăng nhập tài khoản do người chạy cung cấp,
 * bấm Hoàn thành trong phần giao đơn vị phối hợp.
 * Mật khẩu chỉ nhận qua biến môi trường, không ghi ra báo cáo.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../../..');
const BASE = 'https://ubmattran-caobang.ddns.net';
const TARGET = `${BASE}/Petitions/Detail/3a25716a-09af-a82d-45d3-243fb1c18195?returnUrl=%2Fadmin%2FPetitions%3FCurrentPage%3D1%26PageSize%3D10%26AccessMode%3DProcessing`;
const USER = process.env.MTTQ_RUN_USER;
const PASS = process.env.MTTQ_RUN_PASS;
const stamp = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 16).replace(/\D/g, '');
const OUT = path.join(repo, `projects/MTTQ/results/hoso/${stamp.slice(0, 12)}-hoan-thanh-phoi-hop-trang`);
fs.mkdirSync(OUT, { recursive: true });
const log = (m) => console.log(`[${new Date().toISOString().slice(11, 19)}] ${m}`);
const cut = (s, n = 500) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, n);

const evidence = {
  base: BASE,
  target: TARGET.replace(BASE, ''),
  account: 'trang',
  at: new Date().toISOString(),
};

async function shot(page, name) {
  await page.screenshot({ path: path.join(OUT, name), fullPage: true });
}

if (!USER || !PASS) {
  console.error('Thiếu MTTQ_RUN_USER hoặc MTTQ_RUN_PASS');
  process.exit(1);
}

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, ignoreHTTPSErrors: true });
const page = await context.newPage();
const net = [];
page.on('response', async (r) => {
  const url = r.url();
  if (!/ubmattran|\/admin\/|\/Petitions\/|\/api\//i.test(url)) return;
  let body = '';
  try { body = cut(await r.text(), 220); } catch { /* */ }
  net.push({
    status: r.status(),
    method: r.request().method(),
    url: url.replace(BASE, ''),
    location: r.headers().location || '',
    resource: r.request().resourceType(),
    body,
  });
});

try {
  await page.goto(`${BASE}/admin/Account/Login`, { waitUntil: 'domcontentloaded' });
  await page.fill('input[name="LoginInput.UserNameOrEmailAddress"], #LoginInput_UserNameOrEmailAddress', USER);
  await page.fill('input[name="LoginInput.Password"], #LoginInput_Password', PASS);
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded' }).catch(() => {}),
    page.click('button[type=submit]'),
  ]);
  await page.waitForTimeout(1000);
  await shot(page, '00-sau-login.png');
  evidence.afterLogin = page.url().replace(BASE, '');
  const loginText = cut(await page.locator('body').innerText(), 300);
  evidence.loginOk = !/\/Account\/Login/i.test(page.url());
  if (!evidence.loginOk) {
    evidence.loginMessage = loginText;
    throw new Error('Đăng nhập không thành công');
  }
  log(`login ok → ${evidence.afterLogin}`);

  const opened = await page.goto(TARGET, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);
  evidence.open = { http: opened?.status(), url: page.url().replace(BASE, '') };
  await shot(page, '01-mo-ho-so.png');

  // Đóng modal lịch sử nếu che nút
  for (let i = 0; i < 3; i++) {
    const hist = page.locator('.modal.show').filter({ hasText: /Lịch sử/i });
    if (!(await hist.count())) break;
    await page.keyboard.press('Escape').catch(() => {});
    await page.waitForTimeout(300);
  }
  await page.evaluate(() => {
    document.querySelectorAll('.modal.show').forEach((m) => {
      if (/Cập nhật tiến độ|Bạn chắc chắn/i.test(m.innerText || '')) return;
      m.classList.remove('show');
    });
  });
  await shot(page, '01b-sau-dong-modal.png');

  evidence.pageText = cut(await page.locator('body').innerText(), 1800);
  evidence.buttons = await page.evaluate(() => [...document.querySelectorAll('button, a.btn, input[type=submit]')]
    .filter((e) => e.offsetParent !== null)
    .map((e) => (e.innerText || e.value || '').replace(/\s+/g, ' ').trim())
    .filter((t) => t && t.length < 80));
  evidence.coordSection = await page.evaluate(() => {
    const heads = [...document.querySelectorAll('h1,h2,h3,h4,h5,div,section,span')]
      .filter((e) => /phối hợp|Phối hợp/i.test(e.innerText || '') && (e.innerText || '').length < 80);
    return heads.slice(0, 12).map((e) => (e.innerText || '').replace(/\s+/g, ' ').trim());
  });
  log(`nút: ${evidence.buttons.join(' | ')}`);
  log(`mục phối hợp: ${evidence.coordSection.join(' | ')}`);

  const completeButtons = page.locator('button, a.btn').filter({ hasText: /Hoàn thành/i });
  evidence.completeCount = await completeButtons.count();
  evidence.completeLabels = [];
  for (let i = 0; i < evidence.completeCount; i++) {
    const b = completeButtons.nth(i);
    evidence.completeLabels.push({
      i,
      text: cut(await b.innerText().catch(() => ''), 60),
      visible: await b.isVisible().catch(() => false),
    });
  }
  log(`nút Hoàn thành: ${JSON.stringify(evidence.completeLabels)}`);

  // Nếu chưa có nút Hoàn thành trên thẻ, mở Cập nhật tiến độ trong khối phối hợp
  const visibleComplete = evidence.completeLabels.find((x) => x.visible);
  if (!visibleComplete) {
    const prog = page.locator('button').filter({ hasText: /Cập nhật tiến độ/i });
    const n = await prog.count();
    evidence.progressButtons = n;
    // Ưu tiên nút nằm trong khối phối hợp
    let clickedProg = false;
    for (let i = 0; i < n; i++) {
      const btn = prog.nth(i);
      if (!(await btn.isVisible().catch(() => false))) continue;
      const inCoord = await btn.evaluate((el) => {
        const box = el.closest('.cv-coord-card, [class*="coord"], section, .card') || el.parentElement;
        return /phối hợp|Đang làm|Chưa làm/i.test(box?.innerText || '');
      });
      if (inCoord || n === 1) {
        await btn.click();
        clickedProg = true;
        break;
      }
    }
    if (!clickedProg && n) {
      await prog.first().click();
      clickedProg = true;
    }
    evidence.openedProgress = clickedProg;
    await page.waitForTimeout(1000);
    await shot(page, '02-modal-tien-do.png');
  }

  const modal = page.locator('.modal.show').filter({ hasText: /Cập nhật tiến độ|Hoàn thành/i }).last();
  if (await modal.count()) {
    evidence.modalText = cut(await modal.innerText().catch(() => ''), 600);
    const pct = modal.locator('input[name="AssignmentProgressPercent"], input[type="number"]').first();
    if (await pct.count()) {
      const v = await pct.inputValue().catch(() => '');
      if (!v) {
        const chip = modal.locator('[data-cv-progress-preset="50"], button').filter({ hasText: /50%/ }).first();
        if (await chip.count()) await chip.click().catch(() => {});
        if (!(await pct.inputValue().catch(() => ''))) await pct.fill('50');
      }
    }
    const ta = modal.locator('textarea').last();
    if (await ta.count()) {
      const cur = await ta.inputValue().catch(() => '');
      if (!cur.trim()) await ta.fill(`QA-AUTOTEST hoan thanh phoi hop ${Date.now()}`);
    }
    await shot(page, '03-truoc-hoan-thanh.png');
  }

  const before = net.length;
  const done = page.locator('.modal.show button.cv-coord-progress-modal__btn-complete, .modal.show button').filter({ hasText: /Hoàn thành/ });
  evidence.completeAfterFill = await done.count();
  let clicked = false;
  if (await done.count()) {
    await done.first().click({ force: true });
    clicked = true;
  }
  evidence.clickedComplete = clicked;
  log(`bấm Hoàn thành=${clicked} count=${evidence.completeAfterFill}`);
  await page.waitForTimeout(800);
  await shot(page, '04-sau-bam-hoan-thanh.png');
  evidence.afterClickText = cut(await page.locator('body').innerText(), 500);

  const dongY = page.getByRole('button', { name: /^Đồng ý$/i }).last();
  if (await dongY.isVisible().catch(() => false)) {
    evidence.confirmShown = true;
    const nav = page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 20000 }).catch(() => null);
    await dongY.click();
    await nav;
    await page.waitForTimeout(2500);
  } else {
    evidence.confirmShown = false;
    await page.waitForTimeout(2000);
  }
  await shot(page, '05-sau-xac-nhan.png');

  const bodyText = await page.locator('body').innerText();
  const related = net.slice(before);
  evidence.result = {
    url: page.url().replace(BASE, ''),
    is404Page: /Đường dẫn không tồn tại hoặc đã bị di chuyển/i.test(bodyText),
    bodyHead: cut(bodyText, 700),
    related: related.map((x) => ({ status: x.status, method: x.method, url: x.url, location: x.location })),
    net404: related.filter((x) => x.status === 404).map((x) => ({ status: x.status, method: x.method, url: x.url, location: x.location, body: x.body })),
    all404: net.filter((x) => x.status === 404).map((x) => ({ status: x.status, method: x.method, url: x.url })),
  };
  evidence.verdict = evidence.result.is404Page || evidence.result.net404.length
    ? 'CÓ 404 sau khi bấm Hoàn thành'
    : 'KHÔNG thấy 404 sau khi bấm Hoàn thành';
  log(evidence.verdict);
  log(`url=${evidence.result.url}`);
  log(evidence.result.related.map((x) => `${x.method} ${x.status} ${x.url}`).join(' ; ') || '(không có request sau khi bấm)');
} catch (e) {
  evidence.error = e.message;
  log('DỪNG: ' + e.message);
  await shot(page, 'ERR.png').catch(() => {});
} finally {
  fs.writeFileSync(path.join(OUT, 'REPORT.json'), JSON.stringify(evidence, null, 2));
  const md = [
    '# Bấm Hoàn thành — phần giao đơn vị phối hợp',
    '',
    '## Dấu vân tay môi trường',
    `- URL đã bắn vào: ${TARGET}`,
    '- Tài khoản: trang',
    `- Thời điểm: ${evidence.at}`,
    `- Sau đăng nhập: ${evidence.afterLogin || '—'}`,
    `- Mở hồ sơ: HTTP ${evidence.open?.http ?? '—'} · ${evidence.open?.url || '—'}`,
    `- Kết quả: ${evidence.verdict || evidence.error || '—'}`,
    '',
    '## Nút nhìn thấy',
    ...(evidence.buttons || []).map((b) => `- ${b}`),
    '',
    '## Sau thao tác',
    '```json',
    JSON.stringify(evidence.result || { error: evidence.error, loginMessage: evidence.loginMessage }, null, 2),
    '```',
    '',
  ].join('\n');
  fs.writeFileSync(path.join(OUT, 'REPORT.md'), md);
  log(`báo cáo: ${path.relative(repo, OUT)}`);
  await browser.close();
}
