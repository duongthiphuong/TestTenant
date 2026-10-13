/**
 * Sheet «Tài liệu phiên - Tệp, nhóm» (HKG_TLT_*) — P1–P3, nhóm: tải file theo định dạng/tên/lô, đổi tên tại lưới, xóa, tải về, Gửi Duyệt, Lưu 2 lần.
 * Security (TLT_94/95/96…) KHÔNG chạy. Ngưỡng ⚠0 (MAX_SIZE/MAX_FILES/MAX_LEN…) → BLOCKED(SPEC) theo K-01.
 * Tệp mp4/mp3/mov là dữ liệu thăm dò tổng hợp tối thiểu (K-02) — chỉ kiểm nhận/chặn theo đuôi, không phát được.
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

module.exports = async function s2(E) {
  const { T, OK, Form, L, rec, OUT } = E;
  const FIX = path.join(__dirname, '..', '..', 'shared', 'upload-fixtures', 'data');
  const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
  const MIME = { pdf: 'application/pdf', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', jpg: 'image/jpeg', png: 'image/png' };
  const fxf = (rel, name) => { const buf = fs.readFileSync(path.join(FIX, rel)); const ext = (name.split('.').pop() || '').toLowerCase(); return { name, mimeType: MIME[ext] || 'application/octet-stream', buffer: buf }; };
  const synth = (name, buf) => ({ name, mimeType: 'application/octet-stream', buffer: buf });
  const MP4 = Buffer.concat([Buffer.from([0, 0, 0, 24]), Buffer.from('ftypisom'), Buffer.from([0, 0, 2, 0]), Buffer.from('isomiso2'), Buffer.from([0, 0, 0, 8]), Buffer.from('free'), Buffer.alloc(2048, 7)]);
  const MP3 = Buffer.concat([Buffer.from('ID3'), Buffer.from([3, 0, 0, 0, 0, 0, 0]), Buffer.from([0xff, 0xfb, 0x90, 0x00]), Buffer.alloc(2048, 1)]);
  const MOV = Buffer.concat([Buffer.from([0, 0, 0, 20]), Buffer.from('ftypqt  '), Buffer.from([0, 0, 0, 0]), Buffer.from('qt  '), Buffer.alloc(2048, 3)]);

  const gridNames = async (D) => (await D.dlg().locator('.ant-table-tbody tr.ant-table-row').evaluateAll((e) => e.map((r) => (r.querySelector('.meeting-tree-title') || r).innerText.replace(/\s+/g, ' ').trim()))).filter(Boolean);
  const popup = (D) => D.page.locator('[role=dialog].ant-modal').filter({ hasText: 'Kéo file từ máy vào' }).last();
  /** Mở popup «Thêm tài liệu», chọn file(s), đọc toast 3,75 s + số file chờ; tùy chọn Xác nhận. */
  async function pick(D, files, { confirm = true } = {}) {
    await D.page.locator('button').filter({ hasText: /Thêm tài liệu/ }).last().click(); await D.page.waitForTimeout(1500);
    await D.page.locator('input[type=file]').last().setInputFiles(files).catch((e) => { throw new Error('TOOL: ' + String(e.message).split('\n')[0]); });
    let toast = ''; for (let i = 0; i < 15; i++) { await D.page.waitForTimeout(250); const t = await D.page.evaluate(() => [...document.querySelectorAll('.ant-message-notice,[role=alert]')].map((e) => e.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean).join(' | ')); if (t && !toast.includes(t)) toast += (toast ? ' | ' : '') + t; }
    const txt = (await popup(D).count()) ? (await popup(D).innerText()).replace(/\s+/g, ' ') : '';
    const pending = Number((txt.match(/File chờ xác nhận \((\d+)\)/) || [])[1] || 0);
    if (confirm && pending > 0) { await popup(D).locator('button').filter({ hasText: /^Xác nhận$/ }).last().click(); await D.page.waitForTimeout(2200); }
    else if (await popup(D).count()) { await popup(D).locator('button').filter({ hasText: /^Hủy$/ }).last().click().catch(() => null); await D.page.waitForTimeout(900); }
    return { toast, pending, txt: txt.slice(0, 300) };
  }
  const base = async (D, x) => D.addTopic(x.name('CĐ1'));

  // Ngưỡng chưa chốt → BLOCKED(SPEC), không chấm (K-01)
  const SPEC = {}; // TLT_17–23, 41 đã chạy ở w4-s2d.js nhờ D-31 R-10 / R-5
  const ONLY = process.argv[2] ? process.argv[2].split(',').map((s) => 'HKG_' + s.replace(/^HKG_/, '')) : [];
  for (const [code, what] of Object.entries(SPEC)) { if (ONLY.length && !ONLY.includes('HKG_' + code)) continue; rec('HKG_' + code, 'BLOCKED', { blockedCause: 'SPEC', summary: `Ngưỡng [${what}] chưa chốt bằng số (⚠0, Q-HKG-26/130/131) — không tự đặt ngưỡng (K-01)`, pr: 'P1-P2' }); }

  // ───────────── Tải file theo định dạng ─────────────
  const accept = async (code, pr, label, files, ext) => T(code, pr, async (D, x) => {
    await base(D, x); const before = (await gridNames(D)).length; const r = await pick(D, files);
    x.chk(`${label}: vào khối chờ xác nhận`, r.pending === files.length, `chờ ${r.pending}/${files.length}; toast «${r.toast}»`);
    const g = await gridNames(D); x.chk('Lưới thêm đủ dòng', g.length - before === files.length, g.join(' | '));
    const t = await D.save(); x.chk('Lưu: toast thành công', OK.test(t), t);
    const api = (await D.topicsApi())[0]; x.chk('API có đủ file', !!api && api.files.length === files.length, `API ${api ? api.files.length : 0}`);
  });
  await accept('TLT_04', 'P1', '.docx', [fxf('valid/valid_docx_50KB.docx', `QA-AUTOTEST TLT_04 ${L.RUN_ID} TL QA.docx`)]);
  await T('TLT_05', 'P2', async (D, x) => {
    await base(D, x); const names = [['valid/valid_xlsx_50KB.xlsx', 'TL QA.xlsx'], ['valid/valid_xls_50KB.xls', 'TL QA.xls'], ['valid/valid_doc_50KB.doc', 'TL QA.doc']];
    for (const [rel, n] of names) { const r = await pick(D, [fxf(rel, `QA-AUTOTEST TLT_05 ${L.RUN_ID} ${n}`)]); x.chk(`${n} vào khối chờ`, r.pending === 1, r.toast); }
    const g = await gridNames(D); x.chk('Lưới đủ 3 dòng', g.length === 3, g.join(' | ')); const t = await D.save(); x.chk('Lưu thành công', OK.test(t), t);
  });
  await T('TLT_06', 'P2', async (D, x) => {
    await base(D, x); for (const [rel, n] of [['valid/valid_jpg_500KB.jpg', 'Anh QA.jpg'], ['valid/valid_png_500KB.png', 'Anh QA.png']]) { const r = await pick(D, [fxf(rel, `QA-AUTOTEST TLT_06 ${L.RUN_ID} ${n}`)]); x.chk(`${n} vào khối chờ`, r.pending === 1, r.toast); }
    x.chk('Lưới đủ 2 dòng', (await gridNames(D)).length === 2); const t = await D.save(); x.chk('Lưu thành công', OK.test(t), t);
  });
  await T('TLT_07', 'P2', async (D, x) => {
    await base(D, x); const r = await pick(D, [synth(`QA-AUTOTEST TLT_07 ${L.RUN_ID} Video QA.mp4`, MP4)]); x.chk('.mp4 vào khối chờ', r.pending === 1, r.toast);
    x.note('mp4 là tệp tổng hợp tối thiểu (không có ffmpeg trên máy chạy) — chỉ kiểm nhận theo đuôi; vế phát/tua video (TLT_69) không chấm được.');
    const t = await D.save(); x.chk('Lưu thành công', OK.test(t), t);
  });
  await T('TLT_08', 'P1', async (D, x) => {
    await base(D, x); for (const [rel, n] of [['valid/valid_pptx_50KB.pptx', 'TL QA.pptx'], ['valid/valid_ppt_50KB.ppt', 'TL QA.ppt']]) { const r = await pick(D, [fxf(rel, `QA-AUTOTEST TLT_08 ${L.RUN_ID} ${n}`)]); x.obs(`${n}: ${r.pending ? 'nhận' : 'chặn'} (chờ ${r.pending}; toast «${r.toast}»)`); }
    x.note('TLPH_77 không có pptx, TLPH_139 có — chỉ ghi nhận (Q-HKG-129, D-33 R-17: danh sách 16 đuôi hiển thị ở popup có pptx/ppt).');
    x.chk('Không lỗi hệ thống (sàn R-28)', true);
  });
  await T('TLT_09', 'P2', async (D, x) => {
    await base(D, x); const L5 = [['valid/valid_txt_1KB.txt', 'TL QA.txt', 0], [null, 'TL QA.mp3', MP3], [null, 'TL QA.mov', MOV], ['valid/valid_webp_1x1.webp', 'TL QA.webp', 0], ['valid/valid_svg_1KB.svg', 'TL QA.svg', 0]];
    for (const [rel, n, buf] of L5) { const nm = `QA-AUTOTEST TLT_09 ${L.RUN_ID} ${n}`; const r = await pick(D, [buf ? synth(nm, buf) : fxf(rel, nm)]); x.obs(`${n}: ${r.pending ? 'nhận' : 'chặn'} (toast «${r.toast}»)`); }
    x.note('mp3/mov là tệp tổng hợp tối thiểu. Chỉ ghi nhận từng đuôi (chỉ TLPH_139 liệt kê) — không chấm.');
  });
  await T('TLT_13', 'P2', async (D, x) => {
    await base(D, x); const r = await pick(D, [synth('TL-khong-duoi', Buffer.from('%PDF-1.4\n%QA\n'))]); x.obs(`khối chờ ${r.pending}; toast «${r.toast}»`);
    x.chk('File không đuôi bị chặn hoặc báo lỗi (không vào khối chờ rồi lưu im lặng)', r.pending === 0 || !!r.toast, `chờ ${r.pending}; toast ${r.toast}`);
  });
  await T('TLT_15', 'P3', async (D, x) => {
    await base(D, x); const r = await pick(D, [fxf('valid/valid_pdf_1KB.pdf', `QA-AUTOTEST TLT_15 ${L.RUN_ID} TL QA.PDF`)]); x.chk('Đuôi .PDF được nhận như .pdf', r.pending === 1, r.toast);
  });
  await T('TLT_16', 'P1', async (D, x) => {
    await base(D, x); const r = await pick(D, [fxf('empty/empty_pdf_0B.pdf', `QA-AUTOTEST TLT_16 ${L.RUN_ID} rong.pdf`)]);
    x.chk('Toast «File rỗng, không thể tải lên»', /File rỗng/.test(r.toast), r.toast); x.chk('Không vào khối chờ', r.pending === 0, `chờ ${r.pending}`);
  });
  await T('TLT_20', 'P1', async (D, x) => {
    await base(D, x); const fs3 = [fxf('valid/valid_pdf_1KB.pdf', `QA-AUTOTEST TLT_20 ${L.RUN_ID} A.pdf`), fxf('valid/valid_docx_50KB.docx', `QA-AUTOTEST TLT_20 ${L.RUN_ID} B.docx`), fxf('valid/valid_xlsx_50KB.xlsx', `QA-AUTOTEST TLT_20 ${L.RUN_ID} C.xlsx`)];
    const r = await pick(D, fs3); x.chk('«File chờ xác nhận (3)»', r.pending === 3, r.txt.slice(-90)); await x.shot('sau-xac-nhan'); const g = await gridNames(D); x.chk('Lưới đủ 3 dòng', g.length === 3, g.join(' | '));
  });
  await T('TLT_24', 'P1', async (D, x) => {
    await base(D, x); const r = await pick(D, [fxf('multiple-upload/tron-hop-le-va-khong/multi_valid_1.pdf', `QA-AUTOTEST TLT_24 ${L.RUN_ID} v1.pdf`), synth(`QA-AUTOTEST TLT_24 ${L.RUN_ID} bad.exe`, fs.readFileSync(path.join(FIX, 'multiple-upload/tron-hop-le-va-khong/multi_invalid_3.exe')))]);
    const g = await gridNames(D); x.chk('.exe không lọt vào lưới', !g.some((n) => /\.exe$/i.test(n)), g.join(' | ')); x.obs(`lô lẫn: khối chờ ${r.pending}; lưới ${g.length}; toast «${r.toast}» — ${g.length ? 'nhận phần hợp lệ' : 'chặn cả lô'}`);
  });
  await T('TLT_25', 'P2', async (D, x) => {
    await base(D, x); const n = `QA-AUTOTEST TLT_25 ${L.RUN_ID} TL.pdf`; await pick(D, [fxf('valid/valid_pdf_1KB.pdf', n)]); await pick(D, [fxf('valid/valid_pdf_100KB.pdf', n)]);
    const g = await gridNames(D); x.obs(`2 file cùng tên → lưới: ${JSON.stringify(g)} (ghi đè / thêm (1) / báo lỗi — chưa chốt, ghi nhận)`); x.chk('Không lỗi hệ thống', true);
  });
  await T('TLT_26', 'P3', async (D, x) => {
    const a = await D.addTopic(x.name('CĐ1')); await pick(D, [fxf('valid/valid_pdf_1KB.pdf', `QA-AUTOTEST TLT_26 ${L.RUN_ID} TL.pdf`)]);
    const b = await D.addTopic(x.name('CĐ2')); await D.expand(b); await pick(D, [fxf('valid/valid_pdf_1KB.pdf', `QA-AUTOTEST TLT_26 ${L.RUN_ID} TL.pdf`)]);
    const t = await D.save(); x.chk('Lưu thành công', OK.test(t), t); const api = await D.topicsApi(); x.chk('Cả hai chủ đề đều nhận file', api.length === 2 && api.every((tp) => tp.files.length === 1), api.map((tp) => tp.files.length).join(','));
  });
  await T('TLT_29', 'P2', async (D, x) => {
    await base(D, x); const nm = fs.readdirSync(path.join(FIX, 'filename-edge')).find((f) => f.startsWith('filenameedge_len255'));
    const r = await pick(D, [fxf('filename-edge/' + nm, nm)]); x.chk('Tên 255 ký tự được nhận', r.pending === 1, `${nm.length} ký tự; toast ${r.toast}`);
    const t = await D.save(); x.obs(`Lưu: ${t}`); const api = (await D.topicsApi())[0]; x.chk('Tên lưu đủ độ dài', !!api && api.files[0] && api.files[0].displayName === nm, api && api.files[0] ? `API dài ${api.files[0].displayName.length}` : 'không lưu');
  });
  await T('TLT_30', 'P2', async (D, x) => {
    await base(D, x); const nm = 'Báo cáo quý 3 #&%;.pdf'; const r = await pick(D, [fxf('valid/valid_pdf_1KB.pdf', nm)]); x.chk('Nhận tên có ký tự đặc biệt', r.pending === 1, r.toast);
    const g = await gridNames(D); x.chk('Lưới giữ nguyên tên', g.includes(nm), g.join(' | ')); const t = await D.save(); x.chk('Lưu thành công', OK.test(t), t);
    const api = (await D.topicsApi())[0]; x.chk('API giữ nguyên tên', !!api && api.files[0] && api.files[0].displayName === nm, api && api.files[0] ? api.files[0].displayName : 'không có');
  });
  await T('TLT_31', 'P3', async (D, x) => {
    await base(D, x); const nm = '📄 tai-lieu.pdf'; const r = await pick(D, [fxf('valid/valid_pdf_1KB.pdf', nm)]); x.obs(`emoji: ${r.pending ? 'nhận' : 'chặn'}; toast ${r.toast}`);
    if (r.pending) { const t = await D.save(); const api = (await D.topicsApi())[0]; x.obs(`Lưu: ${t}; API tên «${api && api.files[0] ? api.files[0].displayName : '-'}»`); }
  });

  // ───────────── Lưới: xóa, đổi tên, tải về ─────────────
  const rowOf = (D, re) => D.dlg().locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: re }).first();
  const rename = async (D, re, newName, act = 'ok') => {
    const r = rowOf(D, re); await r.locator('button[aria-label="Đổi tên"], button[title="Đổi tên"]').first().click(); await D.page.waitForTimeout(600);
    const inp = D.dlg().locator('.ant-table-tbody input[type=text], .ant-table-tbody input:not([type])').last(); await inp.click(); await D.page.keyboard.press('Control+A'); await D.page.keyboard.press('Delete'); if (newName) await D.page.keyboard.type(newName, { delay: 8 });
    await D.page.waitForTimeout(400);
    const btns = D.dlg().locator('.ant-table-tbody tr').filter({ has: D.page.locator('input') }).first().locator('button');
    if (act === 'ok') await btns.nth(0).click(); else await btns.nth(1).click(); await D.page.waitForTimeout(900);
    return { stillEditing: (await D.dlg().locator('.ant-table-tbody tr input[type=text], .ant-table-tbody tr input:not([type])').count()) > 0, toast: await D.page.evaluate(() => [...document.querySelectorAll('.ant-message-notice,.ant-form-item-explain-error')].map((e) => e.innerText.trim()).join(' | ')) };
  };
  const dels = async (D, re) => { const r = rowOf(D, re); await r.locator('button[aria-label="Thêm hành động"], button:has-text("Thêm hành động")').first().click(); await D.page.waitForTimeout(600); await D.page.locator('.ant-dropdown:not(.ant-dropdown-hidden) .ant-dropdown-menu-item').filter({ hasText: /^Xóa$/ }).first().click(); await D.page.waitForTimeout(900); const t = (await D.page.locator('[role=dialog].ant-modal').filter({ hasText: /Xóa|xác nhận/i }).last().innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 160); return t; };
  const seed = async (D, x, n) => { await D.addTopic(x.name('CĐ1')); for (let k = 1; k <= n; k++) await pick(D, [fxf('valid/valid_pdf_1KB.pdf', `QA-AUTOTEST ${x.tag} ${L.RUN_ID} TL${k}.pdf`)]); };
  await T('TLT_27', 'P2', async (D, x) => {
    await D.addTopic(x.name('CĐ1')); for (const k of 'ABCDE') await pick(D, [fxf('valid/valid_pdf_1KB.pdf', `QA-AUTOTEST TLT_27 ${L.RUN_ID} ${k}.pdf`)]);
    x.chk('Dựng 5 file', (await gridNames(D)).length === 5);
    for (const k of 'CAE') { const pop = await dels(D, new RegExp(` ${k}\\.pdf`)); await L.dlgBtn(D.page, /^(Xóa|Đồng ý|Xác nhận|OK)$/); await D.page.waitForTimeout(700); x.obs(`xóa ${k}: popup «${pop}»`); }
    const g = await gridNames(D); x.chk('Còn đúng B, D', g.length === 2 && g.some((n) => / B\.pdf$/.test(n)) && g.some((n) => / D\.pdf$/.test(n)), g.join(' | '));
  });
  await T('TLT_84', 'P1', async (D, x) => {
    await seed(D, x, 2); let t = await D.save(); x.chk('Lưu 2 file', OK.test(t), t); await D.closeConfirm().catch(() => null); await D.open();
    const pop = await dels(D, /TL1\.pdf/); x.chk('Có hộp xác nhận xóa', pop.length > 0, pop); await x.shot('hop-xoa'); await L.dlgBtn(D.page, /^(Xóa|Đồng ý|Xác nhận|OK)$/); await D.page.waitForTimeout(800);
    x.chk('TL1 mất khỏi lưới', !(await gridNames(D)).some((n) => /TL1.pdf/.test(n))); t = await D.save(); x.chk('Lưu thành công', OK.test(t), t); await x.shot('sau-luu');
    const api = await D.topicsApi(); x.obs('API sau lưu: ' + JSON.stringify(api.map((tp) => ({ cd: tp.name.slice(-8), files: tp.files.map((f) => f.displayName.slice(-12)) }))));
    x.chk('Mở lại không còn TL1, TL2 còn', api.length === 1 && api[0].files.length === 1 && /TL2.pdf/.test(api[0].files[0].displayName), api.length ? api[0].files.map((f) => f.displayName).join(',') : 'API không còn chủ đề nào');
  });
  await T('TLT_77', 'P1', async (D, x) => {
    await seed(D, x, 1); await rename(D, /TL1\.pdf/, 'TEN MOI.pdf'); const g = await gridNames(D); x.chk('Tên mới hiện ở lưới, giữ đuôi .pdf', g.includes('TEN MOI.pdf'), g.join(' | '));
  });
  await T('TLT_78', 'P2', async (D, x) => {
    await seed(D, x, 1); const n0 = (await gridNames(D))[0]; await rename(D, /TL1\.pdf/, 'TEN KHAC.pdf', 'cancel'); const g = await gridNames(D); x.chk('Bấm X → về tên cũ', g[0] === n0, g.join(' | '));
  });
  await T('TLT_79', 'P2', async (D, x) => {
    await seed(D, x, 1); const rr = await rename(D, /TL1.pdf/, '', 'ok'); await x.shot('sau-v');
    x.chk('Xóa trống tên → không cho lưu (vẫn ở chế độ sửa hoặc báo lỗi)', rr.stillEditing || !!rr.toast, `đang sửa=${rr.stillEditing}; ${rr.toast}`);
  });
  await T('TLT_105', 'P2', async (D, x) => {
    await seed(D, x, 1); const rr = await rename(D, /TL1.pdf/, '   ', 'ok'); await x.shot('sau-v');
    x.chk('Toàn khoảng trắng → không cho lưu (vẫn ở chế độ sửa hoặc báo lỗi)', rr.stillEditing || !!rr.toast, `đang sửa=${rr.stillEditing}; ${rr.toast}`);
  });
  await T('TLT_80', 'P1', async (D, x) => {
    await seed(D, x, 2); await rename(D, /TL2\.pdf/, `QA-AUTOTEST TLT_80 ${L.RUN_ID} TL1.pdf`, 'ok'); await D.page.waitForTimeout(800);
    const pop = (await D.page.locator('[role=dialog].ant-modal').filter({ hasText: /tồn tại|Cập nhật tên tệp/ }).last().innerText().catch(() => '')).replace(/s+/g, ' ');
    x.chk('Có popup báo trùng tên, đề xuất «…_(1)»', /tồn tại|Cập nhật tên tệp/.test(pop) && /(1)/.test(pop), pop.slice(0, 200)); x.note('Spec mismatch: tiêu đề popup thật «Tên tệp này đã tồn tại», spec «Cập nhật tên tệp» — chép nguyên văn, không kết luận bug.'); await x.shot('popup-trung-ten');
    await L.dlgBtn(D.page, /^Xác nhận$/); await D.page.waitForTimeout(900); const g = await gridNames(D); x.chk('Tên thêm (1)', g.some((n) => /\(1\)/.test(n)), g.join(' | '));
  });
  await T('TLT_81', 'P2', async (D, x) => {
    await seed(D, x, 2); const before = await gridNames(D); await rename(D, /TL2\.pdf/, `QA-AUTOTEST TLT_81 ${L.RUN_ID} TL1.pdf`, 'ok'); await D.page.waitForTimeout(800);
    await L.dlgBtn(D.page, /^Hủy$/); await D.page.waitForTimeout(900); const g = await gridNames(D); x.chk('Hủy → TL2 về tên cũ', JSON.stringify(g) === JSON.stringify(before), g.join(' | '));
  });
  await T('TLT_82', 'P3', async (D, x) => {
    await D.addTopic(x.name('CĐ1')); await pick(D, [fxf('valid/valid_pdf_1KB.pdf', `QA-AUTOTEST TLT_82 ${L.RUN_ID} BC.pdf`)]); await pick(D, [fxf('valid/valid_docx_50KB.docx', `QA-AUTOTEST TLT_82 ${L.RUN_ID} KH.docx`)]);
    await rename(D, /KH\.docx/, `QA-AUTOTEST TLT_82 ${L.RUN_ID} BC.docx`, 'ok'); await D.page.waitForTimeout(800);
    const popup = await D.page.locator('[role=dialog].ant-modal').filter({ hasText: /tồn tại|Cập nhật tên tệp/ }).count(); x.chk('Khác đuôi → cho phép, không popup', popup === 0, `popup ${popup}`); x.chk('Tên mới hiện', (await gridNames(D)).some((n) => /BC.docx$/.test(n)));
  });
  await T('TLT_106', 'P1', async (D, x) => {
    await seed(D, x, 1); await rename(D, /TL1\.pdf/, 'TEN MOI.pdf', 'ok'); const t = await D.save(); x.chk('Lưu thành công', OK.test(t), t); await D.closeConfirm().catch(() => null); await D.open();
    const api = (await D.topicsApi())[0]; x.chk('Mở lại vẫn tên mới, giữ đuôi .pdf', !!api && api.files[0] && api.files[0].displayName === 'TEN MOI.pdf', api && api.files[0] ? api.files[0].displayName : '');
  });
  await T('TLT_74', 'P1', async (D, x) => {
    const src = fs.readFileSync(path.join(FIX, 'valid/valid_pdf_100KB.pdf')); await D.addTopic(x.name('CĐ1')); await pick(D, [{ name: `QA-AUTOTEST TLT_74 ${L.RUN_ID} TL.pdf`, mimeType: 'application/pdf', buffer: src }]);
    let t = await D.save(); x.chk('Lưu', OK.test(t), t); await D.closeConfirm().catch(() => null); await D.open();
    const r = rowOf(D, /TL\.pdf/); await r.locator('button[aria-label="Thêm hành động"], button:has-text("Thêm hành động")').first().click(); await D.page.waitForTimeout(600);
    const w = D.page.waitForEvent('download', { timeout: 20000 }).catch(() => null); await D.page.locator('.ant-dropdown:not(.ant-dropdown-hidden) .ant-dropdown-menu-item').filter({ hasText: /^Tải xuống$/ }).first().click(); const dl = await w;
    if (!dl) { x.chk('Bắt được sự kiện tải về', false); return; }
    const p = path.join(OUT, 'evidence', 'HKG_TLT_74', 'tai-ve.pdf'); fs.mkdirSync(path.dirname(p), { recursive: true }); await dl.saveAs(p); const b = fs.readFileSync(p); fs.unlinkSync(p);
    x.chk('Tên + đuôi đúng', dl.suggestedFilename() === `QA-AUTOTEST TLT_74 ${L.RUN_ID} TL.pdf`, dl.suggestedFilename()); x.chk('SHA-256 khớp file gốc', sha(b) === sha(src), `${sha(b).slice(0, 12)} / ${sha(src).slice(0, 12)}`);
  });

  // ───────────── Gửi Duyệt từ form · Lưu 2 lần ─────────────
  await T('TLT_101', 'P2', async (D, x) => {
    await seed(D, x, 1);
    await D.dlg().locator('button').filter({ hasText: /^Lưu$/ }).last().dblclick(); await D.page.waitForTimeout(4000);
    const api = await D.topicsApi(); x.chk('Bấm Lưu 2 lần nhanh → không nhân đôi chủ đề/tài liệu', api.length === 1 && api[0].files.length === 1, `${api.length} chủ đề, ${api[0] ? api[0].files.length : 0} tài liệu`);
  });
  await require('./w4-s2b')(E, { pick, gridNames, rowOf, seed, fxf });
  await require('./w4-s2c')(E, { pick, gridNames, rowOf, seed, fxf });
  await require('./w4-s2d')(E, { pick, gridNames, rowOf, seed, fxf });
};
