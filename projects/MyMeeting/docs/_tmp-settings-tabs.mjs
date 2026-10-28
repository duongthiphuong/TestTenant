const js = await (await fetch('https://mymeeting.vn/assets/SettingsPage-CMFAylOQ.js')).text();
const keys = [...js.matchAll(/key:"([^"]+)"/g)].map((m) => m[1]);
console.log('keys', [...new Set(keys)].join('\n'));
const labels = [...js.matchAll(/label:"([^"]+)"/g)].map((m) => m[1]);
console.log('\nlabels', [...new Set(labels)].join('\n'));
const vi = [...new Set([...js.matchAll(/"([^"\\]*[À-ỹ][^"\\]*)"/g)].map((m) => m[1]))];
console.log('\nVI count', vi.length);
for (const s of vi) {
  if (s.length < 90) console.log('-', s);
}
