/** Thư viện chạy P0 iMeeting (HKG). Phẳng, dùng cho run-p0-*.js. Không ghi mật khẩu. */
const path = require('path'), fs = require('fs');
const { chromium } = require(path.join(__dirname, '..', '..', 'node_modules', 'playwright'));
const BASE = 'https://hopkhonggiay.ddns.net';
const ACC = fs.readFileSync(path.join(__dirname, 'account.md'), 'utf8').split('\n');
const acc = (a) => { const l = ACC.find((x) => x.includes('| `' + a + '`')); const c = l.split('|').map((s) => s.trim()).filter(Boolean); return { user: c[1].replace(/`/g, ''), pass: c[2].replace(/`/g, '') }; };
const pad = (n) => String(n).padStart(2, '0'); const d = new Date();
const RUN_ID = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}${pad(d.getHours())}${pad(d.getMinutes())}`;
const STAMP = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
function startRun(tag) { const OUT = path.join(__dirname, 'results', `${tag}-${STAMP}`); fs.mkdirSync(path.join(OUT, 'evidence'), { recursive: true }); return OUT; }
async function login(browser, alias) {
  const ctx = await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage(); const a = acc(alias);
  await page.goto(BASE + '/auth/login', { waitUntil: 'networkidle' });
  await page.fill('input[name="LoginInput.UserNameOrEmailAddress"]', a.user);
  await page.fill('input[type=password]', a.pass);
  await page.locator('button[type=submit]').click(); await page.waitForTimeout(5000);
  return { ctx, page };
}
// Chuỗi mẫu "đọc nhầm trạng thái chờ" (E-01b) — tài sản tích luỹ
const BAD_TOASTS = [/^$/, /^\.{2,}$/, /đang tải/i, /loading/i, /đang tìm kiếm/i];
const isBadSample = (s) => BAD_TOASTS.some((r) => r.test((s || '').trim()));
// Self-test dụng cụ đo (E-01a): bộ lọc chuỗi mẫu phải bắt đúng
function selfTest() { const t = [['', true], ['...', true], ['Đang tải…', true], ['Thêm mới loại phiên họp thành công', false]]; return t.map(([s, e]) => isBadSample(s) === e).filter(Boolean).length + '/' + t.length; }
// Bắt toast: gọi trước khi bấm, trả về promise text
const toastWatch = (page) => page.waitForSelector('.ant-message-notice, .ant-notification-notice', { timeout: 8000 }).then(async (el) => (await el.innerText()).replace(/\s+/g, ' ').trim()).catch(() => '');
const shot = async (page, OUT, id, name) => { const dir = path.join(OUT, 'evidence', id); fs.mkdirSync(dir, { recursive: true }); const f = path.join(dir, `${id}__${name}.png`); await page.screenshot({ path: f }); return path.relative(OUT, f); };
module.exports = { chromium, BASE, acc, RUN_ID, startRun, login, isBadSample, selfTest, toastWatch, shot };
