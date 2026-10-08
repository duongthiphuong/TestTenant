/**
 * Khảo sát wave 2 — lượt 2 (Phiên họp). admin_A.
 *  A. Chỉ đọc: option các ô chọn, ngày/giờ, mặc định, nút theo trạng thái (form Sửa chỉ mở xem, đóng bằng Đóng).
 *  B. Probe validation: thiếu từng trường bắt buộc rồi bấm Lưu. Tiêu đề `QA-AUTOTEST W2PROBE <n> <RUN>`.
 *     Sau mỗi probe tra API theo tiêu đề; lỡ tạo bản ghi → xoá ngay, đọc lại xác nhận mất (D-01/D-02), ghi `created`.
 * node projects/HKG/survey-wave2-probe.js
 */
const path = require('path');
const fs = require('fs');
let chromium;
try {
  ({ chromium } = require(path.join(__dirname, '..', '..', 'node_modules', 'playwright')));
} catch (_) {
  ({ chromium } = require('playwright'));
}
const BASE = 'https://hopkhonggiay.ddns.net';
const STAMP = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const RUN = STAMP.slice(11, 19).replace(/-/g, '');
const OUT = path.join(__dirname, 'results', `survey-wave2-probe-${STAMP}`);
fs.mkdirSync(OUT, { recursive: true });
const ACC = fs.readFileSync(path.join(__dirname, 'account.md'), 'utf8').split('\n');
const acc = (a) => { const c = ACC.find((x) => x.includes('`' + a + '`')).split('|').map((s) => s.trim()).filter(Boolean); return { user: c[1].replace(/`/g, ''), pass: c[2].replace(/`/g, '') }; };
const shot = (page, n) => page.screenshot({ path: path.join(OUT, n + '.png'), fullPage: true }).catch(() => null);
const STATUS_NAME = new Proxy({ 0: 'Bản nháp', 1: 'Chờ duyệt', 2: 'Đang diễn ra', 3: 'Hoàn thành', 4: 'Công bố', 5: 'Bị từ chối', 6: 'Đã hủy' }, { get: (o, k) => (k in o ? o[k] : String(k)) });

const MODAL = '.ant-modal-container:visible';

async function main() {
  const browser = await chromium.launch({ headless: true });
  const page = await (await browser.newContext({ locale: 'vi-VN', viewport: { width: 1600, height: 1000 } })).newPage();
  let bearer = null;
  page.on('request', (r) => { const h = r.headers()['authorization']; if (h && r.url().includes('/api/')) bearer = h; });
  const a = acc('admin_A');
  await page.goto(BASE + '/auth/login', { waitUntil: 'networkidle' });
  await page.fill('input[name="LoginInput.UserNameOrEmailAddress"]', a.user);
  await page.fill('input[type=password]', a.pass);
  await page.locator('button[type=submit]').click();
  await page.waitForTimeout(7000);
  const api = (method, url, body) => page.evaluate(async ({ method, url, body, bearer }) => {
    const r = await fetch(url, { method, headers: { Authorization: bearer, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
    const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch (_) {}
    return { status: r.status, json: j, text: j ? null : t.slice(0, 300) };
  }, { method, url, body, bearer });
  const findLike = async (prefix) => {
    const r = await api('GET', `/odata/Meetings?$filter=startswith(Title,'${prefix}')&$select=Id,Title,Status`);
    return ((r.json && r.json.value) || []).map((m) => ({ id: m.Id || m.id, title: m.Title || m.title, status: m.Status !== undefined ? m.Status : m.status }));
  };
  const R = { fingerprint: { url: BASE, time: new Date().toISOString(), account: 'admin_A', run: RUN }, A: {}, B: [], probes: [], cleanup: [] };

  const toasts = () => page.evaluate(() => [...document.querySelectorAll('.ant-message-notice, .ant-notification-notice')].map((x) => x.innerText.trim()).filter(Boolean));
  const inlineErrors = () => page.evaluate(() => [...document.querySelectorAll('.ant-modal-container .ant-form-item-explain-error, .ant-modal-container [class*=error], .ant-modal-container .ant-select-status-error, .ant-modal-container .ant-input-status-error, .ant-modal-container .ant-picker-status-error')].filter((e) => e.offsetParent !== null).map((e) => (e.innerText || e.className).toString().trim().slice(0, 120)));
  const openAdd = async () => {
    await page.goto(BASE + '/admin/meetings', { waitUntil: 'networkidle' });
    await page.waitForTimeout(2500);
    await page.locator('button').filter({ hasText: /^\s*Thêm mới\s*$/ }).first().click();
    await page.waitForTimeout(3500);
  };
  const dropdownOptions = () => page.evaluate(() => {
    const d = [...document.querySelectorAll('.ant-select-dropdown, .ant-tree-select-dropdown')].filter((e) => e.offsetParent !== null).pop();
    if (!d) return null;
    const o = [...d.querySelectorAll('.ant-select-item-option, .ant-select-tree-treenode')].map((x) => x.innerText.replace(/\s+/g, ' ').trim());
    const groups = [...d.querySelectorAll('.ant-select-item-group')].map((x) => x.innerText.trim());
    return { count: o.length, items: o.slice(0, 40), groups, text: d.innerText.replace(/\s+/g, ' ').slice(0, 500) };
  });
  const openById = async (id) => {
    const inp = page.locator(`${MODAL} input[id^="${id}"]`).first();
    await inp.click({ force: true }).catch(() => null);
    await page.waitForTimeout(1500);
  };
  const closeDropdown = async () => { await page.locator(`${MODAL} .ant-modal-title`).first().click().catch(() => null); await page.waitForTimeout(500); };
  const pickFirst = async (id, text) => {
    await openById(id);
    const opt = text ? page.locator('.ant-select-dropdown:visible .ant-select-item-option, .ant-select-dropdown:visible .ant-select-tree-treenode').filter({ hasText: text }).first()
                     : page.locator('.ant-select-dropdown:visible .ant-select-item-option, .ant-select-dropdown:visible .ant-select-tree-node-content-wrapper').first();
    await opt.click().catch(() => null);
    await page.waitForTimeout(700);
    await closeDropdown();
  };
  const fillPicker = async (id, value) => {
    const inp = page.locator(`${MODAL} input[id^="${id}"]`).first();
    await inp.click().catch(() => null);
    await inp.fill('').catch(() => null);
    await inp.type(value, { delay: 30 }).catch(() => null);
    await page.keyboard.press('Enter').catch(() => null);
    await page.waitForTimeout(600);
    await closeDropdown();
    return inp.inputValue().catch(() => null);
  };

  // ── A. Chỉ đọc
  await openAdd();
  R.A.defaults = await page.evaluate(() => {
    const m = [...document.querySelectorAll('.ant-modal-container')].filter((e) => e.offsetParent !== null).pop();
    const val = (sel) => { const e = m.querySelector(sel); return e ? (e.value !== undefined ? e.value : e.innerText) : null; };
    return {
      creator: val('input[id^="name"]'),
      statusText: (m.innerText.match(/Trạng thái\s*\n?\s*([^\n]+)/) || [])[1] || null,
      switches: [...m.querySelectorAll('.ant-switch')].map((s) => ({ on: s.classList.contains('ant-switch-checked'), near: (s.parentElement.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 60) })),
      collapseTitles: [...m.querySelectorAll('.ant-collapse-title')].map((x) => x.innerText.replace(/\s+/g, ' ').trim()),
      typeValue: (m.querySelector('input[id^="typeId"]') || {}).closest ? m.querySelector('input[id^="typeId"]').closest('.ant-select').innerText.trim() : null,
      emailSubject: val('#emailSubject'),
      dates: ['from', 'from-time', 'to', 'to-time'].map((k) => (m.querySelector(`input[id^="${k}0"]`) || {}).value || ''),
    };
  });
  for (const [k, id] of [['type', 'typeId'], ['location', 'locationId'], ['chair', 'id-meeting-chair'], ['secretary', 'id-meeting-secretary'], ['participant', 'id-meeting-participant'], ['guest', 'id-meeting-guest'], ['supporter', 'id-meeting-supporter']]) {
    await openById(id);
    R.A['opt_' + k] = await dropdownOptions();
    // gõ để tìm (không dấu) — chỉ đọc
    await closeDropdown();
  }
  await shot(page, 'A-add');
  // Picker ngày: các ô ngày quá khứ có bị disable không
  await page.locator(`${MODAL} input[id^="from0"]`).first().click().catch(() => null);
  await page.waitForTimeout(1000);
  R.A.datePicker = await page.evaluate(() => {
    const d = [...document.querySelectorAll('.ant-picker-dropdown')].filter((e) => e.offsetParent !== null).pop();
    if (!d) return null;
    return { header: (d.querySelector('.ant-picker-header') || {}).innerText, today: (d.querySelector('.ant-picker-cell-today') || {}).innerText, disabledCount: d.querySelectorAll('.ant-picker-cell-disabled').length, footer: (d.querySelector('.ant-picker-footer') || {}).innerText || null };
  });
  await page.locator('.ant-picker-dropdown:visible .ant-picker-cell-today').first().click().catch(() => null);
  await page.waitForTimeout(600);
  R.A.dateAfterToday = await page.locator(`${MODAL} input[id^="from0"]`).first().inputValue().catch(() => null);
  R.A.autoFilled = await page.evaluate(() => ['from', 'from-time', 'to', 'to-time'].map((k) => (document.querySelector(`.ant-modal-container input[id^="${k}0"]`) || {}).value || ''));
  await page.locator(`${MODAL} input[id^="from-time0"]`).first().click().catch(() => null);
  await page.waitForTimeout(1000);
  R.A.timePicker = await page.evaluate(() => {
    const d = [...document.querySelectorAll('.ant-picker-dropdown')].filter((e) => e.offsetParent !== null).pop();
    if (!d) return null;
    return { columns: [...d.querySelectorAll('.ant-picker-time-panel-column')].map((c) => c.querySelectorAll('li').length), sample: [...d.querySelectorAll('.ant-picker-time-panel-column')].map((c) => [...c.querySelectorAll('li')].slice(0, 6).map((l) => l.innerText).join(',')), footer: (d.querySelector('.ant-picker-footer') || {}).innerText || null };
  });
  await closeDropdown();
  // tab Nội dung: thêm 1 nội dung, đọc giá trị mặc định
  await page.locator('.ant-tabs-tab').filter({ hasText: 'Nội dung phiên họp' }).first().click();
  await page.waitForTimeout(1200);
  await page.locator(`${MODAL} button`).filter({ hasText: /^\s*Thêm nội dung\s*$/ }).first().click().catch(() => null);
  await page.waitForTimeout(1500);
  R.A.contentItem = await page.evaluate(() => {
    const p = document.querySelector('.ant-modal-container .ant-tabs-tabpane-active');
    return p ? { text: p.innerText.replace(/\s+/g, ' ').slice(0, 800), inputs: [...p.querySelectorAll('input, textarea')].map((i) => ({ id: (i.id || '').replace(/[0-9a-f-]{20,}/g, '<id>'), ph: i.placeholder, value: i.value, dis: i.disabled })), buttons: [...p.querySelectorAll('button')].map((b) => b.getAttribute('aria-label') || b.innerText.trim()).filter(Boolean), switches: [...p.querySelectorAll('.ant-switch')].map((s) => ({ on: s.classList.contains('ant-switch-checked'), near: (s.parentElement.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 60) })) } : null;
  });
  await shot(page, 'A-content');
  // Nút «…» của nội dung
  const more = page.locator(`${MODAL} .ant-tabs-tabpane-active button[aria-label="Thêm hành động"]`).first();
  if (await more.count()) {
    await more.click().catch(() => null);
    await page.waitForTimeout(700);
    R.A.contentMore = await page.evaluate(() => { const d = [...document.querySelectorAll('.ant-dropdown')].filter((e) => e.offsetParent !== null).pop(); return d ? d.innerText.split('\n').map((s) => s.trim()).filter(Boolean) : null; });
    await page.keyboard.press('Escape');
  }
  // Đóng khi đã nhập tiêu đề: có hỏi xác nhận / có tự lưu nháp không
  await page.locator('.ant-tabs-tab').first().click();
  await page.waitForTimeout(600);
  const tClose = `QA-AUTOTEST W2PROBE dong ${RUN}`;
  await page.locator(`${MODAL} input[id^="title"]`).fill(tClose);
  await page.locator(`${MODAL} .ant-modal-footer button, ${MODAL} button`).filter({ hasText: /^\s*Đóng\s*$/ }).last().click();
  await page.waitForTimeout(1500);
  R.A.closeDirty = { confirm: await page.evaluate(() => { const c = [...document.querySelectorAll('.ant-modal-confirm, .ant-popconfirm, .ant-modal-container')].filter((e) => e.offsetParent !== null).map((e) => e.innerText.replace(/\s+/g, ' ').slice(0, 200)); return c; }), toasts: await toasts() };
  await shot(page, 'A-close-dirty');
  await page.keyboard.press('Escape').catch(() => null);
  await page.waitForTimeout(1500);
  R.A.closeDirty.created = (await findLike(tClose)).length;

  // ── B. Form Sửa theo trạng thái (chỉ mở xem)
  const all = await api('GET', `/odata/Meetings?$select=Id,Title,Status&$orderby=CreationTime desc&$top=50`);
  const byStatus = {};
  for (const m of (all.json && all.json.value) || []) { const st = m.Status !== undefined ? m.Status : m.status; if (!byStatus[st]) byStatus[st] = m.Title || m.title; }
  R.statusSample = Object.fromEntries(Object.entries(byStatus).map(([k, v]) => [STATUS_NAME[k], v]));
  for (const [st, title] of Object.entries(byStatus)) {
    await page.goto(BASE + '/admin/meetings', { waitUntil: 'networkidle' });
    await page.waitForTimeout(2500);
    await page.locator('input[type=search]').first().fill(title.slice(0, 40));
    await page.keyboard.press('Enter');
    await page.waitForTimeout(2500);
    const row = page.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: title.slice(0, 30) }).first();
    const e = { status: STATUS_NAME[st], title: title.slice(0, 60) };
    if (!(await row.count())) { e.note = 'không thấy dòng'; R.B.push(e); continue; }
    e.rowActions = await row.locator('button').evaluateAll((bs) => bs.map((b) => (b.getAttribute('aria-label') || b.innerText.trim()) + (b.disabled ? '(dis)' : '')));
    e.checkbox = await row.locator('.ant-checkbox').count();
    e.checkboxDisabled = await row.locator('.ant-checkbox-disabled').count();
    const ed = row.locator('button[aria-label="Sửa"]').first();
    if ((await ed.count()) && !(await ed.isDisabled())) {
      await ed.click();
      await page.waitForTimeout(3500);
      e.edit = await page.evaluate(() => {
        const m = [...document.querySelectorAll('.ant-modal-container')].filter((x) => x.offsetParent !== null).pop();
        if (!m) return null;
        return {
          title: (m.querySelector('.ant-modal-title') || {}).innerText,
          footer: [...m.querySelectorAll('.ant-modal-footer button')].map((b) => b.innerText.trim() + (b.disabled ? '(dis)' : '')),
          disabledInputs: [...m.querySelectorAll('input:disabled, .ant-select-disabled input, .ant-picker-disabled input')].map((i) => (i.id || i.placeholder || '').replace(/[0-9a-f-]{20,}/g, '')).filter(Boolean),
          tabs: [...m.querySelectorAll('.ant-tabs-tab')].map((t) => t.innerText.trim() + (t.classList.contains('ant-tabs-tab-disabled') ? '(dis)' : '')),
          statusLine: (m.innerText.match(/Trạng thái\s*\n?\s*([^\n]+)/) || [])[1] || null,
        };
      });
      await shot(page, 'B-edit-' + e.status.replace(/\s+/g, '_'));
      await page.locator(`${MODAL} .ant-modal-footer button`).filter({ hasText: /^\s*Đóng\s*$/ }).first().click().catch(() => page.keyboard.press('Escape'));
      await page.waitForTimeout(1200);
    }
    // panel Quản trị: nút đầu panel
    const qt = row.locator('button[aria-label="Quản trị"]').first();
    if (await qt.count()) {
      await qt.click().catch(() => null);
      await page.waitForTimeout(2500);
      e.adminPanelButtons = await page.evaluate(() => [...document.querySelectorAll('button')].filter((b) => b.offsetParent !== null).map((b) => b.innerText.trim()).filter((t) => /Bắt đầu|Kết thúc|Duyệt|Từ chối|Hủy|Công bố|Gửi/.test(t)));
    }
    R.B.push(e);
  }

  // ── C. Probe validation (mỗi probe 1 form mới)
  const now = new Date(Date.now() + 7 * 3600 * 1000); // giờ VN
  const dd = (d) => `${String(d.getUTCDate()).padStart(2, '0')}/${String(d.getUTCMonth() + 1).padStart(2, '0')}/${d.getUTCFullYear()}`;
  const tomorrow = new Date(now.getTime() + 24 * 3600 * 1000);
  const yesterday = new Date(now.getTime() - 24 * 3600 * 1000);
  const PROBES = [
    { n: 1, note: 'chỉ Tiêu đề', set: ['title'] },
    { n: 2, note: 'Tiêu đề + Loại', set: ['title', 'type'] },
    { n: 3, note: 'Tiêu đề + Loại + Địa điểm (không ngày giờ, không Chủ trì)', set: ['title', 'type', 'location'] },
    { n: 4, note: 'đủ trừ Chủ trì', set: ['title', 'type', 'location', 'dates'] },
    { n: 5, note: 'Tiêu đề toàn khoảng trắng, đủ trường khác', set: ['spaces', 'type', 'location', 'dates', 'chair'] },
    { n: 6, note: 'Ngày kết thúc trước ngày bắt đầu', set: ['title', 'type', 'location', 'datesReverse', 'chair'] },
    { n: 7, note: 'Ngày bắt đầu là hôm qua', set: ['title', 'type', 'location', 'datesPast', 'chair'] },
    { n: 8, note: 'đủ trừ Địa điểm', set: ['title', 'type', 'dates', 'chair'] },
    { n: 9, note: 'đủ trừ Loại', set: ['title', 'location', 'dates', 'chair'] },
  ];
  for (const p of PROBES) {
    const title = `QA-AUTOTEST W2PROBE ${p.n} ${RUN}`;
    await openAdd();
    const filled = {};
    if (p.set.includes('title')) await page.locator(`${MODAL} input[id^="title"]`).fill(title);
    if (p.set.includes('spaces')) await page.locator(`${MODAL} input[id^="title"]`).fill('     ');
    if (p.set.includes('type')) await pickFirst('typeId', 'Phiên họp Thường kỳ UBND');
    if (p.set.includes('location')) await pickFirst('locationId', 'Phòng họp Hội đồng Nhân dân');
    if (p.set.includes('dates')) { filled.from = await fillPicker('from0', dd(tomorrow)); filled.fromT = await fillPicker('from-time0', '09:00'); filled.to = await fillPicker('to0', dd(tomorrow)); filled.toT = await fillPicker('to-time0', '11:00'); }
    if (p.set.includes('datesReverse')) { filled.from = await fillPicker('from0', dd(tomorrow)); filled.fromT = await fillPicker('from-time0', '11:00'); filled.to = await fillPicker('to0', dd(tomorrow)); filled.toT = await fillPicker('to-time0', '09:00'); }
    if (p.set.includes('datesPast')) { filled.from = await fillPicker('from0', dd(yesterday)); filled.fromT = await fillPicker('from-time0', '09:00'); filled.to = await fillPicker('to0', dd(tomorrow)); filled.toT = await fillPicker('to-time0', '11:00'); }
    if (p.set.includes('chair')) await pickFirst('id-meeting-chair');
    filled.after = await page.evaluate(() => ['typeId', 'locationId', 'from0', 'from-time0', 'to0', 'to-time0'].map((k) => { const i = document.querySelector(`.ant-modal-container input[id^="${k}"]`); if (!i) return k + ':?'; const s = i.closest('.ant-select'); return k + '=' + (s ? s.innerText.trim() : i.value); }));
    filled.chair = await page.locator(`${MODAL} #id-meeting-chair`).evaluate((i) => i.closest('.ant-select').innerText.trim()).catch(() => null);
    await page.locator(`${MODAL} button`).filter({ hasText: /^\s*Lưu\s*$/ }).first().click();
    await page.waitForTimeout(2500);
    const res = { n: p.n, note: p.note, filled, toasts: await toasts(), inline: await inlineErrors(), modalStillOpen: await page.locator(MODAL).count() };
    await shot(page, 'C-probe-' + p.n);
    await page.waitForTimeout(1500);
    const found = await findLike(`QA-AUTOTEST W2PROBE ${p.n} `);
    const spacesFound = p.set.includes('spaces') ? (await api('GET', `/odata/Meetings?$filter=trim(Title) eq ''&$select=Id,Title,Status`)).json : null;
    res.created = found.length;
    if (spacesFound && spacesFound.value && spacesFound.value.length) res.createdSpaces = spacesFound.value.length;
    R.probes.push(res);
  }
  // ── Dọn mọi bản ghi probe (D-01) + verify (D-02)
  const left = await findLike('QA-AUTOTEST W2PROBE');
  for (const m of left) {
    const d = await api('POST', '/api/meeting-config/deletes', [m.id]);
    R.cleanup.push({ title: m.title, status: STATUS_NAME[m.status], del: d.status });
  }
  R.cleanupVerify = (await findLike('QA-AUTOTEST W2PROBE')).length;
  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(R, null, 2), 'utf8');
  console.log(OUT, 'cleanup left =', R.cleanupVerify);
  await browser.close();
}
main().catch((e) => { console.error(String(e).slice(0, 800)); process.exit(1); });
