/**
 * Dọn HẾT báo cáo trên UAT (không giới hạn prefix QA-AUTOTEST).
 * Soft-delete / hard-delete / recall theo quyền API hiện tại.
 *
 *   node testcases/_cleanup-all-baocao.mjs            # dry-run
 *   node testcases/_cleanup-all-baocao.mjs --confirm  # xóa thật
 */
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import path from 'path';

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const { Client, BASE } = require(path.join(__dirname, '..', 'automation', 'lib', 'client.js'));

const CONFIRM = process.argv.includes('--confirm');
const QA_PASS = process.env.MTTQ_QA_PASS || 'Admin@123';
const QA_PASS_ALT = process.env.MTTQ_QA_PASS_ALT || 'QaAtTest@2026';
const ADMIN_PASS = process.env.MTTQ_ADMIN_PASS || '1q2w3E*';
const ADMIN_USER = process.env.MTTQ_ADMIN_USER || 'admin';

const ACCOUNTS = [
  { user: 'QA-AT-mttq-tinh', pass: QA_PASS },
  { user: 'QA-AT-hdnd-tinh', pass: QA_PASS },
  { user: 'QA-AT-ubnd-tinh', pass: QA_PASS },
  { user: 'QA-AT-mttq-xa-a', pass: QA_PASS },
  { user: 'QA-AT-mttq-xa-b', pass: QA_PASS_ALT },
  { user: ADMIN_USER, pass: ADMIN_PASS },
];

async function api(c, method, urlPath, body) {
  return c.json(method, urlPath, body);
}

async function listAll(c, { mailbox = 'search', includeRecalled = false, max = 500 } = {}) {
  const items = [];
  let skip = 0;
  while (skip < max) {
    const q = new URLSearchParams({
      Filter: '',
      MaxResultCount: '50',
      SkipCount: String(skip),
      Mailbox: mailbox,
    });
    if (includeRecalled) q.set('IncludeRecalled', 'true');
    const r = await api(c, 'GET', `/api/app/report?${q}`);
    if (r.status >= 400) {
      console.log(`  list ${mailbox} recalled=${includeRecalled} → HTTP ${r.status}`);
      break;
    }
    const batch = r.data?.items || [];
    items.push(...batch);
    if (batch.length < 50) break;
    skip += 50;
  }
  return items;
}

async function getReport(c, id) {
  const r = await api(c, 'GET', `/api/app/report/${id}`);
  return { http: r.status, report: r.data, err: r.data?.error?.message || null };
}

async function deleteOne(c, id) {
  const steps = [];
  const g0 = await getReport(c, id);
  if (g0.http === 404) return { ok: true, stuck: false, steps: ['already-gone'] };
  if (g0.http >= 400 || !g0.report) {
    return { ok: false, stuck: true, steps: [`get→${g0.http}:${g0.err || ''}`] };
  }
  let cur = g0.report;
  steps.push(`st=${cur.status}`);

  if (cur.canRecall) {
    let r = await api(c, 'POST', `/api/app/report/${id}/recall`, {
      reason: 'UAT cleanup all bao cao',
      recallAllUnread: true,
    });
    steps.push(`recall→${r.status}`);
    if (r.status >= 400) {
      r = await api(c, 'POST', `/api/app/report/${id}/recall`, {
        reason: 'UAT cleanup all bao cao',
      });
      steps.push(`recall2→${r.status}`);
      if (r.status >= 400) return { ok: false, stuck: true, steps };
    }
    const g1 = await getReport(c, id);
    cur = g1.report || cur;
    steps.push(`afterRecall=${cur.status}`);
  }

  if (cur.canHardDelete) {
    const r = await api(c, 'POST', `/api/app/report/${id}/hard-delete`);
    steps.push(`hard→${r.status}`);
    if (r.status < 300) return { ok: true, stuck: false, steps };
  }

  if (cur.canDelete) {
    let r = await api(c, 'POST', `/api/app/report/${id}/soft-delete`, {
      reason: 'UAT cleanup all bao cao',
    });
    steps.push(`soft→${r.status}`);
    if (r.status >= 400) {
      r = await api(c, 'POST', `/api/app/report/${id}/soft-delete`, {});
      steps.push(`soft2→${r.status}`);
    }
    if (r.status < 300) return { ok: true, stuck: false, steps };
  }

  const g2 = await getReport(c, id);
  cur = g2.report;
  if (cur?.canHardDelete) {
    const r = await api(c, 'POST', `/api/app/report/${id}/hard-delete`);
    steps.push(`hard2→${r.status}`);
    if (r.status < 300) return { ok: true, stuck: false, steps };
  }
  if (cur?.canDelete) {
    const r = await api(c, 'POST', `/api/app/report/${id}/soft-delete`, {
      reason: 'UAT cleanup all bao cao',
    });
    steps.push(`soft3→${r.status}`);
    if (r.status < 300) return { ok: true, stuck: false, steps };
  }

  steps.push(`stuck status=${cur?.status} canRecall=${cur?.canRecall} canDelete=${cur?.canDelete} canHard=${cur?.canHardDelete}`);
  return { ok: false, stuck: true, steps };
}

async function collect(c) {
  const byId = new Map();
  for (const mb of ['own', 'outgoing', 'incoming', 'search']) {
    for (const recalled of [false, true]) {
      const items = await listAll(c, { mailbox: mb, includeRecalled: recalled });
      for (const it of items) {
        if (it?.id) byId.set(it.id, it);
      }
    }
  }
  return byId;
}

async function runAs(acc) {
  const c = new Client(acc.user);
  const login = await c.login(acc.user, acc.pass);
  if (!login.ok) {
    console.log(`\n[${acc.user}] LOGIN FAIL: ${login.reason}`);
    return { user: acc.user, login: false, scanned: 0, deleted: 0, stuck: 0, activeLeft: null };
  }
  console.log(`\n[${acc.user}] login OK · BASE=${BASE}`);

  // Warm antiforgery for /api
  await c.get('/admin/Reports');

  const byId = await collect(c);
  const active = [...byId.values()].filter((x) => !/RECALLED|DELETED|CANCELLED/i.test(x.status || ''));
  console.log(`  Quét ${byId.size} bản (active≈${active.length})`);
  for (const it of [...byId.values()].slice(0, 30)) {
    console.log(`    [${it.status}] ${(it.title || it.id).slice(0, 80)}`);
  }
  if (byId.size > 30) console.log(`    ... +${byId.size - 30} nữa`);

  let deleted = 0;
  let stuck = 0;
  if (CONFIRM) {
    for (const [id, it] of byId) {
      const title = (it.title || id).slice(0, 70);
      const res = await deleteOne(c, id);
      console.log(`  ${res.ok ? 'OK' : 'STUCK'} ${title} | ${res.steps.join(' ; ')}`);
      if (res.ok) deleted += 1;
      else stuck += 1;
    }
  } else {
    console.log('  (dry-run — thêm --confirm để xóa)');
  }

  const after = await collect(c);
  const activeLeft = [...after.values()].filter((x) => !/RECALLED|DELETED|CANCELLED/i.test(x.status || ''));
  console.log(`  Sau: tổng=${after.size} · active≈${activeLeft.length}`);
  for (const it of activeLeft.slice(0, 20)) {
    console.log(`    ACTIVE LEFT [${it.status}] ${(it.title || it.id).slice(0, 80)}`);
  }

  await c.logout().catch(() => {});
  return {
    user: acc.user,
    login: true,
    scanned: byId.size,
    deleted,
    stuck,
    activeLeft: activeLeft.length,
  };
}

const summary = [];
for (const acc of ACCOUNTS) {
  summary.push(await runAs(acc));
}

console.log('\n=== TÓM TẮT ===');
console.log(CONFIRM ? 'Mode: CONFIRM (đã xóa)' : 'Mode: DRY-RUN');
for (const s of summary) {
  if (!s.login) {
    console.log(`${s.user}: login fail`);
    continue;
  }
  console.log(`${s.user}: scanned=${s.scanned} deleted=${s.deleted} stuck=${s.stuck} activeLeft=${s.activeLeft}`);
}
console.log('\nLưu ý: bản SENT đã đọc/hoàn thành API trả 403 — không xóa được; soft-delete vẫn hiện khi tick «đã xóa/thu hồi».');
