'use strict';

/**
 * Poll sandbox Transactions theo định danh (remark / custCode) — không dùng amount.
 */
async function waitPennyOnTransactions(cfg, session, { marker, timeoutMs = 30000, pollMs = 2000, expectUnmatched = false } = {}) {
  const started = Date.now();
  const clientId = cfg.sandboxClientId;
  let lastBody = '';
  while (Date.now() - started < timeoutMs) {
    await session.page.goto(`${cfg.sandboxUrl}/Transactions?clientId=${clientId}`, {
      waitUntil: 'domcontentloaded',
      timeout: 30000,
    });
    lastBody = await session.page.locator('body').innerText();
    const hasMarker = marker ? new RegExp(String(marker).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i').test(lastBody) : true;
    const accepted = /00 Thanh cong|Đã chấp nhận/i.test(lastBody) && hasMarker;
    const unmatched = /Unmatched|không khớp|chưa khớp/i.test(lastBody) && hasMarker;
    const pending = /Đang chờ/i.test(lastBody) && hasMarker;

    if (expectUnmatched && unmatched) {
      return { ok: true, state: 'UNMATCHED', ms: Date.now() - started, snippet: lastBody.slice(0, 300) };
    }
    if (!expectUnmatched && accepted) {
      return { ok: true, state: 'PENNY_00', ms: Date.now() - started, snippet: lastBody.slice(0, 300) };
    }
    if (expectUnmatched && accepted && hasMarker) {
      return {
        ok: false,
        state: 'UNEXPECTED_MATCHED',
        ms: Date.now() - started,
        snippet: lastBody.slice(0, 300),
      };
    }
    if (!hasMarker && !pending) {
      // chưa thấy dòng — tiếp tục poll
    }
    await session.page.waitForTimeout(pollMs);
  }
  return {
    ok: false,
    state: 'TIMEOUT',
    ms: Date.now() - started,
    snippet: lastBody.slice(0, 300),
  };
}

/**
 * Đếm số dòng Transactions chứa marker (custCode / remark) — dùng assert double-pay.
 * Đếm theo <tr> / .list-group-item có text chứa marker (không đếm occurrence trong body).
 */
async function countTransactionRowsByMarker(cfg, session, { marker } = {}) {
  if (!marker) {
    return { ok: false, count: 0, reason: 'Thiếu marker', rows: [] };
  }
  const clientId = cfg.sandboxClientId;
  await session.page.goto(`${cfg.sandboxUrl}/Transactions?clientId=${clientId}`, {
    waitUntil: 'domcontentloaded',
    timeout: 30000,
  });
  await session.page.waitForTimeout(600);
  const rows = await session.page.evaluate((m) => {
    const nodes = [...document.querySelectorAll('table tbody tr, table tr, .list-group-item')];
    return nodes
      .map((el) => (el.innerText || '').replace(/\s+/g, ' ').trim())
      .filter((t) => t && t.includes(m))
      // bỏ hàng header nếu lỡ match
      .filter((t) => !/^custcode|tài khoản|mã/i.test(t));
  }, String(marker));
  // unique theo text dòng (tránh double-select table tr + tbody tr)
  const uniq = [...new Set(rows)];
  return {
    ok: true,
    count: uniq.length,
    rows: uniq.slice(0, 10),
    marker: String(marker),
  };
}

/**
 * L3 product/admin — chưa có API ổn định → UNVERIFIED (không bịa OK).
 */
async function checkProductThuL3(_cfg, _session, { marker } = {}) {
  return {
    ok: false,
    outcome: 'UNVERIFIED',
    state: 'L3_NOT_AUTOMATED',
    marker,
    reason:
      'Chưa tự động hoá xác minh bản ghi thu trên product/admin (L3). Không ghi OK tầng này.',
  };
}

module.exports = { waitPennyOnTransactions, countTransactionRowsByMarker, checkProductThuL3 };
