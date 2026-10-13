/**
 * Wave 7 · Nhắn tin & Hỗ trợ (HKG_NTH_*) — P0+P1 không gắn [security].
 * Kiểm lại tiên quyết «tính năng chưa phát triển» trên build hiện tại (bước 1 của từng case), rồi gán kết quả theo quan sát thật.
 * Phiên dựng bằng API admin (Công bố, bắt đầu sau ~3 phút), dọn theo id + đọc lại (D-01/D-02).
 *   node --use-system-ca projects/HKG/run-w7-nth.js
 */
const W = require('./w7-lib');
const { L, san } = W;
const R = W.start('nth', ['admin_A', 'chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro']);
const { rec, shot, created, CLEAN } = R;
const toolBtn = (page, icon) => page.locator(`button:has([aria-label="${icon}"])`).last();
const toast = (page) => page.evaluate(() => [...document.querySelectorAll('.ant-message-notice,.ant-notification-notice,[role=alert]')].map((e) => e.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean).join(' | '));
const toolbar = (page) => page.locator('button [aria-label]').evaluateAll((es) => es.filter((e) => e.getBoundingClientRect().top > 760).map((e) => e.getAttribute('aria-label')));

async function join(page, id) {
  await page.goto(`${L.BASE}/admin/meetings/scheduler?meetingId=${id}`, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => null);
  await page.waitForTimeout(4000);
  await L.btn(page, /^Xác nhận tham gia$/); await page.waitForTimeout(1500); await L.dlgBtn(page, /^(Đồng ý|Xác nhận|OK)$/); await page.waitForTimeout(2000);
  const hit = await L.btn(page, /Tham gia phiên họp/); await page.waitForTimeout(5000);
  return hit;
}

async function main() {
  const browser = await L.chromium.launch({ headless: true });
  const ADM = await L.login(browser, 'admin_A');
  const IDS = {};
  for (const a of ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro']) IDS[a] = ((await ADM.api('GET', '/api/identity/users/by-username/' + encodeURIComponent(L.loadAlias(a).user))).json || {}).id;
  const TPL = await L.findTemplate(ADM);
  const obs = {};
  let m = null;
  try {
    m = await L.seedMeeting(ADM, IDS, TPL, { tag: 'NTH_ALL', startInMin: 3, durMin: 90 }); created.push({ id: m.id, title: m.title });
    const ct = await L.login(browser, 'chu_tri'), ht = await L.login(browser, 'ho_tro');
    obs.ctJoinBtn = await join(ct.page, m.id); obs.htJoinBtn = await join(ht.page, m.id);
    const wait = m.realStart.getTime() - Date.now() + 40e3;
    if (wait > 0) { console.log('… chờ', Math.round(wait / 1000), 's tới giờ bắt đầu'); await L.sleep(wait); }
    for (const [k, s] of [['ct', ct], ['ht', ht]]) { await s.page.reload({ waitUntil: 'networkidle' }).catch(() => null); await s.page.waitForTimeout(7000); obs[k + 'Url'] = new URL(s.page.url()).pathname; obs[k + 'Tools'] = await toolbar(s.page); obs[k + 'Shot'] = await shot(s.page, 'NTH_ALL', k + '-phong'); }
    // Nhắn tin (chu_tri)
    const mb = toolBtn(ct.page, 'message'); obs.ctHasMsg = await mb.count();
    if (obs.ctHasMsg) { await mb.click().catch(() => null); await ct.page.waitForTimeout(700); obs.msgToast = await toast(ct.page); await ct.page.waitForTimeout(2300); obs.msgPanel = san((await ct.page.locator('.ant-drawer-content, .ant-modal-content').allInnerTexts()).join(' | ')).slice(0, 300); obs.msgShot = await shot(ct.page, 'NTH_ALL', 'nhan-tin'); }
    // Hỗ trợ (chu_tri)
    const sb = toolBtn(ct.page, 'customer-service'); obs.ctHasSup = await sb.count();
    if (obs.ctHasSup) { await sb.click().catch(() => null); await ct.page.waitForTimeout(2500); obs.supPanel = san(((await L.bodyText(ct.page)).match(/Hỗ trợ Tất cả.{0,160}/) || [''])[0]); obs.supCreate = await ct.page.getByRole('button', { name: /Thêm yêu cầu|Gửi yêu cầu|Thêm mới|Tạo yêu cầu/ }).count(); obs.supShot = await shot(ct.page, 'NTH_ALL', 'ho-tro'); }
    // Hỗ trợ (ho_tro)
    const hb = toolBtn(ht.page, 'customer-service'); obs.htHasSup = await hb.count();
    if (obs.htHasSup) { await hb.click().catch(() => null); await ht.page.waitForTimeout(2500); obs.htSupPanel = san(((await L.bodyText(ht.page)).match(/Hỗ trợ Tất cả.{0,160}/) || [''])[0]); obs.htShot = await shot(ht.page, 'NTH_ALL', 'ho-tro-ht'); }
    obs.status = (((await ADM.api('GET', `/odata/Meetings?$filter=Id eq ${m.id}&$select=Status`)).json || {}).value || [])[0];
    await ct.ctx.close(); await ht.ctx.close();
  } catch (e) { obs.error = e.message.split('\n')[0]; }
  finally {
    if (m) { const r = await L.cleanupMeeting(ADM, m.id, m.title); CLEAN.push({ id: m.id, title: m.title.replace(new RegExp(L.RUN_ID), '<RUN_ID>'), ...r, verdict: r.left === 0 ? 'sạch' : 'CLEANUP_FAILED' }); }
    R.save();
  }
  console.log(JSON.stringify(obs, null, 1).slice(0, 2500));
  fs_write(obs);
  const evid = [obs.ctShot, obs.msgShot, obs.supShot, obs.htShot].filter(Boolean);
  const inRoom = !!obs.ctHasSup || !!obs.ctHasMsg;
  const noMsg = obs.msgToast && /đang phát triển/i.test(obs.msgToast);
  const msgOpen = obs.msgPanel && obs.msgPanel.length > 20 && !noMsg;
  const summary = `quan sát lượt này: vào phòng=${inRoom} (URL ${obs.ctUrl}); thanh công cụ chu_tri [${(obs.ctTools || []).join(',')}]; Nhắn tin: icon=${obs.ctHasMsg ? 'có' : 'KHÔNG'}, toast «${obs.msgToast || ''}», panel mở=${!!msgOpen}; Hỗ trợ: icon=${obs.ctHasSup ? 'có' : 'KHÔNG'}, nút tạo yêu cầu=${obs.supCreate}; ho_tro: vào phòng=${(obs.htTools || []).length > 0}, icon Hỗ trợ=${obs.htHasSup ? 'có' : 'KHÔNG'}; trạng thái phiên=${JSON.stringify(obs.status)}`;
  const CHAT = ['01', '05', '07', '09', '10', '12', '20', '24', '25', '26', '31', '35'].map((n) => 'HKG_NTH_' + n);
  const SUP = ['44', '45', '46', '49', '53'].map((n) => 'HKG_NTH_' + n);
  if (obs.error && !inRoom) for (const id of [...CHAT, 'HKG_NTH_02', 'HKG_NTH_06', ...SUP]) rec(id, 'BLOCKED', { blockedCause: 'TOOL', summary: 'lỗi dụng cụ khi vào phòng: ' + obs.error });
  else {
    for (const id of CHAT) {
      if (msgOpen) rec(id, 'BLOCKED', { blockedCause: 'TOOL', summary: 'Panel Nhắn tin MỞ ĐƯỢC trên build này (khác KS 2026-10-09) — bước chat chưa tự động hóa trong lượt này; ' + summary, evidence: evid, need: 'chạy bản UI/chat cho case này' });
      else rec(id, 'BLOCKED', { blockedCause: 'FEATURE', summary: 'Bước 1 kiểm lại: ' + (noMsg ? 'bấm icon «message» chỉ hiện toast «' + obs.msgToast + '», không mở panel' : obs.ctHasMsg ? 'icon có nhưng panel không mở' : 'icon «message» không có trên thanh công cụ') + ' → Blocked «tính năng chưa phát triển» (không Failed, E-05). ' + summary, evidence: evid, need: 'Dev: khi bật tính năng Nhắn tin → chạy lại' });
    }
    rec('HKG_NTH_02', obs.ctHasSup && (obs.supPanel || '').includes('Tất cả (0)') && /Chưa có yêu cầu hỗ trợ/.test(obs.supPanel || '') && !obs.supCreate ? 'PASS' : (inRoom ? 'FAIL' : 'BLOCKED'), { blockedCause: inRoom ? undefined : 'ENV', summary: `panel Hỗ trợ: «${(obs.supPanel || '').slice(0, 260)}»; nút tạo yêu cầu=${obs.supCreate} (kỳ vọng Observed: không có — người tạo: Q-HKG-268, chỉ ghi nhận). ${summary}`, actual: obs.supPanel, evidence: evid });
    const supCreate = !!obs.supCreate;
    rec('HKG_NTH_06', 'BLOCKED', { blockedCause: !obs.htHasSup ? 'ENV' : 'FEATURE', summary: `${obs.htHasSup ? 'ho_tro mở được panel Hỗ trợ: «' + (obs.htSupPanel || '').slice(0, 200) + '» nhưng không có yêu cầu để xử lý' : 'ho_tro không thấy icon Hỗ trợ / chưa vào phòng'}; nhánh (a) Nhắn tin ${msgOpen ? 'mở được' : 'chưa phát triển'}. ${summary}`, evidence: evid, need: 'Q-HKG-268: ai tạo yêu cầu hỗ trợ; Dev: cho biết cách sinh yêu cầu' });
    for (const id of SUP) rec(id, 'BLOCKED', { blockedCause: supCreate ? 'TOOL' : 'FEATURE', summary: supCreate ? 'có nút tạo yêu cầu trên build này — bước tạo/xử lý chưa tự động hóa trong lượt này; ' + summary : 'Bước 1 kiểm lại: chu_tri mở panel Hỗ trợ không có nút tạo yêu cầu → Blocked «không thấy nút tạo; người tạo yêu cầu là ai chưa rõ» (Q-HKG-268), không Failed (E-05). ' + summary, evidence: evid, need: 'Q-HKG-268 + Dev: cách tạo yêu cầu hỗ trợ' });
  }
  for (const id of ['HKG_NTH_54', 'HKG_NTH_55', 'HKG_NTH_56', 'HKG_NTH_57', 'HKG_NTH_58', 'HKG_NTH_59']) rec(id, 'NOT_RUN', { summary: '[security] lane security chưa được gọi tên trong lượt này — không chạy', need: 'QA gọi tên lane security trong lượt yêu cầu' });
  await ADM.ctx.close().catch(() => null);
  await browser.close();
}
function fs_write(o) { require('fs').writeFileSync(require('path').join(R.OUT, 'OBSERVATION.json'), JSON.stringify(o, null, 2)); }
main().catch(async (e) => { console.error('LỖI CHẠY:', e); R.save(); process.exit(1); });
