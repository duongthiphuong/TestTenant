// D-16 mục 2: nhóm case cần mục danh mục ngưng/đã xoá hoặc mục có dấu — TQ01_042/058/074/090/106, PUB01_083/107/131, QT48.
//   - TQ01 «mục danh mục đã ngừng»: dùng mục ngưng đang có trong danh mục (TC: «Mục ngừng dùng, nếu danh mục có»).
//     Đơn vị tổ chức không có trạng thái ngưng → tạo đơn vị QA-AUTOTEST, xoá, kiểm tra không còn trong droplist.
//   - PUB01 «gõ Nguyen»: TC bước 3 — không có mục chứa Nguyễn thì gõ bản không dấu của một mục có dấu.
//   - QT48: thêm trạng thái QA_AUTOTEST_TT ở Danh mục › Trạng thái, xem droplist Trạng thái hồ sơ của QT_XA, rời trang không lưu, xoá.
//   - Request ghi chỉ cho phép tới Danh mục Trạng thái và Đơn vị tổ chức; mọi request ghi khác bị chặn ở trình duyệt.
// Chạy:   node projects/MTTQ/testcases/danh-muc/chay-dm-d16.mjs [--tc TQ01_042,QT48]
// Ghi sheet: node projects/MTTQ/testcases/danh-muc/chay-dm-d16.mjs --ghi-sheet projects/MTTQ/results/danh-muc-d16/<runId>
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(DIR, '../../../..');
const BASE = 'https://ubmattran-caobang.ddns.net';

const norm = (s) => String(s ?? '').replace(/\s+/g, ' ').trim();
const boDau = (s) => norm(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');
const hasStack = (s) => /stack trace|System\.\w+Exception|NullReference|SqlException|\bat [A-Z][\w.]+\(/.test(String(s));
const isOff = (cell) => /^(Ngưng dùng|Không hoạt động)$/.test(norm(cell));
const isOn = (cell) => /^(Đang dùng|Đang hoạt động)$/.test(norm(cell));
const WRITE_OK = /\/(Catalog\/StatusConfigs|api\/app\/status-config|Identity\/OrganizationUnits|api\/identity\/organization-units)/i;

const SHEET_OF = (id) => (id.startsWith('TQ01_') ? 'Dashboard tổng quan' : id.startsWith('PUB01_') ? 'Dashboard công khai' : 'Quy trình');

function selfTest() {
  const t = [];
  const eq = (name, got, want) => t.push({ name, ok: JSON.stringify(got) === JSON.stringify(want) });
  eq('bỏ dấu', boDau('Giáo dục – Đào tạo'), 'Giao duc – Dao tao');
  eq('bỏ dấu Đ', boDau('Đã công khai kết quả'), 'Da cong khai ket qua');
  eq('bỏ dấu Tỉnh', boDau('Tỉnh'), 'Tinh');
  eq('ngưng', [isOff('Ngưng dùng'), isOff('Không hoạt động'), isOff('Đang dùng')], [true, true, false]);
  eq('đang dùng', [isOn('Đang dùng'), isOn('Đang hoạt động'), isOn('Ngưng dùng')], [true, true, false]);
  eq('ghi được phép', [WRITE_OK.test(BASE + '/admin/Catalog/StatusConfigs/CreateModal'), WRITE_OK.test(BASE + '/api/identity/organization-units/x'), WRITE_OK.test(BASE + '/admin/api/app/process-definition/draft'), WRITE_OK.test(BASE + '/api/app/petition')], [true, true, false, false]);
  eq('stack', [hasStack('at Volo.Abp.X(Y z)'), hasStack('Không tìm thấy')], [true, false]);
  return { pass: t.filter((x) => x.ok).length, total: t.length, fail: t.filter((x) => !x.ok).map((x) => x.name) };
}

async function ghiSheetMode(runDir, chi) {
  const { ghiSheet } = await import('../../../../shared/workbook-mau/ghi-sheet.mjs');
  const data = JSON.parse(fs.readFileSync(path.join(path.resolve(REPO, runDir), 'results.json'), 'utf8'));
  if (data.invalidated) throw new Error('Lượt chạy INVALIDATED — không được ghi sheet (E-04).');
  const moiTruong = `${data.fingerprint.url} · run ${data.runId}`;
  let n = 0; const loi = [];
  const ds = chi.length ? data.results.filter((r) => chi.includes(r.id)) : data.results;
  for (const r of ds) {
    try {
      await ghiSheet('ghiKetQua', { chucNang: SHEET_OF(r.id), id: r.id, trangThai: r.status, moiTruong, taiKhoan: r.taiKhoan, ghiChu: r.ghiChu, bangChung: r.bangChung || '' });
      n += 1;
    } catch (e) { loi.push(`${r.id}: ${e.message}`); }
  }
  console.log(`✓ Ghi sheet: ${n}/${ds.length}${loi.length ? '\n' + loi.join('\n') : ''}`);
  if (loi.length) process.exitCode = 1;
}

async function runMode(only) {
  const st = selfTest();
  console.log(`[Casey] Cổng dụng cụ đo: self-test ${st.pass}/${st.total}`);
  if (st.fail.length) throw new Error('Self-test hỏng: ' + st.fail.join(', ') + ' — không chạy batch (E-01a).');
  if (!process.env.MTTQ_ADMIN_PASS) throw new Error('Thiếu MTTQ_ADMIN_PASS (lấy từ .env, không ghi vào repo).');

  const { chromium } = await import('playwright');
  const now = new Date(); const pad = (x) => String(x).padStart(2, '0');
  const runId = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}${pad(now.getHours())}${pad(now.getMinutes())}`;
  const OUT = path.join(REPO, 'projects/MTTQ/results/danh-muc-d16', runId);
  fs.mkdirSync(path.join(OUT, 'evidence'), { recursive: true });
  const rel = (p) => path.relative(path.join(REPO, 'projects/MTTQ'), p).replace(/\\/g, '/');
  const sha = execSync('git rev-parse --short HEAD', { cwd: REPO }).toString().trim();
  const writes = []; const blocked = []; const cleanup = [];

  const browser = await chromium.launch();
  async function newPage(admin) {
    const ctx = await browser.newContext({ viewport: { width: 1600, height: 1000 }, locale: 'vi-VN' });
    await ctx.route('**/*', (r) => {
      const q = r.request(); const u = q.url();
      if (q.method() === 'GET' || /\/Account\/Login|\/signalr-hubs\//i.test(u)) return r.continue();
      if (admin && WRITE_OK.test(u)) { writes.push(`${q.method()} ${u.replace(BASE, '')}`); return r.continue(); }
      blocked.push(`${q.method()} ${u.replace(BASE, '')}`); return r.abort();
    });
    const p = await ctx.newPage();
    p.setDefaultTimeout(20000);
    p.on('dialog', async (d) => { await d.accept(); });
    if (admin) {
      await p.goto(BASE + '/admin/Account/Login', { waitUntil: 'domcontentloaded' });
      await p.fill('input[name="LoginInput.UserNameOrEmailAddress"]', 'admin');
      await p.fill('input[name="LoginInput.Password"]', process.env.MTTQ_ADMIN_PASS);
      await Promise.all([p.waitForURL((u) => !/\/Account\/Login/i.test(u.toString()), { timeout: 40000 }).catch(() => {}), p.click('button[type=submit]')]);
      if (/\/Account\/Login/i.test(p.url())) throw new Error('Không đăng nhập được admin_A');
    }
    return p;
  }
  const shot = async (p, id, name) => { const f = path.join(OUT, 'evidence', id, `${id}__${name}.png`); fs.mkdirSync(path.dirname(f), { recursive: true }); await p.screenshot({ path: f, fullPage: false }); return rel(f); };
  const dump = (id, name, obj) => { const f = path.join(OUT, 'evidence', id, `${id}__${name}.json`); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, JSON.stringify(obj, null, 1)); return rel(f); };

  // ---- cổng môi trường (E-02) ----
  const home = await fetch(BASE + '/');
  const homeHtml = (await home.text()).replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)));
  if (home.status !== 200 || !/Lắng nghe dân nói/.test(homeHtml)) throw new Error(`Cổng môi trường: ${BASE}/ HTTP ${home.status}, không phải hệ MTTQ`);
  const admin = await newPage(true);
  console.log(`[Casey] Cổng môi trường: ĐẠT. ${BASE} · commit ${sha}`);

  async function catalog(url) {
    await admin.goto(BASE + url + '?PageSize=100', { waitUntil: 'domcontentloaded' });
    await admin.waitForSelector('tbody tr', { timeout: 20000 }).catch(() => {});
    await admin.waitForTimeout(800);
    return admin.evaluate(() => [...document.querySelectorAll('tbody tr')].map((r) => [...r.querySelectorAll('td')].map((t) => t.innerText.replace(/\s+/g, ' ').trim())));
  }
  async function homeOptions(id) {
    await admin.goto(BASE + '/admin/Home', { waitUntil: 'domcontentloaded' });
    await admin.waitForFunction((sid) => (document.getElementById(sid)?.options.length || 0) > 1, id, { timeout: 20000 }).catch(() => {});
    await admin.waitForTimeout(500);
    return admin.evaluate((sid) => [...(document.getElementById(sid)?.options || [])].map((o) => o.text.replace(/\s+/g, ' ').trim()), id);
  }

  const results = [];
  const R = (id, status, ghiChu, bangChung, taiKhoan = 'admin_A') => ({ id, status, ghiChu, bangChung, taiKhoan });
  const C = {};

  // TQ01 dùng mục ngưng có sẵn
  const TQ = {
    TQ01_042: { label: 'Lĩnh vực', url: '/admin/Catalog/PetitionCategories', sel: 'cvAdminHomeField', names: (r) => [r[2]] },
    TQ01_058: { label: 'Địa bàn', url: '/admin/Catalog/Wards', sel: 'cvAdminHomeArea', names: (r) => [r[2]] },
    TQ01_074: { label: 'Trạng thái', url: '/admin/Catalog/StatusConfigs', sel: 'cvAdminHomeStatus', names: (r) => [r[2], r[3]] },
    TQ01_106: { label: 'Cấp giải quyết', url: '/admin/Catalog/UnitLevels', sel: 'cvAdminHomeLevel', names: (r) => [r[2]] },
  };
  for (const [id, cfg] of Object.entries(TQ)) {
    C[id] = async () => {
      const rows = await catalog(cfg.url);
      const f1 = await shot(admin, id, 'danh-muc');
      const off = rows.filter((r) => r.some(isOff)); const on = rows.filter((r) => r.some(isOn));
      const opts = (await homeOptions(cfg.sel)).slice(1);
      const f2 = await shot(admin, id, 'tong-quan');
      const f3 = dump(id, 'doi-chieu', { danhMuc: rows, droplist: opts });
      if (!off.length) return R(id, 'Blocked', `Danh mục ${cfg.label} không có mục ngưng dùng (${rows.length} mục) — không có dữ liệu để đo.`, [f1, f2, f3].join(' · '));
      const lot = off.filter((r) => cfg.names(r).some((n) => n && opts.includes(n)));
      const thieu = on.filter((r) => !cfg.names(r).some((n) => n && opts.includes(n)));
      const msg = `Danh mục ${cfg.label}: ${rows.length} mục, đang dùng ${on.length}, ngưng ${off.length} (${off.map((r) => `«${cfg.names(r)[0]}»`).join(', ')}). Droplist Tổng quan: ${opts.length} mục. Mục ngưng lọt vào droplist: ${lot.map((r) => `«${cfg.names(r)[0]}»`).join(', ') || 'không'}. Mục đang dùng thiếu trong droplist: ${thieu.map((r) => `«${cfg.names(r)[0]}»`).join(', ') || 'không'}.`;
      if (thieu.length && !lot.length) return R(id, 'Blocked', `${msg} Droplist không khớp danh mục đang dùng — không chứng minh được droplist đọc từ danh mục này.`, [f1, f2, f3].join(' · '));
      return R(id, lot.length ? 'Failed' : 'Passed', msg, [f1, f2, f3].join(' · '));
    };
  }

  C.TQ01_090 = async () => {
    const id = 'TQ01_090';
    const ma = 'QA' + Date.now().toString(36).slice(-6).toUpperCase();
    const ten = 'QA-AUTOTEST DM ' + ma;
    await admin.goto(BASE + '/admin/Identity/OrganizationUnits', { waitUntil: 'domcontentloaded' });
    await admin.waitForTimeout(1500);
    await admin.getByRole('button', { name: 'Thêm đơn vị gốc' }).click();
    await admin.waitForTimeout(500);
    const form = admin.locator('form').filter({ has: admin.locator('[name="OrganizationUnit.DisplayName"]') }).first();
    const bc = form.locator('[name="OrganizationUnit.BusinessCode"]'); if (await bc.count()) await bc.fill(ma);
    await form.locator('[name="OrganizationUnit.DisplayName"]').fill(ten);
    for (const n of ['OrganizationUnit.UnitType', 'OrganizationUnit.Level']) {
      const el = form.locator(`[name="${n}"]`);
      if (await el.count()) { const v = await el.locator('option').evaluateAll((os) => (os.find((o) => o.value && !/chọn/i.test(o.textContent)) || {}).value || ''); if (v) await el.selectOption(v); }
    }
    await form.getByRole('button', { name: 'Lưu' }).click();
    await admin.waitForTimeout(2000);
    const tao = await admin.locator('.ou-text', { hasText: ma }).count();
    const fTao = await shot(admin, id, 'tao');
    if (!tao) { cleanup.push({ id, muc: ten, ketQua: 'không tạo được — không có gì để dọn' }); return R(id, 'Blocked', `Không tạo được đơn vị «${ten}».`, fTao); }
    const truoc = (await homeOptions('cvAdminHomeUnit')).includes(ten);
    const fTruoc = await shot(admin, id, 'tong-quan-truoc-xoa');
    await admin.goto(BASE + '/admin/Identity/OrganizationUnits', { waitUntil: 'domcontentloaded' });
    await admin.waitForTimeout(1500);
    await admin.locator('.jstree-anchor', { hasText: ten }).first().click({ button: 'right' });
    await admin.waitForTimeout(600);
    await admin.locator('.vakata-context a, .jstree-contextmenu a').filter({ hasText: /^\s*Xóa\s*$/ }).first().click();
    await admin.waitForTimeout(800);
    await admin.locator('.modal.show button.btn-danger[type=submit]').last().click();
    await admin.waitForTimeout(2500);
    const api = await admin.evaluate(async (t) => { const r = await fetch('/api/identity/organization-units?MaxResultCount=1000'); const j = await r.json(); return (j.items || []).filter((x) => x.displayName === t).length; }, ten);
    const sau = (await homeOptions('cvAdminHomeUnit')).includes(ten);
    const fSau = await shot(admin, id, 'tong-quan-sau-xoa');
    cleanup.push({ id, muc: `đơn vị «${ten}»`, ketQua: api === 0 ? 'đã xoá — API danh sách đơn vị không còn' : `CLEANUP_FAILED — API còn ${api}` });
    const msg = `Tạo đơn vị gốc «${ten}»: được. Droplist Đơn vị xử lý trước khi xoá có mục này=${truoc}. Xoá đơn vị: API danh sách còn ${api}. Droplist sau khi xoá có mục này=${sau}. (Đơn vị tổ chức không có trạng thái ngưng — «không còn trong danh mục» đo bằng xoá.)`;
    if (!truoc) return R(id, 'Blocked', `${msg} Droplist không hiện đơn vị vừa tạo — không chứng minh được droplist đọc từ danh mục đơn vị.`, [fTao, fTruoc, fSau].join(' · '));
    return R(id, sau ? 'Failed' : 'Passed', msg, [fTao, fTruoc, fSau].join(' · '));
  };

  // PUB01 gõ không dấu
  const PUB = {
    PUB01_083: { combo: '#cvFilterLevel', seed: 'Tỉnh' },
    PUB01_107: { combo: '#cvFilterCategory', seed: 'Giáo dục – Đào tạo' },
    PUB01_131: { combo: '#cvFilterStatus', seed: 'Đã công khai kết quả' },
  };
  let guest;
  for (const [id, cfg] of Object.entries(PUB)) {
    C[id] = async () => {
      guest = guest || await newPage(false);
      await guest.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
      await guest.waitForFunction(() => (document.querySelector('#cvFilterCategory')?.options.length || 0) > 5, { timeout: 20000 });
      const full = await guest.evaluate((c) => [...document.querySelector(c).options].map((o) => o.text.trim()), cfg.combo);
      const nguyen = full.find((t) => /Nguyễn/.test(t));
      const muc = nguyen || (full.includes(cfg.seed) ? cfg.seed : full.find((t) => boDau(t) !== t && t !== 'Tất cả'));
      if (!muc) return R(id, 'Blocked', 'Droplist không có mục nào có dấu.', '', 'chưa đăng nhập');
      const go = nguyen ? 'Nguyen' : boDau(muc).split(' ').slice(0, 2).join(' ');
      const wrap = guest.locator(cfg.combo + ' + .ts-wrapper');
      await wrap.locator('.ts-control').click(); await guest.waitForTimeout(250);
      await wrap.locator('input').last().fill(go); await guest.waitForTimeout(500);
      const opts = (await guest.locator(cfg.combo + ' + .ts-wrapper .option').allTextContents()).map(norm).filter(Boolean);
      const f = await shot(guest, id, 'go-khong-dau');
      await guest.keyboard.press('Escape');
      const ok = opts.includes(muc);
      return R(id, ok ? 'Passed' : 'Failed', `Droplist không có mục chứa «Nguyễn» — theo bước 3 gõ bản không dấu của mục có dấu «${muc}»: gõ «${go}». Danh sách còn ${opts.length} mục: ${opts.slice(0, 6).map((t) => `«${t}»`).join(', ') || 'trống'}. Có «${muc}»=${ok}.`, f, 'chưa đăng nhập');
    };
  }

  C.QT48 = async () => {
    const id = 'QT48'; const CODE = 'QA_AUTOTEST_TT'; const LABEL = 'QA-AUTOTEST trạng thái thử';
    const truoc = await catalog('/admin/Catalog/StatusConfigs');
    if (truoc.some((r) => r[1] === CODE)) return R(id, 'Blocked', `Mã ${CODE} đã có sẵn trong danh mục trước khi chạy — không tạo trùng, cần QA xem ai tạo.`, await shot(admin, id, 'co-san'));
    await admin.getByRole('button', { name: 'Thêm trạng thái' }).click();
    await admin.waitForTimeout(600);
    const form = admin.locator('form').filter({ has: admin.locator('[name="Input.StatusCode"]') }).first();
    await form.locator('[name="Input.StatusCode"]').fill(CODE);
    for (const n of ['Input.PublicLabel', 'Input.InternalLabel']) { const el = form.locator(`[name="${n}"]:visible`); if (await el.count()) await el.fill(LABEL); }
    const so = form.locator('[name="Input.SortOrder"]:visible'); if (await so.count()) await so.fill('99');
    const stt = form.locator('[name="Input.Status"]:visible');
    if (await stt.count()) { const v = await stt.locator('option').evaluateAll((os) => (os.find((o) => /Đang dùng|Hoạt động|Active/i.test(o.textContent)) || {}).value || ''); if (v) await stt.selectOption(v); }
    await form.getByRole('button', { name: 'Lưu' }).click();
    await admin.waitForTimeout(2000);
    const sauTao = await catalog('/admin/Catalog/StatusConfigs');
    const dong = sauTao.find((r) => r[1] === CODE);
    const fTao = await shot(admin, id, 'them');
    if (!dong) { cleanup.push({ id, muc: CODE, ketQua: 'không tạo được — không có gì để dọn' }); return R(id, 'Failed', `Thêm trạng thái ${CODE}: không thấy dòng mới trong danh mục.`, fTao); }
    const fStatus = async () => {
      await admin.goto(BASE + '/admin/WorkflowConfig', { waitUntil: 'domcontentloaded' });
      await admin.waitForSelector('#process-tbody tr', { timeout: 25000 });
      await admin.locator('#process-tbody tr', { hasText: 'QT_XA' }).getByRole('link', { name: 'Sửa' }).click();
      await admin.waitForSelector('.cfg-step', { timeout: 25000 }); await admin.waitForTimeout(1500);
      await admin.locator('.cfg-step').first().click(); await admin.waitForTimeout(800);
      return admin.$$eval('#f-status option', (o) => o.map((x) => x.text.replace(/\s+/g, ' ').trim()));
    };
    const ds1 = await fStatus();
    const co1 = ds1.some((t) => t.includes(CODE) || t.includes(LABEL));
    const fDs1 = await shot(admin, id, 'trang-thai-ho-so');
    // rời trang không lưu → xoá ở danh mục
    const xoa = async () => {
      await catalog('/admin/Catalog/StatusConfigs');
      const row = admin.locator('tbody tr', { hasText: CODE }).first();
      if (!(await row.count())) return 'không còn dòng';
      await row.getByRole('button', { name: 'Xóa' }).click();
      const popup = admin.locator('.swal2-popup:visible, .modal.show').last();
      if (await popup.count()) { const nut = popup.locator('button').filter({ hasText: /^(Đồng ý|Có|Yes|Xóa)$/ }).last(); if (await nut.count()) await nut.click(); }
      await admin.waitForTimeout(1500);
      const r = (await catalog('/admin/Catalog/StatusConfigs')).find((x) => x[1] === CODE);
      return r ? `còn dòng (${r.find((c) => isOff(c) || isOn(c)) || '?'})` : 'mất khỏi danh mục';
    };
    const lan1 = await xoa();
    let lan2 = '';
    if (/^còn dòng/.test(lan1)) lan2 = await xoa();
    const fXoa = await shot(admin, id, 'sau-xoa');
    const conDong = (await catalog('/admin/Catalog/StatusConfigs')).find((r) => r[1] === CODE);
    const ds2 = await fStatus();
    const co2 = ds2.some((t) => t.includes(CODE) || t.includes(LABEL));
    const fDs2 = await shot(admin, id, 'trang-thai-ho-so-sau-xoa');
    cleanup.push({ id, muc: `trạng thái ${CODE}`, ketQua: !conDong ? 'đã xoá — không còn trong danh mục' : isOff(conDong.find((c) => isOff(c)) || '') ? 'chỉ ngưng được, không xoá hẳn — còn dòng «Ngưng dùng» trong danh mục' : 'CLEANUP_FAILED — còn dòng đang dùng' });
    const msg = `Thêm ${CODE} «${LABEL}»: được. Droplist Trạng thái hồ sơ (QT_XA B1) có mục mới=${co1} (${ds1.length} dòng). Rời trang không lưu. Xoá ở danh mục: lần 1 ${lan1}${lan2 ? `, lần 2 ${lan2}` : ''}. Droplist sau xoá có mục=${co2}.`;
    return R(id, co1 && !co2 ? 'Passed' : 'Failed', msg, [fTao, fDs1, fXoa, fDs2].join(' · '));
  };

  const ORDER = ['TQ01_042', 'TQ01_058', 'TQ01_074', 'TQ01_090', 'TQ01_106', 'PUB01_083', 'PUB01_107', 'PUB01_131', 'QT48'];
  for (const id of ORDER) {
    if (only.length && !only.includes(id)) continue;
    let r;
    try { r = await C[id](); } catch (e) { r = R(id, 'Blocked', `Lỗi dụng cụ khi thao tác: ${norm(e.message).slice(0, 200)}`, ''); }
    results.push(r);
    console.log(`${r.status.padEnd(8)} ${id} ${r.ghiChu.slice(0, 110)}`);
  }

  // quét QA-AUTOTEST do lượt này tạo (D-02)
  const st2 = await catalog('/admin/Catalog/StatusConfigs');
  // API bỏ qua Filter (đo 06/10) → đọc hết rồi lọc tiền tố ở đây.
  const ouLeft = await admin.evaluate(async () => { const r = await fetch('/api/identity/organization-units?MaxResultCount=1000'); return ((await r.json()).items || []).map((x) => x.displayName).filter((n) => n.startsWith('QA-AUTOTEST DM ')); });
  const sach = !st2.some((r) => r[1] === 'QA_AUTOTEST_TT' && r.some(isOn)) && !ouLeft.length;
  await browser.close();

  // vệ sinh dữ liệu thu được (E-01b)
  const ve = [];
  for (let i = 1; i < results.length; i++) if (results[i].ghiChu === results[i - 1].ghiChu) ve.push(`trùng từng byte: ${results[i - 1].id} & ${results[i].id}`);
  for (const r of results) if (/^(|Đang tải.*|Loading.*)$/i.test(r.ghiChu)) ve.push(`chuỗi mẫu: ${r.id}`);
  const invalidated = ve.length > 0;

  const fingerprint = { url: BASE, commit: sha, at: now.toISOString(), accounts: 'admin_A, chưa đăng nhập' };
  fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify({ runId, fingerprint, invalidated, results, cleanup, writes, blocked }, null, 1));
  const cnt = (s) => results.filter((r) => r.status === s).length;
  const md = [
    `# Danh mục (D-16 mục 2) — lượt ${runId}`, '',
    invalidated ? `> ⚠ **INVALIDATED** — ${ve.join('; ')}. CẤM trích số liệu từ lượt này (E-04).\n` : '',
    `- URL: ${BASE} · commit ${sha} · ${now.toISOString()} · tài khoản: admin_A, chưa đăng nhập`,
    `- Cổng dụng cụ đo: self-test ${st.pass}/${st.total} · vệ sinh dữ liệu: ${invalidated ? 'KHÔNG SẠCH' : 'SẠCH'}`,
    `- Kết quả: PASS ${cnt('Passed')} · FAIL ${cnt('Failed')} · BLOCKED ${cnt('Blocked')}`, '',
    '## Kết quả', '', '| Case | Trạng thái | Ghi chú | Bằng chứng |', '|---|---|---|---|',
    ...results.map((r) => `| ${r.id} | ${r.status} | ${r.ghiChu.replace(/\|/g, '/')} | ${r.bangChung || '—'} |`), '',
    '## Dọn dẹp (D-01, D-02)', '', '| Case | Mục | Kết quả |', '|---|---|---|',
    ...cleanup.map((c) => `| ${c.id} | ${c.muc} | ${c.ketQua} |`), '',
    `- Quét cuối lượt: trạng thái QA_AUTOTEST_TT đang dùng=${st2.some((r) => r[1] === 'QA_AUTOTEST_TT' && r.some(isOn))}; đơn vị «QA-AUTOTEST DM…» còn: ${ouLeft.join(', ') || 'không'} → ${sach ? 'SẠCH' : 'CLEANUP_FAILED'}`,
    `- Request ghi đã gửi (${writes.length}): ${writes.join(' · ') || 'không'}`,
    `- Request ghi bị chặn ở trình duyệt (${blocked.length}): ${blocked.join(' · ') || 'không'}`, '',
  ].join('\n');
  fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), md);
  console.log(`\n[Casey] PASS ${cnt('Passed')} · FAIL ${cnt('Failed')} · BLOCKED ${cnt('Blocked')} · vệ sinh=${invalidated ? 'KHÔNG SẠCH' : 'SẠCH'} · dọn=${sach ? 'SẠCH' : 'CLEANUP_FAILED'}`);
  console.log(`Báo cáo: ${rel(path.join(OUT, 'BATCH-REPORT.md'))}`);
}

const argv = process.argv.slice(2);
const gi = argv.indexOf('--ghi-sheet'); const ti = argv.indexOf('--tc');
const main = gi >= 0 ? ghiSheetMode(argv[gi + 1], ti >= 0 ? argv[ti + 1].split(',').map((s) => s.trim()) : []) : runMode(ti >= 0 ? argv[ti + 1].split(',').map((s) => s.trim()) : []);
main.catch((e) => { console.error('LỖI:', e.message); process.exit(1); });
