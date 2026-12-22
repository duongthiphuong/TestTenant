/**
 * Chạy HKG_PLP còn thiếu kết quả đo (không gồm PLP_59/60/62/63 và [security]).
 *   node --use-system-ca projects/HKG/run-w5-plp.js
 * Khuôn: run-wave5.js. Handler: w5-handlers-plp.js (không đụng w5-handlers.js).
 * Không bấm «Bắt đầu phiên». Self-test hỏng thì dừng, không chạy batch.
 */
const { spawnSync } = require('child_process');
const L = require('./w5-lib');
const { path, fs, BASE, RUN_ID, sleep } = L;
const { chromium } = require(path.join(__dirname, '..', '..', 'node_modules', 'playwright'));
const CASES = require('./testcases/imeeting/tc-data/plp');
const HANDLERS = require('./w5-handlers-plp');

const RUN_SEC = process.argv.includes('--security') || process.env.HKG_LANE_SECURITY === '1';
const SKIP = RUN_SEC ? new Set() : new Set(['HKG_PLP_59', 'HKG_PLP_60', 'HKG_PLP_62', 'HKG_PLP_63']);
// UI hiện tại = imeeting (w3-lib.BASE); API vẫn hopkhonggiay. Không ép về hopkhonggiay UI.
const EXPECT = BASE;
const STAMP = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT = path.join(__dirname, 'results', `w5-plp-${STAMP}`);
fs.mkdirSync(OUT, { recursive: true });

function decide(parts, evidence, opts = {}) {
  const bad = (parts || []).some((p) => p.ok === false);
  const good = (parts || []).some((p) => p.ok === true);
  if (opts.blocked) return 'BLOCKED';
  if (bad) return 'FAIL';
  if (opts.observe) return evidence.length ? 'OBSERVED' : 'BLOCKED';
  if (good && evidence.length) return 'PASS';
  if (good) return 'BLOCKED';
  return evidence.length ? 'OBSERVED' : 'BLOCKED';
}
function selftestLocal() {
  const t = [
    decide([{ ok: true }], ['a.png']) === 'PASS',
    decide([{ ok: true }], []) === 'BLOCKED',
    decide([{ ok: false }], ['a.png']) === 'FAIL',
    decide([{ ok: null }], ['a.png'], { observe: true }) === 'OBSERVED',
    decide([{ ok: true }, { ok: false }], ['a.png']) === 'FAIL',
    decide([{ ok: true }], [], { observe: true }) === 'BLOCKED',
  ];
  return { ok: t.every(Boolean), text: `${t.filter(Boolean).length}/${t.length}` };
}
function latestMeasured() {
  const root = path.join(__dirname, 'results');
  const latest = {};
  const walk = (d) => {
    for (const n of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, n.name);
      if (n.isDirectory()) walk(p);
      else if (n.name === 'results.json' || n.name === 'RESULT.json') {
        let j; try { j = JSON.parse(fs.readFileSync(p, 'utf8')); } catch (_) { continue; }
        if (require('./valid-execution-source').invalidBatch(j,p)) continue;
        const mt = fs.statSync(p).mtimeMs;
        for (const r of j.results || []) {
          if (!r.id || !String(r.id).startsWith('HKG_PLP_')) continue;
          if (!require('./valid-execution-source').measuredStatus(r)) continue;
          if (!latest[r.id] || mt > latest[r.id].mt) latest[r.id] = { mt, verdict: r.verdict };
        }
      }
    }
  };
  walk(root);
  return latest;
}
function isSec(c) {
  return /security/i.test(c.prerequisites || '') || /security/i.test(c.coverage || '') || /security/i.test(c.technique || '');
}

const measured = latestMeasured();
const ORDER = ['PLP_04', 'PLP_06', 'PLP_09', 'PLP_11', 'PLP_12', 'PLP_13', 'PLP_15', 'PLP_17', 'PLP_18', 'PLP_21', 'PLP_24', 'PLP_25', 'PLP_07', 'PLP_33', 'PLP_03', 'PLP_05', 'PLP_10', 'PLP_14', 'PLP_26', 'PLP_29', 'PLP_30', 'PLP_32', 'PLP_55', 'PLP_51', 'PLP_58', 'PLP_01', 'PLP_02', 'PLP_19', 'PLP_20', 'PLP_22', 'PLP_23', 'PLP_27', 'PLP_28', 'PLP_31', 'PLP_34', 'PLP_37', 'PLP_38', 'PLP_39', 'PLP_40', 'PLP_41', 'PLP_42', 'PLP_43', 'PLP_44', 'PLP_45', 'PLP_49', 'PLP_50', 'PLP_52', 'PLP_53', 'PLP_54', 'PLP_56', 'PLP_57', 'PLP_61', 'PLP_64', 'PLP_65'];
const ONLY = (process.argv[2] || '').split(',').filter(Boolean);
const scope = CASES.filter((c) => c.id.startsWith('HKG_PLP_') && !SKIP.has(c.id) && (RUN_SEC || !isSec(c)) && (!ONLY.length ? !measured[c.id] : ONLY.includes(c.id)));
const byId = Object.fromEntries(scope.map((c) => [c.id.replace('HKG_', ''), c]));
const list = [...ORDER.filter((id) => byId[id]).map((id) => byId[id]), ...scope.filter((c) => !ORDER.includes(c.id.replace('HKG_', '')))];

const meta = { t0: new Date().toISOString(), q182: [], lessons: [] };
const results = [];
let S = null;

const titleOf = (code, suffix = '') => `QA-AUTOTEST ${code} ${RUN_ID}${suffix ? ' ' + suffix : ''}`;

function hygiene(rows) {
  const bad = [];
  const sample = /^(Đang tải…|Đang tìm kiếm|Loading|Vui lòng thử lại|\.{3}|)$/;
  for (let i = 1; i < rows.length; i++) {
    if (!rows[i].parts || !rows[i].parts.length || rows[i].verdict === 'NOT-RUN') continue;
    if (JSON.stringify(rows[i].parts) === JSON.stringify(rows[i - 1].parts)) bad.push(`${rows[i].id} trùng byte case liền trước`);
  }
  for (const r of rows) {
    for (const p of r.parts || []) {
      if (p.ok === true && sample.test(String(p.detail || '').trim())) bad.push(`${r.id} chuỗi mẫu «${p.detail}»`);
    }
  }
  return bad;
}

function writeReport(final = false) {
  const by = (v) => results.filter((r) => r.verdict === v);
  const fp = meta.fp || {};
  const L2 = [];
  if (meta.invalidated) {
    L2.push('> **INVALIDATED (E-04).** Phép đo không đáng tin. Không trích số ở file này sang báo cáo khác.', `> ${meta.invalidated}`, '');
  }
  L2.push(`# Báo cáo kiểm thử — HKG phiếu trong phiên (PLP)${final ? '' : ' (đang chạy)'}`, '');
  L2.push('## Dấu vân tay môi trường', `- URL đã bắn vào: ${fp.url || BASE} · bundle: ${fp.bundle || '?'} · repo ${fp.commit || '?'}`, `- Tài khoản (alias): admin_A, chu_tri, thu_ky, thanh_vien, ho_tro, nguoi_uy_quyen, nguoi_duyet_tl · RUN_ID ${RUN_ID}`, `- Thời điểm: ${meta.t0} → ${new Date().toISOString()}`, `- Cổng dụng cụ đo: ${meta.selftest || '?'} · Cổng môi trường: ${meta.envGate || '?'}`, `- Vệ sinh dữ liệu: ${meta.hygiene || 'chưa chấm'}`, `- Script: projects/HKG/run-w5-plp.js + w5-handlers-plp.js`, '');
  L2.push(`- Tiến độ: ${results.length}/${list.length} · PASS ${by('PASS').length} · FAIL ${by('FAIL').length} · BLOCKED ${by('BLOCKED').length} · OBSERVED ${by('OBSERVED').length} · NOT-RUN ${by('NOT-RUN').length}`, '');
  L2.push('## Giới hạn của phép đo này', '- Không chạy HKG_PLP_59, PLP_60, PLP_62, PLP_63 và mọi case [security].', '- Không chạy lại case đã có kết quả đo (không tính NOT-RUN): ' + (Object.keys(measured).filter((id) => id.startsWith('HKG_PLP_')).join(', ') || '—') + '.', '- Không bấm «Bắt đầu phiên».', '- Q-HKG-182 chỉ được trích khi đã tới bước «Chạy phiếu» lúc phiên còn Công bố mà build chặn. Không gắn được phiếu vào phiên thì là ENV, không phải câu trả lời cho Q-HKG-182.', '- FAIL là Potential Failure (E-05), chưa phải bug, không tạo ticket (H-02).', '');
  L2.push('## Case kẹt Q-HKG-182', (meta.q182.length ? meta.q182.map((x) => `- ${x}`).join('\n') : '- Không có case nào bị chặn đúng ở bước Chạy phiếu khi phiên Công bố.'), '');
  for (const [name, v] of [['FAIL', 'FAIL'], ['BLOCKED', 'BLOCKED'], ['OBSERVED', 'OBSERVED']]) {
    L2.push(`## ${name} (${by(v).length})`);
    for (const r of by(v)) {
      L2.push(`### ${r.id} (${r.priority}) — ${(r.caseName || '').slice(0, 110)}`);
      if (r.blockedCause) L2.push(`- blockedCause: ${r.blockedCause}`);
      for (const p of r.parts || []) L2.push(`- ${p.ok === true ? '✓' : p.ok === false ? '✗' : '·'} ${p.label}${p.detail ? ' — ' + p.detail : ''}`);
      if (r.note) L2.push(`- ${r.note}`);
      if (r.evidence && r.evidence.length) L2.push(`- Bằng chứng: ${r.evidence.join(' ; ')}`);
      L2.push(`- Dọn dẹp: ${r.cleanup || '—'}`, '');
    }
    if (!by(v).length) L2.push('', '');
  }
  L2.push(`## PASS (${by('PASS').length})`, by('PASS').map((r) => r.id.replace('HKG_', '')).join(' · ') || '—', '');
  L2.push(`## NOT-RUN (${by('NOT-RUN').length})`);
  const grp = {};
  for (const r of by('NOT-RUN')) (grp[r.note] = grp[r.note] || []).push(r.id.replace('HKG_', ''));
  for (const [k, v] of Object.entries(grp)) L2.push(`- ${k}: ${v.join(' · ')}`);
  if (meta.lessons.length) {
    L2.push('', '## Bài học UI / TC đề xuất');
    meta.lessons.forEach((x, i) => L2.push(`| L${i + 1} | ${x} | — | chưa ghi CASE-LIST |`));
  }
  fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), L2.join('\n'));
  fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify({ meta, results }, null, 2));
}

async function cleanupCase(code) {
  const pf = `QA-AUTOTEST ${code} ${RUN_ID}`;
  const list = await S.adm.api('GET', `/odata/SurveyList?$top=100&$filter=startswith(content,'${pf.replace(/'/g, "''")}')&$select=id,status,content`);
  for (const x of ((list.json || {}).value || [])) {
    if (x.status && !/^(Active|Draft)$/i.test(x.status)) await S.adm.api('PUT', '/api/survey/close/' + x.id, {});
  }
  const sw = await L.sweep(S.adm, pf);
  const ms = await S.adm.api('GET', `/odata/Meetings?$top=50&$filter=startswith(Title,'QA-AUTOTEST ${code}')&$select=Id,Title`);
  let mleft = 0; let mdel = 0;
  for (const m of ((ms.json || {}).value || [])) {
    const mt = m.Title || m.title || '';
    if (!mt.includes(RUN_ID)) continue;
    const r = await L.cleanupMeeting(S.adm, m.Id || m.id, mt);
    mleft += r.left; mdel += 1;
  }
  const sw2 = await L.sweep(S.adm, pf);
  return { text: `phiếu/mẫu xóa ${sw.deleted + sw2.deleted}, còn ${sw2.left}; phiên dọn ${mdel}, còn ${mleft}`, left: sw2.left + mleft };
}

(async () => {
  const local = selftestLocal();
  const ext = spawnSync(process.execPath, [path.join(__dirname, '..', '..', 'shared', 'measurement-integrity', 'selftest.js')], { encoding: 'utf8' });
  const extOk = ext.status === 0 && /29 đạt/.test(ext.stdout || '');
  meta.selftest = extOk && local.ok ? `ĐẠT — vệ sinh 29/29 · chấm ${local.text}` : `KHÔNG ĐẠT — vệ sinh ${extOk ? '29/29' : 'hỏng'} · chấm ${local.text}`;
  console.log('self-test:', meta.selftest);
  if (!extOk || !local.ok) {
    meta.envGate = 'không chạy — self-test hỏng';
    writeReport(true);
    console.error('DỪNG. Self-test không đạt.');
    process.exit(2);
  }
  try { meta.commit = require('child_process').execSync('git rev-parse --short HEAD', { cwd: __dirname }).toString().trim(); } catch (_) {}
  const browser = await chromium.launch({ headless: true });
  S = { browser, sess: {} };
  const need = ['admin_A', 'chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro', 'nguoi_uy_quyen', 'nguoi_duyet_tl'];
  for (const a of need) {
    try { S.sess[a] = await L.login(browser, a); }
    catch (e) { console.error('login', a, String(e.message).split('\n')[0]); }
  }
  if (!S.sess.admin_A || !S.sess.chu_tri || !S.sess.thanh_vien) {
    meta.envGate = 'KHÔNG ĐẠT — thiếu phiên đăng nhập';
    fs.writeFileSync(path.join(__dirname, 'results', 'ENV-GATE-FAILED-w5-plp.md'), `# Cổng môi trường không đạt\n\n- URL: ${BASE}\n- Thiếu alias đăng nhập được trong admin_A / chu_tri / thanh_vien.\n`);
    writeReport(true);
    await browser.close();
    process.exit(2);
  }
  S.adm = S.sess.admin_A;
  if (new URL(S.adm.page.url()).origin !== EXPECT) {
    await S.adm.page.goto(EXPECT + '/admin', { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
  }
  const origin = new URL(S.adm.page.url()).origin;
  if (origin !== EXPECT) {
    meta.envGate = `KHÔNG ĐẠT — đang ở ${origin}, dự kiến ${EXPECT}`;
    writeReport(true);
    await browser.close();
    process.exit(2);
  }
  S.ids = await L.userIds(S.adm);
  S.tpl = await L.findTemplate(S.adm);
  meta.fp = {
    url: origin,
    commit: meta.commit,
    bundle: await S.adm.page.evaluate(() => [...document.scripts].map((s) => s.src).find((s) => /assets\/app-/.test(s)) || null).catch(() => null),
  };
  let canary = null;
  let canaryErr = null;
  try {
    canary = await L.seedMeetingFree(S.adm, S.ids, S.tpl, { tag: 'PLP_CANARY', durMin: 30, hours: [6, 7, 8, 9, 10, 14, 15, 16, 17, 18] });
  } catch (e) {
    canaryErr = String(e && e.message || e).split('\n')[0].slice(0, 220);
    try {
      canary = await L.seedMeeting(S.adm, S.ids, S.tpl, { tag: 'PLP_CANARY', tomorrow: { hh: 21 }, durMin: 30, dayOffset: 2 });
    } catch (e2) {
      canaryErr = (canaryErr || '') + ' · fallback: ' + String(e2 && e2.message || e2).split('\n')[0].slice(0, 180);
    }
  }
  if (!canary) {
    meta.envGate = `KHÔNG ĐẠT — canary seed fail: ${canaryErr || 'unknown'}`;
    fs.writeFileSync(path.join(__dirname, 'results', 'ENV-GATE-FAILED-w5-plp.md'), `# Cổng môi trường không đạt\n\n- ${meta.envGate}\n- URL: ${origin}\n`);
    writeReport(true);
    await browser.close();
    process.exit(2);
  }
  const gone = await L.cleanupMeeting(S.adm, canary.id, canary.title);
  meta.envGate = gone.left === 0 && String(canary.statusAfter) === 'ANNOUNCED' ? `ĐẠT — đúng hệ ${origin}, canary phiên Công bố tạo rồi xóa (còn ${gone.left})` : `KHÔNG ĐẠT — canary còn ${gone.left}, trạng thái ${canary.statusAfter}`;
  console.log('env:', meta.envGate);
  if (!meta.envGate.startsWith('ĐẠT')) {
    fs.writeFileSync(path.join(__dirname, 'results', 'ENV-GATE-FAILED-w5-plp.md'), `# Cổng môi trường không đạt\n\n- ${meta.envGate}\n- URL: ${origin}\n`);
    writeReport(true);
    await browser.close();
    process.exit(2);
  }
  const pre = await S.adm.api('GET', "/odata/SurveyList?$top=50&$filter=startswith(content,'QA-AUTOTEST')&$select=id,content");
  meta.preExisting = ((pre.json || {}).value || []).length;
  console.log('Phạm vi', list.length, 'case. Đã có đo:', Object.keys(measured).length);

  let circuit = null;
  async function ensureAdmin() {
    let ping = { status: 0 };
    try { ping = await S.adm.api('GET', '/odata/Users?$top=1&$select=id'); } catch (_) { ping = { status: 0 }; }
    if (ping.status >= 200 && ping.status < 300 && ping.json) return true;
    await S.adm.ctx.close().catch(() => null);
    let last = null;
    for (let i = 0; i < 3; i++) {
      try {
        S.sess.admin_A = await L.login(S.browser, 'admin_A');
        S.adm = S.sess.admin_A;
        await S.adm.page.waitForTimeout(1500);
        console.log('đăng nhập lại admin_A, HTTP ping trước đó', ping.status, 'lần', i + 1);
        return true;
      } catch (e) {
        last = e;
        console.log('login admin_A thất bại lần', i + 1, String(e.message || e).split('\n')[0].slice(0, 120));
        await sleep(2500);
      }
    }
    throw Object.assign(new Error('Không đăng nhập lại được admin_A: ' + String(last && last.message || last).split('\n')[0].slice(0, 180)), { blocked: 'ENV' });
  }
  for (const c of list) {
    const code = c.id.replace('HKG_', '');
    const rec = { id: c.id, priority: c.priority, caseName: c.caseName, parts: [], evidence: [], q182: false };
    const h = HANDLERS[code];
    try {
      await ensureAdmin();
    } catch (e) {
      rec.verdict = 'BLOCKED';
      rec.blockedCause = e.blocked || 'ENV';
      rec.note = e.message;
      results.push(rec); writeReport();
      console.log('▶', code, c.priority);
      console.log('  →', rec.verdict, (rec.note || '').slice(0, 140));
      continue;
    }
    if (circuit === 'ENV' && h && h.needs === 'link') {
      rec.verdict = 'NOT-RUN';
      rec.note = 'Ngắt mạch ENV — gắn phiếu vào phiên đã thất bại quá ngưỡng, không chạy lại cùng một lỗi';
      results.push(rec); writeReport();
      continue;
    }
    if (!h) {
      rec.verdict = 'NOT-RUN'; rec.note = 'Chưa có kịch bản tự động cho case này';
      results.push(rec); writeReport(); continue;
    }
    const evDir = path.join(OUT, 'evidence', code); fs.mkdirSync(evDir, { recursive: true });
    const ctx = {
      S, code, BASE, parts: rec.parts,
      title: (suf) => titleOf(code, suf),
      part: (label, ok, detail) => rec.parts.push({ label, ok, detail: (detail === undefined || detail === '') ? (ok ? 'Đạt' : 'Không đạt') : String(detail).slice(0, 400) }),
      watch: (label, detail) => rec.parts.push({ label, ok: null, detail: String(detail).slice(0, 400) }),
      onlyWatch: () => { rec.scoreMode = 'observe'; },
      noteQ182: () => { rec.q182 = true; },
      shot: async (page, name) => {
        const p = path.join(evDir, `${code}__${name}.png`);
        await page.screenshot({ path: p, fullPage: false }).catch(() => null);
        rec.evidence.push(path.relative(__dirname, p).replace(/\\/g, '/'));
      },
      blocked: (cause, why) => { throw Object.assign(new Error(why), { blocked: cause }); },
    };
    console.log('▶', code, c.priority);
    try {
      await h(ctx);
      rec.verdict = decide(rec.parts, rec.evidence, { observe: rec.scoreMode === 'observe' });
      if (rec.verdict === 'BLOCKED' && !rec.blockedCause) { rec.blockedCause = 'TOOL'; rec.note = 'Không có artifact bằng chứng (E-03)'; }
    } catch (e) {
      if (e.blocked) { rec.verdict = 'BLOCKED'; rec.blockedCause = e.blocked; rec.note = e.message; }
      else { rec.verdict = 'BLOCKED'; rec.blockedCause = 'TOOL'; rec.note = 'Lỗi dụng cụ đo: ' + String(e.message).split('\n')[0].slice(0, 300); }
      await ctx.shot(S.adm.page, 'loi').catch(() => null);
    }
    if (rec.q182) meta.q182.push(`${c.id}: ${rec.note || rec.verdict}`);
    try {
      const cl = await cleanupCase(code);
      rec.cleanup = cl.text;
      if (cl.left) { rec.cleanup += ' → CLEANUP_FAILED'; rec.note = (rec.note || '') + ' · CLEANUP_FAILED'; }
    } catch (e) { rec.cleanup = 'CLEANUP_FAILED: ' + String(e.message).split('\n')[0]; }
    results.push(rec); writeReport();
    console.log('  →', rec.verdict, (rec.note || '').slice(0, 140));
    for (const a of Object.keys(S.sess)) await S.sess[a].page.goto(BASE + '/admin', { waitUntil: 'domcontentloaded' }).catch(() => null);
    if (results.length % 10 === 0) {
      const envN = results.filter((r) => r.blockedCause === 'ENV').length;
      if (envN / results.length > 0.3) {
        circuit = 'ENV';
        const rest = list.slice(list.indexOf(c) + 1).filter((x) => HANDLERS[x.id.replace('HKG_', '')] && HANDLERS[x.id.replace('HKG_', '')].needs === 'link').map((x) => x.id);
        fs.writeFileSync(path.join(OUT, 'CIRCUIT-BREAK.md'), `# Ngắt mạch\n\n- Nguyên nhân: ENV — Lưu phiên không gắn phiếu (toast thất bại, Nơi sử dụng vẫn «Độc lập»).\n- Đã chạy: ${results.length}. Bị chặn ENV: ${envN}.\n- Không bấm Bắt đầu phiên. Đây không phải câu trả lời cho Q-HKG-182.\n- Case còn lại phụ thuộc gắn phiếu, chạy được khi lỗi này hết:\n${rest.map((id) => '- ' + id).join('\n')}\n`);
        meta.circuit = `ENV ${envN}/${results.length}`;
        console.log('NGẮT MẠCH ENV', meta.circuit);
      }
    }
  }

  const fin = { Survey: 0, Meeting: 0 };
  const qs = await S.adm.api('GET', `/odata/SurveyList?$top=200&$filter=contains(content,'${RUN_ID}')&$select=id,content,status`);
  const surveys = ((qs.json || {}).value || []).filter((x) => String(x.content || '').includes('QA-AUTOTEST') && String(x.content).includes(RUN_ID));
  for (const x of surveys) {
    if (x.status && !/^(Active|Draft)$/i.test(x.status)) await S.adm.api('PUT', '/api/survey/close/' + x.id, {});
    await S.adm.api('DELETE', '/api/survey/' + x.id);
  }
  const qs2 = await S.adm.api('GET', `/odata/SurveyList?$top=200&$filter=contains(content,'${RUN_ID}')&$select=id,content`);
  fin.Survey = ((qs2.json || {}).value || []).filter((x) => String(x.content || '').includes(RUN_ID)).length;
  const mm = await S.adm.api('GET', `/odata/Meetings?$top=100&$filter=contains(Title,'${RUN_ID}')&$select=Id,Title`);
  for (const m of ((mm.json || {}).value || [])) {
    const mt = m.Title || m.title || '';
    if (!mt.includes('QA-AUTOTEST') || !mt.includes(RUN_ID)) continue;
    await L.cleanupMeeting(S.adm, m.Id || m.id, mt);
  }
  const mm2 = await S.adm.api('GET', `/odata/Meetings?$top=100&$filter=contains(Title,'${RUN_ID}')&$select=Id,Title`);
  fin.Meeting = ((mm2.json || {}).value || []).filter((m) => String(m.Title || m.title || '').includes(RUN_ID)).length;
  meta.finalSweep = fin;
  const hy = hygiene(results);
  meta.hygiene = hy.length ? 'INVALIDATED' : 'SẠCH';
  if (hy.length) { meta.invalidated = hy.join(' · '); }
  if (!meta.lessons.length) meta.lessons.push('Tab Phiếu lấy ý kiến của form phiên có «Thêm phiếu lấy ý kiến» và ngăn kéo «Chọn từ danh sách phiếu» (ô tick, Xác nhận, Hủy).');
  writeReport(true);
  fs.appendFileSync(path.join(OUT, 'BATCH-REPORT.md'), `\n## Dọn dẹp cuối batch\n- Đã quét theo RUN_ID ${RUN_ID}. Đọc lại: phiếu còn ${fin.Survey} · phiên còn ${fin.Meeting}\n- QA-AUTOTEST có sẵn trước batch (không đụng): ${meta.preExisting}\n`);
  await browser.close();
  console.log('Báo cáo:', path.join(OUT, 'BATCH-REPORT.md'));
  console.log('CÒN', JSON.stringify(fin));
})().catch((e) => { console.error('FATAL', String(e && e.stack || e).split('\n').slice(0, 4).join('\n')); writeReport(true); process.exit(1); });
