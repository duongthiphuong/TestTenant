import { chromium } from 'playwright';

const BASE = 'https://congduclangson.ddns.net/denkycung';
const USER = 'admin';
const PASS = 'AdminLS@1212';

const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 } });
const page = await ctx.newPage();

async function login() {
  await page.goto(BASE + '/Admin', { waitUntil: 'networkidle', timeout: 60000 });
  if (await page.locator('input[type="password"]').count()) {
    await page.locator('input:not([type="password"]):not([type="hidden"])').first().fill(USER);
    await page.locator('input[type="password"]').first().fill(PASS);
    await page.locator('button[type="submit"], button:has-text("Đăng nhập")').first().click();
    await page.waitForLoadState('networkidle', { timeout: 60000 }).catch(() => {});
    await page.waitForTimeout(1000);
  }
  console.log('Logged in:', page.url());
}

async function getActiveIframe() {
  for (let i = 0; i < 20; i++) {
    const f = page.frames().find(fr => fr !== page.mainFrame() && fr.url() && fr.url() !== 'about:blank');
    if (f) {
      await f.waitForLoadState('networkidle').catch(() => {});
      return f;
    }
    await page.waitForTimeout(200);
  }
  throw new Error('Iframe not found');
}

async function submitParentModal(btnText) {
  const btn = btnText === 'PRIMARY'
    ? page.locator('.merit-cd-foot-btn--primary:visible').last()
    : page.locator(`.merit-cd-foot-btn:has-text("${btnText}"):visible, button:has-text("${btnText}"):visible`).last();
  await btn.click();
  await page.waitForTimeout(1200);
  await page.waitForLoadState('networkidle').catch(() => {});
}

// ============================================================
// 1. ĐIỂM TIẾP NHẬN
// ============================================================
async function seedDiemTiepNhan() {
  console.log('\n--- 1. Seed Điểm tiếp nhận ---');
  const items = [
    {
      code: 'DTN-TAMQUAN',
      name: 'Bàn tiếp nhận Cổng Tam Quan',
      shortName: 'Cổng Tam Quan',
      desc: 'Bàn đón tiếp khách thập phương và ghi nhận công đức ngay khu vực Cổng Tam Quan Đền Kỳ Cùng.',
    },
    {
      code: 'DTN-HAUCUNG',
      name: 'Bàn tiếp nhận Hậu Cung · Cung Cấm',
      shortName: 'Hậu Cung',
      desc: 'Điểm tiếp nhận công đức và hiện vật dâng tiến tại khu vực Hậu Cung.',
    },
    {
      code: 'DTN-BENDA',
      name: 'Bàn tiếp nhận Bến Đá Kỳ Cùng',
      shortName: 'Bến Đá Kỳ Cùng',
      desc: 'Điểm tiếp nhận công đức khu vực Bến Đá sông Kỳ Cùng phục vụ mùa lễ hội.',
    },
  ];

  for (const it of items) {
    await page.goto(BASE + '/Admin/Merit/CongDuc/DiemTiepNhan', { waitUntil: 'networkidle', timeout: 30000 });
    const exists = await page.locator(`text=${it.name}`).count();
    if (exists) { console.log(`  [SKIP] ${it.name}`); continue; }
    await page.locator('button:has-text("Thêm điểm"), a:has-text("Thêm điểm")').first().click();
    const frame = await getActiveIframe();
    await frame.locator('#Name').fill(it.name);
    await frame.locator('#ShortName').fill(it.shortName);
    await frame.locator('#Description').fill(it.desc);
    const activeCb = frame.locator('#IsActive');
    if (await activeCb.count() && !(await activeCb.isChecked())) await activeCb.check();
    await submitParentModal('Lưu');
    console.log(`  [OK] ${it.name}`);
  }
}

// ============================================================
// 2. LOẠI HIỆN VẬT
// ============================================================
async function seedLoaiHienVat() {
  console.log('\n--- 2. Seed Loại hiện vật ---');
  const items = [
    { name: 'Đôi hạc chầu đồng hun giả cổ', cat: 'WorshipItems', unit: 'Đôi', wh: '690d6ab5-d7f6-4498-9d6b-918366becd95' },
    { name: 'Bộ đỉnh đồng ngũ sự chạm rồng', cat: 'WorshipItems', unit: 'Bộ', wh: '690d6ab5-d7f6-4498-9d6b-918366becd95' },
    { name: 'Hoành phi câu đối gỗ gụ thếp vàng', cat: 'Artifacts', unit: 'Bộ', wh: '4a8ce8b0-4c2c-4caa-9354-3504d7388494' },
    { name: 'Đèn lồng gỗ hương chạm khắc', cat: 'Equipment', unit: 'Cái', wh: '690d6ab5-d7f6-4498-9d6b-918366becd95' },
    { name: 'Ngói mũi hài phục chế mái đền', cat: 'Materials', unit: 'Viên', wh: '8213af04-12e4-41d0-9df6-1b3754a1fef0' },
  ];

  for (const it of items) {
    await page.goto(BASE + '/Admin/Merit/CongDuc/HienVat', { waitUntil: 'networkidle', timeout: 30000 });
    const exists = await page.locator(`text=${it.name}`).count();
    if (exists) { console.log(`  [SKIP] ${it.name}`); continue; }
    await page.locator('button:has-text("Thêm loại hiện vật"), a:has-text("Thêm loại hiện vật")').first().click();
    const frame = await getActiveIframe();
    await frame.locator('#Name').fill(it.name);
    await frame.locator('#cd-hv-category').selectOption(it.cat);
    // Unit input
    const unitInput = frame.locator('input[placeholder*="Chọn hoặc tìm đơn vị"], input[placeholder*="Nhập đơn vị"]').first();
    if (await unitInput.count()) {
      await unitInput.fill(it.unit);
      await frame.waitForTimeout(200);
    }
    await frame.locator('#WarehouseId').selectOption(it.wh).catch(() => {});
    await submitParentModal('Lưu loại');
    console.log(`  [OK] ${it.name}`);
  }
}

// ============================================================
// 3. QUẢN LÝ CÔNG ĐỨC & BẢNG VÀNG
// ============================================================
async function seedCongDuc() {
  console.log('\n--- 3. Seed Công đức & Bảng vàng ---');
  const items = [
    {
      name: 'Gia đình ông Nguyễn Văn Minh',
      place: 'Phường Vĩnh Trại, TP. Lạng Sơn',
      phone: '0913284512',
      content: 'Phát tâm công đức tu bổ mái ngói Hậu Cung, cầu quốc thái dân an, gia đạo bình an.',
      amount: '10000000',
      purpose: 'Restoration',
      boardName: 'Gia đình ông Nguyễn Văn Minh (TP. Lạng Sơn)',
    },
    {
      name: 'Công ty TNHH Xây dựng & Thương mại Xứ Lạng',
      place: 'Phường Chi Lăng, TP. Lạng Sơn',
      phone: '0982451908',
      content: 'Tài trợ công tác tổ chức Lễ hội truyền thống Đền Kỳ Cùng – Tả Phủ.',
      amount: '15000000',
      purpose: 'Festival',
      boardName: 'Công ty TNHH XD & TM Xứ Lạng',
    },
    {
      name: 'Bà Hoàng Thị Lan Phương',
      place: 'Quận Hoàn Kiếm, TP. Hà Nội',
      phone: '0904321876',
      content: 'Thành tâm dâng lễ hương đăng, cầu sức khỏe và bình an cho toàn gia.',
      amount: '5000000',
      purpose: 'Worship',
      boardName: 'Bà Hoàng Thị Lan Phương (Hà Nội)',
    },
    {
      name: 'Tập thể Cán bộ Giáo viên Trường THPT Chu Văn An',
      place: 'TP. Lạng Sơn, Tỉnh Lạng Sơn',
      phone: '0915672341',
      content: 'Đóng góp quỹ từ thiện khuyến học và giữ gìn di sản văn hóa địa phương.',
      amount: '6000000',
      purpose: 'Charity',
      boardName: 'Tập thể CBGV Trường THPT Chu Văn An',
    },
    {
      name: 'Gia đình ông Trần Quốc Hùng & bà Lê Thị Mai',
      place: 'Huyện Cao Lộc, Tỉnh Lạng Sơn',
      phone: '0978112233',
      content: 'Công đức Tam Bảo, cầu an đầu xuân và vạn sự hanh thông.',
      amount: '3000000',
      purpose: 'Offering',
      boardName: 'Gia đình ông Trần Quốc Hùng – Cao Lộc',
    },
    {
      name: 'Hội Doanh nhân Trẻ Tỉnh Lạng Sơn',
      place: 'TP. Lạng Sơn, Tỉnh Lạng Sơn',
      phone: '0989334455',
      content: 'Phát tâm ủng hộ tôn tạo cảnh quan khuôn viên Bến Đá Đền Kỳ Cùng.',
      amount: '8000000',
      purpose: 'Restoration',
      boardName: 'Hội Doanh nhân Trẻ Tỉnh Lạng Sơn',
    },
    {
      name: 'Bà Nông Thị Bích Ngọc',
      place: 'Huyện Lộc Bình, Tỉnh Lạng Sơn',
      phone: '0912889900',
      content: 'Cầu an, cầu siêu cho cửu huyền thất tổ và gia quyến bình an.',
      amount: '2000000',
      purpose: 'Prayers',
      boardName: 'Bà Nông Thị Bích Ngọc (Lộc Bình)',
    },
  ];

  for (const it of items) {
    await page.goto(BASE + '/Admin/Merit/CongDuc/CongDuc', { waitUntil: 'networkidle', timeout: 30000 });
    const exists = await page.locator(`text=${it.name}`).count();
    if (exists) { console.log(`  [SKIP] ${it.name}`); continue; }
    await page.locator('button:has-text("Ghi nhận công đức"), a:has-text("Ghi nhận công đức")').first().click();
    const frame = await getActiveIframe();
    await frame.locator('#DonorName').fill(it.name);
    await frame.locator('#DonorPlace').fill(it.place);
    await frame.locator('#DonorPhone').fill(it.phone);
    await frame.locator('#Content').fill(it.content);
    await frame.locator('#Amount').fill(it.amount);
    await frame.evaluate(() => {
      for (const id of ['Counted', 'OnBoard']) {
        const cb = document.getElementById(id);
        if (cb && !cb.checked) {
          cb.checked = true;
          cb.dispatchEvent(new Event('change', { bubbles: true }));
        }
      }
    });
    const boardName = frame.locator('#BoardName');
    if (await boardName.count()) await boardName.fill(it.boardName);
    const purposeSel = frame.locator('select[name="Purpose"], #Purpose');
    if (await purposeSel.count()) await purposeSel.selectOption(it.purpose).catch(() => {});
    await submitParentModal('Lưu & cấp phiếu');
    console.log(`  [OK] ${it.name} (${it.amount} VNĐ)`);
  }
}

// ============================================================
// 4. QUẢN LÝ THU
// ============================================================
async function seedThu() {
  console.log('\n--- 4. Seed Phiếu thu ---');
  const items = [
    {
      name: 'Kiểm đếm hòm công đức định kỳ đợt 1 tháng 10/2026',
      source: 'Hòm công đức Chính điện & Cổng Tam Quan',
      date: '2026-10-15',
      recordedBy: 'Nguyễn Thị Hương (Thủ quỹ)',
      amount: '12500000',
    },
    {
      name: 'Kiểm đếm hòm công đức định kỳ tháng 11/2026',
      source: 'Hòm công đức các ban thờ Đền Kỳ Cùng',
      date: '2026-11-15',
      recordedBy: 'Nguyễn Thị Hương (Thủ quỹ)',
      amount: '14800000',
    },
    {
      name: 'Thu tiền giọt dầu và lễ dâng Rằm tháng 11 âm lịch',
      source: 'Khách thập phương chiêm bái',
      date: '2026-12-01',
      recordedBy: 'Trần Văn Nam (Ban Quản lý)',
      amount: '8200000',
    },
  ];

  for (const it of items) {
    await page.goto(BASE + '/Admin/Merit/CongDuc/Thu', { waitUntil: 'networkidle', timeout: 30000 });
    const exists = await page.locator(`text=${it.name}`).count();
    if (exists) { console.log(`  [SKIP] ${it.name}`); continue; }
    await page.locator('button:has-text("Lập phiếu thu"), a:has-text("Lập phiếu thu")').first().click();
    const frame = await getActiveIframe();
    await frame.locator('#Name').fill(it.name);
    await frame.locator('#Source').fill(it.source);
    await frame.locator('#Date').fill(it.date);
    await frame.locator('#RecordedBy').fill(it.recordedBy);
    await frame.locator('#cd-thu-due').fill(it.amount);
    // Select cash radio (first radio usually Cash)
    const cashRadio = frame.locator('input[name="ContainerKind"][value="Cash"], input[name="ContainerKind"]').first();
    if (await cashRadio.count()) await cashRadio.check().catch(() => {});
    const tendered = frame.locator('#cd-thu-tendered');
    if (await tendered.count() && await tendered.isVisible()) await tendered.fill(it.amount);
    await submitParentModal('Lưu & chốt');
    console.log(`  [OK] ${it.name} (${it.amount} VNĐ)`);
  }
}

// ============================================================
// 5. QUẢN LÝ CHI
// ============================================================
async function seedChi() {
  console.log('\n--- 5. Seed Phiếu chi ---');
  const items = [
    {
      name: 'Chi tu bổ, thay thế ngói mũi hài và chống thấm mái Hậu Cung',
      cat: 'Restoration',
      amount: '18500000',
      date: '2026-10-22',
      desc: 'Thanh toán đợt 1 theo biên bản nghiệm thu hạng mục bảo dưỡng mái ngói Hậu Cung Đền Kỳ Cùng.',
      action: 'Lưu & chốt',
    },
    {
      name: 'Chi mua sắm hương đăng, đèn nến, hoa quả phục vụ lễ Rằm & mùng 1',
      cat: 'Operations',
      amount: '4200000',
      date: '2026-11-05',
      desc: 'Mua sắm vật phẩm tế lễ định kỳ tháng 10–11/2026 theo dự toán Ban Quản lý di tích.',
      action: 'Lưu & chốt',
    },
    {
      name: 'Chi lắp đặt hệ thống biển chỉ dẫn và đèn lồng trang trí khuôn viên đền',
      cat: 'SpecialDecor',
      amount: '7500000',
      date: '2026-11-18',
      desc: 'Chỉnh trang cảnh quan, biển chỉ dẫn song ngữ và hệ thống đèn chiếu sáng khu vực Bến Đá.',
      action: 'Lưu & chốt',
    },
    {
      name: 'Chi đảm bảo vệ sinh môi trường, PCCC và an ninh trật tự quý IV/2026',
      cat: 'SpecialSecurity',
      amount: '5600000',
      date: '2026-11-28',
      desc: 'Nạp bình chữa cháy định kỳ, thu gom rác thải và bồi dưỡng lực lượng trực bảo vệ di tích.',
      action: 'Lưu & chốt',
    },
    {
      name: 'Chi hỗ trợ triển khai bảng mã QR và chuyển đổi số quản lý công đức',
      cat: 'SpecialTech',
      amount: '3500000',
      date: '2026-12-05',
      desc: 'In ấn standee mã QR công khai minh bạch tại các bàn tiếp nhận và khu vực hòm công đức.',
      action: 'Lưu nháp',
    },
  ];

  for (const it of items) {
    await page.goto(BASE + '/Admin/Merit/CongDuc/Chi', { waitUntil: 'networkidle', timeout: 30000 });
    const exists = await page.locator(`text=${it.name}`).count();
    if (exists) { console.log(`  [SKIP] ${it.name}`); continue; }
    await page.locator('button:has-text("Lập phiếu chi"), a:has-text("Lập phiếu chi")').first().click();
    const frame = await getActiveIframe();
    await frame.locator('#Name').fill(it.name);
    await frame.evaluate((cat) => {
      const sel = document.getElementById('cd-chi-category');
      if (sel) {
        sel.value = cat;
        sel.dispatchEvent(new Event('change', { bubbles: true }));
      }
    }, it.cat);
    await frame.locator('#cd-chi-amount').fill(it.amount);
    await frame.locator('#Date').fill(it.date);
    const cashRadio = frame.locator('input[name="ContainerKind"][value="Cash"], input[name="ContainerKind"]').first();
    if (await cashRadio.count()) await cashRadio.check().catch(() => {});
    await frame.locator('#Description').fill(it.desc);
    await submitParentModal('PRIMARY');
    console.log(`  [OK] ${it.name} (${it.amount} VNĐ · ${it.action})`);
  }
}

// ============================================================
// 6. KHO HIỆN VẬT (NHẬP KHO)
// ============================================================
async function seedKhoNhap() {
  console.log('\n--- 6. Seed Nhập kho hiện vật ---');
  const entries = [
    { itemMatch: 'Đôi hạc chầu', whMatch: 'Trưng bày', cond: 'Moi', qty: '2', unitVal: '28000000', date: '2026-10-20', note: 'Phật tử và khách thập phương dâng tiến trưng bày tại Chính điện' },
    { itemMatch: 'Bộ đỉnh đồng', whMatch: 'Trưng bày', cond: 'Moi', qty: '1', unitVal: '35000000', date: '2026-11-02', note: 'Công đức đồ thờ tự đặt tại ban thờ Quan Lớn Tuần Tranh' },
    { itemMatch: 'Hoành phi câu đối', whMatch: 'Kho di vật', cond: 'CoVat', qty: '1', unitVal: '45000000', date: '2026-11-12', note: 'Tiếp nhận bảo quản tại kho di vật của di tích' },
    { itemMatch: 'Đèn lồng gỗ hương', whMatch: 'Trưng bày', cond: 'Moi', qty: '12', unitVal: '1500000', date: '2026-11-25', note: 'Trang trí hành lang Tiền đường và Cổng Tam Quan' },
    { itemMatch: 'Ngói mũi hài', whMatch: 'Nhà kho vật tư', cond: 'Moi', qty: '500', unitVal: '25000', date: '2026-12-02', note: 'Vật tư dự phòng phục vụ tu bổ mái đền định kỳ' },
  ];

  for (const e of entries) {
    await page.goto(BASE + '/Admin/Merit/CongDuc/Kho', { waitUntil: 'networkidle', timeout: 30000 });
    await page.locator('button:has-text("Nhập kho")').first().click();
    await page.waitForTimeout(500);
    const modal = page.locator('[class*="modal"]:visible, dialog:visible').last();
    // Select item & warehouse by matching text
    const selected = await page.evaluate(({ itemMatch, whMatch, cond }) => {
      const sels = [...document.querySelectorAll('select')].filter(s => s.offsetParent !== null);
      let okItem = false;
      for (const s of sels) {
        const optItem = [...s.options].find(o => o.text.includes(itemMatch));
        if (optItem) { s.value = optItem.value; s.dispatchEvent(new Event('change', { bubbles: true })); okItem = true; }
        const optWh = [...s.options].find(o => o.text.includes(whMatch));
        if (optWh) { s.value = optWh.value; s.dispatchEvent(new Event('change', { bubbles: true })); }
        const optCond = [...s.options].find(o => o.value === cond);
        if (optCond) { s.value = optCond.value; s.dispatchEvent(new Event('change', { bubbles: true })); }
      }
      return okItem;
    }, e);
    if (!selected) {
      console.log(`  [SKIP] Item not found in select: ${e.itemMatch}`);
      continue;
    }
    await page.locator('input[name="Quantity"]:visible').first().fill(e.qty);
    await page.locator('input[name="UnitValue"]:visible').first().fill(e.unitVal);
    await page.locator('input[name="Date"]:visible').first().fill(e.date);
    await page.locator('input[name="Note"]:visible').first().fill(e.note);
    await page.locator('button:has-text("Ghi phiếu nhập"):visible').first().click();
    await page.waitForTimeout(1000);
    console.log(`  [OK] Nhập kho: ${e.itemMatch} x${e.qty}`);
  }
}

// ============================================================
// 7. ĐỐI SOÁT KÉT
// ============================================================
async function seedDoiSoatKet() {
  console.log('\n--- 7. Seed Đối soát két ---');
  await page.goto(BASE + '/Admin/Merit/CongDuc/Quy/DoiSoatKet', { waitUntil: 'networkidle', timeout: 30000 });
  const bookText = await page.evaluate(() => {
    const m = document.body.innerText.match(/QUỸ TIỀN MẶT\s*([−\-]?[\d.,]+)\s*VNĐ/i);
    return m ? m[1] : null;
  });
  console.log('  Book balance text:', bookText);
  if (bookText && !bookText.startsWith('-') && !bookText.startsWith('−')) {
    const cleanNum = bookText.replace(/[^\d]/g, '');
    const amtInput = page.locator('input[type="text"], input[type="number"]').first();
    if (await amtInput.count()) {
      await amtInput.fill(cleanNum);
      const noteInput = page.locator('textarea, input[name*="Note"], input[placeholder*="Ghi chú"]').first();
      if (await noteInput.count()) await noteInput.fill('Kiểm kê két tiền mặt định kỳ tháng 12/2026 — số thực tế khớp 100% số dư sổ.');
      await page.locator('button:has-text("Ghi nhận đối soát")').first().click();
      await page.waitForTimeout(1000);
      console.log(`  [OK] Đối soát két khớp ${cleanNum} VNĐ`);
    }
  } else {
    console.log('  [INFO] Skip đối soát vì chưa đọc được số dư dương:', bookText);
  }
}

// ============================================================
// 8. TIN TỨC & LỄ HỘI
// ============================================================
async function seedTinTuc() {
  console.log('\n--- 8. Seed Tin tức & Lễ hội ---');
  const articles = [
    {
      title: 'Lễ hội Đền Kỳ Cùng – Tả Phủ: Nét đẹp văn hóa tâm linh đặc sắc xứ Lạng',
      category: 'Lễ hội',
      summary: 'Diễn ra từ ngày 22 đến 27 tháng Giêng âm lịch hằng năm, Lễ hội Đền Kỳ Cùng – Tả Phủ là một trong những lễ hội truyền thống lớn và đặc sắc nhất của tỉnh Lạng Sơn.',
      body: `<p>Đền Kỳ Cùng tọa lạc bên bờ Bắc sông Kỳ Cùng, thuộc phường Vĩnh Trại, thành phố Lạng Sơn, là ngôi đền linh thiêng thờ Quan Lớn Tuần Tranh. Hằng năm, từ ngày 22 đến ngày 27 tháng Giêng âm lịch, nhân dân các dân tộc tỉnh Lạng Sơn cùng đông đảo du khách thập phương lại nô nức trẩy hội Đền Kỳ Cùng – Tả Phủ.</p>
<p>Điểm nhấn đặc sắc của lễ hội là nghi lễ rước kiệu Quan Lớn Tuần Tranh từ Đền Kỳ Cùng lên Đền Tả Phủ (phường Hoàng Văn Thụ) vào ngày 22 tháng Giêng và rước hoàn cung vào ngày 27 tháng Giêng. Trong suốt những ngày lễ hội, nhiều hoạt động văn hóa, văn nghệ dân gian như hát Then, đàn Tính, múa sư tử mèo, tranh đầu pháo được tổ chức sôi nổi, góp phần gìn giữ và phát huy bản sắc văn hóa truyền thống xứ Lạng.</p>`,
    },
    {
      title: 'Đền Kỳ Cùng đẩy mạnh chuyển đổi số, công khai minh bạch tiền công đức qua mã QR',
      category: 'Đền chùa · tín ngưỡng',
      summary: 'Thực hiện Thông tư 04/2023/TT-BTC của Bộ Tài chính, Ban Quản lý di tích Đền Kỳ Cùng đã triển khai hệ thống ghi nhận công đức trực tuyến và công khai thu – chi minh bạch.',
      body: `<p>Nhằm nâng cao hiệu quả quản lý và tạo sự thuận tiện tối đa cho du khách thập phương, Ban Quản lý di tích Đền Kỳ Cùng đã đưa vào vận hành Cổng thông tin điện tử tích hợp chức năng công đức trực tuyến qua mã QR động và tra cứu bảng vàng công đức.</p>
<p>Mọi khoản đóng góp bằng tiền mặt, chuyển khoản hay hiện vật đều được ghi nhận đầy đủ, cấp phiếu công đức điện tử và tổng hợp công khai trên chuyên mục Công khai thu – chi theo đúng quy định tại Thông tư 04/2023/TT-BTC. Toàn bộ nguồn quỹ được sử dụng đúng mục đích cho công tác tu bổ, tôn tạo di tích, tổ chức lễ hội và các hoạt động từ thiện, an sinh xã hội tại địa phương.</p>`,
    },
    {
      title: 'Hoàn thành hạng mục bảo dưỡng mái ngói Hậu Cung và chỉnh trang khuôn viên Bến Đá',
      category: 'Bảo tồn',
      summary: 'Từ nguồn kinh phí công đức của nhân dân và du khách thập phương, Ban Quản lý Đền Kỳ Cùng đã hoàn tất công tác bảo dưỡng mái ngói Hậu Cung và nâng cấp cảnh quan Bến Đá.',
      body: `<p>Trong quý IV/2026, Ban Quản lý di tích Đền Kỳ Cùng đã phối hợp với các đơn vị chuyên môn triển khai bảo dưỡng, thay thế ngói mũi hài bị xuống cấp tại khu vực Hậu Cung, đồng thời chỉnh trang hệ thống đèn lồng, biển chỉ dẫn và cảnh quan khu vực Bến Đá ven sông Kỳ Cùng.</p>
<p>Công trình được thi công cẩn trọng, đảm bảo giữ nguyên yếu tố gốc của di tích lịch sử – văn hóa cấp quốc gia, mang lại không gian khang trang, sạch đẹp và trang nghiêm đón tiếp du khách thập phương về chiêm bái.</p>`,
    },
    {
      title: 'Hướng dẫn du khách thập phương hành hương, chiêm bái Đền Kỳ Cùng văn minh, an toàn',
      category: 'Du lịch tâm linh',
      summary: 'Ban Quản lý di tích Đền Kỳ Cùng khuyến cáo du khách thực hiện nếp sống văn minh nơi thờ tự, hạn chế đốt vàng mã và giữ gìn vệ sinh môi trường cảnh quan di tích.',
      body: `<p>Đền Kỳ Cùng mở cửa đón tiếp nhân dân và du khách thập phương vào tất cả các ngày trong tuần. Để chuyến hành hương, chiêm bái diễn ra trang nghiêm, an toàn và ý nghĩa, Ban Quản lý di tích đề nghị quý khách thực hiện trang phục lịch sự khi vào lễ, thắp hương đúng nơi quy định và hạn chế đốt vàng mã nhằm đảm bảo an toàn phòng cháy chữa cháy.</p>
<p>Du khách có thể sử dụng chức năng Công đức trực tuyến hoặc quét mã QR tại các bàn tiếp nhận Cổng Tam Quan, Chính điện và Bến Đá để phát tâm công đức nhanh chóng, thuận tiện và nhận phiếu ghi nhận điện tử ngay lập tức.</p>`,
    },
  ];

  for (const a of articles) {
    await page.goto(BASE + '/Admin/TinTuc', { waitUntil: 'networkidle', timeout: 30000 });
    const exists = await page.locator(`text=${a.title}`).count();
    if (exists) { console.log(`  [SKIP] ${a.title}`); continue; }
    await page.locator('a:has-text("Thêm tin tức"), button:has-text("Thêm tin tức")').first().click();
    await page.waitForLoadState('networkidle', { timeout: 30000 });
    await page.waitForTimeout(500);
    await page.locator('#TitlePart_Title').fill(a.title);

    // Select category via dropdown toggle
    const catToggle = page.locator('#NewsCategoryPart_Categories_TermEntries_FieldWrapper_Toggle');
    if (await catToggle.count()) {
      await catToggle.click();
      await page.waitForTimeout(300);
      const catOpt = page.locator(`label:has-text("${a.category}"), .dropdown-item:has-text("${a.category}")`).first();
      if (await catOpt.count()) await catOpt.click();
      await catToggle.click().catch(() => {});
    }

    // Fill Trumbowyg editors (summary + body)
    await page.evaluate(({ summary, body }) => {
      const editors = [...document.querySelectorAll('.trumbowyg-editor')];
      if (editors[0]) {
        editors[0].innerHTML = `<p>${summary}</p>`;
        editors[0].dispatchEvent(new Event('input', { bubbles: true }));
      }
      if (editors[1]) {
        editors[1].innerHTML = body;
        editors[1].dispatchEvent(new Event('input', { bubbles: true }));
      }
      // Also sync underlying textareas if any
      const tas = [...document.querySelectorAll('textarea.trumbowyg-textarea')];
      if (tas[0]) { tas[0].value = `<p>${summary}</p>`; tas[0].dispatchEvent(new Event('change', { bubbles: true })); }
      if (tas[1]) { tas[1].value = body; tas[1].dispatchEvent(new Event('change', { bubbles: true })); }
    }, { summary: a.summary, body: a.body });

    // Featured on home
    const featHome = page.locator('#ArticlePromotionPart_FeaturedOnHome_Value');
    if (await featHome.count() && !(await featHome.isChecked())) await featHome.check();

    // Click "Xuất bản"
    await page.locator('button:has-text("Xuất bản")').first().click();
    await page.waitForLoadState('networkidle', { timeout: 30000 }).catch(() => {});
    await page.waitForTimeout(800);
    console.log(`  [OK] Xuất bản: ${a.title}`);
  }
}

await login();
await seedDiemTiepNhan();
await seedLoaiHienVat();
await seedCongDuc();
await seedThu();
await seedChi();
await seedKhoNhap();
await seedDoiSoatKet();
await seedTinTuc();

console.log('\n=== DONE SEEDING ALL PAGES ===');
await browser.close();
