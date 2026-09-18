/**
 * Cách 1: Tạo phiếu ngay trong phiên họp (Tạo phiếu mới) → gắn vào bảng phiếu của phiên.
 * Dùng Syncfusion MultiSelect + bật «Tự động đồng bộ từ Phiên họp» nếu có.
 * SKIP_CLEANUP=1 node projects/HKG/seed-ballot-in-meeting.js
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
const OUT = path.join(__dirname, 'results', `seed-ballot-in-mtg-${STAMP}`);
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

async function pickSf(page, nth, hintText) {
  const wrap = page.locator('.modal .e-multi-select-wrapper').nth(nth);
  if ((await wrap.count()) === 0) return { ok: false, reason: 'no-wrap' };
  await wrap.click({ force: true });
  await page.waitForTimeout(1600);
  await page.keyboard.type(hintText, { delay: 35 });
  await page.waitForTimeout(1400);

  const hit = await page.evaluate((hint) => {
    const rx = new RegExp(hint.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    const ej = window.ej;
    let comp = null;
    for (const inp of document.querySelectorAll('.modal input.e-multiselect')) {
      try {
        const c = ej?.base?.getComponent(inp, 'multiselect');
        if (c) comp = c;
      } catch (_) {}
    }
    let data = [];
    try {
      data = Array.isArray(comp?.listData) ? comp.listData : [];
    } catch (_) {}
    const row = data.find((d) => rx.test(d.ParticipantName || ''));
    if (row?.Id && comp) {
      try {
        comp.value = [row.Id];
        if (comp.dataBind) comp.dataBind();
      } catch (_) {}
    }
    const li = [...document.querySelectorAll('.e-popup-open li.e-list-item')].find((e) => rx.test(e.innerText || ''));
    if (li) {
      const fr = li.querySelector('.e-frame');
      (fr || li).click();
    }
    return {
      ok: !!(row || li),
      text: row?.ParticipantName || (li && (li.innerText || '').replace(/\s+/g, ' ').slice(0, 60)),
      value: comp && Array.isArray(comp.value) ? [...comp.value] : [],
      dataN: data.length,
    };
  }, hintText);
  await page.keyboard.press('Escape').catch(() => null);
  await page.waitForTimeout(400);
  return hit;
}

(async () => {
  const accounts = seed.loadAccounts(__dirname);
  const browser = await chromium.launch({ headless: true });
  const page = await (await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } })).newPage();
  const report = {
    fingerprint: { url: BASE, time: new Date().toISOString(), account: 'admin_A', prefix: PREFIX },
  };

  await seed.login(page, accounts.admin_A);

  log('[1] tạo phiên nháp ' + MTG);
  await seed.createDraftByCopy(page, MTG, ['QA_QC2', seed.KEEP_SOURCE]);
  await page.locator('.e-row').filter({ hasText: MTG }).first().locator('button[title="Chỉnh sửa"]').click({ force: true });
  await page.waitForTimeout(3000);
  await page.evaluate(() => {
    const lab = [...document.querySelectorAll('*')].find((e) => /^\s*Phiếu lấy ý kiến\s*$/i.test((e.innerText || '').trim()));
    if (lab) lab.scrollIntoView({ block: 'center' });
    const m = document.querySelector('.modal-dialog, .modal-body');
    if (m) m.scrollTop = 99999;
  });
  await shot(page, '01-edit');

  log('[2] Tạo phiếu mới trong phiên');
  await clickRe(page, /Tạo phiếu mới|Thêm phiếu lấy ý kiến/i);
  await page.waitForTimeout(2500);
  await shot(page, '02-bq-form');

  // Mẫu
  await page.locator('.modal .e-ddl').first().click({ force: true }).catch(() => null);
  await page.waitForTimeout(800);
  await page.evaluate(() => {
    const opts = [...document.querySelectorAll('li.e-list-item')].filter((e) => (e.innerText || '').trim());
    const p = opts.find((e) => /QA-AUTOTEST|Template|Biểu quyết/i.test(e.innerText || '')) || opts[0];
    if (p) p.click();
  });
  await page.waitForTimeout(400);

  // Tiêu đề — #textbox_2 hoặc input gần label
  const titleInp = page.locator('.modal #textbox_2, .modal input[name="Content"]').first();
  if ((await titleInp.count()) > 0) {
    await titleInp.fill(BALLOT);
  } else {
    await page.evaluate((t) => {
      const root = [...document.querySelectorAll('.modal')].pop();
      const lab = [...root.querySelectorAll('*')].find((e) => /^\s*Tiêu đề/i.test((e.innerText || '').trim().slice(0, 20)));
      const inp = lab?.parentElement?.querySelector('input') || root.querySelector('input.e-textbox');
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

  // Bật đồng bộ từ phiên họp / nơi sử dụng — giảm bắt buộc người
  await page.evaluate(() => {
    const lab = [...document.querySelectorAll('.modal *')].find((e) =>
      /Tự động đồng bộ từ (Phiên họp|nơi sử dụng)/i.test(e.innerText || '')
    );
    const sw = lab?.closest('div')?.querySelector('input[type="checkbox"]');
    if (sw && !sw.checked) sw.click();
  });
  await page.waitForTimeout(500);

  // Pick người (fallback nếu sync không đủ)
  try {
    report.dh = await pickSf(page, 0, 'QA chủ trì');
  } catch (e) {
    report.dh = { ok: false, err: String(e.message || e).slice(0, 120) };
  }
  await page.keyboard.press('Escape').catch(() => null);
  await page.waitForTimeout(500);
  try {
    report.vt = await pickSf(page, 1, 'QA Thành viên');
  } catch (e) {
    report.vt = { ok: false, err: String(e.message || e).slice(0, 120) };
  }
  await page.keyboard.press('Escape').catch(() => null);
  await page.waitForTimeout(400);

  // Nội dung biểu quyết (bắt buộc) — textarea trong phần Vấn đề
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
    const tas = [...root.querySelectorAll('textarea')].filter((e) => e.offsetParent && !e.disabled);
    // ưu tiên textarea gần «Nội dung biểu quyết»
    const lab = [...root.querySelectorAll('*')].find((e) => /Nội dung biểu quyết/i.test((e.innerText || '').trim().slice(0, 40)));
    const near = lab?.closest('div')?.querySelector('textarea');
    if (near) set(near, txt);
    else if (tas[0]) set(tas[0], txt);
    // Syncfusion rich text nếu có
    const rte = root.querySelector('.e-richtexteditor .e-content, [contenteditable="true"]');
    if (rte && !(rte.innerText || '').trim()) {
      rte.focus();
      rte.innerText = txt;
      rte.dispatchEvent(new Event('input', { bubbles: true }));
    }
  }, 'Đồng ý thông qua nội dung seed QA-AUTOTEST?');

  log('  dh=' + JSON.stringify(report.dh) + ' vt=' + JSON.stringify(report.vt));

  await shot(page, '03-filled');
  report.formSnip = (await page.locator('.modal').last().innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 700);

  await clickRe(page, /^\s*Hoàn thành\s*$/);
  await page.waitForTimeout(3500);
  let toastFail = /Vui lòng điền đầy đủ|không được bỏ trống/i.test(await body(page, 900));
  report.save = { toastFail, bodyAfter: (await body(page, 500)).slice(0, 300) };
  if (toastFail) {
    await clickRe(page, /^\s*Lưu nháp\s*$/);
    await page.waitForTimeout(3000);
    report.save.draftToastFail = /Vui lòng điền đầy đủ/i.test(await body(page, 600));
  }
  await shot(page, '04-after-bq');
  // nếu form phiếu vẫn mở vì validation — ghi nhận
  report.save.formStillOpen = (await page.locator('.modal').filter({ hasText: /Tạo mới phiếu|Cập nhật phiếu/i }).count()) > 0;

  // Đóng form phiếu nếu còn, kiểm tra bảng phiếu trên form phiên
  const bqFormStill = (await page.locator('.modal').filter({ hasText: /phiếu biểu quyết/i }).count()) > 0;
  if (bqFormStill) {
    // có thể validation — chụp và thử đóng
    await shot(page, '04b-still-form');
  }

  // Đọc bảng phiếu trong modal phiên (có thể còn chồng modal)
  report.meetingBallotTable = await page.evaluate((ballot) => {
    const text = document.body.innerText.replace(/\s+/g, ' ');
    const hasBallot = text.includes(ballot);
    // tìm section phiếu
    const rows = [...document.querySelectorAll('.e-row, tr')]
      .map((r) => (r.innerText || '').replace(/\s+/g, ' ').trim())
      .filter((t) => /phiếu|biểu quyết|QA-AUTOTEST|Bản nháp|Hoạt động/i.test(t) && t.length < 200);
    return { hasBallot, rows: rows.slice(0, 15), snip: text.includes('Phiếu lấy ý kiến') ? text.slice(text.indexOf('Phiếu lấy ý kiến'), text.indexOf('Phiếu lấy ý kiến') + 400) : '' };
  }, BALLOT);
  log('  hasBallotInPage=' + report.meetingBallotTable.hasBallot);

  // Lưu phiên
  await clickRe(page, /^\s*Lưu\s*$/);
  await page.waitForTimeout(2000);
  await clickRe(page, /^\s*(Đồng ý|Xác nhận)\s*$/);
  await page.waitForTimeout(2000);
  await shot(page, '05-after-save-mtg');

  // Re-open edit → verify bảng phiếu
  log('[3] verify lại form phiên');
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
    const section = [...document.querySelectorAll('*')].find((e) => /^\s*Phiếu lấy ý kiến\s*$/i.test((e.innerText || '').trim()));
    let root = section;
    for (let i = 0; i < 6 && root; i++) root = root.parentElement;
    const text = ((root || document.body).innerText || '').replace(/\s+/g, ' ');
    const rows = [...(root || document).querySelectorAll('.e-row')]
      .map((r) => (r.innerText || '').replace(/\s+/g, ' ').trim())
      .filter((t) => t.length > 5);
    return {
      hasBallot: text.includes(ballot),
      emptyHint: /Không có hồ sơ để hiển thị/i.test(text),
      rows: rows.slice(0, 10),
      snip: text.slice(0, 600),
    };
  }, BALLOT);
  log('  verify hasBallot=' + report.verify.hasBallot + ' empty=' + report.verify.emptyHint);

  report.verdict = {
    meeting: MTG,
    ballot: BALLOT,
    ok: !!report.verify.hasBallot,
  };

  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(report, null, 2));
  fs.writeFileSync(
    path.join(OUT, 'BATCH-REPORT.md'),
    [
      '# Seed phiếu trong phiên (cách 1)',
      `- Phiên: \`${MTG}\``,
      `- Phiếu: \`${BALLOT}\``,
      `- OK gắn vào phiên: **${report.verify.hasBallot}**`,
      `- toastFail lúc lưu phiếu: ${report.save.toastFail}`,
      `- rows: ${JSON.stringify(report.verify.rows).slice(0, 400)}`,
      '',
      `Evidence: ${OUT}`,
    ].join('\n')
  );
  console.log(fs.readFileSync(path.join(OUT, 'BATCH-REPORT.md'), 'utf8'));
  await browser.close();
  process.exit(report.verify.hasBallot ? 0 : 2);
})().catch((e) => {
  console.error(e);
  fs.writeFileSync(path.join(OUT, 'FATAL.txt'), String(e.stack || e));
  process.exit(1);
});
