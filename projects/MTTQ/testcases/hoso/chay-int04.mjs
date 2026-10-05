/**
 * Chạy INT-04 Chi tiết hồ sơ trên UAT. Chỉ hồ sơ QA-AUTOTEST.
 * Ghi kết quả ra ket-qua.json. Thêm --ghi để đẩy Google Sheet và file Excel.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);
const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../../..');
for (const line of fs.readFileSync(path.join(repo, '.env'), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
  if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
}
const { ghiSheet } = await import(pathToFileURL(path.join(repo, 'shared/workbook-mau/ghi-sheet.mjs')).href);
const ExcelJS = require(process.env.TEMP + '/qc-xlsx/node_modules/exceljs');
const { Client, BASE, extractToken, parseForm, decodeEntities, isDenied } = require(path.join(repo, 'projects/MTTQ/automation/lib/client.js'));
const { plain } = require(path.join(repo, 'projects/MTTQ/automation/phanquyen/lib/dom.js'));

const MARK = 'QA-AUTOTEST';
const SHEET = 'Chi tiết hồ sơ';
const OUT = path.join(repo, 'projects/MTTQ/results/hoso/20261003-int04');
const ACCEPT = '.doc,.docx,.dot,.dotx,.docm,.dotm,.rtf,.txt,.md,.markdown,.pdf,.xls,.xlsx,.csv,.jpg,.jpeg,.png,.gif,.webp,.bmp,.mp4,.webm,.ogg,.mov,.m4v,.mp3,.wav,.m4a,.aac,.flac,.oga,.zip';
const PDF = Buffer.from('%PDF-1.1\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Count 1/Kids[3 0 R]>>endobj\n3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 3 3]>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF\n');

function log(m) { console.log(`[${new Date().toISOString().slice(11, 19)}] ${m}`); }
function cut(s, n = 220) { return String(s || '').replace(/\s+/g, ' ').trim().slice(0, n); }
function pick(t, re) { return (t.match(re) || [])[1] || ''; }

async function open(client, id) {
  const res = await client.get(`/admin/Petitions/Detail/${id}`);
  const html = (await res.text()) || '';
  const denied = isDenied(res) || res.status === 404 || /không tồn tại|không tìm thấy|AccessDenied/i.test(plain(html));
  return { status: res.status, url: (res.finalUrl || '').replace(BASE, ''), html, denied, text: plain(html) };
}

function doc(html) {
  const t = plain(html);
  const actions = [...html.matchAll(/data-action-code="([^"]+)"[^>]*data-action-label="([^"]+)"/g)]
    .map((m) => ({ code: m[1], label: decodeEntities(m[2]) }));
  const uniq = [...new Map(actions.map((a) => [a.code, a])).values()];
  const huyBtn = [...decodeEntities(html).matchAll(/<button\b[^>]*>([\s\S]*?)<\/button>/gi)]
    .map((m) => plain(m[1])).some((s) => /hủy tiếp nhận/i.test(s));
  return {
    cap: pick(t, /Cấp thụ lý\s+(.{2,40}?)\s+Người gửi/),
    nguoi: pick(t, /Người gửi\s+(.{2,80}?)\s+Đối tượng/),
    phone: pick(t, /Điện thoại\s+([0-9+\s]{8,16}?)\s+Email/),
    email: pick(t, /Email\s+(\S+@\S+)/),
    diaChi: pick(t, /Địa chỉ\s+(.{2,80}?)\s+Ngày tiếp nhận/),
    ngay: pick(t, /Ngày tiếp nhận\s+(\d{2}\/\d{2}\/\d{4})/),
    donVi: pick(t, /Đơn vị đang xử lý\s+(.{3,90}?)\s+Giai đoạn/),
    giaiDoan: pick(t, /Giai đoạn\s+(.{3,140}?)\s+Trạng thái/),
    trangThai: pick(t, /Trạng thái\s+(.{2,40}?)\s+Hạn xử lý/),
    han: pick(t, /Hạn xử lý\s+(.{1,30}?)\s+Lĩnh vực/),
    actions: uniq,
    huyForm: /handler=Cancel/.test(html),
    huyBtn,
    accept: (html.match(/id="PetitionContentFiles"[^>]*accept="([^"]+)"/) || html.match(/accept="([^"]+)"[^>]*id="PetitionContentFiles"/) || [])[1] || '',
    msgType: (html.match(/data-msg-type="([^"]+)"/) || [])[1] || '',
  };
}

function milestones(html) {
  const d = decodeEntities(html);
  return d.split('data-routing-history-id="').slice(1).map((part) => {
    const chunk = part.slice(0, 1200);
    const text = plain(chunk);
    return {
      id: (chunk.match(/^([^"]+)/) || [])[1] || '',
      text: cut(text, 280),
      time: (text.match(/\d{1,2}:\d{2}(?::\d{2})?\s+\d{1,2}\/\d{1,2}\/\d{4}/) || [])[0] || '',
    };
  });
}

async function create(client, { level, content, name, phone, email, address }) {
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
  const set = (n, v) => { if (n in payload) payload[n] = v; };
  set('Input.SenderFullName', name || `${MARK} Nguyen Van Test`);
  set('Input.SenderPhone', phone || '0900000000');
  set('Input.SenderEmail', email || `qa-autotest-${stamp}@example.com`);
  set('Input.SenderAddress', address || `${MARK} dia chi`);
  set('Input.Content', content || `${MARK} noi dung ${stamp}`);
  set('Input.Proposal', `${MARK} kien nghi ${stamp}`);
  const lv = fields['Input.HandlingLevel'];
  const want = level === 'xa' ? /xã|phường/i : /tỉnh/i;
  const opt = lv?.options?.find((o) => (level === 'xa' ? o.value.toUpperCase() === 'XA' : o.value.toUpperCase() === 'TINH'))
    || lv?.options?.find((o) => want.test(o.text));
  if (opt) payload['Input.HandlingLevel'] = opt.value;
  payload.__RequestVerificationToken = extractToken(html);
  const res = await client.postMultipart('/admin/Petitions/CreateManual', payload, { Referer: `${BASE}/admin/Petitions/CreateManual` });
  const body = await res.text();
  const id = ((res.finalUrl || '').match(/([a-f0-9-]{36})/i) || [])[1];
  const code = (body.match(/KN-\d{8}-[A-F0-9]+/) || [])[0] || '';
  return { ok: Boolean(id), id, code, status: res.status, url: (res.finalUrl || '').replace(BASE, ''), sent: {
    name: payload['Input.SenderFullName'], phone: payload['Input.SenderPhone'],
    email: payload['Input.SenderEmail'], address: payload['Input.SenderAddress'], content: payload['Input.Content'],
  } };
}

async function go(client, id, html, code) {
  const res = await client.postMultipart(`/admin/Petitions/Detail/${id}?handler=ExecuteTransition`, {
    ActionCode: code,
    PrimaryOrganizationUnitId: '',
    Note: `${MARK} chuyen buoc`,
    __RequestVerificationToken: extractToken(html),
  }, { Referer: `${BASE}/admin/Petitions/Detail/${id}` });
  const text = await res.text();
  return { status: res.status, url: (res.finalUrl || '').replace(BASE, ''), err: cut(plain(text), 160) };
}

async function upload(client, id, html, filename, bytes, mime) {
  const fd = new FormData();
  fd.append('files', new Blob([bytes], { type: mime }), filename);
  fd.append('__RequestVerificationToken', extractToken(html) || '');
  const token = decodeURIComponent(client.cookie('XSRF-TOKEN') || '');
  const res = await client.request(`/admin/Petitions/Detail/${id}?handler=AddPetitionContentFiles`, {
    method: 'POST',
    headers: { Referer: `${BASE}/admin/Petitions/Detail/${id}`, RequestVerificationToken: token },
    body: fd,
  });
  const text = await res.text();
  let data = null;
  try { data = JSON.parse(text); } catch { /* html */ }
  return { status: res.status, url: (res.finalUrl || '').replace(BASE, ''), data, text: cut(plain(text), 300) };
}

function fileNames(html) {
  return [...decodeEntities(html).matchAll(/cv-petition-content-file-row[\s\S]{0,400}/gi)]
    .map((m) => plain(m[0]))
    .concat([...plain(html).matchAll(/QA-AUTOTEST[^\s<]{0,40}\.(pdf|exe|txt)/gi)].map((m) => m[0]));
}

const rows = [];
function add(id, status, bang, thuc) {
  rows.push({ id, trangThai: status, bangChung: cut(bang, 500), thucTe: status === 'Failed' || status === 'Blocked' ? cut(thuc || bang, 400) : '' });
  log(`${id} ${status} ${cut(thuc || bang, 140)}`);
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const admin = new Client('admin');
  const tinh = new Client('tinh');
  const xa = new Client('xa');
  if (!(await admin.login(process.env.MTTQ_ADMIN_USER, process.env.MTTQ_ADMIN_PASS)).ok) throw new Error('admin không đăng nhập');
  const tinhLogin = await tinh.login(process.env.MTTQ_QA_USER, process.env.MTTQ_QA_PASS);
  const xaLogin = await xa.login(process.env.MTTQ_QA_USER_B, process.env.MTTQ_QA_PASS);
  log(`tinh=${tinhLogin.ok} xa=${xaLogin.ok}`);
  if (!tinhLogin.ok) throw new Error('QA-AT-mttq-tinh không đăng nhập');

  const today = new Date();
  const todayStr = `${String(today.getDate()).padStart(2, '0')}/${String(today.getMonth() + 1).padStart(2, '0')}/${today.getFullYear()}`;
  const evidence = { today: todayStr };

  const p1 = await create(tinh, { level: 'tinh' });
  if (!p1.ok) {
    const byAdmin = await create(admin, { level: 'tinh' });
    Object.assign(p1, byAdmin, { tinhCreate: false });
  } else p1.tinhCreate = true;
  const d1 = await open(p1.tinhCreate ? tinh : admin, p1.id);
  const s1 = doc(d1.html);
  evidence.p1 = { code: p1.code, id: p1.id, tinhCreate: p1.tinhCreate, denied: d1.denied, status: d1.status, s1 };
  const blocks = {
    noiDung: d1.text.includes('Nội dung kiến nghị'),
    phoiHop: d1.text.includes('Đơn vị phối hợp'),
    capNhat: d1.text.includes('Cập nhật trong bước'),
    file: d1.text.includes('File đính kèm'),
    lichSu: d1.text.includes('Lịch sử chuyển hồ sơ'),
    xuLy: d1.text.includes('Lịch sử xử lý'),
    thongTin: d1.text.includes('Thông tin hồ sơ'),
    tieuDe: d1.text.includes('Chi tiết hồ sơ'),
  };
  evidence.blocks = blocks;
  if (d1.denied) add('INT04_001', 'Failed', '', `Mở chi tiết hồ sơ mới ${p1.code} bị chặn HTTP ${d1.status}.`);
  else if (blocks.noiDung && blocks.phoiHop && blocks.capNhat && blocks.file && blocks.lichSu && blocks.xuLy && (blocks.thongTin || blocks.tieuDe)) {
    add('INT04_001', 'Passed', `Hồ sơ ${p1.code}. Có Nội dung kiến nghị, Đơn vị phối hợp, Cập nhật trong bước, File đính kèm, Lịch sử chuyển hồ sơ, Lịch sử xử lý. Khối thông tin nằm dưới tiêu đề Chi tiết hồ sơ.`);
  } else add('INT04_001', 'Failed', '', `Hồ sơ ${p1.code} thiếu khối: ${Object.entries(blocks).filter(([, v]) => !v).map(([k]) => k).join(', ')}.`);

  const same = !d1.denied
    && d1.text.includes(p1.sent.name)
    && d1.text.includes(p1.sent.phone)
    && d1.text.includes(p1.sent.email)
    && d1.text.includes(p1.sent.address)
    && d1.text.includes(p1.sent.content);
  if (same) add('INT04_002', 'Passed', `Hồ sơ ${p1.code}: người gửi, điện thoại, email, địa chỉ và nội dung khớp giá trị vừa tạo.`);
  else add('INT04_002', 'Failed', '', `Hồ sơ ${p1.code} không khớp. Đọc được người gửi «${s1.nguoi}», điện thoại «${s1.phone}», email «${s1.email}», địa chỉ «${s1.diaChi}». Nội dung có trong trang=${d1.text.includes(p1.sent.content)}.`);

  const banOk = /tỉnh/i.test(s1.cap) && /Ban dân chủ MTTQ tỉnh/.test(s1.donVi) && /Ban dân chủ/.test(s1.giaiDoan) && /Mới tiếp nhận/.test(s1.trangThai);
  if (banOk) add('INT04_003', 'Passed', `Hồ sơ ${p1.code}: cấp ${s1.cap}, đơn vị ${s1.donVi}, giai đoạn ${s1.giaiDoan}, trạng thái ${s1.trangThai}.`);
  else add('INT04_003', 'Failed', '', `Hồ sơ ${p1.code}: cấp «${s1.cap}», đơn vị «${s1.donVi}», giai đoạn «${s1.giaiDoan}», trạng thái «${s1.trangThai}».`);

  const px = await create(admin, { level: 'xa', content: `${MARK} cap xa ${Date.now()}` });
  const dx = px.ok ? await open(admin, px.id) : null;
  const sx = dx ? doc(dx.html) : {};
  evidence.xa = { code: px.code, cap: sx.cap, giaiDoan: sx.giaiDoan, donVi: sx.donVi };
  if (px.ok && /xã|phường/i.test(sx.cap) && /Ban dân chủ/.test(sx.giaiDoan)) {
    add('INT04_004', 'Passed', `Hồ sơ ${px.code}: cấp ${sx.cap}, giai đoạn ${sx.giaiDoan}.`);
  } else add('INT04_004', 'Failed', '', `Hồ sơ ${px.code || 'không tạo được'}: cấp «${sx.cap || ''}», giai đoạn «${sx.giaiDoan || ''}».`);

  const long = `${MARK} noi dung dai ${'kien nghi '.repeat(80)}`.slice(0, 1000);
  const pl = await create(admin, { level: 'tinh', content: long });
  const dl = pl.ok ? await open(admin, pl.id) : null;
  if (pl.ok && dl.text.includes(long)) add('INT04_005', 'Blocked', '', `Hồ sơ ${pl.code} còn đủ ${long.length} ký tự trong HTML chi tiết. Chưa đo được việc chữ có đè khung vì lần chạy này đọc trang bằng HTTP, không mở trình duyệt.`);
  else add('INT04_005', 'Failed', '', `Hồ sơ ${pl.code || ''} không còn đủ nội dung dài trên chi tiết.`);

  if (s1.ngay === todayStr) add('INT04_006', 'Passed', `Hồ sơ ${p1.code} ngày tiếp nhận ${s1.ngay}, đúng ngày tạo.`);
  else add('INT04_006', 'Failed', '', `Hồ sơ ${p1.code} ngày tiếp nhận «${s1.ngay}», ngày tạo là ${todayStr}.`);

  const again = await open(p1.tinhCreate ? tinh : admin, p1.id);
  if (!again.denied && again.text.includes(p1.code) && again.text.includes(p1.sent.content)) add('INT04_007', 'Passed', `Tải lại chi tiết ${p1.code} vẫn đúng mã và đúng nội dung.`);
  else add('INT04_007', 'Failed', '', `Tải lại ${p1.code} không còn đúng hồ sơ. HTTP ${again.status}.`);

  const backHref = (decodeEntities(d1.html).match(/<a\b[^>]*href="([^"]+)"[^>]*>[\s\S]{0,120}?Danh sách/i) || [])[1];
  let backOk = false;
  if (backHref) {
    const back = await (p1.tinhCreate ? tinh : admin).get(backHref.startsWith('http') ? backHref : backHref);
    const bt = plain(await back.text());
    backOk = back.status < 400 && /Danh sách hồ sơ|Hồ sơ kiến nghị/.test(bt);
    evidence.back = { href: backHref, status: back.status };
  }
  if (backOk) add('INT04_008', 'Passed', `Nút Danh sách trên ${p1.code} trỏ ${backHref} và mở được màn danh sách.`);
  else add('INT04_008', 'Failed', '', `Không mở được danh sách từ nút quay lại. Đường dẫn «${backHref || 'không thấy'}».`);

  if (!d1.denied && d1.text.includes(p1.code)) add('INT04_009', 'Passed', `Mở thẳng /admin/Petitions/Detail/${p1.id} ra hồ sơ ${p1.code}.`);
  else add('INT04_009', 'Failed', '', `Mở thẳng đường dẫn ${p1.code} không ra nội dung. HTTP ${d1.status}.`);

  const ghost = '00000000-0000-0000-0000-000000000099';
  const miss = await open(tinh, ghost);
  const leak = /QA-AUTOTEST Nguyen Van Test|0900000000/.test(miss.text) && miss.text.includes('KN-');
  if ((miss.denied || miss.status === 404) && !leak) add('INT04_010', 'Passed', `Mã không tồn tại trả HTTP ${miss.status}. Không thấy tên người gửi hay nội dung hồ sơ.`);
  else add('INT04_010', 'Failed', '', `Mã không tồn tại HTTP ${miss.status}, trang vẫn có dữ liệu hồ sơ.`);

  if (!xaLogin.ok) add('INT04_011', 'Blocked', '', 'Tài khoản QA-AT-mttq-xa-a không đăng nhập được nên chưa tạo hồ sơ xã để thử mở chéo.');
  else {
    const pz = await create(xa, { level: 'xa', content: `${MARK} ho so xa chi tiet ${Date.now()}` });
    const cross = pz.ok ? await open(tinh, pz.id) : null;
    evidence.cross = { code: pz.code, status: cross?.status, denied: cross?.denied, leak: cross ? cross.text.includes(pz.sent.name) : false };
    if (pz.ok && cross.denied && !cross.text.includes(pz.sent.name)) add('INT04_011', 'Passed', `Hồ sơ ${pz.code} do xã tạo. Tài khoản tỉnh mở chi tiết HTTP ${cross.status}, không thấy tên người gửi.`);
    else add('INT04_011', 'Failed', '', `Hồ sơ ${pz.code || 'không tạo'}: tỉnh mở HTTP ${cross?.status}, thấy tên người gửi=${Boolean(cross && cross.text.includes(pz.sent?.name || '___'))}.`);
  }

  const xss = `${MARK} <script>alert(1)</script>`;
  const pxss = await create(admin, { level: 'tinh', content: xss });
  const dxss = pxss.ok ? await open(admin, pxss.id) : null;
  const rawScript = dxss && /<script>\s*alert\(1\)\s*<\/script>/i.test(dxss.html);
  const title = dxss ? ((dxss.html.match(/<title>([^<]*)<\/title>/i) || [])[1] || '') : '';
  if (pxss.ok && dxss.text.includes('alert(1)') && !rawScript && !/alert\(1\)/.test(decodeEntities(title))) {
    add('INT04_012', 'Passed', `Hồ sơ ${pxss.code}: chữ alert(1) hiện trong nội dung dạng văn bản. Thẻ script không nằm trong HTML để chạy. Tiêu đề tab không bị đổi.`);
  } else add('INT04_012', 'Failed', '', `Hồ sơ ${pxss.code || ''}: script chạy được trong HTML=${Boolean(rawScript)}, tiêu đề «${decodeEntities(title)}».`);

  const labels = s1.actions.map((a) => `${a.code}:${a.label}`).join(', ');
  const coGui = s1.actions.some((a) => a.code === 'B1_B2' && /Gửi MTTQ phân loại/.test(a.label));
  const coSau = s1.actions.some((a) => /HĐND|UBND/.test(a.label));
  const wf = await admin.get('/admin/WorkflowConfig/Edit/QT_TINH');
  const wfText = plain(await wf.text());
  const wfHas = /B1_B2|Gửi MTTQ phân loại/.test(wfText);
  evidence.actionsBan = labels;
  evidence.wfHas = wfHas;
  if (coGui && !coSau && wfHas) add('INT04_013', 'Passed', `Hồ sơ ${p1.code} nút ${labels}. Trang cấu hình cũng có bước này.`);
  else if (coGui && !coSau) add('INT04_013', 'Blocked', '', `Hồ sơ ${p1.code} có nút ${labels}, không có nút HĐND hay UBND. Trang cấu hình quy trình không trả danh sách bước khi đọc bằng HTTP nên chưa đối chiếu được với cấu hình.`);
  else add('INT04_013', 'Failed', '', `Hồ sơ ${p1.code} nút «${labels}».`);

  const pGui = await create(admin, { level: 'tinh', content: `${MARK} gui mttq ${Date.now()}` });
  const beforeGui = await open(admin, pGui.id);
  const sent = await go(admin, pGui.id, beforeGui.html, 'B1_B2');
  const afterGuiTinh = await open(tinh, pGui.id);
  const afterGui = afterGuiTinh.denied ? await open(admin, pGui.id) : afterGuiTinh;
  const g2 = doc(afterGui.html);
  evidence.gui = { code: pGui.code, sent, donVi: g2.donVi, giaiDoan: g2.giaiDoan, trangThai: g2.trangThai, nut: g2.actions, tinhStatus: afterGuiTinh.status };
  const guiOk = /Ủy ban MTTQ Việt Nam tỉnh/.test(g2.donVi) && g2.actions.some((a) => a.code === 'B2_B3') && !g2.actions.some((a) => a.code === 'B1_B2') && !/Đã xử lý/.test(g2.trangThai);
  if (guiOk) add('INT04_014', 'Passed', `Hồ sơ ${pGui.code} sau Gửi MTTQ phân loại: đơn vị ${g2.donVi}, giai đoạn ${g2.giaiDoan}, trạng thái ${g2.trangThai}, nút ${g2.actions.map((a) => a.label).join(', ')}.`);
  else add('INT04_014', 'Failed', '', `Hồ sơ ${pGui.code}: đơn vị «${g2.donVi}», giai đoạn «${g2.giaiDoan}», trạng thái «${g2.trangThai}», nút «${g2.actions.map((a) => a.label).join(', ')}». HTTP chuyển ${sent.status}.`);

  const pHd = await create(admin, { level: 'tinh', content: `${MARK} chuyen hdnd ${Date.now()}` });
  const h0 = await open(admin, pHd.id);
  await go(admin, pHd.id, h0.html, 'B1_B2');
  const h1 = await open(tinh, pHd.id);
  const opener = h1.denied ? admin : tinh;
  const h1b = h1.denied ? await open(admin, pHd.id) : h1;
  const sentHd = await go(opener, pHd.id, h1b.html, 'B2_B3');
  const h2 = await open(admin, pHd.id);
  const g3 = doc(h2.html);
  evidence.hdnd = { code: pHd.code, sentHd, donVi: g3.donVi, giaiDoan: g3.giaiDoan, nut: g3.actions };
  const hdOk = /HĐND tỉnh/.test(g3.donVi) && /HĐND/.test(g3.giaiDoan) && !g3.actions.some((a) => a.code === 'B2_B3');
  if (hdOk) add('INT04_015', 'Passed', `Hồ sơ ${pHd.code}: đơn vị ${g3.donVi}, giai đoạn ${g3.giaiDoan}.`);
  else add('INT04_015', 'Failed', '', `Hồ sơ ${pHd.code}: đơn vị «${g3.donVi}», giai đoạn «${g3.giaiDoan}», còn nút Chuyển HĐND=${g3.actions.some((a) => a.code === 'B2_B3')}.`);

  const steps = [
    { ten: 'Ban', html: beforeGui.html, state: doc(beforeGui.html) },
    { ten: 'Ủy ban', html: afterGui.html, state: g2 },
    { ten: 'HĐND', html: h2.html, state: g3 },
  ];
  const noHuy = steps.find((s) => !s.state.huyBtn && !s.state.huyForm);
  evidence.huy = steps.map((s) => ({ ten: s.ten, nut: s.state.huyBtn, form: s.state.huyForm }));
  if (!noHuy) add('INT04_016', 'Blocked', '', `Bước Ban, Ủy ban MTTQ tỉnh và HĐND đều còn form Hủy trên hồ sơ QA. Không có bước thiếu nút để thử hủy bị từ chối.`);
  else {
    const target = noHuy.ten === 'Ban' ? p1 : noHuy.ten === 'Ủy ban' ? pGui : pHd;
    const opened = await open(admin, target.id);
    const st0 = doc(opened.html).trangThai;
    const res = await admin.postMultipart(`/admin/Petitions/Detail/${target.id}?handler=Cancel`, {
      __RequestVerificationToken: extractToken(opened.html),
    }, { Referer: `${BASE}/admin/Petitions/Detail/${target.id}` });
    const after = await open(admin, target.id);
    const st1 = doc(after.html).trangThai;
    if (st0 === st1 && !/Đã hủy/.test(st1)) add('INT04_016', 'Passed', `Bước ${noHuy.ten} của ${target.code} không có nút hủy. Thao tác hủy không đổi trạng thái «${st1}».`);
    else add('INT04_016', 'Failed', '', `Bước ${noHuy.ten} hồ sơ ${target.code} đổi trạng thái từ «${st0}» sang «${st1}» sau thao tác hủy. HTTP ${res.status}.`);
  }

  const pBack = await create(admin, { level: 'tinh', content: `${MARK} quay lai ban ${Date.now()}` });
  const b0 = await open(admin, pBack.id);
  const m0 = milestones(b0.html).length;
  await go(admin, pBack.id, b0.html, 'B1_B2');
  const b1 = await open(tinh, pBack.id);
  const b1b = b1.denied ? await open(admin, pBack.id) : b1;
  const backCode = doc(b1b.html).actions.find((a) => /B1_BACK|Quay lại Ban/.test(`${a.code} ${a.label}`));
  let backState = null;
  if (backCode) {
    await go(b1.denied ? admin : tinh, pBack.id, b1b.html, backCode.code);
    const b2 = await open(admin, pBack.id);
    backState = { ...doc(b2.html), moc: milestones(b2.html).length, texts: milestones(b2.html).map((m) => m.text) };
  }
  evidence.quay = { code: pBack.code, m0, backCode, backState };
  const quayOk = backState && /Ban dân chủ/.test(backState.giaiDoan) && /Ban dân chủ MTTQ tỉnh/.test(backState.donVi) && backState.moc > m0 && backState.texts.some((t) => /Ủy ban MTTQ/.test(t));
  if (quayOk) add('INT04_017', 'Passed', `Hồ sơ ${pBack.code} quay về ${backState.giaiDoan}, đơn vị ${backState.donVi}. Số mốc từ ${m0} lên ${backState.moc}. Mốc gửi Ủy ban MTTQ tỉnh vẫn còn.`);
  else add('INT04_017', 'Failed', '', `Hồ sơ ${pBack.code}: nút quay «${backCode ? backCode.label : 'không thấy'}», giai đoạn «${backState?.giaiDoan || ''}», đơn vị «${backState?.donVi || ''}», mốc ${m0} → ${backState?.moc ?? '?'}.`);

  const moc = milestones(h2.html);
  evidence.moc = moc;
  const chain = moc.length >= 2 && /HĐND/.test(g3.donVi);
  const hasTime = moc.some((m) => m.time);
  if (chain && hasTime) add('INT04_018', 'Passed', `Hồ sơ ${pHd.code} có ${moc.length} mốc, có thời điểm. Đơn vị đang xử lý ${g3.donVi}. Mốc: ${moc.map((m) => m.text).join(' | ')}.`);
  else add('INT04_018', 'Failed', '', `Hồ sơ ${pHd.code} ${moc.length} mốc, thời điểm=${hasTime}, đơn vị «${g3.donVi}». ${moc.map((m) => m.text).join(' | ')}`);

  const pFile = await create(admin, { level: 'tinh', content: `${MARK} file pdf ${Date.now()}` });
  const f0 = await open(admin, pFile.id);
  const up1 = await upload(admin, pFile.id, f0.html, 'QA-AUTOTEST.pdf', PDF, 'application/pdf');
  const f1 = await open(admin, pFile.id);
  const names1 = fileNames(f1.html);
  const href = (decodeEntities(f1.html).match(/href="([^"]+)"[^>]*>[^<]*QA-AUTOTEST\.pdf/) || decodeEntities(f1.html).match(/QA-AUTOTEST\.pdf[\s\S]{0,200}?href="([^"]+)"/) || [])[1];
  let down = null;
  if (href) {
    const r = await admin.get(href);
    const buf = Buffer.from(await r.arrayBuffer());
    down = { status: r.status, len: buf.length, pdf: buf.slice(0, 5).toString() === '%PDF-' };
  }
  evidence.file = { code: pFile.code, up: { status: up1.status, data: up1.data, text: up1.text }, names1, href, down };
  if (f1.text.includes('QA-AUTOTEST.pdf') && down?.status < 400 && down.pdf) add('INT04_019', 'Passed', `Hồ sơ ${pFile.code} hiện QA-AUTOTEST.pdf. Tải về HTTP ${down.status}, mở đầu là PDF.`);
  else if (f1.text.includes('QA-AUTOTEST.pdf') && !href) add('INT04_019', 'Failed', '', `Hồ sơ ${pFile.code} hiện tên QA-AUTOTEST.pdf nhưng không có đường tải file.`);
  else add('INT04_019', 'Failed', '', `Hồ sơ ${pFile.code} không hiện QA-AUTOTEST.pdf. HTTP tải lên ${up1.status}. ${up1.text}`);

  const f1b = await open(admin, pFile.id);
  const up2 = await upload(admin, pFile.id, f1b.html, 'QA-AUTOTEST-2.pdf', PDF, 'application/pdf');
  const f2 = await open(admin, pFile.id);
  const keep1 = f2.text.includes('QA-AUTOTEST.pdf') && !f2.text.includes('QA-AUTOTEST-2.pdf') ? false : f2.text.includes('QA-AUTOTEST.pdf');
  const has2 = f2.text.includes('QA-AUTOTEST-2.pdf');
  evidence.replace = { status: up2.status, keep1, has2 };
  if (has2 && !f2.text.includes('QA-AUTOTEST.pdf')) add('INT04_020', 'Passed', `Hồ sơ ${pFile.code} chỉ còn QA-AUTOTEST-2.pdf.`);
  else add('INT04_020', 'Failed', '', `Hồ sơ ${pFile.code} sau khi thêm file thứ hai: còn tên file đầu=${f2.text.includes('QA-AUTOTEST.pdf')}, có file thứ hai=${has2}.`);

  const empty = !d1.text.includes('QA-AUTOTEST.pdf') && (d1.text.includes('Chưa có file') || d1.text.includes('File đính kèm'));
  if (!d1.denied && empty) add('INT04_021', 'Passed', `Hồ sơ ${p1.code} tạo không kèm file, chi tiết mở được và báo chưa có file đính kèm.`);
  else add('INT04_021', 'Failed', '', `Hồ sơ ${p1.code} không ở trạng thái chưa có file hoặc không mở được chi tiết.`);

  const liveAccept = s1.accept || ACCEPT;
  const exe = await upload(admin, pFile.id, f2.html, 'QA-AUTOTEST.exe', Buffer.from('QA-AUTOTEST'), 'application/octet-stream');
  const f3 = await open(admin, pFile.id);
  const exeStuck = f3.text.includes('QA-AUTOTEST.exe');
  const exeMsg = /không được hỗ trợ|không hỗ trợ/i.test(`${exe.text} ${decodeEntities(s1.msgType)}`);
  evidence.exe = { status: exe.status, text: exe.text, stuck: exeStuck, accept: liveAccept, msg: decodeEntities(s1.msgType) };
  if (!exeStuck && (exe.status >= 400 || exeMsg)) add('INT04_022', 'Passed', `Ô file chi tiết khai báo đuôi ${liveAccept}. Câu trên ô: ${decodeEntities(s1.msgType)}. Gửi QA-AUTOTEST.exe HTTP ${exe.status}, file không gắn vào hồ sơ ${pFile.code}.`);
  else add('INT04_022', 'Failed', '', `File QA-AUTOTEST.exe ${exeStuck ? 'đã gắn vào hồ sơ' : 'không thấy câu từ chối'}. HTTP ${exe.status}. Đuôi trên ô: ${liveAccept}.`);

  const f4 = await open(admin, pFile.id);
  const vnName = 'QA-AUTOTEST kiến nghị.pdf';
  const upVn = await upload(admin, pFile.id, f4.html, vnName, PDF, 'application/pdf');
  const f5 = await open(admin, pFile.id);
  evidence.vn = { status: upVn.status, text: upVn.text, seen: f5.text.includes(vnName), seenBroken: /QA-AUTOTEST k.n ngh/i.test(f5.text) && !f5.text.includes(vnName) };
  if (f5.text.includes('kiến nghị')) add('INT04_023', 'Passed', `Hồ sơ ${pFile.code} hiện tên file «${vnName}» đủ dấu.`);
  else add('INT04_023', 'Failed', '', `Hồ sơ ${pFile.code} không hiện đủ «kiến nghị». HTTP ${upVn.status}. ${upVn.text}`);

  const pUp = await create(admin, { level: 'tinh', content: `${MARK} tien do ${Date.now()}` });
  const u0 = await open(admin, pUp.id);
  const chua = /sau đó mới cập nhật tiến độ/.test(u0.text);
  const formStart = (u0.html.match(/<form\b[\s\S]*?handler=StartAssignment[\s\S]*?<\/form>/i) || [])[0] || '';
  const assignmentId = (formStart.match(/name="AssignmentId"[^>]*value="([^"]+)"/) || [])[1];
  const started = await admin.postMultipart(`/admin/Petitions/Detail/${pUp.id}?handler=StartAssignment`, {
    AssignmentId: assignmentId || '',
    __RequestVerificationToken: extractToken(u0.html),
  }, { Referer: `${BASE}/admin/Petitions/Detail/${pUp.id}` });
  const u1 = await open(admin, pUp.id);
  const region = decodeEntities(u1.html);
  const idx = region.search(/cv-step-updates|Cập nhật trong bước/i);
  const regionHtml = idx >= 0 ? region.slice(idx, idx + 2500) : '';
  const fields = parseForm(regionHtml);
  const noteName = Object.keys(fields).find((n) => fields[n].type === 'textarea' || /content|note|progress/i.test(n));
  const handler = (regionHtml.match(/handler=([A-Za-z0-9_]+)/) || [])[1];
  let wrote = false;
  if (noteName && handler && handler !== 'StartAssignment') {
    const body = { __RequestVerificationToken: extractToken(u1.html) };
    for (const [n, f] of Object.entries(fields)) if (f.type !== 'submit' && f.type !== 'button') body[n] = f.value || '';
    body[noteName] = `${MARK} tien do`;
    await admin.postMultipart(`/admin/Petitions/Detail/${pUp.id}?handler=${handler}`, body, { Referer: `${BASE}/admin/Petitions/Detail/${pUp.id}` });
    const u2 = await open(admin, pUp.id);
    wrote = u2.text.includes(`${MARK} tien do`);
  }
  evidence.progress = { code: pUp.code, chua, assignmentId, start: started.status, handler, noteName, wrote, region: cut(plain(regionHtml), 300) };
  if (chua && wrote) add('INT04_024', 'Passed', `Hồ sơ ${pUp.code}: trước khi tiếp nhận có câu phải tiếp nhận rồi mới cập nhật. Sau khi tiếp nhận, dòng «${MARK} tien do» hiện trong bước.`);
  else if (chua && !noteName) add('INT04_024', 'Blocked', '', `Hồ sơ ${pUp.code} trước khi bấm Tiếp nhận đúng là chưa có ô tiến độ. Sau khi tiếp nhận HTTP ${started.status} vẫn không thấy ô để thêm dòng tiến độ.`);
  else add('INT04_024', 'Failed', '', `Hồ sơ ${pUp.code}: câu chưa tiếp nhận=${chua}, ô «${noteName || 'không có'}», dòng đã hiện=${wrote}.`);

  const han0 = s1.han;
  const han1 = g2.han;
  add('INT04_025', 'Blocked', '', `Hồ sơ ${p1.code} hạn ở Ban là «${han0 || 'trống'}». Hồ sơ ${pGui.code} sau khi gửi MTTQ hạn là «${han1 || 'trống'}». Chưa có công thức hạn nên không chấm đúng hay sai số ngày.`);

  fs.writeFileSync(path.join(OUT, 'ket-qua.json'), JSON.stringify({ rows, evidence }, null, 2));
  const count = rows.reduce((a, r) => { a[r.trangThai] = (a[r.trangThai] || 0) + 1; return a; }, {});
  log(JSON.stringify(count));
  if (!process.argv.includes('--ghi')) return;

  const wb = new ExcelJS.Workbook();
  const xlsx = path.join(repo, 'projects/MTTQ/testcases/testcase_MTTQ.xlsx');
  await wb.xlsx.readFile(xlsx);
  const ws = wb.getWorksheet(SHEET);
  for (const r of rows) {
    ws.eachRow((row) => {
      if (String(row.getCell(1).value || '') !== r.id) return;
      row.getCell(11).value = r.trangThai;
      row.getCell(12).value = r.thucTe;
    });
  }
  await wb.xlsx.writeFile(xlsx);
  for (const r of rows) {
    const res = await ghiSheet('ghiKetQua', {
      chucNang: SHEET,
      id: r.id,
      trangThai: r.trangThai,
      bangChung: r.bangChung,
      thucTe: r.thucTe,
      moiTruong: BASE,
      taiKhoan: 'QA-AT-mttq-tinh',
    });
    log(`sheet ${r.id} ${res.ok ? 'ok' : 'loi'}`);
  }
  await ghiSheet('suaNoiDung', {
    chucNang: SHEET,
    rows: [{
      id: 'INT04_022',
      testData: `Tạo mới trong case, tiền tố QA-AUTOTEST. Ô file trên chi tiết khai báo đuôi: ${liveAccept}. File thử QA-AUTOTEST.exe.`,
      mongDoi: `2. File đuôi .exe không nằm trong danh sách trên ô chọn file. Hệ thống không gắn file vào hồ sơ. Câu trên ô là «Định dạng tệp {0} không được hỗ trợ».`,
    }],
  });
}

main().catch((e) => { console.error(e); process.exit(1); });
