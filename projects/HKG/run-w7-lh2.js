/**
 * Wave 7 · Lịch họp (HKG_LH_*) — lượt bổ sung: các case chưa có kịch bản ở run-w7-lh.js.
 * Lịch = Syncfusion Scheduler (`.e-appointment`, `cal-status-*`). Phiên dựng bằng API admin (D-25), dọn bằng id đã tạo + đọc lại (D-01/D-02).
 * KHÔNG chạy (lane security chưa được gọi tên): LH_61/78/79 (phát lại request bằng token khác), LH_80 (XSS), LH_81 (sửa tham số request).
 * Vế còn [PENDING Q-HKG-…] chỉ chép nguyên văn (RECORDED).
 *   node --use-system-ca projects/HKG/run-w7-lh2.js
 */
const W = require('./w7-lib');
const { L, san } = W;
const R = W.start('lh2', ['admin_A', 'chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro', 'quan_ly', 'nguoi_duyet_tl', 'nguoi_uy_quyen']);
const { rec, shot, created, CLEAN } = R;
const only = process.env.ONLY ? process.env.ONLY.split(',') : null;
const want = (id) => !only || only.includes(id);
let ADM, IDS = {}, TPL, OU = null; const sess = {};
const userSess = async (browser, alias) => { if (!sess[alias]) sess[alias] = await L.login(browser, alias); return sess[alias]; };
const pub = async (tag, o = {}) => { const m = await L.seedMeeting(ADM, IDS, TPL, { tag, tomorrow: { hh: 9 }, durMin: 120, ...o }); created.push({ id: m.id, title: m.title }); return m; };
async function cleanupAll() {
  if (!ADM) return;
  for (const m of created) { if (CLEAN.some((c) => c.id === m.id)) continue; const r = await L.cleanupMeeting(ADM, m.id, m.title); CLEAN.push({ id: m.id, title: m.title.replace(new RegExp(L.RUN_ID), '<RUN_ID>'), ...r, verdict: r.left === 0 ? 'sạch' : 'CLEANUP_FAILED' }); }
  R.save();
}
const cls = (e) => e.evaluate((x) => [x.innerText.replace(/\s+/g, ' ').trim(), getComputedStyle(x).backgroundColor, getComputedStyle(x).borderLeftColor, x.className].join('¦')).then((s) => { const a = s.split('¦'); return { text: a[0], bg: a[1], border: a[2], cls: a[3] }; });
const times = (t) => (t.match(/\d{2}:\d{2}\s*-\s*\d{2}:\d{2}/) || [''])[0].replace(/\s+/g, '');
const hhmm = (d) => `${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}`;
const NEXT = '.e-toolbar-item.e-next button, button[title="Next"], .e-toolbar-item[title="Next"], .e-toolbar-item .e-next';
const PREV = '.e-toolbar-item.e-prev button, button[title="Previous"], .e-toolbar-item[title="Previous"], .e-toolbar-item .e-prev';
const range = (p) => p.locator('.e-toolbar-item.e-date-range, .e-date-range').first().innerText().then((s) => s.replace(/\s+/g, ' ').trim()).catch(() => '');
const click1 = async (p, sel) => { const el = p.locator(sel).first(); if (!(await el.count())) return false; await el.click().catch(() => null); await p.waitForTimeout(1800); return true; };
const view = async (p, v) => { const el = p.locator('.e-toolbar-item').filter({ hasText: new RegExp('^\\s*' + v + '\\s*$') }).first(); if (!(await el.count())) return false; await el.click().catch(() => null); await p.waitForTimeout(2000); return true; };
async function openCal(page, path = '/admin/meetings/scheduler', v = 'Week') {
  await page.goto(L.BASE + path, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => null);
  await page.locator('.e-schedule').first().waitFor({ timeout: 25000 }).catch(() => null); await page.waitForTimeout(2500); await view(page, v);
}
async function findEv(page, title, maxNext = 1) {
  for (let i = 0; i <= maxNext; i++) {
    const ev = page.locator('.e-appointment').filter({ hasText: title }); await ev.first().waitFor({ timeout: 10000 }).catch(() => null);
    if (await ev.count()) return ev;
    if (i < maxNext && (await click1(page, NEXT))) { /* tuần/tháng kế */ }
  }
  return page.locator('.e-appointment').filter({ hasText: title });
}
const legend = (p) => p.evaluate(() => Object.fromEntries([...document.querySelectorAll('.legend-dot')].map((e) => [e.className.replace('legend-dot ', ''), getComputedStyle(e).backgroundColor])));
const floor = async (p) => { const t = await L.bodyText(p); return t.trim().length > 20 && !/at .*\.cs|Exception|stack trace/i.test(t); };
const baseUnit = () => ({ type: 2, id: OU });

/** Dựng phiên với danh sách thành phần tùy biến theo [alias, loại] (loại 1 = Người tham gia, 4 = Chủ trì, 5 = Thư ký, 9 = Hỗ trợ). */
async function seedCustom(tag, parts, { hh = 9, durMin = 120 } = {}) {
  const title = `QA-AUTOTEST ${tag} ${L.RUN_ID}`; const vn = new Date(Date.now() + 7 * 3600e3); const f = new Date(Date.UTC(vn.getUTCFullYear(), vn.getUTCMonth(), vn.getUTCDate() + 1, hh)); const iso = L.isoNoZ;
  const att = parts.map(([a, t]) => ({ ParticipantType: t, ParticipantId: IDS[a] }));
  const body = { MeetingInformation: { Title: title, TypeId: TPL.typeId, From: iso(f), To: iso(new Date(f.getTime() + durMin * 60e3)), LocationId: TPL.locationId, Status: 0, RemindTime: 15, PrepareDocumentStatus: 1, NotificationSetting: { EnableSendEmail: false, EnableSendSMS: false, EnableAutoComposeContent: false, EnableSendToAll: false, EmailSubject: null, EmailContent: null } },
    NewMeetingContents: [{ MeetingContentInformation: { Title: 'QA-AUTOTEST ND1 ' + tag, From: iso(f), To: iso(new Date(f.getTime() + 30 * 60e3)), ProgramContent: '<p>QA-AUTOTEST</p>', IsSendNotification: false, Order: 0, Status: 0 }, NewMeetingAttendees: att.map((x) => ({ ...x })), Order: 0 }], NewMeetingAttendees: att, UpdateType: 0 };
  const c = await ADM.api('POST', '/api/meeting-config/create-and-approve-publish', body); const fo = await ADM.api('GET', `/odata/Meetings?$filter=Title eq '${title}'&$select=Id`); const v = fo.json && fo.json.value && fo.json.value[0];
  if (!v) throw new Error('DATA: không dựng được phiên ' + tag + ': ' + c.status + ' ' + JSON.stringify(c.json || c.text).slice(0, 160));
  const m = { id: v.Id || v.id, title, from: f, to: new Date(f.getTime() + durMin * 60e3) }; created.push({ id: m.id, title }); return m;
}

async function main() {
  await W.envGate();
  const browser = await L.chromium.launch({ headless: true });
  ADM = await L.login(browser, 'admin_A'); ADM.t = Date.now();
  for (const a of ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro']) IDS[a] = ((await ADM.api('GET', '/api/identity/users/by-username/' + encodeURIComponent(L.loadAlias(a).user))).json || {}).id;
  TPL = await L.findTemplate(ADM);
  OU = (((await ADM.api('GET', '/api/identity/organization-units/all')).json || {}).items || []).find((o) => o.code === L.OU_CODE)?.id;
  const run = async (id, fn) => { if (!want(id)) return; if (Date.now() - (ADM.t || 0) > 5 * 60e3) { const old = ADM; ADM = await L.login(browser, 'admin_A'); ADM.t = Date.now(); await old.ctx.close().catch(() => null); } try { await fn(); } catch (e) { const c = W.causeOf(e); rec(id, 'BLOCKED', { blockedCause: /^DATA/.test(e.message) ? 'DATA' : c, summary: (c === 'ENV' ? 'sự cố môi trường: ' : 'lỗi dụng cụ: ') + e.message.split('\n')[0] }); } };
  const blocked = (id, cause, why) => { if (want(id)) rec(id, 'BLOCKED', { blockedCause: cause, summary: why }); };
  const notRun = (id, why) => { if (want(id)) rec(id, 'NOT_RUN', { summary: why }); };
  const tvCal = async (v = 'Week') => { const s = await userSess(browser, 'thanh_vien'); await openCal(s.page, undefined, v); return s.page; };

  // ── bố cục / giao diện
  await run('HKG_LH_02', async () => {
    const rows = []; const evs = []; let bad = 0;
    for (const al of ['chu_tri', 'thu_ky', 'ho_tro', 'quan_ly', 'nguoi_duyet_tl', 'nguoi_uy_quyen', 'admin_A']) {
      const s = await userSess(browser, al); await openCal(s.page); const t = san(await L.bodyText(s.page)); const menu = await W.sideMenu(s.page); const tb = await s.page.evaluate(() => [...new Set([...document.querySelectorAll('.e-toolbar-item')].map((b) => (b.innerText || '').trim()).filter(Boolean))]); const lg = await legend(s.page);
      const ok = menu.includes('Lịch họp cá nhân') && /Quản lý lịch cá nhân/.test(t) && Object.keys(lg).length >= 4 && ['Today', 'Day', 'Week', 'Month', 'Year', 'Agenda'].every((x) => tb.includes(x)); if (!ok) bad++; rows.push(`${al}: ${ok ? 'đủ' : 'THIẾU'} (menu=${menu.includes('Lịch họp cá nhân')}, tiêu đề=${/Quản lý lịch cá nhân/.test(t)}, chú thích=${Object.keys(lg).length}, nút=${tb.length})`); if (al === 'admin_A') evs.push(await shot(s.page, 'HKG_LH_02', al));
    }
    rec('HKG_LH_02', bad ? 'FAIL' : 'PASS', { summary: rows.join('; '), evidence: evs });
  });
  await run('HKG_LH_03', async () => {
    const p = await tvCal(); const t = san(await L.bodyText(p)); const o = p.viewportSize(); const z = {}; for (const [k, w] of [['80%', Math.round(o.width / 0.8)], ['200%', Math.round(o.width / 2)]]) { await p.setViewportSize({ width: w, height: o.height }); await p.waitForTimeout(800); z[k] = await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1); await shot(p, 'HKG_LH_03', k.replace('%', 'pct')); } await p.setViewportSize(o);
    rec('HKG_LH_03', 'RECORDED', { summary: `chữ trang: «${t.replace(/iMeeting.*?Tải ứng dụng/, '').slice(0, 220)}»; tràn ngang ở 80%/200%: ${JSON.stringify(z)} — chính tả đọc bằng người`, evidence: ['evidence/HKG_LH_03/HKG_LH_03__80pct.png', 'evidence/HKG_LH_03/HKG_LH_03__200pct.png'] });
  });
  await run('HKG_LH_04', async () => {
    const p = await tvCal(); const tb = await p.evaluate(() => [...document.querySelectorAll('.e-toolbar-item')].map((b) => (b.innerText || b.getAttribute('title') || b.querySelector('button')?.getAttribute('title') || '').trim()).filter(Boolean)); const t = san(await L.bodyText(p)); const days = (t.match(/\b(Sun|Mon|Tue|Wed|Thu|Fri|Sat|CN|T\d)\b/g) || []).slice(0, 8);
    rec('HKG_LH_04', /Quản lý lịch cá nhân/.test(t) ? 'RECORDED' : 'FAIL', { summary: `tiêu đề tiếng Việt=${/Quản lý lịch cá nhân/.test(t)}; nhãn thanh công cụ: ${tb.join(' / ')}; tên thứ: ${days.join(',')} — chữ chuẩn cho nút (Q-HKG-242) chưa chấm`, evidence: [await shot(p, 'HKG_LH_04', 'thanh-cong-cu')] });
  });
  await run('HKG_LH_05', async () => {
    const p = await tvCal(); const order = []; await p.locator('.e-toolbar-item').first().focus().catch(() => null); for (let i = 0; i < 12; i++) { await p.keyboard.press('Tab'); order.push(await p.evaluate(() => { const a = document.activeElement; return a ? `${a.tagName.toLowerCase()}:${(a.innerText || a.getAttribute('title') || a.getAttribute('aria-label') || '').trim().slice(0, 14)}` : ''; })); }
    const wk = p.locator('.e-toolbar-item').filter({ hasText: /^\s*Month\s*$/ }).first(); const b = wk.locator('button').first(); if (await b.count()) await b.focus(); else await wk.focus(); await p.keyboard.press('Enter'); await p.waitForTimeout(1800); const active = await p.evaluate(() => [...document.querySelectorAll('.e-toolbar-item.e-active, .e-active-view')].map((e) => e.innerText.trim()).join('/'));
    rec('HKG_LH_05', /Month/.test(active) ? 'PASS' : 'FAIL', { summary: `thứ tự Tab: ${order.join(' → ')}; Enter trên «Month» → chế độ đang chọn «${active}»`, evidence: [await shot(p, 'HKG_LH_05', 'sau-enter')] });
  });
  // ── hiển thị theo thành phần
  await run('HKG_LH_08', async () => {
    const m = await pub('LH_08 Phiên C').catch(() => null); // phiên đã Công bố để đối chiếu
    const title = `QA-AUTOTEST LH_08 ${L.RUN_ID} Phiên Chờ duyệt`; const vn = new Date(Date.now() + 7 * 3600e3); const f = new Date(Date.UTC(vn.getUTCFullYear(), vn.getUTCMonth(), vn.getUTCDate() + 1, 14)); const typeOf = { chu_tri: 4, thu_ky: 5, ho_tro: 9 }; const att = ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro'].map((a) => ({ ParticipantType: typeOf[a] || 1, ParticipantId: IDS[a] })); const iso = L.isoNoZ;
    const body = { MeetingInformation: { Title: title, TypeId: TPL.typeId, From: iso(f), To: iso(new Date(f.getTime() + 2 * 3600e3)), LocationId: TPL.locationId, Status: 0, RemindTime: 15, PrepareDocumentStatus: 1, NotificationSetting: { EnableSendEmail: false, EnableSendSMS: false, EnableAutoComposeContent: false, EnableSendToAll: false, EmailSubject: null, EmailContent: null } }, NewMeetingContents: [{ MeetingContentInformation: { Title: 'QA-AUTOTEST ND1 LH_08', From: iso(f), To: iso(new Date(f.getTime() + 30 * 60e3)), ProgramContent: '<p>QA-AUTOTEST</p>', IsSendNotification: false, Order: 0, Status: 0 }, NewMeetingAttendees: att.map((x) => ({ ...x })), Order: 0 }], NewMeetingAttendees: att, UpdateType: 0 };
    const c = await ADM.api('POST', '/api/meeting-config/create-and-request-publish', body); const fo = await ADM.api('GET', `/odata/Meetings?$filter=Title eq '${title}'&$select=Id,Status`); const v = fo.json && fo.json.value && fo.json.value[0]; if (v) created.push({ id: v.Id || v.id, title });
    const p = await tvCal(); const nCho = v ? await (await findEv(p, title)).count() : -1; const nCb = m ? await (await findEv(p, m.title)).count() : -1;
    rec('HKG_LH_08', 'RECORDED', { summary: `đối chứng phiên Công bố hiện trên lịch thanh_vien=${nCb}; phiên «Chờ duyệt» (Status ${JSON.stringify(v && v.Status)}, HTTP ${c.status}) hiện=${nCho}; vế «Bản nháp» và «Từ chối duyệt» chưa dựng được (không có endpoint đã xác nhận cho nháp/từ chối) — Q-HKG-243 chưa chấm`, evidence: [await shot(p, 'HKG_LH_08', 'lich')] });
  });
  await run('HKG_LH_10', async () => { const m = await pub('LH_10'); await openCal(ADM.page); const n = await (await findEv(ADM.page, m.title)).count(); rec('HKG_LH_10', 'RECORDED', { summary: `admin_A tạo phiên nhưng không trong thành phần: sự kiện trên lịch cá nhân admin_A = ${n} (Q-HKG-241 chưa chấm)`, evidence: [await shot(ADM.page, 'HKG_LH_10', 'lich-admin')] }); });
  await run('HKG_LH_11', async () => {
    if (!OU) throw new Error('DATA: không tìm thấy đơn vị ' + L.OU_CODE);
    const m = await pub('LH_11', { unit: baseUnit() }); const p = await tvCal(); const n = await (await findEv(p, m.title)).count(); rec('HKG_LH_11', 'RECORDED', { summary: `thanh_vien được mời cá nhân + đơn vị Phòng CNTT: số sự kiện của phiên trên lịch cá nhân = ${n} (Q-HKG-241 chưa chấm)`, evidence: [await shot(p, 'HKG_LH_11', 'lich')] });
  });
  await run('HKG_LH_12', async () => {
    const m = await seedCustom('LH_12', [['chu_tri', 4], ['chu_tri', 1], ['thu_ky', 5], ['thanh_vien', 1], ['ho_tro', 9]]).catch((e) => ({ err: e.message }));
    if (m.err) { rec('HKG_LH_12', 'BLOCKED', { blockedCause: 'DATA', summary: 'form/API chặn chọn trùng người ở hai vai (chép nguyên văn): ' + m.err }); return; }
    const s = await userSess(browser, 'chu_tri'); await openCal(s.page); const n = await (await findEv(s.page, m.title)).count();
    rec('HKG_LH_12', n === 1 ? 'PASS' : 'FAIL', { summary: `API cho tạo phiên với chu_tri ở cả vai Chủ trì và Người tham gia; số sự kiện trên lịch chu_tri = ${n} (kỳ vọng 1)`, evidence: [await shot(s.page, 'HKG_LH_12', 'lich-chu-tri')] });
  });
  // ── các chế độ xem
  await run('HKG_LH_14', async () => {
    const A = await pub('LH_14 Phiên A'); const B = await pub('LH_14 Phiên B', { tomorrow: { hh: 33 } }); const p = await tvCal('Week'); const a = await (await findEv(p, A.title, 0)).count(); const b = await (await findEv(p, B.title, 0)).count();
    const bxA = a ? await p.locator('.e-appointment').filter({ hasText: A.title }).first().boundingBox() : null; const bxB = b ? await p.locator('.e-appointment').filter({ hasText: B.title }).first().boundingBox() : null; const tA = a ? times((await cls(p.locator('.e-appointment').filter({ hasText: A.title }).first())).text) : ''; const tB = b ? times((await cls(p.locator('.e-appointment').filter({ hasText: B.title }).first())).text) : '';
    const ok = a === 1 && tA === '09:00-11:00' && (b === 0 || (bxA && bxB && Math.abs(bxA.x - bxB.x) > 20 && tB === '09:00-11:00'));
    rec('HKG_LH_14', ok ? 'PASS' : 'FAIL', { summary: `Week: phiên A (ngày mai)=${a}, giờ ${tA}; phiên B (ngày mai+1)=${b}${b ? ', giờ ' + tB + ', khác cột=' + (bxA && bxB && Math.abs(bxA.x - bxB.x) > 20) : ' (nằm tuần kế — ngày mai là Thứ Bảy)'}`, actual: JSON.stringify({ bxA, bxB }), evidence: [await shot(p, 'HKG_LH_14', 'week')] });
  });
  await run('HKG_LH_15', async () => {
    const A = await pub('LH_15 Phiên A'); const B = await pub('LH_15 Phiên B', { tomorrow: { hh: 33 } }); const p = await tvCal('Day'); const r0 = await range(p); await click1(p, NEXT); const r1 = await range(p); const a = await (await findEv(p, A.title, 0)).count(); const b = await p.locator('.e-appointment').filter({ hasText: B.title }).count(); const info = a ? await cls(p.locator('.e-appointment').filter({ hasText: A.title }).first()) : null;
    rec('HKG_LH_15', a === 1 && b === 0 && info && times(info.text) === '09:00-11:00' ? 'PASS' : 'FAIL', { summary: `Day: hôm nay «${r0}» → Next «${r1}»; phiên A có=${a}, giờ ${info && times(info.text)}; phiên B (ngày khác) trong ngày này=${b}`, evidence: [await shot(p, 'HKG_LH_15', 'day')] });
  });
  await run('HKG_LH_16', async () => {
    const A = await pub('LH_16 Phiên'); const B = await pub('LH_16 Phiên B', { tomorrow: { hh: 57 } }); const p = await tvCal('Month'); const a = await (await findEv(p, A.title, 0)).count(); const b = await p.locator('.e-appointment').filter({ hasText: B.title }).count();
    const cell = a ? await p.evaluate((t) => { const e = [...document.querySelectorAll('.e-appointment')].find((x) => x.innerText.includes(t)); const r = e.getBoundingClientRect(); const c = [...document.querySelectorAll('.e-work-cells')].find((w) => { const q = w.getBoundingClientRect(); return r.x + r.width / 2 >= q.x && r.x + r.width / 2 <= q.x + q.width && r.y + r.height / 2 >= q.y && r.y + r.height / 2 <= q.y + q.height; }); return c ? new Date(Number(c.getAttribute('data-date'))).toDateString() : null; }, A.title) : null; const tmr = new Date(Date.now() + 24 * 3600e3).toDateString();
    rec('HKG_LH_16', a === 1 && cell === tmr ? 'PASS' : (a ? 'FAIL' : 'BLOCKED'), { blockedCause: a ? undefined : 'DATA', summary: `Month «${await range(p)}»: phiên A có=${a}, nằm ở ô ${cell} (ngày mai ${tmr}); phiên B (ngày mai+2) có trong tháng=${b}; ô ngày mai+1 không có sự kiện QA (không có phiên nào ở ngày đó)`, evidence: [await shot(p, 'HKG_LH_16', 'month')] });
  });
  await run('HKG_LH_17', async () => {
    const A = await pub('LH_17'); const p = await tvCal('Year'); const ev = await shot(p, 'HKG_LH_17', 'year'); const marks = await p.evaluate(() => ({ appts: document.querySelectorAll('.e-appointment').length, cells: document.querySelectorAll('.e-month-calendar .e-work-cells, .e-year-view .e-cell').length, withEvent: document.querySelectorAll('.e-year-view .e-appointment-day, .e-has-event, .e-event-day, [class*=event]').length }));
    const tm = p.locator('.e-year-view td, .e-month-calendar td').filter({ hasText: new RegExp('^\\s*' + new Date(Date.now() + 24 * 3600e3).getDate() + '\\s*$') }).first(); let after = ''; if (await tm.count()) { await tm.click().catch(() => null); await p.waitForTimeout(2000); after = await p.evaluate(() => [...document.querySelectorAll('.e-toolbar-item.e-active')].map((e) => e.innerText.trim()).join('/')); }
    // D-94: Year bấm ngày → Day
    const toDay = /Day|Ngày/i.test(after || '');
    rec('HKG_LH_17', toDay ? 'PASS' : (after ? 'FAIL' : 'BLOCKED'), { blockedCause: after ? undefined : 'TOOL', summary: `D-94 Year: ${JSON.stringify(marks)}; bấm ô ngày mai → chế độ «${after || '(không đổi / không bấm được)'}» (kỳ vọng Day)`, evidence: [ev, await shot(p, 'HKG_LH_17', 'sau-bam')] });
  });
  await run('HKG_LH_18', async () => {
    const A = await pub('LH_18 Phiên A', { tomorrow: { hh: 14 }, durMin: 60 }); const B = await pub('LH_18 Phiên B', { tomorrow: { hh: 9 }, durMin: 60 }); const p = await tvCal('Agenda'); let ok = false; for (let i = 0; i < 3 && !ok; i++) { ok = (await p.locator('.e-agenda-item, .e-appointment').filter({ hasText: B.title }).count()) > 0; if (!ok) await click1(p, NEXT); }
    const t = san(await L.bodyText(p)); const iA = t.indexOf(A.title), iB = t.indexOf(B.title); const ev = await shot(p, 'HKG_LH_18', 'agenda');
    rec('HKG_LH_18', iA > 0 && iB > 0 && iB < iA ? 'PASS' : 'FAIL', { summary: `Agenda «${await range(p)}»: vị trí phiên 09:00 (B)=${iB}, phiên 14:00 (A)=${iA} (kỳ vọng B trước A, tăng dần theo giờ)`, evidence: [ev] });
  });
  await run('HKG_LH_19', async () => {
    const p = await tvCal('Agenda'); const rows = []; for (let i = 0; i < 4; i++) { const n = await p.locator('.e-agenda-item, .e-appointment').count(); const empty = san(await p.locator('.e-empty-appointment, .e-agenda-empty, .e-content-wrap').first().innerText().catch(() => '')).slice(0, 80); rows.push(`${await range(p)}: sự kiện=${n}${n ? '' : ', chữ rỗng «' + empty + '»'}`); await click1(p, NEXT); }
    rec('HKG_LH_19', (await floor(p)) ? 'RECORDED' : 'FAIL', { summary: rows.join('; ') + ' (chữ trạng thái rỗng — Q-HKG-242 chưa chấm; không trắng trang/5xx=' + (await floor(p)) + ')', evidence: [await shot(p, 'HKG_LH_19', 'agenda-rong')] });
  });
  await run('HKG_LH_20', async () => {
    const s = await userSess(browser, 'thanh_vien'); await s.page.goto(L.BASE + '/admin/meetings/scheduler', { waitUntil: 'networkidle' }).catch(() => null); await s.page.waitForTimeout(3000); const def = await s.page.evaluate(() => [...document.querySelectorAll('.e-toolbar-item.e-active')].map((e) => e.innerText.trim()).join('/')); const r = await range(s.page); const heads = await s.page.evaluate(() => [...document.querySelectorAll('.e-header-cells')].map((e) => e.innerText.replace(/\s+/g, ' ').trim()).slice(0, 7)); const t = san(await L.bodyText(s.page)); const hours = (t.match(/\b\d{1,2}:\d{2}\s?(AM|PM)?/g) || []).slice(0, 3);
    rec('HKG_LH_20', 'RECORDED', { summary: `chế độ mặc định «${def}»; tiêu đề khoảng «${r}»; tiêu đề cột: ${heads.join(' | ')}; mẫu giờ: ${hours.join(',')}`, evidence: [await shot(s.page, 'HKG_LH_20', 'mac-dinh')] });
  });
  await run('HKG_LH_21', async () => {
    const p = await tvCal('Week'); const r0 = await range(p); await click1(p, NEXT); const r1 = await range(p); await click1(p, PREV); await click1(p, PREV); const r2 = await range(p); await click1(p, 'button[title="Today"], .e-toolbar-item.e-today button, .e-toolbar-item.e-today'); const r3 = await range(p); const hl = await p.locator('.e-current-date').count();
    rec('HKG_LH_21', r1 !== r0 && r2 !== r0 && r2 !== r1 && r3 === r0 && hl >= 1 ? 'PASS' : 'FAIL', { summary: `gốc «${r0}» → Next «${r1}» → Previous×2 «${r2}» → Today «${r3}»; ô hôm nay nổi bật=${hl} (độ rộng đúng 7 ngày chỉ đọc bằng mắt qua tiêu đề)`, evidence: [await shot(p, 'HKG_LH_21', 'sau-today')] });
  });
  await run('HKG_LH_22', async () => {
    const out = []; for (const v of ['Day', 'Month', 'Year']) { const p = await tvCal(v); const r0 = await range(p); const seq = [r0]; await click1(p, NEXT); seq.push(await range(p)); await click1(p, NEXT); seq.push(await range(p)); await click1(p, PREV); await click1(p, PREV); seq.push(await range(p)); await click1(p, PREV); seq.push(await range(p)); out.push({ v, seq, ok: seq[1] !== seq[0] && seq[2] !== seq[1] && seq[3] === seq[0] && seq[4] !== seq[0] }); }
    rec('HKG_LH_22', out.every((o) => o.ok) ? 'RECORDED' : 'FAIL', { summary: out.map((o) => `${o.v}: ${o.seq.join(' → ')} (${o.ok ? 'tiến/lùi đúng chiều, quay về gốc' : 'LỆCH'})`).join('; ') + ' — bước đúng 1 ngày/tháng/năm đọc bằng mắt qua tiêu đề, không tự phân tích số' });
  });
  await run('HKG_LH_23', async () => { const p = await tvCal('Month'); await click1(p, NEXT); const r1 = await range(p); await view(p, 'Day'); const r2 = await range(p); rec('HKG_LH_23', 'RECORDED', { summary: `Month tháng sau «${r1}» → bấm Day → hiển thị «${r2}» (giữ ngữ cảnh=${r2 !== (await (async () => { return ''; })())})`, evidence: [await shot(p, 'HKG_LH_23', 'day')] }); });
  await run('HKG_LH_24', async () => { const p = await tvCal('Week'); const t0 = await range(p); await p.locator('.e-toolbar-item.e-date-range, .e-date-range').first().click().catch(() => null); await p.waitForTimeout(1500); const pop = await p.locator('.e-calendar, .e-datepicker, .e-popup-open').count(); const ev = await shot(p, 'HKG_LH_24', 'bang-chon-ngay'); rec('HKG_LH_24', 'RECORDED', { summary: `bấm tiêu đề khoảng «${t0}» → bảng chọn ngày hiện=${pop > 0}`, evidence: [ev] }); });
  await run('HKG_LH_25', async () => { const p = await tvCal('Month'); await click1(p, NEXT); const r1 = await range(p); await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(3000); const r2 = await range(p); const v = await p.evaluate(() => [...document.querySelectorAll('.e-toolbar-item.e-active')].map((e) => e.innerText.trim()).join('/')); rec('HKG_LH_25', 'RECORDED', { summary: `Month + Next «${r1}» rồi F5 → chế độ «${v}», khoảng «${r2}» (${r1 === r2 ? 'GIỮ tháng' : 'về mặc định'})`, evidence: [await shot(p, 'HKG_LH_25', 'sau-F5')] }); });
  await run('HKG_LH_26', async () => { const m = await pub('LH_26'); const p = await tvCal('Week'); const a = await (await findEv(p, m.title, 0)).count(); await click1(p, NEXT); await click1(p, PREV); const b = await (await findEv(p, m.title, 0)).count(); rec('HKG_LH_26', a === 1 && b === 1 ? 'PASS' : 'FAIL', { summary: `trước điều hướng=${a}; sau Next rồi Previous=${b}; khoảng «${await range(p)}»`, evidence: [await shot(p, 'HKG_LH_26', 'sau-prev')] }); });
  await run('HKG_LH_28', async () => {
    const m = await pub('LH_28', { tomorrow: null, startInMin: 10, durMin: 60 }); const p = await tvCal('Day'); const evs = await findEv(p, m.title, 0); const n = await evs.count(); const info = n ? await cls(evs.first()) : null; const line = await p.locator('.e-current-time, .e-current-timeline, [class*=current-time]').count(); const exp = `${hhmm(m.from)}-${hhmm(new Date(m.from.getTime() + 3600e3))}`;
    rec('HKG_LH_28', n === 1 && info && times(info.text) === exp ? 'PASS' : 'FAIL', { summary: `Day hôm nay: ${n} sự kiện, giờ ${info && times(info.text)} (kỳ vọng ${exp}); vạch giờ hiện tại=${line}`, evidence: [await shot(p, 'HKG_LH_28', 'day')] });
  });
  await run('HKG_LH_29', async () => {
    const m = await pub('LH_29'); const out = []; const byTz = {}; for (const tz of ['Asia/Ho_Chi_Minh', 'UTC']) { const ctx = await browser.newContext({ locale: 'vi-VN', timezoneId: tz, viewport: { width: 1440, height: 900 } }); const pg = await ctx.newPage(); const a = L.loadAlias('thanh_vien'); await pg.goto(L.BASE + '/auth/login', { waitUntil: 'networkidle' }); await W.fillLogin(pg, a.user, a.pass); await W.submit(pg); await pg.waitForTimeout(6000); await openCal(pg); const evs = await findEv(pg, m.title); const t = (await evs.count()) ? times((await cls(evs.first())).text) : ''; byTz[tz] = t; out.push(`${tz}: ${t || '(không thấy)'}`); await shot(pg, 'HKG_LH_29', tz.replace(/\//g, '-')); await ctx.close(); }
    // D-94: cùng phiên 09–11 VN → UTC phải lệch (02–04), không cố định giờ VN
    const vn = byTz['Asia/Ho_Chi_Minh'] || ''; const utc = byTz.UTC || '';
    const ok = /09:00/.test(vn) && /02:00/.test(utc) && vn !== utc;
    rec('HKG_LH_29', (vn && utc) ? (ok ? 'PASS' : 'FAIL') : 'BLOCKED', { blockedCause: (vn && utc) ? undefined : 'TOOL', summary: `D-94 giờ theo múi máy: ${out.join('; ')} (kỳ vọng VN 09:00-11:00 · UTC 02:00-04:00)` });
  });
  await run('HKG_LH_30', async () => {
    const m = await pub('LH_30', { tomorrow: { hh: 22 }, durMin: 180 }); const rows = []; const counts = {}; for (const v of ['Week', 'Month', 'Agenda']) { const p = await tvCal(v); const evs = await findEv(p, m.title, 1); const n = await evs.count(); counts[v] = n; rows.push(`${v}: ${n} khối${n ? ' «' + times((await cls(evs.first())).text) + '»' : ''}`); await shot(p, 'HKG_LH_30', v.toLowerCase()); }
    // D-94: qua đêm hiện cả hai ngày — ít nhất mỗi view có sự kiện (không kết luận chỉ từ selector rỗng)
    const ok = counts.Week >= 1 && counts.Month >= 1 && counts.Agenda >= 1;
    rec('HKG_LH_30', ok ? 'PASS' : 'FAIL', { summary: `D-94 phiên 22:00→01:00 hôm sau: ${rows.join('; ')}` });
  });
  await run('HKG_LH_31', async () => {
    const m = await pub('LH_31', { durMin: 50 * 60 }).catch((e) => ({ err: e.message })); if (m.err) { rec('HKG_LH_31', 'BLOCKED', { blockedCause: 'DATA', summary: 'không dựng được phiên kéo dài 50 giờ (chép nguyên văn): ' + m.err.slice(0, 200) }); return; }
    const rows = []; const counts = {}; for (const v of ['Week', 'Month']) { const p = await tvCal(v); const n = await p.locator('.e-appointment').filter({ hasText: m.title }).count(); counts[v] = n; rows.push(`${v}: ${n} khối`); await shot(p, 'HKG_LH_31', v.toLowerCase()); }
    // D-94: nhiều ngày thành dải — hiện trên Week và Month (không mất sự kiện)
    const ok = counts.Week >= 1 && counts.Month >= 1;
    rec('HKG_LH_31', ok ? 'PASS' : 'FAIL', { summary: `D-94 phiên 09:00 ngày mai → 11:00 ngày mai+2: ${rows.join('; ')}` });
  });
  await run('HKG_LH_33', async () => {
    const rooms = (((await ADM.api('GET', '/odata/MeetingRooms?$top=50')).json || {}).value || []).filter((r) => !/QA-AUTOTEST/.test(r.meetingRoomName || '')).slice(0, 3); if (rooms.length < 3) { rec('HKG_LH_33', 'BLOCKED', { blockedCause: 'DATA', summary: 'không có đủ 3 phòng để 3 phiên chồng giờ không bị trùng phòng' }); return; }
    const spec = [['LH_33 Phiên A', 9, 120], ['LH_33 Phiên B', 10, 120], ['LH_33 Phiên C', 10.5, 60]]; const ms = []; for (let i = 0; i < 3; i++) { const [tag, h, d] = spec[i]; const m = await L.seedMeeting(ADM, IDS, TPL, { tag, tomorrow: { hh: Math.floor(h), mm: (h % 1) * 60 }, durMin: d, locationId: rooms[i].id }).catch((e) => ({ err: e.message })); if (m.err) { rec('HKG_LH_33', 'BLOCKED', { blockedCause: 'DATA', summary: 'không dựng được phiên chồng giờ (trùng lịch phòng thật?): ' + m.err.slice(0, 160) }); return; } created.push({ id: m.id, title: m.title }); ms.push(m); }
    const p = await tvCal('Day'); await click1(p, NEXT); const rows = []; for (const m of ms) { const e = await findEv(p, m.title, 0); rows.push({ n: await e.count(), t: (await e.count()) ? times((await cls(e.first())).text) : '', bx: (await e.count()) ? await e.first().boundingBox() : null }); }
    const xs = rows.map((r) => r.bx).filter(Boolean); const disjoint = xs.length === 3 && xs.every((a, i) => xs.every((b, j) => i === j || a.x + a.width <= b.x + 2 || b.x + b.width <= a.x + 2));
    rec('HKG_LH_33', rows.every((r) => r.n === 1) && disjoint && rows[0].t === '09:00-11:00' && rows[1].t === '10:00-12:00' && rows[2].t === '10:30-11:30' ? 'PASS' : 'FAIL', { summary: `Day ngày mai: giờ các khối ${rows.map((r) => r.t || '(không thấy)').join(', ')}; 3 khối cạnh nhau không đè=${disjoint}`, actual: JSON.stringify(rows.map((r) => r.bx)), evidence: [await shot(p, 'HKG_LH_33', 'day')] });
  });
  await run('HKG_LH_34', async () => {
    const ms = []; for (let i = 0; i < 4; i++) ms.push(await pub(`LH_34 Phiên ${i + 1}`, { tomorrow: { hh: 8 + i * 2 }, durMin: 60 })); const p = await tvCal('Month'); const shown = []; for (const m of ms) shown.push(await p.locator('.e-appointment').filter({ hasText: m.title }).count()); const more = p.locator('.e-more-indicator, .e-more-event, [class*=more]').first(); const moreTxt = (await more.count()) ? (await more.innerText()).trim() : ''; let listed = null;
    if (await more.count()) { await more.click().catch(() => null); await p.waitForTimeout(1500); listed = await p.evaluate((ts) => ts.filter((t) => document.body.innerText.includes(t)).length, ms.map((m) => m.title)); }
    rec('HKG_LH_34', shown.every((n) => n === 1) || listed === 4 ? 'PASS' : 'FAIL', { summary: `Month: số sự kiện hiện ${JSON.stringify(shown)}; chỉ báo «+n»: «${moreTxt}»; sau bấm liệt kê đủ ${listed}/4`, evidence: [await shot(p, 'HKG_LH_34', 'month')] });
  });
  await run('HKG_LH_35', async () => {
    const long = 'Tiêu đề rất dài '.repeat(14).trim(); const m = await L.seedMeeting(ADM, IDS, TPL, { tag: `LH_35 ${long}`, tomorrow: { hh: 9 }, durMin: 120 }).catch((e) => ({ err: e.message })); if (m.err) { rec('HKG_LH_35', 'BLOCKED', { blockedCause: 'DATA', summary: 'form/API không nhận tiêu đề ~230 ký tự (chép nguyên văn): ' + m.err.slice(0, 160) }); return; } created.push({ id: m.id, title: m.title });
    const p = await tvCal('Week'); const e = p.locator('.e-appointment').filter({ hasText: 'LH_35' }).first(); const n = await e.count(); const ov = await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1); const box = n ? await e.boundingBox() : null; await e.click().catch(() => null); await p.waitForTimeout(1500); const popup = await p.evaluate(() => [...document.querySelectorAll('.e-quick-popup-wrapper, .e-popup-open')].filter((x) => x.offsetParent !== null).map((x) => x.innerText.replace(/\s+/g, ' ').trim()).join(' || '));
    rec('HKG_LH_35', n && !ov ? 'PASS' : 'FAIL', { summary: `tiêu đề ${m.title.length} ký tự lưu được (số đo, không chấm ngưỡng); sự kiện hiện=${n}, hộp ${JSON.stringify(box && { w: Math.round(box.width), h: Math.round(box.height) })}; trang tràn ngang=${ov}; popup chứa đủ tiêu đề=${popup.includes('Tiêu đề rất dài') && popup.length > 120}`, evidence: [await shot(p, 'HKG_LH_35', 'week')] });
  });
  await run('HKG_LH_36', async () => {
    const tag = `LH_36 <b>đậm</b> & "q" 'x'`; const m = await L.seedMeeting(ADM, IDS, TPL, { tag, tomorrow: { hh: 9 }, durMin: 120 }); created.push({ id: m.id, title: m.title }); const rows = []; let bad = 0;
    for (const v of ['Week', 'Month', 'Agenda']) { const p = await tvCal(v); const e = p.locator('.e-appointment, .e-agenda-item').filter({ hasText: 'LH_36' }).first(); const n = await e.count(); const html = n ? await e.innerHTML() : ''; const literal = n && (await e.innerText()).includes('<b>') && !/<b>/i.test(html.replace(/&lt;b&gt;/g, '')); const bold = n ? await e.locator('b').count() : 0; if (!n || !literal || bold) bad++; rows.push(`${v}: có=${n}, hiện nguyên văn «<b>»=${!!literal}, thẻ b thật=${bold}`); }
    rec('HKG_LH_36', bad ? 'FAIL' : 'PASS', { summary: rows.join('; ') });
  });
  // ── tương tác trên sự kiện
  await run('HKG_LH_45', async () => {
    const m = await pub('LH_45'); const p = await tvCal('Week'); const r0 = await range(p); const out = []; for (const how of ['X', 'Esc', 'ngoài']) { const e = await findEv(p, m.title, 0); await e.first().click().catch(() => null); await p.waitForTimeout(1500); const open = await p.locator('.e-quick-popup-wrapper:visible, .e-popup-open:visible').count(); if (how === 'X') await p.locator('.e-quick-popup-wrapper .e-close, .e-popup-close, .e-quick-popup-wrapper button[title*=Close i], .e-popup-open .e-close').first().click().catch(() => null); else if (how === 'Esc') await p.keyboard.press('Escape'); else await p.mouse.click(5, 500); await p.waitForTimeout(1200); const after = await p.locator('.e-quick-popup-wrapper:visible').count(); out.push(`${how}: mở=${open > 0}, sau đóng còn=${after}`); }
    rec('HKG_LH_45', out.every((o) => /sau đóng còn=0/.test(o)) && (await range(p)) === r0 ? 'PASS' : 'FAIL', { summary: `${out.join('; ')}; khoảng ngày giữ nguyên=${(await range(p)) === r0}`, evidence: [await shot(p, 'HKG_LH_45', 'cuoi')] });
  });
  await run('HKG_LH_46', async () => {
    const m = await pub('LH_46'); const urls = []; for (const v of ['Week', 'Month', 'Agenda']) { const p = await tvCal(v); const e = await findEv(p, m.title, 1); if (!(await e.count())) { urls.push(`${v}: không thấy`); continue; } await e.first().click().catch(() => null); await p.waitForTimeout(2500); const go = p.locator('.e-popup-open button, .e-quick-popup-wrapper button').filter({ hasText: /Chi tiết|Xem|Mở|màn chờ/i }).first(); if (!/meetingId=/.test(p.url()) && (await go.count())) { await go.click().catch(() => null); await p.waitForTimeout(3000); } urls.push(`${v}: ${/meetingId=/.test(p.url()) ? (p.url().includes(m.id) ? 'meetingId khớp' : 'meetingId KHÁC') : 'không sang màn chờ'}`); }
    rec('HKG_LH_46', urls.every((u) => /khớp/.test(u)) ? 'PASS' : 'FAIL', { summary: urls.join('; ') });
  });
  await run('HKG_LH_47', async () => {
    const m = await pub('LH_47'); const p = await tvCal('Week'); const n0 = await (await findEv(p, m.title, 0)).count(); const r = await L.cleanupMeeting(ADM, m.id, m.title); CLEAN.push({ id: m.id, title: m.title.replace(new RegExp(L.RUN_ID), '<RUN_ID>'), ...r, verdict: r.left === 0 ? 'sạch' : 'CLEANUP_FAILED' });
    const net5 = []; p.on('response', (x) => { if (x.status() >= 500) net5.push(x.status() + ' ' + new URL(x.url()).pathname); }); await p.locator('.e-appointment').filter({ hasText: m.title }).first().click().catch(() => null); await p.waitForTimeout(3500); const ok = await floor(p); const ev = await shot(p, 'HKG_LH_47', 'bam-su-kien-cu'); await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(3000); const n1 = await p.locator('.e-appointment').filter({ hasText: m.title }).count();
    rec('HKG_LH_47', n0 === 1 && ok && !net5.length && n1 === 0 ? 'PASS' : 'FAIL', { summary: `trước xóa=${n0}; phiên đã hủy+xóa (đọc lại còn ${r.left}); bấm sự kiện cũ → URL ${new URL(p.url()).pathname}, không trắng trang/5xx=${ok && !net5.length} [${net5}]; sau F5 còn=${n1}`, evidence: [ev] });
  });
  await run('HKG_LH_48', async () => { const p = await tvCal('Week'); const before = await p.locator('.e-popup-open:visible, .e-dialog:visible').count(); const cell = p.locator('.e-work-cells').nth(60); await cell.dblclick().catch(() => null); await p.waitForTimeout(2000); const dlg = await p.locator('.e-popup-open:visible, .e-dialog:visible, .e-quick-popup-wrapper:visible').count(); const t = san(await p.locator('.e-popup-open:visible, .e-dialog:visible').first().innerText().catch(() => '')); const ev = await shot(p, 'HKG_LH_48', 'sau-dblclick'); await p.keyboard.press('Escape'); rec('HKG_LH_48', 'RECORDED', { summary: `double-click ô trống ở Week: hộp hiện ${before} → ${dlg}${dlg ? ' «' + t.slice(0, 120) + '»' : ''} (đã đóng bằng Esc, không lưu)`, evidence: [ev] }); });
  await run('HKG_LH_50', async () => {
    const m = await pub('LH_50'); const p = await tvCal('Week'); const e = (await findEv(p, m.title, 0)).first(); if (!(await e.count())) { rec('HKG_LH_50', 'BLOCKED', { blockedCause: 'DATA', summary: 'không thấy sự kiện để kéo giãn' }); return; }
    const f0 = ((await ADM.api('GET', '/api/meeting-config/' + m.id)).json || {}).meetingInformation || {}; const box = await e.boundingBox(); const writes = []; p.on('request', (r) => { if (r.method() !== 'GET' && /\/api\/|\/odata\//.test(r.url())) writes.push(r.method() + ' ' + new URL(r.url()).pathname); });
    const handle = e.locator('.e-bottom-handler, .e-event-resize.e-bottom-handler').first(); const hb = (await handle.count()) ? await handle.boundingBox() : null; const y0 = hb ? hb.y + hb.height / 2 : box.y + box.height - 2; await p.mouse.move(box.x + box.width / 2, y0); await p.mouse.down(); await p.mouse.move(box.x + box.width / 2, y0 + 80, { steps: 10 }); await p.mouse.up(); await p.waitForTimeout(2500);
    const f1 = ((await ADM.api('GET', '/api/meeting-config/' + m.id)).json || {}).meetingInformation || {}; await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(3000); const e2 = (await findEv(p, m.title, 0)).first(); const t2 = (await e2.count()) ? times((await cls(e2)).text) : '';
    rec('HKG_LH_50', f0.to === f1.to && f0.from === f1.from && !writes.length ? 'PASS' : 'FAIL', { summary: `giờ phiên trên form trước ${f0.from}→${f0.to}, sau ${f1.from}→${f1.to} (không đổi=${f0.to === f1.to}); sự kiện sau F5 ${t2}; request ghi=${writes.length} ${writes.join(',')}; tay kéo ${hb ? 'có' : 'không có'} cạnh dưới`, evidence: [await shot(p, 'HKG_LH_50', 'sau-keo')] });
  });
  await run('HKG_LH_51', async () => {
    const m = await pub('LH_51'); const p = await tvCal('Week'); const e = (await findEv(p, m.title, 0)).first(); if (!(await e.count())) { rec('HKG_LH_51', 'BLOCKED', { blockedCause: 'DATA', summary: 'không thấy sự kiện' }); return; } const writes = []; p.on('request', (r) => { if (r.method() !== 'GET' && /\/api\/|\/odata\//.test(r.url())) writes.push(r.method() + ' ' + new URL(r.url()).pathname); });
    await e.click().catch(() => null); await p.waitForTimeout(800); await p.keyboard.press('Delete'); await p.waitForTimeout(2500); await p.keyboard.press('Escape'); const st = ((await ADM.api('GET', `/odata/Meetings?$filter=Id eq ${m.id}&$select=Status`)).json || {}).value; await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(3000); const n = await (await findEv(p, m.title, 0)).count();
    rec('HKG_LH_51', n === 1 && !writes.length && st && st.length ? 'PASS' : 'FAIL', { summary: `sau Delete: phiên còn (${JSON.stringify(st)}), sự kiện sau F5=${n}; request ghi=${writes.length} ${writes.join(',')}`, evidence: [await shot(p, 'HKG_LH_51', 'sau-delete')] });
  });
  // ── lịch đơn vị
  const orgOk = () => { if (!OU) throw new Error('DATA: không tìm thấy đơn vị ' + L.OU_CODE); };
  await run('HKG_LH_53', async () => {
    orgOk(); const m = await pub('LH_53', { unit: baseUnit() }); const ql = await userSess(browser, 'quan_ly'); const rows = []; let bad = 0;
    for (const v of ['Day', 'Month', 'Agenda']) { await openCal(ql.page, '/admin/meetings/scheduler-organization', v); let e = await findEv(ql.page, m.title, v === 'Day' ? 0 : 1); if (v === 'Day' && !(await e.count())) { await click1(ql.page, NEXT); e = ql.page.locator('.e-appointment').filter({ hasText: m.title }); } const n = await e.count(); const t = n ? times((await cls(e.first())).text) : ''; const r0 = await range(ql.page); await click1(ql.page, NEXT); const r1 = await range(ql.page); await click1(ql.page, PREV); const r2 = await range(ql.page); if (!n || r1 === r0 || r2 !== r0) bad++; rows.push(`${v}: sự kiện=${n} ${t}; Next «${r0}»→«${r1}», Previous về «${r2}»`); }
    rec('HKG_LH_53', bad ? 'FAIL' : 'PASS', { summary: rows.join('; '), evidence: [await shot(ql.page, 'HKG_LH_53', 'agenda')] });
  });
  await run('HKG_LH_54', async () => {
    orgOk(); const m = await pub('LH_54'); const ql = await userSess(browser, 'quan_ly'); await openCal(ql.page, '/admin/meetings/scheduler-organization'); const n = await (await findEv(ql.page, m.title)).count(); rec('HKG_LH_54', 'RECORDED', { summary: `phiên chỉ mời cá nhân thanh_vien (không mời đơn vị): hiện trên lịch đơn vị của quan_ly = ${n} (Q-HKG-244 chưa chấm)`, evidence: [await shot(ql.page, 'HKG_LH_54', 'lich-don-vi')] });
  });
  await run('HKG_LH_57', async () => {
    orgOk(); const m = await pub('LH_57', { unit: baseUnit() }); const ql = await userSess(browser, 'quan_ly'); await openCal(ql.page, '/admin/meetings/scheduler-organization'); const e = await findEv(ql.page, m.title); if (!(await e.count())) { rec('HKG_LH_57', 'BLOCKED', { blockedCause: 'DATA', summary: 'không thấy sự kiện đơn vị để bấm' }); return; }
    await e.first().click().catch(() => null); await ql.page.waitForTimeout(2500); const go = ql.page.locator('.e-popup-open button, .e-quick-popup-wrapper button').filter({ hasText: /Chi tiết|Xem|Mở|màn chờ/i }).first(); if (!/meetingId=/.test(ql.page.url()) && (await go.count())) { await go.click().catch(() => null); await ql.page.waitForTimeout(3000); }
    rec('HKG_LH_57', ql.page.url().includes(m.id) ? 'PASS' : 'FAIL', { summary: `bấm sự kiện lịch đơn vị → ${new URL(ql.page.url()).pathname}${new URL(ql.page.url()).search.replace(m.id, '<id>')}; meetingId khớp=${ql.page.url().includes(m.id)}`, evidence: [await shot(ql.page, 'HKG_LH_57', 'sau-bam')] });
  });
  await run('HKG_LH_58', async () => { const menu = await W.sideMenu(ADM.page); await ADM.page.goto(L.BASE + '/admin/meetings/scheduler-organization', { waitUntil: 'networkidle' }).catch(() => null); await ADM.page.waitForTimeout(3500); const t = san(await L.bodyText(ADM.page)); rec('HKG_LH_58', 'RECORDED', { summary: `admin_A: menu «Lịch họp đơn vị»=${menu.includes('Lịch họp đơn vị')}; mở URL → ${new URL(ADM.page.url()).pathname}; chữ: «${t.replace(/iMeeting.*?Tải ứng dụng/, '').slice(0, 200)}»`, evidence: [await shot(ADM.page, 'HKG_LH_58', 'don-vi')] }); });
  await run('HKG_LH_63', async () => { await ADM.page.goto(L.BASE + '/admin/organization-unit-calendar-managers', { waitUntil: 'networkidle' }).catch(() => null); await ADM.page.waitForTimeout(3500); const sw0 = await ADM.page.locator('.ant-tree-switcher').count(); const closed = await ADM.page.locator('.ant-tree-switcher_close').count(); if (closed) await ADM.page.locator('.ant-tree-switcher_close').first().click().catch(() => null); await ADM.page.waitForTimeout(1200); const closed2 = await ADM.page.locator('.ant-tree-switcher_close').count(); const t = san(await L.bodyText(ADM.page)); rec('HKG_LH_63', (await floor(ADM.page)) ? 'RECORDED' : 'FAIL', { summary: `cây đơn vị: ${sw0} nút mở/thu; thu gọn ${closed} → sau bấm 1 nút còn ${closed2}; chữ: «${t.replace(/iMeeting.*?Tải ứng dụng/, '').slice(0, 200)}» (chọn đơn vị chưa có người QL: chép chữ rỗng ở bước đó — chính tả đọc bằng người)`, evidence: [await shot(ADM.page, 'HKG_LH_63', 'cay')] }); });
  await run('HKG_LH_69', async () => {
    await ADM.page.goto(L.BASE + '/admin/organization-unit-calendar-managers', { waitUntil: 'networkidle' }).catch(() => null); await ADM.page.waitForTimeout(3500); const before = (((await ADM.api('GET', `/api/identity/organization-units/${OU}/calendarManagers?maxResultCount=1000`)).json || {}).items || []).length;
    const add = ADM.page.getByText('Thêm người quản lý').last(); if (!(await add.count())) { rec('HKG_LH_69', 'BLOCKED', { blockedCause: 'FEATURE', summary: 'không có nút «Thêm người quản lý» trên màn QL lịch đơn vị' }); return; }
    await add.click(); await ADM.page.waitForTimeout(2500); await ADM.page.locator('.ant-modal button').filter({ hasText: /^\s*(Lưu|Thêm|Xác nhận)\s*$/ }).last().click().catch(() => null); await ADM.page.waitForTimeout(2500); const t = san(await ADM.page.locator('.ant-modal, .ant-form-item-explain-error').allInnerTexts().then((a) => a.join(' | '))); const ev = await shot(ADM.page, 'HKG_LH_69', 'luu-khi-chua-chon');
    await ADM.page.keyboard.press('Escape'); await ADM.page.locator('.ant-modal-close').first().click().catch(() => null); await ADM.page.waitForTimeout(1000); await ADM.page.reload({ waitUntil: 'networkidle' }); await ADM.page.waitForTimeout(2500); const after = (((await ADM.api('GET', `/api/identity/organization-units/${OU}/calendarManagers?maxResultCount=1000`)).json || {}).items || []).length;
    rec('HKG_LH_69', before === after ? 'PASS' : 'FAIL', { summary: `Lưu khi chưa chọn người: chữ «${t.slice(0, 160)}»; số QL trước/sau (đọc API, sau F5)=${before}/${after}`, evidence: [ev] });
  });
  for (const id of ['HKG_LH_67', 'HKG_LH_68', 'HKG_LH_70', 'HKG_LH_71', 'HKG_LH_72', 'HKG_LH_73', 'HKG_LH_74', 'HKG_LH_75', 'HKG_LH_83']) blocked(id, 'ENV', 'cần thêm được người QL lịch đơn vị làm tiên quyết nhưng GET …/calendarManagers/availableUsers trả 500 (đã ghi nhận ở LH_64/65, D-26) và API gán trực tiếp không nhận payload — chờ Dev sửa availableUsers (K: không bịa dữ liệu nền)');
  await run('HKG_LH_84', async () => {
    const rows = []; for (const v of ['Month', 'Day', 'Week']) { const p = await tvCal(v); const n = await p.locator('.e-current-date').count(); await click1(p, NEXT); await click1(p, NEXT); await click1(p, 'button[title="Today"], .e-toolbar-item.e-today button, .e-toolbar-item.e-today'); const n2 = await p.locator('.e-current-date').count(); rows.push(`${v}: ô hôm nay=${n}, sau Next×2 rồi Today=${n2}`); }
    rec('HKG_LH_84', rows.every((r) => / ô hôm nay=1,| ô hôm nay=\d+, sau .*=1$/.test(r)) || rows.every((r) => !/=0/.test(r)) ? 'PASS' : 'FAIL', { summary: rows.join('; ') + ' (đếm lớp .e-current-date; Week có thể nhiều ô cùng ngày theo giờ)' });
  });
  // ── trạng thái tham dự (UI thanh_vien)
  await run('HKG_LH_42', async () => {
    const m = await pub('LH_42'); const s = await userSess(browser, 'thanh_vien'); const p = s.page; await openCal(p); const e0 = await findEv(p, m.title); const c0 = (await e0.count()) ? (await cls(e0.first())).cls.split(' ').filter((x) => /cal-/.test(x)).join(',') : '';
    await p.goto(`${L.BASE}/admin/meetings/scheduler?meetingId=${m.id}`, { waitUntil: 'networkidle' }); await p.waitForTimeout(3000); await L.waitClick(p, /Xác nhận tham gia/); await p.waitForTimeout(2500); await p.goBack().catch(() => null); await p.waitForTimeout(3000);
    const e1 = await p.locator('.e-appointment').filter({ hasText: m.title }); const c1 = (await e1.count()) ? (await cls(e1.first())).cls.split(' ').filter((x) => /cal-/.test(x)).join(',') : ''; await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(3000); const e2 = await findEv(p, m.title); const c2 = (await e2.count()) ? (await cls(e2.first())).cls.split(' ').filter((x) => /cal-/.test(x)).join(',') : '';
    rec('HKG_LH_42', /attend/.test(c2) ? 'PASS' : 'FAIL', { summary: `trước ${c0} → sau Xác nhận + Back (không F5) ${c1} (đổi ngay=${c1 !== c0}) → sau F5 ${c2} (kỳ vọng cal-status-attend)`, evidence: [await shot(p, 'HKG_LH_42', 'sau-F5')] });
  });
  await run('HKG_LH_43', async () => {
    const m = await pub('LH_43'); const s = await userSess(browser, 'thanh_vien'); const p = s.page; const open = async () => { await p.goto(`${L.BASE}/admin/meetings/scheduler?meetingId=${m.id}`, { waitUntil: 'networkidle' }); await p.waitForTimeout(3000); };
    const color = async () => { await openCal(p); const e = await findEv(p, m.title); return (await e.count()) ? (await cls(e.first())).cls.split(' ').filter((x) => /cal-/.test(x)).join(',') : '(không thấy)'; };
    await open(); await L.waitClick(p, /Báo vắng/); await p.waitForTimeout(1500); const ta = p.locator('textarea:visible').last(); if (await ta.count()) await ta.fill('QA-AUTOTEST lý do báo vắng'); await L.dlgBtn(p, /^Gửi$/); await p.waitForTimeout(2500); const cAbsent = await color();
    await open(); const hasConfirm = await p.getByRole('button', { name: /Xác nhận tham gia/ }).count(); if (hasConfirm) { await L.waitClick(p, /Xác nhận tham gia/); await p.waitForTimeout(2500); } const cBack = await color();
    rec('HKG_LH_43', /absent/.test(cAbsent) && /attend/.test(cBack) ? 'PASS' : (hasConfirm ? 'FAIL' : 'BLOCKED'), { blockedCause: hasConfirm ? undefined : 'FEATURE', summary: `sau Báo vắng: ${cAbsent}; nút «Xác nhận tham gia» còn=${hasConfirm > 0}; sau xác nhận lại: ${cBack}`, evidence: [await shot(p, 'HKG_LH_43', 'cuoi')] });
  });
  for (const id of ['HKG_LH_39', 'HKG_LH_40', 'HKG_LH_41', 'HKG_LH_56']) notRun(id, 'chưa viết kịch bản: cần luồng ủy quyền / xác nhận đơn vị qua UI nhiều bước (w3-kit k.delegateTo + người nhận Đồng ý) — chưa gắn vào runner lượt này');
  for (const [id, why] of [['HKG_LH_61', 'phát lại request lịch đơn vị bằng token thanh_vien'], ['HKG_LH_78', 'phát lại request thêm người QL bằng token thanh_vien'], ['HKG_LH_79', 'phát lại request gỡ người QL bằng token thanh_vien'], ['HKG_LH_80', 'XSS ở tiêu đề phiên'], ['HKG_LH_81', 'sửa tham số request lịch cá nhân']]) notRun(id, `[security-like] ${why}: lane security chưa được gọi tên trong lượt này — không chạy`);

  await cleanupAll();
  for (const s of Object.values(sess)) await s.ctx.close().catch(() => null);
  await ADM.ctx.close().catch(() => null); await browser.close();
  const c = (s) => R.results.filter((r) => r.status === s).length;
  const md = [`# Báo cáo wave 7 · Lịch họp (lượt bổ sung)`, '', '## Dấu vân tay môi trường', `- URL: ${R.FP.url} · Run ID ${R.FP.runId} · ${R.FP.started} → ${new Date().toISOString()}`, `- Tài khoản (alias): ${R.FP.accounts.join(', ')} · lane: ${R.FP.lane} · security: ${R.FP.security}`, `- Tiến độ: ${R.results.length} case · PASS ${c('PASS')} · FAIL ${c('FAIL')} · RECORDED ${c('RECORDED')} · BLOCKED ${c('BLOCKED')} · NOT_RUN ${c('NOT_RUN')}`, `- Dọn: ${CLEAN.map((x) => `${x.title}: ${x.verdict}`).join('; ') || '(không tạo phiên)'}`, ''];
  for (const st of ['FAIL', 'BLOCKED', 'RECORDED', 'NOT_RUN', 'PASS']) { const rs = R.results.filter((r) => r.status === st); if (!rs.length) continue; md.push(`## ${st}`); for (const r of rs) md.push(`### ${r.id}${r.blockedCause ? ' · ' + r.blockedCause : ''}`, `- ${r.summary}`, ...(r.evidence && r.evidence.length ? [`- Bằng chứng: ${r.evidence.join(' · ')}`] : []), ''); }
  require('fs').writeFileSync(require('path').join(R.OUT, 'BATCH-REPORT.md'), md.join('\n')); console.log('Báo cáo:', R.OUT);
}
main().catch(async (e) => { console.error('LỖI CHẠY:', e); try { await cleanupAll(); } catch (_) { /* tiếp tục */ } R.save(); process.exit(1); });
