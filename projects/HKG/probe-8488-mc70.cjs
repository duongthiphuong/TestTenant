/**
 * Recheck ADO #8488 / HKG_MC_70 — droplist «Lọc theo vai trò» có «Khách mời».
 *   node --use-system-ca projects/HKG/probe-8488-mc70.cjs
 */
'use strict';
const path = require('path');
const fs = require('fs');
const { init, san } = require('./w3-kit');

const k = init('mc70-8488');
const L = k.L;

async function roleOptions(p) {
  // mở đúng ô lọc vai trò trong panel Thành phần
  const label = p.getByText('Lọc theo vai trò', { exact: false }).first();
  if (await label.count()) {
    await label.click().catch(() => null);
    await p.waitForTimeout(400);
  }
  // click ant-select gần ô tìm theo tên
  const search = p.locator('input[placeholder="Tìm kiếm theo tên"]').last();
  const box = search.locator('xpath=ancestor::*[contains(@class,"ant-row") or contains(@class,"flex") or contains(@class,"ant-space")][1]//*[contains(@class,"ant-select")]').last();
  if (await box.count()) await box.click({ force: true });
  else {
    const sels = p.locator('.ant-select');
    const n = await sels.count();
    if (n) await sels.nth(Math.max(0, n - 1)).click({ force: true });
  }
  await p.waitForTimeout(1000);
  let opts = await p.evaluate(() =>
    [...document.querySelectorAll('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option')]
      .map((e) => (e.innerText || '').replace(/\s+/g, ' ').trim())
      .filter(Boolean)
  );
  if (!opts.length) {
    // thử mọi ant-select trên trang
    const n = await p.locator('.ant-select').count();
    for (let i = 0; i < n; i++) {
      await p.keyboard.press('Escape').catch(() => null);
      await p.locator('.ant-select').nth(i).click({ force: true });
      await p.waitForTimeout(700);
      opts = await p.evaluate(() =>
        [...document.querySelectorAll('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option')]
          .map((e) => (e.innerText || '').replace(/\s+/g, ' ').trim())
          .filter(Boolean)
      );
      if (opts.some((o) => /Thư ký|Chủ trì|Khách/.test(o))) break;
    }
  }
  return opts;
}

(async () => {
  const report = { bug: 8488, caseId: 'HKG_MC_70', url: L.BASE, runId: L.RUN_ID, started: new Date().toISOString(), results: [], out: k.OUT };
  const rec = (id, status, actual, extra = {}) => {
    report.results.push({ id, status, actual, ...extra, at: new Date().toISOString() });
    console.log(`[${status}] ${id} — ${String(actual).slice(0, 240)}`);
    fs.writeFileSync(path.join(k.OUT, 'RESULT.json'), JSON.stringify(report, null, 2));
  };

  await k.start();
  const S = await k.seed('MC70', k.withUnit);
  try {
    await k.as('thanh_vien', async (p) => {
      await k.openWait(p, S.id);
      await L.waitClick(p, /Xác nhận tham gia/);
      await p.waitForTimeout(1000);
      await k.openParticipants(p);
      await p.waitForTimeout(2000);
      await k.shot(p, 'SETUP', 'participants');

      const opts = await roleOptions(p);
      await k.shot(p, 'HKG_MC_70', 'vai-tro-opts');
      const joined = opts.join(' | ');
      const hasTk = opts.some((o) => /Thư ký/.test(o));
      const hasGuest = opts.some((o) => /Khách mời/.test(o));

      rec('WITNESS_ROLE_OPTS', hasTk ? 'PASS' : 'FAIL', `có Thư ký=${hasTk} · opts«${joined}»`);
      if (!hasTk) {
        report.conclusion = 'BLOCKED';
        return;
      }

      if (!hasGuest) {
        rec('HKG_MC_70', 'FAIL', `Không có «Khách mời» · opts«${joined}»`);
        report.conclusion = 'REOPEN';
        return;
      }

      // chọn Khách mời → danh sách người rỗng (không khách)
      await p.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option', { hasText: /Khách mời/ }).first().click();
      await p.waitForTimeout(1500);
      const filterLab = (await p.locator('.ant-select').filter({ hasText: /Khách mời|Lọc theo vai trò/ }).last().innerText().catch(() => '')).replace(/\s+/g, ' ');
      const emptyMsg = await p.getByText(/Không có giá trị hợp lệ|Không có dữ liệu/).count();
      const dataRows = await p.locator('.ant-table-tbody tr.ant-table-row').count();
      await k.shot(p, 'HKG_MC_70', 'khach-moi');
      const empty = emptyMsg > 0 || dataRows === 0;
      rec('HKG_MC_70', empty ? 'PASS' : 'FAIL', `có Khách mời · filter«${filterLab.slice(0, 40)}» · emptyMsg=${emptyMsg} · dataRows=${dataRows}`);
      report.conclusion = empty ? 'PASS_ONCE' : 'REOPEN';
    });
  } catch (e) {
    console.error('ERR', e.message);
    report.conclusion = 'BLOCKED';
    report.error = e.message;
  }
  await k.drop(S);
  report.finished = new Date().toISOString();
  fs.writeFileSync(path.join(k.OUT, 'RESULT.json'), JSON.stringify(report, null, 2));
  console.log('OUT', k.OUT);
  console.log('CONCLUSION', report.conclusion);
  await k.S.browser.close();
  process.exit(0);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
