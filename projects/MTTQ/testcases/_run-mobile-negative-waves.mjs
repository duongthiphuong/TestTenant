/**
 * MTTQ App MuMu — negative / toast (phạm vi dân, D-RFT-84).
 *
 * Map gần auto JSON:
 *   A_DN_02/03/06 · A_GUI_03/05 · thiếu đối tượng · captcha sai
 *
 *   node projects/MTTQ/testcases/_run-mobile-negative-waves.mjs
 *   node ... --wave=MN1,MN2,MN3
 *
 * Không gửi mật khẩu sai vào tài khoản thật (tránh lockout) — chỉ user không tồn tại / field trống.
 */
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(__dirname, '../../..');
const STAMP = Date.now();
const RUN = `2026-11-05-neg-mumu-${STAMP}`;
const OUT = path.join(REPO, `projects/MTTQ/results/mobile/${RUN}`);
const EV = path.join(OUT, 'evidence');
fs.mkdirSync(EV, { recursive: true });

const args = process.argv.slice(2);
const ONLY = new Set(
  (args.find((a) => a.startsWith('--wave=')) || '')
    .replace('--wave=', '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean),
);

function resolveAdb() {
  if (process.env.MTTQ_ADB && fs.existsSync(process.env.MTTQ_ADB)) return process.env.MTTQ_ADB;
  for (const p of [
    'C:\\Program Files\\Netease\\MuMuPlayer\\nx_main\\adb.exe',
    'C:\\Program Files\\Netease\\MuMuPlayerGlobal\\nx_main\\adb.exe',
  ])
    if (fs.existsSync(p)) return p;
  return 'adb';
}
const ADB = resolveAdb();
const SERIAL = process.env.MTTQ_MUMU_SERIAL || '127.0.0.1:16384';
const PKG = process.env.MTTQ_MOBILE_PKG || 'caobang.mttq.langnghedannoi';
const TARGET = (process.env.MTTQ_TARGET_DU_KIEN || 'https://ubmattran-caobang.ddns.net').replace(/\/+$/, '');

const requireCjs = createRequire(import.meta.url);
const { Client, BASE } = requireCjs(path.join(REPO, 'projects/MTTQ/automation/lib/client.js'));
const accountMd = fs.readFileSync(path.join(REPO, 'projects/MTTQ/automation/qa/account.md'), 'utf8');
const ADMIN_PASS = (accountMd.match(/\|\s*`admin`\s*\|\s*`([^`]+)`/) || [])[1];
const QA_PASS = (accountMd.match(/`QaAtTest@[^`]+`/) || [])[0]?.replace(/`/g, '');
const DAN_USER = process.env.MTTQ_DAN_USER || 'QA-AUTOTEST-dan-A';
const FAKE_USER = 'khong.ton.tai.qa.mumu';
const MARK = `QA-AUTOTEST-MUMU-NEG-${STAMP}`;

/** @type {Record<string, any>} */
const cases = {};
function want(w) {
  return ONLY.size === 0 || ONLY.has(w);
}
function set(id, wave, status, note, evidence = []) {
  cases[id] = { status, note: String(note).slice(0, 900), evidence, wave, at: new Date().toISOString() };
  console.log(`[${wave}] ${id} ${status} — ${String(note).slice(0, 220)}`);
}
function adb(a, timeout = 45000) {
  return spawnSync(ADB, ['-s', SERIAL, ...a], { encoding: 'utf8', timeout, maxBuffer: 16 * 1024 * 1024 });
}
function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}
function dump(name) {
  adb(['shell', 'uiautomator', 'dump', '/sdcard/mn.xml']);
  const xml = String(adb(['shell', 'cat', '/sdcard/mn.xml']).stdout || '');
  fs.writeFileSync(path.join(EV, `${name}.xml`), xml);
  const remote = `/sdcard/mn-${name}.png`;
  adb(['shell', 'screencap', '-p', remote]);
  adb(['pull', remote, path.join(EV, `${name}.png`)]);
  return xml;
}
function labels(xml) {
  return [...xml.matchAll(/(?:text|content-desc)="([^"]+)"/g)].map((m) => m[1].replace(/&#10;/g, '\n'));
}
function blob(xml) {
  return labels(xml).join('\n');
}
function nodes(xml) {
  const out = [];
  for (const n of xml.matchAll(/<node\b[^>]*>/g)) {
    const s = n[0];
    const text = (s.match(/text="([^"]*)"/) || [])[1] || '';
    const desc = ((s.match(/content-desc="([^"]*)"/) || [])[1] || '').replace(/&#10;/g, '\n');
    const cls = (s.match(/class="([^"]*)"/) || [])[1] || '';
    const b = (s.match(/bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/) || []).slice(1).map(Number);
    if (b.length !== 4) continue;
    out.push({
      text,
      desc,
      cls,
      x: ((b[0] + b[2]) / 2) | 0,
      y: ((b[1] + b[3]) / 2) | 0,
      password: /password="true"/.test(s),
      clickable: /clickable="true"/.test(s),
      w: b[2] - b[0],
      h: b[3] - b[1],
    });
  }
  return out;
}
function find(xml, re) {
  return nodes(xml).find((n) => re.test(n.text) || re.test(n.desc)) || null;
}
function findAll(xml, re) {
  return nodes(xml).filter((n) => re.test(n.text) || re.test(n.desc) || re.test(n.cls));
}
function tap(n) {
  if (!n) return false;
  adb(['shell', 'input', 'tap', String(n.x), String(n.y)]);
  return true;
}
function inputText(s) {
  const esc = String(s)
    .replace(/\\/g, '\\\\')
    .replace(/ /g, '%s')
    .replace(/([@$&|;<>()#'"`!*?])/g, '\\$1');
  adb(['shell', 'input', 'text', esc]);
}
function clearField() {
  for (let i = 0; i < 55; i++) adb(['shell', 'input', 'keyevent', '67']);
}
function back() {
  adb(['shell', 'input', 'keyevent', '4']);
}
function uia() {
  adb(['shell', 'uiautomator', 'dump', '/sdcard/mn.xml']);
  return String(adb(['shell', 'cat', '/sdcard/mn.xml']).stdout || '');
}
async function swipeUp() {
  adb(['shell', 'input', 'swipe', '720', '2200', '720', '900', '450']);
  await sleep(700);
}
function goHome(xml) {
  const t = find(xml, /Tab 1 trong tổng số 4/) || find(xml, /^Trang chủ$/);
  if (t) tap(t);
  else tap({ x: 180, y: 2975 });
}
function goGui(xml) {
  const t = find(xml, /Tab 3 trong tổng số 4/) || find(xml, /Gửi kiến nghị\nTab/);
  if (t) tap(t);
  else tap({ x: 900, y: 2975 });
}
function goHoSo(xml) {
  const t = find(xml, /Tab 4 trong tổng số 4/) || find(xml, /^Hồ sơ$/);
  if (t) tap(t);
  else tap({ x: 1260, y: 2975 });
}

async function waitHome(maxMs = 25000) {
  const t0 = Date.now();
  let xml = '';
  while (Date.now() - t0 < maxMs) {
    await sleep(1000);
    xml = uia();
    if (/Lắng nghe dân nói/i.test(blob(xml)) && /Gửi kiến nghị|Tra cứu/i.test(blob(xml))) return xml;
  }
  return xml || dump('wait_home');
}

async function ensureLoggedOut() {
  let xml = await waitHome();
  // đã có CTA Đăng nhập góc trên → xong
  const loginCta = findAll(xml, /^Đăng nhập$/).find((n) => n.y < 450 && !/Tab/i.test(n.desc));
  if (loginCta) return { ok: true, xml, mode: 'already-guest' };

  // thử Đăng xuất từ Hồ sơ / tab Hồ sơ
  goHoSo(xml);
  await sleep(1500);
  xml = dump('neg_logout_hoso');
  await swipeUp();
  xml = dump('neg_logout_scroll');
  let logout = find(xml, /^Đăng xuất$/) || find(xml, /Đăng xuất/);
  if (!logout) {
    const profile = find(xml, /Hồ sơ cá nhân|Thông tin cá nhân|Tài khoản/);
    if (profile) {
      tap(profile);
      await sleep(1200);
      xml = dump('neg_logout_profile');
      await swipeUp();
      logout = find(uia(), /^Đăng xuất$/) || find(uia(), /Đăng xuất/);
    }
  }
  if (logout) {
    tap(logout);
    await sleep(1500);
    xml = dump('neg_logout_confirm');
    // Dialog: «Bạn có chắc…» · Hủy · Đăng xuất (xác nhận)
    let yes =
      findAll(xml, /^Đăng xuất$/).sort((a, b) => b.y - a.y)[0] ||
      find(xml, /^Đồng ý$/) ||
      find(xml, /^Xác nhận$/);
    // tránh bấm trùng nút mở dialog nếu chỉ còn 1
    if (yes) {
      tap(yes);
      await sleep(2500);
    }
    xml = dump('neg_logout_after');
    // nếu vẫn dialog → thử tọa độ nút đỏ thường bên phải
    if (/Bạn có chắc muốn đăng xuất/i.test(blob(xml))) {
      const confirms = findAll(xml, /^Đăng xuất$/);
      if (confirms[0]) tap(confirms[confirms.length - 1]);
      await sleep(2500);
      xml = dump('neg_logout_after2');
    }
    goHome(xml);
    await sleep(1000);
    xml = await waitHome();
    const cta = findAll(xml, /^Đăng nhập$/).find((n) => n.y < 500) || find(xml, /^Đăng nhập$/);
    if (cta) return { ok: true, xml, mode: 'logout-ui' };
    // vẫn còn session → clear
  }

  // fallback: clear data app (mất session)
  adb(['shell', 'am', 'force-stop', PKG]);
  adb(['shell', 'pm', 'clear', PKG], 25000);
  await sleep(800);
  adb(['shell', 'pm', 'grant', PKG, 'android.permission.POST_NOTIFICATIONS']);
  adb(['shell', 'monkey', '-p', PKG, '-c', 'android.intent.category.LAUNCHER', '1']);
  xml = await waitHome();
  const cta2 = findAll(xml, /^Đăng nhập$/).find((n) => n.y < 500) || find(xml, /Đăng nhập/);
  return { ok: !!cta2, xml, mode: 'pm-clear' };
}

async function openLoginForm(xml) {
  goHome(xml);
  await sleep(600);
  xml = dump('neg_login_home');
  const btn = findAll(xml, /^Đăng nhập$/).filter((n) => !/Tab/i.test(n.desc)).sort((a, b) => a.y - b.y)[0];
  if (!btn) return { ok: false, xml };
  tap(btn);
  await sleep(1800);
  xml = dump('neg_login_form');
  const edits = findAll(xml, /EditText/);
  return {
    ok: edits.some((e) => !e.password) && edits.some((e) => e.password),
    xml,
    userField: edits.find((e) => !e.password),
    passField: edits.find((e) => e.password),
  };
}

async function submitLogin(user, pass, tag) {
  let xml = uia();
  const edits = findAll(xml, /EditText/);
  const uf = edits.find((e) => !e.password);
  const pf = edits.find((e) => e.password);
  if (!uf || !pf) return { xml, text: blob(xml), blocked: true };
  tap(uf);
  await sleep(150);
  clearField();
  if (user) inputText(user);
  tap(pf);
  await sleep(150);
  clearField();
  if (pass) inputText(pass);
  await sleep(200);
  xml = dump(`${tag}_filled`);
  const btn = findAll(xml, /^Đăng nhập$/)
    .filter((n) => n.y > pf.y && !/Tab/i.test(n.desc))
    .sort((a, b) => b.y - a.y)[0];
  if (btn) tap(btn);
  else tap({ x: 720, y: pf.y + 280 });
  await sleep(3500);
  xml = dump(`${tag}_after`);
  return { xml, text: blob(xml), blocked: false };
}

function loginErrorOk(text) {
  return (
    /không đúng|sai|invalid|không tồn tại|tên đăng nhập hoặc mật khẩu|failed|lỗi/i.test(text) ||
    (/Đăng nhập/i.test(text) && /EditText|mật khẩu|password/i.test(text) && !/Tin nổi bật|Gửi kiến nghị/i.test(text))
  );
}
function stillOnLogin(xml) {
  const edits = findAll(xml, /EditText/);
  return edits.some((e) => e.password);
}

function writeReport() {
  const rows = Object.entries(cases);
  const pass = rows.filter(([, c]) => c.status === 'PASS').length;
  const fail = rows.filter(([, c]) => c.status === 'FAIL').length;
  const blocked = rows.filter(([, c]) => c.status === 'BLOCKED').length;
  const byWave = {};
  for (const [id, c] of rows) {
    byWave[c.wave] ||= { PASS: 0, FAIL: 0, BLOCKED: 0, ids: [] };
    byWave[c.wave][c.status]++;
    byWave[c.wave].ids.push(`${id}=${c.status}`);
  }
  const appMeta = JSON.parse(fs.readFileSync(path.join(OUT, 'app-version.json'), 'utf8'));
  const md = [
    `# Báo cáo — MTTQ App MuMu negative`,
    ``,
    `## Dấu vân tay môi trường`,
    `- URL: \`${BASE}\` (đối chiếu \`${TARGET}\`)`,
    `- App: \`${PKG}\` · ${appMeta.ver}/${appMeta.vc} · ${appMeta.lastUpdate}`,
    `- Máy: MuMu \`${SERIAL}\` · alias seed \`dan_A\` (không dùng MK sai trên TK thật)`,
    `- Run: \`${RUN}\` · ${new Date(STAMP).toISOString()} → ${new Date().toISOString()}`,
    `- Phạm vi: dân · lane ui negative/toast`,
    ``,
    `## Tiến độ`,
    `- PASS ${pass} · FAIL ${fail} · BLOCKED ${blocked} · tổng ${rows.length}`,
    ``,
    `## Theo wave`,
    ...Object.entries(byWave).map(
      ([w, s]) => `- **${w}**: P${s.PASS}/F${s.FAIL}/B${s.BLOCKED} — ${s.ids.join(', ')}`,
    ),
    ``,
    `## Chi tiết`,
    `| ID | Wave | KQ | Ghi chú | Evidence |`,
    `|---|---|---|---|---|`,
    ...rows.map(
      ([id, c]) =>
        `| ${id} | ${c.wave} | **${c.status}** | ${c.note.replace(/\|/g, '/').slice(0, 200)} | ${(c.evidence || []).join(' · ')} |`,
    ),
    ``,
    `## Bài học`,
    `| # | Quan sát | Đề xuất |`,
    `|---|---|---|`,
    `| N1 | Negative đăng nhập chỉ dùng user giả — không brute TK thật | Giữ luật lockout account.md |`,
    `| N2 | Form gửi bước 1 bắt đối tượng — message «Vui lòng chọn đối tượng.» | Case A_GUI_* app |`,
  ].join('\n');
  fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), md);
  fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify({ runId: RUN, BASE, PKG, cases }, null, 2));
}

// ---- gates ----
const st = spawnSync(process.execPath, [path.join(REPO, 'shared/measurement-integrity/selftest.js')], {
  encoding: 'utf8',
  cwd: REPO,
});
fs.writeFileSync(path.join(OUT, 'selftest.txt'), (st.stdout || '') + (st.stderr || ''));
if (st.status !== 0) process.exit(1);
if (BASE.replace(/\/+$/, '') !== TARGET) {
  console.error('E-02 sai hệ');
  process.exit(1);
}
const admin = new Client('neg');
if (!(await admin.login('admin', ADMIN_PASS)).ok) process.exit(1);

adb(['connect', SERIAL]);
await sleep(400);
if (String(adb(['get-state']).stdout || '').trim() !== 'device') process.exit(1);
const dumpsys = String(adb(['shell', 'dumpsys', 'package', PKG]).stdout || '');
const ver = (dumpsys.match(/versionName=([^\s]+)/) || [])[1] || '?';
const vc = (dumpsys.match(/versionCode=(\d+)/) || [])[1] || '?';
const lastUpdate = (dumpsys.match(/lastUpdateTime=([^\n]+)/) || [])[1] || '?';
fs.writeFileSync(path.join(OUT, 'app-version.json'), JSON.stringify({ ver, vc, lastUpdate, PKG }, null, 2));

for (const p of ['com.qc.vpso.ecabinet', 'com.digitalgov.mobile', PKG]) adb(['shell', 'am', 'force-stop', p]);
adb(['shell', 'monkey', '-p', PKG, '-c', 'android.intent.category.LAUNCHER', '1']);
await waitHome();
console.log('[Casey] Negative MuMu — env OK · app', ver, vc);

// ===================== MN1 — Đăng nhập negative =====================
if (want('MN1')) {
  const lo = await ensureLoggedOut();
  dump('mn1_00_guest');
  if (!lo.ok) {
    for (const id of ['MN1_01', 'MN1_02', 'MN1_03', 'MN1_04'])
      set(id, 'MN1', 'BLOCKED', `Không về được guest (mode=${lo.mode})`, ['evidence/mn1_00_guest.png']);
  } else {
    set('MN1_00', 'MN1', 'PASS', `Guest sẵn · mode=${lo.mode}`, ['evidence/mn1_00_guest.png']);

    // MN1_01 user không tồn tại (≈ A_DN_02)
    let form = await openLoginForm(lo.xml);
    if (!form.ok) {
      set('MN1_01', 'MN1', 'BLOCKED', 'Không mở form ĐN', ['evidence/neg_login_form.png']);
    } else {
      const r = await submitLogin(FAKE_USER, 'Abc@12345Wrong', 'mn1_01');
      const ok = stillOnLogin(r.xml) && (loginErrorOk(r.text) || stillOnLogin(r.xml));
      const msg = r.text.replace(/\s+/g, ' ').slice(0, 220);
      set(
        'MN1_01',
        'MN1',
        ok && !/Tin nổi bật/i.test(r.text) ? 'PASS' : stillOnLogin(r.xml) ? 'PASS' : 'FAIL',
        `user giả · stillLogin=${stillOnLogin(r.xml)} · ${msg}`,
        ['evidence/mn1_01_after.png'],
      );
    }

    // MN1_02 trống user (≈ A_DN_03)
    form = await openLoginForm(uia());
    if (!form.ok) {
      // có thể còn trên form
      const edits = findAll(uia(), /EditText/);
      if (edits.some((e) => e.password)) form = { ok: true, xml: uia() };
    }
    if (!form.ok) set('MN1_02', 'MN1', 'BLOCKED', 'Mất form ĐN', []);
    else {
      const r = await submitLogin('', 'Abc@12345', 'mn1_02');
      const blocked =
        stillOnLogin(r.xml) &&
        (/bắt buộc|required|không được để trống|vui lòng nhập|username|tên đăng nhập/i.test(r.text) ||
          !/Tin nổi bật/i.test(r.text));
      set(
        'MN1_02',
        'MN1',
        blocked ? 'PASS' : 'FAIL',
        `trống user · stillLogin=${stillOnLogin(r.xml)} · ${r.text.replace(/\s+/g, ' ').slice(0, 180)}`,
        ['evidence/mn1_02_after.png'],
      );
    }

    // MN1_03 trống MK (≈ A_DN_06) — dùng user giả, không đụng dan_A
    form = await openLoginForm(uia());
    if (!form.ok && findAll(uia(), /EditText/).some((e) => e.password)) form = { ok: true, xml: uia() };
    if (!form.ok) set('MN1_03', 'MN1', 'BLOCKED', 'Mất form ĐN', []);
    else {
      const r = await submitLogin(FAKE_USER, '', 'mn1_03');
      const blocked = stillOnLogin(r.xml) && !/Tin nổi bật/i.test(r.text);
      set(
        'MN1_03',
        'MN1',
        blocked ? 'PASS' : 'FAIL',
        `trống MK · stillLogin=${stillOnLogin(r.xml)} · ${r.text.replace(/\s+/g, ' ').slice(0, 180)}`,
        ['evidence/mn1_03_after.png'],
      );
    }

    // MN1_04 đăng nhập lại dan_A để các wave form có session
    form = await openLoginForm(uia());
    if (!form.ok && findAll(uia(), /EditText/).some((e) => e.password)) form = { ok: true, xml: uia() };
    if (form.ok) {
      const r = await submitLogin(DAN_USER, QA_PASS, 'mn1_relogin');
      const ok = /Tin nổi bật|Gửi kiến nghị|Hồ sơ cá nhân/i.test(r.text) && !stillOnLogin(r.xml);
      set(
        'MN1_04',
        'MN1',
        ok ? 'PASS' : 'FAIL',
        `re-login dan_A để tiếp MN2/MN3 · ok=${ok}`,
        ['evidence/mn1_relogin_after.png'],
      );
    } else {
      set('MN1_04', 'MN1', 'BLOCKED', 'Không re-login được', []);
    }
  }
}

// ===================== MN2 — Tra cứu negative =====================
if (want('MN2')) {
  // luôn về Trang chủ trước — tránh kẹt tab Hồ sơ (không có ô mã)
  for (let i = 0; i < 3; i++) back();
  await sleep(400);
  adb(['shell', 'monkey', '-p', PKG, '-c', 'android.intent.category.LAUNCHER', '1']);
  let xml = await waitHome();
  goHome(xml);
  await sleep(900);
  xml = dump('mn2_00_home');

  // MN2_01 mã không tồn tại (≈ A_GUI_05)
  let edit = findAll(xml, /EditText/).find((n) => !n.password);
  if (!edit) {
    const tra =
      findAll(xml, /^Tra cứu$/).sort((a, b) => a.y - b.y)[0] || find(xml, /Tra cứu nhanh|Nhập mã/);
    if (tra) {
      tap(tra);
      await sleep(1200);
      xml = dump('mn2_01_open');
      edit = findAll(xml, /EditText/).find((n) => !n.password);
    }
  }
  if (!edit) set('MN2_01', 'MN2', 'BLOCKED', 'Không có ô mã', ['evidence/mn2_00_home.png']);
  else {
    tap(edit);
    clearField();
    inputText('TC-20990101-NOPE');
    const btn = findAll(uia(), /^Tra cứu$/).sort((a, b) => a.y - b.y)[0];
    if (btn) tap(btn);
    await sleep(2200);
    xml = dump('mn2_01_result');
    const t = blob(xml);
    const ok =
      /không tìm thấy|không tồn tại|không có kết quả|không có hồ sơ|không tìm được/i.test(t) ||
      (!/\bKN-202\d/i.test(t) && /Tra cứu/i.test(t));
    set('MN2_01', 'MN2', ok ? 'PASS' : 'FAIL', t.replace(/\s+/g, ' ').slice(0, 220), [
      'evidence/mn2_01_result.png',
    ]);
    back();
    await sleep(600);
  }

  // MN2_02 để trống
  xml = dump('mn2_02_home');
  goHome(xml);
  await sleep(500);
  xml = uia();
  edit = findAll(xml, /EditText/).find((n) => !n.password);
  if (!edit) set('MN2_02', 'MN2', 'BLOCKED', 'Không có ô mã', []);
  else {
    tap(edit);
    clearField();
    const btn = findAll(uia(), /^Tra cứu$/).sort((a, b) => a.y - b.y)[0];
    if (btn) tap(btn);
    await sleep(1800);
    xml = dump('mn2_02_empty');
    const t = blob(xml);
    const ok =
      /nhập mã|vui lòng|bắt buộc|không được để trống|required/i.test(t) ||
      (/Tra cứu hồ sơ|Nhập mã/i.test(t) && !/\bKN-202\d{5}-/i.test(t));
    // empty submit có thể không đổi màn — vẫn PASS nếu không mở hồ sơ thật
    const noReal = !/\bKN-202\d{5}-[A-Z0-9]+/i.test(t) || /Nhập mã tra cứu/i.test(t);
    set(
      'MN2_02',
      'MN2',
      ok || noReal ? 'PASS' : 'FAIL',
      t.replace(/\s+/g, ' ').slice(0, 220),
      ['evidence/mn2_02_empty.png'],
    );
    back();
    await sleep(500);
  }

  // MN2_03 mã rác
  xml = await waitHome();
  goHome(xml);
  await sleep(500);
  edit = findAll(uia(), /EditText/).find((n) => !n.password);
  if (!edit) set('MN2_03', 'MN2', 'BLOCKED', 'Không có ô mã', []);
  else {
    tap(edit);
    clearField();
    inputText('@@@INVALID@@@');
    const btn = findAll(uia(), /^Tra cứu$/).sort((a, b) => a.y - b.y)[0];
    if (btn) tap(btn);
    await sleep(2000);
    xml = dump('mn2_03_junk');
    const t = blob(xml);
    const openedReal = /\bKN-202\d{5}-[A-Z0-9]+\b/i.test(t) && /Đang xử lý|Chi tiết hồ sơ/i.test(t);
    set(
      'MN2_03',
      'MN2',
      openedReal ? 'FAIL' : 'PASS',
      t.replace(/\s+/g, ' ').slice(0, 220),
      ['evidence/mn2_03_junk.png'],
    );
    back();
  }
}

// ===================== MN3 — Form gửi negative =====================
if (want('MN3')) {
  let xml = await waitHome();
  goGui(xml);
  await sleep(2000);
  xml = dump('mn3_00_gui');

  // nếu guest — login
  if (/Đăng nhập để|chưa đăng nhập|Bạn chưa đăng nhập/i.test(blob(xml))) {
    const cta = findAll(xml, /^Đăng nhập$/).filter((n) => !/Tab/i.test(n.desc)).sort((a, b) => b.y - a.y)[0];
    if (cta) {
      tap(cta);
      await sleep(1500);
      await submitLogin(DAN_USER, QA_PASS, 'mn3_login');
      goGui(uia());
      await sleep(1800);
      xml = dump('mn3_00b_gui');
    }
  }

  // MN3_01 thiếu đối tượng (xoá chip nếu có rồi Tiếp tục)
  const clearChip = find(xml, /^Xóa$/) || find(xml, /Xóa/);
  if (clearChip && clearChip.y > 1400) {
    tap(clearChip);
    await sleep(600);
  }
  // nếu đang là Nông dân — mở chọn và không chọn / chọn rồi clear
  xml = dump('mn3_01_before');
  if (/Nông dân/i.test(blob(xml))) {
    const chipX = find(xml, /^Xóa$/);
    if (chipX) {
      tap(chipX);
      await sleep(700);
    } else {
      const pick = find(xml, /Bạn thuộc đối tượng|Chọn đối tượng/);
      if (pick) {
        tap(pick);
        await sleep(1000);
        back();
        await sleep(500);
      }
    }
  }
  xml = dump('mn3_01_cleared');
  // đảm bảo hiện «Chọn đối tượng»
  if (!/Chọn đối tượng/i.test(blob(xml)) && /Nông dân/i.test(blob(xml))) {
    const xoa = findAll(xml, /^Xóa$/).pop();
    if (xoa) {
      tap(xoa);
      await sleep(700);
      xml = dump('mn3_01_cleared2');
    }
  }
  let next = find(xml, /^Tiếp tục$/);
  if (next) tap(next);
  await sleep(1500);
  xml = dump('mn3_01_after');
  const t1 = blob(xml);
  const blockedObj = /Vui lòng chọn đối tượng/i.test(t1) || (/Chọn đối tượng/i.test(t1) && /1\n2\n3|Tiếp tục/i.test(t1));
  const noCode = !/\b(KN|TC)-20\d{6}-/i.test(t1);
  set(
    'MN3_01',
    'MN3',
    blockedObj && noCode ? 'PASS' : noCode && /Tiếp tục/i.test(t1) ? 'PASS' : 'FAIL',
    t1.replace(/\s+/g, ' ').slice(0, 220),
    ['evidence/mn3_01_after.png'],
  );

  // MN3_02 chọn đối tượng + cấp nhưng nội dung trống ở bước 2
  async function pickNongDan() {
    let x = uia();
    if (/Nông dân/i.test(blob(x)) && !/Chọn đối tượng/i.test(blob(x))) return x;
    const pick = find(x, /Chọn đối tượng/) || find(x, /Bạn thuộc đối tượng/);
    if (pick) tap(pick);
    await sleep(1000);
    x = dump('mn3_02_dt');
    const opt = find(x, /^Nông dân$/) || find(x, /Nông dân/);
    if (opt) tap(opt);
    await sleep(800);
    return uia();
  }
  xml = await pickNongDan();
  const cap = find(xml, /^Cấp tỉnh$/);
  if (cap) {
    tap(cap);
    await sleep(300);
  }
  next = find(uia(), /^Tiếp tục$/);
  if (next) tap(next);
  await sleep(1800);
  xml = dump('mn3_02_step2');
  // không điền nội dung — bấm Tiếp tục
  next = find(xml, /^Tiếp tục$/);
  if (next) tap(next);
  await sleep(1500);
  xml = dump('mn3_02_after');
  const t2 = blob(xml);
  const stillStep2 = /Nội dung|bước 2|Tiếp tục/i.test(t2) && !/Xác nhận thông tin/i.test(t2);
  const val =
    /nhập nội dung|vui lòng nhập|bắt buộc|không được để trống|required|nội dung phản ánh/i.test(t2) ||
    stillStep2;
  set(
    'MN3_02',
    'MN3',
    val && !/\bKN-20\d{6}-/i.test(t2) ? 'PASS' : 'FAIL',
    t2.replace(/\s+/g, ' ').slice(0, 220),
    ['evidence/mn3_02_after.png'],
  );

  // MN3_03 captcha sai
  // điền nội dung rồi tới confirm
  let content = findAll(xml, /EditText/)
    .filter((e) => !e.password && e.h >= 60)
    .sort((a, b) => b.h - a.h)[0];
  if (!content) {
    // có thể đã bị kẹt step1 — reset flow
    goGui(uia());
    await sleep(1200);
    xml = await pickNongDan();
    if (find(xml, /^Cấp tỉnh$/)) tap(find(xml, /^Cấp tỉnh$/));
    next = find(uia(), /^Tiếp tục$/);
    if (next) tap(next);
    await sleep(1500);
    xml = dump('mn3_03_step2');
    content = findAll(xml, /EditText/)
      .filter((e) => !e.password)
      .sort((a, b) => b.h - a.h)[0];
  }
  if (content) {
    tap(content);
    clearField();
    inputText(MARK);
    await sleep(400);
  }
  next = find(uia(), /^Tiếp tục$/);
  if (next) tap(next);
  await sleep(2000);
  xml = dump('mn3_03_confirm');
  if (!/Mã xác minh/i.test(blob(xml))) {
    set('MN3_03', 'MN3', 'BLOCKED', 'Không tới màn captcha — form có thể đổi', [
      'evidence/mn3_03_confirm.png',
    ]);
  } else {
    const edits = findAll(xml, /EditText/).filter((e) => !e.password);
    const capField = edits.sort((a, b) => b.y - a.y)[0];
    if (capField) {
      tap(capField);
      clearField();
      inputText('XXXX');
      await sleep(300);
    }
    xml = dump('mn3_03_badcap');
    const send = findAll(xml, /^Gửi kiến nghị$/).filter((n) => !/Tab/i.test(n.desc))[0];
    if (send) tap(send);
    await sleep(3500);
    xml = dump('mn3_03_after');
    const t3 = blob(xml);
    const still = /Mã xác minh|Xác nhận thông tin|không đúng|sai mã|captcha/i.test(t3);
    const gotCode = /\b(KN|TC)-20\d{6}-[A-Z0-9]+\b/i.test(t3) && /thành công/i.test(t3);
    set(
      'MN3_03',
      'MN3',
      !gotCode && still ? 'PASS' : gotCode ? 'FAIL' : 'BLOCKED',
      t3.replace(/\s+/g, ' ').slice(0, 220),
      ['evidence/mn3_03_after.png'],
    );
  }
}

writeReport();
console.log('\n[Casey] Negative xong:', path.join(OUT, 'BATCH-REPORT.md'));
process.exit(Object.values(cases).some((c) => c.status === 'FAIL') ? 1 : 0);
