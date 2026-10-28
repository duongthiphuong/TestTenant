const html = await (await fetch('https://mymeeting.vn/')).text();
const srcs = [...html.matchAll(/src="([^"]+)"/g)].map((m) => m[1]);
console.log('scripts', srcs.join('\n'));
const jsUrl = new URL(srcs.find((s) => s.includes('index') || s.endsWith('.js')) || srcs[0], 'https://mymeeting.vn/').href;
console.log('fetch', jsUrl);
const js = await (await fetch(jsUrl)).text();
console.log('js bytes', js.length);
const paths = new Set();
for (const m of js.matchAll(/["'](\/[a-z0-9][a-z0-9\-/_]{1,80})["']/gi)) {
  const p = m[1];
  if (p.includes('.') || p.startsWith('/api') || p.startsWith('/assets')) continue;
  paths.add(p);
}
console.log([...paths].sort().join('\n'));
