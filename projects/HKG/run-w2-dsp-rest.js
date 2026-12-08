/** Sheet «Phiên họp - Danh sách» — các HKG_DSP_* chưa có kết quả đo.
 *  Bỏ DSP_85, DSP_86 và case XSS/SQLi/phát lại API (DSP_51).
 *  DSP_60 dựng đủ 6 trạng thái, kể cả «Bắt đầu phiên họp» / «Kết thúc phiên họp».
 *  Không đổi vai trò. Dọn đúng TOKEN (chứa RUN_ID). XSS (DSP_51) ghi NOT-RUN, không chạy.
 *  node --use-system-ca projects/HKG/run-w2-dsp-rest.js
 */
const fs = require('fs'), path = require('path');
const W = require('./run-w2-lib.js');
const OUT = W.startRun('w2-dsp-rest');
const R = [];
const cleanup = [];
const TOKEN = `${W.RUN_ID}-P${process.pid}`;
const T = (key, hau = '') => `QA-AUTOTEST ${TOKEN} ${key}${hau}`;
const PRE = `QA-AUTOTEST ${TOKEN}`;
let sha = 'unknown';
try { sha = require('child_process').execSync('git rev-parse --short HEAD', { cwd: path.join(__dirname, '..', '..'), stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch (_) {}
const FP = { url: W.BASE, commit: sha, runId: W.RUN_ID, token: TOKEN, start: new Date().toISOString(), accounts: ['admin_A', 'quan_ly', 'ho_tro'], loaiFixture: W.FIX.loai, tier: 'DSP-rest' };
const ONLY = new Set((process.argv[2] || '').split(',').map((s) => s.trim()).filter(Boolean));
const selected = (id) => !ONLY.size || ONLY.has(id);
const PAGE_KEY = ONLY.size === 1 && ONLY.has('HKG_DSP_22') ? 'DSP_22' : 'DSP_17';
const RUN_SEC = process.argv.includes('--security') || process.env.HKG_LANE_SECURITY === '1';
const SKIP_SEC = RUN_SEC ? new Set() : new Set(['HKG_DSP_85', 'HKG_DSP_86', 'HKG_DSP_51']);
const MEASURED = new Set(['PASS', 'FAIL', 'BLOCKED', 'RECORDED', 'OBSERVED']);
let admin, quanly, browser, stopped = '', daySeq = 20;
const lessons = [];

function alreadyMeasured() {
  const root = path.join(__dirname, 'results');
  const hit = {};
  const walk = (d) => {
    let ents = []; try { ents = fs.readdirSync(d, { withFileTypes: true }); } catch (_) { return; }
    for (const e of ents) {
      const f = path.join(d, e.name);
      if (e.isDirectory()) walk(f);
      else if (/\.json$/i.test(e.name)) {
        let j; try { j = JSON.parse(fs.readFileSync(f, 'utf8')); } catch (_) { continue; }
        const bag = [];
        if (Array.isArray(j)) bag.push(...j);
        if (j && Array.isArray(j.results)) bag.push(...j.results);
        const mt = fs.statSync(f).mtimeMs;
        for (const row of bag) {
          if (!row || !/^HKG_DSP_\d+$/.test(row.id) || !MEASURED.has(row.status)) continue;
          if (!hit[row.id] || hit[row.id].mt < mt) hit[row.id] = { mt, status: row.status, file: path.relative(root, f) };
        }
      }
    }
  };
  walk(root);
  return hit;
}
const DONE = alreadyMeasured();

const shot = async (p, id, n) => {
  const dir = path.join(OUT, 'evidence', id); fs.mkdirSync(dir, { recursive: true });
  const f = path.join(dir, `${id}__${n}.png`);
  const main = p.locator('.ant-layout-content').first();
  if (await main.count()) await main.screenshot({ path: f }).catch(async () => { await p.screenshot({ path: f }); });
  else await p.screenshot({ path: f });
  return path.relative(OUT, f);
};
const rec = (id, status, actual, evidence, extra = {}) => {
  const row = { id, status, actual, evidence, ...extra };
  R.push(row);
  console.log(id, status, '|', String(actual).slice(0, 280));
  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify({ fingerprint: FP, cleanup, results: R }, null, 2));
  return row;
};
const judge = (ok, actual, ev, extra) => (!ev ? ['BLOCKED', actual + ' · thiếu ảnh bằng chứng, không chấm PASS', null, { blockedCause: 'TOOL' }] : [ok ? 'PASS' : 'FAIL', actual, ev, extra || {}]);
const spec = (actual, ev) => ['BLOCKED', actual + ' · [ghi số đo — quy chuẩn D-31/D-32 không chấm đúng/sai phần này]', ev, { blockedCause: 'SPEC' }];

async function dialog(p, reason) {
  await p.waitForTimeout(900);
  const box = p.locator('.ant-modal-container:visible, .ant-popover:visible').last();
  const text = (await box.innerText().catch(() => '')).replace(/\s+/g, ' ');
  const ta = box.locator('textarea, input[type=text]');
  if (reason && (await ta.count())) await ta.last().fill(reason);
  let b = box.locator('button.ant-btn-primary').last();
  if (!(await b.count())) b = box.locator('button').filter({ hasText: /Xác nhận|Đồng ý|OK|Có/ }).last();
  const w = W.watch(p); if (await b.count()) await b.click(); const toast = await w; await p.waitForTimeout(1500);
  return { text, toast };
}
const dayOffset = (n, h, m = 0) => { const d = new Date(); d.setDate(d.getDate() + n); d.setHours(h, m, 0, 0); return d; };
const nextSlot = () => { const n = daySeq++; return { start: dayOffset(n, 9), end: dayOffset(n, 11) }; };
const openList = async (p) => { await p.goto(W.BASE + '/admin/meetings', { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(2200); };
const searchBox = (p) => p.locator('input[type=search], input[placeholder*="Tìm kiếm theo tiêu đề" i], input[placeholder*="Tìm" i]').first();
async function typeSearch(p, kw, how = 'enter') {
  await openList(p);
  if (W.closeOverlays) await W.closeOverlays(p).catch(() => null);
  const i = searchBox(p);
  await i.waitFor({ state: 'visible', timeout: 20000 });
  await i.click({ force: true }).catch(() => null);
  try {
    await i.fill(kw, { timeout: 15000 });
  } catch (_) {
    await i.fill(kw, { force: true, timeout: 8000 }).catch(async () => {
      await i.evaluate((el, v) => { el.focus(); el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); }, kw);
    });
  }
  if (how === 'enter') await i.press('Enter');
  else {
    const b = p.locator('.ant-input-search-button, .ant-input-suffix button').first();
    if (await b.count()) await b.click(); else await i.press('Enter');
  }
  await p.waitForTimeout(2000);
}
async function listState(p) {
  const pag = (await p.locator('.ant-pagination').first().innerText().catch(() => '')).replace(/\s+/g, ' ');
  const rows = (await p.locator('.ant-table-tbody tr.ant-table-row').allInnerTexts()).map((t) => t.replace(/\s+/g, ' '));
  const empty = (await p.locator('.ant-table-placeholder, .ant-empty').first().innerText().catch(() => '')).replace(/\s+/g, ' ');
  const m = pag.match(/\/\s*(\d+)/);
  return { pag, n: rows.length, rows, empty, total: m ? Number(m[1]) : null, pages: await p.locator('.ant-pagination-item').count() };
}
const mineOnly = (st, needle) => st.n > 0 && st.rows.every((r) => r.includes(needle));
async function clickRefresh(p) {
  const named = p.locator('button').filter({ hasText: /^\s*Làm mới\s*$/ });
  if (await named.count()) { await named.first().click(); return 'Làm mới'; }
  const aria = p.locator('button[aria-label="Làm mới"], button[aria-label="Reload"], button[aria-label="reload"]');
  if (await aria.count()) { await aria.first().click(); return 'aria'; }
  const ic = p.locator('button .anticon-reload, button .anticon-sync').first();
  if (await ic.count()) { await ic.click(); return 'icon'; }
  return '';
}
async function openAdv(p) {
  const clear = p.getByRole('button', { name: 'Xóa bộ lọc' });
  if (await clear.count() && await clear.first().isVisible().catch(() => false)) return;
  await p.locator('button').filter({ hasText: 'Tìm kiếm nâng cao' }).first().click();
  await p.waitForTimeout(800);
}
async function advSelect(p, label, optionText) {
  await openAdv(p);
  const item = p.locator('.ant-form-item').filter({ has: p.locator('.ant-form-item-label', { hasText: label }) }).first();
  const host = (await item.count()) ? item : p.locator('.ant-select:visible').filter({ hasText: label }).first();
  const inp = host.locator('input').first();
  if (!(await inp.count())) return { ok: false, why: 'không thấy ô ' + label };
  await inp.click({ force: true }); await p.waitForTimeout(500);
  if (optionText) {
    await inp.fill('').catch(() => null); await inp.type(optionText, { delay: 15 }).catch(() => null); await p.waitForTimeout(700);
    const opt = p.locator('.ant-select-dropdown:visible .ant-select-item-option, .ant-select-dropdown:visible .ant-select-tree-title').filter({ hasText: optionText });
    if (!(await opt.count())) { await p.keyboard.press('Escape').catch(() => null); return { ok: false, why: 'không có lựa chọn «' + optionText + '»' }; }
    await opt.first().click();
  }
  await p.waitForTimeout(1500);
  return { ok: true };
}
async function advOptions(p, label) {
  await openAdv(p);
  const item = p.locator('.ant-form-item').filter({ has: p.locator('.ant-form-item-label', { hasText: label }) }).first();
  const inp = ((await item.count()) ? item : p.locator('.ant-select:visible').filter({ hasText: label }).first()).locator('input').first();
  await inp.click({ force: true }); await p.waitForTimeout(600);
  const texts = (await p.locator('.ant-select-dropdown:visible .ant-select-item-option').allInnerTexts()).map((t) => t.replace(/\s+/g, ' ').trim()).filter(Boolean);
  await p.keyboard.press('Escape').catch(() => null); await p.waitForTimeout(300);
  return texts;
}
async function advDate(p, index, val) {
  await openAdv(p);
  const inp = p.locator('.ant-picker:visible input').nth(index);
  if (!(await inp.count())) return '';
  await inp.click(); await inp.fill(''); await inp.type(val, { delay: 20 }); await inp.press('Enter'); await p.waitForTimeout(800);
  await p.locator('h1, h2, h3').filter({ hasText: 'Danh sách phiên họp' }).first().click().catch(() => null);
  return inp.inputValue().catch(() => '');
}
async function draft(p, title, o = {}) {
  const slot = o.start ? o : { ...o, ...nextSlot() };
  let got = await W.openAndFill(p, { title, full: !!o.full, start: slot.start, end: slot.end, phong: o.phong });
  if (o.loai) got.loai2 = await W.pick(p, 'typeId', o.loai);
  if (o.phong) got.phong2 = await W.pick(p, 'locationId', o.phong);
  let toast = await W.clickSave(p, 'Lưu');
  let n = (await W.findLike(admin, title)).filter((m) => m.title === title || m.title.startsWith(title)).length;
  if (!n && /thất bại/i.test(toast)) {
    got = await W.openAndFill(p, { title, full: !!o.full, start: slot.start, end: slot.end, phong: o.phong });
    if (o.loai) await W.pick(p, 'typeId', o.loai);
    if (o.phong) await W.pick(p, 'locationId', o.phong);
    toast = await W.clickSave(p, 'Lưu');
    n = (await W.findLike(admin, title)).length;
  }
  return { title, toast, got, n, fail: n ? '' : ('tạo nháp: ' + (toast || 'không thấy bản ghi')) };
}
const countMine = async (needle) => (await W.findLike(admin, needle.startsWith('QA-AUTOTEST') ? needle : PRE)).filter((m) => m.title.includes(needle)).length;
async function gotoPage(p, n) { await p.locator(`.ant-pagination-item-${n}`).first().click(); await p.waitForTimeout(1600); }
async function headerCheck(p, on) {
  const box = p.locator('.ant-table-thead .ant-checkbox-input').first();
  if (on) await box.check(); else await box.uncheck();
  await p.waitForTimeout(400);
}
const rowChecks = (p) => p.locator('.ant-table-tbody tr.ant-table-row .ant-checkbox-input');

function circuit() {
  if (R.length < 10 || R.length % 10 !== 0) return '';
  for (const c of ['ENV', 'TOOL']) {
    const n = R.filter((x) => x.blockedCause === c).length;
    if (n / R.length > 0.3) return c;
  }
  return '';
}
async function runCase(id, fn) {
  if (!selected(id)) return;
  if (stopped) { rec(id, 'NOT-RUN', 'ngắt mạch ' + stopped + ' — không chạy tiếp case cùng phụ thuộc', null, { blockedCause: stopped }); return; }
  if (SKIP_SEC.has(id)) return;
  if (!ONLY.size && DONE[id]) { rec(id, 'NOT-RUN', `đã có kết quả ${DONE[id].status} tại ${DONE[id].file}`, null); return; }
  let out;
  try {
    out = await Promise.race([fn(), new Promise((_, rj) => setTimeout(() => rj(new Error('quá 6 phút')), 360000))]);
  } catch (e) {
    out = ['BLOCKED', 'lỗi dụng cụ/UI: ' + String(e.message).split('\n')[0].slice(0, 220), null, { blockedCause: 'TOOL' }];
  }
  const [status, actual, evidence, extra] = out;
  const x = extra || {}; let s2 = status;
  const prev = R.length ? R[R.length - 1].actual : '';
  if (actual && actual === prev) { s2 = 'INVALIDATED'; x.hygiene = 'E-01b'; }
  else if (W.isBadSample(actual)) { s2 = 'INVALIDATED'; x.hygiene = 'E-01b'; }
  if ((s2 === 'PASS' || s2 === 'FAIL') && !evidence) { s2 = 'BLOCKED'; x.blockedCause = 'TOOL'; }
  rec(id, s2, actual, evidence, x);
  const br = circuit(); if (br) stopped = br;
}

async function phaseStatic() {
  const p = admin.page; await openList(p); await p.waitForTimeout(800);
  const body = (await p.locator('.ant-layout-content').innerText().catch(() => '')).replace(/\s+/g, ' ');
  const title = await p.title();
  await runCase('HKG_DSP_02', async () => {
    const overflow = await p.evaluate(() => { const el = document.querySelector('.ant-table-content') || document.querySelector('.ant-layout-content'); return el ? el.scrollWidth <= el.clientWidth + 4 : true; });
    const ev = await shot(p, 'HKG_DSP_02', 'ket-qua');
    const dau = /Danh sách phiên họp/.test(body) && /Tìm kiếm nâng cao/.test(body) && /Tiêu đề/.test(body);
    return judge(dau && overflow, `1440×900 · tràn ngang bảng=${!overflow} · có dấu ở nhãn=${dau} · đoạn="${body.slice(0, 140)}"`, ev);
  });
  await runCase('HKG_DSP_03', async () => {
    const sel = (await p.locator('.ant-menu-item-selected').allInnerTexts()).map((t) => t.replace(/\s+/g, ' ').trim());
    const open = await p.locator('.ant-menu-submenu-open').allInnerTexts();
    const ev = await shot(p, 'HKG_DSP_03', 'ket-qua');
    const ok = sel.some((t) => /Phiên họp/.test(t)) && /iMeeting/i.test(title);
    return judge(ok, `mục chọn=${JSON.stringify(sel)} · nhóm đang mở="${(open[0] || '').replace(/\s+/g, ' ').slice(0, 80)}" · tab="${title}"`, ev);
  });
  await runCase('HKG_DSP_04', async () => {
    await p.locator('h1, h2, h3, .ant-page-header').first().click({ force: true }).catch(() => null);
    const seq = [];
    for (let i = 0; i < 8; i++) {
      await p.keyboard.press('Tab');
      seq.push(await p.evaluate(() => { const e = document.activeElement; if (!e) return ''; const o = getComputedStyle(e).outlineStyle; return [e.getAttribute('aria-label') || e.getAttribute('placeholder') || (e.innerText || e.tagName || '').trim().slice(0, 30), o].join('|'); }));
    }
    const ev = await shot(p, 'HKG_DSP_04', 'ket-qua');
    const labels = seq.map((s) => s.split('|')[0]);
    const ok = labels.some((x) => /Tìm kiếm theo tiêu đề/.test(x)) && new Set(labels.filter(Boolean)).size >= 4;
    return judge(ok, `thứ tự Tab=${JSON.stringify(seq)}`, ev);
  });
  await runCase('HKG_DSP_05', async () => {
    await searchBox(p).focus();
    const seq = [];
    for (let i = 0; i < 3; i++) { await p.keyboard.press('Shift+Tab'); seq.push(await p.evaluate(() => { const e = document.activeElement; return (e && (e.getAttribute('aria-label') || e.getAttribute('placeholder') || (e.innerText || '').trim().slice(0, 30))) || ''; })); }
    const ev = await shot(p, 'HKG_DSP_05', 'ket-qua');
    return judge(seq.filter(Boolean).length >= 2 && new Set(seq).size >= 2, `Shift+Tab từ ô tìm=${JSON.stringify(seq)}`, ev);
  });
  await runCase('HKG_DSP_06', async () => {
    const notes = [];
    for (const z of ['0.8', '1.2', '2']) {
      await p.evaluate((zz) => { document.body.style.zoom = zz; }, z); await p.waitForTimeout(400);
      const fit = await p.evaluate(() => { const b = document.querySelector('button'); const t = document.querySelector('.ant-table'); return { btn: !!b, table: !!t, sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }; });
      notes.push(z + ':' + JSON.stringify(fit));
    }
    await p.evaluate(() => { document.body.style.zoom = '1'; });
    const ev = await shot(p, 'HKG_DSP_06', 'ket-qua');
    const ok = notes.every((n) => /"btn":true/.test(n) && /"table":true/.test(n));
    return judge(ok, `zoom 80/120/200 · ${notes.join(' · ')}`, ev);
  });
  await runCase('HKG_DSP_14', async () => {
    const before = (await listState(p)).rows.slice(0, 3).map((r) => r.slice(0, 40));
    const heads = p.locator('.ant-table-thead th'); const n = await heads.count(); const changed = [];
    for (let i = 1; i < Math.min(n, 7); i++) { await heads.nth(i).click().catch(() => null); await p.waitForTimeout(500); const now = (await listState(p)).rows[0] || ''; changed.push((now.slice(0, 24) !== (before[0] || '').slice(0, 24))); }
    const ev = await shot(p, 'HKG_DSP_14', 'ket-qua');
    return spec(`bấm ${changed.length} tiêu đề cột · thứ tự dòng đầu đổi=${JSON.stringify(changed)} · 3 dòng đầu trước=${JSON.stringify(before)} (R-4 sắp xếp: ghi số đo)`, ev);
  });
  await runCase('HKG_DSP_20', async () => {
    const jumper = p.locator('.ant-pagination-options-quick-jumper input');
    if (!(await jumper.count())) { const ev = await shot(p, 'HKG_DSP_20', 'ket-qua'); return ['BLOCKED', 'không thấy ô «Đến trang»', ev, { blockedCause: 'TOOL' }]; }
    const bad = []; const notes = [];
    p.on('pageerror', (e) => bad.push(String(e).slice(0, 80)));
    for (const v of ['0', '-1', '999', 'abc']) {
      await jumper.fill(v); await jumper.press('Enter'); await p.waitForTimeout(1200);
      const st = await listState(p); const five = await p.locator('body').innerText().then((t) => /Internal Server Error|500/.test(t));
      notes.push(`${v}→ trang="${st.pag}" dòng=${st.n} lỗi500=${five}`);
    }
    const ev = await shot(p, 'HKG_DSP_20', 'ket-qua');
    const ok = !bad.length && notes.every((n) => /lỗi500=false/.test(n)) && notes.every((n) => !/dòng=0/.test(n) || /abc/.test(n));
    return judge(ok && !notes.some((n) => /lỗi500=true/.test(n)), notes.join(' · ') + (bad.length ? ' · pageerror=' + bad.join(',') : ''), ev);
  });
  await runCase('HKG_DSP_43', async () => {
    const n0 = (await listState(p)).total; await typeSearch(p, '     '); const st = await listState(p); const ev = await shot(p, 'HKG_DSP_43', 'ket-qua');
    const ok = st.n > 0 && !/không có dữ liệu/i.test(st.empty) && (st.total === n0 || (st.total != null && n0 != null && Math.abs(st.total - n0) <= 3));
    return judge(ok, `trước N=${n0} · sau 5 khoảng trắng N=${st.total} dòng=${st.n} · rỗng="${st.empty}"`, ev);
  });
  await runCase('HKG_DSP_44', async () => {
    await typeSearch(p, 'xyz123khongtontai'); const st = await listState(p); const ev = await shot(p, 'HKG_DSP_44', 'ket-qua');
    const msg = (st.empty + ' ' + (await p.locator('.ant-table-tbody').innerText().catch(() => ''))).replace(/\s+/g, ' ');
    return judge(st.n === 0 && /không có dữ liệu|trống|không tìm thấy/i.test(msg), `0 dòng=${st.n === 0} · chữ="${msg.slice(0, 80)}" (Q-HKG-87 chữ toast đã đóng bằng R-1; chữ lưới rỗng chép nguyên văn)`, ev);
  });
  await runCase('HKG_DSP_47', async () => {
    const errs = []; p.on('pageerror', (e) => errs.push(String(e).slice(0, 60)));
    await typeSearch(p, '"!#$^*[]\\\'{}"?'); const st = await listState(p); const ev = await shot(p, 'HKG_DSP_47', 'ket-qua');
    const body = await p.locator('body').innerText();
    return judge(!errs.length && !/Internal Server Error|\b500\b/.test(body), `dòng=${st.n} · pageerror=${errs.length} · không 5xx`, ev);
  });
  await runCase('HKG_DSP_50', async () => {
    const i = searchBox(p); const max = await i.getAttribute('maxlength'); await i.fill('a'.repeat(500)); await i.press('Enter'); await p.waitForTimeout(1500);
    const len = (await i.inputValue()).length; const st = await listState(p); const ev = await shot(p, 'HKG_DSP_50', 'ket-qua');
    const body = await p.locator('body').innerText();
    if (!max) return spec(`ô tìm không có maxlength · sau khi dán 500 chữ a, ô giữ ${len} ký tự · dòng=${st.n} · 5xx=${/Internal Server Error/.test(body)} (R-4 / Q-HKG-77: không có maxlength thì ghi số đo, không chấm biên)`, ev);
    return judge(len === Number(max) && !/Internal Server Error/.test(body), `maxlength=${max} · ô giữ ${len} · dòng=${st.n}`, ev);
  });
  await runCase('HKG_DSP_55', async () => {
    await openList(p); await openAdv(p);
    const dump = await p.evaluate(() => [...document.querySelectorAll('.ant-form-item')].filter((x) => x.offsetParent && !x.closest('.ant-modal')).map((x) => ((x.querySelector('.ant-form-item-label') || {}).innerText || '').replace(/\s+/g, ' ').trim()).filter(Boolean));
    const clear = await p.getByRole('button', { name: 'Xóa bộ lọc' }).count();
    const ev = await shot(p, 'HKG_DSP_55', 'ket-qua');
    const need = ['Loại phiên họp', 'Địa điểm', 'Trạng thái', 'Thời gian bắt đầu', 'Thời gian kết thúc'];
    const ok = need.every((k) => dump.some((d) => d.includes(k))) && clear > 0;
    return judge(ok, `nhãn ô=${JSON.stringify(dump)} · nút Xóa bộ lọc=${clear}`, ev);
  });
  await runCase('HKG_DSP_59', async () => {
    await openList(p); const opts = await advOptions(p, 'Trạng thái'); const ev = await shot(p, 'HKG_DSP_59', 'ket-qua');
    const uniq = [...new Set(opts)];
    const equiv = (want, alts) => uniq.some((o) => alts.some((a) => o.includes(a))) || uniq.some((o) => o.includes(want));
    const ok = uniq.length === 7 && ['Bản nháp', 'Chờ duyệt', 'Đang diễn ra', 'Công bố', 'Đã hủy'].every((w) => uniq.some((o) => o.includes(w))) && equiv('Hoàn thành', ['Hoàn thành', 'Đã diễn ra']) && equiv('Từ chối', ['Từ chối', 'Bị từ chối']);
    return judge(ok, `droplist Trạng thái (${uniq.length})=${JSON.stringify(uniq)} (Q-HKG-98: chấm theo nhãn UI)`, ev);
  });
  await runCase('HKG_DSP_63', async () => {
    await openList(p); await openAdv(p);
    const typeItem = p.locator('.ant-form-item').filter({ has: p.locator('.ant-form-item-label', { hasText: 'Loại phiên họp' }) }).locator('input').first();
    await typeItem.click({ force: true }); await typeItem.fill('Thường kỳ'); await p.waitForTimeout(800);
    const o1 = (await p.locator('.ant-select-dropdown:visible .ant-select-item-option').allInnerTexts()).map((t) => t.replace(/\s+/g, ' ').trim());
    await p.keyboard.press('Escape');
    const locItem = p.locator('.ant-form-item').filter({ has: p.locator('.ant-form-item-label', { hasText: 'Địa điểm' }) }).locator('input').first();
    await locItem.click({ force: true }); await locItem.fill('Hội đồng'); await p.waitForTimeout(800);
    const o2 = (await p.locator('.ant-select-dropdown:visible .ant-select-item-option').allInnerTexts()).map((t) => t.replace(/\s+/g, ' ').trim());
    const ev = await shot(p, 'HKG_DSP_63', 'ket-qua');
    const ok = o1.length > 0 && o1.every((x) => /Thường kỳ/i.test(x)) && o2.length > 0 && o2.every((x) => /Hội đồng/i.test(x));
    return judge(ok, `gõ «Thường kỳ» → ${JSON.stringify(o1.slice(0, 8))} · gõ «Hội đồng» → ${JSON.stringify(o2.slice(0, 8))}`, ev);
  });
  await runCase('HKG_DSP_66', async () => {
    await openList(p); const a = await advDate(p, 0, W.fmtD(dayOffset(2, 9))); const b = await advDate(p, 1, W.fmtD(dayOffset(1, 9)));
    const st = await listState(p); const err = (await p.locator('.ant-form-item-explain-error').allInnerTexts()).join(' | '); const ev = await shot(p, 'HKG_DSP_66', 'ket-qua');
    return spec(`bắt đầu=${a} (ngày kia) · kết thúc=${b} (ngày mai) · dòng=${st.n} · N=${st.total} · lỗi="${err}" (R-4 đóng Q-HKG-103 nhưng không chốt nghĩa lọc lệch ngày — ghi số đo)`, ev);
  });
  await runCase('HKG_DSP_68', async () => {
    await openList(p); await openAdv(p); const inp = p.locator('.ant-picker:visible input').first();
    const before = await inp.inputValue().catch(() => ''); await inp.click(); await inp.fill(''); await inp.type('32-04-2026', { delay: 20 }); await inp.press('Tab'); await p.waitForTimeout(800);
    const after = await inp.inputValue().catch(() => ''); const err = (await p.locator('.ant-form-item-explain-error, .ant-message-notice').allInnerTexts()).join(' | ');
    const ev = await shot(p, 'HKG_DSP_68', 'ket-qua');
    const silent = after === '' && !err;
    return judge(!silent && (err || after === '32-04-2026' || after === before), `trước="${before}" · sau="${after}" · báo="${err}"`, ev);
  });
  await runCase('HKG_DSP_70', async () => {
    await openList(p); const n0 = (await listState(p)).total; await typeSearch(p, 'QA'); await openAdv(p);
    await advSelect(p, 'Trạng thái', 'Bản nháp'); const during = (await listState(p)).total;
    await p.getByRole('button', { name: 'Xóa bộ lọc' }).first().click(); await p.waitForTimeout(1500);
    const kw = await searchBox(p).inputValue().catch(() => ''); const stLab = await advOptions(p, 'Trạng thái').catch(() => []); const after = (await listState(p)).total;
    const ev = await shot(p, 'HKG_DSP_70', 'ket-qua');
    const statusEmpty = !(await p.locator('.ant-form-item').filter({ hasText: 'Trạng thái' }).innerText().catch(() => '')).includes('Bản nháp');
    return judge(kw === '' && statusEmpty && after != null && during != null && after >= during, `N trước=${n0} · đang lọc=${during} · sau xóa=${after} · từ khóa="${kw}" · trạng thái còn «Bản nháp»=${!statusEmpty}`, ev);
  });
  await runCase('HKG_DSP_71', async () => {
    await openList(p); const sel = await advSelect(p, 'Trạng thái', 'Bản nháp');
    if (!sel.ok) { const ev = await shot(p, 'HKG_DSP_71', 'ket-qua'); return ['BLOCKED', sel.why, ev, { blockedCause: 'TOOL' }]; }
    await p.locator('button').filter({ hasText: 'Tìm kiếm nâng cao' }).first().click(); await p.waitForTimeout(500);
    await p.locator('button').filter({ hasText: 'Tìm kiếm nâng cao' }).first().click(); await p.waitForTimeout(600);
    const txt = (await p.locator('.ant-form-item').filter({ hasText: 'Trạng thái' }).innerText().catch(() => '')).replace(/\s+/g, ' ');
    const ev = await shot(p, 'HKG_DSP_71', 'ket-qua');
    return judge(/Bản nháp/.test(txt), `sau đóng/mở panel, ô Trạng thái="${txt}" (R-2: giữ giá trị trong phiên)`, ev);
  });
  await runCase('HKG_DSP_72', async () => {
    await openList(p); const rows = p.locator('.ant-table-tbody tr.ant-table-row'); const n = Math.min(await rows.count(), 3);
    if (!n) { const ev = await shot(p, 'HKG_DSP_72', 'ket-qua'); return ['BLOCKED', 'lưới không có dòng để đọc nút hành động', ev, { blockedCause: 'DATA' }]; }
    const got = [];
    for (let i = 0; i < n; i++) got.push(await rows.nth(i).locator('button').evaluateAll((bs) => bs.map((b) => b.getAttribute('aria-label') || '').filter(Boolean)));
    const ev = await shot(p, 'HKG_DSP_72', 'ket-qua');
    const need = ['Quản trị', 'Sao chép', 'Sửa', 'Xóa'];
    return judge(got.every((g) => need.every((x) => g.includes(x))), `nút ${n} dòng=${JSON.stringify(got)}`, ev);
  });
  await runCase('HKG_DSP_37', async () => {
    await openList(p); const hit = []; const on = (r) => { if (r.url().includes('odata/Meetings')) hit.push(r.status()); };
    p.on('response', on); let how = '';
    for (let i = 0; i < 5; i++) { how = await clickRefresh(p); await p.waitForTimeout(700); }
    p.off('response', on); const st = await listState(p); const ev = await shot(p, 'HKG_DSP_37', 'ket-qua');
    if (!how) return ['BLOCKED', 'không thấy nút «Làm mới» (không có chữ, aria-label, icon reload)', ev, { blockedCause: 'TOOL' }];
    const bad = hit.filter((s) => s >= 400);
    return judge(hit.length <= 5 && !bad.length && st.n >= 0 && !/Internal Server Error/.test(await p.locator('body').innerText()), `cách bấm=${how} · request odata/Meetings=${hit.length} · mã=${JSON.stringify(hit)} · dòng=${st.n}`, ev);
  });
  await runCase('HKG_DSP_36', async () => {
    await openList(p); const n = await rowChecks(p).count();
    if (n < 2) { const ev = await shot(p, 'HKG_DSP_36', 'ket-qua'); return ['BLOCKED', `trang có ${n} dòng, cần ít nhất 2 để check`, ev, { blockedCause: 'DATA' }]; }
    await rowChecks(p).nth(0).check(); await rowChecks(p).nth(1).check();
    const how = await clickRefresh(p); await p.waitForTimeout(1500);
    const left = await p.locator('.ant-table-tbody .ant-checkbox-checked').count(); const ev = await shot(p, 'HKG_DSP_36', 'ket-qua');
    if (!how) return ['BLOCKED', 'không thấy nút Làm mới sau khi đã check 2 dòng', ev, { blockedCause: 'TOOL' }];
    return judge(left === 0, `sau Làm mới còn ${left} dòng được check (R-3: bỏ check)`, ev);
  });
  await runCase('HKG_DSP_88', async () => {
    const notes = [];
    for (const [w, h] of [[768, 1024], [375, 812]]) {
      await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(600);
      const fit = await p.evaluate(() => ({ rows: document.querySelectorAll('.ant-table-tbody tr.ant-table-row').length, btn: !!document.querySelector('button') }));
      notes.push(`${w}x${h}:${JSON.stringify(fit)}`); await shot(p, 'HKG_DSP_88', `vp-${w}`);
    }
    await p.setViewportSize({ width: 1440, height: 900 });
    const ev = await shot(p, 'HKG_DSP_88', 'ket-qua');
    return spec(`viewport ${notes.join(' · ')} (R-15: mobile/tablet ghi nhận, không chấm Fail)`, ev);
  });
  await runCase('HKG_DSP_89', async () => {
    const ev = await shot(p, 'HKG_DSP_89', 'ket-qua');
    return ['BLOCKED', 'lượt này chỉ có Chromium (Playwright). Edge và Firefox không mở được trong runner — không có bằng chứng 3 trình duyệt (R-15). Chromium 1440 đã mở được «Danh sách phiên họp».', ev, { blockedCause: 'TOOL' }];
  });
  await runCase('HKG_DSP_90', async () => {
    await openList(p);
    const icons = await p.locator('.ant-table-tbody button').evaluateAll((bs) => bs.slice(0, 12).map((b) => ({ al: b.getAttribute('aria-label'), tx: (b.innerText || '').trim() })));
    const missing = icons.filter((b) => !b.al && !b.tx).length; const ev = await shot(p, 'HKG_DSP_90', 'ket-qua');
    return spec(`nút biểu tượng dòng (tối đa 12)=${JSON.stringify(icons)} · thiếu cả aria-label lẫn chữ=${missing} (R-15: WCAG ghi nhận, không chấm Fail). Không chạy Lighthouse.`, ev);
  });
}

async function phaseSearch() {
  if (!['HKG_DSP_39', 'HKG_DSP_40', 'HKG_DSP_41', 'HKG_DSP_42', 'HKG_DSP_45', 'HKG_DSP_46', 'HKG_DSP_49', 'HKG_DSP_51', 'HKG_DSP_52', 'HKG_DSP_53', 'HKG_DSP_54', 'HKG_DSP_10', 'HKG_DSP_48', 'HKG_DSP_13'].some(selected)) return;
  const p = admin.page;
  const t39 = T('DSP_39', ' Giao ban tuần'); const t40 = T('DSP_40', ' Họp rà soát'); const t41 = T('DSP_41');
  const t45 = T('DSP_45'); const t10raw = (T('DSP_10') + ' '); const t10 = (t10raw + 'Họp '.repeat(200)).slice(0, 500);
  const t48 = `QA-AUTOTEST ${TOKEN} DSP-48`;
  const made = {};
  for (const [k, title, extra] of [['39', t39], ['40', t40], ['41', t41], ['45', t45], ['48', t48], ['10', t10]]) {
    const c = await draft(p, title, extra || {}); made[k] = c; if (c.fail) console.log('tạo', k, c.fail);
  }
  const need = (k, id) => async () => { if (made[k].fail) return ['BLOCKED', made[k].fail, await shot(p, id, 'ket-qua'), { blockedCause: 'TOOL' }]; return null; };

  await runCase('HKG_DSP_39', async () => {
    const pre = await need('39', 'HKG_DSP_39')(); if (pre) return pre;
    await typeSearch(p, `${TOKEN} DSP_39`); const a = await listState(p);
    await typeSearch(p, 'Giao ban tuần'); const b = await listState(p); const ev = await shot(p, 'HKG_DSP_39', 'ket-qua');
    const ok = a.rows.some((r) => r.includes(t39)) && b.rows.some((r) => r.includes(t39)) && b.rows.every((r) => /Giao ban tuần/.test(r));
    return judge(ok, `tìm «${TOKEN} DSP_39» → ${a.n} dòng · tìm «Giao ban tuần» → ${b.n} dòng, mọi dòng chứa chuỗi=${b.rows.every((r) => /Giao ban tuần/.test(r))}`, ev);
  });
  await runCase('HKG_DSP_40', async () => {
    const pre = await need('40', 'HKG_DSP_40')(); if (pre) return pre;
    await typeSearch(p, 'Hop ra soat'); const st = await listState(p); const ev = await shot(p, 'HKG_DSP_40', 'ket-qua');
    return spec(`tìm không dấu «Hop ra soat» → ${st.n} dòng · có phiên có dấu của lượt này=${st.rows.some((r) => r.includes(t40))} (R-4: phân biệt dấu thì ghi số đo, không chấm)`, ev);
  });
  await runCase('HKG_DSP_41', async () => {
    const pre = await need('41', 'HKG_DSP_41')(); if (pre) return pre;
    await typeSearch(p, `${TOKEN} dsp_41`.toLowerCase()); const a = await listState(p);
    await typeSearch(p, t41); const b = await listState(p); const ev = await shot(p, 'HKG_DSP_41', 'ket-qua');
    return judge(a.rows.some((r) => r.includes(TOKEN) && /DSP_41/i.test(r)) && b.rows.some((r) => r.includes(t41)), `chữ thường → ${a.n} dòng · đúng chuỗi → ${b.n} dòng (R-4: không phân biệt HOA/thường)`, ev);
  });
  await runCase('HKG_DSP_42', async () => {
    const pre = await need('41', 'HKG_DSP_42')(); if (pre) return pre;
    await typeSearch(p, `   ${t41}   `); const st = await listState(p); const ev = await shot(p, 'HKG_DSP_42', 'ket-qua');
    return judge(st.rows.some((r) => r.includes(t41)) && st.rows.every((r) => r.includes(t41) || r.includes(TOKEN)), `từ khóa có khoảng trắng → ${st.n} dòng chứa đúng phiên=${st.rows.some((r) => r.includes(t41))} (R-4: có cắt khoảng trắng)`, ev);
  });
  await runCase('HKG_DSP_45', async () => {
    const pre = await need('45', 'HKG_DSP_45')(); if (pre) return pre;
    await typeSearch(p, t45, 'enter'); const st = await listState(p); const ev = await shot(p, 'HKG_DSP_45', 'ket-qua');
    return judge(st.n >= 1 && st.rows.every((r) => r.includes(t45)), `Enter → ${st.n} dòng · đúng phiên=${st.rows.some((r) => r.includes(t45))}`, ev);
  });
  await runCase('HKG_DSP_46', async () => {
    const pre = await need('45', 'HKG_DSP_46')(); if (pre) return pre;
    await typeSearch(p, t45, 'icon'); const st = await listState(p); const ev = await shot(p, 'HKG_DSP_46', 'ket-qua');
    return judge(st.rows.some((r) => r.includes(t45)), `bấm kính lúp → ${st.n} dòng · có phiên=${st.rows.some((r) => r.includes(t45))}`, ev);
  });
  await runCase('HKG_DSP_49', async () => {
    const pre = await need('45', 'HKG_DSP_49')(); if (pre) return pre;
    await openList(p); await admin.ctx.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => null);
    await p.evaluate(async (t) => { await navigator.clipboard.writeText(t); }, t45);
    const i = searchBox(p); await i.focus(); await p.keyboard.press('Control+A'); await p.keyboard.press('Control+V'); await i.press('Enter'); await p.waitForTimeout(2000);
    const st = await listState(p); const ev = await shot(p, 'HKG_DSP_49', 'ket-qua');
    return judge(st.rows.some((r) => r.includes(t45)), `dán Ctrl+V → ${st.n} dòng · có phiên=${st.rows.some((r) => r.includes(t45))}`, ev);
  });
  if (RUN_SEC) await runCase('HKG_DSP_51', async () => {
    const errs = [];
    p.on('pageerror', (e) => errs.push(String(e).slice(0, 80)));
    await typeSearch(p, '<b>x</b><img src=x onerror=alert(1)>');
    const st = await listState(p);
    const injected = await p.evaluate(() => !!document.querySelector('img[src="x"]'));
    const ev = await shot(p, 'HKG_DSP_51', 'ket-qua');
    return judge(!injected && !errs.length, `lane security · từ khóa thẻ HTML → ${st.n} dòng · <img src=x> trong DOM=${injected} · pageerror=${errs.length}`, ev);
  });
  await runCase('HKG_DSP_52', async () => {
    const pre = await need('45', 'HKG_DSP_52')(); if (pre) return pre;
    await typeSearch(p, t45); await p.reload({ waitUntil: 'domcontentloaded' }); await p.waitForTimeout(2000);
    const kw = await searchBox(p).inputValue().catch(() => ''); const st = await listState(p); const ev = await shot(p, 'HKG_DSP_52', 'ket-qua');
    return judge(kw === '', `sau F5 từ khóa="${kw}" · N=${st.total} (R-3: F5 về mặc định, mất từ khóa)`, ev);
  });
  await runCase('HKG_DSP_53', async () => {
    const pre = await need('45', 'HKG_DSP_53')(); if (pre) return pre;
    await openList(p); const n0 = (await listState(p)).total; await typeSearch(p, t45); const mid = await listState(p);
    await searchBox(p).fill(''); await searchBox(p).press('Enter'); await p.waitForTimeout(1800); const after = await listState(p); const ev = await shot(p, 'HKG_DSP_53', 'ket-qua');
    return judge(mid.rows.some((r) => r.includes(t45)) && after.total != null && n0 != null && after.total >= n0 && after.n > mid.n, `N trước=${n0} · khi lọc dòng=${mid.n} · sau xóa từ khóa N=${after.total} dòng=${after.n}`, ev);
  });
  await runCase('HKG_DSP_54', async () => {
    const pre = await need('45', 'HKG_DSP_54')(); if (pre) return pre;
    await typeSearch(p, 'Phòng họp Hội đồng Nhân dân'); const a = await listState(p);
    await typeSearch(p, 'Phiên họp Thường kỳ UBND'); const b = await listState(p); const ev = await shot(p, 'HKG_DSP_54', 'ket-qua');
    const leak = a.rows.some((r) => r.includes(t45)) || b.rows.some((r) => r.includes(t45));
    return judge(!leak, `tìm tên phòng: phiên DSP_45 lọt=${a.rows.some((r) => r.includes(t45))} (${a.n} dòng) · tìm tên loại: lọt=${b.rows.some((r) => r.includes(t45))} (${b.n} dòng)`, ev);
  });
  await runCase('HKG_DSP_10', async () => {
    const pre = await need('10', 'HKG_DSP_10')(); if (pre) return pre;
    await typeSearch(p, T('DSP_10')); const cell = p.locator('.ant-table-tbody tr.ant-table-row').first().locator('td').nth(1);
    const m = await cell.evaluate((e) => { const tb = e.closest('table') || e.closest('.ant-table'); const r = e.getBoundingClientRect(); const tr = tb ? tb.getBoundingClientRect() : { width: 0 }; const tip = e.getAttribute('title') || (e.querySelector('[title]') || {}).title || ''; return { w: Math.round(r.width), tw: Math.round(tr.width), h: Math.round(r.height), len: (e.innerText || '').length, tip: tip.slice(0, 40), overflow: getComputedStyle(e).textOverflow }; }).catch(() => null);
    await cell.hover().catch(() => null); await p.waitForTimeout(500);
    const tip = await p.locator('.ant-tooltip:visible').innerText().catch(() => ''); const ev = await shot(p, 'HKG_DSP_10', 'ket-qua');
    const saved = (await W.findLike(admin, T('DSP_10')))[0];
    const ok = m && m.w > 0 && m.w < m.tw && m.h < 160;
    return judge(!!ok, `tiêu đề gửi dài ${t10.length} · lưu thực tế dài ${(saved && saved.title || '').length} · ô=${JSON.stringify(m)} · tooltip="${(tip || '').slice(0, 40)}"`, ev);
  });
  await runCase('HKG_DSP_48', async () => {
    const pre = await need('48', 'HKG_DSP_48')(); if (pre) return pre;
    await typeSearch(p, `${TOKEN} DSP%48`); const a = await listState(p);
    await typeSearch(p, `${TOKEN} DSP_48`); const b = await listState(p); const ev = await shot(p, 'HKG_DSP_48', 'ket-qua');
    const hit = (st) => st.rows.some((r) => r.includes('DSP-48'));
    return judge(!hit(a) && !hit(b), `tìm DSP%48 → dòng chứa DSP-48=${hit(a)} (${a.n} dòng) · tìm DSP_48 → chứa DSP-48=${hit(b)} (${b.n} dòng) (R-4: % và _ là ký tự thường)`, ev);
  });
  await runCase('HKG_DSP_13', async () => {
    await openList(p); const how = await clickRefresh(p); await p.waitForTimeout(1500); const st = await listState(p); const ev = await shot(p, 'HKG_DSP_13', 'ket-qua');
    const first = (st.rows[0] || '').slice(0, 80);
    return spec(`Làm mới=${how || 'không thấy nút'} · dòng đầu="${first}" · phiên vừa tạo DSP_10 đứng đầu=${first.includes(T('DSP_10').slice(0, 24))} (R-4: thứ tự mặc định ghi số đo, không chấm)`, ev);
  });
}

const SEED_TYPES = ['Phiên họp Thường kỳ UBND', 'Phiên họp Chuyên đề'];
const SEED_ROOM = 'Phòng họp Ban Thường vụ (Phòng 101)';
async function ensureNamed(p, key, name) {
  const set = key === 'types' ? 'MeetingTypes' : 'MeetingRooms';
  const read = async () => ((((await admin.api('GET', `/odata/${set}?$top=100&$orderby=creationTime desc`)).json || {}).value) || []);
  const hit = (rows) => rows.some((x) => Object.values(x).some((v) => v === name));
  if (hit(await read())) return 'có sẵn';
  const route = key === 'types' ? '/admin/meetings/types' : '/admin/meetings/rooms';
  const field = key === 'types' ? '#name' : '#meetingRoomName';
  await p.goto(W.BASE + route, { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(1500);
  await p.locator('button').filter({ hasText: /^\s*Thêm mới\s*$/ }).last().click();
  await p.waitForTimeout(800);
  await p.locator(field).fill(name);
  const toastP = p.waitForSelector('.ant-message-notice, .ant-notification-notice', { timeout: 8000 }).then(async (el) => (await el.innerText()).replace(/\s+/g, ' ').trim()).catch(() => '');
  await p.locator('.ant-modal button, .ant-drawer button').filter({ hasText: /^\s*Lưu\s*$/ }).last().click();
  const toast = await toastP;
  await p.waitForTimeout(1200);
  const ok = hit(await read());
  console.log('seed', key, name, ok ? 'ok' : toast);
  if (!ok) throw new Error('không seed được ' + name + ': ' + String(toast).slice(0, 120));
  return 'đã tạo';
}
async function ensureFilterCatalog(p) {
  for (const name of SEED_TYPES) await ensureNamed(p, 'types', name);
  await ensureNamed(p, 'rooms', SEED_ROOM);
  await openList(p);
}

async function phasePages() {
  if (!['HKG_DSP_17', 'HKG_DSP_15', 'HKG_DSP_18', 'HKG_DSP_19', 'HKG_DSP_21', 'HKG_DSP_23', 'HKG_DSP_24', 'HKG_DSP_25', 'HKG_DSP_27', 'HKG_DSP_28', 'HKG_DSP_29', 'HKG_DSP_30', 'HKG_DSP_26', 'HKG_DSP_32', 'HKG_DSP_22'].some(selected)) return;
  const p = admin.page; const titles = [];
  for (let i = 0; i < 11; i++) {
    const title = T(PAGE_KEY, ' ' + String(i).padStart(2, '0'));
    const c = await draft(p, title); titles.push({ title, ok: !c.fail, toast: c.toast });
    if (c.fail) break;
  }
  const ready = titles.filter((t) => t.ok).length === 11;
  const gate = async (id) => { if (ready) return null; const ev = await shot(p, id, 'ket-qua'); return ['BLOCKED', `dựng 11 phiên phân trang được ${titles.filter((t) => t.ok).length}/11 · ${titles.find((t) => !t.ok)?.toast || ''}`, ev, { blockedCause: 'TOOL' }]; };
  const filterPool = async () => {
  await typeSearch(p, `${TOKEN} ${PAGE_KEY}`);
  const sel = p.locator('.ant-pagination-options .ant-select').first();
  const cur = (await sel.innerText().catch(() => '')).replace(/\s+/g, ' ');
  if (await sel.count() && !/^10\b/.test(cur)) {
    await sel.click(); await p.waitForTimeout(300);
    await p.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: /^10/ }).first().click().catch(() => null);
    await p.waitForTimeout(1200);
  }
  return listState(p);
};

  await runCase('HKG_DSP_17', async () => {
    const g = await gate('HKG_DSP_17'); if (g) return g;
    const a = await filterPool(); const ev1 = await shot(p, 'HKG_DSP_17', 'trang-1');
    if (!mineOnly(a, TOKEN)) return ['BLOCKED', `trang 1 có dòng không thuộc TOKEN này (${a.n} dòng) — không đo lẫn phiên agent khác`, ev1, { blockedCause: 'TOOL' }];
    await gotoPage(p, 2); const b = await listState(p); const ev = await shot(p, 'HKG_DSP_17', 'ket-qua');
    return judge(a.n === 10 && /1-10 \/ 11/.test(a.pag) && b.n === 1 && mineOnly(b, TOKEN), `trang1=${a.n} «${a.pag}» · trang2=${b.n} «${b.pag}»`, ev);
  });
  await runCase('HKG_DSP_15', async () => {
    const g = await gate('HKG_DSP_15'); if (g) return g;
    const a = await filterPool(); const ev = await shot(p, 'HKG_DSP_15', 'ket-qua');
    return spec(`lọc 11 phiên của lượt này · nhãn="${a.pag}" · dòng trang 1=${a.n} · số trang=${a.pages} (R-4: cỡ trang mặc định ghi số đo, không chấm)`, ev);
  });
  await runCase('HKG_DSP_18', async () => {
    const g = await gate('HKG_DSP_18'); if (g) return g;
    await filterPool();
    const prevDis = await p.locator('.ant-pagination-prev').first().evaluate((e) => e.className.includes('disabled') || e.getAttribute('aria-disabled') === 'true');
    await gotoPage(p, 2);
    const nextDis = await p.locator('.ant-pagination-next').first().evaluate((e) => e.className.includes('disabled') || e.getAttribute('aria-disabled') === 'true');
    const ev = await shot(p, 'HKG_DSP_18', 'ket-qua');
    return judge(prevDis && nextDis, `trang 1 [‹] disable=${prevDis} · trang cuối [›] disable=${nextDis}`, ev);
  });
  await runCase('HKG_DSP_19', async () => {
    const g = await gate('HKG_DSP_19'); if (g) return g;
    await filterPool(); const sel = p.locator('.ant-pagination-options .ant-select').first();
    await sel.click(); await p.waitForTimeout(400);
    const sizes = (await p.locator('.ant-select-dropdown:visible .ant-select-item-option').allInnerTexts()).map((t) => t.replace(/\s+/g, ' ').trim());
    await p.keyboard.press('Escape');
    const notes = []; let ok = true;
    for (const s of sizes) {
      const num = parseInt(s, 10); if (!num) continue;
      await sel.click(); await p.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: s }).first().click(); await p.waitForTimeout(1500);
      const st = await listState(p); const expect = Math.min(num, 11); if (st.n !== expect) ok = false; notes.push(`${s}→${st.n}/${expect}`);
    }
    const ev = await shot(p, 'HKG_DSP_19', 'ket-qua');
    return judge(ok && notes.length > 0, `mức=${JSON.stringify(sizes)} · ${notes.join(' · ')} (tổng 11 phiên TOKEN này)`, ev);
  });
  await runCase('HKG_DSP_21', async () => {
    const g = await gate('HKG_DSP_21'); if (g) return g;
    await filterPool(); await advSelect(p, 'Trạng thái', 'Bản nháp'); await gotoPage(p, 2);
    const kw = await searchBox(p).inputValue(); const stLab = (await p.locator('.ant-form-item').filter({ hasText: 'Trạng thái' }).innerText().catch(() => '')).replace(/\s+/g, ' ');
    const b = await listState(p); const ev = await shot(p, 'HKG_DSP_21', 'ket-qua');
    return judge(kw.includes(TOKEN) && /Bản nháp/.test(stLab) && b.n === 1 && mineOnly(b, TOKEN), `trang 2 từ khóa giữ=${kw.includes(TOKEN)} · trạng thái="${stLab}" · dòng=${b.n}`, ev);
  });
  await runCase('HKG_DSP_23', async () => {
    const g = await gate('HKG_DSP_23'); if (g) return g;
    const st = await filterPool(); if (!mineOnly(st, TOKEN)) return ['BLOCKED', 'trang lọc còn dòng ngoài TOKEN', await shot(p, 'HKG_DSP_23', 'ket-qua'), { blockedCause: 'TOOL' }];
    await headerCheck(p, true); const n = await p.locator('.ant-table-tbody .ant-checkbox-checked').count(); const ev = await shot(p, 'HKG_DSP_23', 'ket-qua');
    return judge(n === st.n && st.n === 10, `check Tất cả → ${n}/${st.n} dòng trang hiện tại`, ev);
  });
  await runCase('HKG_DSP_24', async () => {
    const g = await gate('HKG_DSP_24'); if (g) return g;
    await filterPool(); await headerCheck(p, true); await headerCheck(p, false);
    const n = await p.locator('.ant-table-tbody .ant-checkbox-checked').count(); const ev = await shot(p, 'HKG_DSP_24', 'ket-qua');
    return judge(n === 0, `bỏ Tất cả → còn ${n} dòng check`, ev);
  });
  await runCase('HKG_DSP_25', async () => {
    const g = await gate('HKG_DSP_25'); if (g) return g;
    await filterPool(); await rowChecks(p).first().check(); await p.waitForTimeout(300);
    const ind = await p.locator('.ant-table-thead .ant-checkbox-indeterminate').count(); const ev = await shot(p, 'HKG_DSP_25', 'ket-qua');
    return judge(ind === 1, `check 1 dòng → indeterminate=${ind === 1}`, ev);
  });
  await runCase('HKG_DSP_27', async () => {
    const g = await gate('HKG_DSP_27'); if (g) return g;
    await filterPool(); await headerCheck(p, true); await rowChecks(p).first().uncheck(); await p.waitForTimeout(300);
    const ind = await p.locator('.ant-table-thead .ant-checkbox-indeterminate').count(); const ev = await shot(p, 'HKG_DSP_27', 'ket-qua');
    return judge(ind === 1, `bỏ 1 dòng khi đang chọn hết → indeterminate=${ind === 1}`, ev);
  });
  await runCase('HKG_DSP_28', async () => {
    const g = await gate('HKG_DSP_28'); if (g) return g;
    await filterPool(); await headerCheck(p, false);
    const before = await countMine(`${TOKEN} ${PAGE_KEY}`);
    const del = p.locator('button').filter({ hasText: /^\s*Xóa\s*$/ }).first();
    const vis = await del.isVisible().catch(() => false); const dis = vis ? await del.isDisabled().catch(() => false) : null;
    let toast = ''; if (vis && !dis) { await del.click(); await p.waitForTimeout(800); toast = (await p.locator('.ant-popover:visible, .ant-modal-container:visible, .ant-message-notice').last().innerText().catch(() => '')).replace(/\s+/g, ' '); await p.keyboard.press('Escape').catch(() => null); }
    const after = await countMine(`${TOKEN} ${PAGE_KEY}`); const ev = await shot(p, 'HKG_DSP_28', 'ket-qua');
    return judge(after === before, `nút Xóa hiện=${vis} disabled=${dis} · toast/popup="${toast.slice(0, 120)}" · phiên DSP_17 trước/sau=${before}/${after}`, ev);
  });
  await runCase('HKG_DSP_29', async () => {
    const g = await gate('HKG_DSP_29'); if (g) return g;
    await filterPool(); await headerCheck(p, true); await gotoPage(p, 2);
    const n2 = await p.locator('.ant-table-tbody .ant-checkbox-checked').count(); const ev = await shot(p, 'HKG_DSP_29', 'ket-qua');
    return judge(n2 === 0, `Tất cả ở trang 1 · sang trang 2 còn check=${n2} (R-3: chỉ trang hiện tại)`, ev);
  });
  await runCase('HKG_DSP_30', async () => {
    const g = await gate('HKG_DSP_30'); if (g) return g;
    await filterPool(); await rowChecks(p).nth(0).check(); await rowChecks(p).nth(1).check(); await gotoPage(p, 2); await gotoPage(p, 1);
    const n = await p.locator('.ant-table-tbody .ant-checkbox-checked').count(); const ev = await shot(p, 'HKG_DSP_30', 'ket-qua');
    return judge(n === 0, `quay lại trang 1 còn check=${n} (R-3: không giữ check)`, ev);
  });
  const tA = T('DSP_26', ' A'); const tB = T('DSP_26', ' B');
  const d26 = await draft(p, tA); const d26b = d26.fail ? d26 : await draft(p, tB);
  await runCase('HKG_DSP_26', async () => {
    if (d26.fail || d26b.fail) return ['BLOCKED', d26.fail || d26b.fail, await shot(p, 'HKG_DSP_26', 'ket-qua'), { blockedCause: 'TOOL' }];
    await typeSearch(p, `${TOKEN} DSP_26`); const st = await listState(p);
    if (st.n !== 2 || !mineOnly(st, TOKEN)) return ['BLOCKED', `lọc DSP_26 được ${st.n} dòng, không đủ đúng 2 dòng của TOKEN`, await shot(p, 'HKG_DSP_26', 'ket-qua'), { blockedCause: 'TOOL' }];
    await rowChecks(p).nth(0).check(); await rowChecks(p).nth(1).check(); await p.waitForTimeout(300);
    const all = await p.locator('.ant-table-thead .ant-checkbox-checked').count(); const ev = await shot(p, 'HKG_DSP_26', 'ket-qua');
    return judge(all === 1, `check đủ 2/2 dòng → ô Tất cả checked=${all === 1}`, ev);
  });
  await runCase('HKG_DSP_32', async () => {
    if (d26.fail || d26b.fail) return ['BLOCKED', 'không có 2 phiên DSP_26 để thử Hủy xóa', await shot(p, 'HKG_DSP_32', 'ket-qua'), { blockedCause: 'TOOL' }];
    await typeSearch(p, `${TOKEN} DSP_26`); const before = await countMine(`${TOKEN} DSP_26`);
    await rowChecks(p).nth(0).check(); await rowChecks(p).nth(1).check();
    await p.locator('button').filter({ hasText: /^\s*Xóa\s*$/ }).first().click(); await p.waitForTimeout(800);
    const pop = (await p.locator('.ant-popover:visible, .ant-modal-container:visible').last().innerText().catch(() => '')).replace(/\s+/g, ' ');
    await p.locator('.ant-popover:visible button, .ant-modal-container:visible button').filter({ hasText: /^\s*Hủy\s*$/ }).last().click(); await p.waitForTimeout(1000);
    const after = await countMine(`${TOKEN} DSP_26`); const ev = await shot(p, 'HKG_DSP_32', 'ket-qua');
    return judge(after === before && before === 2, `popup="${pop.slice(0, 140)}" · còn ${after}/${before}`, ev);
  });
  await runCase('HKG_DSP_22', async () => {
    const g = await gate('HKG_DSP_22'); if (g) return g;
    await filterPool(); await gotoPage(p, 2); const st = await listState(p);
    if (st.n !== 1 || !mineOnly(st, TOKEN)) return ['BLOCKED', `trang 2 có ${st.n} dòng, không xóa khi chưa chắc là dòng của TOKEN`, await shot(p, 'HKG_DSP_22', 'ket-qua'), { blockedCause: 'TOOL' }];
    await p.locator('.ant-table-tbody tr.ant-table-row').first().locator('button[aria-label="Xóa"]').click();
    const toast = (await dialog(p, null)).toast; await p.waitForTimeout(1200);
    const back = await listState(p); const left = await countMine(`${TOKEN} ${PAGE_KEY}`); const ev = await shot(p, 'HKG_DSP_22', 'ket-qua');
    return judge(/1-10 \/ 10/.test(back.pag) && back.n === 10 && left === 10, `toast="${toast}" · sau xóa "${back.pag}" dòng=${back.n} · API còn ${left}`, ev);
  });
}

async function phaseFilters() {
  if (!['HKG_DSP_56', 'HKG_DSP_57', 'HKG_DSP_58', 'HKG_DSP_64', 'HKG_DSP_65', 'HKG_DSP_67', 'HKG_DSP_69', 'HKG_DSP_34', 'HKG_DSP_35'].some(selected)) return;
  const p = admin.page;
  if (['HKG_DSP_56', 'HKG_DSP_57', 'HKG_DSP_69'].some(selected)) {
    try { await ensureFilterCatalog(p); } catch (e) { console.log('seed fail', e.message); FP.seedFail = String(e.message).slice(0, 200); }
  }
  if (!selected('HKG_DSP_56')) { /* bỏ dựng khi không chọn */ } else {
  const a56 = T('DSP_56', ' A'); const b56 = T('DSP_56', ' B');
  const cA = await draft(p, a56, { loai: 'Phiên họp Thường kỳ UBND' });
  const cB = cA.fail ? cA : await draft(p, b56, { loai: 'Phiên họp Chuyên đề' });
  await runCase('HKG_DSP_56', async () => {
    if (cA.fail || cB.fail || !cB.got.loai2) return ['BLOCKED', `A="${cA.toast}" · B="${cB.toast}" · chọn được Chuyên đề=${!!(cB.got && cB.got.loai2)}`, await shot(p, 'HKG_DSP_56', 'ket-qua'), { blockedCause: 'DATA' }];
    await typeSearch(p, `${TOKEN} DSP_56`); const sel = await advSelect(p, 'Loại phiên họp', 'Phiên họp Chuyên đề');
    const st = await listState(p); const ev = await shot(p, 'HKG_DSP_56', 'ket-qua');
    if (!sel.ok) return ['BLOCKED', sel.why, ev, { blockedCause: 'TOOL' }];
    return judge(st.n === 1 && st.rows[0].includes(b56) && /Chuyên đề/.test(st.rows[0]), `còn ${st.n} dòng · "${(st.rows[0] || '').slice(0, 120)}"`, ev);
  });
  }
  if (selected('HKG_DSP_57')) {
  const a57 = T('DSP_57', ' A'); const b57 = T('DSP_57', ' B');
  const rA = await draft(p, a57);
  const rB = rA.fail ? rA : await draft(p, b57, { phong: SEED_ROOM });
  await runCase('HKG_DSP_57', async () => {
    if (rA.fail || rB.fail || !(rB.got && rB.got.phong2)) return ['BLOCKED', `A="${rA.toast}" · B="${rB.toast}" · chọn được phòng Ban Thường vụ=${!!(rB.got && rB.got.phong2)}`, await shot(p, 'HKG_DSP_57', 'ket-qua'), { blockedCause: 'DATA' }];
    await typeSearch(p, `${TOKEN} DSP_57`); const sel = await advSelect(p, 'Địa điểm', SEED_ROOM);
    const st = await listState(p); const ev = await shot(p, 'HKG_DSP_57', 'ket-qua');
    if (!sel.ok) return ['BLOCKED', sel.why, ev, { blockedCause: 'TOOL' }];
    return judge(st.n === 1 && st.rows[0].includes(b57), `còn ${st.n} dòng · "${(st.rows[0] || '').slice(0, 140)}"`, ev);
  });
  }
  if (selected('HKG_DSP_58')) {
  const n58 = T('DSP_58', ' NHAP'); const c58 = T('DSP_58', ' CD');
  const dN = await draft(p, n58); const dC = dN.fail ? dN : await draft(p, c58);
  let gui58 = '';
  if (!dC.fail) gui58 = await W.guiDuyet(p, c58);
  await runCase('HKG_DSP_58', async () => {
    if (dN.fail || dC.fail) return ['BLOCKED', dN.fail || dC.fail, await shot(p, 'HKG_DSP_58', 'ket-qua'), { blockedCause: 'TOOL' }];
    await typeSearch(p, `${TOKEN} DSP_58`); const sel = await advSelect(p, 'Trạng thái', 'Bản nháp');
    const st = await listState(p); const ev = await shot(p, 'HKG_DSP_58', 'ket-qua');
    if (!sel.ok) return ['BLOCKED', sel.why, ev, { blockedCause: 'TOOL' }];
    return judge(st.n === 1 && st.rows[0].includes('NHAP') && /Bản nháp/.test(st.rows[0]), `Gửi Duyệt CD="${gui58}" · còn ${st.n} dòng · "${(st.rows[0] || '').slice(0, 120)}"`, ev);
  });
  }
  if (selected('HKG_DSP_64')) {
  const a64 = T('DSP_64', ' A'); const b64 = T('DSP_64', ' B');
  const kA = await draft(p, a64, { start: dayOffset(1, 9), end: dayOffset(1, 11) });
  const kB = kA.fail ? kA : await draft(p, b64, { start: dayOffset(2, 9), end: dayOffset(2, 11) });
  await runCase('HKG_DSP_64', async () => {
    if (kA.fail || kB.fail) return ['BLOCKED', kA.fail || kB.fail, await shot(p, 'HKG_DSP_64', 'ket-qua'), { blockedCause: 'TOOL' }];
    await typeSearch(p, `${TOKEN} DSP_64`); const v = await advDate(p, 0, W.fmtD(dayOffset(2, 9))); const st = await listState(p); const ev = await shot(p, 'HKG_DSP_64', 'ket-qua');
    return spec(`ô Thời gian bắt đầu="${v}" · dòng còn=${st.n} · A=${st.rows.some((r) => r.includes(' DSP_64 A') || r.includes('DSP_64 A'))} · B=${st.rows.some((r) => /DSP_64 B/.test(r))} (nghĩa lọc chưa được R-4 chốt — ghi số đo)`, ev);
  });
  }
  if (selected('HKG_DSP_65')) {
  const a65 = T('DSP_65', ' A'); const b65 = T('DSP_65', ' B');
  const eA = await draft(p, a65, { start: dayOffset(1, 9), end: dayOffset(1, 11) });
  const eB = eA.fail ? eA : await draft(p, b65, { start: dayOffset(2, 9), end: dayOffset(2, 11) });
  await runCase('HKG_DSP_65', async () => {
    if (eA.fail || eB.fail) return ['BLOCKED', eA.fail || eB.fail, await shot(p, 'HKG_DSP_65', 'ket-qua'), { blockedCause: 'TOOL' }];
    await typeSearch(p, `${TOKEN} DSP_65`); const v = await advDate(p, 1, W.fmtD(dayOffset(1, 9))); const st = await listState(p); const ev = await shot(p, 'HKG_DSP_65', 'ket-qua');
    return spec(`ô Thời gian kết thúc="${v}" · dòng còn=${st.n} · A=${st.rows.some((r) => /DSP_65 A/.test(r))} · B=${st.rows.some((r) => /DSP_65 B/.test(r))}`, ev);
  });
  }
  if (selected('HKG_DSP_67')) {
  const t67 = T('DSP_67');
  const d67 = await draft(p, t67, { start: dayOffset(1, 9), end: dayOffset(1, 11) });
  await runCase('HKG_DSP_67', async () => {
    if (d67.fail) return ['BLOCKED', d67.fail, await shot(p, 'HKG_DSP_67', 'ket-qua'), { blockedCause: 'TOOL' }];
    await typeSearch(p, t67); const d = W.fmtD(dayOffset(1, 9)); await advDate(p, 0, d); await advDate(p, 1, d);
    const st = await listState(p); const ev = await shot(p, 'HKG_DSP_67', 'ket-qua');
    return judge(st.rows.some((r) => r.includes(t67)), `lọc đúng ngày mai ${d} → ${st.n} dòng · có phiên=${st.rows.some((r) => r.includes(t67))}`, ev);
  });
  }
  if (selected('HKG_DSP_69')) {
  const a69 = T('DSP_69', ' A'); const b69 = T('DSP_69', ' B'); const c69 = T('DSP_69', ' C');
  const xA = await draft(p, a69, { loai: 'Phiên họp Thường kỳ UBND' });
  const xB = xA.fail ? xA : await draft(p, b69, { loai: 'Phiên họp Chuyên đề' });
  const xC = xB.fail ? xB : await draft(p, c69, { loai: 'Phiên họp Thường kỳ UBND' });
  let gui69 = ''; if (!xC.fail) gui69 = await W.guiDuyet(p, c69);
  await runCase('HKG_DSP_69', async () => {
    if (xA.fail || xB.fail || xC.fail) return ['BLOCKED', xA.fail || xB.fail || xC.fail, await shot(p, 'HKG_DSP_69', 'ket-qua'), { blockedCause: 'TOOL' }];
    await typeSearch(p, `${TOKEN} DSP_69`);
    const s1 = await advSelect(p, 'Loại phiên họp', 'Phiên họp Thường kỳ UBND');
    const s2 = await advSelect(p, 'Trạng thái', 'Bản nháp');
    const st = await listState(p); const ev = await shot(p, 'HKG_DSP_69', 'ket-qua');
    if (!s1.ok || !s2.ok) return ['BLOCKED', (s1.why || s2.why || 'không chọn được bộ lọc') + ` · Gửi Duyệt C="${gui69}"`, ev, { blockedCause: 'TOOL' }];
    return judge(st.n === 1 && /DSP_69 A/.test(st.rows[0] || ''), `Gửi Duyệt C="${gui69}" · còn ${st.n} dòng · "${(st.rows[0] || '').slice(0, 120)}"`, ev);
  });
  }
  if (selected('HKG_DSP_34')) {
  const t34 = T('DSP_34'); const d34 = await draft(p, t34);
  await runCase('HKG_DSP_34', async () => {
    if (d34.fail) return ['BLOCKED', d34.fail, await shot(p, 'HKG_DSP_34', 'ket-qua'), { blockedCause: 'TOOL' }];
    await typeSearch(p, t34); const sel = await advSelect(p, 'Trạng thái', 'Bản nháp'); const how = await clickRefresh(p); await p.waitForTimeout(1500);
    const kw = await searchBox(p).inputValue(); const lab = (await p.locator('.ant-form-item').filter({ hasText: 'Trạng thái' }).innerText().catch(() => '')).replace(/\s+/g, ' ');
    const st = await listState(p); const ev = await shot(p, 'HKG_DSP_34', 'ket-qua');
    if (!how) return ['BLOCKED', 'không thấy nút Làm mới', ev, { blockedCause: 'TOOL' }];
    if (!sel.ok) return ['BLOCKED', sel.why, ev, { blockedCause: 'TOOL' }];
    return judge(kw === t34 && /Bản nháp/.test(lab) && st.n === 1 && st.rows[0].includes(t34), `sau Làm mới từ khóa giữ=${kw === t34} · "${lab}" · dòng=${st.n}`, ev);
  });
  }
  if (selected('HKG_DSP_35')) {
  const t35 = T('DSP_35'); const d35 = await draft(p, t35);
  await runCase('HKG_DSP_35', async () => {
    if (d35.fail) return ['BLOCKED', d35.fail, await shot(p, 'HKG_DSP_35', 'ket-qua'), { blockedCause: 'TOOL' }];
    await typeSearch(p, t35);
    const p2 = await admin.ctx.newPage(); await p2.goto(W.BASE + '/admin/meetings', { waitUntil: 'domcontentloaded' }); await p2.waitForTimeout(2000);
    const gui = await W.guiDuyet(p2, t35); await p2.close().catch(() => null);
    const how = await clickRefresh(p); await p.waitForTimeout(1500); const st = await listState(p); const ev = await shot(p, 'HKG_DSP_35', 'ket-qua');
    return judge(/Chờ duyệt/.test(st.rows.join(' ')), `tab 2 Gửi Duyệt="${gui}" · Làm mới=${how || 'không thấy'} · dòng="${(st.rows[0] || '').slice(0, 140)}"`, ev);
  });
  }
}

async function panelAction(title, label) {
  const p = admin.page;
  await W.searchTitle(p, title);
  const row = W.rowOf(p, title).first();
  if (!(await row.count())) return 'không thấy dòng để bấm ' + label;
  await row.locator('button[aria-label="Quản trị"]').click();
  await p.waitForTimeout(2500);
  const btn = p.locator('button').filter({ hasText: new RegExp('^\\s*' + label + '\\s*$') });
  if (!(await btn.count())) return 'không thấy «' + label + '»';
  const w = W.watch(p);
  await btn.first().click();
  await p.waitForTimeout(800);
  const pop = p.locator('.ant-modal-container:visible, .ant-popover:visible');
  if (await pop.count()) { const d = await dialog(p, null); return d.toast || d.text || ('đã bấm ' + label); }
  const toast = await w;
  await p.waitForTimeout(1500);
  return toast || ('đã bấm ' + label);
}
async function phaseLife() {
  if (!['HKG_DSP_60', 'HKG_DSP_11', 'HKG_DSP_12', 'HKG_DSP_33', 'HKG_DSP_74', 'HKG_DSP_75', 'HKG_DSP_76', 'HKG_DSP_81'].some(selected)) return;
  const p = admin.page; const q = quanly.page;
  const tag = async (code, up) => {
    const title = T('DSP_60', ' ' + code);
    try {
      const timed = up === 'live' || up === 'done';
      const start = timed ? new Date(Date.now() + 2 * 60000) : null;
      const c = await draft(p, title, timed ? { full: true, start, end: new Date(start.getTime() + 40 * 60000) } : { full: code === 'CB' || code === 'DH' });
      if (c.fail) return { code, title, fail: c.fail };
      if (up === 'draft') return { code, title, status: 'Bản nháp' };
      const g = await W.guiDuyet(p, title); if (up === 'pending') return { code, title, toast: g, status: 'Chờ duyệt' };
      if (up === 'reject') {
        await W.openEdit(q, title); await q.locator('.meeting-config-footer-actions button, ' + W.MODAL + ' button').filter({ hasText: /^\s*Từ chối\s*$/ }).last().click();
        const d = await dialog(q, 'QA-AUTOTEST từ chối DSP_60'); return { code, title, toast: d.toast, status: 'Từ chối' };
      }
      const cb = await W.congBo(quanly, title);
      if (!/thành công/i.test(cb)) return { code, title, fail: 'công bố: ' + cb };
      if (up === 'cancel') {
        await W.openEdit(p, title); await p.locator('.meeting-config-footer-actions button, ' + W.MODAL + ' button').filter({ hasText: 'Hủy phiên họp' }).last().click();
        const d = await dialog(p, 'QA-AUTOTEST hủy DSP_60'); return { code, title, toast: d.toast, status: 'Đã hủy' };
      }
      if (!timed) return { code, title, toast: cb, status: 'Công bố' };
      const wait = start.getTime() - Date.now() + 20000;
      if (wait > 0) await p.waitForTimeout(wait);
      const st = await panelAction(title, 'Bắt đầu phiên họp');
      const live = (await W.findLike(admin, title)).find((m) => m.title === title);
      if (!live || Number(live.status) !== 2) return { code, title, fail: 'sau Bắt đầu status=' + (live ? live.status : 'không thấy') + ' · ' + st };
      if (up === 'live') return { code, title, toast: st, status: 'Đang diễn ra' };
      const en = await panelAction(title, 'Kết thúc phiên họp');
      const done = (await W.findLike(admin, title)).find((m) => m.title === title);
      if (!done || Number(done.status) !== 3) return { code, title, fail: 'sau Kết thúc status=' + (done ? done.status : 'không thấy') + ' · ' + en };
      return { code, title, toast: en, status: 'Hoàn thành' };
    } catch (e) {
      return { code, title, fail: String(e.message).split('\n')[0].slice(0, 180) };
    }
  };
  const built = [];
  const lifeOn = ['HKG_DSP_60', 'HKG_DSP_11', 'HKG_DSP_12'].some(selected);
  if (lifeOn) for (const [code, up] of [['CD', 'pending'], ['CB', 'published'], ['DDR', 'live'], ['HT', 'done'], ['TC', 'reject'], ['DH', 'cancel']]) built.push(await tag(code, up));
  const nhap = lifeOn && selected('HKG_DSP_11') ? await draft(p, T('DSP_11')) : { fail: 'không dựng', title: T('DSP_11') };
  await runCase('HKG_DSP_60', async () => {
    const lines = [];
    for (const b of built) {
      if (b.fail) { lines.push(b.code + ':KHÔNG DỰNG ' + b.fail); continue; }
      const filterName = b.status === 'Từ chối' ? 'Từ chối' : b.status === 'Hoàn thành' ? 'Hoàn thành' : b.status;
      await typeSearch(p, b.title); const sel = await advSelect(p, 'Trạng thái', filterName);
      const st = await listState(p);
      const alt = b.status === 'Từ chối' ? /Từ chối|Bị từ chối/ : b.status === 'Hoàn thành' ? /Hoàn thành|Đã diễn ra/ : new RegExp(b.status);
      lines.push(`${b.code}:${sel.ok && st.n === 1 && alt.test(st.rows[0] || '') ? 'đúng' : 'lệch'} dòng=${st.n} "${(st.rows[0] || '').slice(0, 60)}"`);
    }
    const ev = await shot(p, 'HKG_DSP_60', 'ket-qua');
    if (built.some((b) => b.fail)) return ['BLOCKED', lines.join(' · '), ev, { blockedCause: 'TOOL' }];
    return judge(lines.every((l) => /:đúng/.test(l)), lines.join(' · '), ev);
  });
  await runCase('HKG_DSP_11', async () => {
    const labels = [];
    if (!nhap.fail) { await typeSearch(p, nhap.title); const st = await listState(p); labels.push('NHAP:' + ((st.rows[0] || '').match(/Bản nháp|Chờ duyệt|Công bố|Từ chối|Đã hủy|Hoàn thành|Đang diễn ra/) || ['?'])[0]); }
    else labels.push('NHAP:KHÔNG DỰNG');
    for (const b of built) {
      if (b.fail) { labels.push(b.code + ':KHÔNG DỰNG'); continue; }
      await typeSearch(p, b.title); const st = await listState(p);
      const m = (st.rows[0] || '').match(/Bản nháp|Chờ duyệt|Đang diễn ra|Hoàn thành|Đã diễn ra|Công bố|Từ chối|Bị từ chối|Đã hủy/);
      labels.push(b.code + ':' + (m ? m[0] : 'không đọc được'));
    }
    const ev = await shot(p, 'HKG_DSP_11', 'ket-qua');
    const text = labels.join(' · ');
    if (labels.some((l) => /KHÔNG DỰNG|không đọc được/.test(l))) return ['BLOCKED', `nhãn lưới=${text}`, ev, { blockedCause: 'TOOL' }];
    const ok = /NHAP:Bản nháp/.test(text) && /CD:Chờ duyệt/.test(text) && /CB:Công bố/.test(text) && /DDR:Đang diễn ra/.test(text) && /DH:Đã hủy/.test(text) && /TC:(Từ chối|Bị từ chối)/.test(text) && /HT:(Hoàn thành|Đã diễn ra)/.test(text);
    return judge(ok, `nhãn lưới=${text} (Q-HKG-98: Từ chối/Bị từ chối và Hoàn thành/Đã diễn ra đều được nhận)`, ev);
  });
  await runCase('HKG_DSP_12', async () => {
    const colors = [];
    for (const b of built) {
      if (b.fail) continue; await typeSearch(p, b.title);
      const c = await p.locator('.ant-table-tbody tr.ant-table-row .ant-tag, .ant-table-tbody tr.ant-table-row').first().evaluate((e) => { const t = e.querySelector('.ant-tag') || e; const s = getComputedStyle(t); return s.color + '/' + s.backgroundColor; }).catch(() => '');
      colors.push(b.code + ':' + c);
    }
    const ev = await shot(p, 'HKG_DSP_12', 'ket-qua');
    const uniq = new Set(colors.map((x) => x.split(':')[1]));
    return spec(`màu nhãn đo được=${colors.join(' · ')} · số màu khác nhau=${uniq.size} (bảng màu spec không chốt — ghi số đo)`, ev);
  });
  if (selected('HKG_DSP_33')) {
  const nh = T('DSP_33', ' NHAP'); const cb = T('DSP_33', ' CB');
  const dNh = await draft(p, nh); let dCb = dNh.fail ? dNh : await draft(p, cb, { full: true });
  if (!dCb.fail) { const g = await W.guiDuyet(p, cb); const c = await W.congBo(quanly, cb); dCb = { ...dCb, toast: c, gui: g, fail: /thành công/i.test(c) ? '' : ('công bố: ' + c) }; }
  await runCase('HKG_DSP_33', async () => {
    if (dNh.fail || dCb.fail) return ['BLOCKED', dNh.fail || dCb.fail, await shot(p, 'HKG_DSP_33', 'ket-qua'), { blockedCause: 'TOOL' }];
    await typeSearch(p, `${TOKEN} DSP_33`); const st = await listState(p);
    if (st.n < 2 || !mineOnly(st, TOKEN)) return ['BLOCKED', `lưới DSP_33 có ${st.n} dòng, không xóa hàng loạt khi chưa chắc chỉ TOKEN này`, await shot(p, 'HKG_DSP_33', 'ket-qua'), { blockedCause: 'TOOL' }];
    await headerCheck(p, true); await p.locator('button').filter({ hasText: /^\s*Xóa\s*$/ }).first().click(); await p.waitForTimeout(700);
    const pop = (await p.locator('.ant-popover:visible, .ant-modal-container:visible').last().innerText().catch(() => '')).replace(/\s+/g, ' ');
    const d = await dialog(p, null); await openList(p); await typeSearch(p, `${TOKEN} DSP_33`); const after = await listState(p);
    const apiNh = await countMine(nh); const apiCb = await countMine(cb); const ev = await shot(p, 'HKG_DSP_33', 'ket-qua');
    const pubKept = apiCb === 1 && !(after.rows.some((r) => r.includes(cb)) && /Bản nháp/.test(after.rows.find((r) => r.includes(cb)) || ''));
    return judge(apiNh === 0 && apiCb === 1, `popup="${pop.slice(0, 140)}" · toast="${d.toast}" · nháp còn API=${apiNh} · công bố còn API=${apiCb} · lưới="${after.rows.map((r) => r.slice(0, 50)).join(' || ')}" (R-7: xóa phần được phép, giữ bản bị chặn)`, ev);
  });
  }
  const need74 = ['HKG_DSP_74', 'HKG_DSP_75'].some(selected);
  const t74 = T('DSP_74'); const d74 = need74 ? await draft(p, t74) : { fail: '' };
  await runCase('HKG_DSP_74', async () => {
    if (d74.fail) return ['BLOCKED', d74.fail, await shot(p, 'HKG_DSP_74', 'ket-qua'), { blockedCause: 'TOOL' }];
    await typeSearch(p, t74); await W.rowOf(p, t74).first().locator('button[aria-label="Quản trị"]').click(); await p.waitForTimeout(2500);
    const url = new URL(p.url()); const panel = (await p.locator('body').innerText()).replace(/\s+/g, ' ');
    const ev = await shot(p, 'HKG_DSP_74', 'ket-qua');
    const tabsOk = /Tài liệu/.test(panel) && /Thành phần/.test(panel);
    return judge(url.searchParams.has('administrationMeetingId') && panel.includes(t74.slice(0, 30)) && tabsOk, `URL=${url.pathname + url.search} · có tiêu đề phiên=${panel.includes(TOKEN)} · tab thấy Tài liệu/Thành phần=${tabsOk}`, ev);
  });
  await runCase('HKG_DSP_75', async () => {
    if (d74.fail) return ['BLOCKED', d74.fail, await shot(p, 'HKG_DSP_75', 'ket-qua'), { blockedCause: 'TOOL' }];
    const id = new URL(p.url()).searchParams.get('administrationMeetingId');
    await p.reload({ waitUntil: 'domcontentloaded' }); await p.waitForTimeout(2500);
    const url = new URL(p.url()); const panel = (await p.locator('body').innerText()).includes(t74.slice(0, 24));
    const ev = await shot(p, 'HKG_DSP_75', 'ket-qua');
    return judge(url.searchParams.get('administrationMeetingId') === id && panel, `sau F5 id=${url.searchParams.get('administrationMeetingId')} · khớp id cũ=${url.searchParams.get('administrationMeetingId') === id} · còn chữ phiên=${panel}`, ev);
  });
  await runCase('HKG_DSP_76', async () => {
    const notes = [];
    for (const gid of ['00000000-0000-0000-0000-000000000001', 'abc']) {
      await p.goto(W.BASE + '/admin/meetings?administrationMeetingId=' + gid, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(2000);
      const body = (await p.locator('.ant-layout-content').innerText().catch(() => '')).replace(/\s+/g, ' ');
      notes.push(`${gid}: lộ TOKEN=${body.includes(TOKEN)} · 5xx=${/Internal Server Error|Exception/.test(body)}`);
    }
    const ev = await shot(p, 'HKG_DSP_76', 'ket-qua');
    return judge(notes.every((n) => /lộ TOKEN=false/.test(n) && /5xx=false/.test(n)), notes.join(' · '), ev);
  });
  const t81 = T('DSP_81'); let d81 = { fail: '' }; let cb81 = '';
  if (selected('HKG_DSP_81')) { d81 = await draft(p, t81, { full: true }); if (!d81.fail) { await W.guiDuyet(p, t81); cb81 = await W.congBo(quanly, t81); } }
  await runCase('HKG_DSP_81', async () => {
    if (d81.fail || !/thành công/i.test(cb81)) return ['BLOCKED', d81.fail || ('công bố: ' + cb81), await shot(p, 'HKG_DSP_81', 'ket-qua'), { blockedCause: 'TOOL' }];
    const u = await W.session(browser, 'ho_tro');
    await typeSearch(u.page, t81); const st = await listState(u.page); const ev1 = await shot(u.page, 'HKG_DSP_81', 'danh-sach');
    await u.page.goto(W.BASE + '/admin/meetings/scheduler', { waitUntil: 'domcontentloaded' }); await u.page.waitForTimeout(3000);
    const cal = (await u.page.locator('body').innerText()).includes(t81); const ev = await shot(u.page, 'HKG_DSP_81', 'ket-qua');
    await u.ctx.close();
    return judge(st.n === 0 && cal, `danh sách ho_tro=${st.n} dòng · lịch cá nhân chứa tiêu đề=${cal} (D-32 Q-HKG-94: danh sách 0, xem ở lịch)`, ev || ev1);
  });
}

async function catalogForm(p, route, name, inactive) {
  await p.goto(W.BASE + route, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(2000);
  await p.locator('button').filter({ hasText: /^\s*Thêm mới\s*$/ }).first().click(); await p.waitForTimeout(1500);
  const nameInp = p.locator('.ant-modal:visible #name, .ant-modal:visible input').first();
  await nameInp.fill(name);
  if (inactive) {
    const sel = p.locator('.ant-modal:visible .ant-select').last(); await sel.click(); await p.waitForTimeout(400);
    const opt = p.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: 'Không hoạt động' }).first();
    if (await opt.count()) await opt.click(); else return { toast: 'không có lựa chọn Không hoạt động', ok: false };
  }
  const w = W.watch(p); await p.locator('.ant-modal:visible button').filter({ hasText: /^\s*Lưu\s*$/ }).last().click();
  const toast = await w; await p.waitForTimeout(1500);
  return { toast, ok: /thành công/i.test(toast) };
}
async function delCatalog(p, route, name) {
  await p.goto(W.BASE + route, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(1500);
  const box = searchBox(p); if (await box.count()) { await box.fill(name); await box.press('Enter'); await p.waitForTimeout(1500); }
  let left = 0;
  for (let i = 0; i < 5; i++) {
    const row = p.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: name });
    if (!(await row.count())) break;
    await row.first().locator('button[aria-label="Xóa"]').click(); await p.waitForTimeout(600); await dialog(p, null); await p.waitForTimeout(1200);
  }
  left = await p.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: name }).count();
  return left;
}

async function phaseCatalog() {
  if (!selected('HKG_DSP_61') && !selected('HKG_DSP_62')) return;
  const p = admin.page;
  const loai = T('DSP_61', ' LOAI');
  const cat = await catalogForm(p, '/admin/meetings/types', loai, true);
  await runCase('HKG_DSP_61', async () => {
    if (!cat.ok) return ['BLOCKED', 'không tạo được loại Không hoạt động: ' + cat.toast, await shot(p, 'HKG_DSP_61', 'ket-qua'), { blockedCause: 'TOOL' }];
    await openList(p); const opts = await advOptions(p, 'Loại phiên họp');
    const typed = [];
    const inp = p.locator('.ant-form-item').filter({ hasText: 'Loại phiên họp' }).locator('input').first();
    if (await inp.count()) { await inp.click({ force: true }); await inp.fill('DSP_61'); await p.waitForTimeout(800); typed.push(...(await p.locator('.ant-select-dropdown:visible .ant-select-item-option').allInnerTexts())); await p.keyboard.press('Escape').catch(() => null); }
    const ev = await shot(p, 'HKG_DSP_61', 'ket-qua');
    const shown = opts.some((o) => o.includes(loai)) || typed.some((o) => o.includes('DSP_61'));
    return judge(!shown, `toast tạo="${cat.toast}" · gõ DSP_61 thấy=${JSON.stringify(typed.map((t) => t.replace(/\s+/g, ' ').trim()).slice(0, 6))} (R-7: Không hoạt động không xuất hiện ở ô chọn)`, ev);
  });
  const phong = T('DSP_62', ' PH-A');
  const room = await catalogForm(p, '/admin/meetings/rooms', phong, false);
  let meet = { fail: room.ok ? '' : 'không có phòng' };
  if (room.ok) meet = await draft(p, T('DSP_62'), { phong });
  await runCase('HKG_DSP_62', async () => {
    if (!room.ok || meet.fail) return ['BLOCKED', `phòng="${room.toast}" · phiên="${meet.fail || meet.toast}"`, await shot(p, 'HKG_DSP_62', 'ket-qua'), { blockedCause: 'TOOL' }];
    await p.goto(W.BASE + '/admin/meetings/rooms', { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(1500);
    const box = searchBox(p); await box.fill(phong); await box.press('Enter'); await p.waitForTimeout(1200);
    const row = p.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: phong });
    if (!(await row.count())) return ['BLOCKED', 'không thấy phòng vừa tạo để đổi trạng thái', await shot(p, 'HKG_DSP_62', 'ket-qua'), { blockedCause: 'TOOL' }];
    await row.first().locator('button[aria-label="Sửa"]').click(); await p.waitForTimeout(1200);
    const sels = p.locator('.ant-modal:visible .ant-select'); const dis = await sels.last().evaluate((e) => e.className.includes('disabled') || !!e.querySelector('input:disabled')).catch(() => false);
    let changed = false;
    if (!dis) { await sels.last().click(); const opt = p.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: 'Không hoạt động' }).first(); if (await opt.count()) { await opt.click(); changed = true; await p.locator('.ant-modal:visible button').filter({ hasText: /^\s*Lưu\s*$/ }).last().click(); await p.waitForTimeout(1500); } }
    await openList(p);
    const inp = p.locator('.ant-form-item').filter({ hasText: 'Địa điểm' }).locator('input').first();
    let typed = [];
    if (await inp.count()) { await openAdv(p); await inp.click({ force: true }); await inp.fill('DSP_62'); await p.waitForTimeout(800); typed = (await p.locator('.ant-select-dropdown:visible .ant-select-item-option').allInnerTexts()).map((t) => t.replace(/\s+/g, ' ').trim()); }
    const ev = await shot(p, 'HKG_DSP_62', 'ket-qua');
    if (dis || !changed) return spec(`ô Trạng thái phòng bị khóa hoặc không đổi được (đã gán phiên)=disabled:${dis} · gõ DSP_62 trong bộ lọc → ${JSON.stringify(typed.slice(0, 6))}`, ev);
    return judge(!typed.some((t) => t.includes('DSP_62') || t.includes(phong)), `đã chuyển Không hoạt động · bộ lọc Địa điểm gõ DSP_62 → ${JSON.stringify(typed.slice(0, 6))} (R-7)`, ev);
  });
  cleanup.push({ catalog: 'sẽ dọn ở finally', loai, phong });
  FP._catalog = { loai, phong };
}

async function cleanupAll() {
  if (!admin) return;
  const log = [];
  try {
    let left = await W.findLike(admin, PRE);
    for (const m of left) {
      if (m.status === 4 || m.status === 'ANNOUNCED') {
        try {
          await W.openEdit(admin.page, m.title);
          const btn = admin.page.locator('.meeting-config-footer-actions button, ' + W.MODAL + ' button').filter({ hasText: 'Hủy phiên họp' });
          if (await btn.count()) { await btn.last().click(); const d = await dialog(admin.page, 'QA-AUTOTEST dọn ' + TOKEN); log.push({ step: 'ui-cancel', title: m.title, toast: d.toast }); }
          else log.push({ step: 'no-cancel-btn', title: m.title });
        } catch (e) { log.push({ step: 'ui-cancel-err', title: m.title, e: String(e.message).slice(0, 100) }); }
      }
    }
    await W.sweepApi(admin, PRE, log);
    left = await W.findLike(admin, PRE);
    if (FP._catalog) {
      const roomsLeft = await delCatalog(admin.page, '/admin/meetings/rooms', FP._catalog.phong);
      const typesLeft = await delCatalog(admin.page, '/admin/meetings/types', FP._catalog.loai);
      log.push({ step: 'catalog', roomsLeft, typesLeft });
      FP.catalogCon = { roomsLeft, typesLeft };
    }
    const again = (await W.findLike(admin, 'QA-AUTOTEST ')).filter((m) => m.title.includes(TOKEN));
    FP.sotSauDon = again.length;
    FP.sotTieuDe = again.map((m) => m.title);
    cleanup.push({ token: TOKEN, left: again.length, log });
  } catch (e) {
    cleanup.push({ token: TOKEN, error: String(e.message).slice(0, 180) });
    FP.sotSauDon = null;
  }
}

async function phaseLogout() {
  if (!selected('HKG_DSP_87')) return;
  if (R.some((r) => r.id === 'HKG_DSP_87')) return;
  if (!browser || stopped === 'ENV') { rec('HKG_DSP_87', 'NOT-RUN', 'không chạy đăng xuất vì cổng môi trường chưa đạt', null); return; }
  if (DONE.HKG_DSP_87) { rec('HKG_DSP_87', 'NOT-RUN', `đã có kết quả ${DONE.HKG_DSP_87.status} tại ${DONE.HKG_DSP_87.file}`, null); return; }
  try {
    const s = await W.session(browser, 'admin_A');
    const p1 = s.page; await openList(p1);
    const p2 = await s.ctx.newPage(); await p2.goto(W.BASE + '/admin', { waitUntil: 'domcontentloaded' }); await p2.waitForTimeout(1500);
    const user = p2.locator('.ant-layout-header .ant-dropdown-trigger, .ant-pro-global-header-avatar, header [class*=avatar]').last();
    if (await user.count()) await user.click(); else await p2.locator('header').locator('text=/admin|QA-AUTOTEST/').last().click().catch(() => null);
    await p2.waitForTimeout(500);
    const out = p2.locator('.ant-dropdown-menu-item, button, a').filter({ hasText: /Đăng xuất|Logout/ }).first();
    if (!(await out.count())) { const ev = await shot(p1, 'HKG_DSP_87', 'ket-qua'); rec('HKG_DSP_87', 'BLOCKED', 'không thấy nút Đăng xuất trên tab thứ hai', ev, { blockedCause: 'TOOL' }); await s.ctx.close(); return; }
    await out.click(); await p2.waitForTimeout(2000);
    const how = await clickRefresh(p1); await p1.waitForTimeout(2500);
    const url = new URL(p1.url()).pathname; const rows = await p1.locator('.ant-table-tbody tr.ant-table-row').count();
    const ev = await shot(p1, 'HKG_DSP_87', 'ket-qua');
    const ok = /login|auth/i.test(url) && rows === 0;
    rec('HKG_DSP_87', ok ? 'PASS' : 'FAIL', `sau đăng xuất tab 2, tab 1 Làm mới=${how || 'không thấy nút, đã chờ'} · URL=${url} · dòng lưới=${rows}`, ev);
    await s.ctx.close();
  } catch (e) {
    rec('HKG_DSP_87', 'BLOCKED', 'lỗi dụng cụ khi đăng xuất: ' + String(e.message).slice(0, 180), null, { blockedCause: 'TOOL' });
  }
}
function fillMissing() {
  for (let i = 2; i <= 90; i++) {
    const id = 'HKG_DSP_' + String(i).padStart(2, '0');
    if (!selected(id) || SKIP_SEC.has(id) || R.some((r) => r.id === id)) continue;
    if (DONE[id]) rec(id, 'NOT-RUN', `đã có kết quả ${DONE[id].status} tại ${DONE[id].file}`, null);
    else rec(id, 'NOT-RUN', stopped ? ('ngắt mạch ' + stopped) : 'không chạy tới case này', null, stopped ? { blockedCause: stopped } : {});
  }
}

function writeReport() {
  const by = (s) => R.filter((r) => r.status === s).map((r) => r.id);
  const lines = [];
  lines.push('# Báo cáo kiểm thử — HKG · Phiên họp - Danh sách (phần còn thiếu)');
  lines.push('');
  lines.push('## Dấu vân tay môi trường');
  lines.push(`- URL đã bắn vào: ${FP.urlHit || FP.url}`);
  lines.push(`- Commit / phiên bản: ${FP.commit} | Tài khoản: admin_A, quan_ly, ho_tro`);
  lines.push(`- Thời điểm: ${FP.start} → ${FP.end || ''}`);
  lines.push(`- Run ID: ${W.RUN_ID} | TOKEN dọn: ${TOKEN} | Môi trường: stag`);
  lines.push(`- Cổng dụng cụ đo: ${FP.selfTest || ''} | Cổng môi trường: ${FP.envGate || ''} | Vệ sinh dữ liệu: ${R.some((r) => r.status === 'INVALIDATED') ? 'INVALIDATED' : 'SẠCH'}`);
  lines.push(`- Tiến độ: ${R.length} dòng kết quả · PASS ${by('PASS').length} · FAIL ${by('FAIL').length} · BLOCKED ${by('BLOCKED').length} · NOT-RUN ${by('NOT-RUN').length} · INVALIDATED ${by('INVALIDATED').length}`);
  lines.push('- Phân tầng: T2 (Playwright) · Lane: ui · Không chạy security/XSS/SQLi/phát lại API');
  lines.push('');
  lines.push('## Giới hạn của phép đo này');
  lines.push('- DSP_60 dựng Đang diễn ra và Hoàn thành bằng «Bắt đầu phiên họp» / «Kết thúc phiên họp» trên panel Quản trị.');
  lines.push('- Không đổi vai trò tài khoản. DSP_81 đăng nhập riêng alias ho_tro.');
  lines.push('- Bỏ HKG_DSP_85, HKG_DSP_86, HKG_DSP_51. Case đã có kết quả trong results/ ghi NOT-RUN.');
  lines.push('- Lưới chỉ nhận dòng có TOKEN của lượt này khi xóa/check hàng loạt.');
  lines.push('');
  lines.push('## FAIL');
  for (const r of R.filter((x) => x.status === 'FAIL')) lines.push(`### ${r.id}\n- ${r.actual}\n- Bằng chứng: ${r.evidence || '—'}`);
  if (!by('FAIL').length) lines.push('Không có.');
  lines.push('');
  lines.push('## BLOCKED');
  for (const r of R.filter((x) => x.status === 'BLOCKED')) lines.push(`### ${r.id} · ${r.blockedCause || ''}\n- ${r.actual}`);
  lines.push('');
  lines.push('## PASS');
  lines.push(by('PASS').join(', ') || 'Không có.');
  lines.push('');
  lines.push('## NOT-RUN');
  for (const r of R.filter((x) => x.status === 'NOT-RUN')) lines.push(`- ${r.id}: ${r.actual}`);
  lines.push(`- HKG_DSP_85: lane security / phát lại API — không chạy`);
  lines.push(`- HKG_DSP_86: SQLi — không chạy`);
  lines.push(`- HKG_DSP_51: NOT-RUN — XSS (thẻ HTML), không chạy`);
  lines.push('');
  lines.push('## Dọn dẹp');
  lines.push(`- Đã dọn tiền tố \`${PRE}\` (đúng TOKEN, có RUN_ID).`);
  lines.push(`- Đọc lại còn: ${FP.sotSauDon == null ? 'không đọc được' : FP.sotSauDon} phiên.`);
  if (FP.sotTieuDe && FP.sotTieuDe.length) lines.push(`- Còn sót: ${FP.sotTieuDe.join(' | ')}`);
  if (FP.catalogCon) lines.push(`- Danh mục: phòng còn ${FP.catalogCon.roomsLeft} · loại còn ${FP.catalogCon.typesLeft}.`);
  lines.push('');
  lines.push('## Bài học UI / TC đề xuất');
  if (!lessons.length) lines.push('- Chưa phát sinh control mới ngoài các ô lọc / nút đã có trong sheet.');
  else lessons.forEach((l, i) => lines.push(`| L${i + 1} | ${l} | | chưa |`));
  fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), lines.join('\n'), 'utf8');
  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify({ fingerprint: FP, cleanup, results: R }, null, 2));
}

(async () => {
  const st = W.SELFTEST(); FP.selfTest = st; console.log('selftest', st);
  if (st !== '2/2 · lọc mẫu 4/4') { console.log('SELFTEST FAIL'); FP.envGate = 'KHÔNG ĐẠT — dừng trước batch'; writeReport(); process.exit(2); }
  let httpStatus = 0;
  try { const r = await fetch(W.BASE, { redirect: 'manual' }); httpStatus = r.status; } catch (e) { FP.envGate = 'KHÔNG ĐẠT — ' + e.message; writeReport(); process.exit(2); }
  if (httpStatus && (httpStatus < 200 || httpStatus >= 400)) { FP.envGate = 'KHÔNG ĐẠT — HTTP ' + httpStatus; writeReport(); process.exit(2); }
  const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
  browser = await W.chromium.launch({ headless: true, executablePath: fs.existsSync(edge) ? edge : undefined, args: ['--disable-gpu', '--disable-dev-shm-usage'] });
  try {
    admin = await W.session(browser, 'admin_A'); quanly = await W.session(browser, 'quan_ly');
    FP.urlHit = admin.page.url();
    const onList = /\/admin\/meetings/.test(new URL(admin.page.url()).pathname) && !/login|auth/i.test(admin.page.url());
    if (!admin.bearer || !onList) { FP.envGate = 'KHÔNG ĐẠT — đăng nhập admin hoặc bearer'; stopped = 'ENV'; }
    else FP.envGate = 'ĐẠT — mở /admin/meetings, có bearer';
    console.log('env', FP.envGate, FP.urlHit);
    if (stopped) {
      for (let i = 2; i <= 90; i++) { const id = 'HKG_DSP_' + String(i).padStart(2, '0'); if (selected(id) && !SKIP_SEC.has(id) && !DONE[id]) rec(id, 'BLOCKED', FP.envGate, null, { blockedCause: 'ENV' }); }
    } else {
      await phaseStatic(); if (!stopped) await phaseSearch(); if (!stopped) await phasePages(); if (!stopped) await phaseFilters(); if (!stopped) await phaseLife(); if (!stopped) await phaseCatalog();
    }
  } catch (e) {
    console.log('FATAL', e.stack ? e.stack.split('\n').slice(0, 6).join(' | ') : e.message);
    FP.fatal = String(e.message).slice(0, 300);
  } finally {
    await cleanupAll();
    try { await phaseLogout(); } catch (e) { if (!R.some((r) => r.id === 'HKG_DSP_87')) rec('HKG_DSP_87', 'BLOCKED', String(e.message).slice(0, 160), null, { blockedCause: 'TOOL' }); }
    if (!R.some((r) => r.id === 'HKG_DSP_51')) {
      if (RUN_SEC && selected('HKG_DSP_51')) rec('HKG_DSP_51', 'BLOCKED', 'Lane security bật nhưng chưa đo được XSS tìm kiếm trong phaseSearch', null, { blockedCause: 'TOOL' });
      else rec('HKG_DSP_51', 'NOT-RUN', 'XSS (thẻ HTML) — NOT-RUN, không chạy (chưa gọi --security)', null);
    }
    fillMissing();
    FP.end = new Date().toISOString();
    writeReport();
    console.log('sót TOKEN này:', FP.sotSauDon, OUT);
    if (browser) await browser.close().catch(() => null);
  }
})();
