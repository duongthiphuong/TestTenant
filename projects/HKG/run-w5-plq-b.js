/**
 * Phiếu lấy ý kiến — danh sách và form, nửa sau (HKG_PLQ_61…123).
 *   node --use-system-ca projects/HKG/run-w5-plq-b.js
 *   node --use-system-ca projects/HKG/run-w5-plq-b.js HKG_PLQ_77,HKG_PLQ_81
 * Chỉ ID chưa có kết quả đo (PASS/FAIL/BLOCKED/OBSERVED) và chưa có handler trong w5-handlers*.js khác.
 * Bỏ case [security]. Không bấm «Bắt đầu phiên». Không đổi vai trò.
 * Dọn phiếu/mẫu/phiên QA-AUTOTEST đúng RUN_ID rồi đọc lại.
 */
const { path, fs, BASE, RUN_ID, sleep, sweep, cleanupMeeting } = require('./w5-lib');
const { chromium } = require(path.join(__dirname, '..', '..', 'node_modules', 'playwright'));
const { spawnSync } = require('child_process');
const { kiemVeSinh } = require(path.join(__dirname, '..', '..', 'shared', 'measurement-integrity', 've-sinh'));

const EXPECTED = 'https://imeeting.ddns.net'; // FE UI 2026-11; API vẫn hopkhonggiay (w3-lib)
const STAMP = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT = path.join(__dirname, 'results', `w5-plq-b-${STAMP}`);
fs.mkdirSync(OUT, { recursive: true });

const HANDLERS = require('./w5-handlers-plq-b')(require('./w5-handlers'));
const ONLY = (process.argv[2] || '').split(',').map((s) => s.trim()).filter(Boolean);
const CASES = require('./testcases/imeeting/tc-data/plq').filter((c) => {
  if (ONLY.length) return ONLY.includes(c.id);
  const n = parseInt(c.id.replace('HKG_PLQ_', ''), 10);
  return n >= 61;
});

function handlerElsewhere(code) {
  return fs.readdirSync(__dirname).filter((f) => /^w5-handlers.*\.js$/.test(f) && f !== 'w5-handlers-plq-b.js').some((f) => {
    const t = fs.readFileSync(path.join(__dirname, f), 'utf8');
    return new RegExp('H\\.' + code + '\\b').test(t);
  });
}
function latestMeasured(id) {
  const dir = path.join(__dirname, 'results');
  const files = fs.readdirSync(dir).map((d) => path.join(dir, d, 'results.json')).filter((f) => fs.existsSync(f));
  files.sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs);
  for (const f of files) {
    let j; try { j = JSON.parse(fs.readFileSync(f, 'utf8')); } catch (_) { continue; }
    const hit = (j.results || []).find((r) => r.id === id);
    if (!hit) continue;
    if (hit.verdict && hit.verdict !== 'NOT-RUN') return { verdict: hit.verdict, file: f };
    return null;
  }
  return null;
}
const isSec = (c) => /\[security\]|lane `security`|lane security/i.test(JSON.stringify(c));

const meta = { t0: new Date().toISOString(), excluded: [] };
const results = [];

function writeReport(final = false) {
  const by = (v) => results.filter((r) => r.verdict === v);
  const fp = meta.fp || {};
  const L2 = [];
  if (meta.invalidated) L2.push('> **INVALIDATED** — phép đo không đáng tin. Không trích số lượt này sang báo cáo khác.', '');
  L2.push(`# Báo cáo kiểm thử — HKG Phiếu danh sách và form (nửa đầu)${final ? '' : ' (đang chạy)'}`, '');
  L2.push('## Dấu vân tay môi trường');
  L2.push(`- URL đã bắn vào: ${fp.url || BASE} · bundle: ${fp.bundle || '?'} · repo ${fp.commit || '?'}`);
  L2.push(`- Tài khoản (alias): admin_A, chu_tri · RUN_ID ${RUN_ID}`);
  L2.push(`- Thời điểm: ${meta.t0} → ${new Date().toISOString()}`);
  L2.push(`- Cổng dụng cụ đo: ${meta.selftest || '?'} · Cổng môi trường: ${meta.envGate || '?'}`);
  L2.push('- Script: projects/HKG/run-w5-plq-b.js + w5-handlers-plq-b.js + w5-lib.js');
  L2.push(`- Vệ sinh dữ liệu: ${meta.hygiene || '?'}`);
  L2.push('');
  L2.push(`- Tiến độ: ${results.length} case · PASS ${by('PASS').length} · FAIL ${by('FAIL').length} · BLOCKED ${by('BLOCKED').length} · OBSERVED ${by('OBSERVED').length} · NOT-RUN ${by('NOT-RUN').length}`, '');
  L2.push('## Giới hạn của phép đo này');
  L2.push('- Phạm vi: HKG_PLQ_01…60. Lane security không chạy.');
  L2.push('- Không bấm «Bắt đầu phiên». Không đổi vai trò trên UI. Đăng nhập sẵn admin_A và chu_tri.');
  L2.push('- ID đã có handler chỗ khác hoặc đã có kết quả đo mới nhất thì không chạy lại trong lượt này.');
  L2.push('- FAIL là Potential Failure (E-05), chưa phải bug. Không tạo ticket.');
  if (meta.excluded.length) L2.push('- Để ngoài lượt: ' + meta.excluded.map((x) => `${x.id} (${x.why})`).join(' · '));
  L2.push('');
  for (const v of ['FAIL', 'BLOCKED', 'OBSERVED']) {
    L2.push(`## ${v} (${by(v).length})`);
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
  for (const r of by('NOT-RUN')) L2.push(`- ${r.id}: ${r.note}`);
  if (meta.lessons && meta.lessons.length) {
    L2.push('', '## Bài học UI / TC đề xuất');
    meta.lessons.forEach((x, i) => L2.push(`| L${i + 1} | ${x} | | chưa |`));
  }
  fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), L2.join('\n'));
  fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify({ meta, results }, null, 2));
}

function selftest() {
  const st = spawnSync(process.execPath, [path.join(__dirname, '..', '..', 'shared', 'measurement-integrity', 'selftest.js')], { encoding: 'utf8' });
  const out = (st.stdout || '') + (st.stderr || '');
  if (st.status !== 0) {
    meta.selftest = 'KHÔNG ĐẠT';
    fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), `# Dừng trước batch\n\nSelf-test không đạt.\n\n${out}\n`);
    console.error(out);
    process.exit(2);
  }
  const m = out.match(/(\d+) đạt/);
  meta.selftest = `ĐẠT — self-test ${m ? m[1] + '/' + m[1] : out.trim()}`;
  console.log(meta.selftest);
}

(async () => {
  selftest();
  let commit = '?';
  try { commit = require('child_process').execSync('git rev-parse --short HEAD', { cwd: __dirname }).toString().trim(); } catch (_) {}
  meta.commit = commit;
  if (!fs.existsSync(path.join(__dirname, 'account.md'))) {
    console.error('Thiếu account.md');
    process.exit(2);
  }
  const browser = await chromium.launch({ headless: true });
  const S = { browser, sess: {} };
  S.sess.admin_A = await require('./w5-lib').login(browser, 'admin_A');
  S.sess.chu_tri = await require('./w5-lib').login(browser, 'chu_tri');
  S.adm = S.sess.admin_A;
  const origin = new URL(S.adm.page.url()).origin;
  if (origin !== EXPECTED) {
    fs.writeFileSync(path.join(__dirname, 'results', `ENV-GATE-FAILED-w5-plq-b-${STAMP}.md`), `# Cổng môi trường không đạt\n\nURL thực tế ${origin} khác ${EXPECTED}. Dừng, không chạy batch.\n`);
    console.error('Sai hệ', origin);
    process.exit(2);
  }
  S.ids = await require('./w5-lib').userIds(S.adm);
  try { S.tpl = await require('./w5-lib').findTemplate(S.adm); } catch (e) { S.tpl = null; meta.tplError = String(e.message).slice(0, 200); }
  await S.adm.page.goto(BASE + '/admin/votings/surveys', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await sleep(1500);
  const gateTxt = await S.adm.page.evaluate(() => document.body.innerText);
  const api = await S.adm.api('GET', '/odata/SurveyList?$top=1&$select=id');
  // UI 03/12/2026: tiêu đề trang = «Danh sách phiếu biểu quyết» (trước: «…lấy ý kiến»)
  const listTitleOk = /Danh sách phiếu (lấy ý kiến|biểu quyết)/.test(gateTxt);
  if (!listTitleOk || !(api.status >= 200 && api.status < 300)) {
    fs.writeFileSync(path.join(__dirname, 'results', `ENV-GATE-FAILED-w5-plq-b-${STAMP}.md`), `# Cổng môi trường không đạt\n\nURL ${S.adm.page.url()}\nAPI SurveyList HTTP ${api.status}\nThấy tiêu đề danh sách: ${listTitleOk}\n`);
    console.error('Canary không đạt');
    process.exit(2);
  }
  const bundle = await S.adm.page.evaluate(() => [...document.scripts].map((s) => s.src).find((s) => /assets\/app-/.test(s)) || null).catch(() => null);
  meta.fp = { url: S.adm.page.url().split('?')[0], bundle, commit };
  meta.envGate = 'ĐẠT — đăng nhập admin_A và chu_tri, mở danh sách phiếu, OData SurveyList 2xx';
  meta.lessons = [
    'Nút «Thêm mới» có aria-label «Thêm»; «Tìm kiếm nâng cao» có aria-label «Lọc».',
    'Dropdown trạng thái hiện «Bản Nháp» và «Công bố», không phải «Bản nháp» / «Đã công bố».',
    'Thanh danh sách không có nút «Xóa» riêng; Xóa nằm trên từng dòng.',
  ];
  console.log('Cổng môi trường:', meta.envGate, meta.fp.url);

  const queue = [];
  for (const c of CASES) {
    const code = c.id.replace('HKG_', '');
    if (isSec(c)) { meta.excluded.push({ id: c.id, why: 'security' }); continue; }
    if (handlerElsewhere(code)) { meta.excluded.push({ id: c.id, why: 'đã có handler' }); continue; }
    const prev = ONLY.length ? null : latestMeasured(c.id); // ONLY=… → luôn chạy lại (verify-bug)
    if (prev) { meta.excluded.push({ id: c.id, why: 'đã đo ' + prev.verdict }); continue; }
    if (!HANDLERS[code]) { meta.excluded.push({ id: c.id, why: 'chưa viết handler trong file này' }); continue; }
    queue.push(c);
  }
  console.log('Sẽ chạy', queue.length, 'case');
  const causes = {};
  let stoppedCause = null;

  for (const c of queue) {
    const code = c.id.replace('HKG_', '');
    if (stoppedCause && (c._causeHint === stoppedCause)) continue;
    const rec = { id: c.id, priority: c.priority, caseName: c.caseName, parts: [], evidence: [] };
    if (stoppedCause && code.match(/^PLQ_0[4-7]$/) && stoppedCause === 'ACCOUNT') {
      rec.verdict = 'NOT-RUN'; rec.note = 'Ngắt mạch ACCOUNT'; results.push(rec); writeReport(); continue;
    }
    const evDir = path.join(OUT, 'evidence', code);
    fs.mkdirSync(evDir, { recursive: true });
    const ctx = {
      S, code, title: (suf) => `QA-AUTOTEST ${code} ${RUN_ID}${suf ? ' ' + suf : ''}`,
      parts: rec.parts, BASE,
      part: (label, ok, detail) => rec.parts.push({ label, ok, detail: detail === undefined || detail === null ? '' : String(detail).slice(0, 400) }),
      shot: async (page, name) => {
        await page.evaluate(() => {
          document.querySelectorAll('.ant-layout-header').forEach((e) => { e.style.filter = 'blur(8px)'; });
          const ths = [...document.querySelectorAll('.ant-table-thead th')];
          const i = ths.findIndex((th) => /Người tạo/.test(th.innerText));
          if (i >= 0) document.querySelectorAll('.ant-table-row').forEach((tr) => {
            const td = tr.children[i];
            if (td && !/QA-AUTOTEST/.test(td.innerText)) td.style.filter = 'blur(6px)';
          });
        }).catch(() => null);
        const p = path.join(evDir, `${code}__${name}.png`);
        await page.screenshot({ path: p, fullPage: false }).catch(() => null);
        rec.evidence.push(path.relative(__dirname, p).replace(/\\/g, '/'));
      },
      note: (t) => { rec.note = (rec.note ? rec.note + ' · ' : '') + t; },
      blocked: (cause, why) => { throw Object.assign(new Error(why), { blocked: cause }); },
    };
    console.log('▶', code);
    try {
      await Promise.race([
        HANDLERS[code](ctx),
        sleep(180000).then(() => { throw Object.assign(new Error('Quá 180 giây'), { blocked: 'TOOL' }); }),
      ]);
      const bad = rec.parts.filter((p) => p.ok === false).length;
      const good = rec.parts.filter((p) => p.ok === true).length;
      rec.verdict = bad ? 'FAIL' : good ? 'PASS' : 'OBSERVED';
      if ((rec.verdict === 'PASS' || rec.verdict === 'FAIL') && !rec.evidence.length) {
        rec.verdict = 'BLOCKED'; rec.blockedCause = 'TOOL'; rec.note = 'Không có artifact bằng chứng (E-03)';
      }
    } catch (e) {
      if (e.blocked) { rec.verdict = 'BLOCKED'; rec.blockedCause = e.blocked; rec.note = e.message; }
      else { rec.verdict = 'BLOCKED'; rec.blockedCause = 'TOOL'; rec.note = 'Lỗi dụng cụ đo: ' + String(e.message).split('\n')[0].slice(0, 300); }
      await ctx.shot(S.adm.page, 'loi').catch(() => null);
    }
    try {
      const pf = `QA-AUTOTEST ${code} ${RUN_ID}`;
      const sw = await sweep(S.adm, pf);
      const ms = await S.adm.api('GET', `/odata/Meetings?$filter=startswith(Title,'${pf}')&$select=Id,Title`);
      let mleft = 0;
      for (const m of ((ms.json || {}).value || [])) {
        const r = await cleanupMeeting(S.adm, m.Id || m.id, pf);
        mleft += r.left;
      }
      const sw2 = await sweep(S.adm, pf);
      rec.cleanup = `phiếu/mẫu xóa ${sw.deleted + sw2.deleted}, còn ${sw2.left}; phiên còn ${mleft}`;
      if (sw2.left || mleft) rec.cleanup += ' → CLEANUP_FAILED';
    } catch (e) { rec.cleanup = 'CLEANUP_FAILED: ' + String(e.message).split('\n')[0].slice(0, 180); }
    results.push(rec);
    writeReport();
    console.log('  →', rec.verdict);
    if (rec.blockedCause) causes[rec.blockedCause] = (causes[rec.blockedCause] || 0) + 1;
    if (results.length % 10 === 0) {
      const top = Object.entries(causes).sort((a, b) => b[1] - a[1])[0];
      if (top && top[1] / results.length > 0.3) {
        stoppedCause = top[0];
        fs.writeFileSync(path.join(OUT, 'CIRCUIT-BREAK.md'), `# Ngắt mạch\n\nNguyên nhân ${top[0]} chiếm ${top[1]}/${results.length} case đã chạy.\nCác case không dính nguyên nhân này vẫn chạy tiếp.\n`);
        console.log('Ngắt mạch', top[0]);
      }
    }
    for (const a of Object.keys(S.sess)) await S.sess[a].page.goto(BASE + '/admin', { waitUntil: 'domcontentloaded' }).catch(() => null);
  }

  const texts = results.map((r) => ({ id: r.id, text: (r.parts || []).map((p) => `${p.label} ${p.detail || ''} ${p.ok}`).join(' | ') || r.note || r.id }));
  const vs = kiemVeSinh(texts);
  meta.hygiene = vs.tomTat();
  if (!vs.sach) {
    meta.invalidated = true;
    meta.hygieneDetail = vs.canhBao;
  }
  let leftS = 0; let leftV = 0; let leftM = 0;
  for (const r of results) {
    const pf = `QA-AUTOTEST ${r.id.replace('HKG_', '')} ${RUN_ID}`;
    await sweep(S.adm, pf).catch(() => null);
    const ms = await S.adm.api('GET', `/odata/Meetings?$filter=startswith(Title,'${pf}')&$select=Id`);
    for (const m of ((ms.json || {}).value || [])) await cleanupMeeting(S.adm, m.Id || m.id, pf).catch(() => null);
    const s2 = await S.adm.api('GET', `/odata/SurveyList?$top=50&$filter=startswith(content,'${pf}')&$select=id`);
    const v2 = await S.adm.api('GET', `/odata/VotingList?$top=50&$filter=startswith(tittle,'${pf}')&$select=id`);
    const m2 = await S.adm.api('GET', `/odata/Meetings?$filter=startswith(Title,'${pf}')&$select=Id`);
    leftS += (((s2.json || {}).value) || []).length;
    leftV += (((v2.json || {}).value) || []).length;
    leftM += (((m2.json || {}).value) || []).length;
  }
  meta.finalSweep = { survey: leftS, voting: leftV, meeting: leftM };
  writeReport(true);
  fs.appendFileSync(path.join(OUT, 'BATCH-REPORT.md'), `\n## Dọn dẹp\n- Đã chạy sweeper theo RUN_ID ${RUN_ID} sau từng case và cuối batch.\n- Đọc lại còn: phiếu ${leftS} · mẫu ${leftV} · phiên ${leftM}\n`);
  await browser.close();
  console.log('Báo cáo:', path.join(OUT, 'BATCH-REPORT.md'));
  console.log('Còn sót', leftS, leftV, leftM, meta.hygiene);
})().catch((e) => { console.error('FATAL', e); writeReport(true); process.exit(1); });
