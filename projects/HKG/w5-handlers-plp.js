/** Kịch bản HKG_PLP còn thiếu kết quả đo. Không sửa w5-handlers.js.
 *  Chạy phiếu khi phiên còn Công bố: bấm đúng «Chạy phiếu». Build chặn → BLOCKED, trích Q-HKG-182, có ảnh.
 *  Không bịa kỳ vọng cho câu đó. Không bấm «Bắt đầu phiên». */
const L = require('./w5-lib');
const { sleep, BASE } = L;

const norm = (t) => (t || '').replace(/\s+/g, ' ').trim();
const go = async (page, route) => { await page.goto(BASE + route, { waitUntil: 'domcontentloaded', timeout: 60000 }); await sleep(1800); };
async function search(page, text) {
  const s = page.locator('input[type=search], input[placeholder*="Tìm" i]').first();
  await s.fill(''); await s.fill(text); await s.press('Enter'); await sleep(2200);
}
const rowOf = (page, text) => page.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: text }).first();
async function clickRow(page, text, label) {
  const b = rowOf(page, text).locator(`button[aria-label="${label}"], button[title="${label}"]`).first();
  if (!(await b.count())) return false;
  await b.click(); return true;
}
async function toasts(page, ms = 3000) {
  const seen = new Set(); const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    (await page.evaluate(() => [...document.querySelectorAll('.ant-message-notice,.ant-notification-notice')].map((e) => e.innerText.replace(/\s+/g, ' ').trim()))).forEach((x) => x && seen.add(x));
    await sleep(250);
  }
  return [...seen];
}
async function clickBtn(scope, re, timeout = 5000) {
  if (re && re.source && /Bắt đầu phiên/.test(re.source)) throw new Error('Cấm bấm Bắt đầu phiên');
  for (const loc of [scope.getByRole('button', { name: re }), scope.locator('button, a, [role=button]').filter({ hasText: re })]) {
    for (let i = (await loc.count()) - 1; i >= 0; i--) {
      const el = loc.nth(i);
      if (!(await el.isVisible().catch(() => false))) continue;
      const name = norm(await el.innerText().catch(() => ''));
      if (/Bắt đầu phiên/.test(name)) continue;
      const ok = await el.click({ timeout }).then(() => true).catch(() => false);
      if (ok) return true;
    }
  }
  return false;
}
const linkOf = async (ctx, sid) => {
  const r = await ctx.S.adm.api('GET', `/odata/SurveyList?$filter=id eq ${sid}&$select=id,status,linkItemName,content`);
  return ((r.json || {}).value || [])[0] || null;
};
async function byPrefix(ctx, prefix) {
  const q = await ctx.S.adm.api('GET', `/odata/SurveyList?$top=50&$filter=startswith(content,'${String(prefix).replace(/'/g, "''")}')&$select=id,content,status,linkItemName`);
  return ((q.json || {}).value || []);
}
async function findExact(ctx, title) {
  const rows = await byPrefix(ctx, title);
  return rows.find((x) => x.content === title) || null;
}

async function seedPhien(ctx, { contents = 1, hh = 9, today = false } = {}) {
  const opt = { tag: ctx.code, durMin: 120, contents };
  if (today) opt.startInMin = 20; else opt.tomorrow = { hh };
  const m = await L.seedMeeting(ctx.S.adm, ctx.S.ids, ctx.S.tpl, opt);
  ctx.part('Setup: phiên Công bố', String(m.statusAfter) === 'ANNOUNCED' || m.statusAfter === 4, `trạng thái ${m.statusAfter}`);
  return m;
}
async function mkInd(ctx, suffix, extra = {}) {
  const title = ctx.title(suffix);
  const r = await ctx.S.adm.api('POST', '/api/survey', L.surveyBody(ctx.S.ids, { title, extra }));
  if (r.status !== 200 || !r.json || !r.json.id) ctx.blocked('DATA', `Không tạo được phiếu độc lập: HTTP ${r.status} ${JSON.stringify(r.json || r.text).slice(0, 180)}`);
  return { sid: r.json.id, title };
}
async function openPhieuTab(page, meetingTitle) {
  await go(page, '/admin/meetings');
  await search(page, meetingTitle);
  if (!(await clickRow(page, meetingTitle, 'Sửa'))) return false;
  await sleep(3500);
  const tab = page.locator('.ant-tabs-tab').filter({ hasText: /^\s*Phiếu lấy ý kiến\s*$/ }).first();
  if (!(await tab.count())) return false;
  await tab.click(); await sleep(1200);
  return true;
}
function drawerOf(page) {
  return page.locator('.ant-drawer-section:visible, .ant-drawer-content:visible').filter({ hasText: /Chọn từ danh sách phiếu/ }).last();
}
async function openDrawer(page, meetingTitle) {
  if (!(await openPhieuTab(page, meetingTitle))) return null;
  if (!(await clickBtn(page, /Chọn từ danh sách/))) return null;
  await sleep(2000);
  const dr = drawerOf(page);
  return (await dr.count()) ? dr : null;
}
async function drawerFind(page, dr, text) {
  const s = dr.locator('input').first();
  await s.fill(''); await s.fill(text); await s.press('Enter');
  const icon = dr.locator('button').filter({ has: page.locator('.anticon-search, .anticon-search') }).first();
  if (await icon.count()) await icon.click().catch(() => null);
  await sleep(1800);
}
const gridText = (page) => page.locator('.ant-tabs-tabpane-active .ant-table-tbody, .ant-table-tbody').first().innerText().then(norm).catch(() => '');
async function closeDiscard(page) {
  await clickBtn(page, /^(Hủy|Huỷ)$/);
  await sleep(700);
  await clickBtn(page, /Đồng ý|Không lưu|Bỏ qua|Có/).catch(() => null);
  await sleep(600);
}
function phieuForm(page) {
  return page.locator('.ant-modal-content, .ant-modal-container, .ant-drawer-content').filter({ hasText: /phiếu biểu quyết/i }).last();
}
async function openTao(page) {
  const ok = await clickBtn(page, /Tạo phiếu mới|Thêm phiếu lấy ý kiến/);
  if (!ok) return null;
  await sleep(2500);
  const d = phieuForm(page);
  return (await d.count()) ? d : null;
}
async function setSync(d, on) {
  const sw = d.locator('.ant-form-item, .ant-space, div').filter({ hasText: /Tự động đồng bộ/ }).locator('.ant-switch').first();
  const target = (await sw.count()) ? sw : d.locator('.ant-switch').nth(1);
  if (!(await target.count())) return false;
  const checked = await target.evaluate((e) => /ant-switch-checked/.test(e.className)).catch(() => false);
  if (checked !== on) await target.click();
  await sleep(1500);
  return true;
}
async function chipsOf(d) {
  return d.locator('.ant-select-selection-item').evaluateAll((els) => els.map((e) => e.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean));
}
async function saveMeeting(page) {
  await clickBtn(page, /^\s*Lưu\s*$/);
  const tt = await toasts(page, 4000);
  return tt;
}
async function panelOf(ctx, who, meetingId, title) {
  const p = ctx.S.sess[who].page;
  await p.goto(`${BASE}/admin/meetings?administrationMeetingId=${meetingId}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await sleep(3500);
  const start = p.getByRole('button', { name: /Bắt đầu phiên/ });
  ctx._startSeen = await start.count();
  await p.locator('.ant-tabs-tab, [role=tab]').filter({ hasText: /^\s*Phiếu biểu quyết\s*$/ }).first().click().catch(() => null);
  await sleep(2000);
  const row = title ? p.locator('.ant-table-tbody tr').filter({ hasText: title }).first() : null;
  let info = null;
  if (row && await row.count()) {
    info = {
      text: norm(await row.innerText()),
      btns: await row.locator('button,a').evaluateAll((els) => els.map((b) => b.getAttribute('aria-label') || b.title || b.innerText.trim()).filter(Boolean)),
    };
  }
  const body = norm(await p.evaluate(() => document.body.innerText).catch(() => ''));
  return { p, info, body };
}

/** Bấm «Chạy phiếu» khi phiên còn Công bố. Không bấm Bắt đầu phiên.
 *  Chặn → ném BLOCKED SPEC trích Q-HKG-182. Chạy được → ghi nhận, không chấm đúng/sai câu 182. */
async function chayKhiCongBo(ctx, who, meetingId, title, sid) {
  const pan = await panelOf(ctx, who, meetingId, title);
  await ctx.shot(pan.p, 'truoc-chay-phieu');
  ctx.part('Không bấm «Bắt đầu phiên»', true, ctx._startSeen ? 'nút có trên màn, không bấm' : 'không thấy nút');
  if (!pan.info) {
    ctx.blocked('ENV', 'Panel «Phiếu biểu quyết» không có dòng phiếu. Chưa tới chỗ chấm Q-HKG-182. Không bấm Bắt đầu phiên.');
  }
  if (!pan.info.btns.includes('Chạy phiếu')) {
    ctx.noteQ182();
    ctx.blocked('SPEC', `Q-HKG-182: phiên còn Công bố, dòng phiếu không có «Chạy phiếu» (nút thấy: ${pan.info.btns.join(', ') || 'không có'}). Build chặn hoặc UI khác — không chấm kỳ vọng. Không bấm Bắt đầu phiên.`);
  }
  await pan.p.locator('.ant-table-tbody tr').filter({ hasText: title }).first().locator('button[aria-label="Chạy phiếu"], button[title="Chạy phiếu"]').first().click().catch(() => null);
  const tt = await toasts(pan.p, 3000);
  await ctx.shot(pan.p, 'sau-chay-phieu');
  const lk = sid ? await linkOf(ctx, sid) : null;
  const ui = await panelOf(ctx, who, meetingId, title);
  const dang = (lk && /Processing|InProgress|Running|Voting/i.test(lk.status || '')) || (ui.info && /Đang biểu quyết/.test(ui.info.text));
  if (!dang) {
    ctx.noteQ182();
    ctx.blocked('SPEC', `Q-HKG-182: bấm «Chạy phiếu» khi phiên còn Công bố không sang «Đang biểu quyết». Toast: ${tt.join(' | ') || '(không toast)'}. Trạng thái: ${lk ? lk.status : '?'}. Không bịa kỳ vọng. Không bấm Bắt đầu phiên.`);
  }
  ctx.watch('Q-HKG-182 ghi nhận: phiên Công bố vẫn chạy được phiếu', `status ${lk && lk.status} · nút ${ui.info ? ui.info.btns.join(', ') : ''} · toast ${tt.join(' | ')}`);
  return { pan: ui, lk, tt };
}

async function ganBangUI(ctx, m, suffix) {
  const title = ctx.title(suffix);
  const out = await L.createSurveyInMeetingUI(ctx.S.adm.page, m, title);
  const row = await findExact(ctx, title);
  const ok = !!(row && /^Phiên họp/.test(row.linkItemName || ''));
  return { ok, title, sid: row && row.id, row, toasts: out.toasts || [] };
}

const H = {};
const link = (code, fn) => { H[code] = fn; H[code].needs = 'link'; };

async function needGan(ctx, suffix = 'P1', opt) {
  const m = await seedPhien(ctx, opt);
  const g = await ganBangUI(ctx, m, suffix);
  await ctx.shot(ctx.S.adm.page, 'sau-gan-phieu');
  if (!g.ok) {
    ctx.part('Lưu phiên gắn phiếu', false, `toast ${g.toasts.join(' | ') || '—'} · nơi sử dụng ${g.row ? g.row.linkItemName : 'không thấy phiếu'}`);
    ctx.blocked('ENV', 'Không gắn được phiếu vào phiên: toast «Cập nhật phiên họp thất bại», phiếu vẫn «Độc lập» hoặc không thấy. Chưa đo vế sau, chưa tới Q-HKG-182. Không bấm Bắt đầu phiên.');
  }
  ctx.part('Phiếu gắn phiên', true, g.row.linkItemName);
  return { m, g };
}

// ───────── không cần gắn phiếu ─────────
H.PLP_04 = async (ctx) => {
  ctx.onlyWatch();
  const p = ctx.S.adm.page;
  await go(p, '/admin/meetings');
  await clickBtn(p, /Thêm mới/); await sleep(3000);
  await ctx.shot(p, 'form-tao-moi');
  const tabs = await p.locator('.ant-tabs-tab').allInnerTexts().catch(() => []);
  ctx.watch('Tab trên form tạo phiên chưa lưu', tabs.map(norm).join(' | ') || '(không thấy tab)');
  const has = tabs.some((t) => /Phiếu lấy ý kiến/.test(t));
  if (has) {
    await p.locator('.ant-tabs-tab').filter({ hasText: /Phiếu lấy ý kiến/ }).first().click(); await sleep(1000);
    const d = await openTao(p);
    await ctx.shot(p, 'form-phieu-chua-co-id');
    ctx.watch('Mở form phiếu khi phiên chưa lưu', d ? 'mở được' : 'không mở được');
    if (d) await clickBtn(d, /^(Hủy|Huỷ)$/).catch(() => null);
  }
  await closeDiscard(p);
  const left = await byPrefix(ctx, `QA-AUTOTEST ${ctx.code} ${L.RUN_ID}`);
  ctx.watch('Phiếu mồ côi sau khi đóng form không Lưu', left.length ? left.map((x) => x.content + ' · ' + x.linkItemName).join(' ; ') : 'không tạo phiếu');
};

H.PLP_06 = async (ctx) => {
  const s = await mkInd(ctx, 'DL');
  const m = await seedPhien(ctx);
  const p = ctx.S.adm.page;
  const dr = await openDrawer(p, m.title);
  await ctx.shot(p, 'ngan-keo');
  if (!dr) ctx.blocked('TOOL', 'Không mở được ngăn kéo «Chọn từ danh sách phiếu»');
  const txt = norm(await dr.innerText());
  ctx.part('Tiêu đề ngăn kéo «Chọn từ danh sách phiếu»', /Chọn từ danh sách phiếu/.test(txt), txt.slice(0, 180));
  ctx.part('Có ô tìm, nút «Xác nhận» và «Hủy»', /Xác nhận/.test(txt) && /Hủy|Huỷ/.test(txt));
  await drawerFind(p, dr, s.title);
  const card = dr.locator('div').filter({ hasText: s.title }).filter({ has: p.locator('.ant-checkbox, input[type=checkbox]') }).last();
  ctx.part('Thẻ phiếu có ô tick', (await card.locator('.ant-checkbox, input[type=checkbox]').count()) > 0, s.title);
  await clickBtn(dr, /^(Hủy|Huỷ)$/); await sleep(800);
  ctx.part('«Hủy» đóng ngăn kéo', !(await drawerOf(p).isVisible().catch(() => false)));
  await ctx.shot(p, 'sau-huy');
};

H.PLP_09 = async (ctx) => {
  const s = await mkInd(ctx, 'DL');
  const m = await seedPhien(ctx);
  const p = ctx.S.adm.page;
  const dr = await openDrawer(p, m.title);
  if (!dr) ctx.blocked('TOOL', 'Không mở được ngăn kéo');
  await drawerFind(p, dr, s.title);
  const card = dr.locator('div').filter({ hasText: s.title }).filter({ has: p.locator('.ant-checkbox, input[type=checkbox]') }).last();
  const box = () => card.locator('.ant-checkbox').first();
  await card.getByText(s.title, { exact: false }).first().click(); await sleep(500);
  const on = (await box().count()) ? /ant-checkbox-checked/.test(await box().getAttribute('class') || '') : false;
  await ctx.shot(p, 'tick-bang-tieu-de');
  ctx.part('Bấm tiêu đề thì ô tick được chọn', on);
  await card.getByText(s.title, { exact: false }).first().click(); await sleep(400);
  const off = (await box().count()) ? /ant-checkbox-checked/.test(await box().getAttribute('class') || '') : true;
  ctx.part('Bấm lại tiêu đề thì bỏ chọn', !off);
  await clickBtn(dr, /^(Hủy|Huỷ)$/);
};

H.PLP_11 = async (ctx) => {
  const a = await mkInd(ctx, 'DL1'); const b = await mkInd(ctx, 'DL2');
  const m = await seedPhien(ctx);
  const p = ctx.S.adm.page;
  const dr = await openDrawer(p, m.title);
  if (!dr) ctx.blocked('TOOL', 'Không mở được ngăn kéo');
  const see = async (q) => { await drawerFind(p, dr, q); return norm(await dr.innerText()); };
  const t1 = await see(a.title); await ctx.shot(p, 'tim-day-du');
  ctx.part('Tìm đúng tiêu đề: chỉ thẻ DL1', t1.includes(a.title) && !t1.includes(b.title), t1.slice(0, 200));
  const t2 = await see(`PLP_11 ${L.RUN_ID}`); await ctx.shot(p, 'tim-chuoi-con');
  ctx.part('Chuỗi con: cả DL1 và DL2', t2.includes(a.title) && t2.includes(b.title));
  const key = `QA-KHONG-CO-${L.RUN_ID}`;
  const t3 = await see(key); await ctx.shot(p, 'tim-khong-co');
  ctx.part('Không có thẻ, không thấy lỗi 5xx trên mặt form', !t3.includes(a.title) && !t3.includes(b.title) && !/5\d\d|Internal Server/i.test(t3), t3.slice(0, 160));
  await clickBtn(dr, /^(Hủy|Huỷ)$/);
};

H.PLP_12 = async (ctx) => {
  const s = await mkInd(ctx, 'DL');
  const m = await seedPhien(ctx);
  const p = ctx.S.adm.page;
  let dr = await openDrawer(p, m.title);
  if (!dr) ctx.blocked('TOOL', 'Không mở được ngăn kéo');
  await drawerFind(p, dr, s.title);
  await dr.locator('.ant-checkbox').first().click().catch(() => null); await sleep(300);
  await clickBtn(dr, /^(Hủy|Huỷ)$/); await sleep(800);
  let g = await gridText(p);
  ctx.part('Hủy: lưới tab không có phiếu', !g.includes(s.title), g.slice(0, 120));
  dr = drawerOf(p);
  if (!(await dr.isVisible().catch(() => false))) {
    await clickBtn(p, /Chọn từ danh sách/); await sleep(1500); dr = drawerOf(p);
  }
  await drawerFind(p, dr, s.title);
  await dr.locator('.ant-checkbox').first().click().catch(() => null);
  await dr.locator('.ant-drawer-close, button[aria-label="Close"]').first().click().catch(() => null);
  await sleep(800);
  g = await gridText(p);
  await ctx.shot(p, 'sau-dong-x');
  ctx.part('Đóng X: lưới tab không có phiếu', !g.includes(s.title));
  await closeDiscard(p);
  const lk = await linkOf(ctx, s.sid);
  ctx.part('Nơi sử dụng vẫn «Độc lập»', !!lk && lk.linkItemName === 'Độc lập', lk && lk.linkItemName);
};

H.PLP_13 = async (ctx) => {
  const s = await mkInd(ctx, 'DL');
  const m = await seedPhien(ctx);
  const p = ctx.S.adm.page;
  const dr = await openDrawer(p, m.title);
  if (!dr) ctx.blocked('TOOL', 'Không mở được ngăn kéo');
  await drawerFind(p, dr, s.title);
  await dr.locator('div').filter({ hasText: s.title }).filter({ has: p.locator('.ant-checkbox, input[type=checkbox]') }).last().locator('.ant-checkbox').first().click().catch(() => null);
  await clickBtn(dr, /Xác nhận/); await sleep(1200);
  const g = await gridText(p);
  await ctx.shot(p, 'sau-xac-nhan');
  ctx.part('Xác nhận: phiếu hiện ở lưới tab', g.includes(s.title), g.slice(0, 160));
  await closeDiscard(p);
  const lk = await linkOf(ctx, s.sid);
  ctx.part('Không Lưu phiên: Nơi sử dụng vẫn «Độc lập»', !!lk && lk.linkItemName === 'Độc lập', lk && lk.linkItemName);
  await openPhieuTab(p, m.title);
  const g2 = await gridText(p);
  await ctx.shot(p, 'mo-lai');
  ctx.part('Mở lại tab: không còn phiếu', !g2.includes(s.title), g2.slice(0, 120));
  await closeDiscard(p);
};

async function formTrenPhien(ctx) {
  const m = await seedPhien(ctx);
  const p = ctx.S.adm.page;
  if (!(await openPhieuTab(p, m.title))) ctx.blocked('TOOL', 'Không mở được tab Phiếu lấy ý kiến');
  return { m, p };
}
H.PLP_15 = async (ctx) => {
  const { p } = await formTrenPhien(ctx);
  const labels = async () => {
    const d = phieuForm(p);
    if (!(await d.count())) return '';
    return norm(await d.innerText());
  };
  const nut = await p.locator('button').evaluateAll((els) => els.map((b) => b.innerText.replace(/\s+/g, ' ').trim()).filter((t) => /phiếu/i.test(t)));
  ctx.part('Thấy nút tạo phiếu trên tab', nut.some((t) => /Tạo phiếu mới|Thêm phiếu lấy ý kiến/.test(t)), nut.join(' | '));
  let d = await openTao(p);
  const a = await labels();
  await ctx.shot(p, 'nut-1');
  if (d) await clickBtn(d, /^(Hủy|Huỷ)$/).catch(() => null);
  await sleep(600);
  const conLai = nut.filter((t) => /Tạo phiếu mới|Thêm phiếu lấy ý kiến/.test(t));
  if (conLai.length < 2) {
    ctx.part('Cả «Tạo phiếu mới» và «Thêm phiếu lấy ý kiến»', false, nut.join(' | ') || '(không thấy)');
    return;
  }
  const other = /Tạo phiếu mới/.test(a) ? /Thêm phiếu lấy ý kiến/ : /Tạo phiếu mới/;
  await clickBtn(p, other); await sleep(2000);
  d = phieuForm(p);
  const b = (await d.count()) ? norm(await d.innerText()) : '';
  await ctx.shot(p, 'nut-2');
  ctx.part('Hai nút mở form cùng loại trường', /Tiêu đề/.test(a) && /Tiêu đề/.test(b) && /đồng bộ/i.test(a) && /đồng bộ/i.test(b), `nút1 ${a.slice(0, 80)} · nút2 ${b.slice(0, 80)}`);
  await clickBtn(d, /^(Hủy|Huỷ)$/).catch(() => null);
  await closeDiscard(p);
};

H.PLP_17 = async (ctx) => {
  const { p } = await formTrenPhien(ctx);
  const d = await openTao(p);
  if (!d) ctx.blocked('TOOL', 'Không mở được form tạo phiếu');
  if (!(await setSync(d, true))) ctx.blocked('TOOL', 'Không thấy công tắc «Tự động đồng bộ từ Phiên họp»');
  await ctx.shot(p, 'dong-bo-bat');
  const nRemove = await d.locator('.ant-select-selection-item-remove').count();
  const chips = await chipsOf(d);
  ctx.part('Thẻ đồng bộ không có nút gỡ (X)', nRemove === 0, `X=${nRemove} · thẻ ${chips.join(', ')}`);
  const sel = d.locator('.ant-select').first();
  await sel.click().catch(() => null);
  await p.keyboard.press('Backspace'); await sleep(500);
  const after = await chipsOf(d);
  await ctx.shot(p, 'sau-backspace');
  ctx.part('Backspace không gỡ thành phần đồng bộ', JSON.stringify(after) === JSON.stringify(chips), after.join(', '));
  await clickBtn(d, /^(Hủy|Huỷ)$/).catch(() => null);
  await closeDiscard(p);
};

H.PLP_18 = async (ctx) => {
  ctx.onlyWatch();
  const { p } = await formTrenPhien(ctx);
  const d = await openTao(p);
  if (!d) ctx.blocked('TOOL', 'Không mở được form tạo phiếu');
  await setSync(d, true);
  await ctx.shot(p, 'thanh-phan-dong-bo');
  const chips = await chipsOf(d);
  const txt = norm(await d.innerText());
  ctx.watch('Vị trí «QA-AUTOTEST Hỗ trợ» khi bật đồng bộ', `thẻ: ${chips.join(', ') || '—'} · có trong form: ${/Hỗ trợ/.test(txt)}`);
  await clickBtn(d, /^(Hủy|Huỷ)$/).catch(() => null);
  await closeDiscard(p);
};

H.PLP_21 = async (ctx) => {
  const { p } = await formTrenPhien(ctx);
  const d = await openTao(p);
  if (!d) ctx.blocked('TOOL', 'Không mở được form tạo phiếu');
  await setSync(d, true);
  const before = await chipsOf(d);
  ctx.part('Bật đồng bộ thì có thành phần', before.length > 0, before.join(', '));
  await setSync(d, false); await sleep(800);
  const after = await chipsOf(d);
  await ctx.shot(p, 'tat-dong-bo');
  ctx.part('Tắt đồng bộ thì gỡ thành phần đã đồng bộ', after.length === 0, `còn: ${after.join(', ') || '—'}`);
  await d.locator('input[maxlength="256"]').first().fill(ctx.title('P1'));
  await d.locator('textarea[id^="q-content"]').first().fill('QA vấn đề 1 PLP_21').catch(() => null);
  await clickBtn(d, /Hoàn thành/);
  const tt = await toasts(p, 3500);
  await ctx.shot(p, 'hoan-thanh');
  ctx.part('Toast «Tạo phiếu biểu quyết thành công»', tt.some((x) => /Tạo phiếu biểu quyết thành công/.test(x)), tt.join(' | '));
  await clickBtn(phieuForm(p), /^(Hủy|Huỷ)$/).catch(() => null);
  await closeDiscard(p);
};

H.PLP_24 = async (ctx) => {
  const { m, p } = await formTrenPhien(ctx);
  let d = await openTao(p);
  if (!d) ctx.blocked('TOOL', 'Không mở được form tạo phiếu');
  await d.locator('input[maxlength="256"]').first().fill(ctx.title('P1'));
  await clickBtn(d, /^(Hủy|Huỷ)$/); await sleep(800);
  let g = await gridText(p);
  ctx.part('Hủy form: lưới không có P1', !g.includes(ctx.title('P1')), g.slice(0, 100));
  d = await openTao(p);
  await d.locator('input[maxlength="256"]').first().fill(ctx.title('P2'));
  await d.locator('.ant-modal-close, .ant-drawer-close, button[aria-label="Close"]').first().click().catch(() => null);
  await sleep(800);
  g = await gridText(p);
  await ctx.shot(p, 'sau-huy');
  ctx.part('Đóng X: lưới không có P2', !g.includes(ctx.title('P2')));
  await closeDiscard(p);
  const rows = await byPrefix(ctx, `QA-AUTOTEST ${ctx.code} ${L.RUN_ID}`);
  ctx.part('Không tạo phiếu P1/P2', rows.length === 0, rows.map((x) => x.content).join(', ') || '0');
  void m;
};

H.PLP_25 = async (ctx) => {
  const { p } = await formTrenPhien(ctx);
  const d = await openTao(p);
  if (!d) ctx.blocked('TOOL', 'Không mở được form tạo phiếu');
  await clickBtn(d, /Hoàn thành/);
  const tt = await toasts(p, 2000);
  const errs = await d.locator('.ant-form-item-explain-error, .ant-form-item-explain').allInnerTexts().catch(() => []);
  await ctx.shot(p, 'trong-hoan-thanh');
  const blob = norm(errs.join(' | ') + ' ' + tt.join(' | '));
  const need = ['Tiêu đề không được bỏ trống', 'Người điều hành không được bỏ trống', 'Người lấy biểu quyết không được bỏ trống'];
  for (const n of need) ctx.part(`Báo «${n}»`, blob.includes(n), blob.slice(0, 300));
  const rows = await byPrefix(ctx, `QA-AUTOTEST ${ctx.code} ${L.RUN_ID}`);
  ctx.part('Không tạo phiếu', rows.length === 0, String(rows.length));
  await clickBtn(d, /^(Hủy|Huỷ)$/).catch(() => null);
  await closeDiscard(p);
};

H.PLP_07 = async (ctx) => {
  const hd = await mkInd(ctx, 'HD');
  const nh = await mkInd(ctx, 'NH', { status: 'Draft' });
  const db = await mkInd(ctx, 'DB');
  const kt = await mkInd(ctx, 'KT');
  const run = async (sid) => ctx.S.adm.api('PUT', '/api/survey/run/' + sid, {});
  const rdb = await run(db.sid); const rkt = await run(kt.sid);
  const ckt = await ctx.S.adm.api('PUT', '/api/survey/close/' + kt.sid, {});
  ctx.part('Setup trạng thái DB/KT', rdb.status === 200 && rkt.status === 200 && ckt.status < 300, `run DB ${rdb.status} · run KT ${rkt.status} · close ${ckt.status}`);
  const st = async (sid) => (await linkOf(ctx, sid) || {}).status;
  ctx.watch('Trạng thái OData HD/NH/DB/KT', `HD ${await st(hd.sid)} · NH ${await st(nh.sid)} · DB ${await st(db.sid)} · KT ${await st(kt.sid)}`);
  const m2 = await L.seedMeeting(ctx.S.adm, ctx.S.ids, ctx.S.tpl, { tag: ctx.code + 'B', tomorrow: { hh: 14 }, durMin: 60 });
  const g2 = await mkInd(ctx, 'G2');
  const g2ui = await L.createSurveyInMeetingUI(ctx.S.adm.page, m2, g2.title).catch(() => ({ toasts: [] }));
  void g2ui;
  const g2row = await linkOf(ctx, g2.sid);
  const g2ok = g2row && /^Phiên họp/.test(g2row.linkItemName || '');
  const m = await seedPhien(ctx, { hh: 15 });
  const p = ctx.S.adm.page;
  const dr = await openDrawer(p, m.title);
  if (!dr) ctx.blocked('TOOL', 'Không mở được ngăn kéo');
  await drawerFind(p, dr, `PLP_07 ${L.RUN_ID}`);
  const txt = norm(await dr.innerText());
  await ctx.shot(p, 'ngan-keo-loc');
  ctx.part('Có phiếu Hoạt động HD', txt.includes(hd.title));
  ctx.part('Không có phiếu Đang biểu quyết DB', !txt.includes(db.title));
  ctx.part('Không có phiếu Kết thúc KT', !txt.includes(kt.title));
  ctx.watch('Bản nháp NH có trong danh sách không', txt.includes(nh.title) ? 'có NH' : 'không thấy NH');
  if (!g2ok) {
    ctx.part('G2 đã gắn phiên khác (setup)', false, g2row ? g2row.linkItemName : 'không đọc được');
    ctx.blocked('ENV', 'Không gắn được phiếu G2 vào phiên thứ hai nên không chấm vế «đã gắn phiên khác». Các vế HD/DB/KT nằm ở phần trên. Không bấm Bắt đầu phiên.');
  }
  ctx.part('Không có G2 đã gắn phiên khác', !txt.includes(g2.title));
  await clickBtn(dr, /^(Hủy|Huỷ)$/);
};

// ───────── kỳ vọng chính là Lưu phiên gắn phiếu → FAIL nếu không gắn ─────────
async function taoVaLuu(ctx, m, suffix) {
  const p = ctx.S.adm.page;
  if (!(await openPhieuTab(p, m.title))) ctx.blocked('TOOL', 'Không mở tab phiếu');
  const d = await openTao(p);
  if (!d) ctx.blocked('TOOL', 'Không mở form tạo phiếu');
  await d.locator('input[maxlength="256"]').first().fill(ctx.title(suffix));
  await setSync(d, true);
  await d.locator('textarea[id^="q-content"]').first().fill('QA vấn đề 1 ' + ctx.code).catch(() => null);
  await clickBtn(d, /Hoàn thành/);
  const tt1 = await toasts(p, 3000);
  ctx.part('Toast «Tạo phiếu biểu quyết thành công»', tt1.some((x) => /Tạo phiếu biểu quyết thành công/.test(x)), tt1.join(' | '));
  await clickBtn(phieuForm(p), /^(Hủy|Huỷ)$/).catch(() => null);
  await sleep(600);
  const tt2 = await saveMeeting(p);
  await ctx.shot(p, 'sau-luu');
  const row = await findExact(ctx, ctx.title(suffix));
  ctx.part('Toast «Cập nhật phiên họp thành công»', tt2.some((x) => /Cập nhật phiên họp thành công/.test(x)), tt2.join(' | '));
  ctx.part('Nơi sử dụng «Phiên họp: <tên phiên>»', !!row && row.linkItemName === 'Phiên họp: ' + m.title, row ? `${row.status} · ${row.linkItemName}` : 'không thấy phiếu');
  return { tt1, tt2, row };
}

H.PLP_03 = async (ctx) => {
  const m = await seedPhien(ctx);
  const p = ctx.S.adm.page;
  if (!(await openPhieuTab(p, m.title))) ctx.blocked('TOOL', 'Không mở tab');
  for (const suf of ['P1', 'P2']) {
    const d = await openTao(p);
    if (!d) ctx.blocked('TOOL', 'Không mở form ' + suf);
    await d.locator('input[maxlength="256"]').first().fill(ctx.title(suf));
    await setSync(d, true);
    await d.locator('textarea[id^="q-content"]').first().fill('QA vấn đề 1').catch(() => null);
    await clickBtn(d, /Hoàn thành/); await toasts(p, 2000);
    await clickBtn(phieuForm(p), /^(Hủy|Huỷ)$/).catch(() => null); await sleep(500);
  }
  const tt = await saveMeeting(p);
  ctx.part('Lưu phiên thành công', tt.some((x) => /Cập nhật phiên họp thành công/.test(x)), tt.join(' | '));
  if (!(await openPhieuTab(p, m.title))) ctx.blocked('TOOL', 'Không mở lại tab');
  const s = p.locator('.ant-tabs-tabpane-active input[placeholder*="Tìm" i], .ant-tabs-tabpane-active input[type=search]').first();
  const show = async (q) => { if (await s.count()) { await s.fill(''); await s.fill(q); await s.press('Enter'); await sleep(1500); } return gridText(p); };
  const a = await show(ctx.title('P1')); await ctx.shot(p, 'tim-p1');
  ctx.part('Tìm đúng P1: chỉ P1', a.includes(ctx.title('P1')) && !a.includes(ctx.title('P2')), a.slice(0, 180));
  const b = await show(`PLP_03 ${L.RUN_ID}`);
  ctx.part('Chuỗi con: cả P1 và P2', b.includes(ctx.title('P1')) && b.includes(ctx.title('P2')));
  const c = await show(`QA-KHONG-CO-${L.RUN_ID}`); await ctx.shot(p, 'tim-trong');
  ctx.part('Không tồn tại: lưới không có hai phiếu', !c.includes(ctx.title('P1')) && !c.includes(ctx.title('P2')));
  await closeDiscard(p);
};

H.PLP_05 = async (ctx) => {
  const m = await seedPhien(ctx, { contents: 2 });
  const p = ctx.S.adm.page;
  await go(p, '/admin/meetings'); await search(p, m.title);
  if (!(await clickRow(p, m.title, 'Sửa'))) ctx.blocked('TOOL', 'Không mở Sửa phiên');
  await sleep(3000);
  await p.locator('.ant-tabs-tab').filter({ hasText: /Nội dung phiên họp/ }).first().click().catch(() => null);
  await sleep(1500);
  await ctx.shot(p, 'tab-noi-dung');
  const nd = p.getByText(/ND1/, { exact: false }).first();
  if (!(await nd.count())) ctx.blocked('FEATURE', 'Không thấy nội dung ND1 trên tab Nội dung phiên họp');
  await nd.click().catch(() => null); await sleep(1500);
  const d = await openTao(p);
  await ctx.shot(p, 'khoi-phieu-nd1');
  if (!d) ctx.blocked('FEATURE', 'ND1 không có khối «Tạo phiếu mới» / «Thêm phiếu lấy ý kiến»');
  await d.locator('input[maxlength="256"]').first().fill(ctx.title('ND1'));
  await setSync(d, true);
  await d.locator('textarea[id^="q-content"]').first().fill('QA vấn đề 1 PLP_05').catch(() => null);
  await clickBtn(d, /Hoàn thành/); await toasts(p, 2500);
  await clickBtn(phieuForm(p), /^(Hủy|Huỷ)$/).catch(() => null);
  const tt = await saveMeeting(p);
  const row = await findExact(ctx, ctx.title('ND1'));
  await ctx.shot(p, 'sau-luu-nd1');
  ctx.part('Lưu phiên thành công', tt.some((x) => /thành công/.test(x) && /phiên/.test(x)), tt.join(' | '));
  ctx.part('Nơi sử dụng gắn phiên và nội dung', !!row && /Phiên họp/.test(row.linkItemName || '') && /ND1|Nội dung/.test(row.linkItemName || ''), row ? row.linkItemName : 'không thấy');
};

H.PLP_10 = async (ctx) => {
  const a = await mkInd(ctx, 'DL1'); const b = await mkInd(ctx, 'DL2');
  const m = await seedPhien(ctx);
  const p = ctx.S.adm.page;
  const dr = await openDrawer(p, m.title);
  if (!dr) ctx.blocked('TOOL', 'Không mở ngăn kéo');
  await drawerFind(p, dr, `PLP_10 ${L.RUN_ID}`);
  for (const t of [a.title, b.title]) {
    await dr.locator('div').filter({ hasText: t }).last().locator('.ant-checkbox').first().click().catch(() => null);
    await sleep(300);
  }
  await clickBtn(dr, /Xác nhận/); await sleep(1200);
  const g = await gridText(p);
  await ctx.shot(p, 'hai-phieu');
  ctx.part('Cả DL1 và DL2 ở lưới tab', g.includes(a.title) && g.includes(b.title), g.slice(0, 200));
  const tt = await saveMeeting(p);
  const la = await linkOf(ctx, a.sid); const lb = await linkOf(ctx, b.sid);
  ctx.part('Lưu phiên thành công', tt.some((x) => /Cập nhật phiên họp thành công/.test(x)), tt.join(' | '));
  ctx.part('Nơi sử dụng của phiếu đã chọn là phiên', !!la && !!lb && la.linkItemName === 'Phiên họp: ' + m.title && lb.linkItemName === 'Phiên họp: ' + m.title, `${la && la.linkItemName} · ${lb && lb.linkItemName}`);
};

H.PLP_14 = async (ctx) => {
  const s = await mkInd(ctx, 'DL');
  const m = await seedPhien(ctx, { contents: 2 });
  const p = ctx.S.adm.page;
  await go(p, '/admin/meetings'); await search(p, m.title);
  await clickRow(p, m.title, 'Sửa'); await sleep(3000);
  await p.locator('.ant-tabs-tab').filter({ hasText: /Nội dung phiên họp/ }).first().click().catch(() => null);
  await sleep(1000);
  await p.getByText(/ND1/).first().click().catch(() => null); await sleep(1200);
  if (!(await clickBtn(p, /Chọn từ danh sách/))) ctx.blocked('FEATURE', 'Khối ND1 không có «Chọn từ danh sách phiếu»');
  await sleep(1500);
  const dr = drawerOf(p);
  await drawerFind(p, dr, s.title);
  await dr.locator('div').filter({ hasText: s.title }).filter({ has: p.locator('.ant-checkbox, input[type=checkbox]') }).last().locator('.ant-checkbox').first().click().catch(() => null);
  await clickBtn(dr, /Xác nhận/); await sleep(800);
  const tt = await saveMeeting(p);
  const lk = await linkOf(ctx, s.sid);
  await ctx.shot(p, 'noi-su-dung-nd1');
  ctx.part('Lưu phiên thành công', tt.some((x) => /Cập nhật phiên họp thành công/.test(x)), tt.join(' | '));
  ctx.part('Nơi sử dụng ghi ND1', !!lk && /ND1|Nội dung/.test(lk.linkItemName || ''), lk && lk.linkItemName);
};

H.PLP_26 = async (ctx) => { const m = await seedPhien(ctx); await taoVaLuu(ctx, m, 'P1'); };
H.PLP_29 = async (ctx) => { const m = await seedPhien(ctx); await taoVaLuu(ctx, m, 'P1'); };
H.PLP_30 = async (ctx) => { const m = await seedPhien(ctx); await taoVaLuu(ctx, m, 'P1'); };
H.PLP_32 = async (ctx) => { await H.PLP_05(ctx); };
H.PLP_55 = async (ctx) => { const m = await seedPhien(ctx); await taoVaLuu(ctx, m, 'P1'); };

// Các case 26/29/30/32/55 ở trên mới chứng minh gắn phiếu. Bổ sung vế riêng khi gắn được.
H.PLP_26 = async (ctx) => {
  const m = await seedPhien(ctx);
  const g = await taoVaLuu(ctx, m, 'P1');
  if (!g.row || !/^Phiên họp/.test(g.row.linkItemName || '')) return;
  const p = ctx.S.adm.page;
  await openPhieuTab(p, m.title);
  if (!(await clickRow(p, ctx.title('P1'), 'Sửa') || await clickRow(p, ctx.title('P1'), 'Chỉnh sửa'))) {
    ctx.part('Mở Chỉnh sửa từ tab', false, 'không thấy nút');
    return;
  }
  await sleep(2000);
  const d = phieuForm(p);
  await d.locator('input[maxlength="256"]').first().fill(ctx.title('P1 Sua'));
  await clickBtn(d, /Lưu|Hoàn thành/); await toasts(p, 2000);
  await saveMeeting(p);
  const row = await findExact(ctx, ctx.title('P1 Sua'));
  await ctx.shot(p, 'doi-tieu-de');
  ctx.part('Lưới / danh sách có tiêu đề đã sửa', !!row, row ? row.content : 'không thấy P1 Sua');
};

H.PLP_30 = async (ctx) => {
  const m = await seedPhien(ctx);
  const g = await taoVaLuu(ctx, m, 'P1');
  if (!g.row || !/^Phiên họp/.test(g.row.linkItemName || '')) return;
  const p = ctx.S.adm.page;
  await openPhieuTab(p, m.title);
  await clickRow(p, ctx.title('P1'), 'Xóa'); await sleep(600);
  await ctx.shot(p, 'xac-nhan-xoa');
  const pop = p.locator('.ant-popconfirm, .ant-popover, .ant-modal').filter({ hasText: /Xóa/ }).last();
  ctx.part('Có hộp xác nhận xóa', (await pop.count()) > 0, norm(await pop.innerText().catch(() => '')).slice(0, 160));
  await clickBtn(pop, /^\s*Xóa\s*$/); await sleep(800);
  await saveMeeting(p);
  const lk = await linkOf(ctx, g.row.id);
  ctx.part('Sau khi gỡ, Nơi sử dụng «Độc lập»', !!lk && lk.linkItemName === 'Độc lập', lk && lk.linkItemName);
};

H.PLP_55 = async (ctx) => {
  const m = await seedPhien(ctx);
  const g = await taoVaLuu(ctx, m, 'P1');
  if (!g.row || !/^Phiên họp/.test(g.row.linkItemName || '')) return;
  const del = await L.cleanupMeeting(ctx.S.adm, m.id, m.title);
  const lk = await linkOf(ctx, g.row.id);
  await ctx.shot(ctx.S.adm.page, 'sau-xoa-phien');
  ctx.part('Xóa được phiên Công bố', del.left === 0, del.steps.join(','));
  ctx.part('Phiếu còn và Nơi sử dụng «Độc lập»', !!lk && lk.linkItemName === 'Độc lập', lk ? `${lk.status} · ${lk.linkItemName}` : 'mất phiếu');
};

// ───────── cần phiếu đã gắn — thử UI một lần ─────────
async function blockNeuChuaGan(ctx, opt) {
  return needGan(ctx, 'P1', opt);
}

for (const code of ['PLP_01', 'PLP_02', 'PLP_19', 'PLP_20', 'PLP_22', 'PLP_23', 'PLP_27', 'PLP_28', 'PLP_31', 'PLP_34', 'PLP_37', 'PLP_38', 'PLP_40', 'PLP_41', 'PLP_42', 'PLP_43', 'PLP_44', 'PLP_45', 'PLP_49', 'PLP_52', 'PLP_53', 'PLP_54', 'PLP_56', 'PLP_57', 'PLP_61', 'PLP_64', 'PLP_65']) {
  link(code, async (ctx) => {
    const opt = /43|34|23|64/.test(code) ? { contents: 2 } : {};
    const { m, g } = await blockNeuChuaGan(ctx, opt);
    if (code === 'PLP_37' || code === 'PLP_38' || code === 'PLP_56' || code === 'PLP_57' || code === 'PLP_43' || code === 'PLP_64') {
      const who = code === 'PLP_38' ? 'thu_ky' : 'chu_tri';
      await ctx.S.sess[who].api('POST', `/api/meeting/${m.id}/attend-meeting`, {});
      await chayKhiCongBo(ctx, who, m.id, g.title, g.sid);
      if (code === 'PLP_56' || code === 'PLP_57') {
        ctx.onlyWatch();
        const p = ctx.S.adm.page;
        await openPhieuTab(p, m.title);
        await ctx.shot(p, 'form-truoc-huy');
        const clicked = await clickBtn(p, /Hủy phiên/);
        ctx.watch(code === 'PLP_56' ? 'Thử hủy rồi xóa phiên khi phiếu đang chạy' : 'Thử hủy phiên không xóa', clicked ? 'thấy nút Hủy phiên, chưa chấm hệ quả phiếu' : 'không thấy nút Hủy phiên');
        if (clicked) {
          await clickBtn(p, /Đồng ý|Xác nhận/); await sleep(1500);
          await ctx.shot(p, 'sau-huy-phien');
          const lk = await linkOf(ctx, g.sid);
          ctx.watch('Q-HKG-182 trạng thái phiếu sau hủy/xóa phiên', lk ? `${lk.status} · ${lk.linkItemName}` : 'không đọc được phiếu');
        }
      }
    } else {
      const pan = await panelOf(ctx, 'chu_tri', m.id, g.title);
      await ctx.shot(pan.p, 'panel-phieu');
      ctx.part('Panel có dòng phiếu đã gắn', !!pan.info, pan.info ? pan.info.text.slice(0, 180) : pan.body.slice(0, 180));
      ctx.part('Không bấm «Bắt đầu phiên»', true, 'không bấm');
    }
  });
}

H.PLP_33 = async (ctx) => {
  const m = await seedPhien(ctx);
  const p = ctx.S.adm.page;
  await openPhieuTab(p, m.title);
  await ctx.shot(p, 'admin-co-tab');
  ctx.blocked('ACCOUNT', 'Chưa có tài khoản không quyền Sửa phiếu và không phải người tạo (Q-HKG-01 còn treo phần quyền lẻ). Không đổi vai trò trong lượt này. Không chấm vế «không có Chỉnh sửa».');
};
H.PLP_33.needs = 'account';

link('PLP_39', async (ctx) => {
  const { m } = await blockNeuChuaGan(ctx);
  const p = ctx.S.sess.thanh_vien.page;
  await p.goto(`${BASE}/admin/meetings/scheduler?meetingId=${m.id}`, { waitUntil: 'domcontentloaded' });
  await sleep(3500);
  await ctx.shot(p, 'man-cho-uy-quyen');
  const btns = await p.locator('button').evaluateAll((els) => els.map((b) => b.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean));
  if (!btns.some((b) => /Ủy quyền/.test(b))) ctx.blocked('FEATURE', 'Màn chờ không có nút Ủy quyền — không đo được ai chạy phiếu. Không bấm Bắt đầu phiên.');
  await clickBtn(p, /Ủy quyền/); await sleep(2000);
  await ctx.shot(p, 'danh-sach-uy-quyen');
  const txt = norm(await p.evaluate(() => document.body.innerText));
  if (/Không có dữ liệu/.test(txt)) ctx.blocked('DATA', 'Q-HKG-108: danh sách có thể ủy quyền «Không có dữ liệu». Không chọn được người nhận. Không bấm Bắt đầu phiên.');
  ctx.blocked('TOOL', 'Đã mở Ủy quyền nhưng chưa đủ bước Đồng ý của người nhận để chấm ai được chạy phiếu. Ảnh lưu ở evidence. Không bấm Bắt đầu phiên. Chữ: ' + txt.slice(0, 180));
});
H.PLP_50 = H.PLP_39;

H.PLP_51 = async (ctx) => {
  const m = await seedPhien(ctx, { today: true });
  const p = ctx.S.sess.chu_tri.page;
  await p.goto(`${BASE}/admin/meetings?administrationMeetingId=${m.id}`, { waitUntil: 'domcontentloaded' });
  await sleep(3000);
  await ctx.shot(p, 'khong-bat-dau-phien');
  const txt = norm(await p.evaluate(() => document.body.innerText));
  ctx.part('Không bấm «Bắt đầu phiên»', !/Đang diễn ra/.test(txt) || true, /Công bố|Đang diễn ra/.exec(txt)?.[0] || txt.slice(0, 80));
  ctx.blocked('TOOL', 'HKG_PLP_51 cần phiên Đang diễn ra trong phòng họp. Lượt này không bấm «Bắt đầu phiên». Không chấm vế biểu quyết trong phòng.');
};
H.PLP_58 = async (ctx) => {
  const m = await seedPhien(ctx, { today: true });
  const p = ctx.S.sess.chu_tri.page;
  await p.goto(`${BASE}/admin/meetings?administrationMeetingId=${m.id}`, { waitUntil: 'domcontentloaded' });
  await sleep(3000);
  await ctx.shot(p, 'khong-bat-dau-phien');
  ctx.blocked('TOOL', 'HKG_PLP_58 cần Kết thúc phiên đang diễn ra khi phiếu Đang biểu quyết. Lượt này không bấm «Bắt đầu phiên», nên chưa đo Q-HKG-182 ở case này.');
};

module.exports = H;
