/** Cổng môi trường HKG: đo đúng target, đăng nhập, role/API, canary tạo rồi dọn. */
const fs = require('fs');
const path = require('path');
const L = require('./w3-lib');
const W5 = require('./w5-lib');

// 2026-11-18+: UI target = imeeting; hopkhonggiay chỉ còn API/OIDC (khớp w3-lib BASE).
const EXPECT = 'https://imeeting.ddns.net';
const OUT = path.join(__dirname, 'results', 'ENV-GATE-CURRENT.md');
const ROLES = ['admin_A', 'chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro', 'quan_ly', 'nguoi_uy_quyen', 'nguoi_duyet_tl', 'quan_tri', 'nguoi_chuan_bi_tl', 'khach_moi'];
const started = new Date().toISOString();
const record = { started, expected: EXPECT, actual: null, http: null, commit: null, bundle: null, selfTest: false, roles: [], canary: null, cleanup: null, launchAttempts: [], status: 'KHÔNG ĐẠT' };
const safe = e => String(e && e.message || e).split('\n')[0].slice(0, 180);
function save() {
  const lines = [
    '# Cổng môi trường HKG', '',
    `- Trạng thái: **${record.status}**`,
    `- URL dự kiến: ${record.expected}`,
    `- URL thực tế: ${record.actual || 'chưa đo được'}`,
    `- HTTP trang đăng nhập: ${record.http || 'chưa đo được'}`,
    `- Repo commit: ${record.commit || 'không đọc được'} · bundle: ${record.bundle || 'không đọc được'}`,
    `- Thời điểm: ${record.started} → ${new Date().toISOString()}`,
    `- Self-test dụng cụ: ${record.selfTest ? '29/29 đạt' : 'không đạt'}`,
    `- Trình duyệt đã thử: ${record.launchAttempts.join(' · ') || 'chưa thử'}`,
    `- Đăng nhập: ${record.roles.map(r => `${r.alias}=${r.ok ? 'OK' : 'KHÔNG ĐẠT'}`).join(', ') || 'chưa chạy'}`,
    `- Canary: ${record.canary || 'chưa chạy'}`,
    `- Dọn và đọc lại: ${record.cleanup || 'chưa tạo dữ liệu'}`,
    `- Lý do dừng: ${record.error || 'không có'}`,
    '',
  ];
  fs.writeFileSync(OUT, lines.join('\n'), 'utf8');
}
(async () => {
  // Chạy trực tiếp trong process: sandbox có thể chặn spawnSync (EPERM).
  require(path.join(__dirname, '..', '..', 'shared', 'measurement-integrity', 'selftest.js'));
  record.selfTest = true;
  const gitDir = path.join(__dirname, '..', '..', '.git');
  const head = fs.readFileSync(path.join(gitDir, 'HEAD'), 'utf8').trim();
  record.commit = head.startsWith('ref: ') ? fs.readFileSync(path.join(gitDir, head.slice(5)), 'utf8').trim().slice(0, 7) : head.slice(0, 7);
  if (L.BASE !== EXPECT) throw new Error('Target trong runner khác manifest');
  const loginPage = await fetch(`${EXPECT}/auth/login`, { signal: AbortSignal.timeout(10000) });
  record.http = `${loginPage.status} · ${loginPage.url}`;
  if (new URL(loginPage.url).origin !== EXPECT || loginPage.status < 200 || loginPage.status >= 400) throw new Error('HTTP target không đạt');
  const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
  const chromium = path.join(process.env.LOCALAPPDATA || '', 'ms-playwright', 'chromium-1228', 'chrome-win64', 'chrome.exe');
  const candidates = [
    ['Chromium headless', chromium],
    ['Edge headless', edge],
  ].filter(([, executablePath]) => fs.existsSync(executablePath));
  let browser;
  for (const [name, executablePath] of candidates) {
    try { browser = await L.chromium.launch({ headless: true, executablePath }); record.launchAttempts.push(`${name}: mở được`); break; }
    catch (e) { record.launchAttempts.push(`${name}: ${safe(e)}`); }
  }
  if (!browser) throw new Error('Không mở được Chromium hoặc Edge headless');
  let adm = null, canary = null;
  try {
    for (const alias of ROLES) {
      const s = await L.login(browser, alias);
      const origin = new URL(s.page.url()).origin;
      const ok = origin === EXPECT && /\/admin(?:\/|$)/.test(s.page.url()) && !/\/auth\/login/.test(s.page.url());
      record.roles.push({ alias, ok });
      if (!record.actual) record.actual = origin;
      if (alias === 'admin_A' && ok) adm = s;
      else await s.ctx.close();
      if (!ok) throw new Error(`Login/role không đạt: ${alias}`);
    }
    if (!adm) throw new Error('Thiếu phiên admin_A');
    const me = await adm.api('GET', '/odata/Users?$top=1&$select=id,userName');
    if (me.status < 200 || me.status >= 300) throw new Error(`API phiên admin không đạt: HTTP ${me.status}`);
    record.bundle = await adm.page.evaluate(() => [...document.scripts].map(s => s.src).find(s => /assets\/app-/.test(s)) || null).catch(() => null);
    const ids = await W5.userIds(adm);
    const tpl = await L.findTemplate(adm);
    canary = await L.seedMeeting(adm, ids, tpl, { tag: 'ENV_CANARY', tomorrow: { hh: 8 }, durMin: 30 });
    record.canary = `Tạo phiên ${canary.title.replace(/\d{12}/, '<RUN_ID>')} · trạng thái ${canary.statusAfter}`;
    if (String(canary.statusAfter) !== 'ANNOUNCED') throw new Error('Canary không sang Công bố');
    record.status = 'ĐẠT';
  } finally {
    if (canary && adm) {
      try {
        const r = await L.cleanupMeeting(adm, canary.id, canary.title);
        record.cleanup = `còn ${r.left} · ${r.steps.join(', ')}`;
        if (r.left !== 0) record.status = 'KHÔNG ĐẠT — CLEANUP_FAILED';
      } catch (e) { record.cleanup = `CLEANUP_FAILED: ${safe(e)}`; record.status = 'KHÔNG ĐẠT — CLEANUP_FAILED'; }
    }
    if (adm) await adm.ctx.close().catch(() => null);
    await browser.close().catch(() => null);
  }
  save();
  console.log(record.status, 'roles', record.roles.filter(r => r.ok).length, '/', ROLES.length, 'canary', record.cleanup);
  if (record.status !== 'ĐẠT') process.exitCode = 2;
})().catch(e => { record.error = safe(e); save(); console.error('DỪNG:', record.error); process.exitCode = 2; });
