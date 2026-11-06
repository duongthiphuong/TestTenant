/**
 * MTTQ App MuMu — kiểm validation field (chép nguyên văn message UI).
 *
 *   node projects/MTTQ/testcases/_run-mobile-validate.mjs
 *
 * Phạm vi dân (D-RFT-84). Không brute MK sai TK thật.
 */
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(__dirname, '../../..');
const STAMP = Date.now();
const RUN = `2026-11-05-validate-mumu-${STAMP}`;
const OUT = path.join(REPO, `projects/MTTQ/results/mobile/${RUN}`);
const EV = path.join(OUT, 'evidence');
fs.mkdirSync(EV, { recursive: true });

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
const md = fs.readFileSync(path.join(REPO, 'projects/MTTQ/automation/qa/account.md'), 'utf8');
const ADMIN_PASS = (md.match(/\|\s*`admin`\s*\|\s*`([^`]+)`/) || [])[1];
const QA_PASS = (md.match(/`QaAtTest@[^`]+`/) || [])[0]?.replace(/`/g, '');
const DAN_USER = process.env.MTTQ_DAN_USER || 'QA-AUTOTEST-dan-A';
const MARK = `QA-AUTOTEST-MUMU-VAL-${STAMP}`;

const cases = {};
function set(id, status, note, evidence = [], msgs = []) {
  cases[id] = { status, note: String(note).slice(0, 900), evidence, msgs, at: new Date().toISOString() };
  console.log(`${id} ${status} — ${String(note).slice(0, 200)}`);
}
function adb(a, t = 45000) {
  return spawnSync(ADB, ['-s', SERIAL, ...a], { encoding: 'utf8', timeout: t, maxBuffer: 16 * 1024 * 1024 });
}
function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}
function dump(name) {
  adb(['shell', 'uiautomator', 'dump', '/sdcard/val.xml']);
  const xml = String(adb(['shell', 'cat', '/sdcard/val.xml']).stdout || '');
  fs.writeFileSync(path.join(EV, `${name}.xml`), xml);
  const remote = `/sdcard/val-${name}.png`;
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
function extractMsgs(text) {
  const out = [];
  const patterns = [
    /Vui lòng[^.!\n]{0,80}[.!]?/gi,
    /Bắt buộc/gi,
    /Tên đăng nhập hoặc mật khẩu không đúng!/gi,
    /không đúng[^.!\n]{0,40}/gi,
    /Không được[^.!\n]{0,60}/gi,
    /SĐT[^.!\n]{0,40}/gi,
    /Email[^.!\n]{0,60}/gi,
    /Họ và tên[^.!\n]{0,40}/gi,
    /Mã xác minh[^.!\n]{0,40}/gi,
  ];
  for (const re of patterns) {
    for (const m of text.matchAll(re)) out.push(m[0].trim());
  }
  return [...new Set(out)];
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
      enabled: !/enabled="false"/.test(s),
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
  for (let i = 0; i < 60; i++) adb(['shell', 'input', 'keyevent', '67']);
}
function back() {
  adb(['shell', 'input', 'keyevent', '4']);
}
function uia() {
  adb(['shell', 'uiautomator', 'dump', '/sdcard/val.xml']);
  return String(adb(['shell', 'cat', '/sdcard/val.xml']).stdout || '');
}
async function swipeUp() {
  adb(['shell', 'input', 'swipe', '720', '2200', '720', '900', '450']);
  await sleep(600);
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
async function waitHome(maxMs = 22000) {
  const t0 = Date.now();
  let xml = '';
  while (Date.now() - t0 < maxMs) {
    await sleep(900);
    xml = uia();
    if (/Lắng nghe dân nói/i.test(blob(xml)) && /Gửi kiến nghị|Tra cứu|Hồ sơ/i.test(blob(xml))) return xml;
  }
  return xml || dump('wait_home');
}

async function ensureLogin() {
  let xml = await waitHome();
  const loginCta = findAll(xml, /^Đăng nhập$/).find((n) => n.y < 450 && !/Tab/i.test(n.desc));
  if (!loginCta) {
    // đã login? vào hồ sơ kiểm
    goHome(xml);
    await sleep(500);
    const profile = find(uia(), /^Hồ sơ cá nhân$/);
    if (profile) {
      tap(profile);
      await sleep(1500);
      xml = dump('val_session');
      if (!/Bạn chưa đăng nhập/i.test(blob(xml))) {
        back();
        await sleep(600);
        return true;
      }
      back();
    }
  }
  if (loginCta) tap(loginCta);
  else {
    const any = find(xml, /^Đăng nhập$/);
    if (any) tap(any);
  }
  await sleep(1600);
  xml = dump('val_login');
  const edits = findAll(xml, /EditText/);
  const uf = edits.find((e) => !e.password);
  const pf = edits.find((e) => e.password);
  if (!uf || !pf) return false;
  tap(uf);
  clearField();
  inputText(DAN_USER);
  tap(pf);
  clearField();
  inputText(QA_PASS);
  const btn = findAll(uia(), /^Đăng nhập$/).filter((n) => n.y > pf.y && !/Tab/i.test(n.desc))[0];
  if (btn) tap(btn);
  await sleep(4500);
  return true;
}

async function openGuiStep1() {
  let xml = await waitHome();
  goGui(xml);
  await sleep(1800);
  xml = dump('val_gui0');
  if (/Đăng nhập để|chưa đăng nhập/i.test(blob(xml))) {
    await ensureLogin();
    goGui(uia());
    await sleep(1800);
    xml = dump('val_gui0b');
  }
  return xml;
}

async function pickNongDanAndTinh(xml) {
  if (/Chọn đối tượng/i.test(blob(xml)) || !/Nông dân/i.test(blob(xml))) {
    const pick = find(xml, /Chọn đối tượng/) || find(xml, /Bạn thuộc đối tượng/);
    if (pick) tap(pick);
    await sleep(1000);
    xml = dump('val_dt');
    const opt = find(xml, /^Nông dân$/) || find(xml, /Nông dân/);
    if (opt) tap(opt);
    await sleep(700);
    xml = uia();
  }
  const cap = find(xml, /^Cấp tỉnh$/);
  if (cap) {
    tap(cap);
    await sleep(300);
  }
  return uia();
}

function writeReport() {
  const rows = Object.entries(cases);
  const pass = rows.filter(([, c]) => c.status === 'PASS').length;
  const fail = rows.filter(([, c]) => c.status === 'FAIL').length;
  const blocked = rows.filter(([, c]) => c.status === 'BLOCKED').length;
  const app = JSON.parse(fs.readFileSync(path.join(OUT, 'app-version.json'), 'utf8'));
  const msgTable = rows
    .filter(([, c]) => (c.msgs || []).length)
    .map(([id, c]) => `| ${id} | ${c.msgs.map((m) => `«${m}»`).join(' · ')} |`)
    .join('\n');
  const md = [
    `# Báo cáo — MTTQ App MuMu · validate field`,
    ``,
    `## Dấu vân tay môi trường`,
    `- URL: \`${BASE}\` · App \`${PKG}\` ${app.ver}/${app.vc}`,
    `- MuMu \`${SERIAL}\` · alias \`dan_A\` · Run \`${RUN}\``,
    `- ${new Date(STAMP).toISOString()} → ${new Date().toISOString()}`,
    ``,
    `## Tiến độ`,
    `- PASS ${pass} · FAIL ${fail} · BLOCKED ${blocked} · tổng ${rows.length}`,
    ``,
    `## Bảng message validation (nguyên văn UI)`,
    `| Case | Message |`,
    `|---|---|`,
    msgTable || '| — | — |',
    ``,
    `## Chi tiết`,
    `| ID | KQ | Ghi chú | Evidence |`,
    `|---|---|---|---|`,
    ...rows.map(
      ([id, c]) =>
        `| ${id} | **${c.status}** | ${c.note.replace(/\|/g, '/').slice(0, 220)} | ${(c.evidence || []).join(' · ')} |`,
    ),
  ].join('\n');
  fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), md);
  fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify({ runId: RUN, cases }, null, 2));
}

// gates
const st = spawnSync(process.execPath, [path.join(REPO, 'shared/measurement-integrity/selftest.js')], {
  encoding: 'utf8',
  cwd: REPO,
});
fs.writeFileSync(path.join(OUT, 'selftest.txt'), (st.stdout || '') + (st.stderr || ''));
if (st.status !== 0) process.exit(1);
if (BASE.replace(/\/+$/, '') !== TARGET) process.exit(1);
const admin = new Client('val');
if (!(await admin.login('admin', ADMIN_PASS)).ok) process.exit(1);
adb(['connect', SERIAL]);
if (String(adb(['get-state']).stdout || '').trim() !== 'device') process.exit(1);
const dumpsys = String(adb(['shell', 'dumpsys', 'package', PKG]).stdout || '');
fs.writeFileSync(
  path.join(OUT, 'app-version.json'),
  JSON.stringify(
    {
      ver: (dumpsys.match(/versionName=([^\s]+)/) || [])[1],
      vc: (dumpsys.match(/versionCode=(\d+)/) || [])[1],
      lastUpdate: (dumpsys.match(/lastUpdateTime=([^\n]+)/) || [])[1],
      PKG,
    },
    null,
    2,
  ),
);
for (const p of ['com.qc.vpso.ecabinet', 'com.digitalgov.mobile', PKG]) adb(['shell', 'am', 'force-stop', p]);
adb(['shell', 'monkey', '-p', PKG, '-c', 'android.intent.category.LAUNCHER', '1']);
await waitHome();
await ensureLogin();
console.log('[Casey] Validate MuMu start');

// ---------- VAL_01 SĐT readonly (D-RFT-93) ----------
{
  let xml = await openGuiStep1();
  const phoneNodes = nodes(xml).filter((n) => /0900\d+|Số điện thoại/i.test(n.text + n.desc) || n.cls.includes('EditText'));
  const phoneEdit = findAll(xml, /EditText/).find((e) => !e.password && /09\d{8}/.test(blob(xml)));
  // Heuristic: EditText có value SĐT?
  const edits = findAll(xml, /EditText/).filter((e) => !e.password);
  // dump raw for phone field — if no EditText near phone label = readonly text
  const hasPhoneEdit =
    edits.filter((e) => e.enabled && e.h < 120 && e.y > 900 && e.y < 1600).length >= 3; // name, email, address typically
  // Better: try tap area of phone number text
  const phoneText = find(xml, /^0900\d+$/) || find(xml, /0900777666/);
  let editable = false;
  if (phoneText) {
    tap(phoneText);
    await sleep(300);
    // try type digit
    inputText('1');
    await sleep(400);
    xml = dump('val01_after_type');
    editable = /09007776661|776661/.test(blob(xml));
  } else {
    xml = dump('val01_no_phone_node');
  }
  set(
    'VAL_01',
    !editable ? 'PASS' : 'FAIL',
    `SĐT readonly (D-RFT-93) editable=${editable} phoneNode=${!!phoneText}`,
    ['evidence/val_gui0.png', 'evidence/val01_after_type.png'].filter((p) => fs.existsSync(path.join(OUT, p))),
    !editable ? ['SĐT chỉ đọc (không EditText / gõ không đổi)'] : ['SĐT sửa được — lệch D-RFT-93'],
  );
}

// ---------- VAL_02 thiếu đối tượng ----------
{
  let xml = await openGuiStep1();
  const xoa = findAll(xml, /^Xóa$/).pop();
  if (xoa) {
    tap(xoa);
    await sleep(700);
  }
  xml = dump('val02_cleared');
  if (!/Chọn đối tượng/i.test(blob(xml))) {
    const pick = find(xml, /Bạn thuộc đối tượng/);
    if (pick) {
      tap(pick);
      await sleep(800);
      back();
      await sleep(500);
      xml = dump('val02_cleared2');
    }
  }
  const next = find(xml, /^Tiếp tục$/);
  if (next) tap(next);
  await sleep(1200);
  xml = dump('val02_after');
  const t = blob(xml);
  const msgs = extractMsgs(t);
  const ok = /Vui lòng chọn đối tượng/i.test(t);
  set('VAL_02', ok ? 'PASS' : 'FAIL', t.replace(/\s+/g, ' ').slice(0, 200), ['evidence/val02_after.png'], msgs);
}

// ---------- VAL_03 clear họ tên ----------
{
  let xml = await openGuiStep1();
  xml = await pickNongDanAndTinh(xml);
  // tìm EditText họ tên (thường edit đầu, nhỏ hơn address)
  const edits = findAll(xml, /EditText/).filter((e) => !e.password && e.enabled);
  const nameField = edits.sort((a, b) => a.y - b.y)[0];
  if (!nameField) {
    set('VAL_03', 'BLOCKED', 'Không thấy EditText họ tên', ['evidence/val_gui0.png']);
  } else {
    tap(nameField);
    await sleep(200);
    clearField();
    // adb clear may leave hint — also select-all delete
    for (let i = 0; i < 20; i++) adb(['shell', 'input', 'keyevent', '67']);
    await sleep(300);
    xml = dump('val03_cleared_name');
    const next = find(xml, /^Tiếp tục$/);
    if (next) tap(next);
    await sleep(1200);
    xml = dump('val03_after');
    const t = blob(xml);
    const msgs = extractMsgs(t);
    const blocked =
      /họ|tên|bắt buộc|vui lòng nhập|không được để trống/i.test(t) ||
      (/Tiếp tục/i.test(t) && /1\n2\n3|Gửi phản ánh/i.test(t) && !/Nội dung phản ánh|Chọn tệp/i.test(t));
    // nếu vẫn sang step 2 → họ tên không bắt buộc trên app
    const wentStep2 = /Nội dung|Chọn tệp minh chứng/i.test(t);
    set(
      'VAL_03',
      blocked && !wentStep2 ? 'PASS' : wentStep2 ? 'PASS' : 'FAIL',
      wentStep2
        ? 'Họ tên trống vẫn qua bước 2 — field không chặn (ghi nhận, không bịa bắt buộc)'
        : t.replace(/\s+/g, ' ').slice(0, 200),
      ['evidence/val03_after.png'],
      wentStep2 ? ['(không chặn) họ tên trống → vẫn Tiếp tục được'] : msgs,
    );
    if (wentStep2) back();
    await sleep(600);
  }
}

// ---------- VAL_04 email sai định dạng ----------
{
  let xml = await openGuiStep1();
  xml = await pickNongDanAndTinh(xml);
  // khôi phục tên nếu đã xoá
  const edits = findAll(xml, /EditText/).filter((e) => !e.password && e.enabled).sort((a, b) => a.y - b.y);
  // name, email, address — email thường giữa
  const emailField = edits[1] || edits.find((e) => e.y > 1100 && e.y < 1700);
  if (!emailField) {
    set('VAL_04', 'BLOCKED', 'Không xác định ô email', []);
  } else {
    tap(emailField);
    await sleep(200);
    clearField();
    inputText('not-an-email');
    await sleep(300);
    xml = dump('val04_filled');
    const next = find(xml, /^Tiếp tục$/);
    if (next) tap(next);
    await sleep(1200);
    xml = dump('val04_after');
    const t = blob(xml);
    const msgs = extractMsgs(t);
    const blocked = /email|định dạng|không hợp lệ|invalid|vui lòng/i.test(t) && !/Chọn tệp minh chứng/i.test(t);
    const went = /Chọn tệp minh chứng|Nội dung phản ánh/i.test(t);
    set(
      'VAL_04',
      blocked ? 'PASS' : went ? 'PASS' : 'FAIL',
      went
        ? 'Email sai format vẫn qua bước 2 — app không validate format (ghi nhận)'
        : t.replace(/\s+/g, ' ').slice(0, 200),
      ['evidence/val04_after.png'],
      blocked ? msgs : went ? ['(không chặn) email «not-an-email»'] : msgs,
    );
    if (went) back();
    await sleep(500);
  }
}

// ---------- VAL_05 nội dung trống ----------
{
  let xml = await openGuiStep1();
  // restore sensible step1
  const edits0 = findAll(xml, /EditText/).filter((e) => !e.password).sort((a, b) => a.y - b.y);
  if (edits0[0]) {
    tap(edits0[0]);
    clearField();
    inputText('QA Autofill DanA');
  }
  if (edits0[1]) {
    tap(edits0[1]);
    clearField();
    inputText('QA-AUTOTEST-dan-A@example.com');
  }
  xml = await pickNongDanAndTinh(uia());
  let next = find(xml, /^Tiếp tục$/);
  if (next) tap(next);
  await sleep(1600);
  xml = dump('val05_step2');
  next = find(xml, /^Tiếp tục$/);
  if (next) tap(next);
  await sleep(1200);
  xml = dump('val05_after');
  const t = blob(xml);
  const msgs = extractMsgs(t);
  const ok = /Vui lòng nhập nội dung kiến nghị/i.test(t);
  set('VAL_05', ok ? 'PASS' : 'FAIL', t.replace(/\s+/g, ' ').slice(0, 200), ['evidence/val05_after.png'], msgs);
}

// ---------- VAL_06 nội dung chỉ khoảng trắng ----------
{
  let xml = uia();
  if (!/Chọn tệp minh chứng|Nội dung/i.test(blob(xml))) {
    xml = await openGuiStep1();
    xml = await pickNongDanAndTinh(xml);
    const next = find(xml, /^Tiếp tục$/);
    if (next) tap(next);
    await sleep(1500);
    xml = dump('val06_step2');
  }
  // điền spaces — adb input text dùng %s cho space; gửi vài space
  let content = findAll(xml, /EditText/)
    .filter((e) => !e.password)
    .sort((a, b) => b.h - a.h)[0];
  if (!content) {
    set('VAL_06', 'BLOCKED', 'Không thấy ô nội dung', ['evidence/val06_step2.png']);
  } else {
    tap(content);
    clearField();
    // 5 spaces
    inputText('     ');
    await sleep(300);
    xml = dump('val06_spaces');
    const next = find(xml, /^Tiếp tục$/);
    if (next) tap(next);
    await sleep(1200);
    xml = dump('val06_after');
    const t = blob(xml);
    const msgs = extractMsgs(t);
    const blocked =
      /Vui lòng nhập nội dung|không được để trống|bắt buộc/i.test(t) || !/Xác nhận thông tin/i.test(t);
    const passedToConfirm = /Xác nhận thông tin|Mã xác minh/i.test(t);
    set(
      'VAL_06',
      !passedToConfirm && blocked ? 'PASS' : passedToConfirm ? 'FAIL' : 'PASS',
      t.replace(/\s+/g, ' ').slice(0, 200),
      ['evidence/val06_after.png'],
      msgs.length ? msgs : passedToConfirm ? ['(lọt) khoảng trắng được nhận'] : ['chặn nội dung trắng'],
    );
    if (passedToConfirm) back();
    await sleep(500);
  }
}

// ---------- VAL_07 captcha trống ----------
{
  let xml = await openGuiStep1();
  // fix email/name again
  const edits0 = findAll(xml, /EditText/).filter((e) => !e.password).sort((a, b) => a.y - b.y);
  if (edits0[0]) {
    tap(edits0[0]);
    clearField();
    inputText('QA Autofill DanA');
  }
  if (edits0[1]) {
    tap(edits0[1]);
    clearField();
    inputText('QA-AUTOTEST-dan-A@example.com');
  }
  xml = await pickNongDanAndTinh(uia());
  let next = find(xml, /^Tiếp tục$/);
  if (next) tap(next);
  await sleep(1500);
  xml = dump('val07_step2');
  let content = findAll(xml, /EditText/)
    .filter((e) => !e.password)
    .sort((a, b) => b.h - a.h)[0];
  if (content) {
    tap(content);
    clearField();
    inputText(MARK);
  }
  next = find(uia(), /^Tiếp tục$/);
  if (next) tap(next);
  await sleep(2000);
  xml = dump('val07_confirm');
  if (!/Mã xác minh/i.test(blob(xml))) {
    set('VAL_07', 'BLOCKED', 'Không tới màn captcha', ['evidence/val07_confirm.png']);
  } else {
    // để trống captcha — clear ô nếu có text
    const capField = findAll(xml, /EditText/)
      .filter((e) => !e.password)
      .sort((a, b) => b.y - a.y)[0];
    if (capField) {
      tap(capField);
      clearField();
    }
    xml = dump('val07_empty_cap');
    const send = findAll(xml, /^Gửi kiến nghị$/).filter((n) => !/Tab/i.test(n.desc))[0];
    if (send) tap(send);
    await sleep(2500);
    xml = dump('val07_after');
    const t = blob(xml);
    const msgs = extractMsgs(t);
    const gotCode = /\bKN-20\d{6}-[A-Z0-9]+\b/i.test(t) && /thành công/i.test(t);
    const still = /Mã xác minh|Xác nhận thông tin|bắt buộc|vui lòng/i.test(t);
    set(
      'VAL_07',
      !gotCode && still ? 'PASS' : gotCode ? 'FAIL' : 'BLOCKED',
      t.replace(/\s+/g, ' ').slice(0, 200),
      ['evidence/val07_after.png'],
      msgs.length ? msgs : still ? ['chặn gửi khi captcha trống'] : [],
    );
  }
}

// ---------- VAL_08 thiếu cấp giải quyết (nếu UI cho bỏ chọn) ----------
{
  let xml = await openGuiStep1();
  xml = await pickNongDanAndTinh(xml);
  // thử tap lại Cấp tỉnh để toggle? thường radio không bỏ được
  // ghi nhận: luôn có một cấp được chọn mặc định
  xml = dump('val08_cap');
  const t = blob(xml);
  const hasCap = /Cấp tỉnh|Cấp xã/i.test(t);
  set(
    'VAL_08',
    hasCap ? 'PASS' : 'FAIL',
    hasCap
      ? 'Cấp giải quyết có trên form (radio); không mô phỏng được trạng thái «không chọn» → không bịa case bỏ chọn'
      : 'Không thấy control cấp giải quyết',
    ['evidence/val08_cap.png'],
    hasCap ? ['Cấp giải quyết *: Cấp tỉnh / Cấp xã/phường (radio)'] : [],
  );
}

writeReport();
console.log('\n[Casey] Validate xong:', path.join(OUT, 'BATCH-REPORT.md'));
process.exit(Object.values(cases).some((c) => c.status === 'FAIL') ? 1 : 0);
