/**
 * Đo HKG_GME_148 — hai tab cùng form phiên: tab A xóa giấy mời + Lưu, tab B thêm giấy mời + Lưu.
 * Kỳ vọng D-96 / D-89: tab sau phải báo xung đột / yêu cầu tải lại; không ghi đè im lặng.
 *
 *   cd TestTenant
 *   node --use-system-ca projects/HKG/probe-gme148-twotab.js
 */
const fs = require('fs');
const path = require('path');
const H = require('./w6-gme-p2-lib');

const CONFLICT_RE = /đã (được )?(thay đổi|cập nhật|xử lý)|xung đột|tải lại|không còn|thất bại|conflict|modified|reload|phiên bản|người khác|đã bị|concurrency/i;
const SUCCESS_RE = /thành công/i;

(async () => {
  const S = await H.init('probe-gme148-twotab', ['admin_A', 'chu_tri', 'thanh_vien', 'thu_ky', 'ho_tro']);
  const { W, RUN, V, B } = S;
  const P = () => S.page;
  const ERR = /\b50[0-4]\b|Internal Server Error|Exception|stack ?trace|Cannot read/i;

  const delGmRow = async (page, needle) => {
    const root = page.locator('body');
    const row = root.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: needle }).first();
    if (!(await row.count())) return { ok: false, why: 'không thấy dòng' };
    const tip = await S.rowIconByTip(row, /Xóa|Delete/i);
    if (!tip) {
      const btn = row.locator('button[aria-label="Xóa"], button[aria-label=delete], [aria-label=delete]').first();
      if (!(await btn.count())) return { ok: false, why: 'không thấy nút Xóa' };
      await btn.click({ force: true }).catch(() => null);
    } else await tip.el.click({ force: true }).catch(() => null);
    await page.waitForTimeout(1000);
    await W.dlgBtn(page, /^(Xóa|Xác nhận|Đồng ý|OK)$/).catch(() => null);
    await page.waitForTimeout(1500);
    return { ok: true };
  };

  const saveOn = async (page) => {
    const footer = page.locator('button').filter({ hasText: /^\s*Lưu\s*$/ }).last();
    const respP = page.waitForResponse((r) => /\/api\/meeting-config\//i.test(r.url()) && r.request().method() !== 'GET', { timeout: 20000 }).catch(() => null);
    if (await footer.count()) await footer.click().catch(() => null);
    await page.waitForTimeout(800);
    const roomConflict = page.locator('.ant-modal-confirm, [role=dialog], .ant-modal').filter({ hasText: /trùng khung giờ|vẫn muốn tiếp tục lưu/i }).last();
    if (await roomConflict.isVisible().catch(() => false)) {
      await roomConflict.getByRole('button', { name: /^\s*Vẫn lưu\s*$/ }).click().catch(() => null);
      await page.waitForTimeout(1200);
    }
    const resp = await respP;
    const toast = await W.toastPoll(page, 16);
    const popup = await page.locator('.ant-modal-confirm:visible, .ant-notification-notice:visible, .ant-message:visible, [role=alert]:visible').allInnerTexts().catch(() => []);
    const blob = [toast, ...(popup || [])].join(' ').replace(/\s+/g, ' ');
    const http = resp ? resp.status() : null;
    return { toast, popup: (popup || []).join(' | ').slice(0, 220), blob, http, okHttp: resp ? resp.ok() : null };
  };

  const gmRowsOn = async (page) => page.evaluate(() => [...document.querySelectorAll('.ant-table-tbody tr.ant-table-row')]
    .filter((r) => r.getClientRects().length)
    .map((r) => r.innerText.replace(/\s+/g, ' ').trim())
    .filter((t) => /GM|\.docx|\.pdf|QA-AUTOTEST/i.test(t)));

  await S.gm('HKG_GME_148', 'Hai tab cùng mở form phiên: tab A xóa giấy mời + Lưu, tab B thêm giấy mời + Lưu', 'P1', async (c, m, tag) => {
    const nameA = await S.addDocx(tag, 'A');
    const tSeed = await S.saveForm();
    await c.ev(P(), 'tab1-sau-them-A');
    if (!SUCCESS_RE.test(tSeed || '')) return B('TOOL', `Không seed được giấy mời A trước hai tab · toast="${tSeed}"`);

    // Tab 1 giữ form mở (stale sau khi tab 2 cũng mở cùng phiên).
    if (!(await S.openEdit(m))) return B('TOOL', 'Không mở lại form tab 1 sau seed A.');
    await c.ev(P(), 'tab1-form-mo');

    // Tab 2: cùng phiên, form riêng (context mới, cùng admin).
    const tab2 = await W.login(S.browser, 'admin_A');
    let out;
    try {
      const p2 = tab2.page;
      // Tạm gắn S.page = p2 để tái dùng openEdit/addDocx helpers.
      const page1 = S.page;
      S.page = p2;
      if (!(await S.openEdit(m))) {
        S.page = page1;
        return B('TOOL', 'Không mở được form tab 2.');
      }
      await c.ev(p2, 'tab2-form-mo');
      const rows2Before = await gmRowsOn(p2);
      S.page = page1;

      // Tab 1: xóa A + Lưu
      const del = await delGmRow(page1, 'A');
      await c.ev(page1, 'tab1-sau-xoa-A');
      if (!del.ok) return B('TOOL', `Tab 1 không xóa được giấy mời A: ${del.why}`);
      const s1 = await saveOn(page1);
      await c.ev(page1, 'tab1-sau-luu-xoa');

      // Tab 2 (form cũ còn A): thêm B + Lưu
      S.page = p2;
      let nameB = null;
      let addErr = null;
      try { nameB = await S.addDocx(tag, 'B'); } catch (e) { addErr = String(e.message || e).slice(0, 180); }
      await c.ev(p2, 'tab2-sau-them-B');
      const s2 = await saveOn(p2);
      await c.ev(p2, 'tab2-sau-luu');
      S.page = page1;

      // Đọc kết quả cuối sau F5/mở lại từ tab 1
      await page1.goto(W.BASE + '/admin/meetings', { waitUntil: 'domcontentloaded', timeout: 30000 }).catch(() => null);
      if (!(await S.openEdit(m))) return B('TOOL', 'Không mở lại form để đọc kết quả cuối.');
      const finalRows = await S.gmRows();
      await c.ev(page1, 'ket-qua-cuoi');

      const hasA = finalRows.some((r) => r.includes(`${tag} ${RUN} A`) || (nameA && r.includes(nameA.replace(/\.docx$/, ''))));
      const hasB = finalRows.some((r) => r.includes(`${tag} ${RUN} B`) || (nameB && r.includes(String(nameB).replace(/\.docx$/, ''))));
      const conflict = CONFLICT_RE.test(s2.blob + ' ' + (s2.popup || ''));
      const silentOk = SUCCESS_RE.test(s2.toast || '') && !conflict;
      const tab1Ok = SUCCESS_RE.test(s1.toast || '') || s1.okHttp === true;

      // D-96: tab sau đổi bản ghi cũ phải báo tải lại / xung đột; không được thành công giả ghi đè im lặng.
      const ok = tab1Ok && conflict && !silentOk && !ERR.test(s1.blob + s2.blob);
      out = V(ok,
        `seedA="${tSeed}" · tab2 trước [${rows2Before.map((r) => r.slice(0, 40)).join(' | ')}] · xóaA=${del.ok} · tab1.save="${s1.toast}" http=${s1.http}` +
        ` · tab2.addB=${nameB || addErr || '—'} · tab2.save="${s2.toast}" popup="${s2.popup}" http=${s2.http}` +
        ` · conflict=${conflict} · silentOverwrite=${silentOk} · cuối hasA=${hasA} hasB=${hasB} rows=${finalRows.length}` +
        ` (D-96: báo xung đột / yêu cầu tải lại)`);

      if (!ok && silentOk) {
        out.label = 'Potential Failure — ghi đè im lặng hai tab (D-96 / L-92 cùng kiểu)';
      }
    } finally {
      await tab2.ctx.close().catch(() => null);
      S.page = S.adm.page || S.page;
    }
    return out;
  });

  await S.finish();
  const row = S.R.results.find((r) => r.id === 'HKG_GME_148');
  console.log('DONE', row ? `${row.status} | ${String(row.actual).slice(0, 240)}` : 'không có kết quả');
  process.exit(row && ['PASS', 'FAIL', 'BLOCKED', 'OBSERVED', 'RECORDED'].includes(row.status) ? 0 : 1);
})().catch((e) => { console.error(e); process.exit(1); });
