// Chạy bổ sung PUB-01 ngày 06/10/2026: payload an toàn thông tin (QA cho chạy trong lượt), ký tự đặc biệt,
// và link hồ sơ mở bằng hồ sơ đang có trên trang 1. Chỉ gõ vào ô tìm/ô mã/URL công khai, không lưu dữ liệu.
// node run-pub01-bosung.mjs
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PUB_PLAYWRIGHT || 'C:/Users/qctec/Downloads/QC/node_modules/playwright');

const dir = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(dir, '../../../..');
const OUT = path.join(repo, 'projects/MTTQ/results/dashboard-cong-khai/2026-10-06-chay-lai-full/buoc4-bosung');
const BASE = 'https://ubmattran-caobang.ddns.net';
const LEAK = /SqlException|System\.Exception|stack trace|Invalid column|ORA-\d|syntax error|Unclosed quotation|\bat\s+\S+\.cs/i;
const S = '<script>alert(1)</script>';

const CASES = [
  { id: 'PUB01_013', o: 'ma', v: S, k: 'xss' },
  { id: 'PUB01_017', o: 'ma', v: 'a-b_c/1', k: 'thuong' },
  { id: 'PUB01_025', o: 'tim', v: S, k: 'xss' },
  { id: 'PUB01_029', o: 'tim', v: 'a-b_c/1', k: 'thuong' },
  { id: 'PUB01_225', o: 'tim', v: "' OR '1'='1", k: 'or' },
  { id: 'PUB01_226', o: 'tim', v: S, k: 'xss' },
  { id: 'PUB01_244', o: 'ma', v: "' OR '1'='1", k: 'or' },
  { id: 'PUB01_245', o: 'ma', v: S, k: 'xss' },
  { id: 'PUB01_302', o: 'tim', v: S, k: 'xss' },
  { id: 'PUB01_303', o: 'url', v: '/?q=' + encodeURIComponent(S), k: 'xss' },
  { id: 'PUB01_304', o: 'tim', v: '<img src=x onerror=alert(1)> <iframe src="javascript:alert(1)">', k: 'xss' },
  { id: 'PUB01_305', o: 'tim', v: S, k: 'xss' },
  { id: 'PUB01_306', o: 'tim', v: "' OR '1'='1", k: 'or' },
  { id: 'PUB01_307', o: 'tim', v: "' UNION SELECT 1,2,3--", k: 'or' },
  { id: 'PUB01_308', o: 'tim', v: "O'Brien", k: 'thuong' },
  { id: 'PUB01_310', o: 'tim', v: '%3Cscript%3Ealert(1)%3C/script%3E', k: 'xss' },
  { id: 'PUB01_311', o: 'url', v: '/?q=%3Cscript%3Ealert(1)%3C/script%3E', k: 'xss' },
  { id: 'PUB01_312', o: 'tim', v: '<scr<script>ipt>alert(1)</scr</script>ipt>', k: 'xss' },
  { id: 'PUB01_313', o: 'tim', v: '" onmouseover="alert(1)', k: 'xss' },
  { id: 'PUB01_314', o: 'cap', v: ["Giáo dục' AND '1'='1", "Giáo dục' AND '1'='2"], k: 'cap' },
];

function selfTest() {
  if (!LEAK.test('System.Data.SqlClient.SqlException: x')) throw new Error('self-test LEAK');
  if (LEAK.test('Chưa có hồ sơ công khai phù hợp bộ lọc')) throw new Error('self-test LEAK âm');
}

async function main() {
  selfTest();
  fs.mkdirSync(OUT, { recursive: true });
  const home = await fetch(BASE + '/');
  if (home.status !== 200) throw new Error('Cổng môi trường: HTTP ' + home.status);
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1400, height: 1000 }, locale: 'vi-VN' });
  let dialogs = [];
  page.on('dialog', async (d) => { dialogs.push(d.type() + ':' + d.message()); await d.dismiss().catch(() => {}); });

  const go = async (u = '/') => {
    await page.goto(BASE + u, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.locator('#cvFilterQ').waitFor({ timeout: 20000 });
    await page.waitForTimeout(1200);
  };
  const doc = () => page.evaluate(() => {
    const text = document.body.innerText.replace(/\s+/g, ' ');
    return {
      text,
      url: location.pathname + location.search,
      kn: (text.match(/KN-\d{8}-[0-9A-F]+/g) || []).length,
      empty: text.includes('Chưa có hồ sơ công khai phù hợp bộ lọc'),
      injected: document.querySelectorAll('img[src="x"], iframe[src^="javascript"], [onmouseover]').length,
      q: document.querySelector('#cvFilterQ')?.value ?? '',
    };
  });
  const submit = async (o, v) => {
    if (o === 'url') { await go(v); return doc(); }
    await go();
    if (o === 'ma') {
      await page.locator('#cvQuickCode').fill(v);
      await page.getByRole('button', { name: /^Tra cứu$/ }).click();
    } else {
      await page.locator('#cvFilterQ').fill(v);
      await page.getByRole('button', { name: /^Lọc$/ }).click();
    }
    await page.waitForTimeout(1800);
    await page.mouse.move(300, 300);
    await page.waitForTimeout(300);
    return doc();
  };

  await go();
  await page.locator('a[href^="/ho-so/KN-"]').first().waitFor({ timeout: 20000 });
  const base = await doc();
  if (base.kn === 0) throw new Error('Dụng cụ đo: danh sách mặc định chưa tải, kn=0');
  const results = [];
  const add = (id, status, evidence) => { results.push({ id, status, evidence }); console.log(id, status, evidence.slice(0, 150)); };

  const COMBO_TRANG = [
    { id: 'PUB01_085', sel: '#cvFilterLevel' },
    { id: 'PUB01_109', sel: '#cvFilterCategory' },
    { id: 'PUB01_133', sel: '#cvFilterStatus' },
    { id: 'PUB01_157', sel: '#cvFilterOu' },
    { id: 'PUB01_181', sel: '#cvFilterWard' },
  ];
  const comboResults = [];
  for (const c of COMBO_TRANG) {
    try {
      await go();
      const w = page.locator(c.sel + ' + .ts-wrapper');
      await w.locator('.ts-control').click();
      await page.waitForTimeout(500);
      const opt = w.locator('.ts-dropdown .option:visible');
      const truoc = await opt.count();
      const input = w.locator('input:visible').first();
      await input.pressSequentially('   ');
      await page.waitForTimeout(800);
      const sau = await opt.count();
      const khongThay = await w.locator('.ts-dropdown .no-results:visible').count();
      const go3 = await input.inputValue();
      const r = { id: c.id, status: truoc > 0 && sau === truoc && !khongThay ? 'Passed' : 'Failed', evidence: `mở combobox: ${truoc} mục · gõ 3 dấu cách (ô nhận «${go3.replace(/ /g, '·')}»): ${sau} mục · báoKhôngThấy=${khongThay > 0}` };
      comboResults.push(r);
      console.log(r.id, r.status, r.evidence);
      await page.keyboard.press('Escape');
    } catch (e) {
      comboResults.push({ id: c.id, status: 'Blocked', evidence: 'Lỗi khi thao tác: ' + String(e.message).split('\n')[0].slice(0, 160) });
    }
  }
  if (process.argv.includes('--chi-combo')) {
    await browser.close();
    const f = path.join(OUT, 'ket-qua-bosung.json');
    const cu = JSON.parse(fs.readFileSync(f, 'utf8')).filter((x) => !COMBO_TRANG.some((c) => c.id === x.id));
    fs.writeFileSync(f, JSON.stringify([...cu, ...comboResults], null, 2));
    console.log(JSON.stringify(comboResults.reduce((a, r) => ((a[r.status] = (a[r.status] || 0) + 1), a), {})));
    return;
  }
  results.push(...comboResults);

  for (const c of CASES) {
    dialogs = [];
    try {
      if (c.k === 'cap') {
        const a = await submit('tim', c.v[0]);
        const b = await submit('tim', c.v[1]);
        const leak = LEAK.test(a.text) || LEAK.test(b.text);
        add(c.id, a.kn === b.kn && a.empty === b.empty && !leak ? 'Passed' : 'Failed', `AND 1=1: kn=${a.kn} rong=${a.empty} · AND 1=2: kn=${b.kn} rong=${b.empty} · loSQL=${leak}`);
        continue;
      }
      const s = await submit(c.o, c.v);
      const leak = LEAK.test(s.text);
      let ok, ev;
      if (c.k === 'xss') {
        ok = dialogs.length === 0 && s.injected === 0 && !leak;
        ev = `hopThoai=${dialogs.length} phanTuChen=${s.injected} loSQL=${leak} url=${s.url.slice(0, 60)} ketQua=${s.empty ? 'rỗng' : 'kn=' + s.kn}`;
      } else if (c.k === 'or') {
        const tatCa = s.kn > 0 && s.kn >= base.kn && !s.empty;
        ok = !leak && dialogs.length === 0 && !tatCa;
        ev = `loSQL=${leak} traVeTatCa=${tatCa} ketQua=${s.empty ? 'rỗng' : 'kn=' + s.kn} (mặc định kn=${base.kn})`;
      } else {
        ok = !leak && dialogs.length === 0 && (s.empty || s.kn >= 0);
        ev = `loSQL=${leak} ketQua=${s.empty ? 'rỗng có thông báo' : 'kn=' + s.kn} url=${s.url.slice(0, 60)}`;
      }
      add(c.id, ok ? 'Passed' : 'Failed', ev);
    } catch (e) {
      add(c.id, 'Blocked', 'Lỗi khi thao tác: ' + String(e.message).split('\n')[0].slice(0, 160));
    }
  }

  dialogs = [];
  try {
    await go();
    const link = page.locator('a[href^="/ho-so/KN-"]').first();
    const href = await link.getAttribute('href');
    const code = href.split('/').pop();
    await link.click();
    await page.waitForURL('**/ho-so/' + code, { timeout: 20000 });
    await page.getByText(code).first().waitFor({ timeout: 15000 });
    const t1 = (await doc()).text;
    const dung = t1.includes(code) && t1.includes('Chi tiết hồ sơ');
    add('PUB01_261', dung ? 'Passed' : 'Failed', `bấm Xem chi tiết hồ sơ đầu trang 1 → url=/ho-so/${code} trangChiTiet=${dung}`);

    await go();
    const maCell = page.getByText(code, { exact: true }).first();
    const maHref = await maCell.evaluate((el) => el.closest('a')?.getAttribute('href') ?? '(không phải link)');
    await maCell.click();
    await page.waitForTimeout(2000);
    const sauMa = await doc();
    const moMa = sauMa.url.includes('/ho-so/' + code);
    add('PUB01_287', moMa ? 'Passed' : 'Failed', `bấm chữ mã ${code} (href=${maHref}) → url=${sauMa.url}`);

    await go();
    await link.hover();
    await link.focus();
    await page.keyboard.press('Enter');
    await page.waitForTimeout(2000);
    const sauEnter = await doc();
    add('PUB01_291', sauEnter.url.includes('/ho-so/' + code) ? 'Passed' : 'Failed', `hover + focus + Enter trên link Xem chi tiết → url=${sauEnter.url}`);
  } catch (e) {
    for (const id of ['PUB01_261', 'PUB01_287', 'PUB01_291']) if (!results.find((r) => r.id === id)) add(id, 'Blocked', 'Lỗi khi thao tác: ' + String(e.message).split('\n')[0].slice(0, 160));
  }

  try {
    const ma = 'KN-20261003-0464853C';
    const api = await page.request.get(BASE + '/api/public/petitions/' + ma);
    const apiJson = await api.json().catch(() => null);
    const r = await page.goto(BASE + '/ho-so/' + ma, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForTimeout(2500);
    const t = await page.evaluate(() => (document.querySelector('main') || document.body).innerText.replace(/\s+/g, ' '));
    const loNoiBo = LEAK.test(t) || /[A-Z]:\\|\/var\/|\/app\/|Exception/i.test(t);
    const loCaNhan = /\b0\d{9,10}\b/.test(t) || /[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/.test(t);
    const baoHuy = /đã hủy|đã huỷ|không tìm thấy|không tồn tại/i.test(t);
    const apiNoiDung = ['content', 'contentPreview', 'proposal'].filter((k) => String(apiJson?.[k] || '').trim());
    add('PUB01_295', !loNoiBo && !loCaNhan && baoHuy ? 'Passed' : 'Failed', `mã đã hủy ${ma} (QA-AUTOTEST): http=${r.status()} trangBaoHuy=${baoHuy} loNoiBo=${loNoiBo} loEmailSDT(vùng main)=${loCaNhan} · API http=${api.status()} isCancelled=${apiJson?.isCancelled} truongNoiDungConTra=[${apiNoiDung.join(',')}]`);
  } catch (e) {
    add('PUB01_295', 'Blocked', 'Lỗi khi thao tác: ' + String(e.message).split('\n')[0].slice(0, 160));
  }

  try {
    const ma = 'KN-20260924-FECB7016';
    await page.goto(BASE + '/ho-so/' + ma, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.getByText(ma).first().waitFor({ timeout: 15000 });
    await page.waitForTimeout(1500);
    const links = await page.locator('a[href*="download"], a[download]').evaluateAll((as) => as.map((a) => a.getAttribute('href')).filter(Boolean));
    if (!links.length) throw new Error('Trang chi tiết không có link tải tệp');
    const res = await page.request.get(new URL(links[0], BASE).href);
    const h = res.headers();
    const size = (await res.body()).length;
    const ok = res.status() === 200 && size > 0 && !/text\/html/i.test(h['content-type'] || '');
    add('PUB01_296', ok ? 'Passed' : 'Failed', `${ma}: ${links.length} link tải trên trang · tải link đầu http=${res.status()} type=${h['content-type']} size=${size}B disposition=${(h['content-disposition'] || '').replace(/filename\*?=[^;]+/gi, 'filename=<an>').slice(0, 40)}`);
  } catch (e) {
    add('PUB01_296', 'Blocked', 'Lỗi khi thao tác: ' + String(e.message).split('\n')[0].slice(0, 160));
  }

  await browser.close();
  fs.writeFileSync(path.join(OUT, 'ket-qua-bosung.json'), JSON.stringify(results, null, 2));
  const dem = results.reduce((a, r) => ((a[r.status] = (a[r.status] || 0) + 1), a), {});
  console.log(JSON.stringify(dem));
}

main().catch((e) => { console.error(e); process.exit(1); });
