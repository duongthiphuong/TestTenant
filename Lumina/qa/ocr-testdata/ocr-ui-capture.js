'use strict';
/**
 * Chụp + lấy hết nội dung panel «Kết quả khối».
 * Panel cuộn NỘI BỘ — element.screenshot() / fullPage chỉ ra phần đang hiện.
 * Cách đúng: tìm scroller thật → kéo hết để load → chụp từng khung (ghép -p2 -p3).
 */

const fs = require('fs');
const path = require('path');

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function clickChunkPagers(page) {
  for (let i = 0; i < 25; i++) {
    const scope = page.locator('[data-ocr-scroll="1"]');
    const more = scope.getByRole('button', { name: /tải thêm|xem thêm|load more|hiện thêm/i });
    const next = scope.getByRole('button', { name: /sau|next|›|»/i });
    const btn = (await more.count()) > 0 ? more.first() : (await next.count()) > 0 ? next.first() : null;
    if (!btn || (await btn.isDisabled().catch(() => true))) break;
    if (!(await btn.isVisible().catch(() => false))) break;
    await btn.click().catch(() => {});
    await sleep(400);
  }
}

/** Gắn data-ocr-scroll lên scroller thật (scrollHeight > clientHeight) trong cột Kết quả khối. */
async function markChunksPanel(page) {
  return page.evaluate(() => {
    document.querySelectorAll('[data-ocr-scroll]').forEach((el) => el.removeAttribute('data-ocr-scroll'));
    const vw = window.innerWidth;

    function overflowY(el) {
      const st = getComputedStyle(el);
      return `${st.overflowY || ''} ${st.overflow || ''}`;
    }
    function extra(el) {
      return (el.scrollHeight || 0) - (el.clientHeight || 0);
    }
    function isScroller(el) {
      return extra(el) > 16 && /(auto|scroll|overlay)/.test(overflowY(el));
    }

    const heading = [...document.querySelectorAll('h1,h2,h3,h4,div,span,p,label')].find((n) => {
      const t = (n.textContent || '').trim();
      return t === 'Kết quả khối' || /^Kết quả khối$/i.test(t);
    });

    let root = null;
    if (heading) {
      let p = heading.parentElement;
      for (let i = 0; i < 10 && p; i++) {
        const r = p.getBoundingClientRect();
        if (r.width > 240 && r.height > 160) {
          root = p;
          break;
        }
        p = p.parentElement;
      }
    }

    const pool = root
      ? [root, ...root.querySelectorAll('div, section, article, ul, ol, main')]
      : [...document.querySelectorAll('div, section, article, ul, ol, main')];

    let best = null;
    for (const el of pool) {
      const r = el.getBoundingClientRect();
      if (r.width < 180 || r.height < 48) continue;
      if (!root && r.left < vw * 0.28) continue;
      if (!isScroller(el)) continue;
      const score = extra(el) * 10 + r.width;
      if (!best || score > best.score) best = { el, score, extra: extra(el), sh: el.scrollHeight, ch: el.clientHeight };
    }

    if (!best) {
      for (const el of pool) {
        const r = el.getBoundingClientRect();
        if (r.width < 220 || r.height < 80) continue;
        if (!root && r.left < vw * 0.28) continue;
        const score = r.height * r.width;
        if (!best || score > best.score) best = { el, score, extra: extra(el), sh: el.scrollHeight, ch: el.clientHeight };
      }
    }

    if (!best) return { ok: false };
    best.el.setAttribute('data-ocr-scroll', '1');
    return { ok: true, extra: best.extra, sh: best.sh, ch: best.ch };
  });
}

async function expandChunksPanel(page) {
  await page.getByText(/Kết quả khối/i).first().waitFor({ state: 'visible', timeout: 12000 }).catch(() => {});
  await sleep(800);
  let found = null;
  for (let i = 0; i < 6; i++) {
    found = await markChunksPanel(page);
    if (found && found.ok) break;
    await sleep(500);
  }
  if (!found || !found.ok) return { ok: false, text: '', scrollHeight: 0, clientHeight: 0 };

  await clickChunkPagers(page);

  const meta = await page.evaluate(async () => {
    const el = document.querySelector('[data-ocr-scroll="1"]');
    if (!el) return { ok: false, text: '', scrollHeight: 0, clientHeight: 0 };
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    let last = -1;
    for (let i = 0; i < 50; i++) {
      el.scrollTop = el.scrollHeight;
      await wait(160);
      if (el.scrollHeight === last) break;
      last = el.scrollHeight;
    }
    el.scrollTop = 0;
    await wait(120);
    return {
      ok: true,
      text: el.innerText || '',
      scrollHeight: el.scrollHeight,
      clientHeight: el.clientHeight,
    };
  });
  return meta;
}

/**
 * Chụp hết panel bằng cách cuộn từng khung (không tin overflow:visible).
 * Trả { shots, uiText, scrollHeight, clientHeight }.
 */
async function captureChunksPanel(page, outPath) {
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  const meta = await expandChunksPanel(page);
  const shots = [];
  const target = page.locator('[data-ocr-scroll="1"]').first();

  if ((await target.count()) === 0) {
    await page.screenshot({ path: outPath, fullPage: true });
    shots.push(outPath);
    return { shots, uiText: meta.text || '', scrollHeight: meta.scrollHeight || 0, clientHeight: meta.clientHeight || 0 };
  }

  const sh = meta.scrollHeight || 0;
  const ch = meta.clientHeight || 0;
  const needsStitch = sh > ch + 24;

  if (!needsStitch) {
    await target.screenshot({ path: outPath }).catch(async () => {
      await page.screenshot({ path: outPath, fullPage: true });
    });
    shots.push(outPath);
    return { shots, uiText: meta.text || '', scrollHeight: sh, clientHeight: ch };
  }

  const step = Math.max(280, ch - 64);
  let top = 0;
  let part = 1;
  const ext = path.extname(outPath);
  const base = outPath.slice(0, -ext.length);
  while (top < sh && part <= 30) {
    await page.evaluate((y) => {
      const el = document.querySelector('[data-ocr-scroll="1"]');
      if (el) el.scrollTop = y;
    }, top);
    await sleep(220);
    const p = part === 1 ? outPath : `${base}-p${part}${ext}`;
    await target.screenshot({ path: p }).catch(async () => {
      await page.screenshot({ path: p });
    });
    shots.push(p);
    if (top + ch >= sh - 8) break;
    top += step;
    part++;
  }
  await page.evaluate(() => {
    const el = document.querySelector('[data-ocr-scroll="1"]');
    if (el) el.scrollTop = 0;
  });
  return { shots, uiText: meta.text || '', scrollHeight: sh, clientHeight: ch };
}

async function fetchAllChunks(api, base, datasetId, docId) {
  const templates = [
    `${base}/api/v1/datasets/${datasetId}/documents/${docId}/chunks?page=PAGE&page_size=200`,
    `${base}/api/v1/datasets/${datasetId}/chunks?document_id=${docId}&page=PAGE&page_size=200`,
  ];
  for (const tpl of templates) {
    const all = [];
    for (let p = 1; p <= 50; p++) {
      const res = await api.get(tpl.replace('PAGE', String(p)));
      const body = await res.json().catch(() => ({}));
      if (res.status() !== 200 || body?.code !== 0) break;
      const chunk = body?.data?.chunks || (Array.isArray(body?.data) ? body.data : []);
      all.push(...chunk);
      const total = Number(body?.data?.total || body?.data?.total_chunks || 0);
      if (chunk.length < 200) break;
      if (total && all.length >= total) break;
    }
    const text = all.map((c) => c.content_with_weight || c.content || c.text || '').filter(Boolean).join('\n');
    if (text.trim()) return { ok: true, text, chunkCount: all.length };
  }
  return { ok: false, text: '', chunkCount: 0 };
}

module.exports = { captureChunksPanel, expandChunksPanel, fetchAllChunks };
