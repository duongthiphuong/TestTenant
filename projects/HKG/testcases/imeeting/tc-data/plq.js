// Sheet «Phiếu - Danh sách & form» — HKG_PLQ_01…123 · blueprint wave 5 §3 (QA duyệt sinh 2026-10-08)
// Tách hai phần vì dung lượng: plq-a (UC-01…05 tới PLQ_60) · plq-b (PLQ_61…120)
module.exports = [...require('./plq-a'), ...require('./plq-b')];
