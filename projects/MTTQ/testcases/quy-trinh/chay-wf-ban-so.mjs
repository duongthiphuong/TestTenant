/**
 * Đặt lại mật khẩu QA-AUTOTEST-ban-tinh, đăng nhập Ban bấm Gửi MTTQ.
 * Admin đưa hồ sơ tới Sở Nông nghiệp. QA-AT-songanh tiếp nhận, cập nhật tiến độ, gửi đánh giá.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../../..');
for (const line of fs.readFileSync(path.join(repo, '.env'), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
  if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
}
const { chromium } = require(process.env.TEMP + '/qc-browser/node_modules/playwright-core');
const { Client } = require(path.join(repo, 'projects/MTTQ/automation/lib/client.js'));
const BASE = (process.env.MTTQ_BASE_URL || 'https://ubmattran-caobang.ddns.net').replace(/\/+$/, '');
const OUT = path.join(repo, 'projects/MTTQ/results/quy-trinh/20261003-ui-vai');
const MARK = 'QA-AUTOTEST';
const PASS = process.env.MTTQ_QA_PASS;
fs.mkdirSync(OUT, { recursive: true });
const rows = [];
function add(id, ok, detail) {
  rows.push({ id, ok, detail });
  console.log(id, JSON.stringify({ ok, detail }).slice(0, 500));
}

async function resetBan() {
  const admin = new Client('admin');
  const login = await admin.login(process.env.MTTQ_ADMIN_USER.trim(), process.env.MTTQ_ADMIN_PASS.trim());
  if (!login.ok) throw new Error('admin không đăng nhập để đặt mật khẩu');
  const user = 'QA-AUTOTEST-ban-tinh';
  const list = await admin.json('GET', `/api/identity/users?Filter=${encodeURIComponent(user)}&MaxResultCount=20`);
  const id = list.data?.items?.find((u) => u.userName === user)?.id;
  if (!id) throw new Error('Không thấy tài khoản Ban');
  const ous = (await admin.json('GET', '/api/identity/organization-units?MaxResultCount=1000')).data?.items || [];
  const ou = ous.find((o) => o.displayName === 'Ban dân chủ MTTQ tỉnh Cao Bằng');
  const cur = (await admin.json('GET', `/api/identity/users/${id}`)).data;
  const put = await admin.json('PUT', `/api/identity/users/${id}/change-password`, { newPassword: PASS });
  if (put.status >= 400) {
    const msg = put.data?.error?.message || put.data?.error?.code || `HTTP ${put.status}`;
    throw new Error(`Đặt mật khẩu Ban thất bại: ${String(msg).slice(0, 180)}`);
  }
  await admin.json('PUT', `/api/identity/users/${id}`, {
    ...cur,
    roleNames: ['BAN_DAN_CHU_TINH'],
    organizationUnitIds: ou ? [ou.id] : cur.organizationUnitIds,
    isActive: true,
    lockoutEnabled: false,
    lockoutEnd: null,
    extraProperties: { ...(cur.extraProperties || {}), MustChangePassword: false },
  });
  const ban = new Client('ban');
  const banLogin = await ban.login(user, PASS);
  add('BAN-MAT-KHAU', banLogin.ok, banLogin.ok ? 'Đã đặt lại mật khẩu QA-AUTOTEST-ban-tinh và đăng nhập được.' : `Đặt mật khẩu xong nhưng vẫn không vào được. ${banLogin.reason || ''}`);
  if (!banLogin.ok) throw new Error('Ban vẫn không đăng nhập được');
}

async function snap(page) {
  return page.evaluate(() => {
    const t = document.body.innerText.replace(/\s+/g, ' ');
    const pick = (re) => (t.match(re) || [])[1] || '';
    return {
      url: location.pathname + location.search,
      code: (t.match(/KN-\d{8}-[A-F0-9]+/) || [])[0] || '',
      donVi: pick(/Đơn vị đang xử lý\s+(.{3,90}?)\s+Giai đoạn/),
      giaiDoan: pick(/Giai đoạn\s+(.{3,160}?)\s+Trạng thái/),
      trangThai: pick(/Trạng thái\s+(.{2,70}?)\s+Hạn xử lý/),
      buttons: [...new Set([...document.querySelectorAll('[data-action-label]')].map((el) => el.getAttribute('data-action-label') || ''))],
      error: /404|không tìm thấy trang|access denied/i.test(t.slice(0, 600)),
    };
  });
}

async function login(page, user, pass) {
  await page.goto(`${BASE}/admin/Account/Login`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.context().clearCookies();
  await page.goto(`${BASE}/admin/Account/Login`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.fill('input[name="LoginInput.UserNameOrEmailAddress"]', user);
  await page.fill('input[name="LoginInput.Password"]', pass);
  await Promise.all([
    page.waitForURL((u) => !u.pathname.includes('/Account/Login'), { timeout: 60000 }).catch(() => {}),
    page.click('button[type="submit"]'),
  ]);
  await page.waitForTimeout(800);
  return !page.url().includes('/Account/Login');
}

async function confirm(page, note, prefer) {
  const modal = page.locator('.modal.show, .e-dialog:visible, [role="dialog"]:visible').last();
  if (!(await modal.isVisible().catch(() => false))) return { open: false, options: [], picked: '' };
  const area = modal.locator('textarea:visible').first();
  if (await area.count()) await area.fill(`${MARK} ${note}`);
  let options = [];
  let picked = '';
  if (prefer) {
    const info = await page.locator('#ExecutePrimaryOrganizationUnitId').evaluate((el) => (
      [...el.options].map((o) => ({ value: o.value, text: (o.text || '').trim() })).filter((o) => o.value)
    )).catch(() => []);
    options = info.map((o) => o.text);
    const hit = info.find((o) => new RegExp(prefer, 'i').test(o.text));
    if (hit) {
      picked = hit.text;
      await page.locator('#ExecutePrimaryOrganizationUnitId').evaluate((el, value) => {
        const ddl = el.ej2_instances && el.ej2_instances[0];
        if (ddl) { ddl.value = value; ddl.dataBind(); }
        el.value = value;
      }, hit.value);
    }
  }
  const btn = modal.locator('button:visible').filter({ hasText: /xác nhận|lưu|chuyển|gửi|đồng ý|tiếp tục/i }).last();
  if (await btn.count()) await btn.click();
  await page.waitForTimeout(1500);
  return { open: true, options, picked };
}

async function clickAction(page, re, note, prefer) {
  const before = await snap(page);
  const label = before.buttons.find((b) => re.test(b));
  if (!label) return { ok: false, missing: true, before, after: before, label: '', modal: {} };
  await page.locator(`[data-action-label="${label}"]`).first().click({ force: true });
  await page.waitForTimeout(700);
  const modal = await confirm(page, note, prefer);
  await page.waitForTimeout(800);
  const after = await snap(page);
  const changed = before.donVi !== after.donVi || before.giaiDoan !== after.giaiDoan || before.trangThai !== after.trangThai;
  return { ok: changed, label, before, after, modal };
}

async function createPetition(page, tag) {
  await page.goto(`${BASE}/admin/Petitions/CreateManual`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('input[name="Input.SenderFullName"]', { timeout: 20000 });
  const stamp = Date.now();
  const wrap = page.locator('#HandlingLevel').locator('xpath=ancestor::span[contains(@class,"e-ddl")]');
  await wrap.click();
  await page.locator('.e-popup-open .e-list-item').nth(0).click({ force: true });
  await page.waitForTimeout(300);
  if (!/Tỉnh/.test(await wrap.locator('input.e-input').first().inputValue())) {
    await page.locator('#HandlingLevel').evaluate((el) => {
      const ddl = el.ej2_instances && el.ej2_instances[0];
      if (ddl) { ddl.value = 'TINH'; ddl.dataBind(); }
    });
  }
  const aud = page.locator('#CitizenAudienceIds').locator('xpath=ancestor::*[contains(@class,"e-input-group") or contains(@class,"e-multiselect")][1]');
  await aud.click();
  await page.locator('.e-popup-open .e-list-item').filter({ hasText: /^\s*Nông dân\s*$/ }).first().click();
  await page.fill('input[name="Input.SenderFullName"]', `${MARK} ${tag}`);
  await page.fill('input[name="Input.SenderPhone"]', '0912345678');
  if (await page.locator('input[name="Input.SenderEmail"]').count()) await page.fill('input[name="Input.SenderEmail"]', `qa-ban-so-${stamp}@example.com`);
  const address = page.locator('textarea[name="Input.SenderAddress"], input[name="Input.SenderAddress"]').first();
  if (await address.count()) await address.fill(`${MARK} dia chi ${tag}`);
  await page.fill('textarea[name="Input.Content"]', `${MARK} noi dung ${tag} ${stamp}`);
  if (await page.locator('textarea[name="Input.Proposal"]').count()) await page.fill('textarea[name="Input.Proposal"]', `${MARK} kien nghi ${tag}`);
  await Promise.all([
    page.waitForURL((u) => /Detail\/[a-f0-9-]{36}/i.test(u.pathname), { timeout: 30000 }).catch(() => {}),
    page.getByRole('button', { name: /Lưu/ }).first().click(),
  ]);
  await page.waitForTimeout(1000);
  if (!/Detail/.test(page.url())) throw new Error('Không tạo được hồ sơ');
  const s = await snap(page);
  return { ...s, href: page.url().split('?')[0] };
}

async function shot(page, name) {
  await page.screenshot({ path: path.join(OUT, name + '.png'), fullPage: false }).catch(() => {});
}

async function main() {
  await resetBan();
  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
  });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, ignoreHTTPSErrors: true });
  page.setDefaultTimeout(45000);
  const adminUser = process.env.MTTQ_ADMIN_USER.trim();
  const adminPass = process.env.MTTQ_ADMIN_PASS.trim();
  if (!(await login(page, adminUser, adminPass))) throw new Error('Admin không vào UI');
  const pet = await createPetition(page, 'ban-so');
  add('TAO', /Ban dân chủ/i.test(pet.giaiDoan), `${pet.code} ${pet.donVi} | ${pet.giaiDoan}`);

  if (!(await login(page, 'QA-AUTOTEST-ban-tinh', PASS))) {
    add('BAN', false, 'UI vẫn không đăng nhập được sau khi đặt mật khẩu');
    throw new Error('Ban UI login');
  }
  await page.goto(pet.href, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);
  const banOpen = await snap(page);
  if (banOpen.error || !banOpen.code) {
    add('BAN', false, `QA-AUTOTEST-ban-tinh vào được nhưng không mở hồ sơ. url=${banOpen.url}`);
    await shot(page, 'ban-mo');
    throw new Error('Ban không mở hồ sơ');
  }
  const gui = await clickAction(page, /Gửi MTTQ phân loại/, 'gui mttq');
  await shot(page, 'ban-gui-mttq');
  add('BAN', gui.ok && /MTTQ/i.test(gui.after.donVi), `QA-AUTOTEST-ban-tinh bấm ${gui.label || 'không có nút'}. Sau: ${gui.after.donVi} | ${gui.after.giaiDoan} | ${gui.after.trangThai}`);
  if (!gui.ok) throw new Error('Ban không gửi được MTTQ');
  const href = page.url().split('?')[0];

  if (!(await login(page, adminUser, adminPass))) throw new Error('Admin mất phiên');
  await page.goto(href, { waitUntil: 'domcontentloaded' });
  const toHdnd = await clickAction(page, /Chuyển HĐND/, 'chuyen hdnd');
  const toUbnd = toHdnd.ok ? await clickAction(page, /Chuyển UBND/, 'chuyen ubnd') : { ok: false, after: toHdnd.after };
  const giao = toUbnd.ok ? await clickAction(page, /Giao sở/, 'giao nong nghiep', 'Nông nghiệp') : { ok: false, after: toUbnd.after, modal: {} };
  await shot(page, 'admin-giao-nong-nghiep');
  add('GIAO', giao.ok && /Nông nghiệp/i.test(giao.after?.donVi || ''), `Admin chuyển HĐND/UBND rồi giao. Chọn «${giao.modal?.picked || 'không thấy Nông nghiệp'}». Lựa chọn: ${(giao.modal?.options || []).slice(0, 8).join(' | ')}. Sau: ${giao.after?.donVi} | ${giao.after?.giaiDoan} | ${giao.after?.trangThai}`);
  if (!giao.ok || !/Nông nghiệp/i.test(giao.after?.donVi || '')) {
    fs.writeFileSync(path.join(OUT, 'ket-qua-ban-so.json'), JSON.stringify({ at: new Date().toISOString(), rows }, null, 2));
    await browser.close();
    return;
  }
  const soHref = page.url().split('?')[0];

  if (!(await login(page, 'QA-AT-songanh', PASS))) {
    add('WF-04', false, 'QA-AT-songanh không đăng nhập được');
    await browser.close();
    return;
  }
  await page.goto(soHref, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);
  const so = await snap(page);
  await shot(page, 'so-mo');
  if (so.error || !so.code) {
    add('WF-04', false, `QA-AT-songanh không mở được hồ sơ tại ${giao.after.donVi}. url=${so.url}`);
    fs.writeFileSync(path.join(OUT, 'ket-qua-ban-so.json'), JSON.stringify({ at: new Date().toISOString(), rows }, null, 2));
    await browser.close();
    return;
  }
  const nhan = page.getByRole('button', { name: 'Tiếp nhận', exact: true });
  if (await nhan.count()) await nhan.click();
  await page.waitForTimeout(800);
  const cap = page.getByRole('button', { name: /Cập nhật tiến độ/ }).first();
  let progressOk = false;
  if (await cap.count()) {
    await cap.click();
    await page.waitForTimeout(500);
    const dialog = page.locator('.modal.show, .e-dialog:visible, [role="dialog"]:visible').last();
    const scope = (await dialog.isVisible().catch(() => false)) ? dialog : page.locator('body');
    if (await scope.locator('input:visible').count()) await scope.locator('input:visible').first().fill('40');
    if (await scope.locator('textarea:visible').count()) await scope.locator('textarea:visible').first().fill(`${MARK} tien do songanh`);
    const save = scope.locator('button:visible').filter({ hasText: /lưu|cập nhật|ghi|xác nhận/i }).last();
    if (await save.count()) await save.click();
    await page.waitForTimeout(1200);
    progressOk = /40\s*%/.test(await page.locator('body').innerText());
  }
  await shot(page, 'so-tien-do');
  add('WF-04', progressOk, `QA-AT-songanh trên ${so.donVi}. Tiến độ 40% hiện=${progressOk}.`);

  const nhap = page.getByRole('button', { name: 'Nhập kết quả' }).first();
  let resultOk = false;
  if (await nhap.count()) {
    await nhap.click();
    await page.locator('textarea[name="PetitionResultContent"]').fill(`${MARK} ket qua songanh`);
    await page.getByRole('button', { name: 'Lưu nháp' }).click();
    await page.waitForTimeout(1200);
    resultOk = (await page.locator('body').innerText()).includes(`${MARK} ket qua songanh`);
  }
  const dg = await clickAction(page, /Gửi đánh giá/, 'nop ket qua');
  await shot(page, 'so-gui-danh-gia');
  add('WF-05', dg.ok || resultOk, `QA-AT-songanh nhập kết quả=${resultOk}. Bấm ${dg.label || 'không có Gửi đánh giá'}. Sau: ${dg.after?.donVi} | ${dg.after?.giaiDoan} | ${dg.after?.trangThai}`);

  fs.writeFileSync(path.join(OUT, 'ket-qua-ban-so.json'), JSON.stringify({ at: new Date().toISOString(), rows }, null, 2));
  const passed = rows.filter((r) => r.ok).length;
  console.log(`BAN-SO ${passed}/${rows.length}`);
  await browser.close();
}

main().catch((err) => {
  console.error(String(err.message || err).slice(0, 300));
  process.exit(1);
});
