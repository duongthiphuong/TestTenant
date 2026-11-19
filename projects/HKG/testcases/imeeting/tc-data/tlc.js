// Sheet «Tài liệu phiên - Chủ đề, duyệt» — D-78 (23/10/2026) + D-102 (18/11/2026): bỏ case chủ đề; kỳ vọng nhóm/duyệt/chuẩn bị còn đủ.
const U = require('./tl-update-221026');
const cu = [...require('./tlc-a'), ...require('./tlc-b')].filter((tc) => !U.lienQuan(tc));
module.exports = cu.concat(U.tlc);
