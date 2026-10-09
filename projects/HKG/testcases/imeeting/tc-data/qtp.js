// Sheet «Quản trị phiên» — HKG_QTP_01…100 · blueprint wave 4 §4 (QA duyệt sinh 2026-10-08)
// Gộp qtp-a.js (helper cục bộ + 01…50) và qtp-b.js (51…100)
module.exports = require('./qtp-a').cases.concat(require('./qtp-b'));
