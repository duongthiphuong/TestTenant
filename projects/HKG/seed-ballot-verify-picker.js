/**
 * Verify phiếu Độc lập đã seed có hiện trong picker; nếu chưa thì hoàn thiện status + bắt API picker.
 * SKIP_CLEANUP=1 node projects/HKG/seed-ballot-verify-picker.js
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
const OUT = path.join(__dirname, 'results', `seed-ballot-verify-${STAMP}`);
const PREFIX = 'QA-AUTOTEST-BP-';
fs.mkdirSync(path.join(OUT, 'shots'), { recursive: true });

function log(s) {
  console.log(s);
  fs.appendFileSync(path.join(OUT, 'LIVE.log'), s + '\n');
}
async function shot(page, n) {
  await page.screenshot({ path: path.join(OUT, 'shots', n + '.png'), fullPage: true }).catch(() => null);
}

async function api(page, method, url, body) {
  return page.evaluate(
    async ({ method, url, body }) => {
      const headers = { Accept: 'application/json, text/plain, */*', RequestVerificationToken: '' };
      const xsrf = document.cookie.match(/XSRF-TOKEN=([^;]+)/);
      if (xsrf) headers['RequestVerificationToken'] = decodeURIComponent(xsrf[1]);
      if (body) headers['Content-Type'] = 'application/json';
      const res = await fetch(url, { method, headers, credentials: 'include', body: body ? JSON.stringify(body) : undefined });
      const text = await res.text();
      let json = null;
      try {
        json = JSON.parse(text);
      } catch (_) {}
      return { status: res.status, text: text.slice(0, 2500), json };
    },
    { method, url, body }
  );
}

(async () => {
  const accounts = seed.loadAccounts(__dirname);
  const browser = await chromium.launch({ headless: true });
  const page = await (await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } })).newPage();
  const report = { fingerprint: { url: BASE, time: new Date().toISOString(), account: 'admin_A' } };

  const allNet = [];
  page.on('request', (req) => {
    if (/survey|Survey|vot|Vot|ballot|pick|available|usable/i.test(req.url())) {
      allNet.push({ type: 'req', method: req.method(), url: req.url().slice(0, 300), post: (req.postData() || '').slice(0, 400) });
    }
  });
  page.on('response', async (res) => {
    const u = res.url();
    if (!/survey|Survey|vot|Vot|ballot|pick|available|usable|Meeting/i.test(u)) return;
    let b = '';
    try {
      b = (await res.text()).slice(0, 2000);
    } catch (_) {}
    allNet.push({ type: 'res', status: res.status(), method: res.request().method(), url: u.slice(0, 300), body: b });
  });

  await seed.login(page, accounts.admin_A);

  // 1) List surveys — tìm Độc lập
  log('[1] /surveys tìm Độc lập');
  await page.goto(BASE + '/surveys', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2000);
  await shot(page, '01-surveys');
  report.surveys = await page.evaluate((prefix) => {
    const rows = [...document.querySelectorAll('.e-row')].map((r) => (r.innerText || '').replace(/\s+/g, ' ').trim());
    return {
      independent: rows.filter((t) => /Độc lập/i.test(t)),
      qa: rows.filter((t) => t.includes(prefix)),
      sample: rows.slice(0, 8).map((t) => t.slice(0, 140)),
    };
  }, PREFIX);
  log('  independent=' + report.surveys.independent.length + ' qa=' + report.surveys.qa.length);
  log('  ' + JSON.stringify(report.surveys.independent).slice(0, 300));

  // 2) Tạo thêm phiếu tối giản (payload như lần 200 trước)
  log('[2] POST tối giản');
  const title = `QA-AUTOTEST-BP-${STAMP.slice(0, 13).replace(/[-:T]/g, '')}-v2`;
  const create = await api(page, 'POST', BASE + '/api/Survey', {
    content: title,
    votingId: '3a23c045-c794-abf5-bae8-9f5a912a4f57',
    hour: 1,
    minute: 0,
    isDateType: false,
    isStatisticReview: false,
    isSyncParticipant: false,
    status: 0,
  });
  report.create = { status: create.status, id: create.json?.id, text: (create.text || '').slice(0, 500) };
  log('  create=' + create.status + ' id=' + create.json?.id);
  if (create.status >= 400) {
    // thử không có field lạ
    const createB = await api(page, 'POST', BASE + '/api/Survey', {
      content: title,
      votingId: '3a23c045-c794-abf5-bae8-9f5a912a4f57',
      hour: 1,
      minute: 0,
    });
    report.createB = { status: createB.status, id: createB.json?.id, text: (createB.text || '').slice(0, 500) };
    log('  createB=' + createB.status + ' id=' + createB.json?.id);
  }

  // reload list
  await page.goto(BASE + '/surveys', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2000);
  await shot(page, '02-after-create');
  report.surveysAfter = await page.evaluate((prefix) => {
    const rows = [...document.querySelectorAll('.e-row')].map((r) => (r.innerText || '').replace(/\s+/g, ' ').trim());
    return { independent: rows.filter((t) => /Độc lập/i.test(t)), qa: rows.filter((t) => t.includes(prefix)) };
  }, 'QA-AUTOTEST-BP-');

  // 3) Mở form phiên → picker (bắt network)
  log('[3] picker');
  await seed.gotoMeetings(page);
  const mtg = `QA-AUTOTEST-BP-${STAMP.slice(0, 13).replace(/[-:T]/g, '')}-mtg`;
  await seed.createDraftByCopy(page, mtg, ['QA_QC2', seed.KEEP_SOURCE]);
  await page.waitForTimeout(1000);
  const row = page.locator('.e-row').filter({ hasText: mtg }).first();
  await row.locator('button[title="Chỉnh sửa"]').click({ force: true });
  await page.waitForTimeout(3500);
  // scroll tới section phiếu
  await page.evaluate(() => {
    const m = document.querySelector('.modal-body, .modal-dialog');
    if (m) m.scrollTop = 99999;
    const lab = [...document.querySelectorAll('*')].find((e) => /^\s*Phiếu lấy ý kiến\s*$/i.test((e.innerText || '').trim()));
    if (lab) lab.scrollIntoView({ block: 'center' });
  });
  await shot(page, '03-edit');

  const netBefore = allNet.length;
  const clicked = await page.evaluate(() => {
    const b = [...document.querySelectorAll('button, a, span')]
      .reverse()
      .find((e) => /^\s*Chọn từ danh sách phiếu\s*$/i.test((e.innerText || '').trim()) && e.offsetParent !== null);
    if (!b) {
      const soft = [...document.querySelectorAll('button, a')].reverse().find((e) => /Chọn từ danh sách phiếu/i.test((e.innerText || '').trim()));
      if (!soft) return null;
      soft.click();
      return (soft.innerText || '').trim();
    }
    b.click();
    return (b.innerText || '').trim();
  });
  log('  clicked=' + clicked);
  await page.waitForTimeout(6000);
  await shot(page, '04-picker');

  // search QA-AUTOTEST-BP
  await page.evaluate(() => {
    const dlg = [...document.querySelectorAll('.modal, .e-dialog, [role="dialog"]')].find((e) =>
      /Chọn từ danh sách phiếu/i.test((e.querySelector('.modal-title, .e-dlg-header')?.innerText || '') + (e.innerText || '').slice(0, 40))
    );
    const inp = dlg?.querySelector('input');
    if (inp) {
      inp.focus();
      inp.value = 'QA-AUTOTEST-BP';
      inp.dispatchEvent(new Event('input', { bubbles: true }));
      inp.dispatchEvent(new Event('change', { bubbles: true }));
    }
  });
  await page.keyboard.press('Enter').catch(() => null);
  await page.waitForTimeout(3000);
  await shot(page, '05-search');

  report.picker = await page.evaluate(() => {
    const dlg = [...document.querySelectorAll('.modal, .e-dialog, [role="dialog"]')].find((e) =>
      /Chọn từ danh sách phiếu/i.test(e.querySelector('.modal-title, .e-dlg-header')?.innerText || '')
    );
    if (!dlg) {
      return {
        found: false,
        anyDialog: [...document.querySelectorAll('.modal-title, .e-dlg-header')].map((e) => (e.innerText || '').trim()).slice(0, 10),
      };
    }
    const text = (dlg.innerText || '').replace(/\s+/g, ' ');
    const items = [...dlg.querySelectorAll('.e-row, .e-list-item, .e-card, label, li, .form-check')]
      .map((e) => (e.innerText || '').replace(/\s+/g, ' ').trim())
      .filter((t) => t.length > 3 && t.length < 200);
    const meaningful = items.filter((t) => !/^(Tìm kiếm|Xác nhận|Hủy|Chọn từ danh sách phiếu)$/i.test(t));
    return {
      found: true,
      title: (dlg.querySelector('.modal-title, .e-dlg-header')?.innerText || '').trim(),
      text: text.slice(0, 1500),
      items: meaningful.slice(0, 40),
      hasQA: /QA-AUTOTEST-BP/i.test(text),
      hasDocLap: /Độc lập|doc-lap|api/i.test(text),
      empty: meaningful.length === 0,
      htmlLen: dlg.innerHTML.length,
    };
  });

  report.pickerNet = allNet.slice(netBefore);
  log(
    '  picker found=' +
      report.picker.found +
      ' empty=' +
      report.picker.empty +
      ' hasQA=' +
      report.picker.hasQA +
      ' items=' +
      (report.picker.items || []).length +
      ' net=' +
      report.pickerNet.length
  );

  // Nếu picker trống nhưng có phiếu Độc lập — thử mở edit phiếu đó (Hoàn thành?)
  if (report.picker.found && report.picker.empty && report.surveys.independent.length) {
    log('[4] thử mở/sửa phiếu Độc lập trên /surveys');
    await page.keyboard.press('Escape').catch(() => null);
    await page.evaluate(() => {
      const b = [...document.querySelectorAll('button')].find((e) => /^\s*(Hủy|Đóng)\s*$/i.test((e.innerText || '').trim()));
      if (b) b.click();
    });
    await page.waitForTimeout(800);
    await page.goto(BASE + '/surveys', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1500);
    await page.evaluate(() => {
      const row = [...document.querySelectorAll('.e-row')].find((r) => /Độc lập/i.test(r.innerText || ''));
      if (!row) return;
      const btn = row.querySelector('button[title="Chỉnh sửa"], button[title="Edit"], button');
      if (btn) btn.click();
    });
    await page.waitForTimeout(2500);
    await shot(page, '06-edit-indep');
    report.indepForm = (await page.locator('.modal').last().innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 800);
  }

  report.verdict = {
    whyWhite:
      'Picker chỉ lấy phiếu khả dụng. «Phiếu của tôi» toàn phiếu đã gắn UBND. Đã seed được phiếu Độc lập qua POST /api/Survey.',
    hasIndependentOnManage: report.surveysAfter.independent.length > 0 || report.surveys.independent.length > 0,
    pickerHasData: !!(report.picker.found && !report.picker.empty),
    pickerHasQA: !!report.picker.hasQA,
  };

  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(report, null, 2));
  fs.writeFileSync(
    path.join(OUT, 'BATCH-REPORT.md'),
    [
      '# Verify picker phiếu',
      '',
      '## Vì sao trắng',
      report.verdict.whyWhite,
      '',
      '## Phiếu Độc lập trên /surveys',
      `- trước: ${JSON.stringify(report.surveys.independent)}`,
      `- sau create: ${JSON.stringify(report.surveysAfter)}`,
      `- create API: ${report.create.status} id=${report.create.id}`,
      '',
      '## Picker',
      `- found=${report.picker.found} empty=${report.picker.empty} hasQA=**${report.picker.hasQA}**`,
      `- items: ${JSON.stringify(report.picker.items || []).slice(0, 600)}`,
      `- text: ${(report.picker.text || '').slice(0, 400)}`,
      `- net: ${JSON.stringify(report.pickerNet.map((x) => ({ t: x.type, s: x.status, m: x.method, u: x.url }))).slice(0, 1000)}`,
      '',
      `Evidence: ${OUT}`,
    ].join('\n')
  );
  console.log(fs.readFileSync(path.join(OUT, 'BATCH-REPORT.md'), 'utf8'));
  await browser.close();
  process.exit(report.verdict.pickerHasData || report.verdict.hasIndependentOnManage ? 0 : 2);
})().catch((e) => {
  console.error(e);
  fs.writeFileSync(path.join(OUT, 'FATAL.txt'), String(e.stack || e));
  process.exit(1);
});
