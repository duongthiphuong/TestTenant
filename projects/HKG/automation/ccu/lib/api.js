'use strict';

async function apiFetch(apiOrigin, bearer, method, urlPath, body, { timeoutMs = 60000 } = {}) {
  const endpoint = new URL(urlPath, apiOrigin.endsWith('/') ? apiOrigin : apiOrigin + '/');
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  const started = Date.now();
  let status = 0;
  let json = null;
  let text = '';
  try {
    const r = await fetch(endpoint, {
      method,
      headers: {
        Authorization: bearer,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: ctrl.signal,
    });
    status = r.status;
    text = await r.text();
    try {
      json = JSON.parse(text);
    } catch (_) {
      json = null;
    }
  } catch (e) {
    clearTimeout(t);
    return {
      status: 0,
      json: null,
      text: String(e && e.message ? e.message : e).slice(0, 300),
      ms: Date.now() - started,
      ok: false,
      error: true,
    };
  }
  clearTimeout(t);
  return {
    status,
    json,
    text: json ? null : text.slice(0, 400),
    ms: Date.now() - started,
    ok: status >= 200 && status < 300,
    error: false,
  };
}

function makeClient(session) {
  const origin = session.apiOrigin;
  const bearer = session.bearer;
  return {
    origin,
    bearer,
    api: (method, urlPath, body, opts) => apiFetch(origin, bearer, method, urlPath, body, opts),
  };
}

module.exports = { apiFetch, makeClient };
