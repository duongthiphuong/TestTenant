/**
 * Dọn bản ghi Wave 1 của MỘT Run ID. Dùng: node w1-cleanup-run.js <RUN_ID> [<RUN_ID>…]
 * AN TOÀN (có phiên khác chạy song song, Run ID chỉ chính xác đến phút): chỉ đụng bản ghi tên khớp
 * `QA-AUTOTEST (LPH|PH|KM)_<số> … <RUN_ID>` — mã case của Wave 1. Không đụng UQ_/TLC_/VDP_/… của wave khác.
 */
const { makeRun, L } = require('./run-w1-lib.js');
const MINE = /QA-AUTOTEST (LPH|PH|KM)_\d+ /;
(async () => {
  const runs = process.argv.slice(2); if (!runs.length) throw new Error('thiếu RUN_ID');
  const X = makeRun('w1-cleanup'); const b = await L.chromium.launch({ headless: true }); const p = await X.login(b, 'admin_A');
  for (const run of runs) {
    const r = await X.api(p, 'GET', `/odata/Meetings?$filter=contains(Title,'${run}')&$select=Id,Title&$top=100`);
    for (const m of ((r.json && r.json.value) || [])) if (MINE.test(m.title) && m.title.includes(run)) console.log('xóa phiên', m.title, await X.delMeeting(p, m.id));
    for (const k of ['types', 'rooms', 'guests']) for (const code of ['LPH', 'PH', 'KM']) {
      const needleSearch = `QA-AUTOTEST ${code}_`;
      for (let i = 0; i < 8; i++) {
        await X.open(p, k); await X.search(p, k, needleSearch);
        const row = p.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: run }).filter({ hasText: needleSearch }).first();
        if (!(await row.count())) break;
        console.log('xóa', k, (await row.innerText()).replace(/\s+/g, ' ').slice(0, 80));
        await row.getByRole('button', { name: 'Xóa' }).click(); await p.waitForTimeout(700); await X.confirm(p); await p.waitForTimeout(1500);
      }
    }
    console.log(run, 'xong');
  }
  await b.close();
})();
