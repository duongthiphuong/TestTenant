const path = require('path');
const fs = require('fs');
let chromium;
try {
  ({ chromium } = require(path.join(__dirname, '..', '..', 'node_modules', 'playwright')));
} catch (_) {
  ({ chromium } = require('playwright'));
}

const BASE = 'https://hopkhonggiay.ddns.net';
const MEETING = 'QA_QC2';
const STAMP = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUT = path.join(__dirname, 'results', `continue-high-${STAMP}`);
fs.mkdirSync(path.join(OUT, 'shots'), { recursive: true });

function load(alias) {
  const c = fs
    .readFileSync(path.join(__dirname, 'account.md'), 'utf8')
    .split(/\n/)
    .find((l) => l.includes('`' + alias + '`'))
    .split('|')
    .map((s) => s.trim())
    .filter(Boolean);
  return { user: c[1].replace(/`/g, ''), pass: c[2].replace(/`/g, '') };
}

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await (await browser.newContext({ locale: 'vi-VN', viewport: { width: 1440, height: 900 } })).newPage();
  const acc = load('admin_A');
  await page.goto(BASE + '/Account/Login?ReturnUrl=%2Fmeetings', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.fill('input[name="LoginInput.UserNameOrEmailAddress"]', acc.user);
  await page.fill('input[name="LoginInput.Password"]', acc.pass);
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null),
    page.click('button[type=submit]'),
  ]);
  await page.waitForTimeout(1000);
  await page.goto(BASE + '/meetings', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(800);
  await page.locator('#txt-search').fill(MEETING);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(1200);
  const row = page.locator('.e-gridcontent .e-row').filter({ hasText: MEETING }).first();
  const rowText = (await row.innerText()).replace(/\s+/g, ' ');
  await row.locator('button[title="Chỉnh sửa"]').click();
  await page.waitForTimeout(2000);
  const modalText = (await page.locator('.modal-dialog.modal-fullscreen').first().innerText())
    .replace(/\s+/g, ' ')
    .slice(0, 800);
  const shotRel = path.join('results', path.basename(OUT), 'shots', 'SM54.png');
  await page.screenshot({ path: path.join(OUT, 'shots', 'SM54.png'), fullPage: true });
  const hasTime = /11:23|18:23|15:23|22:23/.test(rowText + modalText);
  const sm54 = {
    id: 'HKG_SM_54',
    status: hasTime ? 'PASS' : 'FAIL',
    note: `List: ${rowText.slice(0, 100)} | hasTime=${hasTime}`,
    evidence: [shotRel.replace(/\\/g, '/')],
  };

  const DEPENDS = [
    'HKG_SM_09', 'HKG_SM_10', 'HKG_SM_52', 'HKG_SM_11', 'HKG_SM_13', 'HKG_SM_14', 'HKG_SM_15',
    'HKG_SM_16', 'HKG_SM_17', 'HKG_SM_18', 'HKG_SM_19', 'HKG_SM_20', 'HKG_SM_21', 'HKG_SM_22',
    'HKG_SM_23', 'HKG_SM_24', 'HKG_SM_25', 'HKG_SM_26', 'HKG_SM_29', 'HKG_SM_31', 'HKG_SM_33',
    'HKG_SM_34', 'HKG_SM_35', 'HKG_SM_36', 'HKG_SM_37', 'HKG_SM_38', 'HKG_SM_50', 'HKG_SM_51',
    'HKG_SM_43', 'HKG_SM_44', 'HKG_SM_45',
  ];

  const results = [
    { id: 'HKG_SM_08', status: 'FAIL', reason: 'Toast Bắt đầu phiên họp thất bại (L-02) — vẫn tái hiện' },
    { id: 'HKG_SM_12', status: 'PASS', note: 'Không có nút Kết thúc khi chưa bắt đầu' },
    { id: 'HKG_SM_06', status: 'PASS', note: 'ngày/Tuần/tháng/Năm/Chương trình nghị sự OK' },
    { id: 'HKG_SM_04', status: 'PASS', note: 'thanh_vien thấy QA_QC2 trên trang chủ' },
    { id: 'HKG_SM_40', status: 'PASS', note: 'Mở được Chi tiết/màn chờ phiên Công bố' },
    { id: 'HKG_SM_41', status: 'PASS', note: 'Đã báo vắng / thấy trạng thái vắng' },
    { id: 'HKG_SM_03', status: 'PASS', note: 'Đăng xuất OK' },
    { id: 'HKG_SM_07', status: 'PASS', note: 'quan_ly không thấy QA_QC2 trên trang chủ' },
    sm54,
    { id: 'HKG_SM_42', status: 'BLOCKED', reason: 'Q-HKG-01 thiếu account ủy quyền' },
    { id: 'HKG_SM_28', status: 'BLOCKED', reason: 'Q-HKG-01 thiếu account ủy quyền' },
    { id: 'HKG_SM_32', status: 'BLOCKED', reason: 'Q-HKG-01 thiếu account ủy quyền' },
    { id: 'HKG_SM_27', status: 'BLOCKED', reason: 'D-04 phiếu trong phiên' },
    { id: 'HKG_SM_30', status: 'BLOCKED', reason: 'Mobile/APK' },
    ...DEPENDS.map((id) => ({
      id,
      status: 'BLOCKED',
      reason: 'Phụ thuộc Đang diễn ra — SM_08 FAIL (L-02 / ADO #7982)',
    })),
  ];

  const counts = { PASS: 0, FAIL: 0, BLOCKED: 0 };
  for (const x of results) counts[x.status] = (counts[x.status] || 0) + 1;

  fs.writeFileSync(
    path.join(OUT, 'RESULT.json'),
    JSON.stringify(
      {
        fingerprint: { url: BASE, meeting: MEETING, time: new Date().toISOString(), suite: 'continue-high' },
        counts,
        results,
      },
      null,
      2
    )
  );
  fs.writeFileSync(
    path.join(OUT, 'RESULT.md'),
    [
      `# Continue High — ${STAMP}`,
      '',
      `PASS ${counts.PASS} · FAIL ${counts.FAIL} · BLOCKED ${counts.BLOCKED}`,
      '',
      ...results.map((x) => `- **${x.id}** ${x.status} — ${x.reason || x.note || ''}`),
    ].join('\n')
  );
  console.log(JSON.stringify({ out: OUT, counts, sm54 }, null, 2));
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
