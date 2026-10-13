/** Wave 1 · P1 · Loại phiên họp — giai đoạn A (không cần form phiên 5 tab). */
const { makeRun, L, FORM } = require('./run-w1-lib.js');
const X = makeRun('w1-p1-lph'); const { T, rec, guard } = X; const left = {};
const ID = (n) => `HKG_LPH_${String(n).padStart(2, '0')}`; const NM = (n, s = '') => T(`LPH_${n}`, s);
const modalSel = (p, i) => p.locator('.ant-modal .ant-select:visible').nth(i);
async function chooseIn(p, sel, text) { await sel.click({ timeout: 8000 }); await p.waitForTimeout(500); await p.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option', { hasText: text }).first().click({ timeout: 8000 }); await p.waitForTimeout(500); }
const setStatus = (p, text) => chooseIn(p, modalSel(p, 1), text);
const filterStatus = (p, text) => chooseIn(p, p.locator('.ant-select:visible').first(), text).then(() => p.waitForTimeout(1500));
const errTexts = (p) => p.locator('.ant-form-item-explain-error').allInnerTexts();
const totalLabel = async (p) => (await p.locator('.ant-pagination').first().innerText().catch(() => '')).replace(/\s+/g, ' ');
// chạy 1 case; luôn dọn (finally)
async function run(n, fn, clean = { types: [NM(n)] }, meetings = []) {
  await guard(ID(n), async () => {
    const mids = []; try { await fn(mids); } finally {
      for (const m of mids) left[`${n}_meeting`] = await X.delMeeting(X.P, m);
      for (const k of Object.keys(clean)) for (const needle of clean[k]) { const c = await X.sweep(X.P, k, needle); if (c) left[`${n}_${k}`] = c; }
    }
  });
}
const people = { chair: 'QA-AUTOTEST Chủ trì', sec: 'QA-AUTOTEST Thư ký', mem: 'QA-AUTOTEST Thành viên', sup: 'QA-AUTOTEST Hỗ trợ' };

(async () => {
  const b = await L.chromium.launch({ headless: true }); const p = await X.login(b, 'admin_A'); await X.open(p, 'types');
  if (!X.bearer) throw new Error('admin_A không lấy được token');

  await run(1, async () => {
    await X.open(p, 'types'); const url = new URL(p.url()).pathname; const h = await p.locator('h1,h2,h3,h4').first().innerText();
    const cols = (await p.locator('.ant-table-thead th').allInnerTexts()).map((s) => s.trim()); const btn = (await p.locator('button:visible').evaluateAll((e) => e.map((x) => x.innerText.trim()))).filter(Boolean);
    const ph = await p.locator('input[placeholder="Tìm theo tên, mô tả"]').count(); const ph2 = await p.locator('.ant-select:visible').first().innerText(); const pag = await totalLabel(p);
    const actions = await X.rows(p, '').first().getByRole('button').evaluateAll((e) => e.map((x) => x.getAttribute('aria-label')));
    const ev = await L.shot(p, X.OUT, ID(1), 'ket-qua');
    const ok = url === '/admin/meetings/types' && h === 'Danh sách loại phiên họp' && ['Tên loại phiên họp', 'Mô tả', 'Trạng thái', 'Hành động'].every((c) => cols.some((x) => x.includes(c))) && ['Thêm mới', 'Xóa bộ lọc'].every((x) => btn.includes(x)) && ph === 1 && /Trạng thái/.test(ph2) && /\d+-\d+ \/ \d+/.test(pag) && /10 \/ trang/.test(pag) && actions.includes('Sửa') && actions.includes('Xóa');
    rec(ID(1), ok ? 'PASS' : 'FAIL', `URL=${url} · tiêu đề="${h}" · cột=${JSON.stringify(cols)} · nút=${JSON.stringify(btn)} · phân trang="${pag}" · hành động dòng=${JSON.stringify(actions)}`, ev, { note: 'Spec mismatch: nút «Xóa đã chọn» chỉ hiện sau khi chọn dòng (không có sẵn trên toolbar) — ghi nhận theo R-1' });
  }, {});

  await run(29, async () => { const n = NM(29); await X.create(p, 'types', n); await X.search(p, 'types', n); const c = await X.rows(p, n).count(); const pag = await totalLabel(p); const ev = await L.shot(p, X.OUT, ID(29), 'ket-qua'); rec(ID(29), c === 1 && /1-1 \/ 1/.test(pag) ? 'PASS' : 'FAIL', `${c} dòng · nhãn="${pag}"`, ev); });

  for (const [n, want, other] of [[45, 'Hoạt động', 'Không hoạt động'], [46, 'Không hoạt động', 'Hoạt động']]) {
    await run(n, async () => { const base = NM(n); await X.create(p, 'types', base + ' HD'); await X.create(p, 'types', base + ' KHD', () => setStatus(p, 'Không hoạt động')); await X.search(p, 'types', base);
      await filterStatus(p, want); const txt = await X.rows(p, base).allInnerTexts(); const ev = await L.shot(p, X.OUT, ID(n), 'ket-qua'); const wantSuffix = want === 'Hoạt động' ? ' HD' : ' KHD';
      const total = await p.locator('.ant-table-tbody tr.ant-table-row').count(); const ok = txt.length === 1 && txt[0].includes(base + wantSuffix) && txt[0].includes(want) && total === 1;
      rec(ID(n), ok ? 'PASS' : 'FAIL', `lọc «${want}» → ${total} dòng: ${JSON.stringify(txt.map((s) => s.replace(/\s+/g, ' ')))}`, ev); });
  }

  await run(50, async () => {
    await X.open(p, 'types'); await X.addNew(p); const t = (await p.locator('.ant-modal-title').first().innerText()).trim(); const txt = await X.formText(p);
    const req = await p.locator('.ant-modal label.ant-form-item-required').allInnerTexts(); const vals = await X.formVals(p); const st = await modalSel(p, 1).innerText();
    const phs = await p.locator('.ant-modal .ant-select:visible').evaluateAll((e) => e.map((x) => x.innerText.replace(/\s+/g, ' ').trim())); const btns = (await p.locator('.ant-modal button:visible').evaluateAll((e) => e.map((x) => x.innerText.trim() || x.getAttribute('aria-label') || ''))).filter((x) => x !== undefined);
    const ev = await L.shot(p, X.OUT, ID(50), 'ket-qua');
    const ok = t === 'Thêm loại phiên họp' && req.some((r) => r.includes('Tên loại phiên họp')) && req.some((r) => r.includes('Trạng thái')) && /Hoạt động/.test(st) && ['Chọn chủ trì', 'Chọn thư ký', 'Chọn người tham gia', 'Chọn khách mời'].every((x) => txt.includes(x)) && txt.includes('Người hỗ trợ') && btns.some((x) => /Hủy/.test(x)) && btns.some((x) => /Lưu/.test(x));
    rec(ID(50), ok ? 'PASS' : 'FAIL', `tiêu đề="${t}" · bắt buộc=${JSON.stringify(req)} · ô="${JSON.stringify(phs)}" · nút=${JSON.stringify(btns)}`, ev); await p.keyboard.press('Escape');
  }, {});

  await run(57, async () => { const n = NM(57); const t = await X.create(p, 'types', n, () => setStatus(p, 'Không hoạt động')); await X.search(p, 'types', n); const txt = (await X.rows(p, n).first().innerText().catch(() => '')).replace(/\s+/g, ' '); const ev = await L.shot(p, X.OUT, ID(57), 'ket-qua'); rec(ID(57), /Không hoạt động/.test(txt) && !!t ? 'PASS' : 'FAIL', `toast="${t}" · dòng="${txt}"`, ev); });

  for (const [n, val, label] of [[59, '', 'trống'], [60, '     ', '5 khoảng trắng']]) {
    await run(n, async () => { await X.open(p, 'types'); const before = await totalLabel(p); await X.addNew(p); if (val) await p.locator('#name').fill(val);
      const w = L.toastWatch(p); await p.locator('.ant-modal button:has-text("Lưu")').last().click(); const t = await w; await p.waitForTimeout(1200);
      const errs = await errTexts(p); const open = await p.locator('.ant-modal:visible').count(); const ev = await L.shot(p, X.OUT, ID(n), 'ket-qua'); await p.keyboard.press('Escape'); await p.waitForTimeout(500);
      await X.open(p, 'types'); const after = await totalLabel(p);
      rec(ID(n), open === 1 && errs.length > 0 && before === after ? 'PASS' : 'FAIL', `Tên ${label}: lỗi dưới ô=${JSON.stringify(errs)} · toast="${t}" · modal còn mở=${open} · tổng trước/sau="${before}"/"${after}"`, ev, { note: 'chữ lỗi chép nguyên văn; lệch spec cũ → Spec mismatch (D-31 R-1)' }); }, {});
  }

  const longName = (n, len) => { const pre = NM(n) + ' '; return pre + 'A'.repeat(len - pre.length); };
  await run(67, async () => { const nm = longName(67, 256); await X.open(p, 'types'); await X.addNew(p); await p.locator('#name').fill(nm); const t = await X.save(p); await X.search(p, 'types', NM(67));
    await X.rows(p, NM(67)).first().getByRole('button', { name: 'Sửa' }).click(); await p.waitForTimeout(1200); const len = (await p.locator('#name').inputValue()).length; const ev = await L.shot(p, X.OUT, ID(67), 'ket-qua'); rec(ID(67), len === 256 ? 'PASS' : 'FAIL', `toast="${t}" · độ dài khi mở Sửa=${len}`, ev); await p.keyboard.press('Escape'); });
  await run(69, async () => { const nm = longName(69, 257); await X.open(p, 'types'); await X.addNew(p); await p.locator('#name').pressSequentially(nm, { delay: 0 }); const len1 = (await p.locator('#name').inputValue()).length; const t = await X.save(p); await X.search(p, 'types', NM(69));
    await X.rows(p, NM(69)).first().getByRole('button', { name: 'Sửa' }).click(); await p.waitForTimeout(1200); const len = (await p.locator('#name').inputValue()).length; const ev = await L.shot(p, X.OUT, ID(69), 'ket-qua'); rec(ID(69), len1 === 256 && len === 256 ? 'PASS' : 'FAIL', `gõ 257 → ô nhận ${len1} · lưu rồi mở Sửa=${len} · toast="${t}"`, ev); await p.keyboard.press('Escape'); });
  await run(73, async () => { const n = NM(73); await X.create(p, 'types', n); await X.open(p, 'types'); await X.addNew(p); await p.locator('#name').fill(n); const w = L.toastWatch(p); await p.locator('.ant-modal button:has-text("Lưu")').last().click(); const t = await w; await p.waitForTimeout(1200);
    const errs = await errTexts(p); const txt = await X.formText(p); const ev = await L.shot(p, X.OUT, ID(73), 'ket-qua'); await p.keyboard.press('Escape'); await X.open(p, 'types'); await X.search(p, 'types', n); const c = await X.rows(p, n).count();
    rec(ID(73), c === 1 && /đã tồn tại/i.test(t + ' ' + errs.join(' ') + ' ' + txt) ? 'PASS' : 'FAIL', `toast="${t}" · lỗi ô=${JSON.stringify(errs)} · ${c} bản ghi tên đó`, ev, { note: 'chữ báo trùng chép nguyên văn' }); });
  await run(81, async () => { const nm = longName(81, 300); await X.open(p, 'types'); await X.addNew(p); await p.evaluate(() => document.querySelector('#name').removeAttribute('maxlength')); await p.locator('#name').fill(nm);
    const w = L.toastWatch(p); await p.locator('.ant-modal button:has-text("Lưu")').last().click(); const t = await w; await p.waitForTimeout(1500); const errs = await errTexts(p); const ev = await L.shot(p, X.OUT, ID(81), 'ket-qua'); await p.keyboard.press('Escape');
    await X.open(p, 'types'); await X.search(p, 'types', NM(81)); const c = await X.rows(p, NM(81)).count(); rec(ID(81), c === 0 ? 'PASS' : 'FAIL', `gửi 300 ký tự (đã bỏ maxlength): toast="${t}" · lỗi ô=${JSON.stringify(errs)} · bản ghi tạo ra=${c}`, ev); });

  // 93/104: bản ghi Không hoạt động không xuất hiện ở ô chọn mới
  await run(93, async () => { const room = NM(93, ' PH'); await X.create(p, 'rooms', room, () => chooseIn(p, p.locator('.ant-modal .ant-select:visible').last(), 'Không hoạt động')); await X.open(p, 'types'); await X.addNew(p);
    const sel = modalSel(p, 0); await sel.click(); await p.waitForTimeout(500); const all = await p.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option').count(); await sel.locator('input').first().fill('LPH_93'); await p.waitForTimeout(2000);
    const hit = await p.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option', { hasText: 'LPH_93' }).count(); const ev = await L.shot(p, X.OUT, ID(93), 'ket-qua'); await p.keyboard.press('Escape'); await p.keyboard.press('Escape');
    rec(ID(93), hit === 0 && all > 0 ? 'PASS' : 'FAIL', `ô Địa điểm liệt kê ${all} phòng Hoạt động · gõ LPH_93 (phòng Không hoạt động) → ${hit} kết quả`, ev); }, { types: [], rooms: [NM(93)] });
  await run(104, async () => { const g = NM(104, ' KM'); await X.create(p, 'guests', g, () => p.locator('.ant-modal label:has-text("Không hoạt động")').first().click()); await X.open(p, 'types'); await X.addNew(p);
    const sel = modalSel(p, 5); await sel.scrollIntoViewIfNeeded(); await sel.click(); await p.waitForTimeout(500); const all = await p.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option').count(); await sel.locator('input').first().fill('LPH_104'); await p.waitForTimeout(2000);
    const hit = await p.locator('.ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option', { hasText: 'LPH_104' }).count(); const ev = await L.shot(p, X.OUT, ID(104), 'ket-qua'); await p.keyboard.press('Escape'); await p.keyboard.press('Escape');
    rec(ID(104), hit === 0 ? 'PASS' : 'FAIL', `ô Khách mời liệt kê ${all} khách · gõ LPH_104 (khách Không hoạt động) → ${hit} kết quả`, ev); }, { types: [], guests: [NM(104)] });

  await run(101, async () => { const n = NM(101); await X.open(p, 'types'); await X.addNew(p); await p.locator('#name').fill(n); await X.pick(p, 'Chủ trì', people.chair); await X.pick(p, 'Chủ trì', people.sec); const t = await X.save(p); await X.search(p, 'types', n);
    await X.rows(p, n).first().getByRole('button', { name: 'Sửa' }).click(); await p.waitForTimeout(1500); const txt = await X.formText(p); const ev = await L.shot(p, X.OUT, ID(101), 'ket-qua'); await p.keyboard.press('Escape');
    const both = txt.includes(people.chair) && txt.includes(people.sec); rec(ID(101), 'BLOCKED', `blockedCause=SPEC (Q-HKG-52 chưa trả lời, EXP: không chấm Pass/Fail) · quan sát: chọn 2 người ở ô Chủ trì, toast="${t}", mở Sửa thấy cả hai=${both}`, ev); });

  await run(111, async () => { const n = NM(111); const g = NM(111, ' KM'); await X.create(p, 'guests', g); await X.open(p, 'types'); await X.addNew(p); await p.locator('#name').fill(n);
    await X.pick(p, 'Chủ trì', people.chair); await X.pick(p, 'Thư ký', people.sec); await X.pick(p, 'Người tham gia', people.mem); await X.pick(p, 'Khách mời', g); await X.pick(p, 'Người hỗ trợ', people.sup); const t = await X.save(p); await X.search(p, 'types', n);
    await X.rows(p, n).first().getByRole('button', { name: 'Sửa' }).click(); await p.waitForTimeout(1500); const sections = await p.locator('.ant-modal .ant-form-item').evaluateAll((els) => els.map((e) => (e.querySelector('label')?.innerText || '') + '=' + e.innerText.replace(/\s+/g, ' ').slice(0, 120))); const ev = await L.shot(p, X.OUT, ID(111), 'ket-qua'); await p.keyboard.press('Escape');
    const find = (lab) => (sections.find((s) => s.startsWith(lab + '=')) || ''); const ok = find('Chủ trì').includes(people.chair) && find('Thư ký').includes(people.sec) && find('Người tham gia').includes(people.mem) && find('Khách mời').includes(g) && find('Người hỗ trợ').includes(people.sup) && !find('Chủ trì').includes(people.sec);
    rec(ID(111), ok ? 'PASS' : 'FAIL', `toast="${t}" · từng vai: ${JSON.stringify(sections.slice(4))}`, ev); }, { types: [NM(111)], guests: [NM(111)] });

  await run(116, async () => { const n = NM(116); await X.open(p, 'types'); await X.addNew(p); await p.locator('#name').fill(n); const w = L.toastWatch(p); await p.locator('.ant-modal button:has-text("Lưu")').last().dblclick(); const t = await w; await p.waitForTimeout(2000);
    const errMsgs = await p.locator('.ant-message-notice, .ant-notification-notice').allInnerTexts(); await X.search(p, 'types', n); const c = await X.rows(p, n).count(); const ev = await L.shot(p, X.OUT, ID(116), 'ket-qua');
    rec(ID(116), c === 1 && !/đã tồn tại/i.test(t + errMsgs.join(' ')) ? 'PASS' : 'FAIL', `double-click Lưu → ${c} dòng · toast="${t}" · thông báo=${JSON.stringify(errMsgs)}`, ev); });

  await run(118, async () => { const n = NM(118); const room = NM(118, ' PH-A'); await X.create(p, 'rooms', room); await X.open(p, 'types'); await X.addNew(p); await p.locator('#name').fill(n); await p.locator('textarea').first().fill('Mô tả 118'); await X.pick(p, 'Địa điểm mặc định', room); await setStatus(p, 'Không hoạt động'); await X.save(p); await X.search(p, 'types', n);
    await X.rows(p, n).first().getByRole('button', { name: 'Sửa' }).click(); await p.waitForTimeout(1500); const t = (await p.locator('.ant-modal-title').first().innerText()).trim(); const txt = await X.formText(p); const vals = await X.formVals(p); const ev = await L.shot(p, X.OUT, ID(118), 'ket-qua'); await p.keyboard.press('Escape');
    const ok = t === 'Sửa loại phiên họp' && vals.includes(n) && vals.includes('Mô tả 118') && txt.includes(room) && /Không hoạt động/.test(txt); rec(ID(118), ok ? 'PASS' : 'FAIL', `tiêu đề="${t}" · tên/mô tả khớp=${vals.includes(n) && vals.includes('Mô tả 118')} · địa điểm=${txt.includes(room)} · trạng thái Không hoạt động=${/Không hoạt động/.test(txt)}`, ev); }, { types: [NM(118)], rooms: [NM(118)] });

  await run(120, async () => { const n = NM(120); const room = NM(120, ' PH-B'); const g = NM(120, ' KM'); await X.create(p, 'rooms', room); await X.create(p, 'guests', g); await X.create(p, 'types', n); await X.search(p, 'types', n);
    await X.rows(p, n).first().getByRole('button', { name: 'Sửa' }).click(); await p.waitForTimeout(1200); await p.locator('#name').fill(n + ' Đã sửa'); await p.locator('textarea').first().fill('Mô tả mới 120'); await setStatus(p, 'Không hoạt động'); await X.pick(p, 'Địa điểm mặc định', room);
    await X.pick(p, 'Chủ trì', people.chair); await X.pick(p, 'Thư ký', people.sec); await X.pick(p, 'Người tham gia', people.mem); await X.pick(p, 'Khách mời', g); await X.pick(p, 'Người hỗ trợ', people.sup); const t = await X.save(p);
    await X.search(p, 'types', n); await X.rows(p, n).first().getByRole('button', { name: 'Sửa' }).click(); await p.waitForTimeout(1500); const txt = await X.formText(p); const vals = await X.formVals(p); const ev = await L.shot(p, X.OUT, ID(120), 'ket-qua'); await p.keyboard.press('Escape');
    const ok = vals.includes(n + ' Đã sửa') && vals.includes('Mô tả mới 120') && /Không hoạt động/.test(txt) && txt.includes(room) && [people.chair, people.sec, people.mem, g, people.sup].every((x) => txt.includes(x));
    rec(ID(120), ok ? 'PASS' : 'FAIL', `toast="${t}" · mở lại khớp đủ trường=${ok}`, ev, { note: 'chữ toast chỉnh sửa: Spec mismatch nếu lệch (R-1)' }); }, { types: [NM(120)], rooms: [NM(120)], guests: [NM(120)] });

  await run(121, async () => { const n = NM(121); await X.create(p, 'types', n); await X.search(p, 'types', n); await X.rows(p, n).first().getByRole('button', { name: 'Sửa' }).click(); await p.waitForTimeout(1200); await p.locator('textarea').first().fill('x'); const w = L.toastWatch(p); await p.locator('.ant-modal button:has-text("Lưu")').last().click(); const t = await w; await p.waitForTimeout(1500);
    const errs = await errTexts(p); const ev = await L.shot(p, X.OUT, ID(121), 'ket-qua'); rec(ID(121), !/đã tồn tại/i.test(t + errs.join(' ')) && /thành công/i.test(t) ? 'PASS' : 'FAIL', `toast="${t}" · lỗi ô=${JSON.stringify(errs)}`, ev); });
  await run(122, async () => { const n = NM(122); await X.create(p, 'types', n + ' A'); await X.create(p, 'types', n + ' B'); await X.search(p, 'types', n + ' B'); await X.rows(p, n + ' B').first().getByRole('button', { name: 'Sửa' }).click(); await p.waitForTimeout(1200); await p.locator('#name').fill(n + ' A');
    const w = L.toastWatch(p); await p.locator('.ant-modal button:has-text("Lưu")').last().click(); const t = await w; await p.waitForTimeout(1500); const errs = await errTexts(p); const txt = await X.formText(p); const ev = await L.shot(p, X.OUT, ID(122), 'ket-qua'); await p.keyboard.press('Escape'); await X.open(p, 'types'); await X.search(p, 'types', n + ' B'); const keep = await X.rows(p, n + ' B').count();
    rec(ID(122), keep === 1 && /đã tồn tại/i.test(t + errs.join(' ') + txt) ? 'PASS' : 'FAIL', `toast="${t}" · lỗi ô=${JSON.stringify(errs)} · loại B còn tên cũ=${keep}`, ev); });
  await run(123, async () => { const n = NM(123); await X.create(p, 'types', n); await X.search(p, 'types', n); await X.rows(p, n).first().getByRole('button', { name: 'Sửa' }).click(); await p.waitForTimeout(1200); await p.locator('#name').fill('');
    const w = L.toastWatch(p); await p.locator('.ant-modal button:has-text("Lưu")').last().click(); const t = await w; await p.waitForTimeout(1200); const errs = await errTexts(p); const ev = await L.shot(p, X.OUT, ID(123), 'ket-qua'); await p.keyboard.press('Escape'); await X.open(p, 'types'); await X.search(p, 'types', n); const keep = await X.rows(p, n).count();
    rec(ID(123), errs.length > 0 && keep === 1 ? 'PASS' : 'FAIL', `lỗi ô=${JSON.stringify(errs)} · toast="${t}" · loại giữ tên cũ=${keep}`, ev); });
  await run(124, async () => { const n = NM(124); await X.create(p, 'types', n); await X.search(p, 'types', n); await X.rows(p, n).first().getByRole('button', { name: 'Sửa' }).click(); await p.waitForTimeout(1200); await setStatus(p, 'Không hoạt động'); const t = await X.save(p); await X.search(p, 'types', n);
    const txt = (await X.rows(p, n).first().innerText()).replace(/\s+/g, ' '); const ev = await L.shot(p, X.OUT, ID(124), 'ket-qua'); rec(ID(124), /Không hoạt động/.test(txt) && /thành công/i.test(t) ? 'PASS' : 'FAIL', `toast="${t}" · dòng="${txt}"`, ev); });

  // 125 / 126 / 136: cần phiên Bản nháp (seed bằng API /api/meeting-config)
  const seedTypeRoomMeeting = async (id, mids, withChair) => { const n = NM(id); const room = NM(id, ' PH-A'); await X.create(p, 'rooms', room); await X.create(p, 'types', n);
    const ty = await X.odataFind(p, 'MeetingTypes', n); const rm = await X.odataFind(p, 'MeetingRooms', room); if (!ty || !rm) throw new Error(`DATA: không đọc được id loại/phòng qua OData (type=${!!ty}, room=${!!rm}) — cần dev cho biết tên trường`);
    const mid = await X.createDraftMeeting(p, NM(id, ' PHIEN'), ty.id || ty.Id, rm.id || rm.Id); mids.push(mid); return { n, room, mid }; };
  await run(125, async (mids) => { const { n } = await seedTypeRoomMeeting(125, mids); await X.open(p, 'types'); await X.search(p, 'types', n); await X.rows(p, n).first().getByRole('button', { name: 'Sửa' }).click(); await p.waitForTimeout(1500);
    const dis = await modalSel(p, 1).evaluate((e) => e.classList.contains('ant-select-disabled') || !!e.querySelector('input[disabled]')); const ev = await L.shot(p, X.OUT, ID(125), 'ket-qua'); await p.keyboard.press('Escape'); rec(ID(125), dis ? 'PASS' : 'FAIL', `ô Trạng thái khi loại đã gán phiên: disabled=${dis}`, ev); }, { types: [NM(125)], rooms: [NM(125)] });

  await run(136, async (mids) => { const { n, room } = await seedTypeRoomMeeting(136, mids); const nb = n + ' B'; await X.create(p, 'types', nb); await X.open(p, 'types'); await X.search(p, 'types', n);
    const c0 = await X.rows(p, n).count(); const total = await p.locator('.ant-table-tbody tr.ant-table-row').count(); if (c0 !== 2 || total !== 2) throw new Error(`AN TOÀN: trang có ${total} dòng, khớp ${c0} — không chọn tất cả`);
    await p.locator('.ant-table-thead .ant-checkbox-input').first().check(); await p.locator('button:has-text("Xóa"):not(:has-text("bộ lọc"))').first().click(); await p.waitForTimeout(800); const pop = (await p.locator('.ant-popover, .ant-modal').last().innerText()).replace(/\s+/g, ' ');
    const w = L.toastWatch(p); await X.confirm(p); const t = await w; await p.waitForTimeout(2000); await X.open(p, 'types'); await X.search(p, 'types', n); const names = (await p.locator('.ant-table-tbody tr.ant-table-row').allInnerTexts()).map((s) => s.replace(/\s+/g, ' ').trim()); const ev = await L.shot(p, X.OUT, ID(136), 'ket-qua');
    const aKeep = names.some((x) => x.startsWith(n) && !x.includes(' B ')); const bGone = !names.some((x) => x.includes(nb)); rec(ID(136), aKeep && bGone ? 'PASS' : 'FAIL', `popup="${pop}" · toast="${t}" · còn: ${JSON.stringify(names)} (A giữ=${aKeep}, B đã xóa=${bGone})`, ev, { note: 'D-31 R-7: xóa phần được phép, báo rõ phần bị chặn' }); }, { types: [NM(136)], rooms: [NM(136)] });

  // 126: sửa loại đã gán phiên → phiên giữ nguyên Địa điểm/Chủ trì (đo bằng API GET /api/meeting-config/{id})
  await run(126, async (mids) => { const n = NM(126); const ra = NM(126, ' PH-A'); const rb = NM(126, ' PH-B'); await X.create(p, 'rooms', ra); await X.create(p, 'rooms', rb);
    await X.open(p, 'types'); await X.addNew(p); await p.locator('#name').fill(n); await X.pick(p, 'Địa điểm mặc định', ra); await X.pick(p, 'Chủ trì', people.chair); await X.save(p);
    const ty = await X.odataFind(p, 'MeetingTypes', n); const rma = await X.odataFind(p, 'MeetingRooms', ra); if (!ty || !rma) throw new Error('DATA: không đọc được id loại/phòng qua OData');
    const mid = await X.createDraftMeeting(p, NM(126, ' PHIEN'), ty.id || ty.Id, rma.id || rma.Id); mids.push(mid); const before = (await X.api(p, 'GET', '/api/meeting-config/' + mid)).json; const loc0 = before.meetingInformation.locationId;
    await X.search(p, 'types', n); await X.rows(p, n).first().getByRole('button', { name: 'Sửa' }).click(); await p.waitForTimeout(1200); await p.locator('textarea').first().fill('Đã sửa'); await X.pick(p, 'Địa điểm mặc định', rb); await X.pick(p, 'Thư ký', people.sec); const t = await X.save(p);
    const after = (await X.api(p, 'GET', '/api/meeting-config/' + mid)).json; const ev = await L.shot(p, X.OUT, ID(126), 'ket-qua'); const same = after.meetingInformation.locationId === loc0 && JSON.stringify((after.meetingAttendees || []).map((a) => a.participantId + ':' + a.participantType).sort()) === JSON.stringify((before.meetingAttendees || []).map((a) => a.participantId + ':' + a.participantType).sort());
    rec(ID(126), same && /thành công/i.test(t) ? 'PASS' : 'FAIL', `toast="${t}" · phiên giữ nguyên Địa điểm + thành phần sau khi sửa loại=${same} (đo bằng API meeting-config)`, ev, { note: 'đọc phiên bằng API thay vì mở form Sửa phiên' }); }, { types: [NM(126)], rooms: [NM(126)] });

  await run(131, async () => { const n = NM(131); await X.create(p, 'types', n); await X.search(p, 'types', n); await X.rows(p, n).first().getByRole('button', { name: 'Xóa' }).click(); await p.waitForTimeout(800); const pop = (await p.locator('.ant-popover, .ant-modal').last().innerText()).replace(/\s+/g, ' ');
    await p.locator('.ant-popover button:has-text("Hủy"), .ant-modal button:has-text("Hủy")').last().click(); await p.waitForTimeout(800); const closed = (await p.locator('.ant-popover:visible, .ant-modal:visible').count()) === 0; await X.open(p, 'types'); await X.search(p, 'types', n); const c = await X.rows(p, n).count(); const ev = await L.shot(p, X.OUT, ID(131), 'ket-qua');
    rec(ID(131), closed && c === 1 ? 'PASS' : 'FAIL', `popup="${pop}" · đóng sau Hủy=${closed} · dòng còn=${c}`, ev); });

  await run(147, async () => { const n = NM(147); const desc = '%3Cscript%3Edocument.title%3D%27XSS%27%3C%2Fscript%3E'; await X.open(p, 'types'); await X.addNew(p); await p.locator('#name').fill(n); await p.locator('textarea').first().fill(desc); await X.save(p); await X.search(p, 'types', n);
    const title = await p.title(); const cell = (await X.rows(p, n).first().innerText()).replace(/\s+/g, ' '); await X.rows(p, n).first().getByRole('button', { name: 'Sửa' }).click(); await p.waitForTimeout(1200); const v = await p.locator('textarea').first().inputValue(); const ev = await L.shot(p, X.OUT, ID(147), 'ket-qua'); await p.keyboard.press('Escape');
    rec(ID(147), title !== 'XSS' && v === desc && cell.includes(desc) ? 'PASS' : 'FAIL', `tiêu đề tab="${title}" · lưới hiện nguyên chuỗi=${cell.includes(desc)} · mở Sửa giữ nguyên=${v === desc}`, ev); });
  await run(148, async () => { await X.open(p, 'types'); const m0 = await totalLabel(p); await X.search(p, 'types', "' OR '1'='1"); const c = await p.locator('.ant-table-tbody tr.ant-table-row').count(); const body = (await p.locator('body').innerText()).slice(0, 4000); const sqlErr = /sql|syntax|exception|stack/i.test(body); const ev = await L.shot(p, X.OUT, ID(148), 'ket-qua'); const m1 = await totalLabel(p);
    rec(ID(148), c === 0 && !sqlErr ? 'PASS' : 'FAIL', `tổng ban đầu="${m0}" · sau tìm: ${c} dòng · nhãn="${m1}" · lộ chữ SQL=${sqlErr}`, ev); }, {});

  // 143 / 144: phân quyền — chép hành vi, chưa chấm (Q-HKG-67 còn mở)
  await guard(ID(143), async () => { const b2 = await L.chromium.launch({ headless: true }); const tv = await (await X.login(b2, 'thanh_vien')); const hasMenu = (await tv.locator('a[href="/admin/meetings/types"]').count()) > 0;
    await tv.goto(L.BASE + '/admin/meetings/types', { waitUntil: 'networkidle' }); await tv.waitForTimeout(3000); const url = new URL(tv.url()).pathname; const txt = (await tv.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 200); const grid = await tv.locator('.ant-table-tbody tr').count(); const add = await tv.locator('button:has-text("Thêm mới")').count(); const ev = await L.shot(tv, X.OUT, ID(143), 'ket-qua'); await b2.close(); X.P = p;
    rec(ID(143), 'BLOCKED', `blockedCause=SPEC (Q-HKG-67 chưa trả lời, EXP: không chấm Pass/Fail) · quan sát: mục menu=${hasMenu} · URL sau mở=${url} · chữ trang="${txt}" · dòng lưới=${grid} · nút Thêm mới=${add}`, ev); });
  await guard(ID(144), async () => { const b2 = await L.chromium.launch({ headless: true }); const ql = await X.login(b2, 'quan_ly'); await ql.goto(L.BASE + '/admin/meetings/types', { waitUntil: 'networkidle' }); await ql.waitForTimeout(3000);
    const btns = (await ql.locator('button:visible').evaluateAll((e) => e.map((x) => x.innerText.trim() || x.getAttribute('aria-label') || ''))).filter(Boolean); const ev = await L.shot(ql, X.OUT, ID(144), 'ket-qua'); await b2.close(); X.P = p;
    rec(ID(144), 'BLOCKED', `blockedCause=SPEC (Q-HKG-67 chưa trả lời, EXP: không chấm Pass/Fail; không bấm Lưu) · quan sát nút thấy được=${JSON.stringify(btns)}`, ev); });

  await b.close(); X.finish({ cleanupLeft: left });
})();
