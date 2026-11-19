const L = require('./w3-lib');
(async () => {
  const b = await L.chromium.launch({ headless: true, channel: 'msedge' }).catch(() => L.chromium.launch({ headless: true }));
  try {
    const s = await L.login(b, 'admin_A');
    console.log('OK', s.page.url());
    await s.ctx.close();
  } catch (e) {
    console.error('login fail', e.message);
    process.exitCode = 1;
  }
  await b.close();
})();
