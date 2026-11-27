/**
 * Verify #7655 — recheck đúng case gốc widget Chuyên mục (PROMPT-9-link / chuyenmuc_batch).
 * Phase 1 verify-bug: chứng nhân (site từng PASS) → case gốc ×3.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);

// Tái dùng logic extract/fetch từ batch gốc (CommonJS) — copy các hàm cốt lõi để không mutate CONFIG batch.
const errorPatterns = [
  '404',
  '500',
  'Internal Server',
  'Page not found',
  'không tìm thấy trang',
  'Access Denied',
  'không có quyền',
];

function fetchWithTimeout(url, ms) {
  const controller = new AbortController();
  const t = setTimeout(() => controller.abort(), ms);
  return fetch(url, { signal: controller.signal, redirect: 'follow' }).finally(() =>
    clearTimeout(t),
  );
}

async function fetchCheck(url) {
  try {
    const resp = await fetchWithTimeout(url, 5000);
    let matched = null;
    try {
      const text = await resp.text();
      matched = errorPatterns.find((p) => text.slice(0, 500).includes(p)) || null;
    } catch {}
    const fail = resp.status === 404 || resp.status === 500 || !!matched;
    return {
      status: resp.status,
      fail,
      message: matched ? 'matched: ' + matched : 'HTTP ' + resp.status,
    };
  } catch (e) {
    return { status: 0, fail: true, message: 'fetch error/timeout: ' + (e && e.message) };
  }
}

function hasDuplicatePattern(u) {
  try {
    const p = new URL(u).pathname.split('/').filter(Boolean);
    return p.length >= 2 && p[0] === p[1];
  } catch {
    return false;
  }
}

function extractWidgetLinks(html, base) {
  const markerIdx = html.search(
    /class="[^"]*thcs-category-nav-widget[^"]*"|data-portal-flow-widget-type="EtpThcsCategoryNavWidget"/,
  );
  if (markerIdx === -1) return { widgetFound: false };
  let sectionStart = html.lastIndexOf('<section', markerIdx);
  if (sectionStart === -1) sectionStart = markerIdx;
  let sectionEnd = html.indexOf('</section>', markerIdx);
  if (sectionEnd === -1) sectionEnd = Math.min(html.length, markerIdx + 4000);
  const widgetHtml = html.slice(sectionStart, sectionEnd + 10);
  const hrefRe = /<a\b[^>]*href="([^"]+)"[^>]*>/g;
  const urls = new Map();
  let m;
  while ((m = hrefRe.exec(widgetHtml)) !== null) {
    const href = m[1];
    if (
      !href ||
      href.startsWith('#') ||
      href.startsWith('mailto:') ||
      href.startsWith('tel:') ||
      href.startsWith('javascript:')
    )
      continue;
    let abs;
    try {
      abs = new URL(href, base).href;
    } catch {
      continue;
    }
    if (!urls.has(abs)) urls.set(abs, true);
  }
  return { widgetFound: true, urls: Array.from(urls.keys()) };
}

async function processSite(label, baseUrl) {
  const startedAt = new Date();
  let homepageHtml;
  let homeStatus = 0;
  try {
    const resp = await fetchWithTimeout(baseUrl, 8000);
    homeStatus = resp.status;
    homepageHtml = await resp.text();
  } catch (e) {
    return {
      label,
      baseUrl,
      checkedAt: startedAt.toISOString(),
      siteError: 'homepage fetch failed: ' + (e && e.message),
      widgetFound: null,
      links: [],
      summary: 'SITE_ERROR',
    };
  }
  const extracted = extractWidgetLinks(homepageHtml, baseUrl);
  if (!extracted.widgetFound) {
    return {
      label,
      baseUrl,
      checkedAt: startedAt.toISOString(),
      homeStatus,
      widgetFound: false,
      links: [],
      summary: 'NO_WIDGET',
    };
  }

  const urls = extracted.urls;
  const results = [];
  for (const url of urls) {
    const dup = hasDuplicatePattern(url);
    const r = await fetchCheck(url);
    let dedupedUrlCheck = null;
    let status;
    if (dup && r.fail) {
      status = 'STILL_BROKEN';
      try {
        const u = new URL(url);
        const parts = u.pathname.split('/').filter(Boolean);
        u.pathname = '/' + parts.slice(1).join('/');
        const dedupedUrl = u.href;
        const dr = await fetchCheck(dedupedUrl);
        dedupedUrlCheck = {
          url: dedupedUrl,
          httpStatus: dr.status,
          result: dr.fail ? 'FAIL' : 'PASS',
        };
      } catch {}
    } else if (!dup && r.fail) status = 'OTHER_FAIL';
    else if (dup && !r.fail) status = 'FIXED';
    else status = 'PASS_NO_BUG';
    results.push({
      url,
      duplicatePathPattern: dup,
      httpStatus: r.status,
      status,
      message: r.message,
      dedupedUrlCheck,
    });
  }

  const broken = results.filter((l) => l.status === 'STILL_BROKEN' || l.status === 'OTHER_FAIL');
  const summary = broken.length ? 'HAS_BROKEN' : 'OK';
  return {
    label,
    baseUrl,
    checkedAt: startedAt.toISOString(),
    homeStatus,
    widgetFound: true,
    widgetLinksFound: urls.length,
    links: results,
    brokenCount: broken.length,
    duplicateCount: results.filter((l) => l.duplicatePathPattern).length,
    summary,
  };
}

function verdict(r) {
  if (r.summary === 'SITE_ERROR' || r.summary === 'NO_WIDGET') return 'BLOCKED';
  if (r.summary === 'HAS_BROKEN') return 'FAIL';
  return 'PASS';
}

const RESULT_DIR = path.join(__dirname, 'reports', 'verify-7655');
fs.mkdirSync(RESULT_DIR, { recursive: true });
const runId = new Date().toISOString().replace(/[:.]/g, '-');

const WITNESS = {
  label: 'WITNESS-STT32-thcsvule',
  url: 'https://thcsvule.langson.edu.vn/',
  note: 'Cùng module widget Chuyên mục; lượt gốc 2026-08-04 ghi ĐÃ FIX (PASS). Witness STT26 thcstranyen không reach được lúc recheck → đổi sang STT32 thcsvule (cùng danh sách đã fix).',
};
const ORIGIN = {
  label: 'ORIGIN-STT1-ththcsquocvietph2',
  url: 'https://ththcsquocvietph2.langson.edu.vn/',
  note: 'Case gốc ADO #7655 / batch chuyen-muc-9-link 2026-08-04: 9/9 STILL_BROKEN',
};

const report = {
  bugId: 7655,
  caseId: 'PORTAL-BUGREG_05 / chuyen-muc-thcs (PROMPT-9-link)',
  runId,
  envFingerprint: {
    originUrl: ORIGIN.url,
    witnessUrl: WITNESS.url,
    startedAt: new Date().toISOString(),
    note: 'Live ETP Lạng Sơn — cùng hệ với lượt gốc 2026-08-04; chỉ fetch công khai, không login/mutate',
  },
  ado: {
    state: 'Ready For Test',
    title: '[Theme THCS] Lỗi 9 link 404 ở Chuyên mục',
    fixedInCommit: [
      'a91ebc7cc930572148309cb35edd09f835e54713',
      '99bd26fe7994af644be80caa536cf21441d6a739',
    ],
    pr: 3250,
  },
  runs: [],
};

console.log(`[E-02] verify #7655 · origin=${ORIGIN.url} · witness=${WITNESS.url} · ${runId}`);

// 1) Chứng nhân
console.log('\n=== 1. CHỨNG NHÂN ===');
const witness = await processSite(WITNESS.label, WITNESS.url);
witness.role = 'witness';
witness.verdict = verdict(witness);
report.runs.push(witness);
console.log(
  `WITNESS → ${witness.verdict} · widget=${witness.widgetFound} · links=${witness.widgetLinksFound ?? 0} · broken=${witness.brokenCount ?? 0} · dup=${witness.duplicateCount ?? 0}`,
);

if (witness.verdict !== 'PASS') {
  report.conclusion = 'BLOCKED';
  report.reason =
    'Chứng nhân FAIL/BLOCKED — môi trường có thể đã đổi; không kết luận về fix #7655';
  fs.writeFileSync(
    path.join(RESULT_DIR, `VERIFY-7655-${runId}.json`),
    JSON.stringify(report, null, 2),
    'utf8',
  );
  console.log('\nKẾT LUẬN:', report.conclusion, '—', report.reason);
  process.exit(2);
}

// 2–4) Case gốc ×3
console.log('\n=== 2. CASE GỐC ×3 ===');
for (let i = 1; i <= 3; i++) {
  const r = await processSite(`${ORIGIN.label}-run${i}`, ORIGIN.url);
  r.role = 'origin';
  r.runIndex = i;
  r.verdict = verdict(r);
  report.runs.push(r);
  console.log(
    `ORIGIN run${i} → ${r.verdict} · widget=${r.widgetFound} · links=${r.widgetLinksFound ?? 0} · broken=${r.brokenCount ?? 0} · dup=${r.duplicateCount ?? 0}`,
  );
  if (r.links && r.links.length) {
    for (const l of r.links.slice(0, 12)) {
      console.log(`  [${l.status}] ${l.httpStatus} dup=${l.duplicatePathPattern} ${l.url}`);
    }
  }
}

const originRuns = report.runs.filter((r) => r.role === 'origin');
const passN = originRuns.filter((r) => r.verdict === 'PASS').length;
const failN = originRuns.filter((r) => r.verdict === 'FAIL').length;
const blockN = originRuns.filter((r) => r.verdict === 'BLOCKED').length;

if (blockN) {
  report.conclusion = 'BLOCKED';
  report.reason = `Case gốc BLOCKED ${blockN}/3 (không đo được)`;
} else if (failN === 3) {
  report.conclusion = 'REOPEN';
  report.reason = 'Case gốc FAIL 3/3 — fix chưa ăn hoặc chưa deploy lên tenant gốc';
} else if (passN === 3) {
  report.conclusion = 'VERIFIED';
  report.reason = 'Case gốc PASS 3/3 + chứng nhân PASS';
} else if (passN > 0 && failN > 0) {
  report.conclusion = 'FLAKY';
  report.reason = `Case gốc đổi kết quả: PASS ${passN}/3 · FAIL ${failN}/3`;
} else {
  report.conclusion = 'UNKNOWN';
  report.reason = `pass=${passN} fail=${failN} block=${blockN}`;
}

report.finishedAt = new Date().toISOString();
const outJson = path.join(RESULT_DIR, `VERIFY-7655-${runId}.json`);
fs.writeFileSync(outJson, JSON.stringify(report, null, 2), 'utf8');

const md = [
  `# Verify #7655 — ${report.conclusion}`,
  '',
  `- Case: \`${report.caseId}\``,
  `- Bắt đầu: ${report.envFingerprint.startedAt}`,
  `- Kết thúc: ${report.finishedAt}`,
  `- Origin: ${ORIGIN.url}`,
  `- Witness: ${WITNESS.url}`,
  `- ADO: Ready For Test · PR #3250`,
  `- Kết luận: **${report.conclusion}** — ${report.reason}`,
  '',
  '## Lượt chạy',
  '',
  '| Vai trò | Verdict | Widget | Links | Broken | Dup path |',
  '|---|---|---|---|---|---|',
  ...report.runs.map(
    (r) =>
      `| ${r.label} | ${r.verdict} | ${r.widgetFound} | ${r.widgetLinksFound ?? 0} | ${r.brokenCount ?? 0} | ${r.duplicateCount ?? 0} |`,
  ),
  '',
  `JSON: \`${path.relative(__dirname, outJson)}\``,
  '',
].join('\n');
const outMd = path.join(RESULT_DIR, `VERIFY-7655-${runId}.md`);
fs.writeFileSync(outMd, md, 'utf8');

console.log('\nKẾT LUẬN:', report.conclusion, '—', report.reason);
console.log('Báo cáo:', outMd);
process.exit(report.conclusion === 'VERIFIED' ? 0 : 1);
