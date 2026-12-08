/** Handlers bổ sung wave 5: form tạo phiếu (UI) và phiếu trong phiên. */
const L = require('./w5-lib');
const { sleep, BASE } = L;
const norm = (t) => (t || '').replace(/\s+/g, ' ').trim();
const ROUTE = { votings: '/admin/votings', surveys: '/admin/votings/surveys', my: '/admin/votings/my' };
async function goList(page, route) { await page.goto(BASE + route, { waitUntil: 'networkidle' }); await sleep(1500); }
async function search(page, text) { const s = page.locator('input[type=search], input[placeholder*="Tìm" i]').first(); await s.fill(''); await s.fill(text); await s.press('Enter'); await sleep(2500); }
const rowOf = (page, text) => page.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: text }).first();
async function rowInfo(page, text) {
  const row = rowOf(page, text); if (!(await row.count())) return null;
  return { text: norm(await row.innerText()), btns: await row.locator('button,a').evaluateAll((els) => els.map((b) => b.getAttribute('aria-label') || b.title || b.innerText.trim()).filter(Boolean)) };
}
async function clickRow(page, text, label) {
  const row = rowOf(page, text);
  const aliases = {
    Sửa: ['Sửa', 'Edit', 'Chỉnh sửa'],
    Xóa: ['Xóa', 'Xoá', 'Delete'],
    'Xem kết quả': ['Xem kết quả', 'View', 'View result'],
    'Chạy phiếu': ['Chạy phiếu', 'Run', 'Play'],
    'Tham gia biểu quyết': ['Tham gia biểu quyết', 'Vote'],
  };
  const names = aliases[label] || [label];
  for (const name of names) {
    const b = row.locator(`button[aria-label="${name}"], button[title="${name}"], a[aria-label="${name}"]`).first();
    if (!(await b.count())) continue;
    try { await b.click({ timeout: 8000 }); return true; } catch (_) {}
    try { await b.click({ force: true, timeout: 4000 }); return true; } catch (_) {}
  }
  if (label === 'Sửa') {
    const b = row.locator('button[aria-label="Edit"], button:has(.anticon-edit)').first();
    if (await b.count()) {
      try { await b.click({ timeout: 8000 }); return true; } catch (_) {}
      try { await b.click({ force: true, timeout: 4000 }); return true; } catch (_) {}
    }
  }
  if (label === 'Xóa') {
    const b = row.locator('button[aria-label="Delete"], button:has(.anticon-delete)').first();
    if (await b.count()) {
      try { await b.click({ timeout: 8000 }); return true; } catch (_) {}
      try { await b.click({ force: true, timeout: 4000 }); return true; } catch (_) {}
    }
  }
  return false;
}
async function toasts(page, ms = 3500) {
  const seen = new Set(); const t0 = Date.now();
  while (Date.now() - t0 < ms) { (await page.evaluate(() => [...document.querySelectorAll('.ant-message-notice,.ant-notification-notice')].map((e) => e.innerText.replace(/\s+/g, ' ').trim()))).forEach((x) => x && seen.add(x)); await sleep(250); }
  return [...seen];
}
const confirmShown = (page) => page.evaluate(() => [...document.querySelectorAll('.ant-popconfirm,.ant-modal-confirm,.ant-popover')].some((e) => e.getClientRects().length > 0));
const clickBtn = async (scope, re) => {
  for (const loc of [scope.getByRole('button', { name: re }), scope.locator('button, a, [role=button]').filter({ hasText: re })]) {
    for (let i = (await loc.count()) - 1; i >= 0; i--) if (await loc.nth(i).isVisible().catch(() => false)) { await loc.nth(i).click(); return true; }
  }
  return false;
};
const respOf = (page, method, re, ms = 20000) => page.waitForResponse((r) => r.request().method() === method && re.test(r.url()), { timeout: ms }).catch(() => null);
const DD = '.ant-select-dropdown:not(.ant-select-dropdown-hidden)';
async function pickNth(page, d, idx, text) {
  const sel = d.locator('.ant-select').nth(idx); if (!(await sel.count())) return false;
  await sel.click({ force: true }); await sleep(2000);
  await page.keyboard.type(text.split(' ').slice(-2).join(' '), { delay: 40 }); await sleep(2500);
  const opt = page.locator(DD).last().getByText(text, { exact: false }).first();
  if (!(await opt.count())) return false;
  await opt.click(); await sleep(700);
  await d.locator('.ant-modal-title, .ant-drawer-title').first().click({ force: true }).catch(() => null); await sleep(400);
  return true;
}
const linkOf = async (ctx, sid) => { const r = await ctx.S.adm.api('GET', `/odata/SurveyList?$filter=id eq ${sid}&$select=status,linkItemName,linkItemId`); return ((r.json || {}).value || [])[0] || null; };
const findSid = async (ctx, t) => { const q = await ctx.S.adm.api('GET', `/odata/SurveyList?$filter=startswith(content,'${t.replace(/'/g, "''")}')&$select=id,content`); const v = ((q.json || {}).value || []); return v.length ? v[v.length - 1].id : null; };

/** Dựng phiên Công bố (ngày mai 09:00 — cách wave 4) + phiếu P1 gắn phiên bằng luồng UI. Thử tối đa 3 lần; không gắn được → BLOCKED ENV kèm bằng chứng. */
async function phienCoPhieu(ctx, { suffix = 'P1' } = {}) {
  const { S } = ctx;
  const m = await L.seedMeeting(S.adm, S.ids, S.tpl, { tag: ctx.code, tomorrow: { hh: 9 }, durMin: 120 });
  ctx.part('Setup: phiên Công bố (API, ngày mai 09:00)', true, `trạng thái ${m.statusAfter}`);
  const t = ctx.title(suffix); let sid = null, last = null, tries = 0;
  for (; tries < 3; tries++) {
    last = await L.createSurveyInMeetingUI(S.adm.page, m, t + (tries ? ` v${tries + 1}` : ''));
    sid = await findSid(ctx, t);
    const lk = sid && await linkOf(ctx, sid);
    if (lk && /^Phiên họp/.test(lk.linkItemName || '')) { await ctx.shot(S.adm.page, 'sau-luu-phien'); return { m, sid, title: t, last, tries: tries + 1 }; }
  }
  await ctx.shot(S.adm.page, 'luu-phien-that-bai');
  ctx.part('Lưu phiên gắn phiếu (setup)', false, `3/3 lần: toast ${JSON.stringify(last.toasts)} · PUT ${JSON.stringify(last.put).slice(0, 160)} · phiếu vẫn «Độc lập»`);
  ctx.blocked('ENV', 'Không gắn được phiếu vào phiên: PUT /api/meeting-config có SurveyIds trả HTTP 200 nhưng kết nối bị ngắt (net::ERR_QUIC/HTTP2_PROTOCOL_ERROR), UI báo «Cập nhật phiên họp thất bại»; lưu phiên KHÔNG kèm phiếu thì thành công — Unknown/Environment, cần dev xem log server');
}

const H = {};

// ─── PLQ_88 · tạo phiếu độc lập qua form, Hoàn thành ───
H.PLQ_88 = async (ctx) => {
  const p = ctx.S.adm.page; const t = ctx.title();
  await goList(p, ROUTE.surveys);
  await clickBtn(p, /Thêm mới/); await sleep(3000);
  const d = p.locator('.ant-modal-container, .ant-modal-content, .ant-drawer-content').filter({ hasText: /phiếu biểu quyết/i }).last();
  await d.locator('input[maxlength="256"]').first().fill(t);
  await d.locator('.ant-radio-wrapper').filter({ hasText: /Chọn thời gian biểu quyết/ }).first().click(); await sleep(600);
  const addon = (x) => d.locator('.ant-input-group-wrapper, .ant-input-number-group-wrapper, .ant-space-compact, .ant-input-group').filter({ hasText: new RegExp('^\\s*' + x + '\\s*$') }).locator('input').first();
  await addon('giờ').fill('1').catch(() => null); await addon('phút').fill('0').catch(() => null);
  const okOp = await pickNth(p, d, 1, L.NAME.chu_tri); const okVt = await pickNth(p, d, 2, L.NAME.thanh_vien);
  ctx.part('Chọn được Người điều hành / người biểu quyết trên form', okOp && okVt, `điều hành=${okOp}, biểu quyết=${okVt}`);
  await d.locator('textarea[id^="q-content"]').first().fill('QA vấn đề 1 PLQ_88');
  await ctx.shot(p, 'form-da-dien');
  const rp = respOf(p, 'POST', /\/api\/survey$/);
  await clickBtn(d, /Hoàn thành/);
  const tt = await toasts(p, 3500); const rr = await rp;
  await ctx.shot(p, 'sau-hoan-thanh');
  ctx.part('Toast «Tạo phiếu biểu quyết thành công»', tt.some((x) => /Tạo phiếu biểu quyết thành công/.test(x)), tt.join(' | '));
  const u = p.url();
  ctx.part('Form ở lại URL ?surveyId=…&command=Edit', /surveyId=/.test(u) && /command=Edit/.test(u), u.replace(BASE, ''));
  const lab = norm(await d.innerText().catch(() => ''));
  ctx.part('Nhãn «Hoạt động» (D-28)', /Hoạt động/.test(lab));
  ctx.part('POST /api/survey 2xx', rr && rr.status() < 300, rr ? `HTTP ${rr.status()}` : 'không bắt được');
  await clickBtn(d, /^(Hủy|Huỷ)$/).catch(() => null); await sleep(800);
  await goList(p, ROUTE.surveys); await search(p, t);
  const info = await rowInfo(p, t); await ctx.shot(p, 'luoi');
  ctx.part('Đúng 1 dòng: Người tạo admin, Nơi sử dụng «Độc lập», «Hoạt động»', !!info && /Độc lập/.test(info.text) && /Hoạt động/.test(info.text), info && info.text);
};

// ─── PLP_16 · tạo phiếu trong phiên, bật đồng bộ ───
H.PLP_16 = async (ctx) => {
  const { S } = ctx; const p = S.adm.page;
  const m = await L.seedMeeting(S.adm, S.ids, S.tpl, { tag: ctx.code, tomorrow: { hh: 9 }, durMin: 120 });
  ctx.part('Setup: phiên Công bố', true, `trạng thái ${m.statusAfter}`);
  const t = ctx.title('P1'); let body = null;
  p.on('request', (r) => { if (r.method() === 'POST' && /\/api\/survey$/.test(r.url())) { try { body = JSON.parse(r.postData()); } catch (_) {} } });
  const out = await L.createSurveyInMeetingUI(p, m, t);
  const names = (a) => (a || []).map((x) => x.displayName).sort();
  ctx.part('Người điều hành = Chủ trì + Thư ký (Observed; lệch spec QLPLYK_74 → Spec mismatch, không kết luận bug)', !!body && JSON.stringify(names(body.supervisors)) === JSON.stringify(['QA-AUTOTEST Chủ trì', 'QA-AUTOTEST Thư ký']), body ? JSON.stringify(names(body.supervisors)) : 'không bắt được request');
  ctx.part('Người biểu quyết = Thành viên + Hỗ trợ', !!body && JSON.stringify(names(body.participants)) === JSON.stringify(['QA-AUTOTEST Hỗ trợ', 'QA-AUTOTEST Thành viên']), body ? JSON.stringify(names(body.participants)) : '');
  ctx.part('Toast «Tạo phiếu biểu quyết thành công»', out.toasts.some((x) => /Tạo phiếu biểu quyết thành công/.test(x)), out.toasts.join(' | '));
  const ok = out.toasts.some((x) => /Cập nhật phiên họp thành công/.test(x));
  ctx.part('Toast «Cập nhật phiên họp thành công» khi Lưu phiên', ok, `${out.toasts.join(' | ')} · PUT ${JSON.stringify(out.put).slice(0, 140)}`);
  await ctx.shot(p, 'sau-luu');
  const sid = await findSid(ctx, t); const lk = sid && await linkOf(ctx, sid);
  ctx.part('Phiếu P1 «Hoạt động», Nơi sử dụng «Phiên họp: …»', !!lk && lk.status === 'Active' && /^Phiên họp/.test(lk.linkItemName || ''), lk ? `${lk.status} · ${lk.linkItemName}` : 'không thấy phiếu');
};

// ─── PLP_08 · chọn phiếu độc lập từ danh sách vào phiên ───
H.PLP_08 = async (ctx) => {
  const { S } = ctx; const p = S.adm.page;
  const r = await S.adm.api('POST', '/api/survey', L.surveyBody(S.ids, { title: ctx.title('P1') }));
  const sid = r.json && r.json.id; ctx.part('Setup: phiếu độc lập', r.status === 200, `HTTP ${r.status}`);
  const lk0 = await linkOf(ctx, sid); ctx.part('Nơi sử dụng ban đầu «Độc lập»', lk0 && lk0.linkItemName === 'Độc lập', lk0 && lk0.linkItemName);
  const m = await L.seedMeeting(S.adm, S.ids, S.tpl, { tag: ctx.code, tomorrow: { hh: 9 }, durMin: 120 });
  ctx.part('Setup: phiên Công bố', true, `trạng thái ${m.statusAfter}`);
  await p.goto(BASE + '/admin/meetings', { waitUntil: 'networkidle' }); await sleep(1500);
  await search(p, m.title);
  await rowOf(p, m.title).locator('button[aria-label="Sửa"]').first().click(); await sleep(4000);
  await p.locator('.ant-tabs-tab').filter({ hasText: /^\s*Phiếu lấy ý kiến\s*$/ }).first().click(); await sleep(1500);
  await clickBtn(p, /Chọn từ danh sách/); await sleep(2500);
  const dr = p.locator('[role=dialog]').last();
  const s = dr.locator('input[type=search], input[placeholder*="Tìm" i]').first();
  if (await s.count()) { await s.fill(ctx.title('P1')); await s.press('Enter'); await sleep(2500); }
  await ctx.shot(p, 'ngan-keo');
  const card = dr.locator('*').filter({ hasText: ctx.title('P1') }).last();
  ctx.part('Thấy phiếu trong ngăn kéo «Chọn từ danh sách phiếu»', (await card.count()) > 0);
  await card.click().catch(() => null); await sleep(600);
  await clickBtn(dr, /Xác nhận/); await sleep(1500);
  await ctx.shot(p, 'sau-xac-nhan');
  const gridRows = await p.locator('.ant-table-tbody tr.ant-table-row').evaluateAll((rs) => rs.map((x) => x.innerText.replace(/\s+/g, ' ')));
  ctx.part('Phiếu hiện ở lưới tab', gridRows.some((x) => x.includes(ctx.title('P1'))), gridRows.join(' || ').slice(0, 200));
  const pr = respOf(p, 'PUT', /meeting-config\/[0-9a-f-]+$/);
  await clickBtn(p, /^\s*Lưu\s*$/); const tt = await toasts(p, 4000); await pr;
  ctx.part('Toast «Cập nhật phiên họp thành công»', tt.some((x) => /Cập nhật phiên họp thành công/.test(x)), tt.join(' | '));
  const lk = await linkOf(ctx, sid);
  ctx.part('Cột Nơi sử dụng «Phiên họp: <tên phiên>»', !!lk && lk.linkItemName === 'Phiên họp: ' + m.title, lk && lk.linkItemName);
  await goList(p, ROUTE.surveys); await search(p, ctx.title('P1')); await ctx.shot(p, 'luoi-phieu');
};

// ─── panel chu_tri / màn chờ ───
async function panelRows(ctx, who, meetingId, sid, title) {
  const p = ctx.S.sess[who].page;
  await p.goto(`${BASE}/admin/meetings?administrationMeetingId=${meetingId}`, { waitUntil: 'networkidle' }); await sleep(4000);
  await p.locator('.ant-tabs-tab, [role=tab]').filter({ hasText: /^\s*Phiếu biểu quyết\s*$/ }).first().click().catch(() => null); await sleep(2500);
  const row = p.locator('.ant-table-tbody tr').filter({ hasText: title }).first();
  const info = (await row.count()) ? { text: norm(await row.innerText()), btns: await row.locator('button,a').evaluateAll((els) => els.map((b) => b.getAttribute('aria-label') || b.title || b.innerText.trim()).filter(Boolean)) } : null;
  return { p, info };
}
const attend = (ctx, who, mid) => ctx.S.sess[who].api('POST', `/api/meeting/${mid}/attend-meeting`, {});

H.PLP_35 = async (ctx) => {
  const { S } = ctx; const ph = await phienCoPhieu(ctx);
  const { p, info } = await panelRows(ctx, 'chu_tri', ph.m.id, ph.sid, ph.title);
  await ctx.shot(p, 'panel-truoc-xac-nhan');
  ctx.part('Setup: P1 «Hoạt động» ở panel của chu_tri', !!info && /Hoạt động/.test(info.text), info && info.text);
  ctx.part('Ghi nhận cách chặn (PENDING Q-HKG-184 — không chấm): nút ở dòng', undefined, info ? `[${info.btns.join(', ') || 'không có nút'}]` : 'không thấy dòng');
  if (info && info.btns.includes('Chạy phiếu')) { await p.locator('.ant-table-tbody tr').filter({ hasText: ph.title }).first().locator('button[aria-label="Chạy phiếu"]').click().catch(() => null); await sleep(2500); }
  const st = await linkOf(ctx, ph.sid); const full = (await S.adm.api('GET', `/odata/SurveyList?$filter=id eq ${ph.sid}&$select=status`)).json.value[0];
  ctx.part('Phiếu vẫn «Hoạt động», không chạy được khi chưa xác nhận tham gia (D-04 mục 3)', full.status === 'Active', `status ${full.status}`);
  void st;
};

H.PLP_36 = async (ctx) => {
  const { S } = ctx; const ph = await phienCoPhieu(ctx);
  const a = await attend(ctx, 'chu_tri', ph.m.id); ctx.part('Setup: chu_tri xác nhận tham gia', a.status === 200, `HTTP ${a.status}`);
  const { p, info } = await panelRows(ctx, 'chu_tri', ph.m.id, ph.sid, ph.title);
  await ctx.shot(p, 'panel-truoc-chay');
  ctx.part('P1 có nút «Chạy phiếu»', !!info && info.btns.includes('Chạy phiếu'), info && info.btns.join(','));
  const rp = respOf(p, 'PUT', /\/api\/survey\/run\//);
  await p.locator('.ant-table-tbody tr').filter({ hasText: ph.title }).first().locator('button[aria-label="Chạy phiếu"]').click().catch(() => null);
  const tt = await toasts(p, 3000); const rr = await rp; await ctx.shot(p, 'sau-chay');
  ctx.part('PUT /api/survey/run/:id trả 200', rr && rr.status() === 200, rr ? `HTTP ${rr.status()}` : 'không bắt được');
  const after = await panelRows(ctx, 'chu_tri', ph.m.id, ph.sid, ph.title); await ctx.shot(after.p, 'panel-sau-chay');
  ctx.part('P1 «Đang biểu quyết»', !!after.info && /Đang biểu quyết/.test(after.info.text), after.info && after.info.text);
  ctx.part('Dòng có «Đóng phiếu» và «Xem kết quả»', !!after.info && after.info.btns.includes('Đóng phiếu') && after.info.btns.includes('Xem kết quả'), after.info && after.info.btns.join(','));
  ctx.part('Chép mọi nút khác (không chấm)', undefined, `${after.info && after.info.btns.join(', ')} · toast ${tt.join(' | ')}`);
};

H.PLP_46 = async (ctx) => {
  const { S } = ctx; const ph = await phienCoPhieu(ctx);
  const a = await attend(ctx, 'chu_tri', ph.m.id); ctx.part('Setup: chu_tri xác nhận tham gia', a.status === 200, `HTTP ${a.status}`);
  const r = await S.sess.chu_tri.api('PUT', '/api/survey/run/' + ph.sid, {}); ctx.part('Setup: chu_tri Chạy phiếu', r.status === 200, `HTTP ${r.status}`);
  const tp = S.sess.thanh_vien.page;
  await tp.goto(`${BASE}/admin/scheduler?meetingId=${ph.m.id}`, { waitUntil: 'networkidle' }); await sleep(4500);
  await tp.getByText('Phiếu lấy ý kiến', { exact: true }).first().click().catch(() => null); await sleep(2500);
  const row = tp.locator('.ant-table-tbody tr').filter({ hasText: ph.title }).first();
  const info = (await row.count()) ? { text: norm(await row.innerText()), btns: await row.locator('button,a').evaluateAll((els) => els.map((b) => b.getAttribute('aria-label') || b.title || b.innerText.trim()).filter(Boolean)) } : null;
  await ctx.shot(tp, 'man-cho-chua-xac-nhan');
  ctx.part('thanh_vien (chưa xác nhận) thấy phiếu «Đang biểu quyết» ở màn chờ', !!info && /Đang biểu quyết/.test(info.text), info && info.text);
  ctx.part('Ghi nhận cách chặn (PENDING Q-HKG-184 — không chấm): nút ở dòng', undefined, info ? `[${info.btns.join(', ') || 'không có nút'}]` : 'không thấy dòng');
  const none = !info || info.btns.length === 0;
  let gui = null;
  if (!none) { await row.locator('button').first().click().catch(() => null); await sleep(2000); await ctx.shot(tp, 'bam-thu'); }
  const full = await ctx.S.adm.api('GET', `/odata/my-surveys?$filter=userId eq ${S.ids.thanh_vien} and id eq ${ph.sid}`); void gui; void full;
  const resp = await S.adm.api('GET', `/odata/SurveyResponse?$filter=surveyId eq ${ph.sid}`);
  const n = ((resp.json || {}).value || []).length;
  ctx.part('Không gửi được phiếu khi chưa xác nhận tham gia (D-04 mục 3): số phản hồi = 0', n === 0, `số phản hồi ${n}`);
};

H.PLP_47 = async (ctx) => {
  const { S } = ctx; const ph = await phienCoPhieu(ctx);
  await attend(ctx, 'chu_tri', ph.m.id);
  const r = await S.sess.chu_tri.api('PUT', '/api/survey/run/' + ph.sid, {}); ctx.part('Setup: chu_tri xác nhận tham gia + Chạy phiếu', r.status === 200, `HTTP ${r.status}`);
  const a = await attend(ctx, 'thanh_vien', ph.m.id); ctx.part('Setup: thanh_vien xác nhận tham gia', a.status === 200, `HTTP ${a.status}`);
  const before = await panelRows(ctx, 'chu_tri', ph.m.id, ph.sid, ph.title); await ctx.shot(before.p, 'panel-truoc-bq');
  ctx.part('Panel: «Đã biểu quyết 0» trước khi gửi', !!before.info, before.info && before.info.text);
  const s = (await S.adm.api('GET', `/odata/SurveyList?$filter=id eq ${ph.sid}&$select=id`)).json.value[0];
  void s;
  // lấy id đáp án từ my-surveys-detail của thanh_vien
  const dtl = await S.sess.thanh_vien.api('GET', `/odata/my-surveys-detail?id=${ph.sid}`);
  const ans = JSON.stringify(dtl.json || {}).match(/"content":"Đồng ý"[^}]*?"id":"([0-9a-f-]{36})"|"id":"([0-9a-f-]{36})"[^{}]*"content":"Đồng ý"/);
  const aid = ans && (ans[1] || ans[2]);
  const tp = S.sess.thanh_vien.page;
  await goList(tp, ROUTE.my); await search(tp, ph.title);
  const okOpen = await clickRow(tp, ph.title, 'Tham gia biểu quyết'); await sleep(2500);
  ctx.part('Mở được «Tham gia biểu quyết» (đã xác nhận tham gia)', okOpen);
  await tp.locator('.ant-radio-wrapper').filter({ hasText: /^\s*Đồng ý\s*$/ }).first().click().catch(() => null); await sleep(500);
  const rp = respOf(tp, 'POST', /\/api\/survey-response/);
  await clickBtn(tp, /Gửi phiếu/); const tt = await toasts(tp, 3000); const rr = await rp; await ctx.shot(tp, 'sau-gui');
  ctx.part('Gửi thành công (POST /api/survey-response 200)', rr && rr.status() === 200, rr ? `HTTP ${rr.status()}` : 'không bắt được');
  const after = await panelRows(ctx, 'chu_tri', ph.m.id, ph.sid, ph.title);
  await ctx.shot(after.p, 'panel-sau-bq');
  const txt = norm(await after.p.evaluate(() => document.body.innerText));
  ctx.part('Panel chu_tri: «Đã biểu quyết 1» (chép nguyên văn %; PENDING Q-HKG-178 về mẫu số)', /Đã biểu quyết\s*1/.test(txt), (txt.match(/Đã biểu quyết[^A-Za-z]{0,30}/) || [''])[0] + ' · toast ' + tt.join('|'));
  void aid;
};

H.PLP_48 = async (ctx) => {
  const { S } = ctx; const ph = await phienCoPhieu(ctx);
  await attend(ctx, 'chu_tri', ph.m.id);
  const r = await S.sess.chu_tri.api('PUT', '/api/survey/run/' + ph.sid, {}); ctx.part('Setup: chu_tri xác nhận tham gia + Chạy phiếu', r.status === 200, `HTTP ${r.status}`);
  const tp = S.sess.thanh_vien.page;
  await goList(tp, ROUTE.my); await search(tp, ph.title);
  const info = await rowInfo(tp, ph.title); await ctx.shot(tp, 'phieu-cua-toi');
  ctx.part('Phiếu của phiên có hiện ở «Phiếu của tôi» — chép nút', !!info, info ? `[${info.btns.join(', ')}] ${info.text}` : 'không có dòng');
  let opened = false;
  if (info && info.btns.includes('Tham gia biểu quyết')) {
    await clickRow(tp, ph.title, 'Tham gia biểu quyết'); await sleep(2500); opened = true;
    await tp.locator('.ant-radio-wrapper').filter({ hasText: /^\s*Đồng ý\s*$/ }).first().click().catch(() => null);
    await clickBtn(tp, /Gửi phiếu/); const tt = await toasts(tp, 3000); await ctx.shot(tp, 'bam-thu-gui');
    ctx.part('Thử «Tham gia biểu quyết» khi chưa xác nhận — chép toast/cách chặn (PENDING Q-HKG-184)', undefined, tt.join(' | ') || '(không toast)');
  } else ctx.part('Cách chặn ở «Phiếu của tôi» (PENDING Q-HKG-184 — không chấm)', undefined, 'không có nút «Tham gia biểu quyết»');
  const n = (((await S.adm.api('GET', `/odata/SurveyResponse?$filter=surveyId eq ${ph.sid}`)).json || {}).value || []).length;
  ctx.part('Không gửi được phiếu khi chưa xác nhận tham gia (D-04 mục 3): số phản hồi = 0', n === 0, `số phản hồi ${n}${opened ? ' (đã bấm thử)' : ''}`);
  const after = await panelRows(ctx, 'chu_tri', ph.m.id, ph.sid, ph.title); await ctx.shot(after.p, 'panel-chu-tri');
  const txt = norm(await after.p.evaluate(() => document.body.innerText));
  ctx.part('Panel chu_tri: Đã biểu quyết 0', /Đã biểu quyết\s*0/.test(txt), (txt.match(/Đã biểu quyết[^A-Za-z]{0,30}/) || ['(không thấy)'])[0]);
};

H._h = { goList, search, rowOf, rowInfo, clickRow, toasts, confirmShown, clickBtn, respOf, pickNth, norm, ROUTE, linkOf, findSid };
module.exports = H;
