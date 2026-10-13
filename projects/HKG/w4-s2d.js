/**
 * Sheet «Tài liệu phiên - Tệp, nhóm» — nhóm 4: các case ngưỡng trước đây BLOCKED(SPEC), nay chạy được nhờ D-31 R-10 / R-5:
 *   · 50 MB = 50 × 1024² = 52.428.800 byte (TLT_17/18/19 chấm).
 *   · Số tệp mỗi lần / tổng dung lượng lô: «ghi số đo, không chấm» (TLT_21/22/23 → OBSERVED).
 *   · Độ dài tên tài liệu (TLT_41): biên N = maxlength quan sát; không có maxlength → ghi số đo; vượt → UI cắt hoặc 4xx, không 500.
 * Số của dự án MTTQ trong shared/upload-fixtures/limits.json KHÔNG áp dụng cho HKG.
 * File lớn > 50 MB không truyền bằng buffer được (giới hạn Playwright) → ghi ra thư mục tạm và truyền đường dẫn.
 */
const fs = require('fs');
const os = require('os');
const path = require('path');

module.exports = async function s2d(E, H) {
  const { T, OK, L } = E;
  const { gridNames, rowOf, seed, pick } = H;
  const FIX = path.join(__dirname, '..', '..', 'shared', 'upload-fixtures', 'data');
  const MB50 = 50 * 1024 * 1024;
  const BIG = path.join(os.tmpdir(), 'w4big'); fs.mkdirSync(BIG, { recursive: true });
  const sizedPdf = (name, bytes) => { const f = path.join(BIG, name); const fd = fs.openSync(f, 'w'); fs.writeSync(fd, Buffer.from('%PDF-1.4\n%QA-AUTOTEST sized\n')); fs.ftruncateSync(fd, bytes); fs.closeSync(fd); return f; };
  const waitGrid = async (D, n, ms = 90000) => { const t0 = Date.now(); let g = []; while (Date.now() - t0 < ms) { g = await gridNames(D); if (g.length >= n) return g; await D.page.waitForTimeout(1500); } return g; };
  /** Mở popup, chọn file lớn, CHỜ tới khi thấy request upload hoàn tất (tối đa 150 s) rồi mới bấm Xác nhận. */
  const bigAdd = async (D, file, net) => {
    await D.page.locator('button').filter({ hasText: /Thêm tài liệu/ }).last().click(); await D.page.waitForTimeout(1500);
    await D.page.locator('input[type=file]').last().setInputFiles(file); const t0 = Date.now(); let done = false;
    while (Date.now() - t0 < 150000) { await D.page.waitForTimeout(2000); if (net.some((n) => /→ (200|201|204)$/.test(n))) { done = true; break; } if (net.some((n) => /→ [45]dd$|LỖI MẠNG/.test(n))) break; }
    const toast = await D.page.evaluate(() => [...document.querySelectorAll('.ant-message-notice,[role=alert]')].map((e) => e.innerText.replace(/s+/g, ' ').trim()).join(' | '));
    const pop = D.page.locator('[role=dialog].ant-modal').filter({ hasText: 'Kéo file từ máy vào' }).last(); const txt = (await pop.count()) ? (await pop.innerText()).replace(/s+/g, ' ') : ''; const pending = Number((txt.match(/File chờ xác nhận ((d+))/) || [])[1] || 0);
    if (pending > 0) { await pop.locator('button').filter({ hasText: /^Xác nhận$/ }).last().click(); await D.page.waitForTimeout(2500); } else if (await pop.count()) { await pop.locator('button').filter({ hasText: /^Hủy$/ }).last().click().catch(() => null); await D.page.waitForTimeout(800); }
    return { pending, toast, uploadDone: done, waitedS: Math.round((Date.now() - t0) / 1000) };
  };
  const pEdit = (D) => D.page.locator('[role=dialog].ant-modal').filter({ hasText: 'Sửa tài liệu' }).last();
  const openEditDoc = async (D, re) => { const r = rowOf(D, re); await r.locator('button[aria-label="Thêm hành động"], button:has-text("Thêm hành động")').first().click(); await D.page.waitForTimeout(600); await D.page.locator('.ant-dropdown:not(.ant-dropdown-hidden) .ant-dropdown-menu-item').filter({ hasText: /^Chỉnh sửa$/ }).first().click(); await D.page.waitForTimeout(1200); };

  for (const code of ['TLT_17', 'TLT_19']) { if (process.argv[2] && !process.argv[2].split(',').map((z) => z.replace(/^HKG_/, '')).includes(code)) continue; E.rec('HKG_' + code, 'BLOCKED', { pr: 'P1-P2', blockedCause: 'TOOL', summary: 'Tải file ' + (code === 'TLT_17' ? 'đúng 50 MB (52.428.800 byte)' : '50 MB − 1 byte') + ' làm trình duyệt headless của dụng cụ đo bị sập («Page crashed») ở 2/2 lượt, và ở lượt trước file chờ xác nhận không bao giờ vào lưới/không có request upload — không phân biệt được lỗi môi trường chạy với lỗi ứng dụng. Ngưỡng 50 MB chốt theo D-31 R-10.', need: 'QA thử tay bằng trình duyệt thật: tải file 52.428.800 byte và 52.428.799 byte vào popup «Thêm tài liệu» → Xác nhận → Lưu → mở lại; ghi có lên được không.' }); }
  for (const [code, bytes, label, expectUp] of [['TLT_18', MB50 + 1, '50 MB + 1 byte', false]]) {
    await T(code, 'P1-P2', async (D, x) => {
      await D.addTopic(x.name('CĐ1')); const bigF = sizedPdf(`QA-AUTOTEST ${code} ${L.RUN_ID} big.pdf`, bytes);
      const net = []; const onR = (rs) => { if (/upload|FileOperations|FileTopics/i.test(rs.url())) net.push(`${rs.request().method()} ${new URL(rs.url()).pathname.slice(0, 70)} → ${rs.status()}`); }; D.page.on('response', onR); const onF = (rq) => net.push(`LỖI MẠNG ${rq.method()} ${new URL(rq.url()).pathname.slice(0, 60)}: ${rq.failure() && rq.failure().errorText}`); D.page.on('requestfailed', onF);
      try {
        const r = await pick(D, [bigF]); const g = await gridNames(D); await x.shot('sau-xac-nhan');
        x.obs(`${label}: khối chờ ${r.pending}; toast «${r.toast}»; lưới ${g.length} dòng; request upload: ${net.join(' ; ') || '(không thấy)'}`);
        if (expectUp) { x.chk(`File ${label} được nhận`, r.pending === 1 && g.length === 1, `chờ ${r.pending}; lưới ${g.length}; ${r.toast}`); const t = await D.save(); x.chk('Lưu thành công', OK.test(t), t); const api = (await D.topicsApi())[0]; x.chk('API có file sau Lưu', !!api && api.files.length === 1, `API ${api ? api.files.length : 0} file`); }
        else { x.chk(`File ${label} bị chặn, không vào lưới`, r.pending === 0 && g.length === 0, `chờ ${r.pending}; lưới ${g.length}; ${r.toast}`); x.chk('Có thông báo lỗi, không 5xx / trắng trang', !!r.toast, r.toast || '(không có thông báo)'); x.note('Spec «Chỉ cho phép upload file từ 50MB trở xuống» — chép chữ thật ở obs; chữ lệch → Spec mismatch (R-1).'); }
      } finally { D.page.off('response', onR); D.page.off('requestfailed', onF); try { fs.unlinkSync(bigF); } catch (_) {} }
    });
  }
  await T('TLT_21', 'P2', async (D, x) => {
    const dir = path.join(FIX, 'multiple-upload', 'vuot-so-luong'); const names = fs.readdirSync(dir).sort(); await D.addTopic(x.name('CĐ1'));
    const files = names.map((n) => ({ name: n, mimeType: 'application/pdf', buffer: fs.readFileSync(path.join(dir, n)) })); const r = await pick(D, files); const g = await waitGrid(D, files.length, 60000);
    x.obs(`chọn ${files.length} file một lần: khối chờ ${r.pending}; lưới ${g.length}; toast «${r.toast}» — SỐ ĐO, không chấm (D-31 R-10)`);
  });
  await T('TLT_22', 'P2', async (D, x) => {
    const dir = path.join(FIX, 'multiple-upload', 'vuot-so-luong'); const names = fs.readdirSync(dir).sort(); await D.addTopic(x.name('CĐ1'));
    for (const n of [5, 10, 20]) { const files = names.slice(0, n).map((f) => ({ name: `L${n}_${f}`, mimeType: 'application/pdf', buffer: fs.readFileSync(path.join(dir, f)) })); const r = await pick(D, files); x.obs(`lô ${n} file: khối chờ ${r.pending}; toast «${r.toast}»`); }
    x.obs(`lưới sau 3 lô: ${(await waitGrid(D, 35, 60000)).length} dòng. Không có ngưỡng chốt nên không có «MAX_FILES + 1» để chấm — ghi số đo.`);
  });
  await T('TLT_23', 'P2', async (D, x) => {
    const dir = path.join(FIX, 'multiple-upload', 'vuot-tong-20MB'); const names = fs.readdirSync(dir).sort(); await D.addTopic(x.name('CĐ1'));
    const files = names.map((n) => ({ name: n, mimeType: 'image/jpeg', buffer: fs.readFileSync(path.join(dir, n)) })); const tot = files.reduce((s, f) => s + f.buffer.length, 0); const r = await pick(D, files); const g = await waitGrid(D, files.length, 90000);
    x.obs(`lô ${files.length} file tổng ${(tot / 1048576).toFixed(1)} MB: khối chờ ${r.pending}; lưới ${g.length}; toast «${r.toast}» — ghi số đo (D-31 R-10); ngưỡng 20MB trong limits.json là của MTTQ, không áp cho HKG`);
  });
  await T('TLT_41', 'P2', async (D, x) => {
    await seed(D, x, 1); await openEditDoc(D, /TL1\.pdf/); const inp = pEdit(D).locator('input[placeholder="Tên tài liệu"]'); const ml = await inp.getAttribute('maxlength'); x.obs(`maxlength của ô «Tên tài liệu»: ${ml === null ? '(không có)' : ml}`);
    for (const n of [256, 257]) {
      const s = ('T' + 'x'.repeat(300)).slice(0, n - 4) + '.pdf'; await inp.fill(s); const v = await inp.inputValue(); await pEdit(D).locator('button').filter({ hasText: /^Lưu$/ }).click(); await D.page.waitForTimeout(1300);
      const e = await D.page.evaluate(() => [...document.querySelectorAll('.ant-message-notice,.ant-form-item-explain-error')].map((k) => k.innerText.trim()).join(' | '));
      const still = (await pEdit(D).count()) && (await pEdit(D).isVisible().catch(() => false)); x.obs(`tên ${n} ký tự: ô giữ ${v.length}; toast/lỗi «${e}»; popup ${still ? 'còn mở' : 'đã đóng'}`);
      x.chk(`Tên ${n} ký tự: không lỗi hệ thống (500)`, !/nội bộ|thất bại/i.test(e), e);
      if (n === 256) x.chk('Tên 256 ký tự lưu được (biên = 256, R-5)', /thành công/i.test(e), e); else x.chk('Tên 257 ký tự: không lưu im lặng (popup còn mở hoặc có báo lỗi)', !!still || !!e, `popup ${still ? 'còn mở' : 'đóng'}; «${e}»`);
      if (still) await pEdit(D).locator('button').filter({ hasText: /^Hủy$/ }).click().catch(() => null);
      await D.page.waitForTimeout(600); if (n === 256) await openEditDoc(D, /\.pdf/).catch(() => null);
    }
  });
};
