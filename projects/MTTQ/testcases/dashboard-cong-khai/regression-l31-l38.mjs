// Regression sau verify L-31 (#8116) / L-38 (#8189) — QA duyệt vòng 1+2 lúc 06/10 18:25.
// Vòng 1: từng giá trị Địa bàn + Trạng thái. Vòng 2: tổ hợp 2–4 bộ lọc, khoảng ngày, bộ lọc + ngày, giao rỗng.
// Mỗi phép: đặt giá trị bằng API Tom Select của ô chọn, bấm nút Lọc thật, lấy totalCount + trang 1 từ response;
// kỳ vọng tính độc lập từ dữ liệu gốc (toàn bộ hồ sơ công khai qua API, không lọc). Chỉ đọc.
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const dir = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(dir, '../../../..');
const { chromium } = require(path.join(repo, 'node_modules/playwright-core'));
const BASE = 'https://ubmattran-caobang.ddns.net';
const API = '/api/public/dashboard/petitions';
const stamp = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 16).replace(/\D/g, '');
const OUT = path.join(repo, 'projects/MTTQ/results/dashboard-cong-khai', stamp + '-regression-l31-l38');
const SEL = { category: '#cvFilterCategory', ward: '#cvFilterWard', status: '#cvFilterStatus', ou: '#cvFilterOu' };
const FIELD = { category: 'categoryName', ward: 'areaWardName', ou: 'assignedOrganizationUnitName' };

const ngay = (it) => (it.receivedAt || '').slice(0, 10);
function khop(it, f, opt) {
  for (const [k, o] of Object.entries(f)) {
    if (k === 'status') { if (!o.value.split(',').includes(it.status)) return false; }
    else if (k === 'from') { if (ngay(it) < o) return false; }
    else if (k === 'to') { if (ngay(it) > o) return false; }
    else if (it[FIELD[k]] !== o.text) return false;
  }
  return true;
}
function selfTest() {
  const it = { categoryName: 'A', areaWardName: 'W', status: 'NEW', receivedAt: '2026-10-02T00:00:00Z' };
  const ok = [
    khop(it, { ward: { text: 'W' } }),
    !khop(it, { ward: { text: 'X' } }),
    khop(it, { status: { value: 'NEW,X' } }),
    !khop(it, { status: { value: 'X' } }),
    khop(it, { from: '2026-10-02', to: '2026-10-02' }),
    !khop(it, { from: '2026-10-03' }),
    !khop({ ...it, areaWardName: null }, { ward: { text: 'W' } }),
  ];
  if (!ok.every(Boolean)) throw new Error('self-test ' + ok.filter(Boolean).length + '/' + ok.length);
  return ok.length + '/' + ok.length;
}

const st = selfTest();
const home = await fetch(BASE + '/');
const title = ((await home.text()).match(/<title>([^<]*)<\/title>/i) || [])[1] || '';
if (home.status !== 200) throw new Error('Sai hệ');
fs.mkdirSync(OUT, { recursive: true });
const t0 = new Date().toISOString();

// Phân trang API không ổn định khi nhiều hồ sơ trùng receivedAt (một lượt quét 655 dòng chỉ ra ~600 mã khác nhau),
// nên dữ liệu gốc = hợp nhiều lượt quét (nhiều kiểu sắp xếp + quét riêng từng ngày đông hồ sơ), bắt buộc đủ totalCount.
async function quet(q, m) {
  for (let k = 0; k < 3000; k += 50) {
    const j = await (await fetch(`${BASE}${API}?MaxResultCount=50&SkipCount=${k}${q}`)).json();
    for (const x of j.items) m.set(x.petitionId, x);
    if (!j.items.length || k + 50 >= j.totalCount) return j.totalCount;
  }
}
async function goc() {
  const m = new Map();
  const SORT = ['ReceivedAt%20ASC', 'ReceivedAt%20DESC', 'PetitionId%20ASC', 'PetitionId%20DESC', 'Status%20ASC', 'CategoryName%20ASC', 'AreaWardName%20DESC'];
  const total = await quet('', m);
  for (const s of SORT) await quet('&Sorting=' + s, m);
  const ngayDong = {};
  for (const x of m.values()) ngayDong[ngay(x)] = (ngayDong[ngay(x)] || 0) + 1;
  for (const d of Object.keys(ngayDong).filter((d) => ngayDong[d] > 40))
    for (const s of SORT) await quet(`&FromDate=${d}&ToDate=${d}&Sorting=${s}`, m);
  return { total, all: [...m.values()] };
}
const g0 = await goc();
if (g0.all.length !== g0.total) throw new Error(`Dữ liệu gốc thiếu: ${g0.all.length}/${g0.total} mã khác nhau — không chạy batch (E-01)`);
const fo = await (await fetch(BASE + '/api/public/petitions/form-options')).json();
const opt = {
  ward: fo.wards.map((x) => ({ value: x.value, text: x.text })),
  status: fo.statuses.map((x) => ({ value: x.value, text: x.text })),
  category: fo.categories.map((x) => ({ value: x.value, text: x.text })),
  ou: fo.organizationUnits.map((x) => ({ value: x.value, text: x.text })),
};
const dem = (k, o) => g0.all.filter((it) => khop(it, { [k]: o })).length;
const top = (k, n) => opt[k].map((o) => ({ o, n: dem(k, o) })).filter((x) => x.n > 0).sort((a, b) => b.n - a.n).slice(0, n).map((x) => x.o);

const phep = [];
for (const o of opt.ward) phep.push({ vong: 1, ten: 'Địa bàn = ' + o.text, f: { ward: o } });
for (const o of opt.status) phep.push({ vong: 1, ten: 'Trạng thái = ' + o.text, f: { status: o } });
const tw = top('ward', 5), tc = top('category', 4), ts = top('status', 4), tou = top('ou', 2);
for (const c of tc) for (const w of tw) phep.push({ vong: 2, ten: `Lĩnh vực ${c.text} + Địa bàn ${w.text}`, f: { category: c, ward: w } });
for (const s of ts) for (const w of tw.slice(0, 4)) phep.push({ vong: 2, ten: `Trạng thái ${s.text} + Địa bàn ${w.text}`, f: { status: s, ward: w } });
for (const c of tc.slice(0, 3)) for (const s of ts.slice(0, 3)) phep.push({ vong: 2, ten: `Lĩnh vực ${c.text} + Trạng thái ${s.text}`, f: { category: c, status: s } });
for (const c of tc.slice(0, 2)) for (const w of tw.slice(0, 2)) for (const s of ts.slice(0, 2)) phep.push({ vong: 2, ten: `3 bộ lọc: ${c.text} + ${w.text} + ${s.text}`, f: { category: c, ward: w, status: s } });
for (const u of tou) for (const w of tw.slice(0, 2)) phep.push({ vong: 2, ten: `4 bộ lọc: ${tc[0].text} + ${w.text} + ${ts[0].text} + ${u.text}`, f: { category: tc[0], ward: w, status: ts[0], ou: u } });
const NGAY = [['2026-09-01', '2026-09-30'], ['2026-10-02', '2026-10-02'], ['2026-09-15', null], [null, '2026-06-30'], ['2026-05-01', '2026-08-31']];
for (const [a, b] of NGAY) phep.push({ vong: 2, ten: `Khoảng ngày ${a || '…'} → ${b || '…'}`, f: { ...(a && { from: a }), ...(b && { to: b }) } });
for (const w of tw.slice(0, 2)) for (const [a, b] of NGAY.slice(0, 2)) phep.push({ vong: 2, ten: `Địa bàn ${w.text} + ngày ${a} → ${b}`, f: { ward: w, from: a, to: b } });
const wNho = opt.ward.find((o) => dem('ward', o) > 0 && dem('ward', o) < 5);
const sNho = opt.status.find((s) => wNho && g0.all.filter((it) => khop(it, { ward: wNho, status: s })).length === 0);
if (wNho && sNho) phep.push({ vong: 2, ten: `Giao rỗng: ${wNho.text} + ${sNho.text}`, f: { ward: wNho, status: sNho } });
phep.push({ vong: 2, ten: 'Giao rỗng: ngày 2026-01-01 → 2026-01-02', f: { from: '2026-01-01', to: '2026-01-02' } });

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ locale: 'vi-VN', viewport: { width: 1400, height: 1000 } });
let last = null;
page.on('response', async (r) => { if (r.url().includes(API)) last = { url: r.url().replace(BASE, ''), body: await r.json().catch(() => null) }; });
async function mo() {
  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForFunction(() => (document.querySelector('#cvFilterCategory')?.options.length || 0) > 5 && document.querySelector('#cvFilterWard')?.tomselect, { timeout: 30000 });
  await page.locator('table thead').first().scrollIntoViewIfNeeded();
  await page.waitForFunction(() => document.querySelectorAll("table tbody a[href*='/ho-so/']").length > 0, { timeout: 30000 });
}

const kq = [];
let i = 0;
for (const p of phep) {
  if (i++ % 25 === 0) await mo();
  await page.getByRole('button', { name: /^Xoá bộ lọc$/ }).click().catch(() => {});
  await page.waitForTimeout(600);
  await page.evaluate(({ f, SEL }) => {
    for (const k of Object.keys(SEL)) document.querySelector(SEL[k]).tomselect.clear(true);
    for (const [k, o] of Object.entries(f)) if (SEL[k]) document.querySelector(SEL[k]).tomselect.setValue(o.value, true);
    for (const [id, v] of [['#cvFilterFrom', f.from], ['#cvFilterTo', f.to]]) {
      const el = document.querySelector(id);
      el.type = v ? 'date' : 'text';
      el.value = v || '';
      el.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }, { f: p.f, SEL });
  last = null;
  await page.getByRole('button', { name: /^Lọc$/ }).click();
  for (let t = 0; t < 60 && !last; t++) await page.waitForTimeout(250);
  await page.waitForTimeout(400);
  const kyVong = g0.all.filter((it) => khop(it, p.f, opt)).length;
  const tong = last?.body?.totalCount ?? -1;
  const tr1 = last?.body?.items || [];
  const tr1Sai = tr1.filter((it) => !khop(it, p.f)).map((it) => it.petitionId);
  const thamSo = (last?.url || '').split('?')[1] || '';
  const rong = kyVong === 0 ? await page.locator('table tbody').innerText().then((t) => /Chưa có hồ sơ/.test(t)) : null;
  const dat = tong === kyVong && tr1Sai.length === 0 && (rong === null || rong);
  kq.push({ vong: p.vong, ten: p.ten, kyVong, tong, tr1: tr1.length, tr1Sai, thamSo, rong, ketQua: dat ? 'Khớp' : 'Lệch' });
  if (!dat) console.log('LỆCH', p.ten, kyVong, tong, tr1Sai.slice(0, 3).join(','), thamSo);
  await page.waitForTimeout(250);
}
await page.screenshot({ path: path.join(OUT, 'phep-cuoi.png') });
await browser.close();
const g1 = await goc();

const loi = [];
if (kq.some((x) => x.tong === -1)) loi.push(kq.filter((x) => x.tong === -1).length + ' phép không bắt được response');
const sauLoc = kq.filter((x) => Object.keys(phep.find((p) => p.ten === x.ten).f).length > 0 && !x.thamSo.match(/AreaWardId|Status|CategoryId|FromDate|ToDate|AssignedOrganizationUnitId/));
if (sauLoc.length) loi.push(sauLoc.length + ' phép response không mang tham số lọc (đọc nhầm lần tải mặc định)');
if (g1.total !== g0.total || g1.all.length !== g1.total) loi.push(`dữ liệu gốc đổi/thiếu trong lúc chạy: ${g0.total} → ${g1.total} (${g1.all.length} mã)`);
const doiTT = g1.all.filter((x) => { const o = g0.all.find((y) => y.petitionId === x.petitionId); return !o || o.status !== x.status || o.areaWardName !== x.areaWardName || o.categoryName !== x.categoryName; }).length;
if (doiTT) loi.push(`${doiTT} hồ sơ đổi trạng thái/địa bàn/lĩnh vực trong lúc chạy`);
const thucPhan = g0.all.filter((x) => x.areaWardName === 'Phường Thục Phán').length;
const trongDiaBan = g0.all.filter((x) => !x.areaWardName).length;
const tk = (v) => { const r = kq.filter((x) => x.vong === v); return `${r.filter((x) => x.ketQua === 'Khớp').length}/${r.length}`; };
const commit = execSync('git rev-parse --short HEAD', { cwd: repo }).toString().trim();
fs.writeFileSync(path.join(OUT, 'ket-qua.json'), JSON.stringify({ goc: g0.total, kq }, null, 2));
const lech = kq.filter((x) => x.ketQua === 'Lệch');
fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), [
  `# Regression L-31 (#8116) · L-38 (#8189) — vòng 1+2 (${stamp})`,
  '',
  loi.length ? `> ⚠ INVALIDATED: ${loi.join('; ')}. Không trích số.\n` : '',
  '## Dấu vân tay môi trường',
  `- URL đã bắn vào: ${BASE}/ (HTTP ${home.status}, tiêu đề «${title.trim()}»)`,
  `- Commit kho kiểm thử: ${commit} · Thời điểm: ${t0} → ${new Date().toISOString()}`,
  '- Tài khoản: không đăng nhập · Chromium headless · chỉ đọc',
  `- Self-test: ${st} · Vệ sinh: ${loi.length ? 'INVALIDATED' : 'SẠCH'} · Dữ liệu gốc ${g0.total} hồ sơ (đầu lượt) / ${g1.total} (cuối lượt)`,
  '',
  `- Đếm lại cho đối chứng verify 18:17: «Phường Thục Phán» ${thucPhan} hồ sơ · trống địa bàn ${trongDiaBan} hồ sơ`,
  '',
  '## Cách đo',
  '- Dữ liệu gốc: phân trang API không ổn định khi nhiều hồ sơ trùng ngày tiếp nhận (một lượt quét đủ 655 dòng chỉ ra ~600 mã khác nhau — lặp + sót ở ranh giới trang), nên gốc = hợp 8 lượt quét theo nhiều kiểu sắp xếp + quét riêng các ngày đông hồ sơ; chỉ chạy khi số mã khác nhau = totalCount.',
  '- Đặt giá trị bằng API Tom Select của ô chọn (Xoá bộ lọc trước mỗi phép), bấm nút «Lọc» thật, lấy `totalCount` + trang 1 từ response của chính lần bấm. Kỳ vọng đếm độc lập trên dữ liệu gốc (toàn bộ hồ sơ công khai, không lọc). Ngày so theo phần ngày của `receivedAt`, hai đầu tính cả. Giao rỗng: kỳ vọng 0 và bảng có câu «Chưa có hồ sơ…».',
  '- Không đo Cấp giải quyết (API không trả trường cấp) và ô tìm từ khóa.',
  '',
  '## Kết quả',
  `- Vòng 1 (từng giá trị Địa bàn ${opt.ward.length} + Trạng thái ${opt.status.length}): khớp ${tk(1)}`,
  `- Vòng 2 (tổ hợp, ngày, giao rỗng): khớp ${tk(2)}`,
  '',
  '## Phép lệch',
  ...(lech.length ? lech.map((x) => `- ${x.ten}: kỳ vọng ${x.kyVong}, giao diện ${x.tong}, trang 1 sai ${x.tr1Sai.length}${x.tr1Sai.length ? ' (' + x.tr1Sai.slice(0, 5).join(', ') + ')' : ''} · ${x.thamSo}`) : ['- Không có']),
  '',
].join('\n'));
console.log(JSON.stringify({ OUT, v1: tk(1), v2: tk(2), lech: lech.length, veSinh: loi }));
