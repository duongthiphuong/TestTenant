/**
 * Sheet «Tài liệu phiên - Tệp, nhóm» — nhóm 2: popup «Sửa tài liệu», Hạn truy cập, popup «Nhóm tài liệu».
 * Gọi từ w4-s2.js với các hàm dùng chung (pick, gridNames, rowOf, seed, fxf).
 */
module.exports = async function s2b(E, H) {
  const { T, OK, L } = E;
  const { gridNames, rowOf, seed, fxf } = H;
  const pEdit = (D) => D.page.locator('[role=dialog].ant-modal').filter({ hasText: 'Sửa tài liệu' }).last();
  const pGroup = (D) => D.page.locator('[role=dialog].ant-modal').filter({ hasText: /Tên nhóm tài liệu/ }).last();
  const openEditDoc = async (D, re) => { const r = rowOf(D, re); await r.locator('button[aria-label="Thêm hành động"], button:has-text("Thêm hành động")').first().click(); await D.page.waitForTimeout(600); await D.page.locator('.ant-dropdown:not(.ant-dropdown-hidden) .ant-dropdown-menu-item').filter({ hasText: /^Chỉnh sửa$/ }).first().click(); await D.page.waitForTimeout(1200); };
  const typeIn = async (loc, text) => { await loc.click(); await loc.page().keyboard.press('Control+A'); await loc.page().keyboard.press('Delete'); if (text) await loc.page().keyboard.type(text, { delay: 8 }); };
  const ddmmyyyy = (d) => `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const dayOffset = (n) => { const d = new Date(Date.now() + 7 * 3600e3); d.setUTCDate(d.getUTCDate() + n); return new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()); };
  const errText = (D) => D.page.evaluate(() => [...document.querySelectorAll('.ant-message-notice,.ant-form-item-explain-error')].map((e) => e.innerText.trim()).join(' | '));
  const toastPollS = async (D) => { let t = ''; for (let i = 0; i < 10; i++) { await D.page.waitForTimeout(250); const e = await D.page.evaluate(() => [...document.querySelectorAll('.ant-message-notice,[role=alert]')].map((n) => n.innerText.replace(/\s+/g, ' ').trim()).join(' | ')); if (e && !t.includes(e)) t += (t ? ' | ' : '') + e; } return t; };
  const one = async (D, x) => { await seed(D, x, 1); };
  const groups = (tp) => ((tp && tp.groupFiles) || []).map((g) => ({ name: g.name ?? g.displayName ?? g.groupName ?? g.title ?? null, n: (g.files || g.documentTopicFiles || g.groupFiles || g.items || []).length, keys: Object.keys(g).join(',') }));
  const visible = async (loc) => (await loc.count()) > 0 && (await loc.isVisible().catch(() => false));

  for (const [code, label, val] of [['TLT_40', 'xóa trống', ''], ['TLT_107', 'toàn khoảng trắng (3 dấu cách)', '   ']]) {
    await T(code, 'P2', async (D, x) => {
      await one(D, x); await openEditDoc(D, /TL1\.pdf/); const n0 = await pEdit(D).locator('input[placeholder="Tên tài liệu"]').inputValue();
      await typeIn(pEdit(D).locator('input[placeholder="Tên tài liệu"]'), val); await pEdit(D).locator('button').filter({ hasText: /^Lưu$/ }).click(); await D.page.waitForTimeout(1200);
      const still = await visible(pEdit(D)); const e = await errText(D); await x.shot('sau-luu');
      x.chk(`Tên tài liệu ${label} → không lưu được (popup còn mở hoặc báo lỗi)`, still || !!e, `popup còn=${still}; ${e}`);
      if (still) await pEdit(D).locator('button').filter({ hasText: /^Hủy$/ }).click().catch(() => null); await D.page.waitForTimeout(600);
      x.chk('Tên cũ không đổi', (await gridNames(D)).some((g) => g === n0), (await gridNames(D)).join(' | '));
    });
  }
  await T('TLT_38', 'P2', async (D, x) => {
    await one(D, x); await openEditDoc(D, /TL1\.pdf/); const n0 = await pEdit(D).locator('input[placeholder="Tên tài liệu"]').inputValue();
    await typeIn(pEdit(D).locator('input[placeholder="Tên tài liệu"]'), 'TEN KHAC.pdf'); await pEdit(D).locator('.ant-switch').first().click(); await typeIn(pEdit(D).locator('input[placeholder="Chọn một ngày"]'), ddmmyyyy(dayOffset(1))); await D.page.keyboard.press('Enter'); await D.page.waitForTimeout(500);
    await pEdit(D).locator('button').filter({ hasText: /^Hủy$/ }).click(); await D.page.waitForTimeout(900); await openEditDoc(D, /TL1\.pdf/);
    x.chk('Mở lại: tên không đổi', (await pEdit(D).locator('input[placeholder="Tên tài liệu"]').inputValue()) === n0);
    x.chk('Mở lại: «không công khai» vẫn Tắt', !(await pEdit(D).locator('.ant-switch').first().evaluate((e) => e.classList.contains('ant-switch-checked'))));
    x.chk('Mở lại: Hạn truy cập trống', (await pEdit(D).locator('input[placeholder="Chọn một ngày"]').inputValue()) === '');
  });
  await T('TLT_36', 'P1', async (D, x) => {
    await one(D, x); await openEditDoc(D, /TL1\.pdf/); const sel = pEdit(D).locator('.ant-select').first();
    x.chk('Popup có đủ trường (Tên · Hạn · Truy cập)', (await pEdit(D).locator('input[placeholder="Tên tài liệu"]').count()) === 1 && (await pEdit(D).locator('input[placeholder="Chọn một ngày"]').count()) === 1);
    await pEdit(D).locator('.ant-switch').nth(1).click().catch(() => null); await D.page.waitForTimeout(500);
    const r = await D.pick(sel, 'QA-AUTOTEST Người được ủy quyền'); x.chk('Thêm được người vào Truy cập', r.ok, r.opts.slice(0, 3).join(' / '));
    await pEdit(D).locator('button').filter({ hasText: /^Lưu$/ }).click(); const t = await toastPollS(D); x.obs(`toast Lưu tài liệu: «${t}» (spec «Lưu tài liệu thành công»)`); await D.page.waitForTimeout(800);
    await openEditDoc(D, /TL1\.pdf/); const c = await pEdit(D).locator('.ant-tag').evaluateAll((e) => e.map((n) => n.innerText.replace(/\s+/g, ' ').trim())); x.chk('Mở lại còn người vừa thêm', c.some((s) => s.includes('ủy quyền')), c.join(' / '));
  });

  // Hạn truy cập
  await T('TLT_47', 'P1', async (D, x) => {
    await one(D, x); const d = dayOffset(1); await openEditDoc(D, /TL1\.pdf/); await typeIn(pEdit(D).locator('input[placeholder="Chọn một ngày"]'), ddmmyyyy(d)); await D.page.keyboard.press('Enter'); await D.page.waitForTimeout(500);
    const v = await pEdit(D).locator('input[placeholder="Chọn một ngày"]').inputValue(); x.obs(`ô hạn sau khi gõ ${ddmmyyyy(d)}: «${v}»`); await pEdit(D).locator('button').filter({ hasText: /^Lưu$/ }).click(); await D.page.waitForTimeout(1500);
    const row = (await rowOf(D, /TL1\.pdf/).innerText()).replace(/\s+/g, ' '); x.chk('Lưới hiển thị hạn dd/mm/yyyy', row.includes(ddmmyyyy(d)), row.slice(-60));
    const t = await D.save(); x.chk('Lưu phiên thành công', OK.test(t), t); const api = (await D.topicsApi())[0]; const ex = api && api.files[0] && api.files[0].accessExpirationDate; x.chk('API lưu hạn', !!ex, `API ${ex}`);
  });
  await T('TLT_48', 'P1', async (D, x) => {
    await one(D, x); await openEditDoc(D, /TL1\.pdf/); await pEdit(D).locator('input[placeholder="Chọn một ngày"]').click(); await D.page.waitForTimeout(700);
    const y = dayOffset(-1), td = dayOffset(0);
    const cell = (d) => D.page.locator(`.ant-picker-dropdown:not(.ant-picker-dropdown-hidden) td[title="${iso(d)}"]`);
    x.chk('Lịch mở ra', (await D.page.locator('.ant-picker-dropdown:not(.ant-picker-dropdown-hidden)').count()) > 0); await x.shot('lich');
    x.chk('Ngày hôm qua bị vô hiệu', (await cell(y).count()) > 0 && (await cell(y).evaluate((e) => e.classList.contains('ant-picker-cell-disabled'))), `${iso(y)}`);
    x.obs(`hôm nay ${iso(td)}: ${(await cell(td).count()) ? ((await cell(td).evaluate((e) => e.classList.contains('ant-picker-cell-disabled'))) ? 'bị vô hiệu' : 'chọn được') : 'không thấy ô'}`);
  });
  await T('TLT_49', 'P1', async (D, x) => {
    await one(D, x); await openEditDoc(D, /TL1\.pdf/); await pEdit(D).locator('input[placeholder="Chọn một ngày"]').click(); await D.page.waitForTimeout(700);
    const c = D.page.locator(`.ant-picker-dropdown:not(.ant-picker-dropdown-hidden) td[title="${iso(dayOffset(0))}"]`); const dis = (await c.count()) ? await c.evaluate((e) => e.classList.contains('ant-picker-cell-disabled')) : null;
    x.obs(`hạn = hôm nay: ô ${dis === null ? 'không thấy' : dis ? 'bị vô hiệu' : 'chọn được'} (spec TLPH_95 chỉ > ngày phiên — ghi nhận)`);
  });
  for (const [code, bad, label] of [['TLT_51', '31/02/2027', 'ngày không tồn tại'], ['TLT_104', 'abc', 'chữ không phải ngày']]) {
    await T(code, 'P2', async (D, x) => {
      await one(D, x); await openEditDoc(D, /TL1\.pdf/); const inp = pEdit(D).locator('input[placeholder="Chọn một ngày"]'); await typeIn(inp, bad); await D.page.keyboard.press('Enter'); await pEdit(D).locator('input[placeholder="Tên tài liệu"]').click(); await D.page.waitForTimeout(600);
      const v = await inp.inputValue(); x.chk(`Gõ «${bad}» (${label}) → không nhận`, v === '' || v !== bad, `ô: «${v}»`);
      await pEdit(D).locator('button').filter({ hasText: /^Lưu$/ }).click(); await D.page.waitForTimeout(1200); const row = (await rowOf(D, /TL1\.pdf/).innerText().catch(() => '')).replace(/\s+/g, ' '); x.chk('Lưới không hiện giá trị rác', !row.includes(bad), row.slice(-50));
    });
  }

  // Nhóm tài liệu
  const openGroup = async (D) => { await D.page.locator('button').filter({ hasText: /Thêm nhóm tài liệu/ }).last().click(); await D.page.waitForTimeout(1300); };
  const groupAddFiles = async (D, files) => { await pGroup(D).locator('button').filter({ hasText: /Thêm tài liệu/ }).first().click(); await D.page.waitForTimeout(1300); await D.page.locator('input[type=file]').last().setInputFiles(files); await D.page.waitForTimeout(2800); await D.page.locator('[role=dialog].ant-modal').filter({ hasText: 'File chờ xác nhận' }).last().locator('button').filter({ hasText: /^Xác nhận$/ }).last().click().catch(() => null); await D.page.waitForTimeout(1500); };
  const groupSave = async (D) => { await pGroup(D).locator('button').filter({ hasText: /^Lưu$/ }).click(); return toastPollS(D); };
  const gname = (D) => pGroup(D).locator('input[placeholder="Tên nhóm tài liệu"]');
  await T('TLT_53', 'P1', async (D, x) => {
    await D.addTopic(x.name('CĐ1')); await openGroup(D); await typeIn(gname(D), 'Nhóm1'); await groupAddFiles(D, [fxf('valid/valid_pdf_1KB.pdf', `QA-AUTOTEST TLT_53 ${L.RUN_ID} G1.pdf`), fxf('valid/valid_docx_50KB.docx', `QA-AUTOTEST TLT_53 ${L.RUN_ID} G2.docx`)]);
    const n = await pGroup(D).locator('.ant-table-tbody tr.ant-table-row').count(); x.chk('Popup nhóm có 2 file', n === 2, `${n} dòng`); const t = await groupSave(D); x.chk('Toast «Lưu nhóm tài liệu thành công»', /Lưu nhóm tài liệu thành công/.test(t), t);
    const body = (await D.dlg().innerText()).replace(/\s+/g, ' '); x.chk('Nhóm hiện trong chủ đề', body.includes('Nhóm1'));
    const s = await D.save(); x.chk('Lưu phiên thành công', OK.test(s), s); const api = (await D.topicsApi())[0]; x.obs('API groupFiles: ' + JSON.stringify(groups(api))); x.chk('API có 1 nhóm tên Nhóm1 với 2 file', groups(api).length === 1 && groups(api)[0].name === 'Nhóm1' && groups(api)[0].n === 2, JSON.stringify(groups(api)));
  });
  for (const [code, pr, val, label] of [['TLT_58', 'P1', '', 'để trống'], ['TLT_59', 'P2', '   ', 'toàn khoảng trắng']]) {
    await T(code, pr, async (D, x) => {
      await D.addTopic(x.name('CĐ1')); await openGroup(D); await typeIn(gname(D), val); const t = await groupSave(D); const e = await errText(D); await x.shot('sau-luu');
      x.chk(`Tên nhóm ${label} → báo lỗi / không lưu`, /Không thể để trống/.test(t + e) || (await visible(pGroup(D))), `${t} ${e}`); x.obs(`chữ báo: «${t} ${e}» (spec «Không thể để trống!»)`);
    });
  }
  await T('TLT_60', 'P3', async (D, x) => {
    await D.addTopic(x.name('CĐ1')); await openGroup(D); await typeIn(gname(D), '  Nhom60  '); await groupAddFiles(D, [fxf('valid/valid_pdf_1KB.pdf', `QA-AUTOTEST TLT_60 ${L.RUN_ID} G1.pdf`)]); const t = await groupSave(D); const s = await D.save(); x.chk('Lưu', OK.test(s), `${t} / ${s}`);
    const api = (await D.topicsApi())[0]; const nm = groups(api)[0] ? groups(api)[0].name : null; x.chk('Tên nhóm đã cắt khoảng trắng', nm === 'Nhom60', `API «${nm}» ${JSON.stringify(groups(api))}`);
  });
  await T('TLT_61', 'P1', async (D, x) => {
    const s = ('G' + 'x'.repeat(300)).slice(0, 256); await D.addTopic(x.name('CĐ1')); await openGroup(D); await gname(D).fill(s); await groupAddFiles(D, [fxf('valid/valid_pdf_1KB.pdf', `QA-AUTOTEST TLT_61 ${L.RUN_ID} G1.pdf`)]);
    const t = await groupSave(D); x.obs(`toast: ${t}`); const sv = await D.save(); const api = (await D.topicsApi())[0]; const nm = groups(api)[0] ? (groups(api)[0].name || '') : ''; x.chk('Lưu được, giữ đủ 256', nm.length === 256, `API dài ${nm.length}; ${sv}`);
  });
  await T('TLT_62', 'P1', async (D, x) => {
    const s = ('G' + 'x'.repeat(300)).slice(0, 257); await D.addTopic(x.name('CĐ1')); await openGroup(D); await gname(D).fill(s); const v = await gname(D).inputValue(); await groupAddFiles(D, [fxf('valid/valid_pdf_1KB.pdf', `QA-AUTOTEST TLT_62 ${L.RUN_ID} G1.pdf`)]);
    const t = await groupSave(D); const e = await errText(D); x.obs(`ô sau nhập 257: dài ${v.length}; toast/lỗi: ${t} ${e} (spec «Tên nhóm tài liệu không vượt quá 256 ký tự!»)`);
    const api = (await D.topicsApi())[0]; x.chk('Không lưu nhóm 257 ký tự', !groups(api).some((g) => (g.name || '').length > 256) && (v.length <= 256 || !/thành công/.test(t)), `ô ${v.length}; ${t}`);
  });
  await T('TLT_54', 'P3', async (D, x) => {
    await D.addTopic(x.name('CĐ1')); await openGroup(D); await typeIn(gname(D), 'Nhom54'); await groupAddFiles(D, [fxf('valid/valid_pdf_1KB.pdf', `QA-AUTOTEST TLT_54 ${L.RUN_ID} G1.pdf`)]);
    await pGroup(D).locator('button').filter({ hasText: /^Hủy$/ }).click(); const t = await toastPollS(D); await D.page.waitForTimeout(600); x.obs(`toast khi Hủy: «${t}» (spec ghi toast «Lưu nhóm tài liệu không thành công»)`);
    x.chk('Hủy → không tạo nhóm', !(await D.dlg().innerText()).includes('Nhom54'));
  });
  await T('TLT_56', 'P2', async (D, x) => {
    await D.addTopic(x.name('CĐ1')); await openGroup(D); await typeIn(gname(D), 'Nhom56'); const t = await groupSave(D); const e = await errText(D); x.obs(`nhóm có tên, không file → Lưu: toast «${t}» ${e}; popup ${(await visible(pGroup(D))) ? 'còn mở' : 'đã đóng'} (Q-HKG-144, D-33 R-23)`);
  });
  await T('TLT_64', 'P3', async (D, x) => {
    await D.addTopic(x.name('CĐ1')); for (const k of [1, 2]) { await openGroup(D); await typeIn(gname(D), 'Nhom1'); await groupAddFiles(D, [fxf('valid/valid_pdf_1KB.pdf', `QA-AUTOTEST TLT_64 ${L.RUN_ID} G${k}.pdf`)]); const t = await groupSave(D); x.obs(`nhóm ${k} cùng tên: toast «${t}»`); await D.page.waitForTimeout(500); }
    const s = await D.save(); const api = (await D.topicsApi())[0]; x.obs(`Lưu: ${s}; API: ${groups(api).length} nhóm (cho phép hay chặn trùng — chưa chốt)`);
  });
};
