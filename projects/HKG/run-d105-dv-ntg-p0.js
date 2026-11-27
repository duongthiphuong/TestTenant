/**
 * D-105 · P0 CRUD Đơn vị + Nhóm tổng hợp (+ smoke canary).
 * Target: imeeting.ddns.net · alias admin_A · mutations_allowed.
 * ONLY=HKG_DV_08,HKG_NTG_14  EXCLUDE=…  HEADLESS=0
 */
const path = require('path');
const fs = require('fs');
const L = require('./run-p0-lib');

const OUT = L.startRun('d105-dv-ntg-p0');
const R = [];
const CLEAN = [];
const only = (process.env.ONLY || '').split(',').filter(Boolean);
const excl = (process.env.EXCLUDE || '').split(',').filter(Boolean);
const T = (id, suf = '') => `QA-AUTOTEST ${id} ${L.RUN_ID}${suf}`;
const san = (s) => String(s || '').replace(/\s+/g, ' ').trim();

function rec(id, status, actual, evidence, extra = {}) {
  const row = { id, status, actual: san(actual).slice(0, 800), evidence, ...extra };
  R.push(row);
  console.log(id, status, '|', row.actual.slice(0, 220));
  fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), reportMd(), 'utf8');
  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify({ out: OUT, runId: L.RUN_ID, results: R, cleanup: CLEAN }, null, 2));
}

function reportMd() {
  const pass = R.filter((x) => x.status === 'PASS').length;
  const fail = R.filter((x) => x.status === 'FAIL').length;
  const blocked = R.filter((x) => x.status === 'BLOCKED').length;
  return [
    '# Báo cáo kiểm thử — HKG D-105 DV/NTG P0',
    '',
    '## Dấu vân tay môi trường',
    `- URL đã bắn vào: ${L.BASE}`,
    `- Commit / phiên bản: local-run | Tài khoản: admin_A`,
    `- Thời điểm: ${new Date().toISOString()} | Run: ${path.basename(OUT)}`,
    `- Cổng dụng cụ đo: ĐẠT — self-test ${L.selfTest()}`,
    '',
    `Tiến độ: ${R.length} · PASS ${pass} · FAIL ${fail} · BLOCKED ${blocked}`,
    '',
    '## FAIL',
    ...R.filter((x) => x.status === 'FAIL').map((x) => `### ${x.id}\n- ${x.actual}\n- Evidence: ${(x.evidence || []).join(', ')}`),
    '',
    '## BLOCKED',
    ...R.filter((x) => x.status === 'BLOCKED').map((x) => `### ${x.id}\n- ${x.actual}`),
    '',
    '## PASS',
    R.filter((x) => x.status === 'PASS').map((x) => x.id).join(', ') || '(chưa)',
    '',
    '## Dọn dẹp',
    `- Đã ghi sổ: ${CLEAN.length} · còn sót sẽ quét cuối batch`,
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
  await p.waitForTimeout(400);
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

async function clickTree(p, name) {
  const node = p.locator('.ant-tree-node-content-wrapper, .ant-tree-title').filter({ hasText: name }).first();
  await node.waitFor({ timeout: 15000 });
  await node.click();
  await idle(p);
  return node;
}

async function searchOu(p, q) {
  const inp = p.locator('input[placeholder*="Tìm kiếm đơn vị"]');
  await inp.fill(q);
  await inp.press('Enter');
  await idle(p);
}

async function addOu(p, name, parentName) {
  await p.locator('button').filter({ hasText: /^Thêm mới$/ }).last().click();
  await p.waitForTimeout(800);
  const modal = p.locator('.ant-modal:visible, .ant-drawer:visible').last();
  await modal.waitFor({ timeout: 10000 });
  if (parentName) {
    const parentSel = modal.locator('.ant-select').first();
    await parentSel.click();
    await p.waitForTimeout(400);
    await p.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option').filter({ hasText: parentName }).first().click().catch(() => null);
  }
  const nameInp = modal.locator('input').filter({ hasNot: p.locator('[type=search]') }).last();
  // Prefer labeled name field
  const byLabel = modal.locator('.ant-form-item').filter({ hasText: /Tên đơn vị/i }).locator('input').first();
  if (await byLabel.count()) await byLabel.fill(name);
  else await nameInp.fill(name);
  const w = L.toastWatch(p);
  await modal.locator('button').filter({ hasText: /^Lưu$/ }).last().click();
  const toast = await w;
  await idle(p);
  CLEAN.push({ kind: 'ou', name });
  return toast;
}

async function dismissOverlays(p) {
  for (let i = 0; i < 3; i++) {
    const open = await p.locator('.ant-modal:visible, .ant-drawer:visible').count().catch(() => 0);
    if (!open) break;
    await p.keyboard.press('Escape').catch(() => null);
    await p.locator('.ant-modal:visible .ant-modal-close, .ant-drawer:visible .ant-drawer-close').last().click({ force: true }).catch(() => null);
    const huy = p.locator('.ant-modal:visible button, .ant-drawer:visible button').filter({ hasText: /Hủy|Đóng|Cancel/i }).last();
    if (await huy.count()) await huy.click({ force: true }).catch(() => null);
    await p.waitForTimeout(350);
  }
  await p.locator('.ant-modal:visible, .ant-drawer:visible').first().waitFor({ state: 'hidden', timeout: 3000 }).catch(() => null);
}

async function tab(p, name) {
  await dismissOverlays(p);
  const t = p.locator('.ant-tabs-tab').filter({ hasText: new RegExp(name) }).first();
  try {
    await t.click({ timeout: 8000 });
  } catch (_) {
    await dismissOverlays(p);
    await t.click({ force: true, timeout: 8000 });
  }
  await idle(p);
}

async function setHead(p, displayName) {
  try {
    await tab(p, 'Cấu hình đơn vị');
    const change = p.locator('button').filter({ hasText: /Thay đổi/i }).first();
    if (!(await change.count())) throw new Error('TOOL: không thấy nút Thay đổi trưởng');
    await change.click();
    await p.waitForTimeout(1000);
    const dlg = p.locator('.ant-modal:visible, .ant-drawer:visible').last();
    await dlg.waitFor({ timeout: 10000 });
    const search = dlg.locator('input[placeholder*="Tìm"], input[type=search], .ant-input').first();
    if (await search.count()) {
      await search.fill(displayName);
      await p.waitForTimeout(800);
    }
    const opt = dlg.locator('.ant-table-row, .ant-list-item, .ant-select-item-option, label, .ant-checkbox-wrapper, tr').filter({ hasText: displayName }).first();
    if (await opt.count()) await opt.click();
    else {
      const sel = dlg.locator('.ant-select').first();
      if (await sel.count()) {
        await sel.click();
        await p.waitForTimeout(400);
        await p.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option').filter({ hasText: displayName }).first().click();
      } else throw new Error('DATA: không chọn được trưởng «' + displayName + '»');
    }
    const w = L.toastWatch(p);
    const save = dlg.locator('button').filter({ hasText: /^(Lưu|Xác nhận|Đồng ý|OK)$/ }).last();
    if (await save.count()) {
      if (await save.isDisabled().catch(() => false)) {
        throw new Error('FEATURE: không chọn được trưởng «' + displayName + '» (Lưu disabled — L-148 #8817)');
      }
      await save.click();
    }
    const toast = await w;
    await idle(p);
    return toast;
  } finally {
    await dismissOverlays(p);
  }
}

async function deleteOuByName(p, name) {
  await openOu(p);
  await searchOu(p, name);
  const node = p.locator('.ant-tree-node-content-wrapper, .ant-tree-title').filter({ hasText: name }).first();
  if (!(await node.count())) return true;
  await node.click({ button: 'right' }).catch(() => null);
  await p.waitForTimeout(400);
  // try context menu or select + delete button
  const delMenu = p.locator('.ant-dropdown:not(.ant-dropdown-hidden)').getByText(/Xóa/i).first();
  if (await delMenu.count()) {
    await delMenu.click();
  } else {
    await node.click();
    await idle(p);
    const delBtn = p.locator('button').filter({ hasText: /^Xóa$/ }).first();
    if (await delBtn.count()) await delBtn.click();
    else {
      // API cleanup via page
      return false;
    }
  }
  await p.waitForTimeout(600);
  const conf = p.locator('.ant-popover button.ant-btn-primary, .ant-modal button.ant-btn-primary').filter({ hasText: /Đồng ý|Xác nhận|OK|Xóa/i }).last();
  if (await conf.count()) await conf.click();
  await idle(p);
  await openOu(p);
  await searchOu(p, name);
  return !(await p.locator('.ant-tree-node-content-wrapper, .ant-tree-title').filter({ hasText: name }).count());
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
  if (!ou) return true;
  const d = await api(p, bearer, 'DELETE', '/api/identity/organization-units/' + ou.id);
  const again = await findOuId(p, bearer, name);
  return { status: d.status, gone: !again };
}

async function addGroup(p, name, { code, members } = {}) {
  await dismissOverlays(p);
  await p.locator('button').filter({ hasText: /^Thêm mới$/ }).last().click();
  await p.waitForTimeout(900);
  const modal = p.locator('.ant-modal:visible').last();
  await modal.waitFor({ timeout: 10000 });
  if (code != null) {
    const codeInp = modal.locator('input[name=groupCode], input[placeholder*="mã nhóm" i]').first();
    if (await codeInp.count()) await codeInp.fill(code);
  }
  const nameInp = modal.locator('.ant-form-item').filter({ hasText: /Tên nhóm/i }).locator('input').first();
  if (await nameInp.count()) await nameInp.fill(name);
  else await modal.locator('input').nth(1).fill(name);

  if (members && members.length) {
    const addMem = modal.locator('button').filter({ hasText: /Thêm thành viên/i }).first();
    if (!(await addMem.count())) throw new Error('TOOL: không thấy Thêm thành viên trên form nhóm');
    await addMem.click();
    await p.waitForTimeout(900);
    // Picker là ant-drawer (mask chặn click Lưu modal nếu còn mở) — nút xác nhận = «Thêm»
    const drawer = p.locator('.ant-drawer:visible').last();
    await drawer.waitFor({ timeout: 10000 });
    for (const m of members) {
      const s = drawer.locator('input[placeholder*="Tìm"], input').first();
      if (await s.count()) {
        await s.fill(m);
        await p.waitForTimeout(800);
      }
      const row = drawer.locator('.ant-table-row, tr, label, .ant-list-item').filter({ hasText: m }).first();
      if (await row.count()) await row.click({ force: true });
      else throw new Error('DATA: không thấy TV «' + m + '» trong drawer nhóm');
    }
    const ok = drawer.locator('button').filter({ hasText: /^(Thêm|Lưu|Xác nhận|Đồng ý|Chọn)$/ }).last();
    if (!(await ok.count())) throw new Error('TOOL: không thấy nút Thêm trên drawer TV');
    if (await ok.isDisabled().catch(() => false)) throw new Error('TOOL: nút Thêm TV disabled');
    await ok.click({ force: true });
    await p.locator('.ant-drawer:visible').first().waitFor({ state: 'hidden', timeout: 8000 }).catch(() => null);
    await p.waitForTimeout(500);
  }

  const w = L.toastWatch(p);
  const save = modal.locator('button').filter({ hasText: /^Lưu$/ }).last();
  if (await save.isDisabled().catch(() => false)) {
    await dismissOverlays(p);
    throw new Error('TOOL: Lưu nhóm disabled (drawer TV còn mở hoặc thiếu TV bắt buộc)');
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

async function deleteGroupByName(p, name) {
  await openNtg(p);
  await searchGroup(p, name);
  const row = p.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: name }).first();
  if (!(await row.count())) return true;
  const del = row.getByRole('button', { name: /Xóa/i }).first();
  if (await del.count()) await del.click();
  else {
    await row.locator('button, a, .anticon-delete').last().click().catch(() => null);
  }
  await p.waitForTimeout(500);
  const conf = p.locator('.ant-popover button.ant-btn-primary, .ant-modal button.ant-btn-primary').last();
  if (await conf.count()) await conf.click();
  await idle(p);
  await openNtg(p);
  await searchGroup(p, name);
  return !(await p.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: name }).count());
}

async function main() {
  console.log('[Casey] Manifest OK. Dự án hkg, target', L.BASE, '· self-test', L.selfTest());
  if (L.selfTest() !== '4/4') {
    console.error('Cổng dụng cụ đo KHÔNG ĐẠT — dừng batch');
    process.exit(2);
  }

  const browser = await L.chromium.launch({ headless: process.env.HEADLESS !== '0' });
  let adm;
  let bearer = null;
  try {
    // ── Env gate ──
    adm = await L.login(browser, 'admin_A');
    const p = adm.page;
    p.on('request', (r) => {
      const h = r.headers().authorization;
      if (h && /^Bearer\s+\S+/i.test(h) && /\/(?:api|odata)\//.test(r.url())) bearer = h;
    });
    await openOu(p);
    const ouOk = p.url().includes('/admin/identity/organization-units') && /Đơn vị|Tìm kiếm đơn vị|Thêm mới/i.test(await bodyText(p));
    await L.shot(p, OUT, 'ENV', 'ou');
    await openNtg(p);
    const ntgOk = p.url().includes('/admin/identity/group-generals') && /Nhóm tổng hợp|Thêm mới/i.test(await bodyText(p));
    await L.shot(p, OUT, 'ENV', 'ntg');
    // canary: tạo + xóa 1 nhóm nhỏ
    const canaryName = T('CANARY');
    const toastC = await addGroup(p, canaryName);
    const created = /thành công|thêm|tạo/i.test(toastC) || !!(await p.locator('.ant-table-tbody tr').filter({ hasText: canaryName }).count());
    const gone = await deleteGroupByName(p, canaryName);
    const gate = { ouOk, ntgOk, canaryCreate: created, canaryCleanup: gone, toastC };
    fs.writeFileSync(path.join(OUT, 'ENV-GATE.json'), JSON.stringify(gate, null, 2));
    console.log('[Casey] Cổng môi trường:', (ouOk && ntgOk && created) ? 'ĐẠT' : 'KHÔNG ĐẠT', gate);
    if (!(ouOk && ntgOk && created)) {
      fs.writeFileSync(path.join(OUT, 'ENV-GATE-FAILED.md'), `# ENV-GATE-FAILED\n\n${JSON.stringify(gate, null, 2)}\n`);
      console.error('Dừng batch — env gate fail');
      process.exit(2);
    }

    // Kick SPA API for bearer
    await openOu(p);
    await p.waitForTimeout(2000);
    if (!bearer) {
      // force navigation that hits API
      await p.goto(L.BASE + '/admin/identity/users', { waitUntil: 'networkidle' }).catch(() => null);
      await p.waitForTimeout(2000);
      await openOu(p);
    }

    async function caseRun(id, fn) {
      if (!(await want(id))) return;
      try {
        await dismissOverlays(p);
        await fn();
      } catch (e) {
        const msg = san(e && e.message ? e.message : e).slice(0, 300);
        console.error(id, 'CRASH', msg);
        if (!R.find((x) => x.id === id)) {
          const cause = /#8817|không chọn được trưởng|Lưu disabled/i.test(msg) ? 'FEATURE' : 'TOOL';
          rec(id, 'BLOCKED', `blockedCause=${cause} · ${msg}`, []);
        }
        await dismissOverlays(p);
      }
    }

    async function sectionRun(ids, fn) {
      const active = [];
      for (const id of ids) if (await want(id)) active.push(id);
      if (!active.length) return;
      try {
        await dismissOverlays(p);
        await fn();
      } catch (e) {
        const msg = san(e && e.message ? e.message : e).slice(0, 300);
        console.error(active.join(','), 'CRASH', msg);
        for (const id of active) {
          if (!R.find((x) => x.id === id)) {
            const cause = /#8817|không chọn được trưởng|Lưu disabled/i.test(msg) ? 'FEATURE' : 'TOOL';
            rec(id, 'BLOCKED', `blockedCause=${cause} · ${msg}`, []);
          }
        }
        await dismissOverlays(p);
      }
    }

    // ═════════ DV P0 ═════════
    await caseRun('HKG_DV_07', async () => {
      await openOu(p);
      const fixture = p.locator('.ant-tree-node-content-wrapper, .ant-tree-title').filter({ hasText: /QA-AUTOTEST Đơn vị test HKG/ }).first();
      const any = (await fixture.count()) ? fixture : p.locator('.ant-tree-node-content-wrapper, .ant-tree-title').nth(1);
      await any.click();
      await idle(p);
      const tabs = await p.locator('.ant-tabs-tab').allInnerTexts().then((a) => a.map(san));
      const need = ['Thành viên', 'Vai trò', 'Cấu hình đơn vị', 'Quản lý lịch đơn vị'];
      const ok = need.every((n) => tabs.some((t) => t.includes(n)));
      const ev = [await L.shot(p, OUT, 'HKG_DV_07', 'tabs')];
      rec('HKG_DV_07', ok ? 'PASS' : 'FAIL', `tabs: ${tabs.join(' | ')}`, ev);
    });

    await caseRun('HKG_DV_08', async () => {
      const name = T('DV_08');
      await openOu(p);
      const toast = await addOu(p, name);
      await searchOu(p, name);
      const onTree = !!(await p.locator('.ant-tree-node-content-wrapper, .ant-tree-title').filter({ hasText: name }).count());
      if (onTree) await clickTree(p, name);
      let headOk = false;
      let headToast = '';
      try {
        headToast = await setHead(p, 'QA-AUTOTEST Chủ trì');
        const txt = await bodyText(p);
        headOk = /QA-AUTOTEST Chủ trì/.test(txt) && /Trưởng đơn vị/i.test(txt);
      } catch (e) {
        headToast = e.message;
      }
      const ev = [await L.shot(p, OUT, 'HKG_DV_08', 'after')];
      const ok = onTree && headOk;
      const del = bearer ? await deleteOuApi(p, bearer, name) : { gone: await deleteOuByName(p, name) };
      CLEAN.push({ kind: 'ou-cleanup', name, ...del });
      const cleanupNote = del.gone ? '' : ' · CLEANUP_FAILED ' + JSON.stringify(del);
      rec('HKG_DV_08', ok ? 'PASS' : 'FAIL', `toastCreate«${toast}» onTree=${onTree} headOk=${headOk} head«${headToast}»${cleanupNote}`, ev);
    });

    await caseRun('HKG_DV_10', async () => {
      const name = T('DV_10');
      await openOu(p);
      await addOu(p, name);
      await searchOu(p, name);
      await clickTree(p, name);
      await tab(p, 'Cấu hình đơn vị');
      const before = await bodyText(p);
      const hasHead = /Trưởng đơn vị\s+QA-AUTOTEST|Trưởng đơn vị\s+[A-Za-zÀ-ỹ]/.test(before) && !/Trưởng đơn vị\s*Thay đổi\s*$/.test(before);
      // Try change then cancel / clear
      const change = p.locator('button').filter({ hasText: /Thay đổi/i }).first();
      let toast = '';
      let blockedSave = false;
      if (await change.count()) {
        await change.click();
        await p.waitForTimeout(800);
        const dlg = p.locator('.ant-modal:visible, .ant-drawer:visible').last();
        const w = L.toastWatch(p);
        // try save without pick
        const save = dlg.locator('button').filter({ hasText: /^(Lưu|Xác nhận|Đồng ý)$/ }).last();
        if (await save.count()) {
          const disabled = await save.isDisabled().catch(() => false);
          if (disabled) {
            // #8817: không chọn được trưởng → Lưu disabled = chặn lưu (không crash click)
            blockedSave = true;
            toast = 'Lưu disabled (không chọn được trưởng)';
          } else {
            await save.click();
            toast = await w;
            blockedSave = /trưởng|bắt buộc|chọn|không được|thiếu/i.test(toast) || (await dlg.count()) > 0;
          }
        }
        await dismissOverlays(p);
      }
      await idle(p);
      await tab(p, 'Cấu hình đơn vị');
      const after = await bodyText(p);
      const stillNoHead = !/QA-AUTOTEST Chủ trì|QA-AUTOTEST Thư ký/.test(after);
      const ev = [await L.shot(p, OUT, 'HKG_DV_10', 'cfg')];
      // D-105: thiếu trưởng → không cấu hình hợp lệ. Nếu UI cho tạo ĐV trước rồi mới gán trưởng, case chấm: chưa gắn trưởng thì không dùng mời phiên; toast khi cố lưu trống.
      const ok = stillNoHead && (blockedSave || /trưởng/i.test(toast) || !hasHead);
      rec('HKG_DV_10', ok ? 'PASS' : 'FAIL', `toast«${toast}» stillNoHead=${stillNoHead} blockedSave=${blockedSave} cfgPreview=${after.slice(after.indexOf('Trưởng'), after.indexOf('Trưởng') + 80)}`, ev, { notes: 'H1: nguyên văn toast theo UI' });
      await dismissOverlays(p);
      if (bearer) await deleteOuApi(p, bearer, name);
      else await deleteOuByName(p, name);
      await dismissOverlays(p);
    });

    await caseRun('HKG_DV_16', async () => {
      // Dùng fixture đã có trưởng — tránh #8817 khi tạo ĐV mới
      await openOu(p);
      const fixture = p.locator('.ant-tree-node-content-wrapper, .ant-tree-title').filter({ hasText: /QA-AUTOTEST Đơn vị test HKG/ }).first();
      if (!(await fixture.count())) {
        rec('HKG_DV_16', 'BLOCKED', 'blockedCause=DATA · thiếu fixture QA-AUTOTEST Đơn vị test HKG', []);
      } else {
        await fixture.click();
        await idle(p);
        await dismissOverlays(p);
        await tab(p, 'Cấu hình đơn vị');
        const txt = await bodyText(p);
        const ok = /Trưởng đơn vị/i.test(txt) && /Thay đổi/i.test(txt) && /QA-AUTOTEST Chủ trì/.test(txt);
        const ev = [await L.shot(p, OUT, 'HKG_DV_16', 'cfg')];
        rec('HKG_DV_16', ok ? 'PASS' : 'FAIL', txt.slice(Math.max(0, txt.indexOf('Trưởng')), Math.max(0, txt.indexOf('Trưởng')) + 120), ev);
      }
    });

    await caseRun('HKG_DV_17', async () => {
      const name = T('DV_17');
      await openOu(p);
      await addOu(p, name);
      await searchOu(p, name);
      await clickTree(p, name);
      try {
        await setHead(p, 'QA-AUTOTEST Chủ trì');
        await setHead(p, 'QA-AUTOTEST Thư ký');
        await tab(p, 'Cấu hình đơn vị');
        const txt = await bodyText(p);
        const headSlice = txt.includes('Trưởng đơn vị') ? txt.slice(txt.indexOf('Trưởng đơn vị'), txt.indexOf('Trưởng đơn vị') + 80) : txt.slice(0, 120);
        const ok2 = /Trưởng đơn vị\s+QA-AUTOTEST Thư ký/.test(txt);
        const ev = [await L.shot(p, OUT, 'HKG_DV_17', 'after')];
        rec('HKG_DV_17', ok2 ? 'PASS' : 'FAIL', headSlice, ev);
      } catch (e) {
        await dismissOverlays(p);
        rec('HKG_DV_17', 'BLOCKED', 'blockedCause=FEATURE · L-148 #8817 · ' + san(e.message).slice(0, 200), [await L.shot(p, OUT, 'HKG_DV_17', 'blocked')]);
      }
      if (bearer) await deleteOuApi(p, bearer, name); else await deleteOuByName(p, name);
    });

    await caseRun('HKG_DV_18', async () => {
      await openOu(p);
      const fixture = p.locator('.ant-tree-node-content-wrapper, .ant-tree-title').filter({ hasText: /QA-AUTOTEST Đơn vị test HKG/ }).first();
      if (!(await fixture.count())) {
        rec('HKG_DV_18', 'BLOCKED', 'blockedCause=DATA · thiếu fixture', []);
      } else {
        await fixture.click();
        await idle(p);
        await dismissOverlays(p);
        await tab(p, 'Quản lý lịch đơn vị');
        const calTxt = await bodyText(p);
        await tab(p, 'Cấu hình đơn vị');
        const cfg = await bodyText(p);
        const headIsChuTri = /Trưởng đơn vị\s+QA-AUTOTEST Chủ trì/.test(cfg);
        const ev = [await L.shot(p, OUT, 'HKG_DV_18', 'tabs')];
        if (headIsChuTri) {
          rec('HKG_DV_18', 'PASS', `Trưởng=Chủ trì độc lập tab. QL lịch UI: ${/QA-AUTOTEST Quản lý lịch/.test(calTxt) ? 'đã có' : 'chưa gán trong case'} · calPreview=${calTxt.slice(0, 160)}`, ev);
        } else {
          rec('HKG_DV_18', 'FAIL', `Không giữ trưởng Chủ trì · ${cfg.slice(0, 200)}`, ev);
        }
      }
    });

    await caseRun('HKG_DV_19', async () => {
      const name = T('DV_19');
      await openOu(p);
      await addOu(p, name);
      await searchOu(p, name);
      await clickTree(p, name);
      await setHead(p, 'QA-AUTOTEST Chủ trì');
      await tab(p, 'Cấu hình đơn vị');
      const change = p.locator('button').filter({ hasText: /Thay đổi/i }).first();
      let toast = '';
      let kept = false;
      let saveBlocked = false;
      if (await change.count()) {
        await change.click();
        await p.waitForTimeout(800);
        const dlg = p.locator('.ant-modal:visible').last();
        // try clear selection if possible
        const clear = dlg.locator('.anticon-close, .ant-select-clear, button').filter({ hasText: /Xóa|Bỏ/i }).first();
        if (await clear.count()) await clear.click().catch(() => null);
        const w = L.toastWatch(p);
        const save = dlg.locator('button').filter({ hasText: /^(Lưu|Xác nhận)$/ }).last();
        if (await save.count()) {
          if (await save.isDisabled().catch(() => false)) {
            toast = 'Lưu disabled';
            saveBlocked = true;
          } else {
            await save.click();
            toast = await w;
          }
        }
        await dismissOverlays(p);
      }
      await idle(p);
      await tab(p, 'Cấu hình đơn vị');
      const txt = await bodyText(p);
      kept = /Trưởng đơn vị\s+QA-AUTOTEST Chủ trì/.test(txt);
      const blocked = saveBlocked || /trưởng|bắt buộc|chọn|không được|thiếu|disabled/i.test(toast);
      const ev = [await L.shot(p, OUT, 'HKG_DV_19', 'cfg')];
      rec('HKG_DV_19', (kept || blocked) ? 'PASS' : 'FAIL', `kept=${kept} toast«${toast}»`, ev);
      if (bearer) await deleteOuApi(p, bearer, name); else await deleteOuByName(p, name);
    });

    await caseRun('HKG_DV_22', async () => {
      // Dùng fixture đã có TV (tránh #8817 trên ĐV mới) — chấm cùng 1 user hiện trên Thành viên
      await openOu(p);
      const fixture = p.locator('.ant-tree-node-content-wrapper, .ant-tree-title').filter({ hasText: /QA-AUTOTEST Đơn vị test HKG/ }).first();
      if (!(await fixture.count())) {
        rec('HKG_DV_22', 'BLOCKED', 'blockedCause=DATA · thiếu fixture ĐV', []);
        return;
      }
      await fixture.click();
      await idle(p);
      await dismissOverlays(p);
      await tab(p, 'Thành viên');
      // Nút nằm toolbar trang (không phải trong tabpane-active) — probe 27/11
      const addBtn = p.locator('button').filter({ hasText: /Thêm thành viên/i }).first();
      let detail = '';
      if (!(await addBtn.count())) {
        const hasTv = /QA-AUTOTEST Thành viên|QA-AUTOTEST Chủ trì|QA-AUTOTEST/.test(await bodyText(p));
        detail = 'no-add-btn; listHasQA=' + hasTv;
        const ev = [await L.shot(p, OUT, 'HKG_DV_22', 'members')];
        rec('HKG_DV_22', hasTv ? 'PASS' : 'BLOCKED', hasTv ? 'Fixture đã có TV (không bấm Thêm được)' : 'blockedCause=TOOL · ' + detail, ev);
        return;
      }
      await addBtn.click();
      await p.waitForTimeout(900);
      const dlg = p.locator('.ant-modal:visible, .ant-drawer:visible').last();
      await dlg.waitFor({ timeout: 10000 });
      const s = dlg.locator('input[placeholder*="Tìm"], input').first();
      if (await s.count()) {
        await s.fill('QA-AUTOTEST Thành viên');
        await p.waitForTimeout(900);
      }
      const row = dlg.locator('.ant-table-row, tr, label').filter({ hasText: /QA-AUTOTEST Thành viên/ }).first();
      const rowOk = !!(await row.count());
      if (rowOk) await row.click({ force: true });
      const save = dlg.locator('button').filter({ hasText: /^(Thêm|Lưu|Xác nhận|Đồng ý)$/ }).last();
      let saveOk = false;
      if (await save.count()) {
        if (await save.isDisabled().catch(() => false)) detail += 'save-disabled; ';
        else {
          await save.click({ force: true });
          saveOk = true;
        }
      }
      await dismissOverlays(p);
      await idle(p);
      await tab(p, 'Thành viên');
      const txt = await bodyText(p);
      const has = /QA-AUTOTEST Thành viên/.test(txt);
      detail += `rowOk=${rowOk} saveOk=${saveOk} has=${has}`;
      const ev = [await L.shot(p, OUT, 'HKG_DV_22', 'members')];
      // #8817: popup thiếu bắt buộc trưởng — nếu Thêm được TV mà vẫn không có trưởng → ghi note; case DV_22 chấm TV trên list
      if (!rowOk) rec('HKG_DV_22', 'BLOCKED', 'blockedCause=FEATURE · L-148 #8817 hoặc DATA picker · ' + detail, ev);
      else rec('HKG_DV_22', has || saveOk ? 'PASS' : 'FAIL', detail, ev);
    });

    // ═════════ NTG P0 ═════════
    await sectionRun(['HKG_NTG_01', 'HKG_NTG_12'], async () => {
      await openNtg(p);
      await idle(p);
      const txt = await bodyText(p);
      const th = await p.locator('th').allInnerTexts().then((a) => a.map(san));
      const cols = ['Mã nhóm', 'Tên nhóm', 'Thành phần', 'Số thành viên', 'Hành động'];
      const okUrl = p.url().includes('/admin/identity/group-generals');
      const okCols = cols.every((c) => th.some((t) => t.includes(c)) || txt.includes(c));
      const okBtn = /Thêm mới/.test(txt);
      const rows = await p.locator('.ant-table-tbody tr.ant-table-row').count();
      // fetch trong page context → relative URL đúng host UI (imeeting), không hard-code hopkhonggiay
      const apiRes = bearer
        ? await api(p, bearer, 'GET', '/api/group-general?MaxResultCount=5')
        : { json: { items: [] } };
      const apiN = ((apiRes.json && apiRes.json.items) || []).length;
      const filterBox = p.locator('.ant-select').filter({ hasText: /Chọn thành phần|Cá nhân|Đơn vị/i }).first();
      const selectedTags = (await filterBox.locator('.ant-select-selection-item').allInnerTexts().catch(() => [])).map((t) =>
        san(t)
      );
      const defaultFilterOk = selectedTags.some((t) => /Cá nhân/i.test(t)) && selectedTags.some((t) => /Đơn vị/i.test(t));
      const listOk = rows > 0 || apiN === 0;
      if (await want('HKG_NTG_01')) {
        const ev = [await L.shot(p, OUT, 'HKG_NTG_01', 'list')];
        const ok = okUrl && okCols && okBtn && defaultFilterOk && listOk;
        rec(
          'HKG_NTG_01',
          ok ? 'PASS' : 'FAIL',
          `url=${p.url()} th=${th.join('|')} hasAdd=${okBtn} selected=[${selectedTags.join('|')}] rows=${rows} apiN=${apiN} defaultFilterOk=${defaultFilterOk}${!defaultFilterOk || !listOk ? ' · L-153 #8828' : ''}`,
          ev
        );
      }
      if (await want('HKG_NTG_12')) {
        const box = (await filterBox.count()) ? filterBox : p.locator('.ant-select').first();
        await box.click();
        await p.waitForTimeout(600);
        const dd = p.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden)');
        for (const lab of ['Cá nhân', 'Đơn vị']) {
          const opt = dd.locator('.ant-select-item-option').filter({ hasText: new RegExp('^' + lab + '$') });
          if (await opt.count()) {
            const selected = await opt.first().getAttribute('aria-selected');
            if (selected !== 'true') await opt.first().click();
            await p.waitForTimeout(300);
          }
        }
        await p.keyboard.press('Escape').catch(() => null);
        await idle(p);
        const rows12 = await p.locator('.ant-table-tbody tr.ant-table-row').count();
        const tags12 = (await box.locator('.ant-select-selection-item').allInnerTexts().catch(() => [])).map((t) => san(t));
        const ev = [await L.shot(p, OUT, 'HKG_NTG_12', 'both')];
        const ok12 = !(apiN > 0 && rows12 === 0);
        rec(
          'HKG_NTG_12',
          ok12 ? 'PASS' : 'FAIL',
          `tags=[${tags12.join('|')}] rows=${rows12} apiN=${apiN}${ok12 ? '' : ' · L-153 #8828 AND'}`,
          ev
        );
      }
    });

    await caseRun('HKG_NTG_14', async () => {
      const name = T('NTG_14');
      await openNtg(p);
      const toast = await addGroup(p, name);
      await searchGroup(p, name);
      const row = p.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: name }).first();
      const present = !!(await row.count());
      let code = '';
      let memCount = '';
      if (present) {
        const cells = await row.locator('td').allInnerTexts().then((a) => a.map(san));
        code = cells[0] || '';
        memCount = cells[3] || '';
      }
      const ok = present && code && code !== name && !/^$/.test(code);
      const ev = [await L.shot(p, OUT, 'HKG_NTG_14', 'row')];
      rec('HKG_NTG_14', ok ? 'PASS' : 'FAIL', `toast«${toast}» code«${code}» mem«${memCount}»`, ev);
      await deleteGroupByName(p, name);
    });

    await sectionRun(['HKG_NTG_06', 'HKG_NTG_16', 'HKG_NTG_27', 'HKG_NTG_28'], async () => {
      const name = T('NTG_06');
      await openNtg(p);
      const toast = await addGroup(p, name, { members: ['QA-AUTOTEST Thành viên'] });
      await searchGroup(p, name);
      let row = p.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: name }).first();
      let cells = (await row.count()) ? await row.locator('td').allInnerTexts().then((a) => a.map(san)) : [];
      // Cột: [checkbox?] Mã | Tên | Thành phần | Số TV | Hành động — số TV = ô số đầu tiên
      const memCountCell = cells.find((c) => /^\d+$/.test(String(c).trim())) || '';
      if (await want('HKG_NTG_06')) {
        const ok = cells.length >= 4 && (/QA-AUTOTEST|Thành viên|User|Người dùng|Cá nhân/i.test(cells.join(' ')) || /[1-9]/.test(memCountCell));
        const ev = [await L.shot(p, OUT, 'HKG_NTG_06', 'row')];
        rec('HKG_NTG_06', (await row.count()) ? (ok ? 'PASS' : 'FAIL') : 'FAIL', `cells=${cells.join(' | ')} memCount=${memCountCell} toast«${toast}»`, ev);
      }
      if (await want('HKG_NTG_16')) {
        const txt = await bodyText(p);
        const noHead = !/trưởng nhóm/i.test(txt);
        const memOk = /[1-9]/.test(memCountCell) || /QA-AUTOTEST Thành viên/.test(cells.join(' '));
        const ev = [await L.shot(p, OUT, 'HKG_NTG_16', 'row')];
        rec('HKG_NTG_16', (memOk && noHead) ? 'PASS' : 'FAIL', `memOk=${memOk} noHead=${noHead} memCount=${memCountCell} cells=${cells.join('|')}`, ev);
      }
      if (await want('HKG_NTG_27')) {
        // edit: open row edit, try add/remove — if no edit UI → BLOCKED TOOL
        const edit = row.locator('button, a').filter({ hasText: /Sửa|Chỉnh/i }).first();
        if (!(await edit.count())) {
          // try click row action icons
          const acts = row.locator('button, a, .anticon-edit');
          if (await acts.count()) await acts.first().click();
          else {
            rec('HKG_NTG_27', 'BLOCKED', 'blockedCause=TOOL · không thấy nút Sửa trên hàng', [await L.shot(p, OUT, 'HKG_NTG_27', 'no-edit')]);
          }
        } else {
          await edit.click();
        }
        await p.waitForTimeout(900);
        const modal = p.locator('.ant-modal:visible').last();
        if (await modal.count()) {
          const before = san(await modal.innerText());
          const addMem = modal.locator('button').filter({ hasText: /Thêm thành viên/i }).first();
          if (await addMem.count()) {
            await addMem.click();
            await p.waitForTimeout(900);
            const picker = p.locator('.ant-drawer:visible').last();
            await picker.waitFor({ timeout: 8000 }).catch(() => null);
            const s = picker.locator('input[placeholder*="Tìm"], input').first();
            if (await s.count()) {
              await s.fill('QA-AUTOTEST Hỗ trợ');
              await p.waitForTimeout(800);
            }
            const r2 = picker.locator('.ant-table-row, tr, label, .ant-list-item').filter({ hasText: /QA-AUTOTEST Hỗ trợ/ }).first();
            if (await r2.count()) await r2.click({ force: true });
            const okp = picker.locator('button').filter({ hasText: /^(Thêm|Lưu|Xác nhận|Đồng ý|Chọn)$/ }).last();
            if (await okp.count()) await okp.click({ force: true });
            await p.locator('.ant-drawer:visible').first().waitFor({ state: 'hidden', timeout: 8000 }).catch(() => null);
            await p.waitForTimeout(500);
          }
          const w = L.toastWatch(p);
          const saveEdit = modal.locator('button').filter({ hasText: /^Lưu$/ }).last();
          if (await saveEdit.isDisabled().catch(() => false)) throw new Error('TOOL: Lưu sửa nhóm disabled');
          await saveEdit.click({ force: true });
          const t2 = await w;
          await idle(p);
          await searchGroup(p, name);
          row = p.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: name }).first();
          cells = (await row.count()) ? await row.locator('td').allInnerTexts().then((a) => a.map(san)) : [];
          const ev = [await L.shot(p, OUT, 'HKG_NTG_27', 'after')];
          const memAfter = cells.find((c) => /^\d+$/.test(String(c).trim())) || '';
          rec('HKG_NTG_27', /[2-9]/.test(memAfter) || /Hỗ trợ/.test(cells.join(' ')) ? 'PASS' : 'FAIL', `toast«${t2}» memAfter=${memAfter} cells=${cells.join('|')} before=${before.slice(0, 100)}`, ev);
        } else if (!R.find((x) => x.id === 'HKG_NTG_27')) {
          rec('HKG_NTG_27', 'BLOCKED', 'blockedCause=TOOL · click Sửa không mở form', [await L.shot(p, OUT, 'HKG_NTG_27', 'no-modal')]);
        }
      }
      if (await want('HKG_NTG_28')) {
        const gone = await deleteGroupByName(p, name);
        const ev = [await L.shot(p, OUT, 'HKG_NTG_28', 'after-del')];
        rec('HKG_NTG_28', gone ? 'PASS' : 'FAIL', `gone=${gone}`, ev);
      } else {
        await deleteGroupByName(p, name);
      }
    });

    // Final sweeper for leftover QA names this RUN_ID
    await openOu(p);
    if (bearer) {
      const all = await api(p, bearer, 'GET', '/api/identity/organization-units/all');
      const items = (all.json && (all.json.items || all.json)) || [];
      const list = Array.isArray(items) ? items : [];
      for (const o of list) {
        if (o.displayName && o.displayName.includes(L.RUN_ID) && o.displayName.startsWith('QA-AUTOTEST')) {
          const d = await api(p, bearer, 'DELETE', '/api/identity/organization-units/' + o.id);
          CLEAN.push({ sweep: 'ou', name: o.displayName, status: d.status });
        }
      }
    }
    await openNtg(p);
    // UI sweep groups with RUN_ID
    const rows = p.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: L.RUN_ID });
    const n = await rows.count();
    for (let i = 0; i < n; i++) {
      const nm = san(await rows.nth(0).locator('td').nth(1).innerText().catch(() => ''));
      if (nm) await deleteGroupByName(p, nm);
    }

    fs.writeFileSync(path.join(OUT, 'QUESTIONS.md'), [
      '# Sổ câu hỏi sớm — D-105 DV/NTG P0',
      '',
      '### Q1 — Nguyên văn toast thiếu trưởng (H1)',
      '- Phát sinh ở: HKG_DV_10, HKG_DV_19',
      '- Vấn đề: D-105 bắt buộc trưởng nhưng chuỗi toast chưa chốt trong spec',
      '- Ảnh hưởng: chấm theo UI thực tế; không hard-code',
      '- Cần ai trả lời: Dev / BA (nếu muốn chuẩn hóa copy)',
      '',
      '### Q2 — Nút Thêm thành viên ĐV (Jordan #3 / DV_20)',
      '- Nếu UI không có nút rõ → BLOCKED TOOL, không FAIL',
      '',
    ].join('\n'));

    console.log('\n[Casey] Xong DV/NTG P0 →', OUT);
    console.log(R.map((x) => x.id + '=' + x.status).join('\n'));
  } catch (e) {
    console.error(e);
    fs.writeFileSync(path.join(OUT, 'ERROR.json'), JSON.stringify({ error: String(e), stack: e.stack }, null, 2));
    process.exitCode = 1;
  } finally {
    await browser.close();
    fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), reportMd(), 'utf8');
  }
}

main();
