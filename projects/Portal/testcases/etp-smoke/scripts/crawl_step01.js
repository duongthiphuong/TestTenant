// Step 01 (PROMPT-etp-smoke.md) — crawl toàn bộ link nội bộ ở trang public (menu, footer...)
// của 1 danh sách tenant bằng Node fetch() thuần, KHÔNG dùng browser.
//
// Lý do dùng Node fetch thay vì browser_evaluate: fetch song song nhiều tenant trong browser
// context hay bị server rate-limit, gây lỗi "signal is aborted without reason" hàng loạt.
//
// Bỏ qua (không check) các link nằm trong widget "Chuyên mục" (class chứa thcs-category-nav-widget
// hoặc data-portal-flow-widget-type=EtpThcsCategoryNavWidget) — đây là KNOWN ISSUE bug lặp path
// riêng, có prompt/script recheck riêng ở prompts/chuyen-muc-thcs/.
//
// Usage:
//   node --use-system-ca crawl_step01.js <tenants.json> <sttFrom> <sttTo> [output.json]
//     tenants.json = output của read_tenant_xlsx.js chạy trên Tenant_th.xlsx / Tenant_thcs.xlsx / ...
//                    (mảng object có field "STT" và "Link Portal mới")
//     --use-system-ca BẮT BUỘC để fetch() tin cậy chain cert của *.langson.edu.vn / auth.qchub.vn
//
// Lưu ý: nếu 1 STT trong khoảng bị thiếu cột "Link Portal mới" trong xlsx, nó sẽ KHÔNG xuất hiện
// trong output — phải tự suy ra URL từ cột "Domain" (vd. `https://{domain}.langson.edu.vn`),
// verify bằng page title, rồi bổ sung thủ công vào danh sách trước khi chạy step 02-07.

const fs = require('fs');
const path = require('path');

const [, , tenantsJsonPath, sttFromArg, sttToArg, outPathArg] = process.argv;
if (!tenantsJsonPath || !sttFromArg || !sttToArg) {
  console.error('Usage: node --use-system-ca crawl_step01.js <tenants.json> <sttFrom> <sttTo> [output.json]');
  process.exit(1);
}
const sttFrom = Number(sttFromArg);
const sttTo = Number(sttToArg);
const outPath = outPathArg || path.join(process.cwd(), `step01_results_${sttFrom}_${sttTo}.json`);

const allTenants = JSON.parse(fs.readFileSync(tenantsJsonPath, 'utf8'));
const tenants = allTenants
  .map(t => ({ stt: Number(t.STT), url: (t['Link Portal mới'] || '').trim() }))
  .filter(t => t.stt >= sttFrom && t.stt <= sttTo && t.url)
  .map(t => ({ stt: t.stt, url: t.url.endsWith('/') ? t.url : t.url + '/' }));

const errorPatterns = ["404", "500", "Internal Server", "Page not found", "không tìm thấy trang", "Access Denied", "không có quyền"];
const binaryExt = /\.(jpg|jpeg|png|gif|webp|svg|pdf|docx?|xlsx?|pptx?)(\?|$)/i;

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

function extractWidgetRange(html) {
  const markerIdx = html.search(/class="[^"]*thcs-category-nav-widget[^"]*"|data-portal-flow-widget-type="EtpThcsCategoryNavWidget"/);
  if (markerIdx === -1) return null;
  let sectionStart = html.lastIndexOf('<section', markerIdx);
  if (sectionStart === -1) sectionStart = markerIdx;
  let sectionEnd = html.indexOf('</section>', markerIdx);
  if (sectionEnd === -1) sectionEnd = Math.min(html.length, markerIdx + 4000);
  return [sectionStart, sectionEnd + 10];
}

async function processSite(stt, baseUrl) {
  try {
    const resp = await fetchWithTimeout(baseUrl, 10000);
    const html = await resp.text();
    const bodyClassMatch = /<body[^>]*class="([^"]*)"/.exec(html);
    const bodyClass = bodyClassMatch ? bodyClassMatch[1] : null;
    const widgetRange = extractWidgetRange(html);
    const anchorRe = /<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g;
    const internal = [];
    const external = [];
    const widgetSkipped = [];
    let m;
    while ((m = anchorRe.exec(html)) !== null) {
      const href = m[1];
      if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('javascript:')) continue;
      let abs;
      try { abs = new URL(href, baseUrl).href; } catch (e) { continue; }
      const isInWidget = widgetRange && m.index >= widgetRange[0] && m.index < widgetRange[1];
      if (isInWidget) { if (!widgetSkipped.some(w => w.url === abs)) widgetSkipped.push({ url: abs }); continue; }
      if (abs.startsWith(new URL(baseUrl).origin)) { if (!internal.includes(abs)) internal.push(abs); }
      else { if (!external.some(e => e.url === abs)) external.push({ url: abs, hrefValid: /^https?:\/\//.test(href) }); }
    }
    const results = new Array(internal.length);
    let idx = 0;
    const concurrency = 4;
    async function worker() {
      while (idx < internal.length) {
        const myIdx = idx++;
        const url = internal[myIdx];
        const r = await fetchCheck(url);
        results[myIdx] = { url, status: r.status, result: r.fail ? 'FAIL' : 'PASS', message: r.message };
      }
    }
    await Promise.all(Array.from({ length: Math.min(concurrency, internal.length || 1) }, worker));
    return {
      stt, baseUrl, bodyClass,
      totalInternal: internal.length,
      failCount: results.filter(r => r.result === 'FAIL').length,
      checkedLinksFail: results.filter(r => r.result === 'FAIL'),
      externalLinks: external,
      externalInvalid: external.filter(e => !e.hrefValid),
      widgetSkippedCount: widgetSkipped.length
    };
  } catch (e) {
    return { stt, baseUrl, siteError: 'homepage fetch failed: ' + (e && e.message) };
  }
}

async function main() {
  const results = new Array(tenants.length);
  let idx = 0;
  const siteConcurrency = 6;
  async function siteWorker() {
    while (idx < tenants.length) {
      const myIdx = idx++;
      const t = tenants[myIdx];
      results[myIdx] = await processSite(t.stt, t.url);
      console.log(`[${myIdx + 1}/${tenants.length}] STT${t.stt} done`);
    }
  }
  await Promise.all(Array.from({ length: siteConcurrency }, siteWorker));
  const byStt = {};
  for (const r of results) byStt[r.stt] = r;
  fs.writeFileSync(outPath, JSON.stringify(byStt, null, 2), 'utf8');
  console.log('DONE. Written to ' + outPath);
}
main();
