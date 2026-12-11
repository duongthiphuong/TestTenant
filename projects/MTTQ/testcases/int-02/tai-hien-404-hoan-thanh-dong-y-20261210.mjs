/**
 * Tái hiện: Sở Văn hoá (đơn vị phối hợp) bấm Hoàn thành rồi xác nhận Đồng ý.
 * Lượt trước dừng ở hộp «Bạn chắc chắn?» vì selector xác nhận khớp nhầm nút «Hoàn thành».
 *
 *   node --use-system-ca projects/MTTQ/testcases/int-02/tai-hien-404-hoan-thanh-dong-y-20261210.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { chromium } from 'playwright';

const require = createRequire(import.meta.url);
const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../../..');
for (const line of fs.readFileSync(path.join(repo, '.env'), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
  if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
}
const { Client, BASE, extractToken, parseForm } = require(path.join(repo, 'projects/MTTQ/automation/lib/client.js'));

const MARK = 'QA-AUTOTEST';
const PASS_QA = process.env.MTTQ_QA_PASS;
const PASS_ADMIN = process.env.MTTQ_ADMIN_PASS;
const stamp = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 16).replace(/\D/g, '');
const OUT = path.join(repo, `projects/MTTQ/results/hoso/${stamp.slice(0, 12)}-404-hoan-thanh-dong-y`);
fs.mkdirSync(OUT, { recursive: true });
const log = (m) => console.log(`[${new Date().toISOString().slice(11, 19)}] ${m}`);
const cut = (s, n = 500) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, n);

async function api(c, method, url, body) {
  const r = await c.json(method, url, body);
  return { status: r.status, ok: r.status >= 200 && r.status < 300, data: r.data, msg: r.data?.error?.message || '', text: cut(r.text, 300) };
}

const made = [];
let admin;
let browser;
const evidence = {
  base: BASE,
  at: new Date().toISOString(),
  account: 'QA-AT-so-vanhoa',
};

async function shot(page, name) {
  await page.screenshot({ path: path.join(OUT, name), fullPage: true });
}

(async () => {
  if (!PASS_QA || !PASS_ADMIN) throw new Error('Thiếu MTTQ_QA_PASS hoặc MTTQ_ADMIN_PASS');
  admin = new Client('admin');
  if (!(await admin.login(process.env.MTTQ_ADMIN_USER || 'admin', PASS_ADMIN)).ok) throw new Error('login admin fail');

  const sessions = {};
  for (const [k, u] of Object.entries({
    BAN: 'QA-AUTOTEST-ban-tinh', MTTQ: 'QA-AT-mttq-tinh', HDND: 'QA-AT-hdnd-tinh', UBND: 'QA-AT-ubnd-tinh',
  })) {
    const c = new Client(u);
    const lg = await c.login(u, PASS_QA);
    if (!lg.ok) throw new Error('login ' + u + ' ' + (lg.reason || ''));
    sessions[k] = c;
    log(`login ${u} ok`);
  }

  const ous = (await api(admin, 'GET', '/api/identity/organization-units?MaxResultCount=1000')).data?.items || [];
  async function ensure(user, unitRe) {
    const ou = ous.find((o) => unitRe.test(o.displayName));
    if (!ou) throw new Error('Không thấy OU ' + unitRe);
    let id = (await api(admin, 'GET', `/api/identity/users?Filter=${encodeURIComponent(user)}&MaxResultCount=20`)).data?.items?.find((x) => x.userName === user)?.id;
    if (!id) {
      id = (await api(admin, 'POST', '/api/identity/users', {
        userName: user, name: 'QA', surname: 'Autotest', email: `${user}@example.com`, password: PASS_QA,
        isActive: true, lockoutEnabled: false, roleNames: ['SO_NGANH_UBND_TINH'], extraProperties: { MustChangePassword: false },
      })).data?.id;
    }
    const cur = (await api(admin, 'GET', `/api/identity/users/${id}`)).data;
    await api(admin, 'PUT', `/api/identity/users/${id}`, {
      ...cur, password: undefined, roleNames: ['SO_NGANH_UBND_TINH'], organizationUnitIds: [ou.id],
      extraProperties: { ...(cur.extraProperties || {}), MustChangePassword: false },
    });
    await api(admin, 'PUT', `/api/identity/users/${id}/change-password`, { newPassword: PASS_QA });
    const c = new Client(user);
    if (!(await c.login(user, PASS_QA)).ok) throw new Error('login ' + user);
    return { c, ou, id };
  }
  const xd = await ensure('QA-AT-so-xaydung', /^Sở Xây dựng$/);
  const vh = await ensure('QA-AT-so-vanhoa', /Sở Văn hoá/);
  sessions.SO_XD = xd.c;
  sessions.SO_VH = vh.c;
  evidence.units = { xd: xd.ou.displayName, vh: vh.ou.displayName };
  log(`OU VH = ${vh.ou.displayName}`);

  const pageHtml = await sessions.BAN.get('/admin/Petitions/CreateManual');
  const html = await pageHtml.text();
  const f = parseForm(html);
  const p = {};
  for (const [n, x] of Object.entries(f)) {
    if (['submit', 'button', 'file'].includes(x.type)) continue;
    p[n] = x.value ?? '';
    if (x.type === 'select' && !p[n]) {
      const o = (x.options || []).find((o) => o.value && !/^(tất cả|--|—|chọn)/i.test(String(o.text || '').trim()));
      if (o) p[n] = o.value;
    }
  }
  const t = Date.now();
  Object.assign(p, {
    'Input.SenderFullName': `${MARK} Nguyen Van Test`,
    'Input.SenderPhone': '0900000000',
    'Input.SenderEmail': `qa-autotest-${t}@example.com`,
    'Input.SenderAddress': `${MARK} dia chi`,
    'Input.Content': `${MARK} bam hoan thanh dong y 404 ${t}`,
    'Input.Proposal': `${MARK} 404 ${t}`,
    'Input.SourceNote': `${MARK} tai-hien-404-hoan-thanh-dong-y`,
    'Input.PrimaryOrganizationUnitId': '',
    __RequestVerificationToken: extractToken(html),
  });
  const lv = f['Input.HandlingLevel']?.options?.find((x) => String(x.value).toUpperCase() === 'TINH');
  if (lv) p['Input.HandlingLevel'] = lv.value;
  const res = await sessions.BAN.postMultipart('/admin/Petitions/CreateManual', p, { Referer: `${BASE}/admin/Petitions/CreateManual` });
  const id = ((res.finalUrl || '').match(/\/Petitions\/(?:Detail|Workspace)\/([a-f0-9-]{36})/i) || [])[1];
  if (!id) throw new Error('create fail ' + res.status);
  made.push(id);
  const st = async () => (await api(admin, 'GET', `/api/app/petition/${id}`)).data;
  const forward = (actions) => (actions || []).find((a) => !/BACK|TRANSFER_PRIMARY|CANCEL|RETURN/.test(a.code) && !/Xử lý ngay|Trả kết quả|Quay lại/i.test(a.label || ''));
  const UNIT = { BAN: /Ban dân chủ MTTQ tỉnh/i, MTTQ: /MTTQ Việt Nam tỉnh/i, HDND: /HĐND tỉnh/i, UBND: /UBND tỉnh/i, SO_XD: /^Sở Xây dựng$/i };
  for (let i = 0; i < 8; i++) {
    let moved = false;
    let lastWhy = '';
    for (let attempt = 0; attempt < 4 && !moved; attempt++) {
      const d = await st();
      if (/^Sở Xây dựng$/i.test(d.assignedOrganizationUnitName || '')) { moved = true; break; }
      const who = Object.keys(UNIT).find((k) => UNIT[k].test(d.assignedOrganizationUnitName || ''));
      if (!who) throw new Error('không có phiên cho ' + d.assignedOrganizationUnitName);
      const c = sessions[who];
      const v = (await api(c, 'GET', `/api/app/petition/${id}`)).data;
      const act = forward(v.availableActions);
      if (!act) throw new Error('không có bước tiến tại ' + d.assignedOrganizationUnitName + ' actions=' + (v.availableActions || []).map((a) => a.code).join(','));
      let primaryOrganizationUnitId;
      if (who === 'UBND') {
        const pv = (await api(c, 'GET', `/api/app/petition-workflow/preview-primary-for-transition/${id}?actionCode=${encodeURIComponent(act.code)}`)).data;
        primaryOrganizationUnitId = (pv?.candidates || []).find((x) => /^Sở Xây dựng$/i.test(x.displayName))?.organizationUnitId;
      }
      const fresh = await st();
      const tr = await api(c, 'POST', `/api/app/petition-workflow/execute-transition/${id}`, {
        actionCode: act.code, note: `${MARK} chuyen`, expectedPositionVersion: fresh.positionVersion ?? v.positionVersion, primaryOrganizationUnitId,
      });
      await new Promise((r) => setTimeout(r, 600));
      const d2 = await st();
      log(`  ${d.assignedOrganizationUnitName} → ${act.code} → ${d2.assignedOrganizationUnitName} HTTP ${tr.status} ${tr.msg || ''} (lần ${attempt + 1}, pv admin=${d.positionVersion} actor=${v.positionVersion})`);
      if (d2.assignedOrganizationUnitName !== d.assignedOrganizationUnitName || d2.currentStepCode !== d.currentStepCode) moved = true;
      else lastWhy = `chuyển không đổi HTTP ${tr.status} ${tr.msg}`;
      if (!moved && tr.status !== 409) break;
      if (!moved) await new Promise((r) => setTimeout(r, 800));
    }
    const now = await st();
    if (/^Sở Xây dựng$/i.test(now.assignedOrganizationUnitName || '')) break;
    if (!moved) throw new Error(lastWhy || 'chuyển bước thất bại');
  }
  let d = await st();
  if (!/^Sở Xây dựng$/i.test(d.assignedOrganizationUnitName || '')) throw new Error('chưa tới Sở Xây dựng: ' + d.assignedOrganizationUnitName);
  evidence.petition = { id, code: d.petitionId, holder: d.assignedOrganizationUnitName };
  log(`tới ${d.assignedOrganizationUnitName} ${d.petitionId}`);

  const vXd = (await api(sessions.SO_XD, 'GET', `/api/app/petition/${id}`)).data;
  const primary = (vXd.assignments || []).find((a) => a.isPrimary && /^Sở Xây dựng$/i.test(a.organizationUnitName));
  if (primary?.canStart) {
    const rs = await api(sessions.SO_XD, 'POST', `/api/app/petition-assignment/start/${primary.id}`, { expectedPositionVersion: d.positionVersion });
    log(`XD tiếp nhận HTTP ${rs.status} ${rs.msg || ''}`);
  }
  d = await st();
  const ouVh = (vXd.coordinatorCandidateUnits || []).find((x) => /Sở Văn hoá/i.test(x.displayName));
  if (!ouVh) throw new Error('không có Sở Văn hoá trong danh sách phối hợp');
  const g = await api(sessions.SO_XD, 'POST', `/api/app/petition-assignment/coordinators/${id}`, {
    items: [{ organizationUnitId: ouVh.organizationUnitId, dueAt: new Date(Date.now() + 3 * 864e5).toISOString(), workContent: `${MARK} phoi hop so van hoa — bam hoan thanh` }],
    expectedPositionVersion: d.positionVersion,
  });
  d = await st();
  const aid = (d.assignments || []).find((a) => /Sở Văn hoá/i.test(a.organizationUnitName || '') && !a.isPrimary)?.id;
  evidence.giao = { http: g.status, msg: g.msg, aid };
  if (!g.ok || !aid) throw new Error(`giao phối hợp thất bại HTTP ${g.status} ${g.msg}`);
  log(`giao phối hợp OK aid=${aid}`);

  browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, ignoreHTTPSErrors: true });
  const page = await context.newPage();
  const net = [];
  page.on('response', async (r) => {
    const url = r.url();
    if (!/ubmattran|\/admin\/|\/api\//i.test(url)) return;
    let body = '';
    try { body = cut(await r.text(), 280); } catch { /* body unavailable */ }
    net.push({
      status: r.status(),
      method: r.request().method(),
      url: url.replace(BASE, ''),
      resource: r.request().resourceType(),
      location: r.headers().location || '',
      body,
    });
  });
  page.on('requestfailed', (req) => {
    net.push({ status: 'failed', method: req.method(), url: req.url().replace(BASE, ''), error: req.failure()?.errorText || '' });
  });

  await page.goto(`${BASE}/Account/Login`, { waitUntil: 'domcontentloaded' });
  await page.fill('input[name="LoginInput.UserNameOrEmailAddress"], #LoginInput_UserNameOrEmailAddress', 'QA-AT-so-vanhoa');
  await page.fill('input[name="LoginInput.Password"], #LoginInput_Password', PASS_QA);
  await Promise.all([page.waitForNavigation({ waitUntil: 'domcontentloaded' }).catch(() => {}), page.click('button[type=submit]')]);
  await page.waitForTimeout(800);
  await shot(page, '00-sau-login.png');
  evidence.afterLogin = page.url().replace(BASE, '');

  const code = evidence.petition.code;
  await page.goto(`${BASE}/admin/Petitions`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);
  await shot(page, '01-danh-sach.png');
  const search = page.locator('input[type="search"], input[placeholder*="Tìm"], input[name*="Filter"], input[name*="Keyword"], input[name*="keyword"]').first();
  if (await search.isVisible().catch(() => false)) {
    await search.fill(code);
    const locBtn = page.getByRole('button', { name: /^Lọc$/i }).first();
    if (await locBtn.isVisible().catch(() => false)) await locBtn.click();
    else await search.press('Enter');
    await page.waitForTimeout(1500);
  }
  await shot(page, '01a-danh-sach-loc.png');
  const rowLink = page.locator(`a[href*="${id}"], a:has-text("${code}")`).first();
  let openedFromList = false;
  if (await rowLink.count()) {
    await rowLink.click();
    await page.waitForTimeout(1800);
    openedFromList = /Petitions\/(Detail|Workspace)/i.test(page.url());
  }
  if (!openedFromList) {
    const row = page.locator('tr, .e-row').filter({ hasText: code }).first();
    if (await row.count()) {
      await row.click();
      await page.waitForTimeout(1800);
      openedFromList = /Petitions\/(Detail|Workspace)/i.test(page.url());
    }
  }
  let detailStatus = null;
  if (!openedFromList) {
    const detail = await page.goto(`${BASE}/admin/Petitions/Detail/${id}`, { waitUntil: 'networkidle' });
    detailStatus = detail?.status() ?? null;
    await page.waitForTimeout(1200);
  }
  evidence.openDetail = { http: detailStatus, url: page.url().replace(BASE, ''), openedFromList };
  log(`mở hồ sơ từ danh sách=${openedFromList} url=${evidence.openDetail.url}`);
  await shot(page, '01-mo-ho-so.png');

  async function closeBlockingModals() {
    for (let i = 0; i < 4; i++) {
      const blocking = page.locator('.modal.show').filter({ hasNotText: /Cập nhật tiến độ|Bạn chắc chắn/i });
      if (!(await blocking.count())) break;
      await page.keyboard.press('Escape').catch(() => {});
      await page.waitForTimeout(300);
    }
    await page.evaluate(() => {
      document.querySelectorAll('.modal.show').forEach((m) => {
        if (/Cập nhật tiến độ|Bạn chắc chắn/i.test(m.innerText || '')) return;
        m.classList.remove('show');
        m.style.display = 'none';
      });
      const still = [...document.querySelectorAll('.modal.show')].some((m) => /Cập nhật tiến độ|Bạn chắc chắn/i.test(m.innerText || ''));
      if (!still) {
        document.querySelectorAll('.modal-backdrop').forEach((b) => b.remove());
        document.body.classList.remove('modal-open');
      }
    });
  }
  await closeBlockingModals();
  await shot(page, '01b-sau-dong-modal.png');

  const startBtn = page.getByRole('button', { name: /^Tiếp nhận$/i }).first();
  if (await startBtn.isVisible().catch(() => false)) {
    await startBtn.click();
    await page.waitForTimeout(1800);
    await closeBlockingModals();
  }
  await shot(page, '02-sau-tiep-nhan.png');

  const progBtn = page.locator('button').filter({ hasText: /Cập nhật tiến độ/i }).first();
  await progBtn.click();
  const modal = page.locator('.modal.show').filter({ hasText: /Cập nhật tiến độ/i }).last();
  await modal.waitFor({ state: 'visible', timeout: 10000 });
  const modalDump = await modal.evaluate((root) => {
    const fields = [...root.querySelectorAll('input, textarea, select, button')].map((el) => ({
      tag: el.tagName, type: el.getAttribute('type'), name: el.getAttribute('name'), id: el.id,
      required: el.required || el.hasAttribute('required'), value: (el.value || '').slice(0, 80),
      text: (el.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 60),
      formAction: el.form?.getAttribute('action') || el.getAttribute('formaction') || '',
      formId: el.form?.id || '',
    }));
    const forms = [...root.querySelectorAll('form')].map((f) => ({
      id: f.id, action: f.getAttribute('action'), method: f.getAttribute('method'),
      html: f.outerHTML.slice(0, 4000),
    }));
    return { fields, forms, html: root.innerHTML.slice(0, 12000) };
  });
  fs.writeFileSync(path.join(OUT, 'modal-dom.json'), JSON.stringify(modalDump, null, 2));
  await modal.locator('[data-cv-progress-preset="50"]').click();
  const pct = modal.locator('input[name="AssignmentProgressPercent"]');
  if (!(await pct.inputValue())) await pct.fill('50');
  const ta = modal.locator('textarea[name="AssignmentResultContent"]');
  await ta.click();
  await ta.fill(`${MARK} hoan thanh so van hoa ${Date.now()}`);
  await ta.dispatchEvent('input');
  await ta.blur();
  const sample = path.join(OUT, 'QA-AUTOTEST-dinh-kem.txt');
  fs.writeFileSync(sample, 'QA-AUTOTEST file dinh kem khi hoan thanh phoi hop\n');
  await modal.locator('input[type="file"]').setInputFiles(sample);
  await page.waitForTimeout(500);
  const filled = await modal.evaluate((root) => [...root.querySelectorAll('textarea, input')].map((el) => ({
    name: el.name, id: el.id, required: el.required, value: el.value, valid: el.checkValidity?.() ?? null,
  })));
  fs.writeFileSync(path.join(OUT, 'modal-filled.json'), JSON.stringify(filled, null, 2));
  log(`modal filled ${JSON.stringify(filled)}`);
  await shot(page, '03-modal-dien.png');

  const beforeDone = net.length;
  await modal.getByRole('button', { name: /^Hoàn thành$/i }).click();
  await page.waitForTimeout(800);
  await shot(page, '04-hop-xac-nhan.png');
  const confirmText = cut(await page.locator('body').innerText(), 400);
  evidence.confirmVisible = /Bạn chắc chắn/i.test(confirmText);

  const dongY = page.getByRole('button', { name: /^Đồng ý$/i }).last();
  const confirmVisible = await dongY.isVisible().catch(() => false);
  evidence.dongYVisible = confirmVisible;
  if (!confirmVisible) {
    evidence.verdict = 'BLOCKED — không thấy nút Đồng ý sau khi bấm Hoàn thành';
    log(evidence.verdict);
  } else {
    const nav = page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 15000 }).catch(() => null);
    await dongY.click();
    await nav;
    await page.waitForTimeout(2500);
    const invalid = await page.evaluate(() => [...document.querySelectorAll('input, textarea, select')]
      .filter((el) => el.willValidate && !el.checkValidity())
      .map((el) => ({ name: el.name, id: el.id, value: el.value, msg: el.validationMessage, required: el.required })));
    evidence.invalidAfterConfirm = invalid;
    log(`invalid sau Đồng ý: ${JSON.stringify(invalid)}`);
    await shot(page, '05-sau-dong-y.png');
    if (invalid.length) {
      for (const field of invalid) {
        const loc = field.id ? page.locator(`#${field.id}`) : page.locator(`[name="${field.name}"]`);
        if (await loc.count()) {
          const tag = await loc.first().evaluate((el) => el.tagName);
          if (tag === 'TEXTAREA' || tag === 'INPUT') {
            await loc.first().click();
            await loc.first().fill(`${MARK} noi dung bat buoc ${Date.now()}`);
          }
        }
      }
      await shot(page, '05b-dien-lai-field.png');
      const beforeRetry = net.length;
      await page.locator('.modal.show').filter({ hasText: /Cập nhật tiến độ/i }).getByRole('button', { name: /^Hoàn thành$/i }).click();
      await page.waitForTimeout(700);
      await shot(page, '05c-xac-nhan-lai.png');
      const dongY2 = page.getByRole('button', { name: /^Đồng ý$/i }).last();
      if (await dongY2.isVisible().catch(() => false)) {
        const nav2 = page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 20000 }).catch(() => null);
        await dongY2.click();
        await nav2;
        await page.waitForTimeout(3000);
      }
      await shot(page, '06-sau-dien-lai.png');
      evidence.retryRelated = net.slice(beforeRetry);
      evidence.retryUrl = page.url().replace(BASE, '');
      evidence.retryBody = cut(await page.locator('body').innerText(), 400);
      log(`retry url=${evidence.retryUrl} net=${evidence.retryRelated.map((x) => `${x.method} ${x.status} ${x.url}`).join(' ; ') || '(không)'}`);
    }
    const bodyText = await page.locator('body').innerText();
    const related = net.slice(beforeDone);
    const is404Page = /Đường dẫn không tồn tại hoặc đã bị di chuyển/i.test(bodyText)
      || (/404/.test(bodyText) && /không tồn tại/i.test(bodyText));
    evidence.afterConfirm = {
      url: page.url().replace(BASE, ''),
      is404Page,
      bodyHead: cut(bodyText, 350),
      related,
      net404: related.filter((x) => x.status === 404),
      all404: net.filter((x) => x.status === 404),
    };
    const retry404 = (evidence.retryRelated || []).filter((x) => x.status === 404);
    const retryIs404 = /Đường dẫn không tồn tại hoặc đã bị di chuyển/i.test(evidence.retryBody || '');
    evidence.verdict = (is404Page || evidence.afterConfirm.net404.length || retry404.length || retryIs404)
      ? `REPRODUCED — 404 sau Hoàn thành/Đồng ý; url=${evidence.retryUrl || evidence.afterConfirm.url}; net404=${JSON.stringify([...evidence.afterConfirm.net404, ...retry404].map((x) => `${x.method} ${x.status} ${x.url}`))}`
      : `CHƯA RA 404 — url=${evidence.retryUrl || evidence.afterConfirm.url}; related=${[...(related || []), ...(evidence.retryRelated || [])].map((x) => `${x.method} ${x.status} ${x.url}`).join(' ; ') || '(không)'}`;
    log(evidence.verdict);
    evidence.pageLinks = await page.evaluate(() => [...document.querySelectorAll('a, button')].map((el) => ({
      tag: el.tagName, href: el.getAttribute('href'), title: el.getAttribute('title'), text: (el.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 40),
    })).filter((x) => x.href || /xem|file|tải/i.test(`${x.title || ''} ${x.text}`)).slice(0, 40));
    const fileAnchors = (evidence.pageLinks || []).filter((x) => x.href && x.href !== '#' && !/Petitions|Account|Home|javascript/i.test(x.href));
    log(`links sau hoàn thành ${JSON.stringify(fileAnchors)}`);
    if (fileAnchors.length) {
      const beforeFile = net.length;
      await page.locator(`a[href="${fileAnchors[0].href}"]`).first().click().catch(() => {});
      await page.waitForTimeout(2000);
      await shot(page, '07-sau-mo-file.png');
      evidence.fileOpen = {
        href: fileAnchors[0].href,
        url: page.url().replace(BASE, ''),
        related: net.slice(beforeFile).map((x) => ({ status: x.status, method: x.method, url: x.url, location: x.location })),
        body: cut(await page.locator('body').innerText(), 250),
      };
      log(`mở file → ${JSON.stringify(evidence.fileOpen.related)}`);
    }
  }

  await browser.close();
  browser = null;
})().catch((e) => {
  evidence.error = e.message;
  log('DỪNG: ' + e.message);
}).finally(async () => {
  if (browser) await browser.close().catch(() => {});
  const don = [];
  try {
    if (!admin) {
      admin = new Client('admin');
      await admin.login(process.env.MTTQ_ADMIN_USER || 'admin', PASS_ADMIN);
    }
    for (const pid of made) {
      const del = await api(admin, 'POST', `/api/app/petition/${pid}/soft-delete`, { reason: `${MARK} cleanup 404-hoan-thanh` });
      const got = await api(admin, 'GET', `/api/app/petition/${pid}`);
      const sau = got.data;
      const deleted = sau?.isDeleted === true || got.status === 404 || del.ok;
      don.push({ id: pid, deleted, delHttp: del.status, getHttp: got.status, isDeleted: sau?.isDeleted ?? null, code: sau?.petitionId || null, delMsg: del.msg || '' });
    }
  } catch (e) {
    don.push({ cleanupError: e.message });
  }
  evidence.cleanup = don;
  fs.writeFileSync(path.join(OUT, 'REPORT.json'), JSON.stringify(evidence, null, 2));
  const md = [
    '# Tái hiện 404 — Sở Văn hoá phối hợp bấm Hoàn thành rồi Đồng ý',
    '',
    `- **URL:** ${BASE}`,
    `- **Thời điểm:** ${evidence.at}`,
    `- **Tài khoản:** ${evidence.account}`,
    `- **Hồ sơ:** ${evidence.petition?.code || '(chưa tạo)'}`,
    `- **Verdict:** ${evidence.verdict || evidence.error || '—'}`,
    '',
    '## Sau xác nhận',
    '```json',
    JSON.stringify(evidence.afterConfirm || {}, null, 2),
    '```',
    '',
    '## Cleanup',
    '```json',
    JSON.stringify(evidence.cleanup || {}, null, 2),
    '```',
    '',
  ].join('\n');
  fs.writeFileSync(path.join(OUT, 'REPORT.md'), md);
  log(`báo cáo: ${path.relative(repo, OUT)}`);
  if (don.some((x) => x.deleted === false)) log('CLEANUP_FAILED hồ sơ');
});
