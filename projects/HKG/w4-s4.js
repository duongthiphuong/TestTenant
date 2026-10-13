/**
 * Sheet «Trong phiên - Tài liệu» (HKG_TLP_*) — P1–P3, nhóm 1: chu_tri trong phòng (phiên Công bố, vào phòng được trước giờ bắt đầu).
 * Dựng chủ đề CĐ1 bằng form admin (D-25) → chu_tri Xác nhận + Tham gia → icon thư mục → hàng chủ đề «…» → Thêm tài liệu.
 * Tệp mp3/mp4/mov là dữ liệu tổng hợp tối thiểu (K-02). Security KHÔNG chạy.
 */
const fs = require('fs');
const path = require('path');

module.exports = async function s4(E) {
  const { T, OK, Form, L, rec, OUT, browser } = E;
  const ADM = E.adm();
  const FIX = path.join(__dirname, '..', '..', 'shared', 'upload-fixtures', 'data');
  const MIME = { pdf: 'application/pdf', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', jpg: 'image/jpeg', png: 'image/png' };
  const fxf = (rel, name) => ({ name, mimeType: MIME[(name.split('.').pop() || '').toLowerCase()] || 'application/octet-stream', buffer: fs.readFileSync(path.join(FIX, rel)) });
  const synth = (name, buf) => ({ name, mimeType: 'application/octet-stream', buffer: buf });
  const MP4 = Buffer.concat([Buffer.from([0, 0, 0, 24]), Buffer.from('ftypisom'), Buffer.from([0, 0, 2, 0]), Buffer.from('isomiso2'), Buffer.from([0, 0, 0, 8]), Buffer.from('free'), Buffer.alloc(2048, 7)]);
  const MP3 = Buffer.concat([Buffer.from('ID3'), Buffer.from([3, 0, 0, 0, 0, 0, 0]), Buffer.from([0xff, 0xfb, 0x90, 0x00]), Buffer.alloc(2048, 1)]);
  const MOV = Buffer.concat([Buffer.from([0, 0, 0, 20]), Buffer.from('ftypqt  '), Buffer.from([0, 0, 0, 0]), Buffer.from('qt  '), Buffer.alloc(2048, 3)]);
  // Playwright không nhận buffer >50MB → ghi ra thư mục tạm riêng và truyền đường dẫn; case dọn thư mục ở finally.
  const sizedPdf = (name, bytes) => { const dir = fs.mkdtempSync(path.join(require('os').tmpdir(), 'qa-sized-')); const fp = path.join(dir, name); const head = Buffer.from('%PDF-1.4\n%QA-AUTOTEST sized\n'); const b = Buffer.alloc(bytes, 0x20); head.copy(b); fs.writeFileSync(fp, b); return { fp, dir }; };
  const toast = async (p, n = 14) => { let t = ''; for (let i = 0; i < n; i++) { await p.waitForTimeout(250); const e = await p.evaluate(() => [...document.querySelectorAll('.ant-message-notice,[role=alert]')].map((x) => x.innerText.replace(/\s+/g, ' ').trim()).join(' | ')); if (e && !t.includes(e)) t += (t ? ' | ' : '') + e; } return t; };
  const click1 = async (loc) => { for (let i = (await loc.count()) - 1; i >= 0; i--) if (await loc.nth(i).isVisible().catch(() => false)) { await loc.nth(i).click(); return true; } return false; };

  /** Dựng phiên có CĐ1 (form admin) và đưa chu_tri vào phòng mở panel Tài liệu. */
  async function room(x, { topic = 'CĐ1', alias = 'chu_tri' } = {}) {
    const D = Form(ADM.page, x.m); D.adm = ADM; D.out = OUT; await D.open(); await D.addTopic(x.name(topic)); const t = await D.save(); if (!/thành công/i.test(t)) throw new Error('DATA: không dựng được chủ đề: ' + t);
    await ADM.page.goto(L.BASE + '/admin', { waitUntil: 'networkidle' }).catch(() => null);
    const s = await L.login(browser(), alias); const p = s.page;
    await p.goto(`${L.BASE}/admin/meetings/scheduler?meetingId=${x.m.id}`, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => null);
    await p.getByText('Thông tin người tham dự').first().waitFor({ timeout: 20000 }).catch(() => null);
    await L.waitClick(p, /Xác nhận tham gia/); await p.waitForTimeout(1500); await L.waitClick(p, /Tham gia phiên họp/); await p.waitForTimeout(4000);
    if (!/join=1/.test(p.url())) throw new Error('ENV: không vào được phòng (url ' + p.url().slice(-40) + ')');
    await p.locator('button:has([aria-label="folder"])').last().click(); await p.waitForTimeout(2200);
    const R = {
      s, p, topic: x.name(topic), close: async () => { await s.ctx.close().catch(() => null); },
      names: () => p.locator('.meeting-tree-title').evaluateAll((e) => e.map((n) => n.innerText.replace(/\s+/g, ' ').trim())),
      counters: async () => ((await L.bodyText(p)).match(/(Tổng|Đã duyệt|Từ chối|Chờ duyệt):\s*\d+(\/\d+)?/g) || []).join(' · '),
      topicRow: () => p.locator('div, li, tr').filter({ hasText: x.name(topic) }).filter({ has: p.locator('button[aria-label="Thêm hành động"]') }).last(),
      async menu(item, rowLoc) { const row = rowLoc || R.topicRow(); await row.locator('button[aria-label="Thêm hành động"]').last().click(); await p.waitForTimeout(700); const ok = await click1(p.locator('.ant-dropdown:not(.ant-dropdown-hidden) .ant-dropdown-menu-item').filter({ hasText: item })); await p.waitForTimeout(1300); return ok; },
      /** «…» của CĐ1 → Thêm tài liệu → chọn file(s) → (Xác nhận). Trả {pending, toast}. */
      async add(files, { confirm = true } = {}) {
        const fcP = p.waitForEvent('filechooser', { timeout: 8000 }).catch(() => null);
        if (!(await R.menu(/^Thêm tài liệu$/))) throw new Error('TOOL: không mở được «Thêm tài liệu» ở hàng chủ đề');
        const fc = await fcP; R.lastChooser = !!fc;
        if (fc) await fc.setFiles(files).catch((e) => { throw new Error('TOOL: ' + String(e.message).split('\n')[0]); });
        else await p.locator('input[type=file]').last().setInputFiles(files).catch((e) => { throw new Error('TOOL: ' + String(e.message).split('\n')[0]); });
        const tt = await toast(p, 14); const pop = p.locator('[role=dialog].ant-modal').filter({ hasText: 'Kéo file từ máy vào' }).last();
        const txt = (await pop.count()) ? (await pop.innerText()).replace(/\s+/g, ' ') : ''; const pending = Number((txt.match(/File chờ xác nhận \((\d+)\)/) || [])[1] || 0);
        if (confirm && pending > 0) { await pop.locator('button').filter({ hasText: /^Xác nhận$/ }).last().click(); await p.waitForTimeout(2800); }
        else if (await pop.count()) { await pop.locator('button').filter({ hasText: /^Hủy$/ }).last().click().catch(() => null); await p.waitForTimeout(800); }
        // Dò 13/10: upload trong phòng lỗi 415 → UI hiện hộp «Tải lên tệp / Không thể tải lên tệp», hộp này VẪN MỞ và che hàng chủ đề → mọi click sau đó timeout. Ghi nhận `failed` rồi đóng.
        const upDlg = p.locator('[role=dialog].ant-modal').filter({ hasText: 'Không thể tải lên tệp' }).last(); const failed = (await upDlg.count()) > 0 && (await upDlg.isVisible().catch(() => false));
        if (failed) { await upDlg.locator('button.ant-modal-close, button[aria-label="Close"], button[aria-label="Đóng"]').first().click({ timeout: 3000 }).catch(() => p.keyboard.press('Escape')); await p.waitForTimeout(800); }
        return { pending, toast: tt, failed };
      },
    };
    return R;
  }
  const need = (r) => { if (r.failed) throw new Error('FEATURE: upload tài liệu trong phòng lỗi (UI «Không thể tải lên tệp», server 415) — không dựng được tiên quyết của case'); return r; };
  const inRoom = (code, pr, fn) => T(code, pr, async (D, x) => { const R = await room(x); try { await fn(R, x, D); } catch (e) { await x.shotP(R.p, 'loi-trong-phong').catch(() => null); throw e; } finally { await R.close(); } }, { noOpen: true });
  const upCase = (code, pr, label, files, { expectOk = true } = {}) => inRoom(code, pr, async (R, x) => {
    const reqs = []; R.p.on('response', (rs) => { if (rs.status() >= 400) reqs.push(`${rs.request().method()} ${new URL(rs.url()).pathname.slice(0, 90).replace(/[0-9a-f-]{36}/g, '<id>')} ${rs.status()} (req content-type: ${(rs.request().headers()['content-type'] || '').split(';')[0]})`); });
    const r = await R.add(files); await x.shotP(R.p, 'sau-them'); x.obs(`hộp chọn file thật xuất hiện: ${R.lastChooser}`); if (reqs.length) x.obs('request lỗi: ' + [...new Set(reqs)].join(' ; ')); const n = await R.names(); const got = files.filter((f) => n.includes(f.name)).length;
    if (expectOk) { x.chk(`${label}: vào khối chờ`, r.pending === files.length, `chờ ${r.pending}/${files.length}; toast «${r.toast}»`); x.chk('Hiện đủ ở cây của CĐ1', got === files.length, n.join(' | ')); x.obs(`bộ đếm: ${await R.counters()}`); }
    else x.obs(`${label}: chờ ${r.pending}; toast «${r.toast}»; hiện ở cây ${got}/${files.length}`);
  });
  const RID = L.RUN_ID; const nm = (c, s) => `QA-AUTOTEST ${c} ${RID} ${s}`;

  await upCase('TLP_64', 'P1', 'Chọn 3 file một lần', [fxf('valid/valid_pdf_1KB.pdf', nm('TLP_64', 'A.pdf')), fxf('valid/valid_docx_50KB.docx', nm('TLP_64', 'B.docx')), fxf('valid/valid_xlsx_50KB.xlsx', nm('TLP_64', 'C.xlsx'))]);
  await upCase('TLP_68', 'P1', 'Định dạng văn phòng (6 đuôi)', [['valid/valid_doc_50KB.doc', 'a.doc'], ['valid/valid_docx_50KB.docx', 'b.docx'], ['valid/valid_xls_50KB.xls', 'c.xls'], ['valid/valid_xlsx_50KB.xlsx', 'd.xlsx'], ['valid/valid_ppt_50KB.ppt', 'e.ppt'], ['valid/valid_pptx_50KB.pptx', 'f.pptx']].map(([r, n]) => fxf(r, nm('TLP_68', n))));
  await upCase('TLP_69', 'P2', 'txt và ảnh', [['valid/valid_txt_1KB.txt', 'a.txt'], ['valid/valid_jpg_500KB.jpg', 'b.jpg'], ['valid/valid_jpeg_500KB.jpeg', 'c.jpeg'], ['valid/valid_png_500KB.png', 'd.png'], ['valid/valid_webp_1x1.webp', 'e.webp']].map(([r, n]) => fxf(r, nm('TLP_69', n))));
  await upCase('TLP_70', 'P2', 'media mp3/mp4/mov (tổng hợp)', [synth(nm('TLP_70', 'a.mp3'), MP3), synth(nm('TLP_70', 'b.mp4'), MP4), synth(nm('TLP_70', 'c.mov'), MOV)]);
  await upCase('TLP_71', 'P2', '.svg sạch', [fxf('valid/valid_svg_1KB.svg', nm('TLP_71', 'a.svg'))]);
  await upCase('TLP_73', 'P3', 'Đuôi .PDF viết HOA', [fxf('valid/valid_pdf_1KB.pdf', nm('TLP_73', 'a.PDF'))]);
  await upCase('TLP_76', 'P2', 'Ghi nhận .csv', [fxf('valid/valid_csv_1KB.csv', nm('TLP_76', 'a.csv'))], { expectOk: false });
  await upCase('TLP_88', 'P2', 'Ghi nhận PDF hỏng cắt 50%', [fxf('corrupted/corrupt_pdf_truncated_50pc.pdf', nm('TLP_88', 'hong.pdf'))], { expectOk: false });
  await upCase('TLP_92', 'P3', 'Ghi nhận tên emoji', [fxf('valid/valid_pdf_1KB.pdf', '📄 tai-lieu.pdf')], { expectOk: false });
  await upCase('TLP_91', 'P2', 'Tên có ký tự đặc biệt', [fxf('valid/valid_pdf_1KB.pdf', 'Báo cáo quý 3 #&%;.pdf')]);
  await inRoom('TLP_77', 'P2', async (R, x) => {
    const zip = fs.readdirSync(path.join(FIX, 'archive')).find((f) => /\.zip$/i.test(f)); if (!zip) throw new Error('DATA: không có .zip sạch trong shared/upload-fixtures/data/archive');
    const r = await R.add([fxf('archive/' + zip, nm('TLP_77', 'a.zip'))]); x.obs(`.zip: chờ ${r.pending}; toast «${r.toast}» (chặn hay nhận — ghi nhận)`);
  });
  await inRoom('TLP_78', 'P2', async (R, x) => {
    const r = await R.add([synth('TL-khong-duoi', Buffer.from('%PDF-1.4\n'))]); x.chk('File không đuôi bị chặn / báo lỗi', r.pending === 0 || !!r.toast, `chờ ${r.pending}; toast ${r.toast}`);
  });
  await inRoom('TLP_85', 'P1', async (R, x) => {
    const r = await R.add([fxf('empty/empty_pdf_0B.pdf', nm('TLP_85', 'rong.pdf'))]); x.chk('Toast «File rỗng, không thể tải lên»', /File rỗng/.test(r.toast), r.toast); x.chk('Không vào khối chờ', r.pending === 0, `chờ ${r.pending}`);
  });
  await inRoom('TLP_86', 'P1', async (R, x) => {
    const r = await R.add([fxf('valid/valid_pdf_1KB.pdf', nm('TLP_86', 'A.pdf')), fxf('empty/empty_pdf_0B.pdf', nm('TLP_86', 'rong.pdf')), fxf('valid/valid_docx_50KB.docx', nm('TLP_86', 'B.docx'))]);
    const n = await R.names(); x.chk('2 file hợp lệ lên, file 0 byte bị loại', r.pending === 2 && n.some((s) => /A\.pdf/.test(s)) && n.some((s) => /B\.docx/.test(s)) && !n.some((s) => /rong\.pdf/.test(s)), `chờ ${r.pending}; ${n.join(' | ')}; toast ${r.toast}`);
  });
  await inRoom('TLP_67', 'P2', async (R, x) => {
    const n0 = nm('TLP_67', 'TL.pdf'); need(await R.add([fxf('valid/valid_pdf_1KB.pdf', n0)])); const r = await R.add([fxf('valid/valid_pdf_100KB.pdf', n0)]); const n = await R.names();
    x.chk('Tải trùng tên → hệ tự đổi «<tên>_(1)»', n.some((s) => /TL_\(1\)\.pdf$|_\(1\)/.test(s)), `${n.join(' | ')}; toast ${r.toast}`);
  });
  for (const [code, len] of [['TLP_89', 200], ['TLP_90', 255]]) {
    await inRoom(code, 'P2', async (R, x) => {
      const f = fs.readdirSync(path.join(FIX, 'filename-edge')).find((n) => n.startsWith(`filenameedge_len${len}`)); const r = await R.add([fxf('filename-edge/' + f, f)]); const n = await R.names();
      x.obs(`tên ${f.length} ký tự: chờ ${r.pending}; toast «${r.toast}»; hiện ở cây: ${n.some((s) => s.startsWith(f.slice(0, 30)))}`);
    });
  }
  // Kích thước biên 50MB (spec TLCN_ ghi 50MB rõ — D-31/Observed «Tối đa 50MB»)
  for (const [code, bytes, label, expectUp] of [['TLP_81', 52428800, 'đúng 50MB', true], ['TLP_83', 52428799, '50MB − 1 byte', true], ['TLP_82', 52428801, '50MB + 1 byte', false]]) {
    await inRoom(code, 'P1', async (R, x) => {
      need(await R.add([fxf('valid/valid_pdf_1KB.pdf', nm(code, 'ctl.pdf'))])); // đối chứng E-01: file nhỏ hợp lệ phải lên được thì «bị chặn» ở file lớn mới có nghĩa là luật kích thước
      const sz = sizedPdf(nm(code, 'big.pdf'), bytes); let r; try { r = await R.add(sz.fp, { confirm: true }); } finally { fs.rmSync(sz.dir, { recursive: true, force: true }); } const n = await R.names(); const up = n.some((s) => /big\.pdf/.test(s));
      x.obs(`${label}: chờ ${r.pending}; toast «${r.toast}»; lên cây=${up}`);
      if (expectUp) x.chk(`File ${label} tải lên được`, up, `chờ ${r.pending}; ${r.toast}`); else { x.chk(`File ${label} bị chặn, không lên`, !up, `chờ ${r.pending}; ${r.toast}`); x.obs(`chữ báo: «${r.toast}» (spec «Chỉ cho phép upload file từ 50MB trở xuống»)`); }
    });
  }
  await inRoom('TLP_72', 'P2', async (R, x) => {
    if (!(await R.menu(/^Thêm tài liệu$/))) throw new Error('TOOL: không mở popup'); const acc = await R.p.locator('input[type=file]').last().evaluate((e) => e.getAttribute('accept'));
    x.obs(`accept hộp chọn file trong phòng: «${acc}» (đuôi «img» của spec không phải định dạng thật)`);
  });
  await inRoom('TLP_62', 'P2', async (R, x) => {
    if (!(await R.menu(/^Thêm tài liệu$/))) throw new Error('TOOL: không mở popup'); const pop = R.p.locator('[role=dialog].ant-modal').filter({ hasText: 'Kéo file từ máy vào' }).last();
    if (!(await pop.count())) throw new Error('TOOL: «popup» của TC là hộp chọn file của hệ điều hành — sau «Thêm tài liệu» không có hộp thoại DOM nào để bấm Hủy, headless không phát filechooser → chấm tay (đã chụp trạng thái)');
    await pop.locator('button').filter({ hasText: /^Hủy$/ }).last().click(); await R.p.waitForTimeout(800); x.chk('Đóng popup bằng Hủy → không thêm gì', (await R.names()).every((s) => !/\.pdf|\.docx/.test(s)));
  });

  // ───────────── Xóa / sửa tên tài liệu trong phòng ─────────────
  const docRow = (R, re) => R.p.locator('div, li, tr').filter({ hasText: re }).filter({ has: R.p.locator('button[aria-label="Thêm hành động"]') }).last();
  await inRoom('TLP_103', 'P2', async (R, x) => {
    need(await R.add([fxf('valid/valid_pdf_1KB.pdf', nm('TLP_103', 'TL.pdf'))])); if (!(await R.menu(/^Xóa$/, docRow(R, /TLP_103 \d+ TL\.pdf/)))) throw new Error('TOOL: không mở được «Xóa» ở dòng tài liệu');
    const pop = (await R.p.locator('[role=dialog].ant-modal').filter({ hasText: /Xóa|chắc/ }).last().innerText().catch(() => '')).replace(/\s+/g, ' '); x.obs(`popup xóa: «${pop.slice(0, 140)}» (spec «Bạn có chắc chắc muốn xóa: <tên>»)`);
    await L.dlgBtn(R.p, /^Hủy$/); await R.p.waitForTimeout(800); x.chk('Hủy → tài liệu còn', (await R.names()).some((s) => /TL\.pdf/.test(s)));
  });
  await inRoom('TLP_101', 'P1', async (R, x) => {
    need(await R.add([fxf('valid/valid_pdf_1KB.pdf', nm('TLP_101', 'TL1.pdf')), fxf('valid/valid_pdf_100KB.pdf', nm('TLP_101', 'TL2.pdf'))])); if (!(await R.menu(/^Xóa$/, docRow(R, /TLP_101 \d+ TL2\.pdf/)))) throw new Error('TOOL: không mở được «Xóa»');
    await L.dlgBtn(R.p, /^(Xóa|Đồng ý|Xác nhận)$/); await R.p.waitForTimeout(1500); const n = await R.names(); x.chk('TL2 mất khỏi panel của chu_tri, TL1 còn', !n.some((s) => /TL2\.pdf/.test(s)) && n.some((s) => /TL1\.pdf/.test(s)), n.join(' | '));
    const api = (await ADM.api('GET', '/api/meeting-config/' + x.m.id)).json; const files = ((api && api.documentTopics) || []).flatMap((t) => t.files.map((f) => f.displayName)); x.chk('API: TL2 đã xóa khỏi phiên', !files.some((s) => /TL2\.pdf/.test(s)), files.join(','));
  });
};
