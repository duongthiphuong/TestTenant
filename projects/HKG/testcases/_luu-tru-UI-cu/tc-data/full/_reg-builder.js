'use strict';
/**
 * Builder TC HKG_REG — mở rộng metadata blueprint thành object Excel đủ cột.
 * Jordan review 2026-08-28: groupTag, thứ tự blocked trước invalid, không kỳ vọng vòng.
 */
const {
  PRE_ACC,
  PRE_WEB,
  PRE_SCHEDULER,
  PRE_MEETINGS,
  CHUA_BUILD,
  DON_QA,
  fixture,
  depends,
} = require('../_chung');
const overrides = require('./reg-overrides');
const { dtTableFor, dtRowLabel } = require('./reg-dt-tables');

const BLOCKED_SPEC =
  '\n- Spec/ngưỡng chưa chốt (Q-HKG-22…40) → ghi **Blocked** + ghi rõ mã Q, không Failed oan (K-01)';

const BLOCKED_D04 =
  '\n- Chưa tích hợp phiếu Meeting (D-04) → **Blocked**, không Failed (learnings HKG smoke)';

const D17_PROBE =
  '\n- UC «chưa ưu tiên» trên spec (D-17) — **nếu UI không có control → Not test**; **nếu có → thực hiện bước và assert** (QA 2026-08-28)';

function padId(n) {
  if (typeof n === 'string' && n.includes('_')) return 'HKG_REG_' + n;
  return 'HKG_REG_' + String(n).padStart(3, '0');
}

function platLabel(p) {
  if (p === 'Both') return '[Both]';
  if (p === 'Mobile') return '[Mobile]';
  return '[Web]';
}

function groupName(mod, modTitle, tag, branch, groupTag) {
  const t = groupTag || tag;
  return `${mod} ${modTitle} › [${t}] ${branch || tag}`;
}

function countSteps(steps) {
  return (steps.match(/^\d+\./gm) || []).length;
}

function cleanupLine(meta) {
  if (meta.cleanup === false || meta.readOnly) return '';
  const obj = meta.phi || meta.objectName;
  if (obj) {
    return (
      `★ Sau case: xoá/thu hồi \`${obj}\` (tick «hiển thị đã xoá» + Lọc nếu UI có) — D-01/D-02\n` +
      '- Không xoá được → `CLEANUP_FAILED` + cảnh báo môi trường'
    );
  }
  return DON_QA;
}

function basePre(meta) {
  const parts = [PRE_ACC];
  if (meta.plat === 'Web' || meta.plat === 'Both') parts.push(PRE_WEB);
  if (meta.plat === 'Mobile') parts.push('- Nền tảng: Mobile');
  if (meta.plat === 'Both') parts.push('- Nền tảng: Web và Mobile (chạy 2 lần nếu cần)');
  if (meta.meeting) parts.push(PRE_MEETINGS);
  if (meta.scheduler) parts.push(PRE_SCHEDULER);
  if (meta.fixture) parts.push(fixture(meta.fixture.name, meta.fixture.from, meta.fixture.to));
  if (meta.depends) parts.push(depends(meta.depends.id, meta.depends.note));
  if (meta.dtTable && meta.id >= 15 && meta.id <= 18) {
    parts.push('\n' + dtTableFor(meta.id));
  } else if (meta.tag === 'DT' && meta.id >= 51 && meta.id <= 62) {
    parts.push('\n' + dtTableFor(meta.id));
  } else if (meta.tag === 'DT' && meta.id >= 95 && meta.id <= 102) {
    parts.push('\n' + dtTableFor(meta.id));
  }
  if (meta.blocked === 'spec') parts.push(BLOCKED_SPEC);
  if (meta.blocked === 'd04') parts.push(BLOCKED_D04);
  if (meta.blocked === 'd17') parts.push(D17_PROBE);
  if (meta.blocked === 'q18') {
    parts.push(
      '\n- Q-HKG-18: nếu AccessDenied /admin/scheduler → thử /admin/meetings hoặc deep link — vẫn không vào → **Blocked** (Environment), không Failed'
    );
  }
  if (meta.extraPre) parts.push(meta.extraPre);
  if (meta.needsRole) {
    parts.push('- Cần alias vai trò Q-HKG-01: ' + meta.needsRole + ' — thiếu → **Blocked**');
  }
  if (meta.qCode) {
    parts.push('- Chờ trả lời: `' + meta.qCode + '` — chưa có → ghi **Blocked** + mã Q, không Failed (K-01)');
  }
  parts.push(CHUA_BUILD);
  return parts.join('\n');
}

function objectLabel(meta) {
  return meta.objectLabel || 'phiên';
}

function defaultPhi(meta) {
  if (meta.phi) return meta.phi;
  const modNum = (meta.mod || 'MOD-F01').replace('MOD-F', '');
  return 'QA-AUTOTEST-REG-F' + modNum;
}

function defaultSteps(meta) {
  const p = meta.plat === 'Mobile' ? 'app mobile' : 'Web';
  const phi = defaultPhi(meta);
  const lbl = objectLabel(meta);
  const actor = meta.actor || (meta.tag === 'EG' ? 'alias phù hợp vai âm tính' : 'admin_A / chu_tri');
  const actLabel = meta.tag === 'EG' || meta.invalid ? meta.actor || actor : actor;

  if (meta.tag === 'ST') {
    const states = meta.targetStates;
    if (states && states.length) {
      let s =
        `1. Đăng nhập \`${meta.actor || 'admin_A'}\`\n` +
        `2. Mở ${lbl} \`${phi}\` (tạo fixture trước nếu case yêu cầu)\n`;
      let step = 3;
      for (let i = 0; i < states.length - 1; i++) {
        s += `${step}. Thực hiện chuyển trạng thái → **${states[i + 1]}** (theo: ${meta.name})\n`;
        s += `${step + 1}. Đọc badge/trạng thái — kỳ vọng **${states[i + 1]}** (D-08 nếu phiên)\n`;
        step += 2;
      }
      s += `${step}. Chụp evidence trạng thái cuối`;
      return s;
    }
    return (
      `1. Đăng nhập \`${meta.actor || 'chu_tri / quan_ly / thanh_vien'}\`\n` +
      `2. Mở ${lbl} \`${phi}\`\n` +
      `3. Thực hiện chuyển trạng thái theo: ${meta.name}\n` +
      `4. Quan sát badge/trạng thái trên list + chi tiết — ghi tên trạng thái đích cụ thể\n` +
      `5. Chụp evidence`
    );
  }

  if (meta.tag === 'DT') {
    const row = dtRowLabel(meta.id) || meta.name;
    return (
      `1. Chuẩn bị fixture phiên \`${phi}\` theo ma trận (xem tiên quyết)\n` +
      `2. Đăng nhập vai trò của **dòng đang đo**: ${row}\n` +
      `3. Thực hiện thao tác trên ${p}\n` +
      `4. Đối chiếu kết quả với **đúng một ô** ma trận (dòng này)\n` +
      `5. Chụp evidence từng vai`
    );
  }

  if (meta.tag === 'EG' || meta.invalid) {
    return (
      `1. Đăng nhập \`${actLabel}\`\n` +
      `2. Mở màn hình / ${lbl} \`${phi}\`\n` +
      `3. Thực hiện thao tác **không hợp lệ**: ${meta.name.replace(/^✗\s*/, '')}\n` +
      `4. Quan sát phản hồi UI\n` +
      `5. Chụp evidence`
    );
  }

  return (
    `1. Đăng nhập \`${actor}\`\n` +
    `2. Điều hướng tới module ${meta.modTitle || meta.mod} — ${lbl} \`${phi}\`\n` +
    `3. Thực hiện: ${meta.name}\n` +
    `4. Xác minh kết quả trên UI (toast/modal/danh sách)\n` +
    `5. Chụp evidence`
  );
}

function negativeExpected(meta, stepNums) {
  const [a, b] = stepNums;
  const cl = cleanupLine(meta);
  return (
    `${a}. Ghi nhận nhánh thực tế của UI: (a) control bị ẩn/disable · (b) bấm được nhưng chặn kèm thông báo · (c) bấm được và ghi nhận (= lỗ hổng).\n` +
    `${b}. Bất biến chấm ngay, **bất kể nhánh nào**:\n` +
    '   - Dữ liệu **không** đổi: mở lại bản ghi/danh sách, giá trị giữ nguyên như trước bước 3\n' +
    '   - **Không** 5xx, **không** trang trắng, **không** lộ stack trace\n' +
    '   - Nhánh (c) = **Failed**, kèm ảnh trạng thái sau thao tác\n' +
    `${b + 1}. Nhánh (a)/(b) đều đạt; ghi rõ đã gặp nhánh nào + text thông báo thật.\n` +
    cl
  );
}

function observeExpected(meta, stepNums) {
  const [a] = stepNums;
  const q = meta.qCode ? `\n${a + 2}. **${meta.qCode} chưa chốt** → ghi **Blocked** + mã Q + ảnh, không tự Failed (K-01).` : '';
  const cl = cleanupLine(meta);
  return (
    `${a}. Ghi nhận nhánh thực tế UI — spec chưa chốt → **không Failed** vì chọn nhánh nào (K-01).\n` +
    `${a + 1}. Bất biến: không 5xx; không mất dữ liệu bất thường; ghi đúng text UI quan sát được.\n` +
    `${a + 2}. Evidence bắt buộc — ghi rõ control/nhánh gặp được.` +
    q +
    '\n' +
    cl
  );
}

function positiveExpected(meta, stepNums) {
  const [a, b] = stepNums;
  const lbl = objectLabel(meta);
  const phi = defaultPhi(meta);
  const cl = cleanupLine(meta);
  return (
    `${a}. Thao tác hoàn tất; UI phản hồi thành công (toast/modal đóng) — ghi **đúng text thật** trên build.\n` +
    `${b}. ${lbl.charAt(0).toUpperCase() + lbl.slice(1)} \`${phi}\` / dữ liệu case hiển thị đúng như bước thực hiện; không 404/5xx/AccessDenied.\n` +
    `${b + 1}. Evidence có tên đối tượng + trạng thái đọc được.\n` +
    cl
  );
}

function stExpected(meta, stepNums) {
  const states = meta.targetStates;
  const cl = cleanupLine(meta);
  if (states && states.length) {
    let out = '';
    let expectStep = 4;
    for (let i = 0; i < states.length; i++) {
      out += `${expectStep}. Badge/trạng thái = **${states[i]}** (D-08 nếu phiên) trên list và chi tiết — lệch = Failed.\n`;
      expectStep += 2;
    }
    return out + `${expectStep - 1}. Evidence có ảnh từng mốc trạng thái.\n` + cl;
  }
  const [a, b] = stepNums;
  return (
    `${a}. Trạng thái sau chuyển khớp nghiệp vụ — **nêu tên trạng thái đích** đọc được trên UI (badge D-08 nếu phiên).\n` +
    `${b}. List và chi tiết **cùng** trạng thái — lệch = Failed.\n` +
    `${b + 1}. Evidence có tên ${objectLabel(meta)} + trạng thái.\n` +
    cl
  );
}

function dtExpected(meta, stepNums) {
  const row = dtRowLabel(meta.id) || meta.name;
  const [a, b] = stepNums;
  const cl = cleanupLine(meta);
  return (
    `${a}. Kết quả trên UI khớp **một ô** ma trận cho dòng: ${row}.\n` +
    `${b}. Ô ✔ = thấy/được phép · ô ✘ = không thấy/bị chặn — sai một ô = Failed (rủi ro lộ TL).\n` +
    `${b + 1}. Evidence từng vai đã login.\n` +
    cl
  );
}

function blockedExpected(meta) {
  const cl = cleanupLine(meta);
  if (meta.blocked === 'd17') {
    return (
      '3. **Không thấy control trên UI** → ghi **Not test** + ảnh màn hình (D-17 + QA 2026-08-28).\n' +
      '4. **Có control** → thực hiện đủ bước nghiệp vụ và assert kết quả; Fail nếu UI có mà hỏng.\n' +
      cl
    );
  }
  if (meta.blocked === 'd04') {
    return (
      '3–4. Chưa tích hợp Meeting (D-04) → ghi **Blocked** + ảnh; **không** Failed.\n' +
      'Nếu build đã có tích hợp → assert theo bước nghiệp vụ POSITIVE.\n' +
      cl
    );
  }
  return (
    '3–4. Thiếu ngưỡng/chính sách spec → ghi **Blocked** + mã Q tương ứng + ảnh.\n' +
    'Nếu đã có spec rõ → assert PASS/FAIL theo UI thật (nêu bất biến cụ thể).\n' +
    cl
  );
}

function resolveExpected(meta, steps) {
  const n = countSteps(steps);
  const observe =
    meta.observe ||
    meta.readOnly ||
    (meta.blocked === 'spec' && !meta.invalid) ||
    meta.name.includes('quan sát') ||
    meta.name.includes('Quan sát');

  if (meta.blocked === 'd17' || meta.blocked === 'd04' || (meta.blocked === 'spec' && !meta.invalid && !meta.tag?.includes('EG'))) {
    if (meta.blocked === 'spec' && meta.invalid) {
      /* fall through to negative */
    } else if (meta.blocked && !meta.invalid) {
      return blockedExpected(meta);
    }
  }

  if (observe && !meta.invalid) {
    return observeExpected(meta, [3, 4]);
  }

  if (meta.tag === 'EG' || meta.invalid) {
    return negativeExpected(meta, [3, 4]);
  }

  if (meta.tag === 'ST') {
    return stExpected(meta, [3, 4]);
  }

  if (meta.tag === 'DT') {
    return dtExpected(meta, [4, 5]);
  }

  return positiveExpected(meta, [3, 4]);
}

function mergeOverride(meta) {
  const ov = overrides[meta.id];
  if (!ov) return meta;
  return {
    ...meta,
    ...ov,
    name: ov.name || meta.name,
    group: meta.group,
    mod: meta.mod,
    modTitle: meta.modTitle,
    branch: meta.branch,
    tag: ov.tag || meta.tag,
    plat: ov.plat || meta.plat,
    pri: meta.pri,
    id: meta.id,
  };
}

function buildCase(rawMeta) {
  const meta = mergeOverride(rawMeta);
  meta.group =
    meta.group ||
    groupName(meta.mod, meta.modTitle, meta.tag, meta.branch, meta.groupTag);

  const steps = meta.steps || defaultSteps(meta);
  let expectedResult;
  if (meta.expectedResult) {
    expectedResult = meta.expectedResult;
  } else {
    try {
      expectedResult = resolveExpected(meta, steps);
    } catch (e) {
      throw new Error(`HKG_REG_${String(meta.id).padStart(3, '0')}: ${e.message}`);
    }
    if (!expectedResult || expectedResult.includes('Kết quả khớp mô tả nghiệp vụ')) {
      throw new Error(
        `HKG_REG_${String(meta.id).padStart(3, '0')}: thiếu expectedResult — thêm override hoặc meta.assertion`
      );
    }
  }

  return {
    group: meta.group,
    id: padId(meta.id),
    caseName: platLabel(meta.plat) + ' ' + meta.name,
    priority: meta.pri || 'Medium',
    prerequisites: basePre(meta),
    steps,
    expectedResult,
  };
}

function buildAll(defs) {
  return defs.map(buildCase);
}

module.exports = {
  buildCase,
  buildAll,
  padId,
  groupName,
  platLabel,
  negativeExpected,
  observeExpected,
  positiveExpected,
  resolveExpected,
};
