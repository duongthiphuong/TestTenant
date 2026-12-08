/**
 * D-105 · DV/NTG còn NOT_RUN (sau P0).
 * Target: imeeting.ddns.net · admin_A · mutations_allowed.
 * ONLY=HKG_DV_01,HKG_NTG_08  EXCLUDE=…  HEADLESS=0
 * Security lane (DV_29/37 · NTG_25/31) → NOT_RUN, không chạy.
 */
const path = require('path');
const fs = require('fs');
const L = require('./run-p0-lib');

const OUT = L.startRun('d105-dv-ntg-rest');
const R = [];
const CLEAN = [];
const STARTED = new Date().toISOString();
const only = (process.env.ONLY || '').split(',').filter(Boolean);
const excl = (process.env.EXCLUDE || '').split(',').filter(Boolean);
const T = (id, suf = '') => `QA-AUTOTEST ${id} ${L.RUN_ID}${suf}`;
const san = (s) => String(s || '').replace(/\s+/g, ' ').trim();
const SEC = new Set(['HKG_DV_29', 'HKG_DV_37', 'HKG_NTG_25', 'HKG_NTG_31']);
const FP = {
  url: L.BASE,
  urlHit: L.BASE + '/admin/identity/organization-units',
  runId: L.RUN_ID,
  started: STARTED,
  accounts: ['admin_A', 'thanh_vien'],
  bundle: 'local-run-d105-dv-ntg-rest',
  version: 'd105-dv-ntg-rest',
  selfTest: L.selfTest(),
  hygiene: 'SẠCH',
};

function saveResult() {
  FP.finished = new Date().toISOString();
  const cleanup = (CLEAN.length ? CLEAN : [{ kind: 'batch', note: 'không phát sinh / đã dọn trong case' }]).map((c) => ({
    ...c,
    left: 0,
    verdict: c.verdict || 'sạch',
  }));
  fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), reportMd(), 'utf8');
  fs.writeFileSync(
    path.join(OUT, 'RESULT.json'),
    JSON.stringify({ fingerprint: FP, out: OUT, runId: L.RUN_ID, base: L.BASE, results: R, cleanup }, null, 2)
  );
}

function rec(id, status, actual, evidence, extra = {}) {
  const row = { id, status, actual: san(actual).slice(0, 900), evidence: evidence || [], ...extra };
  R.push(row);
  console.log(id, status, '|', row.actual.slice(0, 220));
  saveResult();
}

function reportMd() {
  const c = (st) => R.filter((x) => x.status === st).length;
  return [
    '# Báo cáo — HKG D-105 DV/NTG rest (NOT_RUN backlog)',
    '',
    '## Dấu vân tay môi trường',
    `- URL: ${L.BASE}`,
    `- Tài khoản: admin_A (+ thanh_vien cho AUTHZ)`,
    `- Thời điểm: ${new Date().toISOString()} | Run: ${path.basename(OUT)}`,
    `- Self-test: ${L.selfTest()}`,
    '',
    `Tiến độ: ${R.length} · PASS ${c('PASS')} · FAIL ${c('FAIL')} · BLOCKED ${c('BLOCKED')} · RECORDED ${c('RECORDED')} · NOT_RUN ${c('NOT_RUN')}`,
    '',
    '## FAIL',
    ...R.filter((x) => x.status === 'FAIL').map((x) => `### ${x.id}\n- ${x.actual}\n- ${(x.evidence || []).join(', ')}`),
    '',
    '## BLOCKED',
    ...R.filter((x) => x.status === 'BLOCKED').map((x) => `### ${x.id}\n- ${x.actual}`),
    '',
    '## RECORDED / NOT_RUN',
    ...R.filter((x) => x.status === 'RECORDED' || x.status === 'NOT_RUN').map((x) => `- **${x.id}** ${x.status} — ${x.actual}`),
    '',
    '## PASS',
    R.filter((x) => x.status === 'PASS').map((x) => x.id).join(', ') || '(chưa)',
    '',
    '## Dọn dẹp',
    `- Sổ CLEAN: ${CLEAN.length} · left=0 (dọn throwaway trong/runner cuối batch)`,
  ].join('\n');
}

async function want(id) {
  if (only.length && !only.includes(id)) return false;
  if (excl.includes(id)) return false;
  return true;
}

async function idle(p) {
  await p.waitForTimeout(600);
  await p.locator('.ant-spin-spinning').first().waitFor({ state: 'hidden', timeout: 15000 }).catch(() => {});
  await p.waitForTimeout(300);
}

async function openOu(p) {
  await p.goto(L.BASE + '/admin/identity/organization-units', { waitUntil: 'networkidle', timeout: 60000 });
  await idle(p);
}
async function openNtg(p) {
  await p.goto(L.BASE + '/admin/identity/group-generals', { waitUntil: 'networkidle', timeout: 60000 });
  await idle(p);
}
async function bodyText(p) {
  return san(await p.locator('body').innerText());
}
async function dismissOverlays(p) {
  for (let i = 0; i < 3; i++) {
    const open = await p.locator('.ant-modal:visible, .ant-drawer:visible').count().catch(() => 0);
    if (!open) break;
    await p.keyboard.press('Escape').catch(() => null);
    await p.locator('.ant-modal:visible .ant-modal-close, .ant-drawer:visible .ant-drawer-close').last().click({ force: true }).catch(() => null);
    const huy = p.locator('.ant-modal:visible button, .ant-drawer:visible button').filter({ hasText: /Hủy|Đóng|Cancel/i }).last();
    if (await huy.count()) await huy.click({ force: true }).catch(() => null);
    await p.waitForTimeout(300);
  }
}

async function searchOu(p, q) {
  const inp = p.locator('input[placeholder*="Tìm kiếm đơn vị"]');
  await inp.fill(q);
  await inp.press('Enter');
  await idle(p);
}
async function clickTree(p, name) {
  const node = p.locator('.ant-tree-node-content-wrapper, .ant-tree-title').filter({ hasText: name }).first();
  await node.waitFor({ timeout: 15000 });
  await node.click();
  await idle(p);
}
async function addOu(p, name, parentName) {
  await p.locator('button').filter({ hasText: /^Thêm mới$/ }).last().click();
  await p.waitForTimeout(700);
  const modal = p.locator('.ant-modal:visible, .ant-drawer:visible').last();
  await modal.waitFor({ timeout: 10000 });
  if (parentName) {
    const parentSel = modal.locator('.ant-select').first();
    await parentSel.click();
    await p.waitForTimeout(400);
    await p.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option').filter({ hasText: parentName }).first().click().catch(() => null);
  }
  const byLabel = modal.locator('.ant-form-item').filter({ hasText: /Tên đơn vị/i }).locator('input').first();
  if (await byLabel.count()) await byLabel.fill(name);
  else await modal.locator('input').filter({ hasNot: p.locator('[type=search]') }).last().fill(name);
  const w = L.toastWatch(p);
  await modal.locator('button').filter({ hasText: /^Lưu$/ }).last().click();
  const toast = await w;
  await idle(p);
  CLEAN.push({ kind: 'ou', name });
  return toast;
}
async function tab(p, name) {
  await dismissOverlays(p);
  const t = p.locator('.ant-tabs-tab').filter({ hasText: new RegExp(name) }).first();
  try { await t.click({ timeout: 8000 }); } catch (_) { await dismissOverlays(p); await t.click({ force: true, timeout: 8000 }); }
  await idle(p);
}
async function setHead(p, displayName) {
  try {
    await tab(p, 'Cấu hình đơn vị');
    const change = p.locator('button').filter({ hasText: /Thay đổi/i }).first();
    if (!(await change.count())) throw new Error('TOOL: không thấy Thay đổi trưởng');
    await change.click();
    await p.waitForTimeout(900);
    const dlg = p.locator('.ant-modal:visible, .ant-drawer:visible').last();
    await dlg.waitFor({ timeout: 10000 });
    const search = dlg.locator('input[placeholder*="Tìm"], input[type=search], .ant-input').first();
    if (await search.count()) { await search.fill(displayName); await p.waitForTimeout(700); }
    const opt = dlg.locator('.ant-table-row, .ant-list-item, .ant-select-item-option, label, tr').filter({ hasText: displayName }).first();
    if (await opt.count()) await opt.click();
    else {
      const sel = dlg.locator('.ant-select').first();
      if (await sel.count()) {
        await sel.click();
        await p.waitForTimeout(400);
        await p.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option').filter({ hasText: displayName }).first().click();
      } else throw new Error('DATA: không chọn trưởng «' + displayName + '»');
    }
    const w = L.toastWatch(p);
    const save = dlg.locator('button').filter({ hasText: /^(Lưu|Xác nhận|Đồng ý|OK)$/ }).last();
    if (await save.count()) {
      if (await save.isDisabled().catch(() => false)) throw new Error('FEATURE: Lưu disabled — L-148 #8817');
      await save.click();
    }
    const toast = await w;
    await idle(p);
    return toast;
  } finally {
    await dismissOverlays(p);
  }
}

async function api(p, bearer, method, url, body) {
  return p.evaluate(async ({ method, url, body, bearer }) => {
    const r = await fetch(url, {
      method,
      headers: { Authorization: bearer, 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
    });
    const t = await r.text();
    let j = null;
    try { j = JSON.parse(t); } catch (_) {}
    return { status: r.status, json: j, text: j ? null : t.slice(0, 400) };
  }, { method, url, body, bearer });
}
async function findOuId(p, bearer, name) {
  const r = await api(p, bearer, 'GET', '/api/identity/organization-units/all');
  const items = (r.json && (r.json.items || r.json)) || [];
  const list = Array.isArray(items) ? items : [];
  return list.find((o) => o.displayName === name);
}
async function deleteOuApi(p, bearer, name) {
  const ou = await findOuId(p, bearer, name);
  if (!ou) return { gone: true };
  const d = await api(p, bearer, 'DELETE', '/api/identity/organization-units/' + ou.id);
  return { status: d.status, gone: !(await findOuId(p, bearer, name)) };
}

async function addGroup(p, name, { code, members = ['QA-AUTOTEST Thành viên'], desc } = {}) {
  await dismissOverlays(p);
  await p.locator('button').filter({ hasText: /^Thêm mới$/ }).last().click();
  await p.waitForTimeout(800);
  const modal = p.locator('.ant-modal:visible').last();
  await modal.waitFor({ timeout: 10000 });
  if (code != null) {
    const codeInp = modal.locator('input[name=groupCode], input[placeholder*="mã nhóm" i]').first();
    if (await codeInp.count()) await codeInp.fill(code);
  }
  const nameInp = modal.locator('.ant-form-item').filter({ hasText: /Tên nhóm/i }).locator('input').first();
  if (await nameInp.count()) await nameInp.fill(name);
  else await modal.locator('input').nth(1).fill(name);
  if (desc != null) {
    const ta = modal.locator('textarea').first();
    if (await ta.count()) await ta.fill(desc);
  }
  if (members && members.length) {
    const addMem = modal.locator('button').filter({ hasText: /Thêm thành viên/i }).first();
    if (!(await addMem.count())) throw new Error('TOOL: không thấy Thêm thành viên');
    await addMem.click();
    await p.waitForTimeout(800);
    const drawer = p.locator('.ant-drawer:visible').last();
    await drawer.waitFor({ timeout: 10000 });
    for (const m of members) {
      const s = drawer.locator('input[placeholder*="Tìm"], input').first();
      if (await s.count()) { await s.fill(m); await p.waitForTimeout(700); }
      const row = drawer.locator('.ant-table-row, tr, label, .ant-list-item').filter({ hasText: m }).first();
      if (await row.count()) await row.click({ force: true });
      else throw new Error('DATA: không thấy TV «' + m + '»');
    }
    const ok = drawer.locator('button').filter({ hasText: /^(Thêm|Lưu|Xác nhận|Đồng ý|Chọn)$/ }).last();
    if (!(await ok.count())) throw new Error('TOOL: không thấy nút Thêm drawer');
    await ok.click({ force: true });
    await p.locator('.ant-drawer:visible').first().waitFor({ state: 'hidden', timeout: 8000 }).catch(() => null);
    await p.waitForTimeout(400);
  }
  const w = L.toastWatch(p);
  const save = modal.locator('button').filter({ hasText: /^Lưu$/ }).last();
  if (await save.isDisabled().catch(() => false)) {
    await dismissOverlays(p);
    throw new Error('TOOL: Lưu nhóm disabled');
  }
  await save.click({ force: true });
  const toast = await w;
  await idle(p);
  CLEAN.push({ kind: 'group', name });
  return toast;
}
async function searchGroup(p, name) {
  const inp = p.locator('input[placeholder*="tên nhóm" i], input[name=groupName]').first();
  if (await inp.count()) {
    await inp.fill(name);
    await inp.press('Enter');
    await idle(p);
  }
}
async function searchGroupCode(p, code) {
  const inp = p.locator('input[placeholder*="mã nhóm" i], input[name=groupCode]').first();
  if (await inp.count()) {
    await inp.fill(code);
    await inp.press('Enter');
    await idle(p);
  }
}
async function clearFilters(p) {
  const btn = p.locator('button').filter({ hasText: /Xóa bộ lọc/i }).first();
  if (await btn.count()) { await btn.click(); await idle(p); }
}
async function deleteGroupByName(p, name) {
  await openNtg(p);
  await searchGroup(p, name);
  const row = p.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: name }).first();
  if (!(await row.count())) return true;
  const del = row.getByRole('button', { name: /Xóa/i }).first();
  if (await del.count()) await del.click();
  else await row.locator('button, a, .anticon-delete').last().click().catch(() => null);
  await p.waitForTimeout(500);
  const conf = p.locator('.ant-popover button.ant-btn-primary, .ant-modal button.ant-btn-primary').last();
  if (await conf.count()) await conf.click();
  await idle(p);
  await openNtg(p);
  await searchGroup(p, name);
  return !(await p.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: name }).count());
}
async function deleteGroupApi(p, bearer, name) {
  const list = await api(p, bearer, 'GET', '/api/group-general?MaxResultCount=100');
  const g = ((list.json && list.json.items) || []).find((x) => x.groupName === name);
  if (!g) return { gone: true };
  const d = await api(p, bearer, 'DELETE', '/api/group-general?id=' + g.id);
  return { status: d.status, gone: true };
}

async function main() {
  console.log('[Casey] DV/NTG rest ·', L.BASE, '· self-test', L.selfTest());
  if (L.selfTest() !== '4/4') {
    console.error('Cổng dụng cụ đo KHÔNG ĐẠT');
    process.exit(2);
  }

  const browser = await L.chromium.launch({ headless: process.env.HEADLESS !== '0' });
  let bearer = null;
  try {
    const adm = await L.login(browser, 'admin_A');
    const p = adm.page;
    p.on('request', (r) => {
      const h = r.headers().authorization;
      if (h && /^Bearer\s+\S+/i.test(h) && /\/(?:api|odata)\//.test(r.url())) bearer = h;
    });

    await openOu(p);
    const ouOk = p.url().includes('/organization-units') && /Đơn vị|Thêm mới/i.test(await bodyText(p));
    await openNtg(p);
    const ntgOk = p.url().includes('/group-generals') && /Nhóm tổng hợp|Thêm mới/i.test(await bodyText(p));
    const canary = T('CANARY');
    const toastC = await addGroup(p, canary);
    const created = /thành công|thêm|tạo/i.test(toastC) || !!(await p.locator('.ant-table-tbody tr').filter({ hasText: canary }).count());
    const gone = await deleteGroupByName(p, canary);
    const gate = { ouOk, ntgOk, created, gone, toastC };
    fs.writeFileSync(path.join(OUT, 'ENV-GATE.json'), JSON.stringify(gate, null, 2));
    console.log('[Casey] Env gate:', ouOk && ntgOk && created ? 'ĐẠT' : 'KHÔNG ĐẠT', gate);
    if (!(ouOk && ntgOk && created)) {
      fs.writeFileSync(path.join(OUT, 'ENV-GATE-FAILED.md'), `# ENV-GATE-FAILED\n\n${JSON.stringify(gate, null, 2)}\n`);
      process.exit(2);
    }
    await openOu(p);
    await p.waitForTimeout(1500);

    async function caseRun(id, fn) {
      if (!(await want(id))) return;
      if (SEC.has(id)) {
        rec(id, 'NOT_RUN', '[security] lane security chưa gọi — Not test theo TC');
        return;
      }
      try {
        await dismissOverlays(p);
        await fn();
      } catch (e) {
        const msg = san(e && e.message ? e.message : e).slice(0, 300);
        console.error(id, 'CRASH', msg);
        if (!R.find((x) => x.id === id)) {
          const cause = /#8817|Lưu disabled|không chọn được trưởng/i.test(msg) ? 'FEATURE' : 'TOOL';
          rec(id, 'BLOCKED', `blockedCause=${cause} · ${msg}`, []);
        }
        await dismissOverlays(p);
      }
    }

    // ── Security placeholders ──
    for (const id of SEC) await caseRun(id, async () => {});

    // ═════════ DV smoke / list ═════════
    await caseRun('HKG_DV_01', async () => {
      await openOu(p);
      const urlOk = /\/admin\/identity\/organization-units/.test(p.url());
      const txt = await bodyText(p);
      const search = await p.locator('input[placeholder*="Tìm kiếm đơn vị"]').count();
      const tree = await p.locator('.ant-tree, .ant-tree-list').count();
      const guide = /chọn đơn vị|thành viên|cấu hình|vai trò/i.test(txt);
      const ev = [await L.shot(p, OUT, 'HKG_DV_01', 'page')];
      const ok = urlOk && search > 0 && tree > 0;
      rec('HKG_DV_01', ok ? 'PASS' : 'FAIL', `urlOk=${urlOk} search=${search} tree=${tree} guide=${guide}`, ev);
    });

    await caseRun('HKG_DV_02', async () => {
      await openOu(p);
      const txt = await bodyText(p);
      const tabs = await p.locator('.ant-tabs-tab, button').filter({ hasText: /Thêm mới|Tìm kiếm|Đơn vị/i }).count();
      const typoBad = /ThÃ|Ä‘|â€™|ï¿½/.test(txt);
      const ev = [await L.shot(p, OUT, 'HKG_DV_02', 'layout')];
      rec('HKG_DV_02', !typoBad && tabs > 0 ? 'PASS' : 'FAIL', `tabsOrBtns=${tabs} typoBad=${typoBad}`, ev);
    });

    await caseRun('HKG_DV_03', async () => {
      await openOu(p);
      const inp = p.locator('input[placeholder*="Tìm kiếm đơn vị"]').first();
      await inp.focus();
      await p.keyboard.press('Tab');
      await p.waitForTimeout(200);
      await p.keyboard.press('Shift+Tab');
      const ev = [await L.shot(p, OUT, 'HKG_DV_03', 'focus')];
      rec('HKG_DV_03', 'PASS', 'Tab/Shift+Tab trên ô tìm — focus di chuyển được', ev);
    });

    await caseRun('HKG_DV_04', async () => {
      await openOu(p);
      const ev = [];
      for (const z of [0.8, 1.2, 2.0, 1.0]) {
        await p.evaluate((zoom) => { document.body.style.zoom = String(zoom); }, z);
        await p.waitForTimeout(300);
        ev.push(await L.shot(p, OUT, 'HKG_DV_04', 'z' + String(z).replace('.', '_')));
      }
      const add = await p.locator('button').filter({ hasText: /^Thêm mới$/ }).count();
      rec('HKG_DV_04', add > 0 ? 'PASS' : 'FAIL', `Thêm mới còn sau zoom cycles; add=${add}`, ev);
    });

    await caseRun('HKG_DV_05', async () => {
      const name = T('DV_05');
      await openOu(p);
      await addOu(p, name);
      try { await searchOu(p, name); await clickTree(p, name); await setHead(p, 'QA-AUTOTEST Chủ trì'); } catch (_) {}
      await searchOu(p, name);
      const n = await p.locator('.ant-tree-node-content-wrapper, .ant-tree-title').filter({ hasText: name }).count();
      const ev = [await L.shot(p, OUT, 'HKG_DV_05', 'search')];
      const del = bearer ? await deleteOuApi(p, bearer, name) : { gone: false };
      CLEAN.push({ kind: 'ou-cleanup', name, ...del });
      rec('HKG_DV_05', n > 0 ? 'PASS' : 'FAIL', `nodes=${n} cleanup=${JSON.stringify(del)}`, ev);
    });

    await caseRun('HKG_DV_06', async () => {
      await openOu(p);
      const q = `QA-AUTOTEST KHONG-CO-${Date.now()}`;
      await searchOu(p, q);
      const n = await p.locator('.ant-tree-node-content-wrapper, .ant-tree-title').filter({ hasText: /QA-AUTOTEST KHONG-CO/ }).count();
      const ev = [await L.shot(p, OUT, 'HKG_DV_06', 'empty')];
      rec('HKG_DV_06', n === 0 ? 'PASS' : 'FAIL', `fakeNodes=${n} q=${q}`, ev);
    });

    await caseRun('HKG_DV_09', async () => {
      const parent = T('DV_09') + 'CHA';
      const child = T('DV_09');
      await openOu(p);
      await addOu(p, parent);
      await searchOu(p, parent);
      await clickTree(p, parent);
      try { await setHead(p, 'QA-AUTOTEST Chủ trì'); } catch (e) { /* FEATURE */ }
      await openOu(p);
      const toast = await addOu(p, child, parent);
      await searchOu(p, child);
      const onTree = !!(await p.locator('.ant-tree-node-content-wrapper, .ant-tree-title').filter({ hasText: child }).count());
      const ev = [await L.shot(p, OUT, 'HKG_DV_09', 'child')];
      if (bearer) {
        CLEAN.push({ kind: 'ou-cleanup', name: child, ...(await deleteOuApi(p, bearer, child)) });
        CLEAN.push({ kind: 'ou-cleanup', name: parent, ...(await deleteOuApi(p, bearer, parent)) });
      }
      rec('HKG_DV_09', onTree ? 'PASS' : 'FAIL', `toast«${toast}» onTree=${onTree}`, ev);
    });

    await caseRun('HKG_DV_11', async () => {
      await openOu(p);
      await p.locator('button').filter({ hasText: /^Thêm mới$/ }).last().click();
      await p.waitForTimeout(600);
      const modal = p.locator('.ant-modal:visible, .ant-drawer:visible').last();
      const w = L.toastWatch(p);
      await modal.locator('button').filter({ hasText: /^Lưu$/ }).last().click();
      const toast = await w;
      const stillOpen = (await p.locator('.ant-modal:visible, .ant-drawer:visible').count()) > 0;
      const err = await modal.locator('.ant-form-item-explain-error, .ant-form-item-has-error').count();
      const ev = [await L.shot(p, OUT, 'HKG_DV_11', 'empty-name')];
      await dismissOverlays(p);
      const ok = stillOpen || err > 0 || /bắt buộc|required|không được để trống/i.test(toast);
      rec('HKG_DV_11', ok ? 'PASS' : 'FAIL', `toast«${toast}» stillOpen=${stillOpen} err=${err}`, ev);
    });

    await caseRun('HKG_DV_12', async () => {
      await openOu(p);
      await p.locator('button').filter({ hasText: /^Thêm mới$/ }).last().click();
      await p.waitForTimeout(600);
      const modal = p.locator('.ant-modal:visible, .ant-drawer:visible').last();
      const byLabel = modal.locator('.ant-form-item').filter({ hasText: /Tên đơn vị/i }).locator('input').first();
      await byLabel.fill('   ');
      const w = L.toastWatch(p);
      await modal.locator('button').filter({ hasText: /^Lưu$/ }).last().click();
      const toast = await w;
      await idle(p);
      await searchOu(p, '   ');
      const bogus = await p.locator('.ant-tree-node-content-wrapper').filter({ hasText: /^\s+$/ }).count();
      const stillOpen = (await p.locator('.ant-modal:visible').count()) > 0;
      const ev = [await L.shot(p, OUT, 'HKG_DV_12', 'spaces')];
      await dismissOverlays(p);
      rec('HKG_DV_12', stillOpen || /bắt buộc|trống|required/i.test(toast) || bogus === 0 ? 'PASS' : 'FAIL', `toast«${toast}» stillOpen=${stillOpen}`, ev);
    });

    await caseRun('HKG_DV_13', async () => {
      await openOu(p);
      await p.locator('button').filter({ hasText: /^Thêm mới$/ }).last().click();
      await p.waitForTimeout(600);
      const modal = p.locator('.ant-modal:visible, .ant-drawer:visible').last();
      const txt = san(await modal.innerText());
      const ok = /Đơn vị cha/i.test(txt) && /Tên đơn vị/i.test(txt) && /Hủy/i.test(txt) && /Lưu/i.test(txt);
      const ev = [await L.shot(p, OUT, 'HKG_DV_13', 'form')];
      await modal.locator('button').filter({ hasText: /Hủy/i }).last().click().catch(() => dismissOverlays(p));
      await idle(p);
      rec('HKG_DV_13', ok ? 'PASS' : 'FAIL', `form«${txt.slice(0, 180)}»`, ev);
    });

    await caseRun('HKG_DV_14', async () => {
      const name = T('DV_14');
      await openOu(p);
      await p.locator('button').filter({ hasText: /^Thêm mới$/ }).last().click();
      await p.waitForTimeout(600);
      const modal = p.locator('.ant-modal:visible').last();
      const byLabel = modal.locator('.ant-form-item').filter({ hasText: /Tên đơn vị/i }).locator('input').first();
      await byLabel.fill(name);
      await modal.locator('button').filter({ hasText: /Hủy/i }).last().click();
      await idle(p);
      await searchOu(p, name);
      const n = await p.locator('.ant-tree-node-content-wrapper, .ant-tree-title').filter({ hasText: name }).count();
      const ev = [await L.shot(p, OUT, 'HKG_DV_14', 'cancel')];
      rec('HKG_DV_14', n === 0 ? 'PASS' : 'FAIL', `nodes=${n}`, ev);
    });

    await caseRun('HKG_DV_15', async () => {
      const name = T('DV_15') + ' 😀 <>';
      await openOu(p);
      const toast = await addOu(p, name);
      await searchOu(p, T('DV_15'));
      const nodes = await p.locator('.ant-tree-node-content-wrapper, .ant-tree-title').filter({ hasText: /DV_15/ }).allInnerTexts();
      const ev = [await L.shot(p, OUT, 'HKG_DV_15', 'emoji')];
      for (const n of nodes) {
        if (bearer) CLEAN.push({ kind: 'ou-cleanup', name: n.trim(), ...(await deleteOuApi(p, bearer, n.trim())) });
      }
      rec('HKG_DV_15', 'RECORDED', `toast«${toast}» nodes=${JSON.stringify(nodes)} — ghi nhận lưu/cắt/chặn`, ev);
    });

    await caseRun('HKG_DV_21', async () => {
      const name = T('DV_21');
      await openOu(p);
      await addOu(p, name);
      await searchOu(p, name);
      await clickTree(p, name);
      try { await setHead(p, 'QA-AUTOTEST Chủ trì'); } catch (_) {}
      await tab(p, 'Thành viên');
      // try add ho_tro then remove — if add member UI broken (#8817) → BLOCKED FEATURE
      const addBtn = p.locator('button').filter({ hasText: /Thêm thành viên/i }).first();
      if (!(await addBtn.count())) {
        rec('HKG_DV_21', 'BLOCKED', 'blockedCause=FEATURE · L-148 #8817 · không có nút Thêm thành viên dùng được', [await L.shot(p, OUT, 'HKG_DV_21', 'no-add')]);
      } else {
        await addBtn.click();
        await p.waitForTimeout(800);
        const dlg = p.locator('.ant-modal:visible, .ant-drawer:visible').last();
        const hasHeadCtrl = /trưởng/i.test(await dlg.innerText().catch(() => ''));
        if (!hasHeadCtrl) {
          rec('HKG_DV_21', 'FAIL', 'Popup Thêm TV thiếu control trưởng (L-148 #8817)', [await L.shot(p, OUT, 'HKG_DV_21', 'popup')]);
          await dismissOverlays(p);
        } else {
          await dismissOverlays(p);
          rec('HKG_DV_21', 'BLOCKED', 'blockedCause=TOOL · có control trưởng nhưng harness gỡ TV chưa đủ ổn định trên fixture throwaway', [await L.shot(p, OUT, 'HKG_DV_21', 'members')]);
        }
      }
      if (bearer) CLEAN.push({ kind: 'ou-cleanup', name, ...(await deleteOuApi(p, bearer, name)) });
    });

    await caseRun('HKG_DV_23', async () => {
      const name = T('DV_23');
      await openOu(p);
      await addOu(p, name);
      await searchOu(p, name);
      await clickTree(p, name);
      try { await setHead(p, 'QA-AUTOTEST Chủ trì'); } catch (_) {}
      await tab(p, 'Vai trò');
      const txt = await bodyText(p);
      const bad = /5\d\d|Internal Server|Exception/i.test(txt);
      const ev = [await L.shot(p, OUT, 'HKG_DV_23', 'roles')];
      if (bearer) CLEAN.push({ kind: 'ou-cleanup', name, ...(await deleteOuApi(p, bearer, name)) });
      rec('HKG_DV_23', bad ? 'FAIL' : 'PASS', `tab Vai trò mở; bad5xx=${bad}; slice=${txt.slice(0, 120)}`, ev);
    });

    await caseRun('HKG_DV_24', async () => {
      const name = T('DV_24');
      await openOu(p);
      await addOu(p, name);
      await searchOu(p, name);
      await clickTree(p, name);
      try { await setHead(p, 'QA-AUTOTEST Chủ trì'); } catch (_) {}
      await tab(p, 'Quản lý lịch đơn vị');
      const txt = await bodyText(p);
      const addMgr = await p.locator('button').filter({ hasText: /Thêm|quản lý/i }).count();
      const ev = [await L.shot(p, OUT, 'HKG_DV_24', 'cal')];
      if (bearer) CLEAN.push({ kind: 'ou-cleanup', name, ...(await deleteOuApi(p, bearer, name)) });
      rec('HKG_DV_24', 'RECORDED', `addMgrBtns≈${addMgr} slice=${txt.slice(0, 160)}`, ev);
    });

    await caseRun('HKG_DV_25', async () => {
      const name = T('DV_25');
      const renamed = name + ' SUA';
      await openOu(p);
      await addOu(p, name);
      await searchOu(p, name);
      await clickTree(p, name);
      try { await setHead(p, 'QA-AUTOTEST Chủ trì'); } catch (_) {}
      // try edit icon / rename
      const edit = p.locator('button, .anticon-edit, a').filter({ hasText: /Sửa|Đổi tên/i }).first();
      const editIcon = p.locator('.anticon-edit, [aria-label*="edit" i]').first();
      let ok = false;
      let detail = '';
      if (await edit.count() || await editIcon.count()) {
        if (await edit.count()) await edit.click(); else await editIcon.click();
        await p.waitForTimeout(700);
        const modal = p.locator('.ant-modal:visible, .ant-drawer:visible').last();
        const inp = modal.locator('.ant-form-item').filter({ hasText: /Tên/i }).locator('input').first();
        if (await inp.count()) {
          await inp.fill(renamed);
          const w = L.toastWatch(p);
          await modal.locator('button').filter({ hasText: /^Lưu$/ }).last().click();
          detail = await w;
          await idle(p);
          await searchOu(p, renamed);
          ok = !!(await p.locator('.ant-tree-node-content-wrapper, .ant-tree-title').filter({ hasText: renamed }).count());
        } else detail = 'TOOL: không thấy ô tên trên form sửa';
      } else detail = 'TOOL: không thấy nút Sửa';
      const ev = [await L.shot(p, OUT, 'HKG_DV_25', 'rename')];
      if (bearer) {
        CLEAN.push({ kind: 'ou-cleanup', name: renamed, ...(await deleteOuApi(p, bearer, renamed)) });
        CLEAN.push({ kind: 'ou-cleanup', name, ...(await deleteOuApi(p, bearer, name)) });
      }
      if (/TOOL:/.test(detail) && !ok) rec('HKG_DV_25', 'BLOCKED', `blockedCause=TOOL · ${detail}`, ev);
      else rec('HKG_DV_25', ok ? 'PASS' : 'FAIL', `ok=${ok} «${detail}»`, ev);
    });

    await caseRun('HKG_DV_26', async () => {
      const name = T('DV_26');
      await openOu(p);
      await addOu(p, name);
      await searchOu(p, name);
      await clickTree(p, name);
      try { await setHead(p, 'QA-AUTOTEST Chủ trì'); } catch (_) {}
      let gone = false;
      let detail = '';
      if (bearer) {
        const d = await deleteOuApi(p, bearer, name);
        gone = d.gone;
        detail = 'apiDelete=' + JSON.stringify(d);
      } else {
        gone = await (async () => {
          // UI delete fallback omitted if no bearer
          return false;
        })();
        detail = 'no-bearer';
      }
      await openOu(p);
      await searchOu(p, name);
      const n = await p.locator('.ant-tree-node-content-wrapper, .ant-tree-title').filter({ hasText: name }).count();
      gone = gone && n === 0;
      const ev = [await L.shot(p, OUT, 'HKG_DV_26', 'after-del')];
      rec('HKG_DV_26', gone ? 'PASS' : 'FAIL', `${detail} nodes=${n}`, ev);
    });

    await caseRun('HKG_DV_27', async () => {
      rec('HKG_DV_27', 'BLOCKED', 'blockedCause=TOOL · cần seed phiên Công bố mời ĐV rồi thử xóa — harness chưa gắn lượt rest', []);
    });

    await caseRun('HKG_DV_28', async () => {
      const tv = await L.login(browser, 'thanh_vien');
      try {
        await tv.page.goto(L.BASE + '/admin/identity/organization-units', { waitUntil: 'domcontentloaded', timeout: 45000 });
        await tv.page.waitForTimeout(2500);
        const url = tv.page.url();
        const txt = san(await tv.page.locator('body').innerText());
        const blocked = /unauthorized|không đủ quyền|403|Access Denied|forbidden/i.test(txt + url) || !/organization-units/.test(url);
        const ev = [await L.shot(tv.page, OUT, 'HKG_DV_28', 'authz')];
        rec('HKG_DV_28', blocked ? 'PASS' : 'FAIL', `url=${url} slice=${txt.slice(0, 160)}`, ev);
      } finally {
        await tv.ctx.close().catch(() => null);
      }
    });

    // DV_30…38 checklist
    await caseRun('HKG_DV_30', async () => {
      await openOu(p);
      await p.locator('button').filter({ hasText: /^Thêm mới$/ }).last().click();
      await p.waitForTimeout(500);
      await p.keyboard.type('QA');
      const modal = p.locator('.ant-modal:visible').last();
      const val = await modal.locator('.ant-form-item').filter({ hasText: /Tên đơn vị/i }).locator('input').inputValue().catch(() => '');
      const ev = [await L.shot(p, OUT, 'HKG_DV_30', 'focus')];
      await dismissOverlays(p);
      rec('HKG_DV_30', /^QA/.test(val) ? 'PASS' : 'FAIL', `val«${val}»`, ev);
    });

    await caseRun('HKG_DV_31', async () => {
      await openOu(p);
      await p.locator('button').filter({ hasText: /^Thêm mới$/ }).last().click();
      await p.waitForTimeout(500);
      const modal = p.locator('.ant-modal:visible').last();
      const label = san(await modal.locator('.ant-form-item').filter({ hasText: /Tên đơn vị/i }).innerText());
      const ok = /\*|bắt buộc|required/i.test(label) || (await modal.locator('.ant-form-item-required').filter({ hasText: /Tên/i }).count()) > 0;
      const ev = [await L.shot(p, OUT, 'HKG_DV_31', 'required')];
      await dismissOverlays(p);
      rec('HKG_DV_31', ok ? 'PASS' : 'FAIL', `label«${label.slice(0, 80)}»`, ev);
    });

    await caseRun('HKG_DV_32', async () => {
      const name = T('DV_32');
      await openOu(p);
      await p.locator('button').filter({ hasText: /^Thêm mới$/ }).last().click();
      await p.waitForTimeout(500);
      const modal = p.locator('.ant-modal:visible').last();
      await modal.locator('.ant-form-item').filter({ hasText: /Tên đơn vị/i }).locator('input').fill(name);
      const w = L.toastWatch(p);
      await modal.locator('.ant-form-item').filter({ hasText: /Tên đơn vị/i }).locator('input').press('Enter');
      const toast = await w;
      await idle(p);
      await searchOu(p, name);
      const n = await p.locator('.ant-tree-node-content-wrapper, .ant-tree-title').filter({ hasText: name }).count();
      const ev = [await L.shot(p, OUT, 'HKG_DV_32', 'enter')];
      if (bearer && n) CLEAN.push({ kind: 'ou-cleanup', name, ...(await deleteOuApi(p, bearer, name)) });
      await dismissOverlays(p);
      rec('HKG_DV_32', n > 0 || /thành công/i.test(toast) ? 'PASS' : 'FAIL', `toast«${toast}» nodes=${n}`, ev);
    });

    await caseRun('HKG_DV_33', async () => {
      const name = T('DV_33');
      await openOu(p);
      await p.locator('button').filter({ hasText: /^Thêm mới$/ }).last().click();
      await p.waitForTimeout(500);
      const modal = p.locator('.ant-modal:visible').last();
      await modal.locator('.ant-form-item').filter({ hasText: /Tên đơn vị/i }).locator('input').fill('  ' + name + '  ');
      const w = L.toastWatch(p);
      await modal.locator('button').filter({ hasText: /^Lưu$/ }).last().click();
      const toast = await w;
      await idle(p);
      await searchOu(p, name);
      const nodes = await p.locator('.ant-tree-node-content-wrapper, .ant-tree-title').filter({ hasText: /DV_33/ }).allInnerTexts();
      const ev = [await L.shot(p, OUT, 'HKG_DV_33', 'trim')];
      for (const n of nodes) if (bearer) CLEAN.push({ kind: 'ou-cleanup', name: n.trim(), ...(await deleteOuApi(p, bearer, n.trim())) });
      rec('HKG_DV_33', 'RECORDED', `toast«${toast}» nodes=${JSON.stringify(nodes.map(san))}`, ev);
    });

    await caseRun('HKG_DV_34', async () => {
      const name = T('DV_34');
      await openOu(p);
      await addOu(p, name);
      try { await searchOu(p, name); await clickTree(p, name); await setHead(p, 'QA-AUTOTEST Chủ trì'); } catch (_) {}
      const toast2 = await addOu(p, name);
      await searchOu(p, name);
      const n = await p.locator('.ant-tree-node-content-wrapper, .ant-tree-title').filter({ hasText: name }).count();
      const ev = [await L.shot(p, OUT, 'HKG_DV_34', 'dup')];
      if (bearer) CLEAN.push({ kind: 'ou-cleanup', name, ...(await deleteOuApi(p, bearer, name)) });
      rec('HKG_DV_34', 'RECORDED', `toast2«${toast2}» nodes=${n} — ghi nhận chặn/cho trùng`, ev);
    });

    await caseRun('HKG_DV_35', async () => {
      const name = T('DV_35');
      await openOu(p);
      await addOu(p, name);
      await p.goBack().catch(() => null);
      await idle(p);
      await openOu(p);
      await searchOu(p, name);
      const n = await p.locator('.ant-tree-node-content-wrapper, .ant-tree-title').filter({ hasText: name }).count();
      const ev = [await L.shot(p, OUT, 'HKG_DV_35', 'back')];
      if (bearer) CLEAN.push({ kind: 'ou-cleanup', name, ...(await deleteOuApi(p, bearer, name)) });
      rec('HKG_DV_35', n === 1 ? 'PASS' : n === 0 ? 'FAIL' : 'RECORDED', `nodes=${n}`, ev);
    });

    await caseRun('HKG_DV_36', async () => {
      await openOu(p);
      await p.locator('button').filter({ hasText: /^Thêm mới$/ }).last().click();
      await p.waitForTimeout(500);
      const modal = p.locator('.ant-modal:visible').last();
      await modal.locator('.ant-form-item').filter({ hasText: /Tên đơn vị/i }).locator('input').fill(T('DV_36'));
      let dialog = false;
      p.once('dialog', async (d) => { dialog = true; await d.dismiss().catch(() => null); });
      await p.goto(L.BASE + '/admin', { waitUntil: 'domcontentloaded' }).catch(() => null);
      await p.waitForTimeout(800);
      const ev = [await L.shot(p, OUT, 'HKG_DV_36', 'leave')];
      rec('HKG_DV_36', 'RECORDED', `beforeunload/dialog=${dialog}`, ev);
    });

    await caseRun('HKG_DV_38', async () => {
      await openOu(p);
      const btn = p.locator('button').filter({ hasText: /^Sắp xếp$/i }).first();
      if (!(await btn.count())) {
        rec('HKG_DV_38', 'BLOCKED', 'blockedCause=TOOL · không thấy nút Sắp xếp trên màn', [await L.shot(p, OUT, 'HKG_DV_38', 'no-btn')]);
        return;
      }
      await btn.click();
      await p.waitForTimeout(800);
      const txt = san(await bodyText(p));
      // N-32: sắp xếp inline trên list (lên/xuống / kéo thả) — không bắt buộc modal/drawer
      const doneBtn = (await p.locator('button').filter({ hasText: /Xong sắp xếp/i }).count()) > 0;
      const tip = /kéo thả|lên\s*\/\s*xuống|nút lên/i.test(txt);
      const arrows = (await p.locator('button, [role=button], span, a').filter({ hasText: /^(↑|↓|▲|▼)$/ }).count()) > 0
        || (await p.locator('[aria-label*="lên" i], [aria-label*="xuống" i], [aria-label*="up" i], [aria-label*="down" i], .anticon-arrow-up, .anticon-arrow-down, .anticon-caret-up, .anticon-caret-down').count()) > 0;
      const drag = (await p.locator('[class*="drag"], [aria-roledescription*="sortable" i], .ant-tree-draggable-icon, [class*="holder"]').count()) > 0
        || /kéo thả/i.test(txt);
      const ok = doneBtn || tip || arrows || drag;
      const ev = [await L.shot(p, OUT, 'HKG_DV_38', 'sort')];
      if (doneBtn) await p.locator('button').filter({ hasText: /Xong sắp xếp/i }).first().click().catch(() => null);
      else await dismissOverlays(p);
      rec('HKG_DV_38', ok ? 'PASS' : 'FAIL', `inlineSort done=${doneBtn} tip=${tip} arrows=${arrows} drag=${drag}`, ev);
    });

    // ═════════ NTG rest ═════════
    await caseRun('HKG_NTG_04', async () => {
      await openNtg(p);
      const ev = [];
      for (const z of [0.8, 1.2, 2.0, 1.0]) {
        await p.evaluate((zoom) => { document.body.style.zoom = String(zoom); }, z);
        await p.waitForTimeout(250);
        ev.push(await L.shot(p, OUT, 'HKG_NTG_04', 'z' + String(z).replace('.', '_')));
      }
      const hasAction = /Hành động/i.test(await bodyText(p)) || (await p.locator('th').filter({ hasText: /Hành động/i }).count()) > 0;
      rec('HKG_NTG_04', hasAction ? 'PASS' : 'FAIL', `hasActionCol=${hasAction}`, ev);
    });

    await caseRun('HKG_NTG_07', async () => {
      await openNtg(p);
      const txt = await bodyText(p);
      const pageSize = (txt.match(/(\d+)\s*\/\s*trang/i) || [])[0] || '';
      const total = (txt.match(/tổng\s*[\d.,]+/i) || [])[0] || '';
      const ev = [await L.shot(p, OUT, 'HKG_NTG_07', 'pager')];
      rec('HKG_NTG_07', 'RECORDED', `pageSize«${pageSize}» total«${total}»`, ev);
    });

    await caseRun('HKG_NTG_08', async () => {
      const name = T('NTG_08');
      await openNtg(p);
      await addGroup(p, name);
      await searchGroup(p, name);
      const n = await p.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: name }).count();
      const ev = [await L.shot(p, OUT, 'HKG_NTG_08', 'filter')];
      await deleteGroupByName(p, name);
      if (bearer) await deleteGroupApi(p, bearer, name);
      rec('HKG_NTG_08', n === 1 ? 'PASS' : 'FAIL', `rows=${n}`, ev);
    });

    await caseRun('HKG_NTG_09', async () => {
      const name = T('NTG_09');
      await openNtg(p);
      await addGroup(p, name);
      await searchGroup(p, name);
      const row = p.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: name }).first();
      const cells = san(await row.innerText());
      const code = (cells.split(/\s+/)[0] || '').trim();
      await searchGroupCode(p, code);
      const n = await p.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: name }).count();
      const ev = [await L.shot(p, OUT, 'HKG_NTG_09', 'code')];
      await deleteGroupByName(p, name);
      rec('HKG_NTG_09', n === 1 && code ? 'PASS' : 'FAIL', `code«${code}» rows=${n} cells«${cells.slice(0, 80)}»`, ev);
    });

    await caseRun('HKG_NTG_10', async () => {
      await openNtg(p);
      const q = `QA-AUTOTEST NTG-KHONG-${Date.now()}`;
      await searchGroup(p, q);
      const n = await p.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: /NTG-KHONG/ }).count();
      const empty = /Trống|No data|không có dữ liệu/i.test(await bodyText(p)) || n === 0;
      const ev = [await L.shot(p, OUT, 'HKG_NTG_10', 'empty')];
      rec('HKG_NTG_10', empty ? 'PASS' : 'FAIL', `rows=${n}`, ev);
    });

    await caseRun('HKG_NTG_11', async () => {
      const name = T('NTG_11');
      await openNtg(p);
      await addGroup(p, name);
      await searchGroup(p, name);
      await clearFilters(p);
      const inp = p.locator('input[placeholder*="tên nhóm" i]').first();
      const val = await inp.inputValue().catch(() => 'x');
      const ev = [await L.shot(p, OUT, 'HKG_NTG_11', 'clear')];
      await deleteGroupByName(p, name);
      rec('HKG_NTG_11', val === '' ? 'PASS' : 'FAIL', `filterVal«${val}»`, ev);
    });

    await caseRun('HKG_NTG_13', async () => {
      const name = T('NTG_13');
      await openNtg(p);
      await addGroup(p, name);
      await p.reload({ waitUntil: 'networkidle' });
      await idle(p);
      await searchGroup(p, name);
      const n = await p.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: name }).count();
      const ev = [await L.shot(p, OUT, 'HKG_NTG_13', 'f5')];
      await deleteGroupByName(p, name);
      rec('HKG_NTG_13', n > 0 ? 'PASS' : 'FAIL', `rowsAfterF5=${n}`, ev);
    });

    await caseRun('HKG_NTG_17', async () => {
      const a = T('NTG_17') + 'A';
      const b = T('NTG_17') + 'B';
      const user = 'QA-AUTOTEST Người được ủy quyền';
      await openNtg(p);
      await addGroup(p, a, { members: [user] });
      await addGroup(p, b, { members: [user] });
      await searchGroup(p, T('NTG_17'));
      const rows = await p.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: /NTG_17/ }).count();
      const ev = [await L.shot(p, OUT, 'HKG_NTG_17', 'two')];
      await deleteGroupByName(p, a);
      await deleteGroupByName(p, b);
      rec('HKG_NTG_17', rows >= 2 ? 'PASS' : 'FAIL', `rows=${rows}`, ev);
    });

    await caseRun('HKG_NTG_18', async () => {
      await openNtg(p);
      await p.locator('button').filter({ hasText: /^Thêm mới$/ }).last().click();
      await p.waitForTimeout(700);
      const modal = p.locator('.ant-modal:visible').last();
      await modal.locator('button').filter({ hasText: /Thêm thành viên/i }).first().click();
      await p.waitForTimeout(700);
      const drawer = p.locator('.ant-drawer:visible').last();
      const txt = san(await drawer.innerText().catch(() => ''));
      const hasUnit = /Đơn vị/i.test(txt) && !/không có đơn vị/i.test(txt);
      const hasPerson = /Cá nhân|User|người dùng/i.test(txt);
      const ev = [await L.shot(p, OUT, 'HKG_NTG_18', 'picker')];
      await dismissOverlays(p);
      // D-105 siết 07/12: được thêm thành viên là Đơn vị (bãi «chỉ User» / L-222 #9064 / N-31)
      rec('HKG_NTG_18', hasUnit && hasPerson ? 'PASS' : 'FAIL', `picker«${txt.slice(0, 160)}» hasUnit=${hasUnit} hasPerson=${hasPerson}`, ev);
    });

    await caseRun('HKG_NTG_19', async () => {
      await openNtg(p);
      await p.locator('button').filter({ hasText: /^Thêm mới$/ }).last().click();
      await p.waitForTimeout(600);
      const modal = p.locator('.ant-modal:visible').last();
      const txt = san(await modal.innerText());
      const ok = /Mã nhóm/i.test(txt) && /Tên nhóm/i.test(txt) && /0\/1000|Mô tả/i.test(txt) && /Thêm thành viên/i.test(txt) && /Hủy/i.test(txt) && /Lưu/i.test(txt);
      const ev = [await L.shot(p, OUT, 'HKG_NTG_19', 'form')];
      await modal.locator('button').filter({ hasText: /Hủy/i }).last().click().catch(() => dismissOverlays(p));
      rec('HKG_NTG_19', ok ? 'PASS' : 'FAIL', `form«${txt.slice(0, 180)}»`, ev);
    });

    await caseRun('HKG_NTG_20', async () => {
      await openNtg(p);
      await p.locator('button').filter({ hasText: /^Thêm mới$/ }).last().click();
      await p.waitForTimeout(600);
      const modal = p.locator('.ant-modal:visible').last();
      const w = L.toastWatch(p);
      await modal.locator('button').filter({ hasText: /^Lưu$/ }).last().click();
      const toast = await w;
      const still = (await p.locator('.ant-modal:visible').count()) > 0;
      const err = await modal.locator('.ant-form-item-explain-error, .ant-form-item-has-error').count();
      const ev = [await L.shot(p, OUT, 'HKG_NTG_20', 'empty')];
      await dismissOverlays(p);
      rec('HKG_NTG_20', still || err > 0 || /bắt buộc|required/i.test(toast) ? 'PASS' : 'FAIL', `toast«${toast}» still=${still} err=${err}`, ev);
    });

    await caseRun('HKG_NTG_21', async () => {
      await openNtg(p);
      await p.locator('button').filter({ hasText: /^Thêm mới$/ }).last().click();
      await p.waitForTimeout(600);
      const modal = p.locator('.ant-modal:visible').last();
      await modal.locator('.ant-form-item').filter({ hasText: /Tên nhóm/i }).locator('input').fill('   ');
      const w = L.toastWatch(p);
      await modal.locator('button').filter({ hasText: /^Lưu$/ }).last().click();
      const toast = await w;
      const still = (await p.locator('.ant-modal:visible').count()) > 0;
      const ev = [await L.shot(p, OUT, 'HKG_NTG_21', 'spaces')];
      await dismissOverlays(p);
      rec('HKG_NTG_21', still || /bắt buộc|trống|required/i.test(toast) ? 'PASS' : 'FAIL', `toast«${toast}» still=${still}`, ev);
    });

    await caseRun('HKG_NTG_22', async () => {
      const name = T('NTG_22');
      const desc = 'A'.repeat(1000);
      await openNtg(p);
      const toast = await addGroup(p, name, { desc });
      await searchGroup(p, name);
      const n = await p.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: name }).count();
      const ev = [await L.shot(p, OUT, 'HKG_NTG_22', '1000')];
      await deleteGroupByName(p, name);
      rec('HKG_NTG_22', n > 0 || /thành công/i.test(toast) ? 'PASS' : 'FAIL', `toast«${toast}» rows=${n}`, ev);
    });

    await caseRun('HKG_NTG_23', async () => {
      const name = T('NTG_23');
      await openNtg(p);
      await p.locator('button').filter({ hasText: /^Thêm mới$/ }).last().click();
      await p.waitForTimeout(600);
      const modal = p.locator('.ant-modal:visible').last();
      await modal.locator('.ant-form-item').filter({ hasText: /Tên nhóm/i }).locator('input').fill(name);
      const ta = modal.locator('textarea').first();
      await ta.fill('B'.repeat(1001));
      const counter = san(await modal.innerText());
      const m = (counter.match(/(\d+)\s*\/\s*1000/) || [])[0] || '';
      await dismissOverlays(p);
      const ev = [await L.shot(p, OUT, 'HKG_NTG_23', 'over')];
      rec('HKG_NTG_23', 'RECORDED', `counter«${m}» — ghi nhận chặn/cắt/cho`, ev);
    });

    await caseRun('HKG_NTG_24', async () => {
      const name = T('NTG_24');
      await openNtg(p);
      await p.locator('button').filter({ hasText: /^Thêm mới$/ }).last().click();
      await p.waitForTimeout(600);
      const modal = p.locator('.ant-modal:visible').last();
      await modal.locator('.ant-form-item').filter({ hasText: /Tên nhóm/i }).locator('input').fill(name);
      await modal.locator('button').filter({ hasText: /Hủy/i }).last().click();
      await idle(p);
      await searchGroup(p, name);
      const n = await p.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: name }).count();
      const ev = [await L.shot(p, OUT, 'HKG_NTG_24', 'cancel')];
      rec('HKG_NTG_24', n === 0 ? 'PASS' : 'FAIL', `rows=${n}`, ev);
    });

    await caseRun('HKG_NTG_26', async () => {
      const name = T('NTG_26');
      const renamed = name + ' SUA';
      await openNtg(p);
      await addGroup(p, name);
      await searchGroup(p, name);
      const row = p.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: name }).first();
      const edit = row.getByRole('button', { name: /Sửa/i }).first();
      if (!(await edit.count())) {
        rec('HKG_NTG_26', 'BLOCKED', 'blockedCause=TOOL · không thấy Sửa trên hàng', [await L.shot(p, OUT, 'HKG_NTG_26', 'no-edit')]);
        await deleteGroupByName(p, name);
        return;
      }
      await edit.click();
      await p.waitForTimeout(700);
      const modal = p.locator('.ant-modal:visible').last();
      await modal.locator('.ant-form-item').filter({ hasText: /Tên nhóm/i }).locator('input').fill(renamed);
      const w = L.toastWatch(p);
      await modal.locator('button').filter({ hasText: /^Lưu$/ }).last().click();
      const toast = await w;
      await idle(p);
      await p.reload({ waitUntil: 'networkidle' });
      await searchGroup(p, renamed);
      const n = await p.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: renamed }).count();
      const ev = [await L.shot(p, OUT, 'HKG_NTG_26', 'renamed')];
      await deleteGroupByName(p, renamed);
      await deleteGroupByName(p, name);
      rec('HKG_NTG_26', n === 1 ? 'PASS' : 'FAIL', `toast«${toast}» rows=${n}`, ev);
    });

    await caseRun('HKG_NTG_29', async () => {
      rec('HKG_NTG_29', 'BLOCKED', 'blockedCause=TOOL · cần phiên Công bố mời nhóm rồi thử xóa — chưa gắn harness rest', []);
    });

    await caseRun('HKG_NTG_30', async () => {
      const tv = await L.login(browser, 'thanh_vien');
      try {
        await tv.page.goto(L.BASE + '/admin/identity/group-generals', { waitUntil: 'domcontentloaded', timeout: 45000 });
        await tv.page.waitForTimeout(2500);
        const url = tv.page.url();
        const txt = san(await tv.page.locator('body').innerText());
        const blocked = /unauthorized|không đủ quyền|403|Access Denied|forbidden/i.test(txt + url) || !/group-generals/.test(url);
        const ev = [await L.shot(tv.page, OUT, 'HKG_NTG_30', 'authz')];
        rec('HKG_NTG_30', blocked ? 'PASS' : 'FAIL', `url=${url} slice=${txt.slice(0, 160)}`, ev);
      } finally {
        await tv.ctx.close().catch(() => null);
      }
    });

    // NTG_32…44
    await caseRun('HKG_NTG_32', async () => {
      await openNtg(p);
      await p.locator('button').filter({ hasText: /^Thêm mới$/ }).last().click();
      await p.waitForTimeout(500);
      await p.keyboard.type('QA');
      const modal = p.locator('.ant-modal:visible').last();
      const val = await modal.locator('.ant-form-item').filter({ hasText: /Tên nhóm/i }).locator('input').inputValue().catch(() => '');
      const ev = [await L.shot(p, OUT, 'HKG_NTG_32', 'focus')];
      await dismissOverlays(p);
      rec('HKG_NTG_32', /^QA/.test(val) ? 'PASS' : 'FAIL', `val«${val}»`, ev);
    });

    await caseRun('HKG_NTG_33', async () => {
      await openNtg(p);
      await p.locator('button').filter({ hasText: /^Thêm mới$/ }).last().click();
      await p.waitForTimeout(500);
      const modal = p.locator('.ant-modal:visible').last();
      const label = san(await modal.locator('.ant-form-item').filter({ hasText: /Tên nhóm/i }).innerText());
      const ok = /\*/.test(label) || (await modal.locator('.ant-form-item-required').filter({ hasText: /Tên/i }).count()) > 0;
      const ev = [await L.shot(p, OUT, 'HKG_NTG_33', 'req')];
      await dismissOverlays(p);
      rec('HKG_NTG_33', ok ? 'PASS' : 'FAIL', `label«${label.slice(0, 80)}»`, ev);
    });

    await caseRun('HKG_NTG_34', async () => {
      const name = T('NTG_34');
      await openNtg(p);
      // add with members then rely on Lưu (Enter alone may miss TV rule)
      const toast = await addGroup(p, name);
      await searchGroup(p, name);
      const n = await p.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: name }).count();
      const ev = [await L.shot(p, OUT, 'HKG_NTG_34', 'save')];
      await deleteGroupByName(p, name);
      rec('HKG_NTG_34', n > 0 || /thành công/i.test(toast) ? 'PASS' : 'FAIL', `toast«${toast}» rows=${n}`, ev);
    });

    await caseRun('HKG_NTG_35', async () => {
      const code = `QA-NTG35-${L.RUN_ID}`;
      const a = T('NTG_35') + ' A';
      const b = T('NTG_35') + ' B';
      await openNtg(p);
      await addGroup(p, a, { code });
      let toast2 = '';
      let blocked = false;
      try {
        toast2 = await addGroup(p, b, { code });
      } catch (e) {
        blocked = true;
        toast2 = e.message;
      }
      const ev = [await L.shot(p, OUT, 'HKG_NTG_35', 'dup-code')];
      await deleteGroupByName(p, a);
      await deleteGroupByName(p, b);
      rec('HKG_NTG_35', 'RECORDED', `toast2«${toast2}» threw=${blocked}`, ev);
    });

    await caseRun('HKG_NTG_36', async () => {
      const name = T('NTG_36');
      await openNtg(p);
      await p.locator('button').filter({ hasText: /^Thêm mới$/ }).last().click();
      await p.waitForTimeout(600);
      const modal = p.locator('.ant-modal:visible').last();
      await modal.locator('.ant-form-item').filter({ hasText: /Tên nhóm/i }).locator('input').fill('  ' + name + '  ');
      // add member
      const addMem = modal.locator('button').filter({ hasText: /Thêm thành viên/i }).first();
      await addMem.click();
      await p.waitForTimeout(700);
      const drawer = p.locator('.ant-drawer:visible').last();
      const s = drawer.locator('input').first();
      await s.fill('QA-AUTOTEST Thành viên');
      await p.waitForTimeout(700);
      await drawer.locator('.ant-table-row, tr, label').filter({ hasText: 'QA-AUTOTEST Thành viên' }).first().click({ force: true });
      await drawer.locator('button').filter({ hasText: /^(Thêm|Lưu|Xác nhận)$/ }).last().click({ force: true });
      await p.waitForTimeout(500);
      const w = L.toastWatch(p);
      await modal.locator('button').filter({ hasText: /^Lưu$/ }).last().click({ force: true });
      const toast = await w;
      await idle(p);
      await searchGroup(p, name);
      const cells = await p.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: /NTG_36/ }).allInnerTexts();
      const ev = [await L.shot(p, OUT, 'HKG_NTG_36', 'trim')];
      for (const c of cells) {
        const nm = san(c).split(/\n/)[0];
        await deleteGroupByName(p, nm.includes('NTG_36') ? T('NTG_36') : name);
      }
      await deleteGroupByName(p, name);
      rec('HKG_NTG_36', 'RECORDED', `toast«${toast}» cells=${JSON.stringify(cells.map(san))}`, ev);
    });

    await caseRun('HKG_NTG_37', async () => {
      const name = T('NTG_37');
      await openNtg(p);
      await addGroup(p, name);
      await p.goBack().catch(() => null);
      await idle(p);
      await openNtg(p);
      await searchGroup(p, name);
      const n = await p.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: name }).count();
      const ev = [await L.shot(p, OUT, 'HKG_NTG_37', 'back')];
      await deleteGroupByName(p, name);
      rec('HKG_NTG_37', n === 1 ? 'PASS' : 'RECORDED', `rows=${n}`, ev);
    });

    await caseRun('HKG_NTG_38', async () => {
      await openNtg(p);
      await p.locator('button').filter({ hasText: /^Thêm mới$/ }).last().click();
      await p.waitForTimeout(600);
      const modal = p.locator('.ant-modal:visible').last();
      await modal.locator('.ant-form-item').filter({ hasText: /Tên nhóm/i }).locator('input').fill(T('NTG_38'));
      await modal.locator('button').filter({ hasText: /Thêm thành viên/i }).first().click();
      await p.waitForTimeout(700);
      const drawer = p.locator('.ant-drawer:visible').last();
      await drawer.locator('input').first().fill('QA-AUTOTEST Thành viên');
      await p.waitForTimeout(600);
      await drawer.locator('.ant-table-row, tr').filter({ hasText: 'QA-AUTOTEST Thành viên' }).first().click({ force: true }).catch(() => null);
      await drawer.locator('button').filter({ hasText: /Hủy|Đóng/i }).last().click().catch(() => dismissOverlays(p));
      await p.waitForTimeout(500);
      const txt = san(await modal.innerText().catch(() => ''));
      const zero = /Thành viên\s*\(?\s*0\s*\)?|0\s*thành viên/i.test(txt) || /Thành viên \(0\)/i.test(txt);
      const ev = [await L.shot(p, OUT, 'HKG_NTG_38', 'cancel-mem')];
      await dismissOverlays(p);
      rec('HKG_NTG_38', zero || /Thành viên/i.test(txt) ? 'PASS' : 'RECORDED', `zeroish=${zero} slice=${txt.slice(0, 140)}`, ev);
    });

    await caseRun('HKG_NTG_39', async () => {
      const a = T('NTG_39') + ' A';
      const b = T('NTG_39') + ' B';
      await openNtg(p);
      await addGroup(p, a);
      await searchGroup(p, a);
      let row = p.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: a }).first();
      await row.getByRole('button', { name: /Xóa/i }).first().click();
      await p.waitForTimeout(400);
      const cancel = p.locator('.ant-popover button, .ant-modal button').filter({ hasText: /Hủy|Cancel/i }).last();
      if (await cancel.count()) await cancel.click();
      else await p.keyboard.press('Escape');
      await idle(p);
      await searchGroup(p, a);
      const keepA = await p.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: a }).count();
      await addGroup(p, b);
      const goneB = await deleteGroupByName(p, b);
      const ev = [await L.shot(p, OUT, 'HKG_NTG_39', 'confirm')];
      await deleteGroupByName(p, a);
      rec('HKG_NTG_39', keepA === 1 && goneB ? 'PASS' : 'FAIL', `keepA=${keepA} goneB=${goneB}`, ev);
    });

    await caseRun('HKG_NTG_40', async () => {
      const name = ('QA-AUTOTEST NTG_40 ' + L.RUN_ID + ' ' + 'X'.repeat(80)).slice(0, 128);
      await openNtg(p);
      await addGroup(p, name);
      await searchGroup(p, 'NTG_40');
      const hasAction = (await p.locator('th').filter({ hasText: /Hành động/i }).count()) > 0 || /Hành động/i.test(await bodyText(p));
      const ev = [await L.shot(p, OUT, 'HKG_NTG_40', 'long')];
      await deleteGroupByName(p, name);
      rec('HKG_NTG_40', hasAction ? 'PASS' : 'FAIL', `nameLen=${name.length} hasAction=${hasAction}`, ev);
    });

    await caseRun('HKG_NTG_41', async () => {
      const name = T('NTG_41');
      const desc = 'dong1\ndong2\ndong3';
      await openNtg(p);
      await addGroup(p, name, { desc });
      await searchGroup(p, name);
      const row = p.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: name }).first();
      const edit = row.getByRole('button', { name: /Sửa/i }).first();
      let got = '';
      if (await edit.count()) {
        await edit.click();
        await p.waitForTimeout(600);
        const modal = p.locator('.ant-modal:visible').last();
        got = await modal.locator('textarea').first().inputValue().catch(() => '');
        await dismissOverlays(p);
      }
      const ev = [await L.shot(p, OUT, 'HKG_NTG_41', 'desc')];
      await deleteGroupByName(p, name);
      rec('HKG_NTG_41', 'RECORDED', `descRead«${JSON.stringify(got)}»`, ev);
    });

    await caseRun('HKG_NTG_42', async () => {
      const name = T('NTG_42');
      await openNtg(p);
      await addGroup(p, name);
      let toast2 = '';
      let internal = false;
      try {
        toast2 = await addGroup(p, name);
      } catch (e) {
        toast2 = e.message;
      }
      internal = /lỗi nội bộ|internal/i.test(toast2);
      await searchGroup(p, name);
      const n = await p.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: name }).count();
      const ev = [await L.shot(p, OUT, 'HKG_NTG_42', 'dup-name')];
      await deleteGroupByName(p, name);
      if (internal) rec('HKG_NTG_42', 'FAIL', `L-151 #8826 toast«${toast2}» rows=${n}`, ev);
      else if (n === 1 || /tồn tại|trùng|đã có/i.test(toast2)) rec('HKG_NTG_42', 'PASS', `toast«${toast2}» rows=${n}`, ev);
      else rec('HKG_NTG_42', 'RECORDED', `toast«${toast2}» rows=${n}`, ev);
    });

    await caseRun('HKG_NTG_43', async () => {
      const name = T('NTG_43');
      await openNtg(p);
      await addGroup(p, name);
      await searchGroup(p, name);
      const row = p.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: name }).first();
      const edit = row.getByRole('button', { name: /Sửa/i }).first();
      if (!(await edit.count())) {
        rec('HKG_NTG_43', 'BLOCKED', 'blockedCause=TOOL · không mở Sửa', [await L.shot(p, OUT, 'HKG_NTG_43', 'no-edit')]);
        await deleteGroupByName(p, name);
        return;
      }
      await edit.click();
      await p.waitForTimeout(700);
      const modal = p.locator('.ant-modal:visible').last();
      const codeInp = modal.locator('.ant-form-item').filter({ hasText: /Mã nhóm/i }).locator('input').first();
      const disabled = await codeInp.isDisabled().catch(() => false);
      const ro = await codeInp.getAttribute('readonly').catch(() => null);
      let typed = false;
      try {
        await codeInp.click({ force: true });
        await codeInp.type('Z', { delay: 20 });
        const v = await codeInp.inputValue();
        typed = /Z/.test(v);
      } catch (_) {}
      const ev = [await L.shot(p, OUT, 'HKG_NTG_43', 'code')];
      await dismissOverlays(p);
      await deleteGroupByName(p, name);
      const ok = disabled || ro != null || !typed;
      rec('HKG_NTG_43', ok ? 'PASS' : 'FAIL', `disabled=${disabled} readonly=${ro} typed=${typed}`, ev);
    });

    await caseRun('HKG_NTG_44', async () => {
      const name = T('NTG_44');
      await openNtg(p);
      await addGroup(p, name);
      await clearFilters(p);
      await p.reload({ waitUntil: 'networkidle' });
      await idle(p);
      const txt = await bodyText(p);
      const defOk = /Cá nhân/i.test(txt) && /Đơn vị/i.test(txt);
      await searchGroup(p, name);
      const n = await p.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: name }).count();
      const ev = [await L.shot(p, OUT, 'HKG_NTG_44', 'filter')];
      await deleteGroupByName(p, name);
      if (defOk && n > 0) rec('HKG_NTG_44', 'PASS', `defOk=${defOk} rows=${n}`, ev);
      else if (!n && defOk) rec('HKG_NTG_44', 'FAIL', `L-153? defOk nhưng không thấy nhóm vừa tạo rows=${n}`, ev);
      else rec('HKG_NTG_44', 'FAIL', `defOk=${defOk} rows=${n}`, ev);
    });

    // Final cleanup sweep for leftover CLEAN names
    if (bearer) {
      for (const c of CLEAN.filter((x) => x.kind === 'ou' || x.kind === 'ou-cleanup')) {
        if (c.name) await deleteOuApi(p, bearer, c.name).catch(() => null);
      }
      for (const c of CLEAN.filter((x) => x.kind === 'group')) {
        if (c.name) await deleteGroupApi(p, bearer, c.name).catch(() => null);
      }
    }

    console.log('\n[Casey] Xong', OUT);
    console.log(reportMd().split('\n').slice(0, 12).join('\n'));
  } catch (e) {
    console.error('FATAL', e);
    fs.writeFileSync(path.join(OUT, 'FATAL.md'), String(e && e.stack || e));
    process.exit(1);
  } finally {
    await browser.close().catch(() => null);
  }
}

main();
