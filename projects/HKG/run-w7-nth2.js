/**
 * Wave 7 · Nhắn tin & Hỗ trợ (HKG_NTH_*) — lượt bổ sung: các case chưa có kịch bản ở run-w7-nth.js.
 * Quan sát lại tiên quyết trên build hiện tại, CẢ 4 vai trò (chu_tri, thu_ky, thanh_vien, ho_tro) cùng vào phòng khi phiên tới giờ bắt đầu (KHÔNG bấm Bắt đầu →
 * phiên vẫn «Công bố», xóa được theo Q-HKG-106). Case chat / yêu cầu hỗ trợ chỉ chấm được khi icon + nút tạo có thật; nếu không → BLOCKED(FEATURE) kèm bằng chứng mới.
 * NTH_54–59 [security] KHÔNG chạy (chưa gọi tên lane).
 *   node --use-system-ca projects/HKG/run-w7-nth2.js
 */
const W = require('./w7-lib');
const { L, san } = W;
const R = W.start('nth2', ['admin_A', 'chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro']);
const { rec, shot, created, CLEAN } = R;
const toolBtn = (page, icon) => page.locator(`button:has([aria-label="${icon}"])`).last();
const toast = (page) => page.evaluate(() => [...document.querySelectorAll('.ant-message-notice,.ant-notification-notice,[role=alert]')].map((e) => e.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean).join(' | '));
const toolbar = (page) => page.locator('button [aria-label]').evaluateAll((es) => es.filter((e) => e.getBoundingClientRect().top > 760).map((e) => e.getAttribute('aria-label')));
async function join(page, id) {
  await page.goto(`${L.BASE}/admin/meetings/scheduler?meetingId=${id}`, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => null); await page.waitForTimeout(4000);
  await L.btn(page, /^Xác nhận tham gia$/); await page.waitForTimeout(1500); await L.dlgBtn(page, /^(Đồng ý|Xác nhận|OK)$/); await page.waitForTimeout(2000);
  return L.btn(page, /Tham gia phiên họp/);
}

async function main() {
  await W.envGate();
  const browser = await L.chromium.launch({ headless: true });
  const ADM = await L.login(browser, 'admin_A'); const IDS = {};
  for (const a of ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro']) IDS[a] = ((await ADM.api('GET', '/api/identity/users/by-username/' + encodeURIComponent(L.loadAlias(a).user))).json || {}).id;
  const TPL = await L.findTemplate(ADM); const obs = {}; let m = null; const S = {};
  try {
    m = await L.seedMeeting(ADM, IDS, TPL, { tag: 'NTH2', startInMin: 3, durMin: 90 }); created.push({ id: m.id, title: m.title });
    for (const a of ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro']) { S[a] = await L.login(browser, a); obs[a] = { joinBtn: await join(S[a].page, m.id) }; }
    const wait = m.realStart.getTime() - Date.now() + 40e3; if (wait > 0) { console.log('… chờ', Math.round(wait / 1000), 's tới giờ bắt đầu'); await L.sleep(wait); }
    for (const a of Object.keys(S)) { const p = S[a].page; await p.reload({ waitUntil: 'networkidle' }).catch(() => null); await p.waitForTimeout(7000); const o = obs[a]; o.url = new URL(p.url()).pathname; const roomText = await L.bodyText(p); o.inRoom = /Bắt đầu phiên họp|Điểm danh\/Chưa điểm danh/.test(roomText); o.waiting = /Tham gia phiên họp/.test(roomText) && !o.inRoom; o.tools = await toolbar(p); o.shot = await shot(p, 'NTH2', a + '-phong');
      const mb = toolBtn(p, 'message'); o.hasMsg = await mb.count(); if (o.hasMsg) { await mb.click().catch(() => null); await p.waitForTimeout(800); o.msgToast = await toast(p); await p.waitForTimeout(2200); o.msgPanel = san((await p.locator('.ant-drawer-content, .ant-modal-content').allInnerTexts()).join(' | ')).slice(0, 300); o.msgShot = await shot(p, 'NTH2', a + '-nhan-tin'); }
      const sb = toolBtn(p, 'customer-service'); o.hasSup = await sb.count(); if (o.hasSup) { await sb.click().catch(() => null); await p.waitForTimeout(2500); o.supPanel = san(((await L.bodyText(p)).match(/Hỗ trợ Tất cả.{0,200}/) || [''])[0]); o.supCreate = await p.getByRole('button', { name: /Thêm yêu cầu|Gửi yêu cầu|Thêm mới|Tạo yêu cầu/ }).count(); o.supInput = await p.locator('textarea:visible, input[placeholder*="yêu cầu" i]:visible').count(); o.supShot = await shot(p, 'NTH2', a + '-ho-tro'); } }
  } catch (e) { obs.error = e.message.split('\n')[0]; obs.cause = W.causeOf(e); }
  finally {
    for (const s of Object.values(S)) await s.ctx.close().catch(() => null);
    if (m) { const r = await L.cleanupMeeting(ADM, m.id, m.title); CLEAN.push({ id: m.id, title: m.title.replace(new RegExp(L.RUN_ID), '<RUN_ID>'), ...r, verdict: r.left === 0 ? 'sạch' : 'CLEANUP_FAILED' }); }
    R.save();
  }
  require('fs').writeFileSync(require('path').join(R.OUT, 'OBSERVATION.json'), JSON.stringify(obs, null, 2)); console.log(JSON.stringify(obs, null, 1).slice(0, 3000));
  const roles = ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro']; const anyMsgOpen = roles.some((a) => obs[a] && obs[a].msgPanel && obs[a].msgPanel.length > 20 && !/đang phát triển/i.test(obs[a].msgToast || ''));
  const anyCreate = roles.some((a) => obs[a] && (obs[a].supCreate || obs[a].supInput)); const inRoomAny = roles.filter((a) => obs[a] && obs[a].inRoom && (obs[a].tools || []).length);
  const evid = roles.map((a) => obs[a] && obs[a].shot).filter(Boolean);
  const where = (a) => (obs[a] && obs[a].inRoom ? 'trong phòng' : (obs[a] && obs[a].waiting ? 'màn chờ, nút Tham gia phiên họp không vào được' : 'KHÔNG vào phòng'));
  const line = (a) => `${a}: ${where(a)}; thanh công cụ [${((obs[a] && obs[a].tools) || []).join(',')}]; Nhắn tin icon=${obs[a] && obs[a].hasMsg ? 'có' : 'KHÔNG'}${obs[a] && obs[a].msgToast ? ' toast «' + obs[a].msgToast + '»' : ''}; Hỗ trợ icon=${obs[a] && obs[a].hasSup ? 'có' : 'KHÔNG'}, nút/ô tạo yêu cầu=${obs[a] && (obs[a].supCreate || obs[a].supInput) ? 'có' : 'KHÔNG'}`;
  const summary = roles.map(line).join(' || ');
  if (obs.error && !inRoomAny.length) { const ids = ['03', '04', '08', '11', '13', '14', '15', '16', '17', '18', '19', '21', '22', '23', '27', '28', '29', '30', '32', '33', '34', '36', '37', '38', '39', '40', '41', '42', '43', '47', '48', '50', '51', '52', '60', '61', '62', '63']; for (const n of ids) rec('HKG_NTH_' + n, 'BLOCKED', { blockedCause: obs.cause || 'TOOL', summary: (obs.cause === 'ENV' ? 'sự cố môi trường: ' : 'lỗi dụng cụ khi vào phòng: ') + obs.error }); }
  else {
    rec('HKG_NTH_03', 'RECORDED', { summary: `panel Nhắn tin: ${anyMsgOpen ? 'mở được' : 'KHÔNG có / không mở'}; panel Hỗ trợ chu_tri: «${((obs.chu_tri && obs.chu_tri.supPanel) || '').slice(0, 180)}» — chính tả/căn lề đọc bằng người; ${summary}`, evidence: [obs.chu_tri && obs.chu_tri.supShot].filter(Boolean) });
    rec('HKG_NTH_04', 'RECORDED', { summary: `thu_ky: ${line('thu_ky')}${obs.thu_ky && obs.thu_ky.hasSup ? '; panel Hỗ trợ: «' + (obs.thu_ky.supPanel || '').slice(0, 160) + '»' : ''}`, evidence: [obs.thu_ky && obs.thu_ky.shot, obs.thu_ky && obs.thu_ky.supShot].filter(Boolean) });
    rec('HKG_NTH_63', 'RECORDED', { summary: `bấm icon «Trò chuyện» (message): ${roles.map((a) => `${a}: icon ${obs[a] && obs[a].hasMsg ? 'có, toast «' + (obs[a].msgToast || '') + '», panel ' + (obs[a].msgPanel ? 'mở' : 'không mở') : 'KHÔNG có'}`).join('; ')}; URL sau bấm giữ ${obs.chu_tri && obs.chu_tri.url}`, evidence: evid });
    const CHAT = ['08', '11', '13', '14', '15', '16', '17', '18', '19', '21', '22', '23', '27', '28', '29', '30', '32', '33', '34', '36', '37', '38', '39', '40', '41', '42', '43', '60', '62'];
    const SUP = ['47', '48', '50', '51', '52', '61'];
    for (const n of CHAT) rec('HKG_NTH_' + n, 'BLOCKED', { blockedCause: anyMsgOpen ? 'TOOL' : 'FEATURE', summary: anyMsgOpen ? 'panel Nhắn tin MỞ ĐƯỢC trên build này nhưng bước chat chưa tự động hóa — ' + summary : 'Bước 1 kiểm lại trên 4 vai trò: không vai trò nào có panel Nhắn tin dùng được (icon «message» không có / chỉ toast «đang phát triển») → tiên quyết «tính năng chưa phát triển» (cần BA xác nhận) — ' + summary, evidence: evid });
    for (const n of SUP) rec('HKG_NTH_' + n, 'BLOCKED', { blockedCause: anyCreate ? 'TOOL' : 'FEATURE', summary: anyCreate ? 'có nút/ô tạo yêu cầu hỗ trợ trên build này nhưng bước chưa tự động hóa — ' + summary : 'Bước 1 kiểm lại: không vai trò nào có nút/ô tạo yêu cầu hỗ trợ trong panel Hỗ trợ (chỉ xem danh sách) → không tạo được yêu cầu — ' + summary, evidence: evid });
  }
  for (const n of ['54', '55', '56', '57', '58', '59']) rec('HKG_NTH_' + n, 'NOT_RUN', { summary: '[security] lane security chưa được gọi tên trong lượt này — không chạy' });
  await ADM.ctx.close().catch(() => null); await browser.close();
  const c = (s) => R.results.filter((r) => r.status === s).length;
  const md = [`# Báo cáo wave 7 · Nhắn tin & Hỗ trợ (lượt bổ sung)`, '', '## Dấu vân tay môi trường', `- URL: ${R.FP.url} · Run ID ${R.FP.runId} · ${R.FP.started} → ${new Date().toISOString()}`, `- Tài khoản (alias): ${R.FP.accounts.join(', ')} · lane: ${R.FP.lane} · security: ${R.FP.security}`, `- Tiến độ: ${R.results.length} case · RECORDED ${c('RECORDED')} · BLOCKED ${c('BLOCKED')} · NOT_RUN ${c('NOT_RUN')}`, `- Dọn: ${CLEAN.map((x) => `${x.title}: ${x.verdict}`).join('; ')}`, `- Quan sát: ${summary}`, ''];
  for (const st of ['BLOCKED', 'RECORDED', 'NOT_RUN']) { const rs = R.results.filter((r) => r.status === st); if (!rs.length) continue; md.push(`## ${st}`); for (const r of rs) md.push(`### ${r.id}${r.blockedCause ? ' · ' + r.blockedCause : ''}`, `- ${r.summary.slice(0, 600)}`, ''); }
  require('fs').writeFileSync(require('path').join(R.OUT, 'BATCH-REPORT.md'), md.join('\n')); console.log('Báo cáo:', R.OUT);
}
main().catch(async (e) => { console.error('LỖI CHẠY:', e); R.save(); process.exit(1); });
