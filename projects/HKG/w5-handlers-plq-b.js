/** Wave 5 · Phiếu lấy ý kiến — danh sách & form, nửa sau (PLQ_61…123, trừ 117–122 và lane security).
 *  Khuôn w5-handlers-mp3.js. Không sửa w5-handlers.js. Không bấm «Bắt đầu phiên», không đổi vai trò.
 *  Khảo sát form 2026-10-14: «Thêm mới» phải bấm nút đang hiện (bản .last() bị ẩn);
 *  hộp «Thêm tài liệu»: kéo file, «Xác nhận», «Chọn từ thư viện tài liệu», accept txt/doc/docx/xls/xlsx/pdf/png/jpg, chữ «Tối đa 50MB»;
 *  ô người là cây đơn vị — gõ «Chủ trì» / «Thành viên» thì lọc ra đúng alias. */
const L = require('./w5-lib');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { execSync } = require('child_process');
const { sleep, BASE, NAME } = L;

const FX = (rel) => path.join(__dirname, '..', '..', 'shared', 'upload-fixtures', 'data', rel);
const mask = (s) => String(s == null ? '' : s).replace(/[\w.+-]+@[\w.-]+/g, '<email>');
const tenTep = (ctx, leaf) => `QA-AUTOTEST ${ctx.code} ${L.RUN_ID} ${leaf}`;

module.exports = (H0) => {
  if (!H0 || !H0._h || !H0._m) throw new Error('Cần w5-handlers đã nạp (_h, _m) — không sửa file đó, chỉ truyền vào');
  const { goList, search, rowOf, rowInfo, clickRow, toasts, clickBtn, respOf, pickNth, norm, ROUTE } = H0._h;
  const { mkSurvey, runApi } = H0._m;
  const H = {};

  // UI 25/11/2026: tiêu đề form đổi «Tạo mới phiếu lấy ý kiến» (trước: phiếu biểu quyết).
  const modalOf = (p, re = /phiếu (biểu quyết|lấy ý kiến)/i) => p.locator('.ant-modal-container, .ant-modal-content, .ant-drawer-content, .ant-modal').filter({ hasText: re }).last();
  const addon = (d, x) => d.locator('.ant-input-group-wrapper, .ant-input-number-group-wrapper, .ant-space-compact, .ant-input-group').filter({ hasText: new RegExp('^\\s*' + x + '\\s*$') }).locator('input').first();
  const qIn = (d) => d.locator('textarea[id^="q-content"]');
  const ansIn = (d) => d.locator('input[id^="answer_"]:not([disabled])');
  const titleIn = (d) => d.locator('input[maxlength="256"]').first();

  async function openCreate(ctx) {
    const p = ctx.S.adm.page;
    await goList(p, ROUTE.surveys);
    // Nút primary «Thêm mới» — tránh bản ẩn (.last() từng fail trên UI mới).
    const add = p.locator('button.ant-btn-primary').filter({ hasText: /Thêm mới|Tạo mới/ }).first();
    if (await add.count()) await add.click({ force: true });
    else if (!(await clickBtn(p, /Thêm mới/))) ctx.blocked('TOOL', 'Không bấm được «Thêm mới»');
    await sleep(3000);
    const d = modalOf(p);
    if (!(await d.count())) ctx.blocked('TOOL', 'Không mở được form «Tạo mới phiếu lấy ý kiến / biểu quyết»');
    return { p, d };
  }
  async function setGio(d, h, m) {
    await d.locator('.ant-radio-wrapper').filter({ hasText: /Chọn thời gian biểu quyết/ }).first().click();
    await sleep(400);
    await addon(d, 'giờ').fill(String(h));
    await addon(d, 'phút').fill(String(m));
  }
  async function dien(ctx, opt = {}) {
    const { p, d } = await openCreate(ctx);
    const title = opt.title || ctx.title(opt.suf || '');
    if (opt.title !== false) await titleIn(d).fill(title);
    if (opt.time !== false) await setGio(d, opt.h != null ? opt.h : 1, opt.m != null ? opt.m : 0);
    let op = true; let voter = true;
    if (opt.op !== false) op = await pickNth(p, d, 1, opt.opName || NAME.chu_tri);
    if (opt.voter !== false) voter = await pickNth(p, d, 2, opt.voterName || NAME.thanh_vien);
    if (opt.content !== false) await qIn(d).first().fill(opt.content == null ? ('QA vấn đề 1 ' + ctx.code) : opt.content);
    return { p, d, title, op, voter };
  }
  async function hoanThanh(p, d) {
    const rp = respOf(p, 'POST', /\/api\/survey$/, 25000);
    const clicked = await clickBtn(d, /Hoàn thành/);
    const tt = await toasts(p, 3000);
    const rr = await rp;
    return { tt, rr, clicked };
  }
  function choApi(page, ms = 20000) {
    return new Promise((resolve) => {
      const t = setTimeout(() => { page.off('response', on); resolve(null); }, ms);
      function on(r) {
        const m = r.request().method();
        if ((m === 'POST' || m === 'PUT' || m === 'DELETE') && /\/api\/survey(?:\/|$|\?)/.test(r.url())) {
          clearTimeout(t); page.off('response', on); resolve(r);
        }
      }
      page.on('response', on);
    });
  }
  async function bamLuu(p, d, re) {
    const pend = choApi(p);
    const clicked = await clickBtn(d, re);
    const tt = await toasts(p, 2500);
    const rr = await pend;
    return { tt, rr, clicked };
  }
  function trap(page) {
    const bad = []; const posts = []; const dels = [];
    const onR = (r) => { if (r.status() >= 500 && /\/api\/|\/odata\//.test(r.url())) bad.push(r.status() + ' ' + new URL(r.url()).pathname.slice(0, 80)); };
    const onQ = (r) => {
      if (r.method() === 'POST' && /\/api\/survey$/.test(r.url())) posts.push(1);
      if (r.method() === 'DELETE' && /survey/i.test(r.url())) dels.push(1);
    };
    page.on('response', onR); page.on('request', onQ);
    return { bad, posts, dels, off() { page.off('response', onR); page.off('request', onQ); } };
  }
  async function dongForm(p, d) {
    if (!(await clickBtn(d || p, /^(Hủy|Huỷ)$/))) await clickBtn(d || p, /^Đóng$/);
    await sleep(700);
    const pop = p.locator('.ant-modal-confirm, .ant-popconfirm').last();
    let asked = '';
    if (await pop.count() && await pop.isVisible().catch(() => false)) {
      asked = norm(await pop.innerText().catch(() => ''));
      await pop.getByRole('button', { name: /^(Đồng ý|Có|OK|Xác nhận)$/ }).last().click().catch(() => null);
      await sleep(400);
    }
    return asked;
  }
  async function theChon(d) {
    return d.locator('.ant-select-selection-item').evaluateAll((e) => e.map((x) => x.innerText.replace(/×/g, '').replace(/\s+/g, ' ').trim()).filter(Boolean));
  }
  async function coThe(d, name) {
    return (await d.locator('.ant-select-selection-item').filter({ hasText: name }).count()) > 0;
  }
  async function boThe(d, name) {
    const item = d.locator('.ant-select-selection-item').filter({ hasText: name }).first();
    if (!(await item.count())) return false;
    const x = item.locator('.ant-select-selection-item-remove, .anticon-close').first();
    if (!(await x.count())) return false;
    await x.click(); await sleep(400); return true;
  }
  async function listApi(ctx, prefix) {
    const q = String(prefix).replace(/'/g, "''");
    const r = await ctx.S.adm.api('GET', `/odata/SurveyList?$top=40&$filter=startswith(content,'${q}')&$select=id,content,status`);
    return ((r.json || {}).value) || [];
  }
  async function demDong(ctx, text) {
    const p = ctx.S.adm.page;
    await goList(p, ROUTE.surveys);
    await search(p, text);
    const n = await p.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: text }).count();
    const api = await listApi(ctx, text);
    return { p, n, api };
  }
  async function moSua(ctx, title) {
    const p = ctx.S.adm.page;
    await goList(p, ROUTE.surveys);
    await search(p, title);
    if (!(await clickRow(p, title, 'Sửa'))) return null;
    await sleep(2500);
    const d = modalOf(p);
    if (!(await d.count())) return null;
    return { p, d };
  }
  async function nut(d) {
    return d.locator('button').evaluateAll((e) => [...new Set(e.map((b) => (b.getAttribute('aria-label') || b.innerText || '').replace(/\s+/g, ' ').trim()).filter((t) => t && t.length < 40))]);
  }
  const dongPhieu = (ctx, sid) => ctx.S.adm.api('PUT', '/api/survey/close/' + sid, {});
  const congBo = (ctx, sid) => ctx.S.adm.api('PUT', '/api/survey/publish/' + sid, {});
  // UI 25/11: toast «Tạo phiếu lấy ý kiến thành công» (trước: phiếu biểu quyết).
  const okTao = (r) => !!(r && r.rr && r.rr.status() < 300 && r.tt.some((x) => /Tạo phiếu (biểu quyết|lấy ý kiến) thành công/.test(x)));

  async function moTep(p, d) {
    if (!(await clickBtn(d, /Thêm tài liệu/))) return null;
    await sleep(1200);
    const pop = p.locator('[role=dialog].ant-modal, .ant-modal-content').filter({ hasText: /Kéo file từ máy vào/ }).last();
    if (!(await pop.count())) return null;
    return pop;
  }
  async function ganTep(p, d, file, name) {
    if (!fs.existsSync(file)) return { ok: false, why: 'thiếu fixture', txt: file };
    const pop = await moTep(p, d);
    if (!pop) return { ok: false, why: 'không mở hộp Thêm tài liệu', txt: '' };
    let txt = '';
    try {
      await pop.locator('input[type=file]').last().setInputFiles({ name, mimeType: 'application/octet-stream', buffer: fs.readFileSync(file) });
      await sleep(1500);
      txt = norm(await pop.innerText());
    } catch (e) { return { ok: false, why: String(e.message).split('\n')[0], txt: '', pop }; }
    if (!txt.includes(name)) return { ok: false, why: 'không vào File chờ xác nhận', txt, pop, pending: false };
    await clickBtn(pop, /^Xác nhận$/);
    await sleep(1500);
    const form = norm(await d.innerText());
    return { ok: form.includes(name), txt, pop, pending: true };
  }
  async function loai(d, idx, re) {
    await d.locator('.ant-radio-wrapper').filter({ hasText: re }).nth(idx).click();
    await sleep(700);
  }
  async function themVanDe(d) { await clickBtn(d, /Thêm vấn đề/); await sleep(800); }
  async function tickCay(page, d, re) {
    await d.locator('.ant-select').nth(2).click({ force: true });
    await sleep(800);
    const dd = page.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden)').last();
    const seen = [];
    // Build hiện tại hiển thị dropdown, giữ nhánh cây cho build cũ.
    if (await dd.locator('.ant-select-item-option').count()) {
      const hit = dd.locator('.ant-select-item-option').filter({ hasText: re }).first();
      if (await hit.count()) { await hit.click(); await page.keyboard.press('Escape'); return { ok: true, seen: ['Dropdown thay cây'] }; }
      return { ok: false, seen: ['Không tìm thấy lựa chọn phù hợp trong dropdown'] };
    }
    const holder = dd.locator('.ant-select-tree-list-holder').first();
    for (let i = 0; i < 25; i++) {
      const titles = await dd.locator('.ant-select-tree-title, .ant-select-tree-node-content-wrapper').evaluateAll((e) => e.map((x) => x.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean));
      for (const t of titles) if (!seen.includes(t)) seen.push(t);
      const blob = norm(await dd.innerText().catch(() => ''));
      if (re.test(blob) || seen.some((t) => re.test(t))) {
        const node = dd.locator('.ant-select-tree-treenode, .ant-select-tree-node-content-wrapper').filter({ hasText: re }).first();
        if (await node.count()) {
          const cb = node.locator('.ant-select-tree-checkbox').first();
          if (await cb.count()) await cb.click(); else await node.click();
          await sleep(600);
          return { ok: true, seen };
        }
      }
      const sw = dd.locator('.ant-select-tree-switcher_close');
      if (i < 10 && await sw.count()) await sw.first().click().catch(() => null);
      if (await holder.count()) await holder.evaluate((el) => { el.scrollTop += 280; }).catch(() => null);
      await sleep(250);
    }
    return { ok: false, seen };
  }

  H.PLQ_61 = async (ctx) => {
    const { p, d, title } = await dien(ctx, { time: false });
    await d.locator('.ant-radio-wrapper').filter({ hasText: /thời điểm kết thúc/i }).first().click();
    await sleep(500);
    const when = new Date(Date.now() + 60e3);
    const pad = (n) => String(n).padStart(2, '0');
    const val = `${pad(when.getDate())}/${pad(when.getMonth() + 1)}/${when.getFullYear()} ${pad(when.getHours())}:${pad(when.getMinutes())}`;
    const inp = d.locator('#survey-datetime, input[placeholder="DD/MM/YYYY HH:mm"]').first();
    await inp.click().catch(() => null);
    await inp.fill(val).catch(() => null);
    await inp.press('Enter').catch(() => null);
    await sleep(400);
    const t = trap(p);
    try {
      const r = await hoanThanh(p, d);
      await ctx.shot(p, 'sau-hoan-thanh');
      const got = await inp.inputValue().catch(() => '');
      ctx.part('Phút hiện tại +1: lưu được hay báo (Observed, Q-HKG-176)', null, `nhập ${val} · ô «${got}» · HTTP ${r.rr && r.rr.status()} · ${mask(r.tt.join(' | '))}`);
      ctx.part('Không 5xx', t.bad.length === 0 && !(r.rr && r.rr.status() >= 500), t.bad.join(',') || '—');
      await dongForm(p, d);
    } finally { t.off(); }
    const dem = await demDong(ctx, title);
    await ctx.shot(p, 'luoi');
    ctx.part('Có dòng trên lưới hay không (chép)', null, `lưới ${dem.n} · API ${dem.api.length}`);
  };

  H.PLQ_63 = async (ctx) => {
    const { p, d, title } = await dien(ctx, { op: false });
    const sel = d.locator('.ant-select').nth(1);
    await sel.click({ force: true }); await sleep(500);
    await p.keyboard.type('QA-AUTOTEST Chủ', { delay: 25 }); await sleep(1800);
    const dd = p.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden)').last();
    const raw = norm(await dd.innerText().catch(() => ''));
    await ctx.shot(p, 'goi-y');
    ctx.part('Gợi ý còn tên chứa chuỗi gõ và có Chủ trì', /Chủ trì/.test(raw) && /QA-AUTOTEST Chủ/.test(raw), mask(raw).slice(0, 220));
    const opt = dd.getByText(NAME.chu_tri, { exact: false }).first();
    if (!(await opt.count())) ctx.blocked('TOOL', 'Không thấy dòng «' + NAME.chu_tri + '» trong gợi ý');
    await opt.click(); await sleep(600);
    ctx.part('Hiện thẻ Chủ trì', await coThe(d, NAME.chu_tri));
    const r = await hoanThanh(p, d);
    ctx.part('Hoàn thành được', okTao(r), mask(r.tt.join(' | ')));
    await dongForm(p, d);
    const m = await moSua(ctx, title);
    if (!m) ctx.blocked('TOOL', 'Không mở lại phiếu');
    await ctx.shot(m.p, 'mo-lai');
    ctx.part('Mở lại: Người điều hành = Chủ trì', await coThe(m.d, NAME.chu_tri), mask((await theChon(m.d)).join(' | ')));
    await dongForm(m.p, m.d);
  };

  H.PLQ_64 = async (ctx) => {
    const { p, d } = await openCreate(ctx);
    const kw = 'QA-KHONG-CO-' + L.RUN_ID;
    await d.locator('.ant-select').nth(1).click({ force: true }); await sleep(400);
    await p.keyboard.type(kw, { delay: 15 }); await sleep(1800);
    const dd = p.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden)').last();
    const raw = norm(await dd.innerText().catch(() => ''));
    await ctx.shot(p, 'khong-co');
    ctx.part('Danh sách trống / «Trống» / «Không có dữ liệu»', /Trống|Không có dữ liệu|không có/i.test(raw), mask(raw).slice(0, 200) || '(rỗng)');
    await p.keyboard.press('Escape').catch(() => null);
    const t = trap(p);
    try { await dongForm(p, d); ctx.part('Đóng form không POST tạo phiếu', t.posts.length === 0, `${t.posts.length} POST`); }
    finally { t.off(); }
  };

  H.PLQ_65 = async (ctx) => {
    const o = await dien(ctx, { voter: false });
    const ok2 = await pickNth(o.p, o.d, 1, NAME.thu_ky);
    ctx.part('Chọn thêm được Thư ký', o.op && ok2);
    const bo = await boThe(o.d, NAME.thu_ky);
    const conCT = await coThe(o.d, NAME.chu_tri);
    const conTK = await coThe(o.d, NAME.thu_ky);
    await ctx.shot(o.p, 'sau-bo-the');
    ctx.part('Bỏ thẻ Thư ký, còn Chủ trì', bo && conCT && !conTK, mask((await theChon(o.d)).join(' | ')));
    const v = await pickNth(o.p, o.d, 2, NAME.thanh_vien);
    ctx.part('Chọn được người biểu quyết', v);
    const r = await hoanThanh(o.p, o.d);
    ctx.part('Hoàn thành được', okTao(r), mask(r.tt.join(' | ')));
    await dongForm(o.p, o.d);
    const m = await moSua(ctx, o.title);
    if (!m) ctx.blocked('TOOL', 'Không mở lại phiếu');
    await ctx.shot(m.p, 'mo-lai');
    ctx.part('Mở lại chỉ còn Chủ trì ở Người điều hành', await coThe(m.d, NAME.chu_tri) && !(await coThe(m.d, NAME.thu_ky)), mask((await theChon(m.d)).join(' | ')));
    await dongForm(m.p, m.d);
  };

  H.PLQ_67 = async (ctx) => {
    const o = await dien(ctx, { voter: false });
    const v = await pickNth(o.p, o.d, 2, NAME.thanh_vien);
    await ctx.shot(o.p, 'the');
    ctx.part('Chọn cá nhân Thành viên trên cây/ô lọc, hiện thẻ', v && await coThe(o.d, NAME.thanh_vien), mask((await theChon(o.d)).join(' | ')));
    ctx.lesson('Ô «Cá nhân/Đơn vị/Nhóm biểu quyết» là cây đơn vị; gõ vài chữ tên thì lọc ra người (alias QA).', 'PLQ_67–70');
    const r = await hoanThanh(o.p, o.d);
    ctx.part('Hoàn thành được', okTao(r), mask(r.tt.join(' | ')));
    await dongForm(o.p, o.d);
    const m = await moSua(ctx, o.title);
    if (!m) ctx.blocked('TOOL', 'Không mở lại phiếu');
    await ctx.shot(m.p, 'mo-lai');
    ctx.part('Mở lại người biểu quyết = Thành viên', await coThe(m.d, NAME.thanh_vien));
    await dongForm(m.p, m.d);
  };

  H.PLQ_68 = async (ctx) => {
    const o = await dien(ctx, { voter: false });
    const tim = await tickCay(o.p, o.d, /QA-AUTOTEST Đơn vị test HKG/);
    await ctx.shot(o.p, 'cay');
    if (!tim.ok) ctx.blocked('DATA', 'Không thấy đơn vị QA đã đăng ký trong dropdown/cây. Đã thấy: ' + tim.seen.slice(0, 12).join(' | '));
    const tags = await theChon(o.d);
    ctx.part('Sau khi tick đơn vị, thẻ hiện thế nào (Observed, Q-HKG-181)', null, mask(tags.join(' | ')) || '(chưa có thẻ)');
    const t = trap(o.p);
    try {
      const r = await hoanThanh(o.p, o.d);
      ctx.part('Lưu được', okTao(r), mask(r.tt.join(' | ')) + ` · HTTP ${r.rr && r.rr.status()}`);
      ctx.part('Không 5xx', t.bad.length === 0 && !(r.rr && r.rr.status() >= 500), t.bad.join(',') || '—');
      await dongForm(o.p, o.d);
    } finally { t.off(); }
    const m = await moSua(ctx, o.title);
    if (m) {
      await ctx.shot(m.p, 'mo-lai');
      ctx.part('Danh sách biểu quyết sau lưu (Observed, Q-HKG-181)', null, mask((await theChon(m.d)).join(' | ')));
      await dongForm(m.p, m.d);
    } else ctx.part('Mở lại được phiếu', false, 'không mở Sửa');
  };

  H.PLQ_69 = async (ctx) => {
    const o = await dien(ctx, { voter: false });
    const tim = await tickCay(o.p, o.d, /Nhóm/);
    await ctx.shot(o.p, 'cay');
    ctx.part('Cây có «Nhóm» không (Observed, Q-HKG-181)', null, tim.ok ? 'có chữ Nhóm' : ('không · mẫu: ' + tim.seen.slice(0, 10).join(' | ')));
    if (!tim.ok) {
      await o.p.keyboard.press('Escape').catch(() => null);
      await dongForm(o.p, o.d);
      ctx.blocked('FEATURE', 'Cây người biểu quyết không có «Nhóm» — vế chọn nhóm Blocked theo TC');
    }
    const r = await hoanThanh(o.p, o.d);
    ctx.part('Bấm Hoàn thành sau khi chọn Nhóm', null, `HTTP ${r.rr && r.rr.status()} · ${mask(r.tt.join(' | '))}`);
    ctx.part('Không 5xx', !(r.rr && r.rr.status() >= 500));
    await dongForm(o.p, o.d);
    const m = await moSua(ctx, o.title);
    if (m) {
      await ctx.shot(m.p, 'mo-lai');
      ctx.part('Danh sách sau lưu (Observed — không có sổ thành viên nhóm để đối chiếu)', null, mask((await theChon(m.d)).join(' | ')));
      await dongForm(m.p, m.d);
    }
  };

  H.PLQ_70 = async (ctx) => {
    const { p, d } = await openCreate(ctx);
    await titleIn(d).fill(ctx.title());
    const a = await pickNth(p, d, 2, NAME.thanh_vien);
    const b = await pickNth(p, d, 2, NAME.ho_tro);
    const bo = await boThe(d, NAME.ho_tro);
    await ctx.shot(p, 'sau-bo');
    ctx.part('Mất thẻ Hỗ trợ, còn Thành viên', a && b && bo && await coThe(d, NAME.thanh_vien) && !(await coThe(d, NAME.ho_tro)), mask((await theChon(d)).join(' | ')));
    await d.locator('.ant-select').nth(2).click({ force: true }); await sleep(400);
    await p.keyboard.type('Hỗ trợ', { delay: 30 }); await sleep(1500);
    const dd = p.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden)').last();
    const node = dd.locator('.ant-select-tree-treenode').filter({ hasText: /Hỗ trợ/ }).first();
    const cls = await node.locator('.ant-select-tree-checkbox').first().getAttribute('class').catch(() => '');
    await ctx.shot(p, 'cay');
    ctx.part('Mở lại cây: Hỗ trợ không còn tick', !!cls && !/checked/.test(cls), cls || 'không thấy checkbox');
    await p.keyboard.press('Escape').catch(() => null);
    const t = trap(p);
    try { await dongForm(p, d); ctx.part('Không POST tạo phiếu', t.posts.length === 0, `${t.posts.length}`); }
    finally { t.off(); }
  };

  H.PLQ_71 = async (ctx) => {
    const o = await dien(ctx);
    const them = await pickNth(o.p, o.d, 2, NAME.chu_tri);
    const t = trap(o.p);
    let sid = null;
    try {
      const r = await hoanThanh(o.p, o.d);
      if (r.rr) { try { sid = JSON.parse(await r.rr.text()).id; } catch (_) {} }
      await ctx.shot(o.p, 'sau-luu');
      ctx.part('Cho lưu hay chặn (Observed, Q-HKG-178)', null, `chọn Chủ trì làm người biểu quyết=${them} · HTTP ${r.rr && r.rr.status()} · ${mask(r.tt.join(' | '))}`);
      ctx.part('Không 5xx', t.bad.length === 0 && !(r.rr && r.rr.status() >= 500), t.bad.join(',') || '—');
      const saved = okTao(r);
      await dongForm(o.p, o.d);
      if (saved && sid) {
        const run = await runApi(ctx, 'admin_A', sid);
        ctx.part('Chạy phiếu (setup để đọc Tổng thành phần)', run.status === 200, `HTTP ${run.status}`);
        await goList(o.p, ROUTE.surveys); await search(o.p, o.title);
        if (await clickRow(o.p, o.title, 'Xem kết quả')) {
          await sleep(2000);
          const mt = norm(await o.p.locator('.ant-modal-content').last().innerText().catch(() => ''));
          await ctx.shot(o.p, 'ket-qua');
          const khoanh = (mt.match(/Tổng thành phần.{0,40}/) || [mt.slice(0, 180)])[0];
          ctx.part('Tổng thành phần (Observed, Q-HKG-178)', null, mask(khoanh));
          await clickBtn(o.p, /^Đóng$/);
        } else ctx.part('Mở được Xem kết quả', false, 'không có nút');
      }
    } finally { t.off(); }
  };

  H.PLQ_72 = async (ctx) => {
    const { p, d } = await openCreate(ctx);
    const sw = d.locator('button.ant-switch, .ant-switch').nth(1);
    if (!(await sw.count())) ctx.blocked('TOOL', 'Không thấy công tắc đồng bộ (switch thứ 2)');
    await sw.click(); await sleep(800);
    await ctx.shot(p, 'bat-dong-bo');
    const tags = await theChon(d);
    ctx.part('Gạt «Tự động đồng bộ từ nơi sử dụng» (Observed, Q-HKG-178)', null, `thẻ: ${mask(tags.join(' | ')) || '(trống)'} · ${norm(await d.innerText()).slice(0, 280)}`);
    const t = trap(p);
    try { await dongForm(p, d); ctx.part('Không POST', t.posts.length === 0, `${t.posts.length}`); }
    finally { t.off(); }
  };

  H.PLQ_73 = async (ctx) => {
    const file = FX('valid/valid_pdf_1MB.pdf');
    const name = tenTep(ctx, 'TL1.pdf');
    const o = await dien(ctx);
    ctx.lesson('Hộp «Thêm tài liệu»: «Kéo file vào đây», «Xác nhận», «Chọn từ thư viện tài liệu»; đuôi txt/doc/docx/xls/xlsx/pdf/png/jpg; chữ «Tối đa 50MB».', 'PLQ_73–84');
    const g = await ganTep(o.p, o.d, file, name);
    await ctx.shot(o.p, 'sau-chon-tep');
    if (g.why === 'thiếu fixture') ctx.blocked('DATA', g.txt);
    if (!g.pending && g.why) ctx.blocked('TOOL', 'Không gắn được PDF: ' + g.why);
    ctx.part('Tên tệp hiện, hết «Chưa có tệp nào.»', g.ok, g.ok ? name : mask(g.txt).slice(0, 180));
    const r = await hoanThanh(o.p, o.d);
    ctx.part('Hoàn thành được', okTao(r), mask(r.tt.join(' | ')));
    await dongForm(o.p, o.d);
    const m = await moSua(ctx, o.title);
    if (!m) ctx.blocked('TOOL', 'Không mở lại phiếu');
    const t2 = norm(await m.d.innerText());
    await ctx.shot(m.p, 'mo-lai');
    ctx.part('Mở lại còn file', t2.includes('TL1.pdf'), t2.includes('Chưa có tệp') ? '«Chưa có tệp nào.»' : 'có tên tệp');
    await dongForm(m.p, m.d);
  };

  H.PLQ_74 = async (ctx) => {
    const W6 = require('./w6-lib');
    const fname = tenTep(ctx, 'TV.pdf');
    const file = FX('valid/valid_pdf_1KB.pdf');
    if (!fs.existsSync(file)) ctx.blocked('DATA', 'Thiếu valid_pdf_1KB.pdf');
    const p = ctx.S.adm.page;
    let uploaded = false;
    const vao = async () => { await W6.sfOpen(p); if (!(await W6.sfEnter(p, 'Thư viện cá nhân'))) return false; return W6.sfEnter(p, 'Tài liệu của tôi'); };
    try {
      if (!(await vao())) ctx.blocked('TOOL', 'Không vào «Tài liệu của tôi»');
      await p.locator('.e-filemanager input[type=file]').first().setInputFiles({ name: fname, mimeType: 'application/pdf', buffer: fs.readFileSync(file) });
      await sleep(5500); await W6.sfClose(p);
      const names = await W6.sfRowNames(p);
      uploaded = names.some((n) => n.includes('TV.pdf') && n.includes(L.RUN_ID));
      await ctx.shot(p, 'thu-vien');
      ctx.part('Tệp hiện trong Thư viện cá nhân', uploaded);
      if (!uploaded) ctx.blocked('TOOL', 'Tải lên thư viện không thấy dòng');
      const o = await dien(ctx);
      const pop = await moTep(p, o.d);
      if (!pop) ctx.blocked('TOOL', 'Không mở hộp Thêm tài liệu');
      const link = pop.getByText(/Chọn từ thư viện tài liệu/).first();
      if (!(await link.count())) ctx.blocked('FEATURE', 'Không có «Chọn từ thư viện tài liệu» (Q-HKG-145)');
      await link.click(); await sleep(3000);
      await ctx.shot(p, 'chon-thu-vien');
      const fm = p.locator('.e-filemanager').last();
      if (!(await fm.count())) ctx.blocked('TOOL', 'Bấm chọn thư viện nhưng không thấy file manager');
      const mo = async (name, dbl) => {
        const r = fm.locator('.e-row').filter({ hasText: name }).first();
        if (!(await r.count())) return false;
        if (dbl) await r.dblclick(); else await r.click();
        await sleep(dbl ? 2000 : 600); return true;
      };
      await mo('Thư viện cá nhân', true);
      await mo('Tài liệu của tôi', true);
      const hit = await mo(fname, false) || await mo('TV.pdf', false);
      ctx.part('Thấy tệp trong hộp thư viện', hit);
      if (!hit) ctx.blocked('TOOL', 'Hộp thư viện không liệt kê tệp vừa tải');
      // Picker thư viện có nút riêng; xác nhận chọn file trước hộp tải lên.
      await fm.getByRole('button', { name: 'Xác nhận chọn file', exact: true }).click();
      await sleep(500);
      await clickBtn(pop, /^Xác nhận$/); await sleep(1500);
      const form = norm(await o.d.innerText());
      await ctx.shot(p, 'form');
      ctx.part('Tệp vào danh sách form', form.includes('TV.pdf'));
      const r = await hoanThanh(p, o.d);
      ctx.part('Hoàn thành được', okTao(r), mask(r.tt.join(' | ')));
      await dongForm(p, o.d);
      const m = await moSua(ctx, o.title);
      if (!m) ctx.blocked('TOOL', 'Không mở lại phiếu');
      await ctx.shot(m.p, 'mo-lai');
      ctx.part('Mở lại còn tệp', norm(await m.d.innerText()).includes('TV.pdf'));
      await dongForm(m.p, m.d);
    } finally {
      if (uploaded) {
        try {
          if (await vao()) {
            await W6.sfDeleteRow(p, fname);
            const left = await W6.sfRowNames(p);
            const con = left.some((n) => n.includes(fname) || (n.includes('TV.pdf') && n.includes(L.RUN_ID)));
            ctx.S.libLeft = (ctx.S.libLeft || 0) + (con ? 1 : 0);
            if (con) ctx.note('CLEANUP_FAILED thư viện còn tệp PLQ_74');
          }
        } catch (e) { ctx.S.libLeft = (ctx.S.libLeft || 0) + 1; ctx.note('CLEANUP_FAILED thư viện: ' + String(e.message).split('\n')[0]); }
      }
    }
  };

  H.PLQ_75 = async (ctx) => {
    const file = FX('valid/valid_pdf_1KB.pdf');
    const name = tenTep(ctx, 'KT.pdf');
    if (!fs.existsSync(file)) ctx.blocked('DATA', 'Thiếu valid_pdf_1KB.pdf');
    const o = await dien(ctx);
    const pop = await moTep(o.p, o.d);
    if (!pop) ctx.blocked('TOOL', 'Không mở hộp Thêm tài liệu');
    const b64 = fs.readFileSync(file).toString('base64');
    const zone = pop.locator('.ant-upload-drag, .ant-upload').first();
    if (!(await zone.count())) ctx.blocked('TOOL', 'Không thấy vùng kéo-thả');
    await zone.evaluate((el, spec) => {
      const bin = atob(spec.b64); const arr = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
      const f = new File([arr], spec.name, { type: 'application/pdf' });
      const dt = new DataTransfer(); dt.items.add(f);
      for (const type of ['dragenter', 'dragover', 'drop']) el.dispatchEvent(new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer: dt }));
    }, { b64, name });
    await sleep(1500);
    const txt = norm(await pop.innerText());
    await ctx.shot(o.p, 'sau-tha');
    if (!txt.includes(name)) ctx.blocked('TOOL', 'Headless không đưa được file vào vùng kéo-thả (DataTransfer). Hộp: ' + mask(txt).slice(0, 160));
    await clickBtn(pop, /^Xác nhận$/); await sleep(1200);
    ctx.part('Thả file vào danh sách', norm(await o.d.innerText()).includes(name));
    const r = await hoanThanh(o.p, o.d);
    ctx.part('Hoàn thành được', okTao(r), mask(r.tt.join(' | ')));
    await dongForm(o.p, o.d);
    const m = await moSua(ctx, o.title);
    if (!m) ctx.blocked('TOOL', 'Không mở lại');
    await ctx.shot(m.p, 'mo-lai');
    ctx.part('Mở lại còn tệp', norm(await m.d.innerText()).includes('KT.pdf'));
    await dongForm(m.p, m.d);
  };

  H.PLQ_76 = async (ctx) => {
    const file = FX('invalid/invalid_exe_10KB.exe');
    const name = tenTep(ctx, 'X.exe');
    if (!fs.existsSync(file)) ctx.blocked('DATA', 'Thiếu invalid_exe_10KB.exe');
    const { p, d } = await openCreate(ctx);
    const pop = await moTep(p, d);
    if (!pop) ctx.blocked('TOOL', 'Không mở hộp Thêm tài liệu');
    let txt = '';
    try {
      await pop.locator('input[type=file]').last().setInputFiles({ name, mimeType: 'application/octet-stream', buffer: fs.readFileSync(file) });
      await sleep(1500); txt = norm(await pop.innerText());
    } catch (e) { txt = String(e.message).split('\n')[0]; }
    const t = trap(p);
    try {
      if (txt.includes(name)) { await clickBtn(pop, /^Xác nhận$/); await sleep(1200); }
      const tt = await toasts(p, 1500);
      const form = norm(await d.innerText());
      await ctx.shot(p, 'exe');
      ctx.part('File .exe không vào danh sách phiếu', !form.includes('X.exe'), mask(txt).slice(0, 200));
      ctx.part('Chữ thông báo (Observed, Q-HKG-177)', null, mask((txt + ' · ' + tt.join(' | ')).slice(0, 300)));
      ctx.part('Không 5xx', t.bad.length === 0, t.bad.join(',') || '—');
      await clickBtn(pop, /^(Hủy|Huỷ)$/).catch(() => null);
      await dongForm(p, d);
    } finally { t.off(); }
  };

  H.PLQ_77 = async (ctx) => {
    // Ưu tiên fixture tĩnh (không phụ thuộc ffmpeg trên máy chạy).
    let buf = null;
    const fxMp4 = FX('valid/valid_mp4_dummy.mp4');
    if (fs.existsSync(fxMp4) && fs.statSync(fxMp4).size > 0) buf = fs.readFileSync(fxMp4);
    else {
      try { execSync('ffmpeg -version', { stdio: 'ignore' }); } catch (_) {
        ctx.blocked('TOOL', 'Thiếu fixture valid/valid_mp4_dummy.mp4 và máy không có ffmpeg');
      }
      const dest = path.join(os.tmpdir(), tenTep(ctx, 'V.mp4').replace(/[<>:"/\\|?*]/g, '_'));
      try {
        execSync(`ffmpeg -y -f lavfi -i testsrc=duration=10:size=320x240:rate=8 -pix_fmt yuv420p "${dest}"`, { stdio: 'ignore' });
        buf = fs.readFileSync(dest);
      } finally { try { fs.rmSync(dest, { force: true }); } catch (_) {} }
    }
    const { p, d } = await openCreate(ctx);
    const pop = await moTep(p, d);
    if (!pop) ctx.blocked('TOOL', 'Không mở hộp Thêm tài liệu');
    const name = tenTep(ctx, 'V.mp4');
    let txt = '';
    try {
      await pop.locator('input[type=file]').last().setInputFiles({ name, mimeType: 'video/mp4', buffer: buf });
      await sleep(1500); txt = norm(await pop.innerText());
    } catch (e) { txt = String(e.message).split('\n')[0]; }
    if (txt.includes('V.mp4')) { await clickBtn(pop, /^Xác nhận$/); await sleep(1000); }
    const tt = await toasts(p, 1200);
    await ctx.shot(p, 'mp4');
    // D-97 / Q-HKG-177: .mp4 trên form phiếu → chặn, không vào danh sách
    const form = norm(await d.innerText());
    const cho = /File chờ xác nhận\s*\(\s*[1-9]/i.test(txt) || txt.includes(name) || form.includes('V.mp4');
    ctx.part('.mp4 không vào danh sách phiếu (D-97)', !cho, mask((txt + ' · ' + tt.join(' | ')).slice(0, 300)));
    ctx.part('Form không vỡ', (await d.count()) > 0);
    await clickBtn(pop, /^(Hủy|Huỷ)$/).catch(() => null);
    await dongForm(p, d);
  };

  H.PLQ_80 = async (ctx) => {
    const { p, d } = await openCreate(ctx);
    const jobs = [['empty/empty_pdf_0B.pdf', 'Rong.pdf'], ['security/security_double_ext_hoa-don.exe.pdf', 'Gia.pdf']];
    for (const [rel, leaf] of jobs) {
      const file = FX(rel); const name = tenTep(ctx, leaf);
      if (!fs.existsSync(file)) ctx.blocked('DATA', 'Thiếu fixture ' + rel);
      const pop = await moTep(p, d);
      if (!pop) ctx.blocked('TOOL', 'Không mở hộp Thêm tài liệu');
      let txt = '';
      try {
        await pop.locator('input[type=file]').last().setInputFiles({ name, mimeType: 'application/pdf', buffer: fs.readFileSync(file) });
        await sleep(1200); txt = norm(await pop.innerText());
      } catch (e) { txt = String(e.message).split('\n')[0]; }
      await ctx.shot(p, leaf.replace('.pdf', ''));
      const cho = /File chờ xác nhận\s*\(\s*[1-9]/i.test(txt) || txt.includes(name) || txt.includes(leaf);
      const chanToast = /không|chặn|hợp lệ|không được|không cho|failed|error|0 byte|rỗng|định dạng/i.test(txt) && !cho;
      // D-97: 0 byte và .exe đổi đuôi .pdf → không cho nhận (kể cả vào File chờ)
      ctx.part(`${leaf}: không cho nhận (D-97 / Q-HKG-132)`, !cho, mask(txt).slice(0, 220) + (cho ? ' → NHẬN (Failed)' : (chanToast ? ' → CHẶN' : ' → không vào chờ')));
      await clickBtn(pop, /^(Hủy|Huỷ)$/).catch(() => null);
      await sleep(400);
    }
    await dongForm(p, d);
    ctx.part('Đóng form, không lưu phiếu', (await listApi(ctx, ctx.title())).length === 0);
  };

  async function moXem(p, name) {
    // Nút xem tệp: aria-label="Xem" trong form (không phải «Xem kết quả» trên lưới).
    // Playwright thường báo không visible → click bằng DOM trong modal form.
    const leaf = String(name).includes('.')
      ? String(name).split(/\s+/).pop()
      : String(name);
    const clicked = await p.evaluate((leafName) => {
      const forms = [...document.querySelectorAll('.ant-modal-container, .ant-modal-content, .ant-drawer-content')]
        .filter((e) => e.getClientRects().length && /phiếu|Tạo mới|Sửa phiếu|tài liệu/i.test(e.innerText || ''));
      const root = forms[forms.length - 1] || document;
      // Ưu tiên nút đúng aria trong form; loại «Xem kết quả» / «Xem ghi chú»
      let btns = [...root.querySelectorAll('button[aria-label="Xem"], button[title="Xem"]')];
      if (!btns.length) {
        btns = [...root.querySelectorAll('button, a, [role=button]')].filter((el) => {
          const a = (el.getAttribute('aria-label') || el.getAttribute('title') || '').trim();
          if (a === 'Xem') return true;
          if (/kết quả|ghi chú/i.test(a)) return false;
          return !!(el.querySelector && el.querySelector('.anticon-eye'));
        });
      }
      // Nếu nhiều nút Xem trong hàng tệp, ưu tiên gần tên file
      const scored = btns.map((el) => {
        const row = el.closest('tr, li, .ant-list-item, .ant-space, .ant-row, div') || el.parentElement;
        const blob = ((row && row.innerText) || '').replace(/\s+/g, ' ');
        const score = blob.includes(leafName) ? 2 : (/\.(pdf|jpg|jpeg|png|docx?|xlsx?)$/i.test(blob) ? 1 : 0);
        return { el, score, blob: blob.slice(0, 80) };
      }).sort((a, b) => b.score - a.score);
      const target = (scored[0] && scored[0].el) || btns[0];
      if (!target) return { ok: false, n: 0 };
      target.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));
      return { ok: true, n: btns.length, score: scored[0] && scored[0].score };
    }, leaf);
    if (!clicked || !clicked.ok) {
      const eye = p.locator('.ant-modal-container button[aria-label="Xem"], .ant-modal-content button[aria-label="Xem"]').last();
      if (await eye.count()) {
        try { await eye.click({ force: true, timeout: 5000 }); } catch (_) { return []; }
      } else return [];
    }
    await sleep(3000);
    // Trình xem = modal thứ 2 (tiêu đề = tên file) + iframe blob — không còn nút Toàn màn trên build hiện tại.
    const mods = await p.evaluate((leafName) => {
      const vis = (e) => e.getClientRects().length > 0;
      const out = [];
      for (const e of document.querySelectorAll('.ant-modal-container, .ant-modal-content, .ant-drawer-content')) {
        if (!vis(e)) continue;
        const t = (e.innerText || '').replace(/\s+/g, ' ').trim();
        if (/Tạo mới phiếu|Hoàn thành|Lưu nháp/i.test(t) && t.length > 200) continue; // form tạo phiếu
        const ifr = [...e.querySelectorAll('iframe')].filter(vis);
        const b = [...e.querySelectorAll('button')].map((x) => (x.getAttribute('aria-label') || x.title || x.innerText || '').replace(/\s+/g, ' ').trim()).filter(Boolean);
        if (ifr.length || (leafName && t.includes(leafName)) || /\.pdf|\.jpg|Toàn màn|Thu nhỏ|Tải xuống/i.test(t + b.join(' '))) {
          out.push({
            t: t.slice(0, 180),
            b,
            tag: e.tagName,
            cls: (e.className || '').toString().slice(0, 80),
            ifr: ifr.map((f) => (f.src || '').slice(0, 80)),
          });
        }
      }
      for (const f of document.querySelectorAll('iframe')) {
        if (!vis(f)) continue;
        const src = f.src || '';
        if (/^blob:/i.test(src) || /\.pdf/i.test(src)) {
          out.push({ t: src.slice(0, 120), b: [], tag: 'IFRAME', cls: '', ifr: [src.slice(0, 80)] });
        }
      }
      return out;
    }, leaf);
    return mods || [];
  }

  H.PLQ_81 = async (ctx) => {
    const o = await dien(ctx);
    const a = await ganTep(o.p, o.d, FX('valid/valid_pdf_1KB.pdf'), tenTep(ctx, 'A.pdf'));
    if (!a.ok) ctx.blocked('TOOL', 'Không gắn A.pdf: ' + (a.why || ''));
    const one = await moXem(o.p, 'A.pdf');
    await ctx.shot(o.p, 'xem-1');
    if (!one || !one.length) ctx.blocked('TOOL', 'Bấm icon Xem không mở trình xem. Modal: ' + JSON.stringify(one || []).slice(0, 200));
    const top = one[one.length - 1];
    const nav = (b) => (b || []).some((x) => /<|>|Trước|Sau|prev|next/i.test(x));
    // D-97: một tệp — không bắt buộc nút < >
    ctx.part('Một tệp: trình xem mở được', true, (top.t || '').slice(0, 120) || top.tag || 'ok');
    ctx.part('Một tệp: không bắt buộc nút < >', !nav(top.b), (top.b || []).join(', ') || '(không nút)');
    await o.p.keyboard.press('Escape').catch(() => null);
    await clickBtn(o.p.locator('.ant-modal-content').last(), /^(Đóng|X)$/).catch(() => null);
    await sleep(600);
    const b = await ganTep(o.p, o.d, FX('valid/valid_jpg_500KB.jpg'), tenTep(ctx, 'B.jpg'));
    ctx.part('Thêm được B.jpg', b.ok);
    const two = await moXem(o.p, 'A.pdf');
    await ctx.shot(o.p, 'xem-2');
    const top2 = (two || [])[Math.max(0, (two || []).length - 1)] || { b: [], t: '' };
    // D-97 PLQ_81: không bắt buộc < >; chỉ ghi nhận nếu có
    ctx.part('Hai tệp: mở lại trình xem', !!(two && two.length), ((top2.b || []).join(', ') || top2.t || '').slice(0, 120));
    await o.p.keyboard.press('Escape').catch(() => null);
    await dongForm(o.p, o.d);
  };

  H.PLQ_82 = async (ctx) => {
    const name = tenTep(ctx, 'Tai.pdf');
    const o = await dien(ctx);
    const g = await ganTep(o.p, o.d, FX('valid/valid_pdf_1KB.pdf'), name);
    if (!g.ok) ctx.blocked('TOOL', 'Không gắn Tai.pdf');
    const r = await hoanThanh(o.p, o.d);
    ctx.part('Hoàn thành được', okTao(r), mask(r.tt.join(' | ')));
    const tai = async (tag) => {
      const icon = o.p.locator('.anticon-download, button[aria-label*="Tải"], [title*="Tải"]').last();
      if (!(await icon.count())) return null;
      const dl = o.p.waitForEvent('download', { timeout: 12000 }).catch(() => null);
      await icon.click().catch(() => null);
      const file = await dl;
      if (!file) return { name: '', pdf: false };
      const dest = path.join(ctx.evDir, tag + '.bin');
      await file.saveAs(dest).catch(() => null);
      let pdf = false; let n = 0;
      if (fs.existsSync(dest)) { const buf = fs.readFileSync(dest); n = buf.length; pdf = buf.slice(0, 4).toString() === '%PDF'; fs.rmSync(dest, { force: true }); }
      return { name: file.suggestedFilename(), pdf, n };
    };
    const d1 = await tai('ds');
    await ctx.shot(o.p, 'tai-danh-sach');
    if (!d1) ctx.blocked('TOOL', 'Không thấy icon Tải ở danh sách tệp');
    ctx.part('Tải từ danh sách: đúng tên, là PDF', !!(d1.name && d1.name.includes('Tai.pdf') && d1.pdf), `${d1.name} · ${d1.n} byte`);
    await moXem(o.p, 'Tai.pdf');
    const d2 = await tai('xem');
    await ctx.shot(o.p, 'tai-trinh-xem');
    if (!d2) ctx.part('Tải trong trình xem', false, 'không thấy icon Tải sau khi mở xem');
    else ctx.part('Tải trong trình xem: đúng tên, là PDF', !!(d2.name && d2.name.includes('Tai.pdf') && d2.pdf), `${d2.name} · ${d2.n} byte`);
    await o.p.keyboard.press('Escape').catch(() => null);
    await dongForm(o.p, o.d);
  };

  H.PLQ_83 = async (ctx) => {
    const name = tenTep(ctx, 'Xem.pdf');
    const { p, d } = await openCreate(ctx);
    const g = await ganTep(p, d, FX('valid/valid_pdf_1KB.pdf'), name);
    if (!g.ok) ctx.blocked('TOOL', 'Không gắn Xem.pdf: ' + (g.why || ''));
    const mods = await moXem(p, 'Xem.pdf');
    await ctx.shot(p, 'xem');
    if (!mods || !mods.length) ctx.blocked('TOOL', 'Không mở được trình xem');
    const viewer = p.locator('.ant-modal-content, .ant-drawer-content, [class*="viewer"]').last();
    const btns = mods[mods.length - 1].b || [];
    const co = (re) => btns.some((b) => re.test(b));
    ctx.part('Có nút «Toàn màn hình»', co(/Toàn màn hình/), btns.join(', ') || '(không nút)');
    if (co(/Toàn màn hình/)) {
      const truoc = await viewer.boundingBox().catch(() => null);
      await clickBtn(viewer, /Toàn màn hình/); await sleep(800); await ctx.shot(p, 'full');
      const sau = await viewer.boundingBox().catch(() => null);
      const api = await p.evaluate(() => !!document.fullscreenElement);
      const rong = !!(truoc && sau && (sau.width > truoc.width + 40 || sau.height > truoc.height + 40));
      ctx.part('Sau «Toàn màn hình»: API hoặc khung trình xem rộng ra', api || rong, `fullscreenElement=${api} · trước ${truoc && Math.round(truoc.width)}×${truoc && Math.round(truoc.height)} · sau ${sau && Math.round(sau.width)}×${sau && Math.round(sau.height)}`);
    }
    const btns2 = await nut(viewer);
    ctx.part('Có «Thu nhỏ»', btns2.some((b) => /Thu nhỏ/.test(b)), btns2.join(', '));
    if (btns2.some((b) => /Thu nhỏ/.test(b))) { await clickBtn(viewer, /Thu nhỏ/); await sleep(600); await ctx.shot(p, 'thu'); }
    await clickBtn(viewer, /^(Đóng|X)$/).catch(() => p.keyboard.press('Escape'));
    await sleep(500);
    const van = await modalOf(p).count();
    ctx.part('Đóng trình xem, form phiếu còn', van > 0);
    await dongForm(p, d);
    ctx.part('Không tạo phiếu', (await listApi(ctx, ctx.title())).length === 0);
  };

  H.PLQ_84 = async (ctx) => {
    const name = tenTep(ctx, 'Xoa.pdf');
    const o = await dien(ctx);
    const g = await ganTep(o.p, o.d, FX('valid/valid_pdf_1KB.pdf'), name);
    if (!g.ok) ctx.blocked('TOOL', 'Không gắn Xoa.pdf');
    const r = await hoanThanh(o.p, o.d);
    ctx.part('Hoàn thành lần 1', okTao(r), mask(r.tt.join(' | ')));
    const icon = o.d.locator('.anticon-delete, button[aria-label*="Xóa"], [title*="Xóa"]').last();
    if (!(await icon.count())) ctx.blocked('TOOL', 'Không thấy icon xóa tệp trên form');
    await icon.click(); await sleep(600);
    const pop = o.p.locator('.ant-popconfirm, .ant-modal-confirm').last();
    if (await pop.isVisible().catch(() => false)) await pop.getByRole('button', { name: /^(Xóa|Đồng ý|OK)$/ }).last().click().catch(() => null);
    await sleep(800);
    await ctx.shot(o.p, 'da-xoa-tep');
    ctx.part('Tệp mất khỏi danh sách đang mở', !norm(await o.d.innerText()).includes('Xoa.pdf'));
    const r2 = await bamLuu(o.p, o.d, /Hoàn thành/);
    ctx.part('Hoàn thành lần 2', r2.tt.some((x) => /thành công/i.test(x)), mask(r2.tt.join(' | ')));
    await dongForm(o.p, o.d);
    const m = await moSua(ctx, o.title);
    if (!m) ctx.blocked('TOOL', 'Không mở lại');
    const t2 = norm(await m.d.innerText());
    await ctx.shot(m.p, 'mo-lai');
    ctx.part('Mở lại: «Chưa có tệp nào.»', /Chưa có tệp nào/.test(t2) && !t2.includes('Xoa.pdf'), t2.includes('Chưa có tệp') ? 'đúng chữ' : t2.slice(0, 120));
    await dongForm(m.p, m.d);
  };

  H.PLQ_86 = async (ctx) => {
    const o = await dien(ctx, { content: 'QA vấn đề 1 ' + ctx.code });
    await themVanDe(o.d);
    await loai(o.d, 1, /Chọn 1 phương án/);
    await qIn(o.d).nth(1).fill('QA vấn đề 2 ' + ctx.code);
    let ans = ansIn(o.d); let n = await ans.count();
    await ans.nth(Math.max(0, n - 2)).fill('QA phương án 1');
    await ans.nth(Math.max(0, n - 1)).fill('QA phương án 2');
    await themVanDe(o.d);
    await loai(o.d, 2, /Chọn nhiều phương án/);
    await qIn(o.d).nth(2).fill('QA vấn đề 3 ' + ctx.code);
    ans = ansIn(o.d); n = await ans.count();
    await ans.nth(Math.max(0, n - 2)).fill('QA phương án 1');
    await ans.nth(Math.max(0, n - 1)).fill('QA phương án 2');
    await ctx.shot(o.p, 'truoc-luu');
    const r = await hoanThanh(o.p, o.d);
    ctx.part('Hoàn thành được', okTao(r), mask(r.tt.join(' | ')));
    await dongForm(o.p, o.d);
    const m = await moSua(ctx, o.title);
    if (!m) ctx.blocked('TOOL', 'Không mở lại');
    const qs = await qIn(m.d).evaluateAll((e) => e.map((x) => x.value));
    const types = await m.d.locator('.ant-radio-wrapper-checked').evaluateAll((e) => e.map((x) => x.innerText.replace(/\s+/g, ' ').trim()));
    const pas = await m.d.locator('input[id^="answer_"]').evaluateAll((e) => e.map((x) => x.value));
    await ctx.shot(m.p, 'sua');
    const want = ['QA vấn đề 1 ' + ctx.code, 'QA vấn đề 2 ' + ctx.code, 'QA vấn đề 3 ' + ctx.code];
    ctx.part('Đủ 3 nội dung', JSON.stringify(qs) === JSON.stringify(want), JSON.stringify(qs));
    const loaiTxt = types.filter((t) => /Biểu quyết|Chọn 1|Chọn nhiều/.test(t)).join(' | ');
    ctx.part('Đủ 3 loại', /Biểu quyết/.test(loaiTxt) && /Chọn 1/.test(loaiTxt) && /Chọn nhiều/.test(loaiTxt), loaiTxt);
    ctx.part('Còn phương án đã nhập', pas.includes('QA phương án 1') && pas.includes('QA phương án 2'), JSON.stringify(pas));
    await dongForm(m.p, m.d);
  };

  H.PLQ_87 = async (ctx) => {
    const { p, d } = await openCreate(ctx);
    await qIn(d).first().fill('QA vấn đề 1 ' + ctx.code);
    await themVanDe(d);
    ctx.part('Có Vấn đề 2', /Vấn đề 2/.test(norm(await d.innerText())));
    await d.getByRole('button', { name: 'Nhân bản' }).first().click(); await sleep(800);
    ctx.part('Nhân bản ra Vấn đề 3', /Vấn đề 3/.test(norm(await d.innerText())));
    const xoa = d.getByRole('button', { name: /^Xóa$/ });
    if ((await xoa.count()) < 2) ctx.blocked('TOOL', 'Không thấy icon Xóa của từng vấn đề');
    await xoa.nth(1).click(); await sleep(700);
    const t = norm(await d.innerText());
    await ctx.shot(p, 'con-2');
    const so = (t.match(/Vấn đề \d+/g) || []).length;
    ctx.part('Xóa vấn đề giữa, còn 2 vấn đề', so === 2 && !/Vấn đề 3/.test(t), `đếm nhãn ${so}`);
    const tr = trap(p);
    try { await dongForm(p, d); ctx.part('Không lưu', tr.posts.length === 0 && (await listApi(ctx, ctx.title())).length === 0); }
    finally { tr.off(); }
  };

  H.PLQ_90 = async (ctx) => {
    const a = await dien(ctx, { suf: 'A', op: false });
    const ra = await bamLuu(a.p, a.d, /Lưu nháp/);
    await ctx.shot(a.p, 'thieu-dieu-hanh');
    ctx.part('Thiếu Người điều hành, bấm Lưu nháp (Observed, Q-HKG-178)', null, `HTTP ${ra.rr && ra.rr.status()} · ${mask(ra.tt.join(' | '))} · ${norm(await a.d.innerText()).includes('không được bỏ trống') ? 'có lỗi dưới ô' : 'không thấy lỗi dưới ô'}`);
    await dongForm(a.p, a.d);
    const b = await dien(ctx, { suf: 'B', voter: false });
    const rb = await bamLuu(b.p, b.d, /Lưu nháp/);
    await ctx.shot(b.p, 'thieu-bieu-quyet');
    ctx.part('Thiếu người biểu quyết, bấm Lưu nháp (Observed, Q-HKG-178)', null, `HTTP ${rb.rr && rb.rr.status()} · ${mask(rb.tt.join(' | '))}`);
    ctx.part('Không 5xx', !(ra.rr && ra.rr.status() >= 500) && !(rb.rr && rb.rr.status() >= 500));
    await dongForm(b.p, b.d);
    const dem = await demDong(ctx, ctx.title());
    await ctx.shot(b.p, 'luoi');
    ctx.part('Số dòng trên lưới (chép)', null, `lưới ${dem.n} · API ${dem.api.length}`);
  };

  H.PLQ_91 = async (ctx) => {
    const o = await dien(ctx);
    const rn = await bamLuu(o.p, o.d, /Lưu nháp/);
    ctx.part('Lưu nháp được', rn.tt.some((x) => /thành công/i.test(x)) && rn.rr && rn.rr.status() < 300, mask(rn.tt.join(' | ')));
    await dongForm(o.p, o.d);
    const d0 = await demDong(ctx, o.title);
    ctx.part('Đang là Bản nháp', !!(d0.api[0] && /draft/i.test(d0.api[0].status)) || (d0.p && /Bản nháp/.test((await rowInfo(d0.p, o.title) || {}).text || '')), (d0.api[0] && d0.api[0].status) || '');
    const m = await moSua(ctx, o.title);
    if (!m) ctx.blocked('TOOL', 'Không mở Sửa bản nháp');
    const r = await hoanThanh(m.p, m.d);
    ctx.part('Hoàn thành từ bản nháp', r.tt.some((x) => /thành công/i.test(x)), mask(r.tt.join(' | ')));
    await dongForm(m.p, m.d);
    const infoP = await demDong(ctx, o.title);
    const info = await rowInfo(infoP.p, o.title);
    await ctx.shot(infoP.p, 'luoi');
    ctx.part('Lưới «Hoạt động» và có «Chạy phiếu»', !!info && /Hoạt động/.test(info.text) && info.btns.includes('Chạy phiếu'), info ? `${info.text} [${info.btns.join(', ')}]` : 'không dòng');
  };

  H.PLQ_92 = async (ctx) => {
    const s = await mkSurvey(ctx);
    const m = await moSua(ctx, s.title);
    if (!m) ctx.blocked('TOOL', 'Không mở Sửa phiếu Hoạt động');
    const btns = await nut(m.d);
    await ctx.shot(m.p, 'form-sua');
    ctx.part('Còn nút «Lưu nháp» không (Observed)', null, btns.join(', '));
    if (btns.includes('Lưu nháp')) {
      const r = await bamLuu(m.p, m.d, /Lưu nháp/);
      await dongForm(m.p, m.d);
      const dong = await demDong(ctx, s.title);
      const info = await rowInfo(dong.p, s.title);
      await ctx.shot(dong.p, 'sau');
      ctx.part('Trạng thái sau Lưu nháp (Observed)', null, `${info ? info.text : 'không dòng'} · HTTP ${r.rr && r.rr.status()} · ${mask(r.tt.join(' | '))}`);
    } else await dongForm(m.p, m.d);
  };

  H.PLQ_93 = async (ctx) => {
    const o = await dien(ctx);
    const r1 = await hoanThanh(o.p, o.d);
    ctx.part('Hoàn thành lần 1', okTao(r1), mask(r1.tt.join(' | ')));
    const pend = choApi(o.p);
    await titleIn(o.d).fill(ctx.title('Lần2'));
    await clickBtn(o.d, /Hoàn thành/);
    const tt = await toasts(o.p, 2500);
    const rr = await pend;
    await ctx.shot(o.p, 'lan-2');
    ctx.part('Request lần 2 (chép)', null, `HTTP ${rr && rr.status()} ${rr && rr.request().method()} · ${mask(tt.join(' | '))}`);
    await dongForm(o.p, o.d);
    const dem = await demDong(ctx, ctx.title());
    await ctx.shot(o.p, 'luoi');
    ctx.part('Đúng 1 phiếu', dem.api.length === 1 && dem.n === 1, `lưới ${dem.n} · API ${dem.api.length}`);
    ctx.part('Tiêu đề là bản Lần2', dem.api.length === 1 && /Lần2/.test(dem.api[0].content), dem.api.map((x) => x.content).join(' | '));
  };

  H.PLQ_94 = async (ctx) => {
    const o = await dien(ctx);
    const t = trap(o.p);
    try {
      const btn = o.d.getByRole('button', { name: /Hoàn thành/ });
      let b = null;
      for (let i = 0; i < await btn.count(); i++) if (await btn.nth(i).isVisible()) b = btn.nth(i);
      if (!b) ctx.blocked('TOOL', 'Không thấy nút Hoàn thành');
      await b.dblclick();
      const tt = await toasts(o.p, 3500);
      await ctx.shot(o.p, 'double');
      await dongForm(o.p, o.d);
      const dem = await demDong(ctx, o.title);
      await ctx.shot(o.p, 'luoi');
      ctx.part('Chỉ 1 phiếu sau double-click', dem.api.length === 1 && dem.n === 1, `lưới ${dem.n} · API ${dem.api.length} · POST ${t.posts.length} · ${mask(tt.join(' | '))}`);
      ctx.part('Không 5xx', t.bad.length === 0, t.bad.join(',') || '—');
    } finally { t.off(); }
  };

  H.PLQ_95 = async (ctx) => {
    const { p, d } = await openCreate(ctx);
    await titleIn(d).fill(ctx.title());
    await qIn(d).first().fill('QA vấn đề 1 ' + ctx.code);
    const t = trap(p);
    try {
      const asked = await dongForm(p, d);
      await ctx.shot(p, 'da-huy');
      const dem = await demDong(ctx, ctx.title());
      ctx.part('Hủy không tạo phiếu', t.posts.length === 0 && dem.api.length === 0 && dem.n === 0, `POST ${t.posts.length} · lưới ${dem.n} · hỏi «${mask(asked).slice(0, 80)}»`);
    } finally { t.off(); }
  };

  H.PLQ_96 = async (ctx) => {
    const { p, d } = await openCreate(ctx);
    await titleIn(d).fill(ctx.title());
    await qIn(d).first().fill('QA vấn đề 1 ' + ctx.code);
    await p.keyboard.press('Escape'); await sleep(800);
    const pop = p.locator('.ant-modal-confirm, .ant-popconfirm').last();
    const escAsk = (await pop.count() && await pop.isVisible().catch(() => false)) ? norm(await pop.innerText()) : '';
    if (escAsk) await pop.getByRole('button', { name: /^(Đồng ý|Có|OK)$/ }).last().click().catch(() => null);
    await sleep(400);
    const con = await modalOf(p).count();
    await ctx.shot(p, 'sau-esc');
    ctx.part('Esc: đóng hay giữ, có hỏi không (Observed, Q-HKG-68)', null, `modal còn=${con} · hỏi «${mask(escAsk).slice(0, 100)}»`);
    if (con) {
      await clickBtn(modalOf(p), /^Đóng$/);
      await sleep(600);
      const pop2 = p.locator('.ant-modal-confirm').last();
      const xAsk = (await pop2.count() && await pop2.isVisible().catch(() => false)) ? norm(await pop2.innerText()) : '';
      if (xAsk) await pop2.getByRole('button', { name: /^(Đồng ý|Có|OK)$/ }).last().click().catch(() => null);
      ctx.part('Nút Đóng (X): có hỏi không (Observed, Q-HKG-68)', null, mask(xAsk).slice(0, 120) || 'không hỏi');
    }
    const dem = await demDong(ctx, ctx.title());
    ctx.part('0 phiếu', dem.api.length === 0 && dem.n === 0, `API ${dem.api.length}`);
  };

  H.PLQ_97 = async (ctx) => {
    const o = await dien(ctx);
    const r = await hoanThanh(o.p, o.d);
    ctx.part('Hoàn thành được', okTao(r), mask(r.tt.join(' | ')));
    const url = o.p.url();
    await o.p.reload({ waitUntil: 'networkidle' }); await sleep(2000);
    const d2 = modalOf(o.p);
    const mo = (await d2.count()) > 0 && await d2.isVisible().catch(() => false);
    await ctx.shot(o.p, 'sau-f5');
    ctx.part('Sau F5 (Observed, Q-HKG-55)', null, `modal=${mo} · ${url.replace(BASE, '')} → ${o.p.url().replace(BASE, '')}`);
    if (mo) {
      const v = await titleIn(d2).inputValue().catch(() => '');
      ctx.part('Form mở lại đúng tiêu đề', v === o.title, v);
      await dongForm(o.p, d2);
    }
  };

  H.PLQ_98 = async (ctx) => {
    const o = await dien(ctx);
    const r0 = await hoanThanh(o.p, o.d);
    ctx.part('Tạo phiếu Hoạt động', okTao(r0), mask(r0.tt.join(' | ')));
    await dongForm(o.p, o.d);
    const m = await moSua(ctx, o.title);
    if (!m) ctx.blocked('TOOL', 'Không mở Sửa');
    await titleIn(m.d).fill(ctx.title('Sửa'));
    await setGio(m.d, 2, 0);
    const them = await pickNth(m.p, m.d, 2, NAME.ho_tro);
    await themVanDe(m.d);
    await qIn(m.d).nth(1).fill('QA vấn đề 2 ' + ctx.code);
    const r = await bamLuu(m.p, m.d, /Hoàn thành/);
    await ctx.shot(m.p, 'sau-sua');
    ctx.part('Lưu sửa thành công', r.tt.some((x) => /thành công/i.test(x)) && r.rr && r.rr.status() < 300, mask(r.tt.join(' | ')) + ` · thêm Hỗ trợ=${them}`);
    await dongForm(m.p, m.d);
    const dem = await demDong(ctx, ctx.title());
    const info = await rowInfo(dem.p, 'Sửa');
    await ctx.shot(dem.p, 'luoi');
    ctx.part('Đúng 1 dòng tiêu đề Sửa, vẫn Hoạt động', dem.api.length === 1 && /Sửa/.test(dem.api[0].content) && !!info && /Hoạt động/.test(info.text), dem.api.map((x) => x.content).join(' | '));
    const m2 = await moSua(ctx, ctx.title('Sửa'));
    if (!m2) ctx.blocked('TOOL', 'Không mở lại bản đã sửa');
    const gio = await addon(m2.d, 'giờ').inputValue().catch(() => '');
    const tags = await theChon(m2.d);
    const qs = await qIn(m2.d).count();
    await ctx.shot(m2.p, 'chi-tiet');
    ctx.part('Giờ = 2, có Thành viên và Hỗ trợ, 2 vấn đề', gio === '2' && tags.some((x) => /Thành viên/.test(x)) && tags.some((x) => /Hỗ trợ/.test(x)) && qs === 2, `giờ=${gio} · ${mask(tags.join(' | '))} · ${qs} vấn đề`);
    await dongForm(m2.p, m2.d);
  };

  H.PLQ_99 = async (ctx) => {
    const s = await mkSurvey(ctx);
    const run = await runApi(ctx, 'admin_A', s.sid);
    ctx.part('Setup Đang biểu quyết', run.status === 200, `HTTP ${run.status}`);
    const m = await moSua(ctx, s.title);
    if (!m) ctx.blocked('TOOL', 'Không mở Sửa');
    const btns = await nut(m.d);
    const lab = norm(await m.d.innerText());
    await ctx.shot(m.p, 'form');
    ctx.part('Nhãn Đang biểu quyết', /Đang biểu quyết/.test(lab));
    ctx.part('Có Lưu và Hủy', btns.includes('Lưu') && btns.some((b) => /^Hủy$|^Huỷ$/.test(b)), btns.join(', '));
    ctx.part('Không Thêm vấn đề, không Nhân bản', !btns.includes('Thêm vấn đề') && !btns.includes('Nhân bản'), btns.join(', '));
    await titleIn(m.d).fill(ctx.title('Sửa'));
    const r = await bamLuu(m.p, m.d, /^\s*Lưu\s*$/);
    ctx.part('Lưu được', r.tt.some((x) => /thành công/i.test(x)) && r.rr && r.rr.status() < 300, mask(r.tt.join(' | ')));
    await dongForm(m.p, m.d);
    const dem = await demDong(ctx, ctx.title());
    const info = await rowInfo(dem.p, 'Sửa');
    await ctx.shot(dem.p, 'luoi');
    ctx.part('Một dòng tiêu đề Sửa, vẫn Đang biểu quyết', dem.api.length === 1 && !!info && /Đang biểu quyết/.test(info.text) && /Sửa/.test(info.text), info && info.text);
  };

  H.PLQ_100 = async (ctx) => {
    const s = await mkSurvey(ctx);
    await runApi(ctx, 'admin_A', s.sid);
    const m = await moSua(ctx, s.title);
    if (!m) ctx.blocked('TOOL', 'Không mở Sửa');
    const them = await pickNth(m.p, m.d, 2, NAME.thu_ky);
    const r = await bamLuu(m.p, m.d, /^\s*Lưu\s*$/);
    ctx.part('Thêm Thư ký và Lưu', them && r.rr && r.rr.status() < 300, mask(r.tt.join(' | ')));
    await dongForm(m.p, m.d);
    const tp = ctx.S.sess.thu_ky.page;
    await goList(tp, ROUTE.my); await search(tp, s.title);
    let info = await rowInfo(tp, s.title);
    if (!info) { await tp.goto(BASE + '/admin/my-surveys', { waitUntil: 'networkidle' }); await sleep(2000); await search(tp, s.title); info = await rowInfo(tp, s.title); }
    await ctx.shot(tp, 'phieu-cua-toi');
    ctx.part('thu_ky thấy phiếu, nút «Tham gia biểu quyết»', !!info && info.btns.includes('Tham gia biểu quyết'), info ? info.btns.join(', ') : 'không dòng');
  };

  H.PLQ_101 = async (ctx) => {
    const s = await mkSurvey(ctx, { voters: ['thanh_vien', 'ho_tro'] });
    const run = await runApi(ctx, 'admin_A', s.sid);
    ctx.part('Setup Đang biểu quyết, 2 người', run.status === 200, `HTTP ${run.status}`);
    const tp = ctx.S.sess.thanh_vien.page;
    await goList(tp, ROUTE.my); await search(tp, s.title);
    if (!(await clickRow(tp, s.title, 'Tham gia biểu quyết'))) ctx.blocked('TOOL', 'thanh_vien không có «Tham gia biểu quyết»');
    await sleep(2000);
    const dv = tp.locator('.ant-modal-content').filter({ hasText: /Đồng ý/ }).last();
    await dv.locator('.ant-radio-wrapper').filter({ hasText: /^\s*Đồng ý\s*$/ }).first().click().catch(() => null);
    const rg = await bamLuu(tp, dv, /Gửi phiếu/);
    await ctx.shot(tp, 'da-gui');
    await goList(tp, ROUTE.my); await search(tp, s.title);
    const info = await rowInfo(tp, s.title);
    ctx.part('Đã gửi, nút đổi «Xem / sửa phiếu đã gửi»', rg.rr && rg.rr.status() < 300 && !!info && info.btns.some((b) => /phiếu đã gửi/.test(b)), `${mask(rg.tt.join(' | '))} · ${info ? info.btns.join(', ') : ''}`);
    const m = await moSua(ctx, s.title);
    if (!m) ctx.blocked('TOOL', 'Không mở Sửa để bỏ thành viên');
    const bo = await boThe(m.d, NAME.thanh_vien);
    const r = await bamLuu(m.p, m.d, /^\s*Lưu\s*$/);
    ctx.part('Bỏ thẻ Thành viên và Lưu', bo && r.rr && r.rr.status() < 500, mask(r.tt.join(' | ')));
    await dongForm(m.p, m.d);
    await goList(m.p, ROUTE.surveys); await search(m.p, s.title);
    if (!(await clickRow(m.p, s.title, 'Xem kết quả'))) ctx.blocked('TOOL', 'Không mở Xem kết quả');
    await sleep(2000);
    const mt = norm(await m.p.locator('.ant-modal-content').last().innerText().catch(() => ''));
    await ctx.shot(m.p, 'ket-qua');
    ctx.part('Tổng thành phần / Đã biểu quyết còn tính phiếu đã gửi không (Observed, Q-HKG-179)', null, mask((mt.match(/Tổng thành phần.{0,50}|Đã biểu quyết.{0,40}/g) || [mt.slice(0, 200)]).join(' · ')));
    await clickBtn(m.p, /^Đóng$/);
  };

  H.PLQ_102 = async (ctx) => {
    const s = await mkSurvey(ctx);
    const run = await runApi(ctx, 'admin_A', s.sid);
    ctx.part('Setup Đang biểu quyết', run.status === 200, `HTTP ${run.status}`);
    console.log('  PLQ_102 chờ ≥ 2 phút');
    await sleep(125000);
    const m = await moSua(ctx, s.title);
    if (!m) ctx.blocked('TOOL', 'Không mở Sửa sau khi chờ');
    await setGio(m.d, 0, 1);
    const t = trap(m.p);
    try {
      const r = await bamLuu(m.p, m.d, /^\s*Lưu\s*$/);
      await ctx.shot(m.p, 'sau-luu');
      ctx.part('Rút còn 0 giờ 1 phút: chặn hay lưu (Observed, Q-HKG-179)', null, `HTTP ${r.rr && r.rr.status()} · ${mask(r.tt.join(' | '))}`);
      ctx.part('Không 5xx', t.bad.length === 0 && !(r.rr && r.rr.status() >= 500), t.bad.join(',') || '—');
      await dongForm(m.p, m.d);
    } finally { t.off(); }
    const dem = await demDong(ctx, s.title);
    const info = await rowInfo(dem.p, s.title);
    await ctx.shot(dem.p, 'luoi');
    ctx.part('Trạng thái sau đó (Observed, Q-HKG-179)', null, info ? info.text : 'không dòng');
  };

  H.PLQ_103 = async (ctx) => {
    const s = await mkSurvey(ctx);
    await runApi(ctx, 'admin_A', s.sid);
    const m = await moSua(ctx, s.title);
    if (!m) ctx.blocked('TOOL', 'Không mở Sửa');
    const ta = qIn(m.d).first();
    const dis = await ta.isDisabled().catch(() => null);
    const ro = await ta.getAttribute('readonly');
    await ctx.shot(m.p, 'o-noi-dung');
    ctx.part('Ô nội dung còn sửa được không (Observed, Q-HKG-179)', null, `disabled=${dis} readonly=${ro}`);
    if (!dis && ro == null) {
      const cur = await ta.inputValue();
      await ta.fill(cur + ' sửa');
      const r = await bamLuu(m.p, m.d, /^\s*Lưu\s*$/);
      await dongForm(m.p, m.d);
      const m2 = await moSua(ctx, s.title);
      const v = m2 ? await qIn(m2.d).first().inputValue().catch(() => '') : '';
      if (m2) { await ctx.shot(m2.p, 'sau-luu'); await dongForm(m2.p, m2.d); }
      ctx.part('Nội dung sau khi lưu (Observed)', null, `HTTP ${r.rr && r.rr.status()} · «${v.slice(0, 80)}»`);
    } else await dongForm(m.p, m.d);
  };

  H.PLQ_104 = async (ctx) => {
    const a = await mkSurvey(ctx, { suffix: 'KT' });
    const b = await mkSurvey(ctx, { suffix: 'CB' });
    await runApi(ctx, 'admin_A', a.sid); await dongPhieu(ctx, a.sid);
    await runApi(ctx, 'admin_A', b.sid); await dongPhieu(ctx, b.sid); await congBo(ctx, b.sid);
    const p = ctx.S.adm.page;
    for (const s of [a, b]) {
      await goList(p, ROUTE.surveys); await search(p, s.title);
      const info = await rowInfo(p, s.title);
      ctx.part(`${s.title.endsWith('KT') ? 'KT' : 'CB'} không có icon Sửa`, !!info && !info.btns.includes('Sửa'), info ? info.btns.join(', ') : 'không dòng');
    }
    await ctx.shot(p, 'luoi');
    for (const s of [a, b]) {
      const url = `${BASE}/admin/votings/surveys?surveyId=${s.sid}&command=Edit`;
      await p.goto(url, { waitUntil: 'networkidle' }); await sleep(2500);
      const d = modalOf(p);
      const mo = (await d.count()) > 0;
      let saved = false; let detail = mo ? 'có form' : 'không mở form';
      if (mo) {
        const inp = titleIn(d);
        const dis = await inp.isDisabled().catch(() => false);
        const pend = choApi(p, 8000);
        if (!dis) await inp.fill(ctx.title('DOI')).catch(() => null);
        const clicked = await clickBtn(d, /^\s*Lưu\s*$/) || await clickBtn(d, /Hoàn thành/);
        const rr = await pend;
        saved = !!(rr && rr.status() < 300 && clicked && !dis);
        detail = `disabled=${dis} · bấm=${clicked} · HTTP ${rr && rr.status()}`;
        await dongForm(p, d);
      }
      await ctx.shot(p, s.title.endsWith('KT') ? 'url-kt' : 'url-cb');
      const after = await listApi(ctx, s.title);
      const doi = after.some((x) => /DOI/.test(x.content));
      ctx.part(`URL Edit ${s.title.endsWith('KT') ? 'KT' : 'CB'} không lưu được nội dung mới`, !saved && !doi, detail);
    }
  };

  H.PLQ_105 = async (ctx) => {
    const o = await dien(ctx);
    const r = await hoanThanh(o.p, o.d);
    ctx.part('Tạo được', okTao(r), mask(r.tt.join(' | ')));
    await dongForm(o.p, o.d);
    const m = await moSua(ctx, o.title);
    if (!m) ctx.blocked('TOOL', 'Không mở Sửa');
    await titleIn(m.d).fill(ctx.title('Bỏ'));
    await dongForm(m.p, m.d);
    const m2 = await moSua(ctx, o.title);
    if (!m2) ctx.blocked('TOOL', 'Không mở lại sau Hủy');
    const v1 = await titleIn(m2.d).inputValue();
    ctx.part('Hủy không đổi tiêu đề', v1 === o.title, v1);
    await setGio(m2.d, 5, 0);
    await clickBtn(m2.d, /^Đóng$/);
    await sleep(500);
    const pop = m2.p.locator('.ant-modal-confirm').last();
    if (await pop.isVisible().catch(() => false)) await pop.getByRole('button', { name: /^(Đồng ý|Có|OK)$/ }).last().click().catch(() => null);
    await sleep(500);
    const m3 = await moSua(ctx, o.title);
    if (!m3) ctx.blocked('TOOL', 'Không mở lại sau Đóng');
    const gio = await addon(m3.d, 'giờ').inputValue().catch(() => '');
    await ctx.shot(m3.p, 'con-cu');
    ctx.part('Đóng (X) không đổi giờ', gio === '1', `giờ=${gio}`);
    await dongForm(m3.p, m3.d);
  };

  H.PLQ_106 = async (ctx) => {
    const name = tenTep(ctx, 'TL.pdf');
    const o = await dien(ctx);
    const g = await ganTep(o.p, o.d, FX('valid/valid_pdf_1KB.pdf'), name);
    if (!g.ok) ctx.blocked('TOOL', 'Không gắn tệp: ' + (g.why || ''));
    const r = await hoanThanh(o.p, o.d);
    ctx.part('Tạo phiếu có tệp', okTao(r), mask(r.tt.join(' | ')));
    const sid = (o.p.url().match(/surveyId=([0-9a-f-]{36})/) || [])[1];
    await dongForm(o.p, o.d);
    if (!sid) ctx.blocked('TOOL', 'Không đọc được surveyId trên URL');
    await runApi(ctx, 'admin_A', sid); await dongPhieu(ctx, sid); await congBo(ctx, sid);
    await goList(o.p, ROUTE.surveys); await search(o.p, o.title);
    if (!(await clickRow(o.p, o.title, 'Sao chép'))) ctx.blocked('TOOL', 'Không thấy Sao chép');
    await sleep(2500);
    const d = modalOf(o.p);
    const tieu = await titleIn(d).inputValue().catch(() => '');
    const nd = await qIn(d).first().inputValue().catch(() => '');
    const tags = await theChon(d);
    const tep = norm(await d.innerText());
    await ctx.shot(o.p, 'sao-chep');
    ctx.part('Form «Tạo mới phiếu biểu quyết»', /Tạo mới phiếu biểu quyết/.test(norm(await d.innerText())));
    ctx.part('Nội dung vấn đề được chép', nd === 'QA vấn đề 1 ' + ctx.code, nd);
    ctx.part('Tiêu đề / thành phần / tệp (Observed)', null, `tiêu đề «${tieu || '(trống)'}» · thẻ ${mask(tags.join(' | ')) || '(trống)'} · tệp ${tep.includes('TL.pdf') ? 'có' : 'không'}`);
    const tr = trap(o.p);
    try { await dongForm(o.p, d); ctx.part('Đóng không lưu bản sao', tr.posts.length === 0); }
    finally { tr.off(); }
  };

  H.PLQ_107 = async (ctx) => {
    const o = await dien(ctx, { suf: 'Gốc' });
    const r = await hoanThanh(o.p, o.d);
    ctx.part('Tạo bản gốc', okTao(r), mask(r.tt.join(' | ')));
    await dongForm(o.p, o.d);
    await goList(o.p, ROUTE.surveys); await search(o.p, o.title);
    if (!(await clickRow(o.p, o.title, 'Sao chép'))) ctx.blocked('TOOL', 'Không thấy Sao chép');
    await sleep(2500);
    const d = modalOf(o.p);
    const cur = await titleIn(d).inputValue().catch(() => '');
    if (!cur || cur === o.title) await titleIn(d).fill(ctx.title('Sao'));
    if (!(await coThe(d, NAME.chu_tri))) await pickNth(o.p, d, 1, NAME.chu_tri);
    if (!(await coThe(d, NAME.thanh_vien))) await pickNth(o.p, d, 2, NAME.thanh_vien);
    const rn = await bamLuu(o.p, d, /Lưu nháp/);
    ctx.part('Lưu nháp bản sao', rn.tt.some((x) => /thành công/i.test(x)), mask(rn.tt.join(' | ')));
    await dongForm(o.p, d);
    const dem = await demDong(ctx, ctx.title());
    await ctx.shot(dem.p, 'hai-dong');
    const goc = dem.api.find((x) => /Gốc/.test(x.content));
    const sao = dem.api.find((x) => /Sao/.test(x.content));
    ctx.part('Bản sao Bản nháp, bản gốc vẫn Hoạt động', !!goc && !!sao && /draft/i.test(sao.status) && /active/i.test(goc.status), dem.api.map((x) => `${x.content} ${x.status}`).join(' | '));
  };

  H.PLQ_108 = async (ctx) => {
    const o = await dien(ctx, { suf: 'Gốc' });
    const r = await hoanThanh(o.p, o.d);
    ctx.part('Tạo bản gốc', okTao(r), mask(r.tt.join(' | ')));
    await dongForm(o.p, o.d);
    await goList(o.p, ROUTE.surveys); await search(o.p, o.title);
    if (!(await clickRow(o.p, o.title, 'Sao chép'))) ctx.blocked('TOOL', 'Không thấy Sao chép');
    await sleep(2500);
    const d = modalOf(o.p);
    await titleIn(d).fill(ctx.title('Sao'));
    await qIn(d).first().fill('QA nội dung sao PLQ_108');
    if (!(await coThe(d, NAME.chu_tri))) await pickNth(o.p, d, 1, NAME.chu_tri);
    if (!(await coThe(d, NAME.thanh_vien))) await pickNth(o.p, d, 2, NAME.thanh_vien);
    const r2 = await hoanThanh(o.p, d);
    ctx.part('Hoàn thành bản sao', okTao(r2) || (r2.tt.some((x) => /thành công/i.test(x)) && r2.rr && r2.rr.status() < 300), mask(r2.tt.join(' | ')));
    await dongForm(o.p, d);
    await goList(o.p, ROUTE.surveys); await search(o.p, ctx.title('Sao'));
    const pend = choApi(o.p);
    const clicked = await clickRow(o.p, ctx.title('Sao'), 'Chạy phiếu');
    const tt = await toasts(o.p, 3000); const rr = await pend;
    const info = await rowInfo(o.p, ctx.title('Sao'));
    await ctx.shot(o.p, 'dang-bq');
    ctx.part('Chạy được bản sao, «Đang biểu quyết»', clicked && rr && rr.status() === 200 && !!info && /Đang biểu quyết/.test(info.text), `${mask(tt.join(' | '))} · ${info ? info.text : ''}`);
  };

  H.PLQ_109 = async (ctx) => {
    if (!ctx.S.tpl) {
      try { ctx.S.tpl = await L.findTemplate(ctx.S.adm); }
      catch (e) { ctx.blocked('ENV', 'Không lấy được phiên mẫu: ' + String(e.message).split('\n')[0]); }
    }
    const m = await L.seedMeeting(ctx.S.adm, ctx.S.ids, ctx.S.tpl, { tag: ctx.code, tomorrow: { hh: 9 }, durMin: 120 });
    ctx.part('Setup phiên Công bố (không bấm Bắt đầu phiên)', true, `trạng thái ${m.statusAfter}`);
    const t = ctx.title('Phieu');
    const out = await L.createSurveyInMeetingUI(ctx.S.adm.page, m, t);
    const rows = await listApi(ctx, t);
    const sid = rows[0] && rows[0].id;
    let link = '';
    if (sid) {
      const r = await ctx.S.adm.api('GET', `/odata/SurveyList?$filter=id eq ${sid}&$select=linkItemName,status`);
      link = ((((r.json || {}).value) || [])[0] || {}).linkItemName || '';
    }
    await ctx.shot(ctx.S.adm.page, 'gan-phien');
    if (!/^Phiên họp/.test(link)) {
      ctx.part('Gắn phiếu vào phiên', false, `link «${link || '(trống)'}» · ${mask(JSON.stringify(out.toasts)).slice(0, 180)}`);
      ctx.blocked('ENV', 'Không gắn được phiếu vào phiên. Không bấm «Bắt đầu phiên».');
    }
    const p = ctx.S.adm.page;
    await goList(p, ROUTE.surveys); await search(p, t);
    if (!(await clickRow(p, t, 'Sao chép'))) ctx.blocked('TOOL', 'Không thấy Sao chép trên phiếu gắn phiên');
    await sleep(2500);
    const d = modalOf(p);
    await titleIn(d).fill(ctx.title('Sao'));
    if (!(await coThe(d, NAME.chu_tri))) await pickNth(p, d, 1, NAME.chu_tri);
    if (!(await coThe(d, NAME.thanh_vien))) await pickNth(p, d, 2, NAME.thanh_vien);
    const r = await hoanThanh(p, d);
    ctx.part('Lưu được bản sao', r.tt.some((x) => /thành công/i.test(x)), mask(r.tt.join(' | ')));
    await dongForm(p, d);
    const dem = await demDong(ctx, ctx.title('Sao'));
    const info = await rowInfo(dem.p, ctx.title('Sao'));
    await ctx.shot(p, 'ban-sao');
    ctx.part('Nơi sử dụng của bản sao (Observed)', null, info ? info.text : 'không dòng');
  };

  async function xoaNhieu(p) {
    const btns = p.locator('button').filter({ hasText: /Xóa/ });
    for (let i = 0; i < await btns.count(); i++) {
      const b = btns.nth(i);
      const inRow = await b.evaluate((el) => !!el.closest('tbody, .ant-table-row'));
      const t = ((await b.innerText().catch(() => '')) || '').replace(/\s+/g, ' ').trim();
      if (!inRow && await b.isVisible().catch(() => false) && t.length < 40 && /Xóa/.test(t)) { await b.click(); return t; }
    }
    return null;
  }

  H.PLQ_113 = async (ctx) => {
    const s = await mkSurvey(ctx, { extra: { status: 'Draft' } });
    const p = ctx.S.adm.page;
    await goList(p, ROUTE.surveys); await search(p, s.title);
    const info = await rowInfo(p, s.title);
    ctx.part('Dòng Bản nháp', !!info && /Bản nháp/.test(info.text), info && info.text);
    if (!(await clickRow(p, s.title, 'Xóa'))) ctx.blocked('TOOL', 'Không thấy icon Xóa');
    await sleep(700);
    const pop = p.locator('.ant-popconfirm, .ant-popover').filter({ hasText: /Bạn có chắc chắn muốn xóa/ }).last();
    await pop.getByRole('button', { name: /^\s*Xóa\s*$/ }).click();
    const tt = await toasts(p, 2500);
    await goList(p, ROUTE.surveys); await search(p, s.title); await ctx.shot(p, 'sau-xoa');
    const dem = await listApi(ctx, s.title);
    ctx.part('Xóa được bản nháp, tìm lại 0', dem.length === 0, mask(tt.join(' | ')));
  };

  H.PLQ_114 = async (ctx) => {
    const a = await mkSurvey(ctx, { suffix: 'A' });
    const b = await mkSurvey(ctx, { suffix: 'B' });
    const c = await mkSurvey(ctx, { suffix: 'C' });
    await runApi(ctx, 'admin_A', b.sid); await dongPhieu(ctx, b.sid);
    const p = ctx.S.adm.page;
    await goList(p, ROUTE.surveys); await search(p, ctx.title());
    for (const s of [a, b]) await rowOf(p, s.title).locator('.ant-checkbox').first().click().catch(() => null);
    await ctx.shot(p, 'da-tick');
    const nutXoa = await xoaNhieu(p);
    if (!nutXoa) ctx.blocked('TOOL', 'Không thấy nút Xóa trên thanh sau khi tick');
    await sleep(700);
    const pop = p.locator('.ant-popconfirm, .ant-modal-confirm, .ant-popover').filter({ hasText: /Xóa/ }).last();
    await pop.getByRole('button', { name: /^\s*(Xóa|Đồng ý|OK)\s*$/ }).last().click().catch(() => null);
    await toasts(p, 2500);
    await goList(p, ROUTE.surveys); await search(p, ctx.title()); await ctx.shot(p, 'sau-xoa');
    const rows = await p.locator('.ant-table-tbody tr.ant-table-row').evaluateAll((e) => e.map((x) => x.innerText.replace(/\s+/g, ' ')));
    ctx.part('A và B mất', !rows.some((x) => x.includes(a.title) || x.includes(b.title)), `${rows.length} dòng`);
    ctx.part('C không tick vẫn còn', rows.some((x) => x.includes(c.title)));
  };

  H.PLQ_115 = async (ctx) => {
    const a = await mkSurvey(ctx, { suffix: 'A' });
    const b = await mkSurvey(ctx, { suffix: 'B' });
    await runApi(ctx, 'admin_A', b.sid);
    const p = ctx.S.adm.page;
    await goList(p, ROUTE.surveys); await search(p, ctx.title());
    for (const s of [a, b]) await rowOf(p, s.title).locator('.ant-checkbox').first().click().catch(() => null);
    const nutXoa = await xoaNhieu(p);
    if (!nutXoa) ctx.blocked('TOOL', 'Không thấy nút Xóa trên thanh');
    await sleep(600);
    const pop = p.locator('.ant-popconfirm, .ant-modal-confirm, .ant-popover').filter({ hasText: /Xóa/ }).last();
    await pop.getByRole('button', { name: /^\s*(Xóa|Đồng ý|OK)\s*$/ }).last().click().catch(() => null);
    const tt = await toasts(p, 3000);
    await ctx.shot(p, 'sau-xoa');
    const leftB = await listApi(ctx, b.title);
    const leftA = await listApi(ctx, a.title);
    ctx.part('Phiếu Đang biểu quyết (B) còn', leftB.length > 0, leftB.map((x) => x.status).join(',') || 'mất');
    ctx.part('Cách xử lý cả lô (Observed)', null, `A còn=${leftA.length} · B còn=${leftB.length} · ${mask(tt.join(' | '))} · nút «${nutXoa}»`);
  };

  H.PLQ_116 = async (ctx) => {
    const s = await mkSurvey(ctx);
    const p = ctx.S.adm.page;
    await goList(p, ROUTE.surveys); await search(p, s.title);
    const t = trap(p);
    try {
      if (!(await clickRow(p, s.title, 'Xóa'))) ctx.blocked('TOOL', 'Không thấy icon Xóa');
      await sleep(700);
      const pop = p.locator('.ant-popconfirm, .ant-popover').filter({ hasText: /Bạn có chắc chắn muốn xóa/ }).last();
      await ctx.shot(p, 'popconfirm');
      const cancel = p.locator('button:visible').filter({ hasText: /^(Hủy|Huỷ)$/ }).last(); if (!(await cancel.count())) ctx.blocked('TOOL', 'Popup xác nhận không có nút Hủy hiển thị'); await p.mouse.move(300,100); await sleep(800); try { await cancel.click({timeout:8000}); } catch(e) { ctx.blocked('TOOL', 'Nút Hủy chưa click được: '+String(e.message).slice(0,1800)); }
      await sleep(500);
      const info = await rowInfo(p, s.title);
      ctx.part('Hủy popconfirm: dòng còn, không DELETE', t.dels.length === 0 && !!info, `DELETE ${t.dels.length}`);
    } finally { t.off(); }
  };

  H.PLQ_123 = async (ctx) => {
    const s = await mkSurvey(ctx, { suffix: 'Phiếu Đợt Một' });
    ctx.part('Setup phiếu có dấu', true, s.title);
    const p = ctx.S.adm.page;
    const t = trap(p);
    try {
      await goList(p, ROUTE.surveys);
      await search(p, `plq_123 ${L.RUN_ID} phiếu đợt một`);
      const n1 = await p.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: s.title }).count();
      await ctx.shot(p, 'chu-thuong');
      await search(p, `PLQ_123 ${L.RUN_ID} Phieu Dot Mot`);
      const n2 = await p.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: s.title }).count();
      await ctx.shot(p, 'khong-dau');
      ctx.part('Tìm chữ thường (Observed, Q-HKG-76)', null, `${n1} dòng`);
      ctx.part('Tìm không dấu (Observed, Q-HKG-76)', null, `${n2} dòng`);
      ctx.part('Không 5xx', t.bad.length === 0, t.bad.join(',') || '—');
    } finally { t.off(); }
  };

  return H;
};
