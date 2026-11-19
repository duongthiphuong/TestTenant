/**
 * Diff-scan HKG trên https://imeeting.ddns.net — read-only.
 * hopkhonggiay.ddns.net/auth/login hiện 404 (đo 2026-11-18).
 * node --use-system-ca projects/HKG/probe-diff-imeeting-20261118.cjs
 */
const path = require('path');
const fs = require('fs');
const cp = require('child_process');
const { chromium } = require('playwright');

const BASE = 'https://imeeting.ddns.net';
const STAMP = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT = path.join(__dirname, 'results', `diff-scan-imeeting-${STAMP}`);
fs.mkdirSync(OUT, { recursive: true });

function loadAliasFrom(file, a) {
  const lines = fs.readFileSync(file, 'utf8').split('\n');
  const cellsOf = (l) => l.split('|').map((s) => s.trim().replace(/`/g, '')).filter(Boolean);
  const line = lines.find((l) => cellsOf(l)[0] === a);
  if (!line) return null;
  const c = cellsOf(line);
  return { user: c[1], pass: c[2], source: path.basename(path.dirname(file)) === 'HKG' ? 'account.md' : 'docs/account.md' };
}
function loadAlias(a) {
  // 2026-11-18: admin_A trong account.md gốc SAI mật khẩu trên SSO; docs/account.md còn đúng.
  if (a === 'admin_A') {
    return loadAliasFrom(path.join(__dirname, 'docs', 'account.md'), a)
      || loadAliasFrom(path.join(__dirname, 'account.md'), a)
      || (() => { throw new Error('Thiếu alias ' + a); })();
  }
  return loadAliasFrom(path.join(__dirname, 'account.md'), a)
    || loadAliasFrom(path.join(__dirname, 'docs', 'account.md'), a)
    || (() => { throw new Error('Thiếu alias ' + a); })();
}

const MODULES = [
  { id: 'home', name: 'Trang chủ', path: '/admin' },
  { id: 'meetings', name: 'Danh sách phiên họp', path: '/admin/meetings' },
  { id: 'scheduler', name: 'Lịch cá nhân', path: '/admin/meetings/scheduler' },
  { id: 'scheduler-org', name: 'Lịch đơn vị', path: '/admin/meetings/scheduler-organization' },
  { id: 'types', name: 'Loại phiên họp', path: '/admin/meetings/types' },
  { id: 'rooms', name: 'Phòng họp', path: '/admin/meetings/rooms' },
  { id: 'guests', name: 'Khách mời', path: '/admin/meetings/guests' },
  { id: 'votings', name: 'Biểu quyết (hub)', path: '/admin/votings' },
  { id: 'surveys', name: 'Phiếu / khảo sát', path: '/admin/votings/surveys' },
  { id: 'my-surveys', name: 'Phiếu của tôi', path: '/admin/votings/my' },
  { id: 'opinion', name: 'Phiếu lấy ý kiến (meetings)', path: '/admin/meetings/opinion-tickets' },
  { id: 'opinion-tpl', name: 'Mẫu phiếu (meetings)', path: '/admin/meetings/opinion-ticket-templates' },
  { id: 'library-root', name: 'Thư viện (root)', path: '/admin/document-library' },
  { id: 'library-mtg', name: 'Thư viện (meetings)', path: '/admin/meetings/document-library' },
  { id: 'cal-managers', name: 'QL lịch đơn vị', path: '/admin/organization-unit-calendar-managers' },
  { id: 'download-app', name: 'Tải ứng dụng', path: '/admin/download-app' },
];

const OLD_MARKERS = [
  'Thêm chủ đề', 'Chủ đề tài liệu', 'Hạn truy cập', 'Chuẩn bị tài liệu sau khi công bố',
  'Chuẩn bị tài liệu sau', 'Không công khai', 'Đồng bộ từ chủ đề', 'Công khai kết quả',
];
const NEW_MARKERS = [
  'Tài liệu chung', 'Thêm nhóm tài liệu', 'Tự động duyệt', 'Người duyệt tài liệu chung',
  'Đồng bộ từ phiên họp', 'Đồng bộ từ nội dung', 'Nhóm tài liệu',
];

async function login(page, alias) {
  const a = loadAlias(alias);
  await page.goto(BASE + '/auth/login', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1500);
  // Có thể đã redirect sang hopkhonggiay Account/Login
  const user = page.locator('input[name="LoginInput.UserNameOrEmailAddress"]');
  await user.waitFor({ state: 'visible', timeout: 45000 });
  // Tenant switch nếu còn
  const switchTenant = page.locator('#AbpTenantSwitchLink');
  if (await switchTenant.count()) {
    await switchTenant.click();
    await page.locator('#Input_Name').fill('imeeting');
    await page.locator('.modal').filter({ has: page.locator('#Input_Name') }).getByRole('button', { name: 'Lưu' }).click();
    await page.waitForTimeout(1000);
  }
  const tenantSelect = page.locator('select#SelectedTenant');
  if (await tenantSelect.count()) await tenantSelect.selectOption({ label: 'Họp thông minh' }).catch(() => null);
  // ABP: input readonly tới khi focus (onfocus removeAttribute)
  await user.click({ force: true });
  await page.waitForTimeout(200);
  await user.evaluate((el) => el.removeAttribute('readonly'));
  await user.fill(a.user);
  const pass = page.locator('input[type=password]');
  await pass.click({ force: true });
  await pass.evaluate((el) => el.removeAttribute('readonly'));
  await pass.fill(a.pass);
  await page.locator('button[type=submit]').click();
  await page.waitForURL((u) => u.origin === BASE && /^\/admin(?:\/|$)/.test(u.pathname), { timeout: 60000 });
  await page.waitForTimeout(1500);
}

async function api(page, method, url, body) {
  return page.evaluate(async ({ method, url, body, expected }) => {
    let authorization = null;
    for (const storage of [localStorage, sessionStorage]) {
      for (const key of Object.keys(storage)) {
        if (!key.startsWith('oidc.user:')) continue;
        try {
          const value = JSON.parse(storage.getItem(key));
          if (value.access_token) authorization = 'Bearer ' + value.access_token;
        } catch {}
      }
    }
    if (!authorization) return { status: 0, json: null, text: 'NO_TOKEN' };
    const endpoint = new URL(url, expected);
    const r = await fetch(endpoint.href, {
      method,
      headers: { Authorization: authorization, 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
    });
    const text = await r.text();
    let json = null;
    try { json = JSON.parse(text); } catch {}
    return { status: r.status, json, text: json ? null : text.slice(0, 300) };
  }, { method, url, body, expected: BASE });
}

async function extractPage(page) {
  return page.evaluate(() => {
    const visible = (el) => !!(el && (el.offsetParent !== null || el.getClientRects().length));
    const text = (document.body && document.body.innerText || '').replace(/\s+/g, ' ').trim();
    const menu = [...document.querySelectorAll('.ant-menu-item, .ant-menu-submenu-title, aside a, .ant-layout-sider a, nav a')]
      .filter(visible).map((e) => (e.innerText || '').replace(/\s+/g, ' ').trim()).filter(Boolean);
    const buttons = [...document.querySelectorAll('button, a.ant-btn, .ant-btn')]
      .filter(visible).map((e) => e.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean);
    const headers = [...document.querySelectorAll('thead th, .ant-table-thead th')]
      .filter(visible).map((e) => e.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean);
    const filters = [...document.querySelectorAll('input[placeholder], .ant-select-selection-item, .ant-select-selector')]
      .filter(visible).map((e) => (e.getAttribute('placeholder') || e.innerText || '').replace(/\s+/g, ' ').trim()).filter(Boolean).slice(0, 40);
    const tabs = [...document.querySelectorAll('.ant-tabs-tab')].filter(visible).map((e) => e.innerText.replace(/\s+/g, ' ').trim());
    const titleEl = document.querySelector('h1,h2,.ant-page-header-heading-title,.ant-pro-page-container-title');
    return {
      url: location.href,
      title: ((titleEl && titleEl.innerText) || document.title || '').replace(/\s+/g, ' ').trim().slice(0, 120),
      notFound: /not found|không tìm thấy|404/i.test(text.slice(0, 400)),
      menu: [...new Set(menu)].slice(0, 100),
      buttons: [...new Set(buttons)].slice(0, 60),
      headers: [...new Set(headers)].slice(0, 40),
      filters: [...new Set(filters)].slice(0, 40),
      tabs,
      bodySample: text.slice(0, 2200),
    };
  });
}

function hits(text, list) {
  const t = text || '';
  return list.filter((m) => t.includes(m));
}

async function openAddModal(page) {
  const btn = page.locator('button').filter({ hasText: /^\s*Thêm mới\s*$/ }).first();
  if (!(await btn.count()) || !(await btn.isVisible().catch(() => false))) return null;
  await btn.click();
  await page.waitForTimeout(2800);
  return page.evaluate(() => {
    const m = [...document.querySelectorAll('.ant-modal-container, .ant-drawer-content')]
      .filter((e) => e.offsetParent !== null).pop();
    if (!m) return null;
    const labels = [...m.querySelectorAll('label, .ant-form-item-label, .ant-collapse-header, .ant-tabs-tab')]
      .map((e) => e.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean);
    const switches = [...m.querySelectorAll('.ant-switch')].map((s) => ({
      on: s.classList.contains('ant-switch-checked'),
      near: (s.closest('.ant-form-item') || s.parentElement || s).innerText.replace(/\s+/g, ' ').trim().slice(0, 100),
    }));
    const buttons = [...m.querySelectorAll('button')].map((b) => b.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean);
    return {
      title: (m.querySelector('.ant-modal-title, .ant-drawer-title') || {}).innerText || '',
      labels: [...new Set(labels)].slice(0, 100),
      switches,
      buttons: [...new Set(buttons)].slice(0, 40),
      text: m.innerText.replace(/\s+/g, ' ').trim().slice(0, 5000),
    };
  });
}

async function closeOverlay(page) {
  await page.keyboard.press('Escape').catch(() => null);
  await page.waitForTimeout(300);
  await page.keyboard.press('Escape').catch(() => null);
  await page.waitForTimeout(300);
  const close = page.locator('.ant-modal-close, .ant-drawer-close').first();
  if (await close.count()) await close.click({ force: true }).catch(() => null);
  await page.waitForTimeout(400);
}

async function main() {
  const browser = await chromium.launch({ headless: true, channel: 'msedge' }).catch(() => chromium.launch({ headless: true }));
  const ctx = await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const report = {
    fingerprint: {
      expectedUrl: BASE,
      started: new Date().toISOString(),
      account: 'admin_A',
      mode: 'read-only-diff-scan',
      repoCommit: cp.execFileSync('git', ['rev-parse', '--short', 'HEAD'], { encoding: 'utf8' }).trim(),
      baselineNote: 'Đối chiếu tài liệu QA đã kiểm trước cập nhật: README §4.2 (chủ đề) + D-78 (nhóm) + route D-36 + ENV-GATE 30/10 trên hopkhonggiay',
    },
    modules: [],
    forms: {},
    documents: null,
    menu: [],
    findings: [],
    errors: [],
  };

  try {
    await login(page, 'admin_A');
  } catch (e) {
    report.errors.push('LOGIN_FAILED ' + e.message);
    await page.screenshot({ path: path.join(OUT, 'login-fail.png'), fullPage: true }).catch(() => null);
    fs.writeFileSync(path.join(OUT, 'DIFF-REPORT.json'), JSON.stringify(report, null, 2));
    console.error('LOGIN_FAILED', e.message);
    process.exit(2);
  }

  report.fingerprint.actualUrl = page.url();
  report.fingerprint.bundle = await page.evaluate(() => [...document.scripts].map((x) => x.src).find((x) => /assets\/app-/.test(x)) || null);
  const conf = await api(page, 'GET', '/api/abp/application-configuration');
  report.fingerprint.tenant = conf.json?.currentTenant?.name || null;
  report.fingerprint.user = conf.json?.currentUser?.userName || null;
  report.fingerprint.confStatus = conf.status;
  report.fingerprint.credSource = loadAlias('admin_A').source;
  report.fingerprint.noteCred = 'admin_A lấy từ docs/account.md vì account.md gốc SSO báo sai mật khẩu (đo 2026-11-18)';

  const home = await extractPage(page);
  report.menu = home.menu;
  await page.screenshot({ path: path.join(OUT, '00-home.png'), fullPage: true }).catch(() => null);

  for (const mod of MODULES) {
    const row = { ...mod, ok: false, oldMarkers: [], newMarkers: [], page: null, error: null };
    try {
      const res = await page.goto(BASE + mod.path, { waitUntil: 'domcontentloaded', timeout: 45000 });
      await page.waitForTimeout(2200);
      row.http = res ? res.status() : null;
      row.finalUrl = page.url();
      if (/Account\/Login|auth\/login/i.test(row.finalUrl) && !/\/admin/.test(row.finalUrl)) throw new Error('redirect login');
      row.page = await extractPage(page);
      const blob = JSON.stringify(row.page);
      row.oldMarkers = hits(blob, OLD_MARKERS);
      row.newMarkers = hits(blob, NEW_MARKERS);
      row.ok = true;
      await page.screenshot({ path: path.join(OUT, `mod-${mod.id}.png`), fullPage: true }).catch(() => null);

      if (['types', 'rooms', 'guests', 'meetings', 'surveys', 'opinion', 'opinion-tpl'].includes(mod.id) && !row.page.notFound) {
        const form = await openAddModal(page);
        if (form) {
          report.forms[mod.id] = {
            opened: true,
            ...form,
            oldMarkers: hits(form.text + ' ' + form.labels.join(' '), OLD_MARKERS),
            newMarkers: hits(form.text + ' ' + form.labels.join(' '), NEW_MARKERS),
          };
          await page.screenshot({ path: path.join(OUT, `form-${mod.id}.png`), fullPage: true }).catch(() => null);
          await closeOverlay(page);
        } else {
          report.forms[mod.id] = { opened: false };
        }
      }
    } catch (e) {
      row.error = e.message;
      report.errors.push(mod.id + ': ' + e.message);
    }
    report.modules.push(row);
  }

  // Probe tài liệu trên phiên có sẵn — không lưu
  try {
    const list = await api(page, 'GET', "/odata/Meetings?$orderby=CreationTime desc&$top=40&$select=Id,Title,Status");
    const items = (list.json && list.json.value) || [];
    const pick = items.find((m) => /QA-AUTOTEST-FIX|KEEP|SEED|READY/.test(m.Title || m.title || ''))
      || items.find((m) => (m.Status === 4 || m.status === 4))
      || items[0];
    report.documents = { listStatus: list.status, count: items.length, picked: pick ? { id: pick.Id || pick.id, title: pick.Title || pick.title, status: pick.Status ?? pick.status } : null };

    if (pick) {
      const id = pick.Id || pick.id;
      const title = (pick.Title || pick.title || '').slice(0, 48);
      await page.goto(BASE + '/admin/meetings', { waitUntil: 'networkidle', timeout: 60000 });
      await page.waitForTimeout(1200);
      const search = page.locator('input[placeholder*="Tìm"], input[placeholder*="tiêu"], .ant-pro-table-search input, input.ant-input').first();
      if (await search.count()) {
        await search.fill(title);
        await page.keyboard.press('Enter');
        await page.waitForTimeout(2000);
      }
      // Mở menu hành động dòng đầu
      const firstRow = page.locator('.ant-table-row').first();
      if (await firstRow.count()) {
        await firstRow.click({ button: 'right' }).catch(() => null);
        const more = firstRow.locator('button, .ant-dropdown-trigger, .anticon-more, .anticon-ellipsis').last();
        if (await more.count()) await more.click().catch(() => null);
        await page.waitForTimeout(600);
        const edit = page.locator('.ant-dropdown:visible .ant-dropdown-menu-item, .ant-dropdown:visible li, .ant-popover:visible button, a').filter({ hasText: /Sửa|Chỉnh sửa|Cập nhật|Xem/ }).first();
        if (await edit.count()) await edit.click().catch(() => null);
        else {
          // thử double-click row
          await firstRow.dblclick().catch(() => null);
        }
      }
      await page.waitForTimeout(2800);

      // Nếu chưa có modal, thử deep API config page patterns
      let hasModal = await page.locator('.ant-modal-container:visible, .ant-drawer-content:visible').count();
      if (!hasModal) {
        // Một số build mở trang cấu hình riêng
        await page.goto(BASE + `/admin/meetings?meetingId=${id}`, { waitUntil: 'domcontentloaded' }).catch(() => null);
        await page.waitForTimeout(2000);
      }

      const tabDoc = page.locator('.ant-tabs-tab, [role=tab]').filter({ hasText: /Tài liệu/ }).first();
      if (await tabDoc.count()) {
        await tabDoc.click();
        await page.waitForTimeout(2000);
      }

      // Mở collapse nâng cao / cấu hình nếu có
      const advanced = page.locator('.ant-collapse-header, button, a').filter({ hasText: /Nâng cao|Cấu hình|Tài liệu phiên/ }).first();
      if (await advanced.count()) await advanced.click().catch(() => null);
      await page.waitForTimeout(1000);

      const modalText = await page.evaluate(() => {
        const parts = [...document.querySelectorAll('.ant-modal-container, .ant-drawer-content, main, .ant-layout-content')]
          .filter((e) => e.offsetParent !== null)
          .map((e) => e.innerText.replace(/\s+/g, ' ').trim());
        return parts.join(' || ').slice(0, 7000);
      });
      report.documents.ui = {
        url: page.url(),
        oldMarkers: hits(modalText, OLD_MARKERS),
        newMarkers: hits(modalText, NEW_MARKERS),
        hasThemChuDe: /Thêm chủ đề/.test(modalText),
        hasChuDe: /Chủ đề/.test(modalText),
        hasTaiLieuChung: /Tài liệu chung/.test(modalText),
        hasThemNhom: /Thêm nhóm tài liệu/.test(modalText),
        hasTuDongDuyet: /Tự động duyệt/.test(modalText),
        hasHanTruyCap: /Hạn truy cập/.test(modalText),
        hasChuanBiSauCongBo: /Chuẩn bị tài liệu sau/.test(modalText),
        hasDongBoTuChuDe: /Đồng bộ từ chủ đề/.test(modalText),
        sample: modalText.slice(0, 2500),
      };
      await page.screenshot({ path: path.join(OUT, 'docs-meeting.png'), fullPage: true }).catch(() => null);
      await closeOverlay(page);

      // API: lấy cấu hình tài liệu nếu có endpoint
      const cfg = await api(page, 'GET', `/api/meetings/${id}/meeting-config`).catch(() => null);
      const cfg2 = await api(page, 'GET', `/api/app/meeting/${id}`).catch(() => null);
      report.documents.apiHints = {
        meetingConfig: cfg && { status: cfg.status, keys: cfg.json && Object.keys(cfg.json).slice(0, 40) },
        meetingApp: cfg2 && { status: cfg2.status, keys: cfg2.json && Object.keys(cfg2.json).slice(0, 40) },
      };
    }
  } catch (e) {
    report.errors.push('documents: ' + e.message);
  }

  // Findings
  const live = report.modules.filter((m) => m.ok && m.page && !m.page.notFound);
  const gone = report.modules.filter((m) => m.ok && m.page && m.page.notFound);
  const fail = report.modules.filter((m) => !m.ok);
  report.findings.push({ type: 'OBS', area: 'ENV', note: `Modules OK visible=${live.length}; notFound=${gone.map((g) => g.id).join(',') || '0'}; fail=${fail.map((f) => f.id).join(',') || '0'}` });
  report.findings.push({ type: 'CHANGE', area: 'ENV/URL', note: 'hopkhonggiay.ddns.net/auth/login → 404; app chạy qua imeeting.ddns.net (OIDC auth vẫn host hopkhonggiay Account/Login). testproject.yml/w3-lib còn trỏ hopkhonggiay.' });

  const doc = report.documents && report.documents.ui;
  if (doc) {
    if (doc.hasTaiLieuChung || doc.hasThemNhom || doc.hasTuDongDuyet) {
      report.findings.push({ type: 'CHANGE', area: 'Tài liệu phiên', note: 'UI hiện nhóm tài liệu / Tài liệu chung / Tự động duyệt — khớp hướng D-78' });
    }
    if (doc.hasThemChuDe || doc.hasDongBoTuChuDe || doc.hasHanTruyCap || doc.hasChuanBiSauCongBo) {
      report.findings.push({ type: 'UNKNOWN', area: 'Tài liệu phiên', note: 'Vẫn còn marker cũ trên UI: ' + JSON.stringify({ themChuDe: doc.hasThemChuDe, dongBoChuDe: doc.hasDongBoTuChuDe, han: doc.hasHanTruyCap, chuanBiSau: doc.hasChuanBiSauCongBo }) });
    }
    if (doc.hasChuDe && !doc.hasThemChuDe) {
      report.findings.push({ type: 'UNKNOWN', area: 'Tài liệu phiên', note: 'Có chữ «Chủ đề» nhưng không có «Thêm chủ đề» — có thể nhãn sót hoặc ngữ cảnh khác' });
    }
  } else {
    report.findings.push({ type: 'UNKNOWN', area: 'Tài liệu phiên', note: 'Chưa mở được UI tài liệu phiên để đối chiếu' });
  }

  if (report.forms.meetings && report.forms.meetings.opened) {
    const f = report.forms.meetings;
    report.findings.push({
      type: 'OBS',
      area: 'Form thêm phiên',
      note: `labels=${(f.labels || []).slice(0, 25).join(' | ')}`,
      switches: f.switches,
      oldMarkers: f.oldMarkers,
      newMarkers: f.newMarkers,
    });
  }

  report.fingerprint.ended = new Date().toISOString();
  fs.writeFileSync(path.join(OUT, 'DIFF-REPORT.json'), JSON.stringify(report, null, 2));

  const md = [
    `# DIFF-SCAN HKG imeeting ${STAMP}`,
    '',
    `- URL thực tế: ${report.fingerprint.actualUrl}`,
    `- Tenant: ${report.fingerprint.tenant}`,
    `- Alias: admin_A`,
    `- Bundle: ${report.fingerprint.bundle}`,
    `- Mode: read-only`,
    `- Evidence: \`${OUT.replace(/\\/g, '/')}\``,
    '',
    '## Menu',
    ...(report.menu.length ? report.menu.map((m) => '- ' + m) : ['- (trống)']),
    '',
    '## Module',
    '| ID | Tên | OK | HTTP | notFound | oldMarkers | newMarkers | Lỗi |',
    '|---|---|---|---|---|---|---|---|',
    ...report.modules.map((m) => `| ${m.id} | ${m.name} | ${m.ok} | ${m.http} | ${m.page && m.page.notFound} | ${(m.oldMarkers || []).join('; ')} | ${(m.newMarkers || []).join('; ')} | ${m.error || ''} |`),
    '',
    '## Forms (Thêm mới, không lưu)',
    '```json',
    JSON.stringify(Object.fromEntries(Object.entries(report.forms).map(([k, v]) => [k, {
      opened: v.opened,
      title: v.title,
      labels: v.labels,
      switches: v.switches,
      oldMarkers: v.oldMarkers,
      newMarkers: v.newMarkers,
    }])), null, 2),
    '```',
    '',
    '## Documents',
    '```json',
    JSON.stringify(report.documents, null, 2),
    '```',
    '',
    '## Findings',
    ...report.findings.map((f, i) => `${i + 1}. **[${f.type}]** ${f.area}: ${f.note}`),
    '',
    '## Errors',
    ...(report.errors.length ? report.errors.map((e) => '- ' + e) : ['- (không)']),
  ].join('\n');
  fs.writeFileSync(path.join(OUT, 'DIFF-REPORT.md'), md);
  console.log(OUT);
  console.log(JSON.stringify({
    tenant: report.fingerprint.tenant,
    modules: report.modules.map((m) => ({ id: m.id, ok: m.ok, nf: m.page && m.page.notFound, err: m.error })),
    forms: Object.keys(report.forms),
    docs: report.documents && report.documents.ui,
    findings: report.findings.length,
    errors: report.errors,
  }, null, 2));
  await browser.close();
}

main().catch((e) => { console.error(e); process.exit(1); });
