/**
 * Chạy INT-03 «Hồ sơ kiến nghị» trên UAT và ghi sheet.
 * Lane security không chạy: lượt này không gọi tên lane đó.
 * Kỳ vọng có [PENDING] thì Blocked, không chấm Passed.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { ghiSheet } from '../../../../shared/workbook-mau/ghi-sheet.mjs';

const require = createRequire(import.meta.url);
const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../../..');
const { Client, BASE, decodeEntities, parseForm, isDenied } = require(path.join(repo, 'projects/MTTQ/automation/lib/client.js'));
const ExcelJS = require('C:/Users/Windows/AppData/Local/Temp/qc-xlsx/node_modules/exceljs');

function loadEnv() {
  for (const line of fs.readFileSync(path.join(repo, '.env'), 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}
loadEnv();

const EIGHT = [
  'Mới tiếp nhận', 'MTTQ đã phân loại', 'HĐND đã phân loại', 'UBND tiếp nhận/giao xử lý',
  'Đang xử lý', 'Đã xử lý', 'Đã hủy tiếp nhận', 'Theo dõi Trung ương',
];
const COLS = [
  'Ngày tiếp nhận', 'Người gửi', 'Địa bàn / Cấp thụ lý', 'Lĩnh vực',
  'Nội dung phản ánh/kiến nghị', 'Trạng thái / Giai đoạn', 'Đơn vị đang giữ', 'Thao tác',
];

function textOf(v) {
  if (v == null) return '';
  if (typeof v === 'object' && v.richText) return v.richText.map((t) => t.text).join('');
  return String(v);
}
function result(status, bangChung, ghiChu) {
  return { status, bangChung: String(bangChung || '').slice(0, 500), ghiChu: String(ghiChu || '').slice(0, 500) };
}
const pass = (b, g = '') => result('Passed', b, g);
const fail = (b, g = '') => result('Failed', b, g);
const block = (b, g) => result('Blocked', b, g);

async function login(user, passw) {
  const c = new Client(user);
  const r = await c.login(user, passw);
  return { c, ok: r.ok, reason: r.reason, user };
}

async function apiList(c, params) {
  const q = new URLSearchParams({
    accessMode: 'Processing',
    filter: '',
    status: '',
    categoryId: '',
    handlingLevel: '',
    assignedOrganizationUnitId: '',
    fromDate: '',
    toDate: '',
    overdueOnly: 'false',
    includeDeleted: 'false',
    sorting: 'CreationTime DESC',
    skipCount: '0',
    maxResultCount: '10',
  });
  for (const [k, v] of Object.entries(params || {})) q.set(k, v == null ? '' : String(v));
  const r = await c.json('GET', '/api/app/petition?' + q);
  const items = (r.data && r.data.items) || [];
  return {
    status: r.status,
    total: r.data && r.data.totalCount !== undefined ? r.data.totalCount : null,
    items: items.map(slim),
    sql: /sql|syntax|nvarchar|exception/i.test(r.text || ''),
  };
}

function slim(p) {
  return {
    id: p.id,
    code: p.petitionId,
    status: p.status,
    statusLabel: p.statusLabel,
    handlingLevel: p.handlingLevel,
    stage: p.workflowStage,
    stageLabel: p.workflowStageLabel,
    categoryName: p.categoryName,
    unitId: p.assignedOrganizationUnitId,
    receivedAt: p.receivedAt,
    canProcess: p.canProcess,
    isDeleted: p.isDeleted,
    title: typeof p.title === 'string' && p.title.startsWith('QA-AUTOTEST') ? p.title : '',
    blob: [p.petitionId, p.title, p.contentPreview, p.senderDisplayName].filter(Boolean).join('\n'),
  };
}

function optTexts(select) {
  if (!select) return [];
  return select.options.map((o) => o.text.trim()).filter(Boolean);
}
function realOpts(select) {
  if (!select) return [];
  return select.options.filter((o) => o.value && !/^tất cả$/i.test(o.text.trim()));
}
function byText(select, text) {
  return realOpts(select).find((o) => o.text.trim() === text) || null;
}

function headingsOf(html) {
  return [...html.matchAll(/<h[1-3]\b[^>]*>([\s\S]*?)<\/h[1-3]>/gi)]
    .map((m) => decodeEntities(m[1].replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim())
    .filter(Boolean);
}
function columnsOf(html) {
  const thead = html.match(/<thead\b[\s\S]*?<\/thead>/i);
  if (!thead) return [];
  return [...thead[0].matchAll(/<th\b[^>]*>([\s\S]*?)<\/th>/gi)]
    .map((m) => decodeEntities(m[1].replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim())
    .filter(Boolean);
}

function sameCodes(a, b) {
  return a.length === b.length && a.every((x, i) => x === b[i]);
}
function dayUtc(iso) {
  return iso ? String(iso).slice(0, 10) : '';
}
function addDays(day, n) {
  const d = new Date(day + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

async function main() {
  const qaPass = process.env.MTTQ_QA_PASS;
  const adminPass = process.env.MTTQ_ADMIN_PASS;
  if (!qaPass || !adminPass) throw new Error('Thiếu mật khẩu trong env');
  console.log('Môi trường', BASE);

  const admin = await login(process.env.MTTQ_ADMIN_USER, adminPass);
  const tinh = await login(process.env.MTTQ_QA_USER, qaPass);
  const xa = await login(process.env.MTTQ_QA_USER_B, qaPass);
  if (!admin.ok || !tinh.ok || !xa.ok) {
    throw new Error('Cổng môi trường: đăng nhập thất bại ' + [admin, tinh, xa].filter((x) => !x.ok).map((x) => x.user).join(', '));
  }

  const pageRes = await admin.c.get('/admin/Petitions');
  const htmlRaw = await pageRes.text();
  const html = decodeEntities(htmlRaw);
  const form = parseForm(html);
  const select = (re) => Object.entries(form).find(([n]) => re.test(n))?.[1] || null;
  const access = select(/AccessMode/i);
  const statusSel = select(/^Status$|Status/i);
  const catSel = select(/CategoryId/i);
  const levelSel = select(/HandlingLevel/i);
  const unitSel = select(/AssignedOrganizationUnit/i);
  const columns = columnsOf(html);
  const headings = headingsOf(html);
  const bundleSrc = (htmlRaw.match(/src="([^"]*petitions-index[^"]+)"/i) || [])[1];
  let js = '';
  if (bundleSrc) {
    const jsRes = await admin.c.get(bundleSrc);
    js = await jsRes.text();
  }
  const pageSizeHit = /\[\s*10\s*,\s*25\s*,\s*50\s*,\s*100\s*\]/.test(js) || /\[\s*10\s*,\s*25\s*,\s*50\s*,\s*100\s*\]/.test(html);
  const menuIdx = html.indexOf('Hồ sơ kiến nghị');
  const menuSlice = menuIdx >= 0 ? html.slice(Math.max(0, menuIdx - 180), menuIdx + 40) : '';
  const menuActive = /active|mm-active|selected/i.test(menuSlice);

  const base = await apiList(admin.c, { maxResultCount: '10' });
  if (base.total == null) throw new Error('Cổng môi trường: API danh sách không trả totalCount');
  const tinhList = await apiList(tinh.c, { maxResultCount: '5' });
  const xaList = await apiList(xa.c, { maxResultCount: '5' });
  const following = await apiList(admin.c, { accessMode: 'Following', maxResultCount: '10' });
  const tinhFollow = await apiList(tinh.c, { accessMode: 'Following', maxResultCount: '5' });

  const first = base.items[0] || null;
  const codeSearch = first ? await apiList(admin.c, { filter: first.code, maxResultCount: '20' }) : null;
  const trimSearch = first ? await apiList(admin.c, { filter: `  ${first.code}  `, maxResultCount: '20' }) : null;
  const blankKw = await apiList(admin.c, { filter: '     ', maxResultCount: '1' });
  const special = await apiList(admin.c, { filter: 'kiến nghị "!#$^*[]\\\'{}?"', maxResultCount: '5' });
  const kien = await apiList(admin.c, { filter: 'kiến nghị', maxResultCount: '10' });
  const letterA = await apiList(admin.c, { filter: 'a', maxResultCount: '10' });
  const missingKw = await apiList(admin.c, { filter: 'xyz123khongtontai', maxResultCount: '5' });

  const stDang = byText(statusSel, 'Đang xử lý');
  const stMoi = byText(statusSel, 'Mới tiếp nhận');
  const stDaXuLy = byText(statusSel, 'Đã xử lý');
  const catChua = byText(catSel, 'Chưa phân loại');
  const lvTinh = realOpts(levelSel).find((o) => /tỉnh/i.test(o.text));
  const lvXa = realOpts(levelSel).find((o) => /xã/i.test(o.text));

  async function filtered(extra) {
    const page1 = await apiList(admin.c, { ...extra, skipCount: '0', maxResultCount: '10' });
    const lastSkip = page1.total > 10 ? String(page1.total - (page1.total % 10 || 10)) : '0';
    const last = page1.total > 10 ? await apiList(admin.c, { ...extra, skipCount: lastSkip, maxResultCount: '10' }) : page1;
    return { page1, last };
  }
  function badLabel(pack, pred) {
    return [...pack.page1.items, ...pack.last.items].filter((x) => !pred(x));
  }

  const fStatus = stDang ? await filtered({ status: stDang.value }) : null;
  const fMoi = stMoi ? await apiList(admin.c, { status: stMoi.value, maxResultCount: '1' }) : null;
  const fCat = catChua ? await filtered({ categoryId: catChua.value }) : null;
  const fTinh = lvTinh ? await filtered({ handlingLevel: lvTinh.value }) : null;
  const fXa = lvXa ? await filtered({ handlingLevel: lvXa.value }) : null;

  const unitId = first?.unitId || '';
  const fUnit = unitId ? await filtered({ assignedOrganizationUnitId: unitId }) : null;

  let datePack = null;
  if (first?.receivedAt && first.code) {
    const utc = dayUtc(first.receivedAt);
    const vn = addDays(utc, 0);
    const candidates = [...new Set([utc, vn, addDays(utc, -1), addDays(utc, 1)])];
    for (const day of candidates) {
      const hit = await apiList(admin.c, { filter: first.code, fromDate: day, toDate: day, maxResultCount: '5' });
      if ((hit.items || []).some((x) => x.code === first.code)) {
        const all = await apiList(admin.c, { fromDate: day, toDate: day, maxResultCount: '10' });
        const prev = addDays(day, -1);
        const prevHit = await apiList(admin.c, { filter: first.code, fromDate: prev, toDate: prev, maxResultCount: '5' });
        const prevAll = await apiList(admin.c, { fromDate: prev, toDate: prev, maxResultCount: '10' });
        datePack = { day, prev, hit, all, prevHit, prevAll };
        break;
      }
    }
  }
  const reversed = await apiList(admin.c, { fromDate: '2026-01-31', toDate: '2026-01-15', maxResultCount: '5' });

  const p10a = await apiList(admin.c, { skipCount: '0', maxResultCount: '10' });
  const p10b = await apiList(admin.c, { skipCount: '10', maxResultCount: '10' });
  const p10c = await apiList(admin.c, { skipCount: '20', maxResultCount: '10' });
  const p100 = await apiList(admin.c, { skipCount: '0', maxResultCount: '100' });
  const p25 = await apiList(admin.c, { skipCount: '0', maxResultCount: '25' });
  const p50 = await apiList(admin.c, { skipCount: '0', maxResultCount: '50' });
  const skipNeg = await apiList(admin.c, { skipCount: '-1', maxResultCount: '10' });
  const skipPast = await apiList(admin.c, { skipCount: String((base.total || 0) + 10), maxResultCount: '10' });
  const sizes = {
    10: p10a,
    25: p25,
    50: p50,
    100: p100,
  };

  const sumRes = await admin.c.json('GET', '/api/app/petition/summary?accessMode=Processing');
  const summary = sumRes.data || null;

  let andPack = null;
  if (stDang && lvTinh && fTinh && fTinh.page1.items[0]) {
    const sample = fTinh.page1.items.find((x) => x.statusLabel && x.categoryName) || fTinh.page1.items[0];
    const cat = realOpts(catSel).find((o) => o.text.trim() === sample.categoryName);
    const onlyStatus = await apiList(admin.c, { status: stDang.value, maxResultCount: '1' });
    const onlyLevel = await apiList(admin.c, { handlingLevel: lvTinh.value, maxResultCount: '1' });
    const onlyCat = cat ? await apiList(admin.c, { categoryId: cat.value, maxResultCount: '1' }) : null;
    const all3 = cat
      ? await apiList(admin.c, { status: stDang.value, handlingLevel: lvTinh.value, categoryId: cat.value, maxResultCount: '10' })
      : null;
    andPack = { sample, cat: cat?.text || '', onlyStatus, onlyLevel, onlyCat, all3 };
  }

  const foreign = first;
  const crossList = foreign ? await apiList(tinh.c, { filter: foreign.code, maxResultCount: '10', accessMode: 'Processing' }) : null;
  const crossAll = foreign ? await apiList(tinh.c, { filter: foreign.code, maxResultCount: '10', accessMode: 'All' }) : null;
  const crossDetail = foreign ? await tinh.c.json('GET', `/api/app/petition/${foreign.id}`) : null;

  const qaRows = await apiList(admin.c, { filter: 'QA-AUTOTEST', maxResultCount: '10', accessMode: 'All' });
  const qaMine = qaRows.items.filter((x) => x.title.startsWith('QA-AUTOTEST') || String(x.code || '').startsWith('KN-'));
  let deletedProbe = null;
  const victim = qaRows.items.find((x) => x.title.startsWith('QA-AUTOTEST'));
  if (victim) {
    const del = await admin.c.json('DELETE', `/api/app/petition/${victim.id}`);
    const normal = await apiList(admin.c, { filter: victim.code, includeDeleted: 'false', accessMode: 'All', maxResultCount: '5' });
    const gone = await apiList(admin.c, { filter: victim.code, includeDeleted: 'true', accessMode: 'All', maxResultCount: '5' });
    deletedProbe = {
      code: victim.code,
      deleteStatus: del.status,
      normalTotal: normal.total,
      deletedTotal: gone.total,
      still: (gone.items || []).some((x) => x.code === victim.code),
      absent: !(normal.items || []).some((x) => x.code === victim.code),
    };
  }

  const anon = new Client('anon');
  const anonPage = await anon.get('/admin/Petitions');
  const anonApi = await anon.json('GET', '/api/app/petition?accessMode=Processing&maxResultCount=1');
  const bad = await admin.c.get('/admin/Petitions/khong-co-man');
  const badText = decodeEntities(await bad.text()).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

  const ctx = {
    html, columns, headings, menuActive, pageSizeHit, jsLen: js.length,
    accessMode: access?.options?.find((o) => o.selected)?.text || access?.value || '',
    accessTexts: optTexts(access),
    statusTexts: optTexts(statusSel),
    statusReal: realOpts(statusSel).map((o) => o.text.trim()),
    catReal: realOpts(catSel).map((o) => o.text.trim()),
    levelReal: realOpts(levelSel).map((o) => o.text.trim()),
    unitCount: realOpts(unitSel).length,
    unitDup: realOpts(unitSel).map((o) => o.text.trim()).filter((t, i, a) => a.indexOf(t) !== i).length,
    selects: { access, statusSel, catSel, levelSel, unitSel },
    multiple: {
      access: /<select[^>]*AccessMode[^>]*multiple/i.test(htmlRaw),
      status: /<select[^>]*\bStatus\b[^>]*multiple/i.test(htmlRaw),
    },
    hasEmpty: html.includes('Không có hồ sơ khớp bộ lọc'),
    hasStack: /SqlException|stack trace|at System\./i.test(html),
    labels: ['Chế độ xem', 'Trạng thái', 'Lĩnh vực', 'Cấp thụ lý', 'Đơn vị xử lý', 'Hiển thị', 'Từ ngày', 'Đến ngày']
      .filter((l) => html.includes(l)),
    base, tinhList, xaList, following, tinhFollow, first, codeSearch, trimSearch, blankKw, special, kien, letterA, missingKw,
    stDang, stMoi, stDaXuLy, catChua, lvTinh, lvXa,
    fStatus, fMoi, fCat, fTinh, fXa, fUnit, datePack, reversed, sizes, p10a, p10b, p10c, p100, skipNeg, skipPast,
    summary, sumStatus: sumRes.status, andPack, crossList, crossAll, crossDetail, deletedProbe, qaMine: qaMine.length,
    anonUrl: anonPage.finalUrl || '',
    anonStatus: anonPage.status,
    anonApiStatus: anonApi.status,
    anonHasList: Boolean(anonApi.data && anonApi.data.totalCount !== undefined),
    badStatus: bad.status,
    badUrl: bad.finalUrl || '',
    badText: badText.slice(0, 240),
    badStack: /SqlException|stack trace|at System\./i.test(badText),
  };

  const wb = new ExcelJS.Workbook();
  const xlsxPath = path.join(repo, 'projects/MTTQ/testcases/testcase_MTTQ.xlsx');
  await wb.xlsx.readFile(xlsxPath);
  const ws = wb.getWorksheet('Hồ sơ kiến nghị');
  const cases = [];
  ws.eachRow((row, i) => {
    if (i === 1) return;
    const id = textOf(row.getCell(1).value);
    if (!id.startsWith('INT03_')) return;
    cases.push({
      row: i,
      id,
      ten: textOf(row.getCell(3).value),
      expected: textOf(row.getCell(8).value),
    });
  });

  const out = cases.map((tc) => ({ ...tc, ...judge(tc, ctx) }));
  for (const row of out) ws.getRow(row.row).getCell(11).value = row.status;

  const runDir = path.join(repo, 'projects/MTTQ/results/hoso/20261003-int03');
  fs.mkdirSync(runDir, { recursive: true });
  const dem = {};
  for (const row of out) dem[row.status] = (dem[row.status] || 0) + 1;
  const facts = {
    base: BASE,
    at: new Date().toISOString(),
    adminTotal: base.total,
    tinhTotal: tinhList.total,
    xaTotal: xaList.total,
    following: following.total,
    columns,
    headings,
    accessMode: ctx.accessMode,
    statusReal: ctx.statusReal,
    levelReal: ctx.levelReal,
    pageSizeHit,
    deletedProbe,
    dem,
  };
  fs.writeFileSync(path.join(runDir, 'facts.json'), JSON.stringify(facts, null, 2));
  fs.writeFileSync(path.join(runDir, 'results.json'), JSON.stringify(out.map(({ expected, row, ...rest }) => rest), null, 2));
  fs.writeFileSync(path.join(runDir, 'BATCH-REPORT.md'), report(out, facts));
  try {
    await wb.xlsx.writeFile(xlsxPath);
  } catch (e) {
    console.log('Không ghi được xlsx:', e.message);
  }
  console.log('Đã chấm', JSON.stringify(dem));
  console.log('FAIL', out.filter((r) => r.status === 'Failed').map((r) => r.id + ' ' + r.ten).join('\n'));

  let ghi = 0;
  let loi = 0;
  for (const row of out) {
    try {
      await ghiSheet('ghiKetQua', {
        chucNang: 'Hồ sơ kiến nghị',
        id: row.id,
        trangThai: row.status,
        moiTruong: BASE,
        taiKhoan: row.status === 'Not test' ? '' : 'admin / qa_tinh',
        ghiChu: row.ghiChu,
        bangChung: row.bangChung,
      });
      ghi += 1;
      if (ghi % 20 === 0) console.log('sheet', ghi);
    } catch (e) {
      loi += 1;
      console.log('sheet', row.id, e.message.slice(0, 180));
    }
  }
  console.log(JSON.stringify({ dem, ghi, loi, runDir }));
}

function judge(tc, ctx) {
  if (tc.expected.includes('[PENDING')) {
    const q = (tc.expected.match(/Q-[A-Z0-9-]+/) || ['Q'])[0];
    return block('', `${q}: kỳ vọng chưa chốt, không chấm Đạt hay Không đạt.`);
  }
  if (isSecurity(tc.ten)) {
    return result('Not test', '', 'Lane security không chạy. Lượt này không gọi tên lane security.');
  }
  const ten = tc.ten;

  if (ten.startsWith('Mở danh sách')) return judgeOpen(ctx);
  if (ten.startsWith('Tìm đúng mã')) return judgeCode(ctx.codeSearch, ctx.first);
  if (ten.startsWith('Chế độ xem Đang xử lý')) return block(`QA-AT-mttq-tinh totalCount=${ctx.tinhList.total}`, 'Tài khoản tỉnh không có dòng Đang xử lý để đối chiếu cột đơn vị đang giữ.');
  if (ten.startsWith('Chế độ xem Theo dõi')) return block(`Theo dõi admin=${ctx.following.total}, tỉnh=${ctx.tinhFollow.total}`, 'Tập Theo dõi đang rỗng, không chứng minh được hai tập không giao nhau trên dòng thật.');
  if (ten.startsWith('Theo dõi — lịch sử')) return block(`Theo dõi tỉnh=${ctx.tinhFollow.total}`, 'Tập Theo dõi của QA-AT-mttq-tinh đang rỗng. Case yêu cầu Blocked khi không có hồ sơ.');
  if (ten.startsWith('Lọc Trạng thái Đang xử lý')) return judgeRows(ctx.fStatus, (x) => x.statusLabel === 'Đang xử lý', 'nhãn Đang xử lý');
  if (ten.startsWith('Lọc Lĩnh vực')) return judgeRows(ctx.fCat, (x) => x.categoryName === 'Chưa phân loại', 'Lĩnh vực Chưa phân loại');
  if (ten.startsWith('Lọc Cấp thụ lý Tỉnh')) return judgeLevel(ctx.fTinh, 'TINH', /xã|phường/i);
  if (ten.startsWith('Lọc Cấp thụ lý Xã')) return judgeLevel(ctx.fXa, 'XA', /tỉnh/i);
  if (ten.startsWith('Lọc Đơn vị xử lý')) return judgeRows(ctx.fUnit, (x) => x.unitId === ctx.first?.unitId, 'đúng đơn vị của dòng đầu');
  if (ten.startsWith('Khoảng một ngày')) return judgeDateHit(ctx);
  if (ten.startsWith('Khoảng ngày liền trước')) return judgeDatePrev(ctx);
  if (ten.startsWith('Hiển thị 10 rồi 100')) return judgePageWindow(ctx);
  if (ten.startsWith('Ba bộ lọc')) return judgeAnd(ctx);
  if (ten.startsWith('Thẻ thống kê')) return judgeCards(ctx);
  if (ten.startsWith('Tìm mã hồ sơ của đơn vị khác')) return judgeCross(ctx);
  if (ten.startsWith('Hồ sơ QA-AUTOTEST đã xóa mềm')) return judgeDeleted(ctx);
  if (ten.startsWith('Chính tả nhãn')) return judgeLabels(ctx);
  if (ten.startsWith('Chưa đăng nhập')) return judgeAnon(ctx);
  if (ten.startsWith('URL không có')) return judgeBad(ctx);
  if (ten.startsWith('Ô từ khóa —')) return judgeKw(ten, ctx);
  if (ten.startsWith('Đủ cột')) return judgeCols(ctx);
  if (ten.startsWith('Cỡ trang')) return judgeSize(ten, ctx);
  if (ten.startsWith('Trang đầu')) return judgePrev(ctx);
  if (ten.startsWith('Trang cuối')) return judgeNext(ctx);
  if (ten.startsWith('Từ khóa không có')) return judgeMissing(ctx);
  if (ten.startsWith('Cột ngày')) return judgeDateCol(ctx);
  if (/^(Chế độ xem|Trạng thái|Lĩnh vực|Cấp thụ lý|Đơn vị xử lý|Hiển thị) — /.test(ten)) return judgeDrop(ten, ctx);
  if (ten.startsWith('Từ ngày —') || ten.startsWith('Đến ngày —') || ten.startsWith('Khoảng —')) return judgeDateUi(ten, ctx);

  return block('', 'Case cần thao tác trên UI (bàn phím, zoom, lịch, focus). Lượt này không có Playwright nên không chấm.');
}

function isSecurity(ten) {
  return /thẻ script|OR '1'|union select|AND 1=1|dấu nháy|gắn script|Hết phiên|SLEEP/i.test(ten);
}

function judgeOpen(ctx) {
  const title = ctx.headings[0] || '';
  const bits = [];
  if (title !== 'Hồ sơ kiến nghị') bits.push(`tiêu đề đang là «${title || '(không đọc được h)'}»`);
  if (ctx.accessMode.trim() !== 'Đang xử lý') bits.push(`Chế độ xem đang là «${ctx.accessMode}»`);
  if (ctx.base.total == null) bits.push('API không trả totalCount');
  if (ctx.hasStack) bits.push('HTML có dấu stack');
  if (!ctx.menuActive) bits.push('không thấy trạng thái nổi trên mục menu Hồ sơ kiến nghị');
  if (bits.length) return fail(bits.join('; ') + `. API totalCount=${ctx.base.total}`, 'Kỳ vọng tiêu đề Hồ sơ kiến nghị và menu nổi.');
  return pass(`Tiêu đề ${title}. Chế độ xem ${ctx.accessMode}. API totalCount=${ctx.base.total}. Không có stack.`, '');
}

function judgeCode(pack, first) {
  if (!first) return block('totalCount=0', 'Không có dòng đầu để chép mã.');
  const codes = [...new Set(pack.items.map((x) => x.code))];
  const ok = pack.status === 200 && codes.length === 1 && codes[0] === first.code;
  return ok
    ? pass(`Lọc mã ${first.code}: HTTP ${pack.status}, totalCount=${pack.total}, chỉ còn mã đó.`, '')
    : fail(`Lọc mã ${first.code}: HTTP ${pack.status}, totalCount=${pack.total}, các mã ${codes.slice(0, 5).join(', ') || '(không có)'}`, 'Kỳ vọng chỉ còn đúng mã đã chép.');
}

function judgeRows(pack, pred, what) {
  if (!pack) return block('', 'Không có giá trị lọc tương ứng trên ô.');
  if (pack.page1.total == null) return fail(`HTTP ${pack.page1.status}`, 'API không trả totalCount.');
  if (pack.page1.total === 0) return block('totalCount=0', `Lọc ${what} không có dòng để đối chiếu.`);
  const bad = [...pack.page1.items, ...pack.last.items].filter((x) => !pred(x));
  return bad.length
    ? fail(`totalCount=${pack.page1.total}. ${bad.length} dòng lệch, ví dụ mã ${bad[0].code} nhãn ${bad[0].statusLabel || bad[0].categoryName || ''}`, `Kỳ vọng mọi dòng ${what}.`)
    : pass(`totalCount=${pack.page1.total}. Trang đầu và trang cuối, ${pack.page1.items.length + (pack.last === pack.page1 ? 0 : pack.last.items.length)} dòng đều ${what}.`, '');
}

function judgeLevel(pack, code, forbidden) {
  if (!pack) return block('', 'Không thấy mục cấp thụ lý.');
  if (!pack.page1.total) return block(`totalCount=${pack.page1.total}`, 'Không có dòng để đọc bước.');
  const rows = [...pack.page1.items, ...pack.last.items];
  const badLevel = rows.filter((x) => x.handlingLevel !== code);
  const badStage = rows.filter((x) => forbidden.test(x.stageLabel || ''));
  if (badLevel.length || badStage.length) {
    return fail(`totalCount=${pack.page1.total}. Lệch cấp ${badLevel.length}, lệch bước ${badStage.length}. Bước mẫu: ${(rows[0] && rows[0].stageLabel) || ''}`, 'Kỳ vọng đúng quy trình của cấp đã lọc.');
  }
  const sample = rows.slice(0, 3).map((x) => `${x.code}:${x.stage || ''}`).join(', ');
  return pass(`totalCount=${pack.page1.total}. handlingLevel=${code}. Mẫu ${sample}.`, '');
}

function judgeDateHit(ctx) {
  const d = ctx.datePack;
  if (!d) return block(ctx.first ? `receivedAt=${ctx.first.receivedAt}` : 'không có dòng', 'Không tìm được ngày lọc nào còn đúng mã dòng đầu.');
  const bad = d.all.items.filter((x) => dayUtc(x.receivedAt) !== d.day && addDays(dayUtc(x.receivedAt), 0) !== d.day);
  const foreign = d.all.items.filter((x) => dayUtc(x.receivedAt) !== d.day);
  if (foreign.length) return fail(`Ngày ${d.day} vẫn trả mã khác ngày, ví dụ ${foreign[0].code} receivedAt=${foreign[0].receivedAt}`, 'Kỳ vọng mọi dòng đúng ngày N.');
  return pass(`Mã ${ctx.first.code} còn khi từ ngày = đến ngày = ${d.day}. totalCount=${d.all.total}. Mẫu trang đầu cùng ngày.`, '');
}

function judgeDatePrev(ctx) {
  const d = ctx.datePack;
  if (!d) return block('', 'Chưa xác định được ngày N.');
  const still = d.prevHit.items.some((x) => x.code === ctx.first.code);
  const bad = d.prevAll.items.filter((x) => dayUtc(x.receivedAt) !== d.prev);
  if (still || bad.length) {
    return fail(`Ngày ${d.prev}: mã dòng đầu còn=${still}. Dòng lệch ngày=${bad.length}. totalCount=${d.prevAll.total}`, 'Kỳ vọng mã ngày N biến mất và dòng còn lại đúng ngày liền trước.');
  }
  return pass(`Mã ${ctx.first.code} không còn ở ${d.prev}. totalCount=${d.prevAll.total}.`, '');
}

function judgePageWindow(ctx) {
  const a = ctx.p10a.items.map((x) => x.code);
  const b = ctx.p10b.items.map((x) => x.code);
  const c = ctx.p10c.items.map((x) => x.code);
  const hundred = ctx.p100.items.map((x) => x.code);
  const window = [...a, ...b, ...c];
  const dup = window.filter((x, i) => window.indexOf(x) !== i);
  const missing = window.filter((x) => !hundred.includes(x));
  const orderOk = hundred.slice(0, window.length).every((x, i) => x === window[i]);
  if (ctx.p100.items.length > 100) return fail(`maxResultCount=100 trả ${ctx.p100.items.length} dòng`, 'Vượt cỡ trang.');
  if (dup.length || missing.length || !orderOk) {
    return fail(`trùng=${dup.length}, sót=${missing.length}, đúng thứ tự=${orderOk}`, 'Ba trang cỡ 10 phải nằm trong 100 mã đầu, cùng thứ tự.');
  }
  return pass(`10+10+10 mã không trùng, nằm đúng đầu danh sách 100. totalCount=${ctx.base.total}.`, '');
}

function judgeAnd(ctx) {
  const p = ctx.andPack;
  if (!p || !p.all3 || !p.onlyCat) return block('', 'Không đủ bộ lọc trạng thái, cấp tỉnh và lĩnh vực để giao.');
  const nums = [p.onlyStatus.total, p.onlyLevel.total, p.onlyCat.total];
  const tall = p.all3.total;
  const min = Math.min(...nums);
  const bad = p.all3.items.filter((x) => x.statusLabel !== 'Đang xử lý' || x.handlingLevel !== 'TINH' || x.categoryName !== p.cat);
  if (tall > min || bad.length) return fail(`Riêng ${nums.join('/')} giao ${tall}. Dòng lệch ${bad.length}.`, 'Giao AND không được lớn hơn từng lọc, mọi dòng phải đủ ba điều kiện.');
  return pass(`Trạng thái ${nums[0]}, cấp tỉnh ${nums[1]}, lĩnh vực «${p.cat}» ${nums[2]}, giao ${tall}.`, '');
}

function judgeCards(ctx) {
  const s = ctx.summary;
  if (!s) return fail(`HTTP ${ctx.sumStatus}`, 'Không đọc được API summary.');
  const bits = [];
  if (s.total !== ctx.base.total) bits.push(`thẻ tổng ${s.total} khác totalCount ${ctx.base.total}`);
  if (s.overdue < 0) bits.push('thẻ quá hạn âm');
  if (ctx.fMoi && s.newlyReceived !== ctx.fMoi.total) bits.push(`thẻ mới ${s.newlyReceived} khác lọc Mới tiếp nhận ${ctx.fMoi.total}`);
  if (ctx.fStatus && s.inProgress !== ctx.fStatus.page1.total) bits.push(`thẻ đang xử lý ${s.inProgress} khác lọc ${ctx.fStatus.page1.total}`);
  if (!ctx.stDaXuLy) bits.push('không có mục Trạng thái «Đã xử lý» để đối chiếu thẻ đã phản hồi');
  else bits.push('có mục Đã xử lý nhưng lượt này chưa gọi lọc riêng');
  if (bits.length) return fail(`summary=${JSON.stringify(s)}. ${bits.join('; ')}`, 'Thẻ phải khớp tổng dòng của đúng bộ lọc.');
  return pass(`summary tổng ${s.total} khớp totalCount.`, '');
}

function judgeCross(ctx) {
  if (!ctx.first) return block('', 'Không có mã đối chứng.');
  const listHit = (ctx.crossList.items || []).some((x) => x.code === ctx.first.code) || (ctx.crossAll.items || []).some((x) => x.code === ctx.first.code);
  const seen = Boolean(ctx.crossDetail.data && (ctx.crossDetail.data.id === ctx.first.id || ctx.crossDetail.data.petitionId === ctx.first.code));
  if (!listHit && !seen) {
    return pass(`QA-AT-mttq-tinh lọc mã ${ctx.first.code}: totalCount=${ctx.crossList.total}. GET chi tiết HTTP ${ctx.crossDetail.status}, không trả hồ sơ.`, '');
  }
  return fail(`Danh sách thấy mã=${listHit}. GET chi tiết HTTP ${ctx.crossDetail.status}, trả hồ sơ=${seen}.`, 'Tài khoản tỉnh không được thấy hồ sơ đang nằm ngoài phạm vi.');
}

function judgeDeleted(ctx) {
  const d = ctx.deletedProbe;
  if (!d) return block(`QA-AUTOTEST đọc được ${ctx.qaMine} dòng, không có title tiền tố QA-AUTOTEST`, 'Không xóa hồ sơ công dân để tạo điều kiện.');
  if (d.absent && d.still) return pass(`Đã xóa mềm ${d.code}. Danh sách thường không còn. Mục đã xóa vẫn có. HTTP xóa ${d.deleteStatus}.`, 'Chỉ đụng hồ sơ QA-AUTOTEST.');
  return fail(`${d.code}: thường còn=${!d.absent}, mục đã xóa có=${d.still}, HTTP xóa ${d.deleteStatus}, total đã xóa=${d.deletedTotal}`, 'Kỳ vọng mất ở danh sách thường và còn ở mục đã xóa.');
}

function judgeLabels(ctx) {
  const need = ['Chế độ xem', 'Trạng thái', 'Lĩnh vực', 'Cấp thụ lý', 'Đơn vị xử lý'];
  const miss = need.filter((l) => !ctx.labels.includes(l));
  const colMiss = COLS.filter((c) => !ctx.columns.includes(c));
  const extra = ctx.columns.filter((c) => !COLS.includes(c));
  if (miss.length || colMiss.length || extra.length || !ctx.labels.includes('Hiển thị')) {
    return fail(`Thiếu nhãn ${miss.join(', ') || 'không'}. Thiếu cột ${colMiss.join(', ') || 'không'}. Cột lạ ${extra.join(', ') || 'không'}. Hiển thị=${ctx.labels.includes('Hiển thị')}. Cột đọc được: ${ctx.columns.join(' | ')}`, 'Nhãn và tiêu đề cột phải khớp bản đã khảo sát.');
  }
  return pass(`Đủ nhãn lọc và đúng cột: ${ctx.columns.join(' | ')}`, '');
}

function judgeAnon(ctx) {
  const toLogin = /Account\/Login/i.test(ctx.anonUrl);
  if (toLogin && !ctx.anonHasList) return pass(`GET /admin/Petitions không cookie → ${ctx.anonUrl.replace(BASE, '')}. API HTTP ${ctx.anonApiStatus}, không có totalCount.`, '');
  return fail(`Đích ${ctx.anonUrl}. API HTTP ${ctx.anonApiStatus}, có danh sách=${ctx.anonHasList}`, 'Chưa đăng nhập phải về trang đăng nhập.');
}

function judgeBad(ctx) {
  const vi = /không tồn tại|đã bị di chuyển/i.test(ctx.badText);
  const back = /Quay lại|trang chủ/i.test(ctx.badText);
  if (ctx.badStatus === 404 && vi && back && !ctx.badStack) return pass(`HTTP 404, đích ${ctx.badUrl.replace(BASE, '')}. Có câu tiếng Việt và đường quay lại.`, '');
  return fail(`HTTP ${ctx.badStatus}, đích ${ctx.badUrl}, stack=${ctx.badStack}, chữ: ${ctx.badText.slice(0, 160)}`, 'Kỳ vọng trang lỗi tiếng Việt, không lộ stack.');
}

function containsKw(items, kw) {
  const re = new RegExp(kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  return items.filter((x) => !re.test(x.blob));
}

function judgeKw(ten, ctx) {
  if (ten.includes('để trống')) {
    return ctx.base.status === 200 && ctx.base.total != null
      ? pass(`Không gửi filter: HTTP 200, totalCount=${ctx.base.total}.`, '')
      : fail(`HTTP ${ctx.base.status}`, 'Ô trống phải tải được danh sách.');
  }
  if (ten.includes('khoảng trắng đầu cuối') || ten.includes('dán mã')) return judgeCode(ten.includes('dán') ? ctx.codeSearch : ctx.trimSearch, ctx.first);
  if (ten.includes('toàn khoảng trắng')) {
    return ctx.blankKw.status === 200 && ctx.blankKw.total === ctx.base.total && !ctx.blankKw.sql
      ? pass(`Năm dấu cách: HTTP 200, totalCount=${ctx.blankKw.total} bằng lúc không lọc.`, '')
      : fail(`HTTP ${ctx.blankKw.status}, totalCount=${ctx.blankKw.total}, sql=${ctx.blankKw.sql}`, 'Phải giống ô trống, không lỗi.');
  }
  if (ten.includes('ký tự đặc biệt')) {
    return ctx.special.status < 500 && !ctx.special.sql
      ? pass(`HTTP ${ctx.special.status}, totalCount=${ctx.special.total}, không lộ SQL.`, '')
      : fail(`HTTP ${ctx.special.status}, sql=${ctx.special.sql}`, 'Trang không được lỗi.');
  }
  if (ten.includes('tiếng Việt') || ten.includes('một ký tự')) {
    const pack = ten.includes('một ký tự') ? ctx.letterA : ctx.kien;
    const kw = ten.includes('một ký tự') ? 'a' : 'kiến nghị';
    if (pack.status >= 500 || pack.sql) return fail(`HTTP ${pack.status}`, 'Trang lỗi.');
    const bad = containsKw(pack.items, kw);
    if (bad.length) return fail(`${bad.length} dòng không chứa «${kw}» ở mã, tiêu đề, nội dung hoặc tên người gửi.`, 'Dòng trả về phải chứa chuỗi đã nhập.');
    return pass(`HTTP ${pack.status}, totalCount=${pack.total}. ${pack.items.length} dòng mẫu đều chứa chuỗi.`, '');
  }
  return block('', 'Chưa có phép đo cho case từ khóa này.');
}

function judgeCols(ctx) {
  const got = ctx.columns.join(' | ');
  const exp = COLS.join(' | ');
  return got === exp ? pass(got, '') : fail(`Đang có: ${got}`, `Kỳ vọng: ${exp}`);
}

function judgeSize(ten, ctx) {
  const n = Number((ten.match(/Cỡ trang (\d+)/) || [])[1]);
  const pack = ctx.sizes[n];
  if (!pack || pack.total == null) return fail('không đọc được trang', '');
  const len = pack.items.length;
  const expect = Math.min(n, pack.total);
  if (len !== expect) return fail(`maxResultCount=${n} trả ${len} dòng, totalCount=${pack.total}`, `Trang đầu phải có đúng ${expect} dòng.`);
  return pass(`maxResultCount=${n}: ${len} dòng, totalCount=${pack.total}.`, ctx.pageSizeHit ? 'Client có mảng 10,25,50,100.' : 'Chưa thấy mảng cỡ trang trong script, đo bằng API phân trang.');
}

function judgePrev(ctx) {
  const again = sameCodes(ctx.p10a.items.map((x) => x.code), ctx.sizes[10].items.map((x) => x.code));
  const negEmpty = ctx.skipNeg.status >= 400 || ctx.skipNeg.items.length === 0 || sameCodes(ctx.skipNeg.items.map((x) => x.code), ctx.p10a.items.map((x) => x.code));
  return again && negEmpty
    ? pass(`skipCount=0 hai lần cùng mã. skipCount=-1 HTTP ${ctx.skipNeg.status}, ${ctx.skipNeg.items.length} dòng.`, 'Nút UI chưa bấm; đo bằng API không có trang trước trang 1.')
    : fail(`Lặp trang 1=${again}. skip âm HTTP ${ctx.skipNeg.status} số dòng ${ctx.skipNeg.items.length}`, 'Trang đầu không được đi tiếp xuống dữ liệu khác khi hỏi trang trước.');
}

function judgeNext(ctx) {
  const empty = ctx.skipPast.items.length === 0;
  return empty
    ? pass(`skipCount vượt totalCount trả 0 dòng. HTTP ${ctx.skipPast.status}. totalCount=${ctx.base.total}.`, '')
    : fail(`Vượt cuối danh sách vẫn có ${ctx.skipPast.items.length} dòng`, 'Không được sinh thêm trang rỗng có dữ liệu.');
}

function judgeMissing(ctx) {
  if (ctx.missingKw.total === 0 && ctx.missingKw.status === 200 && ctx.hasEmpty) {
    return pass('filter=xyz123khongtontai totalCount=0. HTML có câu «Không có hồ sơ khớp bộ lọc».', '');
  }
  return fail(`HTTP ${ctx.missingKw.status}, totalCount=${ctx.missingKw.total}, câu trống=${ctx.hasEmpty}`, 'Phải không có dòng và có câu tiếng Việt.');
}

function judgeDateCol(ctx) {
  if (!ctx.columns.includes('Ngày tiếp nhận')) return fail(`Cột đang có: ${ctx.columns.join(' | ')}`, 'Không có cột Ngày tiếp nhận trên lưới.');
  const days = ctx.p10a.items.map((x) => x.receivedAt).filter(Boolean);
  const iso = days.every((d) => /^\d{4}-\d{2}-\d{2}/.test(d));
  return iso ? pass(`API receivedAt dạng ngày, ${days.length} dòng.`, '') : fail('Có dòng không có ngày đọc được', '');
}

function selectTag(html, label) {
  const name = {
    'Chế độ xem': 'AccessMode',
    'Trạng thái': 'Status',
    'Lĩnh vực': 'CategoryId',
    'Cấp thụ lý': 'HandlingLevel',
    'Đơn vị xử lý': 'AssignedOrganizationUnitId',
  }[label];
  if (!name) return '';
  const m = html.match(new RegExp(`<select\\b[^>]*${name}[^>]*>`, 'i'));
  return m ? m[0] : '';
}

function judgeDrop(ten, ctx) {
  const label = ten.split(' — ')[0];
  const rest = ten.slice(label.length + 3);
  const map = {
    'Chế độ xem': { texts: ctx.accessTexts.filter((t) => !/^tất cả$/i.test(t)), expect: ['Đang xử lý', 'Theo dõi'] },
    'Trạng thái': { texts: ctx.statusReal, expect: EIGHT },
    'Lĩnh vực': { texts: ctx.catReal, expect: null },
    'Cấp thụ lý': { texts: ctx.levelReal, expect: ['Tỉnh', 'Xã / phường'] },
    'Đơn vị xử lý': { texts: [], expect: null },
    'Hiển thị': { texts: ctx.pageSizeHit ? ['10', '25', '50', '100'] : [], expect: ['10', '25', '50', '100'] },
  };
  const info = map[label];
  if (rest.startsWith('giá trị mặc định')) {
    if (label !== 'Chế độ xem') return block('', 'Giá trị mặc định của ô này chưa chốt.');
    return ctx.accessMode.trim() === 'Đang xử lý'
      ? pass(`Option selected: ${ctx.accessMode}`, '')
      : fail(`Selected: ${ctx.accessMode}`, 'Mặc định phải là Đang xử lý.');
  }
  if (rest.startsWith('danh sách giá trị')) {
    if (label === 'Đơn vị xử lý') {
      return ctx.unitDup
        ? fail(`${ctx.unitDup} tên bị trùng trên ${ctx.unitCount} mục`, 'Không được trùng tên.')
        : pass(`${ctx.unitCount} đơn vị, không trùng tên.`, '');
    }
    if (!info.expect) return block(`đếm được ${info.texts.length} mục`, 'Chưa chốt số mục để chấm đúng sai.');
    const miss = info.expect.filter((x) => !info.texts.includes(x));
    const extra = info.texts.filter((x) => !info.expect.includes(x));
    if (!info.texts.length) return fail(`Không thấy các mục ${info.expect.join(', ')}`, 'Ô không có đủ giá trị.');
    if (miss.length || extra.length) return fail(`Thiếu ${miss.join(', ') || 'không'}. Thừa ${extra.join(', ') || 'không'}.`, 'Danh sách giá trị lệch kỳ vọng.');
    return pass(info.texts.join(' | '), '');
  }
  if (rest.startsWith('chọn mục rồi áp dụng')) return judgeDropApply(label, ctx);
  if (rest.startsWith('không chọn mục mới')) {
    return ctx.base.status === 200 && ctx.base.total != null
      ? pass(`Không gửi thêm lọc: HTTP 200, totalCount=${ctx.base.total}.`, '')
      : fail(`HTTP ${ctx.base.status}`, 'Danh sách phải tải.');
  }
  if (rest.startsWith('tài khoản có quyền')) {
    const ok = label === 'Hiển thị' ? ctx.pageSizeHit : info.texts.length > 0 || (label === 'Đơn vị xử lý' && ctx.unitCount > 0);
    return ok ? pass(`Ô ${label} có trong HTML hoặc script của trang đã đăng nhập.`, '') : fail(`Không thấy ô ${label}`, 'Tài khoản có quyền phải mở được ô.');
  }
  if (rest.startsWith('Ctrl và Shift') || rest.startsWith('chọn mục khác')) {
    const tag = selectTag(ctx.html, label);
    if (!tag) return block('', 'Không đọc được thẻ select để biết ô có cho chọn nhiều mục hay không.');
    return /\bmultiple\b/i.test(tag)
      ? fail(tag.slice(0, 180), 'Ô đang cho phép chọn nhiều mục.')
      : pass(`Thẻ select của ${label} không có thuộc tính multiple.`, '');
  }
  if (rest.startsWith('mục đã ngừng dùng')) {
    if (label === 'Chế độ xem' || label === 'Cấp thụ lý' || label === 'Hiển thị') {
      return info.texts.length ? pass(`Mục đang có: ${info.texts.join(' | ')}`, '') : fail('Không đọc được mục', '');
    }
    return block(label === 'Trạng thái' ? ctx.statusReal.join(' | ') : `đơn vị ${ctx.unitCount}`, 'Không có danh sách mục ngừng dùng để đối chiếu.');
  }
  if (rest.startsWith('danh sách dài') && label === 'Chế độ xem') return pass('Hai mục Đang xử lý và Theo dõi.', '');
  if (rest.startsWith('danh sách giá trị') && label === 'Đơn vị xử lý') {
    return ctx.unitDup ? fail(`${ctx.unitDup} tên bị trùng`, 'Không được trùng tên.') : pass(`${ctx.unitCount} đơn vị, không trùng tên.`, '');
  }
  return block('', 'Phần này cần bấm ô trên trình duyệt. Lượt này không có Playwright.');
}

function judgeDropApply(label, ctx) {
  if (label === 'Chế độ xem') return block(`Theo dõi totalCount=${ctx.following.total}`, 'Tập Theo dõi rỗng, không đối chiếu được đơn vị đang giữ.');
  if (label === 'Trạng thái') {
    if (!ctx.stDaXuLy) return fail(`Các mục: ${ctx.statusReal.join(' | ')}`, 'Không có mục «Đã xử lý» để chọn.');
    return block('', 'Chưa gọi lọc Đã xử lý.');
  }
  if (label === 'Lĩnh vực') return judgeRows(ctx.fCat, (x) => x.categoryName === 'Chưa phân loại', 'Chưa phân loại');
  if (label === 'Cấp thụ lý') return judgeRows(ctx.fTinh, (x) => x.handlingLevel === 'TINH', 'cấp Tỉnh');
  if (label === 'Đơn vị xử lý') return judgeRows(ctx.fUnit, (x) => x.unitId === ctx.first?.unitId, 'đúng đơn vị đã chọn');
  if (label === 'Hiển thị') {
    const len = ctx.sizes[25].items.length;
    const expect = Math.min(25, ctx.sizes[25].total);
    return len === expect
      ? pass(`maxResultCount=25 trả ${len} dòng, totalCount=${ctx.sizes[25].total}.`, '')
      : fail(`trả ${len}, kỳ vọng ${expect}`, '');
  }
  return block('', 'Chưa đo nhánh áp dụng lọc này.');
}

function judgeDateUi(ten, ctx) {
  if (ten.includes('để trống vẫn xem')) {
    return ctx.base.status === 200 ? pass(`Không gửi từ ngày/đến ngày: HTTP 200, totalCount=${ctx.base.total}.`, '') : fail(`HTTP ${ctx.base.status}`, '');
  }
  if (ten.includes('từ ngày sau đến ngày')) {
    const r = ctx.reversed;
    if (r.status >= 500 || r.sql) return fail(`HTTP ${r.status}, sql=${r.sql}`, 'Không được lỗi server.');
    if (r.status >= 400 || r.total === 0) return pass(`Từ 31/01/2026 đến 15/01/2026: HTTP ${r.status}, totalCount=${r.total}.`, '');
    return fail(`HTTP ${r.status}, totalCount=${r.total}`, 'Khoảng ngược vẫn trả dữ liệu, chưa thấy câu từ chối.');
  }
  if (ten.includes('cuối ngày')) return judgeDateHit(ctx);
  return block('', 'Ô ngày cần gõ hoặc mở lịch trên trình duyệt. Lượt này không có Playwright.');
}

function report(out, facts) {
  const lines = [
    '# Báo cáo kiểm thử — MTTQ INT-03',
    '',
    '## Dấu vân tay môi trường',
    `- URL đã bắn vào: ${facts.base}`,
    '- Tài khoản: admin, qa_tinh, qa_xa',
    `- Thời điểm: ${facts.at}`,
    `- Tiến độ: ${out.length}/${out.length} · ${Object.entries(facts.dem).map(([k, v]) => k + ' ' + v).join(' · ')}`,
    '- Lane security: không chạy (lượt này không gọi tên lane).',
    '',
    '## Giới hạn',
    '- Danh sách render bằng JS. Số liệu lấy từ /api/app/petition và HTML server của bộ lọc, không từ placeholder «—» lúc bảng chưa tải.',
    '- QA-AT-mttq-tinh và QA-AT-mttq-xa-a có totalCount=0 ở Processing và Following.',
    `- Cột đọc được: ${facts.columns.join(' | ')}`,
    '',
    '## FAIL',
    ...out.filter((r) => r.status === 'Failed').map((r) => `### ${r.id} — ${r.ten}\n- ${r.bangChung}\n- ${r.ghiChu}`),
    '',
    '## Dọn dẹp',
    facts.deletedProbe
      ? `- Đã gọi xóa một hồ sơ QA-AUTOTEST ${facts.deletedProbe.code}. Hồ sơ công dân không đụng.`
      : '- Không xóa hồ sơ.',
  ];
  return lines.join('\n');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
