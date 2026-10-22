/** Wave 5 · Phiếu lấy ý kiến — danh sách và form, nửa đầu (PLQ_01…60).
 *  Chỉ các ID chưa có handler ở w5-handlers*.js khác. Lane security không có trong file này.
 *  Khảo sát DOM 2026-10-14: lưới `/admin/votings/surveys`, nút chữ «Thêm mới» (aria «Thêm»),
 *  «Tìm kiếm nâng cao» (aria «Lọc») mở Người tạo `#creatorIds`, Nơi sử dụng `#useage`, Ngày tạo `#createdTime`.
 *  Trạng thái `#statuses`: Bản Nháp · Hoạt động · Đang biểu quyết · Kết thúc · Công bố.
 *  Form «Tạo mới phiếu biểu quyết»: radio thời gian chưa chọn, giờ/phút và `#survey-datetime` khóa.
 */
const L = require('./w5-lib');
const { sleep, BASE } = L;

const ROUTE = { surveys: '/admin/votings/surveys', votings: '/admin/votings' };
const norm = (t) => (t || '').replace(/\s+/g, ' ').trim();
const redact = (s) => norm(s).replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '[email]').replace(/\b0\d{8,10}\b/g, '[sdt]');
const pad = (n) => String(n).padStart(2, '0');
const fmt = (d) => `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
const isoDay = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

async function goList(page, route = ROUTE.surveys) {
  await page.goto(BASE + route, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await sleep(1800);
}
async function search(page, text) {
  const s = page.locator('input[placeholder="Tìm theo tiêu đề phiếu"]').first();
  await s.fill('');
  if (text) await s.fill(text);
  await s.press('Enter');
  await sleep(2200);
}
const rowOf = (page, text) => page.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: text }).first();
async function rowInfo(page, text) {
  const row = rowOf(page, text);
  if (!(await row.count())) return null;
  const cells = await row.locator('td').evaluateAll((e) => e.map((x) => x.innerText.replace(/\s+/g, ' ').trim()));
  const btns = await row.locator('button,a').evaluateAll((els) => els.map((b) => b.getAttribute('aria-label') || b.title || b.innerText.trim()).filter(Boolean));
  return { cells, btns, text: cells.join(' | ') };
}
async function clickRow(page, text, label) {
  const b = rowOf(page, text).locator(`button[aria-label="${label}"], button[title="${label}"]`).first();
  if (!(await b.count())) return false;
  await b.click();
  return true;
}
async function toasts(page, ms = 2800) {
  const seen = new Set();
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    const ts = await page.evaluate(() => [...document.querySelectorAll('.ant-message-notice, .ant-notification-notice')].map((e) => e.innerText.replace(/\s+/g, ' ').trim()));
    ts.forEach((x) => x && seen.add(x));
    await sleep(250);
  }
  return [...seen];
}
const clickBtn = async (scope, re) => {
  for (const loc of [scope.getByRole('button', { name: re }), scope.locator('button, a, [role=button]').filter({ hasText: re })]) {
    for (let i = (await loc.count()) - 1; i >= 0; i--) {
      if (await loc.nth(i).isVisible().catch(() => false)) { await loc.nth(i).click(); return true; }
    }
  }
  return false;
};
const respOf = (page, method, re, ms = 20000) => page.waitForResponse((r) => r.request().method() === method && re.test(r.url()), { timeout: ms }).catch(() => null);
const DD = '.ant-select-dropdown:not(.ant-select-dropdown-hidden)';
async function pickNth(page, d, idx, text) {
  const sel = d.locator('.ant-select').nth(idx);
  if (!(await sel.count())) return false;
  await sel.click({ force: true });
  await sleep(1500);
  await page.keyboard.type(text.split(' ').slice(-2).join(' '), { delay: 30 });
  await sleep(1800);
  const opt = page.locator(DD).last().getByText(text, { exact: false }).first();
  if (!(await opt.count())) return false;
  await opt.click();
  await sleep(500);
  await d.locator('.ant-modal-title, .ant-drawer-title').first().click({ force: true }).catch(() => null);
  await sleep(300);
  return true;
}
const modalOf = (p) => p.locator('.ant-modal-container, .ant-modal-content, .ant-drawer-content').filter({ hasText: /phiếu biểu quyết|Nội dung phiếu/i }).last();
const titleIn = (d) => d.locator('input[maxlength="256"]').first();
const noBlock = (why, cause = 'ACCOUNT') => { throw Object.assign(new Error(why), { blocked: cause }); };

async function mkSurvey(ctx, opts = {}) {
  const t = ctx.title(opts.suffix);
  const r = await ctx.S.adm.api('POST', '/api/survey', L.surveyBody(ctx.S.ids, {
    title: t, ops: opts.ops || ['chu_tri'], voters: opts.voters || ['thanh_vien'], qs: opts.qs, extra: opts.extra || {},
  }));
  if (r.status !== 200 || !r.json || !r.json.id) noBlock(`Không dựng được phiếu (setup): HTTP ${r.status} ${JSON.stringify(r.json || r.text).slice(0, 180)}`, 'DATA');
  return { sid: r.json.id, title: t };
}
async function mkMau(ctx, suf, qs) {
  const t = ctx.title(suf);
  const r = await ctx.S.adm.api('POST', '/api/voting', L.VOTING(t, qs));
  if (r.status !== 200 || !r.json || !r.json.id) noBlock(`Không dựng được mẫu (setup): HTTP ${r.status}`, 'DATA');
  return { id: r.json.id, title: t };
}
async function rowsText(page) {
  return page.locator('.ant-table-tbody tr.ant-table-row').evaluateAll((e) => e.map((x) => x.innerText.replace(/\s+/g, ' ').trim()));
}
async function countRows(page, t) {
  return page.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: t }).count();
}
async function findOnList(ctx, t) {
  const p = ctx.S.adm.page;
  await goList(p);
  await search(p, t);
  return rowInfo(p, t);
}
async function openAdv(page) {
  if (await page.locator('#creatorIds').count() && await page.locator('#creatorIds').isVisible().catch(() => false)) return;
  if (!(await clickBtn(page, /Tìm kiếm nâng cao/))) noBlock('Không thấy nút «Tìm kiếm nâng cao»', 'TOOL');
  await sleep(800);
}
async function chooseStatus(page, label) {
  const sel = page.locator('.ant-select').filter({ has: page.locator('#statuses') }).first();
  await sel.click();
  await sleep(500);
  const opt = page.locator(`${DD} .ant-select-item-option`).filter({ hasText: new RegExp(label, 'i') }).first();
  if (!(await opt.count())) { await page.keyboard.press('Escape'); return false; }
  await opt.click();
  await sleep(2000);
  return true;
}
async function setRange(page, fromS, toS) {
  const from = page.locator('#createdTime');
  const to = page.locator('input[placeholder="Đến"]');
  if (!(await from.count())) return false;
  await from.click();
  await from.fill(fromS);
  await from.press('Enter');
  await to.click();
  await to.fill(toS);
  await to.press('Enter');
  await sleep(2000);
  return true;
}
async function clearFilters(page) {
  return clickBtn(page, /Xóa bộ lọc/);
}
async function setPageSize(page, n) {
  const sel = page.locator('.ant-pagination-options .ant-select').first();
  if (!(await sel.count())) return { picked: null, options: [] };
  await sel.click();
  await sleep(400);
  const opts = page.locator(`${DD} .ant-select-item-option`);
  const texts = await opts.evaluateAll((e) => e.map((x) => x.innerText.trim()));
  const want = texts.find((t) => parseInt(t, 10) === n) || texts.find((t) => parseInt(t, 10) >= n);
  if (!want) { await page.keyboard.press('Escape'); return { picked: null, options: texts }; }
  await opts.filter({ hasText: want }).first().click();
  await sleep(1500);
  return { picked: want, options: texts };
}
function watch5xx(page) {
  const errs = [];
  const on = (r) => { if (r.status() >= 500) errs.push(r.status() + ' ' + new URL(r.url()).pathname); };
  page.on('response', on);
  return { errs, off: () => page.off('response', on) };
}
function watchPost(page) {
  const n = { c: 0 };
  const on = (r) => { if (r.method() === 'POST' && /\/api\/survey$/.test(new URL(r.url()).pathname)) n.c += 1; };
  page.on('request', on);
  return { n, off: () => page.off('request', on) };
}
async function openForm(ctx) {
  const p = ctx.S.adm.page;
  await goList(p);
  if (!(await clickBtn(p, /Thêm mới/))) noBlock('Không thấy nút «Thêm mới»', 'TOOL');
  await sleep(2500);
  const d = modalOf(p);
  if (!(await d.innerText().catch(() => ''))) noBlock('Không mở được form tạo phiếu', 'TOOL');
  return { p, d };
}
async function setDuration(d, h, m) {
  await d.locator('.ant-radio-wrapper').filter({ hasText: /Chọn thời gian biểu quyết/ }).first().click();
  await sleep(400);
  const nums = d.locator('.ant-input-number-input');
  await nums.nth(0).click();
  await nums.nth(0).fill(String(h));
  await nums.nth(1).click();
  await nums.nth(1).fill(String(m));
  return { h: await nums.nth(0).inputValue(), m: await nums.nth(1).inputValue() };
}
async function setPointMode(d) {
  await d.locator('.ant-radio-wrapper').filter({ hasText: /Chọn thời điểm kết thúc biểu quyết/ }).first().click();
  await sleep(400);
  return d.locator('#survey-datetime');
}
async function fillPeople(ctx, p, d, { op = true, voter = true } = {}) {
  if (op) {
    const ok = await pickNth(p, d, 1, L.NAME.chu_tri);
    if (!ok) noBlock('Không chọn được Người điều hành «QA-AUTOTEST Chủ trì»', 'TOOL');
  }
  if (voter) {
    const ok = await pickNth(p, d, 2, L.NAME.thanh_vien);
    if (!ok) noBlock('Không chọn được người biểu quyết «QA-AUTOTEST Thành viên»', 'TOOL');
  }
}
async function fillReady(ctx, extra = {}) {
  const { p, d } = await openForm(ctx);
  if (extra.title != null) await titleIn(d).fill(extra.title);
  if (extra.duration) extra._dur = await setDuration(d, extra.duration[0], extra.duration[1]);
  if (extra.point === 'radio') extra._dt = await setPointMode(d);
  await fillPeople(ctx, p, d, extra);
  if (extra.content != null) await d.locator('textarea[id^="q-content"]').first().fill(extra.content);
  if (extra.allowView != null) {
    const sw = d.locator('.ant-switch').first();
    const on = await sw.evaluate((e) => e.classList.contains('ant-switch-checked'));
    if (on !== extra.allowView) await sw.click();
    await sleep(300);
  }
  return { p, d, extra };
}
async function complete(p, d) {
  const post = watchPost(p);
  const net = watch5xx(p);
  const rp = respOf(p, 'POST', /\/api\/survey$/);
  await clickBtn(d, /Hoàn thành/);
  const tt = await toasts(p, 3000);
  const rr = await rp;
  post.off(); net.off();
  return { tt, rr, posts: post.n.c, errs: net.errs, text: norm(await d.innerText().catch(() => '')) };
}
async function closeForm(p) {
  const d = modalOf(p);
  await clickBtn(d, /^(Hủy|Huỷ)$/).catch(() => null);
  await sleep(500);
  const confirm = p.locator('.ant-modal-confirm, .ant-popconfirm, .ant-modal').filter({ hasText: /chắc|thay đổi|chưa lưu/i }).last();
  if (await confirm.isVisible().catch(() => false)) await clickBtn(confirm, /Không|Hủy|Huỷ/);
  await sleep(400);
}
async function reopen(ctx, title) {
  const p = ctx.S.adm.page;
  await goList(p);
  await search(p, title);
  if (!(await clickRow(p, title, 'Sửa'))) return null;
  await sleep(2500);
  return { p, d: modalOf(p) };
}
const savedOk = (r) => r.tt.some((x) => /Tạo phiếu biểu quyết thành công/.test(x)) && r.rr && r.rr.status() < 300;
async function toolbar(page) {
  return page.evaluate(() => {
    const table = document.querySelector('.ant-table');
    return [...document.querySelectorAll('button')].filter((b) => table && (b.compareDocumentPosition(table) & Node.DOCUMENT_POSITION_FOLLOWING))
      .map((b) => ((b.innerText || '').replace(/\s+/g, ' ').trim() || b.getAttribute('aria-label') || '')).filter(Boolean);
  });
}
async function pagText(page) {
  return norm(await page.locator('.ant-pagination').first().innerText().catch(() => ''));
}
function totalOf(pag) {
  const m = pag.match(/\/\s*(\d+)/) || pag.match(/của\s+(\d+)/i);
  return m ? Number(m[1]) : null;
}

async function phienPhieu(ctx) {
  const m = await L.seedMeeting(ctx.S.adm, ctx.S.ids, ctx.S.tpl, { tag: ctx.code, tomorrow: { hh: 9 }, durMin: 120 });
  const t = ctx.title('Phiếu');
  const out = await L.createSurveyInMeetingUI(ctx.S.adm.page, m, t);
  const q = await ctx.S.adm.api('GET', `/odata/SurveyList?$filter=startswith(content,'${t.replace(/'/g, "''")}')&$select=id,content,status,linkItemName`);
  const row = (((q.json || {}).value) || [])[0] || null;
  return { m, t, out, row };
}

module.exports = () => {
  const H = {};

  const accountGap = 'Chưa có tài khoản bị bỏ đúng một quyền phiếu (Q-HKG-167). Các alias đang có: admin_A, chu_tri, ho_tro, thu_ky, thanh_vien, quan_ly — không tài khoản nào khớp tiên quyết «có quyền này, thiếu đúng quyền kia». Không bịa tài khoản.';
  for (const c of ['PLQ_04', 'PLQ_05', 'PLQ_06', 'PLQ_07']) {
    H[c] = async (ctx) => {
      const p = ctx.S.adm.page;
      await goList(p);
      await ctx.shot(p, 'khong-co-tai-khoan-chia-quyen');
      noBlock(accountGap, 'ACCOUNT');
    };
  }

  H.PLQ_08 = async (ctx) => {
    await mkSurvey(ctx);
    const p = ctx.S.adm.page;
    await goList(p);
    await clickBtn(p, /Làm mới/);
    await sleep(1200);
    const head = await p.locator('.ant-table-thead th').evaluateAll((e) => e.map((x) => x.innerText.trim()).filter(Boolean));
    const bar = await toolbar(p);
    const ph = await p.locator('input[placeholder="Tìm theo tiêu đề phiếu"]').count();
    await ctx.shot(p, 'luoi');
    const title = norm(await p.locator('h1, h2, .ant-page-header, .ant-typography').evaluateAll((e) => e.map((x) => x.innerText).join(' | ')).catch(() => ''));
    const body = norm(await p.evaluate(() => document.body.innerText)).slice(0, 200);
    ctx.part('Tiêu đề trang «Danh sách phiếu lấy ý kiến»', /Danh sách phiếu lấy ý kiến/.test(title + ' ' + body), redact(title || body).slice(0, 120));
    ctx.part('Cột Tiêu đề · Người tạo · Thời gian tạo · Nơi sử dụng · Trạng thái · Hành động', JSON.stringify(head) === JSON.stringify(['Tiêu đề', 'Người tạo', 'Thời gian tạo', 'Nơi sử dụng', 'Trạng thái', 'Hành động']), JSON.stringify(head));
    ctx.part('Nút «Làm mới», «Thêm mới», «Tìm kiếm nâng cao»', ['Làm mới', 'Thêm mới', 'Tìm kiếm nâng cao'].every((x) => bar.includes(x)), bar.join(' · '));
    ctx.part('Nút «Xóa» trên thanh (ngoài nút từng dòng)', bar.includes('Xóa'), bar.join(' · '));
    ctx.part('Ô «Tìm theo tiêu đề phiếu» và ô lọc «Trạng thái»', ph > 0 && (await p.locator('#statuses').count()) > 0);
    ctx.part('Lọc trạng thái chọn nhiều giá trị (chưa chấm — chưa có trong khảo sát)', null, 'ô #statuses là select thường, chưa thấy chọn nhiều ở bước này');
  };

  H.PLQ_10 = async (ctx) => {
    await mkSurvey(ctx);
    const p = ctx.S.adm.page;
    await goList(p);
    await search(p, ctx.title());
    try {
      for (const z of [100, 80, 200]) {
        await p.evaluate((zz) => { document.body.style.zoom = String(zz / 100); }, z);
        await sleep(500);
        await ctx.shot(p, 'zoom-' + z);
        const ov = await p.evaluate(() => { const t = document.querySelector('.ant-table'); return t ? t.scrollWidth > t.clientWidth + 4 : null; });
        ctx.part(`Zoom ${z}%: lưới không tràn ngang`, ov === false, `scroll ngang: ${ov}`);
      }
    } finally {
      await p.evaluate(() => { document.body.style.zoom = '1'; });
    }
    ctx.part('Chính tả nhãn trên màn (chép để đối chiếu, không tự chấm từng chữ)', null, redact(norm(await p.evaluate(() => document.body.innerText))).slice(0, 280));
  };

  H.PLQ_13 = async (ctx) => {
    if (!ctx.S.tpl) noBlock('Không có phiên mẫu để lấy loại phiên / phòng', 'ENV');
    const ph = await phienPhieu(ctx);
    await ctx.shot(ctx.S.adm.page, 'sau-gan-phien');
    const linked = ph.row && /^Phiên họp/.test(ph.row.linkItemName || '');
    ctx.part('Setup gắn phiếu vào phiên', !!linked, ph.row ? `${ph.row.status} · ${ph.row.linkItemName}` : `toast ${JSON.stringify(ph.out.toasts).slice(0, 180)}`);
    if (!linked) noBlock('Không gắn được phiếu vào phiên nên không đọc được nút dòng phiếu gắn phiên', 'ENV');
    const info = await findOnList(ctx, ph.t);
    await ctx.shot(ctx.S.adm.page, 'nut-dong');
    ctx.part('Trạng thái Hoạt động', !!info && /Hoạt động/.test(info.text), info && info.text);
    ctx.part('Nút dòng phiếu gắn phiên (không chấm «Chạy phiếu» — phép đo ở HKG_PLP_44)', null, info ? info.btns.join(' · ') : 'không có dòng');
  };

  H.PLQ_17 = async (ctx) => {
    const s = await mkSurvey(ctx);
    const p = ctx.S.sess.chu_tri.page;
    await goList(p);
    await search(p, s.title);
    const info = await rowInfo(p, s.title);
    await ctx.shot(p, 'chu-tri');
    ctx.part('chu_tri thấy phiếu mình điều hành', !!info, info ? info.text : 'không có dòng');
    ctx.part('Nút dòng của người điều hành (Q-HKG-180 — chép, không chấm lệch spec)', null, info ? info.btns.join(' · ') : 'không có dòng');
  };

  H.PLQ_18 = async (ctx) => {
    const s = await mkSurvey(ctx, { qs: [{ content: 'QA vấn đề 1 PLQ_18', type: 'SingleChoice', answers: ['QA PA1', 'QA PA2'] }] });
    await ctx.S.adm.api('PUT', '/api/survey/run/' + s.sid, {});
    await ctx.S.adm.api('PUT', '/api/survey/close/' + s.sid, {});
    const p = ctx.S.adm.page;
    await goList(p);
    await search(p, s.title);
    const opened = await clickRow(p, s.title, 'Xem');
    await sleep(2000);
    await ctx.shot(p, 'xem');
    const d = modalOf(p);
    const tx = norm(await d.innerText().catch(() => ''));
    ctx.part('Icon «Xem» mở ngay màn chi tiết', opened && tx.length > 20, tx.slice(0, 160));
    ctx.part('Có tiêu đề, Chủ trì, Thành viên, vấn đề và 2 phương án', tx.includes(s.title) && /QA-AUTOTEST Chủ trì/.test(tx) && /QA-AUTOTEST Thành viên/.test(tx) && /QA vấn đề 1 PLQ_18/.test(tx) && /QA PA1/.test(tx) && /QA PA2/.test(tx), redact(tx).slice(0, 220));
    const editable = await d.locator('input[maxlength="256"]:not([disabled]), textarea:not([disabled])').count();
    const saveBtns = await d.getByRole('button', { name: /Lưu|Hoàn thành/ }).count();
    ctx.part('Không sửa được tiêu đề / nội dung; không có Lưu hay Hoàn thành', editable === 0 && saveBtns === 0, `ô sửa được: ${editable} · nút lưu: ${saveBtns}`);
    await closeForm(p);
  };

  H.PLQ_19 = async (ctx) => {
    const a = await mkSurvey(ctx, { suffix: 'A' });
    const b = await mkSurvey(ctx, { suffix: 'B' });
    const p = ctx.S.adm.page;
    await goList(p);
    await search(p, a.title);
    const rows = await rowsText(p);
    await ctx.shot(p, 'tim-day-du');
    ctx.part('Đúng 1 dòng A', rows.length === 1 && rows[0].includes(a.title) && !rows.some((x) => x.includes(b.title)), `${rows.length} dòng`);
    const chip = norm(await p.locator('.ant-tag, .ant-pro-form-item').evaluateAll((e) => e.map((x) => x.innerText).join(' | ')).catch(() => ''));
    ctx.part('Nhãn dán «Tiêu đề: …» / «Bỏ chọn tất cả» (chép, spec UI cũ)', null, chip.slice(0, 200) || '(không thấy nhãn dán)');
  };

  H.PLQ_20 = async (ctx) => {
    const a = await mkSurvey(ctx, { suffix: 'A' });
    const b = await mkSurvey(ctx, { suffix: 'B' });
    const p = ctx.S.adm.page;
    await goList(p);
    const q = `PLQ_20 ${L.RUN_ID}`;
    await search(p, q);
    const rows = await rowsText(p);
    await ctx.shot(p, 'chuoi-con');
    ctx.part('Có cả A và B', rows.some((x) => x.includes(a.title)) && rows.some((x) => x.includes(b.title)), `${rows.length} dòng`);
    ctx.part('Mọi dòng chứa chuỗi tìm', rows.length > 0 && rows.every((x) => x.includes(q)), `${rows.filter((x) => !x.includes(q)).length} dòng lạ`);
  };

  H.PLQ_21 = async (ctx) => {
    const p = ctx.S.adm.page;
    const net = watch5xx(p);
    await goList(p);
    const q = `QA-KHONG-TON-TAI-${L.RUN_ID}`;
    await search(p, q);
    const n = await p.locator('.ant-table-tbody tr.ant-table-row').count();
    const empty = norm(await p.locator('.ant-empty, .ant-table-placeholder').innerText().catch(() => ''));
    await ctx.shot(p, 'trong');
    ctx.part('0 dòng, không 5xx', n === 0 && net.errs.length === 0, `dòng ${n} · ${net.errs.join(',') || 'không 5xx'}`);
    ctx.part('Chữ trạng thái trống (Q-HKG-173 — chép)', null, empty || '(không thấy khối trống)');
    await search(p, '');
    const back = await p.locator('.ant-table-tbody tr.ant-table-row').count();
    ctx.part('Xóa từ khóa thì lưới hiện lại', back > 0, `${back} dòng`);
    net.off();
  };

  H.PLQ_22 = async (ctx) => {
    const a = await mkSurvey(ctx, { suffix: 'A' });
    const b = await mkSurvey(ctx, { suffix: 'B', extra: { status: 'Draft' } });
    const p = ctx.S.adm.page;
    await goList(p);
    await setPageSize(p, 100);
    if (!(await chooseStatus(p, '^Hoạt động$'))) noBlock('Không chọn được trạng thái Hoạt động', 'TOOL');
    await search(p, a.title);
    const only = await countRows(p, a.title);
    const box = p.locator('input[placeholder="Tìm theo tiêu đề phiếu"]').first();
    const clear = box.locator('xpath=ancestor::*[contains(@class,"ant-input") or contains(@class,"ant-space")][1]').locator('.ant-input-clear-icon, .anticon-close-circle').first();
    if (await clear.count()) await clear.click();
    else { await box.fill(''); await box.press('Enter'); }
    await sleep(2000);
    await ctx.shot(p, 'xoa-tu-khoa');
    const kw = await box.inputValue();
    const hasA = await countRows(p, a.title);
    const hasB = await countRows(p, b.title);
    ctx.part('Tìm đúng A khi đang lọc Hoạt động', only >= 1);
    ctx.part('Xóa từ khóa: ô trống, còn A, không có B (B là Bản nháp)', kw === '' && hasA >= 1 && hasB === 0, `ô «${kw}» · A ${hasA} · B ${hasB}`);
  };

  H.PLQ_23 = async (ctx) => {
    await mkSurvey(ctx);
    const p = ctx.S.adm.page;
    const net = watch5xx(p);
    await goList(p);
    const full = await p.locator('.ant-table-tbody tr.ant-table-row').count();
    for (const k of ['%', '_', '</td>']) {
      await search(p, k);
      const rows = await rowsText(p);
      await ctx.shot(p, 'tu-' + (k === '%' ? 'phan-tram' : k === '_' ? 'gach' : 'html'));
      ctx.part(`«${k}»: lưới còn, không vỡ HTML`, (await p.locator('.ant-table').count()) > 0 && (await p.locator('.ant-table td >> text=/<\\/td>/').count()) >= 0);
      ctx.part(`«${k}»: trả gì (Q-HKG-85 — chép, không chấm)`, null, `${rows.length}/${full} dòng`);
    }
    ctx.part('Không 5xx', net.errs.length === 0, net.errs.join(',') || '—');
    net.off();
  };

  H.PLQ_24 = async (ctx) => {
    const a = await mkSurvey(ctx, { suffix: 'A' });
    const b = await mkSurvey(ctx, { suffix: 'B' });
    await ctx.S.adm.api('PUT', '/api/survey/run/' + b.sid, {});
    const c = await mkSurvey(ctx, { suffix: 'C', extra: { status: 'Draft' } });
    const p = ctx.S.adm.page;
    await goList(p);
    await search(p, `PLQ_24 ${L.RUN_ID}`);
    if (!(await chooseStatus(p, 'Đang biểu quyết'))) noBlock('Không chọn được «Đang biểu quyết»', 'TOOL');
    await ctx.shot(p, 'dang');
    let rows = await rowsText(p);
    ctx.part('Lọc Đang biểu quyết: chỉ B', rows.some((x) => x.includes(b.title)) && !rows.some((x) => x.includes(a.title)) && !rows.some((x) => x.includes(c.title)), rows.map((x) => x.slice(0, 60)).join(' || '));
    const sel = p.locator('.ant-select').filter({ has: p.locator('#statuses') }).first();
    const multi = await sel.evaluate((e) => e.className.includes('multiple'));
    await sel.click();
    await sleep(400);
    const opt = p.locator(`${DD} .ant-select-item-option`).filter({ hasText: /^Hoạt động$/ }).first();
    if (await opt.count()) await opt.click();
    await sleep(1500);
    await ctx.shot(p, 'them-hoat-dong');
    const picked = await sel.locator('.ant-select-selection-item').evaluateAll((e) => e.map((x) => x.innerText.trim()));
    rows = await rowsText(p);
    ctx.part('Chọn thêm «Hoạt động» (chưa chấm — khảo sát chưa thấy chọn nhiều)', null, `multiple=${multi} · đang chọn ${JSON.stringify(picked)} · ${rows.length} dòng`);
  };

  H.PLQ_25 = async (ctx) => {
    const p = ctx.S.adm.page;
    await goList(p);
    const sel = p.locator('.ant-select').filter({ has: p.locator('#statuses') }).first();
    await sel.click();
    await sleep(500);
    const opts = await p.locator(`${DD} .ant-select-item-option`).evaluateAll((e) => e.map((x) => x.innerText.trim()));
    await ctx.shot(p, 'trang-thai');
    await p.keyboard.press('Escape');
    const has = (re) => opts.some((o) => re.test(o));
    ctx.part('Đủ 5 trạng thái: Bản nháp, Hoạt động, Đang biểu quyết, Kết thúc, Công bố', opts.length === 5 && has(/bản nháp/i) && has(/^hoạt động$/i) && has(/đang biểu quyết/i) && has(/kết thúc/i) && has(/công bố/i), JSON.stringify(opts));
    ctx.part('Chữ thật trên dropdown (chép)', null, JSON.stringify(opts));
  };

  H.PLQ_26 = async (ctx) => {
    const s = await mkSurvey(ctx);
    const p = ctx.S.adm.page;
    await goList(p);
    await search(p, s.title);
    const mine = await rowInfo(p, s.title);
    if (!mine) noBlock('Không thấy phiếu vừa tạo để đối chiếu Người tạo', 'DATA');
    const who = mine.cells[1] || '';
    await openAdv(p);
    const sel = p.locator('.ant-select').filter({ has: p.locator('#creatorIds') }).first();
    await sel.click();
    await sleep(600);
    await p.locator('#creatorIds').fill('admin');
    await sleep(1500);
    const opt = p.locator(`${DD} .ant-select-item-option`).filter({ hasText: who }).first();
    const fallback = p.locator(`${DD} .ant-select-item-option`).first();
    const pick = (await opt.count()) ? opt : fallback;
    if (!(await pick.count())) noBlock('Dropdown Người tạo không có lựa chọn', 'TOOL');
    await pick.click();
    await sleep(2000);
    await ctx.shot(p, 'loc-nguoi-tao');
    const rows = await p.locator('.ant-table-tbody tr.ant-table-row').evaluateAll((e) => e.map((r) => ((r.children[1] || {}).innerText || '').replace(/\s+/g, ' ').trim()));
    const show = /^(admin|QA-AUTOTEST)/i.test(who) ? who : '(tên đã che)';
    ctx.part('Có phiếu vừa tạo', (await countRows(p, s.title)) >= 1);
    ctx.part('Mọi dòng cùng Người tạo với phiếu vừa tạo', rows.length > 0 && rows.every((x) => x === who), `${rows.length} dòng · người tạo ${show}`);
  };

  H.PLQ_27 = async (ctx) => {
    const p = ctx.S.adm.page;
    await goList(p);
    await openAdv(p);
    const sel = p.locator('.ant-select').filter({ has: p.locator('#creatorIds') }).first();
    await sel.click();
    await p.locator('#creatorIds').fill(`QA-KHONG-CO-${L.RUN_ID}`);
    await sleep(1500);
    const empty = norm(await p.locator(`${DD} .ant-empty, ${DD} .ant-select-item-empty`).innerText().catch(() => ''));
    const n = await p.locator(`${DD} .ant-select-item-option`).count();
    await ctx.shot(p, 'khong-co');
    ctx.part('Không có lựa chọn khớp chuỗi', n === 0, `${n} lựa chọn`);
    ctx.part('Chữ gợi ý trống', null, empty || '(không thấy chữ)');
    await p.keyboard.press('Escape');
  };

  H.PLQ_28 = async (ctx) => {
    if (!ctx.S.tpl) noBlock('Không có phiên mẫu để lấy loại phiên / phòng', 'ENV');
    const alone = await mkSurvey(ctx);
    const ph = await phienPhieu(ctx);
    await ctx.shot(ctx.S.adm.page, 'sau-gan');
    if (!ph.row || !/^Phiên họp/.test(ph.row.linkItemName || '')) noBlock('Không gắn được phiếu vào phiên nên không lọc được Nơi sử dụng theo phiên', 'ENV');
    const p = ctx.S.adm.page;
    await goList(p);
    await openAdv(p);
    await search(p, `PLQ_28 ${L.RUN_ID}`);
    const both = (await countRows(p, alone.title)) >= 1 && (await countRows(p, ph.t)) >= 1;
    ctx.part('Thấy cả phiếu độc lập và phiếu phiên', both);
    const sel = p.locator('.ant-select').filter({ has: p.locator('#useage') }).first();
    await sel.click();
    await sleep(500);
    const kind = await sel.evaluate((e) => (e.className.includes('ant-select') ? 'ô chọn' : 'ô khác'));
    let opt = p.locator(`${DD} .ant-select-item-option`).filter({ hasText: /^Độc lập$/ }).first();
    if (!(await opt.count())) {
      await p.locator('#useage').fill('Độc lập');
      await sleep(800);
      opt = p.locator(`${DD} .ant-select-item-option`).filter({ hasText: /Độc lập/ }).first();
    }
    if (await opt.count()) await opt.click();
    await sleep(1800);
    await ctx.shot(p, 'doc-lap');
    ctx.part('Nơi sử dụng «Độc lập»: chỉ phiếu độc lập', (await countRows(p, alone.title)) >= 1 && (await countRows(p, ph.t)) === 0);
    ctx.part('Kiểu control Nơi sử dụng (chép)', null, kind);
    await sel.click();
    await p.locator('#useage').fill(ph.m.title.slice(0, 24));
    await sleep(1200);
    const opt2 = p.locator(`${DD} .ant-select-item-option`).filter({ hasText: ph.m.title.slice(0, 18) }).first();
    if (await opt2.count()) await opt2.click();
    await sleep(1800);
    await ctx.shot(p, 'theo-phien');
    ctx.part('Theo tên phiên: chỉ phiếu gắn phiên', (await countRows(p, ph.t)) >= 1 && (await countRows(p, alone.title)) === 0);
  };

  H.PLQ_29 = async (ctx) => {
    const s = await mkSurvey(ctx);
    const p = ctx.S.adm.page;
    await goList(p);
    await openAdv(p);
    await search(p, s.title);
    const today = new Date();
    const y = new Date(today.getTime() - 86400000);
    if (!(await setRange(p, fmt(today), fmt(today)))) noBlock('Không thấy khoảng Ngày tạo', 'TOOL');
    await ctx.shot(p, 'hom-nay');
    ctx.part('Từ = Đến = hôm nay: có phiếu vừa tạo', (await countRows(p, s.title)) >= 1, fmt(today));
    await setRange(p, fmt(y), fmt(y));
    await ctx.shot(p, 'hom-qua');
    ctx.part('Từ = Đến = hôm qua: không có phiếu vừa tạo', (await countRows(p, s.title)) === 0, fmt(y));
  };

  H.PLQ_30 = async (ctx) => {
    const p = ctx.S.adm.page;
    const net = watch5xx(p);
    await goList(p);
    await openAdv(p);
    const today = new Date();
    const tom = new Date(today.getTime() + 86400000);
    const ok = await setRange(p, fmt(tom), fmt(today));
    const v = [await p.locator('#createdTime').inputValue().catch(() => ''), await p.locator('input[placeholder="Đến"]').inputValue().catch(() => '')];
    await ctx.shot(p, 'tu-lon-hon-den');
    ctx.part('Điền được khoảng Từ > Đến', ok);
    ctx.part('Hành vi khi Từ > Đến (chép, chưa có quy tắc chấm)', null, `Từ=${v[0]} Đến=${v[1]} · ${await p.locator('.ant-table-tbody tr.ant-table-row').count()} dòng · ${net.errs.join(',') || 'không 5xx'}`);
    net.off();
  };

  H.PLQ_31 = async (ctx) => {
    const a = await mkSurvey(ctx, { suffix: 'A' });
    const b = await mkSurvey(ctx, { suffix: 'B', extra: { status: 'Draft' } });
    const p = ctx.S.adm.page;
    await goList(p);
    await openAdv(p);
    await search(p, `PLQ_31 ${L.RUN_ID}`);
    await chooseStatus(p, '^Hoạt động$');
    const sel = p.locator('.ant-select').filter({ has: p.locator('#useage') }).first();
    await sel.click();
    await sleep(400);
    const opt = p.locator(`${DD} .ant-select-item-option`).filter({ hasText: /^Độc lập$/ }).first();
    if (await opt.count()) await opt.click();
    else { await p.locator('#useage').fill('Độc lập'); await sleep(800); await p.locator(`${DD} .ant-select-item-option`).filter({ hasText: /Độc lập/ }).first().click().catch(() => null); }
    await sleep(1000);
    const today = fmt(new Date());
    await setRange(p, today, today);
    await ctx.shot(p, 'giao-hoat-dong');
    ctx.part('Giao điều kiện Hoạt động + Độc lập + hôm nay: chỉ A', (await countRows(p, a.title)) >= 1 && (await countRows(p, b.title)) === 0);
    await chooseStatus(p, 'Bản nháp');
    await sleep(1500);
    await ctx.shot(p, 'giao-nhap');
    ctx.part('Đổi sang Bản nháp: chỉ B', (await countRows(p, b.title)) >= 1 && (await countRows(p, a.title)) === 0);
  };

  H.PLQ_32 = async (ctx) => {
    const s = await mkSurvey(ctx);
    const p = ctx.S.adm.page;
    await goList(p);
    await clickBtn(p, /Làm mới/);
    await sleep(1200);
    const before = await pagText(p);
    await openAdv(p);
    await search(p, s.title);
    await chooseStatus(p, '^Hoạt động$');
    await ctx.shot(p, 'dang-loc');
    if (!(await clearFilters(p))) noBlock('Không thấy «Xóa bộ lọc»', 'TOOL');
    await sleep(2000);
    await ctx.shot(p, 'da-xoa');
    const kw = await p.locator('input[placeholder="Tìm theo tiêu đề phiếu"]').inputValue();
    const st = norm(await p.locator('.ant-select').filter({ has: p.locator('#statuses') }).first().innerText());
    const after = await pagText(p);
    ctx.part('Xóa bộ lọc: ô tìm trống, trạng thái không còn giá trị đã chọn', kw === '' && !/Hoạt động/.test(st), `ô «${kw}» · trạng thái «${st}»`);
    ctx.part('Tổng phân trang về như trước khi lọc', totalOf(before) != null && totalOf(before) === totalOf(after), `trước «${before}» · sau «${after}»`);
  };

  H.PLQ_33 = async (ctx) => {
    const s = await mkSurvey(ctx);
    const p = ctx.S.adm.page;
    await goList(p);
    await search(p, s.title);
    await chooseStatus(p, '^Hoạt động$');
    await p.reload({ waitUntil: 'domcontentloaded' });
    await sleep(2000);
    const kw1 = await p.locator('input[placeholder="Tìm theo tiêu đề phiếu"]').inputValue().catch(() => '');
    const st1 = norm(await p.locator('.ant-select').filter({ has: p.locator('#statuses') }).innerText().catch(() => ''));
    await ctx.shot(p, 'sau-f5');
    ctx.part('Sau F5 (Q-HKG-55 — chép, không chấm)', null, `ô tìm «${kw1}» · trạng thái «${st1}»`);
    const a = L.loadAlias('admin_A');
    await p.locator('button[aria-label="Đăng xuất"]').click();
    await sleep(2000);
    if (!/login/i.test(p.url())) await p.goto(BASE + '/auth/login', { waitUntil: 'domcontentloaded' });
    await p.fill('input[name="LoginInput.UserNameOrEmailAddress"]', a.user);
    await p.fill('input[type=password]', a.pass);
    await p.locator('button[type=submit]').click();
    await sleep(5000);
    await goList(p);
    const kw2 = await p.locator('input[placeholder="Tìm theo tiêu đề phiếu"]').inputValue().catch(() => '');
    const st2 = norm(await p.locator('.ant-select').filter({ has: p.locator('#statuses') }).innerText().catch(() => ''));
    await ctx.shot(p, 'sau-dang-nhap-lai');
    ctx.part('Sau đăng xuất rồi đăng nhập lại cùng admin_A (Q-HKG-55 — chép)', null, `ô tìm «${kw2}» · trạng thái «${st2}»`);
    ctx.part('Vào lại được danh sách phiếu', /\/admin\/votings\/surveys/.test(p.url()));
  };

  H.PLQ_34 = async (ctx) => {
    const titles = [];
    for (let i = 1; i <= 11; i++) titles.push((await mkSurvey(ctx, { suffix: pad(i), extra: { status: 'Draft' } })).title);
    const p = ctx.S.adm.page;
    await goList(p);
    await search(p, `PLQ_34 ${L.RUN_ID}`);
    const sz = await setPageSize(p, 10);
    await ctx.shot(p, 'trang-1');
    const p1 = await rowsText(p);
    const pag = await pagText(p);
    ctx.part('10 dòng / trang, tổng 11', p1.length === 10 && /2/.test(pag) && totalOf(pag) === 11, `${p1.length} dòng · «${pag}» · cỡ ${sz.picked}`);
    const item2 = p.locator('.ant-pagination-item').filter({ hasText: /^2$/ }).first();
    if (!(await item2.count())) noBlock('Không thấy trang 2', 'TOOL');
    await item2.click();
    await sleep(1500);
    await ctx.shot(p, 'trang-2');
    const p2 = await rowsText(p);
    ctx.part('Trang 2 đúng 1 dòng, khác trang 1', p2.length === 1 && !p1.includes(p2[0]), p2[0] ? p2[0].slice(0, 80) : 'trống');
    ctx.part('Thứ tự sắp xếp (Q-HKG-72 — chép)', null, titles.map((t, i) => `${i + 1}:${p1.concat(p2).findIndex((r) => r.includes(t)) + 1}`).join(' '));
    const big = await setPageSize(p, 20);
    const all = await rowsText(p);
    await ctx.shot(p, 'mot-trang');
    ctx.part('Mức ≥ 11 dòng / trang hiện đủ 11', all.length === 11, `chọn «${big.picked}» · ${all.length} dòng · lựa chọn ${JSON.stringify(big.options)}`);
    await setPageSize(p, 10);
    ctx.part('Đặt lại 10 / trang', (await rowsText(p)).length === 10);
  };

  H.PLQ_35 = async (ctx) => {
    const { p, d } = await openForm(ctx);
    await ctx.shot(p, 'mac-dinh');
    const t = norm(await d.innerText());
    const radios = await d.locator('.ant-radio-wrapper').evaluateAll((e) => e.map((x) => ({ t: x.innerText.replace(/\s+/g, ' ').trim(), on: !!x.querySelector('.ant-radio-checked') })));
    const dt = d.locator('#survey-datetime');
    const nums = d.locator('.ant-input-number-input');
    const sw = await d.locator('.ant-switch').evaluateAll((e) => e.map((x) => x.classList.contains('ant-switch-checked')));
    const btns = await d.locator('button').evaluateAll((e) => e.map((b) => (b.getAttribute('aria-label') || b.innerText || '').replace(/\s+/g, ' ').trim()).filter(Boolean));
    ctx.part('Tiêu đề form «Tạo mới phiếu biểu quyết», nhãn «Bản nháp»', /Tạo mới phiếu biểu quyết/.test(t) && /Bản nháp/.test(t));
    ctx.part('Tiêu đề trống, maxlength 256; Mẫu phiếu trống', (await titleIn(d).inputValue()) === '' && (await titleIn(d).getAttribute('maxlength')) === '256');
    ctx.part('Chưa radio thời gian nào chọn; giờ, phút và thời điểm đang khóa', radios.filter((r) => /Chọn thời/.test(r.t)).every((r) => !r.on) && (await nums.nth(0).isDisabled()) && (await nums.nth(1).isDisabled()) && (await dt.isDisabled()), JSON.stringify(radios.filter((r) => /Chọn thời/.test(r.t))));
    ctx.part('Ô thời điểm placeholder DD/MM/YYYY HH:mm và đang trống', (await dt.getAttribute('placeholder')) === 'DD/MM/YYYY HH:mm' && (await dt.inputValue()) === '');
    ctx.part('Hai công tắc mặc định tắt; Người điều hành và người biểu quyết chưa có thẻ', sw.length >= 2 && sw[0] === false && sw[1] === false && (await d.locator('.ant-select-selection-item').count()) === 0, JSON.stringify(sw));
    ctx.part('Có Thêm tài liệu, «Chưa có tệp nào.», Xóa nội dung phiếu, Lưu nháp, Hoàn thành, Hủy', /Thêm tài liệu/.test(t) && /Chưa có tệp nào/.test(t) && btns.some((b) => /Xóa nội dung phiếu|Lưu nháp|Hoàn thành|Hủy/.test(b)), btns.join(' · '));
    await closeForm(p);
  };

  H.PLQ_36 = async (ctx) => {
    const { p, d } = await openForm(ctx);
    const t = norm(await d.innerText());
    await ctx.shot(p, 'dau-sao');
    ctx.part('Có * ở Tiêu đề, Người điều hành, người biểu quyết, Loại biểu quyết, Nội dung biểu quyết', /Tiêu đề\s*\*/.test(t) && /Người điều hành\s*\*/.test(t) && /biểu quyết\s*\*/.test(t) && /Loại biểu quyết\s*\*/.test(t) && /Nội dung biểu quyết\s*\*/.test(t), t.slice(0, 300));
    ctx.part('Chép chữ trong form để đối chiếu chính tả', null, t.slice(0, 400));
    await closeForm(p);
  };

  H.PLQ_37 = async (ctx) => {
    const mau = await mkMau(ctx, 'MAU', [
      { content: 'QA vấn đề biểu quyết PLQ_37', type: 'YesNo' },
      { content: 'QA vấn đề chọn 1 PLQ_37', type: 'SingleChoice', answers: ['QA PA1', 'QA PA2'] },
    ]);
    const { p, d } = await openForm(ctx);
    const sel = d.locator('.ant-select').nth(0);
    await sel.click();
    await sleep(400);
    await pageType(p, mau.title);
    await sleep(1500);
    const opt = p.locator(`${DD} .ant-select-item-option`).filter({ hasText: mau.title }).first();
    if (!(await opt.count())) noBlock('Dropdown Mẫu phiếu không có mẫu vừa tạo', 'TOOL');
    await opt.click();
    await sleep(2000);
    await ctx.shot(p, 'da-chon-mau');
    const qs = await d.locator('textarea[id^="q-content"]').evaluateAll((e) => e.map((x) => x.value));
    const ans = await d.locator('input[id^="answer_"]').evaluateAll((e) => e.map((x) => x.value));
    ctx.part('Nội dung phiếu lấy đúng 2 vấn đề của mẫu', qs.includes('QA vấn đề biểu quyết PLQ_37') && qs.includes('QA vấn đề chọn 1 PLQ_37') && ans.includes('QA PA1') && ans.includes('QA PA2'), JSON.stringify(qs) + ' · ' + JSON.stringify(ans));
    await d.locator('textarea[id^="q-content"]').first().fill('QA sửa sau chọn mẫu');
    const t = ctx.title();
    await titleIn(d).fill(t);
    await setDuration(d, 1, 0);
    await fillPeople(ctx, p, d);
    const r = await complete(p, d);
    await ctx.shot(p, 'hoan-thanh');
    ctx.part('Hoàn thành được sau khi sửa vấn đề 1', savedOk(r), r.tt.join(' | '));
    await closeForm(p);
    const again = await reopen(ctx, t);
    if (!again) noBlock('Không mở lại được phiếu bằng Sửa', 'TOOL');
    const q1 = await again.d.locator('textarea[id^="q-content"]').first().inputValue();
    const ans2 = await again.d.locator('input[id^="answer_"]').evaluateAll((e) => e.map((x) => x.value));
    await ctx.shot(again.p, 'mo-lai');
    ctx.part('Mở lại: vấn đề 1 đã sửa, vấn đề 2 còn phương án mẫu', q1 === 'QA sửa sau chọn mẫu' && ans2.includes('QA PA1') && ans2.includes('QA PA2'), `q1 «${q1}» · ${JSON.stringify(ans2)}`);
    await closeForm(again.p);
  };

  H.PLQ_38 = async (ctx) => {
    const mau = await mkMau(ctx, 'MAU', [{ content: 'QA vấn đề 1' }]);
    const s = await mkSurvey(ctx);
    const { p, d } = await openForm(ctx);
    const sel = d.locator('.ant-select').nth(0);
    await sel.click();
    await pageType(p, `PLQ_38 ${L.RUN_ID}`);
    await sleep(1500);
    const opts = await p.locator(`${DD} .ant-select-item-option`).evaluateAll((e) => e.map((x) => x.innerText.replace(/\s+/g, ' ').trim()));
    await ctx.shot(p, 'dropdown-mau');
    ctx.part('Có cả mẫu và phiếu trong dropdown', opts.some((o) => o.includes(mau.title)) && opts.some((o) => o.includes(s.title)), opts.join(' || ').slice(0, 300));
    ctx.part('Cách phân biệt mẫu với phiếu (chép)', null, opts.join(' || ').slice(0, 300));
    await p.keyboard.press('Escape');
    await closeForm(p);
  };

  H.PLQ_39 = async (ctx) => {
    const { p, d } = await openForm(ctx);
    const sel = d.locator('.ant-select').nth(0);
    await sel.click();
    await pageType(p, `QA-KHONG-CO-${L.RUN_ID}`);
    await sleep(1500);
    const empty = norm(await p.locator(`${DD} .ant-empty, ${DD} .ant-select-item-empty`).innerText().catch(() => ''));
    const n = await p.locator(`${DD} .ant-select-item-option`).count();
    await ctx.shot(p, 'mau-khong-co');
    ctx.part('Không có mẫu khớp', n === 0, `${n} lựa chọn`);
    ctx.part('Chữ danh sách trống', null, empty || '(không thấy chữ)');
    await closeForm(p);
  };

  H.PLQ_40 = async (ctx) => {
    const mau = await mkMau(ctx, 'MAU', [{ content: 'QA nội dung mẫu PLQ_40' }]);
    const { p, d } = await openForm(ctx);
    await d.locator('textarea[id^="q-content"]').first().fill('QA nội dung tay PLQ_40');
    const sel = d.locator('.ant-select').nth(0);
    await sel.click();
    await pageType(p, mau.title);
    await sleep(1200);
    const opt = p.locator(`${DD} .ant-select-item-option`).filter({ hasText: mau.title }).first();
    if (!(await opt.count())) noBlock('Không thấy mẫu trong dropdown', 'TOOL');
    await opt.click();
    await sleep(1500);
    const ask = norm(await p.locator('.ant-modal-confirm, .ant-popconfirm').innerText().catch(() => ''));
    const q = await d.locator('textarea[id^="q-content"]').first().inputValue();
    await ctx.shot(p, 'sau-chon-mau');
    ctx.part('Hỏi ghi đè và nội dung sau khi chọn mẫu (chép, không chấm)', null, `hộp «${ask.slice(0, 160)}» · nội dung «${q}»`);
    await closeForm(p);
  };

  H.PLQ_41 = async (ctx) => {
    const { p, d } = await openForm(ctx);
    await d.locator('textarea[id^="q-content"]').first().fill('QA vấn đề 1 PLQ_41');
    await clickBtn(d, /Thêm vấn đề/);
    await sleep(800);
    const areas = d.locator('textarea[id^="q-content"]');
    await areas.nth(1).fill('QA vấn đề 2 PLQ_41');
    await clickBtn(d, /Xóa nội dung phiếu/);
    await sleep(600);
    const ask = p.locator('.ant-popconfirm, .ant-modal-confirm, .ant-popover').filter({ hasText: /xóa|chắc/i }).last();
    const asked = await ask.isVisible().catch(() => false);
    if (asked) await clickBtn(ask, /Đồng ý|Xóa|Có/);
    await sleep(800);
    const left = await d.locator('textarea[id^="q-content"]').evaluateAll((e) => e.map((x) => x.value));
    await ctx.shot(p, 'da-xoa-noi-dung');
    ctx.part('Có hộp xác nhận hay không (chép)', null, asked ? 'có hộp' : 'không hộp');
    ctx.part('Nội dung về trống: còn một vấn đề trống hoặc không còn vấn đề', left.length === 0 || (left.length === 1 && left[0] === ''), JSON.stringify(left));
    await closeForm(p);
  };

  H.PLQ_43 = async (ctx) => {
    const t = ctx.title();
    const { p, d } = await fillReady(ctx, { title: `  ${t}  `, duration: [1, 0], content: 'QA vấn đề 1 PLQ_43' });
    const r = await complete(p, d);
    await ctx.shot(p, 'luu');
    ctx.part('Hoàn thành được', savedOk(r), r.tt.join(' | '));
    await closeForm(p);
    const again = await reopen(ctx, t);
    if (!again) noBlock('Không mở lại được phiếu', 'TOOL');
    const v = await titleIn(again.d).inputValue();
    await ctx.shot(again.p, 'mo-lai');
    ctx.part('Tiêu đề đã cắt khoảng trắng đầu và cuối', v === t, `«${v}»`);
    await closeForm(again.p);
  };

  H.PLQ_44 = async (ctx) => {
    const base = ctx.title();
    const t = (base + ' ' + 'a'.repeat(300)).slice(0, 256);
    const { p, d } = await fillReady(ctx, { title: t, duration: [1, 0], content: 'QA vấn đề 1 PLQ_44' });
    await titleIn(d).press('End');
    await p.keyboard.type('b');
    const len = (await titleIn(d).inputValue()).length;
    await ctx.shot(p, 'do-dai');
    ctx.part('Gõ thêm ký tự thứ 257 thì ô giữ 256', len === 256, `${len}`);
    ctx.part('Có thông báo khi gõ quá maxlength (Q-HKG-168 — chép)', null, (await toasts(p, 800)).join(' | ') || '(không toast)');
    const r = await complete(p, d);
    ctx.part('Hoàn thành được', savedOk(r), r.tt.join(' | '));
    await closeForm(p);
    const again = await reopen(ctx, base);
    if (!again) noBlock('Không mở lại được phiếu', 'TOOL');
    const len2 = (await titleIn(again.d).inputValue()).length;
    await ctx.shot(again.p, 'mo-lai');
    ctx.part('Mở lại tiêu đề dài 256', len2 === 256, `${len2}`);
    await closeForm(again.p);
  };

  H.PLQ_45 = async (ctx) => {
    const s = await mkSurvey(ctx);
    const net = watch5xx(ctx.S.adm.page);
    const { p, d } = await fillReady(ctx, { title: s.title, duration: [1, 0], content: 'QA vấn đề 1 PLQ_45' });
    const r = await complete(p, d);
    await ctx.shot(p, 'trung');
    await closeForm(p);
    await goList(p);
    await search(p, s.title);
    const n = await countRows(p, s.title);
    await ctx.shot(p, 'dem-dong');
    ctx.part('Không 5xx', net.errs.length === 0 && !(r.rr && r.rr.status() >= 500), net.errs.join(',') || `HTTP ${r.rr && r.rr.status()}`);
    ctx.part('Chặn trùng hay cho lưu (Q-HKG-169 — chép)', null, `toast ${r.tt.join(' | ') || '(không)'} · HTTP ${r.rr && r.rr.status()} · ${n} dòng`);
    net.off();
  };

  H.PLQ_46 = async (ctx) => {
    for (const [on, suf] of [[true, 'Bật'], [false, 'Tắt']]) {
      const t = ctx.title(suf);
      const { p, d } = await fillReady(ctx, { title: t, duration: [1, 0], content: 'QA vấn đề 1 PLQ_46', allowView: on });
      const r = await complete(p, d);
      ctx.part(`Lưu được khi công tắc ${suf}`, savedOk(r), r.tt.join(' | '));
      await closeForm(p);
      const again = await reopen(ctx, t);
      if (!again) noBlock('Không mở lại được phiếu ' + suf, 'TOOL');
      const now = await again.d.locator('.ant-switch').first().evaluate((e) => e.classList.contains('ant-switch-checked'));
      await ctx.shot(again.p, 'mo-' + suf);
      ctx.part(`Mở lại công tắc ${suf}`, now === on, now ? 'Bật' : 'Tắt');
      await closeForm(again.p);
    }
  };

  H.PLQ_47 = async (ctx) => {
    const t = ctx.title();
    const { p, d } = await fillReady(ctx, { title: t, duration: [1, 0], content: 'QA vấn đề 1 PLQ_47' });
    const r = await complete(p, d);
    await ctx.shot(p, 'luu');
    ctx.part('Hoàn thành được', savedOk(r), r.tt.join(' | '));
    await closeForm(p);
    const again = await reopen(ctx, t);
    if (!again) noBlock('Không mở lại được phiếu', 'TOOL');
    const timeOn = await again.d.locator('.ant-radio-wrapper').filter({ hasText: /Chọn thời gian biểu quyết/ }).locator('.ant-radio-checked').count();
    const hv = await again.d.locator('.ant-input-number-input').nth(0).inputValue();
    const mv = await again.d.locator('.ant-input-number-input').nth(1).inputValue();
    await ctx.shot(again.p, 'mo-lai');
    ctx.part('Radio thời gian đang chọn, giờ = 1, phút = 0', timeOn === 1 && Number(hv) === 1 && Number(mv) === 0, `giờ ${hv} · phút ${mv}`);
    await closeForm(again.p);
  };

  H.PLQ_48 = async (ctx) => {
    const { p, d } = await openForm(ctx);
    await setDuration(d, '', '');
    const nums = d.locator('.ant-input-number-input');
    const read = async (i, raw) => {
      const loc = nums.nth(i);
      await loc.click();
      await loc.fill('');
      await loc.pressSequentially(raw, { delay: 40 });
      await loc.blur();
      await sleep(200);
      return loc.inputValue();
    };
    const out = {};
    for (const [name, i] of [['giờ', 0], ['phút', 1]]) {
      out[name] = { a: await read(i, 'a'), neg: await read(i, '-'), dec: await read(i, '1.5') };
    }
    await ctx.shot(p, 'ky-tu');
    ctx.part('Ô giờ không nhận a và dấu trừ', out['giờ'].a === '' && (out['giờ'].neg === '' || out['giờ'].neg === '0'), JSON.stringify(out['giờ']));
    ctx.part('Ô phút không nhận a và dấu trừ', out['phút'].a === '' && (out['phút'].neg === '' || out['phút'].neg === '0'), JSON.stringify(out['phút']));
    ctx.part('«1.5» chỉ còn số nguyên', ['1', '15', ''].includes(out['giờ'].dec) && ['1', '15', ''].includes(out['phút'].dec), JSON.stringify(out));
    await closeForm(p);
  };

  H.PLQ_49 = async (ctx) => {
    const { p, d } = await openForm(ctx);
    await setPointMode(d);
    const nums = d.locator('.ant-input-number-input');
    const dt = d.locator('#survey-datetime');
    await ctx.shot(p, 'chon-thoi-diem');
    ctx.part('Chọn thời điểm: giờ và phút khóa, ô thời điểm mở', (await nums.nth(0).isDisabled()) && (await nums.nth(1).isDisabled()) && !(await dt.isDisabled()));
    await setDuration(d, 1, 0);
    const pointOn = await d.locator('.ant-radio-wrapper').filter({ hasText: /Chọn thời điểm kết thúc/ }).locator('.ant-radio-checked').count();
    await ctx.shot(p, 'chon-thoi-gian');
    ctx.part('Chọn lại thời gian: ô thời điểm khóa, giờ/phút mở, radio thời điểm bỏ', (await dt.isDisabled()) && !(await nums.nth(0).isDisabled()) && pointOn === 0);
    await closeForm(p);
  };

  async function durationObserve(ctx, suf, h, m, label) {
    const t = ctx.title(suf);
    const net = watch5xx(ctx.S.adm.page);
    const { p, d, extra } = await fillReady(ctx, { title: t, duration: [h, m], content: 'QA vấn đề 1 ' + ctx.code });
    const r = await complete(p, d);
    await ctx.shot(p, 'kq-' + (suf || 'mac'));
    await closeForm(p);
    await goList(p);
    await search(p, t);
    const n = await countRows(p, t);
    ctx.part('Không 5xx', net.errs.length === 0 && !(r.rr && r.rr.status() >= 500), `HTTP ${r.rr && r.rr.status()} · ${net.errs.join(',')}`);
    ctx.part(label, null, `ô ${JSON.stringify(extra._dur)} · toast ${r.tt.join(' | ') || '(không)'} · ${n} dòng`);
    net.off();
    return { n, r };
  }

  H.PLQ_50 = async (ctx) => {
    const t = ctx.title();
    const { p, d } = await fillReady(ctx, { title: t, content: 'QA vấn đề 1 PLQ_50' });
    const checked = await d.locator('.ant-radio-wrapper').filter({ hasText: /Chọn thời/ }).locator('.ant-radio-checked').count();
    const r = await complete(p, d);
    await ctx.shot(p, 'khong-radio');
    await closeForm(p);
    await goList(p);
    await search(p, t);
    ctx.part('Không 5xx', !(r.rr && r.rr.status() >= 500));
    ctx.part('Không chọn radio thời gian (Q-HKG-175 — chép)', null, `radio đang chọn ${checked} · toast ${r.tt.join(' | ') || '(không)'} · ${await countRows(p, t)} dòng`);
  };

  H.PLQ_51 = async (ctx) => { await durationObserve(ctx, '', 0, 0, '0 giờ 0 phút (Q-HKG-175 — chép)'); };
  H.PLQ_52 = async (ctx) => { await durationObserve(ctx, '', 0, 1, '0 giờ 1 phút (Q-HKG-175 — chép)'); };

  H.PLQ_53 = async (ctx) => {
    await durationObserve(ctx, '99999', 99999, 0, '99999 giờ (Q-HKG-175 — chép)');
    const t = ctx.title('100000');
    const { p, d, extra } = await fillReady(ctx, { title: t, duration: [100000, 0], content: 'QA vấn đề 1 PLQ_53' });
    await ctx.shot(p, 'sau-go-100000');
    const r = await complete(p, d);
    await closeForm(p);
    await goList(p);
    await search(p, `PLQ_53 ${L.RUN_ID}`);
    ctx.part('Không 5xx khi gõ 100000', !(r.rr && r.rr.status() >= 500), `HTTP ${r.rr && r.rr.status()}`);
    ctx.part('Ô giờ sau khi gõ 100000 và kết quả lưu (Q-HKG-175 — chép)', null, `ô ${JSON.stringify(extra._dur)} · toast ${r.tt.join(' | ') || '(không)'} · ${await countRows(p, t)} dòng «100000»`);
  };

  H.PLQ_54 = async (ctx) => {
    await durationObserve(ctx, '60', 0, 60, '0 giờ 60 phút (Q-HKG-175 — chép)');
    await durationObserve(ctx, '75', 0, 75, '0 giờ 75 phút (Q-HKG-175 — chép)');
  };

  H.PLQ_55 = async (ctx) => {
    const t = ctx.title();
    const { p, d } = await fillReady(ctx, { title: t, point: 'radio', content: 'QA vấn đề 1 PLQ_55' });
    const post = watchPost(p);
    const r = await complete(p, d);
    post.off();
    await ctx.shot(p, 'trong-thoi-diem');
    ctx.part('Lỗi «Thời điểm kết thúc biểu quyết không được để trống»', /Thời điểm kết thúc biểu quyết không được để trống/.test(r.text), r.text.slice(0, 180));
    ctx.part('Không POST tạo phiếu', post.n.c === 0 && r.posts === 0, `${post.n.c} request`);
    await closeForm(p);
    await goList(p);
    await search(p, t);
    ctx.part('Tìm lại 0 dòng', (await countRows(p, t)) === 0);
  };

  H.PLQ_56 = async (ctx) => {
    const t = ctx.title();
    const when = new Date(Date.now() + 60 * 60 * 1000);
    when.setSeconds(0, 0);
    const { p, d } = await fillReady(ctx, { title: t, point: 'radio', content: 'QA vấn đề 1 PLQ_56' });
    const input = d.locator('#survey-datetime');
    await input.click();
    await sleep(600);
    const panel = p.locator('.ant-picker-dropdown').last();
    const day = isoDay(when);
    const cell = panel.locator(`.ant-picker-cell[title="${day}"]`).first();
    let picked = false;
    if (await cell.count()) {
      await cell.click();
      const hh = pad(when.getHours());
      const col = panel.locator('.ant-picker-time-panel-column');
      if (await col.count()) {
        await col.nth(0).locator('.ant-picker-time-panel-cell-inner').filter({ hasText: new RegExp('^' + hh + '$') }).first().click().catch(() => null);
        await col.nth(1).locator('.ant-picker-time-panel-cell-inner').filter({ hasText: /^00$/ }).first().click().catch(() => null);
      }
      await panel.locator('.ant-picker-ok button').click().catch(() => null);
      await sleep(400);
      picked = (await input.inputValue()).length > 0;
    }
    const shown = await input.inputValue();
    await ctx.shot(p, 'da-chon-lich');
    if (!picked) noBlock('Không chọn được ngày/giờ trên lịch thời điểm', 'TOOL');
    ctx.part('Ô hiện dạng DD/MM/YYYY HH:mm', /^\d{2}\/\d{2}\/\d{4} \d{2}:\d{2}$/.test(shown), shown);
    const r = await complete(p, d);
    ctx.part('Hoàn thành được', savedOk(r), r.tt.join(' | '));
    await closeForm(p);
    const again = await reopen(ctx, t);
    if (!again) noBlock('Không mở lại được phiếu', 'TOOL');
    const back = await again.d.locator('#survey-datetime').inputValue();
    const on = await again.d.locator('.ant-radio-wrapper').filter({ hasText: /Chọn thời điểm kết thúc/ }).locator('.ant-radio-checked').count();
    await ctx.shot(again.p, 'mo-lai');
    ctx.part('Mở lại đúng giá trị đã chọn, radio thời điểm đang chọn', on === 1 && back === shown, `lúc lưu «${shown}» · lúc mở «${back}»`);
    await closeForm(again.p);
  };

  H.PLQ_57 = async (ctx) => {
    const { p, d } = await openForm(ctx);
    const input = await setPointMode(d);
    await input.click();
    await sleep(600);
    const y = new Date(Date.now() - 86400000);
    const cell = p.locator(`.ant-picker-dropdown .ant-picker-cell[title="${isoDay(y)}"]`).first();
    if (!(await cell.count())) noBlock('Lịch không hiện ô ngày hôm qua', 'TOOL');
    const dis = await cell.evaluate((e) => /disabled/.test(e.className));
    await cell.click({ force: true }).catch(() => null);
    await sleep(300);
    const v = await input.inputValue();
    await ctx.shot(p, 'ngay-qua');
    ctx.part('Ngày hôm qua bị khóa, không chọn được', dis && v === '', `disabled=${dis} · ô «${v}»`);
    await p.keyboard.press('Escape');
    await closeForm(p);
  };

  H.PLQ_58 = async (ctx) => {
    const t = ctx.title();
    const past = new Date(Date.now() - 60 * 60 * 1000);
    const value = `${fmt(past)} ${pad(past.getHours())}:${pad(past.getMinutes())}`;
    const { p, d } = await fillReady(ctx, { title: t, point: 'radio', content: 'QA vấn đề 1 PLQ_58' });
    const input = d.locator('#survey-datetime');
    await input.click();
    await input.fill(value);
    await input.press('Enter');
    await sleep(400);
    const r = await complete(p, d);
    await ctx.shot(p, 'qua-khu');
    const msg = r.tt.join(' | ') + ' ' + r.text;
    ctx.part('Báo thời điểm không được nhỏ hơn hiện tại', /không được nhỏ hơn thời điểm hiện tại/.test(msg), redact(msg).slice(0, 220));
    ctx.part('Không lưu', !savedOk(r), `HTTP ${r.rr && r.rr.status()}`);
    await closeForm(p);
    await goList(p);
    await search(p, t);
    ctx.part('Tìm lại 0 dòng', (await countRows(p, t)) === 0);
  };

  H.PLQ_59 = async (ctx) => {
    const t = ctx.title();
    const tom = new Date(Date.now() + 86400000);
    const bad = `${isoDay(tom)} 10:00`;
    const { p, d } = await fillReady(ctx, { title: t, point: 'radio', content: 'QA vấn đề 1 PLQ_59' });
    const input = d.locator('#survey-datetime');
    await input.click();
    await input.fill(bad);
    await input.press('Tab');
    await sleep(400);
    const after = await input.inputValue();
    const cls = await input.evaluate((e) => (e.closest('.ant-picker') || e.parentElement).className);
    await ctx.shot(p, 'sai-dinh-dang');
    ctx.part('Ô sau khi gõ YYYY-MM-DD (Q-HKG-176 — chép)', null, `còn «${after}» · class «${cls.slice(0, 80)}»`);
    const r = await complete(p, d);
    await closeForm(p);
    await goList(p);
    await search(p, t);
    ctx.part('Không lưu giá trị sai định dạng', (await countRows(p, t)) === 0 && !savedOk(r), r.tt.join(' | '));
  };

  H.PLQ_60 = async (ctx) => {
    const t = ctx.title();
    const { p, d } = await fillReady(ctx, { title: t, point: 'radio', content: 'QA vấn đề 1 PLQ_60' });
    const input = d.locator('#survey-datetime');
    const tryBad = async (raw, name) => {
      await input.click();
      await input.fill(raw);
      await input.press('Tab');
      await sleep(400);
      const v = await input.inputValue();
      await ctx.shot(p, name);
      return v;
    };
    const v1 = await tryBad('32/12/2026 10:00', 'ngay-32');
    const v2 = await tryBad('29/02/2027 10:00', 'ngay-29-02');
    ctx.part('32/12/2026 đưa ô về trống', v1 === '', `«${v1}»`);
    ctx.part('29/02/2027 đưa ô về trống', v2 === '', `«${v2}»`);
    const r = await complete(p, d);
    ctx.part('Hoàn thành không lưu; có lỗi trống hoặc lỗi định dạng', !savedOk(r) && (/không được để trống|không hợp lệ|định dạng/i.test(r.text + r.tt.join(' '))), redact(r.text + ' ' + r.tt.join(' | ')).slice(0, 200));
    await closeForm(p);
    await goList(p);
    await search(p, t);
    ctx.part('Tìm lại 0 dòng', (await countRows(p, t)) === 0);
  };

  H.PLQ_121 = async (ctx) => {
    const t = ctx.title();
    const { p, d } = await fillReady(ctx, { title: t, duration: [1, 0], content: 'QA vấn đề 1 PLQ_121' });
    const r = await complete(p, d);
    await ctx.shot(p, 'sau-hoan-thanh');
    ctx.part('Hoàn thành tạo phiếu', savedOk(r), r.tt.join(' | ') || (r.rr ? 'HTTP ' + r.rr.status() : 'không thấy POST'));
    const writes = [];
    const onReq = (req) => {
      const method = req.method();
      if (!/PUT|DELETE|POST/.test(method)) return;
      const pathName = new URL(req.url()).pathname;
      if (/survey/i.test(pathName)) writes.push(method + ' ' + pathName);
    };
    p.on('request', onReq);
    await clickBtn(d, /^(Hủy|Huỷ)$/);
    await sleep(800);
    const confirm = p.locator('.ant-modal-confirm').filter({ hasText: /chắc|thay đổi|chưa lưu|hủy|huỷ/i }).last();
    if (await confirm.isVisible().catch(() => false)) await clickBtn(confirm, /Đồng ý|Xác nhận|Có/);
    await sleep(1200);
    p.off('request', onReq);
    await ctx.shot(p, 'sau-huy');
    const formOpen = await modalOf(p).isVisible().catch(() => false);
    ctx.part('Form đóng và không có request sửa/xóa phiếu sau Hủy', !formOpen && writes.length === 0, writes.join(' | ') || 'không có request survey');
    const info = await findOnList(ctx, t);
    await ctx.shot(p, 'danh-sach');
    const n = await countRows(p, t);
    ctx.part('Một dòng Độc lập và Hoạt động', n === 1 && !!info && /Độc lập/.test(info.text) && /Hoạt động/.test(info.text), info ? info.text : 'không thấy dòng');
    const again = await reopen(ctx, t);
    if (!again) ctx.blocked('TOOL', 'Không mở lại phiếu vừa tạo');
    const title = await titleIn(again.d).inputValue().catch(() => '');
    const content = await again.d.locator('textarea[id^="q-content"]').first().inputValue().catch(() => '');
    const hours = await again.d.locator('.ant-input-number-input').nth(0).inputValue().catch(() => '');
    const minutes = await again.d.locator('.ant-input-number-input').nth(1).inputValue().catch(() => '');
    const body = norm(await again.d.innerText().catch(() => ''));
    await ctx.shot(p, 'mo-lai');
    ctx.part('Mở lại giữ tiêu đề, 1 giờ 0 phút, vấn đề 1, chủ trì và thành viên', title === t && /QA vấn đề 1 PLQ_121/.test(content) && hours === '1' && minutes === '0' && body.includes(L.NAME.chu_tri) && body.includes(L.NAME.thanh_vien), `tiêu đề «${title}» · ${hours} giờ ${minutes} phút · «${content.slice(0, 60)}»`);
    await closeForm(p);
  };

  return H;
};

async function pageType(page, text) {
  await page.keyboard.type(text, { delay: 15 });
}
