/**
 * Wave 3 · Điều hành · case phụ thuộc thời gian: DHP_20 (cảnh báo sắp hết giờ 10/5/1 phút) và DHP_28 (tự kết thúc đúng giờ — Spec UI cũ).
 * Dựng phiên 13 phút, theo dõi chu_tri + thanh_vien mỗi 15 giây. ~20 phút chạy.
 */
const K = require('./w3-kit');
const k = K.init('dh-timer');
const { L } = k;

async function main() {
  await k.start();
  const room = await L.findRoom(k.S.adm, 'Phòng 105');
  await k.run(['HKG_DHP_20', 'HKG_DHP_28'], async () => {
    const R = await k.room('DH_T', { roles: ['chu_tri', 'thanh_vien'], attendees: ['chu_tri', 'thu_ky', 'thanh_vien', 'ho_tro'], startInMin: 3, durMin: 13, locationId: room, contents: 1 });
    try {
      if (!R.ok) { for (const id of ['HKG_DHP_20', 'HKG_DHP_28']) k.blocked(id, 'ENV', `Chủ trì không bắt đầu được phiên (status=${R.status})`); return; }
      await R.join('thanh_vien');
      const ct = R.pages.chu_tri, tv = R.pages.thanh_vien; const seen = []; const first = {};
      const end = R.m.realStart.getTime() + 13 * 60e3; const t0 = Date.now();
      while (Date.now() < end + 100e3) {
        const [a, b] = [await k.text(ct), await k.text(tv)];
        const warn = (a.match(/sẽ kết thúc sau\s*(\d+)\s*phút/) || b.match(/sẽ kết thúc sau\s*(\d+)\s*phút/) || [])[1];
        const left = (a.match(/(?:còn|Còn)\s*(\d+)\s*phút/) || b.match(/(?:còn|Còn)\s*(\d+)\s*phút/) || [])[1];
        const mark = `${Math.round((Date.now() - t0) / 1000)}s`;
        if (warn && !first['w' + warn]) { first['w' + warn] = mark; first['shotW' + warn] = await k.shot(ct, 'HKG_DHP_20', `canh-bao-${warn}-phut`); }
        if (left && !first['l' + left]) { first['l' + left] = mark; first['shotL' + left] = await k.shot(tv, 'HKG_DHP_20', `con-${left}-phut`); }
        const st = (await k.S.adm.api('GET', '/api/meeting-config/' + R.m.id)).json.meetingInformation.status;
        seen.push(`${mark}:st${st}${warn ? ' w' + warn : ''}${left ? ' l' + left : ''}`);
        if (st !== 2 && Date.now() > end - 5e3) break;
        await ct.waitForTimeout(15000);
      }
      const cfg = (await k.S.adm.api('GET', '/api/meeting-config/' + R.m.id)).json; const st = cfg.meetingInformation.status; const ndSt = (cfg.meetingContents || []).map((c) => c.meetingContentInformation.status);
      const ev = Object.entries(first).filter(([kk]) => kk.startsWith('shot')).map(([, v]) => v);
      const marks = ['10', '5', '1'].map((m) => `${m} phút: cảnh báo ${first['w' + m] ? 'thấy lúc ' + first['w' + m] : 'KHÔNG thấy'}; «còn» ${first['l' + m] ? 'thấy lúc ' + first['l' + m] : 'KHÔNG thấy'}`);
      if (k.want('HKG_DHP_20')) k.grade('HKG_DHP_20', { canhBao10: !!first.w10, conLai10: !!first.l10 || !!first.w10, canhBao5: !!first.l5 || !!first.w5, canhBao1: !!first.l1 || !!first.w1 }, 'Sắp hết giờ → cảnh báo «sẽ kết thúc sau 10 phút» và thời gian còn lại 10/5/1 phút', { actual: marks.join(' | ') + ' || ' + seen.slice(0, 40).join(' '), evidence: ev, notes: 'Theo dõi mỗi 15 giây trong phiên 13 phút (đo lúc đầu tiên thấy mỗi mốc).' });
      if (k.want('HKG_DHP_28')) k.rec('HKG_DHP_28', 'RECORDED', { summary: `Không bấm Kết thúc nội dung cuối: sau giờ kết thúc cấu hình, status phiên=${st} (2=Đang diễn ra, khác = đã đổi), trạng thái nội dung=${JSON.stringify(ndSt)}`, actual: seen.slice(-12).join(' '), notes: '[Spec UI cũ] DHPH_38/27/26 — chép hành vi thật, không chấm Failed.' });
    } finally { await R.close(); await k.drop(R.m); }
  });
  await k.finish();
}
main().catch((e) => k.crash(e));
