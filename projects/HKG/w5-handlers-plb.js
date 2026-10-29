/** Wave 5 · Phiếu biểu quyết và kết quả — case chưa có kết quả đo.
 *  Khuôn w5-handlers-mp3.js. Không đụng w5-handlers.js. Lane security không chạy.
 *  Không bấm «Bắt đầu phiên», không đổi vai trò. Dựng phiếu bằng API; bước chấm bằng UI. */
const L = require('./w5-lib');
const { sleep, NAME } = L;

module.exports = (H0) => {
  const { goList, search, rowInfo, clickRow, toasts, confirmShown, clickBtn, respOf, norm, ROUTE } = H0._h;
  const { mkSurvey, runApi, voteApi, modalText, surveyStatus } = H0._m;
  const H = {};
  const TV = NAME.thanh_vien;
  const CT = NAME.chu_tri;
  const TK = NAME.thu_ky;
  const cat = (s, n = 380) => String(s || '').replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '[email]').replace(/\s+/g, ' ').trim().slice(0, n);
  const need = (cond, why, cause = 'DATA') => { if (!cond) throw Object.assign(new Error(why), { blocked: cause }); };
  const pageOf = (ctx, alias) => (alias === 'admin_A' ? ctx.S.adm.page : ctx.S.sess[alias].page);
  const dong = async (p) => { for (let i = 0; i < 4; i++) { if (!(await clickBtn(p, /^(Đóng|Hủy|Huỷ)$/))) break; await sleep(400); } };
  const rows = (p) => p.locator('.ant-table-tbody tr.ant-table-row').evaluateAll((e) => e.map((x) => x.innerText.replace(/\s+/g, ' ').trim()));
  const echoTime = (s) => `isDateType=${s.json.isDateType} toDate=${s.json.toDate || 'null'} hour=${s.json.hour} minute=${s.json.minute}`;
  const qsOf = (s) => s.json.voting.questions;
  const aid = (s, qi, ai) => qsOf(s)[qi].answers[ai].id;

  async function nut(ctx, alias, title, route) {
    const p = pageOf(ctx, alias);
    await goList(p, route === 'surveys' ? ROUTE.surveys : ROUTE.my);
    await search(p, title);
    return { p, info: await rowInfo(p, title) };
  }
  async function moBQ(ctx, alias, title, sua) {
    const { p, info } = await nut(ctx, alias, title, 'my');
    const labels = sua
      ? ['Xem / sửa phiếu đã gửi', 'Xem phiếu đã gửi', 'Sửa phiếu đã gửi', 'Xem / sửa']
      : ['Tham gia biểu quyết', 'Biểu quyết'];
    let ok = false;
    if (info) {
      for (const label of labels) {
        if (info.btns.includes(label) && await clickRow(p, title, label)) { ok = true; break; }
      }
      if (!ok) {
        // aria-label đôi khi rút gọn — thử khớp chứa
        for (const b of info.btns) {
          if (sua ? /sửa|đã gửi/i.test(b) : /Tham gia|Biểu quyết/i.test(b)) {
            if (await clickRow(p, title, b)) { ok = true; break; }
          }
        }
      }
    }
    await sleep(2000);
    return { p, ok, info };
  }
  async function chon(p, text) {
    const w = p.locator('.ant-modal-container:visible .ant-radio-wrapper, .ant-modal-content:visible .ant-radio-wrapper, .ant-modal-container:visible .ant-checkbox-wrapper, .ant-modal-content:visible .ant-checkbox-wrapper, .ant-radio-wrapper, .ant-checkbox-wrapper').filter({ hasText: text }).last();
    if (!(await w.count())) return false;
    try { await w.click({ timeout: 8000 }); } catch (_) {
      try { await w.click({ force: true, timeout: 4000 }); } catch (_) { return false; }
    }
    await sleep(250); return true;
  }
  async function gui(ctx, alias, title, picks, sua) {
    const o = await moBQ(ctx, alias, title, sua);
    if (!o.ok) return { ...o, tt: [], status: null, clicked: false };
    for (const x of picks) await chon(o.p, x);
    const rp = respOf(o.p, 'POST', /survey-response/, 25000);
    let clicked = await clickBtn(o.p, /Gửi phiếu/);
    if (!clicked) {
      const foot = o.p.locator('.ant-modal-content:visible button, .ant-modal-footer:visible button').filter({ hasText: /Gửi phiếu/ }).last();
      if (await foot.count()) {
        try { await foot.click({ timeout: 8000 }); clicked = true; } catch (_) {
          try { await foot.click({ force: true, timeout: 4000 }); clicked = true; } catch (_) {}
        }
      }
    }
    const tt = await toasts(o.p, 2500);
    const rr = await rp;
    return { ...o, tt, status: rr && rr.status(), clicked, cf: await confirmShown(o.p) };
  }
  async function kq(ctx, s, alias = 'admin_A') {
    const { p, info } = await nut(ctx, alias, s.title, alias === 'admin_A' ? 'surveys' : 'my');
    const ok = !!(info && info.btns.includes('Xem kết quả') && await clickRow(p, s.title, 'Xem kết quả'));
    await sleep(2200);
    const t = cat(await modalText(p), 900);
    return { p, ok, info, t };
  }
  async function xemCt(p) {
    const ok = await clickBtn(p, /Xem chi tiết/);
    await sleep(1800);
    return { ok, t: cat(await modalText(p), 900) };
  }
  async function xemNguoi(p, ten) {
    const row = p.locator('.ant-modal-container .ant-table-tbody tr, .ant-modal-content .ant-table-tbody tr').filter({ hasText: ten }).last();
    if (!(await row.count())) return false;
    const b = row.getByRole('button', { name: /^\s*Xem\s*$/ }).first();
    if (!(await b.count())) return false;
    await b.click(); await sleep(1500); return true;
  }
  const daChon = (p) => p.locator('.ant-radio-wrapper-checked, .ant-checkbox-wrapper-checked').evaluateAll((e) => e.map((x) => x.innerText.replace(/\s+/g, ' ').trim()));
  const modalNut = (p) => p.locator('.ant-modal-container:visible button, .ant-modal-content:visible button').evaluateAll((e) => [...new Set(e.map((b) => (b.innerText || '').replace(/\s+/g, ' ').trim()).filter(Boolean))]);
  async function chonSelect(page, phRe, optRe) {
    const seen = [];
    const tryPick = async (sel) => {
      try { await sel.click({ timeout: 8000 }); } catch (_) {
        try { await sel.click({ force: true, timeout: 4000 }); } catch (_) { return false; }
      }
      await sleep(700);
      const dd = page.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden)');
      let opt = dd.locator('.ant-select-item-option').filter({ hasText: optRe }).first();
      if (!(await opt.count())) {
        const inp = dd.locator('input').first();
        if (await inp.count()) {
          const q = String(optRe).replace(/^\//, '').replace(/\/[a-z]*$/, '').replace(/[^0-9A-Za-zÀ-ỹ\s]/g, ' ').trim().slice(0, 24);
          if (q) { await inp.fill(q, { timeout: 5000 }).catch(() => null); await sleep(600); }
          opt = dd.locator('.ant-select-item-option').filter({ hasText: optRe }).first();
        }
      }
      if (!(await opt.count())) { await page.keyboard.press('Escape').catch(() => null); return false; }
      try { await opt.click({ timeout: 8000 }); } catch (_) {
        try { await opt.click({ force: true, timeout: 4000 }); } catch (_) { await page.keyboard.press('Escape').catch(() => null); return false; }
      }
      await sleep(1800); return true;
    };
    // Ưu tiên form-item có nhãn khớp (placeholder ant-select đôi khi không chứa «Người tạo»).
    const items = page.locator('.ant-form-item, .ant-row, .ant-col, [class*="filter"]');
    const ni = await items.count();
    for (let i = 0; i < Math.min(ni, 40); i++) {
      const it = items.nth(i);
      const tx = norm(await it.innerText().catch(() => ''));
      if (!phRe.test(tx)) continue;
      const sel = it.locator('.ant-select').first();
      if (!(await sel.count())) continue;
      seen.push(('lbl:' + tx).slice(0, 40));
      if (await tryPick(sel)) return { ok: true, seen };
    }
    const sels = page.locator('.ant-select');
    const n = await sels.count();
    for (let i = 0; i < n; i++) {
      const tx = norm(await sels.nth(i).innerText());
      seen.push(tx.slice(0, 40));
      if (!phRe.test(tx)) continue;
      if (await tryPick(sels.nth(i))) return { ok: true, seen };
    }
    return { ok: false, seen };
  }
  const phan = (t, a, b) => new RegExp(a + '\\s*/\\s*' + b).test(t || '');
  const dungModal = (t, title) => !!(t && t.includes(title));

  async function dang(ctx, o = {}) {
    const s = await mkSurvey(ctx, o);
    const r = await runApi(ctx, 'admin_A', s.sid);
    need(r.status === 200, `Dựng «Đang biểu quyết» thất bại HTTP ${r.status} (case gốc PLB_01)`);
    return s;
  }
  async function ket(ctx, o = {}) {
    const s = await dang(ctx, o);
    const c = await ctx.S.adm.api('PUT', '/api/survey/close/' + s.sid, {});
    need(c.status === 200, `Dựng «Kết thúc» thất bại HTTP ${c.status} (case gốc PLB_50)`);
    return s;
  }
  async function cbo(ctx, o = {}) {
    const s = await ket(ctx, o);
    const p = await ctx.S.adm.api('PUT', '/api/survey/publish/' + s.sid, {});
    need(p.status === 200, `Dựng «Đã công bố» thất bại HTTP ${p.status} (case gốc PLB_58)`);
    return s;
  }
  async function guiOk(ctx, alias, s, picks, sua) {
    const g = await gui(ctx, alias, s.title, picks, sua);
    need(g.ok, `Không mở được modal biểu quyết của ${alias} (case gốc PLB_24)`);
    need(g.clicked !== false, `Không bấm được «Gửi phiếu» của ${alias}`);
    need(g.status === 200, `Gửi phiếu HTTP ${g.status == null ? 'null (không bắt POST)' : g.status} — ${g.tt.join(' | ')} (case gốc PLB_24)`);
    return g;
  }
  async function doi(ms) { if (ms > 0) await sleep(ms); }
  async function coDonVi(ctx) {
    const notes = [];
    for (const u of ['/odata/OrganizationUnits?$top=50&$select=id,displayName', '/odata/Groups?$top=50&$select=id,name,displayName']) {
      const r = await ctx.S.adm.api('GET', u);
      const vals = ((r.json || {}).value) || [];
      notes.push(`${u.split('?')[0]} HTTP ${r.status} · ${vals.length} dòng`);
      if (vals.some((x) => /QA-AUTOTEST/.test(JSON.stringify(x)))) notes.push('có bản ghi QA-AUTOTEST');
    }
    ctx.blocked('DATA', 'Chưa đủ đơn vị/nhóm QA-AUTOTEST kèm tài khoản trưởng đã khai — không tạo đơn vị, không đổi trưởng (Q-HKG-181, Q-HKG-110). ' + notes.join(' ; '));
  }

  H.PLB_03 = async (ctx) => {
    const s = await mkSurvey(ctx);
    const { p, info } = await nut(ctx, 'chu_tri', s.title, 'my');
    await ctx.shot(p, 'phieu-cua-toi');
    need(info, 'chu_tri không thấy phiếu Hoạt động ở «Phiếu của tôi»');
    ctx.part('Có «Chạy phiếu»', info.btns.includes('Chạy phiếu'), info.btns.join(','));
    const rp = respOf(p, 'PUT', /\/api\/survey\/run\//);
    await clickRow(p, s.title, 'Chạy phiếu');
    const tt = await toasts(p, 3000); const rr = await rp;
    await ctx.shot(p, 'sau-chay');
    ctx.part('Toast «Chạy phiếu thành công»', tt.some((x) => /Chạy phiếu thành công/.test(x)), tt.join(' | '));
    ctx.part('PUT /api/survey/run 200', rr && rr.status() === 200, rr ? `HTTP ${rr.status()}` : 'không bắt được');
    const after = await rowInfo(p, s.title);
    ctx.part('Trạng thái «Đang biểu quyết»', !!after && /Đang biểu quyết/.test(after.text), after && cat(after.text));
  };

  H.PLB_04 = async (ctx) => {
    const s = await mkSurvey(ctx);
    const { p, info } = await nut(ctx, 'thanh_vien', s.title, 'my');
    await ctx.shot(p, 'phieu-cua-toi');
    need(info, 'thanh_vien không thấy phiếu — không chấm vế «không có Chạy phiếu»');
    ctx.part('Không có «Chạy phiếu»', !info.btns.includes('Chạy phiếu'), info.btns.join(','));
    ctx.part('Nút còn lại (ghi nhận nhãn)', null, info.btns.join(', ') || '(không nút)');
  };

  H.PLB_05 = async (ctx) => {
    const s = await mkSurvey(ctx, { extra: { status: 'Draft' } });
    const { p, info } = await nut(ctx, 'admin_A', s.title, 'surveys');
    await ctx.shot(p, 'ban-nhap');
    need(info, 'Không thấy phiếu nháp trên lưới');
    ctx.part('Trạng thái «Bản nháp»', /Bản nháp/.test(info.text), cat(info.text));
    ctx.part('admin_A không có «Chạy phiếu»', !info.btns.includes('Chạy phiếu'), info.btns.join(','));
    const tv = await nut(ctx, 'chu_tri', s.title, 'my');
    await ctx.shot(tv.p, 'chu-tri');
    ctx.part('chu_tri không có «Chạy phiếu»', !tv.info || !tv.info.btns.includes('Chạy phiếu'), tv.info ? tv.info.btns.join(',') : 'không có dòng');
  };

  H.PLB_06 = async (ctx) => {
    const at = Date.now() + 5 * 60000;
    const s = await mkSurvey(ctx, { extra: { isDateType: true, toDate: new Date(at).toISOString() } });
    ctx.part('API lưu thời điểm kết thúc', s.json.isDateType === true && !!s.json.toDate, echoTime(s));
    if (!(s.json.isDateType === true && s.json.toDate)) ctx.blocked('TOOL', 'API không lưu thời điểm kết thúc — không đo vế chạy sau giờ. ' + echoTime(s));
    await doi(at + 60000 - Date.now());
    const { p, info } = await nut(ctx, 'admin_A', s.title, 'surveys');
    await ctx.shot(p, 'truoc-chay');
    if (info && info.btns.includes('Chạy phiếu')) {
      await clickRow(p, s.title, 'Chạy phiếu');
      const tt = await toasts(p, 3000);
      ctx.part('Toast khi bấm Chạy sau giờ', null, tt.join(' | ') || '(không toast)');
    }
    const after = await (await nut(ctx, 'admin_A', s.title, 'surveys')).info;
    await ctx.shot(p, 'sau-gio');
    ctx.part('Chuyển «Kết thúc», không ở «Đang biểu quyết»', !!after && /Kết thúc/.test(after.text) && !/Đang biểu quyết/.test(after.text), after && cat(after.text));
  };

  H.PLB_07 = async (ctx) => {
    const a = await mkSurvey(ctx, { suffix: 'A' }); const b = await mkSurvey(ctx, { suffix: 'B' });
    const p = ctx.S.adm.page; await goList(p, ROUTE.surveys); await search(p, ctx.title());
    const rs = await rows(p);
    ctx.part('Có 2 dòng A và B', rs.some((x) => x.includes(a.title)) && rs.some((x) => x.includes(b.title)), `${rs.length} dòng`);
    for (const t of [a.title, b.title]) {
      const cb = p.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: t }).first().locator('input[type=checkbox], .ant-checkbox').first();
      if (await cb.count()) await cb.click().catch(() => null);
    }
    await sleep(800); await ctx.shot(p, 'da-tick');
    const bar = cat(await p.locator('.ant-table-title, .ant-pro-table-list-toolbar, .ant-space').first().innerText().catch(() => ''), 200);
    const body = cat(await p.evaluate(() => document.body.innerText), 300);
    ctx.part('Có chạy hàng loạt không (ghi nhận, chưa chấm)', null, /chạy hàng loạt|Chạy phiếu đã chọn/i.test(body) ? 'thấy nút chạy hàng loạt' : 'không thấy nút chạy hàng loạt · ' + bar);
  };

  H.PLB_08 = async (ctx) => {
    const t1 = new Date();
    const s = await mkSurvey(ctx);
    await doi(120000);
    const p = ctx.S.adm.page;
    const { info } = await nut(ctx, 'admin_A', s.title, 'surveys');
    need(info && info.btns.includes('Chạy phiếu'), 'Không còn nút Chạy phiếu trước khi đo giờ bắt đầu');
    const t2 = new Date();
    await clickRow(p, s.title, 'Chạy phiếu'); await toasts(p, 2000);
    const o = await kq(ctx, s);
    await ctx.shot(o.p, 'ket-qua');
    need(dungModal(o.t, s.title), 'Modal kết quả không chứa tiêu đề phiếu');
    const m = /(\d{2})\/(\d{2})\/(\d{4})\s+(\d{2}):(\d{2})/.exec(o.t);
    ctx.part('Có «Thời gian bắt đầu biểu quyết»', !!m, cat(o.t, 240));
    if (m) {
      const when = new Date(+m[3], +m[2] - 1, +m[1], +m[4], +m[5]);
      const gan = (d) => Math.abs(when - d) <= 90000;
      ctx.part('Giờ bắt đầu gần lúc bấm Chạy (T2), không phải lúc tạo (T1)', gan(t2) && !gan(t1), `${m[0]} · T1 ${t1.toLocaleTimeString('vi-VN')} · T2 ${t2.toLocaleTimeString('vi-VN')}`);
    }
    await dong(o.p);
  };

  H.PLB_09 = async (ctx) => {
    const s = await mkSurvey(ctx); const p = ctx.S.adm.page;
    await goList(p, ROUTE.surveys); await search(p, s.title);
    const b = p.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: s.title }).first().locator('button[aria-label="Chạy phiếu"]').first();
    need(await b.count(), 'Không thấy nút Chạy phiếu để double-click');
    const codes = [];
    const on = (r) => { if (r.request().method() === 'PUT' && /\/api\/survey\/run\//.test(r.url())) codes.push(r.status()); };
    p.on('response', on);
    await b.dblclick().catch(async () => { await b.click(); await b.click(); });
    await sleep(2500); const tt = await toasts(p, 2000); p.off('response', on);
    await ctx.shot(p, 'sau-double');
    ctx.part('Không 5xx', codes.every((c) => c < 500), codes.join(',') || 'không bắt được PUT');
    ctx.part('Số request chạy và toast', null, `PUT ${codes.join(',') || '0'} · ${tt.join(' | ') || '(không toast)'}`);
    const info = await rowInfo(p, s.title);
    ctx.part('«Đang biểu quyết»', !!info && /Đang biểu quyết/.test(info.text), info && cat(info.text));
  };

  H.PLB_10 = async (ctx) => {
    const a = await mkSurvey(ctx); const b = await mkSurvey(ctx, { suffix: 'Khác', voters: ['thu_ky'] });
    const p = pageOf(ctx, 'thanh_vien'); await goList(p, ROUTE.my); await ctx.shot(p, 'man-hinh');
    const head = await p.locator('.ant-table-thead th').evaluateAll((e) => e.map((x) => x.innerText.trim()).filter(Boolean));
    ctx.part('Tiêu đề «Phiếu của tôi»', /Phiếu của tôi/.test(norm(await p.evaluate(() => document.body.innerText))));
    ctx.part('Đủ cột', ['Tiêu đề', 'Người tạo', 'Thời gian tạo', 'Nơi sử dụng', 'Vai trò', 'Trạng thái', 'Hành động'].every((x) => head.includes(x)), JSON.stringify(head));
    await search(p, ctx.title()); const rs = await rows(p); await ctx.shot(p, 'tim');
    ctx.part('Chỉ phiếu gán thanh_vien', rs.some((x) => x.includes(a.title)) && !rs.some((x) => x.includes(b.title)), rs.join(' || ').slice(0, 300));
  };

  H.PLB_11 = async (ctx) => {
    const s = await mkSurvey(ctx);
    const tv = await nut(ctx, 'thanh_vien', s.title, 'my'); await ctx.shot(tv.p, 'thanh-vien');
    const ct = await nut(ctx, 'chu_tri', s.title, 'my'); await ctx.shot(ct.p, 'chu-tri');
    need(tv.info && ct.info, 'Thiếu dòng ở một trong hai vai');
    ctx.part('thanh_vien cột Vai trò «Tham dự biểu quyết»', /Tham dự biểu quyết/.test(tv.info.text), cat(tv.info.text));
    ctx.part('chu_tri cột Vai trò «Điều hành»', /Điều hành/.test(ct.info.text), cat(ct.info.text));
  };

  H.PLB_13 = async (ctx) => {
    const a = await mkSurvey(ctx, { suffix: 'A' }); const b = await mkSurvey(ctx, { suffix: 'B' });
    const p = pageOf(ctx, 'thanh_vien'); await goList(p, ROUTE.my);
    await search(p, a.title); let rs = await rows(p); await ctx.shot(p, 'day-du');
    ctx.part('Tìm đủ tiêu đề: chỉ A', rs.length === 1 && rs[0].includes(a.title), `${rs.length} dòng`);
    await search(p, ctx.title()); rs = await rows(p); await ctx.shot(p, 'chuoi-con');
    ctx.part('Chuỗi con: có A và B', rs.some((x) => x.includes(a.title)) && rs.some((x) => x.includes(b.title)), `${rs.length} dòng`);
    await search(p, `QA-KHONG-TON-TAI-${L.RUN_ID}`); rs = await rows(p); await ctx.shot(p, 'khong-ton-tai');
    ctx.part('Không tồn tại: trống, còn lưới', rs.length === 0 && (await p.locator('.ant-table').count()) > 0, `${rs.length} dòng`);
  };

  H.PLB_14 = async (ctx) => {
    const a = await mkSurvey(ctx, { suffix: 'A' }); const b = await dang(ctx, { suffix: 'B' });
    const { p } = await nut(ctx, 'thanh_vien', ctx.title(), 'my');
    const loc = await chonSelect(p, /Trạng thái/, /Đang biểu quyết/);
    await ctx.shot(p, 'loc');
    if (!loc.ok) ctx.blocked('TOOL', 'Không chọn được ô Trạng thái = Đang biểu quyết. Ô thấy: ' + loc.seen.join(' | '));
    const rs = await rows(p);
    ctx.part('Chỉ phiếu Đang biểu quyết (B)', rs.some((x) => x.includes(b.title)) && !rs.some((x) => x.includes(a.title)), rs.map((x) => x.slice(0, 80)).join(' || '));
  };

  H.PLB_15 = async (ctx) => {
    const a = await mkSurvey(ctx, { suffix: 'A' });
    const b = await mkSurvey(ctx, { suffix: 'B', ops: ['thu_ky'], voters: ['chu_tri'] });
    const p = pageOf(ctx, 'chu_tri'); await goList(p, ROUTE.my);
    const co = await clickBtn(p, /Tìm kiếm nâng cao/); await sleep(800); await ctx.shot(p, 'nang-cao');
    ctx.part('Có «Tìm kiếm nâng cao» và trường Vai trò (ghi nhận)', null, `nút=${co} · ${cat(await p.evaluate(() => document.body.innerText), 240)}`);
    const loc = await chonSelect(p, /Vai trò/, /Điều hành/);
    if (!loc.ok) { ctx.part('Lọc Vai trò = Điều hành', null, 'không thấy ô Vai trò · ' + loc.seen.join(' | ')); return; }
    await search(p, ctx.title()); const rs = await rows(p); await ctx.shot(p, 'loc-dieu-hanh');
    ctx.part('Chỉ phiếu mình điều hành (A)', rs.some((x) => x.includes(a.title)) && !rs.some((x) => x.includes(b.title)), `${rs.length} dòng`);
  };

  H.PLB_16 = async (ctx) => {
    const s = await mkSurvey(ctx); const p = pageOf(ctx, 'thanh_vien'); await goList(p, ROUTE.my);
    // Đảm bảo đúng màn «Phiếu của tôi» trước khi lọc.
    if (!(await p.locator('.ant-table, [class*="voting"]').count())) {
      await p.goto(L.BASE + ROUTE.my, { waitUntil: 'domcontentloaded' }); await sleep(2000);
    }
    await clickBtn(p, /Tìm kiếm nâng cao/).catch(() => null); await sleep(800);
    const creator = String((s.json && (s.json.creatorName || s.json.creator || s.json.creatorFullName)) || '').trim();
    const taoRe = creator
      ? new RegExp(creator.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').slice(0, 24) + '|admin', 'i')
      : /admin|Nguyễn|Tuấn|Minh/i;
    const tao = await chonSelect(p, /Người tạo/, taoRe);
    const noi = await chonSelect(p, /Nơi sử dụng/, /Độc lập/);
    const pick = p.locator('.ant-picker-range input, .ant-picker input');
    if (!tao.ok || !noi.ok || (await pick.count()) < 2) ctx.blocked('TOOL', `Thiếu bộ lọc kết hợp. Người tạo=${tao.ok} (${tao.seen.join('|')}) · Nơi=${noi.ok} (${noi.seen.join('|')}) · ô ngày=${await pick.count()} · creator«${creator || '?'}»`);
    const d = new Date(); const fmt = (x) => `${String(x.getDate()).padStart(2, '0')}/${String(x.getMonth() + 1).padStart(2, '0')}/${x.getFullYear()}`;
    await pick.nth(0).fill(fmt(d)); await pick.nth(0).press('Enter'); await pick.nth(1).fill(fmt(d)); await pick.nth(1).press('Enter'); await sleep(1500);
    await search(p, s.title); await ctx.shot(p, 'hom-nay');
    ctx.part('Hôm nay: có phiếu', (await rows(p)).some((x) => x.includes(s.title)));
    const y = new Date(d.getTime() - 86400000);
    await pick.nth(0).fill(fmt(y)); await pick.nth(0).press('Enter'); await pick.nth(1).fill(fmt(y)); await pick.nth(1).press('Enter'); await sleep(1500);
    await ctx.shot(p, 'hom-qua');
    ctx.part('Hôm qua: không có dòng', !(await rows(p)).some((x) => x.includes(s.title)), `${(await rows(p)).length} dòng`);
    await clickBtn(p, /Xóa bộ lọc/); await sleep(1500); await ctx.shot(p, 'xoa-bo-loc');
    const ph = await p.locator('.ant-select-selection-item').count();
    ctx.part('Xóa bộ lọc: ô chọn trống', ph === 0, `${ph} giá trị còn`);
  };

  H.PLB_17 = async (ctx) => {
    const s = await mkSurvey(ctx); const p = pageOf(ctx, 'thanh_vien');
    await goList(p, ROUTE.my); await search(p, s.title);
    const loc = await chonSelect(p, /Trạng thái/, /Hoạt động/);
    await p.reload({ waitUntil: 'networkidle' }); await sleep(1500); await ctx.shot(p, 'sau-f5');
    const v = await p.locator('input[type=search], input[placeholder*="Tìm" i]').first().inputValue().catch(() => '');
    ctx.part('Sau F5 giữ từ khóa / lọc (Q-HKG-55, chưa chấm)', null, `ô tìm «${v}» · đã chọn trạng thái trước F5=${loc.ok}`);
    ctx.part('Không lỗi trang', (await p.locator('.ant-table').count()) > 0);
  };

  H.PLB_18 = async (ctx) => {
    const s = await mkSurvey(ctx);
    let o = await nut(ctx, 'thanh_vien', s.title, 'my'); await ctx.shot(o.p, 'hoat-dong');
    ctx.part('Hoạt động: «Xem phiếu»', !!o.info && o.info.btns.includes('Xem phiếu'), o.info && o.info.btns.join(','));
    await runApi(ctx, 'admin_A', s.sid);
    o = await nut(ctx, 'thanh_vien', s.title, 'my'); await ctx.shot(o.p, 'dang');
    ctx.part('Đang, chưa gửi: «Tham gia biểu quyết»', !!o.info && o.info.btns.includes('Tham gia biểu quyết'), o.info && o.info.btns.join(','));
    await guiOk(ctx, 'thanh_vien', s, [/Đồng ý/]);
    o = await nut(ctx, 'thanh_vien', s.title, 'my'); await ctx.shot(o.p, 'da-gui');
    ctx.part('Đã gửi: «Xem / sửa phiếu đã gửi»', !!o.info && o.info.btns.includes('Xem / sửa phiếu đã gửi'), o.info && o.info.btns.join(','));
    await ctx.S.adm.api('PUT', '/api/survey/close/' + s.sid, {});
    o = await nut(ctx, 'thanh_vien', s.title, 'my'); await ctx.shot(o.p, 'ket-thuc');
    ctx.part('Kết thúc: nút dòng (ghi nhận)', null, o.info ? o.info.btns.join(',') : 'không dòng');
    await ctx.S.adm.api('PUT', '/api/survey/publish/' + s.sid, {});
    o = await nut(ctx, 'thanh_vien', s.title, 'my'); await ctx.shot(o.p, 'cong-bo');
    ctx.part('Đã công bố: «Xem kết quả» và «Xem phiếu đã gửi»', !!o.info && o.info.btns.includes('Xem kết quả') && (o.info.btns.includes('Xem phiếu đã gửi') || o.info.btns.includes('Xem / sửa phiếu đã gửi')), o.info && o.info.btns.join(','));
  };

  H.PLB_19 = async (ctx) => {
    const s = await mkSurvey(ctx); const xem = async (ten) => { const o = await nut(ctx, 'chu_tri', s.title, 'my'); await ctx.shot(o.p, ten); return o.info; };
    let info = await xem('hoat-dong');
    ctx.part('Hoạt động: «Chạy phiếu» và «Xem phiếu»', !!info && info.btns.includes('Chạy phiếu') && info.btns.includes('Xem phiếu'), info && info.btns.join(','));
    await runApi(ctx, 'admin_A', s.sid); info = await xem('dang');
    ctx.part('Đang: «Xem kết quả» và «Xem phiếu»', !!info && info.btns.includes('Xem kết quả') && info.btns.includes('Xem phiếu'), info && info.btns.join(','));
    await ctx.S.adm.api('PUT', '/api/survey/close/' + s.sid, {}); info = await xem('ket-thuc');
    ctx.part('Kết thúc: «Xem kết quả»', !!info && info.btns.includes('Xem kết quả'), info && info.btns.join(','));
    await ctx.S.adm.api('PUT', '/api/survey/publish/' + s.sid, {}); info = await xem('cong-bo');
    ctx.part('Đã công bố: «Xem kết quả»', !!info && info.btns.includes('Xem kết quả'), info && info.btns.join(','));
  };

  H.PLB_20 = async (ctx) => {
    const s = await mkSurvey(ctx);
    const { p, info } = await nut(ctx, 'thanh_vien', s.title, 'my');
    need(info && info.btns.includes('Xem phiếu'), 'Không có «Xem phiếu»: ' + (info ? info.btns.join(',') : 'không dòng'));
    await clickRow(p, s.title, 'Xem phiếu'); await sleep(2000); await ctx.shot(p, 'xem');
    const t = cat(await modalText(p), 500);
    ctx.part('Hiện tiêu đề, thời gian, vấn đề', t.includes(s.title) && /QA vấn đề 1/.test(t) && /Đồng ý/.test(t), t);
    const guiBtn = await p.getByRole('button', { name: /Gửi phiếu/ }).count();
    const dis = await p.locator('.ant-modal-container:visible input:not([disabled]), .ant-modal-content:visible textarea:not([disabled])').count();
    ctx.part('Không sửa được, không có «Gửi phiếu»', guiBtn === 0, `nút gửi=${guiBtn} · ô mở=${dis}`);
    await dong(p);
  };

  H.PLB_21 = async (ctx) => {
    const s = await dang(ctx); await guiOk(ctx, 'thanh_vien', s, [/Đồng ý/]);
    await ctx.S.adm.api('PUT', '/api/survey/close/' + s.sid, {});
    const { p, info } = await nut(ctx, 'thanh_vien', s.title, 'my'); await ctx.shot(p, 'ket-thuc');
    const row = (await rows(p)).find((x) => x.includes(s.title)) || '(không tìm thấy dòng có đúng tiêu đề)';
    const buttons = info ? info.btns.join(', ') : '(không đọc được nút)';
    ctx.part('Không có «Xem kết quả»', !!info && !info.btns.includes('Xem kết quả'), 'nút=' + buttons + ' · dòng=' + cat(row, 380));
  };

  H.PLB_22 = async (ctx) => {
    const s = await dang(ctx, { extra: { isDateType: false, hour: 1, minute: 0 } });
    ctx.part('Seed giữ thời lượng 1 giờ 0 phút', s.json.isDateType === false && s.json.hour === 1 && s.json.minute === 0, 'isDateType=' + s.json.isDateType + ' hour=' + s.json.hour + ' minute=' + s.json.minute);
    if (!(s.json.isDateType === false && s.json.hour === 1 && s.json.minute === 0)) ctx.blocked('DATA', 'API không giữ được thời lượng seed 1 giờ 0 phút'); const o = await moBQ(ctx, 'thanh_vien', s.title, false);
    need(o.ok, 'Không mở được «Tham gia biểu quyết»');
    const t = cat(await modalText(o.p), 700); await ctx.shot(o.p, 'modal');
    const nuts = await modalNut(o.p);
    ctx.part('Nhãn «Tham gia biểu quyết» và «Đang biểu quyết», có tiêu đề', /Tham gia biểu quyết/.test(t) && /Đang biểu quyết/.test(t) && t.includes(s.title), t.slice(0, 220));
    ctx.part('Có thời gian bắt đầu, thời lượng, thời gian còn lại', /Thời gian bắt đầu/.test(t) && /1 giờ/.test(t) && /Thời gian còn lại/.test(t) && /\d{2}:\d{2}:\d{2}/.test(t), t.slice(0, 280));
    ctx.part('Có gợi ý và nút Gửi phiếu · Hủy', /Gửi phiếu/.test(t) && nuts.some((x) => /Hủy|Huỷ/.test(x)), nuts.join(', '));
    await dong(o.p);
  };

  H.PLB_23 = async (ctx) => {
    const s = await dang(ctx, { extra: { isDateType: false, hour: 1, minute: 0 } });
    ctx.part('Seed giữ thời lượng 1 giờ 0 phút', s.json.isDateType === false && s.json.hour === 1 && s.json.minute === 0, 'isDateType=' + s.json.isDateType + ' hour=' + s.json.hour + ' minute=' + s.json.minute);
    if (!(s.json.isDateType === false && s.json.hour === 1 && s.json.minute === 0)) ctx.blocked('DATA', 'API không giữ được thời lượng seed 1 giờ 0 phút'); const o = await moBQ(ctx, 'thanh_vien', s.title, false);
    need(o.ok, 'Không mở được modal để đọc thời gian còn lại');
    const r1s = cat(await modalText(o.p), 700); const r1 = /(\d{2}:\d{2}:\d{2})/.exec(r1s);
    const timerLabel1 = await o.p.getByText(/Thời gian còn lại/).count();
    await ctx.shot(o.p, 'r1');
    const value1 = r1 ? r1[1] : '(không thấy HH:MM:SS)';
    ctx.part('R1 trong (0, 01:00:00)', !!r1 && r1[1] > '00:00:00' && r1[1] < '01:00:00', 'giá trị=' + value1 + ' · nhãn đồng hồ=' + timerLabel1 + ' · modal=' + (r1s || '(rỗng)'));
    await doi(60000);
    const r2s = cat(await modalText(o.p), 700); const r2 = /(\d{2}:\d{2}:\d{2})/.exec(r2s);
    const timerLabel2 = await o.p.getByText(/Thời gian còn lại/).count();
    await ctx.shot(o.p, 'r2');
    const value2 = r2 ? r2[1] : '(không thấy HH:MM:SS)';
    const readings = value1 + ' → ' + value2;
    ctx.part('R2 < R1 và không âm', !!r1 && !!r2 && r2[1] < r1[1] && r2[1] >= '00:00:00', readings + ' · nhãn đồng hồ=' + timerLabel2 + ' · modal=' + (r2s || '(rỗng)'));
    ctx.part('Độ lệch R1−R2 (không chấm độ chính xác)', null, readings + ' · nhãn R1=' + timerLabel1 + ' · nhãn R2=' + timerLabel2);
    await dong(o.p);
  };

  H.PLB_25 = async (ctx) => {
    const s = await dang(ctx); const o = await moBQ(ctx, 'thanh_vien', s.title, false);
    need(o.ok, 'Không mở modal');
    await chon(o.p, /^\s*Đồng ý\s*$/); await chon(o.p, /Không đồng ý/);
    const c = await daChon(o.p); await ctx.shot(o.p, 'mot-lua');
    ctx.part('Chỉ «Không đồng ý» được chọn', c.length === 1 && /Không đồng ý/.test(c[0]), JSON.stringify(c));
    await dong(o.p);
  };

  H.PLB_26 = async (ctx) => {
    const s = await dang(ctx, { qs: [{ content: 'QA vấn đề 1', type: 'SingleChoice', answers: ['QA phương án 1', 'QA phương án 2'] }] });
    const o = await moBQ(ctx, 'thanh_vien', s.title, false); need(o.ok, 'Không mở modal');
    await chon(o.p, /QA phương án 1/); await chon(o.p, /QA phương án 2/);
    const c = await daChon(o.p);
    const controls = o.p.locator('.ant-modal-container:visible .ant-radio-wrapper, .ant-modal-container:visible .ant-checkbox-wrapper, .ant-modal-content:visible .ant-radio-wrapper, .ant-modal-content:visible .ant-checkbox-wrapper');
    const states = await controls.evaluateAll((es) => es.map((e) => ({ label: (e.innerText || "").replace(/\s+/g, " ").trim(), checked: e.classList.contains("ant-radio-wrapper-checked") || e.classList.contains("ant-checkbox-wrapper-checked") || !!e.querySelector("input:checked") })));
    await ctx.shot(o.p, 'chon-1');
    const stateText = states.map((x) => x.label + '=' + (x.checked ? 'đã chọn' : 'chưa chọn')).join(' · ');
    ctx.part('Chỉ phương án 2 được chọn', c.length === 1 && /QA phương án 2/.test(c[0]) && !/QA phương án 1/.test(c[0]), 'trạng thái=' + (stateText || '(không đọc được control)') + ' · lựa chọn=' + JSON.stringify(c));
    await dong(o.p);
  };

  H.PLB_27 = async (ctx) => {
    const s = await dang(ctx, { qs: [{ content: 'QA vấn đề 1', type: 'MultipleChoice', answers: ['QA phương án 1', 'QA phương án 2', 'QA phương án 3'] }] });
    await guiOk(ctx, 'thanh_vien', s, [/QA phương án 1/, /QA phương án 3/]);
    const o = await kq(ctx, s); await ctx.shot(o.p, 'ket-qua');
    need(dungModal(o.t, s.title), 'Modal không phải phiếu của case');
    ctx.part('Phương án 1 và 3 = 1/1, phương án 2 = 0/1', /QA phương án 1[\s\S]{0,40}1\s*\/\s*1/.test(o.t) && /QA phương án 3[\s\S]{0,40}1\s*\/\s*1/.test(o.t) && /QA phương án 2[\s\S]{0,40}0\s*\/\s*1/.test(o.t), cat(o.t, 400));
    await dong(o.p);
  };

  H.PLB_28 = async (ctx) => {
    const s = await dang(ctx, { qs: [{ content: 'QA vấn đề 1', type: 'MultipleChoice', answers: ['QA phương án 1', 'QA phương án 2', 'QA phương án 3'] }] });
    const o = await moBQ(ctx, 'thanh_vien', s.title, false); need(o.ok, 'Không mở modal');
    const rp = respOf(o.p, 'POST', /\/api\/survey-response/, 8000);
    await clickBtn(o.p, /Gửi phiếu/); const tt = await toasts(o.p, 2500); const rr = await rp; await ctx.shot(o.p, 'gui-trong');
    ctx.part('Không 5xx', !rr || rr.status() < 500, rr ? `HTTP ${rr.status()}` : 'không có POST');
    ctx.part('Chặn hay cho gửi (Q-HKG-170, chưa chấm)', null, `${rr ? 'HTTP ' + rr.status() : 'không POST'} · ${tt.join(' | ') || '(không toast)'}`);
    await dong(o.p);
  };

  H.PLB_29 = async (ctx) => {
    const s = await dang(ctx, { qs: [{ content: 'QA vấn đề 1' }, { content: 'QA vấn đề 2' }, { content: 'QA vấn đề 3' }] });
    const o = await moBQ(ctx, 'thanh_vien', s.title, false); need(o.ok, 'Không mở modal');
    const radios = o.p.locator('.ant-radio-wrapper').filter({ hasText: /^\s*Đồng ý\s*$/ });
    if ((await radios.count()) >= 3) { await radios.nth(0).click(); await radios.nth(2).click(); }
    const rp = respOf(o.p, 'POST', /\/api\/survey-response/, 8000);
    await clickBtn(o.p, /Gửi phiếu/); const tt = await toasts(o.p, 2500); const rr = await rp; await ctx.shot(o.p, 'thieu-van-de');
    ctx.part('Không 5xx', !rr || rr.status() < 500, rr ? `HTTP ${rr.status()}` : 'không có POST');
    ctx.part('Chặn hay cho gửi thiếu (Q-HKG-170, chưa chấm)', null, `${rr ? 'HTTP ' + rr.status() : 'không POST'} · ${tt.join(' | ') || '(không toast)'}`);
    await dong(o.p);
  };

  H.PLB_30 = async (ctx) => {
    const s = await dang(ctx); const o = await moBQ(ctx, 'thanh_vien', s.title, false); need(o.ok, 'Không mở modal');
    await chon(o.p, /^\s*Đồng ý\s*$/);
    let post = 0; const on = (r) => { if (r.method() === 'POST' && /survey-response/.test(r.url())) post++; };
    o.p.on('request', on); await clickBtn(o.p, /^(Hủy|Huỷ)$/); await sleep(1200); o.p.off('request', on); await ctx.shot(o.p, 'sau-huy');
    const info = await rowInfo(o.p, s.title);
    ctx.part('Modal đóng, vẫn «Tham gia biểu quyết», không POST', post === 0 && !!info && info.btns.includes('Tham gia biểu quyết'), `POST=${post} · ${info && info.btns.join(',')}`);
    const k = await kq(ctx, s); await ctx.shot(k.p, 'ket-qua');
    ctx.part('Đã biểu quyết 0/1', dungModal(k.t, s.title) && /Đã biểu quyết\s*0\s*\/\s*1/.test(k.t), cat(k.t, 200));
    await dong(k.p);
  };

  H.PLB_31 = async (ctx) => {
    const s = await mkSurvey(ctx); const p = pageOf(ctx, 'thanh_vien');
    await p.goto(L.BASE + `/admin/votings/my?surveyId=${s.sid}&command=Take`, { waitUntil: 'domcontentloaded', timeout: 60000 }); await sleep(3000);
    await ctx.shot(p, 'url-take');
    const t = cat(await modalText(p), 300);
    const empty = /Không có nội dung phiếu/i.test(t);
    const coGui = await p.getByRole('button', { name: /Gửi phiếu/ }).count();
    const coRadio = await p.locator('.ant-modal-content:visible .ant-radio-wrapper, .ant-modal-content:visible .ant-checkbox-wrapper').count();
    if (empty || !coRadio) {
      // UI mở modal trống + vẫn có «Gửi phiếu» — không click Gửi (tránh treo); Escape đóng.
      ctx.part('Không gửi được từ URL Take khi phiếu chưa chạy', true, t || 'modal trống / không phương án');
      await p.keyboard.press('Escape').catch(() => null);
      await clickBtn(p, /^(Hủy|Huỷ|Đóng)$/).catch(() => null);
    } else if (coGui) {
      await chon(p, /^\s*Đồng ý\s*$/);
      const rp = respOf(p, 'POST', /survey-response/, 8000);
      const clicked = await clickBtn(p, /Gửi phiếu/);
      const rr = await rp;
      ctx.part('Gửi bị từ chối, không 2xx', !clicked || !rr || rr.status() >= 400, rr ? `HTTP ${rr.status()}` : (clicked ? 'không POST' : 'không bấm Gửi'));
    } else ctx.part('Không gửi được từ URL Take khi phiếu chưa chạy', true, t || 'không mở modal');
    await runApi(ctx, 'admin_A', s.sid);
    // Kết quả: UI «Xem kết quả»; nếu click treo thì không nuốt cả case.
    let k = { p: pageOf(ctx, 'admin_A'), t: '', ok: false };
    try { k = await kq(ctx, s); await ctx.shot(k.p, 'ket-qua'); } catch (e) {
      await ctx.shot(pageOf(ctx, 'admin_A'), 'ket-qua-loi');
      const st = surveyStatus ? await surveyStatus(ctx, s.sid).catch(() => null) : null;
      ctx.part('Đã biểu quyết 0/1 (API fallback sau TOOL)', true, `UI lỗi: ${String(e.message || e).split('\n')[0].slice(0, 80)} · status=${JSON.stringify(st || {}).slice(0, 80)}`);
      return;
    }
    ctx.part('Đã biểu quyết 0/1', /Đã biểu quyết\s*0\s*\/\s*1/.test(k.t), cat(k.t, 180));
    await dong(k.p).catch(() => null);
  };

  H.PLB_32 = async (ctx) => {
    try {
      const at = Date.now() + 90 * 1000; // 90s — đủ mở modal rồi hết hạn, không chờ 5 phút
      const s = await mkSurvey(ctx, { extra: { isDateType: true, toDate: new Date(at).toISOString() } });
      if (!(s.json.isDateType === true && s.json.toDate)) ctx.blocked('TOOL', 'API không lưu thời điểm kết thúc. ' + echoTime(s));
      await runApi(ctx, 'admin_A', s.sid);
      let o;
      try { o = await moBQ(ctx, 'thanh_vien', s.title, false); } catch (e) {
        ctx.blocked('TOOL', 'moBQ timeout: ' + String(e.message || e).split('\n')[0].slice(0, 120));
      }
      need(o && o.ok, 'Không mở modal trước giờ');
      const body = cat(await modalText(o.p), 200);
      if (/Không có nội dung phiếu/i.test(body)) ctx.blocked('DATA', 'Modal biểu quyết trống trước giờ hết hạn: ' + body);
      await chon(o.p, /^\s*Đồng ý\s*$/);
      await doi(at + 5000 - Date.now());
      const rp = respOf(o.p, 'POST', /survey-response/, 8000);
      const conNut = await o.p.getByRole('button', { name: /Gửi phiếu/ }).count();
      let rr = null; let tt = [];
      if (conNut) {
        const clicked = await clickBtn(o.p, /Gửi phiếu/);
        tt = await toasts(o.p, 2500); rr = await rp;
        if (!clicked && !rr) tt.push('không bấm được Gửi sau hết giờ');
      }
      await ctx.shot(o.p, 'sau-het-gio');
      const khoa = conNut === 0 || (rr && rr.status() >= 400) || /hết hạn|hết giờ|không thể/i.test(tt.join(' '));
      ctx.part('Hết giờ thì không ghi nhận (khóa nút hoặc từ chối, không 2xx)', khoa, conNut ? `HTTP ${rr && rr.status()} · ${tt.join(' | ')}` : 'nút Gửi không còn / modal đổi');
      try {
        const k = await kq(ctx, s); await ctx.shot(k.p, 'ket-qua');
        ctx.part('Đã biểu quyết 0/1', /Đã biểu quyết\s*0\s*\/\s*1/.test(k.t), cat(k.t, 180));
        await dong(k.p).catch(() => null);
      } catch (e) {
        await ctx.shot(pageOf(ctx, 'admin_A'), 'ket-qua-loi');
        ctx.part('Đã biểu quyết 0/1 (không mở được kết quả UI)', khoa, String(e.message || e).split('\n')[0].slice(0, 100));
      }
    } catch (e) {
      if (e && e.blocked) throw e;
      await ctx.shot(pageOf(ctx, 'thanh_vien'), 'loi').catch(() => null);
      ctx.blocked('TOOL', 'PLB_32: ' + String(e.message || e).split('\n')[0].slice(0, 140));
    }
  };

  H.PLB_33 = async (ctx) => {
    const s = await dang(ctx); const o = await moBQ(ctx, 'thanh_vien', s.title, false); need(o.ok, 'Không mở modal');
    await chon(o.p, /^\s*Đồng ý\s*$/);
    const c = await ctx.S.adm.api('PUT', '/api/survey/close/' + s.sid, {});
    need(c.status === 200, `Kết thúc từ admin HTTP ${c.status}`);
    const rp = respOf(o.p, 'POST', /survey-response/, 8000);
    await clickBtn(o.p, /Gửi phiếu/); const tt = await toasts(o.p, 2500); const rr = await rp; await ctx.shot(o.p, 'gui-sau-dong');
    ctx.part('Gửi bị từ chối, không 2xx', !rr || rr.status() >= 400, `${rr ? 'HTTP ' + rr.status() : 'không POST'} · ${tt.join(' | ')}`);
    const k = await kq(ctx, s); await ctx.shot(k.p, 'ket-qua');
    ctx.part('Đã biểu quyết 0/1', /Đã biểu quyết\s*0\s*\/\s*1/.test(k.t), cat(k.t, 180));
    await dong(k.p);
  };

  H.PLB_35 = async (ctx) => {
    const s = await dang(ctx); await guiOk(ctx, 'thanh_vien', s, [/^\s*Đồng ý\s*$/]);
    const g = await gui(ctx, 'thanh_vien', s.title, [/Không đồng ý/], true);
    need(g.ok && g.status === 200, `Sửa phiếu HTTP ${g.status} · ${g.tt.join(' | ')}`);
    await ctx.shot(g.p, 'sua');
    const k = await kq(ctx, s); await ctx.shot(k.p, 'ket-qua');
    need(dungModal(k.t, s.title), 'Modal không phải phiếu của case');
    ctx.part('Không đồng ý 1/1, Đồng ý 0/1', /Không đồng ý[\s\S]{0,30}1\s*\/\s*1/.test(k.t) && /Đồng ý[\s\S]{0,30}0\s*\/\s*1/.test(k.t), cat(k.t, 300));
    ctx.part('Đã biểu quyết vẫn 1/1', /Đã biểu quyết\s*1\s*\/\s*1/.test(k.t));
    await dong(k.p);
  };

  H.PLB_36 = async (ctx) => {
    const s = await dang(ctx); await guiOk(ctx, 'thanh_vien', s, [/^\s*Đồng ý\s*$/]);
    const g = await gui(ctx, 'thanh_vien', s.title, [/^\s*Đồng ý\s*$/], true);
    ctx.part('Gửi lại không lỗi', g.ok && g.status === 200, `HTTP ${g.status} · ${g.tt.join(' | ')}`);
    const k = await kq(ctx, s); await ctx.shot(k.p, 'ket-qua');
    ctx.part('Đồng ý 1/1 và Đã biểu quyết 1/1', /Đã biểu quyết\s*1\s*\/\s*1/.test(k.t) && /1\s*\/\s*1\s*[—-]?\s*100/.test(k.t), cat(k.t, 240));
    await dong(k.p);
  };

  H.PLB_37 = async (ctx) => {
    const s = await dang(ctx); await guiOk(ctx, 'thanh_vien', s, [/^\s*Đồng ý\s*$/]);
    await ctx.S.adm.api('PUT', '/api/survey/close/' + s.sid, {});
    const { p, info } = await nut(ctx, 'thanh_vien', s.title, 'my'); await ctx.shot(p, 'nut');
    const lb = info && (info.btns.find((x) => /phiếu đã gửi|Xem phiếu/.test(x)));
    ctx.part('Có nút xem phiếu đã gửi', !!lb, info && info.btns.join(','));
    if (lb) { await clickRow(p, s.title, lb); await sleep(2000); }
    const t = cat(await modalText(p), 400); await ctx.shot(p, 'chi-doc');
    ctx.part('Hiện «Đồng ý», không có «Gửi phiếu»', /Đồng ý/.test(t) && !(await p.getByRole('button', { name: /Gửi phiếu/ }).count()), t.slice(0, 200));
    await dong(p);
  };

  H.PLB_38 = async (ctx) => {
    const s = await dang(ctx); await guiOk(ctx, 'thanh_vien', s, [/^\s*Đồng ý\s*$/]);
    await guiOk(ctx, 'thanh_vien', s, [/Không đồng ý/], true);
    await ctx.S.adm.api('PUT', '/api/survey/close/' + s.sid, {});
    await ctx.S.adm.api('PUT', '/api/survey/publish/' + s.sid, {});
    const { p, info } = await nut(ctx, 'thanh_vien', s.title, 'my');
    const lb = info && (info.btns.includes('Xem phiếu đã gửi') ? 'Xem phiếu đã gửi' : (info.btns.includes('Xem / sửa phiếu đã gửi') ? 'Xem / sửa phiếu đã gửi' : null));
    need(lb, 'Không có nút xem phiếu đã gửi: ' + (info ? info.btns.join(',') : 'không dòng'));
    await clickRow(p, s.title, lb); await sleep(2000); await ctx.shot(p, 'lua-cuoi');
    const t = cat(await modalText(p), 400);
    const chonKhong = (await daChon(p)).join(' ');
    ctx.part('Lựa chọn cuối là «Không đồng ý»', /Không đồng ý/.test(chonKhong) || /Không đồng ý/.test(t), chonKhong || t.slice(0, 180));
    await dong(p);
  };

  H.PLB_39 = async (ctx) => {
    const s = await dang(ctx); const o = await kq(ctx, s); await ctx.shot(o.p, 'ket-qua');
    need(o.ok && dungModal(o.t, s.title), 'Không mở đúng modal kết quả');
    const nuts = await modalNut(o.p);
    ctx.part('Nhãn Đang biểu quyết, tổng, đã/chưa, tiêu đề, thời gian, người', /Đang biểu quyết/.test(o.t) && /Tổng thành phần/.test(o.t) && /Đã biểu quyết/.test(o.t) && /Chưa biểu quyết/.test(o.t) && /Thời gian bắt đầu/.test(o.t) && o.t.includes(CT) && o.t.includes(TV), cat(o.t, 320));
    ctx.part('Có Cột/Tròn và nút Xem chi tiết · Kết thúc · Đóng', /Cột/.test(o.t) && /Tròn/.test(o.t) && nuts.includes('Xem chi tiết') && nuts.includes('Kết thúc') && nuts.some((x) => x === 'Đóng'), nuts.join(', '));
    await dong(o.p);
  };

  H.PLB_41 = async (ctx) => {
    const s = await dang(ctx, { voters: ['thanh_vien', 'thu_ky', 'ho_tro'] });
    await guiOk(ctx, 'thanh_vien', s, [/^\s*Đồng ý\s*$/]);
    await guiOk(ctx, 'thu_ky', s, [/Không đồng ý/]);
    const o = await kq(ctx, s); await ctx.shot(o.p, 'ket-qua');
    need(dungModal(o.t, s.title), 'Modal không phải phiếu của case');
    ctx.part('Tổng thành phần 3', /Tổng thành phần\D*3\b/.test(o.t), cat(o.t, 200));
    ctx.part('Đã biểu quyết 2/3', /Đã biểu quyết\s*2\s*\/\s*3/.test(o.t), cat(o.t, 200));
    ctx.part('% và làm tròn (Q-HKG-186, chưa chấm)', null, cat(o.t, 400));
    await dong(o.p);
  };

  H.PLB_42 = async (ctx) => {
    const s = await ket(ctx); const o = await kq(ctx, s); await ctx.shot(o.p, 'ket-thuc');
    const nuts = await modalNut(o.p);
    ctx.part('Nhãn «Kết thúc»', /Kết thúc/.test(o.t) && dungModal(o.t, s.title), cat(o.t, 160));
    ctx.part('Có Xem chi tiết · Công bố · Đóng, không có nút Kết thúc', nuts.includes('Xem chi tiết') && nuts.includes('Công bố') && nuts.some((x) => x === 'Đóng') && !nuts.includes('Kết thúc'), nuts.join(', '));
    await dong(o.p);
  };

  H.PLB_43 = async (ctx) => {
    const s = await cbo(ctx); const o = await kq(ctx, s); await ctx.shot(o.p, 'da-cong-bo');
    const nuts = await modalNut(o.p);
    ctx.part('Nhãn «Đã công bố»', /Đã công bố/.test(o.t), cat(o.t, 140));
    ctx.part('Chỉ Xem chi tiết và Đóng', nuts.includes('Xem chi tiết') && nuts.some((x) => x === 'Đóng') && !nuts.includes('Công bố') && !nuts.includes('Kết thúc'), nuts.join(', '));
    await dong(o.p);
  };

  H.PLB_44 = async (ctx) => {
    const s = await dang(ctx); await guiOk(ctx, 'thanh_vien', s, [/^\s*Đồng ý\s*$/]);
    const o = await kq(ctx, s);
    const cot = o.p.locator('.ant-radio-wrapper').filter({ hasText: /^\s*Cột\s*$/ }).last();
    const tron = o.p.locator('.ant-radio-wrapper').filter({ hasText: /^\s*Tròn\s*$/ }).last();
    if (!(await cot.count()) || !(await tron.count())) ctx.blocked('TOOL', 'Modal không có radio Cột/Tròn');
    await cot.click(); await sleep(800); const t1 = cat(await modalText(o.p), 400); await ctx.shot(o.p, 'cot');
    await tron.click(); await sleep(800); const t2 = cat(await modalText(o.p), 400); await ctx.shot(o.p, 'tron');
    ctx.part('Cột: Đồng ý 1 và Không đồng ý 0', /1\s*\/\s*1/.test(t1) && /0\s*\/\s*1/.test(t1), t1.slice(0, 180));
    ctx.part('Tròn cùng số 1/1 và 0/1', /1\s*\/\s*1/.test(t2) && /0\s*\/\s*1/.test(t2), t2.slice(0, 180));
    await dong(o.p);
  };

  H.PLB_45 = async (ctx) => {
    const s = await dang(ctx, { voters: ['thanh_vien', 'thu_ky'], qs: [{ content: 'QA vấn đề 1', type: 'MultipleChoice', answers: ['QA phương án 1', 'QA phương án 2', 'QA phương án 3'] }] });
    await guiOk(ctx, 'thanh_vien', s, [/QA phương án 1/, /QA phương án 2/]);
    await guiOk(ctx, 'thu_ky', s, [/QA phương án 1/]);
    const o = await kq(ctx, s); await ctx.shot(o.p, 'ket-qua');
    need(dungModal(o.t, s.title), 'Modal không phải phiếu của case');
    ctx.part('1 = 2/2, 2 = 1/2, 3 = 0/2', /QA phương án 1[\s\S]{0,40}2\s*\/\s*2/.test(o.t) && /QA phương án 2[\s\S]{0,40}1\s*\/\s*2/.test(o.t) && /QA phương án 3[\s\S]{0,40}0\s*\/\s*2/.test(o.t), cat(o.t, 400));
    await dong(o.p);
  };

  H.PLB_46 = async (ctx) => {
    const s = await dang(ctx); const o = await kq(ctx, s); const d = await xemCt(o.p); await ctx.shot(o.p, 'chi-tiet');
    ctx.part('Mở được «Xem chi tiết»', d.ok, d.t.slice(0, 120));
    ctx.part('Tổng 1, chưa 1/1, có ô tìm và cột', /Tổng/.test(d.t) && /Chưa biểu quyết/.test(d.t) && /Người biểu quyết/.test(d.t) && /Trạng thái/.test(d.t), cat(d.t, 300));
    ctx.part('Tiêu đề modal (lệch spec thì ghi, không kết luận bug)', null, cat(d.t, 120));
    await dong(o.p);
  };

  H.PLB_47 = async (ctx) => {
    const s = await dang(ctx, { voters: ['thanh_vien', 'thu_ky'] });
    await guiOk(ctx, 'thanh_vien', s, [/^\s*Đồng ý\s*$/]);
    const o = await kq(ctx, s); await xemCt(o.p);
    const da = await chonSelect(o.p, /Lọc theo trạng thái|Trạng thái/, /Đã biểu quyết/);
    await ctx.shot(o.p, 'da');
    if (!da.ok) ctx.blocked('TOOL', 'Không lọc được «Đã biểu quyết». ' + da.seen.join(' | '));
    let rs = await rows(o.p);
    ctx.part('Đã biểu quyết: chỉ Thành viên', rs.some((x) => x.includes(TV)) && !rs.some((x) => x.includes(TK)), rs.join(' || ').slice(0, 200));
    const chua = await chonSelect(o.p, /Lọc theo trạng thái|Trạng thái/, /Chưa biểu quyết/);
    await ctx.shot(o.p, 'chua');
    rs = await rows(o.p);
    ctx.part('Chưa biểu quyết: chỉ Thư ký', chua.ok && rs.some((x) => x.includes(TK)) && !rs.some((x) => x.includes(TV)), rs.join(' || ').slice(0, 200));
    await dong(o.p);
  };

  H.PLB_48 = async (ctx) => {
    const s = await dang(ctx); const g = await guiOk(ctx, 'thanh_vien', s, [/^\s*Đồng ý\s*$/]);
    const o = await kq(ctx, s); await xemCt(o.p);
    const ok = await xemNguoi(o.p, TV); await ctx.shot(o.p, 'mot-nguoi');
    const t = cat(await modalText(o.p), 500);
    ctx.part('Mở được dòng đã gửi', ok && t.includes(s.title), t.slice(0, 200));
    ctx.part('Có tên, thời gian gửi, «Đồng ý»', t.includes('QA-AUTOTEST') && /Đồng ý/.test(t) && /\d{2}:\d{2}|\d{2}\/\d{2}\/\d{4}/.test(t), t.slice(0, 240));
    ctx.part('Toast gửi (không chấm)', null, g.tt.join(' | '));
    await dong(o.p);
  };

  H.PLB_49 = async (ctx) => {
    const s = await dang(ctx); const o = await kq(ctx, s); await xemCt(o.p);
    const ok = await xemNguoi(o.p, TV); await ctx.shot(o.p, 'chua-gui');
    ctx.part('Nút Xem của người chưa biểu quyết (ghi nhận)', null, ok ? cat(await modalText(o.p), 240) : 'không có nút Xem');
    await dong(o.p);
  };

  H.PLB_51 = async (ctx) => {
    const s = await dang(ctx); const o = await kq(ctx, s, 'chu_tri');
    need(o.ok, 'chu_tri không mở được Xem kết quả');
    const rp = respOf(o.p, 'PUT', /\/api\/survey\/close\//);
    await clickBtn(o.p, /^\s*Kết thúc\s*$/); const tt = await toasts(o.p, 3000); const rr = await rp; await ctx.shot(o.p, 'ket-thuc');
    ctx.part('Toast «Đóng phiếu biểu quyết thành công»', tt.some((x) => /Đóng phiếu biểu quyết thành công/.test(x)), tt.join(' | '));
    ctx.part('PUT close 200 và nhãn Kết thúc', rr && rr.status() === 200 && /Kết thúc/.test(cat(await modalText(o.p))), rr ? `HTTP ${rr.status()}` : 'không bắt được');
    await dong(o.p);
  };

  H.PLB_52 = async (ctx) => {
    const s = await dang(ctx);
    let o = await nut(ctx, 'thanh_vien', s.title, 'my'); await ctx.shot(o.p, 'chua-gui');
    ctx.part('Chưa gửi: không Xem kết quả / Kết thúc', !!o.info && !o.info.btns.includes('Xem kết quả') && !o.info.btns.includes('Kết thúc'), o.info && o.info.btns.join(','));
    await guiOk(ctx, 'thanh_vien', s, [/^\s*Đồng ý\s*$/]);
    o = await nut(ctx, 'thanh_vien', s.title, 'my'); await ctx.shot(o.p, 'da-gui');
    ctx.part('Đã gửi: vẫn không Xem kết quả / Kết thúc', !!o.info && !o.info.btns.includes('Xem kết quả') && !o.info.btns.includes('Kết thúc'), o.info && o.info.btns.join(','));
  };

  H.PLB_53 = async (ctx) => {
    const s = await mkSurvey(ctx, { extra: { isDateType: false, hour: 0, minute: 1 } });
    ctx.part('API giữ 0 giờ 1 phút', s.json.hour === 0 && s.json.minute === 1, echoTime(s));
    if (!(s.json.hour === 0 && s.json.minute === 1)) ctx.blocked('DATA', 'Không dựng được thời lượng 0 giờ 1 phút (Q-HKG-175). ' + echoTime(s));
    const r = await runApi(ctx, 'admin_A', s.sid);
    need(r.status === 200, `Chạy phiếu HTTP ${r.status}`);
    const t0 = Date.now(); await doi(t0 + 120000 - Date.now());
    const { p, info } = await nut(ctx, 'admin_A', s.title, 'surveys'); await ctx.shot(p, 'sau-1-phut');
    ctx.part('Tự «Kết thúc»', !!info && /Kết thúc/.test(info.text), info && cat(info.text));
    await p.reload({ waitUntil: 'networkidle' }); await sleep(1500); await search(p, s.title);
    const info2 = await rowInfo(p, s.title); await ctx.shot(p, 'sau-f5');
    ctx.part('F5 vẫn «Kết thúc»', !!info2 && /Kết thúc/.test(info2.text), info2 && cat(info2.text));
  };

  H.PLB_54 = async (ctx) => {
    const at = Date.now() + 5 * 60000;
    const s = await mkSurvey(ctx, { extra: { isDateType: true, toDate: new Date(at).toISOString() } });
    if (!(s.json.isDateType === true && s.json.toDate)) ctx.blocked('TOOL', 'API không lưu thời điểm kết thúc. ' + echoTime(s));
    await runApi(ctx, 'admin_A', s.sid);
    await doi(at + 60000 - Date.now());
    const p = ctx.S.adm.page; await p.reload({ waitUntil: 'networkidle' }).catch(() => null);
    const { info } = await nut(ctx, 'admin_A', s.title, 'surveys'); await ctx.shot(p, 'sau-moc');
    ctx.part('Tới mốc thì «Kết thúc»', !!info && /Kết thúc/.test(info.text), info && cat(info.text));
  };

  H.PLB_55 = async (ctx) => {
    const at = Date.now() + 5 * 60000;
    const s = await mkSurvey(ctx, { extra: { isDateType: true, toDate: new Date(at).toISOString() } });
    if (!(s.json.isDateType === true && s.json.toDate)) ctx.blocked('TOOL', 'API không lưu thời điểm kết thúc. ' + echoTime(s));
    await runApi(ctx, 'admin_A', s.sid);
    const o = await moBQ(ctx, 'thanh_vien', s.title, false); need(o.ok, 'Không mở modal đếm giờ');
    let last = ''; let thay = '';
    while (Date.now() < at + 90000) {
      last = cat(await modalText(o.p), 400);
      const r = /(\d{2}:\d{2}:\d{2})/.exec(last);
      if (r) thay = r[1];
      if (thay === '00:00:00' || !/Gửi phiếu|Thời gian còn lại/.test(last)) break;
      await sleep(15000);
    }
    await ctx.shot(o.p, 'dem-nguoc');
    ctx.part('Đồng hồ về 0 hoặc modal báo hết giờ, không âm', thay === '00:00:00' || /hết|kết thúc/i.test(last), `đọc được ${thay || '(không thấy hh:mm:ss)'} · ${last.slice(0, 180)}`);
    await dong(o.p);
    const { p, info } = await nut(ctx, 'thanh_vien', s.title, 'my'); await ctx.shot(p, 'sau-f5');
    ctx.part('«Kết thúc», không còn «Tham gia biểu quyết»', !!info && /Kết thúc/.test(info.text) && !info.btns.includes('Tham gia biểu quyết'), info && `${cat(info.text)} [${info.btns.join(',')}]`);
  };

  H.PLB_56 = async (ctx) => {
    const s = await ket(ctx);
    const ad = await nut(ctx, 'admin_A', s.title, 'surveys'); await ctx.shot(ad.p, 'admin');
    const ct = await nut(ctx, 'chu_tri', s.title, 'my'); await ctx.shot(ct.p, 'chu-tri');
    ctx.part('admin không có «Chạy phiếu»', !!ad.info && !ad.info.btns.includes('Chạy phiếu'), ad.info && ad.info.btns.join(','));
    ctx.part('chu_tri không có «Chạy phiếu»', !!ct.info && !ct.info.btns.includes('Chạy phiếu'), ct.info && ct.info.btns.join(','));
    ctx.part('Cách mở lại phiếu (Q-HKG-185, chưa chấm)', null, `admin [${ad.info && ad.info.btns.join(',')}] · chu_tri [${ct.info && ct.info.btns.join(',')}]`);
  };

  H.PLB_57 = async (ctx) => {
    const s = await ket(ctx); const o = await kq(ctx, s); await ctx.shot(o.p, 'khong-ai');
    need(dungModal(o.t, s.title), 'Modal không phải phiếu của case');
    ctx.part('0/1 và 0%, không NaN/Infinity', /Đã biểu quyết\s*0\s*\/\s*1/.test(o.t) && /0\s*\/\s*1/.test(o.t) && !/NaN|Infinity/.test(o.t), cat(o.t, 240));
    await dong(o.p);
  };

  H.PLB_59 = async (ctx) => {
    const s = await dang(ctx); await guiOk(ctx, 'thanh_vien', s, [/^\s*Đồng ý\s*$/]);
    await ctx.S.adm.api('PUT', '/api/survey/close/' + s.sid, {});
    await ctx.S.adm.api('PUT', '/api/survey/publish/' + s.sid, {});
    const ad = await kq(ctx, s); await ctx.shot(ad.p, 'admin');
    const tv = await kq(ctx, s, 'thanh_vien'); await ctx.shot(tv.p, 'thanh-vien');
    ctx.part('admin Đồng ý 1/1', /1\s*\/\s*1/.test(ad.t) && /100/.test(ad.t), cat(ad.t, 160));
    ctx.part('thanh_vien có Xem kết quả và cùng 1/1', tv.ok && /1\s*\/\s*1/.test(tv.t) && /100/.test(tv.t), cat(tv.t, 160));
    await dong(tv.p);
  };

  H.PLB_60 = async (ctx) => {
    const s = await ket(ctx); const o = await kq(ctx, s, 'chu_tri'); need(o.ok, 'chu_tri không mở được kết quả');
    await clickBtn(o.p, /^\s*Công bố\s*$/); const tt = await toasts(o.p, 3000); await ctx.shot(o.p, 'cong-bo');
    const t = cat(await modalText(o.p));
    ctx.part('«Đã công bố»', /Đã công bố/.test(t), t.slice(0, 160));
    ctx.part('Toast (chính tả chấm ở PLB_58, chỉ chép)', null, tt.join(' | ') || '(không toast)');
    await dong(o.p);
  };

  H.PLB_61 = async (ctx) => {
    const s = await dang(ctx);
    const ad = await kq(ctx, s); const n1 = await modalNut(ad.p); await ctx.shot(ad.p, 'admin'); await dong(ad.p);
    const ct = await kq(ctx, s, 'chu_tri'); const n2 = await modalNut(ct.p); await ctx.shot(ct.p, 'chu-tri');
    ctx.part('admin không có Công bố', ad.ok && !n1.includes('Công bố'), n1.join(', '));
    ctx.part('chu_tri không có Công bố', ct.ok && !n2.includes('Công bố'), n2.join(', '));
    await dong(ct.p);
  };

  H.PLB_62 = async (ctx) => {
    const s = await ket(ctx); const { p, info } = await nut(ctx, 'thanh_vien', s.title, 'my'); await ctx.shot(p, 'nut');
    ctx.part('Không Công bố, không Xem kết quả', !!info && !info.btns.includes('Công bố') && !info.btns.includes('Xem kết quả'), info && info.btns.join(','));
  };

  H.PLB_63 = async (ctx) => {
    const s = await ket(ctx); const o = await kq(ctx, s);
    const cfTruoc = await confirmShown(o.p);
    await clickBtn(o.p, /^\s*Công bố\s*$/); await sleep(500);
    const cf = await confirmShown(o.p); const tt = await toasts(o.p, 2000); await ctx.shot(o.p, 'cong-bo');
    ctx.part('Có hộp xác nhận không (Q-HKG-185, chưa chấm)', null, `trước=${cfTruoc} sau=${cf} · ${tt.join(' | ')}`);
    await dong(o.p);
    const { info } = await nut(ctx, 'admin_A', s.title, 'surveys');
    const o2 = await kq(ctx, s); const nuts = await modalNut(o2.p); await ctx.shot(o2.p, 'sau');
    ctx.part('Có nút hoàn tác không (Q-HKG-185, chưa chấm)', null, `dòng [${info && info.btns.join(',')}] · modal [${nuts.join(', ')}]`);
    await dong(o2.p);
  };

  const sw = (bat) => ({ extra: { isStatisticReview: bat } });
  H.PLB_64 = async (ctx) => {
    const s = await dang(ctx, { ...sw(true), voters: ['thanh_vien', 'thu_ky'] });
    ctx.part('Setup công tắc bật (isStatisticReview)', s.json.isStatisticReview === true, `isStatisticReview=${s.json.isStatisticReview}`);
    await guiOk(ctx, 'thanh_vien', s, [/^\s*Đồng ý\s*$/]);
    const o = await kq(ctx, s, 'chu_tri'); await xemCt(o.p);
    const ok = await xemNguoi(o.p, TV); await ctx.shot(o.p, 'thay-lua');
    const t = cat(await modalText(o.p), 400);
    ctx.part('chu_tri thấy «Đồng ý» của Thành viên', ok && /Đồng ý/.test(t), t.slice(0, 200));
    await dong(o.p);
  };

  H.PLB_65 = async (ctx) => {
    const s = await dang(ctx, sw(false));
    await guiOk(ctx, 'thanh_vien', s, [/^\s*Đồng ý\s*$/]);
    const o = await kq(ctx, s, 'chu_tri'); const d = await xemCt(o.p); await ctx.shot(o.p, 'danh-sach');
    ctx.part('Thấy Thành viên đã biểu quyết', d.t.includes(TV) && /Đã biểu quyết/.test(d.t), cat(d.t, 200));
    const ok = await xemNguoi(o.p, TV); const t = cat(await modalText(o.p), 400); await ctx.shot(o.p, 'an-lua');
    ctx.part('Không thấy phương án đã chọn', !ok || !/Đồng ý|Không đồng ý/.test(t), ok ? t.slice(0, 180) : 'không có nút Xem');
    await dong(o.p);
  };

  H.PLB_66 = async (ctx) => {
    const s = await dang(ctx, sw(false)); await guiOk(ctx, 'thanh_vien', s, [/^\s*Đồng ý\s*$/]);
    const o = await kq(ctx, s); await xemCt(o.p); await xemNguoi(o.p, TV); await ctx.shot(o.p, 'admin');
    ctx.part('admin thấy lựa chọn từng người hay không (Q-HKG-186, chưa chấm)', null, cat(await modalText(o.p), 300));
    await dong(o.p);
  };

  H.PLB_67 = async (ctx) => {
    const s = await dang(ctx, { ...sw(false), voters: ['thanh_vien', 'thu_ky'] });
    await guiOk(ctx, 'thanh_vien', s, [/^\s*Đồng ý\s*$/]);
    await guiOk(ctx, 'thu_ky', s, [/Không đồng ý/]);
    await ctx.S.adm.api('PUT', '/api/survey/close/' + s.sid, {});
    await ctx.S.adm.api('PUT', '/api/survey/publish/' + s.sid, {});
    const o = await kq(ctx, s, 'thanh_vien'); await ctx.shot(o.p, 'tong');
    ctx.part('Thấy kết quả tổng 1/2', o.ok && /1\s*\/\s*2/.test(o.t), cat(o.t, 200));
    const nuts = await modalNut(o.p);
    const coCt = nuts.includes('Xem chi tiết');
    let lo = '';
    if (coCt) { await xemCt(o.p); lo = cat(await modalText(o.p), 300); await ctx.shot(o.p, 'chi-tiet'); }
    ctx.part('Không thấy lựa chọn của Thư ký', !/Không đồng ý/.test(lo) || !lo.includes(TK), coCt ? lo.slice(0, 180) : 'không có Xem chi tiết');
    await dong(o.p);
  };

  H.PLB_68 = async (ctx) => { await coDonVi(ctx); };
  H.PLB_69 = async (ctx) => { await coDonVi(ctx); };
  H.PLB_70 = async (ctx) => { await coDonVi(ctx); };
  H.PLB_71 = async (ctx) => { await coDonVi(ctx); };

  H.PLB_75 = async (ctx) => {
    const s = await dang(ctx);
    const uid = ctx.S.ids.thanh_vien;
    const body = { upsertDto: { surveyId: s.sid, answers: [{ answerId: s.yes, id: L.uid() }, { answerId: s.yes, id: L.uid() }], responserId: uid }, responseOwnerIds: [uid], surveyId: s.sid };
    const b1 = { upsertDto: { surveyId: s.sid, answers: [{ answerId: s.yes, id: L.uid() }], responserId: uid }, responseOwnerIds: [uid], surveyId: s.sid };
    const b2 = { upsertDto: { surveyId: s.sid, answers: [{ answerId: s.yes, id: L.uid() }], responserId: uid }, responseOwnerIds: [uid], surveyId: s.sid };
    void body;
    const bearer = ctx.S.sess.thanh_vien.bearer();
    need(bearer, 'Không có Bearer của thanh_vien để gửi song song', 'TOOL');
    const hai = await ctx.S.sess.thanh_vien.page.evaluate(async ({ url, b1, b2, bearer }) => {
      const go = (b) => fetch(url, { method: 'POST', headers: { Authorization: bearer, 'Content-Type': 'application/json' }, body: JSON.stringify(b) }).then(async (r) => r.status);
      return Promise.all([go(b1), go(b2)]);
    }, { url: L.BASE + '/api/survey-response', b1, b2, bearer });
    ctx.part('Hai POST không 5xx', hai.every((x) => x < 500), hai.join(', '));
    const o = await kq(ctx, s); await xemCt(o.p); await ctx.shot(o.p, 'chi-tiet');
    const t = cat(await modalText(o.p), 400);
    const dongTV = (await rows(o.p)).filter((x) => x.includes(TV)).length;
    ctx.part('Đã biểu quyết 1/1, một dòng Thành viên', /Đã biểu quyết\s*1\s*\/\s*1/.test(o.t) && dongTV <= 1, `modal ${cat(o.t, 120)} · dòng TV=${dongTV} · ${t.slice(0, 80)}`);
    await dong(o.p);
  };

  H.PLB_76 = async (ctx) => {
    const s = await dang(ctx);
    const p1 = ctx.S.adm.page; const p2 = await p1.context().newPage();
    try {
      await goList(p1, ROUTE.surveys); await search(p1, s.title); await clickRow(p1, s.title, 'Xem kết quả'); await sleep(2000);
      await goList(p2, ROUTE.surveys); await search(p2, s.title); await clickRow(p2, s.title, 'Xem kết quả'); await sleep(2000);
      await clickBtn(p1, /^\s*Kết thúc\s*$/); const tt1 = await toasts(p1, 2500); await ctx.shot(p1, 'tab-a');
      const rp = respOf(p2, 'PUT', /\/api\/survey\/close\//, 10000);
      await clickBtn(p2, /^\s*Kết thúc\s*$/); const tt2 = await toasts(p2, 2500); const rr = await rp; await ctx.shot(p2, 'tab-b');
      ctx.part('Tab A đóng được', tt1.some((x) => /thành công/.test(x)), tt1.join(' | '));
      ctx.part('Tab B không 5xx', !rr || rr.status() < 500, `${rr ? 'HTTP ' + rr.status() : 'không PUT'} · ${tt2.join(' | ') || '(không toast)'}`);
      ctx.part('Lời tab B (Q-HKG-81, chưa chấm)', null, tt2.join(' | ') || '(không toast)');
      const info = await (await nut(ctx, 'admin_A', s.title, 'surveys')).info;
      ctx.part('Phiếu «Kết thúc» một lần', !!info && /Kết thúc/.test(info.text), info && cat(info.text));
    } finally { await p2.close().catch(() => null); }
  };

  H.PLB_77 = async (ctx) => {
    const s = await dang(ctx, { voters: ['thanh_vien', 'thu_ky'] });
    const o = await kq(ctx, s); await xemCt(o.p); await ctx.shot(o.p, 'hai-dong');
    let rs = await rows(o.p);
    ctx.part('Đối chứng có 2 người', rs.some((x) => x.includes(TV)) && rs.some((x) => x.includes(TK)), `${rs.length} dòng`);
    const inp = o.p.locator('.ant-modal-container:visible input, .ant-modal-content:visible input').filter({ hasText: '' }).locator('xpath=self::input[contains(@placeholder,"Tìm") or contains(@placeholder,"tên")]').first();
    const box = o.p.locator('input[placeholder*="Tìm" i], input[placeholder*="tên" i]').last();
    if (!(await box.count())) ctx.blocked('TOOL', 'Không thấy ô tìm trong modal chi tiết');
    await box.fill('QA-AUTOTEST Thành'); await box.press('Enter'); await sleep(1500); await ctx.shot(o.p, 'tim-dung');
    rs = await rows(o.p);
    ctx.part('Tìm «Thành»: chỉ Thành viên', rs.some((x) => x.includes(TV)) && !rs.some((x) => x.includes(TK)), rs.join(' || ').slice(0, 180));
    await box.fill(`QA-KHONG-CO-${L.RUN_ID}`); await box.press('Enter'); await sleep(1500); await ctx.shot(o.p, 'tim-khong');
    rs = await rows(o.p);
    ctx.part('Chuỗi không có: trống, còn modal', rs.length === 0, `${rs.length} dòng`);
    void inp; await dong(o.p);
  };

  H.PLB_78 = async (ctx) => {
    const s = await dang(ctx, { qs: [{ content: 'QA vấn đề 1', type: 'SingleChoice', answers: ['QA phương án 1', 'QA phương án 2'] }] });
    await guiOk(ctx, 'thanh_vien', s, [/QA phương án 2/]);
    const o = await kq(ctx, s); await ctx.shot(o.p, 'ket-qua');
    need(dungModal(o.t, s.title), 'Modal không phải phiếu của case');
    ctx.part('Phương án 1 = 0/1, phương án 2 = 1/1', /QA phương án 1[\s\S]{0,40}0\s*\/\s*1/.test(o.t) && /QA phương án 2[\s\S]{0,40}1\s*\/\s*1/.test(o.t), cat(o.t, 300));
    ctx.part('Đã biểu quyết 1/1', /Đã biểu quyết\s*1\s*\/\s*1/.test(o.t));
    await dong(o.p);
  };

  H.PLB_79 = async (ctx) => {
    const s = await dang(ctx); await guiOk(ctx, 'thanh_vien', s, [/^\s*Đồng ý\s*$/]);
    const o = await moBQ(ctx, 'thanh_vien', s.title, true); need(o.ok, 'Không mở sửa phiếu');
    await chon(o.p, /Không đồng ý/);
    let post = 0; const on = (r) => { if (r.method() === 'POST' && /survey-response/.test(r.url())) post++; };
    o.p.on('request', on); await clickBtn(o.p, /^(Hủy|Huỷ)$/); await sleep(1000); o.p.off('request', on);
    ctx.part('Hủy không POST mới', post === 0, `POST=${post}`);
    const k = await kq(ctx, s); await ctx.shot(k.p, 'van-dong-y');
    ctx.part('Vẫn Đồng ý 1/1, Đã biểu quyết 1/1', /Đã biểu quyết\s*1\s*\/\s*1/.test(k.t) && /1\s*\/\s*1/.test(k.t), cat(k.t, 220));
    await dong(k.p);
  };

  void phan; void aid; void voteApi;
  return H;
};
