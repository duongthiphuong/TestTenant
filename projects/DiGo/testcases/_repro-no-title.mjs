/**
 * Repro: Lưu nháp chỉ đạo khi để trống Tiêu đề (content = QA body)
 */
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const RUN = '20260909-repro-no-title';
const evidenceDir = path.resolve(dir, '..', 'results', 'digo', RUN, 'evidence');
const reportDir = path.resolve(dir, '..', 'results', 'digo', RUN);
fs.mkdirSync(evidenceDir, { recursive: true });

const BASE = 'https://digital-gov.ddns.net';
const ORG = 'Thất Khê';
const TENANT = '3a237822-d031-ad4c-1fff-f80100b5de61';
const USER = 'nguyenvanhung';
const STAMP = new Date().toISOString().replace(/[-:TZ.]/g, '').slice(0, 14);
const PREFIX = 'QA-AUTOTEST-NOTITLE';

const PASS = (fs.readFileSync(path.resolve(dir, '..', 'account.md'), 'utf8').match(/Tất cả mật khẩu:\s*(\S+)/) || [])[1];
if (!PASS) throw new Error('Thiếu mật khẩu account.md');

const out = { stamp: STAMP, findings: [] };
const log = (k, m) => {
  console.log(`[${k}] ${m}`);
  out.findings.push({ k, m });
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

async function token(page) {
  return page.evaluate(() => {
    const raw = localStorage.getItem('oidc.user:https://digital-gov.ddns.net:DigitalGov_Client');
    const at = JSON.parse(raw).access_token;
    const p = JSON.parse(atob(at.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    return { tenantid: p.tenantid, user: p.preferred_username, token: at };
  });
}

async function fillByLabel(page, labelRe, value, multiline = false) {
  return page.evaluate(({ labelSrc, value, multiline }) => {
    const re = new RegExp(labelSrc, 'i');
    for (const lab of document.querySelectorAll('main label, main .ant-form-item-label')) {
      if (!re.test((lab.textContent || '').replace(/\s+/g, ' '))) continue;
      const item = lab.closest('.ant-form-item');
      const ctrl = item?.querySelector(multiline ? 'textarea' : 'input:not([type=hidden]):not([type=checkbox]):not([type=radio])');
      if (!ctrl) continue;
      const proto = multiline ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      Object.getOwnPropertyDescriptor(proto, 'value')?.set?.call(ctrl, value);
      ctrl.dispatchEvent(new Event('input', { bubbles: true }));
      ctrl.dispatchEvent(new Event('change', { bubbles: true }));
      return true;
    }
    return false;
  }, { labelSrc: labelRe.source, value, multiline });
}

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
page.on('dialog', (d) => d.accept().catch(() => {}));

try {
  await login(page);
  const gate = await token(page);
  if (gate.tenantid !== TENANT || (gate.user || '').toLowerCase() !== USER) throw new Error('ENV fail ' + JSON.stringify(gate));
  log('ENV-GATE', `${gate.user} / ${gate.tenantid}`);

  // Listen for create/update
  const apiHits = [];
  page.on('response', async (r) => {
    if (!/\/api\/directive\/directives/i.test(r.url())) return;
    if (!['POST', 'PUT', 'PATCH'].includes(r.request().method())) return;
    let reqBody, resBody;
    try {
      reqBody = JSON.parse(r.request().postData() || '{}');
    } catch {
      reqBody = r.request().postData();
    }
    try {
      resBody = await r.json();
    } catch {
      resBody = await r.text().catch(() => null);
    }
    apiHits.push({
      method: r.request().method(),
      status: r.status(),
      url: r.url(),
      reqTitle: reqBody?.title,
      reqContent: typeof reqBody?.content === 'string' ? reqBody.content.slice(0, 80) : reqBody?.content,
      resId: resBody?.id,
      resTitle: resBody?.title,
      resCode: resBody?.code,
      resLifecycle: resBody?.lifecycleStatus,
    });
  });

  await page.goto(`${BASE}/admin/directives/publications/create`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2000);
  out.createUrl = page.url();
  out.evidenceCreate = await shot(page, '01-create');

  // Chỉ điền Nội dung, để trống Tiêu đề — giống wave2 emptyTitle
  const filledBody = await fillByLabel(page, /Nội dung/i, 'QA body', true);
  const filledTitle = await fillByLabel(page, /Tiêu đề/i, '');
  log('FILL', JSON.stringify({ filledBody, filledTitle }));
  out.evidenceFilled = await shot(page, '02-filled-no-title');

  // Bấm đúng «Lưu nháp»
  const draftBtn = page.getByRole('button', { name: /Lưu nháp/i }).first();
  if (!(await draftBtn.count())) throw new Error('Không thấy nút Lưu nháp');
  await draftBtn.click();
  await page.waitForTimeout(2500);
  out.afterUrl = page.url();
  out.evidenceAfterDraft = await shot(page, '03-after-luu-nhap');
  out.apiHits = apiHits;
  log('AFTER-DRAFT', JSON.stringify({ url: out.afterUrl, apiHits }));

  // Parse id from URL
  const m = out.afterUrl.match(/directives\/([0-9a-f-]{36})/i);
  out.createdId = m?.[1] || apiHits.find((h) => h.resId)?.resId || null;

  if (out.createdId) {
    const res = await fetch(`${BASE}/api/directive/directives/${out.createdId}`, {
      headers: { Authorization: `Bearer ${gate.token}`, Accept: 'application/json' },
    });
    const body = await res.json();
    out.verify = {
      status: res.status,
      id: body.id,
      code: body.code,
      title: body.title,
      titleIsBlank: body.title == null || String(body.title).trim() === '',
      content: body.content,
      lifecycleStatus: body.lifecycleStatus,
      wizardStep: body.wizardStep,
    };
    log('VERIFY', JSON.stringify(out.verify));

    // Cleanup: thu hồi/xóa nếu được
    try {
      const del = await fetch(`${BASE}/api/directive/directives/${out.createdId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${gate.token}` },
      });
      out.cleanup = { status: del.status };
      log('CLEANUP', `DELETE ${del.status}`);
    } catch (e) {
      out.cleanup = { err: String(e) };
    }
  } else {
    // validation?
    out.validation = await page.evaluate(() =>
      [...document.querySelectorAll('.ant-form-item-explain-error, [role=alert]')]
        .map((e) => (e.textContent || '').trim())
        .filter(Boolean)
        .slice(0, 10),
    );
    log('NO-ID', JSON.stringify(out.validation));
  }

  // Also check original target still blank
  const orig = await fetch(`${BASE}/api/directive/directives/3a238caf-0065-d076-4b1d-b292c35a93ba`, {
    headers: { Authorization: `Bearer ${gate.token}`, Accept: 'application/json' },
  });
  const ob = await orig.json();
  out.originalStillBlank = {
    status: orig.status,
    title: ob.title,
    content: ob.content,
    lifecycleStatus: ob.lifecycleStatus,
  };
} catch (e) {
  out.error = String(e?.stack || e);
  log('ERROR', out.error);
  await shot(page, 'ERROR').catch(() => {});
} finally {
  fs.writeFileSync(path.join(reportDir, 'repro.json'), JSON.stringify(out, null, 2), 'utf8');
  const verdict = out.verify?.titleIsBlank
    ? 'TÁI HIỆN ĐƯỢC — Lưu nháp tạo bản ghi title rỗng'
    : out.createdId
      ? 'Tạo được nhưng title không rỗng'
      : 'Không tạo được (có thể bị chặn validation)';
  fs.writeFileSync(
    path.join(reportDir, 'REPRO-REPORT.md'),
    [
      '# Repro — chỉ đạo không tiêu đề',
      '',
      `- **URL:** ${BASE}`,
      `- **Tài khoản:** \`${USER}\` (Thất Khê)`,
      `- **Stamp:** ${STAMP}`,
      `- **Kết luận:** ${verdict}`,
      '',
      '## Cách làm',
      '1. Tạo mới Phát hành chỉ đạo',
      '2. Điền Nội dung `QA body`, **để trống Tiêu đề**',
      '3. Bấm **Lưu nháp**',
      '',
      '## Kết quả',
      '```json',
      JSON.stringify(
        {
          createdId: out.createdId,
          afterUrl: out.afterUrl,
          apiHits: out.apiHits,
          verify: out.verify,
          originalStillBlank: out.originalStillBlank,
          cleanup: out.cleanup,
        },
        null,
        2,
      ),
      '```',
      out.error ? `\n## Error\n${out.error}\n` : '',
    ].join('\n'),
    'utf8',
  );
  await browser.close();
  console.log('VERDICT:', verdict);
}
