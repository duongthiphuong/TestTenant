/**
 * Gắn phiếu vào phiên qua API (LinkItemId) — bypass form Syncfusion.
 * SKIP_CLEANUP=1 node projects/HKG/seed-ballot-link-api.js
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
const OUT = path.join(__dirname, 'results', `seed-ballot-link-${STAMP}`);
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
async function api(page, method, url, body) {
  return page.evaluate(
    async ({ method, url, body }) => {
      const headers = { Accept: 'application/json' };
      if (body != null) headers['Content-Type'] = 'application/json';
      const res = await fetch(url, {
        method,
        headers,
        credentials: 'include',
        body: body != null ? JSON.stringify(body) : undefined,
      });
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
  const report = { fingerprint: { url: BASE, time: new Date().toISOString(), prefix: PREFIX } };
  const net = [];
  page.on('response', async (res) => {
    const u = res.url();
    if (!/meeting|Meeting|survey|Survey|voting-context/i.test(u)) return;
    let b = '';
    try {
      b = (await res.text()).slice(0, 400);
    } catch (_) {}
    net.push({ s: res.status(), m: res.request().method(), u: u.slice(0, 220), b });
  });

  await seed.login(page, accounts.admin_A);

  log('[1] tạo phiên ' + MTG);
  await seed.createDraftByCopy(page, MTG, ['QA_QC2', seed.KEEP_SOURCE]);
  await page.locator('.e-row').filter({ hasText: MTG }).first().locator('button[title="Chỉnh sửa"]').click({ force: true });
  await page.waitForTimeout(4000);
  await shot(page, '01-edit');

  // lấy meetingId từ network
  let meetingId =
    net
      .map((x) => x.u)
      .join('\n')
      .match(/LinkItemId%20eq%20([0-9a-f-]{36})/i)?.[1] ||
    net
      .map((x) => x.u + x.b)
      .join('\n')
      .match(/"id"\s*:\s*"([0-9a-f-]{36})"/i)?.[1];

  // thử từ DOM / URL
  if (!meetingId) {
    meetingId = await page.evaluate(() => {
      const m = location.href.match(/[0-9a-f-]{36}/i);
      if (m) return m[0];
      const scripts = [...document.querySelectorAll('script')].map((s) => s.textContent || '').join(' ');
      const hit = scripts.match(/meetingId["'\s:]+([0-9a-f-]{36})/i);
      return hit?.[1] || null;
    });
  }
  // từ odata meeting search
  const mtgSearch = await api(page, 'GET', BASE + `/odata/meeting?$filter=contains(Title,'${PREFIX}')&$top=5`);
  report.mtgSearch = { status: mtgSearch.status, sample: (mtgSearch.text || '').slice(0, 400) };
  const mtgItems = mtgSearch.json?.value || [];
  if (!meetingId && mtgItems[0]) meetingId = mtgItems[0].Id || mtgItems[0].id;
  // thử /api/Meeting
  if (!meetingId) {
    const m2 = await api(page, 'GET', BASE + '/api/Meeting');
    report.apiMeeting = { status: m2.status, text: (m2.text || '').slice(0, 200) };
  }
  log('meetingId=' + meetingId);

  // voting + context
  const votings = await api(page, 'GET', BASE + '/odata/voting?$filter=Status eq true&$top=10');
  const votingId =
    (votings.json?.value || []).find((v) => /QA-AUTOTEST/i.test(JSON.stringify(v)))?.Id ||
    (votings.json?.value || [])[0]?.Id ||
    '3a23c045-c794-abf5-bae8-9f5a912a4f57';
  const ctx = await api(page, 'GET', BASE + '/api/voting-context');
  report.ctx = { status: ctx.status, text: (ctx.text || '').slice(0, 300) };
  log('votingId=' + votingId + ' ctx=' + ctx.status);

  // users / participants từ mở form phiếu (để có listData) — hoặc identity
  const users = await api(page, 'GET', BASE + '/api/identity/users?Filter=QA_&MaxResultCount=30');
  const items = users.json?.items || [];
  const chuTri = items.find((u) => u.userName === accounts.chu_tri.user);
  const tv = items.find((u) => u.userName === accounts.thanh_vien.user);

  const payloads = [
    {
      name: 'linkItemId-camel',
      body: {
        content: BALLOT,
        votingId,
        hour: 1,
        minute: 0,
        isDateType: false,
        isStatisticReview: false,
        isSyncParticipant: true,
        isUseable: false,
        status: 0,
        linkItemId: meetingId,
        LinkItemId: meetingId,
        supervisors: chuTri ? [{ userId: chuTri.id, participantName: 'QA chủ trì' }] : [],
        participants: tv ? [{ userId: tv.id, participantName: 'QA Thành viên' }] : [],
      },
    },
    {
      name: 'meetingId-field',
      body: {
        content: BALLOT + '-2',
        votingId,
        hour: 1,
        minute: 0,
        meetingId,
        MeetingId: meetingId,
        isSyncParticipant: true,
        status: 'Draft',
      },
    },
  ];

  report.creates = [];
  for (const p of payloads) {
    if (!meetingId && p.body.linkItemId == null && !p.body.meetingId) continue;
    const r = await api(page, 'POST', BASE + '/api/Survey', p.body);
    const row = { name: p.name, status: r.status, id: r.json?.id, text: (r.text || '').slice(0, 350) };
    report.creates.push(row);
    log(`  POST ${p.name} → ${r.status} id=${row.id}`);
    if (r.status >= 200 && r.status < 300 && r.json?.id) break;
  }

  // OData create with LinkItemId
  if (!report.creates.some((c) => c.id)) {
    const odata = await api(page, 'POST', BASE + '/odata/survey', {
      Content: BALLOT + '-od',
      VotingId: votingId,
      Hour: 1,
      Minute: 0,
      LinkItemId: meetingId,
      IsSyncParticipant: true,
      Status: 'Draft',
    });
    report.odataCreate = { status: odata.status, text: (odata.text || '').slice(0, 400) };
    log('  odata POST → ' + odata.status);
  }

  // Verify: surveys linked to meeting
  let linked = { status: 0, items: [] };
  if (meetingId) {
    linked = await api(
      page,
      'GET',
      BASE + `/odata/survey?$filter=LinkItemId eq ${meetingId}&$expand=Participants,Supervisors`
    );
  }
  report.linked = {
    status: linked.status,
    items: (linked.json?.value || []).map((x) => ({
      id: x.Id,
      content: x.Content,
      status: x.Status,
      isUseable: x.IsUseable,
    })),
  };
  log('linked=' + JSON.stringify(report.linked.items));

  // UI verify
  await page.goto(BASE + '/meetings', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);
  await page.locator('#txt-search').first().fill(MTG);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(1500);
  await page.locator('.e-row').filter({ hasText: MTG }).first().locator('button[title="Chỉnh sửa"]').click({ force: true });
  await page.waitForTimeout(3000);
  await page.evaluate(() => {
    const lab = [...document.querySelectorAll('*')].find((e) => /^\s*Phiếu lấy ý kiến\s*$/i.test((e.innerText || '').trim()));
    if (lab) lab.scrollIntoView({ block: 'center' });
  });
  await shot(page, '02-verify');
  report.ui = await page.evaluate((prefix) => {
    const text = document.body.innerText.replace(/\s+/g, ' ');
    const i = text.indexOf('Phiếu lấy ý kiến');
    return {
      hasPrefix: text.includes(prefix),
      empty: /Phiếu lấy ý kiến[\s\S]{0,200}Không có hồ sơ/i.test(text),
      snip: i >= 0 ? text.slice(i, i + 450) : '',
    };
  }, PREFIX);
  log('ui hasPrefix=' + report.ui.hasPrefix + ' empty=' + report.ui.empty);

  report.verdict = {
    meetingId,
    ok: report.linked.items.length > 0 || report.ui.hasPrefix,
  };

  // Bug note for cách 2
  report.bugCach2 = {
    label: 'Application Bug (đề xuất)',
    summary: 'Chọn từ danh sách phiếu luôn trống — OData IsUseable eq true = 0 phiếu toàn tenant',
    evidence: 'GET /odata/survey?$filter=(Status eq Draft or Active) and IsUseable eq true → value:[]',
  };

  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(report, null, 2));
  fs.writeFileSync(
    path.join(OUT, 'BATCH-REPORT.md'),
    [
      '# Seed phiếu gắn phiên (API LinkItemId)',
      `- meetingId: ${meetingId}`,
      `- creates: ${JSON.stringify(report.creates)}`,
      `- linked: ${JSON.stringify(report.linked.items)}`,
      `- UI hasPrefix: **${report.ui.hasPrefix}** empty=${report.ui.empty}`,
      `- snip: ${report.ui.snip}`,
      '',
      '## Cách 2 — đề xuất bug',
      report.bugCach2.summary,
      report.bugCach2.evidence,
      '',
      `Evidence: ${OUT}`,
    ].join('\n')
  );
  console.log(fs.readFileSync(path.join(OUT, 'BATCH-REPORT.md'), 'utf8'));
  await browser.close();
  process.exit(report.verdict.ok ? 0 : 2);
})().catch((e) => {
  console.error(e);
  fs.writeFileSync(path.join(OUT, 'FATAL.txt'), String(e.stack || e));
  process.exit(1);
});
