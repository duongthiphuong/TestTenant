/**
 * Cách 1: Tạo phiếu trong phiên + BẬT «Tự động đồng bộ từ phiên họp».
 * SKIP_CLEANUP=1 node projects/HKG/seed-ballot-in-meeting-sync.js
 */
const path = require('path');
const fs = require('fs');
let chromium;
try {
  ({ chromium } = require(path.join(__dirname, '..', '..', 'node_modules', 'playwright')));
} catch (_) {
  ({ chromium } = require('playwright'));
}
const seed = require('./seed-batch-data.js');

const BASE = seed.BASE;
const STAMP = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT = path.join(__dirname, 'results', `seed-bq-sync-${STAMP}`);
const PREFIX = `QA-AUTOTEST-BM-${STAMP.slice(0, 13).replace(/[-:T]/g, '')}`;
const MTG = `${PREFIX}-mtg`;
const BALLOT = `${PREFIX}-bq`;
fs.mkdirSync(path.join(OUT, 'shots'), { recursive: true });

function log(s) {
  console.log(s);
  fs.appendFileSync(path.join(OUT, 'LIVE.log'), s + '\n');
}
async function shot(page, n) {
  await page.screenshot({ path: path.join(OUT, 'shots', n + '.png'), fullPage: true }).catch(() => null);
}
async function body(page, n = 2000) {
  return (await page.locator('body').innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, n);
}
async function clickRe(page, re) {
  return page.evaluate((pattern) => {
    const rx = new RegExp(pattern, 'i');
    const b = [...document.querySelectorAll('button, a, .btn')]
      .reverse()
      .find((e) => rx.test(((e.innerText || '') + ' ' + (e.title || '')).replace(/\s+/g, ' ').trim()) && e.offsetParent !== null);
    if (!b) return null;
    b.scrollIntoView({ block: 'center' });
    b.click();
    return ((b.innerText || '') + '').trim().slice(0, 60);
  }, re.source || String(re));
}

async function turnOnSync(page) {
  return page.evaluate(() => {
    const root = [...document.querySelectorAll('.modal')].pop() || document.body;
    const lab = [...root.querySelectorAll('*')].find((e) =>
      /Tự động đồng bộ từ (Phiên họp|nơi sử dụng)/i.test((e.innerText || '').trim()) &&
      (e.innerText || '').trim().length < 80
    );
    if (!lab) return { ok: false, reason: 'no-label' };
    const box = lab.closest('div, label, .form-group, .mb-3') || lab.parentElement;
    const sw = box?.querySelector('input[type="checkbox"], .e-switch input, input[role="switch"]');
    const was = !!(sw && sw.checked);
    if (sw && !sw.checked) {
      sw.click();
    } else if (!was) {
      // click text/toggle area
      const toggle = box?.querySelector('.e-switch, .form-check, .form-switch') || lab;
      toggle.click();
    }
    const now = !!(box?.querySelector('input[type="checkbox"], input[role="switch"]')?.checked);
    return { ok: true, was, now, near: (box?.innerText || '').replace(/\s+/g, ' ').slice(0, 80) };
  });
}

(async () => {
  const accounts = seed.loadAccounts(__dirname);
  const browser = await chromium.launch({ headless: true });
  const page = await (await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } })).newPage();
  const report = { fingerprint: { url: BASE, time: new Date().toISOString(), prefix: PREFIX, account: 'admin_A' } };

  await seed.login(page, accounts.admin_A);

  log('[1] phiên ' + MTG);
  await seed.createDraftByCopy(page, MTG, ['QA_QC2', seed.KEEP_SOURCE]);
  await page.locator('.e-row').filter({ hasText: MTG }).first().locator('button[title="Chỉnh sửa"]').click({ force: true });
  await page.waitForTimeout(3000);
  await page.evaluate(() => {
    const lab = [...document.querySelectorAll('*')].find((e) => /^\s*Phiếu lấy ý kiến\s*$/i.test((e.innerText || '').trim()));
    if (lab) lab.scrollIntoView({ block: 'center' });
  });
  await shot(page, '01-edit');

  log('[2] Tạo phiếu mới');
  await clickRe(page, /Tạo phiếu mới|Thêm phiếu lấy ý kiến/i);
  await page.waitForTimeout(2500);
  await shot(page, '02-form');

  // Mẫu
  await page.locator('.modal .e-ddl').first().click({ force: true }).catch(() => null);
  await page.waitForTimeout(800);
  await page.evaluate(() => {
    const opts = [...document.querySelectorAll('li.e-list-item')].filter((e) => (e.innerText || '').trim());
    const p = opts.find((e) => /QA-AUTOTEST|Template|Biểu quyết/i.test(e.innerText || '')) || opts[0];
    if (p) p.click();
  });
  await page.waitForTimeout(600);

  // Tiêu đề
  const titleInp = page.locator('.modal #textbox_2, .modal input[name="Content"]').first();
  if ((await titleInp.count()) > 0) await titleInp.fill(BALLOT);
  else {
    await page.evaluate((t) => {
      const root = [...document.querySelectorAll('.modal')].pop();
      const inp = root?.querySelector('#textbox_2, input[name="Content"], input.e-textbox');
      if (!inp) return;
      const d = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
      d.set.call(inp, t);
      inp.dispatchEvent(new Event('input', { bubbles: true }));
    }, BALLOT);
  }

  // Thời gian
  await page.locator('.modal input[name="deadlineType"][value="duration"]').click({ force: true }).catch(() => null);
  await page.getByText(/Chọn thời gian biểu quyết/i).first().click({ force: true }).catch(() => null);
  await page.evaluate(() => {
    for (const [n, v] of [
      ['Hour', '1'],
      ['Minute', '0'],
    ]) {
      const el = document.querySelector(`.modal input[name="${n}"]`);
      if (!el) continue;
      el.readOnly = false;
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, v);
      el.dispatchEvent(new Event('input', { bubbles: true }));
    }
  });

  // BẬT đồng bộ — quan trọng
  report.sync = await turnOnSync(page);
  log('  sync=' + JSON.stringify(report.sync));
  await page.waitForTimeout(1200);
  await shot(page, '03-sync-on');

  // Kiểm người đã đổ chưa
  report.peopleAfterSync = await page.evaluate(() => {
    const root = [...document.querySelectorAll('.modal')].pop() || document.body;
    const chips = [...root.querySelectorAll('.e-chip-info, .e-chip, .e-multi-select-wrapper .e-chips')]
      .map((e) => (e.innerText || '').replace(/\s+/g, ' ').trim())
      .filter(Boolean);
    const text = (root.innerText || '').replace(/\s+/g, ' ');
    return {
      chips: chips.slice(0, 20),
      hasDieuHanhErr: /Người điều hành không được bỏ trống/i.test(text),
      hasVoterErr: /Người lấy biểu quyết không được bỏ trống/i.test(text),
      hasChuTri: /QA chủ trì/i.test(text),
      hasTV: /QA Thành viên|QA_TV/i.test(text),
    };
  });
  log('  people=' + JSON.stringify(report.peopleAfterSync));

  // Nội dung biểu quyết
  await page.evaluate((txt) => {
    const root = [...document.querySelectorAll('.modal')].pop() || document.body;
    const set = (el, v) => {
      if (!el) return;
      const proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      const d = Object.getOwnPropertyDescriptor(proto, 'value');
      if (d?.set) d.set.call(el, v);
      else el.value = v;
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    };
    const lab = [...root.querySelectorAll('*')].find((e) => /Nội dung biểu quyết/i.test((e.innerText || '').trim().slice(0, 40)));
    const near = lab?.closest('div')?.querySelector('textarea');
    const tas = [...root.querySelectorAll('textarea')].filter((e) => e.offsetParent && !e.disabled);
    if (near) set(near, txt);
    else if (tas[0]) set(tas[0], txt);
    const rte = root.querySelector('.e-richtexteditor .e-content, [contenteditable="true"]');
    if (rte && !(rte.innerText || '').trim()) {
      rte.innerText = txt;
      rte.dispatchEvent(new Event('input', { bubbles: true }));
    }
  }, 'Đồng ý thông qua nội dung seed QA-AUTOTEST?');

  await shot(page, '04-filled');
  report.formSnip = (await page.locator('.modal').last().innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 800);

  await clickRe(page, /^\s*Hoàn thành\s*$/);
  await page.waitForTimeout(4000);
  await shot(page, '05-after-save');
  report.afterSave = {
    toastFail: /Vui lòng điền đầy đủ|không được bỏ trống/i.test(await body(page, 900)),
    formStill: (await page.locator('.modal').filter({ hasText: /Tạo mới phiếu|Cập nhật phiếu/i }).count()) > 0,
    hasBallotOnPage: (await body(page, 2500)).includes(BALLOT),
  };
  if (report.afterSave.toastFail || report.afterSave.formStill) {
    await clickRe(page, /^\s*Lưu nháp\s*$/);
    await page.waitForTimeout(3000);
    await shot(page, '05b-draft');
    report.afterSave.draftTried = true;
    report.afterSave.formStill = (await page.locator('.modal').filter({ hasText: /Tạo mới phiếu|Cập nhật phiếu/i }).count()) > 0;
    report.afterSave.hasBallotOnPage = (await body(page, 2500)).includes(BALLOT);
  }
  log('  afterSave=' + JSON.stringify(report.afterSave));

  // Đóng form phiếu nếu còn → Lưu phiên
  if (report.afterSave.formStill) {
    await clickRe(page, /^\s*Hủy\s*$/);
    await page.waitForTimeout(800);
  }
  await clickRe(page, /^\s*Lưu\s*$/);
  await page.waitForTimeout(2000);
  await clickRe(page, /^\s*(Đồng ý|Xác nhận)\s*$/);
  await page.waitForTimeout(2000);

  // Verify reopen
  log('[3] verify');
  await seed.gotoMeetings(page);
  await page.locator('#txt-search').first().fill(MTG);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(1500);
  await page.locator('.e-row').filter({ hasText: MTG }).first().locator('button[title="Chỉnh sửa"]').click({ force: true });
  await page.waitForTimeout(3000);
  await page.evaluate(() => {
    const lab = [...document.querySelectorAll('*')].find((e) => /^\s*Phiếu lấy ý kiến\s*$/i.test((e.innerText || '').trim()));
    if (lab) lab.scrollIntoView({ block: 'center' });
  });
  await shot(page, '06-verify');
  report.verify = await page.evaluate((ballot) => {
    const text = document.body.innerText.replace(/\s+/g, ' ');
    const i = text.indexOf('Phiếu lấy ý kiến');
    const snip = i >= 0 ? text.slice(i, i + 500) : '';
    const rows = [...document.querySelectorAll('.e-row')]
      .map((r) => (r.innerText || '').replace(/\s+/g, ' ').trim())
      .filter((t) => t.includes(ballot) || (/Hoạt động|Bản nháp|Đang/i.test(t) && /phiếu|biểu quyết|QA-AUTOTEST/i.test(t)));
    return {
      hasBallot: text.includes(ballot),
      empty: /Phiếu lấy ý kiến[\s\S]{0,180}Không có hồ sơ/i.test(text),
      rows: rows.slice(0, 8),
      snip,
    };
  }, BALLOT);
  log('  verify hasBallot=' + report.verify.hasBallot + ' empty=' + report.verify.empty);

  report.ok = !!report.verify.hasBallot;
  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(report, null, 2));
  fs.writeFileSync(
    path.join(OUT, 'BATCH-REPORT.md'),
    [
      '# Cách 1 — Tạo phiếu trong phiên + đồng bộ',
      `- Phiên: \`${MTG}\``,
      `- Phiếu: \`${BALLOT}\``,
      `- Sync: ${JSON.stringify(report.sync)}`,
      `- People after sync: ${JSON.stringify(report.peopleAfterSync)}`,
      `- afterSave: ${JSON.stringify(report.afterSave)}`,
      `- **OK gắn phiếu: ${report.ok}**`,
      `- verify: ${JSON.stringify(report.verify).slice(0, 500)}`,
      '',
      `Evidence: ${OUT}`,
    ].join('\n')
  );
  console.log(fs.readFileSync(path.join(OUT, 'BATCH-REPORT.md'), 'utf8'));
  await browser.close();
  process.exit(report.ok ? 0 : 2);
})().catch((e) => {
  console.error(e);
  fs.writeFileSync(path.join(OUT, 'FATAL.txt'), String(e.stack || e));
  process.exit(1);
});
