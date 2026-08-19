'use strict';
// Ba kết luận một case được phép trả về — và chỉ ba.
//
// Luật của kho (AGENTS.md §"Bốn luật không được vi phạm"):
//   PASS    kỳ vọng đúng, CÓ bằng chứng cụ thể (status code, số đo, danh sách ID)
//   FAIL    kỳ vọng sai, có bằng chứng. FAIL chỉ dành cho SẢN PHẨM sai.
//   BLOCKED thiếu tiền điều kiện, hoặc đo ra kết quả mơ hồ, hoặc lỗi kỹ thuật của script.
//
// `BLOCKED` KHÔNG phải PASS ngầm. Không quan sát được thì mặc định phải là BLOCKED —
// kho này đã hai lần chấm PASS cho thứ không nhìn thấy gì (xem README §luật 2).

const PASS = (kyVong, thucTe, bangChung) => ({ status: 'PASS', kyVong, thucTe, bangChung });
const FAIL = (kyVong, thucTe, bangChung) => ({ status: 'FAIL', kyVong, thucTe, bangChung });
const BLOCKED = (lyDo) => ({ status: 'BLOCKED', kyVong: '—', thucTe: lyDo, bangChung: null });

module.exports = { PASS, FAIL, BLOCKED };
