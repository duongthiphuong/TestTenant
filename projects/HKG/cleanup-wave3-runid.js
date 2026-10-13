/**
 * Dọn phiên QA-AUTOTEST còn sót của MỘT Run ID (D-01/D-02). Guard (không xóa hàng loạt mù):
 * chỉ xóa phiên có Title khớp CHÍNH XÁC /^QA-AUTOTEST \S+ <RUN_ID>$/; in danh sách trước khi xóa; đọc lại xác nhận.
 *   node --use-system-ca projects/HKG/cleanup-wave3-runid.js 202610121739
 */
const L = require('./w3-lib');
const run = process.argv[2];
if (!/^\d{12}$/.test(run || '')) { console.error('Cần Run ID 12 chữ số'); process.exit(2); }
(async () => {
  const browser = await L.chromium.launch({ headless: true });
  const adm = await L.login(browser, 'admin_A');
  const r = await adm.api('GET', `/odata/Meetings?$filter=contains(Title,'${run}')&$select=Id,Title&$top=100`);
  const re = new RegExp('^QA-AUTOTEST \\S+ ' + run + '$');
  const all = (r.json && r.json.value) || [];
  const mine = all.filter((m) => re.test(m.Title || m.title || ''));
  console.log(`khớp contains: ${all.length} · khớp đúng mẫu: ${mine.length}`);
  for (const m of mine) console.log(' -', (m.Title || m.title).replace(run, '<RUN_ID>'));
  if (all.length !== mine.length) { console.error('Có dòng không khớp mẫu — dừng, không xóa.'); await browser.close(); process.exit(3); }
  for (const m of mine) { const c = await L.cleanupMeeting(adm, m.Id || m.id, m.Title || m.title); console.log((m.Title || m.title).replace(run, '<RUN_ID>'), JSON.stringify(c)); }
  const left = await adm.api('GET', `/odata/Meetings?$filter=contains(Title,'${run}')&$select=Id`);
  console.log('còn sót:', ((left.json && left.json.value) || []).length);
  await browser.close();
})().catch((e) => { console.error(String(e.message).slice(0, 200)); process.exit(1); });
