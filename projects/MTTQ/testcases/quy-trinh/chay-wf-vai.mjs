/**
 * Kiểm luồng bằng đúng tài khoản vai, hồ sơ QA-AUTOTEST mới.
 * Admin chỉ tạo hồ sơ và đưa tới cửa bước của vai khi vai trước không vào được.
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

async function snap(page) {
  return page.evaluate(() => {
    const t = document.body.innerText.replace(/\s+/g, ' ');
    const pick = (re) => (t.match(re) || [])[1] || '';
    const buttons = [...document.querySelectorAll('[data-action-code]')].map((el) => ({
      code: el.getAttribute('data-action-code') || '',
      label: el.getAttribute('data-action-label') || '',
    }));
    const uniq = [...new Map(buttons.map((b) => [b.code + b.label, b])).values()];
    return {
      url: location.pathname + location.search,
      title: document.title,
      code: (t.match(/KN-\d{8}-[A-F0-9]+/) || [])[0] || '',
      donVi: pick(/Đơn vị đang xử lý\s+(.{3,90}?)\s+Giai đoạn/),
      giaiDoan: pick(/Giai đoạn\s+(.{3,160}?)\s+Trạng thái/),
      trangThai: pick(/Trạng thái\s+(.{2,70}?)\s+Hạn xử lý/),
      buttons: uniq.map((b) => b.label),
      error: /không tìm thấy|access denied|không có quyền|404/i.test(t.slice(0, 800)),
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
  await page.waitForTimeout(1000);
  const ok = !page.url().includes('/Account/Login');
  if (!ok) {
    const msg = await page.locator('.alert, .text-danger, .validation-summary-errors').allInnerTexts().catch(() => []);
    console.log('LOGIN_FAIL', user, page.url(), msg.join(' ').replace(/\s+/g, ' ').slice(0, 180));
  }
  return ok;
}

async function confirmIfOpen(page, text, prefer) {
  const modal = page.locator('.modal.show, .e-dialog:visible, [role="dialog"]:visible').last();
  if (!(await modal.isVisible().catch(() => false))) return { open: false };
  const area = modal.locator('textarea:visible').first();
  if (await area.count()) await area.fill(text);
  let options = [];
  const ddl = modal.locator('.e-ddl, span.e-input-group').first();
  if (prefer && await ddl.count()) {
    await ddl.click();
    await page.waitForTimeout(400);
    options = await page.locator('.e-popup-open .e-list-item').allInnerTexts();
    const item = page.locator('.e-popup-open .e-list-item').filter({ hasText: new RegExp(prefer, 'i') }).first();
    if (await item.count()) await item.click();
    else await page.keyboard.press('Escape');
  }
  const btn = modal.locator('button:visible').filter({ hasText: /xác nhận|lưu|chuyển|gửi|đồng ý|tiếp tục/i }).last();
  if (await btn.count()) await btn.click();
  else await modal.locator('button[type="submit"]:visible').last().click().catch(() => {});
  await page.waitForTimeout(1500);
  return { open: true, options };
}

async function clickAction(page, re, reason, prefer) {
  const before = await snap(page);
  const coded = before.buttons.find((b) => re.test(b));
  if (!coded && !(await page.locator('button, a').filter({ hasText: re }).count())) {
    return { ok: false, missing: true, before, label: '' };
  }
  if (coded) {
    await page.locator(`[data-action-label="${coded}"]`).first().click({ force: true });
  } else {
    await page.locator('button, a').filter({ hasText: re }).first().click({ force: true });
  }
  await page.waitForTimeout(700);
  const modal = await confirmIfOpen(page, `${MARK} ${reason}`, prefer);
  await page.waitForTimeout(1000);
  const after = await snap(page);
  const changed = before.giaiDoan !== after.giaiDoan || before.donVi !== after.donVi || before.trangThai !== after.trangThai;
  return { ok: changed, label: coded || re.toString(), before, after, modal };
}

async function createPetition(page, tag) {
  await page.goto(`${BASE}/admin/Petitions/CreateManual`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('input[name="Input.SenderFullName"]', { timeout: 20000 });
  const stamp = Date.now();
  async function chooseSf(id, text) {
    const wrap = page.locator(`#${id}`).locator('xpath=ancestor::*[contains(@class,"e-input-group") or contains(@class,"e-multiselect")][1]');
    await wrap.click();
    const item = page.locator('.e-popup-open .e-list-item').filter({ hasText: new RegExp(`^\\s*${text}\\s*$`) }).first();
    await item.waitFor({ state: 'visible', timeout: 8000 });
    await item.click();
  }
  const wrap = page.locator('#HandlingLevel').locator('xpath=ancestor::span[contains(@class,"e-ddl")]');
  await wrap.click();
  await page.locator('.e-popup-open .e-list-item').nth(0).click({ force: true });
  await page.waitForTimeout(400);
  let shown = await wrap.locator('input.e-input').first().inputValue();
  if (!/Tỉnh/.test(shown)) {
    await page.locator('#HandlingLevel').evaluate((el) => {
      const ddl = el.ej2_instances && el.ej2_instances[0];
      if (!ddl) return;
      ddl.value = 'TINH';
      ddl.dataBind();
    });
  }
  await chooseSf('CitizenAudienceIds', 'Nông dân');
  await page.fill('input[name="Input.SenderFullName"]', `${MARK} ${tag}`);
  await page.fill('input[name="Input.SenderPhone"]', '0912345678');
  const email = page.locator('input[name="Input.SenderEmail"]');
  if (await email.count()) await email.fill(`qa-vai-${stamp}@example.com`);
  const address = page.locator('input[name="Input.SenderAddress"], textarea[name="Input.SenderAddress"]');
  if (await address.count()) await address.fill(`${MARK} dia chi ${tag}`);
  await page.fill('textarea[name="Input.Content"]', `${MARK} noi dung vai ${tag} ${stamp}`);
  const proposal = page.locator('textarea[name="Input.Proposal"]');
  if (await proposal.count()) await proposal.fill(`${MARK} kien nghi ${tag}`);
  await Promise.all([
    page.waitForURL((u) => /Detail\/[a-f0-9-]{36}/i.test(u.pathname), { timeout: 30000 }).catch(() => {}),
    page.getByRole('button', { name: /Lưu/ }).first().click(),
  ]);
  await page.waitForTimeout(1200);
  if (!/Detail\/[a-f0-9-]{36}/i.test(page.url())) throw new Error('Không tạo được hồ sơ');
  const s = await snap(page);
  return { ...s, href: page.url().split('?')[0] };
}

async function openAs(page, user, href) {
  const logged = await login(page, user, PASS);
  if (!logged) return { logged: false, snap: null };
  await page.goto(href, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1000);
  const s = await snap(page);
  const opened = !s.error && /Detail/i.test(s.url) && s.code;
  return { logged: true, opened, snap: s };
}

async function shot(page, name) {
  await page.screenshot({ path: path.join(OUT, name + '.png'), fullPage: false }).catch(() => {});
}

async function main() {
  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
  });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, ignoreHTTPSErrors: true });
  page.setDefaultTimeout(60000);

  const adminOk = await login(page, process.env.MTTQ_ADMIN_USER.trim(), process.env.MTTQ_ADMIN_PASS.trim());
  if (!adminOk) throw new Error('Admin không đăng nhập được');
  let pet = await createPetition(page, 'vai-chinh');
  add('TAO', true, `${pet.code} ${pet.donVi} | ${pet.giaiDoan}`);

  const ban = await openAs(page, 'QA-AUTOTEST-ban-tinh', pet.href);
  if (ban.logged && ban.opened) {
    const gui = await clickAction(page, /Gửi MTTQ phân loại/, 'gui mttq');
    await shot(page, 'ban-gui-mttq');
    add('BAN', gui.ok, `${ban.snap.code}: QA-AUTOTEST-ban-tinh bấm ${gui.label || 'không có nút'}. Sau: ${gui.after?.donVi} | ${gui.after?.giaiDoan} | ${gui.after?.trangThai}`);
    if (gui.ok) pet = { ...gui.after, href: page.url().split('?')[0] };
  } else {
    add('BAN', false, ban.logged ? `QA-AUTOTEST-ban-tinh đăng nhập được nhưng không mở hồ sơ. ${ban.snap?.url}` : 'QA-AUTOTEST-ban-tinh không đăng nhập được');
    await login(page, process.env.MTTQ_ADMIN_USER.trim(), process.env.MTTQ_ADMIN_PASS.trim());
    await page.goto(pet.href, { waitUntil: 'domcontentloaded' });
    const gui = await clickAction(page, /Gửi MTTQ phân loại/, 'gui mttq');
    add('BAN-ADMIN', gui.ok, `Admin đưa hồ sơ sang MTTQ vì tài khoản Ban không làm được. Sau: ${gui.after?.donVi} | ${gui.after?.giaiDoan}`);
    if (!gui.ok) throw new Error('Không đưa được hồ sơ sang MTTQ');
    pet = { ...gui.after, href: page.url().split('?')[0] };
  }

  const mttq = await openAs(page, 'QA-AT-mttq-tinh', pet.href);
  if (!mttq.logged || !mttq.opened) {
    add('WF-01', false, `QA-AT-mttq-tinh ${mttq.logged ? 'không mở được hồ sơ' : 'không đăng nhập được'}. ${mttq.snap?.url || ''} ${mttq.snap?.title || ''}`);
  } else {
    const hdnd = await clickAction(page, /Chuyển HĐND/, 'chuyen hdnd');
    await shot(page, 'mttq-chuyen-hdnd');
    add('WF-01', hdnd.ok && /HĐND/i.test(hdnd.after.donVi), `QA-AT-mttq-tinh bấm ${hdnd.label}. Sau: ${hdnd.after?.donVi} | ${hdnd.after?.giaiDoan} | ${hdnd.after?.trangThai}. Nút thấy: ${(mttq.snap.buttons || []).join(', ')}`);
    if (hdnd.ok) pet = { ...hdnd.after, href: page.url().split('?')[0] };
  }

  const hdnd = await openAs(page, 'QA-AT-hdnd-tinh', pet.href);
  if (!hdnd.logged || !hdnd.opened) {
    add('WF-02', false, `QA-AT-hdnd-tinh ${hdnd.logged ? 'không mở được hồ sơ đang giữ' : 'không đăng nhập được'}. url=${hdnd.snap?.url || page.url()} title=${hdnd.snap?.title || ''}`);
    await shot(page, 'hdnd-mo');
  } else {
    const ubnd = await clickAction(page, /Chuyển UBND/, 'chuyen ubnd');
    await shot(page, 'hdnd-chuyen-ubnd');
    add('WF-02', ubnd.ok && /UBND/i.test(ubnd.after.donVi), `QA-AT-hdnd-tinh bấm ${ubnd.label}. Sau: ${ubnd.after?.donVi} | ${ubnd.after?.giaiDoan} | ${ubnd.after?.trangThai}`);
    if (ubnd.ok) pet = { ...ubnd.after, href: page.url().split('?')[0] };
  }

  const ubnd = await openAs(page, 'QA-AT-ubnd-tinh', pet.href);
  if (!ubnd.logged || !ubnd.opened) {
    add('WF-03', false, `QA-AT-ubnd-tinh ${ubnd.logged ? 'không mở được hồ sơ đang giữ' : 'không đăng nhập được'}. url=${ubnd.snap?.url || ''} title=${ubnd.snap?.title || ''}`);
    await shot(page, 'ubnd-mo');
  } else {
    const giao = await clickAction(page, /Giao sở/, 'giao nong nghiep', 'Nông nghiệp');
    await shot(page, 'ubnd-giao');
    const landed = /Nông nghiệp/i.test(`${giao.after?.donVi || ''}`);
    add('WF-03', giao.ok && landed, `QA-AT-ubnd-tinh bấm ${giao.label}. Đơn vị chọn trong hộp: ${(giao.modal?.options || []).slice(0, 12).join(' | ')}. Sau: ${giao.after?.donVi} | ${giao.after?.giaiDoan} | ${giao.after?.trangThai}`);
    if (giao.ok) pet = { ...giao.after, href: page.url().split('?')[0] };
  }

  const so = await openAs(page, 'QA-AT-songanh', pet.href);
  if (!so.logged || !so.opened) {
    add('WF-04', false, `QA-AT-songanh ${so.logged ? 'không mở được hồ sơ' : 'không đăng nhập được'}. Đơn vị đang giữ cần là Sở Nông nghiệp. url=${so.snap?.url || ''}`);
    await shot(page, 'so-mo');
  } else {
    const nhan = page.getByRole('button', { name: 'Tiếp nhận', exact: true });
    if (await nhan.count()) await nhan.click();
    await page.waitForTimeout(800);
    const cap = page.getByRole('button', { name: /Cập nhật tiến độ/ }).first();
    let progressOk = false;
    if (await cap.count()) {
      await cap.click();
      await page.waitForTimeout(600);
      const dialog = page.locator('.modal.show, .e-dialog:visible, [role="dialog"]:visible').last();
      const scope = (await dialog.isVisible().catch(() => false)) ? dialog : page.locator('body');
      const percent = scope.locator('input:visible').first();
      const area = scope.locator('textarea:visible').first();
      if (await percent.count()) await percent.fill('40');
      if (await area.count()) await area.fill(`${MARK} tien do songanh`);
      const save = scope.locator('button:visible').filter({ hasText: /lưu|cập nhật|ghi|xác nhận/i }).last();
      if (await save.count()) await save.click();
      await page.waitForTimeout(1200);
      progressOk = /40\s*%/.test(await page.locator('body').innerText());
    }
    await shot(page, 'so-tien-do');
    add('WF-04', progressOk, `QA-AT-songanh trên ${so.snap.donVi}. Tiến độ 40% hiện=${progressOk}.`);
    const danhGia = await clickAction(page, /Gửi đánh giá/, 'nop ket qua');
    await shot(page, 'so-gui-danh-gia');
    add('WF-05', danhGia.ok, `QA-AT-songanh bấm ${danhGia.label || 'không có'}. Sau: ${danhGia.after?.donVi} | ${danhGia.after?.giaiDoan} | ${danhGia.after?.trangThai}`);
    if (danhGia.ok) pet = { ...danhGia.after, href: page.url().split('?')[0] };
  }

  const xem = await openAs(page, 'QA-AT-hdnd-tinh', pet.href);
  await shot(page, 'hdnd-xem');
  const sees = !!(xem.opened && /ket qua|đánh giá|QA-AUTOTEST/i.test(JSON.stringify(xem.snap)));
  add('WF-06', !!(xem.logged && xem.opened), `QA-AT-hdnd-tinh ${xem.logged ? (xem.opened ? `mở được hồ sơ ${xem.snap.code} ${xem.snap.donVi} | ${xem.snap.giaiDoan} | ${xem.snap.trangThai}` : `không mở được, url=${xem.snap?.url}`) : 'không đăng nhập được'}`);

  await login(page, process.env.MTTQ_ADMIN_USER.trim(), process.env.MTTQ_ADMIN_PASS.trim());
  const pTra = await createPetition(page, 'vai-tra-ket-qua');
  await clickAction(page, /Gửi MTTQ phân loại/, 'gui mttq');
  const hrefTra = page.url().split('?')[0];
  const mttqTra = await openAs(page, 'QA-AT-mttq-tinh', hrefTra);
  if (mttqTra.opened) {
    const tra = await clickAction(page, /Trả kết quả/, 'giai quyet ngay');
    await shot(page, 'mttq-tra-ket-qua');
    add('WF-01b', tra.ok && /Công khai kết quả/i.test(tra.after.giaiDoan || ''), `QA-AT-mttq-tinh bấm ${tra.label}. Sau: ${tra.after?.donVi} | ${tra.after?.giaiDoan} | ${tra.after?.trangThai}`);
  } else add('WF-01b', false, 'QA-AT-mttq-tinh không mở được hồ sơ để Trả kết quả');

  await login(page, process.env.MTTQ_ADMIN_USER.trim(), process.env.MTTQ_ADMIN_PASS.trim());
  await createPetition(page, 'vai-tra-buoc');
  await clickAction(page, /Gửi MTTQ phân loại/, 'gui mttq');
  await clickAction(page, /Chuyển HĐND/, 'chuyen hdnd');
  const hrefBack = page.url().split('?')[0];
  const hdndBack = await openAs(page, 'QA-AT-hdnd-tinh', hrefBack);
  if (hdndBack.opened) {
    const back = await clickAction(page, /Quay lại phân loại MTTQ/, 'ly do tra buoc');
    await shot(page, 'hdnd-tra-buoc');
    const history = await page.locator('body').innerText();
    add('WF-07', back.ok && /MTTQ/i.test(back.after.donVi) && /Hồ sơ chưa đủ thông tin|ly do tra buoc/i.test(history), `QA-AT-hdnd-tinh bấm ${back.label}. Sau: ${back.after?.donVi} | ${back.after?.giaiDoan}. Lý do hiện=${/Hồ sơ chưa đủ thông tin|ly do tra buoc/i.test(history)}`);
  } else add('WF-07', false, `QA-AT-hdnd-tinh không mở được hồ sơ để trả bước. url=${hdndBack.snap?.url || ''}`);

  await login(page, process.env.MTTQ_ADMIN_USER.trim(), process.env.MTTQ_ADMIN_PASS.trim());
  await createPetition(page, 'vai-trung-uong');
  await clickAction(page, /Gửi MTTQ phân loại/, 'gui mttq');
  await clickAction(page, /Chuyển HĐND/, 'chuyen hdnd');
  const hrefTw = page.url().split('?')[0];
  const hdndTw = await openAs(page, 'QA-AT-hdnd-tinh', hrefTw);
  if (hdndTw.opened) {
    const tw = await clickAction(page, /Trung ương/, 'chuyen trung uong');
    await shot(page, 'hdnd-trung-uong');
    add('WF-08', tw.ok && /Trung ương/i.test(`${tw.after.giaiDoan} ${tw.after.trangThai}`), `QA-AT-hdnd-tinh bấm ${tw.label}. Sau: ${tw.after?.donVi} | ${tw.after?.giaiDoan} | ${tw.after?.trangThai}`);
  } else add('WF-08', false, `QA-AT-hdnd-tinh không mở được hồ sơ để Trình Trung ương. url=${hdndTw.snap?.url || ''}`);

  fs.writeFileSync(path.join(OUT, 'ket-qua.json'), JSON.stringify({ at: new Date().toISOString(), rows }, null, 2));
  const passed = rows.filter((r) => r.ok).length;
  console.log(`VAI ${passed}/${rows.length}`);
  await browser.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
