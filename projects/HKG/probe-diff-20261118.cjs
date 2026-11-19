/**
 * Rà soát diff HKG — read-only (không Lưu/Xóa/Tạo bản ghi).
 * So với baseline tài liệu QA trước cập nhật nhóm tài liệu (README §4.2 cũ + D-78).
 * node --use-system-ca projects/HKG/probe-diff-20261118.cjs
 */
const path = require('path');
const fs = require('fs');
const L = require('./w3-lib');

const STAMP = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT = path.join(__dirname, 'results', `diff-scan-${STAMP}`);
fs.mkdirSync(OUT, { recursive: true });

const MODULES = [
  { id: 'home', name: 'Trang chủ /admin', path: '/admin' },
  { id: 'meetings', name: 'Danh sách phiên họp', path: '/admin/meetings' },
  { id: 'scheduler', name: 'Lịch họp', path: '/admin/meetings/scheduler' },
  { id: 'types', name: 'Loại phiên họp', path: '/admin/meetings/types' },
  { id: 'rooms', name: 'Phòng họp', path: '/admin/meetings/rooms' },
  { id: 'guests', name: 'Khách mời', path: '/admin/meetings/guests' },
  { id: 'opinion', name: 'Phiếu lấy ý kiến', path: '/admin/meetings/opinion-tickets' },
  { id: 'opinion-tpl', name: 'Mẫu phiếu', path: '/admin/meetings/opinion-ticket-templates' },
  { id: 'library', name: 'Thư viện tài liệu', path: '/admin/meetings/document-library' },
];

const OLD_MARKERS = [
  'Thêm chủ đề', 'Chủ đề', 'Hạn truy cập', 'Chuẩn bị tài liệu sau khi công bố',
  'Chuẩn bị tài liệu sau', 'Công khai', 'Không công khai', 'Đồng bộ từ chủ đề',
];
const NEW_MARKERS = [
  'Tài liệu chung', 'Thêm nhóm tài liệu', 'Tự động duyệt', 'Người duyệt tài liệu chung',
  'Đồng bộ từ phiên họp', 'Đồng bộ từ nội dung', 'Nhóm tài liệu',
];

async function extractPage(page) {
  return page.evaluate(() => {
    const visible = (el) => !!(el && (el.offsetParent !== null || el.getClientRects().length));
    const text = (document.body && document.body.innerText || '').replace(/\s+/g, ' ').trim();
    const menu = [...document.querySelectorAll('.ant-menu-item, .ant-menu-submenu-title, [class*=menu] a, aside a, .ant-layout-sider a')]
      .filter(visible).map((e) => (e.innerText || e.getAttribute('href') || '').replace(/\s+/g, ' ').trim()).filter(Boolean);
    const buttons = [...document.querySelectorAll('button, a.ant-btn, .ant-btn')]
      .filter(visible).map((e) => e.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean);
    const headers = [...document.querySelectorAll('thead th, .ant-table-thead th')]
      .filter(visible).map((e) => e.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean);
    const filters = [...document.querySelectorAll('.ant-input, .ant-select-selection-item, .ant-select-selector, input[placeholder], .ant-picker')]
      .filter(visible).map((e) => (e.getAttribute('placeholder') || e.innerText || e.value || '').replace(/\s+/g, ' ').trim()).filter(Boolean).slice(0, 40);
    const tabs = [...document.querySelectorAll('.ant-tabs-tab')]
      .filter(visible).map((e) => e.innerText.replace(/\s+/g, ' ').trim());
    const title = (document.querySelector('h1,h2,.ant-page-header-heading-title,.ant-pro-page-container-title') || {}).innerText || document.title;
    return {
      url: location.href,
      title: (title || '').replace(/\s+/g, ' ').trim().slice(0, 120),
      menu: [...new Set(menu)].slice(0, 80),
      buttons: [...new Set(buttons)].slice(0, 60),
      headers: [...new Set(headers)].slice(0, 40),
      filters: [...new Set(filters)].slice(0, 40),
      tabs,
      bodySample: text.slice(0, 2500),
    };
  });
}

function markerHits(text, list) {
  const t = text || '';
  return list.filter((m) => t.includes(m));
}

async function openAddModal(page) {
  const btn = page.locator('button').filter({ hasText: /^\s*Thêm mới\s*$/ }).first();
  if (!(await btn.count()) || !(await btn.isVisible().catch(() => false))) return null;
  await btn.click();
  await page.waitForTimeout(2500);
  return page.evaluate(() => {
    const m = [...document.querySelectorAll('.ant-modal-container, .ant-drawer-content')]
      .filter((e) => e.offsetParent !== null).pop();
    if (!m) return null;
    const labels = [...m.querySelectorAll('label, .ant-form-item-label, .ant-collapse-header, .ant-tabs-tab')]
      .map((e) => e.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean);
    const switches = [...m.querySelectorAll('.ant-switch')].map((s) => ({
      on: s.classList.contains('ant-switch-checked'),
      near: (s.closest('.ant-form-item') || s.parentElement || s).innerText.replace(/\s+/g, ' ').trim().slice(0, 80),
    }));
    const buttons = [...m.querySelectorAll('button')].map((b) => b.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean);
    return {
      title: (m.querySelector('.ant-modal-title, .ant-drawer-title') || {}).innerText || '',
      labels: [...new Set(labels)].slice(0, 80),
      switches,
      buttons: [...new Set(buttons)].slice(0, 40),
      text: m.innerText.replace(/\s+/g, ' ').trim().slice(0, 4000),
    };
  });
}

async function closeOverlay(page) {
  await page.keyboard.press('Escape').catch(() => null);
  await page.waitForTimeout(400);
  await page.keyboard.press('Escape').catch(() => null);
  await page.waitForTimeout(400);
  const close = page.locator('.ant-modal-close, .ant-drawer-close, button:has-text("Đóng"), button:has-text("Hủy")').first();
  if (await close.count()) await close.click({ force: true }).catch(() => null);
  await page.waitForTimeout(500);
}

async function main() {
  const browser = await L.chromium.launch({ headless: true, channel: 'msedge' }).catch(() => L.chromium.launch({ headless: true }));
  const report = {
    fingerprint: {
      expectedUrl: L.BASE,
      started: new Date().toISOString(),
      account: 'admin_A',
      mode: 'read-only-diff-scan',
      repoCommit: require('child_process').execFileSync('git', ['rev-parse', '--short', 'HEAD'], { encoding: 'utf8' }).trim(),
      baseline: 'README §4.2 cũ (chủ đề) + D-78 (nhóm tài liệu) + Module Họp Không Giấy.xlsx phạm vi 9 module',
    },
    modules: [],
    forms: {},
    documents: null,
    menu: [],
    findings: [],
    errors: [],
  };

  let s;
  try {
    s = await L.login(browser, 'admin_A');
  } catch (e) {
    report.errors.push('LOGIN_FAILED ' + e.message);
    fs.writeFileSync(path.join(OUT, 'DIFF-REPORT.json'), JSON.stringify(report, null, 2));
    console.error('LOGIN_FAILED', e.message);
    process.exit(2);
  }
  const { page, api } = s;
  report.fingerprint.actualUrl = page.url();
  report.fingerprint.bundle = await page.evaluate(() => [...document.scripts].map((x) => x.src).find((x) => /assets\/app-/.test(x)) || null);
  const conf = await api('GET', '/api/abp/application-configuration');
  report.fingerprint.tenant = conf.json?.currentTenant?.name || null;
  report.fingerprint.user = conf.json?.currentUser?.userName || null;
  report.fingerprint.endedLogin = new Date().toISOString();

  // Menu tổng
  await page.goto(L.BASE + '/admin', { waitUntil: 'networkidle', timeout: 60000 }).catch(() => null);
  await page.waitForTimeout(1500);
  const home = await extractPage(page);
  report.menu = home.menu;
  await page.screenshot({ path: path.join(OUT, '00-home.png'), fullPage: true }).catch(() => null);

  for (const mod of MODULES) {
    const row = { ...mod, ok: false, oldMarkers: [], newMarkers: [], page: null, error: null };
    try {
      const res = await page.goto(L.BASE + mod.path, { waitUntil: 'domcontentloaded', timeout: 45000 });
      await page.waitForTimeout(2200);
      row.http = res ? res.status() : null;
      row.finalUrl = page.url();
      if (/auth\/login/.test(row.finalUrl)) throw new Error('redirect login');
      row.page = await extractPage(page);
      const blob = JSON.stringify(row.page);
      row.oldMarkers = markerHits(blob, OLD_MARKERS);
      row.newMarkers = markerHits(blob, NEW_MARKERS);
      row.ok = true;
      await page.screenshot({ path: path.join(OUT, `mod-${mod.id}.png`), fullPage: true }).catch(() => null);

      // Mở form Thêm mới (không lưu) trên các màn CRUD
      if (['types', 'rooms', 'guests', 'meetings', 'opinion', 'opinion-tpl'].includes(mod.id)) {
        const form = await openAddModal(page);
        if (form) {
          report.forms[mod.id] = {
            ...form,
            oldMarkers: markerHits(form.text + form.labels.join(' '), OLD_MARKERS),
            newMarkers: markerHits(form.text + form.labels.join(' '), NEW_MARKERS),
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

  // Tài liệu phiên: mở form Sửa phiên có sẵn (ưu tiên fixture KEEP/FIX), tab Tài liệu — không lưu
  try {
    const q = "/odata/Meetings?$orderby=CreationTime desc&$top=30&$select=Id,Title,Status";
    const list = await api('GET', q);
    const items = (list.json && list.json.value) || [];
    const pick = items.find((m) => /QA-AUTOTEST-FIX|KEEP|SEED|READY/.test(m.Title || m.title || ''))
      || items.find((m) => (m.Status === 4 || m.status === 4))
      || items[0];
    report.documents = { listStatus: list.status, count: items.length, picked: pick ? { id: pick.Id || pick.id, title: pick.Title || pick.title, status: pick.Status ?? pick.status } : null };
    if (pick) {
      const id = pick.Id || pick.id;
      await page.goto(L.BASE + '/admin/meetings', { waitUntil: 'networkidle', timeout: 60000 });
      await page.waitForTimeout(1500);
      // Tìm theo tiêu đề ngắn
      const title = (pick.Title || pick.title || '').slice(0, 40);
      const search = page.locator('input[placeholder*="Tìm"], input[placeholder*="tiêu đề"], .ant-input').first();
      if (await search.count()) {
        await search.fill(title);
        await page.keyboard.press('Enter');
        await page.waitForTimeout(2000);
      }
      // Click sửa trên dòng đầu hoặc đi deep link scheduler
      await page.goto(L.BASE + `/admin/meetings/scheduler?meetingId=${id}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
      await page.waitForTimeout(2500);
      // Thử mở modal sửa từ danh sách
      await page.goto(L.BASE + '/admin/meetings', { waitUntil: 'networkidle' });
      await page.waitForTimeout(1500);
      if (await search.count()) {
        await search.fill(title);
        await page.keyboard.press('Enter');
        await page.waitForTimeout(2000);
      }
      const editBtn = page.locator('button, a, span').filter({ hasText: /Sửa|Chỉnh sửa|Cập nhật/ }).first();
      const rowAction = page.locator('.ant-table-row').first().locator('button, .anticon, a');
      if (await editBtn.count()) await editBtn.click().catch(() => null);
      else if (await rowAction.count()) {
        // mở menu hành động
        const more = page.locator('.ant-table-row').first().locator('[aria-label="more"], .anticon-more, button').last();
        await more.click().catch(() => null);
        await page.waitForTimeout(500);
        await page.locator('.ant-dropdown-menu-item, .ant-dropdown a, li').filter({ hasText: /Sửa|Chỉnh sửa|Cập nhật/ }).first().click().catch(() => null);
      }
      await page.waitForTimeout(3000);

      // Click tab tài liệu nếu có
      const tabDoc = page.locator('.ant-tabs-tab, [role=tab]').filter({ hasText: /Tài liệu/ }).first();
      if (await tabDoc.count()) {
        await tabDoc.click();
        await page.waitForTimeout(2000);
      }
      const modalText = await page.evaluate(() => {
        const m = [...document.querySelectorAll('.ant-modal-container, .ant-drawer-content, main, .ant-layout-content')]
          .filter((e) => e.offsetParent !== null).map((e) => e.innerText.replace(/\s+/g, ' ').trim()).join(' | ');
        return m.slice(0, 6000);
      });
      report.documents.ui = {
        url: page.url(),
        oldMarkers: markerHits(modalText, OLD_MARKERS),
        newMarkers: markerHits(modalText, NEW_MARKERS),
        hasThemChuDe: /Thêm chủ đề/.test(modalText),
        hasTaiLieuChung: /Tài liệu chung/.test(modalText),
        hasThemNhom: /Thêm nhóm tài liệu/.test(modalText),
        hasTuDongDuyet: /Tự động duyệt/.test(modalText),
        hasHanTruyCap: /Hạn truy cập/.test(modalText),
        hasChuanBiSauCongBo: /Chuẩn bị tài liệu sau/.test(modalText),
        sample: modalText.slice(0, 2000),
      };
      await page.screenshot({ path: path.join(OUT, 'docs-meeting.png'), fullPage: true }).catch(() => null);
      await closeOverlay(page);
    }
  } catch (e) {
    report.errors.push('documents: ' + e.message);
  }

  // Tổng hợp findings sơ bộ (đối chiếu baseline tài liệu, không tự kết luận bug nghiệp vụ)
  const doc = report.documents && report.documents.ui;
  if (doc) {
    if (doc.hasTaiLieuChung || doc.hasThemNhom) {
      report.findings.push({ type: 'CHANGE', area: 'Tài liệu phiên', note: 'Thấy nhóm tài liệu / Tài liệu chung trên UI — khớp D-78' });
    }
    if (doc.hasThemChuDe || (doc.oldMarkers.includes('Thêm chủ đề'))) {
      report.findings.push({ type: 'UNKNOWN', area: 'Tài liệu phiên', note: 'Vẫn thấy dấu hiệu Chủ đề trên UI — cần đối chiếu có sót UI hay nhãn khác' });
    }
    if (doc.hasHanTruyCap) {
      report.findings.push({ type: 'UNKNOWN', area: 'Tài liệu phiên', note: 'Vẫn thấy «Hạn truy cập» — theo D-78 phải bỏ' });
    }
    if (doc.hasChuanBiSauCongBo) {
      report.findings.push({ type: 'UNKNOWN', area: 'Cấu hình phiên', note: 'Vẫn thấy «Chuẩn bị tài liệu sau…» — theo D-78 phải bỏ' });
    }
    if (!doc.hasTaiLieuChung && !doc.hasThemNhom && !doc.hasThemChuDe) {
      report.findings.push({ type: 'UNKNOWN', area: 'Tài liệu phiên', note: 'Không bắt được tab/nhãn tài liệu trên form đã mở — có thể chưa mở đúng màn' });
    }
  }

  const meetingForm = report.forms.meetings;
  if (meetingForm && meetingForm.text) {
    report.findings.push({
      type: 'OBS',
      area: 'Form thêm phiên',
      note: 'old=' + (meetingForm.oldMarkers || []).join('|') + ' ; new=' + (meetingForm.newMarkers || []).join('|'),
      switches: meetingForm.switches,
      labels: (meetingForm.labels || []).slice(0, 40),
    });
  }

  report.fingerprint.ended = new Date().toISOString();
  fs.writeFileSync(path.join(OUT, 'DIFF-REPORT.json'), JSON.stringify(report, null, 2));
  const md = [
    '# DIFF-SCAN HKG ' + STAMP,
    '',
    '- URL: ' + L.BASE,
    '- Tenant: ' + report.fingerprint.tenant,
    '- Alias: admin_A',
    '- Bundle: ' + report.fingerprint.bundle,
    '- Mode: read-only',
    '- OUT: `' + OUT.replace(/\\/g, '/') + '`',
    '',
    '## Menu bắt được',
    ...(report.menu || []).map((m) => '- ' + m),
    '',
    '## Module',
    ...report.modules.map((m) => `- ${m.name}: ok=${m.ok} http=${m.http} old=[${(m.oldMarkers||[]).join(', ')}] new=[${(m.newMarkers||[]).join(', ')}] err=${m.error || ''}`),
    '',
    '## Documents probe',
    '```json',
    JSON.stringify(report.documents, null, 2),
    '```',
    '',
    '## Findings',
    ...report.findings.map((f, i) => `${i + 1}. [${f.type}] ${f.area}: ${f.note}`),
    '',
    '## Errors',
    ...(report.errors.length ? report.errors.map((e) => '- ' + e) : ['- (không)']),
  ].join('\n');
  fs.writeFileSync(path.join(OUT, 'DIFF-REPORT.md'), md);
  console.log(OUT);
  console.log(JSON.stringify({ ok: report.errors.length === 0, modules: report.modules.length, findings: report.findings.length, docs: report.documents }, null, 2));
  await s.ctx.close();
  await browser.close();
}

main().catch((e) => { console.error(e); process.exit(1); });
