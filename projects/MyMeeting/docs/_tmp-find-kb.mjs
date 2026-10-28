const js = await (await fetch('https://mymeeting.vn/assets/index-B_4l8gBv.js')).text();
for (const needle of ['diarization-overlap', 'settings/kb', 'finetune/settings', 'assistant', 'Identity']) {
  const i = js.indexOf(needle);
  console.log('\n==', needle, i);
  if (i >= 0) console.log(js.slice(i - 120, i + 200));
}
const td = await (await fetch('https://mymeeting.vn/assets/TaskDetail-CWZ3wje_.js')).text();
for (const needle of ['Trợ lý', 'trợ lý', 'assistant', 'Biên bản', 'dạng sóng', 'độ tin cậy', 'Gộp', 'Tách']) {
  const i = td.indexOf(needle);
  console.log('task', needle, i >= 0);
}
