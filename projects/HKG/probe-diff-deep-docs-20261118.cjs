/** Deep probe: form phiên tab Tài liệu + menu con — không Lưu. */
const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright');

const BASE = 'https://imeeting.ddns.net';
const OUT = path.join(__dirname, 'results', `diff-deep-docs-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`);
fs.mkdirSync(OUT, { recursive: true });

function loadAdmin() {
  const file = path.join(__dirname, 'docs', 'account.md');
  const lines = fs.readFileSync(file, 'utf8').split('\n');
  const cellsOf = (l) => l.split('|').map((s) => s.trim().replace(/`/g, '')).filter(Boolean);
  const c = cellsOf(lines.find((l) => cellsOf(l)[0] === 'admin_A'));
  return { user: c[1], pass: c[2] };
}

async function login(page) {
  const a = loadAdmin();
  await page.goto(BASE + '/auth/login', { waitUntil: 'domcontentloaded', timeout: 60000 });
  const user = page.locator('input[name="LoginInput.UserNameOrEmailAddress"]');
  await user.waitFor({ state: 'visible', timeout: 45000 });
  await user.click({ force: true });
  await user.evaluate((el) => el.removeAttribute('readonly'));
  await user.fill(a.user);
  const pass = page.locator('input[type=password]');
  await pass.click({ force: true });
  await pass.evaluate((el) => el.removeAttribute('readonly'));
  await pass.fill(a.pass);
  await page.locator('button[type=submit]').click();
  await page.waitForURL((u) => u.origin === BASE && /^\/admin/.test(u.pathname), { timeout: 60000 });
  await page.waitForTimeout(1200);
}

async function grab(page, sel = '.ant-modal-container, .ant-drawer-content, .ant-layout-sider, main') {
  return page.evaluate((sel) => {
    const nodes = [...document.querySelectorAll(sel)].filter((e) => e.offsetParent !== null);
    const text = nodes.map((n) => n.innerText.replace(/\s+/g, ' ').trim()).join('\n---\n');
    return {
      url: location.href,
      text: text.slice(0, 8000),
      links: [...document.querySelectorAll('a[href]')].filter((a) => a.offsetParent !== null).map((a) => ({
        t: (a.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 80),
        href: a.getAttribute('href'),
      })).filter((x) => x.t || (x.href || '').includes('/admin')).slice(0, 120),
    };
  }, sel);
}

(async () => {
  const browser = await chromium.launch({ headless: true, channel: 'msedge' }).catch(() => chromium.launch({ headless: true }));
  const page = await (await browser.newContext({ locale: 'vi-VN', viewport: { width: 1600, height: 1000 } })).newPage();
  const R = { started: new Date().toISOString(), steps: {} };
  await login(page);

  // Expand all menu
  await page.goto(BASE + '/admin', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);
  const subs = page.locator('.ant-menu-submenu-title');
  const n = await subs.count();
  for (let i = 0; i < n; i++) {
    await subs.nth(i).click().catch(() => null);
    await page.waitForTimeout(400);
  }
  R.steps.menu = await grab(page, '.ant-layout-sider, .ant-menu');
  await page.screenshot({ path: path.join(OUT, 'menu.png'), fullPage: true });

  // Meetings add form
  await page.goto(BASE + '/admin/meetings', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);
  await page.locator('button').filter({ hasText: /^\s*Thêm mới\s*$/ }).first().click();
  await page.waitForTimeout(3000);
  R.steps.formInfo = await grab(page, '.ant-modal-container');
  await page.screenshot({ path: path.join(OUT, 'form-info.png'), fullPage: true });

  // Tab Tài liệu
  const tabDoc = page.locator('.ant-modal-container .ant-tabs-tab, .ant-drawer-content .ant-tabs-tab').filter({ hasText: /^Tài liệu$/ });
  if (await tabDoc.count()) {
    await tabDoc.first().click();
    await page.waitForTimeout(2500);
    R.steps.tabTaiLieu = await grab(page, '.ant-modal-container');
    await page.screenshot({ path: path.join(OUT, 'tab-tailieu.png'), fullPage: true });
  } else {
    R.steps.tabTaiLieu = { error: 'no tab Tài liệu' };
  }

  // Tab Nội dung
  const tabNd = page.locator('.ant-modal-container .ant-tabs-tab').filter({ hasText: /Nội dung/ });
  if (await tabNd.count()) {
    await tabNd.first().click();
    await page.waitForTimeout(2000);
    R.steps.tabNoiDung = await grab(page, '.ant-modal-container');
    await page.screenshot({ path: path.join(OUT, 'tab-noidung.png'), fullPage: true });
  }

  // Cấu hình nâng cao
  const adv = page.locator('.ant-modal-container').getByText(/Cấu hình nâng cao|Giấy mời/);
  if (await adv.count()) {
    await page.locator('.ant-modal-container .ant-tabs-tab').filter({ hasText: /Thông tin/ }).first().click().catch(() => null);
    await page.waitForTimeout(800);
    await page.locator('.ant-modal-container').locator('.ant-collapse-header, [class*=collapse]').filter({ hasText: /Cấu hình nâng cao|Giấy mời/ }).first().click().catch(async () => {
      await page.locator('.ant-modal-container').getByText('Cấu hình nâng cao').first().click().catch(() => null);
    });
    await page.waitForTimeout(1500);
    R.steps.advanced = await grab(page, '.ant-modal-container');
    await page.screenshot({ path: path.join(OUT, 'advanced.png'), fullPage: true });
  }

  // Markers
  const allText = JSON.stringify(R.steps);
  R.markers = {
    old: ['Thêm chủ đề', 'Chủ đề', 'Hạn truy cập', 'Chuẩn bị tài liệu sau', 'Đồng bộ từ chủ đề', 'Công khai', 'Không công khai'].filter((m) => allText.includes(m)),
    neu: ['Tài liệu chung', 'Thêm nhóm tài liệu', 'Tự động duyệt', 'Người duyệt tài liệu chung', 'Đồng bộ từ phiên họp', 'Đồng bộ từ nội dung', 'Nhóm tài liệu'].filter((m) => allText.includes(m)),
  };

  // Library page detail
  await page.keyboard.press('Escape').catch(() => null);
  await page.goto(BASE + '/admin/document-library', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);
  R.steps.library = await grab(page, 'main, .ant-layout-content');
  await page.screenshot({ path: path.join(OUT, 'library.png'), fullPage: true });

  // Surveys list filters
  await page.goto(BASE + '/admin/votings/surveys', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);
  R.steps.surveys = await grab(page, 'main, .ant-layout-content');

  // Follow menu hrefs unique under /admin
  const hrefs = [...new Set((R.steps.menu.links || []).map((x) => x.href).filter((h) => h && h.includes('/admin')))];
  R.menuHrefs = hrefs;
  R.routeProbe = [];
  for (const href of hrefs.slice(0, 30)) {
    const url = href.startsWith('http') ? href : BASE + href;
    try {
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
      await page.waitForTimeout(1000);
      const body = await page.evaluate(() => document.body.innerText.replace(/\s+/g, ' ').slice(0, 400));
      R.routeProbe.push({ href, url: page.url(), notFound: /not found|không tìm thấy|404/i.test(body), sample: body.slice(0, 180) });
    } catch (e) {
      R.routeProbe.push({ href, error: e.message });
    }
  }

  R.ended = new Date().toISOString();
  fs.writeFileSync(path.join(OUT, 'DEEP.json'), JSON.stringify(R, null, 2));
  console.log(OUT);
  console.log(JSON.stringify({ markers: R.markers, menuHrefs: R.menuHrefs, routes: R.routeProbe, tabDocSample: (R.steps.tabTaiLieu && R.steps.tabTaiLieu.text || '').slice(0, 800) }, null, 2));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
