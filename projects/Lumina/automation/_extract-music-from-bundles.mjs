import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const base = path.join(root, 'results', '_discover-tao-anh-2026-12-08T08-31-59');
const out = path.join(root, 'results', '_discover-tao-nhac-bundle-extract');
fs.mkdirSync(out, { recursive: true });

const service = fs.readFileSync(path.join(base, 'ai-studio-service.js'), 'utf8');
const locale = fs.readFileSync(path.join(base, 'locale-vi.js'), 'utf8');

const endpoints = new Set();
for (const m of service.matchAll(/[`'"](\/api\/v1\/ai-studio\/[^`'"]+)[`'"]/g)) endpoints.add(m[1]);
const musicish = [...endpoints].filter((e) => /music|audio|song|track|sound|mp3/i.test(e));
fs.writeFileSync(path.join(out, 'endpoints-all.txt'), [...endpoints].sort().join('\n'));
fs.writeFileSync(path.join(out, 'endpoints-musicish.txt'), musicish.join('\n') || '(none)');

// snippets around music/audio keywords in service
const snippets = [];
for (const k of ['music', 'audio', 'songs', 'tracks', 'mp3', 'instrumental', 'lyrics', 'genre', 'mood']) {
  let i = 0;
  let c = 0;
  const lower = service.toLowerCase();
  while ((i = lower.indexOf(k, i)) >= 0 && c < 8) {
    snippets.push({ k, i, text: service.slice(Math.max(0, i - 100), i + 180).replace(/\s+/g, ' ') });
    i += k.length;
    c++;
  }
}
fs.writeFileSync(path.join(out, 'service-snippets.json'), JSON.stringify(snippets, null, 2));

// extract music locale block
const mm = locale.match(/music:\{[\s\S]*?\},video:\{/);
const musicBlock = mm ? mm[0].slice(0, -7) : null;
fs.writeFileSync(path.join(out, 'locale-music.js'), musicBlock || 'NOT FOUND');

// related keys outside music block
const related = [];
for (const pat of [
  /quotaTime:"[^"]+"/,
  /aiStudioUnlimited:"[^"]+"/,
  /descriptionPlaceholder:"[^"]+"/,
  /optimizePrompt:"[^"]+"/,
  /voiceInput:"[^"]+"/,
  /attach:"[^"]+"/,
  /sampleLibrary:"[^"]+"/,
  /recentlyCreated:"[^"]+"/,
  /viewAll:"[^"]+"/,
  /createMusic:"[^"]+"/,
  /musicDesc:"[^"]+"/,
  /promptRequired:"[^"]+"/,
  /confirmDelete:"[^"]+"/,
  /historyEmpty:"[^"]+"/,
  /templates?:\{[\s\S]{0,500}/,
]) {
  const m = locale.match(pat);
  if (m) related.push(m[0].slice(0, 400));
}

// find studio hub card strings
for (const needle of ['Tạo nhạc', 'âm thanh', 'Sáng tác', 'media_type=music', 'media_type=audio']) {
  const i = locale.indexOf(needle);
  if (i >= 0) related.push({ needle, ctx: locale.slice(i - 40, i + 80) });
}

// search aiStudio section for music card
const studioIdx = locale.indexOf('aiStudio:');
fs.writeFileSync(
  path.join(out, 'locale-related.json'),
  JSON.stringify({ related, studioSnippet: studioIdx >= 0 ? locale.slice(studioIdx, studioIdx + 3500) : null }, null, 2)
);

console.log('endpoints', endpoints.size, 'musicish', musicish.length);
console.log('music locale', musicBlock ? musicBlock.length : 0);
console.log('out', out);
