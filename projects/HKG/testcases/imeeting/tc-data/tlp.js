// Sheet «Trong phiên - Tài liệu» — D-78 (23/10/2026) + D-102 (18/11/2026).
const U = require('./tl-update-221026');
const cu = [...require('./tlp-a'), ...require('./tlp-b')].filter((tc) => !U.lienQuan(tc));
module.exports = cu.concat(U.tlp);
