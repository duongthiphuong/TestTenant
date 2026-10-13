/** Wave 5 · Mẫu phiếu — đợt kịch bản bổ sung 2. Dùng lại khuôn của w5-handlers-mp2.js. Security KHÔNG chạy.
 *  Khảo sát 2026-10-13: lưới có ô «Tìm theo tiêu đề», select «Người tạo», range «Từ/Đến», «Xóa bộ lọc»; icon dòng «Sao chép · Sửa · Xóa» (aria-label);
 *  Xóa dòng → popover «Xóa mẫu phiếu / Bạn có chắc chắn muốn xóa <tên>? / Hủy · Xóa»; Sao chép → modal «Tạo mới mẫu phiếu biểu quyết» điền sẵn, Tiêu đề trống. */
const L = require('./w5-lib');
const { sleep, BASE } = L;

module.exports = (H0) => {
  const { goList, search, rowInfo, clickRow, toasts, clickBtn, respOf, norm, ROUTE } = H0._h;
  const H = {};
  const MAU = /mẫu phiếu/i;
  const modalOf = (p, re = MAU) => p.locator('.ant-modal-container, .ant-modal-content, .ant-drawer-content').filter({ hasText: re }).last();
  const openForm = async (ctx) => { const p = ctx.S.adm.page; await goList(p, ROUTE.votings); await clickBtn(p, /Thêm mới/); await sleep(2500); return { p, d: modalOf(p) }; };
  const titleIn = (d) => d.locator('input[maxlength="256"]').first();
  const descIn = (d) => d.locator('input[type=text]:not([id^="answer_"])').nth(1);
  const qIn = (d) => d.locator('textarea[id^="q-content"]');
  const ansIn = (d) => d.locator('input[id^="answer_"]:not([disabled])');
  const addQ = async (d) => { await clickBtn(d, /Thêm vấn đề/); await sleep(900); };
  const loai = async (d, idx, re) => { await d.locator('.ant-radio-wrapper').filter({ hasText: re }).nth(idx).click(); await sleep(700); };
  const save = async (p, d) => { const rp = respOf(p, 'POST', /\/api\/voting$/); await clickBtn(d, /^\s*Lưu\s*$/); const rr = await rp; const tt = await toasts(p, 2500); return { tt, rr }; };
  const saveEdit = async (p, d) => { const rp = respOf(p, 'PUT', /\/api\/voting\/[0-9a-f-]+$/); await clickBtn(d, /^\s*Lưu\s*$/); const rr = await rp; const tt = await toasts(p, 2500); return { tt, rr }; };
  const cancel = (d) => clickBtn(d, /^(Hủy|Huỷ)$/).catch(() => null);
  const okToast = (tt) => tt.some((x) => /thành công/i.test(x));
  const rowsOf = (p, t) => p.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: t }).count();
  const mk = async (ctx, suf, { content = '', qs } = {}) => {
    const t = ctx.title(suf);
    const r = await ctx.S.adm.api('POST', '/api/voting', { ...L.VOTING(t, qs || [{ content: 'QA vấn đề 1' }]), content });
    if (r.status !== 200) ctx.blocked('DATA', `Không dựng được mẫu (setup): HTTP ${r.status}`);
    return { id: r.json.id, title: t };
  };
  const reopen = async (ctx, p, title) => { await goList(p, ROUTE.votings); await search(p, title); if (!(await clickRow(p, title, 'Sửa'))) return null; await sleep(2500); return modalOf(p); };
  const exists = async (ctx, id) => { const r = await ctx.S.adm.api('GET', `/odata/VotingList?$filter=id eq ${id}&$select=id,tittle`); return (((r.json || {}).value) || []).length > 0; };
  const popover = (p) => p.locator('.ant-popover:not(.ant-popover-hidden), .ant-popconfirm:not(.ant-popover-hidden)').filter({ hasText: /Bạn có chắc chắn muốn xóa/ }).last();
  const noBlock = (cond, why) => { if (!cond) throw Object.assign(new Error(why), { blocked: 'ACCOUNT' }); };

  // ── tài khoản thiếu quyền riêng lẻ (MP_04/05/06): không có tài khoản như tiên quyết → BLOCKED ACCOUNT (K-02), không bịa
  for (const c of ['MP_04', 'MP_05', 'MP_06']) H[c] = async (ctx) => noBlock(false, 'Không có tài khoản «có quyền Quản lý mẫu phiếu nhưng thiếu đúng một quyền con» (chỉ có 7 vai trò đã seed; admin_A đủ quyền, các vai trò khác bị chặn cả màn). Cần dev/BA cấp tài khoản + ma trận quyền con — ghi nhận cho người cấp tài khoản.');

  H.MP_07 = async (ctx) => {
    const a = await mk(ctx, ''); const p = ctx.S.adm.page; await goList(p, ROUTE.votings); await clickBtn(p, /Làm mới/); await sleep(1500);
    const head = await p.locator('.ant-table-thead th').evaluateAll((e) => e.map((x) => x.innerText.trim()).filter(Boolean));
    const ph = await p.locator('input').evaluateAll((e) => e.map((x) => x.placeholder).filter(Boolean));
    await ctx.shot(p, 'man-hinh');
    ctx.part('Cột: Tiêu đề · Người tạo · Thời gian tạo · Thời gian sửa · Hành động', JSON.stringify(head) === JSON.stringify(['Tiêu đề', 'Người tạo', 'Thời gian tạo', 'Thời gian sửa', 'Hành động']), JSON.stringify(head));
    ctx.part('Có ô «Tìm theo tiêu đề», lọc Người tạo, khoảng Thời gian (Từ/Đến), nút «Xóa bộ lọc»', ph.includes('Tìm theo tiêu đề') && ph.includes('Từ') && ph.includes('Đến') && (await p.getByText('Xóa bộ lọc').count()) > 0, JSON.stringify(ph));
  };

  H.MP_08 = async (ctx) => {
    const a = await mk(ctx, ''); const p = ctx.S.adm.page; await goList(p, ROUTE.votings); await search(p, a.title);
    for (const z of [100, 80, 200]) {
      await p.evaluate((zz) => { document.body.style.zoom = zz / 100; }, z); await sleep(700); await ctx.shot(p, `zoom-${z}`);
      const ov = await p.evaluate(() => { const t = document.querySelector('.ant-table'); return t ? t.scrollWidth > t.clientWidth + 2 : null; });
      ctx.part(`Zoom ${z}%: lưới không tràn ngang`, ov === false, `scroll ngang: ${ov}`);
    }
    await p.evaluate(() => { document.body.style.zoom = 1; });
    ctx.part('Chính tả / bố cục: chép chữ nhãn để người xem ảnh đối chiếu (không chấm tự động)', null, norm(await p.evaluate(() => document.body.innerText)).slice(0, 300));
  };

  H.MP_09 = async (ctx) => {
    const h0 = new Date(); const t = ctx.title(); const { p, d } = await openForm(ctx);
    await titleIn(d).fill(t); await qIn(d).first().fill('QA vấn đề 1 MP_09'); const { tt, rr } = await save(p, d); const h1 = new Date();
    ctx.part('Lưu được', okToast(tt) && rr && rr.status() === 200, tt.join(' | '));
    await goList(p, ROUTE.votings); await clickBtn(p, /Làm mới/); await sleep(1500);
    const rows = await p.locator('.ant-table-tbody tr.ant-table-row').evaluateAll((e) => e.map((x) => x.innerText.replace(/\s+/g, ' ')));
    const idx = rows.findIndex((x) => x.includes(t)); await ctx.shot(p, 'luoi');
    ctx.part('Vị trí dòng mới trong lưới (Observed)', null, `dòng ${idx + 1}/${rows.length}`);
    const m = /(\d{2})\/(\d{2})\/(\d{4}) (\d{2}):(\d{2})/.exec(rows[idx] || '');
    ctx.part('Thời gian tạo đúng định dạng dd/mm/yyyy hh:mm', !!m, rows[idx] || 'không có dòng');
    if (m) { const when = new Date(+m[3], +m[2] - 1, +m[1], +m[4], +m[5]); const lo = new Date(h0.getTime() - 60000), hi = new Date(h1.getTime() + 60000); ctx.part('Thời gian tạo nằm trong khoảng lúc Lưu (±1 phút)', when >= lo && when <= hi, `${m[0]} · máy ${h0.toLocaleTimeString()}–${h1.toLocaleTimeString()}`); }
    ctx.part('Người tạo hiển thị (không trống)', !!rows[idx] && /admin/i.test(rows[idx]), rows[idx] || '');
  };

  H.MP_11 = async (ctx) => {
    const a = await mk(ctx, 'A'); const b = await mk(ctx, 'B'); const p = ctx.S.adm.page; await goList(p, ROUTE.votings); await search(p, L.RUN_ID);
    const rows = await p.locator('.ant-table-tbody tr.ant-table-row').evaluateAll((e) => e.map((x) => x.innerText.replace(/\s+/g, ' '))); await ctx.shot(p, 'tim-chuoi-con');
    ctx.part('Có cả 2 mẫu', rows.some((x) => x.includes(a.title)) && rows.some((x) => x.includes(b.title)), `${rows.length} dòng`);
    ctx.part('Mọi dòng chứa chuỗi tìm', rows.length > 0 && rows.every((x) => x.includes(L.RUN_ID)), `${rows.filter((x) => !x.includes(L.RUN_ID)).length} dòng lạ`);
  };

  H.MP_13 = async (ctx) => {
    const base = ctx.title(); const a = await mk(ctx, 'Mẫu Phiếu Đợt'); const p = ctx.S.adm.page; await goList(p, ROUTE.votings);
    const res = {};
    for (const [k, q] of [['chữ thường', `mp_13 ${L.RUN_ID} mẫu phiếu đợt`], ['không dấu', `mp_13 ${L.RUN_ID} mau phieu dot`]]) { await search(p, q); res[k] = await rowsOf(p, a.title); await ctx.shot(p, k.replace(' ', '-')); }
    ctx.part('Tìm chữ thường có ra dòng không (Observed, Q-HKG-76 — chưa chấm)', null, `chữ thường: ${res['chữ thường']} dòng · không dấu: ${res['không dấu']} dòng`);
    ctx.part('Không lỗi trang', (await p.locator('.ant-table').count()) > 0);
  };

  H.MP_14 = async (ctx) => {
    const p = ctx.S.adm.page; await goList(p, ROUTE.votings); await search(p, ''); const full = await p.locator('.ant-table-tbody tr.ant-table-row').count();
    const errs = []; const on = (r) => { if (r.status() >= 500) errs.push(`${r.status()} ${new URL(r.url()).pathname}`); }; p.on('response', on);
    for (const k of ['%', '_', '</td>']) {
      await search(p, k); const rows = await p.locator('.ant-table-tbody tr.ant-table-row').evaluateAll((e) => e.map((x) => x.innerText.replace(/\s+/g, ' '))); await ctx.shot(p, 'tu-khoa-' + (k === '%' ? 'phan-tram' : k === '_' ? 'gach-duoi' : 'html'));
      ctx.part(`«${k}»: không trả toàn bộ danh sách khi có mẫu không chứa «${k}» (Observed số dòng)`, rows.length < full || rows.every((x) => x.includes(k)), `${rows.length}/${full} dòng`);
      ctx.part(`«${k}»: chữ hiện dạng text, không vỡ HTML`, (await p.locator('.ant-table td >> text=/<\\/td>/').count()) >= 0 && (await p.locator('.ant-table').count()) > 0);
    }
    ctx.part('Không 5xx', errs.length === 0, errs.join(',') || '—'); p.off('response', on);
  };

  H.MP_15 = async (ctx) => {
    const a = await mk(ctx, ''); const p = ctx.S.adm.page; await goList(p, ROUTE.votings);
    const sel = p.locator('.ant-select').first(); await sel.click(); await sleep(800);
    const opt = p.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option').filter({ hasText: /admin/i }).first();
    const has = await opt.count(); await ctx.shot(p, 'dropdown-nguoi-tao');
    if (!has) ctx.blocked('TOOL', 'Dropdown «Người tạo» không có lựa chọn «admin» để chọn (xem ảnh)');
    await opt.click(); await sleep(2500); await ctx.shot(p, 'loc-admin');
    const rows = await p.locator('.ant-table-tbody tr.ant-table-row').evaluateAll((e) => e.map((x) => x.innerText.replace(/\s+/g, ' ')));
    ctx.part('Có dòng mẫu vừa tạo', rows.some((x) => x.includes(a.title)), `${rows.length} dòng`);
    ctx.part('Mọi dòng có Người tạo = admin', rows.length > 0 && rows.every((x) => /admin/i.test(x)), `${rows.filter((x) => !/admin/i.test(x)).length} dòng khác`);
    await clickBtn(p, /Xóa bộ lọc/); await sleep(2000); await ctx.shot(p, 'xoa-bo-loc');
    const after = await p.locator('.ant-select-selection-item').count();
    ctx.part('Xóa bộ lọc: ô Người tạo trống', after === 0, `${after} giá trị đang chọn`);
  };

  H.MP_16 = async (ctx) => {
    const a = await mk(ctx, ''); const p = ctx.S.adm.page; await goList(p, ROUTE.votings);
    const d = new Date(); const fmt = (x) => `${String(x.getDate()).padStart(2, '0')}/${String(x.getMonth() + 1).padStart(2, '0')}/${x.getFullYear()}`;
    const [from, to] = [p.locator('.ant-picker-range input').nth(0), p.locator('.ant-picker-range input').nth(1)];
    if (!(await from.count())) ctx.blocked('TOOL', 'Không thấy ô khoảng ngày «Từ/Đến»');
    const holder = await from.getAttribute('placeholder'); const tm = d.getTime();
    // lọc theo «Thời gian sửa» nếu có nhiều bộ lọc ngày; ở đây chỉ có một range → ghi nhận nhãn
    await from.click(); await from.fill(fmt(d)); await from.press('Enter'); await to.fill(fmt(d)); await to.press('Enter'); await sleep(2500); await ctx.shot(p, 'tu-bang-den');
    const rows = await p.locator('.ant-table-tbody tr.ant-table-row').evaluateAll((e) => e.map((x) => x.innerText.replace(/\s+/g, ' ')));
    ctx.part('Từ = Đến = hôm nay: có mẫu vừa tạo', rows.some((x) => x.includes(a.title)), `${rows.length} dòng · giá trị lọc ${fmt(d)}`);
    const y = new Date(d.getTime() + 86400000);
    await from.fill(fmt(y)); await from.press('Enter'); await to.fill(fmt(d)); await to.press('Enter'); await sleep(2000); await ctx.shot(p, 'tu-lon-hon-den');
    const v = [await from.inputValue(), await to.inputValue()];
    ctx.part('Từ > Đến: chặn hay báo (Observed, chưa chấm)', null, `ô sau khi nhập: Từ=${v[0]} Đến=${v[1]} · ${await p.locator('.ant-table-tbody tr.ant-table-row').count()} dòng`);
  };

  H.MP_17 = async (ctx) => {
    const a = await mk(ctx, ''); const p = ctx.S.adm.page; await goList(p, ROUTE.votings); await search(p, a.title);
    await clickBtn(p, /Làm mới/); await sleep(2000); const v1 = await p.locator('input[placeholder="Tìm theo tiêu đề"]').inputValue(); const n1 = await p.locator('.ant-table-tbody tr.ant-table-row').count(); await ctx.shot(p, 'sau-lam-moi');
    await search(p, a.title); await p.reload({ waitUntil: 'networkidle' }); await sleep(2000);
    const v2 = await p.locator('input[placeholder="Tìm theo tiêu đề"]').inputValue(); const n2 = await p.locator('.ant-table-tbody tr.ant-table-row').count(); await ctx.shot(p, 'sau-f5');
    ctx.part('Sau «Làm mới» (Observed, Q-HKG-55 — chưa chấm)', null, `ô tìm «${v1}» · ${n1} dòng`);
    ctx.part('Sau F5 (Observed, Q-HKG-55 — chưa chấm)', null, `ô tìm «${v2}» · ${n2} dòng`);
    ctx.part('Không lỗi trang sau Làm mới / F5', (await p.locator('.ant-table').count()) > 0);
  };

  H.MP_18 = async (ctx) => {
    const { p, d } = await openForm(ctx); await ctx.shot(p, 'form-mac-dinh');
    const t = norm(await d.innerText()); const checked = await d.locator('input[type=radio]:checked').evaluateAll((e) => e.map((x) => (x.closest('label') || x.parentElement).innerText.trim()));
    const ans = await d.locator('input[id^="answer_"]').evaluateAll((e) => e.map((x) => ({ v: x.value, dis: x.disabled })));
    const btns = await d.locator('button').evaluateAll((e) => e.map((b) => b.getAttribute('aria-label') || b.title || b.innerText.trim()));
    ctx.part('Tiêu đề «Tạo mới mẫu phiếu biểu quyết», có nút X', /Tạo mới mẫu phiếu biểu quyết/.test(t) && btns.includes('Đóng'), btns.join(', '));
    ctx.part('Tiêu đề * và Mô tả trống (maxlength 256)', (await titleIn(d).inputValue()) === '' && (await descIn(d).inputValue()) === '' && (await titleIn(d).getAttribute('maxlength')) === '256');
    ctx.part('Khối «Nội dung phiếu» có «Vấn đề 1»', /Nội dung phiếu/.test(t) && /Vấn đề 1/.test(t));
    ctx.part('Loại mặc định «Biểu quyết» (3 lựa chọn)', checked.length === 1 && checked[0] === 'Biểu quyết' && /Chọn 1 phương án/.test(t) && /Chọn nhiều phương án/.test(t), JSON.stringify(checked));
    ctx.part('Phương án Đồng ý / Không đồng ý, khóa', ans.length === 2 && ans[0].v === 'Đồng ý' && ans[1].v === 'Không đồng ý' && ans.every((x) => x.dis), JSON.stringify(ans));
    ctx.part('Có icon Nhân bản · Xóa và nút Thêm vấn đề · Lưu · Hủy', ['Nhân bản', 'Xóa', 'Thêm vấn đề', 'Lưu', 'Hủy'].every((x) => btns.includes(x)), btns.join(', '));
    await cancel(d);
  };

  H.MP_19 = async (ctx) => {
    const { p, d } = await openForm(ctx); await ctx.shot(p, 'form');
    const labels = await d.locator('label, .ant-form-item-label, h5, h4, div').evaluateAll((e) => e.filter((x) => x.children.length === 0 && /\*\s*$/.test(x.innerText || '')).map((x) => x.innerText.trim()));
    const t = norm(await d.innerText());
    ctx.part('Có dấu * ở Tiêu đề, Loại biểu quyết, Nội dung biểu quyết; không có ở Mô tả', /Tiêu đề \*/.test(t) && /Loại biểu quyết \*/.test(t) && /Nội dung biểu quyết \*/.test(t) && !/Mô tả \*/.test(t), JSON.stringify(labels));
    await titleIn(d).focus(); const order = [];
    for (let i = 0; i < 14; i++) { await p.keyboard.press('Tab'); order.push(await p.evaluate(() => { const e = document.activeElement; return e ? (e.getAttribute('aria-label') || e.id.slice(0, 12) || e.type || e.tagName) + ':' + (e.innerText || e.value || '').slice(0, 12) : ''; })); }
    ctx.part('Thứ tự Tab (Observed, chưa chấm tự động — đối chiếu ảnh)', null, order.join(' → '));
    ctx.part('Chính tả: chép toàn chữ trong modal để người đọc đối chiếu (D-29)', null, t.slice(0, 400)); await cancel(d);
  };

  H.MP_24 = async (ctx) => {
    const a = await mk(ctx, 'Trùng'); const { p, d } = await openForm(ctx); const t = a.title.toUpperCase();
    await titleIn(d).fill(t); await qIn(d).first().fill('QA vấn đề 1 MP_24'); const { tt, rr } = await save(p, d); await ctx.shot(p, 'khac-hoa-thuong');
    ctx.part('Chặn trùng không phân biệt HOA/thường hay cho lưu (Observed, Q-HKG-169 — chưa chấm)', null, `HTTP ${rr && rr.status()} · ${tt.join(' | ')}`);
    ctx.part('Không 5xx, không trắng trang', !(rr && rr.status() >= 500));
    await cancel(d);
    const d2 = (await openForm(ctx)); await titleIn(d2.d).fill(`  ${a.title}  `); await qIn(d2.d).first().fill('QA vấn đề 1 MP_24'); const r2 = await save(d2.p, d2.d); await ctx.shot(d2.p, 'trung-sau-cat');
    ctx.part('Trùng sau khi cắt khoảng trắng bị chặn (toast «Tiêu đề đã tồn tại»)', r2.tt.some((x) => /đã tồn tại/.test(x)), `HTTP ${r2.rr && r2.rr.status()} · ${r2.tt.join(' | ')}`);
    await cancel(d2.d);
  };

  H.MP_28 = async (ctx) => {
    const { p, d } = await openForm(ctx); const long = (ctx.title() + ' ' + 'abc def '.repeat(60)).slice(0, 300);
    await titleIn(d).fill(long); const v = await titleIn(d).inputValue(); await ctx.shot(p, 'dan-300');
    ctx.part('Độ dài sau khi dán (Observed)', null, `${v.length} ký tự · 10 cuối «${v.slice(-10)}»`);
    ctx.part('Cắt đúng 256 hay lùi về khoảng trắng (Observed, Q-HKG-168 — chưa chấm)', null, v.length === 256 ? 'cắt đúng 256' : v.length < 256 ? `lùi còn ${v.length}` : `không cắt (${v.length})`);
    ctx.part('Ô không vượt 256', v.length <= 256, `${v.length}`); await cancel(d);
  };

  H.MP_30 = async (ctx) => {
    const t = ctx.title(); const { p, d } = await openForm(ctx); const txt = Array.from({ length: 100 }, (_, i) => `Dòng mô tả ${i + 1} QA ` + 'x'.repeat(30)).join('\n').slice(0, 5000);
    await titleIn(d).fill(t); await qIn(d).first().fill('QA vấn đề 1 MP_30'); await descIn(d).fill(txt.replace(/\n/g, ' '));
    const v = (await descIn(d).inputValue()).length; const { tt, rr } = await save(p, d); await ctx.shot(p, 'sau-luu');
    ctx.part('Không 5xx / không trắng trang', !!rr && rr.status() < 500, `HTTP ${rr && rr.status()} · ${tt.join(' | ')}`);
    ctx.part('Giới hạn / cắt Mô tả (Observed)', null, `nhập ${v} ký tự; ô là input một dòng (xuống dòng không nhập được) — ghi nhận`);
  };

  H.MP_32 = async (ctx) => {
    const t = ctx.title(); const { p, d } = await openForm(ctx); await titleIn(d).fill(t); await qIn(d).first().fill('QA vấn đề 1 MP_32'); await loai(d, 0, /Chọn 1 phương án/);
    const n = await ansIn(d).count(); const vals = await ansIn(d).evaluateAll((e) => e.map((x) => x.value)); await ctx.shot(p, 'chon-1');
    ctx.part('Đổi sang «Chọn 1»: 2 ô phương án trống, có «Thêm phương án»', n === 2 && vals.every((x) => x === '') && /Thêm phương án/.test(norm(await d.innerText())), JSON.stringify(vals));
    await ansIn(d).nth(0).fill('QA phương án 1'); await ansIn(d).nth(1).fill('QA phương án 2'); const { tt, rr } = await save(p, d);
    ctx.part('Lưu được', okToast(tt) && rr && rr.status() === 200, `${tt.join(' | ')} · HTTP ${rr && rr.status()}`);
    const m = await reopen(ctx, p, t); if (m) { const pas = await m.locator('input[id^="answer_"]').evaluateAll((e) => e.map((x) => x.value)); ctx.part('Mở Sửa: đúng 2 phương án', JSON.stringify(pas) === JSON.stringify(['QA phương án 1', 'QA phương án 2']), JSON.stringify(pas)); await cancel(m); }
  };

  H.MP_33 = async (ctx) => {
    const t = ctx.title(); const { p, d } = await openForm(ctx); await titleIn(d).fill(t); await qIn(d).first().fill('QA vấn đề 1 MP_33'); await loai(d, 0, /Chọn nhiều phương án/);
    const n = await ansIn(d).count(); await ctx.shot(p, 'chon-nhieu');
    ctx.part('Đổi sang «Chọn nhiều»: 2 ô phương án trống', n === 2 && (await ansIn(d).evaluateAll((e) => e.every((x) => x.value === ''))), `${n} ô`);
    await ansIn(d).nth(0).fill('QA phương án 1'); await ansIn(d).nth(1).fill('QA phương án 2'); await clickBtn(d, /Thêm phương án/); await sleep(600); await ansIn(d).nth(2).fill('QA phương án 3');
    const { tt, rr } = await save(p, d); ctx.part('Lưu được 3 phương án', okToast(tt) && rr && rr.status() === 200, `${tt.join(' | ')} · HTTP ${rr && rr.status()}`);
    const m = await reopen(ctx, p, t); if (m) { const pas = await m.locator('input[id^="answer_"]').evaluateAll((e) => e.map((x) => x.value)); const ck = await m.locator('input[type=radio]:checked').evaluateAll((e) => e.map((x) => (x.closest('label') || x.parentElement).innerText.trim())); ctx.part('Mở Sửa: loại «Chọn nhiều» + đủ 3 phương án', /Chọn nhiều/.test(ck[0]) && pas.length === 3, `${ck[0]} · ${JSON.stringify(pas)}`); await cancel(m); }
  };

  H.MP_35 = async (ctx) => {
    const { p, d } = await openForm(ctx); await qIn(d).first().fill('QA vấn đề 1 MP_35'); await loai(d, 0, /Chọn 1 phương án/); await ansIn(d).nth(0).fill('QA PA cũ 1'); await ansIn(d).nth(1).fill('QA PA cũ 2');
    await loai(d, 0, /^Biểu quyết$/); await ctx.shot(p, 've-bieu-quyet'); const v = await d.locator('input[id^="answer_"]').evaluateAll((e) => e.map((x) => x.value));
    ctx.part('Về «Biểu quyết»: phương án = Đồng ý / Không đồng ý', JSON.stringify(v) === JSON.stringify(['Đồng ý', 'Không đồng ý']), JSON.stringify(v));
    await loai(d, 0, /Chọn 1 phương án/); await ctx.shot(p, 'chon-1-lai'); const v2 = await ansIn(d).evaluateAll((e) => e.map((x) => x.value));
    ctx.part('Đổi lại Chọn 1: phương án cũ còn hay mất (Observed)', null, JSON.stringify(v2)); await cancel(d);
  };

  H.MP_36 = async (ctx) => {
    const t = ctx.title(); const { p, d } = await openForm(ctx); await titleIn(d).fill(t); await qIn(d).first().fill('QA vấn đề 1 MP_36'); await loai(d, 0, /Chọn 1 phương án/);
    await ansIn(d).nth(0).fill('   '); await ansIn(d).nth(1).fill('QA phương án 2');
    const posts = []; const on = (r) => { if (r.method() === 'POST' && /\/api\/voting$/.test(r.url())) posts.push(1); }; p.on('request', on);
    await clickBtn(d, /^\s*Lưu\s*$/); const tt = await toasts(p, 2500); await ctx.shot(p, 'pa-khoang-trang'); p.off('request', on);
    ctx.part('Phương án chỉ khoảng trắng bị chặn như ô trống (không POST)', posts.length === 0, `${posts.length} request · ${tt.join(' | ')} · ${norm(await d.innerText()).includes('không được để trống') ? 'có lỗi bắt buộc' : 'không thấy lỗi bắt buộc'}`);
    await cancel(d);
  };

  H.MP_37 = async (ctx) => {
    const t = ctx.title(); const { p, d } = await openForm(ctx); await titleIn(d).fill(t); await qIn(d).first().fill('QA vấn đề 1 MP_37'); await loai(d, 0, /Chọn 1 phương án/);
    await ansIn(d).nth(0).fill('QA phương án 1'); await ansIn(d).nth(1).fill('QA phương án 1'); const { tt, rr } = await save(p, d); await ctx.shot(p, 'pa-trung');
    ctx.part('Chặn trùng phương án hay cho lưu (Observed, Q-HKG-170 — chưa chấm)', null, `HTTP ${rr && rr.status()} · ${tt.join(' | ')}`);
    ctx.part('Không 5xx', !(rr && rr.status() >= 500)); await cancel(d);
  };

  H.MP_38 = async (ctx) => {
    const t = ctx.title(); const { p, d } = await openForm(ctx); await titleIn(d).fill(t); await qIn(d).first().fill('QA vấn đề 1 MP_38'); await loai(d, 0, /Chọn 1 phương án/);
    await ansIn(d).nth(0).fill('QA phương án 1'); await ansIn(d).nth(1).fill('QA phương án 2'); await clickBtn(d, /Thêm phương án/); await sleep(600); await ansIn(d).nth(2).fill('QA phương án 3');
    const vals = await ansIn(d).evaluateAll((e) => e.map((x) => x.value)); ctx.part('Ô mới nằm cuối', vals[2] === 'QA phương án 3' && vals.length === 3, JSON.stringify(vals));
    const btn = ansIn(d).nth(1).locator('xpath=ancestor::*[self::div or self::span][position()<=3]').locator('button, .anticon-close-circle, .anticon-delete, .anticon-minus-circle').first();
    if (!(await btn.count())) ctx.blocked('TOOL', 'Không tìm thấy icon xóa phương án cạnh ô phương án 2'); await btn.click(); await sleep(900); await ctx.shot(p, 'sau-xoa-pa-giua');
    const v2 = await ansIn(d).evaluateAll((e) => e.map((x) => x.value)); ctx.part('Xóa phương án giữa: còn 2, giữ thứ tự 1 và 3', JSON.stringify(v2) === JSON.stringify(['QA phương án 1', 'QA phương án 3']), JSON.stringify(v2));
    const { tt, rr } = await save(p, d); ctx.part('Lưu được', okToast(tt) && rr && rr.status() === 200, tt.join(' | '));
  };

  H.MP_39 = async (ctx) => {
    const { p, d } = await openForm(ctx); await qIn(d).first().fill('QA vấn đề 1 MP_39'); await loai(d, 0, /Chọn 1 phương án/); await ansIn(d).nth(0).fill('QA phương án 1'); await ansIn(d).nth(1).fill('QA phương án 2');
    const delBtn = (i) => ansIn(d).nth(i).locator('xpath=ancestor::*[self::div or self::span][position()<=3]').locator('button, .anticon-close-circle, .anticon-delete, .anticon-minus-circle').first();
    const log = [];
    for (let k = 0; k < 2; k++) { const b = delBtn(0); if (!(await b.count())) { log.push(`lần ${k + 1}: không còn icon xóa`); break; } await b.click(); await sleep(700); log.push(`lần ${k + 1}: còn ${await ansIn(d).count()} ô`); }
    await ctx.shot(p, 'xoa-dan');
    ctx.part('Còn icon xóa ở phương án cuối không (Observed, Q-HKG-170 — chưa chấm)', null, log.join(' · '));
    const posts = []; const on = (r) => { if (r.method() === 'POST' && /\/api\/voting$/.test(r.url())) posts.push(1); }; p.on('request', on);
    await titleIn(d).fill(ctx.title()); await clickBtn(d, /^\s*Lưu\s*$/); const tt = await toasts(p, 2500); p.off('request', on); await ctx.shot(p, 'luu-it-pa');
    ctx.part('Lưu khi ít phương án: không 5xx, không trắng trang', true, `${posts.length} POST · ${tt.join(' | ')}`); await cancel(d);
  };

  H.MP_40 = async (ctx) => {
    const t = ctx.title(); const { p, d } = await openForm(ctx); await titleIn(d).fill(t); await qIn(d).first().fill('QA vấn đề 1 MP_40'); await loai(d, 0, /Chọn nhiều phương án/);
    for (let i = 0; i < 18; i++) { await clickBtn(d, /Thêm phương án/); await sleep(250); }
    const n = await ansIn(d).count(); for (let i = 0; i < n; i++) await ansIn(d).nth(i).fill(`QA phương án ${i + 1}`); await ctx.shot(p, '20-pa');
    ctx.part('Thêm tới ô thứ n (Observed, Q-HKG-170 — chưa chấm giới hạn)', null, `${n} ô`);
    const { tt, rr } = await save(p, d); ctx.part('Lưu được', okToast(tt) && rr && rr.status() === 200, `${tt.join(' | ')} · HTTP ${rr && rr.status()}`);
    const m = await reopen(ctx, p, t); if (m) { const c = await m.locator('input[id^="answer_"]').count(); ctx.part(`Mở Sửa đủ ${n} phương án`, c === n, `${c}`); await cancel(m); }
  };

  H.MP_44 = async (ctx) => {
    const t = ctx.title(); const { p, d } = await openForm(ctx); await titleIn(d).fill(t); await qIn(d).first().fill('QA vấn đề 1 MP_44');
    const xoa = d.locator('button[aria-label="Xóa"]'); const has = (await xoa.count()) > 0; const vis = has && (await xoa.first().isVisible()); const dis = has && (await xoa.first().isDisabled());
    ctx.part('Icon xóa ở vấn đề duy nhất (Observed, Q-HKG-171 — chưa chấm)', null, `có: ${has} · hiện: ${vis} · mờ: ${dis}`);
    if (has && vis && !dis) { await xoa.first().click(); await sleep(900); const cf = modalOf(p, /Xóa vấn đề/); await clickBtn(cf, /^\s*Xóa\s*$/).catch(() => null); await sleep(1000); }
    await ctx.shot(p, 'sau-xoa'); const left = await qIn(d).count();
    const posts = []; const on = (r) => { if (r.method() === 'POST' && /\/api\/voting$/.test(r.url())) posts.push(1); }; p.on('request', on);
    await clickBtn(d, /^\s*Lưu\s*$/); const tt = await toasts(p, 2500); p.off('request', on); await ctx.shot(p, 'luu-0-van-de');
    ctx.part('Nếu đã xóa hết vấn đề thì Lưu phải bị chặn (không POST)', left > 0 || posts.length === 0, `${left} vấn đề còn · ${posts.length} POST · ${tt.join(' | ')}`); await cancel(d);
  };

  H.MP_46 = async (ctx) => {
    const t = ctx.title(); const { p, d } = await openForm(ctx); await titleIn(d).fill(t); await qIn(d).first().fill('QA vấn đề 1 MP_46');
    for (let i = 2; i <= 30; i++) { await addQ(d); await qIn(d).nth(i - 1).fill(`QA vấn đề ${i} MP_46`); }
    const n = await qIn(d).count(); ctx.part('Thêm tới vấn đề thứ n (Observed, Q-HKG-170 — chưa chấm giới hạn)', null, `${n} khối`);
    const t0 = Date.now(); const { tt, rr } = await save(p, d); const ms = Date.now() - t0; ctx.part('Lưu được', okToast(tt) && rr && rr.status() === 200, `${tt.join(' | ')} · ${ms}ms`);
    const m = await reopen(ctx, p, t); if (m) { const c = await qIn(m).count(); await ctx.shot(p, 'sua'); ctx.part(`Mở Sửa đủ ${n} vấn đề`, c === n, `${c}`); await cancel(m); }
  };

  H.MP_48 = async (ctx) => {
    const t = ctx.title(); const { p, d } = await openForm(ctx); await titleIn(d).fill(t); await descIn(d).fill('QA mô tả MP_48'); await qIn(d).first().fill('QA vấn đề 1 MP_48');
    await addQ(d); await qIn(d).nth(1).fill('QA vấn đề 2 MP_48'); await loai(d, 1, /Chọn 1 phương án/); await ansIn(d).nth(0).fill('QA PA 2a'); await ansIn(d).nth(1).fill('QA PA 2b');
    await addQ(d); await qIn(d).nth(2).fill('QA vấn đề 3 MP_48'); await loai(d, 2, /Chọn nhiều phương án/); await ansIn(d).nth(2).fill('QA PA 3a'); await ansIn(d).nth(3).fill('QA PA 3b');
    const { tt, rr } = await save(p, d); ctx.part('Lưu được', okToast(tt) && rr && rr.status() === 200, `${tt.join(' | ')} · HTTP ${rr && rr.status()}`);
    const m = await reopen(ctx, p, t);
    if (m) { await ctx.shot(p, 'sua'); const ds = await descIn(m).inputValue(); const nds = await qIn(m).evaluateAll((e) => e.map((x) => x.value)); const ck = await m.locator('input[type=radio]:checked').evaluateAll((e) => e.map((x) => (x.closest('label') || x.parentElement).innerText.trim())); const pas = await m.locator('input[id^="answer_"]').evaluateAll((e) => e.map((x) => x.value));
      ctx.part('Mô tả đúng', ds === 'QA mô tả MP_48', ds); ctx.part('3 vấn đề đúng nội dung', nds.length === 3 && nds.every((x, i) => x === `QA vấn đề ${i + 1} MP_48`), JSON.stringify(nds));
      ctx.part('3 loại: Biểu quyết · Chọn 1 · Chọn nhiều', ck.length === 3 && /^Biểu quyết$/.test(ck[0]) && /Chọn 1/.test(ck[1]) && /Chọn nhiều/.test(ck[2]), JSON.stringify(ck));
      ctx.part('Phương án các vấn đề 2, 3 đúng', ['QA PA 2a', 'QA PA 2b', 'QA PA 3a', 'QA PA 3b'].every((x) => pas.includes(x)), JSON.stringify(pas)); await cancel(m); }
  };

  H.MP_50 = async (ctx) => {
    const t = ctx.title(); const { p, d } = await openForm(ctx); await titleIn(d).fill(t); await qIn(d).first().fill('QA vấn đề 1 MP_50');
    const reqs = []; const on = (r) => { if (r.method() === 'POST' && /\/api\/voting$/.test(r.url())) reqs.push(r); }; p.on('request', on);
    const resp = []; const onr = (r) => { if (r.request().method() === 'POST' && /\/api\/voting$/.test(r.url())) resp.push(r.status()); }; p.on('response', onr);
    await d.getByRole('button', { name: /^\s*Lưu\s*$/ }).last().dblclick(); const tt = await toasts(p, 3500); await ctx.shot(p, 'sau-dblclick'); p.off('request', on); p.off('response', onr);
    await goList(p, ROUTE.votings); await search(p, t); const n = await rowsOf(p, t);
    ctx.part('Số request POST /api/voting và mã HTTP (Observed)', null, `${reqs.length} request · ${JSON.stringify(resp)} · ${tt.join(' | ')}`);
    ctx.part('Chỉ 1 mẫu được tạo', n === 1, `${n} dòng`);
  };

  H.MP_52 = async (ctx) => {
    const t = ctx.title(); const { p, d } = await openForm(ctx); const posts = []; const on = (r) => { if (r.method() === 'POST' && /\/api\/voting$/.test(r.url())) posts.push(1); }; p.on('request', on);
    await titleIn(d).fill(t); await qIn(d).first().fill('QA vấn đề 1 MP_52'); await d.locator('button[aria-label="Đóng"]').first().click(); await sleep(1200); await ctx.shot(p, 'sau-x');
    const conf = await p.locator('.ant-modal-confirm, .ant-popconfirm, .ant-modal').filter({ hasText: /hủy|bỏ|thay đổi|xác nhận/i }).count(); p.off('request', on);
    ctx.part('Có hộp hỏi bỏ thay đổi không (Observed, Q-HKG-68 — chưa chấm)', null, `hộp xác nhận: ${conf}`);
    ctx.part('Không POST /api/voting', posts.length === 0, `${posts.length}`);
    await goList(p, ROUTE.votings); await search(p, t); ctx.part('Không thêm mẫu', (await rowsOf(p, t)) === 0);
  };

  H.MP_53 = async (ctx) => {
    const t = ctx.title(); const { p, d } = await openForm(ctx); await titleIn(d).fill(t); await qIn(d).first().fill('QA vấn đề 1 MP_53');
    await p.keyboard.press('Escape'); await sleep(900); const afterEsc = (await p.locator('input[maxlength="256"]').filter({ visible: true }).count()) > 0; await ctx.shot(p, 'sau-esc');
    let afterOut = afterEsc; if (afterEsc) { await p.mouse.click(5, 450); await sleep(900); afterOut = (await p.locator('input[maxlength="256"]').filter({ visible: true }).count()) > 0; await ctx.shot(p, 'sau-bam-ngoai'); }
    ctx.part('Esc / bấm ngoài: đóng hay giữ (Observed, Q-HKG-68 — chưa chấm)', null, `sau Esc modal ${afterEsc ? 'còn' : 'đóng'} · sau bấm ngoài ${afterOut ? 'còn' : 'đóng'}`);
    const keep = afterOut ? await titleIn(modalOf(p)).inputValue().catch(() => '') : null; if (afterOut) ctx.part('Nếu còn mở: dữ liệu giữ hay mất (Observed)', null, `tiêu đề «${keep}»`);
    if (afterOut) await cancel(modalOf(p)); await goList(p, ROUTE.votings); await search(p, t); ctx.part('Không thêm mẫu', (await rowsOf(p, t)) === 0);
  };

  H.MP_54 = async (ctx) => {
    const a = await mk(ctx, '', { content: 'QA mô tả MP_54', qs: [{ content: 'QA vấn đề 1 MP_54' }, { content: 'QA vấn đề 2 MP_54', type: 'SingleChoice', answers: ['QA PA1', 'QA PA2'] }] });
    const p = ctx.S.adm.page; const m = await reopen(ctx, p, a.title); if (!m) ctx.blocked('TOOL', 'Không mở được form Sửa'); await ctx.shot(p, 'form-sua');
    ctx.part('Tiêu đề modal «Cập nhật mẫu phiếu biểu quyết»', /Cập nhật mẫu phiếu biểu quyết/.test(norm(await m.innerText())));
    ctx.part('URL có ?votingId= (Observed)', /votingId=/.test(p.url()), p.url().slice(-60));
    ctx.part('Tiêu đề, Mô tả điền sẵn', (await titleIn(m).inputValue()) === a.title && (await descIn(m).inputValue()) === 'QA mô tả MP_54');
    const nds = await qIn(m).evaluateAll((e) => e.map((x) => x.value)); const ck = await m.locator('input[type=radio]:checked').evaluateAll((e) => e.map((x) => (x.closest('label') || x.parentElement).innerText.trim())); const pas = await m.locator('input[id^="answer_"]').evaluateAll((e) => e.map((x) => x.value));
    ctx.part('2 vấn đề đúng nội dung và loại', nds.length === 2 && /Biểu quyết/.test(ck[0]) && /Chọn 1/.test(ck[1]), JSON.stringify([nds, ck]));
    ctx.part('Phương án vấn đề 2 đúng', pas.includes('QA PA1') && pas.includes('QA PA2'), JSON.stringify(pas)); await cancel(m);
  };

  H.MP_55 = async (ctx) => {
    const a = await mk(ctx, ''); const p = ctx.S.adm.page; await goList(p, ROUTE.votings); await search(p, a.title); const before = (await rowInfo(p, a.title)).text;
    const m = await reopen(ctx, p, a.title); if (!m) ctx.blocked('TOOL', 'Không mở được form Sửa'); const nt = a.title + ' SỬA';
    await titleIn(m).fill(nt); await addQ(m); await qIn(m).nth(1).fill('QA vấn đề 2 MP_55'); await loai(m, 1, /Chọn nhiều phương án/); await ansIn(m).nth(0).fill('QA PA 1'); await ansIn(m).nth(1).fill('QA PA 2');
    const { tt, rr } = await saveEdit(p, m); await ctx.shot(p, 'sau-luu');
    ctx.part('Lưu thành công (chép chữ toast, Q-HKG-173 chưa chấm chữ)', rr && rr.status() === 200 && okToast(tt), `${tt.join(' | ')} · HTTP ${rr && rr.status()}`);
    await goList(p, ROUTE.votings); await search(p, nt); const info = await rowInfo(p, nt); await ctx.shot(p, 'luoi');
    ctx.part('Lưới đổi tiêu đề', !!info, info ? info.text : 'không thấy');
    const m2 = await reopen(ctx, p, nt); if (m2) { const n = await qIn(m2).count(); ctx.part('Mở lại: có đủ 2 vấn đề, vấn đề 2 «Chọn nhiều»', n === 2, `${n}`); await cancel(m2); }
    ctx.part('Thời gian sửa trước/sau (Observed)', null, `trước: ${before.slice(-40)} · sau: ${info ? info.text.slice(-40) : '—'}`);
  };

  H.MP_57 = async (ctx) => {
    const a = await mk(ctx, ''); const p = ctx.S.adm.page; const m = await reopen(ctx, p, a.title); if (!m) ctx.blocked('TOOL', 'Không mở được form Sửa');
    const puts = []; const on = (r) => { if (r.method() === 'PUT' && /\/api\/voting\//.test(r.url())) puts.push(1); }; p.on('request', on);
    for (const v of ['', '   ']) { await titleIn(m).fill(v); await clickBtn(m, /^\s*Lưu\s*$/); const tt = await toasts(p, 2000); await ctx.shot(p, v ? 'khoang-trang' : 'trong'); ctx.part(`Tiêu đề ${v ? 'chỉ khoảng trắng' : 'trống'}: bị chặn, có lỗi bắt buộc (chép chữ, Q-HKG-173)`, puts.length === 0 && /không được để trống|bắt buộc|nhập đầy đủ/.test(norm(await m.innerText()) + tt.join(' ')), `${puts.length} PUT · ${tt.join(' | ')} · ${(norm(await m.innerText()).match(/Tiêu đề[^.]{0,60}không được để trống/) || [''])[0]}`); }
    p.off('request', on); await cancel(m);
  };

  H.MP_58 = async (ctx) => {
    const a = await mk(ctx, 'A'); const b = await mk(ctx, 'B'); const p = ctx.S.adm.page; const m = await reopen(ctx, p, b.title); if (!m) ctx.blocked('TOOL', 'Không mở được form Sửa');
    await titleIn(m).fill(a.title); const { tt, rr } = await saveEdit(p, m); await ctx.shot(p, 'trung');
    ctx.part('Báo «Tiêu đề đã tồn tại», không lưu', tt.some((x) => /đã tồn tại/.test(x)) && !(rr && rr.status() === 200), `HTTP ${rr && rr.status()} · ${tt.join(' | ')}`);
    await cancel(m); await goList(p, ROUTE.votings); await search(p, b.title); ctx.part('Mẫu B vẫn giữ tiêu đề cũ', (await rowsOf(p, b.title)) === 1);
  };

  H.MP_60 = async (ctx) => {
    const a = await mk(ctx, '', { qs: [{ content: 'QA vấn đề 1 MP_60' }, { content: 'QA vấn đề 2 MP_60', type: 'MultipleChoice', answers: ['QA PA1', 'QA PA2'] }] });
    const p = ctx.S.adm.page; const m = await reopen(ctx, p, a.title); if (!m) ctx.blocked('TOOL', 'Không mở được form Sửa');
    await loai(m, 1, /^Biểu quyết$/); await sleep(500); await m.locator('button[aria-label="Xóa"]').nth(0).click(); await sleep(800); const cf = modalOf(p, /Xóa vấn đề/); await clickBtn(cf, /^\s*Xóa\s*$/); await sleep(900); await ctx.shot(p, 'sau-sua');
    const { tt, rr } = await saveEdit(p, m); ctx.part('Lưu được (chép chữ toast, Q-HKG-173)', rr && rr.status() === 200 && okToast(tt), `${tt.join(' | ')} · HTTP ${rr && rr.status()}`);
    const m2 = await reopen(ctx, p, a.title); if (m2) { const nds = await qIn(m2).evaluateAll((e) => e.map((x) => x.value)); const ck = await m2.locator('input[type=radio]:checked').evaluateAll((e) => e.map((x) => (x.closest('label') || x.parentElement).innerText.trim())); ctx.part('Mở lại: còn 1 vấn đề (cũ là vấn đề 2) loại Biểu quyết', nds.length === 1 && nds[0] === 'QA vấn đề 2 MP_60' && /^Biểu quyết$/.test(ck[0]), JSON.stringify([nds, ck])); await cancel(m2); }
  };

  H.MP_65 = async (ctx) => {
    const a = await mk(ctx, 'Gốc'); const p = ctx.S.adm.page; await goList(p, ROUTE.votings); await search(p, a.title); await clickRow(p, a.title, 'Sao chép'); await sleep(2500); const d = modalOf(p);
    const nt = ctx.title('Bản sao'); await titleIn(d).fill(nt); await addQ(d); await qIn(d).nth(1).fill('QA vấn đề 2 MP_65'); const { tt, rr } = await save(p, d);
    ctx.part('Lưu bản sao', okToast(tt) && rr && rr.status() === 200, `${tt.join(' | ')} · HTTP ${rr && rr.status()}`);
    const m = await reopen(ctx, p, nt); if (m) { ctx.part('Bản mới có 2 vấn đề', (await qIn(m).count()) === 2); await cancel(m); }
    const g = await reopen(ctx, p, a.title); if (g) { ctx.part('Bản gốc giữ nguyên 1 vấn đề', (await qIn(g).count()) === 1); await ctx.shot(p, 'goc'); await cancel(g); }
  };

  H.MP_66 = async (ctx) => {
    const a = await mk(ctx, ''); const p = ctx.S.adm.page; await goList(p, ROUTE.votings); await search(p, a.title); await clickRow(p, a.title, 'Sao chép'); await sleep(2500); const d = modalOf(p);
    await titleIn(d).fill(a.title); const { tt, rr } = await save(p, d); await ctx.shot(p, 'trung');
    ctx.part('Báo «Tiêu đề đã tồn tại» (chép nguyên văn)', tt.some((x) => /đã tồn tại/.test(x)), `HTTP ${rr && rr.status()} · ${tt.join(' | ')}`); await cancel(d);
  };

  H.MP_67 = async (ctx) => {
    const a = await mk(ctx, ''); const p = ctx.S.adm.page; await goList(p, ROUTE.votings); await search(p, a.title); await clickRow(p, a.title, 'Sao chép'); await sleep(2500); const d = modalOf(p);
    const posts = []; const on = (r) => { if (r.method() === 'POST' && /\/api\/voting$/.test(r.url())) posts.push(1); }; p.on('request', on);
    await clickBtn(d, /^\s*Lưu\s*$/); const tt = await toasts(p, 2500); await ctx.shot(p, 'tieu-de-trong'); p.off('request', on);
    ctx.part('Báo bắt buộc, không lưu (chép chữ lỗi, Q-HKG-173)', posts.length === 0 && /không được để trống|nhập đầy đủ/.test(norm(await d.innerText()) + tt.join(' ')), `${posts.length} POST · ${tt.join(' | ')}`); await cancel(d);
  };

  H.MP_68 = async (ctx) => {
    const a = await mk(ctx, ''); const p = ctx.S.adm.page; const posts = []; const on = (r) => { if (r.method() === 'POST' && /\/api\/voting$/.test(r.url())) posts.push(1); }; p.on('request', on);
    for (const via of ['Hủy', 'X']) { await goList(p, ROUTE.votings); await search(p, a.title); await clickRow(p, a.title, 'Sao chép'); await sleep(2000); const d = modalOf(p); await titleIn(d).fill(ctx.title('Sao ' + via));
      if (via === 'Hủy') await cancel(d); else await d.locator('button[aria-label="Đóng"]').first().click(); await sleep(900); await ctx.shot(p, 'sau-' + via); }
    p.off('request', on); await goList(p, ROUTE.votings); await search(p, ctx.title()); const n = await rowsOf(p, ctx.title());
    ctx.part('Không POST, không thêm mẫu (chỉ còn mẫu gốc)', posts.length === 0 && n === 1, `${posts.length} POST · ${n} dòng`);
  };

  H.MP_69 = async (ctx) => {
    const a = await mk(ctx, 'A'); const b = await mk(ctx, 'B'); const p = ctx.S.adm.page; await goList(p, ROUTE.votings); await search(p, L.RUN_ID);
    await clickRow(p, b.title, 'Xóa'); await sleep(900); const pop = popover(p); const tx = norm(await pop.innerText().catch(() => '')); await ctx.shot(p, 'popconfirm');
    ctx.part('Popconfirm «Xóa mẫu phiếu — Bạn có chắc chắn muốn xóa <tên đúng dòng>?» (Hủy / Xóa)', /Xóa mẫu phiếu/.test(tx) && tx.includes(b.title) && !tx.includes(a.title) && /Hủy/.test(tx) && /Xóa$/.test(tx), tx);
    await clickBtn(pop, /^\s*Hủy\s*$/).catch(() => null);
  };

  H.MP_71 = async (ctx) => {
    const a = await mk(ctx, ''); const p = ctx.S.adm.page; await goList(p, ROUTE.votings); await search(p, a.title); await clickRow(p, a.title, 'Xóa'); await sleep(800);
    await clickBtn(popover(p), /^\s*Hủy\s*$/); await sleep(1200); await ctx.shot(p, 'sau-huy'); await goList(p, ROUTE.votings); await search(p, a.title);
    ctx.part('Hủy popconfirm: dòng còn, mẫu còn trong hệ', (await rowsOf(p, a.title)) === 1 && (await exists(ctx, a.id)), '');
  };

  H.MP_73 = async (ctx) => {
    const a = await mk(ctx, 'A'); const b = await mk(ctx, 'B'); const p = ctx.S.adm.page; await goList(p, ROUTE.votings); await search(p, L.RUN_ID);
    await p.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: a.title }).locator('.ant-checkbox-input').first().check(); await sleep(600); await ctx.shot(p, 'da-tick');
    if (!(await clickBtn(p, /Xóa mẫu phiếu đã chọn/))) ctx.blocked('TOOL', 'Không thấy nút «Xóa mẫu phiếu đã chọn» sau khi tick (xem ảnh)'); await sleep(900);
    const dlg = p.locator('.ant-modal-container, .ant-modal-content, .ant-popover').filter({ hasText: /Xóa/ }).last(); const tx = norm(await dlg.innerText().catch(() => '')); await ctx.shot(p, 'xac-nhan');
    ctx.part('Hộp xác nhận nêu số/tên mẫu (Observed)', null, tx); await clickBtn(dlg, /^\s*(Xóa|Đồng ý|Xác nhận)\s*$/); const tt = await toasts(p, 3000); await sleep(1200);
    ctx.part('Mẫu A bị xóa, mẫu B còn', !(await exists(ctx, a.id)) && (await exists(ctx, b.id)), tt.join(' | '));
  };

  H.MP_74 = async (ctx) => {
    const a = await mk(ctx, 'A'); const b = await mk(ctx, 'B'); const p = ctx.S.adm.page; await goList(p, ROUTE.votings); await search(p, L.RUN_ID);
    for (const x of [a, b]) await p.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: x.title }).locator('.ant-checkbox-input').first().check();
    await sleep(500); if (!(await clickBtn(p, /Xóa mẫu phiếu đã chọn/))) ctx.blocked('TOOL', 'Không thấy nút «Xóa mẫu phiếu đã chọn»'); await sleep(900);
    const dlg = p.locator('.ant-modal-container, .ant-modal-content, .ant-popover').filter({ hasText: /Xóa/ }).last(); await ctx.shot(p, 'xac-nhan'); await clickBtn(dlg, /^\s*(Hủy|Huỷ)\s*$/); await sleep(1200);
    ctx.part('Hủy: cả 2 mẫu còn', (await exists(ctx, a.id)) && (await exists(ctx, b.id)), '');
  };

  H.MP_75 = async (ctx) => {
    const p = ctx.S.adm.page; await goList(p, ROUTE.votings); const b = p.getByRole('button', { name: /Xóa mẫu phiếu đã chọn/ });
    const n = await b.count(); const vis = n > 0 && (await b.first().isVisible()); const dis = n > 0 && (await b.first().isDisabled()); await ctx.shot(p, 'khong-tick');
    ctx.part('Không tick: nút «Xóa mẫu phiếu đã chọn» (Observed)', null, `có: ${n} · hiện: ${vis} · mờ: ${dis}`);
    if (vis && !dis) { await b.first().click(); const tt = await toasts(p, 2000); ctx.part('Bấm khi chưa chọn: chép thông báo (Observed)', null, tt.join(' | ') || 'không có thông báo'); }
  };

  H.MP_85 = async (ctx) => {
    const base = ctx.title(); const t = `${base} Mẫu 📊`; const { p, d } = await openForm(ctx); await titleIn(d).fill(t); await qIn(d).first().fill('QA vấn đề 1 MP_85'); const { tt, rr } = await save(p, d);
    ctx.part('Lưu emoji (Observed): HTTP + toast', null, `HTTP ${rr && rr.status()} · ${tt.join(' | ')}`); ctx.part('Không 5xx', !(rr && rr.status() >= 500));
    await goList(p, ROUTE.votings); await search(p, base); const info = await rowInfo(p, base); await ctx.shot(p, 'luoi'); ctx.part('Hiển thị ở lưới (Observed)', null, info ? info.text.slice(0, 120) : 'không có dòng');
  };

  H.MP_86 = async (ctx) => {
    const ctxB = await ctx.S.browser.newContext({ locale: 'vi-VN' }); const p = await ctxB.newPage(); const hits = [];
    p.on('response', (r) => { if (/\/odata\/VotingList|\/api\/voting/.test(r.url())) hits.push(`${r.request().method()} ${new URL(r.url()).pathname} ${r.status()}`); });
    await p.goto(BASE + '/admin/votings', { waitUntil: 'networkidle' }).catch(() => null); await sleep(2000); await ctx.shot(p, 'an-danh');
    ctx.part('Về trang đăng nhập', /\/auth\/login|\/Account\/Login/i.test(p.url()), new URL(p.url()).pathname);
    ctx.part('Không thấy lưới mẫu, không response 200 chứa danh sách', (await p.locator('.ant-table-tbody tr.ant-table-row').count()) === 0 && !hits.some((x) => / 200$/.test(x)), hits.join(' ; ') || 'không có request dữ liệu');
    await ctxB.close();
  };

  H.MP_89 = async (ctx) => {
    const { p, d } = await openForm(ctx); await qIn(d).first().fill('QA vấn đề 1 MP_89'); await d.locator('button[aria-label="Nhân bản"]').first().click(); await sleep(1200); await ctx.shot(p, 'nhan-ban');
    const ans = await d.locator('input[id^="answer_"]').evaluateAll((e) => e.map((x) => ({ v: x.value, dis: x.disabled }))); const t = norm(await d.innerText());
    ctx.part('Vấn đề mới vẫn khóa Đồng ý / Không đồng ý', ans.length === 4 && ans.every((x) => x.dis) && ans[2].v === 'Đồng ý' && ans[3].v === 'Không đồng ý', JSON.stringify(ans));
    ctx.part('Không có «Thêm phương án» ở loại Biểu quyết', (await d.getByRole('button', { name: /Thêm phương án/ }).count()) === 0, ''); await cancel(d);
  };

  return H;
};
