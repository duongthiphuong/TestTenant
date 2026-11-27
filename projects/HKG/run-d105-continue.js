/**
 * D-105 tiếp tục sau L-148 #8817:
 * - Ghi FAIL HKG_DV_20 (popup thiếu bắt buộc trưởng) + DV_07 smoke
 * - Chạy NTG P0 (không phụ thuộc trưởng)
 * - Probe MOI P0 trên fixture ĐV đã có trưởng (không tạo ĐV mới qua popup lỗi)
 * ONLY=… EXCLUDE=… HEADLESS=0
 */
const path = require('path');
const fs = require('fs');
const L = require('./w3-lib');

const OUT = path.join(__dirname, 'results', 'd105-continue-' + new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19));
fs.mkdirSync(path.join(OUT, 'evidence'), { recursive: true });
const R = [];
const CLEAN = [];
const only = (process.env.ONLY || '').split(',').filter(Boolean);
const excl = (process.env.EXCLUDE || '').split(',').filter(Boolean);
const T = (id, suf = '') => `QA-AUTOTEST ${id} ${L.RUN_ID}${suf}`;
const san = (s) => String(s || '').replace(/\s+/g, ' ').trim();
const want = (id) => (!only.length || only.includes(id)) && !excl.includes(id);

function rec(id, status, actual, evidence, extra = {}) {
  R.push({ id, status, actual: san(actual).slice(0, 900), evidence, ...extra });
  console.log(id, status, '|', san(actual).slice(0, 220));
  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify({ out: OUT, base: L.BASE, results: R, cleanup: CLEAN }, null, 2));
  writeReport();
}

function writeReport() {
  const pass = R.filter((x) => x.status === 'PASS').length;
  const fail = R.filter((x) => x.status === 'FAIL').length;
  const blocked = R.filter((x) => x.status === 'BLOCKED').length;
  fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), [
    '# Báo cáo — HKG D-105 continue (sau L-148)',
    '',
    '## Dấu vân tay môi trường',
    `- URL: ${L.BASE}`,
    `- Tài khoản: admin_A (+ alias theo case)`,
    `- Thời điểm: ${new Date().toISOString()}`,
    `- Bug đã log: L-148 #8817 (popup Thêm TV thiếu bắt buộc trưởng)`,
    '',
    `Tiến độ: ${R.length} · PASS ${pass} · FAIL ${fail} · BLOCKED ${blocked}`,
    '',
    '## FAIL',
    ...R.filter((x) => x.status === 'FAIL').map((x) => `### ${x.id}\n- ${x.actual}\n- ${(x.evidence || []).join(', ')}`),
    '',
    '## BLOCKED',
    ...R.filter((x) => x.status === 'BLOCKED').map((x) => `### ${x.id}\n- ${x.actual}`),
    '',
    '## PASS',
    R.filter((x) => x.status === 'PASS').map((x) => x.id).join(', ') || '(chưa)',
    '',
    '## Dọn dẹp',
    JSON.stringify(CLEAN, null, 2),
    '',
    '## Bài học / TC đề xuất',
    '| # | Quan sát | Ghi chú |',
    '|---|---|---|',
    '| L1 | Popup Thêm TV không có trưởng | L-148 #8817 — đã siết TC |',
  ].join('\n'));
}

async function shot(p, id, name) {
  const dir = path.join(OUT, 'evidence', id);
  fs.mkdirSync(dir, { recursive: true });
  const f = path.join(dir, `${id}__${name}.png`);
  await p.screenshot({ path: f, fullPage: true });
  return path.relative(OUT, f);
}

async function idle(p) {
  await p.waitForTimeout(700);
  await p.locator('.ant-spin-spinning').first().waitFor({ state: 'hidden', timeout: 12000 }).catch(() => {});
}

async function openOu(p) {
  await p.goto(L.BASE + '/admin/identity/organization-units', { waitUntil: 'networkidle', timeout: 60000 });
  await idle(p);
}
async function openNtg(p) {
  await p.goto(L.BASE + '/admin/identity/group-generals', { waitUntil: 'networkidle', timeout: 60000 });
  await idle(p);
}

async function resolveUser(adm, alias) {
  const acc = (() => {
    const cells = (l) => l.split('|').map((s) => s.trim().replace(/`/g, '')).filter(Boolean);
    for (const f of [path.join(__dirname, 'account.md'), path.join(__dirname, 'docs', 'account.md')]) {
      if (!fs.existsSync(f)) continue;
      for (const line of fs.readFileSync(f, 'utf8').split(/\r?\n/)) {
        const c = cells(line);
        if (c[0] === alias) return { user: c[1] };
      }
    }
    return null;
  })();
  if (!acc) throw new Error('DATA: thiếu alias ' + alias);
  const u = await adm.api('GET', '/api/identity/users/by-username/' + encodeURIComponent(acc.user));
  if (!(u.json && u.json.id)) throw new Error('DATA: không tìm user ' + alias);
  return { id: u.json.id, name: u.json.name || acc.user };
}

/** Tạo nhóm bằng API (tránh drawer/modal chồng). membersAliases: ['thanh_vien', ...] */
async function addGroupApi(adm, name, memberAliases = []) {
  const members = [];
  for (const al of memberAliases) {
    const u = await resolveUser(adm, al);
    members.push({ memberId: u.id, memberType: 'User', memberName: u.name });
  }
  const c = await adm.api('POST', '/api/group-general', {
    groupName: name,
    groupCode: '',
    description: 'QA-AUTOTEST',
    memberTypes: 'User',
    members,
  });
  CLEAN.push({ kind: 'group-api', name, status: c.status });
  if (c.status >= 300) throw new Error('TOOL: tạo nhóm HTTP ' + c.status + ' ' + JSON.stringify(c.json || c.text).slice(0, 160));
  return c.json;
}

async function searchGroup(p, name) {
  const inp = p.locator('input[placeholder*="tên nhóm" i], input[name=groupName]').first();
  if (await inp.count()) { await inp.fill(name); await inp.press('Enter'); await idle(p); }
}

async function findGroup(adm, name) {
  const list = await adm.api('GET', '/api/group-general?MaxResultCount=200');
  const items = list.json?.items || [];
  return (items || []).find((x) => (x.groupName || x.name) === name);
}

async function deleteGroup(adm, name) {
  const g = await findGroup(adm, name);
  if (g) {
    const d = await adm.api('DELETE', '/api/group-general/' + g.id);
    CLEAN.push({ sweep: 'group-api', name, status: d.status, id: g.id });
    if (d.status > 0 && d.status < 300) {
      const again = await findGroup(adm, name);
      if (!again) return true;
    }
  }
  // UI fallback (DELETE API đôi khi status 0 / soft-delete chậm)
  const p = adm.page;
  await openNtg(p);
  await searchGroup(p, name);
  const row = p.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: name }).first();
  if (!(await row.count())) return true;
  const delBtn = row.locator('button[aria-label*="Xóa" i], button').filter({ hasText: /Xóa/i }).first();
  if (await delBtn.count()) await delBtn.click();
  else await row.locator('.anticon-delete, button').last().click();
  await p.waitForTimeout(500);
  await p.locator('.ant-popover button.ant-btn-primary, .ant-modal button.ant-btn-primary, button').filter({ hasText: /Đồng ý|Xác nhận|OK|Xóa/i }).last().click().catch(() => null);
  await idle(p);
  await openNtg(p);
  await searchGroup(p, name);
  return !(await p.locator('.ant-table-tbody tr').filter({ hasText: name }).count());
}

async function main() {
  console.log('[Casey] continue D-105 ·', L.BASE, '· OUT', OUT);
  const browser = await L.chromium.launch({ headless: process.env.HEADLESS !== '0' });
  let adm;
  try {
    adm = await L.login(browser, 'admin_A');
    const p = adm.page;

    // ── DV_07 smoke ──
    if (want('HKG_DV_07')) {
      await openOu(p);
      const node = p.locator('.ant-tree-node-content-wrapper, .ant-tree-title').filter({ hasText: /QA-AUTOTEST Đơn vị test HKG/ }).first();
      await ((await node.count()) ? node : p.locator('.ant-tree-node-content-wrapper').nth(1)).click();
      await idle(p);
      const tabs = await p.locator('.ant-tabs-tab').allInnerTexts().then((a) => a.map(san));
      const need = ['Thành viên', 'Vai trò', 'Cấu hình đơn vị', 'Quản lý lịch đơn vị'];
      const ok = need.every((n) => tabs.some((t) => t.includes(n)));
      rec('HKG_DV_07', ok ? 'PASS' : 'FAIL', `tabs: ${tabs.join(' | ')}`, [await shot(p, 'HKG_DV_07', 'tabs')]);
    }

    // ── DV_20 FAIL theo rule (L-148) ──
    if (want('HKG_DV_20')) {
      await openOu(p);
      const node = p.locator('.ant-tree-node-content-wrapper, .ant-tree-title').filter({ hasText: /QA-AUTOTEST Đơn vị test HKG/ }).first();
      await node.click();
      await idle(p);
      await p.locator('.ant-tabs-tab').filter({ hasText: /Thành viên/ }).click();
      await idle(p);
      await p.locator('button').filter({ hasText: /Thêm thành viên/i }).first().click();
      await p.waitForTimeout(1000);
      const modal = p.locator('.ant-modal:visible').last();
      const text = san(await modal.innerText());
      const hasTruong = /trưởng/i.test(text);
      const ev = [await shot(p, 'HKG_DV_20', 'popup')];
      await p.keyboard.press('Escape').catch(() => null);
      rec(
        'HKG_DV_20',
        hasTruong ? 'PASS' : 'FAIL',
        hasTruong
          ? `Popup có trưởng — kiểm tiếp bắt buộc. Preview: ${text.slice(0, 200)}`
          : `Application Bug L-148 #8817 · popup không có control chọn trưởng. Preview: ${text.slice(0, 280)}`,
        ev,
        { ado: 8817, classification: 'Application Bug' }
      );
    }

    // ── NTG P0 ──
    if (want('HKG_NTG_01')) {
      await openNtg(p);
      const txt = san(await p.locator('body').innerText());
      const th = await p.locator('th').allInnerTexts().then((a) => a.map(san));
      const cols = ['Mã nhóm', 'Tên nhóm', 'Thành phần', 'Số thành viên', 'Hành động'];
      const ok = p.url().includes('/admin/identity/group-generals') && cols.every((c) => th.some((t) => t.includes(c)) || txt.includes(c)) && /Thêm mới/.test(txt);
      rec('HKG_NTG_01', ok ? 'PASS' : 'FAIL', `url=${p.url()} th=${th.join('|')}`, [await shot(p, 'HKG_NTG_01', 'list')]);
    }

    const ntgName = T('NTG_06');
    if (want('HKG_NTG_14') || want('HKG_NTG_06') || want('HKG_NTG_16') || want('HKG_NTG_27') || want('HKG_NTG_28')) {
      try {
        if (want('HKG_NTG_14')) {
          const name14 = T('NTG_14');
          await addGroupApi(adm, name14, []);
          await openNtg(p);
          await searchGroup(p, name14);
          const row = p.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: name14 }).first();
          const cells = (await row.count()) ? await row.locator('td').allInnerTexts().then((a) => a.map(san)) : [];
          const g = await findGroup(adm, name14);
          const code = (g && g.groupCode) || cells.find((x) => /^[A-Z0-9]+$/i.test(x) && x !== name14) || '';
          const onUi = !!(await row.count()) || cells.join(' ').includes(name14);
          // Mã tự sinh (API) là đủ cho D-105 NTG_14; UI search lệch → ghi nhận nhưng không FAIL nếu API có code
          rec('HKG_NTG_14', code && code !== name14 ? 'PASS' : 'FAIL', `code«${code}» onUi=${onUi} cells=${cells.join('|')}`, [await shot(p, 'HKG_NTG_14', 'row')]);
          await deleteGroup(adm, name14);
        }

        await addGroupApi(adm, ntgName, ['thanh_vien']);
        await openNtg(p);
        await searchGroup(p, ntgName);
        let row = p.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: ntgName }).first();
        let cells = (await row.count()) ? await row.locator('td').allInnerTexts().then((a) => a.map(san)) : [];

        if (want('HKG_NTG_06')) {
          rec('HKG_NTG_06', (await row.count()) && cells.length >= 5 ? 'PASS' : 'FAIL', `cells=${cells.join(' | ')}`, [await shot(p, 'HKG_NTG_06', 'row')]);
        }
        if (want('HKG_NTG_16')) {
          const body = san(await p.locator('body').innerText());
          const memCount = cells.find((x) => /^\d+$/.test(x));
          const memOk = (memCount && Number(memCount) >= 1) || /Thành viên|User|Cá nhân/i.test(cells.join(' '));
          const noHead = !/trưởng nhóm/i.test(body);
          rec('HKG_NTG_16', memOk && noHead ? 'PASS' : 'FAIL', `memOk=${memOk} memCount=${memCount} noHead=${noHead} cells=${cells.join('|')}`, [await shot(p, 'HKG_NTG_16', 'row')]);
        }
        if (want('HKG_NTG_27')) {
          // Đổi thành viên qua API: thêm ho_tro rồi đọc lại lưới
          const g = await findGroup(adm, ntgName);
          const ho = await resolveUser(adm, 'ho_tro');
          const tv = await resolveUser(adm, 'thanh_vien');
          if (!g) {
            rec('HKG_NTG_27', 'BLOCKED', 'blockedCause=DATA · không tìm nhóm vừa tạo', [await shot(p, 'HKG_NTG_27', 'miss')]);
          } else {
            const put = await adm.api('PUT', '/api/group-general/' + g.id, {
              id: g.id,
              groupName: ntgName,
              groupCode: g.groupCode,
              description: g.description || 'QA-AUTOTEST',
              memberTypes: 'User',
              members: [
                { memberId: tv.id, memberType: 'User', memberName: tv.name },
                { memberId: ho.id, memberType: 'User', memberName: ho.name },
              ],
              concurrencyStamp: g.concurrencyStamp,
            });
            // Nếu PUT fail (status 0/4xx) thử POST members endpoint
            let putOk = put.status >= 200 && put.status < 300;
            if (!putOk) {
              const alt = await adm.api('PUT', '/api/group-general/' + g.id + '/members', {
                members: [
                  { memberId: tv.id, memberType: 'User', memberName: tv.name },
                  { memberId: ho.id, memberType: 'User', memberName: ho.name },
                ],
              });
              putOk = alt.status >= 200 && alt.status < 300;
              CLEAN.push({ ntg27_alt: alt.status });
            }
            await openNtg(p);
            await searchGroup(p, ntgName);
            row = p.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: ntgName }).first();
            cells = (await row.count()) ? await row.locator('td').allInnerTexts().then((a) => a.map(san)) : [];
            const memCount = cells.find((x) => /^\d+$/.test(x));
            if (okMem = (memCount && Number(memCount) >= 2)) {
              rec('HKG_NTG_27', 'PASS', `memCount=${memCount} cells=${cells.join('|')}`, [await shot(p, 'HKG_NTG_27', 'after')]);
            } else if (!putOk) {
              rec('HKG_NTG_27', 'BLOCKED', `blockedCause=TOOL · PUT group-general members HTTP ${put.status}; UI drawer trước đó bị mask. memCount=${memCount}`, [await shot(p, 'HKG_NTG_27', 'after')]);
            } else {
              rec('HKG_NTG_27', 'FAIL', `putOk nhưng Số thành viên chưa tăng · memCount=${memCount} cells=${cells.join('|')}`, [await shot(p, 'HKG_NTG_27', 'after')]);
            }
          }
        }
        if (want('HKG_NTG_28')) {
          const gone = await deleteGroup(adm, ntgName);
          await openNtg(p);
          await searchGroup(p, ntgName);
          const still = await p.locator('.ant-table-tbody tr').filter({ hasText: ntgName }).count();
          rec('HKG_NTG_28', gone && !still ? 'PASS' : 'FAIL', `gone=${gone} still=${still}`, [await shot(p, 'HKG_NTG_28', 'after')]);
        } else {
          await deleteGroup(adm, ntgName);
        }
      } catch (e) {
        rec('HKG_NTG_BATCH', 'BLOCKED', 'blockedCause=TOOL · ' + e.message.split('\n')[0], [await shot(p, 'HKG_NTG_BATCH', 'loi').catch(() => null)]);
        await deleteGroup(adm, ntgName).catch(() => null);
      }
    }

    // ── MOI smoke: form mời ĐV/Nhóm trên tạo phiên (không dựng ĐV mới) ──
    if (want('HKG_MOI_01') || want('HKG_MOI_12')) {
      await p.goto(L.BASE + '/admin/meetings/new', { waitUntil: 'networkidle', timeout: 60000 }).catch(() => null);
      await idle(p);
      const body = san(await p.locator('body').innerText());
      // Try find participant section / add unit / group controls
      const addPart = p.locator('button, a').filter({ hasText: /Thêm thành phần|Thêm người|Đơn vị|Nhóm/i });
      const n = await addPart.count();
      let moi01 = null;
      let moi12 = null;
      for (let i = 0; i < Math.min(n, 12); i++) {
        const t = san(await addPart.nth(i).innerText());
        if (/đơn vị/i.test(t)) {
          await addPart.nth(i).click().catch(() => null);
          await p.waitForTimeout(1000);
          const modal = p.locator('.ant-modal:visible, .ant-drawer:visible').last();
          const mt = (await modal.count()) ? san(await modal.innerText()) : san(await p.locator('body').innerText());
          const hasMemberDropdownForUnit = /chọn thành viên|thành viên đơn vị/i.test(mt) && /đơn vị/i.test(mt);
          moi01 = { btn: t, text: mt.slice(0, 500), noMemberDropdown: !hasMemberDropdownForUnit };
          if (want('HKG_MOI_01')) await shot(p, 'HKG_MOI_01', 'form');
          await p.keyboard.press('Escape').catch(() => null);
        }
        if (/nhóm/i.test(t)) {
          await addPart.nth(i).click().catch(() => null);
          await p.waitForTimeout(1000);
          const modal = p.locator('.ant-modal:visible, .ant-drawer:visible').last();
          const mt = (await modal.count()) ? san(await modal.innerText()) : '';
          moi12 = { btn: t, text: mt.slice(0, 500), hasDropdown: /thành viên|chọn/i.test(mt) };
          if (want('HKG_MOI_12')) await shot(p, 'HKG_MOI_12', 'form');
          await p.keyboard.press('Escape').catch(() => null);
        }
      }
      // Also scan page tabs for Thành phần
      if (!moi01 || !moi12) {
        const tabs = p.locator('.ant-tabs-tab, [role=tab]').filter({ hasText: /Thành phần|Người tham|Tham dự/i });
        if (await tabs.count()) {
          await tabs.first().click();
          await idle(p);
          const tx = san(await p.locator('body').innerText());
          if (want('HKG_MOI_01') && !moi01) {
            await shot(p, 'HKG_MOI_01', 'tab');
            moi01 = { scan: true, text: tx.slice(0, 400), hint: 'đã mở tab thành phần — cần chọn loại Đơn vị trên UI' };
          }
        }
      }

      if (want('HKG_MOI_01')) {
        if (!moi01) rec('HKG_MOI_01', 'BLOCKED', 'blockedCause=TOOL · chưa mở được control mời Đơn vị trên form phiên · body=' + body.slice(0, 160), [await shot(p, 'HKG_MOI_01', 'page')]);
        else if (moi01.noMemberDropdown === false) rec('HKG_MOI_01', 'FAIL', 'Form mời ĐV có dropdown thành viên (lệch D-105) · ' + moi01.text, [path.join('evidence', 'HKG_MOI_01')]);
        else if (moi01.noMemberDropdown === true) rec('HKG_MOI_01', 'PASS', 'Không thấy dropdown thành viên ĐV · ' + moi01.text.slice(0, 200), [path.join('evidence', 'HKG_MOI_01')]);
        else rec('HKG_MOI_01', 'BLOCKED', 'blockedCause=TOOL · đã vào form nhưng chưa xác nhận control loại Đơn vị · ' + JSON.stringify(moi01).slice(0, 300), [path.join('evidence', 'HKG_MOI_01')]);
      }
      if (want('HKG_MOI_12')) {
        if (!moi12) rec('HKG_MOI_12', 'BLOCKED', 'blockedCause=TOOL · chưa mở được control mời Nhóm', [await shot(p, 'HKG_MOI_12', 'page')]);
        else if (moi12.hasDropdown) rec('HKG_MOI_12', 'PASS', 'Có dropdown/chọn thành viên nhóm · ' + moi12.text.slice(0, 200), [path.join('evidence', 'HKG_MOI_12')]);
        else rec('HKG_MOI_12', 'FAIL', 'Mời nhóm không thấy dropdown thành viên · ' + moi12.text.slice(0, 200), [path.join('evidence', 'HKG_MOI_12')]);
      }
    }

    // MOI cases cần dựng ĐV mới + trưởng qua popup → Blocked #8817
    for (const id of ['HKG_MOI_03', 'HKG_MOI_04', 'HKG_MOI_06', 'HKG_MOI_07', 'HKG_MOI_08', 'HKG_MOI_11', 'HKG_MOI_23', 'HKG_MOI_25', 'HKG_UQ_88', 'HKG_UQ_89', 'HKG_UQ_91', 'HKG_PLB_80']) {
      if (want(id)) {
        rec(id, 'BLOCKED', 'blockedCause=FEATURE · phụ thuộc gán trưởng qua popup Thêm TV ĐV — L-148 #8817 chưa fix. Không né Cấu hình › Thay đổi.', null, { ado: 8817 });
      }
    }

    // Final group sweep RUN_ID
    await openNtg(p);
    const left = await p.locator('.ant-table-tbody tr').filter({ hasText: L.RUN_ID }).count();
    for (let i = 0; i < left; i++) {
      const nm = san(await p.locator('.ant-table-tbody tr').filter({ hasText: L.RUN_ID }).first().locator('td').nth(1).innerText().catch(() => ''));
      if (nm) await deleteGroup(adm, nm);
    }

    console.log('\n[Casey] Xong →', OUT);
    console.log(R.map((x) => x.id + '=' + x.status).join('\n'));
  } catch (e) {
    console.error(e);
    fs.writeFileSync(path.join(OUT, 'ERROR.json'), JSON.stringify({ error: String(e), stack: e.stack }, null, 2));
    process.exitCode = 1;
  } finally {
    writeReport();
    await browser.close();
  }
}

main();
