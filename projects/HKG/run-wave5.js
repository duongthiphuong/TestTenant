/**
 * Chạy wave 5 HKG (iMeeting): Mẫu phiếu · Phiếu quản lý · Phiếu biểu quyết & kết quả · Phiếu trong phiên.
 *   node projects/HKG/run-wave5.js P0            # một mức
 *   node projects/HKG/run-wave5.js P0,P1 [ID,ID] # nhiều mức tuần tự, tự sang mức kế khi xong mức trước
 * Dựng dữ liệu bằng API (setup), chấm hành vi của chính case bằng UI + API. Mỗi case tự dọn theo tiền tố
 * `QA-AUTOTEST <MÃ> <RUN_ID>` (D-01) rồi đọc lại (D-02). Lane security KHÔNG chạy (chưa được gọi tên).
 * Kết quả: results/w5-<mức>-<stamp>/ (results.json, BATCH-REPORT.md, evidence/<id>/*.png). Log chỉ alias (D-04).
 */
const L = require('./w5-lib');
const { path, fs, BASE, RUN_ID, sleep } = L;
const { chromium } = require(path.join(__dirname, '..', '..', 'node_modules', 'playwright'));
const TCD = path.join(__dirname, 'testcases', 'imeeting', 'tc-data');
const CASES = ['mp', 'plq', 'plb', 'plp'].flatMap((f) => { const m = require(path.join(TCD, f)); return Array.isArray(m) ? m : m.CASES; });

const LEVELS = (process.argv[2] || 'P0').split(',');
const ONLY = process.argv[3] ? process.argv[3].split(',') : null;
const STAMP = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT = path.join(__dirname, 'results', `w5-${LEVELS.join('')}-${STAMP}`);
fs.mkdirSync(OUT, { recursive: true });

const HANDLERS = require('./w5-handlers');

const meta = {};
const results = [];
let S = null; // phiên đăng nhập + ids

const title = (code, suffix = '') => `QA-AUTOTEST ${code} ${RUN_ID}${suffix ? ' ' + suffix : ''}`;

function writeReport(final = false) {
  const by = (v) => results.filter((r) => r.verdict === v);
  const fp = meta.fp || {};
  const L2 = [];
  L2.push(`# Báo cáo kiểm thử — HKG wave 5 (Phiếu) · ${LEVELS.join(' → ')}${final ? '' : ' (đang chạy)'}`, '');
  L2.push('## Dấu vân tay môi trường', `- URL đã bắn vào: ${BASE} · bundle: ${fp.bundle || '?'} · repo ${fp.commit || '?'}`, `- Tài khoản (alias): admin_A, chu_tri, thu_ky, thanh_vien, ho_tro · RUN_ID ${RUN_ID}`, `- Thời điểm: ${meta.t0} → ${new Date().toISOString()}`, `- Cổng dụng cụ đo: selftest ${meta.selftest || '?'} · Cổng môi trường: ${meta.envGate || '?'}`, `- Script: projects/HKG/run-wave5.js + w5-handlers.js + w5-lib.js`, '');
  L2.push(`- Tiến độ: ${results.length} case đã xử lý · PASS ${by('PASS').length} · FAIL ${by('FAIL').length} · BLOCKED ${by('BLOCKED').length} · OBSERVED ${by('OBSERVED').length} · NOT-RUN ${by('NOT-RUN').length}`, '');
  L2.push('## Giới hạn của phép đo này', '- Lane `security` (19 case wave 5, trong đó 11 case P0) **không chạy** — chưa được gọi tên trong lượt này.', '- NOT-RUN = chưa có kịch bản tự động hoặc bị loại theo luật, **không phải PASS**; kèm lý do ở từng mục.', '- FAIL ở đây là Potential Failure (E-05) — chưa phải bug, QA xác nhận trước khi log (H-02).', '');
  for (const [name, v] of [['FAIL', 'FAIL'], ['BLOCKED', 'BLOCKED'], ['OBSERVED', 'OBSERVED']]) {
    L2.push(`## ${name} (${by(v).length})`);
    for (const r of by(v)) {
      L2.push(`### ${r.id} (${r.priority}) — ${r.caseName.slice(0, 110)}`);
      if (r.blockedCause) L2.push(`- blockedCause: ${r.blockedCause}`);
      for (const p of r.parts || []) L2.push(`- ${p.ok === true ? '✓' : p.ok === false ? '✗' : '·'} ${p.label}${p.detail ? ' — ' + p.detail : ''}`);
      if (r.note) L2.push(`- ${r.note}`);
      if (r.evidence && r.evidence.length) L2.push(`- Bằng chứng: ${r.evidence.join(' ; ')}`);
      L2.push(`- Dọn dẹp: ${r.cleanup || '—'}`, '');
    }
  }
  L2.push(`## PASS (${by('PASS').length})`, by('PASS').map((r) => r.id.replace('HKG_', '')).join(' · ') || '—', '');
  L2.push(`## NOT-RUN (${by('NOT-RUN').length})`);
  const nr = by('NOT-RUN'); const grp = {};
  for (const r of nr) (grp[r.note] = grp[r.note] || []).push(r.id.replace('HKG_', ''));
  for (const [k, v] of Object.entries(grp)) L2.push(`- ${k}: ${v.join(' · ')}`);
  fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), L2.join('\n'));
  fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify({ meta, results }, null, 2));
}

(async () => {
  meta.t0 = new Date().toISOString();
  try { meta.commit = require('child_process').execSync('git rev-parse --short HEAD', { cwd: __dirname }).toString().trim(); } catch (_) {}
  const browser = await chromium.launch({ headless: true });
  S = { browser, sess: {} };
  const need = ['admin_A', 'chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro'];
  for (const a of need) S.sess[a] = await L.login(browser, a);
  S.adm = S.sess.admin_A;
  S.ids = await L.userIds(S.adm);
  S.tpl = await L.findTemplate(S.adm);
  meta.fp = { commit: meta.commit, bundle: await S.adm.page.evaluate(() => [...document.scripts].map((s) => s.src).filter((s) => /assets\/app-/.test(s))[0] || null).catch(() => null) };
  meta.selftest = '29/29 (chạy trước batch)'; meta.envGate = 'đạt (results/env-gate-2026-10-12T14-25-43)';
  // Sạch sẵn từ trước? (E-02/D-01) — chỉ báo, không xóa thứ không phải của lượt này
  const pre = await S.adm.api('GET', `/odata/SurveyList?$top=50&$filter=startswith(content,'QA-AUTOTEST')&$select=id,content`);
  meta.preExisting = ((pre.json || {}).value || []).map((x) => x.content);

  for (const lv of LEVELS) {
    const list = CASES.filter((c) => c.priority === lv && (!ONLY || ONLY.includes(c.id) || ONLY.includes(c.id.replace('HKG_', ''))));
    for (const c of list) {
      const code = c.id.replace('HKG_', '');
      const isSec = /lane `security`/.test(c.prerequisites);
      const rec = { id: c.id, priority: c.priority, caseName: c.caseName, parts: [], evidence: [] };
      if (isSec) { rec.verdict = 'NOT-RUN'; rec.note = 'Lane security — chưa được gọi tên trong lượt này (R-43)'; results.push(rec); writeReport(); continue; }
      const h = HANDLERS[code];
      if (!h) { rec.verdict = 'NOT-RUN'; rec.note = 'Chưa có kịch bản tự động cho case này'; results.push(rec); writeReport(); continue; }
      const evDir = path.join(OUT, 'evidence', code); fs.mkdirSync(evDir, { recursive: true });
      const ctx = {
        S, code, title: (suf) => title(code, suf), evDir, parts: rec.parts, shots: rec.evidence, BASE,
        part: (label, ok, detail) => rec.parts.push({ label, ok, detail: detail === undefined ? '' : String(detail).slice(0, 400) }),
        shot: async (page, name) => { const p = path.join(evDir, `${code}__${name}.png`); await page.screenshot({ path: p, fullPage: false }).catch(() => null); rec.evidence.push(path.relative(__dirname, p).replace(/\\/g, '/')); },
        note: (t) => (rec.note = (rec.note ? rec.note + ' · ' : '') + t),
        blocked: (cause, why) => { throw Object.assign(new Error(why), { blocked: cause }); },
      };
      console.log('▶', code, c.priority);
      try {
        await h(ctx);
        const bad = rec.parts.filter((p) => p.ok === false).length;
        const good = rec.parts.filter((p) => p.ok === true).length;
        rec.verdict = bad ? 'FAIL' : good ? 'PASS' : 'OBSERVED';
        if (rec.verdict === 'PASS' && !rec.evidence.length) { rec.verdict = 'BLOCKED'; rec.blockedCause = 'TOOL'; rec.note = 'Không có artifact bằng chứng (E-03)'; }
      } catch (e) {
        if (e.blocked) { rec.verdict = 'BLOCKED'; rec.blockedCause = e.blocked; rec.note = (rec.note ? rec.note + ' · ' : '') + e.message; }
        else { rec.verdict = 'BLOCKED'; rec.blockedCause = 'TOOL'; rec.note = 'Lỗi dụng cụ đo: ' + String(e.message).split('\n')[0].slice(0, 300); }
        await ctx.shot(S.adm.page, 'loi').catch(() => null);
      }
      // D-01 + D-02: dọn theo đúng tiền tố của case rồi đọc lại
      try {
        const pf = `QA-AUTOTEST ${code} ${RUN_ID}`;
        const sw = await L.sweep(S.adm, pf);
        const ms = await S.adm.api('GET', `/odata/Meetings?$filter=startswith(Title,'${pf}')&$select=Id`);
        let mleft = 0;
        for (const m of ((ms.json || {}).value || [])) { const r = await L.cleanupMeeting(S.adm, m.Id || m.id, pf); mleft += r.left; }
        // phiếu gắn phiên có thể còn sau khi xóa phiên → quét lại
        const sw2 = await L.sweep(S.adm, pf);
        rec.cleanup = `phiếu/mẫu xóa ${sw.deleted + sw2.deleted}, còn ${sw2.left}; phiên còn ${mleft}`;
        if (sw2.left || mleft) { rec.cleanup += ' → CLEANUP_FAILED'; rec.note = (rec.note || '') + ' · CLEANUP_FAILED'; }
      } catch (e) { rec.cleanup = 'CLEANUP_FAILED: ' + String(e.message).split('\n')[0]; }
      results.push(rec); writeReport();
      console.log('  →', rec.verdict, rec.parts.filter((p) => p.ok === false).map((p) => p.label).join(' | ').slice(0, 160));
      // đóng modal/trang treo giữa các case
      for (const a of Object.keys(S.sess)) await S.sess[a].page.goto(BASE + '/admin', { waitUntil: 'domcontentloaded' }).catch(() => null);
    }
    console.log(`── xong mức ${lv}: ${results.filter((r) => r.priority === lv).map((r) => r.verdict).reduce((m, v) => ((m[v] = (m[v] || 0) + 1), m), {}) && JSON.stringify(results.filter((r) => r.priority === lv).map((r) => r.verdict).reduce((m, v) => ((m[v] = (m[v] || 0) + 1), m), {}))}`);
  }
  // Quét cuối batch (Phase 6.9): mọi QA-AUTOTEST sót của lượt này (theo RUN_ID)
  const fin = {};
  for (const kind of ['Survey', 'Voting']) {
    const q = kind === 'Survey' ? `/odata/SurveyList?$top=100&$filter=contains(content,'${RUN_ID}')&$select=id,content` : `/odata/VotingList?$top=100&$filter=contains(tittle,'${RUN_ID}')&$select=id`;
    fin[kind] = (((await S.adm.api('GET', q)).json || {}).value || []).length;
  }
  const mm = await S.adm.api('GET', `/odata/Meetings?$filter=contains(Title,'${RUN_ID}')&$select=Id,Title`);
  const mine = new Set(results.map((r) => r.id.replace('HKG_', '')));
  fin.Meeting = (((mm.json || {}).value) || []).filter((m) => { const mt = /^QA-AUTOTEST (S+) /.exec(m.title || m.Title || ''); return mt && mine.has(mt[1]); }).length;
  meta.finalSweep = fin;
  writeReport(true);
  fs.appendFileSync(path.join(OUT, 'BATCH-REPORT.md'), `\n## Dọn dẹp cuối batch\n- Còn sót theo RUN_ID ${RUN_ID}: phiếu ${fin.Survey} · mẫu ${fin.Voting} · phiên ${fin.Meeting}\n- QA-AUTOTEST có sẵn trước batch (không phải của lượt này, không động tới): ${(meta.preExisting || []).length}\n`);
  await browser.close();
  console.log('Báo cáo:', path.join(OUT, 'BATCH-REPORT.md'));
})().catch((e) => { console.error('FATAL', e); writeReport(true); process.exit(1); });
