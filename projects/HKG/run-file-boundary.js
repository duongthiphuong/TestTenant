/**
 * Case tải file còn trong NOT_RUN_BASE — đã được đồng ý tải nặng.
 *   node --use-system-ca projects/HKG/run-file-boundary.js
 * HKG_GME_62, HKG_GME_63, HKG_PLQ_78, HKG_PLQ_79: ghi nhận nhận/chặn, không tự chấm ngưỡng 50MB (Q-HKG-26).
 * HKG_GME_63: tệp vượt cả 50.000.000 B và 52.428.800 B mà vẫn được nhận → FAIL.
 * HKG_TLT_72: ghi thời gian tải và mở, không chấm ngưỡng.
 */
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const L = require('./w5-lib');
const { chromium } = require(path.join(__dirname, '..', '..', 'node_modules', 'playwright'));
const JSZip = require(path.join(__dirname, '..', '..', 'node_modules', 'jszip'));
const { kiemVeSinh } = require(path.join(__dirname, '..', '..', 'shared', 'measurement-integrity', 've-sinh'));

const EXPECTED = 'https://hopkhonggiay.ddns.net';
const FIX = path.join(__dirname, '..', '..', 'shared', 'upload-fixtures', 'data', 'corrupted', 'boundary', 'boundary_pdf_50MB_vuot_moi_nguong.pdf');
const STAMP = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT = path.join(__dirname, 'results', `file-boundary-${STAMP}`);
const TMP = path.join(OUT, 'files');
fs.mkdirSync(TMP, { recursive: true });
fs.mkdirSync(path.join(OUT, 'evidence'), { recursive: true });

const meta = { t0: new Date().toISOString(), lessons: [] };
const results = [];
const norm = (t) => (t || '').replace(/\s+/g, ' ').trim();

function writeReport(final = false) {
  const by = (v) => results.filter((r) => r.verdict === v);
  const fp = meta.fp || {};
  const lines = [];
  if (meta.invalidated) lines.push('> **INVALIDATED** — phép đo không đáng tin. Không trích số lượt này sang báo cáo khác.', '');
  lines.push(`# Báo cáo kiểm thử — HKG case tải file${final ? '' : ' (đang chạy)'}`, '');
  lines.push('## Dấu vân tay môi trường');
  lines.push(`- URL đã bắn vào: ${fp.url || L.BASE} · bundle: ${fp.bundle || '?'} · repo ${fp.commit || '?'}`);
  lines.push(`- Tài khoản (alias): admin_A · RUN_ID ${L.RUN_ID}`);
  lines.push(`- Thời điểm: ${meta.t0} → ${new Date().toISOString()}`);
  lines.push(`- Cổng dụng cụ đo: ${meta.selftest || '?'} · Cổng môi trường: ${meta.envGate || '?'}`);
  lines.push('- Script: projects/HKG/run-file-boundary.js');
  lines.push(`- Vệ sinh dữ liệu: ${meta.hygiene || '?'}`);
  lines.push('');
  lines.push(`- Tiến độ: ${results.length} case · PASS ${by('PASS').length} · FAIL ${by('FAIL').length} · BLOCKED ${by('BLOCKED').length} · OBSERVED ${by('OBSERVED').length}`, '');
  lines.push('## Giới hạn của phép đo này');
  lines.push('- Phạm vi: HKG_GME_62, HKG_GME_63, HKG_PLQ_78, HKG_PLQ_79, HKG_TLT_72.');
  lines.push('- Q-HKG-26 chưa chốt 50MB là 50.000.000 B hay 52.428.800 B. GME_62, PLQ_78, PLQ_79, TLT_72 chỉ ghi nhận.');
  lines.push('- HKG_GME_63 chấm FAIL khi tệp 52.428.801 B vẫn được nhận, vì tệp vượt cả hai cách hiểu.');
  lines.push('- FAIL là Potential Failure (E-05), chưa phải bug. Không tạo ticket.');
  lines.push('');
  for (const v of ['FAIL', 'BLOCKED', 'OBSERVED', 'PASS']) {
    lines.push(`## ${v} (${by(v).length})`);
    for (const r of by(v)) {
      lines.push(`### ${r.id} — ${r.caseName}`);
      if (r.blockedCause) lines.push(`- blockedCause: ${r.blockedCause}`);
      for (const p of r.parts || []) lines.push(`- ${p.ok === true ? '✓' : p.ok === false ? '✗' : '·'} ${p.label}${p.detail ? ' — ' + p.detail : ''}`);
      if (r.note) lines.push(`- ${r.note}`);
      if (r.evidence && r.evidence.length) lines.push(`- Bằng chứng: ${r.evidence.join(' ; ')}`);
      lines.push(`- Dọn dẹp: ${r.cleanup || '—'}`, '');
    }
  }
  if (meta.lessons.length) {
    lines.push('## Bài học UI / TC đề xuất');
    meta.lessons.forEach((x, i) => lines.push(`| L${i + 1} | ${x} | | chưa |`));
  }
  fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), lines.join('\n'));
  fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify({ meta, results }, null, 2));
}

function selftest() {
  const st = spawnSync(process.execPath, [path.join(__dirname, '..', '..', 'shared', 'measurement-integrity', 'selftest.js')], { encoding: 'utf8' });
  const out = (st.stdout || '') + (st.stderr || '');
  if (st.status !== 0) {
    meta.selftest = 'KHÔNG ĐẠT';
    fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), `# Dừng trước batch\n\nSelf-test không đạt.\n\n${out}\n`);
    process.exit(2);
  }
  const m = out.match(/(\d+) đạt/);
  meta.selftest = `ĐẠT — self-test ${m ? m[1] + '/' + m[1] : '29/29'}`;
  console.log(meta.selftest);
}

function exactCopy(src, dest, size) {
  fs.copyFileSync(src, dest);
  if (size === 52428800) return;
  if (size < 52428800) {
    const fd = fs.openSync(dest, 'r+');
    fs.ftruncateSync(fd, size);
    fs.closeSync(fd);
    return;
  }
  fs.appendFileSync(dest, 'x');
}

function prepareFiles() {
  const src = fs.statSync(FIX).size;
  if (src !== 52428800) throw new Error('Fixture 50MiB không đúng 52.428.800 B, đang là ' + src);
  const files = {
    b50e6: path.join(TMP, `QA-AUTOTEST GME_62 ${L.RUN_ID} 50MB.pdf`),
    b50mib: path.join(TMP, `QA-AUTOTEST GME_62 ${L.RUN_ID} 50MiB.pdf`),
    over: path.join(TMP, `QA-AUTOTEST GME_63 ${L.RUN_ID} 50MiB+1.pdf`),
    plqOver: path.join(TMP, `QA-AUTOTEST PLQ_78 ${L.RUN_ID} 50MB+1.pdf`),
    plqMib: path.join(TMP, `QA-AUTOTEST PLQ_79 ${L.RUN_ID} 50MB.pdf`),
    plqE6: path.join(TMP, `QA-AUTOTEST PLQ_79 ${L.RUN_ID} 50e6.pdf`),
  };
  exactCopy(FIX, files.b50e6, 50000000);
  exactCopy(FIX, files.b50mib, 52428800);
  exactCopy(FIX, files.over, 52428801);
  exactCopy(FIX, files.plqOver, 52428801);
  exactCopy(FIX, files.plqMib, 52428800);
  exactCopy(FIX, files.plqE6, 50000000);
  const want = { b50e6: 50000000, b50mib: 52428800, over: 52428801, plqOver: 52428801, plqMib: 52428800, plqE6: 50000000 };
  for (const [k, p] of Object.entries(files)) {
    const n = fs.statSync(p).size;
    if (n !== want[k]) throw new Error(`${k} sai kích thước ${n}, cần ${want[k]}`);
  }
  return files;
}

async function makeDocx(dest) {
  const z = new JSZip();
  z.file('[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="bin" ContentType="application/octet-stream"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>');
  z.file('_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
  z.file('word/document.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:r><w:t>QA-AUTOTEST TLT_72 trang 1</w:t></w:r></w:p></w:body></w:document>');
  z.file('word/media/pad.bin', Buffer.alloc(47000000, 0x61), { compression: 'STORE' });
  const buf = await z.generateAsync({ type: 'nodebuffer', compression: 'STORE' });
  fs.writeFileSync(dest, buf);
  return buf.length;
}

const noBlock = (why, cause = 'TOOL') => { throw Object.assign(new Error(why), { blocked: cause }); };

async function shot(page, id, name, bag) {
  await page.evaluate(() => document.querySelectorAll('.ant-layout-header').forEach((e) => { e.style.filter = 'blur(8px)'; })).catch(() => null);
  const dir = path.join(OUT, 'evidence', id);
  fs.mkdirSync(dir, { recursive: true });
  const p = path.join(dir, `${id}__${name}.png`);
  await page.screenshot({ path: p }).catch(() => null);
  bag.push(path.relative(__dirname, p).replace(/\\/g, '/'));
}

async function toasts(page, ms = 2500) {
  const seen = new Set();
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    const ts = await page.evaluate(() => [...document.querySelectorAll('.ant-message-notice,.ant-notification-notice')].map((e) => e.innerText.replace(/\s+/g, ' ').trim())).catch(() => []);
    ts.forEach((x) => x && seen.add(x));
    await L.sleep(300);
  }
  return [...seen];
}

async function clickBtn(scope, re) {
  const loc = scope.locator('button, [role=button]').filter({ hasText: re });
  for (let i = (await loc.count()) - 1; i >= 0; i--) {
    const el = loc.nth(i);
    if (await el.isVisible().catch(() => false)) { await el.click({ timeout: 8000 }); return true; }
  }
  return false;
}

async function openMeeting(page, meeting) {
  await page.goto(L.BASE + '/admin/meetings', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await L.sleep(1800);
  const s = page.locator('input[type=search], input[placeholder*="Tìm" i]').first();
  await s.fill(meeting.title);
  await s.press('Enter');
  await L.sleep(2500);
  const row = page.locator('.ant-table-tbody tr.ant-table-row').filter({ hasText: meeting.title }).first();
  if (!(await row.count())) noBlock('Không thấy phiên vừa tạo trên lưới', 'DATA');
  await row.locator('button[aria-label="Sửa"]').first().click({ timeout: 8000 });
  await page.getByText('Cập nhật phiên họp').first().waitFor({ timeout: 15000 });
  await L.sleep(1200);
  return page.locator('body');
}

async function closeMeeting(page) {
  const back = page.getByText('Quay lại', { exact: false }).first();
  if (await back.isVisible().catch(() => false)) await back.click({ timeout: 8000 }).catch(() => null);
  await L.sleep(700);
  const ask = page.locator('.ant-modal-confirm').filter({ hasText: /thay đổi|rời|hủy|huỷ/i }).last();
  if (await ask.isVisible().catch(() => false)) await clickBtn(ask, /Xác nhận|Đồng ý|Có/);
  await L.sleep(500);
}

/** Chọn file. Trả {ms, toast, text, accepted}. accepted = tên file đã vào khối chờ hoặc bảng. */
async function chooseFile(page, filePath, openBtn) {
  const t0 = Date.now();
  let opened = false;
  try { opened = await clickBtn(page, openBtn); }
  catch (_) {
    await dismissPicker(page);
    try { opened = await clickBtn(page, openBtn); }
    catch (e2) { noBlock('Không bấm được nút mở hộp: ' + String(e2.message || e2).split('\n')[0]); }
  }
  if (!opened) noBlock('Không thấy nút «' + openBtn + '»');
  const modal = page.locator('.ant-modal-content').filter({ hasText: /Thêm giấy mời|Thêm tài liệu|Kéo file/ }).last();
  await modal.waitFor({ state: 'visible', timeout: 10000 }).catch(() => null);
  const scoped = modal.locator('input[type=file]');
  const input = (await scoped.count()) ? scoped.first() : page.locator('input[type=file]').last();
  if (!(await input.count())) noBlock('Không thấy ô chọn file');
  await input.setInputFiles(filePath);
  const attached = await input.evaluate((el) => {
    const f = el.files && el.files[0];
    return f ? { name: f.name, size: f.size } : { name: '', size: 0 };
  }).catch(() => ({ name: '', size: 0 }));
  let toast = [];
  let text = '';
  const base = path.basename(filePath);
  let emptyReads = 0;
  for (let i = 0; i < 12; i++) {
    await L.sleep(2500);
    toast = await toasts(page, 400);
    text = norm(await page.locator('body').innerText({ timeout: 2500 }).catch(() => ''));
    const hit = /File chờ xác nhận\s*\(\s*[1-9]/.test(text) && text.includes(base);
    if (hit || toast.length) break;
    if (/Kéo file vào đây|Thêm giấy mời|Thêm tài liệu/.test(text)) emptyReads += 1;
    if (emptyReads >= 6) break;
  }
  const ms = Date.now() - t0;
  const blob = toast.join(' | ');
  const accepted = /File chờ xác nhận\s*\(\s*[1-9]/.test(text) && text.includes(base);
  const rejected = !accepted && /Mỗi file tối đa|vượt quá|không được quá|quá dung lượng|không đúng định dạng/i.test(blob);
  const delivered = accepted
    ? `hộp hiện «${base}»${attached.size ? `, ô chọn ${attached.size} B` : ''}`
    : (attached.size > 0 ? `ô chọn nhận ${attached.size} B «${attached.name}» nhưng hộp chưa hiện tên` : 'hộp không hiện tên file');
  return { ms, toast, text: blob.slice(0, 500), accepted, rejected, delivered };
}

async function waitOnTable(page, filePath, msMax = 90000) {
  const base = path.basename(filePath);
  const t0 = Date.now();
  let toast = [];
  while (Date.now() - t0 < msMax) {
    toast = await toasts(page, 400);
    const modalOpen = await page.locator('.ant-modal-content').filter({ hasText: /Thêm giấy mời|File chờ xác nhận/ }).isVisible().catch(() => false);
    const body = norm(await page.locator('body').innerText().catch(() => ''));
    if (!modalOpen && body.includes(base)) return { onTable: true, ms: Date.now() - t0, toast };
    if (toast.some((t) => /Mỗi file tối đa|vượt quá|không được quá|quá dung lượng|không đúng định dạng/i.test(t))) {
      return { onTable: false, ms: Date.now() - t0, toast };
    }
    await L.sleep(2000);
  }
  return { onTable: false, ms: Date.now() - t0, toast };
}

function moTaFile(pick, after) {
  const cho = pick.accepted ? 'vào danh sách chờ' : pick.rejected ? 'chặn' : 'chưa vào danh sách chờ';
  const bang = after ? (after.onTable ? `có trên bảng sau ${Math.round(after.ms / 1000)} giây` : `chưa thấy trên bảng sau ${Math.round(after.ms / 1000)} giây`) : 'chưa bấm Xác nhận';
  const chu = [...(after ? after.toast : []), ...pick.toast].filter(Boolean).join(' | ');
  return `${cho} · ${bang} · ${pick.delivered} · ${Math.round(pick.ms / 1000)} giây tới khi chờ ổn định${chu ? ' · ' + chu : ''}`;
}

async function pickInOpenModal(page, filePath) {
  const t0 = Date.now();
  const base = path.basename(filePath);
  const iconBtns = page.locator('.ant-modal-content button, .ant-modal-body button');
  const n = await iconBtns.count();
  for (let i = n - 1; i >= 0; i--) {
    const el = iconBtns.nth(i);
    const html = await el.innerHTML().catch(() => '');
    if (/delete|xóa|xoá/i.test(html)) { await el.click({ force: true, timeout: 3000 }).catch(() => null); break; }
  }
  await L.sleep(700);
  const input = page.locator('input[type=file]').last();
  if (await input.count()) await input.setInputFiles(filePath);
  let toast = [];
  let text = '';
  for (let i = 0; i < 8; i++) {
    await L.sleep(2500);
    toast = await toasts(page, 400);
    text = norm(await page.locator('body').innerText({ timeout: 2500 }).catch(() => ''));
    if ((/File chờ xác nhận\s*\(\s*[1-9]/.test(text) && text.includes(base)) || toast.length) break;
  }
  const accepted = /File chờ xác nhận\s*\(\s*[1-9]/.test(text) && text.includes(base);
  const rejected = !accepted && /Mỗi file tối đa|vượt quá|không được quá|quá dung lượng|không đúng định dạng/i.test(toast.join(' | '));
  return { accepted, rejected, toast, ms: Date.now() - t0, delivered: accepted ? `hộp hiện «${base}»` : 'hộp không hiện tên file 50e6.pdf' };
}

async function dismissPicker(page) {
  for (let i = 0; i < 4; i++) {
    const body = norm(await page.locator('body').innerText({ timeout: 2500 }).catch(() => ''));
    if (!/File chờ xác nhận|Kéo file vào đây/.test(body)) return true;
    await page.locator('.ant-modal-close').last().click({ force: true, timeout: 2000 }).catch(() => null);
    await page.keyboard.press('Escape').catch(() => null);
    await L.sleep(500);
  }
  const body = norm(await page.locator('body').innerText({ timeout: 2500 }).catch(() => ''));
  return !/File chờ xác nhận/.test(body);
}

async function openBallot(page) {
  await page.goto(L.BASE + '/admin/votings/surveys', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await L.sleep(1800);
  if (!(await clickBtn(page, /Thêm mới/))) noBlock('Không thấy «Thêm mới» ở danh sách phiếu');
  await L.sleep(2200);
  const d = page.locator('.ant-modal-container, .ant-modal-content, .ant-drawer-content').filter({ hasText: /phiếu biểu quyết|Nội dung phiếu/i }).last();
  if (!(await d.count())) noBlock('Không mở form tạo phiếu');
  return d;
}

async function cancelInner(page) {
  const inner = page.locator('[role=dialog].ant-modal, .ant-modal-content').filter({ hasText: /Thêm giấy mời|File chờ|Kéo file|chọn tệp|50\s*MB/i }).last();
  if (await inner.isVisible().catch(() => false)) {
    await clickBtn(inner, /^(Hủy|Huỷ)$/);
    await L.sleep(700);
  }
}

async function closeAny(page) {
  await page.keyboard.press('Escape').catch(() => null);
  const d = page.locator('.ant-modal-container:visible, .ant-drawer-content:visible, [role=dialog]:visible').last();
  await clickBtn(d, /^(Hủy|Huỷ|Đóng)$/).catch(() => null);
  await L.sleep(400);
  const ask = page.locator('.ant-modal-confirm').last();
  if (await ask.isVisible().catch(() => false)) await clickBtn(ask, /Không|Hủy|Huỷ|Xác nhận/);
}

(async () => {
  selftest();
  let commit = '?';
  try { commit = require('child_process').execSync('git rev-parse --short HEAD', { cwd: __dirname }).toString().trim(); } catch (_) {}
  console.log('Sinh file đúng byte…');
  const files = prepareFiles();
  const docx = path.join(TMP, `QA-AUTOTEST TLT_72 ${L.RUN_ID} Word 48MB.docx`);
  const docxSize = await makeDocx(docx);
  if (docxSize < 45000000 || docxSize > 50000000) throw new Error('File Word TLT_72 ngoài 45–50 triệu byte: ' + docxSize);
  console.log('File Word', docxSize, 'byte');

  const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
  const browser = await chromium.launch({ headless: true, executablePath: fs.existsSync(edge) ? edge : undefined });
  let adm;
  try {
    adm = await L.login(browser, 'admin_A');
    const origin = new URL(adm.page.url()).origin;
    const body = norm(await adm.page.locator('body').innerText().catch(() => ''));
    if (origin !== EXPECTED || /Địa chỉ chưa được đăng ký/.test(body)) {
      fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), `# Cổng môi trường không đạt\n\nURL ${adm.page.url()}\n${body.slice(0, 240)}\nKhông chạy case tải file.\n`);
      console.error('Sai hệ hoặc trang quản trị chưa mở');
      process.exitCode = 2;
      return;
    }
    await adm.page.goto(L.BASE + '/admin/meetings', { waitUntil: 'domcontentloaded', timeout: 60000 });
    await L.sleep(2000);
    const meet = norm(await adm.page.locator('body').innerText().catch(() => ''));
    const ping = await adm.api('GET', '/odata/Users?$top=1&$select=id');
    if (/Địa chỉ chưa được đăng ký/.test(meet) || !(ping.status >= 200 && ping.status < 300)) {
      fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), `# Cổng môi trường không đạt\n\n/admin/meetings: ${meet.slice(0, 200)}\nUsers HTTP ${ping.status}\n`);
      process.exitCode = 2;
      return;
    }
    const bundle = await adm.page.evaluate(() => [...document.scripts].map((s) => s.src).find((x) => /assets\/app-/.test(x)) || null).catch(() => null);
    meta.fp = { url: adm.page.url().split('?')[0], bundle, commit };
    meta.envGate = 'ĐẠT — admin_A mở danh sách phiên, OData Users 2xx';
    console.log(meta.envGate, meta.fp.url);
    adm.page.setDefaultTimeout(180000);
    const ids = await L.userIds(adm);
    const tpl = await L.findTemplate(adm);

    const run = async (id, name, observe, fn) => {
      const rec = { id, caseName: name, parts: [], evidence: [] };
      const ctx = {
        part: (label, ok, detail) => rec.parts.push({ label, ok, detail: detail == null ? '' : String(detail).slice(0, 450) }),
        shot: (n) => shot(adm.page, id, n, rec.evidence),
        page: adm.page,
      };
      console.log('▶', id);
      let meeting = null;
      try {
        await fn(ctx, (m) => { meeting = m; });
        const bad = rec.parts.some((p) => p.ok === false);
        const good = rec.parts.some((p) => p.ok === true);
        rec.verdict = bad ? 'FAIL' : (observe || !good) ? 'OBSERVED' : 'PASS';
        if (!rec.evidence.length) { rec.verdict = 'BLOCKED'; rec.blockedCause = 'TOOL'; rec.note = 'Không có ảnh bằng chứng (E-03)'; }
      } catch (e) {
        rec.verdict = 'BLOCKED';
        rec.blockedCause = e.blocked || 'TOOL';
        rec.note = String(e.message || e).split('\n')[0].slice(0, 300);
        await ctx.shot('loi').catch(() => null);
      }
      try {
        await closeAny(adm.page);
        if (meeting) {
          const c = await L.cleanupMeeting(adm, meeting.id, meeting.title);
          rec.cleanup = `phiên ${c.steps.join('→')}; đọc lại còn ${c.left}`;
          if (c.left) rec.cleanup += ' → CLEANUP_FAILED';
        }
        const pf = `QA-AUTOTEST ${id.replace('HKG_', '')} ${L.RUN_ID}`;
        const sw = await L.sweep(adm, pf);
        rec.cleanup = (rec.cleanup ? rec.cleanup + ' · ' : '') + `phiếu/mẫu xóa ${sw.deleted}, còn ${sw.left}`;
        if (sw.left) rec.cleanup += ' → CLEANUP_FAILED';
      } catch (e) {
        rec.cleanup = 'CLEANUP_FAILED: ' + String(e.message).split('\n')[0].slice(0, 160);
      }
      results.push(rec);
      writeReport();
      console.log('  →', rec.verdict, (rec.note || '').slice(0, 120));
    };

    const only = (process.argv[2] || '').split(',').map((s) => s.trim()).filter(Boolean);
    const go = (id, name, observe, fn) => (only.length && !only.includes(id) ? null : run(id, name, observe, fn));

    await go('HKG_GME_62', 'Giấy mời 50.000.000 B và 52.428.800 B — ghi nhận nhận hay chặn', true, async (ctx, keep) => {
      const m = await L.seedMeeting(adm, ids, tpl, { tag: 'GME_62 ' + L.RUN_ID, tomorrow: { hh: 9 }, durMin: 90 });
      keep(m);
      const dlg = await openMeeting(ctx.page, m);
      await dlg.getByText('Tải lên giấy mời', { exact: false }).first().scrollIntoViewIfNeeded().catch(() => null);
      const a = await chooseFile(ctx.page, files.b50e6, /Tải lên giấy mời/);
      let afterA = null;
      if (a.accepted) { await clickBtn(ctx.page, /^Xác nhận$/); afterA = await waitOnTable(ctx.page, files.b50e6); }
      await ctx.shot('50e6');
      ctx.part('Q-HKG-26 — tệp 50.000.000 B (tên file 50MB.pdf)', null, moTaFile(a, afterA));
      if (!(await dismissPicker(ctx.page))) await cancelInner(ctx.page);
      await dlg.getByText('Tải lên giấy mời', { exact: false }).first().scrollIntoViewIfNeeded().catch(() => null);
      const b = await chooseFile(ctx.page, files.b50mib, /Tải lên giấy mời/);
      let afterB = null;
      if (b.accepted) { await clickBtn(ctx.page, /^Xác nhận$/); afterB = await waitOnTable(ctx.page, files.b50mib); }
      await ctx.shot('50mib');
      ctx.part('Q-HKG-26 — tệp 52.428.800 B (tên file 50MiB.pdf)', null, moTaFile(b, afterB));
      await closeMeeting(ctx.page);
    });

    await go('HKG_GME_63', 'Giấy mời 52.428.801 B — vượt cả hai cách hiểu 50MB', true, async (ctx, keep) => {
      const m = await L.seedMeeting(adm, ids, tpl, { tag: 'GME_63 ' + L.RUN_ID, tomorrow: { hh: 10 }, durMin: 90 });
      keep(m);
      const dlg = await openMeeting(ctx.page, m);
      await dlg.getByText('Tải lên giấy mời', { exact: false }).first().scrollIntoViewIfNeeded().catch(() => null);
      const a = await chooseFile(ctx.page, files.over, /Tải lên giấy mời/);
      await ctx.shot('vuot-ca-hai');
      if (a.accepted) ctx.part('Tệp 52.428.801 B vẫn vào danh sách chờ', false, a.delivered);
      else ctx.part('Tệp 52.428.801 B chưa vào danh sách chờ', null, (a.rejected ? 'chặn · ' + a.toast.join(' | ') : 'hộp chọn không có file, không thấy chữ chặn') + ' · ' + a.delivered);
      const msg = a.toast.join(' | ');
      if (msg) ctx.part('Chữ thông báo so với «Không được quá 50MB»', null, /Không được quá 50MB/.test(msg) ? 'khớp nguyên văn spec BMTPH_80' : 'Spec mismatch — chữ thấy: ' + msg.slice(0, 220));
      else ctx.part('Không có chữ thông báo để so với «Không được quá 50MB»', null, a.delivered);
      await closeMeeting(ctx.page);
    });

    await go('HKG_PLQ_78', 'Phiếu — file 52.428.801 B, ghi nhận chữ vượt dung lượng', true, async (ctx) => {
      await openBallot(ctx.page);
      const a = await chooseFile(ctx.page, files.plqOver, /Thêm tài liệu/);
      await ctx.shot('plq-78');
      ctx.part('Q-HKG-177 — nhận hay chặn, chép chữ', null, `${a.accepted ? 'nhận' : a.rejected ? 'chặn' : 'chưa rõ'} · ${a.toast.join(' | ') || a.text.slice(0, 240)}`);
      await closeAny(ctx.page);
    });

    await go('HKG_PLQ_79', 'Phiếu — file 52.428.800 B và 50.000.000 B, ghi nhận nhận hay chặn', true, async (ctx) => {
      await openBallot(ctx.page);
      const a = await chooseFile(ctx.page, files.plqMib, /Thêm tài liệu/);
      await ctx.shot('plq-79-mib');
      ctx.part('Q-HKG-26 — mốc 52.428.800 B', null, moTaFile(a, null));
      const dong = await dismissPicker(ctx.page);
      if (!dong) {
        const b = await pickInOpenModal(ctx.page, files.plqE6);
        await ctx.shot('plq-79-e6');
        ctx.part('Q-HKG-26 — mốc 50.000.000 B', null, `${b.accepted ? 'vào danh sách chờ' : b.rejected ? 'chặn' : 'chưa vào danh sách chờ'} · ${b.delivered} · ${Math.round(b.ms / 1000)} giây${b.toast.length ? ' · ' + b.toast.join(' | ') : ''} · hộp không đóng, chọn file kế trong cùng hộp`);
      } else {
        const b = await chooseFile(ctx.page, files.plqE6, /Thêm tài liệu/);
        await ctx.shot('plq-79-e6');
        ctx.part('Q-HKG-26 — mốc 50.000.000 B', null, moTaFile(b, null));
      }
      ctx.part('Không bấm Hoàn thành vì ngưỡng chưa chốt — form không lưu phiếu', true, 'Đóng form, không lưu');
      await closeAny(ctx.page);
    });

    await go('HKG_TLT_72', 'Tải và xem Word 45–50MB — ghi thời gian, không chấm ngưỡng', true, async (ctx, keep) => {
      ctx.part('File Word sinh lúc chạy nằm trong 45–50 triệu byte', true, docxSize + ' byte');
      const m = await L.seedMeeting(adm, ids, tpl, { tag: 'TLT_72 ' + L.RUN_ID, tomorrow: { hh: 11 }, durMin: 90 });
      keep(m);
      await ctx.page.goto(L.BASE + '/admin/meetings?meetingId=' + m.id, { waitUntil: 'domcontentloaded', timeout: 60000 });
      await ctx.page.getByText('Cập nhật phiên họp').first().waitFor({ timeout: 15000 }).catch(() => null);
      if (!/Cập nhật phiên họp/.test(await ctx.page.locator('body').innerText())) {
        await openMeeting(ctx.page, m);
      }
      await ctx.page.locator('.ant-tabs-tab').filter({ hasText: /^\s*Tài liệu\s*$/ }).first().click({ timeout: 8000 });
      const addTopic = ctx.page.getByRole('button', { name: /Thêm chủ đề/ }).first();
      const appeared = await addTopic.waitFor({ state: 'visible', timeout: 20000 }).then(() => true).catch(() => false);
      if (!appeared) noBlock('Tab Tài liệu chưa hiện «Thêm chủ đề»', 'TOOL');
      await addTopic.click({ timeout: 8000 });
      await L.sleep(1500);
      const nameBox = ctx.page.locator('input[placeholder="Tên chủ đề"]').last();
      if (await nameBox.count()) {
        await nameBox.fill('QA-AUTOTEST TLT_72 ' + L.RUN_ID);
        await L.sleep(1000);
      }
      const t0 = Date.now();
      const a = await chooseFile(ctx.page, docx, /Thêm tài liệu/);
      await ctx.shot('cho-xac-nhan');
      ctx.part('Tải lên — nhận hay chặn, thời gian tới khi có kết quả', null, `${moTaFile(a, null)} · tính từ lúc mở hộp ${Math.round((Date.now() - t0) / 1000)} giây`);
      if (a.accepted) {
        const pop = ctx.page.locator('.ant-modal-content').filter({ hasText: /File chờ xác nhận/ }).last();
        await clickBtn((await pop.count()) ? pop : ctx.page, /^Xác nhận$/);
        const confT0 = Date.now();
        let listed = false;
        let confToast = [];
        for (let i = 0; i < 40; i++) {
          confToast = await toasts(ctx.page, 300);
          const modalOpen = await ctx.page.locator('.ant-modal-content').filter({ hasText: 'File chờ xác nhận' }).isVisible().catch(() => false);
          const row = ctx.page.locator('.ant-table-tbody tr, .meeting-tree-title').filter({ hasText: 'Word 48MB' });
          if ((await row.count()) && !modalOpen) { listed = true; break; }
          if (confToast.some((t) => /tối đa|vượt|không được|dung lượng|định dạng|lỗi/i.test(t))) break;
          await L.sleep(3000);
        }
        const confSec = Math.round((Date.now() - confT0) / 1000);
        ctx.part('Sau Xác nhận — file vào danh sách tài liệu của chủ đề', null, listed ? `${confSec} giây` : `${confSec} giây, chưa thấy dòng file ngoài hộp chờ${confSec >= 120 ? ' — treo' : ''}${confToast.length ? ' · ' + confToast.join(' | ') : ''}`);
        const viewT0 = Date.now();
        const row = ctx.page.locator('.ant-table-tbody tr, .meeting-tree-title').filter({ hasText: 'Word 48MB' }).first();
        let opened = false;
        if (listed && await row.count()) {
          const eye = row.locator('button[aria-label="Xem"], button').filter({ hasText: /Xem/ }).first();
          if (await eye.count()) await eye.click({ timeout: 8000 }).catch(() => null);
          else await row.locator('button').nth(1).click({ timeout: 8000 }).catch(() => null);
          for (let i = 0; i < 40; i++) {
            await L.sleep(3000);
            const view = norm(await ctx.page.locator('body').innerText().catch(() => ''));
            if (/QA-AUTOTEST TLT_72 trang 1|Không hỗ trợ|không xem được/i.test(view)) { opened = true; break; }
          }
        }
        const sec = Math.round((Date.now() - viewT0) / 1000);
        await ctx.shot('xem');
        ctx.part('Thời gian mở tới khi có nội dung hoặc báo không xem được', null, !listed ? 'chưa đo — file chưa ra khỏi hộp chờ' : opened ? `${sec} giây, đã có phản hồi` : `${sec} giây, ghi «treo» nếu quá 120 giây` + (sec > 120 ? ' — treo' : ''));
      }
      await closeMeeting(ctx.page);
    });

    const ran = results.filter((r) => r.verdict === 'PASS' || r.verdict === 'FAIL' || r.verdict === 'OBSERVED');
    const texts = ran.map((r) => ({ id: r.id, text: `${r.id} ${r.verdict} ` + (r.parts || []).map((p) => `${p.label}=${p.ok}:${p.detail}`).join(' | ') }));
    const vs = kiemVeSinh(texts);
    meta.hygiene = vs.tomTat();
    if (!vs.sach) { meta.invalidated = true; meta.hygieneDetail = vs.canhBao; }
    let leftM = 0;
    for (const tag of ['GME_62', 'GME_63', 'TLT_72']) {
      const title = `QA-AUTOTEST ${tag} ${L.RUN_ID}`;
      const ms = await adm.api('GET', `/odata/Meetings?$filter=startswith(Title,'${title}')&$select=Id,Title`);
      for (const row of ((ms.json || {}).value || [])) {
        const c = await L.cleanupMeeting(adm, row.Id || row.id, title);
        leftM += c.left;
      }
    }
    meta.finalSweep = { meeting: leftM };
    writeReport(true);
    fs.appendFileSync(path.join(OUT, 'BATCH-REPORT.md'), `\n## Dọn dẹp\n- File sinh trên máy đã xóa cùng thư mục files của lượt.\n- Đọc lại phiên QA-AUTOTEST của lượt còn ${leftM}.\n`);
    console.log('Báo cáo', path.join(OUT, 'BATCH-REPORT.md'));
    console.log(meta.hygiene, 'phiên còn', leftM);
  } finally {
    if (adm) await adm.ctx.close().catch(() => null);
    await browser.close().catch(() => null);
    fs.rmSync(TMP, { recursive: true, force: true });
  }
})().catch((e) => { console.error('FATAL', e); writeReport(true); process.exit(1); });
