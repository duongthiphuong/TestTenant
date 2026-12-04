/**
 * Recheck ADO #8368 — Tìm kiếm nâng cao · 7 lọc Trạng thái không còn HTTP 400.
 *   node --use-system-ca projects/HKG/probe-8368-adv-status.cjs
 */
'use strict';
const path = require('path');
const fs = require('fs');
const L = require('./w3-lib');
const { chromium, BASE, RUN_ID, login, seedMeeting, findTemplate, cleanupMeeting, sleep } = L;

const OUT = path.join(__dirname, `results/probe-8368-adv-status-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`);
fs.mkdirSync(path.join(OUT, 'evidence'), { recursive: true });
// Nhãn UI quan sát 01/12/2026 (DSP_59): «Đã diễn ra» = Hoàn thành
const STATUSES = ['Bản nháp', 'Chờ duyệt', 'Công bố', 'Đang diễn ra', 'Đã diễn ra', 'Từ chối', 'Đã hủy'];

const shot = async (page, name) => {
  const f = path.join(OUT, 'evidence', name + '.png');
  await page.screenshot({ path: f, fullPage: true }).catch(() => null);
  return f;
};

async function openList(p) {
  await p.goto(BASE + '/admin/meetings', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await p.waitForTimeout(2500);
  await p.locator('h1, h2, h3, .ant-page-header').filter({ hasText: /Danh sách phiên họp|Phiên họp/ }).first().waitFor({ timeout: 20000 }).catch(() => null);
}

async function openAdv(p) {
  const clear = p.getByRole('button', { name: 'Xóa bộ lọc' });
  if (await clear.count() && (await clear.first().isVisible().catch(() => false))) return true;
  const btn = p.locator('button').filter({ hasText: 'Tìm kiếm nâng cao' }).first();
  if (!(await btn.count())) return false;
  await btn.click();
  await p.waitForTimeout(1000);
  return true;
}

async function clearStatus(p) {
  const item = p.locator('.ant-form-item').filter({ has: p.locator('.ant-form-item-label', { hasText: 'Trạng thái' }) }).first();
  for (let i = 0; i < 5; i++) {
    const rm = item.locator('.ant-select-selection-item-remove').first();
    if (!(await rm.count())) break;
    await rm.click().catch(() => null);
    await p.waitForTimeout(200);
  }
}

async function selectStatus(p, optionText) {
  await openAdv(p);
  await clearStatus(p);
  const item = p.locator('.ant-form-item').filter({ has: p.locator('.ant-form-item-label', { hasText: 'Trạng thái' }) }).first();
  const inp = item.locator('input').first();
  if (!(await inp.count())) return { ok: false, why: 'không thấy ô Trạng thái', codes: [] };
  await inp.click({ force: true });
  await p.waitForTimeout(400);
  await inp.fill('');
  await inp.type(optionText, { delay: 25 });
  await p.waitForTimeout(800);
  const opt = p.locator('.ant-select-dropdown:visible .ant-select-item-option').filter({ hasText: optionText });
  if (!(await opt.count())) {
    await p.keyboard.press('Escape').catch(() => null);
    return { ok: false, why: 'không có «' + optionText + '»', codes: [] };
  }
  const codes = [];
  const on = async (r) => {
    try {
      if (r.request().method() === 'GET' && /odata\/Meetings/i.test(r.url())) codes.push(r.status());
    } catch {}
  };
  p.on('response', on);
  await opt.first().click();
  await p.waitForTimeout(2200);
  p.off('response', on);
  return { ok: true, codes };
}

(async () => {
  const report = { bug: 8368, caseId: 'HKG_DSP_ADV_STATUS', url: BASE, runId: RUN_ID, started: new Date().toISOString(), results: [] };
  const rec = (id, status, actual, extra = {}) => {
    report.results.push({ id, status, actual, ...extra, at: new Date().toISOString() });
    console.log(`[${status}] ${id} — ${String(actual).slice(0, 240)}`);
  };

  const browser = await chromium.launch({ headless: true, args: ['--disable-gpu'] });
  const adm = await login(browser, 'admin_A');
  const ids = {};
  for (const a of ['admin_A', 'chu_tri', 'thu_ky', 'thanh_vien']) {
    const who = await adm.api('GET', '/api/identity/users/by-username/' + encodeURIComponent(L.loadAlias(a).user));
    if (who.json?.id) ids[a] = who.json.id;
  }
  const tpl = await findTemplate(adm);
  const cleanups = [];

  try {
    const mAnn = await seedMeeting(adm, ids, tpl, {
      tag: 'ADV8368_CB',
      attendees: ['chu_tri', 'thu_ky', 'thanh_vien'],
      tomorrow: { hh: 10, mm: 15 },
      durMin: 60,
    });
    cleanups.push(() => cleanupMeeting(adm, mAnn.id, mAnn.title));

    const p = adm.page;
    await openList(p);

    // Witness: mở nâng cao + đọc droplist Trạng thái (HKG_DSP_59-ish)
    {
      const opened = await openAdv(p);
      await shot(p, 'W_adv_open');
      if (!opened) {
        rec('WITNESS_ADV_OPEN', 'FAIL', 'Không thấy nút Tìm kiếm nâng cao');
        report.conclusion = 'BLOCKED';
        throw new Error('witness');
      }
      const item = p.locator('.ant-form-item').filter({ has: p.locator('.ant-form-item-label', { hasText: 'Trạng thái' }) }).first();
      const inp = item.locator('input').first();
      await inp.click({ force: true });
      await p.waitForTimeout(600);
      const opts = (await p.locator('.ant-select-dropdown:visible .ant-select-item-option').allInnerTexts()).map((t) => t.replace(/\s+/g, ' ').trim());
      await p.keyboard.press('Escape').catch(() => null);
      await shot(p, 'W_status_opts');
      const ok = opts.length >= 5 && opts.some((o) => /Công bố/.test(o));
      rec('WITNESS_ADV_STATUS_OPTS', ok ? 'PASS' : 'FAIL', `opts(${opts.length})=${JSON.stringify(opts)}`);
      if (!ok) {
        report.conclusion = 'BLOCKED';
        throw new Error('witness');
      }
    }

    // Origin: 7 status → không HTTP 400
    const perStatus = [];
    for (const st of STATUSES) {
      const r = await selectStatus(p, st);
      await shot(p, 'st_' + st.replace(/\s+/g, '_'));
      const has400 = (r.codes || []).some((c) => c === 400);
      const has5xx = (r.codes || []).some((c) => c >= 500);
      const has2xx = (r.codes || []).some((c) => c >= 200 && c < 300);
      const pass = r.ok && has2xx && !has400 && !has5xx;
      perStatus.push({ status: st, ...r, pass, has400 });
      console.log('  ', st, r.ok ? JSON.stringify(r.codes) : r.why, pass ? 'OK' : 'BAD');
    }

    // đối chứng Công bố có fixture
    await selectStatus(p, 'Công bố');
    await p.waitForTimeout(800);
    const rows = (await p.locator('.ant-table-tbody tr.ant-table-row').allInnerTexts()).map((t) => t.replace(/\s+/g, ' '));
    const hasCb = rows.some((t) => t.includes('ADV8368_CB'));
    await shot(p, 'filter_Cong_bo');

    const allHttpOk = perStatus.every((x) => x.pass);
    const any400 = perStatus.some((x) => x.has400);
    rec(
      'HKG_DSP_ADV_STATUS',
      allHttpOk && hasCb ? 'PASS' : 'FAIL',
      `allHttpOk=${allHttpOk} any400=${any400} · ${perStatus.map((x) => x.status + ':' + JSON.stringify(x.codes || x.why)).join(' | ')} · fixture Công bố trên lưới=${hasCb}`,
      { perStatus, hasCb }
    );
    report.conclusion = allHttpOk && hasCb ? 'PASS_ONCE' : any400 ? 'REOPEN' : 'REOPEN';
  } catch (e) {
    console.error('ERR', e.message);
    if (!report.conclusion) report.conclusion = 'BLOCKED';
    report.error = e.message;
  }

  for (const fn of cleanups.reverse()) {
    try {
      await fn();
    } catch (e) {
      console.error('cleanup', e.message);
    }
  }
  report.finished = new Date().toISOString();
  fs.writeFileSync(path.join(OUT, 'RESULT.json'), JSON.stringify(report, null, 2));
  console.log('OUT', OUT);
  console.log('CONCLUSION', report.conclusion);
  await adm.ctx.close();
  await browser.close();
  process.exit(0);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
