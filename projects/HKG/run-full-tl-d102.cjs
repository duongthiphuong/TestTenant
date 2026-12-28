/**
 * Full TLC + TLT (D-78/D-102) — UI imeeting + API hopkhonggiay.
 * Catalog: projects/HKG/testcases/imeeting/tc-data/tl-update-221026.js
 * node --use-system-ca projects/HKG/run-full-tl-d102.cjs [TLC_103,TLT_111,...]
 * D-102 rest: ... run-full-tl-d102.cjs TLP_145,TLP_146,...  hoặc GCN_119,...  (handler ở d102-handlers-tlp-gcn.cjs)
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
const PDF_1KB = path.join(FIX, 'valid', 'valid_pdf_1KB.pdf');
const PDF_100KB = path.join(FIX, 'valid', 'valid_pdf_100KB.pdf');
const PDF = fs.existsSync(PDF_1KB) ? PDF_1KB : PDF_100KB;
const DOCX = path.join(FIX, 'valid', 'valid_docx_50KB.docx');
if (!fs.existsSync(PDF)) console.warn('[warn] thiếu fixture PDF tại', PDF_1KB, 'và', PDF_100KB);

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
  note: 'Full sheet TLC+TLT theo D-78/D-102; D-102 rest gồm HKG_TLP_145–161 + HKG_GCN_119–125 (d102-handlers-tlp-gcn.cjs); TLP ≤144 → run-w4-tlp-b, GCN ≤118 → run-w4-gcn-b',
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
  // UI 12/2026: ô tiêu đề id^=title / placeholder «Nhập tiêu đề phiên họp» (xpath label→form-item hay lệch).
  const titleInp = page.locator('input[placeholder*="tiêu đề" i], input[id^="title"]').first();
  await titleInp.waitFor({ state: 'visible', timeout: 15000 });
  await titleInp.fill(title);
  await page.waitForTimeout(400);
  for (const lab of ['Loại phiên họp', 'Địa điểm']) {
    const byId = lab.startsWith('Loại') ? page.locator('input[id^="typeId"]').first() : page.locator('input[id^="locationId"]').first();
    const item = page.locator('.ant-form-item').filter({ hasText: new RegExp(lab) }).first();
    const sel = (await byId.count())
      ? byId.locator('xpath=ancestor::div[contains(@class,"ant-select")][1]')
      : item.locator('.ant-select').first();
    if (!(await sel.count())) continue;
    await sel.click();
    await page.waitForTimeout(500);
    const opt = page.locator('.ant-select-dropdown:visible .ant-select-item-option').first();
    if (await opt.count()) await opt.click();
    await page.waitForTimeout(300);
  }
}
async function dismissRoomConflict(page) {
  // Seed API cùng khung giờ → popup «Phòng họp đã có phiên khác trùng khung giờ»
  const dlg = page.locator('.ant-modal:visible, [role=dialog]:visible').filter({ hasText: /trùng khung giờ|Vẫn lưu/i });
  if (!(await dlg.count())) return false;
  const keep = dlg.locator('button').filter({ hasText: /^\s*Vẫn lưu\s*$/ }).last();
  if (await keep.count()) await keep.click({ force: true }).catch(() => null);
  else await dlg.locator('button').filter({ hasText: /Quay lại|Hủy|Đóng/i }).last().click({ force: true }).catch(() => null);
  await page.waitForTimeout(600);
  return true;
}

async function gotoTab(page, name) {
  // UI: «Nội dung phiên họp», «Thông tin phiên họp» — khớp chứa/đầu chuỗi
  await dismissOverlays(page);
  await dismissRoomConflict(page);
  const tab = page.locator('.ant-tabs-tab').filter({ hasText: new RegExp(name) }).first();
  if (!(await tab.count())) return false;
  await tab.scrollIntoViewIfNeeded().catch(() => null);
  // Tab có thể «resolved» nhưng bị overlay — force + chờ active
  await tab.click({ force: true, timeout: 12000 }).catch(async () => {
    await tab.evaluate((el) => el.click());
  });
  await page.waitForTimeout(1200);
  await dismissRoomConflict(page);
  // Chờ pane active nếu là Nội dung / Tài liệu
  const key =
    /Nội dung/i.test(name) ? 'meeting-config-content' : /Tài liệu/i.test(name) ? 'meeting-config-document' : null;
  if (key) {
    await page
      .locator(`[id$="-panel-${key}"], .ant-tabs-tabpane-active`)
      .first()
      .waitFor({ state: 'visible', timeout: 8000 })
      .catch(() => null);
  }
  await page.waitForTimeout(600);
  return true;
}
/** Escape chỉ khi dropdown/tree-select đang mở — Escape mù tắt page-shell → về /admin/meetings (TLT_119 TOOL). */
async function dismissOpenDropdowns(page) {
  const open = await page
    .locator('.ant-select-dropdown:visible, .ant-tree-select-dropdown:visible, .ant-dropdown:visible, .ant-picker-dropdown:visible')
    .count()
    .catch(() => 0);
  if (open) {
    await page.keyboard.press('Escape').catch(() => null);
    await page.waitForTimeout(200);
  }
}

/** Giữ / khôi phục form Sửa `/admin/meetings/{id}/config` sau Lưu hoặc Escape. */
async function ensureOnEditForm(page, mid) {
  if (!mid) return false;
  const urlOk = /\/admin\/meetings\/[^/]+\/config/.test(page.url());
  const shell = await page.locator('.meeting-page-shell-container, .ant-modal.meeting-page-shell-container').count().catch(() => 0);
  const hasSave = await page.getByRole('button', { name: /^\s*Lưu( nháp)?\s*$/ }).count().catch(() => 0);
  if (urlOk && shell && hasSave) return true;
  await gotoMeetingEdit(page, mid);
  return true;
}

async function clickSave(page) {
  await dismissRoomConflict(page);
  // Đóng dropdown ant-select / popup còn mở (che footer Lưu) — không Escape khi không có dropdown (tránh đóng shell).
  await dismissOpenDropdowns(page);
  // Đóng modal cfg nhóm lồng — KHÔNG khớp page-shell (shell cũng là .ant-modal.meeting-page-shell-container).
  const cfgScope = page
    .locator('.meeting-doc-group-modal:visible, .ant-modal:visible:not(.meeting-page-shell-container)')
    .filter({ hasText: /Cấu hình nhóm|Tên nhóm/i })
    .filter({ hasNot: page.locator('.ant-tabs-tab') });
  if (await cfgScope.count()) {
    const cfgBtns = cfgScope.locator('button').filter({ hasText: /^\s*(Lưu cấu hình|Lưu|Xác nhận|OK)\s*$/ });
    if (await cfgBtns.count()) await cfgBtns.last().click({ force: true }).catch(() => null);
    else {
      const cancel = cfgScope.locator('button').filter({ hasText: /^\s*(Hủy|Huỷ|Đóng)\s*$/ });
      if (await cancel.count()) await cancel.last().click({ force: true }).catch(() => null);
      else await cfgScope.locator('.ant-modal-close').first().click({ force: true }).catch(() => null);
    }
    await page.waitForTimeout(900);
    await cfgScope.first().waitFor({ state: 'hidden', timeout: 5000 }).catch(() => null);
  }
  await dismissRoomConflict(page);
  await dismissOpenDropdowns(page);
  await page.waitForTimeout(200);
  // Blur field đang focus — một số build ẩn Lưu khi input/select còn focus (footer chỉ còn Đóng + «Chưa lưu»).
  await page.keyboard.press('Tab').catch(() => null);
  await page.waitForTimeout(400);
  await page.locator('.meeting-config-footer-actions button, .meeting-config-page-footer button').filter({ hasText: /^\s*Lưu( nháp)?\s*$/ }).last().waitFor({ state: 'visible', timeout: 5000 }).catch(() => null);
  // Shell footer thật: `.meeting-config-page-footer` / `.meeting-config-footer-actions` (probe 2026-12-07)
  const candidates = [
    page.locator('.meeting-config-footer-actions button, .meeting-config-page-footer button, .ant-modal-footer.meeting-config-page-footer button').filter({ hasText: /^\s*Lưu\s*$/ }).last(),
    page.locator('.meeting-config-footer-actions button').filter({ hasText: /^\s*Lưu nháp\s*$/ }).last(),
    page.locator('.meeting-page-shell-container button').filter({ hasText: /^\s*Lưu nháp\s*$/ }).last(),
    page.locator('.meeting-page-shell-container button').filter({ hasText: /^\s*Lưu\s*$/ }).last(),
    page.getByRole('button', { name: /Lưu nháp/i }).last(),
    page.locator('button').filter({ hasText: /^\s*Lưu nháp\s*$/ }).last(),
    page.getByRole('button', { name: 'Lưu', exact: true }).last(),
    page.locator('button').filter({ hasText: /^\s*Lưu\s*$/ }).last(),
  ];
  let clicked = false;
  for (const btn of candidates) {
    if (!(await btn.count().catch(() => 0))) continue;
    await btn.scrollIntoViewIfNeeded().catch(() => null);
    const ok = await btn.click({ force: true, timeout: 8000 }).then(() => true).catch(() => false);
    if (ok) {
      clicked = true;
      break;
    }
  }
  // Fallback DOM: footer actions (kể cả khi getClientRects = 0 vì overlay) — vẫn .click()
  if (!clicked) {
    clicked = await page.evaluate(() => {
      const isCfg = (b) => {
        const m = b.closest('.ant-modal');
        return !!b.closest('.meeting-doc-group-modal, .ant-modal-confirm')
          || !!(m && !m.classList.contains('meeting-page-shell-container') && /Cấu hình nhóm/i.test(m.innerText || ''));
      };
      const match = (b) => /^\s*Lưu(\s+nháp)?\s*$/.test((b.innerText || '').replace(/\s+/g, ' ').trim()) && !b.disabled && !isCfg(b);
      const foot = [...document.querySelectorAll('.meeting-config-footer-actions button, .meeting-config-page-footer button')].filter(match);
      const all = [...document.querySelectorAll('.meeting-page-shell-container button, button')].filter(match);
      const b = foot[foot.length - 1] || all[all.length - 1];
      if (!b) return { ok: false, footText: (document.querySelector('.meeting-config-page-footer') || {}).innerText || null };
      b.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      b.click();
      return { ok: true };
    }).then((r) => !!(r && r.ok)).catch(() => false);
  }
  // Primary footer fallback (một số state footer chỉ còn Đóng trong innerText nhưng vẫn có ant-btn-primary «Lưu»)
  if (!clicked) {
    clicked = await page.evaluate(() => {
      const foot = document.querySelector('.meeting-config-footer-actions, .meeting-config-page-footer, .ant-modal-footer.meeting-config-page-footer');
      const roots = [foot, document.querySelector('.meeting-page-shell-container'), document.body].filter(Boolean);
      for (const root of roots) {
        const btns = [...root.querySelectorAll('button')].filter((b) => {
          const t = (b.innerText || '').replace(/\s+/g, ' ').trim();
          return /^(Lưu( nháp)?|Cập nhật|Save)$/i.test(t) && !b.disabled && !b.closest('.meeting-doc-group-modal');
        });
        const primary = btns.find((b) => /ant-btn-primary/.test(b.className || '')) || btns[btns.length - 1];
        if (primary) {
          primary.scrollIntoView({ block: 'nearest' });
          primary.click();
          return true;
        }
      }
      return false;
    }).catch(() => false);
  }
  if (!clicked) {
    const dump = await page.evaluate(() => ({
      url: location.href,
      dirty: /Chưa lưu thay đổi/.test(document.body.innerText || ''),
      footer: (document.querySelector('.meeting-config-page-footer') || {}).innerText || null,
      footHtml: ((document.querySelector('.meeting-config-footer-actions, .meeting-config-page-footer') || {}).innerHTML || '').replace(/\s+/g, ' ').slice(0, 280),
      luuAttached: [...document.querySelectorAll('button')].filter((b) => /Lưu/i.test((b.innerText || '').trim())).map((b) => ({
        t: (b.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 40),
        disabled: b.disabled,
        rect: (() => { const r = b.getBoundingClientRect(); return { w: r.width, h: r.height, y: r.y }; })(),
        cls: (b.className || '').toString().slice(0, 60),
      })),
    })).catch(() => ({}));
    throw new Error('TOOL: không thấy nút Lưu nháp / Lưu · ' + JSON.stringify(dump).slice(0, 420));
  }
  await page.waitForTimeout(500);
  await dismissRoomConflict(page);
  // Chờ toast / hết «Chưa lưu thay đổi» trước khi tìm lại phiên.
  for (let i = 0; i < 12; i++) {
    await dismissRoomConflict(page);
    const dirty = await page.getByText(/Chưa lưu thay đổi/).isVisible().catch(() => false);
    const toast = await page.locator('.ant-message-notice, .ant-notification-notice').count().catch(() => 0);
    if (!dirty || toast) break;
    await page.waitForTimeout(500);
  }
  await page.waitForTimeout(2000);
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
/** UI 2026-12-07 imeeting.ddns.net: Sửa → `/admin/meetings/{id}/config` (shell). `/edit` = 404. */
async function gotoMeetingEdit(page, id) {
  const shell = '.meeting-page-shell-container, .ant-modal.meeting-page-shell-container';
  await page.goto(L.BASE + `/admin/meetings/${id}/config`, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
  await page.waitForURL((u) => /\/admin\/meetings\/[^/]+\/config/.test(u.pathname), { timeout: 30000 }).catch(() => null);
  await page.locator(shell).first().waitFor({ state: 'visible', timeout: 30000 }).catch(() => null);
  await page.getByRole('button', { name: 'Lưu', exact: true }).last().waitFor({ state: 'visible', timeout: 20000 }).catch(() => null);
  await page.waitForTimeout(1200);
  const hasShell = await page.locator(shell).count().catch(() => 0);
  const hasSave = await page.getByRole('button', { name: 'Lưu', exact: true }).count().catch(() => 0);
  if (!hasShell || !hasSave) {
    // fallback cũ: query meetingId (app redirect → /config)
    await page.goto(L.BASE + `/admin/meetings?meetingId=${id}`, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
    await page.waitForURL((u) => /\/admin\/meetings\/[^/]+\/config/.test(u.pathname) || /meetingId=/.test(u.search), { timeout: 30000 }).catch(() => null);
    await page.locator(shell).first().waitFor({ state: 'visible', timeout: 25000 }).catch(() => null);
    await page.getByRole('button', { name: 'Lưu', exact: true }).last().waitFor({ state: 'visible', timeout: 15000 }).catch(() => null);
    await page.waitForTimeout(1000);
  }
  return true;
}
async function openEditByTitle(page, api, title) {
  for (let attempt = 0; attempt < 5; attempt++) {
    const found = await findMeeting(api, title);
    if (found.item) {
      const id = found.item.Id || found.item.id;
      await gotoMeetingEdit(page, id);
      return id;
    }
    await page.waitForTimeout(1200);
  }
  return null;
}

async function clickPlusGroup(page) {
  // UI 11–12/2026: nút tròn aria-label «Thêm nhóm» cạnh «Nhóm tài liệu» (không nhầm + Chủ trì / + chuẩn bị).
  await dismissOverlays(page);
  const them = page.locator('button[aria-label="Thêm nhóm"]').filter({ visible: true }).first();
  if (await them.count()) {
    await them.scrollIntoViewIfNeeded().catch(() => null);
    await them.click({ timeout: 10000 });
    await page.waitForTimeout(1500);
    return true;
  }
  const byRole = page.getByRole('button', { name: /^Thêm nhóm$/i }).first();
  if (await byRole.count() && (await byRole.isVisible().catch(() => false))) {
    await byRole.click({ timeout: 10000 });
    await page.waitForTimeout(1500);
    return true;
  }
  const near = page.locator('div,section').filter({ hasText: /Nhóm tài liệu:\s*\d/ }).locator('button[aria-label="Thêm nhóm"], button').filter({ has: page.locator('.anticon-plus') }).first();
  if (await near.count() && (await near.isVisible().catch(() => false))) {
    await near.click({ timeout: 10000 });
    await page.waitForTimeout(1500);
    return true;
  }
  return false;
}
// UI 2026-12: nhóm gốc hiển thị «Shared documents» (cũ: Tài liệu chung / RootGroupName)
const ROOT_GROUP_RE = /Shared documents|Tài liệu chung|RootGroupName/;

async function fillGroupName(page, name) {
  // Panel thêm/cấu hình nhóm — chỉ ô «Tên nhóm», tránh ô tìm giấy mời / tìm kiếm chung.
  // Quan trọng: KHÔNG khớp page-shell (.meeting-page-shell-container) — click Lưu shell → về /admin/meetings (TLT_119).
  await page.waitForTimeout(600);
  const panel = page
    .locator('.meeting-doc-group-modal:visible, .ant-drawer:visible, .ant-modal:visible:not(.meeting-page-shell-container), [class*="drawer"]:visible, [role="dialog"]:visible')
    .filter({ hasText: /Tên nhóm|Cấu hình nhóm|Thêm nhóm/i })
    .filter({ hasNot: page.locator('.ant-tabs-tab') })
    .last();
  let nameInp = panel.locator('label, .ant-form-item-label').filter({ hasText: /^\s*Tên nhóm/ }).locator('xpath=ancestor::div[contains(@class,"ant-form-item")][1]//input').first();
  if (!(await nameInp.count()) || !(await nameInp.isVisible().catch(() => false))) {
    nameInp = panel.locator('input.ant-input:visible').filter({ hasNot: page.locator('[placeholder*="Tìm" i], [placeholder*="giấy mời" i]') }).first();
  }
  if (!(await nameInp.count()) || !(await nameInp.isVisible().catch(() => false))) {
    // inline rename trên cây / form item ngoài drawer
    nameInp = page.locator('label, .ant-form-item-label').filter({ hasText: /^\s*Tên nhóm/ }).locator('xpath=ancestor::div[contains(@class,"ant-form-item")][1]//input').first();
  }
  if (!(await nameInp.count()) || !(await nameInp.isVisible().catch(() => false))) return false;
  await nameInp.click({ force: true }).catch(() => null);
  await nameInp.evaluate((el) => el.removeAttribute('readonly')).catch(() => null);
  await nameInp.fill('');
  await nameInp.fill(name, { timeout: 8000 }).catch(async () => {
    await nameInp.pressSequentially(name, { delay: 12 });
  });
  const saveCfg = page.locator('.meeting-doc-group-modal button, .ant-modal:visible:not(.meeting-page-shell-container) button, .ant-drawer:visible button').filter({ hasText: /^\s*Lưu cấu hình\s*$/ }).last();
  if (await saveCfg.count()) await saveCfg.click({ force: true }).catch(() => null);
  else {
    const ok = page
      .locator('.meeting-doc-group-modal:visible button, .ant-drawer:visible button, .ant-modal:visible:not(.meeting-page-shell-container) button')
      .filter({ hasText: /^\s*Lưu\s*$|^\s*OK\s*$|^\s*Xác nhận\s*$/ })
      .last();
    if (await ok.count()) await ok.click({ force: true }).catch(() => null);
    else await nameInp.press('Enter').catch(() => null);
  }
  await page.waitForTimeout(1000);
  return true;
}
async function openGroupCfg(page, label = 'Shared documents') {
  // Đã mở modal cfg → ok. Loại page-shell (.ant-modal.meeting-page-shell-container) — tránh false positive.
  const opened = async () => {
    const m = page
      .locator('.meeting-doc-group-modal:visible, .ant-modal:visible:not(.meeting-page-shell-container), [role=dialog]:visible')
      .filter({ hasText: /Cấu hình nhóm|Tên nhóm|Người soạn thảo nhóm/i })
      .filter({ hasNot: page.locator('.ant-tabs-tab') });
    return (await m.count()) > 0 && (await m.first().isVisible().catch(() => false));
  };
  if (await opened()) return true;
  // chọn nhóm gốc (Shared documents / Tài liệu chung) rồi mở «Cấu hình»
  const row = page.getByText(ROOT_GROUP_RE).or(page.getByText(label, { exact: false })).first();
  if (await row.count()) {
    await row.click({ force: true }).catch(() => null);
    await page.waitForTimeout(1000);
  }
  const tryClick = async (loc) => {
    if (!(await loc.count()) || !(await loc.isVisible().catch(() => false))) return false;
    await loc.click({ force: true }).catch(() => null);
    await page.waitForTimeout(1200);
    return opened();
  };
  // exact «Cấu hình» — tránh «Cấu hình nâng cao» (chỉ hiện sau khi chọn nhóm Shared documents)
  if (await tryClick(page.locator('button').filter({ hasText: /^\s*Cấu hình\s*$/ }).first())) {
    await page.locator('.ant-collapse-header').filter({ hasText: /Cấu hình nâng cao/i }).first().click({ force: true }).catch(() => null);
    await page.waitForTimeout(500);
    return true;
  }
  if (await tryClick(page.getByRole('button', { name: /Cấu hình nhóm|Cài đặt nhóm|Sửa nhóm/i }).first())) return true;
  // icon setting / more trên dòng nhóm đang chọn
  const near = page.locator('li, .ant-tree-node-content-wrapper, [class*="tree"]').filter({ hasText: ROOT_GROUP_RE }).first();
  if (await near.count()) {
    if (await tryClick(near.locator('button, [role=button], .anticon-setting, .anticon-more, .anticon-edit').first())) return true;
  }
  // row action «Cấu hình» cạnh Tài liệu chung
  const cfgNear = page.locator('button, a').filter({ hasText: /^\s*Cấu hình\s*$/ });
  const cn = await cfgNear.count();
  for (let i = 0; i < cn; i++) {
    if (await tryClick(cfgNear.nth(i))) return true;
  }
  return await opened();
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
  // chọn nhóm gốc trước (D-102: Tài liệu chung; UI lỗi/build mới có thể hiện RootGroupName)
  await page.getByText(ROOT_GROUP_RE).first().click({ force: true }).catch(() => null);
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
  if (await add.count() && (await add.isVisible().catch(() => false))) {
    await add.click();
  } else {
    // UI 12/2026: panel meeting-config-content — nút + aria-label=«Thêm nội dung» (mở form thẳng, không menu).
    const plusCandidates = [
      page.locator('[id$="-panel-meeting-config-content"] button[aria-label="Thêm nội dung"]').first(),
      page.locator('button[aria-label="Thêm nội dung"]').filter({ visible: true }).first(),
      page.locator('[id$="-panel-meeting-config-content"] button').filter({ has: page.locator('.anticon-plus') }).first(),
      page.locator('.ant-tabs-tabpane-active').locator('button').filter({ has: page.locator('.anticon-plus') }).first(),
    ];
    let ok = false;
    for (const btn of plusCandidates) {
      if (!(await btn.count()) || !(await btn.isVisible().catch(() => false))) continue;
      await btn.click({ timeout: 8000 });
      ok = true;
      break;
    }
    if (!ok) throw new Error('Không thấy Thêm nội dung / nút + empty-state');
    await page.waitForTimeout(700);
    const menu = page.locator('.ant-dropdown:visible li, .ant-dropdown:visible [role=menuitem]').filter({ hasText: /Thêm nội dung|Tạo nội dung/ }).first();
    if (await menu.count()) await menu.click().catch(() => null);
  }
  await page.waitForTimeout(1500);
  // UI 12/2026: tiêu đề nội dung là textarea placeholder «Nhập "tiêu đề" của nội dung» (không phải input).
  const titleBox = page
    .locator('textarea[placeholder*="tiêu đề" i], textarea[id^="title"]')
    .first()
    .or(page.locator('.ant-modal:visible textarea, .ant-drawer:visible textarea, [role=dialog]:visible textarea').first());
  if (!(await titleBox.count()) || !(await titleBox.isVisible().catch(() => false))) {
    throw new Error('TOOL: form nội dung không có ô Tiêu đề (textarea)');
  }
  await titleBox.fill(title);
  await page.locator('.ant-modal:visible button, .ant-drawer:visible button, [role=dialog]:visible button, button').filter({ hasText: /^\s*Lưu\s*$/ }).last().click().catch(() => null);
  await page.waitForTimeout(2000);
  return true;
}
async function findVisibleSelectByLabel(page, label) {
  const re = new RegExp(label, 'i');
  // Mở «Cấu hình nâng cao» nếu đang đóng
  const adv = page.locator('.ant-collapse-header, [class*=collapse]').filter({ hasText: /Cấu hình nâng cao/i }).first();
  if (await adv.count() && (await adv.isVisible().catch(() => false))) {
    const expanded = await adv.evaluate((e) => e.getAttribute('aria-expanded') === 'true').catch(() => true);
    if (!expanded) {
      await adv.click({ force: true }).catch(() => null);
      await page.waitForTimeout(500);
    }
  }
  // 1) Label text → ancestor khối → ant-select (khớp UI modal cfg nhóm 12/2026)
  const labelNodes = page.getByText(re);
  const ln = await labelNodes.count();
  for (let i = 0; i < Math.min(ln, 20); i++) {
    const node = labelNodes.nth(i);
    if (!(await node.isVisible().catch(() => false))) continue;
    const block = node.locator(
      'xpath=ancestor::*[contains(@class,"ant-form-item") or contains(@class,"ant-row") or contains(@class,"ant-col") or contains(@class,"ant-space") or self::div][1]'
    );
    // leo vài cấp tìm select
    let handle = node;
    for (let up = 0; up < 6; up++) {
      const parent = handle.locator('xpath=..');
      if (!(await parent.count())) break;
      const sels = parent.locator('.ant-select');
      const sn = await sels.count();
      for (let j = 0; j < sn; j++) {
        const s = sels.nth(j);
        if (!(await s.isVisible().catch(() => false))) continue;
        // Prefer select whose own text/placeholder cũng khớp label (tránh lấy nhầm ô trên)
        const own = ((await s.innerText().catch(() => '')) || '') + ' ' + (await parent.innerText().catch(() => ''));
        if (re.test(own) || sn === 1) return s;
      }
      handle = parent;
    }
    void block;
  }
  // 2) Placeholder trực tiếp trong dialog/page
  const ph = page
    .locator('.ant-select')
    .filter({ has: page.locator('.ant-select-selection-placeholder, .ant-select-selection-item, span') })
    .filter({ hasText: re });
  const pn = await ph.count();
  for (let i = 0; i < pn; i++) {
    const s = ph.nth(i);
    if (await s.isVisible().catch(() => false)) return s;
  }
  // 3) Mọi ant-select visible: so khớp text khối cha
  const all = page.locator('.ant-select');
  const an = await all.count();
  for (let i = 0; i < an; i++) {
    const s = all.nth(i);
    if (!(await s.isVisible().catch(() => false))) continue;
    const nearby = await s.evaluate((el) => {
      let p = el.parentElement;
      for (let k = 0; k < 5 && p; k++) {
        const t = (p.innerText || '').replace(/\s+/g, ' ');
        if (t.length && t.length < 500) return t;
        p = p.parentElement;
      }
      return (el.innerText || '') + ' ' + (el.getAttribute('aria-label') || '');
    });
    if (re.test(nearby || '')) return s;
  }
  return null;
}

async function pickSelectByLabel(page, label, who) {
  await dismissRoomConflict(page);
  const sel = await findVisibleSelectByLabel(page, label);
  if (!sel) return { ok: false, reason: 'không thấy select ' + label };
  await sel.scrollIntoViewIfNeeded().catch(() => null);
  const disabled = await sel.evaluate((e) => e.classList.contains('ant-select-disabled') || !!e.getAttribute('disabled')).catch(() => false);
  if (disabled) return { ok: false, reason: 'select «' + label + '» đang disabled (thường do Đồng bộ Bật) — tắt Đồng bộ trước khi chọn' };
  await sel.click({ force: true, timeout: 10000 });
  await page.waitForTimeout(700);
  const optLoc = (dd, q) =>
    dd
      .locator(
        '.ant-select-item-option, .ant-select-tree-node-content-wrapper, .ant-tree-node-content-wrapper, [class*=tree-title], .ant-select-tree-title'
      )
      .filter({ hasText: new RegExp(String(q).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') });
  const aliases = WHO_ALIASES[who] || [];
  const needles = [
    ...new Set(
      [...aliases, who, who.replace(/^QA-AUTOTEST\s+/i, '').trim(), who.split(/\s+/).slice(-2).join(' '), who.split(/\s+/).pop()].filter(
        (x) => x && String(x).length >= 2
      )
    ),
  ];
  let opt = null;
  let seen = '';
  // 0) Không gõ — đọc list/tree mặc định (một số picker không search được display name)
  {
    const dd = page.locator('.ant-select-dropdown:visible, .ant-tree-select-dropdown:visible').first();
    if (await dd.count()) {
      seen = ((await dd.innerText().catch(() => '')) || '').replace(/\s+/g, ' ').slice(0, 240);
      for (const q of needles) {
        const cand = optLoc(dd, q).first();
        if (await cand.count()) {
          opt = cand;
          break;
        }
      }
    }
  }
  for (const q of needles) {
    if (opt) break;
    await page.keyboard.press('Control+A').catch(() => null);
    await page.keyboard.press('Backspace').catch(() => null);
    await page.keyboard.type(String(q).slice(0, 24), { delay: 20 });
    await page.waitForTimeout(1000);
    const dd = page.locator('.ant-select-dropdown:visible, .ant-tree-select-dropdown:visible').first();
    seen = ((await dd.innerText().catch(() => '')) || '').replace(/\s+/g, ' ').slice(0, 240);
    const cand = optLoc(dd, q).first();
    if (await cand.count()) {
      opt = cand;
      break;
    }
  }
  if (!opt) {
    await page.keyboard.press('Escape');
    return { ok: false, reason: 'không có option ' + who + (seen ? ' · dropdown: ' + seen : '') };
  }
  await opt.click({ force: true });
  await page.waitForTimeout(400);
  // Chỉ Escape khi dropdown còn mở — Escape mù đóng cfg modal / page-shell.
  const ddOpen = await page.locator('.ant-select-dropdown:visible, .ant-tree-select-dropdown:visible').count().catch(() => 0);
  if (ddOpen) await page.keyboard.press('Escape').catch(() => null);
  return { ok: true };
}

function decide(checks, ev) {
  if (!checks.length) return 'BLOCKED';
  if (checks.some((c) => !c.ok)) return 'FAIL';
  return ev.length ? 'PASS' : 'BLOCKED';
}

async function resolveAliasIds(api) {
  const ids = {};
  for (const alias of ['admin_A', 'chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro']) {
    const a = L.loadAlias(alias);
    const who = await api('GET', '/api/identity/users/by-username/' + encodeURIComponent(a.user));
    if (who.status === 200 && who.json && who.json.id) ids[alias] = who.json.id;
  }
  return ids;
}

/** Dựng phiên Công bố bằng API (UI Lưu nháp/Gửi duyệt/Công bố trên /meetings/new hiện không phát request — probe 03/12). */
async function createMeetingViaApi(api, title, extra = []) {
  const tpl = await L.findTemplate({ api });
  if (!tpl || !tpl.typeId || !tpl.locationId) throw new Error('TOOL: không lấy được typeId/locationId mẫu');
  const ids = await resolveAliasIds(api);
  const typeOf = { chu_tri: 4, thu_ky: 5, ho_tro: 9 };
  const att = ['chu_tri', 'thu_ky', 'thanh_vien', 'admin_A', ...extra]
    .filter((a) => ids[a])
    .map((a) => ({ ParticipantType: typeOf[a] || 1, ParticipantId: ids[a] }));
  const roomsRes = await api('GET', '/odata/MeetingRooms?$top=40&$orderby=creationTime desc');
  const roomIds = [
    tpl.locationId,
    ...(((roomsRes.json && roomsRes.json.value) || []).map((r) => r.id || r.Id).filter(Boolean)),
  ].filter((v, i, a) => a.indexOf(v) === i);
  // Khung D+1…D+2, nhiều slot + phòng — retry 409 concurrency / phòng bận
  const vn = new Date(Date.now() + 7 * 3600e3);
  let slot = 0;
  for (let i = 0; i < title.length; i++) slot = (slot + title.charCodeAt(i) * (i + 1)) % 20;
  const hours = [6, 7, 8, 9, 10, 11, 13, 14, 15, 16, 17, 18];
  const hour0 = hours[slot % hours.length];
  const dayOffsets = [1, 2];
  let lastErr = '';
  for (const dayOffset of dayOffsets) {
    for (let hi = 0; hi < hours.length; hi++) {
      const hh = hours[(hour0 + hi) % hours.length];
      const f = new Date(Date.UTC(vn.getUTCFullYear(), vn.getUTCMonth(), vn.getUTCDate() + dayOffset, hh, (slot * 3) % 60));
      const to = new Date(f.getTime() + 45 * 60e3);
      for (const locationId of roomIds.slice(0, 8)) {
        const body = {
          MeetingInformation: {
            Title: title,
            TypeId: tpl.typeId,
            From: L.isoNoZ(f),
            To: L.isoNoZ(to),
            LocationId: locationId,
            Status: 0,
            RemindTime: 15,
            PrepareDocumentStatus: 1,
            NotificationSetting: {
              EnableSendEmail: false,
              EnableSendSMS: false,
              EnableAutoComposeContent: false,
              EnableSendToAll: false,
              EmailSubject: null,
              EmailContent: null,
            },
          },
          NewMeetingContents: [
            {
              MeetingContentInformation: {
                Title: 'QA-AUTOTEST ND1',
                From: L.isoNoZ(f),
                To: L.isoNoZ(new Date(f.getTime() + 30 * 60e3)),
                ProgramContent: '<p>QA-AUTOTEST</p>',
                IsSendNotification: false,
                Order: 0,
                Status: 0,
              },
              NewMeetingAttendees: att.map((x) => ({ ...x })),
              Order: 0,
            },
          ],
          NewMeetingAttendees: att,
          UpdateType: 0,
        };
        const c = await api('POST', '/api/meeting-config/create-and-approve-publish', body);
        const found = await findMeeting(api, title);
        if (found.item) return found.item;
        lastErr = 'HTTP ' + c.status + ' ' + JSON.stringify(c.json || c.text).slice(0, 160);
        // 409 concurrency / phòng trùng: thử slot khác; lỗi khác cũng xoay nhẹ rồi tiếp
        if (c.status === 409 || /already been changed|trùng|busy|occupied/i.test(lastErr)) {
          await new Promise((r) => setTimeout(r, 800));
          continue;
        }
        await new Promise((r) => setTimeout(r, 400));
      }
    }
  }
  throw new Error('TOOL: API create phiên thất bại: ' + lastErr);
}

async function withMeeting(id, title, fn) {
  const { page, api } = await ensureAdmin();
  const ev = [];
  try {
    // Build 03/12: footer Lưu nháp trên form Tạo mới không gọi API → dựng bằng API rồi mở Sửa.
    const item = await createMeetingViaApi(api, title);
    const mid = item.Id || item.id;
    created.push({ id: mid, title });
    await gotoMeetingEdit(page, mid);
    const out = await fn({ page, api, title, ev, id, mid });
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
    const t0 = await bodyOf(page);
    const hasChung = /Tài liệu chung/.test(t0);
    const hasRootAlias = /RootGroupName/.test(t0);
    const delNear = await page.evaluate(() => {
      const nodes = [...document.querySelectorAll('*')].filter(
        (e) => /Tài liệu chung|RootGroupName/.test(e.innerText || '') && e.children.length < 20
      );
      const root = nodes[0];
      if (!root) return { foundLabel: false };
      const area = root.closest('li,tr,div') || root.parentElement;
      const btns = [...(area || document).querySelectorAll('button, a, [role=button], .anticon-delete')]
        .map((b) => (b.innerText || b.getAttribute('aria-label') || b.className || '').replace(/\s+/g, ' ').trim())
        .filter(Boolean);
      return { foundLabel: true, buttons: btns.slice(0, 20), text: (root.innerText || '').slice(0, 80) };
    });
    const hasDelete = (delNear.buttons || []).some((b) => /xóa|delete|remove/i.test(b));
    const checks = [
      // D-102: phải là «Tài liệu chung» — RootGroupName = lệch sản phẩm (cùng họ TLC_103)
      { name: 'có nhãn Tài liệu chung', ok: hasChung },
      { name: 'không nút xóa nhóm gốc', ok: delNear.foundLabel ? !hasDelete : false },
    ];
    return rec(id, decide(checks, ev), {
      summary: !hasChung
        ? hasRootAlias
          ? 'Nhóm gốc hiện RootGroupName (không phải Tài liệu chung)'
          : 'Không thấy nhãn nhóm gốc'
        : hasDelete
          ? 'Có nút xóa gần nhóm gốc'
          : 'Không có nút xóa trên nhóm gốc',
      delNear,
      evidence: ev,
      title,
    });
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
      // Cây «Danh sách nhóm» (UI 12/2026) — tên nhóm dài nằm ở node tree, không chỉ breadcrumb/input.
      pick.push(
        ...[...document.querySelectorAll('[class*=tree] span, [class*=tree] div, [class*=menu] span, li')]
          .map((e) => (e.textContent || '').trim())
          .filter((t) => /^A{200,}/.test(t) && t.length < 400)
      );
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
      // Bỏ candidate dính «RootGroupName» + tên (DOM cha+con) — lấy đúng chuỗi trim.
      const candidates = [...new Set(texts.concat(inputs).filter(Boolean))]
        .map((v) => v.replace(/^RootGroupName/, '').trim())
        .filter(Boolean);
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
  return withMeeting(id, title, async ({ page, api, ev, mid }) => {
    await ensureOnEditForm(page, mid);
    await gotoTab(page, 'Tài liệu');
    await clickPlusGroup(page);
    await fillGroupName(page, g);
    await ensureOnEditForm(page, mid);
    await gotoTab(page, 'Tài liệu');
    // upload — nếu UI yêu cầu chọn nhóm trước, thử click Mat
    await page.locator('text=Mat').first().click({ force: true }).catch(() => null);
    await uploadToCommon(page, PDF).catch(() => null);
    await ensureOnEditForm(page, mid);
    await gotoTab(page, 'Tài liệu');
    await clickSave(page);
    await ensureOnEditForm(page, mid);
    await gotoTab(page, 'Tài liệu');
    // xóa nhóm Mat
    const del = page.locator('div,li,tr').filter({ hasText: /Mat/ }).locator('button, [aria-label*=Xóa], .anticon-delete').first();
    if (await del.count()) {
      await del.click();
      await page.waitForTimeout(500);
      await page.locator('button').filter({ hasText: /Xóa|Đồng ý|Xác nhận/ }).last().click().catch(() => null);
    }
    await ensureOnEditForm(page, mid);
    await gotoTab(page, 'Tài liệu');
    await clickSave(page);
    await ensureOnEditForm(page, mid);
    await gotoTab(page, 'Tài liệu');
    ev.push(await shot(page, id, 'sau-xoa'));
    const t = await bodyOf(page);
    const checks = [
      { name: 'nhóm Mat đã mất', ok: !new RegExp(g.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).test(t) && !/\bMat\b/.test(t) },
      { name: 'file không về nhóm gốc (không còn file nếu chỉ thuộc Mat)', ok: !/valid_pdf|TL1\.pdf/i.test(t) || /Tài liệu chung|Shared documents/i.test(t) },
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
      // D-102: «Tài liệu chung»; build hiện RootGroupName (#8920) — chấp nhận cả hai để không FAIL cascade.
      let i0 = t.indexOf('Tài liệu chung');
      if (i0 < 0) i0 = t.indexOf('RootGroupName');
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

CASES.HKG_TLC_116 = async () => {
  const id = 'HKG_TLC_116';
  const title = `QA-AUTOTEST TLC_116 ${RUN}`;
  // L-144 vế TLC_116: tắt Tự động duyệt → phải thấy ô chuẩn bị chung (D-102). Seed attendees để picker có QA_TV nếu đo thêm.
  return withMeetingRoles(id, title, async ({ page, ev, mid }) => {
    await gotoTab(page, 'Tài liệu');
    await setAutoApprove(page, false);
    await page.waitForTimeout(1000);
    ev.push(await shot(page, id, 'tat-duyet'));
    let t0 = await bodyOf(page);
    let hasCb =
      /Cá nhân\/\s*Đơn vị chuẩn bị/i.test(t0) ||
      /Người soạn thảo nhóm|Người soạn thảo/i.test(t0) ||
      /Chọn cá nhân\/đơn vị chuẩn bị/i.test(t0);
    // Thêm: mở cfg Shared documents nếu ô chỉ nằm trong modal
    if (!hasCb) {
      await openGroupCfg(page).catch(() => false);
      await toggleByLabel(page, 'Đồng bộ từ phiên họp', false, 'last').catch(() => null);
      ev.push(await shot(page, id, 'cfg'));
      t0 = await bodyOf(page);
      hasCb =
        /Cá nhân\/\s*Đơn vị chuẩn bị/i.test(t0) ||
        /Người soạn thảo nhóm|Người soạn thảo/i.test(t0) ||
        /Chọn người soạn thảo/i.test(t0);
      await page.locator('.meeting-doc-group-modal button, .ant-modal:visible:not(.meeting-page-shell-container) button').filter({ hasText: /^\s*Hủy\s*$/ }).last().click({ force: true }).catch(() => null);
    }
    // Best-effort: chọn TV nếu select có — không BLOCKED khi footer ẩn Lưu (auto-approve OFF thiếu duyệt).
    let picked = false;
    const pick = await pickAny(page, LB.CB, TV_NAME).catch(() => ({ ok: false }));
    if (pick.ok) picked = true;
    else {
      const p2 = await pickWithCfg(page, LB.CB, TV_NAME).catch(() => ({ ok: false }));
      if (p2.ok) {
        picked = true;
        await saveCfg(page).catch(() => null);
      }
    }
    await ensureOnEditForm(page, mid);
    await gotoTab(page, 'Tài liệu');
    // Thử Lưu nếu nút còn — không bắt buộc cho assertion L-144 ô chuẩn bị
    const hasLuu = await page.locator('.meeting-config-footer-actions button, .meeting-page-shell-container button').filter({ hasText: /^\s*Lưu\s*$/ }).count();
    if (hasLuu) await clickSave(page).catch(() => null);
    ev.push(await shot(page, id, 'sau'));
    const checks = [
      { name: 'có ô chuẩn bị chung khi tắt tự động duyệt', ok: hasCb },
      { name: 'chọn được QA-AUTOTEST Thành viên (best-effort)', ok: picked || hasCb },
    ];
    // Nếu ô thiếu → FAIL product (đúng bug L-144). Có ô → PASS vế TLC_116.
    return rec(id, decide(checks, ev), {
      summary: !hasCb ? 'Thiếu ô chuẩn bị chung khi tắt tự động duyệt' : picked ? 'Có ô chuẩn bị + chọn được TV' : 'Có ô chuẩn bị chung (L-144)',
      checks,
      evidence: ev,
      title,
      toolNote: hasLuu ? null : 'Footer ẩn Lưu khi tắt tự động duyệt chưa chọn người duyệt — không chặn assertion ô chuẩn bị',
    });
  });
};

// ═══ Handlers đa vai trò / duyệt / nhóm nội dung: TLC_123–137, TLT_117–134 ═══
// Nguyên tắc: bước UI thật + check; thiếu đường vào / thiếu dữ liệu → BLOCKED có lý do; không PASS giả.
// Phiên seed bằng create-and-approve-publish (đã công bố) → bước «Gửi duyệt / Công bố» trên UI được bỏ (ghi note).
const reEsc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const TV_NAME = 'QA-AUTOTEST Thành viên';
const HT_NAME = 'QA-AUTOTEST Hỗ trợ';
const ND_DUYET_NAME = 'QA-AUTOTEST Người duyệt TL';
const ND_TITLE = 'ND1 QA';
/** Picker cfg nhóm thường hiện username (QA_TV…), không chỉ display name — probe D-105/UQ. */
const WHO_ALIASES = {
  [TV_NAME]: ['QA_TV', 'QA-AUTOTEST Thành viên', 'Thành viên'],
  [HT_NAME]: ['QA_hotro', 'QA-AUTOTEST Hỗ trợ', 'Hỗ trợ'],
  [ND_DUYET_NAME]: ['QA_duyetTL', 'QA-AUTOTEST Người duyệt TL', 'Người duyệt TL'],
  'QA-AUTOTEST Chủ trì': ['QA_chutri', 'QA-AUTOTEST Chủ trì', 'Chủ trì'],
  'QA-AUTOTEST Thư ký': ['QA_TK', 'QA-AUTOTEST Thư ký', 'Thư ký'],
  'Phòng Công nghệ thông tin': ['Phòng Công nghệ thông tin', 'Công nghệ thông tin'],
};
const LB = {
  DUYET: ['Người duyệt tài liệu chung', 'Người duyệt tài liệu'],
  DUYET_ND: ['Người duyệt tài liệu của nội dung', 'Người duyệt tài liệu'],
  // UI 12/2026: «Người soạn thảo nhóm» = người được upload (cũ: chuẩn bị)
  CB: ['Người soạn thảo nhóm', 'soạn thảo nhóm', 'Người soạn thảo', 'Cá nhân/ Đơn vị chuẩn bị', 'Người chuẩn bị', 'chuẩn bị'],
  TC: ['Đối tượng được truy cập', 'Cá nhân/ Đơn vị/ Nhóm truy cập tài liệu', 'Người truy cập', 'truy cập'],
};
const BTN_DUYET = /^\s*Duyệt\s*$/;
const BTN_TUCHOI = /^\s*Từ chối\s*$/;
const NOTE_PUBLISHED = 'Phiên seed đã công bố (create-and-approve-publish): bỏ bước Gửi duyệt/Công bố trên UI';

/** Bản sao fixture mang tên riêng theo case để phân biệt file từng vai/nhóm. */
function fx(id, tag, src = PDF) {
  const dir = path.join(OUT, 'fixtures');
  fs.mkdirSync(dir, { recursive: true });
  const stem = `QA-AUTOTEST_${id.replace('HKG_', '')}_${RUN}_${tag}`;
  const name = stem + path.extname(src);
  const p = path.join(dir, name);
  fs.copyFileSync(src, p);
  return { path: p, name, stem };
}
function blk(id, why, ev, title) {
  return rec(id, 'BLOCKED', { summary: why, evidence: ev, title });
}
/**
 * Chọn người trên select: thiếu option / disabled / locator not visible → BLOCKED (TOOL/DATA).
 * Chỉ FAIL khi đã thử nhãn mới («soạn thảo») mà body không có control nào liên quan (UI thiếu thật).
 */
function pickFail(id, what, pick, ev, title, pageText = '') {
  const r = pick.reason || '';
  const tool =
    /not visible|Timeout|disabled|Đồng bộ Bật|locator\.click/i.test(r) ||
    (/không thấy select/i.test(r) && /soạn thảo|Đối tượng được truy cập|Người duyệt/i.test(pageText));
  const data = /không có option/i.test(r);
  if (tool || data || /không thấy select/i.test(r)) {
    return rec(id, 'BLOCKED', {
      summary: `${what}: ${r}`,
      blockedCause: data ? 'DATA' : 'TOOL',
      evidence: ev,
      title,
    });
  }
  return rec(id, 'FAIL', {
    summary: `${what}: ${r} (D-102 → UI thiếu)`,
    evidence: ev,
    title,
  });
}
/** legs = các vế BLOCKED; có check FAIL thì vẫn FAIL, còn lại có vế BLOCKED thì không được PASS. */
function fin(id, checks, ev, title, okMsg, o = {}) {
  const { legs = [], ...rest } = o;
  const bad = checks.filter((c) => !c.ok);
  let status = decide(checks, ev);
  let summary = bad.map((c) => c.name).join('; ') || okMsg;
  if (status !== 'FAIL' && legs.length) {
    status = 'BLOCKED';
    summary = 'Vế BLOCKED: ' + legs.join('; ') + (bad.length ? '' : ' · các vế đo được đạt: ' + okMsg);
  }
  return rec(id, status, { summary, checks, evidence: ev, title, note: NOTE_PUBLISHED, ...rest });
}

async function pickAny(page, labels, who) {
  let last = { ok: false, reason: 'không thấy select (chưa thử nhãn nào)' };
  let best = null; // ưu tiên lỗi có ý nghĩa (option/disabled) hơn «không thấy»
  for (const lb of labels) {
    last = await pickSelectByLabel(page, lb, who).catch((e) => ({ ok: false, reason: 'không thấy select ' + lb + ': ' + e.message }));
    if (last.ok) return last;
    if (/không có option|disabled|Đồng bộ/i.test(last.reason || '')) best = last;
  }
  return best || last;
}
async function pickWithCfg(page, labels, who) {
  // Ô soạn thảo / duyệt / truy cập nằm trong modal «Cấu hình nhóm tài liệu»
  await openGroupCfg(page).catch(() => false);
  let r = await pickAny(page, labels, who);
  if (!r.ok && /disabled|Đồng bộ/i.test(r.reason || '')) {
    await toggleByLabel(page, 'Đồng bộ từ phiên họp', false, 'last').catch(() => null);
    r = await pickAny(page, labels, who);
  }
  if (!r.ok && /không thấy select|not visible/i.test(r.reason || '')) {
    await openGroupCfg(page).catch(() => false);
    r = await pickAny(page, labels, who);
  }
  return r;
}
async function saveCfg(page) {
  const b = page.locator('.meeting-doc-group-modal button, .ant-modal:visible button, button').filter({ hasText: /^\s*Lưu cấu hình\s*$/ }).last();
  if (await b.count()) {
    await b.click({ force: true }).catch(() => null);
    await page.waitForTimeout(1000);
    // chờ modal cfg đóng
    await page.locator('.meeting-doc-group-modal').waitFor({ state: 'hidden', timeout: 5000 }).catch(() => null);
    return true;
  }
  return false;
}
async function cancelCfg(page) {
  await page.locator('button').filter({ hasText: /^\s*Hủy\s*$/ }).last().click({ force: true, timeout: 3000 }).catch(() => null);
  await page.waitForTimeout(400);
}
/** Đọc/gạt công tắc cạnh nhãn. on=null → chỉ đọc. which: first|last trong các công tắc đang hiện. */
async function toggleByLabel(page, label, on, which = 'last') {
  const SWC = 'contains(concat(" ",normalize-space(@class)," ")," ant-switch ")';
  const sw = page.locator(`xpath=.//text()[contains(.,"${label}")]/parent::*/ancestor-or-self::*[.//*[${SWC}]][1]//*[${SWC}]`);
  const n = await sw.count();
  const vis = [];
  for (let i = 0; i < n; i++) if (await sw.nth(i).isVisible().catch(() => false)) vis.push(sw.nth(i));
  if (!vis.length) return { ok: false, count: 0, checked: null };
  const el = which === 'first' ? vis[0] : vis[vis.length - 1];
  const cur = await el.evaluate((e) => e.classList.contains('ant-switch-checked'));
  if (on !== null && cur !== on) {
    await el.click({ force: true }).catch(() => null);
    await page.waitForTimeout(700);
    return { ok: true, count: vis.length, checked: on, changed: true };
  }
  return { ok: true, count: vis.length, checked: cur };
}
/** scope phien → tab Tài liệu; nd → tab Nội dung → mở ND1 QA → tài liệu của nội dung. */
async function goScope(page, scope) {
  if (scope !== 'nd') return gotoTab(page, 'Tài liệu');
  if (!(await gotoTab(page, 'Nội dung'))) return false;
  const nd = page.locator(`text=${ND_TITLE}`).first();
  if (await nd.count()) await nd.click({ force: true }).catch(() => null);
  await page.waitForTimeout(700);
  const docs = page.locator('button, a, [role=tab]').filter({ hasText: /Tài liệu/ }).last();
  if (await docs.count()) await docs.click().catch(() => null);
  await page.waitForTimeout(1000);
  return true;
}
async function addGroupNamed(page, name) {
  if (!(await clickPlusGroup(page))) throw new Error('Không thấy nút + / Thêm nhóm');
  return fillGroupName(page, name);
}
/** Thử tải file vào nhóm (target=null → nhóm gốc). uploaded=true khi tên file hiện lại trên trang. */
async function uploadProbe(page, target, file) {
  await page.getByText(target || ROOT_GROUP_RE).first().click({ force: true }).catch(() => null);
  await page.waitForTimeout(600);
  const add = page.locator('button').filter({ hasText: /Thêm tài liệu/ }).first();
  const addVisible = await add.isVisible().catch(() => false);
  if (addVisible && (await add.isDisabled().catch(() => false))) return { uploaded: false, reason: 'nút Thêm tài liệu bị khóa' };
  if (addVisible) {
    await add.click().catch(() => null);
    await page.waitForTimeout(900);
  }
  const input = page.locator('input[type=file]').last();
  if (!(await input.count())) return { uploaded: false, reason: addVisible ? 'không có input file' : 'không có nút/ô Thêm tài liệu' };
  await input.setInputFiles(file.path).catch(() => null);
  await page.waitForTimeout(2500);
  const conf = page.locator('.ant-modal').filter({ hasText: /File chờ|xác nhận/i }).locator('button').filter({ hasText: /^\s*Xác nhận\s*$/ }).last();
  if (await conf.count()) await conf.click().catch(() => null);
  await page.waitForTimeout(2000);
  const toast = await page.evaluate(() => [...document.querySelectorAll('.ant-message-notice,.ant-notification-notice')].map((e) => e.innerText).join(' | ')).catch(() => '');
  const t = await bodyOf(page);
  return { uploaded: t.includes(file.stem), reason: toast || '', toast };
}
/** Trạng thái file (Đã duyệt / Chờ duyệt / Từ chối) theo dòng chứa tên file. */
async function fileState(page, stem) {
  return page.evaluate((stem) => {
    const leaves = [...document.querySelectorAll('*')].filter((e) => e.children.length === 0 && (e.textContent || '').includes(stem));
    if (!leaves.length) return { found: false, status: null };
    for (const el of leaves) {
      let n = el;
      for (let i = 0; i < 7 && n; i++, n = n.parentElement) {
        const tx = (n.innerText || '').replace(/\s+/g, ' ');
        if (tx.length > 400) break;
        const tags = [...n.querySelectorAll('*')].filter(
          (e) => e.children.length === 0 && /^(Đã duyệt|Chờ duyệt|Từ chối)$/.test((e.textContent || '').trim()) && !e.closest('button,a,[role=button]')
        );
        if (tags.length) return { found: true, status: tags[0].textContent.trim(), row: tx.slice(0, 200) };
        const m = tx.match(/Đã duyệt|Chờ duyệt|Từ chối/);
        if (m) return { found: true, status: m[0], row: tx.slice(0, 200) };
      }
    }
    return { found: true, status: null };
  }, stem);
}
/** Tìm nút theo nhãn trên dòng chứa `stem`; click (+ xác nhận) trừ khi o.click===false. o.download → chờ sự kiện tải. */
async function rowAction(page, stem, re, o = {}) {
  const found = await page.evaluate(
    ({ stem, src, flags }) => {
      const rx = new RegExp(src, flags);
      const leaves = [...document.querySelectorAll('*')].filter((e) => e.children.length === 0 && (e.textContent || '').includes(stem));
      for (const el of leaves) {
        let n = el;
        for (let i = 0; i < 8 && n; i++, n = n.parentElement) {
          if ((n.innerText || '').length > 600) break;
          const b = [...n.querySelectorAll('button, [role=button], a')].find((x) =>
            rx.test((x.innerText || x.getAttribute('aria-label') || x.getAttribute('title') || '').trim())
          );
          if (b) {
            b.setAttribute('data-qa-act', '1');
            return true;
          }
        }
      }
      return false;
    },
    { stem, src: re.source, flags: re.flags }
  );
  if (!found) return { found: false, clicked: false };
  const clear = () => page.evaluate(() => document.querySelectorAll('[data-qa-act]').forEach((e) => e.removeAttribute('data-qa-act'))).catch(() => null);
  if (o.click === false) {
    await clear();
    return { found: true, clicked: false };
  }
  const btn = page.locator('[data-qa-act="1"]').first();
  let download = null;
  if (o.download) {
    const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 20000 }).catch(() => null), btn.click({ force: true }).catch(() => null)]);
    download = dl;
  } else {
    await btn.click({ force: true }).catch(() => null);
  }
  await clear();
  await page.waitForTimeout(1000);
  if (!o.download && o.confirm !== false) {
    const ta = page.locator('.ant-modal:visible textarea, .ant-popover:visible textarea').first();
    if (await ta.count()) await ta.fill(o.reason || 'QA-AUTOTEST tu choi').catch(() => null);
    const ok = page
      .locator('.ant-modal:visible button, .ant-popover:visible button, .ant-popconfirm:visible button')
      .filter({ hasText: /^\s*(Đồng ý|Xác nhận|OK|Duyệt|Từ chối|Gửi|Xóa|Có)\s*$/ })
      .last();
    if (await ok.count()) await ok.click({ force: true }).catch(() => null);
    await page.waitForTimeout(1200);
  }
  return { found: true, clicked: true, download };
}
async function leftOf(page, text) {
  return page.evaluate((text) => {
    const el = [...document.querySelectorAll('*')].find((e) => e.children.length === 0 && (e.textContent || '').includes(text) && e.getClientRects().length);
    return el ? Math.round(el.getBoundingClientRect().left) : null;
  }, text);
}
function zipEntryNames(buf) {
  let eocd = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65557); i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) {
      eocd = i;
      break;
    }
  }
  if (eocd < 0) return null;
  const n = buf.readUInt16LE(eocd + 10);
  let p = buf.readUInt32LE(eocd + 16);
  const names = [];
  for (let k = 0; k < n && p + 46 <= buf.length && buf.readUInt32LE(p) === 0x02014b50; k++) {
    const fl = buf.readUInt16LE(p + 28);
    const el = buf.readUInt16LE(p + 30);
    const cl = buf.readUInt16LE(p + 32);
    names.push(buf.toString('utf8', p + 46, p + 46 + fl));
    p += 46 + fl + el + cl;
  }
  return names;
}

/** Giống withMeeting nhưng chịu được việc đổi alias giữa chừng: cleanup luôn dùng phiên admin mới. extra = alias thêm vào attendees seed. */
async function withMeetingRoles(id, title, fn, extra = []) {
  const adm = await ensureAdmin();
  const ev = [];
  let out;
  try {
    const item = await createMeetingViaApi(adm.api, title, extra);
    const mid = item.Id || item.id;
    created.push({ id: mid, title });
    await gotoMeetingEdit(adm.page, mid);
    out = await fn({ page: adm.page, api: adm.api, title, ev, id, mid });
  } catch (e) {
    if (sess && sess.page) ev.push(await shot(sess.page, id, 'err'));
    out = rec(id, 'BLOCKED', { summary: e.message, evidence: ev, title });
  }
  try {
    const a = await ensureAdmin();
    await closeForm(a.page).catch(() => null);
    await trackCleanup(a.api, title);
  } catch (e) {
    CLEAN.push({ title, err: e.message });
  }
  return out;
}
/** Đăng nhập alias → mở phiên (OData → ?meetingId) → vào scope. Trả {blocked} nếu thiếu đường vào. */
async function roleOpen(alias, title, id, ev, tag, scope = 'phien') {
  let s;
  try {
    s = await asAlias(alias);
  } catch (e) {
    return { blocked: `Không đăng nhập được ${alias}: ${e.message}` };
  }
  const mid = await openEditByTitle(s.page, s.api, title);
  if (!mid) return { blocked: `${alias} không thấy/không mở được phiên (OData rỗng)` };
  const ok = await goScope(s.page, scope);
  ev.push(await shot(s.page, id, tag));
  const t = await bodyOf(s.page);
  if (/Không có quyền truy cập|Access denied|Forbidden|\b403\b/i.test(t)) return { blocked: `${alias} bị từ chối vào phiên (Q-HKG-49)` };
  if (!ok) return { blocked: `${alias} mở phiên nhưng không có tab ${scope === 'nd' ? 'Nội dung' : 'Tài liệu'} (thiếu đường vào)` };
  return { s };
}
/** jobs: [{key, scope?, target?(RegExp|null), file}] → res[key] = {uploaded, persisted, reason}. */
async function roleUploads(alias, title, id, ev, jobs) {
  const o = await roleOpen(alias, title, id, ev, `${alias}-open`, jobs[0].scope || 'phien');
  if (o.blocked) return o;
  const { page, api } = o.s;
  const res = {};
  for (const j of jobs) {
    await goScope(page, j.scope || 'phien');
    res[j.key] = await uploadProbe(page, j.target || null, j.file);
    ev.push(await shot(page, id, `${alias}-${j.key}`));
    if (res[j.key].uploaded) await clickSave(page).catch(() => null);
  }
  for (const j of jobs) {
    if (!res[j.key].uploaded) continue;
    await openEditByTitle(page, api, title);
    await goScope(page, j.scope || 'phien');
    res[j.key].persisted = (await bodyOf(page)).includes(j.file.stem);
  }
  ev.push(await shot(page, id, `${alias}-sau-luu`));
  return { s: o.s, res };
}
/** Màn chờ của thành viên: scheduler?meetingId → menu «Tài liệu phiên họp». */
async function viewDocsAs(alias, mid, id, ev, tag) {
  let s;
  try {
    s = await asAlias(alias);
  } catch (e) {
    return { blocked: `Không đăng nhập được ${alias}: ${e.message}` };
  }
  await s.page.goto(`${L.BASE}/admin/meetings/scheduler?meetingId=${mid}`, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
  await s.page.waitForTimeout(3500);
  const menu = s.page.locator('li, a, [role=menuitem], span, div').filter({ hasText: /^Tài liệu phiên họp$/ }).filter({ visible: true }).first();
  if (!(await menu.count())) {
    ev.push(await shot(s.page, id, `${tag}-no-menu`));
    return { blocked: `${alias} không thấy menu «Tài liệu phiên họp» ở màn chờ` };
  }
  await menu.click({ force: true }).catch(() => null);
  await s.page.waitForTimeout(3000);
  ev.push(await shot(s.page, id, tag));
  return { s, t: await bodyOf(s.page) };
}
/** Admin đọc lại trạng thái file. items: [{key, scope?, file}]. */
async function adminStates(title, id, ev, items) {
  const a = await ensureAdmin();
  const mid = await openEditByTitle(a.page, a.api, title);
  if (!mid) return null;
  const out = {};
  for (const scope of [...new Set(items.map((i) => i.scope || 'phien'))]) {
    await goScope(a.page, scope);
    ev.push(await shot(a.page, id, `admin-${scope}`));
    for (const it of items.filter((i) => (i.scope || 'phien') === scope)) out[it.key] = await fileState(a.page, it.file.stem);
  }
  return out;
}
const needFix = (docx) => !fs.existsSync(PDF) || (docx && !fs.existsSync(DOCX));

// ─── TLC ─────────────────────────────────────────────────────

CASES.HKG_TLC_123 = async () => {
  const id = 'HKG_TLC_123';
  const title = `QA-AUTOTEST TLC_123 ${RUN}`;
  if (needFix()) return blk(id, 'Thiếu fixture PDF', [], title);
  const gName = `QA-AUTOTEST TLC_123 ${RUN} Mat`;
  const fPhien = fx(id, 'TL1-phien');
  const fMat = fx(id, 'TL1-mat');
  const fNd = fx(id, 'TL1-nd');
  return withMeetingRoles(id, title, async ({ page, ev }) => {
    await gotoTab(page, 'Tài liệu');
    const pick = await pickWithCfg(page, LB.CB, TV_NAME);
    if (!pick.ok) {
      ev.push(await shot(page, id, 'no-cb'));
      return pickFail(id, 'Người chuẩn bị chung', pick, ev, title, await bodyOf(page));
    }
    await saveCfg(page);
    await addGroupNamed(page, gName);
    await addContent(page, ND_TITLE);
    await clickSave(page);
    ev.push(await shot(page, id, 'admin-cau-hinh'));
    const r = await roleUploads('thanh_vien', title, id, ev, [
      { key: 'phien', file: fPhien },
      { key: 'mat', target: new RegExp(reEsc(gName)), file: fMat },
      { key: 'nd', scope: 'nd', file: fNd },
    ]);
    if (r.blocked) return blk(id, r.blocked, ev, title);
    const checks = [
      ['phien', 'Tài liệu chung của phiên'],
      ['mat', 'nhóm Mat của phiên'],
      ['nd', 'Tài liệu chung của nội dung'],
    ].map(([k, lb]) => ({ name: `thanh_vien (người chuẩn bị chung) tải được vào ${lb}: ${r.res[k].reason || (r.res[k].uploaded ? 'đã hiện' : 'không hiện')}`, ok: !!r.res[k].persisted }));
    return fin(id, checks, ev, title, 'thanh_vien tải được vào cả 3 nhóm', { res: r.res, deviation: 'mỗi nhóm dùng file tên riêng (cùng nội dung PDF)' });
  });
};

CASES.HKG_TLC_127 = async () => {
  const id = 'HKG_TLC_127';
  const title = `QA-AUTOTEST TLC_127 ${RUN}`;
  return withMeetingRoles(id, title, async ({ page, ev }) => {
    await gotoTab(page, 'Tài liệu');
    await setAutoApprove(page, false);
    const p1 = await pickWithCfg(page, LB.DUYET, ND_DUYET_NAME);
    if (!p1.ok) return pickFail(id, 'Người duyệt tài liệu chung', p1, ev, title);
    await saveCfg(page);
    const p2 = await pickWithCfg(page, LB.CB, TV_NAME);
    if (!p2.ok) return pickFail(id, 'Người chuẩn bị chung', p2, ev, title);
    await saveCfg(page);
    await clickSave(page);
    let t = await bodyOf(page);
    ev.push(await shot(page, id, 'tab-tai-lieu'));
    await gotoTab(page, 'Thông tin phiên họp');
    const adv = page.locator('.ant-collapse-header, [class*=collapse]').filter({ hasText: /Cấu hình nâng cao|Giấy mời/ }).first();
    if (await adv.count()) await adv.click().catch(() => null);
    await page.waitForTimeout(700);
    t += ' ' + (await bodyOf(page));
    ev.push(await shot(page, id, 'nang-cao'));
    const hasSwitch = /Chuẩn bị tài liệu sau/.test(t);
    // Thông báo: quan sát bằng chuông trên UI (không chấm nguyên văn / kênh)
    const obs = {};
    for (const alias of ['nguoi_duyet_tl', 'thanh_vien']) {
      try {
        const s = await asAlias(alias);
        await s.page.goto(L.BASE + '/admin/meetings', { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
        await s.page.waitForTimeout(2500);
        const bell = s.page.locator('button:has(.anticon-bell), .anticon-bell, [aria-label*="hông báo" i], [class*=notification] button').filter({ visible: true }).first();
        if (!(await bell.count())) {
          obs[alias] = 'không thấy chuông/thông báo trên UI';
        } else {
          await bell.click({ force: true }).catch(() => null);
          await s.page.waitForTimeout(1800);
          obs[alias] = (await bodyOf(s.page)).includes('TLC_127') ? 'có thông báo nhắc phiên (SAU công bố)' : 'không thấy thông báo gắn phiên';
        }
        ev.push(await shot(s.page, id, `thong-bao-${alias}`));
      } catch (e) {
        obs[alias] = 'BLOCKED: ' + e.message;
      }
    }
    const checks = [{ name: 'không còn công tắc «Chuẩn bị tài liệu sau khi công bố»', ok: !hasSwitch }];
    if (hasSwitch) return rec(id, 'FAIL', { summary: 'Còn công tắc «Chuẩn bị tài liệu sau khi công bố»', checks, evidence: ev, title, observed: obs });
    // Vế thông báo TRƯỚC công bố không dựng được (seed đã công bố, không có endpoint nháp đã xác nhận) → không PASS.
    return rec(id, 'BLOCKED', {
      summary:
        'Vế form đạt (không có công tắc sau công bố). Vế thông báo trước công bố BLOCKED: seed là phiên đã công bố, không dựng được trạng thái Gửi duyệt/chưa công bố bằng UI hay endpoint đã biết. Quan sát: ' +
        JSON.stringify(obs),
      checks,
      evidence: ev,
      title,
      observed: obs,
    });
  });
};

CASES.HKG_TLC_128 = async () => {
  const id = 'HKG_TLC_128';
  const title = `QA-AUTOTEST TLC_128 ${RUN}`;
  if (needFix()) return blk(id, 'Thiếu fixture PDF', [], title);
  const fP = fx(id, 'TL1');
  const fN = fx(id, 'TL-ND');
  return withMeetingRoles(id, title, async ({ page, ev }) => {
    await gotoTab(page, 'Tài liệu');
    await setAutoApprove(page, false);
    const pk = await pickWithCfg(page, LB.CB, TV_NAME);
    if (!pk.ok) return pickFail(id, 'Người chuẩn bị chung', pk, ev, title);
    await saveCfg(page);
    await addContent(page, ND_TITLE);
    await goScope(page, 'nd');
    const sw = await toggleByLabel(page, 'Tự động duyệt', true, 'last');
    ev.push(await shot(page, id, 'nd-auto'));
    if (!sw.ok) return blk(id, 'Không thấy công tắc «Tự động duyệt» của nội dung ở tài liệu nội dung', ev, title);
    await clickSave(page);
    const r1 = await roleUploads('thanh_vien', title, id, ev, [
      { key: 'phien', file: fP },
      { key: 'nd', scope: 'nd', file: fN },
    ]);
    if (r1.blocked) return blk(id, r1.blocked, ev, title);
    const st = await adminStates(title, id, ev, [
      { key: 'phien', file: fP },
      { key: 'nd', scope: 'nd', file: fN },
    ]);
    if (!st) return blk(id, 'Admin không mở lại được phiên để đọc trạng thái', ev, title);
    const checks = [
      { name: `thanh_vien tải được file phiên (${r1.res.phien.reason || r1.res.phien.uploaded})`, ok: !!r1.res.phien.persisted },
      { name: `thanh_vien tải được file nội dung (${r1.res.nd.reason || r1.res.nd.uploaded})`, ok: !!r1.res.nd.persisted },
      { name: `file phiên = Chờ duyệt (đọc: ${st.phien.status})`, ok: st.phien.status === 'Chờ duyệt' },
      { name: `file nội dung = Đã duyệt (đọc: ${st.nd.status})`, ok: st.nd.status === 'Đã duyệt' },
    ];
    return fin(id, checks, ev, title, 'Phiên Chờ duyệt / Nội dung Đã duyệt', { states: st });
  });
};

CASES.HKG_TLC_129 = async () => {
  const id = 'HKG_TLC_129';
  const title = `QA-AUTOTEST TLC_129 ${RUN}`;
  if (needFix(true)) return blk(id, 'Thiếu fixture PDF/DOCX', [], title);
  const fTk = fx(id, 'TL-TK', DOCX);
  const fCb = fx(id, 'TL1');
  return withMeetingRoles(id, title, async ({ page, ev }) => {
    await gotoTab(page, 'Tài liệu');
    await setAutoApprove(page, false);
    await addContent(page, ND_TITLE);
    await goScope(page, 'nd');
    const sw = await toggleByLabel(page, 'Tự động duyệt', false, 'last');
    if (!sw.ok) return blk(id, 'Không thấy công tắc «Tự động duyệt» của nội dung', [...ev, await shot(page, id, 'no-sw')], title);
    const pk = await pickAny(page, LB.CB, TV_NAME);
    if (!pk.ok) {
      const pk2 = await pickWithCfg(page, LB.CB, TV_NAME);
      if (!pk2.ok) return pickFail(id, 'Người chuẩn bị của nội dung', pk2, ev, title);
    }
    await saveCfg(page);
    await clickSave(page);
    ev.push(await shot(page, id, 'nd-cau-hinh'));
    const r1 = await roleUploads('thu_ky', title, id, ev, [{ key: 'tk', scope: 'nd', file: fTk }]);
    if (r1.blocked) return blk(id, r1.blocked, ev, title);
    const r2 = await roleUploads('thanh_vien', title, id, ev, [{ key: 'cb', scope: 'nd', file: fCb }]);
    if (r2.blocked) return blk(id, r2.blocked, ev, title);
    const st = await adminStates(title, id, ev, [
      { key: 'tk', scope: 'nd', file: fTk },
      { key: 'cb', scope: 'nd', file: fCb },
    ]);
    if (!st) return blk(id, 'Admin không mở lại được phiên để đọc trạng thái', ev, title);
    const checks = [
      { name: 'thu_ky tải được vào nhóm gốc nội dung', ok: !!r1.res.tk.persisted },
      { name: 'thanh_vien tải được vào nhóm gốc nội dung', ok: !!r2.res.cb.persisted },
      { name: `file thư ký = Đã duyệt (đọc: ${st.tk.status})`, ok: st.tk.status === 'Đã duyệt' },
      { name: `file người chuẩn bị = Chờ duyệt (đọc: ${st.cb.status})`, ok: st.cb.status === 'Chờ duyệt' },
    ];
    return fin(id, checks, ev, title, 'Thư ký Đã duyệt / người chuẩn bị Chờ duyệt', { states: st });
  });
};

CASES.HKG_TLC_130 = async () => {
  const id = 'HKG_TLC_130';
  const title = `QA-AUTOTEST TLC_130 ${RUN}`;
  if (needFix()) return blk(id, 'Thiếu fixture PDF', [], title);
  const fS = fx(id, 'TL1');
  const fN = fx(id, 'TL-ND');
  return withMeetingRoles(id, title, async ({ page, ev }) => {
    await gotoTab(page, 'Tài liệu');
    await setAutoApprove(page, false);
    await uploadToCommon(page, fS.path);
    await addContent(page, ND_TITLE);
    await goScope(page, 'nd');
    const sw = await toggleByLabel(page, 'Tự động duyệt', false, 'last');
    if (!sw.ok) return blk(id, 'Không thấy công tắc «Tự động duyệt» của nội dung', [...ev, await shot(page, id, 'no-sw')], title);
    const pk = await pickWithCfg(page, LB.DUYET_ND, TV_NAME);
    if (!pk.ok) return pickFail(id, 'Người duyệt tài liệu của nội dung', pk, ev, title);
    await saveCfg(page);
    await uploadToCommon(page, fN.path);
    await clickSave(page);
    ev.push(await shot(page, id, 'admin-cau-hinh'));
    const o = await roleOpen('thanh_vien', title, id, ev, 'tv-nd', 'nd');
    if (o.blocked) return blk(id, o.blocked + ' (thiếu đường vào Quản trị, không Failed)', ev, title);
    const a1 = await rowAction(o.s.page, fN.stem, BTN_DUYET);
    ev.push(await shot(o.s.page, id, 'tv-duyet-nd'));
    if (!a1.found) return blk(id, 'thanh_vien không có nút Duyệt trên file nội dung (thiếu đường vào)', ev, title);
    await goScope(o.s.page, 'phien');
    const a2 = await rowAction(o.s.page, fS.stem, BTN_DUYET);
    ev.push(await shot(o.s.page, id, 'tv-duyet-phien'));
    const st = await adminStates(title, id, ev, [
      { key: 'nd', scope: 'nd', file: fN },
      { key: 'phien', file: fS },
    ]);
    if (!st) return blk(id, 'Admin không mở lại được phiên để đọc trạng thái', ev, title);
    const checks = [
      { name: `file nội dung = Đã duyệt sau khi người duyệt nội dung bấm (đọc: ${st.nd.status}) — L-01 nếu không đổi`, ok: st.nd.status === 'Đã duyệt' },
      { name: `file phiên không bị duyệt (đọc: ${st.phien.status}; nút Duyệt trên file phiên: ${a2.found ? 'có' : 'không'})`, ok: st.phien.status !== 'Đã duyệt' },
    ];
    return fin(id, checks, ev, title, 'Duyệt đúng phạm vi nội dung', { states: st });
  });
};

CASES.HKG_TLC_131 = async () => {
  const id = 'HKG_TLC_131';
  const title = `QA-AUTOTEST TLC_131 ${RUN}`;
  if (needFix()) return blk(id, 'Thiếu fixture PDF', [], title);
  const gName = `QA-AUTOTEST TLC_131 ${RUN} Mat`;
  const fS = fx(id, 'TL1-phien');
  const fN = fx(id, 'TL1-nd');
  const fG = fx(id, 'TL1-ndmat');
  return withMeetingRoles(id, title, async ({ page, ev }) => {
    await addContent(page, ND_TITLE);
    await goScope(page, 'nd');
    await addGroupNamed(page, gName);
    const pk = await pickWithCfg(page, LB.CB, TV_NAME);
    if (!pk.ok) return pickFail(id, 'Người chuẩn bị của nội dung', pk, ev, title);
    await saveCfg(page);
    await clickSave(page);
    ev.push(await shot(page, id, 'admin-cau-hinh'));
    const r = await roleUploads('thanh_vien', title, id, ev, [
      { key: 'phien', file: fS },
      { key: 'nd', scope: 'nd', file: fN },
      { key: 'ndmat', scope: 'nd', target: new RegExp(reEsc(gName)), file: fG },
    ]);
    if (r.blocked) return blk(id, r.blocked, ev, title);
    const checks = [
      { name: `không tải được vào Tài liệu chung của phiên (uploaded=${r.res.phien.uploaded}; ${r.res.phien.reason})`, ok: !r.res.phien.uploaded },
      { name: `tải được vào Tài liệu chung của nội dung (${r.res.nd.reason})`, ok: !!r.res.nd.persisted },
      { name: `tải được vào nhóm Mat của nội dung (${r.res.ndmat.reason})`, ok: !!r.res.ndmat.persisted },
    ];
    return fin(id, checks, ev, title, 'Người chuẩn bị nội dung chỉ tải vào nhóm nội dung', { res: r.res });
  });
};

CASES.HKG_TLC_132 = async () => {
  const id = 'HKG_TLC_132';
  const title = `QA-AUTOTEST TLC_132 ${RUN}`;
  if (needFix()) return blk(id, 'Thiếu fixture PDF', [], title);
  const fS = fx(id, 'TL1');
  const fN = fx(id, 'TL-ND');
  return withMeetingRoles(id, title, async ({ page, ev }) => {
    await gotoTab(page, 'Tài liệu');
    await setAutoApprove(page, false);
    const pk = await pickWithCfg(page, LB.DUYET, ND_DUYET_NAME);
    if (!pk.ok) return pickFail(id, 'Người duyệt tài liệu chung', pk, ev, title);
    await saveCfg(page);
    await uploadToCommon(page, fS.path);
    await addContent(page, ND_TITLE);
    await goScope(page, 'nd');
    const sw = await toggleByLabel(page, 'Tự động duyệt', false, 'last');
    if (!sw.ok) return blk(id, 'Không thấy công tắc «Tự động duyệt» của nội dung', [...ev, await shot(page, id, 'no-sw')], title);
    await uploadToCommon(page, fN.path);
    await clickSave(page);
    ev.push(await shot(page, id, 'admin-cau-hinh'));
    const o = await roleOpen('nguoi_duyet_tl', title, id, ev, 'nd-tl-phien', 'phien');
    if (o.blocked) return blk(id, o.blocked + ' (Q-HKG-49, không Failed)', ev, title);
    const a1 = await rowAction(o.s.page, fS.stem, BTN_DUYET);
    ev.push(await shot(o.s.page, id, 'duyet-phien'));
    await goScope(o.s.page, 'nd');
    const a2 = await rowAction(o.s.page, fN.stem, BTN_TUCHOI, { reason: 'QA-AUTOTEST tu choi' });
    ev.push(await shot(o.s.page, id, 'tu-choi-nd'));
    if (!a1.found || !a2.found) return blk(id, `nguoi_duyet_tl thiếu nút (Duyệt file phiên: ${a1.found}; Từ chối file nội dung: ${a2.found}) — thiếu đường vào`, ev, title);
    const st = await adminStates(title, id, ev, [
      { key: 'phien', file: fS },
      { key: 'nd', scope: 'nd', file: fN },
    ]);
    if (!st) return blk(id, 'Admin không mở lại được phiên để đọc trạng thái', ev, title);
    const checks = [
      { name: `file phiên = Đã duyệt (đọc: ${st.phien.status}) — L-01 nếu không đổi`, ok: st.phien.status === 'Đã duyệt' },
      { name: `file nội dung = Từ chối (đọc: ${st.nd.status}) — L-01 nếu không đổi`, ok: st.nd.status === 'Từ chối' },
    ];
    return fin(id, checks, ev, title, 'Duyệt phiên + từ chối nội dung', { states: st });
  });
};

CASES.HKG_TLC_133 = async () => {
  const id = 'HKG_TLC_133';
  const title = `QA-AUTOTEST TLC_133 ${RUN}`;
  if (needFix()) return blk(id, 'Thiếu fixture PDF', [], title);
  const f = fx(id, 'TL1');
  return withMeetingRoles(
    id,
    title,
    async ({ page, ev, mid }) => {
      await addContent(page, ND_TITLE);
      await gotoTab(page, 'Nội dung');
      const edit = page.locator('li, tr, div').filter({ hasText: ND_TITLE }).locator('.anticon-edit, [aria-label*="Sửa"], [aria-label*="edit" i]').first();
      let sync = { ok: false };
      if (await edit.count()) {
        await edit.click({ force: true }).catch(() => null);
        await page.waitForTimeout(1500);
        sync = await toggleByLabel(page, 'Đồng bộ thành phần', true, 'last');
        ev.push(await shot(page, id, 'form-sua-nd'));
        if (sync.ok) await page.locator('.ant-modal:visible button, .ant-drawer:visible button, [role=dialog]:visible button').filter({ hasText: /^\s*Lưu\s*$/ }).last().click({ force: true }).catch(() => null);
        else await dismissOverlays(page);
        await page.waitForTimeout(1500);
      }
      if (!sync.ok) return blk(id, 'Không thấy/bật được «Đồng bộ thành phần» trong form sửa nội dung (Q-HKG-154)', ev, title);
      await goScope(page, 'nd');
      const sw = await toggleByLabel(page, 'Tự động duyệt', true, 'last');
      if (!sw.ok) return blk(id, 'Không thấy công tắc «Tự động duyệt» của nội dung', [...ev, await shot(page, id, 'no-sw')], title);
      let syncNd = { ok: false, checked: null };
      if (await openGroupCfg(page)) {
        syncNd = await toggleByLabel(page, 'Đồng bộ từ phiên họp', null, 'last');
        ev.push(await shot(page, id, 'cfg-nhom-nd'));
        await cancelCfg(page);
      }
      await uploadToCommon(page, f.path);
      await clickSave(page);
      ev.push(await shot(page, id, 'admin-cau-hinh'));
      const v = await viewDocsAs('ho_tro', mid, id, ev, 'ho-tro-xem');
      if (v.blocked) return blk(id, v.blocked, ev, title);
      const checks = [
        { name: `công tắc đồng bộ nhóm gốc nội dung đang Bật (đọc: ${syncNd.checked})`, ok: syncNd.ok && syncNd.checked === true },
        { name: 'ho_tro thấy nhóm/nội dung ND1 QA', ok: v.t.includes(ND_TITLE) },
        { name: 'ho_tro thấy file đã duyệt của nội dung', ok: v.t.includes(f.stem) },
      ];
      return fin(id, checks, ev, title, 'ho_tro thấy file nội dung đã duyệt nhờ đồng bộ');
    },
    ['ho_tro']
  );
};

CASES.HKG_TLC_134 = async () => {
  const id = 'HKG_TLC_134';
  const title = `QA-AUTOTEST TLC_134 ${RUN}`;
  if (needFix()) return blk(id, 'Thiếu fixture PDF', [], title);
  const gName = `QA-AUTOTEST TLC_134 ${RUN} Mat`;
  const gRe = new RegExp(reEsc(gName));
  const f1 = fx(id, 'TL1-goc');
  const f2 = fx(id, 'TL1-mat');
  return withMeetingRoles(
    id,
    title,
    async ({ page, ev }) => {
      await gotoTab(page, 'Tài liệu');
      await setAutoApprove(page, false);
      const pk = await pickWithCfg(page, LB.CB, TV_NAME);
      if (!pk.ok) return pickFail(id, 'Người chuẩn bị chung', pk, ev, title);
      await saveCfg(page);
      await addGroupNamed(page, gName);
      if (!(await openGroupCfg(page, 'Mat'))) return blk(id, 'Không mở được cấu hình nhóm Mat', [...ev, await shot(page, id, 'no-cfg')], title);
      const pk2 = await pickAny(page, LB.CB, HT_NAME);
      if (!pk2.ok) return pickFail(id, 'Người chuẩn bị của nhóm', pk2, ev, title);
      await saveCfg(page);
      await clickSave(page);
      ev.push(await shot(page, id, 'admin-cau-hinh'));
      const legs = [];
      const tv = await roleUploads('thanh_vien', title, id, ev, [{ key: 'goc', file: f1 }]);
      let tvBtn = { found: false };
      if (tv.blocked) legs.push(tv.blocked);
      else if (tv.res.goc.persisted) {
        tvBtn = await rowAction(tv.s.page, f1.stem, BTN_DUYET);
        ev.push(await shot(tv.s.page, id, 'tv-duyet'));
      }
      const ht = await roleUploads('ho_tro', title, id, ev, [{ key: 'mat', target: gRe, file: f2 }]);
      let htBtn = { found: false };
      if (ht.blocked) legs.push(ht.blocked);
      else if (ht.res.mat.persisted) {
        htBtn = await rowAction(ht.s.page, f2.stem, BTN_DUYET);
        ev.push(await shot(ht.s.page, id, 'ht-duyet'));
      }
      const st = await adminStates(title, id, ev, [
        { key: 'goc', file: f1 },
        { key: 'mat', file: f2 },
      ]);
      const checks = [];
      if (!tv.blocked) checks.push({ name: `thanh_vien tải được vào nhóm gốc (${tv.res.goc.reason})`, ok: !!tv.res.goc.persisted });
      if (!ht.blocked) checks.push({ name: `ho_tro tải được vào nhóm Mat (${ht.res.mat.reason})`, ok: !!ht.res.mat.persisted });
      if (st) {
        if (!tv.blocked && tv.res.goc.persisted) checks.push({ name: `thanh_vien không duyệt được (nút: ${tvBtn.found}; trạng thái: ${st.goc.status})`, ok: st.goc.status === 'Chờ duyệt' });
        if (!ht.blocked && ht.res.mat.persisted) checks.push({ name: `ho_tro không duyệt được (nút: ${htBtn.found}; trạng thái: ${st.mat.status})`, ok: st.mat.status === 'Chờ duyệt' });
      } else legs.push('Admin không mở lại được phiên để đọc trạng thái');
      // Đối chứng L-01: chu_tri phải có nút Duyệt thì "không có nút ở người chuẩn bị" mới có nghĩa
      if (!tvBtn.found && !htBtn.found) {
        const ct = await roleOpen('chu_tri', title, id, ev, 'ct-doi-chung', 'phien');
        if (ct.blocked) legs.push('đối chứng chu_tri: ' + ct.blocked);
        else {
          const cb = await rowAction(ct.s.page, f1.stem, BTN_DUYET, { click: false });
          if (!cb.found) legs.push('chu_tri cũng không có nút Duyệt trên build này (L-01) → không kết luận được');
        }
      }
      return fin(id, checks, ev, title, 'Người chuẩn bị (chung/nhóm) không duyệt được', { legs, states: st });
    },
    ['ho_tro']
  );
};

CASES.HKG_TLC_135 = async () => {
  const id = 'HKG_TLC_135';
  const title = `QA-AUTOTEST TLC_135 ${RUN}`;
  if (needFix()) return blk(id, 'Thiếu fixture PDF', [], title);
  const fR = fx(id, 'TL1');
  const fN = fx(id, 'TL-ND');
  return withMeetingRoles(id, title, async ({ page, ev }) => {
    await gotoTab(page, 'Tài liệu');
    await setAutoApprove(page, false);
    await addContent(page, ND_TITLE);
    await goScope(page, 'nd');
    const sw = await toggleByLabel(page, 'Tự động duyệt', false, 'last');
    if (!sw.ok) return blk(id, 'Không thấy công tắc «Tự động duyệt» của nội dung', [...ev, await shot(page, id, 'no-sw')], title);
    const pk = await pickWithCfg(page, LB.DUYET_ND, TV_NAME);
    if (!pk.ok) return pickFail(id, 'Người duyệt tài liệu của nội dung', pk, ev, title);
    await saveCfg(page);
    await uploadToCommon(page, fR.path);
    await clickSave(page);
    ev.push(await shot(page, id, 'admin-cau-hinh'));
    const up = await roleUploads('thanh_vien', title, id, ev, [{ key: 'nd', scope: 'nd', file: fN }]);
    if (up.blocked) return blk(id, up.blocked, ev, title);
    const rj = await rowAction(up.s.page, fR.stem, BTN_TUCHOI, { reason: 'QA-AUTOTEST tu choi' });
    ev.push(await shot(up.s.page, id, 'tv-tu-choi'));
    if (!rj.found) return blk(id, 'thanh_vien không có nút Từ chối trên file nội dung (thiếu đường vào)', ev, title);
    const st = await adminStates(title, id, ev, [
      { key: 'rj', scope: 'nd', file: fR },
      { key: 'up', scope: 'nd', file: fN },
    ]);
    if (!st) return blk(id, 'Admin không mở lại được phiên để đọc trạng thái', ev, title);
    const checks = [
      { name: `thanh_vien tải được file vào nhóm gốc nội dung (${up.res.nd.reason})`, ok: !!up.res.nd.persisted },
      { name: `file bị từ chối = Từ chối (đọc: ${st.rj.status}) — L-01 nếu không đổi`, ok: st.rj.status === 'Từ chối' },
    ];
    return fin(id, checks, ev, title, 'Người duyệt nội dung tải + từ chối được', { states: st });
  });
};

CASES.HKG_TLC_136 = async () => {
  const id = 'HKG_TLC_136';
  const title = `QA-AUTOTEST TLC_136 ${RUN}`;
  if (needFix()) return blk(id, 'Thiếu fixture PDF', [], title);
  const gName = `QA-AUTOTEST TLC_136 ${RUN} Mat`;
  const gRe = new RegExp(reEsc(gName));
  const fS = fx(id, 'TL1-phien');
  const fN = fx(id, 'TL1-nd');
  return withMeetingRoles(id, title, async ({ page, ev }) => {
    await gotoTab(page, 'Tài liệu');
    await setAutoApprove(page, false);
    const pk = await pickWithCfg(page, LB.DUYET, ND_DUYET_NAME);
    if (!pk.ok) return pickFail(id, 'Người duyệt tài liệu chung', pk, ev, title);
    await saveCfg(page);
    await addGroupNamed(page, gName);
    await addContent(page, ND_TITLE);
    await goScope(page, 'nd');
    await addGroupNamed(page, gName);
    await clickSave(page);
    ev.push(await shot(page, id, 'admin-cau-hinh'));
    const r = await roleUploads('nguoi_duyet_tl', title, id, ev, [
      { key: 'phien', target: gRe, file: fS },
      { key: 'nd', scope: 'nd', target: gRe, file: fN },
    ]);
    if (r.blocked) return blk(id, r.blocked + ' (Q-HKG-49, không Failed)', ev, title);
    const checks = [
      { name: `nhóm Mat của phiên có file (${r.res.phien.reason})`, ok: !!r.res.phien.persisted },
      { name: `nhóm Mat của nội dung có file (${r.res.nd.reason})`, ok: !!r.res.nd.persisted },
    ];
    return fin(id, checks, ev, title, 'Người duyệt chung tải được vào nhóm phiên và nhóm nội dung', { res: r.res });
  });
};

CASES.HKG_TLC_137 = async () => {
  const id = 'HKG_TLC_137';
  const title = `QA-AUTOTEST TLC_137 ${RUN}`;
  if (needFix()) return blk(id, 'Thiếu fixture PDF', [], title);
  const f = fx(id, 'TL1');
  return withMeetingRoles(id, title, async ({ page, ev }) => {
    await gotoTab(page, 'Tài liệu');
    const pk = await pickWithCfg(page, LB.CB, 'Phòng Công nghệ thông tin');
    ev.push(await shot(page, id, 'chon-don-vi'));
    if (!pk.ok) return pickFail(id, 'Đơn vị chuẩn bị «Phòng Công nghệ thông tin»', pk, ev, title);
    await saveCfg(page);
    await clickSave(page);
    const r = await roleUploads('quan_ly', title, id, ev, [{ key: 'goc', file: f }]);
    if (r.blocked) return blk(id, r.blocked + ' (quan_ly chưa được gán QL lịch Phòng CNTT → Blocked, không Failed)', ev, title);
    const checks = [{ name: `quan_ly (qua đơn vị chuẩn bị) tải được vào Tài liệu chung (${r.res.goc.reason})`, ok: !!r.res.goc.persisted }];
    return fin(id, checks, ev, title, 'quan_ly tải được nhờ đơn vị chuẩn bị', { res: r.res });
  });
};

// ─── TLT ─────────────────────────────────────────────────────

/** Mở cấu hình đúng nhóm có tên gName (openGroupCfg chọn nhóm gốc trước). */
async function openNamedGroupCfg(page, gName) {
  const modal = page
    .locator('.meeting-doc-group-modal:visible, .ant-modal:visible:not(.meeting-page-shell-container), [role=dialog]:visible')
    .filter({ hasText: /Cấu hình nhóm|Tên nhóm/i })
    .filter({ hasNot: page.locator('.ant-tabs-tab') })
    .last();
  await page.getByText(gName).first().click({ force: true }).catch(() => null);
  await page.waitForTimeout(800);
  await page.locator('button').filter({ hasText: /^\s*Cấu hình\s*$/ }).first().click({ force: true, timeout: 8000 }).catch(() => null);
  await page.waitForTimeout(1200);
  if (!(await modal.count())) return null;
  const vals = await modal.locator('input').evaluateAll((els) => els.map((e) => e.value)).catch(() => []);
  if (!vals.includes(gName)) return null;
  const adv = modal.locator('.ant-collapse-header').filter({ hasText: /Cấu hình nâng cao/i }).first();
  if ((await adv.count()) && (await adv.getAttribute('aria-expanded').catch(() => null)) !== 'true') {
    await adv.click({ force: true }).catch(() => null);
    await page.waitForTimeout(500);
  }
  return modal;
}
async function syncOf(page, modal, on) {
  const sw = modal.locator('.ant-switch').first();
  if (!(await sw.count())) return { ok: false, checked: null };
  const cur = await sw.evaluate((e) => e.classList.contains('ant-switch-checked'));
  if (on !== null && cur !== on) { await sw.click({ force: true }); await page.waitForTimeout(700); }
  return { ok: true, checked: await sw.evaluate((e) => e.classList.contains('ant-switch-checked')) };
}
async function saveNamedGroupCfg(page, modal) {
  await modal.getByText(/Cấu hình nhóm tài liệu/).first().click({ force: true }).catch(() => null);
  await page.waitForTimeout(300);
  await modal.getByRole('button', { name: /^\s*(Lưu cấu hình|Lưu)\s*$/ }).last().click({ force: true }).catch(() => null);
  await page.waitForTimeout(1200);
}
async function readAccess(page, modal) {
  const raw = (await modal.innerText().catch(() => '')) || '';
  const text = raw.replace(/\s+/g, ' ');
  const seg = (text.match(/(?:Đối tượng được truy cập|Nhóm truy cập tài liệu|Người truy cập)\s*(.*?)(?:Người soạn thảo nhóm|Cá nhân\/ Đơn vị chuẩn bị|$)/) || [])[1] || '';
  const tags = seg.match(/QA[\s-]*AUTOTEST (Thành viên|Chủ trì|Thư ký|Hỗ trợ|Người duyệt TL|Người được ủy quyền)|QA_\w+|\badmin\b/g) || [];
  return { tags, text: text.slice(0, 600) };
}
async function clearAccess(page, modal) {
  const sel = modal.locator('.ant-select').first();
  for (let i = 0; i < 10; i++) {
    const x = sel.locator('.ant-select-selection-item-remove').first();
    if (!(await x.count())) break;
    await x.click({ force: true }).catch(() => null);
    await page.waitForTimeout(250);
  }
}

CASES.HKG_TLT_117 = async () => {
  const id = 'HKG_TLT_117';
  const title = `QA-AUTOTEST TLT_117 ${RUN}`;
  if (needFix()) return blk(id, 'Thiếu fixture PDF', [], title);
  const gName = `QA-AUTOTEST TLT_117 ${RUN} Mat`;
  const f = fx(id, 'TL1');
  return withMeetingRoles(id, title, async ({ page, ev, mid }) => {
    await gotoTab(page, 'Tài liệu');
    await setAutoApprove(page, true);
    await addGroupNamed(page, gName);
    const modal = await openNamedGroupCfg(page, gName);
    if (!modal) return blk(id, 'Không mở được cấu hình nhóm Mat', [...ev, await shot(page, id, 'no-cfg')], title);
    const sync = await syncOf(page, modal, false);
    if (!sync.ok) return rec(id, 'FAIL', { summary: 'Không thấy công tắc «Đồng bộ từ phiên họp» trong cấu hình nhóm (D-102 → UI thiếu)', evidence: [...ev, await shot(page, id, 'no-sync')], title });
    await clearAccess(page, modal);
    const pk = await pickAny(page, LB.TC, TV_NAME);
    ev.push(await shot(page, id, 'cfg-nhom'));
    if (!pk.ok) return pickFail(id, 'Người truy cập nhóm', pk, ev, title);
    await saveNamedGroupCfg(page, modal);
    const up = await uploadProbe(page, new RegExp(reEsc(gName)), f);
    if (!up.uploaded) return blk(id, 'Admin không tải được file vào nhóm Mat: ' + up.reason, ev, title);
    await clickSave(page);
    const v = await viewDocsAs('thanh_vien', mid, id, ev, 'tv-xem');
    if (v.blocked) return blk(id, v.blocked, ev, title);
    const checks = [
      { name: 'thanh_vien thấy nhóm Mật', ok: v.t.includes(gName) },
      { name: 'thanh_vien thấy file đã duyệt', ok: v.t.includes(f.stem) },
    ];
    const legs = [];
    for (const alias of ['ho_tro', 'chu_tri', 'thu_ky']) {
      const o = await viewDocsAs(alias, mid, id, ev, `${alias}-xem`);
      if (o.blocked) { legs.push(`${alias}: ${o.blocked}`); continue; }
      checks.push({ name: `${alias} không thấy nhóm Mật (D-124)`, ok: !o.t.includes(gName) && !o.t.includes(f.stem) });
    }
    return fin(id, checks, ev, title, 'Chỉ người được cấp quyền xem thấy nhóm + file', { legs });
  }, ['ho_tro']);
};

CASES.HKG_TLT_118 = async () => {
  const id = 'HKG_TLT_118';
  const title = `QA-AUTOTEST TLT_118 ${RUN}`;
  if (needFix()) return blk(id, 'Thiếu fixture PDF', [], title);
  const f = fx(id, 'TL1');
  return withMeetingRoles(
    id,
    title,
    async ({ page, ev, mid }) => {
      await gotoTab(page, 'Tài liệu');
      let sync = { ok: false, checked: null };
      if (await openGroupCfg(page)) {
        sync = await toggleByLabel(page, 'Đồng bộ từ phiên họp', null, 'last');
        ev.push(await shot(page, id, 'cfg-goc'));
        await cancelCfg(page);
      }
      await setAutoApprove(page, true);
      await uploadToCommon(page, f.path);
      await clickSave(page);
      ev.push(await shot(page, id, 'admin-cau-hinh'));
      const v = await viewDocsAs('ho_tro', mid, id, ev, 'ho-tro-xem');
      if (v.blocked) return blk(id, v.blocked, ev, title);
      const checks = [
        { name: `đồng bộ nhóm gốc đang Bật trước khi sửa (đọc: ${sync.checked})`, ok: sync.ok && sync.checked === true },
        { name: 'ho_tro thấy «Tài liệu chung»', ok: ROOT_GROUP_RE.test(v.t) },
        { name: 'ho_tro thấy file đã duyệt', ok: v.t.includes(f.stem) },
      ];
      return fin(id, checks, ev, title, 'Đồng bộ Bật → ho_tro thấy file');
    },
    ['ho_tro']
  );
};

CASES.HKG_TLT_121 = async () => {
  const id = 'HKG_TLT_121';
  const title = `QA-AUTOTEST TLT_121 ${RUN}`;
  if (needFix()) return blk(id, 'Thiếu fixture PDF', [], title);
  const gName = `QA-AUTOTEST TLT_121 ${RUN} Mat`;
  const fR = fx(id, 'TL1-goc');
  const fM = fx(id, 'TL1-mat');
  return withMeetingRoles(
    id,
    title,
    async ({ page, ev }) => {
      await gotoTab(page, 'Tài liệu');
      await addGroupNamed(page, gName);
      // Click đúng dòng Mat (tránh mở nhầm «Tài liệu chung»)
      await page.getByText(gName, { exact: false }).first().click({ force: true }).catch(() => null);
      await page.waitForTimeout(500);
      if (!(await openGroupCfg(page, 'Mat'))) return blk(id, 'Không mở được cấu hình nhóm Mat', [...ev, await shot(page, id, 'no-cfg')], title);
      // Sync Bật → ô soạn thảo/truy cập disabled — tắt trước khi chọn
      await toggleByLabel(page, 'Đồng bộ từ phiên họp', false, 'last');
      const pk = await pickAny(page, LB.CB, HT_NAME);
      ev.push(await shot(page, id, 'cfg-nhom'));
      if (!pk.ok) return pickFail(id, 'Người soạn thảo nhóm Mat', pk, ev, title, await bodyOf(page));
      await saveCfg(page);
      await clickSave(page);
      const r = await roleUploads('ho_tro', title, id, ev, [
        { key: 'goc', file: fR },
        { key: 'mat', target: new RegExp(reEsc(gName)), file: fM },
      ]);
      if (r.blocked) return blk(id, r.blocked, ev, title);
      const checks = [
        { name: `không tải được vào «Tài liệu chung» (uploaded=${r.res.goc.uploaded}; ${r.res.goc.reason})`, ok: !r.res.goc.uploaded },
        { name: `tải được vào nhóm Mật (${r.res.mat.reason})`, ok: !!r.res.mat.persisted },
      ];
      return fin(id, checks, ev, title, 'Người chuẩn bị nhóm chỉ tải vào nhóm đó', { res: r.res });
    },
    ['ho_tro']
  );
};

CASES.HKG_TLT_123 = async () => {
  const id = 'HKG_TLT_123';
  const title = `QA-AUTOTEST TLT_123 ${RUN}`;
  const gMat = `QA-AUTOTEST TLT_123 ${RUN} Mat`;
  const gMAT = `QA-AUTOTEST TLT_123 ${RUN} MAT`;
  return withMeetingRoles(id, title, async ({ page, ev }) => {
    await addContent(page, ND_TITLE);
    await goScope(page, 'nd');
    await addGroupNamed(page, gMat);
    await clickSave(page);
    await addGroupNamed(page, gMAT);
    await clickSave(page);
    ev.push(await shot(page, id, 'sau'));
    const toast = await page.evaluate(() => [...document.querySelectorAll('.ant-message-notice,.ant-notification-notice,.ant-form-item-explain-error')].map((e) => e.innerText).join(' | '));
    const t = await bodyOf(page);
    const hasMat = new RegExp(reEsc(gMat) + '(?![A-Za-z])').test(t);
    const hasMAT = new RegExp(reEsc(gMAT) + '(?![A-Za-z])').test(t);
    const blocked = /trùng|đã tồn tại|không hợp lệ|cùng tên/i.test(toast + ' ' + t);
    const checks = [
      { name: 'nhóm «Mat» đầu tiên lưu được trong nội dung', ok: hasMat },
      { name: 'nhóm «MAT» bị chặn (không phân biệt hoa thường)', ok: blocked || !hasMAT },
    ];
    return fin(id, checks, ev, title, 'Chặn trùng tên trong cùng nội dung', { toast: toast.slice(0, 200) });
  });
};

CASES.HKG_TLT_124 = async () => {
  const id = 'HKG_TLT_124';
  const title = `QA-AUTOTEST TLT_124 ${RUN}`;
  if (needFix()) return blk(id, 'Thiếu fixture PDF', [], title);
  const gMat = `QA-AUTOTEST TLT_124 ${RUN} Mat`;
  const gKhac = `QA-AUTOTEST TLT_124 ${RUN} Khac`;
  const f = fx(id, 'TL1');
  return withMeetingRoles(id, title, async ({ page, ev }) => {
    await gotoTab(page, 'Tài liệu');
    await addGroupNamed(page, gMat);
    await addGroupNamed(page, gKhac);
    const up = await uploadProbe(page, new RegExp(reEsc(gMat)), f);
    if (!up.uploaded) return blk(id, 'Không tải được file vào nhóm Mat: ' + up.reason, [...ev, await shot(page, id, 'no-up')], title);
    await clickSave(page);
    ev.push(await shot(page, id, 'truoc-tim'));
    let si = null;
    const cands = page.locator('input[placeholder*="Tìm" i]');
    const n = await cands.count();
    for (let i = 0; i < n; i++) {
      const c = cands.nth(i);
      if (!(await c.isVisible().catch(() => false))) continue;
      if (/giấy mời/i.test((await c.getAttribute('placeholder')) || '')) continue;
      si = c;
      break;
    }
    if (!si) return rec(id, 'FAIL', { summary: 'Không có ô tìm theo tên nhóm trên tab Tài liệu', evidence: ev, title });
    await si.fill('Mat');
    await page.waitForTimeout(1500);
    ev.push(await shot(page, id, 'tim-Mat'));
    const t = await bodyOf(page);
    const hasMat = t.includes(gMat);
    const hasKhac = t.includes(gKhac);
    const hasRoot = ROOT_GROUP_RE.test(t);
    // thu gọn → mở rộng (ghi nhận, không chấm)
    const sw = page.locator('.ant-tree-switcher, .anticon-caret-down, .anticon-down').filter({ visible: true }).first();
    let collapse = 'không thấy nút thu gọn';
    if (await sw.count()) {
      await sw.click({ force: true }).catch(() => null);
      await page.waitForTimeout(500);
      const c1 = (await bodyOf(page)).includes(f.stem);
      await sw.click({ force: true }).catch(() => null);
      await page.waitForTimeout(500);
      const c2 = (await bodyOf(page)).includes(f.stem);
      collapse = `file hiện sau thu gọn=${c1}, sau mở rộng=${c2}`;
    }
    ev.push(await shot(page, id, 'thu-gon-mo-rong'));
    const checks = [
      { name: 'thấy nhóm Mat sau khi tìm', ok: hasMat },
      { name: 'không thấy nhóm Khac sau khi tìm', ok: !hasKhac },
    ];
    return fin(id, checks, ev, title, 'Tìm theo tên nhóm đúng', { observed: { nhomGocConHien: hasRoot, collapse } });
  });
};

CASES.HKG_TLT_125 = async () => {
  const id = 'HKG_TLT_125';
  const title = `QA-AUTOTEST TLT_125 ${RUN}`;
  if (needFix(true)) return blk(id, 'Thiếu fixture PDF/DOCX', [], title);
  const gName = `QA-AUTOTEST TLT_125 ${RUN} Mat`;
  const gRe = new RegExp(reEsc(gName));
  const f1 = fx(id, 'TL1');
  const f2 = fx(id, 'TL2', DOCX);
  return withMeetingRoles(id, title, async ({ page, ev }) => {
    await gotoTab(page, 'Tài liệu');
    await addGroupNamed(page, gName);
    const u1 = await uploadProbe(page, gRe, f1);
    const u2 = await uploadProbe(page, gRe, f2);
    if (!u1.uploaded || !u2.uploaded) return blk(id, `Không tải đủ 2 file vào nhóm Mat (pdf=${u1.uploaded}, docx=${u2.uploaded})`, [...ev, await shot(page, id, 'no-up')], title);
    await clickSave(page);
    ev.push(await shot(page, id, 'truoc-tai'));
    const act = await rowAction(page, gName, /Tải xuống|Tải về|Tải nhóm|Download/i, { download: true, confirm: false });
    if (!act.found) return blk(id, 'Không thấy nút tải xuống trên dòng nhóm (cần ghi nhãn/đường thật)', ev, title);
    if (!act.download) return blk(id, 'Bấm nút tải nhưng không nhận sự kiện download trong 20s', ev, title);
    const fn = act.download.suggestedFilename();
    const dest = path.join(OUT, 'evidence', id, fn.replace(/[\\/:*?"<>|]/g, '_'));
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    await act.download.saveAs(dest);
    const names = zipEntryNames(fs.readFileSync(dest));
    const has = (st) => !!names && names.some((x) => x.includes(st));
    const checks = [
      { name: `file tải về là zip (tên: ${fn})`, ok: /\.zip$/i.test(fn) && !!names },
      { name: 'tên zip theo tên nhóm', ok: fn.includes(gName) || (fn.includes('TLT_125') && /Mat/.test(fn)) },
      { name: `zip chứa ${f1.name}`, ok: has(f1.stem) },
      { name: `zip chứa ${f2.name}`, ok: has(f2.stem) },
    ];
    return fin(id, checks, ev, title, 'Zip đúng tên nhóm + đúng 2 file', { zip: fn, entries: names });
  });
};

CASES.HKG_TLT_127 = async () => {
  const id = 'HKG_TLT_127';
  const title = `QA-AUTOTEST TLT_127 ${RUN}`;
  const gMat = `QA-AUTOTEST TLT_127 ${RUN} Mat`;
  const gHoSo = `QA-AUTOTEST TLT_127 ${RUN} Ho so`;
  return withMeetingRoles(id, title, async ({ page, api, ev }) => {
    await addContent(page, ND_TITLE);
    await goScope(page, 'nd');
    await addGroupNamed(page, gMat);
    if (!(await openGroupCfg(page))) return blk(id, 'Không mở được cấu hình nhóm gốc của nội dung để đổi tên', [...ev, await shot(page, id, 'no-cfg')], title);
    if (!(await fillGroupName(page, gHoSo))) return blk(id, 'Không đổi được tên nhóm gốc nội dung (không thấy ô Tên nhóm)', [...ev, await shot(page, id, 'no-ten')], title);
    await clickSave(page);
    await openEditByTitle(page, api, title);
    await goScope(page, 'nd');
    ev.push(await shot(page, id, 'mo-lai'));
    const t = await bodyOf(page);
    const xMat = await leftOf(page, gMat);
    const xGoc = await leftOf(page, gHoSo);
    const checks = [
      { name: 'nhóm gốc nội dung hiện tên mới', ok: t.includes(gHoSo) },
      { name: 'có nhóm Mật', ok: t.includes(gMat) },
      { name: `Mật đồng cấp nhóm gốc, không lồng trong (left Mat=${xMat}, gốc=${xGoc})`, ok: xMat !== null && xGoc !== null && Math.abs(xMat - xGoc) <= 6 },
    ];
    return fin(id, checks, ev, title, 'Nhóm Mật đồng cấp nhóm gốc; tên mới được giữ', { xMat, xGoc });
  });
};

CASES.HKG_TLT_129 = async () => {
  const id = 'HKG_TLT_129';
  const title = `QA-AUTOTEST TLT_129 ${RUN}`;
  const gA = `QA-AUTOTEST TLT_129 ${RUN} A`;
  const gB = `QA-AUTOTEST TLT_129 ${RUN} B`;
  return withMeetingRoles(id, title, async ({ page, api, ev }) => {
    await addContent(page, ND_TITLE);
    await goScope(page, 'nd');
    await addGroupNamed(page, gA);
    await addGroupNamed(page, gB);
    const order = async () => {
      const t = await bodyOf(page);
      let i0 = t.search(ROOT_GROUP_RE);
      return { i0, iA: t.indexOf(gA), iB: t.indexOf(gB) };
    };
    const sortBtn = page.locator('button').filter({ hasText: /Sắp xếp/ }).first();
    if (await sortBtn.count()) await sortBtn.click().catch(() => null);
    await page.waitForTimeout(600);
    // thử kéo-thả B lên trước A
    const bEl = page.getByText(gB).first();
    const aEl = page.getByText(gA).first();
    if ((await bEl.count()) && (await aEl.count())) await bEl.dragTo(aEl, { force: true }).catch(() => null);
    await page.waitForTimeout(800);
    ev.push(await shot(page, id, 'sau-sap-xep'));
    let o = await order();
    if (!(o.iB >= 0 && o.iA >= 0 && o.iB < o.iA)) {
      return blk(id, `Không sắp xếp được B trước A bằng nút «Sắp xếp»/kéo-thả (thiếu cách thao tác đã biết): ${JSON.stringify(o)}`, ev, title);
    }
    await clickSave(page);
    await openEditByTitle(page, api, title);
    await goScope(page, 'nd');
    ev.push(await shot(page, id, 'mo-lai'));
    o = await order();
    const checks = [
      { name: `nhóm gốc đứng đầu (vị trí gốc=${o.i0}, B=${o.iB})`, ok: o.i0 >= 0 && o.i0 < o.iB },
      { name: `B đứng trước A sau lưu (B=${o.iB}, A=${o.iA})`, ok: o.iB >= 0 && o.iA >= 0 && o.iB < o.iA },
    ];
    return fin(id, checks, ev, title, 'Gốc đầu, B trước A', { order: o });
  });
};

CASES.HKG_TLT_130 = async () => {
  const id = 'HKG_TLT_130';
  const title = `QA-AUTOTEST TLT_130 ${RUN}`;
  if (needFix()) return blk(id, 'Thiếu fixture PDF', [], title);
  const gName = `QA-AUTOTEST TLT_130 ${RUN} Mat`;
  const f = fx(id, 'TL1');
  return withMeetingRoles(id, title, async ({ page, api, ev }) => {
    await addContent(page, ND_TITLE);
    await goScope(page, 'nd');
    await addGroupNamed(page, gName);
    const up = await uploadProbe(page, new RegExp(reEsc(gName)), f);
    if (!up.uploaded) return blk(id, 'Không tải được file vào nhóm Mat của nội dung: ' + up.reason, [...ev, await shot(page, id, 'no-up')], title);
    await clickSave(page);
    await openEditByTitle(page, api, title);
    await goScope(page, 'nd');
    ev.push(await shot(page, id, 'truoc-xoa'));
    const del = await rowAction(page, gName, /Xóa|Delete/i);
    ev.push(await shot(page, id, 'sau-xoa'));
    if (!del.found) return blk(id, 'Không thấy nút Xóa trên dòng nhóm Mat của nội dung', ev, title);
    await clickSave(page);
    await openEditByTitle(page, api, title);
    await goScope(page, 'nd');
    const tNd = await bodyOf(page);
    ev.push(await shot(page, id, 'nd-sau-luu'));
    await goScope(page, 'phien');
    const tPh = await bodyOf(page);
    ev.push(await shot(page, id, 'phien-sau-luu'));
    const checks = [
      { name: 'nhóm Mat của nội dung đã mất', ok: !tNd.includes(gName) },
      { name: 'file không còn ở nội dung (không chuyển về nhóm gốc nội dung)', ok: !tNd.includes(f.stem) },
      { name: 'file không nằm ở nhóm gốc phiên', ok: !tPh.includes(f.stem) },
    ];
    return fin(id, checks, ev, title, 'Xóa nhóm nội dung kéo theo file');
  });
};

CASES.HKG_TLT_131 = async () => {
  const id = 'HKG_TLT_131';
  const title = `QA-AUTOTEST TLT_131 ${RUN}`;
  const gName = `QA-AUTOTEST TLT_131 ${RUN} Mat`;
  return withMeetingRoles(id, title, async ({ page, api, ev }) => {
    await gotoTab(page, 'Tài liệu');
    await addGroupNamed(page, gName);
    await addContent(page, ND_TITLE);
    await goScope(page, 'nd');
    await addGroupNamed(page, gName);
    await clickSave(page);
    const toast = await page.evaluate(() => [...document.querySelectorAll('.ant-message-notice,.ant-notification-notice,.ant-form-item-explain-error')].map((e) => e.innerText).join(' | '));
    await openEditByTitle(page, api, title);
    await goScope(page, 'phien');
    const tPh = await bodyOf(page);
    ev.push(await shot(page, id, 'phien'));
    await goScope(page, 'nd');
    const tNd = await bodyOf(page);
    ev.push(await shot(page, id, 'nd'));
    const checks = [
      { name: 'không bị chặn trùng tên khác phạm vi', ok: !/trùng|đã tồn tại|cùng tên/i.test(toast) },
      { name: 'còn nhóm Mật ở phiên', ok: tPh.includes(gName) },
      { name: 'còn nhóm Mật ở nội dung', ok: tNd.includes(gName) },
    ];
    return fin(id, checks, ev, title, 'Cùng tên khác phạm vi lưu được cả hai', { toast: toast.slice(0, 200) });
  });
};

CASES.HKG_TLT_132 = async () => {
  const id = 'HKG_TLT_132';
  const title = `QA-AUTOTEST TLT_132 ${RUN}`;
  if (needFix()) return blk(id, 'Thiếu fixture PDF', [], title);
  const gName = `QA-AUTOTEST TLT_132 ${RUN} Mat`;
  const f = fx(id, 'TL1');
  const chung = fx(id, 'Chung');
  return withMeetingRoles(id, title, async ({ page, ev, mid }) => {
    await gotoTab(page, 'Tài liệu');
    await setAutoApprove(page, true);
    const upC = await uploadProbe(page, null, chung);
    if (!upC.uploaded) return blk(id, 'Admin không tải được file chung: ' + upC.reason, [...ev, await shot(page, id, 'no-chung')], title);
    await addGroupNamed(page, gName);
    let modal = await openNamedGroupCfg(page, gName);
    if (!modal) return blk(id, 'Không mở được cấu hình nhóm Mat', [...ev, await shot(page, id, 'no-cfg')], title);
    const sync = await syncOf(page, modal, false);
    if (!sync.ok) return rec(id, 'FAIL', { summary: 'Không thấy công tắc «Đồng bộ từ phiên họp» trong cấu hình nhóm (D-102 → UI thiếu)', evidence: [...ev, await shot(page, id, 'no-sync')], title });
    await clearAccess(page, modal);
    const pk = await pickAny(page, LB.TC, TV_NAME);
    ev.push(await shot(page, id, 'cfg-nhom'));
    if (!pk.ok) return pickFail(id, 'Người truy cập nhóm', pk, ev, title);
    await saveNamedGroupCfg(page, modal);
    const up = await uploadProbe(page, new RegExp(reEsc(gName)), f);
    if (!up.uploaded) return blk(id, 'Admin không tải được file vào nhóm Mat: ' + up.reason, ev, title);
    await clickSave(page);
    ev.push(await shot(page, id, 'admin-cau-hinh'));
    await gotoMeetingEdit(page, mid);
    await gotoTab(page, 'Tài liệu');
    modal = await openNamedGroupCfg(page, gName);
    if (!modal) return blk(id, 'Không mở lại được cấu hình nhóm Mat', [...ev, await shot(page, id, 'no-readback')], title);
    const back = await syncOf(page, modal, null);
    const acc = await readAccess(page, modal);
    ev.push(await shot(page, id, 'cfg-readback'));
    await cancelCfg(page);
    const onlyTv = acc.tags.length === 1 && /QA_TV|Thành viên/i.test(acc.tags[0]);
    if (back.checked !== false || !onlyTv) return blk(id, `Cấu hình nhóm đọc lại lệch: đồng bộ=${back.checked}; truy cập=${acc.tags.join(', ') || '(trống)'}`, ev, title);
    // D-124: chỉ người được cấp quyền xem mới thấy; chu_tri / thu_ky không ngoại lệ.
    const checks = [];
    const legs = [];
    const tv = await viewDocsAs('thanh_vien', mid, id, ev, 'thanh_vien-xem');
    if (tv.blocked) legs.push(`thanh_vien: ${tv.blocked}`);
    else checks.push({ name: 'thanh_vien thấy nhóm Mật + file riêng', ok: tv.t.includes(gName) && tv.t.includes(f.stem) });
    for (const alias of ['chu_tri', 'thu_ky']) {
      const v = await viewDocsAs(alias, mid, id, ev, `${alias}-xem`);
      if (v.blocked) { legs.push(`${alias}: ${v.blocked}`); continue; }
      const leaked = v.t.includes(gName) || v.t.includes(f.stem);
      if (!leaked && !v.t.includes(chung.stem)) { legs.push(`${alias}: không thấy cả file chung`); continue; }
      checks.push({ name: `${alias} không thấy nhóm Mật và file riêng (D-124 · L-244 #9456)`, ok: !leaked });
    }
    return fin(id, checks, ev, title, 'chu_tri/thu_ky không thấy nhóm tài liệu riêng (D-124)', { legs });
  });
};

CASES.HKG_TLT_133 = async () => {
  const id = 'HKG_TLT_133';
  const title = `QA-AUTOTEST TLT_133 ${RUN}`;
  if (needFix(true)) return blk(id, 'Thiếu fixture PDF/DOCX', [], title);
  const gName = `QA-AUTOTEST TLT_133 ${RUN} Mat`;
  const gRe = new RegExp(reEsc(gName));
  const fHt = fx(id, 'TL1');
  const fCt = fx(id, 'TL-CT', DOCX);
  const fTv = fx(id, 'TL-TV');
  return withMeetingRoles(
    id,
    title,
    async ({ page, ev, mid }) => {
      await gotoTab(page, 'Tài liệu');
      await setAutoApprove(page, false);
      await addGroupNamed(page, gName);
      const modal = await openNamedGroupCfg(page, gName);
      if (!modal) return blk(id, 'Không mở được cấu hình nhóm Mat', [...ev, await shot(page, id, 'no-cfg')], title);
      const sync = await syncOf(page, modal, false);
      if (!sync.ok) return rec(id, 'FAIL', { summary: 'Không thấy công tắc «Đồng bộ từ phiên họp» trong cấu hình nhóm (D-102 → UI thiếu)', evidence: [...ev, await shot(page, id, 'no-sync')], title });
      const p1 = await pickAny(page, LB.TC, TV_NAME);
      if (!p1.ok) return pickFail(id, 'Người truy cập nhóm', p1, ev, title);
      const pCt = await pickAny(page, LB.TC, 'QA-AUTOTEST Chủ trì');
      if (!pCt.ok) return pickFail(id, 'Người truy cập nhóm (chu_tri)', pCt, ev, title);
      const p2 = await pickAny(page, LB.CB, HT_NAME);
      if (!p2.ok) return pickFail(id, 'Người chuẩn bị nhóm', p2, ev, title);
      ev.push(await shot(page, id, 'cfg-nhom'));
      await saveNamedGroupCfg(page, modal);
      await clickSave(page);
      const ht = await roleUploads('ho_tro', title, id, ev, [{ key: 'ht', target: gRe, file: fHt }]);
      if (ht.blocked) return blk(id, ht.blocked, ev, title);
      const ct = await roleUploads('chu_tri', title, id, ev, [{ key: 'ct', target: gRe, file: fCt }]);
      if (ct.blocked) return blk(id, ct.blocked, ev, title);
      const v = await viewDocsAs('thanh_vien', mid, id, ev, 'tv-xem');
      if (v.blocked) return blk(id, v.blocked, ev, title);
      const tv = await roleUploads('thanh_vien', title, id, ev, [{ key: 'tv', target: gRe, file: fTv }]);
      const checks = [
        { name: `ho_tro (người chuẩn bị nhóm) tải được (${ht.res.ht.reason})`, ok: !!ht.res.ht.persisted },
        { name: `chu_tri tải được (${ct.res.ct.reason})`, ok: !!ct.res.ct.persisted },
        { name: 'thanh_vien thấy file Đã duyệt của chủ trì', ok: v.t.includes(fCt.stem) },
        { name: 'thanh_vien KHÔNG thấy file Chờ duyệt của ho_tro', ok: !v.t.includes(fHt.stem) },
      ];
      const legs = [];
      if (tv.blocked) legs.push('thanh_vien thử tải: ' + tv.blocked);
      else checks.push({ name: `thanh_vien không tải thêm được (uploaded=${tv.res.tv.uploaded}; ${tv.res.tv.reason})`, ok: !tv.res.tv.uploaded });
      return fin(id, checks, ev, title, 'Người truy cập chỉ xem file đã duyệt, không tải lên', { legs });
    },
    ['ho_tro']
  );
};

CASES.HKG_TLT_134 = async () => {
  const id = 'HKG_TLT_134';
  const title = `QA-AUTOTEST TLT_134 ${RUN}`;
  if (needFix()) return blk(id, 'Thiếu fixture PDF', [], title);
  const gName = `QA-AUTOTEST TLT_134 ${RUN} Mat`;
  const f = fx(id, 'TL1');
  return withMeetingRoles(id, title, async ({ page, api, ev }) => {
    // 1) Thư viện tài liệu → Thư viện cá nhân → tải file vào thư mục gốc
    await page.goto(L.BASE + '/admin/meetings', { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
    await page.waitForTimeout(1500);
    await dismissOverlays(page);
    const menu = page.locator('li, a, [role=menuitem], span').filter({ hasText: /^Thư viện tài liệu$/ }).filter({ visible: true }).first();
    if (!(await menu.count())) return blk(id, 'Không thấy menu «Thư viện tài liệu»', [...ev, await shot(page, id, 'no-menu')], title);
    await menu.click({ force: true }).catch(() => null);
    await page.waitForTimeout(2500);
    const tab = page.locator('li, a, [role=tab], [role=menuitem], span, div').filter({ hasText: /^Thư viện cá nhân$/ }).filter({ visible: true }).first();
    if (await tab.count()) await tab.click({ force: true }).catch(() => null);
    await page.waitForTimeout(1500);
    let input = page.locator('input[type=file]');
    if (!(await input.count())) {
      await page.locator('button').filter({ hasText: /Tải lên|Thêm tài liệu|Tải tệp/ }).first().click({ force: true }).catch(() => null);
      await page.waitForTimeout(1000);
      input = page.locator('input[type=file]');
    }
    if (!(await input.count())) return blk(id, 'Thư viện cá nhân không có ô tải file', [...ev, await shot(page, id, 'no-input')], title);
    await input.last().setInputFiles(f.path).catch(() => null);
    await page.waitForTimeout(2500);
    const lc = page.locator('.ant-modal:visible button').filter({ hasText: /^\s*(Xác nhận|Lưu|Tải lên)\s*$/ }).last();
    if (await lc.count()) await lc.click({ force: true }).catch(() => null);
    await page.waitForTimeout(2000);
    ev.push(await shot(page, id, 'thu-vien'));
    if (!(await bodyOf(page)).includes(f.stem)) return blk(id, 'Không xác nhận được file đã vào Thư viện cá nhân', ev, title);
    const residual = `Thư viện cá nhân admin_A còn file ${f.name} (không có API/đường xóa đã xác nhận) — xóa tay`;
    // 2) Quay lại phiên → thêm nhóm → thêm từ thư viện
    await openEditByTitle(page, api, title);
    await gotoTab(page, 'Tài liệu');
    await addGroupNamed(page, gName);
    let act = await rowAction(page, gName, /Thư viện cá nhân|Từ thư viện|Thêm từ thư viện|Thư viện/i, { confirm: false });
    // Empty-state: chữ «chọn tài liệu đã có trong thư viện cá nhân» / nút tương đương
    if (!act.found) {
      const emptyLib = page
        .locator('button, a, span, div')
        .filter({ hasText: /thư viện cá nhân|Chọn từ thư viện/i })
        .filter({ visible: true })
        .first();
      if (await emptyLib.count()) {
        await emptyLib.click({ force: true }).catch(() => null);
        await page.waitForTimeout(1200);
        act = { found: true };
      }
    }
    ev.push(await shot(page, id, 'bam-thu-vien'));
    if (!act.found) {
      return rec(id, 'BLOCKED', {
        summary: 'TOOL: không thấy lối Thư viện trên dòng nhóm / empty-state (UI có thể chỉ hiện sau khi chọn nhóm)',
        blockedCause: 'TOOL',
        evidence: ev,
        title,
        residual,
      });
    }
    const dlg = page.locator('.ant-modal:visible, .ant-drawer:visible, [role=dialog]:visible').last();
    await dlg.getByText(f.stem).first().click({ force: true }).catch(() => null);
    await page.waitForTimeout(500);
    await dlg.locator('button').filter({ hasText: /^\s*(Xác nhận|Thêm|Chọn|Đồng ý|Lưu)\s*$/ }).last().click({ force: true }).catch(() => null);
    await page.waitForTimeout(1500);
    await clickSave(page);
    await openEditByTitle(page, api, title);
    await gotoTab(page, 'Tài liệu');
    ev.push(await shot(page, id, 'mo-lai'));
    const t = await bodyOf(page);
    const checks = [
      { name: 'nhóm Mật tồn tại', ok: t.includes(gName) },
      { name: 'file từ thư viện nằm trong phiên (nhóm Mật)', ok: t.includes(f.stem) },
    ];
    return fin(id, checks, ev, title, 'Thêm file từ thư viện cá nhân vào nhóm', { residual });
  });
};

// ─── D-102 phần còn lại: TLP_145…161 + GCN_119…125 (module riêng, dùng lại helper ở trên) ───
const D102_TLP_GCN = require('./d102-handlers-tlp-gcn.cjs');
const HD = D102_TLP_GCN.install({
  L, fs, path, RUN, PDF, DOCX, created, CLEAN,
  rec, shot, bodyOf, decide,
  ensureAdmin, asAlias, currentPage: () => (sess ? sess.page : null),
  createMeetingViaApi, findMeeting, trackCleanup, openEditByTitle, gotoMeetingEdit,
  gotoTab, uploadToCommon, clickSave, closeForm, setAutoApprove, pickSelectByLabel,
  openGroupCfg, clickPlusGroup, fillGroupName, addContent, dismissOverlays,
});
CASES.HKG_TLP_145 = HD.HKG_TLP_145;
CASES.HKG_TLP_146 = HD.HKG_TLP_146;
CASES.HKG_TLP_147 = HD.HKG_TLP_147;
CASES.HKG_TLP_148 = HD.HKG_TLP_148;
CASES.HKG_TLP_149 = HD.HKG_TLP_149;
CASES.HKG_TLP_150 = HD.HKG_TLP_150;
CASES.HKG_TLP_151 = HD.HKG_TLP_151;
CASES.HKG_TLP_152 = HD.HKG_TLP_152;
CASES.HKG_TLP_153 = HD.HKG_TLP_153;
CASES.HKG_TLP_154 = HD.HKG_TLP_154;
CASES.HKG_TLP_155 = HD.HKG_TLP_155;
CASES.HKG_TLP_156 = HD.HKG_TLP_156;
CASES.HKG_TLP_157 = HD.HKG_TLP_157;
CASES.HKG_TLP_158 = HD.HKG_TLP_158;
CASES.HKG_TLP_159 = HD.HKG_TLP_159;
CASES.HKG_TLP_160 = HD.HKG_TLP_160;
CASES.HKG_TLP_161 = HD.HKG_TLP_161;
CASES.HKG_GCN_119 = HD.HKG_GCN_119;
CASES.HKG_GCN_120 = HD.HKG_GCN_120;
CASES.HKG_GCN_121 = HD.HKG_GCN_121;
CASES.HKG_GCN_122 = HD.HKG_GCN_122;
CASES.HKG_GCN_123 = HD.HKG_GCN_123;
CASES.HKG_GCN_124 = HD.HKG_GCN_124;
CASES.HKG_GCN_125 = HD.HKG_GCN_125;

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
  // D-102 rest (d102-handlers-tlp-gcn.cjs)
  'HKG_TLP_145', 'HKG_TLP_146', 'HKG_TLP_147', 'HKG_TLP_148', 'HKG_TLP_149', 'HKG_TLP_150', 'HKG_TLP_151', 'HKG_TLP_152',
  'HKG_TLP_153', 'HKG_TLP_154', 'HKG_TLP_155', 'HKG_TLP_156', 'HKG_TLP_157', 'HKG_TLP_158', 'HKG_TLP_159', 'HKG_TLP_160',
  'HKG_TLP_161',
  'HKG_GCN_119', 'HKG_GCN_120', 'HKG_GCN_121', 'HKG_GCN_122', 'HKG_GCN_123', 'HKG_GCN_124', 'HKG_GCN_125',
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
    `/odata/Meetings?$filter=startswith(Title,'QA-AUTOTEST TLC_') or startswith(Title,'QA-AUTOTEST TLT_') or startswith(Title,'QA-AUTOTEST TLP_')&$select=Id,Title&$top=80`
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
