const js = await (await fetch('https://mymeeting.vn/assets/index-B_4l8gBv.js')).text();
const hits = new Set();
for (const re of [/path:"([^"]+)"/g, /path:'([^']+)'/g, /to:"(\/[^"]+)"/g]) {
  for (const m of js.matchAll(re)) hits.add(m[1]);
}
console.log([...hits].sort().join('\n'));
