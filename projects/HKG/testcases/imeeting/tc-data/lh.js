// Sheet 21 «Lịch họp» (`HKG_LH_`) — gom lh-a (HKG_LH_01…41) và lh-b (HKG_LH_42…81)
module.exports = [...require('./lh-a'), ...require('./lh-b')];

// D-94: cập nhật gia tăng theo QA; cùng hành vi áp cùng quy tắc.
require('./qa-decisions-20261027').apply(module.exports);
