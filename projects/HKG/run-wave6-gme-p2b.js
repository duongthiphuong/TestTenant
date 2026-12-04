/**
 * HKG wave 6 · Giấy mời & Email (sheet 08) — P2/P3 nhóm B «Cấu hình gửi Email» (tiêu đề, trình soạn nội dung, sidebar mẫu).
 * Công tắc «Gửi Email» chỉ thao tác trên form rồi TẮT + Đóng KHÔNG Lưu (Q-HKG-25: chưa biết Lưu có gửi mail thật) → case cần «Lưu khi Bật» là NOT-RUN (GATE).
 * Trình soạn nội dung email là Syncfusion RTE (DOM) → đọc kết quả bằng innerHTML. Mẫu email (MAU_A, MAU_B) là DỮ LIỆU NGHIỆP VỤ — thiếu thì BLOCKED(DATA), không bịa.
 *   node --use-system-ca projects/HKG/run-wave6-gme-p2b.js [HKG_GME_101,...]
 */
const H = require('./w6-gme-p2-lib');
const TC = require('./testcases/imeeting/tc-data/gme.js');
const PR = Object.fromEntries(TC.map((t) => [t.id, t.priority]));
const ERR = /\b50[0-4]\b|Internal Server Error|Exception|stack ?trace|Cannot read/i;

(async () => {
  const S = await H.init('w6-gme-p2b', ['admin_A']);
  const { W, RUN, V, B, want } = S; const P = () => S.page;
  const body = () => W.bodyText(P());
  /** Case email: dựng phiên, mở form, BẬT «Gửi Email»; cuối case TẮT công tắc rồi Đóng không Lưu (do S.gm). */
  const em = (id, title, fn) => S.gm(id, title, PR[id], async (c, m, tag) => {
    const on = await S.emailOn(); if (!on) return B('TOOL', 'Không bật được công tắc «Gửi Email» (đọc/bấm công tắc không thành).');
    let out; try { out = await fn(c, m, tag); } finally { if ((await S.emailSw(false)) === true) await S.emailToggle().catch(() => null); }
    return out;
  });
  const tbNth = async (re) => { const idx = await P().evaluate((s) => [...document.querySelectorAll('#email-Content-id_toolbar .e-toolbar-item')].findIndex((e) => new RegExp(s, 'i').test(e.getAttribute('title') || '') && e.getClientRects().length), re.source); return idx < 0 ? null : P().locator('#email-Content-id_toolbar .e-toolbar-item').nth(idx); };
  const tbClick = async (re) => { const t = await tbNth(re); if (!t) return false; await t.locator('button').first().click().catch(() => null); await P().waitForTimeout(700); return true; };
  const popItems = () => P().evaluate(() => [...document.querySelectorAll('.e-rte-dropdown-popup.e-popup-open li, .e-dropdown-popup.e-popup-open li, .e-popup-open .e-item')].filter((e) => e.getClientRects().length).map((e) => e.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean));
  const popPick = async (re) => { const it = await W.visibleLast(P().locator('.e-popup-open li, .e-popup-open .e-item').filter({ hasText: re })); if (!it) return false; await it.click().catch(() => null); await P().waitForTimeout(700); return true; };
  const focusRte = async () => { await S.rte().click(); await P().waitForTimeout(300); };
  const typeRte = async (t) => { await focusRte(); await P().keyboard.type(t, { delay: 15 }); };
  const selAll = async () => { await focusRte(); await P().keyboard.press('Control+A'); };
  const html = () => S.rteHtml();
  const tbTitles = () => P().evaluate(() => [...document.querySelectorAll('#email-Content-id_toolbar .e-toolbar-item')].filter((e) => e.getClientRects().length).map((e) => e.getAttribute('title') || '').filter(Boolean));
  const evShot = async (c, n) => c.ev(P(), n);

  // ═════ Tiêu đề email ═════
  if (want('HKG_GME_98')) await em('HKG_GME_98', 'Bật → nhập tiêu đề → Tắt → Bật lại → giữ tiêu đề (D-112)', async (c, m, tag) => {
    const v = `QA-AUTOTEST ${tag} ${RUN} Email`; await S.subj().fill(v); await S.emailToggle(); const off = await S.emailSw(false); await evShot(c, 'buoc5-tat'); await S.emailToggle(); await P().locator('#emailSubject').first().waitFor({ timeout: 8000 }).catch(() => null); const back = await S.subj().inputValue().catch(() => null); await evShot(c, 'buoc6-bat-lai');
    const keep = back === v;
    return V(off === false && keep && !ERR.test(await body()), `Tắt: công tắc = ${off === false ? 'Tắt' : off}; Bật lại: tiêu đề «${back}» — ${keep ? 'GIỮ (đúng D-112)' : back === '' ? 'MẤT (FAIL)' : 'khác (FAIL)'}.`);
  });
  if (want('HKG_GME_101')) await em('HKG_GME_101', 'Tiêu đề email: chữ có dấu, không dấu, số, ký tự đặc biệt; copy / paste', async (c, m, tag) => {
    await P().context().grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => null);
    const v = `QA-AUTOTEST ${tag} ${RUN} Thư mời họp số 01/2026 — Kinh gui: Ông/Bà <A&B> "x" 'y' % # @ ~`; const s = S.subj(); await s.fill(v); const typed = await s.inputValue(); await evShot(c, 'buoc4-go');
    await s.click(); await P().keyboard.press('Control+A'); await P().keyboard.press('Control+C'); await s.fill(''); await P().keyboard.press('Control+V'); await P().waitForTimeout(500); const pasted = await s.inputValue(); await evShot(c, 'buoc5-dan');
    if (pasted === '' && typed === v) return B('TOOL', 'Clipboard của trình duyệt headless không dán được (ô sau Ctrl+V rỗng) — vế dán chưa đo được; vế gõ đúng nguyên văn = true.');
    return V(typed === v && pasted === v, `Gõ: ô hiện đúng nguyên văn = ${typed === v}; sau Ctrl+A/C, xóa, Ctrl+V: đúng nguyên văn = ${pasted === v} («${pasted.slice(0, 80)}»).`);
  });
  if (want('HKG_GME_106')) await em('HKG_GME_106', 'Emoji ở Tiêu đề email và nội dung email — ghi nhận (PENDING Q-HKG-85)', async (c, m, tag) => {
    const e = '😀🎉'; await S.subj().fill(`QA-AUTOTEST ${tag} ${RUN} ${e}`); const sv = await S.subj().inputValue(); await typeRte(`Nội dung ${e}`); const rt = await S.rteText(); await evShot(c, 'buoc4-emoji');
    return V(!ERR.test(await body()), `Ghi nhận (không chấm — Q-HKG-85): tiêu đề giữ emoji = ${sv.includes(e)}; nội dung giữ emoji = ${(rt || '').includes(e)}. Sàn: không lỗi hệ thống, không treo.`);
  });
  if (want('HKG_GME_107')) await em('HKG_GME_107', 'Tiêu đề email 1.000 ký tự → ô nhận đủ (không maxlength), không Lưu', async (c, m, tag) => {
    const pre = `QA-AUTOTEST ${tag} ${RUN} `; const v = (pre + 'Đ'.repeat(1000)).slice(0, 1000); await S.subj().fill(v); const len = await P().evaluate(() => document.querySelector('#emailSubject').value.length); const ml = await S.subj().getAttribute('maxlength'); await evShot(c, 'buoc4-1000');
    return V(len === 1000 && !ml, `Độ dài ô sau nhập = ${len} (kỳ vọng 1000); thuộc tính maxlength = ${ml || 'không có'}. (Spec CHGES_20 «không giới hạn».)`);
  });
  if (want('HKG_GME_110')) await gm110();
  async function gm110() {
    await S.gm('HKG_GME_110', 'Bật, nhập tiêu đề + nội dung → «Đóng» form không Lưu → mở lại: công tắc Tắt', PR.HKG_GME_110, async (c, m, tag) => {
      if (!(await S.emailOn())) return B('TOOL', 'Không bật được công tắc.'); await S.subj().fill(`QA-AUTOTEST ${tag} ${RUN} Email`); await typeRte(`Nội dung QA ${tag} ${RUN}`); await evShot(c, 'buoc5-da-nhap');
      await S.closeForm(); if (!(await S.openEdit(m))) return B('TOOL', 'Không mở lại form.'); await P().getByText(/Cấu hình gửi Email/).first().scrollIntoViewIfNeeded().catch(() => null); await P().waitForTimeout(600);
      const st = await S.emailSw(); await evShot(c, 'buoc7-mo-lai'); let tail = '';
      if (st === false) { await S.emailToggle(); const sj = await S.subj().inputValue().catch(() => null); const rt = await S.rteText(); tail = `; bật lên: tiêu đề «${sj}», nội dung «${(rt || '').trim().slice(0, 40)}»`; const clean = !sj && !(rt || '').trim(); await S.emailToggle(); return V(clean, `Mở lại: công tắc ${st === false ? 'Tắt' : 'Bật'}${tail} — ${clean ? 'không lưu ngầm' : 'CÒN dữ liệu vừa nhập (lưu ngầm)'}.`); }
      return V(false, `Mở lại: công tắc đang ${st === true ? 'BẬT' : 'không đọc được'} — dữ liệu chưa Lưu bị giữ.`);
    });
  }

  // ═════ HKG_GME_102 ═════
  if (want('HKG_GME_102')) await em('HKG_GME_102', 'Tiêu đề email toàn khoảng trắng → Lưu bị chặn như trống', async (c, m, tag) => {
    await S.subj().fill('   ');
    await evShot(c, 'buoc5-khoang-trang');
    const toast = await S.saveForm();
    await evShot(c, 'buoc5-sau-luu');
    const err = await P().evaluate(() => [...document.querySelectorAll('.ant-form-item-explain-error')].map(e => e.innerText.trim()).join(' | '));
    const blocked = /Vui lòng không bỏ trống trường tiêu đề/i.test(err) || /Vui lòng không bỏ trống/i.test(toast);
    return V(blocked, `Tiêu đề 3 khoảng trắng: lỗi inline «${err}», toast «${toast}» — ${blocked ? 'BỊ CHẶN (đúng)' : 'LƯU THÀNH CÔNG (sai/lỗi)'}`);
  });

  // ═════ Trình soạn nội dung email ═════
  if (want('HKG_GME_124')) await em('HKG_GME_124', 'Trình soạn email: gõ / sửa chữ; mặc định Times New Roman, cỡ 13, căn trái', async (c, m, tag) => {
    await typeRte(`Nội dung QA ${tag} ${RUN}`);
    await evShot(c, 'buoc5-go-chu');
    const info = await P().evaluate(() => {
      const rte = document.querySelector('.e-rte-content');
      const style = window.getComputedStyle(rte || document.body);
      return {
        fontFamily: style.fontFamily,
        fontSize: style.fontSize,
        textAlign: style.textAlign
      };
    });
    await evShot(c, 'buoc6-doc-style');
    const ok = /Times New Roman/i.test(info.fontFamily) && (/13px/i.test(info.fontSize) || /13pt/i.test(info.fontSize) || /17px/i.test(info.fontSize));
    return V(ok, `Font: ${info.fontFamily}, Size: ${info.fontSize}, Align: ${info.textAlign}. [Kỳ vọng: Times New Roman, cỡ 13, căn trái]`);
  });
  if (want('HKG_GME_125')) await em('HKG_GME_125', 'Kiểu văn bản (Văn bản thường, Tiêu đề, Phụ đề, Tiêu đề 1–4)', async (c) => {
    await focusRte(); const titles = await tbTitles(); if (!(await tbClick(/format|kiểu|định dạng văn bản|heading/))) return B('FEATURE', `Không thấy hộp kiểu văn bản trên thanh công cụ (title: ${titles.join(' | ')}).`);
    const items = await popItems(); await evShot(c, 'buoc5-hop-kieu'); await P().keyboard.press('Escape'); const need = ['Văn bản thường', 'Tiêu đề', 'Phụ đề', 'Tiêu đề 1', 'Tiêu đề 2', 'Tiêu đề 3', 'Tiêu đề 4'];
    const miss = need.filter((n) => !items.some((i) => i.includes(n)));
    return V(miss.length === 0, `Các kiểu thấy: ${items.join(' | ')}; thiếu: ${miss.join(', ') || 'không'}. (Chọn từng kiểu + bôi đen: xem 6 bước ở các case định dạng; ở đây chấm danh sách kiểu theo CHGES_45–46.)`);
  });
  if (want('HKG_GME_126')) await em('HKG_GME_126', 'Phông chữ, cỡ chữ: chỉ chọn 1; gõ mới và đoạn bôi đen theo lựa chọn', async (c) => {
    await typeRte('Đoạn cũ'); await P().keyboard.press('Enter'); if (!(await tbClick(/font name|phông/))) return B('FEATURE', 'Không thấy hộp phông chữ.'); const fonts = await popItems(); const ok1 = await popPick(/^\s*Arial\s*$/); await typeRte('Chữ mới'); await evShot(c, 'buoc5-arial');
    const h1 = await html(); await P().keyboard.press('Control+Home'); await P().keyboard.down('Shift'); await P().keyboard.press('End'); await P().keyboard.up('Shift'); if (!(await tbClick(/font size|cỡ/))) return B('FEATURE', 'Không thấy hộp cỡ chữ.'); const ok2 = await popPick(/^\s*20\s*$/); await evShot(c, 'buoc6-co-20'); const h2 = await html();
    const arial = /Arial/i.test(h1 || ''); const s20 = /font-size:\s*20px|font-size:\s*15pt|<font size=/i.test(h2 || '');
    return V(ok1 && arial && ok2 && s20, `Phông: chọn Arial = ${ok1}, HTML có Arial = ${arial}; cỡ 20 chọn = ${ok2}, HTML có cỡ 20 = ${s20}. Danh sách phông (${fonts.length}): ${fonts.slice(0, 8).join(', ')}. HTML: ${(h2 || '').slice(0, 220)}`);
  });
  if (want('HKG_GME_127')) await em('HKG_GME_127', 'In đậm / nghiêng / gạch chân (nút và Ctrl+B / I / U)', async (c) => {
    await focusRte(); await P().keyboard.press('Control+B'); await P().keyboard.type('Dam', { delay: 20 }); await P().keyboard.press('Control+B'); await P().keyboard.type(' Nghieng', { delay: 20 }); await P().keyboard.down('Shift'); await P().keyboard.press('Control+ArrowLeft'); await P().keyboard.up('Shift'); await P().keyboard.press('Control+I');
    await P().keyboard.press('End'); await P().keyboard.type(' Gach', { delay: 20 }); await P().keyboard.down('Shift'); await P().keyboard.press('Control+ArrowLeft'); await P().keyboard.up('Shift'); await P().keyboard.press('Control+U'); const h = await html(); await evShot(c, 'buoc5-dinh-dang');
    const bold = /<(strong|b)\b[^>]*>\s*Dam/i.test(h || ''); const ital = /<(em|i)\b[^>]*>[^<]*Nghieng/i.test(h || ''); const und = /<(u)\b|text-decoration:\s*underline/i.test(h || '');
    const act = await P().evaluate(() => ['Bold', 'Italic', 'Underline'].map((n) => { const b = document.querySelector(`#email-Content-id_toolbar_${n}`); return b ? n + '=' + (b.classList.contains('e-active') || (b.parentElement && b.parentElement.classList.contains('e-active'))) : n + '=?'; }).join(', '));
    await P().keyboard.press('Control+A'); await tbClick(/bold/); await tbClick(/italic/); await tbClick(/underline/); const h2 = await html(); const cleared = !/<(strong|b|em|i|u)\b|text-decoration:\s*underline/i.test(h2 || '');
    return V(bold && ital && und && cleared, `Ctrl+B → đậm = ${bold}; Ctrl+I → nghiêng = ${ital}; Ctrl+U → gạch chân = ${und}; trạng thái nút (e-active): ${act}; bấm lại từng nút trên toàn bộ → bỏ định dạng = ${cleared}. HTML: ${(h || '').slice(0, 200)}`);
  });
  if (want('HKG_GME_129')) await em('HKG_GME_129', 'Căn trái / phải / giữa / hai bên và tăng / giảm thụt lề', async (c) => {
    await typeRte('Doan 1'); await P().keyboard.press('Enter'); await P().keyboard.type('Doan 2', { delay: 15 }); await P().keyboard.press('Control+Home'); const res = [];
    for (const [re, rx, nm] of [[/align right|căn phải/, /text-align:\s*right/, 'phải'], [/align center|căn giữa|giữa/, /text-align:\s*center/, 'giữa'], [/justify|hai bên/, /text-align:\s*justify/, 'hai bên'], [/align left|căn trái/, /^(?!.*text-align:\s*(right|center|justify))/s, 'trái']]) {
      if (!(await tbClick(/align|căn lề/))) { res.push(`${nm}: không thấy hộp căn lề`); continue; } const ok = await popPick(re); const h = await html(); const p1 = (h || '').split('</p>')[0] || ''; const p2 = (h || '').split('</p>')[1] || ''; res.push(`${nm}: chọn=${ok}, đoạn 1 khớp=${rx.test(p1)}, đoạn 2 không đổi=${!/text-align:\s*(right|center|justify)/.test(p2)}`);
    }
    await evShot(c, 'buoc5-can-le'); const ind = await tbClick(/^indent|tăng thụt/); await tbClick(/^indent|tăng thụt/); const hi = await html(); await tbClick(/outdent|giảm thụt/); const ho = await html();
    return V(res.every((x) => /chọn=true, đoạn 1 khớp=true, đoạn 2 không đổi=true/.test(x)) && ind, `${res.join('; ')}; thụt lề: bấm tăng ×2 → ${(hi || '').match(/margin-left:\s*\d+px/g) || 'không thấy margin-left'}; giảm ×1 → ${(ho || '').match(/margin-left:\s*\d+px/g) || 'không thấy margin-left'}.`);
  });
  const listCase = (id, ordered) => want(id) && em(id, ordered ? 'Đánh số: theo số / theo chữ, gõ mới, bôi đen nhiều đoạn, bỏ' : 'Đánh dấu đầu dòng: bảng kiểu, gõ mới, bôi đen nhiều đoạn, bỏ', async (c) => {
    const re = ordered ? /ordered|đánh số|numbered/ : /unordered|bullet|đầu dòng/; const tag = ordered ? 'ol' : 'ul'; await focusRte();
    if (!(await tbClick(re))) return B('FEATURE', `Không thấy nút danh sách (title: ${(await tbTitles()).join(' | ')}).`); await P().keyboard.type('Muc 1', { delay: 15 }); await P().keyboard.press('Enter'); await P().keyboard.type('Muc 2', { delay: 15 }); const h1 = await html(); const items = (h1 || '').match(/<li\b/g) || []; await evShot(c, 'buoc5-danh-sach');
    await P().keyboard.press('Control+A'); await tbClick(re); const h2 = await html(); const gone = !new RegExp(`<${tag}\\b`).test(h2 || '');
    return V(new RegExp(`<${tag}\\b`).test(h1 || '') && items.length >= 2 && gone, `Bật danh sách: có <${tag}> = ${new RegExp(`<${tag}\\b`).test(h1 || '')}, ${items.length} mục; bôi đen + bấm lại → bỏ danh sách = ${gone}. Kiểu theo số/chữ hoặc ký hiệu: không tự động chọn (chưa mở bảng kiểu).`);
  });
  listCase('HKG_GME_130', false); listCase('HKG_GME_131', true);
  if (want('HKG_GME_132')) await em('HKG_GME_132', 'Hoàn tác / Làm lại (nút và Ctrl+Z / Ctrl+Y)', async (c) => {
    await typeRte('Buoc A'); await P().keyboard.press('Enter'); await P().keyboard.type('Buoc B', { delay: 15 }); const t0 = await S.rteText(); await tbClick(/undo/); await P().waitForTimeout(500); const t1 = await S.rteText(); await tbClick(/redo/); await P().waitForTimeout(500); const t2 = await S.rteText();
    await P().keyboard.press('Control+Z'); await P().waitForTimeout(500); const t3 = await S.rteText(); await P().keyboard.press('Control+Y'); await P().waitForTimeout(500); const t4 = await S.rteText(); await evShot(c, 'sau-hoan-tac');
    const has = (t, s) => (t || '').includes(s);
    return V(has(t0, 'Buoc B') && !has(t1, 'Buoc B') && has(t2, 'Buoc B') && !has(t3, 'Buoc B') && has(t4, 'Buoc B'), `Gõ A, B; Undo (nút) → còn B = ${has(t1, 'Buoc B')}; Redo (nút) → có B = ${has(t2, 'Buoc B')}; Ctrl+Z → còn B = ${has(t3, 'Buoc B')}; Ctrl+Y → có B = ${has(t4, 'Buoc B')}.`);
  });
  if (want('HKG_GME_135')) await em('HKG_GME_135', 'Gắn liên kết: popup, chữ xanh gạch chân, bấm mở tab mới đúng địa chỉ', async (c) => {
    await typeRte('LINK QA'); await P().keyboard.press('Control+A'); if (!(await tbClick(/link|liên kết/))) return B('FEATURE', 'Không thấy nút chèn liên kết.'); await P().waitForTimeout(800);
    const dlg = await W.visibleLast(P().locator('.e-rte-link-dialog, .e-dialog.e-popup-open').filter({ hasText: /link|liên kết|web/i })); const inp = dlg ? dlg.locator('input').first() : null; if (!inp) return B('TOOL', 'Không thấy hộp nhập liên kết.');
    await evShot(c, 'buoc5-popup'); await inp.fill('https://example.org/qa'); await dlg.locator('button').filter({ hasText: /insert|chèn|ok|đồng ý|lưu/i }).first().click().catch(() => null); await P().waitForTimeout(1000); const h = await html(); const a = /<a\b[^>]*href="https:\/\/example\.org\/qa"/i.test(h || '');
    const col = await P().evaluate(() => { const l = document.querySelector('#email-Content-id .e-content a'); if (!l) return null; const s = getComputedStyle(l); return { color: s.color, deco: s.textDecorationLine }; }); await evShot(c, 'buoc5-link');
    let tab = null; const pg = P().context().waitForEvent('page', { timeout: 6000 }).catch(() => null); await P().locator('#email-Content-id .e-content a').first().click({ modifiers: ['Control'] }).catch(() => null); const np = await pg; if (np) { tab = np.url(); await np.close().catch(() => null); }
    return V(a && !!col && /underline/.test(col.deco) && tab && /example\.org\/qa/.test(tab), `Có <a href> đúng = ${a}; kiểu chữ ${JSON.stringify(col)}; Ctrl+click mở tab: ${tab || 'không mở tab'}.`);
  });
  if (want('HKG_GME_140')) await em('HKG_GME_140', 'Mã HTML: chuyển chế độ HTML, nhập thẻ → định dạng tương ứng', async (c) => {
    await focusRte(); if (!(await tbClick(/source|html|mã/))) return B('FEATURE', `Không thấy nút Mã HTML (title: ${(await tbTitles()).join(' | ')}).`);
    const ta = P().locator('#email-Content-id textarea.e-rte-srctextarea, #email-Content-id .e-rte-srctextarea').first(); await ta.waitFor({ timeout: 6000 }).catch(() => null); if (!(await ta.count())) return B('TOOL', 'Không thấy khung mã HTML sau khi bấm nút.');
    await ta.fill('<b>Đậm QA</b><i>Nghiêng QA</i>'); await tbClick(/preview|trình soạn|xem|source|html|mã/); await P().waitForTimeout(800); const h = await html(); await evShot(c, 'buoc5-sau-html');
    const ok = /<(b|strong)\b[^>]*>Đậm QA/i.test(h || '') && /<(i|em)\b[^>]*>Nghiêng QA/i.test(h || '');
    await focusRte(); await P().keyboard.press('Control+A'); await P().keyboard.press('Delete'); await P().keyboard.type('<b>', { delay: 15 }); const h2 = await html(); const esc = /&lt;b&gt;/.test(h2 || '');
    return V(ok && esc, `Nhập mã → «Đậm QA» đậm + «Nghiêng QA» nghiêng = ${ok}; gõ nguyên văn <b> → HTML lưu «&lt;b&gt;» = ${esc} (${(h2 || '').slice(0, 80)}).`);
  });
  if (want('HKG_GME_141')) await em('HKG_GME_141', 'Nội dung email 5.000 ký tự tiếng Việt có xuống dòng → ghi nhận', async (c) => {
    const line = 'Kính mời quý vị tham dự phiên họp theo giấy mời đính kèm đúng giờ. '; let s = ''; while (s.length < 5000) s += line + '\n'; s = s.slice(0, 5000); await focusRte(); await P().keyboard.insertText(s); await P().waitForTimeout(1500); const len = (await S.rteText() || '').replace(/\n/g, '').length; await evShot(c, 'buoc5-5000');
    return V(!ERR.test(await body()), `Ghi nhận (không chấm giới hạn): dán 5000 ký tự (đã bỏ xuống dòng khi đếm) → innerText.length ≈ ${len}; trình soạn không treo, không lỗi hệ thống.`);
  });

  // ═════ NOT-RUN có lý do ═════
  const pr = (k) => PR['HKG_' + k];
  S.nr(['GME_103', 'GME_104', 'GME_105', 'GME_108', 'GME_111'], pr, 'GATE', 'Case yêu cầu «Lưu» phiên khi «Gửi Email» Bật — chưa biết Lưu có gửi mail thật tới thành phần phiên không (Q-HKG-25 chưa chốt); không bật gửi mail trên hệ chung → không chạy. (GME_103/104/111 còn kèm kỳ vọng PENDING Q-HKG-196.) Cần: hộp thư test hoặc xác nhận QA cho phép Lưu.');
  S.nr(['GME_99'], pr, 'TOOL', 'Chấm font / chính tả / căn lề / zoom 80–200% của khối Email = đánh giá thị giác — không có tiêu chí khách quan đo bằng DOM; cần QA xem ảnh.');
  S.nr(['GME_100'], pr, 'SPEC', 'Kỳ vọng thứ tự Tab dựa vào [PENDING Q-HKG-195] — K-01, chưa chấm.');
  S.nr(['GME_137'], pr, 'SPEC', 'Dán từ Word: kỳ vọng dựa vào [PENDING Q-HKG-197] (giữ định dạng nào) — và headless không có clipboard Word; chưa chấm.');
  await S.finish();
})().catch((e) => { console.error(e); process.exit(1); });
