/**
 * HKG wave 6 · Sơ đồ chỗ ngồi — phần còn lại (chưa có PASS/FAIL/BLOCKED/RECORDED/OBSERVED mới nhất).
 * Khuôn run-wave6-sdc-p2.js. Bỏ [security]/XSS/phát lại (SDC_11, 12, 117, 118, 119).
 * Case cần phiên «Đang diễn ra» hoặc «Chỉ định phát biểu»: BLOCKED Q-HKG-106, không bấm «Bắt đầu phiên».
 *   node --use-system-ca projects/HKG/run-w6-sdc-rest.js [HKG_SDC_17,...]
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const W = require('./w6-lib');
const TCS = require('./testcases/imeeting/tc-data/sdc.js');

const ONLY = (process.argv[2] || '').split(',').filter(Boolean);
const RUN_SEC = process.argv.includes('--security') || process.env.HKG_LANE_SECURITY === '1';
const SKIP_SEC = RUN_SEC ? new Set() : new Set(['HKG_SDC_11', 'HKG_SDC_12', 'HKG_SDC_117', 'HKG_SDC_118', 'HKG_SDC_119']);
function measuredIds() {
  const fs2 = require('fs'); const path2 = require('path');
  const root = path2.join(__dirname, 'results'); const MEAS = new Set(['PASS', 'FAIL', 'BLOCKED', 'RECORDED', 'OBSERVED']);
  const latest = {};
  const walk = (dir) => { for (const ent of fs2.readdirSync(dir, { withFileTypes: true })) { const p = path2.join(dir, ent.name); if (ent.isDirectory()) walk(p); else if (ent.name === 'results.json') { let j; try { j = JSON.parse(fs2.readFileSync(p, 'utf8')); } catch (_) { continue; } const when = (j.fingerprint && j.fingerprint.started) || ''; for (const r of j.results || []) { if (!/^HKG_SDC_/.test(r.id)) continue; if (!latest[r.id] || when > latest[r.id].when) latest[r.id] = { status: r.status, when }; } } } };
  walk(root);
  return new Set(Object.keys(latest).filter((id) => MEAS.has(latest[id].status)));
}
const HAVE = measuredIds();
const want = (id) => !SKIP_SEC.has(id) && (ONLY.length ? ONLY.includes(id) : !HAVE.has(id));
const RUN = W.RUN_ID;
const PRI = Object.fromEntries(TCS.map((t) => [t.id, t.priority]));
const PNG = path.join(W.FIX, 'valid_png_500KB.png');
const JPG = path.join(W.FIX, 'valid_jpg_500KB.jpg');
const PDF = path.join(W.FIX, 'valid_pdf_100KB.pdf');
const NAMES = { ct: 'QA-AUTOTEST Chủ trì', tk: 'QA-AUTOTEST Thư ký', tv: 'QA-AUTOTEST Thành viên', ht: 'QA-AUTOTEST Hỗ trợ' };
const ALL_IDS = TCS.filter((t) => /^P[23]$/.test(t.priority)).map((t) => t.id);

(async () => {
  const meter = spawnSync(process.execPath, [path.join(__dirname, '..', '..', 'shared', 'measurement-integrity', 'selftest.js')], { encoding: 'utf8' });
  if (meter.status !== 0 || !/29 đạt/.test(meter.stdout || '')) throw new Error('Cổng dụng cụ đo không đạt');
  const R = W.createRun('w6-sdc-rest', { accounts: ['admin_A', 'chu_tri', 'thu_ky', 'ho_tro', 'nguoi_duyet_tl'] });
  const browser = await W.chromium.launch({ headless: true });
  const adm = await W.login(browser, 'admin_A'); const page = adm.page;
  R.FP.urlHit = page.url();
  if (!R.FP.urlHit.startsWith(W.BASE + '/admin')) throw new Error('Sai target thực tế: ' + R.FP.urlHit);
  page.setDefaultNavigationTimeout(60000); page.setDefaultTimeout(20000);
  R.FP.bundle = await page.evaluate(() => [...document.scripts].map((s) => s.src).filter((s) => /assets\/app-/.test(s)).map((s) => s.split('/').pop())[0] || null).catch(() => null);
  await page.waitForLoadState('networkidle').catch(() => null); await page.waitForTimeout(2500);
  const bad5 = []; page.on('response', (r) => { if (r.status() >= 500) bad5.push(r.status() + ' ' + new URL(r.url()).pathname); });
  const cerr = []; page.on('console', (m) => { if (m.type() === 'error') cerr.push(m.text().slice(0, 140)); }); page.on('pageerror', (e) => cerr.push('pageerror ' + String(e.message).slice(0, 140)));
  const ids = {}; for (const a of ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro', 'nguoi_duyet_tl']) { try { ids[a] = ((await adm.api('GET', '/api/identity/users/by-username/' + encodeURIComponent(W.loadAlias(a).user))).json || {}).id; } catch (_) { ids[a] = null; } }
  const tpl = await W.findTemplate(adm);
  const ous = (await adm.api('GET', '/api/identity/organization-units/all')).json;
  const ouItems = (ous && ous.items) || [];
  // Stag đổi cây đơn vị: 00003.00001.00003 không còn → fallback như w3-kit (00024.00001 / phần tử đầu).
  let OU = ouItems.find((o) => o.code === W.OU_CODE) || ouItems.find((o) => o.code === '00024.00001') || ouItems[0] || null;
  if (OU && OU.code !== W.OU_CODE) console.log('Đơn vị cấu hình', W.OU_CODE, 'không còn; seed dùng', OU.code);
  await page.goto(W.BASE + '/admin/meetings/rooms', { waitUntil: 'networkidle' }); await page.waitForTimeout(2500);
  const missingFx = [PNG, JPG, PDF].filter((f) => !fs.existsSync(f)).map((f) => path.basename(f));
  const selfOk = !!(ids.chu_tri && ids.thanh_vien && ids.thu_ky && ids.ho_tro && tpl.typeId && OU && (await page.locator('input[placeholder="Tìm theo tên, mã phòng"]').count()) && !missingFx.length);
  R.FP.selftest = selfOk ? `ĐẠT — 4 alias, phiên mẫu, đơn vị ${OU.code}, trang Phòng họp, fixture PNG/JPG/PDF` : `KHÔNG ĐẠT (OU=${OU && OU.code}; fx thiếu=${missingFx.join(',') || '—'}; ids=${['chu_tri','thu_ky','thanh_vien','ho_tro'].map((a)=>a+':'+(ids[a]?'ok':'null')).join(',')})`;
  console.log('self-test:', R.FP.selftest);
  if (!selfOk) { R.write('**Dụng cụ đo không đạt (E-01a).**'); await browser.close(); process.exit(1); }

  const V = (ok, actual, label) => ({ status: ok ? 'PASS' : 'FAIL', label: ok ? null : (label || 'Potential Failure — chưa phân loại'), actual });
  const B = (cause, actual) => ({ status: 'BLOCKED', cause, actual });
  let halt = null;
  const run = async (id, title, fn) => {
    if (halt) { R.skipped = R.skipped || []; R.skipped.push(id); return null; }
    const r = await R.run(id, title, PRI[id] || '?', fn);
    const n = R.results.length;
    if (n >= 10 && n % 5 === 0) {
      const causes = {};
      for (const x of R.results) if (x.status === 'BLOCKED' && x.cause) causes[x.cause] = (causes[x.cause] || 0) + 1;
      const top = Object.entries(causes).sort((a, b) => b[1] - a[1])[0];
      if (top && top[1] / n > 0.3) {
        halt = top[0];
        fs.writeFileSync(path.join(R.OUT, 'CIRCUIT-BREAK.md'), `# Ngắt mạch\n\n- Nguyên nhân: blockedCause ${top[0]} chiếm ${top[1]}/${n} (>30%).\n- Dừng các case UI phía sau. Case ACCOUNT/DATA đã biết vẫn ghi ở cuối.\n- Case bỏ qua sẽ chạy lại khi nguyên nhân này được gỡ.\n`);
        console.log('NGẮT MẠCH', top[0], top[1] + '/' + n);
      }
    }
    return r;
  };
  const nr = (list, status, cause, why) => list.forEach((k) => want('HKG_SDC_' + k) && R.results.push({ id: 'HKG_SDC_' + k, title: (TCS.find((t) => t.id === 'HKG_SDC_' + k) || {}).caseName || '', priority: PRI['HKG_SDC_' + k] || '?', status, cause, actual: why, evidence: [] }));
  const norm = (s) => String(s || '').replace(/\s+/g, ' ').trim();

  // ── Phòng (dựng bằng UI «Phòng họp», xóa theo id đã tạo)
  const created = []; const roomsMade = {}; const RED = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'qa-sdcp2-')), 'solid_red.png');
  { const zlib = require('zlib'); const w = 600; const h = 400; const row = Buffer.alloc(1 + w * 3); for (let i = 0; i < w; i++) { row[1 + i * 3] = 220; row[2 + i * 3] = 30; row[3 + i * 3] = 30; } const raw = Buffer.concat(Array.from({ length: h }, () => row));
    const crcT = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; }); const crc = (b) => { let c = 0xffffffff; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
    const chunk = (t, d) => { const len = Buffer.alloc(4); len.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const cr = Buffer.alloc(4); cr.writeUInt32BE(crc(td)); return Buffer.concat([len, td, cr]); };
    const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
    fs.writeFileSync(RED, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))])); }
  const roomsPage = async () => { await page.goto(W.BASE + '/admin/meetings/rooms', { waitUntil: 'networkidle' }); await page.waitForTimeout(2000); };
  const searchRoom = async (q) => { const s = page.locator('input[placeholder="Tìm theo tên, mã phòng"]'); await s.fill(q); await s.press('Enter'); await page.waitForTimeout(2500); return page.locator('.ant-table-tbody tr.ant-table-row').evaluateAll((rs) => rs.map((r) => r.innerText.replace(/\s+/g, ' ').trim())); };
  const createRoom = async (name, images) => {
    await roomsPage(); await page.locator('button').filter({ hasText: 'Thêm mới' }).first().click({ timeout: 8000 }); await page.waitForTimeout(2000);
    await page.locator('input[placeholder="Nhập tên phòng họp"]').fill(name);
    for (const f of images) { await page.locator('input[type=file]').first().setInputFiles(f); await page.waitForTimeout(3000); }
    await page.locator('.ant-modal-container, .ant-modal-content, .ant-drawer-content').filter({ hasText: 'Chọn từ thư viện tài liệu' }).last().getByRole('button', { name: /^Lưu$/ }).last().click();
    const toast = await W.toastPoll(page, 14); await page.waitForTimeout(1500); const id = await W.findRoom(adm, name); if (id) created.push({ id, name });
    return { toast, id, name };
  };
  const mkRoom = async (key, images = [PNG]) => roomsMade[key] || (roomsMade[key] = await createRoom(`QA-AUTOTEST SDC_${key} ${RUN} Phòng`, images));
  const deleteRoom = async (r) => {
    if (!r.id || !created.some((x) => x.id === r.id)) return `bỏ qua «${r.name}»: không phải phòng tạo trong lượt (guard id)`;
    const list = ((await adm.api('GET', '/odata/MeetingRooms?$top=300')).json || {}).value || []; const rec = list.find((x) => (x.id || x.Id) === r.id); if (!rec) return `còn 0 dòng «${r.name}» (đã mất)`;
    const nm = rec.meetingRoomName || r.name; const q = (/QA-AUTOTEST/.test(nm) && nm.includes(RUN)) ? nm : (rec.meetingRoomCode || rec.code || nm);
    await roomsPage(); const hit = (await searchRoom(q)).filter((x) => x.includes(q)); if (hit.length !== 1) return `không xóa: ${hit.length} dòng khớp «${q}»`;
    await page.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: q }).first().locator('button[aria-label="Xóa"], button[aria-label="Delete"]').first().click({ force: true }); await page.waitForTimeout(1200);
    const dongY = page.getByRole('button', { name: 'Đồng ý', exact: true });
    if (await dongY.count()) await dongY.last().click({ force: true });
    else await W.dlgBtn(page, /^(Xóa|Đồng ý|Xác nhận|OK|Delete)$/);
    const t = await W.toastPoll(page, 10);
    return `«${t}»; còn ${(await searchRoom(q)).filter((x) => x.includes(q)).length} dòng «${q}»`;
  };
  const roomRec = async (r) => (((await adm.api('GET', '/odata/MeetingRooms?$top=300')).json || {}).value || []).find((x) => (x.id || x.Id) === r.id);

  // ── Phiên
  const seed = (tag, room, hh = 9, o = {}) => W.seedMeeting(adm, ids, tpl, { tag, tomorrow: { hh }, durMin: 90, locationId: room.id, ...o });
  const kill = async (m) => { if (!m) return 'không có phiên'; const r = await W.cleanupMeeting(adm, m.id, m.title).catch((e) => ({ steps: ['CLEANUP_FAILED ' + e.message], left: '?' })); return `phiên ${m.id.slice(0, 8)}: ${r.steps.join('→')}; còn ${r.left} phiên`; };
  // UI 2026-12: Sửa/Tạo phiên = trang shell `/admin/meetings/{id}/edit|/new` (.meeting-page-shell-container), không còn modal chồng list.
  const SHELL = '.ant-modal.meeting-page-shell-container, .meeting-page-shell-container';
  const editDlg = async () => {
    const shell = await W.visibleLast(page.locator(SHELL).filter({ hasText: /Cập nhật phiên họp|Thông tin phiên họp|Sơ đồ chỗ ngồi/ }));
    if (shell) return shell;
    const modal = await W.visibleLast(page.locator('[role=dialog].ant-modal, .ant-modal-container, .ant-drawer-content').filter({ hasText: 'Cập nhật phiên họp' }));
    if (modal) return modal;
    const onPage = /\/admin\/meetings\/[^/]+\/(edit|new)/.test(page.url()) || await page.getByText(/Cập nhật phiên họp/).first().isVisible().catch(() => false);
    return onPage ? page.locator('body') : null;
  };
  const openEdit = async (m) => {
    for (let attempt = 0; attempt < 2; attempt++) {
      await page.goto(W.BASE + '/admin/meetings', { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null); await page.waitForTimeout(2500);
      const s = page.locator('input[type=search], input[placeholder*="Tìm" i]').first();
      if (!(await s.count())) { await page.waitForTimeout(2000); continue; }
      await s.fill(m.title); await s.press('Enter'); await page.waitForTimeout(3200);
      const ed = page.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: m.title }).first()
        .locator('button[aria-label="Sửa"], button[aria-label="Edit"], button[title="Sửa"], button[title="Edit"]');
      if (!(await ed.count())) continue;
      await ed.first().click({ force: true });
      await page.waitForURL((u) => /\/admin\/meetings\/[^/]+/.test(u.pathname), { timeout: 30000 }).catch(() => null);
      await page.waitForTimeout(2800);
      if (!(await editDlg())) continue;
      await W.clickText(page, /^\s*Sơ đồ chỗ ngồi\s*$/, '.ant-tabs-tab'); await page.waitForTimeout(1800); return true;
    }
    return false;
  };
  // Popup xếp chỗ: modal skin riêng; shell form cũng có chữ «Sắp xếp chỗ ngồi» sau khi đã chọn ảnh → loại bằng hasNotText.
  const seatModal = () => W.visibleLast(page.locator('.ant-modal.meeting-config-skin-modal, .ant-modal-container, .ant-modal-content, .ant-drawer-content').filter({ hasText: /Sắp xếp chỗ ngồi/ }).filter({ hasNotText: 'Cập nhật phiên họp' }));
  const pickDrawer = () => W.visibleLast(page.locator('.seating-room-image-drawer'));
  const stats = async () => { const m = await seatModal(); const t = m ? norm(await m.innerText()) : ''; return { t, tot: (t.match(/Tổng:\s*\d+\s*\|\s*Đã xếp chỗ:\s*\d+\/\d+\s*\|\s*Chưa xếp chỗ:\s*\d+\/\d+/) || [''])[0], none: /Chưa có sơ đồ nào được chọn/.test(t) }; };
  const left = (t) => t.slice(t.indexOf('Danh sách chưa xếp chỗ'), t.indexOf('Danh sách đã xếp chỗ'));
  const right = (t) => t.slice(t.indexOf('Danh sách đã xếp chỗ'));
  const has = (t, key) => t.includes(NAMES[key]);
  /** UI 2026-12: tab trống → nút icon aria-label «Thêm sơ đồ» mở drawer chọn ảnh; đã có ảnh → nút «Sắp xếp chỗ ngồi». */
  const openSeat = async () => {
    const d = await editDlg(); if (!d) return null;
    if (await seatModal()) return seatModal();
    const arrange = await W.visibleLast(d.locator('button').filter({ hasText: /^\s*Sắp xếp chỗ ngồi\s*$/ }));
    if (arrange) { await arrange.click({ force: true, timeout: 10000 }); await page.waitForTimeout(3000); return seatModal(); }
    const add = d.locator('button[aria-label="Thêm sơ đồ"], button[aria-label*="Thêm sơ đồ" i], button[aria-label="Add seating" i]').first();
    if (await add.count()) {
      await add.click({ force: true }); await page.waitForTimeout(2500);
      const pk = await pickDrawer();
      if (pk && (await pk.getByRole('checkbox').count()) > 0) {
        await pk.getByRole('checkbox').first().check({ timeout: 8000 }).catch(() => null);
        const ok = await W.visibleLast(pk.locator('button').filter({ hasText: /^\s*Xác nhận\s*$/ }));
        if (ok) { await ok.click({ force: true, timeout: 10000 }); await page.waitForTimeout(3000); }
        return seatModal();
      }
      // Phòng chưa có ảnh: để drawer mở — một số case (24/83) tự xử lý; không có modal xếp chỗ.
      return null;
    }
    const legacy = await W.visibleLast(d.locator('button').filter({ hasText: /Chọn sơ đồ phòng họp|Sắp xếp chỗ ngồi|Thêm sơ đồ/ }));
    if (legacy) { await legacy.click({ force: true, timeout: 10000 }); await page.waitForTimeout(3000); }
    return seatModal();
  };
  const openPickDrawer = async () => {
    const d = await editDlg(); if (!d) return null;
    let pk = await pickDrawer(); if (pk) return pk;
    // Đóng modal xếp chỗ nếu đang che nút Đổi sơ đồ trên tab
    const smOpen = await seatModal();
    if (smOpen) {
      await W.visibleLast(smOpen.locator('button').filter({ hasText: /^\s*Hủy\s*$/ })).then((b) => b && b.click({ force: true })).catch(() => null);
      await page.waitForTimeout(1000);
    }
    const change = await W.visibleLast((await editDlg() || page).locator('button').filter({ hasText: /^\s*Đổi sơ đồ\s*$/ }));
    if (change) { await change.click({ force: true, timeout: 10000 }); await page.waitForTimeout(2500); return pickDrawer(); }
    const add = page.locator('button[aria-label="Thêm sơ đồ"], button[aria-label*="Thêm sơ đồ" i]').first();
    if (await add.count()) { await add.click({ force: true }); await page.waitForTimeout(2500); return pickDrawer(); }
    return pickDrawer();
  };
  const chooseMap = async (n = 0) => {
    // openSeat UI mới đã chọn ảnh 0 và mở modal — không mở lại drawer trừ khi cần ảnh khác.
    const sm0 = await seatModal(); const s0 = await stats();
    if (sm0 && !s0.none && n === 0) return true;
    let pk = await pickDrawer();
    if (!pk) {
      const sm = await seatModal();
      const open = sm && await W.visibleLast(sm.locator('button').filter({ hasText: /Chọn sơ đồ phòng họp|Đổi sơ đồ/ }));
      if (open) { await open.click({ force: true, timeout: 10000 }); await page.waitForTimeout(2500); pk = await pickDrawer(); }
      else pk = await openPickDrawer();
    }
    if (!pk) return false;
    const boxes = pk.getByRole('checkbox'); const nBox = await boxes.count(); if (nBox <= n) return false;
    await boxes.nth(n).check({ timeout: 8000 }); await page.waitForTimeout(600);
    const ok = await W.visibleLast(pk.locator('button').filter({ hasText: /^\s*Xác nhận\s*$/ })); if (!ok) return false; await ok.click({ force: true, timeout: 10000 }); await page.waitForTimeout(3000);
    // Sau xác nhận UI mới tự mở modal xếp chỗ; nếu không, bấm «Sắp xếp chỗ ngồi» trên tab.
    if (!(await seatModal())) {
      const d = await editDlg();
      const arrange = d && await W.visibleLast(d.locator('button').filter({ hasText: /^\s*Sắp xếp chỗ ngồi\s*$/ }));
      if (arrange) { await arrange.click({ force: true, timeout: 10000 }); await page.waitForTimeout(3000); }
    }
    const s = await stats(); return !s.none && !!(await seatModal());
  };
  const arrangeAll = async () => {
    const sm = await seatModal(); if (!sm) throw new Error('FEATURE: popup sơ đồ null khi Chọn tất cả');
    const b = await W.visibleLast(sm.locator('button').filter({ hasText: /^\s*\+?\s*Chọn tất cả\s*$/ }));
    if (!b) throw new Error('không thấy nút Chọn tất cả');
    await b.scrollIntoViewIfNeeded().catch(() => null);
    await b.click({ force: true, timeout: 10000 }); await page.waitForTimeout(2200);
  };
  const cardOf = async (name) => { const sm = await seatModal(); if (!sm) throw new Error('FEATURE: popup sơ đồ null khi đọc thẻ'); return sm.locator('li.e-list-item').filter({ hasText: name }).first(); };
  const cardBtn = async (name) => { const c = await cardOf(name); await c.locator('button').first().click({ force: true, timeout: 10000 }); await page.waitForTimeout(1300); };
  const closeDd = async () => { const sm = await seatModal(); if (sm) await sm.getByText('Sắp xếp chỗ ngồi', { exact: true }).first().click({ timeout: 3000 }).catch(() => null); await page.waitForTimeout(500); };
  const closeSeat = async (save) => { const sm = await seatModal(); if (!sm) return; await W.visibleLast(sm.locator('button').filter({ hasText: save ? /^\s*Lưu\s*$/ : /^\s*Hủy\s*$/ })).then((b) => b && b.click()); await page.waitForTimeout(1500); };
  const closeSeatX = async () => { const sm = await seatModal(); if (!sm) return; await W.visibleLast(sm.locator('.ant-modal-close')).then((b) => b && b.click()); await page.waitForTimeout(1500); };
  // Tránh khớp nhầm popup «Sắp xếp chỗ ngồi» (có nút «Bỏ chọn tất cả») khi đóng form shell.
  const confirmLeave = async () => {
    const ask = await page.locator('.ant-modal-confirm, .ant-modal-confirm-body, [role=dialog]').filter({ hasText: /thay đổi|rời khỏi|chưa lưu|không lưu|hủy thay đổi|bỏ thay đổi/i }).filter({ hasNotText: /Sắp xếp chỗ ngồi|Danh sách chưa xếp|Bỏ chọn tất cả/ }).last().innerText().catch(() => '');
    if (ask) await W.dlgBtn(page, /^(Xác nhận|Đồng ý|OK|Có|Không lưu)$/); await page.waitForTimeout(900); return norm(ask).slice(0, 160);
  };
  const closeForm = async () => {
    const d = await editDlg(); if (!d) return '';
    const btn = await W.visibleLast(d.locator('button').filter({ hasText: /^\s*(Đóng|Quay lại)\s*$/ }));
    if (btn) await btn.click().catch(() => null);
    else await page.getByText('Quay lại', { exact: true }).first().click().catch(() => null);
    await page.waitForTimeout(1200); return confirmLeave();
  };
  const closeFormX = async () => {
    const d = await editDlg(); if (!d) return '';
    const x = await W.visibleLast(d.locator('.ant-modal-close, button[aria-label="Đóng"], button[aria-label="Close"]'));
    if (x) await x.click().catch(() => null);
    else await W.visibleLast(d.locator('button').filter({ hasText: /^\s*(Đóng|Quay lại)\s*$/ })).then((b) => b && b.click()).catch(() => null);
    await page.waitForTimeout(1200); return confirmLeave();
  };
  const saveForm = async () => {
    const d = (await editDlg()) || page;
    await W.visibleLast(d.locator('button').filter({ hasText: /^\s*Lưu\s*$/ })).then((b) => b && b.click());
    await page.waitForTimeout(600);
    const conflict = page.locator('.ant-modal-confirm, [role=dialog], .ant-modal').filter({ hasText: /trùng khung giờ|vẫn muốn tiếp tục lưu/i }).last();
    if (await conflict.isVisible().catch(() => false)) await conflict.getByRole('button', { name: /^\s*Vẫn lưu\s*$/ }).click().catch(() => null);
    return W.toastPoll(page, 16);
  };
  const searchBox = async (i, q, enter = true) => {
    const sm = await seatModal(); if (!sm) throw new Error('FEATURE: popup sơ đồ null khi tìm');
    const all = sm.locator('input[placeholder="Tìm kiếm theo tên"]'); const inp = i === 1 ? all.last() : all.first(); await inp.fill(q);
    if (enter) await inp.press('Enter');
    else {
      const ibAll = sm.locator('button[aria-label="Tìm kiếm"], button[aria-label="Search"], button:has([aria-label="search"])');
      const ib = i === 1 ? ibAll.last() : ibAll.first();
      await ib.click();
    }
    await page.waitForTimeout(1800); return inp;
  };
  const roleSelect = async (i) => {
    const sm = await seatModal(); if (!sm) throw new Error('FEATURE: popup sơ đồ null khi lọc vai trò');
    const all = sm.locator('input[placeholder="Lọc theo vai trò"], input[aria-label="multiselect"]');
    const n = await all.count();
    const s = n === 0 ? null : (i === 1 ? all.last() : all.first());
    if (!s) throw new Error('FEATURE: không thấy ô Lọc theo vai trò');
    const val = await s.inputValue().catch(() => ''); const cur = (await s.getAttribute('placeholder').catch(() => '')) || '';
    // Syncfusion multiselect: click wrapper; force vì overlay canvas/modal.
    await s.evaluate((el) => { const w = el.closest('.e-multiselect, .e-input-group') || el; w.click(); });
    await page.waitForTimeout(1000);
    let opts = await page.locator('.e-popup-open .e-list-item, .e-multi-select-list-wrapper.e-popup-open .e-list-item').evaluateAll((e) => e.filter((x) => x.getClientRects().length).map((x) => x.innerText.replace(/\s+/g, ' ').trim()));
    if (!opts.length) {
      await s.click({ force: true, timeout: 5000 }).catch(() => null);
      await page.waitForTimeout(800);
      opts = await page.locator('.e-popup-open .e-list-item, .e-multi-select-list-wrapper.e-popup-open .e-list-item').evaluateAll((e) => e.filter((x) => x.getClientRects().length).map((x) => x.innerText.replace(/\s+/g, ' ').trim()));
    }
    return { cur: norm(val || cur), opts };
  };
  const pickRole = async (re) => {
    // UI mới: «Người hỗ trợ» (không còn nhãn ngắn «Hỗ trợ»); «Thư kí» thiếu dấu.
    const patterns = [re];
    const src = String(re);
    if (/Hỗ trợ/.test(src) && !/Người hỗ trợ/.test(src)) patterns.push(/^\s*Người hỗ trợ\s*$/, /Người hỗ trợ/);
    if (/Thư k[ýí]/.test(src)) patterns.push(/^\s*Thư k[ýí]\s*$/);
    const root = page.locator('.e-popup-open .e-list-item, .e-multi-select-list-wrapper.e-popup-open .e-list-item');
    for (const p of patterns) {
      const o = root.filter({ hasText: p }).first();
      if (await o.count()) {
        await o.click({ force: true, timeout: 8000 }); await page.waitForTimeout(800);
        await closeDd(); await page.waitForTimeout(500);
        return true;
      }
    }
    return false;
  };
  const hhOf = (id) => 8 + (parseInt(id.match(/\d+$/)[0], 10) % 11); // giờ bắt đầu khác nhau để phiên cùng phòng không đụng lịch
  const sess = {}; // phiên nền dùng chung
  const base = async (key, room, hh, o) => sess[key] || (sess[key] = (room.id ? await seed('SDC_' + key, room, hh, o) : null));
  const shared = (id, title, key, fn) => run(id, title, async (c) => { const s = sess[key]; if (!s) return B('FEATURE', 'Không dựng được phòng/phiên nền ' + key + '.'); let out; const b0 = bad5.length;
    try { if (!(await openEdit(s))) return B('FEATURE', 'Không mở được form Sửa.'); out = await fn(c, s); } finally { await closeSeat(false).catch(() => null); await page.setViewportSize({ width: 1440, height: 900 }).catch(() => null); const a = await closeForm().catch(() => ''); c.cleanup = (c.cleanupExtra ? c.cleanupExtra + ' · ' : '') + `(nhóm dùng chung — dọn cuối lượt) Đóng form không lưu: «${a}»`; }
    if (bad5.length > b0 && out) out.actual += ` [CẢNH BÁO: ${bad5.length - b0} phản hồi 5xx trong case: ${bad5.slice(b0).join(', ')}]`; return out; });
  const own = (id, title, roomKey, fn, o = {}) => run(id, title, async (c) => { const room = await mkRoom(roomKey, o.images); if (!room.id) return B('FEATURE', 'Không dựng được phòng nền: ' + room.toast); const m = await seed(id.replace('HKG_', ''), room, o.hh || hhOf(id), o.seed); let out; try { if (!o.noOpen && !(await openEdit(m))) return B('FEATURE', 'Không mở được form Sửa.'); out = await fn(c, m, room); } finally { await closeSeat(false).catch(() => null); await closeForm().catch(() => null); c.cleanup = (c.cleanupExtra ? c.cleanupExtra + ' · ' : '') + await kill(m).catch((e) => 'CLEANUP_FAILED ' + e.message); } return out; });

  // ═════════ dựng nền nhóm A (chỉ khi cần) ═════════
  const A_IDS = ['13', '15', '16', '17', '18', '21', '22', '24', '25', '44', '47', '48', '50', '51', '53', '54', '55', '56', '59', '61', '63', '64', '68', '70', '71', '74', '124'].map((k) => 'HKG_SDC_' + k);
  const C_IDS = ['28', '30', '31', '32', '33', '34', '35', '36', '37', '38', '39', '40'].map((k) => 'HKG_SDC_' + k);
  const needA = A_IDS.some(want); const needNo = needA || want('HKG_SDC_83') || want('HKG_SDC_24');
  const needTwo = want('HKG_SDC_23') || want('HKG_SDC_93'); const needC = C_IDS.some(want) || want('HKG_SDC_26') || want('HKG_SDC_27');
  if (want('HKG_SDC_31')) await mkRoom('P2dup');
  const rUI = needA ? await mkRoom('P2ui') : null; const rNo = needNo ? await mkRoom('P2no', []) : null; const rTwo = needTwo ? await mkRoom('P2two', [PNG, RED]) : null; const rRF = needC ? await mkRoom('P2rf') : null;
  if (rUI) await base('P2ui', rUI, 9); if (rNo) await base('P2no', rNo, 10); if (rTwo) await base('P2two', rTwo, 11); if (rRF) await base('P2rf', rRF, 12);
  const dumpErr = (b) => cerr.slice(b);

  // ═════════ NHÓM A — form phiên, không lưu ═════════
  if (want('HKG_SDC_13')) await shared('HKG_SDC_13', 'Tab Sơ đồ chưa chọn: chỉ có nút «Chọn sơ đồ phòng họp»', 'P2ui', async (c) => {
    const d = await editDlg(); if (!d) return B('FEATURE', 'Form Sửa/shell không còn sau khi mở tab Sơ đồ.');
    const t = norm(await d.innerText()); await c.ev(page, 'tab-so-do'); const btn = await d.locator('button').filter({ hasText: 'Chọn sơ đồ phòng họp' }).count(); const cv = await d.locator('canvas, img').count();
    return V(btn >= 1 && cv === 0 && !/Danh sách chưa xếp chỗ|Danh sách đã xếp chỗ/.test(t), `Nút «Chọn sơ đồ phòng họp» = ${btn}; canvas/ảnh = ${cv}; có danh sách người = ${/Danh sách chưa xếp chỗ/.test(t)}; chữ tab: «${t.slice(t.indexOf('Sơ đồ chỗ ngồi'), t.indexOf('Sơ đồ chỗ ngồi') + 220)}».`);
  });
  if (want('HKG_SDC_15')) await shared('HKG_SDC_15', 'Chính tả nhãn vai trò «Thư ký» trong popup', 'P2ui', async (c) => {
    const sm = await openSeat(); if (!sm) return B('FEATURE', 'Không mở popup.'); const s = await stats(); await c.ev(page, 'popup'); const card = norm(await (await cardOf(NAMES.tk)).innerText()); const lbl = (card.match(/(Thư k[ýí])\s*$/) || [])[1] || '(không bắt được)';
    return V(lbl === 'Thư ký', `Thống kê «${s.tot}»; thẻ «${card}»; nhãn vai trò = «${lbl}» (kỳ vọng «Thư ký» như form phiên; TC: «Thư kí» → Failed D-29; chờ Q-HKG-223 nếu nghiệp vụ chốt «Thư kí» là chuẩn).`, 'Potential Failure — chính tả (Application Bug / Requirement Unclear theo Q-HKG-223)');
  });
  if (want('HKG_SDC_16')) await shared('HKG_SDC_16', 'Tiêu đề popup + control đổi bố cục (ghi nhận)', 'P2ui', async (c) => {
    const sm = await openSeat(); if (!sm) return B('FEATURE', 'Không mở popup.'); await c.ev(page, 'popup'); const t = norm(await sm.innerText()); const titles = await sm.locator('[title], [aria-label]').evaluateAll((e) => e.filter((x) => x.getClientRects().length).map((x) => x.getAttribute('title') || x.getAttribute('aria-label')));
    return V(/^Sắp xếp chỗ ngồi/.test(t), `Tiêu đề = «${t.slice(0, 60)}» (spec SĐCN-TD_4: «Sơ đồ chỗ ngồi» + tên phiên — Spec mismatch, không kết luận bug); control có title/aria: [${[...new Set(titles)].join(' | ')}] (ghi nhận «2 chế độ bố cục», chưa chấm); 5xx = ${bad5.length}.`);
  });
  if (want('HKG_SDC_17')) await shared('HKG_SDC_17', 'Zoom 80% / 200%: popup không vỡ, Lưu/Hủy bấm được', 'P2ui', async (c) => {
    const sm = await openSeat(); if (!sm) return B('FEATURE', 'Không mở popup.'); const out = {};
    for (const [name, vw, vh] of [['80', 1800, 1125], ['200', 720, 450]]) { // Ctrl+/- không điều khiển được trong headless → mô phỏng bằng cỡ viewport CSS (80% ≈ 1800×1125, 200% ≈ 720×450)
      await page.setViewportSize({ width: vw, height: vh }); await page.waitForTimeout(1500); const m = await seatModal(); const luu = await W.visibleLast(m.locator('button').filter({ hasText: /^\s*Lưu\s*$/ })); const huy = await W.visibleLast(m.locator('button').filter({ hasText: /^\s*Hủy\s*$/ }));
      if (luu) await luu.scrollIntoViewIfNeeded().catch(() => null); const okL = luu ? await luu.click({ trial: true, timeout: 4000 }).then(() => true).catch(() => false) : false; const okH = huy ? await huy.click({ trial: true, timeout: 4000 }).then(() => true).catch(() => false) : false;
      const h1 = await m.getByText('Danh sách chưa xếp chỗ', { exact: true }).first().boundingBox().catch(() => null); const h2 = await m.getByText('Danh sách đã xếp chỗ', { exact: true }).first().boundingBox().catch(() => null);
      const overlap = !!(h1 && h2 && h1.x < h2.x + h2.width && h2.x < h1.x + h1.width && h1.y < h2.y + h2.height && h2.y < h1.y + h1.height);
      await c.ev(page, 'zoom-' + name); out[name] = { okL, okH, overlap, listsShown: !!(h1 && h2) };
    }
    await page.setViewportSize({ width: 1440, height: 900 }); await page.waitForTimeout(1000);
    const ok80 = out['80'].okL && out['80'].okH && !out['80'].overlap && out['80'].listsShown; const ok200 = out['200'].okL && out['200'].okH;
    return V(ok80 && ok200, `(mô phỏng zoom bằng viewport) 80%: Lưu bấm được = ${out['80'].okL}, Hủy = ${out['80'].okH}, hai danh sách hiện đủ = ${out['80'].listsShown}, chồng nhau = ${out['80'].overlap}; 200%: Lưu = ${out['200'].okL}, Hủy = ${out['200'].okH}, hai danh sách hiện = ${out['200'].listsShown}, chồng = ${out['200'].overlap} (bố cục 200% chỉ ghi nhận, xem ảnh).`);
  });
  if (want('HKG_SDC_18')) await shared('HKG_SDC_18', 'Tab / Shift+Tab không lọt ra form sau; Esc / bấm ngoài khi xếp dở (ghi nhận)', 'P2ui', async (c) => {
    const sm = await openSeat(); if (!sm) return B('FEATURE', 'Không mở popup.'); let leak = 0; const trail = [];
    const probe = async () => { const m = await seatModal(); const d = await editDlg(); return page.evaluate(([a, b]) => { const e = document.activeElement; return { tag: e ? e.tagName : null, inSeat: !!(a && e && a.contains(e)), inForm: !!(b && e && b.contains(e) && !(a && a.contains(e))) }; }, [await m.elementHandle(), d ? await d.elementHandle() : null]); };
    for (let i = 0; i < 20; i++) { await page.keyboard.press('Tab'); const p = await probe(); if (p.inForm) leak++; trail.push(p.inSeat ? 'S' : p.inForm ? 'F' : 'o'); }
    for (let i = 0; i < 5; i++) { await page.keyboard.press('Shift+Tab'); const p = await probe(); if (p.inForm) leak++; trail.push(p.inSeat ? 's' : p.inForm ? 'f' : 'o'); }
    if (!(await chooseMap())) return B('FEATURE', 'Không chọn được sơ đồ.'); await cardBtn(NAMES.tk); const s1 = await stats(); await c.ev(page, 'sau-them-1');
    await page.keyboard.press('Escape'); await page.waitForTimeout(1200); const afterEsc = !!(await seatModal()); let afterMask = 'không thử (popup đã đóng sau Esc)';
    if (afterEsc) { await page.mouse.click(5, 5); await page.waitForTimeout(1200); afterMask = (await seatModal()) ? 'popup còn mở' : 'popup đóng'; }
    return V(leak === 0 && /Đã xếp chỗ:\s*1\/4/.test(s1.tot) && !s1.none, `Tab×20 + Shift+Tab×5 → tiêu điểm [${trail.join('')}] (S/s = trong popup, F/f = lọt ra form phía sau, o = khác), lọt ra form = ${leak}; thêm Thư ký bằng «+»: «${s1.tot}»; Esc khi xếp dở → ${afterEsc ? 'popup còn mở' : 'popup đóng'}; bấm ngoài → ${afterMask} (hai vế này chỉ ghi nhận).`);
  });
  if (want('HKG_SDC_21')) await shared('HKG_SDC_21', 'Mặc định popup «Chọn sơ đồ phòng họp» khi phòng có ảnh', 'P2ui', async (c) => {
    const sm = await openSeat(); if (!sm) return B('FEATURE', 'Không mở popup.'); await (await W.visibleLast(sm.locator('button').filter({ hasText: 'Chọn sơ đồ phòng họp' }))).click(); await page.waitForTimeout(2500); const pk = await pickDrawer(); if (!pk) return B('FEATURE', 'Không mở drawer chọn sơ đồ.');
    await c.ev(page, 'drawer'); const t = norm(await pk.innerText()); const cbs = await pk.getByRole('checkbox').count(); let checked = 0; for (let i = 0; i < cbs; i++) if (await pk.getByRole('checkbox').nth(i).isChecked().catch(() => false)) checked++;
    const x = await pk.locator('button[aria-label="Đóng"]').count(); const qlp = await pk.locator('button').filter({ hasText: 'Quản lý phòng họp' }).count(); const xn = await pk.locator('button').filter({ hasText: /^\s*Xác nhận\s*$/ }).count(); await pk.locator('button[aria-label="Đóng"]').first().click().catch(() => null); await page.waitForTimeout(1200);
    return V(/Chọn sơ đồ phòng họp/.test(t) && cbs === 1 && checked === 0 && qlp > 0 && xn > 0 && x > 0, `Drawer: «${t}»; ảnh (checkbox) = ${cbs}; đã chọn = ${checked}; «Quản lý phòng họp» = ${qlp}; «Xác nhận» = ${xn}; nút đóng X = ${x}.`);
  });
  if (want('HKG_SDC_22')) await shared('HKG_SDC_22', 'Chọn ảnh rồi bấm X popup chọn sơ đồ → không áp sơ đồ', 'P2ui', async (c) => {
    const sm = await openSeat(); if (!sm) return B('FEATURE', 'Không mở popup.'); await (await W.visibleLast(sm.locator('button').filter({ hasText: 'Chọn sơ đồ phòng họp' }))).click(); await page.waitForTimeout(2500); const pk = await pickDrawer(); if (!pk) return B('FEATURE', 'Không mở drawer.');
    await pk.getByRole('checkbox').first().check(); await page.waitForTimeout(500); const ck = await pk.getByRole('checkbox').first().isChecked(); await c.ev(page, 'da-chon'); await pk.locator('button[aria-label="Đóng"]').first().click(); await page.waitForTimeout(1500); const s = await stats(); await c.ev(page, 'sau-dong');
    return V(ck && s.none, `Ảnh đã tick = ${ck}; sau bấm X: «Chưa có sơ đồ nào được chọn» = ${s.none}; thống kê «${s.tot}».`);
  });
  if (want('HKG_SDC_23')) await shared('HKG_SDC_23', 'Phòng 2 ảnh: bấm ảnh 1 rồi ảnh 2 → chỉ ảnh 2 được áp', 'P2two', async (c) => {
    const sm = await openSeat(); if (!sm) return B('FEATURE', 'Không mở popup.'); await (await W.visibleLast(sm.locator('button').filter({ hasText: 'Chọn sơ đồ phòng họp' }))).click(); await page.waitForTimeout(2500); const pk = await pickDrawer(); if (!pk) return B('FEATURE', 'Không mở drawer.');
    const n = await pk.getByRole('checkbox').count(); await c.ev(page, 'drawer'); if (n < 2) { await pk.locator('button[aria-label="Đóng"]').first().click().catch(() => null); return B('FEATURE', `Phòng chỉ có ${n} ảnh trong popup chọn sơ đồ (tạo phòng không nhận được ảnh thứ hai) — theo TC khi thiếu dữ liệu: Blocked, không Failed. Cần dev: cách thêm 2 ảnh sơ đồ cho một phòng (Q-HKG-221).`); }
    await pk.getByRole('checkbox').nth(0).check(); await pk.getByRole('checkbox').nth(1).check(); await page.waitForTimeout(600); const st = []; for (let i = 0; i < n; i++) st.push(await pk.getByRole('checkbox').nth(i).isChecked()); await c.ev(page, 'da-bam-2-anh');
    await (await W.visibleLast(pk.locator('button').filter({ hasText: /^\s*Xác nhận\s*$/ }))).click(); await page.waitForTimeout(3000); const s = await stats();
    const px = await (await seatModal()).locator('canvas.lower-canvas').first().evaluate((cv) => { const d = cv.getContext('2d').getImageData(Math.floor(cv.width / 2), Math.floor(cv.height / 2), 1, 1).data; return [d[0], d[1], d[2]]; }).catch(() => null); await c.ev(page, 'sau-xac-nhan');
    if (!px) return B('TOOL', `Không đọc được pixel canvas để chứng minh ảnh nào được áp (E-01). Trạng thái tick: ${JSON.stringify(st)}; sau xác nhận «${s.tot}», none=${s.none}.`);
    return V(st.filter(Boolean).length === 1 && st[1] === true && !s.none && px[0] > 150 && px[1] < 90, `Tick sau khi bấm ảnh 1 rồi ảnh 2 = ${JSON.stringify(st)} (chỉ ảnh 2 còn tick); pixel giữa canvas ${JSON.stringify(px)} (ảnh 2 là PNG đỏ tổng hợp thay JPG: fixture PNG/JPG cùng xám); còn «Chưa có sơ đồ…» = ${s.none}.`);
  });
  if (want('HKG_SDC_24')) await shared('HKG_SDC_24', 'Phòng chưa có sơ đồ → «Xác nhận» (ghi nhận)', 'P2no', async (c) => {
    const sm = await openSeat(); if (!sm) return B('FEATURE', 'Không mở popup.'); await (await W.visibleLast(sm.locator('button').filter({ hasText: 'Chọn sơ đồ phòng họp' }))).click(); await page.waitForTimeout(2500); const pk = await pickDrawer(); const t0 = pk ? norm(await pk.innerText()) : ''; const b0 = bad5.length;
    const xn = pk && await W.visibleLast(pk.locator('button').filter({ hasText: /^\s*Xác nhận\s*$/ })); if (!xn) return B('FEATURE', 'Không có nút Xác nhận.'); await xn.click(); await page.waitForTimeout(1500); const toast = await W.toasts(page); const still = !!(await pickDrawer()); await c.ev(page, 'sau-xac-nhan'); if (still) await (await pickDrawer()).locator('button[aria-label="Đóng"]').first().click().catch(() => null);
    return V(/Phòng họp chưa được cấu hình sơ đồ/.test(t0) && bad5.length === b0, `Chữ drawer: «${t0}»; sau «Xác nhận»: drawer ${still ? 'còn mở' : 'đóng'}, toast «${toast}» (hành vi này chỉ ghi nhận); 5xx mới = ${bad5.length - b0}.`);
  });
  if (want('HKG_SDC_25')) await shared('HKG_SDC_25', 'Phòng có ảnh → «Xác nhận» khi chưa bấm ảnh (ghi nhận)', 'P2ui', async (c) => {
    const sm = await openSeat(); if (!sm) return B('FEATURE', 'Không mở popup.'); await (await W.visibleLast(sm.locator('button').filter({ hasText: 'Chọn sơ đồ phòng họp' }))).click(); await page.waitForTimeout(2500); const pk = await pickDrawer(); const n = pk ? await pk.getByRole('checkbox').count() : -1; const b0 = bad5.length;
    const xn = pk && await W.visibleLast(pk.locator('button').filter({ hasText: /^\s*Xác nhận\s*$/ })); if (!xn) return B('FEATURE', 'Không có nút Xác nhận.'); await xn.click(); await page.waitForTimeout(1500); const toast = await W.toasts(page); const still = !!(await pickDrawer()); const s = await stats(); await c.ev(page, 'sau-xac-nhan'); if (still) await (await pickDrawer()).locator('button[aria-label="Đóng"]').first().click().catch(() => null);
    return V(n === 1 && bad5.length === b0, `Drawer có ${n} ảnh; bấm «Xác nhận» khi chưa chọn: drawer ${still ? 'còn mở' : 'đóng'}, toast «${toast}», popup sơ đồ «${s.tot}», còn «Chưa có sơ đồ…» = ${s.none} (chỉ ghi nhận); 5xx mới = ${bad5.length - b0}.`);
  });
  if (want('HKG_SDC_44')) await shared('HKG_SDC_44', '«Thêm vào sơ đồ phòng họp» chỉ hiện khi tick ≥ 1 cá nhân', 'P2ui', async (c) => {
    const sm = await openSeat(); if (!sm) return B('FEATURE', 'Không mở popup.'); if (!(await chooseMap())) return B('FEATURE', 'Không chọn được sơ đồ.'); await c.ev(page, 'sau-chon-so-do'); const m = await seatModal(); const t = norm(await m.innerText());
    const cbs = await m.getByRole('checkbox').count(); const tick = await m.locator('input[type=checkbox], .e-checkbox-wrapper, .ant-checkbox').count(); const add = /Thêm vào sơ đồ phòng họp/.test(t);
    return B('SPEC', `Spec mismatch (R-75): popup thật không có ô tick trên thẻ người (role=checkbox = ${cbs}, input/wrapper checkbox = ${tick}) và không có nút «Thêm vào sơ đồ phòng họp» (xuất hiện trong chữ popup = ${add}); mỗi thẻ có nút «+». Không thể chấm hành vi «hiện khi tick ≥ 1» — cần BA/dev xác nhận thiết kế hiện hành (SĐCN-CH_73 vs UI mới).`);
  });
  if (want('HKG_SDC_47')) await shared('HKG_SDC_47', 'Kéo thả một cá nhân lên ảnh sơ đồ (ghi nhận)', 'P2ui', async (c) => {
    const sm = await openSeat(); if (!sm) return B('FEATURE', 'Không mở popup.'); if (!(await chooseMap())) return B('FEATURE', 'Không chọn được sơ đồ.'); const m = await seatModal(); const card = await cardOf(NAMES.tv); const cb = await card.boundingBox(); const cv = await m.locator('canvas.upper-canvas').first().boundingBox();
    if (!cb || !cv) return B('TOOL', `Không lấy được tọa độ thẻ/canvas (thẻ=${!!cb}, canvas=${!!cv}).`); await c.ev(page, 'truoc-keo'); const b0 = bad5.length;
    await page.mouse.move(cb.x + cb.width / 2, cb.y + cb.height / 2); await page.mouse.down(); await page.mouse.move(cv.x + cv.width / 2, cv.y + cv.height / 2, { steps: 15 }); await page.mouse.up(); await page.waitForTimeout(1800); const s = await stats(); await c.ev(page, 'sau-tha');
    return V(bad5.length === b0 && !s.none, `Kéo thẻ «Thành viên» thả giữa ảnh: thống kê «${s.tot}», Thành viên ở danh sách đã xếp = ${right(s.t).includes(NAMES.tv)} (ghi nhận kéo-thả có tạo avatar hay không; UI thêm bằng nút «+»); 5xx mới = ${bad5.length - b0}.`);
  });
  if (want('HKG_SDC_48')) await shared('HKG_SDC_48', 'Phòng chưa cấu hình sơ đồ → thêm cá nhân (ghi nhận)', 'P2no', async (c) => {
    const sm = await openSeat(); if (!sm) return B('FEATURE', 'Không mở popup.'); const b0 = bad5.length; const card = await cardOf(NAMES.tk); const btn = card.locator('button').first(); const enabled = await btn.isEnabled().catch(() => null); let toast = ''; if (enabled) { await btn.click().catch(() => null); await page.waitForTimeout(1200); toast = await W.toasts(page); }
    const sa = await W.visibleLast(sm.locator('button').filter({ hasText: /Chọn tất cả/ })); const saOn = sa ? await sa.isEnabled() : null; const s = await stats(); await c.ev(page, 'ket-qua');
    return V(bad5.length === b0, `Phòng không ảnh: nút «+» trên thẻ Thư ký enabled = ${enabled}${enabled ? ', sau bấm toast «' + toast + '»' : ''}; «Chọn tất cả» enabled = ${saOn}; thống kê «${s.tot}»; Thư ký ở đã xếp = ${right(s.t).includes(NAMES.tk)} (chỉ ghi nhận); 5xx mới = ${bad5.length - b0}.`);
  });
  const only1 = (t, key) => has(t, key) && ['ct', 'tk', 'tv', 'ht'].filter((k) => k !== key).every((k) => !has(t, k));
  if (want('HKG_SDC_50')) await shared('HKG_SDC_50', 'Tìm bằng phím Enter → chỉ Thư ký', 'P2ui', async (c) => {
    const sm = await openSeat(); if (!sm) return B('FEATURE', 'Không mở popup.'); await searchBox(0, NAMES.tk, true); await c.ev(page, 'ket-qua'); const t = left(norm(await (await seatModal()).innerText())); return V(only1(t, 'tk'), `Danh sách chưa xếp sau Enter: Thư ký = ${has(t, 'tk')}, Chủ trì/Thành viên/Hỗ trợ = ${has(t, 'ct')}/${has(t, 'tv')}/${has(t, 'ht')}.`);
  });
  if (want('HKG_SDC_51')) await shared('HKG_SDC_51', 'Tìm từ cuối «Hỗ trợ» (bấm icon tìm) → ra Hỗ trợ', 'P2ui', async (c) => {
    const sm = await openSeat(); if (!sm) return B('FEATURE', 'Không mở popup.'); await searchBox(0, 'Hỗ trợ', false); await c.ev(page, 'ket-qua'); const t = left(norm(await (await seatModal()).innerText())); return V(only1(t, 'ht'), `Sau icon tìm «Hỗ trợ»: Hỗ trợ = ${has(t, 'ht')}, Chủ trì/Thư ký/Thành viên = ${has(t, 'ct')}/${has(t, 'tk')}/${has(t, 'tv')}.`);
  });
  if (want('HKG_SDC_53')) await shared('HKG_SDC_53', 'Tìm theo tên đơn vị (ghi nhận phạm vi ô tìm)', 'P2ui', async (c) => {
    const sm = await openSeat(); if (!sm) return B('FEATURE', 'Không mở popup.'); const b0 = bad5.length; await searchBox(0, 'Phòng Công nghệ thông tin', false); await c.ev(page, 'ket-qua'); const t = left(norm(await (await seatModal()).innerText())); const shown = ['ct', 'tk', 'tv', 'ht'].filter((k) => has(t, k));
    return V(bad5.length === b0, `Tìm «Phòng Công nghệ thông tin» ở danh sách chưa xếp: còn hiện [${shown.join(', ') || 'không ai'}]${/Không có dữ liệu phù hợp/.test(t) ? ' + «Không có dữ liệu phù hợp»' : ''} → ô tìm ${shown.length ? 'có tìm theo đơn vị' : 'chỉ tìm theo tên'} (SĐCN-CH_82 vs TD_98: ghi nhận, chưa chấm); 5xx mới = ${bad5.length - b0}.`);
  });
  if (want('HKG_SDC_54')) await shared('HKG_SDC_54', 'Tìm có khoảng trắng đầu/cuối → cắt khoảng trắng', 'P2ui', async (c) => {
    const sm = await openSeat(); if (!sm) return B('FEATURE', 'Không mở popup.'); await searchBox(0, '  ' + NAMES.tk + '  ', false); await c.ev(page, 'ket-qua'); const t = left(norm(await (await seatModal()).innerText())); return V(only1(t, 'tk'), `Tìm «  QA-AUTOTEST Thư ký  »: Thư ký = ${has(t, 'tk')}, người khác = ${['ct', 'tv', 'ht'].filter((k) => has(t, k)).join('/') || 'không'}.`);
  });
  if (want('HKG_SDC_55')) await shared('HKG_SDC_55', 'Tìm chữ thường cùng kết quả; không dấu (ghi nhận)', 'P2ui', async (c) => {
    const sm = await openSeat(); if (!sm) return B('FEATURE', 'Không mở popup.'); await searchBox(0, 'qa-autotest thư ký', false); const t1 = left(norm(await (await seatModal()).innerText())); await c.ev(page, 'chu-thuong'); await searchBox(0, 'QA-AUTOTEST Thu ky', false); const t2 = left(norm(await (await seatModal()).innerText())); await c.ev(page, 'khong-dau');
    return V(only1(t1, 'tk'), `Chữ thường «qa-autotest thư ký»: Thư ký = ${has(t1, 'tk')}, người khác = ${['ct', 'tv', 'ht'].filter((k) => has(t1, k)).join('/') || 'không'}; không dấu «QA-AUTOTEST Thu ky» (chỉ ghi nhận): ${has(t2, 'tk') ? 'ra Thư ký' : /Không có dữ liệu phù hợp/.test(t2) ? '«Không có dữ liệu phù hợp»' : 'khác: ' + t2.slice(0, 80)}.`);
  });
  if (want('HKG_SDC_56')) await shared('HKG_SDC_56', 'Tìm `</td>` → không lỗi, «Không có dữ liệu phù hợp», ô giữ nguyên văn', 'P2ui', async (c) => {
    const sm = await openSeat(); if (!sm) return B('FEATURE', 'Không mở popup.'); const e0 = cerr.length; const inp = await searchBox(0, '</td>', false); await c.ev(page, 'ket-qua'); const t = left(norm(await (await seatModal()).innerText())); const val = await inp.inputValue(); const dE = dumpErr(e0);
    return V(/Không có dữ liệu phù hợp/.test(t) && val === '</td>' && !dE.length, `Danh sách: «${t.slice(0, 120)}»; ô tìm còn «${val}»; lỗi Console mới = ${dE.length}${dE.length ? ' [' + dE.join(' | ') + ']' : ''}.`);
  });
  if (want('HKG_SDC_59')) await shared('HKG_SDC_59', 'Lọc nhiều vai trò Chủ trì + Hỗ trợ', 'P2ui', async (c) => {
    const sm = await openSeat(); if (!sm) return B('FEATURE', 'Không mở popup.'); await roleSelect(0); const a = await pickRole(/^\s*Chủ trì\s*$/); const r2 = await roleSelect(0); const b = await pickRole(/Người hỗ trợ|^\s*Hỗ trợ\s*$/); await c.ev(page, 'loc-2-vai-tro'); const t = left(norm(await (await seatModal()).innerText()));
    const ok = a && b && has(t, 'ct') && has(t, 'ht') && !has(t, 'tk') && !has(t, 'tv'); return V(ok, `Chọn Chủ trì = ${a}, thêm Hỗ trợ/Người hỗ trợ = ${b} (mục ở lần mở thứ hai: ${r2.opts.join(' | ')}); danh sách còn: Chủ trì = ${has(t, 'ct')}, Hỗ trợ = ${has(t, 'ht')}, Thư ký = ${has(t, 'tk')}, Thành viên = ${has(t, 'tv')}${ok ? '' : ' — chỉ giữ được một vai trò → Spec mismatch SĐCN-TD_108 (TC: ghi nhận, không kết luận bug)'}.`, 'Requirement Unclear — Spec mismatch (SĐCN-TD_108), chờ BA');
  });
  const clearRoles = async (i = 0) => {
    const sm = await seatModal(); if (!sm) return false;
    const wraps = sm.locator('.e-multiselect').filter({ has: sm.locator('input[placeholder="Lọc theo vai trò"]') });
    const wrap = i === 1 ? wraps.last() : wraps.first();
    if (!(await wrap.count())) return false;
    const removed = await wrap.evaluate((el) => {
      let n = 0;
      for (let k = 0; k < 8; k++) {
        const x = el.querySelector('.e-chips-close, .e-chip-delete, .e-clear-icon');
        if (!x) break;
        x.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
        x.click();
        n++;
      }
      return n;
    }).catch(() => 0);
    await page.waitForTimeout(600);
    return removed > 0 || !(await wrap.locator('.e-chips').count());
  };
  if (want('HKG_SDC_61')) await shared('HKG_SDC_61', 'Tìm «QA-AUTOTEST» + lọc Thư ký → chỉ thu_ky; bỏ lọc → đủ 4', 'P2ui', async (c) => {
    const sm = await openSeat(); if (!sm) return B('FEATURE', 'Không mở popup.'); await searchBox(0, 'QA-AUTOTEST', false); const t0 = left(norm(await (await seatModal()).innerText())); await roleSelect(0); const ok1 = await pickRole(/Thư k[ýí]/); const t1 = left(norm(await (await seatModal()).innerText())); await c.ev(page, 'tim-va-loc');
    const ok2 = await clearRoles(0); await searchBox(0, '', false); const t2 = left(norm(await (await seatModal()).innerText())); await c.ev(page, 'bo-loc');
    return V(['ct', 'tk', 'tv', 'ht'].every((k) => has(t0, k)) && ok1 && only1(t1, 'tk') && ok2 && ['ct', 'tk', 'tv', 'ht'].every((k) => has(t2, k)), `Chỉ tìm: đủ 4 = ${['ct', 'tk', 'tv', 'ht'].every((k) => has(t0, k))}; + lọc Thư ký (chọn được = ${ok1}): chỉ Thư ký = ${only1(t1, 'tk')}; gỡ chip lọc (= ${ok2}) + xóa ô tìm: đủ 4 = ${['ct', 'tk', 'tv', 'ht'].every((k) => has(t2, k))} (UI mới không còn mục «Lọc tất cả»).`);
  });
  if (want('HKG_SDC_63')) await shared('HKG_SDC_63', 'Chưa xếp ai: danh sách đã xếp hiện chữ rỗng', 'P2ui', async (c) => {
    const sm = await openSeat(); if (!sm) return B('FEATURE', 'Không mở popup.'); const s = await stats(); await c.ev(page, 'popup'); const r = right(s.t); return V(/Tất cả các thành phần tham gia chưa được xếp chỗ/.test(r), `Khu «Danh sách đã xếp chỗ»: «${r.slice(0, 160)}» (spec SĐCN-CH_87 «Chưa có vị…» — lệch spec, ghi nhận).`);
  });
  if (want('HKG_SDC_64')) await shared('HKG_SDC_64', 'Xếp 2 người → danh sách đã xếp đúng 2 người + «Bỏ chọn tất cả»', 'P2ui', async (c) => {
    const sm = await openSeat(); if (!sm) return B('FEATURE', 'Không mở popup.'); if (!(await chooseMap())) return B('FEATURE', 'Không chọn được sơ đồ.'); await cardBtn(NAMES.ct); await cardBtn(NAMES.tv); const s = await stats(); await c.ev(page, 'sau-xep-2'); const r = right(s.t); const bo = await W.visibleLast((await seatModal()).locator('button').filter({ hasText: /Bỏ chọn tất cả/ })); const boOn = bo ? await bo.isEnabled() : null;
    return V(/Đã xếp chỗ:\s*2\/4/.test(s.tot) && has(r, 'ct') && has(r, 'tv') && !has(r, 'tk') && !has(r, 'ht') && boOn === true, `Thống kê «${s.tot}»; khu đã xếp: Chủ trì = ${has(r, 'ct')}, Thành viên = ${has(r, 'tv')}, Thư ký/Hỗ trợ = ${has(r, 'tk')}/${has(r, 'ht')}; «Bỏ chọn tất cả» enabled = ${boOn} (xếp bằng nút «+» trên thẻ).`);
  });
  const arranged = async () => { const sm = await openSeat(); if (!sm) return false; if (!(await chooseMap())) return false; await arrangeAll(); return true; };
  if (want('HKG_SDC_68')) await shared('HKG_SDC_68', 'Tìm tên trong danh sách đã xếp → chỉ người đó', 'P2ui', async (c) => {
    if (!(await arranged())) return B('FEATURE', 'Không dựng được trạng thái đã xếp.'); await searchBox(1, NAMES.ct, true); await c.ev(page, 'ket-qua'); const r = right(norm(await (await seatModal()).innerText())); return V(only1(r, 'ct'), `Đã xếp sau tìm «${NAMES.ct}»: Chủ trì = ${has(r, 'ct')}, người khác = ${['tk', 'tv', 'ht'].filter((k) => has(r, k)).join('/') || 'không'}.`);
  });
  if (want('HKG_SDC_70')) await shared('HKG_SDC_70', 'Danh sách đã xếp: tìm theo đơn vị / vai trò (ghi nhận)', 'P2ui', async (c) => {
    if (!(await arranged())) return B('FEATURE', 'Không dựng được trạng thái đã xếp.'); const b0 = bad5.length; await searchBox(1, 'Phòng Công nghệ thông tin', false); const r1 = right(norm(await (await seatModal()).innerText())); await c.ev(page, 'tim-don-vi'); await searchBox(1, 'Người hỗ trợ', false); const r2 = right(norm(await (await seatModal()).innerText())); await c.ev(page, 'tim-vai-tro');
    const sh = (r) => ['ct', 'tk', 'tv', 'ht'].filter((k) => has(r, k)).join(',') || 'không ai';
    return V(bad5.length === b0, `Đã xếp 4/4. Tìm «Phòng Công nghệ thông tin» → [${sh(r1)}]${/Không có dữ liệu phù hợp/.test(r1) ? ' + «Không có dữ liệu phù hợp»' : ''}; tìm «Người hỗ trợ» → [${sh(r2)}]${/Không có dữ liệu phù hợp/.test(r2) ? ' + «Không có dữ liệu phù hợp»' : ''} (Q-HKG-200: ghi nhận, chưa chấm); 5xx mới = ${bad5.length - b0}.`);
  });
  if (want('HKG_SDC_71')) await shared('HKG_SDC_71', 'Vệ sinh ô tìm danh sách đã xếp: khoảng trắng, chữ thường, `</td>`', 'P2ui', async (c) => {
    if (!(await arranged())) return B('FEATURE', 'Không dựng được trạng thái đã xếp.'); await searchBox(1, '  ' + NAMES.tk + '  ', false); const r1 = right(norm(await (await seatModal()).innerText())); await searchBox(1, 'qa-autotest thư ký', false); const r2 = right(norm(await (await seatModal()).innerText())); const e0 = cerr.length; await searchBox(1, '</td>', false); const r3 = right(norm(await (await seatModal()).innerText())); await c.ev(page, 'td'); const dE = dumpErr(e0);
    return V(only1(r1, 'tk') && only1(r2, 'tk') && /Không có dữ liệu phù hợp/.test(r3) && !dE.length, `Khoảng trắng: chỉ Thư ký = ${only1(r1, 'tk')}; chữ thường: chỉ Thư ký = ${only1(r2, 'tk')}; \`</td>\`: «Không có dữ liệu phù hợp» = ${/Không có dữ liệu phù hợp/.test(r3)}; lỗi Console mới = ${dE.length}.`);
  });
  if (want('HKG_SDC_74')) await shared('HKG_SDC_74', 'Danh sách đã xếp: lọc nhiều vai trò Thư ký + Hỗ trợ', 'P2ui', async (c) => {
    if (!(await arranged())) return B('FEATURE', 'Không dựng được trạng thái đã xếp.'); await roleSelect(1); const a = await pickRole(/Thư k[ýí]/); await roleSelect(1); const b = await pickRole(/Người hỗ trợ|^\s*Hỗ trợ\s*$/); await c.ev(page, 'loc-2-vai-tro'); const r = right(norm(await (await seatModal()).innerText())); const ok = a && b && has(r, 'tk') && has(r, 'ht') && !has(r, 'ct') && !has(r, 'tv');
    return V(ok, `Chọn Thư ký = ${a}, thêm Hỗ trợ/Người hỗ trợ = ${b}; khu đã xếp: Thư ký = ${has(r, 'tk')}, Hỗ trợ = ${has(r, 'ht')}, Chủ trì = ${has(r, 'ct')}, Thành viên = ${has(r, 'tv')}${ok ? '' : ' — chỉ giữ được một vai trò → Spec mismatch SĐCN-TD_94 (TC: ghi nhận, không kết luận bug)'}.`, 'Requirement Unclear — Spec mismatch (SĐCN-TD_94), chờ BA');
  });
  if (want('HKG_SDC_124')) await shared('HKG_SDC_124', 'Double-click nút thêm → không nhân đôi avatar', 'P2ui', async (c) => {
    const sm = await openSeat(); if (!sm) return B('FEATURE', 'Không mở popup.'); if (!(await chooseMap())) return B('FEATURE', 'Không chọn được sơ đồ.'); const card = await cardOf(NAMES.tk); await card.locator('button').first().dblclick({ timeout: 6000 }); await page.waitForTimeout(1800); const s = await stats(); const n = (right(s.t).match(/QA-AUTOTEST Thư ký/g) || []).length; await c.ev(page, 'sau-dblclick');
    return V(/Đã xếp chỗ:\s*1\/4/.test(s.tot) && n === 1, `Double-click «+» trên thẻ Thư ký: «${s.tot}», số thẻ Thư ký ở danh sách đã xếp = ${n}.`);
  });

  // ═════════ NHÓM C — form phòng mở từ popup chọn sơ đồ ═════════
  // UI 2026-12: tiêu đề form phòng = «Sửa phòng họp» (không còn «Chỉnh sửa phòng họp»).
  const roomForm = () => W.visibleLast(page.locator('.ant-modal-container, .ant-modal-content, .ant-drawer-content, .ant-modal').filter({ hasText: /(Chỉnh sửa|Sửa|Thêm mới)\s*phòng họp/i }));
  const fld = (f, label) => f.locator('.ant-form-item').filter({ hasText: new RegExp(label) }).locator('input').first();
  const openRoomForm = async () => { const sm = await openSeat(); if (!sm) return null; await (await W.visibleLast(sm.locator('button').filter({ hasText: 'Chọn sơ đồ phòng họp' }))).click(); await page.waitForTimeout(2500); const pk = await pickDrawer(); if (!pk) return null; await pk.locator('button').filter({ hasText: 'Quản lý phòng họp' }).first().click(); await page.waitForTimeout(2500); return roomForm(); };
  const closeRoomChain = async () => { const rf = await roomForm(); if (rf) { await W.visibleLast(rf.locator('.ant-modal-close, button[aria-label="Đóng"]')).then((b) => b && b.click()).catch(() => null); await page.waitForTimeout(1000); } const pk = await pickDrawer(); if (pk) { await pk.locator('button[aria-label="Đóng"]').first().click().catch(() => null); await page.waitForTimeout(1000); } await closeSeat(false).catch(() => null); };
  const formCase = (id, title, fn) => shared(id, title, 'P2rf', async (c, s) => {
    const rf = await openRoomForm(); if (!rf) return B('FEATURE', 'Không mở được form phòng từ popup chọn sơ đồ.'); const head = norm(await rf.innerText()).slice(0, 40); await c.ev(page, 'form-phong'); const before = await roomRec(rRF); let out;
    try { out = await fn(c, rf, { head, before }); } finally { await closeRoomChain(); }
    const after = await roomRec(rRF); const same = !!(before && after && before.meetingRoomName === after.meetingRoomName); if (out) out.actual = `[Form thật: «${head}…» — TC mô tả «Thêm mới phòng họp»; chấm theo hành vi] ` + out.actual + ` Tên phòng sau case ${same ? 'không đổi' : 'ĐÃ ĐỔI: «' + (after && after.meetingRoomName) + '»'}.`; return out;
  });
  if (want('HKG_SDC_28')) await formCase('HKG_SDC_28', 'Hủy / X ở form phòng từ popup → không tạo phòng, về popup chọn sơ đồ', async (c, rf) => {
    const nm = `QA-AUTOTEST SDC_28 ${RUN} Nháp`; await fld(rf, 'Tên phòng').fill(nm); await rf.locator('button').filter({ hasText: /^\s*Hủy\s*$/ }).first().click(); await page.waitForTimeout(1500); const back1 = !!(await pickDrawer()) && !(await roomForm());
    const pk = await pickDrawer(); await pk.locator('button').filter({ hasText: 'Quản lý phòng họp' }).first().click(); await page.waitForTimeout(2500); const rf2 = await roomForm(); await fld(rf2, 'Tên phòng').fill(nm); await W.visibleLast(rf2.locator('.ant-modal-close')).then((b) => b.click()); await page.waitForTimeout(1500); const back2 = !!(await pickDrawer()) && !(await roomForm()); await c.ev(page, 'sau-x');
    const lst = ((await adm.api('GET', '/odata/MeetingRooms?$top=300')).json || {}).value || []; const made = lst.filter((x) => (x.meetingRoomName || '').includes(nm)).length;
    return V(back1 && back2 && made === 0, `Hủy → form đóng, về popup chọn sơ đồ = ${back1}; X → đóng, về popup = ${back2}; phòng «…Nháp» tạo ra = ${made}.`);
  });
  if (want('HKG_SDC_30')) await formCase('HKG_SDC_30', 'Tên phòng để trống → «Tên phòng họp không được để trống», không lưu', async (c, rf, o) => {
    const f = fld(rf, 'Tên phòng'); await f.fill(''); await f.click(); await rf.locator('.ant-modal-title, .ant-form-item').first().click().catch(() => null); await page.waitForTimeout(800); const msg1 = /Tên phòng họp không được để trống/.test(norm(await rf.innerText()));
    await rf.locator('button').filter({ hasText: /^\s*Lưu\s*$/ }).first().click(); await page.waitForTimeout(1500); const toast = await W.toasts(page); const stillOpen = !!(await roomForm()); await c.ev(page, 'sau-luu'); const msg2 = /Tên phòng họp không được để trống/.test(norm(await (await roomForm() || rf).innerText().catch(() => '')));
    const aft = await roomRec(rRF); return V(msg1 && stillOpen && msg2 && aft && aft.meetingRoomName === o.before.meetingRoomName, `Sau để trống + blur: có chữ lỗi = ${msg1}; bấm Lưu: form còn mở = ${stillOpen}, chữ lỗi còn = ${msg2}, toast «${toast}»; tên trong DB «${aft && aft.meetingRoomName}».`);
  });
  if (want('HKG_SDC_31')) await formCase('HKG_SDC_31', 'Tên trùng phòng khác → «Tên phòng họp đã tồn tại!», không lưu', async (c, rf, o) => {
    const rB = roomsMade['P2dup']; if (!rB || !rB.id) return B('FEATURE', 'Không dựng được phòng thứ hai để trùng tên: ' + rB.toast); const rf2 = await roomForm(); await fld(rf2, 'Tên phòng').fill(rB.name);
    await rf2.locator('button').filter({ hasText: /^\s*Lưu\s*$/ }).first().click(); await page.waitForTimeout(1500); const toast = await W.toasts(page); const t = norm(await (await roomForm() || rf2).innerText().catch(() => '')); const stillOpen = !!(await roomForm()); await c.ev(page, 'sau-luu');
    const lst = ((await adm.api('GET', '/odata/MeetingRooms?$top=300')).json || {}).value || []; const dup = lst.filter((x) => x.meetingRoomName === rB.name).length; const aft = lst.find((x) => (x.id || x.Id) === rRF.id);
    return V(dup === 1 && aft && aft.meetingRoomName === o.before.meetingRoomName, `Đặt tên trùng «${rB.name}» + Lưu: toast «${toast}», chữ trong form «${/đã tồn tại/.test(t) ? t.match(/[^.]*đã tồn tại[^.]*/)[0] : '(không có chữ «đã tồn tại»)'}», form còn mở = ${stillOpen}; số phòng mang tên đó = ${dup}; tên phòng gốc trong DB «${aft && aft.meetingRoomName}» (kỳ vọng spec «Tên phòng họp đã tồn tại!»).`);
  });
  const numField = async (id, title, label, val, msgRe, lim) => { if (!want(id)) return; await formCase(id, title, async (c, rf, o) => {
    await fld(rf, 'Tên phòng').fill(`QA-AUTOTEST ${id.replace('HKG_', '')} ${RUN} Phòng`); const f = fld(rf, label); await f.fill(val); const typed = await f.inputValue(); await rf.locator('.ant-form-item').first().click().catch(() => null); await page.waitForTimeout(800); const t1 = norm(await rf.innerText()); const msg = msgRe.test(t1);
    await rf.locator('button').filter({ hasText: /^\s*Lưu\s*$/ }).first().click(); await page.waitForTimeout(1800); const toast = await W.toasts(page); const open = !!(await roomForm()); const t2 = open ? norm(await (await roomForm()).innerText()) : ''; await c.ev(page, 'sau-luu');
    const aft = await roomRec(rRF); const stored = Object.entries(aft || {}).filter(([k]) => new RegExp(lim.key, 'i').test(k)).map(([k, v]) => `${k}=${v}`).join(', ');
    const saved = !open && aft && aft.meetingRoomName !== o.before.meetingRoomName; const clamped = typed !== val && lim.clamp ? lim.clamp.test(typed) : false;
    return V(lim.reject ? (msg || msgRe.test(t2) || typed === '' || clamped) && !saved : (msg || msgRe.test(t2) || clamped) && !saved, `Gõ «${val}» vào ${label}: ô giữ «${typed}»; chữ lỗi sau blur = ${msg}; bấm Lưu: form ${open ? 'còn mở' : 'ĐÃ ĐÓNG'}, chữ lỗi sau Lưu = ${msgRe.test(t2)}, toast «${toast}»; đã lưu phòng = ${saved}; DB: ${stored || '(không thấy trường)'}.`);
  }); };
  await numField('HKG_SDC_32', 'Kinh độ gõ `abc` → spec «Vui lòng chỉ nhập số!»', 'Kinh độ', 'abc', /Vui lòng chỉ nhập số/, { key: 'long|kinh|lng', reject: true });
  await numField('HKG_SDC_33', 'Kinh độ `200` → báo -180…180 hoặc kẹp biên', 'Kinh độ', '200', /từ -180 đến 180/, { key: 'long|kinh|lng', clamp: /^180(\.0+)?$/ });
  await numField('HKG_SDC_34', 'Vĩ độ `-91` → báo -90…90 hoặc kẹp biên', 'Vĩ độ', '-91', /từ -90 đến 90/, { key: 'lat|vĩ|vi', clamp: /^-90(\.0+)?$/ });
  await numField('HKG_SDC_35', 'Vĩ độ gõ `abc` → spec «Vui lòng chỉ nhập số!»', 'Vĩ độ', 'abc', /Vui lòng chỉ nhập số/, { key: 'lat|vĩ|vi', reject: true });
  if (want('HKG_SDC_36')) await formCase('HKG_SDC_36', 'Sơ đồ là `.pdf` → «Không đúng định dạng cho phép…»', async (c, rf) => {
    const fi = rf.locator('input[type=file]').first(); const accept = await fi.getAttribute('accept'); const b0 = bad5.length; await fi.setInputFiles(PDF); await page.waitForTimeout(2500); const t = norm(await rf.innerText()); const toast = await W.toasts(page); await c.ev(page, 'sau-chon-pdf');
    const listed = /valid_pdf_100KB\.pdf/.test(t); const msg = /Không đúng định dạng cho phép/.test(t + ' ' + toast);
    return V(!listed && bad5.length === b0, `accept = «${accept}» (spec không có PNG — lệch, ghi nhận); chọn valid_pdf_100KB.pdf bằng setInputFiles: tệp xuất hiện trong form = ${listed}; thông báo lỗi định dạng = ${msg} («${toast}»); 5xx mới = ${bad5.length - b0}.`);
  });
  if (want('HKG_SDC_37')) await formCase('HKG_SDC_37', 'Hộp chọn tệp chỉ lọc ảnh jpg/jpeg/png/webp/svg', async (c, rf) => {
    const accept = await rf.locator('input[type=file]').first().getAttribute('accept'); await c.ev(page, 'form'); const ok = !!accept && accept.split(/\s*,\s*/).map((x) => x.replace('.', '')).sort().join(',') === 'jpeg,jpg,png,svg,webp';
    return V(ok, `(proxy: hộp thoại chọn tệp của hệ điều hành không quan sát được trong headless; bộ lọc lấy từ thuộc tính accept) accept = «${accept}»; PDF bị lọc ở hộp chọn vì không có trong accept = ${!!accept && !/pdf/.test(accept)}.`);
  });
  if (want('HKG_SDC_38')) await formCase('HKG_SDC_38', 'Ảnh sơ đồ > 50MB → spec «Vượt quá dung lượng cho phép: 50MB!» (ghi nhận)', async (c, rf) => {
    const big = path.join(path.dirname(RED), 'qa-sdc38-51MB.png'); fs.writeFileSync(big, Buffer.concat([fs.readFileSync(PNG), Buffer.alloc(51 * 1024 * 1024)])); const size = fs.statSync(big).size; const b0 = bad5.length;
    try { await rf.locator('input[type=file]').first().setInputFiles(big); await page.waitForTimeout(6000); } finally { fs.rmSync(big, { force: true }); }
    const t = norm(await rf.innerText().catch(() => '')); const toast = await W.toasts(page); await c.ev(page, 'sau-chon'); const accepted = /qa-sdc38-51MB/.test(t); const msg = /Vượt quá dung lượng/.test(t + ' ' + toast);
    return V(bad5.length === b0 && !!(await roomForm()), `Tệp thăm dò ${size} byte (${(size / 1048576).toFixed(1)}MB); form: tệp được nhận = ${accepted}, thông báo «Vượt quá dung lượng» = ${msg}, toast «${toast}» (ngưỡng chưa chấm — Q-HKG-26); 5xx mới = ${bad5.length - b0}; trang vẫn sống = ${!!(await roomForm())}.`);
  });
  if (want('HKG_SDC_39')) await formCase('HKG_SDC_39', '«Chọn từ thư viện tài liệu» với PDF', async (c, rf) => {
    const fname = `QA-AUTOTEST SDC_39 ${RUN} TaiLieu.pdf`; let up = ''; let cleaned = '';
    const toPersonal = async (p) => { await W.sfOpen(p); await W.sfEnter(p, 'Thư viện cá nhân'); return W.sfEnter(p, 'Tài liệu của tôi'); };
    const lib = await adm.ctx.newPage(); try {
      await lib.goto(W.BASE + '/admin/document-library', { waitUntil: 'networkidle' }); await lib.waitForTimeout(2500); await toPersonal(lib);
      await lib.locator('.e-filemanager input[type=file]').first().setInputFiles({ name: fname, mimeType: 'application/pdf', buffer: fs.readFileSync(PDF) }); await lib.waitForTimeout(5500); const dlg = await W.sfDlg(lib); up = dlg ? norm(await dlg.innerText()).slice(0, 120) : ''; await W.sfClose(lib).catch(() => null);
      await W.sfTool(lib, /Làm mới/).catch(() => null); await lib.waitForTimeout(2200); const have = (await W.sfRowNames(lib)).some((n) => n.includes(fname)); if (!have) return B('FEATURE', 'Không tải được PDF lên Thư viện cá nhân (thông báo «' + up + '»).');
      await rf.locator('button').filter({ hasText: 'Chọn từ thư viện tài liệu' }).first().click(); await page.waitForTimeout(3000); const dialogs = await page.locator('.ant-modal-container, .ant-modal-content, .ant-drawer-content').evaluateAll((es) => es.filter((e) => e.getClientRects().length).map((e) => e.innerText.replace(/\s+/g, ' ').slice(0, 200))); await c.ev(page, 'thu-vien');
      const pick = page.locator('.e-filemanager input[placeholder*="Tìm"]').last(); let found = 'không có ô tìm'; if (await pick.count()) { await pick.fill('QA-AUTOTEST SDC_39'); await pick.press('Enter'); await page.waitForTimeout(2500); found = (await page.locator('.e-filemanager').last().innerText()).replace(/\s+/g, ' ').includes(fname) ? 'PDF HIỆN trong danh sách chọn' : 'PDF không hiện'; await c.ev(page, 'tim-pdf'); }
      return V(found === 'PDF không hiện', `Tải PDF lên Thư viện cá nhân: có = ${have}; mở «Chọn từ thư viện tài liệu» (hộp: ${JSON.stringify(dialogs).slice(0, 220)}); tìm «QA-AUTOTEST SDC_39»: ${found}${found === 'PDF HIỆN trong danh sách chọn' ? ' (TC: nếu hiện thì chọn → phải báo «Không đúng định dạng…» — chưa thao tác thêm)' : ''}.`);
    } finally {
      try { await toPersonal(lib); for (let i = 0; i < 3; i++) { if (!(await W.sfRowNames(lib)).some((n) => n.includes(`QA-AUTOTEST SDC_39 ${RUN}`))) break; cleaned += (await W.sfDeleteRow(lib, `QA-AUTOTEST SDC_39 ${RUN}`)) + '; '; await W.sfTool(lib, /Làm mới/).catch(() => null); await lib.waitForTimeout(2200); } cleaned += `còn ${(await W.sfRowNames(lib)).filter((n) => n.includes(`QA-AUTOTEST SDC_39 ${RUN}`)).length} tệp «QA-AUTOTEST SDC_39 ${RUN}…» ở Thư viện cá nhân`; } catch (e) { cleaned += 'CLEANUP_FAILED ' + e.message; } await lib.close().catch(() => null); c.cleanupExtra = 'thư viện: ' + cleaned;
    }
  });
  if (want('HKG_SDC_40')) await formCase('HKG_SDC_40', 'Chọn 2 ảnh một lần vào vùng sơ đồ (ghi nhận)', async (c, rf) => {
    const b0 = bad5.length; const fi = rf.locator('input[type=file]').first(); const multi = await fi.getAttribute('multiple'); await fi.setInputFiles([PNG, JPG]); await page.waitForTimeout(3500); const t = norm(await rf.innerText()); await c.ev(page, 'sau-chon-2');
    return V(bad5.length === b0 && !!(await roomForm()), `Ô file multiple = ${multi !== null}; sau chọn valid_png_500KB.png + valid_jpg_500KB.jpg: png trong form = ${/valid_png_500KB\.png/.test(t)}, jpg trong form = ${/valid_jpg_500KB\.jpg/.test(t)} (ghi nhận nhận 1 hay nhiều, SĐCN-TD_52); 5xx mới = ${bad5.length - b0}.`);
  });

  // ═════════ NHÓM B — form phiên, CÓ lưu (phiên riêng) ═════════
  const reopenSeat = async (m) => { if (!(await openEdit(m))) return null; return openSeat(); };
  const buildSaved = async (m, n = 4) => { await openSeat(); if (!(await chooseMap())) throw new Error('FEATURE: không chọn được sơ đồ'); if (n === 4) await arrangeAll(); else for (const k of n) await cardBtn(NAMES[k]); await closeSeat(true); await W.toastPoll(page, 8); const t = await saveForm(); await closeForm(); return t; };
  if (want('HKG_SDC_83')) await shared('HKG_SDC_83', 'Phòng chưa có sơ đồ → Lưu popup (ghi nhận)', 'P2no', async (c) => {
    // UI mới: phòng không ảnh → «Thêm sơ đồ» mở drawer (không có modal xếp chỗ để Lưu).
    const sm = await openSeat(); const pk = !sm ? await pickDrawer() : null;
    if (!sm && !pk) {
      const d = await editDlg(); const add = d && d.locator('button[aria-label="Thêm sơ đồ"]').first();
      if (add && await add.count()) { await add.click({ force: true }); await page.waitForTimeout(2500); }
    }
    const drawer = await pickDrawer(); const b0 = bad5.length;
    if (sm) {
      await closeSeat(true); const toast = await W.toastPoll(page, 8); const still = !!(await seatModal()); await c.ev(page, 'sau-luu');
      return V(bad5.length === b0, `Bấm Lưu khi chưa chọn sơ đồ: toast «${toast}», popup ${still ? 'còn mở' : 'đóng'} (SĐCN-CH_105 vs CH_107: ghi nhận, chưa chấm); 5xx mới = ${bad5.length - b0}.`);
    }
    if (!drawer) return B('FEATURE', 'Phòng không ảnh: không mở được drawer chọn sơ đồ từ «Thêm sơ đồ».');
    const t0 = norm(await drawer.innerText());
    const xn = await W.visibleLast(drawer.locator('button').filter({ hasText: /^\s*Xác nhận\s*$/ }));
    if (xn) await xn.click(); await page.waitForTimeout(1500);
    const toast = await W.toasts(page); const still = !!(await pickDrawer()); await c.ev(page, 'sau-xac-nhan-khong-anh');
    if (still) await (await pickDrawer()).locator('button[aria-label="Đóng"]').first().click().catch(() => null);
    return V(bad5.length === b0, `UI mới (không còn Lưu popup khi chưa có ảnh): drawer «${t0.slice(0, 120)}»; sau Xác nhận: drawer ${still ? 'còn mở' : 'đóng'}, toast «${toast}» (ghi nhận); 5xx mới = ${bad5.length - b0}.`);
  });
  if (want('HKG_SDC_84')) await own('HKG_SDC_84', 'Bấm Lưu popup 2 lần thật nhanh → không lỗi, mở lại đúng 4', 'P2sv', async (c, m) => {
    await openSeat(); if (!(await chooseMap())) return B('FEATURE', 'Không chọn được sơ đồ.'); await arrangeAll(); const sm = await seatModal(); const l = await W.visibleLast(sm.locator('button').filter({ hasText: /^\s*Lưu\s*$/ })); const b0 = bad5.length; await l.dblclick({ timeout: 6000 }); const toast = await W.toastPoll(page, 10); const saves = (toast.match(/Lưu sơ đồ/g) || []).length; const t2 = await saveForm(); await closeSeat(false).catch(() => null); await closeForm();
    if (!(await reopenSeat(m))) return B('FEATURE', 'Không mở lại.'); const s = await stats(); await c.ev(page, 'mo-lai'); const n = (right(s.t).match(/QA-AUTOTEST (Chủ trì|Thư ký|Thành viên|Hỗ trợ)/g) || []).length;
    return V(bad5.length === b0 && saves <= 1 && /Đã xếp chỗ:\s*4\/4/.test(s.tot) && n === 4, `Double-click Lưu popup: toast «${toast}» (số toast «Lưu sơ đồ» = ${saves}); Lưu phiên «${t2}»; mở lại «${s.tot}», số người ở khu đã xếp = ${n}; 5xx mới = ${bad5.length - b0}.`);
  });
  if (want('HKG_SDC_86')) await own('HKG_SDC_86', 'Xếp chỗ → X popup → Lưu phiên → mở lại không có sơ đồ', 'P2sv', async (c, m) => {
    await openSeat(); if (!(await chooseMap())) return B('FEATURE', 'Không chọn được sơ đồ.'); await arrangeAll(); const s0 = await stats(); await closeSeatX(); const closed = !(await seatModal()); const t = await saveForm(); await closeForm();
    if (!(await reopenSeat(m))) return B('FEATURE', 'Không mở lại.'); const s = await stats(); await c.ev(page, 'mo-lai'); return V(closed && s.none && /Đã xếp chỗ:\s*0\/4/.test(s.tot), `Trước X: «${s0.tot}»; popup đóng sau X = ${closed}; Lưu phiên «${t}»; mở lại: «${s.tot}», «Chưa có sơ đồ…» = ${s.none}.`);
  });
  if (want('HKG_SDC_87')) await own('HKG_SDC_87', 'Xếp chỗ → F5 → mở lại không có sơ đồ', 'P2sv', async (c, m) => {
    await openSeat(); if (!(await chooseMap())) return B('FEATURE', 'Không chọn được sơ đồ.'); await arrangeAll(); const s0 = await stats(); await page.reload({ waitUntil: 'networkidle' }); await page.waitForTimeout(3000); const formOpen = !!(await editDlg()); const url = page.url().replace(W.BASE, ''); await c.ev(page, 'sau-f5'); if (formOpen) await closeForm().catch(() => null);
    if (!(await reopenSeat(m))) return B('FEATURE', 'Không mở lại.'); const s = await stats(); await c.ev(page, 'mo-lai'); return V(s.none && /Đã xếp chỗ:\s*0\/4/.test(s.tot), `Trước F5: «${s0.tot}»; sau F5 form còn mở = ${formOpen}, URL «${url}» (chỉ ghi nhận); mở lại: «${s.tot}», «Chưa có sơ đồ…» = ${s.none}.`);
  });
  if (want('HKG_SDC_89')) await own('HKG_SDC_89', 'Xếp chỗ → Lưu popup → X form phiên → mở lại không có sơ đồ', 'P2sv', async (c, m) => {
    await openSeat(); if (!(await chooseMap())) return B('FEATURE', 'Không chọn được sơ đồ.'); await arrangeAll(); await closeSeat(true); const t1 = await W.toastPoll(page, 8); await closeSeat(false).catch(() => null); const ask = await closeFormX(); const gone = !(await editDlg());
    if (!(await reopenSeat(m))) return B('FEATURE', 'Không mở lại.'); const s = await stats(); await c.ev(page, 'mo-lai'); return V(gone && s.none && /Đã xếp chỗ:\s*0\/4/.test(s.tot), `Toast Lưu popup «${t1}»; X form: hộp xác nhận «${ask}», form đóng = ${gone}; mở lại: «${s.tot}», «Chưa có sơ đồ…» = ${s.none}.`);
  });
  if (want('HKG_SDC_94')) await own('HKG_SDC_94', 'Bỏ 1 người → Hủy / X popup → mở lại giữ bản cũ', 'P2sv', async (c, m) => {
    await buildSaved(m); if (!(await reopenSeat(m))) return B('FEATURE', 'Không mở lại.'); const s0 = await stats(); await cardBtn(NAMES.tk); const s1 = await stats(); await closeSeat(false); const r1 = await openSeat(); const s2 = await stats(); await cardBtn(NAMES.tk); const s3 = await stats(); await closeSeatX(); const r2 = await openSeat(); const s4 = await stats(); await c.ev(page, 'mo-lai-lan-2');
    return V(/Đã xếp chỗ:\s*4\/4/.test(s0.tot) && /Đã xếp chỗ:\s*3\/4/.test(s1.tot) && /Đã xếp chỗ:\s*4\/4/.test(s2.tot) && /Đã xếp chỗ:\s*3\/4/.test(s3.tot) && /Đã xếp chỗ:\s*4\/4/.test(s4.tot), `Mở lại «${s0.tot}» → bỏ Thư ký «${s1.tot}» → Hủy → mở lại «${s2.tot}» → bỏ Thư ký «${s3.tot}» → X → mở lại «${s4.tot}».`);
  });
  if (want('HKG_SDC_95')) await own('HKG_SDC_95', 'Bỏ 1 người → Lưu popup → Đóng form không Lưu → mở lại giữ bản cũ', 'P2sv', async (c, m) => {
    await buildSaved(m); if (!(await reopenSeat(m))) return B('FEATURE', 'Không mở lại.'); const s0 = await stats(); await cardBtn(NAMES.tk); const s1 = await stats(); await closeSeat(true); const t = await W.toastPoll(page, 8); await closeSeat(false).catch(() => null); const ask = await closeForm();
    if (!(await reopenSeat(m))) return B('FEATURE', 'Không mở lại lần 2.'); const s2 = await stats(); await c.ev(page, 'mo-lai'); return V(/Đã xếp chỗ:\s*4\/4/.test(s0.tot) && /Đã xếp chỗ:\s*3\/4/.test(s1.tot) && /Đã xếp chỗ:\s*4\/4/.test(s2.tot), `Mở lại «${s0.tot}» → bỏ Thư ký «${s1.tot}» → Lưu popup (toast «${t}») → Đóng form (hộp «${ask}») → mở lại «${s2.tot}» (kỳ vọng giữ 4/4).`);
  });
  if (want('HKG_SDC_42')) await run('HKG_SDC_42', 'Phiên mời thêm đơn vị → danh sách; nhiều dòng có thanh cuộn (ghi nhận)', async (c) => {
    const room = await mkRoom('P2sv'); if (!room.id) return B('FEATURE', 'Không dựng được phòng nền.'); let m = null; let out;
    try { m = await seed('SDC_42', room, 13, { unit: { type: 2, id: OU.id } }); if (!(await openEdit(m))) return B('FEATURE', 'Không mở form Sửa.'); const sm = await openSeat(); if (!sm) return B('FEATURE', 'Không mở popup.'); const s = await stats(); await c.ev(page, 'popup');
      const sc = await sm.evaluate((el) => { const c = [...el.querySelectorAll('*')].filter((e) => e.scrollHeight > e.clientHeight + 4 && /(auto|scroll)/.test(getComputedStyle(e).overflowY) && e.querySelector('li.e-list-item')); const e = c[0]; if (!e) return null; e.scrollTop = e.scrollHeight; return { sh: e.scrollHeight, ch: e.clientHeight, top: e.scrollTop }; });
      const n = (s.t.match(/Email:/g) || []).length; const lastShown = await sm.locator('li.e-list-item').last().isVisible().catch(() => null); await c.ev(page, 'cuon');
      out = V(!!s.tot && bad5.length === 0, `Phiên mời thêm đơn vị «Phòng Công nghệ thông tin»: ${s.tot}; số thẻ có Email trong popup = ${n} (đơn vị hiện ${n > 4 ? 'dạng từng cá nhân' : 'chưa mở rộng thành cá nhân'}); thanh cuộn: ${sc ? 'có (scrollHeight ' + sc.sh + ' > ' + sc.ch + ', cuộn tới ' + sc.top + ')' : 'không có vùng cuộn (danh sách không dài hơn khung — vế cuộn không đo được)'}; dòng cuối hiển thị = ${lastShown}.`);
    } finally { await closeSeat(false).catch(() => null); await closeForm().catch(() => null); c.cleanup = await kill(m); }
    return out;
  });

  // ═════════ NHÓM D — trong phòng họp ═════════
  const kit = (pg) => {
    const modal = () => W.visibleLast(pg.locator('.ant-modal-container, .ant-modal-content, .ant-drawer-content').filter({ hasText: /Sắp xếp chỗ ngồi/ }).filter({ hasNotText: 'Cập nhật phiên họp' }));
    const stats2 = async () => { const m = await modal(); const t = m ? norm(await m.innerText()) : ''; return { t, tot: (t.match(/Tổng:\s*\d+\s*\|\s*Đã xếp chỗ:\s*\d+\/\d+\s*\|\s*Chưa xếp chỗ:\s*\d+\/\d+/) || [''])[0], none: /Chưa có sơ đồ nào được chọn/.test(t) }; };
    const btnTexts = async () => { const m = await modal(); return m ? m.locator('button').evaluateAll((bs) => bs.filter((e) => e.getClientRects().length).map((e) => e.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean)) : []; };
    const card = async (name) => { const m = await modal(); if (!m) throw new Error('FEATURE: popup sơ đồ trong phòng null khi đọc thẻ'); return m.locator('li.e-list-item').filter({ hasText: name }).first(); };
    const clickBtn = async (re) => { const m = await modal(); if (!m) return false; const b = await W.visibleLast(m.locator('button').filter({ hasText: re })); if (!b) return false; await b.click({ timeout: 6000 }); await pg.waitForTimeout(1500); return true; };
    return { modal, stats: stats2, btnTexts, card, clickBtn };
  };
  const enter = async (alias, m, ev) => {
    const s = await W.login(browser, alias); const p = s.page; await p.goto(`${W.BASE}/admin/meetings/scheduler?meetingId=${m.id}`, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => null);
    await p.getByText('Thông tin người tham dự').first().waitFor({ timeout: 20000 }).catch(() => null); await W.waitClick(p, /Xác nhận tham gia/); await p.waitForTimeout(1500); await W.waitClick(p, /Tham gia phiên họp/); await p.waitForTimeout(4000);
    if (!/join=1/.test(p.url())) {
      const why = `${alias}: URL «${p.url().replace(W.BASE, '').slice(0, 90)}»; màn hình: «${norm(await W.bodyText(p)).slice(0, 220)}»`;
      if (ev) await ev(p, 'env-l02').catch(() => null); else await R.shot(p, 'enter-fail', alias);
      await s.ctx.close().catch(() => null); return { fail: why };
    }
    return { s, p, k: kit(p), close: () => s.ctx.close().catch(() => null) };
  };
  const openRoomSeat = async (r) => {
    const team = r.p.locator('button:has([aria-label="team"]), button[aria-label="team"], button[aria-label*="Thành phần" i]').last();
    await team.click({ force: true, timeout: 12000 }).catch(() => null); await r.p.waitForTimeout(2200);
    const b = r.p.locator('button[aria-label="Sơ đồ chỗ ngồi"], button[aria-label*="Sơ đồ" i], button').filter({ hasText: /Sơ đồ chỗ ngồi/ }).first();
    if (!(await b.count())) return false;
    await b.click({ force: true, timeout: 10000 }); await r.p.waitForTimeout(3500);
    return !!(await r.k.modal());
  };
  const roomClose = async (r) => { await r.k.clickBtn(/^\s*Hủy\s*$/).catch(() => null); };
  /** Khung case trong phòng: dựng phiên (phòng ảnh), admin lưu sơ đồ theo `pre`, vào phòng bằng alias, fn, dọn */
  const inRoom = (id, title, alias, pre, fn, o = {}) => run(id, title, async (c) => {
    const room = await mkRoom(o.roomKey || 'P2sv', o.images); if (!room.id) return B('FEATURE', 'Không dựng được phòng nền: ' + room.toast); let m = null; const opened = []; let out;
    try {
      m = o.build ? await o.build(room) : await seed(id.replace('HKG_', ''), room, o.hh || hhOf(id), o.seed || {}); if (!m) return B('DATA', 'Không dựng được phiên nền.');
      if (pre) { if (!(await openEdit(m))) return B('FEATURE', 'Không mở form Sửa để dựng sơ đồ.'); await buildSaved(m, pre === 'all' ? 4 : pre); }
      const r = await enter(alias, m, c.ev);
      if (r.fail) return B('ENV', `${alias} không vào được phòng (L-02). ${r.fail}`);
      opened.push(r);
      if (!(await openRoomSeat(r))) { await c.ev(r.p, 'khong-co-nut'); return o.noBtn ? o.noBtn(c, r) : V(false, `${alias}: panel Thành phần tham dự không có nút «Sơ đồ chỗ ngồi» hoặc popup không mở.`); }
      out = await fn(c, r, m);
    } finally { for (const x of opened) await x.close(); c.cleanup = await kill(m).catch((e) => 'CLEANUP_FAILED ' + e.message); }
    return out;
  });
  const sharedEv = [];
  if (want('HKG_SDC_05')) await inRoom('HKG_SDC_05', 'ho_tro chỉ xem sơ đồ trong phòng, không có nút sắp xếp', 'ho_tro', 'all', async (c, r) => {
    const mod = await r.k.modal();
    if (!mod) return B('TOOL', 'Popup sơ đồ trong phòng không còn sau khi mở (modal=null).');
    const s = await r.k.stats(); const t = await r.k.btnTexts(); await c.ev(r.p, 'popup'); const bad = t.filter((x) => /Chọn sơ đồ|Chọn tất cả|Bỏ chọn|Lưu|Thêm vào/.test(x)); const liBtn = await mod.locator('li.e-list-item button').count();
    return V(/Đã xếp chỗ:\s*4\/4/.test(s.tot) && !bad.length && liBtn === 0, `ho_tro thấy popup: thống kê «${s.tot}»; nút sửa còn hiện: [${bad.join(' | ')}]; nút trên thẻ người: ${liBtn} (TC: xem được, không có nút sắp xếp — SĐCN-TD_2).`);
  }, { noBtn: async () => V(false, 'ho_tro: panel Thành phần tham dự KHÔNG có nút «Sơ đồ chỗ ngồi» → không xem được sơ đồ (TC: xem được, chỉ đọc; SĐCN-TD_2).') });
  if (want('HKG_SDC_75') || ['76', '77', '78', '79'].some((k) => want('HKG_SDC_' + k))) await inRoom('HKG_SDC_75', 'Trong phòng: ảnh vừa khung, có icon đổi kích thước (toolbar)', 'chu_tri', 'all', async (c, r) => {
    const m = await r.k.modal(); const s = await r.k.stats(); const titles = async () => m.locator('button[title]').evaluateAll((b) => b.filter((x) => x.getClientRects().length).map((x) => x.getAttribute('title'))); const t0 = await titles(); const box = await m.locator('canvas.upper-canvas').first().boundingBox(); const mb = await m.boundingBox(); await c.ev(r.p, 'mac-dinh'); sharedEv.push(...c.evidence);
    const fits = !!(box && mb && box.x >= mb.x - 1 && box.x + box.width <= mb.x + mb.width + 1 && box.y >= mb.y - 1 && box.y + box.height <= mb.y + mb.height + 1);
    const size = m.locator('button[title*="kích thước"]').first(); let after = null; if (await size.count()) { await size.click(); await r.p.waitForTimeout(1500); after = await titles(); await c.ev(r.p, 'sau-doi-kich-thuoc'); sharedEv.push(...c.evidence.slice(-1)); await size.click().catch(() => null); await r.p.waitForTimeout(800); }
    const rot = m.locator('button[title*="Xoay"]').first(); if (await rot.count()) { await rot.click(); await r.p.waitForTimeout(1200); await c.ev(r.p, 'sau-xoay-1'); sharedEv.push(...c.evidence.slice(-1)); await rot.click().catch(() => null); await r.p.waitForTimeout(1200); await c.ev(r.p, 'sau-xoay-2'); sharedEv.push(...c.evidence.slice(-1)); }
    await roomClose(r);
    return V(fits && t0.some((x) => /kích thước/.test(x)) && /Đã xếp chỗ:\s*4\/4/.test(s.tot), `Thống kê «${s.tot}»; canvas ${box ? Math.round(box.width) + '×' + Math.round(box.height) : '?'} trong khung = ${fits}; toolbar (title): [${t0.join(' | ')}] — icon thật «Hiển thị kích thước gốc» (TC: «Hiển thị kích thước vừa màn hình», lệch nhãn ghi nhận); bấm đổi → [${(after || []).join(' | ')}].`);
  });
  const ev75 = () => sharedEv.slice();
  for (const [k, why] of [['76', 'phóng to / full màn hình'], ['77', 'từ full màn hình về mặc định'], ['78', 'xoay 180°'], ['79', 'phóng to + xoay 180°']]) if (want('HKG_SDC_' + k)) R.results.push({ id: 'HKG_SDC_' + k, title: (TCS.find((t) => t.id === 'HKG_SDC_' + k) || {}).caseName, priority: PRI['HKG_SDC_' + k], status: 'BLOCKED', cause: 'TOOL', actual: `Không đo được «avatar giữ đúng vị trí tương đối» (${why}): sơ đồ vẽ trên canvas Fabric nên không có DOM/tọa độ avatar để so với ảnh (E-01). UI thật chỉ có «Hiển thị kích thước gốc» (đổi giữa vừa khung/gốc) và «Xoay dọc sơ đồ» (không có phóng to/full màn hình riêng). Đã chụp ảnh trước/sau đổi kích thước và xoay ở case HKG_SDC_75 để QA đối chiếu bằng mắt; cần QA quyết định chấm bằng mắt hay dev cung cấp API/dump tọa độ avatar.`, evidence: ev75() });
  if (want('HKG_SDC_100')) await inRoom('HKG_SDC_100', 'Trong phòng: mặc định hiện sơ đồ của phiên', 'chu_tri', 'all', async (c, r, m) => {
    const mod = await r.k.modal(); const s = await r.k.stats(); const sel = norm(await mod.locator('.seating-option-select').first().innerText().catch(() => '')); const cv = await mod.locator('canvas').count(); await c.ev(r.p, 'popup'); await roomClose(r);
    return V(sel.includes(m.title) && /Đã xếp chỗ:\s*4\/4/.test(s.tot) && cv > 0, `Ô chọn mặc định = «${sel}» (kỳ vọng chứa «${m.title}»); thống kê «${s.tot}»; canvas = ${cv}.`);
  });
  if (want('HKG_SDC_101')) await inRoom('HKG_SDC_101', 'Trong phòng: ô chọn liệt kê tên phiên + ND1, ND2; chỉ chọn được 1', 'chu_tri', null, async (c, r, m) => {
    const mod = await r.k.modal(); const sel = mod.locator('.seating-option-select').first(); await sel.click({ timeout: 6000 }); await r.p.waitForTimeout(900); const drop = r.p.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option'); const opts = await drop.evaluateAll((e) => e.map((x) => x.innerText.replace(/\s+/g, ' ').trim())); await c.ev(r.p, 'danh-sach');
    await drop.filter({ hasText: /ND1/ }).first().click(); await r.p.waitForTimeout(1500); const cur1 = norm(await sel.innerText()); await sel.click(); await r.p.waitForTimeout(700); const sel2 = await r.p.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option-selected').evaluateAll((e) => e.map((x) => x.innerText.replace(/\s+/g, ' ').trim())); await c.ev(r.p, 'sau-chon-nd1'); await r.p.keyboard.press('Escape').catch(() => null);
    return V(opts.length === 3 && opts.some((o) => o.includes(m.title)) && opts.some((o) => /ND1/.test(o)) && opts.some((o) => /ND2/.test(o)) && sel2.length === 1, `Các mục: [${opts.join(' | ')}]; sau chọn ND1 ô hiện «${cur1}»; mục đang được chọn khi mở lại = [${sel2.join(' | ')}] (chỉ 1).`);
  }, { build: async (room) => { const title = `QA-AUTOTEST SDC_101 ${RUN}`; const vn = new Date(Date.now() + 7 * 3600e3); const f = new Date(Date.UTC(vn.getUTCFullYear(), vn.getUTCMonth(), vn.getUTCDate() + 1, 10)); const ty = { chu_tri: 4, thu_ky: 5, ho_tro: 9 }; const all = ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro'].map((a) => ({ ParticipantType: ty[a] || 1, ParticipantId: ids[a] })); const iso = W.isoNoZ;
      const nd = (i) => { const cf = new Date(f.getTime() + i * 30 * 60e3); return { MeetingContentInformation: { Title: `QA-AUTOTEST ND${i + 1} SDC_101`, From: iso(cf), To: iso(new Date(cf.getTime() + 30 * 60e3)), ProgramContent: '<p>QA-AUTOTEST</p>', IsSendNotification: false, Order: i, Status: 0 }, NewMeetingAttendees: all.map((x) => ({ ...x })), Order: i }; };
      const body = { MeetingInformation: { Title: title, TypeId: tpl.typeId, From: iso(f), To: iso(new Date(f.getTime() + 90 * 60e3)), LocationId: room.id, Status: 0, RemindTime: 15, PrepareDocumentStatus: 1, NotificationSetting: { EnableSendEmail: false, EnableSendSMS: false, EnableAutoComposeContent: false, EnableSendToAll: false, EmailSubject: null, EmailContent: null } }, NewMeetingContents: [nd(0), nd(1)], NewMeetingAttendees: all, UpdateType: 0 };
      await adm.api('POST', '/api/meeting-config/create-and-approve-publish', body); const fo = await adm.api('GET', `/odata/Meetings?$filter=Title eq '${title}'&$select=Id`); const v = fo.json && fo.json.value && fo.json.value[0]; return v ? { id: v.Id || v.id, title } : null; } });
  if (want('HKG_SDC_103')) await inRoom('HKG_SDC_103', 'Trong phòng: thống kê đúng số đã xếp (3/4)', 'chu_tri', ['ct', 'tk', 'tv'], async (c, r) => {
    const s = await r.k.stats(); await c.ev(r.p, 'popup'); await roomClose(r); return V(/Tổng:\s*4\s*\|\s*Đã xếp chỗ:\s*3\/4\s*\|\s*Chưa xếp chỗ:\s*1\/4/.test(s.tot), `Thống kê trong phòng «${s.tot}» (admin xếp Chủ trì, Thư ký, Thành viên bằng «+», Lưu popup, Lưu phiên).`);
  });
  if (want('HKG_SDC_109')) await inRoom('HKG_SDC_109', 'Trong phòng sửa rồi Hủy / X → sơ đồ không đổi', 'chu_tri', 'all', async (c, r) => {
    const s0 = await r.k.stats(); await (await r.k.card(NAMES.tk)).locator('button').first().click(); await r.p.waitForTimeout(1200); const s1 = await r.k.stats(); await r.k.clickBtn(/^\s*Hủy\s*$/); const gone1 = !(await r.k.modal());
    await openRoomSeat(r); const s2 = await r.k.stats(); await (await r.k.card(NAMES.tk)).locator('button').first().click(); await r.p.waitForTimeout(1200); const s3 = await r.k.stats(); await (await r.k.modal()).locator('.ant-modal-close').last().click(); await r.p.waitForTimeout(1200); const gone2 = !(await r.k.modal());
    await openRoomSeat(r); const s4 = await r.k.stats(); await c.ev(r.p, 'mo-lai'); await roomClose(r);
    return V(/4\/4/.test(s0.tot) && /Đã xếp chỗ:\s*3\/4/.test(s1.tot) && gone1 && /Đã xếp chỗ:\s*4\/4/.test(s2.tot) && /Đã xếp chỗ:\s*3\/4/.test(s3.tot) && gone2 && /Đã xếp chỗ:\s*4\/4/.test(s4.tot), `Mở «${s0.tot}» → bỏ Thư ký «${s1.tot}» → Hủy (đóng = ${gone1}) → mở «${s2.tot}» → bỏ «${s3.tot}» → X (đóng = ${gone2}) → mở «${s4.tot}».`);
  });
  if (want('HKG_SDC_110')) await inRoom('HKG_SDC_110', 'Tìm & lọc trong phòng: tên đầy đủ, tên không có, lọc Chủ trì', 'chu_tri', 'all', async (c, r) => {
    const mod = await r.k.modal(); const inputs = mod.locator('input[placeholder*="Tìm kiếm"]'); const nIn = await inputs.count(); const inp = inputs.last(); const rt = async () => right(norm(await (await r.k.modal()).innerText()));
    await inp.fill(NAMES.tk); await inp.press('Enter'); await r.p.waitForTimeout(1500); const a = await rt(); await c.ev(r.p, 'tim-day-du'); await inp.fill(`QA-AUTOTEST SDC_110 ${RUN} KhongCo`); await inp.press('Enter'); await r.p.waitForTimeout(1500); const b = await rt(); await c.ev(r.p, 'tim-khong-co'); await inp.fill(''); await inp.press('Enter'); await r.p.waitForTimeout(1200);
    const fb = mod.locator('button[aria-label="Lọc theo vai trò"]').last(); let filt = 'không có nút lọc'; let only = null; if (await fb.count()) { await fb.click(); await r.p.waitForTimeout(1000); const opts = await r.p.locator('.ant-popover:not(.ant-popover-hidden) *, .ant-dropdown:not(.ant-dropdown-hidden) *, .e-popup-open *').evaluateAll((es) => [...new Set(es.filter((e) => e.children.length === 0 && e.getClientRects().length).map((e) => e.innerText.trim()).filter(Boolean))]).catch(() => []); const o = r.p.locator('.ant-popover:not(.ant-popover-hidden), .ant-dropdown:not(.ant-dropdown-hidden), .e-popup-open').getByText(/^Chủ trì$/).first(); filt = 'các mục lọc thấy: [' + opts.join(' | ') + ']'; if (await o.count()) { await o.click().catch(() => null); await r.p.waitForTimeout(1200); const t = await rt(); only = { ct: has(t, 'ct'), others: ['tk', 'tv', 'ht'].filter((k) => has(t, k)) }; await c.ev(r.p, 'loc-chu-tri'); } }
    await roomClose(r);
    const okFind = only1(a, 'tk'); const okNone = /Không có dữ liệu phù hợp/.test(b);
    if (!only) return B('TOOL', `Tìm tên đầy đủ: chỉ Thư ký = ${okFind}; tên không có: «Không có dữ liệu phù hợp» = ${okNone}; vế lọc vai trò: ${filt} — không chọn được «Chủ trì» trong bộ lọc của popup trong phòng (control khác form phiên, chưa khảo sát) nên chưa chấm; cần khảo sát control lọc trong phòng.`);
    return V(okFind && okNone && only.ct && !only.others.length, `ô tìm = ${nIn}; tìm đầy đủ: chỉ Thư ký = ${okFind}; không có: «Không có dữ liệu phù hợp» = ${okNone}; lọc Chủ trì: Chủ trì = ${only.ct}, người khác = ${only.others.join('/') || 'không'}.`);
  });
  if (want('HKG_SDC_123')) await inRoom('HKG_SDC_123', 'thu_ky bỏ 1 người khỏi sơ đồ trong phòng → Lưu → admin_A thấy ở form phiên', 'thu_ky', 'all', async (c, r, m) => {
    const s1 = await r.k.stats(); await (await r.k.card(NAMES.ht)).locator('button').first().click({ timeout: 6000 }); await r.p.waitForTimeout(1500); const s2 = await r.k.stats(); await r.k.clickBtn(/^\s*Lưu\s*$/); const toast = await W.toastPoll(r.p, 14); await c.ev(r.p, 'phong-bo-1');
    if (!(await reopenSeat(m))) return B('FEATURE', 'Không mở lại form phiên.'); const s3 = await stats(); await c.ev(page, 'form-sau-dong-bo'); const htDaXep = right(s3.t).includes(NAMES.ht); await closeSeat(false); await closeForm();
    return V(/4\/4/.test(s1.tot) && /Đã xếp chỗ:\s*3\/4/.test(s2.tot) && /Đã xếp chỗ:\s*3\/4/.test(s3.tot) && !htDaXep, `Phòng (thu_ky): «${s1.tot}» → bỏ Hỗ trợ «${s2.tot}», toast «${toast}»; admin_A mở lại form: «${s3.tot}», Hỗ trợ còn ở «đã xếp» = ${htDaXep} (bỏ bằng nút «−» trên thẻ — UI thật không có ô tick + «Bỏ chọn khỏi sơ đồ phòng họp»).`);
  });
  if (want('HKG_SDC_125')) await inRoom('HKG_SDC_125', 'F5 trong phòng khi đang sửa sơ đồ chưa Lưu → giữ bản đã lưu', 'chu_tri', 'all', async (c, r) => {
    await (await r.k.card(NAMES.tk)).locator('button').first().click(); await r.p.waitForTimeout(1200); const s1 = await r.k.stats(); await r.p.reload({ waitUntil: 'networkidle' }).catch(() => null); await r.p.waitForTimeout(4000); const url = r.p.url().replace(W.BASE, '').slice(0, 90);
    if (!/join=1/.test(r.p.url())) { await W.waitClick(r.p, /Tham gia phiên họp/).catch(() => null); await r.p.waitForTimeout(4000); }
    const ok = await openRoomSeat(r).catch(() => false); if (!ok) { await c.ev(r.p, 'sau-f5'); return B('ENV', `Sau F5 không mở lại được popup sơ đồ trong phòng (URL «${url}»).`); } const s2 = await r.k.stats(); await c.ev(r.p, 'sau-f5'); await roomClose(r);
    return V(/Đã xếp chỗ:\s*3\/4/.test(s1.tot) && /Đã xếp chỗ:\s*4\/4/.test(s2.tot), `Trước F5 (chưa Lưu): «${s1.tot}»; sau F5 (URL «${url}») mở lại: «${s2.tot}» (kỳ vọng giữ bản đã lưu 4/4).`);
  });
  if (want('HKG_SDC_121')) await run('HKG_SDC_121', 'Xóa ảnh khỏi phòng khi phiên đang dùng ảnh đó (ghi nhận)', async (c) => {
    const room = await mkRoom('P2r121'); if (!room.id) return B('FEATURE', 'Không dựng được phòng nền.'); let m = null; let out;
    try { m = await seed('SDC_121', room, 14); if (!(await openEdit(m))) return B('FEATURE', 'Không mở form Sửa.'); await buildSaved(m); const b0 = bad5.length;
      await roomsPage(); const rows = (await searchRoom(room.name)).filter((x) => x.includes(room.name)); if (rows.length !== 1) return B('FEATURE', `Tìm phòng được ${rows.length} dòng.`);
      await page.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: room.name }).first().locator('button[aria-label="Sửa"], button[aria-label="Edit"]').click(); await page.waitForTimeout(2500); const rf = await roomForm(); if (!rf) return B('FEATURE', 'Không mở form sửa phòng để xóa ảnh.');
      // UI mới: nút xóa ảnh là ant-btn-dangerous icon (không còn aria-label «Xóa …»).
      let rm = rf.locator('button[aria-label^="Xóa"], button[aria-label^="Delete"], button[aria-label*="Xóa" i], button[aria-label*="Delete" i]').first();
      if (!(await rm.count())) rm = rf.locator('button.ant-btn-dangerous, button.ant-btn-dangerous').first();
      if (!(await rm.count())) return B('FEATURE', 'Form phòng không có nút xóa ảnh (aria-label/dangerous).');
      await rm.click({ force: true }); await page.waitForTimeout(800); await rf.locator('button').filter({ hasText: /^\s*Lưu\s*$/ }).first().click(); const toast = await W.toastPoll(page, 12); await c.ev(page, 'sau-xoa-anh'); const open = !!(await roomForm()); if (open) await W.visibleLast((await roomForm()).locator('.ant-modal-close, button[aria-label="Đóng"]')).then((b) => b && b.click()).catch(() => null);
      const re = await reopenSeat(m);
      let s = { tot: '', none: true }; let cv = 0; let reopenNote = '';
      if (!re) {
        // UI mới: phòng hết ảnh → tab sơ đồ không mở popup xếp chỗ (chỉ empty state / drawer).
        const d = await editDlg();
        const tabTxt = d ? norm(await d.innerText()).slice(0, 200) : '';
        reopenNote = `không mở được popup xếp chỗ sau khi xóa ảnh (UI mới); chữ form «${tabTxt}»`;
        await c.ev(page, 'so-do-phien');
      } else {
        const sm2 = await seatModal(); s = await stats(); cv = sm2 ? await sm2.locator('canvas').count() : 0; reopenNote = `«${s.tot}», none=${s.none}, canvas=${cv}`; await c.ev(page, 'so-do-phien'); await closeSeat(false);
      }
      out = V(bad5.length === b0, `Xóa ảnh khỏi phòng rồi Lưu: toast «${toast}», form ${open ? 'còn mở' : 'đóng'} (ghi nhận chặn/cho xóa/cảnh báo); sơ đồ phiên sau đó: ${reopenNote}; 5xx mới = ${bad5.length - b0}.`);
    } finally { await closeSeat(false).catch(() => null); await closeForm().catch(() => null); c.cleanup = await kill(m); }
    return out;
  });

  // ═════════ case còn lại chưa có trong khuôn p2 ═════════
  if (want('HKG_SDC_09')) await inRoom('HKG_SDC_09', 'chu_tri: popup chọn sơ đồ có «Quản lý phòng họp» hay không (R-24)', 'chu_tri', null, async (c, r) => {
    const probe = await r.s.ctx.newPage(); let canRoom = false; let url = '';
    try { await probe.goto(W.BASE + '/admin/meetings/rooms', { waitUntil: 'domcontentloaded', timeout: 45000 }); await probe.waitForTimeout(2000); url = probe.url(); canRoom = !/unauthorized|\/auth\/login/.test(url) && await probe.locator('input[placeholder="Tìm theo tên, mã phòng"]').count() > 0; } finally { await probe.close().catch(() => null); }
    const sm = await r.k.modal(); if (!sm) return B('FEATURE', 'Popup sơ đồ không còn mở.');
    const open = await W.visibleLast(sm.locator('button').filter({ hasText: 'Chọn sơ đồ phòng họp' })); if (!open) return B('FEATURE', 'Popup trong phòng không có «Chọn sơ đồ phòng họp».');
    await open.click(); await r.p.waitForTimeout(2500); const drawer = await W.visibleLast(r.p.locator('.seating-room-image-drawer')); const t = drawer ? norm(await drawer.innerText()) : ''; const hasBtn = /Quản lý phòng họp/.test(t); await c.ev(r.p, 'drawer');
    if (drawer) await drawer.locator('button[aria-label="Đóng"]').first().click().catch(() => null); await roomClose(r);
    return V(canRoom === hasBtn, `chu_tri vào được trang Phòng họp = ${canRoom} (URL «${url.replace(W.BASE, '')}»); nút «Quản lý phòng họp» = ${hasBtn}. Chấm theo R-24.${canRoom && hasBtn ? ' TC viết «không có nút» → Spec mismatch, không kết luận bug.' : ''}`);
  }, { images: [], roomKey: 'P2no09' });

  if (want('HKG_SDC_26')) await formCase('HKG_SDC_26', '«Quản lý phòng họp» mở form nào (R-24: Thêm mới trống là kỳ vọng quan sát)', async (c, rf) => {
    const head = norm(await rf.innerText()).slice(0, 80); const name = await fld(rf, 'Tên phòng').inputValue().catch(() => ''); await c.ev(page, 'form');
    const isAdd = /Thêm mới/.test(head) && !name; const isEdit = /Chỉnh sửa|Cập nhật/.test(head);
    return V(isAdd || isEdit, `Tiêu đề form «${head}»; tên phòng điền sẵn = «${name}». R-24: nút mở form Thêm mới trống là kỳ vọng quan sát (Spec mismatch so với spec sửa phòng của phiên).`);
  });
  if (want('HKG_SDC_27')) await formCase('HKG_SDC_27', 'Lưu phòng mới đủ trường từ popup', async (c, rf) => {
    const nm = `QA-AUTOTEST SDC_27 ${RUN} Phòng mới`; await fld(rf, 'Tên phòng').fill(nm);
    const lon = fld(rf, 'Kinh độ'); const lat = fld(rf, 'Vĩ độ'); if (await lon.count()) await lon.fill('105.8'); if (await lat.count()) await lat.fill('21.0');
    await rf.locator('input[type=file]').first().setInputFiles(PNG).catch(() => null); await page.waitForTimeout(2500);
    await rf.locator('button').filter({ hasText: /^\s*Lưu\s*$/ }).first().click(); const toast = await W.toastPoll(page, 14); await c.ev(page, 'sau-luu');
    const id = await W.findRoom(adm, nm); if (id) created.push({ id, name: nm });
    const back = !!(await pickDrawer()) || !(await roomForm());
    return V(/thành công/i.test(toast) && !!id && back, `Toast «${toast}»; phòng mới id = ${id ? id.slice(0, 8) : 'không'}; đã về popup chọn sơ đồ / form đóng = ${back}.`);
  });
  if (want('HKG_SDC_29')) await own('HKG_SDC_29', 'Thêm ảnh JPG cho phòng rồi mở lại popup chọn sơ đồ', 'P2jpg', async (c, m, room) => {
    await openSeat(); const sm = await seatModal(); await (await W.visibleLast(sm.locator('button').filter({ hasText: 'Chọn sơ đồ phòng họp' }))).click(); await page.waitForTimeout(2000);
    const before = await pickDrawer(); const n0 = before ? await before.getByRole('checkbox').count() : -1; if (before) await before.locator('button[aria-label="Đóng"]').first().click().catch(() => null); await closeSeat(false); await closeForm();
    await roomsPage(); const hit = (await searchRoom(room.name)).filter((x) => x.includes(room.name)); if (hit.length !== 1) return B('FEATURE', `Tìm phòng được ${hit.length} dòng.`);
    await page.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: room.name }).first().locator('button[aria-label="Sửa"]').click(); await page.waitForTimeout(2500);
    const rf = await roomForm(); if (!rf) return B('FEATURE', 'Không mở form sửa phòng.'); await rf.locator('input[type=file]').first().setInputFiles(JPG); await page.waitForTimeout(3000);
    await rf.locator('button').filter({ hasText: /^\s*Lưu\s*$/ }).first().click(); const toast = await W.toastPoll(page, 14); await c.ev(page, 'sau-them-jpg');
    if (!(await openEdit(m))) return B('FEATURE', 'Không mở lại form phiên.'); const sm2 = await openSeat(); if (!sm2) return B('FEATURE', 'Không mở popup sơ đồ.');
    await (await W.visibleLast(sm2.locator('button').filter({ hasText: 'Chọn sơ đồ phòng họp' }))).click(); await page.waitForTimeout(2500);
    const pk = await pickDrawer(); const n1 = pk ? await pk.getByRole('checkbox').count() : -1; const t = pk ? norm(await pk.innerText()).slice(0, 180) : ''; await c.ev(page, 'popup-sau');
    return V(n1 > n0 && n1 >= 1, `Trước khi thêm JPG: ${n0} ảnh; toast cập nhật phòng «${toast}»; sau đó popup chọn sơ đồ có ${n1} ảnh. Chữ: «${t}».`);
  }, { images: [] });

  if (want('HKG_SDC_90')) await own('HKG_SDC_90', 'Kéo avatar đã lưu sang vị trí khác → Lưu → mở lại', 'P2drag', async (c, m) => {
    await buildSaved(m); if (!(await reopenSeat(m))) return B('FEATURE', 'Không mở lại sơ đồ đã lưu.');
    const cv = (await seatModal()).locator('canvas.upper-canvas').first(); const box = await cv.boundingBox(); if (!box) return B('TOOL', 'Không có canvas để kéo avatar.');
    await c.ev(page, 'truoc-keo'); await page.mouse.move(box.x + box.width * 0.3, box.y + box.height * 0.3); await page.mouse.down(); await page.mouse.move(box.x + box.width * 0.7, box.y + box.height * 0.6, { steps: 8 }); await page.mouse.up(); await page.waitForTimeout(800);
    await closeSeat(true); const toast = await W.toastPoll(page, 10); await closeSeat(false).catch(() => null); await saveForm(); await closeForm();
    if (!(await reopenSeat(m))) return B('FEATURE', 'Không mở lại sau khi kéo.'); const s = await stats(); await c.ev(page, 'mo-lai');
    return { status: 'BLOCKED', cause: 'TOOL', actual: `Đã kéo trên canvas và lưu (toast «${toast}»; mở lại «${s.tot}»). Sơ đồ Fabric không lộ tọa độ avatar nên không chứng minh được «đúng điểm thả» (E-01). Không ghi PASS.` };
  });

  if (want('HKG_SDC_91')) {
    if (!ids.nguoi_duyet_tl) R.results.push({ id: 'HKG_SDC_91', title: 'Thêm người duyệt TL vào sơ đồ', priority: PRI.HKG_SDC_91, status: 'BLOCKED', cause: 'ACCOUNT', actual: 'Không tra được user nguoi_duyet_tl (Q-HKG-01). Không bịa tài khoản.', evidence: [] });
    else await own('HKG_SDC_91', 'Thêm nguoi_duyet_tl vào phiên → xếp → Lưu → mở lại có người đó', 'P2duyet', async (c, m) => {
      await buildSaved(m, 4); if (!(await reopenSeat(m))) return B('FEATURE', 'Không mở lại.');
      const s = await stats(); await c.ev(page, 'mo-lai'); const seen = /Người duyệt TL/.test(s.t);
      const tot = (s.tot.match(/Tổng:\s*(\d+)/) || [])[1];
      return B('TOOL', `Chưa đo đúng luồng 4 người đã lưu rồi thêm người thứ 5: runner dựng sẵn 5 người; BLOCKED Automation Issue. Quan sát nền — mở lại sơ đồ: «${s.tot}»; thấy «Người duyệt TL» = ${seen}.`);
    }, { seed: { attendees: ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro', 'nguoi_duyet_tl'] } });
  }

  if (want('HKG_SDC_93')) await own('HKG_SDC_93', 'Đổi sang ảnh sơ đồ khác khi đã xếp', 'P2swap', async (c, m) => {
    await openSeat(); if (!(await chooseMap(0))) return B('FEATURE', 'Không chọn được ảnh 1.'); await arrangeAll(); const s0 = await stats(); await closeSeat(true); await W.toastPoll(page, 6);
    const sm = await openSeat(); await (await W.visibleLast(sm.locator('button').filter({ hasText: 'Chọn sơ đồ phòng họp' }))).click(); await page.waitForTimeout(2000);
    const pk = await pickDrawer(); const n = pk ? await pk.getByRole('checkbox').count() : 0; if (n < 2) { if (pk) await pk.locator('button[aria-label="Đóng"]').first().click().catch(() => null); return B('FEATURE', `Phòng chỉ có ${n} ảnh — không đổi được ảnh thứ hai (Q-HKG-221 đã đóng theo R-17: một ảnh, chọn mới thì thay).`); }
    await pk.getByRole('checkbox').nth(1).check(); await (await W.visibleLast(pk.locator('button').filter({ hasText: /^\s*Xác nhận\s*$/ }))).click(); await page.waitForTimeout(2500);
    const s1 = await stats(); await c.ev(page, 'sau-doi-anh'); await closeSeat(true); await saveForm(); await closeForm();
    if (!(await reopenSeat(m))) return B('FEATURE', 'Không mở lại.'); const s2 = await stats(); await c.ev(page, 'mo-lai');
    return V(!s1.none && /Đã xếp chỗ:\s*[1-4]\/4/.test(s2.tot), `Trước đổi «${s0.tot}»; sau chọn ảnh 2 «${s1.tot}» (none=${s1.none}); mở lại «${s2.tot}». R-35: ghi hành vi thật; FAIL chỉ khi 500 hoặc mất hết người đã xếp mà không còn thống kê.`);
  }, { images: [PNG, JPG] });

  if (want('HKG_SDC_98')) await own('HKG_SDC_98', 'Đồng bộ sơ đồ phiên sang nội dung ND1', 'P2sync98', async (c, m) => {
    const saved = await buildSaved(m, 4);
    if (!(await openEdit(m))) return B('FEATURE', 'Không mở lại được phiên sau khi lưu sơ đồ.');
    await W.clickText(page, /^\s*Nội dung phiên họp\s*$/, '.ant-tabs-tab'); await page.waitForTimeout(1800);
    const d = await editDlg(); const nd = d && d.locator('tr, .ant-collapse-item, .ant-card').filter({ hasText: 'ND1' }).first();
    if (nd && await nd.count()) await nd.locator('button').first().click().catch(() => null);
    await page.waitForTimeout(1200);
    const sync = await W.visibleLast(page.locator('button').filter({ hasText: /Đồng bộ từ phiên họp/ }));
    await c.ev(page, 'noi-dung-truoc-dong-bo');
    if (!sync) return B('FEATURE', `Đã lưu sơ đồ phiên («${saved}») nhưng tab ND1 không có nút «Đồng bộ từ phiên họp» trên UI quan sát.`);
    await sync.click(); await page.waitForTimeout(1500); await c.ev(page, 'noi-dung-sau-dong-bo');
    const t = norm(await d.innerText());
    return { status: 'OBSERVED', actual: `Đã bấm Đồng bộ từ phiên họp; nội dung sau bấm: «${t.slice(-260)}». Chưa có bộ so khớp vị trí 4 avatar giữa ND1 và sơ đồ phiên nên chưa chấm PASS.`, label: 'Cần đối chiếu ảnh và vị trí bằng công cụ đo riêng' };
  }, { seed: { contents: 2 } });

  if (want('HKG_SDC_104')) await own('HKG_SDC_104', 'Sao chép phiên đã lưu sơ đồ', 'P2copy104', async (c, m) => {
    const copyTitle = m.title + ' COPY';
    const saved = await buildSaved(m, 4);
    let copied = false, toast = '';
    try {
      await page.goto(W.BASE + '/admin/meetings', { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(2500);
      const search = page.locator('input[type=search], input[placeholder*="Tìm" i]').first(); await search.fill(m.title); await search.press('Enter'); await page.waitForTimeout(2500);
      const row = page.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: m.title }).first();
      const cp = row.locator('button[aria-label="Sao chép"], button[aria-label="Copy"], button[title="Sao chép"], button[title="Copy"]');
      if (!(await cp.count())) { await c.ev(page, 'khong-co-sao-chep'); return B('FEATURE', 'Không thấy nút Sao chép của phiên nguồn.'); }
      await cp.first().click({ force: true });
      await page.waitForURL((u) => /\/admin\/meetings\/[^/]+\/copy|\/admin\/meetings\/new/.test(u.pathname), { timeout: 30000 }).catch(() => null);
      await page.waitForTimeout(2500);
      const title = page.locator('input[placeholder="Nhập tiêu đề phiên họp"], input[placeholder*="tiêu đề phiên" i], input[id^="title"]').first();
      if (!(await title.count()) || !(await title.isVisible().catch(() => false))) { await c.ev(page, 'form-sao-chep'); return B('TOOL', 'Form sao chép mở nhưng không bắt được ô Tiêu đề (shell/dialog).'); }
      await title.click({ force: true }); await title.fill(''); await title.fill(copyTitle, { force: true });
      try { await require('./run-w2-lib').addGiayMoi(page); } catch (e) { /* UI shell có thể không còn input file giấy mời — thử lưu và ghi nhận */ }
      await c.ev(page, 'form-sao-chep');
      // UI /copy: footer = Lưu nháp | Gửi duyệt | Công bố (không còn nút «Lưu» đơn).
      const saveBtn = await W.visibleLast(page.locator('button').filter({ hasText: /^\s*(Lưu nháp|Lưu|Công bố)\s*$/ }));
      if (!saveBtn) return B('TOOL', 'Form sao chép không thấy nút Lưu nháp/Lưu/Công bố.');
      await saveBtn.click({ force: true }); toast = await W.toastPoll(page, 12);
      const q = await adm.api('GET', `/odata/Meetings?$filter=contains(Title,'${RUN}')&$select=Id,Title&$top=100`);
      copied = ((q.json && q.json.value) || []).some((x) => (x.Title || x.title) === copyTitle);
      await c.ev(page, 'sau-luu-ban-sao');
      return { status: 'OBSERVED', actual: `Sơ đồ nguồn lưu: «${saved}»; bấm Sao chép, Lưu: «${toast}»; tìm thấy bản sao=${copied}. Cần mở sơ đồ bản sao và so khớp ảnh/vị trí để chấm PASS.`, label: 'Chưa đủ phép đo ảnh và vị trí bản sao' };
    } finally {
      const q = await adm.api('GET', `/odata/Meetings?$filter=contains(Title,'${RUN}')&$select=Id,Title&$top=100`).catch(() => ({}));
      const copies = ((q.json && q.json.value) || []).filter((x) => (x.Title || x.title) === copyTitle);
      const logs = [];
      for (const x of copies) { const z = await W.cleanupMeeting(adm, x.Id || x.id, copyTitle); logs.push(`bản sao còn ${z.left}`); }
      c.cleanupExtra = logs.join(', ') || 'bản sao không tạo';
    }
  });

  // Lane security (chỉ khi --security / HKG_LANE_SECURITY=1): XSS ô tìm trong popup sơ đồ
  // UI mới: không còn modal xếp chỗ khi phòng không ảnh — đo XSS trên ô tìm của popup sau khi chọn sơ đồ (cùng control).
  if (want('HKG_SDC_119')) await own('HKG_SDC_119', '[security] XSS ô tìm sơ đồ chỗ ngồi', 'P2xss119', async (c) => {
    const XSS = '<img src=x onerror=alert(1)>';
    const sm = await openSeat(); if (!sm) return B('FEATURE', 'Không mở popup sơ đồ để đo XSS ô tìm.');
    const e0 = cerr.length; const inp = await searchBox(0, XSS, true); await c.ev(page, 'xss-tim');
    const val = await inp.inputValue().catch(() => '');
    const injected = await page.evaluate(() => !!document.querySelector('img[src="x"]') || document.title === 'XSS');
    const dE = dumpErr(e0);
    return V(!injected && !dE.length && val.includes('<img'), `Ô tìm giữ «${val.slice(0, 80)}»; img DOM / title XSS = ${injected}; pageerror/console error mới = ${dE.length}${dE.length ? ' [' + dE.join(' | ') + ']' : ''}.`);
  });

  // ═════════ BLOCKED có lý do (không bấm Bắt đầu phiên) ═════════
  nr(['06'], 'BLOCKED', 'ACCOUNT', 'Chưa có tài khoản khách mời đăng nhập được (Q-HKG-01) — Blocked ngay, không tạo dữ liệu. Không bịa tài khoản.');
  nr(['10'], 'BLOCKED', 'ACCOUNT', 'Chưa có tài khoản chỉ có quyền Quản lý phòng họp (Q-HKG-167 đã đóng theo R-34 nhưng tài khoản chia quyền lẻ vẫn chưa có trong account.md). Blocked ACCOUNT, không tạo dữ liệu.');
  nr(['60'], 'BLOCKED', 'ACCOUNT', 'Lọc «Khách mời» cần tài khoản khách mời (Q-HKG-01). Không bịa tài khoản, không tạo dữ liệu.');
  nr(['62'], 'BLOCKED', 'ACCOUNT', 'Cần luồng ủy quyền và tài khoản người nhận. Q-HKG-203 đã đóng (R-35: ghi hành vi thật) nhưng Q-HKG-01 vẫn thiếu tài khoản khách/ủy quyền đủ để dựng. Không bịa tài khoản.');
  nr(['82'], 'BLOCKED', 'DATA', 'Cần phiên Bản nháp. API dựng hiện có chỉ Công bố hoặc Chờ duyệt. Không bịa trạng thái nháp.');
  nr(['96'], 'BLOCKED', 'ENV', 'Cần phiên «Đang diễn ra» để sửa sơ đồ (R-35: ghi hành vi thật). Q-HKG-106: phiên Đang diễn ra / Hoàn thành không dọn sạch được. Không bấm «Bắt đầu phiên».');
  nr(['97', '99', '105', '120'], 'BLOCKED', 'FEATURE', 'R-35: gỡ thành phần / đồng bộ ND / đổi địa điểm — spec không ghi, phải ghi hành vi thật. Control trên form chưa gắn được selector đã chứng minh trong lượt này mà không bấm «Bắt đầu phiên». Không chấm Pass.');
  nr(['111', '112', '113', '114', '115', '116'], 'BLOCKED', 'ENV', 'Nhóm «Chỉ định phát biểu» cần phiên Đang diễn ra và người đã điểm danh. Q-HKG-106: không bấm «Bắt đầu phiên» (phiên sau đó không dọn được). R-24: không thấy control thì Blocked.');

  // ═════════ dọn cuối lượt ═════════
  const fin = [];
  for (const k of Object.keys(sess)) if (sess[k]) fin.push(await kill(sess[k]).catch((e) => 'CLEANUP_FAILED ' + e.message));
  await page.waitForTimeout(3000);
  for (const r of created.slice()) { let last = ''; for (let i = 0; i < 3; i++) { last = await deleteRoom(r).catch((e) => String(e.message)); if (/còn 0 dòng/.test(last)) break; await page.waitForTimeout(8000); } fin.push(`phòng ${r.name}: ${last}`); }
  fs.rmSync(path.dirname(RED), { recursive: true, force: true });
  for (const r of R.results) { if (/dọn cuối lượt/.test(r.cleanup || '')) r.cleanup += ' → ' + (fin.some((x) => /CLEANUP_FAILED|không xóa|còn [1-9]/.test(x)) ? 'CÓ MỤC CHƯA SẠCH (xem Dọn chung)' : 'đã dọn sạch cuối lượt'); }
  if (R.skipped && R.skipped.length) fs.appendFileSync(path.join(R.OUT, 'CIRCUIT-BREAK.md'), '\n## Case UI chưa chạy vì ngắt mạch\n\n' + R.skipped.join(', ') + '\n');
  R.cleanups.push(fin.join(' · ')); R.FP.hygiene = W.hygiene(R.results).join('; ') || 'SẠCH'; R.write('- Dọn chung: ' + fin.join(' · ') + (R.skipped && R.skipped.length ? '\n- Ngắt mạch, bỏ qua: ' + R.skipped.join(', ') : '')); await browser.close(); console.log('Dọn:', fin.join(' · ')); console.log('Báo cáo:', R.OUT);
})().catch((e) => { console.error(e); process.exit(1); });
