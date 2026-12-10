/** Bấm Lưu / Hoàn thành trong modal cập nhật tiến độ của Sở VH — bắt 404. */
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
const { Client, BASE, extractToken, parseForm, isDenied } = require(path.join(repo, 'projects/MTTQ/automation/lib/client.js'));

const MARK = 'QA-AUTOTEST';
const PASS_QA = process.env.MTTQ_QA_PASS;
const PASS_ADMIN = process.env.MTTQ_ADMIN_PASS;
const OUT = path.join(repo, `projects/MTTQ/results/hoso/${new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 16).replace(/\D/g, '')}-404-bam`);
fs.mkdirSync(OUT, { recursive: true });
const log = (m) => console.log(`[${new Date().toISOString().slice(11, 19)}] ${m}`);

async function api(c, method, url, body) {
  const r = await c.json(method, url, body);
  return { status: r.status, ok: r.status >= 200 && r.status < 300, data: r.data, msg: r.data?.error?.message || '' };
}

(async () => {
  const admin = new Client('admin');
  await admin.login('admin', PASS_ADMIN);
  const sessions = {};
  for (const [k, u] of Object.entries({
    BAN: 'QA-AUTOTEST-ban-tinh', MTTQ: 'QA-AT-mttq-tinh', HDND: 'QA-AT-hdnd-tinh', UBND: 'QA-AT-ubnd-tinh',
  })) {
    const c = new Client(u);
    if (!(await c.login(u, PASS_QA)).ok) throw new Error('login ' + u);
    sessions[k] = c;
  }
  // ensure SO users
  const ous = (await api(admin, 'GET', '/api/identity/organization-units?MaxResultCount=1000')).data?.items || [];
  async function ensure(user, unitRe) {
    const ou = ous.find((o) => unitRe.test(o.displayName));
    let id = (await api(admin, 'GET', `/api/identity/users?Filter=${encodeURIComponent(user)}`)).data?.items?.find((x) => x.userName === user)?.id;
    if (!id) {
      id = (await api(admin, 'POST', '/api/identity/users', {
        userName: user, name: 'QA', surname: 'Autotest', email: `${user}@example.com`, password: PASS_QA,
        isActive: true, lockoutEnabled: false, roleNames: ['SO_NGANH_UBND_TINH'], extraProperties: { MustChangePassword: false },
      })).data?.id;
    }
    const cur = (await api(admin, 'GET', `/api/identity/users/${id}`)).data;
    await api(admin, 'PUT', `/api/identity/users/${id}`, { ...cur, password: undefined, roleNames: ['SO_NGANH_UBND_TINH'], organizationUnitIds: [ou.id], extraProperties: { ...(cur.extraProperties || {}), MustChangePassword: false } });
    await api(admin, 'PUT', `/api/identity/users/${id}/change-password`, { newPassword: PASS_QA });
    const c = new Client(user);
    await c.login(user, PASS_QA);
    return { c, ou, id };
  }
  const xd = await ensure('QA-AT-so-xaydung', /^Sở Xây dựng$/);
  const vh = await ensure('QA-AT-so-vanhoa', /Sở Văn hoá/);
  sessions.SO_XD = xd.c; sessions.SO_VH = vh.c;

  // create + push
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
    'Input.SenderFullName': `${MARK} Nguyen Van Test`, 'Input.SenderPhone': '0900000000',
    'Input.SenderEmail': `qa-autotest-${t}@example.com`, 'Input.SenderAddress': `${MARK} dia chi`,
    'Input.Content': `${MARK} bam hoan thanh 404 ${t}`, 'Input.Proposal': `${MARK} 404 ${t}`,
    'Input.SourceNote': `${MARK} bam-hoan-thanh-modal-404`, 'Input.PrimaryOrganizationUnitId': '',
    __RequestVerificationToken: extractToken(html),
  });
  const lv = f['Input.HandlingLevel']?.options?.find((x) => String(x.value).toUpperCase() === 'TINH');
  if (lv) p['Input.HandlingLevel'] = lv.value;
  const res = await sessions.BAN.postMultipart('/admin/Petitions/CreateManual', p, { Referer: `${BASE}/admin/Petitions/CreateManual` });
  const id = ((res.finalUrl || '').match(/\/Petitions\/(?:Detail|Workspace)\/([a-f0-9-]{36})/i) || [])[1];
  if (!id) throw new Error('create fail');
  const st = async () => (await api(admin, 'GET', `/api/app/petition/${id}`)).data;
  const forward = (actions) => (actions || []).find((a) => !/BACK|TRANSFER_PRIMARY|CANCEL|RETURN/.test(a.code) && !/Xử lý ngay|Trả kết quả|Quay lại/i.test(a.label || ''));
  const UNIT = { BAN: /Ban dân chủ MTTQ tỉnh/i, MTTQ: /MTTQ Việt Nam tỉnh/i, HDND: /HĐND tỉnh/i, UBND: /UBND tỉnh/i, SO_XD: /^Sở Xây dựng$/i };
  for (let i = 0; i < 8; i++) {
    const d = await st();
    if (/^Sở Xây dựng$/i.test(d.assignedOrganizationUnitName || '')) break;
    const who = Object.keys(UNIT).find((k) => UNIT[k].test(d.assignedOrganizationUnitName || ''));
    const c = sessions[who];
    const v = (await api(c, 'GET', `/api/app/petition/${id}`)).data;
    const act = forward(v.availableActions);
    let primaryOrganizationUnitId;
    if (who === 'UBND') {
      const pv = (await api(c, 'GET', `/api/app/petition-workflow/preview-primary-for-transition/${id}?actionCode=${encodeURIComponent(act.code)}`)).data;
      primaryOrganizationUnitId = (pv?.candidates || []).find((x) => /^Sở Xây dựng$/i.test(x.displayName))?.organizationUnitId;
    }
    await api(c, 'POST', `/api/app/petition-workflow/execute-transition/${id}`, { actionCode: act.code, note: `${MARK} chuyen`, expectedPositionVersion: d.positionVersion, primaryOrganizationUnitId });
  }
  let d = await st();
  log(`tới ${d.assignedOrganizationUnitName} ${d.petitionId}`);
  const vXd = (await api(sessions.SO_XD, 'GET', `/api/app/petition/${id}`)).data;
  const primary = (vXd.assignments || []).find((a) => a.isPrimary && /^Sở Xây dựng$/i.test(a.organizationUnitName));
  if (primary?.canStart) await api(sessions.SO_XD, 'POST', `/api/app/petition-assignment/start/${primary.id}`, { expectedPositionVersion: d.positionVersion });
  d = await st();
  const ouVh = (vXd.coordinatorCandidateUnits || []).find((x) => /Sở Văn hoá/i.test(x.displayName));
  await api(sessions.SO_XD, 'POST', `/api/app/petition-assignment/coordinators/${id}`, {
    items: [{ organizationUnitId: ouVh.organizationUnitId, dueAt: new Date(Date.now() + 3 * 864e5).toISOString(), workContent: `${MARK} phoi hop bam 404` }],
    expectedPositionVersion: d.positionVersion,
  });
  d = await st();
  const aid = (d.assignments || []).find((a) => /Sở Văn hoá/i.test(a.organizationUnitName || '') && !a.isPrimary)?.id;
  log(`phoi aid=${aid} code=${d.petitionId}`);

  const browser = await chromium.launch({ headless: true });
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  const net = [];
  page.on('response', async (r) => {
    net.push({ status: r.status(), method: r.request().method(), url: r.url().replace(BASE, '') });
  });
  await page.goto(`${BASE}/Account/Login`);
  await page.fill('input[name="LoginInput.UserNameOrEmailAddress"], #LoginInput_UserNameOrEmailAddress', 'QA-AT-so-vanhoa');
  await page.fill('input[name="LoginInput.Password"], #LoginInput_Password', PASS_QA);
  await Promise.all([page.waitForNavigation().catch(() => {}), page.click('button[type=submit]')]);
  await page.goto(`${BASE}/admin/Petitions/Detail/${id}`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);
  await page.evaluate(() => {
    document.querySelectorAll('.modal.show').forEach((m) => m.classList.remove('show'));
    document.querySelectorAll('.modal-backdrop').forEach((b) => b.remove());
    document.body.classList.remove('modal-open');
  });
  // Tiếp nhận
  await page.evaluate(() => {
    const b = [...document.querySelectorAll('button')].find((x) => /Tiếp nhận/i.test(x.innerText || ''));
    b?.click();
  });
  await page.waitForTimeout(1500);
  await page.evaluate(() => {
    document.querySelectorAll('.modal.show').forEach((m) => m.classList.remove('show'));
    document.querySelectorAll('.modal-backdrop').forEach((b) => b.remove());
    document.body.classList.remove('modal-open');
  });
  // Mở cập nhật tiến độ
  await page.evaluate(() => {
    const b = [...document.querySelectorAll('button')].find((x) => /Cập nhật tiến độ/i.test(x.innerText || ''));
    b?.click();
  });
  await page.waitForTimeout(1000);
  await page.evaluate(() => {
    const modal = [...document.querySelectorAll('.modal.show')].pop();
    if (!modal) return;
    const ta = [...modal.querySelectorAll('textarea')].pop();
    if (ta) { ta.value = 'QA-AUTOTEST bam hoan thanh ' + Date.now(); ta.dispatchEvent(new Event('input', { bubbles: true })); }
    const pct = modal.querySelector('button, .btn');
    [...modal.querySelectorAll('button, .btn')].find((x) => /^50%?$/.test((x.innerText || '').trim()))?.click();
  });
  await page.screenshot({ path: path.join(OUT, '01-modal.png'), fullPage: true });

  const before = net.length;
  // Click Hoàn thành bằng DOM
  const clicked = await page.evaluate(() => {
    const modal = [...document.querySelectorAll('.modal.show')].pop();
    if (!modal) return 'no-modal';
    const btn = [...modal.querySelectorAll('button')].find((x) => /^\s*Hoàn thành\s*$/i.test(x.innerText || ''));
    if (!btn) return 'no-btn:' + [...modal.querySelectorAll('button')].map((b) => b.innerText.trim()).join('|');
    btn.click();
    return 'clicked:' + (btn.innerText || '').trim();
  });
  log(`click Hoàn thành → ${clicked}`);
  await page.waitForTimeout(800);
  await page.evaluate(() => {
    const c = [...document.querySelectorAll('button, .swal2-confirm')].find((x) => /Đồng ý|Xác nhận|Hoàn thành|OK/i.test(x.innerText || ''));
    c?.click();
  });
  await page.waitForTimeout(3000);
  await page.screenshot({ path: path.join(OUT, '02-sau-hoan-thanh.png'), fullPage: true });
  const related = net.slice(before);
  const bodyText = await page.locator('body').innerText();
  const is404 = /Đường dẫn không tồn tại hoặc đã bị di chuyển/i.test(bodyText);
  const report = {
    base: BASE, code: d.petitionId, id, aid, clicked, is404,
    pageUrl: page.url().replace(BASE, ''),
    related,
    net404: related.filter((x) => x.status === 404),
    all404: net.filter((x) => x.status === 404),
    bodyHead: bodyText.replace(/\s+/g, ' ').trim().slice(0, 250),
  };
  fs.writeFileSync(path.join(OUT, 'REPORT.json'), JSON.stringify(report, null, 2));
  log(JSON.stringify(report, null, 2));
  await browser.close();
  await api(admin, 'POST', `/api/app/petition/${id}/soft-delete`, { reason: `${MARK} cleanup bam` });
  // keep SO users for reuse — deactivate not delete
})().catch((e) => { console.error(e); process.exit(1); });
