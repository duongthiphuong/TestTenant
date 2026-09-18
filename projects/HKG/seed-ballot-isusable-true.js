/**
 * Seed phiếu IsUseable=true qua API + user ids từ identity → verify OData usable + picker UI.
 * SKIP_CLEANUP=1 node projects/HKG/seed-ballot-isusable-true.js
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
const OUT = path.join(__dirname, 'results', `seed-ballot-isu-${STAMP}`);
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
      return { status: res.status, text: text.slice(0, 3500), json };
    },
    { method, url, body }
  );
}

(async () => {
  const accounts = seed.loadAccounts(__dirname);
  const browser = await chromium.launch({ headless: true });
  const page = await (await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } })).newPage();
  const report = { fingerprint: { url: BASE, time: new Date().toISOString(), prefix: PREFIX } };

  await seed.login(page, accounts.admin_A);

  // users
  const usersRes = await api(page, 'GET', BASE + '/api/identity/users?Filter=QA_&MaxResultCount=50');
  const users = usersRes.json?.items || [];
  const byName = (n) => users.find((u) => (u.userName || '').toLowerCase() === n.toLowerCase());
  const chuTri = byName(accounts.chu_tri.user);
  const tv = byName(accounts.thanh_vien.user);
  report.users = { chuTri: chuTri && { id: chuTri.id, userName: chuTri.userName }, tv: tv && { id: tv.id, userName: tv.userName }, total: users.length };
  log('users chuTri=' + chuTri?.id + ' tv=' + tv?.id);

  // voting
  const votings = await api(page, 'GET', BASE + '/odata/voting?$filter=Status eq true&$top=20');
  const votingList = votings.json?.value || [];
  const voting =
    votingList.find((v) => /QA-AUTOTEST/i.test(JSON.stringify(v))) ||
    votingList.find((v) => /Template/i.test(JSON.stringify(v))) ||
    votingList[0];
  const votingId = voting?.Id || voting?.id || '3a23c045-c794-abf5-bae8-9f5a912a4f57';
  report.votingId = votingId;
  log('votingId=' + votingId);

  const title = `${PREFIX}-usable`;
  const attempts = [];

  // thử nhiều shape DTO
  const payloads = [
    {
      name: 'flat-isUseable',
      body: {
        content: title,
        votingId,
        hour: 1,
        minute: 0,
        isDateType: false,
        isStatisticReview: false,
        isSyncParticipant: false,
        isUseable: true,
        status: 0,
        supervisors: chuTri ? [{ userId: chuTri.id }] : [],
        participants: tv ? [{ userId: tv.id }] : [],
      },
    },
    {
      name: 'string-status-Active',
      body: {
        content: title + '-A',
        votingId,
        hour: 1,
        minute: 0,
        isUseable: true,
        status: 'Active',
        supervisors: chuTri ? [{ userId: chuTri.id, userName: chuTri.userName }] : [],
        participants: tv ? [{ userId: tv.id, userName: tv.userName }] : [],
      },
    },
    {
      name: 'minimal-true',
      body: { content: title + '-M', votingId, hour: 1, minute: 0, isUseable: true },
    },
    {
      name: 'odata-camel',
      url: BASE + '/odata/survey',
      body: {
        Content: title + '-O',
        VotingId: votingId,
        Hour: 1,
        Minute: 0,
        IsUseable: true,
        Status: 'Draft',
        IsDateType: false,
      },
    },
  ];

  for (const p of payloads) {
    const url = p.url || BASE + '/api/Survey';
    const r = await api(page, 'POST', url, p.body);
    const item = {
      name: p.name,
      status: r.status,
      id: r.json?.id || r.json?.Id,
      isUseable: r.json?.isUseable ?? r.json?.IsUseable,
      text: (r.text || '').slice(0, 350),
    };
    attempts.push(item);
    log(`  POST ${p.name} → ${r.status} id=${item.id} isUseable=${item.isUseable}`);
    if (r.status >= 200 && r.status < 300 && (item.isUseable === true || item.id)) {
      // nếu tạo được nhưng isUseable chưa true — ghi nhận
      if (item.isUseable === true) break;
    }
  }
  report.attempts = attempts;

  // OData usable
  const usableUrl = BASE + "/odata/survey?$filter=(Status eq 'Draft' or Status eq 'Active') and IsUseable eq true";
  const usable = await api(page, 'GET', usableUrl);
  report.usable = {
    count: usable.json?.value?.length || 0,
    items: (usable.json?.value || []).map((x) => ({
      id: x.Id || x.id,
      content: x.Content || x.content,
      isUseable: x.IsUseable ?? x.isUseable,
      status: x.Status || x.status,
    })),
  };
  log('usable count=' + report.usable.count + ' ' + JSON.stringify(report.usable.items).slice(0, 400));

  // nếu vẫn 0 — thử tạo trong context meeting (Tạo phiếu mới) rồi detach? hoặc xem metadata
  if (report.usable.count === 0) {
    log('[extra] metadata survey');
    const meta = await api(page, 'GET', BASE + '/odata/$metadata');
    const snip = (meta.text || '').match(/EntityType Name="survey"[\s\S]{0,1500}/i);
    report.metadataSurvey = snip ? snip[0].slice(0, 1200) : (meta.text || '').slice(0, 400);
    // tìm IsUseable trong metadata
    report.metaHasIsUseable = /IsUseable/i.test(meta.text || '');
  }

  // UI verify picker
  log('[picker]');
  await seed.gotoMeetings(page);
  const mtg = `${PREFIX}-mtg`;
  await seed.createDraftByCopy(page, mtg, ['QA_QC2', seed.KEEP_SOURCE]);
  await page.locator('.e-row').filter({ hasText: mtg }).first().locator('button[title="Chỉnh sửa"]').click({ force: true });
  await page.waitForTimeout(4000);

  // capture odata survey usable response when form loads
  const usableOnEdit = await api(page, 'GET', usableUrl);
  report.usableOnEdit = {
    count: usableOnEdit.json?.value?.length || 0,
    items: (usableOnEdit.json?.value || []).map((x) => x.Content || x.content),
  };

  await page.evaluate(() => {
    const lab = [...document.querySelectorAll('*')].find((e) => /^\s*Phiếu lấy ý kiến\s*$/i.test((e.innerText || '').trim()));
    if (lab) lab.scrollIntoView({ block: 'center' });
  });
  await page.getByRole('button', { name: /Chọn từ danh sách phiếu/i }).click({ force: true });
  await page.waitForTimeout(5000);
  await shot(page, 'picker');

  report.picker = await page.evaluate((prefix) => {
    const titleEl = [...document.querySelectorAll('*')].find((e) => /^\s*Chọn từ danh sách phiếu\s*$/i.test((e.innerText || '').trim()));
    let root = titleEl;
    for (let i = 0; i < 8 && root; i++) {
      if (/Xác nhận/i.test(root.innerText || '')) break;
      root = root.parentElement;
    }
    const text = ((root || document.body).innerText || '').replace(/\s+/g, ' ');
    return {
      found: !!titleEl,
      text: text.slice(0, 1200),
      hasPrefix: text.includes(prefix),
      hasAnyBallot: /QA-AUTOTEST|Biểu quyết:|Khảo sát|Người tạo:/i.test(text),
    };
  }, PREFIX);
  log('picker hasPrefix=' + report.picker.hasPrefix + ' hasAny=' + report.picker.hasAnyBallot);

  // list UI
  await page.goto(BASE + '/surveys', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);
  await shot(page, 'list');
  report.uiList = await page.evaluate((prefix) => {
    const rows = [...document.querySelectorAll('.e-row')].map((r) => (r.innerText || '').replace(/\s+/g, ' ').trim());
    return { qa: rows.filter((t) => t.includes(prefix)), indep: rows.filter((t) => /Độc lập/i.test(t)) };
  }, PREFIX);

  report.verdict = {
    whyWhite:
      "Modal picker load OData `(Status eq 'Draft' or Status eq 'Active') and IsUseable eq true`. «Phiếu của tôi» đã gắn phiên → IsUseable=false. Phiếu seed API đang IsUseable=null → cũng không vào.",
    usableCount: report.usable.count,
    pickerOk: !!(report.picker.hasPrefix || report.picker.hasAnyBallot),
  };

  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(report, null, 2));
  fs.writeFileSync(
    path.join(OUT, 'BATCH-REPORT.md'),
    [
      '# Seed IsUseable=true',
      '',
      report.verdict.whyWhite,
      '',
      `## Attempts`,
      ...attempts.map((a) => `- ${a.name}: ${a.status} id=${a.id} isUseable=${a.isUseable} · ${(a.text || '').slice(0, 120)}`),
      '',
      `## OData usable count=**${report.usable.count}**`,
      JSON.stringify(report.usable.items, null, 2),
      '',
      `## Picker hasPrefix=${report.picker.hasPrefix} hasAny=${report.picker.hasAnyBallot}`,
      (report.picker.text || '').slice(0, 400),
      '',
      `## UI list`,
      JSON.stringify(report.uiList),
      '',
      `Evidence: ${OUT}`,
    ].join('\n')
  );
  console.log(fs.readFileSync(path.join(OUT, 'BATCH-REPORT.md'), 'utf8'));
  await browser.close();
  process.exit(report.verdict.pickerOk || report.usable.count > 0 ? 0 : 2);
})().catch((e) => {
  console.error(e);
  fs.writeFileSync(path.join(OUT, 'FATAL.txt'), String(e.stack || e));
  process.exit(1);
});
