/**
 * Ma trận chấm công ca Buổi sáng — nguồn docs/test_cham_cong_buoi_sang.md
 * Ngày đo: quá khứ/tương lai, bỏ T7·CN, bỏ ngày nghỉ trên lịch trường/Sở (probe 2026-12-21).
 */
'use strict';

const HOLIDAYS = [
  ['2026-12-04', '2026-12-07'],
  ['2026-12-18', '2026-12-20'],
  ['2026-12-24', '2026-12-31'],
  ['2027-02-06', '2027-02-10'],
];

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
  return !isWeekend(d) && !inHoliday(s) && s !== '2026-12-21';
}

function buildDatePool() {
  const out = [];
  const walk = (start, dir, n) => {
    const d = parseYmd(start);
    while (out.length < n) {
      d.setDate(d.getDate() + dir);
      const s = ymd(d);
      if (isWorkday(s)) out.push(s);
    }
  };
  walk('2026-12-18', -1, 40);
  walk('2026-12-21', 1, 80);
  return out;
}

const DATES = buildDatePool();

const PRE = [
  '- Đăng nhập web alias `admin_A` · BASE `https://i-attendance.ddns.net/sgddtlangson`',
  '- Giả lập Terminals alias `terminal_sim_A` · ô giờ nhận giây · chọn Vào/Ra',
  '- Trường **Trường học của Trang** · mã `00000000`',
  '- Ca sẵn có **Buổi sáng**: 07:00:00–12:00:00 · muộn từ 07:15:00 · về sớm trước 11:30:00',
  '- Lịch sử điểm danh **không có nút xóa bản ghi** → mỗi case một ngày làm việc riêng (không T7/CN, không ngày nghỉ trên lịch)',
  '- Tạo mới HS/TB tiền tố `QA-AUTOTEST-MS-` · không dùng bản ghi có sẵn',
  '- Verify `/bao-cao/diem-danh` lọc đúng ngày case + mã HS · chờ ≤60s',
  '- Nguồn expected: `docs/test_cham_cong_buoi_sang.md`',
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
  ['V03', '06:59:59', 'Ngoài ca', 'BVA'],
  ['V04', '07:00:00', 'Đúng giờ', 'BVA'],
  ['V05', '07:00:01', 'Đúng giờ', 'BVA'],
  ['V06', '07:14:59', 'Đúng giờ', 'BVA'],
  ['V07', '07:15:00', 'Muộn', 'BVA'],
  ['V08', '07:15:01', 'Muộn', 'BVA'],
  ['V09', '09:00:00', 'Muộn', 'EP'],
  ['V10', '12:00:00', 'Muộn', 'BVA'],
  ['V11', '12:00:01', 'Ngoài ca', 'BVA'],
  ['V12', '23:59:59', 'Ngoài ca', 'BVA'],
];
for (const [id, time, exp, tech] of V) {
  const date = nextDate();
  CASES.push(tc({
    id, date, kind: 'vao', punches: [{ time, state: 'Vào' }],
    expectIn: exp, expectOut: null,
    group: 'UC-MS-01 Mốc biên chấm vào › [' + tech + '] Ca Buổi sáng 07:00–12:00',
    ref: 'test_cham_cong_buoi_sang.md §1 · ca Buổi sáng',
    caseName: `Chấm vào ${time} ngày ${date} — kỳ vọng ${exp}`,
    technique: tech, coverage: tech === 'BVA' ? 'Boundary' : 'Positive',
    testData: `Ngày ${date} · Vào ${time} · HS mới QA-AUTOTEST-MS-${id} · không xóa được lịch sử ngày`,
    steps: `1. Tạo HS + map PIN\n2. Giả lập Vào ${date} ${time}\n3. Lọc lịch sử đúng ngày ${date} + mã HS\n4. Đọc nhãn kết quả`,
    expectedResult: `Một lượt Vào lúc ${time} · nhãn **${exp}**.`,
  }));
}

const R = [
  ['R01', '07:05:00', 'Về sớm', 'EP'],
  ['R02', '09:00:00', 'Về sớm', 'EP'],
  ['R03', '11:29:59', 'Về sớm', 'BVA'],
  ['R04', '11:30:00', 'Đúng giờ', 'BVA'],
  ['R05', '11:30:01', 'Đúng giờ', 'BVA'],
  ['R06', '12:00:00', 'Đúng giờ', 'BVA'],
  ['R07', '12:00:01', 'Ngoài ca', 'BVA'],
];
for (const [id, time, exp, tech] of R) {
  const date = nextDate();
  CASES.push(tc({
    id, date, kind: 'ra',
    punches: [{ time: '07:00:00', state: 'Vào' }, { time, state: 'Ra' }],
    expectIn: 'Đúng giờ', expectOut: exp,
    group: 'UC-MS-02 Mốc biên chấm ra › [' + tech + '] Đã vào 07:00:00',
    ref: 'test_cham_cong_buoi_sang.md §2 · ca Buổi sáng',
    caseName: `Đã vào 07:00:00, chấm ra ${time} ngày ${date} — kỳ vọng ${exp}`,
    technique: tech, coverage: tech === 'BVA' ? 'Boundary' : 'Positive',
    testData: `Ngày ${date} · Vào 07:00:00 · Ra ${time} · HS mới QA-AUTOTEST-MS-${id}`,
    steps: `1. Tạo HS + map PIN\n2. Vào ${date} 07:00:00\n3. Ra ${date} ${time}\n4. Lọc lịch sử ngày ${date}`,
    expectedResult: `Vào 07:00:00 nhãn **Đúng giờ**. Ra ${time} nhãn **${exp}**.`,
  }));
}

const M = [
  ['M01', '06:30:00', '06:50:00', 'Ngoài ca', 'Ngoài ca'],
  ['M02', '06:50:00', '07:05:00', 'Ngoài ca', 'Về sớm'],
  ['M03', '06:50:00', '09:00:00', 'Ngoài ca', 'Về sớm'],
  ['M04', '06:50:00', '11:45:00', 'Ngoài ca', 'Đúng giờ'],
  ['M05', '06:50:00', '12:30:00', 'Ngoài ca', 'Ngoài ca'],
  ['M06', '07:05:00', '07:10:00', 'Đúng giờ', 'Về sớm'],
  ['M07', '07:05:00', '09:00:00', 'Đúng giờ', 'Về sớm'],
  ['M08', '07:05:00', '11:45:00', 'Đúng giờ', 'Đúng giờ'],
  ['M09', '07:05:00', '12:30:00', 'Đúng giờ', 'Ngoài ca'],
  ['M10', '09:00:00', '10:00:00', 'Muộn', 'Về sớm'],
  ['M11', '09:00:00', '11:45:00', 'Muộn', 'Đúng giờ'],
  ['M12', '09:00:00', '12:30:00', 'Muộn', 'Ngoài ca'],
  ['M13', '11:35:00', '11:50:00', 'Muộn', 'Đúng giờ'],
  ['M14', '11:45:00', '12:30:00', 'Muộn', 'Ngoài ca'],
  ['M15', '12:10:00', '12:30:00', 'Ngoài ca', 'Ngoài ca'],
];
for (const [id, inn, out, ein, eout] of M) {
  const date = nextDate();
  CASES.push(tc({
    id, date, kind: 'matrix',
    punches: [{ time: inn, state: 'Vào' }, { time: out, state: 'Ra' }],
    expectIn: ein, expectOut: eout, priority: 'P1',
    group: 'UC-MS-03 Ma trận vào–ra › [DT] Tổ hợp vào × ra',
    ref: 'test_cham_cong_buoi_sang.md §3 · ca Buổi sáng',
    caseName: `Vào ${inn} ra ${out} ngày ${date} — ${ein} / ${eout}`,
    technique: 'DT', coverage: 'Positive',
    testData: `Ngày ${date} · Vào ${inn} · Ra ${out} · HS mới QA-AUTOTEST-MS-${id}`,
    steps: `1. Tạo HS + map PIN\n2. Vào ${date} ${inn}\n3. Ra ${date} ${out}\n4. Lọc lịch sử ngày ${date}`,
    expectedResult: `Trạng thái vào **${ein}**. Trạng thái ra **${eout}**.`,
  }));
}

const Q = [
  ['Q01', '06:50:00', null, 'Ngoài ca', 'Chưa có'],
  ['Q02', '07:05:00', null, 'Đúng giờ', 'Chưa có'],
  ['Q03', '09:00:00', null, 'Muộn', 'Chưa có'],
  ['Q04', '11:45:00', null, 'Muộn', 'Chưa có'],
  ['Q05', '12:30:00', null, 'Ngoài ca', 'Chưa có'],
  ['Q06', null, '06:50:00', 'Chưa có', 'Ngoài ca'],
  ['Q07', null, '07:05:00', 'Chưa có', 'Về sớm'],
  ['Q08', null, '09:00:00', 'Chưa có', 'Về sớm'],
  ['Q09', null, '11:45:00', 'Chưa có', 'Đúng giờ'],
  ['Q10', null, '12:30:00', 'Chưa có', 'Ngoài ca'],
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
    ref: 'test_cham_cong_buoi_sang.md §4 · ca Buổi sáng',
    caseName: `Quên chấm ngày ${date} — vào ${inn || 'không'} / ra ${out || 'không'}`,
    technique: 'EP', coverage: 'Negative',
    testData: `Ngày ${date} · Vào ${inn || 'Không chấm'} · Ra ${out || 'Không chấm'} · HS mới QA-AUTOTEST-MS-${id}`,
    steps: `1. Tạo HS + map PIN\n2. ${inn ? `Vào ${date} ${inn}` : 'Không chấm vào'}\n3. ${out ? `Ra ${date} ${out}` : 'Không chấm ra'}\n4. Lọc lịch sử ngày ${date}`,
    expectedResult: `Trạng thái vào **${ein}**. Trạng thái ra **${eout}**. «Chưa có» = không có lượt chấm phía đó.`,
  }));
}

const K = [
  ['K01', '06:59:59', 'Ngoài ca', 'BVA'],
  ['K02', '07:00:00', 'Đúng giờ', 'BVA'],
  ['K03', '07:15:00', 'Đúng giờ', 'BVA'],
  ['K04', '07:15:01', 'Đúng giờ', 'BVA'],
  ['K05', '09:00:00', 'Đúng giờ', 'EP'],
  ['K06', '12:00:00', 'Đúng giờ', 'BVA'],
  ['K07', '12:00:01', 'Ngoài ca', 'BVA'],
];
for (const [id, time, exp, tech] of K) {
  const date = nextDate();
  CASES.push(tc({
    id, date, kind: 'nolate', punches: [{ time, state: 'Vào' }],
    expectIn: exp, expectOut: null, noLate: true,
    group: 'UC-MS-05 Không có giờ muộn › [' + tech + '] Chỉ xét chấm vào',
    ref: 'test_cham_cong_buoi_sang.md §5 · ca Buổi sáng',
    caseName: `Tick Không có giờ muộn, chấm vào ${time} ngày ${date} — kỳ vọng ${exp}`,
    technique: tech, coverage: tech === 'BVA' ? 'Boundary' : 'Positive',
    testData: `Ngày ${date} · ca Buổi sáng tạm tick «Không có giờ muộn» · Vào ${time} · HS QA-AUTOTEST-MS-${id} · trả lại muộn 07:15 sau nhóm K`,
    steps: `1. Tick «Không có giờ muộn» trên ca Buổi sáng (có ảnh trước/sau)\n2. Tạo HS + map\n3. Vào ${date} ${time}\n4. Lọc lịch sử ngày ${date}\n5. Sau nhóm K trả lại Bắt đầu tính muộn 07:15:00`,
    expectedResult: `Nhãn vào **${exp}** khi ca không có giờ muộn.`,
  }));
}

const S = [
  ['S01', [{ time: '07:00:00', state: 'Vào' }, { time: '07:00:05', state: 'Vào' }], 'Lượt sau bị coi là trùng, không tính về sớm'],
  ['S02', [{ time: '07:00:00', state: 'Vào' }, { time: '09:00:00', state: 'Ra' }, { time: '11:45:00', state: 'Ra' }], 'Giờ ra là 11:45, Đúng giờ'],
  ['S03', [{ time: '07:00:00', state: 'Vào' }, { time: '11:45:00', state: 'Ra' }, { time: '12:30:00', state: 'Ra' }], 'Lượt 12:30 không ghi đè giờ ra 11:45'],
  ['S04', [{ time: '06:50:00', state: 'Vào' }, { time: '07:20:00', state: 'Vào' }], '06:50 Ngoài ca, 07:20 Muộn'],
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
    testData: `Ngày ${date} · ${id === 'S05' ? 'GV/NV mới nếu tạo được' : 'HS mới'} QA-AUTOTEST-MS-${id}`,
    steps: `1. ${id === 'S05' ? 'Tạo GV/NV test nếu UI cho phép' : 'Tạo HS + map'}\n2. Chấm lần lượt: ${punches.map((p) => `${p.state} ${p.time}`).join(' → ')}\n3. Lọc lịch sử ngày ${date}\n4. Ghi nguyên văn nhãn — không chấm Pass/Fail vì expected còn đề xuất`,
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

module.exports = { CASES, DATES, HOLIDAYS, PRE, validate, isWorkday };
