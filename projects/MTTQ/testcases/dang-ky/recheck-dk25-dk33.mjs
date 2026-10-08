/**
 * Recheck DK_25 (nhãn độ mạnh mật khẩu) và DK_33 (đăng ký trùng tên đăng nhập).
 * Không ghi mật khẩu. Tài khoản QA-AUTOTEST-DK-* được quét xóa cuối lượt.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../../..');
const require = createRequire(import.meta.url);
const { chromium } = require(path.join(repo, 'node_modules/playwright'));
const { Client } = require('../../automation/lib/client.js');

const BASE = (process.env.MTTQ_BASE_URL || 'https://ubmattran-caobang.ddns.net').trim().replace(/\/+$/, '');
const URL = `${BASE}/admin/Account/Register`;
const runDir = path.join(repo, 'projects/MTTQ/results/dang-ky/20261007-recheck');
const shotDir = path.join(runDir, 'evidence');
fs.mkdirSync(shotDir, { recursive: true });

const EXISTING_USER = 'admin';
const NEW_USER = 'QA-AUTOTEST-DK-R07';
const PASS = `Qa-Dk-${Date.now().toString(36)}-x9`;
const out = { url: URL, t0: new Date().toISOString(), cases: {} };

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1400, height: 1400 } });

async function mo() {
  await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.locator('#register').waitFor({ timeout: 20000 });
}
async function bao() {
  const t = await page.locator('.field-validation-error, .validation-summary-errors, .text-danger, .alert-danger, .alert, .toast, .swal2-popup, [role=alert]').allInnerTexts();
  return [...new Set(t.map((x) => x.replace(/\s+/g, ' ').trim()).filter(Boolean))];
}
async function shot(name) {
  const f = path.join(shotDir, `${name}.png`);
  await page.screenshot({ path: f, fullPage: true });
  return path.relative(runDir, f).replace(/\\/g, '/');
}
async function chon(labels) {
  await page.evaluate((labels) => {
    const sel = document.querySelector('#Input_CitizenAudienceIds');
    const wanted = [...sel.options].filter((o) => labels.includes(o.textContent.trim())).map((o) => o.value);
    if (sel.tomselect) sel.tomselect.setValue(wanted);
    else {
      for (const o of sel.options) o.selected = wanted.includes(o.value);
      sel.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }, labels);
}
async function strengthUi() {
  return page.evaluate(() => {
    const inp = document.querySelector('#password-input');
    const box = inp.closest('form') || document.body;
    const hits = [];
    for (const el of box.querySelectorAll('*')) {
      const cls = `${el.id} ${el.className}`;
      const own = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent.trim()).join(' ');
      const visible = el.offsetParent !== null;
      if (visible && (/strength|meter|progress|pwstrength|password-(rule|policy|check)/i.test(cls)
        || /độ mạnh|yếu|trung bình|mạnh|weak|strong|medium/i.test(own))) {
        hits.push({ tag: el.tagName, cls: String(cls).trim().slice(0, 80), text: (el.innerText || own).replace(/\s+/g, ' ').trim().slice(0, 160) });
      }
    }
    return hits.slice(0, 15);
  });
}

// DK_25 — quan sát lúc đang gõ, rồi sau khi bấm Đăng ký
await mo();
await page.fill('#Input_UserName', `${NEW_USER}-yeu`);
await page.fill('#Input_PhoneNumber', '0900000325');
await chon(['Nông dân']);
await page.locator('#password-input').click();
await page.keyboard.type('1', { delay: 80 });
await page.waitForTimeout(600);
const dk25Typing = await strengthUi();
const dk25ShotTyping = await shot('DK_25__dang-go');
await page.locator('#register').click();
await page.waitForTimeout(1200);
const dk25After = await strengthUi();
const dk25Msgs = await bao();
const dk25ShotAfter = await shot('DK_25__sau-dang-ky');
out.cases.DK_25 = {
  dangGo: dk25Typing, sauDangKy: dk25After, thongBao: dk25Msgs, urlSau: page.url(),
  bangChung: [dk25ShotTyping, dk25ShotAfter],
};

// DK_33a — trùng tên với tài khoản đã tồn tại thật
await mo();
await page.fill('#Input_UserName', EXISTING_USER);
await page.fill('#Input_EmailAddress', 'qa-autotest-dk-r07a@example.com');
await page.fill('#Input_PhoneNumber', '0900000397');
await page.fill('#password-input', PASS);
await chon(['Cử tri']);
await page.locator('#register').click();
await page.waitForTimeout(1500);
const a = { url: page.url(), thongBao: await bao(), body: (await page.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 400) };
a.bangChung = await shot('DK_33__trung-tai-khoan-co-san');
out.cases.DK_33_trungTaiKhoanCoSan = a;

// DK_33b — lặp kịch bản cũ: đăng ký tên mới (dừng ở OTP) rồi đăng ký lại đúng tên đó
await mo();
await page.fill('#Input_UserName', NEW_USER);
await page.fill('#Input_EmailAddress', 'qa-autotest-dk-r07@example.com');
await page.fill('#Input_PhoneNumber', '0900000398');
await page.fill('#password-input', PASS);
await chon(['Nông dân']);
await page.locator('#register').click();
await page.waitForTimeout(1500);
const b1 = { url: page.url().replace(/token=[^&]+/, 'token=[đã che]'), thongBao: await bao() };
b1.bangChung = await shot('DK_33__lan1-ten-moi');
await mo();
await page.fill('#Input_UserName', NEW_USER);
await page.fill('#Input_EmailAddress', 'qa-autotest-dk-r07b@example.com');
await page.fill('#Input_PhoneNumber', '0900000399');
await page.fill('#password-input', PASS);
await chon(['Cử tri']);
await page.locator('#register').click();
await page.waitForTimeout(1500);
const b2 = { url: page.url().replace(/token=[^&]+/, 'token=[đã che]'), thongBao: await bao(), body: (await page.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 400) };
b2.bangChung = await shot('DK_33__lan2-trung-ten-chua-otp');
out.cases.DK_33_trungTenChuaOtp = { lan1: b1, lan2: b2 };

await browser.close();

const cleanup = { daXoa: 0, sot: [] };
try {
  const admin = new Client('admin');
  const vao = await admin.login(EXISTING_USER, process.env.MTTQ_ADMIN_PASS.trim());
  if (!vao.ok) throw new Error('admin không đăng nhập được');
  const list = await admin.json('GET', '/api/identity/users?Filter=QA-AUTOTEST-DK&MaxResultCount=50');
  for (const u of list.data?.items || []) {
    const del = await admin.json('DELETE', `/api/identity/users/${u.id}`);
    if (del.status >= 200 && del.status < 300) cleanup.daXoa += 1;
    else cleanup.sot.push(u.userName);
  }
  const again = await admin.json('GET', '/api/identity/users?Filter=QA-AUTOTEST-DK&MaxResultCount=50');
  cleanup.conLaiSauDoc = (again.data?.items || []).length;
} catch (e) {
  cleanup.sot.push(e.message);
}
out.cleanup = cleanup;
out.t1 = new Date().toISOString();
fs.writeFileSync(path.join(runDir, 'results.json'), JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 2));
