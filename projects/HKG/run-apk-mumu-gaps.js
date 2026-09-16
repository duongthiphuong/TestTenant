/**
 * HKG — APK MuMu: REG_135_1 · REG_014_1 · smoke mobile 048/076 (presence)
 * ADB: emulator-5554 · package com.qc.vpso.ecabinet
 * Không log ADO.
 */
const path = require('path');
const fs = require('fs');
const { execFileSync, spawnSync } = require('child_process');

const ADB = 'C:\\Program Files\\Netease\\MuMuPlayer\\nx_main\\adb.exe';
const DEV = 'emulator-5554';
const PKG = 'com.qc.vpso.ecabinet';
const STAMP = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT = path.join(__dirname, 'results', `apk-mumu-gaps-${STAMP}`);
fs.mkdirSync(path.join(OUT, 'shots'), { recursive: true });

function adb(args, opts = {}) {
  const r = spawnSync(ADB, ['-s', DEV, ...args], {
    encoding: 'utf8',
    timeout: opts.timeout || 30000,
    maxBuffer: 20 * 1024 * 1024,
  });
  if (r.error) throw r.error;
  return { stdout: r.stdout || '', stderr: r.stderr || '', status: r.status };
}

function dumpUi(name) {
  adb(['shell', 'uiautomator', 'dump', '/sdcard/qa-ui.xml'], { timeout: 20000 });
  const local = path.join(OUT, `${name}.xml`);
  adb(['pull', '/sdcard/qa-ui.xml', local], { timeout: 15000 });
  return fs.existsSync(local) ? fs.readFileSync(local, 'utf8') : '';
}

function screencap(name) {
  const remote = '/sdcard/qa-shot.png';
  adb(['shell', 'screencap', '-p', remote], { timeout: 15000 });
  const local = path.join(OUT, 'shots', `${name}.png`);
  adb(['pull', remote, local], { timeout: 15000 });
  return path.relative(__dirname, local).replace(/\\/g, '/');
}

function parseNodes(xml) {
  const nodes = [];
  const re = /<node[^>]*>/g;
  let m;
  while ((m = re.exec(xml))) {
    const tag = m[0];
    const attr = (k) => {
      const a = tag.match(new RegExp(k + '="([^"]*)"'));
      return a ? a[1].replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&quot;/g, '"') : '';
    };
    const bounds = attr('bounds');
    const bm = bounds.match(/\[(\d+),(\d+)\]\[(\d+),(\d+)\]/);
    nodes.push({
      text: attr('text'),
      desc: attr('content-desc'),
      id: attr('resource-id'),
      clickable: attr('clickable') === 'true',
      bounds,
      cx: bm ? Math.floor((+bm[1] + +bm[3]) / 2) : 0,
      cy: bm ? Math.floor((+bm[2] + +bm[4]) / 2) : 0,
    });
  }
  return nodes;
}

function findNode(nodes, pred) {
  return nodes.find(pred) || null;
}

function tap(n) {
  if (!n) return false;
  adb(['shell', 'input', 'tap', String(n.cx), String(n.cy)]);
  return true;
}

function tapText(nodes, re) {
  const n = findNode(nodes, (x) => re.test(x.text) || re.test(x.desc));
  return tap(n) ? n : null;
}

const results = [];
function record(r) {
  results.push(r);
  console.log(`[${r.status}] ${r.id} — ${(r.note || '').replace(/\s+/g, ' ').slice(0, 180)}`);
  fs.appendFileSync(path.join(OUT, 'LIVE.log'), `[${r.status}] ${r.id} — ${r.note}\n`);
}

(async () => {
  fs.writeFileSync(
    path.join(OUT, 'FINGERPRINT.md'),
    [
      '# Fingerprint APK MuMu',
      '',
      `- Device: \`${DEV}\``,
      `- Package: \`${PKG}\``,
      `- Stamp: ${STAMP}`,
      `- ADB: \`${ADB}\``,
      '',
    ].join('\n')
  );

  // device + package
  const devs = execFileSync(ADB, ['devices'], { encoding: 'utf8' });
  if (!devs.includes(DEV)) {
    record({ id: 'ENV_APK', status: 'FAIL', note: 'Không thấy emulator-5554: ' + devs });
    process.exit(2);
  }
  const pkg = adb(['shell', 'pm', 'path', PKG]);
  if (!pkg.stdout.includes(PKG)) {
    record({ id: 'ENV_APK', status: 'FAIL', note: 'APK chưa cài' });
    process.exit(2);
  }

  // bring app foreground
  adb(['shell', 'monkey', '-p', PKG, '-c', 'android.intent.category.LAUNCHER', '1'], { timeout: 20000 });
  // wait
  spawnSync(process.execPath, ['-e', 'setTimeout(()=>{},2000)'], { timeout: 5000 });
  await new Promise((r) => setTimeout(r, 2500));

  let xml = dumpUi('00-home');
  let nodes = parseNodes(xml);
  const homeShot = screencap('00-home');
  const bodyText = nodes.map((n) => n.text).filter(Boolean).join(' | ');

  record({
    id: 'ENV_APK',
    status: /QA_|Công bố|Đang diễn ra|Phiên|Trang chủ|Thông báo/i.test(bodyText) || nodes.length > 5 ? 'PASS' : 'FAIL',
    note: `App foreground · nodes=${nodes.length} · textSample=${bodyText.slice(0, 120)}`,
    evidence: [homeShot],
  });

  // ── REG_014_1 counter vs badge ──
  const counterNode = findNode(nodes, (n) => /Đang diễn ra/i.test(n.text) || /Đang diễn ra/i.test(n.desc));
  const counterNum = (() => {
    const t = bodyText.match(/Đang diễn ra\s*:?\s*(\d+)/i);
    return t ? parseInt(t[1], 10) : null;
  })();
  const cardsDang = nodes.filter((n) => /^Đang diễn ra$/i.test(n.text.trim()) || (n.text.includes('Đang diễn ra') && n.text.length < 40));
  // badge on cards often separate TextView
  const badgeCongBo = nodes.filter((n) => /^Công bố$/i.test((n.text || '').trim())).length;
  const badgeDang = nodes.filter((n) => /^Đang diễn ra$/i.test((n.text || '').trim())).length;
  const ev014 = screencap('014-counter');
  fs.writeFileSync(path.join(OUT, '014-parse.json'), JSON.stringify({ counterNum, badgeCongBo, badgeDang, counterNode }, null, 2));

  let status014 = 'PASS';
  let note014 = `counterNum=${counterNum}; badge card Đang diễn ra≈${badgeDang}; badge Công bố≈${badgeCongBo}`;
  if (counterNum != null && badgeDang != null) {
    if (counterNum !== badgeDang) {
      // known issue from 09-04: counter 1 while cards Công bố
      status014 = 'FAIL';
      note014 += ' — lệch counter vs số badge Đang diễn ra (tái hiện quan sát apk-mumu-2026-09-04)';
    }
  } else if (counterNum != null && counterNum > 0 && badgeDang === 0 && badgeCongBo > 0) {
    status014 = 'FAIL';
    note014 += ' — counter > 0 nhưng không thấy badge Đang diễn ra trên card (chỉ Công bố)';
  } else if (counterNum == null) {
    status014 = 'BLOCKED';
    note014 += ' — không đọc được số counter trên dump UI';
  }
  record({ id: 'HKG_REG_014_1', status: status014, note: note014, evidence: [homeShot, ev014] });

  // ── REG_135_1 Tham gia khi Công bố ──
  // mở card QA_QC2 hoặc card Công bố
  let opened = tapText(nodes, /QA_QC2|QA_Qc/);
  if (!opened) {
    // tap a Công bố badge's parent area — tap first meeting-like row
    const meet = findNode(nodes, (n) => /QA-AUTOTEST|Họp|Phiên|Sync daily/i.test(n.text) && n.text.length > 8);
    opened = tap(meet);
  }
  await new Promise((r) => setTimeout(r, 2000));
  xml = dumpUi('01-after-card');
  nodes = parseNodes(xml);
  screencap('01-after-card');

  // Chi tiết / Tham gia
  let tappedDetail = tapText(nodes, /^\s*Chi tiết\s*$/i);
  if (!tappedDetail) tapText(nodes, /Chi tiết/i);
  await new Promise((r) => setTimeout(r, 1500));
  xml = dumpUi('02-detail');
  nodes = parseNodes(xml);
  const evDet = screencap('02-detail');
  const detailText = nodes.map((n) => n.text).filter(Boolean).join(' | ');
  const badgeOnDetail = /Công bố|Đang diễn ra|Chờ duyệt/i.exec(detailText);

  let joinBtn = findNode(nodes, (n) => /Tham gia phiên họp/i.test(n.text) || /Tham gia phiên họp/i.test(n.desc));
  if (!joinBtn) joinBtn = findNode(nodes, (n) => /^\s*Tham gia\s*$/i.test(n.text.trim()));
  const evJoin = screencap('03-before-join');
  if (!joinBtn) {
    record({
      id: 'HKG_REG_135_1',
      status: 'BLOCKED',
      note: `Không thấy nút Tham gia phiên họp. badge≈${badgeOnDetail && badgeOnDetail[0]}; detailSample=${detailText.slice(0, 160)}`,
      evidence: [evDet, evJoin],
    });
  } else {
    tap(joinBtn);
    await new Promise((r) => setTimeout(r, 3000));
    xml = dumpUi('04-after-join');
    nodes = parseNodes(xml);
    const afterJoin = screencap('04-after-join');
    const t = nodes.map((n) => n.text).filter(Boolean).join(' | ');
    const inRoom = /Điểm danh|Diễn biến|Phát biểu|Kết thúc phiên|Bắt đầu phiên|Trong phiên/i.test(t);
    const stillDetail = /Tham gia phiên họp/i.test(t) && !inRoom;
    const toastBlock = /chưa bắt đầu|không thể|thất bại/i.test(t);
    let st = 'FAIL';
    let note = '';
    if (inRoom) {
      st = 'PASS';
      note = 'Vào được màn trong phiên / room từ badge Công bố (hoặc trạng thái đã đổi)';
    } else if (toastBlock) {
      st = 'PASS';
      note = 'Chặn rõ ràng khi chưa Đang diễn ra — nhánh (b) OK';
    } else if (stillDetail) {
      st = 'FAIL';
      note =
        'Bấm Tham gia phiên họp không vào room, không thông báo rõ — tái hiện apk-mumu-2026-09-04 (Potential Failure)';
    } else {
      st = 'PASS';
      note = `UI đổi sau tap (không còn nút Tham gia). Sample=${t.slice(0, 160)}`;
    }
    record({
      id: 'HKG_REG_135_1',
      status: st,
      note: `badgeDetail=${badgeOnDetail && badgeOnDetail[0]}; ${note}`,
      evidence: [evDet, evJoin, afterJoin],
    });
  }

  // ── REG_048 / 076 presence (optional light) ──
  // back to home
  adb(['shell', 'input', 'keyevent', '4']);
  await new Promise((r) => setTimeout(r, 1000));
  adb(['shell', 'input', 'keyevent', '4']);
  await new Promise((r) => setTimeout(r, 1000));
  xml = dumpUi('05-home2');
  nodes = parseNodes(xml);
  const navThuVien = tapText(nodes, /Thư viện/i);
  await new Promise((r) => setTimeout(r, 1500));
  xml = dumpUi('06-thuvien');
  nodes = parseNodes(xml);
  const evLib = screencap('06-thuvien');
  const libOk = /Thư viện|Cá nhân|Dùng chung|Không có tài liệu|tài liệu/i.test(
    nodes.map((n) => n.text).join(' ')
  );
  record({
    id: 'HKG_REG_048',
    status: libOk ? 'PASS' : 'BLOCKED',
    note: libOk
      ? 'APK: mở được khu vực tài liệu/thư viện (presence — delta tab TL)'
      : 'Không xác nhận được màn tài liệu trên APK',
    evidence: [evLib],
  });

  adb(['shell', 'input', 'keyevent', '4']);
  await new Promise((r) => setTimeout(r, 800));
  xml = dumpUi('07-for-mancho');
  nodes = parseNodes(xml);
  tapText(nodes, /QA_QC2|QA_Qc/);
  await new Promise((r) => setTimeout(r, 1500));
  xml = dumpUi('08-modal');
  nodes = parseNodes(xml);
  const manCho = /Xác nhận|Báo vắng|Ủy quyền|Chi tiết|Tham gia/i.test(nodes.map((n) => n.text).join(' '));
  const ev76 = screencap('08-mancho');
  record({
    id: 'HKG_REG_076',
    status: manCho ? 'PASS' : 'BLOCKED',
    note: manCho
      ? 'APK: màn chi tiết/chờ có thao tác Xác nhận/Báo vắng/Ủy quyền (presence)'
      : 'Không thấy control màn chờ trên APK',
    evidence: [ev76],
  });

  // 128 / 180 need Đang diễn ra room — likely BLOCKED L-02
  record({
    id: 'HKG_REG_128',
    status: 'BLOCKED',
    note: 'Wizard phát biểu cần vào phòng Đang diễn ra — L-02 / Tham gia từ Công bố thường không vào room',
  });
  record({
    id: 'HKG_REG_180',
    status: 'BLOCKED',
    note: 'Phiếu nhiều câu mobile wizard — cần vào phiên + phiếu Đang BQ; chưa seed trên APK lượt này',
  });

  const counts = {};
  for (const r of results) counts[r.status] = (counts[r.status] || 0) + 1;
  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify({ counts, results }, null, 2));
  fs.writeFileSync(
    path.join(OUT, 'RESULT.md'),
    [
      `# APK MuMu gaps — ${STAMP}`,
      '',
      `Device \`${DEV}\` · \`${PKG}\``,
      '',
      `PASS ${counts.PASS || 0} · FAIL ${counts.FAIL || 0} · BLOCKED ${counts.BLOCKED || 0}`,
      '',
      ...results.map((r) => `- **${r.id}** ${r.status} — ${(r.note || '').replace(/\n/g, ' ')}`),
      '',
    ].join('\n')
  );
  console.log(JSON.stringify({ out: OUT, counts }, null, 2));
})().catch((e) => {
  console.error(e);
  fs.writeFileSync(path.join(OUT, 'FATAL.txt'), String(e.stack || e));
  process.exit(1);
});
