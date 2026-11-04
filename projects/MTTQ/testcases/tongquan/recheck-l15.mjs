/**
 * Recheck L-15 (#8098) — TQ-01.1 / TQ-01.5 / TQ-01.6.
 * Lượt gốc 2026-08-13: thẻ/biểu đồ = Processing∪Following, bảng = Processing.
 * Chứng nhân TQ-01.4 (lần trước PASS). Case gốc đo 3 lần, mỗi lần đăng nhập lại.
 * Không dùng admin làm đại diện (B1).
 *
 *   node --use-system-ca recheck-l15.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../../..');
for (const line of fs.readFileSync(path.join(repo, '.env'), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
  if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
}
const { Client, BASE, decodeEntities, isDenied } = require(path.join(repo, 'projects/MTTQ/automation/lib/client.js'));
const {
  moTongQuan, tongBang, demTheoTrangThai, apiHoSo, GIUA_LUONG,
} = require(path.join(repo, 'projects/MTTQ/automation/qa/engine/lib/tong-quan.js'));

const stamp = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 16).replace(/\D/g, '');
const OUT = path.join(repo, `projects/MTTQ/results/tongquan/${stamp.slice(0, 12)}-recheck-l15`);
const USERS = [
  'QA-AT-mttq-xa-a',   // BUG-LIST
  'QA-AT-mttq-tinh',   // fail gốc
  'QA-AT-hdnd-tinh',   // fail gốc
  'QA-AT-ubnd-tinh',   // fail gốc
];
const WITNESS_USERS = [...USERS, 'admin']; // TQ-01.4 quét cả admin

const cut = (s, n = 220) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, n);
const log = (m) => console.log(`[${new Date().toISOString().slice(11, 19)}] ${m}`);
const chupKPI = (d) => JSON.stringify(d && d.stat);

async function loginAs(user) {
  const c = new Client(user);
  const pass = user === 'admin' ? process.env.MTTQ_ADMIN_PASS : process.env.MTTQ_QA_PASS;
  const r = await c.login(user === 'admin' ? (process.env.MTTQ_ADMIN_USER || 'admin').trim() : user, pass);
  if (!r.ok) return null;
  if (user !== 'admin') {
    const who = (await c.json('GET', '/api/abp/application-configuration')).data?.currentUser?.userName || '';
    if (who.toLowerCase() !== user.toLowerCase()) return null;
  }
  return c;
}

async function doWitness(c, user) {
  const d = await moTongQuan(c);
  if (!d) return { user, status: 'Blocked', why: 'không mở được Tổng quan' };
  const tong = await tongBang(c);
  const pr = await apiHoSo(c, { accessMode: 'Processing' });
  const fo = await apiHoSo(c, { accessMode: 'Following' });
  if (tong == null || !pr || !fo) return { user, status: 'Blocked', why: 'không đọc API/bảng', tong, pr, fo };
  const lai = await moTongQuan(c);
  if (chupKPI(lai) !== chupKPI(d)) return { user, status: 'Blocked', why: 'KPI trôi giữa lúc đo' };
  const tran = pr.totalCount + fo.totalCount;
  const loi = [];
  if (tong !== pr.totalCount) loi.push(`bảng=${tong} ≠ Processing=${pr.totalCount}`);
  for (const [nhan, v] of Object.entries(d.stat || {})) {
    if (v != null && v > tran) loi.push(`thẻ «${nhan}»=${v} vượt P+F=${tran}`);
  }
  return {
    user, status: loi.length ? 'Failed' : 'Passed',
    bang: tong, processing: pr.totalCount, following: fo.totalCount, pf: tran, kpi: d.stat,
    why: loi.length ? loi.join('; ') : 'bảng=Processing; không thẻ vượt P+F',
  };
}

async function do011(c, user) {
  const d = await moTongQuan(c);
  if (!d) return { user, status: 'Blocked', why: 'không mở Tổng quan' };
  const tong = await tongBang(c);
  const theo = await demTheoTrangThai(c);
  const lai = await moTongQuan(c);
  if (chupKPI(lai) !== chupKPI(d)) return { user, status: 'Blocked', why: 'KPI trôi' };
  const cho = d.stat['Chờ xử lý'];
  const dang = d.stat['Đang xử lý'];
  const quaHan = d.stat['Quá hạn'];
  const giua = GIUA_LUONG.reduce((s, k) => s + (theo[k] || 0), 0);
  const loi = [];
  if (cho !== theo.NEW) loi.push(`Chờ=${cho} ≠ NEW=${theo.NEW}`);
  if (dang !== giua) loi.push(`Đang=${dang} ≠ giữa luồng=${giua}`);
  if (cho + dang > tong) loi.push(`Chờ+Đang=${cho + dang} vượt bảng=${tong}`);
  return {
    user, status: loi.length ? 'Failed' : 'Passed',
    cho, dang, quaHan, bang: tong, new: theo.NEW, giua, why: loi.length ? loi.join('; ') : `khớp; bảng=${tong}`,
  };
}

async function do015(c, user) {
  const d = await moTongQuan(c);
  if (!d?.linhVuc?.length) return { user, status: 'Blocked', why: 'không có biểu đồ lĩnh vực' };
  const r = await c.get('/admin/Home');
  const html = await r.text();
  const opt = new Map([...html.matchAll(/<option value="([0-9a-f-]{36})">([^<]+)<\/option>/g)]
    .map((m) => [decodeEntities(m[2]).trim(), m[1]]));
  const sai = [];
  let so = 0;
  for (const lv of d.linhVuc) {
    const id = opt.get(lv.ten);
    if (!id) continue;
    const n = await tongBang(c, 'CategoryId=' + id);
    if (n == null) continue;
    so += 1;
    if (n !== lv.tong) sai.push(`«${lv.ten.slice(0, 24)}» BD=${lv.tong} bảng=${n}`);
  }
  if (!so) return { user, status: 'Blocked', why: 'không map được lĩnh vực nào' };
  return { user, status: sai.length ? 'Failed' : 'Passed', soSanh: so, why: sai.length ? sai.slice(0, 3).join('; ') : `${so} cột khớp` };
}

async function do016(c, user) {
  const d = await moTongQuan(c);
  const tong = await tongBang(c);
  if (!d || tong == null) return { user, status: 'Blocked', why: 'không đọc biểu đồ/bảng' };
  const sum = (d.thang || []).reduce((s, col) => s + (col.tong || 0), 0);
  return {
    user, status: sum === tong ? 'Passed' : 'Failed',
    sumThang: sum, bang: tong, why: `SUM tháng=${sum} bảng=${tong}`,
  };
}

/** Chẩn đoán gốc L-15: bảng?=Processing · SUM tháng?=P+F · Quá hạn ?= overdue(P+F) */
async function chanDoan(c, user) {
  const d = await moTongQuan(c);
  const bang = await tongBang(c);
  const pr = await apiHoSo(c, { accessMode: 'Processing' });
  const fo = await apiHoSo(c, { accessMode: 'Following' });
  const overduePF = await apiHoSo(c, { accessMode: 'Processing', overdueOnly: 'true' });
  // Overdue trên P+F: API chỉ một accessMode — lấy Processing overdue + Following overdue
  const overdueP = await apiHoSo(c, { accessMode: 'Processing', overdueOnly: 'true' });
  const overdueF = await apiHoSo(c, { accessMode: 'Following', overdueOnly: 'true' });
  const sumThang = (d?.thang || []).reduce((s, col) => s + (col.tong || 0), 0);
  const pf = (pr?.totalCount ?? 0) + (fo?.totalCount ?? 0);
  const overdueSum = (overdueP?.totalCount ?? 0) + (overdueF?.totalCount ?? 0);
  return {
    user,
    kpi: d?.stat || null,
    bang,
    processing: pr?.totalCount ?? null,
    following: fo?.totalCount ?? null,
    pf,
    sumThang,
    quaHanThe: d?.stat?.['Quá hạn'] ?? null,
    overdueP: overdueP?.totalCount ?? null,
    overdueF: overdueF?.totalCount ?? null,
    overdueSum,
    bangEqProc: bang === pr?.totalCount,
    sumEqPF: sumThang === pf,
    quaHanEqOverduePF: d?.stat?.['Quá hạn'] === overdueSum,
    // Triệu chứng BUG-LIST: thẻ Quá hạn vs số dòng bảng (không lọc)
    lechQuaHanVsBang: (d?.stat?.['Quá hạn'] ?? 0) !== (bang ?? -1),
  };
}

const t0 = new Date().toISOString();
const sha = execSync('git rev-parse --short HEAD', { cwd: repo }).toString().trim();
fs.mkdirSync(OUT, { recursive: true });
const selfTest = [];
const runs = [];
let witness = null;
let dungSom = null;

try {
  if (!BASE.includes('ubmattran-caobang.ddns.net')) throw new Error(`Sai hệ: ${BASE}`);
  log(`BASE ${BASE} · commit ${sha} · recheck L-15`);

  const sessions = {};
  for (const u of WITNESS_USERS) {
    const c = await loginAs(u);
    if (!c) { log(`login lỗi ${u}`); continue; }
    sessions[u] = c;
  }
  const thieu = USERS.filter((u) => !sessions[u]);
  selfTest.push({ ten: 'phiên nghiệp vụ', ok: !thieu.length, giaTri: thieu.length ? `thiếu ${thieu.join(',')}` : `${USERS.length} OK` });
  if (thieu.length) throw new Error(`Self-test hỏng — thiếu phiên: ${thieu.join(', ')}`);

  // E-01: anon không đọc KPI
  const anon = new Client('anon');
  const anonHome = await anon.get('/admin/Home');
  const anonDenied = isDenied(anonHome) || /Login/i.test(anonHome.finalUrl || '');
  selfTest.push({ ten: 'chưa đăng nhập không vào Tổng quan', ok: anonDenied, giaTri: `HTTP ${anonHome.status}` });
  if (selfTest.some((t) => !t.ok)) throw new Error('Self-test hỏng');

  // Chẩn đoán một lần (tham chiếu)
  const diag0 = [];
  for (const u of USERS) diag0.push(await chanDoan(sessions[u], u));
  if (sessions.admin) diag0.push(await chanDoan(sessions.admin, 'admin'));
  for (const d of diag0) {
    log(`chẩn đoán ${d.user}: bảng=${d.bang} P=${d.processing} F=${d.following} P+F=${d.pf} SUM_tháng=${d.sumThang} Quá hạn=${d.quaHanThe} overdueP+F=${d.overdueSum} · bang=P?${d.bangEqProc} SUM=P+F?${d.sumEqPF} QH=overdue?${d.quaHanEqOverduePF} lechQH-bảng?${d.lechQuaHanVsBang}`);
  }

  // Chứng nhân TQ-01.4
  witness = [];
  for (const u of WITNESS_USERS) {
    if (!sessions[u]) continue;
    const w = await doWitness(sessions[u], u);
    witness.push(w);
    log(`chứng nhân TQ-01.4 ${u} ${w.status} — ${w.why}`);
  }
  const witFail = witness.filter((w) => w.status === 'Failed');
  const witPass = witness.filter((w) => w.status === 'Passed');
  if (!witPass.length) {
    dungSom = 'BLOCKED: chứng nhân TQ-01.4 không còn PASS ở tài khoản nào — môi trường đổi';
    throw new Error(dungSom);
  }
  if (witFail.length) log(`⚠ chứng nhân có ${witFail.length} Failed (vẫn có ${witPass.length} Passed — tiếp tục đo case gốc)`);

  // 3 lần case gốc
  for (let lan = 1; lan <= 3; lan++) {
    const row = { lan, TQ011: [], TQ015: [], TQ016: [], diag: [] };
    for (const u of USERS) {
      const c = await loginAs(u);
      if (!c) throw new Error(`Lần ${lan}: login ${u} thất bại`);
      const a = await do011(c, u);
      const b = await do015(c, u);
      const d = await do016(c, u);
      const g = await chanDoan(c, u);
      row.TQ011.push(a);
      row.TQ015.push(b);
      row.TQ016.push(d);
      row.diag.push(g);
      log(`lần ${lan} ${u} TQ-01.1 ${a.status} | TQ-01.5 ${b.status} | TQ-01.6 ${d.status} — ${cut(a.why + ' · ' + d.why)}`);
    }
    row.cham = {
      'TQ-01.1': row.TQ011.every((x) => x.status === 'Passed') ? 'Passed' : (row.TQ011.some((x) => x.status === 'Failed') ? 'Failed' : 'Blocked'),
      'TQ-01.5': row.TQ015.every((x) => x.status === 'Passed') ? 'Passed' : (row.TQ015.some((x) => x.status === 'Failed') ? 'Failed' : 'Blocked'),
      'TQ-01.6': row.TQ016.every((x) => x.status === 'Passed') ? 'Passed' : (row.TQ016.some((x) => x.status === 'Failed') ? 'Failed' : 'Blocked'),
    };
    // L-15 gốc = còn lệch phạm vi nếu bất kỳ tài khoản: SUM tháng ≠ bảng trong khi F>0, hoặc Quá hạn ≠ dòng bảng khi F>0
    const lechPhamVi = row.diag.filter((g) => g.following > 0 && (!g.sumEqPF === false) && g.sumThang !== g.bang);
    // clearer: gốc L-15 = SUM tháng = P+F và bảng = P và F>0 ⇒ SUM ≠ bảng
    row.lechGocL15 = row.diag.filter((g) => g.following > 0 && g.bangEqProc && g.sumEqPF && g.sumThang !== g.bang);
    row.cham.L15_pham_vi = row.lechGocL15.length ? 'Failed' : 'Passed';
    log(`lần ${lan} chấm gộp TQ-01.1=${row.cham['TQ-01.1']} · 01.5=${row.cham['TQ-01.5']} · 01.6=${row.cham['TQ-01.6']} · L15_phạm_vi=${row.cham.L15_pham_vi} (lệch ${row.lechGocL15.map((x) => x.user).join(',') || 'không'})`);
    runs.push(row);
  }

  const kq = {
    at: t0, den: new Date().toISOString(), base: BASE, sha, bug: 'L-15', ado: 8098,
    cases: ['TQ-01.1', 'TQ-01.5', 'TQ-01.6'], witnessCase: 'TQ-01.4',
    goc: 'reports/tongquan/LESSONS.md · automation/qa/engine/cases-tq.js · 2026-08-13',
    selfTest, witness, diag0, runs, invalidated: null,
  };
  fs.writeFileSync(path.join(OUT, 'ket-qua.json'), JSON.stringify(kq, null, 1));

  const ketLuan = (() => {
    const c11 = runs.map((r) => r.cham['TQ-01.1']);
    const c15 = runs.map((r) => r.cham['TQ-01.5']);
    const c16 = runs.map((r) => r.cham['TQ-01.6']);
    const cl = runs.map((r) => r.cham.L15_pham_vi);
    const allPass = (a) => a.every((x) => x === 'Passed');
    const anyFail = (a) => a.some((x) => x === 'Failed');
    if (anyFail(cl) || anyFail(c11) || anyFail(c15) || anyFail(c16)) return 'REOPEN';
    if (allPass(cl) && allPass(c11) && allPass(c15) && allPass(c16)) return 'VERIFIED';
    return 'BLOCKED';
  })();

  const md = [
    `# Recheck L-15 — ${ketLuan}`,
    '',
    '## Dấu vân tay',
    `| URL | \`${BASE}\` |`,
    `| Commit | \`${sha}\` |`,
    `| Case gốc | TQ-01.1 · TQ-01.5 · TQ-01.6 |`,
    `| Chứng nhân | TQ-01.4 |`,
    `| Tài khoản | ${USERS.join(', ')} |`,
    '',
    '## Chứng nhân TQ-01.4',
    ...witness.map((w) => `- ${w.user}: **${w.status}** — ${w.why}`),
    '',
    '## Chẩn đoán phạm vi (P vs P+F)',
    '| Tài khoản | bảng | P | F | P+F | SUM tháng | Quá hạn | overdue P+F |',
    '|---|---|---|---|---|---|---|---|',
    ...diag0.map((d) => `| ${d.user} | ${d.bang} | ${d.processing} | ${d.following} | ${d.pf} | ${d.sumThang} | ${d.quaHanThe} | ${d.overdueSum} |`),
    '',
    '## 3 lần case gốc',
    '| Lần | TQ-01.1 | TQ-01.5 | TQ-01.6 | L-15 phạm vi |',
    '|---|---|---|---|---|',
    ...runs.map((r) => `| ${r.lan} | ${r.cham['TQ-01.1']} | ${r.cham['TQ-01.5']} | ${r.cham['TQ-01.6']} | ${r.cham.L15_pham_vi} |`),
    '',
    `**Kết luận: ${ketLuan}**`,
  ];
  fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), md.join('\n'));
  log(`KẾT LUẬN ${ketLuan} · ${path.relative(repo, OUT)}`);
} catch (e) {
  log(`DỪNG: ${e.message}`);
  fs.writeFileSync(path.join(OUT, 'ket-qua.json'), JSON.stringify({
    at: t0, den: new Date().toISOString(), base: BASE, sha, invalidated: e.message, dungSom, selfTest, witness, runs,
  }, null, 1));
}
