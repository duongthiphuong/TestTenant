/**
 * Probe UQ_92: xem picker «Thay đổi trưởng» trên fixture ĐV có ai, và thử ĐV tạm + setHead.
 *   node --use-system-ca projects/HKG/probe-uq92-head-picker.cjs
 */
'use strict';
const path = require('path');
const fs = require('fs');
const { init } = require('./w3-kit');
const L = require('./w3-lib');

const FIXTURE = /QA-AUTOTEST Đơn vị test HKG/;
const OUT = path.join(__dirname, 'results', `probe-uq92-head-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`);
fs.mkdirSync(path.join(OUT, 'evidence'), { recursive: true });

async function shot(page, name) {
  const f = path.join(OUT, 'evidence', name + '.png');
  await page.screenshot({ path: f, fullPage: true }).catch(() => null);
  return f;
}

async function openFixtureCfg(page) {
  await page.goto(L.BASE + '/admin/identity/organization-units', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(2000);
  await page.locator('.ant-tree-node-content-wrapper, .ant-tree-title').filter({ hasText: FIXTURE }).first().click();
  await page.waitForTimeout(1200);
  await page.locator('.ant-tabs-tab').filter({ hasText: /Cấu hình đơn vị/ }).click();
  await page.waitForTimeout(800);
}

async function openPicker(page) {
  const change = page.locator('button').filter({ hasText: /Thay đổi/i }).first();
  if (!(await change.count())) throw new Error('không thấy Thay đổi');
  await change.click();
  await page.waitForTimeout(1200);
  return page.locator('.ant-modal:visible, .ant-drawer:visible').last();
}

async function listPicker(page, dlg) {
  const text = (await dlg.innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 800);
  const names = [...text.matchAll(/QA-AUTOTEST [A-Za-zÀ-ỹ]+(?:\s+[A-Za-zÀ-ỹ]+)*/g)].map((m) => m[0]);
  return { text, names: [...new Set(names)] };
}

async function searchPicker(page, dlg, kw) {
  const search = dlg.locator('input[placeholder*="Tìm"], input[type=search], .ant-input').first();
  if (await search.count()) {
    await search.fill('');
    await search.fill(kw);
    await page.waitForTimeout(900);
  }
  return listPicker(page, dlg);
}

(async () => {
  const k = init('uq92-head');
  await k.start();
  const report = { out: OUT, steps: [] };
  const p = k.S.adm.page;

  // 1) Fixture picker
  await openFixtureCfg(p);
  const cfgTxt = (await p.locator('body').innerText()).replace(/\s+/g, ' ');
  const headSlice = cfgTxt.includes('Trưởng') ? cfgTxt.slice(cfgTxt.indexOf('Trưởng'), cfgTxt.indexOf('Trưởng') + 140) : cfgTxt.slice(0, 200);
  report.fixtureHead = headSlice;
  await shot(p, '01-fixture-cfg');

  let dlg = await openPicker(p);
  let all = await listPicker(p, dlg);
  report.fixturePickerOpen = all;
  await shot(p, '02-fixture-picker');

  for (const kw of ['Thành viên', 'Thư ký', 'Hỗ trợ', 'Chủ trì', 'QA-AUTOTEST']) {
    const hit = await searchPicker(p, dlg, kw);
    report['search_' + kw] = hit.names;
    await shot(p, '03-search-' + kw.replace(/\s+/g, '-'));
  }
  await p.keyboard.press('Escape').catch(() => null);
  await p.locator('.ant-modal-close, .ant-drawer-close').last().click().catch(() => null);

  // 2) Members tab — ai thuộc fixture?
  await p.locator('.ant-tabs-tab').filter({ hasText: /Thành viên|Members/i }).first().click().catch(() => null);
  await p.waitForTimeout(1500);
  const memTxt = (await p.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 1200);
  report.membersTab = memTxt.slice(0, 500);
  await shot(p, '04-members');

  // 3) Thử tạo ĐV tạm + thêm TV qua API nếu có
  const stamp = L.RUN_ID;
  const ouName = `QA-AUTOTEST UQ92 ${stamp} DV`;
  let ouId = null;
  try {
    const parent = k.S.ou;
    const create = await k.S.adm.api('POST', '/api/identity/organization-units', {
      displayName: ouName,
      parentId: parent?.id || null,
    });
    report.createOu = { status: create.status, body: JSON.stringify(create.json || create.text).slice(0, 200) };
    const ous = ((await k.S.adm.api('GET', '/api/identity/organization-units/all')).json || {}).items || [];
    const ou = ous.find((o) => o.displayName === ouName);
    ouId = ou?.id;
    report.ouId = ouId;

    if (ouId) {
      for (const alias of ['chu_tri', 'thanh_vien', 'thu_ky', 'ho_tro']) {
        const uid = k.S.ids[alias];
        if (!uid) continue;
        // thử vài endpoint thêm member
        const tries = [
          ['PUT', `/api/identity/organization-units/${ouId}/members/${uid}`, null],
          ['POST', `/api/identity/organization-units/${ouId}/members`, { userIds: [uid] }],
          ['POST', `/api/identity/organization-units/${ouId}/users`, { userId: uid }],
        ];
        const outs = [];
        for (const [method, url, body] of tries) {
          const r = await k.S.adm.api(method, url, body);
          outs.push({ method, url: url.replace(ouId, '<ou>'), status: r.status });
          if (r.status < 300) break;
        }
        report['add_' + alias] = outs;
      }

      await p.goto(L.BASE + '/admin/identity/organization-units', { waitUntil: 'domcontentloaded', timeout: 60000 });
      await p.waitForTimeout(2000);
      await p.locator('.ant-tree-node-content-wrapper, .ant-tree-title').filter({ hasText: ouName }).first().click().catch(() => null);
      await p.waitForTimeout(1200);
      await p.locator('.ant-tabs-tab').filter({ hasText: /Cấu hình đơn vị/ }).click();
      await p.waitForTimeout(800);
      await shot(p, '05-temp-cfg');
      const change = p.locator('button').filter({ hasText: /Thay đổi/i }).first();
      if (await change.count()) {
        await change.click();
        await p.waitForTimeout(1000);
        dlg = p.locator('.ant-modal:visible, .ant-drawer:visible').last();
        const tempAll = await listPicker(p, dlg);
        report.tempPicker = tempAll;
        await shot(p, '06-temp-picker');
        const tv = await searchPicker(p, dlg, 'Thành viên');
        report.tempSearchTv = tv.names;
        // thử chọn Thành viên làm trưởng
        const row = dlg.locator('.ant-table-row, .ant-list-item, label, tr').filter({ hasText: /QA-AUTOTEST Thành viên/ }).first();
        if (await row.count()) {
          await row.click({ force: true });
          const save = dlg.locator('button').filter({ hasText: /^(Lưu|Xác nhận|Đồng ý|OK)$/ }).last();
          const disabled = await save.isDisabled().catch(() => true);
          report.tempPickTv = { visible: true, saveDisabled: disabled };
          if (!disabled) {
            await save.click();
            await p.waitForTimeout(1500);
            report.tempSetHead = 'clicked-save';
          }
        } else {
          report.tempPickTv = { visible: false };
        }
        await p.keyboard.press('Escape').catch(() => null);
      } else {
        report.tempChangeBtn = false;
      }
    }
  } catch (e) {
    report.tempError = e.message;
  } finally {
    if (ouId) {
      const d = await k.S.adm.api('DELETE', '/api/identity/organization-units/' + ouId);
      report.deleteOu = d.status;
    }
  }

  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2).slice(0, 3500));
  console.log('OUT=' + OUT);
  await k.finish().catch(() => k.S.browser?.close());
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
