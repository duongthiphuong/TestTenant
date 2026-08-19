// PROMPT-9-link-chuyen-muc-thcs.md — recheck các link trong widget "Chuyên mục" (footer/sidebar)
// mà PROMPT-etp-smoke.md step 01 chủ động bỏ qua (KNOWN ISSUE: bug lặp path segment, vd
// /tin-tuc-su-kien/tin-tuc-su-kien/...). Dùng Node fetch() thuần, KHÔNG cần browser/login.
//
// Usage:
//   1) node ../../etp-smoke/scripts/read_tenant_xlsx.js ../../../docs/tenants/Tenant_thcs.xlsx tenant_thcs_full.json
//      (hoặc dùng file read_tenant_xlsx.js copy sẵn trong scripts/ này)
//   2) Sửa CONFIG bên dưới (STT_FROM/STT_TO, RESULT_DIR nếu cần)
//   3) node --use-system-ca chuyenmuc_batch.js
//
// Output: ghi 1 file JSON/tenant CHỈ khi site có bug thật (STILL_BROKEN/OTHER_FAIL) hoặc lỗi tải
// trang, cộng 1 file BATCH-REPORT-CHUYENMUC-<timestamp>.md tổng hợp toàn bộ RESULT_DIR (ghi lại sau
// mỗi tenant nên có thể dừng giữa chừng mà không mất tiến độ).

const fs = require('fs');
const path = require('path');

// ====================== CONFIG ======================
const TENANTS_JSON = path.join(__dirname, 'tenant_thcs_full.json'); // output của read_tenant_xlsx.js, không commit (xem .gitignore)
const RESULT_DIR = path.join(__dirname, '..', '..', '..', 'reports', 'chuyen-muc-9-link');
const STT_FROM = 1;
const STT_TO = 124;
const SKIP_HOSTS = new Set([
  // host đã biết KHÔNG có widget Chuyên mục (site liên cấp/khác cấu trúc) -> khỏi ghi vào "site lỗi"
]);
// ======================================================

const errorPatterns = ["404", "500", "Internal Server", "Page not found", "không tìm thấy trang", "Access Denied", "không có quyền"];

function fetchWithTimeout(url, ms) {
  const controller = new AbortController();
  const t = setTimeout(() => controller.abort(), ms);
  return fetch(url, { signal: controller.signal }).finally(() => clearTimeout(t));
}

async function fetchCheck(url) {
  try {
    const resp = await fetchWithTimeout(url, 5000);
    let matched = null;
    try { const text = await resp.text(); matched = errorPatterns.find(p => text.slice(0, 500).includes(p)) || null; } catch (e) {}
    const fail = resp.status === 404 || resp.status === 500 || !!matched;
    return { status: resp.status, fail, message: matched ? ('matched: ' + matched) : ('HTTP ' + resp.status) };
  } catch (e) {
    return { status: 0, fail: true, message: 'fetch error/timeout: ' + (e && e.message) };
  }
}

function hasDuplicatePattern(u) {
  try {
    const p = new URL(u).pathname.split('/').filter(Boolean);
    return p.length >= 2 && p[0] === p[1];
  } catch (e) { return false; }
}

function extractWidgetLinks(html, base) {
  const markerIdx = html.search(/class="[^"]*thcs-category-nav-widget[^"]*"|data-portal-flow-widget-type="EtpThcsCategoryNavWidget"/);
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
    if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('javascript:')) continue;
    let abs;
    try { abs = new URL(href, base).href; } catch (e) { continue; }
    if (!urls.has(abs)) urls.set(abs, true);
  }
  return { widgetFound: true, urls: Array.from(urls.keys()) };
}

async function processSite(stt, baseUrl) {
  const startedAt = new Date();
  let homepageHtml;
  try {
    const resp = await fetchWithTimeout(baseUrl, 8000);
    homepageHtml = await resp.text();
  } catch (e) {
    return { stt, baseUrl, checkedAt: startedAt.toISOString(), siteError: 'homepage fetch failed: ' + (e && e.message), widgetFound: null, links: [] };
  }
  const extracted = extractWidgetLinks(homepageHtml, baseUrl);
  if (!extracted.widgetFound) return { stt, baseUrl, checkedAt: startedAt.toISOString(), widgetFound: false, links: [] };

  const urls = extracted.urls;
  const results = new Array(urls.length);
  let idx = 0;
  const concurrency = 3;
  async function worker() {
    while (idx < urls.length) {
      const myIdx = idx++;
      const url = urls[myIdx];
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
          dedupedUrlCheck = { url: dedupedUrl, httpStatus: dr.status, result: dr.fail ? 'FAIL' : 'PASS' };
        } catch (e) {}
      } else if (!dup && r.fail) status = 'OTHER_FAIL';
      else if (dup && !r.fail) status = 'FIXED';
      else status = 'PASS_NO_BUG';
      results[myIdx] = { url, duplicatePathPattern: dup, httpStatus: r.status, status, message: r.message, dedupedUrlCheck };
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, urls.length || 1) }, worker));
  return { stt, baseUrl, checkedAt: startedAt.toISOString(), widgetFound: true, widgetLinksFound: urls.length, links: results };
}

function hostFromUrl(u) { try { return new URL(u).host; } catch (e) { return u; } }
function tsSlug(d) {
  const pad = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
}

async function main() {
  const allTenants = JSON.parse(fs.readFileSync(TENANTS_JSON, 'utf8'));
  const tenants = allTenants
    .map(t => ({ stt: Number(t.STT), url: (t['Link Portal mới'] || t['Link Portal'] || '').trim() }))
    .filter(t => t.stt >= STT_FROM && t.stt <= STT_TO && t.url)
    .map(t => [t.stt, t.url.endsWith('/') ? t.url : t.url + '/']);

  if (!fs.existsSync(RESULT_DIR)) fs.mkdirSync(RESULT_DIR, { recursive: true });
  const batchStart = new Date();
  const batchReportPath = path.join(RESULT_DIR, `BATCH-REPORT-CHUYENMUC-${tsSlug(batchStart)}.md`);

  const siteConcurrency = 5;
  let idx = 0;
  const allResults = new Array(tenants.length);

  async function siteWorker() {
    while (idx < tenants.length) {
      const myIdx = idx++;
      const [stt, baseUrl] = tenants[myIdx];
      let result;
      try { result = await processSite(stt, baseUrl); }
      catch (e) { result = { stt, baseUrl, checkedAt: new Date().toISOString(), siteError: 'unexpected error: ' + (e && e.message), widgetFound: null, links: [] }; }
      allResults[myIdx] = result;

      const host = hostFromUrl(baseUrl);
      const hasBrokenOrOther = (result.links || []).some(l => l.status === 'STILL_BROKEN' || l.status === 'OTHER_FAIL');
      if (result.siteError || hasBrokenOrOther) {
        const fname = `${stt}-${host}-${tsSlug(new Date())}.json`;
        fs.writeFileSync(path.join(RESULT_DIR, fname), JSON.stringify(result, null, 2), 'utf8');
        result._resultFile = fname;
      }
      console.log(`[${myIdx + 1}/${tenants.length}] STT${stt} ${host} -> ` + (result.siteError ? ('SITE_ERROR: ' + result.siteError) : (result.widgetFound === false ? 'NO_WIDGET' : (hasBrokenOrOther ? 'HAS_BROKEN' : 'OK'))));
      writeBatchReport();
    }
  }

  function writeBatchReport() {
    const done = allResults.filter(Boolean);
    const K = done.length, N = tenants.length;
    const siteErrors = done.filter(r => r.siteError);
    const noWidget = done.filter(r => !r.siteError && r.widgetFound === false);
    const withBroken = done.filter(r => !r.siteError && r.widgetFound && (r.links || []).some(l => l.status === 'STILL_BROKEN' || l.status === 'OTHER_FAIL'));
    const fixedOk = done.filter(r => !r.siteError && r.widgetFound && (r.links || []).length > 0 && !(r.links || []).some(l => l.status === 'STILL_BROKEN' || l.status === 'OTHER_FAIL'));

    let md = `# Batch report — Recheck link Chuyên mục THCS (STT ${STT_FROM}-${STT_TO})\n\n`;
    md += `- Bắt đầu: ${batchStart.toISOString()}\n`;
    md += `- Cập nhật lần cuối: ${new Date().toISOString()}\n`;
    md += `- Tổng số site trong batch: ${N}\n- Đã chạy xong: ${K}/${N}\n`;
    md += `- Bug ĐÃ FIX (toàn bộ link FIXED/PASS_NO_BUG): ${fixedOk.length}/${K}\n`;
    md += `- Bug VẪN CÒN (≥1 link STILL_BROKEN/OTHER_FAIL): ${withBroken.length}/${K}\n`;
    md += `- Không có widget (SKIPPED): ${noWidget.length}/${K}\n`;
    md += `- Lỗi tải trang (SITE_ERROR): ${siteErrors.length}/${K}\n\n`;

    md += `## Site vẫn còn bug\n\n`;
    for (const r of withBroken) {
      md += `### ${r.stt} — ${hostFromUrl(r.baseUrl)}\n`;
      for (const l of (r.links || [])) if (l.status === 'STILL_BROKEN' || l.status === 'OTHER_FAIL') md += `- Link còn lỗi: ${l.url} — ${l.status} — ${l.message}\n`;
      if (r._resultFile) md += `- Result file: \`${r._resultFile}\`\n`;
      md += `\n`;
    }
    md += `## Site đã fix (chỉ liệt kê gọn)\n\n` + fixedOk.map(r => hostFromUrl(r.baseUrl)).join(', ') + `\n\n`;
    md += `## Site không có widget Chuyên mục (SKIPPED)\n\n` + noWidget.map(r => hostFromUrl(r.baseUrl)).join(', ') + `\n\n`;
    if (siteErrors.length) {
      md += `## Site lỗi tải trang\n\n`;
      for (const r of siteErrors) md += `- ${r.stt} — ${hostFromUrl(r.baseUrl)}: ${r.siteError}\n`;
      md += `\n`;
    }
    fs.writeFileSync(batchReportPath, md, 'utf8');
  }

  await Promise.all(Array.from({ length: siteConcurrency }, siteWorker));
  writeBatchReport();
  console.log('BATCH REPORT: ' + batchReportPath);
}

main();
