/**
 * Recheck: QA-AUTOTEST-ban-xa mở HS monkey sau khi gán lại role+OU.
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'path';
import { fileURLToPath } from 'node:url';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const requireCjs = createRequire(import.meta.url);
const { Client, BASE } = requireCjs(path.join(REPO, 'projects/MTTQ/automation/lib/client.js'));
const requirePw = createRequire(path.join(REPO, 'projects/MTTQ/automation/qa/playwright-pub/package.json'));
const { chromium } = requirePw('playwright');

if (!String(BASE).includes('ubmattran-caobang.ddns.net')) {
  console.error('E-02 SAI HE', BASE);
  process.exit(2);
}

const USER = 'QA-AUTOTEST-ban-xa';
const HS_ID = '3a24b231-7f97-e0d7-6851-42f9e2f53ef5';
const HS_CODE = 'KN-20261103-26747CEF';

const accountMd = fs.readFileSync(path.join(REPO, 'projects/MTTQ/automation/qa/account.md'), 'utf8');
const QA_PASS = (accountMd.match(/`QaAtTest@[^`]+`/) || [])[0]?.replace(/`/g, '');

const OUT = path.join(REPO, 'projects/MTTQ/results/phanquyen/202611031441-recheck-ban-xa-hs');
const EV = path.join(OUT, 'evidence');
fs.mkdirSync(EV, { recursive: true });

const denied = (url, text) =>
  /AccessDenied|Từ chối truy cập|không có quyền truy cập/i.test(`${url}\n${text || ''}`);

// API/HTTP
const c = new Client('ban');
const login = await c.login(USER, QA_PASS);
const cfg = await c.json('GET', '/api/abp/application-configuration');
const detailHttp = await c.get(`/admin/Petitions/Detail/${HS_ID}`);
const workspaceHttp = await c.get(`/admin/Petitions/Workspace/${HS_ID}`);
const api = await c.json('GET', `/api/app/petition/${HS_ID}`);
const listQ = new URLSearchParams({
  accessMode: 'Processing',
  includeDeleted: 'false',
  filter: HS_CODE,
  skipCount: '0',
  maxResultCount: '20',
});
const list = await c.json('GET', `/api/app/petition?${listQ}`);

// UI Playwright
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
await page.goto(`${BASE}/Account/Login`, { waitUntil: 'domcontentloaded', timeout: 45000 });
await page.fill('#LoginInput_UserNameOrEmailAddress, input[name="LoginInput.UserNameOrEmailAddress"]', USER);
await page.fill('#LoginInput_Password, input[name="LoginInput.Password"]', QA_PASS);
await Promise.all([
  page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 30000 }).catch(() => {}),
  page.click('button[type="submit"], button:has-text("Đăng nhập")'),
]);
await page.waitForTimeout(1000);

await page.goto(`${BASE}/admin/Home`, { waitUntil: 'domcontentloaded', timeout: 45000 });
await page.waitForTimeout(800);
const homeUrl = page.url();
const homeText = await page.locator('body').innerText();
await page.screenshot({ path: path.join(EV, '01-home.png'), fullPage: true });

await page.goto(`${BASE}/admin/Petitions/Detail/${HS_ID}`, { waitUntil: 'domcontentloaded', timeout: 45000 });
await page.waitForTimeout(1500);
const detailUrl = page.url();
const detailText = await page.locator('body').innerText();
await page.screenshot({ path: path.join(EV, '02-detail.png'), fullPage: true });

await page.goto(`${BASE}/admin/Petitions/Workspace/${HS_ID}`, { waitUntil: 'domcontentloaded', timeout: 45000 });
await page.waitForTimeout(1500);
const wsUrl = page.url();
const wsText = await page.locator('body').innerText();
await page.screenshot({ path: path.join(EV, '03-workspace.png'), fullPage: true });

await browser.close();

const out = {
  at: new Date().toISOString(),
  base: BASE,
  user: USER,
  hs: { id: HS_ID, code: HS_CODE },
  loginOk: login.ok,
  roles: cfg.data?.currentUser?.roles || [],
  http: {
    detail: { status: detailHttp.status, url: (detailHttp.finalUrl || '').replace(BASE, '') },
    workspace: { status: workspaceHttp.status, url: (workspaceHttp.finalUrl || '').replace(BASE, '') },
    apiPetition: { status: api.status, code: api.data?.code, msg: api.msg || api.data?.error?.message || null },
    listFilter: {
      status: list.status,
      total: list.data?.totalCount,
      codes: (list.data?.items || []).map((i) => i.code),
    },
  },
  ui: {
    home: { url: homeUrl.replace(BASE, ''), denied: denied(homeUrl, homeText) },
    detail: {
      url: detailUrl.replace(BASE, ''),
      denied: denied(detailUrl, detailText),
      seesCode: detailText.includes(HS_CODE),
      snippet: detailText.replace(/\s+/g, ' ').slice(0, 200),
    },
    workspace: {
      url: wsUrl.replace(BASE, ''),
      denied: denied(wsUrl, wsText),
      seesCode: wsText.includes(HS_CODE),
      snippet: wsText.replace(/\s+/g, ' ').slice(0, 200),
    },
  },
};

out.verdict =
  out.ui.home.denied ? 'FAIL — vẫn không vào được Home quản trị'
  : out.ui.detail.denied && out.ui.workspace.denied ? 'FAIL — vào admin được nhưng Detail/Workspace vẫn Từ chối truy cập'
  : out.ui.detail.denied ? 'FAIL một phần — Detail từ chối, Workspace: ' + (out.ui.workspace.denied ? 'từ chối' : 'OK')
  : out.ui.workspace.denied ? 'FAIL một phần — Detail OK, Workspace từ chối'
  : out.ui.detail.seesCode || out.ui.workspace.seesCode ? 'PASS — mở được chi tiết HS, thấy mã'
  : 'BLOCKED — không AccessDenied nhưng không thấy mã HS trên trang';

fs.writeFileSync(path.join(OUT, 'ket-qua.json'), JSON.stringify(out, null, 2));
const md = [
  `# Recheck Ban-xa mở HS — 202611031441`,
  '',
  `| | |`,
  `|---|---|`,
  `| URL | \`${BASE}\` |`,
  `| TK | \`${USER}\` |`,
  `| HS | \`${HS_CODE}\` |`,
  `| Thời điểm | ${out.at} |`,
  '',
  `**${out.verdict}**`,
  '',
  `| Kiểm | Kết quả |`,
  `|---|---|`,
  `| Home | ${out.ui.home.url} · denied=${out.ui.home.denied} |`,
  `| Detail | ${out.ui.detail.url} · denied=${out.ui.detail.denied} · thấy mã=${out.ui.detail.seesCode} |`,
  `| Workspace | ${out.ui.workspace.url} · denied=${out.ui.workspace.denied} · thấy mã=${out.ui.workspace.seesCode} |`,
  `| API GET petition | HTTP ${out.http.apiPetition.status} |`,
  `| API list filter mã | total=${out.http.listFilter.total} |`,
  '',
  `Evidence: \`evidence/01-home.png\` · \`02-detail.png\` · \`03-workspace.png\``,
].join('\n');
fs.writeFileSync(path.join(OUT, 'BATCH-REPORT.md'), md);
console.log(JSON.stringify(out, null, 2));
