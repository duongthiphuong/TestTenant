const res = await fetch('https://mymeeting.vn/config.json');
console.log('status', res.status);
console.log(await res.text());
const html = await (await fetch('https://mymeeting.vn/')).text();
console.log('---HTML---');
console.log(html.slice(0, 2500));
