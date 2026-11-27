/**
 * Chạy nốt HKG Phiếu - Biểu quyết và kết quả (HKG_PLB_*) chưa có kết quả đo.
 * Bỏ PLB_34, PLB_72, PLB_73, PLB_74 và mọi case [security]. Không sửa w5-handlers.js.
 *   node --use-system-ca projects/HKG/run-w5-plb.js
 * Không bấm «Bắt đầu phiên». Không đổi vai trò. Không commit.
 */
const { spawnSync } = require('child_process');
const L = require('./w5-lib');
const { path, fs, BASE, RUN_ID } = L;
const { xacNhanDungHe } = require(path.join(__dirname, '..', '..', 'shared', 'measurement-integrity', 'dau-van-tay'));
const { kiemVeSinh } = require(path.join(__dirname, '..', '..', 'shared', 'measurement-integrity', 've-sinh'));
const { chromium } = require(path.join(__dirname, '..', '..', 'node_modules', 'playwright'));

const DU_KIEN = 'https://imeeting.ddns.net'; // FE UI 2026-11; API vẫn hopkhonggiay (w3-lib)
const RUN_SEC = process.argv.includes('--security') || process.env.HKG_LANE_SECURITY === '1';
const SEC = RUN_SEC ? new Set() : new Set(['HKG_PLB_34', 'HKG_PLB_72', 'HKG_PLB_73', 'HKG_PLB_74']);
const TCD = path.join(__dirname, 'testcases', 'imeeting', 'tc-data');
const CASES = require(path.join(TCD, 'plb'));
const STAMP = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT = path.join(__dirname, 'results', `w5-plb-${STAMP}`);

function cham(parts, evidence) {
  const bad = parts.some((p) => p.ok === false);
  const good = parts.some((p) => p.ok === true);
  let v = bad ? 'FAIL' : good ? 'PASS' : 'OBSERVED';
  if (v === 'PASS' && !evidence.length) return 'BLOCKED';
  return v;
}
function selftestCucBo() {
  const t = [
    ['PASS có ảnh', cham([{ ok: true }], ['a.png']) === 'PASS'],
    ['PASS không ảnh thành BLOCKED', cham([{ ok: true }], []) === 'BLOCKED'],
    ['FAIL giữ FAIL', cham([{ ok: false }], ['a.png']) === 'FAIL'],
    ['chỉ ghi nhận là OBSERVED', cham([{ ok: null }], ['a.png']) === 'OBSERVED'],
    ['FAIL không bị đổi thành PASS', cham([{ ok: false }, { ok: true }], []) === 'FAIL'],
  ];
  const hong = t.filter((x) => !x[1]).map((x) => x[0]);
  return { dat: t.length - hong.length, tong: t.length, hong };
}
function daDo() {
  const hits = {};
  const root = path.join(__dirname, 'results');
  const walk = (dir) => {
    if (!fs.existsSync(dir)) return;
    for (const name of fs.readdirSync(dir)) {
      const p = path.join(dir, name);
      let st; try { st = fs.statSync(p); } catch { continue; }
      if (st.isDirectory()) { if (p !== OUT) walk(p); continue; }
      if (name !== 'results.json') continue;
      let j; try { j = JSON.parse(fs.readFileSync(p, 'utf8')); } catch { continue; }
      if (require('./valid-execution-source').invalidBatch(j, p)) continue;
      const t0 = (j.meta && j.meta.t0) || st.mtime.toISOString();
      for (const r of j.results || []) {
        const validVerdict = require('./valid-execution-source').measuredStatus(r);
        if (!/^HKG_PLB_/.test(r.id) || !validVerdict) continue;
        if (!hits[r.id] || hits[r.id].t < t0) hits[r.id] = { t: t0, verdict: validVerdict, file: p };
      }
    }
  };
  walk(root);
  return hits;
}

const meta = {};
const results = [];
const questions = [];
let S = null;
const titleOf = (code, suffix = '') => `QA-AUTOTEST ${code} ${RUN_ID}${suffix ? ' ' + suffix : ''}`;

function writeReport(final = false) {
  const by = (v) => results.filter((r) => r.verdict === v);
  const fp = meta.fp || {};
  const L2 = [];
  L2.push(`# Báo cáo kiểm thử — HKG Phiếu biểu quyết và kết quả${final ? '' : ' (đang chạy)'}`, '');
  L2.push('## Dấu vân tay môi trường');
  L2.push(`- URL đã bắn vào: ${fp.url || BASE}`);
  L2.push(`- Commit / phiên bản: ${fp.commit || '?'} · bundle: ${fp.bundle || '?'}`);
  L2.push(`- Tài khoản (alias): admin_A, chu_tri, thu_ky, thanh_vien, ho_tro · RUN_ID ${RUN_ID}`);
  L2.push(`- Thời điểm: ${meta.t0 || '?'} → ${new Date().toISOString()}`);
  L2.push(`- Run ID: ${RUN_ID} | Môi trường: stag`);
  L2.push(`- Cổng dụng cụ đo: ${meta.selftest || '?'} · Cổng môi trường: ${meta.envGate || '?'}`);
  L2.push(`- Vệ sinh dữ liệu: ${meta.hygiene || '(chưa chốt)'}`);
  L2.push('- Script: projects/HKG/run-w5-plb.js + w5-handlers-plb.js + w5-lib.js', '');
  L2.push(`- Tiến độ: ${results.length}/${meta.scope || '?'} · PASS ${by('PASS').length} · FAIL ${by('FAIL').length} · BLOCKED ${by('BLOCKED').length} · OBSERVED ${by('OBSERVED').length} · NOT-RUN ${by('NOT-RUN').length} · INVALIDATED ${by('INVALIDATED').length}`, '');
  L2.push('## Giới hạn của phép đo này');
  L2.push('- Lane security và HKG_PLB_34, PLB_72, PLB_73, PLB_74 không chạy.');
  L2.push(`- Case đã có kết quả đo trước, không chạy lại: ${(meta.skipMeasured || []).join(' · ') || '—'}`);
  L2.push('- Không bấm «Bắt đầu phiên». Không đổi vai trò. FAIL là Potential Failure — chưa tạo bug ticket.');
  L2.push('- Phần ghi «chưa chấm» là quan sát, không phải kết luận đạt/không đạt.', '');
  if (meta.hygiene && /INVALIDATED/.test(meta.hygiene)) {
    L2.push('> INVALIDATED — không trích số liệu lượt này sang báo cáo khác.', '');
  }
  for (const [name, v] of [['FAIL', 'FAIL'], ['BLOCKED', 'BLOCKED'], ['OBSERVED', 'OBSERVED'], ['INVALIDATED', 'INVALIDATED']]) {
    L2.push(`## ${name} (${by(v).length})`);
    for (const r of by(v)) {
      L2.push(`### ${r.id} (${r.priority}) — ${r.caseName.slice(0, 110)}`);
      if (r.blockedCause) L2.push(`- blockedCause: ${r.blockedCause}`);
      for (const p of r.parts || []) L2.push(`- ${p.ok === true ? '✓' : p.ok === false ? '✗' : '·'} ${p.label}${p.detail ? ' — ' + p.detail : ''}`);
      if (r.note) L2.push(`- ${r.note}`);
      if (r.evidence && r.evidence.length) L2.push(`- Bằng chứng: ${r.evidence.join(' ; ')}`);
      L2.push(`- Dọn dẹp: ${r.cleanup || '—'}`, '');
    }
    if (!by(v).length) L2.push('');
  }
  L2.push(`## PASS (${by('PASS').length})`, by('PASS').map((r) => r.id.replace('HKG_', '')).join(' · ') || '—', '');
  L2.push(`## NOT-RUN (${by('NOT-RUN').length})`);
  const grp = {};
  for (const r of by('NOT-RUN')) (grp[r.note] = grp[r.note] || []).push(r.id.replace('HKG_', ''));
  for (const [k, v] of Object.entries(grp)) L2.push(`- ${k}: ${v.join(' · ')}`);
  L2.push('', '## Dọn dẹp');
  L2.push(`- Theo từng case: xem mục trên. Cuối batch: ${meta.finalSweep ? `phiếu ${meta.finalSweep.Survey} · mẫu ${meta.finalSweep.Voting} · phiên ${meta.finalSweep.Meeting}` : '(chưa quét cuối)'}`);
  L2.push('', '## Bài học UI / TC đề xuất');
  L2.push('| # | Quan sát trên UI | Case/ID đề xuất | Đã ghi vào CASE-LIST? |');
  L2.push('|---|---|---|---|');
  const lessons = meta.lessons || [];
  if (!lessons.length) L2.push('| L1 | Chưa phát sinh control mới ngoài bước case trong lượt này | — | chưa |');
  else lessons.forEach((x, i) => L2.push(`| L${i + 1} | ${x} | — | chưa |`));
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), L2.join('\n'));
  fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify({ meta, results }, null, 2));
  if (questions.length) {
    fs.writeFileSync(path.join(OUT, 'QUESTIONS.md'), questions.map((q, i) => `### Q${i + 1} — ${q.title}\n- Phát sinh ở: ${q.id}\n- Vấn đề: ${q.why}\n- Ảnh hưởng: ${q.id}\n- Cần ai trả lời: BA / Dev\n`).join('\n'));
  }
}

(async () => {
  const st = spawnSync(process.execPath, [path.join(__dirname, '..', '..', 'shared', 'measurement-integrity', 'selftest.js')], { encoding: 'utf8' });
  const cuc = selftestCucBo();
  if (st.status !== 0 || cuc.hong.length) {
    console.error('SELFTEST KHÔNG ĐẠT — dừng, không chạy batch');
    console.error(st.stdout || '', st.stderr || '', cuc.hong.join(','));
    process.exit(2);
  }
  meta.selftest = `ĐẠT — measurement-integrity (${(st.stdout || '').trim()}) · chấm cục bộ ${cuc.dat}/${cuc.tong}`;
  console.log('self-test:', meta.selftest);
  xacNhanDungHe(BASE, DU_KIEN);
  meta.t0 = new Date().toISOString();
  try { meta.commit = require('child_process').execSync('git rev-parse --short HEAD', { cwd: __dirname }).toString().trim(); } catch (_) {}
  fs.mkdirSync(OUT, { recursive: true });

  const measured = daDo();
  const base = require('./w5-handlers');
  const extra = require('./w5-handlers-plb')(base);
  const list = CASES.filter((c) => c.id.startsWith('HKG_PLB_')).filter((c) => {
    if (SEC.has(c.id) || /\[security\]/i.test(c.caseName || '') || /lane `security`/.test(c.prerequisites || '')) return false;
    const only=(process.argv[2]||'').split(',').filter(Boolean);
    if (only.length ? !only.includes(c.id) : measured[c.id]) return false;
    return true;
  }).sort((a, b) => a.id.localeCompare(b.id, 'en', { numeric: true }));
  meta.skipMeasured = Object.keys(measured).map((id) => id.replace('HKG_', '') + '=' + measured[id].verdict);
  meta.scope = list.length;
  meta.fp = { url: BASE, commit: meta.commit || null, bundle: null };
  console.log('Phạm vi', list.length, 'case. Bỏ đã đo', meta.skipMeasured.length, '· bỏ security 34/72/73/74');

  const browser = await chromium.launch({ headless: true });
  S = { browser, sess: {} };
  const need = ['admin_A', 'chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro'];
  try {
    for (const a of need) {
      S.sess[a] = await L.login(browser, a);
      S.sess[a].page.setDefaultTimeout(20000);
      S.sess[a].page.setDefaultNavigationTimeout(60000);
    }
  } catch (e) {
    meta.envGate = 'KHÔNG ĐẠT — đăng nhập';
    fs.writeFileSync(path.join(__dirname, 'results', 'ENV-GATE-FAILED-w5-plb.md'), `# Cổng môi trường không đạt\n- URL: ${BASE}\n- Lỗi đăng nhập: ${String(e.message).slice(0, 300)}\n- Thời điểm: ${meta.t0}\n`);
    writeReport(true); await browser.close(); process.exit(2);
  }
  S.adm = S.sess.admin_A;
  S.ids = await L.userIds(S.adm);
  const me = await S.adm.api('GET', '/odata/Users?$top=1&$select=id');
  await S.adm.page.goto(BASE + '/admin/votings/surveys', { waitUntil: 'networkidle', timeout: 60000 }).catch(() => null);
  await L.sleep(2000);
  const body = await S.adm.page.evaluate(() => document.body.innerText).catch(() => '');
  const canary = /phiếu/i.test(body) && /\/admin\/votings\/surveys/.test(new URL(S.adm.page.url()).pathname);
  meta.fp.bundle = await S.adm.page.evaluate(() => [...document.scripts].map((s) => s.src).filter((s) => /assets\/app-/.test(s))[0] || null).catch(() => null);
  meta.fp.url = new URL(S.adm.page.url()).origin === new URL(BASE).origin ? BASE : S.adm.page.url();
  if (me.status !== 200 || !canary || !S.ids.thanh_vien || !S.ids.chu_tri) {
    meta.envGate = `KHÔNG ĐẠT — me=${me.status} canary=${canary} url=${S.adm.page.url()}`;
    fs.writeFileSync(path.join(__dirname, 'results', 'ENV-GATE-FAILED-w5-plb.md'), `# Cổng môi trường không đạt\n- URL đã mở: ${S.adm.page.url()}\n- Users HTTP ${me.status} · thấy chữ phiếu: ${canary}\n- Đoạn trang (đã bỏ email): ${body.replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\\.[A-Z]{2,}/gi, '[email]').replace(/\\s+/g, ' ').slice(0, 240)}\n- Thời điểm: ${meta.t0}\n`);
    writeReport(true); await browser.close(); process.exit(2);
  }
  meta.envGate = 'ĐẠT — đăng nhập 5 alias, Users 200, mở được «Phiếu lấy ý kiến»';
  console.log('env-gate:', meta.envGate);
  const pre = await S.adm.api('GET', `/odata/SurveyList?$top=50&$filter=startswith(content,'QA-AUTOTEST')&$select=id,content`);
  meta.preExisting = (((pre.json || {}).value) || []).map((x) => x.content);

  const causes = {};
  for (const c of list) {
    const code = c.id.replace('HKG_', '');
    const rec = { id: c.id, priority: c.priority, caseName: c.caseName, parts: [], evidence: [] };
    const h = extra[code] || null;
    if (!h) { rec.verdict = 'NOT-RUN'; rec.note = 'Chưa có kịch bản tự động cho case này'; results.push(rec); writeReport(); continue; }
    const evDir = path.join(OUT, 'evidence', code); fs.mkdirSync(evDir, { recursive: true });
    const ctx = {
      S, code, title: (suf) => titleOf(code, suf), evDir, parts: rec.parts, shots: rec.evidence, BASE,
      part: (label, ok, detail) => rec.parts.push({ label, ok: ok === undefined ? null : ok, detail: detail === undefined || detail === null ? '' : String(detail).slice(0, 400) }),
      shot: async (page, name) => {
        const p = path.join(evDir, `${code}__${name}.png`);
        const ok = await page.screenshot({ path: p, fullPage: false }).then(() => true).catch(() => false);
        if (ok && fs.existsSync(p)) rec.evidence.push(path.relative(__dirname, p).replace(/\\/g, '/'));
      },
      note: (t) => { rec.note = (rec.note ? rec.note + ' · ' : '') + t; },
      blocked: (cause, why) => { throw Object.assign(new Error(why), { blocked: cause }); },
    };
    console.log('▶', code, c.priority);
    try {
      await h(ctx);
      rec.verdict = cham(rec.parts, rec.evidence);
      if (rec.verdict === 'BLOCKED' && !rec.blockedCause) { rec.blockedCause = 'TOOL'; rec.note = 'Không có artifact bằng chứng (E-03)'; }
    } catch (e) {
      if (e.blocked) { rec.verdict = 'BLOCKED'; rec.blockedCause = e.blocked; rec.note = (rec.note ? rec.note + ' · ' : '') + e.message; }
      else { rec.verdict = 'BLOCKED'; rec.blockedCause = 'TOOL'; rec.note = 'Lỗi dụng cụ đo: ' + String(e.message).split('\n')[0].slice(0, 300); }
      await ctx.shot(S.adm.page, 'loi').catch(() => null);
      if (rec.blockedCause === 'SPEC' || /Q-HKG-/.test(rec.note || '')) questions.push({ id: c.id, title: c.caseName.slice(0, 80), why: rec.note });
    }
    try {
      const pf = `QA-AUTOTEST ${code} ${RUN_ID}`;
      const sw = await L.sweep(S.adm, pf);
      const sw2 = await L.sweep(S.adm, pf);
      const ms = await S.adm.api('GET', `/odata/Meetings?$filter=startswith(Title,'${pf}')&$select=Id`);
      let mleft = 0;
      for (const m of ((ms.json || {}).value || [])) { const r = await L.cleanupMeeting(S.adm, m.Id || m.id, pf); mleft += r.left; }
      const sw3 = await L.sweep(S.adm, pf);
      rec.cleanup = `phiếu/mẫu xóa ${sw.deleted + sw2.deleted + sw3.deleted}, còn ${sw3.left}; phiên còn ${mleft}`;
      if (sw3.left || mleft) { rec.cleanup += ' → CLEANUP_FAILED'; rec.note = (rec.note || '') + ' · CLEANUP_FAILED'; }
    } catch (e) { rec.cleanup = 'CLEANUP_FAILED: ' + String(e.message).split('\n')[0]; }
    results.push(rec); writeReport();
    console.log('  →', rec.verdict, (rec.note || rec.parts.filter((p) => p.ok === false).map((p) => p.label).join(' | ')).slice(0, 180));
    if (rec.verdict === 'BLOCKED' && rec.blockedCause) causes[rec.blockedCause] = (causes[rec.blockedCause] || 0) + 1;
    if (results.length % 10 === 0) {
      const top = Object.entries(causes).sort((a, b) => b[1] - a[1])[0];
      if (top && top[1] / results.length > 0.3) {
        fs.writeFileSync(path.join(OUT, 'CIRCUIT-BREAK.md'), `# Ngắt mạch\n- Nguyên nhân: ${top[0]} chiếm ${top[1]}/${results.length}\n- Case còn lại trong phạm vi vẫn được chạy nếu không phụ thuộc cùng một thiếu tài khoản/đơn vị.\n`);
        console.log('CIRCUIT', top[0], top[1], '/', results.length);
      }
    }
    for (const a of Object.keys(S.sess)) await S.sess[a].page.goto(BASE + '/admin', { waitUntil: 'domcontentloaded' }).catch(() => null);
  }

  const mau = results.map((r) => ({ id: r.id, text: (r.parts || []).map((p) => p.detail).filter(Boolean).join('\n') }));
  const vs = kiemVeSinh(mau.filter((m) => m.text));
  meta.hygiene = vs.tomTat();
  if (!vs.sach) {
    const nKy = (c) => { const m = /\((\d+) ký tự\)/.exec(c.chiTiet || ''); return m ? +m[1] : 0; };
    const nang = vs.canhBao.filter((c) => c.loai === 'CHUOI_MAU' || (c.loai === 'TRUNG_LIEN_KE' && nKy(c) >= 80));
    if (nang.length) {
      meta.hygiene = 'INVALIDATED — ' + vs.tomTat();
      for (const c of nang) {
        const r = results.find((x) => x.id === c.id);
        if (r && r.verdict !== 'NOT-RUN') { r.verdict = 'INVALIDATED'; r.note = (r.note || '') + ' · ' + c.loai + ' ' + c.chiTiet; }
      }
    } else meta.hygiene = vs.tomTat() + ' · chuỗi ngắn/trạng thái, không hủy cả batch';
  }
  console.log(meta.hygiene);

  const fin = {};
  for (const kind of ['Survey', 'Voting']) {
    const q = kind === 'Survey'
      ? `/odata/SurveyList?$top=100&$filter=contains(content,'${RUN_ID}')&$select=id,content`
      : `/odata/VotingList?$top=100&$filter=contains(tittle,'${RUN_ID}')&$select=id`;
    const rows = (((await S.adm.api('GET', q)).json || {}).value) || [];
    fin[kind] = rows.filter((x) => !x.content || String(x.content).includes(RUN_ID)).length;
  }
  const mm = await S.adm.api('GET', `/odata/Meetings?$filter=contains(Title,'${RUN_ID}')&$select=Id,Title`);
  fin.Meeting = ((((mm.json || {}).value) || []).filter((m) => String(m.Title || m.title || '').includes(RUN_ID))).length;
  for (const r of results) {
    const pf = `QA-AUTOTEST ${r.id.replace('HKG_', '')} ${RUN_ID}`;
    try { await L.sweep(S.adm, pf); } catch (_) {}
  }
  const againS = (((await S.adm.api('GET', `/odata/SurveyList?$top=100&$filter=contains(content,'${RUN_ID}')&$select=id,content`)).json || {}).value) || [];
  const againV = (((await S.adm.api('GET', `/odata/VotingList?$top=100&$filter=contains(tittle,'${RUN_ID}')&$select=id,tittle`)).json || {}).value) || [];
  const againM = (((await S.adm.api('GET', `/odata/Meetings?$filter=contains(Title,'${RUN_ID}')&$select=Id,Title`)).json || {}).value) || [];
  fin.Survey = againS.filter((x) => String(x.content || '').includes(RUN_ID)).length;
  fin.Voting = againV.filter((x) => String(x.tittle || '').includes(RUN_ID)).length;
  fin.Meeting = againM.filter((m) => String(m.Title || m.title || '').includes(RUN_ID)).length;
  meta.finalSweep = fin;
  meta.lessons = [];
  writeReport(true);
  await browser.close();
  console.log('Báo cáo:', path.join(OUT, 'BATCH-REPORT.md'));
  console.log('Dọn:', JSON.stringify(fin));
})().catch((e) => { console.error('FATAL', e); writeReport(true); process.exit(1); });
