/**
 * Ma trận chấm công ca Buổi sáng — trường hthvietteltest (mã 91828678).
 * Mốc giờ lấy từ ca trên /thiet-lap/ca (probe 2026-12-24):
 *   06:30:00–11:30:00 · muộn từ 07:15:00 · về sớm trước 10:45:00
 * Expected nhãn theo D-08 (đúng giờ / muộn / ngoài ca / về sớm).
 * Không dùng expected Excel ca 07:00–12:00 của Trường học của Trang.
 * Ngày đo: ngày làm việc TƯƠNG LAI (canary: lùi ngày quá khứ không vào lịch sử trường này).
 * Bỏ T7/CN, bỏ ngày nghỉ trên lịch trường, bỏ 2027-01-05 (đã dùng canary).
 */
'use strict';

const HOLIDAYS = [
  ['2026-12-04', '2026-12-06'],
  ['2026-12-24', '2026-12-31'],
  ['2027-02-06', '2027-02-10'],
];
const USED = new Set(['2027-01-05']);

const SHIFT = {
  start: '06:30:00',
  late: '07:15:00',
  early: '10:45:00',
  end: '11:30:00',
};

function ymd(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function parseYmd(s) {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
}
function isWeekend(d) {
  const w = d.getDay();
  return w === 0 || w === 6;
}
function inHoliday(s) {
  return HOLIDAYS.some(([a, b]) => s >= a && s <= b);
}
function isWorkday(s) {
  const d = parseYmd(s);
  return !isWeekend(d) && !inHoliday(s) && !USED.has(s) && s > '2026-12-24';
}

function buildDatePool() {
  const out = [];
  const d = parseYmd('2026-12-31');
  while (out.length < 80) {
    d.setDate(d.getDate() + 1);
    const s = ymd(d);
    if (isWorkday(s)) out.push(s);
  }
  return out;
}

const DATES = buildDatePool();

const PRE = [
  '- Đăng nhập web alias `admin_A` · BASE `https://i-attendance.ddns.net/sgddtlangson`',
  '- Giả lập Terminals alias `terminal_sim_A` · máy sẵn có serial 8465561899 · phương thức Khuôn mặt',
  '- Trường **hthvietteltest** · mã `91828678`',
  '- HS sẵn có mã `hthvietteltest-00-70` · PIN `1000` · đã có khuôn mặt · không tạo HS mới',
  '- Ca sẵn có **Buổi sáng**: 06:30:00–11:30:00 · muộn từ 07:15:00 · về sớm trước 10:45:00',
  '- Lịch sử điểm danh **không có nút xóa** → mỗi case một ngày làm việc tương lai riêng',
  '- Verify `/bao-cao/diem-danh` lọc đúng ngày case + mã HS · chờ ≤60s · khớp hàng theo giờ chấm',
  '- Expected: D-08 áp vào ca thật của trường này (không lấy mốc Excel 07:00–12:00)',
].join('\n');

function tc(partial) {
  return {
    prerequisites: PRE,
    priority: partial.priority || 'P0',
    technique: partial.technique,
    coverage: partial.coverage,
    ...partial,
  };
}

const CASES = [];
let di = 0;
function nextDate() {
  const d = DATES[di++];
  if (!d) throw new Error('Hết ngày làm việc trong pool');
  return d;
}

const V = [
  ['V01', '00:00:00', 'Ngoài ca', 'BVA'],
  ['V02', '06:00:00', 'Ngoài ca', 'EP'],
  ['V03', '06:29:59', 'Ngoài ca', 'BVA'],
  ['V04', '06:30:00', 'Đúng giờ', 'BVA'],
  ['V05', '06:30:01', 'Đúng giờ', 'BVA'],
  ['V06', '07:14:59', 'Đúng giờ', 'BVA'],
  ['V07', '07:15:00', 'Muộn', 'BVA'],
  ['V08', '07:15:01', 'Muộn', 'BVA'],
  ['V09', '09:00:00', 'Muộn', 'EP'],
  ['V10', '11:30:00', 'Muộn', 'BVA'],
  ['V11', '11:30:01', 'Ngoài ca', 'BVA'],
  ['V12', '23:59:59', 'Ngoài ca', 'BVA'],
];
for (const [id, time, exp, tech] of V) {
  const date = nextDate();
  CASES.push(tc({
    id, date, kind: 'vao', punches: [{ time, state: 'Vào' }],
    expectIn: exp, expectOut: null,
    group: 'UC-MS-01 Mốc biên chấm vào › [' + tech + '] Ca Buổi sáng 06:30–11:30',
    ref: 'test_cham_cong_buoi_sang.md §1 · ca trường hthvietteltest · D-08',
    caseName: `Chấm vào ${time} ngày ${date} — kỳ vọng ${exp}`,
    technique: tech, coverage: tech === 'BVA' ? 'Boundary' : 'Positive',
    testData: `Ngày ${date} · Vào ${time} · HS sẵn có PIN 1000`,
    steps: `1. Giả lập Vào ${date} ${time} mặt PIN 1000\n2. Lọc lịch sử đúng ngày ${date} + mã HS\n3. Đọc nhãn kết quả`,
    expectedResult: `Một lượt Vào lúc ${time} · nhãn **${exp}**.`,
  }));
}

const R = [
  ['R01', '07:05:00', 'Về sớm', 'EP'],
  ['R02', '09:00:00', 'Về sớm', 'EP'],
  ['R03', '10:44:59', 'Về sớm', 'BVA'],
  ['R04', '10:45:00', 'Đúng giờ', 'BVA'],
  ['R05', '10:45:01', 'Đúng giờ', 'BVA'],
  ['R06', '11:30:00', 'Đúng giờ', 'BVA'],
  ['R07', '11:30:01', 'Ngoài ca', 'BVA'],
];
for (const [id, time, exp, tech] of R) {
  const date = nextDate();
  CASES.push(tc({
    id, date, kind: 'ra',
    punches: [{ time: '06:30:00', state: 'Vào' }, { time, state: 'Ra' }],
    expectIn: 'Đúng giờ', expectOut: exp,
    group: 'UC-MS-02 Mốc biên chấm ra › [' + tech + '] Đã vào 06:30:00',
    ref: 'test_cham_cong_buoi_sang.md §2 · ca trường hthvietteltest · D-08',
    caseName: `Đã vào 06:30:00, chấm ra ${time} ngày ${date} — kỳ vọng ${exp}`,
    technique: tech, coverage: tech === 'BVA' ? 'Boundary' : 'Positive',
    testData: `Ngày ${date} · Vào 06:30:00 · Ra ${time} · HS sẵn có PIN 1000`,
    steps: `1. Vào ${date} 06:30:00\n2. Ra ${date} ${time}\n3. Lọc lịch sử ngày ${date}`,
    expectedResult: `Vào 06:30:00 nhãn **Đúng giờ**. Ra ${time} nhãn **${exp}**.`,
  }));
}

const M = [
  ['M01', '06:00:00', '06:20:00', 'Ngoài ca', 'Ngoài ca'],
  ['M02', '06:20:00', '06:35:00', 'Ngoài ca', 'Về sớm'],
  ['M03', '06:20:00', '09:00:00', 'Ngoài ca', 'Về sớm'],
  ['M04', '06:20:00', '11:15:00', 'Ngoài ca', 'Đúng giờ'],
  ['M05', '06:20:00', '12:00:00', 'Ngoài ca', 'Ngoài ca'],
  ['M06', '06:35:00', '06:40:00', 'Đúng giờ', 'Về sớm'],
  ['M07', '06:35:00', '09:00:00', 'Đúng giờ', 'Về sớm'],
  ['M08', '06:35:00', '11:15:00', 'Đúng giờ', 'Đúng giờ'],
  ['M09', '06:35:00', '12:00:00', 'Đúng giờ', 'Ngoài ca'],
  ['M10', '09:00:00', '10:00:00', 'Muộn', 'Về sớm'],
  ['M11', '09:00:00', '11:15:00', 'Muộn', 'Đúng giờ'],
  ['M12', '09:00:00', '12:00:00', 'Muộn', 'Ngoài ca'],
  ['M13', '10:50:00', '11:20:00', 'Muộn', 'Đúng giờ'],
  ['M14', '11:15:00', '12:00:00', 'Muộn', 'Ngoài ca'],
  ['M15', '11:40:00', '12:00:00', 'Ngoài ca', 'Ngoài ca'],
];
for (const [id, inn, out, ein, eout] of M) {
  const date = nextDate();
  CASES.push(tc({
    id, date, kind: 'matrix',
    punches: [{ time: inn, state: 'Vào' }, { time: out, state: 'Ra' }],
    expectIn: ein, expectOut: eout, priority: 'P1',
    group: 'UC-MS-03 Ma trận vào–ra › [DT] Tổ hợp vào × ra',
    ref: 'test_cham_cong_buoi_sang.md §3 · ca trường hthvietteltest · D-08',
    caseName: `Vào ${inn} ra ${out} ngày ${date} — ${ein} / ${eout}`,
    technique: 'DT', coverage: 'Positive',
    testData: `Ngày ${date} · Vào ${inn} · Ra ${out} · HS sẵn có PIN 1000`,
    steps: `1. Vào ${date} ${inn}\n2. Ra ${date} ${out}\n3. Lọc lịch sử ngày ${date}`,
    expectedResult: `Trạng thái vào **${ein}**. Trạng thái ra **${eout}**.`,
  }));
}

const Q = [
  ['Q01', '06:20:00', null, 'Ngoài ca', 'Chưa có'],
  ['Q02', '06:35:00', null, 'Đúng giờ', 'Chưa có'],
  ['Q03', '09:00:00', null, 'Muộn', 'Chưa có'],
  ['Q04', '11:15:00', null, 'Muộn', 'Chưa có'],
  ['Q05', '12:00:00', null, 'Ngoài ca', 'Chưa có'],
  ['Q06', null, '06:20:00', 'Chưa có', 'Ngoài ca'],
  ['Q07', null, '06:35:00', 'Chưa có', 'Về sớm'],
  ['Q08', null, '09:00:00', 'Chưa có', 'Về sớm'],
  ['Q09', null, '11:15:00', 'Chưa có', 'Đúng giờ'],
  ['Q10', null, '12:00:00', 'Chưa có', 'Ngoài ca'],
  ['Q11', null, null, 'Chưa có', 'Chưa có'],
];
for (const [id, inn, out, ein, eout] of Q) {
  const date = nextDate();
  const punches = [];
  if (inn) punches.push({ time: inn, state: 'Vào' });
  if (out) punches.push({ time: out, state: 'Ra' });
  CASES.push(tc({
    id, date, kind: 'quen', punches, expectIn: ein, expectOut: eout, priority: 'P1',
    group: 'UC-MS-04 Quên chấm › [EP] Thiếu vào hoặc thiếu ra',
    ref: 'test_cham_cong_buoi_sang.md §4 · ca trường hthvietteltest · D-08',
    caseName: `Quên chấm ngày ${date} — vào ${inn || 'không'} / ra ${out || 'không'}`,
    technique: 'EP', coverage: 'Negative',
    testData: `Ngày ${date} · Vào ${inn || 'Không chấm'} · Ra ${out || 'Không chấm'} · HS sẵn có PIN 1000`,
    steps: `1. ${inn ? `Vào ${date} ${inn}` : 'Không chấm vào'}\n2. ${out ? `Ra ${date} ${out}` : 'Không chấm ra'}\n3. Lọc lịch sử ngày ${date}`,
    expectedResult: `Trạng thái vào **${ein}**. Trạng thái ra **${eout}**. «Chưa có» = không có lượt chấm phía đó.`,
  }));
}

const K = [
  ['K01', '06:29:59', 'Ngoài ca', 'BVA'],
  ['K02', '06:30:00', 'Đúng giờ', 'BVA'],
  ['K03', '07:15:00', 'Đúng giờ', 'BVA'],
  ['K04', '07:15:01', 'Đúng giờ', 'BVA'],
  ['K05', '09:00:00', 'Đúng giờ', 'EP'],
  ['K06', '11:30:00', 'Đúng giờ', 'BVA'],
  ['K07', '11:30:01', 'Ngoài ca', 'BVA'],
];
for (const [id, time, exp, tech] of K) {
  const date = nextDate();
  CASES.push(tc({
    id, date, kind: 'nolate', punches: [{ time, state: 'Vào' }],
    expectIn: exp, expectOut: null, noLate: true,
    group: 'UC-MS-05 Không có giờ muộn › [' + tech + '] Chỉ xét chấm vào',
    ref: 'test_cham_cong_buoi_sang.md §5 · ca trường hthvietteltest · D-08',
    caseName: `Tick Không có giờ muộn, chấm vào ${time} ngày ${date} — kỳ vọng ${exp}`,
    technique: tech, coverage: tech === 'BVA' ? 'Boundary' : 'Positive',
    testData: `Ngày ${date} · ca Buổi sáng tạm tick «Không có giờ muộn» · Vào ${time} · trả lại muộn 07:15 sau nhóm K`,
    steps: `1. Tick «Không có giờ muộn» trên ca Buổi sáng\n2. Vào ${date} ${time}\n3. Lọc lịch sử ngày ${date}\n4. Sau nhóm K trả lại Bắt đầu tính muộn 07:15:00`,
    expectedResult: `Nhãn vào **${exp}** khi ca không có giờ muộn.`,
  }));
}

const S = [
  ['S01', [{ time: '06:30:00', state: 'Vào' }, { time: '06:30:05', state: 'Vào' }], 'Lượt sau bị coi là trùng, không tính về sớm'],
  ['S02', [{ time: '06:30:00', state: 'Vào' }, { time: '09:00:00', state: 'Ra' }, { time: '11:15:00', state: 'Ra' }], 'Giờ ra là 11:15, Đúng giờ'],
  ['S03', [{ time: '06:30:00', state: 'Vào' }, { time: '11:15:00', state: 'Ra' }, { time: '12:00:00', state: 'Ra' }], 'Lượt 12:00 không ghi đè giờ ra 11:15'],
  ['S04', [{ time: '06:20:00', state: 'Vào' }, { time: '07:20:00', state: 'Vào' }], '06:20 Ngoài ca, 07:20 Muộn'],
  ['S05', [{ time: '07:20:00', state: 'Vào' }], 'Không áp dụng ca của học sinh'],
];
for (const [id, punches, deXuat] of S) {
  const date = nextDate();
  CASES.push(tc({
    id, date, kind: id === 'S05' ? 'gv' : 'special', punches,
    expectIn: null, expectOut: null, score: false, priority: 'P2',
    group: 'UC-MS-06 Trường hợp đặc biệt › [EG] Quy tắc chưa rõ — chỉ ghi nhận',
    ref: 'test_cham_cong_buoi_sang.md §6 · ASSUMPTION đề xuất',
    caseName: `${id} ngày ${date} — ${punches.map((p) => p.state + ' ' + p.time).join(', ')}`,
    technique: 'EG', coverage: 'Edge',
    testData: `Ngày ${date} · ${id === 'S05' ? 'GV/NV sẵn có nếu có PIN' : 'HS sẵn có PIN 1000'}`,
    steps: `1. ${id === 'S05' ? 'Dùng GV/NV sẵn có nếu có PIN trên máy' : 'HS sẵn có'}\n2. Chấm lần lượt: ${punches.map((p) => `${p.state} ${p.time}`).join(' → ')}\n3. Lọc lịch sử ngày ${date}\n4. Ghi nguyên văn nhãn — không chấm Pass/Fail vì expected còn đề xuất`,
    expectedResult: `Đề xuất (chưa chốt BA): ${deXuat}. Khi chạy: ghi thực tế, cột Kết quả Dev để trống.`,
  }));
}

function validate() {
  const ids = CASES.map((c) => c.id);
  if (new Set(ids).size !== ids.length) throw new Error('ID trùng');
  if (CASES.length !== 57) throw new Error(`Cần 57 case, đang ${CASES.length}`);
  for (const c of CASES) {
    if (!isWorkday(c.date)) throw new Error(`${c.id} ngày không hợp lệ ${c.date}`);
  }
}

module.exports = { CASES, DATES, HOLIDAYS, PRE, SHIFT, validate, isWorkday };
