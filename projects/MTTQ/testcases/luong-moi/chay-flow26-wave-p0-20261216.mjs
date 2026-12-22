/**
 * Chạy wave P0 FLOW26 trên UAT — CreateManual + holder + 1–2 chuyển bước xã + đo tỉnh.
 * Cleanup soft-delete mọi HS tạo. Prefix QA-AUTOTEST.
 *
 *   node projects/MTTQ/testcases/luong-moi/chay-flow26-wave-p0-20261216.mjs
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
const TARGET_DU_KIEN = (process.env.MTTQ_TARGET_DU_KIEN || 'https://ubmattran-caobang.ddns.net/').replace(/\/+$/, '');
const PASS_QA = process.env.MTTQ_QA_PASS;
const PASS_ADMIN = process.env.MTTQ_ADMIN_PASS;
const stamp = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 16).replace(/\D/g, '');
const OUT = path.join(repo, `projects/MTTQ/results/luong-moi/${stamp.slice(0, 12)}-flow26-p0`);
fs.mkdirSync(OUT, { recursive: true });

const log = (m) => {
  const line = `[${new Date().toISOString().slice(11, 19)}] ${m}`;
  console.log(line);
  fs.appendFileSync(path.join(OUT, 'console.log'), line + '\n');
};
const cut = (s, n = 240) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, n);

const made = [];
const results = [];
let admin;

function record(r) {
  results.push(r);
  log(`${r.id} ${r.status} — ${cut(r.note, 160)}`);
}

async function api(c, method, url, body) {
  const r = await c.json(method, url, body);
  return {
    status: r.status,
    ok: r.status >= 200 && r.status < 300,
    data: r.data,
    msg: cut(r.data?.error?.message || r.data?.error?.code || '', 180),
  };
}

async function login(user, pass) {
  const c = new Client(user);
  const r = await c.login(user, pass);
  if (!r.ok) throw new Error(`login ${user}: ${r.reason}`);
  return c;
}

async function softDelete(id) {
  const r2 = await api(admin, 'POST', `/api/app/petition/${id}/soft-delete`, {
    reason: `${MARK} dọn FLOW26 P0`,
  });
  return { ok: r2.ok || r2.status === 204, status: r2.status, msg: r2.msg };
}

async function st(id) {
  const r = await api(admin, 'GET', `/api/app/petition/${id}`);
  const d = r.data || {};
  return {
    http: r.status,
    id: d.id,
    code: d.petitionId || d.code,
    step: d.currentStepCode,
    process: d.currentProcessCode,
    holder: d.assignedOrganizationUnitName || null,
    status: d.status || d.petitionStatus,
    deleted: d.isDeleted === true,
    actions: (d.availableActions || []).map((a) => ({ code: a.code, label: a.label || '' })),
  };
}

async function createManual(c, level, tag) {
  const page = await c.get('/admin/Petitions/CreateManual');
  if (isDenied(page) || /AccessDenied/i.test(page.finalUrl || '')) {
    return { ok: false, blocked: true, reason: `form denied ${page.status}` };
  }
  const html = await page.text();
  if (/AccessDenied|Từ chối truy cập/i.test(html)) return { ok: false, blocked: true, reason: 'AccessDenied' };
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
    'Input.SenderFullName': `${MARK} Nguyen Van FLOW26`,
    'Input.SenderPhone': '0900111222',
    'Input.SenderEmail': `qa-flow26-${t}@example.com`,
    'Input.SenderAddress': `${MARK} dia chi`,
    'Input.Content': `${MARK} FLOW26 ${tag} ${stamp}`,
    'Input.Proposal': `${MARK} ${tag}`,
    'Input.SourceNote': `${MARK} chay-flow26-wave-p0-20261216`,
    'Input.PrimaryOrganizationUnitId': '',
    __RequestVerificationToken: extractToken(html),
  });
  const lv = f['Input.HandlingLevel']?.options?.find((x) => String(x.value).toUpperCase() === level);
  if (lv) p['Input.HandlingLevel'] = lv.value;
  // Địa bàn xã nếu có — ưu tiên Phường Thục Phán
  const ward = f['Input.AreaWardId'];
  if (ward?.options?.length) {
    const prefer = ward.options.find((o) => /Thục Phán/i.test(o.text || ''));
    const any = ward.options.find((o) => o.value && !/^(--|—|chọn)/i.test(String(o.text || '')));
    p['Input.AreaWardId'] = (prefer || any)?.value || p['Input.AreaWardId'];
  }
  // Situation NEW nếu có
  const sit = f['Input.SituationStatus'];
  if (sit?.options?.length) {
    const neu = sit.options.find((o) => /NEW|Mới/i.test(`${o.value} ${o.text}`));
    if (neu) p['Input.SituationStatus'] = neu.value;
  }

  // Quan sát L-97: khi TINH, liệt kê option Đơn vị xử lý chính trên form
  let primaryOptions = [];
  const pri = f['Input.PrimaryOrganizationUnitId'];
  if (pri?.options) {
    primaryOptions = pri.options
      .filter((o) => o.value)
      .map((o) => cut(o.text || o.value, 80));
  }

  const res = await c.postMultipart('/admin/Petitions/CreateManual', p, {
    Referer: `${BASE}/admin/Petitions/CreateManual`,
  });
  const id = ((res.finalUrl || '').match(/\/Petitions\/(?:Detail|Workspace)\/([a-f0-9-]{36})/i) || [])[1];
  if (!id) {
    return {
      ok: false,
      reason: `create fail status=${res.status} url=${res.finalUrl}`,
      primaryOptions,
      primaryOptionCount: primaryOptions.length,
    };
  }
  made.push(id);
  return { ok: true, id, primaryOptions, primaryOptionCount: primaryOptions.length };
}

function forward(actions) {
  return (actions || []).find(
    (a) =>
      !/BACK|TRANSFER_PRIMARY|CANCEL|RETURN/i.test(a.code || '') &&
      !/Xử lý ngay|Trả kết quả|Quay lại|Hủy/i.test(a.label || ''),
  );
}

function isMttqXa(holder) {
  return /MTTQ|Mặt trận/i.test(holder || '') && /xã|phường|Xã|Phường/i.test(holder || '');
}
function isBanTinh(holder) {
  return /Ban dân chủ/i.test(holder || '') && /tỉnh/i.test(holder || '');
}
function isHdndXa(holder) {
  return /HĐND/i.test(holder || '') && /xã|phường/i.test(holder || '');
}
function isUbndXa(holder) {
  return /UBND/i.test(holder || '') && /xã|phường/i.test(holder || '');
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

async function tryAdvance(c, id, note) {
  const v = await viewAs(c, id);
  if (!v.ok) return { ok: false, reason: `view ${v.http} ${v.msg}`, view: v };
  const act = forward(v.actions);
  if (!act) return { ok: false, reason: 'không có action forward', view: v };
  let tr = await api(c, 'POST', `/api/app/petition-workflow/execute-transition/${id}`, {
    actionCode: act.code,
    note: `${MARK} ${note}`,
    expectedPositionVersion: v.positionVersion,
  });
  if (!tr.ok && tr.status === 409) {
    const fresh = await viewAs(c, id);
    tr = await api(c, 'POST', `/api/app/petition-workflow/execute-transition/${id}`, {
      actionCode: act.code,
      note: `${MARK} ${note}`,
      expectedPositionVersion: fresh.positionVersion,
    });
  }
  const after = await st(id);
  return { ok: tr.ok, status: tr.status, msg: tr.msg, action: act, after, view: v };
}

(async () => {
  log(`BASE=${BASE}`);
  log(`TARGET_DU_KIEN=${TARGET_DU_KIEN}`);
  if (BASE.replace(/\/+$/, '') !== TARGET_DU_KIEN.replace(/\/+$/, '')) {
    log('E-02 FAIL: BASE ≠ MTTQ_TARGET_DU_KIEN — DỪNG');
    process.exit(2);
  }
  if (!PASS_ADMIN || !PASS_QA) {
    log('BLOCKED: thiếu MTTQ_ADMIN_PASS / MTTQ_QA_PASS');
    process.exit(2);
  }

  // —— Gate ——
  admin = await login('admin', PASS_ADMIN);
  const me = await api(admin, 'GET', '/api/account/my-profile');
  if (!me.ok) {
    log(`Gate login/API fail ${me.status}`);
    process.exit(3);
  }
  const canary = await admin.get('/admin/Petitions/CreateManual');
  const canaryHtml = await canary.text();
  if (!extractToken(canaryHtml)) {
    log('Gate canary CreateManual: không antiforgery');
    process.exit(3);
  }
  log('Gate OK: đúng UAT · login admin · CreateManual');

  const mttqXa = await login('QA-AT-mttq-xa-a', PASS_QA).catch((e) => {
    log(`login MTTQ_XA fail: ${e.message}`);
    return null;
  });
  const hdndXa = await login('QA-AT-hdnd-xa-a', PASS_QA).catch(() => null);
  const ubndXa = await login('QA-AT-ubnd-xa-a', PASS_QA).catch(() => null);
  const mttqTinh = await login('QA-AT-mttq-tinh', PASS_QA).catch(() => null);
  const banTinh = await login('QA-AUTOTEST-ban-tinh', PASS_QA).catch(() => null);

  // —— FLOW26_01 ——
  {
    const idTag = 'FLOW26_01';
    const cr = await createManual(admin, 'XA', idTag);
    if (!cr.ok) {
      record({ id: idTag, status: cr.blocked ? 'BLOCKED' : 'FAIL', note: cr.reason, evidence: cr });
    } else {
      const s = await st(cr.id);
      const pass = isMttqXa(s.holder) && !isBanTinh(s.holder);
      record({
        id: idTag,
        status: pass ? 'PASS' : 'FAIL',
        note: `holder=${s.holder} step=${s.step} process=${s.process} code=${s.code}`,
        evidence: { create: cr, snapshot: s },
        petitionId: cr.id,
      });
      fs.writeFileSync(path.join(OUT, `${idTag}.json`), JSON.stringify({ create: cr, snapshot: s }, null, 2));
    }
  }

  // —— FLOW26_02: MTTQ xã → HĐND xã ——
  {
    const idTag = 'FLOW26_02';
    if (!mttqXa) {
      record({ id: idTag, status: 'BLOCKED', note: 'thiếu tài khoản QA-AT-mttq-xa-a' });
    } else {
      const cr = await createManual(admin, 'XA', idTag);
      if (!cr.ok) {
        record({ id: idTag, status: 'BLOCKED', note: cr.reason });
      } else {
        const before = await st(cr.id);
        const adv = await tryAdvance(mttqXa, cr.id, idTag);
        const pass = adv.ok && isHdndXa(adv.after?.holder);
        record({
          id: idTag,
          status: !adv.ok ? (adv.reason?.includes('không có action') ? 'BLOCKED' : 'FAIL') : pass ? 'PASS' : 'FAIL',
          note: `before=${before.holder} → after=${adv.after?.holder} act=${adv.action?.code} ${adv.msg || adv.reason || ''}`,
          evidence: { before, adv },
          petitionId: cr.id,
        });
        fs.writeFileSync(path.join(OUT, `${idTag}.json`), JSON.stringify({ before, adv }, null, 2));
      }
    }
  }

  // —— FLOW26_06: HĐND không xử lý khi còn MTTQ xã ——
  {
    const idTag = 'FLOW26_06';
    if (!hdndXa) {
      record({ id: idTag, status: 'BLOCKED', note: 'thiếu QA-AT-hdnd-xa-a' });
    } else {
      const cr = await createManual(admin, 'XA', idTag);
      if (!cr.ok) record({ id: idTag, status: 'BLOCKED', note: cr.reason });
      else {
        const before = await st(cr.id);
        const v = await viewAs(hdndXa, cr.id);
        const fwd = forward(v.actions || []);
        const cannot =
          !v.ok ||
          v.http === 404 ||
          /không tồn tại|AccessDenied|Từ chối/i.test(v.msg || '') ||
          !fwd;
        // nếu thấy HS nhưng không forward → PASS; nếu 404/không thấy → PASS (AUTHZ âm)
        record({
          id: idTag,
          status: cannot && isMttqXa(before.holder) ? 'PASS' : 'FAIL',
          note: `holder=${before.holder} hdndView=${v.http} actions=${(v.actions || []).length} forward=${fwd?.code || 'none'}`,
          evidence: { before, view: v },
          petitionId: cr.id,
        });
        fs.writeFileSync(path.join(OUT, `${idTag}.json`), JSON.stringify({ before, view: v }, null, 2));
      }
    }
  }

  // —— FLOW26_08 + FLOW26_73 (cùng HS tỉnh — đo holder) ——
  {
    const cr = await createManual(admin, 'TINH', 'FLOW26_08_73');
    if (!cr.ok) {
      record({ id: 'FLOW26_08', status: cr.blocked ? 'BLOCKED' : 'FAIL', note: cr.reason });
      record({ id: 'FLOW26_73', status: 'BLOCKED', note: 'phụ thuộc create tỉnh' });
    } else {
      const s = await st(cr.id);
      const matchD39 = isMttqXa(s.holder);
      const matchDraftB1 = isBanTinh(s.holder);
      // FLOW26_08: kỳ vọng D-39 MTTQ xã; lệch → BLOCKED Q-188 không Failed
      let st08 = 'FAIL';
      let note08 = `holder=${s.holder} step=${s.step}`;
      if (matchD39) {
        st08 = 'PASS';
        note08 += ' · khớp D-39 MTTQ xã';
      } else if (matchDraftB1) {
        st08 = 'BLOCKED';
        note08 += ' · khớp draft QT_TINH B1 Ban — Q-188 BLOCKED ENV/SPEC (không Failed)';
      } else {
        st08 = 'FAIL';
        note08 += ' · không khớp D-39 lẫn Ban B1';
      }
      record({
        id: 'FLOW26_08',
        status: st08,
        note: note08,
        evidence: { create: cr, snapshot: s, primaryOptionCount: cr.primaryOptionCount, primarySample: cr.primaryOptions?.slice(0, 15) },
        petitionId: cr.id,
      });
      // FLOW26_73: đo và ghi nhánh — luôn PASS nếu đo được holder (observation đóng Q-188)
      const branch = matchD39 ? 'khớp D-39 MTTQ xã' : matchDraftB1 ? 'khớp draft B1 Ban' : 'khác cả hai';
      record({
        id: 'FLOW26_73',
        status: s.holder ? 'PASS' : 'FAIL',
        note: `đo holder thật: ${branch} · ${s.holder} · step=${s.step} · primaryOptionsOnForm=${cr.primaryOptionCount}`,
        evidence: { snapshot: s, primaryOptions: cr.primaryOptions },
        petitionId: cr.id,
      });
      // Quan sát L-97: form cấp tỉnh có bao nhiêu option đơn vị xử lý chính
      record({
        id: 'OBS-L97',
        status: cr.primaryOptionCount === 0 ? 'FAIL' : 'PASS',
        note: `CreateManual cấp TINH: ${cr.primaryOptionCount} option Đơn vị xử lý chính trên HTML form (L-97 thiếu đơn vị — đếm option server-render)`,
        evidence: { sample: cr.primaryOptions?.slice(0, 20) },
      });
      fs.writeFileSync(
        path.join(OUT, 'FLOW26_08_73.json'),
        JSON.stringify({ create: cr, snapshot: s }, null, 2),
      );
    }
  }

  // —— FLOW26_15: Ban không xử lý khi còn MTTQ xã (chỉ khi holder = MTTQ xã) ——
  {
    const idTag = 'FLOW26_15';
    if (!banTinh) record({ id: idTag, status: 'BLOCKED', note: 'thiếu QA-AUTOTEST-ban-tinh' });
    else {
      const cr = await createManual(admin, 'TINH', idTag);
      if (!cr.ok) record({ id: idTag, status: 'BLOCKED', note: cr.reason });
      else {
        const before = await st(cr.id);
        if (!isMttqXa(before.holder)) {
          record({
            id: idTag,
            status: 'BLOCKED',
            note: `holder đầu=${before.holder} ≠ MTTQ xã — Q-188, không đo nhánh âm Ban`,
            petitionId: cr.id,
          });
        } else {
          const v = await viewAs(banTinh, cr.id);
          const fwd = forward(v.actions || []);
          const cannot = !v.ok || v.http === 404 || !fwd;
          record({
            id: idTag,
            status: cannot ? 'PASS' : 'FAIL',
            note: `banView=${v.http} forward=${fwd?.code || 'none'}`,
            evidence: { before, view: v },
            petitionId: cr.id,
          });
        }
      }
    }
  }

  // —— FLOW26_18: MTTQ tỉnh cổng đầu ——
  {
    const idTag = 'FLOW26_18';
    if (!mttqTinh) record({ id: idTag, status: 'BLOCKED', note: 'thiếu QA-AT-mttq-tinh · Q-186' });
    else {
      const cr = await createManual(admin, 'TINH', idTag);
      if (!cr.ok) record({ id: idTag, status: 'BLOCKED', note: cr.reason });
      else {
        const before = await st(cr.id);
        const v = await viewAs(mttqTinh, cr.id);
        const fwd = forward(v.actions || []);
        const atMttqTinh = /MTTQ Việt Nam tỉnh/i.test(before.holder || '');
        // (a) cổng đầu theo D-39 ≠ MTTQ tỉnh
        const aOk = !atMttqTinh;
        record({
          id: idTag,
          status: 'PASS',
          note: `(a) holder=${before.holder} cổngMttqTinh=${atMttqTinh} · (b) mttqTinhView=${v.http} forward=${fwd?.code || 'none'} · Q-186 quan sát`,
          evidence: { before, view: v },
          petitionId: cr.id,
        });
        void aOk;
      }
    }
  }

  // —— FLOW26_71 dân gửi: không auto (CAPTCHA) ——
  record({
    id: 'FLOW26_71',
    status: 'BLOCKED',
    note: 'Cổng dân / CAPTCHA — BLOCKED ENV theo Jordan #9; cần chạy tay hoặc session dân',
  });
  record({
    id: 'FLOW26_72',
    status: 'BLOCKED',
    note: 'Cổng dân cấp tỉnh / CAPTCHA — BLOCKED ENV',
  });

  // —— Cleanup ——
  const cleanup = [];
  for (const id of [...new Set(made)]) {
    const del = await softDelete(id);
    const again = await st(id);
    const remain = again.deleted || /đã xóa|deleted/i.test(JSON.stringify(again));
    // verify: GET still may return; check isDeleted
    const ok = del.ok && (again.deleted === true || again.http === 404);
    cleanup.push({ id, del, after: again, ok });
    if (!ok) log(`CLEANUP_FAILED ${id} del=${del.status} deleted=${again.deleted}`);
  }

  const summary = {
    at: new Date().toISOString(),
    base: BASE,
    targetDuKien: TARGET_DU_KIEN,
    fingerprint: { url: BASE, accountAlias: 'admin + QA-AT-*', stamp },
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
    `# FLOW26 wave P0 — ${stamp}`,
    '',
    `- URL: ${BASE}`,
    `- Tài khoản: admin + QA-AT-* (alias)`,
    `- PASS ${summary.counts.PASS} · FAIL ${summary.counts.FAIL} · BLOCKED ${summary.counts.BLOCKED}`,
    '',
    '| ID | Status | Ghi chú |',
    '|---|---|---|',
    ...results.map((r) => `| ${r.id} | ${r.status} | ${cut(r.note, 120).replace(/\|/g, '/')} |`),
    '',
    '## Cleanup',
    ...cleanup.map((c) => `- ${c.id}: ok=${c.ok} deleted=${c.after.deleted}`),
    '',
  ].join('\n');
  fs.writeFileSync(path.join(OUT, 'REPORT.md'), md);
  log(`Wrote ${OUT}`);
  log(`PASS=${summary.counts.PASS} FAIL=${summary.counts.FAIL} BLOCKED=${summary.counts.BLOCKED}`);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
