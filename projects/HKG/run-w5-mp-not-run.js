/**
 * Mẫu phiếu — các ID NOT_RUN_BASE còn chức năng (HKG_MP_62, 76, 77, 78, 79, 80).
 *   node --use-system-ca projects/HKG/run-w5-mp-not-run.js
 * Lane security (MP_81, 82, 87, 88) chỉ ghi NOT-RUN, không gửi payload.
 * Dọn mẫu/phiếu QA-AUTOTEST đúng RUN_ID rồi đọc lại.
 */
const { path, fs, BASE, RUN_ID, sleep, sweep, VOTING } = require('./w5-lib');
const { chromium } = require(path.join(__dirname, '..', '..', 'node_modules', 'playwright'));
const { spawnSync } = require('child_process');
const { kiemVeSinh } = require(path.join(__dirname, '..', '..', 'shared', 'measurement-integrity', 've-sinh'));

const EXPECTED = 'https://hopkhonggiay.ddns.net';
const STAMP = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT = path.join(__dirname, 'results', `w5-mp-not-run-${STAMP}`);
fs.mkdirSync(OUT, { recursive: true });

const ROUTE = { votings: '/admin/votings', surveys: '/admin/votings/surveys' };
const DD = '.ant-select-dropdown:not(.ant-select-dropdown-hidden)';
const norm = (t) => (t || '').replace(/\s+/g, ' ').trim();
const meta = { t0: new Date().toISOString(), lessons: [] };
const results = [];

function writeReport(final = false) {
  const by = (v) => results.filter((r) => r.verdict === v);
  const fp = meta.fp || {};
  const L2 = [];
  if (meta.invalidated) L2.push('> **INVALIDATED** — phép đo không đáng tin. Không trích số lượt này sang báo cáo khác.', '');
  L2.push(`# Báo cáo kiểm thử — HKG Mẫu phiếu (NOT_RUN_BASE chức năng)${final ? '' : ' (đang chạy)'}`, '');
  L2.push('## Dấu vân tay môi trường');
  L2.push(`- URL đã bắn vào: ${fp.url || BASE} · bundle: ${fp.bundle || '?'} · repo ${fp.commit || '?'}`);
  L2.push(`- Tài khoản (alias): admin_A · RUN_ID ${RUN_ID}`);
  L2.push(`- Thời điểm: ${meta.t0} → ${new Date().toISOString()}`);
  L2.push(`- Cổng dụng cụ đo: ${meta.selftest || '?'} · Cổng môi trường: ${meta.envGate || '?'}`);
  L2.push('- Script: projects/HKG/run-w5-mp-not-run.js');
  L2.push(`- Vệ sinh dữ liệu: ${meta.hygiene || '?'}`);
  L2.push('');
  L2.push(`- Tiến độ: ${results.length} case · PASS ${by('PASS').length} · FAIL ${by('FAIL').length} · BLOCKED ${by('BLOCKED').length} · OBSERVED ${by('OBSERVED').length} · NOT-RUN ${by('NOT-RUN').length}`, '');
  L2.push('## Giới hạn của phép đo này');
  L2.push('- Phạm vi: HKG_MP_62, HKG_MP_76, HKG_MP_77, HKG_MP_78, HKG_MP_79, HKG_MP_80.');
  L2.push('- HKG_MP_81, HKG_MP_82, HKG_MP_87, HKG_MP_88 là lane security — ghi NOT-RUN, không thực thi.');
  L2.push('- Q-HKG-172 (phiếu giữ nội dung hay đổi theo mẫu; xóa mẫu đã dùng bị chặn hay xóa được) chỉ ghi nhận, không tự chấm đạt.');
  L2.push('- FAIL là Potential Failure (E-05), chưa phải bug. Không tạo ticket.');
  L2.push('');
  for (const v of ['FAIL', 'BLOCKED', 'OBSERVED']) {
    L2.push(`## ${v} (${by(v).length})`);
    for (const r of by(v)) {
      L2.push(`### ${r.id} — ${r.caseName}`);
      if (r.blockedCause) L2.push(`- blockedCause: ${r.blockedCause}`);
      for (const p of r.parts || []) L2.push(`- ${p.ok === true ? '✓' : p.ok === false ? '✗' : '·'} ${p.label}${p.detail ? ' — ' + p.detail : ''}`);
      if (r.note) L2.push(`- ${r.note}`);
      if (r.evidence && r.evidence.length) L2.push(`- Bằng chứng: ${r.evidence.join(' ; ')}`);
      L2.push(`- Dọn dẹp: ${r.cleanup || '—'}`, '');
    }
  }
  L2.push(`## PASS (${by('PASS').length})`, by('PASS').map((r) => r.id.replace('HKG_', '')).join(' · ') || '—', '');
  L2.push(`## NOT-RUN (${by('NOT-RUN').length})`);
  for (const r of by('NOT-RUN')) L2.push(`- ${r.id}: ${r.note}`);
  if (meta.lessons.length) {
    L2.push('', '## Bài học UI / TC đề xuất');
    meta.lessons.forEach((x, i) => L2.push(`| L${i + 1} | ${x} | | chưa |`));
  }
  fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), L2.join('\n'));
  fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify({ meta, results }, null, 2));
}

function selftest() {
  const st = spawnSync(process.execPath, [path.join(__dirname, '..', '..', 'shared', 'measurement-integrity', 'selftest.js')], { encoding: 'utf8' });
  const out = (st.stdout || '') + (st.stderr || '');
  if (st.status !== 0) {
    meta.selftest = 'KHÔNG ĐẠT';
    fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), `# Dừng trước batch\n\nSelf-test không đạt.\n\n${out}\n`);
    console.error(out);
    process.exit(2);
  }
  const m = out.match(/(\d+) đạt/);
  meta.selftest = `ĐẠT — self-test ${m ? m[1] + '/' + m[1] : out.trim()}`;
  console.log(meta.selftest);
}

const clickBtn = async (scope, re) => {
  for (const loc of [scope.getByRole('button', { name: re }), scope.locator('button, a, [role=button]').filter({ hasText: re })]) {
    for (let i = (await loc.count()) - 1; i >= 0; i--) {
      if (await loc.nth(i).isVisible().catch(() => false)) { await loc.nth(i).click(); return true; }
    }
  }
  return false;
};
const respOf = (page, method, re, ms = 20000) => page.waitForResponse((r) => r.request().method() === method && re.test(new URL(r.url()).pathname), { timeout: ms }).catch(() => null);
async function toasts(page, ms = 2800) {
  const seen = new Set();
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    const ts = await page.evaluate(() => [...document.querySelectorAll('.ant-message-notice, .ant-notification-notice')].map((e) => e.innerText.replace(/\s+/g, ' ').trim()));
    ts.forEach((x) => x && seen.add(x));
    await sleep(250);
  }
  return [...seen];
}
async function go(page, route) {
  await page.goto(BASE + route, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await sleep(1600);
  const bad = await page.evaluate(() => /Máy chủ xác thực|Không lấy được cấu hình đăng nhập/.test(document.body.innerText)).catch(() => false);
  if (bad) {
    const retry = page.getByRole('button', { name: /Thử lại/ });
    if (await retry.count()) { await retry.click().catch(() => null); await sleep(2500); }
  }
}
async function pickNth(page, d, idx, text) {
  const sel = d.locator('.ant-select').nth(idx);
  if (!(await sel.count())) return false;
  await sel.click({ force: true });
  await sleep(800);
  await page.keyboard.type(String(text).split(' ').slice(-2).join(' '), { delay: 30 });
  await sleep(1500);
  const opt = page.locator(DD).last().getByText(text, { exact: false }).first();
  if (!(await opt.count())) { await page.keyboard.press('Escape').catch(() => null); return false; }
  await opt.click();
  await sleep(400);
  await d.locator('.ant-modal-title, .ant-drawer-title').first().click({ force: true }).catch(() => null);
  return true;
}
async function dienPhieuToiThieu(page, d, people) {
  const radio = d.locator('.ant-radio-wrapper').filter({ hasText: /Chọn thời gian biểu quyết/ }).first();
  if (!(await radio.locator('.ant-radio-checked').count())) await radio.click();
  await sleep(400);
  const nums = d.locator('.ant-input-number-input');
  await nums.nth(0).click();
  await nums.nth(0).fill('1');
  await nums.nth(1).click();
  await nums.nth(1).fill('1');
  const op = await pickNth(page, d, 1, people.op);
  const voter = await pickNth(page, d, 2, people.voter);
  if (!op || !voter) noBlock('Không chọn được Người điều hành (alias chu_tri) hoặc người biểu quyết (alias thanh_vien) trên form phiếu', 'DATA');
}
async function search(page, text) {
  const s = page.locator('input[type=search], input[placeholder*="Tìm" i]').first();
  await s.fill('');
  if (text) await s.fill(text);
  await s.press('Enter');
  await sleep(2200);
}
const rowOf = (page, text) => page.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: text }).first();
async function clickRow(page, text, label) {
  const b = rowOf(page, text).locator(`button[aria-label="${label}"], button[title="${label}"]`).first();
  if (!(await b.count())) return false;
  await b.click();
  return true;
}
const mauModal = (p) => p.locator('.ant-modal-container, .ant-modal-content, .ant-drawer-content').filter({ hasText: /mẫu phiếu/i }).last();
const phieuModal = (p) => p.locator('.ant-modal-container, .ant-modal-content, .ant-drawer-content').filter({ hasText: /phiếu biểu quyết|Nội dung phiếu/i }).last();
const noBlock = (why, cause = 'TOOL') => { throw Object.assign(new Error(why), { blocked: cause }); };

async function taoMauUI(page, title, { content, answers } = {}) {
  await go(page, ROUTE.votings);
  if (!(await clickBtn(page, /Thêm mới/))) noBlock('Không thấy nút «Thêm mới» ở danh sách mẫu phiếu');
  await sleep(2200);
  const d = mauModal(page);
  if (!(await d.count())) noBlock('Không mở modal tạo mẫu phiếu');
  await d.locator('input[maxlength="256"]').first().fill(title);
  await d.locator('textarea[id^="q-content"]').first().fill(content);
  if (answers) {
    await d.locator('.ant-radio-wrapper').filter({ hasText: /Chọn 1 phương án/ }).first().click();
    await sleep(700);
    const ans = d.locator('input[id^="answer_"]:not([disabled])');
    const c = await ans.count();
    if (c < answers.length) noBlock(`Form mẫu không đủ ô phương án (${c})`);
    for (let k = 0; k < answers.length; k++) await ans.nth(c - answers.length + k).fill(answers[k]);
  }
  const rp = respOf(page, 'POST', /\/api\/voting$/);
  await clickBtn(d, /^\s*Lưu\s*$/);
  const tt = await toasts(page, 3000);
  const rr = await rp;
  const ok = tt.some((x) => /thành công/i.test(x)) && rr && rr.status() < 300;
  if (!ok) noBlock(`Không lưu được mẫu: ${tt.join(' | ') || 'không toast'} HTTP ${rr ? rr.status() : '?'}`, 'DATA');
  return { tt, status: rr.status() };
}

async function suaMau(page, title, { content, newTitle, moTa } = {}) {
  await go(page, ROUTE.votings);
  await search(page, title);
  if (!(await clickRow(page, title, 'Sửa'))) noBlock('Không mở được Sửa mẫu «' + title + '»', 'DATA');
  await sleep(2200);
  const d = mauModal(page);
  if (newTitle != null) await d.locator('input[maxlength="256"]').first().fill(newTitle);
  if (moTa != null) await d.locator('input[type=text]:not([id^="answer_"])').nth(1).fill(moTa);
  if (content != null) await d.locator('textarea[id^="q-content"]').first().fill(content);
  const rp = respOf(page, 'PUT', /\/api\/voting\//);
  await clickBtn(d, /^\s*Lưu\s*$/);
  const tt = await toasts(page, 3000);
  const rr = await rp;
  return { tt, status: rr ? rr.status() : 0, text: norm(await d.innerText().catch(() => '')) };
}

async function xoaMau(page, title) {
  await go(page, ROUTE.votings);
  await search(page, title);
  if (!(await rowOf(page, title).count())) return { missing: true, tt: [] };
  if (!(await clickRow(page, title, 'Xóa'))) noBlock('Không thấy icon Xóa trên dòng mẫu');
  await sleep(600);
  const pop = page.locator('.ant-popconfirm, .ant-popover, .ant-modal-confirm').filter({ hasText: /xóa/i }).last();
  const letter = norm(await pop.innerText().catch(() => ''));
  await clickBtn(pop, /^Xóa$/);
  const tt = await toasts(page, 3000);
  return { missing: false, letter, tt };
}

async function moTaoPhieu(page) {
  await go(page, ROUTE.surveys);
  if (!(await clickBtn(page, /Thêm mới/))) noBlock('Không thấy «Thêm mới» ở danh sách phiếu');
  await sleep(2200);
  const d = phieuModal(page);
  if (!(await d.count())) noBlock('Không mở form tạo phiếu');
  return d;
}

async function chonMau(page, d, title) {
  const sel = d.locator('.ant-select').nth(0);
  await sel.click();
  await sleep(400);
  await page.keyboard.type(title, { delay: 12 });
  await sleep(1500);
  const opts = await page.locator(`${DD} .ant-select-item-option`).evaluateAll((e) => e.map((x) => x.innerText.replace(/\s+/g, ' ').trim()));
  const opt = page.locator(`${DD} .ant-select-item-option`).filter({ hasText: title }).first();
  const found = await opt.count();
  if (found) { await opt.click(); await sleep(1800); }
  return { found: !!found, opts };
}

async function luuNhap(page, d, title) {
  await d.locator('input[maxlength="256"]').first().fill(title);
  const rp = respOf(page, 'POST', /\/api\/survey$/);
  const clicked = await clickBtn(d, /Lưu nháp/);
  const tt = await toasts(page, 3000);
  const rr = await rp;
  return { clicked, tt, status: rr ? rr.status() : 0, text: norm(await d.innerText().catch(() => '')) };
}

async function dongForm(page) {
  const d = page.locator('.ant-modal-container:visible, .ant-drawer-content:visible, .ant-modal-content:visible').last();
  await clickBtn(d, /^(Hủy|Huỷ)$/).catch(() => null);
  await sleep(400);
  const confirm = page.locator('.ant-modal-confirm, .ant-popconfirm').filter({ hasText: /chắc|thay đổi|chưa lưu|đóng/i }).last();
  if (await confirm.isVisible().catch(() => false)) await clickBtn(confirm, /Không|Hủy|Huỷ|Đồng ý/);
  await page.keyboard.press('Escape').catch(() => null);
  await sleep(300);
}

async function docPhieu(page, title) {
  await go(page, ROUTE.surveys);
  await search(page, title);
  if (!(await clickRow(page, title, 'Sửa'))) return null;
  await sleep(2200);
  const d = phieuModal(page);
  const qs = await d.locator('textarea[id^="q-content"]').evaluateAll((e) => e.map((x) => x.value));
  return { qs, text: norm(await d.innerText().catch(() => '')) };
}

const CASES = [
  {
    id: 'HKG_MP_78',
    name: 'Mẫu vừa tạo có trong dropdown «Mẫu phiếu»; chọn thì nội dung phiếu bằng nội dung mẫu',
    run: async (ctx) => {
      const title = ctx.title();
      const vd = 'QA vấn đề 1 MP_78';
      const pa = ['QA phương án 1', 'QA phương án 2'];
      const tao = await taoMauUI(ctx.page, title, { content: vd, answers: pa });
      ctx.part('Lưu mẫu Chọn 1 với 2 phương án', true, tao.tt.join(' | '));
      const d = await moTaoPhieu(ctx.page);
      const chon = await chonMau(ctx.page, d, title);
      await ctx.shot('dropdown');
      ctx.part('Dropdown có đúng mẫu vừa tạo', chon.found, chon.opts.join(' || ').slice(0, 300));
      const qs = await d.locator('textarea[id^="q-content"]').evaluateAll((e) => e.map((x) => x.value));
      const ans = await d.locator('input[id^="answer_"]').evaluateAll((e) => e.map((x) => x.value));
      const i1 = ans.indexOf(pa[0]);
      const i2 = ans.indexOf(pa[1]);
      ctx.part('Nội dung phiếu là vấn đề Chọn 1 và 2 phương án đúng thứ tự', qs.includes(vd) && i1 >= 0 && i2 > i1, JSON.stringify(qs) + ' · ' + JSON.stringify(ans));
      await dongForm(ctx.page);
      await go(ctx.page, ROUTE.surveys);
      await search(ctx.page, title);
      ctx.part('Đóng form không lưu thì không tạo phiếu', (await rowOf(ctx.page, title).count()) === 0);
    },
  },
  {
    id: 'HKG_MP_79',
    name: 'Mẫu đã xóa không còn trong dropdown «Mẫu phiếu»',
    run: async (ctx) => {
      const title = ctx.title();
      await taoMauUI(ctx.page, title, { content: 'QA vấn đề 1 MP_79' });
      const xoa = await xoaMau(ctx.page, title);
      ctx.part('Xóa mẫu thành công', xoa.tt.some((x) => /thành công/i.test(x)), (xoa.letter + ' · ' + xoa.tt.join(' | ')).slice(0, 300));
      const d = await moTaoPhieu(ctx.page);
      const chon = await chonMau(ctx.page, d, title);
      await ctx.shot('dropdown-sau-xoa');
      ctx.part('Dropdown không còn mẫu đã xóa', !chon.found && !chon.opts.some((o) => o.includes(title)), chon.opts.join(' || ').slice(0, 300) || '(không có lựa chọn)');
      await dongForm(ctx.page);
    },
  },
  {
    id: 'HKG_MP_80',
    name: 'Đổi tiêu đề mẫu thì dropdown hiện tiêu đề mới',
    run: async (ctx) => {
      const title = ctx.title();
      const moi = ctx.title('Mới');
      await taoMauUI(ctx.page, title, { content: 'QA vấn đề 1 MP_80' });
      const sua = await suaMau(ctx.page, title, { newTitle: moi });
      ctx.part('Lưu tiêu đề mới', sua.tt.some((x) => /thành công/i.test(x)) && sua.status < 300, `${sua.tt.join(' | ')} HTTP ${sua.status}`);
      const d = await moTaoPhieu(ctx.page);
      await d.locator('.ant-select').nth(0).click();
      await sleep(400);
      await ctx.page.keyboard.type(`MP_80 ${RUN_ID}`, { delay: 12 });
      await sleep(1500);
      const opts = await ctx.page.locator(`${DD} .ant-select-item-option`).evaluateAll((e) => e.map((x) => x.innerText.replace(/\s+/g, ' ').trim()));
      await ctx.shot('dropdown-tieu-de-moi');
      ctx.part('Có tiêu đề mới, không còn tiêu đề cũ', opts.some((o) => o.includes(moi)) && !opts.some((o) => o.includes(title) && !o.includes('Mới')), opts.join(' || ').slice(0, 300));
      await ctx.page.keyboard.press('Escape');
      await dongForm(ctx.page);
    },
  },
  {
    id: 'HKG_MP_62',
    name: 'Sửa mẫu đã dùng → phiếu Bản nháp tạo từ mẫu không đổi nội dung (D-97 / Q-HKG-172)',
    run: async (ctx) => {
      const title = ctx.title();
      const phieu = ctx.title('Phiếu');
      const goc = 'QA vấn đề 1 MP_62';
      await taoMauUI(ctx.page, title, { content: goc });
      const d = await moTaoPhieu(ctx.page);
      const chon = await chonMau(ctx.page, d, title);
      if (!chon.found) noBlock('Dropdown không có mẫu để tạo phiếu', 'DATA');
      await dienPhieuToiThieu(ctx.page, d, ctx.people);
      const luu = await luuNhap(ctx.page, d, phieu);
      await ctx.shot('sau-luu-nhap');
      if (!(luu.status >= 200 && luu.status < 300)) noBlock(`Không lưu nháp phiếu từ mẫu: ${luu.tt.join(' | ')} HTTP ${luu.status} ${luu.text.slice(0, 160)}`, 'DATA');
      ctx.part('Phiếu nháp tạo từ mẫu', true, luu.tt.join(' | ') || `HTTP ${luu.status}`);
      await dongForm(ctx.page);
      const sua = await suaMau(ctx.page, title, { content: 'QA đã sửa MP_62' });
      ctx.part('Đã lưu nội dung mẫu mới', sua.tt.some((x) => /thành công/i.test(x)), sua.tt.join(' | ') || `HTTP ${sua.status}`);
      const doc = await docPhieu(ctx.page, phieu);
      await ctx.shot('phieu-sau-sua-mau');
      if (!doc) noBlock('Không mở lại được phiếu để đọc nội dung', 'DATA');
      const giu = doc.qs.includes(goc);
      const doi = doc.qs.includes('QA đã sửa MP_62');
      ctx.part('D-97: phiếu nháp giữ nội dung gốc, không đổi theo mẫu', giu && !doi, `nội dung đang thấy: ${JSON.stringify(doc.qs)} · giữ gốc=${giu} · đổi theo mẫu=${doi}`);
      await dongForm(ctx.page);
    },
  },
  {
    id: 'HKG_MP_76',
    name: 'Xóa mẫu đã dùng → chặn xóa; phiếu đã tạo còn (D-97 / Q-HKG-172)',
    run: async (ctx) => {
      const title = ctx.title();
      const phieu = ctx.title('Phiếu');
      const goc = 'QA vấn đề 1 MP_76';
      await taoMauUI(ctx.page, title, { content: goc });
      const d = await moTaoPhieu(ctx.page);
      const chon = await chonMau(ctx.page, d, title);
      if (!chon.found) noBlock('Dropdown không có mẫu để tạo phiếu', 'DATA');
      await dienPhieuToiThieu(ctx.page, d, ctx.people);
      const luu = await luuNhap(ctx.page, d, phieu);
      await ctx.shot('phieu-nhap');
      if (!(luu.status >= 200 && luu.status < 300)) noBlock(`Không lưu nháp phiếu: ${luu.tt.join(' | ')} HTTP ${luu.status}`, 'DATA');
      await dongForm(ctx.page);
      const xoa = await xoaMau(ctx.page, title);
      await ctx.shot('sau-xoa-mau');
      const chan = /không thể|không được|đã sử dụng|đang dùng|thất bại/i.test(xoa.tt.join(' ') + xoa.letter);
      const xoaDuoc = xoa.tt.some((x) => /thành công/i.test(x));
      // D-97: phải chặn xóa mẫu đã dùng — xóa được = FAIL sản phẩm.
      ctx.part('D-97: chặn xóa mẫu đã dùng', chan && !xoaDuoc, `toast «${xoa.tt.join(' | ')}» · hộp «${xoa.letter.slice(0, 180)}» · chặn=${chan} · xóa được=${xoaDuoc}`);
      const doc = await docPhieu(ctx.page, phieu);
      await ctx.shot('phieu-sau-xoa-mau');
      ctx.part('Phiếu còn và nội dung vẫn là nội dung lúc tạo', !!doc && doc.qs.includes(goc), doc ? JSON.stringify(doc.qs) : 'không mở được phiếu');
      await dongForm(ctx.page);
    },
  },
  {
    id: 'HKG_MP_77',
    name: 'Tab A xóa mẫu trong khi tab B đang sửa — Lưu báo lỗi, không tạo lại mẫu',
    run: async (ctx) => {
      const title = ctx.title();
      await taoMauUI(ctx.page, title, { content: 'QA vấn đề 1 MP_77' });
      const tabB = await ctx.page.context().newPage();
      const errs = [];
      tabB.on('response', (r) => { if (r.status() >= 500) errs.push(r.status() + ' ' + new URL(r.url()).pathname); });
      try {
        await go(tabB, ROUTE.votings);
        await search(tabB, title);
        if (!(await clickRow(tabB, title, 'Sửa'))) noBlock('Tab B không mở được Sửa', 'TOOL');
        await sleep(2000);
        const dB = mauModal(tabB);
        await dB.locator('input[type=text]:not([id^="answer_"])').nth(1).fill('QA tab B');
        await ctx.shot('tab-b-dang-sua');
        const xoa = await xoaMau(ctx.page, title);
        ctx.part('Tab A xóa được mẫu', xoa.tt.some((x) => /thành công/i.test(x)), xoa.tt.join(' | '));
        const rp = respOf(tabB, 'PUT', /\/api\/voting\//);
        await clickBtn(dB, /^\s*Lưu\s*$/);
        const tt = await toasts(tabB, 3000);
        const rr = await rp;
        await ctx.shotPage(tabB, 'tab-b-sau-luu');
        ctx.part('Q-HKG-81 — chữ khi Lưu mẫu đã bị tab kia xóa', null, `toast «${tt.join(' | ')}» · HTTP ${rr ? rr.status() : 0} · 5xx ${errs.join(', ') || 'không'}`);
        ctx.part('Không 5xx trắng trang', errs.length === 0, errs.join(', ') || 'không có 5xx');
        await go(ctx.page, ROUTE.votings);
        await search(ctx.page, title);
        await ctx.shot('tab-a-tim-lai');
        ctx.part('Tìm lại 0 dòng — mẫu không bị tạo lại', (await rowOf(ctx.page, title).count()) === 0);
      } finally {
        await tabB.close().catch(() => null);
      }
    },
  },
];

(async () => {
  selftest();
  let commit = '?';
  try { commit = require('child_process').execSync('git rev-parse --short HEAD', { cwd: __dirname }).toString().trim(); } catch (_) {}
  const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
  const browser = await chromium.launch({ headless: true, executablePath: fs.existsSync(edge) ? edge : undefined });
  const holder = { adm: await require('./w5-lib').login(browser, 'admin_A') };
  const origin = new URL(holder.adm.page.url()).origin;
  if (origin !== EXPECTED) {
    fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), `# Cổng môi trường không đạt\n\nURL thực tế ${origin} khác ${EXPECTED}. Dừng, không chạy batch.\n`);
    console.error('Sai hệ', origin);
    process.exit(2);
  }
  const ping = await holder.adm.api('GET', '/odata/Users?$top=1&$select=id');
  if (!(ping.status >= 200 && ping.status < 300 && ping.json)) {
    fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), `# Cổng môi trường không đạt\n\nAPI Users HTTP ${ping.status}. Dừng, không chạy batch.\n`);
    process.exit(2);
  }
  const bundle = await holder.adm.page.evaluate(() => [...document.scripts].map((s) => s.src).find((s) => /assets\/app-/.test(s)) || null).catch(() => null);
  meta.fp = { url: holder.adm.page.url().split('?')[0], bundle, commit };
  meta.envGate = 'ĐẠT — admin_A vào /admin, OData Users 2xx';
  // UserViewEntity không còn surname — chỉ name + userName (probe 2026-10-29).
  const users = await holder.adm.api('GET', "/odata/Users?$top=300&$select=userName,name");
  const list = (users.json && users.json.value) || [];
  const show = (userName) => {
    const u = list.find((x) => x.userName === userName);
    if (!u) return '';
    return (u.name || '').trim() || u.userName;
  };
  const people = { op: show('QA_chutri'), voter: show('QA_TV') };
  if (!people.op || !people.voter) {
    fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), `# Cổng môi trường không đạt\n\nKhông đọc được tên hiển thị của chu_tri / thanh_vien trên OData Users (HTTP ${users.status}). Dừng, không bịa tên.\n`);
    process.exit(2);
  }
  console.log('Cổng môi trường', meta.envGate, meta.fp.url, '· dropdown dùng tên hiển thị của alias chu_tri và thanh_vien');

  const only = process.argv.slice(2).filter((a) => /^HKG_MP_\d+$/.test(a));
  const queue = only.length ? CASES.filter((c) => only.includes(c.id)) : CASES;
  if (!only.length) for (const sec of [
    ['HKG_MP_81', 'Tiêu đề HTML onerror — lane security, không thực thi'],
    ['HKG_MP_82', 'Nội dung script — lane security, không thực thi'],
    ['HKG_MP_87', 'Phát lại request sửa mẫu — lane security, không thực thi'],
    ['HKG_MP_88', 'Phát lại request đọc mẫu — lane security, không thực thi'],
  ]) {
    results.push({ id: sec[0], caseName: sec[1], verdict: 'NOT-RUN', note: sec[1], parts: [], evidence: [] });
  }

  async function phienCon() {
    const page = holder.adm.page;
    const txt = await page.evaluate(() => document.body.innerText.slice(0, 500)).catch(() => '');
    const url = page.url();
    if (/hopkhonggiay\.ddns\.net/.test(url) && !/Máy chủ xác thực|Không lấy được cấu hình đăng nhập/.test(txt)) return;
    console.log('đăng nhập lại admin_A, trang trước', url);
    await holder.adm.ctx.close().catch(() => null);
    holder.adm = await require('./w5-lib').login(browser, 'admin_A');
  }

  for (const c of queue) {
    await phienCon();
    const adm = holder.adm;
    const code = c.id.replace('HKG_', '');
    const rec = { id: c.id, caseName: c.name, parts: [], evidence: [], observe: !!c.observe };
    const evDir = path.join(OUT, 'evidence', code);
    fs.mkdirSync(evDir, { recursive: true });
    const blur = async (page) => {
      await page.evaluate(() => {
        document.querySelectorAll('.ant-layout-header').forEach((e) => { e.style.filter = 'blur(8px)'; });
      }).catch(() => null);
    };
    const ctx = {
      page: adm.page,
      people,
      title: (suf) => `QA-AUTOTEST ${code} ${RUN_ID}${suf ? ' ' + suf : ''}`,
      part: (label, ok, detail) => rec.parts.push({ label, ok, detail: detail == null ? '' : String(detail).slice(0, 400) }),
      shot: async (name) => {
        await blur(adm.page);
        const p = path.join(evDir, `${code}__${name}.png`);
        await adm.page.screenshot({ path: p }).catch(() => null);
        rec.evidence.push(path.relative(__dirname, p).replace(/\\/g, '/'));
      },
      shotPage: async (page, name) => {
        await blur(page);
        const p = path.join(evDir, `${code}__${name}.png`);
        await page.screenshot({ path: p }).catch(() => null);
        rec.evidence.push(path.relative(__dirname, p).replace(/\\/g, '/'));
      },
    };
    console.log('▶', code);
    try {
      await Promise.race([
        c.run(ctx),
        sleep(180000).then(() => { throw Object.assign(new Error('Quá 180 giây'), { blocked: 'TOOL' }); }),
      ]);
      const bad = rec.parts.some((p) => p.ok === false);
      const good = rec.parts.some((p) => p.ok === true);
      rec.verdict = bad ? 'FAIL' : (c.observe || !good) ? 'OBSERVED' : 'PASS';
      if ((rec.verdict === 'PASS' || rec.verdict === 'FAIL' || rec.verdict === 'OBSERVED') && !rec.evidence.length) {
        rec.verdict = 'BLOCKED'; rec.blockedCause = 'TOOL'; rec.note = 'Không có artifact bằng chứng (E-03)';
      }
    } catch (e) {
      rec.verdict = 'BLOCKED';
      rec.blockedCause = e.blocked || 'TOOL';
      rec.note = String(e.message || e).split('\n')[0].slice(0, 300);
      await ctx.shot('loi').catch(() => null);
    }
    try {
      const pf = `QA-AUTOTEST ${code} ${RUN_ID}`;
      const sw = await sweep(adm, pf);
      const sw2 = await sweep(adm, pf);
      rec.cleanup = `phiếu/mẫu xóa ${sw.deleted + sw2.deleted}, đọc lại còn ${sw2.left}`;
      if (sw2.left) rec.cleanup += ' → CLEANUP_FAILED';
    } catch (e) {
      rec.cleanup = 'CLEANUP_FAILED: ' + String(e.message).split('\n')[0].slice(0, 180);
    }
    results.push(rec);
    writeReport();
    console.log('  →', rec.verdict, rec.note || '');
    await adm.page.goto(BASE + '/admin', { waitUntil: 'domcontentloaded' }).catch(() => null);
  }

  const ran = results.filter((r) => r.verdict === 'PASS' || r.verdict === 'FAIL' || r.verdict === 'OBSERVED');
  const texts = ran.map((r) => ({ id: r.id, text: `${r.id} ${r.verdict} ` + (r.parts || []).map((p) => `${p.label}=${p.ok} ${p.detail || ''}`).join(' | ') }));
  const vs = kiemVeSinh(texts);
  meta.hygiene = vs.tomTat();
  if (!vs.sach) { meta.invalidated = true; meta.hygieneDetail = vs.canhBao; }
  let leftS = 0; let leftV = 0;
  const adm = holder.adm;
  for (const r of results) {
    if (r.verdict === 'NOT-RUN') continue;
    const pf = `QA-AUTOTEST ${r.id.replace('HKG_', '')} ${RUN_ID}`;
    await sweep(adm, pf).catch(() => null);
    const s2 = await adm.api('GET', `/odata/SurveyList?$top=50&$filter=startswith(content,'${pf}')&$select=id`);
    const v2 = await adm.api('GET', `/odata/VotingList?$top=50&$filter=startswith(tittle,'${pf}')&$select=id`);
    leftS += (((s2.json || {}).value) || []).length;
    leftV += (((v2.json || {}).value) || []).length;
  }
  meta.finalSweep = { survey: leftS, voting: leftV };
  writeReport(true);
  fs.appendFileSync(path.join(OUT, 'BATCH-REPORT.md'), `\n## Dọn dẹp\n- Đã chạy sweeper theo từng case và cuối batch, tiền tố QA-AUTOTEST + mã case + RUN_ID ${RUN_ID}.\n- Đọc lại còn: phiếu ${leftS} · mẫu ${leftV}\n`);
  await browser.close();
  console.log('Báo cáo:', path.join(OUT, 'BATCH-REPORT.md'));
  console.log('Còn sót phiếu', leftS, 'mẫu', leftV, meta.hygiene);
})().catch((e) => { console.error('FATAL', e); writeReport(true); process.exit(1); });
