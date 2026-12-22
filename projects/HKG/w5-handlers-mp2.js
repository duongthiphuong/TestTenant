/** Wave 5 · Mẫu phiếu — đợt kịch bản bổ sung 1 (case trước đây NOT-RUN). Cùng khuôn với w5-handlers-p1.js. Security KHÔNG chạy.
 *  Cấu trúc modal (khảo sát 2026-10-13): Tiêu đề = input[maxlength=256]; Mô tả = input text thứ 2 (không id answer_); mỗi «Vấn đề» có
 *  textarea#q-content-*, radio loại, nút aria-label «Nhân bản» / «Xóa»; chân modal «Thêm vấn đề» · «Lưu» · «Hủy». */
const L = require('./w5-lib');
const { sleep, BASE } = L;

module.exports = (H0) => {
  const { goList, search, rowInfo, clickRow, toasts, clickBtn, respOf, norm, ROUTE } = H0._h;
  const H = {};
  const modalOf = (p, re) => p.locator('.ant-modal-container, .ant-modal-content, .ant-drawer-content').filter({ hasText: re }).last();
  const MAU = /mẫu phiếu/i;
  const openForm = async (ctx) => { const p = ctx.S.adm.page; await goList(p, ROUTE.votings); await clickBtn(p, /Thêm mới/); await sleep(2500); return { p, d: modalOf(p, MAU) }; };
  const titleIn = (d) => d.locator('input[maxlength="256"]').first();
  const descIn = (d) => d.locator('input[type=text]:not([id^="answer_"])').nth(1);
  const qIn = (d) => d.locator('textarea[id^="q-content"]');
  const addQ = async (d) => { await clickBtn(d, /Thêm vấn đề/); await sleep(900); };
  const save = async (p, d) => { const rp = respOf(p, 'POST', /\/api\/voting$/); await clickBtn(d, /^\s*Lưu\s*$/); const rr = await rp; const tt = await toasts(p, 2500); return { tt, rr }; };
  const saveEdit = async (p, d) => { const rp = respOf(p, 'PUT', /\/api\/voting\/[0-9a-f-]+$/); await clickBtn(d, /^\s*Lưu\s*$/); const rr = await rp; const tt = await toasts(p, 2500); return { tt, rr }; };
  const cancel = (d) => clickBtn(d, /^(Hủy|Huỷ)$/).catch(() => null);
  const okToast = (tt) => tt.some((x) => /thành công/i.test(x));
  const mk = async (ctx, suf, { content = '', qs } = {}) => {
    const t = ctx.title(suf);
    const r = await ctx.S.adm.api('POST', '/api/voting', { ...L.VOTING(t, qs || [{ content: 'QA vấn đề 1' }]), content });
    if (r.status !== 200) ctx.blocked('DATA', `Không dựng được mẫu (setup): HTTP ${r.status}`);
    return { id: r.json.id, title: t };
  };
  const reopen = async (ctx, p, title) => { await goList(p, ROUTE.votings); await search(p, title); if (!(await clickRow(p, title, 'Sửa'))) return null; await sleep(2500); return modalOf(p, MAU); };

  // ── MP_12 · tìm tiêu đề không tồn tại
  H.MP_12 = async (ctx) => {
    const p = ctx.S.adm.page; await goList(p, ROUTE.votings);
    const key = `QA-KHONG-TON-TAI-${L.RUN_ID}`;
    const errs = []; const on = (r) => { if (r.status() >= 500) errs.push(`${r.status()} ${new URL(r.url()).pathname}`); }; p.on('response', on);
    await search(p, key); const tt = await toasts(p, 1500); await ctx.shot(p, 'khong-co');
    const rows = await p.locator('.ant-table-tbody tr.ant-table-row').count();
    const empty = norm(await p.locator('.ant-table-placeholder, .ant-empty').first().innerText().catch(() => ''));
    ctx.part('Lưới 0 dòng', rows === 0, `${rows} dòng`);
    ctx.part('Không toast lỗi, không 5xx', !tt.some((x) => /lỗi|thất bại/i.test(x)) && errs.length === 0, `toast: ${tt.join(' | ') || '—'} · 5xx: ${errs.join(',') || '—'}`);
    ctx.part('Chữ trạng thái trống (Observed, Q-HKG-173 — chưa chấm)', null, `«${empty}»`);
    await search(p, ''); const rows2 = await p.locator('.ant-table-tbody tr.ant-table-row').count(); await ctx.shot(p, 'xoa-tu-khoa');
    ctx.part('Xóa từ khóa → lưới có dòng lại', rows2 > 0, `${rows2} dòng`);
    p.off('response', on);
  };

  // ── MP_22 · khoảng trắng đầu/cuối tiêu đề
  H.MP_22 = async (ctx) => {
    const base = ctx.title(); const { p, d } = await openForm(ctx);
    await titleIn(d).fill(`  ${base}  `); await qIn(d).first().fill('QA vấn đề 1 MP_22');
    const { tt, rr } = await save(p, d); await ctx.shot(p, 'sau-luu');
    ctx.part('Lưu được (toast thành công, POST 200)', okToast(tt) && rr && rr.status() === 200, `${tt.join(' | ')} · HTTP ${rr && rr.status()}`);
    const body = rr ? await rr.json().catch(() => null) : null;
    if (body && body.title !== undefined) ctx.part('Response: tiêu đề đã cắt khoảng trắng', body.title === base, JSON.stringify(body.title));
    await goList(p, ROUTE.votings); await search(p, base); const info = await rowInfo(p, base); await ctx.shot(p, 'luoi');
    ctx.part('Lưới có dòng', !!info);
    const m = await reopen(ctx, p, base);
    if (m) { const v = await titleIn(m).inputValue(); await ctx.shot(p, 'sua'); ctx.part('Form Sửa: không còn khoảng trắng đầu/cuối', v === base, JSON.stringify(v)); await cancel(m); }
  };

  // ── MP_25 · ký tự đặc biệt trong tiêu đề
  H.MP_25 = async (ctx) => {
    const base = ctx.title(); const t = `${base} Mẫu #1 — (Đợt 2) & ‘ý kiến’`;
    const { p, d } = await openForm(ctx); await titleIn(d).fill(t); await qIn(d).first().fill('QA vấn đề 1 MP_25');
    const { tt, rr } = await save(p, d);
    ctx.part('Lưu được', okToast(tt) && rr && rr.status() === 200, `${tt.join(' | ')} · HTTP ${rr && rr.status()}`);
    await goList(p, ROUTE.votings); await search(p, base); const info = await rowInfo(p, base); await ctx.shot(p, 'luoi');
    ctx.part('Lưới hiện đúng từng ký tự, không thành &amp;', !!info && info.text.includes(t) && !/&amp;/.test(info.text), info ? info.text.slice(0, 200) : 'không có dòng');
    const m = await reopen(ctx, p, base);
    if (m) { const v = await titleIn(m).inputValue(); await ctx.shot(p, 'sua'); ctx.part('Form Sửa khớp nguyên văn', v === t, JSON.stringify(v)); await cancel(m); }
  };

  // ── MP_27 · ký tự thứ 257
  H.MP_27 = async (ctx) => {
    const t = (ctx.title() + ' ' + 'a'.repeat(300)).slice(0, 256); const { p, d } = await openForm(ctx);
    const inp = titleIn(d); await inp.fill(t); await inp.focus(); await p.keyboard.press('End'); await p.keyboard.type('b'); await sleep(500);
    const v = await inp.inputValue(); const tt = await toasts(p, 1500); await ctx.shot(p, 'ky-tu-257');
    ctx.part('Độ dài vẫn 256, ký tự «b» không vào ô', v.length === 256 && !v.endsWith('b'), `độ dài ${v.length}`);
    ctx.part('Thông báo kèm khi vượt (Observed, Q-HKG-168 — chưa chấm)', null, tt.join(' | ') || 'không có thông báo');
    await cancel(d);
  };

  // ── MP_29 · Mô tả để trống
  H.MP_29 = async (ctx) => {
    const t = ctx.title(); const { p, d } = await openForm(ctx);
    await titleIn(d).fill(t); await qIn(d).first().fill('QA vấn đề 1 MP_29');
    const { tt, rr } = await save(p, d); await ctx.shot(p, 'sau-luu');
    ctx.part('Lưu được khi Mô tả trống', okToast(tt) && rr && rr.status() === 200, `${tt.join(' | ')} · HTTP ${rr && rr.status()}`);
    const m = await reopen(ctx, p, t);
    if (m) { const v = await descIn(m).inputValue(); const txt = norm(await m.innerText()); await ctx.shot(p, 'sua'); ctx.part('Mở Sửa: Mô tả trống, không có lỗi dưới Mô tả', v === '' && !/Mô tả không được/.test(txt), JSON.stringify(v)); await cancel(m); }
  };

  // ── MP_41 · thêm vấn đề mặc định «Biểu quyết»
  H.MP_41 = async (ctx) => {
    const t = ctx.title(); const { p, d } = await openForm(ctx);
    await titleIn(d).fill(t); await qIn(d).first().fill('QA vấn đề 1 MP_41'); await addQ(d); await ctx.shot(p, 'them-van-de');
    const n = await qIn(d).count(); const txt = norm(await d.innerText());
    const checked = await d.locator('input[type=radio]:checked').evaluateAll((e) => e.map((x) => (x.closest('label') || x.parentElement).innerText.trim()));
    ctx.part('Có «Vấn đề 2», nội dung trống', n === 2 && /Vấn đề 2/.test(txt) && (await qIn(d).nth(1).inputValue()) === '', `${n} khối`);
    ctx.part('Vấn đề 2 chọn sẵn «Biểu quyết»', checked.length === 2 && checked.every((x) => x === 'Biểu quyết'), JSON.stringify(checked));
    await qIn(d).nth(1).fill('QA vấn đề 2 MP_41');
    const { tt, rr } = await save(p, d);
    ctx.part('Lưu được', okToast(tt) && rr && rr.status() === 200, `${tt.join(' | ')} · HTTP ${rr && rr.status()}`);
    const m = await reopen(ctx, p, t);
    if (m) { const nds = await qIn(m).evaluateAll((e) => e.map((x) => x.value)); ctx.part('Mở Sửa: đủ 2 vấn đề đúng nội dung', JSON.stringify(nds) === JSON.stringify(['QA vấn đề 1 MP_41', 'QA vấn đề 2 MP_41']), JSON.stringify(nds)); await cancel(m); }
  };

  // ── MP_42 · nhân bản vấn đề Chọn nhiều (3 phương án)
  H.MP_42 = async (ctx) => {
    const t = ctx.title(); const { p, d } = await openForm(ctx);
    await titleIn(d).fill(t); await qIn(d).first().fill('QA vấn đề 1 MP_42');
    await d.locator('.ant-radio-wrapper').filter({ hasText: /Chọn nhiều phương án/ }).first().click(); await sleep(700);
    const ans = () => d.locator('input[id^="answer_"]:not([disabled])');
    await ans().nth(0).fill('QA phương án 1'); await ans().nth(1).fill('QA phương án 2');
    await clickBtn(d, /Thêm phương án/); await sleep(600); await ans().nth(2).fill('QA phương án 3');
    await d.locator('button[aria-label="Nhân bản"]').first().click(); await sleep(1200); await ctx.shot(p, 'nhan-ban');
    const nds = await qIn(d).evaluateAll((e) => e.map((x) => x.value));
    const checked = await d.locator('input[type=radio]:checked').evaluateAll((e) => e.map((x) => (x.closest('label') || x.parentElement).innerText.trim()));
    const pas = await d.locator('input[id^="answer_"]').evaluateAll((e) => e.map((x) => x.value));
    ctx.part('Có Vấn đề 2 cùng nội dung', nds.length === 2 && nds[0] === nds[1] && nds[0] === 'QA vấn đề 1 MP_42', JSON.stringify(nds));
    ctx.part('Vấn đề 2 cùng loại «Chọn nhiều phương án»', checked.length === 2 && checked.every((x) => /Chọn nhiều/.test(x)), JSON.stringify(checked));
    ctx.part('Đủ 3 phương án ở mỗi vấn đề', pas.filter((x) => /QA phương án/.test(x)).length === 6, JSON.stringify(pas));
    const { tt, rr } = await save(p, d);
    ctx.part('Lưu được', okToast(tt) && rr && rr.status() === 200, `${tt.join(' | ')} · HTTP ${rr && rr.status()}`);
  };

  // ── MP_43 · xóa vấn đề giữa
  H.MP_43 = async (ctx) => {
    const t = ctx.title(); const { p, d } = await openForm(ctx);
    await titleIn(d).fill(t); await qIn(d).first().fill('QA vấn đề 1 MP_43');
    await addQ(d); await qIn(d).nth(1).fill('QA vấn đề 2 MP_43'); await addQ(d); await qIn(d).nth(2).fill('QA vấn đề 3 MP_43');
    await d.locator('button[aria-label="Xóa"]').nth(1).click(); await sleep(1000); await ctx.shot(p, 'sau-xoa');
    const cf = p.locator('.ant-modal-container, .ant-modal-content').filter({ hasText: /Xóa vấn đề/ }).last();
    ctx.part('Hộp xác nhận «Xóa vấn đề» trước khi xóa (Observed)', null, norm(await cf.innerText().catch(() => '')));
    await clickBtn(cf, /^\s*Xóa\s*$/); await sleep(1200);
    const nds = await qIn(d).evaluateAll((e) => e.map((x) => x.value)); const txt = norm(await d.innerText());
    ctx.part('Còn 2 vấn đề: 1 và 3', JSON.stringify(nds) === JSON.stringify(['QA vấn đề 1 MP_43', 'QA vấn đề 3 MP_43']), JSON.stringify(nds));
    ctx.part('Đánh số lại «Vấn đề 1», «Vấn đề 2», không còn «Vấn đề 3»', /Vấn đề 1/.test(txt) && /Vấn đề 2/.test(txt) && !/Vấn đề 3/.test(txt));
    const { tt, rr } = await save(p, d);
    ctx.part('Lưu được', okToast(tt) && rr && rr.status() === 200, `${tt.join(' | ')} · HTTP ${rr && rr.status()}`);
    const m = await reopen(ctx, p, t);
    if (m) { const v = await qIn(m).evaluateAll((e) => e.map((x) => x.value)); ctx.part('Mở Sửa: đúng 2 vấn đề 1 và 3', JSON.stringify(v) === JSON.stringify(['QA vấn đề 1 MP_43', 'QA vấn đề 3 MP_43']), JSON.stringify(v)); await cancel(m); }
  };

  // ── MP_45 · vấn đề 2 trống
  H.MP_45 = async (ctx) => {
    const t = ctx.title(); const { p, d } = await openForm(ctx);
    await titleIn(d).fill(t); await qIn(d).first().fill('QA vấn đề 1 MP_45'); await addQ(d);
    const posts = []; const on = (r) => { if (r.method() === 'POST' && /\/api\/voting$/.test(r.url())) posts.push(1); }; p.on('request', on);
    await clickBtn(d, /^\s*Lưu\s*$/); const tt = await toasts(p, 2500); await ctx.shot(p, 'luu-van-de-2-trong'); p.off('request', on);
    const full = norm(await d.innerText()); const MSG = 'Nội dung biểu quyết không được để trống';
    const cut = full.indexOf('Vấn đề 2'); const inQ1 = full.slice(0, cut).includes(MSG); const inQ2 = full.slice(cut).includes(MSG);
    ctx.part('Báo lỗi «Nội dung biểu quyết không được để trống» ở vấn đề 2, vấn đề 1 không báo', inQ2 && !inQ1, `vấn đề 1: ${inQ1} · vấn đề 2: ${inQ2}`);
    ctx.part('Không POST /api/voting', posts.length === 0, `${posts.length} request · toast ${tt.join(' | ')}`);
    await cancel(d); await goList(p, ROUTE.votings); await search(p, t);
    ctx.part('Không có mẫu nào được tạo', (await p.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: t }).count()) === 0);
  };

  // ── MP_49 · tạo 3 mẫu liên tiếp
  H.MP_49 = async (ctx) => {
    const p = ctx.S.adm.page; await goList(p, ROUTE.votings);
    for (let i = 1; i <= 3; i++) {
      await clickBtn(p, /Thêm mới/); await sleep(2000); const d = modalOf(p, MAU);
      const tv = await titleIn(d).inputValue(); const nq = await qIn(d).count(); const qv = await qIn(d).first().inputValue();
      if (i > 1) ctx.part(`Lần ${i}: form mới trống, không giữ dữ liệu cũ`, tv === '' && nq === 1 && qv === '', `tiêu đề «${tv}», ${nq} vấn đề`);
      await titleIn(d).fill(ctx.title(String(i))); await qIn(d).first().fill(`QA vấn đề 1 MP_49 ${i}`);
      const { tt, rr } = await save(p, d); ctx.part(`Lần ${i}: lưu được`, okToast(tt) && rr && rr.status() === 200, `${tt.join(' | ')} · HTTP ${rr && rr.status()}`);
      await sleep(800);
    }
    await ctx.shot(p, 'sau-3-lan'); await search(p, ctx.title());
    ctx.part('Lưới có đủ 3 dòng', (await p.locator('.ant-table-tbody tr.ant-table-row').count()) === 3, `${await p.locator('.ant-table-tbody tr.ant-table-row').count()} dòng`);
  };

  // ── MP_51 · nhập dở → Hủy
  H.MP_51 = async (ctx) => {
    const t = ctx.title(); const { p, d } = await openForm(ctx);
    const posts = []; const on = (r) => { if (r.method() === 'POST' && /\/api\/voting$/.test(r.url())) posts.push(1); }; p.on('request', on);
    await titleIn(d).fill(t); await qIn(d).first().fill('QA vấn đề 1 MP_51'); await cancel(d); await sleep(1000); await ctx.shot(p, 'sau-huy'); p.off('request', on);
    ctx.part('Modal đóng', (await p.locator('.ant-modal-container, .ant-modal-content').filter({ hasText: MAU }).filter({ has: p.locator('input[maxlength="256"]') }).count()) === 0);
    ctx.part('Không có POST /api/voting', posts.length === 0, `${posts.length} request`);
    await goList(p, ROUTE.votings); await search(p, t);
    ctx.part('Không thêm mẫu (0 dòng)', (await p.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: t }).count()) === 0);
  };

  // ── MP_56 · Lưu khi không đổi gì
  H.MP_56 = async (ctx) => {
    const a = await mk(ctx, '', { content: 'QA mô tả MP_56' }); const p = ctx.S.adm.page;
    const m = await reopen(ctx, p, a.title); if (!m) ctx.blocked('TOOL', 'Không mở được form Sửa');
    const { tt, rr } = await saveEdit(p, m); await ctx.shot(p, 'sau-luu');
    ctx.part('Lưu thành công, không báo trùng tiêu đề với chính nó', rr && rr.status() === 200 && !tt.some((x) => /đã tồn tại/.test(x)), `${tt.join(' | ')} · HTTP ${rr && rr.status()}`);
    const m2 = await reopen(ctx, p, a.title);
    if (m2) { const v = await titleIn(m2).inputValue(); const ds = await descIn(m2).inputValue(); ctx.part('Dữ liệu giữ nguyên', v === a.title && ds === 'QA mô tả MP_56', `«${ds}»`); await cancel(m2); }
  };

  // ── MP_59 · chỉ sửa Mô tả
  H.MP_59 = async (ctx) => {
    const a = await mk(ctx, '', { content: 'QA mô tả cũ' }); const p = ctx.S.adm.page;
    const m = await reopen(ctx, p, a.title); if (!m) ctx.blocked('TOOL', 'Không mở được form Sửa');
    await descIn(m).fill('QA mô tả mới MP_59');
    const { tt, rr } = await saveEdit(p, m); await ctx.shot(p, 'sau-luu');
    ctx.part('Lưu thành công, không toast «Tiêu đề đã tồn tại»', rr && rr.status() === 200 && !tt.some((x) => /đã tồn tại/.test(x)), `${tt.join(' | ')} · HTTP ${rr && rr.status()}`);
    const m2 = await reopen(ctx, p, a.title);
    if (m2) { const ds = await descIn(m2).inputValue(); ctx.part('Mở lại thấy Mô tả mới', ds === 'QA mô tả mới MP_59', `«${ds}»`); await cancel(m2); }
  };

  // ── MP_61 · Sửa rồi Hủy
  H.MP_61 = async (ctx) => {
    const a = await mk(ctx, '', {}); const p = ctx.S.adm.page;
    const m = await reopen(ctx, p, a.title); if (!m) ctx.blocked('TOOL', 'Không mở được form Sửa');
    await titleIn(m).fill(a.title + ' ĐỔI'); await qIn(m).first().fill('ĐỔI'); await cancel(m); await sleep(1000);
    await goList(p, ROUTE.votings); await search(p, a.title);
    ctx.part('Lưới: tiêu đề cũ còn, không có «ĐỔI»', (await p.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: a.title }).count()) === 1 && (await p.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: 'ĐỔI' }).count()) === 0);
    const m2 = await reopen(ctx, p, a.title);
    if (m2) { const v = await titleIn(m2).inputValue(); const q = await qIn(m2).first().inputValue(); await ctx.shot(p, 'mo-lai'); ctx.part('Mở lại: nội dung như cũ', v === a.title && q === 'QA vấn đề 1', `«${q}»`); await cancel(m2); }
  };

  return H;
};
