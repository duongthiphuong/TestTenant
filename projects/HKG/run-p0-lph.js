/** P0 Loại phiên họp: LPH_55, 119, 130, 133, 142. (56/135 cần fixture/phiên → xử lý riêng; 145/146 = lane security, chưa được gọi tên → Not test) */
const fs = require('fs'), path = require('path');
const L = require('./run-p0-lib.js');
const OUT = L.startRun('p0-lph'); const R = [];
const T = (id) => `QA-AUTOTEST ${id} ${L.RUN_ID}`;
const search = async (p, s) => { const i = p.locator('input[placeholder="Tìm theo tên, mô tả"]'); await i.fill(s); await i.press('Enter'); await p.waitForTimeout(1500); };
const rows = (p, s) => p.locator('.ant-table-tbody tr.ant-table-row', { hasText: s });
const open = async (p) => { await p.goto(L.BASE + '/admin/meetings/types', { waitUntil: 'networkidle' }); await p.waitForTimeout(2000); };
async function add(p, name, desc) {
  await p.locator('button:has-text("Thêm mới")').last().click(); await p.waitForTimeout(800);
  await p.locator('input#name, input[name="name"]').first().fill(name);
  if (desc) await p.locator('textarea').first().fill(desc);
  const w = L.toastWatch(p); await p.locator('button:has-text("Lưu")').last().click(); const t = await w; await p.waitForTimeout(1200); return t;
}
async function del(p, name) { // dọn + verify (D-01/D-02)
  await open(p); await search(p, name);
  for (let k = 0; k < 3 && (await rows(p, name).count()); k++) {
    const total = await p.locator('.ant-table-tbody tr.ant-table-row').count(); if (total !== (await rows(p, name).count())) throw new Error('AN TOÀN: không chọn tất cả khi trang còn dòng thật'); const all = p.locator('.ant-table-thead .ant-checkbox-input').first(); await all.check().catch(() => {});
    await p.locator('button:has-text("Xóa"):not(:has-text("bộ lọc"))').first().click(); await p.waitForTimeout(600);
    await p.locator('.ant-popover button.ant-btn-primary, .ant-modal button.ant-btn-primary').last().click().catch(() => {}); await p.waitForTimeout(1500);
    await open(p); await search(p, name);
  }
  return await rows(p, name).count();
}
const rec = (id, status, actual, ev, extra = {}) => { const prev = R.find((x) => x.id === id); if (prev) { prev.cleanupError = actual; console.log(id, 'CLEANUP-ERR', actual); return; } R.push({ id, status, actual, evidence: ev, ...extra }); console.log(id, status, '|', actual); };
(async () => {
  console.log('selftest', L.selfTest());
  const b = await L.chromium.launch({ headless: true });
  const { page: p } = await L.login(b, 'admin_A');
  // 55
  try { const n = T('LPH_55'); await open(p); const t = await add(p, n); await search(p, n); const c = await rows(p, n).count(); const txt = c ? (await rows(p, n).first().innerText()).replace(/\s+/g, ' ') : '';
    const ev = await L.shot(p, OUT, 'HKG_LPH_55', 'ket-qua'); const ok = c === 1 && /Hoạt động/.test(txt) && !L.isBadSample(t);
    rec('HKG_LPH_55', ok ? 'PASS' : 'FAIL', `toast="${t}" · ${c} dòng · "${txt}"`, ev, { textNote: /Thêm mới loại phiên họp thành công/.test(t) ? '' : 'chữ toast lệch spec cũ → phần chữ BLOCKED Q-HKG-51 (đã chốt D-31 R-1)' });
    rec.left = await del(p, n); } catch (e) { rec('HKG_LPH_55', 'BLOCKED', 'lỗi dụng cụ: ' + e.message.split('\n')[0], null); }
  // 119
  try { const n = T('LPH_119'); await open(p); await add(p, n); await search(p, n);
    await rows(p, n).first().getByRole('button', { name: 'Sửa' }).click(); await p.waitForTimeout(800);
    await p.locator('.ant-modal input#name').first().fill(n + ' Đã sửa'); await p.locator('textarea').first().fill('Mô tả mới 119');
    const w = L.toastWatch(p); await p.locator('button:has-text("Lưu")').last().click(); const t = await w; await p.waitForTimeout(1200); await search(p, n);
    const txt = (await rows(p, n).first().innerText().catch(() => '')).replace(/\s+/g, ' '); const ev = await L.shot(p, OUT, 'HKG_LPH_119', 'ket-qua');
    rec('HKG_LPH_119', /Đã sửa/.test(txt) && /Mô tả mới 119/.test(txt) ? 'PASS' : 'FAIL', `toast="${t}" · dòng="${txt}"`, ev);
    await del(p, n); } catch (e) { rec('HKG_LPH_119', 'BLOCKED', 'lỗi dụng cụ: ' + e.message.split('\n')[0], null); }
  // 130
  try { const n = T('LPH_130'); await open(p); await add(p, n); await search(p, n);
    await rows(p, n).first().getByRole('button', { name: 'Xóa' }).click(); await p.waitForTimeout(800);
    const pop = (await p.locator('.ant-popover, .ant-modal').last().innerText()).replace(/\s+/g, ' '); const ev1 = await L.shot(p, OUT, 'HKG_LPH_130', 'popup');
    const w = L.toastWatch(p); await p.locator('.ant-popover button.ant-btn-primary, .ant-modal button.ant-btn-primary').last().click(); const t = await w; await p.waitForTimeout(1500);
    await open(p); await search(p, n); const c = await rows(p, n).count(); const ev = await L.shot(p, OUT, 'HKG_LPH_130', 'ket-qua');
    const popOk = pop.includes(n); rec('HKG_LPH_130', c === 0 && popOk ? 'PASS' : 'FAIL', `popup="${pop}" · toast="${t}" · còn ${c} dòng`, ev, { evidencePopup: ev1 });
    if (c) await del(p, n); } catch (e) { rec('HKG_LPH_130', 'BLOCKED', 'lỗi dụng cụ: ' + e.message.split('\n')[0], null); }
  // 133
  try { const n = T('LPH_133'); await open(p); await add(p, n + ' A'); await add(p, n + ' B'); await search(p, n);
    const c0 = await rows(p, n).count(); const total = await p.locator('.ant-table-tbody tr.ant-table-row').count(); if (total !== c0 || c0 !== 2) throw new Error('AN TOÀN: trang có ' + total + ' dòng, khớp tiền tố ' + c0); await p.locator('.ant-table-thead .ant-checkbox-input').first().check(); await p.locator('button:has-text("Xóa"):not(:has-text("bộ lọc"))').first().click(); await p.waitForTimeout(800);
    const pop = (await p.locator('.ant-popover, .ant-modal').last().innerText()).replace(/\s+/g, ' '); const ev1 = await L.shot(p, OUT, 'HKG_LPH_133', 'popup');
    const w = L.toastWatch(p); await p.locator('.ant-popover button.ant-btn-primary, .ant-modal button.ant-btn-primary').last().click(); const t = await w; await p.waitForTimeout(1500);
    await open(p); await search(p, n); const c = await rows(p, n).count(); const ev = await L.shot(p, OUT, 'HKG_LPH_133', 'ket-qua');
    rec('HKG_LPH_133', c0 === 2 && c === 0 && /2 loại phiên họp/.test(pop) ? 'PASS' : 'FAIL', `trước xóa ${c0} dòng · popup="${pop}" · toast="${t}" · sau xóa ${c} dòng`, ev, { evidencePopup: ev1 });
    if (c) await del(p, n); } catch (e) { rec('HKG_LPH_133', 'BLOCKED', 'lỗi dụng cụ: ' + e.message.split('\n')[0], null); }
  await b.close();
  // 142: ẩn danh
  const b2 = await L.chromium.launch({ headless: true }); const pg = await (await b2.newContext({ locale: 'vi-VN' })).newPage();
  await pg.goto(L.BASE + '/admin/meetings/types', { waitUntil: 'networkidle' }); await pg.waitForTimeout(3000);
  const u = pg.url(); const grid = await pg.locator('.ant-table-tbody tr').count(); const ev = await L.shot(pg, OUT, 'HKG_LPH_142', 'ket-qua');
  rec('HKG_LPH_142', /login/i.test(u) && grid === 0 ? 'PASS' : 'FAIL', `URL sau tải=${new URL(u).pathname} · ${grid} dòng lưới`, ev); await b2.close();
  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify({ fingerprint: { url: L.BASE, runId: L.RUN_ID, time: new Date().toISOString(), account: 'admin_A', selfTest: L.selfTest() }, results: R }, null, 2));
  console.log(OUT);
})();
