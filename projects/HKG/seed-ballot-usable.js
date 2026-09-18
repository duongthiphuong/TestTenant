/**
 * Set IsUseable=true cho phiếu Độc lập → verify OData + picker.
 * Filter thật: /odata/survey?$filter=(Status eq 'Draft' or Status eq 'Active') and IsUseable eq true
 * SKIP_CLEANUP=1 node projects/HKG/seed-ballot-usable.js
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
const OUT = path.join(__dirname, 'results', `seed-ballot-usable-${STAMP}`);
const PREFIX = `QA-AUTOTEST-BP-${STAMP.slice(0, 13).replace(/[-:T]/g, '')}`;
fs.mkdirSync(path.join(OUT, 'shots'), { recursive: true });

function log(s) {
  console.log(s);
  fs.appendFileSync(path.join(OUT, 'LIVE.log'), s + '\n');
}
async function shot(page, n) {
  await page.screenshot({ path: path.join(OUT, 'shots', n + '.png'), fullPage: true }).catch(() => null);
}

async function api(page, method, url, body, contentType) {
  return page.evaluate(
    async ({ method, url, body, contentType }) => {
      const headers = { Accept: 'application/json' };
      if (body != null) headers['Content-Type'] = contentType || 'application/json';
      const res = await fetch(url, {
        method,
        headers,
        credentials: 'include',
        body: body != null ? (typeof body === 'string' ? body : JSON.stringify(body)) : undefined,
      });
      const text = await res.text();
      let json = null;
      try {
        json = JSON.parse(text);
      } catch (_) {}
      return { status: res.status, text: text.slice(0, 4000), json };
    },
    { method, url, body, contentType }
  );
}

(async () => {
  const accounts = seed.loadAccounts(__dirname);
  const browser = await chromium.launch({ headless: true });
  const page = await (await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } })).newPage();
  const report = { fingerprint: { url: BASE, time: new Date().toISOString(), prefix: PREFIX } };

  await seed.login(page, accounts.admin_A);

  const usableUrl =
    BASE +
    "/odata/survey?$filter=(Status eq 'Draft' or Status eq 'Active') and IsUseable eq true";

  log('[1] OData usable trước');
  const before = await api(page, 'GET', usableUrl);
  report.beforeUsable = {
    status: before.status,
    count: before.json?.value?.length ?? before.json?.['@odata.count'],
    titles: (before.json?.value || []).map((x) => x.content || x.Content || x.id).slice(0, 20),
    sample: (before.text || '').slice(0, 600),
  };
  log('  usable count=' + report.beforeUsable.count + ' titles=' + JSON.stringify(report.beforeUsable.titles).slice(0, 300));

  // tìm phiếu QA-AUTOTEST-BP trên odata all
  log('[2] tìm phiếu seed');
  const allQ = await api(
    page,
    'GET',
    BASE + "/odata/survey?$filter=contains(Content,'QA-AUTOTEST-BP')&$top=20"
  );
  report.foundSeed = {
    status: allQ.status,
    items: (allQ.json?.value || []).map((x) => ({
      id: x.id || x.Id,
      content: x.content || x.Content,
      status: x.status || x.Status,
      isUseable: x.isUseable ?? x.IsUseable,
    })),
  };
  log('  found=' + JSON.stringify(report.foundSeed.items));

  // voting id
  const votings = await api(page, 'GET', BASE + '/odata/voting?$filter=Status eq true&$top=10');
  const votingId =
    (votings.json?.value || []).find((v) => /QA-AUTOTEST/i.test(v.title || v.Title || v.content || ''))?.id ||
    (votings.json?.value || [])[0]?.id ||
    '3a23c045-c794-abf5-bae8-9f5a912a4f57';
  report.votingId = votingId;

  // Tạo mới qua OData POST với IsUseable=true
  log('[3] POST odata/survey IsUseable=true');
  const title = `${PREFIX}-usable`;
  const createBody = {
    content: title,
    votingId,
    hour: 1,
    minute: 0,
    isDateType: false,
    isStatisticReview: false,
    isSyncParticipant: false,
    isUseable: true,
    status: 'Draft',
  };
  let created = await api(page, 'POST', BASE + '/odata/survey', createBody);
  report.createOdata = { status: created.status, text: (created.text || '').slice(0, 800), id: created.json?.id || created.json?.Id };
  log('  createOdata=' + created.status + ' id=' + report.createOdata.id);

  if (created.status >= 400) {
    // thử API cũ + PATCH
    created = await api(page, 'POST', BASE + '/api/Survey', {
      content: title,
      votingId,
      hour: 1,
      minute: 0,
      isUseable: true,
      status: 0,
    });
    report.createApi = { status: created.status, text: (created.text || '').slice(0, 800), id: created.json?.id };
    log('  createApi=' + created.status + ' id=' + report.createApi.id);
  }

  const targetId = report.createOdata.id || report.createApi?.id || report.foundSeed.items[0]?.id;

  // PATCH IsUseable nếu có id
  if (targetId) {
    log('[4] PATCH IsUseable id=' + targetId);
    const patch = await api(
      page,
      'PATCH',
      BASE + '/odata/survey(' + targetId + ')',
      JSON.stringify({ isUseable: true, IsUseable: true }),
      'application/json'
    );
    report.patch = { status: patch.status, text: (patch.text || '').slice(0, 500) };
    log('  patch=' + patch.status);

    // thử PUT api
    const getOne = await api(page, 'GET', BASE + '/api/Survey/' + targetId);
    report.getOne = { status: getOne.status, text: (getOne.text || '').slice(0, 500) };
    if (getOne.json) {
      const put = await api(page, 'PUT', BASE + '/api/Survey/' + targetId, {
        ...getOne.json,
        isUseable: true,
        content: getOne.json.content || title,
      });
      report.put = { status: put.status, text: (put.text || '').slice(0, 400), isUseable: put.json?.isUseable };
      log('  put=' + put.status + ' isUseable=' + put.json?.isUseable);
    }
  }

  log('[5] OData usable sau');
  const after = await api(page, 'GET', usableUrl);
  report.afterUsable = {
    status: after.status,
    count: after.json?.value?.length,
    titles: (after.json?.value || []).map((x) => ({
      content: x.content || x.Content,
      isUseable: x.isUseable ?? x.IsUseable,
      status: x.status || x.Status,
    })),
  };
  log('  after count=' + report.afterUsable.count + ' ' + JSON.stringify(report.afterUsable.titles).slice(0, 400));

  // UI picker
  log('[6] mở picker');
  await seed.gotoMeetings(page);
  const mtg = `${PREFIX}-mtg`;
  await seed.createDraftByCopy(page, mtg, ['QA_QC2', seed.KEEP_SOURCE]);
  await page.locator('.e-row').filter({ hasText: mtg }).first().locator('button[title="Chỉnh sửa"]').click({ force: true });
  await page.waitForTimeout(3500);
  await page.evaluate(() => {
    const lab = [...document.querySelectorAll('*')].find((e) => /^\s*Phiếu lấy ý kiến\s*$/i.test((e.innerText || '').trim()));
    if (lab) lab.scrollIntoView({ block: 'center' });
  });
  await page.getByRole('button', { name: /Chọn từ danh sách phiếu/i }).click({ force: true });
  await page.waitForTimeout(5000);
  await shot(page, 'picker');

  // search
  await page.evaluate((q) => {
    const title = [...document.querySelectorAll('*')].find((e) => /^\s*Chọn từ danh sách phiếu\s*$/i.test((e.innerText || '').trim()));
    let root = title;
    for (let i = 0; i < 8 && root; i++) {
      if (/Xác nhận/i.test(root.innerText || '')) break;
      root = root.parentElement;
    }
    const inp = root?.querySelector('input');
    if (inp) {
      inp.focus();
      inp.value = q;
      inp.dispatchEvent(new Event('input', { bubbles: true }));
    }
  }, 'QA-AUTOTEST-BP');
  await page.keyboard.press('Enter').catch(() => null);
  await page.waitForTimeout(2500);
  await shot(page, 'picker-search');

  report.picker = await page.evaluate((prefix) => {
    const title = [...document.querySelectorAll('*')].find((e) => /^\s*Chọn từ danh sách phiếu\s*$/i.test((e.innerText || '').trim()));
    let root = title;
    for (let i = 0; i < 8 && root; i++) {
      if (/Xác nhận/i.test(root.innerText || '')) break;
      root = root.parentElement;
    }
    const text = ((root || document.body).innerText || '').replace(/\s+/g, ' ');
    // lấy các block có vẻ là card phiếu
    const cards = [...(root || document).querySelectorAll('div, li, label')]
      .map((e) => (e.innerText || '').replace(/\s+/g, ' ').trim())
      .filter((t) => /QA-AUTOTEST|Người tạo|Thời gian/i.test(t) && t.length > 10 && t.length < 200);
    return {
      found: !!title,
      text: text.slice(0, 1500),
      hasPrefix: text.includes(prefix) || /QA-AUTOTEST-BP/i.test(text),
      cards: cards.slice(0, 20),
      empty: !/QA-AUTOTEST|phiếu|Biểu quyết|Khảo sát/i.test(text.replace(/Chọn từ danh sách phiếu|Tìm kiếm|Xác nhận|Hủy/g, '')),
    };
  }, PREFIX);

  log('  picker hasPrefix=' + report.picker.hasPrefix + ' empty=' + report.picker.empty + ' cards=' + report.picker.cards.length);

  report.verdict = {
    whyWhite:
      "Picker gọi OData: (Status eq 'Draft' or Status eq 'Active') and IsUseable eq true. Phiếu «của tôi» đã gắn phiên (IsUseable=false). Seed phải có IsUseable=true.",
    usableCount: report.afterUsable.count,
    pickerHasData: !!report.picker.hasPrefix || (report.picker.found && !report.picker.empty),
  };

  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(report, null, 2));
  fs.writeFileSync(
    path.join(OUT, 'BATCH-REPORT.md'),
    [
      '# Seed IsUseable + verify picker',
      '',
      '## Root cause',
      report.verdict.whyWhite,
      '',
      `## OData usable: trước=${report.beforeUsable.count} sau=**${report.afterUsable.count}**`,
      `titles: ${JSON.stringify(report.afterUsable.titles).slice(0, 600)}`,
      '',
      `## Create/Patch`,
      `- odata POST: ${report.createOdata?.status} id=${report.createOdata?.id}`,
      `- api POST: ${report.createApi?.status}`,
      `- patch: ${report.patch?.status}`,
      `- put isUseable: ${report.put?.isUseable}`,
      '',
      `## Picker hasPrefix=**${report.picker.hasPrefix}** empty=${report.picker.empty}`,
      `cards: ${JSON.stringify(report.picker.cards).slice(0, 500)}`,
      `text: ${(report.picker.text || '').slice(0, 400)}`,
      '',
      `Evidence: ${OUT}`,
    ].join('\n')
  );
  console.log(fs.readFileSync(path.join(OUT, 'BATCH-REPORT.md'), 'utf8'));
  await browser.close();
  process.exit(report.verdict.pickerHasData || (report.afterUsable.count || 0) > 0 ? 0 : 2);
})().catch((e) => {
  console.error(e);
  fs.writeFileSync(path.join(OUT, 'FATAL.txt'), String(e.stack || e));
  process.exit(1);
});
