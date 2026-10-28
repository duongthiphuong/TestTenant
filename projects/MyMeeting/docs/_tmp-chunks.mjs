const js = await (await fetch('https://mymeeting.vn/assets/index-B_4l8gBv.js')).text();
const chunks = [...js.matchAll(/assets\/([A-Za-z0-9_.-]+\.js)/g)].map((m) => m[1]);
const uniq = [...new Set(chunks)];
console.log('chunks', uniq.length);
console.log(uniq.slice(0, 80).join('\n'));
const around = ['sessions', 'settings', 'tasks', 'guide', 'notifications', 'task-board'];
for (const key of around) {
  const i = js.indexOf(`"${key}"`);
  console.log('\nKEY', key, i);
  if (i > 0) console.log(js.slice(i - 120, i + 300));
}
