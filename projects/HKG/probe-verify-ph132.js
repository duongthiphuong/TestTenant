/**
 * Verify #8443 HKG_PH_132 (+ witness: create+search phòng họp).
 * Case gốc: Esc / click ngoài form đã nhập → hỏi xác nhận; Đồng ý/Bỏ thay đổi → không lưu.
 * node --use-system-ca projects/HKG/probe-verify-ph132.js [label]
 */
const fs = require('fs');
const path = require('path');
const { makeRun, L } = require('./run-w1-lib.js');

const LABEL = process.argv[2] || '';
const X = makeRun('probe-verify-ph132' + (LABEL ? '-' + LABEL : ''));
const OUT = X.OUT;
const RUN = 'PH132-' + Date.now();
const R = [];

function rec(id, status, actual, evidence, extra = {}) {
  const row = { id, status, actual, evidence, ...extra };
  R.push(row);
  console.log(id, status, '|', String(actual).slice(0, 280));
  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify({ out: OUT, url: L.BASE, run: RUN, results: R }, null, 2));
}

async function shot(p, id, n) {
  const dir = path.join(OUT, 'evidence', id);
  fs.mkdirSync(dir, { recursive: true });
  const f = path.join(dir, `${id}__${n}.png`);
  await p.screenshot({ path: f }).catch(() => null);
  return path.relative(OUT, f);
}

const rows = (p, name) => p.locator('tr.ant-table-row').filter({ hasText: name });

async function open(p) {
  await X.open(p, 'rooms');
}
async function search(p, n) {
  await X.search(p, 'rooms', n);
}
async function add(p, n) {
  await X.addNew(p);
  await p.locator('#meetingRoomName').fill(n);
}

(async () => {
  const browser = await L.chromium.launch({ headless: true });
  const bag = [];
  try {
    const p = await X.login(browser, 'admin_A');
    X.P = p;

    // Witness: happy-path tạo + tìm phòng (cùng module PH)
    const wit = `QA-AUTOTEST ${RUN} PH_WIT`;
    bag.push(wit);
    await open(p); await add(p, wit); await X.save(p);
    await open(p); await search(p, wit);
    const nWit = await rows(p, wit).count();
    rec('HKG_PH_WITNESS', nWit === 1 ? 'PASS' : 'FAIL',
      `Tạo+tìm phòng «${wit}» → ${nWit} dòng`,
      await shot(p, 'HKG_PH_WITNESS', 'ket-qua'));

    // Case gốc HKG_PH_132
    const name = `QA-AUTOTEST ${RUN} PH_132`;
    bag.push(name);
    const obs = [];
    for (const how of ['Esc', 'ngoài']) {
      await open(p); await add(p, name);
      if (how === 'Esc') await p.keyboard.press('Escape');
      else await p.mouse.click(5, 5);
      await p.waitForTimeout(700);
      const asks = await p.locator('.ant-modal-confirm:visible').count();
      const entry = { how, asks };
      if (asks) {
        const yes = p.locator('.ant-modal-confirm:visible').getByRole('button', { name: /^(Đồng ý|Xác nhận|Có|Bỏ thay đổi)$/ });
        if (await yes.count()) await yes.last().click();
        else {
          entry.btns = await p.locator('.ant-modal-confirm:visible button').allInnerTexts();
          throw new Error('TOOL: chưa xác định nút xác nhận bỏ thay đổi · btns=' + JSON.stringify(entry.btns));
        }
        await p.waitForTimeout(500);
      }
      await open(p); await search(p, name);
      entry.rows = await rows(p, name).count();
      obs.push(entry);
    }
    const ok132 = obs.every((x) => x.asks > 0 && x.rows === 0);
    rec('HKG_PH_132', ok132 ? 'PASS' : 'FAIL',
      `Esc và click ngoài khi form có dữ liệu: ${JSON.stringify(obs)}`,
      await shot(p, 'HKG_PH_132', 'ket-qua'));
  } catch (e) {
    console.error(e.message.split('\n')[0]);
    process.exitCode = 1;
  } finally {
    try {
      const p = X.P;
      if (p) {
        for (const n of bag) {
          const left = await X.sweep(p, 'rooms', n).catch((e) => { console.log('sweep', n, e.message.split('\n')[0]); return -1; });
          console.log('cleanup', n, 'left=', left);
        }
      }
    } catch (_) {}
    await browser.close();
    console.log(OUT);
  }
})();
