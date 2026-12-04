/**
 * Quay HDSD Báo cáo — lời Thùy Trang khớp tuyệt đối với chuột.
 * - Intro sau login (dashboard)
 * - 1 câu = 1 thao tác (chuột không làm việc khác)
 * - Cảnh 7 gộp cuối cảnh 3
 * - Gửi: chọn đơn vị nhận → click ra ngoài đóng dropdown → bấm Gửi
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = __dirname;
const VIDEO = path.join(ROOT, 'video');
const OUT = path.join(ROOT, 'out');
const SAMPLE_PDF = path.join(ROOT, 'mau-upload.pdf');
const STATE = path.join(OUT, 'auth-state.json');
const MANIFEST = path.join(ROOT, 'clips-manifest.json');

fs.mkdirSync(VIDEO, { recursive: true });
fs.mkdirSync(OUT, { recursive: true });

for (const line of fs.readFileSync(path.resolve('.env'), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
}

const BASE = process.env.MTTQ_BASE_URL || 'https://ubmattran-caobang.ddns.net';
const USER = process.env.MTTQ_RECORD_USER || 'admin';
const PASS = USER === 'admin' ? process.env.MTTQ_ADMIN_PASS : process.env.MTTQ_QA_PASS;

if (!fs.existsSync(MANIFEST)) {
  console.error('Thiếu clips-manifest.json');
  process.exit(1);
}
/** @type {Record<string,{file:string,ms:number,scene:string,text:string}>} */
const clips = JSON.parse(fs.readFileSync(MANIFEST, 'utf8'));

if (!fs.existsSync(SAMPLE_PDF)) {
  fs.writeFileSync(
    SAMPLE_PDF,
    Buffer.from(
      `%PDF-1.1
1 0 obj<< /Type /Catalog /Pages 2 0 R >>endobj
2 0 obj<< /Type /Pages /Kids [3 0 R] /Count 1 >>endobj
3 0 obj<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources<< /Font<< /F1 5 0 R >> >> >>endobj
4 0 obj<< /Length 44 >>stream
BT /F1 18 Tf 72 720 Td (HDSD MTTQ bao cao) Tj ET
endstream
endobj
5 0 obj<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>endobj
trailer<< /Root 1 0 R >>
%%EOF`,
      'utf8',
    ),
  );
}

/** @type {Array<{type:'clip',note:string,file:string,ms:number}|{type:'silence',ms:number}>} */
const timeline = [];

function pushClip(note) {
  const c = clips[note];
  if (!c) {
    console.warn('  ! missing clip', note);
    timeline.push({ type: 'silence', ms: 1500 });
    return c;
  }
  timeline.push({ type: 'clip', note, file: c.file, ms: c.ms });
  return c;
}
function pushSilence(ms) {
  if (ms > 40) timeline.push({ type: 'silence', ms: Math.round(ms) });
}

const CURSOR_INIT = `(() => {
  if (window.__hdsdReady) {
    const old = document.getElementById('__hdsd_cursor');
    if (old) old.remove();
  }
  const style = document.createElement('style');
  style.id = '__hdsd_cursor_css';
  style.textContent = \`
    * { cursor: none !important; }
    #__hdsd_cursor { position:fixed; left:0; top:0; width:42px; height:42px; z-index:2147483647;
      pointer-events:none; transform:translate(-4px,-2px); transition:left 50ms linear, top 50ms linear;
      filter: drop-shadow(0 2px 3px rgba(0,0,0,.55)); }
    #__hdsd_cursor .ring { position:absolute; left:2px; top:2px; width:18px; height:18px;
      border:2.5px solid #ff9800; border-radius:50%; opacity:.95; box-sizing:border-box; }
    #__hdsd_cursor.clicking .ring { transform:scale(.7); border-color:#e65100; }
    #__hdsd_ripple { position:fixed; width:18px; height:18px; margin-left:-9px; margin-top:-9px;
      border:3px solid #ff9800; border-radius:50%; pointer-events:none; z-index:2147483646;
      animation:__hdsdRipple .45s ease-out forwards; }
    @keyframes __hdsdRipple { from { opacity:.95; transform:scale(.4);} to { opacity:0; transform:scale(2.8);} }
  \`;
  document.getElementById('__hdsd_cursor_css')?.remove();
  document.documentElement.appendChild(style);
  const c = document.createElement('div');
  c.id = '__hdsd_cursor';
  c.innerHTML = '<div class="ring"></div><svg width="28" height="28" viewBox="0 0 24 24" style="position:absolute;left:6px;top:6px"><path d="M4 3l1.5 16 4.2-3.6 3.3 6.4 2.2-1.1-3.4-6.5L20 12.5 4 3z" fill="#111" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/></svg>';
  document.documentElement.appendChild(c);
  window.__hdsdCursor = c;
  window.__hdsdPos = { x: 720, y: 420 };
  window.__hdsdMove = (x, y) => { window.__hdsdPos = { x, y }; c.style.left = x + 'px'; c.style.top = y + 'px'; };
  window.__hdsdClickFx = () => {
    c.classList.add('clicking');
    const r = document.createElement('div');
    r.id = '__hdsd_ripple';
    r.style.left = window.__hdsdPos.x + 'px';
    r.style.top = window.__hdsdPos.y + 'px';
    document.documentElement.appendChild(r);
    setTimeout(() => r.remove(), 480);
    setTimeout(() => c.classList.remove('clicking'), 160);
  };
  window.addEventListener('mousemove', (e) => window.__hdsdMove(e.clientX, e.clientY), true);
  document.addEventListener('mousedown', () => window.__hdsdClickFx(), true);
  window.__hdsdReady = true;
  window.__hdsdMove(720, 420);
})()`;

async function ensureCursor(page) {
  await page.evaluate(CURSOR_INIT).catch(() => {});
}

async function moveTo(page, x, y, steps = 14) {
  await ensureCursor(page);
  await page.mouse.move(x, y, { steps });
  await page.evaluate(({ x, y }) => window.__hdsdMove?.(x, y), { x, y }).catch(() => {});
}

async function moveClick(page, locator, opts = {}) {
  const loc = typeof locator === 'string' ? page.locator(locator).first() : locator;
  await loc.scrollIntoViewIfNeeded().catch(() => {});
  await ensureCursor(page);
  const box = await loc.boundingBox();
  if (!box) {
    await loc.click({ force: true, ...opts });
    return;
  }
  const x = box.x + Math.min(Math.max(box.width * 0.45, 10), Math.max(box.width - 8, 12));
  const y = box.y + Math.min(Math.max(box.height * 0.5, 8), Math.max(box.height - 6, 10));
  await moveTo(page, x, y, opts.steps || 14);
  await page.waitForTimeout(60);
  await page.evaluate(() => window.__hdsdClickFx?.()).catch(() => {});
  await page.mouse.down();
  await page.waitForTimeout(50);
  await page.mouse.up();
  await page.waitForTimeout(120);
}

/**
 * Lời và chuột đi CÙNG LÚC:
 * - Action bắt đầu rất sớm (~10% câu, tối đa 280ms) — không để nói xong mới click
 * - Giữ đúng độ dài câu thoại; nếu thao tác lâu hơn thì pad silence sau câu
 * - Không action: chuột đứng yên
 */
async function narrate(page, note, action) {
  const c = pushClip(note);
  const ms = c?.ms || 1800;
  console.log(`  🎙 ${note} ${ms}ms — ${(c?.text || note).slice(0, 64)}`);
  const start = Date.now();
  if (typeof action !== 'function') {
    await page.waitForTimeout(ms);
    return;
  }
  const lead = Math.min(280, Math.max(80, Math.round(ms * 0.1)));
  let actionErr = null;
  const actionPromise = (async () => {
    try {
      await page.waitForTimeout(lead);
      await action();
    } catch (e) {
      actionErr = e;
      console.warn('  narrate fail', note, String(e.message || e).slice(0, 140));
    }
  })();
  // timeline thoại đúng ms — chuột chạy song song
  await page.waitForTimeout(ms);
  await actionPromise;
  const used = Date.now() - start;
  if (used > ms + 40) pushSilence(used - ms);
  if (actionErr) {
    /* đã log */
  }
}

async function uiPause(page, ms, reason = '') {
  console.log(`  …ui ${ms}ms ${reason}`);
  pushSilence(ms);
  await page.waitForTimeout(ms);
}

function main(page) {
  return page.locator('.lpx-content, #main, main, .content-body, .card').first();
}

async function pointAt(page, locator) {
  const loc = typeof locator === 'string' ? page.locator(locator).first() : locator;
  const box = await loc.boundingBox().catch(() => null);
  if (box) await moveTo(page, box.x + Math.min(48, box.width / 2), box.y + box.height / 2, 20);
}

async function clickTabOnly(page, name) {
  const re = new RegExp(`^\\s*${name.replace(/[.*+?^${}()|[\\]\\\\]/g, '\\$&')}\\b`, 'i');
  const tab = page.locator('a, button, [role=tab], .nav-link').filter({ hasText: re }).first();
  await moveClick(page, tab);
}

async function selectSfById(page, selectId, optionText) {
  const wrap = page
    .locator(`#${selectId}`)
    .locator('xpath=ancestor::span[contains(@class,"e-input-group")][1]')
    .first();
  if (await wrap.count()) await moveClick(page, wrap);
  else await moveClick(page, page.locator(`#${selectId}`).first());
  await page.waitForTimeout(250);
  const opt = page
    .locator('.e-popup-open .e-list-item')
    .filter({ hasText: new RegExp(`^\\s*${String(optionText).replace(/[.*+?^${}()|[\\]\\\\]/g, '\\$&')}\\s*$`, 'i') })
    .first();
  if (await opt.count()) await moveClick(page, opt);
  else {
    const fuzzy = page
      .locator('.e-popup-open .e-list-item')
      .filter({ hasText: new RegExp(String(optionText).replace(/[.*+?^${}()|[\\]\\\\]/g, '\\$&'), 'i') })
      .first();
    if (await fuzzy.count()) await moveClick(page, fuzzy);
    else await page.keyboard.press('Escape');
  }
  await page.waitForTimeout(180);
}

async function pickOpenOption(page, optionText) {
  const items = page.locator('.e-popup-open .e-list-item');
  const n = await items.count();
  if (!n) return false;
  if (!optionText || optionText === '.') {
    for (let i = 0; i < n; i++) {
      const t = ((await items.nth(i).innerText()) || '').trim();
      if (t && !/^tất cả$/i.test(t)) {
        await moveClick(page, items.nth(i));
        return true;
      }
    }
    await moveClick(page, items.first());
    return true;
  }
  const opt = items
    .filter({ hasText: new RegExp(String(optionText).replace(/[.*+?^${}()|[\\]\\\\]/g, '\\$&'), 'i') })
    .first();
  if (await opt.count()) {
    await moveClick(page, opt);
    return true;
  }
  return false;
}

async function selectSfNearLabel(page, labelRe, optionText) {
  const label = main(page).getByText(labelRe).first();
  await label.scrollIntoViewIfNeeded().catch(() => {});
  const wrap = label
    .locator(
      'xpath=ancestor::*[contains(@class,"form-group") or contains(@class,"mb-3") or contains(@class,"col-") or self::div][1]//span[contains(@class,"e-input-group")][1]',
    )
    .first();
  if (await wrap.count()) {
    await moveClick(page, wrap);
    await page.waitForTimeout(250);
    const ok = await pickOpenOption(page, optionText);
    if (!ok) await page.keyboard.press('Escape');
    await page.waitForTimeout(160);
    return;
  }
  await moveClick(page, label);
}

async function clickAction(page, nameRe) {
  const scope = main(page);
  const btn = scope
    .getByRole('button', { name: nameRe })
    .or(scope.getByRole('link', { name: nameRe }))
    .or(scope.locator('a, button, .btn').filter({ hasText: nameRe }))
    .first();
  if (await btn.count()) await moveClick(page, btn);
  else await moveClick(page, page.locator('a, button, .btn').filter({ hasText: nameRe }).first());
  await page.waitForTimeout(350);
}

async function fillDateRange(page, fromDdMmYyyy, toDdMmYyyy) {
  if (!fromDdMmYyyy || !toDdMmYyyy) return;
  const wrap = page
    .locator('#cvReportPeriod')
    .locator('xpath=ancestor::*[contains(@class,"e-input-group") or contains(@class,"e-control-wrapper")][1]')
    .first();
  if (await wrap.count()) await moveClick(page, wrap);
  else await moveClick(page, page.locator('#cvReportPeriod').first());
  await page.waitForTimeout(300);
  await page.evaluate(
    ({ from, to }) => {
      const parse = (s) => {
        const [d, m, y] = s.split('-').map(Number);
        return new Date(y, m - 1, d);
      };
      const el = document.getElementById('cvReportPeriod');
      const inst = el?.ej2_instances?.[0];
      if (inst) {
        inst.value = [parse(from), parse(to)];
        inst.dataBind?.();
      }
      const iso = (s) => {
        const [d, m, y] = s.split('-');
        return `${y}-${m}-${d}`;
      };
      const fd = document.getElementById('FromDate');
      const td = document.getElementById('ToDate');
      if (fd) fd.value = iso(from);
      if (td) td.value = iso(to);
    },
    { from: fromDdMmYyyy, to: toDdMmYyyy },
  );
  await page.waitForTimeout(350);
  await page.keyboard.press('Escape').catch(() => {});
}

async function readSampleRow(page) {
  return page.evaluate(() => {
    const headers = [...document.querySelectorAll('table thead th, table thead td')].map((th) =>
      (th.innerText || '').replace(/\s+/g, ' ').trim(),
    );
    const idx = (re) => headers.findIndex((h) => re.test(h));
    const iTitle = idx(/tiêu đề/i);
    const iMau = idx(/mẫu/i);
    const iKy = idx(/^kỳ$/i);
    const iTt = idx(/trạng thái/i);
    const iDv = idx(/đơn vị lập/i);
    const trs = [...document.querySelectorAll('table tbody tr')].filter((tr) => {
      const t = (tr.innerText || '').trim();
      return t && !/không có|no data|chưa có/i.test(t) && tr.querySelectorAll('td').length >= 4;
    });
    const parse = (tr) => {
      const cells = [...tr.querySelectorAll('td')].map((td) =>
        (td.innerText || '').replace(/\s+/g, ' ').trim(),
      );
      const ky = iKy >= 0 ? cells[iKy] : '';
      const kyParts = ky.match(/(\d{2}-\d{2}-\d{4})\s*[-–]\s*(\d{2}-\d{2}-\d{4})/);
      return {
        title: (iTitle >= 0 ? cells[iTitle] : cells[0] || '').replace(/^●\s*/, ''),
        mau: iMau >= 0 ? cells[iMau] : '',
        status: iTt >= 0 ? cells[iTt] : '',
        unit: iDv >= 0 ? cells[iDv] : '',
        from: kyParts?.[1] || '',
        to: kyParts?.[2] || '',
      };
    };
    const prefer = trs.map(parse).find((r) => /chưa đọc/i.test(r.status) && r.mau && r.unit);
    return prefer || (trs[0] ? parse(trs[0]) : null);
  });
}

async function closeDropdownByClickOutside(page) {
  // click vùng trống trong modal / form để đóng Syncfusion popup
  const modal = page.locator('.modal.show .modal-body, .e-dialog .e-dlg-content').first();
  if (await modal.count()) {
    const box = await modal.boundingBox();
    if (box) {
      await moveTo(page, box.x + 24, box.y + 24, 16);
      await page.mouse.click(box.x + 24, box.y + 24);
      await page.waitForTimeout(350);
      return;
    }
  }
  await moveTo(page, 400, 200, 14);
  await page.mouse.click(400, 200);
  await page.waitForTimeout(350);
}

// —— Auth không quay ——
console.log('\n[auth]');
{
  const b = await chromium.launch({ headless: true });
  const ctx = await b.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } });
  const p = await ctx.newPage();
  p.setDefaultTimeout(45_000);
  await p.goto(`${BASE}/admin/Account/Login`, { waitUntil: 'domcontentloaded' });
  await p.fill('#LoginInput_UserNameOrEmailAddress', USER);
  await p.fill('#password-input', PASS);
  await p.click('button[type=submit]');
  await p.waitForURL((u) => !/\/Account\/Login/i.test(u.pathname), { timeout: 45_000 });
  await ctx.storageState({ path: STATE });
  await b.close();
}

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  recordVideo: { dir: VIDEO, size: { width: 1440, height: 900 } },
  locale: 'vi-VN',
  storageState: STATE,
});
const page = await context.newPage();
page.setDefaultTimeout(12_000);
page.on('load', () => ensureCursor(page).catch(() => {}));
page.on('framenavigated', () => ensureCursor(page).catch(() => {}));
const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);

try {
  console.log('\n[0] Intro dashboard');
  await page.goto(`${BASE}/admin`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);
  await ensureCursor(page);
  await moveTo(page, 720, 400, 12);
  await narrate(page, '0.1'); // chuột đứng yên
  await narrate(page, '0.2');

  console.log('\n[1] Mở Báo cáo');
  await narrate(page, '1.1');
  await narrate(page, '1.2', async () => {
    await moveClick(page, page.getByRole('link', { name: /^Báo cáo$/i }).first());
  });
  await uiPause(page, 1200, 'reports');
  await ensureCursor(page);
  await narrate(page, '1.3', async () => {
    await pointAt(
      page,
      page.locator('a, button, [role=tab], .nav-link').filter({ hasText: /Báo cáo đến/i }).first(),
    );
  });
  await narrate(page, '1.4', async () => {
    const box = await page.locator('table tbody').first().boundingBox().catch(() => null);
    if (box) await moveTo(page, box.x + 140, box.y + 50, 18);
  });

  console.log('\n[2] 4 tab');
  await narrate(page, '2.1', async () => {
    await pointAt(page, page.locator('.nav-tabs, [role=tablist], .nav').first());
  });
  await narrate(page, '2.2', async () => {
    await clickTabOnly(page, 'Báo cáo đến');
  });
  await uiPause(page, 600);
  await narrate(page, '2.3', async () => {
    await clickTabOnly(page, 'Tự lập báo cáo');
  });
  await uiPause(page, 700);
  await narrate(page, '2.4', async () => {
    await clickTabOnly(page, 'Báo cáo đi');
  });
  await uiPause(page, 600);
  await narrate(page, '2.5', async () => {
    await clickTabOnly(page, 'Tra cứu báo cáo');
  });
  await uiPause(page, 600);
  await narrate(page, '2.6', async () => {
    await clickTabOnly(page, 'Báo cáo đến');
  });
  await uiPause(page, 700);

  console.log('\n[3] Lọc + chi tiết + xem tệp (gộp C7)');
  await clickAction(page, /Xóa bộ lọc/i).catch(() => {});
  await uiPause(page, 500);
  const sample = await readSampleRow(page);
  if (!sample?.status) throw new Error('Không có dòng để lọc');
  console.log('  sample', sample);

  await narrate(page, '3.1', async () => {
    await pointAt(page, main(page).getByText(/Trạng thái/i).first());
  });
  await narrate(page, '3.2', async () => {
    await selectSfById(page, 'AssignmentStatus', 'Chưa đọc');
  });
  await narrate(page, '3.3', async () => {
    await selectSfById(page, 'ReportType', sample.mau || 'Tổng hợp');
  });
  await narrate(page, '3.4', async () => {
    await selectSfById(page, 'OrganizationUnitId', sample.unit);
  });
  await narrate(page, '3.5', async () => {
    await fillDateRange(page, sample.from, sample.to);
  });
  await narrate(page, '3.6', async () => {
    await pointAt(page, page.getByText(/Từ khóa/i).first());
  });
  await narrate(page, '3.7', async () => {
    await clickAction(page, /^Lọc$/i);
  });
  await uiPause(page, 1400, 'filter result');

  const after = await page.locator('table tbody tr').filter({ hasText: /Chưa đọc/i }).count();
  console.log('  rows', after);
  if (after < 1) throw new Error('Lọc rỗng');

  await narrate(page, '3.8', async () => {
    const rows = page.locator('table tbody tr').filter({ hasText: /Chưa đọc/i });
    const n = Math.min(3, await rows.count());
    for (let i = 0; i < n; i++) {
      const box = await rows.nth(i).boundingBox();
      if (box) await moveTo(page, box.x + 120, box.y + box.height / 2, 14);
      await page.waitForTimeout(420);
    }
  });
  await narrate(page, '3.9', async () => {
    await clickAction(page, /Xóa bộ lọc/i);
  });
  await uiPause(page, 700);
  await narrate(page, '3.10', async () => {
    await clickAction(page, /^Xem$/i);
  });
  await uiPause(page, 1200, 'detail');
  await ensureCursor(page);
  await narrate(page, '3.11', async () => {
    await moveTo(page, 700, 220, 16);
    await page.waitForTimeout(400);
    await moveTo(page, 1180, 150, 16);
  });
  // —— gộp cảnh 7 ——
  await narrate(page, '3.12', async () => {
    const attach = page.getByText(/Tệp đính kèm/i).first();
    if (await attach.count()) {
      await attach.scrollIntoViewIfNeeded();
      await pointAt(page, attach);
    } else await page.mouse.wheel(0, 420);
  });
  await narrate(page, '3.13', async () => {
    const link = page
      .getByRole('link', { name: /Tải xuống|Download|Xem/i })
      .or(page.getByRole('button', { name: /Tải xuống|Xem/i }))
      .first();
    if (await link.count()) await moveClick(page, link).catch(async () => pointAt(page, link));
  });
  await narrate(page, '3.14', async () => {
    const dl = page.getByRole('button', { name: /Tải xuống/i }).or(page.getByText(/Tải xuống/i)).first();
    if (await dl.count()) await pointAt(page, dl);
  });
  await narrate(page, '3.15');

  await page.goto(`${BASE}/admin/Reports`, { waitUntil: 'domcontentloaded' });
  await ensureCursor(page);
  await uiPause(page, 700);

  console.log('\n[4] Sinh hệ thống');
  await narrate(page, '4.1', async () => {
    await clickTabOnly(page, 'Tự lập báo cáo');
  });
  await uiPause(page, 700);
  await narrate(page, '4.2', async () => {
    await moveClick(page, page.getByText(/Sinh từ hệ thống/i).first()).catch(() => {});
  });
  const titleSys = `HDSD-BC-SINH-${stamp}`;
  await narrate(page, '4.3', async () => {
    const inp = page.getByPlaceholder(/tiêu đề/i).first();
    await moveClick(page, inp);
    await inp.fill(titleSys);
  });
  await narrate(page, '4.4', async () => {
    await selectSfNearLabel(page, /Đơn vị báo cáo/i, '.');
  });
  await narrate(page, '4.5', async () => {
    await selectSfNearLabel(page, /Mẫu báo cáo/i, 'Tổng hợp');
  });
  await narrate(page, '4.6', async () => {
    const dr = page.locator('#cvReportPeriod, input.e-daterangepicker').first();
    if (await dr.count()) await pointAt(page, dr);
  });
  await narrate(page, '4.7', async () => {
    await selectSfNearLabel(page, /Cấp xử lý/i, '.');
  });
  await narrate(page, '4.8', async () => {
    await selectSfNearLabel(page, /Lĩnh vực/i, '.');
  });
  await narrate(page, '4.9', async () => {
    await clickAction(page, /Tạo dự thảo từ dữ liệu hồ sơ/i);
  });
  await uiPause(page, 4200, 'draft');
  await narrate(page, '4.10', async () => {
    await moveTo(page, 720, 480, 14);
  });
  await narrate(page, '4.11', async () => {
    const ph = page.getByRole('button', { name: /phụ lục/i }).or(page.getByText(/phụ lục chi tiết/i)).first();
    if (await ph.count()) {
      await moveClick(page, ph).catch(() => {});
      await page.waitForTimeout(1200);
      await page.keyboard.press('Escape').catch(() => {});
    }
  });
  await narrate(page, '4.12', async () => {
    await moveClick(page, page.locator('#cvCompleteBtn').or(page.getByRole('button', { name: /^Hoàn tất$/i })).first());
  });
  await uiPause(page, 1800);

  console.log('\n[5] Upload');
  await page.goto(`${BASE}/admin/Reports`, { waitUntil: 'domcontentloaded' });
  await ensureCursor(page);
  await clickTabOnly(page, 'Tự lập báo cáo');
  await uiPause(page, 600);
  await narrate(page, '5.1', async () => {
    await moveClick(page, page.getByText(/Upload báo cáo từ thiết bị/i).first());
  });
  await narrate(page, '5.2', async () => {
    await moveTo(page, 700, 420, 12);
  });
  const titleUp = `HDSD-BC-UPLOAD-${stamp}`;
  await narrate(page, '5.3', async () => {
    const inp = page.getByPlaceholder(/tiêu đề/i).first();
    await moveClick(page, inp);
    await inp.fill(titleUp);
  });
  await narrate(page, '5.4', async () => {
    await selectSfNearLabel(page, /Đơn vị báo cáo|Đơn vị/i, '.');
  });
  await narrate(page, '5.5', async () => {
    const fileInput = page.locator('input[type=file]').first();
    if (await fileInput.count()) {
      await fileInput.setInputFiles(SAMPLE_PDF);
      await page.waitForTimeout(800);
    }
  });
  await narrate(page, '5.6', async () => {
    await moveTo(page, 620, 500, 12);
  });
  await narrate(page, '5.7', async () => {
    await moveClick(
      page,
      page.locator('#cvCompleteBtn').or(page.getByRole('button', { name: /^Hoàn tất$/i })).first(),
    );
  });
  await uiPause(page, 1800);

  console.log('\n[6] Gửi');
  // Chuẩn bị sẵn màn chi tiết TRƯỚC thoại 6.1 — tránh nói xong mới tìm báo cáo
  if (!/Detail|Reports\//i.test(page.url())) {
    await page.goto(`${BASE}/admin/Reports`, { waitUntil: 'domcontentloaded' });
    await ensureCursor(page);
    await clickTabOnly(page, 'Tra cứu báo cáo');
    await page.waitForTimeout(500);
    const kw = page.getByPlaceholder(/từ khóa|tiêu đề/i).first();
    if (await kw.count()) {
      await moveClick(page, kw);
      await kw.fill(titleSys);
      await clickAction(page, /^Lọc$/i).catch(() => {});
      await page.waitForTimeout(700);
    }
    await clickAction(page, /^Xem$/i).catch(() => {});
    await page.waitForTimeout(800);
    await ensureCursor(page);
  }
  await narrate(page, '6.1', async () => {
    await moveTo(page, 720, 280, 12);
  });
  await narrate(page, '6.2', async () => {
    const sendBtn = page.getByRole('button', { name: /Gửi báo cáo/i }).first();
    if (await sendBtn.count()) await moveClick(page, sendBtn);
  });
  await uiPause(page, 500);

  const hasModal = (await page.locator('.modal.show, .e-dialog').count()) > 0;
  if (hasModal) {
    await narrate(page, '6.3', async () => {
      await selectSfNearLabel(page, /Đơn vị nhận|Người nhận|đơn vị/i, '.');
    });
    await narrate(page, '6.4', async () => {
      await closeDropdownByClickOutside(page);
      const confirm = page
        .locator('#cvReportSendSubmitBtn')
        .or(page.locator('.modal.show, .e-dialog').getByRole('button', { name: /Gửi báo cáo/i }))
        .first();
      await moveClick(page, confirm);
      // Popup xác nhận — bắt buộc bấm Đồng ý mới gửi được
      await page.waitForTimeout(400);
      const agree = page
        .locator('.swal2-confirm, .bootbox .btn-primary')
        .or(page.getByRole('button', { name: /^Đồng ý$/i }))
        .or(page.locator('.modal.show button, .e-dialog button').filter({ hasText: /^Đồng ý$/i }))
        .first();
      await page.waitForSelector('.swal2-confirm, .bootbox, .modal.show button', { timeout: 5000 }).catch(() => {});
      if (await agree.count()) await moveClick(page, agree);
      else {
        const anyAgree = page.locator('button').filter({ hasText: /Đồng ý/i }).last();
        if (await anyAgree.count()) await moveClick(page, anyAgree);
      }
    });
    await uiPause(page, 1000, 'sent');
  } else {
    await narrate(page, '6.3');
    await narrate(page, '6.4');
  }

  await narrate(page, '6.5', async () => {
    await page.goto(`${BASE}/admin/Reports`, { waitUntil: 'domcontentloaded' });
    await ensureCursor(page);
    await clickTabOnly(page, 'Báo cáo đi');
  });
  await uiPause(page, 700);

  console.log('\n[8] Outro');
  await narrate(page, '8.1');
  await narrate(page, '8.2');
  await narrate(page, '8.3');
  await uiPause(page, 1000, 'end');

  fs.writeFileSync(path.join(OUT, 'timeline.json'), JSON.stringify({ stamp, timeline }, null, 2));
  console.log('\nRECORD_OK', timeline.length);
} catch (e) {
  console.error('RECORD_ERROR', e.message);
  fs.writeFileSync(path.join(OUT, 'timeline.json'), JSON.stringify({ stamp, timeline, error: e.message }, null, 2));
  await page.screenshot({ path: path.join(OUT, `error-${stamp}.png`), fullPage: true }).catch(() => {});
  throw e;
} finally {
  const vid = page.video();
  await context.close();
  await browser.close();
  if (vid) {
    const src = await vid.path();
    const dest = path.join(OUT, `HDSD-BaoCao-${stamp}.webm`);
    fs.renameSync(src, dest);
    console.log('VIDEO_WEBM', dest);
  }
}
