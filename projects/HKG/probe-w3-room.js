// Khảo sát UI phòng họp (chu_tri bắt đầu phiên, thanh_vien vào phòng, điểm danh, diễn biến). Dựng phiên bắt đầu sau ~3 phút, dọn sau.
const path = require('path'), fs = require('fs');
const L = require('./w3-lib');
const OUT = path.join(__dirname, 'results', 'probe-w3-room');
fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const browser = await L.chromium.launch({ headless: true });
  const adm = await L.login(browser, 'admin_A');
  const ids = {};
  for (const a of ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro', 'nguoi_uy_quyen', 'nguoi_duyet_tl']) ids[a] = ((await adm.api('GET', '/api/identity/users/by-username/' + encodeURIComponent(L.loadAlias(a).user))).json || {}).id;
  const tpl = await L.findTemplate(adm);
  const m = await L.seedMeeting(adm, ids, tpl, { tag: 'PROBER', startInMin: 3, attendees: ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro', 'nguoi_duyet_tl'] });
  console.log('seed', m.id, m.statusAfter, 'realStart', m.realStart.toISOString());
  const dumpOf = (p) => async (name, n = 1400) => {
    await p.screenshot({ path: path.join(OUT, name + '.png') });
    const t = await L.bodyText(p);
    console.log('##', name, p.url().replace(L.BASE, ''), '\nBTN:', (await L.buttonsOf(p)).filter((b) => !/^(Trang chủ|Quản lý|Phiên họp|Lịch họp|Thư viện|Tải ứng|Đăng xuất|Đóng menu|Thông báo|Previous|Next|Today|Day|Week|Month|Year|Agenda)/.test(b)).join(' ; '), '\nTXT:', t.slice(0, n));
  };
  try {
    // thanh_vien xác nhận qua UI
    const tv = await L.login(browser, 'thanh_vien');
    const dtv = dumpOf(tv.page);
    await tv.page.goto(L.BASE + '/admin/meetings/scheduler?meetingId=' + m.id, { waitUntil: 'networkidle' }); await tv.page.waitForTimeout(4000);
    await L.btn(tv.page, /^Xác nhận tham gia$/); await tv.page.waitForTimeout(1500);
    await dtv('1-tv-sau-xacnhan', 2500);
    // chu_tri
    const ct = await L.login(browser, 'chu_tri');
    const dct = dumpOf(ct.page);
    await ct.page.goto(L.BASE + '/admin/meetings/scheduler?meetingId=' + m.id, { waitUntil: 'networkidle' }); await ct.page.waitForTimeout(4000);
    await L.btn(ct.page, /^Xác nhận tham gia$/); await ct.page.waitForTimeout(1500);
    await dct('2-ct-sau-xacnhan', 600);
    await L.btn(ct.page, /Tham gia phiên họp/); await ct.page.waitForTimeout(6000);
    await dct('3-ct-phong-truoc-gio', 1800);
    const wait = m.realStart.getTime() - Date.now() + 20e3;
    if (wait > 0) { console.log('chờ', Math.round(wait / 1000), 's'); await L.sleep(wait); }
    await ct.page.reload({ waitUntil: 'networkidle' }); await ct.page.waitForTimeout(5000);
    await dct('4-ct-reload', 1800);
    await L.btn(ct.page, /Bắt đầu phiên họp/); await ct.page.waitForTimeout(1500);
    await dct('5-ct-bam-batdau', 800);
    await L.dlgBtn(ct.page, /^(Đồng ý|Xác nhận|OK|Bắt đầu)$/); await ct.page.waitForTimeout(4000);
    await dct('6-ct-dang-dien-ra', 2500);
    console.log('status', (await adm.api('GET', '/api/meeting-config/' + m.id)).json.meetingInformation.status);
    // thanh_vien vào phòng
    await tv.page.reload({ waitUntil: 'networkidle' }); await tv.page.waitForTimeout(4000);
    await dtv('7-tv-mancho-dang-dien-ra', 500);
    await L.btn(tv.page, /Tham gia phiên họp/); await tv.page.waitForTimeout(6000);
    await dtv('8-tv-phong', 3000);
    const icons = (p) => p.evaluate(() => [...document.querySelectorAll('button')].filter((e) => e.offsetParent).map((e) => ({ t: (e.innerText || '').replace(/s+/g, ' ').trim(), a: e.getAttribute('aria-label') || '', i: [...e.querySelectorAll('[class*=anticon-],svg')].map((x) => (x.getAttribute('aria-label') || x.className.baseVal || x.className || '').toString().slice(0, 30)).join(','), c: (e.className || '').toString().replace(/css-S+|ant-btns?/g, '').slice(0, 40) })).filter((x) => x.t || x.i));
    await tv.page.reload({ waitUntil: 'networkidle' }); await tv.page.waitForTimeout(4000);
    await L.btn(tv.page, /Tham gia phiên họp/); await tv.page.waitForTimeout(6000);
    await dtv('8-tv-phong', 1600);
    console.log('tv icons', JSON.stringify(await icons(tv.page)));
    console.log('tv inputs', JSON.stringify(await tv.page.evaluate(() => [...document.querySelectorAll('textarea,input,[contenteditable=true]')].filter((e) => e.offsetParent).map((e) => ({ t: e.tagName, ph: e.placeholder || e.getAttribute('data-placeholder') || '', ty: e.type || '' })))));
    console.log('ct icons', JSON.stringify(await icons(ct.page)));
    console.log('ct inputs', JSON.stringify(await ct.page.evaluate(() => [...document.querySelectorAll('textarea,input,[contenteditable=true]')].filter((e) => e.offsetParent).map((e) => ({ t: e.tagName, ph: e.placeholder || e.getAttribute('data-placeholder') || '', ty: e.type || '' })))));
    await ct.page.reload({ waitUntil: 'networkidle' }); await ct.page.waitForTimeout(5000);
    await dct('9-ct-phong-reload', 2200);
    // chu_tri thêm diễn biến
    const ctIn = ct.page.locator('textarea, [contenteditable=true], input[placeholder*="nội dung" i]').first();
    console.log('ct ô nhập count', await ct.page.locator('textarea, [contenteditable=true], input[placeholder*="nội dung" i]').count());
    await ct.page.screenshot({ path: path.join(OUT, '9b-ct.png') });
    // kết thúc phiên
    await L.btn(ct.page, /Kết thúc phiên họp/); await ct.page.waitForTimeout(1500);
    await dct('11-ct-ketthuc', 600);
    await L.dlgBtn(ct.page, /^(Kết thúc|Đồng ý|Xác nhận|OK)$/); await ct.page.waitForTimeout(3000);
    await tv.ctx.close(); await ct.ctx.close();
  } finally {
    console.log('cleanup', JSON.stringify(await L.cleanupMeeting(adm, m.id, m.title)));
    await browser.close();
  }
})().catch((e) => { console.error(String(e.stack || e).replace(/[\w.+-]+@[\w.-]+/g, '<email>')); process.exit(1); });
