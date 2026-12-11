/**
 * Đăng nhập trang, mở hồ sơ đã chỉ định, chọn 100% rồi bấm Hoàn thành
 * trong phần giao đơn vị phối hợp.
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
const OUT = path.join(repo, `projects/MTTQ/results/hoso/${stamp.slice(0, 12)}-hoan-thanh-100-phoi-hop`);
fs.mkdirSync(OUT, { recursive: true });
const log = (m) => console.log(`[${new Date().toISOString().slice(11, 19)}] ${m}`);
const cut = (s, n = 600) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, n);

const evidence = { base: BASE, target: TARGET.replace(BASE, ''), account: 'trang', at: new Date().toISOString() };
async function shot(page, name) {
  await page.screenshot({ path: path.join(OUT, name), fullPage: true });
}

if (!USER || !PASS) {
  console.error('Thiếu MTTQ_RUN_USER hoặc MTTQ_RUN_PASS');
  process.exit(1);
}

const browser = await chromium.launch({ headless: true });
const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 }, ignoreHTTPSErrors: true })).newPage();
const net = [];
page.on('response', async (r) => {
  const url = r.url();
  if (!/ubmattran|\/Petitions\/|\/admin\/|\/api\//i.test(url)) return;
  net.push({
    status: r.status(),
    method: r.request().method(),
    url: url.replace(BASE, ''),
    location: r.headers().location || '',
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
  await page.waitForTimeout(800);
  evidence.loginOk = !/\/Account\/Login/i.test(page.url());
  evidence.afterLogin = page.url().replace(BASE, '');
  await shot(page, '00-sau-login.png');
  if (!evidence.loginOk) throw new Error('Đăng nhập không thành công');

  const opened = await page.goto(TARGET, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1200);
  evidence.open = { http: opened?.status(), url: page.url().replace(BASE, '') };
  await shot(page, '01-mo-ho-so.png');
  evidence.beforeText = cut(await page.locator('body').innerText(), 1600);
  evidence.buttons = await page.evaluate(() => [...document.querySelectorAll('button, a.btn')]
    .filter((e) => e.offsetParent !== null)
    .map((e) => (e.innerText || '').replace(/\s+/g, ' ').trim())
    .filter(Boolean));
  log(`nút: ${evidence.buttons.join(' | ')}`);

  const startBtn = page.getByRole('button', { name: /Tiếp nhận/i });
  evidence.startCount = await startBtn.count();
  evidence.startVisible = evidence.startCount > 0;
  if (evidence.startCount) {
    await startBtn.first().click({ force: true });
    await page.waitForTimeout(1800);
    const confirmStart = page.getByRole('button', { name: /^Đồng ý$/i }).last();
    if (await confirmStart.isVisible().catch(() => false)) await confirmStart.click({ force: true });
    await page.waitForTimeout(1500);
  }
  await shot(page, '01c-sau-tiep-nhan.png');
  log(`sau tiếp nhận: ${cut(await page.locator('body').innerText(), 240)}`);

  const prog = page.locator('button').filter({ hasText: /Cập nhật tiến độ/i });
  evidence.progressVisible = [];
  evidence.progressCount = await prog.count();
  for (let i = 0; i < await prog.count(); i++) {
    evidence.progressVisible.push(await prog.nth(i).isVisible().catch(() => false));
  }

  // Nếu phần việc đã hoàn thành, thử mở lại nếu có nút mở lại / cập nhật
  let openedModal = false;
  if (await prog.count()) {
    await prog.first().click({ force: true });
    openedModal = true;
    await page.waitForTimeout(800);
    if (!(await page.locator('.modal.show').count())) openedModal = false;
  }
  if (!openedModal) {
    const reopen = page.locator('button, a').filter({ hasText: /Mở lại|Cập nhật tiến độ|Hoàn thành/i });
    evidence.reopenCandidates = [];
    for (let i = 0; i < await reopen.count(); i++) {
      evidence.reopenCandidates.push({
        text: cut(await reopen.nth(i).innerText().catch(() => ''), 40),
        visible: await reopen.nth(i).isVisible().catch(() => false),
      });
    }
  }
  evidence.openedModal = openedModal;
  await page.waitForTimeout(800);
  await shot(page, '02-sau-mo-modal.png');

  if (openedModal) {
    const modal = page.locator('.modal.show').last();
    evidence.modalText = cut(await modal.innerText().catch(() => ''), 500);
    await modal.locator('[data-cv-progress-preset="100"]').click({ force: true });
    const pct = modal.locator('input[name="AssignmentProgressPercent"]');
    if (await pct.count() && (await pct.inputValue()) !== '100') await pct.fill('100');
    evidence.percent = await pct.inputValue().catch(() => '');
    const ta = modal.locator('textarea[name="AssignmentResultContent"], textarea').last();
    if (await ta.count()) {
      const cur = await ta.inputValue().catch(() => '');
      if (!cur.trim()) await ta.fill(`QA-AUTOTEST hoan thanh 100 ${Date.now()}`);
      evidence.resultText = await ta.inputValue().catch(() => '');
    }
    await shot(page, '03-chon-100.png');
    const before = net.length;
    await modal.locator('button').filter({ hasText: /Hoàn thành/ }).first().click({ force: true });
    await page.waitForTimeout(800);
    await shot(page, '04-sau-bam-hoan-thanh.png');
    const dongY = page.getByRole('button', { name: /^Đồng ý$/i }).last();
    evidence.confirmShown = await dongY.isVisible().catch(() => false);
    if (evidence.confirmShown) {
      const nav = page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 20000 }).catch(() => null);
      await dongY.click();
      await nav;
      await page.waitForTimeout(2500);
    } else {
      await page.waitForTimeout(2000);
    }
    await shot(page, '05-sau-xac-nhan.png');
    const bodyText = await page.locator('body').innerText();
    const related = net.slice(before);
    evidence.result = {
      url: page.url().replace(BASE, ''),
      is404Page: /Đường dẫn không tồn tại hoặc đã bị di chuyển/i.test(bodyText),
      bodyHead: cut(bodyText, 800),
      related,
      net404: related.filter((x) => x.status === 404),
    };
    evidence.verdict = evidence.result.is404Page || evidence.result.net404.length
      ? 'CÓ 404 sau khi chọn 100% và bấm Hoàn thành'
      : 'KHÔNG thấy 404 sau khi chọn 100% và bấm Hoàn thành';
  } else {
    evidence.verdict = 'BLOCKED — không còn nút Cập nhật tiến độ để chọn 100% và bấm Hoàn thành';
    evidence.afterText = cut(await page.locator('body').innerText(), 900);
  }
  log(evidence.verdict);
  if (evidence.result) log(evidence.result.related.map((x) => `${x.method} ${x.status} ${x.url}`).join(' ; '));
} catch (e) {
  evidence.error = e.message;
  log('DỪNG: ' + e.message);
  await shot(page, 'ERR.png').catch(() => {});
} finally {
  fs.writeFileSync(path.join(OUT, 'REPORT.json'), JSON.stringify(evidence, null, 2));
  fs.writeFileSync(path.join(OUT, 'REPORT.md'), [
    '# Chọn 100% rồi bấm Hoàn thành — đơn vị phối hợp',
    '',
    `- URL: ${TARGET}`,
    '- Tài khoản: trang',
    `- Thời điểm: ${evidence.at}`,
    `- Kết quả: ${evidence.verdict || evidence.error || '—'}`,
    `- Tiến độ trên form: ${evidence.percent || '—'}`,
    '',
  ].join('\n'));
  log(`báo cáo: ${path.relative(repo, OUT)}`);
  await browser.close();
}
