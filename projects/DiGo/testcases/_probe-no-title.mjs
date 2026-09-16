/**
 * Probe: chỉ đạo thiếu tiêu đề — mở URL edit + đọc API + thử tái hiện tạo không title
 */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const RUN = '20260909-probe-no-title';
const evidenceDir = path.resolve(dir, '..', 'results', 'digo', RUN, 'evidence');
const reportDir = path.resolve(dir, '..', 'results', 'digo', RUN);
fs.mkdirSync(evidenceDir, { recursive: true });

const BASE = 'https://digital-gov.ddns.net';
const ORG = 'Thất Khê';
const TENANT = '3a237822-d031-ad4c-1fff-f80100b5de61';
const USER = 'nguyenvanhung';
const TARGET_ID = '3a238caf-0065-d076-4b1d-b292c35a93ba';
const TARGET_URL = `${BASE}/admin/directives/${TARGET_ID}?mode=edit`;
const STAMP = new Date().toISOString().replace(/[-:TZ.]/g, '').slice(0, 14);
const PREFIX = 'QA-AUTOTEST-NOTITLE';

const PASS = (fs.readFileSync(path.resolve(dir, '..', 'account.md'), 'utf8').match(/Tất cả mật khẩu:\s*(\S+)/) || [])[1];
if (!PASS) throw new Error('Thiếu mật khẩu account.md');

const out = { stamp: STAMP, targetId: TARGET_ID, findings: [] };
const log = (k, m) => {
  console.log(`[${k}] ${m}`);
  out.findings.push({ at: new Date().toISOString(), k, m });
};
const shot = async (page, name) => {
  const f = `${name}.png`;
  await page.screenshot({ path: path.join(evidenceDir, f), fullPage: true }).catch(() => {});
  return f;
};

async function selectOrg(page) {
  const btn = page.getByRole('button', { name: /^(Organization|Đơn vị)$/ }).first();
  if (!(await btn.count())) return;
  await btn.click();
  await page.waitForTimeout(400);
  await page.getByRole('option', { name: ORG, exact: true }).first().click();
  await page.waitForTimeout(400);
}

async function login(page) {
  await page.goto(`${BASE}/Account/Login`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(700);
  await selectOrg(page);
  await page.getByRole('textbox', { name: /User name or email|Tên đăng nhập|Email/i }).first().fill(USER);
  await page.getByRole('textbox', { name: /Password|Mật khẩu/i }).first().fill(PASS);
  await page.getByRole('button', { name: /^(Login|Đăng nhập)$/i }).first().click();
  await page.waitForLoadState('networkidle', { timeout: 25000 }).catch(() => {});
  await page.goto(`${BASE}/admin`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1800);
}

async function envGate(page) {
  return page.evaluate(() => {
    try {
      const raw = localStorage.getItem('oidc.user:https://digital-gov.ddns.net:DigitalGov_Client');
      const at = JSON.parse(raw).access_token;
      const p = JSON.parse(atob(at.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
      return { tenantid: p.tenantid, user: p.preferred_username, role: p.role, token: at };
    } catch (e) {
      return { err: String(e) };
    }
  });
}

async function apiGet(token, urlPath) {
  const res = await fetch(`${BASE}${urlPath}`, {
    headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
  });
  const text = await res.text();
  let body;
  try {
    body = JSON.parse(text);
  } catch {
    body = text.slice(0, 2000);
  }
  return { status: res.status, body };
}

async function readTitleOnForm(page) {
  return page.evaluate(() => {
    const labels = [...document.querySelectorAll('label, .ant-form-item-label')];
    const hit = labels.find((l) => /tiêu đề|title/i.test((l.textContent || '').replace(/\s+/g, ' ')));
    let inputVal = null;
    if (hit) {
      const item = hit.closest('.ant-form-item') || hit.parentElement;
      const ctrl = item?.querySelector('input:not([type=hidden]), textarea');
      inputVal = ctrl ? ctrl.value : null;
    }
    const h1 = document.querySelector('h1, h2, .ant-page-header-heading-title, [class*=PageHeader]');
    const breadcrumb = document.querySelector('.ant-breadcrumb')?.innerText || '';
    const emptyHints = [...document.querySelectorAll('*')]
      .filter((el) => el.children.length === 0)
      .map((el) => (el.textContent || '').trim())
      .filter((t) => t && /không có tiêu đề|chưa có tiêu đề|\(trống\)|untitled/i.test(t))
      .slice(0, 10);
    return {
      titleInput: inputVal,
      heading: h1?.textContent?.trim()?.slice(0, 200) || null,
      breadcrumb: breadcrumb.slice(0, 300),
      emptyHints,
      url: location.href,
    };
  });
}

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

try {
  await login(page);
  const gate = await envGate(page);
  const ok = gate.tenantid === TENANT && (gate.user || '').toLowerCase() === USER;
  log(ok ? 'ENV-GATE' : 'ENV-GATE-FAIL', JSON.stringify({ tenantid: gate.tenantid, user: gate.user, role: gate.role }));
  if (!ok) {
    await shot(page, 'ENV-FAIL');
    throw new Error('ENV gate fail');
  }

  // 1) API bản ghi nghi vấn
  const api = await apiGet(gate.token, `/api/directive/directives/${TARGET_ID}`);
  const d = api.body || {};
  out.api = {
    status: api.status,
    id: d.id,
    code: d.code,
    title: d.title,
    titleType: d.title === null ? 'null' : d.title === undefined ? 'undefined' : typeof d.title,
    titleLen: typeof d.title === 'string' ? d.title.length : null,
    titleIsBlank: typeof d.title === 'string' ? d.title.trim() === '' : d.title == null,
    lifecycleStatus: d.lifecycleStatus,
    kind: d.kind,
    wizardStep: d.wizardStep,
    contentPreview: typeof d.content === 'string' ? d.content.slice(0, 200) : d.content,
    creatorId: d.creatorId,
    audiences: Array.isArray(d.audiences) ? d.audiences.length : null,
    publicationInfo: d.publicationInfo,
  };
  log('API', JSON.stringify(out.api));

  // 2) Mở URL edit
  const respPromise = page.waitForResponse(
    (r) => r.url().includes(TARGET_ID) && r.request().method() === 'GET',
    { timeout: 20000 },
  ).catch(() => null);
  await page.goto(TARGET_URL, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2500);
  const resp = await respPromise;
  if (resp) {
    out.uiFetchStatus = resp.status();
    try {
      out.uiFetchBodyTitle = (await resp.json())?.title;
    } catch {}
  }
  const form = await readTitleOnForm(page);
  out.form = form;
  log('FORM', JSON.stringify(form));
  out.evidenceEdit = await shot(page, 'edit-no-title');

  // List row text for this id if visible
  await page.goto(`${BASE}/admin/directives/publications`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2000);
  const listHit = await page.evaluate((id) => {
    const rows = [...document.querySelectorAll('tr, [class*=row], .ant-list-item')];
    const t = document.body.innerText || '';
    return {
      pageHasId: t.includes(id),
      sampleRows: rows
        .map((r) => (r.innerText || '').replace(/\s+/g, ' ').trim())
        .filter((x) => x.length > 10 && x.length < 400)
        .slice(0, 8),
    };
  }, TARGET_ID);
  out.list = listHit;
  out.evidenceList = await shot(page, 'list-publications');

  // 3) Thử tái hiện: tạo chỉ đạo mới với title rỗng / bỏ trống
  await page.goto(`${BASE}/admin/directives/publications/create`, { waitUntil: 'domcontentloaded' }).catch(() => {});
  await page.waitForTimeout(1500);
  // fallback routes
  if (/login|account|404|not found/i.test(page.url()) || !(await page.locator('form, .ant-form').count())) {
    await page.goto(`${BASE}/admin/directives/create`, { waitUntil: 'domcontentloaded' }).catch(() => {});
    await page.waitForTimeout(1500);
  }
  // try menu path
  if (!(await page.locator('input, textarea').count())) {
    await page.goto(`${BASE}/admin`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1000);
    const pub = page.getByText(/Phát hành chỉ đạo|Chỉ đạo/i).first();
    if (await pub.count()) {
      await pub.click().catch(() => {});
      await page.waitForTimeout(1000);
    }
    const create = page.getByRole('button', { name: /Tạo|Thêm|Phát hành/i }).first();
    if (await create.count()) await create.click().catch(() => {});
    await page.waitForTimeout(1500);
  }
  out.createUrl = page.url();
  out.evidenceCreateStart = await shot(page, 'create-start');

  // Fill everything except title; try whitespace title
  const fillAttempts = [];
  for (const titleVal of ['', '   ', null]) {
    const attempt = { titleVal, ok: false };
    // reload create if needed
    if (!/directive/i.test(page.url())) break;

    // clear/set title
    const titleSet = await page.evaluate((v) => {
      const re = /tiêu đề|title/i;
      for (const lab of document.querySelectorAll('label, .ant-form-item-label')) {
        if (!re.test((lab.textContent || '').replace(/\s+/g, ' '))) continue;
        const item = lab.closest('.ant-form-item') || lab.parentElement;
        const ctrl = item?.querySelector('input:not([type=hidden]), textarea');
        if (!ctrl) continue;
        const proto = ctrl.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
        Object.getOwnPropertyDescriptor(proto, 'value')?.set?.call(ctrl, v == null ? '' : v);
        ctrl.dispatchEvent(new Event('input', { bubbles: true }));
        ctrl.dispatchEvent(new Event('change', { bubbles: true }));
        return { found: true, value: ctrl.value };
      }
      return { found: false };
    }, titleVal);
    attempt.titleSet = titleSet;

    // content required often
    await page.evaluate((content) => {
      const re = /nội dung|content|mô tả/i;
      for (const lab of document.querySelectorAll('label, .ant-form-item-label')) {
        if (!re.test((lab.textContent || '').replace(/\s+/g, ' '))) continue;
        const item = lab.closest('.ant-form-item') || lab.parentElement;
        const ctrl = item?.querySelector('textarea, [contenteditable=true], input:not([type=hidden])');
        if (!ctrl) continue;
        if (ctrl.getAttribute('contenteditable') === 'true') {
          ctrl.textContent = content;
          ctrl.dispatchEvent(new Event('input', { bubbles: true }));
          return;
        }
        const proto = ctrl.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
        Object.getOwnPropertyDescriptor(proto, 'value')?.set?.call(ctrl, content);
        ctrl.dispatchEvent(new Event('input', { bubbles: true }));
        ctrl.dispatchEvent(new Event('change', { bubbles: true }));
        return;
      }
    }, `${PREFIX} probe content ${STAMP}`);

    // intercept create/update
    const waitApi = page.waitForResponse(
      (r) => /\/api\/directive\/directives/i.test(r.url()) && ['POST', 'PUT', 'PATCH'].includes(r.request().method()),
      { timeout: 8000 },
    ).catch(() => null);

    const nextBtn = page.getByRole('button', { name: /Tiếp|Lưu|Tạo|Phát hành|Hoàn thành|Next|Save/i }).first();
    if (await nextBtn.count()) {
      await nextBtn.click().catch(() => {});
      await page.waitForTimeout(1200);
    }
    const apiResp = await waitApi;
    if (apiResp) {
      const req = apiResp.request();
      let reqBody;
      try {
        reqBody = JSON.parse(req.postData() || '{}');
      } catch {
        reqBody = req.postData();
      }
      let resBody;
      try {
        resBody = await apiResp.json();
      } catch {
        resBody = await apiResp.text();
      }
      attempt.api = {
        method: req.method(),
        status: apiResp.status(),
        url: apiResp.url(),
        reqTitle: reqBody?.title,
        resId: resBody?.id,
        resTitle: resBody?.title,
        resCode: resBody?.code,
        resError: resBody?.error || resBody?.error?.message || (typeof resBody === 'string' ? resBody.slice(0, 300) : null),
      };
      attempt.ok = apiResp.status() >= 200 && apiResp.status() < 300;
      if (attempt.ok && resBody?.id) {
        out.reproCreatedId = resBody.id;
        // verify GET
        const verify = await apiGet(gate.token, `/api/directive/directives/${resBody.id}`);
        attempt.verify = {
          status: verify.status,
          title: verify.body?.title,
          code: verify.body?.code,
          titleIsBlank:
            verify.body?.title == null ||
            (typeof verify.body?.title === 'string' && verify.body.title.trim() === ''),
        };
        // cleanup draft if created
        try {
          await fetch(`${BASE}/api/directive/directives/${resBody.id}`, {
            method: 'DELETE',
            headers: { Authorization: `Bearer ${gate.token}` },
          });
          attempt.cleaned = true;
        } catch {
          attempt.cleaned = false;
        }
      }
    } else {
      // validation UI?
      attempt.validation = await page.evaluate(() => {
        const errs = [...document.querySelectorAll('.ant-form-item-explain-error, .ant-form-item-has-error, [role=alert]')]
          .map((e) => (e.textContent || '').trim())
          .filter(Boolean)
          .slice(0, 10);
        return { errs, url: location.href };
      });
    }
    await shot(page, `repro-title-${titleVal === null ? 'null' : titleVal.trim() === '' ? 'empty' : 'ws'}`);
    fillAttempts.push(attempt);
    if (attempt.ok) break;
  }
  out.reproAttempts = fillAttempts;
  log('REPRO', JSON.stringify(fillAttempts, null, 2));
} catch (e) {
  out.error = String(e?.stack || e);
  log('ERROR', out.error);
  await shot(page, 'ERROR').catch(() => {});
} finally {
  fs.writeFileSync(path.join(reportDir, 'probe.json'), JSON.stringify(out, null, 2), 'utf8');
  const md = [
    '# Probe — chỉ đạo không tiêu đề',
    '',
    `- **URL:** ${BASE}`,
    `- **Tài khoản:** \`${USER}\` (alias xã)`,
    `- **Target:** \`${TARGET_ID}\``,
    `- **Stamp:** ${STAMP}`,
    '',
    '## API target',
    '```json',
    JSON.stringify(out.api || {}, null, 2),
    '```',
    '',
    '## Form edit',
    '```json',
    JSON.stringify(out.form || {}, null, 2),
    '```',
    '',
    '## Repro attempts',
    '```json',
    JSON.stringify(out.reproAttempts || [], null, 2),
    '```',
    out.error ? `\n## Error\n\n${out.error}\n` : '',
  ].join('\n');
  fs.writeFileSync(path.join(reportDir, 'PROBE-REPORT.md'), md, 'utf8');
  await browser.close();
  console.log('Wrote', path.join(reportDir, 'probe.json'));
}
