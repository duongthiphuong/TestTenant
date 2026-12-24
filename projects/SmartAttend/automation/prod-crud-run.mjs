/**
 * Đợt 2 trên prod: CRUD giới hạn trong «Trường test» + case chỉ đọc còn sót.
 * PROD_USER=... PROD_PASS=... node --use-system-ca <file này> [--tc=ID,ID]
 */
import fs from 'fs';
import { createRequire } from 'module';
import { openCrud, helpers, T, PFX, text } from './prod-crud-lib.mjs';
import { maskedShot } from './prod-readonly-lib.mjs';

const CASES = createRequire(import.meta.url)('../data/satui-all-cases.json');
const t0 = new Date();
const OUT = `projects/SmartAttend/results/prod-crud-${t0.toISOString().replace(/[:.]/g, '-').slice(0, 19)}`;
fs.mkdirSync(`${OUT}/evidence`, { recursive: true });
const only = process.argv.find((a) => a.startsWith('--tc='))?.slice(5).split(',');

const s = await openCrud();
const { page } = s;
const h = helpers(page);
let net = [];
page.on('response', (r) => { if (r.status() >= 500) net.push(`${r.status()} ${r.url().split('?')[0]}`); });

const res = (status, actual, cause = null) => ({ status, actual, cause });
const PASS = (a) => res('PASS', a);
const FAIL = (a) => res('FAIL', a);
const BLOCKED = (c, a) => res('BLOCKED', a, c);
const OBS = (a) => res('GHI_NHAN', a);
const check = (c, a) => (c ? PASS(a) : FAIL(a));
const shot = (id, tag = '') => maskedShot(page, `${OUT}/evidence/${id}${tag}.png`);
let seq = 0;
const uniq = (k) => `${PFX}-${k}-${Date.now().toString().slice(-6)}${seq++}`;
const made = []; // {cfg, name}

const fill = (v) => h.modal().locator('#name').fill(v);
const CFG = {
  KV: { path: '/thiet-lap/khu-vuc', add: 'Thêm khu vực', fill: async (n) => fill(n) },
  NH: { path: '/khai-bao/danh-muc', tab: 'Năm học', add: 'Thêm năm học', fill: async (n) => { await fill(n); await h.range('01/09/2090', '31/05/2091'); } },
  CA: { path: '/thiet-lap/ca', add: 'Thêm mới', fill: async (n, t = ['02:00:00', '02:30:00', '02:10:00']) => { await fill(n); await h.time('startTime', t[0]); await h.time('endTime', t[1]); if (await h.modal().locator('#lateFrom').isVisible().catch(() => false)) await h.time('lateFrom', t[2]); } },
  LH: { path: '/thiet-lap/lich-hoc', add: 'Thêm ngày nghỉ', fill: async (n) => { await fill(n); await h.range('10/06/2091', '11/06/2091'); } },
  HS: { path: '/khai-bao/khuon-mat', add: 'Thêm mới', nameId: 'fullName', fill: async (n) => { await h.modal().locator('#fullName').fill(n); await h.select('classRoomId', '10A'); } },
  NP: {
    path: '/khai-bao/nghi-phep', add: 'Thêm đơn',
    fill: async (n, o = {}) => {
      await h.modal().locator('#studentIds').click({ force: true });
      await page.keyboard.type(o.student); await page.waitForTimeout(1500);
      await page.locator('.ant-select-dropdown:visible .ant-select-item-option, .ant-select-dropdown:visible .ant-select-tree-title').filter({ hasText: o.student }).first().click();
      await page.keyboard.press('Escape');
      await h.range(o.from || '15/06/2091', o.to || '16/06/2091');
      if (o.session) await h.select('session', o.session);
      await h.modal().locator('#reason').fill(n);
    },
  },
};

const open = (cfg) => h.go(cfg.path, cfg.tab);
const exists = async (cfg, name) => { await open(cfg); return (await h.row(name).count()) > 0; };
async function create(cfg, name, extra) {
  await open(cfg);
  await page.getByRole('button', { name: cfg.add }).first().click(); await h.settle();
  await cfg.fill(name, extra);
  const entry = { cfg, name };
  made.push(entry);
  await h.save();
  const msg = await h.errors();
  await h.closeModal();
  return msg;
}
/** Xoá và đọc lại (D-02). key = chuỗi nhận ra hàng. */
async function destroy(cfg, key) {
  if (!(await exists(cfg, key))) return true;
  await h.remove(key);
  return !(await exists(cfg, key));
}
async function cleanupMade() {
  const left = [];
  for (let i = made.length - 1; i >= 0; i--) {
    const { cfg, name, key } = made[i];
    try {
      await h.closeModal().catch(() => {});
      if (await destroy(cfg, key || name)) made.splice(i, 1);
      else left.push(`${cfg.path}: ${name} (${await h.errors()})`);
    } catch (e) { left.push(`${cfg.path}: ${name} (${e.message.split('\n')[0]})`); }
  }
  return left;
}

async function addCase(id, cfg, k) {
  const name = uniq(k);
  const msg = await create(cfg, name);
  const ok = await exists(cfg, name);
  await shot(id);
  return check(ok, `thêm ${name} → có trên lưới sau tải lại=${ok}; thông báo: ${msg}`);
}
async function negCase(id, cfg) {
  await open(cfg);
  await page.getByRole('button', { name: cfg.add }).first().click(); await h.settle();
  const writes = s.log.length + s.blocked.length;
  await h.save();
  const msg = await h.errors();
  await shot(id);
  const stillOpen = await h.modal().isVisible();
  const sent = s.log.length + s.blocked.length - writes;
  await h.closeModal();
  return check(stillOpen && !!msg && sent === 0, `Lưu khi bỏ trống: form còn mở=${stillOpen}; request gửi đi=${sent}; thông báo: ${msg}`);
}
async function editCase(id, cfg, k) {
  const name = uniq(k);
  await create(cfg, name);
  if (!(await exists(cfg, name))) { await shot(id); return BLOCKED('DATA', 'Không tạo được bản ghi tiền đề'); }
  if (!(await h.row(name).getByRole('button', { name: /Sửa/ }).count())) { await shot(id); return res('NOT_TEST', 'Hàng không có nút Sửa'); }
  await h.row(name).getByRole('button', { name: /Sửa/ }).first().click(); await h.settle();
  const edited = `${name}-S`;
  await h.modal().locator(`#${cfg.nameId || 'name'}`).fill(edited);
  made[made.length - 1].key = name; // tên mới vẫn chứa tên cũ
  await h.save();
  const msg = await h.errors();
  await h.closeModal();
  const ok = await exists(cfg, edited);
  await shot(id);
  return check(ok, `sửa ${name} → ${edited}; thấy tên mới sau tải lại=${ok}; thông báo: ${msg}`);
}
async function delCase(id, cfg, k) {
  const name = uniq(k);
  await create(cfg, name);
  if (!(await exists(cfg, name))) { await shot(id); return BLOCKED('DATA', 'Không tạo được bản ghi tiền đề'); }
  await h.remove(name);
  const msg = await h.errors();
  const gone = !(await exists(cfg, name));
  await shot(id);
  return check(gone, `xoá ${name} (có confirm) → mất sau tải lại=${gone}; thông báo: ${msg}`);
}
async function importTxt(id, path, tab) {
  await h.go(path, tab);
  const f = `${OUT}/sai-duoi.txt`;
  fs.writeFileSync(f, 'khong phai excel\n');
  const writes = s.log.length + s.blocked.length;
  let chooser = page.waitForEvent('filechooser', { timeout: 4000 }).catch(() => null);
  await page.getByRole('button', { name: /Nhập Excel/ }).first().click();
  let fc = await chooser;
  if (fc) await fc.setFiles(f);
  else await page.locator('input[type=file]').last().setInputFiles(f);
  await h.settle(1500);
  const msg = await h.errors();
  const body = await h.modal().innerText().catch(() => '');
  await shot(id);
  const sent = s.log.length + s.blocked.length - writes;
  await h.closeModal();
  const rejected = /không|sai|chỉ|định dạng|lỗi|\.xlsx/i.test(`${msg} ${body}`);
  if (sent) return BLOCKED('TOOL', `File .txt được gửi lên server, request bị lớp chặn giữ lại; chưa biết server có từ chối không`);
  return check(rejected, `chọn file .txt → không gửi request; thông báo: ${msg || body.replace(/\s+/g, ' ').slice(0, 160)}`);
}

let fixtureStudent = null;
async function student() {
  if (fixtureStudent) return fixtureStudent;
  const name = uniq('HS-NP');
  await create(CFG.HS, name);
  if (!(await exists(CFG.HS, name))) throw new Error('Không tạo được học sinh tiền đề');
  fixtureStudent = { name, entry: made.pop() }; // dọn sau khi hết nhóm nghỉ phép
  return fixtureStudent;
}
async function leaveCase(id) {
  const st = await student();
  const reason = uniq('NP');
  const extra = { student: st.name };
  if (id === 'SATUI_221') Object.assign(extra, { from: '20/06/2091', to: '18/06/2091' });
  if (id === 'SATUI_223') extra.session = 'Sáng';
  const before = s.log.length;
  let msg = '';
  let formErr = null;
  try { msg = await create(CFG.NP, reason, extra); } catch (e) { formErr = e.message.split('\n')[0]; msg = await h.errors(); }
  made.filter((m) => m.cfg === CFG.NP).forEach((m) => { m.key = reason; });
  const found = await exists(CFG.NP, reason);
  const rowText = found ? (await h.row(reason).innerText()).replace(/\s+/g, ' ') : '';
  await shot(id);
  if (id === 'SATUI_221') {
    const reversed = /20\/06\/2091.*18\/06\/2091/.test(rowText);
    return check(!reversed, `nhập từ 20/06 đến 18/06 → đơn lưu=${found}; lưu ngược ngày=${reversed}; hàng: ${rowText.slice(0, 120)}; ${msg}`);
  }
  if (formErr) return BLOCKED('TOOL', `Không điền được form: ${formErr}`);
  if (id === 'SATUI_080') return check(found && s.log.length > before, `thêm đơn → có trên lưới=${found}; ${msg}`);
  if (id === 'SATUI_223') return check(found && /Sáng/i.test(rowText), `chọn buổi Sáng → hàng: ${rowText.slice(0, 140)}`);
  if (!found) return BLOCKED('DATA', `Không tạo được đơn tiền đề: ${msg}`);
  if (id === 'SATUI_082') {
    const edit = h.row(reason).getByRole('button', { name: /Sửa/ });
    if (!(await edit.count())) return res('NOT_TEST', 'Hàng đơn nghỉ phép không có nút Sửa');
    await edit.first().click(); await h.settle();
    await h.modal().locator('#reason').fill(`${reason}-S`); await h.save(); await h.closeModal();
    const ok = (await exists(CFG.NP, reason)) && (await h.row(reason).innerText()).includes(`${reason}-S`);
    await shot(id);
    return check(ok, `sửa lý do → thấy lý do mới=${ok}`);
  }
  await h.remove(reason);
  const gone = !(await exists(CFG.NP, reason));
  await shot(id);
  return check(gone, `xoá đơn → mất sau tải lại=${gone}`);
}

async function dateFilter(id, path, reversed) {
  await h.go(path);
  const a = page.getByPlaceholder('Ngày bắt đầu');
  const b = page.getByPlaceholder('Ngày kết thúc');
  await a.click(); await a.fill(reversed ? '23/12/2026' : '01/12/2026'); await a.press('Enter');
  await b.fill(reversed ? '01/12/2026' : '23/12/2026'); await b.press('Enter'); await b.press('Tab');
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: /Tìm kiếm/ }).click(); await h.settle(1500);
  const v = [await a.inputValue(), await b.inputValue()];
  await shot(id);
  const info = `ô ngày sau khi lọc=[${v}]; số dòng=${await h.rows().count()}; ${await h.errors()}`;
  return reversed ? OBS(`nhập ngày kết thúc trước ngày bắt đầu → ${info}`) : check(!!v[0] && !!v[1], info);
}

const view = async (id, path, fn) => { await h.go(path); const r = await fn((await text(page))); await shot(id); return r; };
const cols = async () => (await page.locator('th').allInnerTexts()).map((x) => x.trim().toLowerCase()).filter(Boolean);
const hasCols = (id, path, names) => view(id, path, async () => { const c = await cols(); const miss = names.filter((n) => !c.some((x) => x.includes(n.toLowerCase()))); return check(!miss.length, `cột thiếu=[${miss}]; cột thấy=[${[...new Set(c)]}]`); });
const listOrEmpty = (id, path) => view(id, path, async () => { const n = await h.rows().count(); const e = await page.locator('.ant-empty:visible, .ant-table-placeholder:visible').count(); return check(n > 0 || e > 0, `số dòng=${n}; empty=${e > 0}`); });
const refresh = (id, path) => view(id, path, async () => { await page.getByRole('button', { name: /Làm mới/ }).click(); await h.settle(); return check(!net.length, `Làm mới → ${await h.rows().count()} dòng, không 5xx`); });
const noHit = (id, path) => view(id, path, async () => { const box = page.locator('input[placeholder*="Mã"], input[placeholder*="Serial"]').first(); await box.fill('QA-AUTOTEST-ZZZ-NOHIT'); if (await page.getByRole('button', { name: /Tìm kiếm/ }).count()) await page.getByRole('button', { name: /Tìm kiếm/ }).click(); else await box.press('Enter'); await h.settle(1500); const n = await h.rows().count(); return check(n === 0, `tìm chuỗi không tồn tại → ${n} dòng`); });

const RUN = {
  SATUI_046: (i) => addCase(i, CFG.KV, 'KV'), SATUI_047: (i) => negCase(i, CFG.KV), SATUI_048: (i) => editCase(i, CFG.KV, 'KV'), SATUI_049: (i) => delCase(i, CFG.KV, 'KV'),
  SATUI_130: (i) => addCase(i, CFG.NH, 'NH'), SATUI_131: (i) => negCase(i, CFG.NH), SATUI_132: (i) => editCase(i, CFG.NH, 'NH'), SATUI_133: (i) => delCase(i, CFG.NH, 'NH'),
  SATUI_145: (i) => addCase(i, CFG.CA, 'CA'), SATUI_146: (i) => negCase(i, CFG.CA), SATUI_147: (i) => editCase(i, CFG.CA, 'CA'), SATUI_148: (i) => delCase(i, CFG.CA, 'CA'),
  SATUI_152: async (i) => { const n = uniq('CA'); const msg = await create(CFG.CA, n, ['02:30:00', '02:00:00', '02:40:00']); const saved = await exists(CFG.CA, n); await shot(i); return check(!saved, `Kết thúc 02:00 < Bắt đầu 02:30 → đã lưu=${saved} (D-05 yêu cầu chặn); thông báo: ${msg}`); },
  SATUI_156: (i) => addCase(i, CFG.LH, 'LH'), SATUI_157: (i) => negCase(i, CFG.LH), SATUI_158: (i) => editCase(i, CFG.LH, 'LH'), SATUI_159: (i) => delCase(i, CFG.LH, 'LH'),
  SATUI_062: (i) => addCase(i, CFG.HS, 'HS'), SATUI_063: (i) => negCase(i, CFG.HS), SATUI_064: (i) => editCase(i, CFG.HS, 'HS'), SATUI_065: (i) => delCase(i, CFG.HS, 'HS'),
  SATUI_080: leaveCase, SATUI_081: (i) => negCase(i, CFG.NP), SATUI_082: leaveCase, SATUI_083: leaveCase, SATUI_221: leaveCase, SATUI_223: leaveCase,
  SATUI_052: (i) => importTxt(i, '/thiet-lap/khu-vuc'), SATUI_068: (i) => importTxt(i, '/khai-bao/khuon-mat'), SATUI_136: (i) => importTxt(i, '/khai-bao/danh-muc'), SATUI_151: (i) => importTxt(i, '/thiet-lap/ca'), SATUI_162: (i) => importTxt(i, '/thiet-lap/lich-hoc'),
  SATUI_107: (i) => dateFilter(i, '/bao-cao/diem-danh'), SATUI_108: (i) => dateFilter(i, '/bao-cao/diem-danh', true),
  SATUI_115: (i) => dateFilter(i, '/bao-cao/theo-buoi'), SATUI_116: (i) => dateFilter(i, '/bao-cao/theo-buoi', true),
  SATUI_121: (i) => dateFilter(i, '/bao-cao/hoat-dong-thiet-bi'), SATUI_122: (i) => dateFilter(i, '/bao-cao/hoat-dong-thiet-bi', true),
  SATUI_056: (i) => view(i, '/thiet-lap/lich-bao-cao', async () => { await page.getByRole('button', { name: /Xem báo cáo đã lưu/ }).click(); await h.settle(); return check(/bao-cao\/da-luu/.test(page.url()) && !net.length, `→ ${page.url().replace(T, '')}`); }),
  SATUI_214: (i) => RUN.SATUI_056(i),
  SATUI_211: (i) => hasCols(i, '/thiet-lap/lich-bao-cao', ['Phạm vi', 'Chu kỳ', 'Nội dung', 'Người nhận', 'Trạng thái']),
  SATUI_215: (i) => listOrEmpty(i, '/thiet-lap/lich-bao-cao'),
  SATUI_216: (i) => hasCols(i, '/khai-bao/chua-anh-xa', ['Ảnh', 'PIN', 'Họ tên', 'Gợi ý', 'Trạng thái']),
  SATUI_220: (i) => listOrEmpty(i, '/khai-bao/chua-anh-xa'),
  SATUI_076: (i) => view(i, '/khai-bao/chua-anh-xa', async () => { await page.getByRole('button', { name: /Thêm PIN/ }).click(); await h.settle(); const ok = await h.modal().isVisible(); await shot(i, '_form'); await h.closeModal(); return check(ok && !net.length, `form Thêm PIN mở=${ok} (không lưu)`); }),
  SATUI_217: (i) => RUN.SATUI_076(i),
  SATUI_222: (i) => hasCols(i, '/khai-bao/nghi-phep', ['Mã', 'Họ tên', 'Lớp', 'Từ', 'Đến', 'Buổi', 'Lý do']),
  SATUI_089: (i) => listOrEmpty(i, '/khai-bao/hoc-sinh-the'),
  SATUI_224: (i) => hasCols(i, '/khai-bao/hoc-sinh-the', ['Mặt', 'Vân tay']),
  SATUI_225: (i) => hasCols(i, '/khai-bao/hoc-sinh-the', ['Khu vực']),
  SATUI_226: (i) => noHit(i, '/khai-bao/hoc-sinh-the'),
  SATUI_229: (i) => noHit(i, '/giam-sat'),
  SATUI_096: (i) => refresh(i, '/giam-sat'), SATUI_228: (i) => refresh(i, '/giam-sat'), SATUI_101: (i) => refresh(i, '/giam-sat/truc-tiep'), SATUI_232: (i) => refresh(i, '/giam-sat/truc-tiep'),
  SATUI_095: (i) => view(i, '/giam-sat', async () => { const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 15000 }).catch(() => null), page.getByRole('button', { name: /Xuất hoạt động/ }).click()]); await h.settle(); if (dl) await dl.delete(); return check(!!dl || (!page.url().endsWith('/giam-sat') && !net.length), dl ? `tải được ${dl.suggestedFilename()} (đã xoá)` : `→ ${page.url().replace(T, '')}`); }),
  SATUI_227: (i) => RUN.SATUI_095(i),
  SATUI_230: (i) => hasCols(i, '/giam-sat', ['Thời gian kiểm tra', 'mất kết nối', 'Kết nối lần cuối']),
  SATUI_231: (i) => hasCols(i, '/giam-sat/truc-tiep', ['Có mặt', 'Vắng', 'Có phép', 'Ngoài khu vực']),
  SATUI_233: (i) => view(i, '/giam-sat/truc-tiep', async () => { const rs = await h.rows().evaluateAll((els) => els.map((r) => [...r.cells].map((c) => c.innerText.trim()))); if (!rs.length) return BLOCKED('DATA', 'Không có dòng lớp để kiểm bất biến'); return check(rs.every((c) => parseInt(c[1], 10) >= parseInt(c[2], 10)), `(sĩ số, có mặt)=${rs.map((c) => `(${c[1]},${c[2]})`).join(' ')}`); }),
  SATUI_190: (i) => view(i, '/giam-sat/canh-bao-webhook', async () => { const u = await page.getByPlaceholder(/https/).count(); const b = await page.getByRole('button', { name: /^Lưu$/ }).count(); return check(u > 0 && b > 0, `ô URL=${u}, nút Lưu=${b} (không lưu)`); }),
  SATUI_252: (i) => view(i, '/dashboard', async () => { await page.locator('aside, .ant-layout-sider, nav').first().getByText(/^\s*giám sát\s*$/i).first().click(); await page.waitForTimeout(800); await page.locator('aside, .ant-layout-sider, nav').first().getByText(/cảnh báo/i).first().click(); await h.settle(); return check(/canh-bao-webhook/.test(page.url()), `→ ${page.url().replace(T, '')}`); }),
  SATUI_210: (i) => view(i, '/dashboard', async () => { await page.locator('aside, .ant-layout-sider, nav').first().getByText(/^\s*kết nối và đồng bộ\s*$/i).first().click(); await page.waitForTimeout(800); await page.locator('aside, .ant-layout-sider, nav').first().getByText(/nhập dữ liệu|nhập liệu/i).first().click(); await h.settle(); return check(/giam-sat-nhap-lieu/.test(page.url()), `→ ${page.url().replace(T, '')}`); }),
  SATUI_246: (i) => view(i, '/thiet-lap/thiet-bi', async () => { await page.getByRole('button', { name: /Chi tiết/ }).first().click(); await h.settle(); const b = await text(page); return check(/Serial/i.test(b) && /Trường/.test(b) && /Khuôn mặt/i.test(b), 'mở chi tiết: thấy Serial / Trường / Khuôn mặt'); }),
};

const results = [];
const run = async (tc) => {
  net = [];
  const blockedBefore = s.blocked.length;
  let r;
  try { r = await RUN[tc.id](tc.id); } catch (e) { r = BLOCKED('TOOL', `Lỗi công cụ: ${e.message.split('\n')[0].slice(0, 200)}`); await shot(tc.id, '_loi').catch(() => {}); }
  if (net.length) r = BLOCKED('ENV', `Server trả 5xx: ${[...new Set(net)].join('; ')}`);
  if (s.blocked.length > blockedBefore && r.status !== 'BLOCKED') r = BLOCKED('TOOL', `Request bị lớp chặn: ${s.blocked.slice(blockedBefore)} · ${r.actual}`);
  const left = await cleanupMade();
  if (left.length) r.actual += ` · CHƯA DỌN: ${left.join('; ')}`;
  results.push({ id: tc.id, module: tc.module, name: tc.name, ...r });
  console.log(tc.id, r.status, r.actual.slice(0, 260));
};

try {
  const list = CASES.filter((c) => RUN[c.id] && (!only || only.includes(c.id)));
  for (const tc of list) await run(tc);
} finally {
  if (fixtureStudent) made.unshift(fixtureStudent.entry);
  const left = await cleanupMade();
  const sweep = [];
  for (const [k, cfg] of Object.entries(CFG)) {
    await open(cfg);
    const n = await h.rows().filter({ hasText: PFX }).count();
    if (n) sweep.push(`${k}: ${n}`);
  }
  const summary = { t0: t0.toISOString(), t1: new Date().toISOString(), created: s.ids.size, writes: s.log, blocked: s.blocked, leftover: left, sweep };
  fs.writeFileSync(`${OUT}/results.json`, JSON.stringify(results, null, 2));
  fs.writeFileSync(`${OUT}/run.json`, JSON.stringify(summary, null, 2));
  console.log('CÒN SÓT', left, 'QUÉT', sweep, 'tạo', s.ids.size, 'bị chặn', s.blocked, '\n' + OUT);
  await s.browser.close();
}
