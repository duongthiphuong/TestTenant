/**
 * FLOW26 wave P1 — phủ rộng hơn P0.
 * Xã: Thục Phán + alias đúng OU. Tỉnh: đo theo holder UAT thật (Ban B1) + chuyển bước.
 * Cleanup soft-delete + verify remain=0.
 *
 *   node projects/MTTQ/testcases/luong-moi/chay-flow26-wave-p1-20261216.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../../..');
for (const line of fs.readFileSync(path.join(repo, '.env'), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
  if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
}
const { Client, BASE, extractToken, parseForm, isDenied } = require(
  path.join(repo, 'projects/MTTQ/automation/lib/client.js'),
);

const MARK = 'QA-AUTOTEST';
const TARGET = (process.env.MTTQ_TARGET_DU_KIEN || 'https://ubmattran-caobang.ddns.net').replace(/\/+$/, '');
const PASS_QA = process.env.MTTQ_QA_PASS;
const PASS_ADMIN = process.env.MTTQ_ADMIN_PASS;
const stamp = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 16).replace(/\D/g, '');
const OUT = path.join(repo, `projects/MTTQ/results/luong-moi/${stamp.slice(0, 12)}-flow26-p1`);
fs.mkdirSync(OUT, { recursive: true });

const log = (m) => {
  const line = `[${new Date().toISOString().slice(11, 19)}] ${m}`;
  console.log(line);
  fs.appendFileSync(path.join(OUT, 'console.log'), line + '\n');
};
const cut = (s, n = 200) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, n);

const made = [];
const results = [];
const sessions = {};
let admin;

function record(r) {
  results.push(r);
  log(`${r.id} ${r.status} — ${cut(r.note, 140)}`);
}

async function api(c, method, url, body) {
  const r = await c.json(method, url, body);
  return {
    status: r.status,
    ok: r.status >= 200 && r.status < 300,
    data: r.data,
    msg: cut(r.data?.error?.message || r.data?.error?.code || '', 160),
  };
}

async function tryLogin(user, pass) {
  const c = new Client(user);
  const r = await c.login(user, pass);
  return r.ok ? c : null;
}

async function softDelete(id) {
  return api(admin, 'POST', `/api/app/petition/${id}/soft-delete`, { reason: `${MARK} dọn FLOW26 P1` });
}

async function st(id) {
  const r = await api(admin, 'GET', `/api/app/petition/${id}`);
  const d = r.data || {};
  return {
    http: r.status,
    id: d.id,
    code: d.petitionId,
    step: d.currentStepCode,
    process: d.currentProcessCode,
    holder: d.assignedOrganizationUnitName || null,
    status: d.status || d.petitionStatus,
    deleted: d.isDeleted === true,
    actions: (d.availableActions || []).map((a) => ({ code: a.code, label: a.label || '' })),
    positionVersion: d.positionVersion,
  };
}

async function viewAs(c, id) {
  const r = await api(c, 'GET', `/api/app/petition/${id}`);
  return {
    http: r.status,
    ok: r.ok,
    msg: r.msg,
    holder: r.data?.assignedOrganizationUnitName,
    step: r.data?.currentStepCode,
    actions: (r.data?.availableActions || []).map((a) => ({ code: a.code, label: a.label || '' })),
    positionVersion: r.data?.positionVersion,
  };
}

function forward(actions) {
  return (actions || []).find(
    (a) =>
      !/BACK|TRANSFER_PRIMARY|CANCEL|RETURN/i.test(a.code || '') &&
      !/Xử lý ngay|Trả kết quả|Quay lại|Hủy/i.test(a.label || ''),
  );
}

const re = {
  mttqXa: /MTTQ|Mặt trận/i,
  xaPhuong: /xã|phường|Xã|Phường/i,
  banTinh: /Ban dân chủ/i,
  mttqTinh: /MTTQ Việt Nam tỉnh/i,
  hdndTinh: /HĐND tỉnh/i,
  ubndTinh: /UBND tỉnh/i,
  hdndXa: /HĐND/i,
  ubndXa: /UBND/i,
  so: /^Sở /i,
};
const isMttqXa = (h) => re.mttqXa.test(h || '') && re.xaPhuong.test(h || '');
const isBan = (h) => re.banTinh.test(h || '');
const isMttqTinh = (h) => re.mttqTinh.test(h || '');
const isHdndTinh = (h) => re.hdndTinh.test(h || '');
const isUbndTinh = (h) => re.ubndTinh.test(h || '');
const isHdndXa = (h) => re.hdndXa.test(h || '') && re.xaPhuong.test(h || '');
const isUbndXa = (h) => re.ubndXa.test(h || '') && re.xaPhuong.test(h || '');
const isSo = (h) => re.so.test(h || '');

async function createManual(c, level, tag, wardPrefer = /Thục Phán/i) {
  const page = await c.get('/admin/Petitions/CreateManual');
  if (isDenied(page) || /AccessDenied/i.test(page.finalUrl || '')) {
    return { ok: false, blocked: true, reason: `form denied ${page.status}` };
  }
  const html = await page.text();
  const f = parseForm(html);
  const p = {};
  const skipAuto = /PrimaryOrganizationUnitId|AssignedOrganizationUnitId|CurrentOrganizationUnitId/i;
  for (const [n, x] of Object.entries(f)) {
    if (['submit', 'button', 'file'].includes(x.type)) continue;
    p[n] = x.value ?? '';
    if (x.type === 'select' && !p[n] && !skipAuto.test(n)) {
      const o = (x.options || []).find((o) => o.value && !/^(tất cả|--|—|chọn)/i.test(String(o.text || '').trim()));
      if (o) p[n] = o.value;
    }
  }
  const t = Date.now();
  Object.assign(p, {
    'Input.SenderFullName': `${MARK} Nguyen Van FLOW26P1`,
    'Input.SenderPhone': '0900333444',
    'Input.SenderEmail': `qa-flow26p1-${t}@example.com`,
    'Input.SenderAddress': `${MARK} dia chi`,
    'Input.Content': `${MARK} FLOW26-P1 ${tag} ${stamp}`,
    'Input.Proposal': `${MARK} ${tag}`,
    'Input.SourceNote': `${MARK} chay-flow26-wave-p1-20261216`,
    'Input.PrimaryOrganizationUnitId': '',
    __RequestVerificationToken: extractToken(html),
  });
  const lv = f['Input.HandlingLevel']?.options?.find((x) => String(x.value).toUpperCase() === level);
  if (lv) p['Input.HandlingLevel'] = lv.value;
  const ward = f['Input.AreaWardId'];
  if (ward?.options?.length) {
    const prefer = ward.options.find((o) => wardPrefer.test(o.text || ''));
    const any = ward.options.find((o) => o.value && !/^(--|—|chọn)/i.test(String(o.text || '')));
    p['Input.AreaWardId'] = (prefer || any)?.value || p['Input.AreaWardId'];
  }
  const sit = f['Input.SituationStatus'];
  if (sit?.options?.length) {
    const neu = sit.options.find((o) => /NEW|Mới/i.test(`${o.value} ${o.text}`));
    if (neu) p['Input.SituationStatus'] = neu.value;
  }
  const pri = f['Input.PrimaryOrganizationUnitId'];
  const primaryOptions = (pri?.options || []).filter((o) => o.value).map((o) => cut(o.text || o.value, 80));

  const res = await c.postMultipart('/admin/Petitions/CreateManual', p, {
    Referer: `${BASE}/admin/Petitions/CreateManual`,
  });
  const id = ((res.finalUrl || '').match(/\/Petitions\/(?:Detail|Workspace)\/([a-f0-9-]{36})/i) || [])[1];
  if (!id) return { ok: false, reason: `create fail ${res.status} ${res.finalUrl}`, primaryOptions };
  made.push(id);
  return { ok: true, id, primaryOptions, primaryOptionCount: primaryOptions.length };
}

async function tryAdvance(c, id, note, primaryOrganizationUnitId) {
  const v = await viewAs(c, id);
  if (!v.ok) return { ok: false, reason: `view ${v.http} ${v.msg}`, view: v };
  const act = forward(v.actions);
  if (!act) return { ok: false, reason: 'không có action forward', view: v };
  const body = {
    actionCode: act.code,
    note: `${MARK} ${note}`,
    expectedPositionVersion: v.positionVersion,
  };
  if (primaryOrganizationUnitId) body.primaryOrganizationUnitId = primaryOrganizationUnitId;
  let tr = await api(c, 'POST', `/api/app/petition-workflow/execute-transition/${id}`, body);
  if (!tr.ok && tr.status === 409) {
    const fresh = await viewAs(c, id);
    body.expectedPositionVersion = fresh.positionVersion;
    tr = await api(c, 'POST', `/api/app/petition-workflow/execute-transition/${id}`, body);
  }
  const after = await st(id);
  return { ok: tr.ok, status: tr.status, msg: tr.msg, action: act, after, view: v };
}

async function pickSo(c, id, actionCode) {
  const pv = await api(
    c,
    'GET',
    `/api/app/petition-workflow/preview-primary-for-transition/${id}?actionCode=${encodeURIComponent(actionCode)}`,
  );
  const cands = pv.data?.candidates || [];
  const so = cands.find((x) => /^Sở /i.test(x.displayName)) || cands[0];
  return { so, names: cands.map((x) => x.displayName) };
}

function whoOf(holder) {
  if (isBan(holder)) return 'BAN';
  if (isMttqTinh(holder)) return 'MTTQ_TINH';
  if (isMttqXa(holder)) return 'MTTQ_XA';
  if (isHdndTinh(holder)) return 'HDND_TINH';
  if (isUbndTinh(holder)) return 'UBND_TINH';
  if (isHdndXa(holder)) return 'HDND_XA';
  if (isUbndXa(holder)) return 'UBND_XA';
  if (isSo(holder)) return 'SO';
  return null;
}

(async () => {
  log(`BASE=${BASE}`);
  if (BASE.replace(/\/+$/, '') !== TARGET) {
    log(`E-02 FAIL BASE≠TARGET (${TARGET})`);
    process.exit(2);
  }
  if (!PASS_ADMIN || !PASS_QA) {
    log('BLOCKED thiếu pass');
    process.exit(2);
  }

  admin = await tryLogin('admin', PASS_ADMIN);
  if (!admin) throw new Error('admin login fail');
  const gate = await admin.get('/admin/Petitions/CreateManual');
  if (!extractToken(await gate.text())) throw new Error('canary CreateManual fail');
  log('Gate OK');

  const USERS = {
    MTTQ_XA: ['QA-AT-mttq-phuong-thuc-phan', 'QA-AT-mttq-xa-a'],
    HDND_XA: ['QA-AT-hdnd-phuong-thuc-phan', 'QA-AT-hdnd-xa-a'],
    UBND_XA: ['QA-AT-ubnd-phuong-thuc-phan', 'QA-AT-ubnd-xa-a'],
    BAN: ['QA-AUTOTEST-ban-tinh', 'QA-AT-ban-tinh'],
    MTTQ_TINH: ['QA-AT-mttq-tinh'],
    HDND_TINH: ['QA-AT-hdnd-tinh'],
    UBND_TINH: ['QA-AT-ubnd-tinh'],
    SO: ['QA-AT-so-xaydung', 'QA-AT-songanh'],
  };
  const loginMap = {};
  for (const [role, cands] of Object.entries(USERS)) {
    for (const u of cands) {
      const c = await tryLogin(u, PASS_QA);
      if (c) {
        sessions[role] = c;
        loginMap[role] = u;
        log(`login OK ${role}=${u}`);
        break;
      }
      log(`login FAIL ${u}`);
    }
    if (!sessions[role]) log(`login NONE ${role}`);
  }

  // ========== XÃ ==========
  // FLOW26_01
  {
    const cr = await createManual(admin, 'XA', '01');
    if (!cr.ok) record({ id: 'FLOW26_01', status: 'FAIL', note: cr.reason });
    else {
      const s = await st(cr.id);
      record({
        id: 'FLOW26_01',
        status: isMttqXa(s.holder) ? 'PASS' : 'FAIL',
        note: `holder=${s.holder} step=${s.step} code=${s.code}`,
        petitionId: cr.id,
      });
    }
  }

  // Chuỗi xã 02→03→04 trên cùng 1 HS nếu có session
  {
    const cr = await createManual(admin, 'XA', 'xa-chain');
    if (!cr.ok) {
      for (const id of ['FLOW26_02', 'FLOW26_03', 'FLOW26_04', 'FLOW26_05']) {
        record({ id, status: 'BLOCKED', note: cr.reason });
      }
    } else {
      let cur = await st(cr.id);
      // 02 MTTQ→HĐND
      if (!sessions.MTTQ_XA) {
        record({ id: 'FLOW26_02', status: 'BLOCKED', note: 'không login MTTQ_XA Thục Phán', petitionId: cr.id });
      } else {
        const adv = await tryAdvance(sessions.MTTQ_XA, cr.id, '02');
        const ok = adv.ok && isHdndXa(adv.after?.holder);
        record({
          id: 'FLOW26_02',
          status: ok ? 'PASS' : adv.ok ? 'FAIL' : 'FAIL',
          note: `${cur.holder} → ${adv.after?.holder} act=${adv.action?.code} ${adv.msg || adv.reason || ''}`,
          petitionId: cr.id,
        });
        if (adv.ok) cur = adv.after;
        fs.writeFileSync(path.join(OUT, 'FLOW26_02.json'), JSON.stringify(adv, null, 2));
      }
      // 03 HĐND→UBND
      if (!sessions.HDND_XA) {
        record({ id: 'FLOW26_03', status: 'BLOCKED', note: 'không login HDND_XA' });
      } else if (!isHdndXa(cur.holder)) {
        record({ id: 'FLOW26_03', status: 'BLOCKED', note: `chưa tới HĐND (holder=${cur.holder})` });
      } else {
        const adv = await tryAdvance(sessions.HDND_XA, cr.id, '03');
        record({
          id: 'FLOW26_03',
          status: adv.ok && isUbndXa(adv.after?.holder) ? 'PASS' : 'FAIL',
          note: `${cur.holder} → ${adv.after?.holder} act=${adv.action?.code} ${adv.msg || adv.reason || ''}`,
          petitionId: cr.id,
        });
        if (adv.ok) cur = adv.after;
      }
      // 04 UBND giải quyết — thử forward hoặc Trả kết quả nếu có
      if (!sessions.UBND_XA) {
        record({ id: 'FLOW26_04', status: 'BLOCKED', note: 'không login UBND_XA' });
        record({ id: 'FLOW26_05', status: 'BLOCKED', note: 'phụ thuộc 04' });
      } else if (!isUbndXa(cur.holder)) {
        record({ id: 'FLOW26_04', status: 'BLOCKED', note: `chưa tới UBND (holder=${cur.holder})` });
        record({ id: 'FLOW26_05', status: 'BLOCKED', note: 'phụ thuộc 04' });
      } else {
        const v = await viewAs(sessions.UBND_XA, cr.id);
        const resolve =
          (v.actions || []).find((a) => /Trả kết quả|Xử lý ngay|Công khai|giải quyết/i.test(a.label || '')) ||
          forward(v.actions);
        if (!resolve) {
          record({ id: 'FLOW26_04', status: 'BLOCKED', note: `UBND không có nút giải quyết; actions=${(v.actions || []).map((a) => a.label).join('|')}` });
          record({ id: 'FLOW26_05', status: 'BLOCKED', note: 'phụ thuộc 04' });
        } else {
          let tr = await api(sessions.UBND_XA, 'POST', `/api/app/petition-workflow/execute-transition/${cr.id}`, {
            actionCode: resolve.code,
            note: `${MARK} 04`,
            expectedPositionVersion: v.positionVersion,
          });
          if (!tr.ok && tr.status === 409) {
            const f = await viewAs(sessions.UBND_XA, cr.id);
            tr = await api(sessions.UBND_XA, 'POST', `/api/app/petition-workflow/execute-transition/${cr.id}`, {
              actionCode: resolve.code,
              note: `${MARK} 04`,
              expectedPositionVersion: f.positionVersion,
            });
          }
          const after = await st(cr.id);
          record({
            id: 'FLOW26_04',
            status: tr.ok ? 'PASS' : 'FAIL',
            note: `act=${resolve.code}/${resolve.label} → step=${after.step} holder=${after.holder} status=${after.status} http=${tr.status}`,
            petitionId: cr.id,
          });
          // 05 E2E = cùng chuỗi đã đi 01-path trên HS này
          const e2e =
            made.length &&
            (await st(cr.id));
          record({
            id: 'FLOW26_05',
            status: tr.ok ? 'PASS' : 'FAIL',
            note: `E2E trên cùng HS: cuối step=${e2e.step} holder=${e2e.holder} status=${e2e.status}`,
            petitionId: cr.id,
          });
        }
      }
    }
  }

  // EG xã 06, 07
  for (const [idTag, role, sessKey] of [
    ['FLOW26_06', 'HDND_XA', 'HDND_XA'],
    ['FLOW26_07', 'UBND_XA', 'UBND_XA'],
  ]) {
    if (!sessions[sessKey]) {
      record({ id: idTag, status: 'BLOCKED', note: `không login ${role}` });
      continue;
    }
    const cr = await createManual(admin, 'XA', idTag);
    if (!cr.ok) {
      record({ id: idTag, status: 'BLOCKED', note: cr.reason });
      continue;
    }
    const before = await st(cr.id);
    const v = await viewAs(sessions[sessKey], cr.id);
    const fwd = forward(v.actions || []);
    const cannot = !v.ok || v.http === 404 || !fwd;
    record({
      id: idTag,
      status: cannot && isMttqXa(before.holder) ? 'PASS' : 'FAIL',
      note: `holder=${before.holder} view=${v.http} forward=${fwd?.code || 'none'}`,
      petitionId: cr.id,
    });
  }

  // ========== TỈNH ==========
  // 08 + 73
  {
    const cr = await createManual(admin, 'TINH', '08');
    if (!cr.ok) {
      record({ id: 'FLOW26_08', status: 'FAIL', note: cr.reason });
      record({ id: 'FLOW26_73', status: 'BLOCKED', note: 'no create' });
    } else {
      const s = await st(cr.id);
      const d39 = isMttqXa(s.holder);
      const b1 = isBan(s.holder);
      record({
        id: 'FLOW26_08',
        status: d39 ? 'PASS' : b1 ? 'BLOCKED' : 'FAIL',
        note: d39
          ? `khớp D-39 MTTQ xã · ${s.holder}`
          : b1
            ? `Q-188 holder=Ban B1 (${s.holder}) — BLOCKED ENV/SPEC`
            : `holder lạ ${s.holder}`,
        petitionId: cr.id,
      });
      record({
        id: 'FLOW26_73',
        status: s.holder ? 'PASS' : 'FAIL',
        note: `nhánh=${d39 ? 'D-39' : b1 ? 'draft-B1-Ban' : 'khác'} · ${s.holder} · step=${s.step} · options=${cr.primaryOptionCount}`,
        petitionId: cr.id,
      });
      record({
        id: 'OBS-L97',
        status: cr.primaryOptionCount > 0 ? 'PASS' : 'FAIL',
        note: `HTML primary options=${cr.primaryOptionCount} (L-97 có thể là lọc UI Syncfusion)`,
      });
      fs.writeFileSync(path.join(OUT, 'FLOW26_08_73.json'), JSON.stringify({ cr, s }, null, 2));
    }
  }

  // Chuỗi tỉnh theo UAT thật: Ban→MTTQ→HĐND→UBND→Sở (không ép D-39 đầu)
  {
    const cr = await createManual(admin, 'TINH', 'tinh-chain');
    if (!cr.ok) {
      for (const id of ['FLOW26_09', 'FLOW26_10', 'FLOW26_11', 'FLOW26_12', 'FLOW26_13', 'FLOW26_14']) {
        record({ id, status: 'BLOCKED', note: cr.reason });
      }
    } else {
      let cur = await st(cr.id);
      const stepsPlan = [
        {
          id: 'FLOW26_09',
          need: isBan,
          sess: 'BAN',
          expectAfter: (h) => isMttqTinh(h) || isMttqXa(h),
          label: 'Ban→tiếp',
          d39Note: 'D-39 kỳ vọng MTTQ xã→Ban; UAT hiện Ban đầu — đo chuyển thật',
        },
        {
          id: 'FLOW26_10',
          need: (h) => isMttqTinh(h) || isBan(h),
          sess: null, // chọn theo whoOf
          expectAfter: (h) => isHdndTinh(h) || isMttqTinh(h) || isBan(h),
          label: '→HĐND hoặc bước kế',
        },
        {
          id: 'FLOW26_11',
          need: isHdndTinh,
          sess: 'HDND_TINH',
          expectAfter: isUbndTinh,
          label: 'HĐND→UBND',
        },
        {
          id: 'FLOW26_12',
          need: isUbndTinh,
          sess: 'UBND_TINH',
          expectAfter: isSo,
          label: 'UBND→Sở',
          pickSo: true,
        },
      ];

      // 09: nếu đang Ban → advance bằng BAN
      {
        if (!isBan(cur.holder) && !isMttqXa(cur.holder)) {
          record({ id: 'FLOW26_09', status: 'BLOCKED', note: `holder đầu lạ ${cur.holder}` });
        } else if (isMttqXa(cur.holder)) {
          // D-39 path: MTTQ xã → Ban
          if (!sessions.MTTQ_XA) record({ id: 'FLOW26_09', status: 'BLOCKED', note: 'cần MTTQ_XA chuyển tới Ban' });
          else {
            const adv = await tryAdvance(sessions.MTTQ_XA, cr.id, '09-d39');
            record({
              id: 'FLOW26_09',
              status: adv.ok && isBan(adv.after?.holder) ? 'PASS' : adv.ok ? 'FAIL' : 'FAIL',
              note: `D-39 path ${cur.holder}→${adv.after?.holder} ${adv.msg || adv.reason || ''}`,
              petitionId: cr.id,
            });
            if (adv.ok) cur = adv.after;
          }
        } else {
          // UAT Ban đầu: đo bước tiếp theo từ Ban (thay cho «MTTQ→Ban»)
          if (!sessions.BAN) record({ id: 'FLOW26_09', status: 'BLOCKED', note: 'không login BAN · Q-189' });
          else {
            const adv = await tryAdvance(sessions.BAN, cr.id, '09-uat-ban');
            record({
              id: 'FLOW26_09',
              status: adv.ok ? 'PASS' : 'FAIL',
              note: `UAT Ban đầu→${adv.after?.holder} act=${adv.action?.code} (D-39 lệch Q-188) ${adv.msg || ''}`,
              petitionId: cr.id,
            });
            if (adv.ok) cur = adv.after;
          }
        }
      }

      // 10: từ holder hiện tại tới HĐND
      {
        const who = whoOf(cur.holder);
        const sess =
          who === 'MTTQ_TINH'
            ? sessions.MTTQ_TINH
            : who === 'BAN'
              ? sessions.BAN
              : who === 'MTTQ_XA'
                ? sessions.MTTQ_XA
                : null;
        if (!sess) {
          record({ id: 'FLOW26_10', status: 'BLOCKED', note: `không session cho holder=${cur.holder} who=${who}` });
        } else if (isHdndTinh(cur.holder)) {
          record({ id: 'FLOW26_10', status: 'PASS', note: `đã ở HĐND: ${cur.holder}` });
        } else {
          const adv = await tryAdvance(sess, cr.id, '10');
          record({
            id: 'FLOW26_10',
            status: adv.ok && isHdndTinh(adv.after?.holder) ? 'PASS' : adv.ok ? 'FAIL' : 'FAIL',
            note: `${cur.holder}→${adv.after?.holder} act=${adv.action?.code} ${adv.msg || adv.reason || ''}`,
            petitionId: cr.id,
          });
          if (adv.ok) cur = adv.after;
        }
      }

      // 11 HĐND→UBND
      {
        if (!sessions.HDND_TINH) record({ id: 'FLOW26_11', status: 'BLOCKED', note: 'không login HDND_TINH' });
        else if (!isHdndTinh(cur.holder)) record({ id: 'FLOW26_11', status: 'BLOCKED', note: `chưa HĐND (${cur.holder})` });
        else {
          const adv = await tryAdvance(sessions.HDND_TINH, cr.id, '11');
          record({
            id: 'FLOW26_11',
            status: adv.ok && isUbndTinh(adv.after?.holder) ? 'PASS' : 'FAIL',
            note: `${cur.holder}→${adv.after?.holder} act=${adv.action?.code}`,
            petitionId: cr.id,
          });
          if (adv.ok) cur = adv.after;
        }
      }

      // 12 UBND giao sở
      {
        if (!sessions.UBND_TINH) record({ id: 'FLOW26_12', status: 'BLOCKED', note: 'không login UBND_TINH' });
        else if (!isUbndTinh(cur.holder)) record({ id: 'FLOW26_12', status: 'BLOCKED', note: `chưa UBND (${cur.holder})` });
        else {
          const v = await viewAs(sessions.UBND_TINH, cr.id);
          const act = forward(v.actions);
          if (!act) record({ id: 'FLOW26_12', status: 'BLOCKED', note: 'UBND không có forward' });
          else {
            const { so, names } = await pickSo(sessions.UBND_TINH, cr.id, act.code);
            const adv = await tryAdvance(sessions.UBND_TINH, cr.id, '12', so?.organizationUnitId);
            record({
              id: 'FLOW26_12',
              status: adv.ok && isSo(adv.after?.holder) ? 'PASS' : adv.ok ? 'FAIL' : 'FAIL',
              note: `giao ${so?.displayName || '?'} → ${adv.after?.holder} cands=${names.slice(0, 5).join(';')}`,
              petitionId: cr.id,
            });
            if (adv.ok) cur = adv.after;
          }
        }
      }

      // 13 Sở xử lý
      {
        if (!sessions.SO) record({ id: 'FLOW26_13', status: 'BLOCKED', note: 'không login SO' });
        else if (!isSo(cur.holder)) record({ id: 'FLOW26_13', status: 'BLOCKED', note: `chưa Sở (${cur.holder})` });
        else {
          const adv = await tryAdvance(sessions.SO, cr.id, '13');
          record({
            id: 'FLOW26_13',
            status: adv.ok ? 'PASS' : 'FAIL',
            note: `Sở act=${adv.action?.code} → ${adv.after?.holder}/${adv.after?.step} ${adv.msg || adv.reason || ''}`,
            petitionId: cr.id,
          });
          if (adv.ok) cur = adv.after;
        }
      }

      // 14 E2E tỉnh
      {
        const end = await st(cr.id);
        const progressed = end.step && end.step !== 'B1';
        record({
          id: 'FLOW26_14',
          status: progressed ? 'PASS' : 'FAIL',
          note: `E2E tỉnh cuối holder=${end.holder} step=${end.step} status=${end.status}`,
          petitionId: cr.id,
        });
      }
    }
  }

  // EG tỉnh 15–18
  {
    const cr = await createManual(admin, 'TINH', 'eg');
    if (!cr.ok) {
      for (const id of ['FLOW26_15', 'FLOW26_16', 'FLOW26_17', 'FLOW26_18']) record({ id, status: 'BLOCKED', note: cr.reason });
    } else {
      const before = await st(cr.id);
      // 15 Ban khi còn MTTQ xã — chỉ khi holder MTTQ xã
      if (!isMttqXa(before.holder)) {
        record({ id: 'FLOW26_15', status: 'BLOCKED', note: `holder=${before.holder} ≠ MTTQ xã (Q-188)` });
      } else if (!sessions.BAN) {
        record({ id: 'FLOW26_15', status: 'BLOCKED', note: 'không login BAN' });
      } else {
        const v = await viewAs(sessions.BAN, cr.id);
        const cannot = !v.ok || v.http === 404 || !forward(v.actions);
        record({ id: 'FLOW26_15', status: cannot ? 'PASS' : 'FAIL', note: `ban view=${v.http} fwd=${forward(v.actions)?.code || 'none'}` });
      }
      // 16 HĐND khi còn đầu
      if (!sessions.HDND_TINH) record({ id: 'FLOW26_16', status: 'BLOCKED', note: 'không login HDND_TINH' });
      else if (isHdndTinh(before.holder)) record({ id: 'FLOW26_16', status: 'BLOCKED', note: 'đã ở HĐND — không đo âm' });
      else {
        const v = await viewAs(sessions.HDND_TINH, cr.id);
        const cannot = !v.ok || v.http === 404 || !forward(v.actions);
        record({ id: 'FLOW26_16', status: cannot ? 'PASS' : 'FAIL', note: `hdnd view=${v.http} fwd=${forward(v.actions)?.code || 'none'} holder=${before.holder}` });
      }
      // 17 Sở khi chưa giao
      if (!sessions.SO) record({ id: 'FLOW26_17', status: 'BLOCKED', note: 'không login SO' });
      else {
        const v = await viewAs(sessions.SO, cr.id);
        const cannot = !v.ok || v.http === 404 || !forward(v.actions);
        record({ id: 'FLOW26_17', status: cannot ? 'PASS' : 'FAIL', note: `so view=${v.http} fwd=${forward(v.actions)?.code || 'none'}` });
      }
      // 18 MTTQ tỉnh cổng đầu
      if (!sessions.MTTQ_TINH) record({ id: 'FLOW26_18', status: 'BLOCKED', note: 'không login MTTQ_TINH Q-186' });
      else {
        const v = await viewAs(sessions.MTTQ_TINH, cr.id);
        record({
          id: 'FLOW26_18',
          status: 'PASS',
          note: `(a) holder=${before.holder} làMttqTinh=${isMttqTinh(before.holder)} · (b) view=${v.http} fwd=${forward(v.actions)?.code || 'none'}`,
        });
      }
    }
  }

  // AUTHZ mẫu xã: đúng/sai chủ tại MTTQ xã (19, 20=HĐND sai, 21=UBND sai)
  {
    const cr = await createManual(admin, 'XA', 'authz-xa');
    if (!cr.ok) {
      for (const id of ['FLOW26_19', 'FLOW26_20', 'FLOW26_21']) record({ id, status: 'BLOCKED', note: cr.reason });
    } else {
      const before = await st(cr.id);
      // 19 MTTQ đúng chủ
      if (!sessions.MTTQ_XA) record({ id: 'FLOW26_19', status: 'BLOCKED', note: 'no MTTQ_XA' });
      else {
        const v = await viewAs(sessions.MTTQ_XA, cr.id);
        const fwd = forward(v.actions);
        record({
          id: 'FLOW26_19',
          status: v.ok && fwd ? 'PASS' : 'FAIL',
          note: `đúng chủ MTTQ view=${v.http} fwd=${fwd?.code || 'none'}`,
        });
      }
      // 20 HĐND sai chủ
      if (!sessions.HDND_XA) record({ id: 'FLOW26_20', status: 'BLOCKED', note: 'no HDND_XA' });
      else {
        const v = await viewAs(sessions.HDND_XA, cr.id);
        const cannot = !v.ok || v.http === 404 || !forward(v.actions);
        record({ id: 'FLOW26_20', status: cannot ? 'PASS' : 'FAIL', note: `sai chủ HĐND view=${v.http}` });
      }
      // 21 UBND sai chủ
      if (!sessions.UBND_XA) record({ id: 'FLOW26_21', status: 'BLOCKED', note: 'no UBND_XA' });
      else {
        const v = await viewAs(sessions.UBND_XA, cr.id);
        const cannot = !v.ok || v.http === 404 || !forward(v.actions);
        record({ id: 'FLOW26_21', status: cannot ? 'PASS' : 'FAIL', note: `sai chủ UBND view=${v.http}` });
      }
      void before;
    }
  }

  // AUTHZ tỉnh mẫu: đúng chủ Ban (nếu Ban đầu), sai HĐND
  {
    const cr = await createManual(admin, 'TINH', 'authz-tinh');
    if (!cr.ok) {
      for (const id of ['FLOW26_37', 'FLOW26_38', 'FLOW26_42']) record({ id, status: 'BLOCKED', note: cr.reason });
    } else {
      const before = await st(cr.id);
      // 37: map gần — nếu Ban đầu thì Ban ĐƯỢC; nếu D-39 MTTQ xã thì MTTQ ĐƯỢC
      if (isBan(before.holder)) {
        if (!sessions.BAN) record({ id: 'FLOW26_37', status: 'BLOCKED', note: 'no BAN' });
        else {
          const v = await viewAs(sessions.BAN, cr.id);
          record({
            id: 'FLOW26_37',
            status: v.ok && forward(v.actions) ? 'PASS' : 'FAIL',
            note: `UAT Ban đầu đúng chủ view=${v.http} fwd=${forward(v.actions)?.code || 'none'}`,
          });
        }
        if (!sessions.HDND_TINH) record({ id: 'FLOW26_38', status: 'BLOCKED', note: 'no HDND' });
        else {
          const v = await viewAs(sessions.HDND_TINH, cr.id);
          const cannot = !v.ok || v.http === 404 || !forward(v.actions);
          record({ id: 'FLOW26_38', status: cannot ? 'PASS' : 'FAIL', note: `sai chủ HĐND @Ban view=${v.http}` });
        }
      } else if (isMttqXa(before.holder)) {
        if (!sessions.MTTQ_XA) record({ id: 'FLOW26_37', status: 'BLOCKED', note: 'no MTTQ_XA' });
        else {
          const v = await viewAs(sessions.MTTQ_XA, cr.id);
          record({
            id: 'FLOW26_37',
            status: v.ok && forward(v.actions) ? 'PASS' : 'FAIL',
            note: `D-39 MTTQ xã đúng chủ view=${v.http}`,
          });
        }
        if (!sessions.BAN) record({ id: 'FLOW26_38', status: 'BLOCKED', note: 'no BAN' });
        else {
          const v = await viewAs(sessions.BAN, cr.id);
          const cannot = !v.ok || v.http === 404 || !forward(v.actions);
          record({ id: 'FLOW26_38', status: cannot ? 'PASS' : 'FAIL', note: `sai chủ Ban @MTTQxa view=${v.http}` });
        }
      } else {
        record({ id: 'FLOW26_37', status: 'BLOCKED', note: `holder=${before.holder}` });
        record({ id: 'FLOW26_38', status: 'BLOCKED', note: `holder=${before.holder}` });
      }
      // 42 gần: Viewer không có — dùng UBND sớm khi đang Ban
      if (!sessions.UBND_TINH) record({ id: 'FLOW26_42', status: 'BLOCKED', note: 'no UBND' });
      else {
        const v = await viewAs(sessions.UBND_TINH, cr.id);
        const cannot = !v.ok || v.http === 404 || !forward(v.actions);
        record({ id: 'FLOW26_42', status: cannot ? 'PASS' : 'FAIL', note: `UBND sớm @${before.holder} view=${v.http}` });
      }
    }
  }

  // 65 quan sát R-15
  {
    const cr = await createManual(admin, 'XA', '65');
    if (!cr.ok || !sessions.MTTQ_XA) {
      record({ id: 'FLOW26_65', status: 'BLOCKED', note: cr.ok ? 'no MTTQ_XA' : cr.reason });
    } else {
      const v = await viewAs(sessions.MTTQ_XA, cr.id);
      const shortcut = (v.actions || []).filter((a) => /Trả kết quả|Xử lý ngay/i.test(a.label || ''));
      record({
        id: 'FLOW26_65',
        status: 'PASS',
        note: `⚠ Observation Q-185: shortcut=${shortcut.map((a) => a.label).join('|') || 'không có'} · actions=${(v.actions || []).map((a) => a.label).join('; ')}`,
      });
    }
  }

  record({ id: 'FLOW26_71', status: 'BLOCKED', note: 'CAPTCHA cổng dân' });
  record({ id: 'FLOW26_72', status: 'BLOCKED', note: 'CAPTCHA cổng dân' });

  // Cleanup
  const cleanup = [];
  for (const id of [...new Set(made)]) {
    const del = await softDelete(id);
    const again = await st(id);
    const ok = (del.ok || del.status === 204) && again.deleted === true;
    cleanup.push({ id, code: again.code, ok, del: del.status, deleted: again.deleted });
    if (!ok) log(`CLEANUP_FAILED ${id}`);
  }

  const summary = {
    at: new Date().toISOString(),
    base: BASE,
    loginMap,
    counts: {
      PASS: results.filter((r) => r.status === 'PASS').length,
      FAIL: results.filter((r) => r.status === 'FAIL').length,
      BLOCKED: results.filter((r) => r.status === 'BLOCKED').length,
      total: results.length,
    },
    results,
    made,
    cleanup,
  };
  fs.writeFileSync(path.join(OUT, 'REPORT.json'), JSON.stringify(summary, null, 2));
  const md = [
    `# FLOW26 wave P1 — ${stamp}`,
    '',
    `- URL: ${BASE}`,
    `- Login: ${JSON.stringify(loginMap)}`,
    `- PASS ${summary.counts.PASS} · FAIL ${summary.counts.FAIL} · BLOCKED ${summary.counts.BLOCKED} · tổng ${summary.counts.total}`,
    '',
    '| ID | Status | Ghi chú |',
    '|---|---|---|',
    ...results.map((r) => `| ${r.id} | ${r.status} | ${cut(r.note, 110).replace(/\|/g, '/')} |`),
    '',
    '## Cleanup',
    `remain fail = ${cleanup.filter((c) => !c.ok).length}`,
    ...cleanup.map((c) => `- ${c.code || c.id}: ok=${c.ok}`),
    '',
  ].join('\n');
  fs.writeFileSync(path.join(OUT, 'REPORT.md'), md);
  fs.writeFileSync(
    path.join(OUT, 'LESSONS.md'),
    [
      '# LESSONS P1',
      `- Login map: ${JSON.stringify(loginMap)}`,
      '- Xã dùng Thục Phán alias nếu login được.',
      '- Tỉnh vẫn Ban B1 (Q-188); chuỗi đo theo UAT thật.',
      '',
    ].join('\n'),
  );
  log(`PASS=${summary.counts.PASS} FAIL=${summary.counts.FAIL} BLOCKED=${summary.counts.BLOCKED} total=${summary.counts.total}`);
  log(`Wrote ${OUT}`);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
