// Sheet «Phiếu trong phiên» — HKG_PLP_01…65 · blueprint wave 5 §5 (QA duyệt sinh 2026-10-08)
// Tách hai phần vì dung lượng: plp-a (UC-01…04) · plp-b (UC-05…08) · helper chung ở plp-chung
module.exports = [...require('./plp-a'), ...require('./plp-b')];
