// PUB-01 sau QA trả lời 07/10 09:59 (D-25):
// - PUB01_143: tự tạo hồ sơ QA-AUTOTEST do «Ban Quản lý Khu kinh tế tỉnh Cao Bằng» xử lý (import Excel, tình trạng «Đã giao sở/ngành»),
//   lọc trên trang công khai, rồi soft-delete và đọc lại xác nhận đã mất.
// - PUB01_263: lọc Tất cả, cột Đơn vị xử lý của từng dòng trang 1 khớp đơn vị trên trang chi tiết hồ sơ.
// - PUB01_285: chụp bằng chứng vùng phân trang không hiện tổng số hồ sơ (bug, QA xác nhận).
// node run-pub01-d20.mjs [--tc=PUB01_143,PUB01_263,PUB01_285]
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { loadEnv } from '../../../../shared/workbook-mau/ghi-sheet.mjs';

loadEnv();
const require = createRequire(import.meta.url);
const dir = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(dir, '../../../..');
const requireRoot = createRequire(path.join(repo, 'package.json'));
const { chromium } = requireRoot('playwright');
const XLSX = requireRoot('xlsx');
const { Client } = require(path.join(repo, 'projects/MTTQ/automation/lib/client.js'));

const BASE = 'https://ubmattran-caobang.ddns.net';
const API_LIST = '/api/public/dashboard/petitions';
const OU = 'Ban Quản lý Khu kinh tế tỉnh Cao Bằng';
const stamp = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 16).replace(/\D/g, '');
const OUT = path.join(repo, 'projects/MTTQ/results/dashboard-cong-khai', stamp + '-d20');
const MARK = `QA-AUTOTEST-PUB143-${stamp}`;
const chi = (process.argv.find((a) => a.startsWith('--tc=')) || '').slice(5).split(',').filter(Boolean);
const can = (id) => !chi.length || chi.includes(id);
const MAU_CHO = /^(Đang tải|Đang tìm kiếm|Loading)/i;

function selfTest() {
  const ok = [
    /KN-\d{8}-[0-9A-F]+/.test('KN-20261002-5297548D'),
    MAU_CHO.test('Đang tải danh sách…'),
    !MAU_CHO.test(OU),
    'Đơn vị xử lý Ban Quản lý Khu kinh tế tỉnh Cao Bằng Trạng thái'.includes(OU),
    !'Đơn vị xử lý Sở Nội vụ'.includes(OU),
  ];
  const dat = ok.filter(Boolean).length;
  if (dat !== ok.length) throw new Error(`self-test ${dat}/${ok.length}`);
  return `${dat}/${ok.length}`;
}

const kq = [];
const don = [];
function add(id, status, evidence, extra = {}) {
  kq.push({ id, status, evidence: evidence.replace(/\s+/g, ' ').trim(), ...extra });
  console.log(id, status, evidence.slice(0, 300));
}

async function toanBo(urlTrang) {
  const u = new URL(BASE + urlTrang);
  u.searchParams.set('MaxResultCount', '50');
  const all = [];
  for (let skip = 0; skip < 3000; skip += 50) {
    u.searchParams.set('SkipCount', String(skip));
    const j = await (await fetch(u)).json();
    all.push(...(j.items || []));
    if (!j.items?.length || all.length >= j.totalCount) return { total: j.totalCount, items: all };
    await new Promise((r) => setTimeout(r, 300));
  }
  return { total: -1, items: all };
}

async function main() {
  const st = selfTest();
  const home = await fetch(BASE + '/');
  const title = ((await home.text()).match(/<title>([^<]*)<\/title>/i) || [])[1] || '';
  if (home.status !== 200) throw new Error('Sai hệ: HTTP ' + home.status);
  fs.mkdirSync(path.join(OUT, 'evidence'), { recursive: true });

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ locale: 'vi-VN', viewport: { width: 1400, height: 1000 }, ignoreHTTPSErrors: true, acceptDownloads: true });
  const page = await context.newPage();
  const t0 = new Date().toISOString();

  let lastList = null;
  page.on('response', async (r) => {
    if (!r.url().includes(API_LIST)) return;
    try {
      lastList = { url: r.url().replace(BASE, ''), status: r.status(), body: await r.json() };
    } catch {
      lastList = { url: r.url().replace(BASE, ''), status: r.status(), body: null };
    }
  });

  async function choBang() {
    await page.locator('table thead').first().scrollIntoViewIfNeeded();
    await page.waitForFunction(
      () => {
        const t = document.querySelector('table tbody')?.innerText || '';
        return document.querySelectorAll("table tbody a[href*='/ho-so/']").length > 0 || /Chưa có hồ sơ/.test(t);
      },
      { timeout: 30000 },
    );
    await page.waitForTimeout(300);
  }
  async function go() {
    lastList = null;
    await page.goto(BASE + '/', { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForFunction(() => (document.querySelector('#cvFilterOu')?.options.length || 0) > 5, { timeout: 30000 });
    await choBang();
  }
  async function dong() {
    return page.evaluate(() =>
      [...document.querySelectorAll('table tbody tr')]
        .filter((r) => r.getBoundingClientRect().height > 0 && r.cells.length >= 6)
        .map((r) => {
          const c = [...r.cells].map((x) => x.innerText.replace(/\s+/g, ' ').trim());
          return { ma: (c[0].match(/KN-\d{8}-[0-9A-F]+/) || [''])[0], donVi: c[4], trangThai: c[5] };
        }),
    );
  }
  async function shot(id, ten, full = false, p = page) {
    const d = path.join(OUT, 'evidence', id);
    fs.mkdirSync(d, { recursive: true });
    await p.addStyleTag({ content: 'table tbody td:nth-child(2){filter:blur(5px)!important}' }).catch(() => {});
    const f = path.join(d, `${id}__${ten}.png`);
    await p.screenshot({ path: f, fullPage: full });
    return path.relative(OUT, f).replace(/\\/g, '/');
  }
  async function chonTs(sel, text) {
    const wrap = page.locator(sel + ' + .ts-wrapper');
    await wrap.locator('.ts-control').click();
    await page.waitForTimeout(250);
    await wrap.locator('.option', { hasText: text }).first().click();
    await page.waitForTimeout(250);
    await page.keyboard.press('Escape');
    return wrap.locator('.ts-control').innerText().then((t) => t.replace(/\s+/g, ' ').trim());
  }
  async function bamLoc() {
    lastList = null;
    await page.getByRole('button', { name: /^Lọc$/ }).first().click();
    for (let i = 0; i < 60 && !lastList; i++) await page.waitForTimeout(250);
    await choBang();
    return lastList;
  }

  // ---- PUB01_263: lọc Tất cả → cột Đơn vị xử lý khớp trang chi tiết
  if (can('PUB01_263')) {
    try {
      await go();
      const hienOu = await page.locator('#cvFilterOu + .ts-wrapper .ts-control').innerText().then((t) => t.replace(/\s+/g, ' ').trim());
      const res = await bamLoc();
      const rows = await dong();
      const anh = await shot('PUB01_263', 'danh-sach-loc-tat-ca');
      const items = res?.body?.items || [];
      const ss = [];
      for (const r of rows) {
        const p2 = await context.newPage();
        await p2.goto(`${BASE}/ho-so/${r.ma}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
        await p2.waitForFunction((m) => document.body.innerText.includes(m), r.ma, { timeout: 20000 });
        await p2.waitForTimeout(400);
        const text = (await p2.locator('body').innerText()).replace(/\s+/g, ' ');
        const api = items.find((x) => x.petitionId === r.ma)?.assignedOrganizationUnitName || '';
        ss.push({ ma: r.ma, luoi: r.donVi, api, chiTietCo: !!r.donVi && text.includes(r.donVi) });
        if (ss.length === 1) await shot('PUB01_263', 'chi-tiet-dong-1', false, p2);
        await p2.close();
      }
      const lech = ss.filter((x) => !x.luoi || !x.chiTietCo || x.luoi !== x.api);
      const ok = hienOu && !/Ban Quản lý|Sở|UBND|HĐND|Ủy ban/.test(hienOu) && rows.length > 0 && lech.length === 0;
      add('PUB01_263', ok ? 'Passed' : 'Failed', `bộ lọc Đơn vị xử lý hiện «${hienOu}» (Tất cả) · bấm Lọc gọi ${res?.url} → ${res?.status} · trang 1 ${rows.length} dòng · đối chiếu từng dòng với trang chi tiết /ho-so/{mã} và API: lệch ${lech.length}${lech.length ? ' (' + lech.slice(0, 3).map((x) => `${x.ma}: lưới «${x.luoi}» api «${x.api}» chi tiết có=${x.chiTietCo}`).join('; ') + ')' : ''} · mẫu: ${ss.slice(0, 3).map((x) => `${x.ma}=«${x.luoi}»`).join('; ')} · ảnh ${anh}`, { anh, ss });
    } catch (e) {
      add('PUB01_263', 'Blocked', 'Lỗi thao tác: ' + String(e.message).slice(0, 200));
    }
  }

  // ---- PUB01_285: bằng chứng bug — vùng danh sách/phân trang không có tổng số hồ sơ
  if (can('PUB01_285')) {
    try {
      await go();
      const total = lastList?.body?.totalCount;
      const vung = await page.evaluate(() => {
        const t = document.querySelector('table');
        const sec = t?.closest('section, .card') || t?.parentElement?.parentElement;
        return (sec?.innerText || '').replace(/\s+/g, ' ');
      });
      const pag = await page.evaluate(() => (document.querySelector('.pagination, nav[aria-label*=trang i], [class*=pag]')?.innerText || '').replace(/\s+/g, ' '));
      const coTong = total != null && new RegExp(`(^|\\D)${total}(\\D|$)`).test(vung.replace(/KN-\d{8}-[0-9A-F]+/g, ''));
      const coChuTong = /tổng|kết quả|hồ sơ\s*\d/i.test(vung.replace(/Danh sách hồ sơ kiến nghị/i, ''));
      await page.locator('.pagination, [class*=pag]').first().scrollIntoViewIfNeeded().catch(() => {});
      const anh = await shot('PUB01_285', 'phan-trang-khong-tong');
      add('PUB01_285', coTong ? 'Passed' : 'Failed', `API ${lastList?.url} totalCount=${total} · vùng danh sách có số ${total}=${coTong} · có chữ «tổng/kết quả»=${coChuTong} · thanh phân trang: «${pag.slice(0, 120)}» · ảnh ${anh}`, { anh, total, pag });
    } catch (e) {
      add('PUB01_285', 'Blocked', 'Lỗi thao tác: ' + String(e.message).slice(0, 200));
    }
  }

  // ---- PUB01_143: seed qua import → lọc → dọn
  let admin = null;
  if (can('PUB01_143')) {
    const ghiChu = [];
    try {
      if (!process.env.MTTQ_ADMIN_PASS) throw Object.assign(new Error('thiếu MTTQ_ADMIN_PASS trong .env'), { cause: 'ACCOUNT' });
      admin = new Client('pub143');
      if (!(await admin.login(process.env.MTTQ_ADMIN_USER || 'admin', process.env.MTTQ_ADMIN_PASS)).ok) throw new Error('API admin không đăng nhập được');
      const ctxAdmin = await browser.newContext({ locale: 'vi-VN', viewport: { width: 1400, height: 1000 }, ignoreHTTPSErrors: true, acceptDownloads: true });
      const pa = await ctxAdmin.newPage();
      await pa.goto(`${BASE}/Account/Login`, { waitUntil: 'domcontentloaded', timeout: 45000 });
      await pa.fill('input[name="LoginInput.UserNameOrEmailAddress"]', process.env.MTTQ_ADMIN_USER || 'admin');
      await pa.fill('input[name="LoginInput.Password"]', process.env.MTTQ_ADMIN_PASS);
      await Promise.all([pa.waitForURL((u) => !/Login/i.test(u.pathname), { timeout: 30000 }).catch(() => {}), pa.click('button[type="submit"]')]);
      await pa.goto(`${BASE}/admin/Petitions/Import`, { waitUntil: 'domcontentloaded', timeout: 60000 });
      const [dl] = await Promise.all([pa.waitForEvent('download', { timeout: 30000 }), pa.locator('a, button').filter({ hasText: /Tải mẫu Excel/i }).first().click()]);
      const tpl = path.join(OUT, 'PUB01_143-mau.xlsx');
      await dl.saveAs(tpl);
      const wb = XLSX.readFile(tpl);
      const H = XLSX.utils.sheet_to_json(wb.Sheets.HoSo_Import, { header: 1, defval: '' })[0];
      const row = XLSX.utils.sheet_to_json(wb.Sheets.TinhHuong_Mau, { header: 1, defval: '' })[2].slice();
      const chuan = (s) => String(s).replace(/\*/g, '').replace(/\s+/g, ' ').trim();
      const set = (k, v) => {
        const i = H.findIndex((h) => chuan(h) === k);
        if (i < 0) throw Object.assign(new Error('Mẫu import thiếu cột ' + k), { cause: 'DATA' });
        row[i] = v;
      };
      set('STT', '1');
      set('Tên người kiến nghị', `${MARK} Nguyễn`);
      set('Điện thoại', '0900000000');
      set('Email', `qa-autotest-pub143-${stamp}@example.com`);
      set('Địa chỉ', `${MARK} địa chỉ`);
      set('Nội dung kiến nghị', `${MARK} hồ sơ thử lọc Đơn vị xử lý trang công khai`);
      set('Đề xuất', `${MARK} đề xuất`);
      set('Tình trạng import', 'Đã giao sở/ngành');
      set('Nội dung kết quả/trả lời', '');
      set('Công khai Dashboard', 'Có');
      set('Đơn vị xử lý chính', OU);
      set('Đơn vị phối hợp', '');
      set('Xã/Phường thụ lý', 'Ủy ban MTTQ Việt Nam Phường Thục Phán');
      const file = path.join(OUT, 'PUB01_143-import.xlsx');
      const out = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(out, XLSX.utils.aoa_to_sheet([H, row]), 'HoSo_Import');
      for (const n of wb.SheetNames) if (n !== 'HoSo_Import') XLSX.utils.book_append_sheet(out, wb.Sheets[n], n);
      XLSX.writeFile(out, file);
      await pa.goto(`${BASE}/admin/Petitions/Import`, { waitUntil: 'domcontentloaded', timeout: 60000 });
      await pa.locator('input[type="file"]').first().setInputFiles(file);
      await pa.locator('button').filter({ hasText: /Kiểm tra xem trước/i }).first().click();
      await pa.waitForTimeout(4500);
      const rowTxt = ((await pa.locator('tbody tr').first().innerText().catch(() => '')) || '').replace(/\s+/g, ' ').slice(0, 300);
      const save = pa.locator('button').filter({ hasText: /Lưu vào hệ thống/i }).first();
      if (/Lỗi/.test(rowTxt) || !(await save.isVisible().catch(() => false)) || (await save.isDisabled().catch(() => true))) {
        const a = await shot('PUB01_143', 'xem-truoc-loi', true, pa);
        throw Object.assign(new Error(`Xem trước import không cho lưu: «${rowTxt}» · ảnh ${a}`), { cause: 'DATA' });
      }
      await save.click();
      await pa.waitForTimeout(800);
      const ok = pa.locator('button').filter({ hasText: /^Đồng ý$/i }).last();
      if (await ok.isVisible().catch(() => false)) await ok.click();
      await pa.waitForTimeout(5000);

      let it = null;
      for (let i = 0; i < 8 && !it; i++) {
        const r = await admin.json('GET', `/api/app/petition?accessMode=All&includeDeleted=false&filter=${encodeURIComponent(MARK)}&maxResultCount=20`);
        it = (r.data?.items || []).find((x) => `${x.contentPreview || ''} ${x.senderFullName || ''} ${x.senderDisplayName || ''}`.includes(MARK));
        if (!it) await new Promise((r) => setTimeout(r, 2000));
      }
      if (!it) throw Object.assign(new Error('Import xong nhưng không tìm thấy hồ sơ theo nội dung'), { cause: 'DATA' });
      don.push({ id: it.id, ma: it.petitionId });
      const ct = (await admin.json('GET', `/api/app/petition/${it.id}`)).data || {};
      ghiChu.push(`seed ${it.petitionId}: bước «${ct.workflowStageLabel || ''}», đơn vị đang giữ «${ct.assignedOrganizationUnitName || ''}»`);
      await ctxAdmin.close();

      // trang công khai có thấy hồ sơ seed không
      let pub = null;
      for (let i = 0; i < 6 && !pub; i++) {
        const j = await (await fetch(`${BASE}${API_LIST}?SkipCount=0&MaxResultCount=50&Sorting=ReceivedAt%20DESC&Filter=${encodeURIComponent(it.petitionId)}`)).json().catch(() => ({}));
        pub = (j.items || []).find((x) => x.petitionId === it.petitionId);
        if (!pub) {
          const all = await toanBo(`${API_LIST}?Sorting=ReceivedAt%20DESC`);
          pub = all.items.find((x) => x.petitionId === it.petitionId);
        }
        if (!pub) await new Promise((r) => setTimeout(r, 3000));
      }
      if (!pub) throw Object.assign(new Error(`${ghiChu.join(' · ')} · hồ sơ seed không xuất hiện trên API công khai`), { cause: 'DATA' });
      ghiChu.push(`API công khai: đơn vị «${pub.assignedOrganizationUnitName}», trạng thái «${pub.statusLabel}»`);

      await go();
      if (!(await page.getByRole('link', { name: /Đăng nhập/ }).first().isVisible().catch(() => false))) throw Object.assign(new Error('trang công khai đang ở trạng thái đã đăng nhập — sai điều kiện «Chưa đăng nhập»'), { cause: 'TOOL' });
      const hien = await chonTs('#cvFilterOu', OU);
      const res = await bamLoc();
      const rows = await dong();
      const anh = await shot('PUB01_143', 'sau-loc');
      const all = await toanBo(res.url);
      const sai = all.items.filter((x) => x.assignedOrganizationUnitName !== OU);
      const uiSai = rows.filter((r) => r.donVi !== OU);
      const coSeed = rows.some((r) => r.ma === it.petitionId);
      const okLoc = hien.includes(OU) && rows.length > 0 && uiSai.length === 0 && sai.length === 0 && coSeed;
      add('PUB01_143', okLoc ? 'Passed' : 'Failed', `${ghiChu.join(' · ')} · chọn «${hien}» → Lọc gọi ${res.url} → ${res.status}, tổng ${all.total} · UI ${rows.length} dòng, dòng khác đơn vị ${uiSai.length} · API dòng khác đơn vị ${sai.length} · hồ sơ seed có trên danh sách=${coSeed} · ảnh ${anh}`, { anh, seed: it.petitionId });
    } catch (e) {
      add('PUB01_143', 'Blocked', `${ghiChu.join(' · ')}${ghiChu.length ? ' · ' : ''}${e.cause || 'Lỗi'}: ${String(e.message).slice(0, 300)}`);
    }
  }

  // ---- Dọn (D-01, D-02): soft-delete → đọc lại admin + trang công khai
  const ketQuaDon = [];
  if (admin) {
    const sweep = await admin.json('GET', `/api/app/petition?accessMode=All&includeDeleted=false&filter=${encodeURIComponent('QA-AUTOTEST-PUB143')}&maxResultCount=50`);
    for (const x of sweep.data?.items || []) if (!don.some((d) => d.id === x.id)) don.push({ id: x.id, ma: x.petitionId, sweeper: true });
    for (const d of don) {
      const r = await admin.json('POST', `/api/app/petition/${d.id}/soft-delete`, { reason: `${MARK} dọn sau PUB01_143` });
      const con = await admin.json('GET', `/api/app/petition?accessMode=All&includeDeleted=false&filter=${encodeURIComponent(d.ma)}&maxResultCount=5`);
      const conAdmin = (con.data?.items || []).filter((x) => x.id === d.id).length;
      const pubAll = await toanBo(`${API_LIST}?Sorting=ReceivedAt%20DESC`);
      const conPub = pubAll.items.filter((x) => x.petitionId === d.ma).length;
      ketQuaDon.push({ ...d, softDelete: r.status, conAdmin, conPub, ok: r.status < 300 && conAdmin === 0 && conPub === 0 });
    }
  }

  await browser.close();

  const loi = [];
  for (let i = 1; i < kq.length; i++) if (kq[i].evidence === kq[i - 1].evidence) loi.push(`${kq[i].id} trùng y hệt ${kq[i - 1].id}`);
  for (const x of kq) {
    if (MAU_CHO.test(x.evidence)) loi.push(x.id + ' bằng chứng là chuỗi chờ');
    if (x.status === 'Passed' && !x.anh) loi.push(x.id + ' Passed không ảnh');
  }
  const veSinh = loi.length ? 'INVALIDATED — ' + loi.join('; ') : 'SẠCH';
  const donOk = ketQuaDon.every((x) => x.ok);
  const commit = execSync('git rev-parse --short HEAD', { cwd: repo }).toString().trim();
  fs.writeFileSync(path.join(OUT, 'ket-qua.json'), JSON.stringify({ veSinh, kq, don: ketQuaDon }, null, 2));
  const md = [
    `# Báo cáo kiểm thử — MTTQ PUB-01 sau QA trả lời 07/10 (${stamp})`,
    '',
    loi.length ? `> ⚠ INVALIDATED: ${loi.join('; ')}. Không trích số từ lượt này.\n` : '',
    !donOk ? `> ⚠ CLEANUP_FAILED: ${JSON.stringify(ketQuaDon.filter((x) => !x.ok))}\n` : '',
    '## Dấu vân tay môi trường',
    `- URL đã bắn vào: ${BASE}/ (HTTP ${home.status}, tiêu đề «${title.trim()}»)`,
    '- Phiên bản hệ thống: trang công khai không hiện số phiên bản',
    `- Commit kho kiểm thử: ${commit} (runner \`run-pub01-d20.mjs\` mới, chưa commit lúc chạy)`,
    `- Thời điểm: ${t0} → ${new Date().toISOString()}`,
    '- Tài khoản: trang công khai không đăng nhập; tạo/dọn hồ sơ seed bằng admin_A · Chromium headless · lane ui',
    '',
    '## Cổng',
    `- Dụng cụ đo: self-test ${st}. Vệ sinh dữ liệu thu được: ${veSinh}.`,
    `- Dữ liệu: PUB01_143 tạo hồ sơ tiền tố \`${MARK}\` bằng import Excel (D-13 mục 4, D-25). Cột «Thông tin người gửi» làm mờ trước khi chụp.`,
    '',
    '## Kết quả',
    ...kq.map((r) => `- **${r.id}** ${r.status}: ${r.evidence}`),
    '',
    '## Dọn dẹp',
    ketQuaDon.length
      ? ketQuaDon.map((x) => `- ${x.ma}${x.sweeper ? ' (sweeper)' : ''}: soft-delete HTTP ${x.softDelete} · còn ở danh sách admin (không gồm đã xoá) ${x.conAdmin} · còn trên API công khai ${x.conPub} → ${x.ok ? 'sạch' : 'CLEANUP_FAILED'}`).join('\n')
      : '- Không tạo bản ghi nào.',
    '',
  ].join('\n');
  fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), md);
  console.log(JSON.stringify({ OUT, veSinh, don: ketQuaDon }));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
