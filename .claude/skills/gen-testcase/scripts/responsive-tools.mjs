#!/usr/bin/env node
/**
 * Công cụ hỗ trợ thiết kế case responsive cho gen-testcase (references/responsive-testing.md).
 * Không chạy test và không gán kết quả Passed/Failed.
 *
 *   node responsive-tools.mjs selftest
 *   node responsive-tools.mjs profiles
 *   node responsive-tools.mjs viewport --physical 1920x1080 --os 125 --zoom 150 [--chrome 130]
 *   node responsive-tools.mjs pairwise --in params.json
 *   node responsive-tools.mjs matrix --in coverage.json [--out matrix.md]
 *
 * params.json:   { "params": { "viewport": ["375", "768"], "browser": ["Chrome", "Safari"] },
 *                  "exclude": [{ "viewport": "375", "browser": "Safari" }] }
 * coverage.json: { "rows": [{ "screen", "category", "tier", "condition", "tcIds": [], "status", "note" }] }
 */
import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';

export const CATEGORIES = [
  'Viewport', 'Mobile Platform', 'Zoom & Scaling', 'Orientation',
  'Layout & Content', 'Interaction', 'Visual Regression', 'Breakpoint',
];
export const TIERS = ['Mandatory', 'Recommended', 'Advanced'];
const STATUSES = ['Covered', 'Partial', 'Not covered', 'Pending'];

export const PROFILES = [
  { id: 'laptop12', group: 'Laptop', inch: 12, physical: [1366, 768], os: 100 },
  { id: 'laptop13', group: 'Laptop', inch: 13, physical: [1920, 1080], os: 150 },
  { id: 'laptop13mac', group: 'Laptop', inch: 13, physical: [2560, 1600], os: 200 },
  { id: 'laptop14', group: 'Laptop', inch: 14, physical: [1920, 1080], os: 125 },
  { id: 'laptop15', group: 'Laptop', inch: 15.6, physical: [1920, 1080], os: 100 },
  { id: 'laptop16', group: 'Laptop', inch: 16, physical: [2560, 1600], os: 150 },
  { id: 'mobile320', group: 'Mobile', css: [320, 568] },
  { id: 'mobile360', group: 'Mobile', css: [360, 740] },
  { id: 'mobile375', group: 'Mobile', css: [375, 812] },
  { id: 'mobile390', group: 'Mobile', css: [390, 844] },
  { id: 'mobile430', group: 'Mobile', css: [430, 932] },
  { id: 'tablet768', group: 'Tablet', css: [768, 1024] },
  { id: 'tablet800', group: 'Tablet', css: [800, 1280] },
  { id: 'tablet1024', group: 'Tablet', css: [1024, 768] },
  { id: 'desktop1366', group: 'Desktop', css: [1366, 768] },
  { id: 'desktop1920', group: 'Desktop', css: [1920, 1080] },
];

/** Ước lượng CSS viewport. `chrome` là chiều cao (CSS px ở zoom 100%) của thanh tác vụ + thanh trình duyệt. */
export function cssViewport({ width, height, os = 100, zoom = 100, chrome = 0 }) {
  for (const [k, v] of Object.entries({ width, height, os, zoom })) {
    if (!Number.isFinite(v) || v <= 0) throw new Error(`Giá trị ${k} không hợp lệ: ${v}`);
  }
  const logicalW = width / (os / 100);
  const logicalH = height / (os / 100) - chrome;
  if (logicalH <= 0) throw new Error('chrome lớn hơn chiều cao màn hình');
  return {
    width: Math.round(logicalW / (zoom / 100)),
    height: Math.round(logicalH / (zoom / 100)),
    devicePixelRatio: +((os / 100) * (zoom / 100)).toFixed(4),
  };
}

export function breakpointPoints(bp) {
  if (!Number.isInteger(bp) || bp <= 1) throw new Error(`Breakpoint không hợp lệ: ${bp}`);
  return [bp - 1, bp, bp + 1];
}

/** Pairwise tham lam, tất định. */
export function pairwise(params, exclude = []) {
  const keys = Object.keys(params);
  if (keys.length < 2) throw new Error('Pairwise cần ít nhất 2 tham số');
  for (const k of keys) if (!params[k]?.length) throw new Error(`Tham số ${k} rỗng`);
  const total = keys.reduce((n, k) => n * params[k].length, 1);
  if (total > 20000) throw new Error(`Không gian tổ hợp quá lớn (${total}); hãy gom lớp EP trước`);

  let combos = [{}];
  for (const k of keys) combos = combos.flatMap((c) => params[k].map((v) => ({ ...c, [k]: v })));
  combos = combos.filter((c) => !exclude.some((ex) => Object.entries(ex).every(([k, v]) => c[k] === v)));

  const pairsOf = (c) => {
    const out = [];
    for (let i = 0; i < keys.length; i++)
      for (let j = i + 1; j < keys.length; j++)
        out.push(JSON.stringify([keys[i], c[keys[i]], keys[j], c[keys[j]]]));
    return out;
  };
  const withPairs = combos.map((c) => ({ c, p: pairsOf(c) }));
  const remaining = new Set(withPairs.flatMap((x) => x.p));
  const chosen = [];
  while (remaining.size) {
    let best = null;
    let bestScore = 0;
    for (const x of withPairs) {
      const s = x.p.reduce((n, p) => n + (remaining.has(p) ? 1 : 0), 0);
      if (s > bestScore) { best = x; bestScore = s; }
    }
    chosen.push(best.c);
    for (const p of best.p) remaining.delete(p);
  }
  return { fullCount: combos.length, cases: chosen };
}

const cell = (v) => String(v ?? '').replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');

export function buildMatrix(rows) {
  if (!Array.isArray(rows)) throw new Error('Thiếu mảng rows');
  const norm = rows.map((r, i) => {
    if (!CATEGORIES.includes(r.category)) throw new Error(`Dòng ${i + 1}: category không hợp lệ "${r.category}"`);
    if (!TIERS.includes(r.tier)) throw new Error(`Dòng ${i + 1}: tier không hợp lệ "${r.tier}"`);
    const ids = r.tcIds ?? [];
    let status = r.status ?? (ids.length ? 'Covered' : 'Not covered');
    const isNA = /^N\/A\b/.test(status);
    if (!isNA && !STATUSES.includes(status)) throw new Error(`Dòng ${i + 1}: status không hợp lệ "${status}"`);
    if (isNA && !r.note && !/N\/A\s*[—-]\s*\S/.test(status)) throw new Error(`Dòng ${i + 1}: N/A phải có lý do`);
    if (!ids.length && (status === 'Covered' || status === 'Partial')) status = 'Not covered';
    return { ...r, ids, status, isNA };
  });

  const lines = [
    '### Responsive Coverage Matrix', '',
    '| Màn / Luồng | Category | Tier | Điều kiện | TC IDs | Trạng thái |',
    '|---|---|---|---|---|---|',
    ...norm.map((r) => `| ${[r.screen, r.category, r.tier, r.condition, r.ids.join(', ') || '—',
      r.note ? `${r.status} — ${r.note}` : r.status].map(cell).join(' | ')} |`),
    '', '#### Tổng theo chiều', '',
    '| Category | Số case | Covered | Partial | Pending | Not covered |',
    '|---|---|---|---|---|---|',
  ];
  for (const c of CATEGORIES) {
    const rs = norm.filter((r) => r.category === c);
    const n = (s) => rs.filter((r) => r.status === s).length;
    const ids = new Set(rs.flatMap((r) => r.ids));
    lines.push(`| ${c} | ${ids.size} | ${n('Covered')} | ${n('Partial')} | ${n('Pending')} | ${n('Not covered')} |`);
  }

  const gaps = [];
  for (const c of CATEGORIES) if (!norm.some((r) => r.category === c)) gaps.push(`Chiều ${c}: chưa có dòng nào trong ma trận`);
  for (const r of norm) {
    if (r.isNA) continue;
    if (r.status === 'Not covered' || r.status === 'Partial' || r.status === 'Pending')
      gaps.push(`[${r.tier}] ${r.screen} · ${r.category} · ${r.condition ?? ''}: ${r.status}${r.note ? ` — ${r.note}` : ''}`);
  }
  lines.push('', '### Responsive Gap', '', ...(gaps.length ? gaps.map((g) => `- ${g}`) : ['Không có']));
  return { markdown: lines.join('\n') + '\n', gaps };
}

function selftest() {
  assert.deepEqual(cssViewport({ width: 1920, height: 1080, os: 125 }), { width: 1536, height: 864, devicePixelRatio: 1.25 });
  assert.deepEqual(cssViewport({ width: 1920, height: 1080, os: 150, zoom: 150 }), { width: 853, height: 480, devicePixelRatio: 2.25 });
  assert.equal(cssViewport({ width: 1920, height: 1080, os: 150, chrome: 130 }).height, 590);
  assert.throws(() => cssViewport({ width: 0, height: 100 }));
  assert.deepEqual(breakpointPoints(768), [767, 768, 769]);

  const params = { vp: ['320', '768', '1366'], br: ['Chrome', 'Safari', 'Edge'], zoom: [100, 125, 150] };
  const exclude = [{ vp: '320', br: 'Edge' }];
  const { fullCount, cases } = pairwise(params, exclude);
  assert.equal(fullCount, 24);
  assert.ok(cases.length < fullCount);
  assert.ok(!cases.some((c) => c.vp === '320' && c.br === 'Edge'));
  for (const vp of params.vp) for (const zoom of params.zoom) assert.ok(cases.some((c) => c.vp === vp && c.zoom === zoom));
  for (const br of params.br) for (const zoom of params.zoom) assert.ok(cases.some((c) => c.br === br && c.zoom === zoom));
  for (const vp of params.vp) for (const br of params.br) {
    if (vp === '320' && br === 'Edge') continue;
    assert.ok(cases.some((c) => c.vp === vp && c.br === br));
  }

  const m = buildMatrix([
    { screen: 'Đăng nhập', category: 'Viewport', tier: 'Mandatory', condition: '1366', tcIds: ['DN_01'] },
    { screen: 'Đăng nhập', category: 'Orientation', tier: 'Mandatory', condition: 'Xoay', tcIds: [], status: 'Covered' },
    { screen: 'Đăng nhập', category: 'Visual Regression', tier: 'Recommended', status: 'N/A', note: 'chưa có Figma' },
  ]);
  assert.ok(m.gaps.some((g) => g.includes('Orientation') && g.includes('Not covered')));
  assert.ok(m.gaps.some((g) => g.includes('Breakpoint')));
  assert.ok(!m.gaps.some((g) => g.includes('Visual Regression')));
  assert.throws(() => buildMatrix([{ category: 'X', tier: 'Mandatory' }]));
  assert.throws(() => buildMatrix([{ category: 'Viewport', tier: 'Mandatory', status: 'N/A' }]));
  console.log('selftest OK');
}

function arg(name, fallback) {
  const i = process.argv.indexOf(name);
  return i >= 0 && process.argv[i + 1] !== undefined ? process.argv[i + 1] : fallback;
}
const readJson = () => {
  const p = arg('--in');
  if (!p) throw new Error('Thiếu --in <file.json>');
  return JSON.parse(readFileSync(p, 'utf8').replace(/^\uFEFF/, ''));
};

const cmd = process.argv[2];
try {
  if (cmd === 'selftest') selftest();
  else if (cmd === 'profiles') {
    console.log(JSON.stringify(PROFILES.map((p) => {
      if (p.css) return { ...p, css: { width: p.css[0], height: p.css[1] } };
      return { ...p, logical: cssViewport({ width: p.physical[0], height: p.physical[1], os: p.os }) };
    }), null, 2));
  } else if (cmd === 'viewport') {
    const [width, height] = String(arg('--physical', '')).toLowerCase().split(/[x×]/).map(Number);
    console.log(JSON.stringify(cssViewport({
      width, height, os: Number(arg('--os', 100)), zoom: Number(arg('--zoom', 100)), chrome: Number(arg('--chrome', 0)),
    })));
  } else if (cmd === 'pairwise') {
    const j = readJson();
    console.log(JSON.stringify(pairwise(j.params, j.exclude), null, 2));
  } else if (cmd === 'matrix') {
    const { markdown } = buildMatrix(readJson().rows);
    const out = arg('--out');
    if (out) { writeFileSync(out, markdown); console.log(`Đã ghi ${out}`); } else process.stdout.write(markdown);
  } else {
    console.error('Dùng: selftest | profiles | viewport | pairwise | matrix');
    process.exit(1);
  }
} catch (e) {
  console.error(e.message);
  process.exit(1);
}
