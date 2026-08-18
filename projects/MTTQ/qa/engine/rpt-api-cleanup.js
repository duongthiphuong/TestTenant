'use strict';
/**
 * Dọn báo cáo QA qua ABP API (session cookie Playwright).
 *
 * Quy tắc đã chứng minh trên UAT:
 * - DRAFT (chưa gửi) → POST /api/app/report/{id}/hard-delete → 204
 * - SENT còn assignment UNREAD (canRecall) → POST .../recall → RECALLED → POST .../soft-delete → 204
 * - RECALLED / nháp canDelete → POST .../soft-delete → 204
 * - SENT đã READ/DONE hết → API 403 (không thu hồi/xóa được) → stuck
 */
const BASE = process.env.MTTQ_BASE_URL || 'https://ubmattran-caobang.ddns.net';

async function apiCall(page, method, urlPath, body) {
  return page.evaluate(async ({ method, urlPath, body, base }) => {
    const token =
      (window.abp && window.abp.security && window.abp.security.antiForgery
        && window.abp.security.antiForgery.token)
      || (document.querySelector('input[name="__RequestVerificationToken"]') || {}).value
      || null;
    const headers = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      'X-Requested-With': 'XMLHttpRequest',
    };
    if (token) {
      headers.RequestVerificationToken = token;
      headers['X-XSRF-TOKEN'] = token;
    }
    const opts = { method, headers, credentials: 'include' };
    if (body !== undefined) opts.body = JSON.stringify(body);
    const r = await fetch(base + urlPath, opts);
    const text = await r.text();
    let json = null;
    try { json = JSON.parse(text); } catch { /* */ }
    return { status: r.status, text: text.slice(0, 600), json };
  }, { method, urlPath, body, base: BASE });
}

async function ensureReportsContext(page) {
  if (!/\/admin\//i.test(page.url())) {
    await page.goto(`${BASE}/admin/Reports`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  } else if (!/Reports/i.test(page.url())) {
    await page.goto(`${BASE}/admin/Reports`, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => {});
  }
  await page.waitForTimeout(400);
}

const QA_TITLE_RE = /QA[-_]?AUTOTEST/i;

async function listReports(page, {
  filter = 'QA-AUTOTEST',
  mailbox = 'own',
  includeRecalled = false,
  max = 200,
} = {}) {
  const items = [];
  let skip = 0;
  while (skip < max) {
    const q = new URLSearchParams({
      Filter: filter,
      MaxResultCount: '50',
      SkipCount: String(skip),
    });
    if (mailbox) q.set('Mailbox', mailbox);
    if (includeRecalled) q.set('IncludeRecalled', 'true');
    const r = await apiCall(page, 'GET', `/api/app/report?${q}`);
    if (r.status >= 400) break;
    const batch = r.json?.items || [];
    items.push(...batch);
    if (batch.length < 50) break;
    skip += 50;
  }
  return items;
}

async function getReport(page, id) {
  const r = await apiCall(page, 'GET', `/api/app/report/${id}`);
  return { http: r.status, report: r.json, err: r.json?.error?.message || null };
}

/**
 * Xóa tối đa một báo cáo theo quyền API hiện tại.
 * @returns {{ ok: boolean, stuck: boolean, steps: string[] }}
 */
async function deleteOneReport(page, id) {
  const steps = [];
  const g0 = await getReport(page, id);
  if (g0.http === 404) return { ok: true, stuck: false, steps: ['already-gone'] };
  if (g0.http >= 400 || !g0.report) {
    return { ok: false, stuck: true, steps: [`get→${g0.http}:${g0.err || ''}`] };
  }
  let cur = g0.report;
  steps.push(`st=${cur.status}`);

  if (cur.canRecall) {
    const r = await apiCall(page, 'POST', `/api/app/report/${id}/recall`, {
      reason: 'QA-AUTOTEST cleanup',
      recallAllUnread: true,
    });
    steps.push(`recall→${r.status}`);
    if (r.status >= 400) {
      const r2 = await apiCall(page, 'POST', `/api/app/report/${id}/recall`, {
        reason: 'QA-AUTOTEST cleanup',
      });
      steps.push(`recall2→${r2.status}:${(r2.json?.error?.message || '').slice(0, 80)}`);
      if (r2.status >= 400) {
        return { ok: false, stuck: true, steps };
      }
    }
    const g1 = await getReport(page, id);
    cur = g1.report || cur;
    steps.push(`afterRecall=${cur.status}`);
  }

  if (cur.canHardDelete) {
    const r = await apiCall(page, 'POST', `/api/app/report/${id}/hard-delete`);
    steps.push(`hard→${r.status}`);
    if (r.status < 300) return { ok: true, stuck: false, steps };
  }

  if (cur.canDelete) {
    let r = await apiCall(page, 'POST', `/api/app/report/${id}/soft-delete`, {
      reason: 'QA-AUTOTEST cleanup',
    });
    steps.push(`soft→${r.status}`);
    if (r.status >= 400) {
      r = await apiCall(page, 'POST', `/api/app/report/${id}/soft-delete`, {});
      steps.push(`soft2→${r.status}`);
    }
    if (r.status < 300) return { ok: true, stuck: false, steps };
  }

  // Thử hard nếu còn (nháp)
  const g2 = await getReport(page, id);
  cur = g2.report;
  if (cur?.canHardDelete) {
    const r = await apiCall(page, 'POST', `/api/app/report/${id}/hard-delete`);
    steps.push(`hard2→${r.status}`);
    if (r.status < 300) return { ok: true, stuck: false, steps };
  }
  if (cur?.canDelete) {
    const r = await apiCall(page, 'POST', `/api/app/report/${id}/soft-delete`, {
      reason: 'QA-AUTOTEST cleanup',
    });
    steps.push(`soft3→${r.status}`);
    if (r.status < 300) return { ok: true, stuck: false, steps };
  }

  const reason = (cur && !cur.canRecall && !cur.canDelete && !cur.canHardDelete)
    ? `stuck status=${cur.status} (đã đọc/hoàn thành — API từ chối)`
    : 'stuck';
  steps.push(reason);
  return { ok: false, stuck: true, steps };
}

/**
 * Dọn mọi báo cáo khớp filter (mailbox own + search).
 * page phải đã login tài khoản người lập (có Reports.Generate / Recall).
 */
async function cleanupReportsViaApi(page, {
  filter = 'QA-AUTOTEST',
  mailboxes = ['own', 'search', 'outgoing'],
  /** Tra cứu cờ «đã xóa/thu hồi» = IncludeRecalled — bản soft-delete vẫn hiện ở đây */
  includeRecalled = true,
  max = 200,
  log = console.log,
} = {}) {
  await ensureReportsContext(page);
  const byId = new Map();
  const passes = includeRecalled ? [false, true] : [false];
  for (const mb of mailboxes) {
    for (const recalled of passes) {
      const items = await listReports(page, {
        filter, mailbox: mb, includeRecalled: recalled, max,
      });
      for (const it of items) {
        if (!it?.id) continue;
        if (!QA_TITLE_RE.test(it.title || '')) continue;
        byId.set(it.id, it);
      }
    }
  }

  const ids = [...byId.keys()];
  const result = {
    scanned: ids.length,
    deleted: [],
    stuck: [],
    softGoneButListed: [], // đã soft-delete / RECALLED — vẫn hiện khi IncludeRecalled
    errors: [],
  };
  log(`API cleanup: quét ${ids.length} báo cáo duy nhất (filter=${filter}, includeRecalled=${includeRecalled})`);

  for (const id of ids) {
    const title = (byId.get(id).title || id).slice(0, 70);
    const st0 = byId.get(id).status;
    try {
      const res = await deleteOneReport(page, id);
      const line = `${res.ok ? 'OK' : 'STUCK'} ${title} | ${res.steps.join(' ; ')}`;
      log(`  ${line}`);
      if (res.ok) result.deleted.push({ id, title });
      else if (/RECALLED|DELETED/i.test(st0) || /afterRecall=RECALLED|soft→204/.test(res.steps.join(' '))) {
        result.softGoneButListed.push({ id, title, status: st0 });
        result.stuck.push({ id, title, steps: res.steps });
      } else {
        result.stuck.push({ id, title, steps: res.steps });
      }
    } catch (e) {
      result.errors.push({ id, title, err: String(e).slice(0, 120) });
      log(`  ERR ${title}: ${e}`);
    }
  }
  return result;
}

module.exports = {
  BASE,
  QA_TITLE_RE,
  apiCall,
  listReports,
  getReport,
  deleteOneReport,
  cleanupReportsViaApi,
  ensureReportsContext,
};
