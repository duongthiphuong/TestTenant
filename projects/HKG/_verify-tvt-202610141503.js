/** Kiểm và dọn đúng dữ liệu TVT của một RUN_ID; mặc định lượt crash 202610141503. */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const W = require('./w6-lib');
const RUN = process.argv[2] || '202610141503';
if (!/^\d{12}$/.test(RUN)) throw new Error('RUN_ID phải gồm đúng 12 chữ số');
const RE = new RegExp(`QA-AUTOTEST TVT_\\d+ ${RUN}(?:\\s|$)`);
const dir = path.join(__dirname, 'results', `TVT-CLEANUP-${RUN}`);

async function main() {
  const self = execFileSync(process.execPath, [path.join(__dirname, '../../shared/measurement-integrity/selftest.js')], { encoding: 'utf8' });
  if (!/29 đạt, 0 hỏng/.test(self)) throw new Error('Self-test không đạt; dừng trước khi mở site');
  if (W.BASE !== 'https://hopkhonggiay.ddns.net') throw new Error('Sai target');
  const b = await W.chromium.launch({ headless: true });
  const log = [];
  let a;
  try {
    a = await W.login(b, 'admin_A');
    const p = a.page;
    const scan = async (place, enter) => {
      await W.sfOpen(p);
      const rootTree = p.locator('.e-filemanager .e-treeview .e-list-text').filter({ hasText: /^Thư viện văn bản$/ }).first();
      if (await rootTree.count()) { await rootTree.click({ force: true }); await p.waitForTimeout(2200); }
      for (const name of enter) {
        let opened = await W.sfEnter(p, name);
        if (!opened) {
          const tree = p.locator('.e-filemanager .e-treeview .e-list-text').filter({ hasText: new RegExp('^' + name + '$') }).first();
          if (await tree.count()) { await tree.click({ force: true }); await p.waitForTimeout(2200); opened = true; }
        }
        if (!opened) { log.push({ place, error: `Không mở được ${name}`, rows: (await W.sfRowNames(p)).slice(0, 10), tree: (await W.sfTreeNames(p)).slice(0, 10) }); return; }
      }
      let names = await W.sfRowNames(p);
      let mine = names.filter(n => RE.test(n));
      const before = mine.length;
      for (let i = 0; i < 100 && mine.length; i++) {
        const name = mine[0];
        if (!RE.test(name) || !name.includes(RUN)) throw new Error('Guard từ chối: ' + name);
        const row = await W.visibleLast(W.sfRows(p).filter({ hasText: new RegExp(`QA-AUTOTEST TVT_\\d+ ${RUN}`) }));
        if (!row) throw new Error(`Không thấy dòng ${place}; quan sát: ${name.slice(0, 160)}`);
        await row.click();
        await p.waitForTimeout(700);
        if (!(await W.sfTool(p, /^\s*Xóa\s*$/))) throw new Error(`Không có nút Xóa tại ${place}`);
        await p.waitForTimeout(1000);
        const d = await W.sfDlg(p);
        if (d) await d.locator('.e-footer-content button').first().click();
        await p.waitForTimeout(2200);
        await W.sfTool(p, /Làm mới/);
        await p.waitForTimeout(1800);
        names = await W.sfRowNames(p);
        mine = names.filter(n => RE.test(n));
      }
      log.push({ place, before, after: mine.length, status: mine.length ? 'CLEANUP_FAILED' : 'sạch' });
    };
    await scan('Thư viện dùng chung', ['Thư viện dùng chung']);
    await scan('Tài liệu của tôi', ['Thư viện cá nhân', 'Tài liệu của tôi']);
    await scan('Thư viện cá nhân', ['Thư viện cá nhân']);
  } finally { await b.close(); }
  fs.mkdirSync(dir, { recursive: true });
  const data = { url: W.BASE, runId: RUN, commit: execFileSync('git', ['rev-parse', '--short', 'HEAD'], { cwd: path.resolve(__dirname, '../..'), encoding: 'utf8' }).trim(),
    time: new Date().toISOString(), account: 'admin_A', selftest: '29/29', log };
  fs.writeFileSync(path.join(dir, 'RESULT.json'), JSON.stringify(data, null, 2));
  console.log(JSON.stringify(data));
  if (log.some(x => x.error || x.after)) process.exitCode = 2;
}
main().catch(e => { console.error('CLEANUP_FAILED', e.message); process.exitCode = 1; });
