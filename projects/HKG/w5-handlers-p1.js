/** Kịch bản P1 wave 5: Mẫu phiếu (form/danh sách/xóa) và Phiếu quản lý (ma trận nút theo trạng thái, validate form, xóa). */
const L = require('./w5-lib');
const { sleep, BASE } = L;

module.exports = (H0) => {
  const { goList, search, rowOf, rowInfo, clickRow, toasts, confirmShown, clickBtn, respOf, pickNth, norm, ROUTE } = H0._h;
  const { mkSurvey, runApi } = H0._m;
  const H = {};
  const modalOf = (p, re) => p.locator('.ant-modal-container, .ant-modal-content, .ant-drawer-content').filter({ hasText: re }).last();
  const arr = (a) => a.join(', ');
  const mkMau = async (ctx, suf, extra = {}) => {
    const t = ctx.title(suf);
    const body = { ...L.VOTING(t, extra.qs || [{ content: 'QA vấn đề 1' }]), content: extra.content || '' };
    const r = await ctx.S.adm.api('POST', '/api/voting', body);
    if (r.status !== 200) ctx.blocked('DATA', `Không dựng được mẫu (setup): HTTP ${r.status}`);
    return { id: r.json.id, title: t };
  };
  const openMauForm = async (ctx) => {
    const p = ctx.S.adm.page; await goList(p, ROUTE.votings);
    await clickBtn(p, /Thêm mới/); await sleep(2500);
    return { p, d: modalOf(p, /mẫu phiếu/i) };
  };
  const posts = (p) => { const a = []; p.on('request', (r) => { if (r.method() === 'POST' && /\/api\/voting$/.test(r.url())) a.push(1); }); return a; };
  const delMau = async (ctx, p, title) => { // xóa đúng một dòng theo tiêu đề đầy đủ
    await clickRow(p, title, 'Xóa'); await sleep(800);
    const pop = p.locator('.ant-popconfirm, .ant-popover').filter({ hasText: /Xóa/ }).last();
    await pop.getByRole('button', { name: /^\s*Xóa\s*$/ }).click().catch(() => null);
  };

  // ── MP_01 / MP_03
  H.MP_01 = async (ctx) => {
    const p = ctx.S.adm.page; await p.goto(BASE + '/admin', { waitUntil: 'networkidle' }); await sleep(1500);
    await p.getByText('Quản lý phiếu', { exact: true }).first().click().catch(() => null); await sleep(700);
    await p.getByText('Mẫu phiếu', { exact: true }).first().click().catch(() => null); await sleep(3000);
    await ctx.shot(p, 'luoi-mau');
    const u = new URL(p.url()).pathname; const txt = norm(await p.evaluate(() => document.body.innerText));
    ctx.part('URL /admin/votings', u === '/admin/votings', u);
    ctx.part('Tiêu đề «Danh sách mẫu phiếu»', /Danh sách mẫu phiếu/.test(txt));
    ctx.part('Nút «Thêm mới» · «Xóa mẫu phiếu đã chọn»', /Thêm mới/.test(txt) && (await p.locator('button').filter({ hasText: /Xóa mẫu phiếu đã chọn|Xóa/ }).count()) > 0, '');
    const btns = await p.locator('.ant-table-tbody tr.ant-table-row').first().locator('button').evaluateAll((e) => e.map((b) => b.getAttribute('aria-label') || b.title || b.innerText.trim()));
    ctx.part('Icon dòng: Sao chép · Sửa · Xóa', ['Sao chép', 'Sửa', 'Xóa'].every((x) => btns.includes(x)), arr(btns));
  };
  H.MP_03 = async (ctx) => {
    const p = ctx.S.sess.chu_tri.page; await p.goto(BASE + '/admin', { waitUntil: 'networkidle' }); await sleep(1500);
    await p.getByText('Quản lý phiếu', { exact: true }).first().click().catch(() => null); await sleep(700);
    const menu = await p.evaluate(() => [...document.querySelectorAll('a[href]')].filter((a) => /votings/.test(a.getAttribute('href'))).map((a) => a.innerText.trim()));
    ctx.part('Menu không có «Mẫu phiếu»', menu.length > 0 && !menu.includes('Mẫu phiếu'), arr(menu));
    await p.goto(BASE + '/admin/votings', { waitUntil: 'networkidle' }); await sleep(2000); await ctx.shot(p, 'votings');
    const txt = norm(await p.evaluate(() => document.body.innerText));
    ctx.part('«Không đủ quyền truy cập»', /Không đủ quyền truy cập/.test(txt), new URL(p.url()).pathname);
  };
  H.MP_10 = async (ctx) => {
    const a = await mkMau(ctx, 'A'); const b = await mkMau(ctx, 'B');
    const p = ctx.S.adm.page; await goList(p, ROUTE.votings); await search(p, a.title); await ctx.shot(p, 'tim');
    const rows = await p.locator('.ant-table-tbody tr.ant-table-row').evaluateAll((r) => r.map((x) => x.innerText.replace(/\s+/g, ' ')));
    ctx.part('Chỉ đúng dòng A', rows.length === 1 && rows[0].includes(a.title) && !rows[0].includes(b.title), `${rows.length} dòng`);
  };

  // ── form mẫu
  H.MP_20 = async (ctx) => {
    const { p, d } = await openMauForm(ctx); const po = posts(p);
    await clickBtn(d, /^\s*Lưu\s*$/); const tt = await toasts(p, 2500); await ctx.shot(p, 'luu-trong');
    const t = norm(await d.innerText());
    ctx.part('Toast «Vui lòng nhập đầy đủ thông tin»', tt.some((x) => /Vui lòng nhập đầy đủ thông tin/.test(x)), tt.join(' | '));
    ctx.part('Lỗi dưới ô Tiêu đề và Nội dung biểu quyết', /Tiêu đề của mẫu không được để trống/.test(t) && /Nội dung biểu quyết không được để trống/.test(t));
    ctx.part('Không có POST /api/voting', po.length === 0, `${po.length} request`);
  };
  H.MP_21 = async (ctx) => {
    const { p, d } = await openMauForm(ctx); const po = posts(p);
    await d.locator('input[maxlength="256"]').first().fill('   ');
    await d.locator('textarea[id^="q-content"]').first().fill('QA vấn đề 1 MP_21');
    await clickBtn(d, /^\s*Lưu\s*$/); const tt = await toasts(p, 2500); await ctx.shot(p, 'khoang-trang');
    ctx.part('Lưu bị chặn như để trống (không POST)', po.length === 0, `${po.length} request · toast ${tt.join(' | ')}`);
  };
  H.MP_23 = async (ctx) => {
    const a = await mkMau(ctx, 'A');
    const { p, d } = await openMauForm(ctx);
    await d.locator('input[maxlength="256"]').first().fill(a.title);
    await d.locator('textarea[id^="q-content"]').first().fill('QA vấn đề 1 MP_23');
    const rp = respOf(p, 'POST', /\/api\/voting$/); await clickBtn(d, /^\s*Lưu\s*$/); const tt = await toasts(p, 3000); const rr = await rp; await ctx.shot(p, 'trung');
    ctx.part('Toast «Tạo mới mẫu phiếu biểu quyết thất bại. Tiêu đề đã tồn tại. Vui lòng kiểm tra lại!»', tt.some((x) => /Tiêu đề đã tồn tại/.test(x)), tt.join(' | '));
    ctx.part('POST /api/voting trả 403', rr && rr.status() === 403, rr ? `HTTP ${rr.status()}` : 'không bắt được');
    await clickBtn(d, /^(Hủy|Huỷ)$/).catch(() => null); await goList(p, ROUTE.votings); await search(p, a.title);
    ctx.part('Không thêm dòng (còn đúng 1)', (await p.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: a.title }).count()) === 1);
  };
  H.MP_26 = async (ctx) => {
    const base = ctx.title(); const t = (base + ' ' + 'a'.repeat(300)).slice(0, 256);
    const { p, d } = await openMauForm(ctx);
    await d.locator('input[maxlength="256"]').first().fill(t);
    await d.locator('textarea[id^="q-content"]').first().fill('QA vấn đề 1 MP_26');
    const rp = respOf(p, 'POST', /\/api\/voting$/); await clickBtn(d, /^\s*Lưu\s*$/); const tt = await toasts(p, 3000); const rr = await rp; await ctx.shot(p, 'sau-luu');
    ctx.part('Lưu được (toast thành công, POST 200)', tt.some((x) => /thành công/.test(x)) && rr && rr.status() === 200, `${tt.join(' | ')} · HTTP ${rr && rr.status()}`);
    await goList(p, ROUTE.votings); await search(p, base);
    const info = await rowInfo(p, base); ctx.part('Lưới có dòng', !!info);
    if (info) { await clickRow(p, base, 'Sửa'); await sleep(2500); const m = modalOf(p, /mẫu phiếu/i); const v = await m.locator('input[maxlength="256"]').first().inputValue(); ctx.part('Form Sửa hiện đủ 256 ký tự, khớp từng ký tự', v === t, `độ dài ${v.length}`); await ctx.shot(p, 'sua'); await clickBtn(m, /^(Hủy|Huỷ)$/).catch(() => null); }
  };
  H.MP_31 = async (ctx) => {
    const { p, d } = await openMauForm(ctx); await ctx.shot(p, 'form');
    const vals = await d.locator('input[id^="answer_"]').evaluateAll((e) => e.map((x) => ({ v: x.value, dis: x.disabled })));
    ctx.part('Hai phương án Đồng ý / Không đồng ý, khóa', vals.length === 2 && vals[0].v === 'Đồng ý' && vals[1].v === 'Không đồng ý' && vals.every((x) => x.dis), JSON.stringify(vals));
    ctx.part('Không có «Thêm phương án»', (await d.locator('button').filter({ hasText: /Thêm phương án/ }).count()) === 0);
  };
  H.MP_34 = async (ctx) => {
    for (const loai of ['Chọn 1 phương án', 'Chọn nhiều phương án']) {
      const { p, d } = await openMauForm(ctx); const po = posts(p);
      await d.locator('input[maxlength="256"]').first().fill(ctx.title(loai.slice(5, 11)));
      await d.locator('textarea[id^="q-content"]').first().fill('QA vấn đề 1 MP_34');
      await d.locator('.ant-radio-wrapper').filter({ hasText: new RegExp(loai) }).first().click(); await sleep(700);
      await clickBtn(d, /^\s*Lưu\s*$/); await toasts(p, 1800); await ctx.shot(p, loai.replace(/\s/g, '_'));
      const t = norm(await d.innerText());
      ctx.part(`${loai}: lỗi «Nội dung phương án không được bỏ trống»`, /Nội dung phương án không được bỏ trống/.test(t));
      ctx.part(`${loai}: không POST`, po.length === 0, `${po.length}`);
      await clickBtn(d, /^(Hủy|Huỷ)$/).catch(() => null);
    }
  };
  H.MP_63 = async (ctx) => {
    const a = await mkMau(ctx, 'A', { content: 'QA mô tả MP_63', qs: [{ content: 'QA vấn đề MP_63' }] });
    const p = ctx.S.adm.page; await goList(p, ROUTE.votings); await search(p, a.title);
    await clickRow(p, a.title, 'Sao chép'); await sleep(2500); await ctx.shot(p, 'sao-chep');
    const m = modalOf(p, /mẫu phiếu/i);
    ctx.part('Tiêu đề trống', (await m.locator('input[maxlength="256"]').first().inputValue()) === '');
    const nds = await m.locator('textarea[id^="q-content"]').evaluateAll((e) => e.map((x) => x.value));
    ctx.part('Nội dung vấn đề giữ như bản gốc', nds[0] === 'QA vấn đề MP_63', JSON.stringify(nds));
    const mt = await m.locator('input[type=text]:not([maxlength])').first().inputValue().catch(() => null);
    ctx.part('Mô tả giữ như bản gốc', mt === 'QA mô tả MP_63', String(mt));
  };
  H.MP_64 = async (ctx) => {
    const a = await mkMau(ctx, 'A', { qs: [{ content: 'QA vấn đề MP_64' }] }); const nt = ctx.title('B');
    const p = ctx.S.adm.page; await goList(p, ROUTE.votings); await search(p, a.title);
    await clickRow(p, a.title, 'Sao chép'); await sleep(2500);
    const m = modalOf(p, /mẫu phiếu/i); await m.locator('input[maxlength="256"]').first().fill(nt);
    const rp = respOf(p, 'POST', /\/api\/voting$/); await clickBtn(m, /^\s*Lưu\s*$/); const tt = await toasts(p, 3000); const rr = await rp;
    ctx.part('Lưu thành công', rr && rr.status() === 200, `${tt.join(' | ')} · HTTP ${rr && rr.status()}`);
    await goList(p, ROUTE.votings); await search(p, ctx.title()); await ctx.shot(p, 'luoi');
    const rows = await p.locator('.ant-table-tbody tr.ant-table-row').evaluateAll((r) => r.map((x) => x.innerText.replace(/\s+/g, ' ')));
    ctx.part('Mẫu mới có ở lưới, bản gốc còn nguyên', rows.some((x) => x.includes(nt)) && rows.some((x) => x.includes(a.title) && !x.includes(nt)), `${rows.length} dòng`);
  };
  H.MP_70 = async (ctx) => {
    const a = await mkMau(ctx, 'A'); const p = ctx.S.adm.page; await goList(p, ROUTE.votings); await search(p, a.title);
    await delMau(ctx, p, a.title); const tt = await toasts(p, 3000); await ctx.shot(p, 'sau-xoa');
    ctx.part('Toast xóa (chép: PENDING Q-HKG-173)', undefined, tt.join(' | '));
    await goList(p, ROUTE.votings); await search(p, a.title);
    ctx.part('Tìm lại → 0 dòng; F5 vẫn không có', (await p.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: a.title }).count()) === 0);
  };
  H.MP_72 = async (ctx) => {
    const a = await mkMau(ctx, 'A'); const b = await mkMau(ctx, 'B'); const keep = await mkMau(ctx, 'KEEP');
    const p = ctx.S.adm.page; await goList(p, ROUTE.votings); await search(p, ctx.title());
    for (const x of [a, b]) await rowOf(p, x.title).locator('.ant-checkbox-input').first().check().catch(() => rowOf(p, x.title).locator('.ant-checkbox').first().click());
    await ctx.shot(p, 'da-tick');
    await clickBtn(p, /Xóa mẫu phiếu đã chọn/); await sleep(900);
    const pop = p.locator('.ant-popconfirm, .ant-popover, .ant-modal-confirm').filter({ hasText: /Xóa/ }).last();
    await pop.getByRole('button', { name: /^\s*(Xóa|Đồng ý|OK)\s*$/ }).last().click().catch(() => null);
    await toasts(p, 2500); await goList(p, ROUTE.votings); await search(p, ctx.title()); await ctx.shot(p, 'sau-xoa');
    const rows = await p.locator('.ant-table-tbody tr.ant-table-row').evaluateAll((r) => r.map((x) => x.innerText.replace(/\s+/g, ' ')));
    ctx.part('Cả 2 mẫu đã tick mất', !rows.some((x) => x.includes(a.title) || x.includes(b.title)), `${rows.length} dòng`);
    ctx.part('Mẫu không tick còn', rows.some((x) => x.includes(keep.title)));
  };

  // ── Phiếu: danh sách / quyền
  H.PLQ_01 = async (ctx) => {
    const p = ctx.S.adm.page; await goList(p, ROUTE.surveys); await ctx.shot(p, 'luoi');
    const txt = norm(await p.evaluate(() => document.body.innerText)); const u = new URL(p.url()).pathname;
    ctx.part('URL /admin/votings/surveys · tiêu đề «Danh sách phiếu lấy ý kiến»', u === ROUTE.surveys && /Danh sách phiếu lấy ý kiến/.test(txt), u);
    ctx.part('Có «Thêm mới» · «Xóa»', /Thêm mới/.test(txt) && (await p.locator('button').filter({ hasText: /^\s*Xóa/ }).count()) > 0);
    const cr = await p.locator('.ant-table-tbody tr.ant-table-row').evaluateAll((r) => r.map((x) => x.innerText.replace(/\s+/g, ' ')));
    ctx.part('Có phiếu hiển thị trong lưới (chép số dòng; phiếu «người khác tạo»: chỉ có tài khoản admin trong dữ liệu mẫu)', undefined, `${cr.length} dòng trang đầu`);
    ctx.part('Lưới có dữ liệu', cr.length > 0);
  };
  H.PLQ_02 = async (ctx) => {
    const s = await mkSurvey(ctx);
    const p = ctx.S.sess.chu_tri.page; await goList(p, ROUTE.surveys); await ctx.shot(p, 'luoi-chu-tri');
    const txt = norm(await p.evaluate(() => document.body.innerText));
    ctx.part('Không có «Thêm mới»', !/Thêm mới/.test(txt));
    await search(p, s.title); const info = await rowInfo(p, s.title); await ctx.shot(p, 'dong');
    ctx.part('Thấy phiếu mình điều hành; nút dòng chỉ «Xem»', !!info && info.btns.length === 1 && info.btns[0] === 'Xem', info ? arr(info.btns) : 'không có dòng');
  };
  H.PLQ_09 = async (ctx) => {
    const s = await mkSurvey(ctx); const p = ctx.S.adm.page; await goList(p, ROUTE.surveys); await search(p, s.title);
    const info = await rowInfo(p, s.title); await ctx.shot(p, 'doc-lap');
    ctx.part('Phiếu độc lập: Nơi sử dụng «Độc lập»', !!info && /Độc lập/.test(info.text), info && info.text);
    ctx.blocked('ENV', 'Vế «Phiên họp: <tên>» chưa kiểm được — không gắn được phiếu vào phiên (lưu phiên kèm phiếu bị ngắt kết nối, xem PLP_08/PLP_16)');
  };
  const matrix = async (ctx, prep, expectHas, expectNot, label) => {
    const s = await mkSurvey(ctx); await prep(s);
    const p = ctx.S.adm.page; await goList(p, ROUTE.surveys); await search(p, s.title);
    const info = await rowInfo(p, s.title); await ctx.shot(p, 'dong');
    ctx.part(`Trạng thái ${label}`, !!info && info.text.includes(label), info && info.text);
    ctx.part(`Nút dòng gồm: ${arr(expectHas)}`, !!info && expectHas.every((x) => info.btns.includes(x)), info && arr(info.btns));
    ctx.part(`Không có: ${arr(expectNot)}`, !!info && expectNot.every((x) => !info.btns.includes(x)), info && arr(info.btns));
    return info;
  };
  const close = (ctx, s) => ctx.S.adm.api('PUT', '/api/survey/close/' + s.sid, {});
  H.PLQ_12 = (ctx) => matrix(ctx, async () => {}, ['Chạy phiếu', 'Sao chép', 'Sửa', 'Xóa'], [], 'Hoạt động');
  H.PLQ_14 = (ctx) => matrix(ctx, (s) => runApi(ctx, 'admin_A', s.sid), ['Xem kết quả', 'Sao chép', 'Sửa', 'Xóa'], ['Chạy phiếu'], 'Đang biểu quyết');
  H.PLQ_15 = (ctx) => matrix(ctx, async (s) => { await runApi(ctx, 'admin_A', s.sid); await close(ctx, s); }, ['Xem kết quả', 'Xem', 'Sao chép', 'Xóa'], ['Sửa'], 'Kết thúc');
  H.PLQ_16 = (ctx) => matrix(ctx, async (s) => { await runApi(ctx, 'admin_A', s.sid); await close(ctx, s); await ctx.S.adm.api('PUT', '/api/survey/publish/' + s.sid, {}); }, ['Xem kết quả', 'Xem', 'Sao chép', 'Xóa'], ['Sửa'], 'Đã công bố');
  H.PLQ_11 = async (ctx) => {
    const s = await mkSurvey(ctx, { extra: { status: 'Draft' } });
    const p = ctx.S.adm.page; await goList(p, ROUTE.surveys); await search(p, s.title); const info = await rowInfo(p, s.title); await ctx.shot(p, 'ban-nhap');
    ctx.part('Trạng thái «Bản nháp»', !!info && /Bản nháp/.test(info.text), info && info.text);
    ctx.part('Nút dòng (chép; spec: Sửa · Sao chép · Xóa)', undefined, info && arr(info.btns));
    ctx.part('Không có «Chạy phiếu»', !!info && !info.btns.includes('Chạy phiếu'));
  };
  H.PLQ_110 = async (ctx) => {
    const s = await mkSurvey(ctx); const p = ctx.S.adm.page; await goList(p, ROUTE.surveys); await search(p, s.title);
    await clickRow(p, s.title, 'Xóa'); await sleep(900); await ctx.shot(p, 'popconfirm');
    const pop = norm(await p.locator('.ant-popconfirm, .ant-popover').last().innerText().catch(() => ''));
    ctx.part('Popconfirm «Xóa phiếu — Bạn có chắc chắn muốn xóa …?»', /Xóa phiếu/.test(pop) && /Bạn có chắc chắn muốn xóa/.test(pop), pop.slice(0, 160));
    await p.locator('.ant-popconfirm, .ant-popover').last().getByRole('button', { name: /^\s*Xóa\s*$/ }).click().catch(() => null); await toasts(p, 2500);
    await goList(p, ROUTE.surveys); await search(p, s.title); await ctx.shot(p, 'sau-xoa');
    ctx.part('Dòng mất, tìm lại 0 dòng', (await p.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: s.title }).count()) === 0);
  };
  H.PLQ_112 = async (ctx) => {
    const a = await mkSurvey(ctx, { suffix: 'KT' }); const b = await mkSurvey(ctx, { suffix: 'CB' });
    for (const s of [a, b]) { await runApi(ctx, 'admin_A', s.sid); await close(ctx, s); }
    await ctx.S.adm.api('PUT', '/api/survey/publish/' + b.sid, {});
    const p = ctx.S.adm.page;
    for (const s of [a, b]) { await goList(p, ROUTE.surveys); await search(p, s.title); await clickRow(p, s.title, 'Xóa'); await sleep(800); await p.locator('.ant-popconfirm, .ant-popover').last().getByRole('button', { name: /^\s*Xóa\s*$/ }).click().catch(() => null); await toasts(p, 2000); }
    await goList(p, ROUTE.surveys); await search(p, ctx.title()); await ctx.shot(p, 'sau-xoa');
    ctx.part('Cả phiếu Kết thúc và Đã công bố xóa được', (await p.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: ctx.title() }).count()) === 0);
    const tp = ctx.S.sess.thanh_vien.page; await goList(tp, ROUTE.my); await search(tp, ctx.title()); await ctx.shot(tp, 'tv');
    ctx.part('Mất khỏi «Phiếu của tôi» của thanh_vien', (await tp.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: ctx.title() }).count()) === 0);
  };

  // ── validate form phiếu (UI)
  const formPhieu = async (ctx, { title, op, voter, content }) => {
    const p = ctx.S.adm.page; await goList(p, ROUTE.surveys); await clickBtn(p, /Thêm mới/); await sleep(3000);
    const d = modalOf(p, /phiếu biểu quyết/i);
    if (title) await d.locator('input[maxlength="256"]').first().fill(title);
    await d.locator('.ant-radio-wrapper').filter({ hasText: /Chọn thời gian biểu quyết/ }).first().click(); await sleep(500);
    const addon = (x) => d.locator('.ant-input-group-wrapper, .ant-input-number-group-wrapper, .ant-space-compact, .ant-input-group').filter({ hasText: new RegExp('^\\s*' + x + '\\s*$') }).locator('input').first();
    await addon('giờ').fill('1').catch(() => null); await addon('phút').fill('0').catch(() => null);
    if (op) await pickNth(p, d, 1, L.NAME.chu_tri);
    if (voter) await pickNth(p, d, 2, L.NAME.thanh_vien);
    if (content) await d.locator('textarea[id^="q-content"]').first().fill(content);
    return { p, d };
  };
  const valid = (ctx, spec, errRe, name) => async () => {
    const { p, d } = await formPhieu(ctx, spec); const po = []; p.on('request', (r) => { if (r.method() === 'POST' && /\/api\/survey$/.test(r.url())) po.push(1); });
    await clickBtn(d, /Hoàn thành/); const tt = await toasts(p, 2500); await ctx.shot(p, 'loi');
    const t = norm(await d.innerText());
    ctx.part(name, errRe.test(t), t.match(errRe) ? t.match(errRe)[0] : 'không thấy lỗi');
    ctx.part('Không tạo phiếu (không POST /api/survey)', po.length === 0, `${po.length} request`);
    return tt;
  };
  H.PLQ_42 = async (ctx) => {
    const tt = await valid(ctx, { title: '   ', op: true, voter: true, content: 'QA vấn đề 1' }, /Tiêu đề không được bỏ trống/, 'Lỗi «Tiêu đề không được bỏ trống»')();
    const bad = tt.find((x) => /Vui điền/.test(x));
    ctx.part('Toast đúng chính tả (D-29)', !bad, `toast: ${tt.join(' | ')}`);
  };
  H.PLQ_62 = (ctx) => valid(ctx, { title: ctx.title(), op: false, voter: true, content: 'QA vấn đề 1' }, /Người điều hành không được bỏ trống/, 'Lỗi «Người điều hành không được bỏ trống»')();
  H.PLQ_66 = (ctx) => valid(ctx, { title: ctx.title(), op: true, voter: false, content: 'QA vấn đề 1' }, /Người lấy biểu quyết không được bỏ trống/, 'Lỗi «Người lấy biểu quyết không được bỏ trống»')();
  H.PLQ_85 = (ctx) => valid(ctx, { title: ctx.title(), op: true, voter: true, content: '' }, /Nội dung biểu quyết không được để trống/, 'Lỗi «Nội dung biểu quyết không được để trống»')();
  H.PLQ_89 = async (ctx) => {
    const { p, d } = await formPhieu(ctx, { title: ctx.title(), op: true, voter: true, content: 'QA vấn đề 1' });
    const rp = respOf(p, 'POST', /\/api\/survey$/); await clickBtn(d, /Lưu nháp/); const tt = await toasts(p, 3000); const rr = await rp; await ctx.shot(p, 'sau-luu-nhap');
    ctx.part('POST /api/survey 2xx (chép toast)', rr && rr.status() < 300, `HTTP ${rr && rr.status()} · ${tt.join(' | ')}`);
    await clickBtn(d, /^(Hủy|Huỷ)$/).catch(() => null); await goList(p, ROUTE.surveys); await search(p, ctx.title());
    const info = await rowInfo(p, ctx.title()); await ctx.shot(p, 'luoi');
    ctx.part('Trạng thái «Bản nháp», không có «Chạy phiếu»', !!info && /Bản nháp/.test(info.text) && !info.btns.includes('Chạy phiếu'), info && `${info.text} [${arr(info.btns)}]`);
  };
  return H;
};
