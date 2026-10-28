const js = await (await fetch('https://mymeeting.vn/assets/SettingsPage-CMFAylOQ.js')).text();
for (const needle of ['knowledge', 'KB', 'Người dùng', 'người dùng', 'diariz', 'overlap', 'nhật ký', 'audit']) {
  let from = 0;
  let n = 0;
  const low = js.toLowerCase();
  const key = needle.toLowerCase();
  while (n < 3) {
    const i = low.indexOf(key, from);
    if (i < 0) break;
    console.log('\n--', needle, i);
    console.log(js.slice(Math.max(0, i - 160), i + 220).replace(/\s+/g, ' '));
    from = i + needle.length;
    n++;
  }
}
