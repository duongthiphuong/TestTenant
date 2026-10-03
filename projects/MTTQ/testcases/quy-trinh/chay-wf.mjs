/**
 * Chạy WF-01 … WF-08 trên UAT. Chỉ hồ sơ tiền tố QA-AUTOTEST.
 * Kết quả: results/quy-trinh/<ngày>/ket-qua.json và sheet «Quy trình».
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
const ExcelJS = require(process.env.TEMP + '/qc-xlsx/node_modules/exceljs');
const { Client, BASE, extractToken, parseForm, decodeEntities, isDenied } = require(path.join(repo, 'projects/MTTQ/automation/lib/client.js'));
const { plain } = require(path.join(repo, 'projects/MTTQ/automation/phanquyen/lib/dom.js'));

const MARK = 'QA-AUTOTEST';
const OUT = path.join(repo, 'projects/MTTQ/results/quy-trinh/20261003');
const XLSX = path.join(repo, 'projects/MTTQ/testcases/testcase_MTTQ.xlsx');
const SHEET = 'Quy trình';

function log(m) { console.log(`[${new Date().toISOString().slice(11, 19)}] ${m}`); }
function cut(s, n = 240) { return String(s || '').replace(/\s+/g, ' ').trim().slice(0, n); }
function pick(t, re) { return (t.match(re) || [])[1] || ''; }

const CASES = [
  ['WF01_01', 'WF-01', 'MTTQ chuyển HĐND từ bước phân loại', 'P0', 'MTTQ bấm Chuyển HĐND. Đơn vị đang giữ là HĐND, giai đoạn là phân loại tại HĐND.'],
  ['WF01_02', 'WF-01', 'MTTQ giải quyết ngay bằng Trả kết quả', 'P0', 'MTTQ bấm Trả kết quả. Hồ sơ rời bước phân loại MTTQ, không dừng ở bước phân loại HĐND.'],
  ['WF02_01', 'WF-02', 'HĐND chuyển UBND', 'P0', 'HĐND bấm nút chuyển sang UBND. Đơn vị đang giữ là UBND.'],
  ['WF02_02', 'WF-02', 'HĐND trả lại MTTQ', 'P0', 'HĐND bấm nút trả về MTTQ. Đơn vị đang giữ trở lại MTTQ.'],
  ['WF03_01', 'WF-03', 'UBND tiếp nhận hoặc giao xử lý', 'P0', 'UBND tiếp nhận phần việc hoặc giao sang sở. Đơn vị hoặc giai đoạn đổi theo thao tác giao xử lý.'],
  ['WF04_01', 'WF-04', 'Đơn vị đang giữ cập nhật tiến độ', 'P0', 'Sau khi tiếp nhận, ghi một dòng tiến độ QA-AUTOTEST. Dòng đó hiện lại trên chi tiết.'],
  ['WF05_01', 'WF-05', 'Đơn vị xử lý nộp kết quả', 'P0', 'Nộp nội dung kết quả QA-AUTOTEST. Mở lại hồ sơ vẫn thấy nội dung đó.'],
  ['WF06_01', 'WF-06', 'HĐND xem kết quả và công khai nếu có nút', 'P0', 'HĐND mở được hồ sơ đã có kết quả và đọc được nội dung kết quả. Có nút công khai thì bấm được.'],
  ['WF07_01', 'WF-07', 'Trả lại bước trước có lý do và còn log', 'P0', 'Bấm nút lùi, có ghi chú. Lịch sử thêm mốc mới, mốc cũ không mất, ghi chú nằm trong lịch sử.'],
  ['WF08_01', 'WF-08', 'HĐND tỉnh chuyển Trung ương', 'P0', 'HĐND tỉnh bấm chuyển Trung ương. Giai đoạn hoặc trạng thái có chữ Trung ương.'],
];

function actionsOf(html) {
  const raw = [...String(html).matchAll(/data-action-code="([^"]+)"[^>]*data-action-label="([^"]+)"/g)]
    .map((m) => ({ code: m[1], label: decodeEntities(m[2]) }));
  return [...new Map(raw.map((a) => [a.code + a.label, a])).values()];
}
function stateOf(html) {
  const t = plain(html);
  return {
    donVi: pick(t, /Đơn vị đang xử lý\s+(.{3,90}?)\s+Giai đoạn/),
    giaiDoan: pick(t, /Giai đoạn\s+(.{3,140}?)\s+Trạng thái/),
    trangThai: pick(t, /Trạng thái\s+(.{2,60}?)\s+Hạn xử lý/),
    actions: actionsOf(html),
    text: t,
  };
}
function milestones(html) {
  return decodeEntities(html).split('data-routing-history-id="').slice(1).map((part) => plain(part.slice(0, 900)));
}
async function open(client, id) {
  const res = await client.get(`/admin/Petitions/Detail/${id}`);
  const html = (await res.text()) || '';
  const denied = isDenied(res) || res.status === 404 || /AccessDenied|không tồn tại|không tìm thấy/i.test(plain(html));
  return { status: res.status, html, denied, state: denied ? { donVi: '', giaiDoan: '', trangThai: '', actions: [], text: plain(html) } : stateOf(html) };
}
async function create(client) {
  const page = await client.get('/admin/Petitions/CreateManual');
  if (isDenied(page)) return { ok: false, why: 'form tạo bị chặn' };
  const html = await page.text();
  const fields = parseForm(html);
  const payload = {};
  for (const [n, f] of Object.entries(fields)) {
    if (f.type === 'submit' || f.type === 'button' || f.type === 'file') continue;
    payload[n] = f.value ?? '';
  }
  for (const [n, f] of Object.entries(fields)) {
    if (f.type === 'select' && !payload[n]) {
      const o = f.options?.find((x) => x.value && !/^(tất cả|--|—|chọn)/i.test(x.text.trim()));
      if (o) payload[n] = o.value;
    }
  }
  const stamp = String(Date.now());
  if ('Input.SenderFullName' in payload) payload['Input.SenderFullName'] = `${MARK} Nguyen Van Test`;
  if ('Input.SenderPhone' in payload) payload['Input.SenderPhone'] = '0900000000';
  if ('Input.SenderEmail' in payload) payload['Input.SenderEmail'] = `qa-autotest-${stamp}@example.com`;
  if ('Input.SenderAddress' in payload) payload['Input.SenderAddress'] = `${MARK} dia chi`;
  if ('Input.Content' in payload) payload['Input.Content'] = `${MARK} quy trinh ${stamp}`;
  if ('Input.Proposal' in payload) payload['Input.Proposal'] = `${MARK} kien nghi ${stamp}`;
  const lv = fields['Input.HandlingLevel'];
  const opt = lv?.options?.find((o) => o.value.toUpperCase() === 'TINH') || lv?.options?.find((o) => /tỉnh/i.test(o.text));
  if (opt) payload['Input.HandlingLevel'] = opt.value;
  payload.__RequestVerificationToken = extractToken(html);
  const res = await client.postMultipart('/admin/Petitions/CreateManual', payload, { Referer: `${BASE}/admin/Petitions/CreateManual` });
  const body = await res.text();
  const id = ((res.finalUrl || '').match(/([a-f0-9-]{36})/i) || [])[1];
  const code = (body.match(/KN-\d{8}-[A-F0-9]+/) || [])[0] || '';
  return { ok: Boolean(id), id, code, status: res.status };
}
async function go(client, id, html, code, note) {
  const formHtml = (html.match(/<form\b[\s\S]*?handler=ExecuteTransition[\s\S]*?<\/form>/i) || [])[0] || '';
  const fields = parseForm(formHtml);
  const sel = fields.PrimaryOrganizationUnitId;
  let unit = '';
  if (sel?.type === 'select') {
    const opt = sel.options?.find((o) => /Nông nghiệp/i.test(o.text))
      || sel.options?.find((o) => o.value && !/chọn|tất cả|—/i.test(o.text));
    unit = opt?.value || '';
  }
  const res = await client.postMultipart(`/admin/Petitions/Detail/${id}?handler=ExecuteTransition`, {
    ActionCode: code,
    PrimaryOrganizationUnitId: unit,
    Note: note,
    __RequestVerificationToken: extractToken(html),
  }, { Referer: `${BASE}/admin/Petitions/Detail/${id}` });
  const text = await res.text();
  const url = (res.finalUrl || '').replace(BASE, '');
  const ok = res.status < 400 && !isDenied(res) && !/\?handler=|\/admin\/Error/i.test(url);
  return { ok, status: res.status, url, err: cut(plain(text), 180) };
}

const rows = [];
function add(id, status, bang, thuc) {
  rows.push({ id, trangThai: status, bangChung: cut(bang, 500), thucTe: status === 'Passed' ? '' : cut(thuc || bang, 400) });
  log(`${id} ${status} ${cut(thuc || bang, 160)}`);
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const pass = process.env.MTTQ_QA_PASS;
  if (!pass) throw new Error('Thiếu MTTQ_QA_PASS');
  const users = {
    admin: [process.env.MTTQ_ADMIN_USER || 'admin', process.env.MTTQ_ADMIN_PASS],
    ban: ['QA-AUTOTEST-ban-tinh', pass],
    mttq: ['QA-AT-mttq-tinh', pass],
    hdnd: ['QA-AT-hdnd-tinh', pass],
    ubnd: ['QA-AT-ubnd-tinh', pass],
    so: ['QA-AT-songanh', pass],
  };
  const sessions = {};
  for (const [key, [user, pw]] of Object.entries(users)) {
    const c = new Client(key);
    const login = await c.login(user, pw);
    sessions[key] = c;
    log(`${key} ${user} login=${login.ok}${login.ok ? '' : ' ' + login.reason}`);
    if (key === 'admin' && !login.ok) throw new Error('admin không đăng nhập');
  }
  const admin = sessions.admin;

  function orderFor(state) {
    const s = `${state.donVi} ${state.giaiDoan}`;
    if (/Ban dân chủ/i.test(s)) return ['ban', 'admin'];
    if (/HĐND/i.test(s)) return ['hdnd', 'admin'];
    if (/Sở|ngành/i.test(s)) return ['so', 'ubnd', 'admin'];
    if (/UBND/i.test(s)) return ['ubnd', 'admin'];
    if (/MTTQ/i.test(s)) return ['mttq', 'admin'];
    return ['admin'];
  }
  async function holder(id) {
    const probe = await open(admin, id);
    if (probe.denied) return { key: '', client: admin, detail: probe, viaAdmin: true };
    for (const key of orderFor(probe.state)) {
      if (key === 'admin') return { key: 'admin', client: admin, detail: probe, viaAdmin: true };
      const d = await open(sessions[key], id);
      if (!d.denied) return { key, client: sessions[key], detail: d, viaAdmin: false };
    }
    return { key: 'admin', client: admin, detail: probe, viaAdmin: true };
  }
  async function click(id, re, note) {
    const h = await holder(id);
    const action = h.detail.state.actions.find((a) => re.test(`${a.code} ${a.label}`));
    const before = `${h.detail.state.donVi} | ${h.detail.state.giaiDoan} | ${h.detail.state.trangThai}`;
    const buttons = h.detail.state.actions.map((a) => a.label).join(', ');
    if (!action) return { ok: false, missing: true, before, buttons, actor: h.key, viaAdmin: h.viaAdmin };
    const posted = await go(h.client, id, h.detail.html, action.code, note);
    const afterD = await open(admin, id);
    const after = `${afterD.state.donVi} | ${afterD.state.giaiDoan} | ${afterD.state.trangThai}`;
    return {
      ok: posted.ok && before !== after,
      missing: false,
      posted,
      before,
      after,
      label: action.label,
      code: action.code,
      actor: h.key,
      viaAdmin: h.viaAdmin,
      buttons,
      detail: afterD,
    };
  }

  const made = await create(admin);
  if (!made.ok) throw new Error('Không tạo được hồ sơ QA-AUTOTEST');
  log(`tao ${made.code} ${made.id}`);
  const evidence = { code: made.code, id: made.id, trace: [] };

  const toMttq = await click(made.id, /Gửi MTTQ phân loại/, `${MARK} gui mttq`);
  evidence.trace.push({ step: 'gui-mttq', ...toMttq, detail: undefined });
  if (!toMttq.ok) {
    for (const id of CASES.map((c) => c[0])) add(id, 'Blocked', '', `Không đưa hồ sơ ${made.code} tới MTTQ. Nút: ${toMttq.buttons || ''}.`);
    await finish(evidence);
    return;
  }

  const pShort = await create(admin);
  const shortPrep = pShort.ok ? await click(pShort.id, /Gửi MTTQ phân loại/, `${MARK} gui mttq`) : { ok: false };
  const short = shortPrep.ok ? await click(pShort.id, /Trả kết quả/, `${MARK} giai quyet ngay`) : { ok: false, missing: true, buttons: shortPrep.buttons };
  evidence.short = { code: pShort.code, ...short, detail: undefined };
  if (!pShort.ok) add('WF01_02', 'Blocked', '', 'Không tạo được hồ sơ cho nhánh giải quyết ngay.');
  else if (short.missing) add('WF01_02', 'Failed', '', `Hồ sơ ${pShort.code} ở MTTQ không có nút Trả kết quả. Nút: ${short.buttons || ''}.`);
  else if (!short.viaAdmin && short.actor === 'mttq' && short.ok && !/Phân loại tại HĐND/i.test(short.after) && !/Phân loại tại MTTQ/i.test(short.after.split('|')[1] || '')) {
    add('WF01_02', 'Passed', `Hồ sơ ${pShort.code}: MTTQ bấm «${short.label}». Trước ${short.before}. Sau ${short.after}.`);
  } else if (short.ok && /Phân loại tại HĐND/i.test(short.after)) {
    add('WF01_02', 'Failed', '', `Hồ sơ ${pShort.code} bấm «${short.label}» nhưng vẫn vào phân loại HĐND. Sau ${short.after}.`);
  } else if (short.actor !== 'mttq') {
    add('WF01_02', 'Failed', '', `Nút «${short.label || 'Trả kết quả'}» không do MTTQ bấm được. Actor=${short.actor}. Sau ${short.after || ''}.`);
  } else add('WF01_02', 'Failed', '', `Hồ sơ ${pShort.code} Trả kết quả HTTP ${short.posted?.status}. Sau ${short.after || short.before}.`);

  const toHdnd = await click(made.id, /Chuyển HĐND/, `${MARK} chuyen hdnd`);
  evidence.trace.push({ step: 'hdnd', ...toHdnd, detail: undefined });
  if (toHdnd.ok && toHdnd.actor === 'mttq' && /HĐND/i.test(toHdnd.after)) {
    add('WF01_01', 'Passed', `Hồ sơ ${made.code}: MTTQ bấm «${toHdnd.label}». Sau ${toHdnd.after}.`);
  } else if (toHdnd.missing) add('WF01_01', 'Failed', '', `Ở bước MTTQ không có nút Chuyển HĐND. Nút: ${toHdnd.buttons}.`);
  else add('WF01_01', 'Failed', '', `Actor=${toHdnd.actor}. Trước ${toHdnd.before}. Sau ${toHdnd.after}. HTTP ${toHdnd.posted?.status}.`);

  const pBack = await create(admin);
  let back = { ok: false };
  if (pBack.ok) {
    await click(pBack.id, /Gửi MTTQ phân loại/, `${MARK} gui mttq`);
    await click(pBack.id, /Chuyển HĐND/, `${MARK} chuyen hdnd`);
    const h = await holder(pBack.id);
    const backBtn = h.detail.state.actions.find((a) => /trả|quay/i.test(a.label) && /MTTQ/i.test(a.label));
    evidence.backButtons = h.detail.state.actions.map((a) => a.label);
    if (!backBtn) back = { ok: false, missing: true, buttons: evidence.backButtons.join(', '), actor: h.key, before: `${h.detail.state.donVi} | ${h.detail.state.giaiDoan}` };
    else back = await click(pBack.id, new RegExp(backBtn.label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), `${MARK} tra lai mttq`);
  }
  evidence.back = { code: pBack.code, ...back, detail: undefined };
  if (!pBack.ok) add('WF02_02', 'Blocked', '', 'Không tạo được hồ sơ cho nhánh trả lại.');
  else if (back.missing) add('WF02_02', 'Failed', '', `HĐND không có nút trả MTTQ. Nút: ${back.buttons}.`);
  else if (back.ok && back.actor === 'hdnd' && /MTTQ/i.test(back.after) && !/HĐND/i.test(back.after.split('|')[0] || '')) {
    add('WF02_02', 'Passed', `Hồ sơ ${pBack.code}: HĐND bấm «${back.label}». Sau ${back.after}.`);
  } else add('WF02_02', 'Failed', '', `Actor=${back.actor}. Sau ${back.after || ''}. HTTP ${back.posted?.status}.`);

  const toUbnd = await click(made.id, /UBND/, `${MARK} chuyen ubnd`);
  evidence.trace.push({ step: 'ubnd', ...toUbnd, detail: undefined });
  if (toUbnd.ok && toUbnd.actor === 'hdnd' && /UBND/i.test(toUbnd.after)) {
    add('WF02_01', 'Passed', `Hồ sơ ${made.code}: HĐND bấm «${toUbnd.label}». Sau ${toUbnd.after}.`);
  } else if (toUbnd.missing) add('WF02_01', 'Failed', '', `Ở HĐND không có nút chuyển UBND. Nút: ${toUbnd.buttons}.`);
  else add('WF02_01', 'Failed', '', `Actor=${toUbnd.actor}. Trước ${toUbnd.before}. Sau ${toUbnd.after}.`);

  const ub = await holder(made.id);
  const assignBtn = ub.detail.state.actions.find((a) => /giao|sở|tiếp nhận/i.test(a.label));
  let assigned = null;
  if (assignBtn && ub.key === 'ubnd') assigned = await click(made.id, new RegExp(assignBtn.label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), `${MARK} giao xu ly`);
  const startForm = (ub.detail.html.match(/<form\b[\s\S]*?handler=StartAssignment[\s\S]*?<\/form>/i) || [])[0] || '';
  let started = null;
  if (!assigned?.ok && startForm && ub.key === 'ubnd') {
    const assignmentId = (startForm.match(/name="AssignmentId"[^>]*value="([^"]+)"/) || [])[1] || '';
    const res = await ub.client.postMultipart(`/admin/Petitions/Detail/${made.id}?handler=StartAssignment`, {
      AssignmentId: assignmentId,
      __RequestVerificationToken: extractToken(ub.detail.html),
    }, { Referer: `${BASE}/admin/Petitions/Detail/${made.id}` });
    const after = await open(admin, made.id);
    started = { status: res.status, after: `${after.state.donVi} | ${after.state.giaiDoan} | ${after.state.trangThai}`, changed: after.state.trangThai !== ub.detail.state.trangThai || after.state.giaiDoan !== ub.detail.state.giaiDoan };
  }
  evidence.assign = { actor: ub.key, buttons: ub.detail.state.actions.map((a) => a.label), assigned: assigned && { label: assigned.label, after: assigned.after, ok: assigned.ok }, started };
  if (ub.key !== 'ubnd') add('WF03_01', 'Failed', '', `Hồ sơ ${made.code} đang ở «${ub.detail.state.donVi}» / «${ub.detail.state.giaiDoan}» nhưng tài khoản UBND không mở được. Actor mở được là ${ub.key}.`);
  else if (assigned?.ok) add('WF03_01', 'Passed', `Hồ sơ ${made.code}: UBND bấm «${assigned.label}». Sau ${assigned.after}.`);
  else if (started && started.status < 400) add('WF03_01', 'Passed', `Hồ sơ ${made.code}: UBND bấm Tiếp nhận, HTTP ${started.status}. Sau ${started.after}.`);
  else add('WF03_01', 'Failed', '', `UBND không giao hoặc tiếp nhận được. Nút: ${ub.detail.state.actions.map((a) => a.label).join(', ') || 'không có'}.`);

  const handed = await click(made.id, /Giao sở|giao sở/i, `${MARK} giao so nong nghiep`);
  evidence.handSo = { ok: handed.ok, actor: handed.actor, after: handed.after, label: handed.label, buttons: handed.buttons };
  let progHolder = await holder(made.id);
  if (/handler=StartAssignment/.test(progHolder.detail.html)) {
    const formStart = (progHolder.detail.html.match(/<form\b[\s\S]*?handler=StartAssignment[\s\S]*?<\/form>/i) || [])[0] || '';
    const assignmentId = (formStart.match(/name="AssignmentId"[^>]*value="([^"]+)"/) || [])[1] || '';
    await progHolder.client.postMultipart(`/admin/Petitions/Detail/${made.id}?handler=StartAssignment`, {
      AssignmentId: assignmentId,
      __RequestVerificationToken: extractToken(progHolder.detail.html),
    }, { Referer: `${BASE}/admin/Petitions/Detail/${made.id}` });
    progHolder = await holder(made.id);
  }
  const progForms = [...String(progHolder.detail.html).matchAll(/<form\b[\s\S]*?<\/form>/gi)].map((m) => m[0]);
  const progForm = progForms.find((f) => /tiến độ/i.test(plain(f)) && /textarea/i.test(f)) || '';
  const fields = parseForm(progForm);
  const noteName = Object.keys(fields).find((n) => fields[n].type === 'textarea' || /content|note|progress/i.test(n));
  const handler = (progForm.match(/handler=([A-Za-z0-9_]+)/) || [])[1];
  let wrote = false;
  if (noteName && handler && handler !== 'StartAssignment' && progHolder.key !== 'admin') {
    const body = { __RequestVerificationToken: extractToken(progHolder.detail.html) };
    for (const [n, f] of Object.entries(fields)) if (f.type !== 'submit' && f.type !== 'button') body[n] = f.value || '';
    body[noteName] = `${MARK} tien do wf`;
    await progHolder.client.postMultipart(`/admin/Petitions/Detail/${made.id}?handler=${handler}`, body, { Referer: `${BASE}/admin/Petitions/Detail/${made.id}` });
    const again = await open(admin, made.id);
    wrote = again.state.text.includes(`${MARK} tien do wf`);
  }
  evidence.progress = { actor: progHolder.key, handler, noteName, wrote };
  if (wrote) add('WF04_01', 'Passed', `Hồ sơ ${made.code}: ${progHolder.key} ghi «${MARK} tien do wf» và dòng hiện lại trên chi tiết.`);
  else add('WF04_01', 'Failed', '', `Chưa ghi được tiến độ. Actor=${progHolder.key}, ô «${noteName || 'không có'}», handler «${handler || 'không có'}».`);

  const resHolder = await holder(made.id);
  const resultForm = [...String(resHolder.detail.html).matchAll(/<form\b[\s\S]*?<\/form>/gi)].map((m) => m[0]).find((f) => /handler=UpsertPetitionResult/i.test(f));
  let resultSeen = false;
  let resultStatus = 0;
  if (resultForm && resHolder.key !== 'admin') {
    const parsed = parseForm(resultForm);
    const body = { __RequestVerificationToken: extractToken(resHolder.detail.html) };
    for (const [n, f] of Object.entries(parsed)) if (f.type !== 'submit' && f.type !== 'button' && f.type !== 'file') body[n] = f.value || '';
    const textName = Object.keys(parsed).find((n) => parsed[n].type === 'textarea' || /content|result|reply/i.test(n));
    if (textName) body[textName] = `${MARK} ket qua wf`;
    const res = await resHolder.client.postMultipart(`/admin/Petitions/Detail/${made.id}?handler=UpsertPetitionResult`, body, { Referer: `${BASE}/admin/Petitions/Detail/${made.id}` });
    resultStatus = res.status;
    const again = await open(admin, made.id);
    resultSeen = again.state.text.includes(`${MARK} ket qua wf`);
  }
  evidence.result = { actor: resHolder.key, hasForm: Boolean(resultForm), resultStatus, resultSeen };
  if (resultSeen) add('WF05_01', 'Passed', `Hồ sơ ${made.code}: ${resHolder.key} nộp «${MARK} ket qua wf». Mở lại vẫn thấy nội dung.`);
  else add('WF05_01', 'Failed', '', `Chưa nộp được kết quả. Actor=${resHolder.key}, có form=${Boolean(resultForm)}, HTTP ${resultStatus}.`);

  const hdndView = await open(sessions.hdnd, made.id);
  const seesResult = !hdndView.denied && hdndView.state.text.includes(`${MARK} ket qua wf`);
  let publicOk = false;
  let publicNote = 'không có nút công khai';
  if (!hdndView.denied && /SetVisibilityPublic|SetPetitionResultPublic|công khai/i.test(hdndView.html)) {
    const handlerName = /handler=SetPetitionResultPublic/.test(hdndView.html) ? 'SetPetitionResultPublic' : 'SetVisibilityPublic';
    const res = await sessions.hdnd.postForm(`/admin/Petitions/Detail/${made.id}?handler=${handlerName}`, {
      VisibilityPublic: 'true',
      __RequestVerificationToken: extractToken(hdndView.html),
    }, { Referer: `${BASE}/admin/Petitions/Detail/${made.id}` });
    publicOk = res.status < 400 && !isDenied(res);
    publicNote = `công khai HTTP ${res.status}`;
  }
  evidence.hdnd = { denied: hdndView.denied, seesResult, publicOk, publicNote };
  if (hdndView.denied) add('WF06_01', 'Failed', '', `HĐND không mở được hồ sơ ${made.code}.`);
  else if (seesResult) add('WF06_01', 'Passed', `HĐND đọc được kết quả trên ${made.code}. ${publicNote}${publicOk ? ', bấm được.' : '.'}`);
  else add('WF06_01', 'Failed', '', `HĐND mở hồ sơ nhưng không thấy nội dung kết quả. ${publicNote}.`);

  const pReturn = await create(admin);
  let returned = { ok: false };
  if (pReturn.ok) {
    await click(pReturn.id, /Gửi MTTQ phân loại/, `${MARK} gui mttq`);
    await click(pReturn.id, /Chuyển HĐND/, `${MARK} chuyen hdnd`);
    const beforeOpen = await open(admin, pReturn.id);
    const beforeCount = milestones(beforeOpen.html).length;
    const h = await holder(pReturn.id);
    const backward = h.detail.state.actions.find((a) => {
      const m = a.code.match(/^B(\d+)_B(\d+)$/);
      return m && Number(m[2]) < Number(m[1]);
    }) || h.detail.state.actions.find((a) => /quay|trả/i.test(a.label));
    if (!backward) returned = { ok: false, missing: true, buttons: h.detail.state.actions.map((a) => `${a.code}:${a.label}`).join(', ') };
    else {
      const note = `${MARK} ly do tra buoc`;
      returned = await click(pReturn.id, new RegExp(backward.label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), note);
      const afterOpen = await open(admin, pReturn.id);
      const marks = milestones(afterOpen.html);
      returned.historyGrew = marks.length > beforeCount;
      returned.noteKept = marks.some((x) => x.includes(note)) || afterOpen.state.text.includes(note);
      returned.oldKept = beforeCount === 0 || marks.length >= beforeCount;
    }
  }
  evidence.return = { code: pReturn.code, label: returned.label, actor: returned.actor, after: returned.after, historyGrew: returned.historyGrew, noteKept: returned.noteKept };
  if (!pReturn.ok) add('WF07_01', 'Blocked', '', 'Không tạo được hồ sơ cho trả bước.');
  else if (returned.missing) add('WF07_01', 'Failed', '', `Không có nút lùi. Nút: ${returned.buttons}.`);
  else if (returned.ok && returned.historyGrew && returned.noteKept && returned.actor !== 'admin') {
    add('WF07_01', 'Passed', `Hồ sơ ${pReturn.code}: ${returned.actor} bấm «${returned.label}». Lịch sử tăng và còn ghi chú. Sau ${returned.after}.`);
  } else add('WF07_01', 'Failed', '', `Actor=${returned.actor}, lịch sử tăng=${Boolean(returned.historyGrew)}, còn ghi chú=${Boolean(returned.noteKept)}. Sau ${returned.after || ''}.`);

  let central = { ok: false, missing: true, buttons: '' };
  for (let i = 0; i < 8; i += 1) {
    const h = await holder(made.id);
    const btn = h.detail.state.actions.find((a) => /Trung ương/i.test(a.label));
    evidence.trace.push({ step: `tim-tw-${i}`, actor: h.key, stage: h.detail.state.giaiDoan, buttons: h.detail.state.actions.map((a) => a.label) });
    if (btn) {
      central = await click(made.id, /Trung ương/, `${MARK} chuyen trung uong`);
      break;
    }
    const forward = h.detail.state.actions.find((a) => /giao|sở/i.test(a.label)) || h.detail.state.actions.find((a) => {
      const m = a.code.match(/^B(\d+)_B(\d+)$/);
      return m && Number(m[2]) > Number(m[1]);
    });
    if (!forward) {
      central = { ok: false, missing: true, buttons: h.detail.state.actions.map((a) => a.label).join(', '), before: h.detail.state.giaiDoan };
      break;
    }
    const stepped = await click(made.id, new RegExp(forward.label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), `${MARK} di tiep`);
    if (!stepped.ok) {
      central = { ok: false, missing: false, buttons: forward.label, after: stepped.after, posted: stepped.posted };
      break;
    }
  }
  evidence.central = { label: central.label, actor: central.actor, after: central.after, ok: central.ok };
  if (central.ok && central.actor === 'hdnd' && /Trung ương/i.test(central.after || '')) {
    add('WF08_01', 'Passed', `Hồ sơ ${made.code}: HĐND bấm «${central.label}». Sau ${central.after}.`);
  } else if (central.missing) add('WF08_01', 'Failed', '', `Đi hết các nút tiến mà không thấy Chuyển Trung ương. Dừng ở «${central.before || central.buttons || ''}».`);
  else add('WF08_01', 'Failed', '', `Actor=${central.actor || '?'}. Sau ${central.after || ''}. Nút «${central.label || central.buttons || ''}».`);

  await finish(evidence);
}

async function finish(evidence) {
  const byId = new Map(rows.map((r) => [r.id, r]));
  for (const [id] of CASES) if (!byId.has(id)) add(id, 'Blocked', '', 'Case không được chạy tới.');
  fs.writeFileSync(path.join(OUT, 'ket-qua.json'), JSON.stringify({ at: new Date().toISOString(), base: BASE, rows, evidence }, null, 2));
  const count = rows.reduce((a, r) => { a[r.trangThai] = (a[r.trangThai] || 0) + 1; return a; }, {});
  log(JSON.stringify(count));

  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(XLSX);
  const old = wb.getWorksheet(SHEET);
  if (old) wb.removeWorksheet(old.id);
  const ws = wb.addWorksheet(SHEET, { views: [{ state: 'frozen', ySplit: 1 }] });
  const headers = ['ID', 'Mã chức năng', 'Tên Test Case', 'Độ ưu tiên', 'Kết quả mong đợi', 'Trạng thái', 'Bằng chứng', 'Thực tế'];
  ws.addRow(headers);
  ws.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
  ws.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F4E79' } };
  for (const [id, code, name, priority, expected] of CASES) {
    const r = byId.get(id) || { trangThai: 'Blocked', bangChung: '', thucTe: '' };
    ws.addRow([id, code, name, priority, expected, r.trangThai, r.bangChung, r.thucTe]);
  }
  ws.columns.forEach((col) => { col.width = 36; });
  await wb.xlsx.writeFile(XLSX);

  const dir = fs.readdirSync(repo);
  const listName = dir.find((f) => f.endsWith('.xlsx') && f.startsWith('Danh'));
  if (listName) {
    const book = new ExcelJS.Workbook();
    await book.xlsx.readFile(path.join(repo, listName));
    const sheet = book.getWorksheet('Chức năng');
    const group = {
      'WF-01': ['WF01_01', 'WF01_02'],
      'WF-02': ['WF02_01', 'WF02_02'],
      'WF-03': ['WF03_01'],
      'WF-04': ['WF04_01'],
      'WF-05': ['WF05_01'],
      'WF-06': ['WF06_01'],
      'WF-07': ['WF07_01'],
      'WF-08': ['WF08_01'],
    };
    sheet.eachRow((row) => {
      const code = String(row.getCell(2).value || '').trim();
      const ids = group[code];
      if (!ids) return;
      const statuses = ids.map((id) => byId.get(id)?.trangThai);
      const test = statuses.every((s) => s === 'Passed') ? 'Done' : 'Doing';
      row.getCell(8).value = test;
    });
    await book.xlsx.writeFile(path.join(repo, listName));
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
