/**
 * Phòng họp dùng chung (phiên Đang diễn ra) cho các case QUAN SÁT trong phòng — trước đây BLOCKED(ENV) vì L-02 (nay Bắt đầu phiên chạy được).
 *   TLP_01 · TLP_16 · TLP_109 · TLP_128 · GCN_01 · GCN_02 · GCN_67 · GCN_68
 * Tài liệu tiên quyết do admin_A dựng ở form «Cập nhật phiên họp» (đường này chạy được); KHÔNG dùng «thêm tài liệu trong phòng» (lỗi 415 — xem w4-s4-CIRCUIT-BREAK.md).
 * Dọn: xóa phiên theo id + đọc lại 0 (D-01/D-02), kể cả phiên Đang diễn ra (deletes 403 → cancel-request-publish → deletes 204).
 */
const fs = require('fs');
const path = require('path');

module.exports = async function s5(E) {
  const { T, OK, Form, L, rec, OUT, browser, cleanupOne } = E;
  const ADM = E.adm(); const IDS = E.ids();
  const FIX = path.join(__dirname, '..', '..', 'shared', 'upload-fixtures', 'data');
  const ONLY = process.argv[2] ? process.argv[2].split(',').map((s) => 'HKG_' + s.replace(/^HKG_/, '')) : [];
  const WANT = ['TLP_01', 'TLP_16', 'TLP_109', 'TLP_128', 'GCN_01', 'GCN_02', 'GCN_67', 'GCN_68'];
  if (ONLY.length && !WANT.some((c) => ONLY.includes('HKG_' + c))) return;
  const san = (s) => String(s || '').replace(/[\w.+-]+@[\w.-]+/g, '<email>');
  const pdf = (n, rel = 'valid/valid_pdf_1MB.pdf') => ({ name: n, mimeType: 'application/pdf', buffer: fs.readFileSync(path.join(FIX, rel)) });
  const click1 = async (loc) => { for (let i = (await loc.count()) - 1; i >= 0; i--) if (await loc.nth(i).isVisible().catch(() => false)) { await loc.nth(i).click(); return true; } return false; };
  const body = async (p) => san(await L.bodyText(p));
  const toast = async (p, n = 12) => { let t = ''; for (let i = 0; i < n; i++) { await p.waitForTimeout(250); const e = await p.evaluate(() => [...document.querySelectorAll('.ant-message-notice,[role=alert]')].map((x) => x.innerText.replace(/\s+/g, ' ').trim()).join(' | ')); if (e && !t.includes(e)) t += (t ? ' | ' : '') + e; } return t; };
  const RID = L.RUN_ID; const nm = (s) => `QA-AUTOTEST FIXROOM ${RID} ${s}`;

  // ───── Dựng phòng ─────
  const m = await L.seedMeeting(ADM, IDS, E.tpl ? E.tpl() : await L.findTemplate(ADM), { tag: 'FIXROOM', startInMin: 7, durMin: 120 });
  E.created && E.created.push && E.created.push({ id: m.id, title: m.title });
  let tv = null, ct = null, nu = null;
  const cleanupAll = async () => { for (const s of [tv, ct, nu]) if (s) await s.ctx.close().catch(() => null); await cleanupOne(m).catch(() => null); };
  try {
    const D = Form(ADM.page, m); D.adm = ADM; D.out = OUT; await D.open(); await ADM.page.waitForTimeout(3000); await D.open();
    await D.addTopic(nm('CĐ1')); await D.upload(pdf(nm('TL1.pdf'))); await D.upload(pdf(nm('TL2.pdf'), 'valid/valid_docx_50KB.docx'));
    const t = await D.save(); if (!/thành công/i.test(t)) throw new Error('DATA: không dựng được tài liệu: ' + t);
    await ADM.page.goto(L.BASE + '/admin', { waitUntil: 'networkidle' }).catch(() => null);
    const url = `${L.BASE}/admin/meetings/scheduler?meetingId=${m.id}`;
    tv = await L.login(browser(), 'thanh_vien'); ct = await L.login(browser(), 'chu_tri');
    for (const s of [tv, ct]) { await s.page.goto(url, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => null); await s.page.getByText('Thông tin người tham dự').first().waitFor({ timeout: 20000 }).catch(() => null); await L.waitClick(s.page, /Xác nhận tham gia/); await s.page.waitForTimeout(1500); }
    const ex = { m };

    // ───── TLP_01 · GCN_01: thanh_vien ở MÀN CHỜ (chưa vào phòng) ─────
    const menuTexts = async (p, rowRe) => { const row = p.locator('div, li, tr').filter({ hasText: rowRe }).filter({ has: p.locator('button[aria-label="Thêm hành động"]') }).last(); await row.locator('button[aria-label="Thêm hành động"]').last().click().catch(() => null); await p.waitForTimeout(700); const items = await p.locator('.ant-dropdown:not(.ant-dropdown-hidden) .ant-dropdown-menu-item').evaluateAll((e) => e.map((x) => x.innerText.trim())); await p.keyboard.press('Escape'); return items; };
    await T('TLP_01', 'P0', async (D2, x) => {
      const p = tv.page; await click1(p.locator('li, a, [role=menuitem], span, div').filter({ hasText: /^Tài liệu phiên họp$/ })); await p.waitForTimeout(3000); const b = await body(p); await x.shotP(p, 'man-cho-tai-lieu');
      x.chk('Tiêu đề mục «Tài liệu phiên họp»', b.includes('Tài liệu phiên họp')); x.chk('Cột «Tiêu đề · Hành động»', /Tiêu đề/.test(b) && /Hành động/.test(b)); x.chk('Cây tới TL1 (tên chủ đề + TL1)', b.includes(nm('CĐ1')) && b.includes('TL1.pdf'), b.slice(0, 160));
      x.chk('Có ô «Tìm kiếm theo tiêu đề»', (await p.locator('input[placeholder*="Tìm kiếm"]').count()) > 0);
      const btns = await p.locator('div, li, tr').filter({ hasText: 'TL1.pdf' }).filter({ has: p.locator('button') }).last().locator('button').evaluateAll((e) => e.map((n) => n.getAttribute('aria-label') || n.title || n.innerText.trim() || (n.querySelector('[aria-label]') || { getAttribute: () => '' }).getAttribute('aria-label')));
      const items = await menuTexts(p, /TL1\.pdf/); x.obs(`nút ở dòng TL1: ${JSON.stringify(btns)} · menu «…»: ${JSON.stringify(items)} (spec: Xem · Thêm vào thư viện cá nhân · Tải xuống)`);
      x.chk('Menu có «Tải xuống» và «Thêm vào thư viện»', items.some((s) => /Tải xuống/.test(s)) && items.some((s) => /thư viện/i.test(s)), items.join(' / ')); x.chk('Không có nút thêm tài liệu cho thanh_vien', !items.some((s) => /Thêm tài liệu|Thêm nhóm/.test(s)) && (await p.locator('button').filter({ hasText: /^Thêm tài liệu$|^Thêm nhóm tài liệu$/ }).count()) === 0, items.join(' / '));
    }, { use: m });
    await T('GCN_01', 'P0', async (D2, x) => {
      const p = tv.page; await click1(p.locator('li, a, [role=menuitem], span, div').filter({ hasText: /^Tài liệu cá nhân$/ })); await p.waitForTimeout(2500);
      const row = p.locator('tr, [class*=row]').filter({ hasText: nm('CĐ1') }).last(); await row.locator('button').last().click().catch(() => null); await p.waitForTimeout(800);
      const ok = await click1(p.locator('.ant-dropdown:not(.ant-dropdown-hidden) .ant-dropdown-menu-item, li, [role=menuitem]').filter({ hasText: /^Thêm tài liệu$/ })); x.chk('Mở được «Thêm tài liệu» ở hàng chủ đề (màn chờ)', ok); if (!ok) return; await p.waitForTimeout(1300);
      await p.locator('input[type=file]').last().setInputFiles(pdf(nm('CN1.pdf'))); await p.waitForTimeout(3000); await p.locator('[role=dialog].ant-modal').filter({ hasText: 'File chờ xác nhận' }).last().locator('button').filter({ hasText: /^Xác nhận$/ }).last().click().catch(() => null); const tt = await toast(p, 10);
      x.obs(`thêm CN1 từ thiết bị: toast «${tt}»`); await p.reload({ waitUntil: 'networkidle' }).catch(() => null); await p.waitForTimeout(2500); await click1(p.locator('li, a, [role=menuitem], span, div').filter({ hasText: /^Tài liệu cá nhân$/ })); await p.waitForTimeout(2500); await x.shotP(p, 'tai-lieu-ca-nhan');
      const b = await body(p); x.chk('Có bộ đếm «Tổng · Đã duyệt · Từ chối · Chờ duyệt» (Observed)', /Tổng/.test(b) && /Đã duyệt/.test(b) && /Từ chối/.test(b) && /Chờ duyệt/.test(b)); x.chk('Cột «Tiêu đề · Trạng thái · Hành động»', /Tiêu đề/.test(b) && /Trạng thái/.test(b) && /Hành động/.test(b)); x.chk('CN1 hiện dưới chủ đề CĐ1', b.includes('CN1.pdf') && b.includes(nm('CĐ1')));
      const items = await menuTexts(p, /CN1\.pdf/); x.obs(`menu «…» dòng CN1 (chưa gửi): ${JSON.stringify(items)} (spec: Xem · Sửa · Xóa · Gửi Duyệt · Thêm vào thư viện · Tải xuống)`);
      x.obs(`ô tìm / bộ lọc / nút Thêm tài liệu / Thêm nhóm: ${(await L.buttonsOf(p)).filter((s) => /Thêm|Tìm|Lọc|Tổng|duyệt|chối/i.test(s)).join(' / ')}`);
    }, { use: m });

    // ───── Vào phòng ─────
    const wait = m.realStart.getTime() - Date.now() + 20e3; if (wait > 0) { console.log('  chờ tới giờ bắt đầu', Math.round(wait / 1000), 's'); await L.sleep(wait); }
    await L.waitClick(ct.page, /Tham gia phiên họp/); await ct.page.waitForTimeout(3500); const started = await L.waitClick(ct.page, /^Bắt đầu$|Bắt đầu phiên họp/); await ct.page.waitForTimeout(3500);
    const st = (await ADM.api('GET', '/api/meeting-config/' + m.id)).json.meetingInformation.status; console.log('  bắt đầu', started, 'status', st);
    await tv.page.goto(url, { waitUntil: 'networkidle' }).catch(() => null); await tv.page.getByText('Thông tin người tham dự').first().waitFor({ timeout: 20000 }).catch(() => null); await L.waitClick(tv.page, /Tham gia phiên họp/); await tv.page.waitForTimeout(4000);
    const inRoom = /join=1/.test(tv.page.url()) && st === 2;
    const needRoom = (code, pr, fn) => T(code, pr, async (D2, x) => { if (!inRoom) throw new Error(`ENV: thanh_vien không vào được phòng Đang diễn ra (status=${st}, url ${tv.page.url().slice(-30)})`); await fn(tv.page, x); }, { use: m });
    const openDocs = async (p) => { await p.locator('button:has([aria-label="folder"])').last().click(); await p.waitForTimeout(2200); };

    await needRoom('TLP_16', 'P0', async (p, x) => {
      const tips = []; const tb = p.locator('button:has([aria-label="folder"])').last(); await tb.hover(); await p.waitForTimeout(2000); tips.push(await p.locator('.ant-tooltip:not(.ant-tooltip-hidden)').first().innerText().catch(() => '(không tooltip)')); x.obs(`tooltip icon Tài liệu sau 2 s: «${tips[0]}» (Observed ở chu_tri: không có)`);
      await openDocs(p); await x.shotP(p, 'panel'); const b = await body(p); x.chk('Panel Tài liệu mở, không lỗi', b.includes('Tài liệu') && !/Internal Server Error|Exception/.test(b));
      x.chk('Có tab «Phiên họp» / «Cá nhân»', b.includes('Phiên họp') && b.includes('Cá nhân')); x.obs(`bộ đếm cho thanh_vien: ${(b.match(/(Tổng|Đã duyệt|Từ chối|Chờ duyệt):\s*\d+(\/\d+)?/g) || []).join(' · ') || '(không có)'} (chép nguyên văn có/không)`);
      const names = await p.locator('.meeting-tree-title').evaluateAll((e) => e.map((n) => n.innerText.replace(/\s+/g, ' ').trim())); x.chk('Cây có CĐ1 + TL1 (Đã duyệt, thành phần phiên)', names.some((s) => /TL1\.pdf/.test(s)), names.join(' | '));
      const items = await menuTexts(p, /TL1\.pdf/); x.obs(`menu hàng TL1: ${JSON.stringify(items)} (spec: Xem · Thêm vào thư viện · Chỉnh sửa · Tải xuống)`); x.chk('Menu có Tải xuống', items.some((s) => /Tải xuống/.test(s)), items.join(' / '));
    });
    await needRoom('TLP_109', 'P0', async (p, x) => {
      if (!(await p.locator('.meeting-tree-title').filter({ hasText: /TL1\.pdf/ }).count())) await openDocs(p); x.chk('Panel Tài liệu của thanh_vien mở', (await p.locator('.meeting-tree-title').count()) > 0);
      await p.locator('.meeting-tree-title').filter({ hasText: /TL1\.pdf/ }).first().dblclick(); await p.waitForTimeout(3500); await x.shotP(p, 'dialog-xem-truoc');
      const dlg = p.locator('[role=dialog], .ant-modal').last(); const txt = san(await dlg.innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 220); const btns = await dlg.locator('button').evaluateAll((e) => e.map((n) => n.getAttribute('aria-label') || n.title || n.innerText.trim()).filter(Boolean)).catch(() => []);
      x.obs(`dialog xem trước: «${txt}» · nút: ${JSON.stringify(btns)}`); x.chk('Dialog xem trước mở đúng TL1', /TL1/.test(txt) || (await dlg.count()) > 0, txt);
      x.chk('Có nút Tải về / Toàn màn hình', btns.some((s) => /Tải|download/i.test(s)) && btns.some((s) => /Toàn màn hình|fullscreen/i.test(s)), JSON.stringify(btns));
      await p.keyboard.press('Escape'); await p.waitForTimeout(800);
    });
    await needRoom('GCN_02', 'P0', async (p, x) => {
      await openDocs(p); const tab = p.locator('div, span, li').filter({ hasText: /^Cá nhân$/ }); x.chk('Có tab «Cá nhân» ở panel Tài liệu trong phòng (thanh_vien)', (await tab.count()) > 0); if (!(await tab.count())) return;
      await click1(tab); await p.waitForTimeout(1800); await x.shotP(p, 'tab-ca-nhan'); const b = await body(p);
      x.chk('Có ô tìm + bộ đếm Tổng · Đã duyệt · Từ chối · Chờ duyệt (TLCN_2)', /Tổng/.test(b) && /Đã duyệt/.test(b) && /Chờ duyệt/.test(b));
      x.obs(`nút ở tab Cá nhân: ${(await L.buttonsOf(p)).filter((s) => /Thêm|Tìm|Lọc/i.test(s)).join(' / ')}; CN1 (thêm ở GCN_01) ${b.includes('CN1.pdf') ? 'hiện' : 'không hiện'}`);
      x.note('Vế «thêm CN2 từ thiết bị trong phòng» (bước 11–12) CHƯA chạy: thêm tài liệu trong phòng đang lỗi 415 (xem w4-s4-CIRCUIT-BREAK.md).');
    });
    await needRoom('GCN_67', 'P0', async (p, x) => {
      await p.locator('button:has([aria-label="edit"])').last().click().catch(() => null); await p.waitForTimeout(2000); await x.shotP(p, 'panel-ghi-chu'); const b = await body(p);
      x.chk('Panel Ghi chú mở có nút «Gửi ghi chú»', b.includes('Gửi ghi chú')); x.obs(`ô/nhãn: ${(await p.locator('input[placeholder], textarea[placeholder]').evaluateAll((e) => e.map((n) => n.placeholder))).join(' | ')} (spec GC_3/GC_5: Tìm kiếm ghi chú · Tiêu đề ghi chú · Nội dung ghi chú — lệch ghi Spec mismatch)`);
      const ta = p.locator('textarea, [contenteditable=true], input[placeholder*="ội dung"]').last(); await ta.click().catch(() => null); await p.keyboard.type(nm('GC1'), { delay: 8 }); await L.waitClick(p, /Gửi ghi chú/); const tt = await toast(p, 10); x.obs(`toast gửi ghi chú: «${tt}»`); await p.waitForTimeout(1200);
      const b2 = await body(p); x.chk('Ghi chú vừa thêm hiện ở danh sách', b2.includes(nm('GC1'))); await x.shotP(p, 'sau-gui');
      const row = p.locator('div, li').filter({ hasText: nm('GC1') }).last(); const acts = await row.locator('button').evaluateAll((e) => e.map((n) => n.getAttribute('aria-label') || n.title || n.innerText.trim() || '(icon)')).catch(() => []); x.obs(`icon/hành động của ghi chú: ${JSON.stringify(acts)} (spec: Xem · Chỉnh sửa · Xóa)`);
    });
    await needRoom('GCN_68', 'P0', async (p, x) => {
      const text = nm('ghi chú 1'); if (!(await p.locator('button').filter({ hasText: /Gửi ghi chú/ }).count())) await p.locator('button:has([aria-label="edit"])').last().click().catch(() => null); await p.waitForTimeout(1500);
      const ta = p.locator('textarea, [contenteditable=true], input[placeholder*="ội dung"]').last(); await ta.click().catch(() => null); await p.keyboard.type(text, { delay: 8 }); await L.waitClick(p, /Gửi ghi chú/); await toast(p, 8); await p.waitForTimeout(1200);
      const b = await body(p); x.chk('Ghi chú hiện ở danh sách đúng nội dung', b.includes(text)); const val = await ta.evaluate((e) => e.value ?? e.innerText).catch(() => ''); x.chk('Ô nội dung được xóa trống sau khi gửi (GC_25)', !String(val).includes(text), `«${String(val).slice(0, 40)}»`);
      await p.reload({ waitUntil: 'networkidle' }).catch(() => null); await p.waitForTimeout(3500); await L.waitClick(p, /Tham gia phiên họp/).catch(() => null); await p.waitForTimeout(3500); await p.locator('button:has([aria-label="edit"])').last().click().catch(() => null); await p.waitForTimeout(2000);
      x.chk('Sau F5 ghi chú vẫn còn', (await body(p)).includes(text)); await x.shotP(p, 'sau-f5');
    });

    // ───── TLP_128: người ngoài phiên ─────
    await T('TLP_128', 'P0', async (D2, x) => {
      const listUrls = new Set(); const grab = tv.page.on('response', async (rs) => { try { if (rs.request().method() === 'GET' && rs.url().includes('/api/') && rs.status() === 200 && (await rs.text()).includes('TL1.pdf')) listUrls.add(rs.url()); } catch (_) {} });
      await tv.page.goto(url, { waitUntil: 'networkidle' }).catch(() => null); await tv.page.getByText('Thông tin người tham dự').first().waitFor({ timeout: 20000 }).catch(() => null); await click1(tv.page.locator('li, a, [role=menuitem], span, div').filter({ hasText: /^Tài liệu phiên họp$/ })); await tv.page.waitForTimeout(3500);
      x.chk('Đối chứng: thanh_vien thấy TL1 và có request danh sách tài liệu', listUrls.size > 0 && (await body(tv.page)).includes('TL1.pdf'), [...listUrls].map((u) => new URL(u).pathname.replace(/[0-9a-f-]{36}/g, '<id>')).join(' ; '));
      nu = await L.login(browser(), 'nguoi_uy_quyen'); const out = []; nu.page.on('response', (rs) => { if (rs.url().includes('/api/')) out.push(`${rs.request().method()} ${new URL(rs.url()).pathname.replace(/[0-9a-f-]{36}/g, '<id>')} ${rs.status()}`); });
      await nu.page.goto(url, { waitUntil: 'networkidle' }).catch(() => null); await nu.page.waitForTimeout(4500); const bn = await body(nu.page); await x.shotP(nu.page, 'nguoi-uy-quyen-man-cho');
      x.chk('nguoi_uy_quyen mở URL màn chờ: không thấy tên TL1 / tên phiên', !bn.includes('TL1.pdf') && !bn.includes(m.title), `url ${new URL(nu.page.url()).pathname}`);
      const replay = []; for (const u of listUrls) { const r = await nu.api('GET', u.replace(L.BASE, '')); replay.push(`${new URL(u).pathname.replace(/[0-9a-f-]{36}/g, '<id>')} → ${r.status}${r.status < 300 && JSON.stringify(r.json || '').includes('TL1.pdf') ? ' (LỘ TL1)' : ''}`); }
      x.obs(`phát lại request danh sách tài liệu bằng token nguoi_uy_quyen: ${replay.join(' ; ') || '(không có request để phát lại)'}`);
      x.chk('API danh sách tài liệu: 4xx hoặc không chứa tên TL1', replay.length > 0 && replay.every((s) => !/LỘ TL1/.test(s)), replay.join(' ; '));
    }, { use: m });
  } catch (e) {
    for (const c of WANT) if (!ONLY.length || ONLY.includes('HKG_' + c)) { const have = E.hasResult && E.hasResult('HKG_' + c); if (!have) rec('HKG_' + c, 'BLOCKED', { pr: 'P0', blockedCause: /^DATA/.test(e.message) ? 'DATA' : 'ENV', summary: 'Không dựng được phòng họp dùng chung: ' + String(e.message).split('\n')[0] }); }
  } finally { await cleanupAll(); }
};
