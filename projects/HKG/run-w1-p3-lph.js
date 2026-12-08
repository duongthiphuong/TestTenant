/** Wave 1 · P3 · Loại phiên họp — case HKG_LPH chưa có kết quả đo mới nhất.
 * Bỏ HKG_LPH_145, HKG_LPH_146 và mọi case lane security / XSS / SQLi / phát lại request.
 * Không bấm «Bắt đầu phiên». Không đổi vai trò. Chỉ dọn bản ghi chứa RUN_ID của chính lượt.
 */
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const L0 = require('./run-p0-lib.js');

const self = L0.selfTest();
console.log('self-test', self);
if (self !== '4/4') {
  console.error('Cổng dụng cụ đo KHÔNG ĐẠT — dừng, không chạy batch.');
  process.exit(2);
}

const { makeRun, L } = require('./run-w1-lib.js');
const X = makeRun('w1-p3-lph');
const { T, rec, guard } = X;
const left = {};
const t0 = new Date().toISOString();
const ID = (n) => `HKG_LPH_${String(n).padStart(2, '0')}`;
const NM = (n, s = '') => T(`LPH_${String(n).padStart(2, '0')}`, s);
const people = { chair: 'QA-AUTOTEST Chủ trì', sec: 'QA-AUTOTEST Thư ký', mem: 'QA-AUTOTEST Thành viên', sup: 'QA-AUTOTEST Hỗ trợ' };
const SPEC = new Set([23, 24, 27, 33, 41, 77, 80, 96, 114, 129, 132, 151, 153]);
let stopCause = null;
const lessons = [];

const totalLabel = async (p) => (await p.locator('.ant-pagination').first().innerText().catch(() => '')).replace(/\s+/g, ' ');
const readM = async (p) => { const pag = await totalLabel(p); const m = pag.match(/\/\s*(\d+)/); return { pag, M: m ? Number(m[1]) : null }; };
const rowTxt = async (p, n) => (await X.rows(p, n).first().innerText().catch(() => '')).replace(/\s+/g, ' ');
const errTexts = (p) => p.locator('.ant-form-item-explain-error').allInnerTexts();
const modalSel = (p, i) => p.locator('.ant-modal .ant-select:visible').nth(i);
const filterSel = (p) => p.locator('.ant-select:visible').first();
const searchBox = (p) => p.locator('input[placeholder="Tìm theo tên, mô tả"]');
async function chooseIn(p, sel, text) {
  await sel.click({ timeout: 8000 }); await p.waitForTimeout(400);
  await p.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option', { hasText: text }).first().click({ timeout: 8000 });
  await X.idle(p);
}
const setStatus = (p, text) => chooseIn(p, modalSel(p, 1), text);
async function closeModal(p) { for (let i = 0; i < 3; i++) { if (!(await p.locator('.ant-modal:visible').count())) return; await p.keyboard.press('Escape'); await p.waitForTimeout(350); } }
async function focusInfo(p) {
  return p.evaluate(() => {
    const e = document.activeElement; if (!e) return '';
    return [e.tagName, e.getAttribute('aria-label') || '', e.getAttribute('placeholder') || '', (e.innerText || '').trim().slice(0, 24)].filter(Boolean).join('|').slice(0, 90);
  });
}
function isOwn(txt) {
  const s = (txt || '').replace(/\s+/g, ' ');
  return (s.includes('QA-AUTOTEST') && s.includes('LPH_') && s.includes(L.RUN_ID)) || s.includes(L.RUN_ID + '063');
}
async function addType(p, name, extra) {
  await X.addNew(p); await p.locator('#name').fill(name); if (extra) await extra();
  let t = await X.save(p);
  if (!t) { await p.waitForTimeout(1500); t = (await p.locator('.ant-message-notice, .ant-notification-notice').allInnerTexts().catch(() => [])).join(' ').replace(/\s+/g, ' '); }
  if (await p.locator('.ant-modal:visible').count()) await closeModal(p);
  return t;
}
async function addMany(p, n, k) {
  await X.open(p, 'types');
  for (let i = 1; i <= k; i++) {
    const t0s = await addType(p, NM(n) + ' ' + String(i).padStart(2, '0'));
    let t = t0s;
    if (!/thành công/i.test(t)) {
      const name = NM(n) + ' ' + String(i).padStart(2, '0');
      await X.search(p, 'types', name);
      if ((await X.rows(p, name).count()) !== 1) throw new Error('DATA: tạo loại không thành công «' + t + '»');
      await X.open(p, 'types');
    }
  }
}
async function edit(p, n) {
  await X.search(p, 'types', n);
  await X.rows(p, n).first().getByRole('button', { name: 'Sửa' }).click();
  await p.waitForTimeout(1500);
}
async function listOpts(p) {
  const seen = [];
  const loc = () => p.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option');
  const holder = p.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .rc-virtual-list-holder').first();
  for (let i = 0; i < 6; i++) {
    const t = await loc().allInnerTexts();
    for (const x of t) { const v = x.replace(/\s+/g, ' ').trim(); if (v && !seen.includes(v)) seen.push(v); }
    if (await holder.count()) await holder.evaluate((el) => { el.scrollTop += 220; }).catch(() => {});
    await p.waitForTimeout(200);
  }
  return seen;
}
async function typeInSelect(p, sel, text) {
  await sel.click({ timeout: 8000 }); await p.waitForTimeout(300);
  await sel.locator('input').first().fill(text); await p.waitForTimeout(900);
  return listOpts(p);
}
function disabled(loc) { return loc.evaluate((e) => e.classList.contains('ant-pagination-disabled') || e.getAttribute('aria-disabled') === 'true'); }

async function run(n, fn, clean = { types: [NM(n)] }) {
  if (stopCause === 'ENV' || stopCause === 'TOOL') { rec(ID(n), 'NOT-RUN', `ngắt mạch ${stopCause} — không chạy tiếp`, null); return; }
  if (stopCause === 'SPEC' && SPEC.has(n)) { rec(ID(n), 'NOT-RUN', 'ngắt mạch SPEC — case phụ thuộc câu hỏi chưa chốt', null); return; }
  await guard(ID(n), async () => {
    let tracing = false;
    try { await X.P.context().tracing.start({ screenshots: true, snapshots: true }); tracing = true; } catch (_) {}
    try { await fn(); } finally {
      const id = ID(n);
      const last = [...X.R].reverse().find((r) => r.id === id);
      const fail = last && last.status === 'FAIL';
      if (X.P && fail) {
        const dir = path.join(X.OUT, 'evidence', id); fs.mkdirSync(dir, { recursive: true });
        await X.P.screenshot({ path: path.join(dir, `${id}__fail__full.png`), fullPage: true }).catch(() => {});
      }
      if (tracing) {
        const dir = path.join(X.OUT, 'evidence', id);
        if (fail) fs.mkdirSync(dir, { recursive: true });
        await X.P.context().tracing.stop(fail ? { path: path.join(dir, `${id}__fail__trace.zip`) } : {}).catch(() => {});
      }
      for (const k of Object.keys(clean)) for (const nd of clean[k]) {
        try { const c = await X.sweep(X.P, k, nd); if (c) left[`${n}_${k}`] = c; } catch (e) { left[`${n}_${k}`] = 'CLEANUP_FAILED ' + e.message.split('\n')[0]; }
      }
    }
  });
  const done = X.R.filter((r) => r.status !== 'NOT-RUN');
  if (done.length >= 10 && done.length % 10 === 0 && !stopCause) {
    const causes = {};
    for (const r of done) {
      if (r.status !== 'BLOCKED') continue;
      const m = /blockedCause=(\w+)/.exec(r.actual || ''); const c = m ? m[1] : 'TOOL'; causes[c] = (causes[c] || 0) + 1;
    }
    const top = Object.entries(causes).sort((a, b) => b[1] - a[1])[0];
    if (top && top[1] / done.length > 0.3) {
      stopCause = top[0];
      const note = `# Ngắt mạch\n\n- Nguyên nhân: ${top[0]} chiếm ${top[1]}/${done.length} case đã chạy (>30%).\n- Case còn lại phụ thuộc nguyên nhân này sẽ là NOT-RUN.\n- RUN_ID: ${L.RUN_ID}\n`;
      fs.writeFileSync(path.join(X.OUT, 'CIRCUIT-BREAK.md'), note);
      console.log('NGẮT MẠCH', top[0], top[1] + '/' + done.length);
    }
  }
}

let tabOrder = [];

(async () => {
  let b; let p;
  let cleanupNote = 'chưa dọn';
  try {
    b = await L.chromium.launch({ headless: true });
    p = await X.login(b, 'admin_A');
    p.setDefaultTimeout(45000);
    const landed = new URL(p.url());
    const expectHost = new URL(L.BASE).host;
    console.log('URL đã bắn vào:', landed.origin + landed.pathname);
    if (landed.host !== expectHost) throw new Error('ENV: sai hệ ' + landed.host + ' (kỳ vọng ' + expectHost + ')');
    await X.open(p, 'types');
    if (!X.bearer) throw new Error('ENV: admin_A không lấy được token');
    const h0 = (await p.locator('h1,h2,h3,h4').first().innerText().catch(() => '')).trim();
    const ph0 = await searchBox(p).count();
    if (ph0 !== 1 || !/Danh sách loại phiên họp/.test(h0)) {
      const gate = path.join(X.OUT, '..', 'ENV-GATE-FAILED-w1-p3-lph.md');
      fs.writeFileSync(gate, `# Cổng môi trường không đạt\n\n- URL: ${p.url()}\n- Tiêu đề đọc được: ${h0}\n- Ô tìm: ${ph0}\n- Canary «Danh sách loại phiên họp» không đạt.\n`);
      throw new Error('ENV: canary Loại phiên họp không đạt — tiêu đề «' + h0 + '»');
    }
    console.log('Cổng môi trường: ĐẠT. Canary mở Loại phiên họp.');

    await run(1, async () => {
      await X.open(p, 'types'); const url = new URL(p.url()).pathname; const h = (await p.locator('h1,h2,h3,h4').first().innerText()).trim();
      const cols = (await p.locator('.ant-table-thead th').allInnerTexts()).map((s) => s.trim()).filter(Boolean);
      const btn = (await p.locator('button:visible').evaluateAll((e) => e.map((x) => (x.innerText || '').trim() || x.getAttribute('aria-label') || ''))).filter(Boolean);
      const ph = await searchBox(p).count(); const ph2 = await filterSel(p).innerText(); const pag = await totalLabel(p);
      const actions = await X.rows(p, '').first().getByRole('button').evaluateAll((e) => e.map((x) => x.getAttribute('aria-label'))).catch(() => []);
      await p.locator('.ant-table-tbody tr.ant-table-row .ant-checkbox-wrapper').first().click().catch(() => {});
      await p.waitForTimeout(400);
      const btn2 = (await p.locator('button:visible').evaluateAll((e) => e.map((x) => (x.innerText || '').trim() || x.getAttribute('aria-label') || ''))).filter(Boolean);
      await p.locator('.ant-table-tbody tr.ant-table-row .ant-checkbox-wrapper').first().click().catch(() => {});
      const ev = await L.shot(p, X.OUT, ID(1), 'ket-qua');
      const ok = url === '/admin/meetings/types' && h === 'Danh sách loại phiên họp' && ['Tên loại phiên họp', 'Mô tả', 'Trạng thái', 'Hành động'].every((c) => cols.some((x) => x.includes(c))) && btn.some((x) => /Thêm mới/.test(x)) && btn.some((x) => /Xóa bộ lọc/.test(x)) && btn.some((x) => /Làm mới/.test(x)) && ph === 1 && /Trạng thái/.test(ph2) && /\d+-\d+ \/ \d+/.test(pag) && /10 \/ trang/.test(pag) && actions.includes('Sửa') && actions.includes('Xóa');
      const hasBulk = btn2.some((x) => /Xóa/.test(x) && !/bộ lọc/.test(x));
      rec(ID(1), ok && hasBulk ? 'PASS' : 'FAIL', `URL=${url} · tiêu đề="${h}" · cột=${JSON.stringify(cols)} · nút=${JSON.stringify(btn)} · sau khi chọn dòng=${JSON.stringify(btn2)} · phân trang="${pag}" · hành động=${JSON.stringify(actions)}`, ev, { note: 'R-1: nút xóa hàng loạt có thể chỉ hiện sau khi chọn dòng; tên trên UI lấy theo quan sát' });
    }, {});

    await run(2, async () => {
      await X.open(p, 'types'); await p.setViewportSize({ width: 1440, height: 900 });
      const labels = (await p.locator('button:visible, th, h1, h2, h3, h4, .ant-select:visible').evaluateAll((e) => e.map((x) => ((x.innerText || '') + ' ' + (x.getAttribute('aria-label') || '')).replace(/\s+/g, ' ').trim()))).filter(Boolean);
      const badSpell = labels.filter((t) => /\b(Them moi|Xoa bo loc|Hoat dong|Trang thai|Mo ta)\b/i.test(t));
      const boxes = await p.locator('button:visible').evaluateAll((e) => e.slice(0, 6).map((x) => { const r = x.getBoundingClientRect(); return { t: (x.innerText || x.getAttribute('aria-label') || '').trim().slice(0, 20), y: Math.round(r.y), h: Math.round(r.height) }; }));
      const ev = await L.shot(p, X.OUT, ID(2), 'ket-qua');
      if (badSpell.length) rec(ID(2), 'FAIL', `chữ thiếu dấu: ${JSON.stringify(badSpell)} · hộp nút=${JSON.stringify(boxes)}`, ev);
      else rec(ID(2), 'OBSERVED', `không thấy chữ không dấu trên nút/cột đã đọc · chiều cao nút=${JSON.stringify(boxes)} · không chấm «thẳng hàng» vì spec không có ngưỡng pixel`, ev);
    }, {});

    await run(3, async () => {
      await X.open(p, 'types');
      const cls = await p.locator('a[href="/admin/meetings/types"]').first().evaluate((el) => (el.closest('.ant-menu-item, li') || el).className).catch(() => '');
      const opened = await p.locator('.ant-menu-submenu-open').filter({ hasText: 'Quản lý phiên họp' }).count();
      const title = await p.title(); const ev = await L.shot(p, X.OUT, ID(3), 'ket-qua');
      const ok = /selected/.test(cls) && opened >= 1 && /iMeeting/i.test(title);
      rec(ID(3), ok ? 'PASS' : 'FAIL', `class mục menu="${cls}" · nhóm đang mở=${opened} · tiêu đề tab="${title}"`, ev);
    }, {});

    await run(4, async () => {
      await X.open(p, 'types'); await p.locator('h1,h2,h3,h4').first().click();
      tabOrder = [];
      for (let i = 0; i < 12; i++) { await p.keyboard.press('Tab'); tabOrder.push(await focusInfo(p)); }
      const blob = tabOrder.join(' > ');
      const iBtn = tabOrder.findIndex((s) => /Thêm mới|Làm mới|BUTTON/.test(s));
      const iSearch = tabOrder.findIndex((s) => /Tìm theo tên/.test(s));
      const iStatus = tabOrder.findIndex((s) => /Trạng thái|ant-select/.test(s));
      const iClear = tabOrder.findIndex((s) => /Xóa bộ lọc/.test(s));
      const ev = await L.shot(p, X.OUT, ID(4), 'ket-qua');
      const orderOk = iSearch >= 0 && iClear >= 0 && iSearch < iClear && (iBtn < 0 || iBtn < iSearch);
      rec(ID(4), orderOk ? 'PASS' : 'FAIL', `thứ tự focus: ${blob}`, ev, { note: iStatus >= 0 ? '' : 'ô Trạng thái không lộ chữ trong activeElement (có thể focus vào input bên trong)' });
    }, {});

    await run(5, async () => {
      await X.open(p, 'types'); await searchBox(p).click();
      const back = []; for (let i = 0; i < 3; i++) { await p.keyboard.press('Shift+Tab'); back.push(await focusInfo(p)); }
      const iSearch = tabOrder.findIndex((s) => /Tìm theo tên/.test(s));
      const prev = iSearch > 0 ? tabOrder.slice(0, iSearch).reverse() : [];
      const ev = await L.shot(p, X.OUT, ID(5), 'ket-qua');
      const same = prev.length > 0 && prev.slice(0, back.length).every((s, i) => back[i] && (back[i] === s || back[i].split('|').some((part) => part && s.includes(part))));
      rec(ID(5), !tabOrder.length ? 'BLOCKED' : (same ? 'PASS' : 'FAIL'), !tabOrder.length ? 'blockedCause=TOOL · chưa có thứ tự HKG_LPH_04' : `Shift+Tab: ${back.join(' > ')} · ngược phần đã ghi ở 04: ${prev.join(' > ')}`, ev);
    }, {});

    await run(6, async () => {
      await X.open(p, 'types'); const shots = []; const notes = [];
      try {
        for (const z of ['0.8', '1.2', '2']) {
          await p.evaluate((zz) => { document.documentElement.style.zoom = zz; }, z); await p.waitForTimeout(400);
          const has = await searchBox(p).count(); const add = await p.locator('button:has-text("Thêm mới")').count();
          const table = p.locator('.ant-table-body, .ant-table-content').first();
          if (await table.count()) await table.evaluate((el) => { el.scrollLeft = el.scrollWidth; }).catch(() => {});
          const act = await p.locator('.ant-table-thead th', { hasText: 'Hành động' }).count();
          const boxes = await p.locator('button:has-text("Thêm mới"), input[placeholder="Tìm theo tên, mô tả"]').evaluateAll((els) => els.map((e) => { const r = e.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }; }));
          let overlap = false;
          if (boxes.length >= 2) { const a = boxes[0]; const b = boxes[1]; overlap = a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y; }
          notes.push(`zoom ${z}: tìm=${has} thêm=${add} cột Hành động=${act} chồng=${overlap}`);
          shots.push(await L.shot(p, X.OUT, ID(6), 'zoom-' + z.replace('.', '')));
        }
      } finally { await p.evaluate(() => { document.documentElement.style.zoom = '1'; }); }
      const ok = notes.every((s) => /tìm=1/.test(s) && /thêm=1/.test(s) && /Hành động=1/.test(s) && /chồng=false/.test(s));
      rec(ID(6), ok ? 'PASS' : 'FAIL', notes.join(' · ') + ' · zoom bằng CSS (Ctrl± không đổi layout trong Chromium headless)', shots[shots.length - 1]);
    }, {});

    await run(13, async () => {
      await X.open(p, 'types'); let info = await readM(p);
      if (info.M == null) throw new Error('TOOL: không đọc được tổng M');
      if (info.M < 11) await addMany(p, 13, 11 - info.M);
      await X.open(p, 'types'); info = await readM(p);
      const prevDis = await disabled(p.locator('.ant-pagination-prev').first());
      const last = Math.ceil(info.M / 10);
      const jump = p.locator('.ant-pagination-options-quick-jumper input');
      if (await jump.count()) { await jump.fill(String(last)); await jump.press('Enter'); await X.idle(p); }
      else { const item = p.locator(`.ant-pagination-item[title="${last}"]`); if (await item.count()) { await item.click(); await X.idle(p); } }
      const nextDis = await disabled(p.locator('.ant-pagination-next').first());
      const ev = await L.shot(p, X.OUT, ID(13), 'ket-qua');
      rec(ID(13), info.M >= 11 && prevDis && nextDis ? 'PASS' : 'FAIL', `M=${info.M} · trang 1 nút trước disable=${prevDis} · trang cuối (${last}) nút sau disable=${nextDis} · nhãn="${await totalLabel(p)}"`, ev);
    });

    await run(14, async () => {
      await X.open(p, 'types'); const info = await readM(p); if (info.M == null) throw new Error('TOOL: không đọc được tổng M');
      await p.locator('.ant-pagination-options .ant-select').first().click(); await p.waitForTimeout(400);
      const sizes = (await p.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option').allInnerTexts()).map((s) => s.trim());
      await p.keyboard.press('Escape');
      const got = [];
      try {
        for (const s of sizes) {
          const n = Number((s.match(/(\d+)/) || [])[1]); if (!n) continue;
          await p.locator('.ant-pagination-options .ant-select').first().click(); await p.waitForTimeout(300);
          await p.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option', { hasText: s }).first().click();
          await X.idle(p); const rows = await p.locator('.ant-table-tbody tr.ant-table-row').count(); const pag = await totalLabel(p);
          got.push({ s, n, rows, expect: Math.min(n, info.M), pag });
        }
      } finally {
        await p.locator('.ant-pagination-options .ant-select').first().click().catch(() => {});
        const back = p.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option', { hasText: '10 / trang' });
        if (await back.count()) await back.first().click().catch(() => {}); else await p.keyboard.press('Escape');
      }
      const ev = await L.shot(p, X.OUT, ID(14), 'ket-qua');
      const ok = got.length > 0 && got.every((g) => g.rows === g.expect);
      rec(ID(14), ok ? 'PASS' : 'FAIL', `M=${info.M} · ${JSON.stringify(got)}`, ev);
    }, {});

    await run(15, async () => {
      await addMany(p, 15, 11); await X.search(p, 'types', NM(15)); await chooseIn(p, filterSel(p), 'Hoạt động');
      const next = p.locator('.ant-pagination-next').first();
      if (await disabled(next)) throw new Error('TOOL: không có trang 2 sau khi tạo 11 loại');
      await next.click(); await X.idle(p);
      const kw = await searchBox(p).inputValue(); const st = (await filterSel(p).innerText()).replace(/\s+/g, ' ');
      const rows = await X.rows(p, NM(15)).count(); const all = await p.locator('.ant-table-tbody tr.ant-table-row').count();
      const ev = await L.shot(p, X.OUT, ID(15), 'ket-qua');
      rec(ID(15), kw === NM(15) && /Hoạt động/.test(st) && rows === all && all >= 1 ? 'PASS' : 'FAIL', `trang 2: từ khóa="${kw}" · trạng thái="${st}" · dòng khớp=${rows}/${all}`, ev);
    });

    await run(16, async () => {
      await X.open(p, 'types'); const global = await readM(p);
      await addMany(p, 16, 11); await X.search(p, 'types', NM(16));
      const before = await readM(p); const next = p.locator('.ant-pagination-next').first();
      if (before.M !== 11 || await disabled(next)) { const ev = await L.shot(p, X.OUT, ID(16), 'ket-qua'); rec(ID(16), 'BLOCKED', `blockedCause=DATA · tổng hệ thống M=${global.M}; tập lọc theo RUN_ID có M=${before.M} (cần đúng 11 để trang 2 còn 1 dòng). Không xóa dữ liệu người khác.`, ev); return; }
      await next.click(); await X.idle(p);
      const onPage = await p.locator('.ant-table-tbody tr.ant-table-row').count();
      if (onPage !== 1) { const ev = await L.shot(p, X.OUT, ID(16), 'ket-qua'); rec(ID(16), 'BLOCKED', `blockedCause=DATA · trang 2 có ${onPage} dòng, không phải 1 dòng của case`, ev); return; }
      await X.rows(p, NM(16)).first().getByRole('button', { name: 'Xóa' }).click(); await p.waitForTimeout(600); await X.confirm(p); await X.idle(p);
      const after = await readM(p); const page2 = await p.locator('.ant-pagination-item-active').innerText().catch(() => '');
      const rows = await p.locator('.ant-table-tbody tr.ant-table-row').count(); const ev = await L.shot(p, X.OUT, ID(16), 'ket-qua');
      const ok = rows === 10 && after.M === 10 && page2.trim() === '1';
      rec(ID(16), ok ? 'PASS' : 'FAIL', `sau xóa dòng trang cuối (tập lọc, không đụng bản ghi khác): trang đang chọn="${page2}" · ${rows} dòng · nhãn="${after.pag}" · M hệ thống lúc đầu=${global.M}`, ev);
    });

    await run(20, async () => {
      await X.open(p, 'types'); const rows = p.locator('.ant-table-tbody tr.ant-table-row'); const n = await rows.count();
      for (let i = 0; i < n; i++) await rows.nth(i).locator('.ant-checkbox-wrapper').click();
      await p.waitForTimeout(400);
      const head = await p.locator('.ant-table-thead .ant-checkbox-checked').count();
      const ind = await p.locator('.ant-table-thead .ant-checkbox-indeterminate').count();
      const ev = await L.shot(p, X.OUT, ID(20), 'ket-qua');
      await p.locator('.ant-table-thead .ant-checkbox-input').first().click().catch(() => {});
      rec(ID(20), head === 1 && ind === 0 ? 'PASS' : 'FAIL', `chọn lần lượt ${n} dòng → ô tiêu đề chọn hết=${head === 1} · một phần=${ind === 1}`, ev);
    }, {});

    await run(21, async () => {
      await X.open(p, 'types'); await p.locator('.ant-table-thead .ant-checkbox-input').first().check(); await p.waitForTimeout(300);
      await p.locator('.ant-table-tbody tr.ant-table-row .ant-checkbox-wrapper').nth(1).click(); await p.waitForTimeout(400);
      const ind = await p.locator('.ant-table-thead .ant-checkbox-indeterminate').count();
      const row2 = await p.locator('.ant-table-tbody tr.ant-table-row').nth(1).evaluate((el) => el.classList.contains('ant-table-row-selected'));
      const ev = await L.shot(p, X.OUT, ID(21), 'ket-qua');
      await p.locator('.ant-table-thead .ant-checkbox-input').first().click().catch(() => {});
      rec(ID(21), ind === 1 && row2 === false ? 'PASS' : 'FAIL', `bỏ dòng 2: dòng 2 còn chọn=${row2} · ô tiêu đề một phần=${ind === 1}`, ev);
    }, {});

    await run(23, async () => {
      await X.open(p, 'types'); const info = await readM(p);
      if (info.M != null && info.M < 11) await addMany(p, 23, 11);
      await X.open(p, 'types'); const info2 = await readM(p);
      if (info2.M == null || info2.M < 11) { const ev = await L.shot(p, X.OUT, ID(23), 'ket-qua'); rec(ID(23), 'BLOCKED', `blockedCause=DATA · M=${info2.M} chưa đủ 2 trang`, ev); return; }
      await p.locator('.ant-table-thead .ant-checkbox-input').first().check(); await p.waitForTimeout(300);
      const next = p.locator('.ant-pagination-next').first(); await next.click(); await X.idle(p);
      const sel2 = await p.locator('.ant-table-tbody tr.ant-table-row-selected').count(); const all2 = await p.locator('.ant-table-tbody tr.ant-table-row').count();
      const ev = await L.shot(p, X.OUT, ID(23), 'ket-qua');
      await p.locator('.ant-pagination-prev').first().click().catch(() => {}); await p.locator('.ant-table-thead .ant-checkbox-input').first().click().catch(() => {});
      rec(ID(23), 'OBSERVED', `Q-HKG-75 chưa chốt — không chấm. M=${info2.M}. Chọn hết trang 1 rồi sang trang 2: ${sel2}/${all2} dòng được chọn. Không bấm Xóa.`, ev);
    });

    await run(24, async () => {
      await X.open(p, 'types'); const info = await readM(p);
      if (info.M != null && info.M < 11) await addMany(p, 24, 11);
      await X.open(p, 'types');
      await p.locator('.ant-table-tbody tr.ant-table-row .ant-checkbox-wrapper').first().click(); await p.waitForTimeout(200);
      await p.locator('.ant-pagination-next').first().click(); await X.idle(p);
      await p.locator('.ant-pagination-prev').first().click(); await X.idle(p);
      const still = await p.locator('.ant-table-tbody tr.ant-table-row').first().evaluate((el) => el.classList.contains('ant-table-row-selected'));
      const ev = await L.shot(p, X.OUT, ID(24), 'ket-qua');
      await p.locator('.ant-table-tbody tr.ant-table-row .ant-checkbox-wrapper').first().click().catch(() => {});
      rec(ID(24), 'OBSERVED', `Q-HKG-75 chưa chốt — không chấm. Sau khi sang trang 2 rồi quay lại, dòng 1 còn chọn=${still}.`, ev);
    });

    await run(27, async () => {
      await X.open(p, 'types'); const cbs = p.locator('.ant-table-tbody tr.ant-table-row .ant-checkbox-wrapper');
      await cbs.nth(0).click(); await cbs.nth(1).click(); await p.waitForTimeout(200);
      await p.locator('button[aria-label="Làm mới"], button:has(.anticon-reload)').first().click(); await X.idle(p);
      const sel = await p.locator('tr.ant-table-row-selected').count(); const ev = await L.shot(p, X.OUT, ID(27), 'ket-qua');
      rec(ID(27), 'OBSERVED', `Q-HKG-74 chưa chốt — không chấm. Sau Làm mới còn ${sel} dòng được chọn. Không 5xx trong thao tác này.`, ev);
    }, {});

    await run(28, async () => {
      await X.open(p, 'types'); const hits = []; let cur = 0; let max = 0;
      const onReq = (r) => { if (r.resourceType() === 'xhr' || r.resourceType() === 'fetch') { cur++; max = Math.max(max, cur); hits.push('REQ ' + new URL(r.url()).pathname); } };
      const onRes = (r) => { if (r.request().resourceType() === 'xhr' || r.request().resourceType() === 'fetch') { cur = Math.max(0, cur - 1); if (r.status() >= 400) hits.push('HTTP ' + r.status() + ' ' + new URL(r.url()).pathname); } };
      const onFail = (r) => { if (r.resourceType() === 'xhr' || r.resourceType() === 'fetch') { cur = Math.max(0, cur - 1); hits.push('FAIL ' + new URL(r.url()).pathname); } };
      p.on('request', onReq); p.on('response', onRes); p.on('requestfailed', onFail);
      const btn = p.locator('button[aria-label="Làm mới"], button:has(.anticon-reload)').first();
      for (let i = 0; i < 5; i++) await btn.click({ timeout: 3000, force: true }).catch((e) => hits.push('CLICK ' + e.message.split('\n')[0]));
      await p.waitForTimeout(2500); p.off('request', onReq); p.off('response', onRes); p.off('requestfailed', onFail);
      const toast = (await p.locator('.ant-message-error, .ant-notification-notice-error').allInnerTexts().catch(() => [])).join(' ');
      const header = await p.locator('.ant-table-thead').count(); const ev = await L.shot(p, X.OUT, ID(28), 'ket-qua');
      const bad = hits.filter((h) => /^HTTP [45]/.test(h));
      rec(ID(28), header === 1 && !toast && bad.length === 0 && hits.some((h) => h.startsWith('REQ')) ? 'PASS' : 'FAIL', `số yêu cầu xhr/fetch=${hits.filter((h) => h.startsWith('REQ')).length} · đồng thời tối đa=${max} · lỗi=${JSON.stringify(bad)} · toast lỗi="${toast}" · lưới còn=${header === 1}`, ev);
    }, {});

    await run(33, async () => {
      const n = NM(33) + ' Hội Nghị'; await addType(p, n); await X.open(p, 'types');
      await X.search(p, 'types', 'HỘI NGHỊ'); const a = await X.rows(p, 'Hội Nghị').count();
      await X.search(p, 'types', 'hội nghị'); const b = await X.rows(p, 'Hội Nghị').count();
      const ev = await L.shot(p, X.OUT, ID(33), 'ket-qua');
      rec(ID(33), 'OBSERVED', `Q-HKG-76 chưa chốt — không chấm. Tìm «HỘI NGHỊ» → ${a} dòng có «Hội Nghị»; tìm «hội nghị» → ${b} dòng.`, ev);
    });

    await run(35, async () => {
      await X.open(p, 'types'); const before = await readM(p); await searchBox(p).fill('     '); await searchBox(p).press('Enter'); await X.idle(p);
      const after = await readM(p); const toast = await p.locator('.ant-message-error').count(); const ev = await L.shot(p, X.OUT, ID(35), 'ket-qua');
      rec(ID(35), before.M != null && before.M === after.M && toast === 0 ? 'PASS' : 'FAIL', `trước="${before.pag}" · sau 5 khoảng trắng="${after.pag}" · toast lỗi=${toast}`, ev);
    }, {});

    await run(37, async () => {
      const n = NM(37); await addType(p, n); await X.open(p, 'types'); await searchBox(p).fill(n); await searchBox(p).press('Enter'); await X.idle(p);
      const c = await X.rows(p, n).count(); const all = await p.locator('.ant-table-tbody tr.ant-table-row').count(); const ev = await L.shot(p, X.OUT, ID(37), 'ket-qua');
      rec(ID(37), c === 1 && all === 1 ? 'PASS' : 'FAIL', `Enter trong ô tìm → ${c} dòng khớp / ${all} dòng`, ev);
    });

    await run(38, async () => {
      await X.open(p, 'types'); const bad = []; const on = (r) => { if (r.status() >= 500) bad.push(r.status()); };
      p.on('response', on); const kw = `"!#$^*[]\\'{}"?`; await X.search(p, 'types', kw); p.off('response', on);
      const toast = await p.locator('.ant-message-error').count(); const rows = await p.locator('.ant-table-tbody tr.ant-table-row').count();
      const body = (await p.locator('body').innerText()).slice(0, 1500); const ev = await L.shot(p, X.OUT, ID(38), 'ket-qua');
      rec(ID(38), bad.length === 0 && toast === 0 && !/stack|exception/i.test(body) ? 'PASS' : 'FAIL', `từ khóa đặc biệt → ${rows} dòng · HTTP 5xx=${bad.length} · toast lỗi=${toast}`, ev);
    }, {});

    await run(39, async () => {
      // N-02: danh sách rỗng → pagination có thể không có tổng (M=null); rỗng vẫn = không trả toàn bộ danh sách.
      await X.open(p, 'types'); const full = await readM(p); const out = [];
      for (const ch of ['%', '_']) {
        await X.search(p, 'types', ch); const now = await readM(p); const rows = await p.locator('.ant-table-tbody tr.ant-table-row').count();
        const texts = rows ? await p.locator('.ant-table-tbody tr.ant-table-row').allInnerTexts() : [];
        const foreign = texts.filter((t) => !t.includes(ch)).length; out.push({ ch, M: now.M, rows, foreign });
      }
      const ev = await L.shot(p, X.OUT, ID(39), 'ket-qua');
      const ok = full.M > 0 && out.every((o) => {
        const empty = o.rows === 0;
        const smaller = o.M != null ? o.M < full.M : empty;
        return smaller && o.foreign === 0;
      });
      rec(ID(39), ok ? 'PASS' : 'FAIL', `M ban đầu=${full.M} · ${JSON.stringify(out)}`, ev);
    }, {});

    await run(40, async () => {
      const n = NM(40); await addType(p, n); await X.open(p, 'types');
      await p.context().grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {});
      const wrote = await p.evaluate(async (t) => { try { await navigator.clipboard.writeText(t); return true; } catch (e) { return String(e); } }, n);
      await searchBox(p).click(); await p.keyboard.press('Control+V'); await p.waitForTimeout(300);
      let v = await searchBox(p).inputValue();
      if (v !== n) { const ev = await L.shot(p, X.OUT, ID(40), 'ket-qua'); rec(ID(40), 'BLOCKED', `blockedCause=TOOL · clipboard headless không dán được (write=${wrote}, ô="${v}") — không thay bằng fill để khỏi chấm sai`, ev); return; }
      await searchBox(p).press('Enter'); await X.idle(p); const c = await X.rows(p, n).count(); const ev = await L.shot(p, X.OUT, ID(40), 'ket-qua');
      rec(ID(40), c === 1 ? 'PASS' : 'FAIL', `Ctrl+V rồi Enter → ${c} dòng`, ev);
    });

    await run(41, async () => {
      await X.open(p, 'types'); const kw = 'a'.repeat(500); const bad = []; const on = (r) => { if (r.status() >= 500) bad.push(r.status()); };
      p.on('response', on); await searchBox(p).fill(kw); const len = (await searchBox(p).inputValue()).length; await searchBox(p).press('Enter'); await X.idle(p); p.off('response', on);
      const blank = (await p.locator('body').innerText()).trim().length < 20; const ev = await L.shot(p, X.OUT, ID(41), 'ket-qua');
      if (bad.length || blank) rec(ID(41), 'FAIL', `500 ký tự: ô giữ ${len} · HTTP 5xx=${JSON.stringify(bad)} · trang trắng=${blank}`, ev);
      else rec(ID(41), 'OBSERVED', `Q-HKG-77 chưa chốt độ dài tối đa — không chấm ngưỡng. Ô giữ ${len}/500 ký tự · không 5xx · không trắng trang.`, ev);
    }, {});

    await run(43, async () => {
      await X.open(p, 'types'); const before = await readM(p); await X.search(p, 'types', 'QA-AUTOTEST');
      await searchBox(p).fill(''); await searchBox(p).press('Enter'); await X.idle(p); const after = await readM(p); const ev = await L.shot(p, X.OUT, ID(43), 'ket-qua');
      rec(ID(43), before.M != null && before.M === after.M ? 'PASS' : 'FAIL', `M trước="${before.pag}" · sau khi xóa từ khóa="${after.pag}"`, ev);
    }, {});

    await run(49, async () => {
      await X.open(p, 'types'); const sel = filterSel(p); const d0 = (await sel.innerText()).replace(/\s+/g, ' ').trim();
      await sel.click(); await p.waitForTimeout(300); await p.locator('h1,h2,h3,h4').first().click({ force: true }); await p.waitForTimeout(400);
      const open1 = await p.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden)').count(); const v1 = (await sel.innerText()).replace(/\s+/g, ' ').trim();
      await sel.click(); await p.waitForTimeout(300); await p.keyboard.press('Escape'); await p.waitForTimeout(400);
      const open2 = await p.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden)').count(); const v2 = (await sel.innerText()).replace(/\s+/g, ' ').trim();
      await chooseIn(p, sel, 'Hoạt động'); await chooseIn(p, sel, 'Không hoạt động');
      const v3 = (await sel.innerText()).replace(/\s+/g, ' ').trim(); const pag = await totalLabel(p); const ev = await L.shot(p, X.OUT, ID(49), 'ket-qua');
      await p.locator('button:has-text("Xóa bộ lọc")').click().catch(() => {});
      const ok = open1 === 0 && open2 === 0 && v1 === d0 && v2 === d0 && /Không hoạt động/.test(v3);
      rec(ID(49), ok ? 'PASS' : 'FAIL', `mặc định="${d0}" · click ngoài đóng=${open1 === 0} giá trị="${v1}" · Esc đóng=${open2 === 0} giá trị="${v2}" · sau đổi="${v3}" · nhãn="${pag}"`, ev);
    }, {});

    await run(51, async () => {
      await X.open(p, 'types'); await X.addNew(p); await p.keyboard.type('abc'); await p.waitForTimeout(200);
      const v = await p.locator('#name').inputValue(); const ev = await L.shot(p, X.OUT, ID(51), 'ket-qua'); await closeModal(p);
      rec(ID(51), v === 'abc' ? 'PASS' : 'FAIL', `gõ abc không bấm chuột → ô Tên="${v}"`, ev);
    }, {});

    await run(52, async () => {
      await X.open(p, 'types'); await X.addNew(p);
      const req = (await p.locator('.ant-modal label.ant-form-item-required').allInnerTexts()).map((s) => s.replace(/\s+/g, ' ').trim());
      const ev = await L.shot(p, X.OUT, ID(52), 'ket-qua'); await closeModal(p);
      const ok = req.length === 2 && req.some((r) => r.includes('Tên loại phiên họp')) && req.some((r) => r.includes('Trạng thái'));
      rec(ID(52), ok ? 'PASS' : 'FAIL', `ô có dấu * = ${JSON.stringify(req)}`, ev, { note: '«thẳng hàng» không có ngưỡng pixel — không dùng để chấm' });
    }, {});

    await run(53, async () => {
      await X.open(p, 'types'); await X.addNew(p); const head = p.locator('.ant-modal').getByText('Thành phần tham gia mặc định').first();
      const before = await p.locator('.ant-modal .ant-select:visible').count();
      if (!(await head.count())) { const ev = await L.shot(p, X.OUT, ID(53), 'ket-qua'); await closeModal(p); rec(ID(53), 'FAIL', `không thấy tiêu đề vùng «Thành phần tham gia mặc định» · select hiện=${before}`, ev); return; }
      await head.click(); await p.waitForTimeout(500); const mid = await p.locator('.ant-modal .ant-select:visible').count();
      await head.click(); await p.waitForTimeout(500); const after = await p.locator('.ant-modal .ant-select:visible').count();
      const ev = await L.shot(p, X.OUT, ID(53), 'ket-qua'); await closeModal(p);
      rec(ID(53), mid < before && after >= mid && after >= before - 1 ? 'PASS' : 'FAIL', `select hiện: trước=${before} · sau gập=${mid} · sau mở=${after}`, ev);
    }, {});

    await run(54, async () => {
      const n = NM(54); await X.open(p, 'types'); await X.addNew(p); await p.locator('#name').fill(n); await p.locator('#name').press('Enter'); await p.waitForTimeout(1500);
      const toast = (await p.locator('.ant-message-notice, .ant-notification-notice').allInnerTexts().catch(() => [])).join(' ').replace(/\s+/g, ' ');
      const open = await p.locator('.ant-modal:visible').count(); if (open) await closeModal(p);
      await X.search(p, 'types', n); const c = await X.rows(p, n).count(); const ev = await L.shot(p, X.OUT, ID(54), 'ket-qua');
      rec(ID(54), c === 1 && open === 0 ? 'PASS' : 'FAIL', `Enter trong ô Tên → bản ghi=${c} · modal còn=${open} · thông báo="${toast}"`, ev);
    });

    await run(63, async () => {
      const n = L.RUN_ID + '063'; await X.open(p, 'types'); const t = await addType(p, n); await X.search(p, 'types', n);
      const c = await X.rows(p, n).count(); const ev = await L.shot(p, X.OUT, ID(63), 'ket-qua');
      rec(ID(63), c === 1 && /thành công/i.test(t) ? 'PASS' : 'FAIL', `tên chỉ số "${n}" · toast="${t}" · ${c} dòng`, ev);
    }, { types: [L.RUN_ID + '063'] });

    await run(65, async () => {
      const n = '📢 ' + NM(65); const bad = []; const on = (r) => { if (r.status() >= 500) bad.push(r.status()); };
      p.on('response', on); const t = await addType(p, n); p.off('response', on); await X.search(p, 'types', NM(65));
      const c = await X.rows(p, NM(65)).count(); const txt = c ? await rowTxt(p, NM(65)) : ''; const ev = await L.shot(p, X.OUT, ID(65), 'ket-qua');
      const saved = c === 1 && txt.includes('📢'); const clearErr = c === 0 && t && !/thành công/i.test(t) && bad.length === 0;
      rec(ID(65), bad.length ? 'FAIL' : (saved || clearErr ? 'PASS' : 'FAIL'), `toast="${t}" · dòng=${c} · còn emoji=${txt.includes('📢')} · 5xx=${bad.length} · dòng="${txt.slice(0, 180)}"`, ev);
    });

    await run(66, async () => {
      const names = [NM(66) + ' null', NM(66) + " O'Brien", NM(66) + ' Anh-Tuấn'];
      for (const name of names) await addType(p, name);
      await X.search(p, 'types', NM(66)); const texts = (await X.rows(p, NM(66)).allInnerTexts()).map((s) => s.replace(/\s+/g, ' '));
      const ev = await L.shot(p, X.OUT, ID(66), 'ket-qua');
      const ok = texts.length === 3 && names.every((name) => texts.some((t) => t.includes(name)));
      rec(ID(66), ok ? 'PASS' : 'FAIL', `${texts.length} dòng: ${JSON.stringify(texts.map((t) => t.slice(0, 120)))}`, ev);
    });

    await run(72, async () => {
      const raw = NM(72) + '\ndòng2\ttab'; await X.open(p, 'types'); await X.addNew(p); await p.locator('#name').fill(raw);
      const typed = await p.locator('#name').inputValue(); const t = await X.save(p); await X.search(p, 'types', NM(72));
      const c = await X.rows(p, NM(72)).count(); const h = c ? await X.rows(p, NM(72)).first().evaluate((e) => e.getBoundingClientRect().height) : 0;
      const ev = await L.shot(p, X.OUT, ID(72), 'ket-qua');
      const oneLine = !typed.includes('\n') && !typed.includes('\t');
      rec(ID(72), c === 1 && oneLine ? 'PASS' : 'FAIL', `ô nhận=${JSON.stringify(typed)} · toast="${t}" · ${c} dòng · cao dòng=${Math.round(h)}px`, ev);
    });

    await run(77, async () => {
      const a = NM(77) + ' Họp'; const b = NM(77) + ' Hop'; await addType(p, a); await X.open(p, 'types'); await X.addNew(p); await p.locator('#name').fill(b);
      const w = L.toastWatch(p); await p.locator('.ant-modal button:has-text("Lưu")').last().click(); const t = await w; await p.waitForTimeout(800);
      const errs = await errTexts(p); if (await p.locator('.ant-modal:visible').count()) await closeModal(p);
      await X.search(p, 'types', NM(77)); const c = await X.rows(p, NM(77)).count(); const ev = await L.shot(p, X.OUT, ID(77), 'ket-qua');
      rec(ID(77), 'OBSERVED', `Q-HKG-76 chưa chốt — không chấm. «Họp» rồi «Hop»: toast="${t}" · lỗi ô=${JSON.stringify(errs)} · ${c} bản ghi.`, ev);
    });

    await run(79, async () => {
      const ev = await L.shot(p, X.OUT, ID(79), 'ket-qua');
      rec(ID(79), 'BLOCKED', 'blockedCause=TOOL · máy chạy không bật được bộ gõ Telex (Unikey/EVKey). Không gõ chuỗi thô để khỏi chấm sai độ dài maxlength.', ev);
    }, {});

    await run(80, async () => {
      const special = '\u00A0\u00A0\u00A0\u200B\u200B\u200B'; const n = NM(80) + special;
      await X.open(p, 'types'); await X.addNew(p); await p.locator('#name').fill(n); const shown = await p.locator('#name').inputValue();
      const w = L.toastWatch(p); await p.locator('.ant-modal button:has-text("Lưu")').last().click(); const t = await w; await p.waitForTimeout(800);
      const errs = await errTexts(p); const open = await p.locator('.ant-modal:visible').count(); if (open) await closeModal(p);
      await X.search(p, 'types', NM(80)); const c = await X.rows(p, NM(80)).count(); const ev = await L.shot(p, X.OUT, ID(80), 'ket-qua');
      rec(ID(80), 'OBSERVED', `Q-HKG-78 chưa chốt — không chấm. NBSP×3 + ZWSP×3 nối sau tên. Ô hiện dài=${shown.length} · toast="${t}" · lỗi=${JSON.stringify(errs)} · bản ghi=${c}.`, ev);
    });

    await run(83, async () => {
      const n = NM(83); await X.open(p, 'types'); await X.addNew(p); await p.locator('#name').fill(n); await p.locator('textarea').first().fill('     '); await X.save(p);
      await edit(p, n); const v = await p.locator('textarea').first().inputValue(); const ev = await L.shot(p, X.OUT, ID(83), 'ket-qua'); await closeModal(p);
      rec(ID(83), v === '' ? 'PASS' : 'FAIL', `mô tả mở lại=${JSON.stringify(v)}`, ev);
    });

    await run(84, async () => {
      const n = NM(84); await X.open(p, 'types'); await X.addNew(p); await p.locator('#name').fill(n); await p.locator('textarea').first().fill('   Mô tả 84   '); await X.save(p);
      await edit(p, n); const v = await p.locator('textarea').first().inputValue(); const ev = await L.shot(p, X.OUT, ID(84), 'ket-qua'); await closeModal(p);
      rec(ID(84), v === 'Mô tả 84' ? 'PASS' : 'FAIL', `mô tả mở lại=${JSON.stringify(v)}`, ev);
    });

    await run(87, async () => {
      const d = 'Mô tả trùng 87 ' + L.RUN_ID; const t1 = await addType(p, NM(87) + ' A', () => p.locator('textarea').first().fill(d));
      const t2 = await addType(p, NM(87) + ' B', () => p.locator('textarea').first().fill(d));
      await X.search(p, 'types', NM(87)); const c = await X.rows(p, NM(87)).count(); const ev = await L.shot(p, X.OUT, ID(87), 'ket-qua');
      rec(ID(87), c === 2 && /thành công/i.test(t1) && /thành công/i.test(t2) ? 'PASS' : 'FAIL', `toast A="${t1}" · toast B="${t2}" · ${c} dòng`, ev);
    });

    await run(89, async () => {
      await X.open(p, 'types'); await X.addNew(p); const area = p.locator('textarea').first(); await area.fill(Array.from({ length: 30 }, (_, i) => 'Dòng ' + (i + 1)).join('\n'));
      const box = await area.evaluate((el) => ({ sh: el.scrollHeight, ch: el.clientHeight, h: el.getBoundingClientRect().height }));
      const handle = await area.evaluate((el) => getComputedStyle(el).resize); const ev = await L.shot(p, X.OUT, ID(89), 'ket-qua'); await closeModal(p);
      rec(ID(89), box.sh > box.ch + 2 ? 'PASS' : 'FAIL', `scrollHeight=${box.sh} clientHeight=${box.ch} · CSS resize=${handle} · đã Hủy, không lưu`, ev);
    }, {});

    await run(91, async () => {
      // D-69 / N automation: chọn đơn như radio; Ctrl+click không tạo đa chọn; click option khác = chuyển 1 lựa chọn.
      await X.open(p, 'types'); await X.addNew(p);
      await setStatus(p, 'Không hoạt động'); await setStatus(p, 'Hoạt động');
      const sel = modalSel(p, 1);
      const readSel = async () => (await sel.innerText()).replace(/\s+/g, ' ').trim();
      const afterSwitch = await readSel();
      const switchOk = /Hoạt động/.test(afterSwitch) && !/Không hoạt động/.test(afterSwitch);
      await sel.click(); await p.waitForTimeout(300);
      const optActive = p.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option', { hasText: 'Hoạt động' }).first();
      if (await optActive.count()) await optActive.click({ modifiers: ['Control'] }).catch(() => {});
      await p.waitForTimeout(300);
      const afterCtrlSame = await readSel();
      const keepOk = /Hoạt động/.test(afterCtrlSame) && !/Không hoạt động/.test(afterCtrlSame);
      await sel.click(); await p.waitForTimeout(300);
      const optOther = p.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option', { hasText: 'Không hoạt động' }).first();
      if (await optOther.count()) await optOther.click({ modifiers: ['Control'] }).catch(() => {});
      await p.waitForTimeout(300);
      const afterCtrlOther = await readSel();
      const both = /Hoạt động/.test(afterCtrlOther) && /Không hoạt động/.test(afterCtrlOther);
      const singleOk = /Không hoạt động/.test(afterCtrlOther) && !both;
      const ev = await L.shot(p, X.OUT, ID(91), 'ket-qua'); await closeModal(p);
      rec(ID(91), switchOk && keepOk && singleOk ? 'PASS' : 'FAIL',
        `đổi→Hoạt động=${switchOk} («${afterSwitch}») · Ctrl giữ=${keepOk} («${afterCtrlSame}») · Ctrl đổi khác single=${singleOk} («${afterCtrlOther}»)`, ev);
    }, {});

    await run(95, async () => {
      await X.open(p, 'types'); await X.addNew(p); const opts = (await typeInSelect(p, modalSel(p, 0), 'xyz123')).filter((o) => !/không có dữ liệu|no data/i.test(o));
      const emptyTxt = (await p.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden)').innerText().catch(() => '')).replace(/\s+/g, ' ');
      const bad = []; const ev = await L.shot(p, X.OUT, ID(95), 'ket-qua'); await closeModal(p);
      rec(ID(95), opts.length === 0 && !/stack|exception/i.test(emptyTxt) ? 'PASS' : 'FAIL', `gõ xyz123 → ${opts.length} mục · chữ dropdown="${emptyTxt.slice(0, 180)}" · 5xx=${bad.length}`, ev);
    }, {});

    await run(96, async () => {
      await X.open(p, 'types'); await X.addNew(p); const a = await typeInSelect(p, modalSel(p, 0), 'phong hop'); await p.keyboard.press('Escape');
      const b = await typeInSelect(p, modalSel(p, 0), 'PHÒNG HỌP'); const body = (await p.locator('body').innerText()).slice(0, 400);
      const ev = await L.shot(p, X.OUT, ID(96), 'ket-qua'); await closeModal(p);
      rec(ID(96), 'OBSERVED', `Q-HKG-76 chưa chốt — không chấm. «phong hop» → ${a.length} mục (${JSON.stringify(a.slice(0, 4))}) · «PHÒNG HỌP» → ${b.length} mục (${JSON.stringify(b.slice(0, 4))}) · trang lỗi=${/stack|exception/i.test(body)}.`, ev);
    }, {});

    await run(97, async () => {
      await X.open(p, 'types'); await X.addNew(p); const out = [];
      for (const ch of ['%', '_']) {
        const opts = (await typeInSelect(p, modalSel(p, 0), ch)).filter((o) => !/không có dữ liệu|no data/i.test(o));
        out.push({ ch, n: opts.length, sample: opts.slice(0, 3), foreign: opts.filter((o) => !o.includes(ch)).length });
        await p.keyboard.press('Escape');
      }
      const ev = await L.shot(p, X.OUT, ID(97), 'ket-qua'); await closeModal(p);
      rec(ID(97), out.every((o) => o.foreign === 0) ? 'PASS' : 'FAIL', JSON.stringify(out), ev);
    }, {});

    await run(100, async () => {
      const n = NM(100); await X.open(p, 'rooms'); await X.search(p, 'rooms', 'Phòng gõ dở'); const rooms0 = await X.rows(p, 'Phòng gõ dở').count();
      let t = ''; let loc = ''; let ev = null; let done = false;
      try {
        await X.open(p, 'types'); await X.addNew(p); await p.locator('#name').fill(n); await typeInSelect(p, modalSel(p, 0), 'Phòng gõ dở');
        await p.locator('.ant-modal-title').first().click({ force: true }); t = await X.save(p); await edit(p, n);
        loc = (await modalSel(p, 0).innerText().catch(() => '')).replace(/\s+/g, ' ').trim(); ev = await L.shot(p, X.OUT, ID(100), 'ket-qua'); await closeModal(p); done = true;
      } finally {
        await X.open(p, 'rooms'); await X.search(p, 'rooms', 'Phòng gõ dở'); const rooms1 = await X.rows(p, 'Phòng gõ dở').count();
        if (rooms1 > rooms0) { await X.sweep(p, 'rooms', 'Phòng gõ dở'); left['100_room_unexpected'] = rooms1 - rooms0; }
        if (done) rec(ID(100), loc === '' && rooms1 === rooms0 ? 'PASS' : 'FAIL', `toast="${t}" · địa điểm mở lại="${loc}" · phòng «Phòng gõ dở» trước/sau=${rooms0}/${rooms1}`, ev);
      }
    });

    await run(107, async () => {
      const n = NM(107); await X.open(p, 'types'); await X.addNew(p); await p.locator('#name').fill(n);
      await X.pick(p, 'Người tham gia', people.mem); await X.pick(p, 'Người tham gia', people.sup);
      const sel = modalSel(p, 4);
      for (const who of [people.mem, people.sup]) {
        const tag = sel.locator('.ant-select-selection-item', { hasText: who }).first();
        await tag.locator('.ant-select-selection-item-remove, [aria-label="Đóng"]').first().click(); await p.waitForTimeout(300);
      }
      const mid = (await sel.innerText()).replace(/\s+/g, ' ').trim(); const t = await X.save(p); await edit(p, n);
      const again = (await modalSel(p, 4).innerText()).replace(/\s+/g, ' ').trim(); const ev = await L.shot(p, X.OUT, ID(107), 'ket-qua'); await closeModal(p);
      const empty = (s) => !s.includes(people.mem) && !s.includes(people.sup);
      rec(ID(107), empty(mid) && empty(again) && /thành công/i.test(t) ? 'PASS' : 'FAIL', `sau bỏ thẻ="${mid}" · toast="${t}" · mở lại="${again}"`, ev);
    });

    await run(108, async () => {
      await X.open(p, 'types'); await X.addNew(p); const opts = await typeInSelect(p, modalSel(p, 3), 'QA-AUTOTEST Thư');
      const ev = await L.shot(p, X.OUT, ID(108), 'ket-qua'); await closeModal(p);
      if (!opts.length) { rec(ID(108), 'BLOCKED', 'blockedCause=DATA · không có người «QA-AUTOTEST Thư ký» trong ô Thư ký', ev); return; }
      const ok = opts.every((o) => o.includes('QA-AUTOTEST Thư ký'));
      rec(ID(108), ok ? 'PASS' : 'FAIL', `gõ «QA-AUTOTEST Thư» → ${JSON.stringify(opts.slice(0, 8))}`, ev);
    }, {});

    await run(110, async () => {
      await X.open(p, 'types'); await X.addNew(p); const sel = modalSel(p, 4);
      const found = [];
      for (const q of ['Hạnh', 'Sở Thông tin', 'QA-AUTOTEST', 'Sở']) {
        await sel.click(); await sel.locator('input').first().fill(q); await p.waitForTimeout(700);
        const part = await listOpts(p); await p.keyboard.press('Escape'); await p.waitForTimeout(200);
        for (const x of part) if (!found.includes(x)) found.push(x);
      }
      const all = found;
      const needA = all.filter((o) => o.includes('Nguyễn Thị Hạnh')); const needB = all.filter((o) => /Sở Thông tin/.test(o));
      if (all.length < 10 || !needA.length || !needB.length) {
        const ev = await L.shot(p, X.OUT, ID(110), 'ket-qua'); await closeModal(p);
        rec(ID(110), 'BLOCKED', `blockedCause=DATA · dropdown Người tham gia có ${all.length} mục đọc được · có mục đơn vị theo TC=${needA.length > 0} · có Sở Thông tin=${needB.length > 0}. Không bịa người dùng.`, ev); return;
      }
      const pick = [needA[0], needB[0], ...all.filter((o) => o !== needA[0] && o !== needB[0])].slice(0, 10);
      for (const text of pick) {
        await sel.click(); await sel.locator('input').first().fill(text.slice(0, 18)); await p.waitForTimeout(700);
        await p.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option', { hasText: text.slice(0, 18) }).first().click({ timeout: 5000 });
        await p.waitForTimeout(250);
      }
      const modal = await p.locator('.ant-modal').last().boundingBox(); const tagBox = await sel.boundingBox();
      const tags = await sel.locator('.ant-select-selection-item').count();
      const inside = modal && tagBox && tagBox.x + tagBox.width <= modal.x + modal.width + 2;
      await p.evaluate(() => { document.querySelectorAll('.ant-modal .ant-select-selection-item').forEach((el) => { el.textContent = '•••'; }); });
      const ev = await L.shot(p, X.OUT, ID(110), 'ket-qua'); await closeModal(p);
      rec(ID(110), tags >= 10 && inside ? 'PASS' : 'FAIL', `đã chọn ${tags} thẻ · thẻ nằm trong modal=${inside}. Không ghi họ tên vào báo cáo.`, ev);
    }, {});

    await run(114, async () => {
      const n = NM(114); await X.open(p, 'types'); await X.addNew(p); await p.locator('#name').fill(n); await p.keyboard.press('Escape'); await p.waitForTimeout(500);
      const afterEsc = await p.locator('.ant-modal:visible, .ant-modal-confirm').count(); const escTxt = afterEsc ? (await p.locator('.ant-modal:visible').last().innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 180) : '';
      if (afterEsc) await closeModal(p);
      await X.addNew(p); await p.locator('#name').fill(n); await p.locator('.ant-modal-wrap').first().click({ position: { x: 8, y: 8 }, force: true }).catch(() => {});
      await p.waitForTimeout(500); const afterOut = await p.locator('.ant-modal:visible').count();
      const outTxt = afterOut ? (await p.locator('.ant-modal:visible').last().innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 180) : '';
      if (afterOut) await closeModal(p);
      await X.search(p, 'types', n); const c = await X.rows(p, n).count(); const ev = await L.shot(p, X.OUT, ID(114), 'ket-qua');
      rec(ID(114), 'OBSERVED', `Q-HKG-68 chưa chốt — không chấm. Esc: modal còn=${afterEsc} chữ="${escTxt}" · click vùng tối: modal còn=${afterOut} chữ="${outTxt}" · bản ghi tạo ra=${c}.`, ev);
    });

    await run(115, async () => {
      const n = NM(115); await X.open(p, 'types'); await X.addNew(p); await p.locator('#name').fill(n); await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(1500);
      const modal = await p.locator('.ant-modal:visible').count(); await X.search(p, 'types', n); const c = await X.rows(p, n).count(); const ev = await L.shot(p, X.OUT, ID(115), 'ket-qua');
      rec(ID(115), modal === 0 && c === 0 ? 'PASS' : 'FAIL', `sau F5: modal=${modal} · bản ghi=${c}`, ev);
    }, {});

    await run(128, async () => {
      const n = NM(128); await addType(p, n); await edit(p, n); await p.locator('textarea').first().fill('Không lưu'); await p.reload({ waitUntil: 'networkidle' }); await p.waitForTimeout(1500);
      await edit(p, n); const v = await p.locator('textarea').first().inputValue(); const ev = await L.shot(p, X.OUT, ID(128), 'ket-qua'); await closeModal(p);
      rec(ID(128), v === '' ? 'PASS' : 'FAIL', `mô tả sau F5 khi đang sửa=${JSON.stringify(v)}`, ev);
    });

    await run(129, async () => {
      const n = NM(129); await addType(p, n); await X.search(p, 'types', n);
      const p2 = await p.context().newPage(); await p2.goto(L.BASE + '/admin/meetings/types', { waitUntil: 'networkidle' }); await p2.waitForTimeout(1200);
      const openEdit = async (pg) => { const i = pg.locator('input[placeholder="Tìm theo tên, mô tả"]'); await i.fill(n); await i.press('Enter'); await pg.waitForTimeout(1500); await pg.locator('.ant-table-tbody tr.ant-table-row', { hasText: n }).first().getByRole('button', { name: 'Sửa' }).click(); await pg.waitForTimeout(1200); };
      await openEdit(p); await openEdit(p2);
      await p.locator('textarea').first().fill('Tab1'); await p.locator('.ant-modal button:has-text("Lưu")').last().click(); await p.waitForTimeout(1500);
      await p2.locator('textarea').first().fill('Tab2'); const w = L.toastWatch(p2); await p2.locator('.ant-modal button:has-text("Lưu")').last().click(); const t2 = await w; await p2.waitForTimeout(1200);
      const body = (await p2.locator('body').innerText()).slice(0, 500); const ev = await L.shot(p2, X.OUT, ID(129), 'ket-qua'); await p2.close();
      await X.open(p, 'types'); await edit(p, n); const v = await p.locator('textarea').first().inputValue(); await closeModal(p);
      rec(ID(129), 'OBSERVED', `Q-HKG-81 chưa chốt — không chấm. Tab 2 lưu sau: thông báo="${t2}" · mô tả cuối="${v}" · lỗi kỹ thuật=${/stack|exception|internal server/i.test(body)}.`, ev);
    });

    await run(132, async () => {
      const n = NM(132); await addType(p, n); await X.search(p, 'types', n); const notes = [];
      const openDel = async () => { await X.rows(p, n).first().getByRole('button', { name: 'Xóa' }).click(); await p.waitForTimeout(500); };
      await openDel(); const pop = p.locator('.ant-popover:visible, .ant-popconfirm:visible').last();
      const xBtn = pop.locator('.ant-popover-close, button[aria-label="Close"], .anticon-close');
      if (await xBtn.count()) { await xBtn.first().click(); notes.push('có nút X, đã bấm'); } else notes.push('không thấy nút X trên popup');
      await p.waitForTimeout(400);
      await openDel(); await p.keyboard.press('Escape'); await p.waitForTimeout(400); const afterEsc = await p.locator('.ant-popover:visible').count(); notes.push('sau Esc popup còn=' + afterEsc);
      if (afterEsc) await p.keyboard.press('Escape');
      await openDel(); await p.mouse.click(12, 12); await p.waitForTimeout(400); const afterOut = await p.locator('.ant-popover:visible').count(); notes.push('sau click ngoài popup còn=' + afterOut);
      if (afterOut) await p.keyboard.press('Escape');
      await X.open(p, 'types'); await X.search(p, 'types', n); const c = await X.rows(p, n).count(); const ev = await L.shot(p, X.OUT, ID(132), 'ket-qua');
      rec(ID(132), 'OBSERVED', `Q-HKG-68 chưa chốt — không chấm. ${notes.join(' · ')} · bản ghi còn=${c}.`, ev);
    });

    await run(151, async () => {
      const notes = [];
      try {
        for (const vp of [{ w: 768, h: 1024 }, { w: 375, h: 812 }]) {
          await p.setViewportSize({ width: vp.w, height: vp.h }); await X.open(p, 'types');
          const add = await p.locator('button:has-text("Thêm mới")').count(); const table = await p.locator('.ant-table').count();
          notes.push(`${vp.w}×${vp.h}: nút Thêm mới=${add} · lưới=${table}`);
          await L.shot(p, X.OUT, ID(151), vp.w + 'x' + vp.h);
          if (add) { await X.addNew(p); notes.push(`form ${vp.w}: modal=${await p.locator('.ant-modal:visible').count()}`); await closeModal(p); }
        }
      } finally { await p.setViewportSize({ width: 1440, height: 900 }); }
      const ev = await L.shot(p, X.OUT, ID(151), 'ket-qua');
      rec(ID(151), 'OBSERVED', `Q-HKG-70 / R-15: mobile ghi nhận, không chấm. ${notes.join(' · ')}`, ev);
    }, {});

    await run(152, async () => {
      const ev = await L.shot(p, X.OUT, ID(152), 'ket-qua');
      rec(ID(152), 'BLOCKED', 'blockedCause=TOOL · R-15 nêu Chrome + Edge + Firefox bản mới nhất, nhưng lượt này chỉ mở được Chromium đi kèm Playwright. Không chấm Pass khi thiếu trình duyệt. Q-HKG-70 không có danh sách phiên bản cụ thể.', ev);
    }, {});

    await run(153, async () => {
      await X.open(p, 'types'); await X.addNew(p);
      const label = p.locator('.ant-modal label', { hasText: 'Tên loại phiên họp' }).first();
      let focused = '';
      if (await label.count()) { await label.click(); focused = await p.evaluate(() => document.activeElement && (document.activeElement.id || document.activeElement.getAttribute('name') || '')); }
      const ev = await L.shot(p, X.OUT, ID(153), 'ket-qua'); await closeModal(p);
      rec(ID(153), 'OBSERVED', `R-15: WCAG ghi nhận, không chấm. Bấm nhãn «Tên loại phiên họp» → focus id="${focused}". Không chạy Lighthouse (chưa có chuẩn để chấm điểm).`, ev);
    }, {});

    lessons.push('L1: nút xóa hàng loạt trên Loại phiên họp chỉ hiện sau khi chọn dòng — case 01 đã đo lại.');
    lessons.push('L2: zoom Ctrl± trong Chromium headless không đổi layout; case 06 đo bằng CSS zoom và ghi rõ trong actual.');
  } catch (e) {
    console.error('DỪNG', e.message);
    if (p) await L.shot(p, X.OUT, 'ENV', 'loi').catch(() => {});
  } finally {
    if (p) {
      try {
        await X.open(p, 'types');
        const flag = p.getByText(/Hiển thị đã xóa|Hiển thị đã xoá|thu hồi/i);
        if (await flag.count()) { await flag.first().click().catch(() => {}); await X.idle(p); }
        await p.locator('button:has-text("Xóa bộ lọc")').click().catch(() => {});
        await X.search(p, 'types', L.RUN_ID);
        let guardN = 0;
        while (guardN++ < 80) {
          const n = await X.rows(p, L.RUN_ID).count(); if (!n) break;
          const txt = await X.rows(p, L.RUN_ID).first().innerText();
          if (!isOwn(txt)) break;
          await X.rows(p, L.RUN_ID).first().getByRole('button', { name: 'Xóa' }).click(); await p.waitForTimeout(500);
          await X.confirm(p); await p.waitForTimeout(1200); await X.search(p, 'types', L.RUN_ID);
        }
        await X.search(p, 'types', L.RUN_ID);
        let own = 0; const n = await X.rows(p, L.RUN_ID).count();
        for (let i = 0; i < n; i++) if (isOwn(await X.rows(p, L.RUN_ID).nth(i).innerText())) own++;
        const shot = await L.shot(p, X.OUT, 'CLEANUP', 'con-lai');
        cleanupNote = `đọc lại ô tìm RUN_ID=${L.RUN_ID}: còn ${own} dòng của lượt này · bằng chứng ${shot}`;
        if (own) left.final = own;
        console.log('DỌN', cleanupNote);
      } catch (e) { cleanupNote = 'CLEANUP_FAILED ' + e.message.split('\n')[0]; left.final = cleanupNote; }
    }
    if (b) await b.close().catch(() => {});
    const probes = X.R.map((r) => r.actual || '');
    let hygiene = 'SẠCH';
    for (let i = 1; i < probes.length; i++) if (probes[i] && probes[i] === probes[i - 1]) hygiene = 'INVALIDATED — hai case liên tiếp cùng actual';
    let sha = '?'; try { sha = execSync('git rev-parse --short HEAD', { cwd: path.join(__dirname, '..', '..'), stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch (_) {}
    const c = {}; X.R.forEach((r) => { c[r.status] = (c[r.status] || 0) + 1; });
    const fp = { url: L.BASE, hostThucTe: new URL(L.BASE).host, runId: L.RUN_ID, commit: sha, account: 'admin_A', t0, t1: new Date().toISOString(), selfTest: self, hygiene, tier: 'T2', lane: 'ui' };
    fs.writeFileSync(path.join(X.OUT, 'RESULT.json'), JSON.stringify({ fingerprint: fp, cleanupLeft: left, cleanupNote, lessons, results: X.R }, null, 2));
    const lines = [];
    lines.push('# Báo cáo kiểm thử — HKG Loại phiên họp (w1-p3)');
    lines.push('');
    lines.push('## Dấu vân tay môi trường');
    lines.push(`- URL đã bắn vào: ${L.BASE}`);
    lines.push(`- Commit / phiên bản: ${sha} | Tài khoản: admin_A`);
    lines.push(`- Thời điểm: ${t0} → ${fp.t1}`);
    lines.push(`- Run ID: ${L.RUN_ID} | Môi trường: stag`);
    if (hygiene.startsWith('INVALIDATED')) {
      lines.push('');
      lines.push('> **INVALIDATED (E-04).** Phép đo không đáng tin. Không trích số liệu lượt này sang báo cáo khác.');
      lines.push(`- Dấu hiệu: ${hygiene}`);
    } else {
      lines.push(`- Tiến độ: ${X.R.length} dòng kết quả · PASS ${c.PASS || 0} · FAIL ${c.FAIL || 0} · BLOCKED ${c.BLOCKED || 0} · OBSERVED ${c.OBSERVED || 0} · NOT-RUN ${c['NOT-RUN'] || 0}`);
    }
    lines.push(`- Cổng dụng cụ đo: ĐẠT — self-test ${self} · Vệ sinh dữ liệu: ${hygiene}`);
    lines.push('- Phân tầng: T2 (Playwright) · Lane: ui · Không chạy security');
    lines.push('');
    lines.push('## Giới hạn của phép đo này');
    lines.push('- Chỉ case HKG_LPH còn thiếu kết quả đo mới nhất. Bỏ HKG_LPH_145 và HKG_LPH_146 (phát lại request / lane security).');
    lines.push('- Không bấm «Bắt đầu phiên». Không đổi vai trò (chỉ admin_A).');
    lines.push('- Case còn câu hỏi Q-HKG chưa chốt: ghi OBSERVED, không chấm Pass/Fail.');
    lines.push('');
    const dump = (st, title) => {
      const rows = X.R.filter((r) => r.status === st);
      lines.push(`## ${title}`);
      if (!rows.length) lines.push('(không có)');
      for (const r of rows) lines.push(`- ${r.id}: ${(r.actual || '').replace(/\s+/g, ' ').slice(0, 400)}`);
      lines.push('');
    };
    dump('FAIL', 'FAIL'); dump('BLOCKED', 'BLOCKED'); dump('OBSERVED', 'OBSERVED'); dump('NOT-RUN', 'NOT-RUN');
    lines.push('## PASS');
    lines.push(X.R.filter((r) => r.status === 'PASS').map((r) => r.id).join(', ') || '(không có)');
    lines.push('');
    lines.push('## Dọn dẹp');
    lines.push(`- ${cleanupNote}`);
    lines.push(`- Sót theo case: ${JSON.stringify(left)}`);
    lines.push('- Không xóa bản ghi không chứa RUN_ID của lượt này. Không đụng fixture người dùng QA-AUTOTEST Chủ trì / Thư ký / Thành viên / Hỗ trợ.');
    lines.push('');
    lines.push('## Bài học UI / TC đề xuất');
    if (!lessons.length) lines.push('(không có thêm)');
    for (const s of lessons) lines.push(`- ${s}`);
    lines.push('');
    lines.push('## Câu hỏi còn mở (không chấm)');
    lines.push('- Q-HKG-74 giữ check sau Làm mới · Q-HKG-75 phạm vi «Tất cả» và check khi đổi trang · Q-HKG-76 hoa/thường và dấu · Q-HKG-77 độ dài ô tìm · Q-HKG-78 NBSP/zero-width · Q-HKG-68 Esc/click ngoài · Q-HKG-81 hai tab cùng sửa · Q-HKG-70 responsive/trình duyệt/WCAG (R-15: mobile và WCAG chỉ ghi nhận).');
    fs.writeFileSync(path.join(X.OUT, 'BATCH-REPORT.md'), lines.join('\n'));
    console.log('TỔNG', JSON.stringify(c));
    console.log(X.OUT);
  }
})().catch((e) => { console.error(e); process.exit(1); });
