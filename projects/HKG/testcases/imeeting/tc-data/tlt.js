// Sheet «Tài liệu phiên - Tệp, nhóm» — D-78 (23/10/2026): bỏ case dính chủ đề / hạn / công khai, nối case nhóm.
const U = require('./tl-update-221026');
const cu = require('./tlt-a').cases.concat(require('./tlt-b')).filter((tc) => !U.lienQuan(tc));
module.exports = cu.concat(U.tlt);
