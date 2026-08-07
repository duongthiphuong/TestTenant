// Step 03 (crawl menu công khai) + Step 04 (chân trang) + Step 05 (xác định theme) của
// PROMPT-etp-mamnon-smoke.md, cho 1 danh sách BASE_URL, bằng Node fetch() thuần (không browser).
//
// Lý do dùng fetch thay vì browser_snapshot sau login (như PROMPT mô tả): nội dung menu công
// khai + footer không đổi theo trạng thái đăng nhập, fetch song song nhanh hơn nhiều so với
// browser khi chạy >100 tenant. Nếu nghi ngờ 1 site có menu khác nhau giữa anonymous/logged-in,
// verify lại thủ công qua browser_snapshot.
//
// Usage:
//   node --use-system-ca crawl_public.js <urls.json> [output.json]
//     urls.json = mảng string BASE_URL, vd ["https://mnyenlo.langson.edu.vn/", ...]
//     --use-system-ca BẮT BUỘC để fetch() tin cậy chain cert *.langson.edu.vn
//
// Output ghi theo key = host (không dùng STT như prompts/etp-smoke, vì schema RESULT FILE của
// PROMPT-etp-mamnon-smoke.md không có field "stt", CAP_HOC được khai trực tiếp trong CONFIG.TENANTS
// của compile_and_report.js).

const fs = require('fs');
const path = require('path');

const [, , urlsJsonPath, outPathArg] = process.argv;
if (!urlsJsonPath) {
  console.error('Usage: node --use-system-ca crawl_public.js <urls.json> [output.json]');
  process.exit(1);
}
const outPath = outPathArg || path.join(process.cwd(), `crawl_results_${Date.now()}.json`);
const urls = JSON.parse(fs.readFileSync(urlsJsonPath, 'utf8')).map(u => (u.endsWith('/') ? u : u + '/'));

const errorPatterns = ["404", "500", "Internal Server", "Page not found", "không tìm thấy trang", "Access Denied", "không có quyền"];
const binaryExt = /\.(jpg|jpeg|png|gif|webp|svg|pdf|docx?|xlsx?|pptx?)(\?|$)/i;
const CRAWL_MAX_LINKS = 25; // đồng bộ với CRAWL_MAX_LINKS trong INPUT của PROMPT

function fetchWithTimeout(url, ms) {
  const controller = new AbortController();
  const t = setTimeout(() => controller.abort(), ms);
  return fetch(url, { signal: controller.signal }).finally(() => clearTimeout(t));
}

async function fetchCheck(url) {
  try {
    const resp = await fetchWithTimeout(url, 5000);
    let matched = null;
    if (!binaryExt.test(url)) {
      try { const text = await resp.text(); matched = errorPatterns.find(p => text.slice(0, 500).includes(p)) || null; } catch (e) {}
    }
    const fail = resp.status === 404 || resp.status === 500 || !!matched;
    return { status: resp.status, fail, message: matched ? ('matched: ' + matched) : ('HTTP ' + resp.status) };
  } catch (e) {
    return { status: 0, fail: true, message: 'fetch error/timeout: ' + (e && e.message) };
  }
}

// Footer selector theo selectors.etp-mamnon.json: "footerSiteTitle": "h3.mamnon-footer__site-title".
function extractFooterHtml(html) {
  const markerIdx = html.search(/<footer\b|class="[^"]*mamnon-footer[^"]*"|class="[^"]*etp-footer[^"]*"/);
  if (markerIdx === -1) return '';
  let end = html.indexOf('</footer>', markerIdx);
  if (end === -1) end = Math.min(html.length, markerIdx + 6000);
  return html.slice(markerIdx, end);
}

function extractLinks(html, baseUrl) {
  const anchorRe = /<a\b[^>]*href="([^"]+)"[^>]*>/g;
  const internal = [];
  const external = [];
  let m;
  while ((m = anchorRe.exec(html)) !== null) {
    const href = m[1];
    if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('javascript:')) continue;
    let abs;
    try { abs = new URL(href, baseUrl).href; } catch (e) { continue; }
    if (abs.startsWith(new URL(baseUrl).origin)) { if (!internal.includes(abs)) internal.push(abs); }
    else if (!external.some(e => e.url === abs)) external.push({ url: abs, hrefValid: /^https?:\/\//.test(href) });
  }
  return { internal, external };
}

async function checkLinks(urlsList) {
  const capped = urlsList.slice(0, CRAWL_MAX_LINKS);
  const results = new Array(capped.length);
  let idx = 0;
  async function worker() {
    while (idx < capped.length) {
      const myIdx = idx++;
      const r = await fetchCheck(capped[myIdx]);
      results[myIdx] = { url: capped[myIdx], status: r.fail ? 'FAIL' : 'PASS', message: r.message };
    }
  }
  await Promise.all(Array.from({ length: Math.min(4, capped.length || 1) }, worker));
  return { checked: results, truncated: urlsList.length > CRAWL_MAX_LINKS, totalFound: urlsList.length };
}

async function processSite(baseUrl) {
  const host = new URL(baseUrl).host;
  try {
    const resp = await fetchWithTimeout(baseUrl, 10000);
    const html = await resp.text();
    const bodyClassMatch = /<body[^>]*class="([^"]*)"/.exec(html);
    const detectedTheme = bodyClassMatch ? bodyClassMatch[1] : null;

    const footerHtml = extractFooterHtml(html);
    const { internal: navInternal, external: navExternal } = extractLinks(html, baseUrl);
    const { internal: footerInternal } = extractLinks(footerHtml, baseUrl);
    const footerSet = new Set(footerInternal);
    // Step 03 không tính lại link đã thuộc footer (Step 04 tính riêng), tránh đếm trùng.
    const menuOnlyInternal = navInternal.filter(u => !footerSet.has(u));

    const step03 = await checkLinks(menuOnlyInternal);
    const step04 = await checkLinks(footerInternal);

    return {
      host, baseUrl, detectedTheme,
      step03_crawl_public_menu: { ...step03, externalLinks: navExternal, externalInvalid: navExternal.filter(e => !e.hrefValid) },
      step04_footer: step04
    };
  } catch (e) {
    return { host, baseUrl, siteError: 'homepage fetch failed: ' + (e && e.message) };
  }
}

async function main() {
  const out = {};
  let idx = 0;
  const siteConcurrency = 6;
  async function siteWorker() {
    while (idx < urls.length) {
      const myIdx = idx++;
      const r = await processSite(urls[myIdx]);
      out[r.host] = r;
      console.log(`[${myIdx + 1}/${urls.length}] ${r.host} done`);
    }
  }
  await Promise.all(Array.from({ length: siteConcurrency }, siteWorker));
  fs.writeFileSync(outPath, JSON.stringify(out, null, 2), 'utf8');
  console.log('DONE. Written to ' + outPath);
}
main();
