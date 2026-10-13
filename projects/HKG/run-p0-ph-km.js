/** P0 Wave 1: Phòng họp (45,108,116,120,122) + Khách mời (46,122,123,127,131). Case cần fixture/upload/security làm riêng. */
const fs = require('fs'), path = require('path');
const L = require('./run-p0-lib.js');
const OUT = L.startRun('p0-ph-km'); const R = [];
const T = (id) => `QA-AUTOTEST ${id} ${L.RUN_ID}`;
const CFG = {
  PH: { url: '/admin/meetings/rooms', ph: 'Tìm theo tên, mã phòng', name: '#meetingRoomName' },
  KM: { url: '/admin/meetings/guests', ph: 'Tìm theo tên, số điện thoại, email', name: '#fullName' },
};
const FORM = '.ant-modal, .ant-drawer';
const SAVE = '.ant-modal button:has-text("Lưu"), .ant-drawer button:has-text("Lưu")';
const rec = (id, status, actual, ev, extra = {}) => {
  const prev = R.find((x) => x.id === id);
  if (prev) { prev.cleanupError = actual; console.log(id, 'CLEANUP-ERR', actual); return; }
  R.push({ id, status, actual, evidence: ev, ...extra }); console.log(id, status, '|', actual);
};
const mk = (p, c) => ({
  open: async () => { await p.goto(L.BASE + c.url, { waitUntil: 'networkidle' }); await p.waitForTimeout(2000); },
  search: async (s) => { const i = p.locator(`input[placeholder="${c.ph}"]`); await i.fill(s); await i.press('Enter'); await p.waitForTimeout(1500); },
  rows: (s) => p.locator('.ant-table-tbody tr.ant-table-row', { hasText: s }),
  confirm: () => p.locator('.ant-popover button.ant-btn-primary, .ant-modal button.ant-btn-primary').last().click(),
  popup: async () => (await p.locator('.ant-popover, .ant-modal').last().innerText()).replace(/\s+/g, ' '),
});
async function add(p, c, name, extra) {
  await p.locator('button:has-text("Thêm mới")').last().click(); await p.waitForTimeout(800);
  await p.locator(c.name).first().fill(name); if (extra) await extra();
  const w = L.toastWatch(p); await p.locator(SAVE).last().click(); const t = await w; await p.waitForTimeout(1200); return t;
}
async function sweep(p, c, name) { // D-01/D-02: dọn từng dòng rồi đọc lại
  const m = mk(p, c); await m.open(); await m.search(name);
  for (let k = 0; k < 4 && (await m.rows(name).count()); k++) {
    await m.rows(name).first().getByRole('button', { name: 'Xóa' }).click(); await p.waitForTimeout(700); await m.confirm(); await p.waitForTimeout(1500);
    await m.open(); await m.search(name);
  }
  return m.rows(name).count();
}
async function bulkDelete(p, c, n) {
  const m = mk(p, c); await m.search(n); for (let k = 0; k < 8 && (await m.rows(n).count()) < 2; k++) await p.waitForTimeout(1000); const c0 = await m.rows(n).count();
  // AN TOÀN: «chọn tất cả» chỉ được bấm khi MỌI dòng trên trang đều là dữ liệu QA-AUTOTEST của case này — nếu không (tìm kiếm chưa áp dụng) thì dừng, tuyệt đối không xóa dữ liệu thật
  const total = await p.locator('.ant-table-tbody tr.ant-table-row').count(); if (total !== c0 || c0 !== 2) throw new Error('AN TOÀN: trang có ' + total + ' dòng, khớp tiền tố ' + c0 + ' → không bấm chọn tất cả');
  await p.locator('.ant-table-thead .ant-checkbox-input').first().check();
  await p.locator('button:has-text("Xóa"):not(:has-text("bộ lọc"))').first().click(); await p.waitForTimeout(800);
  const pop = await m.popup(); const w = L.toastWatch(p); await m.confirm(); const t = await w; await p.waitForTimeout(1500);
  await m.open(); await m.search(n); return { c0, pop, t, c: await m.rows(n).count() };
}
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean);
const guard = async (id, fn) => { if (ONLY.length && !ONLY.includes(id)) return; try { await fn(); } catch (e) { rec(id, 'BLOCKED', 'lỗi dụng cụ: ' + e.message.split('\n')[0], null); } };

(async () => {
  console.log('selftest', L.selfTest());
  const b = await L.chromium.launch({ headless: true }); const { page: p } = await L.login(b, 'admin_A'); const left = [];
  for (const kind of ['PH', 'KM']) {
    const c = CFG[kind]; const m = mk(p, c); const ID = (n) => `HKG_${kind}_${n}`; const NAME = (n) => T(`${kind}_${n}`);
    const first = kind === 'PH' ? 45 : 46;
    await guard(ID(first), async () => {
      const n = NAME(first); await m.open();
      const t = await add(p, c, n); await m.search(n); const cnt = await m.rows(n).count();
      const txt = cnt ? (await m.rows(n).first().innerText()).replace(/\s+/g, ' ') : ''; const ev = await L.shot(p, OUT, ID(first), 'ket-qua');
      rec(ID(first), cnt === 1 && /Hoạt động/.test(txt) && !L.isBadSample(t) ? 'PASS' : 'FAIL', `toast="${t}" · ${cnt} dòng · "${txt}"`, ev, { note: 'chữ thông báo ghi nhận theo D-31 R-1' });
      left.push(await sweep(p, c, n));
    });
    const ed = kind === 'PH' ? 108 : 122;
    await guard(ID(ed), async () => {
      const n = NAME(ed); await m.open();
      await add(p, c, n, kind === 'KM' ? async () => { await p.locator(FORM).locator('label:has-text("Nữ")').first().click().catch(() => {}); } : null);
      await m.search(n); await m.rows(n).first().getByRole('button', { name: 'Sửa' }).click(); await p.waitForTimeout(1200);
      let pre = '';
      if (kind === 'PH') { await p.locator(FORM).locator('#meetingRoomName').first().fill(n + ' Đã sửa'); await p.locator('.ant-modal input, .ant-drawer input').nth(3).fill('106.0'); }
      else { pre = (await p.locator(FORM).last().innerText()).replace(/\s+/g, ' ').slice(0, 80); await p.locator('#position').fill('Trưởng phòng'); await p.locator('#phone').fill('0900001222'); }
      const w = L.toastWatch(p); await p.locator(SAVE).last().click(); const t = await w; await p.waitForTimeout(1200); await m.search(n);
      const txt = (await m.rows(n).first().innerText().catch(() => '')).replace(/\s+/g, ' '); const ev = await L.shot(p, OUT, ID(ed), 'ket-qua');
      const ok = kind === 'PH' ? /Đã sửa/.test(txt) && /106/.test(txt) : /Trưởng phòng/.test(txt) && /0900001222/.test(txt);
      rec(ID(ed), ok ? 'PASS' : 'FAIL', `toast="${t}" · dòng="${txt}"${pre ? ' · form Sửa: ' + pre : ''}`, ev);
      left.push(await sweep(p, c, n));
    });
    const dl = kind === 'PH' ? 116 : 123;
    await guard(ID(dl), async () => {
      const n = NAME(dl); await m.open(); await add(p, c, n); await m.search(n);
      await m.rows(n).first().getByRole('button', { name: 'Xóa' }).click(); await p.waitForTimeout(800);
      const pop = await m.popup(); const ev1 = await L.shot(p, OUT, ID(dl), 'popup');
      const w = L.toastWatch(p); await m.confirm(); const t = await w; await p.waitForTimeout(1500);
      await m.open(); await m.search(n); const cnt = await m.rows(n).count(); const ev = await L.shot(p, OUT, ID(dl), 'ket-qua');
      rec(ID(dl), cnt === 0 && pop.includes(n) ? 'PASS' : 'FAIL', `popup="${pop}" · toast="${t}" · còn ${cnt} dòng`, ev, { evidencePopup: ev1 });
      if (cnt) left.push(await sweep(p, c, n));
    });
    const bk = kind === 'PH' ? 120 : 131;
    await guard(ID(bk), async () => {
      const n = NAME(bk); await m.open(); await add(p, c, n + ' A'); await add(p, c, n + ' B');
      const r = await bulkDelete(p, c, n); const ev = await L.shot(p, OUT, ID(bk), 'ket-qua');
      rec(ID(bk), r.c0 === 2 && r.c === 0 && /\b2\b/.test(r.pop) ? 'PASS' : 'FAIL', `trước xóa ${r.c0} dòng · popup="${r.pop}" · toast="${r.t}" · sau xóa ${r.c} dòng`, ev);
      if (r.c) left.push(await sweep(p, c, n));
    });
  }
  // Sweeper cuối batch (Phase 6 bước 6): quét theo tiền tố, báo số dọn thêm
  const swept = {};
  for (const kind of ['PH', 'KM']) { const c = CFG[kind]; const m = mk(p, c); await m.open(); await m.search('QA-AUTOTEST'); swept[kind] = { found: await m.rows('QA-AUTOTEST').count() }; if (swept[kind].found) swept[kind].left = await sweep(p, c, 'QA-AUTOTEST'); }
  console.log('sweeper:', JSON.stringify(swept));
  await b.close();
  for (const [kind, id, u] of [['PH', 122, '/admin/meetings/rooms'], ['KM', 127, '/admin/meetings/guests']]) {
    await guard(`HKG_${kind}_${id}`, async () => {
      const b2 = await L.chromium.launch({ headless: true }); const pg = await (await b2.newContext({ locale: 'vi-VN' })).newPage();
      await pg.goto(L.BASE + u, { waitUntil: 'networkidle' }); await pg.waitForTimeout(3000);
      const url = pg.url(); const g = await pg.locator('.ant-table-tbody tr').count(); const ev = await L.shot(pg, OUT, `HKG_${kind}_${id}`, 'ket-qua');
      rec(`HKG_${kind}_${id}`, /login/i.test(url) && g === 0 ? 'PASS' : 'FAIL', `URL sau tải=${new URL(url).pathname} · ${g} dòng lưới`, ev); await b2.close();
    });
  }
  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify({ fingerprint: { url: L.BASE, runId: L.RUN_ID, time: new Date().toISOString(), account: 'admin_A', selfTest: L.selfTest() }, cleanupLeft: left, sweeper: swept, results: R }, null, 2));
  console.log('còn sót sau dọn:', JSON.stringify(left)); console.log(OUT);
})();
