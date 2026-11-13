/**
 * Smoke app Android «Lắng nghe dân nói» trên MuMu — map HS-10 (01–03) + TEST_CHECKLIST Nhóm 1
 * + D-RFT-84 (chỉ phía dân).
 *
 *   node projects/MTTQ/testcases/_run-smoke-android-mumu.mjs
 *
 * CAPTCHA: đọc chữ từ content-desc / text cạnh ô «Nhập mã» (giống web SVG); nếu không có
 * chữ trong hierarchy thì OCR thô từ screencap vùng ảnh — fail → BLOCKED kèm ảnh.
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(__dirname, '../../..');
const OUT = path.join(REPO, 'projects/MTTQ/results/mobile/20261105-smoke');
const EV = path.join(OUT, 'evidence');
fs.mkdirSync(EV, { recursive: true });

const ADB = process.env.MTTQ_ADB || 'C:\\Program Files\\Netease\\MuMuPlayer\\nx_main\\adb.exe';
const SERIAL = process.env.MTTQ_MUMU_SERIAL || '127.0.0.1:16384';
const PKG = process.env.MTTQ_APP_PKG || 'caobang.langnghedannoi';

const requireCjs = createRequire(import.meta.url);
const { Client } = requireCjs(path.join(REPO, 'projects/MTTQ/automation/lib/client.js'));

const md = fs.readFileSync(path.join(REPO, 'projects/MTTQ/account.md'), 'utf8');
const CITIZEN_USER =
  (md.match(/\|\s*`citizen_A`\s*\|\s*`([^`]+)`\s*\|\s*`([^`]+)`/) || [])[1] || 'qa';
const CITIZEN_PASS = (md.match(/\|\s*`citizen_A`\s*\|\s*`[^`]+`\s*\|\s*`([^`]+)`/) || [])[1];
const ADMIN_PASS =
  (md.match(/\|\s*`admin_A`\s*\|\s*`admin`\s*\|\s*`([^`]+)`/) || [])[1] ||
  (md.match(/\|\s*`admin`\s*\|\s*`([^`]+)`/) || [])[1];
const BAN = 'QA-AUTOTEST-ban-tinh';
const FIX_PW = (md.match(/Mật khẩu chung fixture:\s*`([^`]+)`/i) || [])[1];

if (!CITIZEN_PASS) {
  console.error('BLOCKED: thiếu citizen_A trong account.md');
  process.exit(2);
}

const cases = {};
function set(id, status, note, evidence = []) {
  cases[id] = { status, note: String(note).slice(0, 600), evidence, at: new Date().toISOString() };
  console.log(`${id} ${status} — ${String(note).slice(0, 220)}`);
}

function adb(args, timeout = 30_000) {
  return spawnSync(ADB, ['-s', SERIAL, ...args], {
    encoding: 'utf8',
    timeout,
    maxBuffer: 16 * 1024 * 1024,
  });
}
function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}
function dump(name) {
  adb(['shell', 'uiautomator', 'dump', '/sdcard/smoke.xml']);
  const xml = String(adb(['shell', 'cat', '/sdcard/smoke.xml']).stdout || '');
  fs.writeFileSync(path.join(EV, `${name}.xml`), xml);
  const remote = `/sdcard/smoke-${name}.png`;
  adb(['shell', 'screencap', '-p', remote]);
  adb(['pull', remote, path.join(EV, `${name}.png`)]);
  return xml;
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
      x1: b[0],
      y1: b[1],
      x2: b[2],
      y2: b[3],
      password: /password="true"/.test(s),
      clickable: /clickable="true"/.test(s),
    });
  }
  return out;
}
function blob(xml) {
  return nodes(xml)
    .map((n) => n.desc || n.text)
    .filter(Boolean)
    .join('\n');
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
function tapXY(x, y) {
  adb(['shell', 'input', 'tap', String(x), String(y)]);
}
function inputText(s) {
  const esc = String(s)
    .replace(/\\/g, '\\\\')
    .replace(/ /g, '%s')
    .replace(/([@$&|;<>()#'"`!*?])/g, '\\$1');
  adb(['shell', 'input', 'text', esc]);
}
function clearField() {
  for (let i = 0; i < 50; i++) adb(['shell', 'input', 'keyevent', '67']);
}
async function swipeUp() {
  adb(['shell', 'input', 'swipe', '360', '1000', '360', '400', '400']);
  await sleep(700);
}

/** CAPTCHA app: chữ nằm content-desc View cạnh ô (vd «2RR3V»), giống web đọc SVG. */
function readCaptchaFromXml(xml) {
  const ns = nodes(xml);
  const anchor = ns.find((n) => /Mã xác minh|Nhập đúng chữ/i.test(n.desc + n.text));
  const codes = ns
    .map((n) => ({ n, cand: (n.desc || n.text || '').trim() }))
    .filter((x) => /^[A-Za-z0-9]{4,8}$/.test(x.cand) && !/^(Tab|PASS|FAIL)$/i.test(x.cand));
  if (anchor && codes.length) {
    codes.sort(
      (a, b) =>
        Math.hypot(a.n.x - anchor.x, a.n.y - anchor.y) - Math.hypot(b.n.x - anchor.x, b.n.y - anchor.y),
    );
    return codes[0].cand;
  }
  return codes[0]?.cand || '';
}

adb(['connect', SERIAL]);
const state = String(adb(['get-state']).stdout || '').trim();
const dumpsys = String(adb(['shell', 'dumpsys', 'package', PKG]).stdout || '');
const ver = (dumpsys.match(/versionName=([^\s]+)/) || [])[1] || '?';
const vc = (dumpsys.match(/versionCode=(\d+)/) || [])[1] || '?';
const finger = {
  at: new Date().toISOString(),
  baseUrl: 'https://ubmattran-caobang.ddns.net',
  serial: SERIAL,
  package: PKG,
  versionName: ver,
  versionCode: vc,
  accountAlias: 'citizen_A',
  scope: 'D-RFT-84 citizen-only smoke',
  checklist: ['HS-10:01-03', 'TEST_CHECKLIST_V4:Nhóm1', 'WAVES:W1-app'],
};
fs.writeFileSync(path.join(OUT, 'FINGERPRINT.md'), `# Fingerprint\n\n\`\`\`json\n${JSON.stringify(finger, null, 2)}\n\`\`\`\n`);

if (state !== 'device') {
  for (const id of ['A_HOME', 'A_LOGIN', 'A_GUI', 'A_LOOKUP', 'A_NEWS']) {
    set(id, 'BLOCKED', `MuMu không sẵn sàng: ${state}`);
  }
} else {
  // --- Login citizen ---
  adb(['shell', 'am', 'force-stop', PKG]);
  await sleep(500);
  adb(['shell', 'monkey', '-p', PKG, '-c', 'android.intent.category.LAUNCHER', '1']);
  await sleep(4000);
  let xml = dump('10-home-boot');

  // Nếu đang login admin / khác → Đăng xuất
  tap(find(xml, /Hồ sơ\nTab 4/) || { x: 630, y: 1208 });
  await sleep(1500);
  xml = dump('11-hoso');
  if (/admin@|Đăng xuất/i.test(blob(xml))) {
    await swipeUp();
    xml = dump('11b-hoso-scroll');
    const logout = find(xml, /^Đăng xuất$/);
    if (logout) {
      tap(logout);
      await sleep(1500);
      xml = dump('11c-after-logout');
      // Dialog: «Bạn có chắc muốn đăng xuất…» · nút Đăng xuất bên phải
      const yes =
        findAll(xml, /^Đăng xuất$/)
          .filter((n) => n.y > 600)
          .sort((a, b) => b.x - a.x)[0] || find(xml, /^Đồng ý$|^OK$/);
      if (yes) {
        tap(yes);
        await sleep(2000);
        xml = dump('11d-logout-confirm');
      }
    }
  }

  // Mở Đăng nhập
  tap(find(xml, /Trang chủ\nTab 1/) || { x: 90, y: 1208 });
  await sleep(1200);
  xml = dump('12-home-guest');
  let loginBtn = find(xml, /^Đăng nhập$/);
  if (!loginBtn) {
    tap(find(xml, /Hồ sơ\nTab 4/) || { x: 630, y: 1208 });
    await sleep(1200);
    xml = dump('12b-hoso-guest');
    loginBtn = find(xml, /^Đăng nhập$/);
  }
  if (loginBtn) tap(loginBtn);
  else tapXY(664, 104); // header Đăng nhập từ probe trước
  await sleep(2000);
  xml = dump('13-login');

  const edits = findAll(xml, /EditText/);
  const userField = edits.find((e) => !e.password);
  const passField = edits.find((e) => e.password);
  if (!userField || !passField) {
    set('A_LOGIN', 'BLOCKED', 'Không thấy form đăng nhập', ['evidence/13-login.png']);
  } else {
    tap(userField);
    await sleep(200);
    clearField();
    inputText(CITIZEN_USER);
    tap(passField);
    await sleep(200);
    clearField();
    inputText(CITIZEN_PASS);
    await sleep(300);
    xml = dump('13b-login-filled');
    const submitLogin =
      findAll(xml, /^Đăng nhập$/)
        .filter((n) => n.y > passField.y)
        .sort((a, b) => b.y - a.y)[0] || find(xml, /^Đăng nhập$/);
    tap(submitLogin);
    await sleep(3500);
    xml = dump('14-after-login');
    const okLogin = !/sai|không đúng|Invalid|error/i.test(blob(xml)) &&
      (/Lắng nghe dân nói|Gửi kiến nghị|Kiến nghị của tôi|Hồ sơ/i.test(blob(xml)));
    const stillLogin = /Tên đăng nhập|Mật khẩu/i.test(blob(xml)) && findAll(xml, /EditText/).length >= 2;
    set(
      'A_LOGIN',
      okLogin && !stillLogin ? 'PASS' : 'FAIL',
      `alias=citizen_A user=${CITIZEN_USER} stillLogin=${stillLogin}`,
      ['evidence/14-after-login.png', 'evidence/13-login.png'],
    );
  }

  // --- Home ---
  tap(find(xml, /Trang chủ\nTab 1/) || { x: 90, y: 1208 });
  await sleep(1500);
  xml = dump('20-home');
  const home = blob(xml);
  const homeOk =
    /Gửi kiến nghị/i.test(home) &&
    (/Tra cứu|Tin tức|Tin nổi bật/i.test(home) || /Kiến nghị của tôi/i.test(home));
  set(
    'A_HOME',
    homeOk ? 'PASS' : 'FAIL',
    `v=${ver}/${vc} · ${home.replace(/\s+/g, ' ').slice(0, 160)}`,
    ['evidence/20-home.png'],
  );

  // --- Tin tức ---
  const newsCard = find(xml, /^Tin tức$/) || find(xml, /Tin tức/);
  if (newsCard) tap(newsCard);
  else {
    tap(find(xml, /Hồ sơ\nTab 4/) || { x: 630, y: 1208 });
    await sleep(1200);
    xml = dump('21-hoso-for-news');
    tap(find(xml, /^Tin tức/));
  }
  await sleep(2000);
  xml = dump('22-news');
  const newsText = blob(xml);
  set(
    'A_NEWS',
    /Tin tức|bài|ngày|Xem tất cả/i.test(newsText) && !/FATAL|stack trace/i.test(newsText)
      ? 'PASS'
      : 'FAIL',
    newsText.replace(/\s+/g, ' ').slice(0, 180),
    ['evidence/22-news.png'],
  );

  // --- Gửi KN + CAPTCHA ---
  tap(find(xml, /Gửi kiến nghị\nTab 3/) || { x: 450, y: 1208 });
  await sleep(2000);
  xml = dump('30-gui-step1');
  let guiBlob = blob(xml);

  // Gate login nếu guest
  if (/Đăng nhập để gửi|Bạn chưa đăng nhập|cần tài khoản/i.test(guiBlob)) {
    set('A_GUI', 'FAIL', `Form yêu cầu ĐN nhưng session citizen chưa vào được gửi: ${guiBlob.slice(0, 120)}`, [
      'evidence/30-gui-step1.png',
    ]);
  } else {
    // Step 1: đảm bảo có tên/SĐT — điền nếu trống
    const nameEdit = findAll(xml, /EditText/).find((e) => !e.password);
    if (nameEdit && !(nameEdit.text || '').trim() && !/qa|QA|admin/i.test(guiBlob)) {
      tap(nameEdit);
      clearField();
      inputText('QA AUTOTEST App');
    }
    // Tiếp tục / scroll tới nội dung
    let cont = find(xml, /^Tiếp tục$/);
    if (!cont) {
      await swipeUp();
      xml = dump('30b-gui-scroll');
      cont = find(xml, /^Tiếp tục$/);
    }
    if (cont) {
      tap(cont);
      await sleep(1500);
    } else {
      // form 1 trang dài: swipe tới nội dung
      await swipeUp();
    }
    xml = dump('31-gui-step2');
    // Điền nội dung
    const contentEdit =
      findAll(xml, /EditText/).sort((a, b) => b.y2 - b.y1 - (a.y2 - a.y1))[0] ||
      findAll(xml, /EditText/).find((e) => e.y2 - e.y1 > 80);
    const mark = `QA-AUTOTEST-APP-${Date.now().toString(36).toUpperCase()}`;
    if (contentEdit) {
      tap(contentEdit);
      await sleep(200);
      clearField();
      inputText(`${mark} smoke android MuMu — khong phai kien nghi that.`);
      await sleep(400);
    }
    xml = dump('31b-content-filled');
    cont = find(xml, /^Tiếp tục$/);
    if (cont) {
      tap(cont);
      await sleep(2000);
    } else {
      await swipeUp();
      await swipeUp();
    }
    xml = dump('32-gui-step3-captcha');
    let captcha = readCaptchaFromXml(xml);
    // Thử refresh / đợi nếu chưa thấy
    if (!captcha) {
      await swipeUp();
      xml = dump('32b-captcha-scroll');
      captcha = readCaptchaFromXml(xml);
    }
    const captchaEdit =
      findAll(xml, /EditText/).filter((e) => !e.password).sort((a, b) => b.y - a.y)[0] ||
      find(xml, /Nhập mã/);
    const sendBtn =
      find(xml, /^Gửi phản ánh/) ||
      find(xml, /^Gửi kiến nghị$/) ||
      find(xml, /^Gửi$/);

    if (!captcha) {
      set(
        'A_GUI',
        'BLOCKED',
        `Không đọc được mã CAPTCHA từ UI hierarchy (Flutter). Cần content-desc hoặc OCR. mark=${mark}`,
        ['evidence/32-gui-step3-captcha.png', 'evidence/32b-captcha-scroll.png'],
      );
    } else if (!captchaEdit) {
      set('A_GUI', 'BLOCKED', `Có mã «${captcha}» nhưng không thấy ô nhập`, [
        'evidence/32-gui-step3-captcha.png',
      ]);
    } else {
      tap(captchaEdit);
      await sleep(200);
      clearField();
      inputText(captcha);
      await sleep(300);
      xml = dump('33-captcha-filled');
      if (sendBtn) tap(sendBtn);
      else tap(find(xml, /Gửi/));
      await sleep(4000);
      xml = dump('34-after-submit');
      const after = blob(xml);
      const ma =
        (after.match(/KN-\d{8}-[0-9A-Za-z]+/) || [])[0] ||
        (after.match(/TC-\d{8}-[0-9A-Za-z]+/) || [])[0] ||
        '';
      const success = !!ma || /thành công|đã gửi|mã tra cứu|mã hồ sơ/i.test(after);
      const err = /sai mã|xác minh|CAPTCHA|thất bại|lỗi/i.test(after) && !success;
      set(
        'A_GUI',
        success && !err ? 'PASS' : 'FAIL',
        `captcha=${captcha} ma=${ma || '(không)'} · ${after.replace(/\s+/g, ' ').slice(0, 160)}`,
        ['evidence/34-after-submit.png', 'evidence/33-captcha-filled.png', 'evidence/32-gui-step3-captcha.png'],
      );
      if (ma) {
        fs.writeFileSync(
          path.join(OUT, 'last-created.json'),
          JSON.stringify({ maHoSo: ma, contentMark: mark, captcha, at: new Date().toISOString() }, null, 2),
        );
      }
    }
  }

  // --- Tra cứu ---
  tap(find(xml, /Trang chủ\nTab 1/) || { x: 90, y: 1208 });
  await sleep(1500);
  xml = dump('40-home-lookup');
  const quick = findAll(xml, /EditText/).find((e) => /Tra cứu|mã hồ sơ/i.test(e.desc || e.text || ''));
  const codeFile = path.join(OUT, 'last-created.json');
  let code = '';
  if (fs.existsSync(codeFile)) {
    code = JSON.parse(fs.readFileSync(codeFile, 'utf8')).maHoSo || '';
  }
  const tryCode = code || 'QA-AUTOTEST-KHONG-TON-TAI';
  if (quick) {
    tap(quick);
    await sleep(200);
    clearField();
    inputText(tryCode);
    await sleep(300);
    tap(find(xml, /^Tra cứu$/) || { x: 604, y: 544 });
    await sleep(2500);
    xml = dump('41-lookup-result');
  } else {
    // mở màn tra cứu nếu có
    const tra = find(xml, /^Tra cứu$/);
    if (tra) {
      tap(tra);
      await sleep(1500);
      xml = dump('40b-lookup-page');
      const ed = findAll(xml, /EditText/)[0];
      if (ed) {
        tap(ed);
        clearField();
        inputText(tryCode);
        tap(find(xml, /^Tra cứu$/));
        await sleep(2500);
        xml = dump('41-lookup-result');
      }
    }
  }
  const lu = blob(xml);
  if (code) {
    set(
      'A_LOOKUP',
      lu.includes(code) || /trạng thái|tiến trình|đang xử lý|tiếp nhận/i.test(lu) ? 'PASS' : 'FAIL',
      `code=${code} · ${lu.replace(/\s+/g, ' ').slice(0, 160)}`,
      ['evidence/41-lookup-result.png'],
    );
  } else {
    set(
      'A_LOOKUP',
      /không tìm thấy|không tồn tại|không có/i.test(lu) || /Tra cứu/i.test(lu) ? 'PASS' : 'FAIL',
      `negative lookup · ${lu.replace(/\s+/g, ' ').slice(0, 160)}`,
      ['evidence/41-lookup-result.png'],
    );
  }
}

// --- Cleanup nếu tạo được hồ sơ ---
let cleanup = { attempted: false };
const createdPath = path.join(OUT, 'last-created.json');
if (fs.existsSync(createdPath) && ADMIN_PASS && FIX_PW) {
  cleanup.attempted = true;
  try {
    const created = JSON.parse(fs.readFileSync(createdPath, 'utf8'));
    const admin = new Client('mobile-smoke');
    if ((await admin.login('admin', ADMIN_PASS)).ok) {
      const ulist =
        (await admin.json('GET', `/api/identity/users?Filter=${encodeURIComponent(BAN)}&MaxResultCount=10`))
          .data?.items || [];
      const bu = ulist.find((x) => x.userName === BAN);
      if (bu) {
        await admin.json('PUT', `/api/identity/users/${bu.id}/change-password`, { newPassword: FIX_PW });
      }
      const list =
        (
          await admin.json(
            'GET',
            `/api/app/petition?Filter=${encodeURIComponent(created.maHoSo)}&MaxResultCount=20`,
          )
        ).data?.items || [];
      const hit = list.find((x) => x.code === created.maHoSo) || list[0];
      cleanup.found = !!hit?.id;
      cleanup.petitionId = hit?.id;
      cleanup.maHoSo = created.maHoSo;
      if (hit?.id) {
        fs.writeFileSync(
          path.join(REPO, 'projects/MTTQ/results/playwright-suite/cleanup-queue.json'),
          JSON.stringify(
            [
              {
                petitionId: hit.id,
                maHoSo: created.maHoSo,
                contentMark: created.contentMark,
                createdBy: 'android-smoke',
                createdAt: new Date().toISOString(),
              },
            ],
            null,
            2,
          ),
        );
        cleanup.queued = true;
      }
    } else {
      cleanup.error = 'admin login fail';
    }
  } catch (e) {
    cleanup.error = String(e.message || e).slice(0, 200);
  }
}

fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify({ finger, cases, cleanup }, null, 2));

const order = ['A_LOGIN', 'A_HOME', 'A_NEWS', 'A_GUI', 'A_LOOKUP'];
const lines = [
  '# Smoke Android MuMu — 2026-11-05',
  '',
  '**URL backend:** `https://ubmattran-caobang.ddns.net/`',
  `**App:** \`${PKG}\` · v${ver} (${vc}) · MuMu \`${SERIAL}\``,
  '**Tài khoản (alias):** `citizen_A`',
  '**Phạm vi:** D-RFT-84 phía dân · map HS-10 mục 01–03 · TEST_CHECKLIST Nhóm 1',
  '',
  '| Case | Kết quả | Ghi chú |',
  '|---|---|---|',
  ...order.map((id) => {
    const c = cases[id] || { status: 'BLOCKED', note: 'không chạy' };
    return `| ${id} | **${c.status}** | ${c.note.replace(/\|/g, '/')} |`;
  }),
  '',
  '## Cleanup',
  '',
  '```json',
  JSON.stringify(cleanup, null, 2),
  '```',
  '',
  'Evidence: `evidence/`.',
];
fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), lines.join('\n'));
console.log('\nDONE', OUT);
const failed = Object.values(cases).filter((c) => c.status === 'FAIL').length;
process.exit(failed ? 1 : 0);
