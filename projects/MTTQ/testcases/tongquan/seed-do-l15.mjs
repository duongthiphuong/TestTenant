/**
 * Tạo data QA-AUTOTEST mới rồi đo L-15 — chắc chắn còn/hết lệch thẻ·biểu đồ ↔ bảng.
 *
 * Kịch bản:
 *   1) Đọc baseline Tổng quan (mttq-tinh, hdnd-tinh)
 *   2) Tạo 3 HS cấp tỉnh (ngày hôm nay) bằng MTTQ tỉnh
 *   3) Giữ 1 HS ở bước đầu (Processing của đơn vị đang giữ)
 *   4) Chuyển 2 HS tới HĐND tỉnh → MTTQ có Following, HĐND có Processing mới
 *   5) Đo lại: TQ-01.1 · SUM tháng vs bảng · Quá hạn vs bảng · P vs P+F
 *   6) Soft-delete toàn bộ HS vừa tạo + đọc lại
 *
 *   node --use-system-ca seed-do-l15.mjs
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
const { Client, BASE, extractToken, parseForm, isDenied } = require(path.join(repo, 'projects/MTTQ/automation/lib/client.js'));
const { plain } = require(path.join(repo, 'projects/MTTQ/automation/phanquyen/lib/dom.js'));
const {
  moTongQuan, tongBang, demTheoTrangThai, apiHoSo, GIUA_LUONG,
} = require(path.join(repo, 'projects/MTTQ/automation/qa/engine/lib/tong-quan.js'));

const MARK = 'QA-AUTOTEST';
const stamp = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 16).replace(/\D/g, '');
const OUT = path.join(repo, `projects/MTTQ/results/tongquan/${stamp.slice(0, 12)}-seed-l15`);
const UNIT = {
  MTTQ_TINH: /MTTQ Việt Nam tỉnh/i,
  BAN_TINH: /Ban dân chủ MTTQ tỉnh/i,
  HDND_TINH: /HĐND tỉnh/i,
  UBND_TINH: /UBND tỉnh/i,
};
const USERS = {
  MTTQ_TINH: 'QA-AT-mttq-tinh',
  HDND_TINH: 'QA-AT-hdnd-tinh',
  UBND_TINH: 'QA-AT-ubnd-tinh',
  MTTQ_XA: 'QA-AT-mttq-xa-a',
};

const cut = (s, n = 220) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, n);
const log = (m) => console.log(`[${new Date().toISOString().slice(11, 19)}] ${m}`);
const S = {};
const made = [];
let admin;

function trangTuChoi(text) {
  return /AccessDenied|cv-login-html/.test(text || '') || plain(text || '').includes('Từ chối truy cập');
}
async function api(c, method, url, body) {
  const r = await c.json(method, url, body);
  if (r.data == null && trangTuChoi(r.text)) return { status: r.status, ok: false, data: null, msg: 'Từ chối truy cập' };
  const msg = r.data?.error?.message || r.data?.error?.code || '';
  return { status: r.status, ok: r.status >= 200 && r.status < 300, data: r.data, msg: cut(msg, 160) };
}
async function loginAs(user) {
  const c = new Client(user);
  if (!(await c.login(user, process.env.MTTQ_QA_PASS)).ok) return null;
  const who = (await api(c, 'GET', '/api/abp/application-configuration')).data?.currentUser?.userName || '';
  if (who.toLowerCase() !== user.toLowerCase()) return null;
  return c;
}
async function st(id) {
  const r = await api(admin, 'GET', `/api/app/petition/${id}`);
  const d = r.data || {};
  return {
    http: r.status, pv: d.positionVersion, step: d.currentStepCode,
    holder: d.assignedOrganizationUnitName || null, code: d.petitionId,
    deleted: d.isDeleted === true, receivedAt: d.receivedAt || d.creationTime,
  };
}
function forward(actions) {
  return (actions || []).find((a) => !/BACK|TRANSFER_PRIMARY|CANCEL|RETURN/.test(a.code) && !/Xử lý ngay|Trả kết quả|Quay lại/i.test(a.label || ''));
}
async function chuyen(c, id, code) {
  const s = await st(id);
  let primaryOrganizationUnitId;
  const pv = await api(c, 'GET', `/api/app/petition-workflow/preview-primary-for-transition/${id}?actionCode=${encodeURIComponent(code)}`);
  if (pv.ok && pv.data) {
    const cand = pv.data.candidates || [];
    const pick = cand.find((x) => x.organizationUnitId === pv.data.defaultOrganizationUnitId) || cand[0];
    if (pv.data.requiresSelection) primaryOrganizationUnitId = pick?.organizationUnitId;
  }
  return api(c, 'POST', `/api/app/petition-workflow/execute-transition/${id}`, {
    actionCode: code, note: `${MARK} seed L-15`, expectedPositionVersion: s.pv, primaryOrganizationUnitId,
  });
}
async function dua(id, dich) {
  for (let i = 0; i < 8; i++) {
    const s = await st(id);
    if (dich.test(s.holder || '')) return { ok: true, s };
    const who = Object.keys(UNIT).find((k) => UNIT[k].test(s.holder || ''));
    const c = S[who];
    if (!c) return { ok: false, why: `không có phiên «${s.holder}»` };
    const v = await api(c, 'GET', `/api/app/petition/${id}`);
    const f = forward(v.data?.availableActions || []);
    if (!f) return { ok: false, why: `«${s.holder}» không có bước tiến actions=${(v.data?.availableActions || []).map((a) => a.code).join(',')}` };
    const r = await chuyen(c, id, f.code);
    const s2 = await st(id);
    if (s2.holder === s.holder && s2.step === s.step) return { ok: false, why: `chuyển ${f.code} không đổi (${r.status} ${r.msg})` };
  }
  return { ok: false, why: 'quá 8 bước' };
}
async function tao(c, tag) {
  const page = await c.get('/admin/Petitions/CreateManual');
  if (isDenied(page)) return { why: `form bị chặn HTTP ${page.status}` };
  const html = await page.text();
  const f = parseForm(html);
  const p = {};
  for (const [n, x] of Object.entries(f)) {
    if (['submit', 'button', 'file'].includes(x.type)) continue;
    p[n] = x.value ?? '';
    if (x.type === 'select' && !p[n]) {
      const o = (x.options || []).find((o) => o.value && !/^(tất cả|--|—|chọn)/i.test(String(o.text || '').trim()));
      if (o) p[n] = o.value;
    }
  }
  const t = Date.now();
  const set = (n, v) => { if (n in p) p[n] = v; };
  set('Input.SenderFullName', `${MARK} L15 Seed`);
  set('Input.SenderPhone', '0900111222');
  set('Input.SenderEmail', `qa-l15-${t}@example.com`);
  set('Input.SenderAddress', `${MARK} dia chi L15`);
  set('Input.Content', `${MARK} L15 seed ${tag} ${t} — đo Tổng quan KPI/biểu đồ/bảng`);
  set('Input.Proposal', `${MARK} L15 proposal ${t}`);
  set('Input.SourceNote', `${MARK} seed-l15-${tag}`);
  const lv = f['Input.HandlingLevel'];
  if (lv?.options) {
    const o = lv.options.find((x) => String(x.value).toUpperCase() === 'TINH' || /tỉnh/i.test(String(x.text || '')));
    if (o) p['Input.HandlingLevel'] = o.value;
  }
  p.__RequestVerificationToken = extractToken(html);
  const res = await c.postMultipart('/admin/Petitions/CreateManual', p, { Referer: `${BASE}/admin/Petitions/CreateManual` });
  const body = await res.text();
  const id = ((res.finalUrl || '').match(/\/Petitions\/(?:Detail|Workspace)\/([a-f0-9-]{36})/i) || [])[1];
  if (!id) return { why: cut(plain(body), 180) || `HTTP ${res.status}` };
  const s = await st(id);
  const rec = { id, code: s.code, holder: s.holder, step: s.step, tag };
  made.push(rec);
  log(`tạo ${rec.code} [${tag}] — ${s.holder} / ${s.step}`);
  return rec;
}
async function soft(id) {
  return api(admin, 'POST', `/api/app/petition/${id}/soft-delete`, { reason: `${MARK} dọn seed L-15` });
}

async function doSnap(c, user) {
  const d = await moTongQuan(c);
  const bang = await tongBang(c);
  const theo = await demTheoTrangThai(c);
  const pr = await apiHoSo(c, { accessMode: 'Processing' });
  const fo = await apiHoSo(c, { accessMode: 'Following' });
  const cho = d?.stat?.['Chờ xử lý'];
  const dang = d?.stat?.['Đang xử lý'];
  const quaHan = d?.stat?.['Quá hạn'];
  const giua = GIUA_LUONG.reduce((s, k) => s + (theo[k] || 0), 0);
  const sumThang = (d?.thang || []).reduce((s, col) => s + (col.tong || 0), 0);
  const thangHienTai = (d?.thang || []).slice(-1)[0]; // T11 hoặc cuối
  const pf = (pr?.totalCount ?? 0) + (fo?.totalCount ?? 0);
  const loi011 = [];
  if (cho !== theo.NEW) loi011.push(`Chờ=${cho}≠NEW=${theo.NEW}`);
  if (dang !== giua) loi011.push(`Đang=${dang}≠giữa=${giua}`);
  if ((cho ?? 0) + (dang ?? 0) > (bang ?? 0)) loi011.push(`Chờ+Đang vượt bảng`);
  return {
    user,
    kpi: d?.stat || null,
    bang,
    processing: pr?.totalCount ?? null,
    following: fo?.totalCount ?? null,
    pf,
    sumThang,
    thangHienTai,
    bars: d?.thang || [],
    linhVucTop: (d?.linhVuc || []).slice(0, 3),
    cho, dang, quaHan, new: theo.NEW, giua,
    TQ011: loi011.length ? 'Failed' : 'Passed',
    TQ011_why: loi011.length ? loi011.join('; ') : 'khớp',
    // L-15 cũ: có Following và SUM=P+F trong khi bảng=P
    L15_cu_lech: (fo?.totalCount > 0) && bang === pr?.totalCount && sumThang === pf && sumThang !== bang,
    // BUG-LIST: Quá hạn ≠ số dòng bảng (cùng màn, không lọc)
    L15_quaHan_vs_bang: quaHan !== bang && !(quaHan === 0 && bang === 0),
    // TQ-01.6: SUM tháng phải = bảng
    TQ016: sumThang === bang ? 'Passed' : 'Failed',
    TQ016_why: `SUM tháng=${sumThang} bảng=${bang}`,
    // Data mới hôm nay: cột tháng hiện tại phải ≥ số HS seed đang Processing của user (đo sau)
  };
}

const t0 = new Date().toISOString();
const sha = execSync('git rev-parse --short HEAD', { cwd: repo }).toString().trim();
fs.mkdirSync(OUT, { recursive: true });
const don = [];

try {
  if (!BASE.includes('ubmattran-caobang.ddns.net')) throw new Error(`Sai hệ: ${BASE}`);
  log(`BASE ${BASE} · commit ${sha}`);
  admin = new Client('admin');
  if (!(await admin.login((process.env.MTTQ_ADMIN_USER || 'admin').trim(), process.env.MTTQ_ADMIN_PASS)).ok) throw new Error('admin login');
  for (const [k, u] of Object.entries(USERS)) {
    const c = await loginAs(u);
    if (!c) throw new Error(`login ${u}`);
    S[k] = c;
  }
  // Ban tỉnh optional for advance
  const ban = await loginAs('QA-AUTOTEST-ban-tinh');
  if (ban) S.BAN_TINH = ban;

  const truoc = {
    MTTQ: await doSnap(S.MTTQ_TINH, USERS.MTTQ_TINH),
    HDND: await doSnap(S.HDND_TINH, USERS.HDND_TINH),
  };
  log(`TRƯỚC MTTQ bảng=${truoc.MTTQ.bang} P=${truoc.MTTQ.processing} F=${truoc.MTTQ.following} SUM=${truoc.MTTQ.sumThang} QH=${truoc.MTTQ.quaHan} TQ011=${truoc.MTTQ.TQ011} TQ016=${truoc.MTTQ.TQ016}`);
  log(`TRƯỚC HDND bảng=${truoc.HDND.bang} P=${truoc.HDND.processing} F=${truoc.HDND.following} SUM=${truoc.HDND.sumThang} QH=${truoc.HDND.quaHan} TQ011=${truoc.HDND.TQ011} TQ016=${truoc.HDND.TQ016}`);

  // --- Seed ---
  const keep = await tao(S.MTTQ_TINH, 'keep-processing');
  if (!keep.id) throw new Error(`Không tạo HS keep: ${keep.why}`);
  const move1 = await tao(S.MTTQ_TINH, 'move-hdnd-1');
  const move2 = await tao(S.MTTQ_TINH, 'move-hdnd-2');
  if (!move1.id || !move2.id) throw new Error(`Không tạo HS move: ${move1.why || move2.why}`);

  // Sau tạo — holder đang giữ phải thấy +1..+3 trên bảng và cột tháng hiện tại
  S.MTTQ_TINH = await loginAs(USERS.MTTQ_TINH);
  const sauTao = await doSnap(S.MTTQ_TINH, USERS.MTTQ_TINH);
  const deltaBangMttq = (sauTao.bang ?? 0) - (truoc.MTTQ.bang ?? 0);
  const colCuoi = sauTao.thangHienTai;
  log(`SAU TẠO MTTQ bảng=${sauTao.bang} (Δ${deltaBangMttq}) SUM=${sauTao.sumThang} cột cuối ${colCuoi?.ten}=${colCuoi?.tong} TQ016=${sauTao.TQ016}`);

  // Chuyển 2 HS tới HĐND
  const chuyenKq = [];
  for (const rec of [move1, move2]) {
    const r = await dua(rec.id, UNIT.HDND_TINH);
    const s = await st(rec.id);
    chuyenKq.push({ code: rec.code, ok: r.ok, why: r.why, holder: s.holder, step: s.step });
    log(`chuyển ${rec.code} → ${r.ok ? s.holder : r.why}`);
  }

  // Đo lại cả hai vai
  S.MTTQ_TINH = await loginAs(USERS.MTTQ_TINH);
  S.HDND_TINH = await loginAs(USERS.HDND_TINH);
  const sau = {
    MTTQ: await doSnap(S.MTTQ_TINH, USERS.MTTQ_TINH),
    HDND: await doSnap(S.HDND_TINH, USERS.HDND_TINH),
  };
  log(`SAU CHUYỂN MTTQ bảng=${sau.MTTQ.bang} P=${sau.MTTQ.processing} F=${sau.MTTQ.following} SUM=${sau.MTTQ.sumThang} TQ011=${sau.MTTQ.TQ011} TQ016=${sau.MTTQ.TQ016} L15_cu=${sau.MTTQ.L15_cu_lech}`);
  log(`SAU CHUYỂN HDND bảng=${sau.HDND.bang} P=${sau.HDND.processing} F=${sau.HDND.following} SUM=${sau.HDND.sumThang} cột cuối=${sau.HDND.thangHienTai?.ten}:${sau.HDND.thangHienTai?.tong} TQ011=${sau.HDND.TQ011} TQ016=${sau.HDND.TQ016}`);

  // Đếm HS seed còn thấy trên bảng HDND (filter content)
  const filterSeed = await tongBang(S.HDND_TINH, 'Filter=' + encodeURIComponent(MARK + ' L15 seed'));
  log(`HDND lọc «${MARK} L15 seed» → ${filterSeed} dòng`);

  // Kết luận
  const assertions = [];
  // A: HS mới hôm nay — holder HDND sau chuyển phải có bảng tăng; cột tháng hiện tại ≥ số HS mới nếu chart theo ngày tiếp nhận/tạo hôm nay
  const deltaHdnd = (sau.HDND.bang ?? 0) - (truoc.HDND.bang ?? 0);
  const soChuyenOk = chuyenKq.filter((x) => x.ok).length;
  assertions.push({
    id: 'A_HDND_bang_tang',
    ok: soChuyenOk === 0 ? null : deltaHdnd >= soChuyenOk,
    detail: `chuyển OK ${soChuyenOk}; Δ bảng HDND=${deltaHdnd}`,
  });
  assertions.push({
    id: 'B_HDND_TQ011',
    ok: sau.HDND.TQ011 === 'Passed',
    detail: sau.HDND.TQ011_why,
  });
  assertions.push({
    id: 'C_HDND_TQ016_sau_seed',
    ok: sau.HDND.TQ016 === 'Passed',
    detail: sau.HDND.TQ016_why + ` · cột cuối ${sau.HDND.thangHienTai?.ten}=${sau.HDND.thangHienTai?.tong}`,
  });
  assertions.push({
    id: 'D_MTTQ_L15_cu_P_vs_PF',
    ok: !sau.MTTQ.L15_cu_lech,
    detail: sau.MTTQ.L15_cu_lech
      ? `VẪN LỖI CŨ: F=${sau.MTTQ.following} bảng=${sau.MTTQ.bang} SUM=${sau.MTTQ.sumThang}=P+F`
      : `không còn pattern SUM=P+F trong khi bảng=P (F=${sau.MTTQ.following} SUM=${sau.MTTQ.sumThang} bảng=${sau.MTTQ.bang})`,
  });
  assertions.push({
    id: 'E_cot_thang_hien_tai_vs_seed',
    // Sau khi có HS tiếp nhận/tạo hôm nay ở HDND, cột tháng cuối phải ≥ số đã chuyển thành công (nếu chart đếm đúng)
    ok: soChuyenOk === 0 ? null : (sau.HDND.thangHienTai?.tong ?? 0) >= soChuyenOk,
    detail: `cột ${sau.HDND.thangHienTai?.ten}=${sau.HDND.thangHienTai?.tong}; kỳ vọng ≥ ${soChuyenOk} HS seed vừa chuyển`,
  });
  assertions.push({
    id: 'F_quaHan_vs_bang_HDND',
    ok: !sau.HDND.L15_quaHan_vs_bang || sau.HDND.quaHan === 0,
    // Quá hạn có thể < bảng (không phải mọi HS đều quá hạn) — chỉ FAIL kiểu cũ khi Quá hạn > bảng
    detail: `Quá hạn=${sau.HDND.quaHan} bảng=${sau.HDND.bang} (lỗi kiểu cũ chỉ khi Quá hạn > bảng)`,
    failCu: (sau.HDND.quaHan ?? 0) > (sau.HDND.bang ?? 0),
  });

  const conLoiCu = (sau.HDND.quaHan ?? 0) > (sau.HDND.bang ?? 0) || sau.MTTQ.L15_cu_lech;
  const conLoiMoi = sau.HDND.TQ016 === 'Failed' || assertions.find((a) => a.id === 'E_cot_thang_hien_tai_vs_seed')?.ok === false;
  const ketLuan = conLoiCu ? 'REOPEN_LOI_CU' : (conLoiMoi ? 'REOPEN_LOI_MOI' : 'VERIFIED_TREN_DATA_MOI');

  const kq = {
    at: t0, den: new Date().toISOString(), base: BASE, sha, bug: 'L-15',
    truoc, sauTao, sau, chuyenKq, made: made.map((m) => ({ code: m.code, tag: m.tag, id: m.id })),
    filterSeed, assertions, ketLuan, conLoiCu, conLoiMoi,
  };
  fs.writeFileSync(path.join(OUT, 'ket-qua.json'), JSON.stringify(kq, null, 1));

  const md = [
    `# Seed + đo L-15 — **${ketLuan}**`,
    '',
    `| URL | \`${BASE}\` |`,
    `| Commit | \`${sha}\` |`,
    `| HS tạo | ${made.map((m) => m.code).join(', ')} |`,
    '',
    '## Assertions',
    ...assertions.map((a) => `- **${a.id}**: ${a.ok === null ? 'SKIP' : (a.ok ? 'PASS' : 'FAIL')} — ${a.detail}${a.failCu ? ' · failCu=true' : ''}`),
    '',
    '## Số liệu',
    `| | MTTQ trước | MTTQ sau | HDND trước | HDND sau |`,
    `|---|---|---|---|---|`,
    `| bảng | ${truoc.MTTQ.bang} | ${sau.MTTQ.bang} | ${truoc.HDND.bang} | ${sau.HDND.bang} |`,
    `| P / F | ${truoc.MTTQ.processing}/${truoc.MTTQ.following} | ${sau.MTTQ.processing}/${sau.MTTQ.following} | ${truoc.HDND.processing}/${truoc.HDND.following} | ${sau.HDND.processing}/${sau.HDND.following} |`,
    `| SUM tháng | ${truoc.MTTQ.sumThang} | ${sau.MTTQ.sumThang} | ${truoc.HDND.sumThang} | ${sau.HDND.sumThang} |`,
    `| Quá hạn | ${truoc.MTTQ.quaHan} | ${sau.MTTQ.quaHan} | ${truoc.HDND.quaHan} | ${sau.HDND.quaHan} |`,
    `| TQ-01.1 | ${truoc.MTTQ.TQ011} | ${sau.MTTQ.TQ011} | ${truoc.HDND.TQ011} | ${sau.HDND.TQ011} |`,
    `| TQ-01.6 | ${truoc.MTTQ.TQ016} | ${sau.MTTQ.TQ016} | ${truoc.HDND.TQ016} | ${sau.HDND.TQ016} |`,
    '',
    `**Kết luận: ${ketLuan}**`,
    conLoiCu ? '- Còn lỗi kiểu cũ (Quá hạn > bảng hoặc SUM tháng = P+F trong khi bảng = P).' : '- Không còn lỗi kiểu cũ trên data seed.',
    conLoiMoi ? '- Còn lệch biểu đồ tháng (SUM/cột hiện tại) so với bảng sau khi có HS mới hôm nay.' : '- Biểu đồ tháng khớp bảng trên data seed.',
  ];
  fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), md.join('\n'));
  log(`KẾT LUẬN ${ketLuan}`);
} catch (e) {
  log(`DỪNG: ${e.message}`);
  fs.writeFileSync(path.join(OUT, 'ket-qua.json'), JSON.stringify({ at: t0, error: e.message, made }, null, 1));
} finally {
  if (admin) {
    for (const rec of made) {
      const s = await st(rec.id).catch(() => ({ deleted: false }));
      const d = s.deleted ? { status: 'đã xóa' } : await soft(rec.id);
      const sau = await st(rec.id).catch(() => ({ deleted: false }));
      don.push({ code: rec.code, http: d.status, isDeleted: sau.deleted });
    }
    const sot = don.filter((x) => !x.isDeleted).map((x) => x.code);
    log(`dọn ${don.filter((x) => x.isDeleted).length}/${don.length}${sot.length ? ' CLEANUP_FAILED ' + sot.join(', ') : ''}`);
    const f = path.join(OUT, 'ket-qua.json');
    if (fs.existsSync(f)) {
      const kq = JSON.parse(fs.readFileSync(f, 'utf8'));
      kq.don = don;
      fs.writeFileSync(f, JSON.stringify(kq, null, 1));
    }
  }
  log(path.relative(repo, OUT));
}
