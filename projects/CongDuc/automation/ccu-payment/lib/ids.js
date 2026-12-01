'use strict';

function newRunId() {
  const t = new Date().toISOString().replace(/[-:TZ.]/g, '').slice(0, 14);
  const r = Math.random().toString(36).slice(2, 8);
  return `${t}-${r}`;
}

/** Định danh giao dịch duy nhất — không dùng amount làm khóa tương quan. */
function txId(prefix, vuIndex, runId, salt = '') {
  const p = prefix || 'QA-AUTOTEST-PAY-CCU';
  const vu = String(vuIndex).padStart(3, '0');
  const s = salt ? `-${String(salt).slice(0, 8)}` : '';
  return `${p}-R${runId}-VU${vu}${s}`.slice(0, 120);
}

function uniqueAmountBase(runId, vuIndex) {
  // amount chỉ để payload hợp lệ, KHÔNG dùng correlate
  const h = Math.abs(
    [...String(runId)].reduce((a, c) => ((a << 5) - a + c.charCodeAt(0)) | 0, 0)
  );
  return 10000 + ((h + vuIndex * 17) % 89000);
}

module.exports = { newRunId, txId, uniqueAmountBase };
