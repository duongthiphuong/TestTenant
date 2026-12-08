/** Wave 1 · P3 · Khách mời — case HKG_KM_* chưa có kết quả đo. Bỏ 129 (phát lại request) và 130 (XSS). */
const fs = require('fs');
const path = require('path');
const cp = require('child_process');
const { makeRun, L } = require('./run-w1-lib.js');
const { xacNhanDungHe } = require('../../shared/measurement-integrity/dau-van-tay.js');

const REPO = path.join(__dirname, '..', '..');
const EXPECTED = 'https://imeeting.ddns.net';
const JPG = path.join(REPO, 'shared', 'upload-fixtures', 'data', 'valid', 'valid_jpg_500KB.jpg');
const SEARCH = 'input[placeholder="Tìm theo tên, số điện thoại, email"]';
const SKIP = [
  ['HKG_KM_129', 'NOT-RUN · bỏ theo phạm vi: phát lại request / [security]'],
  ['HKG_KM_130', 'NOT-RUN · bỏ theo phạm vi: XSS / [security]'],
];

function selfGate() {
  let out = '';
  try {
    out = cp.execFileSync(process.execPath, [path.join(REPO, 'shared', 'measurement-integrity', 'selftest.js')], { encoding: 'utf8' });
  } catch (e) {
    console.error(e.stdout || e.stderr || e.message);
    console.error('[Casey] Cổng dụng cụ đo: KHÔNG ĐẠT. Dừng, không chạy batch.');
    process.exit(2);
  }
  const toast = L.selfTest();
  if (toast !== '4/4' || !/29 đạt/.test(out)) {
    console.error('[Casey] Cổng dụng cụ đo: KHÔNG ĐẠT.', out.trim(), 'toast', toast);
    process.exit(2);
  }
  console.log('[Casey] Cổng dụng cụ đo: ĐẠT. Self-test 29/29 · bộ lọc toast', toast);
  return { mi: '29/29', toast };
}

function sha() {
  try { return cp.execSync('git rev-parse --short HEAD', { cwd: REPO, encoding: 'utf8' }).trim(); } catch { return '?'; }
}

function jpegOrientation6(src, dest) {
  const buf = fs.readFileSync(src);
  if (buf[0] !== 0xFF || buf[1] !== 0xD8) throw new Error('DATA: fixture JPG không phải JPEG');
  const tiff = Buffer.from([
    0x4D, 0x4D, 0x00, 0x2A, 0x00, 0x00, 0x00, 0x08,
    0x00, 0x01,
    0x01, 0x12, 0x00, 0x03, 0x00, 0x00, 0x00, 0x01, 0x00, 0x06, 0x00, 0x00,
    0x00, 0x00, 0x00, 0x00,
  ]);
  const payload = Buffer.concat([Buffer.from('Exif\0\0', 'binary'), tiff]);
  const len = payload.length + 2;
  const app1 = Buffer.concat([Buffer.from([0xFF, 0xE1, (len >> 8) & 0xFF, len & 0xFF]), payload]);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, Buffer.concat([buf.subarray(0, 2), app1, buf.subarray(2)]));
}

(async () => {
  const gate = selfGate();
  if (!fs.existsSync(path.join(__dirname, 'account.md'))) {
    console.error('[Casey] Thiếu account.md — dừng, không chạy case cần đăng nhập.');
    process.exit(2);
  }
  xacNhanDungHe(L.BASE, EXPECTED);
  const X = makeRun('w1-p3-km');
  const { T, rec, guard } = X;
  const ID = (n) => `HKG_KM_${String(n).padStart(2, '0')}`;
  const NM = (n, s = '') => T(`KM_${String(n).padStart(2, '0')}`, s);
  const left = {};
  const lessons = [];
  const t0 = new Date().toISOString();
  const commit = sha();
  let bundle = '?';
  let finalLeft = null;
  let stopped = null;
  let hygiene = 'SẠCH';
  const http500 = [];
  console.log('[Casey] URL dự kiến', EXPECTED, '· URL trong thư viện', L.BASE, '· RUN_ID', L.RUN_ID, '· commit', commit);

  const errTexts = (p) => p.locator('.ant-form-item-explain-error').allInnerTexts();
  const totalLabel = async (p) => (await p.locator('.ant-pagination').first().innerText().catch(() => '')).replace(/\s+/g, ' ');
  const totalOf = async (p) => { const m = (await totalLabel(p)).match(/\/\s*(\d+)/); return m ? Number(m[1]) : null; };
  const rowTxt = async (p, n) => (await X.rows(p, n).first().innerText().catch(() => '')).replace(/\s+/g, ' ');
  const maskGrid = async (p) => p.evaluate((runId) => {
    document.querySelectorAll('.ant-table-tbody tr.ant-table-row').forEach((tr) => {
      const t = tr.innerText || '';
      if (t.includes('QA-AUTOTEST') || t.includes(runId)) return;
      tr.querySelectorAll('td').forEach((td, i) => { if (i >= 1 && i <= 3) td.textContent = '***'; });
    });
  }, L.RUN_ID).catch(() => {});
  const shot = async (p, id, name) => { await maskGrid(p); return L.shot(p, X.OUT, id, name); };
  const take500 = () => http500.splice(0, http500.length);
  const broken = async (p) => {
    const net = take500();
    const body = (await p.locator('body').innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 400);
    return { net, stack: /stack trace|internal server error|\bexception\b/i.test(body), blank: body.trim().length < 15, body };
  };
  const floorFail = (b) => (b.net.length || b.stack || b.blank)
    ? `sàn R-28 hỏng · 5xx=${JSON.stringify(b.net)} · stack=${b.stack} · trắng=${b.blank} · "${b.body.slice(0, 160)}"`
    : '';
  async function focusInfo(p) {
    return p.evaluate(() => {
      const e = document.activeElement;
      if (!e || e === document.body) return { label: '(body)', x: 0, y: 0, h: 0, on: false, inTable: false };
      const r = e.getBoundingClientRect();
      const cs = getComputedStyle(e);
      const parent = e.parentElement;
      const ps = parent ? getComputedStyle(parent) : null;
      const cls = `${e.className || ''} ${parent ? parent.className : ''}`;
      const label = (e.getAttribute('placeholder') || e.getAttribute('aria-label') || e.innerText || e.value || e.id || e.tagName || '').toString().replace(/\s+/g, ' ').slice(0, 50);
      const on = cs.outlineStyle !== 'none' || cs.boxShadow !== 'none' || (ps && (ps.outlineStyle !== 'none' || ps.boxShadow !== 'none')) || /focus/i.test(cls);
      return { label, x: Math.round(r.x), y: Math.round(r.y), h: Math.round(r.height) || 16, on, inTable: !!e.closest('.ant-table') };
    });
  }
  function readingBad(seq) {
    const bad = [];
    for (let i = 1; i < seq.length; i++) {
      const a = seq[i - 1]; const b = seq[i];
      if (Math.abs(b.y - a.y) <= Math.max(a.h, 16)) { if (b.x + 8 < a.x) bad.push(i); }
      else if (b.y + 8 < a.y) bad.push(i);
    }
    return bad;
  }
  async function cols(p) {
    return p.evaluate(() => {
      const box = document.querySelector('.ant-table-body') || document.querySelector('.ant-table-content') || document.documentElement;
      const vr = box.getBoundingClientRect();
      return [...document.querySelectorAll('.ant-table-thead th')].map((th) => {
        const r = th.getBoundingClientRect();
        const vis = r.width > 2 && r.bottom > vr.top && r.top < vr.bottom && r.right > vr.left + 1 && r.left < vr.right - 1;
        return { t: th.innerText.replace(/\s+/g, ' ').trim().slice(0, 24), vis, overlapNext: false, x: Math.round(r.x), r: Math.round(r.right) };
      }).map((c, i, arr) => ({ ...c, overlapNext: i < arr.length - 1 && c.r > arr[i + 1].x + 2 && arr[i + 1].x > 0 }));
    });
  }
  async function hScroll(p) {
    return p.evaluate(() => [...document.querySelectorAll('.ant-table-content, .ant-table-body, .ant-table')].map((e) => e.scrollWidth > e.clientWidth + 2));
  }
  async function nameCell(row) { return (await row.locator('td').nth(1).innerText().catch(() => '')).replace(/\s+/g, ' ').trim(); }
  async function sweepExact(p, name) {
    await X.open(p, 'guests'); await X.search(p, 'guests', name);
    for (let i = 0; i < 6; i++) {
      const rows = X.rows(p, name); const n = await rows.count(); let hit = -1;
      for (let r = 0; r < n; r++) if (await nameCell(rows.nth(r)) === name) { hit = r; break; }
      if (hit < 0) break;
      await rows.nth(hit).getByRole('button', { name: 'Xóa' }).click();
      await p.waitForTimeout(600); await X.confirm(p); await p.waitForTimeout(1200);
      await X.open(p, 'guests'); await X.search(p, 'guests', name);
    }
    const rows = X.rows(p, name); let c = 0;
    for (let r = 0; r < await rows.count(); r++) if (await nameCell(rows.nth(r)) === name) c++;
    return c;
  }
  async function sweepRun(p) {
    await X.open(p, 'guests'); await X.search(p, 'guests', L.RUN_ID);
    for (let i = 0; i < 40; i++) {
      const rows = p.locator('.ant-table-tbody tr.ant-table-row');
      const n = await rows.count(); let did = false;
      for (let r = 0; r < n; r++) {
        const name = await nameCell(rows.nth(r));
        const mine = (name.includes('QA-AUTOTEST') && name.includes(L.RUN_ID)) || name === `${L.RUN_ID}055`;
        if (!mine) continue;
        await rows.nth(r).getByRole('button', { name: 'Xóa' }).click();
        await p.waitForTimeout(600); await X.confirm(p); await p.waitForTimeout(1200);
        did = true; break;
      }
      if (!did) break;
      await X.open(p, 'guests'); await X.search(p, 'guests', L.RUN_ID);
    }
    await X.open(p, 'guests'); await X.search(p, 'guests', L.RUN_ID);
    const rows = p.locator('.ant-table-tbody tr.ant-table-row'); let c = 0;
    for (let r = 0; r < await rows.count(); r++) {
      const name = await nameCell(rows.nth(r));
      if ((name.includes('QA-AUTOTEST') && name.includes(L.RUN_ID)) || name === `${L.RUN_ID}055`) c++;
    }
    return c;
  }
  async function run(n, fn, clean) {
    const bag = clean || [];
    await guard(ID(n), async () => {
      take500();
      try { await fn(bag); } finally {
        const page = X.P;
        await page.keyboard.press('Escape').catch(() => {});
        if (await page.locator('.ant-modal:visible').count().catch(() => 0)) await page.keyboard.press('Escape').catch(() => {});
        for (const nd of bag) {
          const c = nd.includes('QA-AUTOTEST') ? await X.sweep(page, 'guests', nd) : await sweepExact(page, nd);
          if (c) left[`${ID(n)}:${nd}`] = c;
        }
      }
    });
  }
  const fillSave = async (p, name, extra) => {
    await X.open(p, 'guests'); await X.addNew(p); await p.locator('#fullName').fill(name); if (extra) await extra(); return X.save(p);
  };
  async function ensure11(p, n, bag) {
    await X.open(p, 'guests');
    let M = await totalOf(p);
    if (M === null) throw new Error('DATA: không đọc được tổng khách trên phân trang');
    if (M >= 11) return M;
    const need = 11 - M;
    for (let k = 1; k <= need; k++) await fillSave(p, `${NM(n)}-${String(k).padStart(2, '0')}`);
    bag.push(NM(n));
    await X.open(p, 'guests');
    M = await totalOf(p);
    return M;
  }
  const checkedLabels = (p) => p.locator('.ant-modal .ant-radio-wrapper-checked').allInnerTexts();

  const b = await L.chromium.launch({ headless: true });
  let p;
  try {
    p = await X.login(b, 'admin_A');
    p.setDefaultTimeout(20000);
    p.on('response', (r) => { if (r.status() >= 500) http500.push(`${r.status()} ${r.url().split('?')[0].slice(-100)}`); });
    await X.open(p, 'guests');
    const landed = p.url().split('?')[0];
    xacNhanDungHe(new URL(landed).origin, EXPECTED);
    const head = (await p.locator('h1,h2,h3,h4').first().innerText().catch(() => '')).trim();
    const ph = await p.locator(SEARCH).count();
    const th = await p.locator('.ant-table-thead th').count();
    bundle = await p.evaluate(() => ([...document.scripts].map((s) => s.src).find((s) => /app-.*\.js/.test(s)) || '').split('/').pop());
    console.log('[Casey] Canary màn Khách mời ·', landed, '· tiêu đề', head, '· ô tìm', ph, '· cột', th, '· bundle', bundle);
    if (!landed.includes('/admin/meetings/guests') || !/khách mời/i.test(head) || ph < 1 || th < 7 || !X.bearer) {
      fs.writeFileSync(path.join(X.OUT, 'ENV-GATE-FAILED.md'), `# Cổng môi trường KHÔNG ĐẠT\n\n- URL đã bắn vào: ${landed}\n- Tiêu đề: ${head}\n- Ô tìm: ${ph} · cột: ${th} · token: ${X.bearer ? 'có' : 'không'}\n- Tài khoản: admin_A · ${t0}\n`);
      throw new Error('ENV: cổng môi trường không đạt — dừng batch');
    }
    console.log('[Casey] Cổng môi trường: ĐẠT. Canary mở danh sách khách mời.');

    let forward = null;
    const queue = [];
    const add = (n, fn, clean, pending) => queue.push({ n, fn, clean: clean || [], pending: !!pending });

    add(2, async () => {
      await X.open(p, 'guests');
      const list = await cols(p);
      const heads = list.map((c) => c.t).filter(Boolean);
      const need = ['Họ và tên', 'Số điện thoại', 'Email', 'Đơn vị', 'Chức vụ', 'Trạng thái', 'Hành động'];
      const spell = need.filter((w) => !heads.includes(w));
      const overlap = list.some((c) => c.overlapNext);
      const btns = (await p.locator('button:visible').evaluateAll((e) => e.map((x) => x.innerText.trim()))).filter(Boolean);
      const known = ['Làm mới', 'Thêm mới', 'Tìm kiếm nâng cao', 'Xóa', 'Xóa đã chọn', 'Xóa bộ lọc'];
      const extra = btns.filter((x) => !known.includes(x) && !/^\d+$/.test(x));
      if (extra.length) lessons.push(`Nút lạ trên danh sách khách mời: ${extra.join(', ')}`);
      const ev = await shot(p, ID(2), 'ket-qua');
      const ok = spell.length === 0 && list.length >= 8 && !overlap;
      rec(ID(2), ok ? 'PASS' : 'FAIL', `cột=${JSON.stringify(heads)} · thiếu/sai chính tả=${JSON.stringify(spell)} · số ô tiêu đề=${list.length} · chồng cột=${overlap} · nút=${JSON.stringify(btns)}`, ev);
    });
    add(3, async () => {
      await X.open(p, 'guests');
      await p.mouse.click(480, 130);
      const seq = [];
      for (let i = 0; i < 25; i++) {
        await p.keyboard.press('Tab');
        const f = await focusInfo(p);
        seq.push(f);
        if (f.inTable) break;
      }
      forward = seq;
      const bad = readingBad(seq);
      const seen = seq.filter((s) => s.on).length;
      const ev = await shot(p, ID(3), 'ket-qua');
      const ok = seq.length >= 3 && seq.some((s) => s.inTable) && bad.length === 0 && seen >= 1;
      rec(ID(3), ok ? 'PASS' : 'FAIL', `thứ tự=${seq.map((s) => s.label).join(' → ')} · bước ngược=${JSON.stringify(bad)} · focus thấy=${seen}/${seq.length} · tới lưới=${seq.some((s) => s.inTable)}`, ev);
    });
    add(4, async () => {
      await X.open(p, 'guests');
      await p.locator(SEARCH).click();
      const back = [];
      for (let i = 0; i < 3; i++) { await p.keyboard.press('Shift+Tab'); back.push(await focusInfo(p)); }
      const ev = await shot(p, ID(4), 'ket-qua');
      if (!forward) { rec(ID(4), 'BLOCKED', 'blockedCause=TOOL · chưa có thứ tự Tab của HKG_KM_03 để đối chiếu', ev); return; }
      const idx = forward.findIndex((s) => /Tìm theo tên/.test(s.label));
      const expect = idx >= 3 ? forward.slice(idx - 3, idx).reverse().map((s) => s.label) : null;
      const got = back.map((s) => s.label);
      const ok = !!expect && got.every((g, i) => g === expect[i]);
      rec(ID(4), ok ? 'PASS' : 'FAIL', `Shift+Tab=${got.join(' ← ')} · ngược Tab trước ô tìm=${expect ? expect.join(' ← ') : 'ô tìm không nằm trong 25 bước Tab'}`, ev);
    });
    add(5, async () => {
      await X.open(p, 'guests');
      const notes = []; let ok = true; let ev = null;
      try {
        for (const z of [80, 120, 200]) {
          await p.evaluate((zz) => { document.body.style.zoom = String(zz / 100); }, z);
          await p.waitForTimeout(500);
          const list = await cols(p);
          const named = ['Họ và tên', 'Số điện thoại', 'Email', 'Đơn vị', 'Chức vụ', 'Trạng thái', 'Hành động'];
          const vis = named.filter((w) => list.some((c) => c.t === w && c.vis));
          const action = list.some((c) => c.t === 'Hành động');
          const scroll = (await hScroll(p)).some(Boolean);
          ev = await shot(p, ID(5), `zoom-${z}`);
          if (z < 200) { const pass = list.length >= 8 && vis.length === named.length; notes.push(`${z}%: thấy ${vis.length}/7 cột chữ, ${list.length} ô tiêu đề`); if (!pass) ok = false; }
          else { notes.push(`200%: cột Hành động còn=${action} · thanh cuộn=${scroll} · ô tiêu đề=${list.length}`); if (!action || !scroll) ok = false; }
        }
      } finally { await p.evaluate(() => { document.body.style.zoom = '1'; }); }
      rec(ID(5), ok ? 'PASS' : 'FAIL', notes.join(' · '), ev);
    });
    add(12, async () => {
      await X.open(p, 'guests');
      const boxes = p.locator('.ant-table-tbody tr.ant-table-row .ant-checkbox-wrapper');
      const n = await boxes.count();
      if (n < 1) { rec(ID(12), 'BLOCKED', 'blockedCause=DATA · lưới không có dòng để chọn', null); return; }
      for (let i = 0; i < n; i++) await boxes.nth(i).click();
      await p.waitForTimeout(400);
      const all = await p.locator('.ant-table-thead .ant-checkbox-checked').count();
      const ind = await p.locator('.ant-table-thead .ant-checkbox-indeterminate').count();
      const ev = await shot(p, ID(12), 'ket-qua');
      await p.locator('.ant-table-thead .ant-checkbox-input').first().uncheck().catch(() => {});
      rec(ID(12), all === 1 && ind === 0 ? 'PASS' : 'FAIL', `chọn ${n} dòng · ô «Tất cả» chọn hết=${all === 1} · một phần=${ind === 1}`, ev);
    });
    add(13, async () => {
      await X.open(p, 'guests');
      const boxes = p.locator('.ant-table-tbody tr.ant-table-row .ant-checkbox-wrapper');
      const n = await boxes.count();
      if (n < 2) { rec(ID(13), 'BLOCKED', 'blockedCause=DATA · cần ít nhất 2 dòng', null); return; }
      await p.locator('.ant-table-thead .ant-checkbox-input').first().check();
      await boxes.nth(1).click();
      await p.waitForTimeout(400);
      const ind = await p.locator('.ant-table-thead .ant-checkbox-indeterminate').count();
      const all = await p.locator('.ant-table-thead .ant-checkbox-checked').count();
      const ev = await shot(p, ID(13), 'ket-qua');
      await p.locator('.ant-table-thead .ant-checkbox-input').first().uncheck().catch(() => {});
      rec(ID(13), ind === 1 && all === 0 ? 'PASS' : 'FAIL', `bỏ dòng 2 · một phần=${ind === 1} · chọn hết=${all === 1}`, ev);
    });
    add(26, async () => {
      await X.open(p, 'guests');
      const before = await totalOf(p);
      const i = p.locator(SEARCH); await i.fill('     '); await i.press('Enter'); await X.idle(p);
      const after = await totalOf(p);
      const ev = await shot(p, ID(26), 'ket-qua');
      rec(ID(26), before !== null && before === after ? 'PASS' : 'FAIL', `tổng trước=${before} · sau 5 khoảng trắng=${after} · ô="${await i.inputValue()}"`, ev);
    });
    add(28, async () => {
      const n = NM(28); await fillSave(p, n); await X.search(p, 'guests', n);
      const c = await X.rows(p, n).count(); const tot = await p.locator('.ant-table-tbody tr.ant-table-row').count();
      const ev = await shot(p, ID(28), 'ket-qua');
      rec(ID(28), c === 1 && tot === 1 ? 'PASS' : 'FAIL', `Enter từ khóa → ${c} dòng khớp / ${tot} dòng lưới`, ev);
    });
    add(30, async () => {
      const kw = '"!#$^*[]\\\'{}"?';
      await X.open(p, 'guests'); await X.search(p, 'guests', kw); await p.waitForTimeout(800);
      const b0 = await broken(p); const rows = await p.locator('.ant-table-tbody tr.ant-table-row').count();
      const empty = await p.locator('.ant-empty, .ant-table').count();
      const ev = await shot(p, ID(30), 'ket-qua');
      const bad = floorFail(b0);
      rec(ID(30), bad ? 'FAIL' : 'PASS', bad || `từ khóa đặc biệt → ${rows} dòng · khung còn=${empty >= 1}`, ev);
    });
    add(31, async () => {
      await X.open(p, 'guests'); const M = await totalOf(p); const out = [];
      let ok = M !== null && M > 1;
      for (const kw of ['%', '_']) {
        await X.search(p, 'guests', kw);
        const t = await totalOf(p); const rows = await p.locator('.ant-table-tbody tr.ant-table-row').count();
        out.push(`«${kw}» tổng=${t} dòng=${rows}`);
        if (t === null || t === M) ok = false;
      }
      const b0 = await broken(p); const ev = await shot(p, ID(31), 'ket-qua');
      const bad = floorFail(b0);
      rec(ID(31), bad ? 'FAIL' : (ok ? 'PASS' : 'FAIL'), bad || `toàn bộ M=${M} · ${out.join(' · ')} (kỳ vọng mỗi lần nhỏ hơn M)`, ev);
    });
    add(32, async () => {
      const n = NM(32); await fillSave(p, n); await X.open(p, 'guests');
      const input = p.locator(SEARCH);
      let pasted = false; let why = '';
      try {
        await p.context().grantPermissions(['clipboard-read', 'clipboard-write'], { origin: L.BASE });
        await p.evaluate(async (t) => navigator.clipboard.writeText(t), n);
        await input.click(); await p.keyboard.press('Control+A'); await p.keyboard.press('Control+V');
        await p.waitForTimeout(300);
        pasted = (await input.inputValue()) === n;
      } catch (e) { why = e.message.split('\n')[0]; }
      if (!pasted) { const ev = await shot(p, ID(32), 'ket-qua'); rec(ID(32), 'BLOCKED', `blockedCause=TOOL · không dán được từ khóa (${why || 'ô không nhận đúng chuỗi'})`, ev); return; }
      await input.press('Enter'); await X.idle(p);
      const c = await X.rows(p, n).count(); const ev = await shot(p, ID(32), 'ket-qua');
      rec(ID(32), c === 1 ? 'PASS' : 'FAIL', `dán rồi Enter → ${c} dòng`, ev);
    });
    add(44, async () => {
      await X.open(p, 'guests'); await X.addNew(p); await p.waitForTimeout(400);
      await p.keyboard.type('abc');
      const v = await p.locator('#fullName').inputValue();
      const ev = await shot(p, ID(44), 'ket-qua');
      rec(ID(44), v === 'abc' ? 'PASS' : 'FAIL', `gõ ngay sau khi mở form → Họ và tên="${v}"`, ev);
    });
    add(45, async () => {
      await X.open(p, 'guests'); await X.addNew(p);
      const items = await p.locator('.ant-modal .ant-form-item').evaluateAll((els) => els.map((e) => ({
        label: ((e.querySelector('.ant-form-item-label') || {}).innerText || '').replace(/\s+/g, ' ').trim(),
        req: e.classList.contains('ant-form-item-required') || !!e.querySelector('.ant-form-item-required'),
      })));
      const req = items.filter((x) => x.req).map((x) => x.label);
      const has = (s) => req.some((x) => x.includes(s));
      const ev = await shot(p, ID(45), 'ket-qua');
      const ok = has('Họ và tên') && has('Trạng thái') && !has('Số điện thoại') && !has('Email') && req.length === 2;
      rec(ID(45), ok ? 'PASS' : 'FAIL', `ô có dấu bắt buộc=${JSON.stringify(req)} · toàn bộ nhãn=${JSON.stringify(items.map((x) => x.label))}`, ev);
    });
    add(53, async () => {
      const n = `${NM(53)} O'Brien Anh-Tuấn`;
      await fillSave(p, n); await X.search(p, 'guests', NM(53));
      const t = await rowTxt(p, NM(53)); const ev = await shot(p, ID(53), 'ket-qua');
      rec(ID(53), t.includes("O'Brien Anh-Tuấn") ? 'PASS' : 'FAIL', `dòng="${t}"`, ev);
    });
    add(56, async () => {
      const n = `🙂 ${NM(56)}`;
      await X.open(p, 'guests'); await X.addNew(p); await p.locator('#fullName').fill(n);
      const w = L.toastWatch(p); await p.locator('.ant-modal button:has-text("Lưu")').last().click(); const toast = await w; await p.waitForTimeout(1500);
      const errs = await errTexts(p); const open = await p.locator('.ant-modal:visible').count();
      if (open) await p.keyboard.press('Escape');
      await X.open(p, 'guests'); await X.search(p, 'guests', NM(56));
      const c = await X.rows(p, NM(56)).count(); const t = c ? await rowTxt(p, NM(56)) : '';
      const b0 = await broken(p); const ev = await shot(p, ID(56), 'ket-qua');
      const bad = floorFail(b0);
      const savedOk = c === 1 && t.includes('🙂') && !t.includes('?');
      const rejected = c === 0 && (errs.length > 0 || /không|lỗi|không hợp lệ/i.test(toast));
      rec(ID(56), bad ? 'FAIL' : (savedOk || rejected ? 'PASS' : 'FAIL'), bad || `toast="${toast}" · lỗi=${JSON.stringify(errs)} · dòng=${c} · "${t}"`, ev);
    });
    add(72, async () => {
      const n = NM(72); const raw = '  0900007272  ';
      const toast = await fillSave(p, n, () => p.locator('#phone').fill(raw));
      await X.search(p, 'guests', n);
      if (!(await X.rows(p, n).count())) { const ev = await shot(p, ID(72), 'ket-qua'); rec(ID(72), 'FAIL', `không lưu được để kiểm trim · toast="${toast}"`, ev); return; }
      await X.rows(p, n).first().getByRole('button', { name: 'Sửa' }).click(); await p.waitForTimeout(1500);
      const v = await p.locator('#phone').inputValue(); const ev = await shot(p, ID(72), 'ket-qua');
      rec(ID(72), v === '0900007272' ? 'PASS' : 'FAIL', `SĐT mở lại="${v}" · toast="${toast}"`, ev);
    });
    add(101, async () => {
      await X.open(p, 'guests'); await X.addNew(p);
      const female = p.locator('.ant-modal .ant-radio-wrapper', { hasText: 'Nữ' }).first();
      await female.click(); const afterPick = await checkedLabels(p);
      await female.click(); const afterAgain = await checkedLabels(p);
      await p.locator('#fullName').focus();
      let landedOn = '';
      for (let i = 0; i < 8; i++) {
        await p.keyboard.press('Tab');
        landedOn = await p.evaluate(() => document.activeElement && (document.activeElement.getAttribute('type') || document.activeElement.className || '').toString().slice(0, 40));
        if (/radio/i.test(landedOn)) break;
      }
      await p.keyboard.press('ArrowRight');
      await p.waitForTimeout(200);
      const afterKey = await checkedLabels(p);
      const ev = await shot(p, ID(101), 'ket-qua');
      const onlyNu = (a) => a.some((x) => /Nữ/.test(x)) && !a.some((x) => /^Nam$/.test(x.trim()));
      const changed = JSON.stringify(afterAgain) !== JSON.stringify(afterKey);
      const ok = onlyNu(afterPick) && onlyNu(afterAgain) && changed;
      rec(ID(101), ok ? 'PASS' : 'FAIL', `chọn Nữ=${JSON.stringify(afterPick)} · bấm lại=${JSON.stringify(afterAgain)} · sau mũi tên=${JSON.stringify(afterKey)} · focus="${landedOn}"`, ev);
    });
    add(107, async () => {
      await X.open(p, 'guests'); await X.addNew(p);
      const s = 'Đ'.repeat(129);
      await p.locator('#unit').fill(s); const lu = (await p.locator('#unit').inputValue()).length;
      await p.locator('#position').fill(s); const lp = (await p.locator('#position').inputValue()).length;
      const ev = await shot(p, ID(107), 'ket-qua');
      rec(ID(107), lu === 128 && lp === 128 ? 'PASS' : 'FAIL', `gõ 129 → Đơn vị nhận ${lu} · Chức vụ nhận ${lp}`, ev);
    });
    add(117, async () => {
      const n = NM(117);
      await X.open(p, 'guests'); await X.addNew(p); await p.locator('#fullName').fill(n);
      await p.locator('.ant-modal input[type=file]').first().setInputFiles(JPG); await p.waitForTimeout(1200); const toast = await X.save(p);
      await X.search(p, 'guests', n);
      if (!(await X.rows(p, n).count())) { const ev = await shot(p, ID(117), 'ket-qua'); rec(ID(117), 'FAIL', `không lưu được khách có ảnh · toast="${toast}"`, ev); return; }
      await X.rows(p, n).first().getByRole('button', { name: 'Sửa' }).click(); await p.waitForTimeout(1500);
      const before = await p.locator('.ant-modal img').first().getAttribute('src').catch(() => '');
      const fcWait = p.waitForEvent('filechooser', { timeout: 8000 }).catch(() => null);
      await p.locator('.ant-modal').getByText('Tải lên', { exact: false }).first().click({ timeout: 8000 }).catch(() => {});
      const fc = await fcWait;
      if (!fc) { const ev = await shot(p, ID(117), 'ket-qua'); rec(ID(117), 'BLOCKED', 'blockedCause=TOOL · không mở được hộp chọn tệp để bấm Cancel', ev); return; }
      await fc.element().evaluate((el) => el.dispatchEvent(new Event('cancel', { bubbles: true })));
      await p.keyboard.press('Escape').catch(() => {});
      await p.waitForTimeout(800);
      const after = await p.locator('.ant-modal img').first().getAttribute('src').catch(() => '');
      const idOf = (s) => ((s || '').match(/DocumentId=([^&]+)/) || [])[1] || s || '';
      const ev = await shot(p, ID(117), 'ket-qua');
      const same = idOf(before) && idOf(before) === idOf(after);
      rec(ID(117), same ? 'PASS' : 'FAIL', `DocumentId trước=${idOf(before)} sau Cancel=${idOf(after)}`, ev);
    });

    const observe = async (n, fn, clean) => add(n, async (bag) => {
      await fn(bag);
    }, clean, true);

    observe(15, async (bag) => {
      const M = await ensure11(p, 15, bag);
      await X.open(p, 'guests');
      await p.locator('.ant-table-thead .ant-checkbox-input').first().check();
      const p1 = await p.locator('tr.ant-table-row-selected').count();
      const r1 = await p.locator('.ant-table-tbody tr.ant-table-row').count();
      await p.locator('.ant-pagination-next').click(); await X.idle(p);
      const active = (await p.locator('.ant-pagination-item-active').innerText().catch(() => '')).trim();
      const p2 = await p.locator('tr.ant-table-row-selected').count();
      const r2 = await p.locator('.ant-table-tbody tr.ant-table-row').count();
      await p.locator('.ant-pagination-prev').click().catch(() => {}); await X.idle(p);
      await p.locator('.ant-table-thead .ant-checkbox-input').first().uncheck().catch(() => {});
      const b0 = await broken(p); const ev = await shot(p, ID(15), 'ket-qua');
      const bad = floorFail(b0);
      const note = `Q-HKG-75 · tổng=${M} · trang 1 chọn ${p1}/${r1} · sang trang «${active}» còn chọn ${p2}/${r2}`;
      rec(ID(15), bad ? 'FAIL' : 'BLOCKED', bad || `blockedCause=SPEC · không chấm phạm vi «Tất cả» · ${note}`, ev);
    });
    observe(16, async (bag) => {
      const M = await ensure11(p, 16, bag);
      await X.open(p, 'guests');
      await p.locator('.ant-table-tbody tr.ant-table-row .ant-checkbox-wrapper').first().click();
      const before = await p.locator('tr.ant-table-row-selected').count();
      await p.locator('.ant-pagination-next').click(); await X.idle(p);
      await p.locator('.ant-pagination-prev').click(); await X.idle(p);
      const after = await p.locator('tr.ant-table-row-selected').count();
      await p.locator('.ant-table-tbody tr.ant-table-row .ant-checkbox-wrapper').first().click().catch(() => {});
      const b0 = await broken(p); const ev = await shot(p, ID(16), 'ket-qua');
      const bad = floorFail(b0);
      // D-79 / D-121: chuyển trang phải giữ check
      const ok = !bad && before >= 1 && after === before;
      rec(ID(16), bad ? 'FAIL' : (ok ? 'PASS' : 'FAIL'), bad || `D-79 giữ check khi đổi trang · tổng=${M} · đang chọn trước=${before} · sau khi quay lại=${after}`, ev);
    });
    observe(33, async () => {
      const kw = 'A'.repeat(500);
      await X.open(p, 'guests'); const i = p.locator(SEARCH); await i.fill(kw); await i.press('Enter'); await X.idle(p);
      const len = (await i.inputValue()).length; const b0 = await broken(p); const ev = await shot(p, ID(33), 'ket-qua');
      const bad = floorFail(b0);
      // D-31 R-4 / D-121: không maxlength → chấp nhận giữ 500, không 5xx → PASS
      const ok = !bad && len === 500;
      rec(ID(33), bad ? 'FAIL' : (ok ? 'PASS' : 'FAIL'), bad || `D-121 R-4 ô tìm 500 ký tự · ô còn ${len} · không 5xx`, ev);
    });
    observe(34, async () => {
      const n = `${NM(34)} Trần Văn Bình`; await fillSave(p, n);
      const hit = async (kw) => { await X.search(p, 'guests', kw); return { rows: await p.locator('.ant-table-tbody tr.ant-table-row').count(), mine: await X.rows(p, NM(34)).count() }; };
      const up = await hit('TRẦN VĂN BÌNH'); const low = await hit('trần văn bình');
      const b0 = await broken(p); const ev = await shot(p, ID(34), 'ket-qua'); const bad = floorFail(b0);
      // D-41 / D-121: không phân biệt HOA/thường
      const ok = !bad && up.mine >= 1 && low.mine >= 1;
      rec(ID(34), bad ? 'FAIL' : (ok ? 'PASS' : 'FAIL'), bad || `D-41 tìm HOA/thường · HOA ${up.rows} dòng (khớp=${up.mine}) · thường ${low.rows} dòng (khớp=${low.mine})`, ev);
    });
    observe(42, async () => {
      await X.open(p, 'guests');
      const btn = p.locator('button:has-text("Tìm kiếm nâng cao")');
      await btn.click(); await p.waitForTimeout(600);
      const u = p.locator('input#unit').first(); await u.fill('Sở');
      await btn.click(); await p.waitForTimeout(400); await btn.click(); await p.waitForTimeout(600);
      const v = await p.locator('input#unit').first().inputValue().catch(() => '(không thấy ô)');
      const b0 = await broken(p); const ev = await shot(p, ID(42), 'ket-qua'); const bad = floorFail(b0);
      rec(ID(42), bad ? 'FAIL' : 'BLOCKED', bad || `blockedCause=SPEC · Q-HKG-68 · sau đóng/mở lại Đơn vị="${v}"`, ev);
    });
    observe(55, async (bag) => {
      const n = `${L.RUN_ID}055`;
      await X.open(p, 'guests'); await X.addNew(p); await p.locator('#fullName').fill(n);
      const w = L.toastWatch(p); await p.locator('.ant-modal button:has-text("Lưu")').last().click(); const toast = await w; await p.waitForTimeout(1500);
      const errs = await errTexts(p); const open = await p.locator('.ant-modal:visible').count();
      if (open) await p.keyboard.press('Escape');
      await X.open(p, 'guests'); await X.search(p, 'guests', n);
      let created = 0;
      const rows = X.rows(p, n);
      for (let r = 0; r < await rows.count(); r++) if (await nameCell(rows.nth(r)) === n) created++;
      if (created) bag.push(n);
      const b0 = await broken(p); const ev = await shot(p, ID(55), 'ket-qua'); const bad = floorFail(b0);
      rec(ID(55), bad ? 'FAIL' : 'BLOCKED', bad || `blockedCause=SPEC · Q-HKG-60 · họ tên toàn số toast="${toast}" · lỗi=${JSON.stringify(errs)} · tạo được=${created}`, ev);
    });
    observe(89, async () => {
      const local64 = (`km89${L.RUN_ID}`).padEnd(64, 'a').slice(0, 64);
      const trials = [
        [`${NM(89)} A`, `a+tag.km89.${L.RUN_ID}@example.com`],
        [`${NM(89)} B`, `${local64}@example.com`],
        [`${NM(89)} C`, `${local64}b@example.com`],
        [`${NM(89)} D`, `a+tag.km89.${L.RUN_ID}@example.com`],
      ];
      const out = [];
      for (const [name, email] of trials) {
        await X.open(p, 'guests'); await X.addNew(p);
        await p.locator('#fullName').fill(name); await p.locator('#email').fill(email);
        const got = (await p.locator('#email').inputValue()).length;
        const w = L.toastWatch(p); await p.locator('.ant-modal button:has-text("Lưu")').last().click(); const toast = await w; await p.waitForTimeout(1200);
        const errs = await errTexts(p); const open = await p.locator('.ant-modal:visible').count();
        if (open) await p.keyboard.press('Escape');
        await X.search(p, 'guests', name); const c = await X.rows(p, name).count();
        out.push(`${name.slice(-1)}: ô=${got}/${email.length} toast="${toast}" lỗi=${JSON.stringify(errs)} lưu=${c}`);
      }
      const b0 = await broken(p); const ev = await shot(p, ID(89), 'ket-qua'); const bad = floorFail(b0);
      rec(ID(89), bad ? 'FAIL' : 'BLOCKED', bad || `blockedCause=SPEC · Q-HKG-60 · ${out.join(' || ')}`, ev);
    }, []);
    observe(106, async () => {
      const n = NM(106); const s = 'Đ'.repeat(128);
      await fillSave(p, n, async () => { await p.locator('#unit').fill(s); await p.locator('#position').fill(s); });
      await X.search(p, 'guests', n);
      if (!(await X.rows(p, n).count())) { const ev = await shot(p, ID(106), 'ket-qua'); rec(ID(106), 'BLOCKED', 'blockedCause=SPEC · Q-HKG-60 · không mở được Sửa vì chưa thấy dòng sau khi lưu — xem toast ở lần lưu', ev); return; }
      await X.rows(p, n).first().getByRole('button', { name: 'Sửa' }).click(); await p.waitForTimeout(1500);
      const lu = (await p.locator('#unit').inputValue()).length; const lp = (await p.locator('#position').inputValue()).length;
      const b0 = await broken(p); const ev = await shot(p, ID(106), 'ket-qua'); const bad = floorFail(b0);
      rec(ID(106), bad ? 'FAIL' : 'BLOCKED', bad || `blockedCause=SPEC · Q-HKG-60 · mở lại Đơn vị=${lu} · Chức vụ=${lp}`, ev);
    });
    observe(118, async () => {
      if (!fs.existsSync(JPG)) { rec(ID(118), 'BLOCKED', 'blockedCause=DATA · thiếu fixture JPG để gắn EXIF', null); return; }
      const dest = path.join(X.OUT, 'evidence', ID(118), 'exif-orientation6.jpg');
      jpegOrientation6(JPG, dest);
      const n = NM(118);
      await X.open(p, 'guests'); await X.addNew(p); await p.locator('#fullName').fill(n);
      const w = L.toastWatch(p);
      await p.locator('.ant-modal input[type=file]').first().setInputFiles(dest);
      const toast = await w; await p.waitForTimeout(1500);
      const box = await p.locator('.ant-modal img').first().evaluate((e) => ({ nw: e.naturalWidth, nh: e.naturalHeight, w: Math.round(e.getBoundingClientRect().width), h: Math.round(e.getBoundingClientRect().height) })).catch(() => null);
      const errs = await errTexts(p);
      const saveToast = await X.save(p).catch(() => '');
      const b0 = await broken(p); const ev = await shot(p, ID(118), 'ket-qua'); const bad = floorFail(b0);
      rec(ID(118), bad ? 'FAIL' : 'BLOCKED', bad || `blockedCause=SPEC · Q-HKG-61 · toast tải="${toast}" · lưu="${saveToast}" · lỗi=${JSON.stringify(errs)} · ảnh=${JSON.stringify(box)} (Orientation=6 gắn trước SOI)`, ev);
    });
    observe(120, async (bag) => {
      const n = NM(120);
      const one = async (how) => {
        await X.open(p, 'guests'); await X.addNew(p); await p.locator('#fullName').fill(n);
        if (how === 'esc') await p.keyboard.press('Escape');
        else await p.locator('.ant-modal-wrap').click({ position: { x: 8, y: 8 }, force: true });
        await p.waitForTimeout(700);
        const ask = await p.locator('.ant-modal-confirm, .ant-popconfirm').count();
        const open = await p.locator('.ant-modal:visible').count();
        if (open) await p.keyboard.press('Escape');
        return { ask, open };
      };
      const esc = await one('esc'); const mask = await one('mask');
      await X.open(p, 'guests'); await X.search(p, 'guests', n); const c = await X.rows(p, n).count();
      if (c) bag.push(n);
      const b0 = await broken(p); const ev = await shot(p, ID(120), 'ket-qua'); const bad = floorFail(b0);
      if (c > 0) rec(ID(120), 'FAIL', `đã tạo ${c} bản ghi khi Esc/bấm nền · Esc modal còn=${esc.open} hỏi=${esc.ask} · nền modal còn=${mask.open} hỏi=${mask.ask}`, ev);
      else rec(ID(120), bad ? 'FAIL' : 'BLOCKED', bad || `blockedCause=SPEC · Q-HKG-68 · không tạo bản ghi · Esc đóng hẳn=${esc.open === 0} hộp hỏi=${esc.ask} · bấm nền đóng hẳn=${mask.open === 0} hộp hỏi=${mask.ask}`, ev);
    });

    // Kim dọn cố định cho case tạo dữ liệu (bag của observe nhận thêm lúc chạy).
    queue.find((q) => q.n === 28).clean = [NM(28)];
    queue.find((q) => q.n === 32).clean = [NM(32)];
    queue.find((q) => q.n === 53).clean = [NM(53)];
    queue.find((q) => q.n === 56).clean = [NM(56)];
    queue.find((q) => q.n === 72).clean = [NM(72)];
    queue.find((q) => q.n === 117).clean = [NM(117)];
    queue.find((q) => q.n === 34).clean = [NM(34)];
    queue.find((q) => q.n === 89).clean = [NM(89)];
    queue.find((q) => q.n === 106).clean = [NM(106)];
    queue.find((q) => q.n === 118).clean = [NM(118)];
    for (const n of [12, 13, 26, 31]) { const q = queue.find((x) => x.n === n); if (q) q.grid = true; }

    for (const item of queue) {
      if (X.only.length && !X.only.includes(ID(item.n))) continue;
      if (stopped) {
        const skip = stopped.c === 'ENV' || stopped.c === 'TOOL'
          || (stopped.c === 'SPEC' && item.pending)
          || (stopped.c === 'DATA' && item.grid)
          || (stopped.c !== 'SPEC' && stopped.c !== 'DATA' && stopped.c !== 'ENV' && stopped.c !== 'TOOL');
        if (skip) { rec(ID(item.n), 'NOT-RUN', `ngắt mạch blockedCause=${stopped.c} (${stopped.n}/${stopped.t})`, null); continue; }
      }
      await run(item.n, item.fn, item.clean);
      const done = X.R.filter((r) => r.status !== 'NOT-RUN');
      if (!done.find((r) => r.id === ID(item.n))) rec(ID(item.n), 'BLOCKED', 'blockedCause=TOOL · case không ghi kết quả', null);
      if (done.length && done.length % 10 === 0) {
        const causes = {};
        for (const r of X.R.filter((x) => x.status === 'BLOCKED')) {
          const m = /blockedCause=([A-Z]+)/.exec(r.actual || '');
          const c = m ? m[1] : 'TOOL'; causes[c] = (causes[c] || 0) + 1;
        }
        const hit = Object.entries(causes).find(([, n]) => n / done.length > 0.30);
        if (hit) {
          stopped = { c: hit[0], n: hit[1], t: done.length };
          fs.writeFileSync(path.join(X.OUT, 'CIRCUIT-BREAK.md'), `# Ngắt mạch\n\n- Nguyên nhân: ${hit[0]} chiếm ${hit[1]}/${done.length}\n- Case còn lại không phụ thuộc nguyên nhân này vẫn chạy.\n`);
          console.log('[Casey] Ngắt mạch', hit[0], hit[1], '/', done.length);
        }
      }
    }

    for (let i = 1; i < X.R.length; i++) {
      const a = X.R[i].actual || ''; const b0 = X.R[i - 1].actual || '';
      if (a && a === b0) hygiene = `INVALIDATED — trùng byte ${X.R[i - 1].id} và ${X.R[i].id}`;
      if (L.isBadSample(a)) hygiene = `INVALIDATED — chuỗi mẫu ở ${X.R[i].id}`;
    }
  } finally {
    if (X.P) {
      try { finalLeft = await sweepRun(X.P); } catch (e) { finalLeft = `CLEANUP_FAILED ${e.message.split('\n')[0]}`; }
      await shot(X.P, 'CLEANUP', 'con-lai').catch(() => {});
    }
    const results = X.R;
    const count = (s) => results.filter((r) => r.status === s).length;
    const lines = [];
    if (String(hygiene).startsWith('INVALIDATED')) lines.push('> CẢNH BÁO: lượt này INVALIDATED. Không trích số PASS/FAIL sang báo cáo khác.', '');
    lines.push(
      '# Báo cáo kiểm thử — HKG Khách mời (wave 1 · P3)',
      '',
      '## Dấu vân tay môi trường',
      `- URL đã bắn vào: ${L.BASE}`,
      `- Commit / phiên bản: ${commit} · bundle: ${bundle}`,
      `- Tài khoản: admin_A`,
      `- Thời điểm: ${t0} → ${new Date().toISOString()}`,
      `- Run ID: ${L.RUN_ID} | Môi trường: stag`,
      '- Tiến độ: 29 case trong runner (HKG_KM_129 và HKG_KM_130 không đưa vào hàng chạy)',
      `- Cổng dụng cụ đo: ĐẠT — self-test ${gate.mi} · toast ${gate.toast}`,
      `- Vệ sinh dữ liệu: ${hygiene}`,
      '- Phân tầng đã dùng: T2 (Playwright)',
      '- Lane đã chạy: ui · security không chạy (không được gọi trong lượt này)',
      '',
      '## Giới hạn của phép đo này',
      '- Chỉ các case HKG_KM còn thiếu kết quả. HKG_KM_129 và HKG_KM_130 không chạy.',
      '- Không bấm «Bắt đầu phiên». Không đổi vai trò — chỉ admin_A.',
      '- Case ghi «không chấm Pass/Fail» cho tới khi câu hỏi được trả lời → BLOCKED, có chép hành vi. Sàn không 5xx / không trắng trang vẫn chấm FAIL nếu vỡ.',
      '',
    );
    if (!String(hygiene).startsWith('INVALIDATED')) {
      lines.push(`- PASS ${count('PASS')} · FAIL ${count('FAIL')} · BLOCKED ${count('BLOCKED')} · NOT-RUN ${count('NOT-RUN') + SKIP.length}`, '');
    }
    const sec = (st, title) => {
      const rows = results.filter((r) => r.status === st);
      lines.push(`## ${title}`);
      if (!rows.length) lines.push('(không có)', '');
      for (const r of rows) lines.push(`### ${r.id}`, `- ${r.actual}`, r.evidence ? `- Bằng chứng: ${r.evidence}` : '- Bằng chứng: không chụp được', '');
    };
    if (!String(hygiene).startsWith('INVALIDATED')) {
      sec('FAIL', 'FAIL'); sec('BLOCKED', 'BLOCKED'); sec('PASS', 'PASS');
      lines.push('## NOT-RUN');
      for (const r of results.filter((x) => x.status === 'NOT-RUN')) lines.push(`- ${r.id}: ${r.actual}`);
      for (const [id, why] of SKIP) lines.push(`- ${id}: ${why}`);
      lines.push('');
    } else sec('INVALIDATED', 'INVALIDATED');
    const leftKeys = Object.keys(left);
    lines.push(
      '## Dọn dẹp',
      `- Dọn theo case (còn sót sau sweep từng case): ${leftKeys.length ? leftKeys.map((k) => `${k}=${left[k]}`).join(', ') : '0'}`,
      `- Quét cuối trên màn Khách mời, chỉ bản ghi tên chứa QA-AUTOTEST và RUN_ID ${L.RUN_ID} (kèm họ tên toàn số ${L.RUN_ID}055): còn ${finalLeft}`,
      `- Fixture giữ lại: 0`,
      '',
      '## Bài học UI / TC đề xuất',
    );
    if (!lessons.length) lines.push('| # | Quan sát trên UI | Case/ID đề xuất | Đã ghi vào CASE-LIST? |', '|---|---|---|---|', '| — | Không thấy control mới ngoài bộ case đang chạy | — | chưa (lượt này chỉ được sửa runner) |', '');
    else lessons.forEach((s, i) => lines.push(`| L${i + 1} | ${s} | đề xuất bổ sung sau | chưa |`));
    lines.push('', '## Câu hỏi đang chặn việc chấm', '- Q-HKG-60 · Q-HKG-61 · Q-HKG-68 · Q-HKG-75 · Q-HKG-76 · Q-HKG-77 — đã có trong case, không mở số mới.');
    fs.writeFileSync(path.join(X.OUT, 'BATCH-REPORT.md'), lines.join('\n'));
    fs.writeFileSync(path.join(X.OUT, 'QUESTIONS.md'), [
      '### Q-HKG-60 — họ tên toàn số, email `+` / độ dài phần tên, độ dài Đơn vị',
      '- Phát sinh ở: HKG_KM_55, HKG_KM_89, HKG_KM_106',
      '- Vấn đề: case yêu cầu không chấm Pass/Fail khi câu hỏi còn mở',
      '- Cần ai trả lời: BA',
      '',
      '### Q-HKG-61 — EXIF ảnh đại diện',
      '- Phát sinh ở: HKG_KM_118',
      '- Cần ai trả lời: BA',
      '',
      '### Q-HKG-68 — đóng panel lọc / Esc modal',
      '- Phát sinh ở: HKG_KM_42, HKG_KM_120',
      '- Cần ai trả lời: BA',
      '',
      '### Q-HKG-75 — phạm vi ô «Tất cả» và giữ check khi đổi trang',
      '- Phát sinh ở: HKG_KM_15, HKG_KM_16',
      '- Cần ai trả lời: BA',
      '',
      '### Q-HKG-76 — tìm không phân biệt hoa thường',
      '- Phát sinh ở: HKG_KM_34',
      '- Cần ai trả lời: BA',
      '',
      '### Q-HKG-77 — độ dài tối đa ô tìm',
      '- Phát sinh ở: HKG_KM_33',
      '- Cần ai trả lời: BA',
      '',
    ].join('\n'));
    X.finish({ cleanupLeft: left, finalLeft, hygiene, bundle, commit, skipped: SKIP });
    console.log('DỌN CUỐI còn', finalLeft);
    await b.close().catch(() => {});
  }
})().catch((e) => { console.error(e); process.exit(1); });
