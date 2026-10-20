// Bộ TC wave 1: dữ liệu gốc (lph/ph/km) + sửa Jordan vòng 1 (#1–#42) + case phát sinh (#43–#52) — QA chốt 2026-10-06
const jordan = require('./jordan-r1');
const phatSinh = require('./phat-sinh-r1');
module.exports = phatSinh(jordan({ lph: require('./lph'), ph: require('./ph'), km: require('./km') }));

// QA_CLOSEOUT_20261020: áp sau Jordan để quy tắc cũ không ghi đè quyết định mới.
for(const rows of Object.values(module.exports)) require('./qa-decisions-20261020').apply(rows);
