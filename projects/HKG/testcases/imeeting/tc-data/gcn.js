// Sheet «Ghi chú & Tài liệu cá nhân» — D-78 (23/10/2026): bỏ case gửi duyệt theo chủ đề, giữ ghi chú không dính, nối case nhóm.
const U = require('./tl-update-221026');
const cu = [...require('./gcn-a'), ...require('./gcn-b')].filter((tc) => !U.lienQuan(tc));
module.exports = cu.concat(U.gcn);
