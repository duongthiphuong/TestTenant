/** Wave 1 · P1 · Khách mời — giai đoạn A (KM_148 cần phiên có khách: giai đoạn B). */
const path = require('path');
const { makeRun, L, FORM } = require('./run-w1-lib.js');
const X = makeRun('w1-p1-km'); const { T, rec, guard } = X; const left = {};
const ID = (n) => `HKG_KM_${String(n).padStart(2, '0')}`; const NM = (n, s = '') => T(`KM_${n}`, s);
const JPG = path.join(__dirname, '..', '..', 'shared', 'upload-fixtures', 'data', 'valid', 'valid_jpg_500KB.jpg');
const errTexts = (p) => p.locator('.ant-form-item-explain-error').allInnerTexts();
const totalLabel = async (p) => (await p.locator('.ant-pagination').first().innerText().catch(() => '')).replace(/\s+/g, ' ');
const rowTxt = async (p, n) => (await X.rows(p, n).first().innerText().catch(() => '')).replace(/\s+/g, ' ');
const inactive = (p) => p.locator('.ant-modal label:has-text("Không hoạt động")').first().click();
async function run(n, fn, clean = { guests: [NM(n)] }) {
  await guard(ID(n), async () => {
    try { await fn(); } finally { for (const k of Object.keys(clean)) for (const nd of clean[k]) { const c = await X.sweep(X.P, k, nd); if (c) left[`${n}_${k}`] = c; } }
  });
}
const editGuest = async (p, n) => { await X.search(p, 'guests', n); await X.rows(p, n).first().getByRole('button', { name: 'Sửa' }).click(); await p.waitForTimeout(1800); };
const fillSave = async (p, name, extra) => { await X.open(p, 'guests'); await X.addNew(p); await p.locator('#fullName').fill(name); if (extra) await extra(); return X.save(p); };
async function failedSave(p, n, setup) {
  await X.open(p, 'guests'); await X.addNew(p); await p.locator('#fullName').fill(NM(n)); await setup();
  const w = L.toastWatch(p); await p.locator('.ant-modal button:has-text("Lưu")').last().click(); const t = await w; await p.waitForTimeout(1500);
  const errs = await errTexts(p); const open = await p.locator('.ant-modal:visible').count(); const ev = await L.shot(p, X.OUT, ID(n), 'ket-qua'); await p.keyboard.press('Escape');
  await X.open(p, 'guests'); await X.search(p, 'guests', NM(n)); const c = await X.rows(p, NM(n)).count();
  return { t, errs, open, ev, c };
}
const advStatus = async (p, text) => { await p.locator('.ant-select:has(#status)').first().click(); await p.waitForTimeout(500); await p.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option', { hasText: text }).first().click(); await X.idle(p); };
const openTypeGuestSelect = async (p, text) => {
  await X.open(p, 'types'); await X.addNew(p); const sel = p.locator('.ant-modal .ant-select:visible').nth(5); await sel.scrollIntoViewIfNeeded(); await sel.click(); await p.waitForTimeout(500);
  await sel.locator('input').first().fill(text); await p.waitForTimeout(2500);
};

(async () => {
  const b = await L.chromium.launch({ headless: true }); const p = await X.login(b, 'admin_A'); await X.open(p, 'guests'); if (!X.bearer) throw new Error('admin_A không lấy được token');

  await run(1, async () => {
    await X.open(p, 'guests'); const url = new URL(p.url()).pathname; const h = await p.locator('h1,h2,h3,h4').first().innerText(); const cols = (await p.locator('.ant-table-thead th').allInnerTexts()).map((s) => s.trim());
    const btn = (await p.locator('button:visible').evaluateAll((e) => e.map((x) => x.innerText.trim()))).filter(Boolean); const ph = await p.locator('input[placeholder="Tìm theo tên, số điện thoại, email"]').count(); const pag = await totalLabel(p); const ev = await L.shot(p, X.OUT, ID(1), 'ket-qua');
    const ok = url === '/admin/meetings/guests' && h === 'Danh sách khách mời' && ['Họ và tên', 'Số điện thoại', 'Email', 'Đơn vị', 'Chức vụ', 'Trạng thái', 'Hành động'].every((c) => cols.some((x) => x.includes(c))) && ['Thêm mới', 'Tìm kiếm nâng cao'].every((x) => btn.includes(x)) && ph === 1 && /\d+-\d+ \/ \d+/.test(pag) && /10 \/ trang/.test(pag);
    rec(ID(1), ok ? 'PASS' : 'FAIL', `URL=${url} · tiêu đề="${h}" · cột=${JSON.stringify(cols)} · nút=${JSON.stringify(btn)} · phân trang="${pag}"`, ev, { note: 'Spec mismatch: «Xóa đã chọn» chỉ hiện sau khi chọn dòng (R-1)' });
  }, {});
  await run(19, async () => { const n = NM(19); await fillSave(p, n); await X.search(p, 'guests', n); const c = await X.rows(p, n).count(); const ev = await L.shot(p, X.OUT, ID(19), 'ket-qua'); rec(ID(19), c === 1 ? 'PASS' : 'FAIL', `${c} dòng`, ev); });
  await run(20, async () => { const n = NM(20); const ph = '09' + L.RUN_ID.slice(-8); await fillSave(p, n, () => p.locator('#phone').fill(ph)); await X.search(p, 'guests', ph); const c = await X.rows(p, n).count(); const tot = await p.locator('.ant-table-tbody tr.ant-table-row').count(); const ev = await L.shot(p, X.OUT, ID(20), 'ket-qua'); rec(ID(20), c === 1 && tot === 1 ? 'PASS' : 'FAIL', `SĐT ${ph} → ${c}/${tot} dòng`, ev); });
  await run(21, async () => { const n = NM(21); const em = `qa.km21.${L.RUN_ID}@example.com`; await fillSave(p, n, () => p.locator('#email').fill(em)); await X.search(p, 'guests', em); const c = await X.rows(p, n).count(); const tot = await p.locator('.ant-table-tbody tr.ant-table-row').count(); const ev = await L.shot(p, X.OUT, ID(21), 'ket-qua'); rec(ID(21), c === 1 && tot === 1 ? 'PASS' : 'FAIL', `email → ${c}/${tot} dòng`, ev); });
  await run(36, async () => {
    const n = NM(36); const unit = `QA Đơn vị 36 ${L.RUN_ID}`; await fillSave(p, n, () => p.locator('#unit').fill(unit)); await X.open(p, 'guests'); await p.locator('button:has-text("Tìm kiếm nâng cao")').click(); await p.waitForTimeout(800);
    const u = p.locator('input#unit'); await u.fill(unit); await u.press('Enter'); await X.idle(p);
    const rows = await p.locator('.ant-table-tbody tr.ant-table-row').allInnerTexts(); const ev = await L.shot(p, X.OUT, ID(36), 'ket-qua');
    rec(ID(36), rows.length === 1 && rows[0].includes(n) ? 'PASS' : 'FAIL', `lọc Đơn vị → ${rows.length} dòng: ${JSON.stringify(rows.map((r) => r.replace(/\s+/g, ' ')))}`, ev);
  });
  for (const [n, want, suf] of [[38, 'Hoạt động', ' HD'], [39, 'Không hoạt động', ' KHD']]) {
    await run(n, async () => {
      const b0 = NM(n); await fillSave(p, b0 + ' HD'); await fillSave(p, b0 + ' KHD', () => inactive(p)); await X.open(p, 'guests'); await X.search(p, 'guests', b0);
      await p.locator('button:has-text("Tìm kiếm nâng cao")').click(); await p.waitForTimeout(800); await advStatus(p, want);
      const rows = await p.locator('.ant-table-tbody tr.ant-table-row').allInnerTexts(); const ev = await L.shot(p, X.OUT, ID(n), 'ket-qua');
      rec(ID(n), rows.length === 1 && rows[0].includes(b0 + suf) && rows[0].includes(want) ? 'PASS' : 'FAIL', `lọc «${want}» → ${rows.length} dòng: ${JSON.stringify(rows.map((r) => r.replace(/\s+/g, ' ')))}`, ev);
    });
  }
  await run(43, async () => {
    await X.open(p, 'guests'); await X.addNew(p); const t = (await p.locator('.ant-modal-title').first().innerText()).trim(); const txt = await X.formText(p);
    const phName = await p.locator('#fullName').getAttribute('placeholder'); const dob = await p.locator('#dateOfBirth').getAttribute('placeholder'); const checked = await p.locator('.ant-modal .ant-radio-wrapper-checked').allInnerTexts();
    const sw = await p.locator('.ant-modal .ant-switch').first().getAttribute('aria-checked'); const ev = await L.shot(p, X.OUT, ID(43), 'ket-qua');
    const ok = t === 'Thêm khách mời' && phName === 'Nhập họ và tên' && /Chọn thời điểm/.test(dob || '') && checked.some((x) => /Nam/.test(x)) && checked.some((x) => /^Hoạt động/.test(x.trim())) && sw === 'false' && txt.includes('Tải lên');
    rec(ID(43), ok ? 'PASS' : 'FAIL', `tiêu đề="${t}" · placeholder tên="${phName}" · ngày sinh="${dob}" · radio đang chọn=${JSON.stringify(checked)} · công tắc email=${sw}`, ev); await p.keyboard.press('Escape');
  }, {});
  await run(48, async () => { const n = NM(48); const t = await fillSave(p, n, () => inactive(p)); await X.search(p, 'guests', n); const txt = await rowTxt(p, n); const ev = await L.shot(p, X.OUT, ID(48), 'ket-qua'); rec(ID(48), /Không hoạt động/.test(txt) ? 'PASS' : 'FAIL', `toast="${t}" · dòng="${txt}"`, ev); });
  for (const [n, v, lab] of [[49, '', 'trống'], [50, '     ', '5 khoảng trắng']]) {
    await run(n, async () => {
      await X.open(p, 'guests'); const before = await totalLabel(p); await X.addNew(p); if (v) await p.locator('#fullName').fill(v);
      const w = L.toastWatch(p); await p.locator('.ant-modal button:has-text("Lưu")').last().click(); const t = await w; await p.waitForTimeout(1200);
      const errs = await errTexts(p); const open = await p.locator('.ant-modal:visible').count(); const ev = await L.shot(p, X.OUT, ID(n), 'ket-qua'); await p.keyboard.press('Escape'); await X.open(p, 'guests'); const after = await totalLabel(p);
      rec(ID(n), open === 1 && errs.some((e) => /không được để trống/i.test(e)) && before === after ? 'PASS' : 'FAIL', `Họ tên ${lab}: lỗi=${JSON.stringify(errs)} · toast="${t}" · modal mở=${open} · tổng "${before}"/"${after}"`, ev);
    }, {});
  }
  await run(62, async () => { const n = NM(62); const t = await fillSave(p, n); const ev = await L.shot(p, X.OUT, ID(62), 'ket-qua'); rec(ID(62), /thành công/i.test(t) ? 'PASS' : 'FAIL', `SĐT trống: toast="${t}"`, ev); });
  await run(63, async () => { const n = NM(63); await fillSave(p, n, () => p.locator('#phone').fill('0900006363')); await editGuest(p, n); const v = await p.locator('#phone').inputValue(); const ev = await L.shot(p, X.OUT, ID(63), 'ket-qua'); await p.keyboard.press('Escape'); rec(ID(63), v === '0900006363' ? 'PASS' : 'FAIL', `SĐT mở lại="${v}"`, ev); });
  await run(64, async () => { const r = await failedSave(p, 64, () => p.locator('#phone').fill('+84912345678')); rec(ID(64), 'BLOCKED', `blockedCause=SPEC (Q-HKG-60: chưa rõ hệ nhận hay từ chối +84 → chép quan sát, không chấm) · lỗi=${JSON.stringify(r.errs)} · toast="${r.t}" · modal mở=${r.open} · bản ghi tạo ra=${r.c}`, r.ev); });
  await run(68, async () => { const r = await failedSave(p, 68, () => p.locator('#phone').fill('abc123')); rec(ID(68), r.errs.some((e) => /chỉ được nhập số/i.test(e)) && r.c === 0 ? 'PASS' : 'FAIL', `lỗi=${JSON.stringify(r.errs)} · toast="${r.t}" · bản ghi tạo ra=${r.c}`, r.ev); });
  await run(76, async () => { const n = NM(76); const t = await fillSave(p, n); const ev = await L.shot(p, X.OUT, ID(76), 'ket-qua'); rec(ID(76), /thành công/i.test(t) ? 'PASS' : 'FAIL', `Email trống: toast="${t}"`, ev); });
  await run(77, async () => {
    const n = NM(77); const em = `QA.Autotest.km77.${L.RUN_ID}@example.com`; await fillSave(p, n, () => p.locator('#email').fill(em)); await editGuest(p, n); const v = await p.locator('#email').inputValue(); const ev = await L.shot(p, X.OUT, ID(77), 'ket-qua'); await p.keyboard.press('Escape');
    rec(ID(77), v.toLowerCase() === em.toLowerCase() ? 'PASS' : 'FAIL', `email mở lại="${v}" (giữ nguyên chữ hoa/thường=${v === em})`, ev, { note: 'ghi nhận: ' + (v === em ? 'giữ nguyên chữ hoa/thường' : 'tự chuyển chữ thường') });
  });
  await run(80, async () => { const r = await failedSave(p, 80, () => p.locator('#email').fill('trang.gmail.com')); rec(ID(80), r.errs.some((e) => /email không hợp lệ/i.test(e)) && r.c === 0 ? 'PASS' : 'FAIL', `lỗi=${JSON.stringify(r.errs)} · toast="${r.t}" · bản ghi tạo ra=${r.c}`, r.ev); });
  await run(91, async () => {
    const n = NM(91); await X.open(p, 'guests'); await X.addNew(p); await p.locator('#fullName').fill(n); const dob = p.locator('#dateOfBirth'); await dob.click(); await dob.fill('15/03/1985'); await dob.press('Enter'); await p.waitForTimeout(600);
    const shown = await dob.inputValue(); const open = await p.locator('.ant-picker-dropdown:visible').count(); await X.save(p); await editGuest(p, n); const v = await p.locator('#dateOfBirth').inputValue(); const ev = await L.shot(p, X.OUT, ID(91), 'ket-qua'); await p.keyboard.press('Escape');
    rec(ID(91), shown === '15/03/1985' && v === '15/03/1985' && open === 0 ? 'PASS' : 'FAIL', `ô sau chọn="${shown}" · lịch đóng=${open === 0} · mở lại="${v}"`, ev, { note: 'gõ ngày vào ô thay vì điều hướng lịch từng tháng' });
  });
  await run(94, async () => {
    await X.open(p, 'guests'); await X.addNew(p); await p.locator('#fullName').fill(NM(94)); const dob = p.locator('#dateOfBirth'); await dob.click(); await dob.fill('32/04/2009'); await p.locator('#fullName').click(); await p.waitForTimeout(1000);
    const v = await dob.inputValue(); const errs = await errTexts(p); const ev = await L.shot(p, X.OUT, ID(94), 'ket-qua'); await p.keyboard.press('Escape');
    rec(ID(94), v === '' ? 'PASS' : 'FAIL', `gõ 32/04/2009 rồi ra ngoài → ô="${v}" · lỗi dưới ô=${JSON.stringify(errs)} (kỳ vọng D-57: ô được xóa trống, không bắt buộc báo lỗi)`, ev);
  }, {});
  await run(111, async () => {
    const n = NM(111); await X.open(p, 'guests'); await X.addNew(p); await p.locator('#fullName').fill(n); await p.locator(FORM).locator('input[type=file]').first().setInputFiles(JPG); await p.waitForTimeout(1500);
    const prevSrc = await p.locator(FORM).locator('img').first().getAttribute('src').catch(() => null); await X.save(p); await editGuest(p, n); const src = await p.locator(FORM).locator('img').first().getAttribute('src').catch(() => null); const ev = await L.shot(p, X.OUT, ID(111), 'ket-qua'); await p.keyboard.press('Escape');
    rec(ID(111), prevSrc && src ? 'PASS' : 'FAIL', `xem trước src="${(prevSrc || '').slice(0, 40)}" · sau lưu src="${(src || '').slice(0, 60)}"`, ev);
  });
  await run(121, async () => { const n = NM(121); await X.open(p, 'guests'); await X.addNew(p); await p.locator('#fullName').fill(n); const w = L.toastWatch(p); await p.locator('.ant-modal button:has-text("Lưu")').last().dblclick(); const t = await w; await p.waitForTimeout(2000); await X.search(p, 'guests', n); const c = await X.rows(p, n).count(); const ev = await L.shot(p, X.OUT, ID(121), 'ket-qua'); rec(ID(121), c === 1 ? 'PASS' : 'FAIL', `double-click Lưu → ${c} dòng · toast="${t}"`, ev); });
  await run(124, async () => {
    const g = NM(124); const ty = NM(124, ' LPH'); await fillSave(p, g); await X.open(p, 'types'); await X.addNew(p); await p.locator('#name').fill(ty); await X.pick(p, 'Khách mời', g); await X.save(p);
    await X.open(p, 'guests'); await X.search(p, 'guests', g); await X.rows(p, g).first().getByRole('button', { name: 'Xóa' }).click(); await p.waitForTimeout(800); const pop = (await p.locator('.ant-popover, .ant-modal').last().innerText()).replace(/\s+/g, ' ');
    const w = L.toastWatch(p); await X.confirm(p); const t = await w; await p.waitForTimeout(1800); const body = (await p.locator('body').innerText()).slice(0, 3000); const bad = /stack|exception|internal server/i.test(body);
    await X.open(p, 'guests'); await X.search(p, 'guests', g); const still = await X.rows(p, g).count(); await X.open(p, 'types'); await X.search(p, 'types', ty); await X.rows(p, ty).first().getByRole('button', { name: 'Sửa' }).click(); await p.waitForTimeout(2500); const typeTxt = await X.formText(p); const typeHasGuest = typeTxt.includes(g); await p.keyboard.press('Escape'); const ev = await L.shot(p, X.OUT, ID(124), 'ket-qua');
    rec(ID(124), !bad && still === 1 && /sử dụng|gắn|tham chiếu|không thể xóa|không được phép/i.test(t) ? 'PASS' : 'FAIL', `D-31 R-7 (chặn kèm thông báo rõ): popup="${pop}" · thông báo="${t}" · khách còn=${still} · lộ lỗi hệ thống=${bad} · Loại phiên vẫn hiện khách đó sau khi xóa=${typeHasGuest}`, ev);
  }, { types: [NM(124, ' LPH')], guests: [NM(124)] });
  await run(125, async () => {
    const g = NM(125); await fillSave(p, g, () => inactive(p)); await openTypeGuestSelect(p, 'KM_125'); const hit = await p.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option', { hasText: 'KM_125' }).count();
    const ev = await L.shot(p, X.OUT, ID(125), 'ket-qua'); await p.keyboard.press('Escape'); await p.keyboard.press('Escape'); rec(ID(125), hit === 0 ? 'PASS' : 'FAIL', `khách Không hoạt động trong ô Khách mời của Loại: ${hit} kết quả (D-31 R-7: không xuất hiện ở ô chọn mới)`, ev);
  });
  await run(126, async () => {
    const g = NM(126); await fillSave(p, g); await openTypeGuestSelect(p, 'KM_126'); const hit = await p.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option', { hasText: g }).count();
    const ev = await L.shot(p, X.OUT, ID(126), 'ket-qua'); await p.keyboard.press('Escape'); await p.keyboard.press('Escape'); rec(ID(126), hit >= 1 ? 'PASS' : 'FAIL', `khách vừa thêm trong ô Khách mời của Loại: ${hit} kết quả`, ev);
  });
  await run(132, async () => {
    const n = NM(132); await fillSave(p, n + ' A'); await fillSave(p, n + ' B'); await X.open(p, 'guests'); await X.search(p, 'guests', n); for (let k = 0; k < 8 && (await X.rows(p, n).count()) < 2; k++) await p.waitForTimeout(1000);
    const c0 = await X.rows(p, n).count(); const total = await p.locator('.ant-table-tbody tr.ant-table-row').count(); if (c0 !== 2 || total !== 2) throw new Error(`AN TOÀN: trang có ${total} dòng, khớp ${c0} — không chọn tất cả`);
    await p.locator('.ant-table-thead .ant-checkbox-input').first().check(); await p.locator('button:has-text("Xóa"):not(:has-text("bộ lọc"))').first().click(); await p.waitForTimeout(800);
    const pop = (await p.locator('.ant-popover, .ant-modal').last().innerText()).replace(/\s+/g, ' '); await p.locator('.ant-popover button:has-text("Hủy"), .ant-modal button:has-text("Hủy")').last().click(); await p.waitForTimeout(800);
    await X.open(p, 'guests'); await X.search(p, 'guests', n); const c = await X.rows(p, n).count(); const ev = await L.shot(p, X.OUT, ID(132), 'ket-qua'); rec(ID(132), c === 2 ? 'PASS' : 'FAIL', `popup="${pop}" · sau Hủy còn ${c} dòng`, ev);
  });
  await run(133, async () => {
    const n = NM(133); await fillSave(p, n); await X.search(p, 'guests', n); await X.rows(p, n).first().getByRole('button', { name: 'Xóa' }).click(); await p.waitForTimeout(800);
    await p.locator('.ant-popover button:has-text("Hủy"), .ant-modal button:has-text("Hủy")').last().click(); await p.waitForTimeout(800); await X.open(p, 'guests'); await X.search(p, 'guests', n); const c = await X.rows(p, n).count(); const ev = await L.shot(p, X.OUT, ID(133), 'ket-qua'); rec(ID(133), c === 1 ? 'PASS' : 'FAIL', `dòng còn=${c}`, ev);
  });
  await run(143, async () => {
    const n = NM(143); await fillSave(p, n); await editGuest(p, n); await p.locator('#fullName').fill(''); const w = L.toastWatch(p); await p.locator('.ant-modal button:has-text("Lưu")').last().click(); const t = await w; await p.waitForTimeout(1200);
    const errs = await errTexts(p); const open = await p.locator('.ant-modal:visible').count(); const ev = await L.shot(p, X.OUT, ID(143), 'ket-qua'); await p.keyboard.press('Escape'); await X.open(p, 'guests'); await X.search(p, 'guests', n); const keep = await X.rows(p, n).count();
    rec(ID(143), errs.some((e) => /không được để trống/i.test(e)) && open === 1 && keep === 1 ? 'PASS' : 'FAIL', `lỗi=${JSON.stringify(errs)} · modal mở=${open} · giữ tên cũ=${keep} · toast="${t}"`, ev);
  });
  await run(144, async () => {
    const n = NM(144); await fillSave(p, n, () => p.locator('#phone').fill('0900001440')); await editGuest(p, n); await p.locator('#phone').fill('abc123'); const w = L.toastWatch(p); await p.locator('.ant-modal button:has-text("Lưu")').last().click(); const t = await w; await p.waitForTimeout(1200);
    const errs = await errTexts(p); const ev = await L.shot(p, X.OUT, ID(144), 'ket-qua'); await p.keyboard.press('Escape'); await X.open(p, 'guests'); await editGuest(p, n); const v = await p.locator('#phone').inputValue(); await p.keyboard.press('Escape');
    rec(ID(144), errs.some((e) => /chỉ được nhập số/i.test(e)) && v === '0900001440' ? 'PASS' : 'FAIL', `lỗi=${JSON.stringify(errs)} · toast="${t}" · SĐT mở lại="${v}"`, ev);
  });
  await guard(ID(128), async () => {
    const out = [];
    for (const alias of ['thanh_vien', 'quan_ly']) {
      const b2 = await L.chromium.launch({ headless: true }); const pg = await X.login(b2, alias); await pg.goto(L.BASE + '/admin/meetings/guests', { waitUntil: 'networkidle' }); await pg.waitForTimeout(3000);
      const url = new URL(pg.url()).pathname; const grid = await pg.locator('.ant-table-tbody tr').count(); const add = await pg.locator('button:has-text("Thêm mới")').count(); await L.shot(pg, X.OUT, ID(128), alias); out.push(`${alias}: URL=${url} · dòng lưới=${grid} · nút Thêm mới=${add}`); await b2.close();
    }
    X.P = p; rec(ID(128), 'BLOCKED', `blockedCause=SPEC (Q-HKG-67 chưa trả lời — chép hành vi, không chấm) · ${out.join(' || ')}`, null);
  });
  await b.close(); X.finish({ cleanupLeft: left });
})();
