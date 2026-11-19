// Sheet «Tài liệu phiên - Tệp, nhóm» — D-78 (23/10/2026) + D-102 (18/11/2026): nhóm «+»; đồng bộ/truy cập còn đủ.
const U = require('./tl-update-221026');
const cu = require('./tlt-a').cases.concat(require('./tlt-b')).filter((tc) => !U.lienQuan(tc));
module.exports = cu.concat(U.tlt);
