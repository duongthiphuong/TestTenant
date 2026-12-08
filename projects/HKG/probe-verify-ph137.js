/**
 * Lean verify #8923 HKG_PH_137 (+ witness create room).
 * node --use-system-ca projects/HKG/probe-verify-ph137.js [label]
 */
const fs = require('fs');
const path = require('path');
const { makeRun, L } = require('./run-w1-lib.js');
const W = require('./run-w2-lib.js');

const LABEL = process.argv[2] || '';
const X = makeRun('probe-verify-ph137' + (LABEL ? '-' + LABEL : ''));
const OUT = X.OUT;
const R = [];
const RUN = L.RUN_ID;

function rec(id, status, actual, evidence, extra = {}) {
  const row = { id, status, actual, evidence, ...extra };
  R.push(row);
  console.log(id, status, '|', String(actual).slice(0, 320));
  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify({ out: OUT, url: L.BASE, results: R }, null, 2));
}

async function shot(p, id, n) {
  const dir = path.join(OUT, 'evidence', id);
  fs.mkdirSync(dir, { recursive: true });
  const f = path.join(dir, `${id}__${n}.png`);
  await p.screenshot({ path: f }).catch(() => null);
  return path.relative(OUT, f);
}

const editBtn = (row) => row.locator('button[aria-label="Sửa"], button[title="Sửa"], button[aria-label="Edit"], button').filter({ hasText: /^Sửa$/ }).first()
  .or(row.getByRole('button', { name: /Sửa|Edit/i }).first());

const LNG = (p) => p.locator('.ant-modal:visible input, .ant-drawer:visible input').nth(3);

(async () => {
  const browser = await L.chromium.launch({ headless: true });
  let adm;
  const name = `QA-AUTOTEST PH_137 ${RUN}`;
  try {
    adm = await W.session(browser, 'admin_A');
    const p1 = adm.page;

    // Witness: tạo phòng thành công
    await X.open(p1, 'rooms');
    await X.create(p1, 'rooms', name).catch(async () => {
      await X.addNew(p1);
      await p1.locator('#meetingRoomName').fill(name);
      await X.save(p1);
    });
    await X.open(p1, 'rooms');
    await X.search(p1, 'rooms', name);
    const n0 = await X.rows(p1, name).count();
    rec('HKG_PH_WITNESS', n0 >= 1 ? 'PASS' : 'FAIL', `Tạo phòng «${name}» → ${n0} dòng`, await shot(p1, 'HKG_PH_WITNESS', 'ket-qua'));
    if (n0 < 1) {
      rec('HKG_PH_137', 'BLOCKED', 'không có phòng để đo 2-tab', null, { blockedCause: 'TOOL' });
      return;
    }

    const row1 = X.rows(p1, name).first();
    // dump buttons if needed
    const btns = await row1.locator('button').evaluateAll((bs) => bs.map((b) => ({ t: (b.innerText || '').trim(), a: b.getAttribute('aria-label'), title: b.title })));
    console.log('row buttons', JSON.stringify(btns));

    await editBtn(row1).click({ force: true, timeout: 15000 });
    await p1.waitForTimeout(1800);

    const p2 = await p1.context().newPage();
    await X.open(p2, 'rooms');
    await X.search(p2, 'rooms', name);
    await editBtn(X.rows(p2, name).first()).click({ force: true, timeout: 15000 });
    await p2.waitForTimeout(1800);

    await LNG(p1).fill('10');
    const t1 = await X.save(p1);
    await shot(p1, 'HKG_PH_137', 'tab1-save');

    await LNG(p2).fill('20');
    const w2 = L.toastWatch(p2);
    await p2.locator('.ant-modal button:has-text("Lưu"), .ant-drawer button:has-text("Lưu")').last().click();
    const t2 = await w2;
    await p2.waitForTimeout(1500);
    const popup2 = (await p2.locator('.ant-modal-confirm:visible, .ant-notification-notice').allInnerTexts().catch(() => [])).join(' | ').replace(/\s+/g, ' ');
    const errs2 = (await p2.locator('.ant-form-item-explain-error').allInnerTexts().catch(() => [])).join(' | ');
    const ev = await shot(p2, 'HKG_PH_137', 'tab2-save');

    await p1.keyboard.press('Escape').catch(() => null);
    await X.open(p1, 'rooms');
    await X.search(p1, 'rooms', name);
    await editBtn(X.rows(p1, name).first()).click({ force: true, timeout: 15000 });
    await p1.waitForTimeout(1500);
    const lngFinal = await LNG(p1).inputValue().catch(() => '');
    await shot(p1, 'HKG_PH_137', 'reload');

    const blob = `${t2} ${popup2} ${errs2}`;
    const conflict = /đã (được )?(thay đổi|cập nhật)|xung đột|tải lại|không còn|thất bại|conflict|modified|reload|phiên bản|người khác|đã bị/i.test(blob);
    const silentOk = /thành công/i.test(t2) && !conflict;
    const ok = conflict && !silentOk;
    rec('HKG_PH_137', ok ? 'PASS' : 'FAIL',
      `tab1="${t1}" · tab2="${t2}" · popup/err="${(popup2 + ' ' + errs2).slice(0, 180)}" · Kinh độ sau reload="${lngFinal}" · conflict=${conflict} · silentOverwrite=${silentOk} (D-96)`,
      ev);

    await p2.close().catch(() => null);
  } catch (e) {
    console.error(e.message.split('\n')[0]);
    if (!R.some((r) => r.id === 'HKG_PH_137')) rec('HKG_PH_137', 'BLOCKED', e.message.split('\n')[0], null, { blockedCause: 'TOOL' });
    process.exitCode = 1;
  } finally {
    try {
      if (adm) {
        const q = encodeURIComponent(`contains(meetingRoomName,'${name.replace(/'/g, "''")}')`);
        const r = await adm.api('GET', '/odata/MeetingRooms?$filter=' + q);
        for (const item of (r.json && r.json.value) || []) {
          await adm.api('DELETE', '/api/MeetingRooms', { ids: [item.id || item.Id] });
        }
        console.log('cleanup done');
      }
    } catch (e) { console.log('cleanup err', e.message.split('\n')[0]); }
    await browser.close();
    console.log(OUT);
  }
})();
