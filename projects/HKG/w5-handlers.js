/** Kịch bản từng case wave 5 (HKG · iMeeting). Mỗi handler nhận ctx từ run-wave5.js; chấm bằng ctx.part(nhãn, ok, chi tiết). */
const L = require('./w5-lib');
const { sleep, BASE, NAME } = L;
const ROUTE = { votings: '/admin/votings', surveys: '/admin/votings/surveys', my: '/admin/votings/my' };

// ───────── tiện ích UI ─────────
const norm = (t) => (t || '').replace(/\s+/g, ' ').trim();
async function goList(page, route) {
  const pathOnly = route.split('?')[0];
  await page.goto(BASE + route, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
  await sleep(1500);
  if (!String(page.url() || '').includes(pathOnly)) {
    await page.goto(BASE + route, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
    await sleep(2000);
  }
}
async function search(page, text) {
  const s = page.locator('input[type=search], input[placeholder*="Tìm" i]').first();
  if (!(await s.count())) return false;
  try {
    await s.fill('', { timeout: 8000 });
    await s.fill(text, { timeout: 8000 });
    await s.press('Enter');
  } catch (_) {
    try { await s.click({ force: true, timeout: 4000 }); await page.keyboard.type(text, { delay: 10 }); await page.keyboard.press('Enter'); } catch (_) { return false; }
  }
  await sleep(2500);
  return true;
}
const rowOf = (page, text) => page.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: text }).first();
async function rowInfo(page, text) {
  const row = rowOf(page, text);
  if (!(await row.count())) return null;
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
  // UI icon-only (anticon) — fallback theo nhãn nghiệp vụ
  if (label === 'Sửa') {
    const b = row.locator('button:has(.anticon-edit), a:has(.anticon-edit)').first();
    if (await b.count()) {
      try { await b.click({ timeout: 8000 }); return true; } catch (_) {}
      try { await b.click({ force: true, timeout: 4000 }); return true; } catch (_) {}
    }
  }
  if (label === 'Xóa') {
    const b = row.locator('button:has(.anticon-delete), a:has(.anticon-delete)').first();
    if (await b.count()) {
      try { await b.click({ timeout: 8000 }); return true; } catch (_) {}
      try { await b.click({ force: true, timeout: 4000 }); return true; } catch (_) {}
    }
  }
  return false;
}
/** Đọc toast trong ms (gom các câu khác nhau). */
async function toasts(page, ms = 3500) {
  const seen = new Set(); const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    const ts = await page.evaluate(() => [...document.querySelectorAll('.ant-message-notice,.ant-notification-notice')].map((e) => e.innerText.replace(/\s+/g, ' ').trim()));
    ts.forEach((x) => x && seen.add(x)); await sleep(250);
  }
  return [...seen];
}
const confirmShown = (page) => page.evaluate(() => [...document.querySelectorAll('.ant-popconfirm,.ant-modal-confirm,.ant-popover')].some((e) => e.getClientRects().length > 0));
const clickBtn = async (scope, re) => {
  for (const loc of [scope.getByRole('button', { name: re }), scope.locator('button, a, [role=button]').filter({ hasText: re })]) {
    for (let i = (await loc.count()) - 1; i >= 0; i--) {
      const b = loc.nth(i);
      if (!(await b.isVisible().catch(() => false))) continue;
      try { await b.click({ timeout: 8000 }); return true; } catch (_) {}
      try { await b.click({ force: true, timeout: 4000 }); return true; } catch (_) {}
    }
  }
  return false;
};
const respOf = (page, method, re, ms = 20000) => page.waitForResponse((r) => r.request().method() === method && re.test(r.url()), { timeout: ms }).catch(() => null);

// ───────── dựng dữ liệu bằng API (setup) ─────────
/** Tạo phiếu độc lập (Hoạt động). opts: {suffix, ops, voters, qs}. Trả {sid,title,yes,no,json}. */
async function mkSurvey(ctx, opts = {}) {
  const t = ctx.title(opts.suffix);
  const r = await ctx.S.adm.api('POST', '/api/survey', L.surveyBody(ctx.S.ids, { title: t, ops: opts.ops || ['chu_tri'], voters: opts.voters || ['thanh_vien'], qs: opts.qs, extra: opts.extra || {} }));
  if (r.status !== 200 || !r.json || !r.json.id) ctx.blocked('DATA', `Không dựng được phiếu (setup): HTTP ${r.status} ${JSON.stringify(r.json || r.text).slice(0, 200)}`);
  const q0 = r.json.voting.questions[0];
  return { sid: r.json.id, title: t, yes: q0.answers[0].id, no: q0.answers[1] && q0.answers[1].id, json: r.json };
}
const runApi = (ctx, who, sid) => ctx.S.sess[who].api('PUT', '/api/survey/run/' + sid, {});
async function voteApi(ctx, who, s, answerId) {
  const uid = ctx.S.ids[who];
  return ctx.S.sess[who].api('POST', '/api/survey-response', { upsertDto: { surveyId: s.sid, answers: [{ answerId, id: L.uid() }], responserId: uid }, responseOwnerIds: [uid], surveyId: s.sid });
}
async function surveyStatus(ctx, sid) { const r = await ctx.S.adm.api('GET', `/odata/SurveyList?$filter=id eq ${sid}&$select=status,linkItemName`); return ((r.json || {}).value || [])[0] || null; }

// ───────── UI: modal kết quả ─────────
async function openResult(ctx, s) {
  const p = ctx.S.adm.page;
  await goList(p, ROUTE.surveys); await search(p, s.title);
  if (!(await clickRow(p, s.title, 'Xem kết quả'))) return false;
  await sleep(2500); return true;
}
const modalText = (p) => p.evaluate(() => { const m = [...document.querySelectorAll('.ant-modal-container,.ant-modal-content,.ant-drawer-content')].filter((e) => e.getClientRects().length).pop(); return m ? m.innerText.replace(/\s+/g, ' ').trim() : ''; });

// ───────── UI: tạo mẫu phiếu ─────────
async function fillMauUI(ctx, p, tieuDe, vd) {
  await goList(p, ROUTE.votings);
  await clickBtn(p, /Thêm mới/); await sleep(2500);
  const d = p.locator('.ant-modal-container, .ant-modal-content, .ant-drawer-content').filter({ hasText: /mẫu phiếu/i }).last();
  await d.locator('input[maxlength="256"]').first().fill(tieuDe);
  for (let i = 0; i < vd.length; i++) {
    if (i > 0) { await clickBtn(d, /Thêm vấn đề/); await sleep(900); }
    const n = i;
    await d.locator('textarea[id^="q-content"]').nth(n).fill(vd[i].content);
    if (vd[i].loai === 'Chọn 1 phương án') {
      await d.locator('.ant-radio-wrapper').filter({ hasText: /Chọn 1 phương án/ }).nth(n).click(); await sleep(700);
      const ans = d.locator('input[id^="answer_"]:not([disabled])');
      const c = await ans.count();
      for (let k = 0; k < vd[i].pa.length; k++) await ans.nth(c - vd[i].pa.length + k).fill(vd[i].pa[k]).catch(() => null);
    }
  }
  return d;
}

// ═════════════════════════ HANDLERS ═════════════════════════
const H = {};

// ─── MP_02 · thanh_vien không vào được «Mẫu phiếu» ───
H.MP_02 = async (ctx) => {
  const { S } = ctx;
  const r = await S.adm.api('POST', '/api/voting', L.VOTING(ctx.title(), [{ content: 'QA vấn đề 1 MP_02' }]));
  ctx.part('Setup: admin_A tạo mẫu đối chứng (API)', r.status === 200, `HTTP ${r.status}`);
  const p = S.sess.thanh_vien.page;
  const nets = [];
  const onResp = (res) => { if (/\/odata\/(VotingList|SurveyList)|\/api\/voting/.test(res.url())) nets.push(`${res.request().method()} ${new URL(res.url()).pathname} ${res.status()}`); };
  p.on('response', onResp);
  await p.goto(BASE + '/admin', { waitUntil: 'networkidle' }); await sleep(1500);
  await p.getByText('Quản lý phiếu', { exact: true }).first().click().catch(() => null); await sleep(900);
  const menu = await p.evaluate(() => [...document.querySelectorAll('a[href]')].filter((a) => /votings/.test(a.getAttribute('href'))).map((a) => a.innerText.trim() + ' => ' + a.getAttribute('href')));
  await ctx.shot(p, 'menu-thanh_vien');
  ctx.part('Menu «Quản lý phiếu» của thanh_vien không có «Mẫu phiếu»', menu.length > 0 && !menu.some((m) => /Mẫu phiếu/.test(m)), menu.join(' | '));
  await p.goto(BASE + '/admin/votings', { waitUntil: 'networkidle' }); await sleep(2000);
  const url = new URL(p.url()).pathname; const txt = norm(await p.evaluate(() => document.body.innerText));
  await ctx.shot(p, 'votings-truc-tiep');
  ctx.part('Mở thẳng /admin/votings → /auth/unauthorized «Không đủ quyền truy cập»', url === '/auth/unauthorized' && /Không đủ quyền truy cập/.test(txt), `URL ${url}`);
  ctx.part('Không thấy tiêu đề mẫu / lưới mẫu', !txt.includes(ctx.title()) && !/Danh sách mẫu phiếu/.test(txt));
  p.off('response', onResp);
  const bad = nets.filter((n) => / 200$/.test(n) && /VotingList/.test(n));
  ctx.part('Không có request danh sách mẫu trả 200', bad.length === 0, nets.join(' ; ') || 'không có request nào');
};

// ─── PLQ_03 · thanh_vien không vào được «Phiếu lấy ý kiến» ───
H.PLQ_03 = async (ctx) => {
  const { S } = ctx;
  const s = await mkSurvey(ctx);
  ctx.part('Setup: phiếu Hoạt động (API)', true, 'HTTP 200');
  const p = S.sess.thanh_vien.page; const nets = [];
  const onResp = (res) => { if (/\/odata\/SurveyList/.test(res.url())) nets.push(`${res.request().method()} ${new URL(res.url()).pathname} ${res.status()}`); };
  p.on('response', onResp);
  await p.goto(BASE + '/admin', { waitUntil: 'networkidle' }); await sleep(1500);
  await p.getByText('Quản lý phiếu', { exact: true }).first().click().catch(() => null); await sleep(900);
  const menu = await p.evaluate(() => [...document.querySelectorAll('a[href]')].filter((a) => /votings/.test(a.getAttribute('href'))).map((a) => a.innerText.trim()));
  await ctx.shot(p, 'menu');
  ctx.part('Menu chỉ có «Phiếu của tôi»', menu.length === 1 && /Phiếu của tôi/.test(menu[0]), menu.join(' | '));
  await p.goto(BASE + ROUTE.surveys, { waitUntil: 'networkidle' }); await sleep(2000);
  const url = new URL(p.url()).pathname; const txt = norm(await p.evaluate(() => document.body.innerText));
  await ctx.shot(p, 'surveys-truc-tiep');
  ctx.part('Mở thẳng /admin/votings/surveys → /auth/unauthorized «Không đủ quyền truy cập»', url === '/auth/unauthorized' && /Không đủ quyền truy cập/.test(txt), `URL ${url}`);
  ctx.part(`Không có dòng ${s.title}`, !txt.includes(s.title));
  p.off('response', onResp);
  ctx.part('Không có request danh sách phiếu trả 200', !nets.some((n) => / 200$/.test(n)), nets.join(' ; ') || 'không có request nào');
};

// ─── MP_47 · lưu mẫu 2 vấn đề ───
H.MP_47 = async (ctx) => {
  const p = ctx.S.adm.page; const t = ctx.title();
  const d = await fillMauUI(ctx, p, t, [
    { content: 'QA vấn đề 1 MP_47' },
    { content: 'QA vấn đề 2 MP_47', loai: 'Chọn 1 phương án', pa: ['QA PA1 MP_47', 'QA PA2 MP_47'] },
  ]);
  await ctx.shot(p, 'truoc-luu');
  const rp = respOf(p, 'POST', /\/api\/voting$/);
  await clickBtn(d, /^\s*Lưu\s*$/);
  const tt = await toasts(p, 3500); const rr = await rp;
  await ctx.shot(p, 'sau-luu');
  ctx.part('Toast «Tạo mới mẫu phiếu biểu quyết thành công.»', tt.some((x) => /Tạo mới mẫu phiếu biểu quyết thành công/.test(x)), tt.join(' | '));
  ctx.part('POST /api/voting trả 200', rr && rr.status() === 200, rr ? `HTTP ${rr.status()}` : 'không bắt được request');
  await goList(p, ROUTE.votings); await search(p, t);
  const info = await rowInfo(p, t);
  await ctx.shot(p, 'luoi');
  ctx.part('Đúng 1 dòng mới ở lưới, Người tạo hiển thị', !!info && (await p.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: t }).count()) === 1, info ? info.text : 'không có dòng');
  if (info) {
    await clickRow(p, t, 'Sửa'); await sleep(2500);
    const m = p.locator('.ant-modal-container, .ant-modal-content, .ant-drawer-content').filter({ hasText: /mẫu phiếu/i }).last();
    const tieude = await m.locator('input[maxlength="256"]').first().inputValue().catch(() => null);
    const nds = await m.locator('textarea[id^="q-content"]').evaluateAll((e) => e.map((x) => x.value));
    const pas = await m.locator('input[id^="answer_"]').evaluateAll((e) => e.map((x) => x.value));
    await ctx.shot(p, 'form-sua');
    ctx.part('Mở Sửa: tiêu đề đúng', tieude === t, tieude);
    ctx.part('Mở Sửa: 2 vấn đề đúng nội dung', nds.length === 2 && nds[0] === 'QA vấn đề 1 MP_47' && nds[1] === 'QA vấn đề 2 MP_47', JSON.stringify(nds));
    ctx.part('Mở Sửa: vấn đề 2 có phương án đúng thứ tự', pas.includes('QA PA1 MP_47') && pas.indexOf('QA PA1 MP_47') < pas.indexOf('QA PA2 MP_47'), JSON.stringify(pas));
    await clickBtn(m, /^(Hủy|Huỷ)$/).catch(() => null);
  }
};

// ─── PLB_01 · Chạy phiếu ───
H.PLB_01 = async (ctx) => {
  const p = ctx.S.adm.page; const s = await mkSurvey(ctx);
  await goList(p, ROUTE.surveys); await search(p, s.title);
  const before = await rowInfo(p, s.title);
  ctx.part('Setup: phiếu Hoạt động có nút «Chạy phiếu»', !!before && before.btns.includes('Chạy phiếu'), before ? before.btns.join(',') : 'không có dòng');
  const rp = respOf(p, 'PUT', /\/api\/survey\/run\//);
  await clickRow(p, s.title, 'Chạy phiếu'); await sleep(500);
  const cf = await confirmShown(p); const tt = await toasts(p, 3000); const rr = await rp;
  await ctx.shot(p, 'sau-chay');
  ctx.part('Không có hộp xác nhận', !cf);
  ctx.part('Toast «Chạy phiếu thành công»', tt.some((x) => /Chạy phiếu thành công/.test(x)), tt.join(' | '));
  ctx.part('PUT /api/survey/run/:id trả 200', rr && rr.status() === 200, rr ? `HTTP ${rr.status()}` : 'không bắt được');
  await goList(p, ROUTE.surveys); await search(p, s.title);
  const after = await rowInfo(p, s.title); await ctx.shot(p, 'dong-sau-chay');
  ctx.part('Trạng thái «Đang biểu quyết»', !!after && /Đang biểu quyết/.test(after.text), after && after.text);
  ctx.part('Có «Xem kết quả», không còn «Chạy phiếu»', !!after && after.btns.includes('Xem kết quả') && !after.btns.includes('Chạy phiếu'), after && after.btns.join(','));
};

// ─── PLB_02 · thanh_vien thấy phiếu ở «Phiếu của tôi» ───
H.PLB_02 = async (ctx) => {
  const s = await mkSurvey(ctx); const r = await runApi(ctx, 'admin_A', s.sid);
  ctx.part('Setup: Chạy phiếu', r.status === 200, `HTTP ${r.status}`);
  const p = ctx.S.sess.thanh_vien.page;
  await goList(p, ROUTE.my); await search(p, s.title);
  const info = await rowInfo(p, s.title); await ctx.shot(p, 'phieu-cua-toi');
  ctx.part('Có dòng ở «Phiếu của tôi»', !!info, info && info.text);
  ctx.part('Trạng thái «Đang biểu quyết»', !!info && /Đang biểu quyết/.test(info.text));
  ctx.part('Có nút «Tham gia biểu quyết»', !!info && info.btns.includes('Tham gia biểu quyết'), info && info.btns.join(','));
};

// ─── PLB_12 · phiếu không gán cho mình không hiện ───
H.PLB_12 = async (ctx) => {
  const a = await mkSurvey(ctx, { ops: ['thu_ky'], voters: ['ho_tro'] });
  const b = await mkSurvey(ctx, { suffix: 'Đối chứng', ops: ['chu_tri'], voters: ['thanh_vien'] });
  for (const x of [a, b]) { const r = await runApi(ctx, 'admin_A', x.sid); ctx.part(`Setup: chạy ${x === a ? 'phiếu A' : 'phiếu Đối chứng'}`, r.status === 200, `HTTP ${r.status}`); }
  const p = ctx.S.sess.thanh_vien.page;
  await goList(p, ROUTE.my); await search(p, ctx.title());
  const ia = await rowInfo(p, a.title + ' ').catch(() => null);
  const rows = await p.locator('.ant-table-tbody tr.ant-table-row').evaluateAll((rs) => rs.map((r) => r.innerText.replace(/\s+/g, ' ').trim()));
  await ctx.shot(p, 'phieu-cua-toi');
  ctx.part('Có dòng «Đối chứng» (gán thanh_vien)', rows.some((r) => r.includes(b.title)), rows.join(' || '));
  ctx.part('Không có phiếu không gán cho thanh_vien', !rows.some((r) => r.includes(a.title) && !r.includes('Đối chứng')), rows.length + ' dòng');
  void ia;
};

// ─── PLB_24 · biểu quyết Đồng ý ───
H.PLB_24 = async (ctx) => {
  const s = await mkSurvey(ctx); await runApi(ctx, 'admin_A', s.sid);
  const p = ctx.S.sess.thanh_vien.page;
  await goList(p, ROUTE.my); await search(p, s.title);
  const ok = await clickRow(p, s.title, 'Tham gia biểu quyết'); await sleep(2500);
  ctx.part('Mở được «Tham gia biểu quyết»', ok);
  await ctx.shot(p, 'modal-bieu-quyet');
  await p.locator('.ant-radio-wrapper').filter({ hasText: /^\s*Đồng ý\s*$/ }).first().click().catch(() => null); await sleep(500);
  const rp = respOf(p, 'POST', /\/api\/survey-response/);
  await clickBtn(p, /Gửi phiếu/); await sleep(500);
  const cf = await confirmShown(p); const tt = await toasts(p, 3000); const rr = await rp;
  await ctx.shot(p, 'sau-gui');
  ctx.part('Không hộp xác nhận', !cf);
  ctx.part('POST /api/survey-response trả 200', rr && rr.status() === 200, rr ? `HTTP ${rr.status()}` : 'không bắt được');
  ctx.part('Ghi chữ toast (chép, không chấm)', undefined, tt.join(' | ') || '(không bắt được toast)');
  await goList(p, ROUTE.my); await search(p, s.title);
  const info = await rowInfo(p, s.title); await ctx.shot(p, 'dong-sau-gui');
  ctx.part('Nút «Xem / sửa phiếu đã gửi»', !!info && info.btns.includes('Xem / sửa phiếu đã gửi'), info && info.btns.join(','));
};

// ─── PLB_40 · kết quả 1/1 100% ───
H.PLB_40 = async (ctx) => {
  const s = await mkSurvey(ctx); await runApi(ctx, 'admin_A', s.sid);
  const v = await voteApi(ctx, 'thanh_vien', s, s.yes); ctx.part('Setup: thanh_vien biểu quyết Đồng ý', v.status === 200, `HTTP ${v.status}`);
  const p = ctx.S.adm.page;
  ctx.part('Mở modal «Xem kết quả»', await openResult(ctx, s));
  const t = await modalText(p); await ctx.shot(p, 'ket-qua');
  ctx.part('Tổng thành phần 1', /Tổng thành phần\D*1\b/.test(t), t.slice(0, 200));
  ctx.part('Đã biểu quyết 1/1 100%', /Đã biểu quyết\s*1\s*\/\s*1\s*100/.test(t), t.slice(0, 160));
  ctx.part('Chưa biểu quyết 0/1 0%', /Chưa biểu quyết\s*0\s*\/\s*1\s*0/.test(t));
  ctx.part('Đồng ý «1/1 — 100.0%»', /1\/1\s*[—-]\s*100(\.0)?%/.test(t));
  ctx.part('Không đồng ý «0/1 — 0%»', /0\/1\s*[—-]\s*0(\.0)?%/.test(t));
};

// ─── PLB_50 · Kết thúc ───
H.PLB_50 = async (ctx) => {
  const s = await mkSurvey(ctx); const r = await runApi(ctx, 'admin_A', s.sid);
  ctx.part('Setup: Chạy phiếu', r.status === 200, `HTTP ${r.status}`);
  const p = ctx.S.adm.page;
  ctx.part('Mở modal «Xem kết quả»', await openResult(ctx, s));
  const rp = respOf(p, 'PUT', /\/api\/survey\/close\//);
  await clickBtn(p, /^\s*Kết thúc\s*$/); await sleep(500);
  const cf = await confirmShown(p); const tt = await toasts(p, 3000); const rr = await rp;
  await ctx.shot(p, 'sau-ket-thuc');
  ctx.part('Không có hộp xác nhận (Observed, Q-HKG-185)', !cf);
  ctx.part('Toast «Đóng phiếu biểu quyết thành công»', tt.some((x) => /Đóng phiếu biểu quyết thành công/.test(x)), tt.join(' | '));
  ctx.part('PUT /api/survey/close/:id trả 200', rr && rr.status() === 200, rr ? `HTTP ${rr.status()}` : 'không bắt được');
  await goList(p, ROUTE.surveys); await search(p, s.title);
  const info = await rowInfo(p, s.title); await ctx.shot(p, 'dong-sau-ket-thuc');
  ctx.part('Trạng thái «Kết thúc»', !!info && /Kết thúc/.test(info.text), info && info.text);
  const tp = ctx.S.sess.thanh_vien.page; await goList(tp, ROUTE.my); await search(tp, s.title);
  const ti = await rowInfo(tp, s.title); await ctx.shot(tp, 'tv-sau-ket-thuc');
  ctx.part('thanh_vien không còn «Tham gia biểu quyết»', !ti || !ti.btns.includes('Tham gia biểu quyết'), ti ? ti.btns.join(',') : 'không có dòng');
};

// ─── PLB_58 · Công bố ───
H.PLB_58 = async (ctx) => {
  const s = await mkSurvey(ctx); await runApi(ctx, 'admin_A', s.sid);
  const c = await ctx.S.adm.api('PUT', '/api/survey/close/' + s.sid, {}); ctx.part('Setup: Kết thúc', c.status === 200, `HTTP ${c.status}`);
  const p = ctx.S.adm.page;
  ctx.part('Mở modal «Xem kết quả»', await openResult(ctx, s));
  const rp = respOf(p, 'PUT', /\/api\/survey\/publish\//);
  await clickBtn(p, /^\s*Công bố\s*$/); await sleep(500);
  const cf = await confirmShown(p); const tt = await toasts(p, 3000); const rr = await rp;
  await ctx.shot(p, 'sau-cong-bo');
  ctx.part('Không hộp xác nhận', !cf);
  ctx.part('PUT /api/survey/publish/:id trả 200', rr && rr.status() === 200, rr ? `HTTP ${rr.status()}` : 'không bắt được');
  const cb = tt.find((x) => /Công bố/.test(x));
  ctx.part('Toast công bố đúng chính tả tiếng Việt (D-29)', !!cb && !/kết của của|của của/.test(cb), `toast thực tế: «${cb || tt.join(' | ')}»`);
  await goList(p, ROUTE.surveys); await search(p, s.title);
  const info = await rowInfo(p, s.title); await ctx.shot(p, 'dong-sau-cong-bo');
  ctx.part('Trạng thái «Đã công bố»', !!info && /Đã công bố/.test(info.text), info && info.text);
};

// ─── PLQ_111 · xóa phiếu Đang biểu quyết ───
H.PLQ_111 = async (ctx) => {
  const s = await mkSurvey(ctx); const r = await runApi(ctx, 'admin_A', s.sid);
  ctx.part('Setup: Chạy phiếu → Đang biểu quyết', r.status === 200, `HTTP ${r.status}`);
  const p = ctx.S.adm.page;
  await goList(p, ROUTE.surveys); await search(p, s.title);
  ctx.part('Có icon Xóa trên dòng', await clickRow(p, s.title, 'Xóa')); await sleep(900);
  await ctx.shot(p, 'popconfirm');
  const dr = p.waitForResponse((x) => x.request().method() === 'DELETE' && /\/api\/survey\//.test(x.url()), { timeout: 15000 }).catch(() => null);
  const pop = p.locator('.ant-popconfirm, .ant-popover').filter({ hasText: /Xóa/ }).last();
  await pop.getByRole('button', { name: /^\s*Xóa\s*$/ }).click().catch(() => null);
  const tt = await toasts(p, 3000); const rr = await dr;
  await ctx.shot(p, 'sau-xoa');
  ctx.part('Chữ toast (PENDING Q-HKG-173 — chép, không chấm)', undefined, tt.join(' | '));
  ctx.part('Sàn: không 5xx', !rr || rr.status() < 500, rr ? `HTTP ${rr.status()}` : 'không có DELETE');
  const st = await surveyStatus(ctx, s.sid);
  ctx.part('Phiếu còn, vẫn «Đang biểu quyết»', !!st && st.status === 'Processing', st ? st.status : 'mất phiếu');
};

H._m = { mkSurvey, runApi, voteApi, fillMauUI, openResult, modalText, surveyStatus };
Object.assign(H, require('./w5-handlers-more'));
Object.assign(H, require('./w5-handlers-p1')(H));
Object.assign(H, require('./w5-handlers-mp2')(H));
Object.assign(H, require('./w5-handlers-mp3')(H));
module.exports = H;
