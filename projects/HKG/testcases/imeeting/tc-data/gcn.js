// Sheet «Ghi chú & Tài liệu cá nhân» — D-78 (23/10/2026): bỏ case gửi duyệt theo chủ đề, giữ ghi chú không dính, nối case nhóm.
const U = require('./tl-update-221026');
// D-93: giữ 31 case ghi chú còn trong catalog; phần dựng dữ liệu nhắc chủ đề không làm case ghi chú bị xóa.
const ghiChuConTrongCatalog = (tc) => /^HKG_GCN_(?:6[89]|[78]\d|9[0-5]|107|111|113)$/.test(tc.id);
const cu = [...require('./gcn-a'), ...require('./gcn-b')].filter((tc) => ghiChuConTrongCatalog(tc) || !U.lienQuan(tc));
module.exports = cu.concat(U.gcn);
