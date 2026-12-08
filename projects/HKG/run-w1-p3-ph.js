/** Wave 1 · P3 · Phòng họp — case HKG_PH chưa có kết quả đo (bỏ 119, 125, 126 và security/XSS/SQLi/phát lại request). */
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const { makeRun, L } = require('./run-w1-lib.js');

const X = makeRun('w1-p3-ph');
const { T, rec } = X;
const left = {};
const ID = (n) => `HKG_PH_${String(n).padStart(2, '0')}`;
const NM = (n, s = '') => T(`PH_${String(n).padStart(2, '0')}`, s);
const FX = path.join(__dirname, '..', '..', 'shared', 'upload-fixtures', 'data');
const f = (...a) => path.join(FX, ...a);
const JPG = f('valid', 'valid_jpg_500KB.jpg');
const JPGU = f('filename-edge', 'filenameedge_ext_hoa_anh.JPG');
const SEARCH = 'input[placeholder="Tìm theo tên, mã phòng"]';
const WANT = [2, 3, 4, 5, 9, 10, 11, 12, 13, 17, 18, 20, 21, 29, 31, 33, 34, 35, 36, 37, 38, 43, 44, 50, 56, 58, 77, 85, 91, 98, 105];
const SKIP = ['HKG_PH_119', 'HKG_PH_125', 'HKG_PH_126'];
const SPECIAL = '"!#$^*[]\\\'{}"?';
const FP = {
  url: L.BASE, runId: L.RUN_ID, account: 'admin_A', selftest: '', env: '', hygiene: 'chưa chấm',
  tier: 'T2', lane: 'ui', started: new Date().toISOString(), sha: '', host: '',
};
let sha = 'không đọc được';
try { sha = execSync('git rev-parse --short HEAD', { cwd: path.join(__dirname, '..', '..'), encoding: 'utf8' }).trim(); } catch (_) {}
FP.sha = sha;
const lessons = [];
const questions = [];
const done = new Set();
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean);
let stopped = null;
let PG = null;
const p0 = () => PG;
const http500 = [];
const totalLabel = async (p) => (await p.locator('.ant-pagination').first().innerText().catch(() => '')).replace(/\s+/g, ' ');
const totalNum = async (p) => {
  const s = await totalLabel(p); const m = s.match(/\/\s*(\d+)/);
  if (m) return { s, n: Number(m[1]) };
  const rows = await p.locator('.ant-table-tbody tr.ant-table-row').count();
  const empty = await p.locator('.ant-empty').count();
  if (empty && rows === 0) return { s: s || 'rỗng', n: 0 };
  return { s, n: rows ? null : 0 };
};
const rowTxt = async (p, n) => (await X.rows(p, n).first().innerText().catch(() => '')).replace(/\s+/g, ' ');
const NAME = (p) => p.locator('#meetingRoomName');
const field = (p, label) => p.locator('.ant-modal .ant-form-item').filter({ has: p.locator('label', { hasText: label }) }).first().locator('input').first();
const redact = (s) => String(s || '').replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '[email]');

function fileOk(p) { try { return fs.statSync(p).size > 0; } catch (e) { return false; } }
function writeReport(extra) {
  const R = X.R;
  const c = (s) => R.filter((r) => r.status === s).length;
  const badH = [];
  for (let i = 1; i < R.length; i++) if (R[i].actual && R[i].actual === R[i - 1].actual) badH.push(`${R[i - 1].id}=${R[i].id}`);
  for (const r of R) if (r.actual && L.isBadSample(r.actual)) badH.push(r.id);
  FP.hygiene = badH.length ? `INVALIDATED — ${badH.join(', ')}` : (R.length ? 'SẠCH' : 'chưa chấm');
  const lines = [];
  lines.push('# Báo cáo kiểm thử — HKG Phòng họp (w1-p3-ph)', '');
  lines.push('## Dấu vân tay môi trường');
  lines.push(`- URL đã bắn vào: ${FP.host || FP.url}`);
  lines.push(`- Commit / phiên bản: ${FP.sha} | Tài khoản: ${FP.account}`);
  lines.push(`- Thời điểm: ${FP.started} → ${new Date().toISOString()}`);
  lines.push(`- Run ID: ${FP.runId} | Môi trường: stag`);
  lines.push(`- Tiến độ: ${R.length}/${WANT.length} · PASS ${c('PASS')} · FAIL ${c('FAIL')} · BLOCKED ${c('BLOCKED')} · OBSERVED ${c('OBSERVED')} · NOT-RUN ${c('NOT-RUN')} · INVALIDATED ${c('INVALIDATED')}`);
  lines.push(`- Cổng dụng cụ đo: ${FP.selftest || '—'} · Vệ sinh dữ liệu: ${FP.hygiene}`);
  lines.push(`- Cổng môi trường: ${FP.env || '—'} · Phân tầng: T2 ${R.length} · Lane: ui`);
  lines.push('');
  lines.push('## Giới hạn của phép đo này');
  lines.push('- Chỉ case HKG_PH chưa có PASS/FAIL/BLOCKED/RECORDED/OBSERVED trong `projects/HKG/results` trước lượt này.');
  lines.push(`- Không chạy: ${SKIP.join(', ')} và mọi case [security] / XSS / SQLi / phát lại request.`);
  lines.push('- Không bấm «Bắt đầu phiên». Không đổi vai trò. Chỉ đăng nhập `admin_A`.');
  lines.push('- Case ghi «ghi nhận» / câu hỏi chưa chốt: OBSERVED, không chấm đạt theo ngưỡng tự đặt.');
  if (String(FP.hygiene).startsWith('INVALIDATED')) lines.push('- **INVALIDATED (E-04):** không trích số lượt này sang báo cáo khác.');
  lines.push('');
  const sec = (st, title) => {
    const rows = R.filter((r) => r.status === st);
    lines.push(`## ${title}`);
    if (!rows.length) { lines.push('- (không có)', ''); return; }
    for (const r of rows) lines.push(`### ${r.id}`, `- ${redact(r.actual)}`, r.evidence ? `- Bằng chứng: ${r.evidence}` : '- Bằng chứng: không có', r.cause ? `- Nguyên nhân chặn: ${r.cause}` : '', '');
  };
  sec('FAIL', 'FAIL');
  sec('BLOCKED', 'BLOCKED');
  sec('OBSERVED', 'OBSERVED');
  sec('INVALIDATED', 'INVALIDATED');
  sec('NOT-RUN', 'NOT-RUN');
  lines.push('## PASS');
  const pass = R.filter((r) => r.status === 'PASS').map((r) => r.id);
  lines.push(pass.length ? pass.join(', ') : '- (không có)');
  lines.push('');
  lines.push('## Dọn dẹp');
  lines.push(`- Đã chạy cleanup trên màn Phòng họp theo Run ID \`${FP.runId}\`: ${extra && extra.cleanup ? 'có' : 'chưa'}`);
  if (extra && extra.cleanup) lines.push(`- Đã xóa: ${extra.cleanup.deleted} · còn sót (đọc lại): ${extra.cleanup.left}`, extra.cleanup.note ? `- ${extra.cleanup.note}` : '');
  lines.push(`- Sót theo case: ${JSON.stringify(left)}`);
  lines.push('');
  lines.push('## Bài học UI / TC đề xuất');
  if (!lessons.length) lines.push('| # | Quan sát trên UI | Case/ID đề xuất | Đã ghi vào CASE-LIST? |', '|---|---|---|---|', '| — | Chưa thấy control mới ngoài bộ case | — | chưa (lượt này chỉ ghi trong báo cáo) |');
  else {
    lines.push('| # | Quan sát trên UI | Case/ID đề xuất | Đã ghi vào CASE-LIST? |', '|---|---|---|---|');
    lessons.forEach((s, i) => lines.push(`| L${i + 1} | ${s} | — | chưa |`));
  }
  lines.push('');
  lines.push('## Sổ câu hỏi');
  if (!questions.length) lines.push('- Không phát sinh câu mới. Các case OBSERVED trỏ câu đã có (Q-HKG-58, 72, 75, 76, 77, 82).');
  else questions.forEach((q) => lines.push(`- ${q}`));
  lines.push('');
  fs.writeFileSync(path.join(X.OUT, 'BATCH-REPORT.md'), lines.join('\n'));
  fs.writeFileSync(path.join(X.OUT, 'RESULT.json'), JSON.stringify({
    fingerprint: {
      url: (FP.host || FP.url || '').replace(/\/admin.*/, '') || L.BASE,
      runId: L.RUN_ID,
      time: new Date().toISOString(),
      started: FP.started,
      finished: new Date().toISOString(),
      selfTest: FP.selftest,
      commit: FP.sha || undefined,
      bundle: FP.bundle || undefined,
      account: 'admin_A',
    },
    cleanupLeft: left, cleanup: extra && extra.cleanup, results: R,
  }, null, 2));
}
function mark(id, status, actual, ev, extra = {}) {
  if (done.has(id)) return;
  done.add(id);
  rec(id, status, redact(actual), ev, extra);
  writeReport();
  const measured = X.R.filter((r) => r.status !== 'NOT-RUN');
  if (!stopped && measured.length && measured.length % 10 === 0) {
    const causes = {};
    for (const r of measured) if (r.status === 'BLOCKED') causes[r.cause || 'TOOL'] = (causes[r.cause || 'TOOL'] || 0) + 1;
    for (const [cau, n] of Object.entries(causes)) if (n / measured.length > 0.3) stopped = cau;
    if (stopped) {
      const rest = WANT.map(ID).filter((id2) => !done.has(id2));
      fs.writeFileSync(path.join(X.OUT, 'CIRCUIT-BREAK.md'), `# Ngắt mạch\n\n- Nguyên nhân: BLOCKED ${stopped} chiếm >30% sau ${measured.length} case\n- Còn lại: ${rest.join(', ')}\n`);
      console.log('NGẮT MẠCH', stopped);
    }
  }
}
async function shot(p, id) {
  await p.evaluate(() => {
    if (document.getElementById('qa-mask')) return;
    const o = document.createElement('div');
    o.id = 'qa-mask';
    o.style.cssText = 'position:fixed;top:0;right:0;width:240px;height:64px;background:#f5f5f5;z-index:99999;pointer-events:none';
    document.body.appendChild(o);
  }).catch(() => {});
  return L.shot(p, X.OUT, id, 'ket-qua');
}
async function closeModal(p) {
  if (!(await p.locator('.ant-modal:visible').count())) return;
  await p.locator('.ant-modal button:has-text("Hủy")').last().click().catch(() => {});
  await p.waitForTimeout(400);
  if (await p.locator('.ant-modal:visible').count()) await p.keyboard.press('Escape');
  await p.waitForTimeout(300);
}
async function clearChecks(p) {
  for (let i = 0; i < 3; i++) {
    if ((await p.locator('tr.ant-table-row-selected').count()) === 0) return;
    await p.locator('.ant-table-thead .ant-checkbox-input').first().click();
    await p.waitForTimeout(250);
  }
}
async function focusInfo(p) {
  return p.evaluate(() => {
    const e = document.activeElement;
    if (!e || e === document.body || e === document.documentElement) return { tag: 'BODY', label: 'body', idx: -1, fv: false };
    const all = [...document.querySelectorAll('a,button,input,select,textarea,[tabindex]')].filter((n) => !n.disabled && n.tabIndex >= 0);
    const label = (e.getAttribute('aria-label') || e.getAttribute('placeholder') || (e.innerText || '').trim() || e.id || '').replace(/\s+/g, ' ').slice(0, 60);
    const fv = e.matches(':focus-visible') || !!e.closest('.ant-select-focused, .ant-input-affix-wrapper-focused, .ant-checkbox-focused, .ant-pagination-options .ant-select-focused');
    return { tag: e.tagName, label, idx: all.indexOf(e), fv };
  });
}
async function pageItems(p) {
  const sel = p.locator('.ant-pagination-options .ant-select').first();
  if (!(await sel.count())) return { sel, labels: [], cur: '' };
  const cur = (await sel.innerText()).replace(/\s+/g, ' ').trim();
  await sel.click();
  await p.waitForTimeout(400);
  const labels = (await p.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option').allInnerTexts()).map((s) => s.replace(/\s+/g, ' ').trim());
  await p.keyboard.press('Escape');
  await p.waitForTimeout(200);
  return { sel, labels, cur };
}
async function pickExact(p, label) {
  const sel = p.locator('.ant-pagination-options .ant-select').first();
  const cur = (await sel.innerText()).replace(/\s+/g, ' ').trim();
  if (cur.startsWith(label)) return;
  await sel.click();
  await p.waitForTimeout(400);
  const opts = p.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option');
  const n = await opts.count();
  let hit = false;
  for (let i = 0; i < n; i++) {
    const t = (await opts.nth(i).innerText()).replace(/\s+/g, ' ').trim();
    if (t === label) { await opts.nth(i).click(); hit = true; break; }
  }
  if (!hit) { await p.keyboard.press('Escape'); throw new Error('TOOL: không có mức phân trang «' + label + '»'); }
  await X.idle(p);
}
async function netBad() { return http500.splice(0, http500.length).map((u) => u.split('?')[0]); }
async function runCase(n, fn, clean = { rooms: [] }) {
  const id = ID(n);
  if (ONLY.length && !ONLY.includes(id)) return;
  if (stopped) { mark(id, 'NOT-RUN', `Không chạy: ngắt mạch do BLOCKED ${stopped} > 30%`, null, { cause: stopped }); return; }
  http500.length = 0;
  await p0().evaluate(() => { document.documentElement.style.zoom = ''; }).catch(() => {});
  try {
    await fn();
    if (!done.has(id)) mark(id, 'BLOCKED', 'blockedCause=TOOL · không có kết quả đo', null, { cause: 'TOOL' });
  } catch (e) {
    const m = String(e.message || e).split('\n')[0];
    const cause = (m.match(/^(DATA|TOOL|ENV|SPEC|ACCOUNT|FEATURE)/) || [])[1] || 'TOOL';
    await shot(p0(), id).catch(() => {});
    mark(id, 'BLOCKED', `blockedCause=${cause} · ${m}`, null, { cause });
  } finally {
    if (!stopped || done.has(id)) {
      try {
        for (const k of Object.keys(clean)) for (const nd of clean[k]) {
          if (!nd || !String(nd).includes(L.RUN_ID)) throw new Error('AN TOÀN: needle dọn không chứa RUN_ID');
          const c = await X.sweep(X.P, k, nd);
          if (c) left[`${n}_${k}`] = c;
        }
      } catch (e) { left[`${n}_sweep`] = String(e.message || e).split('\n')[0]; }
    }
  }
}
async function seedMany(p, n, count) {
  for (let i = 1; i <= count; i++) await X.create(p, 'rooms', NM(n) + ' ' + String(i).padStart(2, '0'));
  await X.open(p, 'rooms');
  await X.search(p, 'rooms', NM(n));
  const tot = await totalNum(p);
  if (tot.n !== count) throw new Error(`DATA: tạo ${count} phòng «${NM(n)}» nhưng bộ lọc thấy tổng ${tot.n} — không xóa ngoài tập này`);
  return tot;
}
async function sweepOwn(p) {
  const id = L.RUN_ID;
  let deleted = 0;
  let note = '';
  const own = (t) => (t.includes('QA-AUTOTEST') && t.includes(id)) || t.includes(id + '056');
  for (let pass = 0; pass < 3 && !note; pass++) {
    await X.open(p, 'rooms');
    await X.search(p, 'rooms', id);
    for (let g = 0; g < 40; g++) {
      const rows = p.locator('.ant-table-tbody tr.ant-table-row');
      const n = await rows.count();
      if (!n) break;
      let target = -1;
      let txt = '';
      for (let i = 0; i < n; i++) {
        txt = (await rows.nth(i).innerText()).replace(/\s+/g, ' ');
        if (own(txt)) { target = i; break; }
      }
      if (target < 0) break;
      await rows.nth(target).getByRole('button', { name: 'Xóa' }).click();
      await p.waitForTimeout(600);
      const pop = (await p.locator('.ant-popover:visible, .ant-popconfirm:visible').last().innerText().catch(() => '')).replace(/\s+/g, ' ');
      if (!pop.includes(id)) { await p.keyboard.press('Escape'); note = 'dừng dọn: popup không chứa RUN_ID của phiên này'; break; }
      await X.confirm(p);
      await p.waitForTimeout(1200);
      deleted++;
      await X.search(p, 'rooms', id);
    }
  }
  await X.open(p, 'rooms');
  const delFlag = await p.getByText(/đã xóa|đã xoá|thu hồi/i).count();
  if (delFlag) {
    note += (note ? ' · ' : '') + 'có chữ «đã xóa/thu hồi» trên màn — không thấy công tắc lọc riêng để tick';
    lessons.push('Màn Phòng họp có chữ liên quan đã xóa/thu hồi; cần QA chỉ đúng control nếu muốn tick cờ trước khi đếm sót');
  } else note += (note ? ' · ' : '') + 'màn Phòng họp không có cờ «Hiển thị đã xóa/thu hồi»';
  await X.search(p, 'rooms', id);
  const texts = await p.locator('.ant-table-tbody tr.ant-table-row').allInnerTexts();
  let leftN = texts.filter((t) => own(t.replace(/\s+/g, ' '))).length;
  if (!leftN) {
    await X.search(p, 'rooms', id + '056');
    leftN = await X.rows(p, id + '056').count();
  }
  const ev = await shot(p, 'CLEANUP');
  return { deleted, left: leftN, note, evidence: ev };
}

(async () => {
  const accTxt = fs.readFileSync(path.join(__dirname, 'account.md'), 'utf8');
  const checks = [
    ['bộ lọc chuỗi mẫu', L.selfTest() === '4/4', L.selfTest()],
    ['BASE_URL', L.BASE === 'https://imeeting.ddns.net', L.BASE],
    ['account admin_A', /\| `?admin_A`? \|/.test(accTxt), 'alias'],
    ['fixture JPG', fileOk(JPG), 'valid_jpg_500KB.jpg'],
    ['fixture JPG hoa', fileOk(JPGU), 'filenameedge_ext_hoa_anh.JPG'],
  ];
  const selfOk = checks.every((c) => c[1]);
  FP.selftest = selfOk ? `ĐẠT — self-test ${L.selfTest()}; fixture JPG + .JPG; alias admin_A` : `KHÔNG ĐẠT — ${checks.filter((c) => !c[1]).map((c) => c[0] + '=' + c[2]).join('; ')}`;
  console.log('self-test:', FP.selftest);
  if (!selfOk) { writeReport(); console.log(X.OUT); process.exit(1); }

  const browser = await L.chromium.launch({ headless: true });
  try {
    const p = await X.login(browser, 'admin_A');
    PG = p;
    p.setDefaultTimeout(20000);
    p.setDefaultNavigationTimeout(60000);
    p.on('response', (r) => { if (r.status() >= 500) http500.push(`${r.status()} ${r.url().replace(L.BASE, '')}`); });
    p.on('dialog', (d) => d.accept().catch(() => {}));
    const t0 = Date.now();
    await X.open(p, 'rooms');
    FP.host = p.url();
    const host = new URL(p.url()).host;
    const title = (await p.locator('h1,h2,h3,h4').first().innerText().catch(() => '')).trim();
    const selN = await p.locator(SEARCH).count();
    const th = await p.locator('.ant-table-thead').count();
    if (host !== 'imeeting.ddns.net' || !X.bearer || selN !== 1 || th < 1 || title !== 'Danh sách phòng họp') {
      if (selN !== 1 || th < 1) FP.selftest = `KHÔNG ĐẠT — ô tìm=${selN}, bảng=${th}`;
      FP.env = `KHÔNG ĐẠT — host=${host} · token=${!!X.bearer} · tiêu đề=«${title}» · ${Date.now() - t0}ms`;
      writeReport();
      fs.writeFileSync(path.join(__dirname, 'results', 'ENV-GATE-FAILED-w1-p3-ph.md'), `# Cổng môi trường không đạt\n\n- URL: ${p.url()}\n- Tiêu đề: ${title}\n- Ô tìm: ${selN} · Bảng: ${th}\n- Token: ${!!X.bearer}\n`);
      console.log('self-test:', FP.selftest);
      console.log('env:', FP.env);
      await browser.close();
      process.exit(1);
    }
    FP.env = `ĐẠT — canary «${title}» ${Date.now() - t0}ms · ${FP.host}`;
    console.log('env:', FP.env);

    await runCase(2, async () => {
      await X.open(p, 'rooms');
      const heads = (await p.locator('.ant-table-thead th').allInnerTexts()).map((s) => s.replace(/\s+/g, ' ').trim());
      const fonts = await p.locator('.ant-table-thead th').evaluateAll((els) => els.map((e) => getComputedStyle(e).fontFamily));
      const align = await p.evaluate(() => {
        const ths = [...document.querySelectorAll('.ant-table-thead th')];
        const ix = (t) => ths.findIndex((e) => e.innerText.includes(t));
        const cell = (i) => document.querySelectorAll('.ant-table-tbody tr.ant-table-row')[0]?.querySelectorAll('td')[i];
        const one = (name) => { const td = cell(ix(name)); if (!td) return 'không có dòng'; return getComputedStyle(td).textAlign; };
        return { lng: one('Kinh độ'), lat: one('Vĩ độ') };
      });
      const boxes = await p.evaluate(() => {
        const pick = (s) => document.querySelector(s);
        const search = pick('input[placeholder="Tìm theo tên, mã phòng"]');
        const add = [...document.querySelectorAll('button')].find((b) => (b.innerText || '').trim() === 'Thêm mới');
        const sel = [...document.querySelectorAll('.ant-select')].find((e) => /Trạng thái/.test(e.innerText) && e.getClientRects().length);
        const nodes = [search, sel, add].filter(Boolean);
        return nodes.map((e) => { const r = e.getBoundingClientRect(); return { h: Math.round(r.height), y: Math.round(r.top), t: (e.innerText || e.getAttribute('placeholder') || '').slice(0, 24) }; });
      });
      const need = ['Mã phòng họp', 'Tên phòng họp', 'Kinh độ', 'Vĩ độ', 'Trạng thái', 'Hành động'];
      const spell = need.every((c) => heads.some((h) => h.includes(c)));
      const sameFont = new Set(fonts.filter(Boolean)).size <= 1;
      const sameH = boxes.length === 3 && boxes.every((b) => b.h === boxes[0].h);
      const sameY = boxes.length === 3 && boxes.every((b) => b.y === boxes[0].y);
      const right = align.lng === 'right' && align.lat === 'right';
      const ev = await shot(p, ID(2));
      const ok = spell && sameFont && sameH && sameY && right && title === 'Danh sách phòng họp';
      mark(ID(2), ok ? 'PASS' : 'FAIL', `tiêu đề="${title}" · cột=${JSON.stringify(heads)} · font cùng nhau=${sameFont} · căn phải kinh/vĩ=${align.lng}/${align.lat} · toolbar=${JSON.stringify(boxes)}`, ev);
    });

    let forward = [];
    await runCase(3, async () => {
      await X.open(p, 'rooms');
      await p.locator('h1,h2,h3,h4').first().click();
      const seq = [];
      for (let i = 0; i < 20; i++) {
        await p.keyboard.press('Tab');
        await p.waitForTimeout(50);
        const info = await focusInfo(p);
        seq.push(info);
        if (/Sửa|Xóa/.test(info.label) && i > 4) break;
      }
      forward = seq;
      let rev = 0;
      for (let i = 1; i < seq.length; i++) if (seq[i].idx >= 0 && seq[i - 1].idx >= 0 && seq[i].idx < seq[i - 1].idx) rev++;
      const fv = seq.filter((s) => s.fv).length;
      const ev = await shot(p, ID(3));
      const ok = seq.length >= 5 && rev === 0 && fv === seq.length;
      mark(ID(3), ok ? 'PASS' : 'FAIL', `số bước Tab=${seq.length} · nhảy ngược=${rev} · focus thấy=${fv}/${seq.length} · thứ tự=${JSON.stringify(seq.map((s) => s.label || s.tag))}`, ev);
    });

    await runCase(4, async () => {
      await X.open(p, 'rooms');
      await p.locator('h1,h2,h3,h4').first().click();
      const prev = [];
      let hit = false;
      for (let i = 0; i < 15; i++) {
        await p.keyboard.press('Tab');
        const info = await focusInfo(p);
        const isSearch = await p.evaluate((ph) => !!(document.activeElement && document.activeElement.getAttribute('placeholder') === ph), 'Tìm theo tên, mã phòng');
        if (isSearch) { hit = true; break; }
        prev.push(info);
      }
      const back = [];
      for (let i = 0; i < 3; i++) { await p.keyboard.press('Shift+Tab'); await p.waitForTimeout(50); back.push(await focusInfo(p)); }
      const expect = prev.slice(-3).reverse();
      const same = hit && expect.length === 3 && expect.every((e, i) => e.tag === back[i].tag && e.idx === back[i].idx);
      const ev = await shot(p, ID(4));
      mark(ID(4), same ? 'PASS' : 'FAIL', `tới được ô tìm=${hit} · 3 bước trước=${JSON.stringify(expect)} · Shift+Tab=${JSON.stringify(back)}`, ev);
    });

    await runCase(5, async () => {
      await X.open(p, 'rooms');
      const zoomAt = async (z) => {
        await p.evaluate((zz) => { document.documentElement.style.zoom = zz; }, z);
        await p.waitForTimeout(400);
        return p.evaluate(() => {
          const ths = [...document.querySelectorAll('.ant-table-thead th')].filter((e) => (e.innerText || '').trim());
          const boxes = ths.map((e) => { const r = e.getBoundingClientRect(); return { t: e.innerText.trim().slice(0, 20), x: r.x, r: r.right, w: r.width }; });
          boxes.sort((a, b) => a.x - b.x);
          let overlap = 0;
          for (let i = 1; i < boxes.length; i++) if (boxes[i].x < boxes[i - 1].r - 1) overlap++;
          const table = document.querySelector('.ant-table-content, .ant-table-body');
          const doc = document.documentElement;
          return {
            headers: boxes.map((b) => b.t), overlap,
            scroll: (table && table.scrollWidth > table.clientWidth + 2) || doc.scrollWidth > doc.clientWidth + 2,
            action: boxes.some((b) => /Hành động/.test(b.t) && b.w > 0),
          };
        });
      };
      const z80 = await zoomAt('0.8');
      const z120 = await zoomAt('1.2');
      const z200 = await zoomAt('2');
      const need = ['Mã phòng họp', 'Tên phòng họp', 'Kinh độ', 'Vĩ độ', 'Trạng thái', 'Hành động'];
      const full = (z) => need.every((c) => z.headers.some((h) => h.includes(c))) && z.overlap === 0 && z.action;
      const ev = await shot(p, ID(5));
      await p.evaluate(() => { document.documentElement.style.zoom = ''; });
      const ok = full(z80) && full(z120) && full(z200) && z200.scroll;
      mark(ID(5), ok ? 'PASS' : 'FAIL', `zoom CSS (headless không giữ Ctrl +/- của trình duyệt): 80%=${JSON.stringify(z80)} · 120%=${JSON.stringify(z120)} · 200%=${JSON.stringify(z200)}`, ev);
    });

    await runCase(10, async () => {
      await X.open(p, 'rooms');
      const info = await pageItems(p);
      if (info.labels.length) {
        const ten = info.labels.find((s) => /^10\b/.test(s));
        if (ten) await pickExact(p, ten);
      }
      const tot = await totalNum(p);
      const size = parseInt((await p.locator('.ant-pagination-options .ant-select').first().innerText().catch(() => '10')), 10);
      if (!(tot.n > size)) {
        const ev = await shot(p, ID(10));
        mark(ID(10), 'BLOCKED', `blockedCause=DATA · tổng ${tot.n} không lớn hơn cỡ trang ${size} — không có trang cuối khác trang đầu`, ev, { cause: 'DATA' });
        return;
      }
      const dis = async (sel) => p.locator(sel).evaluate((e) => e.classList.contains('ant-pagination-disabled') || e.getAttribute('aria-disabled') === 'true');
      const prev1 = await dis('.ant-pagination-prev');
      await p.locator('.ant-pagination-item').last().click();
      await X.idle(p);
      const nextL = await dis('.ant-pagination-next');
      const ev = await shot(p, ID(10));
      mark(ID(10), prev1 && nextL ? 'PASS' : 'FAIL', `trang đầu ‹ disabled=${prev1} · trang cuối › disabled=${nextL} · tổng="${tot.s}"`, ev);
    });

    await runCase(11, async () => {
      await X.open(p, 'rooms');
      const info = await pageItems(p);
      if (!info.labels.length) throw new Error('TOOL: không thấy ô cỡ trang');
      lessons.push('Cỡ trang Phòng họp: ' + info.labels.join(' · ') + ' (mặc định đang thấy «' + info.cur + '»)');
      const got = [];
      for (const label of info.labels) {
        await pickExact(p, label);
        const n = parseInt(label, 10);
        const tot = await totalNum(p);
        const rows = await p.locator('.ant-table-tbody tr.ant-table-row').count();
        got.push({ label, rows, M: tot.n, ok: tot.n != null && rows === Math.min(n, tot.n) });
      }
      const ten = info.labels.find((s) => /^10\b/.test(s));
      if (ten) await pickExact(p, ten);
      const ev = await shot(p, ID(11));
      mark(ID(11), got.every((g) => g.ok) ? 'PASS' : 'FAIL', `mức=${JSON.stringify(got)}`, ev);
    });

    await runCase(17, async () => {
      await X.open(p, 'rooms');
      await clearChecks(p);
      const cbs = p.locator('.ant-table-tbody tr.ant-table-row .ant-checkbox-wrapper');
      const n = await cbs.count();
      if (!n) throw new Error('DATA: trang không có dòng để chọn');
      for (let i = 0; i < n; i++) await cbs.nth(i).click();
      await p.waitForTimeout(300);
      const checked = await p.locator('.ant-table-thead .ant-checkbox-checked').count();
      const ind = await p.locator('.ant-table-thead .ant-checkbox-indeterminate').count();
      const ev = await shot(p, ID(17));
      await clearChecks(p);
      mark(ID(17), checked === 1 && ind === 0 ? 'PASS' : 'FAIL', `chọn lần lượt ${n} dòng → ô tiêu đề chọn hết=${checked === 1} · một phần=${ind === 1}`, ev);
    });

    await runCase(18, async () => {
      await X.open(p, 'rooms');
      await clearChecks(p);
      const n = await p.locator('.ant-table-tbody tr.ant-table-row').count();
      if (n < 2) throw new Error('DATA: cần ít nhất 2 dòng trên trang');
      await p.locator('.ant-table-thead .ant-checkbox-input').first().check();
      await p.waitForTimeout(200);
      await p.locator('.ant-table-tbody tr.ant-table-row .ant-checkbox-wrapper').nth(1).click();
      await p.waitForTimeout(300);
      const ind = await p.locator('.ant-table-thead .ant-checkbox-indeterminate').count();
      const all = await p.locator('.ant-table-thead .ant-checkbox-checked').count();
      const ev = await shot(p, ID(18));
      await clearChecks(p);
      mark(ID(18), ind === 1 && all === 0 ? 'PASS' : 'FAIL', `bỏ dòng 2 → một phần=${ind === 1} · chọn hết=${all === 1}`, ev);
    });

    await runCase(20, async () => {
      await X.open(p, 'rooms');
      const tot = await totalNum(p);
      if (!(tot.n > 10)) {
        const ev = await shot(p, ID(20));
        mark(ID(20), 'BLOCKED', `blockedCause=DATA · tổng ${tot.n} không đủ 2 trang để ghi nhận phạm vi «Tất cả»`, ev, { cause: 'DATA' });
        return;
      }
      await clearChecks(p);
      await p.locator('.ant-table-thead .ant-checkbox-input').first().check();
      await p.waitForTimeout(300);
      const p1 = await p.locator('tr.ant-table-row-selected').count();
      await p.locator('.ant-pagination-next').click();
      await X.idle(p);
      const p2 = await p.locator('tr.ant-table-row-selected').count();
      const rows2 = await p.locator('.ant-table-tbody tr.ant-table-row').count();
      const ev = await shot(p, ID(20));
      await clearChecks(p);
      mark(ID(20), 'OBSERVED', `Q-HKG-75: trang 1 chọn ${p1} dòng; sang trang 2 còn chọn ${p2}/${rows2}. ${p2 === 0 ? 'Quan sát: «Tất cả» chỉ trang hiện tại' : 'Quan sát: chọn lan sang trang 2'}`, ev, { note: 'Q-HKG-75' });
    });

    await runCase(21, async () => {
      await X.open(p, 'rooms');
      const tot = await totalNum(p);
      if (!(tot.n > 10)) {
        const ev = await shot(p, ID(21));
        mark(ID(21), 'BLOCKED', `blockedCause=DATA · tổng ${tot.n} không đủ 2 trang`, ev, { cause: 'DATA' });
        return;
      }
      await clearChecks(p);
      await p.locator('.ant-table-tbody tr.ant-table-row .ant-checkbox-wrapper').first().click();
      await p.waitForTimeout(200);
      await p.locator('.ant-pagination-next').click();
      await X.idle(p);
      const on2 = await p.locator('tr.ant-table-row-selected').count();
      await p.locator('.ant-pagination-prev').click();
      await X.idle(p);
      const back = await p.locator('tr.ant-table-row-selected').count();
      const ev = await shot(p, ID(21));
      await clearChecks(p);
      mark(ID(21), 'OBSERVED', `Q-HKG-75: chọn dòng 1, sang trang 2 còn chọn ${on2}, quay lại trang 1 còn chọn ${back}. ${back === 1 ? 'Giữ check' : 'Mất check khi chuyển trang'}`, ev, { note: 'Q-HKG-75' });
    });

    await runCase(29, async () => {
      await X.open(p, 'rooms');
      const before = await totalNum(p);
      const box = p.locator(SEARCH);
      await box.fill('     ');
      await box.press('Enter');
      await X.idle(p);
      const after = await totalNum(p);
      const bad = await netBad();
      const ev = await shot(p, ID(29));
      mark(ID(29), before.n != null && before.n === after.n && !bad.length ? 'PASS' : 'FAIL', `5 khoảng trắng: tổng trước="${before.s}" sau="${after.s}" · 5xx=${JSON.stringify(bad)}`, ev);
    });

    await runCase(33, async () => {
      await X.open(p, 'rooms');
      const t0 = await p.title();
      const box = p.locator(SEARCH);
      await box.fill(SPECIAL);
      await box.press('Enter');
      await X.idle(p);
      const bad = await netBad();
      const body = (await p.locator('body').innerText()).slice(0, 2000);
      const leak = /stack trace|internal server|sql syntax/i.test(body);
      const ev = await shot(p, ID(33));
      mark(ID(33), !bad.length && !leak && (await p.title()) === t0 ? 'PASS' : 'FAIL', `từ khóa đặc biệt · 5xx=${JSON.stringify(bad)} · lộ lỗi=${leak} · tiêu đề giữ=${(await p.title()) === t0}`, ev);
    });

    await runCase(34, async () => {
      await X.open(p, 'rooms');
      const base = await totalNum(p);
      const one = async (kw) => {
        const box = p.locator(SEARCH);
        await box.fill(kw);
        await box.press('Enter');
        await X.idle(p);
        return totalNum(p);
      };
      const pct = await one('%');
      const us = await one('_');
      const bad = await netBad();
      const ev = await shot(p, ID(34));
      const ok = base.n > 0 && pct.n != null && us.n != null && pct.n < base.n && us.n < base.n && !bad.length;
      mark(ID(34), ok ? 'PASS' : 'FAIL', `tổng M=${base.n} · tìm % → ${pct.n} · tìm _ → ${us.n} · 5xx=${JSON.stringify(bad)}`, ev);
    });

    await runCase(36, async () => {
      await X.open(p, 'rooms');
      const box = p.locator(SEARCH);
      await box.fill('A'.repeat(500));
      const len = (await box.inputValue()).length;
      await box.press('Enter');
      await X.idle(p);
      const bad = await netBad();
      const ev = await shot(p, ID(36));
      mark(ID(36), 'OBSERVED', `Q-HKG-77: dán 500 ký tự → ô còn ${len} · 5xx=${JSON.stringify(bad)}. Không chấm ngưỡng vì spec không ghi độ dài tối đa từ khóa`, ev, { note: 'Q-HKG-77' });
    });

    await runCase(37, async () => {
      await X.open(p, 'rooms');
      const before = await totalNum(p);
      const box = p.locator(SEARCH);
      await box.fill('QA-AUTOTEST');
      await box.press('Enter');
      await X.idle(p);
      const mid = await totalNum(p);
      await box.fill('');
      await box.press('Enter');
      await X.idle(p);
      const after = await totalNum(p);
      const ev = await shot(p, ID(37));
      mark(ID(37), before.n != null && before.n === after.n && mid.n != null && mid.n <= before.n ? 'PASS' : 'FAIL', `tổng trước=${before.n} · khi gõ QA-AUTOTEST=${mid.n} · sau khi xóa từ khóa=${after.n}`, ev);
    });

    await runCase(43, async () => {
      await X.open(p, 'rooms');
      await X.addNew(p);
      await p.waitForTimeout(300);
      await p.keyboard.type('abc', { delay: 20 });
      const v = await NAME(p).inputValue();
      const vals = await X.formVals(p);
      const ev = await shot(p, ID(43));
      await closeModal(p);
      mark(ID(43), v === 'abc' ? 'PASS' : 'FAIL', `gõ ngay «abc» → ô Tên="${v}" · các ô=${JSON.stringify(vals)}`, ev);
    });

    await runCase(44, async () => {
      await X.open(p, 'rooms');
      await X.addNew(p);
      const req = (await p.locator('.ant-modal label.ant-form-item-required').allInnerTexts()).map((s) => s.replace(/\*/g, '').replace(/\s+/g, ' ').trim());
      const isReq = async (text) => /ant-form-item-required/.test((await p.locator('.ant-modal label', { hasText: text }).first().getAttribute('class').catch(() => '')) || '');
      const kinh = await isReq('Kinh độ');
      const vi = await isReq('Vĩ độ');
      const ev = await shot(p, ID(44));
      await closeModal(p);
      const ok = req.length === 3 && req.some((s) => /Mã phòng/.test(s)) && req.some((s) => /Tên phòng/.test(s)) && req.some((s) => /Trạng thái/.test(s)) && !kinh && !vi;
      mark(ID(44), ok ? 'PASS' : 'FAIL', `nhãn bắt buộc=${JSON.stringify(req)} · Kinh độ bắt buộc=${kinh} · Vĩ độ bắt buộc=${vi}`, ev);
    });

    await runCase(50, async () => {
      await X.open(p, 'rooms');
      await X.addNew(p);
      const c1 = await p.locator('#meetingRoomCode').inputValue();
      await closeModal(p);
      await X.addNew(p);
      const c2 = await p.locator('#meetingRoomCode').inputValue();
      const ev = await shot(p, ID(50));
      await closeModal(p);
      mark(ID(50), 'OBSERVED', `Q-HKG-82: mã lần mở 1="${c1}" · lần mở 2 (không lưu)="${c2}" · ${c1 === c2 ? 'cùng mã' : 'khác mã'}`, ev, { note: 'Q-HKG-82' });
    });

    await runCase(9, async () => {
      await X.open(p, 'rooms');
      const before = await p.locator('.ant-table-tbody tr.ant-table-row').count();
      const name = NM(9);
      await X.create(p, 'rooms', name);
      await X.open(p, 'rooms');
      const texts = (await p.locator('.ant-table-tbody tr.ant-table-row').allInnerTexts()).map((s) => s.replace(/\s+/g, ' '));
      const pos = texts.findIndex((s) => s.includes(name));
      const ev = await shot(p, ID(9));
      mark(ID(9), 'OBSERVED', `Q-HKG-72: trước khi tạo trang 1 có ${before} dòng; phòng mới ${pos >= 0 ? 'ở vị trí ' + (pos + 1) + '/' + texts.length + ' trên trang 1' : 'không nằm trên trang 1'}. Không chấm thứ tự vì câu hỏi chưa chốt`, ev, { note: 'Q-HKG-72' });
    }, { rooms: [NM(9)] });

    await runCase(31, async () => {
      const name = NM(31);
      await X.create(p, 'rooms', name);
      await X.open(p, 'rooms');
      const box = p.locator(SEARCH);
      await box.fill(name);
      await box.press('Enter');
      await X.idle(p);
      const c = await X.rows(p, name).count();
      const ev = await shot(p, ID(31));
      mark(ID(31), c === 1 ? 'PASS' : 'FAIL', `Enter trong ô tìm «${name}» → ${c} dòng`, ev);
    }, { rooms: [NM(31)] });

    await runCase(35, async () => {
      const name = NM(35);
      await X.create(p, 'rooms', name);
      await X.open(p, 'rooms');
      await p.context().grantPermissions(['clipboard-read', 'clipboard-write'], { origin: L.BASE }).catch((e) => { throw new Error('TOOL: không cấp được clipboard — ' + e.message.split('\n')[0]); });
      const box = p.locator(SEARCH);
      await box.click();
      await p.evaluate(async (t) => { await navigator.clipboard.writeText(t); }, name);
      await p.keyboard.press('Control+V');
      await p.waitForTimeout(300);
      const pasted = await box.inputValue();
      await box.press('Enter');
      await X.idle(p);
      const c = await X.rows(p, name).count();
      const ev = await shot(p, ID(35));
      if (pasted !== name) mark(ID(35), 'BLOCKED', `blockedCause=TOOL · Ctrl+V không đưa từ khóa vào ô (ô="${pasted}")`, ev, { cause: 'TOOL' });
      else mark(ID(35), c === 1 ? 'PASS' : 'FAIL', `dán Ctrl+V «${name}» → ${c} dòng`, ev);
    }, { rooms: [NM(35)] });

    await runCase(38, async () => {
      const name = NM(38) + ' Phòng Lớn';
      await X.create(p, 'rooms', name);
      const find = async (kw) => { await X.open(p, 'rooms'); await X.search(p, 'rooms', kw); return X.rows(p, name).count(); };
      const up = await find('PHÒNG LỚN');
      const low = await find('phòng lớn');
      const ev = await shot(p, ID(38));
      mark(ID(38), 'OBSERVED', `Q-HKG-76: tìm «PHÒNG LỚN» → ${up} dòng · tìm «phòng lớn» → ${low} dòng. ${up === low ? 'Hai cách ra cùng số dòng' : 'Hai cách khác số dòng'}`, ev, { note: 'Q-HKG-76' });
    }, { rooms: [NM(38)] });

    await runCase(56, async () => {
      const name = L.RUN_ID + '056';
      await X.open(p, 'rooms');
      await X.addNew(p);
      await NAME(p).fill(name);
      const t = await X.save(p);
      await X.search(p, 'rooms', name);
      const c = await X.rows(p, name).count();
      const txt = await rowTxt(p, name);
      const ev = await shot(p, ID(56));
      mark(ID(56), /thành công/i.test(t) && c === 1 && txt.includes(name) ? 'PASS' : 'FAIL', `tên chỉ số «${name}» · toast="${t}" · ${c} dòng`, ev);
    }, { rooms: [L.RUN_ID + '056'] });

    await runCase(58, async () => {
      const name = '🏢 ' + NM(58);
      http500.length = 0;
      await X.open(p, 'rooms');
      await X.addNew(p);
      await NAME(p).fill(name);
      const t = await X.save(p);
      const bad = await netBad();
      await X.open(p, 'rooms');
      await X.search(p, 'rooms', NM(58));
      const txt = await rowTxt(p, NM(58));
      const ev = await shot(p, ID(58));
      const saved = txt.includes('🏢');
      const qmark = txt.includes('?') && !saved;
      const savedOk = /thành công/i.test(t);
      const errN = await p.locator('.ant-form-item-explain-error').count();
      const ok = !bad.length && !qmark && (savedOk ? saved : (!!t || errN > 0));
      mark(ID(58), ok ? 'PASS' : 'FAIL', `toast="${t}" · 5xx=${JSON.stringify(bad)} · dòng="${txt}" · emoji còn=${saved}`, ev);
    }, { rooms: [NM(58)] });

    const decimal = async (n, label, value) => runCase(n, async () => {
      const name = NM(n);
      await X.open(p, 'rooms');
      await X.addNew(p);
      await NAME(p).fill(name);
      const el = field(p, label);
      await el.fill(value);
      await NAME(p).click();
      await p.waitForTimeout(400);
      const shown = await el.inputValue();
      const t = await X.save(p);
      let again = '';
      if (/thành công/i.test(t)) {
        await X.open(p, 'rooms');
        await X.search(p, 'rooms', name);
        await X.rows(p, name).first().getByRole('button', { name: 'Sửa' }).click();
        await p.waitForTimeout(1500);
        again = await field(p, label).inputValue();
        await closeModal(p);
      }
      const ev = await shot(p, ID(n));
      mark(ID(n), 'OBSERVED', `Q-HKG-58: ${label} nhập «${value}» → ô trước lưu="${shown}" · toast="${t}" · mở Sửa="${again || 'không mở được'}". Không chấm số chữ số vì câu hỏi chưa chốt`, ev, { note: 'Q-HKG-58' });
    }, { rooms: [NM(n)] });
    await decimal(77, 'Kinh độ', '105.123456789');
    await decimal(85, 'Vĩ độ', '21.123456789');

    await runCase(91, async () => {
      const name = NM(91);
      await X.open(p, 'rooms');
      await X.addNew(p);
      await NAME(p).fill(name);
      await p.locator('.ant-modal input[type=file]').first().setInputFiles(JPGU);
      await p.waitForTimeout(1500);
      const prev = await p.locator('.ant-modal img, .ant-modal .ant-upload-list-item').count();
      const t = await X.save(p);
      await X.open(p, 'rooms');
      await X.search(p, 'rooms', name);
      await X.rows(p, name).first().getByRole('button', { name: 'Sửa' }).click();
      await p.waitForTimeout(1500);
      const img = await p.locator('.ant-modal img').count();
      const ev = await shot(p, ID(91));
      await closeModal(p);
      mark(ID(91), prev > 0 && img > 0 ? 'PASS' : 'FAIL', `đuôi .JPG: xem trước=${prev} · toast="${t}" · ảnh khi mở Sửa=${img}`, ev);
    }, { rooms: [NM(91)] });

    await runCase(98, async () => {
      await X.open(p, 'rooms');
      await X.addNew(p);
      const b64 = fs.readFileSync(JPG).toString('base64');
      const dropped = await p.evaluate(async ({ b64, name }) => {
        const bin = atob(b64);
        const arr = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
        const file = new File([arr], name, { type: 'image/jpeg' });
        const dt = new DataTransfer();
        dt.items.add(file);
        const el = document.querySelector('.ant-modal .ant-upload-drag, .ant-modal .ant-upload');
        if (!el) return { ok: false, why: 'không có vùng kéo-thả' };
        for (const type of ['dragenter', 'dragover', 'drop']) el.dispatchEvent(new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer: dt }));
        return { ok: true, cls: el.className };
      }, { b64, name: 'valid_jpg_500KB.jpg' });
      await p.waitForTimeout(1500);
      const prev = await p.locator('.ant-modal img, .ant-modal .ant-upload-list-item').count();
      const ev = await shot(p, ID(98));
      await closeModal(p);
      if (!dropped.ok) mark(ID(98), 'BLOCKED', 'blockedCause=TOOL · ' + dropped.why, ev, { cause: 'TOOL' });
      else mark(ID(98), prev > 0 ? 'PASS' : 'FAIL', `thả JPG lên vùng sơ đồ (sự kiện drop, không mở hộp chọn file) → xem trước=${prev} · vùng="${dropped.cls}"`, ev);
    });

    await runCase(105, async () => {
      const name = NM(105);
      await X.open(p, 'rooms');
      await X.addNew(p);
      await NAME(p).fill(name);
      await p.reload({ waitUntil: 'networkidle' });
      await p.waitForTimeout(1500);
      const still = await p.locator('.ant-modal:visible').count();
      const url = new URL(p.url()).pathname;
      await X.open(p, 'rooms');
      await X.search(p, 'rooms', name);
      const c = await X.rows(p, name).count();
      const ev = await shot(p, ID(105));
      mark(ID(105), c === 0 ? 'PASS' : 'FAIL', `F5 khi form đang nhập → ${c} bản ghi · modal còn=${still} · URL=${url}`, ev, { note: 'CHPH_43 ghi nhận kèm: modal còn hay mất sau F5' });
    }, { rooms: [NM(105)] });

    await runCase(12, async () => {
      const tot = await seedMany(p, 12, 11);
      await X.search(p, 'rooms', NM(12));
      const sel = p.locator('.ant-select:visible').first();
      await sel.click();
      await p.waitForTimeout(400);
      const opts = p.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option');
      let picked = false;
      for (let i = 0; i < (await opts.count()); i++) if ((await opts.nth(i).innerText()).trim() === 'Hoạt động') { await opts.nth(i).click(); picked = true; break; }
      if (!picked) throw new Error('TOOL: không chọn được đúng «Hoạt động»');
      await X.idle(p);
      await p.locator('.ant-pagination-item', { hasText: /^2$/ }).click();
      await X.idle(p);
      const kw = await p.locator(SEARCH).inputValue();
      const st = (await p.locator('.ant-select:visible').first().innerText()).replace(/\s+/g, ' ').trim();
      const rows = await p.locator('.ant-table-tbody tr.ant-table-row').allInnerTexts();
      const okRows = rows.length === 1 && rows.every((r) => r.includes(NM(12)) && r.includes('Hoạt động'));
      const ev = await shot(p, ID(12));
      mark(ID(12), kw === NM(12) && /Hoạt động/.test(st) && okRows ? 'PASS' : 'FAIL', `tổng sau tạo=${tot.n} · trang 2 từ khóa="${kw}" · trạng thái="${st}" · dòng=${JSON.stringify(rows.map((r) => r.replace(/\s+/g, ' ').slice(0, 80)))}`, ev);
    }, { rooms: [NM(12)] });

    await runCase(13, async () => {
      await seedMany(p, 13, 11);
      const info = await pageItems(p);
      const ten = info.labels.find((s) => /^10\b/.test(s));
      if (ten) await pickExact(p, ten);
      await X.search(p, 'rooms', NM(13));
      await p.locator('.ant-pagination-item').last().click();
      await X.idle(p);
      const before = await totalNum(p);
      const row = p.locator('.ant-table-tbody tr.ant-table-row');
      if ((await row.count()) !== 1) throw new Error('DATA: trang cuối không đúng 1 dòng — không xóa');
      const txt = (await row.first().innerText()).replace(/\s+/g, ' ');
      if (!txt.includes(NM(13))) throw new Error('AN TOÀN: dòng trang cuối không thuộc case PH_13');
      await row.first().getByRole('button', { name: 'Xóa' }).click();
      await p.waitForTimeout(600);
      const pop = (await p.locator('.ant-popover:visible, .ant-popconfirm:visible').last().innerText().catch(() => '')).replace(/\s+/g, ' ');
      if (!pop.includes(NM(13))) { await p.keyboard.press('Escape'); throw new Error('AN TOÀN: popup xóa không chứa tên phòng PH_13'); }
      await X.confirm(p);
      await X.idle(p);
      const active = (await p.locator('.ant-pagination-item-active').innerText().catch(() => '')).trim();
      const afterRows = await p.locator('.ant-table-tbody tr.ant-table-row').count();
      const empty = await p.locator('.ant-empty').count();
      const after = await totalNum(p);
      const ev = await shot(p, ID(13));
      mark(ID(13), active === '1' && afterRows === 10 && empty === 0 && after.n === 10 ? 'PASS' : 'FAIL', `trước xóa="${before.s}" · popup="${pop}" · sau: trang active=${active} · ${afterRows} dòng · rỗng=${empty} · nhãn="${after.s}"`, ev);
    }, { rooms: [NM(13)] });

    const cleanup = await sweepOwn(p);
    console.log('CLEANUP', JSON.stringify(cleanup));
    writeReport({ cleanup });
    X.finish({ cleanupLeft: left, cleanup });
    const fails = X.R.filter((r) => r.status === 'FAIL').length;
    await browser.close();
    process.exit(fails || cleanup.left ? 1 : 0);
  } catch (e) {
    FP.env = FP.env || ('KHÔNG ĐẠT — ' + String(e.message || e).split('\n')[0]);
    writeReport();
    console.log(FP.env);
    await browser.close().catch(() => {});
    process.exit(1);
  }
})();
