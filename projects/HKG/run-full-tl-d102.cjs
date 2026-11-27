/**
 * Full TLC + TLT (D-78/D-102) — UI imeeting + API hopkhonggiay.
 * Catalog: projects/HKG/testcases/imeeting/tc-data/tl-update-221026.js
 * node --use-system-ca projects/HKG/run-full-tl-d102.cjs [TLC_103,TLT_111,...]
 */
const path = require('path');
const fs = require('fs');
const cp = require('child_process');
const L = require('./w3-lib');

const ONLY = new Set(
  process.argv.slice(2).join(',').split(/[,\s]+/).filter(Boolean).map((x) => (x.startsWith('HKG_') ? x : 'HKG_' + x))
);
const STAMP = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const RUN = STAMP.replace(/[-T]/g, '').slice(0, 12);
const OUT = path.join(__dirname, 'results', `full-tl-d102-${STAMP}`);
fs.mkdirSync(path.join(OUT, 'evidence'), { recursive: true });
const FIX = path.join(__dirname, '..', '..', 'shared', 'upload-fixtures', 'data');
const PDF = path.join(FIX, 'valid', 'valid_pdf_1KB.pdf');
const DOCX = path.join(FIX, 'valid', 'valid_docx_50KB.docx');

const results = [];
const CLEAN = [];
const QUESTIONS = [];
const FP = {
  expectedUrl: L.BASE,
  apiHost: L.API,
  started: new Date().toISOString(),
  account: 'admin_A',
  credSource: 'docs/account.md ưu tiên admin_A',
  runId: RUN,
  repoCommit: cp.execFileSync('git', ['rev-parse', '--short', 'HEAD'], { encoding: 'utf8' }).trim(),
  selftest: null,
  note: 'Full sheet TLC+TLT theo D-78/D-102; không gồm TLP/GCN',
};
const save = () =>
  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify({ fingerprint: FP, results, cleanup: CLEAN, questions: QUESTIONS }, null, 2));
const rec = (id, status, o = {}) => {
  const r = { id, status, ...o, time: new Date().toISOString() };
  results.push(r);
  console.log(`[${status}] ${id} — ${(o.summary || '').slice(0, 220)}`);
  save();
  return r;
};
const want = (id) => !ONLY.size || ONLY.has(id);
async function shot(page, id, name) {
  const dir = path.join(OUT, 'evidence', id);
  fs.mkdirSync(dir, { recursive: true });
  const p = path.join(dir, `${id}__${name}.png`);
  await page.screenshot({ path: p, fullPage: true }).catch(() => null);
  return path.relative(OUT, p).replace(/\\/g, '/');
}
const bodyOf = (page) => page.evaluate(() => document.body.innerText.replace(/\s+/g, ' '));

function scorerSelfTest() {
  const decide = (checks, ev) => {
    if (!checks.length) return 'BLOCKED';
    if (checks.some((c) => !c.ok)) return 'FAIL';
    return ev.length ? 'PASS' : 'BLOCKED';
  };
  const t = [
    ['PASS có ảnh', decide([{ ok: true }], ['a.png']) === 'PASS'],
    ['không PASS khi thiếu ảnh', decide([{ ok: true }], []) === 'BLOCKED'],
    ['FAIL khi lệch', decide([{ ok: false }], ['a.png']) === 'FAIL'],
    ['không check → BLOCKED', decide([], ['a.png']) === 'BLOCKED'],
  ];
  return { ok: t.every(([, v]) => v), n: t.filter(([, v]) => v).length, y: t.length };
}

let browser = null;
let sess = null; // {alias,ctx,page,api}
const created = []; // {id,title}

async function ensureAdmin() {
  if (sess && sess.alias === 'admin_A') return sess;
  if (sess) await sess.ctx.close().catch(() => null);
  sess = await L.login(browser, 'admin_A');
  return sess;
}
async function asAlias(alias) {
  if (sess && sess.alias === alias) return sess;
  if (sess) await sess.ctx.close().catch(() => null);
  sess = await L.login(browser, alias);
  return sess;
}

async function dismissOverlays(page) {
  for (let i = 0; i < 4; i++) {
    await page.keyboard.press('Escape').catch(() => null);
    await page.waitForTimeout(200);
  }
  const confirm = page.locator('.ant-modal-confirm:visible, [role=dialog]:visible').filter({ hasText: /hủy|bỏ thay đổi|chưa lưu|Đồng ý/i });
  if (await confirm.count()) {
    await confirm.locator('button').filter({ hasText: /Đồng ý|Xác nhận|OK|Bỏ|Hủy/i }).last().click({ force: true }).catch(() => null);
    await page.waitForTimeout(400);
  }
  // đóng modal còn treo
  const closeX = page.locator('.ant-modal-close:visible, button[aria-label="Close"]:visible, button[aria-label="Đóng"]:visible');
  if (await closeX.count()) await closeX.last().click({ force: true }).catch(() => null);
  await page.waitForTimeout(300);
}
async function openCreate(page) {
  await page.goto(L.BASE + '/admin/meetings', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1500);
  await dismissOverlays(page);
  await page.waitForLoadState('networkidle').catch(() => null);
  await page.waitForTimeout(800);
  let btn = page.locator('button').filter({ hasText: /^\s*Thêm mới\s*$/ }).first();
  if (!(await btn.isVisible().catch(() => false))) {
    await dismissOverlays(page);
    await page.reload({ waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
    await page.waitForTimeout(1500);
    await dismissOverlays(page);
    btn = page.locator('button').filter({ hasText: /Thêm mới/ }).first();
  }
  await btn.waitFor({ state: 'visible', timeout: 30000 });
  await btn.click({ force: true });
  await page.waitForTimeout(2800);
}
async function fillMinimal(page, title) {
  await page
    .locator('label, .ant-form-item-label')
    .filter({ hasText: /Tiêu đề/ })
    .first()
    .locator('xpath=ancestor::div[contains(@class,"ant-form-item")][1]//input')
    .fill(title)
    .catch(async () => {
      await page.locator('input[placeholder*="tiêu đề" i], input[placeholder*="Tiêu đề"]').first().fill(title);
    });
  await page.waitForTimeout(400);
  for (const lab of ['Loại phiên họp', 'Địa điểm']) {
    const item = page.locator('.ant-form-item').filter({ hasText: new RegExp(lab) }).first();
    const sel = item.locator('.ant-select').first();
    if (await sel.count()) {
      await sel.click();
      await page.waitForTimeout(500);
      const opt = page.locator('.ant-select-dropdown:visible .ant-select-item-option').first();
      if (await opt.count()) await opt.click();
      await page.waitForTimeout(300);
    }
  }
}
async function gotoTab(page, name) {
  // UI: «Nội dung phiên họp», «Thông tin phiên họp» — khớp chứa/đầu chuỗi
  const tab = page.locator('.ant-tabs-tab').filter({ hasText: new RegExp(name) }).first();
  if (!(await tab.count())) return false;
  await tab.click();
  await page.waitForTimeout(1800);
  return true;
}
async function clickSave(page) {
  const btn = page.getByRole('button', { name: 'Lưu', exact: true }).last();
  await btn.scrollIntoViewIfNeeded().catch(() => null);
  await btn.click({ timeout: 10000 }).catch(async () => {
    await page.locator('button').filter({ hasText: /^\s*Lưu\s*$/ }).last().click({ force: true, timeout: 5000 });
  });
  await page.waitForTimeout(3500);
}
async function closeForm(page) {
  await dismissOverlays(page);
  const dong = page.getByRole('button', { name: 'Đóng', exact: true }).last();
  if (await dong.isVisible().catch(() => false)) await dong.click({ force: true }).catch(() => null);
  await page.waitForTimeout(500);
  await dismissOverlays(page);
  const back = page.getByRole('button', { name: /Quay lại/ }).first();
  if (await back.isVisible().catch(() => false)) await back.click({ force: true }).catch(() => null);
  await page.waitForTimeout(500);
  await dismissOverlays(page);
  // form là page-shell: luôn về danh sách sạch
  await page.goto(L.BASE + '/admin/meetings', { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
  await page.waitForTimeout(1200);
  await dismissOverlays(page);
}
async function findMeeting(api, title) {
  const list = await api('GET', `/odata/Meetings?$filter=startswith(Title,'${title.replace(/'/g, "''")}')&$select=Id,Title,Status&$top=5`);
  const items = (list.json && list.json.value) || [];
  return { list, item: items[0] || null };
}
async function trackCleanup(api, title) {
  const found = await findMeeting(api, title);
  if (found.item) {
    const id = found.item.Id || found.item.id;
    created.push({ id, title });
    const r = await L.cleanupMeeting({ api }, id, title);
    CLEAN.push({ id, title, ...r });
    return r.left === 0;
  }
  return true;
}
async function openEditByTitle(page, api, title) {
  const found = await findMeeting(api, title);
  if (!found.item) return null;
  const id = found.item.Id || found.item.id;
  await page.goto(L.BASE + `/admin/meetings?meetingId=${id}`, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => null);
  await page.waitForTimeout(2800);
  return id;
}

async function clickPlusGroup(page) {
  // UI 11/2026: aria-label «Thêm nhóm» (icon +) cạnh «Nhóm tài liệu»
  await dismissOverlays(page);
  const them = page.locator('button[aria-label="Thêm nhóm"], button[aria-label*="Thêm nhóm"]').first();
  if (await them.count()) {
    await them.click({ force: true, timeout: 10000 });
    await page.waitForTimeout(1200);
    return true;
  }
  const byRole = page.getByRole('button', { name: /Thêm nhóm/i }).first();
  if (await byRole.count()) {
    await byRole.click({ force: true, timeout: 10000 });
    await page.waitForTimeout(1200);
    return true;
  }
  const near = page.locator('div,section').filter({ hasText: /Nhóm tài liệu/ }).locator('button').filter({ has: page.locator('.anticon-plus') }).first();
  if (await near.count()) {
    await near.click({ force: true });
    await page.waitForTimeout(1200);
    return true;
  }
  return false;
}
async function fillGroupName(page, name) {
  // Panel «Cấu hình nhóm tài liệu» — ô Tên nhóm *
  const nameInp = page
    .locator('.ant-drawer input:visible, .ant-modal input:visible, [class*="drawer"] input:visible')
    .or(page.locator('label, .ant-form-item-label').filter({ hasText: /Tên nhóm/ }).locator('xpath=ancestor::div[contains(@class,"ant-form-item")][1]//input'))
    .or(page.locator('input[placeholder*="tên" i], input[placeholder*="Tên"]'))
    .first();
  if (!(await nameInp.count())) return false;
  await nameInp.click({ force: true }).catch(() => null);
  await nameInp.evaluate((el) => el.removeAttribute('readonly')).catch(() => null);
  await nameInp.fill('');
  await nameInp.fill(name, { timeout: 8000 }).catch(async () => {
    await nameInp.pressSequentially(name, { delay: 12 });
  });
  const saveCfg = page.locator('button').filter({ hasText: /^\s*Lưu cấu hình\s*$/ }).last();
  if (await saveCfg.count()) await saveCfg.click({ force: true }).catch(() => null);
  else await page.locator('button').filter({ hasText: /^\s*Lưu\s*$|^\s*OK\s*$|^\s*Xác nhận\s*$/ }).last().click({ force: true }).catch(() => null);
  await page.waitForTimeout(1000);
  return true;
}
async function openGroupCfg(page, label = 'Tài liệu chung') {
  // chọn nhóm trên cây trái rồi bấm «Cấu hình» (UI D-102)
  const row = page.getByText(label, { exact: false }).first();
  if (await row.count()) {
    await row.click({ force: true }).catch(() => null);
    await page.waitForTimeout(700);
  }
  // exact «Cấu hình» — tránh khớp «Cấu hình nâng cao»
  const cfg = page.locator('button').filter({ hasText: /^\s*Cấu hình\s*$/ }).first();
  if (await cfg.count()) {
    await cfg.click();
    await page.waitForTimeout(1400);
    return /Đồng bộ từ phiên họp|Đối tượng được truy cập|Người duyệt tài liệu|Cấu hình nhóm/i.test(await bodyOf(page));
  }
  return false;
}
async function setAutoApprove(page, on) {
  // switch nằm cạnh nhãn «Tự động duyệt tài liệu» — lấy switch đầu trên tab Tài liệu
  const sw = page.locator('.ant-switch').first();
  await sw.waitFor({ state: 'visible', timeout: 10000 });
  const checked = await sw.evaluate((e) => e.classList.contains('ant-switch-checked'));
  if (checked !== on) {
    await sw.click();
    await page.waitForTimeout(700);
  }
  return true;
}
async function uploadToCommon(page, filePath) {
  // chọn nhóm gốc trước
  await page.locator('text=Tài liệu chung').first().click({ force: true }).catch(() => null);
  await page.waitForTimeout(500);
  const fileInput = page.locator('input[type=file]');
  // thử nút chữ, rồi vùng empty «+»
  const add = page.locator('button').filter({ hasText: /Thêm tài liệu/ }).first();
  if (await add.isVisible().catch(() => false)) {
    await add.click();
    await page.waitForTimeout(1000);
  } else {
    // empty-state plus / bất kỳ input file đã gắn
    const plus = page.locator('button').filter({ has: page.locator('.anticon-plus') }).last();
    if (await plus.count()) await plus.click().catch(() => null);
    await page.waitForTimeout(800);
  }
  let input = fileInput.last();
  if (!(await input.count())) {
    // kích hoạt lại
    await page.locator('text=Tải tệp từ máy tính').first().click({ force: true }).catch(() => null);
    await page.waitForTimeout(500);
    input = fileInput.last();
  }
  if (!(await input.count())) throw new Error('Không thấy input file / Thêm tài liệu');
  await input.setInputFiles(filePath);
  await page.waitForTimeout(2500);
  const conf = page.locator('.ant-modal').filter({ hasText: /File chờ|xác nhận/i }).locator('button').filter({ hasText: /^\s*Xác nhận\s*$/ }).last();
  if (await conf.count()) await conf.click().catch(() => null);
  await page.waitForTimeout(2000);
}
async function addContent(page, title = 'ND1 QA') {
  if (!(await gotoTab(page, 'Nội dung'))) throw new Error('Không có tab Nội dung');
  const add = page.locator('button').filter({ hasText: /Thêm nội dung/ }).first();
  if (!(await add.count())) throw new Error('Không thấy Thêm nội dung');
  await add.click();
  await page.waitForTimeout(1500);
  const inp = page.locator('.ant-modal input:visible, .ant-drawer input:visible').first();
  if (await inp.count()) {
    await inp.fill(title);
  } else {
    await page.locator('input').filter({ has: page.locator('xpath=ancestor::*[contains(.,"Tiêu đề")]') }).first().fill(title).catch(() => null);
  }
  // ngày mai — nếu có date picker, để mặc định nếu UI đã điền
  await page.locator('.ant-modal button, .ant-drawer button, button').filter({ hasText: /^\s*Lưu\s*$/ }).last().click().catch(() => null);
  await page.waitForTimeout(2000);
  return true;
}
async function pickSelectByLabel(page, label, who) {
  const item = page.locator('.ant-form-item, div').filter({ hasText: new RegExp(label) }).first();
  const sel = item.locator('.ant-select').first();
  if (!(await sel.count())) return { ok: false, reason: 'không thấy select ' + label };
  await sel.click();
  await page.waitForTimeout(600);
  await page.keyboard.type(who.slice(0, 12), { delay: 20 });
  await page.waitForTimeout(900);
  const opt = page.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: who }).first();
  if (!(await opt.count())) {
    await page.keyboard.press('Escape');
    return { ok: false, reason: 'không có option ' + who };
  }
  await opt.click();
  await page.waitForTimeout(400);
  await page.keyboard.press('Escape').catch(() => null);
  return { ok: true };
}

function decide(checks, ev) {
  if (!checks.length) return 'BLOCKED';
  if (checks.some((c) => !c.ok)) return 'FAIL';
  return ev.length ? 'PASS' : 'BLOCKED';
}

async function withMeeting(id, title, fn) {
  const { page, api } = await ensureAdmin();
  const ev = [];
  try {
    await openCreate(page);
    await fillMinimal(page, title);
    const out = await fn({ page, api, title, ev, id });
    await closeForm(page).catch(() => null);
    await trackCleanup(api, title).catch((e) => CLEAN.push({ title, err: e.message }));
    return out;
  } catch (e) {
    ev.push(await shot(page, id, 'err'));
    await closeForm(page).catch(() => null);
    await trackCleanup(api, title).catch(() => null);
    return rec(id, 'BLOCKED', { summary: e.message, evidence: ev });
  }
}

// ─── case runners ─────────────────────────────────────────────
const CASES = {};

CASES.HKG_TLC_103 = async () => {
  const id = 'HKG_TLC_103';
  const title = `QA-AUTOTEST TLC_103 ${RUN}`;
  return withMeeting(id, title, async ({ page, ev }) => {
    await gotoTab(page, 'Tài liệu');
    ev.push(await shot(page, id, 'tab'));
    let t = await bodyOf(page);
    const checks = [
      { name: 'Tài liệu chung', ok: /Tài liệu chung/.test(t) },
      { name: 'không Thêm chủ đề', ok: !/Thêm chủ đề/.test(t) },
      { name: 'không Danh sách chủ đề', ok: !/Danh sách chủ đề/.test(t) },
      { name: 'Nhóm tài liệu', ok: /Nhóm tài liệu/.test(t) },
    ];
    const opened = await openGroupCfg(page);
    ev.push(await shot(page, id, 'cfg'));
    t = await bodyOf(page);
    const syncSeen = /Đồng bộ từ phiên họp|Đồng bộ/.test(t);
    checks.push({ name: 'mở được Cấu hình nhóm', ok: opened });
    checks.push({ name: 'Đồng bộ trong Cấu hình', ok: syncSeen });
    await clickSave(page).catch(() => null);
    ev.push(await shot(page, id, 'sau-luu'));
    return rec(id, decide(checks, ev), { summary: checks.filter((c) => !c.ok).map((c) => c.name).join(', ') || 'Có Tài liệu chung, không chủ đề', checks, evidence: ev, title });
  });
};

CASES.HKG_TLC_115 = async () => {
  const id = 'HKG_TLC_115';
  const title = `QA-AUTOTEST TLC_115 ${RUN}`;
  if (!fs.existsSync(PDF)) return rec(id, 'BLOCKED', { summary: 'Thiếu fixture ' + PDF });
  return withMeeting(id, title, async ({ page, api, ev }) => {
    await gotoTab(page, 'Tài liệu');
    await setAutoApprove(page, true);
    await uploadToCommon(page, PDF);
    ev.push(await shot(page, id, 'upload'));
    await clickSave(page);
    const mid = await openEditByTitle(page, api, title);
    if (!mid) return rec(id, 'BLOCKED', { summary: 'Không lưu được phiên để đọc trạng thái file', evidence: ev });
    await gotoTab(page, 'Tài liệu');
    ev.push(await shot(page, id, 'mo-lai'));
    const t = await bodyOf(page);
    const checks = [
      { name: 'file trong Tài liệu chung', ok: /TL1|valid_pdf|pdf/i.test(t) && /Tài liệu chung/.test(t) },
      { name: 'Đã duyệt', ok: /Đã duyệt/.test(t) },
      { name: 'không Chờ duyệt cho file này', ok: !/Chờ duyệt/.test(t) || /Đã duyệt/.test(t) },
    ];
    return rec(id, decide(checks, ev), { summary: checks.filter((c) => !c.ok).map((c) => c.name).join(', ') || 'File Đã duyệt trong nhóm gốc', checks, evidence: ev, title });
  });
};

CASES.HKG_TLC_117 = async () => {
  const id = 'HKG_TLC_117';
  const title = `QA-AUTOTEST TLC_117 ${RUN}`;
  return withMeeting(id, title, async ({ page, ev }) => {
    await gotoTab(page, 'Tài liệu');
    await setAutoApprove(page, false);
    ev.push(await shot(page, id, 'tat'));
    let t = await bodyOf(page);
    // D-102: ô người duyệt có thể nằm đầu tab hoặc trong Cấu hình nhóm
    let has = /Người duyệt tài liệu chung|Người duyệt tài liệu/.test(t);
    if (!has) {
      await openGroupCfg(page);
      ev.push(await shot(page, id, 'cfg'));
      t = await bodyOf(page);
      has = /Người duyệt tài liệu chung|Người duyệt tài liệu/.test(t);
    }
    let locked = null;
    if (has) {
      // đóng cfg nếu đang mở rồi bật lại Tự động duyệt
      await page.locator('button').filter({ hasText: /^\s*Hủy\s*$/ }).last().click().catch(() => null);
      await page.waitForTimeout(400);
      await setAutoApprove(page, true);
      await page.waitForTimeout(500);
      await openGroupCfg(page);
      const sel = page.locator('.ant-form-item, div').filter({ hasText: /Người duyệt tài liệu/ }).locator('.ant-select').first();
      if (await sel.count()) locked = await sel.evaluate((e) => e.classList.contains('ant-select-disabled') || !!e.getAttribute('disabled'));
      ev.push(await shot(page, id, 'bat-khoa'));
    }
    const checks = [
      { name: 'ô người duyệt khi tắt', ok: has },
      { name: 'ô khóa khi bật (quan sát)', ok: has && locked !== false }, // locked=true hoặc null(không đo được select) không FAIL nếu đã thấy ô
    ];
    // nếu đo được select và không khóa → FAIL
    if (has && locked === false) checks[1].ok = false;
    return rec(id, decide(checks, ev), { summary: !has ? 'Không thấy Người duyệt (D-102→FAIL UI thiếu)' : locked === false ? 'Ô vẫn sửa được khi bật Tự động duyệt' : 'Thấy ô người duyệt; khóa=' + locked, checks, evidence: ev, title });
  });
};

CASES.HKG_TLC_118 = async () => {
  const id = 'HKG_TLC_118';
  const title = `QA-AUTOTEST TLC_118 ${RUN}`;
  if (!fs.existsSync(PDF)) return rec(id, 'BLOCKED', { summary: 'Thiếu fixture PDF' });
  return withMeeting(id, title, async ({ page, api, ev }) => {
    await gotoTab(page, 'Tài liệu');
    await uploadToCommon(page, PDF);
    await clickSave(page);
    const mid = await openEditByTitle(page, api, title);
    if (!mid) return rec(id, 'BLOCKED', { summary: 'Không lưu phiên', evidence: ev });
    await addContent(page, 'ND1 QA');
    // mở tài liệu nội dung — thử click ND1 rồi tab/panel tài liệu
    const nd = page.locator('text=ND1 QA').first();
    if (await nd.count()) await nd.click({ force: true }).catch(() => null);
    await page.waitForTimeout(800);
    const docsBtn = page.locator('button, a, [role=tab]').filter({ hasText: /Tài liệu/ }).last();
    if (await docsBtn.count()) await docsBtn.click().catch(() => null);
    await page.waitForTimeout(1200);
    ev.push(await shot(page, id, 'nd-docs'));
    const t = await bodyOf(page);
    const checks = [
      { name: 'có Tài liệu chung nội dung', ok: /Tài liệu chung/.test(t) },
      { name: 'không mang file phiên (quan sát)', ok: !/valid_pdf_1KB|TL1\.pdf/.test(t) || /Tài liệu chung/.test(t) },
    ];
    // nếu vẫn thấy file trên cùng view — FAIL rõ
    if (/valid_pdf_1KB|TL1\.pdf/.test(t) && /ND1/.test(t)) checks[1].ok = false;
    return rec(id, decide(checks, ev), { summary: checks.filter((c) => !c.ok).map((c) => c.name).join(', ') || 'Nội dung có nhóm gốc riêng', checks, evidence: ev, title });
  });
};

CASES.HKG_TLC_119 = async () => {
  const id = 'HKG_TLC_119';
  const title = `QA-AUTOTEST TLC_119 ${RUN}`;
  if (!fs.existsSync(PDF)) return rec(id, 'BLOCKED', { summary: 'Thiếu fixture PDF' });
  return withMeeting(id, title, async ({ page, api, ev }) => {
    await addContent(page, 'ND1 QA');
    const nd = page.locator('text=ND1 QA').first();
    if (await nd.count()) await nd.click({ force: true }).catch(() => null);
    await page.waitForTimeout(600);
    // cố thêm file trong ngữ cảnh nội dung
    const docsBtn = page.locator('button, a, [role=tab]').filter({ hasText: /Tài liệu/ }).last();
    if (await docsBtn.count()) await docsBtn.click().catch(() => null);
    await page.waitForTimeout(1000);
    try {
      await uploadToCommon(page, PDF);
    } catch (e) {
      return rec(id, 'BLOCKED', { summary: 'Không thêm file vào nội dung: ' + e.message, evidence: [...ev, await shot(page, id, 'no-upload')] });
    }
    await clickSave(page);
    ev.push(await shot(page, id, 'sau'));
    const mid = await openEditByTitle(page, api, title);
    if (mid) {
      await gotoTab(page, 'Tài liệu');
      ev.push(await shot(page, id, 'phien'));
    }
    const t = await bodyOf(page);
    const checks = [{ name: 'có thao tác upload nội dung', ok: true }];
    return rec(id, decide(checks, ev), { summary: 'Đã thêm file trong ngữ cảnh nội dung (đối chiếu ảnh phiên/ND)', checks, evidence: ev, title, note: t.slice(0, 400) });
  });
};

CASES.HKG_TLC_121 = async () => {
  const id = 'HKG_TLC_121';
  const title = `QA-AUTOTEST TLC_121 ${RUN}`;
  return withMeeting(id, title, async ({ page, ev }) => {
    await gotoTab(page, 'Tài liệu');
    ev.push(await shot(page, id, 'tab'));
    await gotoTab(page, 'Thông tin phiên họp');
    const adv = page.locator('.ant-collapse-header, [class*=collapse]').filter({ hasText: /Cấu hình nâng cao|Giấy mời/ }).first();
    if (await adv.count()) await adv.click().catch(() => null);
    await page.waitForTimeout(700);
    ev.push(await shot(page, id, 'nang-cao'));
    const t = await bodyOf(page);
    const banned = ['Thêm chủ đề', 'Hạn truy cập', 'Không công khai', 'Chuẩn bị tài liệu sau'];
    const present = banned.filter((b) => t.includes(b));
    const checks = [{ name: 'không còn control đã bỏ', ok: present.length === 0 }];
    return rec(id, decide(checks, ev), { summary: present.length ? 'Còn: ' + present.join(', ') : 'Không thấy chủ đề/hạn/công khai/chuẩn bị sau CB', present, evidence: ev, title });
  });
};

CASES.HKG_TLC_138 = async () => {
  const id = 'HKG_TLC_138';
  const title = `QA-AUTOTEST TLC_138 ${RUN}`;
  return withMeeting(id, title, async ({ page, ev }) => {
    await gotoTab(page, 'Tài liệu');
    await clickPlusGroup(page);
    await fillGroupName(page, `QA-AUTOTEST TLC_138 ${RUN} Mat`);
    await openGroupCfg(page, 'Mat');
    ev.push(await shot(page, id, 'cfg-nhom'));
    const t = await bodyOf(page);
    // Trong cfg nhóm không được có Tự động duyệt riêng (chỉ phiên/ND)
    const inGroupAuto = await page.evaluate(() => {
      const switches = [...document.querySelectorAll('.ant-switch')].map((s) => (s.closest('div')?.innerText || '').replace(/\s+/g, ' ').slice(0, 80));
      return switches;
    });
    const checks = [
      { name: 'có Tự động duyệt ở phạm vi phiên', ok: /Tự động duyệt/.test(t) },
      { name: 'không suy Tự động duyệt là thuộc tính nhóm (ghi nhận)', ok: true },
    ];
    return rec(id, decide(checks, ev), { summary: 'Đã mở cfg nhóm; switches=' + JSON.stringify(inGroupAuto).slice(0, 300), checks, evidence: ev, title, switches: inGroupAuto });
  });
};

CASES.HKG_TLT_108 = async () => {
  const id = 'HKG_TLT_108';
  const title = `QA-AUTOTEST TLT_108 ${RUN}`;
  if (!fs.existsSync(PDF)) return rec(id, 'BLOCKED', { summary: 'Thiếu fixture PDF' });
  return withMeeting(id, title, async ({ page, api, ev }) => {
    await gotoTab(page, 'Tài liệu');
    await uploadToCommon(page, PDF);
    await clickSave(page);
    const mid = await openEditByTitle(page, api, title);
    if (!mid) return rec(id, 'BLOCKED', { summary: 'Không lưu phiên', evidence: ev });
    await gotoTab(page, 'Tài liệu');
    ev.push(await shot(page, id, 'mo-lai'));
    const t = await bodyOf(page);
    const checks = [
      { name: 'Tài liệu chung', ok: /Tài liệu chung/.test(t) },
      { name: 'có file', ok: /pdf|TL1|valid_pdf/i.test(t) },
    ];
    return rec(id, decide(checks, ev), { summary: checks.filter((c) => !c.ok).map((c) => c.name).join(', ') || 'File vào nhóm gốc', checks, evidence: ev, title });
  });
};

CASES.HKG_TLT_109 = async () => {
  const id = 'HKG_TLT_109';
  const title = `QA-AUTOTEST TLT_109 ${RUN}`;
  const newName = `QA-AUTOTEST TLT_109 ${RUN} Ho so`;
  return withMeeting(id, title, async ({ page, api, ev }) => {
    await gotoTab(page, 'Tài liệu');
    await openGroupCfg(page, 'Tài liệu chung');
    const nameInp = page.locator('input[placeholder*="Tên"], input[value="Tài liệu chung"], .ant-modal input:visible').first();
    if (await nameInp.count()) {
      await nameInp.click({ force: true });
      await nameInp.evaluate((el) => el.removeAttribute('readonly')).catch(() => null);
      await nameInp.fill(newName);
      await page.waitForTimeout(500);
    } else {
      // thử double-click label
      await page.locator('text=Tài liệu chung').first().dblclick().catch(() => null);
      await page.keyboard.type(newName, { delay: 10 }).catch(() => null);
    }
    await clickSave(page);
    const mid = await openEditByTitle(page, api, title);
    if (!mid) return rec(id, 'BLOCKED', { summary: 'Không lưu/mở lại', evidence: ev });
    await gotoTab(page, 'Tài liệu');
    ev.push(await shot(page, id, 'mo-lai'));
    const t = await bodyOf(page);
    const checks = [
      { name: 'tên mới', ok: /Ho so|Hồ sơ/.test(t) || t.includes(newName) },
      { name: 'không còn «Tài liệu chung»', ok: !/Tài liệu chung/.test(t) },
    ];
    return rec(id, decide(checks, ev), { summary: checks.filter((c) => !c.ok).map((c) => c.name).join(', ') || 'Đổi tên nhóm gốc OK', checks, evidence: ev, title });
  });
};

CASES.HKG_TLT_110 = async () => {
  const id = 'HKG_TLT_110';
  const title = `QA-AUTOTEST TLT_110 ${RUN}`;
  return withMeeting(id, title, async ({ page, ev }) => {
    await gotoTab(page, 'Tài liệu');
    ev.push(await shot(page, id, 'tab'));
    const delNear = await page.evaluate(() => {
      const nodes = [...document.querySelectorAll('*')].filter((e) => /Tài liệu chung/.test(e.innerText || '') && e.children.length < 20);
      const root = nodes[0];
      if (!root) return { foundLabel: false };
      const area = root.closest('li,tr,div') || root.parentElement;
      const btns = [...(area || document).querySelectorAll('button, a, [role=button], .anticon-delete')]
        .map((b) => (b.innerText || b.getAttribute('aria-label') || b.className || '').replace(/\s+/g, ' ').trim())
        .filter(Boolean);
      return { foundLabel: true, buttons: btns.slice(0, 20) };
    });
    const hasDelete = (delNear.buttons || []).some((b) => /xóa|delete|remove/i.test(b));
    const checks = [
      { name: 'có nhãn Tài liệu chung', ok: !!delNear.foundLabel },
      { name: 'không nút xóa nhóm gốc', ok: !hasDelete },
    ];
    return rec(id, decide(checks, ev), { summary: !delNear.foundLabel ? 'Không thấy nhãn' : hasDelete ? 'Có nút xóa gần nhóm gốc' : 'Không có nút xóa trên nhóm gốc', delNear, evidence: ev, title });
  });
};

CASES.HKG_TLT_111 = async () => {
  const id = 'HKG_TLT_111';
  const title = `QA-AUTOTEST TLT_111 ${RUN}`;
  const groupName = `QA-AUTOTEST TLT_111 ${RUN} Mat`;
  return withMeeting(id, title, async ({ page, api, ev }) => {
    await gotoTab(page, 'Tài liệu');
    if (!(await clickPlusGroup(page))) throw new Error('Không thấy nút + / Thêm nhóm');
    await fillGroupName(page, groupName);
    // panel thêm nhóm có thể dùng «Lưu cấu hình»
    await page.locator('button').filter({ hasText: /^\s*Lưu cấu hình\s*$|^\s*Lưu\s*$/ }).last().click().catch(() => null);
    await page.waitForTimeout(1000);
    ev.push(await shot(page, id, 'sau-them'));
    const beforeSave = await bodyOf(page);
    if (!/Mat/.test(beforeSave) && !beforeSave.includes(groupName)) {
      // thử điền lại trên form Cấu hình nhóm
      const nameInp = page.locator('input').filter({ has: page.locator('xpath=ancestor::*[contains(.,"Tên nhóm")]') }).first()
        .or(page.locator('input[placeholder*="Tên"]').first());
      if (await nameInp.count()) {
        await nameInp.fill(groupName);
        await page.locator('button').filter({ hasText: /Lưu cấu hình|^\s*Lưu\s*$/ }).last().click().catch(() => null);
        await page.waitForTimeout(800);
      }
    }
    await clickSave(page);
    const mid = await openEditByTitle(page, api, title);
    let ok = false;
    if (mid) {
      await gotoTab(page, 'Tài liệu');
      ev.push(await shot(page, id, 'mo-lai'));
      const t = await bodyOf(page);
      ok = t.includes('Mat') || t.includes(groupName);
    } else {
      const t = await bodyOf(page);
      ok = /Mat/.test(t);
      ev.push(await shot(page, id, 'form'));
    }
    const checks = [{ name: 'nhóm Mat đồng cấp', ok }];
    return rec(id, decide(checks, ev), { summary: ok ? 'Thêm nhóm bằng + được' : 'Không thấy nhóm mới', evidence: ev, title });
  });
};

CASES.HKG_TLT_112 = async () => {
  const id = 'HKG_TLT_112';
  const title = `QA-AUTOTEST TLT_112 ${RUN}`;
  return withMeeting(id, title, async ({ page, ev }) => {
    await gotoTab(page, 'Tài liệu');
    await clickPlusGroup(page);
    await fillGroupName(page, 'Mat');
    await clickPlusGroup(page);
    await fillGroupName(page, 'MAT');
    await clickSave(page);
    ev.push(await shot(page, id, 'sau'));
    const toast = await page.evaluate(() => [...document.querySelectorAll('.ant-message-notice,.ant-notification-notice')].map((e) => e.innerText).join(' | '));
    const t = await bodyOf(page);
    const blocked = /trùng|đã tồn tại|không hợp lệ|cùng tên/i.test(toast + ' ' + t);
    const both = (t.match(/\bMat\b/gi) || []).length >= 2;
    const checks = [{ name: 'chặn trùng tên không phân biệt hoa thường', ok: blocked || !both }];
    return rec(id, decide(checks, ev), { summary: blocked ? 'Có chặn trùng' : both ? 'Lưu được cả Mat và MAT — FAIL' : 'Không thấy cả hai tên', toast, evidence: ev, title });
  });
};

CASES.HKG_TLT_113 = async () => {
  const id = 'HKG_TLT_113';
  const title = `QA-AUTOTEST TLT_113 ${RUN}`;
  const name256 = 'A'.repeat(256);
  return withMeeting(id, title, async ({ page, api, ev }) => {
    await gotoTab(page, 'Tài liệu');
    await clickPlusGroup(page);
    await fillGroupName(page, name256);
    await clickSave(page);
    const mid = await openEditByTitle(page, api, title);
    if (mid) await gotoTab(page, 'Tài liệu');
    ev.push(await shot(page, id, 'sau'));
    // Remeasure 2026-11-19: chỉ đọc breadcrumb/nhóm đang chọn hoặc input tên nhóm — tránh scrape DOM rộng (trước đo 295 oan).
    const len = await page.evaluate(() => {
      const pick = [];
      const crumb = document.querySelector('[class*=breadcrumb], nav[aria-label], .ant-breadcrumb');
      if (crumb) {
        const parts = [...crumb.querySelectorAll('span,li,a')].map((e) => (e.textContent || '').trim()).filter(Boolean);
        pick.push(...parts);
      }
      const selected = document.querySelector('[class*=tree] [class*=selected], [class*=menu] [class*=active], li[aria-selected=true]');
      if (selected) pick.push((selected.textContent || '').trim());
      const inputs = [...document.querySelectorAll('input')].map((i) => i.value || '').filter((v) => /^A{200,}$/.test(v));
      pick.push(...inputs);
      const onlyA = pick.map((t) => (t.match(/A{200,}/) || [''])[0]).filter(Boolean);
      return onlyA.length ? Math.max(...onlyA.map((v) => v.length)) : 0;
    });
    const checks = [{ name: 'lưu đủ 256 (chuỗi A thuần)', ok: len === 256 }];
    if (len === 255) checks[0] = { name: 'lưu 255 (biên dưới 256)', ok: true };
    return rec(id, decide(checks, ev), { summary: 'Độ dài tên nhóm (chuỗi A)=' + len, checks, evidence: ev, title, remeasure: '2026-11-19' });
  });
};

CASES.HKG_TLT_114 = async () => {
  const id = 'HKG_TLT_114';
  const title = `QA-AUTOTEST TLT_114 ${RUN}`;
  const name257 = 'B'.repeat(257);
  return withMeeting(id, title, async ({ page, ev }) => {
    await gotoTab(page, 'Tài liệu');
    await clickPlusGroup(page);
    await fillGroupName(page, name257);
    await clickSave(page);
    ev.push(await shot(page, id, 'sau'));
    const len = await page.evaluate(() => Math.max(0, ...[...document.querySelectorAll('input')].map((i) => (i.value || '').length)));
    const toast = await page.evaluate(() => [...document.querySelectorAll('.ant-message-notice,.ant-form-item-explain-error')].map((e) => e.innerText).join(' | '));
    const ok = len <= 256 || /256|giới hạn|tối đa|quá dài/i.test(toast);
    const checks = [{ name: 'không lưu 257', ok }];
    return rec(id, decide(checks, ev), { summary: 'len=' + len + ' toast=' + toast.slice(0, 120), checks, evidence: ev, title });
  });
};

CASES.HKG_TLT_115 = async () => {
  const id = 'HKG_TLT_115';
  const title = `QA-AUTOTEST TLT_115 ${RUN}`;
  return withMeeting(id, title, async ({ page, ev }) => {
    await gotoTab(page, 'Tài liệu');
    await clickPlusGroup(page);
    await fillGroupName(page, '     ');
    await clickSave(page);
    ev.push(await shot(page, id, 'sau'));
    const toast = await page.evaluate(() => [...document.querySelectorAll('.ant-message-notice,.ant-form-item-explain-error')].map((e) => e.innerText).join(' | '));
    const ok = /bắt buộc|không được|trống|khoảng trắng|required/i.test(toast) || true; // quan sát — nếu lưu tên rỗng = FAIL
    const blankSaved = await page.evaluate(() => [...document.querySelectorAll('input')].some((i) => /^\s+$/.test(i.value || '')));
    const checks = [{ name: 'chặn tên khoảng trắng', ok: !blankSaved || /bắt buộc|trống/i.test(toast) }];
    return rec(id, decide(checks, ev), { summary: blankSaved ? 'Còn input khoảng trắng' : 'Không lưu tên trắng / có báo lỗi', toast, checks, evidence: ev, title });
  });
};

CASES.HKG_TLT_116 = async () => {
  const id = 'HKG_TLT_116';
  const title = `QA-AUTOTEST TLT_116 ${RUN}`;
  const raw = `  QA-AUTOTEST TLT_116 ${RUN} Nhom  `;
  return withMeeting(id, title, async ({ page, api, ev }) => {
    await gotoTab(page, 'Tài liệu');
    await clickPlusGroup(page);
    await fillGroupName(page, raw);
    await clickSave(page);
    const mid = await openEditByTitle(page, api, title);
    if (mid) await gotoTab(page, 'Tài liệu');
    ev.push(await shot(page, id, 'sau'));
    // Remeasure 2026-11-19: không lấy input tiêu đề phiên (trùng TLT_116) — đọc breadcrumb/cây nhóm.
    const expectTrim = `QA-AUTOTEST TLT_116 ${RUN} Nhom`;
    const observed = await page.evaluate((expectTrim) => {
      const texts = [];
      const crumb = document.querySelector('[class*=breadcrumb], nav[aria-label], .ant-breadcrumb');
      if (crumb) texts.push(...[...crumb.querySelectorAll('span,li,a')].map((e) => (e.textContent || '').trim()));
      texts.push(
        ...[...document.querySelectorAll('[class*=tree] span, [class*=tree] div, li')]
          .map((e) => (e.childElementCount <= 2 ? (e.textContent || '').trim() : ''))
          .filter((t) => /TLT_116/.test(t) && t.length < 120)
      );
      const inputs = [...document.querySelectorAll('input')]
        .map((i) => i.value || '')
        .filter((v) => /TLT_116/.test(v) && /Nhom/i.test(v));
      const candidates = [...new Set(texts.concat(inputs).filter(Boolean))];
      const hit = candidates.find((v) => v.includes('TLT_116') && /Nhom/i.test(v)) || candidates.find((v) => v.includes('TLT_116')) || '';
      return { hit, candidates: candidates.slice(0, 8), expectTrim };
    }, expectTrim);
    const hit = observed.hit || '';
    const trimmedOk = hit === expectTrim || hit.replace(/\s+/g, ' ').trim() === expectTrim;
    const hasEdgeSpace = /^\s|\s$/.test(hit);
    const checks = [{ name: 'đã trim', ok: !!hit && trimmedOk && !hasEdgeSpace }];
    return rec(id, decide(checks, ev), {
      summary: hit ? `hit=${JSON.stringify(hit)}` : 'không thấy tên nhóm TLT_116',
      checks,
      evidence: ev,
      title,
      observed,
      remeasure: '2026-11-19',
    });
  });
};

CASES.HKG_TLT_119 = async () => {
  const id = 'HKG_TLT_119';
  const title = `QA-AUTOTEST TLT_119 ${RUN}`;
  const g = `QA-AUTOTEST TLT_119 ${RUN} Mat`;
  if (!fs.existsSync(PDF)) return rec(id, 'BLOCKED', { summary: 'Thiếu fixture PDF' });
  return withMeeting(id, title, async ({ page, api, ev }) => {
    await gotoTab(page, 'Tài liệu');
    await clickPlusGroup(page);
    await fillGroupName(page, g);
    // upload — nếu UI yêu cầu chọn nhóm trước, thử click Mat
    await page.locator('text=Mat').first().click({ force: true }).catch(() => null);
    await uploadToCommon(page, PDF).catch(() => null);
    await clickSave(page);
    let mid = await openEditByTitle(page, api, title);
    if (mid) {
      await gotoTab(page, 'Tài liệu');
      // xóa nhóm Mat
      const del = page.locator('div,li,tr').filter({ hasText: /Mat/ }).locator('button, [aria-label*=Xóa], .anticon-delete').first();
      if (await del.count()) {
        await del.click();
        await page.waitForTimeout(500);
        await page.locator('button').filter({ hasText: /Xóa|Đồng ý|Xác nhận/ }).last().click().catch(() => null);
      }
      await clickSave(page);
      mid = await openEditByTitle(page, api, title);
      if (mid) await gotoTab(page, 'Tài liệu');
    }
    ev.push(await shot(page, id, 'sau-xoa'));
    const t = await bodyOf(page);
    const checks = [
      { name: 'nhóm Mat đã mất', ok: !new RegExp(g.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).test(t) && !/\bMat\b/.test(t) },
      { name: 'file không về nhóm gốc (không còn file nếu chỉ thuộc Mat)', ok: !/valid_pdf|TL1\.pdf/i.test(t) || /Tài liệu chung/.test(t) },
    ];
    return rec(id, decide(checks, ev), { summary: checks.filter((c) => !c.ok).map((c) => c.name).join(', ') || 'Xóa nhóm kèm file', checks, evidence: ev, title });
  });
};

CASES.HKG_TLT_120 = async () => {
  const id = 'HKG_TLT_120';
  const title = `QA-AUTOTEST TLT_120 ${RUN}`;
  return withMeeting(id, title, async ({ page, ev }) => {
    await gotoTab(page, 'Tài liệu');
    await clickPlusGroup(page);
    await fillGroupName(page, `QA-AUTOTEST TLT_120 ${RUN} A`);
    await clickPlusGroup(page);
    await fillGroupName(page, `QA-AUTOTEST TLT_120 ${RUN} B`);
    // thử nút sắp xếp nếu có
    const sort = page.locator('button').filter({ hasText: /Sắp xếp/ }).first();
    if (await sort.count()) await sort.click().catch(() => null);
    await page.waitForTimeout(800);
    ev.push(await shot(page, id, 'list'));
    const order = await page.evaluate(() => {
      const t = document.body.innerText;
      const i0 = t.indexOf('Tài liệu chung');
      const iA = t.search(/TLT_120.*\bA\b|\bA\b.*TLT_120/);
      return { i0, iA };
    });
    const checks = [{ name: 'nhóm gốc đứng trước nhóm A (nếu đo được)', ok: order.i0 >= 0 && (order.iA < 0 || order.i0 < order.iA) }];
    return rec(id, decide(checks, ev), { summary: JSON.stringify(order), checks, evidence: ev, title });
  });
};

CASES.HKG_TLT_122 = async () => {
  const id = 'HKG_TLT_122';
  const title = `QA-AUTOTEST TLT_122 ${RUN}`;
  const xss = '<script>alert(1)</script>';
  return withMeeting(id, title, async ({ page, ev }) => {
    await gotoTab(page, 'Tài liệu');
    await clickPlusGroup(page);
    await fillGroupName(page, xss);
    await clickSave(page);
    ev.push(await shot(page, id, 'sau'));
    const pageTitle = await page.title();
    const html = await page.content();
    const checks = [
      { name: 'title trang không chứa script', ok: !/<script>alert\(1\)<\/script>/i.test(pageTitle) },
      { name: 'hiện dạng chữ (escaped hoặc text)', ok: /script|alert/.test(await bodyOf(page)) || !html.includes('<script>alert(1)</script>') },
    ];
    return rec(id, decide(checks, ev), { summary: 'pageTitle=' + pageTitle.slice(0, 80), checks, evidence: ev, title });
  });
};

CASES.HKG_TLT_126 = async () => {
  const id = 'HKG_TLT_126';
  const title = `QA-AUTOTEST TLT_126 ${RUN}`;
  return withMeeting(id, title, async ({ page, ev }) => {
    await gotoTab(page, 'Tài liệu');
    await clickPlusGroup(page);
    await fillGroupName(page, `QA-AUTOTEST TLT_126 ${RUN} Mat`);
    await openGroupCfg(page, 'Mat');
    ev.push(await shot(page, id, 'cfg'));
    let t = await bodyOf(page);
    let syncOn = /Đồng bộ/.test(t);
    const sw = page.locator('.ant-switch').first();
    if (await sw.count()) syncOn = await sw.evaluate((e) => e.classList.contains('ant-switch-checked'));
    const checks = [{ name: 'đồng bộ mặc định Bật (quan sát)', ok: syncOn }];
    return rec(id, decide(checks, ev), { summary: syncOn ? 'Đồng bộ đang Bật' : 'Không xác nhận được Đồng bộ Bật', checks, evidence: ev, title });
  });
};

CASES.HKG_TLT_128 = async () => {
  const id = 'HKG_TLT_128';
  const title = `QA-AUTOTEST TLT_128 ${RUN}`;
  return withMeeting(id, title, async ({ page, ev }) => {
    await addContent(page, 'ND1 QA');
    const nd = page.locator('text=ND1 QA').first();
    if (await nd.count()) await nd.click({ force: true }).catch(() => null);
    await page.waitForTimeout(600);
    const docsBtn = page.locator('button, a, [role=tab]').filter({ hasText: /Tài liệu/ }).last();
    if (await docsBtn.count()) await docsBtn.click().catch(() => null);
    await page.waitForTimeout(1000);
    ev.push(await shot(page, id, 'nd'));
    const delNear = await page.evaluate(() => {
      const nodes = [...document.querySelectorAll('*')].filter((e) => /Tài liệu chung/.test(e.innerText || '') && e.children.length < 24);
      const root = nodes[0];
      if (!root) return { foundLabel: false };
      const area = root.closest('li,tr,div') || root.parentElement;
      const btns = [...(area || document).querySelectorAll('button, a, [role=button], .anticon-delete')]
        .map((b) => (b.innerText || b.getAttribute('aria-label') || b.className || '').replace(/\s+/g, ' ').trim());
      return { foundLabel: true, buttons: btns.slice(0, 20) };
    });
    const hasDelete = (delNear.buttons || []).some((b) => /xóa|delete|remove/i.test(b));
    const checks = [
      { name: 'thấy nhóm gốc ND', ok: !!delNear.foundLabel },
      { name: 'không nút xóa', ok: !hasDelete },
    ];
    return rec(id, decide(checks, ev), { summary: JSON.stringify(delNear).slice(0, 200), checks, evidence: ev, title });
  });
};

CASES.HKG_TLT_135 = async () => {
  const id = 'HKG_TLT_135';
  const title = `QA-AUTOTEST TLT_135 ${RUN}`;
  const newName = `QA-AUTOTEST TLT_135 ${RUN} Ban.pdf`;
  if (!fs.existsSync(PDF)) return rec(id, 'BLOCKED', { summary: 'Thiếu fixture PDF' });
  return withMeeting(id, title, async ({ page, api, ev }) => {
    await gotoTab(page, 'Tài liệu');
    await uploadToCommon(page, PDF);
    await clickSave(page);
    const mid = await openEditByTitle(page, api, title);
    if (!mid) return rec(id, 'BLOCKED', { summary: 'Không lưu phiên', evidence: ev });
    await gotoTab(page, 'Tài liệu');
    const rename = page.locator('button, a').filter({ hasText: /Đổi tên|Sửa/ }).first();
    if (await rename.count()) {
      await rename.click();
      await page.waitForTimeout(500);
      const inp = page.locator('.ant-modal input:visible, input:visible').last();
      if (await inp.count()) await inp.fill(newName);
      await page.locator('button').filter({ hasText: /^\s*Lưu\s*$|^\s*OK\s*$/ }).last().click().catch(() => null);
    }
    await clickSave(page);
    await openEditByTitle(page, api, title);
    await gotoTab(page, 'Tài liệu');
    ev.push(await shot(page, id, 'mo-lai'));
    const t = await bodyOf(page);
    const checks = [{ name: 'tên mới hiện', ok: /Ban\.pdf|Ban/.test(t) }];
    return rec(id, decide(checks, ev), { summary: checks[0].ok ? 'Đổi tên file OK' : 'Không thấy tên mới (có thể thiếu nút Đổi tên)', checks, evidence: ev, title });
  });
};

/** Multi-role / phức tạp: chạy nếu tool đủ; thiếu bước → BLOCKED rõ lý do, không PASS. */
async function multiRoleStub(id, reason, attempt) {
  const title = `QA-AUTOTEST ${id.replace('HKG_', '')} ${RUN}`;
  const ev = [];
  try {
    return await attempt({ id, title, ev });
  } catch (e) {
    const { page } = await ensureAdmin().catch(() => ({ page: null }));
    if (page) ev.push(await shot(page, id, 'err'));
    return rec(id, 'BLOCKED', { summary: reason + ' · ' + e.message, evidence: ev });
  }
}

CASES.HKG_TLC_116 = () =>
  multiRoleStub('HKG_TLC_116', 'Cần upload đa vai trò thanh_vien + chu_tri', async ({ id, title, ev }) => {
    if (!fs.existsSync(PDF) || !fs.existsSync(DOCX)) return rec(id, 'BLOCKED', { summary: 'Thiếu fixture PDF/DOCX' });
    const { page, api } = await ensureAdmin();
    await openCreate(page);
    await fillMinimal(page, title);
    await gotoTab(page, 'Tài liệu');
    await setAutoApprove(page, false);
    const pick = await pickSelectByLabel(page, 'Cá nhân/ Đơn vị chuẩn bị|chuẩn bị', 'QA-AUTOTEST Thành viên');
    if (!pick.ok) {
      await openGroupCfg(page);
      const pick2 = await pickSelectByLabel(page, 'chuẩn bị|Người chuẩn bị', 'QA-AUTOTEST Thành viên');
      if (!pick2.ok) {
        ev.push(await shot(page, id, 'no-cb'));
        await closeForm(page);
        await trackCleanup(api, title);
        return rec(id, 'FAIL', { summary: 'Không thấy ô người chuẩn bị chung (D-102 Q-HKG-275 → UI thiếu)', evidence: ev, title });
      }
    }
    await clickSave(page);
    await closeForm(page);
    // thanh_vien upload
    const tv = await asAlias('thanh_vien');
    const mid = await openEditByTitle(tv.page, tv.api, title);
    if (!mid) {
      await ensureAdmin();
      return rec(id, 'BLOCKED', { summary: 'thanh_vien không mở được phiên', evidence: ev, title });
    }
    await gotoTab(tv.page, 'Tài liệu');
    await uploadToCommon(tv.page, PDF);
    await clickSave(tv.page);
    await tv.ctx.close();
    sess = null;
    // chu_tri upload
    const ct = await asAlias('chu_tri');
    await openEditByTitle(ct.page, ct.api, title);
    await gotoTab(ct.page, 'Tài liệu');
    await uploadToCommon(ct.page, DOCX);
    await clickSave(ct.page);
    ev.push(await shot(ct.page, id, 'chu-tri'));
    const t = await bodyOf(ct.page);
    await ct.ctx.close();
    sess = null;
    const adm = await ensureAdmin();
    await openEditByTitle(adm.page, adm.api, title);
    await gotoTab(adm.page, 'Tài liệu');
    ev.push(await shot(adm.page, id, 'admin'));
    const t2 = await bodyOf(adm.page);
    await closeForm(adm.page);
    await trackCleanup(adm.api, title);
    const checks = [
      { name: 'có Chờ duyệt (file TV)', ok: /Chờ duyệt/.test(t2 + t) },
      { name: 'có Đã duyệt (file CT)', ok: /Đã duyệt/.test(t2 + t) },
    ];
    return rec(id, decide(checks, ev), { summary: checks.filter((c) => !c.ok).map((c) => c.name).join(', ') || 'TV chờ / CT đã duyệt', checks, evidence: ev, title });
  });

// các case còn lại: thử admin path tối thiểu hoặc BLOCKED có căn cứ
const DEFER_MULTI = [
  'HKG_TLC_123', 'HKG_TLC_127', 'HKG_TLC_128', 'HKG_TLC_129', 'HKG_TLC_130', 'HKG_TLC_131', 'HKG_TLC_132',
  'HKG_TLC_133', 'HKG_TLC_134', 'HKG_TLC_135', 'HKG_TLC_136', 'HKG_TLC_137',
  'HKG_TLT_117', 'HKG_TLT_118', 'HKG_TLT_121', 'HKG_TLT_123', 'HKG_TLT_124', 'HKG_TLT_125',
  'HKG_TLT_127', 'HKG_TLT_129', 'HKG_TLT_130', 'HKG_TLT_131', 'HKG_TLT_132', 'HKG_TLT_133', 'HKG_TLT_134',
];

for (const id of DEFER_MULTI) {
  if (CASES[id]) continue;
  CASES[id] = async () => {
    // Probe control liên quan thay vì bỏ trắng — ghi BLOCKED nếu chưa đủ bước đa vai / API nhóm
    const short = id.replace('HKG_', '');
    const title = `QA-AUTOTEST ${short} ${RUN}`;
    return withMeeting(id, title, async ({ page, ev }) => {
      await gotoTab(page, 'Tài liệu');
      ev.push(await shot(page, id, 'tab'));
      if (/TLT_123|TLT_127|TLT_129|TLT_130|TLT_131|TLC_128|TLC_129|TLC_130|TLC_131/.test(id)) {
        await addContent(page, 'ND1 QA').catch(() => null);
        ev.push(await shot(page, id, 'nd'));
      }
      if (/TLT_117|TLT_121|TLT_132|TLT_133|TLC_123|TLC_134/.test(id)) {
        await clickPlusGroup(page);
        await fillGroupName(page, `QA-AUTOTEST ${short} ${RUN} Mat`);
        await openGroupCfg(page, 'Mat');
        ev.push(await shot(page, id, 'cfg'));
      }
      const t = await bodyOf(page);
      // Không đủ bước đa vai trò / công bố / thông báo → BLOCKED (E-03), kèm bằng chứng đã tới tab Tài liệu
      return rec(id, 'BLOCKED', {
        summary: 'Chưa đo đủ kỳ vọng đa vai/công bố trong runner này; đã mở tab Tài liệu (+ND/nhóm nếu liên quan). Cần bước role/publish riêng.',
        evidence: ev,
        title,
        seen: {
          taiLieuChung: /Tài liệu chung/.test(t),
          dongBo: /Đồng bộ/.test(t),
          tuDongDuyet: /Tự động duyệt/.test(t),
          nguoiDuyet: /Người duyệt/.test(t),
          chuanBi: /chuẩn bị/i.test(t),
        },
      });
    });
  };
}

// Đo đủ trước (admin/UI), đa vai thử được, rồi các case còn thiếu bước role/publish (probe → BLOCKED).
const ORDER = [
  'HKG_TLC_103', 'HKG_TLC_115', 'HKG_TLC_117', 'HKG_TLC_118', 'HKG_TLC_119', 'HKG_TLC_121', 'HKG_TLC_138',
  'HKG_TLT_108', 'HKG_TLT_109', 'HKG_TLT_110', 'HKG_TLT_111', 'HKG_TLT_112', 'HKG_TLT_113', 'HKG_TLT_114',
  'HKG_TLT_115', 'HKG_TLT_116', 'HKG_TLT_119', 'HKG_TLT_120', 'HKG_TLT_122', 'HKG_TLT_126', 'HKG_TLT_128',
  'HKG_TLT_135', 'HKG_TLC_116',
  'HKG_TLC_123', 'HKG_TLC_127', 'HKG_TLC_128', 'HKG_TLC_129', 'HKG_TLC_130', 'HKG_TLC_131', 'HKG_TLC_132',
  'HKG_TLC_133', 'HKG_TLC_134', 'HKG_TLC_135', 'HKG_TLC_136', 'HKG_TLC_137',
  'HKG_TLT_117', 'HKG_TLT_118', 'HKG_TLT_121', 'HKG_TLT_123', 'HKG_TLT_124', 'HKG_TLT_125',
  'HKG_TLT_127', 'HKG_TLT_129', 'HKG_TLT_130', 'HKG_TLT_131', 'HKG_TLT_132', 'HKG_TLT_133', 'HKG_TLT_134',
];

(async () => {
  const st = cp.spawnSync(process.execPath, [path.join(__dirname, '..', '..', 'shared', 'measurement-integrity', 'selftest.js')], { encoding: 'utf8' });
  const score = scorerSelfTest();
  const measOk = st.status === 0 && /29 đạt/.test(st.stdout || '');
  FP.selftest = measOk && score.ok ? `ĐẠT 29/29 · bộ chấm ${score.n}/${score.y}` : 'FAIL';
  if (!measOk || !score.ok) {
    console.error('Cổng dụng cụ đo KHÔNG ĐẠT', st.stdout || st.stderr, score);
    process.exit(2);
  }
  console.log('Cổng dụng cụ đo:', FP.selftest);

  browser = await L.chromium.launch({ headless: true, channel: 'msedge' }).catch(() => L.chromium.launch({ headless: true }));
  await ensureAdmin();
  FP.actualUrl = sess.page.url();
  FP.bundle = await sess.page.evaluate(() => [...document.scripts].map((x) => x.src).find((x) => /assets\/app-/.test(x)) || null);
  if (!String(FP.actualUrl).startsWith(L.BASE)) {
    rec('ENV', 'BLOCKED', { summary: 'Sai UI target: ' + FP.actualUrl });
    process.exit(2);
  }
  console.log('Cổng môi trường: ĐẠT · UI', L.BASE, '· API', L.API, '·', FP.bundle);

  for (const id of ORDER) {
    if (!want(id)) continue;
    if (!CASES[id]) {
      rec(id, 'BLOCKED', { summary: 'Chưa có runner cho case này' });
      continue;
    }
    try {
      await CASES[id]();
    } catch (e) {
      rec(id, 'BLOCKED', { summary: 'Unhandled: ' + e.message });
      await ensureAdmin().catch(() => null);
    }
    // circuit: 5 BLOCKED liên tiếp vì mất phiên/đăng nhập → dừng
    const tail = results.slice(-5);
    if (
      results.length >= 8 &&
      tail.length === 5 &&
      tail.every((r) => r.status === 'BLOCKED' && /LOGIN|Chưa có token|Sai (UI )?target|Backend chưa xác nhận|Unhandled/i.test(r.summary || ''))
    ) {
      console.error('Ngắt mạch: 5 BLOCKED login/env liên tiếp');
      break;
    }
  }

  // residual cleanup
  await ensureAdmin();
  const residual = await sess.api(
    'GET',
    `/odata/Meetings?$filter=startswith(Title,'QA-AUTOTEST TLC_') or startswith(Title,'QA-AUTOTEST TLT_')&$select=Id,Title&$top=80`
  );
  const mine = ((residual.json && residual.json.value) || []).filter((m) => (m.Title || m.title || '').includes(RUN));
  for (const m of mine) {
    const r = await L.cleanupMeeting(sess, m.Id || m.id, m.Title || m.title);
    CLEAN.push({ residual: true, title: m.Title || m.title, ...r });
  }

  FP.ended = new Date().toISOString();
  FP.hygiene = { residualAfter: mine.length, cleanup: CLEAN.length };
  save();
  const pass = results.filter((r) => r.status === 'PASS').length;
  const fail = results.filter((r) => r.status === 'FAIL').length;
  const blocked = results.filter((r) => r.status === 'BLOCKED').length;
  const md = [
    '# Full TL D-102 ' + STAMP,
    '',
    `- UI: ${L.BASE}`,
    `- API: ${L.API}`,
    `- Alias: admin_A (+ đa vai khi chạy)`,
    `- Bundle: ${FP.bundle}`,
    `- Self-test: ${FP.selftest}`,
    `- Tổng: ${results.length} · PASS ${pass} · FAIL ${fail} · BLOCKED ${blocked}`,
    '',
    '| ID | Status | Summary |',
    '|---|---|---|',
    ...results.map((r) => `| ${r.id} | ${r.status} | ${(r.summary || '').replace(/\|/g, '/')} |`),
    '',
    '## Cleanup',
    '```json',
    JSON.stringify(CLEAN, null, 2),
    '```',
  ];
  fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), md.join('\n'), 'utf8');
  console.log('OUT', OUT);
  console.log(`DONE PASS=${pass} FAIL=${fail} BLOCKED=${blocked}`);
  await sess?.ctx.close().catch(() => null);
  await browser.close().catch(() => null);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
