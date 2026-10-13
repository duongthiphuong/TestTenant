/**
 * Wave 7 · Trang chủ (HKG_TCH_*) — P0+P1 không gắn [security]. Phiên dựng bằng API admin (D-25), dọn theo id đã tạo + đọc lại (D-01/D-02).
 * Không xóa hàng loạt: chỉ xóa đúng id do chính lượt này tạo.
 * Lưu ý môi trường: server đang có phiên test khác chạy song song (thông báo QA-AUTOTEST PLP_* / P415 / HKG_KL_* của người khác)
 * → số chuông (unread-count) bị nhiễu; các vế đếm ghi số đo + nhận diện thông báo theo tiêu đề có RUN_ID riêng.
 *   node --use-system-ca projects/HKG/run-w7-tch.js
 */
const W = require('./w7-lib');
const { L, san } = W;
const R = W.start('tch', ['admin_A', 'chu_tri', 'thanh_vien', 'thu_ky', 'ho_tro', 'quan_ly']);
const { rec, shot, created, CLEAN } = R;
const NOISE = ' [NHIỄU MÔI TRƯỜNG: có phiên test khác chạy đồng thời trên server nên số đếm tổng có thể lệch; chấm theo thông báo nhận diện bằng tiêu đề RUN_ID]';
const only = process.env.ONLY ? process.env.ONLY.split(',') : null;
const want = (id) => !only || only.includes(id);

let ADM, IDS = {}, TPL;
const sess = {};
async function userSess(browser, alias) { if (!sess[alias]) sess[alias] = await L.login(browser, alias); return sess[alias]; }
const unread = async (s) => { const r = await s.api('GET', '/api/app/notification/unread-count'); return typeof r.json === 'number' ? r.json : Number(r.json && (r.json.count ?? r.json.unreadCount)) || null; };
const notifs = async (s, n = 40) => ((await s.api('GET', `/api/app/notification?SkipCount=0&MaxResultCount=${n}`)).json || {}).items || [];
const byTitle = (items, t) => items.filter((x) => (x.title || '').includes(t));
async function pub(tag, o = {}) { const m = await L.seedMeeting(ADM, IDS, TPL, { tag, tomorrow: { hh: 9 }, durMin: 120, ...o }); created.push({ id: m.id, title: m.title }); return m; }
async function cleanupAll() {
  if (!ADM) return;
  for (const m of created) {
    if (CLEAN.some((c) => c.id === m.id)) continue;
    const r = await L.cleanupMeeting(ADM, m.id, m.title);
    CLEAN.push({ id: m.id, title: m.title.replace(new RegExp(L.RUN_ID), '<RUN_ID>'), ...r, verdict: r.left === 0 ? 'sạch' : 'CLEANUP_FAILED' });
  }
  R.save();
}
async function homeCard(page, title) {
  await page.goto(L.BASE + '/admin', { waitUntil: 'networkidle', timeout: 60000 }).catch(() => null);
  await page.waitForTimeout(3500);
  const loc = page.locator('a, div, span').filter({ hasText: title }).filter({ has: page.locator('xpath=self::*') });
  const card = page.locator('a[class*="_meeting_"]').filter({ hasText: title }).first();
  return { card, n: await card.count(), text: (await card.count()) ? (await card.innerText()).replace(/\s+/g, ' ').trim() : null };
}
const blocks = (page) => page.evaluate(() => [...document.querySelectorAll('[class*="_panelBody_"]')].map((e) => e.innerText.replace(/\s+/g, ' ').trim().slice(0, 300)));

async function main() {
  const browser = await L.chromium.launch({ headless: true });
  ADM = await L.login(browser, 'admin_A');
  for (const a of ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro']) { const r = await ADM.api('GET', '/api/identity/users/by-username/' + encodeURIComponent(L.loadAlias(a).user)); IDS[a] = r.json && r.json.id; }
  TPL = await L.findTemplate(ADM);
  const run = async (id, fn) => { if (!want(id)) return; try { await fn(); } catch (e) { rec(id, 'BLOCKED', { blockedCause: 'TOOL', summary: 'lỗi dụng cụ: ' + e.message.split('\n')[0] }); } };

  // ── TCH_09/10/11: menu theo vai trò (không tạo dữ liệu) ──
  const menuCase = (id, alias, must, mustNot) => run(id, async () => {
    const s = await userSess(browser, alias); const p = s.page;
    await p.goto(L.BASE + '/admin', { waitUntil: 'networkidle' }); await p.waitForTimeout(2500);
    const menu = await W.sideMenu(p), ev = await shot(p, id, 'menu');
    const missing = must.filter((m) => !menu.some((x) => x === m)), extra = mustNot.filter((m) => menu.some((x) => x === m));
    rec(id, !missing.length && !extra.length && /\/admin$/.test(new URL(p.url()).pathname) ? 'PASS' : 'FAIL', { summary: `${alias}: thiếu [${missing}]; thừa mục cấm [${extra}]`, actual: menu.join(' · '), evidence: [ev] });
  });
  const ADMIN_ONLY = ['Loại phiên họp', 'Phòng họp', 'Khách mời', 'Lịch họp đơn vị', 'Mẫu phiếu', 'QL lịch đơn vị'];
  await menuCase('HKG_TCH_09', 'admin_A', ['Trang chủ', 'Phiên họp', 'Loại phiên họp', 'Phòng họp', 'Khách mời', 'Lịch họp cá nhân', 'Lịch họp đơn vị', 'Mẫu phiếu', 'Phiếu lấy ý kiến', 'Phiếu của tôi', 'Thư viện tài liệu', 'QL lịch đơn vị', 'Tải ứng dụng'], []);
  await menuCase('HKG_TCH_10', 'chu_tri', ['Trang chủ', 'Phiên họp', 'Lịch họp cá nhân', 'Phiếu lấy ý kiến', 'Phiếu của tôi', 'Thư viện tài liệu', 'Tải ứng dụng'], ADMIN_ONLY);
  await menuCase('HKG_TCH_11', 'thanh_vien', ['Trang chủ', 'Phiên họp', 'Lịch họp cá nhân', 'Phiếu của tôi', 'Thư viện tài liệu', 'Tải ứng dụng'], [...ADMIN_ONLY, 'Phiếu lấy ý kiến']);

  // ── TCH_01 / 02: thẻ phiên trên Trang chủ chu_tri ──
  let m01 = null;
  await run('HKG_TCH_01', async () => {
    m01 = await pub('TCH_01'); const s = await userSess(browser, 'chu_tri'); const p = s.page;
    const h = await homeCard(p, m01.title), ev = await shot(p, 'HKG_TCH_01', 'trang-chu');
    const bl = await blocks(p);
    const t = h.text || '';
    const ok = h.n > 0 && /Công bố/.test(t) && /09:00/.test(t) && /Phòng 202/.test(t);
    const noEnd = !/11:00/.test(t);
    rec('HKG_TCH_01', ok ? 'PASS' : 'FAIL', { summary: `thẻ có=${h.n > 0}; nội dung thẻ: «${t}»${noEnd ? ' — thẻ ở khối «Phiên họp sắp tới» hiện ngày + giờ bắt đầu, KHÔNG hiện giờ kết thúc (khối «hôm nay» hiện cả hai) → ghi nhận trường thiếu theo kỳ vọng' : ''}; khối: ${bl.length}`, actual: t || JSON.stringify(bl), evidence: [ev], label: !ok ? 'Potential Failure — nếu thẻ không có: kiểm khối «Phiên họp sắp tới» đang phân trang/giới hạn (nhiễu từ phiên test khác); xem VDP_09' : undefined });
  });
  await run('HKG_TCH_02', async () => {
    const m = await pub('TCH_02'); const s = await userSess(browser, 'chu_tri'); const p = s.page;
    const h = await homeCard(p, m.title);
    if (!h.n) { rec('HKG_TCH_02', 'FAIL', { summary: 'không có thẻ phiên trên Trang chủ chu_tri (xem TCH_01)', evidence: [await shot(p, 'HKG_TCH_02', 'khong-co-the')] }); return; }
    await h.card.click(); await p.waitForURL(/scheduler/, { timeout: 20000 }).catch(() => null); await p.getByText('Thông tin phiên họp').first().waitFor({ timeout: 20000 }).catch(() => null); await p.waitForTimeout(2500);
    const url = p.url(), t = await L.bodyText(p), ev1 = await shot(p, 'HKG_TCH_02', 'man-cho');
    await p.goBack().catch(() => null); await p.waitForTimeout(3500);
    const back = p.url(), h2 = await p.locator('a[class*="_meeting_"]').filter({ hasText: m.title }).count(), ev2 = await shot(p, 'HKG_TCH_02', 'sau-Back');
    const ok = url.includes('meetingId=' + m.id) && t.includes(m.title) && /Công bố/.test(t) && /\/admin\/?$/.test(new URL(back).pathname) && h2 > 0;
    rec('HKG_TCH_02', ok ? 'PASS' : 'FAIL', { summary: `màn chờ ${new URL(url).pathname}?meetingId khớp=${url.includes(m.id)}; tiêu đề đúng=${t.includes(m.title)}; badge Công bố=${/Công bố/.test(t)}; Back → ${new URL(back).pathname}, thẻ còn=${h2}`, actual: t.slice(0, 200), evidence: [ev1, ev2] });
  });

  // ── TCH_04: thanh_vien thấy phiên A (có mời), B (không mời — chỉ ghi nhận) ──
  await run('HKG_TCH_04', async () => {
    const A = await pub('TCH_04', { attendees: ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro'] });
    const B = await pub('TCH_04B', { attendees: ['chu_tri', 'thu_ky', 'ho_tro'], tomorrow: { hh: 14 } });
    const s = await userSess(browser, 'thanh_vien'); const p = s.page;
    const hA = await homeCard(p, A.title), nB = await p.locator('a[class*="_meeting_"]').filter({ hasText: B.title }).count(), ev = await shot(p, 'HKG_TCH_04', 'trang-chu-thanh-vien');
    const bl = await blocks(p);
    rec('HKG_TCH_04', hA.n > 0 ? 'PASS' : 'FAIL', { summary: `thẻ phiên A (có mời)=${hA.n > 0}; thẻ phiên B (không mời)=${nB > 0} — vế B chỉ ghi nhận (Q-HKG-237 chưa chấm); khối: ${bl.length}`, actual: hA.text || JSON.stringify(bl), evidence: [ev], label: !hA.n ? 'Potential Failure — nếu thẻ không hiện: thanh_vien cũng không thấy phiên trong lưới Phiên họp (API 0 bản ghi); xem Q-HKG-94/D-32' : undefined });
  });

  // ── Chuông thông báo ──
  const bell = async (p) => { await p.goto(L.BASE + '/admin', { waitUntil: 'networkidle', timeout: 60000 }).catch(() => null); await p.waitForTimeout(2500); await p.locator('button[aria-label="Thông báo"]').click(); await p.waitForTimeout(2000); };
  const bellHas = (p, title) => p.locator('.ant-popover').filter({ hasText: 'Thông báo' }).last().locator('*').filter({ hasText: title }).count();

  await run('HKG_TCH_17', async () => {
    const s = await userSess(browser, 'chu_tri'); const n0 = await unread(s);
    const m = await pub('TCH_17'); await L.sleep(2500);
    await s.page.goto(L.BASE + '/admin', { waitUntil: 'networkidle' }); await s.page.waitForTimeout(2500);
    const n1 = await unread(s), mine = byTitle(await notifs(s), m.title);
    const badge = (await s.page.locator('button[aria-label="Thông báo"] .ant-badge-count').first().innerText().catch(() => '?')).trim();
    const ev = await shot(s.page, 'HKG_TCH_17', 'chuong');
    const ok = mine.length >= 1;
    rec('HKG_TCH_17', ok ? 'PASS' : 'FAIL', { summary: `unread N0=${n0} → N1=${n1} (Δ=${n1 - n0}); huy hiệu hiển thị «${badge}» (hiển thị tối đa 99+); thông báo nhận diện bằng tiêu đề=${mine.length}.${NOISE} Δ>1 hoặc chuông 99+ chỉ ghi nhận (Q-HKG-238, D-31 R-12)`, actual: `N0=${n0} N1=${n1} mine=${mine.length}`, evidence: [ev] });
  });
  let m18 = null, n18 = null;
  await run('HKG_TCH_18', async () => {
    const s = await userSess(browser, 'chu_tri'); m18 = await pub('TCH_18'); await L.sleep(2500);
    await bell(s.page); const ev = await shot(s.page, 'HKG_TCH_18', 'danh-sach-chuong');
    const items = byTitle(await notifs(s), m18.title); const inUI = await bellHas(s.page, m18.title);
    const it = items[0];
    rec('HKG_TCH_18', items.length && inUI ? 'PASS' : 'FAIL', { summary: `thông báo API=${items.length}; hiện trong popover chuông=${inUI > 0}; chữ: «${it ? it.title : ''}»; creationTime ${it && it.creationTime}.${NOISE}`, actual: it ? it.title : '(không có)', evidence: [ev] });
  });
  await run('HKG_TCH_19', async () => {
    const s = await userSess(browser, 'chu_tri'); const m = await pub('TCH_19'); await L.sleep(2500);
    const items = byTitle(await notifs(s), m.title);
    if (!items.length) { rec('HKG_TCH_19', 'BLOCKED', { blockedCause: 'DATA', summary: 'không có thông báo nhắc phiên (R-55)' }); return; }
    await bell(s.page);
    const it = s.page.locator('.ant-popover').last().locator('*').filter({ hasText: m.title }).last();
    await it.click(); await s.page.getByText('Thông tin phiên họp').first().waitFor({ timeout: 12000 }).catch(() => null); await s.page.waitForTimeout(2500);
    const url = s.page.url(), t = await L.bodyText(s.page), ev = await shot(s.page, 'HKG_TCH_19', 'sau-bam-thong-bao');
    const manCho = /Thông tin phiên họp/.test(t) && t.includes(m.title), hasId = url.includes('meetingId=' + m.id);
    rec('HKG_TCH_19', hasId && manCho ? 'PASS' : 'FAIL', { summary: `sau bấm → ${new URL(url).pathname}${new URL(url).search.replace(m.id, '<ID_PHIEN>')}; meetingId khớp=${hasId}; hiện màn chờ đúng phiên (tiêu đề + «Thông tin phiên họp»)=${manCho}; đích deep link: ${hasId ? 'màn chờ' : 'KHÔNG phải màn chờ — Q-HKG-20 chỉ ghi nhận, vế «đúng phiên» không có meetingId để đối chiếu'}`, actual: t.slice(0, 200), evidence: [ev] });
  });
  await run('HKG_TCH_20', async () => {
    const s = await userSess(browser, 'chu_tri'); const m = await pub('TCH_20'); await L.sleep(2500);
    const pre = byTitle(await notifs(s), m.title)[0];
    if (!pre) { rec('HKG_TCH_20', 'BLOCKED', { blockedCause: 'DATA', summary: 'không có thông báo nhắc phiên (R-55)' }); return; }
    const u1 = await unread(s); await bell(s.page); const ev0 = await shot(s.page, 'HKG_TCH_20', 'truoc-khi-bam');
    await s.page.locator('.ant-popover').last().locator('*').filter({ hasText: m.title }).last().click(); await s.page.waitForTimeout(3000);
    await s.page.goto(L.BASE + '/admin', { waitUntil: 'networkidle' }); await s.page.waitForTimeout(2500);
    const post = byTitle(await notifs(s), m.title)[0], u2 = await unread(s);
    await s.page.reload({ waitUntil: 'networkidle' }); await s.page.waitForTimeout(2500);
    const post2 = byTitle(await notifs(s), m.title)[0], u3 = await unread(s), ev1 = await shot(s.page, 'HKG_TCH_20', 'sau-F5');
    const ok = pre.isRead === false && post && post.isRead === true && post2 && post2.isRead === true;
    rec('HKG_TCH_20', ok ? 'PASS' : 'FAIL', { summary: `isRead trước=${pre.isRead} → sau bấm=${post && post.isRead} → sau F5=${post2 && post2.isRead}; unread ${u1} → ${u2} → ${u3} (số tổng nhiễu do phiên khác; Q-HKG-238 chỉ ghi nhận).${NOISE}`, actual: `readTime=${post && post.readTime}`, evidence: [ev0, ev1] });
  });
  await run('HKG_TCH_22', async () => {
    const ct = await userSess(browser, 'chu_tri'), tv = await userSess(browser, 'thanh_vien');
    const c0 = await unread(ct), t0 = await unread(tv);
    const m = await pub('TCH_22', { attendees: ['chu_tri', 'thu_ky', 'ho_tro'] }); await L.sleep(3000);
    const c1 = await unread(ct), t1 = await unread(tv);
    const cMine = byTitle(await notifs(ct), m.title), tMine = byTitle(await notifs(tv, 100), m.title);
    await tv.page.goto(L.BASE + '/admin', { waitUntil: 'networkidle' }); await tv.page.waitForTimeout(2000); await tv.page.locator('button[aria-label="Thông báo"]').click(); await tv.page.waitForTimeout(1800);
    const inUI = await bellHas(tv.page, m.title), ev = await shot(tv.page, 'HKG_TCH_22', 'chuong-thanh-vien');
    if (!cMine.length) { rec('HKG_TCH_22', 'BLOCKED', { blockedCause: 'DATA', summary: 'đối chứng: chu_tri không nhận thông báo → vế thanh_vien chưa kết luận (R-59)', evidence: [ev] }); return; }
    rec('HKG_TCH_22', !tMine.length && !inUI ? 'PASS' : 'FAIL', { summary: `đối chứng chu_tri nhận=${cMine.length} (unread ${c0}→${c1}); thanh_vien nhận=${tMine.length}, popover=${inUI > 0} (unread ${t0}→${t1}).${NOISE}`, actual: `ct=${cMine.length} tv=${tMine.length}`, evidence: [ev] });
  });
  await run('HKG_TCH_33', async () => {
    const ct = await userSess(browser, 'chu_tri'), tv = await userSess(browser, 'thanh_vien');
    const c0 = await unread(ct), t0 = await unread(tv);
    const m = await pub('TCH_33'); await L.sleep(3000);
    const c1 = await unread(ct), t1 = await unread(tv);
    const cMine = byTitle(await notifs(ct), m.title), tMine = byTitle(await notifs(tv, 100), m.title);
    const ev = await shot(tv.page, 'HKG_TCH_33', 'thanh-vien');
    if (!cMine.length) { rec('HKG_TCH_33', 'BLOCKED', { blockedCause: 'DATA', summary: 'đối chứng: chu_tri không nhận thông báo → chưa kết luận (R-59)', evidence: [ev] }); return; }
    rec('HKG_TCH_33', tMine.length >= 1 ? 'PASS' : 'FAIL', { summary: `đối chứng chu_tri=${cMine.length} (unread ${c0}→${c1}); thanh_vien nhận=${tMine.length} (unread ${t0}→${t1}).${NOISE}`, actual: tMine[0] ? tMine[0].title : '(không có)', evidence: [ev] });
  });
  {
    await run('HKG_TCH_32', async () => {
      const ct = await userSess(browser, 'chu_tri'), ql = await userSess(browser, 'quan_ly');
      const title = `QA-AUTOTEST TCH_32 ${L.RUN_ID} Phiên`;
      // tái dùng khung seedMeeting nhưng gọi API gửi duyệt
      const vn = new Date(Date.now() + 7 * 3600e3), f = new Date(Date.UTC(vn.getUTCFullYear(), vn.getUTCMonth(), vn.getUTCDate() + 1, 9, 0)), to = new Date(f.getTime() + 2 * 3600e3);
      const typeOf = { chu_tri: 4, thu_ky: 5, ho_tro: 9 };
      const att = ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro'].map((a) => ({ ParticipantType: typeOf[a] || 1, ParticipantId: IDS[a] }));
      const body = { MeetingInformation: { Title: title, TypeId: TPL.typeId, From: L.isoNoZ(f), To: L.isoNoZ(to), LocationId: TPL.locationId, Status: 0, RemindTime: 15, PrepareDocumentStatus: 1, NotificationSetting: { EnableSendEmail: false, EnableSendSMS: false, EnableAutoComposeContent: false, EnableSendToAll: false, EmailSubject: null, EmailContent: null } },
        NewMeetingContents: [{ MeetingContentInformation: { Title: 'QA-AUTOTEST ND1 TCH_32', From: L.isoNoZ(f), To: L.isoNoZ(new Date(f.getTime() + 30 * 60e3)), ProgramContent: '<p>QA-AUTOTEST</p>', IsSendNotification: false, Order: 0, Status: 0 }, NewMeetingAttendees: att.map((x) => ({ ...x })), Order: 0 }], NewMeetingAttendees: att, UpdateType: 0 };
      const c0 = await unread(ct);
      const c = await ADM.api('POST', '/api/meeting-config/create-and-request-publish', body);
      const f1 = await ADM.api('GET', `/odata/Meetings?$filter=Title eq '${title}'&$select=Id,Status`);
      const v = f1.json && f1.json.value && f1.json.value[0];
      if (!v) { rec('HKG_TCH_32', 'BLOCKED', { blockedCause: 'DATA', summary: `không dựng được phiên Chờ duyệt: ${c.status} ${JSON.stringify(c.json || c.text).slice(0, 160)}` }); return; }
      const id = v.Id || v.id; created.push({ id, title });
      await L.sleep(3000);
      const st1 = v.Status ?? v.status, c1 = await unread(ct), mine1 = byTitle(await notifs(ct), title);
      const h1 = await homeCard(ct.page, title);
      const ev1 = await shot(ct.page, 'HKG_TCH_32', 'cho-duyet-trang-chu');
      const ap = await ql.api('PUT', `/api/meeting-config/${id}/approve-request-publish`, {});
      await L.sleep(3000);
      const st2 = ((await ADM.api('GET', `/odata/Meetings?$filter=Id eq ${id}&$select=Status`)).json || {}).value;
      const c2 = await unread(ct), mine2 = byTitle(await notifs(ct), title), h2 = await homeCard(ct.page, title);
      const ev2 = await shot(ct.page, 'HKG_TCH_32', 'sau-cong-bo');
      const okA = mine1.length === 0, okB = mine2.length >= 1 && h2.n > 0;
      rec('HKG_TCH_32', okA && okB ? 'PASS' : (ap.status >= 300 ? 'BLOCKED' : 'FAIL'), { blockedCause: ap.status >= 300 ? 'ACCOUNT' : undefined, summary: `Chờ duyệt (Status=${st1}): thông báo cho chu_tri=${mine1.length}, thẻ Trang chủ=${h1.n} (vế thẻ: Q-HKG-237 chỉ ghi nhận); quan_ly duyệt HTTP ${ap.status}; sau Công bố: thông báo=${mine2.length}, thẻ=${h2.n}; unread ${c0}→${c1}→${c2}.${NOISE}`, actual: JSON.stringify(st2), evidence: [ev1, ev2] });
    });
  }

  for (const [id, why] of [['HKG_TCH_27', 'XSS tiêu đề phiên']]) rec(id, 'NOT_RUN', { summary: `[security] ${why}: lane security chưa được gọi tên trong lượt này — không chạy`, need: 'QA gọi tên lane security trong lượt yêu cầu' });

  await cleanupAll();
  for (const s of Object.values(sess)) await s.ctx.close().catch(() => null);
  await ADM.ctx.close().catch(() => null);
  await browser.close();
}
main().catch(async (e) => { console.error('LỖI CHẠY:', e); try { await cleanupAll(); } catch (_) {} R.save(); process.exit(1); });
