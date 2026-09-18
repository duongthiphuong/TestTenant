/**
 * Seed phiếu qua POST /api/Survey rồi verify picker «Chọn từ danh sách phiếu».
 * SKIP_CLEANUP=1 node projects/HKG/seed-ballot-api-final.js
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
const OUT = path.join(__dirname, 'results', `seed-ballot-final-${STAMP}`);
const PREFIX = `QA-AUTOTEST-BP-${STAMP.slice(0, 13).replace(/[-:T]/g, '')}`;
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
      const headers = { Accept: 'application/json, text/plain, */*' };
      if (body) headers['Content-Type'] = 'application/json';
      const res = await fetch(url, {
        method,
        headers,
        credentials: 'include',
        body: body ? JSON.stringify(body) : undefined,
      });
      const text = await res.text();
      let json = null;
      try {
        json = JSON.parse(text);
      } catch (_) {}
      return { status: res.status, text: text.slice(0, 3000), json };
    },
    { method, url, body }
  );
}

(async () => {
  const accounts = seed.loadAccounts(__dirname);
  const browser = await chromium.launch({ headless: true });
  const page = await (await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } })).newPage();
  const report = { fingerprint: { url: BASE, time: new Date().toISOString(), prefix: PREFIX, account: 'admin_A' } };

  const xhr = [];
  page.on('response', async (res) => {
    const u = res.url();
    if (!/Survey|survey|Voting|voting|Meeting|meeting/i.test(u)) return;
    let b = '';
    try {
      b = (await res.text()).slice(0, 1500);
    } catch (_) {}
    xhr.push({ status: res.status(), method: res.request().method(), url: u.slice(0, 300), body: b });
  });

  await seed.login(page, accounts.admin_A);

  // --- Discover: list votings + surveys ---
  log('[1] discover APIs');
  const votingList = await api(page, 'GET', BASE + '/api/Voting');
  const surveyList = await api(page, 'GET', BASE + '/api/Survey');
  const surveyListPaged = await api(page, 'GET', BASE + '/api/Survey?MaxResultCount=50');
  report.discover = {
    votingStatus: votingList.status,
    surveyStatus: surveyList.status,
    surveyPagedStatus: surveyListPaged.status,
    votingSample: (votingList.text || '').slice(0, 400),
    surveySample: (surveyList.text || '').slice(0, 600),
  };
  log('  Voting=' + votingList.status + ' Survey=' + surveyList.status);

  // lấy votingId từ list
  let votingId = null;
  const vj = votingList.json;
  const items = vj?.items || vj?.result?.items || (Array.isArray(vj) ? vj : null);
  if (items?.length) {
    const prefer = items.find((x) => /QA-AUTOTEST/i.test(x.title || x.content || x.name || '')) || items[0];
    votingId = prefer.id || prefer.votingId;
  }
  if (!votingId) votingId = '3a23c045-c794-abf5-bae8-9f5a912a4f57';
  report.votingId = votingId;

  // user ids từ identity nếu có
  const usersProbe = await api(page, 'GET', BASE + '/api/identity/users?Filter=QA_&MaxResultCount=20');
  report.usersProbe = { status: usersProbe.status, sample: (usersProbe.text || '').slice(0, 500) };
  const userItems = usersProbe.json?.items || [];
  const findUser = (uname) => userItems.find((u) => (u.userName || '').toLowerCase() === uname.toLowerCase());
  const chuTri = findUser(accounts.chu_tri.user);
  const tv = findUser(accounts.thanh_vien.user);
  report.userIds = { chuTri: chuTri?.id, tv: tv?.id };

  // --- Create 2 ballots with different payloads ---
  log('[2] POST /api/Survey');
  const title1 = `${PREFIX}-doc-lap`;
  const title2 = `${PREFIX}-usable`;

  const payloadBase = {
    content: title1,
    votingId,
    hour: 1,
    minute: 0,
    isDateType: false,
    isStatisticReview: false,
    isSyncParticipant: false,
    status: 0, // draft?
    participants: tv?.id ? [{ userId: tv.id }] : [],
    supervisors: chuTri?.id ? [{ userId: chuTri.id }] : [],
  };

  const create1 = await api(page, 'POST', BASE + '/api/Survey', payloadBase);
  report.create1 = { status: create1.status, id: create1.json?.id, isUseable: create1.json?.isUseable, text: (create1.text || '').slice(0, 600) };
  log('  create1 status=' + create1.status + ' id=' + create1.json?.id + ' isUseable=' + create1.json?.isUseable);

  // thử status Hoạt động / isUseable
  const payload2 = {
    ...payloadBase,
    content: title2,
    status: 1,
    isUseable: true,
  };
  const create2 = await api(page, 'POST', BASE + '/api/Survey', payload2);
  report.create2 = { status: create2.status, id: create2.json?.id, isUseable: create2.json?.isUseable, text: (create2.text || '').slice(0, 600) };
  log('  create2 status=' + create2.status + ' id=' + create2.json?.id);

  // PUT update isUseable nếu có id
  if (create1.json?.id) {
    const put = await api(page, 'PUT', BASE + '/api/Survey/' + create1.json.id, {
      ...create1.json,
      content: title1,
      isUseable: true,
      status: 1,
    });
    report.put1 = { status: put.status, text: (put.text || '').slice(0, 400) };
    log('  put1=' + put.status);
  }

  // Probe các endpoint khả năng dùng cho picker
  log('[3] probe picker endpoints');
  const probes = [];
  for (const u of [
    '/api/Survey',
    '/api/Survey?isUseable=true',
    '/api/Survey/available',
    '/api/Survey/Available',
    '/api/Survey/GetAvailable',
    '/api/Survey/usable',
    '/api/Survey/GetListUsable',
    '/api/Survey/picker',
    '/api/Meeting/SurveyAvailable',
  ]) {
    const r = await api(page, 'GET', BASE + u);
    probes.push({
      url: u,
      status: r.status,
      hasPrefix: (r.text || '').includes(PREFIX),
      snippet: (r.text || '').replace(/\s+/g, ' ').slice(0, 200),
    });
  }
  report.probes = probes;
  log('  probes: ' + probes.map((p) => p.url + '=' + p.status + (p.hasPrefix ? '*' : '')).join(' | '));

  // UI list
  await page.goto(BASE + '/surveys', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2000);
  await shot(page, '01-surveys');
  report.uiList = await page.evaluate((prefix) => {
    const rows = [...document.querySelectorAll('.e-row')].map((r) => (r.innerText || '').replace(/\s+/g, ' ').trim());
    return {
      hit: rows.filter((t) => t.includes(prefix)),
      independent: rows.filter((t) => /Độc lập/i.test(t)),
      sample: rows.slice(0, 5).map((t) => t.slice(0, 130)),
    };
  }, PREFIX);
  log('  ui hits=' + report.uiList.hit.length + ' independent=' + report.uiList.independent.length);

  // --- Open picker in meeting ---
  log('[4] open picker');
  await seed.gotoMeetings(page);
  const mtg = `${PREFIX}-mtg`;
  await seed.createDraftByCopy(page, mtg, ['QA_QC2', seed.KEEP_SOURCE]);
  await page.locator('.e-row').filter({ hasText: mtg }).first().locator('button[title="Chỉnh sửa"]').click({ force: true });
  await page.waitForTimeout(3000);
  await page.evaluate(() => {
    const m = document.querySelector('.modal-dialog');
    if (m) m.scrollTop = 99999;
  });
  await shot(page, '02-edit');

  const before = xhr.length;
  await page.evaluate(() => {
    const b = [...document.querySelectorAll('button, a')].reverse().find((e) => /Chọn từ danh sách phiếu/i.test((e.innerText || '').trim()));
    if (b) {
      b.scrollIntoView({ block: 'center' });
      b.click();
    }
  });
  await page.waitForTimeout(6000);
  await shot(page, '03-picker');

  // search trong picker
  await page.evaluate((prefix) => {
    const dlg = [...document.querySelectorAll('.modal, .e-dialog')].find((e) =>
      /Chọn từ danh sách phiếu/i.test(e.querySelector('.modal-title, .e-dlg-header')?.innerText || '')
    );
    const inp = dlg?.querySelector('input[type="text"], input[type="search"], input:not([type])');
    if (!inp) return;
    inp.focus();
    inp.value = prefix;
    inp.dispatchEvent(new Event('input', { bubbles: true }));
  }, PREFIX);
  await page.keyboard.press('Enter').catch(() => null);
  await page.waitForTimeout(2500);
  await shot(page, '04-picker-search');

  report.pickerXhr = xhr.slice(before);
  report.picker = await page.evaluate((prefix) => {
    const dlg = [...document.querySelectorAll('.modal, .e-dialog')].find((e) =>
      /Chọn từ danh sách phiếu/i.test(e.querySelector('.modal-title, .e-dlg-header')?.innerText || '')
    );
    if (!dlg) {
      return { found: false, bodyHas: document.body.innerText.includes('Chọn từ danh sách phiếu') };
    }
    const text = (dlg.innerText || '').replace(/\s+/g, ' ');
    const items = [...dlg.querySelectorAll('.e-row, .e-list-item, .e-card, label, li, .form-check, .e-checkbox-wrapper')]
      .map((e) => (e.innerText || '').replace(/\s+/g, ' ').trim())
      .filter((t) => t.length > 3 && t.length < 200);
    return {
      found: true,
      title: (dlg.querySelector('.modal-title, .e-dlg-header')?.innerText || '').trim(),
      text: text.slice(0, 1500),
      items: items.slice(0, 40),
      hasPrefix: text.includes(prefix),
      empty: items.filter((t) => !/Tìm kiếm|Xác nhận|Hủy|Chọn từ/i.test(t)).length === 0,
    };
  }, PREFIX);

  log(
    '  picker found=' +
      report.picker.found +
      ' hasPrefix=' +
      report.picker.hasPrefix +
      ' empty=' +
      report.picker.empty +
      ' xhr=' +
      report.pickerXhr.length
  );

  report.verdict = {
    whyWhite:
      'Picker «Chọn từ danh sách phiếu» ≠ «Phiếu của tôi». List của tôi toàn phiếu đã gắn Phiên họp UBND. Picker chỉ hiện phiếu khả dụng (Độc lập / isUseable).',
    seededViaApi: !!(create1.json?.id || create2.json?.id),
    onUiList: report.uiList.hit.length > 0,
    pickerHasSeed: !!report.picker.hasPrefix,
    pickerHasAny: report.picker.found && !report.picker.empty,
  };

  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(report, null, 2));
  fs.writeFileSync(
    path.join(OUT, 'BATCH-REPORT.md'),
    [
      '# Seed phiếu cho picker (API)',
      `- Prefix \`${PREFIX}\``,
      '',
      '## Vì sao trắng',
      report.verdict.whyWhite,
      '',
      '## Seed API',
      `- create1: ${report.create1.status} id=${report.create1.id} isUseable=${report.create1.isUseable}`,
      `- create2: ${report.create2.status} id=${report.create2.id}`,
      `- UI list hits: ${report.uiList.hit.length} → ${JSON.stringify(report.uiList.hit).slice(0, 300)}`,
      `- independent on UI: ${JSON.stringify(report.uiList.independent).slice(0, 300)}`,
      '',
      '## Probe endpoints',
      ...probes.map((p) => `- \`${p.url}\` → ${p.status}${p.hasPrefix ? ' **HAS PREFIX**' : ''} · ${p.snippet.slice(0, 80)}`),
      '',
      '## Picker',
      `- found=${report.picker.found} hasPrefix=**${report.picker.hasPrefix}** empty=${report.picker.empty}`,
      `- items: ${JSON.stringify(report.picker.items || []).slice(0, 500)}`,
      `- xhr: ${JSON.stringify(report.pickerXhr.map((x) => ({ s: x.status, m: x.method, u: x.url }))).slice(0, 800)}`,
      '',
      `Evidence: ${OUT}`,
    ].join('\n')
  );
  console.log(fs.readFileSync(path.join(OUT, 'BATCH-REPORT.md'), 'utf8'));
  await browser.close();
  process.exit(report.verdict.pickerHasSeed || report.verdict.onUiList ? 0 : 2);
})().catch((e) => {
  console.error(e);
  fs.writeFileSync(path.join(OUT, 'FATAL.txt'), String(e.stack || e));
  process.exit(1);
});
